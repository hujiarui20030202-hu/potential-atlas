import { ArrowLeft } from 'lucide-react';
import { ExplainerDetailView, type DetailHeaderAction } from '../components/ExplainerDetailView';
import { NEWS_ITEMS } from '../data';
import { NEWS_DETAIL_MAP } from '../data/details';
import type { AppRoute } from '../hooks/useAppRouter';

interface NewsDetailPageProps {
  newsId: string;
  onNavigate: (route: AppRoute) => void;
}

export function NewsDetailPage({ newsId, onNavigate }: NewsDetailPageProps) {
  const index = NEWS_ITEMS.findIndex((n) => n.id === newsId);
  const item = index >= 0 ? NEWS_ITEMS[index] : undefined;
  const detail = item ? NEWS_DETAIL_MAP[item.id] : undefined;

  if (!item || !detail) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="atlas-card space-y-4 p-8">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Research Radar article not found
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            The radar entry <code className="font-mono">{newsId}</code> was not
            found.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/news')}
            className="atlas-btn-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Research Radar
          </button>
        </div>
      </div>
    );
  }

  const actions: DetailHeaderAction[] = [];
  if (item.arxivUrl) {
    actions.push({ label: 'Paper / Preprint', url: item.arxivUrl });
  }
  if (item.githubUrl) {
    actions.push({ label: 'GitHub Repository', url: item.githubUrl });
  }

  const prev = index > 0 ? NEWS_ITEMS[index - 1] : undefined;
  const next =
    index < NEWS_ITEMS.length - 1 ? NEWS_ITEMS[index + 1] : undefined;

  return (
    <ExplainerDetailView
      kind="news"
      itemId={item.id}
      parentRoute="/news"
      parentLabel="Research Radar"
      categoryLabel={`${item.category} · ${item.date}`}
      subtitleTags={item.domains}
      title={item.title}
      headerBadges={item.keyMetrics}
      headerActions={actions}
      detail={detail}
      prevItem={
        prev
          ? { id: prev.id, title: prev.title, route: `/news/${prev.id}` }
          : undefined
      }
      nextItem={
        next
          ? { id: next.id, title: next.title, route: `/news/${next.id}` }
          : undefined
      }
      onNavigate={onNavigate}
    />
  );
}
