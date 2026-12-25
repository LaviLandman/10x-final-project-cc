// Where the sign-in token lives in the browser (specs/stage-3.md sections 4.5 and 4.7): sessionStorage,
// so it stays after a refresh and is gone when the tab closes. Never a cookie, never an address.
// Only client.ts sends it, in the Authorization header.

const STORAGE_KEY = 'devpulse.token';

function readStored(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // The browser blocks storage: the session then lasts until the page is closed or refreshed
  }
}

let token: string | null = readStored();

export const getToken = (): string | null => token;

/** Keeps the token of a new session, or deletes it (null). */
export function setToken(next: string | null): void {
  token = next;
  try {
    if (next === null) window.sessionStorage.removeItem(STORAGE_KEY);
    else window.sessionStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage is blocked: the variable above is enough until the next refresh
  }
}
