#!/usr/bin/env bash
# SYSTEM WITNESS™ — local environment bootstrap
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "▶ SYSTEM WITNESS™ setup"
echo "------------------------"

if ! command -v node >/dev/null 2>&1; then
  echo "✗ Node.js is required (v18+). Install it from https://nodejs.org and re-run this script."
  exit 1
fi

NODE_MAJOR=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "✗ Node.js v18+ required, found $(node -v)."
  exit 1
fi
echo "✓ Node $(node -v) detected"

if ! command -v python3 >/dev/null 2>&1; then
  echo "✗ Python 3 is required (3.10+). Install it and re-run this script."
  exit 1
fi
PY_MAJOR=$(python3 -c 'import sys; print(sys.version_info.major)')
PY_MINOR=$(python3 -c 'import sys; print(sys.version_info.minor)')
if [ "$PY_MAJOR" -lt 3 ] || { [ "$PY_MAJOR" -eq 3 ] && [ "$PY_MINOR" -lt 10 ]; }; then
  echo "✗ Python 3.10+ required, found $(python3 --version)."
  exit 1
fi
echo "✓ $(python3 --version) detected"

echo "▶ Installing frontend dependencies..."
npm install

echo "▶ Setting up Python backend virtualenv..."
if [ ! -d Backend/.venv ]; then
  python3 -m venv Backend/.venv
fi
Backend/.venv/bin/pip install --upgrade pip
Backend/.venv/bin/pip install -r Backend/requirements.txt
echo "✓ Backend dependencies installed"

if [ ! -f .env ]; then
  cp .env.example .env
  echo "✓ Created .env from .env.example — edit it with real SMTP + admin credentials"
else
  echo "✓ .env already exists, leaving it untouched"
fi

mkdir -p .data Backend/.data
echo "✓ Local SQLite data directory ready at ./.data"

chmod +x scripts/dev-full.sh 2>/dev/null || true

echo ""
echo "Setup complete. Next steps:"
echo "  npm run dev:full     → frontend + FastAPI backend together"
echo "  npm run dev          → frontend only (Vite, http://localhost:5173)"
echo "  npm run dev:backend  → FastAPI backend only (http://localhost:8000)"
echo "  npm run build        → production frontend build to ./dist"
echo ""
echo "Admin dashboard: /admin  (requires ADMIN_API_KEY from your .env)"
echo "API docs:        http://localhost:8000/docs"
