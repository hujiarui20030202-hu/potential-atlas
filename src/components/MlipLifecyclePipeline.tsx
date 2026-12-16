import {
  Activity,
  ArrowRight,
  BookOpen,
  Cpu,
  Database,
  Filter,
  FlaskConical,
  GitBranch,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { AppRoute } from '../hooks/useAppRouter';
import type { LearnModuleCode } from '../types/content';
import { MathTex, RichMathText } from './MathTex';

export type PipelineStageId =
  | 'data-collection'
  | 'curation'
  | 'representation'
  | 'training'
  | 'active-learning'
  | 'evaluation';

interface PipelineStageSpec {
  id: PipelineStageId;
  num: string;
  shortTitle: string;
  title: string;
  icon: typeof Database;
  accent: string;
  inputs: string;
  operation: string;
  outputs: string;
  equation: string;
  failureIfSkipped: string;
  moduleCode: LearnModuleCode;
  methodId: string;
  methodLabel: string;
}

const STAGES: PipelineStageSpec[] = [
  {
    id: 'data-collection',
    num: '01',
    shortTitle: 'Sample & DFT',
    title: 'Quantum Reference & Diverse Sampling',
    icon: Database,
    accent: 'text-amber-700 dark:text-amber-400',
    inputs: 'Crystal / molecular seeds, temperature & pressure ranges, reaction paths',
    operation:
      'Explore non-equilibrium configurations via Normal-Mode Sampling, rattled & sheared supercells, high-$T$ AIMD, and NEB transition tubes, then run consistent single-point DFT.',
    outputs: 'Raw configurations $\\mathbf{R}$ with $E_{\\mathrm{DFT}}, \\mathbf{F}_{\\mathrm{DFT}}, \\boldsymbol{\\sigma}_{\\mathrm{DFT}}$',
    equation: '\\mathbf{R} = \\mathbf{R}_0 + \\delta\\mathbf{R}_{\\mathrm{rattle/NMS}}, \\qquad (E, \\mathbf{F}, \\boldsymbol{\\sigma}) = \\mathcal{O}_{\\mathrm{DFT}}(\\mathbf{R})',
    failureIfSkipped:
      'Training solely on relaxed equilibrium endpoints misses repulsive walls and harmonic curvature, triggering phonon softening and MD blowups.',
    moduleCode: '05',
    methodId: 'noneq-rattling-nms',
    methodLabel: 'Non-Equilibrium Rattling & NMS',
  },
  {
    id: 'curation',
    num: '02',
    shortTitle: 'Curate & Prune',
    title: 'Hygiene, Reference Alignment & Sparsification',
    icon: Filter,
    accent: 'text-teal-700 dark:text-teal-400',
    inputs: 'Raw DFT trajectory logs ($10^4\\text{--}10^7$ frames) & setup metadata',
    operation:
      'Reject unconverged SCF steps and core overlaps ($r_{ij} < 0.65\\,\\text{\\AA}$), subtract per-element reference energies $E_0^Z$, and compress redundant AIMD steps via FPS / DIRECT clustering.',
    outputs: 'Clean, de-duplicated, fidelity-aligned dataset ($10^3\\text{--}10^5$ diverse frames)',
    equation: 'E_{\\mathrm{rel}} = E_{\\mathrm{DFT}} - \\sum_{i=1}^N E_0^{Z_i}, \\qquad \\mathbf{x}_{k+1} = \\arg\\max_{\\mathbf{x}} \\min_{j \\le k} \\|\\phi(\\mathbf{x}) - \\phi(\\mathbf{x}_j)\\|_2',
    failureIfSkipped:
      'One unconverged DFT outlier injects $10^3\\,\\mathrm{eV/\\text{\\AA}}$ gradients that corrupt weights; unpruned trajectories waste $5\\text{--}10\\times$ GPU hours.',
    moduleCode: '05',
    methodId: 'sparsification-fps-cur-direct',
    methodLabel: 'FPS, CUR & DIRECT Sparsification',
  },
  {
    id: 'representation',
    num: '03',
    shortTitle: 'Symmetry Graph',
    title: 'Local Cutoff Graph & Symmetry Encoding',
    icon: GitBranch,
    accent: 'text-sky-700 dark:text-sky-400',
    inputs: 'Cleaned nuclear coordinates $\\mathbf{R}$ & atomic numbers $\\mathbf{Z}$',
    operation:
      'Construct smooth neighbor edges inside cutoff $r_c$ ($C^2$ envelope) and map neighborhoods into invariant descriptors ($\\mathbf{G}_i$, SOAP, ACE) or $O(3)$-equivariant tensor features ($Y_\\ell^m$).',
    outputs: 'Exact translation-, rotation-, and permutation-consistent atomic embeddings $\\mathbf{h}_i$',
    equation: '\\mathbf{h}_i(\\mathbf{R}) \\xrightarrow{Q \\in O(3)} D(Q)\\mathbf{h}_i(\\mathbf{R}), \\qquad f_c(r_{ij}) \\to 0\\;\\; (r_{ij} \\ge r_c)',
    failureIfSkipped:
      'Discontinuous step cutoffs spike forces when neighbors cross $r_c$; raw Cartesian inputs memorize global orientations instead of local chemistry.',
    moduleCode: '02',
    methodId: 'equivariant-manybody-gnns',
    methodLabel: 'Equivariant & Many-Body GNNs',
  },
  {
    id: 'training',
    num: '04',
    shortTitle: 'Train & -∇E',
    title: 'Regression, Autograd Forces & Loss Weighting',
    icon: Cpu,
    accent: 'text-amber-700 dark:text-amber-400',
    inputs: 'Symmetry features $\\mathbf{h}_i$ + normalized $(E_{\\mathrm{rel}}, \\mathbf{F}, \\boldsymbol{\\sigma})$ targets',
    operation:
      'Sum per-atom energies $E_\\theta = \\sum_i \\varepsilon_i$, compute conservative forces $\\mathbf{F}_i = -\\nabla_{\\mathbf{r}_i} E_\\theta$ via automatic differentiation, and optimize weighted Huber energy/force/stress loss.',
    outputs: 'Smooth, curl-free trained checkpoint $\\theta^*$ preserving NVE energy conservation',
    equation: 'E_{\\theta} = \\sum_{i=1}^N \\varepsilon_i(\\mathbf{h}_i), \\qquad \\mathbf{F}_i = -\\frac{\\partial E_{\\theta}}{\\partial \\mathbf{r}_i}, \\qquad \\boldsymbol{\\sigma} = \\frac{1}{V}\\frac{\\partial E_{\\theta}}{\\partial \\boldsymbol{\\varepsilon}}',
    failureIfSkipped:
      'Predicting direct vector forces breaks curl-free integrability ($\\oint \\mathbf{F}\\cdot d\\mathbf{r} \\neq 0$), causing microcanonical NVE heating and noisy phonons.',
    moduleCode: '03',
    methodId: 'conservative-vs-direct-forces',
    methodLabel: 'Conservative (-∇E) vs. Direct Forces',
  },
  {
    id: 'active-learning',
    num: '05',
    shortTitle: 'Active UQ Loop',
    title: 'Exploration & Epistemic Uncertainty Feedback',
    icon: Activity,
    accent: 'text-teal-700 dark:text-teal-400',
    inputs: 'Provisional MLIP $\\theta^{(t)}$ + unseen $T/P$ MD trajectories',
    operation:
      'Monitor force uncertainty $\\sigma_F$ (via QBC, shallow ensembles, LLPR, or MaxVol $\\gamma_i$) during accelerated exploration MD and loop uncertain geometries ($\\tau_{\\mathrm{low}} \\le \\sigma_F \\le \\tau_{\\mathrm{high}}$) back to Stage 1 DFT.',
    outputs: 'Targeted missing physics snapshots looping back to expand training support',
    equation: '\\sigma_F(\\mathbf{R}_i) = \\sqrt{\\frac{1}{K}\\sum_{k=1}^K \\left\\| \\hat{\\mathbf{F}}_i^{(k)} - \\bar{\\mathbf{F}}_i \\right\\|_2^2} \\in [\\tau_{\\mathrm{low}},\\, \\tau_{\\mathrm{high}}]',
    failureIfSkipped:
      'Running long production trajectories blindly leads to silent extrapolation into unseen coordination holes, defects, or rare transition bottlenecks.',
    moduleCode: '05',
    methodId: 'qbc-shallow-ensembles',
    methodLabel: 'QBC & Shallow Head Ensembles',
  },
  {
    id: 'evaluation',
    num: '06',
    shortTitle: 'Audit & Deploy',
    title: 'Physical Observables, Stress Tests & Production MD',
    icon: ShieldCheck,
    accent: 'text-emerald-700 dark:text-emerald-400',
    inputs: 'Converged MLIP $\\theta^*$ + held-out OOD chemistries & experimental targets',
    operation:
      'Verify diatomic core walls, OOD trajectory survival, microcanonical NVE drift, harmonic/anharmonic phonons ($\\kappa_{\\mathrm{SRME}}$), radial distribution $g(r)$, diffusion, and Matbench convex-hull ranking.',
    outputs: 'Validated potential ready for nanosecond / million-atom production science',
    equation: 'h_{\\mathrm{RDF}}(T) = \\int_0^{r_c} \\left| g_{\\mathrm{MLIP}}(r) - g_{\\mathrm{DFT}}(r) \\right| dr, \\qquad \\kappa_{\\mathrm{SRME}} \\ll 0.35',
    failureIfSkipped:
      'Low random-split Force MAE masks catastrophic phonon softening, wrong polymorphic hull rankings, and mid-run dimer collapse.',
    moduleCode: '06',
    methodId: 'md-stability-ood-sanity',
    methodLabel: 'MD Stability & OOD Validation',
  },
];

function StageVisual({ stageId }: { stageId: PipelineStageId }) {
  switch (stageId) {
    case 'data-collection':
      return (
        <svg viewBox="0 0 280 128" className="w-full h-auto">
          <rect x="8" y="8" width="264" height="112" rx="10" className="fill-white dark:fill-[#0c1017] stroke-zinc-200 dark:stroke-[#242c3d]" />
          <text x="20" y="26" className="fill-zinc-500 font-mono text-[9px]">Perturbed Lattices + Reaction Tubes → DFT Oracle</text>
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const cx = 36 + c * 32 + (r === 1 ? 8 : 0);
              const cy = 48 + r * 26;
              const dx = ((r + c) % 2 === 0 ? 5 : -4);
              const dy = (c % 2 === 0 ? -4 : 5);
              return (
                <g key={`${r}-${c}`}>
                  <circle cx={cx} cy={cy} r="5" className="fill-zinc-300 dark:fill-zinc-700" strokeDasharray="2 1" />
                  <circle cx={cx + dx} cy={cy + dy} r="6" className="fill-amber-500/85" />
                  <line x1={cx} y1={cy} x2={cx + dx} y2={cy + dy} className="stroke-amber-600 dark:stroke-amber-300" strokeWidth="1.5" />
                </g>
              );
            })
          )}
          <path d="M 164 72 L 194 72" className="stroke-teal-500" strokeWidth="2" markerEnd="url(#arrow-p)" />
          <rect x="202" y="42" width="58" height="60" rx="8" className="fill-teal-500/10 stroke-teal-500" />
          <text x="231" y="64" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono text-[10px] font-bold">DFT</text>
          <text x="231" y="79" textAnchor="middle" className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.5px]">E, F_i, σ</text>
          <defs>
            <marker id="arrow-p" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M 0 1 L 8 5 L 0 9 z" className="fill-teal-500" />
            </marker>
          </defs>
        </svg>
      );
    case 'curation':
      return (
        <svg viewBox="0 0 280 128" className="w-full h-auto">
          <rect x="8" y="8" width="264" height="112" rx="10" className="fill-white dark:fill-[#0c1017] stroke-zinc-200 dark:stroke-[#242c3d]" />
          <text x="20" y="26" className="fill-zinc-500 font-mono text-[9px]">Descriptor Space: Drop Redundant + SCF Outliers → FPS Core</text>
          {[[38,62],[45,67],[42,56],[52,64],[48,72],[96,86],[104,82],[100,90],[68,48],[74,45]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="3" className="fill-zinc-400/50" />
          ))}
          <circle cx="118" cy="52" r="4.5" className="fill-rose-500" />
          <text x="126" y="55" className="fill-rose-600 dark:fill-rose-400 font-mono text-[8px]">SCF NaN (drop)</text>
          {[
            [45, 64],
            [72, 46],
            [101, 86],
          ].map(([x, y], i) => (
            <circle key={`k-${i}`} cx={x} cy={y} r="5.5" className="fill-none stroke-teal-500" strokeWidth="2" />
          ))}
          <path d="M 145 72 L 178 72" className="stroke-teal-500" strokeWidth="2" />
          <rect x="184" y="42" width="76" height="60" rx="8" className="fill-teal-500/10 stroke-teal-500" />
          <text x="222" y="65" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono text-[9.5px] font-bold">Diverse Core</text>
          <text x="222" y="80" textAnchor="middle" className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8px]">5–10× leaner</text>
        </svg>
      );
    case 'representation':
      return (
        <svg viewBox="0 0 280 128" className="w-full h-auto">
          <rect x="8" y="8" width="264" height="112" rx="10" className="fill-white dark:fill-[#0c1017] stroke-zinc-200 dark:stroke-[#242c3d]" />
          <text x="20" y="26" className="fill-zinc-500 font-mono text-[9px]">Local Cutoff r_c + Angular Equivariant Features Y_l^m</text>
          <circle cx="88" cy="70" r="38" className="fill-sky-500/5 stroke-sky-500" strokeDasharray="4 3" strokeWidth="1.5" />
          <circle cx="88" cy="70" r="8" className="fill-amber-500" />
          <text x="88" y="73" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">i</text>
          {[[66,54],[112,56],[102,94]].map(([x,y],idx)=>(
            <g key={idx}>
              <line x1="88" y1="70" x2={x} y2={y} className="stroke-teal-500" strokeWidth="1.5" />
              <circle cx={x} cy={y} r="5.5" className="fill-teal-500" />
            </g>
          ))}
          <circle cx="144" cy="48" r="4.5" className="fill-zinc-400/60" />
          <text x="152" y="51" className="fill-zinc-500 font-mono text-[8px]">r &gt; r_c (masked 0)</text>
          <rect x="174" y="64" width="84" height="36" rx="7" className="fill-sky-500/10 stroke-sky-500" />
          <text x="216" y="80" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 font-mono text-[9px] font-bold">E(3)-Consistent</text>
          <text x="216" y="92" textAnchor="middle" className="fill-zinc-500 font-mono text-[8px]">G_i / h_i^(L)</text>
        </svg>
      );
    case 'training':
      return (
        <svg viewBox="0 0 280 128" className="w-full h-auto">
          <rect x="8" y="8" width="264" height="112" rx="10" className="fill-white dark:fill-[#0c1017] stroke-zinc-200 dark:stroke-[#242c3d]" />
          <text x="20" y="26" className="fill-zinc-500 font-mono text-[9px]">Forward ε_i → E_tot ; Backward -∇_R E → Exact Curl-Free Forces</text>
          <rect x="20" y="42" width="54" height="28" rx="6" className="fill-zinc-100 dark:fill-[#171d29] stroke-zinc-300 dark:stroke-[#2c364a]" />
          <text x="47" y="59" textAnchor="middle" className="fill-zinc-800 dark:fill-zinc-200 font-mono text-[9.5px]">r_i → ε_i</text>
          <path d="M 76 56 L 106 56" className="stroke-amber-500" strokeWidth="2" />
          <rect x="108" y="42" width="56" height="28" rx="6" className="fill-amber-500/15 stroke-amber-500" />
          <text x="136" y="59" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono text-[9.5px] font-bold">E = Σε_i</text>
          <path d="M 164 62 Q 196 62 196 86 Q 196 98 158 98" fill="none" className="stroke-teal-500" strokeDasharray="3 2" strokeWidth="1.8" />
          <rect x="44" y="84" width="114" height="26" rx="6" className="fill-teal-500/15 stroke-teal-500" />
          <text x="101" y="100" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono text-[9px] font-bold">F_i = -∇_i E (Autograd)</text>
          <text x="234" y="60" textAnchor="middle" className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.5px]">Huber Loss</text>
          <text x="234" y="74" textAnchor="middle" className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.5px]">+ Virial σ</text>
        </svg>
      );
    case 'active-learning':
      return (
        <svg viewBox="0 0 280 128" className="w-full h-auto">
          <rect x="8" y="8" width="264" height="112" rx="10" className="fill-white dark:fill-[#0c1017] stroke-zinc-200 dark:stroke-[#242c3d]" />
          <text x="20" y="26" className="fill-zinc-500 font-mono text-[9px]">MD Exploration Uncertainty Trigger: τ_low ≤ σ_F ≤ τ_high</text>
          <rect x="20" y="44" width="240" height="16" rx="4" className="fill-emerald-500/15" />
          <rect x="115" y="44" width="85" height="16" rx="0" className="fill-amber-500/30 stroke-amber-500" />
          <rect x="200" y="44" width="60" height="16" rx="4" className="fill-rose-500/20" />
          <path d="M 20 82 Q 80 68 135 55 Q 165 48 182 52" fill="none" className="stroke-teal-500" strokeWidth="2.2" />
          <circle cx="158" cy="52" r="5" className="fill-amber-500 stroke-white" strokeWidth="1.5" />
          <text x="65" y="102" className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[8.5px]">Trusted MD</text>
          <text x="155" y="88" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono text-[8.5px] font-bold">Query → Stage 01 DFT</text>
          <text x="230" y="102" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono text-[8.5px]">Abort Broken</text>
        </svg>
      );
    case 'evaluation':
      return (
        <svg viewBox="0 0 280 128" className="w-full h-auto">
          <rect x="8" y="8" width="264" height="112" rx="10" className="fill-white dark:fill-[#0c1017] stroke-zinc-200 dark:stroke-[#242c3d]" />
          <text x="20" y="26" className="fill-zinc-500 font-mono text-[9px]">Verify Core Wall + Flat NVE Energy + Phonons (κ_SRME) + OOD</text>
          {/* Mini NVE flat curve */}
          <rect x="20" y="40" width="74" height="66" rx="6" className="fill-zinc-50 dark:fill-[#141923] stroke-zinc-200 dark:stroke-[#252e3f]" />
          <path d="M 28 70 L 86 70" className="stroke-emerald-500" strokeWidth="2" />
          <text x="57" y="55" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[8px] font-semibold">NVE Flat</text>
          <text x="57" y="96" textAnchor="middle" className="fill-zinc-500 font-mono text-[7.5px]">0 drift</text>
          {/* Mini Dimer Wall */}
          <rect x="103" y="40" width="74" height="66" rx="6" className="fill-zinc-50 dark:fill-[#141923] stroke-zinc-200 dark:stroke-[#252e3f]" />
          <path d="M 111 48 Q 124 94 140 86 T 170 84" fill="none" className="stroke-amber-500" strokeWidth="2" />
          <text x="140" y="55" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono text-[8px] font-semibold">Core ZBL</text>
          <text x="140" y="96" textAnchor="middle" className="fill-zinc-500 font-mono text-[7.5px]">Repulsive</text>
          {/* Mini Phonon/RDF */}
          <rect x="186" y="40" width="74" height="66" rx="6" className="fill-zinc-50 dark:fill-[#141923] stroke-zinc-200 dark:stroke-[#252e3f]" />
          <path d="M 192 90 L 204 88 Q 213 55 220 88 Q 230 72 240 88 L 254 88" fill="none" className="stroke-teal-500" strokeWidth="2" />
          <text x="223" y="55" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono text-[8px] font-semibold">g(r) &amp; ω(q)</text>
          <text x="223" y="99" textAnchor="middle" className="fill-zinc-500 font-mono text-[7.5px]">No ω &lt; 0</text>
        </svg>
      );
  }
}

interface MlipLifecyclePipelineProps {
  onNavigate: (route: AppRoute) => void;
  onSelectModule?: (code: LearnModuleCode) => void;
}

export function MlipLifecyclePipeline({
  onNavigate,
  onSelectModule,
}: MlipLifecyclePipelineProps) {
  const [activeId, setActiveId] = useState<PipelineStageId>('data-collection');

  const idx = STAGES.findIndex((s) => s.id === activeId);
  const stage = STAGES[idx] ?? STAGES[0];
  const nextStage = STAGES[(idx + 1) % STAGES.length];

  return (
    <section className="atlas-card min-w-0 space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 pb-4 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">End-to-End Engineering Architecture</p>
          <h3 className="mt-1 font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Interactive MLIP Lifecycle: Quantum Sampling to Verified Production MD
          </h3>
        </div>
        <button
          id="pipeline-next-stage-btn"
          type="button"
          onClick={() => setActiveId(nextStage.id)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300/80 bg-teal-50/70 px-3 py-1.5 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100/80 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300"
        >
          <span>Step → Stage {nextStage.num}: {nextStage.shortTitle}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Horizontal Scrollable Interactive 6-Stage Flow + Closed-Loop Active Learning Arc */}
      <div className="min-w-0 overflow-x-auto pb-1">
        <div className="min-w-[740px] space-y-2 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-4 dark:border-[#232936] dark:bg-[#0d1118]">
          {/* Stages Row */}
          <div className="grid grid-cols-6 gap-2.5">
            {STAGES.map((st) => {
              const Icon = st.icon;
              const isSelected = st.id === activeId;
              return (
                <button
                  key={st.id}
                  id={`pipeline-node-${st.id}`}
                  type="button"
                  onClick={() => setActiveId(st.id)}
                  className={`group relative flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-teal-500 bg-white shadow-sm ring-2 ring-teal-500/20 dark:border-teal-400 dark:bg-[#141a26]'
                      : 'border-zinc-200 bg-white/80 hover:border-zinc-300 dark:border-[#252e3f] dark:bg-[#141820] dark:hover:border-[#38445c]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className={`font-mono text-[10.5px] font-bold ${st.accent}`}>
                      STAGE {st.num}
                    </span>
                    <Icon className={`h-3.5 w-3.5 ${st.accent}`} />
                  </div>
                  <div className="mt-1.5 text-xs font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
                    {st.shortTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Feedback loop SVG indicator (Stage 5 -> Stage 1) */}
          <div className="relative pt-1">
            <svg viewBox="0 0 720 34" className="w-full h-8">
              {/* Forward flow track */}
              <line x1="60" y1="7" x2="660" y2="7" className="stroke-zinc-300 dark:stroke-[#2b3446]" strokeWidth="1.5" />
              {[60, 180, 300, 420, 540, 660].map((cx, i) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy="7"
                  r={STAGES[i].id === activeId ? '4.5' : '3'}
                  className={
                    STAGES[i].id === activeId
                      ? 'fill-teal-500'
                      : 'fill-zinc-400 dark:fill-zinc-500'
                  }
                />
              ))}
              {/* Active Learning Feedback Arc: Stage 5 (x=540) -> Stage 1 (x=60) */}
              <path
                d="M 540 10 C 540 31, 60 31, 60 12"
                fill="none"
                className="stroke-teal-600/80 dark:stroke-teal-400/80"
                strokeDasharray="4 3"
                strokeWidth="1.75"
              />
              <polygon points="56,14 60,7 64,14" className="fill-teal-600 dark:fill-teal-400" />
              <rect x="200" y="16" width="200" height="15" rx="7" className="fill-teal-50 dark:fill-teal-950/80 stroke-teal-300/70 dark:stroke-teal-800/70" />
              <text x="300" y="26.5" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 font-mono text-[8.5px] font-semibold">
                ↺ Closed-Loop Feedback: Uncertain MD → DFT Stage 01
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Selected Stage Deep-Dive Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-3">
          <StageVisual stageId={stage.id} />
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/20">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              What Breaks If Skipped:
            </span>
            <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
              <RichMathText text={stage.failureIfSkipped} />
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 min-w-0 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-mono text-xs font-bold uppercase ${stage.accent}`}>
                Stage {stage.num}
              </span>
              <h4 className="font-serif text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {stage.title}
              </h4>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-[#232936] dark:bg-[#0e1219]">
                <span className="font-mono text-[10px] font-semibold uppercase text-zinc-500">
                  Inputs
                </span>
                <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichMathText text={stage.inputs} />
                </p>
              </div>
              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-[#232936] dark:bg-[#0e1219]">
                <span className="font-mono text-[10px] font-semibold uppercase text-zinc-500">
                  Outputs
                </span>
                <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichMathText text={stage.outputs} />
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
              <RichMathText text={stage.operation} />
            </p>

            <div className="max-w-full overflow-x-auto rounded-lg border border-zinc-200/80 bg-zinc-50/80 px-3.5 py-2 dark:border-[#232936] dark:bg-[#0c1017]">
              <MathTex tex={stage.equation} display />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-zinc-200/80 pt-3 dark:border-[#232936]">
            {onSelectModule ? (
              <button
                type="button"
                onClick={() => onSelectModule(stage.moduleCode)}
                className="atlas-btn-secondary px-3 py-1.5 text-xs"
              >
                <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                Open Module {stage.moduleCode}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate(`/learn/${stage.moduleCode}`)}
                className="atlas-btn-secondary px-3 py-1.5 text-xs"
              >
                <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                Open Module {stage.moduleCode}
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate(`/methods/${stage.methodId}`)}
              className="atlas-btn-primary px-3 py-1.5 text-xs"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Playbook: {stage.methodLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveId('data-collection')}
              aria-label="Reset pipeline to Stage 01"
              className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-[#19202d]"
            >
              <RotateCcw className="h-3 w-3" />
              Stage 01
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
