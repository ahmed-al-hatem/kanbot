# Kanbot API

Express 5 + TypeScript. Postgres (Neon in production, embedded PGlite locally). JWT auth. AI assistant through any OpenAI-compatible API, with a free built-in mock.

```bash
npm install
cp .env.example .env
npm run seed     # reset DB: demo@kanbot.dev / password123 (2 projects, 3 sprints, 24 todos); production: empty DB only
npm run dev      # http://localhost:4000/api (auto-reload)
npm run smoke    # end-to-end test of every endpoint on a temp DB
npm run typecheck
```

- **API reference:** [docs/IMPLEMENTATION-PLAN.en.md §4](../docs/IMPLEMENTATION-PLAN.en.md#4-backend-api-design)
- **Types (the contract):** [`src/types/api.ts`](src/types/api.ts). Copy this file into the frontend.
- **Data:** Postgres. Set `DATABASE_URL` to use a real server (Neon); leave it empty to use embedded PGlite in `data/pglite` (no install needed). Delete that folder or re-seed to start fresh. Schema: [`src/db/migrations.ts`](src/db/migrations.ts), applied on startup.
- **Smoke test on Postgres:** `SMOKE_DATABASE_URL=<empty database> npm run smoke` (it creates users there; use a Neon dev branch, never `main`).

## AI configuration

| `.env` | Behaviour |
|---|---|
| `AI_API_KEY` empty (default) | **Mock mode**: rule-based answers, instant, free, offline. `GET /api/ai/status` → `{ "mode": "mock" }` |
| `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` set | **Real LLM** via `POST {AI_BASE_URL}/chat/completions` (OpenRouter, Groq, Gemini, Ollama… see `.env.example`) |

The server validates everything the model returns: enums are coerced, story points are snapped to 1/2/3/5/8/13, sprint plans only contain real backlog ids within capacity. If the model returns unusable JSON for todos or a plan, the mock result is used instead. AI routes are limited to 20 requests per minute per user.

## Structure

```
src/
├── app.ts / index.ts        # express app, routes mounting, startup
├── config/env.ts            # validated environment
├── types/api.ts             # API contract (shared with the client)
├── db/                      # client.ts (pg / PGlite), migrations.ts, repo.ts (all SQL), records.ts
├── services/board.service.ts# ownership checks, ordering, sprint stats, serializers
├── routes/                  # auth, projects, todos, sprints, ai (+ zod schemas)
├── ai/                      # client.ts (OpenAI-compatible fetch), assistant.service.ts (real + mock)
├── middleware/              # auth, validation, errors, request logger
├── lib/                     # jwt, password hashing, errors
└── scripts/                 # seed.ts, smoke.ts
```
