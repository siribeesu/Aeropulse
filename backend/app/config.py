import os
from pathlib import Path
from typing import List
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
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    
    # External APIs
    OPENWEATHER_API_KEY: str = os.getenv("OPENWEATHER_API_KEY", "")
    WAQI_API_KEY: str = os.getenv("WAQI_API_KEY", "")
    
    # Performance & Resilience Constants
    EXTERNAL_API_TIMEOUT_SECONDS: float = float(os.getenv("EXTERNAL_API_TIMEOUT_SECONDS", "8.0"))
    EXTERNAL_API_MAX_RETRIES: int = int(os.getenv("EXTERNAL_API_MAX_RETRIES", "3"))
    CACHE_TTL_SECONDS: int = int(os.getenv("CACHE_TTL_SECONDS", "900"))  # 15 minutes
    
    # Security & Rate Limiting
    RATE_LIMIT_ENABLED: bool = os.getenv("RATE_LIMIT_ENABLED", "True").lower() == "true"
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_REQUESTS_PER_MINUTE", "120"))
    
    # Database (uses /tmp on Vercel serverless to support read-only filesystem)
    _default_db_path = "/tmp/aeropulse.db" if os.getenv("VERCEL") else f"{BASE_DIR}/aeropulse.db"
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{_default_db_path}")
    
    # Server
    HOST: str = os.getenv("HOST", "0.0.0.0" if ENVIRONMENT == "production" else "127.0.0.1")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # CORS Origin Whitelist - Explicit Allowlist (No Wildcards with credentials)
    CORS_ORIGIN_REGEX: str = r"^https:\/\/.*\.vercel\.app$"

    @property
    def cors_origins(self) -> List[str]:
        raw = os.getenv("CORS_ORIGINS", "")
        if raw:
            # Filter out any accidental wildcards to comply with credentialed CORS standards
            return [origin.strip() for origin in raw.split(",") if origin.strip() and origin.strip() != "*"]
        return [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "https://aeropulse.vercel.app",
            "https://aeropulse.netlify.app"
        ]

settings = Settings()
