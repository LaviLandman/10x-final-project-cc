// Google's own script for the sign-in button: the only outside script of the app. It is loaded when a sign-in
// or sign-up screen opens, not before, and only when a Client ID is set (specs/stage-3.md section 4.7).

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';

const SCRIPT = 'https://accounts.google.com/gsi/client';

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

/** Draws Google's button into `parent`. `isCurrent` tells whether the screen is still open after the wait. */
export async function showGoogleButton(parent: HTMLElement, text: 'signin_with' | 'signup_with', isCurrent: () => boolean): Promise<void> {
  await load();
  if (!isCurrent()) return;
  // Google draws its button 200 to 400 pixels wide
  const width = Math.max(200, Math.min(400, Math.floor(parent.clientWidth)));
  parent.replaceChildren();
  window.google?.accounts.id.renderButton(parent, { theme: 'filled_black', size: 'large', text, width });
}

/** Who gets the credential after the person chose an account. */
export function setCredentialHandler(handler: (credential: string) => void): void {
  onCredential = handler;
}
