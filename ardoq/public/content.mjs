export const brand = {
  name: 'Ardoq',
  title: 'Ardoq — yurakdan yozilgan maktublar',
  tagline: 'Qadrli insoningga yurakdan yoz.'
};

export const year = new Date().getFullYear();

export const moods = {
  apology: {
    name: 'Kechirim', title: 'Kechirim so‘rash', icon: '🕊️', color: 'lilac',
    detail: 'Uzringni o‘z so‘zlaring bilan yoz.',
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
    detail: 'Uning qaysi yaxshiligini hanuz eslashingni ayt.',
    intro: 'Senga atab rahmat maktubini yozdim.',
    reply: 'Men ham javob yozaman', to: 'Kimga rahmat aytmoqchisan?', example: 'Masalan, Onajon',
    prompts: [
      ['Unga nima uchun minnatdorsan?', 'Har kuni aytmasam ham, men uchun qilganlaringizni ko‘rib turaman…'],
      ['Uning qaysi ishini hech unutmaysan?', 'O‘sha kuni yonimda bo‘lganingizni hech unutmayman…'],
      ['Hali aytishga ulgurmagan qaysi gaping bor?', 'Borligingiz uchun rahmat.']
    ]
  },
  love: {
    name: 'Sevgi', title: 'Hislarimni izhor qilish', icon: '💗', color: 'rose',
    detail: 'Yonida bo‘lganingda nimalarni his qilishingni yoz.',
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
    name: 'Tug‘ilgan kun', title: 'Tug‘ilgan kun bilan tabriklash', icon: '🎁', color: 'peach',
    detail: 'Tilaklaringni unga atalgan sovg‘aga joyla.',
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
    detail: 'Uzoqda bo‘lsa ham, ko‘nglingga yaqin inson uchun.',
    intro: 'Bugun bir lahza menga seni eslatdi.',
    reply: 'Men ham senga yozmoqchiman', to: 'Kimni sog‘inding?', example: 'Masalan, Dilnoza',
    prompts: [
      ['Bugun senga uni nima eslatdi?', 'Bugun tanish qo‘shiqni eshitib, seni o‘yladim…'],
      ['Yana birga nima qilishni xohlaysan?', 'Ko‘rishganimizda uzoq suhbatlashgim keladi…']
    ]
  },
  newyear: {
    name: 'Yangi yil', title: 'Yangi yil tabrigi', icon: '✨', color: 'sage',
    detail: 'Birga o‘tgan yilni esla va unga yangi tilak yoz.',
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
    detail: 'Ichingda qolgan gapni uning o‘ziga yoz.',
    intro: 'Bir muddat ichimda yurgan gapni senga yozdim.',
    reply: 'Men ham javob yozaman', to: 'Bu maktub kim uchun?', example: 'Masalan, Oybek',
    prompts: [
      ['Xatingni qanday boshlamoqchisan?', 'Buni aytishning yaxshi fursatini kutib yurdim…'],
      ['U inson nimani bilishini istaysan?', 'Bilishingni istaganim shuki…']
    ]
  },
  memory: {
    name: 'Esdalik', title: 'Suratli esdalik', icon: '📸', color: 'lilac',
    detail: 'Birga tushgan surat ichiga kichik xotiralar yashir.',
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

export const mockLetter = {
  mood: 'thanks', theme: 'petal', recipient: 'Onajon', sender: 'Farzandingiz',
  answers: [
    'Sizga har kuni aytolmayman, lekin men uchun qilganlaringizni ko‘rib turaman.',
    'Uyga kech qaytganimda ham choyingiz tayyor turardi. O‘sha kichik e’tibor menga haligacha iliqlik beradi.',
    'Sizni juda ardoqlayman, onajon. Yaxshiyam borsiz. 🤍'
  ],
  entries: [], hotspots: []
};
