import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

interface GuidelineErrorBoundaryProps {
  routeKey: string;
  onGoHome: () => void;
  children: ReactNode;
}

interface GuidelineErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class GuidelineErrorBoundary extends Component<
  GuidelineErrorBoundaryProps,
  GuidelineErrorBoundaryState
> {
  state: GuidelineErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): GuidelineErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidUpdate(prevProps: GuidelineErrorBoundaryProps) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured cleanly by per-route fallback UI without crashing the shell.
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section
        role="alert"
        className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/70 rounded-md overflow-hidden"
      >
        <div className="px-5 py-4 bg-red-50/70 dark:bg-red-950/30 border-b border-red-200 dark:border-red-900/60 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
          <h2 className="text-sm font-bold text-red-900 dark:text-red-200">
            Unable to display this reference section
          </h2>
        </div>
        <div className="p-5 space-y-4 text-xs text-slate-600 dark:text-slate-300">
          <p>
            Navigation, search, and all other guidelines remain available. You can retry loading this page or return to the hub.
          </p>
          {this.state.message && (
            <div className="font-mono text-[11px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xs px-3 py-2 text-slate-700 dark:text-slate-200">
              {this.state.message}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-ink-900 hover:bg-ink-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry Page
            </button>
            <button
              type="button"
              onClick={this.props.onGoHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold transition cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              Return to Hub
            </button>
          </div>
        </div>
      </section>
    );
  }
}
