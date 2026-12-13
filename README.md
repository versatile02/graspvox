# Graspvox

> **Grasp the concept. Speak with clarity.**

Graspvox is a full-stack technical interview preparation platform designed so even a complete beginner can pick a structured Career Path, learn chronologically from foundational to advanced topics, practice crisp 45–60 second spoken interview answers, solve coding challenges, take Fisher-Yates shuffled quizzes, and track real-time readiness across PostgreSQL.

## Monorepo Structure

```
graspvox/
├── backend/    # Java 17+ / Spring Boot 3 REST API, PostgreSQL JPA, JWT + Google Sign-In, Gemini cache
└── frontend/   # React 18 + Vite + Tailwind CSS v4 SPA
```

## Key Features

- **5 Exhaustive Pre-Seeded Career Paths (0 AI tokens spent):**
  1. **Java Full Stack** *(Flagship)*: Core Java → Java 8 & Multithreading → Spring Boot & REST → Spring Data JPA & Hibernate → Spring Security & JWT → SQL, PostgreSQL & DBMS → React.js Essentials → DSA Patterns → System Design & Project Defense
  2. **Backend Developer**
  3. **MERN Stack**
  4. **Frontend Developer**
  5. **AI / ML Engineer**
- **Chronological Ordering & Rich Filters:** Topics sequenced beginner-to-advanced (`orderIndex`) and filterable by Priority (`Must-Know`, `High-Frequency`, `Tricky / Deep-Dive`), Difficulty (`Beginner`, `Intermediate`, `Advanced`), Round Type (`Theory`, `Coding`, `System Design`, `Project Defense`), and Status (`Unmastered`, `Mastered`, `Weak Areas`), plus Chronological vs. Must-Know First sorting.
- **Zero Token Waste Architecture:** Pre-seeded modular JSON files load automatically into PostgreSQL on startup (`SeedService`). Gemini calls happen strictly on the Spring Boot backend with global PostgreSQL caching for custom skills & Hinglish translations plus per-user daily rate limiting.
- **Auth & Guest Preview:** Browse any pre-seeded career path immediately as a guest, or sign in with **Email / Password** or **Google Sign-In** to sync progress, streaks, quiz accuracy, and AI features.

## Local Quick Start

1. Copy `backend/.env.example` to `backend/.env` (or export environment variables for PostgreSQL, `JWT_SECRET`, `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`).
2. Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_BASE_URL=http://localhost:8080`).
3. Start Backend: `cd backend && mvn spring-boot:run`
4. Start Frontend: `cd frontend && npm install && npm run dev`
