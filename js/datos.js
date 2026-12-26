/* Edita aquí tours, precios y textos. Luego ejecuta: node generar.mjs
   El WhatsApp y los datos del negocio están en config.js. Los precios son de ejemplo. */
const PARADAS = [
  { img:"paracas", alt:0, nombre:"Paracas", titulo:"Del mar al nevado, en combi", texto:"Salimos de Lima en grupo y volvemos con amigos. La ruta empieza en la arena roja de Paracas.", id:"paracas" },
  { img:"lachay", alt:500, nombre:"Lachay", texto:"La garúa pinta de verde el desierto. Un sendero corto entre neblina, a un paso de Lima.", id:"lachay" },
  { img:"huancaya", alt:3550, nombre:"Huancaya", texto:"El río Cañete baja en escalones de agua turquesa entre los cerros de Yauyos.", id:"huancaya" },
  { img:"marcahuasi", alt:4000, nombre:"Marcahuasi", texto:"Una meseta de rocas con forma de rostros. Se sube caminando y se duerme en carpa.", id:"marcahuasi" },
  { img:"huaguruncho", alt:5364, nombre:"Huaguruncho", texto:"El techo de la ruta: laguna, hielo y tres horas de trekking frente al nevado.", id:"huaguruncho" }
];

/* n: nombre, d: días, c: categorías, p: precio en soles, i: foto (opcional) */
const TOURS = [
  {id:"huaguruncho",n:"Nevado Huaguruncho",d:1,c:["Trekking","Vivencial"],p:170,i:"huaguruncho"},
  {id:"paracas",n:"Paracas e Ica",d:1,c:["Vivencial"],p:160,i:"paracas"},
  {id:"huancaya",n:"Huancaya",d:1,c:["Vivencial"],p:150,i:"huancaya"},
  {id:"marcahuasi",n:"Marcahuasi camping",d:2,c:["Trekking","Vivencial"],p:170,i:"marcahuasi"},
  {id:"rupac",n:"Rúpac, ciudad de fuego",d:2,c:["Trekking","Vivencial"],p:170,i:"rupac"},
  {id:"lachay",n:"Lomas de Lachay",d:1,c:["Trekking","Vivencial"],p:70,i:"lachay"},
  {id:"lunahuana",n:"Lunahuaná y Cerro Azul",d:1,c:["Vivencial","City tour"],p:80,i:"lunahuana"},
  {id:"marcapomacocha",n:"Marcapomacocha",d:1,c:["Vivencial","City tour"],p:130,i:"marcapomacocha"},
  {id:"shucto",n:"Cañón de Shucto y laguna de Paca",d:1,c:["Trekking","Vivencial"],p:140,i:"paca"},
  {id:"huaraz",n:"Huaraz, Fiestas Patrias",d:3,c:["Vivencial","City tour","Festival"],p:390,i:"huaraz"},
  {id:"tingo",n:"Tingo María, Fiestas Patrias",d:3,c:["City tour","Festival"],p:360,i:"tingo"},
  {id:"pozuzo",n:"Pozuzo y Oxapampa, Fiestas Patrias",d:3,c:["Vivencial","Festival"],p:360,i:"pozuzo"},
  {id:"cajamarca4",n:"Carnaval de Cajamarca",d:4,c:["Vivencial","Festival"],p:440,i:"cumbemayo"},
  {id:"cajamarca3",n:"Carnaval de Cajamarca",d:3,c:["Vivencial","Festival"],p:390,i:"cumbemayo"},
  {id:"cajamarca2",n:"Carnaval de Cajamarca",d:2,c:["City tour","Festival"],p:330,i:"cumbemayo"},
  {id:"piquecocha",n:"Huancaya y Piquecocha",d:2,c:["Vivencial","City tour"],p:250,i:"huancaya"},
  {id:"ayacucho",n:"Ayacucho, Semana Santa",d:4,c:["Vivencial","City tour","Festival"],p:370,i:"ayacucho",ref:"Pampa de la Quinua"},
  {id:"raura",n:"Nevado Raura",d:1,c:["Trekking"],p:140,i:"raura",ref:"laguna Chalhuasarinan"},
  {id:"citylima",n:"City tour Lima, salidas diarias",d:1,c:["City tour"],p:110,i:"citylima"},
  {id:"circuito",n:"Circuito Mágico del Agua, salidas diarias",d:1,c:["City tour"],p:100,i:"circuito"},
  {id:"canta",n:"Canta cordillera",d:1,c:["Vivencial","City tour"],p:90,i:"canta"},
  {id:"chancay",n:"Chancay y Huaral",d:1,c:["Vivencial"],p:90,i:"chancay"},
  {id:"churin",n:"Baños termales de Churín",d:1,c:["Vivencial","City tour"],p:90,i:"churin",ref:"baños termales de Lares, Cusco"},
  {id:"otao",n:"San Mateo de Otao extremo",d:1,c:["Trekking"],p:90,i:"otao",ref:"campo en Huarochirí"},
  {id:"antioquia",n:"Antioquía",d:1,c:["Vivencial","City tour"],p:70,i:"antioquia"}
];

const MESES = [
  ["Enero","Lluvias en la sierra, sol en la costa.","Paracas e Ica","paracas"],
  ["Febrero","Cajamarca se llena de color. El carnaval cae en febrero o marzo.","Carnaval de Cajamarca","cumbemayo"],
  ["Marzo","Todavía llueve arriba. Buen mes para el valle y el río.","Lunahuaná y Cerro Azul","lunahuana"],
  ["Abril","Bajan las lluvias y los cerros quedan verdes.","Rúpac, ciudad de fuego","rupac"],
  ["Mayo","Empieza la temporada seca: cielos limpios y noches frías.","Marcahuasi camping","marcahuasi"],
  ["Junio","Días despejados en la altura. Lleva buen abrigo.","Nevado Huaguruncho","huaguruncho"],
  ["Julio","Fiestas Patrias: salidas largas a la sierra y la selva.","Huaraz, Fiestas Patrias","huaraz"],
  ["Agosto","La garúa enciende las lomas de la costa.","Lomas de Lachay","lachay"],
  ["Setiembre","Las lomas siguen verdes y en la sierra aún no llueve.","Huancaya","huancaya"],
  ["Octubre","Últimas semanas secas antes de las lluvias.","Marcapomacocha","marcapomacocha"],
  ["Noviembre","Clima templado en los valles de Junín.","Cañón de Shucto y laguna de Paca","paca"],
  ["Diciembre","Arranca el verano en la costa, ideal para fin de año.","Paracas e Ica","paracas"]
];

/* Testimonios de la portada. n: nombre, id: tour, t: texto.
   ejemplo:true marca los inventados para la muestra. En la web de una agencia se cambian por opiniones reales, con permiso de cada viajero. */
const TESTIMONIOS = [
  {n:"Lucía", id:"huancaya", t:"Fui sola y volví con un grupo de amigos. El agua turquesa se ve mejor que en las fotos.", ejemplo:true},
  {n:"Marco", id:"marcahuasi", t:"Dormir en carpa sobre la meseta valió cada paso de la subida. El guía esperó a todos, sin apuros.", ejemplo:true},
  {n:"Rosa", id:"lachay", t:"Llevé a mis papás y caminaron tranquilos. Salimos temprano y a la hora de cenar ya estábamos en casa.", ejemplo:true},
  {n:"Diego", id:"huaguruncho", t:"La caminata exige, pero llegar a la laguna frente al nevado es otra cosa. Lleven abrigo de verdad.", ejemplo:true},
  {n:"Carla", id:"paracas", t:"Islas en la mañana y dunas al atardecer. No tuvimos que coordinar nada, solo subirnos a la combi.", ejemplo:true},
  {n:"Andrés", id:"rupac", t:"Ver el amanecer desde las ruinas me quitó el cansancio. Ya estamos buscando fecha para el siguiente.", ejemplo:true}
];
