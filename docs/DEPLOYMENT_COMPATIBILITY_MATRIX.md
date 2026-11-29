# AeroPulse — Deployment Compatibility Matrix & Smoke Test Checklist

This document clarifies feature availability, persistent storage requirements, and smoke test procedures across deployment environments.

---

## 1. Environment Feature Compatibility Matrix

| Feature | Local Docker Compose | Managed VPS / Cloud (Render / Railway / Fly.io) | Serverless Monorepo (Vercel) |
| :--- | :--- | :--- | :--- |
| **Frontend Static SPA** | :white_check_mark: Nginx / Port 80 | :white_check_mark: CDN / Static Container | :white_check_mark: Vercel Global Edge Network |
| **API Endpoints (`/api/*`, `/api/v1/*`)** | :white_check_mark: FastAPI (Port 8000) | :white_check_mark: FastAPI Uvicorn Server | :white_check_mark: Python Serverless Function |
| **Relational Database** | :white_check_mark: PostgreSQL 16 Container | :white_check_mark: Managed PostgreSQL (Supabase/Neon/RDS) | :warning: Requires external PostgreSQL via `DATABASE_URL` (SQLite in `/tmp` is ephemeral) |
| **Alembic Migrations** | :white_check_mark: One-shot `migration-runner` | :white_check_mark: Pre-deploy release command | :warning: Run locally or from GitHub Actions against managed PostgreSQL |
| **Shared Redis Cache** | :white_check_mark: Redis 7 Container | :white_check_mark: Managed Redis (Upstash / ElastiCache) | :warning: Upstash Serverless Redis (or async in-memory fallback) |
| **Rate Limiting** | :white_check_mark: Shared Memory & Redis | :white_check_mark: Redis-backed Rate Limiter | :white_check_mark: In-memory sliding window fallback |
| **Aura GenAI Advisor** | :white_check_mark: Gemini 1.5/2.0 + Fallback | :white_check_mark: Gemini 1.5/2.0 + Fallback | :white_check_mark: Gemini 1.5/2.0 + Fallback |
| **Audit Log Persistence** | :white_check_mark: Fully Durable | :white_check_mark: Fully Durable | :white_check_mark: Durable when PostgreSQL configured |

---

## 2. Deployment Smoke-Test Checklist

Before promoting any build to staging or production, verify this checklist:

### Step 1: Healthcheck & Liveness
```bash
# 1. Verify service liveness
curl -fsS https://<DOMAIN>/health/live
# Expected: {"status":"alive","service":"aeropulse"}

# 2. Verify database connectivity & readiness
curl -fsS https://<DOMAIN>/health/ready
# Expected: {"status":"ready","database":"connected"}
```

### Step 2: Telemetry Ingestion Verification
```bash
# 3. Query current atmospheric telemetry for New Delhi
curl -fsS "https://<DOMAIN>/api/v1/air-quality/current?lat=28.6139&lon=77.2090&city=New%20Delhi"
# Expected: JSON response containing pollutants (pm2_5, pm10, aqi_us) and weather conditions.
```

### Step 3: Security Header Verification
```bash
curl -I https://<DOMAIN>/
# Confirm response headers contain:
# - X-Content-Type-Options: nosniff
# - X-Frame-Options: DENY
# - Content-Security-Policy: default-src 'self' ...
# - X-Request-ID: (UUID)
```

### Step 4: AI Advisor Scientific Fallback
```bash
curl -fsS -X POST "https://<DOMAIN>/api/v1/chat/message" \
  -H "Content-Type: application/json" \
  -d '{"message": "Can I open my windows right now?", "aqi_context": {"city":"Delhi","pollutants":{"aqi_us":175,"pm2_5":90.0,"primary_pollutant":"PM2.5"}}}'
# Expected: 5-point structured explanation returned, even without GEMINI_API_KEY.
```
