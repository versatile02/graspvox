import { useState } from 'react';
import {
  X,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Database,
} from 'lucide-react';
import { validateImportedDatabase, getTodayKey } from '../utils/storage.js';

export function SettingsModal({
  open,
  onClose,
  db,
  onImportDatabase,
  onResetDatabase,
}) {
  const [status, setStatus] = useState(null);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `graspvox-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus({ type: 'ok', msg: 'Graspvox JSON database exported successfully.' });
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = validateImportedDatabase(JSON.parse(text));
      onImportDatabase(parsed);
      setStatus({ type: 'ok', msg: 'Backup JSON imported and synced.' });
    } catch (err) {
      setStatus({ type: 'err', msg: `Import failed: ${err.message}` });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E9E5] dark:border-[#222C26] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
            <h2 className="font-semibold text-sm text-[#141A16] dark:text-[#E6ECE8]">
              Data & Backup Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs leading-[1.65] text-[#526056] dark:text-[#96A59B]">
            Your career tracks, custom skills, cached Hinglish explanations, quiz scores,
            and streak history live locally in your browser. Export a JSON snapshot anytime
            for backup or transfer.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#0B0F0D] text-xs font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Reset all skills, custom modules, and progress to starter defaults?'
                  )
                ) {
                  onResetDatabase();
                  setStatus({ type: 'ok', msg: 'Database reset to starter defaults.' });
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-xs font-medium text-[#BE123C] dark:text-rose-400 hover:bg-rose-100 cursor-pointer ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>

          {status && (
            <div
              className={`flex items-start gap-2 rounded-lg p-3 text-xs border ${
                status.type === 'ok'
                  ? 'bg-[#ECFDF5] dark:bg-[#112419] border-[#BBF7D0] dark:border-[#1E3A2B] text-[#15803D] dark:text-[#34D399]'
                  : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-[#BE123C] dark:text-rose-400'
              }`}
            >
              {status.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{status.msg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
