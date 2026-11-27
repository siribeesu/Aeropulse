import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  private handleReload = () => {
    const errorMsg = this.state.error?.message || '';
    if (/dynamically imported module|failed to fetch|chunk|loading.*chunk/i.test(errorMsg)) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      const isChunkError = /dynamically imported module|failed to fetch|chunk/i.test(this.state.error?.message || '');

      return (
        <div className="p-8 rounded-3xl bg-rose-50 border border-rose-200 text-center space-y-4 max-w-lg mx-auto my-8 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {isChunkError ? "New Version Available" : (this.props.fallbackTitle || "Something went wrong in this section")}
            </h3>
            <p className="text-xs text-rose-800 mt-1">
              {isChunkError 
                ? "A fresh deployment of AeroPulse was detected. Refreshing updates your browser with the latest features."
                : (this.state.error?.message || "An unexpected rendering error occurred. You can reload this view safely.")}
            </p>
          </div>
          <div className="flex justify-center gap-2">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-xs transition inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
