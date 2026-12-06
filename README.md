# ORBIT (`orbit-ai`)

**Personal AI Intelligence & Learning Platform**  
*Stay informed. Understand deeply. Think ahead.*

- **Live App (Vercel PWA)**: https://orbit-ai-neon.vercel.app/
- **Backend API & Swagger Docs (Render)**: https://orbit-ai-api-6mst.onrender.com/docs
- **GitHub Repository**: https://github.com/Vaibhav-CD/orbit_ai

---

## What is ORBIT?

**ORBIT** combines an automated AI newsroom, a structured multi-level Learning Studio, an AI tool directory, weekly intelligence reports, and a gamified personal knowledge base into a space-themed full-stack web application and installable mobile PWA.

```
┌─────────────────────────────────────────────────────────────────────────┐
│  Frontend (Next.js App Router + TypeScript + Tailwind + Three.js + PWA) │
│  Hosted on Vercel  ──►  https://orbit-ai-neon.vercel.app                │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTPS + Supabase JWT Bearer Token
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  Backend (FastAPI + SQLAlchemy 2.0 + APScheduler + RSS/arXiv Pipeline)  │
│  Hosted on Render  ──►  https://orbit-ai-api-6mst.onrender.com          │
└───────────┬───────────────────────────────────────┬─────────────────────┘
            │                                       │
            ▼                                       ▼
┌───────────────────────────┐         ┌───────────────────────────────────┐
│  Supabase PostgreSQL      │         │  Modular LLM Engine               │
│  & Supabase Auth          │         │  OpenAI | Anthropic | Gemini      │
│  (Multi-user persistence) │         │  (Demo Mode fallback if unset)    │
└───────────────────────────┘         └───────────────────────────────────┘
```

---

## Application Modules

| Route | Module | What it provides |
| :--- | :--- | :--- |
| `/` | **Orbital Home** | Interactive Three.js 3D WebGL Earth, orbiting satellites, and floating AI domain badges with quick-launch cards to every module. |
| `/dashboard` | **Command Briefing** | Today's AI briefing, top developments with signal scores, trending technologies, research breakthroughs, new model releases, featured tools, recommended study, and daily progress. |
| `/newsroom` | **AI Newsroom** | 10 AI categories with search, date filters (`24h`, `7d`, `30d`, `all`), importance/recency sorting, source attribution, and on-demand RSS/arXiv ingestion with deduplication. |
| `/studio` & `/studio/[id]` | **Learning Studio** | 9-section deep dives (*What happened?*, *Why does it matter?*, *Technical deep dive*, *First principles*, *Math foundations*, *Practical applications*, *Limitations*, *What to learn next*, *Knowledge check* quiz) + interactive **AI Research Assistant**. |
| `/tools` | **AI Tool Explorer** | Filterable directory across 8 categories (ML frameworks, inference engines, LLM APIs, agent frameworks, coding assistants, media tools, OSS projects, dev tools). |
| `/reports` | **Weekly Report** | 8-section intelligence synthesis explicitly separating **Factual Report** items from **AI Forecast** items. |
| `/knowledge` | **Knowledge Base** | Continuous **Daily Streak** & **Best Streak**, **XP & Rank Tiers** (`Cadet` → `Chief AI Strategist`), **Daily 60s AI Blitz** timed sprint, 14-day Recharts activity chart, bookmarks, completed modules, and personal AI glossary. |

### Global Controls
- **Jargon Level (`Beginner` | `Intermediate` | `Expert`)**: Available in the sidebar and mobile drawer; dynamically adapts briefing language, article summaries, Learning Studio explanations, and AI Research Assistant responses.
- **Multi-User Auth**: Sign up / sign in via **Supabase Auth** in the sidebar to isolate your personal streaks, XP, bookmarks, progress, and glossary in **Supabase PostgreSQL**.

---

## Install as a Mobile App (PWA)

1. Open **https://orbit-ai-neon.vercel.app/** on your phone.
2. **iOS (Safari)**: Tap **Share** → **Add to Home Screen**.
3. **Android (Chrome)**: Tap **Install App** (or menu → **Add to Home Screen**).

---

## Project Structure

```text
ORBIT/
├── backend/
│   ├── app/
│   │   ├── auth.py                 # Supabase JWT verification (with guest fallback)
│   │   ├── config.py               # Pydantic settings & Postgres URL normalization
│   │   ├── database.py             # SQLAlchemy engine & session management
│   │   ├── main.py                 # FastAPI app, CORS, lifespan & APScheduler
│   │   ├── models.py               # Article, LearningModule, Tool, Report, User data models
│   │   ├── schemas.py              # Pydantic request/response schemas
│   │   ├── routers/api.py          # REST API endpoints (/api/*)
│   │   └── services/
│   │       ├── ingestion.py        # RSS & arXiv Atom ingestion + deduplication
│   │       ├── intelligence.py     # Categorization, scoring, learning & Q&A engine
│   │       ├── llm_provider.py     # OpenAI / Anthropic / Gemini / Mock abstraction
│   │       └── seed_data.py        # Initial clearly-labelled demo dataset
│   ├── tests/test_api.py           # Pytest API test suite
│   └── requirements.txt
├── frontend/
│   ├── public/                     # PWA icons (192x192, 512x512) & service worker (sw.js)
│   └── src/
│       ├── app/                    # Next.js App Router pages & manifest.ts
│       ├── components/             # AppShell, OrbitalTelemetryGraphic, LearningStudioView, etc.
│       └── lib/                    # API client, Supabase client, TypeScript types
├── render.yaml                     # Render Blueprint for backend deployment
├── .env.example                    # Environment variable template
└── README.md
```

---

## Key API Endpoints

- `GET /api/health` — Service status, Demo Mode flag, and active LLM provider
- `GET /api/dashboard?level=beginner|intermediate|expert` — Briefing & dashboard aggregates
- `GET /api/articles` — Search, category, date range, and importance/recency filtering
- `GET /api/learning/{article_id}?level=...` — 9-section Learning Studio module
- `POST /api/learning/ask` — Follow-up Q&A with the AI Research Assistant
- `POST /api/pipeline/ingest` — Trigger live RSS & arXiv Atom ingestion
- `GET /api/tools` — AI Tool Explorer directory
- `GET /api/reports/weekly` & `POST /api/reports/weekly/generate` — Weekly Intelligence Reports
- `GET /api/knowledge`, `GET/POST/DELETE /api/bookmarks`, `GET/POST/DELETE /api/glossary`
- `GET /api/challenge/daily` & `POST /api/challenge/submit` — Daily 60s AI Blitz

---

## Local Development

### 1. Backend (`backend/`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```
API docs: `http://localhost:8000/docs`

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
App URL: `http://localhost:3000`

---

## Environment Variables

Copy `.env.example` for local overrides. Production uses these variables on Render and Vercel:

| Variable | Service | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | Backend | SQLite (`sqlite:///./orbit.db`) locally, or Supabase PostgreSQL URI in production |
| `SUPABASE_URL` | Backend | Supabase Project URL for JWT verification |
| `SUPABASE_ANON_KEY` | Backend | Supabase `anon` key |
| `LLM_PROVIDER` | Backend | `mock` (Demo Mode), `openai`, `anthropic`, or `gemini` |
| `LLM_API_KEY` | Backend | API key for the chosen LLM provider |
| `LLM_MODEL` | Backend | Optional model override |
| `CORS_ORIGINS` | Backend | Allowed frontend origins (e.g. `https://orbit-ai-neon.vercel.app`) |
| `NEXT_PUBLIC_API_URL` | Frontend | Backend base URL (`http://localhost:8000` or Render URL) |
| `NEXT_PUBLIC_SUPABASE_URL` | Frontend | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Frontend | Supabase `anon` key |

---

## Verification

- **Backend tests**:
  ```powershell
  backend\.venv\Scripts\pytest.exe backend\tests\test_api.py -v
  ```
- **Frontend typecheck & production build**:
  ```powershell
  frontend\node_modules\.bin\tsc.cmd -p frontend\tsconfig.json --noEmit
  npm --prefix frontend run build
  ```
