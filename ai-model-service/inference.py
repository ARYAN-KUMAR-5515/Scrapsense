"""
inference.py
Loads the pre-developed damage-prediction model and exposes
a single predict() function that returns (damage_score, confidence).

Replace the stub below with the actual model loading/inference logic
once the model artifact (damage_predictor.h5 / .pt / etc.) is provided.
"""

import os
import io
import logging
import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

# ── Model loading ─────────────────────────────────────────────────────────────

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model", "damage_predictor.h5")
_model = None


def _load_model():
    """Lazy-load the model once at first inference request."""
    global _model
    if _model is not None:
        return _model

    if not os.path.exists(MODEL_PATH):
        logger.warning(
            "Model artifact not found at %s. Running in STUB mode — "
            "returning synthetic scores for development.",
            MODEL_PATH,
        )
        _model = "STUB"
        return _model

    # ── Uncomment the appropriate loader for your model format ──────────────
    # TensorFlow / Keras (.h5)
    # import tensorflow as tf
    # _model = tf.keras.models.load_model(MODEL_PATH)

    # PyTorch (.pt / .pth)
    # import torch
    # _model = torch.load(MODEL_PATH, map_location="cpu")
    # _model.eval()

    logger.info("Model loaded from %s", MODEL_PATH)
    return _model


def _preprocess(image_bytes: bytes) -> np.ndarray:
    """Resize and normalise the image to the model's expected input shape."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((224, 224))  # Adjust if model expects a different size
    arr = np.array(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)  # (1, 224, 224, 3)


# ── Public API ────────────────────────────────────────────────────────────────

def predict(image_bytes: bytes) -> dict:
    """
    Run inference on raw image bytes.

    Returns:
        {
            "damageScore": int,   # 0–100
            "confidence": float,  # 0.0–1.0
        }
    """
    model = _load_model()

    # ── STUB mode (no model artifact present) ─────────────────────────────────
    if model == "STUB":
        import random
        score = random.randint(10, 90)
        return {"damageScore": score, "confidence": round(random.uniform(0.70, 0.95), 2)}

    # ── Real inference ────────────────────────────────────────────────────────
    input_tensor = _preprocess(image_bytes)

    # TensorFlow example:
    # raw = model.predict(input_tensor)[0]  # shape: (num_classes,) or (1,)

    # PyTorch example:
    # import torch
    # with torch.no_grad():
    #     raw = model(torch.from_numpy(input_tensor)).numpy()[0]

    # Post-process: map model output → 0–100 score
    # Adjust this section to match your model's output format.
    # raw_score = float(raw[0])                # If output is a single regression value
    # damage_score = int(np.clip(raw_score * 100, 0, 100))
    # confidence = float(np.max(raw))

    raise NotImplementedError(
        "Uncomment and adapt the real inference block above for your model."
    )
