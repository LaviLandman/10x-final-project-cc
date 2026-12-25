import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Me, Session } from '../types';
import { api } from '../api/endpoints';
import { ApiError, setSessionEndedHandler, UNREACHABLE_CODE, UNREACHABLE_MESSAGE } from '../api/client';
import { getToken, setToken } from '../api/session';
import { type Loaded, useLoad } from '../hooks/useLoad';
import { isSignInPage, signInAddress } from '../router/nextAddress';
import { useRouter } from '../router/useRouter';

/**
 * The only app-wide state: who is signed in and the current user, read from GET /api/me when the app
 * opens (specs/stage-3.md section 4.7). Every screen loads its own posts, comments and profiles.
 */
interface AppContextType {
  me: Loaded<Me>;
  retryMe: () => void;
  isSignedIn: boolean;
  /** The server ended the session, and the sign-in screen says so. */
  sessionEnded: boolean;
  signIn: (session: Session) => void;
  signOut: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

/** The fields the navigation bar and the screens read from the current user. */
const isUsableUser = (value: unknown): value is Me =>
  typeof value === 'object' &&
  value !== null &&
  ['id', 'username', 'displayName'].every((field) => typeof (value as Record<string, unknown>)[field] === 'string');

/**
 * An answer without the fields the app reads counts as a failed request (specs/stage-2.md section 4.7):
 * the navigation bar sits outside the screens' error boundary, so it must never get one.
 * Nothing reads the status of such an error, so 200 stands for any 2xx here.
 */
const unusable = () => new ApiError(200, UNREACHABLE_CODE, UNREACHABLE_MESSAGE);

const loadMe = async (): Promise<Me> => {
  const me: unknown = await api.getMe();
  if (!isUsableUser(me)) throw unusable();
  return me;
};

/** Grows with every sign-in, sign-out and ended session. The user is already known after a sign-in. */
interface SessionState {
  count: number;
  isSignedIn: boolean;
  user: Me | null;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { path, navigate } = useRouter();
  const [session, setSession] = useState<SessionState>(() => ({ count: 0, isSignedIn: getToken() !== null, user: null }));
  const [sessionEnded, setSessionEnded] = useState(false);

  // A new session is a new key, so the screens unmount and load again as the new user.
  const { user } = session;
  const { state, retry } = useLoad(`me:${session.count}`, () => (user ? Promise.resolve(user) : loadMe()));

  const signIn = useCallback((answer: Session) => {
    if (typeof answer.token !== 'string' || !isUsableUser(answer.user)) throw unusable();
    setToken(answer.token);
    setSession((s) => ({ count: s.count + 1, isSignedIn: true, user: answer.user }));
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    setSession((s) => ({ count: s.count + 1, isSignedIn: false, user: null }));
    navigate('/');
  }, [navigate]);

  useEffect(() => {
    setSessionEndedHandler(() => {
      setSession((s) => ({ count: s.count + 1, isSignedIn: false, user: null }));
      setSessionEnded(true);
      navigate(signInAddress('login', window.location.pathname, window.location.search));
    });
    return () => setSessionEndedHandler(() => undefined);
  }, [navigate]);

  // The message belongs to the sign-in screen it opened, not to a later visit.
  const onSignInPage = isSignInPage(path);
  useEffect(() => {
    if (!onSignInPage) setSessionEnded(false);
  }, [onSignInPage]);

  const value = useMemo(
    () => ({ me: state, retryMe: retry, isSignedIn: session.isSignedIn, sessionEnded, signIn, signOut }),
    [state, retry, session.isSignedIn, sessionEnded, signIn, signOut],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

/** The current user. Only for components that App renders after GET /api/me has answered. */
export const useCurrentUser = (): Me => {
  const { me } = useApp();
  if (me.status !== 'ready') {
    throw new Error('useCurrentUser is used before the current user has loaded');
  }
  return me.data;
};
