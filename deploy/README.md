# Ardoq · Cloudflare va Telegram Serverless

Cloudflare Ardoq’ning ommaviy sahifasi va namunalarini joylaydi. Telegram’dagi alohida nusxada matnli maktublar, javoblar, jamoaviy tilaklar va yopiq statistika ishlaydi. Serverless versiyada surat yoki audio serverga yuborilmaydi.

## Cloudflare Workers Free

Repodan quyidagi buyruqlarni bajaring. Konfiguratsiya faqat tayyor HTML, CSS, JavaScript va namuna rasmlarini yuklaydi. R2, D1 va pullik Worker funksiyasi ishlatilmaydi.

```sh
npx wrangler login
node scripts/build-deploy.mjs cloudflare
npx wrangler deploy --config deploy/cloudflare/wrangler.jsonc
```

GitHub’ni Cloudflare’ga ulasangiz, ish papkasi repozitoriya ildizi bo‘ladi. Build buyrug‘i `node scripts/build-deploy.mjs cloudflare`, deploy buyrug‘i `npx wrangler deploy --config deploy/cloudflare/wrangler.jsonc`. Bot ishlay boshlagach, Cloudflare build o‘zgaruvchilariga `ARDOQ_BOT_USERNAME` ni @ belgisiz qo‘shish mumkin. Sahifada Telegram’ga o‘tish tugmasi chiqadi.

## Telegram Serverless

BotFather’da Ardoq botining **Serverless → CLI Access** bo‘limi ochilgach, quyidagi buyruqlarni repozitoriya ildizidan bajaring. CLI so‘ragan tokenni terminalning o‘ziga kiriting.

```sh
node --env-file=deploy/telegram/.env.local scripts/build-deploy.mjs telegram
cd deploy/telegram
npx --package @tgcloud/cli tgcloud login
npx --package @tgcloud/cli tgcloud fetch
npx --package @tgcloud/cli tgcloud status
npx --package @tgcloud/cli tgcloud push
npx --package @tgcloud/cli tgcloud migrate --safe
npx --package @tgcloud/cli tgcloud webhook
```

`deploy/telegram/.env.local` ichida `ARDOQ_OWNER_ID` ni bot egasining raqamli Telegram ID qiymatiga tenglang. Fayl Git’ga yuklanmaydi. Qiymat berilmasa, admin panel yopiq turadi. ID’ni bilish uchun botga shaxsiy chatda `/kimman` yuborish mumkin.

`status` da avvaldan mavjud masofaviy modullar o‘chirilishi ko‘rinsa, yangi loyihani to‘liq yuklashdan oldin ularni ko‘rib chiqing. `push` chiqargan `*.tgcloud.ai` URL’ni BotFather’dagi **Main Mini App** manziliga kiriting. Oddiy foydalanuvchi uchun `/start`, egasi uchun `/admin` buyrug‘i bor. Admin faolligi Telegram tasdiqlagan foydalanuvchi ID’si orqali tekshiriladi.

[Cloudflare Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Telegram Serverless](https://core.telegram.org/bots/serverless/)
