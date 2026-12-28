import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF9F5] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#F1ECE3] border border-[#E3DACB] p-8">
            <h1 className="font-display text-2xl text-[#1C1917] mb-3">Something interrupted the gallery</h1>
            <p className="text-sm text-[#57534E] mb-6 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#1C1917] text-[#FBF9F5] text-sm font-medium hover:bg-[#292524] transition-colors cursor-pointer"
            >
              Reload Painting Cave
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
