import { METHOD_STRATEGIES, NEWS_ITEMS } from '../data';
import { METHOD_DETAILS, NEWS_DETAILS } from '../data/details';

export interface IncomingMethodRef {
  id: string;
  title: string;
  pillar: string;
}

export interface IncomingNewsRef {
  id: string;
  title: string;
  date: string;
}

export interface IncomingCrossLinks {
  referencedByMethods: IncomingMethodRef[];
  referencedByNews: IncomingNewsRef[];
}

const METHOD_META_MAP = Object.fromEntries(
  METHOD_STRATEGIES.map((m) => [m.id, m])
);
const NEWS_META_MAP = Object.fromEntries(NEWS_ITEMS.map((n) => [n.id, n]));

export function computeIncomingLinks(
  targetType: 'method' | 'news',
  targetId: string,
  excludeMethodIds: Set<string> = new Set(),
  excludeNewsIds: Set<string> = new Set()
): IncomingCrossLinks {
  const referencedByMethods: IncomingMethodRef[] = [];
  const referencedByNews: IncomingNewsRef[] = [];

  for (const detail of METHOD_DETAILS) {
    if (targetType === 'method' && detail.id === targetId) continue;
    const refsTarget =
      targetType === 'method'
        ? detail.connections.relatedMethodIds.includes(targetId)
        : detail.connections.relatedNewsIds.includes(targetId);
    if (refsTarget && !excludeMethodIds.has(detail.id)) {
      const meta = METHOD_META_MAP[detail.id];
      if (meta) {
        referencedByMethods.push({
          id: meta.id,
          title: meta.title,
          pillar: meta.pillar,
        });
      }
    }
  }

  for (const detail of NEWS_DETAILS) {
    if (targetType === 'news' && detail.id === targetId) continue;
    const refsTarget =
      targetType === 'method'
        ? detail.connections.relatedMethodIds.includes(targetId)
        : detail.connections.relatedNewsIds.includes(targetId);
    if (refsTarget && !excludeNewsIds.has(detail.id)) {
      const meta = NEWS_META_MAP[detail.id];
      if (meta) {
        referencedByNews.push({
          id: meta.id,
          title: meta.title,
          date: meta.date,
        });
      }
    }
  }

  return { referencedByMethods, referencedByNews };
}
