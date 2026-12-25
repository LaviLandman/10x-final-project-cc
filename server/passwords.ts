// Password hashes (specs/stage-3.md section 4.3): Argon2id with OWASP's settings.
// argon2 makes a new salt for every hash and stores it, with the settings, in the hash text.

import argon2 from 'argon2';

const SETTINGS = { type: argon2.argon2id, memoryCost: 19 * 1024, timeCost: 2, parallelism: 1 } as const;

export const hashPassword = (password: string): Promise<string> => argon2.hash(password, SETTINGS);

export const isPasswordCorrect = (hash: string, password: string): Promise<boolean> => argon2.verify(hash, password);
