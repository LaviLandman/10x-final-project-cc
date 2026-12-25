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
  /** The signed-in user; null for a visitor, who is never asked for. */
  me: Loaded<Me | null>;
  retryMe: () => void;
  isSignedIn: boolean;
  /** Changes with every sign-in, sign-out and ended session: the screens then start again. */
  sessionCount: number;
  /** The server ended the session, and the sign-in screen says so. */
  sessionEnded: boolean;
  signIn: (session: Session) => void;
  signOut: () => void;
  /** The user as the server saved them after a profile change. */
  updateMe: (me: Me) => void;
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

const VISITOR: Loaded<null> = { status: 'ready', data: null };

/** `count` grows with every sign-in, sign-out and ended session. The user is already known after a sign-in. */
interface SessionState {
  count: number;
  isSignedIn: boolean;
  user: Me | null;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { path, navigate } = useRouter();
  const [session, setSession] = useState<SessionState>(() => ({ count: 0, isSignedIn: getToken() !== null, user: null }));
  const [sessionEnded, setSessionEnded] = useState(false);

  // Without a token there is no one to ask for.
  const { isSignedIn, user } = session;
  const { state, retry, update } = useLoad<Me | null>(`me:${session.count}`, () =>
    user || !isSignedIn ? Promise.resolve(user) : loadMe(),
  );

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

  const updateMe = useCallback(
    (me: Me) => {
      if (!isUsableUser(me)) throw unusable();
      update(() => me);
    },
    [update],
  );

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
    () => ({
      me: isSignedIn ? state : VISITOR,
      retryMe: retry,
      isSignedIn,
      sessionCount: session.count,
      sessionEnded,
      signIn,
      signOut,
      updateMe,
    }),
    [state, retry, isSignedIn, session.count, sessionEnded, signIn, signOut, updateMe],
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

/** The signed-in user, or null for a visitor. Only for components that App renders after `me` is ready. */
export const useViewer = (): Me | null => {
  const { me } = useApp();
  if (me.status !== 'ready') {
    throw new Error('useViewer is used before the current user has loaded');
  }
  return me.data;
};

/** The signed-in user. Only for components that a visitor never sees. */
export const useCurrentUser = (): Me => {
  const viewer = useViewer();
  if (viewer === null) {
    throw new Error('useCurrentUser is used without a signed-in user');
  }
  return viewer;
};
