// Where the sign-in token lives in the browser (specs/stage-3.md sections 4.5 and 4.7): sessionStorage,
// so it stays after a refresh and is gone when the tab closes. Never a cookie, never an address.
// Only client.ts sends it, in the Authorization header.

const STORAGE_KEY = 'devpulse.token';

/** The stored token; undefined when the browser blocks storage (the session then ends with a refresh). */
function readStored(): string | null | undefined {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return undefined;
  }
}

let token: string | null = readStored() ?? null;

// Back can bring back a whole page from the browser's memory, with the variable as it was then: a page
// from before a sign-out would still be signed in. If the stored token has changed since, load it again.
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  const stored = readStored();
  if (stored !== undefined && stored !== token) window.location.reload();
});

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
