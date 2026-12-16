import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { ActiveLearningLoopLab } from '../components/ActiveLearningLoopLab';
import { ArchitectureFamilyTree } from '../components/ArchitectureFamilyTree';
import { DescriptorExplorerLab } from '../components/DescriptorExplorerLab';
import { GlossaryTerm } from '../components/GlossaryTerm';
import { LatticeReceptiveFieldLab } from '../components/LatticeReceptiveFieldLab';
import { MathTex, RichMathText } from '../components/MathTex';
import { RegressionOverfitGprLab } from '../components/RegressionOverfitGprLab';
import { SymmetryEquivarianceWidget } from '../components/SymmetryEquivarianceWidget';
import type { AppRoute } from '../hooks/useAppRouter';

interface LearnPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  initialModuleId?: string;
}

type ModuleId = '4.1' | '4.2' | '4.3' | '4.4' | '4.5' | '4.6';

interface ModuleMeta {
  id: ModuleId;
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
}

const MODULES: ModuleMeta[] = [
  {
    id: '4.1',
    code: '4.1',
    shortTitle: 'MLIP Pipeline & Locality',
    title: 'Introduction & The MLIP Pipeline',
    subtitle: 'Born-Oppenheimer PES, local fingerprints, and O(N) vs O(N³) scaling',
  },
  {
    id: '4.2',
    code: '4.2',
    shortTitle: 'Chemical Descriptors',
    title: 'Chemical Descriptors: Symmetries, ACSFs & SOAP',
    subtitle: 'Encoding translation, rotation, reflection, and permutation invariances',
  },
  {
    id: '4.3',
    code: '4.3',
    shortTitle: 'Regression Models',
    title: 'Regression Models: HD-NNPs vs. Sparse GPR / GAP',
    subtitle: 'Atomic neural networks, chain-rule forces, and kernel uncertainty',
  },
  {
    id: '4.4',
    code: '4.4',
    shortTitle: 'Modern Architectures',
    title: 'Modern Developments: ACE, Equivariant GNNs & Beyond Locality',
    subtitle: 'Completeness, O(3) message passing, receptive fields, and electrostatics',
  },
  {
    id: '4.5',
    code: '4.5',
    shortTitle: 'Datasets & Active Learning',
    title: 'Dataset Generation, FPS & Active Learning',
    subtitle: 'Farthest point sampling, extrapolation detection, and query-by-committee',
  },
  {
    id: '4.6',
    code: '4.6',
    shortTitle: 'Validation & Showcases',
    title: 'Validation, Physical Observables & Showcase Studies',
    subtitle: 'RMSE vs. MAD, RDF/VDOS checks, and real research milestones',
  },
];

interface QuizQuestion {
  id: string;
  prompt: string;
  options: { label: string; correct: boolean; explanation: string }[];
}

const QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    prompt:
      'Why does the SOAP vector length $N_{\\mathrm{SOAP}}$ become prohibitive above $5\\text{--}6$ chemical elements while modern GNNs cover $89+$ elements effortlessly?',
    options: [
      {
        label:
          'SOAP sums over species pairs $(s, s^{\\prime})$ explicitly, scaling as $\\mathcal{O}(N_{\\mathrm{ele}}^2)$, whereas GNNs embed elements into a fixed-width latent vector $\\mathbf{h}_i \\in \\mathbb{R}^d$.',
        correct: true,
        explanation:
          'Correct! Equation (4.8) grows quadratically with $N_{\\mathrm{ele}}$ because every species-pair radial channel $p_{nn^{\\prime}l}^{i,ss^{\\prime}}$ is stored explicitly.',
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
      'Why do validation protocols favor $E_{\\mathrm{RMSE}}$ over $E_{\\mathrm{MAD}}$ alongside secondary observables like RDF $g(r)$ and VDOS?',
    options: [
      {
        label:
          'Squaring errors makes RMSE sensitive to rare high-error outliers that cause MD crashes, while RDF/VDOS verify curvature and sampling beyond static frames.',
        correct: true,
        explanation:
          'Correct! A handful of unphysical PES holes barely move MAD, yet easily blow up an MD trajectory; RMSE and physical observables catch both.',
      },
      {
        label: 'MAD cannot be computed for atomic forces.',
        correct: false,
        explanation:
          'Incorrect — force MAD and force RMSE are both routinely computed on Cartesian components.',
      },
      {
        label: 'VDOS only depends on equilibrium ground-state energy.',
        correct: false,
        explanation:
          'Incorrect — VDOS comes from the velocity-velocity autocorrelation along finite-$T$ MD, probing PES curvature.',
      },
    ],
  },
];

export function LearnPage({ onNavigate, initialModuleId }: LearnPageProps) {
  const [activeId, setActiveId] = useState<ModuleId>(() => {
    if (
      initialModuleId &&
      MODULES.some((m) => m.id === initialModuleId)
    ) {
      return initialModuleId as ModuleId;
    }
    return '4.1';
  });
  const [nAtomsDemo, setNAtomsDemo] = useState<number>(500);
  const [lab44Tab, setLab44Tab] = useState<'receptive' | 'symmetry' | 'tree'>(
    'receptive'
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const activeIdx = MODULES.findIndex((m) => m.id === activeId);
  const activeMod = MODULES[activeIdx] ?? MODULES[0];
  const prevMod = activeIdx > 0 ? MODULES[activeIdx - 1] : null;
  const nextMod = activeIdx < MODULES.length - 1 ? MODULES[activeIdx + 1] : null;

  const selectModule = (id: ModuleId) => {
    setActiveId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-[#232936]">
        <p className="atlas-kicker">
          Chapter 4 Curriculum · Adapted from AAST Handouts
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Machine-Learned Interatomic Potentials
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          Six concise modules taking you from local chemical descriptors to equivariant GNNs, active learning, and physical validation. Hover or tap any dotted term (e.g.,{' '}
          <GlossaryTerm id="pes">PES</GlossaryTerm> or{' '}
          <GlossaryTerm id="phonon-softening">phonon softening</GlossaryTerm>) for quick definitions.
        </p>

        {/* Mobile Syllabus Bar */}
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

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sticky Left Syllabus Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 space-y-5">
            <div className="atlas-card p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-zinc-100 pb-2.5 dark:border-[#232936]">
                <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                  Chapter 4 Syllabus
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

            <div className="atlas-card-muted p-4 text-xs space-y-2">
              <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                Looking for research strategies?
              </div>
              <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                Explore how modern workflows cure phonon softening, run multi-fidelity Δ-learning, and quantify uncertainty.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/methods')}
                className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Open Methods Catalog →
              </button>
            </div>
          </div>
        </aside>

        {/* Active Module Content */}
        <div className="min-w-0 lg:col-span-9 space-y-8">
          <div className="border-b border-zinc-200 pb-4 dark:border-[#232936]">
            <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
              MODULE {activeMod.code} OF {MODULES.length}
            </span>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {activeMod.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {activeMod.subtitle}
            </p>
          </div>

          {/* 4.1 Introduction & Pipeline */}
          {activeId === '4.1' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Step 1 · Coordinates → Descriptors
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Atomic positions <MathTex tex="\mathbf{R}" /> inside a spherical{' '}
                    <GlossaryTerm id="cutoff-radius">cutoff <MathTex tex="r_c" /></GlossaryTerm> are mapped to invariant or equivariant local fingerprints <MathTex tex="\mathbf{G}_i" />, enforcing{' '}
                    <GlossaryTerm id="nearsightedness">locality</GlossaryTerm>.
                  </p>
                </div>
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-teal-600 dark:text-teal-400">
                    Step 2 · Regression → <MathTex tex="E, \mathbf{F}, \boldsymbol{\sigma}" />
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    An ML regressor maps descriptors to atomic energies <MathTex tex="E = \sum_i \varepsilon_i" />.{' '}
                    <GlossaryTerm id="conservative-forces">Analytical forces</GlossaryTerm> follow via{' '}
                    <MathTex tex="\mathbf{F}_i = -\nabla_{\mathbf{r}_i} E" />.
                  </p>
                </div>
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    Rule · Interpolate, Don&apos;t Extrapolate
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    MLIPs match <em>ab initio</em> accuracy at classical force-field cost only within configurations spanned by their training database.
                  </p>
                </div>
              </div>

              <div className="atlas-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="atlas-kicker">Scaling Intuition</p>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Kohn-Sham DFT <MathTex tex="\mathcal{O}(N^3)" /> vs. Local MLIP <MathTex tex="\mathcal{O}(N)" />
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
                      Relative DFT Effort <MathTex tex="\propto (N/32)^3" />
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                      {Math.round(Math.pow(nAtomsDemo / 32, 3)).toLocaleString()}×
                    </div>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-3 dark:bg-[#0f131b]">
                    <div className="font-mono text-[10px] uppercase text-zinc-500">
                      Relative Local MLIP Effort <MathTex tex="\propto N/32" />
                    </div>
                    <div className="mt-1 font-mono text-base font-semibold tabular-nums text-teal-600 dark:text-teal-400">
                      {(nAtomsDemo / 32).toFixed(1)}×
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Try perturbing a local cluster directly on the Overview sandbox:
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

          {/* 4.2 Chemical Descriptors */}
          {activeId === '4.2' && (
            <div className="space-y-6">
              <div className="atlas-card p-5 space-y-4">
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  Raw Cartesian coordinates break translational, rotational, reflectional (<MathTex tex="E(3)" />), and atom-indexing symmetries. Descriptors transform neighbor coordinates inside <MathTex tex="R_c" /> into symmetry-invariant atomic fingerprints:
                </p>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-2 dark:border-[#232936] dark:bg-[#0f131b]">
                    <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                      4.2.1 Atom-Centered Symmetry Functions (ACSFs)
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
                      4.2.2 Smooth Overlap of Atomic Positions (SOAP)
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
                      Notice: exponent <MathTex tex="\zeta > 1" /> lifts the 3-body power spectrum into higher-order kernel correlations, while <MathTex tex="N_{\mathrm{SOAP}} \propto N_{\mathrm{ele}}^2" /> limits fixed descriptors above ~5–6 elements.
                    </p>
                  </div>
                </div>
              </div>

              <DescriptorExplorerLab />
            </div>
          )}

          {/* 4.3 Regression Models */}
          {activeId === '4.3' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                    4.3.1 High-Dimensional NNP (Behler-Parrinello)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Each chemical species <MathTex tex="s" /> shares one atomic neural network <MathTex tex="E_{\mathrm{NN}}^s" /> so total energy stays permutation-invariant and linear in <MathTex tex="N" />:
                  </p>
                  <MathTex
                    display
                    tex="E_{\mathrm{tot}} = \sum_{s=1}^{N_{\mathrm{ele}}} \sum_{i_s=1}^{N_{\mathrm{atom},s}} E_{\mathrm{NN}}^s(\mathbf{G}_{i_s})"
                  />
                  <MathTex
                    display
                    tex="F_{i,\alpha} = -\frac{\partial E}{\partial r_{i,\alpha}} = -\sum_{j=1}^{N_{\mathrm{atom}}} \sum_{s=1}^{N_{\mathrm{des},j}} \frac{\partial E_{\mathrm{NN}}^j}{\partial G_{j,s}} \cdot \frac{\partial G_{j,s}}{\partial r_{i,\alpha}}"
                  />
                  <p className="text-[11.5px] text-zinc-600 dark:text-zinc-400">
                    Training jointly on forces pins PES curvature (<MathTex tex="3N" /> local targets per frame), while early stopping avoids inter-point overfitting.
                  </p>
                </div>

                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                    4.3.2 Sparse GPR &amp; GAP
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Learns from derivative observations <MathTex tex="\mathbf{Y} = \hat{\mathbf{L}}^T \mathbf{y}" /> using <MathTex tex="M \ll N" /> representative environments (often <MathTex tex="\mathrm{2B} + \mathrm{MB}" /> kernels) with closed-form weights and epistemic uncertainty:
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
                      <th className="px-4 py-2.5">HD-NNP (Neural Net)</th>
                      <th className="px-4 py-2.5">GAP (Sparse GPR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-[#1f2634]">
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Optimization</td>
                      <td className="px-4 py-2.5">Iterative SGD / Adam / Kalman (local minima)</td>
                      <td className="px-4 py-2.5">Analytical closed-form global optimum</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Fit &amp; Eval Cost</td>
                      <td className="px-4 py-2.5">
                        Scales cleanly to large heterogeneous sets (<MathTex tex="\mathcal{O}(N)" /> eval)
                      </td>
                      <td className="px-4 py-2.5">
                        Fit <MathTex tex="\mathcal{O}(NM^2)" />, eval <MathTex tex="\mathcal{O}(M)" />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Built-in Uncertainty</td>
                      <td className="px-4 py-2.5">Needs ensembles / LLPR / latent GMM</td>
                      <td className="px-4 py-2.5">Exact Bayesian posterior variance</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <RegressionOverfitGprLab />
            </div>
          )}

          {/* 4.4 Modern Developments */}
          {activeId === '4.4' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    1 · Completeness (ACE / MTP)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Traditional <MathTex tex="3" />-body power spectra miss degenerate structures. ACE expands atomic densities into complete linear-scaling basis polynomials:
                  </p>
                  <MathTex tex="E_i = \sum_{\boldsymbol{v}} c_{\boldsymbol{v}} B_{i\boldsymbol{v}}" display />
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                    2 · Equivariant MPNNs
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Constraint <MathTex tex="\phi(Q\boldsymbol{\sigma}_i) = Q\phi(\boldsymbol{\sigma}_i)" /> propagates directional tensors across <MathTex tex="T" /> hops (<MathTex tex="R_{\mathrm{eff}} = T\cdot r_c" />; water jumps from <MathTex tex="96 \to 20{,}834" /> neighbors at <MathTex tex="T=6" />).
                  </p>
                  <MathTex tex="\mathbf{m}_i^{(t+1)} = \sum_{j\in\mathcal{N}(i)} M_t(\mathbf{h}_i^{(t)}, \mathbf{h}_j^{(t)}, \mathbf{e}_{ij})" display />
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    3 · Beyond Locality (3G / 4G / LODE)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Short cutoffs miss electrostatics and global charge transfer. 4G models pair global charge equilibration <MathTex tex="Q" /> with short-range energies:
                  </p>
                  <MathTex tex="E_{\mathrm{tot}}(\mathbf{R},Q) = E_{\mathrm{elec}}(\mathbf{R},Q) + E_{\mathrm{sr}}(\mathbf{R},Q)" display />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['receptive', '1 · Receptive Field & Allegro Locality'],
                      ['symmetry', '2 · O(3) Equivariance Rotation Test'],
                      ['tree', '3 · Clickable Architecture Lineage'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      id={`lab44-tab-${key}`}
                      type="button"
                      onClick={() => setLab44Tab(key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        lab44Tab === key
                          ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                          : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {lab44Tab === 'receptive' && <LatticeReceptiveFieldLab />}
                {lab44Tab === 'symmetry' && <SymmetryEquivarianceWidget />}
                {lab44Tab === 'tree' && <ArchitectureFamilyTree />}
              </div>
            </div>
          )}

          {/* 4.5 Dataset Generation & Active Learning */}
          {activeId === '4.5' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    4.5.1 Farthest Point Sampling (FPS)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Greedy diversity selection in averaged descriptor space <MathTex tex="\bar{\mathbf{q}}" /> prevents redundant equilibrium frames:
                  </p>
                  <MathTex
                    display
                    tex="\bar{\mathbf{q}}_{m+1} = \arg\max_{\bar{\mathbf{q}}}\; L\!\left(Q_{\mathrm{chosen}}, \bar{\mathbf{q}}\right)"
                  />
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                    4.5.2 Query-by-Committee (QbC)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Independent NN initializations diverge inside underrepresented PES &ldquo;holes.&rdquo; High committee standard deviation <MathTex tex="\sigma_F(\mathbf{R})" /> triggers an oracle DFT call without labeling every snapshot.
                  </p>
                </div>

                <div className="atlas-card p-4 space-y-2">
                  <div className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    4.5.3 Hyperactive Learning (HAL)
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Adds an uncertainty-biasing potential during MD to steer trajectories directly toward fragile high-uncertainty geometries:
                  </p>
                  <MathTex display tex="E_{\mathrm{HAL}}(\mathbf{R}) = \bar{E}(\mathbf{R}) - \gamma\,\sigma_E(\mathbf{R})" />
                </div>
              </div>

              <ActiveLearningLoopLab />
            </div>
          )}

          {/* 4.6 Validation & Showcases */}
          {activeId === '4.6' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                    4.6.1 Primary Errors: Why RMSE Beats MAD for MD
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
                    Squaring errors makes <MathTex tex="\mathrm{RMSE}" /> sensitive to rare catastrophic outliers on held-out independent test sets—the exact PES holes that blow up MD trajectories.
                  </p>
                </div>

                <div className="atlas-card p-5 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                    4.6.2 Secondary Observables &amp; Experiment
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <li>
                      • <strong>Structural:</strong> Radial distribution functions <MathTex tex="g(r)" /> (minimum bar) plus bond-angle and dihedral distributions.
                    </li>
                    <li>
                      • <strong>Dynamical:</strong> Diffusion coefficients, harmonic phonons, and vibrational density of states (VDOS) via velocity autocorrelation.
                    </li>
                    <li>
                      • <strong>Experimental comparison:</strong> The ultimate test—requires isolating DFT functional error and finite-size effects from MLIP fitting error.
                    </li>
                  </ul>
                </div>
              </div>

              {/* 4.7 Showcase Highlights */}
              <div className="space-y-3">
                <p className="atlas-kicker">4.7 Showcase Examples from Literature</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      General Carbon &amp; Silicon
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      GAP models capture diamond, graphite, amorphous carbon, and transient high-pressure Si phase transitions.
                    </p>
                  </div>
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      On-the-Fly <MathTex tex="\mathrm{AgI}" /> &amp; Minima
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      GP uncertainty triggers DFT only when needed during sampling, cutting AIMD calls by orders of magnitude.
                    </p>
                  </div>
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Nanoconfined Water
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      <MathTex tex="10^4" />-atom nanotube friction and monolayer hexatic/superionic phases beyond AIMD time/length limits.
                    </p>
                  </div>
                  <div className="atlas-card p-3.5 space-y-1">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Reactive Interfaces
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      Bond breaking in <MathTex tex="\mathrm{H_2O/ZnO}" /> proton transfer and <MathTex tex="\mathrm{N_2O_5}" /> air-water decomposition.
                    </p>
                  </div>
                </div>
              </div>

              {/* Graduate Quiz */}
              <div className="atlas-card p-5 space-y-5">
                <div className="flex items-center gap-2 border-b border-zinc-100 pb-3 dark:border-[#232936]">
                  <HelpCircle className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <div>
                    <p className="atlas-kicker">Self-Check</p>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Chapter 4 Graduate Concept Check
                    </h3>
                  </div>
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
          <div className="flex items-center justify-between border-t border-zinc-200 pt-5 dark:border-[#232936]">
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
                Explore Improvement Methods
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
