// Historia de Liga Copal. Para alargarla, agrega capítulos al final y vuelve a hacer las voces.
// Cada paso: k = tipo, t = objetivo en pantalla, d = diálogos [quién, texto], xp, y dónde pasa ([x, z] en la isla).
export const QUIEN = {
  J: { nombre: 'Doña Jacinta', color: '#ffd23f' }, T: { nombre: 'Tico', color: '#ff9ad5' }, D: { nombre: 'Don Tuercas', color: '#ff7a6b' }, H: { nombre: 'Tú', color: '#9ff0dc' }, R: { nombre: 'Robot', color: '#c9bfff' }, X: { nombre: '¿?', color: '#e8f1ff' },
};
export const HISTORIA = [
  { cap: 'El primer hilo', pasos: [
    { k: 'charla', t: 'Escucha la radio', xp: 10, d: [
      ['J', '¡Buenos días, isla Copal! Aquí Doña Jacinta, desde su radio de siempre. Hoy es el Carnaval de la Marimba.'],
      ['J', 'Y tú, sí, tú, el del traje nuevo. Te estoy viendo desde mi ventana. ¿Vas a cuidar la isla o nomás viniste a estrenar capa?'],
      ['H', 'Las dos cosas, Doña Jacinta. Aunque todavía me enredo con mis propios hilos.'],
      ['J', 'Todos nos enredamos al principio, corazón. Ponte el audífono. Yo te guío.'] ] },
    { k: 'ir', t: 'Ve al punto rosa de tu mapa', en: [14, 42], xp: 20, d: [
      ['J', 'Empieza por moverte. Empuja el suelo con las manos. Abre tu mapa y busca el punto rosa.'],
      ['J', 'Los vecinos te están mirando. Salúdalos, que no muerden.'] ] },
    { k: 'ir', t: 'Sube al techo del punto rosa del mapa', techo: [56, 28, 12, 26], xp: 30, d: [
      ['J', 'Ahora hacia arriba. Apunta a un edificio, dispara tu poder y jala hacia atrás con ganas.'],
      ['H', '¿Y si me caigo?'], ['J', 'Pues te levantas. Así aprendió a volar mi loro, y mira que era necio.'] ] },
    { k: 'aros', t: 'Cruza los aros entre los edificios', aros: [[70, 20, 14], [70, 15, -14], [56, 17, -42], [28, 15, -42], [0, 18, -42]], xp: 40, d: [
      ['J', '¡Eso! Mis nietos colgaron aros para el carnaval. Crúzalos en orden y agarra vuelo.'],
      ['H', '¡Esto se siente increíble!'], ['J', 'Presume menos y suelta el hilo cuando vayas para arriba. Ahí está el truco.'] ] },
  ] },
  { cap: 'El robo de la marimba', pasos: [
    { k: 'ir', t: 'Regresa a la plaza', en: [0, 7], xp: 20, d: [
      ['J', 'Ya calentaste. Ven a la plaza, que van a probar la gran marimba. Tiene cien años y nunca ha desafinado.'],
      ['J', 'Espera. ¿Oyes eso? Algo hace tic, tac, tic, tac… y viene por la avenida.'] ] },
    { k: 'robots', t: '¡Defiende la plaza!', en: [0, 7], n: 4, xp: 50, d: [
      ['R', 'Ruido detectado. Iniciando silencio.'], ['J', '¡Son robots de cuerda! ¡Quítalos de mi plaza, por favor!'], ['H', '¡Oigan, relojes con patas! ¡Aquí estoy!'] ] },
    { k: 'robots', t: '¡Vienen más robots!', en: [14, 14], n: 5, xp: 60, d: [
      ['J', '¡Vienen más! Muévete, no te quedes parado como poste.'], ['R', 'Música prohibida. Orden de Don Tuercas.'], ['H', '¿Y quién es Don Tuercas?'] ] },
    { k: 'ladron', t: '¡Alcanza al robot que se lleva las teclas!', en: [42, 14], hp: 9, xp: 60, d: [
      ['J', '¡La marimba! ¡Ese robot se lleva las teclas! ¡Síguelo!'], ['H', '¡Regresa eso! ¡Ni siquiera sabes tocar!'], ['R', 'Corrección: sé tocar tres notas.'] ] },
    { k: 'charla', t: 'Escucha a Don Tuercas', xp: 10, d: [
      ['D', 'Buenas tardes, isla ruidosa. Soy Don Tuercas, el relojero.'], ['D', 'Quince años pidiendo silencio. Quince años de tambores bajo mi ventana. Hoy se acabó.'],
      ['D', 'Repartí las teclas de su marimba por toda la isla. A las doce, ni un pájaro va a cantar.'], ['H', 'Eso lo vamos a ver.'], ['J', 'Ay, no. Sin marimba no hay carnaval. Y sin carnaval, esta isla no es Copal.'] ] },
  ] },
  { cap: 'Tico en las alturas', pasos: [
    { k: 'ir', t: 'Busca la señal de auxilio', en: [-42, -42], xp: 20, d: [
      ['T', '¿Hola? ¿Hola? ¡Probando! ¿Alguien me escucha? ¡Estoy atorado en un techo!'], ['J', '¡Es Tico! El ajolotito que arregla mis antenas. Ve por él, rápido.'], ['T', '¡Y tráiganme un pan, que no he desayunado!'] ] },
    { k: 'traer', t: 'Rescata a Tico y llévalo a la plaza', techo: [-84, -56, 14, 34], a: [0, 7], xp: 70, d: [
      ['T', '¡Aquí arriba! Estaba siguiendo a los robots y se llevaron mi escalera.'], ['H', 'Agárrate fuerte, Tico. Nos vamos a la plaza.'], ['T', '¿Vamos a volar? ¡Vamos a volar! ¡Mi mamá no se puede enterar!'],
      ['T', 'Oye, hice un aparato que detecta las teclas. Suena bip. Bueno, a veces suena pío.'] ] },
    { k: 'charla', t: 'Habla con Tico', xp: 10, d: [
      ['T', '¡Otra vez! ¡Otra vez! Bueno, primero salvamos la isla.'], ['T', 'Mira: hay cinco teclas perdidas. Mi detector las marca en tu mapa.'], ['J', 'Presiona la equis para abrir el mapa, corazón. No andes preguntando en las esquinas.'] ] },
  ] },
  { cap: 'Cinco teclas', pasos: [
    { k: 'teclas', t: 'Recupera las teclas de los techos', techos: [[-28, 56], [-84, 84], [-28, 112]], xp: 80, d: [
      ['T', 'Las primeras tres están en el Barrio Colibrí. ¡Bip, bip, pío!'], ['J', 'En ese barrio aprendí a bailar. Cada casa tiene un color porque nadie se puso de acuerdo.'],
      ['H', '¡Tengo una! Pesa más de lo que parece.'], ['T', 'Es madera de hormiguillo. Por eso suena tan bonito. Don Tuercas no sabe lo que se roba.'] ] },
    { k: 'robots', t: 'Quita a los guardias de la cuarta tecla', en: [42, 98], n: 6, xp: 70, d: [
      ['T', 'La cuarta tecla está vigilada. Cuento seis robots. O siete. Uno se está escondiendo detrás de un poste.'], ['R', 'Este poste me favorece.'], ['H', 'Los estoy viendo. Voy a entrar por arriba.'] ] },
    { k: 'teclas', t: 'Toma las dos teclas que faltan', techos: [[56, 112], [112, 84]], xp: 60, d: [
      ['T', '¡Ya casi! Dos teclas más y la marimba vuelve a cantar.'], ['D', 'Vaya, vaya. Un héroe puntual. Lástima que mi plan también lo es.'] ] },
  ] },
  { cap: 'Apagón', pasos: [
    { k: 'antenas', t: 'Apaga las antenas de silencio', techos: [[112, 28], [140, -28], [112, -84], [56, -84]], xp: 80, d: [
      ['D', 'Encendí mis antenas de silencio. Despídanse de su radio.'], ['J', '¿Me oyes? Se corta… no dejes que… la isla…'], ['T', '¡Doña Jacinta! ¡Se cayó la señal! Son cuatro antenas en Las Torres. ¡Apágalas!'],
      ['H', 'Aguante, Doña Jacinta. Ya voy.'], ['T', 'Cada antena que apagas, se oye un poquito mejor. ¡Sigue así!'] ] },
    { k: 'fuego', t: 'Apaga el fuego de las antenas', techos: [[84, -56], [28, -84], [56, -112]], xp: 70, d: [
      ['T', '¡Las antenas sacaron chispas! ¡Hay fuego en los techos!'], ['J', '¡Ya te oigo! Los vecinos están bajando. Tú apaga esas llamas con tu ataque.'], ['H', 'Nadie se queda atrás. Avisen que se alejen de las ventanas.'] ] },
    { k: 'charla', t: 'Escucha a Doña Jacinta', xp: 10, d: [
      ['J', 'Todos están bien. Hasta el gato de la panadera, que es un dramático.'], ['J', 'Escucha. Yo conocí a Don Tuercas. Él arreglaba el reloj de la plaza, cuando la plaza tenía reloj.'],
      ['H', '¿Y qué pasó?'], ['J', 'Que un día el reloj se descompuso en pleno carnaval, y todos se rieron. Él se fue y nadie lo buscó. Nadie. Ni yo.'] ] },
  ] },
  { cap: 'La fuga del camión', pasos: [
    { k: 'ladron', t: 'Detén al robot de carga', en: [98, -98], hp: 16, xp: 90, d: [
      ['T', '¡Alerta! Un robot de carga va por la avenida. Lleva un engrane del tamaño de una casa. Bueno, de una casa chiquita.'], ['H', '¿Para qué quiere un engrane así?'], ['T', 'Para algo enorme. Y lo enorme casi nunca es buena noticia.'],
      ['R', 'Límite de velocidad respetado. Más o menos.'], ['J', '¡Súbete a un carro si hace falta! Los choferes ya saben que eres de los buenos.'] ] },
    { k: 'robots', t: 'Gana a la escolta', en: [126, -126], n: 7, xp: 80, d: [
      ['D', '¡Mi engrane! ¿Sabe usted cuánto tardé en pulirlo?'], ['D', 'Escolta, enséñenle modales a esa persona de la capa.'], ['H', 'Mis modales son excelentes. ¡Con permiso!'] ] },
    { k: 'charla', t: 'Revisa el engrane', xp: 10, d: [
      ['T', 'Tiene una inscripción. Dice: La Gran Cuerda. ¡Está armando un gigante de reloj!'], ['T', 'Y la señal viene de su taller, en la Fábrica Vieja. Ahí en el mapa.'], ['H', 'Entonces voy a hacerle una visita.'] ] },
  ] },
  { cap: 'El taller', pasos: [
    { k: 'ir', t: 'Entra a la zona de la Fábrica Vieja', en: [182, -154], xp: 30, d: [
      ['J', 'Ten cuidado. Don Tuercas es terco, pero no es malo. Es de esos tristes que hacen ruido para que no se note.'], ['H', 'Un triste que odia el ruido, haciendo ruido.'], ['J', 'Así somos todos un ratito, corazón.'] ] },
    { k: 'antenas', t: 'Abre los tres cerrojos de los techos', techos: [[196, -168], [224, -140], [196, -112]], xp: 60, d: [
      ['T', 'El taller está cerrado con tres cerrojos. ¿Quién pone cerrojos en los techos?'], ['D', 'Alguien que ya conocía a los héroes voladores, niño.'] ] },
    { k: 'jefe', t: '¡Vence la máquina de Don Tuercas!', en: [210, -154], hp: 34, xp: 160, d: [
      ['D', '¡Suficiente! Si quiere algo bien hecho, lo hace uno mismo.'], ['T', '¡Está adentro de esa máquina! ¡Quítale la corona de engranes!'], ['D', 'Este taller era tranquilo. ¡Tranquilo! ¡Hasta que llegó usted!'],
      ['H', 'Podemos hablar, Don Tuercas. Todavía hay tiempo.'], ['D', 'El tiempo es lo único que tengo. Y ya casi son las doce.'] ] },
    { k: 'charla', t: 'Escucha a Don Tuercas', xp: 10, d: [
      ['D', 'Me ganó aquí. Pero la Gran Cuerda ya camina sola hacia la plaza.'], ['D', 'Cuando dé las doce, su campanada va a romper todos los instrumentos de la isla.'], ['H', '¿Y después qué? ¿Se va a quedar solo, oyendo el tic tac?'], ['D', '…Es lo que hago siempre.'], ['J', '¡Está en la plaza! ¡Es inmensa! ¡Regresa ya!'] ] },
  ] },
  { cap: 'La Gran Cuerda', pasos: [
    { k: 'ir', t: '¡Corre a la plaza!', en: [14, 14], xp: 40, d: [
      ['T', '¡Mide como un edificio! ¡Y hace tic tac con todo el cuerpo!'], ['J', 'Los vecinos no se quieren ir. Dicen que si tú no te vas, ellos tampoco.'], ['H', 'Díganles que voy en camino. Y que guarden mi lugar en el baile.'] ] },
    { k: 'coloso', t: 'Engancha los cables y jala', en: [0, 7], cables: 4, hp: 30, xp: 120, d: [
      ['T', '¡Tiene un escudo! Lo alimentan los cables que cuelgan a su alrededor. ¡Engánchalos y jala con fuerza!'], ['J', '¡Jala como si fuera la piñata de tu cumpleaños!'], ['T', '¡Se cayó el escudo! ¡Ahora sí, dale con todo!'] ] },
    { k: 'robots', t: '¡Protege a los vecinos!', en: [-14, 14], n: 6, xp: 80, d: [
      ['D', 'No… no la controlo. La Gran Cuerda ya no me obedece.'], ['T', '¡Está soltando robots por todos lados! ¡Protege a la gente!'], ['H', 'Don Tuercas, usted la armó. ¡Dígame cómo se para!'], ['D', 'El corazón. Hay que soltarle la cuerda del corazón. Le abro el escudo desde aquí. ¡Rápido!'] ] },
    { k: 'coloso', t: '¡Suelta los últimos cables!', en: [0, 7], cables: 6, hp: 44, xp: 170, d: [
      ['D', 'Seis cables. Los conté yo mismo. Jálelos y el corazón queda libre.'], ['J', '¡Toda la isla está contigo! ¡Escúchalos!'], ['H', '¡Esto va por la marimba!'], ['T', '¡Faltan diez segundos para las doce! Bueno, once. ¡Mi reloj va mal!'], ['H', '¡Se acabó el tiempo, grandota!'] ] },
    { k: 'charla', t: 'Celebra en la plaza', fiesta: true, xp: 40, d: [
      ['J', 'Las doce en punto. ¿Oyen eso? Exacto. No pasó nada. ¡Bendito sea!'], ['D', 'Lo siento. Yo solo quería que alguien se acordara de mí.'], ['J', 'Yo debí buscarte hace quince años, viejo necio. Perdóname tú también.'],
      ['H', 'A esta plaza le falta un reloj. Y a la marimba le falta alguien que lleve el compás.'], ['D', '¿El compás? Yo… nunca he perdido un segundo en mi vida.'], ['T', '¡Don Tuercas en la banda! ¡Esto se va a poner buenísimo!'], ['J', '¡Isla Copal, que empiece el carnaval!'] ] },
    { k: 'charla', t: 'Escucha la señal', fiesta: true, xp: 30, d: [
      ['T', 'Oye, héroe. Mi detector suena otra vez. Pero ya tenemos todas las teclas.'], ['T', 'La señal viene del volcán. Y no hace bip. Hace… fuuush.'], ['X', 'Isla Copal. Si alguien me escucha: el viento cambió. Y no viene solo.'], ['H', 'Guárdenme un tamal. Creo que esto apenas empieza.'], ['J', 'Aquí termina el capítulo de hoy, corazones. Mañana, a la misma hora, en Radio Copal.'] ] },
  ] },
];
let n = 0; export const PASOS = HISTORIA.flatMap((c, i) => c.pasos.map((p, j) => ({ ...p, c: i, ini: j === 0, i: n++ })));
