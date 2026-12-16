import { useCallback, useEffect, useState } from 'react';

export type AppRoute = '/' | '/learn' | '/methods' | '/news' | '/models';

const VALID_ROUTES: ReadonlySet<string> = new Set([
  '/',
  '/learn',
  '/methods',
  '/news',
  '/models',
]);

function normalizeRoute(rawPath: string, rawHash: string): AppRoute {
  if (rawHash.startsWith('#/')) {
    const hashRoute = rawHash.slice(1).split('#')[0].replace(/\/+$/, '') || '/';
    if (VALID_ROUTES.has(hashRoute)) {
      return hashRoute as AppRoute;
    }
  }
  const clean = rawPath.replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.has(clean)) {
    return clean as AppRoute;
  }
  return '/';
}

export function useAppRouter() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname, window.location.hash)
  );

  useEffect(() => {
    const sync = () => {
      setRoute(normalizeRoute(window.location.pathname, window.location.hash));
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    const baseHash = nextRoute === '/' ? '#/' : `#${nextRoute}`;
    const targetHash = sectionId ? `${baseHash}#${sectionId}` : baseHash;
    try {
      if (window.location.hash !== targetHash) {
        window.history.pushState({}, '', targetHash);
      }
    } catch {
      // Safe fallback in restricted history contexts
    }
    setRoute(nextRoute);

    if (sectionId) {
      window.requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return { route, navigate };
}
