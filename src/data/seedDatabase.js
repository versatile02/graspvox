import { coreJavaTopics } from './coreJava.js';
import { springBootTopics } from './springBoot.js';
import { sqlDbmsTopics } from './sqlDbms.js';
import { dsaTopics } from './dsa.js';
import { projectTopics } from './projects.js';
import { HINGLISH_STARTER_MAP } from './hinglishTranslations.js';

export const DB_VERSION = 2;

export const CAREER_PATHS = [
  {
    id: 'java-full-stack',
    name: 'Java Full Stack',
    tagline: 'Core Java -> Spring Boot -> SQL -> React -> DSA -> Projects',
    skillIds: ['core-java', 'spring-boot', 'sql-dbms', 'react-basics', 'dsa', 'projects'],
  },
  {
    id: 'mern-stack',
    name: 'MERN Stack',
    tagline: 'JavaScript ES6+ -> React.js -> Node & Express -> MongoDB -> DSA -> Projects',
    skillIds: ['javascript-es6', 'react-basics', 'node-express', 'mongodb', 'dsa', 'projects'],
  },
  {
    id: 'backend',
    name: 'Backend Developer',
    tagline: 'Core Java -> Spring Boot -> SQL & PostgreSQL -> Node.js -> DSA -> Projects',
    skillIds: ['core-java', 'spring-boot', 'sql-dbms', 'node-express', 'dsa', 'projects'],
  },
  {
    id: 'frontend',
    name: 'Frontend Developer',
    tagline: 'JavaScript ES6+ -> React.js -> TypeScript & UI -> DSA -> Projects',
    skillIds: ['javascript-es6', 'react-basics', 'typescript-ui', 'dsa', 'projects'],
  },
  {
    id: 'ai-ml',
    name: 'AI / ML Engineer',
    tagline: 'Python & ML -> NLP & GenAI / LLMs -> SQL & Data -> DSA -> Projects',
    skillIds: ['python-ml', 'nlp-genai', 'sql-dbms', 'dsa', 'projects'],
  },
];

import {
  coreJavaPractice,
  coreJavaQuizzes,
  springBootPractice,
  springBootQuizzes,
  sqlDbmsPractice,
  sqlDbmsQuizzes,
  dsaPractice,
  dsaQuizzes,
  projectPractice,
  projectQuizzes,
} from './starterPracticeAndQuizzes.js';

function normalizeTopics(topics) {
  return topics.map((t) => {
    const h = HINGLISH_STARTER_MAP[t.id] || {};
    const crossH = h.crossAnswersHinglish || [];
    return {
      id: t.id,
      title: t.title,
      tag: t.tag,
      concept: t.concept,
      conceptHinglish: h.conceptHinglish || '',
      codeSnippet: t.code || '',
      codeLanguage: t.codeLanguage || 'java',
      spokenScript: t.spokenScript,
      spokenScriptHinglish: h.spokenScriptHinglish || '',
      crossQuestions: (t.followUps || []).map((f, idx) => ({
        q: f.q,
        a: f.a,
        aHinglish: crossH[idx] || '',
      })),
      mastered: false,
    };
  });
}

export function createInitialDatabase() {
  const skills = [
    {
      id: 'core-java',
      name: 'Core Java',
      shortLabel: 'Core Java',
      description: 'JVM internals, OOP, HashMap, Java 8 Streams & Concurrency',
      paths: ['java-full-stack', 'backend'],
      isCustom: false,
      topics: normalizeTopics(coreJavaTopics),
      practice: coreJavaPractice,
      quizzes: coreJavaQuizzes,
    },
    {
      id: 'spring-boot',
      name: 'Spring Boot & REST APIs',
      shortLabel: 'Spring Boot',
      description: 'IoC/DI, Layered Architecture, DTOs, JPA, Validation & JWT',
      paths: ['java-full-stack', 'backend'],
      isCustom: false,
      topics: normalizeTopics(springBootTopics),
      practice: springBootPractice,
      quizzes: springBootQuizzes,
    },
    {
      id: 'sql-dbms',
      name: 'SQL, PostgreSQL & DBMS',
      shortLabel: 'SQL & DBMS',
      description: 'Joins, Window Functions, B-Tree Indexing, ACID & Isolation',
      paths: ['java-full-stack', 'backend', 'ai-ml'],
      isCustom: false,
      topics: normalizeTopics(sqlDbmsTopics),
      practice: sqlDbmsPractice,
      quizzes: sqlDbmsQuizzes,
    },
    {
      id: 'dsa',
      name: 'DSA & Coding Patterns',
      shortLabel: 'DSA Patterns',
      description: 'Top 15 Java patterns for 30-min live coding rounds',
      paths: ['java-full-stack', 'mern-stack', 'backend', 'frontend', 'ai-ml'],
      isCustom: false,
      topics: normalizeTopics(dsaTopics),
      practice: dsaPractice,
      quizzes: dsaQuizzes,
    },
    {
      id: 'projects',
      name: 'Project Defense Scripts',
      shortLabel: 'Projects',
      description: 'Walkthrough scripts & tricky follow-ups for your projects',
      paths: ['java-full-stack', 'mern-stack', 'backend', 'frontend', 'ai-ml'],
      isCustom: false,
      topics: normalizeTopics(projectTopics),
      practice: projectPractice,
      quizzes: projectQuizzes,
    },
    // Career-path modules ready for 1-click Gemini AI population
    {
      id: 'react-basics',
      name: 'React.js & Hooks',
      shortLabel: 'React.js',
      description: 'Virtual DOM, Hooks (useState/useEffect), Context API & State Patterns',
      paths: ['java-full-stack', 'mern-stack', 'frontend'],
      isCustom: false,
      topics: [],
      practice: [],
      quizzes: [],
    },
    {
      id: 'javascript-es6',
      name: 'JavaScript (ES6+ & Async)',
      shortLabel: 'JavaScript',
      description: 'Closures, Event Loop, Promises, async/await, Hoisting & Prototypes',
      paths: ['mern-stack', 'frontend'],
      isCustom: false,
      topics: [],
      practice: [],
      quizzes: [],
    },
    {
      id: 'node-express',
      name: 'Node.js & Express APIs',
      shortLabel: 'Node & Express',
      description: 'Event Loop, Middleware, JWT Auth, BullMQ Queues & Error Handling',
      paths: ['mern-stack', 'backend'],
      isCustom: false,
      topics: [],
      practice: [],
      quizzes: [],
    },
    {
      id: 'mongodb',
      name: 'MongoDB & Mongoose',
      shortLabel: 'MongoDB',
      description: 'Document Modeling, Indexes, Aggregation Pipeline & Schema Trade-offs',
      paths: ['mern-stack'],
      isCustom: false,
      topics: [],
      practice: [],
      quizzes: [],
    },
    {
      id: 'typescript-ui',
      name: 'TypeScript & Modern CSS',
      shortLabel: 'TypeScript',
      description: 'Interfaces vs Types, Generics, Responsive Grid/Flexbox & Accessibility',
      paths: ['frontend'],
      isCustom: false,
      topics: [],
      practice: [],
      quizzes: [],
    },
    {
      id: 'python-ml',
      name: 'Python & ML Fundamentals',
      shortLabel: 'Python & ML',
      description: 'Pandas/NumPy, Bias-Variance, PyTorch/Scikit-Learn & Model Evaluation',
      paths: ['ai-ml'],
      isCustom: false,
      topics: [],
      practice: [],
      quizzes: [],
    },
    {
      id: 'nlp-genai',
      name: 'NLP, RAG & GenAI / LLMs',
      shortLabel: 'NLP & GenAI',
      description: 'TF-IDF, Transformers, Embeddings, RAG Pipelines & LLM Evaluation',
      paths: ['ai-ml'],
      isCustom: false,
      topics: [],
      practice: [],
      quizzes: [],
    },
  ];

  return {
    version: DB_VERSION,
    careerPaths: CAREER_PATHS,
    skills,
    progress: {
      activeMode: 'path', // 'path' | 'custom'
      activePathId: 'java-full-stack',
      languageMode: 'en', // 'en' | 'hinglish'
      dailyTarget: { topicsGoal: 3, quizzesGoal: 1 },
      quizHistory: {},
      activityLog: {},
    },
  };
}
