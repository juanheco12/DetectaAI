# DetectaAI – Advanced AI Visual Intelligence Platform

> Real-time computer vision SaaS platform for detecting events, behaviors and anomalies in video streams.

[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![Python](https://img.shields.io/badge/Python-3.11-3776ab?logo=python)](https://python.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)](https://postgresql.org)

---

## What is DetectaAI?

DetectaAI is a modular, cloud-native SaaS platform that lets organizations activate AI detection modules on their camera infrastructure. Each module runs specialized computer vision models to detect specific events in real time.

### AI Modules

| Module | Description | Key Detections |
|--------|-------------|----------------|
| 🧍 **Body & Biomechanics** | Skeleton tracking & posture | Falls, fatigue, ergonomic risk |
| 🛡️ **Security & Surveillance** | Threat detection | Weapons, violence, intrusion |
| 🏗️ **Industrial Safety** | PPE & workplace safety | No helmet, machinery proximity |
| 🗺️ **Urban & Cadastral** | Satellite/drone analysis | New constructions, land invasions |
| 😴 **Fatigue & Drowsiness** | Driver/operator alertness | Eyes closed, yawning, PERCLOS |
| 🧠 **Behavior Analysis** | Behavioral intelligence | Stress, micro-expressions |

---

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local frontend dev)
- Python 3.11+ (for local backend dev)

### 1. Clone and configure

```bash
git clone https://github.com/juanheco12/detectaai
cd DetectaAI

cp backend/.env.example backend/.env
# Edit backend/.env with your database credentials
```

### 2. Start with Docker

```bash
docker-compose up -d
```

Services:
- **Backend API**: http://localhost:8000 | Docs: http://localhost:8000/api/docs
- **Frontend**: http://localhost:3000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

### 3. Register your organization

Visit http://localhost:3000/register and create your organization.

---

## Local Development

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env  # configure DATABASE_URL

# Run migrations
alembic upgrade head

# Start dev server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install

cp .env.local.example .env.local

npm run dev
```

### Celery Worker

```bash
cd backend
celery -A app.workers.celery_app.celery worker --loglevel=info
```

---

## Project Structure

```
DetectaAI/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── core/
│   │   │   ├── config.py        # Settings (pydantic-settings)
│   │   │   ├── database.py      # Async SQLAlchemy
│   │   │   ├── security.py      # JWT + bcrypt
│   │   │   └── deps.py          # FastAPI dependencies
│   │   ├── models/              # SQLAlchemy ORM models
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── routers/             # API route handlers
│   │   ├── services/            # Business logic + WS manager
│   │   ├── ai/
│   │   │   ├── pipeline.py      # Central AI dispatcher
│   │   │   └── modules/         # 6 detection modules
│   │   └── workers/             # Celery tasks
│   ├── alembic/                 # DB migrations
│   ├── tests/                   # Pytest tests
│   ├── Dockerfile
│   ├── Dockerfile.worker
│   └── requirements.txt
│
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── login/           # Auth pages
│       │   ├── register/
│       │   └── dashboard/       # All dashboard pages
│       ├── components/
│       │   ├── layout/          # Sidebar, TopBar
│       │   ├── dashboard/       # StatCard, LiveFeed, CameraGrid
│       │   ├── modules/         # ModuleCard
│       │   └── charts/          # Recharts wrappers
│       ├── hooks/               # useStore (Zustand), useWebSocket
│       ├── lib/                 # api.ts, websocket.ts, utils.ts
│       └── types/               # TypeScript types
│
├── docs/
│   └── ARCHITECTURE.md          # Full architecture documentation
├── docker-compose.yml
├── docker-compose.gpu.yml       # GPU override for production
└── README.md
```

---

## GPU Deployment

For production AI workloads with real YOLO/MediaPipe models:

```bash
docker-compose -f docker-compose.yml -f docker-compose.gpu.yml up -d
```

Requirements: NVIDIA Container Toolkit, CUDA 11.8+

---

## Tech Stack

**Backend:** Python 3.11, FastAPI, SQLAlchemy (async), Alembic, Celery, Redis  
**AI/CV:** OpenCV, YOLO (Ultralytics), MediaPipe, TensorFlow/PyTorch (stubs ready)  
**Frontend:** Next.js 14, TypeScript, TailwindCSS, Framer Motion, Recharts, Zustand  
**Database:** PostgreSQL 16 (Neon for cloud)  
**Storage:** AWS S3 / Cloudinary / Local  
**Deploy:** Docker, Vercel (frontend), GPU-ready workers  

---

## License

MIT – see LICENSE file.
