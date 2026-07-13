# TBC X-Ray Detector — Backend API

FastAPI backend untuk deteksi Tuberkulosis (TBC) pada citra X-Ray thorax,
menggunakan model **RT-DETR** dan **YOLOv8m** hasil training (lihat notebook).

## 1. Setup

```bash
cd fastapi-tbc-backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt
```

Taruh file model di folder `models/`:

```
models/
├── best_rtdetr.pt
└── best_yolov8.pt
```

(Lihat `models/README.md` jika nama file kamu berbeda.)

Jika perlu mengganti origin frontend (default `http://localhost:3000`),
edit `ALLOWED_ORIGINS` di `app/config.py`.

## 2. Jalankan server

```bash
uvicorn app.main:app --reload --port 8000
```

- Swagger docs (bisa dicoba langsung dari browser): http://localhost:8000/docs
- Health check: http://localhost:8000/health

## 3. Endpoint untuk Frontend

### `GET /health`
Cek status server & apakah kedua model berhasil dimuat.

```json
{
  "status": "ok",
  "rtdetr_loaded": true,
  "yolov8_loaded": true,
  "device": "cuda"
}
```

### `POST /predict/rtdetr`
### `POST /predict/yolov8`

Request: `multipart/form-data`
- `file`: gambar X-Ray (JPG/PNG)
- Query params opsional: `conf` (default 0.25), `iou` (default 0.45)

Contoh dari frontend (JavaScript / fetch):

```js
const formData = new FormData();
formData.append("file", imageFile);

const res = await fetch("http://localhost:8000/predict/yolov8?conf=0.25", {
  method: "POST",
  body: formData,
});
const result = await res.json();
```

Response:

```json
{
  "model_name": "yolov8m",
  "image": { "width": 512, "height": 512, "filename": "xray1.jpg" },
  "detections": [
    {
      "class_id": 1,
      "class_name": "tbc",
      "confidence": 0.91,
      "bbox": { "x1": 120.5, "y1": 80.2, "x2": 300.1, "y2": 260.7 }
    }
  ],
  "inference_time_ms": 145.32,
  "top_prediction": {
    "class_id": 1,
    "class_name": "tbc",
    "confidence": 0.91,
    "bbox": { "x1": 120.5, "y1": 80.2, "x2": 300.1, "y2": 260.7 }
  }
}
```

Catatan untuk frontend:
- `bbox` dalam satuan **piksel**, relatif terhadap ukuran gambar asli (`image.width` / `image.height`) — jadi kalau di-render di canvas yang di-resize, tinggal scale ulang pakai rasio itu.
- `detections` bisa kosong (`[]`) kalau tidak ada objek terdeteksi di atas threshold `conf` → tampilkan sebagai "Normal / tidak terdeteksi TBC".
- `top_prediction` = deteksi dengan confidence tertinggi, memudahkan untuk "diagnosis banner".
- Kalau model belum ditaruh di `models/`, endpoint akan balas `503` dengan pesan jelas di `detail`.

## 4. Struktur Project

```
fastapi-tbc-backend/
├── app/
│   ├── main.py           # entrypoint FastAPI + CORS
│   ├── config.py         # path model, class names, threshold, dll
│   ├── schemas.py        # response schema (Pydantic)
│   ├── model_loader.py   # load model sekali (singleton)
│   ├── inference.py      # helper jalankan predict & format hasil
│   └── routers/
│       ├── health.py
│       └── predict.py
├── models/                # taruh best_rtdetr.pt & best_yolov8.pt di sini
├── requirements.txt
├── .env.example
└── README.md
```

## 5. Yang perlu disesuaikan

- **Nama kelas**: sudah diset `["normal", "tbc"]` sesuai notebook — kalau urutan
  index di `data.yaml` kamu beda, ubah di `app/config.py`.
- **imgsz**: RT-DETR = 640, YOLOv8m = 512, sudah sesuai konfigurasi training di notebook.
- **CORS origin**: tambahkan domain frontend production di `app/config.py`
  kalau sudah deploy (sekarang masih localhost:3000).
