"""
tests/test_app.py
Integration tests for the FastAPI application endpoints.
"""

import pytest
from httpx import AsyncClient, ASGITransport
from io import BytesIO
import numpy as np
from PIL import Image

# Make sure we import from parent
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import app


def make_jpeg_bytes(width=224, height=224):
    img = Image.fromarray(np.random.randint(0, 255, (height, width, 3), dtype=np.uint8))
    buf = BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


@pytest.fixture
def image_file():
    return ("test_phone.jpg", make_jpeg_bytes(), "image/jpeg")


@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_analyze_image_returns_score(image_file):
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/ai/analyze-image",
            files={"image": image_file},
        )
    assert response.status_code == 200
    data = response.json()
    assert "damageScore" in data
    assert 0 <= data["damageScore"] <= 100


@pytest.mark.asyncio
async def test_analyze_image_returns_confidence(image_file):
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/ai/analyze-image",
            files={"image": image_file},
        )
    data = response.json()
    assert "confidence" in data
    assert 0.0 <= data["confidence"] <= 1.0


@pytest.mark.asyncio
async def test_analyze_image_rejects_non_image():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/ai/analyze-image",
            files={"image": ("file.txt", b"not an image", "text/plain")},
        )
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_analyze_image_rejects_oversized_file():
    """Files > 10 MB should be rejected with 413."""
    big_data = b"x" * (11 * 1024 * 1024)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post(
            "/ai/analyze-image",
            files={"image": ("big.jpg", big_data, "image/jpeg")},
        )
    assert response.status_code == 413
