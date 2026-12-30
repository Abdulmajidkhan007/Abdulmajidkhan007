# Abdulmajidkhan007 — profil repo qoidalari

Repo nomi = GitHub username → `README.md` profil sahifasida chiqadi. Ayni paytda
portfolio xaritasi va rezyume: ish beruvchi 2 daqiqada kimligimni tushunsin.
**Bu repo ommaviy.** Shaxsiy va ichki hujjatlar (reja, ish hisoboti, sessiyalar, mijozlar,
kompyuter, kanal matnlari, post qoralamalari) — yopiq **`Abdulmajidkhan007/hujjatlar`** repoda
(2026-11-01 dan). Bu yerga ularni qaytarib yozma.
**Yangi sessiya `hujjatlar` repodagi `docs/REJA.md` dan boshlaydi.**

## Tuzilish
- `README.md` — profil: rezyume + loyihalar jadvali
- `case-studies/<nom>.md` (+ `img/`) — yopiq mahsulot loyihalarining kodsiz case study'si (inglizcha)
- `docs/<repo>.md` — har loyiha sahifasi (namuna `docs/SHABLON.md`)
- `docs/KEYS-ATOYO.md` — keys. **Rezyume bu repoda yo'q** — eng oxirgisi `hujjatlar/rezyume/`,
  barqaror PDF — portfolio-3d «Rezyume yuklab olish»
- `vizitka/` — vizitka (manba HTML, bosma PDF, PNG); lavozim/telefon o'zgarsa yangilanadi
- `hujjatlar` repoda: `docs/REJA.md`, `docs/ISH-HISOBOTI.md`, `docs/SESSIYALAR.md`,
  `docs/KANALLAR.md`, `docs/MUQOVA-XATI.md`, `docs/KOMPYUTER.md`, `docs/MIJOZ-*.md`,
  `posts/YYYY-MM-DD-<repo>-<mavzu>.md` (har post alohida fayl)
- `site/` — xizmatlar sayti nafisoft.uz (GitHub Pages, `.github/workflows/pages.yml`), ko'p sahifali statik HTML:
  `index.html` (bosh), `xizmatlar/`, `narxlar/` (paketlar + kalkulyator), `loyihalar/`, `savollar/` (FAQPage),
  `boglanish/` (forma: Demo/Buyurtma/Savol), `sorovnoma/` (umumiy so'rovnoma → Worker `POST /sorovnoma`),
  `demo-atoyo.html` va `demo-klinika.html` (noindex, namuna ma'lumot); umumiy `assets/site.css` va `assets/site.js`, `assets/icons.svg` (ikonkalar), `assets/logo.svg`, `assets/fonts/`; header/footer
  hamma sahifada bir xil (`tests/site.mjs` tekshiradi); `robots.txt`, `sitemap.xml`, `llms.txt` (AI agentlar uchun) — yangi sahifa qo'shilsa yangilanadi.
  Tillar: `site/ru/` va `site/en/` qo'lda tahrirlanmaydi. O'zbekcha sahifa o'zgarsa, tarjimasini `tools/lugat.json` ga qo'shib, `python3 tools/til.py` ishga tushiriladi (yetishmagani: `--yoq`).
  `site/keys-atoyo.html` — keys sahifasi. Ariza formalari (`narxlar/`, `boglanish/`, `ariza-url` meta) `ARIZA_URL` ga (`ariza-worker/`,
  Cloudflare Worker — token GitHub Secrets → `.github/workflows/ariza-worker.yml` → Worker secret) yuboradi; URL bo'sh/xato bo'lsa
  Telegram chatini tayyor matn bilan ochadi

## README qoidalari
- Profil sahifasida nisbiy havola ishonchsiz → ichki havolalar TO'LIQ URL:
  `https://github.com/Abdulmajidkhan007/Abdulmajidkhan007/blob/main/docs/<fayl>.md`
- JS va ko'p HTML ishlamaydi: markdown jadval, badge, rasm, `<img align>`.
- Qisqa va skanerlanadigan; batafsili `docs/` da.
- Tarkib (2026-12-10, **inglizcha** — xalqaro HR uchun): ism (H1) → 1 gap: lavozim · Uzbekistan · stack →
  kontaktlar → Experience → **Featured projects** jadvali (nom · 1 gap · stack · havolalar) →
  skrinshotlar → Stack → oxirida «Private projects: code available on request for hiring purposes.»
- Loyihalar 2 turga bo'linadi. **Mahsulot** (Gashtak, Lahza, Memory Game, Organick, atoyo va
  pul topishga mo'ljallangan boshqalar): repo yopiq, faqat jonli havola + skrinshot +
  `case-studies/<nom>.md` (kodsiz: muammo → yechim → 3–4 qaror va NEGA → natija; biznes modeli,
  narx, reja, ichki URL/IP, kod yozilmaydi). Yopiq repoga havola qo'yilmaydi (404).
  **Ko'rgazma** (Hamyon, portfolio-3d, …): public, `LICENSE` — All rights reserved.
  A.L.I.A. — jamoaviy loyiha, Nurullohning ochiq repo'siga havola qoladi.
- README'ga shaxsiy ma'lumot (yosh, maktab yillari, manzil, telefon, maosh) yozilmaydi.
- Holat matnda rostini: beta, in development, prototype, stopped. Tugallanmagan narsa "live" emas.
- Stack'da versiya faqat hozirgi major bo'lsa (React 19, Next.js 16, Tailwind v4, Vite 8,
  Prisma 7); aks holda versiyasiz. `docs/` da aniq versiya — fakt sifatida.

## docs/<repo>.md
Bir qatorli tavsif · muammo (kim uchun) · stack (aniq versiyalar) · arxitektura: 3–5 asosiy
qaror va **NEGA** (eng muhimi) · holat: nima ishlaydi, nima yo'q — rostini · havolalar ·
oxirgi yangilanish sanasi.

## Qoidalar
- Til o'zbekcha, texnik atamalar inglizcha.
- Kalit, token, `.env` bu repoda BO'LMAYDI.
- Holat bo'rttirilmaydi: tugallanmagan loyiha ✅ deb yozilmaydi.
- Loyiha o'zgarsa `docs/<repo>.md` yangilanadi + sana; README jadvali va `docs/` doim mos.
- Taxmin qilinmaydi: holat repodagi kod, README va commit'lardan olinadi.
- **Har loyihada sezilarli o'zgarish bo'lsa — post qoralamasi yoziladi** (`hujjatlar` repo `posts/`),
  qaysi repoda ishlanayotganidan qat'i nazar. Faqat rost: sinalmagan narsa "ishlaydi" deb yozilmaydi.
