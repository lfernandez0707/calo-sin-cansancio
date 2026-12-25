/* ================= CUELA LA TROLA: a un dato curioso le falta un trozo; cada uno escribe una mentira creíble y se vota =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Cuela en unas pocas líneas.
   Fases: 'jugar' (escribir), 'votar', 'suspense' (se destapan las trolas, de menos a más votada) y 'reveal' (la verdad).
   La verdad, los autores y qué trolas son de la casa están en G.cue, nunca en G.d, que se manda entero a los móviles.
   Al votar viajan los textos barajados con una clave al azar: nadie recibe cuál es cuál. */
const Cuela=(()=>{
 const MAX=36,TOPE=4,ACIERTA=4,SEG={jugar:75,votar:30};

 /* ---- textos: todos con la misma pinta, para que la forma no delate a nadie. Siempre se pintan con esc() ---- */
 const lima=s=>{let t=[...String(s).normalize('NFC').replace(/[\p{Extended_Pictographic}\p{Cc}\p{Cf}]/gu,' ')].join('').replace(/\s+/g,' ').trim().toLowerCase().replace(/^[\s"'«»“”.,;:…¡!¿?-]+|[\s"'«»“”.,;:…¡!¿?-]+$/g,'');return [...t].slice(0,MAX).join('').trim()};
 const VACIAS=new Set('el la los las lo un una unos unas a al de del con en por su sus y o que'.split(' '));
 const palabras=s=>{const t=lima(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ\s]/g,' ').split(/\s+/).filter(Boolean),l=t.filter(w=>!VACIAS.has(w));return(l.length?l:t).map(w=>w.length>3?w.replace(/(es|s)$/,''):w)};
 const pega=s=>palabras(s).join('');
 function lejos(a,b){let f=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]===b[j-1]?0:1));f=g}return f[b.length]}
 /* iguales o con una errata; con cifras o palabras cortas, solo iguales */
 const igual=(a,b)=>{const x=pega(a),y=pega(b);if(!x||!y)return false;if(x===y)return true;const n=Math.min(x.length,y.length);return n>5&&!/\d/.test(x+y)&&lejos(x,y)<=(n>9?2:1)};
 /* la verdad, dicha de cualquier manera, o la verdad con una palabra de adorno */
 const acierta=(o,t)=>{const w=palabras(t);return o.si.some(s=>{if(igual(s,t))return true;const p=palabras(s);return p.length&&w.length-p.length===1&&p.join('').length>2&&p.every(x=>w.includes(x))})};

 /* ---- los datos. Empiezan por * los de Navidad. Campos: dato | verdad/otras maneras de decirla | cuatro trolas de la casa | remate ---- */
 const DATOS=`
* Cuentan en Islandia que en Navidad ronda por la nieve ___ gigante que se come a quien no estrena ropa | un gato/gato/gata | un pingüino | una oveja | un jersey | un salmón | Por eso allí nadie se queja si le regalan calcetines.
* Según la tradición islandesa, uno de los duendes de Navidad baja a las casas solo para lamer ___ | las cucharas/cucharas/cuchara/cucharones | las ventanas | los zapatos | los espejos | las bombillas | Es el cuarto de trece hermanos, y todos tienen su manía.
* En Islandia lo típico es regalarse ___ en Nochebuena y pasar la noche con ellos | libros/un libro | pijamas de lana | quesos | cachorros | rompecabezas | Hasta tiene nombre: la inundación de libros de Navidad.
* En muchas casas de Estados Unidos esconden en el árbol de Navidad un adorno con forma de ___ | pepinillo/pepino | zapatilla | lechuga | dentadura | cangrejo | Quien lo encuentra primero se lleva un regalo de más.
* En Gales hay grupos que van de casa en casa en Navidad cantando con ___ | una calavera de caballo/calavera/calavera de caballo/cráneo de caballo/cabeza de caballo | un pez en la mano | una bañera a cuestas | los pantalones del revés | un nabo encendido | Va decorada con cintas y mueve la mandíbula. Muy de abrir la puerta, no es.
* En Finlandia, lo típico de la tarde de Nochebuena es ir ___ | a la sauna/sauna | a la bolera | al dentista | a pescar | a por setas | Primero sudar y luego cenar. Aquí lo hacemos al revés.
* Cada Nochebuena, media Suecia se sienta a ver en la tele ___ | al pato donald/pato donald/dibujos del pato donald/un especial del pato donald/el pato donald | un partido de curling | una vaca durmiendo | el tiempo | un documental de abetos | Llevan más de sesenta años así. A esa hora, ni se te ocurra llamar por teléfono.
* En Nochevieja, millones de alemanes ven siempre el mismo vídeo de 1963, donde un mayordomo tropieza una y otra vez con ___ | una alfombra de tigre/piel de tigre/tigre/cabeza de tigre/una piel de tigre | un cubo de fregar | el gato de la casa | una sandía | su propia corbata | Se llama «Dinner for One», es en inglés y ni se molestan en doblarlo.
* En Dinamarca, para desear suerte en Nochevieja, había costumbre de tirar contra la puerta de los amigos ___ | platos/vajilla/platos viejos/cacharros/platos y tazas/loza | patatas | calcetines | huevos cocidos | pelotas de tenis | Cuantos más trozos en tu puerta, más te quieren. Y más barres.
* A las doce de la noche de Fin de Año, muchos daneses entran en el año nuevo ___ | saltando de una silla/saltando desde una silla/saltando del sofá/saltando de sillas | con un casco puesto | debajo de la mesa | sin zapatos | bebiendo vinagre | Hay que estar arriba justo antes de las doce. Cuidado con las rodillas.
* En Chile, quien quiere viajar mucho el año que viene se pasea en Nochevieja por la calle con ___ | una maleta/maleta vacía/maletas/una maleta vacía | un bañador | un mapa en la cabeza | dos relojes | una bicicleta sin ruedas | Viajar, no se sabe. Los vecinos, saludados todos.
* En Escocia trae suerte que la primera visita del año llegue con ___ | un trozo de carbón/carbón/un carbón | un pescado crudo | dos paraguas | una oveja | la camisa desabrochada | Y si quien llega es alto y moreno, mejor todavía.
* En Filipinas creen que en Nochevieja da suerte vestirse con ropa de ___ | lunares/topos/puntos | color marrón | invierno | abuelo | dos tallas más | Todo lo redondo vale, hasta la fruta.
* En muchos pueblos de Grecia, en Navidad no solo se adorna el árbol: también se llena de luces ___ | un barco/barco/barcos/un barquito | un burro | una columna | el buzón | un olivo con ruedas | Muy práctico: llega el verano y ya lo tienes listo.
* En Japón es una señal de muy buena suerte que en tu primer sueño del año salga ___ | una berenjena/berenjena/berenjenas | un calcetín | una rana con sombrero | un cepillo de dientes | un tomate | Las otras dos buenas señales son el monte Fuji y un halcón.
* En Groenlandia hay un plato de Navidad que se prepara dejando fermentar varios meses quinientos pájaros dentro de ___ | una foca/foca/piel de foca/una piel de foca | una bota | un iceberg | una lavadora vieja | una morsa | Se llama kiviak. Hoy, aquí, langostinos.
* En Ucrania, en la cena de Nochebuena, el cabeza de familia lanzaba una cucharada de trigo dulce contra ___ | el techo/techo | la suegra | la ventana | el gato | el vecino | Si se quedaba pegada, habría buena cosecha. Y si no, habría que fregar.
* Cuenta la tradición polaca que en Nochebuena, a medianoche, los animales pueden ___ | hablar/hablar como las personas/hablar como personas | volar | leer | pagar en las tiendas | cambiar de color | Lo que dirá el perro de lo que cenamos nosotros.
* En 1647, el Parlamento inglés prohibió ___ | la navidad/navidad/celebrar la navidad/las navidades | el té con leche | los bigotes | cantar en la ducha | llevar paraguas | La gente se enfadó tanto que hubo hasta disturbios.
* Los «crackers», los tubos de cartón que explotan en las cenas de Navidad inglesas, los inventó en el siglo XIX un ___ | confitero/pastelero/repostero/caramelero | bombero | fontanero | dentista | domador de leones | Vendía caramelos y quería que se notara.
* El primer espumillón para el árbol se hacía con tiras de ___ | plata/plata de verdad/plata auténtica | piel de pepino | bacalao seco | papel de váter | hojalata de sardinas | De plata de verdad. El problema es que se ponía negro.
* En los años treinta, los primeros árboles de Navidad de cerdas artificiales los hizo una empresa que fabricaba ___ | escobillas de váter/escobillas/escobillas de baño/cepillos de váter/escobillas del váter | dentaduras postizas | disfraces de oso | alfombras de baño | peluquines | Con las mismas máquinas y las mismas cerdas, pero en verde.
* Los primeros árboles de Navidad artificiales se hicieron en Alemania con ___ teñidas de verde | plumas de ganso/plumas/plumas de oca/plumas de pavo | medias viejas | hojas de lechuga | cáscaras de huevo | cuerdas de guitarra | Teñidas de verde. El ganso, de momento, no opinó.
* «Noche de paz» se estrenó en una iglesia de Austria, en 1818, con el acompañamiento de ___ | una guitarra/guitarra | un cencerro | una gaita | un serrucho | dos cucharas | Hoy es Patrimonio de la Humanidad. La canción, no la guitarra.
* En una provincia de Perú, los vecinos arreglan sus enfados del año el 25 de diciembre ___ | a puñetazos/peleando/peleándose/boxeando/a tortas/a golpes/dándose puñetazos/con los puños | cantando ópera | jugando al parchís | a almohadazos | bailando pegados | Con árbitro, y al acabar se dan un abrazo.
* En Filipinas ya están poniendo villancicos en ___ | septiembre/en septiembre | plena playa | los semáforos | los ascensores | carnaval | Es la Navidad más larga del mundo: empieza en cuanto el mes acaba en «bre».
* En Etiopía es tradición celebrar la Navidad jugando a una especie de ___ | hockey/hoquey/jockey/hockey hierba/hockey sobre hierba | bingo con cabras | tenis con sartenes | escondite nocturno | petanca con cocos | Dice la leyenda que ya lo jugaban los pastores.
* En la Isla de Navidad, en el Índico, cada año cortan carreteras para dejar pasar a millones de ___ | cangrejos/cangrejos rojos/cangrejo | gallinas | caracoles | patos | hormigas con hojas | Son rojos, van al mar y hasta les han hecho un puente.
* En 2011, los habitantes de Samoa se quedaron sin ___ | el 30 de diciembre/30 de diciembre/un día/diciembre/un día del año/viernes | tenedores | lunes | luna llena | la letra k | Cambiaron de huso horario: se acostaron el jueves y se levantaron el sábado.
* En Rumanía, para espantar lo malo antes de Año Nuevo, hay gente que baila por las calles disfrazada de ___ | oso/osos/un oso | lavadora | pepino | cartero | semáforo | Llevan pieles que pesan un montón. Eso sí que es bailar.
* En la ciudad de Boise (Estados Unidos), para marcar las doce de Nochevieja, baja desde lo alto ___ gigante | una patata/patata/una papa | un zapato | una croqueta | un reloj de cuco | un calamar | Es la capital de Idaho, donde la patata es cosa seria.
* En las playas de Río de Janeiro, en Nochevieja, da suerte ___ | saltar siete olas/saltar olas/saltar 7 olas/saltar las olas | enterrar un zapato | silbarle al mar | comerse un coco entero | pisar una medusa | Una por deseo. Al volver, nadie encuentra las chanclas.
* En Bérchules, un pueblo de Granada, celebran la Nochevieja con uvas y todo en ___ | agosto/en agosto/verano | el agua | un túnel | carnaval | octubre | Un año se fue la luz en Nochevieja y decidieron repetirla en verano.
* En la película «Solo en casa», la foto de la novia del hermano mayor es en realidad de ___ | un chico con peluca/un chico/un niño/un chico disfrazado/un niño con peluca/chico | la abuela del director | un maniquí | la cocinera del rodaje | una muñeca | Era el hijo de alguien del equipo, y se prestó tan contento.
* En las películas antiguas, la nieve que caía era muchas veces ___ | copos de maíz pintados/copos de maíz/cereales/cornflakes/copos de maíz blancos/cereales pintados | arroz con leche | plumas de pollo | caspa de actor | harina con purpurina | Crujían tanto al pisarlos que había que grabar las voces después.
* «Let It Snow», la canción que pide que nieve, se escribió en California durante ___ | una ola de calor/ola de calor/un día de calor/el verano/un verano | un atasco | una mudanza | un terremoto | un partido de béisbol | Pedían nieve de pura desesperación.
* En la Navidad de 1826, los cadetes de la academia militar de West Point montaron un motín por culpa de ___ | el ponche de huevo/ponche de huevo/ponche/el ponche/un ponche | un pavo crudo | las camas frías | un villancico | la nata montada | Les habían prohibido el alcohol, y el ponche lo llevaba.
* En invierno, los ojos de los renos cambian de color y se vuelven ___ | azules/azul/de color azul | blancos | rojos | naranjas | a rayas | En verano los tienen dorados. Con el azul ven mejor a oscuras.
* En Dinamarca, quien encuentra la almendra escondida en el postre de Nochebuena se lleva de premio ___ | un cerdo de mazapán/cerdo de mazapán/un cerdito de mazapán/mazapán/cerdito de mazapán | los platos por fregar | una zapatilla | un beso del abuelo | un sombrero de queso | Y la gracia es esconderla en la boca para que los demás repitan.
* En Alemania, para adivinar el futuro en Nochevieja, echaban en agua fría ___ | plomo derretido/plomo/plomo fundido | salchichas | un reloj | sopa de letras | un calcetín usado | La forma que quedaba decía cómo iba a ir el año. Y a imaginar.
* En Serbia, unos domingos antes de Navidad, los niños entran en la habitación y ___ a su madre | atan/atan los pies/amarran/atan con una cuerda | peinan | maquillan | pesan | subastan | La sueltan cuando paga el rescate: dulces y regalos.
* En Kalofer (Bulgaria), el 6 de enero, los hombres del pueblo se ponen a bailar ___ | dentro de un río helado/en el río/en un río/en un río helado/en el agua/en agua helada/dentro del río | encima de un tractor | con la suegra a hombros | atados a un burro | en un gallinero | Con música y traje típico, y el agua a la cintura.
* Desde 1947, la ciudad de Oslo le regala cada Navidad a Londres ___ | un abeto gigante/abeto/un abeto/un árbol/árbol/un árbol de navidad/un árbol gigante | dos toneladas de salmón | un reno | cien jerséis | un muñeco de nieve | Es para dar las gracias por la ayuda en la guerra. Lo ponen en Trafalgar Square.
La caca de los wombats, unos animales de Australia, tiene forma de ___ | cubo/dado/cuadrado/cubos/cuadrada/dados | estrella | rosquilla | corazón | espiral | Así no rueda, y la dejan encima de las piedras para marcar su sitio.
El animal que representa a Escocia es ___ | el unicornio/unicornio/un unicornio | la oveja negra | el mosquito | el dragón cojo | la trucha | Lleva siglos en sus escudos. A ver quién lo discute.
En 1932, el ejército de Australia salió con ametralladoras a luchar contra ___ | los emús/emús/emúes/unos pájaros/los pájaros/avestruces/unas aves | los canguros | las medusas | los ratones | las hormigas | Corrían tanto que los soldados acabaron dejándolo. Ganaron los pájaros.
En Suiza no se permite tener en casa una sola ___ | cobaya/conejillo de indias/cobaya sola | bombilla | silla | bandera | almohada | Se ponen tristes: tienen que ser dos como mínimo.
Para que no se las lleve la corriente, las nutrias marinas a veces duermen ___ | cogidas de la mano/de la mano/agarradas de la mano/dándose la mano/con las manos cogidas/agarradas | encima de un tronco | con un ojo abierto | mordiéndose la cola | dentro de una concha | Si no hay nadie cerca, se enrollan en algas.
Los flamencos nacen de color ___ | gris/grises/blanco/gris claro | verde | azul | negro | amarillo pollo | El rosa les sale después, por lo que comen.
Durante veinte años, el alcalde de honor de Talkeetna, un pueblo de Alaska, fue ___ | un gato/gato/gata | un muñeco de nieve | un alce | el cartero | un niño | Se llamaba Stubbs y atendía en una tienda.
El plástico de burbujas se inventó para usarlo como ___ | papel de pared/papel pintado/papel para la pared/papel para paredes | chaleco salvavidas | mantel | colchón de perro | cortina de ducha | Como papel no triunfó. Reventarlo, sí.
La plastilina de la marca Play-Doh se vendía al principio para ___ | limpiar paredes/limpiar el papel pintado/limpiar la pared/limpiar papel pintado/limpiar | tapar goteras | pescar truchas | cebar palomas | arreglar muelas | Quitaba el hollín del papel pintado, hasta que la cogieron unos niños.
La máquina de hacer algodón de azúcar la inventó, junto a un confitero, ___ | un dentista/dentista | un barbero | un astronauta | una monja | un pastor | Eso es asegurarse la clientela.
Hace mil años, muchas zanahorias eran ___ | moradas/morada/violetas/lilas | cuadradas | saladas | azul cielo | transparentes | Las naranjas llegaron mucho después.
En Finlandia hay un mundial de correr llevando a cuestas ___ | a la esposa/la esposa/a la mujer/a la pareja/la mujer/esposa/su mujer/a tu mujer/a su esposa | un frigorífico | un cerdo | a la suegra | una puerta | El trayecto incluye vallas y un charco.
En Finlandia también tienen un campeonato de lanzamiento de ___ | móviles/teléfonos/teléfonos móviles/un móvil/móvil | croquetas | colchones | peluquines | pianos | El sueño de cualquiera con mala cobertura.
Una vez al año, en una colina de Inglaterra, decenas de personas se tiran rodando detrás de ___ | un queso/queso/quesos | una sandía | un sombrero | una oveja | un barril de té | Quien gana se lo queda. Y también los moratones.
En un pueblo de Gales hay una carrera de más de treinta kilómetros en la que las personas compiten contra ___ | caballos/un caballo | palomas | trenes | patos | bicicletas sin nadie | La persona tardó veinticinco años en ganar la primera.
En Gales se celebra un campeonato mundial de buceo con tubo en ___ | una zanja de barro/barro/un barrizal/un pantano/una ciénaga/una zanja/el barro/un charco de barro | una sopa gigante | una piscina de bolas | la fuente de la plaza | una bañera | Con gafas, aletas y sin ver absolutamente nada.
En Lopburi, una ciudad de Tailandia, preparan cada año un banquete enorme para ___ | los monos/monos/unos monos/macacos | las suegras | las moscas | los taxistas | los elefantes jubilados | Toneladas de fruta en mesas con mantel. Y no recogen.
En Castrillo de Murcia (Burgos), un hombre vestido de diablo salta cada año por encima de ___ | bebés/unos bebés/niños/recién nacidos/bebes | una fila de burros | el alcalde | cien velas | una tortilla gigante | Tumbados en un colchón, por la calle. Es fiesta desde hace siglos.
En la isla japonesa de Okunoshima, los turistas van a ver a cientos de ___ | conejos/conejitos/conejos sueltos | sombreros | muñecas rusas | caracoles | robots viejos | Andan sueltos por todas partes y persiguen a la gente.
En Nagoro, una aldea de Japón, por cada vecino hay muchos más ___ | muñecos/espantapájaros/muñecos de trapo/muñecas | pianos | paraguas | gallos | semáforos | Los hace una vecina: están en la parada, en la escuela y en el campo.
En 2007, una estación de tren de Japón nombró jefa a ___ | una gata/gata/un gato/gato | una niña | una tortuga | una lavadora | una actriz de cine mudo | Se llamaba Tama y llevaba gorra. Venía gente de todo el país a verla.
La Guardia Real de Noruega tiene un general de honor que vive en el zoo de Edimburgo y es ___ | un pingüino/pingüino | un payaso | un oso | un loro | un camello | Pasa revista a las tropas, y las tropas ni pestañean.
En la Segunda Guerra Mundial, el ejército polaco alistó como soldado a ___ | un oso/oso | un futbolista | un pulpo | un mago | un pavo | Se llamaba Wojtek, y ayudaba a llevar cajas.
Al volver de la Luna, los astronautas del Apolo 11 firmaron ___ | un papel de aduanas/una declaración de aduanas/aduanas/la aduana/un formulario de aduanas/el papel de la aduana | un examen médico | una multa | el libro de visitas | la garantía del cohete | En él declaraban «rocas y polvo lunar».
Según los astronautas que estuvieron allí, el polvo de la Luna huele a ___ | pólvora/pólvora quemada/petardo | queso | pies | coche nuevo | tierra mojada | El queso lo tienen descartado.
En 1783, los primeros pasajeros de un globo fueron una oveja, un gallo y ___ | un pato/pato/pata | un cura | una cabra | un violinista | un gato con botas | Volaron ocho minutos y aterrizaron bien.
La primera cámara web de la historia vigilaba ___ | una cafetera/cafetera/la cafetera/una máquina de café/el café | un hámster | la nevera | un ascensor | un acuario vacío | Unos informáticos no querían levantarse para nada.
Lo primero que se vendió en la web de eBay, en 1995, fue ___ que no funcionaba | un puntero láser/puntero/puntero láser/puntero laser/un láser | una tostadora | un acordeón | un robot de cocina | un reloj de cuco | El comprador coleccionaba punteros rotos. Hay gente para todo.
Según el libro Guinness, la empresa que más neumáticos ha fabricado en un año se dedica a ___ | hacer juguetes/juguetes/los juguetes/fabricar juguetes/lego | hacer bicicletas | vender rosquillas | los tractores | hacer patines | Es LEGO. Son pequeñitos, pero cuentan.
Cuando empezó, en 1938, la empresa Samsung vendía ___ | pescado seco/pescado/pescado y fideos/fideos/pescado salado | abanicos | bombillas | jaulas de grillos | corbatas | Y fideos. La pantalla plegable vino luego.
En Islandia hay obras de carreteras que se han cambiado para no molestar a ___ | los elfos/elfos/duendes/los duendes/hadas/las hadas | las ovejas | los turistas | los volcanes | los jubilados | Hay quien los defiende en serio delante de las excavadoras.
Las mariposas notan los sabores con ___ | las patas/patas/los pies/pies | las alas | los ojos | la espalda | las orejas | Pisan la comida para probarla. En casa eso no se hace.
Los pulpos tienen la sangre de color ___ | azul/azules | verde | negro | amarillo | morado | Es por el cobre que lleva. De príncipes, vamos.
Los pepinos de mar respiran por ___ | el culo/culo/el ano/ano/el trasero/el pompis | la barriga | las orejas | un solo pelo | la lengua | Y a veces dentro vive un pez pequeño. De alquiler.
En 1963, Francia mandó al espacio a ___ | una gata/gata/un gato/gato | un cocinero | una vaca | un caracol | un poeta | Se llamaba Félicette y hoy tiene una estatua.
Hay un animal con huellas dactilares casi iguales a las nuestras: ___ | el koala/koala/un koala/los koalas | el loro | la tortuga | el hámster | la foca | Se dieron cuenta en Australia. Ya sabéis a quién culpar.
Los hipopótamos sueltan por la piel una especie de sudor de color ___ | rojo/rosa/rojizo | azul | verde pistacho | negro | plateado | Les sirve de crema solar.
La rana de los bosques de Alaska pasa el invierno ___ | congelada/congelándose/hecha hielo/helada | en un garaje | boca abajo | haciendo punto | dentro de un pez | Se le para el corazón, y en primavera se descongela y a saltar.
En los años sesenta, la CIA intentó espiar a los rusos con ___ que llevaba un micrófono | un gato/gato/gata | un jarrón | un helado | un mimo | una estatua | Fue carísimo, y el espía se iba detrás de la comida.
La Universidad de Oxford es más antigua que ___ | el imperio azteca/los aztecas/aztecas/imperio azteca | el fútbol sala | las pirámides | el queso | la muralla de ávila | Allí ya había exámenes más de doscientos años antes.
En la antigua Roma, las lavanderías limpiaban la ropa con ___ | pis/orina/pipí/meados/orín | leche de burra | miel | aceite de freír | zumo de limón | Lo recogían en jarras por la calle. No preguntéis más.
Antes de los despertadores, una mujer de Londres despertaba a sus clientes disparando a la ventana ___ | guisantes secos/guisantes/guisantes con una cerbatana | tapones de corcho | bolas de nieve | corchos de cava | migas de pan | Con una cerbatana. Y buena puntería.
En 1518, la ciudad de Estrasburgo sufrió una epidemia de ___ | baile/bailes/bailar/gente bailando | bostezos | peluquería | risa floja | cosquillas | Cientos de personas bailaron durante semanas sin poder parar.
En 1876, en un pueblo de Kentucky, cayeron del cielo trozos de ___ | carne/carne cruda | pan | alfombra | queso curado | goma | Seguramente fueron unos buitres con mala digestión.
Durante años, en los Juegos Olímpicos dieron medallas de ___ | poesía/literatura/poemas/arte/poesía y pintura | parchís | silbar | peluquería | siesta | Y también de pintura y de música, hasta 1948.
Hasta 1920 fue deporte olímpico ___ | tirar de la cuerda/la cuerda/soga tira/tira y afloja/el tira y afloja/el juego de la cuerda/tirar la cuerda | la carrera de sacos | el escondite | lanzar sombreros | la comba | Lo de las fiestas del pueblo, pero con medalla.
En la maratón olímpica de 1904, un corredor cubano quedó cuarto a pesar de haber parado a ___ | echarse una siesta/dormir la siesta/dormir/echar la siesta/siesta/una siesta/echar una siesta/echarse la siesta | cortarse el pelo | pedir matrimonio | jugar al dominó | comprar un sombrero | Comió unas manzanas, le sentaron mal y se tumbó un rato.
En 1898, a quien subía por la primera escalera mecánica de los almacenes Harrods le ofrecían arriba ___ | una copa de coñac/coñac/brandy/una copa/una copa de brandy/un coñac | un paracaídas | unas zapatillas | un diploma | una silla de ruedas | Para el susto, decían. Y algunos repitieron cinco veces.
Antes del disco volador de plástico, unos estudiantes de Estados Unidos se divertían lanzándose ___ | moldes de tarta/moldes/moldes de pastel/bandejas de tarta/platos de tarta/moldes de tartas | tapas de váter | gorras mojadas | pizzas frías | sartenes | Eran de la pastelería Frisbie. De ahí viene el nombre.
El horno microondas se inventó porque a un ingeniero se le derritió en el bolsillo ___ | una chocolatina/chocolatina/chocolate/una barrita de chocolate/un bombón/una barra de chocolate | un helado | la dentadura | una vela | un trozo de queso | Lo siguiente que probó fueron palomitas.
El polo, el helado de palo, lo inventó en 1905 sin querer ___ | un niño/niño/un niño de once años/un crío/un chico/niño de once años | un cartero | un bombero | una cantante de ópera | un preso | Se dejó un vaso con refresco y un palito en el porche, y heló.
En la Segunda Guerra Mundial mandaban a los prisioneros británicos cajas de Monopoly con ___ escondidos dentro | mapas/mapa/mapas para escapar/planos | bocadillos | bigotes postizos | loros | caramelos picantes | El mapa era de seda, para que no hiciera ruido al abrirlo.
En Viena hay una orquesta que toca siempre con instrumentos hechos de ___ | verduras/verdura/hortalizas/vegetales/zanahorias | hielo | mazapán | chatarra de tranvía | jabón | Al acabar el concierto, reparten sopa.
La pizza hawaiana, la de la piña, se inventó en ___ | canadá/canada | hawái | japón | el vaticano | un submarino | Y la inventó un señor nacido en Grecia.
El sombrero panamá es típico de ___ | ecuador | panamá | un pueblo de toledo | australia | sicilia | Lo compraban al pasar por el canal, y así se quedó.
En Longyearbyen, un pueblo de Noruega cerca del Polo Norte, está prohibido tener ___ | gatos/gato/un gato/gatas | paraguas | césped | bigote | acuarios | Por la rabia y para que los pájaros vivan tranquilos.
En el pueblo noruego de Rjukan, como en invierno no les daba el sol, pusieron en la montaña ___ | unos espejos gigantes/espejos/espejos gigantes/un espejo/un espejo gigante/unos espejos | un sol pintado | cien farolas | una estufa enorme | un dragón de fuego | Siguen al sol y lo mandan a la plaza. Lo demás es Benidorm.
En Francia hay un pueblo que se llama ___ | y | zzz | jo | eh | uf | Sin más letras. Quien vive allí ahorra mucha tinta.
En Alemania bromean desde hace años con que la ciudad de Bielefeld ___ | no existe/no existe de verdad/es mentira/es inventada | huele a col | se mueve de noche | está al revés | es de cartón | Tiene más de trescientos mil vecinos, y ya están hartos.
En Whittier, un pueblo de Alaska, casi todos los vecinos viven en ___ | el mismo edificio/un solo edificio/un edificio/el mismo bloque/un bloque de pisos/el mismo bloque de pisos | un barco hundido | casas de hielo | un túnel de tren | autobuses viejos | Hay tienda, correos y hasta iglesia. Y una sola reunión de vecinos.
En Coober Pedy, un pueblo del desierto de Australia, mucha gente vive ___ | bajo tierra/bajo el suelo/en cuevas/debajo de la tierra/en casas subterráneas/debajo del suelo | encima de un camión | en iglús de sal | dentro de un cactus | en barcos sin agua | Con el calor que hace fuera, es lo más fresco.
El ave lira, un pájaro de Australia, es capaz de imitar el ruido de ___ | una motosierra/motosierra/motosierras/una sierra | un estornudo | un botijo | una cremallera | la bolsa de patatas | Y también cámaras de fotos y alarmas de coche.
En los años setenta, un laboratorio de física limpiaba los tubos de su gigantesco acelerador de partículas con ___ | un hurón/hurón/una hurona/hurones | un pulpo | escamas de pez | saliva | un calcetín larguísimo | Se llamaba Felicia, y tiraba de una cuerda con un trapo.
Abraham Lincoln, el presidente de Estados Unidos, está en el Salón de la Fama de ___ | la lucha libre/lucha libre/lucha/la lucha/wrestling | los magos | la petanca | los sombreros | el baile de salón | De joven peleaba, y solo se le conoce una derrota.
El presidente de Estados Unidos Calvin Coolidge paseaba por la Casa Blanca con ___ sujeto con correa | un mapache/mapache/una mapache | un pavo | un erizo | un sofá | un cocodrilo | Se lo mandaron para la cena de Acción de Gracias. Se quedó de mascota.
Como en su universidad no dejaban tener perro, el poeta lord Byron se llevó ___ | un oso/oso/un oso amaestrado | un piano | una foca | un burro disfrazado | un búho | Lo paseaba con cadena. Las normas de osos no decían nada.
Al pintor Salvador Dalí le gustaba ir a los restaurantes con ___ | un ocelote/ocelote/un leopardo/un felino/un tigre/un guepardo | un huevo frito | una ballesta | dos peces | un maniquí | Se llamaba Babou. A una clienta asustada le dijo que era un gato pintado.
El astrónomo Tycho Brahe tenía en su castillo, como mascota, ___ | un alce/alce | un telescopio con lazo | una morsa | un pulpo | un mosquito gigante | También llevaba una nariz postiza de metal. Un personaje.
En Marte, las puestas de sol son de color ___ | azul/azules/azulado | verde | negro | morado | marrón chocolate | Allí el cielo es rojizo de día y azulado al anochecer.
En 2013, el robot Curiosity, que estaba solo en Marte, cantó ___ | cumpleaños feliz/el cumpleaños feliz/feliz cumpleaños/happy birthday | la macarena | un villancico | el himno de la nasa | una nana | Se lo cantó a sí mismo, vibrando. Qué pena, ¿no?
En 2001, una cadena de pizzerías mandó una pizza a ___ | el espacio/espacio/la estación espacial/al espacio/estación espacial | la cima del everest | la reina de inglaterra | un submarino | un volcán | Llegó a la Estación Espacial. Eso sí es reparto a domicilio.
En 1965, un astronauta coló a escondidas en la nave ___ | un bocadillo/bocadillo/un sándwich/sándwich/un bocata/un bocadillo de carne | un gato | una guitarra | un balón | un pijama de rayas | Al morderlo empezó a soltar migas flotando, y se acabó la fiesta.
En 1948, en Estados Unidos, soltaron con paracaídas desde un avión a decenas de ___ | castores/castor | vacas | carteros | gallinas | futbolistas | Había que mudarlos a otro valle, y llegaron casi todos tan contentos.
En Australia hay voluntarios que tejen jerséis de lana para ___ | pingüinos/los pingüinos/pingüino | farolas | caballos de carreras | peces | tazas de váter | Los protegían cuando se manchaban de petróleo.
Cuando en 1913 empezó el servicio de paquetes en Estados Unidos, hubo quien mandó por correo ___ | a sus hijos/hijos/a un niño/niños/a los niños/a un bebé/bebés/un niño/a su hijo | a la suegra | una sopa caliente | su propia casa | un beso | Con los sellos en el abrigo y el cartero de la mano.
Unos científicos japoneses demostraron que a las vacas les pican menos moscas si las pintas como ___ | cebras/una cebra/cebra | leopardos | mariquitas | jirafas | señales de tráfico | Les dieron un premio Ig Nobel, que es el Nobel de la risa.
En Botsuana, para espantar a los leones, algunos ganaderos pintan en el culo de las vacas ___ | unos ojos/ojos/dos ojos/un ojo | una llama | la bandera | un león más grande | un bigote | El león cree que lo han visto y se va con disimulo.
`.trim().split('\n').map(l=>{const [q,v,a,b,c,d,x]=l.split(' | '),s=v.split('/');return{q:q.replace(/^\* /,''),nav:q[0]==='*',v:s[0],si:s,t:[a,b,c,d].map(lima),x}});
 /* ================= TELE ================= */
 const VISTOS='calo-cuela',mezcla=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const juega=()=>!!G&&G.juego==='cuela',va=f=>juega()&&G.fase===f&&!!G.cue;
 const dato=()=>DATOS.find(o=>o.q===G.cue.q)||DATOS[0];
 /* no vuelve a salir ninguno hasta que se gasta el banco; la primera ronda y casi la mitad de las demás, de Navidad */
 function saca(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTOS))}catch(e){}if(!Array.isArray(v))v=[];v=v.filter(x=>typeof x==='string');
  let l=DATOS.filter(o=>!v.includes(o.q));if(l.length<1){v=v.slice(-30);l=DATOS.filter(o=>!v.includes(o.q))}
  const nav=G.ronda===1||Math.random()<.4,m=l.filter(o=>o.nav===nav),x=una(m.length?m:l);
  try{localStorage.setItem(VISTOS,JSON.stringify([...v,x.q]))}catch(e){}return x}
 const una=l=>l[Math.floor(Math.random()*l.length)];
 /* por equipos con un móvil por persona escribe uno de cada equipo, por turnos; si su móvil se va, sigue otro */
 function escritor(e,no){const l=dentro().filter(p=>p.e===e&&p.id!==no);if(!l.length)return '';G.rep.cuela=G.rep.cuela||{};return Reglas.turno(l.map(p=>p.id),G.rep.cuela,no)}
 function plantea(){
  const o=saca();G.cue={q:o.q,ideas:{},ops:null,quita:[]};
  const d={q:o.q,ideas:{},buena:{},suya:{}};if(porEquipos())d.esc=equipos().map(e=>escritor(e.i)).filter(Boolean);return d}
 const escribe=p=>!G.d.esc||G.d.esc.includes(p.id);
 const juegaP=p=>G.fase!=='jugar'||!juega()||escribe(p);
 const mios=(o,p)=>o.de.some(i=>i===p.id||porEquipos()&&G.j[i]&&G.j[i].e===p.e);
 /* lo que llega de un móvil. Al escribir, {t:texto,i:número de envío}; al votar, la clave de una opción */
 function recibe(p,v){
  if(va('jugar')){
   if(!v||typeof v!=='object'||typeof v.t!=='string'||v.t.length>200||!escribe(p))return null;const t=lima(v.t),i=String(v.i||'').slice(0,12);if(!pega(t))return null;
   if(acierta(dato(),t)){if(G.d.buena[p.id]!==i){G.d.buena[p.id]=i;delete G.resp[p.id];emitir();fichas()}return null}
   return{t,i}}
  if(!va('votar')||!G.cue.ops||typeof v!=='string')return null;const o=G.cue.ops.find(o=>o.k===v);if(!o)return null;
  if(mios(o,p)){if(G.d.suya[p.id]!==v){G.d.suya[p.id]=v;emitir()}return null}
  return v}
 /* «Dame una idea»: una trola de la casa por persona y ronda, repartidas para que se repitan lo menos posible */
 function oye(p,m){
  if(m.a==='quita'){if(p.id===capitan())borra(m.v);return}
  if(!va('jugar')||m.a!=='idea'||!escribe(p)||G.d.ideas[p.id])return;const o=dato(),n=t=>Object.values(G.d.ideas).filter(x=>x===t).length,mn=Math.min(...o.t.map(n));
  G.d.ideas[p.id]=una(o.t.filter(t=>n(t)===mn));emitir()}
 function cierra(){if(!G.cue)return;if(G.fase==='jugar')aVotar();else cuenta()}
 function aVotar(){
  const o=dato(),l=[];
  Object.keys(G.resp).forEach(i=>{if(!G.j[i])return;const t=G.resp[i].t,x=l.find(y=>igual(y.t,t));if(x){x.de.push(i);if(t.length>x.t.length)x.t=t}else l.push({t,de:[i]})});
  mezcla(o.t).forEach(t=>{if(l.length<3&&!l.some(x=>igual(x.t,t)))l.push({t,de:[],casa:1})});
  l.push({t:lima(o.v),de:[],si:1});
  ponOps(mezcla(l).map(x=>({...x,k:azar(4)})));G.resp={};G.d.ideas={};/* G.d.buena se queda: quien escribió la verdad y nada más tiene que poder votarla */
  G.tot=Math.round((SEG.votar+G.cue.ops.length*1.5)*RITMO[G.cfg.ritmo].x);G.hasta=Date.now()+G.tot*1000;fase('votar')}
 function ponOps(l){G.cue.ops=l;G.d.ops=l.map(o=>[o.k,o.t])}
 /* fuera una respuesta que no gusta. Quien la había votado vota otra vez. Si es la verdad, no se dice: se cambia de dato */
 function borra(k){
  if(!va('votar'))return;const o=G.cue.ops.find(o=>o.k===k);if(!o)return;
  if(o.si){toast('Cambiamos de dato');devolver();G.ronda--;ronda();return}
  const l=G.cue.ops.filter(x=>x!==o),d=dato();Object.keys(G.resp).forEach(i=>{if(G.resp[i]===k)delete G.resp[i]});G.cue.quita.push(o.t);
  if(l.length<4)mezcla(d.t).some(t=>!l.some(x=>igual(x.t,t))&&!G.cue.quita.some(x=>igual(x,t))&&l.splice(Math.floor(Math.random()*(l.length+1)),0,{t,de:[],casa:1,k:azar(4)}));
  ponOps(l);G.hasta=Math.max(G.hasta,Date.now()+15000);clearTimeout(cierre);cierre=0;toast('Respuesta quitada');pintar();emitir()}
 /* turrones: 4 por dar con la verdad y 1 por cada persona que pica en tu trola, hasta 4. Si varios la escribieron igual, cobran todos */
 function puntos(ops,R){
  const p={},mas=(i,n)=>{p[i]=(p[i]||0)+n};
  ops.forEach(o=>{const v=Object.keys(R).filter(i=>R[i]===o.k);if(o.si)v.forEach(i=>mas(i,ACIERTA));else if(v.length)o.de.forEach(i=>mas(i,Math.min(TOPE,v.filter(x=>x!==i).length)))});
  Object.keys(p).forEach(i=>{if(!p[i])delete p[i]});return p}
 function cuenta(){
  const R={};Object.keys(G.resp).forEach(i=>{if(G.j[i])R[i]=G.resp[i]});G.resp=R;G.cue.ops.forEach(o=>o.v=mezcla(Object.keys(R).filter(i=>R[i]===o.k)));
  G.cue.ops.forEach(o=>o.de=o.de.filter(i=>G.j[i]));G.paso=0;G.d.sol=lima(dato().v);G.d.votos={};G.d.x=dato().x;
  const p=puntos(G.cue.ops,R);if(G.final)Object.keys(p).forEach(i=>p[i]*=2);G.d.pts=p;suspense()}
 /* ---- el destape: una trola por paso, de menos a más votada. Primero quién ha picado y, un momento después, de quién era ---- */
 const picadas=()=>G.cue.ops.filter(o=>!o.si&&o.v.length).sort((a,b)=>a.v.length-b.v.length);
 let tQuien=0;
 function destape(){
  clearTimeout(tPaso);clearTimeout(tQuien);const l=picadas(),n=l.length;fase('suspense');const k=G.k,paso=Math.max(1900,Math.min(4300,25000/Math.max(1,n)));
  const sigo=()=>G.k===k&&G.fase==='suspense';
  const enseña=()=>{if(!sigo())return;
   if(G.paso>n){drumroll(1.7);const c=document.querySelector('.cues');if(c)c.innerHTML=verdadYa();tPaso=setTimeout(revelar,1900);return}
   const o=l[G.paso-1],c=document.querySelector('.cues');if(c)c.innerHTML=ficha(o);encaja();guardar();o.v.slice(0,8).forEach((_,i)=>tone(420+i*70,.09,'square',.07,.15+i*.12));
   tQuien=setTimeout(()=>{if(!sigo())return;const q=document.querySelector('.cuq');if(q)q.classList.add('ya');hit(0,.5,.25,260);tone(150,.35,'sawtooth',.12,.05)},paso*.48);
   tPaso=setTimeout(()=>{if(!sigo())return;G.paso++;enseña()},paso)};
  if(G.paso)enseña();else tPaso=setTimeout(()=>{if(sigo()){G.paso=1;enseña()}},n?1500:900)}
 const hueco=(q,t,c='')=>{const [a,b]=q.split('___');return `${esc(a)}<b class="cuh ${c}">${t?esc(t):'<i></i>'}</b>${esc(b||'')}`};
 const quienes=l=>l.map((i,k)=>{const p=G.j[i];return p?`<span style="--c:${p.c};--i:${k}">${caraDe(p)}<b>${esc(p.n)}</b></span>`:''}).join('');
 const y=l=>l.join(', ').replace(/, ([^,]*)$/,' y $1'),noms=l=>y(l.filter(i=>G.j[i]).map(i=>G.j[i].n));
 function ficha(o){
  const n=o.v.length,g=(G.final?2:1)*Math.min(TOPE,n);
  return `<p class="cud">${hueco(G.cue.q,o.t,'mal')}</p><p class="note">${n===1?'Ha picado':'Han picado'}</p><div class="cup ${n>8?'muchos':''}">${quienes(o.v)}</div><div class="cuq ${quieto()?'ya':''}"><b class="sello">¡Trola!</b><p>${o.casa||!o.de.length?'Es una trola de la casa: no cobra nadie':`La ha colado <b>${esc(noms(o.de))}</b> <i>+${g}</i>`}</p></div>`}
 const verdadYa=()=>`<p class="cud">${hueco(G.cue.q,'')}</p><p class="ans m" id="intriga">Y la verdad es…</p>`;
 /* ---- pantallas de la tele ---- */
 function tele(){
  const d=G.d,vota=G.fase==='votar',n=vota?G.cue.ops.length:0;
  const c=vota?`<div class="cuw"><p class="cud">${hueco(d.q,'')}</p><div class="cuo ${n>9?'muchas':n>6?'bastantes':''}">${G.cue.ops.map((o,i)=>`<div style="--i:${i}"><i>${i+1}</i><b>${esc(o.t)}</b><button data-cu="${o.k}" aria-label="Quitar la respuesta ${i+1}" title="Quitar esta respuesta">×</button></div>`).join('')}</div></div>`
   :`<div class="card cuc"><p class="cud">${hueco(d.q,'')}</p><p class="q2">${d.esc?`Escribe la trola: ${esc(noms(d.esc))}. Los demás, soplad bajito.`:'Escribid en el móvil una mentira que cuele.'}</p><p class="note">Que suene a verdad: luego votamos cuál es la buena.</p></div>`;
  return `<section class="hoja juego cuj">${cab(vota?'¿Cuál es la verdad?':juego('cuela').name)}<div class="centro">${c}</div>${G.hasta?reloj():'<span></span>'}${vota?'':'<button class="btn sm ghost otra" data-t="otra">Cambiar dato</button>'}</section>`}
 function desenlace(tap){
  if(!G.cue||!G.cue.ops)return '';
  if(tap)return `<div class="card cues">${verdadYa().replace('Y la verdad es…',picadas().length?'¿Quién ha picado?':'Nadie ha picado…')}</div>`;
  const b=G.cue.ops.find(o=>o.si),l0=G.cue.ops.filter(o=>!o.si).sort((a,c)=>c.v.length-a.v.length),l=l0.length>9&&l0[0].v.length?l0.filter(o=>o.v.length):l0,sin=l0.length-l.length,n=b.v.length,m=(G.final?2:1);
  return `<div class="card cuf"><p class="cud">${hueco(G.cue.q,b.t,'bien')}</p><p class="cux">${esc(G.d.x||'')}</p><p class="q2">${n?`${n===1?'Lo ha adivinado':'Lo han adivinado'}: <b>${esc(noms(b.v))}</b> <i>+${ACIERTA*m}</i>`:'¡No lo ha adivinado nadie!'}</p><div class="cul ${l.length>9?'muchas':''}">${l.map(o=>`<div class="${o.v.length?'':'cero'}"><b>${esc(o.t)}</b><span>${o.de.length?esc(noms(o.de)):'De la casa'}${o.v.length?` · ${o.v.length===1?'pica 1':'pican '+o.v.length}`:''}</span></div>`).join('')}</div>${sin?`<p class="note">${sin===1?'La otra trola no ha engañado':`Las otras ${sin} trolas no han engañado`} a nadie.</p>`:''}</div>`}
 /* un jugador que vuelve con otro identificador, y uno que se quita */
 function cambiaId(v,n){
  const k=o=>{if(o&&o[v]!==undefined){o[n]=o[v];delete o[v]}},l=a=>a&&a.forEach((x,i)=>{if(x===v)a[i]=n});if(!juega()||!G.cue)return;
  k(G.d.ideas);k(G.d.buena);k(G.d.suya);l(G.d.esc);(G.cue.ops||[]).forEach(o=>{l(o.de);l(o.v)})}
 function quita(id){if(!juega()||!G.cue)return;if(G.d.esc)relevo(id);(G.cue.ops||[]).forEach(o=>{if(o.v)o.v=o.v.filter(i=>i!==id);if(G.fase!=='votar')o.de=o.de.filter(i=>i!==id)})}
 /* si quien escribe por su equipo se va, escribe otra persona del equipo; si no queda nadie, el equipo se queda sin trola */
 function relevo(ido){
  let hay=false;G.d.esc=G.d.esc.map(i=>{const p=G.j[i];if(i!==ido&&p&&vivo(p)||G.resp[i])return i;const e=p?p.e:(G.fuera[i]&&G.fuera[i].p||{}).e,n=escritor(e,i);if(n)hay=true;return n||i});return hay}
 setInterval(()=>{if(!red||eligiendo||!va('jugar')||!G.d.esc)return;if(relevo()){pintar();emitir()}},1000);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-cu]');if(!b||typeof G==='undefined'||!G||eligiendo)return;A();
  if(b.dataset.seguro){borra(b.dataset.cu);return}b.dataset.seguro=1;b.textContent='¿Quitar?';setTimeout(()=>{if(b.isConnected){delete b.dataset.seguro;b.textContent='×'}},3500)});

 /* ================= MÓVIL ================= */
 const mia=()=>{try{const m=JSON.parse(memo('cuela'));return m&&m.k===E.k&&!(m.i&&(E.d.buena||{})[M.id]===m.i)?m:null}catch(e){return null}};
 const mvHueco=(t)=>`<p class="cum">${hueco(E.d.q,t)}</p>`;
 function limpiaEnvio(){env=null;pend=null;edita=false;mvGuarda()}
 /* devuelve lo que se pinta y la clave que evita repintarlo mientras se escribe */
 function movil(p){
  const d=E.d,vota=E.fase==='votar',yo2=M.id;
  if(!vota){
   if(d.esc&&!d.esc.includes(yo2)){const q=E.js.find(x=>x.e===p.e&&d.esc.includes(x.id));return[espera(q?'Escribe '+esc(q.n):'Tu equipo escribe',q?'Sóplale una mentira que cuele, bajito.':'Mira la tele.',4)+mvHueco(''),'cuesp'+E.k+(q?q.id:'')]}
   const b=(d.buena||{})[yo2];if(b&&env&&env.v&&env.v.i===b){limpiaEnvio();bor.buena=1;bor.v='';mvGuarda();vibra([60,40,60])}
   if((env||p.ok)&&!edita){const ya=!pend;return[`<div class="espera enviada"><h2>${ya?'¡Trola enviada!':'Enviando…'}</h2>${env&&env.v?mvHueco(lima(env.v.t)):''}<p class="${ya?'llego':'yendo'}">${ya?'✓ Ahora, cara de póquer.':'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">Cambiarla</button></div>`,'enviada'+ya+E.k]}
   const id=(d.ideas||{})[yo2]||'';
   return[`<div class="pm"><h2>${bor.buena?'¡Esa es la verdad!':'Escribe una mentira'}</h2>${tiempo()}</div>${bor.buena?'<p class="cub" role="alert">Lo has clavado, pero no lo digas. Ahora inventa una trola.</p>':''}<p class="cum">${hueco(d.q,bor.v?lima(bor.v):'')}</p><input id="txt" class="tin" maxlength="${MAX}" autocomplete="off" autocapitalize="none" enterkeyhint="send" aria-label="Tu mentira" placeholder="Lo que va en el hueco" value="${esc(bor.v||'')}">${mvEnviar('cuela')}${id?`<button class="btn ghost cui" data-m="cuusa">Usar: ${esc(id)}</button>`:`<button class="btn ghost" data-m="cuidea">Dame una idea</button>`}`,'form'+edita+E.k+(bor.buena||'')+id]}
  const l=d.ops||[];
  const manda1=E.cap===M.id,q0=manda1&&M.cuq===E.k,pide=manda1?'<button class="btn ghost" data-m="cuq">Quitar una respuesta…</button>':'';
  if(q0)return[`<h2>¿Cuál quitamos?</h2><p>Si alguna no os gusta, tócala y desaparece para todos.</p><div class="cuv quita">${l.map(([k,t],i)=>`<button data-m="cufuera" data-id="${esc(k)}"><i>${i+1}</i><b>${esc(t)}</b></button>`).join('')}</div><button class="btn ghost" data-m="cuq">No quitar ninguna</button>`,'quita'+E.k+l.map(o=>o[0])];
  const m=mia(),no=(d.suya||{})[yo2];
  if(env&&(!l.some(o=>o[0]===env.v)||env.v===no)){const q=env.v===no;limpiaEnvio();toast(q?(E.uno||E.eq.length?'Esa es la vuestra. Vota otra.':'Esa es la tuya. Vota otra.'):'Esa respuesta la han quitado. Vota otra.')}
  if((env||p.ok)&&!edita){const ya=!pend,o=env&&l.find(o=>o[0]===env.v);return[`<div class="espera enviada"><h2>${ya?'Voto guardado':'Enviando tu voto…'}</h2>${o?`<p class="tuya"><span>${E.uno?'Habéis votado':'Has votado'}</span><b>${esc(o[1])}</b></p>`:''}<p class="${ya?'llego':'yendo'}">${ya?'✓ La tele ya lo tiene.':'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">Cambiar el voto</button></div>${pide}`,'enviada'+ya+manda1+E.k+(env?env.v:'')]}
  return[`<div class="pm"><h2>¿Cuál es la verdad?</h2>${tiempo()}</div><div class="cumv">${mvHueco('')}</div><div class="cuv">${l.map(([k,t],i)=>{const suya=k===no||m&&igual(m.t,t);return `<button data-m="vota" data-id="${esc(k)}" ${suya?'disabled':''} aria-pressed="${!!env&&env.v===k}"><i>${i+1}</i><b>${esc(t)}</b>${suya?`<small>${E.uno||E.eq.length?'La vuestra':'La tuya'}</small>`:''}</button>`}).join('')}</div>${edita?mvDejar():''}${pide}`,'form'+edita+manda1+E.k+'v'+l.map(o=>o[0])+(no||'')]}
 function envia(t){const v={t:lima(t),i:azar(3)};memo('cuela',JSON.stringify({k:E.k,...v}));delete bor.buena;bor.v=v.t;manda(v)}
 ACM.cuela=()=>{const i=$('txt'),t=i?i.value:'';if(!pega(t)){mvFalla('Escribe algo, o pide una idea.',i);return}envia(t)};
 ACM.cuidea=b=>{if(mvDice({t:'cuela',id:M.id,k:E.k,a:'idea'})){b.disabled=true;setTimeout(()=>b.disabled=false,2500)}};
 ACM.cuusa=()=>{const t=(E.d.ideas||{})[M.id];if(t)envia(t)};
 ACM.cuq=()=>{M.cuq=M.cuq===E.k?'':E.k;pintarM();scrollTo(0,0)};
 ACM.cufuera=b=>{if(mvDice({t:'cuela',id:M.id,k:E.k,a:'quita',v:b.dataset.id})){M.cuq='';pintarM()}};
 /* mientras se escribe, la frase de arriba se va completando */
 document.addEventListener('input',e=>{if(!M||!E||E.juego!=='cuela'||e.target.id!=='txt')return;const h=document.querySelector('#mvcuerpo .cum .cuh'),t=lima(e.target.value);if(h){h.textContent=t;if(!t)h.innerHTML='<i></i>'}});
 /* a quien no haya enviado se le envía solo lo escrito cuando quedan tres segundos */
 setInterval(()=>{if(!M||!E||!M.dentro||M.echado||E.juego!=='cuela'||E.fase!=='jugar'||!fin||fin-Date.now()>3200||M.autocu===E.k||env&&!edita)return;const i=$('txt');if(!i||!pega(i.value))return;M.autocu=E.k;envia(i.value)},250);
 function pieM(){
  const m=mia(),n=E.d.pts&&E.d.pts[M.id];return `${E.d.x?`<p>${esc(E.d.x)}</p>`:''}${m&&n?`<p class="note">${E.uno?'Vuestra':'Tu'} trola: «${esc(m.t)}»</p>`:''}`}

 JUEGOS.push({id:'cuela',min:3,seg:75,mas:60,grupo:'movil',tono:['risa'],que:'Inventad un final falso y adivinad el verdadero',name:'Cuela la trola',wl:['Cuela','la trola'],color:'#8c2f5e',
  pasos:['Sale un dato curioso con un hueco. En el móvil, rellenadlo con una mentira que suene a verdad. Si no se os ocurre, pedid una idea.','La tele mezcla la verdad con todas las trolas. Votad la que creáis verdadera: la propia no vale.','Dar con la verdad da 4 turrones.','Cada persona que pique en tu trola te da 1 turrón, hasta 4.'],
  get eqp(){return porEquipos()?['Sale un dato curioso con un hueco. Escribe una persona de cada equipo, por turnos: una mentira que suene a verdad. Los demás, soplad.','La tele mezcla la verdad con las trolas. Votáis todos, cada uno en su móvil; la de vuestro equipo no vale.','Dar con la verdad da 4 turrones.','Cada persona que pique en la trola le da 1 turrón a quien la escribió, hasta 4.']:this.eq},
  eq:['Sale un dato curioso con un hueco. Cada equipo lo rellena con una mentira que suene a verdad. Si no se os ocurre, pedid una idea.','La tele mezcla la verdad con todas las trolas. Votad la que creáis verdadera: la propia no vale.','Dar con la verdad da 4 turrones.','Cada equipo que pique en vuestra trola os da 1 turrón, hasta 4.']});
 DIB.cuela=()=>dibu(`<path d="M22 58q0-32 78-32t78 32v46q0 32-78 32-12 0-22-1l-34 34 6-40q-28-8-28-25Z" fill="#fff6dc"/><path d="M46 62h64M46 84h26" stroke-width="7"/><path d="M80 74h74v24H80Z" fill="#f0b428"/><path d="M90 88h10M108 88h10M126 88h10" stroke-width="5"/><path d="M116 184q-4-34 26-36t30 36Z" fill="#c8281c"/><circle cx="142" cy="132" r="25" fill="#f2b896"/><path d="M117 128q0-26 26-26t24 24q-20-10-50 2Z" fill="#221c15"/><path d="M122 130h16v9h-16ZM146 130h16v9h-16ZM138 134h8" fill="#221c15" stroke-width="3"/><path d="M132 146q10 7 20 0" stroke-width="4"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={rehace:1,valida:1,/* se corrige el voto; lo que alguien escribió se quita tocándolo en la votación */
  recalcula:(R,s,q)=>{const O=G.cue&&G.cue.ops;if(!O)return{};const v=O.find(o=>o.si);s.forEach(i=>R[i]=v.k);O.forEach(o=>o.v=Object.keys(R).filter(i=>R[i]===o.k));const p=puntos(O,R);q.forEach(i=>delete p[i]);return p}};
 return{DATOS,lima,igual,acierta,puntos,plantea,juega:juegaP,recibe,oye,cierra,destape,tele,fin:desenlace,cambiaId,quita,movil,pie:pieM,borra,picadas}
})();
