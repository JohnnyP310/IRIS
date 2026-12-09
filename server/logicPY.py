import base64
import binascii
import io
import os
import secrets

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel
from PIL import Image, UnidentifiedImageError
from ultralytics import YOLO

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
model = YOLO("yolo11n.pt")
LABELS = {
    "person": "una persona", "bicycle": "una bicicleta", "car": "un automóvil",
    "dog": "un perro", "cat": "un gato", "chair": "una silla",
    "bottle": "una botella", "cup": "una taza", "book": "un libro",
    "cell phone": "un teléfono", "laptop": "una computadora", "dining table": "una mesa",
    "tv": "un televisor", "backpack": "una mochila",
}

class ImageRequest(BaseModel):
    image: str
    mimeType: str

@app.post("/api/detect")
def detect(payload: ImageRequest, x_iris_key: str = Header(default="")):
    expected_key = os.environ.get("IRIS_DETECTION_KEY", "")
    if not expected_key or not secrets.compare_digest(x_iris_key, expected_key):
        raise HTTPException(status_code=401, detail="Acceso no autorizado")
    if payload.mimeType != "image/jpeg" or len(payload.image) > 10_000_000:
        raise HTTPException(status_code=400, detail="Imagen no válida")
    try:
        image = Image.open(io.BytesIO(base64.b64decode(payload.image, validate=True))).convert("RGB")
    except (ValueError, binascii.Error, UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="Imagen no válida")
    result = model.predict(image, conf=0.5, verbose=False)[0]
    if not len(result.boxes):
        return {"label": "", "description": "No encontré ningún objeto con suficiente confianza."}
    box = max(result.boxes, key=lambda item: float(item.conf[0]))
    label = result.names[int(box.cls[0])]
    description = f"Veo {LABELS[label]}." if label in LABELS else f"Objeto detectado: {label}."
    return {"label": label, "description": description, "confidence": float(box.conf[0])}
