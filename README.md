# Graspvox

> **Grasp the concept. Speak with clarity.**

**Live App:** [graspvox.vercel.app](https://graspvox.vercel.app)  
**Backend API:** [graspvox-backend.onrender.com](https://graspvox-backend.onrender.com/api/skills)

Graspvox is a full-stack technical interview preparation platform designed to take a developer from *"I don't know where to start"* to **interview-ready** across core engineering tracks—without noisy feeds, wall-of-text cheat sheets, or burning AI tokens on fundamentals.

---

## Why Graspvox Exists (Product Vision)

Most interview prep resources fail candidates in two places:

1. **No clear learning order:** Dumping 200 disconnected questions overwhelms beginners who haven't built the prerequisite mental models yet.
2. **Knowing ≠ Explaining:** Understanding a concept silently while reading docs is very different from explaining it clearly in **45–60 seconds** when an interviewer asks *"Walk me through how this works under the hood"* and follows up with production edge cases.

Graspvox is built around a simple conviction: **every topic should teach you how something works, why it breaks in production, and exactly how to articulate it out loud.**

- **Start from zero without skipping fundamentals:** Every Career Path sequences its skills and topics chronologically (`Beginner → Intermediate → Advanced`), while tagging each concept by interview priority (`Must-Know`, `High-Frequency`, `Tricky / Deep-Dive`) and round type (`Theory`, `Coding`, `System Design`, `Project Defense`).
- **Four-stage loop per skill (`Understand → Speak → Practice → Test`):** Read a clear mental model and idiomatic code snippet, rehearse a natural 45–60s English spoken script against a built-in timer, uncover interviewer follow-up traps, solve hands-on challenges, and drill recall with Fisher-Yates shuffled quizzes.
- **Clarity without language barriers:** Switch explanations, practice hints, and quiz rationales between **English** and **Romanized Hinglish** (keeping technical terms in English), while keeping spoken interview scripts in crisp professional English.
- **Distraction-free reading:** Multi-page navigation, one-topic-at-a-time stepper, collapsible sidebar, progressive disclosure for hints/answers, and a responsive mobile workspace keep focus on the concept in front of you.
- **Zero-waste AI architecture:** All 5 predefined career paths are pre-seeded from modular JSON files into PostgreSQL at startup (`$0` AI cost). Gemini is used strictly for custom on-demand skills, extra quizzes, contextual AI Teacher coaching, and uncached Hinglish translations—and every generated skill or translation is cached globally in PostgreSQL so it is never generated twice.

---

## Curriculum Coverage (Pre-Seeded)

| Track | Focus | Skills Included |
| :--- | :--- | :--- |
| **Java Full Stack** *(Flagship)* | End-to-end JVM, Spring, SQL, React & DSA | Core Java & JVM, Java 8+ & Concurrency, Spring Boot & REST, Spring Data JPA & Hibernate, Spring Security & JWT, SQL/PostgreSQL & DBMS, React.js Essentials, DSA Patterns, System Design & Project Defense |
| **Backend Developer** | APIs, persistence, caching & production ops | Core Java, Java 8+ & Concurrency, Spring Boot & REST, Spring Data JPA, Spring Security, SQL & DBMS, Backend Architecture & Ops, DSA Patterns, System Design & Project Defense |
| **MERN Stack** | Deep JS runtime, React, Node & MongoDB | JavaScript Internals, React.js Essentials, Node.js & Express, MongoDB Schema & Aggregation, DSA Patterns, System Design & Project Defense |
| **Frontend Developer** | Browser rendering, JS/TS & machine coding | HTML5/CSS3 & Browser Internals, JavaScript Internals, React.js Essentials, TypeScript for React, Machine Coding & Frontend System Design |
| **AI / ML Engineer** | Python internals, classical ML & RAG systems | Python & Data Foundations, Core ML & Statistics, Deep Learning / LLMs & RAG, System Design & Project Defense |

**Pre-seeded dataset totals:** `5` Career Paths · `19` Modular Skill Files · `247` Chronological Topics · `741` Cross-Questions · `127` Practice Challenges · `239` Shuffled Quiz MCQs.

---

## Core Product Features

- **Multi-Page Workspace:**
  - `/` — Calm landing overview with a logged-in *"Continue where you left off"* resume card.
  - `/paths` & `/paths/:pathId` — Track selector and chronological `Step 1 → Step 2 → ...` skill roadmap.
  - `/skills/:skillSlug` — `max-w-3xl` distraction-free study view with **One at a Time** topic stepper, custom topic picker popover/mobile bottom sheet, collapsible filters/sorting, 4-stage tabs, and slide-over **AI Teacher** drawer.
  - `/custom-prep` — Generate a complete 4-stage module for any topic not in the pre-seeded catalog (checks global PostgreSQL cache first).
  - `/dashboard` — Overall readiness %, active path completion, daily streak & 7-day activity chart, **Weak Areas Detector** (`< 60%` quiz scores and unmastered `Must-Know` topics), skill breakdown, and JSON backup Export/Import.
  - `/simulator` — Timed **30-Min Mock Interview Simulator** pulling randomized prompts across skills with self-grading.
- **Authentication & Guest Preview:** Browse pre-seeded tracks immediately as a guest; sign in with **Email / Password** or **Google Sign-In (OIDC)** to sync mastery, streaks, quiz history, and AI prep to PostgreSQL.

---

## System Architecture

```text
┌────────────────────────────┐         HTTPS / JWT          ┌──────────────────────────────────┐
│   React 18 + Vite SPA      │ ───────────────────────────▶ │   Spring Boot 3.3.5 (Java 17)    │
│   (Vercel · Static CDN)    │ ◀─────────────────────────── │   (Render · Docker Container)    │
└────────────────────────────┘                              └───────────┬────────────┬─────────┘
                                                                        │            │
                                                    JPA / Hibernate     ▼            ▼   REST JSON
                                                           ┌─────────────────┐  ┌────────────────┐
                                                           │   PostgreSQL    │  │  Google Gemini │
                                                           │   (Neon.tech)   │  │  (Fallback +   │
                                                           │   Users, Cache, │  │   JSON Repair) │
                                                           │   Progress      │  └────────────────┘
                                                           └─────────────────┘
```

### Monorepo Structure

```text
graspvox/
├── backend/
│   ├── Dockerfile                                  # Multi-stage Maven + Eclipse Temurin 17 JRE (512 MB tuned)
│   ├── pom.xml                                     # Spring Boot 3.3.5, JPA, Security, JJWT, Google API Client
│   ├── run-backend.cmd                             # Windows local launcher
│   ├── .env.example
│   └── src/
│       ├── main/java/com/graspvox/api/
│       │   ├── config/                             # AppProperties, DotenvEnvironmentPostProcessor, RestClientConfig
│       │   ├── controller/                         # AuthController, PathController, SkillController, ProgressController, AiController
│       │   ├── dto/                                # Request/response records
│       │   ├── entity/                             # UserEntity, SkillEntity, UserProgressEntity, QuizAttemptEntity
│       │   ├── exception/                          # ApiException & GlobalExceptionHandler
│       │   ├── repository/                         # Spring Data JPA repositories
│       │   ├── security/                           # JwtUtil, JwtAuthenticationFilter, SecurityConfig
│       │   └── service/                            # SeedService, SkillService, ProgressService, GeminiService, AiFeatureService
│       └── main/resources/
│           ├── application.properties
│           └── seed/
│               ├── paths.json
│               └── skills/*.json                   # 19 modular skill seed files
└── frontend/
    ├── vercel.json                                 # SPA rewrite rule for client-side routes
    ├── .env.example
    └── src/
        ├── context/GraspvoxContext.jsx             # Global state, auth session, catalog & progress sync
        ├── components/
        │   ├── layout/                             # AppShell, Sidebar (4-link collapsible), MobileNav
        │   ├── study/                              # TopicCard, TopicPicker, PracticePanel, QuizEngine, AITeacherDrawer
        │   └── ui/                                 # GraspvoxLogo, CodeBlock, AuthModal, ModuleSkeleton, ErrorBoundary
        ├── pages/                                  # HomePage, PathsPage, PathRoadmapPage, SkillStudyPage, CustomPrepPage, DashboardPage, SimulatorPage
        ├── services/api.js                         # Fetch client with JWT bearer & 401 handling
        └── utils/                                  # formatText, shuffle, storage
```

---

## Database Schema & API Overview

**PostgreSQL Tables:**
- `users` — Profile, auth provider (`LOCAL` / `GOOGLE`), `selected_path`, streak tracking, and daily AI request counter.
- `skills` — Normalized `slug`, `paths`, `order_index`, `is_custom`, and `content_json` (topics, snippets, scripts, practice, quizzes, and cached Hinglish translations).
- `user_progress` — Per-user `(user_id, skill_slug, topic_id)` mastery and solved practice state.
- `quiz_attempts` — Per-user quiz scores, question totals, and accuracy history.

**Key REST Endpoints:**
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `GET /api/auth/me`
- `GET /api/paths`, `GET /api/skills`, `GET /api/skills/{slug}`, `POST /api/skills/generate` *(cache-first + Gemini fallback)*
- `GET /api/progress/dashboard`, `POST /api/progress/topic`, `POST /api/progress/quiz-attempt`
- `POST /api/ai/quiz`, `POST /api/ai/translate-hinglish`, `POST /api/ai/teacher`
- `GET /api/health`

---

## Tech Stack

- **Backend:** Java 17+, Spring Boot 3.3.5, Spring Data JPA (Hibernate), Spring Security (Stateless JWT + BCrypt + Google ID Token verification), PostgreSQL
- **Frontend:** React 18, Vite 6, React Router DOM, Tailwind CSS v4, Lucide Icons
- **AI Integration:** Google Gemini (`gemini-3.5-flash-lite` with automatic model fallback, 95s read timeout, and lenient JSON extraction/repair)
- **Deployment:** Neon (PostgreSQL) · Render (Docker Backend) · Vercel (Frontend)

---

## Local Setup

### Prerequisites
- Java 17+ (`JAVA_HOME` configured) & Maven 3.9+
- Node.js 18+
- A PostgreSQL database (local PostgreSQL or free [Neon.tech](https://neon.tech) instance)
- Google Gemini API key (and optional Google OAuth 2.0 Web Client ID for Google Sign-In)

### 1. Backend (`/backend`)
```bash
cd backend
cp .env.example .env
```
Fill in `backend/.env`:
```env
DATABASE_URL=jdbc:postgresql://HOST:5432/graspvox?sslmode=require
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_password
JWT_SECRET=replace-with-at-least-32-random-characters
JWT_EXPIRATION_MS=604800000
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
CORS_ALLOWED_ORIGINS=http://localhost:5173
AI_DAILY_LIMIT=25
PORT=8080
```
Run tests and start the server (`SeedService` seeds all paths and skills on startup):
```bash
mvn test
mvn spring-boot:run
```
*(On Windows, you can also run `.\run-backend.cmd` after `mvn -DskipTests package`.)*

### 2. Frontend (`/frontend`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Configure `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8080
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```
Open `http://localhost:5173`. Production build check:
```bash
npm run build
```

---

## Deployment Notes

- **Backend (Render / Docker):** Deploy with Root Directory `backend`. [Dockerfile](backend/Dockerfile) constrains JVM heap and metaspace (`-Xms128m -Xmx280m -XX:MaxMetaspaceSize=110m -XX:+UseSerialGC`) to fit reliably inside 512 MB free containers. Set `CORS_ALLOWED_ORIGINS` to your deployed frontend URL (no trailing `/`).
- **Frontend (Vercel):** Deploy with Root Directory `frontend` and Framework Preset `Vite`. Set `VITE_API_BASE_URL` and `VITE_GOOGLE_CLIENT_ID` as **Config** environment variables, and add your deployed origin under **Authorized JavaScript origins** in Google Cloud Console.
