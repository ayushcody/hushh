import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Call optional error handler
    this.props.onError?.(error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="max-w-md w-full">
            <div className="bg-surface/50 backdrop-blur-xl border border-border rounded-2xl p-8 text-center">
              {/* Icon */}
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>

              {/* Title */}
              <h1 className="text-2xl font-bold text-text-primary mb-3">
                Oops! Something went wrong
              </h1>

              {/* Description */}
              <p className="text-text-secondary mb-6">
                We encountered an unexpected error. Don't worry, your data is safe.
              </p>

              {/* Error details (in development mode) */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mb-6 text-left">
                  <summary className="cursor-pointer text-sm text-text-secondary hover:text-text-primary mb-2">
                    Error Details
                  </summary>
                  <div className="bg-black/20 rounded-lg p-4 text-xs font-mono text-red-400 overflow-auto max-h-40">
                    <div className="mb-2 font-bold">{this.state.error.toString()}</div>
                    {this.state.errorInfo?.componentStack && (
                      <pre className="whitespace-pre-wrap opacity-80">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    )}
                  </div>
                </details>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={this.handleReset}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[var(--color-interactive)] text-white rounded-lg font-medium hover:opacity-90 transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </button>
                <Link
                  to="/"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-surface border border-border text-text-primary rounded-lg font-medium hover:bg-surface/80 transition"
                >
                  <Home className="w-4 h-4" />
                  Go Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Functional error fallback component for specific use cases
export function ErrorFallback({
  error,
  resetError,
  message = 'Something went wrong',
}: {
  error?: Error;
  resetError?: () => void;
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
        <AlertTriangle className="w-6 h-6 text-red-500" />
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-2">{message}</h3>
      {error && (
        <p className="text-sm text-text-secondary mb-4">{error.message}</p>
      )}
      {resetError && (
        <button
          onClick={resetError}
          className="px-4 py-2 bg-[var(--color-interactive)] text-white rounded-lg text-sm font-medium hover:opacity-90 transition"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
