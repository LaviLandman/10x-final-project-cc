import { useEffect, useRef, useState } from 'react';
import type { Session } from '../types';
import { asApiError } from '../api/client';
import { api } from '../api/endpoints';
import { useApp } from '../context/AppContext';
import { safeNext } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

/**
 * What the sign-in and the sign-up form share (specs/stage-3.md section 4.7): one request at a time, the
 * server's message, and the way back to the screen the person came from.
 */
export function useSignInForm(send: () => Promise<Session>, onFailed: () => void) {
  const { search, navigate } = useRouter();
  const { signIn } = useApp();
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  // Someone who left the form does not want its late answer: it would take them away from what they do
  // now, or replace the session of another sign-in.
  const onScreen = useRef(false);
  useEffect(() => {
    onScreen.current = true;
    return () => {
      onScreen.current = false;
    };
  }, []);

  const run = async (request: () => Promise<Session>, afterFailure?: () => void) => {
    if (busy.current) return;
    busy.current = true;
    setWaiting(true);
    setError(null);
    try {
      const session = await request();
      if (!onScreen.current) return;
      signIn(session);
      const next = safeNext(new URLSearchParams(search).get('next'), window.location.origin);
      // Back to the entry this form was opened from, so that screen is not in the history twice.
      const { from } = (window.history.state ?? {}) as { from?: unknown };
      if (from === next) window.history.back();
      else navigate(next, true);
    } catch (err) {
      if (!onScreen.current) return;
      setError(asApiError(err).message);
      setWaiting(false);
      afterFailure?.();
    } finally {
      busy.current = false;
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void run(send, onFailed);
  };

  /** Google's button: what was typed in the form stays as it is. */
  const submitGoogle = (credential: string) => void run(() => api.signInWithGoogle(credential));

  return { submit, submitGoogle, waiting, error };
}
