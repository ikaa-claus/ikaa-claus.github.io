# NO HABLES VR · cómo hacer el APK para Meta Quest

El juego vive en https://ikaa-claus.github.io/ikaa/silencio/ (WebXR). El APK es una "TWA":
una app Android que abre esa página en modo VR. Ventaja: cada cambio en la página se ve
en la app sin subir APK nuevo.

* **64 bits:** la TWA no trae código nativo (solo Java/Kotlin), así que funciona en
  arm64 (Quest 2, 3 y 3S) y cumple la regla de 64 bits de Meta.
* **Micrófono:** `enableMicrophone = true` (chat de voz y los monstruos te oyen).
* **Modo inmersivo:** `horizonOSAppMode = immersive`.

## Pasos (en una computadora)
1. Instala Node 18+, Java 17 y Android Studio (para el Android SDK).
2. `bash crear-apk.sh` → crea la llave `silencio.keystore` y `app-release-signed.apk`.
3. Crea una app NUEVA en https://developers.meta.com/horizon/manage/ (tipo Quest).
4. `APP_ID=... APP_SECRET=... bash subir-alpha.sh` → la sube al canal ALPHA.

No subas `silencio.keystore` ni el secreto a GitHub.

## Probar sin APK
Abre https://ikaa-claus.github.io/ikaa/silencio/ en el navegador del Quest y toca **ENTRAR EN VR**.
También se abre desde la app IKAA (botón SILENCIO en la pantalla de inicio).

## Probar en la compu
`cd ikaa && python3 -m http.server 8765` y abre http://localhost:8765/silencio/
(en pantalla: WASD, ratón, F linterna, E usar, M menú sandbox; monstruo: Q sonar, N visión, R velocidad).
