import { RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MathTex } from './MathTex';

function vDft(x: number): number {
  return 0.28 * Math.pow(x * x - 1.3, 2) + 0.14 * x;
}

function solveSystem(A: number[][], b: number[]): number[] {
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

const INITIAL_POOL = [-1.62, -1.36, -1.1, -0.82, -0.52];
const CANDIDATE_GRID = Array.from({ length: 81 }, (_, i) => -1.9 + (i / 80) * 3.8);

export function ActiveLearningLoopLab() {
  const [samples, setSamples] = useState<number[]>(INITIAL_POOL);
  const [lastAdded, setLastAdded] = useState<number | null>(null);

  const committee = useMemo(() => {
    // 3 committee members with distinct RBF lengthscales & ridge prior offsets
    const configs = [
      { ls: 0.42, reg: 1e-3, prior: 0.18 },
      { ls: 0.54, reg: 3e-3, prior: -0.05 },
      { ls: 0.68, reg: 5e-3, prior: 0.42 },
    ];

    const predictors = configs.map((cfg) => {
      const k = (a: number, b: number) =>
        Math.exp(-((a - b) * (a - b)) / (2 * cfg.ls * cfg.ls));
      const yCentered = samples.map((x) => vDft(x) - cfg.prior);
      const K = samples.map((xi, i) =>
        samples.map((xj, j) => k(xi, xj) + (i === j ? cfg.reg : 0))
      );
      const alpha = solveSystem(K, yCentered);
      return (x: number) =>
        cfg.prior + samples.reduce((s, xi, i) => s + alpha[i] * k(x, xi), 0);
    });

    let maxSigma = -1;
    let maxSigmaX = 0;
    let sqErr = 0;

    const gridEval = CANDIDATE_GRID.map((x) => {
      const preds = predictors.map((fn) => fn(x));
      const mean = (preds[0] + preds[1] + preds[2]) / 3;
      const variance =
        (Math.pow(preds[0] - mean, 2) +
          Math.pow(preds[1] - mean, 2) +
          Math.pow(preds[2] - mean, 2)) /
        3;
      const sigma = Math.sqrt(variance);
      const trueV = vDft(x);
      sqErr += Math.pow(mean - trueV, 2);

      const alreadySampled = samples.some((sx) => Math.abs(sx - x) < 0.08);
      if (!alreadySampled && sigma > maxSigma) {
        maxSigma = sigma;
        maxSigmaX = x;
      }

      return { x, trueV, mean, sigma, preds };
    });

    const rmse = Math.sqrt(sqErr / gridEval.length);

    return {
      gridEval,
      maxSigma: Math.max(0, maxSigma),
      maxSigmaX,
      rmse,
    };
  }, [samples]);

  const w = 520;
  const h = 215;
  const padL = 40;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const mapX = (x: number) => padL + ((x + 2.0) / 4.0) * (w - padL - padR);
  const mapY = (y: number) => {
    const c = Math.max(-0.25, Math.min(1.65, y));
    return padT + ((1.65 - c) / 1.9) * (h - padT - padB);
  };

  const refPath = committee.gridEval
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.x).toFixed(1)},${mapY(p.trueV).toFixed(1)}`)
    .join(' ');
  const meanPath = committee.gridEval
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${mapX(p.x).toFixed(1)},${mapY(p.mean).toFixed(1)}`)
    .join(' ');
  const bandPath = (() => {
    const up = committee.gridEval.map(
      (p) => `${mapX(p.x).toFixed(1)},${mapY(p.mean + 1.5 * p.sigma).toFixed(1)}`
    );
    const dn = committee.gridEval
      .slice()
      .reverse()
      .map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.mean - 1.5 * p.sigma).toFixed(1)}`);
    return `M${up.join(' L')} L${dn.join(' L')} Z`;
  })();

  const handleQueryActive = () => {
    if (samples.length >= 16) return;
    setSamples((prev) => [...prev, committee.maxSigmaX]);
    setLastAdded(committee.maxSigmaX);
  };

  const handleQueryPassive = () => {
    if (samples.length >= 16) return;
    const offset = ((samples.length * 37) % 100) / 100;
    const xRand = -1.55 + offset * 1.05;
    setSamples((prev) => [...prev, xRand]);
    setLastAdded(xRand);
  };

  const handleReset = () => {
    setSamples(INITIAL_POOL);
    setLastAdded(null);
  };

  return (
    <div className="atlas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">Interactive Sandbox · Query-by-Committee Acquisition</p>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Query-by-Committee Active Learning on a Double-Well PES
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            id="al-query-btn"
            type="button"
            onClick={handleQueryActive}
            disabled={samples.length >= 16}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-50 dark:bg-teal-500 dark:text-zinc-950"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              Query DFT at <MathTex tex="\arg\max \sigma" />
            </span>
          </button>
          <button
            type="button"
            onClick={handleQueryPassive}
            disabled={samples.length >= 16}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-[#2a3242] dark:bg-[#151b26] dark:text-zinc-300"
          >
            + Left-Well Sample
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 dark:border-[#2a3242] dark:bg-[#151b26] dark:text-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-h-60">
          {/* Committee uncertainty band */}
          <path d={bandPath} className="fill-amber-500/20 dark:fill-amber-400/20" />

          {/* Next argmax sigma marker */}
          <line
            x1={mapX(committee.maxSigmaX)}
            x2={mapX(committee.maxSigmaX)}
            y1={padT}
            y2={h - padB}
            stroke="currentColor"
            strokeDasharray="3 3"
            className="text-teal-500"
          />
          <text
            x={mapX(committee.maxSigmaX)}
            y={padT + 10}
            textAnchor="middle"
            className="fill-teal-600 font-mono text-[9px] dark:fill-teal-400"
          >
            next argmax σ
          </text>

          {/* True DFT surface */}
          <path
            d={refPath}
            fill="none"
            stroke="currentColor"
            strokeDasharray="5 3"
            strokeWidth={1.8}
            className="text-zinc-500 dark:text-zinc-400"
          />

          {/* Committee Mean */}
          <path
            d={meanPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.3}
            className="text-teal-600 dark:text-teal-400"
          />

          {/* Sampled DFT points */}
          {samples.map((x, idx) => {
            const isNewest = lastAdded !== null && Math.abs(x - lastAdded) < 1e-6;
            return (
              <circle
                key={`${x}-${idx}`}
                cx={mapX(x)}
                cy={mapY(vDft(x))}
                r={isNewest ? 5.5 : 4}
                className={
                  isNewest
                    ? 'fill-amber-500 stroke-white dark:stroke-[#141820]'
                    : 'fill-zinc-900 stroke-white dark:fill-zinc-100 dark:stroke-[#141820]'
                }
                strokeWidth={1.5}
              />
            );
          })}

          <text x={padL} y={h - 6} className="fill-zinc-500 font-mono text-[9px]">
            Left Basin (x = -2)
          </text>
          <text x={w / 2} y={h - 6} textAnchor="middle" className="fill-zinc-500 font-mono text-[9px]">
            Barrier (x = 0)
          </text>
          <text x={w - padR} y={h - 6} textAnchor="end" className="fill-zinc-500 font-mono text-[9px]">
            Right Basin (x = +2)
          </text>
        </svg>

        <div className="grid grid-cols-3 gap-3 border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
          <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-[#0f131b]">
            <div className="font-mono text-[10px] uppercase text-zinc-500">DFT Frames</div>
            <div id="al-frame-count" className="font-mono text-sm font-semibold tabular-nums">
              {samples.length} / 16
            </div>
          </div>
          <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-[#0f131b]">
            <div className="font-mono text-[10px] uppercase text-zinc-500">Global Test RMSE</div>
            <div id="al-test-rmse" className="font-mono text-sm font-semibold tabular-nums text-teal-600 dark:text-teal-400">
              {(committee.rmse * 1000).toFixed(0)} <MathTex tex="\mathrm{meV}" />
            </div>
          </div>
          <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-[#0f131b]">
            <div className="font-mono text-[10px] uppercase text-zinc-500">
              Max Disagreement <MathTex tex="\sigma" />
            </div>
            <div className="font-mono text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {(committee.maxSigma * 1000).toFixed(0)} <MathTex tex="\mathrm{meV}" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
