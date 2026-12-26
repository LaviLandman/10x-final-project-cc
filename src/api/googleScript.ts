// Google's own script for the sign-in button: the only outside script of the app. It is loaded when a sign-in
// or sign-up screen opens, not before, and only when a Client ID is set (specs/stage-3.md section 4.7).

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';

// English like the rest of the app; without a language, Google chooses one. `hl` sets the name that a screen reader
// reads for the button's frame, and `locale` (below) sets the button's own text.
const SCRIPT = 'https://accounts.google.com/gsi/client?hl=en';

let loading: Promise<void> | null = null;
let onCredential: (credential: string) => void = () => undefined;

function load(): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => {
      if (!window.google) return reject(new Error('Google sign-in did not start'));
      // Once per page load: Google warns about a second call.
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: ({ credential }) => {
          if (credential) onCredential(credential);
        },
      });
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Google sign-in could not be loaded'));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = null; // The next visit to the screen tries again
    throw error;
  });
  return loading;
}

/** How long the width must stay the same before the button is drawn again. */
const REDRAW_DELAY_MS = 150;

/**
 * Keeps Google's button in `parent`, as wide as `parent` allows. Google draws it with a fixed width, so it is drawn
 * again when that width changes (a rotated phone, a resized window). Returns the function that stops this.
 */
export function showGoogleButton(parent: HTMLElement, text: 'signin_with' | 'signup_with', onError: () => void): () => void {
  let stopped = false;
  let drawnWidth = 0;
  let timer: number | undefined;

  const draw = () => {
    // Google draws its button 200 to 400 pixels wide
    const width = Math.max(200, Math.min(400, Math.floor(parent.clientWidth)));
    if (width === drawnWidth) return;
    drawnWidth = width;
    parent.replaceChildren();
    window.google?.accounts.id.renderButton(parent, { theme: 'filled_black', size: 'large', text, width, locale: 'en' });
  };
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(draw, REDRAW_DELAY_MS);
  });

  load().then(
    () => {
      if (stopped) return;
      draw();
      observer.observe(parent);
    },
    () => {
      if (!stopped) onError();
    },
  );
  return () => {
    stopped = true;
    observer.disconnect();
    window.clearTimeout(timer);
  };
}

/** Who gets the credential after the person chose an account. */
export function setCredentialHandler(handler: (credential: string) => void): void {
  onCredential = handler;
}
