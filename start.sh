#!/usr/bin/env bash
#
# start.sh - Launch the full CollabPM stack (MongoDB + backend + frontend)
# via Docker Compose, then seed the database with demo users.
#
# Usage:
#   ./start.sh              # build (if needed) and start everything in the background
#   ./start.sh --build      # force a rebuild of the images
#   ./start.sh --logs       # start, then tail the logs (Ctrl-C to stop tailing)
#   ./start.sh --no-seed    # skip the database seeding step
#
set -euo pipefail

# Move to the directory this script lives in so it works from anywhere.
cd "$(dirname "$0")"

# --- parse flags -----------------------------------------------------------
BUILD=""
TAIL_LOGS=0
SEED=1
for arg in "$@"; do
  case "$arg" in
    --build)   BUILD="--build" ;;
    --logs)    TAIL_LOGS=1 ;;
    --no-seed) SEED=0 ;;
    *) echo "Unknown option: $arg" >&2; exit 1 ;;
  esac
done

# --- pick the compose command (v2 plugin or legacy) ------------------------
if docker compose version >/dev/null 2>&1; then
  COMPOSE="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE="docker-compose"
else
  echo "Error: Docker Compose is not installed. Install Docker Desktop first." >&2
  exit 1
fi

# --- make sure the Docker daemon is running --------------------------------
if ! docker info >/dev/null 2>&1; then
  echo "Error: Docker daemon is not running. Start Docker Desktop and retry." >&2
  exit 1
fi

# --- bring up the stack ----------------------------------------------------
echo "==> Starting CollabPM stack (mongo, backend, frontend)..."
$COMPOSE up -d $BUILD

# --- wait for the backend container to be running --------------------------
echo "==> Waiting for the backend to come online..."
for i in $(seq 1 30); do
  if [ "$($COMPOSE ps -q backend 2>/dev/null | xargs -r docker inspect -f '{{.State.Running}}' 2>/dev/null)" = "true" ]; then
    break
  fi
  sleep 2
done

# --- seed the database with demo users -------------------------------------
if [ "$SEED" -eq 1 ]; then
  echo "==> Seeding the database with demo users (Alice, Bob, Charlie)..."
  $COMPOSE exec -T backend node seed.js || \
    echo "   (seed skipped/failed - the app still works, just create users manually)"
fi

# --- done ------------------------------------------------------------------
cat <<'EOF'

==> CollabPM is up!
    Frontend UI : http://localhost:4000
    Backend API : http://localhost:5050

    Demo login  : alice@test.com / password123

    Stop everything with:  docker compose down
EOF

if [ "$TAIL_LOGS" -eq 1 ]; then
  echo
  echo "==> Tailing logs (Ctrl-C to stop)..."
  $COMPOSE logs -f
fi
