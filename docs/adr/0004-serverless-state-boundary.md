# ADR 0004: Serverless State Boundary & Deployment Profiles

## Status
Accepted

## Context
Deploying monorepo full-stack web applications to edge/serverless platforms (such as Vercel) requires explicit boundaries between stateful and stateless services. 

FastAPI applications deployed as serverless functions have ephemeral lifespans:
- Containers terminate after handling requests or idling.
- Local disk storage (such as `/tmp/aeropulse.db`) is volatile and is reset on cold starts.
- Long-lived background threads and persistent in-memory rate-limiting dictionaries are not shared across serverless instances.

## Decision
We define 3 explicit, fully documented deployment profiles:

### Profile A: Local Containerized Stack (Docker Compose)
- **Target**: Local developer testing and offline evaluation.
- **Components**: PostgreSQL 16 container, Redis 7 container, one-shot Alembic migration container, FastAPI backend, Vite/Nginx frontend.
- **Ports**: Frontend exposed on 80, backend on 8000. PostgreSQL and Redis remain on internal isolated network `aeropulse-network`.

### Profile B: Standalone Managed Cloud (Render / Railway / Fly.io / AWS)
- **Target**: Production high-availability deployments.
- **Components**: Containerized FastAPI backend connected to managed PostgreSQL (e.g., Supabase, Neon, AWS RDS) and managed Redis (Upstash, AWS ElastiCache). Static frontend deployed to CDN (Vercel, Netlify, Cloudflare Pages).
- **Persistence**: ACID-compliant, persistent relational storage with Alembic migration CI gates.

### Profile C: Serverless Monorepo (Vercel)
- **Target**: Rapid zero-ops preview environments.
- **Frontend**: Built static SPA (`frontend/dist`) distributed globally via Vercel Edge Network.
- **Backend API**: Python ASGI serverless function (`api/index.py`) routing requests under `/api/*`.
- **Database Requirement**: Must connect to an external managed PostgreSQL via `DATABASE_URL`. If SQLite fallback is selected for demo purposes, local changes in `/tmp` are treated as non-durable and will reset on cold boot.

## Consequences
- Eliminates architectural confusion between local development, standalone servers, and edge serverless.
- Operators have unambiguous documentation on what features require managed databases.
