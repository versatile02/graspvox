import { useState } from 'react';
import { X, Plus, Loader2, AlertCircle, Layers } from 'lucide-react';
import { generateCustomSkill } from '../services/api.js';
import { normalizeServerSkill } from '../data/seedDatabase.js';

const SUGGESTED_SKILLS = [
  'Docker',
  'System Design',
  'Kubernetes',
  'GraphQL',
  'AWS',
  'Next.js',
  'Kafka',
  'Microservices',
];

export function CustomSkillModal({
  open,
  onClose,
  activePathId,
  existingSkills = [],
  user,
  onRequireAuth,
  onSkillCreated,
  onNotify,
}) {
  const [skillName, setSkillName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleGenerate = async (targetName) => {
    const clean = (targetName ?? skillName).trim();
    if (!clean) return;

    if (!user) {
      onClose();
      onRequireAuth('Sign in to generate custom AI skill modules (cached skills load instantly).');
      return;
    }

    const duplicate = existingSkills.find(
      (s) => s.name.toLowerCase() === clean.toLowerCase() && (s.topics || []).length > 0
    );
    if (duplicate) {
      setError(`"${duplicate.name}" already exists in Graspvox — open it from your catalog.`);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const serverSkill = await generateCustomSkill({
        skillName: clean,
        targetPath: activePathId || 'custom',
      });
      const normalized = {
        ...normalizeServerSkill(serverSkill),
        isCustom: true,
      };
      onSkillCreated(normalized);
      if (serverSkill.cachedHit && onNotify) {
        onNotify(`Loaded "${normalized.name}" directly from Graspvox PostgreSQL cache ($0 AI cost).`);
      } else if (onNotify) {
        onNotify(`Generated & cached "${normalized.name}" for you.`);
      }
      setSkillName('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E4E9E5] dark:border-[#222C26] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" />
            <h2 className="font-semibold text-sm text-[#141A16] dark:text-[#E6ECE8]">
              Prep Any Custom Skill
            </h2>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#526056] dark:text-[#96A59B] hover:bg-[#F3F6F4] dark:hover:bg-[#1B241F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm leading-[1.65] text-[#526056] dark:text-[#96A59B]">
            Enter any skill not already in our 23 pre-seeded modules. Graspvox checks its global
            PostgreSQL cache first and generates a complete 4-stage module when needed.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerate();
            }}
            className="space-y-3"
          >
            <input
              type="text"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              disabled={loading}
              placeholder="e.g. Docker, Kubernetes, GraphQL, AWS..."
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
            />

            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_SKILLS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={loading}
                  onClick={() => handleGenerate(s)}
                  className="px-2.5 py-1 rounded-md text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  + {s}
                </button>
              ))}
            </div>

            {error && (
              <div className="rounded-lg p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-[#B45309] dark:text-amber-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !skillName.trim()}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking cache & building module...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Generate Skill Module</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
