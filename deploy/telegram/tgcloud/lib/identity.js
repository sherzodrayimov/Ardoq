import { api, cache, EndpointError } from 'sdk';
import { ownerId } from './settings.js';

export function visitor(ctx) {
  const id = ctx?.initData?.user?.id;
  if (!Number.isSafeInteger(id) || id <= 0) throw new EndpointError('Ilovani Telegram ichida oching.');
  return String(id);
}

export function isOwner(id) {
  return Boolean(ownerId && id === ownerId);
}

export async function appLink() {
  let username = await cache.get('ardoq-bot-username').catch(() => null);
  if (!username) {
    username = (await api.getMe())?.username;
    if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username || '')) throw new Error('Bot username unavailable.');
    await cache.set('ardoq-bot-username', username, { ttl: 3600 }).catch(() => {});
  }
  return `https://t.me/${username}`;
}
