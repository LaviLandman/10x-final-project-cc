import React, { createContext, useContext } from 'react';
import type { User } from '../types';
import { api } from '../api/endpoints';
import { ApiError, UNREACHABLE_CODE, UNREACHABLE_MESSAGE } from '../api/client';
import { type Loaded, useLoad } from '../hooks/useLoad';

/**
 * The only app-wide state: the current user, read once from GET /api/me when the app opens
 * (specs/stage-2.md section 4.5). Every screen loads its own posts, comments and profiles.
 */
interface AppContextType {
  me: Loaded<User>;
  retryMe: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

/** The fields the navigation bar and the screens read from the current user. */
const isUsableUser = (value: unknown): value is User =>
  typeof value === 'object' &&
  value !== null &&
  ['id', 'username', 'displayName'].every((field) => typeof (value as Record<string, unknown>)[field] === 'string');

/**
 * GET /api/me. The navigation bar sits outside the screens' error boundary, so an answer without the
 * fields it reads counts as a failed request: the error with Try again shows in place of the screen
 * (specs/stage-2.md section 4.7), never a blank page.
 */
const loadMe = async (): Promise<User> => {
  const me: unknown = await api.getMe();
  // Nothing reads the status of a failed /api/me, so 200 stands for any 2xx here.
  if (!isUsableUser(me)) throw new ApiError(200, UNREACHABLE_CODE, UNREACHABLE_MESSAGE);
  return me;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, retry } = useLoad('me', loadMe);
  return <AppContext.Provider value={{ me: state, retryMe: retry }}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

/** The current user. Only for components that App renders after GET /api/me has answered. */
export const useCurrentUser = (): User => {
  const { me } = useApp();
  if (me.status !== 'ready') {
    throw new Error('useCurrentUser is used before the current user has loaded');
  }
  return me.data;
};
