# TBC X-Ray Tester (Streamlit)

Tool internal untuk uji cepat API deteksi TBC (FastAPI backend), tanpa perlu
frontend Next.js. Cocok buat validasi visual hasil bounding box sebelum
diserahkan ke tim frontend.

## Setup

```bash
cd streamlit-tbc-tester
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt
```

## Jalankan

**Pastikan FastAPI backend (`fastapi-tbc-backend`) sudah jalan dulu** di
`http://127.0.0.1:8000` (lihat project itu), baru jalankan tester ini:

```bash
streamlit run app.py
```

Browser otomatis terbuka ke `http://localhost:8501`.

## Cara pakai

1. Di sidebar, klik **"Cek Status Server"** dulu untuk memastikan backend hidup
   dan kedua model sudah ke-load.
2. Pilih model (**RT-DETR** atau **YOLOv8m**) di sidebar.
3. Atur `Confidence Threshold` / `IoU Threshold` kalau perlu.
4. Upload gambar X-Ray (JPG/PNG).
5. Klik **"Jalankan Prediksi"**.
6. Hasil yang muncul:
   - Gambar asli vs gambar dengan bounding box
   - Banner diagnosis (TBC / Normal) berdasarkan `top_prediction`
   - Metric: model, waktu inference, jumlah deteksi
   - Tabel detail semua deteksi (kelas, confidence, koordinat bbox)
   - Raw JSON response (buat debugging / cek format sebelum dipakai frontend)

## Kalau base URL API berbeda

Ubah langsung di kolom **"Base URL API"** di sidebar (misal kalau backend
jalan di port lain, atau nanti sudah di-deploy ke server).
