// Starts the API server on 127.0.0.1 only (specs/stage-2.md section 4.8).
// Run it with `npm run dev:server` (it reads DATABASE_URL, JWT_SECRET, PORT and VITE_GOOGLE_CLIENT_ID from .env).

import { createApp } from './app.ts';
import { createDb } from './db.ts';
import { createGoogleCheck } from './google.ts';
import { JWT_SECRET_MIN } from './tokens.ts';

const HOST = '127.0.0.1';
const DEFAULT_PORT = 3001;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set. Create .env from .env.example and fill it in.');
  process.exit(1);
}

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < JWT_SECRET_MIN) {
  console.error(`JWT_SECRET is not set or is shorter than ${JWT_SECRET_MIN} characters. .env.example shows how to make one.`);
  process.exit(1);
}

const portText = process.env.PORT || String(DEFAULT_PORT);
const port = Number(portText);
if (!/^\d{1,5}$/.test(portText) || port < 1 || port > 65535) {
  console.error('PORT must be a whole number from 1 to 65535.');
  process.exit(1);
}

const db = createDb(connectionString);
// The browser and the server need the same Client ID. Without one: no button, and the endpoint answers 503.
const googleClientId = process.env.VITE_GOOGLE_CLIENT_ID?.trim();
const app = createApp(db, { jwtSecret, googleCheck: googleClientId ? createGoogleCheck(googleClientId) : null });

const server = app.listen(port, HOST, (error?: Error) => {
  if (error) {
    const code = (error as NodeJS.ErrnoException).code ?? error.constructor.name;
    console.error(`Could not start the server on ${HOST}:${port} (${code}).`);
    process.exit(1);
  }
  console.log(`DevPulse API listening on http://${HOST}:${port}`);
});

let stopping = false;
function stop(): void {
  if (stopping) return;
  stopping = true;
  server.close(() => {
    void db.$disconnect().finally(() => process.exit(0));
  });
  // Open keep-alive connections would hold close() back; the timer makes sure the process ends.
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);
