# ORBIT (`orbit-ai`)

**Personal AI Intelligence & Learning Platform**  
*Stay informed. Understand deeply. Think ahead.*

- **Live App (Vercel PWA)**: https://orbit-ai-neon.vercel.app/
- **Backend API & Swagger Docs (Render)**: https://orbit-ai-api-6mst.onrender.com/docs
- **Repository**: https://github.com/Vaibhav-CD/orbit_ai

---

## Overview

**ORBIT** combines an automated AI newsroom, a structured deep-learning studio, a tool discovery directory, weekly intelligence synthesis, and a gamified personal knowledge base into a space-themed full-stack web application and installable mobile PWA.

### Core Modules

1. **Orbital Command Dashboard (`/`)**
   - Interactive **Three.js 3D WebGL Earth & Orbiting Satellites** visualization with floating 3D AI domain badges.
   - Today's AI Briefing, top developments with signal scores, trending technologies, research breakthroughs, new model releases, featured tools, recommended study module, and daily progress bar.
2. **Global Jargon Level (`Beginner` | `Intermediate` | `Expert`)**
   - Available across the sidebar and mobile drawer; dynamically adapts briefing language, article summaries, Learning Studio explanations, and AI Research Assistant responses.
3. **AI Newsroom (`/newsroom`)**
   - Tracks 10 AI categories with search, date filters (`24h`, `7d`, `30d`, `all`), importance/recency sorting, source attribution, and on-demand live RSS/arXiv ingestion (`POST /api/pipeline/ingest`) with URL & title-similarity deduplication.
4. **Learning Studio (`/studio` & `/studio/[id]`)**
   - **9 structured sections**: *What happened?*, *Why does it matter?*, *Technical deep dive*, *First-principles explanation*, *Mathematical foundations*, *Practical applications*, *Limitations*, *What should I learn next?*, and *Knowledge check* (interactive quiz).
   - **AI Research Assistant** for follow-up questions tailored to the selected Jargon Level.
5. **AI Tool Explorer (`/tools`)**
   - Filterable directory across 8 categories (ML frameworks, inference engines, LLM APIs, agent frameworks, coding assistants, image/video tools, open-source projects, developer tools).
6. **Weekly Intelligence Report (`/reports`)**
   - 8-section synthesis explicitly distinguishing **Factual Report** items from **AI Forecast** items.
7. **My Knowledge Base (`/knowledge`)**
   - Continuous **Daily Streak** & **Best Streak** tracking across reading, studying, bookmarking, glossary edits, and quizzes.
   - **XP & Rank Tiers** (`Cadet` → `Orbital Analyst` → `Signal Architect` → `Mission Specialist` → `Chief AI Strategist`).
   - **Daily 60s AI Blitz**: 5-question timed sprint to test AI domain recall and extend your streak.
   - Recharts 7/14-day activity chart, bookmarks, completed modules, and a personal AI glossary.

---

## Architecture & Tech Stack

- **Frontend (`frontend/`)**: Next.js (App Router), TypeScript, Tailwind CSS, Three.js (`three`), Recharts, Lucide Icons, `@supabase/supabase-js`, PWA (`manifest.webmanifest` + `sw.js`).
- **Backend (`backend/`)**: Python 3.13, FastAPI, SQLAlchemy 2.0, `psycopg[binary]`, APScheduler, `httpx`, `feedparser`, `beautifulsoup4`.
- **Database & Auth**: **Supabase PostgreSQL** + **Supabase Auth** (multi-user JWT verification isolating per-user streaks, XP, bookmarks, progress, and glossary), with zero-config SQLite fallback for local development.
- **AI Intelligence Engine**: Modular `LLMProvider` abstraction supporting `openai`, `anthropic`, `gemini`, and `mock` (Demo Mode when no `LLM_API_KEY` is configured).

---

## Install as a Mobile App (PWA)

1. Open **https://orbit-ai-neon.vercel.app/** on your phone.
2. **iOS (Safari)**: Tap **Share** → **Add to Home Screen**.
3. **Android (Chrome)**: Tap **Install App** (or menu → **Add to Home Screen**).

---

## Local Development

### 1. Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```
API docs: `http://localhost:8000/docs`

### 2. Frontend
```powershell
cd frontend
npm install
npm run dev
```
App URL: `http://localhost:3000`

### 3. Environment Variables
See [`.env.example`](.env.example) for all configuration options:
- `DATABASE_URL` (defaults to `sqlite:///./orbit.db`; use Supabase PostgreSQL URI in production)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `LLM_PROVIDER` (`mock` | `openai` | `anthropic` | `gemini`), `LLM_API_KEY`, `LLM_MODEL`
- `NEXT_PUBLIC_API_URL`, `CORS_ORIGINS`

---

## Verification

- **Backend API Tests**:
  ```powershell
  backend\.venv\Scripts\pytest.exe backend\tests\test_api.py -v
  ```
- **Frontend Typecheck & Production Build**:
  ```powershell
  frontend\node_modules\.bin\tsc.cmd -p frontend\tsconfig.json --noEmit
  npm --prefix frontend run build
  ```
