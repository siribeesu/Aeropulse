# ADR 0001: Database Persistence Strategy (SQLite vs Managed PostgreSQL)

## Status
Accepted

## Context
AeroPulse requires persistence for user profiles, saved diurnal routine plans, verified community incident reports, audit logs, and verified commute impact records. 

Different deployment targets have conflicting persistence requirements:
- **Local Developer Workflow**: Developers require a zero-configuration, instant setup without needing to install or run heavy container services locally.
- **Production High Availability & Horizontal Scaling**: Horizontally scaled container clusters or multi-instance deployments require a shared, ACID-compliant relational database with connection pooling, foreign key constraints, and concurrent transaction safety.
- **Serverless Environments (Vercel)**: Serverless functions run on ephemeral containers where the local `/tmp` filesystem is destroyed upon container cold-restart and is never shared across concurrent execution instances.

## Decision
1. **Local Development Default**:
   - AeroPulse defaults to SQLite (`sqlite:///./aeropulse.db`) for zero-dependency local runs and automated tests.
2. **Production Default**:
   - In production environments (`ENVIRONMENT=production`), AeroPulse requires a managed PostgreSQL cluster via `DATABASE_URL` with connection pooling (`DB_POOL_SIZE=15`, `DB_MAX_OVERFLOW=20`).
   - SQLite is explicitly disallowed in production unless the operator passes `ALLOW_SQLITE_IN_PRODUCTION=true`.
3. **Database Migrations**:
   - Schema creation via `Base.metadata.create_all()` is restricted strictly to local development and test fixtures.
   - Production schema migrations are strictly managed via Alembic (`alembic upgrade head`).
   - In Docker Compose, migrations run as a dedicated one-shot `migration-runner` service before backend replicas start, preventing concurrent migration race conditions.

## Consequences
- Single-node developers can get started in seconds without external services.
- Production deployments prevent split-brain state, data loss on cold starts, and schema race conditions.
