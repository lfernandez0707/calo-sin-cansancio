/* ================= PREGUNTAS CON TRAMPA: las del reto de la isla =================
   Trampa.saca() → {q, op:[4 textos ya barajados], a: índice de la buena, n: explicación de una línea}.
   Ni «a» ni «n» deben ir a los móviles hasta que se destape.
   No repite ninguna hasta agotar el banco (lo recuerda este aparato, en calo-trampa) ni saca dos seguidas del mismo tipo.
   Para añadir una, una línea: tipo|pregunta|la buena|la falsa que viene a la cabeza|otra falsa|otra falsa|explicación.
   Cada dato está comprobado en una fuente o con un cálculo: no se añade ninguno a ojo. Después, node pruebas/trampa.cjs. */
const Trampa=(()=>{
 const BANCO=`
logica|Había 17 croquetas en la bandeja y han volado todas menos nueve. ¿Cuántas quedan?|9|8|17|0|Todas menos nueve: quedan nueve
logica|Un hombre sin hermanos señala una foto y dice: «El padre de este es el hijo de mi padre». ¿Quién sale en la foto?|Su hijo|Él mismo|Su padre|Su sobrino|«El hijo de mi padre» es él. Si él es el padre, el de la foto es su hijo
logica|Anteayer Leo tenía 12 años y el año que viene cumplirá 15. ¿Qué día es su cumpleaños?|El 31 de diciembre|El 29 de febrero|El 1 de enero|El 6 de enero|Hoy es 1 de enero: ayer cumplió 13, este año cumple 14 y el que viene, 15
logica|Hay nueve bolas iguales, pero una pesa más. Con una balanza de dos platos, ¿cuántas pesadas bastan para dar con ella?|2|3|4|8|Tres contra tres y sabes en qué trío está; luego, una contra una
logica|Una moneda normal ha salido cara cinco veces seguidas. ¿Qué probabilidad hay de que ahora salga cruz?|Una de dos|Cinco de seis|Una de seis|Una de treinta y dos|La moneda no se acuerda de lo que ha salido antes
logica|Hay un premio tras una de tres puertas. Eliges una; quien lo sabe te abre otra, siempre vacía. ¿Qué te conviene?|Cambiar de puerta|Da lo mismo|Quedarte con la tuya|Tirar una moneda|La tuya acierta una de cada tres veces; la otra, dos de cada tres
logica|Los tomos I y II están en orden en la estantería. Una polilla va de la primera hoja del I a la última del II. ¿Qué agujerea?|Solo dos tapas|Los dos tomos enteros|El tomo II entero|El tomo I entero|Con el lomo hacia ti, la primera hoja del I toca con la última del II
logica|Un tren rápido sale de Madrid y uno lento, de Barcelona. Cuando se cruzan, ¿cuál está más cerca de Madrid?|Están igual de cerca|El rápido|El lento|El que salió antes|Si se cruzan, están en el mismo sitio
logica|Un barco flota en el puerto con diez peldaños de su escalera fuera del agua. La marea tapa dos por hora. ¿Cuántos ves a las tres horas?|10|4|6|8|El barco sube con la marea, y la escalera, con él
logica|En Cuenca llueve a medianoche. ¿Qué probabilidad hay de que luzca el sol justo 72 horas después?|Ninguna|La mitad|Una de tres|Casi toda|Volverá a ser medianoche
logica|En una carrera adelantas a quien va tercero. ¿En qué puesto vas ahora?|Tercero|Segundo|Cuarto|Primero|Le has quitado el sitio: ahora el tercero eres tú
logica|¿Cuántas caras tiene un lápiz hexagonal nuevo, sin sacarle punta?|8|6|7|12|Las seis de los lados y las dos de las puntas
logica|En un cajón a oscuras hay diez calcetines rojos y diez verdes. ¿Cuántos sacas para tener seguro un par rojo?|12|3|11|2|Con mala suerte, los diez primeros son verdes
logica|En la fila de clase, Nora es la quinta empezando por delante y la quinta por detrás. ¿Cuánta gente hay?|9|10|11|8|Cuatro delante, cuatro detrás y ella
logica|¿En cuántas hojas de papel de un libro están las páginas 15, 16, 40 y 41?|3|2|4|1|La 15 y la 16 comparten hoja. La 40 y la 41 se miran, pero son dos hojas
cuentas|Un gorro y una bufanda cuestan 22 € juntos. La bufanda cuesta 20 € más que el gorro. ¿Cuánto cuesta el gorro?|1 €|2 €|3 €|1,50 €|Gorro, 1 €; bufanda, 21 €. Si costara 2, la bufanda serían 22
cuentas|Te dan tres pastillas y tomas una cada media hora. ¿Cuánto tiempo pasa entre la primera y la última?|1 hora|1 hora y media|2 horas|45 minutos|Ahora, a la media hora y a la hora
cuentas|Cortas un tronco largo en diez trozos y cada corte te lleva un minuto. ¿Cuánto tardas?|9 minutos|10 minutos|11 minutos|5 minutos|Con el noveno corte ya hay diez trozos
cuentas|Un reloj tarda 5 segundos en dar las seis. ¿Cuántos segundos tarda en dar las doce?|11|10|12|9|Entre seis campanadas hay cinco huecos; entre doce, once
cuentas|Subes del primer piso al tercero en 20 segundos. A ese ritmo, ¿cuánto tardas del primero al sexto?|50 segundos|40 segundos|60 segundos|45 segundos|Del primero al tercero hay dos tramos; al sexto, cinco
cuentas|Una valla recta mide 100 metros y lleva un poste cada 10. ¿Cuántos postes tiene, contando los de las puntas?|11|10|12|9|Hay diez huecos y un poste más para cerrar
cuentas|Un abrigo de 100 € sube un 20 % y luego lo rebajan un 20 %. ¿Cuánto cuesta?|96 €|100 €|104 €|98 €|Sube a 120, y el 20 % de 120 son 24
cuentas|¿Cuántas pizzas de 20 cm de ancho hacen falta para comer lo mismo que con una de 40?|4|2|3|8|Es el doble de ancha y también el doble de larga
cuentas|¿Cuántos dados de 1 cm de lado caben en una cajita de 2 cm por cada lado?|8|4|2|6|Cuatro abajo y cuatro encima
cuentas|Vas al pueblo a 60 km/h y vuelves por el mismo camino a 30. ¿Cuál es tu velocidad media?|40 km/h|45 km/h|50 km/h|35 km/h|A la vuelta pasas el doble de tiempo, y ese tiempo cuenta más
cuentas|Divide 30 entre un medio y suma 10. ¿Cuánto da?|70|25|50|20|Dividir entre un medio es doblar: 60, más 10
cuentas|Suma de cabeza: 1.000 más 40, más 1.000, más 30, más 1.000, más 20, más 1.000, más 10|4.100|5.000|4.000|4.200|40, 30, 20 y 10 suman cien, no mil
cuentas|Tres gatos cazan tres ratones en tres minutos. ¿Cuántos gatos cazan cien ratones en cien minutos?|3|100|33|9|Esos tres cazan uno por minuto. En cien minutos, cien
cuentas|Una orquesta de 60 músicos toca una sinfonía en 70 minutos. ¿Cuánto tarda una de 120?|70 minutos|35 minutos|140 minutos|50 minutos|La sinfonía dura lo que dura
cuentas|Cien kilos de fresas son un 99 % agua. Se secan un poco y ya son un 98 %. ¿Cuánto pesan ahora?|50 kilos|99 kilos|98 kilos|90 kilos|Hay un kilo que no es agua. Para que sea el 2 %, el total son 50
cuentas|Ciñes la Tierra con una cuerda, le añades un metro y la separas igual por todas partes. ¿Cuánto se levanta?|16 centímetros|Menos que un pelo|Un milímetro|Un metro|Un metro entre dos veces pi. Con una naranja saldría lo mismo
cuentas|Doblas un papel por la mitad siete veces seguidas. ¿Cuántas capas quedan?|128|14|49|64|Se dobla cada vez: 2, 4, 8, 16, 32, 64 y 128
cuentas|Hoy te dan un céntimo; mañana, dos; pasado, cuatro, y siempre el doble. ¿Cuánto te dan el día 30?|Más de cinco millones de €|Unos 300 €|Unos 9.000 €|Unos 150.000 €|Exactamente, 5.368.709,12 €. Lo de doblar engaña
cuentas|Cuando Luis tenía 6 años, su hermana tenía la mitad. Ahora él tiene 70. ¿Y ella?|67|35|64|73|Se llevan tres años y se los llevarán siempre
cuentas|Una madre tiene 40 años y su hija, 10. ¿Dentro de cuántos años tendrá justo el doble que ella?|20|10|30|15|Tendrán 60 y 30
cuentas|Dos trenes a 100 km uno de otro se acercan a 50 km/h cada uno. Un pájaro va y viene entre ellos a 75 km/h. ¿Cuánto vuela hasta que se cruzan?|75 km|100 km|150 km|50 km|Los trenes tardan una hora en cruzarse, y el pájaro vuela esa hora
cuentas|A las tres y cuarto, ¿qué ángulo forman las dos agujas del reloj?|7,5 grados|0 grados|15 grados|30 grados|La pequeña ya ha andado un cuarto del camino hacia el 4
cuentas|¿Cuántas veces escribes un cero al apuntar los números del 1 al 100?|11|10|9|20|Uno por cada decena del 10 al 90, y dos del 100
cuentas|Empiezas un libro por la página 30 y lees hasta el final de la 50. ¿Cuántas páginas has leído?|21|20|19|22|La 30 también cuenta
cuentas|En un torneo de tenis hay 128 jugadores y quien pierde se va. ¿Cuántos partidos se juegan en total?|127|64|128|256|Cada partido elimina a uno, y hay que eliminar a 127
cuentas|Una mancha dobla su tamaño cada día y el día 40 cubre toda la pared. ¿Qué día cubría la mitad?|El 39|El 20|El 30|El 10|La mitad, doblada, es la pared entera: fue la víspera
cuentas|Un caracol sube por un pozo de 12 metros: 4 de día, y de noche resbala 3. ¿Qué día sale?|El noveno|El duodécimo|El décimo|El octavo|Tras ocho días está a 8 metros. El noveno sube 4 y sale
cuentas|¿Cuánta gente hace falta para que lo más probable sea que dos cumplan años el mismo día?|23|183|100|366|Con 23 personas salen 253 parejas posibles
cuentas|¿Cuántas veces al día se ponen las dos agujas del reloj una encima de otra?|22|24|12|48|La pequeña también se mueve, y en doce horas solo se juntan once veces
cuentas|Un jamón pesa 4 kilos más medio jamón. ¿Cuánto pesa el jamón?|8 kilos|6 kilos|4 kilos|12 kilos|Medio jamón son 4 kilos
cuentas|Compras una bici por 60 €, la vendes por 70, la recompras por 80 y la vendes por 90. ¿Cuánto ganas?|20 €|10 €|30 €|Nada|Pagas 140 y cobras 160
cuentas|Una gallina y media pone un huevo y medio en un día y medio. ¿Cuántos huevos pone una gallina en seis días?|4|6|9|3|Cada gallina pone un huevo cada día y medio
cuentas|Un tren de 1 km entra a 60 km/h en un túnel de 1 km. ¿Cuánto tarda en salir del todo?|2 minutos|1 minuto|3 minutos|30 segundos|Desde que entra el morro hasta que sale la cola recorre dos kilómetros
cuentas|Hace 20 minutos faltaba para las doce el triple de lo que falta ahora. ¿Qué hora es?|11:50|11:40|11:30|11:45|Faltan 10 minutos, y hace 20 faltaban 30
cuentas|Alguien nació en el año 10 antes de Cristo y murió en el 10 después de Cristo, el día de su cumpleaños. ¿Cuántos cumplía?|19|20|21|18|No hubo año cero: del 1 antes se pasa al 1 después
cuentas|¿Cuántos centímetros cuadrados hay en un metro cuadrado?|10.000|100|1.000|100.000|Son 100 filas de 100 cuadraditos
cuentas|El último año capicúa fue 2002. ¿Cuál es el siguiente?|2112|2222|2121|2020|Capicúa: se lee igual al revés. 2112 llega 110 años después
cuentas|Clara tiene tantos hermanos como hermanas. Su hermano Hugo tiene el doble de hermanas que de hermanos. ¿Cuántos son en total?|7|6|5|8|Cuatro chicas y tres chicos
cuentas|¿Cuántos dedos hay en diez manos?|50|100|20|10|Cien serían en veinte manos
mito|¿Qué construcción se ve a simple vista desde la Luna?|Ninguna|La Muralla China|Las pirámides de Egipto|El canal de Panamá|Desde allí solo se distinguen nubes, mares y continentes
mito|¿Qué guarda un camello en la joroba?|Grasa|Agua|Aire|Músculo|Es su despensa. El agua la lleva en la sangre y por el cuerpo
mito|¿Para qué mete la cabeza en un hoyo el avestruz?|Para mover los huevos|Para esconderse|Para buscar agua|Para dormir|El nido es un hoyo en el suelo, y gira los huevos con el pico
mito|¿Cuántas especies de murciélagos son ciegas?|Ninguna|Todas|La mitad|Una de cada diez|Todos ven. La mayoría, además, se guía por el eco
mito|¿Qué parte del cerebro usamos?|Todo|El 10 %|La mitad|El 30 %|Aunque no todo a la vez. Lo del 10 % es un bulo
mito|¿Cuántos rayos caen al año en el Empire State de Nueva York?|Más de veinte|Uno, como mucho|Ninguno|Más de mil|Un rayo puede caer muchas veces en el mismo sitio
mito|¿Cuánto medía Napoleón?|Casi 1,70|Poco más de 1,50|1,45|Casi 1,85|Para la Francia de su época no era bajo
mito|¿Qué adornaba los cascos de los vikingos?|Nada, eran lisos|Cuernos|Alas|Colas de caballo|Los cuernos se pusieron de moda con las óperas del siglo XIX
mito|¿Qué tal se le daban las matemáticas a Einstein en el colegio?|De maravilla|Las suspendía|Aprobaba por los pelos|Nunca las estudió|A los 15 años ya dominaba el cálculo
mito|En la novela original, ¿quién se llama Frankenstein?|El científico|El monstruo|El ayudante|El castillo|La criatura no tiene nombre
mito|¿Quién dice en el «Quijote» lo de «Ladran, Sancho, luego cabalgamos»?|Nadie|Don Quijote|Sancho Panza|El ventero|La frase no sale en todo el libro
mito|¿Qué le dice Darth Vader a Luke en la escena más famosa?|«No, yo soy tu padre»|«Luke, yo soy tu padre»|«Luke, soy yo, tu padre»|«Tu padre soy yo, Luke»|Casi todo el mundo la cita mal
mito|¿De qué color es la punta de la cola de Pikachu?|Amarilla|Negra|Marrón|Roja|Las que tienen la punta negra son las orejas
mito|¿De qué color es la caja negra de un avión?|Naranja|Negra|Gris|Amarilla|Así se encuentra antes
mito|Te das en el codo, en el «hueso de la risa». ¿Qué te has golpeado?|Un nervio|Un hueso|Un tendón|Un músculo|Es el nervio cubital, que ahí va casi a flor de piel
mito|Si te afeitas el bigote, ¿cómo vuelve a salir el pelo?|Igual que antes|Más gordo|Más oscuro|Más deprisa|Al cortarlo queda la punta roma y parece más gordo
mito|En Australia, ¿hacia dónde gira el agua al vaciar el lavabo?|Hacia cualquier lado|Al revés que en España|Siempre a la derecha|Siempre a la izquierda|Manda la forma del lavabo. El giro de la Tierra solo se nota en cosas enormes
mito|¿En qué mes está la Tierra más cerca del Sol?|Enero|Julio|Agosto|Abril|El verano llega por la inclinación, no por la distancia
mito|¿De qué color se ve el Sol desde el espacio?|Blanco|Amarillo|Naranja|Rojo|El amarillo lo pone nuestro aire
mito|¿Cuánta luz del Sol recibe la cara oculta de la Luna?|Casi la misma que la otra|Ninguna|La mitad|Solo en los eclipses|Está oculta para nosotros, no a oscuras
mito|¿Cuánta gravedad hay a la altura de la Estación Espacial Internacional?|Un 90 % de la de aquí|Ninguna|La mitad|Como en la Luna|Flotan porque van cayendo todo el rato alrededor de la Tierra
mito|¿Cuál es el planeta más caliente?|Venus|Mercurio|Marte|Júpiter|Su aire, espesísimo, guarda el calor como un invernadero
mito|¿Cuántos planetas del sistema solar tienen anillos?|4|1|2|3|Saturno, Júpiter, Urano y Neptuno. Los demás anillos casi no se ven
mito|¿De dónde sale más o menos la mitad del oxígeno del planeta?|Del mar|De la Amazonia|De los bosques de Rusia|De las praderas|Lo fabrica el plancton, que es diminuto
mito|Para la botánica, ¿cuál de estas es una baya?|El plátano|La fresa|La mora|La frambuesa|El plátano cumple todos los requisitos. Las otras, no
mito|Para la botánica, ¿qué es el cacahuete?|Una legumbre|Una nuez pequeña|Un tubérculo|Una raíz|Es familia de los garbanzos y las lentejas
mito|A igual peso, ¿qué tiene más vitamina C?|El pimiento rojo|La naranja|El limón|La mandarina|Tiene más del doble que la naranja
mito|¿Cuánta cafeína tiene un café descafeinado?|Un poco|Ninguna|La mitad|Casi la misma|Se le quita casi toda, pero nunca toda
mito|Te tragas un chicle. ¿Cuándo sale?|En unos días|En siete años|En seis meses|Nunca|Sale como todo lo demás, solo que sin digerir
mito|¿Qué causa los catarros?|Un virus|El frío|Una bacteria|El pelo mojado|El frío ayuda: nos junta bajo techo y baja un poco las defensas
mito|Sin gorro, ¿cuánto calor del cuerpo se te va por la cabeza?|Un 10 %|La mitad|Tres cuartas partes|Un 1 %|Más o menos lo que le toca por tamaño
mito|¿Qué forma tiene una gota de lluvia grande mientras cae?|De pan de hamburguesa|De lágrima|De aguja|De pera|El aire la aplasta por debajo
mito|Una moneda cae desde lo alto de un rascacielos y te da en la cabeza. ¿Qué te hace?|Poco más que un golpecito|Un agujero|Una quemadura|Nada: sube con el viento|El aire la frena y no la deja coger mucha velocidad
mito|¿De qué es la mina de un lápiz?|De grafito y arcilla|De plomo y estaño|De carbón y cera|De tinta seca|Plomo no ha llevado nunca. Un error antiguo de nombre
mito|¿De qué son por dentro las monedas de 1, 2 y 5 céntimos de euro?|De acero|De cobre|De bronce|De latón|El cobre es solo una capa: se pegan a un imán
mito|¿De qué está hecho sobre todo el aire que respiramos?|Nitrógeno|Oxígeno|Dióxido de carbono|Hidrógeno|Nitrógeno, un 78 %. Oxígeno, solo un 21 %
mito|¿Qué hay dentro de las burbujas del agua cuando hierve?|Vapor de agua|Aire|Oxígeno|Nada, vacío|El aire disuelto se va mucho antes
mito|¿De qué familia es la orca?|La de los delfines|La de la ballena azul|La de los tiburones|La de las focas|Es el delfín más grande que hay
mito|¿Cuál de estos es el pariente vivo más cercano del elefante?|El manatí|El rinoceronte|El hipopótamo|El tapir|Comparten un antepasado de hace unos 60 millones de años
mito|¿Cuál es el pariente vivo más cercano del hipopótamo?|La ballena|El cerdo|El rinoceronte|El elefante|Lo dicen los genes, y eso que uno vive en el río
mito|¿Cuántas patas puede tener un ciempiés adulto?|30|100|40|60|Siempre tiene un número impar de pares, así que cien justas no puede
mito|¿Qué es un caballito de mar?|Un pez|Un crustáceo|Un molusco|Un anfibio|Tiene branquias y aletas, aunque nade de pie
mito|¿Cuántas manchas tiene un dálmata recién nacido?|Ninguna|Las mismas que de mayor|Solo una|Unas cien|Nace blanco y le salen a las dos o tres semanas
mito|¿Cuál es la estrella que más brilla en el cielo de noche?|Sirio|La Polar|Vega|Betelgeuse|La Polar no llega ni a las cuarenta primeras
mito|¿Quién dijo «Elemental, querido Watson» en los libros de Conan Doyle?|Nadie|Sherlock Holmes|El inspector Lestrade|El profesor Moriarty|Holmes dice «elemental» y dice «querido Watson», pero nunca seguido
sorpresa|¿De dónde es la ensalada César?|De México|De Italia|De Francia|De Grecia|Nació en Tijuana, en el restaurante de César Cardini
sorpresa|¿De dónde vienen los conejillos de Indias?|De los Andes|De la India|De Indonesia|De Etiopía|Las «Indias» eran América
sorpresa|¿Cómo llaman en Rusia a la montaña rusa?|Montaña americana|Montaña rusa|Montaña francesa|Montaña suiza|Unos por otros, nadie quiere la culpa
sorpresa|Aquí nos despedimos «a la francesa». ¿Cómo lo hacen en Francia?|A la inglesa|A la española|A la francesa|A la italiana|«Filer à l'anglaise». La culpa, siempre del vecino
sorpresa|¿Quién fue la María del «baño María»?|Una alquimista|La Virgen|Una cocinera de reyes|Una reina de Francia|Se le atribuye a María la Judía, una alquimista de Alejandría
sorpresa|Según el romano Plinio, ¿a qué animales deben su nombre las islas Canarias?|A los perros|A los canarios|A las focas|A las cabras|«Can» es perro. El pájaro se llama así por las islas
sorpresa|¿A qué pusieron primero el nombre de Big Ben?|A la campana|A la torre|Al reloj|Al arquitecto|La torre se llama ahora Elizabeth Tower
sorpresa|¿De dónde es originario el kiwi, la fruta?|De China|De Nueva Zelanda|De Australia|De Chile|A Nueva Zelanda llegó en 1904 y allí le cambiaron el nombre
sorpresa|¿Qué civilización inventó las cifras que llamamos «números árabes»?|La india|La árabe|La egipcia|La romana|Los árabes las trajeron a Europa, de ahí el nombre
sorpresa|¿De qué origen era la familia de Cleopatra?|Griego|Egipcio|Romano|Persa|Descendía de un general de Alejandro Magno
sorpresa|¿En qué mes empieza la Oktoberfest de Múnich?|En septiembre|En octubre|En noviembre|En agosto|Así pillan mejor tiempo. Acaba a primeros de octubre
sorpresa|Con nuestro calendario, ¿en qué mes fue la Revolución de Octubre rusa?|En noviembre|En octubre|En septiembre|En enero|El calendario ruso iba trece días por detrás
sorpresa|El tiranosaurio vivió más cerca en el tiempo de…|Nosotros|El estegosaurio|El diplodocus|El primer dinosaurio|El estegosaurio llevaba unos 80 millones de años extinguido
sorpresa|¿Qué tuvo más cerca Cleopatra, en el tiempo?|La llegada a la Luna|La Gran Pirámide|La Gran Esfinge|Los primeros faraones|La Gran Pirámide ya tenía unos 2.500 años
sorpresa|¿Qué se inventó antes que la cerilla que se rasca?|El mechero|La bombilla|El teléfono|La dinamita|El primer mechero es de 1823, y la cerilla, de unos tres años después
sorpresa|¿De qué hay más?|Árboles en la Tierra|Estrellas en la Vía Láctea|Personas en el mundo|Coches en el mundo|Unos tres billones de árboles. Estrellas, unos cientos de miles de millones
sorpresa|¿De qué hay más?|Formas de barajar 52 cartas|Átomos en la Tierra|Granos de arena|Gotas de agua en el mar|Un 8 seguido de 67 cifras. Cada mezcla es casi seguro la primera de la historia
sorpresa|¿Cuánto pesa el aire de un salón de 5 por 4 metros con el techo a 2,5?|Unos 60 kilos|Unos 60 gramos|Medio kilo|Unos 6 kilos|Son 50 metros cúbicos, y cada uno pesa 1,2 kilos
sorpresa|¿Cuántas Tierras cabrían dentro del Sol, por volumen?|Alrededor de un millón|Unas cien|Unas mil|Unas diez mil|De ancho es 109 veces mayor, y eso hay que elevarlo al cubo
sorpresa|¿Qué país mide, de oeste a este, más que la Luna de lado a lado?|Australia|La India|Argentina|Ninguno de estos|Unos 4.000 km, y la Luna, 3.475
sorpresa|¿Cuánto duran un millón de segundos?|Doce días escasos|Un año|Tres meses|Un día y medio|Mil millones, en cambio, son casi 32 años
sorpresa|¿Cuánto mediría una torre de un millón de folios?|Unos 100 metros|Unos 10 metros|Un kilómetro|Diez kilómetros|Un paquete de 500 mide unos 5 centímetros
sorpresa|Todo el mundo de pie, cuatro personas por metro cuadrado. ¿Cuál es el sitio más pequeño donde cabemos?|Mallorca|Andalucía|España|Australia|Bastan poco más de 2.000 km², y Mallorca tiene 3.640
sorpresa|¿Cuántas hormigas hay por cada persona del mundo?|Dos millones y medio|Unas cien|Unas cuatro mil|Unas cincuenta mil|Es lo que calculó un estudio en 2022
sorpresa|¿Con qué se hacen los palitos de cangrejo?|Pescado blanco|Carne de cangrejo|Langostino|Pulpo y harina|Es pasta de pescado con sabor a cangrejo
sorpresa|¿De qué es casi siempre la pasta verde que ponen con el sushi?|De rábano picante|De wasabi|De aguacate|De guisantes|Teñido de verde. El wasabi de verdad es carísimo
sorpresa|¿Qué es un grano de café?|La semilla de una fruta|Una legumbre|Un cereal|Una raíz seca|La fruta es roja y la llaman cereza de café
sorpresa|¿En qué se diferencian el té verde y el negro?|En cómo se trata la hoja|En la planta|En el país|En la edad de la planta|Es la misma planta. La hoja del negro se deja oxidar
sorpresa|¿Qué monumento de verdad sale en el dibujo de los puentes de los billetes de euro?|Ninguno|El puente de Rialto|El Pont Neuf de París|El puente de Alcántara|Son puentes inventados, para que ningún país se quejara
lengua|¿Cuál de estas palabras no está en el diccionario de la RAE?|Cocreta|Almóndiga|Toballa|Murciégalo|Las otras tres sí salen, marcadas como antiguas o vulgares
lengua|¿Cuál de estas está bien escrita?|Digresión|Idiosincracia|Convalescencia|Metereólogo|Lo correcto es idiosincrasia, convalecencia y meteorólogo
lengua|¿Cuál de estas está mal escrita?|Exhorbitante|Exuberante|Exhausto|Exhalar|Es «exorbitante», sin hache
lengua|¿Cuál de estas está bien escrita?|Fratricida|Espúreo|Preveer|Cónyugue|Lo correcto es espurio, prever y cónyuge
lengua|¿Cuál de estas está mal escrita?|Deshaucio|Deshecho|Deshora|Desecho|Es «desahucio». Deshecho y desecho existen los dos
lengua|«Me lo veía venir»: lo estaba…|Previendo|Preveyendo|Previyendo|Preveendo|Es prever, como ver: viendo, previendo
lengua|¿Cuál es el plural de «espécimen»?|Especímenes|Espécimenes|Espécimens|Especimenes|La tilde se mueve, como en régimen y regímenes
lengua|¿Cuál es masculina?|Ámbar|Hambre|Alma|Águila|Por eso se dice «mucha hambre», aunque sea «el hambre»
lengua|¿Qué quería decir «álgido» en latín?|Muy frío|Muy importante|Muy alto|Muy caliente|El momento álgido de una fiebre era el de los escalofríos
lengua|¿Qué quería decir en latín la palabra de la que sale «nimio»?|Excesivo|Muy pequeño|Vacío|Infantil|Lo contrario de lo que casi todo el mundo entiende hoy
lengua|Si alguien se queda lívido, ¿de qué color se pone, según el origen de la palabra?|Morado|Blanco|Verde|Rojo|En latín, «lividus» era el color de los moratones
lengua|¿Qué significaba en latín la palabra de la que sale «cuñado»?|Pariente de sangre|El que mete cuña|Amigo de la casa|Hombre pesado|Viene de «cognatus». Lo de saber de todo vino después
lengua|«Siesta» viene de la hora sexta romana. ¿Qué hora era?|Las doce del mediodía|Las seis de la tarde|Las seis de la mañana|Las cuatro de la tarde|Contaban las horas desde que salía el sol
lengua|Septiembre viene de «siete», y octubre, de «ocho». ¿En qué mes empezaba el año romano?|En marzo|En enero|En abril|En febrero|Contando desde marzo, septiembre es el séptimo
lengua|¿De dónde son los bilbilitanos?|De Calatayud|De Bilbao|De Melilla|De Badalona|Bílbilis era la ciudad romana que había al lado
lengua|¿De qué ciudad romana toma su nombre la Universidad Complutense?|De la que hubo en Alcalá|De la que hubo en Madrid|De la que hubo en Toledo|De la que hubo en Segovia|Complutum estaba en Alcalá de Henares, y allí nació la universidad
lengua|¿De dónde son los egabrenses?|De Cabra|De Écija|De Éibar|De Ejea|Cabra, en Córdoba, se llamaba Igabrum
lengua|¿De qué lengua viene la palabra «robot»?|Del checo|Del inglés|Del japonés|Del ruso|De «robota», trabajo forzado. Salió en una obra de teatro de 1920
lengua|¿De qué lengua viene la palabra «yogur»?|Del turco|Del griego|Del árabe|Del búlgaro|En turco es «yoğurt»
lengua|«Chándal» viene del francés. ¿Qué vendían quienes llevaban aquel jersey?|Ajos|Periódicos|Pescado|Carbón|De «marchand d'ail»: vendedor de ajos
lengua|¿Cuál es el superlativo de «antiguo»?|Antiquísimo|Antigüísimo|Antiguísimo|Antigüérrimo|Viene del latín «antiquus», y se le nota
lengua|¿Qué es un onceavo?|Un trozo de once iguales|El que llega el número once|Un grupo de once|Un once por ciento|Quien llega el número once es el undécimo
lengua|Ayer pagué la deuda: la…|Satisfice|Satisfací|Satisfacié|Satisfazgué|Se conjuga como hacer: hice, satisfice
lengua|En inglés, ¿cuánto es «one billion»?|Mil millones|Un billón|Un millón|Cien mil millones|Nuestro billón son mil veces más: un millón de millones
lengua|En Londres dices que estás «constipated». ¿Qué entienden?|Que vas mal de vientre|Que estás acatarrado|Que estás cansado|Que estás harto|Es estreñido. Para el catarro, «I have a cold»
lengua|En un ascensor de Italia pone «salire». ¿Qué quiere decir?|Subir|Salir|Salado|Abrir|Salir es «uscire»
lengua|Un alemán te avisa de que algo es «Gift». ¿Qué es?|Veneno|Un regalo|Una broma|Una oferta|Regalo es «Geschenk». Mejor no confundirlos
lengua|Cuentas desde uno, en letras. ¿Cuál es el primer número que lleva una be?|Un billón|Noventa|Veinte|Un millón|Veinte, nueve y noventa van con uve
lengua|¿Qué hay justo en el centro de «Barcelona»?|Una e|La plaza de Cataluña|La Sagrada Familia|Una ce|Nueve letras, y la quinta es la e
lengua|¿Cuál de estas palabras debe llevar tilde?|BUHO|GUION|HEROICO|FUE|Búho sí. Guion va sin tilde desde 2010
mapa|¿Cuál está más al norte?|Roma|Nueva York|Madrid|Pekín|Nueva York queda casi a la altura de Madrid
mapa|¿Cuál está más al sur?|Toronto|Venecia|Burdeos|Milán|Frío no es lo mismo que norte: queda a la altura de Bilbao
mapa|¿Qué capital está más al oeste?|Reikiavik|Lisboa|Dublín|Rabat|Islandia queda bastante más al oeste que Portugal
mapa|¿Cuál está más al este?|Estocolmo|Viena|Praga|Venecia|Suecia se inclina hacia el este más de lo que parece
mapa|¿Cuál está más al oeste?|Edimburgo|Liverpool|Mánchester|Bristol|Escocia está torcida hacia la izquierda
mapa|Estás en Detroit, en Estados Unidos, y cruzas el río hacia el sur. ¿A qué país llegas?|A Canadá|A México|A Cuba|A ninguno: sigues en el mismo|Al otro lado está la ciudad canadiense de Windsor
mapa|¿Con qué país tiene Francia su frontera más larga?|Con Brasil|Con España|Con Alemania|Con Bélgica|Por la Guayana Francesa: unos 730 km. Con España son unos 650
mapa|¿Qué país tiene más husos horarios?|Francia|Rusia|Estados Unidos|China|Doce, por sus islas repartidas por el mundo. Rusia, once
mapa|¿Qué estado de Estados Unidos queda más cerca de África?|Maine|Florida|Carolina del Norte|Nueva York|La costa va hacia el este según sube
mapa|¿Cuál es el estado más al sur de Estados Unidos?|Hawái|Florida|Texas|California|Queda a la altura del centro de México
mapa|¿Cuál está más al oeste?|Reno, en Nevada|Los Ángeles|San Diego|Las Vegas|La costa de California va muy inclinada
mapa|Un barco cruza el canal de Panamá del Atlántico al Pacífico. ¿Hacia dónde va?|Hacia el sureste|Hacia el oeste|Hacia el noroeste|Hacia el suroeste|El país se curva, y la salida al Pacífico queda más al este
mapa|¿Cuál es la capital de Nueva Zelanda?|Wellington|Auckland|Christchurch|Queenstown|Auckland es la más grande, pero no manda
mapa|¿Cuál es la capital del estado de Nueva York?|Albany|Nueva York|Búfalo|Rochester|Está a unos 220 km de la Gran Manzana
mapa|¿Cuál es la capital de California?|Sacramento|Los Ángeles|San Francisco|San Diego|Es la sexta ciudad del estado
mapa|¿Cuál es la capital de Marruecos?|Rabat|Casablanca|Marrakech|Fez|Casablanca es la más poblada
mapa|¿Cuál es la capital de Pakistán?|Islamabad|Karachi|Lahore|Nueva Delhi|Se construyó en los años sesenta para ser la capital
mapa|¿Qué país tiene más pirámides antiguas?|Sudán|Egipto|Perú|Libia|Más de doscientas, más pequeñas y puntiagudas
mapa|¿Qué país tiene más lagos?|Canadá|Finlandia|Suecia|Noruega|Tiene más lagos grandes que todos los demás países juntos
mapa|¿Cuál es el desierto más grande del mundo?|La Antártida|El Sáhara|El Gobi|El de Arabia|Un desierto es donde casi no llueve ni nieva, no donde hay arena
mapa|Contando lo que tapa el mar, ¿qué montaña es más alta de la base a la cima?|El Mauna Kea, en Hawái|El Everest|El K2|El Kilimanjaro|Más de 10.000 metros, casi seis mil bajo el agua
mapa|¿Qué cima está más lejos del centro de la Tierra?|El Chimborazo|El Everest|El Aconcagua|El Mont Blanc|La Tierra abulta por el ecuador, y allí está el Chimborazo
mapa|¿Qué hay debajo del hielo del Polo Norte?|Mar|Roca|Barro helado|Un volcán apagado|Por eso pasan submarinos por debajo
mapa|¿Cuál es el punto más al sur de España?|La Restinga|Tarifa|Maspalomas|Ceuta|Está en El Hierro, unos 900 km más al sur que Tarifa
mapa|¿Hacia dónde corre el Nilo?|Hacia el norte|Hacia el sur|Hacia el este|Hacia el oeste|Nace en el corazón de África y acaba en el Mediterráneo
mapa|¿En qué ciudad caen más litros de lluvia al año?|Roma|Londres|París|Berlín|En Londres llueve más días, pero poquito
mapa|¿Cuál es la capital de país más alta de Europa?|Andorra la Vella|Madrid|Berna|Viena|Está a más de mil metros. Madrid, a unos 660
mapa|¿Cuál de estas provincias no tiene mar?|Sevilla|Granada|Lugo|Girona|Llega el río, pero la costa es de Huelva y de Cádiz
mapa|En línea recta, ¿qué ciudad está más cerca de Barcelona?|Milán|Badajoz|Sevilla|Cádiz|Italia queda más a mano que Extremadura
mapa|En línea recta, ¿qué ciudad está más cerca de Las Palmas?|Dakar, en Senegal|Madrid|Barcelona|Bilbao|Canarias mira a África
mapa|¿Qué mar no tiene costa?|El de los Sargazos|El Caspio|El Báltico|El de Mármara|Lo bordean corrientes en mitad del Atlántico
casa|¿Para qué tiene un agujerito el tapón de un boli Bic?|Para que pase el aire|Para que seque la tinta|Para gastar menos plástico|Para colgarlo|Si alguien se lo traga, puede seguir respirando
casa|¿Para qué se inventó el bolsillo pequeño del vaquero?|Para el reloj|Para las monedas|Para el mechero|Para las llaves|Los vaqueros llevaban reloj de bolsillo
casa|En el coche, junto al dibujo del surtidor, hay una flechita. ¿Qué indica?|El lado del depósito|Que queda poca gasolina|El tipo de gasolina|Que gastas demasiado|Se acabó bajar del coche a mirar
casa|Dejas la nevera abierta todo el día en una cocina cerrada. ¿Cómo acaba la cocina?|Más caliente|Más fría|Igual que antes|Más fría solo abajo|Lo que enfría por delante lo echa por detrás, y encima el motor calienta
casa|Llevan toda la noche en la misma habitación sin calefacción. ¿Qué está más frío?|Todo está igual|El metal|El espejo|La alfombra|El metal solo te roba el calor de la mano más deprisa
casa|Envuelves un helado en una manta. ¿Cómo se derrite?|Más despacio|Más deprisa|Igual de rápido|Solo por arriba|La manta no da calor: no deja pasar el de fuera
casa|¿Qué día empezó el siglo XXI?|El 1 de enero de 2001|El 1 de enero de 2000|El 31 de diciembre de 2000|El 1 de enero de 1999|No hubo año cero, así que los siglos acaban en 00
casa|¿Cuál de estos años no fue bisiesto?|1900|2000|1996|2024|Los que acaban en 00 solo lo son si se dividen entre 400
casa|¿Cuánto son 2,2 horas?|2 horas y 12 minutos|2 horas y 20 minutos|2 horas y 2 minutos|2 horas y 22 minutos|Dos décimas de 60 minutos son 12
casa|En un viaje de 120 km, ¿cuánto tiempo ganas si vas a 120 en vez de a 100?|12 minutos|20 minutos|30 minutos|6 minutos|Una hora contra una hora y doce minutos
casa|Compras lo justo para la oferta. ¿Cuál rebaja más cada cosa?|El 3 × 2|La segunda al 50 %|Un 30 % en todo|La segunda, un 60 % menos|Son un 33, un 25, un 30 y un 30 %
casa|En el «día sin IVA» te quitan el 21 %. ¿Cuánto baja de verdad el precio de la etiqueta?|Un 17 %|Un 21 %|Un 25 %|Un 12 %|El 21 % se había sumado a un precio más pequeño
casa|Entre el relámpago y el trueno cuentas tres segundos. ¿A qué distancia ha caído?|1 kilómetro|3 kilómetros|300 metros|10 kilómetros|El sonido recorre un kilómetro cada tres segundos
casa|En una noche despejada, ¿cuándo suele hacer más frío?|Al amanecer|A medianoche|Al anochecer|A las tres|El suelo pierde calor hasta que el sol empieza a calentar
casa|¿Cuándo anochece más pronto en Madrid?|Hacia el 8 de diciembre|El 21 de diciembre|El 1 de enero|Hacia el 15 de enero|El día más corto es el 21, pero ese día ya anochece un poco después
casa|A finales de junio, ¿por dónde sale el sol en España?|Por el noreste|Por el este|Por el sureste|Por el norte|Por el este justo solo sale en los equinoccios
casa|Un cubito flota en un vaso lleno hasta el borde. ¿Qué pasa cuando se derrite?|El agua sigue al borde|Se derrama un poco|Se derrama mucho|El agua baja un dedo|Derretido ocupa justo lo que tapaba bajo el agua
casa|En una barca, en una piscina, tiras el ancla al fondo. ¿Qué hace el nivel del agua?|Baja un poco|Sube un poco|No cambia|Sube y rebosa|En la barca, el ancla aparta su peso en agua; hundida, solo su tamaño
casa|Un vaso de agua está en una báscula y metes un dedo sin tocar el vaso. ¿Qué marca?|Más|Lo mismo|Menos|Cero|El agua empuja tu dedo hacia arriba y el vaso, hacia abajo
casa|¿Qué calienta primero el microondas en un plato de lasaña?|Las capas de fuera|El centro|La capa del medio|Todo a la vez|Las ondas entran solo unos pocos centímetros. Por eso el centro sale frío
casa|¿Qué es casi siempre un pimiento verde?|Uno rojo sin madurar|Otra especie|Un pimiento con tinte|Un cruce con pepino|Si lo dejas en la mata, cambia de color y se vuelve dulce
casa|Echas sal al agua de la pasta. ¿A qué temperatura hierve ahora?|A casi la misma|A bastante menos|A 110 grados|A 120 grados|Con lo que se echa, ni un grado de diferencia. La sal es por el sabor
casa|Un ventilador se queda encendido en un cuarto cerrado y vacío. ¿Qué le pasa al aire?|Se calienta un poco|Se enfría|Se queda igual|Se enfría y se seca|Refresca a la gente, no al cuarto. Y el motor calienta
casa|¿Qué es la nubecilla blanca que sale de una olla?|Gotitas de agua|Vapor de agua|Humo|Aire caliente|El vapor de agua no se ve
`.trim().split(/\r?\n/).map(l=>{const[t,q,b,...r]=l.split('|');return{t,q,b,f:r.slice(0,3),n:r[3]}});
 const R=n=>Math.floor(Math.random()*n),CLAVE='calo-trampa';
 /* la huella sale del texto, no del puesto: el banco puede crecer sin olvidar lo ya visto */
 const huella=x=>{const s=x.q+'|'+x.b;let h=5381,g=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=h*33^c;g=g*31^c}return(h>>>0).toString(36)+((g>>>0)%46656).toString(36)};
 BANCO.forEach(x=>x.h=huella(x));
 const lista=l=>Array.isArray(l)?l.filter(h=>typeof h==='string'):[];
 const lee=()=>{try{const v=JSON.parse(localStorage.getItem(CLAVE));return{v:lista(v.v),u:lista(v.u),t:typeof v.t==='string'?v.t:''}}catch(e){return{v:[],u:[],t:''}}};
 let M=lee();
 const guarda=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(M))}catch(e){}};
 const baraja=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=R(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
 function saca(){
  const ya=new Set(M.v);let l=BANCO.filter(x=>!ya.has(x.h));
  if(!l.length){M.u=M.v.slice(-30);M.v=[];l=[...BANCO]}/* han salido todas: otra vuelta, y las últimas de la anterior esperan un rato */
  const de={};l.forEach(x=>(de[x.t]||(de[x.t]=[])).push(x));
  /* el tipo que ya ocupa la mitad de lo que queda sale ahora: si no, al final irían dos seguidas de él */
  const mitad=Object.keys(de).find(t=>t!==M.t&&de[t].length>=l.length/2),otras=l.filter(x=>x.t!==M.t),pozo=mitad?de[mitad]:otras.length?otras:l;
  const lejos=M.v.length<40?pozo.filter(x=>!M.u.includes(x.h)):[],de1=lejos.length?lejos:pozo,x=de1[R(de1.length)],op=baraja([x.b,...x.f]);M.v.push(x.h);M.t=x.t;guarda();
  return{q:x.q,op,a:op.indexOf(x.b),n:x.n}}
 return{saca,BANCO};
})();
