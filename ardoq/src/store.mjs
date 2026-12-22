import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { randomId } from './auth.mjs';

export function openStore(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(resolve(directory, 'letters.sqlite'));
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS letters (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL, body TEXT NOT NULL,
      parent TEXT REFERENCES letters(id) ON DELETE SET NULL,
      invite TEXT UNIQUE, created INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS letters_owner ON letters(owner, created DESC);
    CREATE INDEX IF NOT EXISTS letters_parent ON letters(parent, created);
    CREATE INDEX IF NOT EXISTS letters_created ON letters(created);
    CREATE TABLE IF NOT EXISTS letter_requests (
      owner TEXT NOT NULL, request TEXT NOT NULL,
      letter TEXT NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
      PRIMARY KEY(owner, request)
    );
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY, letter TEXT NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
      owner TEXT NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL,
      UNIQUE(letter, owner)
    );
    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY, letter TEXT NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
      entry TEXT REFERENCES entries(id) ON DELETE CASCADE, mime TEXT NOT NULL, data BLOB NOT NULL
    );
    CREATE INDEX IF NOT EXISTS files_letter ON files(letter);
    CREATE INDEX IF NOT EXISTS files_entry ON files(entry);
    CREATE TABLE IF NOT EXISTS pauses (
      letter TEXT NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
      owner TEXT NOT NULL, PRIMARY KEY(letter, owner)
    );
  `);
  const find = db.prepare('SELECT * FROM letters WHERE id = ?');
  const findInvite = db.prepare('SELECT * FROM letters WHERE invite = ?');
  const findEntry = db.prepare('SELECT id FROM entries WHERE letter = ? AND owner = ?');
  const writeLetter = db.prepare('INSERT INTO letters VALUES (?, ?, ?, ?, ?, ?)');
  const priorRequest = db.prepare('SELECT letter FROM letter_requests WHERE owner = ? AND request = ?');
  const recordRequest = db.prepare('INSERT INTO letter_requests VALUES (?, ?, ?)');
  const writeEntry = db.prepare('INSERT INTO entries VALUES (?, ?, ?, ?, ?)');
  const writeFile = db.prepare('INSERT INTO files VALUES (?, ?, ?, ?, ?)');
  const allEntries = db.prepare('SELECT body FROM entries WHERE letter = ? ORDER BY created, id');
  const ownLetters = db.prepare(`SELECT id, body, invite, created,
    (SELECT COUNT(*) FROM pauses WHERE letter = letters.id) AS pauses,
    (SELECT COUNT(*) FROM entries WHERE letter = letters.id) AS guests
    FROM letters WHERE owner = ? ORDER BY created DESC LIMIT 100`);
  const replies = db.prepare('SELECT id, body FROM letters WHERE parent = ? ORDER BY created DESC LIMIT 30');
  const readFile = db.prepare('SELECT mime, data FROM files WHERE id = ? AND letter = ?');
  const setPause = db.prepare('INSERT OR IGNORE INTO pauses VALUES (?, ?)');
  const remove = db.prepare('DELETE FROM letters WHERE id = ? AND owner = ?');
  const clearPause = db.prepare('DELETE FROM pauses WHERE letter = ? AND owner = ?');

  const totals = db.prepare(`SELECT COUNT(*) AS letters, COUNT(DISTINCT owner) AS authors,
    (SELECT COUNT(*) FROM entries) AS wishes
    FROM letters`);
  const recent = db.prepare(`SELECT date(created / 1000, 'unixepoch', '+5 hours') AS day, COUNT(*) AS total
    FROM letters WHERE created >= ? GROUP BY day ORDER BY day`);
  const byMood = db.prepare(`SELECT json_extract(body, '$.mood') AS mood, COUNT(*) AS total
    FROM letters GROUP BY mood ORDER BY total DESC, mood`);

  function transaction(action) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = action();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function addFiles(letter, entry, attachments) {
    const paths = {};
    for (const [kind, attachment] of Object.entries(attachments)) {
      if (!attachment) continue;
      const id = randomId();
      writeFile.run(id, letter, entry, attachment.mime, attachment.data);
      paths[kind] = `/media/${letter}/${id}`;
    }
    return paths;
  }

  return {
    find: id => find.get(id),
    findInvite: invite => findInvite.get(invite),
    readFile: (letter, id) => readFile.get(id, letter),
    insertLetter(owner, body, attachments, parent, group, requestKey) {
      return transaction(() => {
        const previous = requestKey && priorRequest.get(owner, requestKey);
        if (previous) {
          const { id, invite } = find.get(previous.letter);
          return { id, invite };
        }
        const id = randomId();
        const invite = group ? randomId() : null;
        writeLetter.run(id, owner, JSON.stringify(body), parent, invite, Date.now());
        const paths = addFiles(id, null, attachments);
        if (Object.keys(paths).length) db.prepare('UPDATE letters SET body=? WHERE id=?').run(JSON.stringify({ ...body, ...paths }), id);
        if (parent) clearPause.run(parent, owner);
        if (requestKey) recordRequest.run(owner, requestKey, id);
        return { id, invite };
      });
    },
    insertEntry(row, owner, body, attachments) {
      return transaction(() => {
        if (findEntry.get(row.id, owner)) return 'duplicate';
        if (allEntries.all(row.id).length >= 30) return 'full';
        const entry = randomId();
        writeEntry.run(entry, row.id, owner, JSON.stringify(body), Date.now());
        const paths = addFiles(row.id, entry, attachments);
        if (Object.keys(paths).length) db.prepare('UPDATE entries SET body=? WHERE id=?').run(JSON.stringify({ ...body, ...paths }), entry);
        return 'ok';
      });
    },
    view(row, owner) {
      const isOwner = row.owner === owner;
      return {
        id: row.id, ...JSON.parse(row.body), isOwner,
        invite: isOwner ? row.invite : null,
        entries: row.invite ? allEntries.all(row.id).map(item => JSON.parse(item.body)) : []
      };
    },
    statistics(since) {
      return { ...totals.get(), recent: recent.all(since), moods: byMood.all() };
    },
    dashboard(owner) {
      return ownLetters.all(owner).map(row => {
        const { mood, recipient } = JSON.parse(row.body);
        return {
          id: row.id, invite: row.invite, created: row.created, mood, recipient,
          pauses: row.pauses, guests: row.guests,
          replies: replies.all(row.id).map(reply => ({ id: reply.id, sender: JSON.parse(reply.body).sender }))
        };
      });
    },
    pause: (row, owner) => setPause.run(row.id, owner),
    remove: (id, owner) => Boolean(remove.run(id, owner).changes),
    close: () => db.close()
  };
}
