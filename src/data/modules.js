import { coreJavaTopics } from './coreJava.js';
import { springBootTopics } from './springBoot.js';
import { sqlDbmsTopics } from './sqlDbms.js';
import { dsaTopics } from './dsa.js';
import { projectTopics } from './projects.js';

export const SKILL_MODULES = [
  {
    id: 'core-java',
    label: 'Core Java',
    shortLabel: 'Core Java',
    description: 'JVM internals, OOP, HashMap, Java 8 Streams & Concurrency',
    accent: 'amber',
    topics: coreJavaTopics,
  },
  {
    id: 'spring-boot',
    label: 'Spring Boot & REST APIs',
    shortLabel: 'Spring Boot',
    description: 'IoC/DI, Layered Architecture, DTOs, JPA, Validation & JWT',
    accent: 'emerald',
    topics: springBootTopics,
  },
  {
    id: 'sql-dbms',
    label: 'SQL, PostgreSQL & DBMS',
    shortLabel: 'SQL & DBMS',
    description: 'Joins, Window Functions, B-Tree Indexing, ACID & Isolation',
    accent: 'sky',
    topics: sqlDbmsTopics,
  },
  {
    id: 'dsa',
    label: 'DSA & Coding Patterns',
    shortLabel: 'DSA Patterns',
    description: 'Top 15 Java patterns for 30-min live coding rounds',
    accent: 'violet',
    topics: dsaTopics,
  },
  {
    id: 'projects',
    label: 'Project Defense Scripts',
    shortLabel: 'Projects',
    description: 'Walkthrough scripts & tricky follow-ups for your projects',
    accent: 'rose',
    topics: projectTopics,
  },
];

export const ALL_TOPICS = SKILL_MODULES.flatMap((mod) =>
  mod.topics.map((topic) => ({
    ...topic,
    moduleId: mod.id,
    moduleLabel: mod.label,
  }))
);
