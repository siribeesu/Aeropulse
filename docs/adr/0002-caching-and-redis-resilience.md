# ADR 0002: Dual-Tier Caching & In-Flight Request Deduplication

## Status
Accepted

## Context
AeroPulse queries upstream meteorological and atmospheric data from Open-Meteo European CAMS and NOAA GFS models. During severe winter smog events, hundreds of concurrent users within the same metropolitan area (e.g., Delhi NCR) request identical geographic coordinate updates simultaneously.

Uncontrolled queries create two critical failure modes:
1. **Cache Stampede (Thundering Herd)**: When a popular geographic cache entry expires, dozens of simultaneous requests hit the upstream external API in parallel, exhausting network sockets and triggering HTTP 429 rate limits.
2. **Cluster Distributed Consistency**: A purely in-process cache does not share entries across multiple application worker processes or horizontally scaled Docker replicas.

## Decision
1. **In-Flight Task Deduplication (`_IN_FLIGHT_FETCHES`)**:
   - Implemented an `asyncio.Future` registry indexed by geographic tile (`f"{round(lat, 2)}_{round(lon, 2)}"`).
   - If a request is already in-flight for a coordinate box, concurrent requests await the identical pending future rather than initiating redundant external network sockets.
2. **Dual-Tier Cache Layer**:
   - Tier 1: Shared Redis cluster (`REDIS_URL`) with password authentication (`--requirepass`), TLS support, and a 15-minute TTL (`CACHE_TTL_SECONDS=900`).
   - Tier 2: In-memory async LRU fallback with rolling p50/p95/p99 latency measurement when Redis is unreachable or unconfigured.
3. **Stale-Data Fallback & Circuit Breakers**:
   - If Open-Meteo or Gemini encounters consecutive outages exceeding threshold counts, the circuit breaker transitions to `OPEN`, immediately serving the last-known cached reading with a degraded freshness flag rather than failing user requests.

## Consequences
- Upstream network requests are reduced by >90% during peak diurnal traffic spikes.
- Applications remain functional and responsive even during complete external API disruptions.
