export const brand = {
  name: 'Ardoq',
  title: 'Ardoq — yurakdan yozilgan maktublar',
  tagline: 'Qadrli insoningga yurakdan yoz.'
};

export const year = new Date().getFullYear();

export const moods = {
  apology: {
    name: 'Kechirim', title: 'Kechirim so‘rash', icon: '🕊️', color: 'lilac',
    detail: 'Nimadan afsusda ekaningni ayt.',
    intro: 'Senga aytishim kerak bo‘lgan bir gap bor.',
    reply: 'Javob yozish', to: 'Kimdan kechirim so‘ramoqchisan?', example: 'Masalan, Aziz',
    prompts: [
      ['Nima uchun uzr so‘rayapsan?', 'Seni xafa qilganimni tushundim…'],
      ['O‘sha vaziyat haqida o‘ylaganingda, nimalarni boshqacha qilarding?', 'O‘sha kuni seni oxirigacha eshitishim kerak edi…'],
      ['Unga yana nima demoqchisan?', 'Javob berishga vaqt kerak bo‘lsa, tushunaman.']
    ]
  },
  thanks: {
    name: 'Minnatdorlik', title: 'Rahmat aytish', icon: '🤍', color: 'ochre',
    detail: 'Qadrlagan bir yaxshiligini eslab, rahmat ayt.',
    intro: 'Anchadan beri rahmat aytgim kelardi. Shu maktubni shuning uchun yozdim.',
    reply: 'Men ham javob yozaman', to: 'Kimga rahmat aytmoqchisan?', example: 'Masalan, Onajon',
    prompts: [
      ['Nima uchun rahmat aytging keladi?', 'Menga dalda berganingiz uchun rahmat.'],
      ['Uning qaysi yaxshiligi yodingda qolgan?', 'O‘sha kuni gaplarimni sabr bilan tinglaganingiz hali ham esimda.'],
      ['Yana nima demoqchisan?', 'Mehringizni juda qadrlayman.']
    ]
  },
  love: {
    name: 'Sevgi', title: 'Sevgi izhori', icon: '💗', color: 'rose',
    detail: 'Nega u sen uchun azizligini o‘z so‘zlaring bilan ayt.',
    intro: 'Senga atab ko‘nglimdagilarni yozdim.',
    reply: 'Men ham javob yozaman', to: 'Bu izhor kimga atalgan?', example: 'Masalan, Sevinch',
    prompts: [
      ['Uni birinchi ko‘rganingda nimalarni his qilganding?', 'Seni birinchi ko‘rganimda…', 'Ilk uchrashuv'],
      ['Unda senga nima yoqadi?', 'Senda menga eng yoqadigan narsa…', 'Sen haqingda'],
      ['Birga o‘tgan qaysi lahzani eslaysan?', 'Sen bilan bog‘liq eng yaxshi xotiram…', 'Bizning lahzamiz'],
      ['Unga aslida nima demoqchisan?', 'Bularni yozdim, chunki sen men uchun alohida insonsan.', 'Aytmoqchi bo‘lganim']
    ]
  },
  birthday: {
    name: 'Tug‘ilgan kun', title: 'Tug‘ilgan kun tabrigi', icon: '🎁', color: 'peach',
    detail: 'Birga kulgan bir kunni esla va unga tilak yoz.',
    intro: 'Bugun sening kuning! Senga atab kichik sovg‘a tayyorladim.',
    reply: 'Tilagingga javob yozish', to: 'Kimning tug‘ilgan kuni?', example: 'Masalan, Diyor',
    prompts: [
      ['Tug‘ilgan kun uchun tilaging qanday?', 'Tug‘ilgan kuning muborak! Ko‘nglingga yaqin orzularing amalga oshsin…', 'Tilak'],
      ['U bilan bog‘liq qaysi xotirani eslaysan?', 'Birga kulgan o‘sha kunimiz hali ham esimda…', 'Bir xotira'],
      ['Birgalikda nimadir qilishga taklif qilasanmi?', 'Shu hafta ko‘rishib, birga nishonlaymizmi?', 'Taklif']
    ]
  },
  miss: {
    name: 'Sog‘inch', title: 'Sog‘inch maktubi', icon: '🥹', color: 'blue',
    detail: 'Bugun senga uni nima eslatganini yoz.',
    intro: 'Bugun bir lahza menga seni eslatdi.',
    reply: 'Men ham senga yozmoqchiman', to: 'Kimni sog‘inding?', example: 'Masalan, Dilnoza',
    prompts: [
      ['Bugun senga uni nima eslatdi?', 'Bugun tanish qo‘shiqni eshitib, seni o‘yladim…'],
      ['Yana birga nima qilishni xohlaysan?', 'Ko‘rishganimizda uzoq suhbatlashgim keladi…']
    ]
  },
  newyear: {
    name: 'Yangi yil', title: 'Yangi yil tabrigi', icon: '✨', color: 'sage',
    detail: 'Shu yildan bir xotirani esla va kelasi yilga tilak yoz.',
    intro: 'Yil tugashidan oldin senga aytadigan bir gapim bor.',
    reply: 'Men ham tilak yozmoqchiman', to: 'Bu tilak kimga atalgan?', example: 'Masalan, Umida',
    prompts: [
      ['Bu yil unga nima demoqchi bo‘lding?', 'Bu yil yonimda bo‘lganing uchun rahmat.', 'Shu yil'],
      ['Bu yil birga o‘tgan qaysi lahzani eslaysan?', 'Bu yilgi eng yaxshi xotiralarimdan biri — sen bilan.', 'Bir xotira'],
      ['Yangi yil uchun qanday tilaging bor?', 'Yangi yilda ko‘ngling xotirjam, kunlaring yorug‘ bo‘lsin.', 'Yangi yilga tilak']
    ]
  },
  secret: {
    name: 'Ichimdagi gap', title: 'Ko‘nglimdagi gap', icon: '💬', color: 'sand',
    detail: 'Aytilmay qolgan gapingni maktubga yoz.',
    intro: 'Bir muddat ichimda yurgan gapni senga yozdim.',
    reply: 'Men ham javob yozaman', to: 'Bu maktub kim uchun?', example: 'Masalan, Oybek',
    prompts: [
      ['Xatingni qanday boshlamoqchisan?', 'Buni aytishning yaxshi fursatini kutib yurdim…'],
      ['U inson nimani bilishini istaysan?', 'Bilishingni istaganim shuki…']
    ]
  },
  memory: {
    name: 'Esdalik', title: 'Suratli esdalik', icon: '📸', color: 'lilac',
    detail: 'Birga tushgan suratga o‘sha kundan esdalik gaplarni yashir.',
    intro: 'Bizning suratimizga bir nechta gap yashirdim. Topib ko‘rasanmi?',
    reply: 'Men ham bir lahzani eslamoqchiman', to: 'Bu xotira kim uchun?', example: 'Masalan, Kamola',
    prompts: [['O‘sha kun haqida nima demoqchisan?', 'Shu kuni juda ko‘p kulganmiz…']]
  }
};

export const themes = {
  petal: { label: 'Atirgul', color: '#e5a7af' },
  dusk: { label: 'Shom', color: '#baa7ce' },
  garden: { label: 'Bahor', color: '#a8ba9e' },
  pearl: { label: 'Marvarid', color: '#e3d5bb' },
  candle: { label: 'Zarrin', color: '#e5b77b' }
};

export const suggestions = {
  apology: ['Seni xafa qilganimni tushundim…', 'O‘sha vaziyatda boshqacha yo‘l tutishim kerak edi…', 'Javob berishga vaqt kerak bo‘lsa, tushunaman.'],
  newyear: ['Bu yil men bilan bo‘lganing uchun rahmat.', 'Bu yil seni xafa qilgan bo‘lsam, kechir.', 'Yangi yilda ham hayotimda bo‘lishingni xohlayman.', 'Bu yilgi eng yaxshi xotiram — sen bilan.', `${year + 1}-yilda senga tilagim bor.`]
};

export const sampleLetters = {
  apology: {
    theme: 'dusk', recipient: 'Aziz', sender: 'Jasur',
    intro: 'Aziz, kechagi gapimiz haqida o‘ylab qoldim. Senga bir gap yozdim.',
    answers: [
      'Kecha gapingni bo‘lib, hammaning oldida ovozimni balandlatdim. Shu ishim uchun sendan uzr so‘rayman.',
      'Sen nima demoqchi ekaningni oxirigacha eshitishim kerak edi. O‘zimni oqlashga shoshilib, seni tinglamadim.',
      'Xohlasang, keyin bu haqda gaplashamiz. Hozir javob berishing shart emas.'
    ]
  },
  thanks: {
    theme: 'pearl', recipient: 'Onajon', sender: 'Farzandingiz',
    intro: 'Onajon, sizga anchadan beri rahmat aytgim kelardi. Bu maktubni siz uchun yozdim.',
    answers: [
      'Darsdan charchab qaytgan paytlarimda choy damlab berardingiz. Keyin yonimga o‘tirib, kunim qanday o‘tganini so‘rardingiz.',
      'Shu savolingizni hali ham yaxshi eslayman. Siz bilan gaplashganimdan keyin ko‘nglim ancha yengil tortardi.',
      'Meni shoshirmay tinglaganingiz uchun rahmat, onajon. Sizni juda yaxshi ko‘raman.'
    ]
  },
  love: {
    theme: 'petal', recipient: 'Sevinch', sender: 'Kamol',
    intro: 'Sevinch, odatda yoningda aytishga uyaladigan gaplarimni bu safar yozdim.',
    answers: [
      'Birinchi uchrashuvimizda qahvam sovib qolganini eslayman. Suhbatimiz shunchalik qiziq ediki, ichish ham esimdan chiqibdi.',
      'Yoningda o‘zimni erkin his qilaman. Birga jim o‘tirganimizda ham gap topishga shoshilmayman.',
      'O‘sha yomg‘irli kuni bekatgacha bir soyabon ostida yurganimiz yodimda. Ikkovimizning ham bir yengimiz jiqqa ho‘l bo‘lgandi.',
      'Seni yaxshi ko‘raman, Sevinch. Oddiy kunlarimni ham sen bilan bo‘lishgim keladi.'
    ]
  },
  birthday: {
    theme: 'candle', recipient: 'Otajon', sender: 'Farzandingiz',
    title: 'Tug‘ilgan kuningiz muborak, otajon!',
    intro: 'Otajon, tug‘ilgan kuningizga atab siz uchun kichik sovg‘a tayyorladim.',
    answers: [
      'Sog‘ bo‘ling, otajon. Shu yili o‘zingiz yoqtirgan ishlar bilan shug‘ullanishga ko‘proq vaqtingiz bo‘lsin.',
      'Velosiped haydashni o‘rgatganingiz esimda. Men qo‘rqqanimda, orqamdan yugurib, o‘rindiqni ushlab turardingiz. Qo‘lingizni qo‘yib yuborganingizni ancha keyin payqagandim.',
      'Yakshanba kuni birga nonushta qilaylik. Bu safar choyni men damlayman.'
    ]
  },
  miss: {
    theme: 'dusk', recipient: 'Dilnoza', sender: 'Malika',
    intro: 'Dilnoza, bugun eski odatimiz esimga tushdi. Seni sog‘indim.',
    answers: [
      'Bugun uyga qaytayotib, ikkimiz har juma somsa oladigan do‘kon yonidan o‘tdim. Sen doim pechdan hozirgina chiqqanini so‘rarding. Shu odatingni eslab kuldim.',
      'Qachon kelsang, yana o‘sha yerdan somsa olamiz. Ungacha bir kuni telefonlashaylik, gaplar yig‘ilib qoldi.'
    ]
  },
  newyear: {
    theme: 'garden', recipient: 'Muallimim', sender: 'Shogirdingiz',
    intro: 'Ustoz, yil yakunida sizga rahmat aytib, bir tilak yozgim keldi.',
    answers: [
      'Bu yil menga bergan darslaringiz va sabringiz uchun rahmat.',
      'Birinchi inshomni qayta yozayotganimda, nimalar o‘xshaganini birma-bir aytib bergandingiz. O‘shandan keyin yozishdan kamroq qo‘rqadigan bo‘ldim.',
      'Yangi yilda sog‘ligingiz mustahkam bo‘lsin. Oila a’zolaringiz bilan ko‘proq xotirjam kunlar o‘tkazishingizni tilayman.'
    ]
  },
  secret: {
    theme: 'petal', recipient: 'Madina', sender: 'Lola',
    intro: 'Madina, ko‘rishganimizda aytishga ulgurmaydigan bir gapim bor.',
    answers: [
      'Yangi maktabga kelgan kunim yoningdagi joyni menga bo‘shatganding. O‘shanda hech kimni tanimasdim, sen esa tanaffusda qayerga borishimizni ham ko‘rsatding.',
      'Bu ish sen uchun oddiy tuyulgandir. Men uchun o‘sha kunni ancha yengil qilgan. Do‘stligimizni juda qadrlayman.'
    ]
  },
  memory: {
    theme: 'garden', recipient: 'Kamola', sender: 'Sevara',
    intro: 'Kamola, hovlida birga choy ichgan kunimiz esingdami? Suratdagi ikkita belgini bosib ko‘r.',
    answers: ['Telefonlarimizni uyda qoldirib, hovlida miriqib gaplashgan kunimiz.'],
    photo: new URL('./namuna-esdalik.jpg', import.meta.url).href,
    photoAlt: 'Hovlidagi stol ustida ikki piyola choy va bir xalta o‘rik',
    hotspots: [
      { x: 24, y: 58, text: 'Choyimiz sovib qolganda ham gapimiz tugamagandi.' },
      { x: 75, y: 67, text: 'Eng pishgan o‘rikni menga uzatganding. Bittadan yeymiz deb, yarmini tugatib qo‘ygandik.' }
    ]
  }
};
