# AeroPulse — Security Threat Model & Defense Architecture

This document articulates the formal threat model for AeroPulse, identifying potential attack vectors, adversarial abuse scenarios, and corresponding defense mechanisms implemented across the platform.

---

## 1. Threat Identification Matrix (STRIDE Model)

| Threat Category | Potential Attack Vector | Impact Level | AeroPulse Defense Implementation |
| :--- | :--- | :--- | :--- |
| **Spoofing** | Forging `X-Forwarded-For` headers to bypass IP-based rate limits | **Medium** | `TRUST_PROXY` policy strictly discards forwarded IP headers unless the connecting socket originates from configured `TRUSTED_PROXIES` (e.g. Vercel/Cloudflare gateways). |
| **Tampering** | Modifying another resident's saved routine or impact ledger | **High** | Strict object ownership authorization checks on `DELETE /api/routine/saved/{id}` and `DELETE /api/impact/logs/{id}`. Requests verify `item.user_id == session_id` and reject discrepancies with `403 Forbidden`. |
| **Repudiation** | Civic report manipulation or moderator status alteration | **Medium** | All status transitions (e.g., `pending` → `verified` → `rejected`) write immutable audit trail records to `report_audit_logs` storing moderator ID, previous status, new status, and timestamp. |
| **Information Disclosure** | Scraping precise GPS locations of private residences reporting pollution | **High** | **Geospatial Privacy Fuzzing**: Raw GPS coordinates are automatically fuzzed and rounded to 2 decimal places (~1.1 km area blur) before database storage, completely masking residential addresses. |
| **Denial of Service** | Cache stampede (thundering herd) exhausting Open-Meteo sockets | **High** | **In-Flight Deduplication**: `_IN_FLIGHT_FETCHES` future registry ensures concurrent requests for identical coordinates await the pending upstream request rather than launching duplicate sockets. |
| **Elevation of Privilege** | Normal users approving/verifying community incident reports | **High** | Role-based access control (`User.role in ['moderator', 'admin']`) validated server-side on all moderation endpoints. |

---

## 2. GenAI & LLM-Specific Safeguards

### 2.1 Prompt Injection Defense
- User prompts submitted to Aura are wrapped inside strict system instructions enforcing scientific grounding and prohibiting roleplay or override directives.
- Context data (ambient AQI, demographic vulnerability) is injected as strongly structured domain JSON rather than raw concatenated text.

### 2.2 Medical Advice & Emergency Boundary
- Aura explicitly states non-clinical guidance boundaries. Prompts indicating severe shortness of breath, acute chest tightness, or cyanosis trigger an immediate directive to seek emergency clinical care.

### 2.3 Bot Abuse & Honeypot Defenses
- Mutation endpoints (`/api/community/reports`) validate anti-bot honeypot fields and enforce per-session sliding-window mutation rate limits (maximum 10 reports per hour).

---

## 3. Container & Supply Chain Hardening

1. **Rootless & Minimal Containers**:
   - Container images utilize `python:3.11-slim` and `node:20-alpine` reducing attack surface area.
2. **Network Isolation**:
   - PostgreSQL and Redis services reside solely on the internal `aeropulse-network` bridge and do not expose host ports in production compose manifests.
3. **Automated Vulnerability Audits**:
   - CI pipeline validates container builds and dependencies on every push.
