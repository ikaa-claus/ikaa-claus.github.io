# IKAA VR: diseño del juego de disparos (dic 2026)

El usuario pidió un VR PvP con locomoción de brazos, armas físicas, accesorios, granadas, cuchillo, salas y voz. El estilo es parecido a otros juegos del género, pero IKAA tiene identidad propia. El juego YA EXISTE (`ikaa/index.html`), así que esto es la guía para seguir mejorándolo.

## 1. Concepto original
- **Nombre:** IKAA VR · Zona de Guerra.
- **Ambientación:** base militar abandonada en la nieve, con casas de 2 pisos, torres de vigilancia y paredes bajas. Todos empiezan en el **Avión IKAA** (lobby seguro con tienda, espejo, casillero y mesa de accesorios) y bajan en **paracaídas**.
- **Estética:** low-poly táctico con tonos de cine (ACES), sin texturas pesadas. Los soldados son solo torso, brazos y cabeza, como en los juegos de brazos, y se personalizan con ropa.
- **Giro único:**
  1. Saltas del avión al mapa cada vez que reapareces.
  2. Las armas grandes se encuentran en las casas.
  3. Partidas de 10 minutos con ganador.
  4. Todo el equipo vive en tu cuerpo: espalda, cintura, pecho y hombro.

## 2. Arquitectura técnica (la que se usa, y por qué)
- El usuario solo tiene celular, así que no se puede usar Unity ni Unreal (necesitan PC). Se usa **WebXR + three.js r160** en un solo archivo HTML, servido por GitHub Pages. La app de Meta carga la página en vivo.
- **VR:** WebXR (es OpenXR por debajo en el navegador de Quest). Mandos, háptica y grip/gatillo vienen de `gamepad`.
- **Red:** P2P con WebRTC (salas tipo Trystero, `room.makeAction`).
  - Cada quien es dueño de su física (client authority).
  - El daño se manda al jugador que recibe (`pt`).
  - Las explosiones se avisan con `gx`.
  - Las poses se mandan unas 15 veces por segundo (`st`).
- **Voz:** streams de audio de WebRTC con volumen por distancia (proximidad).
- **Salas:** pública (matchmaking por sala abierta) y privada por código corto.
- **Rendimiento en Quest:**
  - Modelos de bots aplanados por material (pocos draw calls).
  - Una sola luz para disparos y explosiones.
  - Esferas low-poly y nada de sombras pesadas.
  - Meta: 72–90 FPS.

## 3. Qué ya está hecho
- Locomoción con los brazos (empujarte del piso y las paredes, saltar, trepar).
- Armas (pistola, rifle, escopeta, francotirador):
  - Sacas cargadores de la cintura izquierda y los metes a mano.
  - Botón A/X para soltar el cargador.
  - Casquillos que salen volando.
- **NUEVO (dic 2026):**
  - **Cargar el arma con la mano:**
    - Pistola: corredera.
    - Rifle: palanca de carga.
    - Escopeta: bomba en cada tiro.
    - Francotirador: cerrojo en cada tiro.
    - La otra mano agarra y jala hacia atrás.
  - **Accesorios modulares** en la mesa del avión: mira holográfica, mira telescópica, silenciador, láser y empuñadura. Agarras uno, lo pegas a tu arma y hace "¡CLIC!". Para quitarlo, lo agarras del arma.
    - Silenciador: casi no suena y no hay fogonazo.
    - Láser: rayito rojo y menos dispersión.
    - Miras y empuñadura: menos dispersión y menos retroceso.
  - **Granadas** en el pecho (2 por vida): la otra mano jala el seguro y al soltarla sale volando con la fuerza de tu brazo. Explotan a los 3 s, con radio de 6 m.
  - **Cuchillo** en el hombro derecho: lo sacas y das un golpe rápido (55 de daño).
  - Se quitaron las misiones en la Zona de Guerra.
- Multijugador con salas públicas y privadas, chat de voz, ropa visible para otros (playeras, guantes, gorros, caras).

## 4. Hoja de ruta (siguientes pasos)
1. Mostrar los accesorios del arma a los otros jugadores (mandarlos en el perfil).
2. Animar la corredera y la bomba (que se muevan de verdad al jalar).
3. Granadas en la mano de los otros jugadores y sonido de explosión 3D.
4. Más mapa vertical: tejados conectados, ventanas para colarte y rutas de parkour con los brazos.
5. Matchmaking por región y número de jugadores.
6. Más ropa (máscaras, cascos, chaquetas) y la ropa OG cuando salga para todos.

## 5. Gráficos (dic 2026)
- **Estilo:** low-poly táctico limpio con materiales mate, sin brillo de plástico. Enemigos con borde brillante (rim) para verlos de lejos.
- **Luz:** día brillante fijo con sol, cielo azul con degradado y nubes, y niebla clara solo a lo lejos. Sombras suaves "horneadas" al pie de paredes y cajas, en una sola malla (sin sombras en tiempo real).
- **Efectos:**
  - Fogonazo de estrella.
  - Trazadoras largas.
  - Chispas y polvito al pegar.
  - Explosión con bola de fuego, humo y marca en el piso.
  - Manos rojas cuando te pegan y doradas cuando eliminas.
- **Rendimiento:**
  - MSAA (antialias).
  - Foveación fija nivel 1.
  - 90 FPS pedidos al Quest.
  - Árboles instanciados.
  - Bots aplanados por material.
  - Recorte por distancia (cullFar).
- **Equivalencias de Unity:** URP, lightmaps y static batching son de Unity. Aquí se hace lo mismo con WebXR y three.js. Single-Pass Instanced (multiview) no viene en three r160.
