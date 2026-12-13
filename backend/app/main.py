from fastapi import FastAPI

app = FastAPI(
    title="IntelliDesk AI API",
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
def health_check():
    return {
        "status": "healthy",
        "service": "IntelliDesk AI API",
    }
