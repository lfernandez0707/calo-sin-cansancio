/* preguntas y fotos */
const TG=[
 {
"img": "tgx1.jpg",
"a": 1958,
"lat": 52.3673,
"lon": 4.8936,
"q": "Muntplein, Ámsterdam (Países Bajos)",
"c": "Ben van Meerendonk / AHF, IISG · CC BY-SA 2.0",
"clues": "Escarabajos VW y Vespas, ciclistas, matrículas holandesas (NK-58-13, SK-76-80), tranvía y rótulo «General Banden»."
},
 {
"img": "tgx2.jpg",
"a": 1966,
"lat": 34.5155,
"lon": 69.18,
"q": "Avenida Maiwand, Kabul (Afganistán)",
"c": "Wilford Peloquin · CC BY 2.0",
"clues": "Hombres con turbante y túnica, carretas de mano, Escarabajo VW azul, edificios de los años 60 y montañas al fondo."
},
 {
"img": "tgx3.jpg",
"a": 1969,
"lat": -18.1416,
"lon": 178.4419,
"q": "Centro de Suva (Fiyi)",
"c": "Sherwin Carlquist (vía DPLA) · CC BY 4.0",
"clues": "Policía de tráfico con falda sulu dentada sobre una garita con sombrilla, Escarabajo VW, bicicletas y edificio colonial."
},
 {
"img": "tgx4.jpg",
"a": 1975,
"lat": -22.9711,
"lon": -43.1822,
"q": "Avenida Atlântica, Copacabana, Río de Janeiro (Brasil)",
"c": "Urbain J. Kinet (Flickr) · sin restricciones conocidas",
"clues": "Taxis amarillos, coches de los 70, rótulo de Petrobras, rascacielos frente a la playa y aceras de mosaico."
},
 {
"img": "tgx5.jpg",
"a": 1986,
"lat": 39.899,
"lon": 116.3925,
"q": "Calle Qianmen Xiheyan, Pekín (China)",
"c": "Reinhold Möller · CC BY-SA 4.0",
"clues": "Mares de bicicletas, todoterrenos militares verdes, banderines rojos, ropa sencilla de los 80 y pocos coches."
},
 {
"img": "tgx6.jpg",
"a": 1990,
"lat": 44.4397,
"lon": 26.0966,
"q": "Plaza de la Revolución, Bucarest (Rumanía)",
"c": "Lklundin · CC BY-SA 4.0",
"clues": "Edificios quemados y con impactos de bala tras la revolución, grúa de reconstrucción y vestidos estampados de época."
},
 {
"img": "tgx7.jpg",
"a": 2007,
"lat": -1.2726,
"lon": 36.851,
"q": "Mercado de Garissa, Eastleigh, Nairobi (Kenia)",
"c": "Dan Kori / korispective.de · CC BY-SA 2.0",
"clues": "Calle sin asfaltar con charcos, puestos de ropa, mujeres con velo, rótulos en inglés («AMCO Shopping Mall») y centros comerciales."
},
 {
"img": "tgx8.jpg",
"a": 2012,
"lat": 16.779,
"lon": 96.156,
"q": "Centro de Yangón (Birmania)",
"c": "Go-Myanmar · CC BY-SA 3.0",
"clues": "Autobús japonés Hino reciclado con letrero en escritura birmana, gente con longyi, sombrillas de mercado y una estupa dorada al fondo."
}
];
const BANK={
cerca:[
 {q:'¿Cuántos huesos tiene el cuerpo de una persona adulta?',a:206},
 {q:'¿Cuántas teclas tiene un piano?',a:88},
 {q:'¿Cuántos corazones tiene un pulpo?',a:3},
 {q:'¿Cuántos países hay en la ONU?',a:193},
 {q:'¿A cuántos kilómetros está la Luna de la Tierra?',a:384400,n:'Distancia media, aproximada'},
 {q:'¿Cuántos metros mide la Torre Eiffel (con antenas)?',a:330,n:'Aproximado'},
 {q:'¿Cuántas casillas tiene un tablero de ajedrez?',a:64},
 {q:'¿Cuántos metros mide el Teide?',a:3715},
 {q:'¿Cuántos kilómetros hay de Madrid a Barcelona por carretera?',a:620,n:'Aproximado'},
 {q:'¿Cuántos millones de personas viven en España?',a:49,n:'Aproximado'},
 {q:'¿Cuántas medallas de oro olímpicas ganó Michael Phelps?',a:23},
 {q:'¿Cuántos ojos tiene una abeja?',a:5},
 {q:'¿Cuántos kilos pesa como mínimo un toro en una plaza de primera?',a:460},
 {q:'¿Cuántas veces late el corazón en un día?',a:100000,n:'Aproximado'},
 {q:'¿Cuántos escalones hay hasta lo alto de la Torre Eiffel?',a:1665},
 {q:'¿Cuántos litros de sangre tiene una persona adulta?',a:5,n:'Aproximado'},
 {q:'¿Cuántos huevos pone una gallina al año?',a:300,n:'Aproximado, gallina ponedora'},
 {q:'¿Cuántos meses dura el embarazo de una elefanta?',a:22,n:'Aproximado'},
 {q:'¿Cuántos jugadores hay en el campo en un partido de fútbol, sumando los dos equipos?',a:22},
 {q:'¿Cuántas cartas tiene una baraja española (sin comodines)?',a:40,n:'La de 40 cartas'},
 {q:'¿A cuántos grados hierve el agua al nivel del mar?',a:100}
],
amigo:[
 '¿Qué pediría @ de última cena?',
 '¿Qué canción pondría @ a todo volumen en el coche?',
 '¿Qué superpoder elegiría @?',
 'Si a @ le toca la lotería, ¿qué es lo primero que se compra?',
 '¿Qué película ha visto @ más veces?',
 '¿A qué país se iría @ mañana mismo?',
 '¿Qué es lo que más saca de quicio a @?',
 '¿Qué quería ser @ de mayor cuando iba al colegio?',
 '¿Qué comida no soporta @?',
 '¿Con qué famoso o famosa se iría @ de cañas?',
 '¿Cuál es la manía más rara de @?',
 '¿Qué plato le sale mejor a @?',
 'Si @ fuera un animal, ¿cuál diría que es?',
 '¿Qué haría @ un día entero sin móvil?',
 '¿Cuál es la excusa favorita de @ para llegar tarde?',
 '¿Qué se llevaría @ a una isla desierta?'
],
reto:['marcas de coche','frutas','ríos de España','cosas que hay en una nevera','películas de Disney','futbolistas españoles','países de Europa','cantantes españoles','animales de granja','cosas para llevar a la playa','provincias españolas','colores','programas de la tele','postres','herramientas','cosas que son rojas','deportes con pelota','instrumentos musicales','marcas de moto','personajes de dibujos animados','cosas que se hacen en Navidad','verduras','nombres que empiecen por M','superhéroes','comidas típicas españolas','cosas que hacen ruido','cosas que se encuentran en un baño','grupos o cantantes de rock']
};
const CATS=[
 '¿Quién duraría menos de un día en una isla desierta?',
 '¿Quién sería el primero en caer en una película de zombis?',
 '¿Quién tiene más pinta de llevar una doble vida secreta?',
 '¿Quién saldría en las noticias por algo absurdo?',
 '¿Quién sería el peor espía del mundo?',
 '¿Quién se perdería incluso con el GPS puesto?',
 '¿Quién habla con los animales como si le entendieran?',
 '¿Quién se haría millonario con un invento ridículo?',
 '¿Quién se comería un yogur caducado sin enterarse?',
 '¿Quién canta a grito pelado en el coche?',
 '¿Quién montaría un drama por el último trozo de tortilla?',
 '¿Quién se apuntaría a un reality sin pensárselo?',
 '¿Quién tiene el móvil lleno de fotos inútiles?',
 '¿Quién sería abducido por extraterrestres… y lo devolverían al día siguiente?',
 '¿Quién se dormiría en mitad de su propia fiesta?'
];
const PALABRAS=['playa','biblioteca','tortilla de patatas','aeropuerto','dentista','boda','gimnasio','cine','paella','hospital','fútbol','supermercado','camping','karaoke','peluquería','piscina','metro','Navidad','moto','zoo','pizza','ascensor','circo','barbacoa','museo','avión','concierto','mudanza','restaurante','colegio','sauna','castillo','panadería','barco','festival de música'];
