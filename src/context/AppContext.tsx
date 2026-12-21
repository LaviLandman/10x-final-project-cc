import React, { createContext, useContext } from 'react';
import type { User } from '../types';
import { api } from '../api/endpoints';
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

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, retry } = useLoad('me', api.getMe);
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
