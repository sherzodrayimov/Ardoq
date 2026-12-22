import { chatOptions, openArchive, summarizeChat } from './chat-archive.mjs';

const weekdays = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
const month = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const count = new Intl.NumberFormat('uz-Latn-UZ');
const n = value => count.format(value);
const clock = hour => `${String(hour).padStart(2, '0')}:00`;
const isoDate = stamp => new Date(stamp + 18_000_000).toISOString().slice(0, 10);
const dateLabel = iso => {
  const [year, m, day] = iso.split('-').map(Number);
  return `${day}-${month[m - 1]}, ${year}`;
};

export function chatStatsMarkup() {
  return `<section class="interior chat-stats">
    <div class="interior-top"><button class="button quiet" type="button" data-act="home">← Bosh sahifa</button></div>
    <header class="chat-cover">
      <div>
        <h1>Suhbat izlari</h1>
        <p>Ilk «salom»dan eng sergap kunlargacha. Yozishmalaringdagi raqamlarni bir joyda ko‘r.</p>
      </div>
      <div class="chat-decoration" aria-hidden="true"><i></i><i></i><i></i></div>
    </header>
    <div class="chat-upload" id="chat-drop">
      <label class="button primary" for="chat-file">Arxivni tanlash</label>
      <input class="visually-hidden" type="file" id="chat-file" name="archive" accept=".json,.zip,application/json,application/zip">
      <button class="button quiet" type="button" id="chat-demo">Namunaviy hisobot</button>
      <p><code>result.json</code> yoki ichida shu fayl bor ZIP · 25 MB gacha</p>
      <p class="chat-privacy">Fayl qurilmangda tahlil qilinadi. Serverga yuborilmaydi.</p>
    </div>
    <details class="chat-export"><summary>Arxivni qayerdan olaman?</summary>
      <p>Telegram Desktop’da suhbatni och. <strong>⋯ → Export chat history</strong> bo‘limida formatni <strong>JSON</strong> qil, surat va audio bandlarini olib tashla va eksport qil. Hosil bo‘lgan <code>result.json</code> faylini shu yerda tanla.</p>
    </details>
    <p id="chat-progress" class="chat-progress" role="status"></p>
    <p id="chat-error" class="error" role="alert"></p>
    <label id="chat-choice" class="chat-picker" hidden>Suhbat <select id="chat-select"></select></label>
    <div id="chat-report"></div>
  </section>`;
}

function bars(values, names, peak) {
  const max = Math.max(1, ...values);
  return `<ol class="chat-bars" style="--columns:${values.length}">
    ${values.map((value, i) => `<li class="${i === peak ? 'peak' : ''}" title="${names[i]}: ${n(value)}">
      <i aria-hidden="true" style="--height:${100 * value / max}%"></i>
      <span class="visually-hidden">${names[i]}: ${n(value)} xabar</span>
    </li>`).join('')}
  </ol>`;
}

function reportMarkup(report, demo, escape) {
  const { messages, words, people, first, last, days, hours, busiest, activeDays } = report;
  const weekday = days.indexOf(Math.max(...days));
  const hour = hours.indexOf(Math.max(...hours));
  const hasTime = first !== null;
  const firstDate = hasTime ? isoDate(first) : '';
  const lastDate = hasTime ? isoDate(last) : '';
  const label = item => `<bdi>${escape(item.name)}</bdi>`;
  const visible = people.slice(0, 8);
  const others = people.slice(8);
  const rest = others.reduce((sum, item) => sum + item.messages, 0);
  return `<section class="chat-report" aria-labelledby="chat-result-title">
    <div class="chat-report-title">
      <h2 id="chat-result-title" tabindex="-1">${demo ? 'Namunaviy hisobot' : 'Suhbat hisoboti'}</h2>
      <button type="button" class="button quiet" id="chat-clear">Natijani tozalash</button>
    </div>
    <div class="chat-summary">
      <div><span>Jami xabar</span><strong>${n(messages)}</strong></div>
      <div><span>Jami so‘z</span><strong>${n(words)}</strong></div>
      <div><span>Xabar yozilgan kun</span><strong>${n(activeDays)}</strong></div>
    </div>
    <div class="chat-report-grid">
      <section class="chat-card chat-wide">
        <h3>Kim qancha yozgan?</h3>
        <div class="chat-sharebar" aria-hidden="true">
          ${visible.map(item => `<i style="--share:${item.messages}"></i>`).join('')}
          ${rest ? `<i style="--share:${rest}"></i>` : ''}
        </div>
        <ul class="chat-people">${visible.map(item => `<li>
          <span>${label(item)}</span><span>${n(item.messages)} xabar · ${n(item.words)} so‘z</span>
        </li>`).join('')}${rest ? `<li><span>Qolganlar</span><span>${n(rest)} xabar</span></li>` : ''}</ul>
      </section>
      <section class="chat-card">
        <h3>Ilk xabar</h3>
        <strong class="chat-result">${hasTime ? dateLabel(firstDate) : 'Sana topilmadi'}</strong>
        ${hasTime && firstDate !== lastDate ? `<p>Arxivdagi oxirgi xabar: ${dateLabel(lastDate)}</p>` : ''}
        <p>Hisob fayl ichidagi xabarlardan olindi.</p>
      </section>
      <section class="chat-card">
        <h3>Eng sergap sana</h3>
        <strong class="chat-result">${busiest ? dateLabel(busiest.date) : 'Sana topilmadi'}</strong>
        ${busiest ? `<p>O‘sha kuni ${n(busiest.total)} ta xabar yozilgan.</p>` : ''}
      </section>
      <section class="chat-card">
        <h3>Haftaning eng faol kuni</h3>
        <strong class="chat-result">${hasTime ? weekdays[weekday] : 'Sana topilmadi'}</strong>
        ${hasTime ? `${bars(days, weekdays, weekday)}<div class="chat-axis">${weekdays.map(day => `<span>${day.slice(0, 3)}</span>`).join('')}</div>` : ''}
      </section>
      <section class="chat-card">
        <h3>Eng faol soat</h3>
        <strong class="chat-result">${hasTime ? `${clock(hour)}–${clock((hour + 1) % 24)}` : 'Vaqt topilmadi'}</strong>
        ${hasTime ? `${bars(hours, hours.map((_, i) => clock(i)), hour)}<div class="chat-axis"><span>00:00</span><span>12:00</span><span>23:00</span></div><p>Toshkent vaqti (UTC+5)</p>` : ''}
      </section>
      <section class="chat-card chat-wide">
        <div class="chat-words-heading">
          <h3>Eng ko‘p ishlatilgan so‘zlar</h3>
          <label class="chat-picker"><span class="visually-hidden">Kimning so‘zlari</span>
            <select id="chat-person"><option value="-1">Hamma</option>
            ${people.map((item,i) => `<option value="${i}">${escape(item.name)}</option>`).join('')}</select>
          </label>
        </div>
        <ol id="chat-words" class="chat-words"></ol>
      </section>
    </div>
  </section>`;
}

function wordsMarkup(words, escape) {
  return words.length ? words.map(([word, total]) => `<li><bdi>${escape(word)}</bdi><strong>${n(total)}</strong></li>`).join('')
    : '<li>Bu tanlovda matnli so‘z topilmadi.</li>';
}

function example() {
  const lines = ['Salom, bugun qalaysan?', 'Yaxshi, sendachi?', 'Choy ustida gaplashamizmi?', 'Albatta, choy va suhbat yaxshi fikr!', 'Yaxshi, ko‘rishamiz.'];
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
    if (focus) $('#chat-result-title').focus();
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
        worker = new Worker(new URL('./chat-archive-worker.mjs', import.meta.url), { type: 'module' });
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
    progress.textContent = 'Suhbat hisoblanmoqda…';
    queue(file);
  }

  input.addEventListener('change', () => start(input.files?.[0]));
  $('#chat-demo').addEventListener('click', () => { clear(); show(example(), true); });
  select.addEventListener('change', () => {
    output.replaceChildren();
    error.textContent = '';
    progress.textContent = 'Suhbat hisoblanmoqda…';
    if (chats) void local(null, +select.value);
    else queue(null, +select.value);
  });
  output.addEventListener('change', event => {
    if (event.target.id !== 'chat-person' || !report) return;
    const top = report.people[+event.target.value]?.top || report.top;
    $('#chat-words').innerHTML = wordsMarkup(top, escape);
  });
  output.addEventListener('click', event => {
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
