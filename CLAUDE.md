# Job Queue Dashboard — Claude Context

## Project overview

A real-time job queue dashboard frontend built with React 19, TypeScript, Vite, Zustand, TanStack Query, and WebSockets. Connects to the Job Queue API backend. Displays live job status updates, queue metrics with charts, worker load, and provides full job management (submit, cancel, retry). Phase 3 extends the dashboard with AI job pages: document upload, streaming LLM output, and an AI ops cost dashboard.

## Relationship to backend

This is the frontend for the backend in `../job-queue-api`. The two projects are separate repositories but deployed together. The backend runs on port 3000, the frontend on port 5173 (dev) or deployed to Vercel.

- **Phase 1 backend** — job queue API, workers, PostgreSQL
- **Phase 2 frontend** — this repo (Phases 1–2 complete)
- **Phase 3 AI layer** — new pages and components added here; backend AI additions go in `job-queue-api`

## Tech stack

- **Runtime**: Node.js 22+
- **Framework**: React 19
- **Language**: TypeScript (strict mode)
- **Build tool**: Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v7
- **Server state**: TanStack Query v5
- **Client state**: Zustand v5
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Real-time**: Socket.io client
- **Testing**: Vitest + React Testing Library
- **Package manager**: npm

## Project structure

```
src/
├── api/              # Typed API client and endpoint functions
├── components/       # Reusable UI components (design system)
│   ├── ui/           # Primitives: Button, Badge, Card, Modal, Toast
│   └── features/     # Feature components: JobCard, WorkerStatus, MetricChart
│                     # Phase 3: StreamingOutput, DocumentUploader, EvalScoreBadge, CostTracker
├── hooks/            # Custom hooks: useWebSocket, useJobs, useMetrics
│                     # Phase 3: useStream (SSE EventSource for AI job tokens)
├── pages/            # Route-level page components
│   ├── Dashboard/    # Main jobs dashboard
│   ├── Analytics/    # Charts and metrics
│   ├── Workers/      # Worker status page
│   ├── Documents/    # Phase 3: upload, list, search documents
│   ├── AiJobs/       # Phase 3: submit AI jobs, view streaming results
│   └── AiOps/        # Phase 3: cost dashboard, eval scores, model performance
├── store/            # Zustand store slices
│   ├── jobs.store.ts
│   ├── workers.store.ts
│   └── ui.store.ts
├── types/            # Shared TypeScript types mirroring backend models
├── utils/            # formatters, date helpers, cn() class utility
├── router.tsx        # React Router route definitions
└── main.tsx          # App entry point

tests/
├── unit/             # Pure logic and hook tests
└── components/       # React Testing Library component tests
```

## Key architecture decisions

### State management split

- **TanStack Query** owns server state — data fetched from the API (jobs list, metrics, workers). Handles caching, background refetch, pagination, and invalidation.
- **Zustand** owns client state — UI filters, selected jobs, WebSocket connection status, toast notifications. Never put API data in Zustand.
- This separation is intentional and load-bearing. Do not put TanStack Query data into Zustand or vice versa.

### API client pattern

All API calls go through `src/api/client.ts` — a typed fetch wrapper. Endpoint functions live in `src/api/jobs.api.ts`, `src/api/workers.api.ts`, etc. Components never call `fetch()` directly.

### WebSocket pattern

`useWebSocket` hook in `src/hooks/useWebSocket.ts` manages the Socket.io connection. It emits typed events to Zustand store and invalidates TanStack Query cache on job status changes. Components consume Zustand for real-time state, TanStack Query for paginated lists.

### SSE streaming pattern (Phase 3)

`useStream(jobId)` manages an `EventSource` connection to `GET /jobs/:id/stream`. Returns `{ tokens, done, error }`. SSE must connect directly to the backend URL — do **not** proxy SSE through Vite (see Known constraints). The `StreamingOutput` component renders tokens incrementally with a typing cursor.

### Component architecture

- **Pages** — route-level components, compose features, handle page-level data fetching
- **Feature components** — domain-specific (JobCard, WorkerBadge), know about business types
- **UI primitives** — generic (Button, Card, Badge), know nothing about domain types
- Never import feature components into UI primitives

### TypeScript conventions

- All API response types live in `src/types/api.types.ts` — mirror the backend exactly
- Props interfaces named `{ComponentName}Props`
- All event handlers typed explicitly — no `any`
- `cn()` utility from `clsx` + `tailwind-merge` for conditional classes

## Environment variables

```bash
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
```

## Commands

```bash
npm run dev          # Start Vite dev server on port 5173
npm run build        # TypeScript compile + Vite build to dist/
npm run preview      # Preview production build locally
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint check
npm run lint:fix     # ESLint auto-fix
npm test             # Vitest unit + component tests
npm run test:ui      # Vitest with browser UI
npm run test:coverage # Coverage report (80%+ threshold)
```

## Running locally

```bash
# 1. Start the backend first
cd ../job-queue-api
docker-compose up -d
npm run dev        # API on port 3000

# 2. In a new terminal, start the frontend
cd ../job-queue-dashboard
npm install
cp .env.example .env
npm run dev        # Dashboard on port 5173
```

## Pages and routes

```
/               → Dashboard   (jobs list, submit form, live feed)
/analytics      → Analytics   (charts: throughput, success rate, duration)
/workers        → Workers     (active workers, load, heartbeat)

Phase 3:
/documents      → Documents   (upload, list, search documents)
/ai             → AI Jobs     (submit AI jobs, view streaming results)
/ai-ops         → AI Ops      (cost dashboard, eval scores, model performance)
```

## API endpoints consumed

```
GET    /jobs              → paginated job list
POST   /jobs              → submit new job
GET    /jobs/:id          → job detail
DELETE /jobs/:id          → cancel job
POST   /jobs/:id/retry    → retry failed job
GET    /workers           → worker list
GET    /metrics           → queue statistics
GET    /health            → health check

WebSocket events (Socket.io):
job:created     → new job submitted
job:status      → job status changed
job:completed   → job finished successfully
job:failed      → job failed
metrics:update  → queue metrics snapshot
worker:update   → worker status changed

Phase 3 endpoints:
POST   /documents         → upload a document (multipart/form-data)
GET    /documents         → list uploaded documents
GET    /documents/:id     → document detail + chunk count
DELETE /documents/:id     → delete document + all chunks
GET    /jobs/:id/stream   → SSE stream of LLM tokens (direct backend URL — not proxied)
GET    /ai-metrics        → token usage, cost, eval scores, model breakdown
GET    /ai-metrics/daily  → cost and usage grouped by day
```

## Phase 3 components

```
StreamingOutput     — renders tokens as they arrive via EventSource; typing cursor
DocumentUploader    — drag and drop with progress bar + chunk preview
EvalScoreBadge      — faithfulness / relevance / completeness scores (0.0–1.0)
CostTracker         — token usage and estimated cost per job
```

## Design decisions

- Tailwind CSS v4 with CSS variables for theming
- Dark mode via `prefers-color-scheme` media query — no manual toggle needed initially
- Mobile-first responsive — sidebar collapses to bottom nav on mobile
- Toast notifications for job events (completed, failed)
- Optimistic UI for cancel and retry actions
- Recharts for all data visualization — consistent with the tech stack

## Testing conventions

- Unit tests: `tests/unit/` — pure hooks and utilities, no rendering
- Component tests: `tests/components/` — React Testing Library, mock API calls
- Coverage threshold: 80% on all metrics
- MSW (Mock Service Worker) for API mocking in tests

## Known constraints

- Backend must be running for the frontend to work — it has no mock mode by default
- WebSocket reconnects automatically with exponential backoff via Socket.io
- TanStack Query refetches job list every 30 seconds as a fallback if WebSocket drops
- **SSE does not work through the Vite proxy** — `EventSource` for `/jobs/:id/stream` must use the direct backend URL (`http://localhost:3000/jobs/${id}/stream`) in development, not the proxied path

## Progress tracker

### Phase 2 — Dashboard (complete)

- [x] Week 1, Task 1: Vite + React 19 + TypeScript scaffold
- [x] Week 1, Task 2: React Router v7 routing + layouts
- [x] Week 1, Task 3: Design system components
- [x] Week 1, Task 4: Typed API client + TanStack Query setup
- [x] Week 2, Task 5: Zustand store slices
- [x] Week 2, Task 6: TanStack Query hooks for jobs, workers, metrics
- [x] Week 2, Task 7: Optimistic updates for cancel + retry
- [x] Week 2, Task 8: React Hook Form + Zod job submission form
- [x] Week 3, Task 9: Socket.io server on the backend
- [x] Week 3, Task 10: useWebSocket hook + typed events
- [x] Week 3, Task 11: Live job status feed
- [x] Week 3, Task 12: Live metrics via WebSocket
- [x] Week 4, Task 13: Jobs dashboard — full CRUD
- [x] Week 5, Task 14: Analytics page with Recharts
- [x] Week 5, Task 15: Workers page
- [x] Week 6, Task 16: Mobile responsive + dark mode
- [x] Week 6, Task 17: Vitest + React Testing Library tests
- [x] Week 6, Task 18: Deploy to Vercel

### Phase 3 — AI layer (frontend additions)

- [x] Task 14: Streaming UI — useStream hook, token render, typing cursor
- [x] Task 15: Document upload UI — drag and drop, progress, chunk preview
- [x] Task 20: AI ops dashboard — cost, evals, model performance, failure analysis
