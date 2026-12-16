import { lazy, Suspense } from 'react';
import { Layout } from './components/Layout';
import { RouteErrorBoundary } from './components/RouteErrorBoundary';
import { useAppRouter } from './hooks/useAppRouter';
import { useTheme } from './hooks/useTheme';
import { DatasetsPage } from './pages/DatasetsPage';
import { EventsPage } from './pages/EventsPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { MethodsPage } from './pages/MethodsPage';
import { ModelsPage } from './pages/ModelsPage';
import { NewsPage } from './pages/NewsPage';

async function loadWithRetry<M>(importer: () => Promise<M>): Promise<M> {
  try {
    const mod = await importer();
    try {
      sessionStorage.removeItem('potential-atlas-chunk-reloaded');
    } catch {
      // ignore storage restrictions
    }
    return mod;
  } catch (err) {
    const key = 'potential-atlas-chunk-reloaded';
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
        return new Promise<M>(() => {});
      }
    } catch {
      // fall through to RouteErrorBoundary
    }
    throw err;
  }
}

const MethodDetailPage = lazy(() =>
  loadWithRetry(() =>
    import('./pages/MethodDetailPage').then((m) => ({
      default: m.MethodDetailPage,
    }))
  )
);
const NewsDetailPage = lazy(() =>
  loadWithRetry(() =>
    import('./pages/NewsDetailPage').then((m) => ({
      default: m.NewsDetailPage,
    }))
  )
);

function RouteLoadingFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
      Loading deep-dive analysis...
    </div>
  );
}

export function App() {
  const { parsedRoute, navigate } = useAppRouter();
  const { theme, toggleTheme } = useTheme();
  const { base, slug, rawPath } = parsedRoute;

  return (
    <Layout
      route={base}
      onNavigate={navigate}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      <RouteErrorBoundary key={rawPath} onNavigate={navigate}>
        <Suspense fallback={<RouteLoadingFallback />}>
          {base === '/' && <HomePage onNavigate={navigate} />}
          {base === '/learn' && (
            <LearnPage
              key={slug ?? 'learn-root'}
              onNavigate={navigate}
              initialModuleId={slug}
            />
          )}
          {base === '/methods' &&
            (slug ? (
              <MethodDetailPage
                key={slug}
                methodId={slug}
                onNavigate={navigate}
              />
            ) : (
              <MethodsPage onNavigate={navigate} />
            ))}
          {base === '/datasets' && (
            <DatasetsPage
              key={slug ?? 'datasets-root'}
              onNavigate={navigate}
              initialSlug={slug}
            />
          )}
          {base === '/models' && (
            <ModelsPage
              key={slug ?? 'models-root'}
              onNavigate={navigate}
              initialModelId={slug}
            />
          )}
          {base === '/history' && (
            <HistoryPage
              key={slug ?? 'history-root'}
              onNavigate={navigate}
              initialSlug={slug}
            />
          )}
          {base === '/news' &&
            (slug ? (
              <NewsDetailPage key={slug} newsId={slug} onNavigate={navigate} />
            ) : (
              <NewsPage onNavigate={navigate} />
            ))}
          {base === '/events' && <EventsPage />}
        </Suspense>
      </RouteErrorBoundary>
    </Layout>
  );
}

export default App;
