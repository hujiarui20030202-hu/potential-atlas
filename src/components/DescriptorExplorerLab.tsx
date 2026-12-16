import { useMemo, useState } from 'react';
import { MathTex } from './MathTex';

type DescriptorTab = 'acsf' | 'soap';

const ZETA_OPTIONS = [1, 2, 4, 8, 16];

export function DescriptorExplorerLab() {
  const [tab, setTab] = useState<DescriptorTab>('acsf');

  // ACSF parameters
  const [rc, setRc] = useState<number>(6.0);
  const [eta, setEta] = useState<number>(0.9);
  const [rs, setRs] = useState<number>(2.0);
  const [zeta, setZeta] = useState<number>(4);
  const [lambda, setLambda] = useState<1 | -1>(1);

  // SOAP parameters
  const [nEle, setNEle] = useState<number>(2);
  const [nMax, setNMax] = useState<number>(8);
  const [lMax, setLMax] = useState<number>(8);

  const acsfPlots = useMemo(() => {
    const w = 290;
    const h = 165;
    const padL = 32;
    const padR = 12;
    const padT = 12;
    const padB = 26;

    // Plot 1: Cutoff fc(R) & Radial G^rad(R) over R in [0, 8.2]
    const rMax = 8.2;
    const mapRX = (r: number) => padL + (r / rMax) * (w - padL - padR);
    const mapY = (y: number) => padT + (1 - Math.max(0, Math.min(1.05, y))) * (h - padT - padB);

    const fcPts: string[] = [];
    const radPts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const r = (i / 100) * rMax;
      const fc = r <= rc ? 0.5 * (Math.cos((Math.PI * r) / rc) + 1) : 0;
      const gRad = Math.exp(-eta * (r - rs) * (r - rs)) * fc;
      const prefix = i === 0 ? 'M' : 'L';
      fcPts.push(`${prefix}${mapRX(r).toFixed(1)},${mapY(fc).toFixed(1)}`);
      radPts.push(`${prefix}${mapRX(r).toFixed(1)},${mapY(gRad).toFixed(1)}`);
    }

    // Plot 2: Angular factor 2^(1-zeta) (1 + lambda cos theta)^zeta over [0, 360]
    const mapDegX = (deg: number) => padL + (deg / 360) * (w - padL - padR);
    const angPts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const deg = (i / 120) * 360;
      const rad = (deg * Math.PI) / 180;
      const val = Math.pow(2, 1 - zeta) * Math.pow(1 + lambda * Math.cos(rad), zeta);
      angPts.push(`${i === 0 ? 'M' : 'L'}${mapDegX(deg).toFixed(1)},${mapY(val).toFixed(1)}`);
    }

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      fcPath: fcPts.join(' '),
      radPath: radPts.join(' '),
      angPath: angPts.join(' '),
      rcX: mapRX(rc),
      rsX: mapRX(rs),
      baseY: mapY(0),
    };
  }, [rc, eta, rs, zeta, lambda]);

  const soapDimension = useMemo(() => {
    const calc = (ele: number, n: number, l: number) =>
      ((n * n * ele * ele + n * ele) / 2) * (l + 1);

    const current = calc(nEle, nMax, lMax);
    const curvePoints = Array.from({ length: 12 }, (_, idx) => {
      const ele = idx + 1;
      return { ele, dim: calc(ele, nMax, lMax) };
    });
    const maxDim = curvePoints[curvePoints.length - 1].dim;

    const w = 360;
    const h = 140;
    const padL = 46;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const mapX = (ele: number) => padL + ((ele - 1) / 11) * (w - padL - padR);
    const mapY = (dim: number) => padT + (1 - dim / maxDim) * (h - padT - padB);
    const path = curvePoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'}${mapX(pt.ele).toFixed(1)},${mapY(pt.dim).toFixed(1)}`)
      .join(' ');

    return {
      current,
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      path,
      curX: mapX(nEle),
      curY: mapY(current),
      maxDim,
    };
  }, [nEle, nMax, lMax]);

  return (
    <div className="atlas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">Interactive Sandbox · Symmetry &amp; Basis Scaling</p>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Chemical Descriptor Explorer: ACSF Basis &amp; SOAP Species Scaling
          </h3>
        </div>
        <div className="flex gap-1.5">
          <button
            id="desc-tab-acsf"
            type="button"
            onClick={() => setTab('acsf')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              tab === 'acsf'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#1a202c] dark:text-zinc-300'
            }`}
          >
            ACSF Radial &amp; Angular
          </button>
          <button
            id="desc-tab-soap"
            type="button"
            onClick={() => setTab('soap')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              tab === 'soap'
                ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#1a202c] dark:text-zinc-300'
            }`}
          >
            SOAP Vector Scaling
          </button>
        </div>
      </div>

      {tab === 'acsf' ? (
        <div className="space-y-4 p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 text-xs dark:border-[#232936] dark:bg-[#10141c]">
            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-medium">
                <span>Cutoff <MathTex tex="R_c" /></span>
                <span className="font-mono tabular-nums text-teal-600 dark:text-teal-400">
                  {rc.toFixed(1)} <MathTex tex="\text{\AA}" />
                </span>
              </span>
              <input
                type="range"
                min={3.0}
                max={8.0}
                step={0.2}
                value={rc}
                onChange={(e) => setRc(parseFloat(e.target.value))}
                className="atlas-slider w-full"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-medium">
                <span>Shift <MathTex tex="R_s" /></span>
                <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  {rs.toFixed(1)} <MathTex tex="\text{\AA}" />
                </span>
              </span>
              <input
                type="range"
                min={1.0}
                max={5.0}
                step={0.2}
                value={rs}
                onChange={(e) => setRs(parseFloat(e.target.value))}
                className="atlas-slider w-full"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-medium">
                <span>Width <MathTex tex="\eta" /></span>
                <span className="font-mono tabular-nums">
                  {eta.toFixed(1)} <MathTex tex="\text{\AA}^{-2}" />
                </span>
              </span>
              <input
                type="range"
                min={0.2}
                max={3.0}
                step={0.1}
                value={eta}
                onChange={(e) => setEta(parseFloat(e.target.value))}
                className="atlas-slider w-full"
              />
            </label>

            <div className="flex flex-col gap-1">
              <span className="font-medium">
                Exponent <MathTex tex="\zeta" />
              </span>
              <div className="flex gap-1">
                {ZETA_OPTIONS.map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZeta(z)}
                    className={`flex-1 rounded py-1 font-mono text-[11px] ${
                      zeta === z
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-white border border-zinc-200 dark:bg-[#151b26] dark:border-[#2a3242]'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-medium">
                Phase <MathTex tex="\lambda" />
              </span>
              <div className="flex gap-1">
                {([1, -1] as const).map((lam) => (
                  <button
                    key={lam}
                    type="button"
                    onClick={() => setLambda(lam)}
                    className={`flex-1 rounded py-1 font-mono text-[11px] ${
                      lambda === lam
                        ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
                        : 'bg-white border border-zinc-200 dark:bg-[#151b26] dark:border-[#2a3242]'
                    }`}
                  >
                    {lam === 1 ? '+1 (0°)' : '-1 (180°)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/40 p-3 dark:border-[#232936] dark:bg-[#0f131b]">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium">
                  Cutoff <MathTex tex="f_c(R_{ij})" /> &amp; Radial <MathTex tex="G^{\mathrm{rad}}" />
                </span>
                <span className="font-mono text-[10.5px] text-zinc-500">
                  Teal: <MathTex tex="f_c" /> · Amber: <MathTex tex="G^{\mathrm{rad}}" />
                </span>
              </div>
              <svg viewBox={`0 0 ${acsfPlots.w} ${acsfPlots.h}`} className="w-full">
                <line
                  x1={acsfPlots.padL}
                  x2={acsfPlots.w - acsfPlots.padR}
                  y1={acsfPlots.baseY}
                  y2={acsfPlots.baseY}
                  stroke="currentColor"
                  className="text-zinc-300 dark:text-zinc-700"
                />
                <line
                  x1={acsfPlots.rcX}
                  x2={acsfPlots.rcX}
                  y1={acsfPlots.padT}
                  y2={acsfPlots.baseY}
                  stroke="currentColor"
                  strokeDasharray="3 3"
                  className="text-teal-500/60"
                />
                <path
                  d={acsfPlots.fcPath}
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="4 3"
                  strokeWidth={1.7}
                  className="text-teal-600 dark:text-teal-400"
                />
                <path
                  d={acsfPlots.radPath}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  className="text-amber-600 dark:text-amber-400"
                />
                <text x={acsfPlots.padL} y={acsfPlots.h - 6} className="fill-zinc-500 font-mono text-[9px]">
                  0 Å
                </text>
                <text x={acsfPlots.rcX} y={acsfPlots.h - 6} textAnchor="middle" className="fill-teal-600 font-mono text-[9px] dark:fill-teal-400">
                  R_c={rc.toFixed(1)}
                </text>
                <text x={acsfPlots.w - acsfPlots.padR} y={acsfPlots.h - 6} textAnchor="end" className="fill-zinc-500 font-mono text-[9px]">
                  8 Å
                </text>
              </svg>
            </div>

            <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/40 p-3 dark:border-[#232936] dark:bg-[#0f131b]">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium">
                  Angular Term <MathTex tex="2^{1-\zeta}(1+\lambda\cos\theta_{ijk})^\zeta" />
                </span>
                <span className="font-mono text-[10.5px] text-zinc-500">
                  Peak at {lambda === 1 ? '0° / 360°' : '180°'}
                </span>
              </div>
              <svg viewBox={`0 0 ${acsfPlots.w} ${acsfPlots.h}`} className="w-full">
                <line
                  x1={acsfPlots.padL}
                  x2={acsfPlots.w - acsfPlots.padR}
                  y1={acsfPlots.baseY}
                  y2={acsfPlots.baseY}
                  stroke="currentColor"
                  className="text-zinc-300 dark:text-zinc-700"
                />
                <path
                  d={acsfPlots.angPath}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  className="text-teal-600 dark:text-teal-400"
                />
                <text x={acsfPlots.padL} y={acsfPlots.h - 6} className="fill-zinc-500 font-mono text-[9px]">
                  0°
                </text>
                <text x={(acsfPlots.padL + acsfPlots.w - acsfPlots.padR) / 2} y={acsfPlots.h - 6} textAnchor="middle" className="fill-zinc-500 font-mono text-[9px]">
                  180°
                </text>
                <text x={acsfPlots.w - acsfPlots.padR} y={acsfPlots.h - 6} textAnchor="end" className="fill-zinc-500 font-mono text-[9px]">
                  360°
                </text>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                id="soap-preset-graphene"
                type="button"
                onClick={() => { setNEle(1); setNMax(8); setLMax(8); }}
                className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#151b26]"
              >
                Graphene (<MathTex tex="N_{\mathrm{ele}}=1" />)
              </button>
              <button
                id="soap-preset-hbn"
                type="button"
                onClick={() => { setNEle(2); setNMax(8); setLMax(8); }}
                className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#151b26]"
              >
                h-BN (<MathTex tex="N_{\mathrm{ele}}=2" />)
              </button>
              <button
                id="soap-preset-hea"
                type="button"
                onClick={() => { setNEle(6); setNMax(8); setLMax(8); }}
                className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#151b26]"
              >
                6-Element HEA (<MathTex tex="N_{\mathrm{ele}}=6" />)
              </button>
            </div>
            <div className="font-mono text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              <MathTex tex={`N_{\\mathrm{SOAP}} = ${soapDimension.current.toLocaleString()}`} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 text-xs dark:border-[#232936] dark:bg-[#10141c]">
            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-medium">
                <span>Elements <MathTex tex="N_{\mathrm{ele}}" /></span>
                <span className="font-mono tabular-nums text-teal-600 dark:text-teal-400">{nEle}</span>
              </span>
              <input
                id="soap-nele-slider"
                type="range"
                min={1}
                max={12}
                step={1}
                value={nEle}
                onChange={(e) => setNEle(parseInt(e.target.value, 10))}
                className="atlas-slider w-full"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-medium">
                <span>Radial <MathTex tex="n_{\max}" /></span>
                <span className="font-mono tabular-nums">{nMax}</span>
              </span>
              <input
                type="range"
                min={4}
                max={12}
                step={1}
                value={nMax}
                onChange={(e) => setNMax(parseInt(e.target.value, 10))}
                className="atlas-slider w-full"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="flex justify-between font-medium">
                <span>Angular <MathTex tex="l_{\max}" /></span>
                <span className="font-mono tabular-nums">{lMax}</span>
              </span>
              <input
                type="range"
                min={4}
                max={12}
                step={1}
                value={lMax}
                onChange={(e) => setLMax(parseInt(e.target.value, 10))}
                className="atlas-slider w-full"
              />
            </label>
          </div>

          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/40 p-3 dark:border-[#232936] dark:bg-[#0f131b]">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium">
                Quadratic Species Scaling: <MathTex tex="N_{\mathrm{SOAP}} = \frac{n_{\max}^2 N_{\mathrm{ele}}^2 + n_{\max} N_{\mathrm{ele}}}{2}(l_{\max}+1)" />
              </span>
            </div>
            <svg viewBox={`0 0 ${soapDimension.w} ${soapDimension.h}`} className="w-full max-h-40">
              <line
                x1={soapDimension.padL}
                x2={soapDimension.w - soapDimension.padR}
                y1={soapDimension.h - soapDimension.padB}
                y2={soapDimension.h - soapDimension.padB}
                stroke="currentColor"
                className="text-zinc-300 dark:text-zinc-700"
              />
              <path
                d={soapDimension.path}
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                className="text-amber-600 dark:text-amber-400"
              />
              <circle
                cx={soapDimension.curX}
                cy={soapDimension.curY}
                r={5}
                className="fill-teal-500 stroke-white dark:stroke-[#0f131b]"
                strokeWidth={1.5}
              />
              <text x={soapDimension.padL} y={soapDimension.h - 8} className="fill-zinc-500 font-mono text-[9px]">
                1 species
              </text>
              <text x={soapDimension.w - soapDimension.padR} y={soapDimension.h - 8} textAnchor="end" className="fill-zinc-500 font-mono text-[9px]">
                12 species ({soapDimension.maxDim.toLocaleString()} dims)
              </text>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
