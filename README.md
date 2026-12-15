# PotentialAtlas — MLIP Graduate Primer & Research Radar

An interactive learning hub and research radar for **Machine Learning Interatomic Potentials (MLIPs)** and machine learning in atomistic simulation, built for graduate students with physics and ML fundamentals entering the field.

**Live Site (GitHub Pages):** https://hujiarui20030202-hu.github.io/potential-atlas/

## What's Inside

- **Overview (`/`)**: Interactive 2D smoothed Lennard-Jones cluster on HTML5 Canvas with draggable atoms, cutoff radius slider (`r_c`), analytical conservative forces (`F = -∇E`), and damped relaxation (`-η∇E`), plus a Physics ↔ Deep Learning bridge and Latest Updates strip.
- **Interactive Learning Hub (`#/learn`)**: 3-track curriculum with inline hover/click glossary tooltips, a 69-atom 2D crystal lattice receptive-field sandbox (comparing multi-hop GNNs vs. strictly local Allegro), an $O(3)$-equivariance rotation lab, a clickable 10-node MLIP Architecture Family Tree, and a graduate self-check quiz.
- **Research Radar (`#/news`)**: Searchable, filterable feed of major MLIP foundation models, datasets (OMat24, OMol25), benchmarks (Matbench Discovery / $\kappa_{\text{SRME}}$), and tooling (TorchSim, SevenNet).
- **Model Explorer & Selector (`#/models`)**: 4-step *"Which MLIP Should I Use?"* wizard generating runnable Python `ASE` starter scripts, a Throughput vs. Accuracy Pareto SVG chart, and a filterable 8-model comparison table.

## Updating Content Without Touching UI Code

All site content lives in structured JSON files under [`/data/`](./data/):

- [`data/news.json`](./data/news.json) — Add new papers, dataset releases, or tooling updates.
- [`data/models.json`](./data/models.json) — Add or update MLIP specifications, licenses, and Python `ASE` starter snippets.
- [`data/glossary.json`](./data/glossary.json) — Add domain definitions and graduate notes used by inline `<GlossaryTerm />` tooltips.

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
