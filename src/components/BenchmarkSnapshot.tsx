import { AlertTriangle, ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BENCHMARKS } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import { MathTex } from './MathTex';

interface BenchmarkSnapshotProps {
  onNavigate: (route: AppRoute) => void;
}

type MetricKey = 'f1' | 'kappaSrme' | 'daf' | 'rmsd';
type RegimeFilter = 'all' | 'non-compliant' | 'compliant';

const METRIC_INFO: Record<
  MetricKey,
  { label: string; higherIsBetter: boolean; unitHint: string; maxDomain: number }
> = {
  f1: {
    label: 'Convex Hull F1 ↑',
    higherIsBetter: true,
    unitHint: 'Matbench WBM crystal stability classification F1 (higher is better, max 1.0)',
    maxDomain: 1.0,
  },
  kappaSrme: {
    label: 'Phonon κ_SRME ↓',
    higherIsBetter: false,
    unitHint: 'Symmetric relative mean error in Wigner thermal conductivity (lower is better)',
    maxDomain: 1.8,
  },
  daf: {
    label: 'Discovery DAF ↑',
    higherIsBetter: true,
    unitHint: 'Discovery Acceleration Factor over random crystal search (higher is better)',
    maxDomain: 6.5,
  },
  rmsd: {
    label: 'Relaxed RMSD ↓',
    higherIsBetter: false,
    unitHint: 'Structure relaxation RMSD in Å against DFT equilibrium (lower is better)',
    maxDomain: 0.11,
  },
};

export function BenchmarkSnapshot({ onNavigate }: BenchmarkSnapshotProps) {
  const [metric, setMetric] = useState<MetricKey>('f1');
  const [regime, setRegime] = useState<RegimeFilter>('all');

  const meta = METRIC_INFO[metric];

  const rows = useMemo(() => {
    return BENCHMARKS.entries
      .filter((row) => {
        if (regime === 'compliant' && !row.compliantMPtrjOnly) return false;
        if (regime === 'non-compliant' && row.compliantMPtrjOnly) return false;
        return true;
      })
      .slice()
      .sort((a, b) => {
        const av = a[metric] ?? 0;
        const bv = b[metric] ?? 0;
        return meta.higherIsBetter ? bv - av : av - bv;
      });
  }, [metric, regime, meta.higherIsBetter]);

  return (
    <section className="atlas-card min-w-0 p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-zinc-200/80 pb-4 lg:flex-row lg:items-start lg:justify-between dark:border-[#232936]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="atlas-kicker">B2.3 · Published Benchmark Snapshot</span>
            <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[10.5px] font-medium text-teal-800 border border-teal-200 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300">
              Snapshot Date: {BENCHMARKS.snapshotDate}
            </span>
          </div>
          <h2 className="font-serif text-xl font-semibold text-zinc-900 sm:text-2xl dark:text-zinc-50">
            Matbench Discovery, Thermal Conductivity (<MathTex tex="\kappa_{\mathrm{SRME}}" />) &amp; Smoothness
          </h2>
          <p className="max-w-3xl text-xs sm:text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            {BENCHMARKS.summaryNote}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href={BENCHMARKS.sources[0].url}
            target="_blank"
            rel="noopener noreferrer"
            className="atlas-btn-secondary text-xs py-1.5 px-3"
          >
            Live Leaderboard
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Direct vs Conservative Lesson Banner */}
      <div className="rounded-xl border border-amber-300/60 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            Why single-metric rankings mislead: check <MathTex tex="\kappa_{\mathrm{SRME}}" /> alongside <MathTex tex="F_1" />
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/methods/phonons-thermal-elastic')}
            className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline dark:text-teal-300"
          >
            Read Second-Derivative Audit Method
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        <p className="mt-1">
          Compare <strong>ORB v2 MPtrj (Direct-Force)</strong> vs.{' '}
          <strong>eSEN-30M-MP (Conservative <MathTex tex="C^2" />)</strong>: both achieve strong{' '}
          <MathTex tex="F_1" /> on relaxations (<MathTex tex="0.765" /> vs. <MathTex tex="0.831" />), yet
          non-conservative direct force heads introduce Hessian discontinuities that push{' '}
          <MathTex tex="\kappa_{\mathrm{SRME}}" /> to <MathTex tex="1.725" /> compared to{' '}
          <MathTex tex="0.340" /> (and <MathTex tex="0.170" /> for OAM-pretrained eSEN).
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(METRIC_INFO) as MetricKey[]).map((key) => (
            <button
              key={key}
              id={`benchmark-metric-${key}`}
              type="button"
              onClick={() => setMetric(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                metric === key
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-300'
              }`}
            >
              {METRIC_INFO[key].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'All Checkpoints'],
              ['non-compliant', 'OAM / Multi-Dataset'],
              ['compliant', 'MPtrj-Only Compliant'],
            ] as [RegimeFilter, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setRegime(val)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                regime === val
                  ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-zinc-950'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
        Sorted by: {meta.unitHint}
      </p>

      {/* Bar Comparison Rows */}
      <div className="space-y-2.5">
        {rows.map((row) => {
          const val = row[metric] ?? 0;
          const pct = Math.min(100, Math.max(4, (val / meta.maxDomain) * 100));
          const barColor = !row.conservative
            ? 'bg-amber-500 dark:bg-amber-400'
            : row.compliantMPtrjOnly
            ? 'bg-sky-500 dark:bg-sky-400'
            : 'bg-teal-600 dark:bg-teal-400';

          return (
            <div
              key={row.modelName}
              className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 dark:border-[#232936] dark:bg-[#0f131b]"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                    {row.modelName}
                  </span>
                  <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 border border-zinc-200 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300">
                    {row.trainingSet}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      row.conservative
                        ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {row.conservative ? '-∇E Conservative' : 'Direct Force Head'}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    F1 {row.f1.toFixed(3)} · κ {row.kappaSrme.toFixed(3)} · DAF{' '}
                    {row.daf.toFixed(2)}
                  </span>
                  {row.modelId && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/models/${row.modelId}`)}
                      className="font-sans font-medium text-teal-700 hover:underline dark:text-teal-400"
                    >
                      Inspect →
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-[#1c2331]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-16 text-right font-mono text-xs font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {metric === 'rmsd' ? val.toFixed(4) : val.toFixed(3)}
                </span>
              </div>

              <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {row.arenaStabilityNote}{' '}
                <a
                  href={row.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-mono text-[10.5px] text-teal-700 hover:underline dark:text-teal-400"
                >
                  source
                  <ArrowUpRight className="h-2.5 w-2.5" />
                </a>
              </p>
            </div>
          );
        })}
      </div>

      {/* Sources Footer */}
      <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200/80 pt-3 text-[11px] text-zinc-500 dark:border-[#232936] dark:text-zinc-400">
        <span className="font-mono uppercase tracking-wider">Sources:</span>
        {BENCHMARKS.sources.map((src) => (
          <a
            key={src.url}
            href={src.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-0.5 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#141820] dark:hover:text-teal-300"
          >
            {src.label}
            <ArrowUpRight className="h-2.5 w-2.5" />
          </a>
        ))}
      </div>
    </section>
  );
}
