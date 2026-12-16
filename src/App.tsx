import { lazy, Suspense } from 'react';
import { Layout } from './components/Layout';
import { useAppRouter } from './hooks/useAppRouter';
import { useTheme } from './hooks/useTheme';
import { HomePage } from './pages/HomePage';

const LearnPage = lazy(() =>
  import('./pages/LearnPage').then((m) => ({ default: m.LearnPage }))
);
const MethodsPage = lazy(() =>
  import('./pages/MethodsPage').then((m) => ({ default: m.MethodsPage }))
);
const DatasetsPage = lazy(() =>
  import('./pages/DatasetsPage').then((m) => ({ default: m.DatasetsPage }))
);
const ModelsPage = lazy(() =>
  import('./pages/ModelsPage').then((m) => ({ default: m.ModelsPage }))
);
const NewsPage = lazy(() =>
  import('./pages/NewsPage').then((m) => ({ default: m.NewsPage }))
);
const HistoryPage = lazy(() =>
  import('./pages/HistoryPage').then((m) => ({ default: m.HistoryPage }))
);
const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const MethodDetailPage = lazy(() =>
  import('./pages/MethodDetailPage').then((m) => ({
    default: m.MethodDetailPage,
  }))
);
const NewsDetailPage = lazy(() =>
  import('./pages/NewsDetailPage').then((m) => ({
    default: m.NewsDetailPage,
  }))
);

function RouteLoadingFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
      Loading module...
    </div>
  );
}

export function App() {
  const { parsedRoute, navigate } = useAppRouter();
  const { theme, toggleTheme } = useTheme();
  const { base, slug } = parsedRoute;

  return (
    <Layout
      route={base}
      onNavigate={navigate}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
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
    </Layout>
  );
}

export default App;
