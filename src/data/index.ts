import benchmarksJson from '../../data/benchmarks.json';
import datasetsJson from '../../data/datasets.json';
import eventsJson from '../../data/events.json';
import futureHorizonsJson from '../../data/futureHorizons.json';
import glossaryJson from '../../data/glossary.json';
import methodsJson from '../../data/methods.json';
import modelsJson from '../../data/models.json';
import newsJson from '../../data/news.json';
import timelineJson from '../../data/timeline.json';
import type {
  BenchmarkSnapshotData,
  CommunityEvent,
  DatasetSpec,
  FutureHorizon,
  GlossaryEntry,
  MethodStrategy,
  ModelSpec,
  NewsItem,
  TimelineMilestone,
} from '../types/content';

export const GLOSSARY_ENTRIES: GlossaryEntry[] = glossaryJson as GlossaryEntry[];

export const GLOSSARY_MAP: Record<string, GlossaryEntry> = Object.fromEntries(
  GLOSSARY_ENTRIES.map((entry) => [entry.id, entry])
);

export const NEWS_ITEMS: NewsItem[] = (newsJson as NewsItem[])
  .slice()
  .sort((a, b) => b.date.localeCompare(a.date));

export const MODEL_SPECS: ModelSpec[] = modelsJson as ModelSpec[];

export const METHOD_STRATEGIES: MethodStrategy[] =
  methodsJson as MethodStrategy[];

export const DATASETS: DatasetSpec[] = datasetsJson as DatasetSpec[];

export const BENCHMARKS: BenchmarkSnapshotData =
  benchmarksJson as BenchmarkSnapshotData;

export const TIMELINE_MILESTONES: TimelineMilestone[] = (
  timelineJson as TimelineMilestone[]
)
  .slice()
  .sort((a, b) => a.year - b.year);

export const COMMUNITY_EVENTS: CommunityEvent[] =
  eventsJson as CommunityEvent[];

export const FUTURE_HORIZONS: FutureHorizon[] =
  futureHorizonsJson as FutureHorizon[];
