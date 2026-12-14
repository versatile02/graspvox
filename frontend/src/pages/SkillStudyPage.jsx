import { useEffect, useMemo, useState } from 'react';
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Filter,
  List,
  Mic,
  Search,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react';
import { useGraspvox } from '../context/GraspvoxContext.jsx';
import { TopicCard } from '../components/study/TopicCard.jsx';
import { TopicPicker } from '../components/study/TopicPicker.jsx';
import { PracticePanel } from '../components/study/PracticePanel.jsx';
import { QuizEngine } from '../components/study/QuizEngine.jsx';
import { renderFormattedText } from '../utils/formatText.jsx';

const TABS = [
  { id: 'understand', label: '1. Understand', icon: BookOpen },
  { id: 'speak', label: '2. Speak', icon: Mic },
  { id: 'practice', label: '3. Practice', icon: Terminal },
  { id: 'test', label: '4. Test', icon: CheckSquare },
];

const PRIORITY_RANK = {
  'Must-Know': 1,
  'High-Frequency': 2,
  'Frequently Asked': 2,
  'Tricky / Deep-Dive': 3,
  Tricky: 3,
};

export function SkillStudyPage() {
  const { skillSlug } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const {
    db,
    user,
    languageMode,
    requireAuth,
    toggleMastered,
    togglePracticeSolved,
    recordQuizAnswer,
    recordQuizResult,
    handleSkillUpdated,
    setTeacherContext,
    trackLastVisited,
    setToastMsg,
  } = useGraspvox();

  const skill = db.skills.find((s) => s.id === skillSlug || s.slug === skillSlug);

  const pathParam = searchParams.get('path');
  const resolvedPath =
    db.careerPaths.find((p) => p.id === pathParam) ||
    db.careerPaths.find((p) => (p.skillIds || []).includes(skill?.id)) ||
    null;

  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(() =>
    tabParam === 'speak' || tabParam === 'practice' || tabParam === 'test'
      ? tabParam
      : 'understand'
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [topicQuery, setTopicQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [roundFilter, setRoundFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('chronological');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'focus' | 'all'
  const [focusedIndex, setFocusedIndex] = useState(0);

  // Reset filters when navigating between skills
  useEffect(() => {
    const t = searchParams.get('tab');
    setActiveTab(
      t === 'speak' || t === 'practice' || t === 'test' ? t : 'understand'
    );
    setTopicQuery('');
    setPriorityFilter('All');
    setDifficultyFilter('All');
    setRoundFilter('All');
    setStatusFilter('All');
    setSortBy('chronological');
    setViewMode(location.hash ? 'focus' : 'list');
    setFocusedIndex(0);
  }, [skillSlug]);

  const topics = skill?.topics || [];
  const practiceList = skill?.practice || [];
  const quizzes = skill?.quizzes || [];

  const doneTopics = topics.filter((t) => t.mastered).length;
  const pct = topics.length ? Math.round((doneTopics / topics.length) * 100) : 0;

  const skillQuizAcc = db.progress.quizHistory?.[skill?.id]?.lastScorePct ?? null;
  const isWeakSkill = skillQuizAcc !== null && skillQuizAcc < 60;

  const filteredTopics = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    const filtered = topics.filter((t) => {
      const p = t.priority || t.tag || 'Must-Know';
      const d = t.difficulty || 'Beginner';
      const r = t.roundType || 'Theory';

      if (q) {
        const hit =
          t.title.toLowerCase().includes(q) ||
          t.concept.toLowerCase().includes(q) ||
          (t.conceptHinglish || '').toLowerCase().includes(q);
        if (!hit) return false;
      }

      if (priorityFilter !== 'All') {
        if (priorityFilter === 'High-Frequency') {
          if (p !== 'High-Frequency' && p !== 'Frequently Asked') return false;
        } else if (priorityFilter === 'Tricky / Deep-Dive') {
          if (p !== 'Tricky / Deep-Dive' && p !== 'Tricky') return false;
        } else if (p !== priorityFilter) {
          return false;
        }
      }

      if (difficultyFilter !== 'All' && d !== difficultyFilter) return false;
      if (roundFilter !== 'All' && r !== roundFilter) return false;

      if (statusFilter === 'Unmastered' && t.mastered) return false;
      if (statusFilter === 'Mastered' && !t.mastered) return false;
      if (statusFilter === 'Weak Areas') {
        const isWeakTopic = !t.mastered && (p === 'Must-Know' || isWeakSkill);
        if (!isWeakTopic) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        const rankA = PRIORITY_RANK[a.priority || a.tag] || 9;
        const rankB = PRIORITY_RANK[b.priority || b.tag] || 9;
        if (rankA !== rankB) return rankA - rankB;
      }
      return (a.orderIndex || 0) - (b.orderIndex || 0);
    });
  }, [
    topics,
    topicQuery,
    priorityFilter,
    difficultyFilter,
    roundFilter,
    statusFilter,
    sortBy,
    isWeakSkill,
  ]);

  // Sync deep-linked hash (#topic-id) into focus index
  useEffect(() => {
    const hashId = location.hash ? location.hash.slice(1) : '';
    if (!hashId || filteredTopics.length === 0) return;
    const idx = filteredTopics.findIndex((t) => t.id === hashId);
    if (idx >= 0) {
      setFocusedIndex(idx);
      setViewMode('focus');
      setTimeout(() => {
        const el = document.getElementById(hashId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [location.hash, filteredTopics]);

  const safeIndex = Math.min(focusedIndex, Math.max(0, filteredTopics.length - 1));
  const currentFocusedTopic = filteredTopics[safeIndex] || null;

  // Record last visited skill/topic softly
  useEffect(() => {
    if (skill && currentFocusedTopic) {
      trackLastVisited(skill, currentFocusedTopic);
    }
  }, [skill?.id, currentFocusedTopic?.id, trackLastVisited]);

  if (!skill) {
    return (
      <div className="max-w-3xl mx-auto rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center space-y-4">
        <h1 className="text-xl font-semibold text-[#141A16] dark:text-[#E6ECE8]">
          Skill not found
        </h1>
        <Link
          to="/paths"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-medium"
        >
          Browse Career Paths
        </Link>
      </div>
    );
  }

  const activeFilterCount =
    (topicQuery.trim() ? 1 : 0) +
    (priorityFilter !== 'All' ? 1 : 0) +
    (difficultyFilter !== 'All' ? 1 : 0) +
    (roundFilter !== 'All' ? 1 : 0) +
    (statusFilter !== 'All' ? 1 : 0) +
    (sortBy !== 'chronological' ? 1 : 0);

  const backHref = skill.isCustom
    ? '/custom-prep'
    : resolvedPath
      ? `/paths/${resolvedPath.id}`
      : '/paths';
  const backLabel = skill.isCustom ? 'Back to Custom AI Prep' : 'Back to Roadmap';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Breadcrumbs + Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[#526056] dark:text-[#96A59B]"
        >
          {skill.isCustom ? (
            <Link
              to="/custom-prep"
              className="hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors"
            >
              Custom AI Prep
            </Link>
          ) : (
            <>
              <Link
                to="/paths"
                className="hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors"
              >
                Career Paths
              </Link>
              {resolvedPath && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  <Link
                    to={`/paths/${resolvedPath.id}`}
                    className="hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors"
                  >
                    {resolvedPath.name}
                  </Link>
                </>
              )}
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="font-medium text-[#141A16] dark:text-[#E6ECE8]">
            {skill.name}
          </span>
        </nav>

        <Link
          to={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </Link>
      </div>

      {/* Focused Skill Header & 4-Stage Tabs */}
      <section className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-[#141A16] dark:text-[#E6ECE8] tracking-tight">
                {skill.name}
              </h1>
              {skill.isCustom && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium border border-[#BBF7D0] dark:border-[#1E3A2B] bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399]">
                  Custom
                </span>
              )}
            </div>
            <p className="text-sm text-[#526056] dark:text-[#96A59B] leading-[1.6]">
              {skill.description}
            </p>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <span className="text-xl font-bold text-[#15803D] dark:text-[#34D399]">
              {pct}%
            </span>
            <p className="text-xs text-[#526056] dark:text-[#96A59B]">
              {doneTopics}/{topics.length} mastered
            </p>
          </div>
        </div>

        <div className="w-full h-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#1B241F] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* 4-Stage Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const badge =
              tab.id === 'understand' || tab.id === 'speak'
                ? topics.length
                : tab.id === 'practice'
                  ? practiceList.length
                  : quizzes.length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#15803D] border-[#15803D] text-white'
                    : 'bg-[#FAFBF9] dark:bg-[#0B0F0D] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[#E4E9E5]/70 dark:bg-[#222C26] text-[#526056] dark:text-[#96A59B]'
                  }`}
                >
                  {badge}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Collapsible Filter & View Controls (Understand & Speak) */}
      {(activeTab === 'understand' || activeTab === 'speak') && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter & Sort</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#112419] text-[#15803D] dark:text-[#34D399] text-[10px] font-semibold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="inline-flex p-0.5 rounded-lg bg-[#F3F6F4] dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-[#1B241F] text-[#15803D] dark:text-[#34D399]'
                    : 'text-[#526056] dark:text-[#96A59B]'
                }`}
              >
                Topics ({filteredTopics.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'focus'
                    ? 'bg-white dark:bg-[#1B241F] text-[#15803D] dark:text-[#34D399]'
                    : 'text-[#526056] dark:text-[#96A59B]'
                }`}
              >
                Focused
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'all'
                    ? 'bg-white dark:bg-[#1B241F] text-[#15803D] dark:text-[#34D399]'
                    : 'text-[#526056] dark:text-[#96A59B]'
                }`}
              >
                Expand All
              </button>
            </div>
          </div>

          {filtersOpen && (
            <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#526056] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={topicQuery}
                  onChange={(e) => {
                    setTopicQuery(e.target.value);
                    setFocusedIndex(0);
                  }}
                  placeholder={`Search inside ${skill.name}...`}
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg text-xs sm:text-sm bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
                />
              </div>

              {/* Horizontally scrollable strip on mobile so zero overflow */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <Filter className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399] shrink-0" />

                <select
                  aria-label="Filter by Priority"
                  value={priorityFilter}
                  onChange={(e) => {
                    setPriorityFilter(e.target.value);
                    setFocusedIndex(0);
                  }}
                  className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] shrink-0"
                >
                  <option value="All">Priority: All</option>
                  <option value="Must-Know">Must-Know Only</option>
                  <option value="High-Frequency">High-Frequency</option>
                  <option value="Tricky / Deep-Dive">Tricky / Deep-Dive</option>
                </select>

                <select
                  aria-label="Filter by Difficulty"
                  value={difficultyFilter}
                  onChange={(e) => {
                    setDifficultyFilter(e.target.value);
                    setFocusedIndex(0);
                  }}
                  className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] shrink-0"
                >
                  <option value="All">Difficulty: All</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>

                <select
                  aria-label="Filter by Round Type"
                  value={roundFilter}
                  onChange={(e) => {
                    setRoundFilter(e.target.value);
                    setFocusedIndex(0);
                  }}
                  className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] shrink-0"
                >
                  <option value="All">Round: All</option>
                  <option value="Theory">Theory</option>
                  <option value="Coding">Coding</option>
                  <option value="System Design">System Design</option>
                  <option value="Project Defense">Project Defense</option>
                </select>

                <select
                  aria-label="Filter by Status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setFocusedIndex(0);
                  }}
                  className="min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] shrink-0"
                >
                  <option value="All">Status: All</option>
                  <option value="Unmastered">Unmastered Only</option>
                  <option value="Mastered">Mastered</option>
                  <option value="Weak Areas">Weak Areas</option>
                </select>

                <button
                  type="button"
                  onClick={() =>
                    setSortBy((s) => (s === 'chronological' ? 'priority' : 'chronological'))
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAFBF9] dark:bg-[#0B0F0D] border border-[#E4E9E5] dark:border-[#222C26] text-[#15803D] dark:text-[#34D399] shrink-0 cursor-pointer"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>{sortBy === 'chronological' ? 'Chronological' : 'Must-Know First'}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Content Area */}
      {(activeTab === 'understand' || activeTab === 'speak') && (
        <>
          {filteredTopics.length === 0 ? (
            <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-8 text-center space-y-3">
              <p className="text-sm text-[#526056] dark:text-[#96A59B]">
                No topics match your active filters in {skill.name}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTopicQuery('');
                  setPriorityFilter('All');
                  setDifficultyFilter('All');
                  setRoundFilter('All');
                  setStatusFilter('All');
                }}
                className="text-xs font-semibold text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : viewMode === 'list' ? (
            <div className="rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] divide-y divide-[#E4E9E5]/70 dark:divide-[#222C26] overflow-hidden">
              {filteredTopics.map((topic, idx) => {
                const priority = topic.priority || topic.tag || 'Must-Know';
                const priorityCls =
                  priority === 'Must-Know'
                    ? 'text-[#BE123C] dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900'
                    : priority === 'High-Frequency' || priority === 'Frequently Asked'
                      ? 'text-[#B45309] dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900'
                      : 'text-[#526056] dark:text-[#96A59B] bg-[#F3F6F4] dark:bg-[#1B241F] border-[#E4E9E5] dark:border-[#222C26]';

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      setFocusedIndex(idx);
                      setViewMode('focus');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-4 sm:px-5 py-4 hover:bg-[#FAFBF9] dark:hover:bg-[#0B0F0D] transition-colors flex items-center justify-between gap-3 group cursor-pointer"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="pt-0.5 shrink-0">
                        {topic.mastered ? (
                          <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#34D399]" />
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-mono font-semibold bg-[#F3F6F4] dark:bg-[#1B241F] text-[#526056] dark:text-[#96A59B] border border-[#E4E9E5] dark:border-[#222C26]">
                            {String(topic.orderIndex || idx + 1).padStart(2, '0')}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <h3 className="text-sm sm:text-[15px] font-semibold text-[#141A16] dark:text-[#E6ECE8] group-hover:text-[#15803D] dark:group-hover:text-[#34D399] transition-colors leading-snug">
                          {renderFormattedText(topic.title)}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className={`px-2 py-0.5 rounded border font-medium ${priorityCls}`}>
                            {priority}
                          </span>
                          {topic.difficulty && (
                            <span className="px-2 py-0.5 rounded border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#526056] dark:text-[#96A59B]">
                              {topic.difficulty}
                            </span>
                          )}
                          {topic.roundType && (
                            <span className="px-2 py-0.5 rounded border border-[#E4E9E5] dark:border-[#222C26] bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#15803D] dark:text-[#34D399]">
                              {topic.roundType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <ArrowRight className="w-4 h-4 text-[#526056] group-hover:text-[#15803D] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                );
              })}
            </div>
          ) : viewMode === 'focus' && currentFocusedTopic ? (
            <div className="space-y-4">
              {/* Compact Topic Stepper with Back-to-Topics + Dropdown */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] px-2.5 sm:px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="min-h-[36px] self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:bg-[#FAFBF9] dark:hover:bg-[#0B0F0D] hover:text-[#15803D] dark:hover:text-[#34D399] transition-colors cursor-pointer shrink-0"
                >
                  <List className="w-3.5 h-3.5" />
                  <span>All Topics</span>
                </button>

                <div className="flex items-center justify-between sm:justify-end gap-2 flex-1 min-w-0">
                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => setFocusedIndex((i) => Math.max(0, i - 1))}
                    aria-label="Previous topic"
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 rounded-lg text-xs font-medium text-[#526056] dark:text-[#96A59B] hover:text-[#141A16] dark:hover:text-[#E6ECE8] disabled:opacity-35 cursor-pointer disabled:cursor-default shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  <TopicPicker
                    topics={filteredTopics}
                    currentIndex={safeIndex}
                    onSelect={(idx) => setFocusedIndex(idx)}
                  />

                  <button
                    type="button"
                    disabled={safeIndex >= filteredTopics.length - 1}
                    onClick={() =>
                      setFocusedIndex((i) => Math.min(filteredTopics.length - 1, i + 1))
                    }
                    aria-label="Next topic"
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 rounded-lg text-xs font-medium text-[#15803D] dark:text-[#34D399] hover:underline disabled:opacity-35 cursor-pointer disabled:cursor-default shrink-0"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <TopicCard
                key={currentFocusedTopic.id}
                topic={currentFocusedTopic}
                skillId={skill.id}
                stage={activeTab}
                languageMode={languageMode}
                user={user}
                onRequireAuth={requireAuth}
                onToggleMastered={toggleMastered}
                onSkillUpdated={handleSkillUpdated}
                onOpenTeacher={(t) =>
                  setTeacherContext({ skillId: skill.id, topicId: t.id })
                }
                onTopicEngage={(t) => trackLastVisited(skill, t)}
                onNotify={setToastMsg}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTopics.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  skillId={skill.id}
                  stage={activeTab}
                  languageMode={languageMode}
                  user={user}
                  onRequireAuth={requireAuth}
                  onToggleMastered={toggleMastered}
                  onSkillUpdated={handleSkillUpdated}
                  onOpenTeacher={(t) =>
                    setTeacherContext({ skillId: skill.id, topicId: t.id })
                  }
                  onTopicEngage={(t) => trackLastVisited(skill, t)}
                  onNotify={setToastMsg}
                />
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'practice' && (
        <PracticePanel
          skill={skill}
          languageMode={languageMode}
          onTogglePracticeSolved={togglePracticeSolved}
        />
      )}

      {activeTab === 'test' && (
        <QuizEngine
          skill={skill}
          languageMode={languageMode}
          user={user}
          onRequireAuth={requireAuth}
          onRecordQuizAnswer={recordQuizAnswer}
          onRecordQuizResult={recordQuizResult}
          onSkillUpdated={handleSkillUpdated}
          onNotify={setToastMsg}
        />
      )}
    </div>
  );
}
