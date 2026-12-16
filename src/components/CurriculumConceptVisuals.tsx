import { RotateCcw, Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MathTex } from './MathTex';

/* ==========================================================================
   Module 02 Visual: E(3) x S_N Invariance Tester + Cutoff Smoothness Envelope
   ========================================================================== */

export function InvarianceAndCutoffVisual() {
  const [translateOffset, setTranslateOffset] = useState<[number, number]>([0, 0]);
  const [rotDeg, setRotDeg] = useState<number>(0);
  const [permuted, setPermuted] = useState<boolean>(false);
  const [probeDist, setProbeDist] = useState<number>(4.85);
  const rc = 5.0;

  const cluster = useMemo(() => {
    const baseNeighbors: [number, number][] = [
      [1.42, 0.2],
      [-0.85, 1.18],
      [-0.78, -1.08],
    ];
    const rad = (rotDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const transform = ([x, y]: [number, number]): [number, number] => [
      x * cos - y * sin + translateOffset[0],
      x * sin + y * cos + translateOffset[1],
    ];

    const center = transform([0, 0]);
    const ordered = permuted
      ? [baseNeighbors[0], baseNeighbors[2], baseNeighbors[1]]
      : baseNeighbors;
    const neighbors = ordered.map((pt, i) => ({
      idx: permuted && i > 0 ? (i === 1 ? 3 : 2) : i + 1,
      pos: transform(pt),
      r: Math.hypot(pt[0], pt[1]),
    }));

    const g2 = neighbors.reduce(
      (acc, n) => acc + Math.exp(-1.5 * Math.pow(n.r - 1.4, 2)) * 0.5 * (Math.cos((Math.PI * n.r) / rc) + 1),
      0
    );

    return { center, neighbors, g2 };
  }, [translateOffset, rotDeg, permuted]);

  const cutoffMetrics = useMemo(() => {
    const stepOn = probeDist <= rc ? 1 : 0;
    const fcVal =
      probeDist <= rc ? 0.5 * (Math.cos((Math.PI * probeDist) / rc) + 1) : 0;
    const dfcVal =
      probeDist <= rc
        ? (-0.5 * Math.PI * Math.sin((Math.PI * probeDist) / rc)) / rc
        : 0;
    const nearStepSpike = Math.abs(probeDist - rc) < 0.09;
    return { stepOn, fcVal, dfcVal, nearStepSpike };
  }, [probeDist]);

  return (
    <div className="atlas-card min-w-0 p-5 space-y-4">
      <div>
        <p className="atlas-kicker">Interactive Visual · Symmetries &amp; Cutoff Continuity</p>
        <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Why Raw Coordinates Fail Symmetry — And Why Hard Cutoffs Spike Forces
        </h3>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: Symmetry Invariance Playground */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-3 dark:border-[#232936] dark:bg-[#0e1219]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
              1 · E(3) × S_N Descriptor Invariance
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                id="sym-btn-translate"
                type="button"
                onClick={() =>
                  setTranslateOffset(([x]) => (x === 0 ? [0.6, -0.4] : [0, 0]))
                }
                className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium hover:border-teal-500 dark:border-[#2b3446] dark:bg-[#151b26] dark:text-zinc-200"
              >
                +Translate Δr
              </button>
              <button
                id="sym-btn-rotate"
                type="button"
                onClick={() => setRotDeg((d) => (d + 45) % 360)}
                className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium hover:border-teal-500 dark:border-[#2b3446] dark:bg-[#151b26] dark:text-zinc-200"
              >
                Rotate +45°
              </button>
              <button
                id="sym-btn-permute"
                type="button"
                onClick={() => setPermuted((p) => !p)}
                className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium hover:border-teal-500 dark:border-[#2b3446] dark:bg-[#151b26] dark:text-zinc-200"
              >
                <Shuffle className="h-2.5 w-2.5" />
                Swap 2↔3
              </button>
              <button
                type="button"
                onClick={() => {
                  setTranslateOffset([0, 0]);
                  setRotDeg(0);
                  setPermuted(false);
                }}
                aria-label="Reset symmetry view"
                className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] dark:border-[#2b3446] dark:bg-[#151b26]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 items-center">
            <svg viewBox="0 0 180 150" className="w-full h-auto rounded-lg bg-white dark:bg-[#0b0f16] border border-zinc-200/70 dark:border-[#222938]">
              <circle
                cx={90 + cluster.center[0] * 26}
                cy={75 - cluster.center[1] * 26}
                r="50"
                className="fill-teal-500/5 stroke-teal-500/50"
                strokeDasharray="3 3"
              />
              {cluster.neighbors.map((n, k) => (
                <g key={k}>
                  <line
                    x1={90 + cluster.center[0] * 26}
                    y1={75 - cluster.center[1] * 26}
                    x2={90 + n.pos[0] * 26}
                    y2={75 - n.pos[1] * 26}
                    className="stroke-zinc-400 dark:stroke-zinc-600"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={90 + n.pos[0] * 26}
                    cy={75 - n.pos[1] * 26}
                    r="8"
                    className="fill-teal-600 dark:fill-teal-500"
                  />
                  <text
                    x={90 + n.pos[0] * 26}
                    y={78 - n.pos[1] * 26}
                    textAnchor="middle"
                    className="fill-white font-mono text-[8.5px] font-bold"
                  >
                    {n.idx}
                  </text>
                </g>
              ))}
              <circle
                cx={90 + cluster.center[0] * 26}
                cy={75 - cluster.center[1] * 26}
                r="9.5"
                className="fill-amber-500"
              />
              <text
                x={90 + cluster.center[0] * 26}
                y={78 - cluster.center[1] * 26}
                textAnchor="middle"
                className="fill-white font-mono text-[9px] font-bold"
              >
                i
              </text>
            </svg>

            <div className="space-y-2 font-mono text-[11px]">
              <div className="rounded-lg border border-amber-200/80 bg-white p-2 dark:border-amber-900/40 dark:bg-[#131822]">
                <div className="text-[10px] text-amber-700 dark:text-amber-400">
                  Raw Vector (Changes!)
                </div>
                <div className="mt-0.5 text-zinc-700 dark:text-zinc-300">
                  r_1 = ({cluster.neighbors[0].pos[0].toFixed(2)},{' '}
                  {cluster.neighbors[0].pos[1].toFixed(2)})
                </div>
                <div className="text-zinc-500 dark:text-zinc-400">
                  θ = {rotDeg}°, order = [{cluster.neighbors.map((n) => n.idx).join(',')}]
                </div>
              </div>
              <div className="rounded-lg border border-teal-200/80 bg-teal-50/50 p-2 dark:border-teal-900/50 dark:bg-teal-950/25">
                <div className="text-[10px] text-teal-800 dark:text-teal-300">
                  Descriptor G_i^rad (Exact Invariant!)
                </div>
                <div className="mt-0.5 font-semibold text-teal-900 dark:text-teal-200">
                  G_i = {cluster.g2.toFixed(4)}
                </div>
                <div className="text-[10px] text-zinc-600 dark:text-zinc-400">
                  Unchanged across Δr, rotation, &amp; swaps
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Cutoff Smoothness Visual */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-3 dark:border-[#232936] dark:bg-[#0e1219]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
              2 · Cutoff Envelope: Step vs. Smooth C²
            </span>
            <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
              r = {probeDist.toFixed(2)} Å (r_c = 5.0 Å)
            </span>
          </div>

          <input
            id="cutoff-probe-slider"
            type="range"
            min={3.5}
            max={5.6}
            step={0.02}
            value={probeDist}
            onChange={(e) => setProbeDist(parseFloat(e.target.value))}
            className="atlas-slider w-full"
          />

          <svg viewBox="0 0 260 118" className="w-full h-auto rounded-lg bg-white dark:bg-[#0b0f16] border border-zinc-200/70 dark:border-[#222938]">
            {/* r_c vertical dashed line at x = 186 */}
            <line x1="186" y1="14" x2="186" y2="100" className="stroke-zinc-300 dark:stroke-[#2b3446]" strokeDasharray="3 3" />
            <text x="186" y="112" textAnchor="middle" className="fill-zinc-500 font-mono text-[8.5px]">r_c = 5.0 Å</text>
            {/* Hard step curve */}
            <path d="M 20 26 L 186 26 L 186 95 L 245 95" fill="none" className="stroke-rose-500/80" strokeWidth="1.6" strokeDasharray="4 2" />
            {/* Smooth cosine C2 curve */}
            <path
              d="M 20 26 C 90 26, 135 95, 186 95 L 245 95"
              fill="none"
              className="stroke-teal-500"
              strokeWidth="2.2"
            />
            {/* Current probe vertical marker */}
            {(() => {
              const px = 20 + ((probeDist - 3.5) / 2.1) * 225;
              const py = 95 - cutoffMetrics.fcVal * 69;
              return (
                <g>
                  <line x1={px} y1="16" x2={px} y2="95" className="stroke-amber-500/60" strokeWidth="1" />
                  <circle cx={px} cy={py} r="4.5" className="fill-teal-500 stroke-white" strokeWidth="1.5" />
                </g>
              );
            })()}
            <text x="24" y="21" className="fill-rose-500 font-mono text-[8px]">--- Hard Step (Force Dirac spike at r_c!)</text>
            <text x="24" y="42" className="fill-teal-600 dark:fill-teal-400 font-mono text-[8px]">— Smooth f_c(r) (continuous slope → 0)</text>
          </svg>

          <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div className={`rounded-lg p-2 border ${cutoffMetrics.nearStepSpike ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300' : 'border-zinc-200 bg-white dark:border-[#232936] dark:bg-[#131822] text-zinc-700 dark:text-zinc-300'}`}>
              Step Force Spike: {cutoffMetrics.nearStepSpike ? '∞ DISCONTINUOUS!' : '0 (away from r_c)'}
            </div>
            <div className="rounded-lg border border-teal-200/80 bg-teal-50/50 p-2 text-teal-800 dark:border-teal-900/40 dark:bg-teal-950/20 dark:text-teal-300">
              f_c = {cutoffMetrics.fcVal.toFixed(3)} · df_c/dr = {cutoffMetrics.dfcVal.toFixed(3)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Module 03 Visual: Autodiff Chain Rule & Conservative vs. Direct Forces
   ========================================================================== */

export function AutodiffConservationVisual() {
  const [nAtoms, setNAtoms] = useState<number>(64);
  const [forceMode, setForceMode] = useState<'conservative' | 'direct'>(
    'conservative'
  );

  const energyLabels = 1;
  const forceLabels = 3 * nAtoms;
  const totalLabels = energyLabels + forceLabels + 6;

  return (
    <div className="atlas-card min-w-0 p-5 space-y-4">
      <div>
        <p className="atlas-kicker">Interactive Visual · Chain Rule &amp; Physical Integrability</p>
        <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Autograd Graph Information Gain (<MathTex tex="3N + 7" /> Targets) &amp; Conservative Loop Check
        </h3>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: 3N Force Multiplier & Chain Rule */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-3 dark:border-[#232936] dark:bg-[#0e1219]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
              1 · DFT Supervision per Frame
            </span>
            <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
              Atoms N = {nAtoms}
            </span>
          </div>

          <input
            id="autodiff-atoms-slider"
            type="range"
            min={10}
            max={250}
            step={2}
            value={nAtoms}
            onChange={(e) => setNAtoms(parseInt(e.target.value, 10))}
            className="atlas-slider w-full"
          />

          <svg viewBox="0 0 270 92" className="w-full h-auto rounded-lg border border-zinc-200/70 bg-white dark:border-[#222938] dark:bg-[#0b0f16]">
            {['r_i', 'G_i', 'ε_i', 'E = Σε_i'].map((lbl, idx) => (
              <g key={lbl}>
                <rect x={12 + idx * 65} y="16" width="52" height="24" rx="5" className="fill-amber-500/15 stroke-amber-500" />
                <text x={38 + idx * 65} y="31" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[8.5px] font-semibold">
                  {lbl}
                </text>
                {idx < 3 && (
                  <line x1={64 + idx * 65} y1="28" x2={76 + idx * 65} y2="28" className="stroke-amber-500" strokeWidth="1.5" />
                )}
              </g>
            ))}
            <path d="M 233 42 L 233 66 L 38 66 L 38 42" fill="none" className="stroke-teal-500" strokeWidth="1.8" strokeDasharray="4 2" />
            <rect x="76" y="56" width="120" height="18" rx="9" className="fill-teal-50 dark:fill-teal-950/90 stroke-teal-500" />
            <text x="136" y="68" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 font-mono text-[8.5px] font-bold">
              Reverse Autodiff: F_i = -∂E/∂G_i · ∂G_i/∂r_i
            </text>
          </svg>

          <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg border border-zinc-200 bg-white p-2 dark:border-[#232936] dark:bg-[#131822]">
              <div className="text-[9.5px] text-zinc-500">Energy E</div>
              <div className="font-semibold text-amber-600 dark:text-amber-400">1 scalar</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-2 dark:border-[#232936] dark:bg-[#131822]">
              <div className="text-[9.5px] text-zinc-500">Forces 3N</div>
              <div className="font-semibold text-teal-600 dark:text-teal-400">{forceLabels} floats</div>
            </div>
            <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-2 dark:border-teal-900/50 dark:bg-teal-950/20">
              <div className="text-[9.5px] text-zinc-500">Total (+6σ)</div>
              <div className="font-semibold text-teal-800 dark:text-teal-300">{totalLabels} / frame</div>
            </div>
          </div>
        </div>

        {/* Right: Conservative vs Direct Forces */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-3 dark:border-[#232936] dark:bg-[#0e1219]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
              2 · Path Work &amp; NVE Energy Drift
            </span>
            <div className="flex gap-1">
              <button
                id="force-mode-conservative"
                type="button"
                onClick={() => setForceMode('conservative')}
                className={`rounded px-2 py-1 text-[11px] font-medium ${
                  forceMode === 'conservative'
                    ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 dark:border-[#2a3242] dark:bg-[#151b26] dark:text-zinc-300'
                }`}
              >
                Conservative (-∇E)
              </button>
              <button
                id="force-mode-direct"
                type="button"
                onClick={() => setForceMode('direct')}
                className={`rounded px-2 py-1 text-[11px] font-medium ${
                  forceMode === 'direct'
                    ? 'bg-rose-600 text-white'
                    : 'border border-zinc-200 bg-white text-zinc-700 dark:border-[#2a3242] dark:bg-[#151b26] dark:text-zinc-300'
                }`}
              >
                Direct Head F(R)
              </button>
            </div>
          </div>

          <svg viewBox="0 0 260 112" className="w-full h-auto rounded-lg border border-zinc-200/70 bg-white dark:border-[#222938] dark:bg-[#0b0f16]">
            {/* Closed path C on left */}
            <circle cx="58" cy="56" r="32" className={forceMode === 'conservative' ? 'fill-teal-500/10 stroke-teal-500' : 'fill-rose-500/10 stroke-rose-500'} strokeWidth="2" />
            <text x="58" y="54" textAnchor="middle" className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[8.5px] font-bold">
              {forceMode === 'conservative' ? '∮ F·dr = 0' : '∮ F·dr ≠ 0'}
            </text>
            <text x="58" y="67" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">
              {forceMode === 'conservative' ? '∇×F ≡ 0 Exact' : 'Curl Error Pump'}
            </text>

            {/* NVE Energy Trace on right */}
            <line x1="112" y1="90" x2="246" y2="90" className="stroke-zinc-300 dark:stroke-[#2c3648]" />
            <line x1="112" y1="20" x2="112" y2="90" className="stroke-zinc-300 dark:stroke-[#2c3648]" />
            <text x="179" y="104" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">Microcanonical NVE Time (ps) →</text>
            {forceMode === 'conservative' ? (
              <path
                d="M 114 55 Q 130 53 145 55 T 175 55 T 205 55 T 244 55"
                fill="none"
                className="stroke-emerald-500"
                strokeWidth="2.2"
              />
            ) : (
              <path
                d="M 114 78 Q 145 68 175 52 T 244 22"
                fill="none"
                className="stroke-rose-500"
                strokeWidth="2.2"
              />
            )}
            <text x="122" y="30" className={forceMode === 'conservative' ? 'fill-emerald-600 dark:fill-emerald-400 font-mono text-[8.5px] font-bold' : 'fill-rose-600 dark:fill-rose-400 font-mono text-[8.5px] font-bold'}>
              {forceMode === 'conservative'
                ? 'E_tot(t) Conserved (±10⁻⁴ eV)'
                : 'E_tot(t) Spurious Heating Drift!'}
            </text>
          </svg>

          <p className="text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {forceMode === 'conservative'
              ? 'Exact gradients guarantee a symmetric force Jacobian (Hessian) and bounded NVE conservation—essential for relaxation and phonons.'
              : 'Skipping autograd doubles inference speed, but asymmetric force Jacobians act as artificial energy pumps that overheat NVE dynamics.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Module 04 Visual: Multi-Scale Physics Interaction Builder
   ========================================================================== */

export function InteractionLengthScaleVisual() {
  const [withZbl, setWithZbl] = useState(true);
  const [withCovalent, setWithCovalent] = useState(true);
  const [withLongRange, setWithLongRange] = useState(true);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    const n = 90;
    for (let i = 0; i <= n; i++) {
      const r = 0.5 + (i / n) * 9.5; // 0.5 to 10.0 A
      let e = 0;
      if (withZbl && r < 1.35) {
        e += 4.2 * Math.exp(-(r - 0.5) * 4.5);
      } else if (!withZbl && r < 1.05) {
        // Simulated unphysical neural core attraction collapse
        e -= 2.4 * Math.exp(-Math.pow((r - 0.65) / 0.25, 2));
      }
      if (withCovalent) {
        // Morse-like local well around r = 1.8 A
        const ex = Math.exp(-1.7 * (r - 1.8));
        e += 1.8 * (ex * ex - 2 * ex);
      }
      if (withLongRange && r > 1.5) {
        // 1/r + -1/r^6 dispersion electrostatic tail
        e -= 0.45 / Math.pow(Math.max(r / 2.2, 1.0), 3);
      }
      const clampedE = Math.max(-2.6, Math.min(3.5, e));
      const px = 22 + ((r - 0.5) / 9.5) * 266;
      const py = 74 - clampedE * 16;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [withZbl, withCovalent, withLongRange]);

  const warningText = !withZbl
    ? 'Core collapse hazard! Below 1.0 Å without ZBL repulsion, neural basis extrapolation dips negative—causing atomic fusion.'
    : !withCovalent
      ? 'Local bonding well absent! Missing many-body / equivariant intermediate shell destroys equilibrium geometry and bond angles.'
      : !withLongRange
        ? 'Tail vanishes past cutoff! Missing dispersion (D3/MBD) and 1/r Ewald charges mispredicts ionic interfaces & layered vdW gaps.'
        : 'All three physical regimes active: steep nuclear core repulsion, accurate covalent angular well, and correct asymptotic decay.';

  return (
    <div className="atlas-card min-w-0 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="atlas-kicker">Interactive Visual · Length-Scale Regimes</p>
          <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Toggle Interaction Regimes Across Distance (<MathTex tex="0.5\ \text{\AA} \to 10+\ \text{\AA}" />)
          </h3>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-[#2a3242] dark:bg-[#141820]">
            <input
              id="scale-toggle-zbl"
              type="checkbox"
              checked={withZbl}
              onChange={(e) => setWithZbl(e.target.checked)}
              className="accent-rose-600"
            />
            <span>ZBL Core (&lt;1.2 Å)</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-[#2a3242] dark:bg-[#141820]">
            <input
              id="scale-toggle-covalent"
              type="checkbox"
              checked={withCovalent}
              onChange={(e) => setWithCovalent(e.target.checked)}
              className="accent-teal-600"
            />
            <span>Equivariant Covalent (1.2–6 Å)</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-[#2a3242] dark:bg-[#141820]">
            <input
              id="scale-toggle-lr"
              type="checkbox"
              checked={withLongRange}
              onChange={(e) => setWithLongRange(e.target.checked)}
              className="accent-sky-600"
            />
            <span>1/r Ewald &amp; D3 (&gt;6 Å)</span>
          </label>
        </div>
      </div>

      <svg viewBox="0 0 300 132" className="w-full h-auto rounded-xl border border-zinc-200/80 bg-zinc-50/70 dark:border-[#232936] dark:bg-[#0d1118]">
        {/* Regime background bands */}
        <rect x="22" y="12" width="28" height="92" className="fill-rose-500/10" />
        <rect x="50" y="12" width="128" height="92" className="fill-teal-500/8" />
        <rect x="178" y="12" width="110" height="92" className="fill-sky-500/10" />
        {/* Zero energy baseline */}
        <line x1="22" y1="74" x2="288" y2="74" className="stroke-zinc-300 dark:stroke-[#2b3446]" strokeDasharray="3 3" />
        <text x="26" y="71" className="fill-zinc-400 font-mono text-[7.5px]">E = 0</text>
        {/* Cutoff r_c marker */}
        <line x1="178" y1="12" x2="178" y2="104" className="stroke-zinc-400 dark:stroke-zinc-600" strokeDasharray="3 2" />
        <text x="178" y="21" textAnchor="middle" className="fill-zinc-500 font-mono text-[7.5px]">r_c ≈ 6 Å</text>

        <text x="36" y="116" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono text-[7.5px]">Core</text>
        <text x="114" y="116" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400 font-mono text-[7.5px]">Equivariant Local Shell</text>
        <text x="233" y="116" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 font-mono text-[7.5px]">Long-Range 1/r, 1/r⁶</text>

        {/* Composite potential curve */}
        <path
          d={curvePath}
          fill="none"
          className={!withZbl || !withCovalent || !withLongRange ? 'stroke-amber-500' : 'stroke-teal-600 dark:stroke-teal-400'}
          strokeWidth="2.4"
        />
      </svg>

      <div
        className={`rounded-lg border p-3 text-xs leading-relaxed ${
          !withZbl || !withCovalent || !withLongRange
            ? 'border-amber-300 bg-amber-50/70 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200'
            : 'border-teal-200/80 bg-teal-50/50 text-teal-900 dark:border-teal-900/50 dark:bg-teal-950/20 dark:text-teal-200'
        }`}
      >
        {warningText}
      </div>
    </div>
  );
}

/* ==========================================================================
   Module 05 Visual: Phase-Space Coverage & QBC Trust-Window Gauge
   ========================================================================== */

type SamplingStrategyView = 'relax' | 'aimd' | 'rattle-fps' | 'tube-hal';

const SAMPLING_VIEWS: {
  id: SamplingStrategyView;
  label: string;
  dots: [number, number][];
  scores: { minima: string; wall: string; saddle: string };
  note: string;
}[] = [
  {
    id: 'relax',
    label: 'Equilibrium Relaxations',
    dots: [[64,66],[66,64],[63,68],[65,65],[204,64],[206,66],[203,65]],
    scores: { minima: 'High', wall: 'Empty (0%)', saddle: 'Empty (0%)' },
    note: 'Relaxed crystals crowd tightly around bottom wells with ~0 forces—leaving phonon curvature soft and barriers blank.',
  },
  {
    id: 'aimd',
    label: 'Unbiased 300K AIMD',
    dots: [[56,64],[62,74],[68,58],[74,69],[59,72],[64,62],[70,66],[202,68],[207,60]],
    scores: { minima: 'Redundant', wall: 'Partial', saddle: '< 2%' },
    note: '85% of steps correlate inside the same thermal basin; almost never crosses barriers >0.5 eV.',
  },
  {
    id: 'rattle-fps',
    label: 'Rattled + FPS / DIRECT',
    dots: [[36,54],[46,80],[64,64],[84,48],[92,76],[184,52],[204,66],[228,82],[232,46]],
    scores: { minima: 'Balanced', wall: 'Covered', saddle: 'Partial' },
    note: 'Boltzmann rattling paints repulsive walls & shear curvature, while FPS removes near-duplicate equilibrium frames.',
  },
  {
    id: 'tube-hal',
    label: 'Transition Tube + HAL',
    dots: [[42,76],[64,65],[92,58],[115,62],[132,64],[148,66],[168,60],[192,72],[216,54]],
    scores: { minima: 'Balanced', wall: 'Covered', saddle: 'Dense!' },
    note: 'Cylindrical Transition Tubes + Hyperactive Learning steer directly through high-uncertainty saddles (reactant → TS → product).',
  },
];

export function PhaseSpaceSamplingVisual() {
  const [strategyId, setStrategyId] = useState<SamplingStrategyView>('rattle-fps');
  const [sigmaF, setSigmaF] = useState<number>(0.24);
  const view = SAMPLING_VIEWS.find((v) => v.id === strategyId) ?? SAMPLING_VIEWS[0];

  const bandLabel =
    sigmaF < 0.15
      ? { tag: 'Zone 1: Accurate (< τ_low)', cls: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900', action: 'Skip DFT — model interpolation is reliable.' }
      : sigmaF <= 0.55
        ? { tag: 'Zone 2: Candidate (τ_low ≤ σ_F ≤ τ_high)', cls: 'text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800', action: 'Harvest frame for single-point DFT labeling!' }
        : { tag: 'Zone 3: Broken / Unphysical (> τ_high)', cls: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900', action: 'Abort MD trajectory (likely core overlap or unconverged state).' };

  return (
    <div className="atlas-card min-w-0 p-5 space-y-4">
      <div>
        <p className="atlas-kicker">Interactive Visual · Configurational Coverage &amp; Trust Windows</p>
        <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          2D PES Sampling Strategies &amp; Active-Learning Uncertainty Zones
        </h3>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: PES Contour Coverage Map */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-3 dark:border-[#232936] dark:bg-[#0e1219]">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLING_VIEWS.map((sv) => (
              <button
                key={sv.id}
                id={`sampling-view-${sv.id}`}
                type="button"
                onClick={() => setStrategyId(sv.id)}
                className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                  sv.id === strategyId
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 dark:border-[#2a3242] dark:bg-[#151b26] dark:text-zinc-300'
                }`}
              >
                {sv.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 270 124" className="w-full h-auto rounded-lg border border-zinc-200/70 bg-white dark:border-[#222938] dark:bg-[#0b0f16]">
            {/* Reactant basin contours */}
            <ellipse cx="64" cy="65" rx="44" ry="34" className="fill-teal-500/5 stroke-teal-500/30" />
            <ellipse cx="64" cy="65" rx="22" ry="17" className="fill-teal-500/10 stroke-teal-500/50" />
            {/* Product basin contours */}
            <ellipse cx="205" cy="65" rx="44" ry="34" className="fill-amber-500/5 stroke-amber-500/30" />
            <ellipse cx="205" cy="65" rx="22" ry="17" className="fill-amber-500/10 stroke-amber-500/50" />
            {/* Saddle barrier dashed pass */}
            <path d="M 135 20 Q 130 65 135 108" fill="none" className="stroke-rose-500/40" strokeDasharray="3 3" />
            <text x="64" y="20" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">Reactant Well</text>
            <text x="135" y="14" textAnchor="middle" className="fill-rose-500 font-mono text-[8px]">Saddle (TS)</text>
            <text x="205" y="20" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">Product Well</text>

            {view.dots.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="4" className="fill-teal-600 dark:fill-teal-400 stroke-white dark:stroke-[#0b0f16]" strokeWidth="1" />
            ))}
          </svg>

          <div className="grid grid-cols-3 gap-2 font-mono text-[10.5px]">
            <div className="rounded border border-zinc-200 bg-white px-2 py-1 dark:border-[#232936] dark:bg-[#131822]">
              Minima: <strong>{view.scores.minima}</strong>
            </div>
            <div className="rounded border border-zinc-200 bg-white px-2 py-1 dark:border-[#232936] dark:bg-[#131822]">
              Walls: <strong>{view.scores.wall}</strong>
            </div>
            <div className="rounded border border-zinc-200 bg-white px-2 py-1 dark:border-[#232936] dark:bg-[#131822]">
              Saddle: <strong>{view.scores.saddle}</strong>
            </div>
          </div>
          <p className="text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">{view.note}</p>
        </div>

        {/* Right: Trust-Window Uncertainty Gauge */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-3 dark:border-[#232936] dark:bg-[#0e1219]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
              QBC Force Deviation Decision Band
            </span>
            <span className="font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              σ_F = {sigmaF.toFixed(2)} eV/Å
            </span>
          </div>

          <input
            id="qbc-trust-slider"
            type="range"
            min={0.02}
            max={0.8}
            step={0.01}
            value={sigmaF}
            onChange={(e) => setSigmaF(parseFloat(e.target.value))}
            className="atlas-slider w-full"
          />

          <div className="space-y-1.5">
            <div className="flex h-6 w-full overflow-hidden rounded-lg border border-zinc-200 dark:border-[#2a3242] font-mono text-[9.5px] font-semibold">
              <div className="flex w-[19%] items-center justify-center bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                &lt; 0.15
              </div>
              <div className="flex w-[50%] items-center justify-center bg-amber-500/25 text-amber-800 dark:text-amber-200 border-x border-zinc-300 dark:border-[#2a3242]">
                [0.15 – 0.55 Candidate]
              </div>
              <div className="flex w-[31%] items-center justify-center bg-rose-500/20 text-rose-800 dark:text-rose-300">
                &gt; 0.55 Broken
              </div>
            </div>
          </div>

          <div className={`rounded-lg border p-3 text-xs ${bandLabel.cls}`}>
            <div className="font-mono font-semibold">{bandLabel.tag}</div>
            <p className="mt-1 leading-relaxed">{bandLabel.action}</p>
          </div>
          <p className="text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            Setting both a lower gate (<MathTex tex="\tau_{\mathrm{low}}" />) and an upper gate (<MathTex tex="\tau_{\mathrm{high}}" />) avoids both redundant equilibrium labeling and wasting DFT wall-time on exploded overlaps.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   Module 06 Visual: Why Low Static Force MAE Still Fails Dynamic Benchmarks
   ========================================================================== */

export function ValidationHierarchyVisual() {
  const [probe, setProbe] = useState<'dimer' | 'nve' | 'phonons'>('dimer');

  return (
    <div className="atlas-card min-w-0 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="atlas-kicker">Interactive Diagnostic · Beyond Parity Scatter Plots</p>
          <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Two Models Tied at <MathTex tex="18\ \mathrm{meV/\text{\AA}}" /> Force MAE — Diverge Completely in Physics Audits
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['dimer', '1 · Diatomic Repulsive Wall'],
              ['nve', '2 · NVE Energy Drift'],
              ['phonons', '3 · Phonon Softening'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              id={`val-probe-${id}`}
              type="button"
              onClick={() => setProbe(id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                probe === id
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 items-center">
        <svg viewBox="0 0 280 142" className="w-full h-auto rounded-xl border border-zinc-200/80 bg-zinc-50/70 dark:border-[#232936] dark:bg-[#0d1118]">
          <line x1="28" y1="18" x2="28" y2="116" className="stroke-zinc-300 dark:stroke-[#2b3446]" />
          <line x1="28" y1="116" x2="264" y2="116" className="stroke-zinc-300 dark:stroke-[#2b3446]" />
          {probe === 'dimer' && (
            <>
              <text x="146" y="132" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">Diatomic Pair Distance r (0.4 → 4.0 Å)</text>
              {/* Safe repulsive curve */}
              <path d="M 38 22 Q 66 96 108 98 T 256 76" fill="none" className="stroke-teal-500" strokeWidth="2.4" />
              {/* Broken attractive dip below 0.9 A */}
              <path d="M 38 112 Q 52 108 66 72 Q 86 96 108 98" fill="none" className="stroke-rose-500" strokeWidth="2.2" strokeDasharray="4 2" />
              <text x="58" y="34" className="fill-teal-600 dark:fill-teal-400 font-mono text-[8px]">Model A: ZBL + C² Smooth</text>
              <text x="48" y="106" className="fill-rose-600 dark:fill-rose-400 font-mono text-[8px]">Model B: Unphysical Attraction</text>
            </>
          )}
          {probe === 'nve' && (
            <>
              <text x="146" y="132" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">Microcanonical NVE MD Steps (0 → 500 ps)</text>
              <path d="M 32 70 Q 90 68 148 70 T 256 70" fill="none" className="stroke-teal-500" strokeWidth="2.4" />
              <path d="M 32 96 Q 110 82 180 54 T 256 24" fill="none" className="stroke-rose-500" strokeWidth="2.2" strokeDasharray="4 2" />
              <text x="146" y="84" className="fill-teal-600 dark:fill-teal-400 font-mono text-[8px]">Model A (-∇E): Flat ΔE &lt; 10⁻⁴ eV/atom</text>
              <text x="108" y="38" className="fill-rose-600 dark:fill-rose-400 font-mono text-[8px]">Model B (Direct Head): Drift / Heating</text>
            </>
          )}
          {probe === 'phonons' && (
            <>
              <text x="146" y="132" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">Brillouin Zone Wavevector q (Γ → X → L)</text>
              <path d="M 32 110 Q 90 48 160 56 T 256 38" fill="none" className="stroke-teal-500" strokeWidth="2.4" />
              <path d="M 32 110 Q 90 68 160 76 T 256 60" fill="none" className="stroke-rose-500" strokeWidth="2.2" strokeDasharray="4 2" />
              <text x="140" y="34" className="fill-teal-600 dark:fill-teal-400 font-mono text-[8px]">Model A (OMat24 + C²): Exact DFT ω(q)</text>
              <text x="115" y="92" className="fill-rose-600 dark:fill-rose-400 font-mono text-[8px]">Model B (Eq-only): Systematic PES Softening</text>
            </>
          )}
        </svg>

        <div className="space-y-3 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
          <div className="rounded-lg border border-teal-200/80 bg-teal-50/40 p-3 dark:border-teal-900/50 dark:bg-teal-950/20">
            <strong className="font-semibold text-teal-800 dark:text-teal-300">
              Model A (Physics-Hardened):
            </strong>{' '}
            {probe === 'dimer' &&
              'Trained with close-approach samples and ZBL screening—remains strictly repulsive down to 0.4 Å.'}
            {probe === 'nve' &&
              'Strict autodiff forces (-∇E) + smooth C² envelopes conserve microcanonical energy cleanly over nanosecond dynamics.'}
            {probe === 'phonons' &&
              'Non-equilibrium training constrains ∂²E/∂R² curvature directly, keeping κ_SRME < 0.25 and imaginary modes absent.'}
          </div>
          <div className="rounded-lg border border-rose-200/80 bg-rose-50/40 p-3 dark:border-rose-900/50 dark:bg-rose-950/20">
            <strong className="font-semibold text-rose-800 dark:text-rose-300">
              Model B (Naive Baseline, identical 18 meV/Å MAE):
            </strong>{' '}
            {probe === 'dimer' &&
              'Static parity never sampled r < 1.2 Å—creating a spurious short-range attraction well where atoms fuse in MD.'}
            {probe === 'nve' &&
              'Direct vector forces skip -∇E—causing steady energy drift even though static equilibrium test forces appear tight.'}
            {probe === 'phonons' &&
              'Relaxation-only frames flatten second-derivative curvature, softening optical phonons by 15–30% despite low force error.'}
          </div>
        </div>
      </div>
    </div>
  );
}
