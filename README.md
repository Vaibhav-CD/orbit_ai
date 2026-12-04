# ORBIT (`orbit-ai`)
**Personal AI Intelligence & Learning Platform**  
*Stay informed. Understand deeply. Think ahead.*

ORBIT combines a curated AI newsroom, an automated RSS/arXiv intelligence pipeline, a 9-section multi-level Learning Studio with an interactive AI assistant, an AI Tool Explorer, Weekly Intelligence Reports (separating factual reporting from AI forecasts), and a personal Knowledge Base.

---

## Architecture

- **Frontend (`frontend/`)**: Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Lucide Icons.
- **Backend (`backend/`)**: Python, FastAPI, SQLAlchemy, APScheduler, `httpx`, `feedparser`, `beautifulsoup4`.
- **Database**: SQLite (`orbit.db`) out of the box for zero-config local persistence; configurable to PostgreSQL (`DATABASE_URL`) for production.
- **AI Intelligence Engine**: Modular `LLMProvider` abstraction supporting `openai`, `anthropic`, `gemini`, and `mock` (clearly-labelled **Demo Mode** when no API key is set).

---

## Quick Start

### 1. Configure Environment
Copy `.env.example` to `backend/.env` (optional — works out of the box in Demo Mode):
```bash
cp .env.example backend/.env
```
To enable live LLM synthesis and Q&A, set `LLM_PROVIDER` (`openai` | `anthropic` | `gemini`) and `LLM_API_KEY` in `backend/.env`.

### 2. Run the FastAPI Backend
```powershell
cd backend
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://localhost:8000/docs`.

### 3. Run the Next.js Frontend
```powershell
cd frontend
npm run dev
```
Open `http://localhost:3000`.

---

## Key Features

1. **Dashboard (`/`)**: Today's AI Briefing, top developments with impact scores, trending technologies, research breakthroughs, new models, featured tools, personalized learning recommendation, and daily learning progress.
2. **AI Newsroom (`/newsroom`)**: Tracks 10 AI categories with search, date filters, importance/recency sorting, source attribution, and live RSS/arXiv feed ingestion with deduplication.
3. **Learning Studio (`/studio` & `/studio/[id]`)**:
   - 9 structured sections: *What happened?*, *Why does it matter?*, *Technical deep dive*, *First-principles explanation*, *Mathematical foundations*, *Practical applications*, *Limitations*, *What should I learn next?*, and *Knowledge check* (quiz).
   - 3 explanation depths: **Beginner**, **Intermediate**, **Advanced**.
   - Interactive **AI Research Assistant** for follow-up questions.
4. **AI Tool Explorer (`/tools`)**: Searchable directory across 8 tool categories with pricing notes, features, use cases, official site, and documentation links.
5. **Weekly Intelligence Report (`/reports`)**: 8-section intelligence synthesis clearly distinguishing **Factual Report** items from **AI Forecast** items.
6. **My Knowledge Base (`/knowledge`)**: Bookmarks, completed module history, personal AI glossary, daily streak counter, and 7-day Recharts activity visualization.

---

## Verification

- Backend tests: `backend\.venv\Scripts\pytest.exe backend\tests\test_api.py -v`
- Frontend production build: `npm --prefix frontend run build`
