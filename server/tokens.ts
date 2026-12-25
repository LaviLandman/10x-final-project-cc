// The sign-in token, a JWT (specs/stage-3.md section 4.5).

import { jwtVerify, SignJWT } from 'jose';
import { isValidId } from './validate.ts';

export const JWT_SECRET_MIN = 32;
const ALGORITHM = 'HS256';
const ISSUER = 'devpulse';
const AUDIENCE = 'devpulse-api';
const VALID_FOR = '1h';

export interface Tokens {
  /** A token for this user, valid for one hour. */
  issue: (userId: string) => Promise<string>;
  /** The user id of a valid token; null for any other text. */
  read: (token: string) => Promise<string | null>;
}

export function createTokens(secret: string): Tokens {
  if (secret.length < JWT_SECRET_MIN) throw new Error(`JWT_SECRET must have at least ${JWT_SECRET_MIN} characters.`);
  const key = new TextEncoder().encode(secret);
  return {
    issue: (userId) =>
      new SignJWT()
        .setProtectedHeader({ alg: ALGORITHM })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime(VALID_FOR)
        .setIssuer(ISSUER)
        .setAudience(AUDIENCE)
        .sign(key),
    read: async (token) => {
      try {
        const { payload } = await jwtVerify(token, key, {
          algorithms: [ALGORITHM],
          issuer: ISSUER,
          audience: AUDIENCE,
          requiredClaims: ['sub', 'iat', 'exp'],
        });
        return typeof payload.sub === 'string' && isValidId(payload.sub) ? payload.sub : null;
      } catch {
        return null; // changed, expired, signed otherwise or malformed: the reason is not told
      }
    },
  };
}
