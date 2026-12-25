// The one Prisma client of the server (specs/stage-2.md section 4.1).
// Every database access goes through Prisma, so user text never becomes SQL.

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../prisma/generated/client.ts';

/** How long a request waits for a database connection (Neon's free plan takes a few seconds to wake). */
export const CONNECTION_TIMEOUT_MS = 10_000;

/** Left out of every read of a user, unless a query asks for one by name (specs/stage-3.md section 4.2). */
const PRIVATE_USER_FIELDS = { email: true, passwordHash: true, googleSub: true } as const;

export function createDb(connectionString: string) {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: CONNECTION_TIMEOUT_MS }),
    omit: { user: PRIVATE_USER_FIELDS },
  });
}

export type Db = ReturnType<typeof createDb>;
