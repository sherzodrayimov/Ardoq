import { moods, themes } from '../../ardoq/public/content.mjs';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

function json(body, status = 200) {
  return Response.json(body, { status, headers });
}

function validate(value) {
  if (!value || !Object.hasOwn(moods, value.mood) || !Object.hasOwn(themes, value.theme) ||
      typeof value.recipient !== 'string' || !value.recipient.trim() || value.recipient.length > 70 ||
      typeof value.sender !== 'string' || value.sender.length > 70 || !Array.isArray(value.answers) ||
      value.answers.length !== moods[value.mood].prompts.length ||
      value.answers.some(text => typeof text !== 'string' || text.length > 1600) ||
      !value.answers.some(text => text.trim()) || typeof value.music !== 'string' || value.music.length > 500) {
    throw new Error('Maktub maydonlarini tekshirib, yana urinib ko‘r.');
  }
  if (value.music) {
    const url = new URL(value.music);
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Qo‘shiq uchun HTTPS havola kirit.');
  }
  return {
    mood: value.mood, theme: value.theme, recipient: value.recipient.trim(), sender: value.sender.trim(),
    answers: value.answers.map(text => text.trim()), music: value.music
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/api\/shared-letters\/([a-f0-9]{32})$/);
    if (!match) {
      if (url.pathname.startsWith('/api/')) return json({ error: 'Manzil topilmadi.' }, 404);
      const letterPage = url.pathname.match(/^\/x\/([a-f0-9]{32})$/);
      if (letterPage) {
        return Response.redirect(`${url.origin}/#x/${letterPage[1]}`, 302);
      }
      return env.ASSETS.fetch(request);
    }
    if (!env.LETTERS) return json({ error: 'Maktub saqlash bazasi hali ulanmagan.' }, 503);
    const id = match[1];
    try {
      if (request.method === 'PUT') {
        if (request.headers.get('Origin') !== url.origin) return json({ error: 'Bu manzildan saqlash mumkin emas.' }, 403);
        if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({ error: 'JSON matn yubor.' }, 415);
        if (Number(request.headers.get('Content-Length')) > 32000) return json({ error: 'Maktub hajmi juda katta.' }, 413);
        const reader = request.body?.getReader();
        if (!reader) return json({ error: 'Maktub matni kerak.' }, 400);
        let size = 0;
        const chunks = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 32000) { await reader.cancel(); return json({ error: 'Maktub hajmi juda katta.' }, 413); }
          chunks.push(value);
        }
        let letter;
        try { letter = validate(JSON.parse(await new Blob(chunks).text())); }
        catch { return json({ error: 'Maktub matni va maydonlarini tekshir.' }, 400); }
        const body = JSON.stringify(letter);
        await env.LETTERS.prepare('INSERT OR IGNORE INTO shared_letters (id, body, created) VALUES (?, ?, ?)')
          .bind(id, body, Date.now()).run();
        const row = await env.LETTERS.prepare('SELECT body FROM shared_letters WHERE id = ?').bind(id).first();
        if (row?.body !== body) return json({ error: 'Bu havola boshqa maktub uchun band. Yangi maktub yarat.' }, 409);
        return json({ id, url: `${url.origin}/x/${id}` });
      }
      if (request.method === 'GET') {
        const row = await env.LETTERS.prepare('SELECT body FROM shared_letters WHERE id = ?').bind(id).first();
        return row ? json(JSON.parse(row.body)) : json({ error: 'Maktub topilmadi. Havolani tekshir.' }, 404);
      }
      return json({ error: 'Bu amal qo‘llanmaydi.' }, 405);
    } catch {
      return json({ error: 'Maktub xizmatiga ulanib bo‘lmadi. Bir ozdan keyin yana urinib ko‘r.' }, 503);
    }
  }
};
