# Ardoq

Ardoq — yaqin insonlarga maktub, tabrik va izhor yuborish uchun Telegram bot va Mini App.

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
