import { db } from 'sdk';
import { clean, fail, letterData, shareId } from './text.js';

const missing = () => fail('Bu havoladagi maktub topilmadi.');
const summary = body => ({ mood: body.mood, recipient: body.recipient });

export async function createLetter(user, input) {
  const body = letterData(input);
  const request = clean(input.requestKey, 36);
  if (!/^[a-f0-9-]{36}$/i.test(request)) fail();
  const parent = input.parent ? shareId(input.parent) : null;
  const group = body.mood === 'birthday' && input.group === true;
  const params = {
    ':owner': user, ':request': request, ':parent': parent, ':group': Number(group),
    ':mood': body.mood, ':body': JSON.stringify(body), ':now': Date.now()
  };
  const inserted = await db.run(`
    INSERT INTO ardoq_letters(id, owner, request_key, mood, body, parent, invite, created)
    SELECT lower(hex(randomblob(16))), :owner, :request, :mood, :body, :parent,
      CASE WHEN :group = 1 THEN lower(hex(randomblob(16))) END, :now
    WHERE :parent IS NULL OR EXISTS(SELECT 1 FROM ardoq_letters WHERE id = :parent)
    ON CONFLICT(owner, request_key) DO NOTHING
    RETURNING id, invite`, params);
  const letter = inserted.rows[0] || await db.get(
    'SELECT id, invite FROM ardoq_letters WHERE owner = :owner AND request_key = :request',
    { ':owner': user, ':request': request });
  if (!letter) return missing();
  if (parent && inserted.rows[0]) {
    await db.run('DELETE FROM ardoq_pauses WHERE letter = :parent AND owner = :owner',
      { ':parent': parent, ':owner': user });
  }
  return letter;
}

export async function readLetter(user, id) {
  const row = await db.get('SELECT * FROM ardoq_letters WHERE id = :id', { ':id': id });
  if (!row) return missing();
  const isOwner = row.owner === user;
  const entries = row.invite ? await db.all(
    'SELECT sender, message FROM ardoq_entries WHERE letter = :id ORDER BY created LIMIT 30', { ':id': id }) : [];
  return { ...JSON.parse(row.body), id, isOwner, invite: isOwner ? row.invite : null, entries };
}

export async function library(user) {
  const params = { ':owner': user };
  const rows = await db.all(`
    SELECT id, body, created,
      (SELECT count(*) FROM ardoq_entries WHERE letter = l.id) AS guests,
      (SELECT count(*) FROM ardoq_pauses WHERE letter = l.id
        AND NOT EXISTS(SELECT 1 FROM ardoq_letters r WHERE r.parent = l.id AND r.owner = ardoq_pauses.owner)) AS pauses
    FROM ardoq_letters l WHERE owner = :owner ORDER BY created DESC LIMIT 100`, params);
  const replies = await db.all(`
    SELECT id, parent, body FROM (
      SELECT r.id, r.parent, r.body, row_number() OVER (PARTITION BY r.parent ORDER BY r.created DESC) AS number
      FROM (SELECT id FROM ardoq_letters WHERE owner = :owner ORDER BY created DESC LIMIT 100) l
      JOIN ardoq_letters r ON r.parent = l.id
    ) WHERE number <= 30 ORDER BY parent, number`, params);
  const byParent = new Map();
  for (const reply of replies) {
    if (!byParent.has(reply.parent)) byParent.set(reply.parent, []);
    byParent.get(reply.parent).push({ id: reply.id, sender: JSON.parse(reply.body).sender });
  }
  return rows.map(({ id, body, created, guests, pauses }) => ({
    id, ...summary(JSON.parse(body)), created, guests, pauses, replies: byParent.get(id) || []
  }));
}

export async function removeLetter(user, id) {
  const deleted = await db.run('DELETE FROM ardoq_letters WHERE id = :id AND owner = :owner',
    { ':id': id, ':owner': user });
  if (!deleted.rowsAffected) return missing();
  // Inserts into these tables always require the parent in the same statement.
  await db.run('DELETE FROM ardoq_entries WHERE letter = :id', { ':id': id });
  await db.run('DELETE FROM ardoq_pauses WHERE letter = :id', { ':id': id });
  return { ok: true };
}

export async function pauseLetter(user, id) {
  const result = await db.run(`
    INSERT INTO ardoq_pauses(letter, owner)
    SELECT id, :owner FROM ardoq_letters WHERE id = :id AND owner <> :owner AND mood = 'apology'
    ON CONFLICT(letter, owner) DO NOTHING`, { ':owner': user, ':id': id });
  return { ok: result.rowsAffected === 1 };
}

export async function inviteInfo(id) {
  const row = await db.get('SELECT body FROM ardoq_letters WHERE invite = :id', { ':id': id });
  if (!row) return missing();
  return { recipient: JSON.parse(row.body).recipient };
}

export async function addWish(user, id, input) {
  const sender = clean(input.sender, 70);
  const message = clean(input.message, 900);
  if (!sender || !message) fail('Ismingni va tilagingni yoz.');
  const result = await db.run(`
    INSERT INTO ardoq_entries(letter, owner, sender, message, created)
    SELECT id, :owner, :sender, :message, :now
    FROM ardoq_letters l WHERE invite = :id
      AND (SELECT count(*) FROM ardoq_entries WHERE letter = l.id) < 30
    ON CONFLICT(letter, owner) DO NOTHING`,
    { ':id': id, ':owner': user, ':sender': sender, ':message': message, ':now': Date.now() });
  if (!result.rowsAffected) fail('Tilak qo‘shilmadi. Taklif yopilgan yoki avval tilak yozgansan.');
  return { ok: true };
}
