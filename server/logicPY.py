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
# Las 80 clases de COCO que reconoce YOLO, en español para la síntesis de voz.
LABELS = {
    "person": "una persona", "bicycle": "una bicicleta", "car": "un automóvil",
    "motorcycle": "una motocicleta", "airplane": "un avión", "bus": "un autobús",
    "train": "un tren", "truck": "un camión", "boat": "un barco",
    "traffic light": "un semáforo", "fire hydrant": "un hidrante", "stop sign": "una señal de alto",
    "parking meter": "un parquímetro", "bench": "un banco", "bird": "un pájaro",
    "cat": "un gato", "dog": "un perro", "horse": "un caballo",
    "sheep": "una oveja", "cow": "una vaca", "elephant": "un elefante",
    "bear": "un oso", "zebra": "una cebra", "giraffe": "una jirafa",
    "backpack": "una mochila", "umbrella": "un paraguas", "handbag": "un bolso",
    "tie": "una corbata", "suitcase": "una maleta", "frisbee": "un disco volador",
    "skis": "unos esquís", "snowboard": "una tabla de nieve", "sports ball": "una pelota",
    "kite": "una cometa", "baseball bat": "un bate de béisbol", "baseball glove": "un guante de béisbol",
    "skateboard": "una patineta", "surfboard": "una tabla de surf", "tennis racket": "una raqueta de tenis",
    "bottle": "una botella", "wine glass": "una copa", "cup": "una taza",
    "fork": "un tenedor", "knife": "un cuchillo", "spoon": "una cuchara",
    "bowl": "un tazón", "banana": "un plátano", "apple": "una manzana",
    "sandwich": "un sándwich", "orange": "una naranja", "broccoli": "un brócoli",
    "carrot": "una zanahoria", "hot dog": "un perro caliente", "pizza": "una pizza",
    "donut": "una dona", "cake": "un pastel", "chair": "una silla",
    "couch": "un sofá", "potted plant": "una planta en maceta", "bed": "una cama",
    "dining table": "una mesa", "toilet": "un inodoro", "tv": "un televisor",
    "laptop": "una computadora portátil", "mouse": "un ratón de computadora", "remote": "un control remoto",
    "keyboard": "un teclado", "cell phone": "un teléfono", "microwave": "un microondas",
    "oven": "un horno", "toaster": "una tostadora", "sink": "un lavabo",
    "refrigerator": "un refrigerador", "book": "un libro", "clock": "un reloj",
    "vase": "un jarrón", "scissors": "unas tijeras", "teddy bear": "un oso de peluche",
    "hair drier": "un secador de pelo", "toothbrush": "un cepillo de dientes",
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
