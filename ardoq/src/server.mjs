import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { brand } from '../public/content.mjs';
import { config } from './config.mjs';
import { identify } from './auth.mjs';
import { adminAuthorized, adminPage } from './admin.mjs';
import { openStore } from './store.mjs';
import { clean, InputError, letterData, media } from './validation.mjs';

const store = openStore(config.dataDir);
const ID = '[A-Za-z0-9_-]{24}';
const cid = new RegExp(`^${ID}$`);
const BODY_LIMIT = 15 * 1024 * 1024;
const publicDir = new URL('../public/', import.meta.url);
const files = {
  '/': 'text/html; charset=utf-8',
  '/style.css': 'text/css; charset=utf-8',
  '/app.mjs': 'text/javascript; charset=utf-8',
  '/content.mjs': 'text/javascript; charset=utf-8',
  '/chat-html.mjs': 'text/javascript; charset=utf-8',
  '/vendor/html-parser.mjs': 'text/javascript; charset=utf-8',
  '/vendor/htmlparser2-LICENSE.txt': 'text/plain; charset=utf-8',
  '/chat-stats.mjs': 'text/javascript; charset=utf-8',
  '/chat-archive.mjs': 'text/javascript; charset=utf-8',
  '/chat-archive-worker.mjs': 'text/javascript; charset=utf-8',
  '/vendor/unzip.mjs': 'text/javascript; charset=utf-8',
  '/vendor/fflate-LICENSE.txt': 'text/plain; charset=utf-8',
  '/icon.png': 'image/png',
  '/namuna-esdalik.jpg': 'image/jpeg'
};

const staticFiles = new Map(Object.entries(files).map(([path, type]) => [
  path, { type, body: readFileSync(fileURLToPath(new URL(path === '/' ? 'index.html' : path.slice(1), publicDir))) }
]));

function json(res, body, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new InputError('So‘rov formati mos kelmadi.', 415);
  }
  if (Number(req.headers['content-length']) > BODY_LIMIT) {
    req.resume();
    throw new InputError('Fayllar hajmi katta. Kichikroq fayl tanlang.', 413);
  }
  let bytes = 0;
  const parts = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > BODY_LIMIT) {
      req.resume();
      throw new InputError('Fayllar hajmi katta. Kichikroq fayl tanlang.', 413);
    }
    parts.push(chunk);
  }
  try {
    const object = JSON.parse(Buffer.concat(parts).toString('utf8'));
    if (object && typeof object === 'object' && !Array.isArray(object)) return object;
  } catch {}
  throw new InputError('Ma’lumotni o‘qib bo‘lmadi. Yana urinib ko‘ring.');
}

const limits = new Map();
const windowMs = 60_000;
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of limits) {
    if (now >= bucket.until) limits.delete(key);
  }
}, windowMs).unref();

function limited(key, max) {
  const now = Date.now();
  let bucket = limits.get(key);
  if (!bucket || now >= bucket.until) {
    bucket = { until: now + windowMs, count: 0 };
    limits.set(key, bucket);
  }
  return ++bucket.count > max;
}

function deliverMedia(req, res, file) {
  const total = file.data.byteLength;
  const headers = { 'Content-Type': file.mime, 'Accept-Ranges': 'bytes' };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  let start = 0;
  let end = total - 1;
  if (req.headers.range) {
    if (range?.[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), end);
    } else if (range?.[2]) {
      start = Math.max(0, total - Number(range[2]));
    } else {
      start = total;
    }
    if (start > end || start >= total) {
      res.writeHead(416, { 'Content-Range': `bytes */${total}` });
      return res.end();
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${total}`;
  }
  headers['Content-Length'] = end - start + 1;
  res.writeHead(req.headers.range ? 206 : 200, headers);
  res.end(req.method === 'HEAD' ? undefined : file.data.subarray(start, end + 1));
}

const notFound = () => new InputError('Bu havoladagi maktub topilmadi.', 404);
const route = pattern => new RegExp(`^${pattern}$`);
const letterRoute = route(`/api/letters/(${ID})`);
const inviteRoute = route(`/api/invites/(${ID})`);
const pauseRoute = route(`/api/letters/(${ID})/pause`);
const mediaRoute = route(`/media/(${ID})/(${ID})`);
const pageRoute = route(`/(?:l|i)/${ID}`);

const server = createServer({ requestTimeout: 30_000, maxHeaderSize: 24_000 }, async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'", "script-src 'self' https://telegram.org",
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
    "media-src 'self' blob:", "connect-src 'self'", "object-src 'none'",
    "form-action 'self'", "base-uri 'none'", "frame-ancestors 'self' https://web.telegram.org"
  ].join('; '));

  try {
    const method = req.method;
    const path = new URL(req.url, 'http://localhost').pathname;

    if (method === 'GET' || method === 'HEAD') {
      const asset = staticFiles.get(pageRoute.test(path) ? '/' : path);
      if (asset) {
        res.writeHead(200, { 'Content-Type': asset.type });
        return res.end(method === 'GET' ? asset.body : undefined);
      }
      if (path === '/admin' || path === '/admin/') {
        if (!config.adminKey) throw notFound();
        res.setHeader('X-Frame-Options', 'DENY');
        if (!adminAuthorized(req.headers.authorization, config.adminKey)) {
          if (limited('admin-login', 20)) {
            res.setHeader('Retry-After', '60');
            return json(res, { error: 'Biroz kutib, yana urinib ko‘ring.' }, 429);
          }
          res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Ardoq admin", charset="UTF-8"',
            'Content-Type': 'text/plain; charset=utf-8' });
          return res.end(method === 'HEAD' ? undefined : 'Admin panel uchun kirish talab qilinadi.');
        }
        const page = method === 'HEAD' ? undefined : adminPage(store, config.release);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(page);
      }
      if (path === '/health') return json(res, { ok: true });
      const match = mediaRoute.exec(path);
      if (match) {
        const file = store.readFile(match[1], match[2]);
        if (!file) throw notFound();
        return deliverMedia(req, res, file);
      }
    }

    if (path === '/api/session' && method === 'GET') {
      const owner = identify(req, res, config, true);
      if (!owner) throw new InputError('Telegram seansi eskirgan. Mini App’ni yopib, qayta oching.', 401);
      const bot = config.botUsername && config.publicUrl
        ? `https://t.me/${config.botUsername}${config.miniAppName ? '/' + config.miniAppName : ''}`
        : '';
      return json(res, { bot, origin: config.publicUrl || '', telegram: owner.startsWith('tg:') });
    }

    if (!path.startsWith('/api/')) throw notFound();
    const owner = identify(req, res, config);
    if (!owner) throw new InputError('Seansni yangilash uchun ilovani qayta oching.', 401);

    if (['POST', 'DELETE'].includes(method)) {
      const origin = req.headers.origin;
      const localOrigin = `http://${req.headers.host}`;
      if (req.headers['sec-fetch-site'] === 'cross-site' || (origin && origin !== (config.publicUrl || localOrigin))) {
        throw new InputError('Ilovani o‘z havolasi orqali oching.', 403);
      }
      if (limited(owner, 16)) throw new InputError('Biroz kutib, yana urinib ko‘ring.', 429);
    }

    if (path === '/api/letters' && method === 'GET') return json(res, store.dashboard(owner));

    if (path === '/api/letters' && method === 'POST') {
      const input = await readJson(req);
      const { body, attachments } = letterData(input);
      const parent = input.parent == null || input.parent === '' ? null : clean(input.parent, 24);
      if (parent && (!cid.test(parent) || !store.find(parent))) throw notFound();
      const group = body.mood === 'birthday' && input.group === true;
      const requestKey = clean(input.requestKey, 36);
      if (requestKey && !/^[a-f\d-]{36}$/i.test(requestKey)) throw new InputError('Maktub oynasini qayta oching.');
      return json(res, store.insertLetter(owner, body, attachments, parent, group, requestKey), 201);
    }

    const letterMatch = letterRoute.exec(path);
    if (letterMatch) {
      const id = letterMatch[1];
      if (method === 'DELETE') {
        if (!store.remove(id, owner)) throw notFound();
        return json(res, { ok: true });
      }
      if (method === 'GET') {
        const row = store.find(id);
        if (!row) throw notFound();
        return json(res, store.view(row, owner));
      }
    }

    const pauseMatch = pauseRoute.exec(path);
    if (pauseMatch && method === 'POST') {
      const row = store.find(pauseMatch[1]);
      if (!row || JSON.parse(row.body).mood !== 'apology') throw notFound();
      if (row.owner === owner) throw new InputError('Bu o‘zingizning maktubingiz.');
      store.pause(row, owner);
      return json(res, { ok: true });
    }

    const inviteMatch = inviteRoute.exec(path);
    if (inviteMatch && (method === 'GET' || method === 'POST')) {
      if (method === 'GET') {
        const row = store.findInvite(inviteMatch[1]);
        if (!row) throw notFound();
        return json(res, { recipient: JSON.parse(row.body).recipient });
      }
      const input = await readJson(req);
      const row = store.findInvite(inviteMatch[1]);
      if (!row) throw notFound();
      const body = { sender: clean(input.sender, 70), message: clean(input.message, 900) };
      const attachments = media(input);
      if (!body.sender || !(body.message || attachments.photo || attachments.voice)) {
        throw new InputError('Ismingizni yozing va tilak, surat yoki ovoz qo‘shing.');
      }
      const result = store.insertEntry(row, owner, body, attachments);
      if (result === 'duplicate') throw new InputError('Bu sovg‘aga o‘z tilagingizni yuborgansiz.', 409);
      if (result === 'full') throw new InputError('Bu sovg‘aga 30 ta tilak yig‘ilib bo‘ldi.', 409);
      return json(res, { ok: true }, 201);
    }
    throw notFound();
  } catch (error) {
    if (res.headersSent || res.destroyed) return;
    if (error instanceof InputError) return json(res, { error: error.message }, error.status);
    console.error(error);
    json(res, { error: 'Maktubni hozir saqlab bo‘lmadi. Yana urinib ko‘ring.' }, 500);
  }
});

server.listen(config.port, config.host, () => {
  console.log(`${brand.name} → ${config.publicUrl || `http://localhost:${config.port}`}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => store.close()));
}
