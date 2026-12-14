import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { normalizeServerSkill } from '../data/seedDatabase.js';
import {
  clearAuthToken,
  fetchCatalog,
  fetchCurrentUser,
  fetchDashboard,
  getAuthToken,
  saveAuthToken,
  setUnauthorizedHandler,
  syncHiddenCustomSkills,
  syncQuizAttempt,
  syncTopicProgress,
  updateSelectedPath,
} from '../services/api.js';
import {
  applyServerCatalog,
  applyServerDashboard,
  loadDatabase,
  recordDailyActivity,
  saveDatabase,
  THEME_STORAGE_KEY,
} from '../utils/storage.js';
import { createInitialDatabase } from '../data/seedDatabase.js';

const GraspvoxContext = createContext(null);

export function GraspvoxProvider({ children }) {
  const [db, setDb] = useState(() => loadDatabase());
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getAuthToken()));
  const [loadingCatalog, setLoadingCatalog] = useState(true);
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

  const closeAuth = useCallback(() => {
    setAuthModal({ open: false, reason: '' });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      setUser(null);
      setAuthModal({ open: true, reason: msg });
    });
  }, []);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        const catalog = await fetchCatalog();
        if (active && catalog) {
          setDb((prev) => applyServerCatalog(prev, catalog));
        }
      } catch {
        // Offline or backend waking up: bundled seedCatalog.json keeps working seamlessly
      } finally {
        if (active) setLoadingCatalog(false);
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
        } finally {
          if (active) setAuthChecking(false);
        }
      } else if (active) {
        setAuthChecking(false);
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
      // Non-fatal; local preview remains intact
    }
  }, []);

  const handleLogout = useCallback(() => {
    clearAuthToken();
    setUser(null);
    setToastMsg('Signed out. Browsing in Guest Preview Mode.');
  }, []);

  const toggleLanguageMode = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        languageMode: prev.progress.languageMode === 'hinglish' ? 'en' : 'hinglish',
      },
    }));
  }, []);

  const togglePathEnrollment = useCallback(
    async (pathId) => {
      let nextActiveId = pathId;
      setDb((prev) => {
        const current = Array.isArray(prev.progress.activePathIds)
          ? prev.progress.activePathIds
          : [];
        const exists = current.includes(pathId);
        const nextList = exists
          ? current.filter((id) => id !== pathId)
          : [...current, pathId];
        nextActiveId = exists ? nextList[0] || null : pathId;
        return {
          ...prev,
          progress: {
            ...prev.progress,
            activePathIds: nextList,
            activePathId: nextActiveId,
          },
        };
      });
      if (user && nextActiveId) {
        try {
          await updateSelectedPath(nextActiveId);
        } catch {
          // Non-blocking sync
        }
      }
    },
    [user]
  );

  const ensurePathEnrolled = useCallback(
    (prevProgress, skillId, explicitPathId = null) => {
      const current = Array.isArray(prevProgress.activePathIds)
        ? prevProgress.activePathIds
        : [];
      const candidateIds = explicitPathId
        ? [explicitPathId]
        : db.careerPaths
            .filter((p) => (p.skillIds || []).includes(skillId))
            .map((p) => p.id)
            .slice(0, 1);
      if (candidateIds.length === 0) return prevProgress;

      const merged = [...current];
      for (const pid of candidateIds) {
        if (pid && !merged.includes(pid)) merged.push(pid);
      }
      return {
        ...prevProgress,
        activePathIds: merged,
        activePathId: prevProgress.activePathId || merged[0] || null,
      };
    },
    [db.careerPaths]
  );

  const selectPath = useCallback(
    async (pathId) => {
      setDb((prev) => {
        const current = Array.isArray(prev.progress.activePathIds)
          ? prev.progress.activePathIds
          : [];
        const merged = current.includes(pathId) ? current : [...current, pathId];
        return {
          ...prev,
          progress: {
            ...prev.progress,
            activePathId: pathId,
            activePathIds: merged,
          },
        };
      });
      if (user) {
        try {
          await updateSelectedPath(pathId);
        } catch {
          // Non-blocking sync
        }
      }
    },
    [user]
  );

  const trackLastVisited = useCallback((skill, topic) => {
    if (!skill) return;
    setDb((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        lastVisited: {
          skillSlug: skill.id,
          skillName: skill.name,
          topicId: topic?.id || prev.progress?.lastVisited?.topicId || '',
          topicTitle: topic?.title || prev.progress?.lastVisited?.topicTitle || '',
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const handleSkillUpdated = useCallback((serverSkill) => {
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
  }, []);

  const handleCustomSkillCreated = useCallback(
    (newSkill) => {
      let nextHiddenToSync = null;
      setDb((prev) => {
        const exists = prev.skills.some((s) => s.id === newSkill.id);
        const prevHidden = Array.isArray(prev.progress.hiddenCustomSkillIds)
          ? prev.progress.hiddenCustomSkillIds
          : [];
        const nextHidden = prevHidden.filter((id) => id !== newSkill.id);
        if (nextHidden.length !== prevHidden.length) {
          nextHiddenToSync = nextHidden;
        }
        return {
          ...prev,
          skills: exists
            ? prev.skills.map((s) => (s.id === newSkill.id ? newSkill : s))
            : [...prev.skills, newSkill],
          progress: {
            ...prev.progress,
            activeMode: 'custom',
            hiddenCustomSkillIds: nextHidden,
          },
        };
      });
      if (user && nextHiddenToSync) {
        syncHiddenCustomSkills(nextHiddenToSync).catch(() => {});
      }
    },
    [user]
  );

  const removeCustomSkillFromLearning = useCallback(
    (skillId) => {
      let nextHiddenToSync = null;
      setDb((prev) => {
        const prevHidden = Array.isArray(prev.progress.hiddenCustomSkillIds)
          ? prev.progress.hiddenCustomSkillIds
          : [];
        if (prevHidden.includes(skillId)) return prev;
        const nextHidden = [...prevHidden, skillId];
        nextHiddenToSync = nextHidden;
        return {
          ...prev,
          progress: {
            ...prev.progress,
            hiddenCustomSkillIds: nextHidden,
          },
        };
      });
      if (user && nextHiddenToSync) {
        syncHiddenCustomSkills(nextHiddenToSync).catch(() => {});
      }
    },
    [user]
  );

  const toggleMastered = useCallback(
    async (skillId, topicId, forceValue) => {
      if (!user) {
        requireAuth('Sign in (free) to save topic mastery and track your interview streak.');
        return;
      }

      let targetValue = true;
      let capturedSkill = null;
      let capturedTopic = null;
      const prevSnapshot = db;

      setDb((prev) => {
        let delta = 0;
        const skills = prev.skills.map((s) => {
          if (s.id !== skillId) return s;
          capturedSkill = s;
          return {
            ...s,
            topics: s.topics.map((t) => {
              if (t.id !== topicId) return t;
              capturedTopic = t;
              targetValue = forceValue !== undefined ? forceValue : !t.mastered;
              if (targetValue !== t.mastered) delta = targetValue ? 1 : -1;
              return { ...t, mastered: targetValue };
            }),
          };
        });

        const baseProgress =
          delta > 0
            ? recordDailyActivity(prev.progress, { topicsMastered: 1 })
            : prev.progress;

        const enrolledProgress =
          targetValue && capturedSkill
            ? ensurePathEnrolled(baseProgress, capturedSkill.id)
            : baseProgress;

        const progress =
          capturedSkill && capturedTopic
            ? {
                ...enrolledProgress,
                lastVisited: {
                  skillSlug: capturedSkill.id,
                  skillName: capturedSkill.name,
                  topicId: capturedTopic.id,
                  topicTitle: capturedTopic.title,
                  updatedAt: new Date().toISOString(),
                },
              }
            : enrolledProgress;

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
    },
    [db, requireAuth, user]
  );

  const togglePracticeSolved = useCallback(
    async (skillId, practiceId) => {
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
        const baseProgress = becameSolved
          ? recordDailyActivity(prev.progress, { practiceSolved: 1 })
          : prev.progress;
        const progress = nextVal
          ? ensurePathEnrolled(baseProgress, skillId)
          : baseProgress;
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
    },
    [db, requireAuth, user]
  );

  const recordQuizAnswer = useCallback((skillId, skillName, quizItem, isCorrect) => {
    if (!quizItem?.id) return;
    setDb((prev) => {
      const existing = Array.isArray(prev.progress.missedQuestions)
        ? prev.progress.missedQuestions
        : [];
      const filtered = existing.filter(
        (m) => !(m.skillId === skillId && m.quizId === quizItem.id)
      );
      const nextMissed = isCorrect
        ? filtered
        : [
            {
              skillId,
              skillName,
              quizId: quizItem.id,
              question: quizItem.question,
              explanation: quizItem.explanation || '',
              missedAt: new Date().toISOString(),
            },
            ...filtered,
          ].slice(0, 40);

      return {
        ...prev,
        progress: {
          ...prev.progress,
          missedQuestions: nextMissed,
        },
      };
    });
  }, []);

  const recordQuizResult = useCallback(
    async (skillId, score, total) => {
      const pct = total ? Math.round((score / total) * 100) : 0;
      setDb((prev) => {
        const old = prev.progress.quizHistory?.[skillId] || {
          attempts: 0,
          totalScore: 0,
          totalQuestions: 0,
          bestScorePct: 0,
        };
        const updatedProgress = ensurePathEnrolled(
          recordDailyActivity(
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
          ),
          skillId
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
    },
    [requireAuth, user]
  );

  const importDatabase = useCallback((parsed) => {
    setDb(parsed);
    setToastMsg('Backup JSON imported.');
  }, []);

  const resetDatabase = useCallback(() => {
    setDb(createInitialDatabase());
    setToastMsg('Reset to default curriculum.');
  }, []);

  const liveTeacherSkill = teacherContext
    ? db.skills.find((s) => s.id === teacherContext.skillId) || null
    : null;
  const liveTeacherTopic = liveTeacherSkill
    ? liveTeacherSkill.topics.find((t) => t.id === teacherContext.topicId) || null
    : null;

  const value = useMemo(
    () => ({
      db,
      user,
      authChecking,
      loadingCatalog,
      darkMode,
      setDarkMode,
      languageMode: db.progress.languageMode || 'en',
      toggleLanguageMode,
      authModal,
      requireAuth,
      closeAuth,
      handleAuthenticated,
      handleLogout,
      selectPath,
      togglePathEnrollment,
      trackLastVisited,
      handleSkillUpdated,
      handleCustomSkillCreated,
      removeCustomSkillFromLearning,
      toggleMastered,
      togglePracticeSolved,
      recordQuizAnswer,
      recordQuizResult,
      importDatabase,
      resetDatabase,
      teacherContext,
      setTeacherContext,
      liveTeacherSkill,
      liveTeacherTopic,
      toastMsg,
      setToastMsg,
    }),
    [
      db,
      user,
      authChecking,
      loadingCatalog,
      darkMode,
      toggleLanguageMode,
      authModal,
      requireAuth,
      closeAuth,
      handleAuthenticated,
      handleLogout,
      selectPath,
      togglePathEnrollment,
      trackLastVisited,
      handleSkillUpdated,
      handleCustomSkillCreated,
      removeCustomSkillFromLearning,
      toggleMastered,
      togglePracticeSolved,
      recordQuizAnswer,
      recordQuizResult,
      importDatabase,
      resetDatabase,
      teacherContext,
      liveTeacherSkill,
      liveTeacherTopic,
      toastMsg,
    ]
  );

  return <GraspvoxContext.Provider value={value}>{children}</GraspvoxContext.Provider>;
}

export function useGraspvox() {
  const ctx = useContext(GraspvoxContext);
  if (!ctx) throw new Error('useGraspvox must be used inside GraspvoxProvider');
  return ctx;
}
