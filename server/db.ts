// The one Prisma client of the server (specs/stage-2.md section 4.1).
// Every database access goes through Prisma, so user text never becomes SQL.

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../prisma/generated/client.ts';

export type Db = PrismaClient;

/** How long a request waits for a database connection (Neon's free plan takes a few seconds to wake). */
export const CONNECTION_TIMEOUT_MS = 10_000;

export function createDb(connectionString: string): Db {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: CONNECTION_TIMEOUT_MS }),
  });
}
