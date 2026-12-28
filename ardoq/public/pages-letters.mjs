import { moods, themes } from './content.mjs';

const maxLinkLength = 1800;
let database;

function openDatabase() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('ardoq-pages', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('letters', { keyPath: 'id' });
    request.onsuccess = () => {
      request.result.onversionchange = () => {
        request.result.close();
        database = undefined;
      };
      resolve(request.result);
    };
    request.onerror = () => reject(new Error('Brauzer xotirasini ochib bo‘lmadi.'));
  }).catch(error => {
    database = undefined;
    throw error;
  });
  return database;
}

async function withLetters(mode, operation) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('letters', mode);
    const request = operation(transaction.objectStore('letters'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(new Error('Brauzer xotirasidagi amal bajarilmadi.'));
  });
}

function cleanMusic(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {}
  throw new Error('Qo‘shiq havolasi https:// bilan boshlanishi kerak.');
}

export async function savePagesLetter(draft) {
  const letter = {
    ...draft,
    id: draft.requestKey.replaceAll('-', '').slice(0, 24),
    recipient: draft.recipient.trim(),
    sender: draft.sender.trim(),
    answers: moods[draft.mood].prompts.map((_, index) => draft.answers[index]?.trim() || ''),
    music: cleanMusic(draft.music.trim()),
    created: Date.now()
  };
  if (document.documentElement.dataset.cloud === 'true' && letter.answers.some(Boolean) && !letter.photo && !letter.voice && !letter.hotspots?.length) {
    const sharedId = draft.requestKey.replaceAll('-', '');
    const response = await fetch(`/api/shared-letters/${sharedId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mood: letter.mood, theme: letter.theme, recipient: letter.recipient,
        sender: letter.sender, answers: letter.answers, music: letter.music })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Maktubni serverda saqlab bo‘lmadi.');
    letter.sharedUrl = result.url;
  }
  await withLetters('readwrite', store => store.put(letter));
  return letter;
}

export async function getPagesLetter(id) {
  const letter = await withLetters('readonly', store => store.get(id));
  if (!letter) throw new Error('Bu maktub ushbu brauzer xotirasida topilmadi.');
  return letter;
}

export async function listPagesLetters() {
  const letters = await withLetters('readonly', store => store.getAll());
  return letters.sort((a, b) => b.created - a.created)
    .map(({ id, mood, recipient, created }) => ({ id, mood, recipient, created, replies: [] }));
}

export function deletePagesLetter(id) {
  return withLetters('readwrite', store => store.delete(id));
}

function publicTextLetter(value) {
  if (!value || !Object.hasOwn(moods, value.mood) || !Object.hasOwn(themes, value.theme) ||
      value.mood === 'memory' || typeof value.recipient !== 'string' || !value.recipient.trim() ||
      value.recipient.length > 70 || typeof value.sender !== 'string' || value.sender.length > 70 ||
      !Array.isArray(value.answers) || value.answers.length !== moods[value.mood].prompts.length ||
      value.answers.some(text => typeof text !== 'string' || text.length > 1600) ||
      !value.answers.some(text => text.trim()) || typeof value.music !== 'string' || value.music.length > 1800) {
    throw new Error('Bu maktub havolasini o‘qib bo‘lmadi.');
  }
  const { mood, theme, recipient, sender, answers, music } = value;
  return { mood, theme, recipient, sender, answers, music: cleanMusic(music) };
}

export function sharePagesLetter(letter, homeUrl) {
  if (letter.sharedUrl) return letter.sharedUrl;
  if (letter.photo || letter.voice || letter.hotspots?.length) return '';
  const bytes = new TextEncoder().encode(JSON.stringify(publicTextLetter(letter)));
  const payload = btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  const url = new URL(homeUrl, location.origin);
  url.hash = `xat=${payload}`;
  return url.href.length <= maxLinkLength ? url.href : '';
}

export function readPagesLink(payload) {
  if (!/^[\w-]{1,1800}$/.test(payload)) throw new Error('Bu maktub havolasi yaroqsiz.');
  try {
    const bytes = Uint8Array.from(atob(payload.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
    return publicTextLetter(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch {
    throw new Error('Bu maktub havolasini o‘qib bo‘lmadi.');
  }
}
