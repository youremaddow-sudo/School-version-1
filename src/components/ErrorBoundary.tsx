import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] p-8 text-[#142220]">
          <div className="fatuga-card max-w-lg rounded-[20px] p-8 text-center">
            <h1 className="font-serif-display text-3xl font-semibold text-[#064E3B]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4A5C59]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="fatuga-gold-btn mt-6 cursor-pointer rounded-[12px] px-6 py-2.5 text-xs font-semibold"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
