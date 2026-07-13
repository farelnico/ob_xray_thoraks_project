from typing import List, Optional
from pydantic import BaseModel, Field


class BoundingBox(BaseModel):
    """Koordinat bounding box dalam piksel, sesuai ukuran gambar asli."""
    x1: float
    y1: float
    x2: float
    y2: float


class Detection(BaseModel):
    class_id: int
    class_name: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    bbox: BoundingBox


class ImageInfo(BaseModel):
    width: int
    height: int
    filename: str


class PredictionResponse(BaseModel):
    model_name: str            # "rtdetr" atau "yolov8m"
    image: ImageInfo
    detections: List[Detection]
    inference_time_ms: float
    # Diagnosis ringkas: kelas dengan confidence tertinggi (jika ada deteksi)
    top_prediction: Optional[Detection] = None


class HealthResponse(BaseModel):
    status: str
    rtdetr_loaded: bool
    yolov8_loaded: bool
    device: str


class ErrorResponse(BaseModel):
    detail: str
