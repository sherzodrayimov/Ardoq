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
      if (url.pathname.startsWith('/api/')) return json({ error: 'Bunday sahifa topilmadi.' }, 404);
      const letterPage = url.pathname.match(/^\/x\/([a-f0-9]{32})$/);
      if (letterPage) {
        return Response.redirect(`${url.origin}/#x/${letterPage[1]}`, 302);
      }
      return env.ASSETS.fetch(request);
    }
    if (!env.LETTERS) return json({ error: 'Hozircha maktub xizmati ishlamayapti. Birozdan keyin urinib ko‘r.' }, 503);
    const id = match[1];
    try {
      if (request.method === 'PUT') {
        if (request.headers.get('Origin') !== url.origin) return json({ error: 'Maktubni saqlab bo‘lmadi. Saytni qaytadan ochib ko‘r.' }, 403);
        if (env.SAVE_LIMIT) {
          const key = request.headers.get('CF-Connecting-IP') || 'unknown';
          const { success } = await env.SAVE_LIMIT.limit({ key });
          if (!success) {
            console.warn('save rate limited');
            return Response.json({ error: 'Juda ko‘p urinish. Bir daqiqadan keyin yana urinib ko‘r.' },
              { status: 429, headers: { ...headers, 'Retry-After': '60' } });
          }
        }
        if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({ error: 'Maktubni saqlab bo‘lmadi. Sahifani yangilab ko‘r.' }, 415);
        if (Number(request.headers.get('Content-Length')) > 32000) return json({ error: 'Maktub juda uzun. Biroz qisqartirib ko‘r.' }, 413);
        const reader = request.body?.getReader();
        if (!reader) return json({ error: 'Avval maktubingni yoz.' }, 400);
        let size = 0;
        const chunks = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 32000) { await reader.cancel(); return json({ error: 'Maktub juda uzun. Biroz qisqartirib ko‘r.' }, 413); }
          chunks.push(value);
        }
        let letter;
        try { letter = validate(JSON.parse(await new Blob(chunks).text())); }
        catch { return json({ error: 'Yozganlaringni tekshirib, yana urinib ko‘r.' }, 400); }
        const body = JSON.stringify(letter);
        await env.LETTERS.prepare('INSERT OR IGNORE INTO shared_letters (id, body, created) VALUES (?, ?, ?)')
          .bind(id, body, Date.now()).run();
        const row = await env.LETTERS.prepare('SELECT body FROM shared_letters WHERE id = ?').bind(id).first();
        if (row?.body !== body) return json({ error: 'Bu havolada boshqa maktub bor. Yangi maktub yarat.' }, 409);
        return json({ id, url: `${url.origin}/x/${id}` });
      }
      if (request.method === 'GET') {
        const row = await env.LETTERS.prepare('SELECT body FROM shared_letters WHERE id = ?').bind(id).first();
        return row ? json(JSON.parse(row.body)) : json({ error: 'Maktub topilmadi. Havolani tekshir.' }, 404);
      }
      return json({ error: 'Bu amalni bajarib bo‘lmaydi.' }, 405);
    } catch (error) {
      console.error('shared-letters failed', request.method, error?.message);
      return json({ error: 'Maktub xizmatiga ulanib bo‘lmadi. Bir ozdan keyin yana urinib ko‘r.' }, 503);
    }
  }
};
