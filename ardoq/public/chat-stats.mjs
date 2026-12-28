import { chatOptions, openArchive, summarizeChat } from './chat-archive.mjs?v=10';

const weekdays = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const month = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const count = new Intl.NumberFormat('uz-Latn-UZ');
const n = value => count.format(value);
const clock = hour => `${String(hour).padStart(2, '0')}:00`;
const isoDate = stamp => new Date(stamp + 18_000_000).toISOString().slice(0, 10);
const dateLabel = iso => {
  const [year, m, day] = iso.split('-').map(Number);
  return `${year}-yil ${day}-${month[m - 1]}`;
};

export function chatStatsMarkup() {
  return `<section class="interior chat-stats">
    <div class="interior-top"><button class="button quiet" type="button" data-act="home">← Bosh sahifa</button></div>
    <header class="chat-cover">
      <div class="chat-cover-copy">
        <h1>Suhbatnoma</h1>
        <p>Ilk xabar qachon yozilgan? Qaysi oyda ko‘proq gaplashgansiz? Telegram arxivi yozishmalaringiz tarixini ko‘rsatadi.</p>
      </div>
      <div class="chat-decoration" aria-hidden="true">
        <span class="chat-orbit"></span><span class="chat-shine">✦</span>
        <span class="chat-bubble chat-bubble-a"><i></i><i></i><i></i></span>
        <span class="chat-bubble chat-bubble-b"><i></i><i></i></span>
      </div>
    </header>
    <div class="chat-upload" id="chat-drop">
      <div class="chat-import-symbol" aria-hidden="true">↓</div>
      <div class="chat-upload-copy">
        <h2>Telegram arxivini och</h2>
        <p><code>messages.html</code>, <code>result.json</code> yoki eksport ZIP’i (25 MB gacha)</p>
      </div>
      <div class="chat-upload-actions">
        <label class="button primary" for="chat-file">Faylni tanlash</label>
        <input class="visually-hidden" type="file" id="chat-file" name="archive" accept=".html,.htm,.json,.zip,text/html,application/json,application/zip">
        <button class="button quiet" type="button" id="chat-demo">Namunaviy hisobot</button>
      </div>
      <p class="chat-privacy">Arxiv qurilmangda tahlil qilinadi. Fayl serverga yuborilmaydi.</p>
    </div>
    <details class="chat-export"><summary>Arxivni qanday olaman?</summary>
      <p>Telegram Desktop’da kerakli suhbatni och va <strong>Export chat history</strong> bo‘limidan eksport qil. <code>messages.html</code> yoki <code>result.json</code> faylini tanla. Xabarlar bir nechta HTML faylga bo‘lingan bo‘lsa, eksport papkasini ZIP qilib tanla. Arxiv hajmini kamaytirish uchun surat va audio fayllarni eksportga qo‘shmasang ham bo‘ladi.</p>
    </details>
    <p id="chat-progress" class="chat-progress" role="status"></p>
    <p id="chat-error" class="error" role="alert"></p>
    <label id="chat-choice" class="chat-picker" hidden>Hisobot uchun suhbat <select id="chat-select"></select></label>
    <div id="chat-report"></div>
  </section>`;
}

function bars(values, names, label) {
  const max = Math.max(1, ...values);
  return `<ol class="chat-bars" aria-label="${label}" style="--columns:${values.length}">
    ${values.map((value, i) => `<li class="${value === max ? 'peak' : value ? '' : 'zero'}" title="${names[i]}: ${n(value)} ta xabar">
      <i aria-hidden="true" style="--height:${100 * value / max}%"></i>
      <span class="visually-hidden">${names[i]}: ${n(value)} ta xabar</span>
    </li>`).join('')}
  </ol>`;
}

function peakIndices(values) {
  const peak = Math.max(...values);
  return peak ? values.map((value, index) => value === peak ? index : -1).filter(index => index >= 0) : [];
}

function tone(index) {
  return ['plum', 'rose', 'moss', 'amber', 'blue'][index % 5];
}

function monthChart(monthly, selectedYear) {
  const values = month.map((_, index) => monthly[`${selectedYear}-${String(index + 1).padStart(2, '0')}`] || 0);
  const peak = peakIndices(values);
  return `<p>${n(values.reduce((total, value) => total + value, 0))} ta xabar · Eng faol ${peak.length > 1 ? 'oylar' : 'oy'}: ${peak.map(index => month[index]).join(', ')}</p>
    ${bars(values, month, 'Oylar bo‘yicha xabarlar')}
    <div class="chat-axis month-axis" aria-hidden="true">${month.map(label => `<span>${label.slice(0, 3)}</span>`).join('')}</div>`;
}

function reportMarkup(report, demo, escape) {
  const { messages, words, people, first, last, days, hours, busiest, activeDays } = report;
  const peakDays = peakIndices(days);
  const peakHours = peakIndices(hours);
  const weekday = peakDays[0];
  const hour = peakHours[0];
  const hasTime = first !== null;
  const years = [...new Set(Object.keys(report.monthly).map(key => key.slice(0, 4)))].sort().reverse();
  const firstDate = hasTime ? isoDate(first) : '';
  const lastDate = hasTime ? isoDate(last) : '';
  const visible = people.slice(0, 8);
  const rest = people.slice(8).reduce((sum, item) => ({
    messages: sum.messages + item.messages, words: sum.words + item.words
  }), { messages: 0, words: 0 });
  const shares = rest.messages ? [...visible, { name: 'Boshqa ishtirokchilar', ...rest }] : visible;
  const tiles = [
    ['plum', 'Jami xabar', messages, '✦'], ['rose', 'Jami so‘z', words, '❞'],
    ['moss', 'Faol kunlar', activeDays, '◷']
  ];
  return `<section class="chat-report" aria-labelledby="chat-result-title">
    <div class="chat-report-title">
      <h2 id="chat-result-title" tabindex="-1">${demo ? 'Namunaviy hisobot' : 'Suhbat hisoboti'}</h2>
      <div class="chat-report-actions"><button type="button" class="button soft" id="chat-download">Hisobotni saqlash</button>
      <button type="button" class="button quiet" id="chat-clear">Hisobotni tozalash</button></div>
    </div>
    <dl class="chat-summary">
      ${tiles.map(([color, label, total, icon]) => `<div class="chat-tone-${color}">
        <span aria-hidden="true" class="chat-tile-mark">${icon}</span><dt>${label}</dt><dd>${n(total)}</dd>
      </div>`).join('')}
    </dl>
    <div class="chat-report-grid">
      <section class="chat-card chat-wide chat-balance-card">
        <h3>Kim qancha yozgan?</h3>
        <div class="chat-sharebar" aria-hidden="true">
          ${shares.map((item, i) => `<i class="chat-tone-${tone(i)}" style="--share:${item.messages}"></i>`).join('')}
        </div>
        <ul class="chat-people">${shares.map((item, i) => `<li class="chat-tone-${tone(i)}">
          <span><i aria-hidden="true"></i><bdi>${escape(item.name)}</bdi></span><span>${n(item.messages)} ta xabar (${n(Math.round(100 * item.messages / messages))}%) · ${n(item.words)} ta so‘z</span>
        </li>`).join('')}</ul>
      </section>
      <section class="chat-card chat-date-card chat-tone-amber">
        <span class="chat-card-mark" aria-hidden="true">✧</span>
        <h3>Arxivdagi birinchi xabar</h3>
        <strong class="chat-result">${hasTime ? dateLabel(firstDate) : 'Sana topilmadi'}</strong>
        ${hasTime && firstDate !== lastDate ? `<p>Oxirgi xabar: ${dateLabel(lastDate)}</p>` : ''}
      </section>
      <section class="chat-card chat-date-card chat-tone-rose">
        <span class="chat-card-mark" aria-hidden="true">↗</span>
        <h3>Eng ko‘p xabar yozilgan sana</h3>
        <strong class="chat-result">${busiest ? dateLabel(busiest.date) : 'Sana topilmadi'}</strong>
        ${busiest ? `<p>O‘sha kuni ${n(busiest.total)} ta xabar yozilgan.</p>` : ''}
      </section>
      <section class="chat-card chat-chart-card chat-tone-plum">
        <h3>Haftaning eng faol kuni</h3>
        <strong class="chat-result">${hasTime ? peakDays.map(index => weekdays[index]).join(', ') : 'Sana topilmadi'}</strong>
        ${hasTime ? `<p>${peakDays.length > 1 ? 'Har birida' : 'Shu kuni'} ${n(days[weekday])} ta xabar</p>
          ${bars(days, weekdays, 'Hafta kunlari bo‘yicha xabarlar')}
          <div class="chat-axis" aria-hidden="true">${weekdays.map(day => `<span>${day.slice(0, 3)}</span>`).join('')}</div>` : ''}
      </section>
      <section class="chat-card chat-chart-card chat-tone-moss">
        <h3>Eng faol soat</h3>
        <strong class="chat-result">${hasTime ? `${clock(hour)}–${clock((hour + 1) % 24)}` : 'Vaqt topilmadi'}</strong>
        ${hasTime ? `<p>${n(hours[hour])} ta xabar · Toshkent vaqti${peakHours.length > 1 ? ' · Grafikda teng soatlar ham belgilangan' : ''}</p>
          ${bars(hours, hours.map((_, i) => clock(i)), 'Soatlar bo‘yicha xabarlar')}
          <div class="chat-axis" aria-hidden="true"><span>00:00</span><span>12:00</span><span>23:00</span></div>` : ''}
      </section>
      ${years.length ? `<section class="chat-card chat-wide chat-chart-card chat-tone-rose">
        <div class="chat-words-heading"><h3>Oylar bo‘yicha yozishmalar</h3>
          <label class="chat-picker"><span class="visually-hidden">Hisobot yili</span><select id="chat-year">${years.map(year => `<option value="${year}">${year}-yil</option>`).join('')}</select></label></div>
        <div id="chat-months">${monthChart(report.monthly, years[0])}</div>
      </section>` : ''}
      <section class="chat-card chat-wide chat-words-card">
        <div class="chat-words-heading">
          <h3>Eng ko‘p ishlatilgan so‘zlar</h3>
          <label class="chat-picker"><span class="visually-hidden">Kimning so‘zlari</span>
            <select id="chat-person"><option value="-1">Barchasi</option>
            ${people.map((item, i) => `<option value="${i}">${escape(item.name)}</option>`).join('')}</select>
          </label>
        </div>
        <ol id="chat-words" class="chat-words"></ol>
      </section>
    </div>
    <p class="chat-report-note">Hisobot faqat arxivga kirgan xabarlarni hisoblaydi.</p>
  </section>`;
}

function downloadReport(report) {
  const days = peakIndices(report.days).map(index => weekdays[index]);
  const hours = peakIndices(report.hours).map(index => `${clock(index)}–${clock((index + 1) % 24)}`);
  const lines = ['Suhbatnoma', `${n(report.messages)} ta xabar · ${n(report.words)} ta so‘z · ${n(report.activeDays)} faol kun`];
  if (report.first !== null) lines.push(
    `Birinchi xabar: ${dateLabel(isoDate(report.first))}`,
    `Oxirgi xabar: ${dateLabel(isoDate(report.last))}`,
    `Eng faol sana: ${dateLabel(report.busiest.date)} (${n(report.busiest.total)} ta xabar)`,
    `Haftaning eng faol kunlari: ${days.join(', ')}`,
    `Eng faol soatlar: ${hours.join(', ')} (Toshkent vaqti)`
  );
  lines.push('', 'Ishtirokchilar', ...report.people.map(person => `${person.name}: ${n(person.messages)} ta xabar · ${n(person.words)} ta so‘z`));
  lines.push('', 'Eng ko‘p ishlatilgan so‘zlar', ...report.top.map(([word, total]) => `${word}: ${n(total)} marta`));
  if (report.first !== null) {
    lines.push('', 'Oylar bo‘yicha xabarlar');
    for (const key of Object.keys(report.monthly).sort()) {
      const [year, index] = key.split('-');
      lines.push(`${year}-yil, ${month[Number(index) - 1]}: ${n(report.monthly[key])} ta xabar`);
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  link.download = 'suhbatnoma.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function wordsMarkup(words, escape) {
  if (!words.length) return '<li>Tanlangan xabarlarda so‘z topilmadi.</li>';
  const max = words[0][1];
  return words.map(([word, total]) => `<li style="--word-share:${100 * total / max}%">
    <bdi>${escape(word)}</bdi><strong>${n(total)} <span class="visually-hidden">marta</span></strong>
  </li>`).join('');
}
function example() {
  const lines = ['Salom, bugun qalaysan?', 'Yaxshi. Sen qalaysan?', 'Choy ustida gaplashamizmi?', 'Albatta! Choy ham, suhbat ham yaxshi fikr.', 'Yaxshi, ko‘rishamiz.'];
  const messages = Array.from({ length: 148 }, (_, i) => ({
    type: 'message', from_id: i % 2 ? 'user1' : 'user2', from: i % 2 ? 'Aziza' : 'Kamol',
    date_unixtime: String(Date.UTC(2026, 0, 2 + (i * 7 + i % 9) % 70, 14 + i % 3) / 1000), text: lines[i % lines.length]
  }));
  return summarizeChat({ messages });
}

export function bindChatStats(root, escape) {
  const $ = selector => root.querySelector(selector);
  const input = $('#chat-file');
  const drop = $('#chat-drop');
  const output = $('#chat-report');
  const choose = $('#chat-choice');
  const select = $('#chat-select');
  const progress = $('#chat-progress');
  const error = $('#chat-error');
  let worker;
  let revision = 0;
  let chats;
  let archive;
  let report;
  let disposed = false;

  function clear() {
    revision++;
    worker?.terminate();
    worker = undefined;
    chats = undefined;
    archive = undefined;
    report = undefined;
    input.value = '';
    output.replaceChildren();
    select.replaceChildren();
    choose.hidden = true;
    error.textContent = '';
    progress.textContent = '';
  }

  function show(data, demo = false, focus = true) {
    report = data;
    output.innerHTML = reportMarkup(data, demo, escape);
    $('#chat-words').innerHTML = wordsMarkup(data.top, escape);
    if (focus) $('#chat-result-title').focus({ preventScroll: true });
  }

  function renderChoices(choices) {
    select.innerHTML = choices.map(({ index, label }) => `<option value="${index}">${escape(label)}</option>`).join('');
    choose.hidden = choices.length < 2;
  }

  function local(file, index = 0) {
    const request = ++revision;
    return (async () => {
      if (file) {
        const parsed = await openArchive(file);
        if (request !== revision || disposed) return;
        chats = parsed;
        renderChoices(chatOptions(chats));
        select.value = String(index);
      }
      if (!disposed && request === revision) {
        show(summarizeChat(chats?.[index]), false, Boolean(file));
        progress.textContent = '';
      }
    })().catch(issue => {
      if (!disposed && request === revision) {
        error.textContent = issue.message;
        progress.textContent = '';
      }
    });
  }

  function queue(file, index = 0) {
    const request = ++revision;
    try {
      if (!worker) {
        worker = new Worker(new URL('./chat-archive-worker.mjs?v=10', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }) => {
          if (disposed || data.request !== revision) return;
          progress.textContent = '';
          if (data.error) error.textContent = data.error;
          else {
            if (data.choices) renderChoices(data.choices);
            show(data.report, false, Boolean(data.choices));
          }
        };
      }
      worker.onerror = event => {
        event.preventDefault();
        if (disposed || request !== revision) return;
        worker?.terminate();
        worker = undefined;
        void local(archive, index);
      };
      worker.postMessage({ request, file, index });
    } catch {
      worker?.terminate();
      worker = undefined;
      void local(archive, index);
    }
  }

  function start(file) {
    if (!file) return;
    clear();
    archive = file;
    progress.textContent = 'Xabarlar tahlil qilinmoqda…';
    queue(file);
  }

  input.addEventListener('change', () => start(input.files?.[0]));
  $('#chat-demo').addEventListener('click', () => { clear(); show(example(), true); });
  select.addEventListener('change', () => {
    output.replaceChildren();
    error.textContent = '';
    progress.textContent = 'Xabarlar tahlil qilinmoqda…';
    if (chats) void local(null, +select.value);
    else queue(null, +select.value);
  });
  output.addEventListener('change', event => {
    if (!report) return;
    if (event.target.id === 'chat-person') {
      const top = report.people[+event.target.value]?.top || report.top;
      $('#chat-words').innerHTML = wordsMarkup(top, escape);
    } else if (event.target.id === 'chat-year') {
      $('#chat-months').innerHTML = monthChart(report.monthly, event.target.value);
    }
  });
  output.addEventListener('click', event => {
    if (event.target.id === 'chat-download' && report) downloadReport(report);
    if (event.target.id !== 'chat-clear') return;
    clear();
    input.focus();
  });
  drop.addEventListener('dragover', event => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    drop.classList.add('is-over');
  });
  drop.addEventListener('dragleave', event => {
    if (!drop.contains(event.relatedTarget)) drop.classList.remove('is-over');
  });
  drop.addEventListener('drop', event => {
    event.preventDefault();
    drop.classList.remove('is-over');
    start(event.dataTransfer?.files[0]);
  });
  return () => { disposed = true; clear(); };
}
