import React from 'react';
import { RouterContext, useRouterState } from './useRouter';

export interface RouteProps {
  path: string;
  element: React.ReactNode;
}

export const Router: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const routerState = useRouterState();

  return (
    <RouterContext.Provider value={routerState}>
      {children}
    </RouterContext.Provider>
  );
};
