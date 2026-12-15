import { ArrowRight, BookOpen, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ArchitectureFamilyTree } from '../components/ArchitectureFamilyTree';
import { GlossaryTerm } from '../components/GlossaryTerm';
import { LatticeReceptiveFieldLab } from '../components/LatticeReceptiveFieldLab';
import { SymmetryEquivarianceWidget } from '../components/SymmetryEquivarianceWidget';
import type { AppRoute } from '../hooks/useAppRouter';

interface LearnPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

interface TrackNavItem {
  id: string;
  track: string;
  code: string;
  title: string;
}

const CURRICULUM: TrackNavItem[] = [
  {
    id: 'lesson-receptive-field',
    track: 'Fundamentals (PES & Symmetries)',
    code: '1.1',
    title: 'Cutoff Radius, Message Passing & Receptive Fields',
  },
  {
    id: 'lesson-symmetry',
    track: 'Fundamentals (PES & Symmetries)',
    code: '1.2',
    title: 'Rotational Equivariance & Autograd Forces',
  },
  {
    id: 'lesson-family-tree',
    track: 'Architectures (Descriptors → Equivariant GNNs → uMLIPs)',
    code: '2.1',
    title: 'Evolutionary Lineage & Architecture Family Tree',
  },
  {
    id: 'lesson-practical-md',
    track: 'Practical MD (ASE & Stability)',
    code: '3.1',
    title: 'Why Low Force MAE Still Crashes MD',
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
      'You switch from a 4-layer NequIP model (r_c = 5 Å) to Allegro (r_c = 5 Å) for a 256-GPU LAMMPS crystal fracture run. Why does Allegro achieve dramatically lower MPI halo communication?',
    options: [
      {
        label: 'Allegro drops 3D angular features and only uses pairwise distances.',
        correct: false,
        explanation:
          'Incorrect — Allegro retains full E(3)-equivariant spherical harmonic tensor products on atom pairs.',
      },
      {
        label:
          'Allegro is strictly local (no multi-hop atom message passing), keeping its spatial receptive radius locked at 1·r_c instead of T·r_c.',
        correct: true,
        explanation:
          'Exact! Because MPI ghost-halo volume scales as (R_eff)^3, avoiding 4-hop graph propagation reduces each rank’s halo volume by ~4^3 = 64x.',
      },
      {
        label: 'Allegro predicts direct non-conservative forces without autograd.',
        correct: false,
        explanation:
          'Incorrect — Allegro computes exact conservative forces F = -∇E via reverse-mode autograd.',
      },
    ],
  },
  {
    id: 'q2',
    prompt:
      'Your universal MLIP trained on MPtrj gives 20 meV/atom validation error on held-out frames, yet underpredicts bulk moduli and acoustic phonon frequencies by ~15%. What is the primary cause?',
    options: [
      {
        label:
          'Phonon softening: MPtrj primarily samples near-equilibrium DFT relaxation paths, under-sampling high-curvature rattled geometries.',
        correct: true,
        explanation:
          'Exact! Fine-tuning or pretraining on non-equilibrium datasets like OMat24 restores the high-curvature second derivatives of the PES.',
      },
      {
        label: 'Using float32 precision automatically cuts force magnitudes by 15%.',
        correct: false,
        explanation:
          'Incorrect — float32 affects numerical noise floors (e.g. tight relaxation tolerances), not systematic 15% curvature bias.',
      },
      {
        label: 'Cutoff radius r_c was too large for periodic boundary conditions.',
        correct: false,
        explanation:
          'Incorrect — larger cutoffs capture longer-range bonding; softening is a training distribution curvature bias.',
      },
    ],
  },
];

export function LearnPage({ onNavigate }: LearnPageProps) {
  const [activeSection, setActiveSection] = useState<string>(
    'lesson-receptive-field'
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const jumpTo = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const tracks = Array.from(new Set(CURRICULUM.map((c) => c.track)));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Page Header */}
      <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-[#232936]">
        <p className="atlas-kicker">Interactive Learning Hub</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Foundations of Machine Learning Interatomic Potentials
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
          Hover or tap any dotted teal term (like{' '}
          <GlossaryTerm id="pes">PES</GlossaryTerm> or{' '}
          <GlossaryTerm id="phonon-softening">phonon softening</GlossaryTerm>) for an
          in-place graduate definition without losing your place.
        </p>

        {/* Mobile Track Jump Bar */}
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {CURRICULUM.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                activeSection === item.id
                  ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-zinc-200 bg-white text-zinc-700 dark:border-[#262e3e] dark:bg-[#141820] dark:text-zinc-300'
              }`}
            >
              {item.code} {item.title.split(':')[0]}
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sticky 3-Track Curriculum Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 space-y-6">
            <div className="atlas-card p-4 space-y-5">
              <div className="flex items-center gap-2 border-b border-zinc-100 pb-3 dark:border-[#232936]">
                <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                  3-Track Curriculum
                </span>
              </div>

              {tracks.map((trackName, tIdx) => (
                <div key={trackName} className="space-y-2">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Track {tIdx + 1}: {trackName}
                  </div>
                  <ul className="space-y-1">
                    {CURRICULUM.filter((c) => c.track === trackName).map(
                      (item) => {
                        const isActive = activeSection === item.id;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => jumpTo(item.id)}
                              className={`w-full rounded-lg px-2.5 py-2 text-left text-xs leading-snug transition-colors ${
                                isActive
                                  ? 'bg-teal-50 font-medium text-teal-900 dark:bg-teal-950/50 dark:text-teal-200'
                                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#1b2230] dark:hover:text-zinc-200'
                              }`}
                            >
                              <span className="mr-1.5 font-mono text-[11px] text-amber-700 dark:text-amber-400">
                                {item.code}
                              </span>
                              {item.title}
                            </button>
                          </li>
                        );
                      }
                    )}
                  </ul>
                </div>
              ))}
            </div>

            <div className="atlas-card-muted p-4 text-xs space-y-2">
              <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                Ready to run an ASE simulation?
              </div>
              <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
                Use the interactive Model Selector Wizard to pick between MACE, SevenNet, Orb-v3, or UMA and grab a runnable script.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/models')}
                className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                Open Model Explorer
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Tutorial Prose & Embedded Labs */}
        <div className="lg:col-span-9 space-y-14">
          {/* Flagship Lesson 1.1 */}
          <section id="lesson-receptive-field" className="scroll-mt-24 space-y-6">
            <div className="space-y-2">
              <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                TRACK 1 · MODULE 1.1 (FLAGSHIP INTERACTIVE LESSON)
              </span>
              <h2 className="font-serif text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-zinc-50">
                Cutoff Radius, Message Passing & Receptive Fields
              </h2>
            </div>

            <div className="prose-like space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
              <p>
                In quantum mechanics, solving the electronic Schrödinger equation couples all{' '}
                <span className="font-mono text-xs">N</span> nuclei and electrons simultaneously, scaling poorly as{' '}
                <span className="font-mono text-xs">O(N³)</span> in standard Kohn-Sham DFT. To make molecular dynamics tractable for tens of thousands of atoms, MLIPs invoke{' '}
                <GlossaryTerm id="nearsightedness">Kohn's nearsightedness principle</GlossaryTerm>: total potential energy is partitioned into a sum over per-atom latent predictions,
              </p>

              <div className="atlas-card-muted px-4 py-3 font-mono text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                E(R, Z) = ∑_i ε_i(G_i) , &nbsp;&nbsp; where &nbsp; N(i) = {'{'} j ≠ i : ‖r_j − r_i‖ &lt; r_c {'}'}
              </div>

              <p>
                Every edge in the atomic neighbor graph requires a{' '}
                <GlossaryTerm id="cutoff-radius">cutoff radius r_c</GlossaryTerm> (typically{' '}
                <span className="font-mono text-xs">4.5–6.0 Å</span>) paired with a{' '}
                <span className="font-mono text-xs">C²</span>-smooth polynomial envelope{' '}
                <span className="font-mono text-xs">φ(r / r_c)</span> that sends radial weights and their first two derivatives smoothly to zero at{' '}
                <span className="font-mono text-xs">r = r_c</span>. Without this smooth taper, atoms entering or leaving the cutoff sphere inject impulsive spikes into{' '}
                <span className="font-mono text-xs">F_i = −∇_i E</span>, destroying symplectic energy conservation in NVE MD.
              </p>

              <p>
                When a graph neural network stacks{' '}
                <GlossaryTerm id="message-passing">T message-passing layers</GlossaryTerm>, atom{' '}
                <span className="font-mono text-xs">i</span> indirectly integrates information from up to{' '}
                <span className="font-mono text-xs">T</span> graph hops away, expanding its effective spatial receptive field to{' '}
                <span className="font-mono text-xs">R_eff = T · r_c</span>. That creates a fundamental systems trade-off between{' '}
                <strong>chemical non-locality</strong> and{' '}
                <GlossaryTerm id="domain-decomposition">multi-GPU domain decomposition</GlossaryTerm>:
              </p>

              <ul className="list-disc space-y-2 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                <li>
                  <strong>Deep Message Passing (NequIP, SevenNet, Orb):</strong> Stacking{' '}
                  <span className="font-mono text-xs">T = 4–6</span> layers lets features propagate across{' '}
                  <span className="font-mono text-xs">20–30 Å</span>, helping capture conjugated organics and charge screening—but in parallel LAMMPS runs, each GPU must exchange MPI ghost-atom halos across a volume scaling as{' '}
                  <span className="font-mono text-xs">(T · r_c)³</span>.
                </li>
                <li>
                  <strong>High Body-Order Compression (MACE):</strong> By forming{' '}
                  <GlossaryTerm id="body-order">4-body ACE tensor products</GlossaryTerm> inside each layer, MACE achieves high angular expressivity with just{' '}
                  <span className="font-mono text-xs">T = 2</span> layers (<span className="font-mono text-xs">R_eff = 12 Å</span>).
                </li>
                <li>
                  <strong>Strictly Local Pair Networks (Allegro):</strong> Eliminates atom-to-atom hops beyond{' '}
                  <span className="font-mono text-xs">1 · r_c</span> entirely, bounding MPI ghost communication to a single cutoff shell regardless of network depth.
                </li>
              </ul>
            </div>

            <LatticeReceptiveFieldLab />
          </section>

          {/* Module 1.2 */}
          <section id="lesson-symmetry" className="scroll-mt-24 space-y-6 pt-4 border-t border-zinc-200 dark:border-[#232936]">
            <div className="space-y-2">
              <span className="font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
                TRACK 1 · MODULE 1.2
              </span>
              <h2 className="font-serif text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-zinc-50">
                Rotational Equivariance & Conservative Autograd Forces
              </h2>
            </div>

            <div className="space-y-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
              <p>
                A coordinate-space MLP trained directly on Cartesian coordinates{' '}
                <span className="font-mono text-xs">(x, y, z)</span> memorizes orientation-dependent patterns. Rotating a molecule by any orthogonal matrix{' '}
                <span className="font-mono text-xs">Q ∈ O(3)</span> should leave its scalar energy unchanged (<span className="font-mono text-xs">E(QR) = E(R)</span>) while rotating every force vector identically (<span className="font-mono text-xs">F(QR) = Q F(R)</span>)—a property called{' '}
                <GlossaryTerm id="equivariance">O(3) equivariance</GlossaryTerm>.
              </p>
              <p>
                Equally critical for statistical mechanics is how forces are computed. When forces are obtained via reverse-mode automatic differentiation of the scalar energy head (<GlossaryTerm id="conservative-forces">conservative forces</GlossaryTerm>{' '}
                <span className="font-mono text-xs">F_i = −∂E / ∂r_i</span>), the line integral around any closed loop vanishes identically (<span className="font-mono text-xs">∮ F · dr = 0</span>). Direct vector prediction heads (used in some fast non-conservative checkpoints) skip the backward pass for a ~3× speedup, but can exhibit subtle curl noise that causes energy drift in NVE MD or stalls tight BFGS relaxations.
              </p>
            </div>

            <SymmetryEquivarianceWidget />
          </section>

          {/* Module 2.1 */}
          <section id="lesson-family-tree" className="scroll-mt-24 space-y-6 pt-4 border-t border-zinc-200 dark:border-[#232936]">
            <div className="space-y-2">
              <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                TRACK 2 · MODULE 2.1
              </span>
              <h2 className="font-serif text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-zinc-50">
                Evolutionary Lineage & Architecture Family Tree
              </h2>
              <p className="text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                Trace how handcrafted local descriptors evolved into continuous-filter invariant graphs, spherical-harmonic tensor networks, and today's scaled universal potentials. Click any node below to inspect its exact mathematical update and caveats.
              </p>
            </div>

            <ArchitectureFamilyTree />
          </section>

          {/* Module 3.1 */}
          <section id="lesson-practical-md" className="scroll-mt-24 space-y-6 pt-4 border-t border-zinc-200 dark:border-[#232936]">
            <div className="space-y-2">
              <span className="font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
                TRACK 3 · MODULE 3.1
              </span>
              <h2 className="font-serif text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-zinc-50">
                Practical MD: Why Low Force MAE Still Crashes Simulations
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="atlas-card p-5 space-y-2">
                <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Pitfall 1 · PES "Holes"
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Short-Range Repulsion Collapse
                </h3>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  During high-T MD, two atoms occasionally collide closer than any training frame. Without Ziegler-Biersack-Littmark (ZBL) priors or off-equilibrium data, an MLIP can turn attractive at <span className="font-mono">r &lt; 1.0 Å</span>, fusing nuclei and exploding velocities.
                </p>
              </div>

              <div className="atlas-card p-5 space-y-2">
                <div className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                  Pitfall 2 · Distribution Bias
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <GlossaryTerm id="mptrj">MPtrj</GlossaryTerm> Phonon Softening
                </h3>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  Models trained purely on relaxation steps systematically underestimate PES curvature (<GlossaryTerm id="phonon-softening">phonon softening</GlossaryTerm>). Check <GlossaryTerm id="omat24">OMat24</GlossaryTerm>-trained checkpoints or fine-tune on rattled supercells before computing vibrational free energies.
                </p>
              </div>

              <div className="atlas-card p-5 space-y-2">
                <div className="font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Pitfall 3 · Out-of-Domain Drift
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Always Monitor <GlossaryTerm id="active-learning">Active Learning</GlossaryTerm> Metrics
                </h3>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  Run a cheap 3-seed committee or monitor energy conservation and radial distribution functions <span className="font-mono">g(r)</span> during pilot MD. When force variance spikes on a reaction barrier, feed 50–200 single-point DFT frames back into fine-tuning.
                </p>
              </div>
            </div>

            {/* Interactive Graduate Concept Check */}
            <div className="atlas-card p-5 space-y-5">
              <div className="flex items-center gap-2 border-b border-zinc-100 pb-3 dark:border-[#232936]">
                <HelpCircle className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <div>
                  <p className="atlas-kicker">Self-Check</p>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Graduate Concept Check
                  </h3>
                </div>
              </div>

              <div className="space-y-6">
                {QUIZ.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  return (
                    <div key={q.id} className="space-y-2.5">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        <span className="mr-1.5 font-mono text-amber-600 dark:text-amber-400">
                          Q{qIdx + 1}.
                        </span>
                        {q.prompt}
                      </p>
                      <div className="space-y-2">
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
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      {chosen !== undefined && (
                        <p className="rounded-lg bg-zinc-100/80 px-3.5 py-2 text-xs leading-relaxed text-zinc-700 dark:bg-[#10141c] dark:text-zinc-300">
                          {q.options[chosen].explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
