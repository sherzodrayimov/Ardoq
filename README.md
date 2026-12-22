# Ardoq

Ardoq — yaqin insonlarga maktub, tabrik va izhor yuborish uchun Telegram bot va Mini App.

[Ardoq’ni GitHub Pages’da ochish](https://sherzodrayimov.github.io/Ardoq/)

GitHub Pages’da sakkiz turdagi maktub yozish, surat va audio qo‘shish, maktubni oldindan ko‘rish va brauzerda saqlash mumkin. Qisqa matnli maktub havolasi boshqa qurilmada ham ochiladi. Havolaning o‘zida maktub matni bor va uni olgan kishi o‘qiy oladi. Suratli, ovozli va uzun maktublar brauzer xotirasida qoladi.

**Suhbat izlari** bo‘limi Telegram Desktop’dan eksport qilingan bir suhbat yoki barcha suhbatlar arxividan statistika chiqaradi. `result.json` yoki uni ichiga olgan ZIP faylni Mini App’da tanlang. Fayl qurilmada o‘qiladi; serverga yuborilmaydi yoki saqlanmaydi. [Telegram JSON eksporti](https://core.telegram.org/import-export)

Telegram akkaunti bilan kirish, faylli havolalar, javoblar, guruh tabriklari va yopiq admin statistikasi uchun quyidagi Node.js serverini HTTPS hostingda ishga tushiring.

## Kompyuterda sinash

Node.js 24 yoki yangirog‘i kerak. Repozitoriyni yuklab olgach, loyiha ichidagi `ardoq` papkasida quyidagilarni bajaring.

```sh
cd ardoq
cp .env.example .env
npm start
```

[http://localhost:3000](http://localhost:3000) manzilini brauzerda oching. Mahalliy sinov uchun `BOT_TOKEN` va `APP_URL` bo‘sh qolishi mumkin. Avvaldan `.env` faylingiz bo‘lsa, nusxalash qadamini o‘tkazib yuboring.

## Hostingga joylash

Hostingda ish papkasi sifatida `ardoq`ni belgilang. Veb-serverni `npm start`, Telegram botni esa alohida jarayonda `npm run bot` bilan ishga tushiring. `APP_URL`ga Mini App ochiladigan HTTPS manzilini kiriting. Bot tokenini hostingning maxfiy sozlamalarida yoki serverdagi `.env` faylida saqlang. Maktublar saqlanadigan `DATA_DIR` uchun doimiy diskdan foydalaning.

[Telegram sozlamalari va to‘liq yo‘riqnoma](ardoq/README.md)

[Admin panelni yoqish va bepul hosting variantlari](ardoq/README.md#admin-panel)

[Cloudflare Free va Telegram Serverless uchun joylash yo‘riqnomasi](deploy/README.md)
