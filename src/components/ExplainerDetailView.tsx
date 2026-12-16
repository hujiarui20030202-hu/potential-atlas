import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  FlaskConical,
  Link2,
  Quote,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
  DATASETS,
  METHOD_STRATEGIES,
  MODEL_SPECS,
  NEWS_ITEMS,
} from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import type { DetailExplainer, LearnModuleCode } from '../types/content';
import { computeIncomingLinks } from '../utils/crossLinks';
import { CodeBlock } from './CodeBlock';
import { GlossaryTerm } from './GlossaryTerm';
import { MathTex, RichMathText } from './MathTex';

const LEARN_MODULE_TITLES: Record<LearnModuleCode, string> = {
  '4.1': '4.1 MLIP Pipeline & Locality',
  '4.2': '4.2 Chemical Descriptors',
  '4.3': '4.3 Regression & Sparse GPR',
  '4.4': '4.4 ACE, GNNs & Long-Range',
  '4.5': '4.5 Datasets & Active Learning',
  '4.6': '4.6 Validation & Showcases',
};

const MODEL_MAP = Object.fromEntries(MODEL_SPECS.map((m) => [m.id, m]));
const DATASET_MAP = Object.fromEntries(DATASETS.map((d) => [d.id, d]));
const METHOD_MAP = Object.fromEntries(METHOD_STRATEGIES.map((m) => [m.id, m]));
const NEWS_MAP = Object.fromEntries(NEWS_ITEMS.map((n) => [n.id, n]));

const SECTION_ANCHORS = [
  { id: 'sec-tldr', label: 'TL;DR & Relevance' },
  { id: 'sec-intuition', label: 'Physics ↔ ML Intuition' },
  { id: 'sec-mechanics', label: 'Mechanism & Equations' },
  { id: 'sec-applicability', label: 'Use vs. Avoid' },
  { id: 'sec-recipe', label: 'Practical Recipe' },
  { id: 'sec-evidence', label: 'Evidence & Limits' },
  { id: 'sec-reading', label: 'Annotated Reading' },
];

export interface DetailHeaderAction {
  label: string;
  url: string;
}

export interface DetailSiblingNav {
  id: string;
  title: string;
  route: AppRoute;
}

interface ExplainerDetailViewProps {
  kind: 'method' | 'news';
  itemId: string;
  parentRoute: AppRoute;
  parentLabel: string;
  categoryLabel: string;
  title: string;
  subtitleTags?: string[];
  headerBadges?: string[];
  headerActions?: DetailHeaderAction[];
  detail: DetailExplainer;
  prevItem?: DetailSiblingNav;
  nextItem?: DetailSiblingNav;
  onNavigate: (route: AppRoute) => void;
}

export function ExplainerDetailView({
  kind,
  itemId,
  parentRoute,
  parentLabel,
  categoryLabel,
  title,
  subtitleTags = [],
  headerBadges = [],
  headerActions = [],
  detail,
  prevItem,
  nextItem,
  onNavigate,
}: ExplainerDetailViewProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedBibIdx, setCopiedBibIdx] = useState<number | null>(null);
  const [openBibIdx, setOpenBibIdx] = useState<number | null>(null);

  const directMethodSet = new Set(detail.connections.relatedMethodIds);
  const directNewsSet = new Set(detail.connections.relatedNewsIds);
  const incoming = computeIncomingLinks(
    kind,
    itemId,
    directMethodSet,
    directNewsSet
  );

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleCopyBibtex = async (bib: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(bib);
      setCopiedBibIdx(idx);
      window.setTimeout(() => setCopiedBibIdx(null), 1800);
    } catch {
      setCopiedBibIdx(null);
    }
  };

  const scrollToSection = (secId: string) => {
    const el = document.getElementById(secId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Breadcrumb + Copy URL */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
        >
          <button
            type="button"
            onClick={() => onNavigate(parentRoute)}
            className="inline-flex items-center gap-1 font-medium text-teal-700 transition-colors hover:underline dark:text-teal-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {parentLabel}
          </button>
          <span aria-hidden="true">/</span>
          <span className="truncate font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
            {categoryLabel}
          </span>
        </nav>

        <button
          type="button"
          onClick={handleCopyShareLink}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3140] dark:bg-[#141820] dark:text-zinc-300 dark:hover:text-teal-300"
        >
          {copiedUrl ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              Link copied
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" />
              Copy shareable link
            </>
          )}
        </button>
      </div>

      {/* Header Banner */}
      <header className="atlas-card mb-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-teal-50 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-teal-800 dark:bg-teal-950/50 dark:text-teal-300">
            {categoryLabel}
          </span>
          {subtitleTags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-[#2a3140] dark:bg-[#10141c] dark:text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          <RichMathText text={title} />
        </h1>

        {(headerBadges.length > 0 || headerActions.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-[#232936]">
            <div className="flex flex-wrap gap-1.5">
              {headerBadges.map((b) => (
                <span
                  key={b}
                  className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-[#1b212e] dark:text-zinc-300"
                >
                  <RichMathText text={b} />
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {headerActions.map((act) => (
                <a
                  key={act.url + act.label}
                  href={act.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3140] dark:bg-[#10141c] dark:text-zinc-200 dark:hover:text-teal-300"
                >
                  <span>{act.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main 2-Column Content Grid */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Left Main Deep-Dive Sections */}
        <main className="min-w-0 space-y-6">
          {/* 1. TL;DR & Why It Matters */}
          <section
            id="sec-tldr"
            className="atlas-card scroll-mt-24 space-y-4 p-6"
          >
            <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                TL;DR Takeaway
              </div>
              <p className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                <RichMathText text={detail.tldr} />
              </p>
            </div>

            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                Relevance &amp; Why It Matters
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                <RichMathText text={detail.whyItMatters} />
              </p>
            </div>
          </section>

          {/* 2. Physics <-> ML Intuition */}
          <section
            id="sec-intuition"
            className="atlas-card scroll-mt-24 space-y-2.5 p-6"
          >
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                Physics ↔ ML Intuition
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <RichMathText text={detail.intuition} />
            </p>
          </section>

          {/* 3. Mechanism & Mathematical Equations */}
          <section
            id="sec-mechanics"
            className="atlas-card scroll-mt-24 space-y-5 p-6"
          >
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              How It Works &amp; Key Equations
            </h2>

            <ol className="space-y-2.5">
              {detail.howItWorksSteps.map((step, i) => (
                <li
                  key={step}
                  className="flex gap-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-100 font-mono text-[11px] font-semibold text-zinc-700 dark:bg-[#1e2432] dark:text-zinc-300">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <RichMathText text={step} />
                  </span>
                </li>
              ))}
            </ol>

            {detail.keyEquations.map((eq) => (
              <div
                key={eq.label}
                className="min-w-0 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-[#232936] dark:bg-[#0f131b]"
              >
                <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {eq.label}
                </div>
                <div className="overflow-x-auto py-1 text-zinc-900 dark:text-zinc-100">
                  <MathTex tex={eq.tex} display />
                </div>
                {eq.symbols.length > 0 && (
                  <div className="mt-3 overflow-x-auto border-t border-zinc-200/70 pt-3 dark:border-[#232936]">
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y divide-zinc-200/60 dark:divide-[#1f2533]">
                        {eq.symbols.map((sym) => (
                          <tr key={sym.symbol}>
                            <td className="whitespace-nowrap py-1.5 pr-4 font-mono text-amber-800 dark:text-amber-300">
                              <MathTex tex={sym.symbol} />
                            </td>
                            <td className="py-1.5 text-zinc-600 dark:text-zinc-300">
                              <RichMathText text={sym.meaning} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* 4. When To Use vs. Avoid */}
          <section
            id="sec-applicability"
            className="grid scroll-mt-24 gap-4 sm:grid-cols-2"
          >
            <div className="atlas-card min-w-0 border-emerald-200/80 p-5 dark:border-emerald-900/40">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                When to Use
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                {detail.whenToUse.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>
                      <RichMathText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="atlas-card min-w-0 border-amber-200/80 p-5 dark:border-amber-900/40">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
                <XCircle className="h-4 w-4 shrink-0" />
                When to Avoid / Watchouts
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                {detail.whenNotToUse.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>
                      <RichMathText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 5. Practical Recipe & Code */}
          <section
            id="sec-recipe"
            className="atlas-card scroll-mt-24 space-y-4 p-6"
          >
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                Practical Practitioner Recipe
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <RichMathText text={detail.practicalRecipe.summary} />
            </p>
            <div className="space-y-1.5">
              {detail.practicalRecipe.hyperparameters.map((hp) => (
                <div
                  key={hp}
                  className="rounded-lg border border-zinc-200/80 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-[#232936] dark:bg-[#10141c] dark:text-zinc-300"
                >
                  <RichMathText text={hp} />
                </div>
              ))}
            </div>
            {detail.practicalRecipe.codeSnippet && (
              <div className="min-w-0 pt-2">
                <CodeBlock
                  filename={detail.practicalRecipe.codeSnippet.filename}
                  pipInstall={detail.practicalRecipe.codeSnippet.pipInstall}
                  code={detail.practicalRecipe.codeSnippet.code}
                />
              </div>
            )}
          </section>

          {/* 6. Quantitative Evidence & Limitations */}
          <section
            id="sec-evidence"
            className="atlas-card scroll-mt-24 space-y-4 p-6"
          >
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              Benchmark Evidence &amp; Known Limitations
            </h2>

            {detail.evidence.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-[#232936]">
                <table className="w-full min-w-[460px] text-left text-xs">
                  <thead className="bg-zinc-50 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:bg-[#10141c] dark:text-zinc-400">
                    <tr>
                      <th className="px-3 py-2.5">System / Task</th>
                      <th className="px-3 py-2.5">Metric</th>
                      <th className="px-3 py-2.5">Observed Result</th>
                      <th className="px-3 py-2.5">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-[#232936]">
                    {detail.evidence.map((row) => (
                      <tr
                        key={row.systemOrTask + row.metric}
                        className="text-zinc-700 dark:text-zinc-300"
                      >
                        <td className="px-3 py-2.5 font-medium text-zinc-900 dark:text-zinc-100">
                          <RichMathText text={row.systemOrTask} />
                        </td>
                        <td className="px-3 py-2.5">
                          <RichMathText text={row.metric} />
                        </td>
                        <td className="px-3 py-2.5">
                          <RichMathText text={row.result} />
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                          {row.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-[#232936] dark:bg-[#10141c]">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                Failure Modes &amp; Open Caveats
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {detail.limitations.map((lim) => (
                  <li key={lim} className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                    <span>
                      <RichMathText text={lim} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 7. Annotated Reading List & BibTeX */}
          <section
            id="sec-reading"
            className="atlas-card scroll-mt-24 space-y-4 p-6"
          >
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                Annotated Reading List &amp; BibTeX
              </h2>
            </div>

            <div className="space-y-3">
              {detail.annotatedReading.map((ref, idx) => (
                <div
                  key={ref.url + ref.title}
                  className="rounded-lg border border-zinc-200/90 bg-zinc-50/60 p-4 dark:border-[#232936] dark:bg-[#10141c]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                          {ref.tag}
                        </span>
                        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                          {ref.authorsYear}
                        </span>
                      </div>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 hover:text-teal-700 hover:underline dark:text-zinc-100 dark:hover:text-teal-300"
                      >
                        <span>
                          <RichMathText text={ref.title} />
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenBibIdx(openBibIdx === idx ? null : idx)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-zinc-300 dark:border-[#2a3140] dark:bg-[#141820] dark:text-zinc-300"
                      >
                        <Quote className="h-3 w-3" />
                        BibTeX
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyBibtex(ref.bibtex, idx)}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3140] dark:bg-[#141820] dark:text-zinc-300 dark:hover:text-teal-300"
                      >
                        {copiedBibIdx === idx ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Read for:{' '}
                    </strong>
                    <RichMathText text={ref.readFor} />
                  </p>

                  {openBibIdx === idx && (
                    <pre className="mt-3 overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-900 p-3 font-mono text-[11px] leading-relaxed text-zinc-100 dark:border-[#2b3344]">
                      {ref.bibtex}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Sequential Navigation */}
          <nav
            aria-label="Sequential entry navigation"
            className="flex flex-wrap items-center justify-between gap-3 pt-2"
          >
            {prevItem ? (
              <button
                type="button"
                onClick={() => onNavigate(prevItem.route)}
                className="atlas-btn-secondary max-w-full justify-start text-left text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  Prev: <RichMathText text={prevItem.title} />
                </span>
              </button>
            ) : (
              <div />
            )}
            {nextItem && (
              <button
                type="button"
                onClick={() => onNavigate(nextItem.route)}
                className="atlas-btn-secondary max-w-full justify-end text-right text-xs"
              >
                <span className="truncate">
                  Next: <RichMathText text={nextItem.title} />
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            )}
          </nav>
        </main>

        {/* Right Sticky Knowledge Graph & Jump Sidebar */}
        <aside className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:self-start">
          {/* Quick Section Jump */}
          <div className="atlas-card-muted p-4">
            <div className="atlas-kicker mb-2.5">On This Page</div>
            <div className="flex flex-col gap-1">
              {SECTION_ANCHORS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="rounded-md px-2 py-1 text-left text-xs text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-[#1a202c] dark:hover:text-zinc-50"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          {/* Connected Concepts & Cross-Links */}
          <div className="atlas-card p-4 space-y-4">
            <div className="atlas-kicker">Connected Concepts</div>

            {/* Glossary */}
            {detail.connections.glossaryIds.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Core Definitions (hover/tap)
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {detail.connections.glossaryIds.map((gId) => (
                    <GlossaryTerm key={gId} id={gId} />
                  ))}
                </div>
              </div>
            )}

            {/* Learn Modules */}
            {detail.connections.learnModules.length > 0 && (
              <div>
                <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                  <BookOpen className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                  Curriculum Chapters
                </div>
                <div className="flex flex-col gap-1.5">
                  {detail.connections.learnModules.map((mod) => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => onNavigate(`/learn/${mod}`)}
                      className="flex items-center justify-between rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-left text-xs font-medium text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#262e3e] dark:bg-[#10141c] dark:text-zinc-300 dark:hover:text-teal-300"
                    >
                      <span>{LEARN_MODULE_TITLES[mod] ?? mod}</span>
                      <ArrowRight className="h-3 w-3 shrink-0 opacity-70" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Related Models */}
            {detail.connections.relatedModelIds.length > 0 && (
              <div>
                <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                  <Cpu className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                  Foundation Models
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detail.connections.relatedModelIds.map((mId) => {
                    const model = MODEL_MAP[mId];
                    if (!model) return null;
                    return (
                      <button
                        key={mId}
                        type="button"
                        onClick={() => onNavigate(`/models/${mId}`)}
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-amber-500/60 hover:text-amber-800 dark:border-[#2a3140] dark:bg-[#151a24] dark:text-zinc-300 dark:hover:text-amber-300"
                      >
                        {model.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Related Datasets */}
            {detail.connections.relatedDatasetIds.length > 0 && (
              <div>
                <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                  <Database className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                  Benchmark &amp; Training Datasets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detail.connections.relatedDatasetIds.map((dId) => {
                    const ds = DATASET_MAP[dId];
                    if (!ds) return null;
                    return (
                      <button
                        key={dId}
                        type="button"
                        onClick={() => onNavigate(`/datasets/${dId}`)}
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3140] dark:bg-[#151a24] dark:text-zinc-300 dark:hover:text-teal-300"
                      >
                        {ds.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Related Methods */}
            {detail.connections.relatedMethodIds.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Related Strategies
                </div>
                <div className="flex flex-col gap-1.5">
                  {detail.connections.relatedMethodIds.map((rId) => {
                    const m = METHOD_MAP[rId];
                    if (!m) return null;
                    return (
                      <button
                        key={rId}
                        type="button"
                        onClick={() => onNavigate(`/methods/${rId}`)}
                        className="rounded-md border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-left text-[11px] leading-snug text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#232936] dark:bg-[#10141c] dark:text-zinc-300 dark:hover:text-teal-300"
                      >
                        <RichMathText text={m.title} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Related News */}
            {detail.connections.relatedNewsIds.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                  Research Radar Milestones
                </div>
                <div className="flex flex-col gap-1.5">
                  {detail.connections.relatedNewsIds.map((nId) => {
                    const n = NEWS_MAP[nId];
                    if (!n) return null;
                    return (
                      <button
                        key={nId}
                        type="button"
                        onClick={() => onNavigate(`/news/${nId}`)}
                        className="rounded-md border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-left text-[11px] leading-snug text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#232936] dark:bg-[#10141c] dark:text-zinc-300 dark:hover:text-teal-300"
                      >
                        <span className="mr-1.5 font-mono text-[10px] text-zinc-400">
                          {n.date}
                        </span>
                        <RichMathText text={n.title} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Computed Incoming Backlinks */}
            {(incoming.referencedByMethods.length > 0 ||
              incoming.referencedByNews.length > 0) && (
              <div className="border-t border-zinc-200 pt-3 dark:border-[#232936]">
                <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Referenced By (Incoming Links)
                </div>
                <div className="flex flex-col gap-1.5">
                  {incoming.referencedByMethods.map((ref) => (
                    <button
                      key={`in-m-${ref.id}`}
                      type="button"
                      onClick={() => onNavigate(`/methods/${ref.id}`)}
                      className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/70 px-2.5 py-1 text-left text-[11px] text-zinc-600 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2c3446] dark:bg-[#0f131b] dark:text-zinc-400 dark:hover:text-teal-300"
                    >
                      <span className="mr-1 font-mono text-[10px] text-teal-600 dark:text-teal-400">
                        Method:
                      </span>
                      <RichMathText text={ref.title} />
                    </button>
                  ))}
                  {incoming.referencedByNews.map((ref) => (
                    <button
                      key={`in-n-${ref.id}`}
                      type="button"
                      onClick={() => onNavigate(`/news/${ref.id}`)}
                      className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/70 px-2.5 py-1 text-left text-[11px] text-zinc-600 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2c3446] dark:bg-[#0f131b] dark:text-zinc-400 dark:hover:text-teal-300"
                    >
                      <span className="mr-1 font-mono text-[10px] text-amber-600 dark:text-amber-400">
                        Radar ({ref.date}):
                      </span>
                      <RichMathText text={ref.title} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
