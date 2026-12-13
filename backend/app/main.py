from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered knowledge management platform",
    version="0.1.0",
)


@app.get("/", tags=["System"])
def root():
    return {
        "message": "Welcome to IntelliDesk AI",
        "status": "running",
    }


@app.get("/api/v1/health", tags=["System"])
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {
            "status": "healthy",
            "database": "connected",
            "service": settings.APP_NAME,
        }
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )
