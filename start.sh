#!/usr/bin/env bash
echo "========================================================"
echo "  AeroPulse - Smart Air Quality & Pollution Assistant"
echo "========================================================"
echo ""

# Start Backend
echo "[1/2] Starting FastAPI Backend on port 8000..."
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload &
BACKEND_PID=$!

# Start Frontend
echo "[2/2] Starting React Frontend on port 5173..."
cd frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "AeroPulse is launching!"
echo "Frontend: http://localhost:5173"
echo "Backend API Docs: http://127.0.0.1:8000/docs"
echo ""

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
