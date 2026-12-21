import { moods, themes } from '../public/content.mjs';

export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function clean(value, limit) {
  if (value == null) return '';
  if (typeof value !== 'string') throw new InputError('Matnni tekshirib, qayta urinib ko‘ring.');
  const result = value.trim();
  if (result.length > limit) throw new InputError(`Matn ${limit} belgidan oshib ketdi.`);
  return result;
}

function matchesMime(data, mime) {
  const head = (start, end) => data.toString('ascii', start, end);
  switch (mime) {
    case 'image/jpeg': return data[0] === 255 && data[1] === 216 && data[2] === 255;
    case 'image/png': return data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
    case 'image/webp': return head(0, 4) === 'RIFF' && head(8, 12) === 'WEBP';
    case 'audio/wav': return head(0, 4) === 'RIFF' && head(8, 12) === 'WAVE';
    case 'audio/webm': return data.subarray(0, 4).toString('hex') === '1a45dfa3';
    case 'audio/ogg': return head(0, 4) === 'OggS';
    case 'audio/mp4': return head(4, 8) === 'ftyp';
    case 'audio/mpeg': return head(0, 3) === 'ID3' || (data[0] === 255 && (data[1] & 224) === 224);
    default: return false;
  }
}

function parseMedia(value, kind, maxMiB) {
  if (!value) return null;
  const maxBytes = maxMiB * 1024 * 1024;
  const match = typeof value === 'string' && /^data:([a-z]+\/[\w-]+);base64,([A-Za-z0-9+/]+=*)$/.exec(value);
  if (!match || !match[1].startsWith(`${kind}/`)) throw new InputError('Bu fayl formatini ochib bo‘lmadi.');
  if (match[2].length > Math.ceil(maxBytes / 3) * 4) throw new InputError(`Fayl ${maxMiB} MB dan kichik bo‘lishi kerak.`);
  const data = Buffer.from(match[2], 'base64');
  if (data.length > maxBytes || data.length < 12 || !matchesMime(data, match[1])) {
    throw new InputError('Fayl hajmi yoki formati mos kelmadi.');
  }
  return { mime: match[1], data };
}

export function media(value) {
  return {
    photo: parseMedia(value.photo, 'image', 3),
    voice: parseMedia(value.voice, 'audio', 8)
  };
}

function musicUrl(value) {
  const link = clean(value, 500);
  if (!link) return '';
  try {
    const url = new URL(link);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {}
  throw new InputError('Qo‘shiq uchun https:// bilan boshlanadigan havola kiriting.');
}

export function letterData(value) {
  const mood = clean(value.mood, 24);
  const theme = clean(value.theme, 24);
  if (!Object.hasOwn(moods, mood) || !Object.hasOwn(themes, theme)) throw new InputError('Maktub uslubini tanlang.');
  const recipient = clean(value.recipient, 70);
  const sender = clean(value.sender, 70);
  const answers = moods[mood].prompts.map((_, index) => clean(value.answers?.[index], 1600));
  const attachments = media(value);
  const hotspots = [];
  if (mood === 'memory') {
    if (!attachments.photo) throw new InputError('Esdalik uchun surat kerak.');
    if (!Array.isArray(value.hotspots) || value.hotspots.length < 1 || value.hotspots.length > 8) {
      throw new InputError('Suratga 1–8 ta gap yashiring.');
    }
    for (const item of value.hotspots) {
      const label = clean(item?.text, 240);
      if (!label || !Number.isFinite(item.x) || !Number.isFinite(item.y) || item.x < 0 || item.x > 100 || item.y < 0 || item.y > 100) {
        throw new InputError('Suratga qo‘yilgan belgilarni tekshiring.');
      }
      hotspots.push({ x: item.x, y: item.y, text: label });
    }
  }
  if (!recipient || !(answers.some(Boolean) || hotspots.length)) throw new InputError('Xat kimga atalganini va kamida bitta gapingizni yozing.');

  return {
    body: { mood, theme, recipient, sender, answers, music: musicUrl(value.music), hotspots },
    attachments
  };
}
