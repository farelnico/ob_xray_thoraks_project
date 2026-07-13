from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app import config, model_loader
from app.inference import read_image_from_bytes, run_inference
from app.schemas import PredictionResponse

router = APIRouter(prefix="/predict", tags=["Prediction"])


async def _validate_and_read(file: UploadFile) -> bytes:
    if file.content_type not in config.ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Tipe file '{file.content_type}' tidak didukung. "
            f"Gunakan JPG atau PNG.",
        )

    file_bytes = await file.read()

    if len(file_bytes) > config.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"Ukuran file melebihi batas maksimum "
            f"({config.MAX_UPLOAD_SIZE // (1024 * 1024)} MB).",
        )

    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="File kosong / tidak valid.")

    return file_bytes


@router.post("/rtdetr", response_model=PredictionResponse)
async def predict_rtdetr(
    file: UploadFile = File(..., description="File gambar X-Ray (JPG/PNG)"),
    conf: float = Query(config.DEFAULT_CONF_THRESHOLD, ge=0.0, le=1.0),
    iou: float = Query(config.DEFAULT_IOU_THRESHOLD, ge=0.0, le=1.0),
):
    """Jalankan deteksi TBC menggunakan model RT-DETR."""
    file_bytes = await _validate_and_read(file)

    try:
        model = model_loader.load_rtdetr_model()
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))

    try:
        image = read_image_from_bytes(file_bytes)
    except Exception:
        raise HTTPException(status_code=400, detail="Gagal membaca file gambar.")

    try:
        return run_inference(
            model=model,
            model_name="rtdetr",
            image=image,
            filename=file.filename or "upload.jpg",
            imgsz=config.RTDETR_IMGSZ,
            conf=conf,
            iou=iou,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference gagal: {e}")


@router.post("/yolov8", response_model=PredictionResponse)
async def predict_yolov8(
    file: UploadFile = File(..., description="File gambar X-Ray (JPG/PNG)"),
    conf: float = Query(config.DEFAULT_CONF_THRESHOLD, ge=0.0, le=1.0),
    iou: float = Query(config.DEFAULT_IOU_THRESHOLD, ge=0.0, le=1.0),
):
    """Jalankan deteksi TBC menggunakan model YOLOv8m."""
    file_bytes = await _validate_and_read(file)

    try:
        model = model_loader.load_yolov8_model()
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))

    try:
        image = read_image_from_bytes(file_bytes)
    except Exception:
        raise HTTPException(status_code=400, detail="Gagal membaca file gambar.")

    try:
        return run_inference(
            model=model,
            model_name="yolov8m",
            image=image,
            filename=file.filename or "upload.jpg",
            imgsz=config.YOLOV8_IMGSZ,
            conf=conf,
            iou=iou,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference gagal: {e}")
