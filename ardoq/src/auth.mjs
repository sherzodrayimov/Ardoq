import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const randomId = () => randomBytes(18).toString('base64url');
const browserId = /^[\w-]{43}$/;

export function verifyTelegram(data, token) {
  if (!token || typeof data !== 'string' || data.length > 12000) return null;
  const params = new URLSearchParams(data);
  const hash = params.get('hash');
  if (!/^[a-f0-9]{64}$/i.test(hash ?? '') || new Set(params.keys()).size !== [...params].length) return null;
  params.delete('hash');
  params.sort();
  const check = [...params].map(([key, value]) => `${key}=${value}`).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(token).digest();
  const expected = createHmac('sha256', secret).update(check).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, 'hex'))) return null;
  const age = Date.now() / 1000 - Number(params.get('auth_date'));
  if (!Number.isFinite(age) || age < -60 || age > 86400) return null;

  try {
    const user = JSON.parse(params.get('user'));
    if (Number.isSafeInteger(user?.id) && user.id > 0) return `tg:${user.id}`;
  } catch {}
  return null;
}

export function identify(req, res, config, bootstrap = false) {
  const initData = req.headers['x-telegram-init-data'];
  if (initData && config.token) return verifyTelegram(initData, config.token);

  const cookie = (req.headers.cookie || '').split(';').map(part => part.trim())
    .find(part => part.startsWith('ayt_session='))?.slice('ayt_session='.length);
  if (browserId.test(cookie || '')) return `web:${cookie}`;
  if (!bootstrap) return null;
  const id = randomBytes(32).toString('base64url');
  const secure = config.publicUrl ? '; Secure' : '';
  res.setHeader('Set-Cookie', `ayt_session=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`);
  return `web:${id}`;
}
