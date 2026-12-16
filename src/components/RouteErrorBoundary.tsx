import { AlertTriangle, Home, RotateCw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { AppRoute } from '../hooks/useAppRouter';

interface RouteErrorBoundaryProps {
  onNavigate: (route: AppRoute) => void;
  children: ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): RouteErrorBoundaryState {
    const msg =
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred while rendering this page.';
    return { hasError: true, errorMessage: msg };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('PotentialAtlas route render error:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="atlas-card space-y-4 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider">
              Page Load Recovery
            </span>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            This view could not finish loading
          </h1>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            This usually happens when a newer version of PotentialAtlas was just
            deployed while an older browser tab was still open. Reloading fetches
            the latest assets cleanly.
          </p>
          {this.state.errorMessage && (
            <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] text-zinc-600 dark:border-[#232936] dark:bg-[#0e1219] dark:text-zinc-400">
              {this.state.errorMessage}
            </pre>
          )}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="atlas-btn-primary text-xs"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Reload Latest Version
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                this.props.onNavigate('/');
              }}
              className="atlas-btn-secondary text-xs"
            >
              <Home className="h-3.5 w-3.5" />
              Return to Overview
            </button>
          </div>
        </div>
      </div>
    );
  }
}
