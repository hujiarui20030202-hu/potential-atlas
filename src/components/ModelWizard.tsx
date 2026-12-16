import { Check, Wand2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MODEL_SPECS } from '../data';
import type { ModelSpec, WizardDomain } from '../types/content';
import { CodeBlock } from './CodeBlock';
import { MathTex, RichMathText } from './MathTex';

type ForceNeed = 'conservative' | 'speed' | 'charge-spin';
type ComputeScale = 'single-gpu' | 'multi-gpu';
type LicenseNeed = 'permissive' | 'any';

interface ModelWizardProps {
  onHighlightedIdsChange?: (ids: string[]) => void;
}

interface ScoredModel {
  model: ModelSpec;
  score: number;
  reasons: string[];
}

export function ModelWizard({ onHighlightedIdsChange }: ModelWizardProps) {
  const [domain, setDomain] = useState<WizardDomain>('materials');
  const [forceNeed, setForceNeed] = useState<ForceNeed>('conservative');
  const [scale, setScale] = useState<ComputeScale>('single-gpu');
  const [licenseNeed, setLicenseNeed] = useState<LicenseNeed>('permissive');
  const [activeModelId, setActiveModelId] = useState<string>('mace-mp-0');

  const ranked = useMemo<ScoredModel[]>(() => {
    const scored = MODEL_SPECS.map((m) => {
      let score = 0;
      const reasons: string[] = [];

      if (m.bestForDomains.includes(domain)) {
        score += 4;
        reasons.push(`Strong coverage for ${domain.replace('-', ' ')}`);
      } else {
        score -= 2;
      }

      if (forceNeed === 'conservative') {
        if (m.conservativeForces) {
          score += 3;
          reasons.push('Exact autograd ($-\\nabla E$) forces');
        }
        if (m.equivariant) {
          score += 2;
          reasons.push('Exact $O(3)/E(3)$ equivariance');
        }
      } else if (forceNeed === 'speed') {
        score += m.relativeSpeedScore * 0.65;
        if (m.relativeSpeedScore >= 7.5) {
          reasons.push('High GPU throughput');
        }
      } else if (forceNeed === 'charge-spin') {
        if (m.supportsMagmomCharge) {
          score += 6;
          reasons.push('Supports charge / spin / magmom state');
        }
      }

      if (scale === 'multi-gpu') {
        if (m.supportsMultiGpuLammps) {
          score += 5;
          reasons.push('Multi-GPU LAMMPS domain decomposition');
        } else {
          score -= 3;
        }
        if (m.id === 'allegro') {
          score += 1.5;
          reasons.push('$1$-hop strict locality minimizes MPI halos');
        }
      } else {
        if (m.engineSupport.includes('TorchSim') || m.engineSupport.includes('ASE')) {
          score += 1.5;
          reasons.push('Clean Python ASE / TorchSim workflow');
        }
      }

      if (licenseNeed === 'permissive') {
        if (m.permissiveCommercial) {
          score += 3;
          reasons.push(`Permissive (${m.license})`);
        } else {
          score -= 5;
        }
      }

      return { model: m, score, reasons: reasons.slice(0, 3) };
    });

    return scored.sort((a, b) => b.score - a.score);
  }, [domain, forceNeed, scale, licenseNeed]);

  const topThree = useMemo(() => ranked.slice(0, 3), [ranked]);

  useEffect(() => {
    onHighlightedIdsChange?.(topThree.map((r) => r.model.id));
  }, [topThree, onHighlightedIdsChange]);

  const selectedModel =
    topThree.find((r) => r.model.id === activeModelId)?.model ??
    topThree[0].model;

  return (
    <section className="atlas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-5 py-4 dark:border-[#232936]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Wand2 className="h-4 w-4" />
          </span>
          <div>
            <p className="atlas-kicker">Interactive Decision Guide</p>
            <h2 className="font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Which MLIP Should I Use?
            </h2>
          </div>
        </div>
        <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
          4-step workflow matcher → runnable ASE snippet
        </span>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-12">
        {/* 4 Wizard Questions */}
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-2">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              1. Primary Chemical Domain
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['materials', 'Bulk Crystals'],
                  ['organics', 'Organics / Electrolytes'],
                  ['catalysis', 'Catalysis & Surfaces'],
                  ['custom-dft', 'Custom DFT Training'],
                ] as [WizardDomain, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  id={`wizard-domain-${val}`}
                  type="button"
                  onClick={() => setDomain(val)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    domain === val
                      ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:bg-zinc-100 dark:border-[#262e3e] dark:bg-[#0f131b] dark:text-zinc-300 dark:hover:bg-[#19202d]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              2. Force & Physics Priority
            </label>
            <div className="space-y-1.5">
              {(
                [
                  ['conservative', 'Conservative MD / Phonons ($-\\nabla E$ required)'],
                  ['speed', 'High-Throughput Screening (Max GPU speed)'],
                  ['charge-spin', 'Redox / Magnetic Ions (Charge or Spin)'],
                ] as [ForceNeed, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  id={`wizard-force-${val}`}
                  type="button"
                  onClick={() => setForceNeed(val)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    forceNeed === val
                      ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                      : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:bg-zinc-100 dark:border-[#262e3e] dark:bg-[#0f131b] dark:text-zinc-300'
                  }`}
                >
                  <RichMathText text={label} />
                  {forceNeed === val && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div className="space-y-2">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                3. System Scale
              </label>
              <div className="space-y-1.5">
                {(
                  [
                    ['single-gpu', 'Single GPU ($< 2\\mathrm{k}$ atoms)'],
                    ['multi-gpu', 'Multi-GPU LAMMPS ($> 10\\mathrm{k}$)'],
                  ] as [ComputeScale, string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    id={`wizard-scale-${val}`}
                    type="button"
                    onClick={() => setScale(val)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      scale === val
                        ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                        : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:bg-zinc-100 dark:border-[#262e3e] dark:bg-[#0f131b] dark:text-zinc-300'
                    }`}
                  >
                    <RichMathText text={label} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                4. License Policy
              </label>
              <div className="space-y-1.5">
                {(
                  [
                    ['permissive', 'MIT / Apache-2.0 / BSD'],
                    ['any', 'Academic / Any Weights'],
                  ] as [LicenseNeed, string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    id={`wizard-license-${val}`}
                    type="button"
                    onClick={() => setLicenseNeed(val)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      licenseNeed === val
                        ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                        : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:bg-zinc-100 dark:border-[#262e3e] dark:bg-[#0f131b] dark:text-zinc-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations & Live ASE Starter Code */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Top 3 Recommended Matches (Click to switch ASE script)
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {topThree.map(({ model, reasons }, idx) => {
              const isSelected = model.id === selectedModel.id;
              return (
                <button
                  key={model.id}
                  id={`wizard-rec-${model.id}`}
                  type="button"
                  onClick={() => setActiveModelId(model.id)}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50/70 dark:border-teal-400 dark:bg-teal-950/40'
                      : 'border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 dark:border-[#262e3e] dark:bg-[#0f131b]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-400">
                        #{idx + 1} Match
                      </span>
                      <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                        {model.license.split(' ')[0]}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {model.name.split(' (')[0]}
                    </div>
                  </div>

                  <ul className="mt-2.5 space-y-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                    {reasons.map((r) => (
                      <li key={r} className="leading-tight">
                        • <RichMathText text={r} />
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                Starter Python ASE Script —{' '}
                <span className="text-teal-700 dark:text-teal-400">
                  {selectedModel.name}
                </span>
              </span>
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                <RichMathText text={selectedModel.forceMechanism} />
                {selectedModel.conservativeForces && (
                  <span className="ml-1.5 text-teal-600 dark:text-teal-400">
                    (<MathTex tex="\nabla \times \mathbf{F} = \mathbf{0}" />)
                  </span>
                )}
              </span>
            </div>
            <CodeBlock
              pipInstall={selectedModel.pipInstall}
              code={selectedModel.aseSnippet}
              filename={`${selectedModel.id}_ase_starter.py`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
