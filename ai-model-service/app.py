"""
app.py — ScrapSense AI Model Service
FastAPI wrapper that exposes the pre-built damage prediction model
as a simple HTTP endpoint consumed by the Node.js backend.
"""

import os
import logging
from fastapi import FastAPI, File, UploadFile, HTTPException, Security, status
from fastapi.security.api_key import APIKeyHeader
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from inference import predict

load_dotenv(dotenv_path="../.env")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(
    title="ScrapSense AI Model Service",
    description="Receives mobile phone images and returns a damage score (0–100).",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

# ── Optional API-key auth ─────────────────────────────────────────────────────
AI_SERVICE_API_KEY = os.getenv("AI_SERVICE_API_KEY", "")
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


async def verify_api_key(api_key: str = Security(api_key_header)):
    if AI_SERVICE_API_KEY and api_key != AI_SERVICE_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key.",
        )


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/ai/analyze-image", dependencies=[Security(verify_api_key)])
async def analyze_image(image: UploadFile = File(...)):
    """
    Accepts a mobile phone image and returns the damage score.

    Response schema:
        {
            "damageScore": 0-100,
            "confidence": 0.0-1.0
        }
    """
    if not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are accepted.")

    image_bytes = await image.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 10 MB limit.")

    logger.info("Analyzing image: %s (%d bytes)", image.filename, len(image_bytes))

    try:
        result = predict(image_bytes)
    except Exception as exc:
        logger.error("Inference failed: %s", exc, exc_info=True)
        raise HTTPException(status_code=500, detail=f"Inference error: {str(exc)}")

    logger.info("Result: score=%s confidence=%s", result["damageScore"], result.get("confidence"))
    return result
