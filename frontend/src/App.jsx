import { useCallback, useEffect, useMemo, useState } from 'react';
import { SearchX, AlertCircle, X, ShieldAlert } from 'lucide-react';
import { createInitialDatabase, normalizeServerSkill } from './data/seedDatabase.js';
import {
  loadDatabase,
  saveDatabase,
  recordDailyActivity,
  applyServerCatalog,
  applyServerDashboard,
  THEME_STORAGE_KEY,
} from './utils/storage.js';
import {
  clearAuthToken,
  fetchCatalog,
  fetchCurrentUser,
  fetchDashboard,
  getAuthToken,
  saveAuthToken,
  setUnauthorizedHandler,
  syncQuizAttempt,
  syncTopicProgress,
  updateSelectedPath,
} from './services/api.js';
import { Sidebar } from './components/Sidebar.jsx';
import { TopBar } from './components/TopBar.jsx';
import { DashboardOverview } from './components/DashboardOverview.jsx';
import { SkillWorkspace } from './components/SkillWorkspace.jsx';
import { TopicCard } from './components/TopicCard.jsx';
import { SimulatorMode } from './components/SimulatorMode.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { CustomSkillModal } from './components/CustomSkillModal.jsx';
import { AITeacherDrawer } from './components/AITeacherDrawer.jsx';
import { AuthModal } from './components/AuthModal.jsx';

export function App() {
  const [db, setDb] = useState(() => loadDatabase());
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [unmasteredOnly, setUnmasteredOnly] = useState(false);
  const [mustKnowOnly, setMustKnowOnly] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customSkillOpen, setCustomSkillOpen] = useState(false);
  const [authModal, setAuthModal] = useState({ open: false, reason: '' });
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

  const requireAuth = useCallback((reason) => {
    setAuthModal({ open: true, reason: reason || '' });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      setUser(null);
      setAuthModal({ open: true, reason: msg });
    });
  }, []);

  // Load PostgreSQL seeded catalog & restore JWT session if present
  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        const catalog = await fetchCatalog();
        if (active && catalog) {
          setDb((prev) => applyServerCatalog(prev, catalog));
        }
      } catch {
        // Offline / backend cold start: fallback seamlessly to bundled seedCatalog.json
      }

      if (getAuthToken()) {
        try {
          const [profile, dashboard] = await Promise.all([
            fetchCurrentUser(),
            fetchDashboard(),
          ]);
          if (active) {
            setUser(profile);
            setDb((prev) => applyServerDashboard(prev, dashboard));
          }
        } catch {
          clearAuthToken();
        }
      }
    };

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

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

  const handleAuthenticated = useCallback(async (auth) => {
    saveAuthToken(auth.token);
    setUser(auth.user);
    setToastMsg(`Welcome, ${auth.user.name}! Progress & streaks synced.`);
    try {
      const [catalog, dashboard] = await Promise.all([fetchCatalog(), fetchDashboard()]);
      setDb((prev) => applyServerDashboard(applyServerCatalog(prev, catalog), dashboard));
    } catch {
      // Non-fatal; local preview stays intact
    }
  }, []);

  const handleLogout = () => {
    clearAuthToken();
    setUser(null);
    setToastMsg('Signed out. Browsing in Guest Preview Mode.');
  };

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

  const selectPath = async (pathId) => {
    setDb((prev) => ({
      ...prev,
      progress: { ...prev.progress, activePathId: pathId },
    }));
    if (user) {
      try {
        await updateSelectedPath(pathId);
      } catch {
        // Ignore non-blocking sync issue
      }
    }
  };

  const handleSkillUpdated = (serverSkill) => {
    if (!serverSkill) return;
    setDb((prev) => {
      const slug = serverSkill.slug || serverSkill.id;
      const existing = prev.skills.find((s) => s.id === slug);
      const updated = normalizeServerSkill(serverSkill, existing);
      const exists = Boolean(existing);
      return {
        ...prev,
        skills: exists
          ? prev.skills.map((s) => (s.id === slug ? updated : s))
          : [...prev.skills, updated],
      };
    });
  };

  const toggleMastered = async (skillId, topicId, forceValue) => {
    if (!user) {
      requireAuth('Sign in (free) to save topic mastery and track your interview streak.');
      return;
    }

    let targetValue = true;
    const prevSnapshot = db;

    setDb((prev) => {
      let delta = 0;
      const skills = prev.skills.map((s) => {
        if (s.id !== skillId) return s;
        return {
          ...s,
          topics: s.topics.map((t) => {
            if (t.id !== topicId) return t;
            targetValue = forceValue !== undefined ? forceValue : !t.mastered;
            if (targetValue !== t.mastered) delta = targetValue ? 1 : -1;
            return { ...t, mastered: targetValue };
          }),
        };
      });

      const progress =
        delta > 0
          ? recordDailyActivity(prev.progress, { topicsMastered: 1 })
          : prev.progress;

      return { ...prev, skills, progress };
    });

    try {
      const res = await syncTopicProgress({
        skillSlug: skillId,
        topicId,
        mastered: targetValue,
      });
      setDb((prev) => ({
        ...prev,
        progress: {
          ...prev.progress,
          streak: { ...prev.progress.streak, count: res.currentStreak },
        },
      }));
    } catch (err) {
      setDb(prevSnapshot);
      setToastMsg(err.message);
    }
  };

  const togglePracticeSolved = async (skillId, practiceId) => {
    if (!user) {
      requireAuth('Sign in (free) to save solved practice challenges to your profile.');
      return;
    }

    let nextVal = true;
    const prevSnapshot = db;

    setDb((prev) => {
      let becameSolved = false;
      const skills = prev.skills.map((s) => {
        if (s.id !== skillId) return s;
        return {
          ...s,
          practice: (s.practice || []).map((p) => {
            if (p.id !== practiceId) return p;
            nextVal = !p.solved;
            if (nextVal) becameSolved = true;
            return { ...p, solved: nextVal };
          }),
        };
      });
      const progress = becameSolved
        ? recordDailyActivity(prev.progress, { practiceSolved: 1 })
        : prev.progress;
      return { ...prev, skills, progress };
    });

    try {
      const res = await syncTopicProgress({
        skillSlug: skillId,
        topicId: practiceId,
        practiceSolved: nextVal,
      });
      setDb((prev) => ({
        ...prev,
        progress: {
          ...prev.progress,
          streak: { ...prev.progress.streak, count: res.currentStreak },
        },
      }));
    } catch (err) {
      setDb(prevSnapshot);
      setToastMsg(err.message);
    }
  };

  const handleCustomSkillCreated = (newSkill) => {
    setDb((prev) => {
      const exists = prev.skills.some((s) => s.id === newSkill.id);
      return {
        ...prev,
        skills: exists
          ? prev.skills.map((s) => (s.id === newSkill.id ? newSkill : s))
          : [...prev.skills, newSkill],
        progress: { ...prev.progress, activeMode: 'custom' },
      };
    });
    setSearchQuery('');
    setActiveView(newSkill.id);
  };

  const recordQuizResult = async (skillId, score, total) => {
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
              attempts: (old.attempts || 0) + 1,
              totalScore: (old.totalScore || 0) + score,
              totalQuestions: (old.totalQuestions || 0) + total,
              lastScorePct: pct,
              bestScorePct: Math.max(old.bestScorePct || 0, pct),
              lastAttemptAt: new Date().toISOString(),
            },
          },
        },
        { quizzesCompleted: 1 }
      );
      return { ...prev, progress: updatedProgress };
    });

    if (!user) {
      requireAuth(`You scored ${pct}%! Sign in to save quiz accuracy & update weak-area tracking.`);
      return;
    }

    try {
      await syncQuizAttempt({ skillSlug: skillId, score, totalQuestions: total });
    } catch (err) {
      setToastMsg(err.message);
    }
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
        if (mustKnowOnly && (t.priority || t.tag) !== 'Must-Know') return false;
        return (
          t.title.toLowerCase().includes(q) ||
          t.concept.toLowerCase().includes(q) ||
          (t.conceptHinglish || '').toLowerCase().includes(q) ||
          t.spokenScript.toLowerCase().includes(q) ||
          (t.priority || t.tag || '').toLowerCase().includes(q) ||
          t.skillName.toLowerCase().includes(q)
        );
      });
  }, [isSearching, searchQuery, db.skills, unmasteredOnly, mustKnowOnly]);

  const liveTeacherSkill = teacherContext
    ? db.skills.find((s) => s.id === teacherContext.skillId) || null
    : null;
  const liveTeacherTopic = liveTeacherSkill
    ? liveTeacherSkill.topics.find((t) => t.id === teacherContext.topicId) || null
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
          user={user}
          onOpenAuth={() => requireAuth('')}
          onLogout={handleLogout}
        />

        {!user && (
          <div className="bg-[#F3F6F4] dark:bg-[#131916] border-b border-[#E2E8E4] dark:border-[#222C26] px-4 sm:px-6 py-2">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#526056] dark:text-[#96A59B]">
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                <span>
                  <strong className="text-[#141A16] dark:text-[#E6ECE8]">Guest Preview Mode</strong> —
                  Explore all 5 pre-seeded Career Paths freely. Sign in to sync progress, quizzes & AI skills.
                </span>
              </span>
              <button
                type="button"
                onClick={() => requireAuth('')}
                className="font-semibold text-[#15803D] dark:text-[#34D399] hover:underline cursor-pointer"
              >
                Sign in or create free account
              </button>
            </div>
          </div>
        )}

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
                        user={user}
                        onRequireAuth={requireAuth}
                        onToggleMastered={toggleMastered}
                        onSkillUpdated={handleSkillUpdated}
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
                quizHistory={db.progress.quizHistory}
                languageMode={languageMode}
                unmasteredOnly={unmasteredOnly}
                mustKnowOnly={mustKnowOnly}
                user={user}
                onRequireAuth={requireAuth}
                onToggleMastered={toggleMastered}
                onTogglePracticeSolved={togglePracticeSolved}
                onSkillUpdated={handleSkillUpdated}
                onRecordQuizResult={recordQuizResult}
                onOpenTeacher={(t) =>
                  setTeacherContext({ skillId: activeSkill.id, topicId: t.id })
                }
                onNotify={setToastMsg}
              />
            ) : null}
          </div>
        </main>
      </div>

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border border-[#BBF7D0] dark:border-[#1E3A2B] bg-white dark:bg-[#131916] px-4 py-3 text-xs font-medium text-[#15803D] dark:text-[#34D399] flex items-center gap-2.5 shadow-sm">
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
        activePathId={db.progress.activePathId}
        existingSkills={db.skills}
        user={user}
        onRequireAuth={requireAuth}
        onSkillCreated={handleCustomSkillCreated}
        onNotify={setToastMsg}
      />

      <AuthModal
        open={authModal.open}
        reason={authModal.reason}
        onClose={() => setAuthModal({ open: false, reason: '' })}
        onAuthenticated={handleAuthenticated}
      />

      <AITeacherDrawer
        key={liveTeacherTopic?.id || 'closed'}
        topic={liveTeacherTopic}
        skillName={liveTeacherSkill?.name}
        languageMode={languageMode}
        user={user}
        onRequireAuth={requireAuth}
        onClose={() => setTeacherContext(null)}
      />
    </div>
  );
}

export default App;
