import { createInitialDatabase, DB_VERSION } from '../data/seedDatabase.js';

export const DB_STORAGE_KEY = 'graspvox_db_v1';
export const THEME_STORAGE_KEY = 'graspvox_theme_v1';
const LEGACY_SAGE_DB_KEY = 'sageprep_db_v1';
const LEGACY_DB_KEY = 'prepforge_db_v2';
const LEGACY_MASTERED_KEY = 'prepforge_mastered_ids_v1';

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
    const raw =
      localStorage.getItem(DB_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_SAGE_DB_KEY) ||
      localStorage.getItem(LEGACY_DB_KEY);
    if (!raw) {
      const legacyRaw = localStorage.getItem(LEGACY_MASTERED_KEY);
      if (legacyRaw) {
        const legacyIds = JSON.parse(legacyRaw);
        if (Array.isArray(legacyIds) && legacyIds.length > 0) {
          seed.skills.forEach((skill) => {
            skill.topics.forEach((t) => {
              if (legacyIds.includes(t.id)) t.mastered = true;
            });
          });
        }
      }
      return seed;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.skills)) return seed;

    const seedSkillMap = new Map(seed.skills.map((s) => [s.id, s]));
    const existingSkillIds = new Set(parsed.skills.map((s) => s.id));
    const mergedSkills = [
      ...parsed.skills.map((s) => {
        const seedSkill = seedSkillMap.get(s.id);
        const seedTopicsMap = new Map(
          (seedSkill?.topics || []).map((st) => [st.id, st])
        );
        const seedPracticeMap = new Map(
          (seedSkill?.practice || []).map((sp) => [sp.id, sp])
        );
        const seedQuizMap = new Map(
          (seedSkill?.quizzes || []).map((sq) => [sq.id, sq])
        );

        return {
          ...s,
          topics: (s.topics || []).map((t) => {
            const st = seedTopicsMap.get(t.id);
            const mergedCross = (t.crossQuestions || []).map((c, idx) => ({
              ...c,
              aHinglish:
                c.aHinglish || st?.crossQuestions?.[idx]?.aHinglish || '',
            }));
            return {
              conceptHinglish: st?.conceptHinglish || '',
              spokenScriptHinglish: st?.spokenScriptHinglish || '',
              crossQuestions: [],
              mastered: false,
              ...t,
              // Backfill empty Hinglish fields from updated starter seed
              ...(t.conceptHinglish ? {} : { conceptHinglish: st?.conceptHinglish || '' }),
              ...(t.spokenScriptHinglish
                ? {}
                : { spokenScriptHinglish: st?.spokenScriptHinglish || '' }),
              crossQuestions: mergedCross,
            };
          }),
          practice: (s.practice || []).map((p) => {
            const sp = seedPracticeMap.get(p.id);
            return {
              hintHinglish: sp?.hintHinglish || '',
              solved: false,
              ...p,
              ...(p.hintHinglish ? {} : { hintHinglish: sp?.hintHinglish || '' }),
            };
          }),
          quizzes: (s.quizzes || []).map((q) => {
            const sq = seedQuizMap.get(q.id);
            return {
              explanationHinglish: sq?.explanationHinglish || '',
              ...q,
              ...(q.explanationHinglish
                ? {}
                : { explanationHinglish: sq?.explanationHinglish || '' }),
            };
          }),
        };
      }),
      ...seed.skills.filter((s) => !existingSkillIds.has(s.id)),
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

export function recordDailyActivity(progress, delta) {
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
        quizzesCompleted: Math.max(0, prev.quizzesCompleted + (delta.quizzesCompleted || 0)),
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

export function validateImportedDatabase(candidate) {
  if (!candidate || typeof candidate !== 'object') {
    throw new Error('Invalid JSON object.');
  }
  if (!Array.isArray(candidate.skills)) {
    throw new Error('Missing "skills" array in backup JSON.');
  }
  for (const s of candidate.skills) {
    if (!s.id || !s.name || !Array.isArray(s.topics)) {
      throw new Error(`Invalid skill format for "${s?.name || 'unknown'}".`);
    }
  }
  return candidate;
}
