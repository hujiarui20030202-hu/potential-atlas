import { useCallback, useEffect, useState } from 'react';

export type AppBaseRoute =
  | '/'
  | '/learn'
  | '/methods'
  | '/datasets'
  | '/models'
  | '/history'
  | '/news'
  | '/events';

export type AppRoute =
  | AppBaseRoute
  | `/learn/${string}`
  | `/methods/${string}`
  | `/datasets/${string}`
  | `/models/${string}`
  | `/history/${string}`
  | `/news/${string}`;

export interface ParsedRoute {
  base: AppBaseRoute;
  slug?: string;
  rawPath: string;
}

const VALID_BASE_ROUTES: ReadonlySet<string> = new Set<AppBaseRoute>([
  '/',
  '/learn',
  '/methods',
  '/datasets',
  '/models',
  '/history',
  '/news',
  '/events',
]);

function parseCandidate(raw: string): ParsedRoute {
  const withoutAnchor = raw.split('#')[0];
  const trimmed = withoutAnchor.replace(/\/+$/, '') || '/';
  const parts = trimmed.split('/').filter(Boolean);
  if (parts.length === 0) {
    return { base: '/', rawPath: '/' };
  }
  const baseCandidate = `/${parts[0]}`;
  if (VALID_BASE_ROUTES.has(baseCandidate)) {
    const slug =
      parts.length > 1 ? decodeURIComponent(parts.slice(1).join('/')) : undefined;
    return {
      base: baseCandidate as AppBaseRoute,
      slug,
      rawPath: slug ? `${baseCandidate}/${slug}` : baseCandidate,
    };
  }
  return { base: '/', rawPath: '/' };
}

function normalizeRoute(rawPath: string, rawHash: string): ParsedRoute {
  if (rawHash.startsWith('#/')) {
    return parseCandidate(rawHash.slice(1));
  }
  return parseCandidate(rawPath);
}

export function useAppRouter() {
  const [parsedRoute, setParsedRoute] = useState<ParsedRoute>(() =>
    normalizeRoute(window.location.pathname, window.location.hash)
  );

  useEffect(() => {
    const sync = () => {
      setParsedRoute(normalizeRoute(window.location.pathname, window.location.hash));
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    const clean = nextRoute === '/' ? '/' : nextRoute.replace(/\/+$/, '');
    const parsed = parseCandidate(clean);
    const baseHash = `#${parsed.rawPath}`;
    const targetHash = sectionId ? `${baseHash}#${sectionId}` : baseHash;
    try {
      if (window.location.hash !== targetHash) {
        window.history.pushState({}, '', targetHash);
      }
    } catch {
      // Safe fallback in restricted history contexts
    }
    setParsedRoute(parsed);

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

  return { route: parsedRoute.base, parsedRoute, navigate };
}
