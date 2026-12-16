import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Database,
  ExternalLink,
  Filter,
  FlaskConical,
  Gauge,
  GitBranch,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { MathTex, RichMathText } from '../components/MathTex';
import { METHOD_STRATEGIES } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import type { DiagnosticSymptom, MethodPillar } from '../types/content';

const PILLAR_META: {
  id: MethodPillar;
  shortLabel: string;
  num: string;
  accent: string;
  icon: typeof Database;
}[] = [
  {
    id: 'Dataset Collection & Curation',
    shortLabel: '1. Data & Curation',
    num: '01',
    accent: 'text-amber-600 dark:text-amber-400',
    icon: Database,
  },
  {
    id: 'Descriptors, Priors & Architectures',
    shortLabel: '2. Descriptors & Priors',
    num: '02',
    accent: 'text-teal-600 dark:text-teal-400',
    icon: Layers,
  },
  {
    id: 'Training, Pre-Training & Post-Training',
    shortLabel: '3. Training & Adaptation',
    num: '03',
    accent: 'text-amber-600 dark:text-amber-400',
    icon: Sparkles,
  },
  {
    id: 'Active Learning & Uncertainty',
    shortLabel: '4. Active Learning & UQ',
    num: '04',
    accent: 'text-teal-600 dark:text-teal-400',
    icon: Activity,
  },
  {
    id: 'Evaluation & Benchmarking',
    shortLabel: '5. Evaluation & Auditing',
    num: '05',
    accent: 'text-amber-600 dark:text-amber-400',
    icon: FlaskConical,
  },
];

const SYMPTOM_META: {
  id: DiagnosticSymptom;
  label: string;
  guidance: string;
  icon: typeof AlertTriangle;
}[] = [
  {
    id: 'md-blowup',
    label: 'MD Blows Up / Outliers',
    guidance:
      'Priority fix: enforce conservative -∇E forces, add short-range ZBL repulsion, sample non-equilibrium/high-T frames, and monitor extrapolation via QBC or MaxVol.',
    icon: AlertTriangle,
  },
  {
    id: 'poor-phonons',
    label: 'Soft Phonons / Elastic Error',
    guidance:
      'Priority fix: increase force loss weights, train/tune on normal-mode displacements, use C² smooth envelopes (eSEN), and validate second derivatives via κ_SRME.',
    icon: Activity,
  },
  {
    id: 'missing-long-range',
    label: 'Missing Charge / vdW / Spin',
    guidance:
      'Priority fix: augment local cutoffs with DFT-D3/MBD dispersion, QEq/LES/LODE electrostatics, or time-reversal equivariant spin degrees of freedom.',
    icon: Zap,
  },
  {
    id: 'forgetting-drift',
    label: 'Fine-Tuning Forgetting',
    guidance:
      'Priority fix: use multi-head replay, reEWC, or LoRA when adapting foundation models; align DFT functional/pseudopotential references or switch to Δ-ML.',
    icon: GitBranch,
  },
  {
    id: 'slow-inference',
    label: 'Too Slow for Scale',
    guidance:
      'Priority fix: step down to linear ACE/MTP on CPUs, non-equivariant transformers (Orb/PET-MAD), shallow-head UQ (DPOSE/LLPR), or distill a teacher foundation model.',
    icon: Gauge,
  },
  {
    id: 'data-redundancy',
    label: 'Redundant DFT Dataset',
    guidance:
      'Priority fix: deduplicate trajectories with FPS, CUR, or DIRECT embedding clustering, and gate new DFT calls with MaxVol D-optimality.',
    icon: Filter,
  },
];

export function MethodsPage({
  onNavigate,
}: {
  onNavigate: (route: AppRoute) => void;
}) {
  const [selectedPillar, setSelectedPillar] = useState<'All' | MethodPillar>('All');
  const [selectedSymptom, setSelectedSymptom] = useState<'All' | DiagnosticSymptom>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeSymptomMeta = SYMPTOM_META.find((s) => s.id === selectedSymptom);

  const filteredStrategies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return METHOD_STRATEGIES.filter((item) => {
      if (selectedPillar !== 'All' && item.pillar !== selectedPillar) return false;
      if (selectedSymptom !== 'All' && !item.symptoms.includes(selectedSymptom)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtopic.toLowerCase().includes(q) ||
        item.problem.toLowerCase().includes(q) ||
        item.mechanism.toLowerCase().includes(q) ||
        item.whenToUse.toLowerCase().includes(q) ||
        item.papers.some((p) => p.label.toLowerCase().includes(q))
      );
    });
  }, [selectedPillar, selectedSymptom, searchQuery]);

  const resetFilters = () => {
    setSelectedPillar('All');
    setSelectedSymptom('All');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="atlas-kicker">Practical MLIP Engineering Playbook</p>
        <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Improvement Strategies &amp; Methodology
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
          Choosing a stronger foundation backbone is rarely enough. Browse 25 vetted strategies across
          dataset curation, physical priors, post-training adaptation, active learning, and
          second-derivative auditing—complete with equations and landmark literature.
        </p>
      </div>

      {/* Interactive Symptom-to-Strategy Diagnostic Bar */}
      <section
        aria-label="Diagnostic symptom selector"
        className="mt-8 rounded-2xl border border-zinc-200/90 bg-white/90 p-5 shadow-sm dark:border-[#232936] dark:bg-[#131720]/90"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Diagnostic Triage
            </p>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              What failure mode are you trying to fix?
            </h2>
          </div>
          {(selectedSymptom !== 'All' || selectedPillar !== 'All' || searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-[#2b3344] dark:text-zinc-300 dark:hover:bg-[#1a202c]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSymptom('All')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedSymptom === 'All'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-[#2b3344] dark:bg-[#0e1218] dark:text-zinc-300 dark:hover:bg-[#181e29]'
            }`}
          >
            All Symptoms ({METHOD_STRATEGIES.length})
          </button>
          {SYMPTOM_META.map((sym) => {
            const Icon = sym.icon;
            const active = selectedSymptom === sym.id;
            return (
              <button
                key={sym.id}
                type="button"
                onClick={() =>
                  setSelectedSymptom((prev) => (prev === sym.id ? 'All' : sym.id))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-amber-600 text-white shadow-sm dark:bg-amber-500 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-amber-400/70 hover:text-zinc-900 dark:border-[#2b3344] dark:bg-[#0e1218] dark:text-zinc-300 dark:hover:border-amber-500/60 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {sym.label}
              </button>
            );
          })}
        </div>

        {activeSymptomMeta && (
          <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-100">
            <strong className="font-semibold">Triage Checklist: </strong>
            {activeSymptomMeta.guidance}
          </div>
        )}
      </section>

      {/* Pillar Filter Tabs & Keyword Search */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Methodology pillars">
          <button
            type="button"
            role="tab"
            aria-selected={selectedPillar === 'All'}
            onClick={() => setSelectedPillar('All')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedPillar === 'All'
                ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-zinc-950'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 dark:border-[#232936] dark:bg-[#131720] dark:text-zinc-300 dark:hover:text-zinc-50'
            }`}
          >
            All 5 Pillars
          </button>
          {PILLAR_META.map((pillar) => {
            const Icon = pillar.icon;
            const active = selectedPillar === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  setSelectedPillar((prev) => (prev === pillar.id ? 'All' : pillar.id))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 dark:border-[#232936] dark:bg-[#131720] dark:text-zinc-300 dark:hover:text-zinc-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {pillar.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ZBL, LoRA, LLPR, eSEN..."
            aria-label="Filter methodology strategies"
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none dark:border-[#232936] dark:bg-[#131720] dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Results count */}
      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          Showing <strong className="font-semibold text-zinc-800 dark:text-zinc-200">{filteredStrategies.length}</strong>{' '}
          of {METHOD_STRATEGIES.length} strategies
        </span>
        <span className="hidden sm:inline font-mono">
          Formulas rendered in KaTeX · Papers link to arXiv / DOI
        </span>
      </div>

      {/* Strategy Cards Grid */}
      {filteredStrategies.length > 0 ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {filteredStrategies.map((strategy) => {
            const pillarMeta = PILLAR_META.find((p) => p.id === strategy.pillar);
            const PillarIcon = pillarMeta?.icon ?? Layers;

            return (
              <article
                key={strategy.id}
                className="atlas-card flex min-w-0 flex-col justify-between p-5 sm:p-6"
              >
                <div className="min-w-0">
                  {/* Card Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider ${
                        pillarMeta?.accent ?? 'text-teal-600 dark:text-teal-400'
                      }`}
                    >
                      <PillarIcon className="h-3.5 w-3.5" />
                      {pillarMeta?.num} · {strategy.pillar}
                    </span>
                    <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-[#2a3242] dark:bg-[#0e1218] dark:text-zinc-400">
                      {strategy.subtopic}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="mt-2.5 font-serif text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/methods/${strategy.id}`)}
                      className="text-left transition-colors hover:text-teal-700 dark:hover:text-teal-300"
                    >
                      <RichMathText text={strategy.title} />
                    </button>
                  </h3>

                  {/* Problem & Mechanism */}
                  <div className="mt-3 space-y-2.5 text-xs leading-relaxed sm:text-[13px]">
                    <p className="text-zinc-600 dark:text-zinc-300">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        Failure Mode:{' '}
                      </span>
                      <RichMathText text={strategy.problem} />
                    </p>
                    <p className="text-zinc-700 dark:text-zinc-200">
                      <span className="font-semibold text-teal-700 dark:text-teal-400">
                        Core Strategy:{' '}
                      </span>
                      <RichMathText text={strategy.mechanism} />
                    </p>
                  </div>

                  {/* Optional KaTeX Formula Block */}
                  {strategy.formula && (
                    <div className="mt-3.5 max-w-full overflow-x-auto rounded-xl border border-zinc-200/80 bg-zinc-50/90 px-3.5 py-2.5 text-zinc-900 dark:border-[#232936] dark:bg-[#0c1017] dark:text-zinc-100">
                      <MathTex tex={strategy.formula} display />
                    </div>
                  )}
                </div>

                {/* Footer: When to use, Trade-off, Literature */}
                <div className="mt-4 min-w-0 space-y-3 border-t border-zinc-200/80 pt-3.5 dark:border-[#232936]">
                  <div className="grid gap-2.5 text-xs sm:grid-cols-2">
                    <div className="rounded-lg bg-zinc-50/80 p-2.5 dark:bg-[#0f131b]">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-teal-700 dark:text-teal-400">
                        When to use
                      </p>
                      <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                        <RichMathText text={strategy.whenToUse} />
                      </p>
                    </div>
                    <div className="rounded-lg bg-zinc-50/80 p-2.5 dark:bg-[#0f131b]">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        Watch-out / Trade-off
                      </p>
                      <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                        <RichMathText text={strategy.tradeoff} />
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Papers:
                    </span>
                    {strategy.papers.map((paper) => (
                      <a
                        key={paper.url + paper.label}
                        href={paper.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2b3344] dark:bg-[#161b24] dark:text-zinc-300 dark:hover:border-teal-500/50 dark:hover:text-teal-300"
                      >
                        <span>{paper.label}</span>
                        <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                      </a>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-[#1e2431]">
                    <span className="font-mono text-[10.5px] text-zinc-400">
                      Equations · Recipe · Cross-links · BibTeX
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/methods/${strategy.id}`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 transition-colors hover:text-teal-800 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
                    >
                      <span>Deep-Dive &amp; Recipe</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-zinc-300 bg-white/50 p-10 text-center dark:border-[#2b3344] dark:bg-[#131720]/50">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No strategies match this combination of symptom, pillar, and search query.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-700 dark:bg-teal-500 dark:text-zinc-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Show all {METHOD_STRATEGIES.length} strategies
          </button>
        </div>
      )}
    </div>
  );
}
