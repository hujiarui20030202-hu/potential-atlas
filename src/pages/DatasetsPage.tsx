import {
  ArrowRight,
  ArrowUpRight,
  Database,
  Filter,
  FlaskConical,
  History,
  Layers,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { BenchmarkSnapshot } from '../components/BenchmarkSnapshot';
import { RichMathText } from '../components/MathTex';
import { PeriodicTableHeatmap } from '../components/PeriodicTableHeatmap';
import { DATASETS } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import type { DatasetDomain } from '../types/content';

interface DatasetsPageProps {
  onNavigate: (route: AppRoute) => void;
  initialSlug?: string;
}

type SectionTab = 'all' | 'datasets' | 'benchmarks';

const DOMAINS: ('All' | DatasetDomain)[] = [
  'All',
  'Materials',
  'Molecules & Bio',
  'Catalysis & Interfaces',
  'Reactive',
];

function domainBadgeClass(domain: DatasetDomain): string {
  switch (domain) {
    case 'Materials':
      return 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300';
    case 'Molecules & Bio':
      return 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300';
    case 'Catalysis & Interfaces':
      return 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300';
    case 'Reactive':
      return 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300';
  }
}

export function DatasetsPage({ onNavigate, initialSlug }: DatasetsPageProps) {
  const [sectionTab, setSectionTab] = useState<SectionTab>('all');
  const [selectedDomain, setSelectedDomain] = useState<'All' | DatasetDomain>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedElements, setSelectedElements] = useState<number[]>([]);
  const [focusedDatasetId] = useState<string | undefined>(() =>
    initialSlug && DATASETS.some((d) => d.id === initialSlug)
      ? initialSlug
      : undefined
  );

  const toggleElement = (z: number) => {
    setSelectedElements((prev) =>
      prev.includes(z) ? prev.filter((item) => item !== z) : [...prev, z]
    );
  };

  const filteredDatasets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DATASETS.filter((ds) => {
      if (selectedDomain !== 'All' && ds.domain !== selectedDomain) return false;
      if (
        selectedElements.length > 0 &&
        !selectedElements.every((z) => ds.atomicNumbers.includes(z))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        ds.name.toLowerCase().includes(q) ||
        ds.levelOfTheory.toLowerCase().includes(q) ||
        ds.samplingStrategy.toLowerCase().includes(q) ||
        ds.typicalUse.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (focusedDatasetId) {
        if (a.id === focusedDatasetId) return -1;
        if (b.id === focusedDatasetId) return 1;
      }
      return b.frameCountNumeric - a.frameCountNumeric;
    });
  }, [selectedDomain, selectedElements, searchQuery, focusedDatasetId]);

  const showDatasets = sectionTab === 'all' || sectionTab === 'datasets';
  const showBenchmarks = sectionTab === 'all' || sectionTab === 'benchmarks';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-10">
      {/* Header */}
      <header className="border-b border-zinc-200 pb-6 dark:border-[#232936]">
        <p className="atlas-kicker">Research &amp; Reference Hub</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Datasets, Periodic-Table Coverage &amp; Benchmarks
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
          MLIP generalization is bounded by training-distribution diversity and DFT reference
          consistency. Audit 12 flagship DFT corpora, click elements on the periodic table, and inspect
          published Matbench Discovery / <code className="font-mono text-xs">κ_SRME</code>{' '}
          snapshots.
        </p>

        {/* Sub-view Switcher */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'All Datasets & Benchmarks'],
                ['datasets', `Datasets & Periodic Table (${DATASETS.length})`],
                ['benchmarks', 'Benchmark Snapshot'],
              ] as [SectionTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                id={`datasets-tab-${key}`}
                type="button"
                onClick={() => setSectionTab(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  sectionTab === key
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/history')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100/80 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300 dark:hover:bg-teal-900/50"
          >
            <History className="h-3.5 w-3.5" />
            <span>Open 2007–2026 History &amp; Future Horizons</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {showDatasets && (
        <div className="space-y-8">
          {/* B2.2 Periodic Table Heatmap */}
          <PeriodicTableHeatmap
            selectedElements={selectedElements}
            onToggleElement={toggleElement}
            onClearElements={() => setSelectedElements([])}
            highlightedDatasetId={focusedDatasetId}
          />

          {/* B2.1 Dataset Explorer Controls + Grid */}
          <section className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="atlas-kicker">B2.1 · Training Corpora Reference</p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-zinc-900 sm:text-2xl dark:text-zinc-50">
                  Atomistic ML Dataset Explorer
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    id="datasets-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter PBE, r²SCAN, OMol25..."
                    className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-100"
                  />
                </div>

                {(selectedDomain !== 'All' ||
                  selectedElements.length > 0 ||
                  searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDomain('All');
                      setSelectedElements([]);
                      setSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Filter className="h-3 w-3" /> Domain:
              </span>
              {DOMAINS.map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setSelectedDomain(dom)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedDomain === dom
                      ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-zinc-950'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
                  }`}
                >
                  {dom}
                </button>
              ))}
              <span className="ml-auto font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Showing {filteredDatasets.length} / {DATASETS.length} corpora
              </span>
            </div>

            {filteredDatasets.length > 0 ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {filteredDatasets.map((ds) => {
                  const isFocused = ds.id === focusedDatasetId;
                  return (
                    <article
                      key={ds.id}
                      id={`dataset-card-${ds.id}`}
                      className={`atlas-card flex min-w-0 flex-col justify-between p-5 ${
                        isFocused
                          ? 'border-amber-400 ring-2 ring-amber-400/30 dark:border-amber-500'
                          : ''
                      }`}
                    >
                      <div className="min-w-0 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${domainBadgeClass(
                                ds.domain
                              )}`}
                            >
                              {ds.domain}
                            </span>
                            <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10.5px] text-zinc-700 dark:bg-[#19202c] dark:text-zinc-300">
                              {ds.elementCount} elements
                            </span>
                            {isFocused && (
                              <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                                Highlighted
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            {ds.year} · {ds.organization}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-serif text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                            {ds.name}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-mono text-teal-700 dark:text-teal-400">
                            <span>Scale: {ds.structureCount}</span>
                            <span className="text-zinc-400">·</span>
                            <span>License: {ds.license}</span>
                          </div>
                        </div>

                        <div className="grid gap-2 text-xs sm:grid-cols-2">
                          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-2.5 dark:border-[#232936] dark:bg-[#0f131b]">
                            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                              Level of Theory
                            </div>
                            <div className="mt-1 font-medium text-zinc-800 dark:text-zinc-200">
                              <RichMathText text={ds.levelOfTheory} />
                            </div>
                          </div>
                          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-2.5 dark:border-[#232936] dark:bg-[#0f131b]">
                            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                              Labels / Targets
                            </div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {ds.targets.map((t) => (
                                <span
                                  key={t}
                                  className="rounded bg-white px-1.5 py-0.5 text-[10.5px] text-zinc-700 border border-zinc-200 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300"
                                >
                                  <RichMathText text={t} />
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5 text-xs leading-relaxed">
                          <p className="text-zinc-700 dark:text-zinc-300">
                            <strong className="text-teal-700 dark:text-teal-400">
                              Sampling &amp; Use:{' '}
                            </strong>
                            <RichMathText text={`${ds.samplingStrategy}. ${ds.typicalUse}`} />
                          </p>
                          <p className="text-zinc-600 dark:text-zinc-400">
                            <strong className="text-amber-700 dark:text-amber-400">
                              Watch-out:{' '}
                            </strong>
                            <RichMathText text={ds.watchouts} />
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
                        <div className="flex flex-wrap gap-1.5">
                          {ds.relatedMethodIds[0] && (
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate(`/methods/${ds.relatedMethodIds[0]}`)
                              }
                              className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-200"
                            >
                              <FlaskConical className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                              Method Note
                            </button>
                          )}
                          {ds.relatedModelIds[0] && (
                            <button
                              type="button"
                              onClick={() => onNavigate(`/models/${ds.relatedModelIds[0]}`)}
                              className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-amber-500/60 hover:text-amber-700 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-200"
                            >
                              <Layers className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                              Trained Model
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <a
                            href={ds.paperUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-teal-700 dark:text-zinc-200 dark:hover:text-teal-400"
                          >
                            Paper
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                          <a
                            href={ds.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline dark:text-teal-400"
                          >
                            <Database className="h-3 w-3" />
                            Data / Repo
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="atlas-card p-8 text-center text-sm text-zinc-500">
                No cataloged dataset contains all selected elements and filters simultaneously.
              </div>
            )}
          </section>
        </div>
      )}

      {/* B2.3 Benchmark Snapshot */}
      {showBenchmarks && <BenchmarkSnapshot onNavigate={onNavigate} />}
    </div>
  );
}
