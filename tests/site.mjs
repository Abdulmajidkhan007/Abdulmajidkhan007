// Playwright: nafisoft.uz (site/) tekshiruvi. Ishga tushirish: node tests/site.mjs [skrinshot-papkasi]
// site/ ni o'zi statik http server bilan ochadi; Worker soxta — tarmoqqa chiqmaydi.
// 1) SEO: har sahifada title, description, canonical, OG, JSON-LD (parse), breadcrumb; robots + sitemap.
// 2) Ichki havolalar 404 emas; umumiy header/footer hamma sahifada bir xil.
// 3) Telefon va desktop, kunduzgi va tungi: konsol xatosi yo'q, gorizontal scroll yo'q, mobil menyu.
// 4) Narx kalkulyatori va ariza formalari (Worker, xatolar, zaxira Telegram).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import http from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const shots = process.argv[2];
const ROOT = fileURLToPath(new URL("../site/", import.meta.url));
const ORIGIN = "https://nafisoft.uz";
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json", ".json": "application/json" };

/** URL yo'li -> site/ ichidagi fayl (GitHub Pages kabi: /papka/ -> /papka/index.html). */
function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  let file = normalize(join(ROOT, clean));
  if (!file.startsWith(ROOT.replace(/\/$/, ""))) return null;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  return existsSync(file) ? file : null;
}
const server = http.createServer((req, res) => {
  const file = resolve(req.url);
  if (!file) { res.statusCode = 404; return res.end("404"); }
  res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");
  res.end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const PAGES = [
  { path: "/", type: ["ProfessionalService", "WebSite"] },
  { path: "/xizmatlar/", type: ["BreadcrumbList"] },
  { path: "/narxlar/", type: ["BreadcrumbList"] },
  { path: "/loyihalar/", type: ["BreadcrumbList"] },
  { path: "/kompaniya/", type: ["BreadcrumbList"] },
  { path: "/savollar/", type: ["BreadcrumbList", "FAQPage"] },
  { path: "/boglanish/", type: ["BreadcrumbList"] },
  { path: "/sorovnoma/", type: ["BreadcrumbList"], menyuda: false },
];

const browser = await chromium.launch();

// ---------- 1–2. SEO va havolalar (statik tekshiruv, brauzerda parse) ----------
async function seo() {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const links = new Set();
  let headerRef = null, footerRef = null;
  for (const p of PAGES) {
    const res = await page.goto(base + p.path);
    assert.equal(res.status(), 200, p.path);
    const m = await page.evaluate(() => {
      const meta = (s) => document.querySelector(s)?.getAttribute("content") ?? null;
      return {
        title: document.title,
        desc: meta("meta[name=description]"),
        canonical: document.querySelector("link[rel=canonical]")?.href ?? null,
        ogTitle: meta("meta[property='og:title']"),
        ogDesc: meta("meta[property='og:description']"),
        ogUrl: meta("meta[property='og:url']"),
        ogImage: meta("meta[property='og:image']"),
        lang: document.documentElement.lang,
        h1: document.querySelectorAll("h1").length,
        ld: [...document.querySelectorAll("script[type='application/ld+json']")].map((s) => s.textContent),
        header: document.querySelector(".site-header").outerHTML.replace(/ aria-current="page"/g, ""),
        footer: document.querySelector(".site-footer").outerHTML,
        current: [...document.querySelectorAll(".site-header [aria-current=page]")].map((a) => a.getAttribute("href")),
        hrefs: [...document.querySelectorAll("a[href], link[rel=stylesheet], script[src], img[src]")]
          .map((e) => e.getAttribute("href") ?? e.getAttribute("src")),
        imgs: [...document.querySelectorAll("img")].map((i) => ({ src: i.getAttribute("src"), w: i.getAttribute("width"), h: i.getAttribute("height"), alt: i.getAttribute("alt") })),
        faqVisible: [...document.querySelectorAll(".faq details")].map((d) => [d.querySelector("summary").textContent.trim(), d.querySelector("p").textContent.trim()]),
      };
    });
    assert.ok(m.title.length >= 20 && m.title.length <= 75, `${p.path}: title uzunligi ${m.title.length}`);
    assert.ok(m.desc && m.desc.length >= 70 && m.desc.length <= 170, `${p.path}: description uzunligi ${m.desc?.length}`);
    assert.equal(m.canonical, ORIGIN + p.path, `${p.path}: canonical`);
    assert.equal(m.ogUrl, ORIGIN + p.path);
    assert.ok(m.ogTitle && m.ogDesc && m.ogImage?.startsWith(ORIGIN + "/"), `${p.path}: OG`);
    assert.equal(m.lang, "uz");
    assert.equal(m.h1, 1, `${p.path}: bitta h1`);
    const types = m.ld.map((t) => JSON.parse(t)["@type"]);
    assert.deepEqual(types, p.type, `${p.path}: JSON-LD turlari`);
    const lds = m.ld.map((t) => JSON.parse(t));
    const crumbs = lds.find((o) => o["@type"] === "BreadcrumbList");
    if (crumbs) {
      assert.equal(crumbs.itemListElement[0].item, ORIGIN + "/");
      assert.equal(crumbs.itemListElement.at(-1).item, ORIGIN + p.path);
    }
    const faq = lds.find((o) => o["@type"] === "FAQPage");
    if (faq) {
      // FAQPage javoblari sahifada ko'rinadigan matn bilan bir xil bo'lishi shart.
      assert.deepEqual(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), m.faqVisible);
    }
    for (const i of m.imgs) assert.ok(i.w && i.h && i.alt, `${p.path}: ${i.src} — width/height/alt`);
    assert.deepEqual(m.current, p.path === "/" ? ["/"] : p.menyuda === false ? [] : [p.path], `${p.path}: aria-current`);
    headerRef ??= m.header; footerRef ??= m.footer;
    assert.equal(m.header, headerRef, `${p.path}: header boshqa sahifalardan farq qiladi`);
    assert.equal(m.footer, footerRef, `${p.path}: footer boshqa sahifalardan farq qiladi`);
    for (const h of m.hrefs) links.add(new URL(h, base + p.path).href);
  }

  // Ichki havolalar va #anchor'lar mavjud.
  for (const href of links) {
    const u = new URL(href);
    if (u.origin !== base) continue;
    assert.ok(resolve(u.pathname), `404: ${u.pathname}`);
    if (u.hash && u.pathname.endsWith("/")) {
      const html = readFileSync(resolve(u.pathname), "utf8");
      assert.ok(html.includes(`id="${u.hash.slice(1)}"`), `anchor yo'q: ${u.pathname}${u.hash}`);
    }
  }

  // robots.txt va sitemap.xml
  const robots = readFileSync(join(ROOT, "robots.txt"), "utf8");
  for (const l of ["Disallow: /demo-atoyo.html", "Disallow: /atoyo-pauza/", `Sitemap: ${ORIGIN}/sitemap.xml`]) assert.ok(robots.includes(l), l);
  const locs = [...readFileSync(join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1]);
  for (const p of PAGES) assert.ok(locs.includes(ORIGIN + p.path), `sitemap: ${p.path}`);
  for (const l of locs) {
    assert.ok(resolve(new URL(l).pathname), `sitemap 404: ${l}`);
    assert.ok(!/demo-|atoyo-pauza/.test(l), `sitemap'da yopiq sahifa: ${l}`);
  }

  // llms.txt: 200, H1 + blockquote, sahifalar ro'yxati; ichki havolalar 404 emas, tashqisi https.
  const llmsRes = await page.goto(base + "/llms.txt");
  assert.equal(llmsRes.status(), 200);
  const llms = await llmsRes.text();
  assert.match(llms, /^# NafiSoft\n\n> /);
  const llmsLinks = [...llms.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((x) => x[1]);
  for (const p of PAGES) assert.ok(llmsLinks.includes(ORIGIN + p.path), `llms.txt: ${p.path}`);
  for (const l of llmsLinks) {
    const u = new URL(l);
    if (u.origin === ORIGIN) assert.ok(resolve(u.pathname), `llms.txt 404: ${l}`);
  }
  assert.ok(!/\+998|@gmail|@mail/.test(llms), "llms.txt'da telefon/email bo'lmasin");

  // Eski bitta sahifali manzillar yangi joyga olib boradi; o'zgarmasligi kerak bo'lgan manzillar joyida.
  for (const [from, to] of [["/#ariza", "/boglanish/"], ["/#kalkulyator", "/narxlar/#kalkulyator"], ["/#ishlar", "/loyihalar/"], ["/#keys", "/loyihalar/#keys"], ["/#paketlar", "/narxlar/"], ["/#savollar", "/savollar/"]]) {
    await page.goto(base + from);
    await page.waitForURL(base + to);
  }
  for (const p of ["/keys-atoyo.html", "/memory-game/", "/privacy/memory-game.html", "/demo-atoyo.html", "/demo-klinika.html", "/atoyo-pauza/"]) {
    assert.ok(resolve(p), `manzil o'zgarmasligi kerak: ${p}`);
  }
  // Klinika demosi: qidiruvga chiqmaydi, telefonda ham "Bu demo" yozuvi ko'rinadi.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/demo-klinika.html");
  assert.equal(await page.locator("meta[name=robots]").getAttribute("content"), "noindex");
  assert.equal(await page.getByText("Bu demo.").isVisible(), true);
  assert.ok(![...links].some((l) => l.includes("demo-klinika")), "demo-klinika saytdan havola qilinmaydi");
  await ctx.close();
  console.log("OK seo:", PAGES.length, "sahifa,", links.size, "havola");
}

// ---------- 3. Ko'rinish: konsol xatosi, scroll, mobil menyu, skrinshot ----------
async function visual(name, viewport, scheme) {
  const ctx = await browser.newContext({ viewport, colorScheme: scheme, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const p of PAGES) {
    await page.goto(base + p.path, { waitUntil: "load" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `${name} ${p.path}: gorizontal scroll ${overflow}px`);
    const menu = page.locator("#menu-btn");
    if (viewport.width < 900) {
      assert.equal(await page.locator("#main-nav").isVisible(), false, "mobil menyu yopiq turishi kerak");
      await menu.click();
      assert.equal(await menu.getAttribute("aria-expanded"), "true");
      await page.locator("#main-nav a[href='/narxlar/']").waitFor({ state: "visible" });
      if (shots && p.path === "/") await page.screenshot({ path: `${shots}/${name}-menyu.png` });
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("#main-nav").isVisible(), false);
    } else {
      assert.equal(await menu.isVisible(), false);
      assert.equal(await page.locator("#main-nav a[href='/narxlar/']").isVisible(), true);
    }
    if (shots) {
      const slug = p.path === "/" ? "bosh" : p.path.replaceAll("/", "");
      await page.screenshot({ path: `${shots}/${name}-${slug}.png`, fullPage: p.path === "/" });
    }
  }
  // Tema tugmasi tanlovni saqlaydi.
  const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.locator("#theme-btn").click();
  await page.reload();
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), before, "tema almashmadi");
  assert.deepEqual(errors, [], `${name}: konsol xatolari`);
  await ctx.close();
  console.log("OK visual", name);
}

// ---------- 4. Kalkulyator va formalar ----------
async function mockWorker(page, posts) {
  await page.route(/^https:\/\/worker\.test\/(sorovnoma)?$/, async (route) => {
    const body = { ...JSON.parse(route.request().postData()), yol: new URL(route.request().url()).pathname };
    posts.push(body);
    if (body.email === "a@yoq-domen.xyz") {
      return route.fulfill({ status: 400, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ ok: false, error: "Email manzil noto'g'ri", field: "email" }) });
    }
    await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ ok: true }) });
  });
}
const useMockUrl = (page) => page.evaluate(() => { document.querySelector("meta[name=ariza-url]").content = "https://worker.test/"; });

async function forms(name, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const posts = [];
  await mockWorker(page, posts);

  // Ikkala sahifada Worker manzili bir xil.
  const urls = [];
  for (const p of ["/narxlar/", "/boglanish/", "/sorovnoma/"]) { await page.goto(base + p); urls.push(await page.locator("meta[name=ariza-url]").getAttribute("content")); }
  assert.equal(new Set(urls).size, 1);
  assert.match(urls[0], /^https:\/\//);

  // --- Narxlar: kalkulyator ---
  await page.goto(base + "/narxlar/");
  await useMockUrl(page);
  const total = page.locator("#calc-total");
  await page.locator("#kalkulyator input[value=bot]").check();
  assert.equal(await total.textContent(), "≈ 1,5 mln so'm");
  assert.equal(await page.locator("#calc-disc-row").isHidden(), true);
  await page.locator("#kalkulyator input[value=menu]").check();
  assert.equal(await total.textContent(), "≈ 5,7 mln so'm");
  assert.match(await page.locator("#calc-disc-label").textContent(), /−5%/);
  await page.locator("#kalkulyator input[value=hisob]").check();
  assert.equal(await total.textContent(), "≈ 16,2 mln so'm");
  assert.match(await page.locator("#calc-disc-label").textContent(), /−10%/);
  for (const v of ["hisob", "menu", "bot"]) await page.locator(`#kalkulyator input[value=${v}]`).uncheck();

  // Accordion "Tanlash" kalkulyatorda belgilaydi
  await page.locator("#acc-b4").click();
  await page.locator("[data-svc=dokon]").first().click();
  assert.equal(await page.locator("#kalkulyator input[value=dokon]").isChecked(), true);

  // Validatsiya: noto'g'ri telefon/email/telegram serverga ketmaydi
  const f = page.locator("#calc-form");
  await f.locator("[name=tavsif]").fill("Bot kerak, buyurtma qabul qilsin");
  await f.locator("[name=ism]").fill("Jasur");
  await f.locator("[name=tel]").fill("12345");
  await f.locator("[name=email]").fill("nomalum");
  await f.locator("[name=telegram]").fill("ab");
  await f.locator("button[type=submit]").click();
  assert.match(await f.locator("[data-err=tel]").textContent(), /\+998 va 9 raqam/);
  assert.equal(await f.locator("[data-err=email]").textContent(), "Email manzil noto'g'ri");
  assert.match(await f.locator("[data-err=telegram]").textContent(), /Telegram username noto'g'ri/);
  assert.equal(posts.length, 0, "noto'g'ri ariza serverga ketmasligi kerak");

  // Worker MX tekshiruvi rad etsa — xato email ostida
  await f.locator("[name=tel]").fill("+998 90 123-45-67");
  await f.locator("[name=telegram]").fill("@Jasur_01");
  await f.locator("[name=email]").fill("a@yoq-domen.xyz");
  await f.locator("button[type=submit]").click();
  await page.waitForFunction(() => document.querySelector("#calc-form [data-err=email]").textContent !== "" && !document.querySelector("#calc-form button[type=submit]").disabled);
  assert.equal(posts.length, 1);

  // To'g'ri ariza: xizmatlar, jami va muammo bilan ketadi
  await f.locator("[name=email]").fill("jasur@gmail.com");
  await f.locator("button[type=submit]").click();
  await page.waitForFunction(() => !document.querySelector("#calc-form .sent").hidden);
  let last = posts.at(-1);
  assert.equal(last.paket, "Internet-do'kon");
  assert.equal(last.jami, "≈ 8 mln so'm");
  assert.equal(last.tel, "+998 90 123-45-67");
  assert.equal(await page.locator("#kalkulyator input[value=dokon]").isChecked(), false);

  // ?tanlash= — xizmatlar sahifasidan kelganda oldindan belgilanadi
  await page.goto(base + "/narxlar/?tanlash=sayt#kalkulyator");
  assert.equal(await page.locator("#kalkulyator input[value=sayt]").isChecked(), true);
  assert.equal(await total.textContent(), "≈ 3 mln so'm");

  // --- Bog'lanish: 2 tab (Buyurtma / Savol), bitta forma ---
  await page.goto(base + "/boglanish/");
  await useMockUrl(page);
  const m = page.locator("#ariza-form");
  assert.equal(await page.locator("[role=tab]").count(), 2);
  assert.equal(await page.locator("#tab-buyurtma").getAttribute("aria-selected"), "true");
  assert.equal(await m.locator("[name=paket]").isVisible(), true);
  await m.locator("button[type=submit]").click();
  for (const k of ["ism", "tel", "tavsif"]) assert.notEqual(await m.locator(`[data-err=${k}]`).textContent(), "");
  assert.equal(await m.locator("[data-err=email]").textContent(), "");

  // Xizmat tanlanmasa — "Buyurtma"; yuborilgach tab saqlanadi
  await m.locator("[name=ism]").fill("Dilnoza");
  await m.locator("[name=tel]").fill("+998901234567");
  await m.locator("[name=tavsif]").fill("Kiyim do'koniga katalog kerak");
  await m.locator("button[type=submit]").click();
  await page.waitForFunction(() => !document.querySelector("#ariza-form .sent").hidden);
  assert.equal(posts.at(-1).paket, "Bilmayman, maslahat kerak");
  assert.equal(await page.locator("#tab-buyurtma").getAttribute("aria-selected"), "true", "yuborilgach tab saqlanadi");

  await m.locator("[name=paket]").selectOption("CRM va hisob tizimi");
  await m.locator("[name=ism]").fill("Dilnoza");
  await m.locator("[name=tel]").fill("+998901234567");
  await m.locator("[name=tavsif]").fill("Oziq-ovqat do'koniga sayt kerak");
  await m.locator("button[type=submit]").click();
  await page.waitForFunction(() => !document.querySelector("#ariza-form .sent").hidden);
  assert.equal(posts.at(-1).paket, "CRM va hisob tizimi");

  // Klaviatura: o'ng strelka — Savol tabi; xizmat tanlovi yashirinadi
  await page.locator("#tab-buyurtma").focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator("#tab-savol").getAttribute("aria-selected"), "true");
  assert.equal(await m.locator("[name=paket]").isVisible(), false);
  await m.locator("[name=ism]").fill("Dilnoza");
  await m.locator("[name=tel]").fill("+998901234567");
  await m.locator("[name=tavsif]").fill("Payme ulab berasizmi?");
  await m.locator("button[type=submit]").click();
  await page.waitForFunction(() => !document.querySelector("#ariza-form .sent").hidden);
  assert.equal(posts.at(-1).paket, "Savol");

  // Eski havola (?tur=demo) — Buyurtma tabiga tushadi
  await page.goto(base + "/boglanish/?tur=demo");
  assert.equal(await page.locator("#tab-buyurtma").getAttribute("aria-selected"), "true");

  // URL'dan tab, xizmat va matn: /boglanish/?tur=savol&xabar=...
  await page.goto(base + "/boglanish/?tur=savol&xabar=" + encodeURIComponent("Katalog-bot haqida"));
  assert.equal(await page.locator("#tab-savol").getAttribute("aria-selected"), "true");
  assert.equal(await m.locator("[name=tavsif]").inputValue(), "Katalog-bot haqida");
  // Savol matni Buyurtma tabiga o'tib qolmaydi, har tab o'z matnini saqlaydi
  await page.locator("#tab-buyurtma").click();
  assert.equal(await m.locator("[name=tavsif]").inputValue(), "");
  await m.locator("[name=tavsif]").fill("Do'konimga sayt kerak");
  await page.locator("#tab-savol").click();
  assert.equal(await m.locator("[name=tavsif]").inputValue(), "Katalog-bot haqida");
  await page.locator("#tab-buyurtma").click();
  assert.equal(await m.locator("[name=tavsif]").inputValue(), "Do'konimga sayt kerak");
  await page.goto(base + "/boglanish/?tur=buyurtma&paket=" + encodeURIComponent("Android ilova"));
  assert.equal(await m.locator("[name=paket]").inputValue(), "Sayt, bot yoki ilova");
  assert.equal(await m.locator("[name=tavsif]").inputValue(), "Android ilova: ");

  // Slayder tugmasi suradi, "Tepaga" tugmasi pastda chiqadi va tepaga qaytaradi
  await page.goto(base + "/");
  assert.equal(await page.locator(".to-top").isVisible(), false);
  await page.locator("[data-dir='1']").click();
  await page.waitForFunction(() => document.querySelector(".slides").scrollLeft > 100);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.locator(".to-top.show").click();
  await page.waitForFunction(() => window.scrollY === 0);

  // --- So'rovnoma: bo'sh ketmaydi, saqlanadi, guruhlanib /sorovnoma ga ketadi, keyin tozalanadi ---
  await page.goto(base + "/sorovnoma/");
  await useMockUrl(page);
  const s = page.locator("#sorov-form");
  const before = posts.length;
  await s.locator("[name=ism]").fill("Jasur");
  await s.locator("[name=tel]").fill("+998901234567");
  await s.locator("button[type=submit]").click();
  assert.match(await s.locator(".status").textContent(), /Kamida bitta savolga/);
  assert.equal(posts.length, before, "bo'sh so'rovnoma ketmasligi kerak");
  await s.locator("[name=biznes]").fill("Ustaxona");
  await s.locator("[name=h0]").fill("Daftar");
  await s.locator("[name=k0][value=Kerak]").check();
  await s.locator("[name=k0-izoh]").fill("telefon bo'yicha");
  await s.locator("[name=k4][value='Kerak emas']").check();
  await page.locator("#sv-add").click();
  await s.locator("[name=y0-nom]").fill("Kafolat muddati");
  await s.locator("[name=y0][value=Keyin]").check();
  await page.reload();
  await useMockUrl(page);
  assert.equal(await s.locator("[name=h0]").inputValue(), "Daftar", "javob saqlanadi");
  assert.equal(await s.locator("[name=y0-nom]").inputValue(), "Kafolat muddati");
  assert.equal(await s.locator("[name=tel]").inputValue(), "", "telefon qurilmada saqlanmaydi");
  await s.locator("[name=ism]").fill("Jasur");
  await s.locator("[name=tel]").fill("+998901234567");
  await s.locator("button[type=submit]").click();
  await page.waitForFunction(() => !document.querySelector("#sorov-form .sent").hidden);
  last = posts.at(-1);
  assert.equal(last.yol, "/sorovnoma");
  assert.equal(last.paket, "So'rovnoma — Ustaxona");
  assert.equal(last.tavsif, "HOZIRGI HOLAT\n• Hozir hisobni nimada yuritasiz? Daftar\n\nKERAK\n• Mijozlar ro'yxati va tarixi: telefon bo'yicha\n\nKEYIN\n• Kafolat muddati\n\nKERAK EMAS\n• Ombor va qoldiq");
  assert.equal(await page.evaluate(() => localStorage.getItem("sorovnoma-1")), null);
  assert.equal(await s.locator(".sv-item:not([data-kerak])").count(), 0);

  // Worker'ga ulanib bo'lmasa — zaxira (Telegram chat) va foydalanuvchiga aytiladi
  await page.goto(base + "/boglanish/?tur=savol");
  await useMockUrl(page);
  await page.unroute(/^https:\/\/worker\.test\/(sorovnoma)?$/);
  await page.route("https://worker.test/", (r) => r.abort());
  await m.locator("[name=ism]").fill("Jasur");
  await m.locator("[name=tel]").fill("+998901234567");
  await m.locator("[name=tavsif]").fill("Sayt kerak, narxini ayting");
  const popup = page.waitForEvent("popup", { timeout: 4000 }).catch(() => null);
  await m.locator("button[type=submit]").click();
  await page.waitForFunction(() => /Zaxira/.test(document.querySelector("#ariza-form .status").textContent));
  assert.match(await m.locator(".status").textContent(), /ulanib bo'lmadi/);
  await popup;
  await ctx.close();
  console.log("OK forms", name);
}

try {
  await seo();
  for (const scheme of ["light", "dark"]) {
    await visual(`telefon-390-${scheme}`, { width: 390, height: 844 }, scheme);
    await visual(`planshet-820-${scheme}`, { width: 820, height: 1180 }, scheme);
    await visual(`desktop-1366-${scheme}`, { width: 1366, height: 768 }, scheme);
  }
  await forms("telefon-390", { width: 390, height: 844 });
  await forms("desktop-1366", { width: 1366, height: 768 });
} finally { await browser.close(); server.close(); }
