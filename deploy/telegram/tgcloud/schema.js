import { index, integer, table, text, uniqueIndex } from 'sdk/db';

export const letters = table('ardoq_letters', {
  id: text().primaryKey(),
  owner: text().notNull(),
  request_key: text().notNull(),
  mood: text().notNull(),
  body: text().notNull(),
  parent: text(),
  invite: text().unique(),
  created: integer().notNull()
}, t => [
  uniqueIndex('ardoq_letter_request').on(t.owner, t.request_key),
  index('ardoq_letters_owner').on(t.owner, t.created),
  index('ardoq_letters_parent').on(t.parent, t.created),
  index('ardoq_letters_created').on(t.created)
]);

export const entries = table('ardoq_entries', {
  letter: text().notNull(),
  owner: text().notNull(),
  sender: text().notNull(),
  message: text().notNull(),
  created: integer().notNull()
}, t => [uniqueIndex('ardoq_entry_owner').on(t.letter, t.owner)]);

export const pauses = table('ardoq_pauses', {
  letter: text().notNull(),
  owner: text().notNull()
}, t => [uniqueIndex('ardoq_pause_owner').on(t.letter, t.owner)]);
