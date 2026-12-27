#!/usr/bin/env bash
set -euo pipefail

# Typesala Fedora Desktop Launcher
# Runs 100% offline in a standalone borderless app window (Chromium/Chrome/Brave)
# or clean dedicated window (Firefox), with zero network calls or backend server.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_URL="file://${SCRIPT_DIR}/index.html"

# Optional --serve flag starts a local loopback server on fixed port 17890
if [[ "${1:-}" == "--serve" ]]; then
  PORT="${TYPESALA_PORT:-17890}"
  TARGET_URL="http://127.0.0.1:${PORT}/index.html"
  if command -v python3 >/dev/null 2>&1; then
    (cd "$SCRIPT_DIR" && python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1) &
    SERVER_PID=$!
    trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT
    sleep 0.3
  fi
fi

launch_chromium_app() {
  local bin="$1"
  exec "$bin" \
    --app="$TARGET_URL" \
    --class=Typesala \
    --name=Typesala \
    --window-size=1320,860 \
    --new-window
}

# 1. Native Chromium / Google Chrome / Brave (borderless --app window)
for bin in chromium chromium-browser google-chrome google-chrome-stable brave-browser brave; do
  if command -v "$bin" >/dev/null 2>&1; then
    launch_chromium_app "$bin"
  fi
done

# 2. Flatpak Chromium / Chrome / Brave on Fedora
if command -v flatpak >/dev/null 2>&1; then
  for app_id in org.chromium.Chromium com.google.Chrome com.brave.Browser; do
    if flatpak info "$app_id" >/dev/null 2>&1; then
      exec flatpak run "$app_id" --app="$TARGET_URL" --class=Typesala --window-size=1320,860
    fi
  done
fi

# 3. Native Firefox fallback (clean standalone window)
if command -v firefox >/dev/null 2>&1; then
  if [[ "${1:-}" == "--serve" ]]; then
    firefox --new-window "$TARGET_URL"
  else
    exec firefox --new-window "$TARGET_URL"
  fi
  exit 0
fi

# 4. Flatpak Firefox or xdg-open fallback
if command -v flatpak >/dev/null 2>&1 && flatpak info org.mozilla.firefox >/dev/null 2>&1; then
  exec flatpak run org.mozilla.firefox --new-window "$TARGET_URL"
fi

if command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open "$TARGET_URL"
fi

echo "No supported browser found (chromium, google-chrome, brave-browser, or firefox)." >&2
echo "Open ${SCRIPT_DIR}/index.html directly in your browser." >&2
exit 1
