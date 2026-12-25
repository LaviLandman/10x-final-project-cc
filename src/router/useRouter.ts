import { useState, useEffect, useCallback, createContext, useContext } from 'react';

export interface RouteMatch {
  matched: boolean;
  params: Record<string, string>;
}

export interface RouterContextType {
  path: string;
  /** The query of the address, "" or "?next=...". */
  search: string;
  /** Grows on every navigation (a link, navigate(), Back or Forward), also to the path already shown. */
  navigation: number;
  navigate: (to: string, replace?: boolean) => void;
  back: () => void;
}

export const RouterContext = createContext<RouterContextType | undefined>(undefined);

/**
 * Matches a URL pathname against a route pattern like "/posts/:id" or "/profile/:username".
 */
export function matchPath(pattern: string, currentPath: string): RouteMatch {
  // Normalize trailing slashes (except for root '/')
  const cleanPattern = pattern !== '/' && pattern.endsWith('/') ? pattern.slice(0, -1) : pattern;
  const cleanPath = currentPath !== '/' && currentPath.endsWith('/') ? currentPath.slice(0, -1) : currentPath;

  const patternSegments = cleanPattern.split('/').filter(Boolean);
  const pathSegments = cleanPath.split('/').filter(Boolean);

  if (patternSegments.length !== pathSegments.length) {
    return { matched: false, params: {} };
  }

  const params: Record<string, string> = {};

  for (let i = 0; i < patternSegments.length; i++) {
    const pSegment = patternSegments[i];
    const aSegment = pathSegments[i];

    if (pSegment.startsWith(':')) {
      const paramName = pSegment.slice(1);
      try {
        params[paramName] = decodeURIComponent(aSegment);
      } catch {
        // Malformed percent-encoding (e.g. "%E0%A4%A"): treat as no match so the 404 screen renders
        return { matched: false, params: {} };
      }
    } else if (pSegment.toLowerCase() !== aSegment.toLowerCase()) {
      return { matched: false, params: {} };
    }
  }

  return { matched: true, params };
}

export const useRouter = (): RouterContextType => {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
};

const currentAddress = () => ({ path: window.location.pathname || '/', search: window.location.search });

export const useRouterState = () => {
  const [{ path, search }, setAddress] = useState(currentAddress);
  const [navigation, setNavigation] = useState(0);

  useEffect(() => {
    const handlePopState = () => {
      setAddress(currentAddress());
      setNavigation((n) => n + 1);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, replace = false) => {
    // A link to the screen already shown replaces its history entry, so Back is not needed twice.
    // A new entry remembers the address it was opened from (useSignInForm goes back to it).
    if (replace || new URL(to, window.location.origin).pathname === window.location.pathname) {
      window.history.replaceState(window.history.state, '', to);
    } else {
      const { pathname, search: query } = window.location;
      window.history.pushState({ from: pathname + query }, '', to);
    }
    setAddress(currentAddress());
    setNavigation((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const back = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/');
    }
  }, [navigate]);

  return { path, search, navigation, navigate, back };
};
