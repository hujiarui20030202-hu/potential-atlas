# PotentialAtlas — MLIP Graduate Primer & Research Radar

An interactive learning hub and research radar for **Machine Learning Interatomic Potentials (MLIPs)** and machine learning in atomistic simulation, built for graduate students with physics and ML fundamentals entering the field.

**Live Site (GitHub Pages):** https://hujiarui20030202-hu.github.io/potential-atlas/

## What's Inside

- **KaTeX Mathematical Typography** (`src/components/MathTex.tsx`): Consistent LaTeX rendering for energies, conservative gradients ($\mathbf{F} = -\nabla E$), descriptors, units ($\mathrm{meV/atom}$, $\text{\AA}$), and thermal conductivity metrics ($\kappa_{\mathrm{SRME}}$) across all pages, detail explainers, and glossary tooltips.
- **Overview (`#/`)**: Interactive 2D smoothed Lennard-Jones cluster on HTML5 Canvas with draggable atoms, cutoff radius slider ($r_c$), analytical conservative forces ($-\nabla E$), and damped relaxation ($-\eta\nabla E$), plus a Physics ↔ Deep Learning bridge and Latest Updates strip linking directly into full analyses.
- **Interactive Chapter 4 Curriculum (`#/learn` & `#/learn/:module`)**: Concise 6-module graduate syllabus (`4.1` MLIP Pipeline & Locality, `4.2` Chemical Descriptors, `4.3` Regression Models, `4.4` Modern Architectures, `4.5` Datasets & Active Learning, `4.6` Validation & Showcases) with interactive sandboxes:
  - **ACSF & SOAP Descriptor Explorer**: Tune $G^2$/$G^4$ symmetry parameters and inspect multi-species $N_{\mathrm{SOAP}}$ feature scaling.
  - **NN Overfitting vs. Sparse GPR Lab**: Compare energy-only overfitting against force supervision and Gaussian Process uncertainty bands ($\sigma_n$).
  - **Receptive Field, $O(3)$ Equivariance & Architecture Tree**: Explore multi-hop message passing vs. strictly local Allegro, rotate geometries interactively, and trace model lineage.
  - **Query-by-Committee Active Learning Loop**: Step through closed-loop ensemble uncertainty ($\arg\max \sigma$) and watch global test RMSE drop per DFT query.
- **Methodology Playbook & Deep-Dive Explainers (`#/methods` & `#/methods/:id`)**: 25 vetted MLIP strategies across 5 pillars (Dataset Curation, Descriptors/Priors/Architectures, Training & Post-Training Adaptation, Active Learning & UQ, and Evaluation & Benchmarking) with an interactive **Symptom-to-Strategy** triage bar. Every strategy card opens a full `#/methods/:id` deep-dive page with TL;DR takeaways, Physics ↔ ML intuition, KaTeX derivations + symbol tables, Use vs. Avoid checklists, practitioner recipes & code blocks, evidence tables, bidirectional Knowledge Graph links (*Connected Concepts* + computed *Referenced By* back-links), and one-click BibTeX citations.
- **Datasets, Periodic-Table Coverage & Benchmarks (`#/datasets` & `#/datasets/:id`)**: Explorer covering 12 core atomistic training/evaluation corpora, an interactive **118-element Periodic-Table Coverage Heatmap** that filters matching datasets, a **Matbench Discovery & $\kappa_{\mathrm{SRME}}$ Benchmark Snapshot** with metric tabs, and an interactive **2007–2026 MLIP History Timeline**.
- **Model Explorer, Selector & Side-by-Side Comparison (`#/models` & `#/models/:id`)**: 4-step *"Which MLIP Should I Use?"* wizard generating runnable Python `ASE` starter scripts, Throughput vs. Accuracy Pareto SVG chart, filterable 8-model catalog, and an interactive **2–3 Model Side-by-Side Comparison Matrix** with presets (`Multi-GPU LAMMPS`, `Crystal + Molecule`, `Apache/MIT Permissive`).
- **Research Radar & Full Analyses (`#/news` & `#/news/:id`)**: Filterable feed of major MLIP foundation models, datasets (OMat24, OMol25), benchmarks (Matbench Discovery / $\kappa_{\mathrm{SRME}}$), and tooling (TorchSim, SevenNet), each linking to a full deep-dive explainer with KaTeX equations, cross-links, and BibTeX.
- **Community Events Hub (`#/events`)**: Conferences, workshops, and summer schools across the MLIP community with region/type/topic filters, dynamic submission deadline badges, `Upcoming & Series` / `2027 Month Grid` / `Past Archive & Open Labs` views, and `.ics` calendar export.

## Updating Content Without Touching UI Code

All site content lives in structured JSON files under [`/data/`](./data/):

- [`data/methods.json`](./data/methods.json) & [`data/methodDetails.json`](./data/methodDetails.json) — 25 improvement strategies, symptom triage mappings, KaTeX derivations, practical recipes, cross-links, and BibTeX references.
- [`data/news.json`](./data/news.json) & [`data/newsDetails.json`](./data/newsDetails.json) — Research Radar milestones and full deep-dive analyses.
- [`data/datasets.json`](./data/datasets.json) — 12 atomistic corpora with exact supported atomic numbers (`atomicNumbers`) driving the 118-element Periodic-Table Heatmap.
- [`data/benchmarks.json`](./data/benchmarks.json) & [`data/timeline.json`](./data/timeline.json) — Verified Matbench Discovery / $\kappa_{\mathrm{SRME}}$ snapshot entries and 2007–2026 milestone records.
- [`data/events.json`](./data/events.json) — Upcoming, recurring series, and archived conferences/workshops with `.ics` export metadata.
- [`data/models.json`](./data/models.json) — Foundation model specifications, licenses, and Python `ASE` starter snippets.
- [`data/glossary.json`](./data/glossary.json) — Domain definitions and graduate notes used by inline `<GlossaryTerm />` tooltips and the Glossary modal.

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
