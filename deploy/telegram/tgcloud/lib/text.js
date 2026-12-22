import { EndpointError } from 'sdk';
import { moods, themes } from './content.js';

export function fail(message = 'So‘rovni tekshirib qayta urinib ko‘r.') {
  throw new EndpointError(message);
}

export function clean(value, limit) {
  if (value == null) return '';
  if (typeof value !== 'string' || value.length > limit) fail();
  return value.trim();
}

export function shareId(value) {
  if (typeof value !== 'string' || !/^[a-f0-9]{32}$/.test(value)) fail('Bu havoladagi maktub topilmadi.');
  return value;
}

export function letterData(input) {
  const mood = clean(input.mood, 24);
  const theme = clean(input.theme, 24);
  if (!Object.hasOwn(moods, mood) || !Object.hasOwn(themes, theme)) fail('Maktub uslubini tanla.');
  const recipient = clean(input.recipient, 70);
  const sender = clean(input.sender, 70);
  if (!Array.isArray(input.answers)) fail();
  const answers = moods[mood].prompts.map((_, index) => clean(input.answers[index], 1600));
  if (!recipient || !answers.some(Boolean)) fail('Kimga yozayotganingni va kamida bitta gapingni yoz.');
  const music = clean(input.music, 500);
  if (music) {
    // Require an HTTPS address without embedded credentials.
    if (!/^https:\/\/[^\s/@?#]+(?:[/?#][^\s]*)?$/i.test(music)) fail('Qo‘shiqning HTTPS havolasini tekshir.');
  }
  return { mood, theme, recipient, sender, answers, music };
}
