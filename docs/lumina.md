# Lahza (avval Lumina)

> Instagram uslubidagi social ilova — bare React Native CLI va TypeScript.

**Repo:** `Abdulmajidkhan007/lahza` (yopiq) · **Jonli (veb):** https://lumina-007app.web.app · **Holat:** 🚧 Qurilmoqda

---

## Muammo

React Native'da social ilovaning og'ir qismlarini — lenta, media, animatsiya,
offline kesh, push — real loyiha ustida o'rganish va mustahkamlash uchun qurilgan.

## Stack

React Native 0.79 (bare CLI, New Architecture) · React 19 · TypeScript (strict) ·
React Navigation 7 · TanStack Query 5 (AsyncStorage bilan offline kesh) · Zustand 5 ·
React Hook Form + Zod · Reanimated + Gesture Handler · @react-native-firebase
(Auth, Firestore, Storage, Messaging) · Sentry.

## Holat

**Ishlaydi (mobil + veb):** lenta, post (rasm/video), like/izoh/saqlash,
stories, highlights, reels, real-time direct xabarlar, explore, profil,
follow/block, shikoyat. Veb'da admin panel: foydalanuvchilar, faollik,
shikoyatlar. Real foydalanuvchilar post joylay boshlagan.
**Tarqatish:** veb — https://lumina-007app.web.app; Android APK — har
`main` push'da GitHub Release (`lumina.apk`), saytdagi "Get the app" shuni
yuklaydi. Play Store'ga chiqmagan.
**2026-10-09:** Firestore qoidalari: admin faqat tasdiqlangan email bilan,
`activityLogs` ga anonim yozish yopildi (emulyatorda sinaldi). Veb:
aniqlanmagan `bg-surface` rangi tufayli shaffof menyu/inputlar tuzatildi;
ochilmaydigan rasm o'rniga toza zaxira ko'rinish.
**2026-10-11:** veb uch tilda (uz/en/ru) — landing, ilova va admin. Video
yuklash va Reels: Reels kolleksiyasini avval hech qaysi kod yozmagan ekan,
endi bitta videoli post (ilova va vebdan) reel ham bo'ladi. Aloqa formasi
`mailto:` o'rniga bazaga yoziladi va admin panelda ko'rinadi. Landing'dagi
telefon ilovaning haqiqiy Feed ko'rinishida; admin haqiqiy skrinshotlarni
telefondan yuklaydi. Ilovadagi Google `DEVELOPER_ERROR` (imzo kaliti SHA-1
Firebase'da yo'q edi) — CI endi kalitni o'zi ro'yxatga qo'shadi.
**2026-10-12:** admin to'lqini — rollar (admin/moderator), foydalanuvchini
bloklash, shikoyatlarni ko'rib chiqish oqimi, faollik grafiklari, hamma
foydalanuvchiga e'lon (veb va ilovada). E'lonning push'i Functions deploy
(Blaze) kutadi.
**2026-10-25:** hisoblagichlar (follower, like, izoh, ulashish soni) qoidada
cheklandi: bir yozuvda faqat ±1, yangi profil/post 0 dan; avval profil yoki
post egasi o'z sonini ixtiyoriy yozishi mumkin edi. Emulyatorda 9 ta yangi test
(56/56), PR #6; qoidalar jonli bazaga deploy qilindi (CI logi), ilovada qo'lda sinalmagan; ±1 ni ko'p marta
takrorlash hali mumkin — to'liq yechim Function (Blaze).
**2026-11–12:** nom **Lahza** (Android `uz.nafi.lahza`); o'z backend — `backend/` (NestJS + Prisma 7 +
PostgreSQL, Railway) kodda va testlarda, Firebase'dan to'liq ko'chish rejasi hali ochiq PR (#9); ilova ichida
admin ko'rib chiqish navbati; APK/AAB o'z noutbuk runner'ida yig'iladi; Play uchun huquqiy sahifalar tayyor.
**Hali yo'q:** Play Store, CI'da `FIREBASE_TOKEN` (egasi qo'yadi). To'liq tavsif va reja — repo ichida `docs/LOYIHA-HAQIDA.md`,
`docs/REJA.md`.

---

*Oxirgi yangilanish: 2026-12-08*
