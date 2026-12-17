# atoyo-e-commerce

> Qo'qondagi santexnika do'koni uchun e-commerce platformasi: veb, Android ilova, iOS (PWA), do'kon kompyuteri, televizor ekrani, Telegram bot va kanal, admin panel va AI yordamchilar — bitta baza ustida.

**Repo:** 🔒 Private repo — ko'rish uchun so'rang (2026-10-26 dan) · ~~Jonli: atoyo.uz~~ (to'xtatilgan)
**Holat:** ❄️ Muzlatilgan — 2026-10-26 da to'xtatildi

---

## Muammo

Do'kon savdosi Telegram kanali va qo'ng'iroq orqali ketardi. Mahsulot narxini
bilish uchun mijoz yozishi, sotuvchi javob berishi kerak edi — kunning katta
qismi shunga ketardi. Katalog hech qayerda tartibli turmasdi: narx o'zgarsa,
kanalda eski post qolib ketardi.

Kerak bo'lgan narsa: mijoz o'zi ko'radigan katalog, sotuvchi o'zi yangilaydigan
panel va buyurtma tushganda darrov xabar beradigan kanal.

## Stack

| Qatlam | Texnologiya |
|---|---|
| Frontend | Next.js 16 · React · TypeScript · Tailwind |
| Baza | Firebase Firestore (real-time) |
| Auth | Firebase Authentication — Google Sign-In + OTP |
| Hosting | Firebase Hosting |
| Integratsiya | Telegram Bot API — buyurtmalar guruhi, bot, kanalga avtopost, stikerlar |
| AI | Anthropic (yordamchi: savol-javob, narx va qoldiq bazadan), Gemini (rasm: tahlil, fon/rakurs, stiker) |
| Xabarnoma | SMS (Eskiz), email, push (ilova) |
| Mijoz ilovalari | Android APK (to'g'ridan-to'g'ri tarqatiladi), iOS — PWA (saytni bosh ekranga qo'shish), do'kon kompyuteri, TV ekran (brauzerda) |

## Arxitektura: asosiy qarorlar

### 1. Firestore, PostgreSQL emas

**Nega:** do'konning ma'lumot modeli oddiy (mahsulot, toifa, buyurtma) va
o'zaro bog'lanishlar kam. Firestore real-time obunani tekinga beradi — admin
panelda narx o'zgartirilsa, ochiq turgan sahifada darrov ko'rinadi. Alohida
backend va server ushlab turish kerak emas: bitta odamlik do'kon uchun bu
haqiqiy xarajat farqi.

**Narxi:** murakkab filtrlash va hisobot yozish PostgreSQL dagidan qiyinroq.
Mahsulot 50 000 dan oshsa bu qaror qayta ko'rib chiqilishi kerak.

### 2. Telegram — bildirishnoma kanali, alohida panel emas

Har yangi buyurtma va mijoz rekvizitlari darhol operator kanaliga yuboriladi.

**Nega:** sotuvchi kun bo'yi Telegram'da. Unga yangi ilova o'rnatib, uni
ochishni o'rgatish — ishlamaydigan yechim. Buyurtma o'zi keladigan joyga
kelishi kerak.

### 3. Admin panel — sayt ichida, alohida ilova emas

**Nega:** bitta kodbaza, bitta deploy, bitta auth. Mahsulot ma'lumoti bir
joyda turadi — admin ko'rgan narsa mijoz ko'rgan narsa bilan bir xil.

### 4. Firebase Hosting

**Nega:** statik build + CDN, sozlash deyarli yo'q. O'zbekistondan kirish
tezligi yetarli. VPS ushlab turish va sertifikat yangilash ishi qolmaydi.

### 5. Bazada optom narx, dona narx ustama bilan hisoblanadi

**Nega:** do'kon tovarni optom narxda biladi. Har mahsulotga ikki narx qo'lda yozilsa,
biri albatta eskirib qoladi. Bitta narx va bitta ustama foizi — xato kamroq. Tannarx
alohida yoziladi va mijozga hech qachon chiqmaydi (foyda hisoboti uchun).

### 6. AI sarfiga limit — summaga yetganda o'zi to'xtaydi

**Nega:** AI yordamchi va rasm generatsiyasi har so'rovda pul turadi. Do'kon egasi
oy oxirida kutilmagan hisob olmasligi kerak. Limit sozlamada; har rasm urinishidan
oldin taxminiy narx ko'rsatiladi.

### 7. 3D ko'rinish — sozlamada yoqiladi, standart holatda o'chiq

**Nega:** 3D kutubxonalar og'ir, telefonda sekin internet bilan sayt sekinlashadi.
O'chiq bo'lsa 3D kodi umuman yuklanmaydi. Modellar kategoriya bo'yicha namunaviy —
10 000+ mahsulotga alohida model yasab bo'lmaydi.

## Holat

Loyiha 2026-10-26 da to'xtatilgan (pastda). Quyidagilar to'xtatilishdan oldin ishlagan —
egasi loyihani ishga tushirib yig'gan demo (238 sahifa, kompyuter va telefon ko'rinishi) bo'yicha.

**Mijoz uchun:**
- Katalog: toifa, brend, davlat, narx bo'yicha filtr, qidiruv; savat, sevimlilar,
  ro'yxatdan o'tmasdan «1 klikda» buyurtma; sharhlar
- To'lov: kartaga o'tkazma + chek yuklash (onlayn to'lov ulanguncha)
- Yetkazib berish: bepul radius, hududlar bo'yicha narx, o'rnatib berish xizmati; promokodlar
- Optom mijozlar: viloyatdagi do'konlar maxfiy kalit bilan kirib optom narxni ko'radi
- Blog, savol-javob, maxfiylik siyosati; Google Sign-In va OTP
- Android ilova (APK, yangilanishni o'zi eslatadi), iOS uchun PWA, do'kon kompyuteri
- TV ekran: do'kondagi televizorda mahsulotlar aylanadi — katta rasm, narx, QR kod; ilova shart emas
- 3D ko'rinish (sinov): kategoriya modeli barmoq bilan aylantiriladi, qoplama almashtiriladi
- AI yordamchi saytda, ilovada va botda: savollarga javob, narx va qoldiq bazadan,
  rasm bo'yicha o'xshash mahsulot; botda buyurtmani o'zi qabul qiladi

**Do'kon uchun (admin panel):**
- Mahsulot: turlar (o'lcham, rang — har biriga narx va zaxira), 10 rasm, 3 video,
  rasmni Ctrl+V bilan qo'yish; CSV/Excel import; o'chirilganlar savati
- AI kontent: rasmni tahlil qilish, fon/rakurs/interyer generatsiyasi (asl mahsulot
  o'zgarmaydi); o'zbekcha nom va rasmdan tavsif, en/ru tarjimasini AI to'ldiradi *(egasi ma'lumoti)*
- Mahsulotni Telegram guruhidan ham kiritish — rasm va ma'lumot tashlansa yetarli
- Ombor: kirim (tarixi bilan), chiqim, qaytish, sanoq
- Buyurtmalar: Telegram guruhidagi tugmalar bilan holat (qabul, yetkazishda, yakunlandi)
- Hisobot: tushum, foyda (sotuv − tannarx), o'rtacha chek, kunlik grafik, top mahsulotlar
- Telegram kanalga avtopost (navbat bilan), kanalga xabar yuborish; stikerlar to'plami
  va AI bilan stiker yasash
- Xarajatlar: Firebase, AI, domen, SMS — muddati yaqinlashsa guruhga eslatma
- Sozlamalar: TV ekran, 3D rejim, AI limitlari, email, Android yangilanishi, sahifa matnlari

**Hali yo'q edi:**
- Jonli onlayn to'lov: Payme/Click integratsiyasi kodda tayyor, merchant kaliti ulanmagan — jonli to'lov ishlamagan (egasi ma'lumoti)

## Bog'liq loyihalar

- [`atoyo-ai-bot`](https://github.com/Abdulmajidkhan007/telegram-bots) — rasmni katalog kartochkasiga aylantiradi
- [`atoyo-rag-bot`](https://github.com/Abdulmajidkhan007/telegram-bots) — katalog ustida AI savol-javob

## Havolalar

- Repo: 🔒 Private repo — ko'rish uchun so'rang
- Jonli sayt: yo'q (2026-10-26 dan atoyo.uz vaqtincha sahifaga yo'naltiriladi)

---

## To'xtatilishi (2026-10-26)

**Asosiy sabab (egasi, 2026-10-26):** atoyo.uz dagi do'kon xodimlarining butun tizimni
boshqarishga vaqti yo'q (mahsulot kiritish, buyurtmalarni ko'rish — buni kimdir doim
qilib turishi kerak). Shuning uchun 2026-10-26 da Firebase loyihasi (`atoyo-uz`) o'chirildi,
repo private qilindi.

**Holat (rost):**
- Kod GitHub'da (private repo), o'zgarishsiz.
- Firebase loyihasi o'chirilgan: Google Cloud'da 30 kun ichida (taxminan 2026-11-25 gacha)
  qayta tiklash mumkin. Firestore (≈500 mahsulot), Storage va Auth ma'lumoti **hali
  eksport qilinmagan** — buning uchun avval loyihani tiklash kerak.
- Ahost'dagi atoyo.uz domeni egasida; vaqtincha sahifa:
  `site/atoyo-pauza/` (GitHub Pages).
- @Atoyo_uz_bot sayt bazasiga ulangan — Firebase'siz ishlamaydi deb hisoblanadi
  (tekshirilmagan).

**Reja:** kodni boshqa santexnika do'konlariga taklif qilish — har biriga o'z Firebase
loyihasi va domeni, xarajat mijoz tomonida yoki oylik xizmatga qo'shilgan holda, yozma
kelishuv bilan.

**Saboq:** xarajat kelishuvi ishdan oldin yozma bo'lishi kerak; Firebase'da
budjet ogohlantirishi (budget alert) boshidan qo'yilishi shart.

*Oxirgi yangilanish: 2026-12-17 (Payme/Click holati — egasi ma'lumoti)*
