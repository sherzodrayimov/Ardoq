import { timingSafeEqual } from 'node:crypto';
import { moods } from '../public/content.mjs';

const startedAt = new Date();
const oneDay = 86_400_000;
const tashkent = 5 * 3_600_000;
const number = new Intl.NumberFormat('uz');
const shortDate = new Intl.DateTimeFormat('uz', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const time = new Intl.DateTimeFormat('uz', { timeZone: 'Asia/Tashkent', dateStyle: 'medium', timeStyle: 'short' });
const html = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function adminAuthorized(header, key) {
  const encoded = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header || '')?.[1];
  if (!encoded || encoded.length > 100) return false;
  const supplied = Buffer.from(encoded, 'base64');
  const expected = Buffer.from(`admin:${key}`);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function adminPage(store, release) {
  // Shift to Tashkent before taking the day boundary. SQL uses the same offset.
  const now = Date.now();
  const localMidnight = Math.floor((now + tashkent) / oneDay) * oneDay;
  const firstDay = localMidnight - 29 * oneDay;
  const stats = store.statistics(firstDay - tashkent);
  const counts = new Map(stats.recent.map(({ day, total }) => [day, total]));
  const recent = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(firstDay + index * oneDay);
    return { label: shortDate.format(date), total: counts.get(date.toISOString().slice(0, 10)) || 0 };
  });
  const week = recent.slice(-7).reduce((sum, day) => sum + day.total, 0);
  const topDay = Math.max(1, ...recent.map(day => day.total));
  const topics = new Map(stats.moods.map(({ mood, total }) => [mood, total]));
  const cards = [
    ['Saqlangan maktublar', stats.letters], ['So‘nggi 7 kun', week],
    ['Maktub yozganlar', stats.authors], ['Jamoaviy tilaklar', stats.wishes]
  ];

  return `<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f8f5f0">
<title>Ardoq · Admin panel</title>
<link rel="stylesheet" href="/style.css?v=4">
</head>
<body>
<div class="shell admin-shell">
  <header class="masthead">
    <a class="brand" href="/" aria-label="Ardoq, bosh sahifa"><span class="brand-seal" aria-hidden="true">♡</span>Ardoq</a>
    <a class="library-link" href="/admin">Yangilash</a>
  </header>
  <main class="admin-main">
    <header class="admin-heading">
      <h1>Admin panel</h1>
      <p>Ardoq serverida hozir saqlanayotgan maktublar statistikasi.</p>
    </header>
    <dl class="admin-cards">${cards.map(([label, total]) => `<div><dt>${label}</dt><dd>${number.format(total)}</dd></div>`).join('')}</dl>
    <div class="admin-details">
      <section class="admin-panel">
        <h2>So‘nggi 30 kun</h2>
        <p>${html(recent[0].label)} – ${html(recent.at(-1).label)} · Toshkent vaqti</p>
        <ol class="admin-chart" aria-label="Har kuni yozilgan maktublar">
          ${recent.map(day => `<li title="${html(day.label)}: ${day.total}"><span class="admin-bar" style="--size:${day.total / topDay * 100}%" aria-hidden="true"></span><span class="visually-hidden">${html(day.label)}: ${day.total}</span></li>`).join('')}
        </ol>
        <details>
          <summary>Kunlik sonlarni ko‘rish</summary>
          <dl class="admin-days">${recent.slice().reverse().map(day => `<div><dt>${html(day.label)}</dt><dd>${number.format(day.total)}</dd></div>`).join('')}</dl>
        </details>
      </section>
      <section class="admin-panel">
        <h2>Mavzular</h2>
        <dl class="admin-topics">
          ${Object.entries(moods).sort(([a], [b]) => (topics.get(b) || 0) - (topics.get(a) || 0)).map(([id, mood]) => `<div><dt>${html(mood.name)}</dt><dd>${number.format(topics.get(id) || 0)}</dd></div>`).join('')}
        </dl>
      </section>
    </div>
    <section class="admin-panel admin-release">
      <h2>Server holati</h2>
      <dl class="admin-topics">
        <div><dt>Ilova versiyasi</dt><dd>${html(release || 'Ko‘rsatilmagan')}</dd></div>
        <div><dt>Server ishga tushgan vaqt</dt><dd>${html(time.format(startedAt))}</dd></div>
        <div><dt>Statistika hisoblangan vaqt</dt><dd>${html(time.format(now))}</dd></div>
      </dl>
    </section>
  </main>
</div>
</body>
</html>`;
}
