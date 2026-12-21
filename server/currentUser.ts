// The current user while there is no sign-in (specs/stage-2.md section 4.5).
// Fixed in the server code, never sent by the browser. Stage 3's session replaces it.

import type { Db } from './db.ts';
import type { User } from '../prisma/generated/client.ts';

export const CURRENT_USERNAME = 'alex_ai';

/** The database has no current user: run `npm run db:seed`. (The class name is what the server log shows.) */
export class CurrentUserMissingError extends Error {
  constructor() {
    super(`The seeded user ${CURRENT_USERNAME} is missing. Run npm run db:seed.`);
    this.name = 'CurrentUserMissingError';
  }
}

/** Loads the current user once per server and keeps it (users are not changed or deleted in Stage 2). */
export function currentUserLoader(db: Db): () => Promise<User> {
  let cached: User | null = null;
  return async () => {
    if (cached) return cached;
    const user = await db.user.findUnique({ where: { username: CURRENT_USERNAME } });
    if (!user) throw new CurrentUserMissingError();
    cached = user;
    return user;
  };
}
