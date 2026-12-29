// Historia de Liga Copal. Para alargarla, agrega capítulos al final y vuelve a hacer las voces.
// Cada paso: k = tipo, t = objetivo en pantalla, d = diálogos [quién, texto], xp, y dónde pasa ([x, z] en la isla).
export const QUIEN = {
  J: { nombre: 'Doña Jacinta', color: '#ffd23f' }, T: { nombre: 'Tico', color: '#ff9ad5' }, D: { nombre: 'Don Tuercas', color: '#ff7a6b' }, H: { nombre: 'Tú', color: '#9ff0dc' }, R: { nombre: 'Robot', color: '#c9bfff' }, X: { nombre: '¿?', color: '#e8f1ff' }, V: { nombre: 'Voltia', color: '#5fd8ff' }, B: { nombre: 'Rodillo', color: '#ffa63d' }, E: { nombre: 'Eco', color: '#d79bff' },
};
export const HISTORIA = [
  { cap: 'El primer hilo', pasos: [
    { k: 'charla', t: 'Escucha la radio', xp: 10, d: [
      ['J', '¡Buenos días, isla Copal! Aquí Doña Jacinta, desde su radio de siempre. Hoy es el Carnaval de la Marimba.'], ['J', 'No sé quién eres, pero llevas un traje de héroe. Si vienes a ayudar, ponte el audífono.'], ['J', 'Yo te diré adónde ir. Lo demás depende de ti.']] },
    { k: 'ir', t: 'Ve al punto rosa de tu mapa', en: [14, 42], xp: 20, d: [
      ['J', 'Empieza por moverte. Empuja el suelo con las manos. Abre tu mapa y busca el punto rosa.'], ['J', 'Los vecinos te están mirando. No los decepciones.']] },
    { k: 'ir', t: 'Sube al techo del punto rosa del mapa', techo: [56, 28, 12, 26], xp: 30, d: [
      ['J', 'Ahora hacia arriba. Apunta a un edificio, dispara tu poder y jala hacia atrás con ganas.'], ['J', 'Si te caes, te levantas. Así se aprende.']] },
    { k: 'aros', t: 'Cruza los aros entre los edificios', aros: [[70, 20, 14], [70, 15, -14], [56, 17, -42], [28, 15, -42], [0, 18, -42]], xp: 40, d: [
      ['J', 'Hay aros colgados para el carnaval. Crúzalos en orden y toma velocidad.'], ['J', 'Suelta el hilo cuando vayas hacia arriba. Ese es el truco.']] },
  ] },
  { cap: 'El robo de la marimba', pasos: [
    { k: 'ir', t: 'Regresa a la plaza', en: [0, 7], xp: 20, d: [
      ['J', 'Es suficiente. Ven a la plaza, van a probar la gran marimba. Tiene cien años y nunca ha desafinado.'], ['J', 'Espera. ¿Oyes eso? Algo hace tic, tac, tic, tac… y viene por la avenida.']] },
    { k: 'robots', t: '¡Defiende la plaza!', en: [0, 7], n: 3, xp: 50, d: [
      ['R', 'Ruido detectado. Iniciando silencio.'], ['J', '¡Son robots de cuerda! ¡Sácalos de la plaza!'], ['H', 'Yo me encargo.']] },
    { k: 'robots', t: '¡Vienen más robots!', en: [14, 14], n: 3, xp: 60, d: [
      ['J', '¡Vienen más! No te quedes quieto.'], ['R', 'Música prohibida. Orden de Don Tuercas.']] },
    { k: 'ladron', t: '¡Alcanza al robot que se lleva las teclas!', en: [42, 14], hp: 5, xp: 60, d: [
      ['J', '¡La marimba! ¡Ese robot se lleva las teclas! ¡Síguelo!']] },
    { k: 'charla', t: 'Escucha a Don Tuercas', xp: 10, d: [
      ['D', 'Buenas tardes, isla ruidosa. Soy Don Tuercas, el relojero.'], ['D', 'Quince años pidiendo silencio. Quince años de tambores bajo mi ventana. Hoy se acabó.'], ['D', 'Repartí las teclas de su marimba por toda la isla. A las doce, ni un pájaro va a cantar.'], ['H', 'Ya veremos.'], ['J', 'Sin marimba no hay carnaval. Tienes que recuperar esas teclas.']] },
  ] },
  { cap: 'Tico en las alturas', pasos: [
    { k: 'ir', t: 'Busca la señal de auxilio', en: [-42, -42], xp: 20, d: [
      ['T', '¿Hola? ¿Alguien me escucha? ¡Estoy atrapado en un techo!'], ['J', 'Es Tico, el que repara mis antenas. Ve por él.']] },
    { k: 'traer', t: 'Rescata a Tico y llévalo a la plaza', techo: [-84, -56, 14, 34], a: [0, 7], xp: 70, d: [
      ['T', '¡Aquí arriba! Estaba siguiendo a los robots y se llevaron mi escalera.'], ['H', 'Sujétate.'], ['T', '¿Vamos a volar? ¡Vamos a volar! ¡Mi mamá no se puede enterar!'], ['T', 'Oye, hice un aparato que detecta las teclas. Suena bip. Bueno, a veces suena pío.']] },
    { k: 'charla', t: 'Habla con Tico', xp: 10, d: [
      ['T', '¡Otra vez! ¡Otra vez! Bueno, primero salvamos la isla.'], ['T', 'Mira: hay cinco teclas perdidas. Mi detector las marca en tu mapa.'], ['J', 'Abre el mapa y empieza por la más cercana.']] },
  ] },
  { cap: 'Cinco teclas', pasos: [
    { k: 'teclas', t: 'Recupera las teclas de los techos', techos: [[-28, 56], [-84, 84], [-28, 112]], xp: 80, d: [
      ['T', 'Las primeras tres están en el Barrio Colibrí. ¡Bip, bip, pío!'], ['J', 'Cuida esas teclas. No hay otras iguales.'], ['T', 'Es madera de hormiguillo. Por eso suena tan bonito. Don Tuercas no sabe lo que se roba.']] },
    { k: 'villano', v: 'eco', t: '¡Encuentra al verdadero Eco!', en: [42, 98], hp: 9, xp: 90, d: [
      ['T', '¡Eco tiene la cuarta tecla! Hace copias de sí mismo. Solo una es real.'], ['E', 'Somos tres contra uno. Suerte, héroe.']] },
    { k: 'teclas', t: 'Toma las dos teclas que faltan', techos: [[56, 112], [112, 84]], xp: 60, d: [
      ['T', '¡Ya casi! Dos teclas más y la marimba vuelve a cantar.'], ['D', 'Vaya, vaya. Un héroe puntual. Lástima que mi plan también lo es.']] },
  ] },
  { cap: 'Apagón', pasos: [
    { k: 'antenas', t: 'Apaga las antenas de silencio', techos: [[112, 28], [140, -28], [112, -84], [56, -84]], xp: 80, d: [
      ['D', 'Encendí mis antenas de silencio. Despídanse de su radio.'], ['J', '¿Me oyes? Se corta… no dejes que… la isla…'], ['T', '¡Doña Jacinta! ¡Se cayó la señal! Son cuatro antenas en Las Torres. ¡Apágalas!'], ['T', 'Cada antena que apagas, se oye un poquito mejor. ¡Sigue así!']] },
    { k: 'fuego', t: 'Apaga el fuego de las antenas', techos: [[84, -56], [28, -84], [56, -112]], xp: 70, d: [
      ['T', '¡Las antenas sacaron chispas! ¡Hay fuego en los techos!'], ['J', 'Te escucho de nuevo. Los vecinos ya están bajando. Apaga esas llamas.']] },
    { k: 'charla', t: 'Escucha a Doña Jacinta', xp: 10, d: [
      ['J', 'Todos están a salvo. Buen trabajo.'], ['J', 'Escucha. Yo conocí a Don Tuercas. Él arreglaba el reloj de la plaza, cuando la plaza tenía reloj.'], ['H', '¿Qué pasó?'], ['J', 'Un día el reloj falló en pleno carnaval y todos se rieron. Él se fue y nadie lo buscó. Yo tampoco.']] },
  ] },
  { cap: 'La fuga del camión', pasos: [
    { k: 'ladron', t: 'Detén al robot de carga', en: [98, -98], hp: 8, xp: 90, d: [
      ['T', '¡Alerta! Un robot de carga va por la avenida. Lleva un engranaje del tamaño de una casa.'], ['R', 'Límite de velocidad respetado. Más o menos.'], ['J', 'Sube a un auto si hace falta. Los conductores están avisados.']] },
    { k: 'villano', v: 'rodillo', t: 'Esquiva a Rodillo y atácalo cuando se maree', en: [126, -126], hp: 13, xp: 100, d: [
      ['D', '¡Mi engranaje! ¿Sabe usted cuánto tardé en pulirlo?'], ['B', 'Yo me ocupo, jefe. Lo voy a aplastar.'], ['T', 'Rodillo embiste en línea recta. Esquívalo, y se quedará mareado.']] },
    { k: 'charla', t: 'Revisa el engranaje', xp: 10, d: [
      ['T', 'Tiene una inscripción. Dice: La Gran Cuerda. ¡Está armando un gigante de reloj!'], ['T', 'Y la señal viene de su taller, en la Fábrica Vieja. Ahí en el mapa.'], ['H', 'Voy para allá.']] },
  ] },
  { cap: 'El taller', pasos: [
    { k: 'ir', t: 'Entra a la zona de la Fábrica Vieja', en: [182, -154], xp: 30, d: [
      ['J', 'Ten cuidado. Don Tuercas es terco, pero no es malo.']] },
    { k: 'villano', v: 'volti', t: 'Atrapa a Voltia: atácala cuando se quede sin energía', en: [196, -140], hp: 14, xp: 110, d: [
      ['T', 'Es Voltia. Dispara rayos y luego se queda sin energía. ¡Ahí atácala!'], ['V', 'Nadie entra al taller. Prepárate para la tormenta.']] },
    { k: 'jefe', t: '¡Vence la máquina de Don Tuercas!', en: [210, -154], hp: 18, xp: 160, d: [
      ['D', '¡Suficiente! Si quiere algo bien hecho, lo hace uno mismo.'], ['T', '¡Está dentro de esa máquina! ¡Rómpele la corona de engranajes!'], ['D', 'Este taller era tranquilo. ¡Tranquilo! ¡Hasta que llegó usted!'], ['H', 'Todavía hay tiempo.'], ['D', 'El tiempo es lo único que tengo. Y ya casi son las doce.']] },
    { k: 'charla', t: 'Escucha a Don Tuercas', xp: 10, d: [
      ['D', 'Me ganó aquí. Pero la Gran Cuerda ya camina sola hacia la plaza.'], ['D', 'Cuando dé las doce, su campanada va a romper todos los instrumentos de la isla.'], ['J', '¡Está en la plaza! ¡Es inmensa! ¡Regresa ya!']] },
  ] },
  { cap: 'La Gran Cuerda', pasos: [
    { k: 'ir', t: '¡Corre a la plaza!', en: [14, 14], xp: 40, d: [
      ['T', '¡Mide como un edificio! ¡Y hace tic tac con todo el cuerpo!'], ['J', 'Los vecinos no se van. Confían en ti.']] },
    { k: 'coloso', t: 'Engancha los cables y jala', en: [0, 7], cables: 4, hp: 14, xp: 120, d: [
      ['T', '¡Tiene un escudo! Lo alimentan los cables que cuelgan a su alrededor. ¡Engánchalos y jala con fuerza!'], ['T', '¡Se cayó el escudo! ¡Ahora sí, dale con todo!']] },
    { k: 'robots', t: '¡Protege a los vecinos!', en: [-14, 14], n: 4, xp: 80, d: [
      ['D', 'No… no la controlo. La Gran Cuerda ya no me obedece.'], ['T', '¡Está soltando robots por todos lados! ¡Protege a la gente!'], ['H', '¿Cómo se detiene?'], ['D', 'El corazón. Hay que soltarle la cuerda del corazón. Le abro el escudo desde aquí. ¡Rápido!']] },
    { k: 'coloso', t: '¡Suelta los últimos cables!', en: [0, 7], cables: 6, hp: 20, xp: 170, d: [
      ['D', 'Seis cables. Los conté yo mismo. Jálelos y el corazón queda libre.'], ['J', 'Es el último esfuerzo. No falles ahora.'], ['T', '¡Faltan diez segundos para las doce! Bueno, once. ¡Mi reloj va mal!']] },
    { k: 'charla', t: 'Celebra en la plaza', fiesta: true, xp: 40, d: [
      ['J', 'Las doce en punto. Y no pasó nada. Se acabó.'], ['D', 'Lo siento. Yo solo quería que alguien se acordara de mí.'], ['J', 'Debí buscarte hace quince años. Lo siento.'], ['H', 'A la plaza le falta un reloj.'], ['D', 'Un reloj… Eso lo puedo arreglar.'], ['J', '¡Isla Copal, que empiece el carnaval!']] },
    { k: 'charla', t: 'Escucha la señal', fiesta: true, xp: 30, d: [
      ['T', 'Oye, héroe. Mi detector suena otra vez. Pero ya tenemos todas las teclas.'], ['T', 'La señal viene del volcán. Y no hace bip. Hace… fuuush.'], ['X', 'Isla Copal. Si alguien me escucha: el viento cambió. Y no viene solo.'], ['H', 'Esto no ha terminado.'], ['J', 'Aquí termina la transmisión de hoy. Mañana, a la misma hora, en Radio Copal.']] },
  ] },
];
let n = 0; export const PASOS = HISTORIA.flatMap((c, i) => c.pasos.map((p, j) => ({ ...p, c: i, ini: j === 0, i: n++ })));
