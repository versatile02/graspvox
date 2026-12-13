import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Mic,
  CheckSquare,
  PlayCircle,
} from 'lucide-react';
import { GraspvoxLogo } from '../components/ui/GraspvoxLogo.jsx';
import { useGraspvox } from '../context/GraspvoxContext.jsx';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Pick a Path',
    description:
      'Choose a structured career roadmap ordered chronologically from fundamentals to advanced internals.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Grasp & Speak',
    description:
      'Build a crisp mental model, inspect idiomatic code, and rehearse 45–60s natural interview scripts.',
    icon: Mic,
  },
  {
    step: '03',
    title: 'Practice & Test',
    description:
      'Solve hands-on coding challenges and reinforce recall with Fisher-Yates shuffled assessments.',
    icon: CheckSquare,
  },
];

export function HomePage() {
  const { db, user } = useGraspvox();
  const lastVisited = db.progress?.lastVisited;

  const resumeSkill = lastVisited?.skillSlug
    ? db.skills.find((s) => s.id === lastVisited.skillSlug)
    : null;
  const resumeTopic =
    resumeSkill && lastVisited?.topicId
      ? (resumeSkill.topics || []).find((t) => t.id === lastVisited.topicId)
      : resumeSkill?.topics?.[0] || null;

  const hasActivity =
    Boolean(user) &&
    Boolean(resumeSkill) &&
    (Boolean(lastVisited?.updatedAt) ||
      db.skills.some((s) => (s.topics || []).some((t) => t.mastered)));

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-10 space-y-12">
      {/* Calm Hero */}
      <section className="space-y-6">
        <div className="inline-flex items-center gap-3">
          <GraspvoxLogo className="w-11 h-11 shrink-0" />
          <span className="text-xs font-semibold uppercase tracking-widest text-[#15803D] dark:text-[#34D399]">
            Technical Interview Prep
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
            Graspvox
          </h1>

          <p className="text-lg sm:text-2xl font-semibold tracking-tight leading-snug text-[#141A16] dark:text-[#E6ECE8]">
            <span>Grasp the concept. </span>
            <span className="graspvox-rotator text-[#15803D] dark:text-[#34D399]">
              <span className="graspvox-phrase graspvox-phrase-1">Speak with clarity.</span>
              <span className="graspvox-phrase graspvox-phrase-2">Defend your code.</span>
              <span className="graspvox-phrase graspvox-phrase-3">Ace the interview.</span>
            </span>
          </p>

          <p className="text-base sm:text-lg text-[#526056] dark:text-[#96A59B] max-w-2xl leading-[1.65] pt-1">
            A calm, chronological workspace to learn core engineering concepts from scratch,
            rehearse crisp interview answers, and pass technical rounds with confidence.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
          <Link
            to="/paths"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium transition-colors"
          >
            <span>Explore Career Paths</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/dashboard"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-sm font-medium text-[#141A16] dark:text-[#E6ECE8] hover:border-[#15803D] transition-colors"
          >
            <span>View My Progress</span>
          </Link>
        </div>
      </section>

      {/* Quick Resume Banner (logged-in users with prior activity) */}
      {hasActivity && resumeSkill && (
        <section>
          <Link
            to={
              resumeTopic
                ? `/skills/${resumeSkill.id}#${resumeTopic.id}`
                : `/skills/${resumeSkill.id}`
            }
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#BBF7D0] dark:border-[#1E3A2B] bg-[#ECFDF5]/60 dark:bg-[#112419] p-5 hover:border-[#15803D] transition-colors group"
          >
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#1B241F] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399] shrink-0">
                <PlayCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
                  Continue where you left off
                </span>
                <p className="text-sm sm:text-base font-semibold text-[#141A16] dark:text-[#E6ECE8] truncate mt-0.5">
                  {resumeSkill.name}
                  {resumeTopic ? ` — ${resumeTopic.title.replace(/[`*]/g, '')}` : ''}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-[#34D399] shrink-0 group-hover:translate-x-0.5 transition-transform">
              <span>Resume</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </section>
      )}

      {/* How Graspvox Works */}
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#526056] dark:text-[#96A59B]">
          How Graspvox Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#ECFDF5] dark:bg-[#112419] border border-[#BBF7D0] dark:border-[#1E3A2B] flex items-center justify-center text-[#15803D] dark:text-[#34D399]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-xs text-[#526056]/70 dark:text-[#96A59B]/70">
                    {item.step}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                  {item.title}
                </h3>

                <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.65]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subtle 1-Line Footer */}
      <footer className="pt-6 border-t border-[#E4E9E5] dark:border-[#222C26] text-xs text-[#526056] dark:text-[#96A59B] flex items-center justify-between">
        <span>
          Built with care by Arhamuddin ·{' '}
          <Link
            to="/contact"
            className="font-medium text-[#15803D] dark:text-[#34D399] hover:underline"
          >
            About & Contact
          </Link>
        </span>
      </footer>
    </div>
  );
}
