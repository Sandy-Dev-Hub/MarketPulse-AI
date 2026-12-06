# MarketPulse AI

> **Educational project only. Nothing here is investment advice.**

**Beyond Numbers. Into Intelligence.** — An AI-powered financial intelligence terminal for Indian (NSE) and US stocks, built as an 8-week capstone project.

## Architecture

```
Provider (Live | Delayed | Replay)
  -> Ingestion (clean, validate, timestamp)
  -> PostgreSQL + pgvector + Redis
  -> Analytics (indicators, ML, anomalies, sentiment)
  -> FastAPI REST + WebSocket
  -> Next.js UI + AI Copilot (tools + RAG)
```

## Monorepo Layout

- `apps/web` — Next.js + TypeScript + Tailwind + shadcn/ui
- `apps/api` — FastAPI (Python 3.11+) + ML/analytics + providers
- `packages` — Shared packages (reserved)
- `docs/learning` — Phase-by-phase engineering & learning notes
- `docker-compose.yml` — Local Postgres (`pgvector`), Redis, API, and Web

## Quickstart (Local Dev without Docker)

### Backend (`apps/api`)
```bash
cd apps/api
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
python scripts/seed.py
uvicorn app.main:app --reload
```

### Tests
```bash
cd apps/api
pytest -v
```

### Frontend (`apps/web`)
```bash
cd apps/web
npm install
npm run dev
```
