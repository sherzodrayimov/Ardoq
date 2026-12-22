# Ardoq

Ardoq — qadrli insoningga yurakdan yozish uchun o‘zbek tilidagi Telegram bot va Mini App. Maktub, tabrik yoki izhor tayyorlab, uning havolasini ulashish mumkin.

- Kechirim, minnatdorlik, sevgi, tug‘ilgan kun, sog‘inch, Yangi yil, ichdagi gap va suratli esdalik uchun alohida savollar. Har biriga uchta mos rang uslubi.
- Ochiladigan konvert, ketma-ket sevgi kartalari, virtual sovg‘a qutisi va suratga yashiriladigan gaplar.
- Surat, ovoz yozish yoki audio fayl yuklash, HTTPS qo‘shiq havolasi.
- Javob yozish, uzr xatiga «Menga vaqt kerak» deyish va do‘stlardan bitta sovg‘aga tilak yig‘ish.
- «Maktublarim» sahifasida yozgan xatlar, kelgan javoblar, qo‘shilgan tilaklar soni va xatni o‘chirish. Hajmi kichraytirilgan suratlar va ovozli fayllar SQLite bazasida saqlanadi.

## Kompyuterda sinash

Node.js 24 yoki yangirog‘i kerak. ZIP faylni ochib, terminalda loyiha papkasiga kiring. Tashqi npm paketlarini o‘rnatish shart emas.

```sh
cp .env.example .env
npm start
```

[http://localhost:3000](http://localhost:3000) sahifasini oching. «Namuna ko‘rish» orqali konvertni ochib ko‘rish mumkin. Haqiqiy maktub yaratib, havolasini maxfiy brauzer oynasida oching. Qabul qiluvchi nomidan javob yuboring va birinchi oynadagi «Maktublarim» bo‘limini qayta oching.

## Telegramga ulash

1. Amaldagi botni Ardoq nomiga o‘tkazayotgan bo‘lsangiz, uning tokeni, username’i, HTTPS manzili va `DATA_DIR` sozlamasini saqlang. Yangi bot uchun [@BotFather](https://t.me/BotFather) orqali `/newbot` buyrug‘ini yuboring. Tokenni faqat serverdagi `.env` faylida saqlang.
2. Loyihani Node.js ishlaydigan hosting yoki VPS’ga joylang. Domenni HTTPS orqali Node serveriga yo‘naltiring. `DATA_DIR` ni doimiy diskka ulang, chunki yozilgan maktublar shu katalogda saqlanadi.
3. Namuna asosida serverdagi `.env` faylini to‘ldiring. `APP_URL` domenning HTTPS manzili bo‘lishi kerak. `BOT_USERNAME` Main Mini App sozlangach Telegram ichidagi ulashish havolalarini yoqadi.

   ```dotenv
   PORT=3000
   HOST=0.0.0.0
   DATA_DIR=./data
   BOT_TOKEN=BotFather_bergan_token
   APP_URL=https://maktub.example.com
   BOT_USERNAME=sizning_botingiz_bot
   MINI_APP_SHORT_NAME=
   ```

4. Serverda quyidagi ikki buyruqni alohida jarayonlarda ishga tushiring. `npm run bot` Telegram profilidagi ko‘rinadigan nomni **Ardoq**ga, profil tavsifini yangi matnga va chat menyusidagi tugmani **Ardoqni ochish**ga sozlaydi. Bot `/start` va `/maktub` buyruqlarini qabul qiladi. Bot jarayonini bir nusxada ishlating. Avvalgi webhook faol bo‘lsa, pollingga o‘tishdan oldin uni o‘chiring. [Telegram Bot API](https://core.telegram.org/bots/api#setmyname)

   Birinchi terminalda serverni ishga tushiring.

   ```sh
   npm start
   ```

   Ikkinchi terminalda botni ishga tushiring.

   ```sh
   npm run bot
   ```

5. Bot profilida ham **Launch app** tugmasi bo‘lishi uchun BotFather’da botingizning **Main Mini App** sozlamasini oching va o‘sha HTTPS manzilni kiriting. Main Mini App uchun `MINI_APP_SHORT_NAME` bo‘sh qoladi. BotFather’da alohida nomli Direct Link Mini App yaratgan bo‘lsangiz, shu nomni `MINI_APP_SHORT_NAME` ga yozing. Oddiy HTTPS havolalaridan foydalanish uchun `BOT_USERNAME` ni bo‘sh qoldirish mumkin. [Main Mini App hujjati](https://core.telegram.org/bots/webapps#launching-the-main-mini-app)
6. Telegramda bot chatiga kirib, `/start` ni yuboring va **Ardoqni ochish** tugmasini bosing. Yaratilgan maktubni boshqa Telegram akkauntiga ulashib, ochilish va javob oqimini sinang.

Ilova va Caddy bir kompyuterda ishlasa, `.env` ichida `HOST=127.0.0.1` qo‘ying. Quyidagi Caddy sozlamasi domenni Node serveriga yo‘naltiradi.

```caddyfile
maktub.example.com {
    reverse_proxy 127.0.0.1:3000
}
```

## Admin panel

1. `node -p "require('node:crypto').randomBytes(32).toString('hex')"` buyrug‘i bilan admin kalit yarating.
2. Uni serverning maxfiy sozlamalaridagi `ADMIN_KEY` ga qo‘ying va serverni qayta ishga tushiring. `APP_RELEASE` ga ixtiyoriy ravishda versiya raqami yoki commit identifikatorini yozing.
3. HTTPS manzilingizga `/admin` qo‘shib oching. Brauzer so‘raganda foydalanuvchi nomiga `admin`, parolga esa `ADMIN_KEY` qiymatini kiriting. Mahalliy sinovda [http://localhost:3000/admin](http://localhost:3000/admin) manzilidan foydalaning.

Panel bazada saqlanayotgan maktublar, ularning mualliflari, jamoaviy tilaklar, mavzular va 30 kunlik faollikni ko‘rsatadi. O‘chirilgan maktublar hisobdan chiqadi. GitHub Pages brauzerida saqlangan maktublar server hisobiga kirmaydi. Panelda xat mazmuni, ismlar va fayllar ko‘rsatilmaydi.

## Bepul hosting variantlari

- **Oracle Cloud Always Free**. Linux VM va doimiy disk bilan Node.js serveri, SQLite hamda bot jarayonini birga ishlatish mumkin. Hududda bo‘sh VM kerak. Oracle uzoq vaqt kam ishlatilgan bepul VM’ni qaytarib olishi mumkin. [Oracle Cloud shartlari](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)
- **Render Free**. Node.js veb-serverini tekshirish uchun. Bepul xizmat 15 daqiqa so‘rovsiz qolsa uxlaydi va diskdagi SQLite fayli saqlanmaydi. [Render Free hujjati](https://render.com/docs/free)
- **Koyeb Free**. Node.js veb-serverini namoyish qilish uchun. Bepul xizmatda doimiy disk yo‘q va xizmat bir soat so‘rovsiz qolsa uxlaydi. [Koyeb Free hujjati](https://www.koyeb.com/docs/reference/instances)

## Ulashish va fayllar

- **Telegramda ulashish** chat tanlash oynasini ochadi. **Havolani nusxalash** tugmasi bilan linkni Instagram DM yoki Story’dagi link stikeriga qo‘yish mumkin. **Boshqa ilovaga yuborish** qurilmaning ulashish menyusidan foydalanadi. Menyu mavjud bo‘lmasa, havolani nusxalashga o‘tadi.
- Ovoz yozish mikrofon ruxsati va qurilmaning yozish imkoniyatiga bog‘liq. Audio fayl yuklash 8 MB gacha. Surat saqlashdan oldin brauzerda kichraytiriladi.
- Xatni yoki sovg‘a taklifini olgan odam tegishli havola orqali ochadi. Havolani boshqalarga yuborish mumkin. Muallif «Maktublarim»dan xatni o‘chirsa, xat havolasi, taklif va unga biriktirilgan fayllar o‘chadi.
- Telegram ichida «Maktublarim» Telegram akkauntiga bog‘lanadi. Brauzerda yaratilgan maktublar o‘sha brauzer seansiga bog‘lanadi. Javoblar Mini App’dagi «Maktublarim» bo‘limida chiqadi.

## Kod qayerda

| Fayl | Vazifasi |
| --- | --- |
| `public/content.mjs` | O‘zbekcha matnlar, savollar, yordamchi jumlalar va rang uslublari |
| `public/style.css` | Mobil va katta ekran dizayni, konvert, sovg‘a hamda kartalar animatsiyasi |
| `public/app.mjs` | Maktub muharriri, ko‘rish, ulashish va Telegram bilan bog‘lanish |
| `src/bot.mjs` | Telegram bot buyruqlari va Mini App tugmasi |
| `src/server.mjs` | Veb-server, maktublar, javoblar, fayllar va takliflar API’si |
| `src/store.mjs` | SQLite saqlash qatlami |

[Telegram Mini Apps](https://core.telegram.org/bots/webapps) · [Telegram Bot API](https://core.telegram.org/bots/api)
