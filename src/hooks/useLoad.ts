import { useCallback, useEffect, useState } from 'react';
import { ApiError, asApiError } from '../api/client';

export type Loaded<T> =
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'ready'; data: T };

type Stored<T> = Loaded<T> & { key: string };

/**
 * Loads data when the screen opens and again whenever `key` changes (specs/stage-2.md section 4.7).
 * `retry` repeats the request (the Try again button); `update` changes the loaded data in place,
 * for example after a like or a new comment. An answer for an older key is ignored.
 */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [stored, setStored] = useState<Stored<T>>({ key, status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => {
        if (current) setStored({ key, status: 'ready', data });
      },
      (error: unknown) => {
        if (current) setStored({ key, status: 'error', error: asApiError(error) });
      },
    );
    return () => {
      current = false;
    };
    // `load` is a new function on every render; the request depends only on `key` and `attempt`.
  }, [key, attempt]);

  const retry = useCallback(() => {
    setStored({ key, status: 'loading' });
    setAttempt((n) => n + 1);
  }, [key]);

  const update = useCallback(
    (change: (data: T) => T) =>
      setStored((s) => (s.key === key && s.status === 'ready' ? { ...s, data: change(s.data) } : s)),
    [key],
  );

  // Until the answer for the current key arrives, the screen shows loading, never the old data.
  const state: Loaded<T> = stored.key === key ? stored : { status: 'loading' };
  return { state, retry, update };
}
