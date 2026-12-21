import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma 7 no longer loads .env by itself. Node's built-in loader reads it (no dotenv package).
// Without .env (for example during `npm ci` on a fresh clone) the commands that need no database still work.
if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node --env-file=.env prisma/seed.ts',
  },
  datasource: {
    // Prisma Migrate needs Neon's direct (non-pooled) connection; the app and the seed use the pooled DATABASE_URL.
    url: process.env.DATABASE_URL_UNPOOLED ?? '',
  },
});
