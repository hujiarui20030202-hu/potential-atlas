import { ArrowUpRight, CheckCircle2, Code2, MinusCircle, Plus, Check, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CodeBlock } from '../components/CodeBlock';
import { RichMathText } from '../components/MathTex';
import { ModelCompareMatrix } from '../components/ModelCompareMatrix';
import { ModelWizard } from '../components/ModelWizard';
import { MODEL_SPECS } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import type { ModelSpec } from '../types/content';

type QuickFilter = 'all' | 'equivariant' | 'lammps' | 'permissive';

interface ModelsPageProps {
  onNavigate: (route: AppRoute) => void;
  initialModelId?: string;
}

export function ModelsPage({ onNavigate, initialModelId }: ModelsPageProps) {
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [search, setSearch] = useState('');
  const [recommendedIds, setRecommendedIds] = useState<string[]>([]);
  const [inspectedId, setInspectedId] = useState<string>(() =>
    initialModelId && MODEL_SPECS.some((m) => m.id === initialModelId)
      ? initialModelId
      : 'mace-mp-0'
  );
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    const defaults = ['mace-mp-0', 'orb-v3', 'uma'];
    if (
      initialModelId &&
      MODEL_SPECS.some((m) => m.id === initialModelId) &&
      !defaults.includes(initialModelId)
    ) {
      return [initialModelId, 'mace-mp-0', 'orb-v3'];
    }
    return defaults;
  });

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleLoadAse = (id: string) => {
    setInspectedId(id);
    const el = document.getElementById('ase-snippet-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MODEL_SPECS.filter((m) => {
      if (quickFilter === 'equivariant' && !m.equivariant) return false;
      if (quickFilter === 'lammps' && !m.supportsMultiGpuLammps) return false;
      if (quickFilter === 'permissive' && !m.permissiveCommercial) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.architectureType.toLowerCase().includes(q) ||
        m.trainingDataset.toLowerCase().includes(q) ||
        m.engineSupport.toLowerCase().includes(q)
      );
    });
  }, [quickFilter, search]);

  const inspectedModel: ModelSpec =
    MODEL_SPECS.find((m) => m.id === inspectedId) ?? MODEL_SPECS[0];

  const svgW = 540;
  const svgH = 260;
  const padL = 48;
  const padR = 24;
  const padT = 20;
  const padB = 38;
  const mapX = (speed: number) =>
    padL + ((speed - 4.5) / (10.0 - 4.5)) * (svgW - padL - padR);
  const mapY = (acc: number) =>
    padT + ((10.0 - acc) / (10.0 - 7.2)) * (svgH - padT - padB);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-10">
      <header className="border-b border-zinc-200 pb-6 dark:border-[#232936]">
        <p className="atlas-kicker">Model Explorer &amp; Selector</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Compare Universal MLIPs &amp; Generate ASE Workflows
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
          Contrast symmetry classes, force mechanisms, training distributions, licenses, and MD
          engine support across leading machine learning potentials in{' '}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-[#181e29]">
            /data/models.json
          </code>
          .
        </p>
      </header>

      {/* Wizard */}
      <ModelWizard onHighlightedIdsChange={setRecommendedIds} />

      {/* Speed vs Accuracy Pareto Explorer */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="atlas-card min-w-0 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <p className="atlas-kicker">Trade-Off Landscape</p>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Qualitative Throughput vs. Accuracy &amp; MD Stability
              </h2>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
                Equivariant
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Invariant / Reg.
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full min-w-[440px]"
              aria-label="Speed versus accuracy scatter plot of MLIPs"
            >
              {[7.5, 8.0, 8.5, 9.0, 9.5].map((tick) => {
                const y = mapY(tick);
                return (
                  <g key={`y-${tick}`}>
                    <line
                      x1={padL}
                      x2={svgW - padR}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      className="text-zinc-200 dark:text-zinc-800"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padL - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-zinc-500 font-mono text-[10px]"
                    >
                      {tick.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {[5, 6, 7, 8, 9, 10].map((tick) => {
                const x = mapX(tick);
                return (
                  <g key={`x-${tick}`}>
                    <line
                      x1={x}
                      x2={x}
                      y1={padT}
                      y2={svgH - padB}
                      stroke="currentColor"
                      className="text-zinc-200 dark:text-zinc-800"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={x}
                      y={svgH - padB + 14}
                      textAnchor="middle"
                      className="fill-zinc-500 font-mono text-[10px]"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <text
                x={(padL + svgW - padR) / 2}
                y={svgH - 6}
                textAnchor="middle"
                className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[10.5px]"
              >
                Relative Inference Throughput (Single-GPU Speed Score →)
              </text>
              <text
                x={14}
                y={(padT + svgH - padB) / 2}
                textAnchor="middle"
                transform={`rotate(-90 14 ${(padT + svgH - padB) / 2})`}
                className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[10.5px]"
              >
                Accuracy &amp; Stability →
              </text>

              {MODEL_SPECS.map((m) => {
                const cx = mapX(m.relativeSpeedScore);
                const cy = mapY(m.accuracyStabilityScore);
                const isInspected = m.id === inspectedModel.id;
                const isRec = recommendedIds.includes(m.id);
                const labelOffsetY =
                  m.id === 'mace-mp-0'
                    ? -11
                    : m.id === 'sevennet'
                    ? 15
                    : m.id === 'nequip'
                    ? 15
                    : -10;
                const shortName = m.name.split(' (')[0].split(' /')[0];

                return (
                  <g
                    key={m.id}
                    className="cursor-pointer"
                    onClick={() => setInspectedId(m.id)}
                  >
                    {isInspected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={11}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.6}
                        className="text-zinc-900 dark:text-zinc-100"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isRec ? 7 : 5.5}
                      className={
                        m.equivariant
                          ? 'fill-teal-500 stroke-white dark:stroke-[#141820]'
                          : 'fill-amber-500 stroke-white dark:stroke-[#141820]'
                      }
                      strokeWidth={1.5}
                    />
                    <text
                      x={cx}
                      y={cy + labelOffsetY}
                      textAnchor={cx > svgW - 85 ? 'end' : 'middle'}
                      className={`font-mono text-[10px] ${
                        isInspected
                          ? 'fill-zinc-950 font-semibold dark:fill-white'
                          : 'fill-zinc-600 dark:fill-zinc-300'
                      }`}
                    >
                      {shortName}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            Click any point in the Pareto plot or table row below to inspect its strengths, watchouts, and ASE code.
          </p>
        </div>

        {/* Selected Model Quick Inspector */}
        <div className="atlas-card min-w-0 p-5 flex flex-col justify-between lg:col-span-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="atlas-kicker">Model Inspector</p>
                <h2 className="font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {inspectedModel.name}
                </h2>
                <p className="text-xs text-teal-700 dark:text-teal-400">
                  <RichMathText text={inspectedModel.symmetryGroup} />
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleCompare(inspectedModel.id)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10.5px] font-medium transition-colors ${
                    compareIds.includes(inspectedModel.id)
                      ? 'border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300'
                  }`}
                >
                  {compareIds.includes(inspectedModel.id) ? (
                    <>
                      <Check className="h-3 w-3" /> In Compare
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3" /> Compare
                    </>
                  )}
                </button>
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-[#1b2230] dark:text-zinc-300">
                  {inspectedModel.year}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs leading-relaxed">
              <div className="rounded-lg bg-zinc-50 p-3 dark:bg-[#0f131b]">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Strengths
                </span>
                <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                  <RichMathText text={inspectedModel.strengths} />
                </p>
              </div>
              <div className="rounded-lg bg-zinc-50 p-3 dark:bg-[#0f131b]">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Graduate Watchouts
                </span>
                <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                  <RichMathText text={inspectedModel.watchouts} />
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-zinc-200/80 px-3 py-2 dark:border-[#232936]">
                <div className="font-mono text-[10px] uppercase text-zinc-500">
                  Receptive Field
                </div>
                <div className="mt-0.5 font-medium text-zinc-800 dark:text-zinc-200">
                  <RichMathText text={inspectedModel.receptiveField} />
                </div>
              </div>
              <div className="rounded-lg border border-zinc-200/80 px-3 py-2 dark:border-[#232936]">
                <div className="font-mono text-[10px] uppercase text-zinc-500">
                  Elements
                </div>
                <div className="mt-0.5 font-medium text-zinc-800 dark:text-zinc-200">
                  <RichMathText text={inspectedModel.elementsSupported} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4 border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
            <a
              href={inspectedModel.arxivUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-zinc-800 hover:text-teal-700 dark:text-zinc-200 dark:hover:text-teal-400"
            >
              arXiv Paper
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={inspectedModel.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
            >
              <Code2 className="h-3.5 w-3.5" />
              GitHub Repo
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* B2.4 Side-by-Side Comparison Matrix */}
      <ModelCompareMatrix
        compareIds={compareIds}
        onChangeCompareIds={setCompareIds}
        onInspectModel={handleLoadAse}
        onNavigate={onNavigate}
      />

      {/* Filterable Model Comparison Table */}
      <section className="atlas-card min-w-0 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#232936]">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', `All Models (${MODEL_SPECS.length})`],
                ['equivariant', 'Equivariant Only'],
                ['lammps', 'Multi-GPU LAMMPS'],
                ['permissive', 'Permissive License'],
              ] as [QuickFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                id={`models-filter-${key}`}
                type="button"
                onClick={() => setQuickFilter(key)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  quickFilter === key
                    ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#19202c] dark:text-zinc-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter models or datasets..."
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500 dark:border-[#232936] dark:bg-[#0f131b] dark:text-zinc-400">
                <th className="px-3 py-3 font-medium">Compare</th>
                <th className="px-4 py-3 font-medium">Model</th>
                <th className="px-4 py-3 font-medium">Architecture Type</th>
                <th className="px-4 py-3 font-medium">Equivariant</th>
                <th className="px-4 py-3 font-medium">Conservative Forces</th>
                <th className="px-4 py-3 font-medium">Training Dataset</th>
                <th className="px-4 py-3 font-medium">License</th>
                <th className="px-4 py-3 font-medium">ASE / LAMMPS Support</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-[#1f2634]">
              {filteredModels.map((m) => {
                const isInspected = m.id === inspectedModel.id;
                const isRecommended = recommendedIds.includes(m.id);
                const isCompared = compareIds.includes(m.id);
                return (
                  <tr
                    key={m.id}
                    onClick={() => setInspectedId(m.id)}
                    className={`cursor-pointer transition-colors ${
                      isInspected
                        ? 'bg-teal-50/70 dark:bg-teal-950/30'
                        : 'hover:bg-zinc-50 dark:hover:bg-[#19202c]/70'
                    }`}
                  >
                    <td
                      className="px-3 py-3.5 align-top"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCompare(m.id);
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`${isCompared ? 'Remove' : 'Add'} ${m.name} to comparison`}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10.5px] font-medium transition-colors ${
                          isCompared
                            ? 'border-teal-500 bg-teal-600 text-white dark:bg-teal-500 dark:text-zinc-950'
                            : 'border-zinc-200 bg-white text-zinc-600 hover:border-teal-400 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300'
                        }`}
                      >
                        {isCompared ? '✓' : '+'}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {m.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span>{m.organization}</span>
                        {isRecommended && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                            Wizard Match
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-zinc-700 dark:text-zinc-300">
                      {m.architectureType}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      {m.equivariant ? (
                        <span className="inline-flex items-center gap-1 font-mono text-teal-700 dark:text-teal-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Yes
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono text-zinc-500 dark:text-zinc-400">
                          <MinusCircle className="h-3.5 w-3.5" />
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <span className="font-mono text-zinc-800 dark:text-zinc-200">
                        {m.conservativeForces ? 'Yes' : 'No'}
                      </span>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        <RichMathText text={m.forceMechanism} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-zinc-700 dark:text-zinc-300">
                      <RichMathText text={m.trainingDataset} />
                    </td>
                    <td className="px-4 py-3.5 align-top font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                      {m.license}
                    </td>
                    <td className="px-4 py-3.5 align-top text-zinc-700 dark:text-zinc-300">
                      {m.engineSupport}
                    </td>
                  </tr>
                );
              })}
              {filteredModels.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-zinc-500">
                    No models match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Inspected Model Code Block */}
        <div
          id="ase-snippet-panel"
          className="border-t border-zinc-200 bg-zinc-50/70 p-5 dark:border-[#232936] dark:bg-[#0f131b]"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Selected Row ASE Snippet: {inspectedModel.name}
            </span>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              Click any table row above to inspect its Python starter script
            </span>
          </div>
          <CodeBlock
            pipInstall={inspectedModel.pipInstall}
            code={inspectedModel.aseSnippet}
            filename={`${inspectedModel.id}_example.py`}
          />
        </div>
      </section>
    </div>
  );
}
