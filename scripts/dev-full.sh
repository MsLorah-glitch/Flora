#!/usr/bin/env bash
# Run frontend (Vite) and FastAPI backend together for local development.
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

BACKEND_PY="$ROOT/Backend/.venv/bin/python"
if [ ! -x "$BACKEND_PY" ]; then
  echo "Backend virtualenv not found. Run ./setup.sh first."
  exit 1
fi

cleanup() {
  trap - EXIT INT TERM
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
  wait "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "▶ Starting FastAPI backend on http://localhost:8000"
(cd Backend && "$BACKEND_PY" run.py) &
BACKEND_PID=$!

echo "▶ Starting Vite frontend on http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "SYSTEM WITNESS™ dev stack running."
echo "  Frontend: http://localhost:5173  (API proxied to backend)"
echo "  Backend:  http://localhost:8000/docs"
echo "  Admin:    http://localhost:5173/admin"
echo ""
echo "Press Ctrl+C to stop both."

wait
