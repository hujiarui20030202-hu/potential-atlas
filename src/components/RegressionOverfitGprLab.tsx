import { useMemo, useState } from 'react';
import { MathTex } from './MathTex';

type RegressionMode = 'nn' | 'gpr';
type NnStage = 'underfit' | 'optimal' | 'overfit' | 'forces';

function vRef(r: number): number {
  const dr = r - 1.45;
  return 1.55 * Math.pow(1 - Math.exp(-1.75 * dr), 2) - 1.2;
}

function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const div = M[col][col] || 1e-9;
    for (let j = col; j <= n; j++) M[col][j] /= div;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = M[row][col];
      for (let j = col; j <= n; j++) M[row][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

const TRAIN_R = [1.02, 1.18, 1.35, 1.52, 1.68, 2.55, 2.86];
const TRAIN_Y = TRAIN_R.map((r, i) => vRef(r) + (i % 2 === 0 ? 0.015 : -0.015));

const TEST_R = Array.from({ length: 24 }, (_, i) => 1.0 + (i / 23) * 1.9);

export function RegressionOverfitGprLab() {
  const [mode, setMode] = useState<RegressionMode>('nn');
  const [nnStage, setNnStage] = useState<NnStage>('optimal');
  const [sigmaN, setSigmaN] = useState<number>(0.02);
  const [lengthScale, setLengthScale] = useState<number>(0.36);

  const computed = useMemo(() => {
    const w = 520;
    const h = 210;
    const padL = 42;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const rMin = 0.92;
    const rMax = 3.0;
    const yMin = -1.65;
    const yMax = 1.45;

    const mapX = (r: number) => padL + ((r - rMin) / (rMax - rMin)) * (w - padL - padR);
    const mapY = (y: number) => {
      const c = Math.max(yMin, Math.min(yMax, y));
      return padT + ((yMax - c) / (yMax - yMin)) * (h - padT - padB);
    };

    const gridR = Array.from({ length: 100 }, (_, i) => rMin + (i / 99) * (rMax - rMin));

    // Surrogate NN training stages illustrating underfitting, balanced regularization, and overfitting
    const predictNN = (r: number): number => {
      if (nnStage === 'underfit') {
        return -0.25 + 0.35 * (r - 1.8) * (r - 1.8) - 0.55 * (r - 1.0);
      }
      if (nnStage === 'optimal') {
        // Smooth early-stopped approximation
        return vRef(r) + 0.08 * Math.sin(2.4 * (r - 1.45)) * Math.exp(-Math.pow((r - 2.1) / 0.5, 2));
      }
      if (nnStage === 'overfit') {
        // Hits training points closely, rings wildly inside unsampled gap r in [1.68, 2.55]
        const gapBump = Math.exp(-Math.pow((r - 2.11) / 0.24, 2));
        const wingBump = Math.exp(-Math.pow((r - 1.92) / 0.14, 2));
        return vRef(r) - 0.72 * gapBump + 0.55 * wingBump + 0.05 * Math.sin(10 * r) * gapBump;
      }
      // Energy + Force training pins slope -dE/dr accurately
      return vRef(r) + 0.015 * Math.cos(3 * r);
    };

    // Exact 7x7 Gaussian Process posterior
    const kern = (a: number, b: number) =>
      Math.exp(-((a - b) * (a - b)) / (2 * lengthScale * lengthScale));
    const K = TRAIN_R.map((ri, i) =>
      TRAIN_R.map((rj, j) => kern(ri, rj) + (i === j ? sigmaN * sigmaN : 0))
    );
    const alpha = solveLinear(K, TRAIN_Y);

    const predictGPR = (r: number) => {
      const kStar = TRAIN_R.map((ri) => kern(r, ri));
      const mean = kStar.reduce((acc, kv, i) => acc + kv * alpha[i], 0);
      const v = solveLinear(K, kStar);
      const rawVar = 1 + sigmaN * sigmaN - kStar.reduce((acc, kv, i) => acc + kv * v[i], 0);
      const std = Math.sqrt(Math.max(0.0001, rawVar));
      return { mean, std };
    };

    const refPath = gridR
      .map((r, i) => `${i === 0 ? 'M' : 'L'}${mapX(r).toFixed(1)},${mapY(vRef(r)).toFixed(1)}`)
      .join(' ');

    let modelPath = '';
    let bandPath = '';
    let trainRmse = 0;
    let testRmse = 0;

    if (mode === 'nn') {
      modelPath = gridR
        .map((r, i) => `${i === 0 ? 'M' : 'L'}${mapX(r).toFixed(1)},${mapY(predictNN(r)).toFixed(1)}`)
        .join(' ');
      trainRmse = Math.sqrt(
        TRAIN_R.reduce((s, r, i) => s + Math.pow(predictNN(r) - TRAIN_Y[i], 2), 0) / TRAIN_R.length
      );
      testRmse = Math.sqrt(
        TEST_R.reduce((s, r) => s + Math.pow(predictNN(r) - vRef(r), 2), 0) / TEST_R.length
      );
    } else {
      const gprVals = gridR.map((r) => ({ r, ...predictGPR(r) }));
      modelPath = gprVals
        .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.r).toFixed(1)},${mapY(p.mean).toFixed(1)}`)
        .join(' ');
      const upper = gprVals.map((p) => `${mapX(p.r).toFixed(1)},${mapY(p.mean + 1.5 * p.std).toFixed(1)}`);
      const lower = gprVals
        .slice()
        .reverse()
        .map((p) => `${mapX(p.r).toFixed(1)},${mapY(p.mean - 1.5 * p.std).toFixed(1)}`);
      bandPath = `M${upper.join(' L')} L${lower.join(' L')} Z`;
      trainRmse = Math.sqrt(
        TRAIN_R.reduce((s, r, i) => s + Math.pow(predictGPR(r).mean - TRAIN_Y[i], 2), 0) / TRAIN_R.length
      );
      testRmse = Math.sqrt(
        TEST_R.reduce((s, r) => s + Math.pow(predictGPR(r).mean - vRef(r), 2), 0) / TEST_R.length
      );
    }

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      refPath,
      modelPath,
      bandPath,
      trainRmse,
      testRmse,
      mapX,
      mapY,
    };
  }, [mode, nnStage, sigmaN, lengthScale]);

  return (
    <div className="atlas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">Interactive Sandbox · Force Supervision &amp; Posterior Uncertainty</p>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            NN Overfitting vs. GPR Regularization &amp; Posterior Uncertainty
          </h3>
        </div>
        <div className="flex gap-1.5">
          <button
            id="reg-mode-nn"
            type="button"
            onClick={() => setMode('nn')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'nn'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#1a202c] dark:text-zinc-300'
            }`}
          >
            NN Training Stages
          </button>
          <button
            id="reg-mode-gpr"
            type="button"
            onClick={() => setMode('gpr')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'gpr'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#1a202c] dark:text-zinc-300'
            }`}
          >
            Sparse GPR / GAP
          </button>
        </div>
      </div>

      {mode === 'nn' ? (
        <div className="flex flex-wrap gap-1.5 border-b border-zinc-200 bg-zinc-50/70 px-4 py-3 text-xs dark:border-[#232936] dark:bg-[#10141c]">
          {(
            [
              ['underfit', '1. Early Epochs (Underfit)'],
              ['optimal', '2. Early-Stopped Optimum'],
              ['overfit', '3. Overfit (Energy Only)'],
              ['forces', '4. Energy + Force Supervision'],
            ] as [NnStage, string][]
          ).map(([st, label]) => (
            <button
              key={st}
              id={`nn-stage-${st}`}
              type="button"
              onClick={() => setNnStage(st)}
              className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                nnStage === st
                  ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
                  : 'border border-zinc-200 bg-white text-zinc-700 dark:border-[#2a3242] dark:bg-[#151b26] dark:text-zinc-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3 border-b border-zinc-200 bg-zinc-50/70 px-4 py-3 text-xs dark:border-[#232936] dark:bg-[#10141c]">
          <label className="flex flex-col gap-1">
            <span className="flex justify-between font-medium">
              <span>Regularizer <MathTex tex="\sigma_n" /></span>
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {sigmaN.toFixed(3)} <MathTex tex="\mathrm{eV}" />
              </span>
            </span>
            <input
              id="gpr-sigma-slider"
              type="range"
              min={0.005}
              max={0.22}
              step={0.005}
              value={sigmaN}
              onChange={(e) => setSigmaN(parseFloat(e.target.value))}
              className="atlas-slider w-full"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="flex justify-between font-medium">
              <span>Kernel Width <MathTex tex="\theta" /></span>
              <span className="font-mono tabular-nums text-teal-600 dark:text-teal-400">
                {lengthScale.toFixed(2)} <MathTex tex="\text{\AA}" />
              </span>
            </span>
            <input
              type="range"
              min={0.18}
              max={0.7}
              step={0.02}
              value={lengthScale}
              onChange={(e) => setLengthScale(parseFloat(e.target.value))}
              className="atlas-slider w-full"
            />
          </label>
          <div className="flex items-center gap-1.5 sm:justify-end">
            <button
              type="button"
              onClick={() => { setSigmaN(0.01); setLengthScale(0.38); }}
              className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] dark:border-[#2a3242] dark:bg-[#151b26]"
            >
              Solid (<MathTex tex="\sigma_n = 0.01" />)
            </button>
            <button
              type="button"
              onClick={() => { setSigmaN(0.12); setLengthScale(0.38); }}
              className="rounded border border-zinc-200 bg-white px-2.5 py-1 text-[11px] dark:border-[#2a3242] dark:bg-[#151b26]"
            >
              Liquid (<MathTex tex="\sigma_n = 0.12" />)
            </button>
          </div>
        </div>
      )}

      <div className="p-4 space-y-3">
        <svg viewBox={`0 0 ${computed.w} ${computed.h}`} className="w-full max-h-60">
          {/* Unsampled gap shading */}
          <rect
            x={computed.mapX(1.68)}
            y={computed.padT}
            width={computed.mapX(2.55) - computed.mapX(1.68)}
            height={computed.h - computed.padT - computed.padB}
            className="fill-zinc-200/40 dark:fill-zinc-800/40"
          />
          <text
            x={(computed.mapX(1.68) + computed.mapX(2.55)) / 2}
            y={computed.padT + 12}
            textAnchor="middle"
            className="fill-zinc-500 font-mono text-[9px]"
          >
            Unsampled Gap
          </text>

          {/* GPR Uncertainty Band */}
          {mode === 'gpr' && computed.bandPath && (
            <path
              d={computed.bandPath}
              className="fill-teal-500/20 dark:fill-teal-400/20"
            />
          )}

          {/* Reference PES */}
          <path
            d={computed.refPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className="text-zinc-500 dark:text-zinc-400"
          />

          {/* Model Fit */}
          <path
            d={computed.modelPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            className="text-amber-600 dark:text-amber-400"
          />

          {/* Training points */}
          {TRAIN_R.map((r, i) => (
            <circle
              key={r}
              cx={computed.mapX(r)}
              cy={computed.mapY(TRAIN_Y[i])}
              r={4}
              className="fill-zinc-900 stroke-white dark:fill-zinc-100 dark:stroke-[#141820]"
              strokeWidth={1.5}
            />
          ))}

          <text x={computed.padL} y={computed.h - 6} className="fill-zinc-500 font-mono text-[9px]">
            1.0 Å
          </text>
          <text x={computed.mapX(2.0)} y={computed.h - 6} textAnchor="middle" className="fill-zinc-500 font-mono text-[9px]">
            Pair Distance r [Å]
          </text>
          <text x={computed.w - computed.padR} y={computed.h - 6} textAnchor="end" className="fill-zinc-500 font-mono text-[9px]">
            3.0 Å
          </text>
        </svg>

        <div className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
          <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-[#0f131b]">
            <div className="font-mono text-[10px] uppercase text-zinc-500">Train RMSE</div>
            <div className="font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {(computed.trainRmse * 1000).toFixed(1)} <MathTex tex="\mathrm{meV}" />
            </div>
          </div>
          <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-[#0f131b]">
            <div className="font-mono text-[10px] uppercase text-zinc-500">Test RMSE (includes gap)</div>
            <div className="font-mono text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {(computed.testRmse * 1000).toFixed(1)} <MathTex tex="\mathrm{meV}" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
