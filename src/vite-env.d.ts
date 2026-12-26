/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Google's Client ID; empty or missing: no Google button (specs/stage-3.md section 4.9). */
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}

/** The part of Google's script (accounts.google.com/gsi/client) that the button uses. */
interface Window {
  google?: {
    accounts: {
      id: {
        initialize: (options: { client_id: string; callback: (answer: { credential?: string }) => void }) => void;
        renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
      };
    };
  };
}
