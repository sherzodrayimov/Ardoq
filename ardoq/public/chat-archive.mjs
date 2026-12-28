const maxBytes = 25 * 1024 * 1024;
const timeZone = 5 * 60 * 60 * 1000;
const wordPattern = /[\p{L}][\p{L}\p{M}]*(?:['\u02bb\u02bc\u2018\u2019\x60][\p{L}\p{M}]+)*/gu;
const compareWord = new Intl.Collator('uz-Latn').compare;
const regular = item => item?.type === 'message';
const usable = chat => Array.isArray(chat?.messages) && chat.messages.some(regular);

export async function openArchive(file) {
  if (!file?.size || file.size > maxBytes) throw new Error('25 MB gacha bo‘lgan HTML, JSON yoki ZIP faylini tanla.');
  let bytes = new Uint8Array(await file.arrayBuffer());
  const decode = value => new TextDecoder('utf-8', { fatal: true }).decode(value);
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    const { unzipSync } = await import('./vendor/unzip.mjs');
    let total = 0;
    const error = 'ZIP ichidan messages.html yoki result.json topilmadi. Eksport papkasini to‘liq ZIP qilib tanla.';
    let files;
    try {
      files = unzipSync(bytes, { filter(info) {
        if (!/(^|\/)(result\.json|messages\d*\.html)$/i.test(info.name)) return false;
        total += info.originalSize;
        if (total > maxBytes || !info.originalSize) throw new Error(error);
        return true;
      } });
    } catch { throw new Error('ZIP ochilmadi yoki ichidagi matnlar 25 MB dan katta.'); }
    const json = Object.keys(files).filter(name => /(^|\/)result\.json$/i.test(name));
    if (json.length > 1) throw new Error('Bir vaqtda bitta eksportni tanla.');
    if (json.length) bytes = files[json[0]];
    else {
      const pages = Object.keys(files).sort((a,b) => a.localeCompare(b, 'en', { numeric:true }));
      if (!pages.length) throw new Error(error);
      const { readHtmlChat } = await import('./chat-html.mjs');
      const groups = new Map();
      for (const page of pages) {
        const directory = page.slice(0, page.lastIndexOf('/') + 1);
        groups.set(directory, (groups.get(directory) || '') + decode(files[page]));
      }
      return [...groups.values()].map(readHtmlChat);
    }
  }
  const source = decode(bytes).replace(/^\uFEFF/, '').trim();
  if (source.startsWith('<')) {
    const { readHtmlChat } = await import('./chat-html.mjs');
    return [readHtmlChat(source)];
  }
  let data;
  try { data = JSON.parse(source); }
  catch { throw new Error('Bu fayl o‘qilmadi. messages.html, result.json yoki eksport ZIP’ini tanla.'); }
  const chats = Array.isArray(data?.chats?.list) ? data.chats.list.filter(usable) : usable(data) ? [data] : [];
  if (!chats.length) throw new Error('Arxivda tahlil qilish mumkin bo‘lgan xabarlar topilmadi.');
  return chats;
}

export function chatOptions(chats) {
  return chats.map((chat, index) => ({
    index,
    label: typeof chat.name === 'string' && chat.name.trim() ? chat.name.trim().slice(0, 90) : `Suhbat ${index + 1}`
  }));
}

function messageTime(message) {
  const unix = message.date_unixtime;
  let stamp;
  if ((typeof unix === 'string' && /^-?\d+$/.test(unix)) || Number.isSafeInteger(unix)) {
    stamp = Number(unix) * 1000;
  }
  if (!Number.isFinite(stamp) || !Number.isFinite(new Date(stamp).valueOf())) {
    if (typeof message.date !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(message.date)) return null;
    const value = message.date;
    stamp = Date.parse(/[zZ]$|[+-]\d\d:\d\d$/.test(value) ? value : value + '+05:00');
  }
  return Number.isFinite(stamp) ? stamp : null;
}

function messageText(message) {
  const raw = message.text ?? message.text_entities;
  if (typeof raw === 'string') return raw;
  return Array.isArray(raw) ? raw.map(part => typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : '').join('') : '';
}

function addWord(counts, word) {
  counts.set(word, (counts.get(word) || 0) + 1);
}

function topWords(counts) {
  return [...counts].sort(([a, x], [b, y]) => y - x || compareWord(a, b)).slice(0, 12);
}

export function summarizeChat(chat) {
  if (!usable(chat)) throw new Error('Bu suhbatda xabar topilmadi.');
  const wordCounts = new Map();
  const people = new Map();
  const daily = new Map();
  const monthly = new Map();
  const days = Array(7).fill(0);
  const hours = Array(24).fill(0);
  let messages = 0;
  let words = 0;
  let first = null;
  let last = null;

  for (const item of chat.messages) {
    if (!regular(item)) continue;
    messages++;
    const name = typeof item.from === 'string' ? item.from.trim().slice(0, 90) : '';
    const id = typeof item.from_id === 'string' ? `id:${item.from_id}` : `name:${name}`;
    let person = people.get(id);
    if (!person) {
      person = { name: name || 'Noma’lum jo‘natuvchi', messages: 0, words: 0, counts: new Map() };
      people.set(id, person);
    } else if (name) {
      person.name = name;
    }
    person.messages++;
    const body = messageText(item).normalize('NFC').toLowerCase()
      .replace(/(?:https?:\/\/|www\.)[^\s]+/giu, ' ');
    for (const match of body.matchAll(wordPattern)) {
      const word = match[0].replace(/[\u02bb\u02bc\u2018\u2019\x60]/g, "'");
      addWord(wordCounts, word);
      addWord(person.counts, word);
      person.words++;
      words++;
    }

    const stamp = messageTime(item);
    if (stamp === null) continue;
    const local = new Date(stamp + timeZone);
    if (!(local.getUTCFullYear() >= 1 && local.getUTCFullYear() <= 9999)) continue;
    if (first === null || stamp < first) first = stamp;
    if (last === null || stamp > last) last = stamp;
    const date = local.toISOString().slice(0, 10);
    const month = date.slice(0, 7);
    days[(local.getUTCDay() + 6) % 7]++;
    hours[local.getUTCHours()]++;
    daily.set(date, (daily.get(date) || 0) + 1);
    monthly.set(month, (monthly.get(month) || 0) + 1);
  }
  let busiest = null;
  for (const [date, total] of daily) {
    if (!busiest || total > busiest.total || (total === busiest.total && date < busiest.date)) busiest = { date, total };
  }
  return {
    messages, words, first, last, days, hours, busiest, activeDays: daily.size,
    monthly: Object.fromEntries(monthly),
    top: topWords(wordCounts),
    people: [...people.values()].sort((a, b) => b.messages - a.messages || compareWord(a.name, b.name)).map(
      ({ name, messages, words, counts }) => ({ name, messages, words, top: topWords(counts) })
    )
  };
}
