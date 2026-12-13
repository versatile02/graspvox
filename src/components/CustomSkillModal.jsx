import { useState } from 'react';
import { X, Plus, Loader2, AlertCircle, Layers } from 'lucide-react';
import { generateSkillModule, MISSING_KEY_MESSAGE } from '../services/gemini.js';

const SUGGESTED_SKILLS = [
  'Docker',
  'System Design',
  'Redis',
  'Python',
  'AWS',
  'Next.js',
  'Kubernetes',
  'Microservices',
];

export function CustomSkillModal({
  open,
  onClose,
  existingSkills = [],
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

    const duplicate = existingSkills.find(
      (s) => s.name.toLowerCase() === clean.toLowerCase() && (s.topics || []).length > 0
    );
    if (duplicate) {
      setError(`"${duplicate.name}" already exists in your workspace.`);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const generated = await generateSkillModule(clean, 'Custom Skill Interview Prep');
      const slug =
        clean
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString(36).slice(-3);

      const newSkill = {
        id: slug,
        name: clean,
        shortLabel: clean.length > 18 ? clean.slice(0, 16) + '...' : clean,
        description: generated.description,
        paths: [],
        isCustom: true,
        topics: generated.topics,
        practice: generated.practice,
        quizzes: generated.quizzes,
      };
      onSkillCreated(newSkill);
      setSkillName('');
      onClose();
    } catch (err) {
      setError(err.message);
      if (err.message === MISSING_KEY_MESSAGE && onNotify) {
        onNotify(MISSING_KEY_MESSAGE);
      }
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
            Enter any skill or topic to build a complete 4-stage module (Understand,
            Speak, Practice, Test) synced across Graspvox.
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
              placeholder="e.g. Docker, System Design, Redis, AWS..."
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
            />

            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_SKILLS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={loading}
                  onClick={() => setSkillName(s)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  + {s}
                </button>
              ))}
            </div>

            {loading && (
              <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] p-3 space-y-2 animate-pulse">
                <div className="h-3 w-40 rounded bg-[#E4E9E5] dark:bg-[#222C26]" />
                <div className="h-2.5 w-full rounded bg-[#F3F6F4] dark:bg-[#1B241F]" />
                <div className="h-2.5 w-4/5 rounded bg-[#F3F6F4] dark:bg-[#1B241F]" />
              </div>
            )}

            {error && (
              <div className="rounded-lg p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-[#B45309] dark:text-amber-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !skillName.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating 4-Stage Module...</span>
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
