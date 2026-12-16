import { CheckCircle2, Columns3, MinusCircle, X } from 'lucide-react';
import { MODEL_SPECS } from '../data';
import type { AppRoute } from '../hooks/useAppRouter';
import { RichMathText } from './MathTex';

interface ModelCompareMatrixProps {
  compareIds: string[];
  onChangeCompareIds: (ids: string[]) => void;
  onInspectModel: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const PRESETS: { label: string; ids: string[] }[] = [
  { label: 'Universal Trio (MACE vs Orb-v3 vs UMA)', ids: ['mace-mp-0', 'orb-v3', 'uma'] },
  { label: 'Multi-GPU LAMMPS (SevenNet vs MACE vs Allegro)', ids: ['sevennet', 'mace-mp-0', 'allegro'] },
  { label: 'Data Efficiency (NequIP vs Allegro vs MACE)', ids: ['nequip', 'allegro', 'mace-mp-0'] },
  { label: 'Charge & Magnetism (UMA vs CHGNet)', ids: ['uma', 'chgnet'] },
];

export function ModelCompareMatrix({
  compareIds,
  onChangeCompareIds,
  onInspectModel,
  onNavigate,
}: ModelCompareMatrixProps) {
  const models = compareIds
    .map((id) => MODEL_SPECS.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const removeModel = (id: string) => {
    onChangeCompareIds(compareIds.filter((c) => c !== id));
  };

  return (
    <section
      id="model-compare-panel"
      className="atlas-card min-w-0 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col gap-3 border-b border-zinc-200/80 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">B2.4 · Side-by-Side Comparison ({models.length}/3)</p>
          <h2 className="mt-1 flex items-center gap-2 font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            <Columns3 className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            Compare MLIP Trade-Offs Head-to-Head
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChangeCompareIds(preset.ids)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-800 dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-300 dark:hover:text-teal-300"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {models.length < 2 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-xs text-zinc-600 dark:border-[#2b3344] dark:text-zinc-400">
          Select at least <strong>2 models</strong> (up to 3) using the checkboxes in the model table
          below or choose one of the preset trios above.
        </div>
      ) : (
        <div className="w-full max-w-full overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-[#232936]">
                <th className="w-40 py-2.5 pr-3 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                  Property
                </th>
                {models.map((m) => (
                  <th key={m.id} className="min-w-[180px] px-3 py-2.5 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-serif text-base font-semibold text-zinc-900 dark:text-zinc-50">
                          {m.name.split(' (')[0]}
                        </div>
                        <div className="font-mono text-[10.5px] font-normal text-zinc-500 dark:text-zinc-400">
                          {m.organization} · {m.year}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeModel(m.id)}
                        aria-label={`Remove ${m.name} from comparison`}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-[#1c2331] dark:hover:text-zinc-200"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-[#1f2634]">
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Architecture &amp; Symmetry
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 text-zinc-800 dark:text-zinc-200">
                    <div className="font-medium">{m.architectureType}</div>
                    <div className="mt-0.5 text-[11px] text-teal-700 dark:text-teal-400">
                      <RichMathText text={m.symmetryGroup} />
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Force Mechanism
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 text-zinc-800 dark:text-zinc-200">
                    <RichMathText text={m.forceMechanism} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Receptive Field
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 text-zinc-800 dark:text-zinc-200">
                    <RichMathText text={m.receptiveField} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Pre-training Corpus
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 text-zinc-700 dark:text-zinc-300">
                    <RichMathText text={m.trainingDataset} />
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate('/datasets')}
                        className="mt-0.5 text-[10.5px] font-medium text-teal-700 hover:underline dark:text-teal-400"
                      >
                        Inspect corpora →
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Multi-GPU LAMMPS
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 font-mono">
                    {m.supportsMultiGpuLammps ? (
                      <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Supported
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-zinc-500">
                        <MinusCircle className="h-3.5 w-3.5" /> Single-GPU ASE / TorchSim
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Charge / Spin Awareness
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 font-mono">
                    {m.supportsMagmomCharge ? (
                      <span className="text-amber-700 dark:text-amber-400 font-medium">
                        Yes ({m.id === 'uma' ? 'Total Q & Spin' : 'Site Magmoms'})
                      </span>
                    ) : (
                      <span className="text-zinc-500">Geometric Only</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  License &amp; Commercial
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5">
                    <span className="font-mono">{m.license}</span>
                    <span className="ml-1.5 text-[11px] text-zinc-500">
                      ({m.permissiveCommercial ? 'Commercial OK' : 'Check weights license'})
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Speed vs. Stability
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 space-y-1.5">
                    <div>
                      <div className="flex justify-between font-mono text-[10px]">
                        <span>Throughput</span>
                        <span>{m.relativeSpeedScore}/10</span>
                      </div>
                      <div className="mt-0.5 h-1.5 rounded-full bg-zinc-200 dark:bg-[#1e2636]">
                        <div
                          className="h-full rounded-full bg-amber-500"
                          style={{ width: `${m.relativeSpeedScore * 10}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-mono text-[10px]">
                        <span>Accuracy / MD</span>
                        <span>{m.accuracyStabilityScore}/10</span>
                      </div>
                      <div className="mt-0.5 h-1.5 rounded-full bg-zinc-200 dark:bg-[#1e2636]">
                        <div
                          className="h-full rounded-full bg-teal-600 dark:bg-teal-400"
                          style={{ width: `${m.accuracyStabilityScore * 10}%` }}
                        />
                      </div>
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono text-[11px] font-medium text-zinc-500">
                  Main Watchout
                </td>
                {models.map((m) => (
                  <td key={m.id} className="px-3 py-2.5 leading-relaxed text-zinc-600 dark:text-zinc-300">
                    <RichMathText text={m.watchouts} />
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => onInspectModel(m.id)}
                        className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                      >
                        Load ASE Snippet →
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
