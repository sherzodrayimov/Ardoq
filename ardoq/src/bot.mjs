import { setTimeout as wait } from 'node:timers/promises';
import { brand } from '../public/content.mjs';
import { config } from './config.mjs';

if (!config.token || !config.publicUrl) {
  console.error('.env faylida BOT_TOKEN va APP_URL ni to‘ldiring.');
  process.exit(1);
}

class BotError extends Error {
  constructor(method, response) {
    super(`${method}: ${response.description || response.error_code || 'Telegram API xatosi'}`);
    this.code = response.error_code;
    this.retryAfter = response.parameters?.retry_after;
  }
}

async function telegram(method, body = {}, timeout = 12_000) {
  const response = await fetch(`https://api.telegram.org/bot${config.token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout)
  });
  const result = await response.json();
  if (!result.ok) throw new BotError(method, result);
  return result.result;
}

const webApp = { url: config.publicUrl };
const openLabel = `${brand.name}ni ochish`;
const welcome = `Salom, ${brand.name}ga xush kelibsan! 💌\n\nYaqin insoningga rahmat aytmoqchimisan, uni tabriklamoqchimisan yoki yuragingda bir gap bormi? Ko‘nglingdagini maktub qilib, unga yo‘lla.`;

async function register() {
  const bot = await telegram('getMe');
  if (config.botUsername && config.botUsername.toLowerCase() !== bot.username.toLowerCase()) {
    throw new Error(`BOT_USERNAME ushbu tokenning botiga mos emas. Kutilgan qiymat: ${bot.username}`);
  }
  const webhook = await telegram('getWebhookInfo');
  if (webhook.url) throw new Error('Ushbu botda webhook faol. Polling rejimiga o‘tish uchun avval webhook sozlamasini olib tashlang.');
  await telegram('setMyName', { name: brand.name });
  await telegram('setMyDescription', {
    description: `${brand.tagline} ${brand.name}da maktub, tabrik yoki izhor tayyorlab, havolasini o‘sha insonga yuborishing mumkin.`
  });
  await telegram('setMyShortDescription', { short_description: brand.tagline });
  await telegram('setMyCommands', { commands: [
    { command: 'start', description: 'Maktub yozishni boshlash' },
    { command: 'maktub', description: openLabel }
  ] });
  await telegram('setChatMenuButton', { menu_button: { type: 'web_app', text: openLabel, web_app: webApp } });
  console.log(`${brand.name} (@${bot.username}) tayyor. Telegramda /start buyrug‘ini yuboring.`);
  return bot.username;
}

async function reply(update, username) {
  const message = update.message;
  if (message?.chat.type !== 'private' || !message.text) return;
  const command = message.text.trim().split(/\s+/)[0].toLowerCase();
  if (!['/start', '/maktub'].some(name => command === name || command === `${name}@${username.toLowerCase()}`)) return;
  await telegram('sendMessage', {
    chat_id: message.chat.id,
    text: welcome,
    reply_markup: { inline_keyboard: [[{ text: `${openLabel} 💌`, web_app: webApp }]] }
  });
}

async function run() {
  const username = await register();
  let offset = 0;
  let delay = 1000;
  while (true) {
    try {
      const updates = await telegram('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] }, 35_000);
      for (const update of updates) {
        try {
          await reply(update, username);
        } catch (error) {
          if (error.code !== 403 && error.code !== 400) throw error;
          console.warn(error.message);
        }
        offset = update.update_id + 1;
      }
      delay = 1000;
    } catch (error) {
      if ([401, 409].includes(error.code)) throw error;
      console.warn(error.message);
      await wait(Math.max(delay, (error.retryAfter || 0) * 1000));
      delay = Math.min(30_000, delay * 2);
    }
  }
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
