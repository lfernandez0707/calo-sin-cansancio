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
"clues": "Edificios dañados tras la revolución, grúa de reconstrucción y vestidos estampados de época."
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
/* Bancos escritos a mano. Listas separadas por «|».
   «cerca»: pregunta | cifra | nota opcional, una por línea. */
const BANK=(()=>{
 const L=s=>s.trim().split(/\s*\|\s*/),F=s=>s.trim().split('\n').map(x=>x.trim()).filter(Boolean);
 const A='Aproximado';
 const BANK={
cerca:F(`
¿Cuántos huesos tiene el cuerpo de una persona adulta?|206
¿Cuántas teclas tiene un piano?|88
¿Cuántas teclas negras tiene un piano?|36
¿Cuántos corazones tiene un pulpo?|3
¿A cuántos kilómetros está la Luna de la Tierra?|384400|Distancia media, aproximada
¿Cuántas casillas tiene un tablero de ajedrez?|64
¿Cuántas piezas hay en total al empezar una partida de ajedrez?|32
¿Cuántos metros mide el Teide?|3715
¿Cuántos kilómetros hay de Madrid a Barcelona por carretera?|620|~
¿Cuántas medallas de oro olímpicas ganó Michael Phelps?|23
¿Cuántos ojos tiene una abeja?|5
¿Cuántos ojos tienen casi todas las arañas?|8
¿Cuántas veces late el corazón en un día?|100000|~
¿Cuántos escalones hay hasta lo alto de la Torre Eiffel?|1665
¿Cuántos litros de sangre tiene una persona adulta?|5|~
¿Cuántos huevos pone al año una gallina ponedora?|300|~
¿Cuántos meses dura el embarazo de una elefanta?|22|~
¿Cuántos días dura el embarazo de una gata?|63|~
¿Cuántos días tarda en salir un pollito del huevo?|21
¿Cuántos jugadores hay en el campo en un partido de fútbol, sumando los dos equipos?|22
¿Cuántas cartas tiene una baraja española sin ochos, nueves ni comodines?|40
¿Cuántas fichas tiene un dominó?|28
¿Cuántos puntos suman todas las caras de un dado?|21
¿Cuántas bolas tiene un bingo español?|90
¿Cuántas fichas tiene cada color en el parchís?|4
¿Cuántas casillas tiene el juego de la oca?|63
¿Cuántas piezas de colores (casillas) se ven en un cubo de Rubik clásico?|54
¿Cuántos metros mide un maratón?|42195
¿Cuántos centímetros de diámetro tiene un aro de baloncesto?|45|~
¿A cuántos centímetros del suelo está el aro de baloncesto?|305
¿Cuántos metros de ancho tiene una portería de fútbol?|7.32
¿Cuántos gramos pesa como máximo un balón de fútbol reglamentario?|450
¿Cuántos metros de largo tiene una pista de tenis?|23.77
¿Cuántos metros de largo tiene una piscina olímpica?|50
¿Cuántos Roland Garros ganó Rafa Nadal?|14
¿Cuántos torneos de Grand Slam individuales ganó Rafa Nadal?|22
¿Cuántos goles marcó Messi en el año 2012, el de su récord?|91
¿Cuántos segundos tardó Usain Bolt en correr los 100 metros en su récord?|9.58
¿Cuántos centímetros saltó Javier Sotomayor en su récord de salto de altura?|245
¿Cuántos kilómetros por hora puede alcanzar un guepardo?|105|~
¿Cuántos kilos pesa un elefante africano macho adulto?|6000|~
¿Cuántas toneladas puede pesar una ballena azul?|150|~
¿Cuántos centímetros mide de media una jirafa adulta macho?|550|~
¿Cuántas horas al día duerme un koala?|20|~
¿Cuántas horas al día duerme de media un gato?|14|~
¿Cuántos años puede vivir un loro grande en cautividad?|60|~
¿Cuántos dientes tiene una persona adulta, con las muelas del juicio?|32
¿Cuántos dientes de leche tiene un niño?|20
¿Cuántos dientes tiene un perro adulto?|42
¿Cuántos músculos tiene el cuerpo humano?|650|~
¿Cuántos metros mide el intestino delgado de un adulto?|6|~
¿Cuántas costillas tiene una persona?|24
¿Cuántas veces parpadea una persona en un minuto?|15|~
¿Cuántas provincias tiene España?|50
¿Cuántos países tiene África?|54
¿Cuántos estados tiene Estados Unidos?|50
¿Cuántas estrellas tiene la bandera de la Unión Europea?|12
¿Cuántas franjas tiene la bandera de Estados Unidos?|13
¿Cuántos municipios tiene la provincia de Burgos, la que más tiene de España?|371
¿Cuántos artículos tiene la Constitución española?|169
¿Cuántas islas habitadas tiene Canarias, contando La Graciosa?|8
¿Cuántos kilómetros de costa tiene España?|7900|~ según el Instituto Geográfico Nacional
¿Cuántos kilómetros tiene el Camino de Santiago francés, desde Roncesvalles?|760|~
¿Cuántos arcos tiene el acueducto de Segovia?|167
¿Cuántos kilómetros por hora alcanza un AVE en servicio normal?|300
¿Cuántos minutos tarda la luz del Sol en llegar a la Tierra?|8.3|~
¿Cuántas lunas tiene Marte?|2
¿Cuántos días tarda Mercurio en dar una vuelta al Sol?|88
¿Cuántos grados bajo cero se registraron en la Antártida, en el récord oficial de frío?|89|89,2 °C bajo cero, en la base Vostok
¿Cuántos grados marcó el récord oficial de calor en España, en La Rambla (Córdoba)?|47.6
¿Cuántos kilómetros mide la vuelta a la Tierra por el ecuador?|40075
¿Cuántos kilómetros por segundo recorre la luz?|299792|En el vacío
¿Cuántos metros de profundidad tiene la fosa de las Marianas?|10935|~
¿Cuántas personas han pisado la Luna?|12
¿Cuántos años duró la guerra de los Cien Años?|116
¿Cuántos años tenía Tutankamón cuando murió?|18|~
¿Cuántas personas iban a bordo del Titanic?|2200|~
¿Cuántos Óscar ganó la película «Titanic»?|11
¿Cuántos minutos dura la película «Titanic»?|194|~
¿Cuántos minutos dura «Lo que el viento se llevó»?|238|Con la obertura y el intermedio, aproximado
¿Cuántos episodios tiene «Friends»?|236
¿Cuántos libros tiene la saga original de Harry Potter?|7
¿Cuántos Pokémon había en la primera generación, contando a Mew?|151
¿Cuántos centímetros mide un Pikachu, según la Pokédex?|40
¿Cuántos capítulos tiene «Don Quijote de la Mancha», sumando las dos partes?|126
¿Cuántas letras tiene el abecedario español?|27
¿Cuántas sinfonías completó Beethoven?|9
¿Cuántos centímetros de alto mide La Gioconda?|77
¿Cuántos metros de ancho mide el Guernica?|7.77
¿Cuántas pesetas eran un euro?|166.386
¿Cuántas pesetas había que juntar para tener un duro?|5
¿Cuántos gramos de azúcar lleva una lata de cola normal?|35
¿Cuántos litros de leche hacen falta para un kilo de queso curado?|10|~
¿Cuántas uvas se comen en Nochevieja?|12
¿Cuántos litros gasta una ducha de diez minutos?|100|~, depende del grifo
¿Cuántos kilos pesa un piano de cola grande?|500|~
¿Cuántos kilos lleva encima el típico butanero con una bombona llena de las naranjas?|26|12,5 de gas más el envase, aproximado
¿Cuántas horas tarda un vuelo directo de Madrid a Nueva York?|8|~
¿Cuántas horas dura un vuelo directo de Madrid a Tokio?|14|~
¿Cuántos centímetros mide de ancho una vía de tren española tradicional?|166.8
¿Cuántos centímetros mide el lado largo de un folio A4?|29.7
¿Cuántos pasos da una persona en un kilómetro?|1300|~
¿Cuántos caracteres como máximo tenía un tuit al principio?|140
¿Cuántos caracteres tiene un SMS clásico?|160
¿Cuántas teclas de función (F1, F2 y demás) tiene un teclado normal?|12
¿Cuántos centímetros crece el pelo en un año?|15|~
¿Cuántos kilómetros puede volar una golondrina al migrar a África?|10000|~
¿Cuántos años tiene la Tierra, en millones?|4540|~
¿Hace cuántos millones de años se extinguieron los dinosaurios?|66|~
¿Cuántas patas tiene un cangrejo, contando las pinzas?|10
¿Cuántos brazos tiene una estrella de mar común?|5
¿Cuántos estómagos o cavidades tiene el estómago de una vaca?|4
¿Cuántos litros de leche da una vaca lechera al día?|28|~
¿Cuántos centímetros mide Pau Gasol?|213|~
¿Cuántos centímetros mide Leo Messi?|170
¿Cuántos centímetros mide Cristiano Ronaldo?|187
¿Cuántos centímetros mide Rafa Nadal?|185
¿Cuántos centímetros mide LeBron James?|206
¿Cuántos centímetros mide Tom Cruise?|170|~
¿Cuántos centímetros mide Danny DeVito?|147|~
¿Cuántos centímetros medía el hombre más alto registrado, Robert Wadlow?|272
¿Cuántos años vivió Jeanne Calment, la persona más longeva documentada?|122
¿Cuántas veces ha ganado España Eurovisión?|2
¿Cuántos Tours de Francia ganó Miguel Induráin?|5
¿Cuántos mundiales de fútbol masculino tiene Brasil?|5
¿Cuántos Mundiales de motociclismo ganó Ángel Nieto?|13|Él decía «12+1»
¿Cuántas medallas ganó España en Barcelona 92?|22
¿Cuántas cuerdas tiene un violín?|4
¿Cuántas cuerdas tiene un arpa de concierto?|47
¿Cuántos metros tiene el recorrido del encierro de San Fermín?|875|~
¿Cuántos kilos de tomates se tiran en la Tomatina de Buñol?|130000|~
¿Cuántas horas tarda en hacerse un huevo de avestruz cocido?|1.5|~
¿Cuántos huevos de gallina equivalen a uno de avestruz?|24|~
`).map(x=>{const[q,a,n]=x.split('|');return{q,a:+a,...(n?{n:n.replace('~',A)}:{})}}),
/* ---- ¿Cuánto me conoces? «@» es el nombre del protagonista: nada que dependa de su género ---- */
elige:[
 L('una pizza|un chuletón|un plato de sushi|una paella|una hamburguesa|unas croquetas|un cocido|un kebab|una tortilla de patatas|unos huevos rotos|una ensalada|un bocadillo de calamares|una fondue|unos tacos|una mariscada|un ramen|unas patatas bravas|una lasaña|un gazpacho|una fabada|un pulpo a la gallega|un bocata de jamón|unos macarrones con chorizo|unas lentejas de casa|un cachopo|unas gambas al ajillo'),
 L('un fin de semana en la playa|un fin de semana en la montaña|una noche en un museo|una noche de karaoke|un concierto en primera fila|un partido en el palco|un día de spa|un maratón de series|una ruta en moto|una cena de lujo|un día de compras|una barbacoa con todos|una tarde de siesta|un parque de atracciones|un curso de cocina|una escapada a Roma|un paseo en globo|un salto en paracaídas|una noche de acampada|un crucero|una mañana de rastro|una noche de juegos de mesa|una verbena de pueblo|un musical|una noche de chistes|un escape room|una casa rural con chimenea'),
 L('volar|ser invisible|leer la mente|viajar en el tiempo|no tener que dormir|hablar todos los idiomas|parar el tiempo|teletransportarse|no volver a poner la mesa|comer chuches sin que duela la tripa|hablar con los animales|no volver a madrugar|saber cuándo le mienten|respirar bajo el agua|cantar como los ángeles|ganar siempre al parchís|tener chófer de por vida|tener cocinero en casa|aprobar siempre sin estudiar|recordar todo lo que lee|no hacer cola jamás|encontrar siempre las llaves|que el móvil no se quede nunca sin batería|que la casa se limpie sola'),
 L('un mes sin móvil|un mes sin videojuegos|un mes sin internet|un mes sin dulces|un mes sin música|un mes sin ver a los amigos|un mes sin ascensor|un mes sin series|un mes duchándose con agua fría|un mes madrugando a las cinco|un mes comiendo solo arroz|un mes sin quejarse|un mes durmiendo en el sofá|un mes sin aire acondicionado en agosto|un mes hablando en rima|un mes vistiendo de naranja|un mes sin pan|un mes sin queso|un mes sin postre|un mes con el mismo tono de alarma sonando cada hora|un mes subiendo diez pisos a pie|un mes con «Aserejé» como única canción|un mes sin bolsillos|un mes sin mirarse al espejo'),
 L('Japón|Italia|México|Islandia|Egipto|Nueva York|Australia|Argentina|la India|Marruecos|Grecia|Tailandia|Cuba|Noruega|Perú|Kenia|París|Londres|las Maldivas|Escocia|Brasil|Turquía|Canadá|Portugal|Galicia|Cádiz|Menorca|Asturias|Laponia|Vietnam'),
 L('un perro|un gato|un loro|un caballo|una tortuga|un hurón|un acuario enorme|una cabra|un burro|una iguana|una gallina ponedora|un cerdito vietnamita|un búho|una llama|un conejo|un pato|un erizo|un camaleón'),
 L('hacer una fiesta de pijamas|quedarse en casa con manta y peli|cenar pronto y dormir diez horas|irse de tapas sin plan|ver un atardecer en silencio|bailar hasta que duelan los pies|cocinar para todo el mundo|que le traigan la cena a casa|jugar a las cartas hasta las tantas|pasear sin rumbo|cotillear dos horas en una terraza|hacer deporte y presumir de ello|dormir una siesta de pijama|madrugar para tener todo el día|improvisar un viaje|tenerlo todo planeado al minuto|leer en un parque|probar un restaurante raro|volver al restaurante de siempre|darse un baño larguísimo'),
 L('una bici que vuela|un coche eléctrico|una furgoneta para viajar|un cohete de juguete enorme|un sofá gigante|una tele de cien pulgadas|una despensa llena de chuches|una piscina|una terraza con vistas|un robot de cocina|una colección de zapatos|una guitarra firmada|una entrada vitalicia para conciertos|un huerto|un jacuzzi|una máquina recreativa|una máquina de palomitas|un barco pequeño|una biblioteca con escalera|un billar|una cama enorme|un proyector de cine|un horno de leña|un futbolín|una caravana'),
 L('perder las llaves|perder el móvil|perder el equipaje|quedarse sin papel en el baño|pisar un charco en calcetines|que se le caiga la tostada por el lado de la mantequilla|sentarse al lado de un bebé llorando en el avión|que le saquen a bailar delante de todos|mandar un mensaje a quien no era|que se le rompa el pantalón en público|olvidar el nombre de quien le saluda|que se le cuelen en la cola|que le cuenten el final de una serie|quedarse sin batería a las once de la mañana|un examen sorpresa|una mudanza en agosto|un audio de diez minutos|un mosquito en la habitación|un grupo de WhatsApp con cien personas|que le canten cumpleaños feliz en un restaurante|una cama sin hacer al llegar de viaje|una sopa fría|una ducha sin agua caliente'),
 L('con Rosalía|con Rafa Nadal|con Antonio Banderas|con Penélope Cruz|con Shakira|con Karlos Arguiñano|con Leo Messi|con Lamine Yamal|con Bob Esponja|con Jordi Hurtado|con Beyoncé|con Leonardo DiCaprio|con Fernando Alonso|con Harry Potter|con Sherlock Holmes|con Darth Vader|con Homer Simpson|con Cleopatra|con Einstein|con Mary Poppins|con Pikachu|con Freddie Mercury|con Chiquito de la Calzada|con Picasso|con Super Mario'),
 L('ser estrella del rock|tener un restaurante con tres estrellas|viajar al espacio|jugar en la selección|ganar un Óscar|resolver crímenes|ser guía de safaris|pilotar un Fórmula 1|tener una heladería en la playa|vivir de hacer vídeos|hacer fotos por todo el mundo|ser juez de un concurso de tartas|probar colchones para vivir|escribir una novela de éxito|ser DJ|curar animales|inventar algo que use todo el mundo|hacer trucos de magia en un teatro|dar clase en una escuela de pueblo|hacer reír a un teatro entero|trabajar de agente secreto|cuidar un faro|presentar un concurso de la tele|diseñar montañas rusas|tener una librería con café')],
fav:L('la comida favorita|la película favorita|la canción favorita|el restaurante favorito|la serie favorita|el color favorito|el olor favorito|el postre favorito|la bebida favorita|el mes del año favorito|el día de la semana favorito|la ciudad favorita|el juego de mesa favorito|el deporte favorito|la palabra favorita|el sabor de helado favorito|el animal favorito|el grupo o cantante favorito|el plan de domingo favorito|el superhéroe favorito|el programa de la tele favorito|la serie de dibujos favorita|el rincón de casa favorito|el videojuego favorito|la fruta favorita|la fiesta del año favorita|el refrán favorito|la tapa favorita|el libro favorito|el villano de cine favorito|el momento del día favorito|la prenda de ropa favorita').map(s=>`¿Cuál es ${s} de @?`),
si:L('se queda en un ascensor sin cobertura|ve una cucaracha en la cocina|le regalan un viaje para mañana mismo|le nombran alcalde o alcaldesa por un día|le invitan a una boda donde no conoce a nadie|le echan la culpa de algo que no ha hecho|se despierta en 1985|puede cenar con cualquier persona de la historia|se queda sin batería en mitad de un viaje|le sirven un plato que odia en casa de alguien|le toca hablar en público sin avisar|aparece un fantasma en su casa|le regalan un caballo|puede cambiarse un día por otra persona|le proponen salir en la tele|tiene un día libre inesperado|se le cuela alguien en la cola del súper|se pierde en una ciudad desconocida|gana un burro en una tómbola|le piden que cuide a cinco niños|tiene que esconder un tesoro|se queda en casa sin luz una noche|le ofrecen vivir un año en Marte|se le cuela un pájaro en casa|se le quema la cena con los invitados en la puerta|encuentra una carta antiquísima|puede elegir otro nombre|le dejan inventar una ley|le regalan una heladería|su equipo pierde en el último minuto|le toca un asiento junto a alguien que no calla|tiene que vender algo suyo hoy mismo|puede repetir un día de su vida|encuentra un elefante dormido en su puerta|ve a un famoso en la mesa de al lado|le toca el karaoke con una canción que no se sabe|le dicen que hoy tiene que cocinar para veinte|se cruza con una vaca en la carretera|encuentra un pelo en la sopa de un restaurante caro|le regalan algo horrible y le preguntan si le gusta|tiene que pasar la noche en un aeropuerto|le dan un micrófono en una boda|se despierta y ha llegado dos horas tarde|le llaman por otro nombre durante toda una cena|se queda a solas con el perro de otra persona|le retan a comer algo muy picante|descubre que su mascota sabe hablar|le toca de compañero de viaje su peor enemigo|puede ser invisible durante una hora').map(s=>`¿Qué hace @ si ${s}?`),
nota:[...L('le gusta madrugar|le gusta bailar|le gusta el picante|le gusta cocinar|le gusta hablar por teléfono|le gustan las sorpresas|le gusta montar en bici|le gusta la playa|le gusta el fútbol|le gustan las bodas|le gustan los musicales|le gusta el campo|le gusta ir de compras|le gusta la Navidad|le gustan los disfraces|le gusta el karaoke|le gusta el orden|le gustan los perros|le gustan los gatos|le gusta el frío|le gusta el reguetón|le gusta trasnochar|le gusta cotillear|le gustan las series turcas|le gusta la piña en la pizza|le cuesta pedir perdón|le cuesta guardar un secreto|le cuesta no comerse el último trozo|le cuesta decir que no|le cuesta salir de la cama|le dan miedo las alturas|le dan miedo las arañas|le dan miedo las películas de terror|le importa llegar puntual|le importa perder a un juego|le emocionan las películas tristes').map(s=>`Del 0 al 10, ¿cuánto ${s} a @?`),
 ...L('mintiendo|nadando|cantando|hablando inglés|contando chistes|cocinando|bailando|jugando a videojuegos|haciendo regalos|guardando secretos|montando muebles|haciendo maletas|jugando al fútbol|dando consejos|escuchando|orientándose sin GPS|doblando una sábana bajera|imitando a otras personas|dibujando|improvisando un discurso|regateando en un mercadillo|cuidando plantas|jugando a las cartas|planchando').map(s=>`Del 0 al 10, ¿qué nota se pone @ ${s}?`)],
cuanto:L('¿Cuántas alarmas se pone @ por la mañana?|¿Cuántos pares de zapatos tiene @?|¿A qué hora se acostaría @ un sábado perfecto?|¿Cuántos helados se toma @ en un verano?|¿Cuántas fotos tiene @ en el móvil?|¿Cuántos minutos tarda @ en ducharse?|¿Cuántos países ha pisado @?|¿Cuántos polos se comería @ en una tarde de agosto?|¿Cuántos minutos aguanta @ sin mirar el móvil?|¿Cuántas veces ha perdido @ las llaves en su vida?|¿Cuántos minutos tarda @ en arreglarse para salir?|¿Cuántos trozos de pizza se come @ de una sentada?|¿Qué edad le gustaría tener siempre a @?|¿Cuántas películas ve @ al mes?|¿Cuántos kilómetros correría @ sin parar?|¿Cuántos mensajes sin leer tiene @ ahora mismo?|¿Cuántas croquetas se comería @ de una sentada?|¿Cuántas camisetas negras tiene @?|¿Cuántos días aguantaría @ en una isla desierta?|¿Cuántas horas haría cola @ para ver a su grupo favorito?|¿Cuántos paraguas ha perdido @?|¿Cuántas series tiene @ a medias?|¿Cuántos imanes hay en la nevera de @?|¿Cuántas veces a la semana pide @ comida a domicilio?|¿Cuántos minutos de siesta son perfectos para @?|¿Cuántos grupos de WhatsApp tiene silenciados @?'),
cual:L('¿Qué cenaría @ hoy si pudiera pedir cualquier cosa?|¿Qué canción pondría @ a todo volumen en el coche?|¿Qué superpoder elegiría @?|¿Qué película ha visto @ más veces?|¿A qué país se iría @ mañana mismo?|¿Qué es lo que más saca de quicio a @?|¿Qué quiere o quería ser @ de mayor?|¿Qué comida no soporta @?|¿Con qué famoso o famosa se iría @ de merienda?|¿Cuál es la manía más rara de @?|¿Qué plato le sale mejor a @?|Si @ fuera un animal, ¿cuál diría que es?|¿Qué haría @ un día entero sin móvil?|¿Cuál es la excusa favorita de @ para llegar tarde?|¿Qué se llevaría @ a una isla desierta?|¿Qué compra @ siempre en el súper aunque no le haga falta?|¿Qué apodo ha tenido @?|¿Cuál es el mayor miedo de @?|¿Qué es lo primero que hace @ al despertarse?|¿Qué le da más vergüenza a @?|¿Cuál ha sido el peor regalo que ha recibido @?|¿Qué trabajo haría fatal @?|¿Qué pide @ siempre en un restaurante?|¿Qué cosa suya no prestaría @ jamás?|¿Qué asignatura se le da o se le daba peor a @?|¿Quién haría de @ en una película?|¿Qué título tendría la autobiografía de @?|¿Qué le regalarías a @ para acertar seguro?|¿Qué frase repite más @?|¿Qué invento no podría faltar en la vida de @?|¿En qué concurso de la tele ganaría @?|¿Qué tarea de casa odia más @?|¿Qué hace @ mejor que nadie en esta mesa?|¿A quién llamaría primero @ si se perdiera?|¿Qué cambiaría @ de su casa?|¿Qué prenda no se pondría jamás @?|¿Qué cantante pone de los nervios a @?|¿Qué época de la historia visitaría @?|¿Qué le hace reír siempre a @?|¿Qué se le olvida más a @ al salir de casa?|¿Qué deporte olímpico practicaría @?|¿Con qué personaje de ficción se identifica @?|¿Qué manía debería dejar @?|¿Cuál es el mejor recuerdo de @ en familia?|¿Qué tienda montaría @?|¿De qué podría hablar @ una hora sin parar?|¿Qué talento oculto tiene @?|¿Qué canción canta @ en la ducha?|¿A qué concierto iría @ sin pensarlo?|¿Qué disfraz elegiría @ para Carnaval?|¿Qué nombre le pondría @ a un barco?|¿Qué comida pide @ cuando tiene mal día?|¿Qué cosa barata le hace más feliz a @?|¿Qué cosa inútil guarda @ en casa «por si acaso»?|¿Qué moda juró @ que no seguiría y siguió?|¿Qué es lo más caro que ha roto @?|¿Qué hace @ cuando no puede dormir?|¿Cuál es el primer juguete que recuerda @?|¿Qué pondría @ en una pancarta?|¿Qué norma pondría @ en su propio país?|¿Qué sabor de patatas fritas se inventaría @?|¿Qué discusión tonta gana siempre @?|¿Qué serie recomienda @ a todo el mundo?|¿Qué parte de un viaje odia más @: la maleta, el avión o la vuelta?|¿Qué rol tiene @ en un grupo de viaje: quien organiza, quien se pierde o quien se queja?|¿Qué le diría @ a su yo de cinco años?|¿Qué aplicación del móvil usa más @?|¿Qué actor o actriz le gusta más a @?|¿Qué ingrediente no puede faltar en la pizza de @?|¿Qué emoji usa más @?|¿Cómo sería el desayuno perfecto de @?|¿En qué tienda se pasaría horas @?|¿Qué palabra se le escapa a @ cada dos minutos?|¿Qué plan cancelaría @ sin ninguna pena?|¿Qué hace @ cuando cree que nadie le ve?|¿Qué olor le encanta a @?'),
/* ---- Reto relámpago: se escriben 5 en 35 segundos y lo repetido no cuenta,
   así que cada categoría tiene que dar para bastante más de cinco ---- */
reto:{
cat:L('marcas de coche|frutas|ríos de España|cosas que hay en una nevera|películas de Disney|futbolistas españoles|países de Europa|cantantes españoles|animales de granja|cosas para llevar a la playa|provincias españolas|colores|programas de la tele|postres|herramientas|cosas que son rojas|deportes con pelota|instrumentos musicales|chuches|personajes de dibujos animados|cosas que se hacen en Navidad|verduras|superhéroes|comidas típicas españolas|cosas que hacen ruido|grupos o cantantes de rock|cosas que huelen mal|cosas que huelen bien|cosas redondas|cosas que se pierden siempre|cosas que se rompen con facilidad|cosas que dan miedo|cosas que se comen con las manos|cosas que hacen los perros|cosas que vuelan|cosas que pinchan|cosas pegajosas|cosas que se enchufan|cosas que cuestan menos de un euro|cosas que no se deben decir en una cena|cosas que dicen los padres|cosas que dicen los abuelos|cosas que se alquilan|cosas frías|cosas que tienen ruedas|cosas que tienen patas|cosas que se cuelgan|cosas de los años ochenta|cosas de los años noventa|capitales de Europa|países de América|países de África|países de Asia|monumentos famosos|villanos de película|parejas famosas|personajes de cuentos|concursos de la tele|series de televisión|videojuegos|películas de risa|películas con segunda parte|cantantes o grupos de los ochenta|canciones del verano|bailes|deportes de agua|deportes de invierno|deportes olímpicos|equipos de fútbol|tipos de queso|tipos de pasta|salsas|ingredientes de pizza|ingredientes de una ensalada|tapas|batidos y zumos|pescados y mariscos|especias|flores|árboles|razas de perro|insectos y otros bichos|animales marinos|animales nocturnos|aves|animales que ponen huevos|prendas de invierno|tipos de zapato|muebles|electrodomésticos|cosas para limpiar|cosas que hay en un botiquín|partes de la cara o la cabeza|asignaturas del colegio|cosas que hay en un estuche|idiomas|monedas del mundo, de ahora o de antes|cosas del espacio|fenómenos del tiempo|islas|playas o pueblos de costa|supermercados y tiendas|marcas de ropa|marcas de comida o bebida|aplicaciones del móvil|cosas que se hacen con el móvil|juegos de cartas o de mesa|juegos del recreo|juguetes|disfraces|cosas de una fiesta de cumpleaños|cosas que se hacen en Nochevieja|supersticiones|palabras en inglés que usamos cada día|apodos cariñosos|nombres típicos de perro|sonidos que hacen los animales|oficios que ya casi no existen|cosas que lleva un mago|cosas que lleva un pirata|cosas que asustan a un gato|cosas que se hacen en un ascensor|cosas que no se prestan|regalos malos|cosas verdes|cosas amarillas|cosas blancas|cosas que flotan|cosas que brillan|cosas que se abren|cosas que se doblan|cosas que se beben calientes|cosas que se hacen con huevo|cosas que se hacen con patata|cosas que llevan chocolate|sabores de helado|bocadillos|cosas que se untan en el pan|bebidas sin alcohol|cosas que se comen en el cine|cosas que se compran en una panadería|cosas que se compran en una farmacia|cosas que se compran en un mercadillo|cosas que cruzan una carretera|cosas que se guardan en un bolsillo|cosas que se guardan en la guantera del coche|cosas que hay debajo de un sofá|cosas que hay en un baño|cosas que se hacen con los ojos cerrados|cosas que tienen botones|cosas que tienen agujeros|cosas que tienen tapa|cosas que tienen cuerda|cosas que tienen pantalla|cosas que se inflan|cosas que se pelan|cosas más pequeñas que una moneda|cosas más grandes que un autobús|cosas que pesan mucho|cosas que se derriten|cosas que se hacen en un atasco|cosas que sacan de quicio|cosas que dan vergüenza ajena|cosas que dan pereza|cosas que se dicen en una boda|cosas que dice todo el mundo en un ascensor|cosas que dice un camarero|cosas que se le gritan a un árbitro, sin insultar|cosas que dice un profesor|cosas que dice un taxista|frases de película|famosos que llevan bigote o barba|famosos calvos|famosos que cocinan|presentadores y presentadoras de la tele|actores y actrices de España|actores y actrices de Hollywood|deportistas que no juegan al fútbol|personajes históricos|escritores y escritoras|inventos importantes|personajes de «Los Simpson»|personajes de Harry Potter|personajes de Star Wars|personajes de videojuegos|princesas y príncipes de cuento o de Disney|películas de animación|películas de amor|películas españolas|series españolas|canciones de los Beatles, Queen o ABBA|canciones que se cantan a gritos|canciones con un nombre de persona|canciones infantiles|villancicos|grupos españoles|ciudades de Italia|ciudades de Francia, Alemania o Inglaterra|ciudades de Estados Unidos|ciudades con playa|ciudades de Andalucía|pueblos de España|equipos de baloncesto|marcas de tecnología|marcas de helados o chuches|marcas de galletas o chocolatinas|marcas deportivas|medios de transporte|partes de un coche|partes de una bici|partes de una casa|partes del cuerpo que van por pares|cosas que se llevan de acampada|cosas que se llevan en una maleta|cosas que se llevan a una boda|cosas que se hacen un domingo|cosas que se hacen en vacaciones|cosas que se aprenden de mayor|cosas que se hacen mejor en familia|cosas que se celebran|cosas que se firman|cosas que caducan|cosas que se reciclan|cosas que se coleccionan|cosas que se dicen al celebrar algo|formas de decir «sueño» o «cansancio»|formas de saludar|formas de despedirse|formas de decir que algo mola|exclamaciones de abuela'),
excusa:L('no ir al gimnasio|no ir al cole o al trabajo|no ir a una boda|no coger el teléfono|no contestar un mensaje|no hacer la cama|no recoger la mesa|no cantar en público|no bailar|no cocinar hoy|no devolver un libro|no ordenar el cuarto|irte pronto de una fiesta|llegar tarde|repetir postre|comprar algo que no necesitas|colarte en la fila|no probar un plato|no ayudar en una mudanza|no ir a la reunión de vecinos|dormir la siesta|quedarte con el último trozo|no haber hecho los deberes|cancelar un plan a última hora|no prestar el coche|comer pizza dos días seguidos').map(s=>'excusas para '+s),
llevar:L('una isla desierta|una acampada|la Luna|un festival de música|un viaje en coche de diez horas|una casa encantada|la nieve|un pícnic en el campo|un viaje en barco|un submarino|un safari|una cena en casa de los abuelos|un examen|un partido de fútbol|el Camino de Santiago|un crucero|un karaoke|un viaje al pasado|una barbacoa').map(s=>('cosas que te llevarías a '+s).replace(' a el ',' al ')),
nunca:L('en una visita al médico|en una función del colegio|a tu profe|a tu abuela|a un mago en plena actuación|en un avión|en el dentista|en una boda|en un ascensor lleno|en clase|en el cine|en un examen|en una biblioteca|en un hospital|a un bebé|a alguien que acaba de cortarse el pelo|en un discurso|en el grupo de WhatsApp de la familia|a quien cocina|en una partida de parchís').map(s=>'cosas que no se deben decir '+s),
hacer:L('un aeropuerto|una sala de espera|una sobremesa larguísima|una biblioteca|una noche sin luz|un día de lluvia|una cola larguísima|una playa|un parque|una boda sin conocer a nadie|un viaje en tren|una noche de insomnio|un avión|un pueblo sin cobertura|una fiesta sorpresa|un camping|una piscina|un lunes por la mañana|una terraza').map(s=>'cosas que se pueden hacer en '+s),
rima:L('corazón|zapato|ventana|cocina|bocadillo|pelota|camisa|dinero|helado|abuela|cabeza|amigo|tortilla|verano|caballo|mirada|bigote|martillo|estrella|farola|barriga|patata|montaña|calor|cuchara|pijama|contento|persona|maleta').map(s=>`palabras que riman con «${s}»`),
silaba:L('ca|co|cu|ma|me|mo|pa|pe|pi|po|sa|se|so|ta|te|to|ba|be|bo|ra|re|ro|la|li|lo|de|di|fa|fi|ga|go|vi|al|an|en|es|in|tra|pre|des').map(s=>`palabras que empiezan por «${s}»`),
/* lugares: solos, y de dos en dos los que comparten muchas cosas */
sitio:L('una mochila|un castillo|un cajón desastre|un maletero|un cuarto de baño|una cocina|un garaje|un parque infantil|un camping|una playa|un bosque|un estuche de maquillaje|un huerto|un trastero|un bolso|un dormitorio|una nave espacial|una casa encantada|un barco pirata|una película del Oeste|una feria|una tienda de chuches|una ferretería|un chiringuito|una fiesta de disfraces|un todo a cien|un mercado|un cuarto de juegos|una casa de pueblo|un estudio de grabación|una estación de esquí|una boda|un mercadillo|un estadio de fútbol|una piscina|un zoo|una granja'),
dos:L('un hospital|un colegio|un supermercado|una gasolinera|un aeropuerto|un taller mecánico|una peluquería|un gimnasio|un barco|una farmacia|un cine|una oficina|un hotel|una comisaría|una biblioteca|una bolera|un tren|una panadería|un museo|una cafetería|una iglesia|un teatro|un laboratorio|una guardería|un ayuntamiento|un banco|un restaurante|un circo'),
solo:L('un hospital|un supermercado|una gasolinera|un aeropuerto|un taller mecánico|una peluquería|un gimnasio|un barco|una farmacia|una comisaría|una bolera|una panadería|una iglesia|un laboratorio|una guardería|un circo|un hotel|un teatro'),
/* parejas tan parecidas que no dan para «en uno sí y en el otro no» */
igual:/hospital.*(farmacia|laboratorio)|farmacia.*(hospital|laboratorio)|laboratorio.*(farmacia|hospital)|(supermercado).*(panadería|gasolinera)|panadería.*(supermercado|restaurante|cafetería)|gasolinera.*(supermercado|taller)|guardería.*colegio|teatro.*(cine|circo)|circo.*teatro|hotel.*(hospital|barco|aeropuerto)|comisaría.*(ayuntamiento|oficina|banco)|barco.*hotel/,
/* solo letras que dan de sobra para cinco respuestas distintas */
letra:Object.entries({'animales':'ABCEGHLMPST','comidas o bebidas':'ABCEFGHLMNPRSTV','nombres de persona':'ABCDEFGHIJLMNOPRSTV','ciudades o pueblos':'ABCGLMOPRSTV','países':'ABCEGIMNPST','profesiones':'ABCDEFGJLMPSTV','marcas':'ABCDFGHKLMNOPRSTV','cosas que hay en casa':'ABCEFGJLMPRSTV','adjetivos':'ABCDEFGHILMNOPRSTV','personas famosas':'ABCDEFGHJLMNPRSTVW','títulos de películas':'ABCDEFGHIJLMNPRSTV','títulos de canciones':'ABCDEFGHILMNPQSTVY','cosas que se compran':'ABCDFGHJLMNPRSTVZ','partes del cuerpo':'CMP','prendas de ropa o complementos':'BCGPS','apellidos':'ABCDEFGHLMNOPRSTV','cosas que caben en un bolsillo':'BCLMPT','verbos':'ABCDEFGHILMNOPQRSTV','cosas que se ven en la calle':'ABCEFGMPSTV','palabras de más de tres sílabas':'ABCDEFHIMPRST'})
},
/* ---- ¿Quién de nosotros? ---- */
quien:{
solas:L('duraría menos de un día en una isla desierta|saldría corriendo antes en una película de zombis|tiene más pinta de ser agente secreto en sus ratos libres|saldría en las noticias por algo absurdo|sería un desastre como espía|se perdería incluso con el GPS puesto|habla con los animales como si le entendieran|se comería un yogur caducado sin enterarse|canta a grito pelado en el coche|montaría un drama por el último trozo de tortilla|se apuntaría a un reality sin pensárselo|tiene el móvil lleno de fotos inútiles|acabaría en un ovni y los extraterrestres le devolverían al día siguiente|se dormiría en mitad de su propia fiesta|ganaría un concurso de cultura general|sobreviviría más tiempo sin internet|escribiría un libro sobre esta familia|se teñiría el pelo de verde|adoptaría diez gatos|sería una estrella del rock|acabaría viviendo en otro país|guardaría mejor un secreto de Estado|se haría viral por una caída|haría trampas al parchís|sabría arreglar un grifo|cocinaría para cien personas sin despeinarse|se apuntaría a una maratón y no iría|tendría un club de fans|resolvería antes un crimen|daría la vuelta al mundo en patinete|haría de malo en una película|discutiría con una máquina de refrescos|responde los mensajes tres semanas después|duraría más en un reality de supervivencia|daría las mejores clases|perdería los nervios con un puzle|llevaría paraguas en agosto|se compraría un barco sin saber navegar|convencería a cualquiera de cualquier cosa|se presentaría en chándal a una gala|lee las instrucciones hasta el final|manda audios de diez minutos|seguirá haciendo bromas con cien años|se duerme con la tele puesta|llora con los anuncios|haría el mejor discurso de boda|se apuntaría a un viaje a Marte|tiene la casa llena de plantas muertas|sabría qué hacer en un apagón mundial|dice «cinco minutos» y tarda una hora|dice «solo un trocito» y se acaba la tarta|se ríe antes de terminar su propio chiste|se sabe todas las canciones de los noventa|hace listas de las listas que tiene que hacer|contesta «jajaja» sin haberse reído|lleva de todo en el bolso o en la mochila|empieza propósitos los lunes y los acaba los martes|saluda a alguien y luego pregunta quién era|dice que no tiene hambre y se come lo de los demás|resolvería mejor un robo de película|sería mejor compañía en un ascensor averiado|llegaría antes al final de un laberinto|volvería de vacaciones con un perro|se creería una noticia falsa|se inventaría la mejor excusa|ganaría un concurso de comer croquetas|se colaría en el camerino de un famoso|aprendería antes a hablar chino|haría reír a un guardia del Palacio de Buckingham|viviría en un hotel si pudiera|sería capaz de vender hielo en el Polo Norte|le pondría nombre a su aspiradora|se emocionaría en una boda de desconocidos|tiene más historias que nadie se cree|se pondría a recoger en una fiesta ajena|pediría la cuenta con el gesto de escribir en el aire|se llevaría los botecitos de champú del hotel|se sentaría siempre en el mismo sitio|tendría una habitación secreta en casa|haría amistad con el vecino más raro|se aprendería el guion entero de una película|acabaría de extra en una serie|se quedaría hablando con un comercial por no colgar|haría cola sin saber para qué es|abriría los regalos antes de tiempo|se pasaría de parada por ir a su bola|llevaría la contraria hasta a un semáforo'),
/* «A quién…» con encargos y situaciones */
llamar:L('esconder un tesoro|montar un mueble sin instrucciones|organizar un viaje para veinte|elegir un regalo|salir de un atasco|colarte en una fiesta|encontrar algo perdido en casa|cuidar a tu perro|preparar una merienda sorpresa|hacer una foto en la que salgáis todos bien|dar una sorpresa|regatear en un mercadillo|elegir el postre|sacar una araña de casa|cambiar una rueda|aprender a bailar|hacer reír a un bebé|animar una fiesta aburrida|escribir un discurso|decorar una casa|ganar un trivial|abrir un bote imposible|ir de compras|entender unas instrucciones en chino|recuperar una contraseña|encontrar aparcamiento|ponerle nombre a un bebé|elegir un disfraz|hacer una mudanza|preparar una barbacoa|inventar una excusa|hacer los deberes de mates|adivinar el final de una película|sobrevivir en el bosque').map(s=>`¿A quién llamarías para ${s}?`),
cargo:L('las llaves de tu casa|tu móvil sin bloquear|tu planta favorita|tu perro|tu bici nueva|una paella para diez|la música de una boda|la barbacoa|un bebé durante una hora|un secreto jugoso|tus redes sociales un día entero|la maleta con los pasaportes|el mando de la tele|el mapa del tesoro|un barco|una central nuclear|un museo por la noche|un país pequeño|una tarta de tres pisos|la organización de tu cumpleaños|el micrófono en un karaoke|una cabra|una excursión de treinta niños|la reserva del restaurante|el grupo de WhatsApp|un helicóptero|la última croqueta|tu diario'),
aguanta:L('sin hablar|sin mirar el móvil|sin reírse|sin quejarse|sin comer dulce|sin dormir|sin merendar|sin contar un secreto|sin discutir|en una sala de espera|bailando sin parar|en una habitación a oscuras|escuchando la misma canción|sin mirarse en un espejo|sin gastar dinero|sin decir una palabrota|a la pata coja|en una montaña rusa|en una casa encantada|en un atasco sin protestar|sin ducharse en un campamento|en un monasterio|sin preguntar «¿cuánto queda?»|viendo una ópera|haciendo el pino|sin contar un chiste malo|cuidando a trillizos|viviendo en una caravana|sin decir «yo ya lo sabía»|comiendo solo lechuga'),
/* papeles de película, negocios y viajes en grupo */
peli:L('de terror|del Oeste|de piratas|de espías|de zombis|de superhéroes|de dibujos animados|de ciencia ficción|de artes marciales|navideña de sobremesa|de la Edad Media|de romanos|de detectives|de catástrofes|de aventuras en la selva'),
papel:L('desaparecer a los cinco minutos|traicionar a todos|dar el discurso final|sobrevivir sin saber cómo|ser la voz de la razón|no enterarse de nada|hacer buenas migas con el monstruo|soltar chistes en el peor momento|abrir la puerta prohibida|inventar el plan|separarse del grupo|estar en secreto con los malos|dormirse en la escena clave|llevarse el papel protagonista'),
negocio:L('una heladería|una banda de rock|una agencia de viajes|un circo|una juguetería|un restaurante|una peluquería|un hotel rural|una empresa de mudanzas|un gimnasio|una agencia de detectives|una floristería|un periódico|una escuela de baile|un equipo de fútbol|una panadería|un parque de atracciones|una tienda de disfraces|un programa de radio|una compañía de teatro|una granja|una empresa de fiestas|una academia de idiomas|un taller de coches|una editorial|un chiringuito'),
puesto:L('llevaría las cuentas|trataría con los clientes más pesados|llegaría tarde el primer día|pondría el nombre|se iría a la competencia|saldría en el anuncio|se echaría la siesta en horario laboral|acabaría arruinando el negocio|pediría vacaciones la primera semana|haría todo el trabajo|se llevaría el mérito|mandaría sin que nadie se lo pidiera|celebraría el éxito antes de tiempo'),
viaje:L('a Japón|a Nueva York|a Marruecos|a Islandia|a México|a la India|a Roma|a París|a Londres|a Cuba|a Egipto|a Tailandia|a la Luna|a Disneyland París|a los Pirineos|a Laponia|a Argentina|a Escocia|a Benidorm|a Canarias|de crucero|de camping|a hacer el Camino de Santiago|a Australia|a una casa rural'),
viajero:L('haría la maleta en el último minuto|llevaría la maleta más grande|perdería la documentación|haría de guía sin saber el camino|se quejaría de la comida|haría amistades por el camino|querría quedarse a vivir|volvería con más recuerdos absurdos|se haría entender por gestos|madrugaría para verlo todo|se perdería el primer día|llevaría un botiquín para veinte|mandaría cien fotos al grupo'),
/* hace × donde: todo lo que pega en cualquier sitio, y lo que solo pega en algunos */
hace:L('se echaría una siesta|se pondría a cantar|perdería el móvil|haría amigos para toda la vida|se quitaría los zapatos|contaría un secreto sin querer|se haría cien fotos|se quedaría sin batería|acabaría mandando sobre todos|se perdería buscando el baño|se reiría en el peor momento|se pondría a bailar|saludaría a alguien que no conoce|contaría el mismo chiste tres veces|se pondría a ordenarlo todo|acabaría saliendo en las noticias|se liaría a dar consejos|rompería algo carísimo|se quejaría de la temperatura|acabaría rodeándose de niños y perros|se escaquearía con una excusa brillante|propondría un juego absurdo|sacaría un bocadillo envuelto en papel de aluminio|se pondría a hablar con el más raro del lugar|haría un vídeo para las redes|acabaría contando su vida a un desconocido|tropezaría delante de todo el mundo|preguntaría si hay wifi|se haría pasar por alguien importante|pediría un descuento|aplaudiría sin venir a cuento|estornudaría en el peor momento|se encontraría a alguien de su pueblo|se presentaría con la ropa menos adecuada|se quedaría en una esquina mirando el móvil|se pondría a dar órdenes|criticaría la decoración en voz baja|se inventaría que conoce al dueño|tendría un ataque de risa'),
donde:L('en una boda|en un museo|en un avión|en un ascensor|en una función del colegio|en un concierto|en la cola del súper|en un parque de bomberos|en un crucero|en un hotel de cinco estrellas|en una reunión de vecinos|en el cine|en un barco pirata|en un monasterio|en plena mudanza|en una comida familiar|en un safari|en un karaoke|en la playa|en un camping|en una biblioteca|en un partido de fútbol|en una pista de patinaje|en un parque de atracciones|en una clase de yoga|en un rodaje de cine|en un taxi|en un spa|en una excursión|en un bautizo|en una gasolinera|en la nieve|en un castillo encantado|en un bufé libre|en un programa de la tele|en una rueda de prensa|en la ópera|en un desfile de moda|en una visita guiada|en el metro|en una feria de pueblo|en una cata de quesos|en una fiesta de disfraces|en el Palacio Real|en una granja escuela|en un submarino|en una sala de espera|en un banquete vikingo|en una clase de cocina|en un tren nocturno|en una tienda de muebles|en una final olímpica|en una convención de magos|en una cena con los vecinos|en un mercadillo|en una noria parada|en un retiro de silencio|en una ruta de senderismo|en una partida de ajedrez|en una nave espacial'),
no:{'se pondría a cantar':/karaoke|ópera/,'se pondría a bailar':/taxi|ascensor/,'se quitaría los zapatos':/playa|yoga|spa/,'se inventaría que conoce al dueño':/ascensor|taxi|cola|excursión|bautizo|boda|vecinos|playa|metro|nieve|mudanza|yoga|suegros|ajedrez|senderismo|olímpica|partido|funeral|reunión|visita|espera|avión|entrevista|convención|rueda/,'se perdería buscando el baño':/ascensor|taxi|cola|yoga|noria|metro|ajedrez|senderismo|playa|nieve|tren/,'haría amigos para toda la vida':/taxi/,'pediría un descuento':/suegros|vecinos|comisaría|ascensor|biblioteca|noria|senderismo|ajedrez|yoga|entrevista|bautizo|boda|empresa|olímpica|partido|espacial|rueda|playa|nieve|metro|disfraces|programa/,'se encontraría a alguien de su pueblo':/suegros|vecinos|mudanza|pueblo|familiar/,'criticaría la decoración en voz baja':/playa|nieve|safari|senderismo|cola|taxi|metro|avión|excursión|partido|rueda/,'acabaría saliendo en las noticias':/taxi|cine|cola|ascensor|sala|yoga|spa|muebles|cata/,'se quedaría en una esquina mirando el móvil':/taxi|noria|senderismo|avión|playa|nieve/,'se pondría a ordenarlo todo':/cola|taxi|metro|senderismo|noria|partido|rueda|nieve|ópera|avión|playa/,'acabaría contando su vida a un desconocido':/suegros|mudanza/,'saludaría a alguien que no conoce':/suegros|mudanza/,'se pondría a hablar con el más raro del lugar':/suegros|mudanza|taxi/,'acabaría mandando sobre todos':/taxi|metro/,'rompería algo carísimo':/taxi|metro|playa|nieve|cola|senderismo/}
},
/* ---- El bicho raro: palabras sueltas por temas y escenas de dos piezas ---- */
bicho:{
temas:{
 sitios:L('playa|biblioteca|aeropuerto|gimnasio|cine|hospital|supermercado|camping|peluquería|piscina|metro|zoo|ascensor|circo|museo|restaurante|colegio|pista de hielo|castillo|panadería|faro|molino|iglú|pirámide|acueducto|gasolinera|granja|acuario|farmacia|óptica|banco|convento|catedral|teatro|bolera|tienda de chuches|balneario|parque acuático|feria|mercadillo|librería|floristería|joyería|juguetería|zapatería|tintorería|estación de esquí|refugio de montaña|plató de televisión|estudio de radio|sala de espera|probador|aparcamiento|azotea|sótano|chiringuito|laberinto|isla desierta|cueva|rascacielos|quesería|heladería|parque de bomberos|observatorio|puerto|parque infantil|casa rural|autoescuela|guardería|área de servicio|todo a cien'),
 comida:L('tortilla de patatas|paella|pizza|barbacoa|churros|croquetas|gazpacho|sushi|hamburguesa|helado|chocolate|palomitas|chicle|queso|jamón|aceitunas|sandía|piña|aguacate|ajo|cebolla|huevo frito|sopa|bocadillo|tarta|turrón|polvorón|café|batido|mosto|limonada|zumo de naranja|roscón de Reyes|calamares|kebab|macarrones|ketchup|mayonesa|miel|algodón de azúcar|piruleta|guindilla|caracoles|percebes|horchata|granizado|fondue|galletas|tostada|limón|plátano|espinacas|bufé libre|menú del día|torrijas|pipas|chuletón|lentejas'),
 animales:L('perro|gato|loro|tortuga|delfín|tiburón|ballena|pingüino|oso polar|koala|canguro|jirafa|elefante|cocodrilo|serpiente|araña|mosquito|mariposa|caracol|camaleón|búho|murciélago|pavo real|flamenco|pulpo|medusa|erizo|gallina|vaca|burro|cabra|avestruz|hormiga|abeja|cucaracha|león|mono|hámster|dinosaurio|perezoso|camello|cigüeña|sapo|luciérnaga|foca|zorro|topo|paloma'),
 objetos:L('paraguas|sombrero|corbata|zapatillas|pijama|bufanda|bañador|gafas de sol|reloj de cuco|despertador|espejo|almohada|sofá|lavadora|nevera|microondas|tostadora|cafetera|aspiradora|plancha|escoba|martillo|taladro|tijeras|abrelatas|abanico|vela|linterna|canica|mando a distancia|altavoz|micrófono|guitarra|batería|violín|trompeta|acordeón|castañuelas|disco de vinilo|cámara de fotos|televisor|ordenador|impresora|auriculares|telescopio|microscopio|brújula|mapa|pasaporte|maleta|mochila|cabina telefónica|buzón|hamaca|mecedora|chimenea|peluca|colonia|termómetro|dentadura postiza|tirita|calcetín|tacones|chanclas|botijo|fregona|futbolín|cubo de Rubik|globo|cometa|yoyó|peluche|boli|grapadora|calculadora|extintor|alfombra|bombilla|papel higiénico|cepillo de dientes|bolsa de plástico|llavero|imán de nevera'),
 oficios:L('robot|fantasma|vampiro|momia|dragón|sirena|unicornio|pirata|vaquero|ninja|detective|espía|astronauta|bombero|policía|cartero|camarero|cocinero|fontanero|electricista|veterinario|profesor|juez|mago|payaso|portero de fútbol|árbitro|socorrista|taxista|modelo|presentador de la tele|marcianos|influencer|rey|princesa|bruja|zombi|hombre lobo|gladiador|caballero medieval|vikingo|dentista|peluquero|butanero|DJ|cirujano|jardinero|panadero|piloto|malabarista|Papá Noel|Reyes Magos|Ratoncito Pérez|abuela|vecino|primo|canguro de niños|cotilla|gemelos|guardaespaldas|monja|ladrón|poeta'),
 planes:L('boda|fútbol|karaoke|Navidad|concierto|mudanza|festival de música|ajedrez|parchís|dominó|bingo|billar|bolos|golf|tenis|baloncesto|kárate|esquí|surf|escalada|natación|gimnasia|Carnaval|Semana Santa|Nochevieja|Halloween|Día de la Madre|cumpleaños|bautizo|fiesta de pijamas|campamento|rebajas|escape room|Eurovisión|Juegos Olímpicos|San Fermín|Feria de Abril|Camino de Santiago|excursión del colegio|amigo invisible|pilla pilla|escondite|siesta|merienda|safari|crucero|yoga|pesca|picnic|fuegos artificiales|gymkana|reunión de vecinos|examen|examen de conducir|función del colegio|recreo|puente de diciembre|vuelta al cole|guerra de almohadas|maratón|cabalgata'),
 vehiculos:L('avión|barco|moto|submarino|tranvía|helicóptero|globo aerostático|autobús|tractor|patinete|monopatín|ambulancia|camión de la basura|bicicleta|yate|kayak|cohete|satélite|dron|noria|tobogán|montaña rusa|tirolina|coches de choque|caravana|limusina|taxi|teleférico|trineo|carro de la compra|escalera mecánica|puerta giratoria|semáforo|rotonda|peaje|atasco|paracaídas|platillo volante|barca de pedales|triciclo|AVE|parapente'),
 cosas:L('volcán|desierto|cascada|glaciar|arcoíris|tormenta|eclipse|huerto|terremoto|niebla|granizo|luna llena|viento|charco|bostezo|estornudo|hipo|abrazo|beso|cosquillas|secreto|mentira|déjà vu|sueño|pesadilla|bocina|pecas|bigote|maquillaje|ronquido|agujetas|vacuna|escayola|multa|lotería|contraseña|selfi|emoticono|podcast|videollamada|código QR|cookies de internet|castillo hinchable|castillo de arena|espantapájaros|muñeco de nieve|cuñado|propina|horóscopo|refrán|aplauso|silencio|eco|sombra|vértigo|ruido de los vecinos|cola del súper|hora punta|lunes|agosto|mala suerte|gol en propia puerta|ola de calor')},
quien:L('un vampiro|un pingüino|un pirata|un astronauta|un fantasma|un vaquero|un ninja|un payaso|un mago|una momia|un robot|un dinosaurio|una monja|un árbitro|un gladiador|un cocodrilo|una oveja|un vikingo|un unicornio|un extraterrestre|una sirena|un zombi|un malabarista|un oso polar|una jirafa|un mariachi|una abuela en patines|Papá Noel|un caballero medieval|una gallina|un mimo|un superhéroe|un detective|un faraón|un canguro|un samurái'),
evento:L('una boda|una gymkana|una carrera de globos|una pelea de tartas|un rodaje|una clase de baile|una fiesta sorpresa|un partido de tenis|un apagón|una subasta|un desfile de moda|un examen|una excursión del colegio|una carrera de sacos|una sesión de fotos|un concierto|un concurso de cocina|una mudanza|una siesta|un truco de magia|un pícnic|una persecución|una clase de yoga|una rueda de prensa|una partida de parchís|una guerra de bolas de nieve|una merienda|un bautizo|un karaoke|una guerra de almohadas|una función de teatro|una fiesta de pijamas|una barbacoa|un desayuno|una carrera de coches|un concurso de chistes|una pelea de cosquillas|un torneo de ajedrez|una partida de bingo|un escondite|una clase de zumba|una reunión de vecinos'),
sitio:L('en la playa|en un submarino|en el espacio|en una casa del árbol|en un supermercado|en un avión|en la nieve|en una granja|en un castillo|en un ascensor|en el zoo|en un hospital|en el metro|en el desierto|en una biblioteca|en un barco pirata|en un colegio|en una azotea|en la selva|en un museo|en un parque de bomberos|en un taxi|en una piscina|en un parque de atracciones|en un monasterio|en un camping|en un estadio de fútbol|en una cueva|en un iglú|en una gasolinera|en un rascacielos|en una heladería|en un circo|en un crucero|en una noria|en un ayuntamiento|en un gimnasio|en una peluquería|en una pista de hielo|en un tren|en un plató de televisión|en una isla desierta|en casa de los abuelos|en una pastelería|en una bolera|en una juguetería'),
/* parejas que se delatan solas o que no tienen gracia */
no:[/pirata en un barco pirata/,/(astronauta|extraterrestre) en el espacio/,/fantasma en un castillo/,/payaso en un circo/,/mago en un circo/,/(jirafa|cocodrilo|oso polar|canguro|pingüino) en el zoo/,/monja en un monasterio/,/(oveja|gallina) en una granja/,/árbitro en un estadio/,/momia en un museo/,/sirena en la playa/,/vaquero en el desierto/,/caballero medieval en un castillo/,/(pingüino|oso polar) en (la nieve|un iglú)/,/payaso en un circo/,/rodaje en un plató/,/examen en un colegio/,/clase de (yoga|zumba|baile) en un gimnasio/,/partido de tenis en un (ascensor|taxi)/,/carrera de coches en un (ascensor|taxi|avión|submarino)/,/superhéroe en un rascacielos/,/faraón en el desierto/,/excursión del colegio en un colegio/,/vampiro en un castillo/,/pirata en una isla desierta/,/(dinosaurio|faraón) en un museo/,/(malabarista|mimo) en un circo/,/pingüino en una pista de hielo/,/cocodrilo en la selva/,/vikingo en un barco pirata/,/concierto en un estadio/,/truco de magia en un circo/,/bolas de nieve en la nieve/,/(sesión de fotos|concurso de cocina) en un plató/,/bolas de nieve en una (juguetería|biblioteca)/]}
};
/* ciudades de España para distancias: nombre, latitud, longitud */
BANK.espana=L('A Coruña 43.37 -8.4|Albacete 38.99 -1.86|Alicante 38.35 -0.48|Almería 36.84 -2.46|Badajoz 38.88 -6.97|Barcelona 41.39 2.17|Bilbao 43.26 -2.93|Burgos 42.34 -3.7|Cáceres 39.47 -6.37|Cádiz 36.53 -6.29|Córdoba 37.89 -4.78|Granada 37.18 -3.6|Huelva 37.26 -6.95|Huesca 42.14 -0.41|Jaén 37.77 -3.79|León 42.6 -5.57|Logroño 42.47 -2.45|Madrid 40.42 -3.7|Málaga 36.72 -4.42|Murcia 37.99 -1.13|Oviedo 43.36 -5.85|Palma 39.57 2.65|Pamplona 42.82 -1.64|Salamanca 40.96 -5.66|San Sebastián 43.32 -1.98|Santander 43.46 -3.8|Santa Cruz de Tenerife 28.47 -16.25|Santiago de Compostela 42.88 -8.54|Sevilla 37.39 -5.98|Tarragona 41.12 1.25|Teruel 40.34 -1.11|Toledo 39.86 -4.03|Valencia 39.47 -0.38|Valladolid 41.65 -4.72|Vigo 42.24 -8.72|Zaragoza 41.65 -0.88').map(x=>{const m=/^(.+) (-?[\d.]+) (-?[\d.]+)$/.exec(x);return[m[1],+m[2],+m[3]]});

/* ---- Navidad en familia. Hay niños delante: nada sobre quién trae los regalos ---- */
BANK.navidad={
/* pregunta y opciones, de dos en dos */
elige:[
 ['¿Qué elige @:',L('un polvorón|un trozo de turrón blando|un trozo de turrón duro|un mazapán|una peladilla|un trozo de roscón con nata|un trozo de roscón sin nada|unos langostinos|una sopa de galets|un plato de jamón|unas croquetas de la abuela|un chocolate caliente|un mantecado|un turrón de chocolate|un hojaldre|una mandarina|un cordero al horno|un plato de canelones|un pavo relleno|una compota')],
 ['¿Qué plan de Navidad prefiere @:',L('ver las luces del centro|montar el belén|adornar el árbol|ver la cabalgata en primera fila|cantar villancicos a gritos|jugar a las cartas en familia|patinar sobre hielo|ver una peli navideña bajo la manta|hacer un muñeco de nieve|preparar galletas|ir al circo|visitar un belén viviente|echar la siesta después de comer|escribir la carta a los Reyes|dar un paseo para bajar la comida|montar un puzle de mil piezas|ver las campanadas en pijama|ir a un mercadillo navideño')],
 ['¿Qué llevaría peor @ en Navidad:',L('un villancico sonando todo el día|el jersey que más pica del mundo|quedarse sin postre|sentarse en la mesa de los niños|fregar todos los platos|una sobremesa de cinco horas|atragantarse con la primera uva|desenredar las luces del árbol|que le toque la silla que cojea|que le tiren del moflete|pelar los langostinos de todos|un cuñado explicando cómo se corta el jamón|que se acabe el turrón bueno|besar a veinte parientes seguidos|salir con los ojos cerrados en la foto|dormir en el sofá cama|que le pidan un baile delante de todos|un juguete sin pilas')],
 ['¿Qué regalo preferiría @:',L('unos calcetines de renos|un juego de mesa|un libro|un pijama calentito|un viaje sorpresa|un juguete teledirigido|una bici|unas zapatillas|una caja de bombones|unas entradas para el circo|un jersey tejido por la abuela|un telescopio|un puzle gigante|una colonia|un cachorro|una consola|un micrófono de karaoke|una manta con mangas|un kit de magia|unos patines')],
 ['¿Quién le gustaría ser a @ en un belén:',L('el ángel|la estrella|el burro|el buey|el pastor que se duerme|la lavandera|el herrero|la oveja que se escapa|el camello|el panadero|el pescador del río|el posadero|la gallina|un pato del estanque')]],
fav:L('el dulce navideño favorito|el villancico favorito|la película navideña favorita|el momento favorito de la Nochebuena|el adorno favorito del árbol|la figura favorita del belén|el turrón favorito|el rey mago favorito|el plato favorito de la cena de Nochebuena|el día favorito de las vacaciones de Navidad|el juguete favorito de su vida|el sitio favorito para ver las luces').map(s=>`¿Cuál es ${s} de @?`),
si:L('se atraganta con la tercera uva|le toca el haba del roscón|le toca la figurita del roscón|le regalan un jersey horrible|le regalan dos veces lo mismo|se come el último polvorón y le pillan|se apaga la luz en plena cena de Nochebuena|le piden que cante un villancico en solitario|un cuñado le lleva la contraria|la abuela le sirve el tercer plato|se queda sin sitio en la mesa|el perro se come el turrón|se cae el árbol de Navidad|se pierde el niño Jesús del belén|encuentra un reno en el garaje|le toca sentarse en la mesa de los niños|nieva muchísimo y nadie puede volver a casa|le cae un caramelo de la cabalgata en la cabeza|se queda sin pilas el juguete nuevo|le nombran paje real por un día|le toca aprender a montar en reno|se quema el asado media hora antes de cenar|un pariente cuenta la misma historia por décima vez|le toca bailar con la tía abuela|sale con los ojos cerrados en la foto familiar|hay empate jugando al parchís|se le olvida un regalo del amigo invisible|se queda dormido alguien en su hombro|descubre un polvorón de hace dos años').map(s=>`¿Qué hace @ si ${s}?`),
nota:[...L('le gustan los polvorones|le gustan los villancicos|le gusta el roscón|le gustan los langostinos|le gusta el turrón duro|le gusta adornar el árbol|le gustan las sobremesas largas|le gusta hacerse fotos en familia|le gustan los jerséis navideños|le gusta la nieve|le gusta la cabalgata|le gustan las uvas|le importa ganar al parchís en familia|le emociona volver a casa por Navidad|le cuesta parar de comer turrón|le cuesta esperar para abrir un regalo').map(s=>`Del 0 al 10, ¿cuánto ${s} a @?`),
 ...L('cantando villancicos|haciendo figuritas de mazapán|pelando langostinos|montando el belén|comiendo las uvas a tiempo|haciendo de cuñado que todo lo sabe|jugando al parchís|repartiendo el postre a partes iguales|adivinando qué hay dentro de un paquete|poniendo cara de sorpresa').map(s=>`Del 0 al 10, ¿qué nota se pone @ ${s}?`)],
cuanto:L('¿Cuántos polvorones se comería @ de una sentada?|¿Cuántas uvas le quedan en la boca a @ cuando suena la última campanada?|¿Cuántos villancicos se sabe enteros @?|¿Cuántos minutos aguanta @ sin abrir un regalo?|¿Cuántos trozos de roscón se come @ el día de Reyes?|¿Cuántos langostinos se come @ en Nochebuena?|¿A qué hora se despierta @ la mañana de Reyes?|¿Cuántas horas de sobremesa aguanta @?|¿Cuántos caramelos coge @ en una cabalgata?|¿Cuántos jerséis navideños tiene @?'),
cual:L('¿Qué villancico cantaría @ mejor?|¿Qué pediría @ en la carta a los Reyes?|¿Qué dulce de Navidad no soporta @?|¿Qué deseo pide @ con las uvas?|¿Cuál ha sido el mejor regalo que ha recibido @?|¿Qué propósito de Año Nuevo no cumplirá @?|¿Qué hace siempre @ en Nochebuena?|¿De qué habla @ en la sobremesa hasta aburrir?|¿Qué plato repetiría @ en la cena de Nochebuena?|¿Qué le pondría @ al roscón por dentro?|¿Qué frase de cuñado se le escapa a @?|¿De qué tema sabe @ más que nadie, o eso dice?|¿Qué figurita rara pondría @ en el belén?|¿Qué juego de mesa saca @ siempre en Navidad?|¿Qué dice @ cuando le regalan algo que no le gusta?|¿Junto a quién se sentaría @ en Nochebuena?|¿Qué le dejaría @ a los camellos para cenar?|¿Qué tarea elige @ para ayudar en la cena?|¿De qué se disfrazaría @ en una función de Navidad?|¿Qué sabor de turrón se inventaría @?|¿Qué dibujo llevaría el jersey navideño de @?|¿Qué canción pondría @ después de las campanadas?|¿Qué consejo da @ aunque nadie se lo pida?|¿Qué recuerdo de Navidad le hace más gracia a @?|¿Qué es lo que más echa de menos @ cuando se acaban las vacaciones?|¿Qué juguete antiguo volvería a pedir @?|¿Qué nombre le pondría @ a un reno?'),
/* reto: listas de las que salen cinco sin sudar */
reto:L('dulces de Navidad|villancicos|palabras de un villancico|cosas que hay en un belén|figuras y animales de un belén|adornos del árbol de Navidad|cosas que se hacen en Nochebuena|cosas que se hacen en Nochevieja|cosas que se hacen el día de Reyes|cosas que se ven en una cabalgata|platos típicos de Navidad|sabores de turrón|cosas que se piden en la carta a los Reyes|juguetes que caben en un calcetín|juguetes que necesitan pilas|juguetes de cuando los abuelos eran pequeños|regalos que huelen bien|regalos para una abuela|regalos para un cuñado|regalos que no gustan a nadie|cosas imposibles de envolver|películas de Navidad|frases de cuñado sabelotodo|temas de los que un cuñado siempre sabe más que tú|cosas que dice una abuela para que comas más|cosas que dicen los mayores a los niños en Navidad|cosas que dicen los niños en un viaje largo|cosas que se dicen al abrir un regalo|cosas que se dicen justo después de las uvas|propósitos de Año Nuevo|deseos para el año que viene|juegos para la sobremesa|cosas que pasan en una sobremesa larga|cosas que acaban debajo de la mesa en Nochebuena|cosas que se manchan en una cena familiar|cosas que hay encima de la mesa en Nochebuena|cosas que hay en un cotillón de Nochevieja|instrumentos para tocar villancicos|cosas que brillan en Navidad|cosas que hay en una calle en Navidad|cosas que se hacen con nieve|cosas que lleva un muñeco de nieve|ropa para salir a la nieve|cosas que llevaría un trineo|cosas que se comen con chocolate caliente|frutas y frutos secos de Navidad|parientes: tío, prima y todos los demás|nombres de abuelas y abuelos de antes|motivos para discutir jugando al parchís|cosas que se llevan en el coche para volver a casa por Navidad|sitios donde esconder el último polvorón|cosas que caben en una caja de zapatos|cosas que hacen los primos cuando se juntan|cosas que se oyen en una casa llena de gente|cosas rojas de Navidad|cosas verdes de Navidad|cosas blancas de Navidad|dibujos para un jersey navideño|cosas que haría un camello en tu salón|cosas redondas de Navidad|razones para repetir roscón'),
excusa:L('no cantar un villancico|no fregar después de cenar|comerte el último polvorón|no ponerte el jersey que te han regalado|levantarte de la mesa antes del postre|no jugar otra partida de parchís|no dar la razón a un cuñado|repetir roscón|no salir en la foto familiar|no comerte las uvas a tiempo|no sentarte en la mesa de los niños|quedarte con la figurita del roscón|no bailar con la tía abuela|dejar el árbol puesto hasta febrero').map(s=>'excusas para '+s),
lugar:L('una cena de Nochebuena|una cabalgata|un belén|una fiesta de Nochevieja|una juguetería en Navidad|un mercadillo navideño|una cocina el día de Navidad|la carroza de un rey mago|el taller de los juguetes de Laponia|la casa de los abuelos|el salón la mañana de Reyes|un coche camino del pueblo').map(s=>'cosas que hay en '+s),
letra:['ABCGLMNPRST','cosas de Navidad','ABCGLMPST','regalos','ABCHLMPST','cosas para una cena de Nochebuena'],
/* ¿quién de nosotros? */
quien:L('se come el último polvorón y disimula|canta los villancicos más alto|se sabe todos los villancicos, pero mal|explica cómo se corta bien el jamón|dice «eso lo hago yo más barato»|dice «ya te lo dije yo»|sabe siempre un atajo mejor que el del GPS|da consejos que nadie ha pedido|pone más comida en el plato aunque digas que no|guarda las sobras para una semana|se atraganta antes con las uvas|se come las uvas antes de tiempo|se duerme en la sobremesa|llega tarde a la cena de Nochebuena|se levanta antes el día de Reyes|sacude los regalos para adivinar qué son|guarda el papel de regalo para otro año|lleva el jersey navideño más feo con más orgullo|tarda dos horas en montar un juguete|pierde la primera pieza del puzle|protesta si pierde al parchís|cambia las reglas del juego a mitad de partida|cuenta la misma anécdota todos los años|hace la foto familiar y corta media cabeza|pondría un dinosaurio en el belén|se quedaría con todos los caramelos de la cabalgata|hablaría con un camello durante una hora|repetiría roscón tres veces|esconde el haba para no pagar el roscón|empieza ya a pensar en la cena durante la comida|monta el árbol en octubre|dejaría el árbol puesto hasta el verano|se enreda con las luces del árbol|haría el muñeco de nieve más raro|sería el mejor ayudante en el taller de Laponia|se quedaría dormido alguien en su hombro|cumple sus propósitos de Año Nuevo|olvida sus propósitos el dos de enero|escribiría la carta más larga a los Reyes|se mete en la cocina a probarlo todo|se escaquea a la hora de recoger|reparte el turrón y se queda el trozo grande|organiza los juegos de la sobremesa|haría llorar de risa a toda la mesa|arregla las cosas con cinta adhesiva|dice que está lleno y vuelve a por postre|propone salir a pasear con frío|llora con los anuncios de Navidad|da el discurso antes de cenar|se queda hablando media hora en la puerta al despedirse|mete más cosas en el maletero para volver a casa|pregunta más veces «¿falta mucho?»|sería capaz de tocar un villancico con una botella y una cuchara|gana siempre a adivinar el año de una canción').filter(s=>!/hombro|está lleno/.test(s)),
hace:L('se pondría a cantar un villancico|se dormiría con la boca abierta|se comería lo que sobra|daría una lección que nadie ha pedido|se mancharía la ropa nueva|haría reír a todo el mundo|se pelearía con un paquete imposible de abrir|sacaría el tema menos oportuno|haría cien fotos y no enviaría ninguna|se llevaría la contraria con un cuñado|contaría cómo era todo antes|se quedaría con el mejor sitio|perdería un guante|preguntaría cuándo se come|acabaría con purpurina en la nariz|querría irse a casa a los diez minutos|se quedaría hasta el final|pediría repetir').map(s=>s.replace('se llevaría la contraria con','le llevaría la contraria a')),
cuando:L('en la cena de Nochebuena|en la comida de Navidad|en la cabalgata de Reyes|durante las campanadas|la mañana de Reyes|en un belén viviente|en la cola para ver las luces|en un mercadillo navideño|en la función de Navidad del colegio|en la pista de hielo|en el taller de Laponia|en la sobremesa de Navidad|en el viaje de vuelta a casa por Navidad|comprando el árbol|en el sorteo de la Lotería|merendando roscón').map(s=>s),
belen:L('la estrella|el ángel|el burro|el buey|la oveja que se escapa|el pastor que se duerme|el camello|la lavandera|el posadero que dice que no hay sitio|el herrero|la gallina|el árbol del fondo|la persona que explica a todos cómo hacerlo mejor|el pato del estanque'),
encargo:L('el asado de Nochebuena|las uvas de toda la familia|la bandeja de los turrones|las luces del árbol|la música de Nochevieja|el belén|el último trozo de roscón|la foto familiar|los caramelos de la cabalgata|el décimo premiado|un camello de verdad|el trineo|la mesa de los niños|el parchís cuando hay pelea|la lista de la compra de Nochebuena|el mando de la tele durante las campanadas'),
aguanta:L('sin probar el turrón|sin abrir un regalo|escuchando el mismo villancico|en una sobremesa|con un jersey que pica|sin llevar la contraria a un cuñado|sin mirar el móvil en Nochebuena|jugando al parchís|haciendo cola para ver la cabalgata|sin comer polvorones|montando un puzle de mil piezas|sin preguntar qué hay de postre|desenredando luces|en la mesa de los niños'),
/* bicho raro: palabras sueltas y personajes en sitios navideños */
bicho:L('turrón|polvorón|mazapán|peladilla|roscón|uvas|campanadas|villancico|pandereta|zambomba|belén|pastor|camello|reno|trineo|muñeco de nieve|copo de nieve|bola de nieve|árbol de Navidad|bola de Navidad|espumillón|estrella|calcetín|chimenea|regalo|papel de regalo|lazo|cabalgata|carroza|caramelos|paje|corona|oro|incienso|mirra|carbón dulce|carta a los Reyes|Papá Noel|Reyes Magos|Nochebuena|Nochevieja|Lotería de Navidad|cotillón|matasuegras|serpentina|confeti|gorro de lana|guantes|jersey navideño|langostino|sopa|canelones|pavo|cordero|chocolate caliente|galleta de jengibre|sobremesa|parchís|foto familiar|cuñado|abuela|primos|tía abuela|sofá cama|maletero lleno|amigo invisible|Cascanueces|Grinch|elfo|Laponia|Polo Norte|luces de Navidad|mercadillo navideño|flor de Pascua|muérdago|pista de hielo|haba del roscón|propósito de Año Nuevo|piñata|circo|vela|calendario de Adviento|mandarina'),
raro:L('un reno|un camello|un pastor|un elfo|un muñeco de nieve|un cuñado|una abuela|un pavo|un paje|un pingüino|un robot|un dinosaurio|un pirata|un astronauta|un vaquero|un mago|una oveja|un extraterrestre|un vikingo|un superhéroe|una tía abuela|un bebé|un cocodrilo|un unicornio'),
sitio:L('en un belén|en la cabalgata|en la cena de Nochebuena|en un trineo|en una pista de hielo|en la cola de la Lotería|en las campanadas|en una carroza|en una juguetería|en la mesa de los niños|en el sofá cama|en un árbol de Navidad|en una chimenea|en un coro de villancicos|en un mercadillo navideño|en la foto familiar|en el maletero del coche|en una partida de parchís|en un roscón gigante'),
/* cifras contrastadas en dos fuentes o de regla conocida: pregunta | cifra | nota */
cerca:F(`
¿Cuántas uvas se comen en Nochevieja?|12
¿Cuántas noches pasan desde Nochebuena hasta la noche de Reyes?|12|Del 24 de diciembre al 5 de enero
¿Cuántos domingos tiene el Adviento?|4
¿Cuántas puntas tiene casi siempre un copo de nieve?|6
¿Qué día de enero se celebran los Reyes?|6
¿Cuántos segundos pasan entre una campanada y la siguiente en la Puerta del Sol?|3|~
¿Cuántas bolas hay en el bombo grande de la Lotería de Navidad?|100000|Del 00000 al 99999
¿Cuántas bolas hay en el bombo pequeño, el de los premios, de la Lotería de Navidad?|1807
¿Cuántas bolas de la pedrea hay en la Lotería de Navidad?|1794
¿Cuántos gramos pesa una bola de la Lotería de Navidad?|3
¿Cuántos milímetros mide una bola de la Lotería de Navidad?|18
¿Cuántos décimos tiene un billete de la Lotería de Navidad?|10
¿Qué número fue el Gordo de Navidad de 2026?|11076
¿En qué año cantaron por primera vez los niños de San Ildefonso en un sorteo de lotería?|1771
¿En qué año cantaron por primera vez las niñas en la Lotería de Navidad?|1984
¿Desde qué año sale sin faltar la cabalgata de Reyes de Alcoy, la más antigua de España?|1885|Hay noticias de ella desde 1866
¿En qué año retransmitió la tele en directo las campanadas por primera vez en España?|1962
¿En qué año montó san Francisco el primer belén viviente, en Italia?|1223
¿En qué año se cantó por primera vez «Noche de paz», en Austria?|1818
¿En qué año se publicó «Jingle Bells»?|1857
¿En qué año cantó Raphael por primera vez «El tamborilero»?|1965
¿En qué año salió la canción «Feliz Navidad», de José Feliciano?|1970
¿En qué año se compuso «El tamborilero», que nació en inglés?|1941
¿En qué año se estrenó el ballet «El cascanueces»?|1892
¿En qué año se vendió la primera tarjeta de Navidad?|1843
¿En qué año empezó una base militar de Estados Unidos a seguir por radar el trineo de Papá Noel?|1955
¿Desde qué año regala Noruega un árbol de Navidad gigante a la ciudad de Londres?|1947
¿En qué año pusieron los obreros el primer árbol de Navidad del Rockefeller Center de Nueva York?|1931
¿En qué año se encendió por primera vez un árbol de Navidad con bombillas, en Nueva York?|1882
`).map(x=>{const[q,a,n]=x.split('|');return{q,a:+a,...(n?{n:n.replace('~',A)}:{})}})};
/* Para que acierte también quien tiene diez años */
BANK.facil=F(`
¿Cuántos planetas tiene el sistema solar?|8
¿Cuántos colores tiene el arcoíris?|7
¿Cuántos minutos dura un partido de fútbol, sin contar el descuento?|90
¿Cuántos jugadores de cada equipo hay en el campo en un partido de fútbol?|11
¿Cuántos jugadores de cada equipo hay en la pista en un partido de baloncesto?|5
¿Cuántos jugadores de cada equipo hay en la pista en un partido de balonmano, con el portero?|7
¿Cuántos jugadores de cada equipo hay en la pista en un partido de voleibol?|6
¿Cuántos aros tiene la bandera olímpica?|5
¿Cuántas patas tiene una hormiga?|6
¿Cuántas alas tiene una abeja?|4
¿Cuántos brazos tiene un pulpo?|8
¿Cuántas jorobas tiene un dromedario?|1
¿Cuántas horas tiene una semana?|168
¿Cuántos minutos tiene un día?|1440
¿Cuántos segundos tiene una hora?|3600
¿Cuántas semanas tiene un año?|52|~
¿Cuántos días tiene un año bisiesto?|366
¿Cuántos meses tienen 31 días?|7
¿Cuántos años tiene un siglo?|100
¿Cuántos lados tiene un hexágono?|6
¿Cuántas esquinas tiene un cubo?|8
¿Cuántos grados tiene un círculo entero?|360
¿A cuántos grados hierve el agua, al nivel del mar?|100
¿Cuántos centímetros tiene un kilómetro?|100000
¿Cuántos enanitos acompañan a Blancanieves?|7
¿Cuántos dálmatas hay en el título de la película de Cruella de Vil?|101
¿Cuántos ladrones había en el cuento de Alí Babá?|40
¿Cuántos cabritillos había en el cuento del lobo?|7
¿Cuántos deseos concede el genio de Aladdín?|3
¿Cuántas bolas de dragón hay que juntar en «Dragon Ball»?|7
¿Cuántas tortugas ninja hay?|4
¿Cuántas casas tiene el colegio Hogwarts?|4
¿Cuántos años tiene Bart Simpson?|10
¿Cuántos años tiene Lisa Simpson?|8
¿Cuántos dedos tiene en cada mano Homer Simpson?|4
¿Cuántas cuerdas tiene una guitarra española?|6
¿Cuántas líneas tiene un pentagrama?|5
¿Cuántas casillas tiene un sudoku normal?|81
¿Cuántas casillas tiene el tres en raya?|9
¿Cuántos peones tiene cada jugador al empezar una partida de ajedrez?|8
¿Cuántos puntos tiene la ficha más alta del dominó, el seis doble?|12
¿Cuántas cartas tiene una baraja francesa, sin comodines?|52
¿Cuántas monedas distintas de euro y céntimos hay?|8
¿Cuántas comunidades autónomas tiene España?|17
¿Cuántas patas suman tres perros y dos gallinas?|16
¿Cuántos lados tiene una señal de stop?|8
¿Cuántas ruedas suman cuatro coches y tres motos?|22
¿Cuántas letras tiene la palabra «supercalifragilisticoespialidoso»?|32
¿Cuántas letras tiene la palabra «sabelotodo»?|10
¿Cuántas vocales tiene la palabra «murciélago»?|5
¿Cuántos dedos hay en una mesa con diez personas, contando manos y pies?|200
¿Cuántos ojos hay en una mesa con doce personas?|24
¿Cuántos años tarda en repetirse un año bisiesto?|4|Casi siempre
¿Cuántos metros mide una pista de atletismo por la calle de dentro?|400
¿Cuántos cartones de una docena hacen falta para guardar 60 huevos?|5
¿Cuántos cuernos tienen en total cinco unicornios?|5
¿Cuántos minutos dura una clase de tres cuartos de hora?|45
¿Cuántas estrellas tiene la bandera de Estados Unidos?|50
¿Cuántas horas de diferencia hay entre la Península y Canarias?|1
`).map(x=>{const[q,a,n]=x.split('|');return{q,a:+a,...(n?{n:n.replace('~','Aproximado')}:{})}});
/* ---- Banco escrito a mano, el que sale primero. Lo de arriba queda de reserva para cuando se acabe ----
   Cada tema va en su apartado, para que no salgan dos del mismo seguidos.
   quien: pregunta | lo que le toca hacer a quien salga (se lee en la tele con el resultado, no da turrones) */
const TEMAS=(s,f)=>{const o={};let t='';F(s).forEach(l=>{if(l[0]==='#')o[t=l.slice(1)]=[];else o[t].push(f(l.split('|')))});return o};
BANK.nuevo={
/* cerca: nivel (1 fácil, 3 difícil) | pregunta | cifra | nota. Cada cifra está comprobada en una fuente */
cerca:TEMAS(`
#animales
1|¿Cuántos corazones tiene un pulpo?|3|Y ocho brazos para dar abrazos
1|¿Cada cuántos días baja del árbol un perezoso de tres dedos para ir al baño?|7|Aproximado: una vez a la semana. No tiene prisa
1|¿Cuántos ojos tiene una abeja?|5|Dos grandes a los lados y tres pequeños arriba
1|¿Cuántas horas al día puede dormir un koala?|20|Como máximo, más o menos
1|¿Cuántos brazos tiene un calamar, sin contar los dos tentáculos largos?|8
2|¿Cuántas vértebras tiene el cuello de una jirafa?|7|Las mismas que el tuyo, pero bastante más largas
2|¿Cuántos centímetros mide la lengua de una jirafa?|45|Aproximado. Y es de color negro
2|¿Cuántos kilómetros por hora alcanza un avestruz a la carrera?|70|Aproximado. Nadie corre más con dos patas
2|¿Cuántos meses dura el embarazo de una elefanta africana?|22|Aproximado
2|¿Cuántos años esperó el perro Hachiko a su dueño en la estación?|9|Más de nueve, en Tokio. Hoy tiene una estatua
2|¿Cuántos años vivió Creme Puff, la gata más vieja del mundo?|38|Y tres días
3|¿Cuántas patas tiene el milpiés con más patas que se ha encontrado?|1306|Vive bajo tierra, en Australia
3|¿Cuántos meses vivió Mike, un pollo de Estados Unidos, después de quedarse sin cabeza?|18|Le daban de comer con un cuentagotas
3|¿Cuántos kilos pesaba el corazón de una ballena azul que llegó a la costa?|180|Es el más grande que se conoce
3|¿Cuántos huevos puede poner una abeja reina en un solo día de primavera?|1500|Aproximado
#el cuerpo
1|¿Cuántos dientes de leche tiene un niño cuando le han salido todos?|20
1|¿Cuántos centímetros mide la lengua de una persona, contando lo que no se ve?|10|Aproximado. Podéis comprobarlo, pero sin regla
2|¿Cuántos huesos hay en una mano?|27
2|¿Cuántos centímetros medía Robert Wadlow, la persona más alta de la historia?|272
2|¿Cuántos años vivió Jeanne Calment, la persona más longeva de la historia?|122
3|¿Cuántos años le duró el hipo a Charles Osborne, el hombre del récord?|68|Se le quitó en 1990
3|¿Cuántas horas seguidas aguantó despierto Randy Gardner, un estudiante, en su récord?|264|Once días. No lo probéis en casa
3|¿Cuántos centímetros medía la melena más larga del mundo, la de Xie Qiuping?|563|5,627 metros. Empezó a dejársela larga en 1973, con 13 años
#la mesa
1|¿Cuántas uvas hacen falta para que tomen las campanadas 16 personas?|192|12 por cabeza, sin contar las que se caen
1|Si cenan 14 personas y cada una usa tres platos, ¿cuántos platos hay que fregar?|42|Buen momento para mirar a quien se escaquea
2|Si diez personas brindan todas con todas, ¿cuántos choques de copas hay?|45
3|Si ocho personas se dan dos besos, todas con todas, ¿cuántos besos suenan?|56|Hay 28 parejas, a dos besos cada una
2|¿En qué año nació el Chupa Chups?|1958|Es un invento español. El logo lo diseñó Dalí
3|¿En qué año abrió Botín, el restaurante de Madrid que tiene el récord del más antiguo del mundo?|1725
2|¿En qué año abrió el primer McDonald's de España, en la Gran Vía de Madrid?|1981
#juegos y palabras
1|¿Cuántos puntos suman todas las caras de un dado?|21|Las caras opuestas siempre suman 7
1|¿Cuántos cuadraditos de colores se ven en un cubo de Rubik?|54|Nueve por cada una de las seis caras
1|¿Cuántas letras tiene la palabra «esternocleidomastoideo»?|22|Es un músculo del cuello
1|¿Cuántas letras tiene la palabra «supercalifragilisticoespialidoso»?|32
1|¿Cuántas casillas tiene el juego de la oca?|63
2|¿Cuántas casillas numeradas tiene el parchís de toda la vida?|68
3|¿Cuántos puntos suman todas las fichas de un dominó?|168
3|¿De cuántos millones de maneras se pueden encajar seis piezas iguales de Lego, de ocho botones?|915|915.103.765, para ser exactos
3|¿Cuántas letras tiene el pueblo con el nombre más largo de Europa, en Gales?|58|Es Llanfairpwllgwyngyll… y sigue
3|¿Cuántos movimientos bastan para resolver cualquier cubo de Rubik, si lo haces perfecto?|20
#deporte
1|¿Cuántos años tenía Lamine Yamal cuando debutó con el primer equipo del Barça?|15
1|¿A cuántos centímetros del suelo está el aro de baloncesto?|305|Diez pies justos
2|¿En qué minuto marcó Iniesta el gol que ganó el Mundial de 2010?|116|En la prórroga, contra Países Bajos
2|¿Cuántos goles le metió España a Malta en el famoso partido de 1983?|12|Fue un 12 a 1
2|¿Cuántos años tenía Nadia Comaneci cuando le dieron el primer 10 de la gimnasia olímpica?|14|El marcador no sabía poner un 10 y puso 1,00
2|¿Cuántos centímetros saltó Javier Sotomayor en su récord de salto de altura?|245|Más alto que una puerta
2|¿Cuántos puntos metió Wilt Chamberlain en un solo partido de la NBA?|100
3|¿Cuántos goles hubo en el partido de fútbol con más goles de la historia, en Madagascar?|149|Se los metieron en propia puerta, como protesta
3|¿Cuántas horas duró el partido de tenis más largo de la historia?|11|11 horas y 5 minutos, repartidos en tres días
3|¿Cuántos años tardó Shizo Kanakuri en acabar la maratón que empezó en 1912?|54|Paró, se volvió a casa y le invitaron a terminarla en 1967
#España
1|¿Cuántas islas habitadas tiene Canarias?|8|La octava es La Graciosa
2|¿Cuántos metros se corren en un encierro de San Fermín?|875
2|¿Cuántos metros mide el Teide?|3715
2|¿Cuántas pesetas eran un euro?|166.386
2|¿Cuántos episodios tiene «Verano azul»?|19
2|¿En qué año salió de la fábrica el primer Seat 600?|1957
2|¿En qué año empezó a circular el primer AVE, de Madrid a Sevilla?|1992
3|¿Cuántas rampas hay que subir para llegar a lo alto de la Giralda?|35|Anchas y sin escaleras, para poder subir a caballo
3|¿Cuántas torres dibujó Gaudí para la Sagrada Familia?|18
3|¿Cuántos capítulos tiene «Don Quijote de la Mancha», sumando las dos partes?|126|52 en la primera y 74 en la segunda
#cine y tele
1|¿Cuántos centímetros mide Pikachu?|40
1|¿Qué número tiene Pikachu en la Pokédex?|25
1|¿Cuántas gemas del infinito busca Thanos en las películas de Marvel?|6
1|¿Cuántas películas de Harry Potter hay?|8|Y siete libros: el último se partió en dos
1|¿Cuántos años duerme la Bella Durmiente en el cuento?|100
2|¿Cuántos años tenía Yoda, el de «Star Wars»?|900
2|¿Cuántos episodios tiene «Heidi», la de dibujos?|52
2|¿En qué año empezó «Los Simpson»?|1989|El primer episodio fue uno de Navidad
#música
2|¿Cuántas semanas estuvo «Macarena» de número uno en Estados Unidos?|14
2|¿En qué año tocaron los Beatles en la plaza de toros de Las Ventas?|1965
3|¿Cuántos segundos dura «Bohemian Rhapsody», de Queen?|355|5 minutos y 55 segundos
3|¿En qué año cantó Massiel el «La, la, la»?|1968|Y ganó Eurovisión
#ahora y antes
1|¿Cuántos jugadores caben como máximo en una partida de Fortnite Battle Royale?|100
1|¿Cuántas letras cabían como máximo en un tuit al principio?|140
2|¿Cuántos segundos dura el primer vídeo que se subió a YouTube?|19|Sale un chico en el zoo, delante de los elefantes
2|¿Cuántos gramos pesaba el Nokia 3310?|133
2|¿Cuántas horas tardaba en cargarse el primer móvil que se vendió?|10|Aproximado. Y daba para media hora de charla
2|¿Cuántos segundos duró el primer vuelo en avión de los hermanos Wright?|12
3|¿En qué año se envió el primer SMS de la historia?|1992|Decía «Feliz Navidad», en inglés
3|¿En qué año se hizo la primera llamada desde un móvil por la calle?|1973|En Nueva York
#el mundo
1|¿En qué año pisó la Luna una persona por primera vez?|1969
2|¿Cuántos amaneceres se ven en un día desde la Estación Espacial Internacional?|16|Aproximado: da una vuelta a la Tierra cada hora y media
2|¿Cuántas horas dura un día en Júpiter?|10|Aproximado
2|¿Cuántas bolas de golf golpeó un astronauta en la Luna?|2|Fue Alan Shepard
2|¿Cuántos metros mide la Estatua de la Libertad, con pedestal y antorcha?|93
3|¿Cuántos minutos duró la guerra más corta de la historia, entre Inglaterra y Zanzíbar?|38|Entre 38 y 45, según quién lo cuente
3|¿Cuántos años duró la guerra de los Cien Años?|116
3|¿Cuántos juguetes de baño cayeron de un barco al Pacífico en 1992?|28800|Patos, castores, tortugas y ranas. Fueron saliendo por playas de medio mundo
3|¿Cuántos escalones tiene la Torre Eiffel, de abajo arriba del todo?|1665
3|¿Cuántos minutos tardó en hundirse el Titanic desde que chocó?|160|Dos horas y cuarenta minutos
#¿en serio?
1|¿Cuántos segundos dura cada cabezada de un pingüino barbijo?|4|Da más de diez mil al día, sin dejar de vigilar el huevo
1|¿Cuántos habitantes tenía en 2010 Monowi, un pueblo de Estados Unidos?|1|Elsie: la alcaldesa, la bibliotecaria y la tesorera
1|¿Cuántas manzanas pesa Hello Kitty, según sus creadores?|3|Y de alta mide cinco manzanas
1|¿Cuántos años tenía la niña a la que se le ocurrió el nombre de Plutón?|11|Se llamaba Venetia y se lo propuso a su abuelo desayunando
1|De cada cien gramos de pepino, ¿cuántos son agua?|95|Es casi un vaso con cáscara
2|¿Cuántos meses dura la memoria de un pez de colores, como poco?|3|Lo de los tres segundos es mentira
2|¿Cuántos segundos dura el récord del vuelo de pasajeros más corto del mundo, entre dos islas escocesas?|53|Se tarda más en encontrar el cinturón
2|¿Cuántos planetas como la Tierra caben en fila entre la Tierra y la Luna?|30|Casi todo el mundo la imagina mucho más cerca
2|¿Cuántos planetas como la Tierra caben en fila de lado a lado del Sol?|109
2|¿Cuántos grados puede girar la cabeza un búho?|270|Tres cuartos de vuelta. No lo intentéis
2|¿Cuántos centímetros puede crecer la Torre Eiffel en verano?|15|Aproximado. El hierro se estira con el calor
2|¿En qué año nació la tortuga Jonathan, el animal de tierra más viejo que se conoce?|1832|Aproximado. Es más vieja que el teléfono y que la bombilla
2|¿Cuántos años llevaba en pie la Gran Pirámide cuando nació Cleopatra?|2500|Aproximado. Cleopatra nació más cerca de nosotros que de las pirámides
2|¿Cuántas toneladas pesa una nube blanca normal, de un kilómetro de lado?|500|Aproximado. Como unos cien elefantes, y ahí flotando
3|¿Cuántos años vive, como poco, el tiburón de Groenlandia más viejo que se ha estudiado?|272|Quizá pasaba de los 390
3|¿Cuántas veces por minuto puede latir el corazón de un colibrí?|1260|Más de veinte latidos por segundo
3|¿En qué año se fundó Nintendo?|1889|Hacía barajas de cartas. Es del mismo año que la Torre Eiffel
3|¿Cuántos árboles hay en el mundo por cada persona?|370|Aproximado: unos tres billones de árboles entre todos
#a pensar
1|¿Cuántos animales de cada clase metió Moisés en el arca?|0|El del arca era Noé
1|¿Cuántos meses del año tienen 28 días?|12|Todos. Casi todos tienen, además, alguno más
1|En una carrera adelantas a quien va en segundo lugar. ¿En qué puesto te quedas?|2|El primero sigue delante
1|¿Cuántas veces se escribe la cifra 9 contando del 1 al 100?|20|El 99 tiene dos
1|¿Cuántos trozos salen, como mucho, de una tarta con tres cortes rectos?|8|El tercero, tumbado, a media altura. Probadlo con el postre
1|Un nenúfar dobla su tamaño cada día y tapa el lago en 30 días. ¿Qué día tapaba la mitad?|29|Al día siguiente se dobla y ya está
2|Un ladrillo pesa un kilo más medio ladrillo. ¿Cuántos kilos pesa el ladrillo?|2|Medio ladrillo es un kilo
2|En un torneo con 64 equipos, quien pierde se va a casa. ¿Cuántos partidos hacen falta para tener campeón?|63|Cada partido elimina a uno, y hay que eliminar a 63
2|¿Cuántas veces al día se ponen una encima de otra las dos agujas del reloj?|22|No son 24: la pequeña también se mueve
2|¿Cuántas personas hacen falta para que lo más probable sea que dos cumplan años el mismo día?|23|¿Coincide alguien en esta mesa?
2|¿Cuántos años son mil millones de segundos?|32|Casi: 31 y ocho meses. Un millón son solo once días y medio
3|¿Cuántas veces habría que doblar un papel para que su grosor llegara a la Luna?|42|Cada vez es el doble. Lo malo es que con siete u ocho ya no hay quien lo doble
3|¿Cuántos cuadrados hay en un tablero de ajedrez, contando los de todos los tamaños?|204|64 pequeños, 49 de dos por dos, y así hasta el tablero entero
#Navidad
1|¿Cuántos duendes gamberros bajan de las montañas de Islandia, uno cada noche, antes de Navidad?|13|Uno se llama Portazos y otro, Roba Salchichas
1|¿Cuántas veces sale la palabra «Navidad» en la letra original de «Jingle Bells»?|0|Va de una carrera en trineo. De la Navidad, ni pío
1|¿Cuántos platos distintos manda la tradición en la cena de Nochebuena en Polonia?|12|Y dejan un sitio puesto, por si aparece alguien
1|Melchor, Gaspar y Baltasar caminan junto a sus tres camellos. ¿Cuántas piernas y patas hay en total?|18|Doce de camello y seis de rey
1|¿Cuántas patas suman los nueve renos de Papá Noel, contando a Rodolfo?|36
1|En un belén hay diez pastores. El gato los tira a todos menos tres. ¿Cuántos quedan de pie?|3|A todos menos tres. El gato, tan tranquilo
1|En una caja a oscuras hay diez bolas rojas y diez doradas. ¿Cuántas sacas para tener seguro dos del mismo color?|3|La tercera repite color a la fuerza
1|¿Cuántos años tarda en crecer un abeto de Navidad como los de casa?|7|Aproximado. Algunos necesitan quince
1|¿Cuántas horas antes que en la Península empieza el Año Nuevo en Nueva Zelanda?|12|Cuando aquí es mediodía de Nochebuena, allí ya es Navidad
1|Si 16 personas se escriben una felicitación todas a todas, ¿cuántas felicitaciones hay?|240|Quince cada una. Menos mal que hay grupo de la familia
2|Han puesto 60 cabras de paja gigantes en Gävle, Suecia, una por Navidad. ¿Cuántas han acabado rotas o quemadas?|41|Y eso que les pusieron cámaras y vigilantes
2|Si cinco primos pelan cinco mandarinas en cinco minutos, ¿cuántos minutos tardan cien primos en pelar cien?|5|Cada primo tarda cinco minutos en la suya
2|Un caracol trepa a un árbol de Navidad de 10 metros. Sube 3 de día y resbala 2 de noche. ¿Qué día llega arriba?|8|El octavo día sube tres, llega y ya no resbala
2|¿Cuántas bombillas llevaba el primer árbol de Navidad con luz eléctrica?|80|En 1882. Eran del tamaño de una nuez
2|¿Cuántos años tardó «All I Want for Christmas Is You» en ser número uno en Estados Unidos?|25|Salió en 1994 y lo logró en 2019
2|¿Cuántas semanas tardó Dickens en escribir «Cuento de Navidad», el del señor Scrooge?|6|Se publicó un 19 de diciembre y en Nochebuena ya no quedaban
2|¿Cuántos metros mide san José en el belén gigante de Alicante?|18|Son las figuras de belén más altas del mundo
2|¿Cuántos minutos dura «Cena para uno», una comedia que se repite cada Nochevieja en la tele alemana?|18|Se grabó en 1963 y la ponen en inglés
2|¿Cuántos metros mide el árbol de Navidad de luces que encienden en la ladera de un monte en Gubbio, Italia?|650|Como dos torres Eiffel, una encima de otra
2|¿En qué año dejó Marisa Naranjo a media España sin uvas por un lío con los cuartos?|1989|Dijo que empezaban las campanadas, y eran los cuartos
2|¿En qué año hicieron Martes y Trece lo de la empanadilla de Móstoles?|1985|En el especial de Nochevieja
3|¿Cuántos metros medía el árbol de Navidad cortado más alto de la historia, en Seattle?|65|En 1950. Le pusieron luces para avisar a los aviones
3|¿Cuántas horas pasan desde que estrena el año el primer lugar habitado del mundo hasta que lo estrena el último?|25|El primero es una isla que se llama Kiritimati: «Navidad»
3|¿Cuántos millones de copias se han vendido de «White Christmas», cantada por Bing Crosby?|50|Es el disco sencillo más vendido de la historia
3|¿Cuántos millones de cristalitos lleva la estrella del árbol del Rockefeller Center, en Nueva York?|3|Repartidos en 70 puntas
3|¿En qué año empezó en Oaxaca, México, el concurso navideño de figuras talladas en rábanos?|1897|Hacen belenes enteros de rábano
3|¿Desde qué año ve media Suecia los mismos dibujos del Pato Donald cada Nochebuena?|1960|A las tres de la tarde se para el país
3|¿En qué año pasaron la Nochebuena tres astronautas dando vueltas a la Luna?|1968|Los vio por la tele una de cada cuatro personas del mundo
3|¿En qué año salió por primera vez en la tele el calvo de la Lotería?|1998
3|¿En qué año se puso el primer árbol de Navidad de Madrid?|1870|La costumbre la trajo una princesa rusa, Sofía Troubetzkoy
1|¿Cuántos renos tiran del trineo de Papá Noel, contando a Rudolph?|9
1|¿Cuántas ventanitas tiene un calendario de Adviento que acaba en Nochebuena?|24
2|¿Cuántos regalos suman los del villancico inglés: uno el primer día, uno y dos el segundo, y así doce días?|364|Casi uno por cada día del año
3|¿Cuántos metros medía Olympia, una muñeca de nieve gigante que hicieron en Estados Unidos?|37|Aproximado. Como un edificio de doce pisos
3|¿En qué año tocaron unos astronautas «Jingle Bells» en el espacio?|1965|Con una armónica y cascabeles colados en la nave
3|¿En qué año pararon la guerra unos soldados para celebrar juntos la Navidad?|1914|En las trincheras de la Primera Guerra Mundial
3|¿En qué año se cantó por primera vez «Noche de paz», en Austria?|1818
3|¿En qué año dio la tele las campanadas por primera vez en España?|1962
`,([nv,q,a,n])=>({q,a:+a,nv:+nv,...(n?{n:n.replace('~','Aproximado')}:{})})),
quien:TEMAS(`
#mesa
¿Quién diría «yo no quiero postre» y luego sacaría su cuchara para probar el tuyo?|Que confiese a quién se lo hizo la última vez.
¿Quién convertiría tres sobras de la nevera en una cena de restaurante?|Que invente ahora mismo un plato con turrón y aceitunas.
¿Quién se levantaría de madrugada a por un trozo de la tarta de mañana?|Que cuente su mejor asalto nocturno a la nevera.
¿Quién echaría sal al café pensando que es azúcar y se lo bebería sin decir nada?|Que ponga la cara que pondría con el primer sorbo.
¿Quién se quedaría vigilando la última croqueta sin atreverse a cogerla?|Que señale a quien se la quitaría.
¿Quién diría «está buenísimo» con un plato que le ha salido raro al cocinero?|Que lo diga ahora, con mucha convicción.
¿Quién llevaría un táper a una boda, por si sobra algo?|Que diga qué se llevaría de la mesa de hoy.
¿Quién comería pizza con cuchillo y tenedor delante de un italiano?|Que salude en italiano, o en algo que suene parecido.
¿Quién inventaría un helado de fabada y lo vendería como algo moderno?|Que le ponga nombre al helado.
¿Quién montaría un puesto de limonada en la puerta de casa y tendría cola?|Que venda el primer vaso a alguien de la mesa.
#casa
¿Quién montaría un mueble sin mirar el dibujo y diría que las piezas que sobran son de regalo?|Que cuente qué mueble le salió torcido.
¿Quién hablaría con el robot aspirador como si fuera de la familia?|Que le ponga nombre al robot.
¿Quién buscaría las gafas por toda la casa con las gafas puestas?|Que cuente lo más tonto que ha buscado teniéndolo encima.
¿Quién escondería tan bien el mando de la tele que no lo encontraría ni en verano?|Que diga el mejor escondite de su casa, si se atreve.
¿Quién pondría una lavadora y sacaría toda la ropa de color rosa?|Que cuente qué prenda perdió para siempre.
¿Quién convertiría el salón en una cabaña con mantas y cojines?|Que decida quién puede entrar en la cabaña.
¿Quién guardaría un cable sin saber de qué es, por si acaso?|Que diga el trasto más raro que guarda.
¿Quién oiría un ruido por la noche e iría a mirar con una zapatilla en la mano?|Que enseñe cómo cogería la zapatilla.
¿Quién convencería a una planta medio seca de que vuelva a crecer?|Que le dedique unas palabras de ánimo a la planta.
¿Quién tendría en casa una habitación secreta detrás de una estantería?|Que diga qué habría dentro.
#viajes
¿Quién llegaría al aeropuerto cuatro horas antes, con bocadillos para todos?|Que diga de qué serían los bocadillos.
¿Quién se subiría al tren equivocado y acabaría pasándoselo mejor que nadie?|Que cuente la vez que más lejos acabó sin querer.
¿Quién metería en la maleta un paraguas, un bañador y un abrigo para dos días?|Que diga lo más inútil que ha llevado de viaje.
¿Quién pondría la mejor música para un viaje en coche de seis horas?|Que tararee la primera canción.
¿Quién se perdería en un laberinto de setos y diría que lo está disfrutando?|Que señale la salida con total seguridad.
¿Quién volvería de vacaciones hablando con el acento del sitio?|Que diga «feliz Navidad» con el acento que quiera.
¿Quién aguantaría más tiempo en una isla desierta con solo una cuchara?|Que explique para qué usaría la cuchara.
¿Quién montaría la tienda de campaña al revés y dormiría tan a gusto?|Que cuente la peor noche de camping, o la mejor.
¿Quién sacaría una foto de cada comida del viaje y ninguna del monumento?|Que enseñe la última foto de comida de su móvil.
¿Quién preguntaría «¿falta mucho?» antes de salir del garaje?|Que lo pregunte con la voz de cuando tenía cinco años.
#móvil
¿Quién mandaría al grupo de la familia un mensaje que era para otra persona?|Que cuente el peor mensaje que ha mandado por error.
¿Quién haría una videollamada enseñando solo la frente?|Que repita la postura, tal cual.
¿Quién mandaría un audio de siete minutos para decir que ya está llegando?|Que resuma su día en cinco segundos.
¿Quién contestaría a un mensaje de hace tres meses como si nada?|Que mire cuántos mensajes tiene sin leer.
¿Quién se haría famoso por un vídeo bailando con la fregona?|Que haga el primer paso del baile.
¿Quién discutiría con el GPS y además tendría razón?|Que dé la orden: «en la rotonda…».
¿Quién ganaría a un niño de doce años a su videojuego favorito?|Que rete a alguien de la mesa, para después de cenar.
¿Quién tendría la contraseña más larga del mundo y la olvidaría a los dos minutos?|Que diga qué es lo último que se le ha olvidado.
#de pequeños y de mayores
¿Quién convencería a toda la clase de que el examen era otro día?|Que cuente su mejor travesura del cole, si se puede contar.
¿Quién ganaría un concurso de saltar a la comba, ahora mismo?|Que dé tres saltos con una comba invisible.
¿Quién le contaría un cuento a un niño y se dormiría antes que el niño?|Que empiece un cuento: «Érase una vez un polvorón…».
¿Quién haría los mejores disfraces con una sábana y dos pinzas?|Que cuente su disfraz más recordado.
¿Quién aprendería a montar en monopatín a los ochenta años?|Que ponga postura de monopatín sin levantarse.
¿Quién organizaría la mejor guerra de almohadas?|Que elija a su equipo de tres personas.
¿Quién se sabría enteras las canciones de dibujos de cuando era pequeño?|Que cante la primera frase de una.
¿Quién coleccionaría algo rarísimo, como sobres de azúcar?|Que cuente qué coleccionaba, o qué colecciona.
¿Quién ganaría al escondite en esta casa?|Que mire a su alrededor y elija escondite.
#imagina
¿Quién daría de comer a un dinosaurio pensando que es un perro grande?|Que lo llame como se llama a un perro.
¿Quién se haría amigo del fantasma de una casa encantada?|Que diga de qué hablarían.
¿Quién sería el primero en probar un ascensor hasta la Luna?|Que diga a quién se llevaría.
¿Quién abriría la puerta prohibida de una película de miedo?|Que explique por qué la abriría.
¿Quién convencería a un dragón de que no eche fuego?|Que lo intente: el dragón es quien tiene a la derecha.
¿Quién pilotaría un ovni sin leer las instrucciones?|Que haga el ruido del ovni al despegar.
¿Quién acabaría dirigiendo una banda de piratas sin saber nadar?|Que dé la primera orden a la tripulación.
¿Quién viajaría al pasado y volvería solo con un bocadillo?|Que diga a qué año iría.
¿Quién ganaría un programa de cocina y daría las gracias a su sartén?|Que dé el discurso, de una frase.
¿Quién doblaría la voz de un burro en una película de dibujos?|Que nos deje oír una muestra.
¿Quién sería detective y resolvería el caso por pura casualidad?|Que diga quién se ha comido el último polvorón.
¿Quién haría reír a un guardia de esos que no pueden moverse?|Que lo intente con quien tiene enfrente.
¿Quién lanzaría un penalti a las nubes y lo celebraría igual?|Que celebre un gol, sin levantar mucho la voz.
¿Quién adoptaría una cabra y le pondría nombre de persona?|Que diga el nombre.
#a debate
¿Quién pediría la revancha aunque haya ganado?|Que pida la revancha de lo que quiera.
¿Quién ganaría una discusión sin tener ni idea del tema?|Que defienda durante diez segundos que los peces tienen frío.
¿Quién se colaría en una foto de unos desconocidos y saldría el mejor?|Que pose como en esa foto.
¿Quién devolvería un favor que nadie recuerda haberle hecho?|Que dé las gracias a alguien por algo pequeño.
¿Quién sabría volver a casa desde cualquier sitio, sin móvil?|Que señale el norte. Después lo miráis en el móvil.
¿Quién se reiría en el peor momento posible?|Que aguante diez segundos sin reírse mientras le miráis.
¿Quién guardaría mejor un secreto… durante una hora?|Que diga cuánto aguantó el último, sin contarlo.
¿Quién diría «yo controlo» justo antes del desastre?|Que cuente su último «yo controlo».
¿Quién se haría amigo del taxista antes del primer semáforo?|Que empiece la conversación.
¿Quién leería las instrucciones de un juego en voz alta, enteras y con notas a pie de página?|Que explique el parchís en cinco palabras.
¿Quién tendría un plan B, un plan C y un paraguas?|Que diga el plan B si se va la luz ahora mismo.
¿Quién daría la vuelta por no reconocer que se ha pasado la salida?|Que ponga una excusa digna.
#si pasara
¿Quién sobreviviría en una novela de misterio hasta la última página?|Que acuse a alguien, sin pruebas y con mucha seguridad.
¿Quién sería el primero en hacerse amigo de un robot y el primero en discutir con él?|Que hable como un robot en su próximo turno.
¿Quién abriría un museo de cosas que no sirven, y tendría visitas?|Que diga cuál sería la pieza estrella.
¿Quién acabaría siendo rey o reina de un país pequeñito por una confusión?|Que dicte su primera ley.
¿Quién encontraría un tesoro y perdería el mapa de vuelta?|Que diga dónde escondería un tesoro en esta casa.
¿Quién ganaría un combate de miradas a una gallina?|Que rete a quien tiene enfrente. Pierde quien parpadee.
¿Quién le daría conversación a una estatua viviente hasta que contestara?|Que haga de estatua hasta contar cinco.
¿Quién haría una entrada triunfal y se tropezaría con la alfombra?|Que haga la entrada triunfal, sin la alfombra.
¿Quién vendería arena en el desierto y daría garantía?|Que venda la servilleta que tiene delante.
¿Quién se despertaría en la Edad Media y a los dos días ya tendría apodo?|Que elija su apodo medieval.
#de toda la vida
¿Quién se sabe de memoria un número de teléfono de hace treinta años?|Que diga uno, si se acuerda. Las tres primeras cifras bastan.
¿Quién ganaría un concurso de tararear sintonías de la tele?|Que tararee una. A ver quién la acierta antes.
¿Quién contaría siempre la misma historia, y siempre un poco mejor?|Que la cuente en una frase. Seguro que os suena.
¿Quién arreglaría una tele antigua con un golpe bien dado?|Que enseñe el golpe, en el aire.
#Navidad
¿Quién convencería a toda la mesa de repetir postre y luego diría que está lleno?|Que convenza a la persona de al lado con una sola frase.
¿Quién se pondría a cortar jamón «como los profesionales» y sacaría tacos?|Que explique la técnica con mucha autoridad.
¿Quién llegaría a la cena con un táper vacío y muy buena intención?|Que diga qué plato se llevaría.
¿Quién guardaría la figurita del roscón y no diría nada hasta el postre del año que viene?|Que ponga ahora mismo cara de no haber sido.
¿Quién contaría los segundos entre campanada y campanada para comer uvas con método?|Que enseñe el método, con uvas invisibles.
¿Quién cantaría los números del Gordo mejor que los niños de San Ildefonso?|Que cante su número de la suerte.
¿Quién haría una figura de mazapán y le quedaría con forma de patata?|Que diga qué figura quería hacer.
¿Quién lloraría con un anuncio de Navidad y diría que es por la cebolla?|Que cuente el último anuncio que le llegó.
¿Quién se subiría a la carroza equivocada de la cabalgata y acabaría saludando?|Que salude como si llevara dos horas en la carroza.
¿Quién propondría «una partidita corta» a la una de la madrugada?|Que elija el juego y a su primera víctima.
¿Quién pondría villancicos en octubre sin ninguna vergüenza?|Que diga cuál pondría primero.
¿Quién montaría un belén con más atascos que una ciudad?|Que diga a quién pondría de guardia de tráfico.
¿Quién se comería el turrón duro sin miedo por sus dientes?|Que haga el ruido del turrón al partirse.
¿Quién acabaría la noche con el gorro, el espumillón y el matasuegras a la vez?|Que se ponga algo en la cabeza hasta la siguiente ronda.
¿Quién cantaría un villancico inventándose la mitad de la letra?|Que cante una frase, aunque sea inventada.
¿Quién pondría un dinosaurio en el belén y diría que siempre ha estado ahí?|Que diga qué figura añadiría.
¿Quién llegaría a la última campanada con ocho uvas en la boca?|Que diga su truco para las uvas.
¿Quién adivinaría un regalo solo con agitar la caja?|Que cuente el regalo que menos se esperaba.
¿Quién se quedaría hablando media hora en la puerta después de despedirse?|Que ensaye una despedida rápida. Hay cinco segundos.
¿Quién llevaría con más orgullo un jersey de renos con luces?|Que desfile hasta la puerta o que salude como una estrella.
¿Quién abriría los turrones «solo para ver si han salido buenos»?|Que diga cuál es el mejor, sin dudar.
¿Quién desenredaría las luces del árbol y acabaría con ellas puestas?|Que pose como un árbol durante tres segundos.
¿Quién haría trampas al bingo familiar y lo confesaría de la risa?|Que cante un número con mucho misterio.
¿Quién esconde mejor el último polvorón para que nadie lo encuentre?|Que mire a los ojos a la mesa y diga «yo no he sido».
¿Quién sería el paje real perfecto en una cabalgata?|Que lance un caramelo invisible.
¿Quién tocaría una botella de anís con una cuchara mejor que nadie?|Que marque el ritmo en la mesa y le seguimos.
¿Quién se pediría hacer de árbol en la función de Navidad y robaría el aplauso?|Que haga una reverencia. Aplauso para el árbol.
`,([q,m])=>({q,m})),
amigo:TEMAS(`
#dilemas
¿Qué preferiría @: hablar siempre cantando o andar siempre bailando?
¿Qué preferiría @: tener una casa de chocolate o una piscina de gelatina?
¿Qué preferiría @: un perro que habla o un gato que cocina?
¿Qué preferiría @: ir a cenar con un pirata o con un astronauta?
¿Qué preferiría @: oler siempre a ajo o a pescado?
¿Qué preferiría @: perder el móvil un día o quedarse un mes sin postre?
¿Qué preferiría @: dormir en un iglú o en una casa en un árbol?
¿Qué preferiría @: saber volar muy despacio o correr más que un coche?
¿Qué preferiría @: tener tres manos o tres ojos?
¿Qué preferiría @: vivir en el fondo del mar o en la Luna?
¿Qué preferiría @: que le persiga un pato enfadado o treinta hormigas educadas?
¿Qué preferiría @: ver el futuro o repetir un día del pasado?
¿Qué preferiría @: llevar zapatos de payaso o peluca verde durante una semana?
¿Qué preferiría @: ser invisible una hora o volar cinco minutos?
¿Qué preferiría @: tener cola de mono o orejas de conejo?
¿Qué preferiría @: ganar un mundial o salir en una película famosa?
¿Qué preferiría @: comer sopa con tenedor o filete con cuchara?
¿Qué preferiría @: que siempre sea verano o que siempre sea Navidad?
#en casa
En casa de @, ¿el papel higiénico cuelga por delante o por detrás?
Si suena el timbre sin esperar visita, ¿@ abre, mira por la mirilla o se esconde?
¿Cómo duerme @: boca arriba, boca abajo o de lado?
¿Qué hace @ con el despertador: se levanta a la primera o lo apaga y sigue?
¿@ dobla la ropa o tiene una silla para dejarla?
¿Qué canta @ en la ducha: algo en español, algo en inglés inventado o nada?
¿@ sabe siempre dónde están sus llaves: sí o no?
¿Qué tarea elegiría @: fregar los platos, planchar o limpiar los cristales?
Si aparece una araña, ¿@ la saca a la calle, pide ayuda o se muda?
¿Cuántas almohadas usa @ para dormir?
¿@ habla con las plantas, con los animales o con la tele?
¿Qué cajón tiene @ más desordenado: el de los calcetines, el de la cocina o todos?
¿@ se ducha por la mañana o por la noche?
¿Qué lado de la cama es el de @, mirando desde los pies: izquierda o derecha?
#en la mesa
¿Cómo le gusta la tortilla a @: con cebolla o sin cebolla?
¿Qué echa antes @ en el tazón: la leche o los cereales?
¿Qué le quitaría @ a una pizza: la piña, las aceitunas o nada?
¿Cómo se come @ el huevo frito: mojando pan primero o dejando la yema para el final?
¿Qué elige @ para siempre: solo dulce o solo salado?
¿Qué pide @ en una heladería: chocolate, vainilla, fresa u otro sabor?
Si solo queda una croqueta, ¿@ se la come, la parte o la ofrece?
¿Qué parte del pan prefiere @: la corteza o la miga?
¿Cuál es la fruta favorita de @?
¿Qué se comería @ para desayunar todos los días de su vida?
¿Qué comida no se comería @ ni por un viaje gratis?
¿Con qué moja @ las patatas fritas: kétchup, mayonesa, las dos o nada?
¿@ prefiere cocinar o fregar?
¿@ se come el yogur a cucharadas grandes o rebaña hasta la tapa?
¿Qué plato pediría @ si hoy cocinara su abuela, o como lo hacía su abuela?
#así es
¿Qué da más miedo a @: los payasos, las alturas o las cucarachas?
¿@ llega pronto, en punto o «ya estoy saliendo»?
¿Qué hace @ cuando pierde a un juego: se ríe, pide la revancha o revisa las reglas?
¿@ llora con las películas: sí, no o «es que me ha entrado algo en el ojo»?
¿Qué animal sería @: un gato, un perro, un búho o un mono?
¿Qué estación del año elegiría @?
¿Qué color se pone más @?
¿Qué haría @ en un karaoke: cantar antes que nadie, esconderse o hacer los coros?
¿Qué superpoder elegiría @: volar, ser invisible o parar el tiempo?
¿Qué haría @ en una casa encantada: ir delante, ir detrás o esperar fuera?
¿Qué tiene @ más en el móvil: fotos, juegos o mensajes sin leer?
¿Qué emoji usa más @?
¿@ baila en las bodas: desde el principio, si le obligan o jamás?
¿Qué se le da mejor a @: contar chistes, guardar secretos o hacer regalos?
Si @ pierde el autobús por un segundo, ¿corre detrás, se ríe o culpa al autobús?
¿Dónde se sienta @ en un avión: ventana, pasillo o donde sirvan antes?
¿Qué trabajo probaría @ por un día: bombero, chef, piloto o cuidar pandas?
¿Qué montaña rusa elige @: la que da la vuelta, la infantil o el banco para guardar los abrigos?
¿A qué época viajaría @: a los dinosaurios, a los romanos o al futuro?
¿Qué asignatura se le daba, o se le da, mejor a @?
¿Qué palabra o frase repite más @?
¿A quién de esta mesa llamaría @ si se quedara fuera de casa en pijama?
¿Con quién de esta mesa se iría @ a dar la vuelta al mundo?
¿A quién de esta mesa pediría @ que le escogiera la ropa?
#Navidad
¿Qué turrón elige @: blando, duro, chocolate o ninguno?
¿Qué le gusta más a @: abrir un regalo o ver la cara de quien lo abre?
¿Cómo abre @ los regalos: con cuidado o rompiendo el papel?
¿Cuántas uvas se come @ a tiempo en Nochevieja?
¿Qué prefiere @: Nochebuena, Nochevieja o Reyes?
¿Quién sería @ en un belén: pastor, ángel, burro o el que pregunta dónde está el baño?
Si toca cantar un villancico, ¿@ canta, mueve los labios o toca la pandereta?
¿Cuál es el villancico que mejor se sabe @?
¿Qué hace @ después de la cena de Nochebuena: jugar, cantar, recoger o dormir?
¿Qué prefiere @: una Navidad con nieve o una Navidad en la playa?
¿Qué le pasa más a @ en Navidad: comer de más, dormir de menos o hablar de más?
Si le regalan algo que no le gusta, ¿@ lo dice, disimula o se lo pone enseguida?
¿Qué rey mago es el favorito de @?
¿Qué hay en el roscón perfecto de @: nata, crema, chocolate o nada?
¿Qué pone antes @ en casa: el árbol, el belén o ya veremos?
¿Qué juego de mesa elige @ para esta noche: parchís, cartas, bingo u otro?
`,x=>x[0]),
reto:TEMAS(`
#para reír
cosas que no querrías oírle a tu dentista
cosas que no se deben decir en una boda
cosas que gritarías si ganaras un mundial
nombres para una cabra
nombres para un barco pirata
nombres de grupo de música que suenen a desastre
excusas para no salir a bailar
excusas para llegar tarde que no se cree nadie
cosas que haría un perro si supiera hablar
cosas que diría tu móvil si pudiera quejarse
cosas que no meterías en una lavadora
cosas que no se pueden hacer con guantes de boxeo
cosas que dirías si aparece un elefante en el salón
sabores de helado que nadie compraría
cosas que harías si fueras invisible una hora
cosas que le enseñarías a un extraterrestre
superpoderes que no sirven para nada
motivos por los que ladra un perro a las tres de la mañana
#en casa
cosas que hay debajo de un sofá
cosas que se pierden siempre en casa
cosas que suenan en una casa por la noche
cosas que se guardan «por si acaso»
cosas que hay en un cajón desastre
cosas que dice una madre o un padre cada día
cosas que dicen los abuelos
frases que se dicen al entrar en casa
cosas que se arreglan con cinta adhesiva
cosas que hay en una nevera y nadie se come
cosas que se hacen cuando se va la luz
cosas que se hacen en pijama
cosas que caben en una mano
#comida
cosas que se comen con las manos
cosas que se mojan en leche o en café
cosas que crujen al comerlas
comidas que manchan muchísimo
comidas que huelen de lejos
comidas que se comen en la calle
cosas que se comen en un cumpleaños
#mundo animal y calle
animales más pequeños que una mano
animales que dan miedo a los mayores
animales que salen en películas de dibujos
sonidos que hacen los animales
cosas que vuelan
cosas que hay en un parque
cosas que se ven desde la ventanilla de un tren
cosas que hacen mucho ruido
cosas que pesan más que tú
deportes en los que no hace falta una pelota
#cine, tele y música
películas de dibujos animados
personajes de cuentos
malos de película o de dibujos
canciones que se sabe todo el mundo
canciones para un viaje en coche
cantantes que conoce hasta tu abuela
programas de la tele, de ahora o de antes
series de la tele, de ahora o de antes
animales famosos del cine, la tele o los cuentos
dibujos animados, de ahora o de antes
#antes y ahora
juegos de recreo
juguetes de toda la vida
cosas que existían cuando los abuelos eran pequeños
cosas que no existían cuando los abuelos eran pequeños
cosas que hacíamos antes de tener móvil
cosas que se hacen con un móvil, además de llamar
palabras que dicen los jóvenes
palabras que dicen los abuelos
cosas que tendrá una casa del futuro
cosas que has aprendido fuera del colegio
nombres de persona de toda la vida
#dos veces buenas
cosas que tienen dientes y no muerden
cosas que tienen patas y no andan
cosas que tienen ojos y no ven
cosas que se rompen sin tocarlas
cosas que suben y bajan
cosas que cuanto más se usan, más gastadas están
cosas que se abren sin llave
cosas que se pueden perder y no se pueden tocar
cosas que solo se usan una vez
cosas que llevan agua y no son bebida
cosas que son mejores al día siguiente
cosas que se hacen con los ojos cerrados
cosas que se dicen en voz baja
#con guasa
cosas que un gato piensa de ti
mentiras que se dicen por educación
cosas que se dicen al perro y no a las personas
cosas que harías si midieras diez centímetros
motivos para volver a casa a los dos minutos de salir
cosas que no se deben hacer en un ascensor
trabajos que no existían hace cincuenta años
ruidos que hace un coche viejo
cosas que se dicen mientras se busca aparcamiento
cosas que un pirata llevaría en la mochila del cole
titulares de periódico sobre esta cena
nombres para un robot que friega
excusas de un portero al que le han metido diez goles
#Navidad
cosas que diría la mula del belén si hablara
cosas que no caben en un calcetín
cosas que se dicen cuando el regalo no gusta
cosas que haría un reno el 7 de enero
maneras de decir que no quieres más turrón
cosas que se pueden meter en un roscón, además de la figurita
cosas que hace un camello mientras los Reyes descansan
cosas que se caen al suelo en una cena con niños
nombres para un pavo que se ha librado de la cena
frases que se oyen cuando se monta el árbol
cosas que se quedan enredadas con las luces del árbol
cosas que se hacen con el papel de regalo usado
sonidos de la Nochevieja
cosas que se encuentran al recoger la mesa de Nochebuena
cosas que se oyen en una cena de Nochebuena
figuras de un belén
adornos de un árbol de Navidad
dulces de Navidad
cosas que se hacen el día de Reyes
frases que se dicen al abrir un regalo
regalos que no se pueden envolver
regalos que caben en un zapato
cosas que hace un cuñado en una cena
temas de los que sabe muchísimo un cuñado
cosas que se dicen justo después de las uvas
propósitos de Año Nuevo
cosas que se ven en una cabalgata
cosas que lleva puestas un muñeco de nieve
sitios donde esconder un polvorón
`,x=>x[0]),
bicho:TEMAS(`
#planes
siesta|karaoke|escondite|mudanza|picnic|acampada|guerra de almohadas|cumpleaños|excursión del colegio|fiesta de pijamas|atasco|cola del baño|foto de grupo|barbacoa|bañarse en la playa|montaña rusa|casa encantada|cine de verano|partido de fútbol|examen
#cosas
paraguas|despertador|mando de la tele|calcetín perdido|espejo|globo|cometa|maleta|almohada|tirita|semáforo|escalera|chicle|zapatillas de estar por casa|gafas de sol|papel higiénico|llaves|linterna|bufanda|silbato
#comida
croqueta|tortilla de patatas|churros|palomitas|helado|huevo frito|sandía|espaguetis|queso|bocadillo|limón|sopa de la abuela|algodón de azúcar|patatas fritas|pizza|gazpacho|tarta de cumpleaños|plátano
#animales
pingüino|jirafa|pulpo|caracol|loro|mosquito|gato|camaleón|gallina|burro|delfín|canguro|murciélago|erizo|perezoso|hormiga|dinosaurio|tiburón
#gente
mago|astronauta|pirata|árbitro|bombero|bebé|vecino de arriba|payaso|dentista|superhéroe|fantasma|robot|bruja|portero de fútbol|profesora|detective|socorrista|vampiro
#sitios
ascensor|biblioteca|aeropuerto|piscina|zoo|castillo|peluquería|isla desierta|iglú|submarino|supermercado|circo|sala de espera|parque acuático|museo|feria|camping|gasolinera
#Navidad
las doce uvas|árbol de Navidad|muñeco de nieve|roscón de Reyes|villancico|trineo|cabalgata|amigo invisible|belén|jersey de renos|pandereta|polvorón|mesa de los niños|papel de regalo|cuñado|camello|sobremesa|bola de nieve
`,x=>x)
};
for(const k in BANK.nuevo.bicho)BANK.nuevo.bicho[k]=BANK.nuevo.bicho[k].flat();/* van varias por línea */
return BANK})();
