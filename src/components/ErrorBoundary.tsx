import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFBF8] p-6 text-[#18351E]">
          <div className="max-w-lg w-full bg-white border border-[#18351E]/15 rounded-2xl p-8 text-center shadow-sm">
            <h1 className="text-xl font-bold text-[#075B20] mb-3">
              کچھ تکنیکی مسئلہ پیش آیا ہے / Something went wrong
            </h1>
            <p className="text-sm text-[#18351E]/75 mb-6">
              {this.state.message || 'Please reload the page to continue.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#075B20] text-white text-sm font-semibold hover:bg-[#054418] transition-colors cursor-pointer"
            >
              صفحہ دوبارہ لوڈ کریں / Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
