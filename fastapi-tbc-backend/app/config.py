"""
Konfigurasi aplikasi.
Sesuaikan nama file .pt di folder models/ jika berbeda.
"""
import os
from pathlib import Path

# Root project (folder yang berisi app/ dan models/)
BASE_DIR = Path(__file__).resolve().parent.parent

# Folder tempat file .pt disimpan
MODEL_DIR = BASE_DIR / "models"

# Path model — SESUAIKAN nama file jika kamu menamainya berbeda
RTDETR_MODEL_PATH = MODEL_DIR / os.getenv("RTDETR_MODEL_FILENAME", "best_rtdetr.pt")
YOLOV8_MODEL_PATH = MODEL_DIR / os.getenv("YOLOV8_MODEL_FILENAME", "best_yolov8.pt")

# Kelas — urutan HARUS sama persis dengan data.yaml saat training
# (dari notebook: CLASS_NAMES = ['normal', 'tbc'])
CLASS_NAMES = ["normal", "tbc"]

# Ukuran input per model (sesuai konfigurasi training di notebook)
RTDETR_IMGSZ = 640
YOLOV8_IMGSZ = 512

# Default confidence & IoU threshold untuk inference
# Bisa dioverride per-request lewat query param di endpoint
DEFAULT_CONF_THRESHOLD = 0.25
DEFAULT_IOU_THRESHOLD = 0.45

# CORS — tambahkan origin frontend Next.js kamu di sini
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# Batas ukuran file upload (bytes) — default 10 MB
MAX_UPLOAD_SIZE = 10 * 1024 * 1024

# Ekstensi gambar yang diterima
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png"}
