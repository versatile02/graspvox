# Graspvox

> **Grasp the concept. Speak with clarity.**

Graspvox is a distraction-free, AI-assisted technical interview preparation platform designed to help developers understand core concepts deeply, rehearse concise 45–60 second spoken answers, practice hands-on coding problems, and test recall with shuffled assessments.

---

## Core Features

- **Two Preparation Modes:**
  - **Career Paths:** Curated tracks for **Java Full Stack**, **MERN Stack**, **Backend Developer**, **Frontend Developer**, and **AI / ML Engineer** with ordered roadmaps.
  - **Custom Skills ("+ Prep Any Skill"):** Generate complete 4-stage modules on demand for any topic (e.g., `Docker`, `System Design`, `Redis`, `AWS`) via Gemini `gemini-3.5-flash-lite`.
- **Full 4-Stage Learning Loop:**
  1. **Understand:** Beginner-friendly explanations, syntax-highlighted snippets with 1-click copy, and a context-aware **AI Teacher** drawer.
  2. **Speak:** Polished 45–60 second English interview scripts with a built-in rehearsal stopwatch and expandable **Cross-Questions & Traps**.
  3. **Practice:** Practical interview coding and architecture challenges with hints and clean solutions.
  4. **Test:** Fisher-Yates shuffled quizzes (both question order and answer options), instant explanations, and AI quiz generation (`Easy` / `Medium` / `Interview-Level`).
- **EN / Hinglish Toggle & Caching:** Switch explanations, practice hints, and quiz explanations between English and Romanized Hinglish (keeping technical terms in English). Translations cache directly in `localStorage`.
- **Readiness & Streak Tracker:** Tracks Overall Readiness %, Path Completion %, per-skill quiz accuracy, Weak Areas (`< 60%` quiz scores or unmastered Must-Know topics), daily streak, and 7-day activity history, with **Export / Import JSON** backup.
- **30-Min Interview Simulator:** Timed mock interview mode pulling shuffled questions across populated modules.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Lucide Icons
- **AI Integration:** Google Gemini API (`gemini-3.5-flash-lite` with strict JSON responses)
- **Persistence:** Browser `localStorage` JSON database with Export / Import backup

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and add your Google AI Studio Gemini key:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_GEMINI_API_KEY=your_api_key_here
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
