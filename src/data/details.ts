import methodDetailsJson from '../../data/methodDetails.json';
import newsDetailsJson from '../../data/newsDetails.json';
import type { DetailExplainer } from '../types/content';

export const METHOD_DETAILS = methodDetailsJson as DetailExplainer[];
export const NEWS_DETAILS = newsDetailsJson as DetailExplainer[];

export const METHOD_DETAIL_MAP: Record<string, DetailExplainer> =
  Object.fromEntries(METHOD_DETAILS.map((entry) => [entry.id, entry]));

export const NEWS_DETAIL_MAP: Record<string, DetailExplainer> =
  Object.fromEntries(NEWS_DETAILS.map((entry) => [entry.id, entry]));
