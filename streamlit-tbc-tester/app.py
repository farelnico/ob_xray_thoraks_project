"""
Streamlit app untuk testing API deteksi TBC (FastAPI backend).
Jalankan: streamlit run app.py
"""
import io

import requests
import streamlit as st
from PIL import Image, ImageDraw, ImageFont

st.set_page_config(page_title="TBC X-Ray Tester", page_icon="🩻", layout="wide")

# ------------------------------------------------------------------
# KONFIGURASI WARNA PER KELAS (samakan dengan notebook)
# ------------------------------------------------------------------
CLASS_COLORS = {
    "normal": "#00CC44",
    "tbc": "#FF4444",
}
DEFAULT_COLOR = "#3399FF"

MODEL_ENDPOINTS = {
    "RT-DETR": "rtdetr",
    "YOLOv8m": "yolov8",
}

# ------------------------------------------------------------------
# SIDEBAR
# ------------------------------------------------------------------
st.sidebar.title("⚙️ Pengaturan")

api_base_url = st.sidebar.text_input(
    "Base URL API", value="http://127.0.0.1:8000", help="Alamat FastAPI backend"
)

model_label = st.sidebar.selectbox("Pilih Model", list(MODEL_ENDPOINTS.keys()))
model_endpoint = MODEL_ENDPOINTS[model_label]

conf_threshold = st.sidebar.slider("Confidence Threshold", 0.0, 1.0, 0.25, 0.05)
iou_threshold = st.sidebar.slider("IoU Threshold", 0.0, 1.0, 0.45, 0.05)

st.sidebar.markdown("---")

# Cek status server
if st.sidebar.button("🔄 Cek Status Server"):
    try:
        res = requests.get(f"{api_base_url}/health", timeout=5)
        res.raise_for_status()
        data = res.json()
        st.sidebar.success("Server aktif ✅")
        st.sidebar.json(data)
    except Exception as e:
        st.sidebar.error(f"Gagal konek ke server: {e}")

# ------------------------------------------------------------------
# HEADER
# ------------------------------------------------------------------
st.title("🩻 TBC X-Ray Detector — Tester")
st.caption(
    "Tool internal untuk uji cepat model RT-DETR & YOLOv8m lewat FastAPI backend."
)

uploaded_file = st.file_uploader(
    "Upload gambar X-Ray (JPG/PNG)", type=["jpg", "jpeg", "png"]
)


def draw_boxes(image: Image.Image, detections: list) -> Image.Image:
    """Gambar bounding box + label di atas gambar."""
    annotated = image.copy().convert("RGB")
    draw = ImageDraw.Draw(annotated)

    try:
        font = ImageFont.truetype("arial.ttf", size=max(14, image.width // 40))
    except Exception:
        font = ImageFont.load_default()

    for det in detections:
        bbox = det["bbox"]
        x1, y1, x2, y2 = bbox["x1"], bbox["y1"], bbox["x2"], bbox["y2"]
        class_name = det["class_name"]
        confidence = det["confidence"]
        color = CLASS_COLORS.get(class_name, DEFAULT_COLOR)

        draw.rectangle([x1, y1, x2, y2], outline=color, width=3)

        label = f"{class_name} {confidence:.2f}"
        text_bbox = draw.textbbox((0, 0), label, font=font)
        text_w = text_bbox[2] - text_bbox[0]
        text_h = text_bbox[3] - text_bbox[1]

        draw.rectangle(
            [x1, max(0, y1 - text_h - 6), x1 + text_w + 6, y1],
            fill=color,
        )
        draw.text((x1 + 3, max(0, y1 - text_h - 4)), label, fill="white", font=font)

    return annotated


if uploaded_file is not None:
    original_image = Image.open(uploaded_file).convert("RGB")

    col1, col2 = st.columns(2)
    with col1:
        st.subheader("Gambar Asli")
        st.image(original_image, use_column_width=True)

    predict_clicked = st.button("🔍 Jalankan Prediksi", type="primary")

    if predict_clicked:
        with st.spinner(f"Menjalankan prediksi dengan {model_label} ..."):
            try:
                uploaded_file.seek(0)
                files = {"file": (uploaded_file.name, uploaded_file, uploaded_file.type)}
                params = {"conf": conf_threshold, "iou": iou_threshold}

                response = requests.post(
                    f"{api_base_url}/predict/{model_endpoint}",
                    files=files,
                    params=params,
                    timeout=60,
                )
                response.raise_for_status()
                result = response.json()

                detections = result.get("detections", [])
                annotated_image = draw_boxes(original_image, detections)

                with col2:
                    st.subheader(f"Hasil Deteksi — {model_label}")
                    st.image(annotated_image, use_column_width=True)

                st.markdown("---")

                # --- Diagnosis banner ---
                top_pred = result.get("top_prediction")
                if top_pred:
                    class_name = top_pred["class_name"]
                    confidence = top_pred["confidence"]
                    if class_name == "tbc":
                        st.error(
                            f"⚠️ Terindikasi **TBC** — confidence {confidence:.1%}"
                        )
                    else:
                        st.success(
                            f"✅ Terindikasi **Normal** — confidence {confidence:.1%}"
                        )
                else:
                    st.info("Tidak ada objek terdeteksi di atas threshold.")

                # --- Detail metrics ---
                m1, m2, m3 = st.columns(3)
                m1.metric("Model", result.get("model_name", "-"))
                m2.metric("Waktu Inference", f"{result.get('inference_time_ms', 0)} ms")
                m3.metric("Jumlah Deteksi", len(detections))

                # --- Tabel detail deteksi ---
                if detections:
                    st.subheader("Detail Deteksi")
                    table_data = [
                        {
                            "Kelas": d["class_name"],
                            "Confidence": f"{d['confidence']:.2%}",
                            "X1": round(d["bbox"]["x1"], 1),
                            "Y1": round(d["bbox"]["y1"], 1),
                            "X2": round(d["bbox"]["x2"], 1),
                            "Y2": round(d["bbox"]["y2"], 1),
                        }
                        for d in detections
                    ]
                    st.dataframe(table_data, use_container_width=True)

                with st.expander("Lihat Raw JSON Response"):
                    st.json(result)

            except requests.exceptions.ConnectionError:
                st.error(
                    f"Tidak bisa konek ke {api_base_url}. "
                    f"Pastikan FastAPI backend sudah jalan (uvicorn app.main:app --port 8000)."
                )
            except requests.exceptions.HTTPError as e:
                st.error(f"Server error: {e.response.status_code} — {e.response.text}")
            except Exception as e:
                st.error(f"Terjadi kesalahan: {e}")
else:
    st.info("⬆️ Upload gambar X-Ray dulu untuk mulai testing.")
