import { Atom, Info, Layers, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DATASETS } from '../data';
import { MathTex, RichMathText } from './MathTex';

interface ElementDef {
  z: number;
  sym: string;
  name: string;
  row: number;
  col: number;
  note?: string;
}

const RAW_ELEMENTS: [number, string, string, number, number][] = [
  [1, 'H', 'Hydrogen', 1, 1],
  [2, 'He', 'Helium', 1, 18],
  [3, 'Li', 'Lithium', 2, 1],
  [4, 'Be', 'Beryllium', 2, 2],
  [5, 'B', 'Boron', 2, 13],
  [6, 'C', 'Carbon', 2, 14],
  [7, 'N', 'Nitrogen', 2, 15],
  [8, 'O', 'Oxygen', 2, 16],
  [9, 'F', 'Fluorine', 2, 17],
  [10, 'Ne', 'Neon', 2, 18],
  [11, 'Na', 'Sodium', 3, 1],
  [12, 'Mg', 'Magnesium', 3, 2],
  [13, 'Al', 'Aluminum', 3, 13],
  [14, 'Si', 'Silicon', 3, 14],
  [15, 'P', 'Phosphorus', 3, 15],
  [16, 'S', 'Sulfur', 3, 16],
  [17, 'Cl', 'Chlorine', 3, 17],
  [18, 'Ar', 'Argon', 3, 18],
  [19, 'K', 'Potassium', 4, 1],
  [20, 'Ca', 'Calcium', 4, 2],
  [21, 'Sc', 'Scandium', 4, 3],
  [22, 'Ti', 'Titanium', 4, 4],
  [23, 'V', 'Vanadium', 4, 5],
  [24, 'Cr', 'Chromium', 4, 6],
  [25, 'Mn', 'Manganese', 4, 7],
  [26, 'Fe', 'Iron', 4, 8],
  [27, 'Co', 'Cobalt', 4, 9],
  [28, 'Ni', 'Nickel', 4, 10],
  [29, 'Cu', 'Copper', 4, 11],
  [30, 'Zn', 'Zinc', 4, 12],
  [31, 'Ga', 'Gallium', 4, 13],
  [32, 'Ge', 'Germanium', 4, 14],
  [33, 'As', 'Arsenic', 4, 15],
  [34, 'Se', 'Selenium', 4, 16],
  [35, 'Br', 'Bromine', 4, 17],
  [36, 'Kr', 'Krypton', 4, 18],
  [37, 'Rb', 'Rubidium', 5, 1],
  [38, 'Sr', 'Strontium', 5, 2],
  [39, 'Y', 'Yttrium', 5, 3],
  [40, 'Zr', 'Zirconium', 5, 4],
  [41, 'Nb', 'Niobium', 5, 5],
  [42, 'Mo', 'Molybdenum', 5, 6],
  [43, 'Tc', 'Technetium', 5, 7],
  [44, 'Ru', 'Ruthenium', 5, 8],
  [45, 'Rh', 'Rhodium', 5, 9],
  [46, 'Pd', 'Palladium', 5, 10],
  [47, 'Ag', 'Silver', 5, 11],
  [48, 'Cd', 'Cadmium', 5, 12],
  [49, 'In', 'Indium', 5, 13],
  [50, 'Sn', 'Tin', 5, 14],
  [51, 'Sb', 'Antimony', 5, 15],
  [52, 'Te', 'Tellurium', 5, 16],
  [53, 'I', 'Iodine', 5, 17],
  [54, 'Xe', 'Xenon', 5, 18],
  [55, 'Cs', 'Cesium', 6, 1],
  [56, 'Ba', 'Barium', 6, 2],
  [57, 'La', 'Lanthanum', 9, 4],
  [58, 'Ce', 'Cerium', 9, 5],
  [59, 'Pr', 'Praseodymium', 9, 6],
  [60, 'Nd', 'Neodymium', 9, 7],
  [61, 'Pm', 'Promethium', 9, 8],
  [62, 'Sm', 'Samarium', 9, 9],
  [63, 'Eu', 'Europium', 9, 10],
  [64, 'Gd', 'Gadolinium', 9, 11],
  [65, 'Tb', 'Terbium', 9, 12],
  [66, 'Dy', 'Dysprosium', 9, 13],
  [67, 'Ho', 'Holmium', 9, 14],
  [68, 'Er', 'Erbium', 9, 15],
  [69, 'Tm', 'Thulium', 9, 16],
  [70, 'Yb', 'Ytterbium', 9, 17],
  [71, 'Lu', 'Lutetium', 9, 18],
  [72, 'Hf', 'Hafnium', 6, 4],
  [73, 'Ta', 'Tantalum', 6, 5],
  [74, 'W', 'Tungsten', 6, 6],
  [75, 'Re', 'Rhenium', 6, 7],
  [76, 'Os', 'Osmium', 6, 8],
  [77, 'Ir', 'Iridium', 6, 9],
  [78, 'Pt', 'Platinum', 6, 10],
  [79, 'Au', 'Gold', 6, 11],
  [80, 'Hg', 'Mercury', 6, 12],
  [81, 'Tl', 'Thallium', 6, 13],
  [82, 'Pb', 'Lead', 6, 14],
  [83, 'Bi', 'Bismuth', 6, 15],
  [84, 'Po', 'Polonium', 6, 16],
  [85, 'At', 'Astatine', 6, 17],
  [86, 'Rn', 'Radon', 6, 18],
  [87, 'Fr', 'Francium', 7, 1],
  [88, 'Ra', 'Radium', 7, 2],
  [89, 'Ac', 'Actinium', 10, 4],
  [90, 'Th', 'Thorium', 10, 5],
  [91, 'Pa', 'Protactinium', 10, 6],
  [92, 'U', 'Uranium', 10, 7],
  [93, 'Np', 'Neptunium', 10, 8],
  [94, 'Pu', 'Plutonium', 10, 9],
  [95, 'Am', 'Americium', 10, 10],
  [96, 'Cm', 'Curium', 10, 11],
  [97, 'Bk', 'Berkelium', 10, 12],
  [98, 'Cf', 'Californium', 10, 13],
  [99, 'Es', 'Einsteinium', 10, 14],
  [100, 'Fm', 'Fermium', 10, 15],
  [101, 'Md', 'Mendelevium', 10, 16],
  [102, 'No', 'Nobelium', 10, 17],
  [103, 'Lr', 'Lawrencium', 10, 18],
  [104, 'Rf', 'Rutherfordium', 7, 4],
  [105, 'Db', 'Dubnium', 7, 5],
  [106, 'Sg', 'Seaborgium', 7, 6],
  [107, 'Bh', 'Bohrium', 7, 7],
  [108, 'Hs', 'Hassium', 7, 8],
  [109, 'Mt', 'Meitnerium', 7, 9],
  [110, 'Ds', 'Darmstadtium', 7, 10],
  [111, 'Rg', 'Roentgenium', 7, 11],
  [112, 'Cn', 'Copernicium', 7, 12],
  [113, 'Nh', 'Nihonium', 7, 13],
  [114, 'Fl', 'Flerovium', 7, 14],
  [115, 'Mc', 'Moscovium', 7, 15],
  [116, 'Lv', 'Livermorium', 7, 16],
  [117, 'Ts', 'Tennessine', 7, 17],
  [118, 'Og', 'Oganesson', 7, 18],
];

const ELEMENTS: ElementDef[] = RAW_ELEMENTS.map(([z, sym, name, row, col]) => ({
  z,
  sym,
  name,
  row,
  col,
}));

const ELEMENT_BY_Z = new Map(ELEMENTS.map((e) => [e.z, e]));

const GRID_LOOKUP = new Map<string, ElementDef>(
  ELEMENTS.map((e) => [`${e.row}-${e.col}`, e])
);

const MP_89_ELEMENTS: number[] = DATASETS[0]?.atomicNumbers ?? [];

const MODEL_ELEMENT_SETS: Record<string, { label: string; elements: number[]; note: string }> = {
  'mace-mp-0': {
    label: 'MACE-MP-0 / MACE-OMAT (89)',
    elements: MP_89_ELEMENTS,
    note: 'Trained across 89 Materials Project / OMat24 elements ($\\mathrm{H}$–$\\mathrm{Bi}$ + $\\mathrm{Ac}$–$\\mathrm{Pu}$). Excludes $\\mathrm{Po}$–$\\mathrm{Ra}$ and superheavies ($Z > 94$).',
  },
  uma: {
    label: 'UMA / FairChem (83–89)',
    elements: MP_89_ELEMENTS,
    note: 'Jointly spans organic $\\mathrm{OMol25}$ ($83$ elements) and crystalline $\\mathrm{OMat24}$ ($89$ elements) with charge & spin conditioning.',
  },
  chgnet: {
    label: 'CHGNet MPtrj (89)',
    elements: MP_89_ELEMENTS,
    note: 'Covers all $89$ MPtrj elements plus site magnetic moment ($\\mu_i$) targets for $3d$ transition-metal oxides.',
  },
  'orb-v3': {
    label: 'Orb-v3 OMat/MPtrj (89)',
    elements: MP_89_ELEMENTS,
    note: 'Trained on Alexandria + OMat24 + MPtrj covering $89$ periodic-table elements with direct or conservative autograd heads.',
  },
};

function getElementGuidance(el: ElementDef): string {
  if (el.z === 1 || el.z === 6 || el.z === 7 || el.z === 8) {
    return 'Universal biological/reactive backbone element; check hybrid DFT ($\\omega\\mathrm{B97M\\text{-}V}$ / $\\mathrm{r^2SCAN}$) vs $\\mathrm{PBE}$ hydrogen-bond overbinding.';
  }
  if (el.z >= 21 && el.z <= 30) {
    return 'Magnetic $3d$ transition metal: verify DFT$+U$ Hubbard values, high-spin vs low-spin states, and whether target MLIP tracks magnetic moments ($\\mu_i$).';
  }
  if (el.z === 3 || el.z === 11 || el.z === 19) {
    return 'Alkali ion for battery electrolytes; pay close attention to $\\mathrm{PBE}$ vs $\\mathrm{r^2SCAN}$ migration barriers and long-range electrostatic screening.';
  }
  if ((el.z >= 57 && el.z <= 71) || el.z >= 89) {
    return 'Heavy $f$-block / relativistic element: pseudopotential valence configuration and spin-orbit/spin-state errors vary strongly across corpora.';
  }
  if (el.z === 2 || el.z === 10 || el.z === 18 || el.z === 36 || el.z === 54) {
    return 'Closed-shell noble gas: sparse or weakly interacting van der Waals regime—ensure explicit D3/MBD dispersion is enabled.';
  }
  if (el.z >= 95) {
    return 'Transuranic / synthetic superheavy element: unsupported in nearly all universal DFT MLIP checkpoints ($Z > 94$).';
  }
  return 'Well-covered across bulk inorganic corpora; verify reference functional compatibility before mixing datasets.';
}

type HeatmapMode = 'aggregate' | 'dataset' | 'model';

interface PeriodicTableHeatmapProps {
  selectedElements: number[];
  onToggleElement: (z: number) => void;
  onClearElements: () => void;
  highlightedDatasetId?: string;
}

export function PeriodicTableHeatmap({
  selectedElements,
  onToggleElement,
  onClearElements,
  highlightedDatasetId,
}: PeriodicTableHeatmapProps) {
  const [mode, setMode] = useState<HeatmapMode>('aggregate');
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    highlightedDatasetId ?? 'omat24'
  );
  const [selectedModelKey, setSelectedModelKey] = useState<string>('mace-mp-0');
  const [inspectedZ, setInspectedZ] = useState<number>(26); // Iron default focus

  const activeDatasetId = highlightedDatasetId && mode === 'dataset'
    ? selectedDatasetId
    : selectedDatasetId;

  const elementDatasetCount = useMemo(() => {
    const map = new Map<number, number>();
    for (const ds of DATASETS) {
      for (const z of ds.atomicNumbers) {
        map.set(z, (map.get(z) ?? 0) + 1);
      }
    }
    return map;
  }, []);

  const inspectedElement = ELEMENT_BY_Z.get(inspectedZ) ?? ELEMENTS[0];
  const inspectedDatasets = useMemo(
    () => DATASETS.filter((ds) => ds.atomicNumbers.includes(inspectedElement.z)),
    [inspectedElement.z]
  );

  const singleDatasetSet = useMemo(() => {
    const ds = DATASETS.find((d) => d.id === activeDatasetId) ?? DATASETS[0];
    return { ds, set: new Set(ds.atomicNumbers) };
  }, [activeDatasetId]);

  const modelSet = useMemo(() => {
    const m = MODEL_ELEMENT_SETS[selectedModelKey] ?? MODEL_ELEMENT_SETS['mace-mp-0'];
    return { ...m, set: new Set(m.elements) };
  }, [selectedModelKey]);

  const cellStyle = (z: number, isSelected: boolean): string => {
    if (isSelected) {
      return 'border-amber-500 bg-amber-500 text-white shadow-sm ring-2 ring-amber-400/50 dark:border-amber-400 dark:bg-amber-400 dark:text-zinc-950';
    }
    if (mode === 'dataset') {
      return singleDatasetSet.set.has(z)
        ? 'border-teal-400/80 bg-teal-500/20 text-teal-950 hover:bg-teal-500/35 dark:border-teal-500/50 dark:bg-teal-500/25 dark:text-teal-100'
        : 'border-zinc-200/70 bg-zinc-50 text-zinc-400 hover:border-zinc-300 dark:border-[#1f2532] dark:bg-[#0e1218] dark:text-zinc-600';
    }
    if (mode === 'model') {
      return modelSet.set.has(z)
        ? 'border-sky-400/80 bg-sky-500/20 text-sky-950 hover:bg-sky-500/35 dark:border-sky-500/50 dark:bg-sky-500/25 dark:text-sky-100'
        : 'border-zinc-200/70 bg-zinc-50 text-zinc-400 hover:border-zinc-300 dark:border-[#1f2532] dark:bg-[#0e1218] dark:text-zinc-600';
    }
    const count = elementDatasetCount.get(z) ?? 0;
    if (count === 0) {
      return 'border-zinc-200/70 bg-zinc-50 text-zinc-400 dark:border-[#1f2532] dark:bg-[#0e1218] dark:text-zinc-600';
    }
    if (count <= 4) {
      return 'border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-900/50 dark:bg-teal-950/35 dark:text-teal-300';
    }
    if (count <= 7) {
      return 'border-teal-400/70 bg-teal-200/70 text-teal-950 dark:border-teal-700/60 dark:bg-teal-800/45 dark:text-teal-200';
    }
    return 'border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500/85 dark:text-zinc-950';
  };

  return (
    <section className="atlas-card min-w-0 p-5 sm:p-6 space-y-5">
      {/* Top Controls */}
      <div className="flex flex-col gap-3 border-b border-zinc-200/80 pb-4 lg:flex-row lg:items-start lg:justify-between dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">B2.2 · Chemical Element Coverage Map</p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-zinc-900 sm:text-2xl dark:text-zinc-50">
            Interactive 118-Element Periodic-Table Heatmap
          </h2>
          <p className="mt-1 max-w-3xl text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300">
            Inspect which elements each corpus or foundation checkpoint covers, and{' '}
            <strong>click elements below</strong> to filter the Dataset Explorer cards by target chemistry
            (e.g., click <code className="font-mono">Li</code> + <code className="font-mono">P</code> +{' '}
            <code className="font-mono">S</code> for solid-state electrolytes).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            id="ptable-mode-aggregate"
            type="button"
            onClick={() => setMode('aggregate')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'aggregate'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            All {DATASETS.length} Datasets
          </button>

          <button
            id="ptable-mode-dataset"
            type="button"
            onClick={() => setMode('dataset')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'dataset'
                ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
                : 'border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-300'
            }`}
          >
            Single Dataset
          </button>

          <button
            id="ptable-mode-model"
            type="button"
            onClick={() => setMode('model')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mode === 'model'
                ? 'bg-sky-700 text-white dark:bg-sky-500 dark:text-zinc-950'
                : 'border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-300'
            }`}
          >
            <Atom className="h-3.5 w-3.5" />
            Model Coverage
          </button>
        </div>
      </div>

      {/* Mode Specific Selector & Active Selection Strip */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {mode === 'dataset' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[11px] uppercase text-zinc-500 dark:text-zinc-400">
              Dataset:
            </span>
            <select
              aria-label="Select dataset for periodic-table coverage"
              value={selectedDatasetId}
              onChange={(e) => setSelectedDatasetId(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-900 dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-100"
            >
              {DATASETS.map((ds) => (
                <option key={ds.id} value={ds.id}>
                  {ds.shortName} ({ds.elementCount} elements)
                </option>
              ))}
            </select>
            <span className="font-mono text-[11px] text-teal-700 dark:text-teal-400">
              {singleDatasetSet.ds.elementCount} / 118 elements covered
            </span>
          </div>
        )}

        {mode === 'model' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[11px] uppercase text-zinc-500 dark:text-zinc-400">
              Model Checkpoint:
            </span>
            <select
              aria-label="Select model for periodic-table coverage"
              value={selectedModelKey}
              onChange={(e) => setSelectedModelKey(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-900 dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-100"
            >
              {Object.entries(MODEL_ELEMENT_SETS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              <RichMathText text={modelSet.note} />
            </span>
          </div>
        )}

        {mode === 'aggregate' && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-400">
            <span className="font-mono uppercase tracking-wider">Dataset Frequency:</span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-zinc-300 bg-zinc-50 dark:border-[#2b3344] dark:bg-[#0e1218]" />{' '}
              0
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-teal-200 bg-teal-50 dark:bg-teal-950/50" />{' '}
              1–4
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-teal-400 bg-teal-200/70 dark:bg-teal-800/50" />{' '}
              5–7
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-teal-600 dark:bg-teal-500" /> 8–12
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {selectedElements.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-amber-100 px-2 py-1 font-mono text-[11px] font-medium text-amber-950 dark:bg-amber-500/20 dark:text-amber-200">
                Filter:{' '}
                {selectedElements
                  .map((z) => ELEMENT_BY_Z.get(z)?.sym ?? String(z))
                  .join(' + ')}
              </span>
              <button
                type="button"
                onClick={onClearElements}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] text-zinc-600 hover:bg-zinc-100 dark:border-[#2a3242] dark:text-zinc-300"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Responsive Scrollable 18-Column IUPAC Grid */}
      <div className="w-full max-w-full overflow-x-auto pb-2">
        <div className="min-w-[660px] space-y-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((row) => {
            if (row === 8) {
              return <div key="spacer" className="h-1.5" />;
            }
            return (
              <div
                key={`row-${row}`}
                className="grid grid-cols-[repeat(18,minmax(0,1fr))] gap-1"
              >
                {Array.from({ length: 18 }, (_, i) => i + 1).map((col) => {
                  const el = GRID_LOOKUP.get(`${row}-${col}`);
                  if (!el) {
                    if (row === 6 && col === 3) {
                      return (
                        <div
                          key={`ph-${row}-${col}`}
                          className="flex h-10 items-center justify-center rounded border border-dashed border-zinc-200 font-mono text-[9px] text-zinc-400 dark:border-[#202736] dark:text-zinc-600"
                        >
                          57–71
                        </div>
                      );
                    }
                    if (row === 7 && col === 3) {
                      return (
                        <div
                          key={`ph-${row}-${col}`}
                          className="flex h-10 items-center justify-center rounded border border-dashed border-zinc-200 font-mono text-[9px] text-zinc-400 dark:border-[#202736] dark:text-zinc-600"
                        >
                          89–103
                        </div>
                      );
                    }
                    return <div key={`empty-${row}-${col}`} className="h-10" />;
                  }

                  const isSelected = selectedElements.includes(el.z);
                  const count = elementDatasetCount.get(el.z) ?? 0;

                  return (
                    <button
                      key={el.z}
                      id={`ptable-el-${el.sym}`}
                      type="button"
                      onMouseEnter={() => setInspectedZ(el.z)}
                      onFocus={() => setInspectedZ(el.z)}
                      onClick={() => {
                        setInspectedZ(el.z);
                        onToggleElement(el.z);
                      }}
                      aria-pressed={isSelected}
                      title={`${el.name} (Z=${el.z}) — covered by ${count}/${DATASETS.length} datasets`}
                      className={`flex h-10 flex-col items-center justify-between rounded border px-0.5 py-0.5 leading-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${cellStyle(
                        el.z,
                        isSelected
                      )}`}
                    >
                      <span className="self-start font-mono text-[8px] opacity-75">
                        {el.z}
                      </span>
                      <span className="text-[11px] font-bold tracking-tight">
                        {el.sym}
                      </span>
                      <span className="font-mono text-[8px] opacity-75">
                        {count}d
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Focused Element Inspector Strip */}
      <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/90 p-3.5 text-xs dark:border-[#232936] dark:bg-[#0f131b]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {inspectedElement.name} ({inspectedElement.sym}, <MathTex tex={`Z = ${inspectedElement.z}`} />)
            </span>
          </div>
          <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            In {inspectedDatasets.length} / {DATASETS.length} cataloged datasets:{' '}
            {inspectedDatasets.map((d) => d.shortName).join(', ') || 'None'}
          </span>
        </div>
        <p className="mt-1.5 leading-relaxed text-zinc-700 dark:text-zinc-300">
          <RichMathText text={getElementGuidance(inspectedElement)} />
        </p>
      </div>
    </section>
  );
}
