import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="card max-w-sm w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <AlertTriangle size={22} className="text-red-500" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Something went wrong</h2>
            <p className="text-sm text-gray-500 mt-1">
              An unexpected error occurred. Please try refreshing the page.
            </p>
          </div>
          {import.meta.env.DEV && this.state.error && (
            <pre className="text-xs text-left bg-gray-100 rounded-lg p-3 overflow-auto max-h-32 text-red-600">
              {this.state.error.toString()}
            </pre>
          )}
          <button onClick={this.handleReset} className="btn-primary w-full">
            <RefreshCw size={14} /> Refresh Page
          </button>
        </div>
      </div>
    );
  }
}
