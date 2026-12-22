export const config = {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || '0.0.0.0',
  dataDir: process.env.DATA_DIR || './data',
  token: process.env.BOT_TOKEN || '',
  publicUrl: process.env.APP_URL || '',
  botUsername: (process.env.BOT_USERNAME || '').replace(/^@/, ''),
  miniAppName: process.env.MINI_APP_SHORT_NAME || '',
  adminKey: process.env.ADMIN_KEY || '',
  release: process.env.APP_RELEASE || process.env.RENDER_GIT_COMMIT?.slice(0, 12) || ''
};

if (config.publicUrl) {
  const url = new URL(config.publicUrl);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('APP_URL HTTPS origin bo‘lishi kerak. Masalan, https://maktub.example.com');
  }
  config.publicUrl = url.origin;
}
if (config.botUsername && !/^[a-z\d_]{5,32}$/i.test(config.botUsername)) throw new Error('BOT_USERNAME qiymati noto‘g‘ri.');
if (config.miniAppName && !/^[a-z\d_]{3,30}$/i.test(config.miniAppName)) throw new Error('MINI_APP_SHORT_NAME qiymati noto‘g‘ri.');

if (config.adminKey && !/^[a-f0-9]{64}$/.test(config.adminKey)) {
  throw new Error('ADMIN_KEY qiymati 64 ta kichik hex belgidan iborat bo‘lishi kerak.');
}
