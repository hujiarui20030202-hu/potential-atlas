import { ArrowRight, BookOpen, Calendar, Cpu, Database, FlaskConical, Layers, Newspaper, SlidersHorizontal } from 'lucide-react';
import { GlossaryTerm } from '../components/GlossaryTerm';
import { HeroClusterCanvas } from '../components/HeroClusterCanvas';
import { MathTex, RichMathText } from '../components/MathTex';
import { NEWS_ITEMS } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';

interface HomePageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const latestThree = NEWS_ITEMS.slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-16">
      {/* Hero Section */}
      <section className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 space-y-6 pt-2">
          <p className="atlas-kicker">
            Graduate Primer & Research Radar
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12] dark:text-zinc-50">
            Machine Learning Interatomic Potentials, from Symmetry Principles to Foundation Models.
          </h1>
          <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
            Already fluent in statistical mechanics and PyTorch, but new to atomistic simulation? Explore how modern{' '}
            <GlossaryTerm id="umlip">universal MLIPs</GlossaryTerm> learn the Born-Oppenheimer{' '}
            <GlossaryTerm id="pes">Potential Energy Surface</GlossaryTerm> with linear{' '}
            <MathTex tex="\mathcal{O}(N)" /> scaling while honoring exact{' '}
            <GlossaryTerm id="conservative-forces">conservative force laws</GlossaryTerm>.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/learn')}
              className="atlas-btn-primary"
            >
              <BookOpen className="h-4 w-4" />
              Start Learning
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/methods')}
              className="atlas-btn-secondary"
            >
              <FlaskConical className="h-4 w-4" />
              Improvement Methods
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/datasets')}
              className="atlas-btn-secondary"
            >
              <Database className="h-4 w-4" />
              Datasets &amp; Benchmarks
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/models')}
              className="atlas-btn-secondary"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Model Explorer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/news')}
              className="atlas-btn-secondary"
            >
              <Newspaper className="h-4 w-4" />
              Latest News
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/history')}
              className="atlas-btn-secondary"
            >
              <Layers className="h-4 w-4" />
              History &amp; Future
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/events')}
              className="atlas-btn-secondary"
            >
              <Calendar className="h-4 w-4" />
              Events &amp; Workshops
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-200/80 dark:border-[#232936]">
            <div>
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                <MathTex tex="E_{\mathrm{tot}} = \sum_i \varepsilon_i" />{' '}
                <span className="font-mono text-[11px]">(Amber)</span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Scalar per-atom energies summed smoothly over local environments.
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                <MathTex tex="\mathbf{F}_i = -\nabla_{\mathbf{r}_i} E" />{' '}
                <span className="font-mono text-[11px]">(Teal)</span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Analytical gradient vectors preserving NVE energy conservation.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <HeroClusterCanvas />
        </div>
      </section>

      {/* Physics <-> ML Bridge Section */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="atlas-kicker">Conceptual Translation</p>
            <h2 className="font-serif text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              Three Pillars Connecting Physics & Deep Learning
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/learn')}
            className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            Enter Interactive Curriculum
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <article className="atlas-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                01 · Locality
              </span>
              <Layers className="h-4 w-4 text-zinc-400" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Nearsightedness ↔ Cutoff Graphs
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              <GlossaryTerm id="nearsightedness">Kohn&apos;s nearsightedness</GlossaryTerm> partitions energy into local contributions{' '}
              <MathTex tex="\varepsilon_i" /> inside a smooth{' '}
              <GlossaryTerm id="cutoff-radius">cutoff radius <MathTex tex="r_c" /></GlossaryTerm>, achieving <MathTex tex="\mathcal{O}(N)" /> scaling vs. <MathTex tex="\mathcal{O}(N^3)" /> DFT.
            </p>
          </article>

          <article className="atlas-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
                02 · Symmetry
              </span>
              <Cpu className="h-4 w-4 text-zinc-400" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Euclidean Group ↔ Tensor GNNs
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              Under 3D Euclidean symmetries <MathTex tex="E(3)" />, scalar energies remain invariant while forces rotate via{' '}
              <GlossaryTerm id="equivariance">equivariance</GlossaryTerm> using{' '}
              <GlossaryTerm id="spherical-harmonics">spherical harmonics</GlossaryTerm> <MathTex tex="Y_\ell^m" />.
            </p>
          </article>

          <article className="atlas-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-400">
                03 · Conservation
              </span>
              <SlidersHorizontal className="h-4 w-4 text-zinc-400" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Hamiltonian Mechanics ↔ Autograd
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              Differentiating <MathTex tex="\mathbf{F}_i = -\nabla_{\mathbf{r}_i} E" /> via autograd guarantees zero curl (<MathTex tex="\nabla \times \mathbf{F} = \mathbf{0}" />) and consistent{' '}
              <GlossaryTerm id="virial-stress">virial stress</GlossaryTerm> in MD.
            </p>
          </article>
        </div>
      </section>

      {/* Latest Research Radar Preview Strip */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="atlas-kicker">Latest Updates</p>
            <h2 className="font-serif text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              Research & Ecosystem Radar
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/news')}
            className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
          >
            View all 9 updates
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {latestThree.map((item) => (
            <article
              key={item.id}
              className="atlas-card flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700 dark:bg-[#1c2331] dark:text-zinc-300">
                    {item.category}
                  </span>
                  <time className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {item.date}
                  </time>
                </div>
                <h3 className="mt-3 text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
                  <RichMathText text={item.title} />
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  <RichMathText text={item.whyItMatters} />
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
                <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  {item.domains.join(' · ')}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(`/news/${item.id}`)}
                  className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  Inspect →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
