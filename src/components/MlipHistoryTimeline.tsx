import { ArrowUpRight, BookOpen, Cpu, Database, FlaskConical, Newspaper } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TIMELINE_MILESTONES } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import type { TimelineTrack } from '../types/content';
import { MathTex, RichMathText } from './MathTex';

interface MlipHistoryTimelineProps {
  onNavigate: (route: AppRoute) => void;
}

const TRACKS: ('All' | TimelineTrack)[] = [
  'All',
  'Descriptors & Architectures',
  'Datasets & Benchmarks',
  'Long-Range & Active Learning',
];

function trackColor(track: TimelineTrack): string {
  switch (track) {
    case 'Descriptors & Architectures':
      return 'border-teal-300/70 bg-teal-50 text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300';
    case 'Datasets & Benchmarks':
      return 'border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300';
    case 'Long-Range & Active Learning':
      return 'border-sky-300/70 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300';
  }
}

export function MlipHistoryTimeline({ onNavigate }: MlipHistoryTimelineProps) {
  const [selectedTrack, setSelectedTrack] = useState<'All' | TimelineTrack>('All');
  const [activeId, setActiveId] = useState<string>('bp-acsf-2007');

  const filtered = useMemo(() => {
    if (selectedTrack === 'All') return TIMELINE_MILESTONES;
    return TIMELINE_MILESTONES.filter((m) => m.track === selectedTrack);
  }, [selectedTrack]);

  return (
    <section className="atlas-card min-w-0 p-5 sm:p-6 space-y-6">
      <div className="flex flex-col gap-3 border-b border-zinc-200/80 pb-4 lg:flex-row lg:items-end lg:justify-between dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">B2.5 · Interactive Conceptual History</p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-zinc-900 sm:text-2xl dark:text-zinc-50">
            Two Decades of Atomistic ML: 2007 → 2026
          </h2>
          <p className="mt-1.5 max-w-3xl text-xs sm:text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            Trace how local Behler–Parrinello descriptors and Gaussian Processes evolved into
            equivariant tensor GNNs, hundred-million-frame datasets, and distilled universal potentials.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TRACKS.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => setSelectedTrack(track)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                selectedTrack === track
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900 dark:border-[#232936] dark:bg-[#0f131b] dark:text-zinc-300'
              }`}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Spine */}
      <div className="relative space-y-4 pl-5 sm:pl-6 before:absolute before:bottom-2 before:left-2 before:top-2 before:w-px before:bg-zinc-200 dark:before:bg-[#273042]">
        {filtered.map((item) => {
          const expanded = activeId === item.id;
          return (
            <div key={item.id} className="relative min-w-0">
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
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] ${trackColor(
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

                {/* Internal Cross-Links */}
                <div
                  className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-zinc-100 dark:border-[#232936]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {item.links.methodId && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/methods/${item.links.methodId}`)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-teal-300"
                    >
                      <FlaskConical className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                      Method Explainer
                    </button>
                  )}
                  {item.links.datasetId && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/datasets/${item.links.datasetId}`)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-amber-500/60 hover:text-amber-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-amber-300"
                    >
                      <Database className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                      Inspect Dataset
                    </button>
                  )}
                  {item.links.modelId && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/models/${item.links.modelId}`)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-teal-300"
                    >
                      <Cpu className="h-3 w-3 text-teal-600 dark:text-teal-400" />
                      Inspect Model
                    </button>
                  )}
                  {item.links.newsId && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/news/${item.links.newsId}`)}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#161b24] dark:text-zinc-200 dark:hover:text-teal-300"
                    >
                      <Newspaper className="h-3 w-3 text-sky-600 dark:text-sky-400" />
                      Radar Deep-Dive
                    </button>
                  )}
                  {item.links.learnModule && (
                    <button
                      type="button"
                      onClick={() => onNavigate(`/learn/${item.links.learnModule}`)}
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
  );
}
