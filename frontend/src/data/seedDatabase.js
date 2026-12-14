import catalog from './seedCatalog.json';

export const DB_VERSION = 3;

export const CAREER_PATHS = (catalog.paths || []).map((p) => ({
  ...p,
  skillIds: p.skillSlugs || p.skillIds || [],
}));

function normalizeSkill(skill) {
  return {
    id: skill.slug || skill.id,
    slug: skill.slug || skill.id,
    name: skill.name,
    shortLabel: skill.name.length > 22 ? skill.name.slice(0, 20) + '...' : skill.name,
    description: skill.description || '',
    paths: skill.paths || [],
    orderIndex: skill.orderIndex || 99,
    isCustom: Boolean(skill.custom || skill.isCustom),
    topics: (skill.topics || []).map((t, idx) => ({
      ...t,
      orderIndex: t.orderIndex || idx + 1,
      priority: t.priority || t.tag || 'Must-Know',
      tag: t.priority || t.tag || 'Must-Know',
      difficulty: t.difficulty || 'Beginner',
      roundType: t.roundType || 'Theory',
      conceptHinglish: t.conceptHinglish || '',
      spokenScriptHinglish: t.spokenScriptHinglish || '',
      mastered: Boolean(t.mastered),
    })),
    practice: (skill.practice || []).map((p) => ({
      ...p,
      hintHinglish: p.hintHinglish || '',
      solved: Boolean(p.solved),
    })),
    quizzes: (skill.quizzes || []).map((q) => ({
      ...q,
      explanationHinglish: q.explanationHinglish || '',
    })),
  };
}

export function createInitialDatabase() {
  return {
    version: DB_VERSION,
    careerPaths: CAREER_PATHS,
    skills: (catalog.skills || []).map(normalizeSkill),
    progress: {
      activeMode: 'path',
      activePathId: null,
      activePathIds: [],
      languageMode: 'en',
      dailyTarget: 3,
      streak: { count: 0, lastActiveDate: null },
      activityByDate: {},
      quizHistory: {},
      missedQuestions: [],
    },
  };
}

export function normalizeServerSkill(serverSkill, previousSkill) {
  const prevTopics = new Map((previousSkill?.topics || []).map((t) => [t.id, t]));
  const prevPractice = new Map((previousSkill?.practice || []).map((p) => [p.id, p]));

  return {
    id: serverSkill.slug || serverSkill.id,
    slug: serverSkill.slug || serverSkill.id,
    name: serverSkill.name,
    shortLabel:
      serverSkill.name.length > 22
        ? serverSkill.name.slice(0, 20) + '...'
        : serverSkill.name,
    description: serverSkill.description || '',
    paths: serverSkill.paths || [],
    orderIndex: serverSkill.orderIndex || 99,
    isCustom: Boolean(serverSkill.custom || serverSkill.isCustom),
    topics: (serverSkill.topics || []).map((t, idx) => ({
      ...t,
      orderIndex: t.orderIndex || idx + 1,
      priority: t.priority || t.tag || 'Must-Know',
      tag: t.priority || t.tag || 'Must-Know',
      difficulty: t.difficulty || 'Beginner',
      roundType: t.roundType || 'Theory',
      conceptHinglish: t.conceptHinglish || '',
      spokenScriptHinglish: t.spokenScriptHinglish || '',
      mastered: Boolean(prevTopics.get(t.id)?.mastered),
    })),
    practice: (serverSkill.practice || []).map((p) => ({
      ...p,
      hintHinglish: p.hintHinglish || '',
      solved: Boolean(prevPractice.get(p.id)?.solved),
    })),
    quizzes: (serverSkill.quizzes || []).map((q) => ({
      ...q,
      explanationHinglish: q.explanationHinglish || '',
    })),
  };
}
