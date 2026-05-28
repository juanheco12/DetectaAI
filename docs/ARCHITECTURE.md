# DetectaAI – System Architecture

## Overview

DetectaAI is a cloud-native, multi-tenant SaaS platform for real-time AI visual intelligence. It processes video streams from cameras, drones, webcams and CCTV using computer vision to detect events, risks, and behavioral anomalies.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENTS                                 │
│   Browser (Next.js)  │  Mobile App (future)  │  API Clients     │
└─────────────┬────────┴──────────────┬─────────┴─────────────────┘
              │ HTTPS / WSS           │ REST
              ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EDGE / CDN (Vercel)                         │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   FastAPI Backend (Python 3.11)                  │
│                                                                  │
│  ┌──────────┐  ┌────────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Auth API │  │ Camera API │  │  Module  │  │  Analytics   │  │
│  │  (JWT)   │  │  CRUD      │  │   API    │  │  + Reports   │  │
│  └──────────┘  └────────────┘  └──────────┘  └──────────────┘  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │           WebSocket Server (per-tenant rooms)              │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
              │                           │
              ▼                           ▼
┌──────────────────────┐    ┌────────────────────────────────────┐
│  PostgreSQL (Neon)   │    │     Redis (Celery + WS pub/sub)    │
│  - tenants           │    │     - task queue                   │
│  - users             │    │     - result backend               │
│  - cameras           │    │     - real-time events             │
│  - detections        │    └────────────────────────────────────┘
│  - alerts            │                  │
│  - reports           │                  ▼
└──────────────────────┘    ┌────────────────────────────────────┐
                             │     Celery Workers (GPU-ready)     │
                             │                                    │
                             │  ┌──────────────────────────────┐ │
                             │  │       AI Pipeline            │ │
                             │  │                              │ │
                             │  │  ┌──────────┐ ┌──────────┐   │ │
                             │  │  │ Body &   │ │Security │   │ │
                             │  │  │ Biomech  │ │Surveill.│   │ │
                             │  │  └──────────┘ └──────────┘   │ │
                             │  │  ┌──────────┐ ┌──────────┐   │ │
                             │  │  │Industrial│ │ Urban    │   │ │
                             │  │  │ Safety   │ │Detection │   │ │
                             │  │  └──────────┘ └──────────┘   │ │
                             │  │  ┌──────────┐ ┌──────────┐   │ │
                             │  │  │ Fatigue  │ │Behavior  │   │ │
                             │  │  │Drowsiness│ │Analysis  │   │ │
                             │  │  └──────────┘ └──────────┘   │ │
                             │  └──────────────────────────────┘ │
                             └────────────────────────────────────┘
                                            │
                                            ▼
                             ┌────────────────────────────────────┐
                             │  Storage (S3 / Cloudinary / Local) │
                             │  - detection frames                │
                             │  - video clips                     │
                             │  - PDF reports                     │
                             └────────────────────────────────────┘
```

---

## Multi-Tenant Model

Every database row carries a `tenant_id`. The API enforces tenant isolation at the query level — no cross-tenant data leakage is possible through the REST API. JWT tokens carry `tenant_id` and `role` claims.

### Tenant Plans

| Plan         | Cameras | Users | Modules                      |
|--------------|---------|-------|------------------------------|
| Starter      | 5       | 10    | Body, Fatigue                |
| Professional | 20      | 50    | + Security, Industrial       |
| Enterprise   | Unlimited | Unlimited | All modules + Urban, Behavior |

---

## AI Pipeline

Video frames flow through an `AIPipeline` that dispatches to all enabled modules:

```
Camera Stream
     │
     ▼
Frame Extractor (OpenCV)
  - skip every N frames
  - resize to model input
     │
     ▼
AIPipeline.process_frame(frame, enabled_modules)
  │
  ├──► BodyBiomechanicsModule   → MediaPipe Pose → LSTM fall predictor
  ├──► SecuritySurveillanceModule → YOLOv8 weapon/person → violence CNN
  ├──► IndustrialSafetyModule   → YOLOv8 PPE → proximity calculator
  ├──► UrbanDetectionModule     → DeepLab segmentation → change diff
  ├──► FatigueDrowsinessModule  → Face Mesh → EAR/PERCLOS
  └──► BehaviorAnalysisModule   → Optical flow → behavior LSTM
     │
     ▼
DetectionResult(s)
     │
     ├──► Save to PostgreSQL (detections table)
     ├──► Trigger Alert if severity >= threshold
     ├──► Broadcast via WebSocket to tenant room
     └──► Store frame/clip to object storage
```

---

## API Design

### REST Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/auth/register | Register organization + admin |
| POST | /api/v1/auth/login | Authenticate, receive JWT |
| GET | /api/v1/auth/me | Current user profile |
| GET | /api/v1/cameras/ | List tenant cameras |
| POST | /api/v1/cameras/ | Add camera |
| GET | /api/v1/modules/available | All available AI modules |
| GET | /api/v1/modules/tenant | Tenant's active modules |
| POST | /api/v1/modules/{key}/toggle | Enable/disable module |
| GET | /api/v1/detections/ | List detections (filterable) |
| GET | /api/v1/alerts/ | List alerts |
| PATCH | /api/v1/alerts/{id} | Update alert status |
| GET | /api/v1/analytics/dashboard | Dashboard KPIs |
| GET | /api/v1/analytics/timeseries | Time-series chart data |
| GET | /api/v1/reports/ | List reports |
| POST | /api/v1/reports/ | Generate new report |

### WebSocket

```
WS /ws/{tenant_id}?token=<jwt>

Server → Client messages:
  { "type": "detection", "data": {...} }
  { "type": "alert", "data": {...} }
  { "type": "camera_status", "data": {...} }
  { "type": "pong" }

Client → Server:
  { "type": "ping" }
```

---

## Scalability Strategy

1. **Horizontal scaling** — Backend and workers are stateless; scale with container replicas
2. **GPU workers** — Celery workers with GPU affinity for vision-heavy tasks
3. **Frame skip** — Configurable `FRAME_SKIP` reduces CPU/GPU load at acceptable accuracy cost
4. **Async DB** — SQLAlchemy async + connection pooling handles thousands of concurrent requests
5. **Redis pub/sub** — WS events via Redis channels; multiple backend instances share the bus
6. **CDN** — Static assets and media via Cloudinary/S3 + CloudFront
7. **Neon serverless** — Auto-scales PostgreSQL; zero cold-start with connection pooling

---

## Roadmap

### Phase 1 – MVP (Current)
- [x] Core platform architecture
- [x] Multi-tenant auth (JWT + bcrypt)
- [x] 6 AI module stubs with production-ready interface
- [x] FastAPI REST + WebSocket server
- [x] Next.js SaaS dashboard (dark theme)
- [x] PostgreSQL schema + migrations
- [x] Docker compose (dev + GPU)
- [x] Camera management UI
- [x] Real-time alerts system
- [x] Analytics dashboard

### Phase 2 – AI Integration (Month 2-3)
- [ ] Real YOLOv8 models for security/PPE
- [ ] MediaPipe Pose integration
- [ ] RTSP stream processing
- [ ] Video clip recording
- [ ] PDF report generation (ReportLab)
- [ ] Email/Slack alert notifications

### Phase 3 – Enterprise (Month 4-6)
- [ ] Mobile app (React Native)
- [ ] SSO/SAML integration
- [ ] Audit logs UI
- [ ] Webhook system
- [ ] Custom AI model upload
- [ ] Billing/subscription management
- [ ] White-label support

### Phase 4 – Intelligence (Month 7-12)
- [ ] Predictive risk scoring
- [ ] Cross-camera event correlation
- [ ] Anomaly detection baselines (per camera)
- [ ] Natural language alert queries
- [ ] Edge deployment (Jetson Nano)
- [ ] Federated learning pipeline
