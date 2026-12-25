// Coming back after sign-in (specs/stage-3.md section 4.7): /auth/login?next=/posts/p1

const SIGN_IN_PAGE = /^\/auth\/(login|register)\/?$/i;

export const isSignInPage = (path: string): boolean => SIGN_IN_PAGE.test(path);

/**
 * The address to open after sign-in. `next` comes from the page's address, so anyone can write a link
 * with any value in it: only an address inside the app is used, everything else leads to the feed.
 * The check looks at what the browser makes of the value, because it reads "/\\x", "/<tab>/x" and
 * "/.//x" in ways the text does not show.
 */
export function safeNext(next: string | null, origin: string): string {
  if (!next) return '/';
  try {
    const url = new URL(next, origin);
    const address = url.pathname + url.search + url.hash;
    if (url.origin !== origin || !/^\/(?!\/)/.test(address) || isSignInPage(url.pathname)) return '/';
    return address;
  } catch {
    return '/';
  }
}

/** The address of a sign-in page that comes back to the screen shown now (or, between the two pages, keeps next). */
export function signInAddress(page: 'login' | 'register', path: string, search: string): string {
  const next = isSignInPage(path) ? new URLSearchParams(search).get('next') : path + search;
  const query = next && next !== '/' ? `?next=${encodeURIComponent(next)}` : '';
  return `/auth/${page}${query}`;
}
