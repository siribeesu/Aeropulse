import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.gzip import GZipMiddleware

from .config import settings
from .database import Base, SessionLocal, engine
from .middleware import (
    CSRFProtectionMiddleware,
    RateLimitMiddleware,
    RequestTimingMiddleware,
    SecurityHeadersMiddleware,
)
from .routers import (
    air_quality,
    auth,
    chat,
    community,
    impact,
    indoor,
    routine,
    sustainable,
    user,
)
from .services.ai_advisor import get_ai_cost_stats
from .services.http_client import close_http_client

# Setup Logging
logging.basicConfig(
    level=logging.INFO if settings.ENVIRONMENT == "production" else logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("aeropulse")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Validate production configuration invariants
    logger.info("Starting AeroPulse Clean-Air Platform...")
    settings.validate_production_config()
    try:
        if settings.ENVIRONMENT == "production" and (
            "change_in_production" in settings.JWT_SECRET_KEY
            or "super_secret" in settings.JWT_SECRET_KEY
        ):
            logger.warning(
                "PRODUCTION WARNING: Insecure default JWT_SECRET_KEY detected. Please configure a unique secret key in your environment."
            )

        # Ensure schema is ready (in production, migrations are managed by Alembic)
        if settings.ENVIRONMENT == "production":
            logger.info("Production mode: Database schema is managed via Alembic migrations.")
        else:
            Base.metadata.create_all(bind=engine)
            logger.info("Database schema initialized (development/testing mode).")
    except Exception as e:
        logger.error(f"Database initialization error: {e}")
        if settings.ENVIRONMENT == "production" and "sqlite" not in settings.DATABASE_URL:
            # In production PostgreSQL, fail startup if database connection fails
            raise RuntimeError(f"Fatal database initialization failure: {e}") from e

    yield

    # Shutdown: Cleanly terminate HTTP client connection pools
    logger.info("Shutting down AeroPulse... Closing connection pools.")
    await close_http_client()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="GenAI-Powered Smart Air Quality & Pollution Assistant Backend API",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# 1. Timing Middleware
app.add_middleware(RequestTimingMiddleware)

# 2. Security Headers
app.add_middleware(SecurityHeadersMiddleware)

# 2.1 CSRF Defense
app.add_middleware(CSRFProtectionMiddleware)

# 3. Rate Limiter Middleware
app.add_middleware(RateLimitMiddleware)

# 4. GZip Response Compression (> 1000 bytes)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# 5. CORS Middleware with Explicit Allowlist
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Response-Time-Ms", "X-Session-ID", "X-Request-ID"],
)

# Standardized versioned API routing (/api)
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(air_quality.router, prefix=settings.API_V1_STR)
app.include_router(chat.router, prefix=settings.API_V1_STR)
app.include_router(routine.router, prefix=settings.API_V1_STR)
app.include_router(indoor.router, prefix=settings.API_V1_STR)
app.include_router(sustainable.router, prefix=settings.API_V1_STR)
app.include_router(impact.router, prefix=settings.API_V1_STR)
app.include_router(community.router, prefix=settings.API_V1_STR)
app.include_router(user.router, prefix=settings.API_V1_STR)


# Global Exception Handlers (safe messages without path reflection or stack leakage)
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "status": "error",
            "code": exc.status_code,
            "message": exc.detail,
        },
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(
        "Unhandled exception on %s %s: %s",
        request.method,
        request.url.path,
        exc,
        exc_info=True,
    )
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "code": 500,
            "message": "Internal server error. Please retry shortly.",
        },
    )


@app.get("/")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "environment": settings.ENVIRONMENT,
    }


@app.get("/health")
def healthcheck():
    # Verify DB connectivity
    db_ok = True
    try:
        db = SessionLocal()
        db.execute(Base.metadata.tables["user_profiles"].select().limit(1))
        db.close()
    except Exception:
        db_ok = False

    return {
        "status": "healthy" if db_ok else "degraded",
        "database": "connected" if db_ok else "unreachable",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
    }


@app.get("/health/live")
def health_live():
    """Liveness check endpoint."""
    return {"status": "alive", "service": "aeropulse"}


@app.get("/health/ready")
def health_ready():
    """Readiness check endpoint verifying database and dependency readiness."""
    db_ok = True
    try:
        db = SessionLocal()
        db.execute(Base.metadata.tables["user_profiles"].select().limit(1))
        db.close()
    except Exception:
        db_ok = False

    if not db_ok:
        raise HTTPException(status_code=503, detail="Database is not ready.")
    return {"status": "ready", "database": "connected"}


@app.get("/metrics")
@app.get("/api/metrics")
def get_operational_metrics():
    """Telemetry, latency percentiles (p50, p95, p99), cache statistics, and AI cost tracking."""
    from .middleware import get_latency_metrics
    from .services.air_quality import get_air_quality_telemetry

    return {
        "latency_percentiles": get_latency_metrics(),
        "ai_usage_and_costs": get_ai_cost_stats(),
        "air_quality_telemetry": get_air_quality_telemetry(),
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "backend.app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
