import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0B0F0D] text-[#ECF2EE] p-6">
          <div className="max-w-lg w-full rounded-2xl border border-emerald-900/50 bg-[#131A17] p-8 space-y-4">
            <h2 className="text-2xl font-semibold text-white">Something interrupted your session</h2>
            <p className="text-sm text-emerald-100/70 leading-relaxed">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-lg bg-[#2D6A4F] hover:bg-[#388160] text-white text-sm font-medium transition-colors"
            >
              Reload Platform
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
