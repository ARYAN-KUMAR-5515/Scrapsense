"""
tests/test_inference.py
Tests for the AI Model Service inference module.
Run with: pytest tests/ -v
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from unittest.mock import patch, MagicMock
from io import BytesIO
from PIL import Image
import numpy as np


def make_jpeg_bytes(width=224, height=224):
    """Create a minimal valid JPEG image in memory."""
    img = Image.fromarray(np.random.randint(0, 255, (height, width, 3), dtype=np.uint8))
    buf = BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


class TestInferenceStubMode:
    """Tests that run when no model file is present (STUB mode)."""

    def test_predict_returns_dict(self):
        from inference import predict
        result = predict(make_jpeg_bytes())
        assert isinstance(result, dict)

    def test_predict_has_damage_score(self):
        from inference import predict
        result = predict(make_jpeg_bytes())
        assert "damageScore" in result

    def test_predict_has_confidence(self):
        from inference import predict
        result = predict(make_jpeg_bytes())
        assert "confidence" in result

    def test_damage_score_in_valid_range(self):
        from inference import predict
        for _ in range(20):  # run multiple times due to randomness
            result = predict(make_jpeg_bytes())
            assert 0 <= result["damageScore"] <= 100, f"Score out of range: {result['damageScore']}"

    def test_confidence_in_valid_range(self):
        from inference import predict
        result = predict(make_jpeg_bytes())
        assert 0.0 <= result["confidence"] <= 1.0

    def test_damage_score_is_integer(self):
        from inference import predict
        result = predict(make_jpeg_bytes())
        assert isinstance(result["damageScore"], int)

    def test_accepts_different_image_sizes(self):
        """Model should handle images of various sizes (preprocessing resizes them)."""
        from inference import predict
        sizes = [(100, 100), (640, 480), (1920, 1080), (50, 200)]
        for w, h in sizes:
            result = predict(make_jpeg_bytes(w, h))
            assert 0 <= result["damageScore"] <= 100, f"Failed for size {w}x{h}"


class TestPreprocessing:
    """Tests for the _preprocess helper."""

    def test_output_shape(self):
        from inference import _preprocess
        arr = _preprocess(make_jpeg_bytes())
        assert arr.shape == (1, 224, 224, 3)

    def test_output_normalised(self):
        from inference import _preprocess
        arr = _preprocess(make_jpeg_bytes())
        assert arr.min() >= 0.0
        assert arr.max() <= 1.0

    def test_output_dtype(self):
        from inference import _preprocess
        arr = _preprocess(make_jpeg_bytes())
        assert arr.dtype == np.float32
