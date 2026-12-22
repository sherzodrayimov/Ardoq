import { db } from 'sdk';
import { isOwner, visitor } from '../lib/identity.js';
import { fail } from '../lib/text.js';

const day = 86_400_000;
const tashkent = 18_000_000;

export default async function statistics(input, ctx) {
  if (!isOwner(visitor(ctx))) fail('Bu sahifa faqat Ardoq egasi uchun.');
  const now = Date.now();
  const localMidnight = Math.floor((now + tashkent) / day) * day;
  const first = localMidnight - 29 * day;
  const totals = await db.get(`
    SELECT count(*) AS letters, count(DISTINCT owner) AS authors,
      count(CASE WHEN parent IS NOT NULL THEN 1 END) AS replies,
      (SELECT count(*) FROM ardoq_entries e JOIN ardoq_letters l ON l.id = e.letter) AS wishes
    FROM ardoq_letters`);
  const chart = await db.all(`
    SELECT date(created / 1000, 'unixepoch', '+5 hours') AS date, count(*) AS total
    FROM ardoq_letters WHERE created >= :first GROUP BY date`, { ':first': first - tashkent });
  const topics = await db.all('SELECT mood, count(*) AS total FROM ardoq_letters GROUP BY mood ORDER BY total DESC, mood');
  const byDate = new Map(chart.map(row => [row.date, row.total]));
  const days = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(first + day * index).toISOString().slice(0, 10);
    return { date, total: byDate.get(date) || 0 };
  });
  return { totals, days, topics, now };
}
