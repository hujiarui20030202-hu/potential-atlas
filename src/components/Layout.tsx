import {
  Atom,
  BookOpen,
  Calendar,
  Compass,
  Database,
  FlaskConical,
  History,
  Menu,
  Moon,
  Newspaper,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { GLOSSARY_ENTRIES } from '../data';
import type { AppBaseRoute, AppRoute } from '../hooks/useAppRouter';
import type { ThemeMode } from '../hooks/useTheme';
import { MathTex, RichMathText } from './MathTex';

interface LayoutProps {
  route: AppBaseRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { route: AppBaseRoute; label: string; icon: typeof Atom }[] = [
  { route: '/', label: 'Overview', icon: Compass },
  { route: '/learn', label: 'Learn', icon: BookOpen },
  { route: '/methods', label: 'Methods', icon: FlaskConical },
  { route: '/datasets', label: 'Datasets', icon: Database },
  { route: '/models', label: 'Models', icon: SlidersHorizontal },
  { route: '/history', label: 'History', icon: History },
  { route: '/news', label: 'Radar', icon: Newspaper },
  { route: '/events', label: 'Events', icon: Calendar },
];

export function Layout({
  route,
  onNavigate,
  theme,
  onToggleTheme,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filteredGlossary = GLOSSARY_ENTRIES.filter((g) => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      g.term.toLowerCase().includes(q) ||
      g.shortDef.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q)
    );
  });

  const handleNavClick = (target: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-paper/90 backdrop-blur-md dark:border-[#232936] dark:bg-graphite/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
            className="flex shrink-0 items-center gap-2.5 text-zinc-900 dark:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-300 bg-white dark:border-[#2a3242] dark:bg-[#141820]">
              <Atom className="h-4.5 w-4.5 text-teal-600 dark:text-teal-400" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-serif text-[17px] font-semibold tracking-tight">
                PotentialAtlas
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
                MLIP Primer &amp; Radar
              </span>
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              const Icon = item.icon;
              return (
                <a
                  key={item.route}
                  href={`#${item.route}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.route);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs xl:px-2.5 xl:text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#191f2a] dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="hidden xl:block h-3.5 w-3.5" />
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-[#262e3e] dark:bg-[#141820] dark:text-zinc-300 dark:hover:border-[#343f54]"
            >
              <span>Glossary</span>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-[#0d1017] dark:text-zinc-400">
                {GLOSSARY_ENTRIES.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-[#262e3e] dark:bg-[#141820] dark:text-zinc-200 dark:hover:border-[#343f54]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-zinc-700" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 lg:hidden dark:border-[#262e3e] dark:bg-[#141820] dark:text-zinc-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-paper px-4 py-3 lg:hidden dark:border-[#232936] dark:bg-graphite">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = route === item.route;
                const Icon = item.icon;
                return (
                  <a
                    key={item.route}
                    href={`#${item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.route);
                    }}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-[#141820]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </a>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setGlossaryOpen(true);
                }}
                className="mt-1 flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 dark:border-[#262e3e] dark:bg-[#141820] dark:text-zinc-200"
              >
                <span>Open Glossary Reference</span>
                <span className="font-mono text-xs text-zinc-500">
                  {GLOSSARY_ENTRIES.length} terms
                </span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 min-w-0">{children}</main>

      <footer className="mt-16 border-t border-zinc-200/80 bg-white/60 dark:border-[#232936] dark:bg-[#0f1218]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-zinc-400">
          <div>
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              PotentialAtlas
            </span>{' '}
            — Built for physics &amp; ML graduate students entering atomistic simulation.
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono">
            <span>
              Energy: <span className="text-amber-600 dark:text-amber-400">Amber</span>
            </span>
            <span>
              Forces: <span className="text-teal-600 dark:text-teal-400">Teal</span>
            </span>
            <span className="min-w-0 break-words">
              Data: /data/{'{models, methods, datasets, timeline, futureHorizons, news, events, glossary}'}.json
            </span>
          </div>
        </div>
      </footer>

      {glossaryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Graduate MLIP Glossary"
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-[#2a3242] dark:bg-[#141820]">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-[#232936]">
              <div>
                <p className="atlas-kicker">Reference Dictionary</p>
                <h2 className="font-serif text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  MLIP Graduate Glossary
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGlossaryOpen(false)}
                aria-label="Close glossary"
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-[#1d2330] dark:hover:text-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-zinc-200 px-5 py-3 dark:border-[#232936]">
              <input
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Filter terms (e.g., softening, equivariance, OMat24)..."
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-500 focus:outline-none dark:border-[#2b3344] dark:bg-[#0e1218] dark:text-zinc-100"
              />
            </div>
            <div className="overflow-y-auto p-5 space-y-3">
              {filteredGlossary.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-[#242b3a] dark:bg-[#0f131b]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                        {item.term}
                      </h3>
                      {item.symbol && (
                        <span className="rounded bg-white px-2 py-0.5 text-xs text-amber-700 border border-zinc-200 dark:border-[#2b3344] dark:bg-[#161b24] dark:text-amber-400">
                          <MathTex tex={item.symbol} />
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <RichMathText text={item.shortDef} />
                  </p>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    <strong className="font-medium text-teal-700 dark:text-teal-400">
                      Graduate Note:{' '}
                    </strong>
                    <RichMathText text={item.gradNote} />
                  </p>
                </div>
              ))}
              {filteredGlossary.length === 0 && (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No glossary terms match "{glossaryQuery}".
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
