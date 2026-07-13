@echo off
echo ============================================
echo   TBC X-Ray Detector — Backend FastAPI
echo ============================================
echo.
echo Starting FastAPI server...
echo API docs: http://localhost:8000/docs
echo.
cd /d G:\ob_xray_thoraks_project\backend
call G:\ob_xray_thoraks_project\venv\Scripts\activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause