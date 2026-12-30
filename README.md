# Qur’oniy Atlas

Qur’onda nomi zikr qilingan payg‘ambarlar qissalari haqidagi interaktiv hikoya sayti. Birinchi qissa — Yusuf surasi.

## Tuzilishi

- **Kirish** — matnsiz ochilish: nuqta → sfera → zarrachali tunnel. Aylantirganda savol-javoblar paydo bo‘ladi, so‘ng “Boshlaymiz”.
- **Galaktika** — 25 payg‘ambar sayyora ko‘rinishida, chuqurlik effekti bilan. Pastda an’anaviy tartibdagi timeline (linza effekti). Muqobil “Ro‘yxat” ko‘rinishi.
- **Payg‘ambar sayyorasi** — qissa voqealari yo‘ldoshlar ko‘rinishida (Yusuf surasida 18 voqea).
- **Qissa sahnalari** — har bir voqea uchun zarrachali 3D sahna, sichqoncha bilan aylantirish mumkin.
- **Tinglash** — sahna ostidagi audio to‘lqini: bosilsa shu voqea oyatining o‘zbekcha ma’nosi o‘qiladi, yana bosilsa to‘xtaydi. Matn chiqmaydi.

## Manbalar

- Arabcha matn: Tanzil (Usmoniy yozuv).
- O‘zbekcha tarjima: Shayx Muhammad Sodiq Muhammad Yusuf (Tanzil), kirilldan lotin yozuviga o‘girilgan, tafsir izohlari olib tashlangan.
- Kirishdagi besh savol-javob: siyrat.uz maqolalari asosida qisqartirilgan, har birining manbasi ekranda ko‘rsatilgan (`QA` ro‘yxati).
- Audio: `audio/uz-12-<oyat>.mp3` — Yusuf surasi ma’nolarining o‘zbekcha o‘qilishi, o‘qigan Afzal Rafiqov (to‘liq yozuvdan har bir voqea oyati kesib olingan, balandligi taxminan −19 LUFS ga tenglashtirilgan). To‘lqin shakli `index.html` dagi `PEAKS` da. Husayn Buxoriy tilovatining avvalgi 8 bo‘lagi (`audio/12-*.mp3`) papkada turibdi, lekin saytda ishlatilmaydi.
- Sahnalar: quduqdan boshqa 17 sahna `tools/scenes.cpp` da shakl, yorug‘lik va soyasi bilan modellangan, `scenes/<id>.json` (kompyuter) va `scenes/<id>-t.json` (telefon) ga zarracha qilib saqlangan. O‘zgartirgandan keyin `tools/build.sh` bilan qayta hisoblang, masalan: `tools/build.sh karvon`. Payg‘ambarlar faqat nur bilan ko‘rsatiladi: bu nurlar `index.html` dagi `LIVE` ro‘yxatida. Fayl ochilmasa, eski chizilgan sahna ko‘rinadi.
- Fon ovozi: `audio/samo-fon.mp3` — chuqur, sokin ohang, 96 soniyada choksiz takrorlanadi; `audio/samo-guvillash.mp3` — kirishdagi savollar aylantirilganda zarrachalar tezligiga ergashadigan past guvillash. Ikkalasi `tools/samo-make.py` da shu sayt uchun hosil qilingan. Ustidagi nozik shitirlash brauzerda hosil bo‘ladi (`buildDust`, balandligi `DUST`). Fayl ochilmasa, eski kosmik ohang chalinadi. Tilovat paytida jim turadi. `audio/qum-o1…o6.mp3` (qissadan qissaga) va `audio/qum-k1…k2.mp3` (sayyoradan qissaga): qissalar orasidagi shamol va qum tovushi, Magnific orqali yaratilgan.

## Ishga tushirish

Bitta statik sahifa — `index.html`, `audio/` va `scenes/` papkalari. Mahalliy server orqali oching:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

GitHub Pages’da ham ishlaydi: Settings → Pages → Branch: `main`, papka: `/ (root)`.

## Texnologiyalar

three.js (r128, CDN), WebGL shaderlar, oddiy HTML/CSS/JS — yig‘ish (build) talab qilinmaydi.
