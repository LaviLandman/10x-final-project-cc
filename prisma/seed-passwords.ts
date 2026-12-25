// Sign-in for the seeded users (specs/stage-3.md section 4.10). prisma/seed.ts runs it after the rows exist.

import type { Db } from '../server/db.ts';
import { isDuplicate } from '../server/errors.ts';
import { hashPassword } from '../server/passwords.ts';

/**
 * With a password: every given user gets the email <username>@example.com and a hash of the password.
 * Without one: their emails and hashes are removed, so they cannot sign in.
 * Returns the usernames whose email someone else already signed up with; they get no email and no password.
 */
export async function setSeedPassword(
  db: Db,
  users: readonly { id: string; username: string }[],
  password: string,
): Promise<string[]> {
  if (password === '') {
    await db.user.updateMany({
      where: { id: { in: users.map((user) => user.id) } },
      data: { email: null, passwordHash: null },
    });
    return [];
  }
  const skipped: string[] = [];
  for (const { id, username } of users) {
    try {
      await db.user.update({
        where: { id },
        data: { email: `${username}@example.com`, passwordHash: await hashPassword(password) },
      });
    } catch (error) {
      if (!isDuplicate(error)) throw error;
      await db.user.update({ where: { id }, data: { email: null, passwordHash: null } });
      skipped.push(username);
    }
  }
  return skipped;
}
