# ============================================================
# main.py — FastAPI Backend
# TBC X-Ray Detector API
# ============================================================

import sys
import io
import base64
import cv2
import numpy as np
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image

# ============================================================
# PATH SETUP
# ============================================================

BASE_DIR   = Path(__file__).parent.parent
MODELS_DIR = BASE_DIR / 'models'

sys.path.insert(0, str(BASE_DIR / 'app'))

# ============================================================
# IMPORT DETECTOR
# ============================================================

from detector import TBCDetector

# ============================================================
# INISIALISASI APP
# ============================================================

app = FastAPI(
    title       = 'TBC X-Ray Detector API',
    description = 'API untuk deteksi TBC pada X-Ray Thorax menggunakan RT-DETR & YOLOv8',
    version     = '1.0.0'
)

# ============================================================
# CORS — Izinkan Next.js akses API
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins     = [
        'http://localhost:3000',
        'http://192.168.31.21:3000', 
    ],
    allow_credentials = True,
    allow_methods     = ['*'],
    allow_headers     = ['*'],
)
# ============================================================
# LOAD MODEL SAAT SERVER START
# ============================================================

detector = TBCDetector()

@app.on_event('startup')
async def load_models():
    print('[API] Loading models...')
    ok, msg = detector.load_all()
    if ok:
        print('[API] ✅ Semua model berhasil dimuat!')
    else:
        print(f'[API] ❌ Gagal load model: {msg}')

# ============================================================
# HELPER: NUMPY IMAGE → BASE64
# ============================================================

def image_to_base64(image_np: np.ndarray) -> str:
    """
    Konversi numpy array RGB → base64 string
    untuk dikirim ke frontend via JSON
    """
    img_rgb  = image_np.astype(np.uint8)
    img_bgr  = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR)
    _, buffer = cv2.imencode('.jpg', img_bgr, [cv2.IMWRITE_JPEG_QUALITY, 90])
    b64_str  = base64.b64encode(buffer).decode('utf-8')
    return f'data:image/jpeg;base64,{b64_str}'


# ============================================================
# HELPER: UPLOAD FILE → NUMPY
# ============================================================

async def file_to_numpy(file: UploadFile) -> np.ndarray:
    """
    Konversi uploaded file → numpy array BGR
    """
    contents = await file.read()
    np_arr   = np.frombuffer(contents, np.uint8)
    img_bgr  = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    return img_bgr


# ============================================================
# HELPER: SAVE TEMP FILE
# ============================================================

async def save_temp(file: UploadFile) -> Path:
    """
    Simpan uploaded file ke temp folder
    Return path file temporary
    """
    temp_dir = BASE_DIR / 'backend' / 'temp'
    temp_dir.mkdir(exist_ok=True)

    temp_path = temp_dir / file.filename
    contents  = await file.read()

    with open(temp_path, 'wb') as f:
        f.write(contents)

    return temp_path


# ============================================================
# ENDPOINT: ROOT — Health Check
# ============================================================

@app.get('/')
async def root():
    return {
        'status'  : 'running',
        'message' : 'TBC X-Ray Detector API is running!',
        'models'  : detector.get_status()
    }


# ============================================================
# ENDPOINT: STATUS MODEL
# ============================================================

@app.get('/status')
async def get_status():
    status = detector.get_status()
    return {
        'rtdetr_loaded' : status['rtdetr_loaded'],
        'yolo_loaded'   : status['yolo_loaded'],
        'device'        : status['device'],
    }


# ============================================================
# ENDPOINT: PREDICT SINGLE MODEL
# ============================================================

@app.post('/predict')
async def predict(
    file       : UploadFile = File(...),
    model_name : str        = Form('rtdetr'),
    conf       : float      = Form(0.5),
    iou        : float      = Form(0.5),
):
    """
    Prediksi dengan satu model.

    Parameters:
    - file       : gambar X-Ray (.jpg/.png)
    - model_name : 'rtdetr' atau 'yolo'
    - conf       : confidence threshold (0.1 - 0.9)
    - iou        : iou threshold (0.1 - 0.9)

    Returns:
    - JSON hasil deteksi + gambar base64
    """
    try:
        # Simpan temp file
        temp_path = await save_temp(file)

        # Jalankan deteksi
        result = detector.predict(
            image_path = temp_path,
            model_name = model_name,
            conf       = conf,
            iou        = iou,
        )

        # Konversi image ke base64
        img_b64 = image_to_base64(result['image_result'])

        # Cleanup temp
        temp_path.unlink(missing_ok=True)

        return JSONResponse({
            'success'    : True,
            'model'      : model_name.upper(),
            'image_b64'  : img_b64,
            'detections' : result['detections'],
            'summary'    : result['summary'],
        })

    except Exception as e:
        return JSONResponse(
            status_code = 500,
            content     = {
                'success' : False,
                'error'   : str(e)
            }
        )


# ============================================================
# ENDPOINT: PREDICT COMPARE (RT-DETR vs YOLOv8)
# ============================================================

@app.post('/predict/compare')
async def predict_compare(
    file : UploadFile = File(...),
    conf : float      = Form(0.5),
    iou  : float      = Form(0.5),
):
    """
    Prediksi dengan RT-DETR dan YOLOv8 sekaligus.

    Returns:
    - JSON hasil kedua model + gambar base64 keduanya
    """
    try:
        # Simpan temp file
        temp_path = await save_temp(file)

        # Jalankan kedua model
        result_rt, result_yl = detector.predict_compare(
            image_path = temp_path,
            conf       = conf,
            iou        = iou,
        )

        # Konversi kedua image ke base64
        img_rt_b64 = image_to_base64(result_rt['image_result'])
        img_yl_b64 = image_to_base64(result_yl['image_result'])

        # Cleanup temp
        temp_path.unlink(missing_ok=True)

        return JSONResponse({
            'success' : True,
            'rtdetr'  : {
                'image_b64'  : img_rt_b64,
                'detections' : result_rt['detections'],
                'summary'    : result_rt['summary'],
            },
            'yolo'    : {
                'image_b64'  : img_yl_b64,
                'detections' : result_yl['detections'],
                'summary'    : result_yl['summary'],
            },
        })

    except Exception as e:
        return JSONResponse(
            status_code = 500,
            content     = {
                'success' : False,
                'error'   : str(e)
            }
        )