import { useEffect } from 'react';
import { X } from 'lucide-react';

export function ConfirmRemoveTrackModal({
  path,
  title,
  description,
  confirmLabel = 'Remove Track',
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!path) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [path, onCancel]);

  if (!path) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="remove-track-title"
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="remove-track-title"
              className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]"
            >
              {title || `Remove ${path.name}?`}
            </h2>
            <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-relaxed">
              {description ||
                'Are you sure you want to stop tracking this career path? Your mastered topics and quiz progress will still be saved.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#BE123C] hover:bg-rose-700 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
