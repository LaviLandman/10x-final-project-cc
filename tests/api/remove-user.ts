// npm run test:remove-user -- <username> (specs/stage-3.md section 4.11): deletes a user that was signed up
// for a check in the browser, with their posts, comments, likes and follows. It refuses every other user.

import { pathToFileURL } from 'node:url';
import { INITIAL_USERS } from '../../prisma/seed-data.ts';
import { createDb, type Db } from '../../server/db.ts';
import { deleteUsers } from './helpers.ts';

/** Null when the user was deleted, otherwise why not. */
export async function removeReviewUser(db: Db, username: string): Promise<string | null> {
  if (!/^review_[a-z0-9_]+$/.test(username)) return 'Only a username that starts with review_ can be removed.';
  const user = await db.user.findUnique({ where: { username }, select: { id: true, email: true } });
  if (!user) return 'There is no such user.';
  if (!user.email?.endsWith('@example.com')) return 'Only a user with an example.com address can be removed.';
  if (INITIAL_USERS.some((seeded) => seeded.id === user.id)) return 'A seeded user cannot be removed.';
  await deleteUsers(db, [user.id]);
  return null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not set. Run this with npm run test:remove-user.');
  const db = createDb(connectionString);
  try {
    const refused = await removeReviewUser(db, process.argv[2] ?? '');
    console.log(refused ?? 'The user was removed.');
    if (refused) process.exitCode = 1;
  } finally {
    await db.$disconnect();
  }
}
