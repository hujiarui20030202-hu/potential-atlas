# PotentialAtlas — MLIP Graduate Primer & Research Radar

An interactive learning hub and research radar for **Machine Learning Interatomic Potentials (MLIPs)** and machine learning in atomistic simulation, built for graduate students with physics and ML fundamentals entering the field.

**Live Site (GitHub Pages):** https://hujiarui20030202-hu.github.io/potential-atlas/

## What's Inside

- **KaTeX Mathematical Typography** (`src/components/MathTex.tsx`): Consistent LaTeX rendering for energies, conservative gradients ($\mathbf{F} = -\nabla E$), descriptors, units ($\mathrm{meV/atom}$, $\text{\AA}$), and thermal conductivity metrics ($\kappa_{\mathrm{SRME}}$) across all pages, detail explainers, and glossary tooltips.
- **Overview (`#/`)**: Interactive 2D smoothed Lennard-Jones cluster on HTML5 Canvas with draggable atoms, cutoff radius slider ($r_c$), analytical conservative forces ($-\nabla E$), and damped relaxation ($-\eta\nabla E$), plus a Physics ↔ Deep Learning bridge and Latest Updates strip linking directly into full analyses.
- **Interactive Graduate Curriculum (`#/learn` & `#/learn/:module`)**: Six self-contained visual modules (`01` Foundations & End-to-End Pipeline, `02` Symmetries & Descriptors, `03` Regression & Conservative Forces, `04` ACE, GNNs & Physics Priors, `05` Sampling & Active Learning, `06` Validation & Showcases), complete with an interactive 6-stage **MLIP Lifecycle Pipeline**, per-module visual schematics, interactive parameter sandboxes (**ACSF & SOAP Explorer**, **NN vs. Sparse GPR**, **Receptive Field & $O(3)$ Rotation**, **QbC Active Learning**), and a Graduate Concept Check:
- **Methodology Playbook & Deep-Dive Explainers (`#/methods` & `#/methods/:id`)**: 25 vetted MLIP strategies across 5 pillars (Dataset Curation, Descriptors/Priors/Architectures, Training & Post-Training Adaptation, Active Learning & UQ, and Evaluation & Benchmarking) with an interactive **Symptom-to-Strategy** triage bar. Every strategy card opens a full `#/methods/:id` deep-dive page with TL;DR takeaways, Physics ↔ ML intuition, KaTeX derivations + symbol tables, Use vs. Avoid checklists, practitioner recipes & code blocks, evidence tables, bidirectional Knowledge Graph links (*Connected Concepts* + computed *Referenced By* back-links), and one-click BibTeX citations.
- **Datasets, Periodic-Table Coverage & Benchmarks (`#/datasets` & `#/datasets/:id`)**: Explorer covering 12 core atomistic training/evaluation corpora, an interactive **118-element Periodic-Table Coverage Heatmap** that filters matching datasets, and a **Matbench Discovery & $\kappa_{\mathrm{SRME}}$ Benchmark Snapshot** with metric tabs.
- **Model Explorer, Selector & Side-by-Side Comparison (`#/models` & `#/models/:id`)**: 4-step *"Which MLIP Should I Use?"* wizard generating runnable Python `ASE` starter scripts, Throughput vs. Accuracy Pareto SVG chart, filterable 8-model catalog, and an interactive **2–3 Model Side-by-Side Comparison Matrix** with presets (`Multi-GPU LAMMPS`, `Crystal + Molecule`, `Apache/MIT Permissive`).
- **MLIP Evolution & Future Horizons (`#/history`)**: Dedicated chronological page pairing an interactive **2007–2026 Breakthrough Timeline Rail** (clicking milestone dots previews paradigm shifts & jumps straight to Method Explainers), a synchronized chronological log, and **6 Future Visions & Open Challenges (`2026–2030+`)** with frontier literature links.
- **Research Radar & Full Analyses (`#/news` & `#/news/:id`)**: Filterable feed of major MLIP foundation models, datasets (OMat24, OMol25), benchmarks (Matbench Discovery / $\kappa_{\mathrm{SRME}}$), and tooling (TorchSim, SevenNet), each linking to a full deep-dive explainer with KaTeX equations, cross-links, and BibTeX.
- **Community Events Hub (`#/events`)**: Conferences, workshops, and summer schools across the MLIP community with region/type/topic filters, dynamic submission deadline badges, `Upcoming & Series` / `2027 Month Grid` / `Past Archive & Open Labs` views, and `.ics` calendar export.

## Updating Content Without Touching UI Code

All site content lives in structured JSON files under [`/data/`](./data/):

- [`data/methods.json`](./data/methods.json) & [`data/methodDetails.json`](./data/methodDetails.json) — 25 improvement strategies, symptom triage mappings, KaTeX derivations, practical recipes, cross-links, and BibTeX references.
- [`data/news.json`](./data/news.json) & [`data/newsDetails.json`](./data/newsDetails.json) — Research Radar milestones and full deep-dive analyses.
- [`data/datasets.json`](./data/datasets.json) & [`data/benchmarks.json`](./data/benchmarks.json) — 12 atomistic corpora with exact supported atomic numbers (`atomicNumbers`) and Matbench Discovery / $\kappa_{\mathrm{SRME}}$ snapshot entries.
- [`data/timeline.json`](./data/timeline.json) & [`data/futureHorizons.json`](./data/futureHorizons.json) — 2007–2026 breakthrough milestones and 2026–2030+ frontier directions & open challenges.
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
