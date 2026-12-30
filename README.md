# Qur’oniy Atlas

Qur’onda nomi zikr qilingan payg‘ambarlar qissalari haqidagi interaktiv hikoya sayti. Birinchi qissa — Yusuf surasi.

## Tuzilishi

- **Kirish** — matnsiz ochilish: nuqta → sfera → zarrachali tunnel. Aylantirganda savol-javoblar paydo bo‘ladi, so‘ng “Boshlaymiz”.
- **Galaktika** — 25 payg‘ambar sayyora ko‘rinishida, chuqurlik effekti bilan. Pastda an’anaviy tartibdagi timeline (linza effekti). Muqobil “Ro‘yxat” ko‘rinishi.
- **Payg‘ambar sayyorasi** — qissa voqealari yo‘ldoshlar ko‘rinishida (Yusuf surasida 18 voqea).
- **Qissa sahnalari** — har bir voqea uchun zarrachali 3D sahna, sichqoncha bilan aylantirish mumkin.
- **Tinglash** — sahna ostidagi tilovat to‘lqini: bosilsa tilovat boshlanadi, yana bosilsa to‘xtaydi, matn chiqmaydi. Tilovati yo‘q voqealarda o‘rniga “Oyatni o‘qish” (arabcha matn va tarjima). Yangi tilovat qo‘shilganda to‘lqin shakli `PEAKS` ga yoziladi.

## Manbalar

- Arabcha matn: Tanzil (Usmoniy yozuv).
- O‘zbekcha tarjima: Shayx Muhammad Sodiq Muhammad Yusuf (Tanzil), kirilldan lotin yozuviga o‘girilgan, tafsir izohlari olib tashlangan.
- Kirishdagi besh savol-javob: siyrat.uz maqolalari asosida qisqartirilgan, har birining manbasi ekranda ko‘rsatilgan (`QA` ro‘yxati).
- Tilovat: Husayn Buxoriy. `audio/` papkasidagi qismlar to‘liq sura yozuvidan kesib olingan; oyat chegaralari avtomatik aniqlangan, tekshirib chiqish tavsiya etiladi. 18 voqeadan 8 tasida tilovat bor; qolgan 10 tasida hozircha faqat oyat matni va tarjimasi. Tilovat qo‘shish uchun faylni `audio/` ga qo‘yib, `EV` ro‘yxatidagi voqeaga `au:'audio/12-13.mp3'` kabi yozing.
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
