#!/usr/bin/env bash
set -euo pipefail

# Installs Typesala desktop launcher and icon for the current Fedora user.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="${HOME}/.local/share/applications"
ICON_DIR="${HOME}/.local/share/icons/hicolor/scalable/apps"

mkdir -p "$APP_DIR" "$ICON_DIR"
cp "${SCRIPT_DIR}/assets/typesala.svg" "${ICON_DIR}/typesala.svg"

sed "s|/opt/typesala|${SCRIPT_DIR}|g" "${SCRIPT_DIR}/typesala.desktop" \
  > "${APP_DIR}/typesala.desktop"

chmod +x "${SCRIPT_DIR}/launch.sh" "${APP_DIR}/typesala.desktop"

if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APP_DIR" >/dev/null 2>&1 || true
fi

echo "Installed desktop launcher to ${APP_DIR}/typesala.desktop"
echo "You can now launch Typesala from GNOME / KDE Application Menu."
