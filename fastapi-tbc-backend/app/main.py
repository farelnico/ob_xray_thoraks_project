import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import config, model_loader
from app.routers import health, predict

logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title="TBC X-Ray Detector API",
    description="API untuk deteksi Tuberkulosis pada citra X-Ray thorax "
    "menggunakan model RT-DETR dan YOLOv8m.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(predict.router)


@app.on_event("startup")
def on_startup():
    # Preload model saat server start supaya request pertama tidak lambat.
    # Jika file .pt belum ada, server tetap jalan (hanya warning di log),
    # sehingga endpoint /health tetap bisa diakses untuk debugging.
    model_loader.preload_all_models()


@app.get("/")
def root():
    return {
        "message": "TBC X-Ray Detector API is running.",
        "docs": "/docs",
        "health": "/health",
    }
