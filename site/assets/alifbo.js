// Demo sahifalar uchun: ekrandagi o'zbekcha matnni yangi alifboda ko'rsatadi (sh→ş, ch→ç, o'→ö, g'→ğ).
// Faqat ko'rinadigan matn o'zgaradi; demo kodi, qiymatlari va saqlangan ma'lumotlari eski holicha qoladi.
(function () {
  "use strict";
  // Brend va inglizcha so'zlar o'zgarmaydi.
  var QOLSIN = /^(bosch|push|click|touch|switch|cash|flash|dashboard|search|shop|chrome|watch|shower|techno|tech|matcha|chat-id)$/i;
  var KERAK = /sh|ch|[og]['‘’ʻʼ`]/i;
  function sozi(w) {
    if (QOLSIN.test(w)) return w;
    return w
      .replace(/O['‘’ʻʼ`]/g, "Ö").replace(/o['‘’ʻʼ`]/g, "ö")
      .replace(/G['‘’ʻʼ`]/g, "Ğ").replace(/g['‘’ʻʼ`]/g, "ğ")
      .replace(/S[Hh]/g, "Ş").replace(/sh/g, "ş")
      .replace(/C[Hh]/g, "Ç").replace(/ch/g, "ç");
  }
  function ogir(t) {
    // Havola, email va @nomlar butunligicha qoladi.
    return t.replace(/\S*(?:@|:\/\/|\/\w|\w\.\w)\S*|[A-Za-z'‘’ʻʼ`]+/g, function (m) {
      return /@|\/|\w\.\w/.test(m) ? m : sozi(m);
    });
  }
  var ATR = ["placeholder", "title", "aria-label", "alt"];
  function tugun(n) {
    if (n.nodeType === 3) {
      if (KERAK.test(n.nodeValue) && !(n.parentNode && /^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(n.parentNode.nodeName))) {
        var y = ogir(n.nodeValue);
        if (y !== n.nodeValue) n.nodeValue = y;
      }
      return;
    }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|CODE)$/.test(n.nodeName)) return;
    ATR.forEach(function (a) {
      var v = n.getAttribute(a);
      if (v && KERAK.test(v)) { var y = ogir(v); if (y !== v) n.setAttribute(a, y); }
    });
    // <option> da value bo'lmasa, qiymat matndan olinadi: avval eskisini saqlaymiz.
    if (n.nodeName === "OPTION" && !n.hasAttribute("value")) n.setAttribute("value", n.textContent);
    for (var c = n.firstChild; c; c = c.nextSibling) tugun(c);
  }
  tugun(document.documentElement);
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === "childList") Array.prototype.forEach.call(m.addedNodes, tugun);
      else tugun(m.target);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
})();
