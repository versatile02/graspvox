import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, ChevronDown, X } from 'lucide-react';
import { renderFormattedText } from '../../utils/formatText.jsx';

const PRIORITY_DOT = {
  'Must-Know': 'bg-[#BE123C] dark:bg-rose-400',
  'High-Frequency': 'bg-[#B45309] dark:bg-amber-400',
  'Frequently Asked': 'bg-[#B45309] dark:bg-amber-400',
  'Tricky / Deep-Dive': 'bg-[#526056] dark:bg-[#96A59B]',
  Tricky: 'bg-[#526056] dark:bg-[#96A59B]',
};

export function TopicPicker({ topics, currentIndex, onSelect }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const activeItemRef = useRef(null);

  const current = topics[currentIndex];
  const masteredCount = topics.filter((t) => t.mastered).length;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  useEffect(() => {
    if (open && activeItemRef.current) {
      activeItemRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [open]);

  if (!current) return null;

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0 sm:flex-initial">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`w-full sm:w-auto min-h-[40px] inline-flex items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
          open
            ? 'border-[#15803D] bg-[#ECFDF5]/60 dark:bg-[#112419] text-[#141A16] dark:text-[#E6ECE8]'
            : 'border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] font-mono text-[11px] font-semibold shrink-0">
            {currentIndex + 1}/{topics.length}
          </span>
          <span className="truncate sm:max-w-[260px]">
            {current.title.replace(/[`*]/g, '')}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#526056] dark:text-[#96A59B] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <>
          {/* Mobile backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs sm:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Bottom sheet on mobile, anchored popover on sm+ */}
          <div
            role="listbox"
            aria-label="Select topic"
            className="fixed inset-x-3 bottom-20 max-h-[70vh] sm:absolute sm:right-auto sm:bottom-auto sm:left-1/2 sm:-translate-x-1/2 sm:top-full sm:mt-2 sm:w-[460px] sm:max-w-[calc(100vw-2rem)] sm:max-h-none rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] shadow-xl z-50 flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B] shrink-0">
              <span>Topics ({topics.length})</span>
              <div className="flex items-center gap-3">
                <span className="text-[#15803D] dark:text-[#34D399]">
                  {masteredCount}/{topics.length} Mastered
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close topics menu"
                  className="sm:hidden p-1 rounded text-[#526056] dark:text-[#96A59B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto sm:max-h-80 divide-y divide-[#E4E9E5]/60 dark:divide-[#222C26]/70">
              {topics.map((t, idx) => {
                const isSelected = idx === currentIndex;
                const priority = t.priority || t.tag || 'Must-Know';
                const dotClass = PRIORITY_DOT[priority] || PRIORITY_DOT['Must-Know'];

                return (
                  <button
                    key={t.id}
                    ref={isSelected ? activeItemRef : null}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(idx);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#ECFDF5]/80 dark:bg-[#112419]'
                        : 'hover:bg-[#FAFBF9] dark:hover:bg-[#0B0F0D]'
                    }`}
                  >
                    <div className="pt-0.5 shrink-0">
                      {t.mastered ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
                      ) : (
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-mono font-semibold ${
                            isSelected
                              ? 'bg-[#15803D] text-white'
                              : 'bg-[#F3F6F4] dark:bg-[#1B241F] text-[#526056] dark:text-[#96A59B]'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p
                        className={`text-xs sm:text-sm font-medium leading-snug line-clamp-2 ${
                          isSelected
                            ? 'text-[#15803D] dark:text-[#34D399]'
                            : 'text-[#141A16] dark:text-[#E6ECE8]'
                        }`}
                      >
                        {renderFormattedText(t.title)}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-[#526056] dark:text-[#96A59B]">
                        <span className="inline-flex items-center gap-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                          {priority}
                        </span>
                        {t.difficulty && (
                          <>
                            <span>•</span>
                            <span>{t.difficulty}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
