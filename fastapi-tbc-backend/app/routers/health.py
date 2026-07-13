from fastapi import APIRouter

from app import model_loader
from app.schemas import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
def health_check():
    return HealthResponse(
        status="ok",
        rtdetr_loaded=model_loader.is_rtdetr_loaded(),
        yolov8_loaded=model_loader.is_yolov8_loaded(),
        device=model_loader.get_device(),
    )
