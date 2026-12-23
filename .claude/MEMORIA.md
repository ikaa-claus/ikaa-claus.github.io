# MEMORIA DE CLAUDE — PROYECTO IKAA

(Escrito por Claude para recordar todo entre pláticas. Si algo aquí ya no es cierto, corrígelo.)
Nota: este repo es público en GitHub; aquí NO van contraseñas, tarjetas, correos ni datos personales.

---

## 1. El usuario

- Habla **español**. Hace el juego **solo desde su celular** (no tiene PC). Prueba en **Meta Quest**.
- Quiere instrucciones **muy cortas, paso a paso, simples como para un niño**, con **links completos**.
- Para formularios: quiere que todo **quepa en la pantalla del celular** (toma foto y copia). Pidió **"sin copiar y pegar"** = no bloques de código, solo texto normal con cada campo y lo que va.
- Su canal de TikTok / soporte: https://www.tiktok.com/@vrsandia123  (nombre de creador: vrsandia123)
- Tiene un **canal automático** (otra plática de Claude) que usa los archivos de la raíz de este repo. **NUNCA tocarlo.**
- A veces manda fotos del Quest para mostrar bugs.

## 2. Reglas del repo (MUY IMPORTANTE)

Repo: `ikaa-claus/ikaa-claus.github.io` (GitHub Pages, rama `main`).
- Página del juego: https://ikaa-claus.github.io/ikaa/
- Tienda de fotos para Meta: https://ikaa-claus.github.io/ikaa/tienda/
- Privacidad: https://ikaa-claus.github.io/ikaa/privacidad.html

Palabras del usuario: "no toques nada de nada", "no muevas nada de ahí porque tengo mi canal automatizado".
- SOLO cambiar cosas dentro de `ikaa/` (el juego) y `.claude/` (estas notas), o agregar archivos nuevos.
- NO tocar: `index.html`, `estilo.css`, `logo.png`, `oauth.html`, `privacidad.html`, `terminos.html` de la raíz, `_config.yml`, `.well-known/`, `.github/workflows/` (ikaa-apk.yml, ikaa-subir.yml).
- Jekyll está activo: carpetas que empiezan con `.` o `_` NO se publican en la página (por eso las notas están en `.claude/`).

## 3. El juego IKAA (IKAA VR)

- Juego WebXR para Meta Quest: gorila que se mueve con los brazos, monstruos, gemas, multijugador. **Diseño propio** (no copiar juegos existentes; cuando pidió estilo "Lethal Ape" se hizo un estilo original de instalación abandonada).
- App en Meta: canal **ALPHA**, app id 1524492890741487, paquete com.vrsandia123.ikaa. La app carga la página web en vivo → los cambios en `ikaa/index.html` se ven al cerrar y abrir la app.
- Nombre en la tienda: debe ser **"IKAA VR"** (estaba "Ikaa").
- TODO el juego está en **un solo archivo**: `ikaa/index.html` (~5900 líneas, three.js r160 en `ikaa/lib/`). Carga por secciones con `await __tick(n)`.

### Partes importantes del código (buscar con grep)
- `const save = {...}` + `persist()` → guardado en localStorage 'labGorila'. `save.gems` ES EL DINERO ($ / dólares IKAA). `save.coins` = monedas para cosméticos.
- Mapa: `MAP[f][r][c]`, CS=2, FH=4, O=11, `cellX(c)`, `cellZ(r)`. 4 pisos. Zona segura = celdas 'B'. Salida de la zona segura: 'D' en fila 3 col 15. Pasillo con puerta a 5 pasos (cols 17-19).
- Botones: `addButton(mesh, onPress)` → se presionan con la mano. Opciones: b.pad, b.cdTime, b.menu, b.top, b.skipHand, b.off.
- Controles: buttons[0]=gatillo, [1]=grip, [3]=joystick, [4]=X/A (X izquierda abre menú mod), [5]=B/Y (recargar).
- Red: Trystero (`net.act.*`), host = id más bajo (`isHost()`); el host mueve monstruos y abre puertas.
- Hooks para pruebas: `window.__game`, `__eco`, `__doors`, `__locker`, `__hand`, `__MAP`, `__r` (renderer), `__sc` (scene).

### Cosas que ya tiene el juego (historial)
1. Economía: gemas se agarran con la mano (grip), mochila, máquina de vender (cuarto de la tienda, pared oeste, embudo arriba), billete "DÓLAR IKAA", celular para mandar dinero a otros, menús mod con "+1000 DINERO" arriba de la mano.
2. Cuarto de la tienda al norte del inicio (x 0..6, z -30..-22). Letreros GRANDES con botón verde COMPRAR (golpear 2 veces).
   - Armería (pared norte): PISTOLA $300, BALAS x15 $60, MOCHILA $400.
   - Pared este: BALAS x60 $200, ESCUDO $250 (salva 1 vez, máx 3), TURBO x3 $150, TENIS RÁPIDOS $500, LINTERNA PRO $200, MOCHILA GRANDE (18) $600, IMÁN DE GEMAS $700, PISTOLA DORADA $1000 (noquea 15 s).
   - Pared oeste: MOCHILA GIGANTE (30) $1200, MOCHILA MEGA (50) $2500.
3. Pistola (15 balas) noquea monstruos 10 s. Gatillo = disparar, B/Y = recargar, se recarga al guardarla. Grande en la mano.
4. Mochila en la espalda: grip detrás del hombro → se abre en la mano. Adentro: círculos blancos (uno por gema) + círculos grandes arriba para pistola, celular y cosas compradas. La otra mano saca cosas. Soltar una cosa en el embudo de la máquina = vender a mitad de precio (también la pistola).
5. Celular grande que flota arriba de la mano (como el menú pero más cerca).
6. Puertas de metal con botón en pasillos: los monstruos no pasan, se abren solas a los 25 s. Una a 5 pasos de la zona segura.
7. Estilo del mapa: instalación industrial abandonada (original), linterna en la cabeza, piso 1 más abierto.
8. Menos lag: no se dibujan monstruos ni cosas lejanas/otros pisos (`cullFar`).
9. Casillero de ropa (cuarto de cosméticos, junto al espejo): secciones CABEZA / CARA / MANOS / PLAYERA.
10. Manos de gorila con 3 dedos (pulgar, índice, dedo grande) que se mueven con gatillo/grip/tocar botones; se mandan por red (`fg`).
11. Boca que se mueve al hablar (`setMouth`).
12. Minijuego "REFLEJOS IKAA" (máquina roja en el salón del inicio): golpear verdes, no rojos, 30 s, $2 por punto (máx $100), +$50 por récord ≥10.
13. Monos más lisos y bonitos (pelo suave tipo peluche, menos rayitas, más redondos). Pidió estilo liso como juegos de gorilas de TikTok, pero se mantiene el diseño propio de IKAA (cara de cacahuate crema, ojos grandes).
14. Arreglado bug: al subirte a algo alto o ver por un hoyo, el piso de abajo se veía negro (culling usaba la altura de la cabeza; ahora usa playerFloor()). Meta: el usuario ya llenó y envió todo lo de metadatos (dic 2026).

15. Paredes y pisos nuevos LIMPIOS (sin óxido/manchas): piso 1 azulejo gris-azul con línea amarilla y paredes de paneles menta; piso 2 verde; piso 3 hospital blanco/rojo; piso 4 morado. Helpers `soft()`, `cleanTiles()`, `panels()`.
16. Manos: en VR la palma mira hacia adentro y el pulgar arriba (como agarras el control). Se manda por red el giro del puño (`vis.children[0]`). `noBlow()` evita que la linterna de la cabeza ponga las manos/pelo blancos.
17. LIANA DE GORILA (lo único del juego): gatillo con la mano vacía = lanza liana verde a donde apuntas (22 m), te jala y te columpias; soltar = sales volando. Se ve en multijugador (`v` en el mensaje st). En pantalla: tecla L. Código: `updateVines`, `vineConstrain` (en stepBody), `window.__vine`.

18. IKAA PAINTBALL (dic 2026, el usuario dijo que podía cambiar el juego para que no sea de terror): sin sangre (`save.gore` forzado a false; `bleed`/`decal` ahora son pintura de colores `PAINT`), monstruos = robots de colores con ojos azules y sonido "bip-bup", niebla clara y luces sin parpadeo, música alegre siempre, pisos: ARENA PAINTBALL / JUNGLA / DULCERÍA / ESPACIO. Pistola de pintura GRATIS para todos (`myPaint` = tu color, tanque arriba de la pistola), pintura se recarga gratis en la zona segura (hasta 60). Disparar a otro jugador: acción de red `pt` → a él le sale mancha en la vista (`onPainted`, `paintView`), tú ganas $3 (1 vez cada 2.5 s por jugador, solo si está fuera de zona segura). Respaldo antes del cambio: `index.antes-paintball.html` (solo en la nube, no en el repo). Opción en la compu: PINTURA SÍ/NO (`save.paintOff`).

19. IKAA ZONA DE GUERRA (dic 2026, el usuario pidió: juego de disparos con pistolas, quitar los pisos, mapa totalmente nuevo, SIN bots). Constante `WARZONE = true` (cerca de DOOR_R):
   - Mapa: MAP[0] se genera con semilla fija: arena al aire libre, edificio en ruinas al centro, bunkers, torres de cajas, muros cortos para cubrirse, cajas/tanques. Se conserva la base segura (`inBaseCell(r,c)`: filas ≤5 col ≤15 y filas ≤10 col ≤9), el pasillo y la sala secreta. Pisos 1-3 = todo 'o' (cielo abierto), solo queda techo sobre la base. Sin techo general.
   - Sin monstruos (`if (!WARZONE) monsterSpawns.forEach...`). Gemas solo en el piso (40).
   - Texturas: piso de arena `TEX.floor0`, paredes de concreto `TEX.wallWar`. Cielo/niebla azul claro (far 62), sol fuerte, linterna bajita.
   - Pistolas de verdad: balas amarillas, hoyos de bala, chispas. Daño 20 (pistola dorada 30), headshot x2. Acción de red `pt`: {d: daño} al que le pegas; {kill:1} se lo manda el que muere al que lo mató (+$10, `save.kills`). Vida `hp` (100), te curas solo a los 4 s sin daño, 100 en la base. Morir: `pvpDie` → estado 'pvpdead' 3 s → `respawn()` en la base. HUD y reloj muestran ❤️ vida y 💀 eliminaciones. Prueba: `window.__pvp.hit(id,{d:40})`.
   - Lag: afuera de la base no se dibuja lo de adentro (`cullFar`, `inBase`). ~40-80 draw calls afuera.
   - Respaldo antes: `index.antes-guerra.html` (solo en la nube).

20. AVIÓN + CASAS + ARMAS + SOLDADOS (dic 2026). Pedido: base en un avión con espejo grande, pantalla de salas al lado, casillero, cosméticos; botón ABRIR → puerta, saltas al mapa; quitar menús de mods (dejar logos creador/moderador); monos soldado; casas para meterse y agarrar armas.
   - Avión: `PLANE` {x0:28,x1:47,z0:24,z1:30,y:40}, `inPlane()` (es zona segura). `SPAWN` = (41,40,27) mirando al espejo (placeAt pone yaw π/2 si p===SPAWN). El cuarto de cosméticos viejo (tienda de ropa, casillero, espejo) + la computadora y la cámara se MOVIERON al avión con `moveRegion(box,P0,ang,P1,extra)` (mueve objetos de la escena y colisionadores; `rehash`). `COS_OFF` = cuánto se movió (para etiquetas de la tienda). Espejo escalado 1.75x1.25.
   - Rampa atrás: botón rojo ABRIR → `openPlaneDoor()` (acción de red `pl`), se cierra a los 12 s. Por fuera: fuselaje, alas, hélices, cola, nubes (`out.userData.noCull`). `updatePlane(dt)`.
   - Paracaídas: `chuteStep` en stepBody (cae máx 7 m/s y planeas a donde ves), `updateChute`.
   - Base vieja del piso TAPADA con concreto (inBaseCell + pasillo = '#'): tienda de armas, máquina de vender, REFLEJOS y Discord quedaron adentro (no se usan).
   - Casas: `HOUSES` [fila,col,alto,ancho] con techo (MAP[1] '.' encima) y 3 entradas. En cada una un arma flotando (`pickups`): rifle (auto, 30 balas), escopeta (7 perdigones), francotirador (75 de daño). `WEAP`, `gun.mode`, `setWeapon()`, `magSize()`. Al morir vuelves a pistola. Reaparece a los 25 s.
   - Soldados: si no traes gorro → casco camuflado; si no traes playera → chaleco camuflado con bolsas (`camoMat`, en addHead/makeGorilla).
   - Sin menús de mods: `modInput` sale luego si WARZONE (y apaga todos los mods).
   - Pruebas: `window.__war` (pickups, setWeapon, openPlaneDoor, inPlane). Respaldo: `index.antes-avion.html` (solo en la nube).
21. ARMAS EN EL SUELO (dic 2026). Pedido: que las armas estén tiradas y las tengas que recoger.
   - `addPickup(mode,x,z)`: arma acostada en el piso + aro amarillo que late + letrero chico. 14 en total: 1 en cada casa + 8 regadas en celdas libres.
   - VR: agacharte y apretar GRIP con la mano a menos de 0.5 m del arma. Teclado: tecla E a menos de 1.8 m. Sale aviso (popText) al acercarte.
   - `takePickup()` pone el arma, llena balas y la pone en la mano. Reaparece a los 25 s. `updatePickups(dt)`.
22. NOCHE CON NIEVE → DÍA (dic 2026). Pedido: de noche nevando y que se vaya haciendo de día (foto de ejemplo: noche azul con neblina y pinos).
   - `sky` {t, dl (0 noche..1 día), snow, warm, freeze}; ciclo `SKY_CYCLE`=1200 s que empieza de noche: noche → amanecer (~min 5) → día → atardecer → noche. `dayLight(p)`, `mixEnv(E)` mezcla el ambiente con `NIGHT` y el tono `DAWN`. `updateSky(dt)` se llama en updateFloorEnv.
   - Copos: `snowPts` (1800 puntos alrededor de ti; se esconden dentro del avión y de las casas; de día casi no nieva). Luna/sol: `orb`. Linterna más fuerte de noche. Suelo `TEX.floor0` ahora es nieve.
   - Pinos con nieve en la punta alrededor del mapa (InstancedMesh, solo afuera del mapa, sin colisión).
   - Pruebas: `window.__sky.freeze = 0` (noche) / 0.34 (amanecer) / 0.6 (día); -1 = normal.
23. MÁS REALISTA, SIN CUADRITOS (dic 2026). Queja: "parece Minecraft".
   - `TEX.wallWar` ahora es concreto viejo liso (granito, manchas de agua, grietas, hoyitos), sin paneles. En WARZONE: `UVS.wall0=6, floor0=7, floor1=6, concrete=6` (la textura cubre más metros y no se nota que se repite). Sin raya verde (`stripe0`) en WARZONE.
   - Nieve 3D (`snowDrifts`, un InstancedMesh de medias esferas): encima de las paredes, montones derechitos pegados a la base de las paredes (quitan la esquina cuadrada), montoncitos sueltos y nieve en los techos de las casas. Sin colisión. ~340k triángulos en total.
24. ARMAS REALISTAS + MAPA MÁS GRANDE (dic 2026). Pedido: armas solo en casas (no tantas), balas para recargar infinitas, mapa más grande, pistola chiquita en la espalda, recargar sacando el cargador de la cintura izquierda, soltar el viejo con un botón y meter el nuevo; más realista; fotos para "filtraciones" en Discord.
   - Mapa: se agregan 30 columnas y 26 filas al este/sur antes de `const CS` → 90x76 cuadros (180x152 m). Otra ruina grande, 6 bunkers y 6 torres más, 150 cajas, 28 tanques. `HOUSES` ahora 9 casas (3 nuevas). Nieve en pedazos de 24 m (InstancedMesh por pedazo, con bounding box) para que lo lejano no se dibuje.
   - Armas: 1 por casa (9 en total), ya no hay regadas. `arms` {big, mags, magIn} (declarado junto a `gun`). Cada arma guarda sus balas. `save.ammo = 999` en WARZONE (infinitas para recargar). Al morir pierdes el arma grande.
   - Cuerpo (VR, `handZoneW`): detrás del hombro DERECHO = pistola, IZQUIERDO = arma grande, cintura IZQUIERDA = cargador, cintura DERECHA = celular. Al soltar GRIP el arma regresa a la espalda (no se recarga sola).
   - Recarga VR: botón A/X (o B/Y) con la mano del arma → `ejectMag` (se cae el cargador, `fallMags`). Otra mano GRIP en cintura izquierda → `magModel`. Acercarlo a `WEAP[x].well` (≤14 cm) → `tryInsertMag` "¡CLIC! LISTA". Sin cargador dispara "clic" vacío. En pantalla: tecla E recarga sola; teclas 1 = pistola, 2 = arma grande.
   - Realismo: retroceso (`gun.kick`, `WEAP.kick`), casquillos que rebotan (`casings`), sonidos de clic.
   - Avatares (`buildRemote`, lo ven todos y el espejo): chaleco camuflado, cinturón, pistola en la espalda, bolsa de cargadores en la cintura izquierda y el arma grande colgada en diagonal (perfil `w`, `window.__wbig`).
   - Fotos: hook `window.__tp` (cámara en tercera persona, solo pruebas) antes de `renderer.render`. `window.__arms` para pruebas. Fotos en /home/user/fotos-ikaa (solo nube). Respaldo: index.antes-recarga.html (nube).
25. ARMAS MÁS REALISTAS (dic 2026). Pedido: quitar el aro y el letrero de las armas del piso; la pistola de la espalda debe ser la pistolita; armas más realistas.
   - `GK` (materiales: acero, pavonado, plástico, madera, lente) y `gunKit(g)` (B caja, C cilindro, guard guardamonte). `makeGunMesh` = pistola 9 mm (corredera con ranuras, miras, guardamonte, gatillo, mango con textura). `weaponModel`: rifle tipo AR (riel, punto rojo, culata café, cargador curvo), escopeta de bomba (madera, tubo, mira de bolita), francotirador de cerrojo (mira con lentes, bípode, culata verde). Cargadores con `userData.mag`.
   - Tamaño real: `GUN_SC` = 1.3 en zona de guerra (antes 1.8). Armas del piso escala 1.3, sin aro, sin letrero y sin texto de ayuda.
   - En la espalda de los avatares (`buildRemote`) va `makeGunMesh()` de verdad, A LA VISTA (sin funda, solo una correa), de lado con el cañón para abajo, arriba a la derecha de la espalda (hol en 0.14, 0.2, 0.27). Respaldo: index.antes-armas-reales.html (nube).
26. SIN LABORATORIO + CASAS DE 2 PISOS (dic 2026). Pedido: quitar objetos del laboratorio viejo, gemas y secretos (dejar las cajas); más casas y más altas.
   - Quitado en WARZONE: gemas (`crystals` vacío, sin 💎 en el HUD), sala secreta (ya no está en `keep`), letreros de sala secreta, patito y botón disco (no se agregan, posición -200), tanques de vidrio 'T' (ahora cajas 'c'), puertas de metal con franjas (`doors.length = 0`), letreros/papeles/barriles/conos (deco siempre t=4 cajas de cartón), lámparas del techo y su luz horneada, techo de cuadritos (TEX.ceil0/ceil1 = concreto).
   - `HOUSES` = 15 casas. Todas de 2 pisos: MAP[1] = paredes '#' de la casa con 4 ventanas grandes + hueco 'o' de la escalera (columna c1-1); MAP[2] = techo '.' (a 8 m) con nieve. Escalera de concreto de 8 escalones (solid 'wall0') pegada a la pared derecha. Texturas de piso 1/2 = concreto (`TEX.wall1/floor2`).
   - Armas en 2 de cada 3 casas (10 armas), un poco a la izquierda del centro para no tapar la escalera.
   - `cullFar`: en la zona de guerra ya no esconde por piso cuando estás en el suelo (`vert`), solo en el avión.
   - Respaldo: index.antes-casas-altas.html (nube).

27. **Modo práctica + avión nuevo + casitas de montaña** (dic 2026):
   - Botón verde "MODO PRÁCTICA" en el avión (pared de la derecha junto a la rampa). Sale de la sala en línea y pone 20 bots, todos contra todos. Otra vez el botón = "SALIR DE PRÁCTICA" (vuelve a PÚBLICA 1). También con `?practica` en el link.
   - Bots: código `pracBots`/`startPrac`/`stopPrac`/`updatePrac` (después de `updateChute`). Caminan por celdas (BFS), se ven por la cuadrícula (paredes '#' y cajas 'C' tapan), disparan con su arma (rifle/pistola/escopeta/sniper). Modelo = gorila con chaleco juntado en ~4 piezas (esferas más sencillas). En práctica no pierdes dinero ni cuenta muertes.
   - Avión por dentro: metal cálido con remaches, techo en arco con costillas, ventanitas redondas, faroles colgando, foquitos de Navidad que cambian de color, guirnaldas, líneas azules en el piso.
   - Afuera: techos de dos aguas con nieve y chimenea, piso de arriba de las casas con tablas de madera, foquitos en las puertas (brillan más de noche), 6 torres de vigilancia de madera con escalera (`WATCH`), neblina de noche más azul.

28. **Sin luces de Navidad y sin nieve en las paredes** (dic 2026): el usuario no quiso foquitos de Navidad ni guirnaldas → ahora el avión tiene tiras de luz blanca normales en las paredes (los faroles siguen). Se quitó la nieve de encima de todas las paredes/muros (solo queda nieve en el piso y en los techos).

29. **Sin columpio (liana)** (dic 2026): en la zona de guerra ya no te puedes columpiar. `vineAllowed()` regresa false si `WARZONE`, y no sale el aviso de "NUEVO: LIANA".

30. **Cosas que enganchan** (dic 2026):
   - Misiones de guerra (`WAR_POOL`, `MIS_V=2`): eliminar, tiros en la cabeza, eliminar con un arma, aguantar, racha de 3, saltar y aterrizar, ganar práctica. Las viejas (cristales) ya no se podían hacer. En la zona de guerra se cobran solas. El tablero está en el avión, pared de enfrente, arriba del espejo.
   - Pelea: marca X al pegar (roja = cabeza o baja), flecha roja de dónde te disparan, latido con poca vida, rachas (DOBLE, TRIPLE, IMPARABLE x5, BESTIA x7, LEYENDA x10) con bono de dinero solo en línea (máximo $25). Código: `cfx`, `onMyKill`, `showHit`, `showHurt`, `updateCombatFx`.
   - Práctica = partidas: el primero en 15 bajas gana (tú o un bot). Ganar da +20 🪙 y `save.pracWins`. Luego empieza una nueva partida sola.

31. **Partidas en línea de 10 min + misiones más visibles** (dic 2026):
   - Cada 10 min (reloj real, `Math.floor(Date.now()/600000)`, todos igual sin servidor) se acaba la partida. Gana quien tenga más bajas en esa partida (se manda en el perfil: `mi` = número de partida, `mk` = bajas). Ganar = +$50 +30 🪙 y `save.matchWins`. Luego todos vuelven al avión (sin arma grande) y empieza otra. Aviso a 1 min y cuenta regresiva de 10 s. El reloj sale en la pantalla y en el reloj de la muñeca. Código: `match`, `endMatch`, `updateMatch`.
   - Tablero de misiones colgado del techo en medio del avión (2 caras, cerca de la rampa) + el de la pared de enfrente. Cuando avanzas en una misión sale un aviso azul con cómo vas.

32. **Tablero de misiones en la pared** (dic 2026): el usuario lo quiso en una pared. Ahora solo hay UNO: pared derecha junto a la rampa (z1), arriba del botón MODO PRÁCTICA. Se quitaron el de arriba del espejo y el colgado del techo. Se quitó el letrero chiquito "ENTRENA CONTRA BOTS".

33. **Más calidad (gráficos y sonido) + misiones junto al espejo** (dic 2026):
   - Colores de cine: `renderer.toneMapping = ACESFilmic`, exposición 1.3 (`?sinfiltro` lo apaga, `?aces=1.1` cambia la exposición).
   - Disparos con sonido en capas + eco (`gunSound`, reverb hecho a mano). Bots también. Viento afuera (más de noche) y motor dentro del avión (`updateAmbient`). Destello de luz al disparar (`muzzleLight`, siempre existe con fuerza 0).
   - Lista de bajas arriba a la derecha de la vista (`addFeed`), tabla de puntos al final de cada partida (en línea y práctica) (`showScoreboard`).
   - Tablero de misiones: ahora junto al espejo (pared z1, esquina de enfrente, x0+0.95, arriba de la tienda).

- 34. (dic 2026) Los monos ahora son SOLDADOS en modo guerra (WARZONE): makeSoldier, addSoldierHead (casco, barba, goggles), addSoldierLegs (piernas y botas que caminan), uniforme de tela (uniMat/TEX.cloth), guantes tácticos en las manos, bots soldados apuntando con piernas (1 draw call por piernas, 'botleg'). El código de gorila sigue en el else por si se quiere volver.

- 35. (dic 2026) El usuario pidió soldados SIN piernas: se quitaron las piernas de jugadores, bots y modelo (addSoldierLegs sigue en el código pero no se usa). No volver a poner piernas.

- 36. (dic 2026) Carpeta nueva ikaa/imagenes/ con 5 capturas 2560x1440 (soldados) + links a portadas de tienda/. Regla "hola" guardada en la sección 5.

- 37. (dic 2026) Soldados SOLO torso, brazos y cabeza (sin chaleco, cinturón, pistola atrás, bolsas ni arma colgada; tampoco en jugadores en línea). La ropa de la tienda (playeras, guantes, gorros, caras) ya se ve en el soldado, en sus mangas y en tus antebrazos. Ropa nueva: Uniforme camuflaje/desierto/nieve/negro y Chaleco táctico (pl_camo, pl_desierto, pl_nieve, pl_negro, pl_chaleco). Mesa de playeras del avión más larga (shopPos WARZONE). Letrero 'TU SOLDADO'.

- 38. (dic 2026) EQUIPO TÁCTICO (ver .claude/DISENO.md): cargar el arma con la otra mano (RACK: corredera/palanca/bomba/cerrojo; escopeta y francotirador cada tiro; pistola y rifle al vaciarse), accesorios en mesa del avión (BENCH: holo, mira4x, silenciador, láser, empuñadura; save.att por arma; se pegan acercándolos al arma), granadas en el pecho (2 por vida, jalar seguro con la otra mano, acción de red 'gx'), cuchillo en hombro derecho (55). Letrero 'TU EQUIPO'. Tecla H = granada en pantalla. MISIONES QUITADAS en Zona de Guerra (misEvent regresa, tablero oculto).

- 39. (dic 2026) GRÁFICOS (bloque GFX después de __gear): día brillante fijo (sky.freeze=0.6, ?ciclo regresa día/noche), niebla clara lejos (near 30 far 80), cielo con degradado (domo shader), sombras suaves horneadas al pie de paredes/cajas (1 malla con alfa por vértice), materiales mate (roughness>=0.72), borde brillante (rim) en bots y jugadores, fogonazo de estrella, trazadoras largas, polvito al pegar en paredes, humo en granadas, manos rojas al recibir daño y doradas al eliminar, 90 FPS en Quest (updateTargetFrameRate). Unity/URP no aplica (WebXR); MSAA y foveación ya estaban.

- 40. (dic 2026) CASAS: 90 ventanas con vidrio (GLASS, InstancedMesh; repisa 0.9 m y dintel con solid(); celdas de ventana abajo no caminables para bots). El vidrio se rompe con balazo (la bala lo atraviesa) o granada a 5 m; pedacitos y sonido; red 'gl'; vuelven en cada partida nueva (matchNo). Muebles en una sola malla con colores por vértice y colisión: abajo escritorio con compu y silla, mesa con 2 sillas, librero, sillón (casas anchas); arriba cama con buró y lámpara, ropero, escritorio. Bloque 'CASAS' antes de MX0.

- 41. (dic 2026) Soldados SIN barba (el usuario la pidió quitar; no volver a ponerla).

42. **NUEVO JUEGO: Policías y Ladrones en una ciudad realista** (dic 2026). El usuario pidió cambiar TODO el tema ("Quitarlo todo"). El juego de soldados quedó respaldado en `.claude/respaldo/ikaa-soldados.html`.
    - Ciudad con texturas escaneadas reales (Poly Haven, CC0) en `ikaa/assets/`, cielo HDRI real, sol con sombras alineado al cielo, tone mapping AgX.
    - Modelos reales: postes de luz, carros tapados, cajas eléctricas (`ikaa/assets/modelos/`).
    - Banco con bóveda y 8 bolsas de dinero, estación de policía con cárcel y botón LIBERAR, guarida (escondite), tienda, techos para parkour.
    - Reglas: ladrones roban bolsas y las llevan a la guarida (+$1,000; meta $10,000). Policías arrestan tocando con la mano. Ronda de 5 min. Bots llenan equipos.
    - Online por trystero (APP_ID 'ikaa-pyl-v1'), voz por proximidad, ?sala=CODIGO para sala privada.
    - Capturas nuevas en `ikaa/imagenes/`. OJO: los textos de la solicitud de Meta (sección 5) todavía hablan de soldados: hay que actualizarlos.
    - **Lo que pidió DESPUÉS (pendiente, hacerlo por partes):** mundo libre; todos los jugadores son ladrones y los policías son NPC (arrestan o disparan); asaltar gente en la calle solo con arma; arma gratis en mochila de 9 espacios; casa de empeño para vender; comprar mochilas, granadas y cosméticos; robar carros y manejar con gatillos agarrando el volante; mapa mucho más grande; volver a los monos de la 2ª versión (mueven la boca, 3 dedos por mano).

43. **IKAA CIUDAD tipo GTA (mundo libre)** (dic 2026). Todos son ladrones (monos de la 2a versión: boca que se mueve, 3 dedos). Policías, gente, cajeras y rehenes son NPC (los simula el host). Pistola gratis en mochila de 9. Apuntar 0.5 s a una persona = asalto; a la cajera = dinero (banco: bolsas $1000, tienda 24h: cajas $300). Bombas abren la bóveda. Armería (pistola, escopeta, metralleta, franco, granada, bomba, mochilas 12/16), Empeño (vender), Tienda de ropa: EXACTAMENTE 100 cosméticos (50 normales en la pared del fondo + 50 de BANDIDOS en las paredes de los lados; el usuario pidió "solo 100, no más"), Tu casa (caja fuerte, compu: salas privadas y COLOR POR CÓDIGO 000-999 rojo/verde/azul como Gorilla Tag). Taquería y Pizzería (comer cura; al cocinero también se le asalta). NPC son monos (policías con gorra y pistola). Estrellas tipo GTA: fijas si un policía te ve (30 m y línea de vista), parpadean si te pierde; escóndete 8 s + 2.5 s por estrella y se borran todas. Policía arresta (30 s cárcel) o dispara si tienes 2+ estrellas. Guardado local 'ikaa_ciudad_v1'. Respaldo de la versión policías y ladrones: no hay (está en el commit 0e6a6ae). PENDIENTE: robar carros y manejar (agarrar volante + gatillos) y mapa mucho más grande; ropa OG; cuenta de pagos; "Dinero real" en Sí; textos de Meta (sección 5) aún hablan de soldados.

44. **Carros, maniquís y teclado** (dic 2026). Avenida de anillo alrededor de la ciudad (|x|,|z| 40-50; edificios de fuera movidos a 52-66). Carros con interior (asientos, tablero, volante, velocímetro), dibujados con InstancedMesh (≈9 llamadas para toda la flota). 8 estacionados + 6 NPC manejando por el anillo (manejan por la derecha y frenan si hay algo enfrente). Subir: grip en la puerta (VR) o E/F (pantalla). Si tiene conductor NPC, sale corriendo y te da 1 estrella. VR: agarrar el volante con el grip y girarlo; gatillo derecho = acelerar (según qué tan fuerte), izquierdo = frenar/reversa; B = bajar. Pantalla: W/S/A/D y F. Hasta 151 km/h, choques, atropellar NPC. Red: acción 'cr' (el host manda los carros), 'car' dentro de 'st' para el que maneja, eventos 'cin'/'cout'. NPC lejanos usan una malla ligera (LOD) para Quest. Tienda de ropa: tocar una cosa = la ves en el maniquí (se ve como tu mono); tocar otra vez = comprar/poner. Letras más grandes. Armería: maniquí que agarra el arma que tocas; otra vez = comprar. Compu: teclado acostado en el escritorio (SALA / COLOR / OK / PÚBLICA / BORRAR); en pantalla Enter cerca de la compu abre un cuadro para escribir (#900 = color). Empiezas en tu casa mirando a la compu.

45. **IMPORTANTE app de Meta** (dic 2026): la app (Bubblewrap, horizonOSAppMode 'immersive') abre la página y ESPERA que la página entre sola a VR. Si no, se queda en la pantalla de carga con 3 puntitos. El juego de la ciudad lo había perdido; se agregó autoVR() (requestSession al cargar + evento 'sessiongranted' + tocar la pantalla). NUNCA quitar eso. También: si algo falla, sale ERROR en rojo y la carga deja entrar a los 45 s.
46. **Cuerpo VR** (dic 2026): en VR los ojos van a VR_EYE 1.1 (más cerca del suelo) y brazos ARM_K 1.3 (antes 1.5, el usuario dijo que eran muy largos y que flotaba). En pantalla sigue TARGET_EYE 1.3. Teclado de la compu: cada tecla es una cajita (boxHit), se presiona al meter la mano en ella (1 vez por toque). Paredes de ropa más bajitas (SW+0.2).
47. **Ciudad v3** (dic 2026): mochila en la ESPALDA en VR (mano atrás del hombro + grip abre/guarda; ya no hay menú con A/X). Asaltar = la persona se asusta y SUELTA el dinero al piso; lo agarras (en VR queda en tu mano) y al meterlo a la mochila se suma a tu $. Policía arresta solo si está 3 s muy cerca (aviso '¡TE ESTÁN ARRESTANDO!'); te disparan si tienes 2★ o arma en la mano; si mueres vas al HOSPITAL. Estrellas SOLO si te ve una persona o una CÁMARA (CAMS, se rompen a balazos) → crime(v). Carros de policía (c.police) persiguen por las calles (ROAD_NODES/carPath) con 2★ o más y se bajan policías. Tráfico rebasa y nunca se traba. Mapa 2x: afueras con hospital, gasolinera (se asalta), parque, estacionamiento y anillo exterior (BOUND 124). Bombas: ya no tienen tiempo, explotan con el botón rojo de la muñeca izquierda (o X en pantalla).
48. **Botín** (dic 2026): calle = BILLETERA (cartera, $250); tiendas/restaurantes/gasolinera y cajera del banco = DINERO (cash, se suma al meterlo a la mochila); bóveda con bomba = 16 GEMAS (diamante/rubí/esmeralda/zafiro) y 4★ de una (evento 'vaultw'). Billeteras y gemas se venden en el EMPEÑO ('VENDE AQUÍ LO QUE ROBASTE'); el botón ya no vende armas. Comida en taquería y pizzería cura vida (eat).
49. **Compu y carros** (dic 2026): la compu tiene botón NOMBRE (escribes tu nombre, OK lo guarda en save.name; en pantalla: Enter y @NOMBRE). Puedes matar al NPC que maneja (rayDriver/hitDriver, evento 'kd'): el carro se queda vacío y te lo llevas.
50. **Arreglos** (dic 2026): altura VR según tu estatura: vrEye(H) (el suelo queda a la altura de tu cintura, ya no te agachas). El escritorio de la compu tiene noHand (las manos no se pegan al escribir; parecía 'pared invisible'). Salas públicas: identity 'none' (igual que el juego viejo), ya NO se cambia a otra sala por un 'room-full' falso, y si estás solo en una pública que no es la 1 regresa a la 1 (si estás solo en la 1 vuelve a buscar cada 40 s).
51. **Monos sin pies** (dic 2026): makeMonkey ya no tiene piernas ni pies (como Gorilla Tag). Aplica a jugadores, NPC y maniquís.
52. **Pasajeros, camionetas, pistola gratis, banquetas** (dic 2026): KINDS {car, van} con asientos/puertas/choques propios (mallas instanciadas por tipo). me.seat>0 = pasajero (manda 'rd' en 'st'); puerta izquierda delantera = chofer. Camioneta = 4 asientos. freeGun() al entrar y al morir. Peatones solo en banquetas (turnCorner/lineHere/onWalk). Dinero del robo en la orilla de la mesa frente al cajero; si ya robaste avisa cuánto falta (cd 90 s).
53. **Policía lenta, mapa, agencia de carros** (dic 2026): copWait por jugador: policías a pie después de 15 s con estrellas (1 cada 5 s, aparecen a 28-50 m), patrullas después de 30 s; los de patrulla solo te persiguen a <30 m. Mapa: drawMap() con la vista hacia donde miras, en el reloj (wrist 0.15x0.18, canvas 512x614) y en la esquina en la compu (miniC). Lugares en PLACES; BLDS guarda los edificios. AGENCIA DE CARROS en el estacionamiento (-57.5, z 22.8/25/27.2): Carro $6,000, Camioneta $10,000, Deportivo $25,000 (1.5x rápido). save.garage; evento 'mkcar' lo crea el anfitrión (c.mine). Botón TRAER MI CARRO afuera de tu casa (-15, 11.2).
54. **Sala de carros + bóveda 2 min** (dic 2026): modelos nuevos KINDS.sport (deportivo, 2 asientos, 1.5x) y KINDS.pickup (4 asientos, 2 en la caja). La agencia (x -68, z 13/20/27/34) muestra los 4 modelos girando (updateShowroom), con 10 botones de color (save.carColors[t]) y botón COMPRAR/SACAR. 'cr' manda KIND_CODE. save.lastCar = el que trae TRAER MI CARRO. Carros estacionados del lote movidos a x -82..-88. La bóveda se cierra a los 120 s (aviso a los 15 s).
55. **Helicópteros, mapa gigante, estacionamientos de pisos** (dic 2026): mapa ±214 (BOUND 214, suelo 440). Ciudad nueva: avenida A (126, carriles 124/128), manzanas 130-186 (NB/EB), avenida B (192, carriles 189.5/194.5), edificios de orilla 198-212; huecos en la orilla vieja en |a|<6. Nodos A*/B* para patrullas; 8 LOOPS de tráfico. bakeCity parte lo de afuera en CHUNKS de 100 m (updateChunks los esconde lejos). garage(cx,cz): 4 pisos + azotea, rampas con escalones invisibles (addCollider), en (73,-74),(-73,74),(48.5,-158),(-48.5,158). Helicópteros (acción 'hl', los mueve el anfitrión): con ≥3★ y copWait≥20 (2 con 5★), luz, disparan si te ven; heliSeesMe() = te ven si no hay techo. Policía ve a 45 m, patrullas también ven, escapeTime = 12 + ★*4.
56. **El campo + vegetación + helis te pierden si vas rápido** (dic 2026): mapa ±610 (BOUND 610), pasto 1300. Carreteras C (300, tráfico 297.5/302.5) y D (560), radiales en |a|<6 (huecos en la orilla 198-212). Aeropuerto (pista x330-535 z-448..-412, hangar 360-410/-398..-362 = escondite, torre, avioneta). Granja (-432..-404, 398..422 granero + silo + casa + 6 campos + cercas). Lago con playa centro (-430,-430) r76 agua/r92 arena. Bosque SE con 4 cabañas (escondites). TIENDA DE CARRETERA (309-325, 12-28) con cajera HWY_CASHIER asaltable. VEG (~5000 árboles/arbustos) instanciados en pedazos de 200 m (buildVeg, en CHUNKS). Árboles en banquetas de fillBlock. Helis: velocidad máx 30, si vas a >24 m/s solo te ven a <35 m. Mapa MAPS 2, MAPO 640.
57. **HANGAR PRIVADO + helicóptero y avión volables** (dic 2026): hangar x440-482 z-398..-362 (puerta al norte, hacia la pista). HANGAR_PRICE 20000 (botón afuera), adentro COMPRAR/SACAR Helicóptero 40000 y Avión privado 75000 (CAR_SHOP air:1, save.hangar). AIR_SPOT heli (452,-408), avión (526,-430) yaw π/2 (cabeza de pista). KINDS heli/plane con fly, updateFlying/flyHit/stepFlyIdle, 'st' manda pitch/bank. 1 carro + 1 aeronave por jugador. Controles PC: heli W/S A/D Espacio sube Shift baja; avión W acelera, a >24 m/s Espacio despega. VR: heli palanca izq mueve, der gira, gatillo der sube/izq baja; avión gatillo der acelera, palanca izq atrás sube. Segundo bakeCity() antes del loop (lo construido tarde no se horneaba).
58. **Más tráfico + rampas para carros + vida de NPC** (dic 2026): LOOPS ahora 16 (anillo D 557.5/562.5 + 4 carreteras radiales 216-556 en x/z ±2.5), 40 carros NPC (carro/van/pickup), max car 60 van 16 pickup 14. Estacionamientos: colliders de rampa y pisos con .ramp (carros no chocan si b.max.y < c.y+1.2), carro se inclina (pitch) en rampas, lámparas movidas DEBAJO del piso y fuera del hueco (era la raya blanca flotante). NPC: 14 civiles; 2/3 tienen vida (DOOR_SPOTS: 5 puertas, nextLeg cruza calles por las esquinas, entran y se esconden 15-45 s, máx 4 adentro, salen y van a otra puerta). WORKERS: 7 trabajadores (3 granjeros, aeropuerto, mecánico del hangar, salvavidas del lago, tiendita de carretera) caminan entre 2 puntos.
59. **Música + hablar con NPC + te escuchan con micrófono** (dic 2026): música generada con WebAudio (music, SONGS 0-2 tranquilas, 3 Persecución 142bpm cuando me.wanted>0, 4 Carretera en carro; cambia al inicio del compás). N = música sí/no (save.music), VR botón X izq. Hablar: E (antes que subir al carro si está a <2.2 m), VR botón A der o grip tocando al NPC → globo (bubble sprite) + voz speechSynthesis es-MX; frases TALK por tipo (C/go/W/K/P/gun), NPC se para y te mira (n.talkT). Te escuchan SOLO con micrófono prendido (earWanted): SpeechRecognition si existe (ANSWERS por palabras: hola, nombre, banco, carro, avión...), si no, detecta volumen del mic (micLevel) y contesta genérico. Ignora el mic mientras el NPC habla (talk.saidT). Si no hay voces (speechSynthesis vacío) usa babble() = voz de mono con tonos. SIN BOTÓN: a <2 m enfrente te saluda solo (talk.partner, greetT 45 s), se queda contigo hasta 30 s, si te alejas >4.2 m dice TALK.bye ("¡Bueno, adiós!"). VOCES GRABADAS en ikaa/voz/ (pico2wave es-ES; <hash>_f.mp3 mujer, _m.mp3 hombre más grave; hash = voxHash djb2 base36 del texto). playVox las toca con tono por skin; si falta el archivo usa speechSynthesis/babble. Si cambias o agregas frases en TALK/ANSWERS hay que generar sus mp3 (script phr.js + pico2wave + ffmpeg).
60. **Mente de los NPC** (dic 2026): creen que son reales (MIND.sim / sim2 con n.topic='sim'), sentimientos (n.mood feliz/triste/enojado/miedo; FEEL, FEELASK; insultos → triste/enojado, cariño → feliz, armas/estrellas → miedo), ven tu ropa (T_LIKE de CLOTHES), tu arma, tus estrellas, tu dinero, máscaras y el lugar más cercano (PLACE_SAY, T_NEAR/T_WALK). greetLine = al acercarte, replyLine = lo que dices con micrófono. allLines() enumera TODAS las frases: para regenerar voces exponer allLines en t_test, guardar phr.json y correr genvoz.py (pico2wave+ffmpeg, borra mp3 viejos). ~268 frases × 2 voces = 8.6 MB en ikaa/voz/.
61. **Oído Whisper (los monos entienden tu voz en el Quest)** (dic 2026): el Quest no tiene SpeechRecognition → ikaa/oido/ (oido-worker.js módulo Web Worker + transformers.min.js v3.8.1 + ort-wasm-simd-threaded.jsep.wasm/.mjs + modelo whisper-tiny q8 local en oido/whisper-tiny/). IMPORTANTE: transformers v4 NO sirvió (no carga el processor). En el Quest (UA OculusBrowser/Quest) o sin SR usa Whisper; se carga la 1ª vez que platicas con un mono con micrófono prendido. Captura con ScriptProcessor, detector de voz (umbral adaptativo, termina a 0.5 s de silencio), baja a 16 kHz, burbuja '🤔 ...' mientras piensa, ~1.5-2 s por frase. Mientras carga usa el detector de volumen. Hosts permitidos en el entorno para bajar el modelo: huggingface.co, us.aws.cdn.hf.co, etc.
62. **Cerebro de plática** (dic 2026): replyLine nuevo con norm() (sin acentos), ~40 INTENTS ordenados (preguntas específicas antes que 'hola'), FOLLOW por tema (howru, food) para seguir la conversación, CHAT como respaldo (ya no dice 'no te entendí' casi nunca). El mono se queda contigo hasta 120 s (se reinicia cada vez que le hablas); oído más sensible (umbral 0.009) y si no estás de frente le habla al mono más cercano (nearestTalker 5 m). Voces regeneradas (~329 frases).
63. **Cerebro Claude (IA) para los NPC — EN PROCESO** (dic 2026): el usuario eligió 'Tú' (Claude). Juego: AI_URL (vacío = apagado; prueba con ?ia=URL), askNpc() manda {said, ctx (nombre, ánimo, lugar, ropa/arma/estrellas/dinero del jugador), hist} y muestra burbuja 🤔; si falla usa el cerebro local. Voz de frases de la IA = speechSynthesis o babble (no hay mp3). Servidor: ikaa/servidor/worker.js (Cloudflare Worker, @anthropic-ai/sdk, claude-opus-5-5, effort low, fallbacks default, límite 20/min por IP, solo origen ikaa-claus.github.io; se empaqueta con esbuild). FALTA: adulto crea cuenta Anthropic (saldo + API key) y Cloudflare (token 'Edit Cloudflare Workers'); yo pido el token con request_credential (host api.cloudflare.com), subo el worker 'ikaa-monos', el adulto pone el secreto ANTHROPIC_API_KEY en Cloudflare, y luego pongo AI_URL = https://ikaa-monos.<sub>.workers.dev.
64. Cerebro gigante de los monos: diccionario de más de 26 mil palabras (plurales, diminutivos y verbos conjugados solos) en 30+ temas, ~100 temas de plática con respuestas largas (10+ palabras), temas que siguen (adivinanza, comida...), palabras de México (wey, neta, chido, lana). Voces: 581 frases × 2 (voz/).
65. Memoria de los monos (memOf/MEMS en localStorage 'ikaaMonoMem' por nombre): siguen el tema de la simulación por pasos (cómo demostrarlo → prueba → creador → broma), se acuerdan si fuiste amable/grosero/triste y te saludan distinto, contestan '¿te acuerdas?', y no repiten frases (pickN). Arreglado: 'demostrara' no se entendía.
66. Amigos NPC: si les caes bien (M.like>=6) te preguntan si quieres ser su amigo; amigos te siguen (followStep), se suben de copiloto, te ayudan a robar (+50% botín) y avisan de la policía. Celular = objeto 'telefono' en la mochila (sácalo con la mano en VR y toca con el otro dedo; C en compu): marcar a amigos (llegan) o mandarlos a casa. Si matas a un amigo se borra del celular; si lo insultas/pegas mucho (bad>=3) rompe la amistad. Mapa de la muñeca ahora redondo y más chico.
67. Amigos 2: celular más grande (PH_W/PH_H) + en VR palanca ↕ y gatillo de la mano del celular para marcar; amigos hablan relajado (BRAIN_F, carnal/wey); 'súbete' (n.board) se sube al carro; 'robemos' → van a la armería (ARMS_BOX) y compra pistola (M.gun) → en tienda/banco roba contigo (friendFight → applyThreat + $); dispara a policías; no lo pueden matar otros, solo arrestar (cárcel 5 min, M.jailUntil, el celular dice el tiempo). Si no está en el mundo, el celular lo crea.
68. Celular y mochila ya no los tapa la mano: renderOrder 60 + depthTest false; celular un poco más arriba (0,0.07,-0.075).
69. Pedir amistad: 20% de que acepte (si no rompieron antes). Robando juntos (estrellas, robo <90 s o plan de robo) no se rompe la amistad. Los amigos dicen 'bro' (no carnal/wey).
70. Robando juntos (estrellas o robo <90 s) tus balas no le hacen daño a tu amigo; dice '¡Cuidado, bro!' (FRIEND.oops).
71. Policía más lista: tarda 22 s en llegar (COP_DELAY, antes 15); sólo dispara si te ve (sin paredes); recuerda dónde te vio y te busca alrededor si te escondes; te rodea por lados distintos (n.flank); en tiroteo se mueve de lado; avisa por radio a los demás (copAlert); te atina más si estás quieto.
72. Daño de vehículos (carDmg/c.dmg): choques, balazos y balas de la policía (a tu vehículo) lo dañan; >40 humo y se oscurece, >70 fuego y se quema solo hasta explotar (~6 s, hay que salirse; adentro mueres); restos quemados (c.wreck) no se pueden usar. Helicópteros/aviones al 100 en el aire caen sin control (fallStep) y explotan al tocar el piso. Helicópteros de policía: dispárales (rayVehicle/heliHit, 120 hp), caen girando y explotan. Llantas: dispara cerca de una rueda → ponchada (c.flat), se ladea, chispas, frena y derrapa (tireStep). Partículas FXP (humo/fuego/chispas, máx 160).
73. Al empezar a quemarse (dmg>=70, c.burnAt) el vehículo explota exactamente 5 s después aunque lo sigan dañando; cuenta regresiva '¡SÁLTATE! EXPLOTA EN 5…1'.
74. Llanta ponchada a un carro NPC o de policía: frena y 1.2 s después el chofer se baja (npcBail): monos corren, policías te persiguen a pie.
75. SILENCIO VR (dic 2026): juego de TERROR NUEVO y aparte en `ikaa/silencio/` (IKAA no cambió; solo se agregó en la pantalla de inicio de IKAA el botón rojo "🔦 SILENCIO (terror)" que abre silencio/, así se juega desde la app IKAA en Alpha). Un solo archivo `ikaa/silencio/index.html` (three r160 de ../lib, Reflector para espejo, trystero appId 'silencio-vr-v1', sala 'silencio-<nombre>').
   - Movimiento con brazos (stepArms: mano pegada al tocar piso/pared, impulso al soltar), choques por rejilla de celdas (pushSphere; 0 libre, 1 pared, 2 bloque 1.1 m, 3 bloque 2.1 m). Linterna SpotLight en la mano (gatillo prende/apaga, stick-click de la otra mano la cambia de mano), batería que se recarga en zona segura.
   - Monstruos "ECO" (propios: altos, sin cara, ranura roja, orejas de membrana). IA del anfitrión: patrulla → investiga (ruido: micrófono, golpes fuertes de manos, correr) → persigue (te ve, o le alumbras) → atrapa (respawn). No entran a la zona segura.
   - LOBBY con 3 botones físicos: EXPLORACIÓN (laberinto, cristales $20 / baterías $10 / reliquias $50, se agarran con grip y se sueltan en la RECICLADORA = monedas), SER EL MONSTRUO (rondas: 15 s esconderse + 3 min; un jugador al azar es el monstruo con sonar Q, visión nocturna N, velocidad R; atrapa tocando; si alumbras al monstruo 1.5 s lo aturdes; solo = 4 bots), SANDBOX (mapa abierto, menú en la muñeca izquierda: + monstruo/cristal/reliquia/farol/linterna/caja, gravedad, velocidad, monstruos cazan/quietos, borrar, lobby).
   - VESTIDOR en el lobby: mostrador con botones (cabeza 5, cara 4, espalda 4, mano 4, 8 colores), espejo en tiempo real (te ves con lo puesto), monedas en localStorage 'silencioSave' {coins, own, eq, col}; se sincronizan con la acción 'lk'.
   - Voz espacial (PannerNode HRTF por jugador). PWA: manifest.json, sw.js, icons/. APK: `ikaa/silencio/apk/` (crear-apk.sh con Bubblewrap de Meta + keytool + apksigner, subir-alpha.sh con ovr-platform-util, LEEME.md). Necesitan computadora y una app NUEVA en Meta; el secreto NUNCA va al repo.
   - Pruebas: `?auto&offline&nomic` arranca en pantalla; hooks `window.__s`.
76. SILENCIO reorganizado (dic 2026): SIN pantalla de inicio. Al abrir entra DIRECTO al Modo Normal (roam) y pide VR solo (como IKAA; si no deja, tocar la pantalla o botón 🥽). Sala por ?sala=nombre (default publica). Ya NO existe modo 'lobby': la BASE es la zona segura 5x5 (celdas 1..5) del mapa principal con: 3 estaciones con ESTATUA + botón (MODO NORMAL / SER EL MONSTRUO / SANDBOX) en la pared norte, RECICLADORA, botón BENGALA (dispensador), letrero de cómo jugar, VESTIDOR+espejo+tienda en la pared oeste (grupo WG girado). Fin de Ser el Monstruo y botón del sandbox regresan a 'roam'.
   - IMITADOR (monstruo type 1, boca redonda con dientes): cada jugador graba 2.5 s de su micrófono al hablar (MediaRecorder, acción 'vx' binaria), el anfitrión hace que el imitador reproduzca una voz (de preferencia de OTRO jugador) en 3D desde la oscuridad cada 9-18 s (acción 'mm'). Sin voces = susurro sintético.
   - Lanzables: grip suelta con la velocidad real del mando (promedio de 4 cuadros); en pantalla E lanza. Bengalas (45 s, luz roja, atraen monstruos cada 2.5 s), llaves ($15, suenan), baterías (acércala a la linterna o tecla B = +60%). Golpes al caer hacen ruido = distraen.
   - Usuario dijo que SILENCIO será OTRA APP en ALPHA (la app IKAA entra directo a VR y no ve el botón rojo de inicio). Falta: que cree la app nueva en Meta y dé permiso de agregar un workflow NUEVO (no tocar los de IKAA).
77. El juego de terror se llama **NO HABLES VR** (el usuario aceptó que es OTRO juego, aparte de IKAA; IKAA es el de la ciudad tipo GTA). Sigue en la carpeta `ikaa/silencio/` → https://ikaa-claus.github.io/ikaa/silencio/ . Paquete com.vrsandia123.nohables.
   - Workflows NUEVOS solo para este juego (el usuario pidió ayuda para subirlo a Alpha): `.github/workflows/nohables-apk.yml` (hace APK sin firmar, artefacto "nohables-apk") y `nohables-subir.yml` (corre al empujar rama temporal `nohables-subir` con s/NO-HABLES.apk + s/app-id.txt; usa el secreto de GitHub NOHABLES_SECRET). Los de IKAA NO se tocaron.
   - Llave de firma nueva (PKCS12, alias android, SHA256 91:E2:D0:2E:...:B3:F8) creada en la nube y MANDADA AL USUARIO para que la guarde (sin ella no se puede actualizar el APK). No está en el repo.
   - assetlinks (.well-known) solo tiene IKAA; para quitar la barra de dirección de NO HABLES habría que agregar su huella (pedir permiso, es de su canal).
78. NO HABLES más cómodo y con más cosas (dic 2026):
   - Arreglado "me quedo pegado": la mano se suelta en cuanto se aleja de la superficie (normal guardada h.n; antes al levantar la mano despacio el cuerpo se jalaba hacia la superficie).
   - Menos miedo: más luz (amb .24, hemi .35, niebla .05), más tubos de luz, grito y pantalla roja más suaves.
   - TIENDA en su propio cuarto (celdas filas 1-4, cols 7-9, puerta en (3,6)), vestidor+espejo en su pared este. Zona segura = base + tienda.
   - Quitado el botón MODO NORMAL del modo normal (solo en Sandbox y en Ser el Monstruo; también la computadora página MODO).
   - COMPUTADORA en la pared oeste de la base con teclado físico: SALA (código privado, PÚBLICA), COLOR (código hex de 6, save.hex se sincroniza con lk), MODO (1/2/3). switchRoom() sale de la sala y entra a otra.
   - CÁMARA (objeto 'camara' en la mesa de la compu, reaparece): pantallita con vista en vivo; VR gatillo corto = FOTO, largo = VIDEO; pantalla P / V. Se descargan (jpg / webm).
   - El usuario mencionó "como en la imagen" pero NO llegó ninguna imagen: pedírsela para ajustar tienda y modos.
79. NO HABLES con look de bodega iluminada (dic 2026). El usuario mandó 10 fotos de OTRO juego (Gilla VR, navideño) y pidió la base y el mapa "así". Se hizo PARECIDO pero propio (sin copiar nombres/personajes/arte de ese juego):
   - Todo con mucha luz (setEnv: amb .62, hemi .95, niebla gris clara .022). Paredes de concreto claro con zoclo, piso de losetas gris claro, cajas de madera.
   - Mapa no seguro: repisas metálicas con cajas y foquitos + alfombras, lámparas cuadradas en paredes, tubos en el techo y verticales, barriles con nieve, marcos amarillo/negro en pasillos, nieve en el piso, copos en paredes (todo InstancedMesh: ~125 draw calls).
   - Base: estaciones de modo = estatua dentro de holograma de color + lámpara octagonal colgando + botón JUGAR; arbolito con regalos, bastones de dulce y guirnalda en la puerta TIENDA, foquitos colgando, nieve cayendo (SNOW/stepSnow).
   - Tienda = cuarto COSMÉTICOS: alfombra roja al centro, maniquís blancos en pedestales (cada uno con su cosmético, precio y botón), PROBADOR (espejo) en la pared norte con la mesita de COLORES.
   - El usuario preguntó si se pueden poner "los gráficos de la imagen": NO, son de otro juego; se explicó.
80. NO HABLES: MONOS nuevos + GORE (21 dic 2026). El usuario mandó fotos de Gilla VR (gore y un mono rojo) y pidió "replicar a la perfección". NO se copia ese juego (nombre, personajes, arte, mapas); se hizo PROPIO:
   - makeAvatar() = mono propio: pelo (textura FUR), cara crema de corazón, ojos grandes con pupila, boca que se abre al hablar (u.mouth/u.talk), orejas, barriga clara, brazos largos que se estiran a las manos (poseArms), sin piernas. Tus manos VR también son de mono (handMat + palmMat).
   - GORE (sección "17b. GORE"): GORE.bodies/parts/pools/drops. Cuando te atrapan queda tu CADÁVER (corpseFor) con cabeza o brazos arrancados, charco y chorros de sangre. En SER EL MONSTRUO cada atrapado deja cadáver.
   - Arrancar: en VR GRIP en un brazo/cabeza y JALAR >30 cm (goreHands); la pieza se agarra y se lanza. En pantalla tecla G. Red: acción 'gr' (body/tear/clr).
   - Botón rojo SANGRE en la base (junto a BENGALA) = gore SÍ/NO (save.gore). También ?sinsangre. Sandbox: "+ MONO DUMMY" y "SANGRE SÍ/NO"; BORRAR TODO limpia el gore.
   - OJO Meta: con sangre hay que poner en Clasificación violencia/sangre (gore).
81. IKAA AHORA ES EL JUEGO DE TERROR (21 dic 2026). El usuario dijo: "remplaza el modo de la ciudad eso ya no". Entonces:
   - ikaa/index.html = el juego de monos/terror (antes NO HABLES). Rutas cambiadas a ./lib/. Título "IKAA VR". Sin service worker. Sigue entrando SOLO a VR (enterVR al cargar + sessiongranted).
   - La ciudad vieja quedó guardada en ikaa/ciudad.html (no se borra).
   - ikaa/silencio/index.html ahora solo REDIRIGE a ../ (para links viejos). El juego se edita en ikaa/index.html.
   - Monstruos SIN piernas ni pies (lo pidió): se arrastran con brazos largos, cuerpo agachado, muñón abajo, piel con relieve.
   - Gore fuerte: cuerpo abierto (openBelly: cavidad, columna, costillas rotas, tripas que salen al piso, órganos), muñones con hueso/tendones, capa de sangre en el pelo (bloodCoat), pedacitos de carne (gibs), sangre en paredes (wallSplat), charcos grandes, el monstruo queda manchado y escurre sangre.
   - Gráficos: sombras de la linterna (?sinsombras las quita), relieve (bumpMap) en paredes/piso/pelo (enhanceLevel).
82. Monos como la foto que mandó (mono rojo): COLORS[0] = rojo (default), cara y pecho grises, ojos ENORMES saltones con pupila negra y brillito, boca grande abierta (se abre más al hablar). Diseño propio parecido, no copia.
83. Mapa principal ~3 veces más grande (N 29 -> 51, 26 cuartos, adornos x3, 45 cosas, 8 bengalas, 6 monstruos: 4 ECO + 2 IMITADOR). COMPUTADORA (pared oeste de la base, ya existía): SALA = código privado; COLOR ahora es código RGB de 3 números 0-9 (rgbHex/hexRgb), ej. 900 rojo; MODO 1/2/3.
84. (22 dic 2026) Arreglos y modos:
   - "La tierra te traga": solo chocaba la cabeza; ahora hay esfera de cuerpo/pies en stepArms (ya no te hundes).
   - Lag: sombras y relieve APAGADOS por defecto (?sombras los prende).
   - Cada quien cambia de modo SOLO: cada modo es otra sala P2P = base + 'x' + sub (sub: '' normal, 'sand', 'hunt<mapa><u|i>'). enterRoom/goMode/requestMode. Anfitrión = el que lleva más tiempo (net.jt en la pose), no el id más bajo.
   - SANDBOX: sin menú de muñeca. Botones en el mapa: + DUMMY (máx 10), SER MONSTRUO (toggle), BORRAR, MODO NORMAL. ZONA SEGURA verde al centro (el monstruo no te agarra ahí). El monstruo agarra jugadores fuera de la zona (sandCatch -> 'c' -> onCaught = cadáver y regresas a la zona) y arranca pedazos a dummies con golpe fuerte o GRIP+jalar. Ya no aparecen otras cosas.
   - SER EL MONSTRUO: panel en la base (entre las estaciones roja y verde): < MAPA / MAPA > / MODO, luego JUGAR. 7 mapas (HUNT_MAPS): BODEGA, LABERINTO, FÁBRICA, BOSQUE (pinos y nieve, sin techo), SÓTANO (rojo oscuro), ALMACÉN GIGANTE, CUARTOS. Modos: 1 MONSTRUO o INFECCIÓN (gs.mons; el atrapado se vuelve monstruo). Al terminar, otra ronda en el mismo mapa; botón SALIR regresa a la base. Si estás solo hay 4 bots; si llega alguien real se reinicia la ronda.
   - Falta probar con 2 personas reales (aquí no se puede probar P2P).
85. (22 dic 2026) Cambios pedidos:
   - SER EL MONSTRUO por RONDAS en UNA sala (sub 'hunt'): primero CUARTO DE VOTACIÓN (mode 'vote', 25 s): botones de los 7 mapas + 1 MONSTRUO / INFECCIÓN, tablero con votos; gana el más votado (empate al azar). Si todos votan, empieza en 3 s. Al terminar la ronda se vuelve a votar. Se quitó el panel de la base (huntSelector ya no se usa).
   - GORE "cheese pull": GRIP en brazo/cabeza y jalar: la pieza sigue tu mano y se estira con hilos de carne (strands/drawStretch); si pasas el límite (STRETCH_MAX ~.5 m) TRUENA y te quedas con el pedazo; si sueltas antes, regresa (stepStretch). En pantalla: tecla G.
   - Partir a la MITAD vertical: GRIP con las DOS manos en el cuerpo y jalar hacia los lados (splitBody: medias esferas + corte de carne, columna y tripas; cada mitad se agarra y se lanza). En pantalla: tecla H. Red: 'gr' {t:'split'}.
   - En sandbox, si el monstruo agarra a un jugador, queda su cuerpo ENTERO (sin cortes) para que el monstruo lo despedace.
86. (22 dic 2026) "Estoy volando, no alcanzo el suelo": el mono ahora es chaparrito: BODY_DROP = .6 → la cabeza queda a ~0.85 m del piso virtual sin importar tu altura real (parado o sentado), así las manos siempre tocan el piso. OJO: no poner comentarios // a media línea antes de código (eso causó un bug).
   - "Mi amigo no puede entrar al sandbox": enterRoom ya no espera a que la sala vieja cierre (antes se podía trabar para siempre). Usa roomTok para ignorar salas viejas.
87. (22 dic 2026) Lag con amigos: los letreros (textPanel.draw) ya no se redibujan si no cambió nada; voz con 'equalpower' (no HRTF); boca de voz cada 4 cuadros; HUD de muñeca solo si se ve; monos de amigos con piezas juntadas (mergeStatic: 22 vs 31 objetos).
   - Monstruo más grande: MON_DROP 1.6 (cabeza hasta ~1.85 m); los amigos ven el monstruo escalado a esa altura.
   - Solo el MONSTRUO arranca/parte (mono normal: "Solo el MONSTRUO puede arrancar"). En Ser el Monstruo los cuerpos quedan enteros para despedazarlos.
   - Cheese pull mejor: 18 hilos de 2 pedazos que se cuelgan, truenan de uno en uno (pop + gota + vibración), resistencia, ruido de carne, al tronar quedan colgando 9 s (GORE.snaps).
   - Computadora también en el sandbox (zona segura) y en el cuarto de votación (buildComputer(x,z,ry)). Código privado te deja en el MISMO modo. Entrar a un modo = sala PÚBLICA de ese modo.
   - Mesa de la computadora sólida: L.boxes + addSolid (pushSphere también choca con cajas).
88. (22 dic 2026) Caminar más fácil: BRAZOS LARGOS (ARM_K 1.4: handWorld/handTip + placeLongHands mueve h.vis), cabeza más baja (BODY_DROP .45 → ~0.7 m), la mano pegada al piso se suelta menos fácil (away < .008).
89. (22 dic 2026) Monstruo: MON_DROP 1.1 (cabeza ~1.35 m, casi el doble que un mono) + brazos ARM_K_MON 2.1 para que alcance el suelo. Se quitó el arrancar con solo golpear (eso brincaba el cheese pull): ahora siempre AGARRAR y JALAR. Radio de agarre del monstruo .24.
90. (22 dic 2026) Probabilidad de ser monstruo (gs.tk, boletos): el que fue monstruo queda en 0, los demás +1 cada ronda; se escoge al azar según boletos (2 jugadores = se turnan). El tablero de votación muestra TU PROBABILIDAD.
91. (22 dic 2026) "El suelo se pega, no puedo saltar, lag": la mano se suelta en cuanto se levanta (away < .0015), salto más fuerte (x1.35, tope 8.5), no se frena al despegar (fricción solo si vel.y < .3), VR con 80% de pixeles (setFramebufferScaleFactor .8) para menos lag.
92. (22 dic 2026) Brazos del monstruo menos largos (ARM_K_MON 1.6, MON_DROP .95). TODOS pueden jalar/estirar extremidades (cheese pull); el mono normal NO arranca (se detiene al 90% y dice "Solo el MONSTRUO puede arrancar"); radio de agarre .22/.26.
   - Cámara tipo LIV (LIV, livDrone/livStep/livRec): en la COMPUTADORA pestaña CÁMARA: 1 prender/apagar, 2 modo (SEGUIR 3ª persona / FIJA / PRIMERA PERSONA suavizada), 3 grabar (webm a Descargas, con sonido). Pantallita atrás del dron. Teclas L/K/J en pantalla. En modos sin espejo crea tu mono (myAvForCam) para que salgas en el video.
93. (22 dic 2026) CARGAR cuerpos: GRIP con una mano cerca del pecho de un dummy/cuerpo = lo cargas (holdBody/moveHeldBody, cuelga de tu mano, red 'gr' mv/drop); con la otra mano le jalas brazos/cabeza (cheese pull). Monstruo con las 2 manos en el pecho = lo parte.
   - Votación en PANTALLA GIGANTE (9x2.8 m en la pared del cuarto de votación) con FOTOS de cada mapa y modo (ikaa/img/mapa0-3.jpg, modo_u.jpg, modo_i.jpg, sacadas del juego). Se toca con la mano o clic. Se quitaron los pedestales.
   - Solo 4 mapas: BODEGA, FÁBRICA, BOSQUE, SÓTANO (se quitaron LABERINTO, ALMACÉN GIGANTE, CUARTOS).
94. (22 dic 2026) "Lag cerca del monstruo": monstruo con piezas juntadas (mergeStatic: 11 objetos en vez de 30+) y warmShaders() al cargar cada mapa (renderer.compile con monstruo, monos y materiales de sangre) para que el Quest no se congele la 1ª vez que ve al monstruo o la sangre.
95. (22 dic 2026) Monstruo atrapa a un mono (bot o jugador, hunt y sandbox): queda su cuerpo PARADO y entero (catchBody, corpse con stand) y si tenías GRIP apretado ya lo cargas; la víctima ya no hace su propio cuerpo (evita dobles). Estirar el cuerpo con 2 manos (se ensancha) antes de partirlo. Brazos se arrancan a .62 m.
   - Cámara LIV: ya NO está en la computadora; es un dron que descansa en la mesa al lado del teclado (L.livHome), se agarra con GRIP (livGrab_), tiene 3 botones (ON, MODO, REC). En modo FIJA se queda donde la sueltes. Arreglo de "pantalla rara": después de dibujar la cámara se regresa al render target anterior (antes se ponía null y en VR rompía la imagen); igual para la cámara de mano.
   - OJO otra vez: nunca // comentario a media línea con código después.
96. (23 dic 2026) JUEGO NUEVO Y APARTE: **LA LIANA 24h** en `ikaa/gasolinera/` → https://ikaa-claus.github.io/ikaa/gasolinera/ . Gasolinera de noche: atiendes monos, guardas el pago, das cambio, pides la ID (botón azul) y disparas a los mímicos (ojos rojos o ID que no coincide). Diseño propio, no copia. Un solo archivo `index.html` + three r180 en `three/` y letras en `fuentes/`. Se juega en Quest (botón "Entrar en VR") o tocando la pantalla.
   - Ajustes fáciles arriba del código: `AJUSTES` (clientes, errores, segundos). Pruebas: `window.juego`.
   - Falta probarlo en un Quest real.
97. (23 dic 2026) LA LIANA 24h, cambios pedidos: (a) letrero "DALE $X / FALTA $X / ¡LISTO!" junto al tapete y luz verde en el dinero que sigue, en TODOS los turnos (pintarLetrero); (b) monos SIN piernas ni pies, caminan con brazos largos; (c) movimiento tipo Gorilla Tag en VR (`fisica`, `solidos`, `CUERPO` = altura, largo de brazos, salto): empujas piso/paredes, palanca gira 30°. Tu lugar es una TARIMA (0.9 m) detrás de la caja con escalones a los lados; estando ahí el mostrador no empuja las manos (`enCaja`). Al empezar turno regresas a la caja (`irACaja`). En celular no se camina. `juntar()` une piezas quietas para menos lag.
98. (23 dic 2026) LA LIANA 24h: los clientes entran, van al lugar de su producto (`ESTANTES`: refrigerador, 2 estantes, café), lo agarran (`comprar`, `ponerEnMano`), lo llevan a la caja y se lo llevan al salir.
99. (23 dic 2026) LA LIANA 24h: YA NO hay ojos rojos (lo pidió). El mímico se descubre SOLO con la ID (foto, adorno, nombre o fecha no coinciden; tipo 'mimico'). Hay que pedir ID a todos. Atender a un mímico = pierdes de inmediato (`atacar`). Pantallita CAMBIO al lado de la caja (`pintarLetrero`) dice solo cuánto dar; se quitó la luz verde de los billetes (no volver a ponerla).
100. (23 dic 2026) LA LIANA 24h, versión grande: (a) SUSTO al atender a un mímico: se va la luz, se transforma (`g.monstruo(si)` en hacerMono) y salta; (b) NOCHES con novedades (`NOVEDAD`): 2 detalles en la ID, 3 apagones (caja roja LUZ en la pared derecha), 4 clientes con prisa, 5 mímicos casi iguales; (c) DINERO y TIENDA (`TIENDA`, `deco`, se guarda en localStorage 'laliana' → `G`): cámaras $40, rocola, pistola dorada, rayo plátano, luces, plantas, alfombra; (d) CÁMARAS: PC morada a la derecha del mostrador o botón en pantalla; cambia toda la vista (`vista`, `entrarCamaras`, `CAMS`), ahí los mímicos salen con su forma verdadera por momentos; (e) RÉCORD de noches y botón "Retar a un amigo". No quiso clientes raros.
101. (23 dic 2026) LA LIANA 24h, JUGAR CON AMIGOS: botón morado en el inicio → Crear sala (código de 5 letras, link `?sala=CODIGO`) o Entrar. Máximo 4. Usa `../lib/trystero.js` con appId 'laliana-v1' (sin cuentas nuevas). El que crea la sala es el jefe y lleva el juego (`resumen` ~10 veces por segundo); el invitado pide (`pide`/PEDIDOS) y copia (`copiar`, EVENTOS). Si el jefe se va, otro sigue. Se comparten cámaras y adornos de la tienda; cada quien gana su dinero. Sin voz ni texto entre jugadores.
102. (23 dic 2026) LA LIANA 24h, MONOS NUEVOS (clientes y jugadores, `hacerMono`): ojos saltones, bocota abierta, brazos largos y gruesos, sin piernas. SANGRE de caricatura al disparar (`tumbar`, `salpicar`, `sangre(dt)`): un solo botón 'Sangre: sí/no' (hubo un modo 'Sangre extrema' y pidió quitarlo). LÍMITE FIJO aunque lo pidan: nada de órganos, huesos, cuerpos abiertos ni partes arrancadas, porque la página es pública y la juegan niños.
103. (23 dic 2026) LA LIANA 24h: botones 3D 'SANGRE SÍ/NO' (`botSangre`) y 'JUGAR CON AMIGOS' (`botAmigos`) en el mostrador, a la izquierda de la caja del dinero; sirven dentro de VR y en celular. El de amigos abre un menú 3D (`salaP`, `verSala`, `teclas`) para crear sala, escribir las 5 letras, ver el código y salir, también a media noche. En el inicio siguen los mismos botones.

## 4. Cómo trabajar (rutina)

1. Editar `ikaa/index.html`.
2. Probar con Playwright (Chromium ya viene en la nube de Claude Code):
   - `cd ikaa && python3 -m http.server 8765` (en segundo plano).
   - Abrir `http://localhost:8765/index.html?pantalla`, esperar que `#ldMsg` diga "TOCA", click en `#loader`.
   - Chromium con args `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
   - Scripts de prueba en `.claude/pruebas/`. `v.js` toma fotos: `node v.js '[[x,y,z,yaw,pitch],...]'` (yaw 0 = mirar a -z).
   - Revisar que no haya errores (pageerror).
3. Subir: `git add ikaa/index.html && git commit && git push` a `main`. Esperar el build de Pages (`gh run list -L 1`).
4. Contestar en español simple: qué cambió, cómo se usa, que cierre y abra IKAA, y que no se tocó su canal automático.
5. Actualizar esta memoria (historial y pendientes) y subirla.

## 5. Tienda de Meta (publicar para todos)

- Ya hizo la verificación de organización. Ya subió las fotos (de https://ikaa-claus.github.io/ikaa/tienda/ , versiones PNG; ícono espacial: fondo_512x512.png + primer_plano_512x512.png).
- Faltan metadatos: Categorización, Especificaciones, Detalles, Clasificación; Recursos tenía "!" (probablemente faltan capturas). Cambiar nombre a **IKAA VR**.

### YA HECHO (dic 2026): se le mandó todo con "hola" y ya lo llenó y envió. (Antes era: cuando diga "hola")
Mandarle TODO lo que tiene que llenar en metadatos, **sección por sección**, **sin bloques de copiar y pegar**, que quepa en la pantalla del celular:
- Nombre: IKAA VR.
- Especificaciones: solo **Quest 3 y Quest 3S**.
- Soporte / sitio web: https://www.tiktok.com/@vrsandia123
- Política de privacidad: https://ikaa-claus.github.io/ikaa/privacidad.html
- Clasificación: hay pistolas → **violencia caricaturesca / de fantasía**; **chat de voz: Sí**; **dinero real: No** (por ahora); miedo **leve**.
- Luego lo que no es de metadatos: preferencias, correo, notas para el revisor, credenciales de prueba **No**, y enviar.

### REGLA FIJA: cada vez que diga "hola" (dic 2026, lo pidió otra vez)
Mandarle TODO para la solicitud de Meta, sección por sección, corto, sin bloques de copiar y pegar:
1. Link de configuración de la app: https://developers.meta.com/horizon/manage/applications/1524492890741487/
2. METADATOS: nombre IKAA VR; categoría (Juegos, Acción/Disparos, multijugador); especificaciones solo Quest 3 y 3S; descripción corta y larga (ahora son SOLDADOS en zona de guerra con nieve, avión, práctica con bots, partidas de 10 min, misiones, ropa); soporte https://www.tiktok.com/@vrsandia123 ; privacidad https://ikaa-claus.github.io/ikaa/privacidad.html ; clasificación (violencia de fantasía por las armas, chat de voz Sí, dinero real No por ahora, miedo leve).
3. Imágenes: https://ikaa-claus.github.io/ikaa/imagenes/ (5 capturas 2560x1440 con soldados + portadas e íconos).
4. LO QUE NO ES METADATOS: preferencias, correo, notas para el revisor (cómo jugar: abre, toca, entra al avión, botón práctica), credenciales de prueba No, y enviar.
Nota: las portadas (tienda/) todavía muestran un mono; son arte del usuario, si quiere unas con soldado hay que hacerlas nuevas.

### PENDIENTE: SILENCIO VR al público
- YA HECHO: IKAA = juego de terror (ver 81). Falta: actualizar en Meta la descripción, capturas y la Clasificación (violencia + sangre) porque ya no es la ciudad.
- Ideas del texto que pegó aún no hechas (versión propia): modo SOBREVIVIR (oleadas en plataformas que se hunden), radar en la muñeca, monstruo que solo se mueve si no lo ves, zona inundada con monstruo rápido, lectores de tarjetas.
- (NO HABLES) APK v0.1.0 ya firmado en la nube (/home/user/nohables-llave/NO-HABLES.apk; si se perdió, re-correr nohables-apk.yml y firmar con la llave que el usuario guardó). FALTA: que el usuario cree la app en Meta, me dé el App ID y ponga el secreto en GitHub como NOHABLES_SECRET; luego empujar rama nohables-subir (main + s/NO-HABLES.apk + s/app-id.txt).
- Otro día: ayudarle a lanzarlo al público (app nueva en Meta con su APK, o dentro de IKAA). Necesita computadora para crear-apk.sh, o hacerlo con un workflow NUEVO (pedir permiso: .github es de su canal).

### PENDIENTE: cuando diga que el juego **ya salió para todos**
- Agregar **ropa exclusiva OG** (por tiempo limitado, ~1 mes).
- Ayudarle con la cuenta de pagos con su **tarjeta de débito** (tiene que ser un adulto).
- Cambiar en Clasificación **"Dinero real" de No → Sí**.

### Ideas ofrecidas (no pedidas todavía)
- Pasillos más angostos en el piso 1 para más puertas.
- Mover la tienda de cosméticos al cuarto nuevo.
