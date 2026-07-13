"""
Loader untuk model RT-DETR dan YOLOv8m.
Model di-load sekali (singleton) saat pertama kali dipakai / saat startup,
supaya request predict tidak perlu load ulang tiap kali (lambat).
"""
import logging
import torch

from app import config

logger = logging.getLogger("uvicorn.error")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

_rtdetr_model = None
_yolov8_model = None


def get_device() -> str:
    return DEVICE


def load_rtdetr_model():
    global _rtdetr_model
    if _rtdetr_model is None:
        from ultralytics import RTDETR

        if not config.RTDETR_MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model RT-DETR tidak ditemukan di: {config.RTDETR_MODEL_PATH}. "
                f"Pastikan file best.pt sudah ditaruh di folder models/."
            )
        logger.info(f"Loading RT-DETR model dari {config.RTDETR_MODEL_PATH} ...")
        _rtdetr_model = RTDETR(str(config.RTDETR_MODEL_PATH))
        _rtdetr_model.to(DEVICE)
        logger.info("RT-DETR model berhasil dimuat.")
    return _rtdetr_model


def load_yolov8_model():
    global _yolov8_model
    if _yolov8_model is None:
        from ultralytics import YOLO

        if not config.YOLOV8_MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model YOLOv8m tidak ditemukan di: {config.YOLOV8_MODEL_PATH}. "
                f"Pastikan file best.pt sudah ditaruh di folder models/."
            )
        logger.info(f"Loading YOLOv8m model dari {config.YOLOV8_MODEL_PATH} ...")
        _yolov8_model = YOLO(str(config.YOLOV8_MODEL_PATH))
        _yolov8_model.to(DEVICE)
        logger.info("YOLOv8m model berhasil dimuat.")
    return _yolov8_model


def is_rtdetr_loaded() -> bool:
    return _rtdetr_model is not None


def is_yolov8_loaded() -> bool:
    return _yolov8_model is not None


def preload_all_models():
    """Dipanggil saat startup FastAPI supaya request pertama tidak lambat.
    Jika model belum ada di folder models/, cukup log warning (tidak crash server)."""
    for name, loader in (("RT-DETR", load_rtdetr_model), ("YOLOv8m", load_yolov8_model)):
        try:
            loader()
        except FileNotFoundError as e:
            logger.warning(f"[STARTUP] {name} belum bisa di-load: {e}")
