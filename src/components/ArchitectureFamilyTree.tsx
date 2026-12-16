import { ArrowUpRight, GitBranch } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MathTex, RichMathText } from './MathTex';

interface LineageNode {
  id: string;
  name: string;
  year: number;
  era: 1 | 2 | 3 | 4;
  row: number;
  tag: string;
  symmetry: string;
  bodyOrder: string;
  receptiveField: string;
  parents: string[];
  formulation: string;
  breakthrough: string;
  caveat: string;
  arxivUrl: string;
}

const ERAS: { era: 1 | 2 | 3 | 4; title: string; years: string }[] = [
  { era: 1, title: 'Handcrafted Descriptors', years: '2007 – 2013' },
  { era: 2, title: 'Invariant GNNs', years: '2017 – 2023' },
  { era: 3, title: 'Equivariant Tensor GNNs', years: '2022 – 2024' },
  { era: 4, title: 'Universal & Fast uMLIPs', years: '2023 – 2026' },
];

const NODES: LineageNode[] = [
  {
    id: 'bpnn',
    name: 'Behler-Parrinello (HDNNP)',
    year: 2007,
    era: 1,
    row: 0,
    tag: '2/3-Body Symmetry Functions',
    symmetry: '$E(3)$-Invariant ($G^{\\mathrm{rad}}$ + $G^{\\mathrm{ang}}$ ACSFs)',
    bodyOrder: '3-body',
    receptiveField: 'Strictly Local ($1$-hop $r_c$)',
    parents: [],
    formulation: 'E_{\\mathrm{tot}} = \\sum_{s=1}^{N_{\\mathrm{ele}}} \\sum_{i_s=1}^{N_{\\mathrm{atom},s}} E_{\\mathrm{NN}}^s\\!\\left(\\mathbf{G}_{i_s}\\right)',
    breakthrough:
      'Introduced per-atom energy decomposition $E = \\sum_i \\varepsilon_i$ with invariant atom-centered symmetry functions, achieving $\\mathcal{O}(N)$ scaling.',
    caveat:
      'Number of ACSF channels scales quadratically/cubically with element count $N_{\\mathrm{ele}}$, limiting periodic-table transferability.',
    arxivUrl: 'https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.98.146401',
  },
  {
    id: 'soap',
    name: 'SOAP / GAP',
    year: 2013,
    era: 1,
    row: 1,
    tag: 'Power Spectrum + Kernel',
    symmetry: '$SO(3)$-Invariant Power Spectrum $p_{nn^{\\prime}l}^{i,ss^{\\prime}}$',
    bodyOrder: '3-body (kernel $\\zeta > 1$)',
    receptiveField: 'Strictly Local ($1$-hop $r_c$)',
    parents: ['bpnn'],
    formulation: '\\rho_{i,s}(\\mathbf{r}) \\;\\to\\; p_{nn^{\\prime}l}^{i,ss^{\\prime}} = \\frac{1}{\\sqrt{2l+1}}\\sum_m \\left(c_{nlm}^{i,s}\\right)^* c_{n^{\\prime}lm}^{i,s^{\\prime}}',
    breakthrough:
      'Expanded neighbor density in radial + spherical-harmonic bases with sparse Gaussian Process uncertainty bars—directly inspiring ACE and MACE.',
    caveat:
      'Sparse GPR regression scales as $\\mathcal{O}(NM^2)$ during fitting and $\\mathcal{O}(N_{\\mathrm{ele}}^2)$ in descriptor length.',
    arxivUrl: 'https://arxiv.org/abs/1209.3140',
  },
  {
    id: 'schnet',
    name: 'SchNet',
    year: 2017,
    era: 2,
    row: 0,
    tag: 'Continuous-Filter MPNN',
    symmetry: '$E(3)$-Invariant (Pairwise Distances Only)',
    bodyOrder: '2-body per layer',
    receptiveField: '$T \\cdot r_c$ ($3\\text{--}6$ layers)',
    parents: ['bpnn'],
    formulation: '\\mathbf{h}_i^{(t+1)} = \\mathbf{h}_i^{(t)} + \\sum_{j \\in \\mathcal{N}(i)} \\mathbf{h}_j^{(t)} \\odot W_{\\mathrm{filter}}(r_{ij})',
    breakthrough:
      'Replaced fixed descriptor tables with learnable species embeddings and continuous radial filter convolutions, curing the $\\mathcal{O}(N_{\\mathrm{ele}}^2)$ bottleneck.',
    caveat:
      'Distance-only messages cannot resolve certain symmetric or chiral angular degeneracies without higher-body features.',
    arxivUrl: 'https://arxiv.org/abs/1706.08566',
  },
  {
    id: 'chgnet',
    name: 'CHGNet',
    year: 2023,
    era: 2,
    row: 1,
    tag: '3-Body + Site Magmom',
    symmetry: '$E(3)$-Invariant (Line Graph + Site $\\mu_i$)',
    bodyOrder: '3-body (Line Graph)',
    receptiveField: '$3 \\times 6.0\\,\\text{\\AA}$',
    parents: ['schnet'],
    formulation: '\\mathcal{L} = \\mathcal{L}_E + w_F\\mathcal{L}_{\\mathbf{F}} + w_\\sigma\\mathcal{L}_{\\boldsymbol{\\sigma}} + w_\\mu\\mathcal{L}_{\\mathrm{magmom}}',
    breakthrough:
      'Compiled the $1.58\\,\\mathrm{M}$-frame MPtrj dataset and regularized graph features with DFT magnetic moments to track valence/redox charge states.',
    caveat:
      'Invariant angular line graphs carry higher triplet memory cost and lower sample efficiency than equivariant tensor products.',
    arxivUrl: 'https://arxiv.org/abs/2302.14231',
  },
  {
    id: 'nequip',
    name: 'NequIP',
    year: 2022,
    era: 3,
    row: 0,
    tag: 'E(3)-Equivariant MPNN',
    symmetry: '$E(3)$-Equivariant (Irreps $\\ell = 0,1,2,3$)',
    bodyOrder: '2-body tensor product / layer',
    receptiveField: '$T \\cdot r_c$ ($4 \\times 5.0\\,\\text{\\AA}$)',
    parents: ['schnet', 'soap'],
    formulation: '\\mathbf{m}_{ij}^{(\\ell_o)} = R(r_{ij})\\!\\left(\\mathbf{h}_j^{(\\ell_1)} \\otimes_{\\mathrm{CG}} Y^{(\\ell_2)}(\\hat{\\mathbf{r}}_{ij})\\right)',
    breakthrough:
      'Showed that propagating $SO(3)$ spherical-harmonic tensor features via Clebsch-Gordan products boosts DFT data efficiency by $100\\text{--}1000\\times$.',
    caveat:
      'Sequential $T$-layer message passing expands the spatial receptive field to $T\\cdot r_c$, inflating multi-GPU MPI halo exchanges.',
    arxivUrl: 'https://arxiv.org/abs/2101.03164',
  },
  {
    id: 'allegro',
    name: 'Allegro',
    year: 2023,
    era: 3,
    row: 1,
    tag: 'Strictly Local Equivariant',
    symmetry: '$E(3)$-Equivariant (Edge Pair Tensor Products)',
    bodyOrder: 'Many-body within $1$-hop $r_c$',
    receptiveField: 'Strictly Local $r_c$ ($5.0\\text{--}6.0\\,\\text{\\AA}$)',
    parents: ['nequip'],
    formulation: '\\mathbf{V}_{ij}^{(t+1)} = \\mathrm{MLP}(x_{ij})\\!\\left(\\mathbf{V}_{ij}^{(t)} \\otimes_{\\mathrm{CG}} \\sum_{k \\in \\mathcal{N}(i)} w_{ik} Y(\\hat{\\mathbf{r}}_{ik})\\right)',
    breakthrough:
      'Achieved NequIP-class accuracy with zero atom-to-atom hops beyond $r_c$, enabling million-atom multi-GPU LAMMPS MD with a minimal $1$-hop halo.',
    caveat:
      'Strictly bounded at $r_c$; unscreened long-range electrostatics require an auxiliary Ewald/LES module.',
    arxivUrl: 'https://arxiv.org/abs/2204.05249',
  },
  {
    id: 'mace',
    name: 'MACE / MACE-MP-0',
    year: 2024,
    era: 3,
    row: 2,
    tag: '4-Body Equivariant ACE',
    symmetry: '$O(3)$-Equivariant (High Body-Order Messages)',
    bodyOrder: '4-body per layer ($\\nu = 3$)',
    receptiveField: '$2 \\times 6.0\\,\\text{\\AA} = 12.0\\,\\text{\\AA}$',
    parents: ['soap', 'nequip'],
    formulation: 'A_i = \\sum_{j \\in \\mathcal{N}(i)} R(r_{ij}) \\otimes Y(\\hat{\\mathbf{r}}_{ij}), \\quad B_{i,\\boldsymbol{\\eta}}^{(\\nu)} = \\sum_{\\boldsymbol{m}} \\mathcal{C}_{\\boldsymbol{\\eta}\\boldsymbol{m}} \\prod_{\\xi=1}^{\\nu} A_{i,\\eta_\\xi m_\\xi}',
    breakthrough:
      'Embedded Atomic Cluster Expansion (ACE) many-body products directly into equivariant message passing, capturing $4$-body geometry in just $T = 2$ layers.',
    caveat:
      'High-degree Clebsch-Gordan tensor products can be compute-bound unless paired with cuEquivariance or OpenEquivariance kernels.',
    arxivUrl: 'https://arxiv.org/abs/2401.00096',
  },
  {
    id: 'sevennet',
    name: 'SevenNet',
    year: 2024,
    era: 4,
    row: 0,
    tag: 'Parallel Multi-GPU NequIP',
    symmetry: '$O(3)$-Equivariant',
    bodyOrder: '2-body / layer ($5$ layers)',
    receptiveField: '$5 \\times 5.0\\,\\text{\\AA} = 25.0\\,\\text{\\AA}$',
    parents: ['nequip'],
    formulation: '\\text{Staged MPI halo exchange of } \\{\\mathbf{h}_i^{(t)}\\} \\text{ and reverse } \\partial\\mathcal{L}/\\partial\\mathbf{h}_i^{(t)}',
    breakthrough:
      'Solved distributed spatial decomposition for multi-hop equivariant GNNs in LAMMPS, scaling past $10^5$ atoms across $32+$ GPUs with $>80\\%$ efficiency.',
    caveat:
      'Requires balanced atom counts per GPU rank to hide MPI halo latency across $5$ sequential layers.',
    arxivUrl: 'https://arxiv.org/abs/2402.03789',
  },
  {
    id: 'mattersim',
    name: 'MatterSim',
    year: 2024,
    era: 4,
    row: 1,
    tag: 'Active-Learning T/P uMLIP',
    symmetry: '$E(3)$-Invariant ($3$-Body M3GNet)',
    bodyOrder: '3-body',
    receptiveField: '$3\\text{--}4 \\times 5.0\\,\\text{\\AA}$',
    parents: ['chgnet'],
    formulation: '\\text{Active-learning sampling over } T \\in [0, 5000]\\,\\mathrm{K}, \\; P \\in [0, 1000]\\,\\mathrm{GPa}',
    breakthrough:
      'Demonstrated that active-learning coverage of compressed, hot, and molten states stabilizes finite-$T$ equations of state and phase boundaries.',
    caveat:
      'Trained on solid-state $\\mathrm{PBE}$ inorganic space; less suited for organic molecules or variable spin/charge reactions.',
    arxivUrl: 'https://arxiv.org/abs/2405.04967',
  },
  {
    id: 'orb',
    name: 'Orb (Orb-v3)',
    year: 2025,
    era: 4,
    row: 2,
    tag: 'Diffusion-Pretrained Fast GNN',
    symmetry: '$SO(3)$-Regularized Graph Network',
    bodyOrder: 'Deep edge attention',
    receptiveField: '$5\\text{--}10 \\times 6.0\\,\\text{\\AA}$',
    parents: ['mace', 'chgnet'],
    formulation: '\\mathcal{L}_{\\mathrm{pre}} = \\|\\hat{\\boldsymbol{\\epsilon}}_\\theta(\\mathbf{R}+\\boldsymbol{\\epsilon}) - \\boldsymbol{\\epsilon}\\|^2 \\;\\longrightarrow\\; \\text{Supervised } (E, -\\nabla E)',
    breakthrough:
      'Trades strict Clebsch-Gordan tensor products for rotation-regularized graph attention, delivering $3\\text{--}6\\times$ faster inference with conservative or direct heads.',
    caveat:
      'Always choose `-conservative` checkpoints for NVE MD, phonons, or tight BFGS relaxations; direct heads are non-conservative.',
    arxivUrl: 'https://arxiv.org/abs/2504.06231',
  },
];

export function ArchitectureFamilyTree() {
  const [selectedId, setSelectedId] = useState<string>('mace');

  const nodeMap = useMemo(
    () => Object.fromEntries(NODES.map((n) => [n.id, n])),
    []
  );

  const selected = nodeMap[selectedId] ?? NODES[0];

  const relatedIds = useMemo(() => {
    const set = new Set<string>([selected.id, ...selected.parents]);
    for (const n of NODES) {
      if (n.parents.includes(selected.id)) {
        set.add(n.id);
      }
    }
    return set;
  }, [selected]);

  const getCoords = (node: LineageNode) => {
    const colX: Record<1 | 2 | 3 | 4, number> = {
      1: 110,
      2: 330,
      3: 550,
      4: 770,
    };
    const rowY = [60, 155, 250];
    return { x: colX[node.era], y: rowY[node.row] ?? 60 };
  };

  return (
    <div className="atlas-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-[#232936]">
        <div>
          <p className="atlas-kicker">Interactive Lineage Map</p>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Evolution of ML Interatomic Potentials (Click any node to inspect)
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          <GitBranch className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          {NODES.length} milestone architectures
        </span>
      </div>

      <div className="overflow-x-auto border-b border-zinc-200 bg-zinc-50/50 p-4 dark:border-[#232936] dark:bg-[#0f131b]">
        <div className="min-w-[740px]">
          <div className="mb-3 grid grid-cols-4 gap-3 text-center">
            {ERAS.map((e) => (
              <div
                key={e.era}
                className="rounded-lg border border-zinc-200/80 bg-white/80 px-2 py-1.5 dark:border-[#232936] dark:bg-[#141820]"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Era {e.era} · {e.years}
                </div>
                <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  {e.title}
                </div>
              </div>
            ))}
          </div>

          <div className="relative h-[300px] w-full">
            <svg
              viewBox="0 0 880 300"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {NODES.flatMap((node) =>
                node.parents.map((pid) => {
                  const parent = nodeMap[pid];
                  if (!parent) return null;
                  const p1 = getCoords(parent);
                  const p2 = getCoords(node);
                  const isActive =
                    node.id === selected.id || parent.id === selected.id;
                  const midX = (p1.x + p2.x) / 2;
                  const d = `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`;
                  return (
                    <path
                      key={`${pid}-${node.id}`}
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={isActive ? 2.4 : 1.3}
                      className={
                        isActive
                          ? 'text-teal-500 dark:text-teal-400'
                          : 'text-zinc-300 dark:text-zinc-700'
                      }
                    />
                  );
                })
              )}
            </svg>

            {NODES.map((node) => {
              const { x, y } = getCoords(node);
              const isSelected = node.id === selected.id;
              const isRelated = relatedIds.has(node.id);
              return (
                <button
                  key={node.id}
                  id={`tree-node-${node.id}`}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  style={{
                    left: `${(x / 880) * 100}%`,
                    top: `${(y / 300) * 100}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-[176px] rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    isSelected
                      ? 'z-20 border-teal-600 bg-teal-50 shadow-sm dark:border-teal-400 dark:bg-teal-950/60'
                      : isRelated
                      ? 'z-10 border-zinc-400 bg-white dark:border-zinc-500 dark:bg-[#18202c]'
                      : 'border-zinc-200 bg-white/95 opacity-80 hover:opacity-100 hover:border-zinc-300 dark:border-[#252d3d] dark:bg-[#141820]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                      {node.year}
                    </span>
                    <span className="truncate font-mono text-[10px] text-amber-700 dark:text-amber-400">
                      {node.bodyOrder.split(' ')[0]}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {node.name}
                  </div>
                  <div className="truncate text-[10.5px] text-zinc-500 dark:text-zinc-400">
                    {node.tag}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Architecture Inspector */}
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-amber-700 dark:text-amber-400">
                {selected.year}
              </span>
              <h4 className="font-serif text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {selected.name}
              </h4>
            </div>
            <p className="mt-1 text-xs text-teal-700 dark:text-teal-400">
              <RichMathText text={selected.symmetry} />
            </p>
          </div>

          <a
            href={selected.arxivUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:border-[#2a3242] dark:bg-[#1a202c] dark:text-zinc-200 dark:hover:bg-[#232b3a]"
          >
            Primary Paper
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-3 rounded-lg border border-zinc-200/80 bg-zinc-50 px-4 py-2 text-xs text-zinc-900 dark:border-[#232936] dark:bg-[#0f131b] dark:text-zinc-100">
          <MathTex tex={selected.formulation} display />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-zinc-200/70 p-3 dark:border-[#232936]">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Receptive Field
            </div>
            <div className="mt-1 text-xs font-medium text-zinc-900 dark:text-zinc-100">
              <RichMathText text={selected.receptiveField} />
            </div>
          </div>
          <div className="rounded-lg border border-zinc-200/70 p-3 dark:border-[#232936]">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Key Breakthrough
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              <RichMathText text={selected.breakthrough} />
            </p>
          </div>
          <div className="rounded-lg border border-zinc-200/70 p-3 dark:border-[#232936]">
            <div className="font-mono text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Graduate Watchout
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              <RichMathText text={selected.caveat} />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
