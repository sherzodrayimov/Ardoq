import { appLink, isOwner, visitor } from '../lib/identity.js';
import { addWish, createLetter, inviteInfo, library, pauseLetter, readLetter, removeLetter } from '../lib/letters.js';
import { fail, shareId } from '../lib/text.js';

export default async function ardoq(input, ctx) {
  const user = visitor(ctx);
  switch (input?.action) {
    case 'session': return { bot: await appLink(), admin: isOwner(user) };
    case 'list': return library(user);
    case 'create': return createLetter(user, input);
    case 'read': return readLetter(user, shareId(input.id));
    case 'delete': return removeLetter(user, shareId(input.id));
    case 'pause': return pauseLetter(user, shareId(input.id));
    case 'invite': return inviteInfo(shareId(input.id));
    case 'wish': return addWish(user, shareId(input.id), input);
    default: fail();
  }
}
