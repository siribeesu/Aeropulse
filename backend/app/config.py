import os
from pathlib import Path

from dotenv import load_dotenv

# Load from backend/.env or root .env
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
load_dotenv(BASE_DIR.parent / ".env")


class Settings:
    PROJECT_NAME: str = "AeroPulse - Smart Air Quality & Pollution Assistant"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "production").lower()
    DEBUG: bool = ENVIRONMENT != "production"

    # AI Keys (Secure Server-Side Configuration)
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

    # Performance & Resilience Constants
    EXTERNAL_API_TIMEOUT_SECONDS: float = float(
        os.getenv("EXTERNAL_API_TIMEOUT_SECONDS", "8.0")
    )
    EXTERNAL_API_MAX_RETRIES: int = int(os.getenv("EXTERNAL_API_MAX_RETRIES", "3"))
    CACHE_TTL_SECONDS: int = int(os.getenv("CACHE_TTL_SECONDS", "900"))  # 15 minutes

    # Security & Rate Limiting
    RATE_LIMIT_ENABLED: bool = os.getenv("RATE_LIMIT_ENABLED", "True").lower() == "true"
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = int(
        os.getenv("RATE_LIMIT_REQUESTS_PER_MINUTE", "120")
    )

    # Database (supports PostgreSQL and SQLite with pooling)
    _default_db_path = (
        "/tmp/aeropulse.db" if os.getenv("VERCEL") else f"{BASE_DIR}/aeropulse.db"
    )
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{_default_db_path}")
    DB_POOL_SIZE: int = int(os.getenv("DB_POOL_SIZE", "10"))
    DB_MAX_OVERFLOW: int = int(os.getenv("DB_MAX_OVERFLOW", "20"))
    DB_POOL_TIMEOUT: int = int(os.getenv("DB_POOL_TIMEOUT", "30"))
    RUN_MIGRATIONS_ON_STARTUP: bool = (
        os.getenv("RUN_MIGRATIONS_ON_STARTUP", "true").lower() == "true"
    )

    # Shared Cache (Redis or In-Memory fallback)
    REDIS_URL: str = os.getenv("REDIS_URL", "")

    # JWT & Auth Security
    JWT_SECRET_KEY: str = os.getenv(
        "JWT_SECRET_KEY", "aeropulse_super_secret_jwt_key_for_signing_tokens_2026"
    )
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")
    )  # 24 hours
    COOKIE_SECURE: bool = (
        os.getenv(
            "COOKIE_SECURE", "false" if ENVIRONMENT != "production" else "true"
        ).lower()
        == "true"
    )

    # Trusted Proxies (Comma separated IPs/CIDRs)
    TRUSTED_PROXIES: str = os.getenv("TRUSTED_PROXIES", "127.0.0.1,::1")

    # Server
    HOST: str = os.getenv(
        "HOST", "0.0.0.0" if ENVIRONMENT == "production" else "127.0.0.1"
    )
    PORT: int = int(os.getenv("PORT", "8000"))

    # CORS Origin Whitelist - Explicit Allowlist (No Wildcards with credentials)
    CORS_ORIGIN_REGEX: str = r"^https:\/\/.*\.vercel\.app$"

    @property
    def cors_origins(self) -> list[str]:
        raw = os.getenv("CORS_ORIGINS", "")
        if raw:
            # Filter out any accidental wildcards to comply with credentialed CORS standards
            return [
                origin.strip()
                for origin in raw.split(",")
                if origin.strip() and origin.strip() != "*"
            ]
        return [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "https://aeropulse.vercel.app",
            "https://aeropulse.netlify.app",
        ]


settings = Settings()
