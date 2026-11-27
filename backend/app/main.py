import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.gzip import GZipMiddleware

from .config import settings
from .database import Base, engine, SessionLocal
from .middleware import SecurityHeadersMiddleware, RateLimitMiddleware, RequestTimingMiddleware
from .services.http_client import close_http_client
from .routers import air_quality, chat, routine, indoor, sustainable, impact, community, user

# Setup Logging
logging.basicConfig(
    level=logging.INFO if settings.ENVIRONMENT == "production" else logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("aeropulse")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database tables are created
    logger.info("Starting AeroPulse Clean-Air Platform...")
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database schema verified.")
    except Exception as e:
        logger.error(f"Database initialization error: {e}")
        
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
    redoc_url="/redoc" if settings.DEBUG else None
)

# 1. Timing Middleware
app.add_middleware(RequestTimingMiddleware)

# 2. Security Headers
app.add_middleware(SecurityHeadersMiddleware)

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
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Response-Time-Ms", "X-Session-ID"]
)

# Include API Routers (supporting both /api and unprefixed paths for Vercel service rewrites)
for prefix in [settings.API_V1_STR, ""]:
    app.include_router(air_quality.router, prefix=prefix)
    app.include_router(chat.router, prefix=prefix)
    app.include_router(routine.router, prefix=prefix)
    app.include_router(indoor.router, prefix=prefix)
    app.include_router(sustainable.router, prefix=prefix)
    app.include_router(impact.router, prefix=prefix)
    app.include_router(community.router, prefix=prefix)
    app.include_router(user.router, prefix=prefix)

# Global Exception Handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "status": "error",
            "code": exc.status_code,
            "message": exc.detail,
            "path": request.url.path
        }
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "code": 500,
            "message": "Internal server error. Please retry shortly.",
            "path": request.url.path
        }
    )

@app.get("/")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "environment": settings.ENVIRONMENT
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
        "environment": settings.ENVIRONMENT
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
