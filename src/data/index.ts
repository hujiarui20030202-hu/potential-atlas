import glossaryJson from '../../data/glossary.json';
import methodsJson from '../../data/methods.json';
import modelsJson from '../../data/models.json';
import newsJson from '../../data/news.json';
import type {
  GlossaryEntry,
  MethodStrategy,
  ModelSpec,
  NewsItem,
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
