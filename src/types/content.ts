export type GlossaryCategory =
  | 'Physics'
  | 'Geometric ML'
  | 'Datasets & Benchmarks'
  | 'MD & Engineering';

export interface GlossaryEntry {
  id: string;
  term: string;
  symbol?: string;
  category: GlossaryCategory;
  shortDef: string;
  gradNote: string;
}

export type NewsCategory =
  | 'Foundation Models'
  | 'Datasets'
  | 'Benchmarks'
  | 'Tooling';

export type ResearchDomain = 'Materials' | 'Organics' | 'Catalysis';

export interface NewsItem {
  id: string;
  date: string;
  category: NewsCategory;
  domains: ResearchDomain[];
  title: string;
  whyItMatters: string;
  keyMetrics: string[];
  arxivUrl?: string;
  githubUrl?: string;
}

export type WizardDomain =
  | 'materials'
  | 'organics'
  | 'catalysis'
  | 'custom-dft';

export interface ModelSpec {
  id: string;
  name: string;
  year: number;
  organization: string;
  architectureType: string;
  symmetryGroup: string;
  equivariant: boolean;
  conservativeForces: boolean;
  forceMechanism: string;
  receptiveField: string;
  trainingDataset: string;
  elementsSupported: string;
  license: string;
  permissiveCommercial: boolean;
  engineSupport: string;
  relativeSpeedScore: number;
  accuracyStabilityScore: number;
  bestForDomains: WizardDomain[];
  supportsMultiGpuLammps: boolean;
  supportsMagmomCharge: boolean;
  strengths: string;
  watchouts: string;
  arxivUrl: string;
  githubUrl: string;
  pipInstall: string;
  aseSnippet: string;
}
