import { Play, Pause, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface AtomNode {
  id: number;
  x: number;
  y: number;
  label: string;
}

type ClusterPresetKey = 'hex' | 'defect' | 'adsorbate';

const PRESETS: Record<
  ClusterPresetKey,
  { name: string; subtitle: string; atoms: AtomNode[] }
> = {
  hex: {
    name: 'Hex Cluster',
    subtitle: '7-atom 2D crystal seed near r₀ = 2^(1/6)σ',
    atoms: (() => {
      const r0 = Math.pow(2, 1 / 6);
      const list: AtomNode[] = [{ id: 0, x: 0, y: 0, label: '0' }];
      for (let k = 0; k < 6; k++) {
        const angle = (k * Math.PI) / 3;
        const jitter = k === 1 ? 0.14 : k === 4 ? -0.09 : 0;
        list.push({
          id: k + 1,
          x: (r0 + jitter) * Math.cos(angle),
          y: (r0 + jitter) * Math.sin(angle),
          label: String(k + 1),
        });
      }
      return list;
    })(),
  },
  defect: {
    name: 'Compressed Defect',
    subtitle: 'High-repulsion core illustrating steep ∂E/∂r forces',
    atoms: [
      { id: 0, x: -0.35, y: 0.08, label: '0' },
      { id: 1, x: 0.56, y: -0.05, label: '1' },
      { id: 2, x: 0.08, y: 0.96, label: '2' },
      { id: 3, x: -1.35, y: 0.72, label: '3' },
      { id: 4, x: -1.42, y: -0.52, label: '4' },
      { id: 5, x: -0.32, y: -1.12, label: '5' },
      { id: 6, x: 1.05, y: -1.08, label: '6' },
      { id: 7, x: 1.48, y: 0.62, label: '7' },
    ],
  },
  adsorbate: {
    name: 'Adsorbate Approach',
    subtitle: 'Drag top dimer across r_c to form surface bonds',
    atoms: [
      { id: 0, x: -1.68, y: -0.78, label: 'S1' },
      { id: 1, x: -0.56, y: -0.78, label: 'S2' },
      { id: 2, x: 0.56, y: -0.78, label: 'S3' },
      { id: 3, x: 1.68, y: -0.78, label: 'S4' },
      { id: 4, x: -1.12, y: -1.72, label: 'S5' },
      { id: 5, x: 0.0, y: -1.72, label: 'S6' },
      { id: 6, x: 1.12, y: -1.72, label: 'S7' },
      { id: 7, x: -0.45, y: 0.92, label: 'A1' },
      { id: 8, x: 0.58, y: 1.24, label: 'A2' },
    ],
  },
};

const R_SAFE = 0.84;
const U_SWITCH = 0.72;
const K_CORE = 140;

function ljCore(r: number): { v: number; dv: number } {
  if (r >= R_SAFE) {
    const invR = 1 / r;
    const invR6 = Math.pow(invR, 6);
    const invR12 = invR6 * invR6;
    const v = 4 * (invR12 - invR6);
    const dv = 4 * (-12 * invR12 * invR + 6 * invR6 * invR);
    return { v, dv };
  }
  const inv0 = 1 / R_SAFE;
  const inv06 = Math.pow(inv0, 6);
  const inv012 = inv06 * inv06;
  const v0 = 4 * (inv012 - inv06);
  const dv0 = 4 * (-12 * inv012 * inv0 + 6 * inv06 * inv0);
  const dr = r - R_SAFE;
  return {
    v: v0 + dv0 * dr + 0.5 * K_CORE * dr * dr,
    dv: dv0 + K_CORE * dr,
  };
}

function pairPotentialAndGrad(
  r: number,
  rc: number
): { v: number; dvdr: number } {
  if (r >= rc || r <= 1e-6) return { v: 0, dvdr: 0 };
  const { v: baseV, dv: baseDv } = ljCore(r);
  const u = r / rc;
  if (u <= U_SWITCH) {
    return { v: baseV, dvdr: baseDv };
  }
  const s = (u - U_SWITCH) / (1 - U_SWITCH);
  const s2 = s * s;
  const oneMinusS = 1 - s;
  const phi = 1 - 10 * s2 * s + 15 * s2 * s2 - 6 * s2 * s2 * s;
  const dphiDr =
    (-30 * s2 * oneMinusS * oneMinusS) / (rc * (1 - U_SWITCH));
  return {
    v: baseV * phi,
    dvdr: baseDv * phi + baseV * dphiDr,
  };
}

interface SystemTelemetry {
  totalEnergy: number;
  atomEnergies: number[];
  forces: { fx: number; fy: number; mag: number }[];
  edges: { i: number; j: number; r: number; v: number }[];
  rmsForce: number;
  maxForce: number;
  meanCoord: number;
  minPairDist: number;
}

function evaluateSystem(atoms: AtomNode[], rc: number): SystemTelemetry {
  const n = atoms.length;
  const atomEnergies = new Array<number>(n).fill(0);
  const fxArr = new Array<number>(n).fill(0);
  const fyArr = new Array<number>(n).fill(0);
  const edges: { i: number; j: number; r: number; v: number }[] = [];
  let totalEnergy = 0;
  let minPairDist = Infinity;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = atoms[i].x - atoms[j].x;
      const dy = atoms[i].y - atoms[j].y;
      const r = Math.hypot(dx, dy);
      if (r < minPairDist) minPairDist = r;
      if (r < rc && r > 1e-6) {
        const { v, dvdr } = pairPotentialAndGrad(r, rc);
        totalEnergy += v;
        atomEnergies[i] += 0.5 * v;
        atomEnergies[j] += 0.5 * v;
        const fMagOverR = -dvdr / r;
        const fx = fMagOverR * dx;
        const fy = fMagOverR * dy;
        fxArr[i] += fx;
        fyArr[i] += fy;
        fxArr[j] -= fx;
        fyArr[j] -= fy;
        edges.push({ i, j, r, v });
      }
    }
  }

  let sumSq = 0;
  let maxForce = 0;
  const forces = fxArr.map((fx, idx) => {
    const fy = fyArr[idx];
    const mag = Math.hypot(fx, fy);
    sumSq += mag * mag;
    if (mag > maxForce) maxForce = mag;
    return { fx, fy, mag };
  });

  return {
    totalEnergy,
    atomEnergies,
    forces,
    edges,
    rmsForce: Math.sqrt(sumSq / Math.max(1, n)),
    maxForce,
    meanCoord: (2 * edges.length) / Math.max(1, n),
    minPairDist: Number.isFinite(minPairDist) ? minPairDist : 0,
  };
}

export function HeroClusterCanvas() {
  const [preset, setPreset] = useState<ClusterPresetKey>('hex');
  const [atoms, setAtoms] = useState<AtomNode[]>(() =>
    PRESETS.hex.atoms.map((a) => ({ ...a }))
  );
  const [rc, setRc] = useState<number>(2.15);
  const [showForces, setShowForces] = useState<boolean>(true);
  const [showCutoff, setShowCutoff] = useState<boolean>(true);
  const [autoRelax, setAutoRelax] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<number>(0);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [themeTick, setThemeTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const telemetry = useMemo(() => evaluateSystem(atoms, rc), [atoms, rc]);

  useEffect(() => {
    const onThemeChange = () => setThemeTick((t) => t + 1);
    window.addEventListener('themechange', onThemeChange);
    return () => window.removeEventListener('themechange', onThemeChange);
  }, []);

  const stepRelax = useCallback(
    (steps = 1) => {
      setAtoms((prev) => {
        let next = prev.map((a) => ({ ...a }));
        for (let s = 0; s < steps; s++) {
          const evalRes = evaluateSystem(next, rc);
          const eta = 0.008;
          next = next.map((atom, idx) => {
            if (idx === draggingId) return atom;
            const f = evalRes.forces[idx];
            let dx = eta * f.fx;
            let dy = eta * f.fy;
            const stepNorm = Math.hypot(dx, dy);
            const maxStep = 0.05;
            if (stepNorm > maxStep) {
              dx = (dx / stepNorm) * maxStep;
              dy = (dy / stepNorm) * maxStep;
            }
            return {
              ...atom,
              x: Math.max(-2.7, Math.min(2.7, atom.x + dx)),
              y: Math.max(-2.0, Math.min(2.0, atom.y + dy)),
            };
          });
        }
        return next;
      });
    },
    [rc, draggingId]
  );

  useEffect(() => {
    if (!autoRelax) return;
    let rafId = 0;
    const tick = () => {
      stepRelax(2);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoRelax, stepRelax]);

  const handlePresetChange = (key: ClusterPresetKey) => {
    setAutoRelax(false);
    setPreset(key);
    setAtoms(PRESETS[key].atoms.map((a) => ({ ...a })));
    setSelectedId(key === 'adsorbate' ? 7 : 0);
  };

  const getTransform = useCallback((width: number, height: number) => {
    const worldW = 6.2;
    const worldH = 4.6;
    const scale = Math.min(width / worldW, height / worldH);
    return {
      scale,
      cx: width / 2,
      cy: height / 2,
      toPx: (wx: number, wy: number) => ({
        px: width / 2 + wx * scale,
        py: height / 2 - wy * scale,
      }),
      toWorld: (px: number, py: number) => ({
        wx: (px - width / 2) / scale,
        wy: -(py - height / 2) / scale,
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
      const bg = isDark ? '#0f131b' : '#fcfbf8';
      const subtleLine = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(24,24,27,0.08)';
      const textPrimary = isDark ? '#f4f4f5' : '#18181b';
      const textMuted = isDark ? '#94a3b8' : '#71717a';
      const amber = isDark ? '#f59e0b' : '#d97706';
      const teal = isDark ? '#2dd4bf' : '#0d9488';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const { scale, toPx } = getTransform(width, height);

      // Subtle origin crosshairs (no busy grid overlay)
      const origin = toPx(0, 0);
      ctx.strokeStyle = subtleLine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(origin.px - 14, origin.py);
      ctx.lineTo(origin.px + 14, origin.py);
      ctx.moveTo(origin.px, origin.py - 14);
      ctx.lineTo(origin.px, origin.py + 14);
      ctx.stroke();

      // Cutoff ring around selected/dragged atom
      const focusId = draggingId ?? selectedId;
      const focusAtom = atoms.find((a) => a.id === focusId) ?? atoms[0];
      if (showCutoff && focusAtom) {
        const p = toPx(focusAtom.x, focusAtom.y);
        const rPx = rc * scale;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.px, p.py, rPx, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? 'rgba(45, 212, 191, 0.045)'
          : 'rgba(13, 148, 136, 0.05)';
        ctx.fill();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = isDark
          ? 'rgba(45, 212, 191, 0.45)'
          : 'rgba(13, 148, 136, 0.45)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();

        // Cutoff label
        ctx.fillStyle = teal;
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText(
          `r_c = ${rc.toFixed(2)}σ`,
          p.px + rPx * 0.68,
          p.py - rPx * 0.68
        );
      }

      // Draw neighbor graph edges colored by repulsive vs attractive interaction
      for (const edge of telemetry.edges) {
        const a = atoms[edge.i];
        const b = atoms[edge.j];
        const pa = toPx(a.x, a.y);
        const pb = toPx(b.x, b.y);
        const taper = 1 - Math.min(1, Math.max(0, (edge.r / rc - 0.5) / 0.5));
        const isRepulsive = edge.r < 1.07;
        ctx.strokeStyle = isRepulsive
          ? isDark
            ? `rgba(245, 158, 11, ${0.4 + 0.55 * taper})`
            : `rgba(217, 119, 6, ${0.4 + 0.55 * taper})`
          : isDark
          ? `rgba(148, 163, 184, ${0.24 + 0.45 * taper})`
          : `rgba(63, 63, 70, ${0.22 + 0.42 * taper})`;
        ctx.lineWidth = isRepulsive ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.moveTo(pa.px, pa.py);
        ctx.lineTo(pb.px, pb.py);
        ctx.stroke();
      }

      // Draw conservative force vectors F_i = -∇E
      if (showForces) {
        for (let i = 0; i < atoms.length; i++) {
          const atom = atoms[i];
          const force = telemetry.forces[i];
          if (force.mag < 0.04) continue;
          const p = toPx(atom.x, atom.y);
          // Compressed log-linear scaling so huge repulsive forces stay readable
          const visualLen = Math.min(62, 12 * Math.log1p(force.mag * 1.4));
          const ux = force.fx / force.mag;
          const uy = -force.fy / force.mag; // canvas Y flips world Y
          const ex = p.px + ux * visualLen;
          const ey = p.py + uy * visualLen;

          ctx.strokeStyle = teal;
          ctx.fillStyle = teal;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          // Arrowhead
          const angle = Math.atan2(ey - p.py, ex - p.px);
          const head = 7;
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(
            ex - head * Math.cos(angle - Math.PI / 6),
            ey - head * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            ex - head * Math.cos(angle + Math.PI / 6),
            ey - head * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fill();
        }
      }

      // Draw atoms with local energy indicator ring
      atoms.forEach((atom, idx) => {
        const p = toPx(atom.x, atom.y);
        const isFocus = atom.id === focusId;
        const ei = telemetry.atomEnergies[idx];
        const radius = isFocus ? 14 : 12;

        // Subtle halo for selected atom
        if (isFocus) {
          ctx.beginPath();
          ctx.arc(p.px, p.py, radius + 5, 0, Math.PI * 2);
          ctx.strokeStyle = amber;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Core sphere
        ctx.beginPath();
        ctx.arc(p.px, p.py, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          ei > 0.2
            ? isDark
              ? '#78350f'
              : '#fef3c7'
            : isDark
            ? '#1e293b'
            : '#ffffff';
        ctx.fill();
        ctx.lineWidth = isFocus ? 2.2 : 1.6;
        ctx.strokeStyle = ei > 0.2 ? amber : isDark ? '#94a3b8' : '#3f3f46';
        ctx.stroke();

        ctx.fillStyle = textPrimary;
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(atom.label, p.px, p.py + 0.5);
      });

      // Corner hint
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = textMuted;
      ctx.font = '400 11px "Inter", sans-serif';
      ctx.fillText('Drag any atom to perturb coordinates R', 14, height - 12);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(container);
    return () => ro.disconnect();
  }, [
    atoms,
    rc,
    showForces,
    showCutoff,
    selectedId,
    draggingId,
    telemetry,
    themeTick,
    getTransform,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { toPx } = getTransform(rect.width, rect.height);

    let closestId: number | null = null;
    let bestDist = 24;
    for (const atom of atoms) {
      const p = toPx(atom.x, atom.y);
      const d = Math.hypot(p.px - px, p.py - py);
      if (d < bestDist) {
        bestDist = d;
        closestId = atom.id;
      }
    }

    if (closestId !== null) {
      setAutoRelax(false);
      setSelectedId(closestId);
      setDraggingId(closestId);
      canvas.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingId === null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { toWorld } = getTransform(rect.width, rect.height);
    const { wx, wy } = toWorld(px, py);

    setAtoms((prev) =>
      prev.map((a) =>
        a.id === draggingId
          ? {
              ...a,
              x: Math.max(-2.7, Math.min(2.7, wx)),
              y: Math.max(-2.0, Math.min(2.0, wy)),
            }
          : a
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingId !== null) {
      try {
        canvasRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
      setDraggingId(null);
    }
  };

  // Build SVG path for pairwise potential curve V(r) over r in [0.92, 3.25]
  const ljCurve = useMemo(() => {
    const w = 320;
    const h = 88;
    const padL = 26;
    const padR = 10;
    const padT = 10;
    const padB = 18;
    const rMinPlot = 0.94;
    const rMaxPlot = 3.3;
    const vMin = -1.2;
    const vMax = 2.0;

    const mapX = (r: number) =>
      padL + ((r - rMinPlot) / (rMaxPlot - rMinPlot)) * (w - padL - padR);
    const mapY = (v: number) => {
      const clamped = Math.max(vMin, Math.min(vMax, v));
      return padT + ((vMax - clamped) / (vMax - vMin)) * (h - padT - padB);
    };

    const pts: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const r = rMinPlot + (i / 90) * (rMaxPlot - rMinPlot);
      const { v } = pairPotentialAndGrad(r, rc);
      pts.push(`${i === 0 ? 'M' : 'L'}${mapX(r).toFixed(1)},${mapY(v).toFixed(1)}`);
    }

    const r0 = Math.pow(2, 1 / 6);
    const rMinLive = Math.max(rMinPlot, Math.min(rMaxPlot, telemetry.minPairDist));
    const vMinLive = pairPotentialAndGrad(rMinLive, rc).v;

    return {
      w,
      h,
      path: pts.join(' '),
      zeroY: mapY(0),
      rcX: mapX(rc),
      r0X: mapX(r0),
      rMinX: mapX(rMinLive),
      rMinY: mapY(vMinLive),
      padL,
      padR,
      padB,
    };
  }, [rc, telemetry.minPairDist]);

  return (
    <div className="atlas-card overflow-hidden">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">Interactive Sandbox</p>
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {PRESETS[preset].subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {(Object.keys(PRESETS) as ClusterPresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetChange(key)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                preset === key
                  ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#1a202c] dark:text-zinc-300 dark:hover:bg-[#232b3b]'
              }`}
            >
              {PRESETS[key].name}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Canvas */}
      <div ref={containerRef} className="relative w-full">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block touch-none cursor-grab active:cursor-grabbing"
          aria-label="Interactive 2D Lennard-Jones atomic cluster canvas"
        />
      </div>

      {/* Live Telemetry Bar (Energy Amber, Forces Teal) */}
      <div className="grid grid-cols-2 gap-px border-t border-b border-zinc-200 bg-zinc-200 sm:grid-cols-4 dark:border-[#232936] dark:bg-[#232936]">
        <div className="bg-white px-3.5 py-2.5 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Energy E
          </div>
          <div className="font-mono text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
            {telemetry.totalEnergy.toFixed(3)} ε
          </div>
        </div>
        <div className="bg-white px-3.5 py-2.5 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Max Force |F|
          </div>
          <div className="font-mono text-sm font-semibold tabular-nums text-teal-600 dark:text-teal-400">
            {telemetry.maxForce.toFixed(2)} ε/σ
          </div>
        </div>
        <div className="bg-white px-3.5 py-2.5 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Graph Edges |E|
          </div>
          <div className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {telemetry.edges.length}{' '}
            <span className="text-[11px] font-normal text-zinc-500">
              (⟨z⟩={telemetry.meanCoord.toFixed(1)})
            </span>
          </div>
        </div>
        <div className="bg-white px-3.5 py-2.5 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            RMS Force
          </div>
          <div className="font-mono text-sm font-semibold tabular-nums text-teal-600 dark:text-teal-400">
            {telemetry.rmsForce.toFixed(2)} ε/σ
          </div>
        </div>
      </div>

      {/* Controls & Pair Potential Curve */}
      <div className="space-y-3 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex flex-1 flex-col gap-1.5 text-xs">
            <span className="flex items-center justify-between font-medium text-zinc-700 dark:text-zinc-300">
              <span>Cutoff Radius (r_c)</span>
              <span className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
                {rc.toFixed(2)} σ
              </span>
            </span>
            <input
              id="hero-cutoff-slider"
              type="range"
              min={1.35}
              max={3.2}
              step={0.05}
              value={rc}
              onChange={(e) => setRc(parseFloat(e.target.value))}
              className="atlas-slider w-full"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="hero-relax-step-btn"
              type="button"
              onClick={() => {
                setAutoRelax(false);
                stepRelax(6);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600/30 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-400/30 dark:bg-teal-950/40 dark:text-teal-300 dark:hover:bg-teal-950/70"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Relax Step (-η∇E)
            </button>
            <button
              type="button"
              onClick={() => setAutoRelax((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#191f2b] dark:text-zinc-200 dark:hover:bg-[#212938]"
            >
              {autoRelax ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-amber-500" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-teal-500" />
                  Auto-Relax
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange(preset)}
              aria-label="Reset cluster positions"
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Toggles + Mini Pair Potential V(r) SVG */}
        <div className="flex flex-col gap-3 rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#232936] dark:bg-[#0f131b]">
          <div className="space-y-1.5 text-xs">
            <div className="font-medium text-zinc-800 dark:text-zinc-200">
              Smoothed Pair Potential V(r) · φ(r/r_c)
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-zinc-600 dark:text-zinc-400">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showForces}
                  onChange={(e) => setShowForces(e.target.checked)}
                  className="rounded accent-teal-600"
                />
                Force vectors (-∇E)
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCutoff}
                  onChange={(e) => setShowCutoff(e.target.checked)}
                  className="rounded accent-teal-600"
                />
                Cutoff ring (r_c)
              </label>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Closest pair r_min ={' '}
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {telemetry.minPairDist.toFixed(2)}σ
              </span>{' '}
              (r₀ = 1.12σ)
            </p>
          </div>

          <svg
            viewBox={`0 0 ${ljCurve.w} ${ljCurve.h}`}
            className="h-20 w-full max-w-[280px] shrink-0 overflow-visible"
            aria-label="Pairwise smoothed Lennard-Jones curve"
          >
            {/* V = 0 axis */}
            <line
              x1={ljCurve.padL}
              x2={ljCurve.w - ljCurve.padR}
              y1={ljCurve.zeroY}
              y2={ljCurve.zeroY}
              stroke="currentColor"
              className="text-zinc-300 dark:text-zinc-700"
              strokeDasharray="3 3"
            />
            {/* r_c vertical marker */}
            <line
              x1={ljCurve.rcX}
              x2={ljCurve.rcX}
              y1={8}
              y2={ljCurve.h - ljCurve.padB}
              stroke="currentColor"
              className="text-teal-500/70"
              strokeDasharray="3 2"
            />
            <text
              x={ljCurve.rcX}
              y={ljCurve.h - 4}
              textAnchor="middle"
              className="fill-teal-600 font-mono text-[9px] dark:fill-teal-400"
            >
              r_c
            </text>
            {/* Equilibrium r0 */}
            <line
              x1={ljCurve.r0X}
              x2={ljCurve.r0X}
              y1={ljCurve.zeroY}
              y2={ljCurve.h - ljCurve.padB}
              stroke="currentColor"
              className="text-zinc-400/60"
            />
            <text
              x={ljCurve.r0X}
              y={ljCurve.h - 4}
              textAnchor="middle"
              className="fill-zinc-500 font-mono text-[9px]"
            >
              r₀
            </text>
            {/* V(r) curve */}
            <path
              d={ljCurve.path}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="text-amber-600 dark:text-amber-400"
            />
            {/* Current minimum pair distance marker */}
            <circle
              cx={ljCurve.rMinX}
              cy={ljCurve.rMinY}
              r={4}
              className="fill-teal-500 stroke-white dark:stroke-[#0f131b]"
              strokeWidth={1.5}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
