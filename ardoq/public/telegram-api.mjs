export function telegramCall(tg, name, input = {}) {
  if (!tg?.initData || typeof tg.Serverless?.call !== 'function') {
    return Promise.reject(new Error('Ardoqni Telegram botidagi «Ilovani ochish» tugmasidan och.'));
  }
  return new Promise((resolve, reject) => {
    tg.Serverless.call(name, input, (error, result) => {
      if (!error) return resolve(result);
      const text = error.type === 'ENDPOINT_ERROR' && (error.message || error.description);
      reject(new Error(text || 'Telegram serveriga ulanib bo‘lmadi. Ilovani qayta ochib ko‘r.'));
    });
  });
}

export function telegramApi(tg, path, { method = 'GET', body = {} } = {}) {
  let command;
  const match = /^\/api\/(letters|invites)\/([a-f0-9]{32})(\/pause)?$/.exec(path);
  if (path === '/api/session') command = { action: 'session' };
  else if (path === '/api/letters' && method === 'GET') command = { action: 'list' };
  else if (path === '/api/letters' && method === 'POST') {
    const { mood, theme, recipient, sender, answers, music, parent, requestKey, group } = body;
    command = { action: 'create', mood, theme, recipient, sender, answers, music, parent, requestKey, group };
  } else if (match) {
    const [, resource, id, pause] = match;
    if (resource === 'letters') command = { action: pause ? 'pause' : method === 'DELETE' ? 'delete' : 'read', id };
    else command = method === 'POST' ? { action: 'wish', id, sender: body.sender, message: body.message } : { action: 'invite', id };
  }
  if (!command) return Promise.reject(new Error('Bu amal topilmadi.'));
  return telegramCall(tg, 'ardoq', command);
}
