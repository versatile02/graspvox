import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { DB_STORAGE_KEY } from '../../utils/storage.js';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error.',
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetStorage = () => {
    if (window.confirm('Clear corrupted local cache and reload Graspvox defaults?')) {
      localStorage.removeItem(DB_STORAGE_KEY);
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBF9] dark:bg-[#0B0F0D] p-6">
        <div className="max-w-md w-full rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#B45309] dark:text-amber-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h1 className="font-semibold text-base text-[#141A16] dark:text-[#E6ECE8]">
              Something went wrong in Graspvox
            </h1>
          </div>
          <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.65]">
            {this.state.errorMessage}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reload Page</span>
            </button>
            <button
              type="button"
              onClick={this.handleResetStorage}
              className="px-4 py-2.5 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] cursor-pointer"
            >
              Reset Local Cache
            </button>
          </div>
        </div>
      </div>
    );
  }
}
