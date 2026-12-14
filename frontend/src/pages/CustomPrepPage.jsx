import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Layers, Plus } from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import { generateCustomSkill } from '../services/api.js';
import { normalizeServerSkill } from '../data/seedDatabase.js';
import { ModuleSkeleton } from '../components/ui/ModuleSkeleton.jsx';
import { ConfirmRemoveTrackModal } from '../components/ui/ConfirmRemoveTrackModal.jsx';

const SUGGESTED_SKILLS = [
  'Docker',
  'System Design',
  'Kubernetes',
  'GraphQL',
  'AWS',
  'Next.js',
  'Kafka',
  'Microservices',
  'Redis',
];

export function CustomPrepPage() {
  const {
    db,
    user,
    requireAuth,
    handleCustomSkillCreated,
    removeCustomSkillFromLearning,
    setToastMsg,
  } = useGraspvox();

  const navigate = useNavigate();
  const [skillName, setSkillName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmRemoveSkill, setConfirmRemoveSkill] = useState(null);

  const hiddenCustomIds = Array.isArray(db.progress?.hiddenCustomSkillIds)
    ? db.progress.hiddenCustomSkillIds
    : [];
  const customSkills = db.skills.filter(
    (s) => s.isCustom && !hiddenCustomIds.includes(s.id)
  );

  const handleGenerate = async (targetName) => {
    const clean = (targetName ?? skillName).trim();
    if (!clean) return;

    if (!user) {
      requireAuth('Sign in to generate custom AI skill modules (cached skills load instantly).');
      return;
    }

    const existing = db.skills.find(
      (s) => s.name.toLowerCase() === clean.toLowerCase() && (s.topics || []).length > 0
    );
    if (existing) {
      handleCustomSkillCreated(existing);
      setToastMsg(`"${existing.name}" is ready in your workspace.`);
      navigate(`/skills/${existing.id}`);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const serverSkill = await generateCustomSkill({
        skillName: clean,
        targetPath: 'custom',
      });
      const normalized = {
        ...normalizeServerSkill(serverSkill),
        isCustom: true,
      };
      handleCustomSkillCreated(normalized);
      if (serverSkill.cachedHit) {
        setToastMsg(`Loaded "${normalized.name}" directly from PostgreSQL cache ($0 AI cost).`);
      } else {
        setToastMsg(`Generated & cached "${normalized.name}" for you.`);
      }
      setSkillName('');
      navigate(`/skills/${normalized.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
          <Layers className="w-4 h-4" />
          <span>On-Demand AI Curriculum</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
          Custom AI Prep
        </h1>
        <p className="text-sm sm:text-base text-[#526056] dark:text-[#96A59B] max-w-2xl leading-[1.65]">
          Need a topic outside our 19 pre-seeded modules? Enter any technology or concept — Graspvox
          checks its shared PostgreSQL cache first and builds a 4-stage interview module when needed.
        </p>
      </header>

      {/* Generator Card */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGenerate();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            disabled={loading}
            placeholder="Enter a single skill (e.g. Docker, Redis, or GraphQL)"
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-lg text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
          />
          <button
            type="submit"
            disabled={loading || !skillName.trim()}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{loading ? 'Generating...' : 'Generate Module'}</span>
          </button>
        </form>

        <div className="space-y-2">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
            Popular Topics
          </span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_SKILLS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={loading}
                onClick={() => {
                  setSkillName(s);
                  handleGenerate(s);
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer disabled:opacity-50"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-lg p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-[#B45309] dark:text-amber-400 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {loading && (
        <ModuleSkeleton label={`Generating 4-stage interview module for "${skillName || 'your skill'}"...`} />
      )}

      {/* Existing Custom / Cached Skills */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
            Generated & Cached Custom Skills ({customSkills.length})
          </h2>
        </div>

        {customSkills.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center text-sm text-[#526056] dark:text-[#96A59B]">
            No custom skills generated yet. Pick a chip above or enter any skill to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {customSkills.map((skill) => {
              const topics = skill.topics || [];
              const done = topics.filter((t) => t.mastered).length;
              const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;

              return (
                <div
                  key={skill.id}
                  className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 hover:border-[#15803D] transition-colors flex flex-col justify-between gap-4"
                >
                  <Link to={`/skills/${skill.id}`} className="space-y-1.5 group block">
                    <h3 className="font-semibold text-base text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                      {skill.name}
                    </h3>
                    <p className="text-xs text-[#526056] dark:text-[#96A59B] line-clamp-2 leading-[1.6]">
                      {skill.description}
                    </p>
                  </Link>

                  <div className="space-y-3 pt-2 border-t border-[#E4E9E5] dark:border-[#222C26]">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#526056] dark:text-[#96A59B]">
                        <span>
                          {done}/{topics.length} mastered
                        </span>
                        <span className="font-semibold text-[#15803D] dark:text-[#34D399]">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveSkill(skill)}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:text-[#BE123C] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      >
                        Remove
                      </button>

                      <Link
                        to={`/skills/${skill.id}`}
                        className="min-h-[38px] inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-[#34D399] hover:underline"
                      >
                        <span>Study Module</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmRemoveTrackModal
        path={confirmRemoveSkill}
        title={confirmRemoveSkill ? `Remove ${confirmRemoveSkill.name}?` : ''}
        description="This hides the module from your workspace while keeping your saved progress and the shared cache intact. You can re-enter its name above anytime to bring it back."
        confirmLabel="Remove Module"
        onCancel={() => setConfirmRemoveSkill(null)}
        onConfirm={() => {
          const name = confirmRemoveSkill.name;
          removeCustomSkillFromLearning(confirmRemoveSkill.id);
          setConfirmRemoveSkill(null);
          setToastMsg(`Removed "${name}" from your workspace.`);
        }}
      />
    </div>
  );
}
