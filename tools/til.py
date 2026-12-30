#!/usr/bin/env python3
"""Ruscha va inglizcha sahifalarni o'zbekchasidan yasaydi.

  python3 tools/til.py            -> site/ru va site/en ni qayta yozadi, sitemap.xml ni yangilaydi
  python3 tools/til.py --yoq      -> tarjimasi yo'q matnlarni ko'rsatadi
  python3 tools/til.py --tekshir  -> fayllar yangimi (yozmaydi), eskirgan bo'lsa xato

O'zbekcha sahifa qo'lda tahrirlanadi. Tarjima: tools/lugat.json, {"o'zbekcha": ["ruscha", "inglizcha"]}.
"""
import html, json, re, sys
from pathlib import Path

R = Path(__file__).resolve().parent.parent
S = R / "site"
SAHIFA = ["", "xizmatlar/", "narxlar/", "loyihalar/", "kompaniya/", "savollar/", "boglanish/", "sorovnoma/", "keys-atoyo.html"]
TIL = {"ru": ("ru_RU", 0), "en": ("en_US", 1)}
ORIGIN = "https://nafisoft.uz/"
# Gap ichida qoladigan teglar: matn bo'linib ketmasin.
ICHKI = re.compile(r"</?(?:a|b|strong|em|i|br|code|span|small)\b[^>]*>")
ATR = re.compile(r'(\s(?:alt|title|aria-label|placeholder|data-idle)=")([^"]*)(")')
META = re.compile(r'(<meta (?:name|property)="(?:description|og:title|og:description|og:image:alt)" content=")([^"]*)(")')
HARF = re.compile(r"[^\W\d_]{2}")
LD_SAQLA = {"@type", "@context", "@id", "url", "item", "image", "telephone", "priceCurrency", "sameAs", "availableLanguage", "addressCountry"}

LUGAT = json.loads((R / "tools/lugat.json").read_text()) if (R / "tools/lugat.json").exists() else {}
YOQ = {}


def fayl(p, til=""):
    return S / til / (p if p.endswith(".html") else p + "index.html")


def tarjima(t, n, joy):
    k = re.sub(r"\s+", " ", t).strip()
    if not HARF.search(re.sub(r"<[^>]+>|&\w+;", "", k)):
        return t
    q = qoida(k, n)
    if q:
        return t[: len(t) - len(t.lstrip())] + q + t[len(t.rstrip()):]
    if k not in LUGAT:
        YOQ.setdefault(k, joy)
        return t
    return t[: len(t) - len(t.lstrip())] + LUGAT[k][n] + t[len(t.rstrip()):]


VAQT = {"kun": ("дней", "days"), "hafta": ("недель", "weeks"), "oy": ("месяца", "months")}


def pul(son, n):
    return f"{son} млн сум" if n == 0 else f"{son.replace(',', '.')}M UZS"


def muddat(a, b, birlik, n):
    if n == 0 and birlik == "hafta" and int(b) < 5:
        return f"≈ {a}–{b} недели"
    return f"≈ {a}–{b} {VAQT[birlik][n]}"


def qoida(k, n):
    """Narx va muddat: lug'atga har birini yozish shart emas."""
    if m := re.fullmatch(r"([≈+]?) ?([\d,]+) mln söm(dan)?", k):
        belgi = m[1] + " " if m[1] == "≈" else m[1]
        return (("от ", "from ")[n] if m[3] else "") + belgi + pul(m[2], n)
    if m := re.fullmatch(r"(dan · muddat )?≈ (\d+)–(\d+) (kun|hafta|oy)", k):
        return (("и выше · срок ", "and up · timeline ")[n] if m[1] else "") + muddat(m[2], m[3], m[4], n)
    if k == "500 ming söm/oy":
        return ("500 тыс. сум/мес.", "500K UZS/month")[n]
    if k.endswith(" — izoh") and k[:-7] in LUGAT:
        return LUGAT[k[:-7]][n] + (" — комментарий", " — comment")[n]
    return None


def ld(o, n, joy):
    if isinstance(o, dict):
        return {k: v if k in LD_SAQLA else ld(v, n, joy) for k, v in o.items()}
    if isinstance(o, list):
        return [ld(x, n, joy) for x in o]
    return tarjima(o, n, joy) if isinstance(o, str) else o


def bolak(s):
    """HTML ni (matnmi, bo'lak) juftlariga ajratadi; ichki teglar matn bilan birga qoladi."""
    buf = []
    for x in re.split(r"(<[^>]+>)", s):
        if x.startswith("<") and not ICHKI.fullmatch(x):
            if buf:
                yield from chet(buf)
                buf = []
            yield False, x
        elif x:
            # "</b><span>" va "</a> <a>": alohida qismlar, bitta gap emas.
            if x.startswith("<") and not x.startswith(("</", "<br")) and any(y.startswith("</") for y in buf) and not buf_matni(buf):
                yield from chet(buf)
                buf = []
            buf.append(x)
    if buf:
        yield from chet(buf)


def buf_matni(buf):
    """Oxirgi yopilgan tegdan keyin matn bormi."""
    i = max(i for i, y in enumerate(buf) if y.startswith("</"))
    return "".join(buf[i + 1:]).strip()


def chet(buf):
    """Matn faqat bitta bo'lsa teglarsiz, aks holda chetdagi teglarsiz qaytaradi."""
    m = [i for i, x in enumerate(buf) if not x.startswith("<") and HARF.search(x)]
    if not m:
        yield False, "".join(buf)
        return
    a, b = m[0], m[-1] + 1
    ich = [x for x in buf[a:b] if x.startswith("<") and not x.startswith("<br")]
    if sum(1 if not x.startswith("</") else -1 for x in ich):  # teg jufti chetda qolgan: alohida-alohida
        for x in buf:
            yield (not x.startswith("<") and bool(HARF.search(x))), x
        return
    yield False, "".join(buf[:a])
    yield True, "".join(buf[a:b])
    yield False, "".join(buf[b:])


def yolla(s, til):
    """Ichki sahifa havolalari shu tilda qoladi."""
    q = "|".join(re.escape(p) for p in SAHIFA if p)
    return re.sub(rf'(href=")/((?:{q})?)(?=["#?])', rf"\1/{til}/\2", s)


def sahifa(p, til):
    n, s = TIL[til][1], fayl(p).read_text()
    chiq = []
    for b in re.split(r"(?s)(<!--.*?-->|<script.*?</script>|<style.*?</style>|<nav class=\"tillar\".*?</nav>)", s):
        if b.startswith('<script type="application/ld+json"'):
            m = re.match(r"(?s)(<script[^>]*>)(.*)(</script>)", b)
            o = json.dumps(ld(json.loads(m[2]), n, p), ensure_ascii=False, indent=2)
            o = re.sub(r'"(item|url)": "https://nafisoft\.uz/((?:%s)?)"' % "|".join(re.escape(x) for x in SAHIFA if x), rf'"\1": "{ORIGIN}{til}/\2"', o)
            chiq.append(f"{m[1]}\n{o}\n{m[3]}")
        elif re.match(r"<!--|<script|<style|<nav class=\"tillar", b):
            chiq.append(b)
        else:
            b = META.sub(lambda m: m[1] + tarjima(m[2], n, p) + m[3], b)
            b = ATR.sub(lambda m: m[1] + tarjima(m[2], n, p) + m[3], b)
            chiq.append(yolla("".join(tarjima(x, n, p) if t else x for t, x in bolak(b)), til))
    s = "".join(chiq)
    s = s.replace('<html lang="uz">', f'<html lang="{til}">').replace('content="uz_UZ"', f'content="{TIL[til][0]}"')
    for a in ('<link rel="canonical" href="', '<meta property="og:url" content="'):
        s = s.replace(f'{a}{ORIGIN}{p}"', f'{a}{ORIGIN}{til}/{p}"')
    if til == "ru":
        s = s.replace("fonts/geologica.woff2", "fonts/geologica-kirill.woff2", 1)
    # Til tugmalari: joriy til belgilanadi.
    s = s.replace(' aria-current="true"', "", 1).replace(f'hreflang="{til}" lang="{til}"', f'hreflang="{til}" lang="{til}" aria-current="true"', 1)
    return s.replace("<head>\n", "<head>\n<!-- tools/til.py yasagan: o'zbekcha sahifani va tools/lugat.json ni tahrirlang. -->\n", 1)


def main():
    yoz = {fayl(p, t): sahifa(p, t) for t in TIL for p in SAHIFA}
    if "--yoq" in sys.argv:
        print(json.dumps(YOQ, ensure_ascii=False, indent=0))
        return
    if YOQ:
        sys.exit(f"Tarjimasi yo'q: {len(YOQ)} ta. Ko'rish: python3 tools/til.py --yoq")
    x = (S / "sitemap.xml").read_text()
    x = re.sub(r"  <url><loc>https://nafisoft\.uz/(?:ru|en)/.*\n", "", x)
    q = "".join(m[0].replace(ORIGIN, f"{ORIGIN}{t}/", 1) for t in TIL for m in re.finditer(r"  <url><loc>https://nafisoft\.uz/([^<]*)</loc>.*\n", x) if m[1] in SAHIFA)
    yoz[S / "sitemap.xml"] = x.replace("</urlset>", q + "</urlset>")
    if "--tekshir" in sys.argv:
        eski = [str(f.relative_to(R)) for f, s in yoz.items() if not f.exists() or f.read_text() != s]
        if eski:
            sys.exit("Eskirgan, python3 tools/til.py ni ishga tushiring: " + ", ".join(eski))
        return
    for f, s in yoz.items():
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(s)
    print(f"tayyor: {len(yoz)} fayl")


if __name__ == "__main__":
    main()
