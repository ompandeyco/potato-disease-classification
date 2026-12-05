

import logging
import os
from io import BytesIO
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from PIL import Image
import tensorflow as tf
import uvicorn

from guidance_data import get_guidance_for_class

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI()

origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "*"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
potential_paths = [
    os.path.join(BASE_DIR, "..", "potatoes.h5"),
    os.path.join(BASE_DIR, "..", "saved_models", "3"),
    os.path.join(BASE_DIR, "..", "saved_models", "1"),
    os.path.join(BASE_DIR, "potatoes.h5"),
    "potatoes.h5",
    "../potatoes.h5",
    "saved_models/3",
    "saved_models/1"
]
model_path = os.path.abspath(
    next((p for p in potential_paths if os.path.exists(p)), os.path.join(BASE_DIR, "..", "potatoes.h5"))
)
MODEL = tf.keras.models.load_model(model_path, compile=False)

VALIDATOR_PATH = os.path.abspath(
    os.path.join(BASE_DIR, "..", "saved_models", "potato_leaf_validator.h5")
)
VALIDATOR_BACKBONE = tf.keras.applications.MobileNetV2(
    weights="imagenet", include_top=False, pooling="avg", input_shape=(224, 224, 3)
)
VALIDATOR_PREPROCESS = tf.keras.applications.mobilenet_v2.preprocess_input
VALIDATOR_HEAD = tf.keras.models.load_model(VALIDATOR_PATH, compile=False)

# Empirically calibrated thresholds (see validation benchmarks):
# - MIN_PIXEL_STD: rejects blank/solid-color images
# - MIN_LAPLACIAN_VARIANCE: sharp leaves >= 512.9 vs Gaussian-blurred (r>=3) <= 4.4
# - LEAF_VALIDATOR_THRESHOLD: calibrated on stratified 226-image val set
#   (EB=100.0%, LB=98.0%, Healthy=100.0%, Potato FRR=0.8%, OtherCrop FAR=2.3%, NonLeaf FAR=0.0%)
# - DISEASE_CONFIDENCE_THRESHOLD: separates clean potato leaves (p10=0.888) from degraded/ambiguous inputs
MIN_PIXEL_STD = 10.0
MIN_LAPLACIAN_VARIANCE = 50.0
LEAF_VALIDATOR_THRESHOLD = 0.50
DISEASE_CONFIDENCE_THRESHOLD = 0.75

INVALID_IMAGE_MESSAGE = "Unable to Identify. Please upload a valid potato leaf image."
INVALID_IMAGE_MESSAGE_HI = "पहचान नहीं हो सकी। कृपया आलू के पत्ते की सही तस्वीर अपलोड करें।"
UNCERTAIN_MESSAGE = "Uncertain Prediction. Please upload a clearer potato leaf image."
UNCERTAIN_MESSAGE_HI = "अनिश्चित परिणाम (Uncertain Prediction)। कृपया आलू के पत्ते की अधिक स्पष्ट तस्वीर अपलोड करें।"


def _model_has_rescaling(model: tf.keras.Model) -> bool:
    """Return True if the model already contains a Keras Rescaling layer."""
    for layer in model.layers:
        if isinstance(layer, tf.keras.layers.Rescaling):
            return True
        if hasattr(layer, "layers") and _model_has_rescaling(layer):
            return True
    return False


HAS_INTERNAL_RESCALING = _model_has_rescaling(MODEL)
logger.info(
    "Loaded disease model from %s | input_shape=%s | internal_rescaling=%s",
    model_path,
    MODEL.input_shape,
    HAS_INTERNAL_RESCALING,
)
logger.info("Loaded potato leaf validator from %s", VALIDATOR_PATH)

CLASS_NAMES = ["Early Blight", "Late Blight", "Healthy"]


@app.get("/ping")
async def ping():
    return "Hello, I am alive"


@app.get("/guidance/{condition}")
async def get_guidance(condition: str):
    guidance = get_guidance_for_class(condition)
    if guidance is None:
        raise HTTPException(status_code=404, detail="Verified guidance not available for this condition.")
    return guidance


def compute_laplacian_variance(pil_image: Image.Image) -> float:
    """Measure image sharpness using 3x3 Laplacian variance on a 256x256 grayscale image."""
    gray = np.array(pil_image.convert("L").resize((256, 256)), dtype=np.float32)
    lap = (
        gray[:-2, 1:-1]
        + gray[2:, 1:-1]
        + gray[1:-1, :-2]
        + gray[1:-1, 2:]
        - 4.0 * gray[1:-1, 1:-1]
    )
    return float(np.var(lap))


def validate_potato_leaf(pil_image: Image.Image) -> tuple[bool, float, str]:
    """Check image quality/sharpness and run the MobileNetV2 potato-leaf binary validator."""
    rgb_256 = np.array(pil_image.convert("RGB").resize((256, 256)), dtype=np.float32)
    pixel_std = float(np.std(rgb_256))
    if pixel_std < MIN_PIXEL_STD:
        return False, 0.0, f"blank_or_low_variance (std={pixel_std:.2f})"

    lap_var = compute_laplacian_variance(pil_image)
    if lap_var < MIN_LAPLACIAN_VARIANCE:
        return False, 0.0, f"blurry_image (lap_var={lap_var:.2f})"

    arr_224 = np.array(pil_image.convert("RGB").resize((224, 224)), dtype=np.float32)
    feat = VALIDATOR_BACKBONE.predict(
        VALIDATOR_PREPROCESS(np.expand_dims(arr_224, 0)), verbose=0
    )
    p_potato = float(VALIDATOR_HEAD.predict(feat, verbose=0)[0][0])
    if p_potato < LEAF_VALIDATOR_THRESHOLD:
        return False, p_potato, f"non_potato_leaf (p_potato={p_potato:.4f}, lap_var={lap_var:.1f})"

    return True, p_potato, f"valid_potato_leaf (p_potato={p_potato:.4f}, lap_var={lap_var:.1f})"


def preprocess_for_disease_model(pil_image: Image.Image) -> np.ndarray:
    image = np.array(pil_image.convert("RGB").resize((256, 256)), dtype=np.float32)
    if not HAS_INTERNAL_RESCALING:
        image = image / 255.0
    return image


@app.post("/predict")
async def predict(
    file: UploadFile = File(...)
):
    raw_bytes = await file.read()
    try:
        pil_image = Image.open(BytesIO(raw_bytes))
        pil_image.load()
    except Exception as exc:
        logger.warning("Rejected invalid/corrupt image file=%s | error=%s", file.filename, exc)
        return {
            "status": "invalid",
            "class": "Unable to Identify",
            "confidence": 0.0,
            "potato_leaf_score": 0.0,
            "message": INVALID_IMAGE_MESSAGE,
            "messages": {
                "en": INVALID_IMAGE_MESSAGE,
                "hi": INVALID_IMAGE_MESSAGE_HI,
            },
        }

    is_valid, p_potato, reason = validate_potato_leaf(pil_image)
    if not is_valid:
        logger.info("Rejected image | file=%s | reason=%s", file.filename, reason)
        return {
            "status": "invalid",
            "class": "Unable to Identify",
            "confidence": 0.0,
            "potato_leaf_score": round(p_potato, 4),
            "message": INVALID_IMAGE_MESSAGE,
            "messages": {
                "en": INVALID_IMAGE_MESSAGE,
                "hi": INVALID_IMAGE_MESSAGE_HI,
            },
        }

    image = preprocess_for_disease_model(pil_image)
    img_batch = np.expand_dims(image, 0)

    predictions = MODEL.predict(img_batch, verbose=0)
    raw_probs = predictions[0]
    predicted_index = int(np.argmax(raw_probs))
    predicted_class = CLASS_NAMES[predicted_index]
    confidence = float(np.max(raw_probs))

    if confidence < DISEASE_CONFIDENCE_THRESHOLD:
        logger.info(
            "Uncertain prediction | file=%s | %s | raw_probs=%s | top_label=%s (%.2f%%)",
            file.filename,
            reason,
            [round(float(p), 6) for p in raw_probs],
            predicted_class,
            confidence * 100.0,
        )
        return {
            "status": "uncertain",
            "class": "Uncertain Prediction",
            "confidence": confidence,
            "potato_leaf_score": round(p_potato, 4),
            "message": UNCERTAIN_MESSAGE,
            "messages": {
                "en": UNCERTAIN_MESSAGE,
                "hi": UNCERTAIN_MESSAGE_HI,
            },
        }

    logger.info(
        "Inference | file=%s | %s | input_shape=%s | range=[%.4f, %.4f] | raw_probs=%s | class_index=%d | label=%s (%.2f%%)",
        file.filename,
        reason,
        img_batch.shape,
        float(image.min()),
        float(image.max()),
        [round(float(p), 6) for p in raw_probs],
        predicted_index,
        predicted_class,
        confidence * 100.0,
    )

    return {
        "status": "valid",
        "class": predicted_class,
        "confidence": confidence,
        "potato_leaf_score": round(p_potato, 4),
        "message": "",
        "guidance": get_guidance_for_class(predicted_class),
    }


if __name__ == "__main__":
    uvicorn.run(app, host='localhost', port=8000)

