@echo off
echo ========================================================
echo   AeroPulse - Smart Air Quality & Pollution Assistant
echo ========================================================
echo.

echo [1/2] Starting FastAPI Backend on port 8000...
start cmd /k "python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Starting React Frontend on port 5173...
start cmd /k "cd frontend && npm run dev"

echo.
echo AeroPulse is launching!
echo Frontend: http://localhost:5173
echo Backend API Docs: http://127.0.0.1:8000/docs
echo.
