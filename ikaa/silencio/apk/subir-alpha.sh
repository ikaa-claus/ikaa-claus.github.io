#!/usr/bin/env bash
# Sube el APK al canal ALPHA de tu app en el Meta Horizon Developer Center.
# Necesitas: el ID de la app y el SECRETO de la app (Developer Center > tu app > API).
# NUNCA guardes el secreto en GitHub.
# Uso: APP_ID=123 APP_SECRET=xxx bash subir-alpha.sh
set -euo pipefail
cd "$(dirname "$0")"
[ -x ./ovr-platform-util ] || { curl -sL -A "Mozilla/5.0" -o ovr-platform-util "https://www.oculus.com/download_app/?id=5159709737372459"; chmod +x ovr-platform-util; }
./ovr-platform-util upload-quest-build --app-id "$APP_ID" --app-secret "$APP_SECRET" --apk app-release-signed.apk --channel ALPHA --notes "NO HABLES VR prueba"
