# ScrapSense AI 🔍📱

**AI-based Mobile Damage Assessment and Intelligent Scrap Valuation System**

ScrapSense AI integrates a pre-built computer-vision model to score mobile-phone damage (0–100), then intelligently matches users with scrap collectors based on the score and location — driving a full bidding and pickup-scheduling workflow.

---

## Architecture

```
User (React) ──► Node.js/Express API ──► MongoDB Atlas
                       │
                       └──► Python FastAPI (AI Model Service)
                                  │
                              damage_predictor.h5
                              (pre-built model)
```

Auth is handled by **Supabase** (JWT). The backend verifies tokens and maps Supabase UIDs to MongoDB user documents.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 6, Tailwind CSS 3, React Router 7 |
| Backend | Node.js 20, Express 5, Mongoose 8 |
| Auth | Supabase Auth (JWT) |
| Database | MongoDB Atlas |
| AI Service | Python 3.11, FastAPI, Pillow, NumPy |
| Testing | Jest 29 + Supertest (backend), pytest 8 + httpx (AI service) |
| Docker | Docker Compose (all 3 services) |

---

## Key Algorithms

| Algorithm | Location | Description |
|-----------|----------|-------------|
| Luhn (IMEI) | `backend/services/imeiService.js` | Client + server validation of 15-digit IMEI checksums |
| Linear Price Degradation | `backend/utils/priceEstimator.js` | `EstimatedPrice = BasePrice × (1 − Score/100)` ±20% |
| Range-based Matching | `backend/services/matchingService.js` | `City match AND minScore ≤ Score ≤ maxScore` |

---

## Project Structure

```
scrapsense-ai/
├── .env.local              ← Secret template (copy to .env)
├── docker-compose.yml      ← Full-stack local dev
├── README.md
├── DEPLOYMENT.md           ← Full deployment guide
│
├── backend/                ← Node.js / Express API Gateway
│   ├── config/             ← DB connection, constants, base prices
│   ├── controllers/        ← auth, collector, request (full workflow)
│   ├── middlewares/        ← Supabase JWT auth, RBAC
│   ├── models/             ← User, Collector, Request, Offer, PickupSchedule
│   ├── services/           ← imeiService, aiService, matchingService
│   ├── utils/              ← priceEstimator
│   ├── tests/              ← Jest unit + integration tests
│   ├── seed.js             ← Sample collector data
│   └── server.js
│
├── ai-model-service/       ← Python FastAPI (model wrapper)
│   ├── app.py              ← FastAPI routes
│   ├── inference.py        ← Model loader + predict() — stub mode by default
│   ├── model/              ← Place damage_predictor.h5 here
│   └── tests/              ← pytest tests
│
└── frontend/               ← React + Vite SPA
    ├── src/
    │   ├── api/            ← Axios service + Supabase client
    │   ├── components/     ← DamageScoreGauge, IMEIInput, PriceRangeCard, ...
    │   ├── context/        ← AuthContext (session + profile)
    │   ├── hooks/          ← useIMEI, useRequest, useScoreUtils, useLocalStorage
    │   └── pages/          ← Login, Register, Dashboard, RequestCreate,
    │                          RequestDetail, CollectorDashboard, CollectorSetup
    └── nginx.conf          ← SPA fallback + /api proxy for production
```

---

## Quick Start

```bash
# 1. Configure environment
cp .env.local .env
# Edit .env — add Supabase and MongoDB Atlas credentials

# 2. Start everything with Docker
docker-compose up --build

# — OR — start each service individually:
cd ai-model-service && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt && uvicorn app:app --reload --port 8000

cd backend  && npm install && node seed.js && npm run dev
cd frontend && npm install && npm run dev

# 3. Open http://localhost:3000
```

---

## Running Tests

```bash
# Backend (Jest)
cd backend && npm test

# AI Service (pytest)
cd ai-model-service && pip install -r requirements-test.txt && pytest
```

---

## Deploying to Production

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for full instructions covering:
- Render and Railway deployment
- Environment variable reference
- Integrating the real AI model file
- Troubleshooting common issues
