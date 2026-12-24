# Qur’oniy Atlas

Qur’onda nomi zikr qilingan payg‘ambarlar qissalari haqidagi interaktiv hikoya sayti. Birinchi qissa — Yusuf surasi.

## Tuzilishi

- **Kirish** — matnsiz ochilish: nuqta → sfera → zarrachali tunnel. Aylantirganda savol-javoblar paydo bo‘ladi, so‘ng “Boshlaymiz”.
- **Galaktika** — 25 payg‘ambar sayyora ko‘rinishida, chuqurlik effekti bilan. Pastda an’anaviy tartibdagi timeline (linza effekti). Muqobil “Ro‘yxat” ko‘rinishi.
- **Payg‘ambar sayyorasi** — qissa voqealari yo‘ldoshlar ko‘rinishida (Yusuf surasida 18 voqea).
- **Qissa sahnalari** — har bir voqea uchun zarrachali 3D sahna, sichqoncha bilan aylantirish mumkin.
- **Tinglash** — oyatning arabcha matni, o‘zbekcha tarjimasi va tilovat audiosi.

## Manbalar

- Arabcha matn: Tanzil (Usmoniy yozuv).
- O‘zbekcha tarjima: Shayx Muhammad Sodiq Muhammad Yusuf (Tanzil), kirilldan lotin yozuviga o‘girilgan, tafsir izohlari olib tashlangan.
- Tilovat: Husayn Buxoriy. `audio/` papkasidagi qismlar to‘liq sura yozuvidan kesib olingan; oyat chegaralari avtomatik aniqlangan, tekshirib chiqish tavsiya etiladi. 18 voqeadan 8 tasida tilovat bor; qolgan 10 tasida hozircha faqat oyat matni va tarjimasi. Tilovat qo‘shish uchun faylni `audio/` ga qo‘yib, `EV` ro‘yxatidagi voqeaga `au:'audio/12-13.mp3'` kabi yozing.
- Fon ovozi: `audio/fon-sahro.mp3`, shu sayt uchun yaratilgan original kompozitsiya. Tilovat paytida jim turadi. `audio/qum-shamol.mp3` va `audio/qum-shamol-kirish.mp3`: qissalar orasidagi shamol va qum tovushi, ular ham shu sayt uchun yaratilgan.

## Ishga tushirish

Bitta statik sahifa — `index.html` va `audio/` papkasi. Mahalliy server orqali oching:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

GitHub Pages’da ham ishlaydi: Settings → Pages → Branch: `main`, papka: `/ (root)`.

## Texnologiyalar

three.js (r128, CDN), WebGL shaderlar, oddiy HTML/CSS/JS — yig‘ish (build) talab qilinmaydi.
