#!/bin/bash
# Start both backend and frontend

trap 'kill 0' EXIT

echo "Starting backend..."
cd backend && source .venv/bin/activate && uvicorn main:app --reload --port 8000 &

echo "Starting frontend..."
cd frontend && npm run dev &

wait
