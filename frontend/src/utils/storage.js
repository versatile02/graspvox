import {
  createInitialDatabase,
  DB_VERSION,
  normalizeServerSkill,
} from '../data/seedDatabase.js';

export const DB_STORAGE_KEY = 'graspvox_db_v3';
export const THEME_STORAGE_KEY = 'graspvox_theme_v1';
const LEGACY_V1_KEY = 'graspvox_db_v1';

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadDatabase() {
  const seed = createInitialDatabase();
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY) || localStorage.getItem(LEGACY_V1_KEY);
    if (!raw) return seed;

    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.skills)) return seed;

    const oldMasteredIds = new Set();
    const oldSolvedIds = new Set();
    const customSkills = [];

    for (const s of parsed.skills) {
      if (s.isCustom) customSkills.push(s);
      for (const t of s.topics || []) {
        if (t.mastered) oldMasteredIds.add(t.id);
      }
      for (const p of s.practice || []) {
        if (p.solved) oldSolvedIds.add(p.id);
      }
    }

    const seedIds = new Set(seed.skills.map((s) => s.id));
    const mergedSkills = [
      ...seed.skills.map((skill) => ({
        ...skill,
        topics: skill.topics.map((t) => ({
          ...t,
          mastered: t.mastered || oldMasteredIds.has(t.id),
        })),
        practice: skill.practice.map((p) => ({
          ...p,
          solved: p.solved || oldSolvedIds.has(p.id),
        })),
      })),
      ...customSkills.filter((cs) => !seedIds.has(cs.id)),
    ];

    return {
      version: DB_VERSION,
      careerPaths: seed.careerPaths,
      skills: mergedSkills,
      progress: {
        ...seed.progress,
        ...(parsed.progress || {}),
      },
    };
  } catch {
    return seed;
  }
}

export function saveDatabase(db) {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyServerCatalog(prevDb, catalog) {
  if (!catalog || !Array.isArray(catalog.skills)) return prevDb;
  const prevMap = new Map(prevDb.skills.map((s) => [s.id, s]));

  const careerPaths =
    Array.isArray(catalog.paths) && catalog.paths.length > 0
      ? catalog.paths.map((p) => ({
          ...p,
          skillIds: p.skillSlugs || p.skillIds || [],
        }))
      : prevDb.careerPaths;

  const skills = catalog.skills.map((srv) =>
    normalizeServerSkill(srv, prevMap.get(srv.slug || srv.id))
  );

  return {
    ...prevDb,
    careerPaths,
    skills,
  };
}

export function applyServerDashboard(prevDb, dashboard) {
  if (!dashboard) return prevDb;
  const masteredMap = dashboard.masteredMap || {};
  const practiceSolvedMap = dashboard.practiceSolvedMap || {};

  const skills = prevDb.skills.map((s) => {
    const slug = s.slug || s.id;
    return {
      ...s,
      topics: (s.topics || []).map((t) => ({
        ...t,
        mastered: Boolean(masteredMap[`${slug}::${t.id}`]),
      })),
      practice: (s.practice || []).map((p) => ({
        ...p,
        solved: Boolean(practiceSolvedMap[`${slug}::${p.id}`]),
      })),
    };
  });

  const quizHistory = {};
  for (const row of dashboard.skillBreakdown || []) {
    if (row.averageQuizAccuracy != null) {
      quizHistory[row.skillSlug] = {
        attempts: 1,
        lastScorePct: Math.round(row.averageQuizAccuracy),
        bestScorePct: Math.round(row.averageQuizAccuracy),
      };
    }
  }
  for (const a of dashboard.recentAttempts || []) {
    const prev = quizHistory[a.skillSlug] || {
      attempts: 0,
      lastScorePct: Math.round(a.accuracyPercent),
      bestScorePct: Math.round(a.accuracyPercent),
    };
    quizHistory[a.skillSlug] = {
      attempts: Math.max(prev.attempts, 1),
      lastScorePct: Math.round(a.accuracyPercent),
      bestScorePct: Math.max(prev.bestScorePct || 0, Math.round(a.accuracyPercent)),
      lastAttemptAt: a.attemptedAt,
    };
  }

  const nextActivityLog = { ...(prevDb.progress.activityLog || {}) };
  if (Array.isArray(dashboard.last7DaysActivity)) {
    for (const day of dashboard.last7DaysActivity) {
      if (!day?.date) continue;
      nextActivityLog[day.date] = {
        topicsMastered: day.topicsMastered ?? 0,
        practiceSolved: day.practiceSolved ?? 0,
        quizzesCompleted: day.quizzesCompleted ?? 0,
      };
    }
  }
  if (
    dashboard.todayTopicsMastered !== undefined ||
    dashboard.todayPracticeSolved !== undefined ||
    dashboard.todayQuizzesCompleted !== undefined
  ) {
    const todayKey = getTodayKey();
    const prevToday = nextActivityLog[todayKey] || {};
    nextActivityLog[todayKey] = {
      topicsMastered: Math.max(
        prevToday.topicsMastered ?? 0,
        dashboard.todayTopicsMastered ?? 0
      ),
      practiceSolved: Math.max(
        prevToday.practiceSolved ?? 0,
        dashboard.todayPracticeSolved ?? 0
      ),
      quizzesCompleted: Math.max(
        prevToday.quizzesCompleted ?? 0,
        dashboard.todayQuizzesCompleted ?? 0
      ),
    };
  }

  return {
    ...prevDb,
    skills,
    progress: {
      ...prevDb.progress,
      activePathId:
        prevDb.progress.activePathId ?? dashboard.selectedPath ?? null,
      activePathIds: Array.isArray(prevDb.progress.activePathIds)
        ? prevDb.progress.activePathIds
        : [],
      hiddenCustomSkillIds: Array.isArray(dashboard.hiddenCustomSkills)
        ? dashboard.hiddenCustomSkills
        : Array.isArray(prevDb.progress.hiddenCustomSkillIds)
          ? prevDb.progress.hiddenCustomSkillIds
          : [],
      activityLog: nextActivityLog,
      streak: {
        ...prevDb.progress.streak,
        count: dashboard.currentStreak ?? prevDb.progress.streak?.count ?? 0,
      },
      quizHistory,
    },
  };
}

export function recordDailyActivity(progress, delta = {}) {
  const today = getTodayKey();
  const prev = progress.activityLog?.[today] || {
    topicsMastered: 0,
    practiceSolved: 0,
    quizzesCompleted: 0,
  };
  return {
    ...progress,
    activityLog: {
      ...(progress.activityLog || {}),
      [today]: {
        topicsMastered: Math.max(0, prev.topicsMastered + (delta.topicsMastered || 0)),
        practiceSolved: Math.max(0, prev.practiceSolved + (delta.practiceSolved || 0)),
        quizzesCompleted: Math.max(
          0,
          prev.quizzesCompleted + (delta.quizzesCompleted || 0)
        ),
      },
    },
  };
}

export function getLast7DaysActivity(activityLog = {}) {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    const entry = activityLog[key] || {
      topicsMastered: 0,
      practiceSolved: 0,
      quizzesCompleted: 0,
    };
    const totalActions =
      entry.topicsMastered + entry.practiceSolved + entry.quizzesCompleted;
    days.push({
      key,
      label: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      ...entry,
      totalActions,
    });
  }
  return days;
}

export function calculateStreak(activityLog = {}) {
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const dt = new Date(cursor);
    dt.setDate(cursor.getDate() - i);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const entry = activityLog[key];
    const active =
      entry &&
      entry.topicsMastered + entry.practiceSolved + entry.quizzesCompleted > 0;

    if (active) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function validateImportedDatabase(json) {
  if (!json || typeof json !== 'object' || !Array.isArray(json.skills)) {
    throw new Error('Invalid JSON structure: expected a "skills" array.');
  }
  const seed = createInitialDatabase();
  return {
    version: DB_VERSION,
    careerPaths: Array.isArray(json.careerPaths) ? json.careerPaths : seed.careerPaths,
    skills: json.skills,
    progress: {
      ...seed.progress,
      ...(json.progress || {}),
    },
  };
}
