import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const source = new URL('ardoq/public/', root);
const assetNames = [
  'app.mjs', 'content.mjs', 'style.css', 'icon.png', 'namuna-esdalik.jpg',
  'chat-stats.mjs', 'chat-archive.mjs', 'chat-archive-worker.mjs', 'chat-html.mjs',
  'vendor/html-parser.mjs', 'vendor/htmlparser2-LICENSE.txt',
  'vendor/unzip.mjs', 'vendor/fflate-LICENSE.txt'
];
const target = process.argv[2] || 'all';
if (!['all', 'telegram', 'cloudflare'].includes(target)) throw new Error('Use all, telegram or cloudflare.');

const owner = (process.env.ARDOQ_OWNER_ID || '').trim();
const username = (process.env.ARDOQ_BOT_USERNAME || '').replace(/^@/, '').trim();
if (owner && !/^[1-9][0-9]{0,15}$/.test(owner)) throw new Error('ARDOQ_OWNER_ID must be a numeric Telegram user ID.');
if (username && !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username)) throw new Error('Invalid ARDOQ_BOT_USERNAME.');

async function build(platform, html, files) {
  const dest = new URL(`deploy/${platform}/site/`, root);
  await mkdir(new URL('vendor/', dest), { recursive: true });
  await Promise.all(files.map(file => copyFile(new URL(file, source), new URL(file, dest))));
  await writeFile(new URL('index.html', dest), html);
}

const template = await readFile(new URL('index.html', source), 'utf8');
if (target !== 'cloudflare') {
  const dir = new URL('deploy/telegram/tgcloud/lib/', root);
  await copyFile(new URL('content.mjs', source), new URL('content.js', dir));
  await writeFile(new URL('settings.js', dir), `export const ownerId = ${JSON.stringify(owner)};\n`);
  const html = template.replace('<html lang="uz">', '<html lang="uz" data-mode="telegram">')
    .replace('telegram-web-app.js?65', 'telegram-web-app.js?v=20261222');
  await build('telegram', html, [...assetNames, 'telegram-api.mjs', 'telegram-admin.mjs']);
  console.log(owner ? 'Telegram: owner configured.' : 'Telegram: admin is disabled until an owner is configured.');
}
if (target !== 'telegram') {
  const bot = username ? ` data-bot="${username}"` : '';
  const html = template.replace('<html lang="uz">', `<html lang="uz" data-mode="pages" data-cloud="true"${bot}>`)
    .replace(/^.*telegram-web-app\.js.*\n/m, '');
  await build('cloudflare', html, [...assetNames, 'pages-letters.mjs']);
  console.log('Cloudflare: static site built.');
}
