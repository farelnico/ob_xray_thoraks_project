"""
Helper untuk menjalankan inference & mengubah hasil ultralytics
menjadi schema response yang konsisten untuk frontend.
"""
import io
import time

from PIL import Image

from app import config
from app.schemas import BoundingBox, Detection, ImageInfo, PredictionResponse


def read_image_from_bytes(file_bytes: bytes) -> Image.Image:
    image = Image.open(io.BytesIO(file_bytes))
    image = image.convert("RGB")
    return image


def run_inference(
    model,
    model_name: str,
    image: Image.Image,
    filename: str,
    imgsz: int,
    conf: float,
    iou: float,
) -> PredictionResponse:
    width, height = image.size

    start = time.perf_counter()
    results = model.predict(
        source=image,
        imgsz=imgsz,
        conf=conf,
        iou=iou,
        device=None,  # model sudah di .to(DEVICE) saat load
        verbose=False,
    )
    elapsed_ms = (time.perf_counter() - start) * 1000

    detections = []
    result = results[0]

    if result.boxes is not None and len(result.boxes) > 0:
        for box in result.boxes:
            cls_id = int(box.cls.item())
            confidence = float(box.conf.item())
            x1, y1, x2, y2 = [float(v) for v in box.xyxy[0].tolist()]

            class_name = (
                config.CLASS_NAMES[cls_id]
                if cls_id < len(config.CLASS_NAMES)
                else str(cls_id)
            )

            detections.append(
                Detection(
                    class_id=cls_id,
                    class_name=class_name,
                    confidence=confidence,
                    bbox=BoundingBox(x1=x1, y1=y1, x2=x2, y2=y2),
                )
            )

    top_prediction = None
    if detections:
        top_prediction = max(detections, key=lambda d: d.confidence)

    return PredictionResponse(
        model_name=model_name,
        image=ImageInfo(width=width, height=height, filename=filename),
        detections=detections,
        inference_time_ms=round(elapsed_ms, 2),
        top_prediction=top_prediction,
    )
