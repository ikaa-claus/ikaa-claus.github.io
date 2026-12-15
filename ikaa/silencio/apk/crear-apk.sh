#!/usr/bin/env bash
# NO HABLES VR -> APK firmado para Meta Quest (2, 3, 3S)
# Necesita una COMPUTADORA con: Node 18+, Java 17 (JDK) y Android SDK (build-tools).
# Uso:  bash crear-apk.sh            (la primera vez crea la llave)
#       VCODE=2 VNAME=0.2.0 bash crear-apk.sh   (para subir una versión nueva)
set -euo pipefail
cd "$(dirname "$0")"
npm install --global @meta-quest/bubblewrap-cli@1.24.1
# 1) llave de firma (GUÁRDALA BIEN: sin ella no puedes actualizar la app nunca)
if [ ! -f silencio.keystore ]; then
  keytool -genkeypair -v -keystore silencio.keystore -alias silencio -keyalg RSA -keysize 2048 -validity 10000
fi
# 2) proyecto Android (TWA) que abre https://ikaa-claus.github.io/ikaa/silencio/
GROOT=$(npm root -g) node mk-twa.js
bubblewrap update --skipVersionUpgrade --manifest=./twa-manifest.json
# 3) compilar y firmar (bubblewrap pide la contraseña de la llave)
bubblewrap build --skipPwaValidation --manifest=./twa-manifest.json
# 4) revisar firma
BT=$(ls -d "${ANDROID_HOME:-$HOME/Android/Sdk}"/build-tools/* | sort -V | tail -1)
"$BT/apksigner" verify --print-certs app-release-signed.apk
"$BT/aapt" dump badging app-release-signed.apk | head -4
echo "LISTO: app-release-signed.apk"
echo "Huella para assetlinks (si quieres quitar la barra de dirección):"
keytool -list -v -keystore silencio.keystore -alias silencio | grep SHA256 || true
