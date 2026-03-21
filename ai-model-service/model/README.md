# AI Model Artifact

Place the pre-built model file here.

## Expected file name
`damage_predictor.h5`   (TensorFlow/Keras)
or adapt `inference.py` for PyTorch (`.pt`/`.pth`) or ONNX (`.onnx`).

## Without the model file
The service runs in **STUB mode** — it returns a synthetic random score (10–90)
so the rest of the system can be developed and tested end-to-end.

## Input expected by the model
- Image resized to **224 × 224 px**, RGB
- Normalised to `[0, 1]` (divided by 255)
- Batch dimension: `(1, 224, 224, 3)`

## Output expected
- Single regression value `[0.0 – 1.0]` → multiplied by 100 to get the 0–100 score
- OR a classification probability array — adapt `inference.py` accordingly.
