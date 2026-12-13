import { useEffect, useMemo, useState } from 'react';
import { SearchX, AlertCircle, X } from 'lucide-react';
import { createInitialDatabase } from './data/seedDatabase.js';
import {
  loadDatabase,
  saveDatabase,
  recordDailyActivity,
  THEME_STORAGE_KEY,
} from './utils/storage.js';
import { Sidebar } from './components/Sidebar.jsx';
import { TopBar } from './components/TopBar.jsx';
import { DashboardOverview } from './components/DashboardOverview.jsx';
import { SkillWorkspace } from './components/SkillWorkspace.jsx';
import { TopicCard } from './components/TopicCard.jsx';
import { SimulatorMode } from './components/SimulatorMode.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { CustomSkillModal } from './components/CustomSkillModal.jsx';
import { AITeacherDrawer } from './components/AITeacherDrawer.jsx';

export function App() {
  const [db, setDb] = useState(() => loadDatabase());
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [unmasteredOnly, setUnmasteredOnly] = useState(false);
  const [mustKnowOnly, setMustKnowOnly] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customSkillOpen, setCustomSkillOpen] = useState(false);
  const [teacherContext, setTeacherContext] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved ? saved === 'dark' : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(''), 4500);
    return () => clearTimeout(id);
  }, [toastMsg]);

  const toggleLanguageMode = () => {
    setDb((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        languageMode: prev.progress.languageMode === 'hinglish' ? 'en' : 'hinglish',
      },
    }));
  };

  const changeMode = (mode) => {
    setDb((prev) => ({
      ...prev,
      progress: { ...prev.progress, activeMode: mode },
    }));
  };

  const selectPath = (pathId) => {
    setDb((prev) => ({
      ...prev,
      progress: { ...prev.progress, activePathId: pathId },
    }));
  };

  const toggleMastered = (skillId, topicId, forceValue) => {
    setDb((prev) => {
      let delta = 0;
      const skills = prev.skills.map((s) => {
        if (s.id !== skillId) return s;
        return {
          ...s,
          topics: s.topics.map((t) => {
            if (t.id !== topicId) return t;
            const nextVal = forceValue !== undefined ? forceValue : !t.mastered;
            if (nextVal !== t.mastered) delta = nextVal ? 1 : -1;
            return { ...t, mastered: nextVal };
          }),
        };
      });

      const progress =
        delta > 0
          ? recordDailyActivity(prev.progress, { topicsMastered: 1 })
          : prev.progress;

      return { ...prev, skills, progress };
    });
  };

  const togglePracticeSolved = (skillId, practiceId) => {
    setDb((prev) => {
      let becameSolved = false;
      const skills = prev.skills.map((s) => {
        if (s.id !== skillId) return s;
        return {
          ...s,
          practice: (s.practice || []).map((p) => {
            if (p.id !== practiceId) return p;
            const next = !p.solved;
            if (next) becameSolved = true;
            return { ...p, solved: next };
          }),
        };
      });
      const progress = becameSolved
        ? recordDailyActivity(prev.progress, { practiceSolved: 1 })
        : prev.progress;
      return { ...prev, skills, progress };
    });
  };

  const populateSkill = (skillId, generated) => {
    setDb((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === skillId
          ? {
              ...s,
              description: generated.description || s.description,
              topics: generated.topics,
              practice: generated.practice,
              quizzes: generated.quizzes,
            }
          : s
      ),
    }));
  };

  const handleCustomSkillCreated = (newSkill) => {
    setDb((prev) => ({
      ...prev,
      skills: [...prev.skills, newSkill],
      progress: { ...prev.progress, activeMode: 'custom' },
    }));
    setSearchQuery('');
    setActiveView(newSkill.id);
  };

  const cacheTopicHinglish = (skillId, topicId, translated) => {
    setDb((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => {
        if (s.id !== skillId) return s;
        return {
          ...s,
          topics: s.topics.map((t) => {
            if (t.id !== topicId) return t;
            const crossAns = translated.crossAnswersHinglish || [];
            return {
              ...t,
              conceptHinglish: translated.conceptHinglish || t.conceptHinglish,
              spokenScriptHinglish:
                translated.spokenScriptHinglish || t.spokenScriptHinglish,
              crossQuestions: (t.crossQuestions || []).map((c, idx) => ({
                ...c,
                aHinglish: crossAns[idx] || c.aHinglish,
              })),
            };
          }),
        };
      }),
    }));
  };

  const cachePracticeHinglish = (skillId, practiceId, hintHinglish) => {
    setDb((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id !== skillId
          ? s
          : {
              ...s,
              practice: s.practice.map((p) =>
                p.id === practiceId ? { ...p, hintHinglish } : p
              ),
            }
      ),
    }));
  };

  const cacheQuizHinglish = (skillId, quizId, explanationHinglish) => {
    setDb((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id !== skillId
          ? s
          : {
              ...s,
              quizzes: s.quizzes.map((q) =>
                q.id === quizId ? { ...q, explanationHinglish } : q
              ),
            }
      ),
    }));
  };

  const appendQuizzes = (skillId, newQuizzes) => {
    setDb((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id !== skillId
          ? s
          : { ...s, quizzes: [...(s.quizzes || []), ...newQuizzes] }
      ),
    }));
  };

  const recordQuizResult = (skillId, score, total) => {
    const pct = total ? Math.round((score / total) * 100) : 0;
    setDb((prev) => {
      const old = prev.progress.quizHistory?.[skillId] || {
        attempts: 0,
        totalScore: 0,
        totalQuestions: 0,
        bestScorePct: 0,
      };
      const updatedProgress = recordDailyActivity(
        {
          ...prev.progress,
          quizHistory: {
            ...(prev.progress.quizHistory || {}),
            [skillId]: {
              attempts: old.attempts + 1,
              totalScore: old.totalScore + score,
              totalQuestions: old.totalQuestions + total,
              lastScorePct: pct,
              bestScorePct: Math.max(old.bestScorePct, pct),
              lastAttemptAt: new Date().toISOString(),
            },
          },
        },
        { quizzesCompleted: 1 }
      );
      return { ...prev, progress: updatedProgress };
    });
  };

  const jumpToTopic = (skillId, topicId) => {
    setSearchQuery('');
    setActiveView(skillId);
    setTimeout(() => {
      const el = document.getElementById(topicId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const isSearching = searchQuery.trim().length > 0;
  const activeSkill = db.skills.find((s) => s.id === activeView);
  const languageMode = db.progress.languageMode || 'en';

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    const q = searchQuery.trim().toLowerCase();
    return db.skills
      .flatMap((s) =>
        (s.topics || []).map((t) => ({
          ...t,
          skillId: s.id,
          skillName: s.name,
        }))
      )
      .filter((t) => {
        if (unmasteredOnly && t.mastered) return false;
        if (mustKnowOnly && t.tag !== 'Must-Know') return false;
        return (
          t.title.toLowerCase().includes(q) ||
          t.concept.toLowerCase().includes(q) ||
          (t.conceptHinglish || '').toLowerCase().includes(q) ||
          t.spokenScript.toLowerCase().includes(q) ||
          t.tag.toLowerCase().includes(q) ||
          t.skillName.toLowerCase().includes(q)
        );
      });
  }, [isSearching, searchQuery, db.skills, unmasteredOnly, mustKnowOnly]);

  const liveTeacherTopic = teacherContext
    ? db.skills
        .find((s) => s.id === teacherContext.skillId)
        ?.topics.find((t) => t.id === teacherContext.topicId) || null
    : null;

  return (
    <div className="min-h-screen flex bg-[#FAFBF9] dark:bg-[#0B0F0D] text-[#141A16] dark:text-[#E6ECE8]">
      <Sidebar
        db={db}
        activeView={activeView}
        onSelectView={(view) => {
          setSearchQuery('');
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onChangeMode={changeMode}
        onSelectPath={selectPath}
        onOpenCustomSkillModal={() => setCustomSkillOpen(true)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unmasteredOnly={unmasteredOnly}
          onToggleUnmastered={() => setUnmasteredOnly((v) => !v)}
          mustKnowOnly={mustKnowOnly}
          onToggleMustKnow={() => setMustKnowOnly((v) => !v)}
          languageMode={languageMode}
          onToggleLanguageMode={toggleLanguageMode}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-5xl mx-auto">
            {isSearching ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-[#141A16] dark:text-[#E6ECE8]">
                  Search Results for “{searchQuery.trim()}” ({searchResults.length})
                </h2>
                {searchResults.length === 0 ? (
                  <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-10 text-center space-y-2">
                    <SearchX className="w-7 h-7 mx-auto text-[#526056]" />
                    <p className="font-medium text-[#141A16] dark:text-[#E6ECE8]">
                      No matching topics found
                    </p>
                    <p className="text-xs text-[#526056] dark:text-[#96A59B]">
                      Try clearing your search, disabling filters, or adding a Custom Skill.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {searchResults.map((topic) => (
                      <TopicCard
                        key={topic.id}
                        topic={topic}
                        skillId={topic.skillId}
                        moduleLabel={topic.skillName}
                        stage="all"
                        languageMode={languageMode}
                        onToggleMastered={toggleMastered}
                        onCacheTopicHinglish={cacheTopicHinglish}
                        onOpenTeacher={(t) =>
                          setTeacherContext({ skillId: topic.skillId, topicId: t.id })
                        }
                        onNotify={setToastMsg}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : activeView === 'dashboard' ? (
              <DashboardOverview
                db={db}
                onSelectSkill={(id) => {
                  setActiveView(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSelectPath={selectPath}
                onChangeMode={changeMode}
                onOpenCustomSkillModal={() => setCustomSkillOpen(true)}
                onStartSimulator={() => {
                  setActiveView('simulator');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onReviewWeakTopic={jumpToTopic}
              />
            ) : activeView === 'simulator' ? (
              <SimulatorMode
                skills={db.skills}
                languageMode={languageMode}
                onMarkMastered={toggleMastered}
              />
            ) : activeSkill ? (
              <SkillWorkspace
                key={activeSkill.id}
                skill={activeSkill}
                languageMode={languageMode}
                unmasteredOnly={unmasteredOnly}
                mustKnowOnly={mustKnowOnly}
                onToggleMastered={toggleMastered}
                onTogglePracticeSolved={togglePracticeSolved}
                onPopulateSkill={populateSkill}
                onCacheTopicHinglish={cacheTopicHinglish}
                onCachePracticeHinglish={cachePracticeHinglish}
                onRecordQuizResult={recordQuizResult}
                onAppendQuizzes={appendQuizzes}
                onCacheQuizHinglish={cacheQuizHinglish}
                onOpenTeacher={(t) =>
                  setTeacherContext({ skillId: activeSkill.id, topicId: t.id })
                }
                onNotify={setToastMsg}
              />
            ) : null}
          </div>
        </main>
      </div>

      {/* Subtle Toast for Missing VITE_GEMINI_API_KEY */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border border-amber-200 dark:border-amber-900 bg-white dark:bg-[#131916] px-4 py-3 text-xs font-medium text-[#B45309] dark:text-amber-400 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg('')}
            className="p-0.5 rounded text-[#526056] hover:text-[#141A16] dark:hover:text-[#E6ECE8] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Modals & Drawers */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        db={db}
        onImportDatabase={(imported) => setDb(imported)}
        onResetDatabase={() => {
          setDb(createInitialDatabase());
          setActiveView('dashboard');
        }}
      />

      <CustomSkillModal
        open={customSkillOpen}
        onClose={() => setCustomSkillOpen(false)}
        existingSkills={db.skills}
        onSkillCreated={handleCustomSkillCreated}
        onNotify={setToastMsg}
      />

      <AITeacherDrawer
        key={liveTeacherTopic?.id || 'closed'}
        topic={liveTeacherTopic}
        languageMode={languageMode}
        onClose={() => setTeacherContext(null)}
        onNotify={setToastMsg}
      />
    </div>
  );
}

export default App;
