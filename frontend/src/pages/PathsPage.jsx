import { Link } from 'react-router-dom';
import { ArrowRight, Compass, CheckCircle2 } from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';

export function PathsPage() {
  const { db, selectPath } = useGraspvox();
  const { careerPaths, skills, progress } = db;
  const skillMap = new Map(skills.map((s) => [s.id, s]));

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-[#34D399]">
          <Compass className="w-4 h-4" />
          <span>Structured Learning Tracks</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141A16] dark:text-[#E6ECE8]">
          Career Paths
        </h1>
        <p className="text-sm sm:text-base text-[#526056] dark:text-[#96A59B] max-w-2xl leading-[1.65]">
          Pick a track to open its chronological skill roadmap — ordered from beginner foundations
          through advanced interview depth.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {careerPaths.map((path) => {
          const pathSkills = (path.skillIds || [])
            .map((id) => skillMap.get(id))
            .filter(Boolean);
          const totalTopics = pathSkills.reduce(
            (sum, s) => sum + (s.topics || []).length,
            0
          );
          const masteredTopics = pathSkills.reduce(
            (sum, s) => sum + (s.topics || []).filter((t) => t.mastered).length,
            0
          );
          const pct = totalTopics ? Math.round((masteredTopics / totalTopics) * 100) : 0;
          const isActive = progress.activePathId === path.id;

          return (
            <Link
              key={path.id}
              to={`/paths/${path.id}`}
              onClick={() => selectPath(path.id)}
              className={`rounded-xl border p-6 bg-white dark:bg-[#131916] hover:border-[#15803D] transition-colors flex flex-col justify-between gap-5 group ${
                isActive
                  ? 'border-[#BBF7D0] dark:border-[#1E3A2B]'
                  : 'border-[#E4E9E5] dark:border-[#222C26]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#526056] dark:text-[#96A59B]">
                    {pathSkills.length} Skills • {totalTopics} Topics
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] border border-[#BBF7D0] dark:border-[#1E3A2B]">
                      <CheckCircle2 className="w-3 h-3" />
                      Active Track
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors">
                  {path.name}
                </h2>

                <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.65]">
                  {path.description}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#E4E9E5] dark:border-[#222C26]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#526056] dark:text-[#96A59B]">
                      {masteredTopics}/{totalTopics} topics mastered
                    </span>
                    <span className="font-semibold text-[#15803D] dark:text-[#34D399]">
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end text-xs font-semibold text-[#15803D] dark:text-[#34D399]">
                  <span className="inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
                    Open Roadmap
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
