// Loads the Stage 1 data into the database (specs/stage-2.md section 4.9).
// Safe to run again: rows that already exist are skipped, and rows added through the app are kept.
// Run it with `npm run db:seed` (it reads DATABASE_URL and SEED_USER_PASSWORD from .env).

import { Prisma } from './generated/client.ts';
import { createDb } from '../server/db.ts';
import { isDatabaseUnavailable } from '../server/errors.ts';
import { isValidPassword, PASSWORD_MAX, PASSWORD_MIN } from '../server/validate.ts';
import { INITIAL_COMMENTS, INITIAL_LIKES, INITIAL_POSTS, INITIAL_USERS } from './seed-data.ts';
import { setSeedPassword } from './seed-passwords.ts';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Turns the Stage 1 display text ('March 2026') into the first day of that month, 2026-03-01. */
function firstDayOfMonth(text: string): Date {
  const [monthName = '', yearText = ''] = text.split(' ');
  const month = MONTHS.indexOf(monthName);
  const year = Number(yearText);
  if (month < 0 || !Number.isInteger(year)) {
    throw new Error(`Unknown joinedAt value in the seed data: "${text}"`);
  }
  return new Date(Date.UTC(year, month, 1));
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set. Create .env from .env.example and fill it in.');
  process.exit(1);
}

const seedPassword = process.env.SEED_USER_PASSWORD ?? '';
if (seedPassword !== '' && !isValidPassword(seedPassword)) {
  console.error(`SEED_USER_PASSWORD must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters, or empty.`);
  process.exit(1);
}

const prisma = createDb(connectionString);

async function main(): Promise<void> {
  // Parents before children, so every foreign key already exists. skipDuplicates makes each insert
  // "insert if missing": a row whose id (or, for likes, user and post) already exists is left as it is.
  await prisma.user.createMany({
    data: INITIAL_USERS.map((user) => ({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      bio: user.bio,
      avatarUrl: user.avatarUrl ?? null,
      role: user.role,
      joinedAt: firstDayOfMonth(user.joinedAt),
    })),
    skipDuplicates: true,
  });

  await prisma.post.createMany({
    data: INITIAL_POSTS.map((post) => ({
      id: post.id,
      authorId: post.authorId,
      content: post.content,
      tags: post.tags,
      createdAt: new Date(post.createdAt),
      updatedAt: new Date(post.createdAt),
    })),
    skipDuplicates: true,
  });

  await prisma.comment.createMany({
    data: INITIAL_COMMENTS.map((comment) => ({
      id: comment.id,
      postId: comment.postId,
      authorId: comment.authorId,
      content: comment.content,
      createdAt: new Date(comment.createdAt),
    })),
    skipDuplicates: true,
  });

  await prisma.like.createMany({
    data: INITIAL_LIKES.map((like) => ({
      id: like.id,
      userId: like.userId,
      postId: like.postId,
      createdAt: new Date(like.createdAt),
    })),
    skipDuplicates: true,
  });

  const skipped = await setSeedPassword(prisma, INITIAL_USERS, seedPassword);
  console.log(seedPassword === '' ? 'The seeded users cannot sign in (SEED_USER_PASSWORD is empty).' : 'The seeded users can sign in as <username>@example.com.');
  if (skipped.length > 0) console.log(`Not these, someone else signed up with their address: ${skipped.join(', ')}.`);

  // One after another, on one connection: opening several connections at once through Neon's pooler
  // failed once in seven runs while testing ("Can't reach database server").
  const users = await prisma.user.count();
  const posts = await prisma.post.count();
  const comments = await prisma.comment.count();
  const likes = await prisma.like.count();
  console.log(`Seed done. Rows now: ${users} users, ${posts} posts, ${comments} comments, ${likes} likes.`);
}

main()
  .catch((error: unknown) => {
    // A fixed message, never the database's error text: it can contain the database host (section 4.9).
    if (isDatabaseUnavailable(error)) {
      console.error('Could not reach the database. Check DATABASE_URL in .env.');
    } else {
      const name = error instanceof Error ? error.constructor.name : typeof error;
      const code = error instanceof Prisma.PrismaClientKnownRequestError ? ` ${error.code}` : '';
      console.error(`Seed failed. ${name}${code}`);
    }
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
