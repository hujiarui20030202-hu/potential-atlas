import {
  Archive,
  ArrowUpRight,
  Calendar,
  CalendarDays,
  CalendarPlus,
  Clock,
  ExternalLink,
  Filter,
  Globe,
  ListFilter,
  MapPin,
  PlusCircle,
  RotateCcw,
  Search,
  Video,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { RichMathText } from '../components/MathTex';
import { COMMUNITY_EVENTS } from '../data';
import type {
  CommunityEvent,
  EventDeadline,
  EventRegion,
  EventTopic,
  EventType,
} from '../types/content';
import { downloadEventIcs } from '../utils/ics';

type ViewMode = 'upcoming' | 'calendar' | 'archive';

const EVENT_TYPES: ('All' | EventType)[] = [
  'All',
  'Conference',
  'Workshop',
  'Summer/Winter School',
  'Seminar / Webinar',
];

const REGIONS: ('All' | EventRegion)[] = [
  'All',
  'Americas',
  'Europe',
  'Asia-Pacific',
  'Online / Hybrid',
];

const TOPICS: ('All' | EventTopic)[] = [
  'All',
  'Materials',
  'Molecules & Bio',
  'Methods & Theory',
  'Software & Hands-on',
];

const MONTHS_2027 = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const ISSUE_TEMPLATE_URL =
  'https://github.com/hujiarui20030202-hu/potential-atlas/issues/new?title=' +
  encodeURIComponent('[Event Suggestion] Name & Dates') +
  '&body=' +
  encodeURIComponent(
    'Event Name:\nOrganizer:\nOfficial URL:\nConfirmed Dates:\nKey Deadlines (Abstract/Registration/Travel Grant):\nLocation / Format (In-Person/Hybrid/Online):'
  );

function daysUntil(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const targetUtc = Date.UTC(y, m - 1, d);
  return Math.round((targetUtc - todayUtc) / 86400000);
}

function deadlineBadge(dl: EventDeadline): {
  text: string;
  classes: string;
  urgent: boolean;
} {
  if (!dl.date) {
    return {
      text: `${dl.kind}: TBA`,
      classes:
        'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-[#2a3242] dark:bg-[#12161f] dark:text-zinc-400',
      urgent: false,
    };
  }
  const diff = daysUntil(dl.date);
  if (diff < 0) {
    return {
      text: `${dl.kind} (${dl.date}): Passed`,
      classes:
        'border-zinc-200/80 bg-zinc-100/70 text-zinc-500 dark:border-[#252c3b] dark:bg-[#11151d] dark:text-zinc-500',
      urgent: false,
    };
  }
  if (diff === 0) {
    return {
      text: `${dl.kind}: Due Today (${dl.date})`,
      classes:
        'border-amber-400/70 bg-amber-100 text-amber-950 dark:border-amber-500/50 dark:bg-amber-500/20 dark:text-amber-200',
      urgent: true,
    };
  }
  if (diff <= 30) {
    return {
      text: `${dl.kind}: Closing in ${diff}d (${dl.date})`,
      classes:
        'border-amber-400/60 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300',
      urgent: true,
    };
  }
  return {
    text: `${dl.kind}: In ${diff}d (${dl.date})`,
    classes:
      'border-teal-300/60 bg-teal-50/70 text-teal-800 dark:border-teal-700/50 dark:bg-teal-950/40 dark:text-teal-300',
    urgent: false,
  };
}

function typeBadgeClasses(type: EventType): string {
  switch (type) {
    case 'Conference':
      return 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-300';
    case 'Workshop':
      return 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300';
    case 'Summer/Winter School':
      return 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300';
    case 'Seminar / Webinar':
      return 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-[#323d52] dark:bg-[#1a2130] dark:text-zinc-300';
  }
}

export function EventsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('upcoming');
  const [selectedType, setSelectedType] = useState<'All' | EventType>('All');
  const [selectedRegion, setSelectedRegion] = useState<'All' | EventRegion>('All');
  const [selectedTopic, setSelectedTopic] = useState<'All' | EventTopic>('All');
  const [query, setQuery] = useState('');
  const [icsFeedbackId, setIcsFeedbackId] = useState<string | null>(null);

  const urgentDeadlinesCount = useMemo(() => {
    let count = 0;
    for (const ev of COMMUNITY_EVENTS) {
      if (ev.status === 'archive') continue;
      for (const dl of ev.deadlines) {
        if (dl.date) {
          const d = daysUntil(dl.date);
          if (d >= 0 && d <= 30) count++;
        }
      }
    }
    return count;
  }, []);

  const upcomingCount = useMemo(
    () => COMMUNITY_EVENTS.filter((e) => e.status === 'upcoming').length,
    []
  );

  const archiveCount = useMemo(
    () => COMMUNITY_EVENTS.filter((e) => e.status === 'archive').length,
    []
  );

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMUNITY_EVENTS.filter((ev) => {
      if (viewMode === 'upcoming' && ev.status === 'archive') return false;
      if (viewMode === 'archive' && ev.status !== 'archive') return false;
      if (viewMode === 'calendar' && ev.status === 'archive') return false;
      if (selectedType !== 'All' && ev.type !== selectedType) return false;
      if (selectedRegion !== 'All' && ev.region !== selectedRegion) return false;
      if (selectedTopic !== 'All' && !ev.topics.includes(selectedTopic)) {
        return false;
      }
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.organizer.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.relevanceToMlip.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (a.startDate && b.startDate) {
        return viewMode === 'archive'
          ? b.startDate.localeCompare(a.startDate)
          : a.startDate.localeCompare(b.startDate);
      }
      if (a.startDate && !b.startDate) return -1;
      if (!a.startDate && b.startDate) return 1;
      return a.title.localeCompare(b.title);
    });
  }, [viewMode, selectedType, selectedRegion, selectedTopic, query]);

  const hasFilters =
    selectedType !== 'All' ||
    selectedRegion !== 'All' ||
    selectedTopic !== 'All' ||
    query !== '';

  const resetFilters = () => {
    setSelectedType('All');
    setSelectedRegion('All');
    setSelectedTopic('All');
    setQuery('');
  };

  const handleDownloadIcs = (ev: CommunityEvent) => {
    if (downloadEventIcs(ev)) {
      setIcsFeedbackId(ev.id);
      setTimeout(() => setIcsFeedbackId((curr) => (curr === ev.id ? null : curr)), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-[#232936]">
        <div className="max-w-3xl">
          <p className="atlas-kicker">Community Calendar · Conferences &amp; Schools</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            MLIP Conferences, Workshops &amp; Schools
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
            Verified upcoming physics, chemistry, materials, and machine-learning venues for
            graduate students entering atomistic simulation—with student deadlines, one-click{' '}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-[#181e29]">
              .ics
            </code>{' '}
            exports, and archived open notebooks.
          </p>
        </div>

        <a
          href={ISSUE_TEMPLATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="atlas-btn-secondary shrink-0 self-start lg:self-auto"
        >
          <PlusCircle className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          Suggest an Event
          <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
        </a>
      </header>

      {/* Top Stats + View Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="events-view-upcoming"
            type="button"
            onClick={() => setViewMode('upcoming')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              viewMode === 'upcoming'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Upcoming &amp; Series ({upcomingCount + 2})
          </button>

          <button
            id="events-view-calendar"
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              viewMode === 'calendar'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            2027 Month Grid
          </button>

          <button
            id="events-view-archive"
            type="button"
            onClick={() => setViewMode('archive')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              viewMode === 'archive'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-300'
            }`}
          >
            <Archive className="h-3.5 w-3.5" />
            Past Archive &amp; Open Labs ({archiveCount})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-50/70 px-2.5 py-1.5 font-mono text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            <Clock className="h-3.5 w-3.5" />
            {urgentDeadlinesCount} Deadline{urgentDeadlinesCount === 1 ? '' : 's'} Within 30d
          </span>
          <span className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-zinc-500 dark:border-[#232936] dark:bg-[#141820] dark:text-zinc-400">
            Dates verified Dec 2026
          </span>
        </div>
      </div>

      {/* Filters Card */}
      <section className="atlas-card p-4 space-y-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="events-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CECAM, APS, MRS, ICLR, Bochum, Simons..."
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none dark:border-[#2a3242] dark:bg-[#0f131b] dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              {filteredEvents.length} event{filteredEvents.length === 1 ? '' : 's'} shown
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#2a3242] dark:text-zinc-300 dark:hover:bg-[#1a202d]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-3 border-t border-zinc-100 pt-3 md:grid-cols-3 dark:border-[#232936]">
          {/* Type Filter */}
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Filter className="h-3 w-3" /> Format / Type
            </div>
            <div className="flex flex-wrap gap-1">
              {EVENT_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedType(t)}
                  className={`rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                    selectedType === t
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#19202c] dark:text-zinc-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Region Filter */}
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Globe className="h-3 w-3" /> Region
            </div>
            <div className="flex flex-wrap gap-1">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRegion(r)}
                  className={`rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                    selectedRegion === r
                      ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#19202c] dark:text-zinc-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Filter */}
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <ListFilter className="h-3 w-3" /> Domain Focus
            </div>
            <div className="flex flex-wrap gap-1">
              {TOPICS.map((top) => (
                <button
                  key={top}
                  type="button"
                  onClick={() => setSelectedTopic(top)}
                  className={`rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                    selectedTopic === top
                      ? 'bg-amber-600 text-white dark:bg-amber-500 dark:text-zinc-950'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-[#19202c] dark:text-zinc-300'
                  }`}
                >
                  {top}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2027 Month Calendar Matrix */}
      {viewMode === 'calendar' && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MONTHS_2027.map((monthName, idx) => {
            const monthNum = String(idx + 1).padStart(2, '0');
            const monthEvents = filteredEvents.filter(
              (ev) => ev.startDate && ev.startDate.startsWith(`2027-${monthNum}`)
            );
            const monthDeadlines = filteredEvents.flatMap((ev) =>
              ev.deadlines
                .filter((dl) => dl.date && dl.date.startsWith(`2027-${monthNum}`))
                .map((dl) => ({ event: ev, dl }))
            );

            return (
              <div key={monthName} className="atlas-card p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2 dark:border-[#232936]">
                  <span className="font-serif text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    {monthName} 2027
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {monthEvents.length} event{monthEvents.length === 1 ? '' : 's'}
                  </span>
                </div>

                {monthEvents.length === 0 && monthDeadlines.length === 0 ? (
                  <p className="py-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
                    No confirmed events in filter
                  </p>
                ) : (
                  <div className="space-y-2">
                    {monthEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-2.5 text-xs dark:border-[#232936] dark:bg-[#0f131b]"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-teal-700 dark:text-teal-400">
                          <span>{ev.dateDisplay}</span>
                          <span>{ev.type}</span>
                        </div>
                        <a
                          href={ev.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 block font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
                        >
                          {ev.title}
                        </a>
                        <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {ev.location}
                        </div>
                      </div>
                    ))}

                    {monthDeadlines.map(({ event: ev, dl }) => (
                      <div
                        key={`${ev.id}-${dl.kind}-${dl.date}`}
                        className="rounded-lg border border-amber-400/40 bg-amber-50/60 px-2.5 py-1.5 text-[11px] text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                      >
                        <strong className="font-mono">{dl.date}</strong> · {dl.kind} for{' '}
                        <span className="font-medium">{ev.title.split('(')[0].trim()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Event Cards Grid (Upcoming / Ongoing & Archive) */}
      {viewMode !== 'calendar' && (
        <>
          {filteredEvents.length > 0 ? (
            <section className="grid gap-5 lg:grid-cols-2">
              {filteredEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="atlas-card flex min-w-0 flex-col justify-between p-5 sm:p-6"
                >
                  <div className="min-w-0 space-y-3">
                    {/* Badges Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${typeBadgeClasses(
                            ev.type
                          )}`}
                        >
                          {ev.type}
                        </span>
                        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[10.5px] text-zinc-600 dark:bg-[#19202c] dark:text-zinc-300">
                          {ev.format}
                        </span>
                        {ev.datesTBA && (
                          <span className="rounded-md border border-amber-300/60 bg-amber-50 px-2 py-0.5 font-mono text-[10.5px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                            Dates TBA
                          </span>
                        )}
                      </div>

                      <span className="font-mono text-xs font-medium text-zinc-700 dark:text-zinc-200">
                        {ev.dateDisplay}
                      </span>
                    </div>

                    {/* Title & Location */}
                    <div>
                      <h2 className="font-serif text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
                        {ev.title}
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                          {ev.location}
                        </span>
                        <span>· {ev.organizer}</span>
                      </div>
                    </div>

                    {/* Deadlines */}
                    {ev.deadlines.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {ev.deadlines.map((dl) => {
                          const badge = deadlineBadge(dl);
                          return (
                            <span
                              key={`${ev.id}-${dl.kind}-${dl.label}`}
                              title={dl.label}
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] ${badge.classes}`}
                            >
                              <Clock className="h-3 w-3" />
                              {badge.text}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Summary & Relevance */}
                    <p className="text-xs sm:text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                      <RichMathText text={ev.summary} />
                    </p>

                    <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/80 p-3 text-xs leading-relaxed dark:border-[#232936] dark:bg-[#0f131b]">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                        Graduate / MLIP Relevance
                      </span>
                      <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                        <RichMathText text={ev.relevanceToMlip} />
                      </p>
                    </div>

                    {/* Archive Materials if present */}
                    {ev.archiveResources && ev.archiveResources.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                          Public Materials &amp; Notebooks
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {ev.archiveResources.map((res) => (
                            <a
                              key={res.url}
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-md border border-teal-300/60 bg-teal-50/70 px-2.5 py-1 text-[11px] font-medium text-teal-900 hover:bg-teal-100 dark:border-teal-700/50 dark:bg-teal-950/40 dark:text-teal-200 dark:hover:bg-teal-950/70"
                            >
                              <Video className="h-3 w-3" />
                              <span>{res.label}</span>
                              <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-[#232936]">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                      >
                        Official Page
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>

                      {ev.startDate && ev.status !== 'archive' && (
                        <button
                          type="button"
                          onClick={() => handleDownloadIcs(ev)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-teal-500/60 hover:text-teal-700 dark:border-[#2a3242] dark:bg-[#141820] dark:text-zinc-200 dark:hover:border-teal-500/50 dark:hover:text-teal-300"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                          {icsFeedbackId === ev.id ? 'Downloaded .ics!' : 'Add to Calendar (.ics)'}
                        </button>
                      )}
                    </div>

                    <span className="font-mono text-[10px] text-zinc-400">
                      Verified {ev.lastVerified}
                    </span>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <div className="atlas-card p-10 text-center space-y-3">
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                No events match your current filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="atlas-btn-secondary"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
