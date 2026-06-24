#!/usr/bin/env bash
#
# dev.sh - Run CollabPM locally WITHOUT Docker (npm dev mode).
# Starts the backend (Express, port 5000) and frontend (Vite, port 3000).
# Requires Node.js and a local MongoDB on mongodb://localhost:27017
# (see backend/.env).
#
# Usage:
#   ./dev.sh            # install deps (if needed) and start both servers
#   ./dev.sh --install  # force reinstall of npm dependencies
#   ./dev.sh --seed     # seed demo users after starting the backend
#
set -euo pipefail
cd "$(dirname "$0")"

# --- parse flags -----------------------------------------------------------
INSTALL=0
SEED=0
for arg in "$@"; do
  case "$arg" in
    --install) INSTALL=1 ;;
    --seed)    SEED=1 ;;
    *) echo "Unknown option: $arg" >&2; exit 1 ;;
  esac
done

# --- prerequisites ---------------------------------------------------------
if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is not installed. Install it from https://nodejs.org first." >&2
  exit 1
fi

# --- install dependencies --------------------------------------------------
if [ "$INSTALL" -eq 1 ] || [ ! -d backend/node_modules ]; then
  echo "==> Installing backend dependencies..."
  npm install --prefix backend
fi
if [ "$INSTALL" -eq 1 ] || [ ! -d frontend/node_modules ]; then
  echo "==> Installing frontend dependencies..."
  npm install --prefix frontend
fi

# --- stop both servers on Ctrl-C -------------------------------------------
pids=()
cleanup() {
  echo
  echo "==> Stopping servers..."
  for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done
}
trap cleanup EXIT INT TERM

# --- start the backend -----------------------------------------------------
echo "==> Starting backend (http://localhost:5000)..."
( cd backend && npm run dev ) &
pids+=($!)

# --- optionally seed demo users --------------------------------------------
if [ "$SEED" -eq 1 ]; then
  echo "==> Waiting a moment, then seeding demo users..."
  sleep 3
  ( cd backend && node seed.js ) || echo "   (seed failed - create users manually)"
fi

# --- start the frontend ----------------------------------------------------
echo "==> Starting frontend (http://localhost:3000)..."
( cd frontend && npm run dev ) &
pids+=($!)

echo
echo "==> CollabPM dev servers running!"
echo "    Frontend UI : http://localhost:3000"
echo "    Backend API : http://localhost:5000"
echo
echo "    Press Ctrl-C to stop both servers."

# Wait for either server to exit.
wait
