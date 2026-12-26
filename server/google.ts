// Checks Google's ID token with Google's own library (specs/stage-3.md section 4.3, "Google users").

import { OAuth2Client } from 'google-auth-library';
import type { GoogleCheck } from './googleUsers.ts';

/** The library sets no time limit of its own; the browser gives up after 10 seconds. */
const KEYS_TIMEOUT_MS = 5000;

const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

/** The API tests pass their own client and time limit, so they never contact Google. */
export function createGoogleCheck(clientId: string, client = new OAuth2Client(), timeoutMs = KEYS_TIMEOUT_MS): GoogleCheck {
  /** Loads Google's public keys; the client keeps them until they expire. */
  async function loadKeys() {
    let timer: NodeJS.Timeout | undefined;
    const tooLate = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Google did not answer in time.')), timeoutMs);
    });
    try {
      return (await Promise.race([client.getFederatedSignonCertsAsync(), tooLate])).certs;
    } finally {
      clearTimeout(timer);
    }
  }

  return async (credential) => {
    // First, and outside the try: a failure here means that Google cannot be reached. Any failure below means
    // that the token is not valid.
    const keys = await loadKeys();
    try {
      // Checks the signature, the issuer, the expiry and that the token was made for this app.
      // Not verifyIdToken: it can load the keys a second time, without the time limit.
      const ticket = await client.verifySignedJwtWithCertsAsync(credential, keys, clientId, GOOGLE_ISSUERS);
      const account = ticket.getPayload();
      if (!account) return null;
      return {
        sub: account.sub,
        email: account.email ?? '',
        emailVerified: account.email_verified === true,
        name: account.name ?? '',
      };
    } catch {
      return null; // never logged: the library's error text contains the token
    }
  };
}
