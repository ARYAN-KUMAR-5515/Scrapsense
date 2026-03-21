# ScrapSense AI — Deployment Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Variables Reference](#environment-variables-reference)
3. [Local Development (without Docker)](#local-development-without-docker)
4. [Local Development (with Docker)](#local-development-with-docker)
5. [Supabase Setup](#supabase-setup)
6. [MongoDB Atlas Setup](#mongodb-atlas-setup)
7. [Seeding Sample Data](#seeding-sample-data)
8. [Running Tests](#running-tests)
9. [Production Deployment (Render)](#production-deployment-render)
10. [Production Deployment (Railway)](#production-deployment-railway)
11. [Integrating the Real AI Model](#integrating-the-real-ai-model)
12. [Troubleshooting](#troubleshooting)

---

## Prerequisites

| Tool | Min Version | Install |
|------|------------|---------|
| Node.js | 20.x | https://nodejs.org |
| npm | 10.x | Bundled with Node |
| Python | 3.11 | https://python.org |
| Docker + Compose | 24.x / 2.x | https://docs.docker.com/get-docker |
| Git | any | https://git-scm.com |

---

## Environment Variables Reference

Copy `.env.local` → `.env` and fill in every value before starting any service.

### Backend (`.env` in project root)

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | ✅ | Your Supabase project URL (`https://xxx.supabase.co`) |
| `SUPABASE_ANON_KEY` | ✅ | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service-role key (kept server-side only) |
| `SUPABASE_JWT_SECRET` | ✅ | Found in Supabase → Settings → API → JWT Secret |
| `MONGODB_URI` | ✅ | MongoDB Atlas connection string |
| `PORT` | ❌ | Backend port (default `5000`) |
| `NODE_ENV` | ❌ | `development` or `production` |
| `CORS_ORIGIN` | ❌ | Frontend origin (default `http://localhost:3000`) |
| `AI_SERVICE_URL` | ✅ | AI model service base URL (default `http://localhost:8000`) |
| `AI_SERVICE_API_KEY` | ❌ | Optional shared secret for AI service auth |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | ✅ | Backend API URL (e.g. `http://localhost:5000/api`) |
| `VITE_SUPABASE_URL` | ✅ | Same as backend `SUPABASE_URL` |
| `VITE_SUPABASE_ANON_KEY` | ✅ | Same as backend `SUPABASE_ANON_KEY` |

### AI Model Service (`ai-model-service/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `AI_SERVICE_API_KEY` | ❌ | Must match backend `AI_SERVICE_API_KEY` if set |

---

## Local Development (without Docker)

### 1. Clone and configure

```bash
git clone <your-repo-url> scrapsense-ai
cd scrapsense-ai
cp .env.local .env
# Edit .env — fill in all required values
```

### 2. Start the AI Model Service

```bash
cd ai-model-service
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
# → http://localhost:8000
```

### 3. Start the Backend

```bash
cd backend
npm install
npm run dev
# → http://localhost:5000
```

### 4. Seed sample collectors (first run only)

```bash
cd backend
node seed.js
# Creates 6 collector profiles across Delhi, Mumbai, Bangalore, Chennai, Pune
```

### 5. Start the Frontend

```bash
cd frontend
cp .env.example .env.local
# Edit frontend/.env.local — fill in Supabase and API URL
npm install
npm run dev
# → http://localhost:3000
```

---

## Local Development (with Docker)

```bash
# From project root — builds and starts all 3 services
docker-compose up --build

# Stop
docker-compose down

# Rebuild a single service after code changes
docker-compose up --build backend
```

Services:
- Frontend → http://localhost:3000
- Backend  → http://localhost:5000
- AI Model → http://localhost:8000

> **Note:** The Docker setup reads `.env` from the project root. Ensure it exists before running.

---

## Supabase Setup

1. Create a free project at https://supabase.com
2. Go to **Authentication → Providers** — ensure **Email** is enabled
3. Go to **Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY` + `VITE_SUPABASE_ANON_KEY`
   - `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY`
   - `JWT Secret` → `SUPABASE_JWT_SECRET`
4. No database tables are needed in Supabase — user data lives in MongoDB. Supabase is used purely for authentication.

---

## MongoDB Atlas Setup

1. Create a free M0 cluster at https://cloud.mongodb.com
2. Create a database user (Settings → Database Access)
3. Whitelist your IP or use `0.0.0.0/0` for development (Network Access)
4. Click **Connect → Drivers** and copy the connection string
5. Replace `<password>` in the string and set it as `MONGODB_URI`

The database and collections are created automatically on first run (Mongoose auto-creates them).

**Recommended indexes** (auto-created by Mongoose schema definitions):
- `users.supabaseUid` — unique
- `collectors.city + minDamageScore + maxDamageScore` — compound (matching queries)
- `requests.userId`, `requests.status` — single field
- `offers.requestId + collectorId` — unique compound

---

## Seeding Sample Data

```bash
cd backend
node seed.js
```

This creates **6 collector profiles** covering a range of cities and damage score preferences:

| Business | City | Score Range |
|----------|------|-------------|
| Raj Electronics Scrap | Delhi | 0 – 40 |
| Delhi All-Condition Scrap | Delhi | 0 – 100 |
| Mumbai Mobile Recycle Co. | Mumbai | 30 – 80 |
| BLR Heavy Damage Buyers | Bangalore | 60 – 100 |
| Chennai Mobile Recyclers | Chennai | 20 – 65 |
| Pune Scrap Hub | Pune | 40 – 90 |

The seed is idempotent — running it multiple times will not create duplicates.

---

## Running Tests

### Backend (Jest)

```bash
cd backend
npm install
npm test                  # All tests
npm run test:coverage     # With coverage report
```

Test files:
- `tests/imeiService.test.js` — Luhn algorithm (8 cases)
- `tests/priceEstimator.test.js` — pricing logic (8 cases)
- `tests/matchingService.test.js` — range-based matching predicate (11 cases)
- `tests/api.test.js` — API integration tests (mocked DB + Supabase)

### AI Model Service (pytest)

```bash
cd ai-model-service
source venv/bin/activate
pip install -r requirements-test.txt
pytest                    # All tests
pytest tests/ -v          # Verbose output
```

Test files:
- `tests/test_inference.py` — inference stub + preprocessing (10 cases)
- `tests/test_app.py` — FastAPI endpoints via httpx (5 cases)

---

## Production Deployment (Render)

Render supports all three services for free/low cost.

### Backend (Web Service)

1. New → **Web Service** → connect your repo
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Environment: Node 20
6. Add all environment variables from the Backend section above
7. Set `NODE_ENV=production`, `CORS_ORIGIN=https://your-frontend.onrender.com`

### AI Model Service (Web Service)

1. New → **Web Service** → same repo
2. Root directory: `ai-model-service`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app:app --host 0.0.0.0 --port $PORT`
5. Environment: Python 3.11
6. Add `AI_SERVICE_API_KEY`

### Frontend (Static Site)

1. New → **Static Site** → same repo
2. Root directory: `frontend`
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Add environment variables:
   - `VITE_API_BASE_URL=https://your-backend.onrender.com/api`
   - `VITE_SUPABASE_URL=...`
   - `VITE_SUPABASE_ANON_KEY=...`

---

## Production Deployment (Railway)

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login

# Deploy backend
cd backend
railway init
railway up

# Deploy AI service
cd ../ai-model-service
railway init
railway up

# Deploy frontend (set build output to dist/)
cd ../frontend
railway init
railway up
```

Set environment variables via Railway dashboard or:
```bash
railway variables set MONGODB_URI="mongodb+srv://..."
```

---

## Integrating the Real AI Model

1. Place your model file in `ai-model-service/model/`:
   - TensorFlow/Keras: `damage_predictor.h5`
   - PyTorch: `damage_predictor.pt`
   - ONNX: `damage_predictor.onnx`

2. Open `ai-model-service/inference.py` and uncomment the appropriate loader block:

```python
# For TensorFlow/Keras:
import tensorflow as tf
_model = tf.keras.models.load_model(MODEL_PATH)

# For PyTorch:
import torch
_model = torch.load(MODEL_PATH, map_location="cpu")
_model.eval()
```

3. Uncomment the inference block and adapt the post-processing:

```python
# Example for a regression model outputting a single 0–1 value:
raw = model.predict(input_tensor)[0]
damage_score = int(np.clip(float(raw[0]) * 100, 0, 100))
confidence = 0.95  # or derive from model output
```

4. Add the framework to `requirements.txt`:
```
tensorflow==2.18.0
# or
torch==2.5.1
torchvision==0.20.1
```

5. Restart the service — the STUB fallback will no longer trigger once the model file is detected.

---

## Troubleshooting

### `SUPABASE_URL is not defined`
Ensure `.env` exists at the project root (not just `.env.local`) and the backend loads it with `dotenv.config({ path: '../.env' })`.

### `MongooseServerSelectionError`
- Check `MONGODB_URI` is correct
- Whitelist your IP in MongoDB Atlas → Network Access
- Confirm the database user password has no special characters that need URL-encoding

### AI service returns `{"detail": "Inference error: ..."}`
- The model file is present but the loader is not uncommented in `inference.py`
- Check the model path matches `MODEL_PATH` in `inference.py`
- Check Python logs: `docker-compose logs ai-service`

### Frontend shows blank page after build
- Ensure all `VITE_` environment variables are set at **build time** (not just runtime)
- Vite bakes env vars into the static bundle during `npm run build`
- Check browser console for 401/404 errors pointing to wrong `VITE_API_BASE_URL`

### `CORS error` in browser
- Backend `CORS_ORIGIN` must exactly match your frontend origin (including protocol and port)
- In production, set `CORS_ORIGIN=https://your-app.com` (no trailing slash)

### JWT `invalid signature` errors
- `SUPABASE_JWT_SECRET` must match the secret shown in Supabase → Settings → API
- Rotate the secret in Supabase if it was recently changed

### Port already in use
```bash
# Find and kill the process using port 5000
lsof -ti:5000 | xargs kill -9
# or for 8000
lsof -ti:8000 | xargs kill -9
```
