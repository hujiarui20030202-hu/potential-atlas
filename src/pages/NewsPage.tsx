import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Filter,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { RichMathText } from '../components/MathTex';
import { NEWS_ITEMS } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import type { NewsCategory, ResearchDomain } from '../types/content';

const CATEGORIES: ('All' | NewsCategory)[] = [
  'All',
  'Foundation Models',
  'Datasets',
  'Benchmarks',
  'Tooling',
];

const DOMAINS: ('All' | ResearchDomain)[] = [
  'All',
  'Materials',
  'Organics',
  'Catalysis',
];

function categoryBadgeStyle(cat: NewsCategory): string {
  switch (cat) {
    case 'Foundation Models':
      return 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/50';
    case 'Datasets':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50';
    case 'Benchmarks':
      return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/50';
    case 'Tooling':
      return 'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-[#1e2636] dark:text-zinc-200 dark:border-[#323d52]';
  }
}

export function NewsPage({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | NewsCategory>('All');
  const [domain, setDomain] = useState<'All' | ResearchDomain>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWS_ITEMS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (domain !== 'All' && !item.domains.includes(domain)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.whyItMatters.toLowerCase().includes(q) ||
        item.keyMetrics.some((m) => m.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, category, domain]);

  const hasFilters = query !== '' || category !== 'All' || domain !== 'All';

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setDomain('All');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      <header className="border-b border-zinc-200 pb-6 dark:border-[#232936]">
        <p className="atlas-kicker">News & Research Radar</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Models, Datasets, Benchmarks & MD Tooling
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
          Curated milestones shaping atomistic ML. Every card summarizes{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            why it matters for real simulations
          </span>{' '}
          and is read directly from{' '}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-[#181e29]">
            /data/news.json
          </code>
          .
        </p>
      </header>

      {/* Search & Filter Controls */}
      <section className="atlas-card p-4 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="news-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search papers, datasets, benchmarks (e.g., OMat24, LAMMPS, TorchSim)..."
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              Showing {filtered.length} of {NEWS_ITEMS.length}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#2a3242] dark:text-zinc-300 dark:hover:bg-[#1a202d]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-zinc-100 pt-3 md:flex-row md:items-center md:justify-between dark:border-[#232936]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Filter className="h-3 w-3" />
              Type:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#181f2b] dark:text-zinc-300 dark:hover:bg-[#212a3a]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Domain:
            </span>
            {DOMAINS.map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setDomain(dom)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  domain === dom
                    ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#181f2b] dark:text-zinc-300 dark:hover:bg-[#212a3a]'
                }`}
              >
                {dom}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Feed Cards */}
      {filtered.length > 0 ? (
        <section className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="atlas-card flex flex-col justify-between p-5 transition-colors hover:border-zinc-300 dark:hover:border-[#343f54]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${categoryBadgeStyle(
                        item.category
                      )}`}
                    >
                      {item.category}
                    </span>
                    {item.domains.map((dom) => (
                      <span
                        key={dom}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[10.5px] text-zinc-600 dark:bg-[#19202c] dark:text-zinc-400"
                      >
                        {dom}
                      </span>
                    ))}
                  </div>
                  <time className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {item.date}
                  </time>
                </div>

                <h2 className="mt-3 font-serif text-xl font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/news/${item.id}`)}
                    className="text-left transition-colors hover:text-teal-700 dark:hover:text-teal-300"
                  >
                    <RichMathText text={item.title} />
                  </button>
                </h2>

                <div className="mt-3 rounded-lg border border-zinc-100 bg-zinc-50/80 p-3 dark:border-[#232936] dark:bg-[#0f131b]">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    Why it matters
                  </span>
                  <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <RichMathText text={item.whyItMatters} />
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.keyMetrics.map((metric) => (
                    <span
                      key={metric}
                      className="rounded border border-zinc-200/80 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-[#262e3e] dark:text-zinc-300"
                    >
                      <RichMathText text={metric} />
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
                {item.arxivUrl && (
                  <a
                    href={item.arxivUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-teal-700 dark:text-zinc-200 dark:hover:text-teal-400"
                  >
                    arXiv Paper
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {item.githubUrl && (
                  <a
                    href={item.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    GitHub Repository
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate(`/news/${item.id}`)}
                  className="ml-auto inline-flex items-center gap-1 font-semibold text-teal-700 transition-colors hover:text-teal-800 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
                >
                  Read Full Analysis
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="atlas-card p-10 text-center space-y-3">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No research entries match your current filter combination.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="atlas-btn-secondary"
          >
            Reset all filters
          </button>
        </div>
      )}
    </div>
  );
}
