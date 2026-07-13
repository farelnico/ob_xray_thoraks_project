# Folder Model

Taruh 2 file berikut di folder ini (hasil training dari notebook):

- `best_rtdetr.pt`  → hasil training RT-DETR (dari `RTDETR_BEST_MODEL` / `weights/best.pt`)
- `best_yolov8.pt`  → hasil training YOLOv8m (dari `weights/best.pt`)

Jika nama file kamu berbeda, tidak perlu rename — cukup atur lewat
environment variable di file `.env` (lihat `.env.example` di root project):

```
RTDETR_MODEL_FILENAME=nama_file_kamu.pt
YOLOV8_MODEL_FILENAME=nama_file_kamu.pt
```
