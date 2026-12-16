// nafisoft.uz — umumiy skript (barcha sahifalar, defer). Har bo'lim o'z elementi bo'lsagina ishlaydi.
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Eski bitta sahifali manzillar (nafisoft.uz/#ariza va h.k.) — tegishli yangi sahifaga.
  (function () {
    if (document.body.dataset.page !== "home") return;
    var map = {
      "#ariza": "/boglanish/",
      "#kalkulyator": "/narxlar/#kalkulyator",
      "#ishlar": "/loyihalar/",
      "#keys": "/loyihalar/#keys",
      "#botlar": "/loyihalar/#botlar"
    };
    var to = map[location.hash];
    if (to) location.replace(to);
  })();

  // Kunduzgi / tungi ko'rinish: tanlov localStorage'da, bo'lmasa tizim temasi.
  (function () {
    var root = document.documentElement;
    var btn = $("#theme-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("tema", next); } catch (e) { /* saqlanmasa ham ishlaydi */ }
    });
  })();

  // Mobil menyu: tugma, Esc, havola bosilganda va tashqariga bosilganda yopiladi.
  (function () {
    var btn = $("#menu-btn");
    var nav = $("#main-nav");
    if (!btn || !nav) return;
    function set(open) {
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Menyuni yopish" : "Menyuni ochish");
      nav.classList.toggle("open", open);
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("open") && !e.target.closest("#main-nav, #menu-btn")) set(false);
    });
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (m) { if (m.matches) set(false); });
  })();

  // Paketlar accordion: JS bo'lmasa hammasi ochiq va o'qiladi.
  $$(".acc-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      btn.closest(".acc-item").classList.toggle("open", open);
    });
  });

  // "Batafsil" — sahifani tark etmasdan pastdan chiqadigan oynada ochiladi (keys-atoyo.html dan).
  (function () {
    var sheet = $("#sheet");
    if (!sheet || typeof sheet.showModal !== "function") return;
    var body = $("#sheet-body");
    var title = $("#sheet-title");
    function close() { sheet.close(); }
    $("#sheet-close").addEventListener("click", close);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });
    sheet.addEventListener("close", function () { document.body.classList.remove("no-scroll"); });
    $$("a[data-sheet]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var url = a.getAttribute("href");
        fetch(url)
          .then(function (res) { if (!res.ok) throw new Error("status " + res.status); return res.text(); })
          .then(function (html) {
            var article = new DOMParser().parseFromString(html, "text/html").querySelector("article");
            if (!article) throw new Error("article yo'q");
            body.replaceChildren.apply(body, Array.prototype.slice.call(article.childNodes));
            var h1 = body.querySelector("h1");
            title.textContent = h1 ? h1.textContent : "";
            body.scrollTop = 0;
            document.body.classList.add("no-scroll");
            sheet.showModal();
          })
          .catch(function () { window.location.href = url; });
      });
    });
  })();

  // Narx kalkulyatori. Narxlar ming so'mda (butun son) — kasr xatosi bo'lmasin.
  var calc = (function () {
    var root = $("#kalkulyator");
    if (!root) return null;
    var boxes = $$("input[name=svc]", root);
    var sumEl = $("#calc-sum");
    var discRow = $("#calc-disc-row");
    var discLabel = $("#calc-disc-label");
    var discEl = $("#calc-disc");
    var totalEl = $("#calc-total");

    function mln(ming) { return String(Math.round(ming) / 1000).replace(".", ","); }
    function compute() {
      var list = boxes.filter(function (b) { return b.checked; });
      var sum = list.reduce(function (t, b) { return t + Number(b.dataset.price); }, 0);
      var pct = list.length >= 3 ? 10 : list.length === 2 ? 5 : 0;
      var disc = Math.round(sum * pct / 100);
      return { list: list, sum: sum, pct: pct, disc: disc, total: sum - disc };
    }
    function render() {
      var c = compute();
      sumEl.textContent = mln(c.sum) + " mln so'm";
      discRow.hidden = c.pct === 0;
      discLabel.textContent = "Chegirma (−" + c.pct + "%, " + c.list.length + " ta xizmat)";
      discEl.textContent = "−" + mln(c.disc) + " mln so'm";
      totalEl.textContent = "≈ " + mln(c.total) + " mln so'm";
      $$("[data-svc]").forEach(function (btn) {
        var on = boxes.some(function (b) { return b.value === btn.dataset.svc && b.checked; });
        btn.setAttribute("aria-pressed", String(on));
        if (btn.dataset.label === undefined) btn.dataset.label = btn.textContent;
        btn.textContent = on ? "✓ Tanlandi" : btn.dataset.label;
      });
    }
    boxes.forEach(function (b) { b.addEventListener("change", render); });

    // Accordion'dagi "Tanlash": kalkulyatorda xizmatni belgilaydi (qayta bosilsa — olib tashlaydi).
    $$("[data-svc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var box = boxes.filter(function (b) { return b.value === btn.dataset.svc; })[0];
        if (!box) return;
        box.checked = !box.checked;
        render();
        if (box.checked && window.matchMedia("(max-width: 1023px)").matches) {
          root.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
    // ?tanlash=dokon — boshqa sahifadan kelganda xizmat oldindan belgilanadi.
    var pre = new URLSearchParams(location.search).get("tanlash");
    boxes.forEach(function (b) { if (b.value === pre) b.checked = true; });
    render();
    return {
      reset: function () { boxes.forEach(function (b) { b.checked = false; }); render(); },
      summary: function () {
        var c = compute();
        return {
          names: c.list.map(function (b) { return b.dataset.name; }).join(", "),
          count: c.list.length,
          jami: "≈ " + mln(c.total) + " mln so'm" + (c.pct ? " (chegirma −" + c.pct + "%)" : "")
        };
      }
    };
  })();

  // Bog'lanish: bitta forma, 3 tab (Demo / Buyurtma / Savol). ?tur=demo|buyurtma|savol&xabar=...
  var contactTabs = (function () {
    var form = $("#ariza-form");
    var tabs = $$("[role=tab]", form ? form.parentNode : document);
    if (!form || !tabs.length) return null;
    var tur = form.elements.tur;
    var TEXT = {
      demo: { label: "Biznesingiz haqida qisqacha", ph: "Masalan: kiyim do'koni, 200 ga yaqin mahsulot, buyurtmalar hozir Telegram'da qo'lda yoziladi", btn: "Demo so'rash" },
      buyurtma: { label: "Nima kerak?", ph: "Masalan: oziq-ovqat do'konimga katalog va buyurtma sayti kerak", btn: "Ariza yuborish" },
      savol: { label: "Savolingiz", ph: "Masalan: tayyor saytimga Telegram bot ulasa bo'ladimi?", btn: "Savol yuborish" }
    };
    var label = $("[data-tavsif-label]", form);
    var ta = form.elements.tavsif;
    var btnText = $("button[type=submit] .btn-text", form);

    function select(name, focus) {
      if (!TEXT[name]) name = "demo";
      tabs.forEach(function (t) {
        var on = t.dataset.tab === name;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      $$("[data-only]", form).forEach(function (el) { el.hidden = el.dataset.only !== name; });
      $$("[data-intro]").forEach(function (el) { el.hidden = el.dataset.intro !== name; });
      tur.value = name;
      label.textContent = TEXT[name].label;
      ta.placeholder = TEXT[name].ph;
      btnText.textContent = TEXT[name].btn;
      btnText.dataset.idle = TEXT[name].btn;
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t.dataset.tab, false); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        select(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true);
      });
    });
    var q = new URLSearchParams(location.search);
    select(q.get("tur") || "demo", false);
    var xabar = q.get("xabar");
    if (xabar && !ta.value.trim()) ta.value = xabar.slice(0, 800);
    var paket = q.get("paket");
    if (paket && form.elements.paket) form.elements.paket.value = paket;
    return {
      extra: function (d) {
        var t = tur.value;
        if (t === "buyurtma") return { paket: String(d.get("paket") || "") || "Buyurtma" };
        return { paket: t === "savol" ? "Savol" : "Bepul demo" };
      },
      current: function () { return tur.value; },
      reselect: function () { select(tur.value, false); }
    };
  })();

  // Ariza formalari. Tekshiruv ariza-worker/src/validate.ts bilan bir xil.
  // Ariza meta[name=ariza-url] manzilidagi Cloudflare Worker'ga ketadi, u bot orqali guruhga tashlaydi
  // (bot tokeni saytda yo'q). Faqat Worker'ga ulanib bo'lmasa — zaxira: Telegram chati tayyor matn bilan.
  (function () {
    var USERNAME = "abdulmajid_sharipov";
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var TELEGRAM_RE = /^@?[A-Za-z][A-Za-z0-9_]{4,31}$/;

    function normalizePhone(raw) {
      if (/[^\d\s()+-]/.test(raw)) return null;
      var digits = raw.replace(/\D/g, "");
      if (!/^998\d{9}$/.test(digits)) return null;
      if (raw.indexOf("+") !== -1 && raw.trim().charAt(0) !== "+") return null;
      return "+" + digits;
    }

    // Maydon -> xato matni (bo'sh obyekt — hammasi to'g'ri).
    function validate(v) {
      var e = {};
      if (!v.ism) e.ism = "Ismni kiriting";
      if (!v.tel) e.tel = "Telefon raqamini kiriting";
      else if (!normalizePhone(v.tel)) e.tel = "Telefon +998 va 9 raqamdan iborat bo'lsin";
      if (v.email && (v.email.length > 254 || !EMAIL_RE.test(v.email))) e.email = "Email manzil noto'g'ri";
      if (v.telegram && !TELEGRAM_RE.test(v.telegram)) e.telegram = "Telegram username noto'g'ri (@ bilan, 5–32 belgi: harf, raqam, _)";
      if (!v.tavsif) e.tavsif = "Xabarni kiriting";
      else if (v.tavsif.length < 5) e.tavsif = "Xabar kamida 5 belgi bo'lsin";
      return e;
    }

    function showErrors(form, errors) {
      var first = null;
      $$("[data-err]", form).forEach(function (span) {
        var name = span.dataset.err;
        var input = form.elements[name];
        var msg = errors[name] || "";
        span.textContent = msg;
        if (!input) return;
        if (msg) {
          input.setAttribute("aria-invalid", "true");
          if (!span.id) span.id = form.id + "-err-" + name;
          input.setAttribute("aria-describedby", span.id);
          if (!first) first = input;
        } else {
          input.removeAttribute("aria-invalid");
          input.removeAttribute("aria-describedby");
        }
      });
      if (first) first.focus();
    }

    function fallbackText(v, extra) {
      return "Assalomu alaykum! Saytingizdan ariza:\n" +
        "Ism: " + v.ism + "\nTelefon: " + v.tel +
        (v.email ? "\nEmail: " + v.email : "") +
        (v.telegram ? "\nTelegram: " + v.telegram : "") +
        (extra.paket ? "\nXizmat: " + extra.paket : "") +
        (extra.jami ? "\nJami: " + extra.jami : "") +
        "\nXabar: " + v.tavsif;
    }

    function setup(form, getExtra) {
      var status = $(".status", form);
      var btn = $("button[type=submit]", form);
      var spin = $(".spin", btn);
      var btnText = $(".btn-text", btn);
      var sent = $(".sent", form);
      function busy(on) {
        btn.disabled = on; spin.hidden = !on;
        btn.setAttribute("aria-busy", String(on));
        btnText.textContent = on ? "Yuborilmoqda..." : (btnText.dataset.idle || "Ariza yuborish");
      }
      function say(text, err) { status.textContent = text; status.classList.toggle("err", !!err); }
      form.addEventListener("input", function () { sent.hidden = true; });

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var d = new FormData(form);
        var v = {
          ism: String(d.get("ism") || "").trim(),
          tel: String(d.get("tel") || "").trim(),
          email: String(d.get("email") || "").trim(),
          telegram: String(d.get("telegram") || "").trim(),
          tavsif: String(d.get("tavsif") || "").trim()
        };
        var errors = validate(v);
        var extra = getExtra(d);
        if (extra.error) say(extra.error, true); else say("", false);
        showErrors(form, errors);
        if (Object.keys(errors).length || extra.error) return;

        var url = ($("meta[name=ariza-url]") || {}).content || "";

        function openTelegram(reason) {
          var text = fallbackText(v, extra);
          var link = "https://t.me/" + USERNAME + "?text=" + encodeURIComponent(text);
          if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
          status.classList.add("err");
          status.textContent = reason + " Zaxira: Telegram chati ochilmoqda — xabar tayyor, \"Yuborish\" ni bosing. ";
          var a = document.createElement("a");
          a.href = link; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Ochilmasa — shu yerni bosing";
          status.appendChild(a);
          setTimeout(function () { window.open(link, "_blank", "noopener"); }, 1500);
        }

        if (!url) { openTelegram("Ariza serveri hozircha ulanmagan."); return; }

        sent.hidden = true;
        busy(true);
        say("", false);
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ism: v.ism, tel: v.tel, email: v.email, telegram: v.telegram, tavsif: v.tavsif,
            paket: extra.paket || "", jami: extra.jami || "", sayt: String(d.get("sayt") || "")
          })
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; });
          })
          .then(function (r) {
            if (r.res.ok) {
              form.reset();
              showErrors(form, {});
              if (extra.onSent) extra.onSent();
              say("", false);
              sent.hidden = false;
            } else if (r.res.status === 400 && r.data && r.data.field) {
              // Worker rad etdi (masalan, email domeni MX yozuvisiz) — foydalanuvchi to'g'rilaydi.
              var er = {}; er[r.data.field] = r.data.error;
              showErrors(form, er);
              say("", false);
            } else if (r.res.status === 429) {
              openTelegram("Juda ko'p urinish bo'ldi, keyinroq qayta urining.");
            } else {
              openTelegram("Arizani yuborib bo'lmadi.");
            }
          })
          .catch(function () { openTelegram("Ariza serveriga ulanib bo'lmadi."); })
          .finally(function () { busy(false); });
      });
    }

    var main = $("#ariza-form");
    if (main) {
      setup(main, function (d) {
        if (!contactTabs) return { paket: String(d.get("paket") || "") };
        var tab = contactTabs.current();
        var x = contactTabs.extra(d);
        // form.reset() yashirin "tur" ni ham tozalaydi — tabni saqlab qolamiz.
        x.onSent = function () { main.elements.tur.value = tab; contactTabs.reselect(); };
        return x;
      });
    }

    var cf = $("#calc-form");
    if (cf && calc) {
      setup(cf, function () {
        var s = calc.summary();
        if (!s.count) return { error: "Kamida bitta xizmatni belgilang." };
        return { paket: s.names, jami: s.jami, onSent: calc.reset };
      });
    }
  })();
})();
