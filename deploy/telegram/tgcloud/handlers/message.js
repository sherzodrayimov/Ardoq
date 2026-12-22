import { api } from 'sdk';
import { appLink, isOwner } from '../lib/identity.js';

export default async function handleMessage(message) {
  if (message.chat?.type !== 'private' || !message.from?.id) return;
  const command = message.text?.split(/[@\s]/, 1)[0];
  const chat_id = message.chat.id;
  if (command === '/kimman') {
    await api.sendMessage({ chat_id, text: `Telegram ID: ${message.from.id}` });
    return;
  }
  const admin = command === '/admin' && isOwner(String(message.from.id));
  if (!admin && !['/start', '/maktub'].includes(command)) return;
  const bot = await appLink();
  const text = admin ? 'Ardoq ichidagi shaxsiy statistikang.' : 'Salom! Qadrli insoningga yurakdan bir maktub yoz.';
  await api.sendMessage({
    chat_id, text,
    reply_markup: { inline_keyboard: [[{
      text: admin ? 'Ardoq kundaligini ochish' : 'Ardoqni ochish',
      url: `${bot}?startapp${admin ? '=kundalik' : ''}`
    }]] }
  });
}
