import { Pause, Play, RotateCw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MathTex } from './MathTex';

export function SymmetryEquivarianceWidget() {
  const [angleDeg, setAngleDeg] = useState<number>(35);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [themeTick, setThemeTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onThemeChange = () => setThemeTick((t) => t + 1);
    window.addEventListener('themechange', onThemeChange);
    return () => window.removeEventListener('themechange', onThemeChange);
  }, []);

  useEffect(() => {
    if (!spinning) return;
    let rafId = 0;
    const step = () => {
      setAngleDeg((prev) => (prev + 1.2) % 360);
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [spinning]);

  const physics = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const baseAtoms = [
      { id: 'O', r: [0, -0.15] as [number, number], f: [0.35, -0.42] as [number, number] },
      { id: 'H1', r: [-0.82, 0.45] as [number, number], f: [-0.52, 0.28] as [number, number] },
      { id: 'H2', r: [0.95, 0.56] as [number, number], f: [0.17, 0.14] as [number, number] },
    ];

    const rot = ([x, y]: [number, number]): [number, number] => [
      x * cos - y * sin,
      x * sin + y * cos,
    ];

    const equivariant = baseAtoms.map((a) => ({
      id: a.id,
      r: rot(a.r),
      f: rot(a.f),
    }));

    const energyTrue = -468.24;
    const energyNaive =
      energyTrue + 0.42 * (1 - Math.cos(rad)) + 0.19 * Math.sin(2 * rad);

    const naive = baseAtoms.map((a, idx) => {
      const rRot = rot(a.r);
      const driftAngle = rad * 0.28 + idx * 0.12;
      const cD = Math.cos(driftAngle);
      const sD = Math.sin(driftAngle);
      const fNaive: [number, number] = [
        (a.f[0] * cD - a.f[1] * sD) * (1 + 0.25 * Math.sin(rad)),
        (a.f[0] * sD + a.f[1] * cD) * (1 - 0.18 * Math.cos(2 * rad)),
      ];
      return { id: a.id, r: rRot, f: fNaive };
    });

    const netForceNaive = naive.reduce(
      (acc, a) => [acc[0] + a.f[0], acc[1] + a.f[1]],
      [0, 0]
    );

    return {
      energyTrue,
      energyNaive,
      equivariant,
      naive,
      netForceNaiveMag: Math.hypot(netForceNaive[0], netForceNaive[1]),
    };
  }, [angleDeg]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const draw = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = 230;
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

      const dividerX = width / 2;
      ctx.strokeStyle = isDark ? '#232936' : '#e4e4e7';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dividerX, 0);
      ctx.lineTo(dividerX, height);
      ctx.stroke();

      const drawPanel = (
        cx: number,
        cy: number,
        title: string,
        atoms: { id: string; r: [number, number]; f: [number, number] }[],
        isGood: boolean
      ) => {
        const scale = Math.min(width / 2, height) * 0.27;
        const toPx = ([wx, wy]: [number, number]) => ({
          px: cx + wx * scale,
          py: cy - wy * scale,
        });

        ctx.fillStyle = isGood
          ? isDark
            ? '#2dd4bf'
            : '#0d9488'
          : isDark
          ? '#f59e0b'
          : '#d97706';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(title, cx, 22);

        const pO = toPx(atoms[0].r);
        const pH1 = toPx(atoms[1].r);
        const pH2 = toPx(atoms[2].r);
        ctx.strokeStyle = isDark ? '#475569' : '#a1a1aa';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pO.px, pO.py);
        ctx.lineTo(pH1.px, pH1.py);
        ctx.moveTo(pO.px, pO.py);
        ctx.lineTo(pH2.px, pH2.py);
        ctx.stroke();

        const vecColor = isGood
          ? isDark
            ? '#2dd4bf'
            : '#0d9488'
          : isDark
          ? '#f59e0b'
          : '#d97706';
        for (const a of atoms) {
          const p = toPx(a.r);
          const ex = p.px + a.f[0] * scale * 0.95;
          const ey = p.py - a.f[1] * scale * 0.95;
          ctx.strokeStyle = vecColor;
          ctx.fillStyle = vecColor;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          const ang = Math.atan2(ey - p.py, ex - p.px);
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex - 6 * Math.cos(ang - 0.5), ey - 6 * Math.sin(ang - 0.5));
          ctx.lineTo(ex - 6 * Math.cos(ang + 0.5), ey - 6 * Math.sin(ang + 0.5));
          ctx.closePath();
          ctx.fill();
        }

        for (const a of atoms) {
          const p = toPx(a.r);
          const isO = a.id === 'O';
          ctx.beginPath();
          ctx.arc(p.px, p.py, isO ? 11 : 8, 0, Math.PI * 2);
          ctx.fillStyle = isO
            ? isDark
              ? '#1e293b'
              : '#ffffff'
            : isDark
            ? '#334155'
            : '#f4f4f5';
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = isDark ? '#cbd5e1' : '#27272a';
          ctx.stroke();

          ctx.fillStyle = isDark ? '#f4f4f5' : '#18181b';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.textBaseline = 'middle';
          ctx.fillText(a.id, p.px, p.py + 0.5);
        }
        ctx.textBaseline = 'alphabetic';
      };

      drawPanel(
        width * 0.25,
        height * 0.56,
        'O(3)-Equivariant Autograd',
        physics.equivariant,
        true
      );
      drawPanel(
        width * 0.75,
        height * 0.56,
        'Naive Coordinate MLP',
        physics.naive,
        false
      );
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(container);
    return () => ro.disconnect();
  }, [physics, themeTick]);

  return (
    <div className="atlas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">Interactive Lab · Symmetry</p>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Rotation Test: <MathTex tex="O(3)" /> Equivariance vs. Coordinate MLP Drift
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setSpinning((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#191f2b] dark:text-zinc-200"
        >
          {spinning ? (
            <>
              <Pause className="h-3.5 w-3.5 text-amber-500" />
              Stop Rotation
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-teal-500" />
              Animate Rotation
            </>
          )}
        </button>
      </div>

      <div className="border-b border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-[#232936] dark:bg-[#10141c]">
        <label className="flex flex-col gap-1.5 text-xs">
          <span className="flex items-center justify-between font-medium text-zinc-700 dark:text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <RotateCw className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Global Rotation Angle <MathTex tex="\theta" /> (rigid <MathTex tex="Q \in SO(2)" />)
            </span>
            <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
              {Math.round(angleDeg)}°
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={angleDeg}
            onChange={(e) => {
              setSpinning(false);
              setAngleDeg(parseFloat(e.target.value));
            }}
            className="atlas-slider w-full"
          />
        </label>
      </div>

      <div ref={containerRef} className="w-full">
        <canvas
          ref={canvasRef}
          className="block"
          aria-label="Comparison of O(3) equivariant vs naive coordinate MLP under molecular rotation"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-px border-t border-zinc-200 bg-zinc-200 dark:border-[#232936] dark:bg-[#232936]">
        <div className="bg-white px-4 py-3 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Equivariant Model Readout
          </div>
          <div className="mt-1 text-xs tabular-nums text-zinc-800 dark:text-zinc-200">
            <MathTex
              tex={`E = ${physics.energyTrue.toFixed(3)}\\,\\mathrm{eV}\\;(\\Delta E = 0.000) \\;\\cdot\\; \\left\\|\\sum_i \\mathbf{F}_i\\right\\| = 0.000`}
            />
          </div>
        </div>
        <div className="bg-white px-4 py-3 dark:bg-[#141820]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Naive MLP Readout
          </div>
          <div className="mt-1 text-xs tabular-nums text-zinc-800 dark:text-zinc-200">
            <MathTex
              tex={`E = ${physics.energyNaive.toFixed(3)}\\,\\mathrm{eV} \\;\\cdot\\; \\text{Spurious } \\left\\|\\sum_i \\mathbf{F}_i\\right\\| = ${physics.netForceNaiveMag.toFixed(2)}\\,\\mathrm{eV/\\text{\\AA}}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
