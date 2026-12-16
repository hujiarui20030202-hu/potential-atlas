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

export type MethodPillar =
  | 'Dataset Collection & Curation'
  | 'Descriptors, Priors & Architectures'
  | 'Training, Pre-Training & Post-Training'
  | 'Active Learning & Uncertainty'
  | 'Evaluation & Benchmarking';

export type DiagnosticSymptom =
  | 'md-blowup'
  | 'poor-phonons'
  | 'missing-long-range'
  | 'forgetting-drift'
  | 'slow-inference'
  | 'data-redundancy';

export interface PaperRef {
  label: string;
  url: string;
}

export interface MethodStrategy {
  id: string;
  title: string;
  pillar: MethodPillar;
  subtopic: string;
  symptoms: DiagnosticSymptom[];
  problem: string;
  mechanism: string;
  formula?: string;
  whenToUse: string;
  tradeoff: string;
  papers: PaperRef[];
}

export type LearnModuleCode = '01' | '02' | '03' | '04' | '05' | '06';

export interface KeyEquationSpec {
  label: string;
  tex: string;
  symbols: { symbol: string; meaning: string }[];
}

export interface PracticalRecipeSpec {
  summary: string;
  hyperparameters: string[];
  codeSnippet?: {
    filename: string;
    pipInstall?: string;
    code: string;
  };
}

export interface EvidenceRow {
  systemOrTask: string;
  metric: string;
  result: string;
  source: string;
}

export interface AnnotatedReference {
  title: string;
  authorsYear: string;
  tag: 'Seminal' | 'Key Follow-up' | 'Review' | 'Code';
  url: string;
  readFor: string;
  bibtex: string;
}

export interface DetailConnections {
  glossaryIds: string[];
  learnModules: LearnModuleCode[];
  relatedMethodIds: string[];
  relatedNewsIds: string[];
  relatedModelIds: string[];
  relatedDatasetIds: string[];
}

export interface DetailExplainer {
  id: string;
  tldr: string;
  whyItMatters: string;
  intuition: string;
  howItWorksSteps: string[];
  keyEquations: KeyEquationSpec[];
  whenToUse: string[];
  whenNotToUse: string[];
  practicalRecipe: PracticalRecipeSpec;
  evidence: EvidenceRow[];
  limitations: string[];
  connections: DetailConnections;
  annotatedReading: AnnotatedReference[];
}

export type DatasetDomain =
  | 'Materials'
  | 'Molecules & Bio'
  | 'Catalysis & Interfaces'
  | 'Reactive';

export interface DatasetSpec {
  id: string;
  name: string;
  shortName: string;
  year: number;
  organization: string;
  domain: DatasetDomain;
  structureCount: string;
  frameCountNumeric: number;
  levelOfTheory: string;
  targets: string[];
  elementCount: number;
  atomicNumbers: number[];
  samplingStrategy: string;
  license: string;
  typicalUse: string;
  watchouts: string;
  paperUrl: string;
  downloadUrl: string;
  relatedMethodIds: string[];
  relatedModelIds: string[];
}

export interface BenchmarkEntry {
  modelId?: string;
  modelName: string;
  architecture: string;
  trainingSet: string;
  compliantMPtrjOnly: boolean;
  conservative: boolean;
  f1: number;
  daf: number;
  kappaSrme: number;
  hullMaeMeV?: number;
  rmsd?: number;
  arenaStabilityNote: string;
  sourceUrl: string;
}

export interface BenchmarkSnapshotData {
  snapshotDate: string;
  summaryNote: string;
  sources: PaperRef[];
  entries: BenchmarkEntry[];
}

export type TimelineTrack =
  | 'Descriptors & Architectures'
  | 'Datasets & Benchmarks'
  | 'Long-Range & Active Learning';

export interface TimelineMilestone {
  id: string;
  year: number;
  title: string;
  track: TimelineTrack;
  paradigmShift: string;
  equation?: string;
  paperLabel: string;
  paperUrl: string;
  links: {
    methodId?: string;
    newsId?: string;
    datasetId?: string;
    modelId?: string;
    learnModule?: LearnModuleCode;
  };
}

export type EventType =
  | 'Conference'
  | 'Workshop'
  | 'Summer/Winter School'
  | 'Seminar / Webinar';

export type EventRegion =
  | 'Americas'
  | 'Europe'
  | 'Asia-Pacific'
  | 'Online / Hybrid';

export type EventTopic =
  | 'Materials'
  | 'Molecules & Bio'
  | 'Methods & Theory'
  | 'Software & Hands-on';

export interface EventDeadline {
  kind:
    | 'Abstract'
    | 'Application'
    | 'Registration'
    | 'Travel Grant'
    | 'Submission Opens';
  date?: string;
  label: string;
}

export interface ArchiveResourceLink {
  label: string;
  kind:
    | 'Video / Lectures'
    | 'Hands-on Notebooks'
    | 'Accepted Papers'
    | 'Slides & Program';
  url: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  organizer: string;
  type: EventType;
  region: EventRegion;
  format: 'In-Person' | 'Hybrid' | 'Online';
  location: string;
  startDate?: string;
  endDate?: string;
  datesTBA?: boolean;
  dateDisplay: string;
  status: 'upcoming' | 'ongoing-series' | 'archive';
  topics: EventTopic[];
  summary: string;
  relevanceToMlip: string;
  deadlines: EventDeadline[];
  url: string;
  archiveResources?: ArchiveResourceLink[];
  lastVerified: string;
}

export type FutureHorizonCategory =
  | 'Quantum & Electronic'
  | 'Electrochemistry & Long-Range'
  | 'Scale & Sampling'
  | 'Reliability & UQ';

export interface FutureHorizon {
  id: string;
  horizonTag: 'Near-Term (2026–2028)' | 'Mid-Term (2027–2030)' | 'Grand Challenge';
  category: FutureHorizonCategory;
  title: string;
  envision: string;
  coreChallenge: string;
  promisingRoutes: string[];
  equation?: string;
  relatedMethodIds: string[];
  articles: PaperRef[];
}
