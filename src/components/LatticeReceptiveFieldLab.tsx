import { Layers, Radio, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MathTex } from './MathTex';

interface LatticeAtom {
  id: number;
  x: number;
  y: number;
}

type ArchitectureMode = 'mpnn' | 'local';

function createHexLattice(rattle: boolean): LatticeAtom[] {
  const a = 2.85;
  const atoms: LatticeAtom[] = [];
  let id = 0;

  for (let row = -4; row <= 4; row++) {
    for (let col = -5; col <= 5; col++) {
      const xBase = col * a + (row % 2 !== 0 ? a * 0.5 : 0);
      const yBase = row * a * (Math.sqrt(3) / 2);
      if (Math.hypot(xBase, yBase) > 13.0) continue;
      const dx = rattle ? 0.19 * Math.sin(id * 12.9898 + 1.3) : 0;
      const dy = rattle ? 0.19 * Math.cos(id * 78.233 + 0.7) : 0;
      atoms.push({ id, x: xBase + dx, y: yBase + dy });
      id++;
    }
  }
  return atoms;
}

export function LatticeReceptiveFieldLab() {
  const [rc, setRc] = useState<number>(3.5);
  const [layers, setLayers] = useState<number>(2);
  const [mode, setMode] = useState<ArchitectureMode>('mpnn');
  const [thermalRattle, setThermalRattle] = useState<boolean>(false);
  const atoms = useMemo(() => createHexLattice(thermalRattle), [thermalRattle]);

  const [centerIdx, setCenterIdx] = useState<number>(() => {
    const initial = createHexLattice(false);
    let best = 0;
    let bestDist = Infinity;
    initial.forEach((atom, i) => {
      const d = Math.hypot(atom.x, atom.y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  });
  const [themeTick, setThemeTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onThemeChange = () => setThemeTick((t) => t + 1);
    window.addEventListener('themechange', onThemeChange);
    return () => window.removeEventListener('themechange', onThemeChange);
  }, []);

  const graphStats = useMemo(() => {
    const n = atoms.length;
    const adj: number[][] = Array.from({ length: n }, () => []);
    let totalDirectedEdges = 0;

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const d = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y);
        if (d <= rc) {
          adj[i].push(j);
          adj[j].push(i);
          totalDirectedEdges += 2;
        }
      }
    }

    const effectiveHops = mode === 'local' ? 1 : layers;
    const hopDist = new Array<number>(n).fill(-1);
    const safeCenter = Math.min(centerIdx, Math.max(0, n - 1));
    hopDist[safeCenter] = 0;
    const queue: number[] = [safeCenter];
    let head = 0;

    while (head < queue.length) {
      const curr = queue[head++];
      if (hopDist[curr] >= effectiveHops) continue;
      for (const nb of adj[curr]) {
        if (hopDist[nb] === -1) {
          hopDist[nb] = hopDist[curr] + 1;
          queue.push(nb);
        }
      }
    }

    const activeEdges: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      if (hopDist[i] === -1 || hopDist[i] >= effectiveHops) continue;
      for (const j of adj[i]) {
        if (hopDist[j] !== -1 && hopDist[j] <= effectiveHops && i < j) {
          activeEdges.push([i, j]);
        }
      }
    }

    const oneHopCount = adj[safeCenter]?.length ?? 0;
    const receptiveCount = hopDist.filter((h) => h !== -1).length;
    const effectiveRadiusA = effectiveHops * rc;
    const haloScale3D = Math.pow(effectiveHops, 3);

    return {
      safeCenter,
      hopDist,
      activeEdges,
      oneHopCount,
      receptiveCount,
      totalDirectedEdges,
      effectiveRadiusA,
      haloScale3D,
      effectiveHops,
    };
  }, [atoms, rc, layers, mode, centerIdx]);

  const getTransform = useCallback((width: number, height: number) => {
    const span = 27.6;
    const scale = Math.min(width / span, height / (span * 0.86));
    return {
      scale,
      toPx: (wx: number, wy: number) => ({
        px: width / 2 + wx * scale,
        py: height / 2 - wy * scale,
      }),
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const draw = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = 340;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDark ? '#0f131b' : '#fcfbf8';
      ctx.fillRect(0, 0, width, height);

      const { scale, toPx } = getTransform(width, height);
      const centerAtom = atoms[graphStats.safeCenter];
      if (!centerAtom) return;
      const cp = toPx(centerAtom.x, centerAtom.y);

      if (graphStats.effectiveHops > 1) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cp.px, cp.py, graphStats.effectiveRadiusA * scale, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? 'rgba(56, 189, 248, 0.04)'
          : 'rgba(2, 132, 199, 0.045)';
        ctx.fill();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = isDark
          ? 'rgba(56, 189, 248, 0.42)'
          : 'rgba(2, 132, 199, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(cp.px, cp.py, rc * scale, 0, Math.PI * 2);
      ctx.fillStyle = isDark
        ? 'rgba(45, 212, 191, 0.08)'
        : 'rgba(13, 148, 136, 0.07)';
      ctx.fill();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = isDark ? '#2dd4bf' : '#0d9488';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      for (const [i, j] of graphStats.activeEdges) {
        const pi = toPx(atoms[i].x, atoms[i].y);
        const pj = toPx(atoms[j].x, atoms[j].y);
        const maxHop = Math.max(graphStats.hopDist[i], graphStats.hopDist[j]);
        ctx.strokeStyle =
          maxHop <= 1
            ? isDark
              ? 'rgba(45, 212, 191, 0.65)'
              : 'rgba(13, 148, 136, 0.6)'
            : isDark
            ? 'rgba(56, 189, 248, 0.35)'
            : 'rgba(2, 132, 199, 0.32)';
        ctx.lineWidth = maxHop <= 1 ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.moveTo(pi.px, pi.py);
        ctx.lineTo(pj.px, pj.py);
        ctx.stroke();
      }

      const hopColorsLight = ['#d97706', '#0d9488', '#0284c7', '#2563eb', '#475569'];
      const hopColorsDark = ['#f59e0b', '#2dd4bf', '#38bdf8', '#60a5fa', '#94a3b8'];
      const palette = isDark ? hopColorsDark : hopColorsLight;

      atoms.forEach((atom, idx) => {
        const p = toPx(atom.x, atom.y);
        const hop = graphStats.hopDist[idx];
        const inField = hop !== -1;

        ctx.beginPath();
        ctx.arc(p.px, p.py, hop === 0 ? 8.5 : inField ? 6.5 : 4.5, 0, Math.PI * 2);
        if (inField) {
          ctx.fillStyle = palette[Math.min(hop, palette.length - 1)];
          ctx.fill();
          ctx.lineWidth = hop === 0 ? 2 : 1.2;
          ctx.strokeStyle = isDark ? '#0f131b' : '#ffffff';
          ctx.stroke();
        } else {
          ctx.fillStyle = isDark
            ? 'rgba(148, 163, 184, 0.18)'
            : 'rgba(113, 113, 122, 0.22)';
          ctx.fill();
        }
      });

      ctx.fillStyle = isDark ? '#94a3b8' : '#71717a';
      ctx.font = '400 11px "Inter", sans-serif';
      ctx.fillText(
        'Click any atom to inspect its message-passing communication cone',
        14,
        height - 12
      );
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(container);
    return () => ro.disconnect();
  }, [atoms, graphStats, rc, themeTick, getTransform]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { toPx } = getTransform(rect.width, rect.height);

    let bestIdx = -1;
    let bestDist = 18;
    atoms.forEach((atom, idx) => {
      const p = toPx(atom.x, atom.y);
      const d = Math.hypot(p.px - px, p.py - py);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    if (bestIdx !== -1) {
      setCenterIdx(bestIdx);
    }
  };

  return (
    <div className="atlas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">Interactive Lab · Receptive Field</p>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Cutoff Radius (<MathTex tex="r_c" />), Message-Passing Depth (<MathTex tex="T" />) &amp; Locality
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            id="lattice-mode-mpnn"
            type="button"
            onClick={() => setMode('mpnn')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'mpnn'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#1a202c] dark:text-zinc-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Message-Passing GNN
          </button>
          <button
            id="lattice-mode-local"
            type="button"
            onClick={() => setMode('local')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'local'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#1a202c] dark:text-zinc-300'
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            Strictly Local (Allegro)
          </button>
        </div>
      </div>

      <div className="grid gap-4 border-b border-zinc-200 bg-zinc-50/70 px-4 py-3.5 sm:grid-cols-3 dark:border-[#232936] dark:bg-[#10141c]">
        <label className="flex flex-col gap-1.5 text-xs">
          <span className="flex justify-between font-medium text-zinc-700 dark:text-zinc-300">
            <span>
              Cutoff Radius <MathTex tex="r_c" />
            </span>
            <span className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
              {rc.toFixed(1)} <MathTex tex="\text{\AA}" />
            </span>
          </span>
          <input
            id="lattice-rc-slider"
            type="range"
            min={2.9}
            max={6.2}
            step={0.1}
            value={rc}
            onChange={(e) => setRc(parseFloat(e.target.value))}
            className="atlas-slider w-full"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs">
          <span className="flex justify-between font-medium text-zinc-700 dark:text-zinc-300">
            <span>
              Layers <MathTex tex="T" /> {mode === 'local' && '(frozen at 1-hop)'}
            </span>
            <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
              <MathTex tex={`T = ${layers}`} />
            </span>
          </span>
          <input
            id="lattice-layers-slider"
            type="range"
            min={1}
            max={4}
            step={1}
            value={layers}
            onChange={(e) => setLayers(parseInt(e.target.value, 10))}
            className="atlas-slider w-full"
          />
        </label>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => setThermalRattle((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              thermalRattle
                ? 'border-amber-500/40 bg-amber-50 text-amber-800 dark:border-amber-400/40 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-zinc-200 bg-white text-zinc-700 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {thermalRattle ? (
              <span>
                <MathTex tex="300\,\mathrm{K}" /> Rattle: ON
              </span>
            ) : (
              'Ideal Lattice'
            )}
          </button>
        </div>
      </div>

      <div ref={containerRef} className="w-full">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="block cursor-pointer"
          aria-label="2D Crystal lattice receptive field visualization"
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200 px-4 py-2.5 text-[11px] text-zinc-600 dark:border-[#232936] dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Target atom <MathTex tex="i" /> (Hop 0)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
          1-hop (<MathTex tex="r_{ij} \le r_c" />)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
          2-hop shell
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          3-hop+ shells
        </span>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-zinc-200 bg-zinc-200 sm:grid-cols-4 dark:border-[#232936] dark:bg-[#232936]">
        <div className="bg-white px-4 py-3 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            1-Hop Neighbors
          </div>
          <div className="font-mono text-base font-semibold tabular-nums text-teal-600 dark:text-teal-400">
            {graphStats.oneHopCount} atoms
          </div>
        </div>
        <div className="bg-white px-4 py-3 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Receptive Field <MathTex tex="|\mathcal{R}_T(i)|" />
          </div>
          <div className="font-mono text-base font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {graphStats.receptiveCount} / {atoms.length}
          </div>
        </div>
        <div className="bg-white px-4 py-3 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Effective Radius <MathTex tex="R_{\mathrm{eff}}" />
          </div>
          <div className="font-mono text-base font-semibold tabular-nums text-sky-600 dark:text-sky-400">
            {graphStats.effectiveRadiusA.toFixed(1)} <MathTex tex="\text{\AA}" />
          </div>
        </div>
        <div className="bg-white px-4 py-3 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            3D MPI Halo Volume
          </div>
          <div className="font-mono text-base font-semibold tabular-nums text-amber-600 dark:text-amber-400">
            <MathTex tex={`${graphStats.haloScale3D}\\times`} />{' '}
            <span className="text-[11px] font-normal text-zinc-500">
              ({mode === 'local' ? '1-hop' : `T=${layers}`})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
