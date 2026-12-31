// nafisoft.uz — umumiy skript (barcha sahifalar, defer). Har bo'lim o'z elementi bo'lsagina ishlaydi.
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Ekrandagi matn sahifa tilida (uz, ru, en). Arizaning o'zi bizga doim o'zbekcha keladi.
  var LANG = document.documentElement.lang;
  function T(uz, ru, en) { return LANG === "ru" ? ru : LANG === "en" ? en : uz; }

  // Eski bitta sahifali manzillar (nafisoft.uz/#ariza va h.k.) — tegishli yangi sahifaga.
  (function () {
    if (document.body.dataset.page !== "home") return;
    var map = {
      "#ariza": "/boglanish/",
      "#kalkulyator": "/narxlar/#kalkulyator",
      "#ishlar": "/loyihalar/",
      "#keys": "/loyihalar/#keys",
      "#botlar": "/loyihalar/#botlar",
      "#paketlar": "/narxlar/",
      "#savollar": "/savollar/",
      "#qanday-ishlaydi": "/xizmatlar/#qanday-ishlaydi"
    };
    var to = map[location.hash];
    if (to) location.replace((LANG === "uz" ? "" : "/" + LANG) + to);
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
      btn.setAttribute("aria-label", open ? T("Menyuni yopiş", "Закрыть меню", "Close menu") : T("Menyuni oçiş", "Открыть меню", "Open menu"));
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

  // Slayder: surish CSS scroll-snap bilan, tugmalar qo'shimcha.
  $$("[data-slider]").forEach(function (box) {
    var list = $(".slides", box);
    var btns = $$("[data-dir]", box);
    function upd() {
      btns[0].disabled = list.scrollLeft < 4;
      btns[1].disabled = list.scrollLeft + list.clientWidth > list.scrollWidth - 4;
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        list.scrollBy({ left: Number(b.dataset.dir) * (list.firstElementChild.offsetWidth + 16) });
      });
    });
    list.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  });

  // Nusxalash tugmasi.
  $$("[data-copy]").forEach(function (b) {
    var asl = b.textContent;
    b.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(b.dataset.copy).then(function () {
        b.textContent = "Nusxalandi";
        setTimeout(function () { b.textContent = asl; }, 1600);
      }, function () { /* ruxsat berilmasa raqam ko'rinib turadi */ });
    });
  });

  // Tepaga tugmasi (halqa o'qilgan qismni ko'rsatadi) va yo'l chizig'i (--p: 0..1).
  (function () {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "to-top";
    btn.setAttribute("aria-label", T("Tepaga qaytiş", "Наверх", "Back to top"));
    btn.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><circle class="ring" cx="24" cy="24" r="22" pathLength="1"/><path d="M24 32V17M17 23l7-7 7 7"/></svg>';
    document.body.appendChild(btn);
    btn.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
    var roads = $$("[data-road]");
    var kutmoqda = false;
    function upd() {
      kutmoqda = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      btn.style.setProperty("--p", max > 0 ? Math.min(1, window.scrollY / max).toFixed(3) : 0);
      btn.classList.toggle("show", window.scrollY > window.innerHeight * 0.7);
      roads.forEach(function (el) {
        var k = el.getBoundingClientRect();
        var p = Math.max(0, Math.min(1, (window.innerHeight * 0.75 - k.top) / k.height));
        el.style.setProperty("--p", p.toFixed(3));
        $$("li", el).forEach(function (li, i, all) { li.classList.toggle("on", p >= i / all.length + 0.02); });
      });
    }
    function sora() { if (!kutmoqda) { kutmoqda = true; requestAnimationFrame(upd); } }
    window.addEventListener("scroll", sora, { passive: true });
    window.addEventListener("resize", sora);
    upd();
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
            if (!article) throw new Error("article yöq");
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
    function pul(ming) { return T(mln(ming) + " mln söm", mln(ming) + " млн сум", mln(ming).replace(",", ".") + "M UZS"); }
    function compute() {
      var list = boxes.filter(function (b) { return b.checked; });
      var sum = list.reduce(function (t, b) { return t + Number(b.dataset.price); }, 0);
      var pct = list.length >= 3 ? 10 : list.length === 2 ? 5 : 0;
      var disc = Math.round(sum * pct / 100);
      return { list: list, sum: sum, pct: pct, disc: disc, total: sum - disc };
    }
    function render() {
      var c = compute();
      sumEl.textContent = pul(c.sum);
      discRow.hidden = c.pct === 0;
      discLabel.textContent = T("Çegirma (−" + c.pct + "%, " + c.list.length + " ta xizmat)", "Скидка (−" + c.pct + "%, услуг: " + c.list.length + ")", "Discount (−" + c.pct + "%, " + c.list.length + " services)");
      discEl.textContent = "−" + pul(c.disc);
      totalEl.textContent = "≈ " + pul(c.total);
      $$("[data-svc]").forEach(function (btn) {
        var on = boxes.some(function (b) { return b.value === btn.dataset.svc && b.checked; });
        btn.setAttribute("aria-pressed", String(on));
        if (btn.dataset.label === undefined) btn.dataset.label = btn.textContent;
        btn.textContent = on ? T("✓ Tanlandi", "✓ Выбрано", "✓ Selected") : btn.dataset.label;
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
          jami: "≈ " + mln(c.total) + " mln söm" + (c.pct ? " (çegirma −" + c.pct + "%)" : "")
        };
      }
    };
  })();

  // Bog'lanish: bitta forma, 2 tab (Buyurtma / Savol). ?tur=buyurtma|savol&paket=...&xabar=...
  // Noma'lum yoki eski ?tur= qiymati — Buyurtma tabi.
  function contactTabs(form, q) {
    var tabs = $$("[role=tab]", form ? form.parentNode : document);
    if (!form || !tabs.length) return null;
    var tur = form.elements.tur;
    var TEXT = {
      buyurtma: {
        label: T("Nima kerak?", "Что нужно?", "What do you need?"),
        ph: T("Masalan: oziq-ovqat dökonimga katalog va buyurtma sayti kerak", "Например: продуктовому магазину нужен сайт с каталогом и заказами", "For example: my grocery store needs a website with a catalog and orders"),
        btn: T("Ariza yuboriş", "Отправить заявку", "Send request")
      },
      savol: {
        label: T("Savolingiz", "Ваш вопрос", "Your question"),
        ph: T("Masalan: tayyor saytimga Telegram bot ulasa böladimi?", "Например: можно ли подключить Telegram-бота к готовому сайту?", "For example: can you connect a Telegram bot to my existing website?"),
        btn: T("Savol yuboriş", "Отправить вопрос", "Send question")
      }
    };
    var label = $("[data-tavsif-label]", form);
    var ta = form.elements.tavsif;
    var btnText = $("button[type=submit] .btn-text", form);

    // Har tabning matni alohida: "So'rang" havolasidan kelgan savol Buyurtma tabiga o'tib qolmasin.
    var matn = { buyurtma: "", savol: "" };

    function select(name, focus) {
      if (!TEXT[name]) name = "buyurtma";
      if (TEXT[tur.value] && tur.value !== name) {
        matn[tur.value] = ta.value;
        ta.value = matn[name];
      }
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
    // Eski havolalar aniq xizmat nomi bilan keladi: yo'nalish tanlanadi, nomi matnga yoziladi.
    var YON = { "Savdo va ombor hisobi": "CRM va hisob tizimi", "Dastur ishlab chiqish": "Muammoga qarab dastur" };
    // Havoladagi tanlov. Odam yozib qo'ygan matn ustiga yozilmaydi.
    function apply(q) {
      select(q.get("tur") || "buyurtma", false);
      var xabar = q.get("xabar");
      if (xabar && !ta.value.trim()) ta.value = xabar.slice(0, 800);
      var paket = q.get("paket");
      if (paket && form.elements.paket) {
        var sel = form.elements.paket;
        var bor = $$("option", sel).some(function (o) { return o.value === paket; });
        sel.value = bor ? paket : YON[paket] || "Sayt, bot yoki ilova";
        if (!bor && !ta.value.trim()) ta.value = paket + ": ";
      }
    }
    apply(q);
    return {
      apply: apply,
      extra: function (d) {
        if (tur.value === "savol") return { paket: "Savol" };
        return { paket: String(d.get("paket") || "") || "Buyurtma" };
      },
      current: function () { return tur.value; },
      reselect: function () { select(tur.value, false); }
    };
  }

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
      if (!v.ism) e.ism = T("Ismni kiriting", "Введите имя", "Enter your name");
      if (!v.tel) e.tel = T("Telefon raqamini kiriting", "Введите номер телефона", "Enter your phone number");
      else if (!normalizePhone(v.tel)) e.tel = T("Telefon +998 va 9 raqamdan iborat bölsin", "Номер: +998 и ещё 9 цифр", "Use +998 followed by 9 digits");
      if (v.email && (v.email.length > 254 || !EMAIL_RE.test(v.email))) e.email = T("Email manzil notöğri", "Неверный адрес email", "This email address is not valid");
      if (v.telegram && !TELEGRAM_RE.test(v.telegram)) e.telegram = T("Telegram username notöğri (@ bilan, 5–32 belgi: harf, raqam, _)", "Неверное имя в Telegram (с @, 5–32 символа: латинские буквы, цифры, _)", "This Telegram username is not valid (with @, 5–32 characters: letters, digits, _)");
      if (!v.tavsif) e.tavsif = T("Xabarni kiriting", "Введите сообщение", "Enter a message");
      else if (v.tavsif.length < 5) e.tavsif = T("Xabar kamida 5 belgi bölsin", "Сообщение должно быть не короче 5 символов", "The message must be at least 5 characters");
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
        btnText.textContent = on ? T("Yuborilmoqda...", "Отправляем...", "Sending...") : (btnText.dataset.idle || T("Ariza yuboriş", "Отправить заявку", "Send request"));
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
        var extra = getExtra(d);
        // So'rovnoma: xabar bitta maydondan emas, javoblardan yig'iladi.
        if (typeof extra.tavsif === "string") v.tavsif = extra.tavsif;
        var errors = validate(v);
        if (extra.error) say(extra.error, true); else say("", false);
        showErrors(form, errors);
        if (Object.keys(errors).length || extra.error) return;

        var url = ($("meta[name=ariza-url]") || {}).content || "";

        function openTelegram(reason) {
          var text = fallbackText(v, extra);
          var link = "https://t.me/" + USERNAME + "?text=" + encodeURIComponent(text);
          if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
          status.classList.add("err");
          status.textContent = reason + T(" Zaxira: Telegram çati oçilmoqda — xabar tayyor, \"Yuboriş\" ni bosing. ", " Открываем чат Telegram: текст готов, нажмите «Отправить». ", " Opening a Telegram chat: the text is ready, just press Send. ");
          var a = document.createElement("a");
          a.href = link; a.target = "_blank"; a.rel = "noopener"; a.textContent = T("Oçilmasa — şu yerni bosing", "Не открылось? Нажмите сюда", "Didn't open? Click here");
          status.appendChild(a);
          setTimeout(function () { window.open(link, "_blank", "noopener"); }, 1500);
        }

        if (!url) { openTelegram(T("Ariza serveri hozirça ulanmagan.", "Сервер заявок пока не подключён.", "The request server is not connected yet.")); return; }

        sent.hidden = true;
        busy(true);
        say("", false);
        fetch(extra.yol ? url.replace(/\/$/, "") + extra.yol : url, {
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
              var er = {}; er[r.data.field] = T(r.data.error, "Проверьте это поле", "Please check this field");
              showErrors(form, er);
              say("", false);
            } else if (r.res.status === 429) {
              openTelegram(T("Juda köp uriniş böldi, keyinroq qayta urining.", "Слишком много попыток, попробуйте позже.", "Too many attempts, please try again later."));
            } else {
              openTelegram(T("Arizani yuborib bölmadi.", "Не удалось отправить заявку.", "The request could not be sent."));
            }
          })
          .catch(function () { openTelegram(T("Ariza serveriga ulanib bölmadi.", "Нет связи с сервером заявок.", "Could not reach the request server.")); })
          .finally(function () { busy(false); });
      });
    }

    function contact(form, q) {
      var tabs = contactTabs(form, q);
      setup(form, function (d) {
        if (!tabs) return { paket: String(d.get("paket") || "") };
        var tab = tabs.current();
        var x = tabs.extra(d);
        // form.reset() yashirin "tur" ni ham tozalaydi — tabni saqlab qolamiz.
        x.onSent = function () { form.elements.tur.value = tab; tabs.reselect(); };
        return x;
      });
      return tabs;
    }

    var main = $("#ariza-form");
    if (main) {
      contact(main, new URLSearchParams(location.search));
    } else if (window.HTMLDialogElement) {
      // Boshqa sahifalarda "Ariza" havolasi formani shu yerning o'zida, oynada ochadi. Forma bitta joyda
      // turadi: boglanish/ dan olinadi. Yuklanmasa yoki JS bo'lmasa — oddiy havola sifatida ishlaydi.
      (function () {
        var YOL = /^\/(?:(?:ru|en)\/)?boglanish\/$/;
        var dlg = null, tabs = null, vada = null;
        function top(a) {
          return a && a.origin === location.origin && YOL.test(a.pathname) && !a.hash ? a : null;
        }
        function yukla(url) {
          if (vada) return vada;
          vada = fetch(url)
            .then(function (res) { if (!res.ok) throw new Error("status " + res.status); return res.text(); })
            .then(function (html) {
              var doc = new DOMParser().parseFromString(html, "text/html");
              var form = $("#ariza-form", doc);
              var h1 = $("h1", doc);
              var meta = $("meta[name=ariza-url]", doc);
              if (!form || !h1) throw new Error("forma yoq");
              if (meta && !$("meta[name=ariza-url]")) document.head.appendChild(document.importNode(meta, true));
              dlg = document.createElement("dialog");
              dlg.className = "sheet ariza-oyna";
              dlg.id = "ariza-oyna";
              dlg.setAttribute("aria-labelledby", "ariza-oyna-h");
              var bar = document.createElement("div");
              bar.className = "sheet-bar";
              var h = document.createElement("h2");
              h.className = "sheet-title"; h.id = "ariza-oyna-h"; h.textContent = h1.textContent;
              var x = document.createElement("button");
              x.type = "button"; x.className = "sheet-close"; x.textContent = "✕";
              x.setAttribute("aria-label", T("Yopiş", "Закрыть", "Close"));
              x.addEventListener("click", function () { dlg.close(); });
              bar.append(x, h);
              var body = document.createElement("div");
              body.className = "sheet-body";
              body.appendChild(document.importNode(form.parentNode, true));
              dlg.append(body, bar);
              dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
              dlg.addEventListener("close", function () { if (!$("dialog[open]")) document.body.classList.remove("no-scroll"); });
              document.body.appendChild(dlg);
              tabs = contact($("#ariza-form", dlg), new URLSearchParams());
            });
          vada.catch(function () { vada = null; });
          return vada;
        }
        document.addEventListener("pointerover", function (e) {
          var a = top(e.target.closest && e.target.closest("a"));
          if (a && e.pointerType === "mouse") yukla(a.pathname).catch(function () {});
        });
        document.addEventListener("click", function (e) {
          var a = top(e.target.closest("a"));
          if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === "_blank") return;
          e.preventDefault();
          yukla(a.pathname).then(function () {
            if (dlg.open) return;
            if (tabs) tabs.apply(new URLSearchParams(a.search));
            document.body.classList.add("no-scroll");
            dlg.showModal();
            $("[name=ism]", dlg).focus();
          }).catch(function () { location.href = a.href; });
        });
      })();
    }

    // So'rovnoma (/sorovnoma/): javoblar matnga yig'ilib, Worker'ning /sorovnoma yo'liga ketadi.
    var sf = $("#sorov-form");
    if (sf) {
      var KEY = "sorovnoma-1";
      var MAX = 3000; // ariza-worker/src/validate.ts: SOROVNOMA_TAVSIF
      var list = $("#sv-list");
      var extraCount = 0;

      var addItem = function () {
        var item = $("#sv-tpl").content.firstElementChild.cloneNode(true);
        var n = "y" + extraCount++;
        $("[data-nom]", item).name = n + "-nom";
        $("[data-izoh]", item).name = n + "-izoh";
        $$("input[type=radio]", item).forEach(function (r) { r.name = n; });
        list.appendChild(item);
        return item;
      };

      // Ism, telefon va honeypot saqlanmaydi.
      var save = function () {
        var o = {};
        new FormData(sf).forEach(function (val, k) { if (val && !/^(ism|tel|sayt)$/.test(k)) o[k] = val; });
        try { localStorage.setItem(KEY, JSON.stringify({ q: extraCount, v: o })); } catch (e) { /* saqlash yopiq */ }
      };
      try {
        var old = JSON.parse(localStorage.getItem(KEY) || "null");
        if (old) {
          for (var i = 0; i < Math.min(old.q, 20); i++) addItem();
          Object.keys(old.v).forEach(function (k) { if (sf.elements[k]) sf.elements[k].value = old.v[k]; });
        }
      } catch (e) { /* buzuq yozuv — bo'sh forma */ }
      sf.addEventListener("input", save);
      $("#sv-add").addEventListener("click", function () { $("[data-nom]", addItem()).focus(); });

      var javoblar = function (d) {
        var val = function (k) { return String(d.get(k) || "").trim(); };
        var out = [];
        var holat = $$("[data-savol]", sf).filter(function (t) { return val(t.name); })
          .map(function (t) { return "• " + t.dataset.savol + " " + val(t.name); });
        if (holat.length) out.push("HOZIRGI HOLAT\n" + holat.join("\n"));
        var guruh = { "Kerak": [], "Keyin": [], "Kerak emas": [], "Belgilanmagan": [] };
        $$(".sv-item", list).forEach(function (item) {
          var tanlov = $("input[type=radio]:checked", item);
          var izoh = $("[data-izoh]", item).value.trim();
          var nom = item.dataset.kerak || $("[data-nom]", item).value.trim();
          if (nom && (tanlov || izoh || !item.dataset.kerak)) {
            guruh[tanlov ? tanlov.value : "Belgilanmagan"].push("• " + nom + (izoh ? ": " + izoh : ""));
          }
        });
        Object.keys(guruh).forEach(function (g) { if (guruh[g].length) out.push(g.toUpperCase() + "\n" + guruh[g].join("\n")); });
        if (val("umumiy")) out.push("IZOH\n" + val("umumiy"));
        return out.join("\n\n");
      };

      setup(sf, function (d) {
        var matn = javoblar(d);
        var biznes = String(d.get("biznes") || "").trim();
        return {
          yol: "/sorovnoma",
          tavsif: matn,
          paket: "Sörovnoma" + (biznes ? " — " + biznes : ""),
          error: !matn ? T("Kamida bitta savolga javob bering.", "Ответьте хотя бы на один вопрос.", "Please answer at least one question.")
            : matn.length > MAX ? T("Javoblar juda uzun (" + matn.length + " / " + MAX + " belgi). Biroz qisqartiring.", "Ответы слишком длинные (" + matn.length + " / " + MAX + " символов). Немного сократите.", "The answers are too long (" + matn.length + " / " + MAX + " characters). Please shorten them.") : "",
          onSent: function () {
            $$(".sv-item:not([data-kerak])", list).forEach(function (el) { el.remove(); });
            extraCount = 0;
            try { localStorage.removeItem(KEY); } catch (e) { /* saqlash yopiq */ }
          }
        };
      });
    }

    var cf = $("#calc-form");
    if (cf && calc) {
      setup(cf, function () {
        var s = calc.summary();
        if (!s.count) return { error: T("Kamida bitta xizmatni belgilang.", "Отметьте хотя бы одну услугу.", "Select at least one service.") };
        return { paket: s.names, jami: s.jami, onSent: calc.reset };
      });
    }
  })();
})();
