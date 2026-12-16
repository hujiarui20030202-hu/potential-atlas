import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Cpu,
  Database,
  FlaskConical,
  Lightbulb,
  MousePointerClick,
  Newspaper,
  Sparkles,
  Target,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { MathTex, RichMathText } from '../components/MathTex';
import {
  FUTURE_HORIZONS,
  METHOD_STRATEGIES,
  TIMELINE_MILESTONES,
} from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import type {
  FutureHorizonCategory,
  TimelineMilestone,
  TimelineTrack,
} from '../types/content';

interface HistoryPageProps {
  onNavigate: (route: AppRoute) => void;
  initialSlug?: string;
}

const TRACKS: ('All' | TimelineTrack)[] = [
  'All',
  'Descriptors & Architectures',
  'Datasets & Benchmarks',
  'Long-Range & Active Learning',
];

const HORIZON_CATEGORIES: ('All' | FutureHorizonCategory)[] = [
  'All',
  'Quantum & Electronic',
  'Electrochemistry & Long-Range',
  'Scale & Sampling',
  'Reliability & UQ',
];

const ERA_BANDS = [
  {
    label: '2007–2016 · Local Descriptors & Kernels',
    startYear: 2007,
    endYear: 2016.5,
  },
  {
    label: '2017–2020 · GNNs & Complete Bases',
    startYear: 2016.5,
    endYear: 2020.5,
  },
  {
    label: '2021–2023 · Equivariant Tensor GNNs',
    startYear: 2020.5,
    endYear: 2023.5,
  },
  {
    label: '2024–2026 · 100M+ Foundation Era',
    startYear: 2023.5,
    endYear: 2026,
  },
];

const SHORT_DOT_LABELS: Record<string, string> = {
  'bp-acsf-2007': 'Behler ’07',
  'gap-soap-2010': 'GAP/SOAP ’10',
  'delta-ml-2015': 'Δ-ML ’15',
  'mtp-maxvol-2016': 'MTP/MaxVol ’16',
  'schnet-deepmd-2017': 'SchNet/DP ’17',
  'ace-completeness-2019': 'ACE ’19',
  'oc20-ani2x-2020': 'OC20/ANI ’20',
  'nequip-painn-4g-2021': 'NequIP/4G ’21',
  'mace-allegro-m3gnet-2022': 'MACE/Allegro ’22',
  'chgnet-matbench-2023': 'MPtrj/WBM ’23',
  'mace-mp0-sevennet-2024': 'MACE-MP0/7Net',
  'omat24-les-llpr-2024': 'OMat24/LES/LLPR',
  'esen-orbv3-kappa-2025': 'eSEN/Orb-v3',
  'uma-omol25-matpes-2025': 'UMA/OMol25',
  'torchsim-arena-2025': 'TorchSim/Arena',
  'compiled-distill-replay-2026': 'OAM/Distill ’26',
};

const YEAR_TICKS = [2007, 2010, 2013, 2016, 2019, 2021, 2023, 2025, 2026];

const METHOD_MAP = Object.fromEntries(METHOD_STRATEGIES.map((m) => [m.id, m]));

function trackBadgeClass(track: TimelineTrack): string {
  switch (track) {
    case 'Descriptors & Architectures':
      return 'border-teal-300/70 bg-teal-50 text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300';
    case 'Datasets & Benchmarks':
      return 'border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300';
    case 'Long-Range & Active Learning':
      return 'border-sky-300/70 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300';
  }
}

function trackDotColor(track: TimelineTrack, isActive: boolean): string {
  if (isActive) {
    return 'border-zinc-900 bg-teal-500 ring-4 ring-teal-500/25 dark:border-white dark:bg-teal-400';
  }
  switch (track) {
    case 'Descriptors & Architectures':
      return 'border-teal-600 bg-white hover:bg-teal-500 dark:border-teal-400 dark:bg-[#141820]';
    case 'Datasets & Benchmarks':
      return 'border-amber-600 bg-white hover:bg-amber-500 dark:border-amber-400 dark:bg-[#141820]';
    case 'Long-Range & Active Learning':
      return 'border-sky-600 bg-white hover:bg-sky-500 dark:border-sky-400 dark:bg-[#141820]';
  }
}

function horizonCategoryClass(cat: FutureHorizonCategory): string {
  switch (cat) {
    case 'Quantum & Electronic':
      return 'border-teal-300/70 bg-teal-50 text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300';
    case 'Electrochemistry & Long-Range':
      return 'border-sky-300/70 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300';
    case 'Scale & Sampling':
      return 'border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300';
    case 'Reliability & UQ':
      return 'border-rose-300/70 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300';
  }
}

interface AxisPositionedNode {
  milestone: TimelineMilestone;
  leftPct: number;
  stackIndex: number;
  stackCount: number;
}

export function HistoryPage({ onNavigate, initialSlug }: HistoryPageProps) {
  const [selectedTrack, setSelectedTrack] = useState<'All' | TimelineTrack>('All');
  const [directJumpMode, setDirectJumpMode] = useState(false);
  const [activeId, setActiveId] = useState<string>(() => {
    if (
      initialSlug &&
      TIMELINE_MILESTONES.some((m) => m.id === initialSlug)
    ) {
      return initialSlug;
    }
    return 'bp-acsf-2007';
  });
  const [horizonCat, setHorizonCat] = useState<'All' | FutureHorizonCategory>(
    'All'
  );

  const filteredMilestones = useMemo(() => {
    if (selectedTrack === 'All') return TIMELINE_MILESTONES;
    return TIMELINE_MILESTONES.filter((m) => m.track === selectedTrack);
  }, [selectedTrack]);

  const activeMilestone = useMemo(() => {
    return (
      filteredMilestones.find((m) => m.id === activeId) ??
      filteredMilestones[0] ??
      TIMELINE_MILESTONES[0]
    );
  }, [filteredMilestones, activeId]);

  const activeIdx = filteredMilestones.findIndex(
    (m) => m.id === activeMilestone?.id
  );

  const axisNodes: AxisPositionedNode[] = useMemo(() => {
    const byYear = new Map<number, TimelineMilestone[]>();
    for (const m of filteredMilestones) {
      const list = byYear.get(m.year) ?? [];
      list.push(m);
      byYear.set(m.year, list);
    }

    const res: AxisPositionedNode[] = [];
    for (const [year, items] of byYear.entries()) {
      const baseLeft = ((year - 2007) / (2026 - 2007)) * 100;
      items.forEach((milestone, stackIndex) => {
        res.push({
          milestone,
          leftPct: baseLeft,
          stackIndex,
          stackCount: items.length,
        });
      });
    }
    return res;
  }, [filteredMilestones]);

  const filteredHorizons = useMemo(() => {
    if (horizonCat === 'All') return FUTURE_HORIZONS;
    return FUTURE_HORIZONS.filter((h) => h.category === horizonCat);
  }, [horizonCat]);

  const handleAxisDotClick = (m: TimelineMilestone) => {
    setActiveId(m.id);
    if (directJumpMode && m.links.methodId) {
      onNavigate(`/methods/${m.links.methodId}`);
    }
  };

  const scrollToChronoCard = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(`chrono-milestone-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const activeMethod = activeMilestone?.links.methodId
    ? METHOD_MAP[activeMilestone.links.methodId]
    : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <header className="border-b border-zinc-200 pb-6 dark:border-[#232936]">
        <p className="atlas-kicker">Evolution &amp; Frontier Roadmap</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          MLIP Evolution (2007–2026) &amp; Future Horizons
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
          Trace how handcrafted local descriptors evolved into equivariant tensor architectures,
          hundred-million-frame datasets, and distilled universal potentials—then explore the major
          open physics and scaling challenges defining 2026–2030+.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {TRACKS.map((track) => (
              <button
                key={track}
                id={`history-track-${track.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedTrack === track
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
                }`}
              >
                {track}
              </button>
            ))}
          </div>

          <button
            id="history-direct-jump-toggle"
            type="button"
            onClick={() => setDirectJumpMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              directJumpMode
                ? 'border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-500/60 dark:bg-teal-950/50 dark:text-teal-300'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#2a3140] dark:bg-[#141820] dark:text-zinc-300'
            }`}
          >
            <MousePointerClick className="h-3.5 w-3.5" />
            <span>
              Dot Click Mode:{' '}
              <strong>
                {directJumpMode ? '1-Click Jump to Explainer' : 'Spotlight & Inspect'}
              </strong>
            </span>
          </button>
        </div>
      </header>

      {/* Section 1: Interactive 2007-2026 Horizontal Breakthrough Line */}
      <section className="atlas-card min-w-0 space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="atlas-kicker">Interactive Timeline Rail · 2007 → 2026</p>
            <h2 className="mt-1 font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Click Any Milestone Dot to Inspect or Jump to Its Method Explainer
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-teal-500 bg-teal-500/20" />
              Descriptors &amp; Models
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-amber-500 bg-amber-500/20" />
              Datasets &amp; Benchmarks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-sky-500 bg-sky-500/20" />
              Long-Range &amp; Active Learning
            </span>
          </div>
        </div>

        {/* Scrollable inner horizontal timeline axis */}
        <div className="min-w-0 overflow-x-auto pb-2">
          <div className="min-w-[880px] rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-10 pb-5 pt-4 dark:border-[#232936] dark:bg-[#0e1219]">
            {/* Top Era Bands */}
            <div className="relative mb-3 h-7 border-b border-dashed border-zinc-200 dark:border-[#252d3e]">
              {ERA_BANDS.map((era) => {
                const startPct = ((era.startYear - 2007) / 19) * 100;
                const widthPct =
                  ((era.endYear - era.startYear) / 19) * 100;
                return (
                  <div
                    key={era.label}
                    style={{ left: `${startPct}%`, width: `${widthPct}%` }}
                    className="absolute top-0 truncate border-l border-zinc-300/80 pl-2 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:border-[#303a4f] dark:text-zinc-400"
                  >
                    {era.label}
                  </div>
                );
              })}
            </div>

            {/* Interactive Dots Track (heights accommodate stacked multi-breakthrough years 2024/2025) */}
            <div className="relative h-48 select-none">
              {/* Baseline Line at bottom - 28px */}
              <div className="absolute bottom-8 left-0 right-0 h-0.5 rounded-full bg-zinc-300 dark:bg-[#2b3446]" />

              {/* Year ticks */}
              {YEAR_TICKS.map((yr) => {
                const leftPct = ((yr - 2007) / 19) * 100;
                return (
                  <div
                    key={yr}
                    style={{ left: `${leftPct}%` }}
                    className="absolute bottom-1 -translate-x-1/2 text-center"
                  >
                    <div className="mx-auto mb-1 h-2.5 w-px bg-zinc-300 dark:bg-[#384359]" />
                    <span className="font-mono text-[10.5px] font-semibold text-zinc-500 dark:text-zinc-400">
                      {yr}
                    </span>
                  </div>
                );
              })}

              {/* Interactive Dots on Axis */}
              {axisNodes.map(({ milestone, leftPct, stackIndex }) => {
                const isActive = activeMilestone?.id === milestone.id;
                const bottomPx = 32 + stackIndex * 46;
                const shortLabel =
                  SHORT_DOT_LABELS[milestone.id] ?? `${milestone.year}`;

                return (
                  <div
                    key={milestone.id}
                    style={{ left: `${leftPct}%`, bottom: `${bottomPx}px` }}
                    className="absolute -translate-x-1/2"
                  >
                    {/* Vertical connector stem down to axis line */}
                    {stackIndex === 0 && (
                      <div className="pointer-events-none absolute left-1/2 top-3.5 h-3 w-px -translate-x-1/2 bg-zinc-300 dark:bg-[#323c52]" />
                    )}
                    {stackIndex > 0 && (
                      <div className="pointer-events-none absolute left-1/2 top-3.5 h-10 w-px -translate-x-1/2 bg-zinc-300/70 dark:bg-[#323c52]" />
                    )}

                    <button
                      id={`timeline-dot-${milestone.id}`}
                      type="button"
                      onMouseEnter={() => setActiveId(milestone.id)}
                      onClick={() => handleAxisDotClick(milestone)}
                      aria-label={`${milestone.year}: ${milestone.title}`}
                      className="group relative flex flex-col items-center focus:outline-none"
                    >
                      <span
                        className={`mb-1 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[9.5px] font-medium transition-colors ${
                          isActive
                            ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-white/90 text-zinc-600 group-hover:text-zinc-900 dark:bg-[#141820]/90 dark:text-zinc-300 dark:group-hover:text-white'
                        }`}
                      >
                        {shortLabel}
                      </span>
                      <span
                        className={`block h-3.5 w-3.5 rounded-full border-2 transition-transform group-hover:scale-125 ${trackDotColor(
                          milestone.track,
                          isActive
                        )}`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Breakthrough Spotlight Panel */}
        {activeMilestone && (
          <div
            id="timeline-spotlight-card"
            className="rounded-xl border border-teal-500/40 bg-zinc-50/90 p-5 dark:border-teal-600/40 dark:bg-[#101520]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
                  {activeMilestone.year}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] ${trackBadgeClass(
                    activeMilestone.track
                  )}`}
                >
                  {activeMilestone.track}
                </span>
                <a
                  href={activeMilestone.paperUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-teal-700 hover:underline dark:text-teal-400"
                >
                  {activeMilestone.paperLabel}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activeIdx <= 0}
                  onClick={() => {
                    const prev = filteredMilestones[activeIdx - 1];
                    if (prev) setActiveId(prev.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-300"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={
                    activeIdx < 0 || activeIdx >= filteredMilestones.length - 1
                  }
                  onClick={() => {
                    const nxt = filteredMilestones[activeIdx + 1];
                    if (nxt) setActiveId(nxt.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-300"
                >
                  Next
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            <h3 className="mt-2.5 font-serif text-lg sm:text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {activeMilestone.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <RichMathText text={activeMilestone.paradigmShift} />
            </p>

            {activeMilestone.equation && (
              <div className="mt-3 max-w-full overflow-x-auto rounded-lg border border-zinc-200 bg-white px-3.5 py-2 dark:border-[#232936] dark:bg-[#0c1017]">
                <MathTex tex={activeMilestone.equation} display />
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 pt-3.5 dark:border-[#232936]">
              <div className="flex flex-wrap gap-2">
                {activeMilestone.links.methodId && (
                  <button
                    id="spotlight-method-cta"
                    type="button"
                    onClick={() =>
                      onNavigate(`/methods/${activeMilestone.links.methodId}`)
                    }
                    className="atlas-btn-primary px-3 py-1.5 text-xs"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>
                      Open Method Explainer
                      {activeMethod ? `: ${activeMethod.subtopic}` : ''}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {activeMilestone.links.learnModule && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/learn/${activeMilestone.links.learnModule}`)
                    }
                    className="atlas-btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Module {activeMilestone.links.learnModule}
                  </button>
                )}

                {activeMilestone.links.modelId && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/models/${activeMilestone.links.modelId}`)
                    }
                    className="atlas-btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <Cpu className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                    Model Spec
                  </button>
                )}

                {activeMilestone.links.datasetId && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/datasets/${activeMilestone.links.datasetId}`)
                    }
                    className="atlas-btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <Database className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Dataset
                  </button>
                )}

                {activeMilestone.links.newsId && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/news/${activeMilestone.links.newsId}`)
                    }
                    className="atlas-btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <Newspaper className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    Radar Deep-Dive
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => scrollToChronoCard(activeMilestone.id)}
                className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                Highlight in Archive ↓
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Synchronized Chronological Column Display */}
      <section className="atlas-card min-w-0 space-y-6 p-5 sm:p-6">
        <div className="border-b border-zinc-200/80 pb-4 dark:border-[#232936]">
          <p className="atlas-kicker">Chronological Archive · Column View</p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-zinc-900 sm:text-2xl dark:text-zinc-50">
            Year-by-Year Milestone Log ({filteredMilestones.length} entries)
          </h2>
        </div>

        <div className="relative space-y-4 pl-5 sm:pl-6 before:absolute before:bottom-2 before:left-2 before:top-2 before:w-px before:bg-zinc-200 dark:before:bg-[#273042]">
          {filteredMilestones.map((item) => {
            const expanded = activeMilestone?.id === item.id;
            return (
              <div
                key={item.id}
                id={`chrono-milestone-${item.id}`}
                className="relative min-w-0 scroll-mt-24"
              >
                <span
                  className={`absolute -left-5 sm:-left-6 top-4 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                    expanded
                      ? 'border-teal-600 bg-teal-500 dark:border-teal-400 dark:bg-teal-400'
                      : 'border-zinc-300 bg-white dark:border-[#344056] dark:bg-[#141820]'
                  }`}
                />

                <div
                  onClick={() => setActiveId(item.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                    expanded
                      ? 'border-teal-400/70 bg-zinc-50/90 dark:border-teal-600/60 dark:bg-[#101520]'
                      : 'border-zinc-200/80 bg-white hover:border-zinc-300 dark:border-[#232936] dark:bg-[#141820] dark:hover:border-[#344056]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
                        {item.year}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] ${trackBadgeClass(
                          item.track
                        )}`}
                      >
                        {item.track}
                      </span>
                    </div>
                    <a
                      href={item.paperUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-teal-700 hover:underline dark:text-teal-400"
                    >
                      {item.paperLabel}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>

                  <h3 className="mt-2 font-serif text-base font-semibold text-zinc-900 dark:text-zinc-50">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <RichMathText text={item.paradigmShift} />
                  </p>

                  {item.equation && (
                    <div className="mt-2.5 max-w-full overflow-x-auto rounded-lg border border-zinc-200/80 bg-white px-3 py-1.5 dark:border-[#232936] dark:bg-[#0c1017]">
                      <MathTex tex={item.equation} display />
                    </div>
                  )}

                  <div
                    className="mt-3 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-2.5 dark:border-[#232936]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.links.methodId && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/methods/${item.links.methodId}`)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-teal-300/70 bg-teal-50/70 px-2 py-1 text-[11px] font-medium text-teal-800 hover:bg-teal-100/80 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300"
                      >
                        <FlaskConical className="h-3 w-3" />
                        Method Explainer
                        <ArrowRight className="h-2.5 w-2.5" />
                      </button>
                    )}
                    {item.links.datasetId && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/datasets/${item.links.datasetId}`)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-amber-500/60 hover:text-amber-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-amber-300"
                      >
                        <Database className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                        Inspect Dataset
                      </button>
                    )}
                    {item.links.modelId && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/models/${item.links.modelId}`)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-teal-300"
                      >
                        <Cpu className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                        Inspect Model
                      </button>
                    )}
                    {item.links.newsId && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/news/${item.links.newsId}`)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-teal-300"
                      >
                        <Newspaper className="h-3 w-3 text-sky-600 dark:text-sky-400" />
                        Radar Deep-Dive
                      </button>
                    )}
                    {item.links.learnModule && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/learn/${item.links.learnModule}`)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-amber-500/60 hover:text-amber-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-amber-300"
                      >
                        <BookOpen className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                        Module {item.links.learnModule}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Future Horizons & Open Challenges (2026 -> 2030+) */}
      <section className="space-y-6">
        <div className="flex flex-col gap-3 border-b border-zinc-200 pb-5 lg:flex-row lg:items-end lg:justify-between dark:border-[#232936]">
          <div>
            <p className="atlas-kicker flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Future Visions · 2026 → 2030+
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-zinc-50">
              Open Challenges &amp; Next-Generation Directions
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm text-zinc-600 dark:text-zinc-300">
              Where ground-state DFT MLIPs hit physical limits today—and the architectures, datasets,
              and theoretical formulations actively being researched next.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {HORIZON_CATEGORIES.map((cat) => (
              <button
                key={cat}
                id={`horizon-filter-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                type="button"
                onClick={() => setHorizonCat(cat)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  horizonCat === cat
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {filteredHorizons.map((item) => (
            <article
              key={item.id}
              className="atlas-card flex min-w-0 flex-col justify-between p-5 sm:p-6"
            >
              <div className="min-w-0 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-medium ${horizonCategoryClass(
                      item.category
                    )}`}
                  >
                    {item.category}
                  </span>
                  <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[10.5px] font-medium text-zinc-600 dark:bg-[#1b2230] dark:text-zinc-300">
                    {item.horizonTag}
                  </span>
                </div>

                <h3 className="font-serif text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
                  {item.title}
                </h3>

                <div className="rounded-lg border border-teal-200/70 bg-teal-50/40 p-3 dark:border-teal-900/50 dark:bg-teal-950/20">
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                    <Sparkles className="h-3 w-3" />
                    Future Envision
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
                    <RichMathText text={item.envision} />
                  </p>
                </div>

                <div className="rounded-lg border border-amber-200/70 bg-amber-50/40 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <Target className="h-3 w-3" />
                    Challenge to Tackle
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
                    <RichMathText text={item.coreChallenge} />
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <Lightbulb className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                    Emerging Methodological Routes
                  </div>
                  <ul className="space-y-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {item.promisingRoutes.map((route) => (
                      <li key={route} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                        <span>
                          <RichMathText text={route} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {item.equation && (
                  <div className="max-w-full overflow-x-auto rounded-lg border border-zinc-200/80 bg-zinc-50/80 px-3 py-2 dark:border-[#232936] dark:bg-[#0d1118]">
                    <MathTex tex={item.equation} display />
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-3 border-t border-zinc-200/80 pt-3.5 dark:border-[#232936]">
                {item.relatedMethodIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Method Explainers:
                    </span>
                    {item.relatedMethodIds.map((mId) => {
                      const meth = METHOD_MAP[mId];
                      if (!meth) return null;
                      return (
                        <button
                          key={mId}
                          type="button"
                          onClick={() => onNavigate(`/methods/${mId}`)}
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-teal-300"
                        >
                          <FlaskConical className="h-2.5 w-2.5 text-teal-600 dark:text-teal-400" />
                          <span>{meth.subtopic}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Frontier Reading:
                  </span>
                  {item.articles.map((art) => (
                    <a
                      key={art.url + art.label}
                      href={art.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#10141c] dark:text-zinc-300 dark:hover:text-teal-300"
                    >
                      <span>{art.label}</span>
                      <ArrowUpRight className="h-2.5 w-2.5 opacity-70" />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
