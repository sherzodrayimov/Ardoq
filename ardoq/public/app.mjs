import { brand, moods, themes, formalExamples, friendlyThanks, sampleLetters } from './content.mjs?v=12';

const root = document.querySelector('#app');
const toast = document.querySelector('#toast');
const tg = window.Telegram?.WebApp;
const inTelegram = Boolean(tg?.initData);
const { mode, bot: publicBot } = document.documentElement.dataset;
const pagesMode = mode === 'pages';
const telegramMode = mode === 'telegram';
const hashRoutes = pagesMode || telegramMode;
const pagesHome = pagesMode ? new URL('.', location.href).pathname : '/';
const themeChoices = {
  apology: ['dusk', 'pearl', 'garden'], thanks: ['pearl', 'petal', 'candle'],
  love: ['petal', 'dusk', 'pearl'], birthday: ['candle', 'petal', 'dusk'],
  miss: ['dusk', 'garden', 'pearl'], newyear: ['garden', 'candle', 'dusk'],
  secret: ['petal', 'dusk', 'pearl'], memory: ['pearl', 'garden', 'petal']
};
const stepNames = ['Kimga?', 'Maktub matni', 'Bezak', 'Ko‘rib chiqish'];
const idPattern = telegramMode ? /^[a-f0-9]{32}$/ : /^[A-Za-z0-9_-]{24}$/;
let session;
let pagesLetters;
let screen = 'home';
let draft;
let visibleLetter;
let revealIndex = 0;
let rendering = 0;
let toastTimer;
let recorder;
let busy = false;
let guestDraft;
let activeInvite;
let pendingSpot;
let returnFromRead = '/';
let telegramReady = false;
let telegramClient;
let adminStats;
let adminRange = 7;
let releaseChatStats;

function escape(value = '') {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

const h = escape;
const action = (name, text, style = 'primary', extra = '') =>
  `<button type="button" class="button ${style}" data-act="${name}" ${extra}>${text}</button>`;

function announce(message, haptic = false) {
  toast.textContent = message;
  toast.classList.add('shown');
  if (haptic && inTelegram) tg.HapticFeedback?.notificationOccurred?.('success');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('shown'), 4000);
}

function icon(name, className = '') {
  const glyphs = { arrow: '↗', right: '→', back: '←', sparkle: '✦', close: '×', add: '+', link: '↗' };
  return `<span class="glyph ${className}" aria-hidden="true">${glyphs[name]}</span>`;
}

function pageUrl(route) {
  if (!hashRoutes) return route;
  if (route === '/' || route.startsWith('/#')) return pagesHome + route.slice(1);
  return `${pagesHome}#${route}`;
}

function header() {
  return `<header class="masthead">
    <a class="brand" href="${pageUrl('/')}" data-nav="home" aria-label="${brand.name}, bosh sahifa">
      <span class="brand-seal" aria-hidden="true">♡</span><span>${brand.name}<span class="brand-dot">.</span></span>
    </a>
    <div class="masthead-links">${telegramMode && session?.admin ? action('admin', 'Kundalik', 'quiet') : ''}<a href="${pageUrl('/#maktublarim')}" data-nav="library" class="library-link"><span class="tiny-mail" aria-hidden="true"></span>Maktublarim</a></div>
  </header>`;
}

function render(html, classes = '') {
  root.innerHTML = `<div class="shell ${classes}">${header()}<main id="main" tabindex="-1">${html}</main>
    <footer class="footer"><span>${brand.name}<span class="brand-dot">.</span></span><span>Mehr bilan <span aria-hidden="true">♡</span></span></footer></div>`;
  if (inTelegram && tg.BackButton) {
    if (screen === 'home') tg.BackButton.hide();
    else tg.BackButton.show();
  }
}

function focusMain() {
  requestAnimationFrame(() => root.querySelector('main')?.focus({ preventScroll: true }));
}

function parcel(kind = 'letter', hero = false, opened = false) {
  return `<span class="art ${hero ? 'art-hero' : ''} ${opened ? 'is-open' : ''}" aria-hidden="true">
    <span class="art-orbit"></span><span class="art-orbit secondary"></span>
    <span class="art-spark spark-one">✧</span><span class="art-spark spark-two">✦</span>
    <span class="art-spark spark-three">✧</span><span class="art-spark spark-four">·</span>
    <span class="art-spark spark-five">✧</span>
    ${kind === 'gift' ? `<span class="gift"><span class="gift-box"></span><span class="gift-lid"></span>
      <span class="gift-ribbon"></span><span class="gift-tag">♡</span></span>` : `
      <span class="envelope"><span class="env-back"></span><span class="env-paper">
        <span class="paper-top">${brand.name.toUpperCase()}</span><span class="paper-heart">♡</span><span class="paper-rules"></span>
      </span><span class="env-front"></span><span class="env-front-light"></span><span class="env-flap"></span>
      <span class="env-seal">♡</span></span>`}
  </span>`;
}

const moodSymbols = {
  apology: '↶', thanks: '♡', love: '♥', birthday: '♢',
  miss: '☾', newyear: '✧', secret: '…', memory: '▧'
};

function home() {
  document.title = brand.title;
  const cards = Object.entries(moods).map(([key, mood]) => `
    <article class="mood-card color-${mood.color}">
      <button type="button" class="mood-compose" data-act="compose" data-mood="${key}">
        <span class="mood-icon" aria-hidden="true">${moodSymbols[key]}</span>
        <span class="mood-copy"><span class="mood-title">${telegramMode && key === 'memory' ? 'Esdalik maktubi' : mood.title}</span><span class="mood-description">${telegramMode && key === 'memory' ? 'Birga o‘tgan, hali ham yodingda qolgan kun haqida yoz.' : mood.detail}</span></span>
        <span class="card-arrow" aria-hidden="true">↗</span>
      </button>
      ${action('demo', 'Namunani ko‘rish ' + icon('right'), 'tiny mood-sample', `data-mood="${key}" aria-label="${mood.name} mavzusidagi namunani ko‘rish"`)}
    </article>`).join('');

  render(`<section class="hero">
    <div class="hero-copy">
      <p class="eyebrow"><span aria-hidden="true">✦</span> XAT, TABRIK VA IZHOR</p>
      <h1>Yaqiningga<br><em>yurakdan yoz.</em></h1>
      <p>Onangga rahmat ayt, do‘stingga tilak yoz yoki anchadan beri aytolmay yurgan gapingni maktubga tushir.</p>
      <div class="hero-actions">
        ${action('pick', 'Maktub yozish ' + icon('right'))}
        ${action('demo', 'Namuna ko‘rish', 'quiet')}
        ${pagesMode && publicBot ? `<a class="button soft" href="https://t.me/${h(publicBot)}?startapp">Telegramda ochish ${icon('arrow')}</a>` : ''}
      </div>
      ${pagesMode ? `<p class="caption">${document.documentElement.dataset.cloud === 'true' ? 'Matnli maktubni qisqa havola orqali yuborasan, havolasi bor har kim uni o‘qiy oladi. Surat yoki ovoz qo‘shilgan maktub faqat shu brauzerda qoladi.' : 'Maktublar shu brauzerda saqlanadi. Qisqa matnli xatni havola orqali yuborish mumkin.'}</p>` : ''}
    </div>
    <div class="hero-visual">${parcel('letter', true)}<span class="art-caption">Senga atab <span aria-hidden="true">♡</span></span></div>
  </section>
  <button type="button" class="season" data-act="compose" data-mood="newyear">
    <span class="season-icon" aria-hidden="true">✧</span>
    <span><span class="season-label">YANGI YIL MAKTUBI</span><span class="season-title">Bir xotirani esla, yangi yilga tilak yoz.</span></span>
    <span class="season-arrow" aria-hidden="true">↗</span>
  </button>
  <section id="moods" class="mood-section" aria-labelledby="mood-heading">
    <div class="section-intro">
      <h2 id="mood-heading">Maktubing nimadan boshlanadi?</h2>
      <p id="mood-hint">Mavzuni tanla yoki tayyor maktub namunasini och.</p>
    </div>
    <div id="mood-track" class="mood-track" role="region" aria-label="Maktub mavzulari" tabindex="0" aria-describedby="mood-hint">${cards}</div>
    <div class="swipe-guide" aria-hidden="true"><span>Yon tomonga sur</span><span class="swipe-meter"><span id="swipe-progress"></span></span><span>${Object.keys(moods).length} mavzu</span></div>
  </section>
  <section class="quick-start" aria-labelledby="quick-start-title">
    <h2 id="quick-start-title">Kimning ko‘nglini ko‘tarmoqchisan?</h2>
    <div class="quick-options">
      ${action('compose', '<span aria-hidden="true">♡</span> Onajonga rahmat', 'soft', 'data-mood="thanks" data-tone="siz" data-recipient="Onajon"')}
      ${action('compose', '<span aria-hidden="true">✧</span> Otajonga tabrik', 'soft', 'data-mood="birthday" data-tone="siz" data-recipient="Otajon"')}
      ${action('compose', '<span aria-hidden="true">☾</span> Do‘stga sog‘inch xati', 'soft', 'data-mood="miss" data-tone="sen"')}
    </div>
  </section>
  <a class="chat-entry" data-nav="chat-stats" href="${pageUrl('/#suhbat')}">
    <span class="chat-entry-icon" aria-hidden="true">◌</span>
    <span><strong>Suhbatnoma</strong><span>Birinchi xabardan eng faol kunlargacha. Telegram arxivini ochib, yozishmalaring tarixini ko‘r.</span></span>
    ${icon('right')}
  </a>`, 'home-shell');
  enableMouseDrag(document.getElementById('mood-track'));
}

function enableMouseDrag(track) {
  const progress = document.getElementById('swipe-progress');
  const updateProgress = () => {
    const extent = track.scrollWidth - track.clientWidth;
    const fraction = extent > 0 ? Math.min(1, Math.max(0, track.scrollLeft / extent)) : 0;
    progress.style.transform = `translateX(${fraction * 300}%)`;
  };
  track.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
  let suppressClick = false;
  track.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const { pointerId, clientX: startX } = event;
    const startScroll = track.scrollLeft;
    const listeners = new AbortController();
    const { signal } = listeners;

    function endDrag() {
      listeners.abort();
      if (!suppressClick) return;
      const current = track.scrollLeft;
      track.classList.remove('is-dragging');
      track.scrollTo({ left: current, behavior: 'instant' });
    }

    window.addEventListener('pointermove', move => {
      if (move.pointerId !== pointerId) return;
      if (!(move.buttons & 1)) return endDrag();
      const distance = move.clientX - startX;
      if (!suppressClick && Math.abs(distance) < 8) return;
      suppressClick = true;
      track.classList.add('is-dragging');
      track.scrollLeft = startScroll - distance;
    }, { signal });
    for (const type of ['pointerup', 'pointercancel']) {
      window.addEventListener(type, end => {
        if (end.pointerId === pointerId) endDrag();
      }, { signal });
    }
    window.addEventListener('blur', endDrag, { signal });
  });
  track.addEventListener('click', event => {
    if (!suppressClick || !event.detail) return;
    event.preventDefault();
    event.stopPropagation();
  }, { capture: true });
}

function baseDraft(mood, parent, recipient, tone) {
  return {
    mood, parent: parent || '', theme: themeChoices[mood][0], recipient: recipient || '',
    sender: '', answers: [], music: '', photo: '', voice: '', group: false, hotspots: [], step: 0,
    tone: tone || (mood === 'thanks' ? 'siz' : 'sen'),
    requestKey: crypto.randomUUID()
  };
}

function compose(mood, parent = '', recipient = '', tone = '') {
  if (!Object.hasOwn(moods, mood)) return;
  draft = baseDraft(mood, parent, recipient, tone);
  pendingSpot = null;
  if (screen !== 'write') navigate('/#yozish');
  else writer();
}

function field(name, label, value, placeholder, limit, extra = '') {
  return `<label class="field"><span>${label}</span>
    <input name="${name}" value="${h(value)}" placeholder="${h(placeholder)}" maxlength="${limit}" ${extra}></label>`;
}

function textarea(name, label, value, placeholder, limit, extra = '') {
  return `<label class="field"><span>${label}</span><textarea name="${name}" rows="3"
    placeholder="${h(placeholder)}" maxlength="${limit}" ${extra}>${h(value)}</textarea></label>`;
}

function mediaEditor(target, memory = false) {
  return `<div class="media-grid">
    <div class="upload">
      ${target.photo ? `<img class="upload-preview" src="${h(target.photo)}" alt="Tanlangan surat">` : ''}
      <label class="upload-label"><span aria-hidden="true">📷</span> ${target.photo ? 'Suratni almashtirish' : `Surat qo‘shish${memory ? ' *' : ''}`}
        <input type="file" name="photo" accept="image/*" aria-label="Surat tanlash">
      </label>
      ${target.photo ? action('clear-media', 'Suratni olib tashlash', 'tiny', 'data-kind="photo"') : ''}
    </div>
    <div class="upload">
      ${target.voice ? `<audio controls preload="metadata" src="${h(target.voice)}"></audio>` : ''}
      <label class="upload-label"><span aria-hidden="true">🎙️</span> ${target.voice ? 'Ovoz faylini almashtirish' : 'Ovoz faylini qo‘shish'}
        <input type="file" name="voice" accept="audio/*,.m4a,.ogg,.webm" aria-label="Ovoz faylini tanlash">
      </label>
      ${action('record', 'Ovoz yozish', 'tiny', 'id="record-button"')}
      ${target.voice ? action('clear-media', 'Olib tashlash', 'tiny', 'data-kind="voice"') : ''}
    </div>
  </div>`;
}

function photoSpots(body, edit = false) {
  if (!body.photo) return '';
  const spots = (body.hotspots || []).map((spot, index) =>
    `<button type="button" class="photo-spot" style="--x:${Number(spot.x)}%;--y:${Number(spot.y)}%"
      data-act="view-spot" data-index="${index}" aria-label="${index + 1}-belgini ochish">${index + 1}</button>`).join('');
  return `<figure class="photo-frame"><div class="photo-stage ${edit ? 'is-editor' : ''}">
    <img src="${h(body.photo)}" alt="${h(body.photoAlt || (edit ? 'Yashirin gaplar qo‘yiladigan surat' : 'Maktubga qo‘shilgan surat'))}">
    ${edit ? '<div class="spot-overlay" data-act="position-spot" aria-hidden="true"></div>' : ''}
    ${spots}
  </div>
  ${edit ? action('center-spot', 'Suratga belgi qo‘shish', 'soft') : ''}
  <figcaption class="spot-caption" ${edit || !spots ? 'hidden' : ''} aria-live="polite" id="spot-caption">${spots ? 'Raqamlangan belgilarni bosib, yashirin gaplarni och.' : ''}</figcaption>
  </figure>`;
}

function hotspotEditor() {
  return `<div class="hotspot-editor">
    <p class="caption">Suratdagi istalgan joyni bosib, u yerga gap yashir. 8 tagacha belgi qo‘shish mumkin.</p>
    ${photoSpots(draft, true)}
    ${pendingSpot ? `<div class="spot-input">
      ${field('hotspot', 'Shu yerga qanday gap yashiramiz?', pendingSpot.text, 'Shu kuni juda ko‘p kulganmiz…', 240)}
      ${action('save-spot', 'Belgini saqlash', 'soft')}${action('cancel-spot', 'Bekor qilish', 'tiny')}
    </div>` : ''}
    <ul class="spot-list">${draft.hotspots.map((spot, index) =>
      `<li><span>${index + 1}. ${h(spot.text)}</span>${action('remove-spot', 'Olib tashlash', 'tiny', `data-index="${index}"`)}</li>`).join('')}</ul>
  </div>`;
}

function starterLines() {
  if (draft.tone === 'siz') return formalExamples[draft.mood];
  if (draft.mood === 'thanks') return friendlyThanks;
  return moods[draft.mood].prompts.map(([, example]) => example);
}

function writer() {
  const mood = moods[draft.mood];
  const step = draft.step;
  let fields;
  if (step === 0) {
    fields = `<h1>${telegramMode && draft.mood === 'memory' ? 'Bu esdalik kim uchun?' : mood.to}</h1><p class="lede">Unga odatda qanday murojaat qilsang, xatni ham shunday boshla.</p>
      ${field('recipient', 'Kimga', draft.recipient, mood.example, 70, 'required autocomplete="off"')}
      ${field('sender', 'Kimdan (ixtiyoriy)', draft.sender, 'Isming yoki imzong', 70, 'autocomplete="off"')}
      <fieldset class="tone-choice"><legend>Maktubda qanday murojaat qilasan?</legend>
        ${[['sen', 'Sen', 'Do‘st yoki yaqin inson'], ['siz', 'Siz', 'Ota-ona, ustoz yoki kattalar']].map(([value, label, hint]) => `<label><input type="radio" name="tone" value="${value}" ${draft.tone === value ? 'checked' : ''}><span><strong>${label}</strong><small>${hint}</small></span></label>`).join('')}
      </fieldset>`;
  } else if (step === 1) {
    const helps = starterLines();
    fields = `<h1>Ko‘nglingdagini yoz</h1><p class="lede">Bir savoldan boshla. Xohlasang, namunani tanlab, uni o‘z so‘zlaring bilan davom ettir.</p>
      <details class="suggestions" ${draft.answers.some(Boolean) ? '' : 'open'}>
        <summary>Nimadan boshlashni bilmayapsanmi?</summary>
        <div>${helps.map((sentence, index) => action('suggest', h(sentence), 'suggestion', `data-index="${index}"`)).join('')}</div>
      </details>
      ${mood.prompts.map(([question], index) => textarea(`answer-${index}`, question, draft.answers[index], helps[index], 1600)).join('')}`;
  } else if (step === 2) {
    fields = `<h1>Maktubni bezat</h1><p class="lede">U yoqtirgan rangni tanla. ${telegramMode ? 'Istasang, qo‘shiq havolasini qo‘sh.' : 'Istasang, birga tushgan suratingni yoki ovozli salomingni qo‘sh.'}</p>
      ${pagesMode ? '<p class="caption">Surat yoki ovoz qo‘shilgan maktubni havola orqali yuborib bo‘lmaydi, u faqat shu brauzerda saqlanadi.</p>' : ''}
      <fieldset class="themes"><legend>Ranglar</legend>
        ${themeChoices[draft.mood].map(key => `<label class="theme-option">
          <input type="radio" name="theme" value="${key}" ${draft.theme === key ? 'checked' : ''}>
          <span class="theme-swatch theme-${key}" style="--swatch:${themes[key].color}">♡</span><span>${themes[key].label}</span>
        </label>`).join('')}
      </fieldset>
      <div id="theme-preview" class="theme-postcard theme-${draft.theme}" aria-hidden="true"><span>✧</span><div><small>Maktub muqovasi</small><strong>${h(draft.recipient.trim())} uchun</strong></div></div>
      ${telegramMode ? '' : mediaEditor(draft, draft.mood === 'memory')}
      ${draft.mood === 'memory' && draft.photo ? hotspotEditor() : ''}
      ${field('music', 'Qo‘shiq havolasi (ixtiyoriy)', draft.music, 'https:// bilan boshlanadigan havola', 500, 'type="url" inputmode="url"')}
      ${draft.mood === 'birthday' && !pagesMode ? `<label class="check"><input type="checkbox" name="group" ${draft.group ? 'checked' : ''}>
        Do‘stlarni ham tilak qo‘shishga taklif qilaman</label>` : ''}`;
  } else {
    fields = `<h1>${pagesMode ? 'Saqlashdan oldin' : 'Yuborishdan oldin'}</h1><p class="lede">${pagesMode
      ? 'Maktub qanday ochilishini tekshir. Saqlagan xatingni «Maktublarim»dan topasan.'
      : 'Maktub qabul qiluvchiga qanday ko‘rinishini tekshir. Keyin ulashish uchun havola yarat.'}</p>
      <div class="preview theme-${draft.theme}">
        ${parcel(draft.mood === 'birthday' ? 'gift' : 'letter')}
        <p>${h(draft.recipient)} uchun</p>${action('preview', 'Maktubni sinab ochish', 'soft')}
      </div>
      <p class="caption">${!pagesMode ? 'Havolaga ega odam maktubni ochishi mumkin.' : draft.photo || draft.voice
        ? 'Bu maktubda surat yoki ovoz bor, shuning uchun uni havola orqali yuborib bo‘lmaydi.'
        : 'Havolasi bor har kim maktubni o‘qiy oladi.'}</p>`;
  }
  render(`<section class="interior compose-view">
    <div class="interior-top">${action('back', icon('back') + ' Orqaga', 'quiet')}<span class="mood-pill color-${mood.color}">${mood.icon} ${mood.name}</span></div>
    <ol class="steps" aria-label="Maktub bosqichlari">
      ${stepNames.map((name, index) => `<li class="${index <= step ? 'done' : ''}" ${index === step ? 'aria-current="step"' : ''}><span></span>${name}</li>`).join('')}
    </ol>
    <form class="form-panel writer-paper color-${mood.color}" id="writer">
      ${fields}<p class="error" id="form-error" aria-live="polite"></p>
      <button class="button primary" type="submit">${step < 3 ? 'Davom etish' : pagesMode ? 'Maktubni saqlash' : 'Havola yaratish'} ${icon('right')}</button>
    </form>
  </section>`);
}

async function api(path, options = {}) {
  if (telegramMode) return telegramClient.telegramApi(tg, path, options);
  const headers = {};
  if (tg?.initData) headers['X-Telegram-Init-Data'] = tg.initData;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Ulanishda xato. Yana urinib ko‘ring.');
  return result;
}

function links(id, invite = false) {
  const web = `${session.origin || location.origin}/${invite ? 'i' : 'l'}/${id}`;
  const telegram = session.bot ? `${session.bot}?startapp=${invite ? 'i' : 'l'}_${id}` : web;
  return { web: telegramMode ? telegram : web, telegram };
}

function shareButtons(letter, invite = false) {
  const id = invite ? letter.invite : letter.id;
  const localLink = pagesMode ? pagesLetters.sharePagesLetter(letter, pagesHome) : '';
  if (pagesMode && !localLink) {
    return '<p class="caption">Havola orqali qisqa matnli maktub yuborish mumkin. Faylli yoki uzun maktublar shu brauzerda saqlanadi.</p>';
  }
  const { web, telegram } = pagesMode ? { web: localLink, telegram: localLink } : links(id, invite);
  const text = invite
    ? `${letter.recipient} uchun birga sovg‘a tayyorlayapmiz. Sen ham tilak qo‘shasanmi? 🎁`
    : `${moods[letter.mood].intro} 💌`;
  const share = `https://t.me/share/url?url=${encodeURIComponent(telegram)}&text=${encodeURIComponent(text)}`;
  return `${pagesMode ? '<p class="caption">Havolani olgan odam maktub matnini ochishi mumkin.</p>' : ''}<div class="share-buttons">
    ${action('telegram', 'Telegramda ulashish ' + icon('arrow'), 'primary', `data-url="${h(share)}"`)}
    ${action('copy', 'Havolani nusxalash', 'soft', `data-url="${h(web)}"`)}
    ${action('copy-label', '«Senga maktub bor 💌» matnini havolasi bilan nusxalash', 'soft', `data-url="${h(web)}"`)}
    ${action('native-share', 'Boshqa ilovaga yuborish', 'quiet', `data-url="${h(web)}" data-message="${h(text)}"`)}
  </div>`;
}

function success(letter) {
  render(`<section class="interior success-view">
    <div class="form-panel">
      <span class="success-icon" aria-hidden="true">✓</span>
      <h1>${pagesMode ? 'Maktubing saqlandi' : 'Maktubing yuborishga tayyor'}</h1>
      <p class="lede">${h(letter.recipient)} uchun yozgan maktubing ${pagesMode ? '«Maktublarim» bo‘limida.' : 'shu havola orqali ochiladi.'}</p>
      ${shareButtons(letter)}
      <div class="panel-links"><a data-open="${letter.id}" href="${pageUrl(`/l/${letter.id}`)}">Maktubni ochish ${icon('arrow')}</a>
        <div class="masthead-links">${telegramMode && session?.admin ? action('admin', 'Kundalik', 'quiet') : ''}<a href="${pageUrl('/#maktublarim')}" data-nav="library">Maktublarim</a></div>
    </div>
    ${letter.invite ? `<div class="form-panel invite-panel"><h2>Do‘stlardan tilak yig‘ish</h2>
      <p>Do‘stlarga shu taklif havolasini yubor. Ularning tilaklari bitta sovg‘ada yig‘iladi.</p>
      ${shareButtons(letter, true)}</div>` : ''}
  </section>`);
}

function letterIntro(letter, mode) {
  const mood = moods[letter.mood];
  const title = letter.title || (letter.mood === 'birthday' ? `${letter.recipient} uchun tabrik` : `${letter.recipient} uchun maktub`);
  const button = letter.mood === 'birthday' ? 'Sovg‘ani ochish' : 'Maktubni ochish';
  render(`<section class="letter-intro theme-${letter.theme}">
    <div class="interior-top">${action('back', icon('back') + (mode === 'preview' ? ' Tahrirlash' : ' Orqaga'), 'quiet')}
      ${mode === 'demo' ? '<span class="mood-pill">Namuna</span>' : ''}</div>
    <div class="letter-intro-copy">
      <h1>${h(title)}</h1>
      <p>${h(mode === 'demo' ? letter.intro : mood.intro)}</p>
      ${action('open-letter', parcel(letter.mood === 'birthday' ? 'gift' : 'letter'), 'art-button', `aria-label="${button}"`)}
      ${action('open-letter', button + icon('right'))}
      ${letter.sender ? `<p class="from">Kimdan · ${h(letter.sender)}</p>` : ''}
    </div>
  </section>`, 'letter-shell');
}

function attachments(body, memory = false) {
  return `<div class="attachments">
    ${body.photo ? (memory ? photoSpots(body) : `<figure class="photo-frame"><img src="${h(body.photo)}" alt="Maktubga qo‘shilgan surat"></figure>`) : ''}
    ${body.voice ? `<div class="audio-note"><span aria-hidden="true">🎙️</span><div><p>Ovozli xabar</p><audio controls preload="metadata" src="${h(body.voice)}"></audio></div></div>` : ''}
    ${body.music ? `<a class="button soft music-link" href="${h(body.music)}" target="_blank" rel="noopener noreferrer">♫ &nbsp; Qo‘shiqni tinglash ${icon('arrow')}</a>` : ''}
  </div>`;
}

function readLetter(first = false) {
  const { letter, mode } = visibleLetter;
  const mood = moods[letter.mood];
  const memory = letter.mood === 'memory';
  const sequential = ['love', 'birthday'].includes(letter.mood);
  const notes = letter.answers.map((value, index) => ({ value, label: mood.prompts[index]?.[2] })).filter(note => note.value);
  const gifts = letter.entries || [];
  const giftMedia = letter.mood === 'birthday' ? [
    { label: 'Esdalik surati', photo: letter.photo },
    { voice: letter.voice },
    { music: letter.music }
  ].filter(item => item.photo || item.voice || item.music) : [];
  const giftStart = notes.length + giftMedia.length;
  const total = giftStart + gifts.length;
  const canAdvance = sequential && revealIndex < total;
  const shownNotes = sequential ? notes.slice(0, revealIndex) : notes;
  const shownMedia = giftMedia.slice(0, Math.max(0, revealIndex - notes.length));
  const shownGifts = gifts.slice(0, Math.max(0, revealIndex - giftStart));
  render(`<section class="letter-reader theme-${letter.theme}">
    <div class="interior-top">${action('back', icon('back') + (mode === 'preview' ? ' Tahrirlash' : ' Orqaga'), 'quiet')}
      <span class="mood-pill color-${mood.color}">${mood.icon} ${mood.name}</span></div>
    <article class="letter-sheet ${first ? 'enter' : ''}">
      <div class="sheet-ornament" aria-hidden="true">✧</div>
      <h1>${h(letter.recipient)}${sequential ? ' uchun' : ''}</h1>
      <div class="letter-text ${sequential ? 'sequential' : ''}" id="letter-sections">
        ${shownNotes.map(({ value, label }, index) => `<div class="note ${index === revealIndex - 1 ? 'note-new' : ''}">
          ${label ? `<h2>${h(label)}</h2>` : ''}<p>${h(value)}</p></div>`).join('')}
        ${shownMedia.map((entry, index) => `<div class="note ${index + notes.length === revealIndex - 1 ? 'note-new' : ''}">
          ${entry.label ? `<h2>${entry.label}</h2>` : ''}${attachments(entry)}</div>`).join('')}
        ${shownGifts.map((entry, index) => `<div class="note ${index + giftStart === revealIndex - 1 ? 'note-new' : ''}">
          <h2>${h(entry.sender)}dan tilak</h2>${entry.message ? `<p>${h(entry.message)}</p>` : ''}${attachments(entry)}</div>`).join('')}
      </div>
      ${letter.mood !== 'birthday' ? attachments(letter, memory) : ''}
      ${canAdvance ? `<div class="advance">
        ${action('reveal-next', (letter.mood === 'birthday' ? 'Sovg‘aning keyingi qismi' : 'Keyingi sahifa') + icon('right'), 'soft')}
        <span>${revealIndex} / ${total}</span>${action('reveal-all', 'Hammasini ochish', 'quiet')}</div>` : ''}
      ${letter.sender ? `<p class="signature">Mehr bilan,<br><em>${h(letter.sender)}</em></p>` : ''}
    </article>
    <div class="reader-actions">
    ${mode === 'demo' ? action('compose', 'Shu mavzuda yozish ' + icon('right'), 'primary', `data-mood="${letter.mood}"`) : ''}
    ${mode === 'pages-link' ? action('pick', 'O‘z maktubimni yozaman ' + icon('right')) : ''}
    ${mode === 'preview' ? action('back', 'Muharrirga qaytish', 'soft') : ''}
    ${!canAdvance && mode !== 'preview' && notes.length ? action('download-letter', 'Maktub matnini yuklab olish', 'soft') : ''}
    ${mode === 'shared' && !letter.isOwner
      ? `${action('reply', mood.reply + icon('right'))}
        ${letter.mood === 'apology' ? action('pause', 'Menga vaqt kerak', 'soft') : ''}
        ${action('home', 'Yangi maktub yozish', 'quiet')}`
      : ''}
    ${mode === 'pages-local' || (mode === 'shared' && letter.isOwner) ? `<div class="share-panel"><h2>Maktubni ulashish</h2>${shareButtons(letter)}
      ${letter.invite ? `<h2>Do‘stlarga taklif yuborish</h2>${shareButtons(letter, true)}` : ''}</div>` : ''}
    </div>
  </section>`, 'letter-shell');
}

function openAnimation(button) {
  const letter = visibleLetter;
  if (!letter || button.disabled) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = root.querySelector('.letter-intro-copy');
  stage.querySelector('.art').classList.add('is-open');
  stage.querySelectorAll('button').forEach(control => { control.disabled = true; });
  stage.classList.add('opening');
  if (inTelegram) tg.HapticFeedback?.impactOccurred?.('light');
  setTimeout(() => {
    if (visibleLetter !== letter || !stage.isConnected) return;
    revealIndex = 1;
    readLetter(true);
    focusMain();
  }, reduce ? 0 : 650);
}

function loading(message = 'Maktub ochilyapti…') {
  render(`<section class="interior status-view" aria-live="polite"><span class="loading-mark" aria-hidden="true">♡</span><p>${message}</p></section>`);
}

function trouble(message) {
  render(`<section class="interior status-view"><span class="loading-mark" aria-hidden="true">♡</span>
    <h1>Nimadir xato ketdi</h1><p>${h(message)}</p>${action('retry', 'Qayta urinish')}${action('home', 'Bosh sahifa', 'quiet')}</section>`);
}

function library(rows) {
  const format = new Intl.DateTimeFormat('uz-Latn', { day: 'numeric', month: 'long', year: 'numeric' });
  const cards = rows.map(row => `<li class="saved-item color-${moods[row.mood].color}" data-library-mood="${row.mood}" data-created="${row.created}">
    <div class="saved-head"><span class="mood-icon color-${moods[row.mood].color}" aria-hidden="true">${moods[row.mood].icon}</span>
      <div><h2><a href="${pageUrl(`/l/${row.id}`)}" data-open="${row.id}"><span>${h(row.recipient)}</span> uchun ${icon('arrow')}</a></h2>
        <p>${moods[row.mood].name} · ${format.format(row.created)}</p></div>
      ${action('delete', 'O‘chirish', 'tiny', `data-id="${row.id}"`)}
    </div>
    ${row.guests ? `<p class="caption">${row.guests} ta qo‘shilgan tilak</p>` : ''}
    ${row.pauses ? `<p class="caption">«Menga vaqt kerak» · ${row.pauses}</p>` : ''}
    ${row.replies.length ? `<div class="replies"><h3>Kelgan javoblar</h3>${row.replies.map(reply =>
      `<a href="${pageUrl(`/l/${reply.id}`)}" data-open="${reply.id}">${reply.sender ? h(reply.sender) + 'dan javob' : 'Kelgan maktub'} ${icon('arrow')}</a>`).join('')}</div>` : ''}
  </li>`).join('');
  render(`<section class="interior library-view"><div class="interior-top">${action('home', icon('back') + ' Bosh sahifa', 'quiet')}</div>
    <div class="library-cover"><div><h1>Maktublarim</h1><p>${pagesMode ? 'Shu brauzerda saqlagan maktublaring.' : 'Yozgan maktublaring, kelgan javoblar va qo‘shilgan tilaklar shu yerda.'}</p></div><span aria-hidden="true">✉</span></div>
    ${rows.length ? `<div class="library-tools">
      <label>Qidirish<input type="search" id="library-search" placeholder="Kimga yozgan eding?"></label>
      <label>Mavzu<select id="library-mood"><option value="">Barcha mavzular</option>${Object.entries(moods).filter(([key]) => rows.some(row => row.mood === key)).map(([key, mood]) => `<option value="${key}">${mood.name}</option>`).join('')}</select></label>
      <label>Tartib<select id="library-order"><option value="new">Eng yangilari</option><option value="old">Eng avvalgilari</option></select></label>
    </div><p class="caption" id="library-count" role="status"></p><ul class="saved-list">${cards}</ul>
    <p id="library-no-match" class="form-panel" hidden>Shu ism va mavzuga mos maktub topilmadi.</p>
    ${action('pick', 'Yangi maktub yozish ' + icon('right'), 'soft')}` : `<div class="form-panel empty"><span aria-hidden="true">♡</span><p>Hali maktub saqlamading.</p>${action('pick', 'Birinchi maktubimni yozaman')}</div>`}
  </section>`);
  if (!rows.length) return;
  const search = root.querySelector('#library-search');
  const mood = root.querySelector('#library-mood');
  const order = root.querySelector('#library-order');
  const list = root.querySelector('.saved-list');
  const normalize = value => value.normalize('NFC').toLowerCase().replace(/[‘’ʻʼ`]/g, "'").trim();
  const entries = [...list.children].map(card => ({ card, name: normalize(card.querySelector('h2 a span').textContent) }));
  function filter() {
    const term = normalize(search.value);
    let matches = 0;
    for (const { card, name } of entries) {
      card.hidden = !name.includes(term) || Boolean(mood.value && mood.value !== card.dataset.libraryMood);
      if (!card.hidden) matches++;
    }
    root.querySelector('#library-count').textContent = `${matches} ta maktub`;
    root.querySelector('#library-no-match').hidden = matches > 0;
  }
  search.addEventListener('input', filter);
  mood.addEventListener('change', filter);
  order.addEventListener('change', () => {
    const direction = order.value === 'old' ? 1 : -1;
    entries.sort((a, b) => direction * (a.card.dataset.created - b.card.dataset.created));
    list.append(...entries.map(({ card }) => card));
  });
  filter();
}

function inviteView(complete = false) {
  if (complete) {
    render(`<section class="interior status-view"><span class="success-icon" aria-hidden="true">✓</span>
      <h1>Tilaging sovg‘aga qo‘shildi</h1><p>${h(activeInvite.recipient)} uni sovg‘ani ochganda ko‘radi.</p>
      ${action('pick', 'O‘z maktubimni yozaman ' + icon('right'))}
    </section>`);
    return;
  }
  render(`<section class="interior"><div class="interior-top">${action('back', icon('back') + ' Orqaga', 'quiet')}</div>
    <form class="form-panel" id="guest">
      <span class="mood-pill color-peach">🎁 Birgalikdagi sovg‘a</span>
      <h1>${h(activeInvite.recipient)} uchun bir tilak</h1>
      <p class="lede">${telegramMode ? 'Bitta samimiy gap bilan sovg‘aning bir qismini tayyorla.' : 'Bitta samimiy gap, surat yoki ovozing bilan sovg‘aning bir qismini tayyorla.'}</p>
      ${field('sender', 'Isming', guestDraft.sender, 'U seni qanday taniydi?', 70, 'required')}
      ${textarea('message', 'Tilaging', guestDraft.message, 'Bugun senga…', 900)}
      ${telegramMode ? '' : mediaEditor(guestDraft)}
      <p class="error" id="form-error" aria-live="polite"></p>
      <button type="submit" class="button primary">Tilakni qo‘shish ${icon('right')}</button>
    </form>
  </section>`);
}

async function currentRoute() {
  const ticket = ++rendering;
  releaseChatStats?.();
  releaseChatStats = null;
  stopRecording(true);
  visibleLetter = null;
  const hash = location.hash;
  const sampleMood = hash === '#namuna' ? 'thanks' : hash.startsWith('#namuna=') ? hash.slice(8) : '';
  const path = hashRoutes ? (hash.startsWith('#/') ? hash.slice(1) : '/') : location.pathname;
  const [, kind, id] = path.split('/');

  if (path === '/' && hash === '#suhbat') {
    screen = 'chat-stats';
    loading('Suhbatnoma yuklanmoqda…');
    try {
      const view = await import('./chat-stats.mjs?v=10');
      if (ticket === rendering) {
        render(view.chatStatsMarkup());
        releaseChatStats = view.bindChatStats(root, h);
      }
    } catch {
      if (ticket === rendering) trouble('Suhbatnoma yuklanmadi. Yana urinib ko‘r.');
    }
  } else if (telegramMode && path === '/' && hash === '#kundalik') {
    if (!session?.admin) {
      screen = 'home';
      navigate('/', true);
      return;
    }
    screen = 'admin';
    loading('Kundalik ochilyapti…');
    try {
      const [data, view] = await Promise.all([
        telegramClient.telegramCall(tg, 'statistics'), import('./telegram-admin.mjs')
      ]);
      if (ticket === rendering) {
        adminStats = { data, view };
        render(view.adminMarkup(data, adminRange, moods, h));
      }
    } catch (error) {
      if (ticket === rendering) trouble(error.message);
    }
  } else if (pagesMode && /^#x\/[a-f0-9]{32}$/.test(hash)) {
    screen = 'letter';
    loading();
    try {
      const response = await fetch(`/api/shared-letters/${hash.slice(3)}`);
      const letter = await response.json();
      if (!response.ok) throw new Error(letter.error || 'Maktubni ochib bo‘lmadi.');
      if (ticket === rendering) {
        visibleLetter = { letter, mode: 'pages-link' };
        letterIntro(letter, 'pages-link');
      }
    } catch (error) { if (ticket === rendering) trouble(error.message); }
  } else if (pagesMode && hash.startsWith('#xat=')) {
    screen = 'letter';
    try {
      const letter = pagesLetters.readPagesLink(hash.slice(5));
      visibleLetter = { letter, mode: 'pages-link' };
      letterIntro(letter, 'pages-link');
    } catch (error) {
      trouble(error.message);
    }
  } else if (path === '/' && hash === '#maktublarim') {
    screen = 'library';
    loading('Maktublaring yuklanyapti…');
    try {
      const rows = pagesMode ? await pagesLetters.listPagesLetters() : await api('/api/letters');
      if (ticket === rendering) library(rows);
    } catch (error) {
      if (ticket === rendering) trouble(error.message);
    }
  } else if (path === '/' && hash === '#yozish' && draft) {
    screen = 'write';
    writer();
  } else if (path === '/' && Object.hasOwn(sampleLetters, sampleMood)) {
    screen = 'demo';
    const letter = { ...sampleLetters[sampleMood], mood: sampleMood };
    visibleLetter = { letter, mode: 'demo' };
    letterIntro(letter, 'demo');
  } else if (idPattern.test(id || '') && (kind === 'l' || (kind === 'i' && !pagesMode))) {
    screen = kind === 'l' ? 'letter' : 'invite';
    loading();
    try {
      if (screen === 'letter') {
        const letter = pagesMode ? await pagesLetters.getPagesLetter(id) : await api(`/api/letters/${id}`);
        if (ticket === rendering) {
          const mode = pagesMode ? 'pages-local' : 'shared';
          visibleLetter = { letter, mode };
          letterIntro(letter, mode);
        }
      } else {
        const info = await api(`/api/invites/${id}`);
        if (ticket === rendering) {
          activeInvite = { id, ...info };
          guestDraft = { sender: '', message: '', photo: '', voice: '' };
          inviteView();
        }
      }
    } catch (error) {
      if (ticket === rendering) trouble(error.message);
    }
  } else {
    screen = 'home';
    home();
  }
}

function navigate(route, replace = false) {
  const url = pageUrl(route);
  if (location.pathname + location.hash !== url) {
    if (replace) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  currentRoute().then(focusMain);
}

function back() {
  if (screen === 'write' && draft.step > 0) {
    if (pendingSpot) pendingSpot = null;
    draft.step--;
    writer();
    window.scrollTo(0, 0);
    focusMain();
  } else if (screen === 'preview') {
    visibleLetter = null;
    screen = 'write';
    writer();
    window.scrollTo(0, 0);
    focusMain();
  } else if (screen === 'demo') {
    pickMood(visibleLetter.letter.mood);
  } else if (screen === 'letter' || screen === 'invite') {
    navigate(returnFromRead);
  } else {
    navigate('/');
  }
}

function pickMood(mood) {
  if (screen !== 'home') navigate('/');
  requestAnimationFrame(() => {
    const element = document.getElementById('moods');
    element?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    const button = element?.querySelector(mood ? `[data-act="demo"][data-mood="${mood}"]` : 'button');
    if (mood) button?.closest('.mood-card').scrollIntoView({ block: 'nearest', inline: 'start' });
    button?.focus({ preventScroll: true });
  });
}

function setError(message = '') {
  const element = document.querySelector('#form-error');
  if (element) element.textContent = message;
  else if (message) announce(message);
}

function getTarget() {
  return screen === 'invite' ? guestDraft : draft;
}

function rerenderEditor() {
  if (screen === 'write') writer();
  if (screen === 'invite') inviteView();
}

function dataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi.'));
    reader.readAsDataURL(file);
  });
}

async function preparePhoto(file) {
  if (file.size > 24 * 1024 * 1024) throw new Error('24 MB dan kichik surat tanla.');
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const drawing = canvas.getContext('2d', { alpha: false });
    drawing.fillStyle = '#fcf7ef';
    drawing.fillRect(0, 0, canvas.width, canvas.height);
    drawing.drawImage(image, 0, 0, canvas.width, canvas.height);
    let result = canvas.toDataURL('image/jpeg', 0.88);
    if (result.length > 4 * 1024 * 1024) result = canvas.toDataURL('image/jpeg', 0.66);
    if (result === 'data:,' || result.length > 4 * 1024 * 1024) throw new Error('Kichikroq surat tanla.');
    return result;
  } catch {
    throw new Error('Surat ochilmadi. JPG, PNG yoki WebP surat bilan urinib ko‘r.');
  } finally {
    URL.revokeObjectURL(source);
  }
}

function prepareVoice(file) {
  if (file.size > 8 * 1024 * 1024) throw new Error('8 MB dan kichik ovoz faylini tanla.');
  const aliases = {
    'video/mp4': 'audio/mp4', 'audio/x-m4a': 'audio/mp4', 'audio/m4a': 'audio/mp4',
    'video/webm': 'audio/webm', 'audio/x-wav': 'audio/wav', 'audio/mp3': 'audio/mpeg', 'application/ogg': 'audio/ogg'
  };
  const ext = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', webm: 'audio/webm' };
  const type = file.type?.split(';')[0];
  const mime = aliases[type] || (type && type !== 'application/octet-stream' ? type : ext[file.name?.split('.').at(-1)?.toLowerCase()]);
  if (!['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm'].includes(mime)) {
    throw new Error('MP3, M4A, WAV, OGG yoki WebM formatidagi ovoz faylini tanla.');
  }
  return dataUrl(new Blob([file], { type: mime }));
}

let preparingMedia = false;
async function handleFile(input) {
  const file = input.files[0];
  if (!file || preparingMedia || busy || recorder) return;
  const kind = input.name;
  const context = screen;
  const target = getTarget();
  preparingMedia = true;
  try {
    const value = await (kind === 'photo' ? preparePhoto(file) : prepareVoice(file));
    if (context !== screen || target !== getTarget()) return;
    if (kind === 'photo' && target.hotspots) {
      target.hotspots = [];
      pendingSpot = null;
    }
    target[kind] = value;
    rerenderEditor();
  } catch (error) {
    if (context === screen) setError(error.message);
  } finally {
    preparingMedia = false;
  }
}

function stopRecording(discard = false) {
  if (!recorder) return;
  const active = recorder;
  active.discard = discard;
  clearTimeout(active.timer);
  if (active.instance.state !== 'inactive') active.instance.stop();
  active.stream.getTracks().forEach(track => track.stop());
  if (discard) recorder = null;
}

async function record(button) {
  if (recorder) {
    stopRecording();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    setError('Bu qurilmada shu yerning o‘zida yozib bo‘lmaydi. Ovoz faylini qo‘shish mumkin.');
    return;
  }
  const context = screen;
  const target = getTarget();
  let stream;
  button.disabled = true;
  setError();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (context !== screen || target !== getTarget() || !button.isConnected) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(type => MediaRecorder.isTypeSupported(type));
    const instance = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    const chunks = [];
    const active = { instance, stream };
    recorder = active;
    instance.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    instance.onstop = async () => {
      try {
        if (active.discard || !chunks.length) return;
        const blob = new Blob(chunks, { type: instance.mimeType || chunks[0].type });
        const voice = await prepareVoice(blob);
        if (context === screen && target === getTarget() && !active.discard) {
          target.voice = voice;
          rerenderEditor();
        }
      } catch (error) {
        if (context === screen && !active.discard) setError(error.message);
      } finally {
        if (recorder === active) recorder = null;
        if (button.isConnected) button.textContent = 'Ovoz yozish';
      }
    };
    instance.onerror = () => {
      stopRecording(true);
      if (button.isConnected) button.textContent = 'Ovoz yozish';
      setError('Ovoz yozilmadi. Ovoz faylini qo‘shib ko‘r.');
    };
    instance.start();
    active.timer = setTimeout(() => stopRecording(), 120_000);
    button.textContent = '● Yozilyapti · To‘xtatish';
  } catch {
    stream?.getTracks().forEach(track => track.stop());
    recorder = null;
    if (context === screen) setError('Mikrofonga ruxsat berilmagan yoki u band. Ovoz faylini qo‘shish mumkin.');
  } finally {
    button.disabled = false;
  }
}

async function copy(link) {
  try {
    await navigator.clipboard.writeText(link);
    announce('Havola nusxalandi.', true);
  } catch {
    const dialog = document.createElement('dialog');
    dialog.innerHTML = `<h2>Havolani nusxalash</h2><input readonly aria-label="Maktub havolasi" value="${h(link)}"><form method="dialog"><button class="button primary">Yopish</button></form>`;
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.showModal();
    dialog.querySelector('input').select();
  }
}

function confirmDelete(id) {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = `<h2>Maktub o‘chirilsinmi?</h2><p>${pagesMode
    ? 'Maktub va fayllari shu brauzerdan o‘chadi. Avval yuborilgan matnli havola ochilaveradi.'
    : 'Bu maktubning havolasi ishlamay qoladi va biriktirilgan fayllar o‘chadi.'}</p>
    <form method="dialog"><button class="button soft" value="cancel" autofocus>Bekor qilish</button>
    <button class="button primary" value="delete">O‘chirish</button></form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', async () => {
    const confirmed = dialog.returnValue === 'delete';
    dialog.remove();
    if (!confirmed) return;
    try {
      if (pagesMode) await pagesLetters.deletePagesLetter(id);
      else await api(`/api/letters/${id}`, { method: 'DELETE' });
      if (screen === 'library') await currentRoute();
      announce('Maktub o‘chirildi.');
    } catch (error) {
      announce(error.message);
    }
  }, { once: true });
  dialog.showModal();
}

function suggest(index) {
  const editor = document.querySelector(`[name="answer-${index}"]`);
  if (!editor) return;
  editor.focus();
  if (editor.value.trim()) return announce('Bu savolga yozgan matning bor. Uni shu yerda davom ettirishing mumkin.');
  draft.answers[index] = editor.value = starterLines()[index];
  editor.setSelectionRange(editor.value.length, editor.value.length);
}

function chooseSpot(x, y) {
  if (draft.hotspots.length >= 8) return announce('Bitta suratga 8 tagacha belgi qo‘shish mumkin.');
  if (pendingSpot?.text.trim()) return announce('Avval yozayotgan belgini saqla yoki bekor qil.');
  pendingSpot = { x, y, text: '' };
  writer();
  document.querySelector('[name="hotspot"]')?.focus();
}

function handleInput(event) {
  const element = event.target;
  const { name, value } = element;
  if (!name || element.type === 'file') return;
  const target = getTarget();
  if (!target || !['write', 'invite'].includes(screen)) return;
  if (name.startsWith('answer-')) draft.answers[Number(name.slice(7))] = value;
  else if (name === 'group') draft.group = element.checked;
  else if (name === 'hotspot' && pendingSpot) pendingSpot.text = value;
  else if (name === 'theme') {
    target.theme = value;
    root.querySelector('#theme-preview').className = `theme-postcard theme-${value}`;
  } else if (['recipient', 'sender', 'tone', 'music', 'message'].includes(name)) target[name] = value;
  setError();
}

root.addEventListener('input', handleInput);
root.addEventListener('change', event => {
  if (event.target.type === 'file' && ['write', 'invite'].includes(screen)) void handleFile(event.target);
  else handleInput(event);
});

root.addEventListener('click', async event => {
  const control = event.target.closest('[data-act], [data-nav], [data-open]');
  if (!control) return;
  event.preventDefault();
  if (busy || control.getAttribute('aria-disabled') === 'true') return;
  if (control.hasAttribute('data-open')) {
    returnFromRead = (screen === 'library' ? '/#maktublarim' : '/');
    navigate(`/l/${control.dataset.open}`);
    return;
  }
  const { act, nav, mood, index, url, kind, id, message } = control.dataset;
  switch (act || nav) {
    case 'home': navigate('/'); break;
    case 'library': navigate('/#maktublarim'); break;
    case 'chat-stats': navigate('/#suhbat'); break;
    case 'admin': if (session?.admin) navigate('/#kundalik'); break;
    case 'admin-refresh': if (session?.admin) await currentRoute(); break;
    case 'admin-range':
      if (screen === 'admin' && session?.admin && adminStats && ['7', '30'].includes(index)) {
        adminRange = Number(index);
        render(adminStats.view.adminMarkup(adminStats.data, adminRange, moods, h));
        root.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      }
      break;
    case 'pick': pickMood(); break;
    case 'back': back(); break;
    case 'compose': compose(mood, '', control.dataset.recipient, control.dataset.tone); break;
    case 'demo': navigate(mood ? `/#namuna=${mood}` : '/#namuna'); break;
    case 'retry':
      if (pagesMode ? !pagesLetters : !session) await boot();
      else await currentRoute();
      break;
    case 'suggest': suggest(Number(index)); break;
    case 'open-letter': openAnimation(control); break;
    case 'reveal-all':
      revealIndex = Infinity;
      readLetter();
      focusMain();
      break;
    case 'download-letter': {
      const { recipient, sender, answers } = visibleLetter.letter;
      const body = [`${recipient} uchun`, ...answers.filter(Boolean), sender && `Mehr bilan,\n${sender}`].filter(Boolean).join('\n\n');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
      link.download = 'ardoq-maktub.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      break;
    }
    case 'reveal-next': {
      revealIndex++;
      readLetter();
      const note = root.querySelector('.note-new');
      note?.setAttribute('tabindex', '-1');
      note?.focus({ preventScroll: true });
      note?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      break;
    }
    case 'preview': {
      const preview = { ...draft, entries: [] };
      screen = 'preview';
      visibleLetter = { letter: preview, mode: 'preview' };
      letterIntro(preview, 'preview');
      window.scrollTo(0, 0);
      focusMain();
      break;
    }
    case 'position-spot': {
      const rect = control.getBoundingClientRect();
      chooseSpot(Math.round(1000 * (event.clientX - rect.left) / rect.width) / 10, Math.round(1000 * (event.clientY - rect.top) / rect.height) / 10);
      break;
    }
    case 'center-spot': chooseSpot(50 + draft.hotspots.length * 3, 50 + draft.hotspots.length * 3); break;
    case 'save-spot':
      if (!pendingSpot?.text.trim()) return setError('Belgiga qisqa gap yoz.');
      draft.hotspots.push(pendingSpot);
      pendingSpot = null;
      writer();
      break;
    case 'cancel-spot': pendingSpot = null; writer(); break;
    case 'remove-spot': draft.hotspots.splice(Number(index), 1); writer(); break;
    case 'view-spot': {
      const spot = (screen === 'write' ? draft : visibleLetter?.letter)?.hotspots[Number(index)];
      if (!spot) return;
      if (screen === 'write') announce(spot.text);
      else {
        const caption = document.getElementById('spot-caption');
        caption.textContent = spot.text;
      }
      break;
    }
    case 'record': if (!preparingMedia) await record(control); break;
    case 'clear-media':
      if (recorder || preparingMedia) return;
      getTarget()[kind] = '';
      if (kind === 'photo' && screen === 'write') {
        draft.hotspots = [];
        pendingSpot = null;
      }
      rerenderEditor();
      break;
    case 'telegram':
      if (inTelegram && tg.openTelegramLink) tg.openTelegramLink(url);
      else window.open(url, '_blank', 'noopener,noreferrer');
      break;
    case 'copy': await copy(url); break;
    case 'copy-label': {
      try {
        const label = 'Senga maktub bor 💌';
        await navigator.clipboard.write([new ClipboardItem({
          'text/html': new Blob([`<a href="${h(url)}">${label}</a>`], { type: 'text/html' }),
          'text/plain': new Blob([`${label}\n${url}`], { type: 'text/plain' })
        })]);
        announce('Matnli havola nusxalandi. Uni chatga joylashing mumkin.');
      } catch { await copy(url); }
      break;
    }
    case 'native-share':
      if (!navigator.share) await copy(url);
      else {
        try { await navigator.share({ title: brand.name, text: message, url }); }
        catch (error) { if (error.name !== 'AbortError') await copy(url); }
      }
      break;
    case 'reply':
      compose('secret', visibleLetter.letter.id, visibleLetter.letter.sender);
      break;
    case 'pause':
      try {
        await api(`/api/letters/${visibleLetter.letter.id}/pause`, { method: 'POST' });
        announce('Maktub egasiga «Menga vaqt kerak» degan javob qoldirildi.', true);
        control.disabled = true;
      } catch (error) { announce(error.message); }
      break;
    case 'delete': confirmDelete(id); break;
  }
});

root.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  if (preparingMedia) return setError('Fayl tayyor bo‘lishini bir oz kut.');
  if (recorder) return setError('Davom etishdan oldin ovoz yozishni to‘xtat.');
  setError();
  const form = event.target;
  const button = form.querySelector('[type="submit"]');

  if (form.id === 'writer') {
    if (draft.step === 0 && !draft.recipient.trim()) return setError('Xat kimga atalganini yoz.');
    if (draft.step === 1 && (telegramMode || draft.mood !== 'memory') && !draft.answers.some(value => value?.trim())) {
      return setError('Kamida bitta savolga javob yoz. Bir jumla ham yetadi.');
    }
    if (draft.step === 2) {
      if (draft.music.trim() && !draft.music.trim().startsWith('https://')) return setError('Qo‘shiq havolasi https:// bilan boshlanishi kerak.');
      if (!telegramMode && draft.mood === 'memory' && !(draft.photo && draft.hotspots.length)) return setError('Surat tanla va unga kamida bitta gap yashir.');
      if (pendingSpot) return setError('Avval ochiq belgini saqla yoki bekor qil.');
    }
    if (draft.step < 3) {
      draft.step++;
      writer();
      window.scrollTo(0, 0);
      focusMain();
      return;
    }
  }

  if (form.id === 'guest' && !guestDraft.message.trim() && !guestDraft.photo && !guestDraft.voice) {
    return setError(telegramMode ? 'Tilagingni yoz.' : 'Bir gap yoz yoki surat yoxud ovoz qo‘sh.');
  }

  busy = true;
  button.disabled = true;
  try {
    if (form.id === 'writer') {
      const result = pagesMode
        ? await pagesLetters.savePagesLetter(draft)
        : await api('/api/letters', { method: 'POST', body: draft });
      const letter = { mood: draft.mood, recipient: draft.recipient, ...result };
      draft = null;
      screen = 'success';
      history.replaceState(null, '', pageUrl('/#tayyor'));
      window.scrollTo(0, 0);
      success(letter);
      announce(pagesMode ? 'Maktub saqlandi.' : 'Maktub havolasi tayyor.', true);
    } else if (form.id === 'guest') {
      await api(`/api/invites/${activeInvite.id}`, { method: 'POST', body: guestDraft });
      guestDraft = null;
      screen = 'contributed';
      inviteView(true);
      announce('Tilak qo‘shildi.', true);
    }
    focusMain();
  } catch (error) {
    setError(error.message);
  } finally {
    busy = false;
    button.disabled = false;
  }
});

async function boot() {
  try {
    if (inTelegram && !telegramReady) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.('#f8f5f0');
      tg.setBackgroundColor?.('#f8f5f0');
      tg.BackButton?.onClick?.(back);
      telegramReady = true;
    }
    const start = tg?.initDataUnsafe?.start_param ||
      new URLSearchParams(location.search).get('tgWebAppStartParam');
    loading('Ilova tayyorlanyapti…');
    if (pagesMode) pagesLetters = await import('./pages-letters.mjs?v=12');
    else {
      if (telegramMode && !telegramClient) telegramClient = await import('./telegram-api.mjs');
      session = await api('/api/session');
    }
    if (location.pathname === '/' && !location.hash && /^[li]_/.test(start || '') && idPattern.test(start.slice(2))) {
      history.replaceState(null, '', pageUrl(`/${start[0]}/${start.slice(2)}`));
    } else if (telegramMode && session?.admin && start === 'kundalik' && !location.hash) {
      history.replaceState(null, '', pageUrl('/#kundalik'));
    }
    await currentRoute();
  } catch (error) {
    trouble(error.message || 'Serverga ulanib bo‘lmadi.');
  }
}

window.addEventListener('popstate', () => currentRoute());
void boot();
