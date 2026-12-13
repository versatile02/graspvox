import { AlertCircle, X } from 'lucide-react';

export function ToastBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-lg border border-[#BBF7D0] dark:border-[#1E3A2B] bg-white dark:bg-[#131916] px-4 py-3 text-xs font-medium text-[#15803D] dark:text-[#34D399] flex items-center justify-between gap-2.5 shadow-sm">
      <div className="flex items-center gap-2.5 min-w-0">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span className="leading-snug">{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1.5 rounded text-[#526056] hover:text-[#141A16] dark:hover:text-[#E6ECE8] cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
