import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Layers,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { ActiveLearningLoopLab } from '../components/ActiveLearningLoopLab';
import { ArchitectureFamilyTree } from '../components/ArchitectureFamilyTree';
import {
  AutodiffConservationVisual,
  InteractionLengthScaleVisual,
  InvarianceAndCutoffVisual,
  PhaseSpaceSamplingVisual,
  ValidationHierarchyVisual,
} from '../components/CurriculumConceptVisuals';
import { DescriptorExplorerLab } from '../components/DescriptorExplorerLab';
import { GlossaryTerm } from '../components/GlossaryTerm';
import { LatticeReceptiveFieldLab } from '../components/LatticeReceptiveFieldLab';
import { MathTex, RichMathText } from '../components/MathTex';
import { MlipLifecyclePipeline } from '../components/MlipLifecyclePipeline';
import { RegressionOverfitGprLab } from '../components/RegressionOverfitGprLab';
import { SymmetryEquivarianceWidget } from '../components/SymmetryEquivarianceWidget';
import type { AppRoute } from '../hooks/useAppRouter';
import type { LearnModuleCode } from '../types/content';

interface LearnPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  initialModuleId?: string;
}

interface ModuleMeta {
  id: LearnModuleCode;
  code: LearnModuleCode;
  shortTitle: string;
  title: string;
  subtitle: string;
  objectives: string[];
  playbookLinks: { methodId: string; label: string }[];
}

const MODULES: ModuleMeta[] = [
  {
    id: '01',
    code: '01',
    shortTitle: 'Foundations & Pipeline',
    title: 'Foundations & the End-to-End MLIP Pipeline',
    subtitle: 'Born-Oppenheimer PES, linear O(N) locality scaling, and how every stage connects',
    objectives: [
      'Understand why Born-Oppenheimer quantum forces scale O(N³) while local MLIPs scale O(N).',
      'Trace every stage from non-equilibrium DFT sampling to MD validation and closed-loop active learning.',
    ],
    playbookLinks: [
      { methodId: 'noneq-rattling-nms', label: 'Non-Eq Sampling & NMS' },
      { methodId: 'md-stability-ood-sanity', label: 'MD Stability & OOD Splits' },
    ],
  },
  {
    id: '02',
    code: '02',
    shortTitle: 'Symmetries & Descriptors',
    title: 'Symmetries, Smooth Cutoffs & Chemical Descriptors',
    subtitle: 'Encoding Euclidean E(3) and permutation invariances via ACSFs and SOAP',
    objectives: [
      'See why raw Cartesian coordinates fail rotational and index-permutation invariances.',
      'Explain why C²-smooth cutoff envelopes prevent force spikes and how SOAP scales with species.',
    ],
    playbookLinks: [
      { methodId: 'classical-kernel-descriptors', label: 'ACSF, SOAP, MTP & ACE' },
      { methodId: 'short-range-zbl-cutoff', label: 'ZBL Core & Smooth Cutoffs' },
    ],
  },
  {
    id: '03',
    code: '03',
    shortTitle: 'Regression & -∇E Forces',
    title: 'PES Regression: HD-NNPs, Sparse GPR & Conservative Gradients',
    subtitle: 'Autodiff chain-rule forces, curl-free energy conservation, and posterior uncertainty',
    objectives: [
      'Contrast neural atomic energy sums (HD-NNP) with analytical Sparse Gaussian Processes (GAP).',
      'Explain why differentiating F = -∇E prevents microcanonical NVE energy drift and aids Hessian curvature.',
    ],
    playbookLinks: [
      { methodId: 'conservative-vs-direct-forces', label: 'Conservative vs. Direct Forces' },
      { methodId: 'loss-huber-weighting', label: 'Huber & Force-Stress Weighting' },
    ],
  },
  {
    id: '04',
    code: '04',
    shortTitle: 'ACE, GNNs & Physics Priors',
    title: 'Body-Order Completeness, Equivariant GNNs & Long-Range Physics',
    subtitle: 'From ACE cluster expansions and O(3) tensors to MPI locality, ZBL repulsion, and 1/r Ewald tails',
    objectives: [
      'Resolve the 3-body power-spectrum degeneracy via ACE and Clebsch-Gordan equivariant message passing.',
      'Balance multi-hop receptive fields against single-hop MPI scaling and bolt-on physical priors.',
    ],
    playbookLinks: [
      { methodId: 'equivariant-manybody-gnns', label: 'Equivariant Many-Body GNNs' },
      { methodId: 'long-range-electrostatics-dispersion', label: 'Long-Range Ewald & Dispersion' },
    ],
  },
  {
    id: '05',
    code: '05',
    shortTitle: 'Sampling & Active Learning',
    title: 'Dataset Curation, Sparsification & Active Learning Loops',
    subtitle: 'Eliminating redundancy via FPS/DIRECT and hunting rare failure modes with QbC & HAL',
    objectives: [
      'Recognize why equilibrium relaxations alone induce phonon softening and missing barriers.',
      'Design closed-loop explore–filter–DFT–retrain cycles using QbC, LLPR, MaxVol, and HAL biases.',
    ],
    playbookLinks: [
      { methodId: 'sparsification-fps-cur-direct', label: 'FPS, CUR & DIRECT Pruning' },
      { methodId: 'qbc-shallow-ensembles', label: 'QbC & Shallow Head Ensembles' },
    ],
  },
  {
    id: '06',
    code: '06',
    shortTitle: 'Validation & Showcases',
    title: 'Physical Observables, Stress Testing & Scientific Milestones',
    subtitle: 'Moving past static parity plots to diatomic scans, NVE conservation, κ_SRME phonons, and OOD tests',
    objectives: [
      'Diagnose why two potentials with identical 18 meV/Å Force MAE behave radically differently in MD.',
      'Audit production potentials across 1st-order errors, 2nd/3rd-order phonons, RDF/diffusivity, and experiment.',
    ],
    playbookLinks: [
      { methodId: 'phonons-thermal-elastic', label: 'Phonons & κ_SRME Audits' },
      { methodId: 'mlip-arena-benchmarks', label: 'MLIP Arena Physics Suites' },
    ],
  },
];

const LEGACY_MODULE_MAP: Record<string, LearnModuleCode> = {
  '4.1': '01',
  '4.2': '02',
  '4.3': '03',
  '4.4': '04',
  '4.5': '05',
  '4.6': '06',
};

interface QuizQuestion {
  id: string;
  prompt: string;
  options: { label: string; correct: boolean; explanation: string }[];
}

const QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    prompt:
      'Why does the classical SOAP vector length $N_{\\mathrm{SOAP}}$ become prohibitive above $5\\text{--}6$ chemical elements while modern GNNs cover $89+$ elements effortlessly?',
    options: [
      {
        label:
          'SOAP sums over species pairs $(s, s^{\\prime})$ explicitly, scaling as $\\mathcal{O}(N_{\\mathrm{ele}}^2)$, whereas GNNs embed elements into a fixed-width latent vector $\\mathbf{h}_i \\in \\mathbb{R}^d$.',
        correct: true,
        explanation:
          'Correct! The SOAP power spectrum grows quadratically with $N_{\\mathrm{ele}}$ because every species-pair radial channel $p_{nn^{\\prime}l}^{i,ss^{\\prime}}$ is stored explicitly.',
      },
      {
        label: 'SOAP cannot satisfy rotational invariance for more than two elements.',
        correct: false,
        explanation:
          'Incorrect — the power spectrum sum over $m$ preserves exact $SO(3)$ invariance for any number of species.',
      },
      {
        label: 'GNNs ignore bond angles and only keep pairwise distances.',
        correct: false,
        explanation:
          'Incorrect — equivariant GNNs encode directional geometry via spherical harmonics $Y_\\ell^m(\\hat{\\mathbf{r}}_{ij})$.',
      },
    ],
  },
  {
    id: 'q2',
    prompt:
      'Switching from $6$-layer NequIP ($r_c = 6\\,\\text{\\AA}$) to strictly local Allegro ($r_c = 6\\,\\text{\\AA}$) cuts multi-GPU LAMMPS communication dramatically. Why?',
    options: [
      {
        label: 'Allegro computes non-conservative direct forces without autograd.',
        correct: false,
        explanation:
          'Incorrect — Allegro computes exact conservative forces $\\mathbf{F}_i = -\\nabla_{\\mathbf{r}_i} E$.',
      },
      {
        label:
          'Message passing grows effective radius to $R_{\\mathrm{eff}} = T \\cdot r_c$ (e.g., $96 \\to 20{,}834$ neighbors in bulk water at $T=6$), while Allegro stays strictly locked at $1\\cdot r_c$.',
        correct: true,
        explanation:
          'Exact! Each MPI rank only exchanges a $1\\cdot r_c$ ghost halo instead of intermediate embeddings over a $(T \\cdot r_c)^3$ volume.',
      },
      {
        label: 'Allegro drops $O(3)$ equivariance in favor of 2-body splines.',
        correct: false,
        explanation:
          'Incorrect — Allegro keeps full $E(3)$-equivariant iterated pair tensor products inside $r_c$.',
      },
    ],
  },
  {
    id: 'q3',
    prompt:
      'Why do validation protocols favor $E_{\\mathrm{RMSE}}$ over $E_{\\mathrm{MAD}}$ alongside secondary observables like RDF $g(r)$ and phonon dispersion $\\omega(\\mathbf{q})$?',
    options: [
      {
        label:
          'Squaring errors makes RMSE sensitive to rare high-error outliers that cause MD crashes, while RDF and phonons verify curvature and sampling beyond static frames.',
        correct: true,
        explanation:
          'Correct! A handful of unphysical PES holes barely move MAD, yet easily blow up an MD trajectory; RMSE and dynamical observables expose both.',
      },
      {
        label: 'MAD cannot be computed for atomic forces.',
        correct: false,
        explanation:
          'Incorrect — force MAD and force RMSE are both routinely computed on Cartesian components.',
      },
      {
        label: 'Phonon spectra only depend on isolated equilibrium total energy.',
        correct: false,
        explanation:
          'Incorrect — phonons depend on the second-derivative Hessian matrix $\\partial^2 E / \\partial R_{\\alpha} \\partial R_{\\beta}$ around minima.',
      },
    ],
  },
  {
    id: 'q4',
    prompt:
      'In closed-loop active learning (DP-GEN / QbC), why enforce both a lower uncertainty threshold $\\tau_{\\mathrm{low}}$ AND an upper cap $\\tau_{\\mathrm{high}}$?',
    options: [
      {
        label:
          'Frames below $\\tau_{\\mathrm{low}}$ are already well-interpolated (save DFT budget), while frames above $\\tau_{\\mathrm{high}}$ have exploded into unphysical nuclear overlaps whose Kohn-Sham SCF often fails to converge.',
        correct: true,
        explanation:
          'Exact! Only the middle candidate window $[\\tau_{\\mathrm{low}}, \\tau_{\\mathrm{high}}]$ delivers clean, maximally informative DFT training labels.',
      },
      {
        label: 'Above $\\tau_{\\mathrm{high}}$, automatic differentiation runs backwards faster.',
        correct: false,
        explanation:
          'Incorrect — autograd cost depends on network graph depth, not ensemble uncertainty spread.',
      },
      {
        label: 'To prevent FPS from computing Euclidean distances.',
        correct: false,
        explanation:
          'Incorrect — FPS deduplicates geometry coverage afterward; $\\tau_{\\mathrm{high}}$ guards trajectory sanity before DFT submission.',
      },
    ],
  },
];

export function LearnPage({ onNavigate, initialModuleId }: LearnPageProps) {
  const [activeId, setActiveId] = useState<ModuleMeta['id']>(() => {
    if (!initialModuleId) return '01';
    const mapped = LEGACY_MODULE_MAP[initialModuleId] ?? initialModuleId;
    if (MODULES.some((m) => m.id === mapped)) {
      return mapped as LearnModuleCode;
    }
    return '01';
  });
  const [showTopPipeline, setShowTopPipeline] = useState<boolean>(false);
  const [nAtomsDemo, setNAtomsDemo] = useState<number>(500);
  const [lab04Tab, setLab04Tab] = useState<'receptive' | 'symmetry' | 'tree'>(
    'receptive'
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const activeIdx = MODULES.findIndex((m) => m.id === activeId);
  const activeMod = MODULES[activeIdx] ?? MODULES[0];
  const prevMod = activeIdx > 0 ? MODULES[activeIdx - 1] : null;
  const nextMod = activeIdx < MODULES.length - 1 ? MODULES[activeIdx + 1] : null;

  const selectModule = (id: LearnModuleCode) => {
    setActiveId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quizScore = QUIZ.reduce((acc, q) => {
    const idx = answers[q.id];
    if (idx !== undefined && q.options[idx]?.correct) return acc + 1;
    return acc;
  }, 0);
  const quizAnswered = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      <header className="border-b border-zinc-200 pb-6 dark:border-[#232936]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="atlas-kicker">
              Interactive Graduate Curriculum · PotentialAtlas
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
              Machine-Learned Interatomic Potentials: Principles to Production
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              Six self-contained visual modules taking you step-by-step from Quantum PES scaling
              and <GlossaryTerm id="equivariance">Euclidean symmetries</GlossaryTerm> to
              conservative <GlossaryTerm id="conservative-forces">autograd forces</GlossaryTerm>,
              active learning, and <GlossaryTerm id="phonon-softening">physical validation</GlossaryTerm>.
            </p>
          </div>

          {activeId !== '01' && (
            <button
              id="toggle-pipeline-map-btn"
              type="button"
              onClick={() => setShowTopPipeline((v) => !v)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                showTopPipeline
                  ? 'border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-500/60 dark:bg-teal-950/50 dark:text-teal-300'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#2a3140] dark:bg-[#141820] dark:text-zinc-300'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>
                {showTopPipeline
                  ? 'Hide End-to-End Pipeline Map'
                  : 'View End-to-End Pipeline Map'}
              </span>
            </button>
          )}
        </div>

        {/* Mobile Syllabus Strip */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => selectModule(m.id)}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeId === m.id
                  ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-zinc-200 bg-white text-zinc-700 dark:border-[#262e3e] dark:bg-[#141820] dark:text-zinc-300'
              }`}
            >
              {m.code} {m.shortTitle}
            </button>
          ))}
        </div>
      </header>

      {activeId !== '01' && showTopPipeline && (
        <MlipLifecyclePipeline
          onNavigate={onNavigate}
          onSelectModule={(mod) => {
            setShowTopPipeline(false);
            selectModule(mod);
          }}
        />
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sticky Left Curriculum Roadmap Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 space-y-5">
            <div className="atlas-card p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-zinc-100 pb-2.5 dark:border-[#232936]">
                <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                  Curriculum Path
                </span>
              </div>
              <ul className="space-y-1">
                {MODULES.map((m) => {
                  const isActive = activeId === m.id;
                  return (
                    <li key={m.id}>
                      <button
                        id={`syllabus-mod-${m.id}`}
                        type="button"
                        onClick={() => selectModule(m.id)}
                        className={`w-full rounded-lg px-2.5 py-2 text-left text-xs leading-snug transition-colors ${
                          isActive
                            ? 'bg-teal-50 font-semibold text-teal-900 dark:bg-teal-950/50 dark:text-teal-200'
                            : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#1b2230] dark:hover:text-zinc-200'
                        }`}
                      >
                        <span className="mr-1.5 font-mono text-[11px] text-amber-700 dark:text-amber-400">
                          {m.code}
                        </span>
                        {m.shortTitle}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="atlas-card-muted p-4 text-xs space-y-2.5">
              <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                Connected Playbook &amp; Timeline
              </div>
              <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                Pair mathematical concepts directly with research improvement recipes and historical breakthroughs.
              </p>
              <div className="flex flex-col gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/methods')}
                  className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Methods Playbook (25) →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/history')}
                  className="inline-flex items-center gap-1.5 font-medium text-amber-700 hover:underline dark:text-amber-400"
                >
                  <Layers className="h-3.5 w-3.5" />
                  2007–2026 MLIP History →
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Active Module Content Column */}
        <div className="min-w-0 lg:col-span-9 space-y-6">
          {/* Standardized Module Header + Key Objectives Banner */}
          <div className="atlas-card p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                MODULE {activeMod.code} OF 0{MODULES.length}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeMod.playbookLinks.map((pl) => (
                  <button
                    key={pl.methodId}
                    type="button"
                    onClick={() => onNavigate(`/methods/${pl.methodId}`)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#10141c] dark:text-zinc-300 dark:hover:text-teal-300"
                  >
                    <FlaskConical className="h-2.5 w-2.5 text-teal-600 dark:text-teal-400" />
                    <span>{pl.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <h2 className="font-serif text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {activeMod.title}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              {activeMod.subtitle}
            </p>

            <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-[#232936] dark:bg-[#0e1219]">
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                <Target className="h-3.5 w-3.5" />
                Learning Objectives
              </div>
              <ul className="space-y-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                {activeMod.objectives.map((obj) => (
                  <li key={obj} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                    <span>
                      <RichMathText text={obj} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ==============================================================
              MODULE 01: Foundations & End-to-End Pipeline
              ============================================================== */}
          {activeId === '01' && (
            <div className="space-y-6">
              {/* Interactive 6-Stage End-to-End Workflow Pipeline */}
              <MlipLifecyclePipeline
                onNavigate={onNavigate}
                onSelectModule={selectModule}
              />

              <div className="grid gap-4 md:grid-cols-3">
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    1 · Local Decomposition
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Atomic coordinates <MathTex tex="\mathbf{R}" /> inside a spherical{' '}
                    <GlossaryTerm id="cutoff-radius">cutoff <MathTex tex="r_c" /></GlossaryTerm> map
                    to symmetry-preserving descriptors <MathTex tex="\mathbf{h}_i" />, honoring{' '}
                    <GlossaryTerm id="nearsightedness">electronic nearsightedness</GlossaryTerm>.
                  </p>
                </div>
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-teal-600 dark:text-teal-400">
                    2 · Exact Conservative Forces
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Atomic energies sum to <MathTex tex="E = \sum_i \varepsilon_i" />, and{' '}
                    <GlossaryTerm id="conservative-forces">analytical forces</GlossaryTerm> follow
                    automatically via <MathTex tex="\mathbf{F}_i = -\nabla_{\mathbf{r}_i} E" />.
                  </p>
                </div>
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    3 · Core Statistical Rule
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    MLIPs achieve <em>ab initio</em> quantum fidelity at millisecond cost{' '}
                    <strong>only inside configurations spanned cleanly by training data</strong>—always
                    pair MD with extrapolation monitoring.
                  </p>
                </div>
              </div>

              <div className="atlas-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="atlas-kicker">Interactive Scaling Comparison</p>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Kohn-Sham DFT <MathTex tex="\mathcal{O}(N^3)" /> vs. Local MLIP{' '}
                      <MathTex tex="\mathcal{O}(N)" />
                    </h3>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-teal-700 dark:text-teal-400">
                    <MathTex tex={`N = ${nAtomsDemo}\\text{ atoms}`} />
                  </span>
                </div>
                <input
                  type="range"
                  min={32}
                  max={5000}
                  step={16}
                  value={nAtomsDemo}
                  onChange={(e) => setNAtomsDemo(parseInt(e.target.value, 10))}
                  className="atlas-slider w-full"
                />
                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg bg-zinc-50 p-3 dark:bg-[#0f131b]">
                    <div className="font-mono text-[10px] uppercase text-zinc-500">
                      Relative DFT Compute <MathTex tex="\propto (N/32)^3" />
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                      {Math.round(Math.pow(nAtomsDemo / 32, 3)).toLocaleString()}×
                    </div>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-3 dark:bg-[#0f131b]">
                    <div className="font-mono text-[10px] uppercase text-zinc-500">
                      Relative Local MLIP Compute <MathTex tex="\propto N/32" />
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold tabular-nums text-teal-600 dark:text-teal-400">
                      {(nAtomsDemo / 32).toFixed(1)}×
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Interact directly with conservative <MathTex tex="-\nabla E" /> gradients in real time:
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/')}
                    className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                  >
                    Open 2D LJ Sandbox →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              MODULE 02: Symmetries & Chemical Descriptors
              ============================================================== */}
          {activeId === '02' && (
            <div className="space-y-6">
              <InvarianceAndCutoffVisual />

              <div className="atlas-card p-5 space-y-4">
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  Raw Cartesian positions break translation, rotation, reflection (<MathTex tex="E(3)" />),
                  and atom-ordering symmetries. Descriptors map atomic neighborhoods inside{' '}
                  <MathTex tex="R_c" /> into exact symmetry-invariant fingerprints:
                </p>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-2 dark:border-[#232936] dark:bg-[#0f131b]">
                    <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Atom-Centered Symmetry Functions (ACSFs)
                    </div>
                    <MathTex
                      display
                      tex="f_c(R_{ij}) = \begin{cases} \frac{1}{2}\left[\cos\!\left(\frac{\pi R_{ij}}{R_c}\right)+1\right] & R_{ij} \le R_c \\ 0 & R_{ij} > R_c \end{cases}"
                    />
                    <MathTex
                      display
                      tex="G_i^{\mathrm{rad}} = \sum_{j} e^{-\eta(R_{ij}-R_s)^2} f_c(R_{ij})"
                    />
                    <MathTex
                      display
                      tex="G_i^{\mathrm{ang}} = 2^{1-\zeta}\!\sum_{j,k\neq i} (1+\lambda\cos\theta_{ijk})^\zeta e^{-\eta(R_{ij}^2+R_{ik}^2+R_{jk}^2)} f_c(R_{ij})f_c(R_{ik})f_c(R_{jk})"
                    />
                  </div>

                  <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-2 dark:border-[#232936] dark:bg-[#0f131b]">
                    <div className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                      Smooth Overlap of Atomic Positions (SOAP)
                    </div>
                    <MathTex
                      display
                      tex="\rho_{i,s}(\mathbf{r}) = \sum_j \delta_{ss_j}\exp\!\left(-\frac{\|\mathbf{r}-\mathbf{R}_{ij}\|^2}{2\sigma_a^2}\right) f_c(R_{ij}) \approx \sum_{n,l,m} c_{nlm}^{i,s} G_n(r) Y_l^m(\hat{\mathbf{r}})"
                    />
                    <MathTex
                      display
                      tex="p_{nn'l}^{i,ss'} = \frac{1}{\sqrt{2l+1}}\sum_m \left(c_{nlm}^{i,s}\right)^* c_{n'lm}^{i,s'}, \quad k(A,A') = (\boldsymbol{\xi}_i \cdot \boldsymbol{\xi}_{i'})^\zeta"
                    />
                    <p className="text-[11.5px] text-zinc-600 dark:text-zinc-400">
                      Notice: exponent <MathTex tex="\zeta > 1" /> lifts the 3-body power spectrum into
                      higher-order correlations, while <MathTex tex="N_{\mathrm{SOAP}} \propto N_{\mathrm{ele}}^2" />{' '}
                      limits fixed channels above ~5–6 elements.
                    </p>
                  </div>
                </div>
              </div>

              <DescriptorExplorerLab />
            </div>
          )}

          {/* ==============================================================
              MODULE 03: Regression, Conservative Forces & Loss
              ============================================================== */}
          {activeId === '03' && (
            <div className="space-y-6">
              <AutodiffConservationVisual />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                    High-Dimensional Neural Network Potentials (HD-NNP)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Each species <MathTex tex="s" /> shares an identical atomic MLP{' '}
                    <MathTex tex="E_{\mathrm{NN}}^s" />, keeping total energy permutation-invariant
                    and linear in atom count <MathTex tex="N" />:
                  </p>
                  <MathTex
                    display
                    tex="E_{\mathrm{tot}} = \sum_{s=1}^{N_{\mathrm{ele}}} \sum_{i_s=1}^{N_{\mathrm{atom},s}} E_{\mathrm{NN}}^s(\mathbf{G}_{i_s})"
                  />
                  <MathTex
                    display
                    tex="F_{i,\alpha} = -\frac{\partial E}{\partial r_{i,\alpha}} = -\sum_{j=1}^{N_{\mathrm{atom}}} \sum_{s=1}^{N_{\mathrm{des},j}} \frac{\partial E_{\mathrm{NN}}^j}{\partial G_{j,s}} \cdot \frac{\partial G_{j,s}}{\partial r_{i,\alpha}}"
                  />
                </div>

                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                    Sparse Gaussian Process Regression (GAP)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Learns jointly from energies and gradient operators <MathTex tex="\mathbf{Y} = \hat{\mathbf{L}}^T \mathbf{y}" />{' '}
                    over <MathTex tex="M \ll N" /> sparse inducing environments with closed-form weights
                    and analytical posterior variance:
                  </p>
                  <MathTex
                    display
                    tex="\mathbf{c} = \left(\mathbf{K}_{MM} + (\hat{\mathbf{L}}\mathbf{K}_{NM})^T\mathbf{\Sigma}^{-1}\hat{\mathbf{L}}\mathbf{K}_{NM}\right)^{-1}(\hat{\mathbf{L}}\mathbf{K}_{NM})^T\mathbf{\Sigma}^{-1}\mathbf{Y}"
                  />
                  <MathTex
                    display
                    tex="\mathrm{var}(y_*) = k(\mathbf{x}_*,\mathbf{x}_*) + \sigma_*^2 - \mathbf{k}_*^T(\mathbf{K}_{NN}+\mathbf{\Sigma})^{-1}\mathbf{k}_*"
                  />
                </div>
              </div>

              <div className="atlas-card overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50/80 font-mono text-[10.5px] uppercase text-zinc-500 dark:border-[#232936] dark:bg-[#0f131b]">
                      <th className="px-4 py-2.5">Property</th>
                      <th className="px-4 py-2.5">Neural Net (HD-NNP / GNN)</th>
                      <th className="px-4 py-2.5">Sparse Kernel (GAP / FLARE)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-[#1f2634]">
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Optimization</td>
                      <td className="px-4 py-2.5">Mini-batch AdamW / Huber / SWA</td>
                      <td className="px-4 py-2.5">Exact convex closed-form solve</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Dataset &amp; Inference Scaling</td>
                      <td className="px-4 py-2.5">
                        Scales effortlessly to <MathTex tex="10^7+" /> frames; <MathTex tex="\mathcal{O}(N)" /> eval
                      </td>
                      <td className="px-4 py-2.5">
                        Fit <MathTex tex="\mathcal{O}(NM^2)" />, eval linear in inducing set <MathTex tex="M" />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Uncertainty Quantification</td>
                      <td className="px-4 py-2.5">Needs shallow ensembles / LLPR / latent GMM</td>
                      <td className="px-4 py-2.5">Built-in Bayesian variance <MathTex tex="\sigma^2(\mathbf{x}_*)" /></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <RegressionOverfitGprLab />
            </div>
          )}

          {/* ==============================================================
              MODULE 04: Completeness, Equivariant GNNs & Physics Priors
              ============================================================== */}
          {activeId === '04' && (
            <div className="space-y-6">
              <InteractionLengthScaleVisual />

              <div className="grid gap-4 md:grid-cols-3">
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    1 · Completeness (ACE / MTP)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Pure <MathTex tex="3" />-body power spectra miss degenerate structures. ACE builds a
                    complete body-ordered linear basis:
                  </p>
                  <MathTex tex="E_i = \sum_{\boldsymbol{v}} c_{\boldsymbol{v}} B_{i\boldsymbol{v}}" display />
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                    2 · Equivariant MPNNs
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Passing directional irreps <MathTex tex="\phi(Q\mathbf{R}) = D(Q)\phi(\mathbf{R})" /> across{' '}
                    <MathTex tex="T" /> layers yields <MathTex tex="R_{\mathrm{eff}} = T\cdot r_c" />{' '}
                    (e.g., <MathTex tex="96 \to 20{,}834" /> water neighbors at <MathTex tex="T=6" />).
                  </p>
                  <MathTex tex="\mathbf{m}_i^{(t+1)} = \sum_{j\in\mathcal{N}(i)} M_t(\mathbf{h}_i^{(t)}, \mathbf{h}_j^{(t)}, \mathbf{e}_{ij})" display />
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    3 · Long-Range Priors (QEq / LES)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Global electrostatics and dispersion pair non-local Ewald potentials with short-range cores:
                  </p>
                  <MathTex tex="E_{\mathrm{tot}} = E_{\mathrm{SR}}(\mathbf{R}) + E_{\mathrm{Ewald}}(\mathbf{R}, Q) + E_{\mathrm{D3}}" display />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['receptive', '1 · Receptive Field & Allegro Locality'],
                      ['symmetry', '2 · O(3) Equivariance Rotation Test'],
                      ['tree', '3 · Interactive Architecture Lineage'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      id={`lab04-tab-${key}`}
                      type="button"
                      onClick={() => setLab04Tab(key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        lab04Tab === key
                          ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                          : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {lab04Tab === 'receptive' && <LatticeReceptiveFieldLab />}
                {lab04Tab === 'symmetry' && <SymmetryEquivarianceWidget />}
                {lab04Tab === 'tree' && <ArchitectureFamilyTree />}
              </div>
            </div>
          )}

          {/* ==============================================================
              MODULE 05: Dataset Sampling, Sparsification & Active Learning
              ============================================================== */}
          {activeId === '05' && (
            <div className="space-y-6">
              <PhaseSpaceSamplingVisual />

              <div className="grid gap-4 md:grid-cols-3">
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    1 · Farthest Point Sampling &amp; DIRECT
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Greedy diversity selection in embedding space <MathTex tex="\phi(\mathbf{x})" /> cuts redundant MD trajectories by <MathTex tex="5\text{--}10\times" />:
                  </p>
                  <MathTex
                    display
                    tex="\mathbf{x}_{k+1} = \arg\max_{\mathbf{x}\in\mathcal{X}} \min_{j \le k} \|\phi(\mathbf{x}) - \phi(\mathbf{x}_j)\|_2"
                  />
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                    2 · Query-by-Committee &amp; LLPR
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Shallow output heads or Last-Layer Prediction Rigidity flag unseen PES holes cleanly in a single forward pass before trajectories diverge.
                  </p>
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    3 · Hyperactive Learning (HAL)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Submits an uncertainty-pulling potential during exploration MD to provoke rare failure modes directly:
                  </p>
                  <MathTex display tex="E_{\mathrm{HAL}}(\mathbf{R}) = \bar{E}(\mathbf{R}) - \lambda\,\sigma_E(\mathbf{R})" />
                </div>
              </div>

              <ActiveLearningLoopLab />
            </div>
          )}

          {/* ==============================================================
              MODULE 06: Validation, Observables & Graduate Check
              ============================================================== */}
          {activeId === '06' && (
            <div className="space-y-6">
              <ValidationHierarchyVisual />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                    Primary Metrics: Why RMSE Exposes Blowups Better Than MAD
                  </div>
                  <div className="space-y-1.5 overflow-x-auto">
                    <MathTex
                      display
                      tex="E_{\mathrm{RMSE}} = \sqrt{\frac{1}{N}\sum_{i=1}^{N}\left(E_i^{\mathrm{ref}} - E_i^{\mathrm{model}}\right)^2}"
                    />
                    <MathTex
                      display
                      tex="E_{\mathrm{MAD}} = \frac{1}{N}\sum_{i=1}^{N}\left|E_i^{\mathrm{ref}} - E_i^{\mathrm{model}}\right|"
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Squaring errors makes <MathTex tex="\mathrm{RMSE}" /> alert to sparse high-error
                    tail outliers on held-out OOD trajectories—the exact PES holes that crash dynamics.
                  </p>
                </div>

                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                    Four-Tier Verification Hierarchy
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <li>
                      • <strong>Tier 1 (Physical Limits):</strong> Zero net momentum sum, dimer walls, size extensivity.
                    </li>
                    <li>
                      • <strong>Tier 2 (2nd/3rd Derivatives):</strong> Harmonic phonons (no <MathTex tex="\omega < 0" />) &amp; thermal <MathTex tex="\kappa_{\mathrm{SRME}}" />.
                    </li>
                    <li>
                      • <strong>Tier 3 (Dynamics):</strong> NVE drift (<MathTex tex="<10^{-4}\ \mathrm{eV/atom/ps}" />), NVT <MathTex tex="g(r)" />, diffusivity.
                    </li>
                    <li>
                      • <strong>Tier 4 (OOD &amp; Experiment):</strong> Withheld compositions/temperatures &amp; experimental melting/RDF checks.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Domain Highlights */}
              <div className="space-y-3">
                <p className="atlas-kicker">Landmark Research Domains &amp; Showcases</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Carbon &amp; Silicon Phase Transitions
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      GAP/ACE capture diamond, graphite, amorphous carbon, and high-pressure Si polytypes at DFT fidelity.
                    </p>
                  </div>
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      On-the-Fly Solid Electrolytes
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      Bayesian &amp; committee active learning unlocks nanosecond Li/Ag ion diffusion cutting DFT by <MathTex tex="10^2\times" />.
                    </p>
                  </div>
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Confined Water &amp; Electrostatics
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      Nanotube friction and superionic ices demand explicit <MathTex tex="1/r" /> electrostatics beyond <MathTex tex="6\ \text{\AA}" />.
                    </p>
                  </div>
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Reactive Catalysis &amp; Bio
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      Transition-tube &amp; OMol25 hybrid-DFT sets accurately capture proton transfers and radical cleavage.
                    </p>
                  </div>
                </div>
              </div>

              {/* Graduate Self-Check Quiz */}
              <div className="atlas-card p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-[#232936]">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    <div>
                      <p className="atlas-kicker">Interactive Self-Check</p>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        Graduate Concept Check ({quizScore} / {QUIZ.length} correct
                        {quizAnswered > 0 ? ` · ${quizAnswered} answered` : ''})
                      </h3>
                    </div>
                  </div>
                  {quizAnswered > 0 && (
                    <button
                      type="button"
                      onClick={() => setAnswers({})}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Quiz
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {QUIZ.map((q, qIdx) => {
                    const chosen = answers[q.id];
                    return (
                      <div key={q.id} className="space-y-2">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          <span className="mr-1.5 font-mono text-amber-600 dark:text-amber-400">
                            Q{qIdx + 1}.
                          </span>
                          <RichMathText text={q.prompt} />
                        </p>
                        <div className="space-y-1.5">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = chosen === oIdx;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                }
                                className={`flex w-full items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
                                  isSelected
                                    ? opt.correct
                                      ? 'border-teal-500 bg-teal-50/70 text-teal-950 dark:border-teal-400 dark:bg-teal-950/40 dark:text-teal-100'
                                      : 'border-amber-500 bg-amber-50/70 text-amber-950 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-100'
                                    : 'border-zinc-200 bg-zinc-50/60 text-zinc-700 hover:bg-zinc-100 dark:border-[#252d3d] dark:bg-[#10141c] dark:text-zinc-300 dark:hover:bg-[#19202d]'
                                }`}
                              >
                                {isSelected ? (
                                  opt.correct ? (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                                  ) : (
                                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                  )
                                ) : (
                                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-zinc-300 font-mono text-[10px] dark:border-zinc-600">
                                    {String.fromCharCode(65 + oIdx)}
                                  </span>
                                )}
                                <RichMathText text={opt.label} />
                              </button>
                            );
                          })}
                        </div>
                        {chosen !== undefined && (
                          <p className="rounded-lg bg-zinc-100/80 px-3.5 py-2 text-xs leading-relaxed text-zinc-700 dark:bg-[#10141c] dark:text-zinc-300">
                            <RichMathText text={q.options[chosen].explanation} />
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Module Stepper Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-5 dark:border-[#232936]">
            {prevMod ? (
              <button
                id="learn-prev-btn"
                type="button"
                onClick={() => selectModule(prevMod.id)}
                className="atlas-btn-secondary text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {prevMod.code} {prevMod.shortTitle}
              </button>
            ) : (
              <span />
            )}

            {nextMod ? (
              <button
                id="learn-next-btn"
                type="button"
                onClick={() => selectModule(nextMod.id)}
                className="atlas-btn-primary text-xs"
              >
                Next: {nextMod.code} {nextMod.shortTitle}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/methods')}
                className="atlas-btn-primary text-xs"
              >
                Explore Improvement Playbook
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
