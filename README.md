# PotentialAtlas — MLIP Graduate Primer & Research Radar

An interactive learning hub and research radar for **Machine Learning Interatomic Potentials (MLIPs)** and machine learning in atomistic simulation, built for graduate students with physics and ML fundamentals entering the field.

**Live Site (GitHub Pages):** https://hujiarui20030202-hu.github.io/potential-atlas/

## What's Inside

- **KaTeX Mathematical Typography** (`src/components/MathTex.tsx`): Consistent LaTeX rendering for energies, conservative gradients ($\mathbf{F} = -\nabla E$), descriptors, units ($\mathrm{meV/atom}$, $\text{\AA}$), and thermal conductivity metrics ($\kappa_{\mathrm{SRME}}$) across all pages and glossary modals.
- **Overview (`#/`)**: Interactive 2D smoothed Lennard-Jones cluster on HTML5 Canvas with draggable atoms, cutoff radius slider ($r_c$), analytical conservative forces ($-\nabla E$), and damped relaxation ($-\eta\nabla E$), plus a Physics ↔ Deep Learning bridge and Latest Updates strip.
- **Interactive Chapter 4 Curriculum (`#/learn`)**: Concise 6-module graduate syllabus (`4.1` MLIP Pipeline & Locality, `4.2` Chemical Descriptors, `4.3` Regression Models, `4.4` Modern Architectures, `4.5` Datasets & Active Learning, `4.6` Validation & `4.7` Showcases) with interactive sandboxes:
  - **ACSF & SOAP Descriptor Explorer**: Tune $G^2$/$G^4$ symmetry parameters and inspect multi-species $N_{\mathrm{SOAP}}$ feature scaling.
  - **NN Overfitting vs. Sparse GPR Lab**: Compare energy-only overfitting against force supervision and Gaussian Process uncertainty bands ($\sigma_n$).
  - **Receptive Field, $O(3)$ Equivariance & Architecture Tree**: Explore multi-hop message passing vs. strictly local Allegro, rotate geometries interactively, and trace model lineage.
  - **Query-by-Committee Active Learning Loop**: Step through closed-loop ensemble uncertainty ($\arg\max \sigma$) and watch global test RMSE drop per DFT query.
- **Methodology & Improvement Playbook (`#/methods`)**: 25 vetted MLIP strategies across 5 pillars (Dataset Curation, Descriptors/Priors/Architectures, Training & Post-Training Adaptation, Active Learning & UQ, and Evaluation & Benchmarking), complete with an interactive **Symptom-to-Strategy** diagnostic triage bar, KaTeX formulations, trade-offs, and verified arXiv/DOI literature links.
- **Research Radar (`#/news`)**: Searchable, filterable feed of major MLIP foundation models, datasets (OMat24, OMol25), benchmarks (Matbench Discovery / $\kappa_{\mathrm{SRME}}$), and tooling (TorchSim, SevenNet).
- **Model Explorer & Selector (`#/models`)**: 4-step *"Which MLIP Should I Use?"* wizard generating runnable Python `ASE` starter scripts, a Throughput vs. Accuracy Pareto SVG chart, and a filterable 8-model comparison table.

## Updating Content Without Touching UI Code

All site content lives in structured JSON files under [`/data/`](./data/):

- [`data/methods.json`](./data/methods.json) — Add or refine MLIP improvement strategies, symptom triage mappings, KaTeX equations, and verified papers.
- [`data/news.json`](./data/news.json) — Add new papers, dataset releases, or tooling updates.
- [`data/models.json`](./data/models.json) — Add or update MLIP specifications, licenses, and Python `ASE` starter snippets.
- [`data/glossary.json`](./data/glossary.json) — Add domain definitions and graduate notes used by inline `<GlossaryTerm />` tooltips and the Glossary modal.

Any commit to `main` automatically rebuilds and redeploys GitHub Pages via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
