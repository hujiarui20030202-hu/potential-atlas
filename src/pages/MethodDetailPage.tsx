import { ArrowLeft } from 'lucide-react';
import { ExplainerDetailView } from '../components/ExplainerDetailView';
import { METHOD_STRATEGIES } from '../data';
import { METHOD_DETAIL_MAP } from '../data/details';
import type { AppRoute } from '../hooks/useAppRouter';

interface MethodDetailPageProps {
  methodId: string;
  onNavigate: (route: AppRoute) => void;
}

export function MethodDetailPage({ methodId, onNavigate }: MethodDetailPageProps) {
  const index = METHOD_STRATEGIES.findIndex((m) => m.id === methodId);
  const strategy = index >= 0 ? METHOD_STRATEGIES[index] : undefined;
  const detail = strategy ? METHOD_DETAIL_MAP[strategy.id] : undefined;

  if (!strategy || !detail) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="atlas-card space-y-4 p-8">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Method strategy not found
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            The strategy ID <code className="font-mono">{methodId}</code> does
            not exist in the methodology catalog.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/methods')}
            className="atlas-btn-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Methods &amp; Strategies
          </button>
        </div>
      </div>
    );
  }

  const prev = index > 0 ? METHOD_STRATEGIES[index - 1] : undefined;
  const next =
    index < METHOD_STRATEGIES.length - 1
      ? METHOD_STRATEGIES[index + 1]
      : undefined;

  return (
    <ExplainerDetailView
      kind="method"
      itemId={strategy.id}
      parentRoute="/methods"
      parentLabel="Methods & Strategies"
      categoryLabel={strategy.pillar}
      subtitleTags={[strategy.subtopic]}
      title={strategy.title}
      headerBadges={strategy.symptoms.map((s) => `Symptom: ${s}`)}
      headerActions={strategy.papers.map((p) => ({
        label: p.label,
        url: p.url,
      }))}
      detail={detail}
      prevItem={
        prev
          ? { id: prev.id, title: prev.title, route: `/methods/${prev.id}` }
          : undefined
      }
      nextItem={
        next
          ? { id: next.id, title: next.title, route: `/methods/${next.id}` }
          : undefined
      }
      onNavigate={onNavigate}
    />
  );
}
