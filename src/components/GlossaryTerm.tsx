import { useEffect, useId, useRef, useState } from 'react';
import { GLOSSARY_MAP } from '../data';
import { MathTex, RichMathText } from './MathTex';

interface GlossaryTermProps {
  id: string;
  children?: React.ReactNode;
}

export function GlossaryTerm({ id, children }: GlossaryTermProps) {
  const entry = GLOSSARY_MAP[id];
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setPinned(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setPinned(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!entry) {
    return <span>{children ?? id}</span>;
  }

  return (
    <span
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={() => {
        if (!pinned) setOpen(true);
      }}
      onMouseLeave={() => {
        if (!pinned) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={() => {
          setPinned((prev) => {
            const next = !prev;
            setOpen(next);
            return next;
          });
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          if (!pinned) setOpen(false);
        }}
        className="inline cursor-help border-b border-dotted border-teal-600/70 font-medium text-teal-800 transition-colors hover:border-teal-700 hover:bg-teal-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-teal-400/60 dark:text-teal-300 dark:hover:border-teal-300 dark:hover:bg-teal-950/50"
      >
        {children ?? entry.term}
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2.5 block w-72 max-w-[85vw] -translate-x-1/2 rounded-xl border border-zinc-200 bg-white p-3.5 text-left text-xs leading-relaxed text-zinc-700 shadow-lg dark:border-[#2c3546] dark:bg-[#171c26] dark:text-zinc-200 sm:w-80"
        >
          <span className="mb-1.5 flex items-baseline justify-between gap-2 border-b border-zinc-100 pb-1.5 dark:border-[#252d3d]">
            <span className="font-semibold text-zinc-900 dark:text-zinc-50">
              {entry.term}
            </span>
            {entry.symbol && (
              <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] text-amber-700 dark:bg-[#0e1219] dark:text-amber-400">
                <MathTex tex={entry.symbol} />
              </span>
            )}
          </span>
          <span className="block text-zinc-700 dark:text-zinc-300">
            <RichMathText text={entry.shortDef} />
          </span>
          <span className="mt-2 block rounded-md bg-zinc-50 px-2.5 py-1.5 text-[11px] text-zinc-600 dark:bg-[#10141c] dark:text-zinc-400">
            <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
              Grad note:{' '}
            </strong>
            <RichMathText text={entry.gradNote} />
          </span>
        </span>
      )}
    </span>
  );
}
