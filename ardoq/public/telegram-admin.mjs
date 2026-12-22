const number = new Intl.NumberFormat('uz');
const months = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'];
const moment = new Intl.DateTimeFormat('uz', { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' });
const format = total => number.format(Number(total) || 0);

export function adminMarkup(data, range, moods, escape) {
  const days = data.days.slice(-range);
  const today = data.days.at(-1).total;
  const maxDay = Math.max(1, ...days.map(day => day.total));
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const active = days.filter(day => day.total).length;
  const title = day => {
    const date = new Date(day.date + 'T00:00:00Z');
    return escape(`${date.getUTCDate()}-${months[date.getUTCMonth()]}`);
  };
  const labels = [
    ['Saqlangan maktub', data.totals.letters], ['Maktub yozganlar', data.totals.authors],
    ['Javob maktublari', data.totals.replies], ['Jamoaviy tilaklar', data.totals.wishes]
  ];
  const topics = data.topics.filter(topic => Object.hasOwn(moods, topic.mood));
  return `<section class="interior admin-diary">
    <div class="interior-top">
      <button type="button" class="button quiet" data-act="home">← Bosh sahifa</button>
      <button type="button" class="button quiet" data-act="admin-refresh">Yangilash</button>
    </div>
    <header class="diary-cover">
      <p class="diary-access">Faqat senga ko‘rinadi</p>
      <h1>Ardoq kundaligi</h1>
      <p>Bugun saqlangan <strong>${format(today)}</strong> ta maktub</p>
    </header>
    <dl class="diary-totals">${labels.map(([label, value]) => `<div><dt>${label}</dt><dd>${format(value)}</dd></div>`).join('')}</dl>
    <section class="diary-page">
      <div class="diary-heading">
        <div><h2>Maktublar oqimi</h2><p>${title(days[0])} – ${title(days.at(-1))} · Toshkent vaqti</p></div>
        <div class="diary-toggle" role="group" aria-label="Davr">${[7, 30].map(n =>
          `<button type="button" data-act="admin-range" data-index="${n}" aria-pressed="${n === range}">${n} kun</button>`).join('')}</div>
      </div>
      <div class="diary-chart" style="--columns:${range}" aria-hidden="true">
        ${days.map(day => `<span title="${title(day)}: ${format(day.total)}"><i style="--bar:${day.total / maxDay * 100}%"></i></span>`).join('')}
      </div>
      <p class="diary-summary"><strong>${format(total)} ta maktub</strong><span>${format(active)} faol kun</span></p>
      <details><summary>Kunlik sonlarni ko‘rish</summary>
        <dl class="admin-days">${days.slice().reverse().map(day => `<div><dt>${title(day)}</dt><dd>${format(day.total)}</dd></div>`).join('')}</dl>
      </details>
    </section>
    <section class="diary-page">
      <h2>Qaysi mavzu ko‘proq tanlandi?</h2>
      ${topics.length ? `<ol class="diary-topics">${topics.map(({ mood, total }) => `<li>
        <span>${escape(moods[mood].name)}</span><strong>${format(total)}</strong>
        <span class="diary-topic-bar color-${moods[mood].color}" aria-hidden="true"><i style="--bar:${total / topics[0].total * 100}%"></i></span>
      </li>`).join('')}</ol>` : '<p>Hali mavzular bo‘yicha ma’lumot yo‘q.</p>'}
    </section>
    <p class="caption">Hisoblangan vaqt: ${escape(moment.format(data.now))}. O‘chirilgan maktublar hisobdan chiqadi.</p>
  </section>`;
}
