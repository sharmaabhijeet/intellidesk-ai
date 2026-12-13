# IntelliDesk AI

AI-powered knowledge management and customer support platform.

## Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Python, FastAPI, SQLAlchemy
- Database: PostgreSQL + pgvector
- AI: OpenAI API

## Repository structure
```
frontend/   React application
backend/    FastAPI application
docker-compose.yml
```

## Getting started

### Prerequisites
- Node.js 22+
- Python 3.12+
- Docker Desktop

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Database
From the repository root:
```powershell
docker compose up -d
```

API docs: http://localhost:8000/docs
Frontend: http://localhost:5173

> Local development only. Never commit real API keys or production credentials.
