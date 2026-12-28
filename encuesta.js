/* ================= LA ENCUESTA: la familia contesta y luego adivina lo más dicho =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Encuesta en unas pocas líneas.
   Pasos (G.d.paso): escribe en la fase 'jugar'; panel, robo y fin en la fase 'votar'.
   Las respuestas se agrupan al cerrar y se olvida de quién era cada una. Lo que falta por destapar va en G.enc, nunca
   en G.d, que llega entero a todos los móviles. Las respuestas «de la casa» son nuestras y no llevan votos. */
const Encuesta=(()=>{
 /* pregunta > respuestas en orden, de la más típica a la menos. Con / van otras formas de decir lo mismo */
 const BANCO=`
Di algo que siempre falta en una cena de Navidad > hielo/hielos/cubitos, sillas/asientos/taburetes, pan/barra de pan, sitio/espacio/hueco, servilletas, sacacorchos/abridor/abrebotellas, cubiertos/tenedores/cucharas/cuchillos, vasos/copas, silencio/tranquilidad/calma, tiempo
Di algo que se come en Nochebuena > gambas/langostinos/marisco, turrón/turrones, jamón/ibérico, sopa/caldo/consomé, cordero/cabrito, pavo/pollo, pescado/besugo/lubina/merluza/bacalao, canapés/entrantes/aperitivos, queso, polvorones/mantecados, canelones, mazapán
Di algo que se cuelga en el árbol de Navidad > bolas/bola, luces/bombillas, estrella, espumillón/guirnalda/cinta, lazos, campanas/cascabeles, caramelos/bastones/piruletas, ángeles, chocolatinas/bombones, piñas, copos de nieve/copos
Di una figura que no puede faltar en el belén > niño Jesús/niño/bebé, María/virgen, José/san José, burro/mula, buey/vaca, Reyes Magos/Reyes/Melchor/Gaspar/Baltasar, pastores/pastor, ovejas/corderos, ángel, camellos, estrella, caganer
Di algo que hace todo el mundo en Nochevieja > comer uvas/uvas/tomar las uvas, brindar/brindis, bailar, ver la tele/ver las campanadas/campanadas, cenar/comer mucho, abrazarse/abrazos/besos/felicitar, ponerse guapo/arreglarse/vestirse bien, llevar algo rojo/ropa interior roja, trasnochar/acostarse tarde, mandar mensajes/llamar por teléfono, tirar petardos/petardos
Di un regalo que nunca falla > colonia/perfume, calcetines, libro, ropa/jersey/camiseta, juguete/juguetes, chocolate/bombones, pijama, bufanda/guantes, juego de mesa/juego, flores/planta, zapatillas
Di algo que se oye en todas las cenas de familia > está muy bueno/qué rico/qué bueno, no puedo más/estoy lleno/estoy llena, come más/come un poco más/repite, cuánto has crecido/qué mayor estás/qué grande estás, risas/carcajadas, pásame el pan/pásame la sal, a la mesa/a cenar, villancicos/música, la tele, discusiones/gritos, brindis/chinchín
Di un villancico > Los peces en el río/peces/pero mira cómo beben/beben y beben, Campana sobre campana/campana, Noche de paz, El tamborilero/tamborilero, Hacia Belén va una burra/burra/rin rin, Ay del chiquirritín/chiquirritín, Fum fum fum/fum, Navidad Navidad/jingle bells/dulce Navidad, Arre borriquito/arre borriquito, Ya vienen los Reyes, Blanca Navidad
Di algo que se hace la mañana de Reyes > abrir regalos/regalos/abrir los regalos, desayunar roscón/roscón/comer roscón, madrugar/levantarse temprano, jugar/estrenar juguetes, chocolate con churros/chocolate, hacer fotos/fotos, ir a casa de los iaios/visitar a la familia/visitar a los abuelos, buscar los zapatos/mirar los zapatos, recoger papeles/tirar papeles, gritar/dar saltos, mirar si han bebido los camellos/camellos
Di algo que se pone en la mesa en las fiestas > mantel, copas/vasos, velas, platos/vajilla, servilletas, cubiertos/tenedores/cuchillos, flores/centro de mesa/centro, pan, turrón/bandeja de turrones/dulces, vino/cava, camino de mesa
Di algo que se guarda en un trastero > adornos de Navidad/árbol de Navidad/belén, bicicleta/bici, maletas, ropa/ropa de otra temporada, herramientas/taladro, cajas, juguetes, muebles/sillas, esquís/patines, tienda de campaña, libros/apuntes
Di algo que se pierde siempre en casa > mando/mando de la tele, llaves, calcetines, móvil/teléfono, gafas, tijeras, bolígrafo/boli, paciencia, cargador, gomas del pelo/coletero, tapas/tapa del táper
Di algo que siempre se olvida al hacer la maleta > cepillo de dientes/cepillo, cargador, calcetines, pijama, ropa interior/bragas/calzoncillos, chanclas/zapatillas, bañador, gafas, crema/champú, chaqueta/abrigo, toalla
Di una verdura que los niños dejan en el plato > brócoli, espinacas, acelgas, judías verdes/judías, coliflor, guisantes, berenjena, calabacín, col/coles de Bruselas/repollo, lechuga/ensalada, pimiento, alcachofa
Di algo que se compra en una feria > algodón de azúcar/algodón, churros, manzana de caramelo/manzana caramelizada, globo/globos, palomitas, fichas/tickets/entradas, patatas fritas/patatas, tómbola/papeletas, peluche, chuches/golosinas, almendras garrapiñadas/garrapiñadas
Di una atracción de feria > noria, coches de choque/coches, montaña rusa, tren de la bruja/tren, tiovivo/caballitos/carrusel, sillas voladoras/sillas, saltamontes, pasaje del terror/casa del terror, barco pirata/barco, camas elásticas, tómbola
Di algo que haya en un cumpleaños > tarta/pastel, globos, velas, regalos, invitados/amigos, piñata, música, chuches/gominolas, canción/cumpleaños feliz, patatas/ganchitos, fotos
Di algo que se hace cuando llueve > ver una película/ver la tele/película, coger el paraguas/paraguas, quedarse en casa, leer, saltar en los charcos/charcos, jugar a juegos de mesa/juegos de mesa, dormir/siesta, mojarse, recoger la ropa/quitar la ropa tendida, cocinar/hacer un bizcocho, mirar por la ventana
Di algo que se hace en un viaje largo en coche > cantar, dormir, escuchar música/poner música, preguntar si falta mucho/cuánto falta, parar/hacer una parada, jugar al veo veo/veo veo, comer/merendar/picar, hablar/charlar, mirar por la ventana/ver el paisaje, marearse, mirar el móvil, discutir por el camino
Di algo que se hace en una siesta > dormir, roncar, soñar, taparse con una manta/manta, babear, poner la tele de fondo/tele, bajar la persiana/cerrar la persiana, quitarse los zapatos, poner la alarma/alarma, pedir silencio/silencio
Di algo que se hace antes de ir a dormir > lavarse los dientes/cepillarse los dientes, ponerse el pijama/pijama, leer/leer un cuento, apagar la luz, poner la alarma/alarma/despertador, dar las buenas noches/buenas noches/dar un beso, ir al baño/hacer pis, mirar el móvil, ver la tele, beber agua, ducharse
Di algo que se hace al levantarse > desayunar, ducharse/lavarse la cara, apagar la alarma/alarma/despertador, ir al baño/hacer pis, bostezar, estirarse, vestirse, mirar el móvil, abrir la ventana/subir la persiana, tomar café/café, hacer la cama, peinarse
Di una excusa para llegar tarde > tráfico/atasco/caravana, me he dormido/no ha sonado el despertador/despertador, he perdido el autobús/autobús, no encontraba las llaves/llaves, no encontraba aparcamiento/aparcar/aparcamiento, el tren/se ha retrasado el tren, estaba lloviendo/la lluvia/lluvia, me he perdido, me he entretenido, ya estaba saliendo/estoy llegando, el perro
Di una excusa para no hacer los deberes > se los comió el perro/el perro, se me olvidó/se me han olvidado/no me acordaba, me dejé el cuaderno/me dejé el libro/me los dejé en casa, estaba enfermo/me dolía la barriga/estaba malo, no los entendí/no los entendía, no tuve tiempo/no me dio tiempo, no sabía que había, estaba cansado/tenía sueño, se fue la luz, tenía entrenamiento, el ordenador no iba/ordenador
Di una tarea de casa que nadie quiere hacer > planchar, limpiar el baño/baño/limpiar el váter, fregar los platos/fregar/platos, sacar la basura/basura, limpiar los cristales/cristales/ventanas, doblar calcetines/doblar la ropa, barrer, limpiar el polvo/polvo, tender/tender la ropa, limpiar el horno/horno, vaciar el lavavajillas/lavavajillas, ordenar/recoger
Di algo que se hace con un perro > pasear/sacarlo a pasear/sacarlo, jugar, acariciarlo/acariciar, darle de comer/alimentarlo, bañarlo, tirarle la pelota/pelota, abrazarlo, enseñarle trucos/dar la pata/adiestrar, recoger la caca/caca, llevarlo al veterinario/veterinario, dormir con él/dormir
Di un nombre típico de perro > Toby, Luna, Max, Rocky, Coco, Bobby, Thor, Lola, Nala, Linda, Pancho, Chispa
Di un animal que da miedo > araña, serpiente/culebra, tiburón, león, cocodrilo, rata/ratón, avispa, lobo, murciélago, oso, cucaracha, escorpión
Di un animal muy lento > tortuga, caracol, perezoso, oruga/gusano, babosa, koala, estrella de mar, elefante, hipopótamo, pingüino
Di un animal que haga mucho ruido > perro, gallo, loro, burro, león, cigarra, mono, elefante, gallina, pato, lobo
Di algo que huela muy bien > flores/rosa, colonia/perfume, pan/pan recién hecho, café, bizcocho/tarta/galletas, ropa limpia, hierba mojada/césped, tierra mojada/lluvia, chocolate, vainilla, jabón/champú, mar
Di algo que huela fatal > pies/calcetines, basura, queso, caca/pedo, huevo podrido/huevo, cloaca/alcantarilla, pescado, coliflor, sudor/sobaco, zapatos/zapatillas, humo, establo
Di algo que hace mucho ruido > petardos/fuegos artificiales, trueno/tormenta, moto, aspiradora, taladro/martillo, tambor/batería, avión, sirena/ambulancia, bebé/niños, música/altavoz, secador, despertador/alarma
Di algo que siempre se acaba cuando más falta hace > papel higiénico/papel, batería/batería del móvil, leche, pilas, paciencia, tinta/tinta de la impresora, sal, pan, café, gasolina, detergente/jabón, aceite
Di algo que se guarda por si acaso > bolsas/bolsas de plástico, cajas, cables/cargadores, botones, tornillos, tarros/botes, ropa, papel de regalo, pilas, llaves, muebles, revistas
Di algo que se encuentra debajo del sofá > pelusas/polvo/pelusa, monedas/dinero, calcetín, juguete/juguetes, mando, pelota, migas/palomitas/comida, bolígrafo/lápiz, pieza de un juego/pieza/pieza de puzle, gato, pendiente/anillo
Di algo que llevan los iaios en los bolsillos > caramelos, pañuelo, monedas/cartera, llaves, gafas, palillo/palillos, bolígrafo, móvil, papel/lista de la compra, navaja, reloj
Di algo que dicen todos los padres > abrígate/ponte la chaqueta, a dormir/a la cama, porque lo digo yo, ten cuidado/cuidado, recoge tu cuarto/ordena tu cuarto/recoge, haz los deberes/deberes, apaga la luz, come/cómetelo todo, cuando seas mayor, lávate las manos, deja el móvil/deja la tablet, avisa cuando llegues
Di algo que piden siempre los niños > juguetes, chuches/caramelos/golosinas, helado, un cuento/cuento, ir al parque/parque, móvil/tablet, ver dibujos/dibujos/tele, perro/mascota, cinco minutos más, agua, brazos, pizza
Di un juego de patio de colegio > escondite, pillapilla/pilla pilla/tú la llevas, fútbol, comba/saltar a la comba, rayuela, goma, pañuelo/el pañuelo, canicas, polis y cacos/polis y ladrones, balón prisionero/quemados/matar, pollito inglés/escondite inglés, peonza
Di un juego de mesa > parchís, oca, Monopoly, ajedrez, dominó, Uno, cartas/baraja, Trivial, bingo, Scrabble, damas, Cluedo
Di un superhéroe > Spiderman, Superman, Batman, Hulk, Iron Man, Capitán América, Thor, Wonder Woman/Mujer Maravilla, Pantera Negra, Flash, Superlópez
Di un personaje de cuento > Caperucita/Caperucita Roja, Blancanieves, Cenicienta, Pinocho, lobo/lobo feroz, Peter Pan, los tres cerditos/tres cerditos/cerditos, Bella Durmiente, Gato con Botas, Pulgarcito, bruja, Ricitos de Oro
Di algo que haya en un castillo > rey/reina, princesa/príncipe, foso, torre, fantasma, dragón, mazmorra/calabozo, armadura, puente levadizo/puente, trono, caballero/soldados, muralla
Di algo que llevaría un pirata > parche, loro, espada/sable, garfio, pata de palo, sombrero, tesoro/cofre, mapa/mapa del tesoro, bandera, barco, catalejo, pendiente
Di algo que haya en una casa encantada > fantasma/fantasmas, telarañas/arañas, murciélagos, puertas que chirrían/puerta/puertas, velas, esqueleto/huesos, vampiro, bruja, espejo, polvo, gritos/ruidos, gato negro
Di algo que llevarías a una isla desierta > agua, comida, cuchillo/navaja, mechero/cerillas, barca/barco, móvil/teléfono, libro, tienda de campaña, amigo/familia, crema solar/crema, cuerda, sombrero/gorra
Di un superpoder que todos querrían > volar, invisibilidad/ser invisible/hacerse invisible, leer la mente, teletransporte/teletransportarse, viajar en el tiempo/parar el tiempo, superfuerza/fuerza, supervelocidad/velocidad/correr mucho, respirar bajo el agua, ver a través de las paredes/rayos X, hablar con los animales, no dormir, ser inmortal/inmortalidad
Di algo que se hace en un parque > columpiarse/columpio/columpios, correr, pasear, jugar/jugar a la pelota/fútbol, tirarse por el tobogán/tobogán, montar en bici/bicicleta, merendar/pícnic, dar de comer a los patos/patos, sentarse en un banco/sentarse, leer, pasear al perro, patinar
Di algo que se hace en la nieve > muñeco de nieve/muñeco, esquiar/esquí, tirar bolas/bolas de nieve/guerra de bolas, trineo/tirarse en trineo, resbalar/caerse, pasar frío/frío, hacer fotos, hacer un ángel/ángel, snowboard, beber chocolate caliente/chocolate, patinar
Di algo que se hace en la montaña > andar/caminar/senderismo, acampar, escalar, hacer fotos/fotos, bocadillo/comer un bocadillo/pícnic, buscar setas/setas, esquiar, respirar aire puro/respirar, ver el paisaje/mirar el paisaje, ver animales, perderse, cansarse
Di algo que se rompe con facilidad > vaso/copa, plato, móvil/pantalla, huevo, cristal/ventana, gafas, jarrón, bola de Navidad, juguete, medias, galleta, bombilla
Di algo que da mucha risa > cosquillas, chistes/chiste, caídas/alguien que se cae/caerse, payaso/payasos, pedo/pedos, película/película de risa, muecas/caras raras, vídeos, bebé/bebés, imitaciones/imitar, disfraz/disfraces, reírse sin querer/risa tonta
Di algo que da mucha pereza > madrugar/levantarse, planchar, limpiar, hacer deporte/gimnasio, ir a la compra/hacer la compra, estudiar/deberes, salir con frío, lunes/los lunes, fregar, ducharse, ordenar, hacer la maleta
Di algo que da mucha rabia > perder/perder un juego, los mosquitos/mosquito, golpearse el dedo del pie/dedo pequeño/dedo meñique, que se acabe la batería/batería, atascos/tráfico, que te despierten/despertarse, hacer cola/colas/esperar, mojarse los calcetines/calcetín mojado, que no funcione internet/internet/wifi, perder las llaves, anuncios, que se cuelen
Di algo que hace feliz a cualquiera > comer/comida, vacaciones, familia, un abrazo/abrazos, dormir/siesta, amigos, chocolate, música, regalos, playa, reír/risa, mascota/perro
Di algo que se dice al contestar el teléfono > diga/dígame, sí, hola, quién es, qué tal, qué pasa/qué quieres, buenas/buenos días, ahora no puedo/te llamo luego, no te oigo/me oyes, dónde estás, se ha equivocado
Di algo que se dice cuando alguien estornuda > Jesús, salud, ponte la chaqueta/abrígate, toma un pañuelo/pañuelo, qué susto, estás resfriado/te has resfriado, tápate/tápate la boca, otra vez, dinero/amor, achís
Di algo que se hace en una boda > bailar, comer, brindar, tirar arroz/arroz, llorar, hacer fotos/fotos, gritar vivan los novios/vivan los novios, tirar el ramo/ramo, cortar la tarta/tarta, casarse/dar el sí/sí quiero, cantar, quitarse los zapatos
Di una canción que todos bailan en una boda > Paquito el chocolatero/Paquito, Macarena, La conga/conga, Los pajaritos/pajaritos, vals, Bomba, Follow the leader/sigue al líder, Sevillanas, Mi gran noche, YMCA, Bamboleo, Saturday Night
Di algo que se lleva a una excursión > mochila, bocadillo/comida, agua/cantimplora, gorra, zapatillas/botas, crema/crema solar, chubasquero/paraguas, cámara/móvil, mapa, fruta/frutos secos, chaqueta, tiritas/botiquín
Di un oficio que quieren los niños > futbolista, bombero/bombera, policía, veterinario/veterinaria, astronauta, médico/doctora/doctor, profesor/profesora/maestra, cantante, youtuber, piloto, cocinero/cocinera, bailarina
Di un plato típico de España > paella, tortilla/tortilla de patatas, gazpacho/salmorejo, jamón, cocido, croquetas, fabada, pulpo, patatas bravas/bravas, churros, migas, calamares
Di algo que se hace en verano > ir a la playa/playa, bañarse/nadar/piscina, comer helado/helado, dormir la siesta/siesta, viajar/irse de vacaciones, tomar el sol/ponerse moreno, ir al pueblo/pueblo, sudar/pasar calor, salir por la noche/tomar la fresca, barbacoa, leer, ver las estrellas/estrellas
Di algo que hay en todos los pueblos > iglesia/campanario, plaza, bar, fuente, ayuntamiento, bancos/banco, gatos/perros, fiestas, campo/huerto, frontón, panadería/horno, abuelos/iaios/gente mayor
Di algo que pica > mosquito, avispa/abeja, guindilla/chile/picante, jersey de lana/lana/jersey, ortiga/ortigas, medusa, pulga/piojos, pimienta, barba, etiqueta/etiqueta de la ropa, wasabi, pimiento/pimiento de Padrón
Di algo que hace un cuñado en una cena > opinar/dar su opinión/saber de todo, cortar el jamón/jamón, contar chistes/chiste, beber/vino, hablar de fútbol/fútbol, discutir/llevar la contraria, dar consejos/consejo, quedarse dormido/dormirse/siesta, presumir/fardar
Di algo que se hace cuando no te ve nadie > cantar, bailar, sacarse los mocos/mocos/moco, comer a escondidas/comer, hablar solo/hablar, tirarse un pedo/pedo, poner caras en el espejo/espejo/poner caras, dormir, llorar
Di algo que no se debe hacer en una primera cita > eructar, mirar el móvil/móvil, hablar del ex/ex, llegar tarde, no pagar/pagar, mentir, sacarse un moco/moco/mocos, llevar a tu madre/madre, dormirse
Di algo que te despierta por la noche > ronquidos/ronquido/roncar, mosquito/mosquitos, ganas de hacer pis/pis/ir al baño, pesadilla/pesadillas, sed, calor, frío, vecinos/vecino, perro/gato, móvil/mensaje, tormenta/trueno
Di algo que hace un perro cuando se queda solo > robar comida/comida/comer, subirse al sofá/sofá, romper zapatillas/zapatillas/zapatos, hacerse pis/pis, dormir, beber del váter/váter, revolver la basura/basura, ladrar, llorar/aullar, mirar por la ventana/ventana
Di algo que se dice al ver a un bebé > qué mono/qué bonito/qué guapo, se parece a su padre/se parece, cuánto pesa/pesa, qué pequeñito/pequeño, cómo se llama/nombre, cuchi cuchi/cuchi, qué ojos/ojos, qué mofletes/mofletes, duerme bien/duerme, me lo como/para comérselo
Di algo que la gente hace fatal y cree que hace bien > cantar, bailar, conducir, aparcar, cocinar, contar chistes/chistes, hablar inglés/inglés, jugar al fútbol/fútbol, dar consejos/consejos, hacer fotos/fotos
Di algo que se hace en un ascensor > mirar al suelo/suelo, hablar del tiempo/tiempo, mirarse al espejo/espejo, saludar/decir hola, mirar el móvil/móvil, darle al botón/botón, callarse/silencio, cantar, aguantar la respiración/respirar
Di algo que no quieres encontrarte en la sopa > pelo, mosca, araña, uña, tirita, cucaracha, diente, gusano, calcetín, dedo
Di un motivo para discutir en un coche > el camino/perderse/GPS, la música/radio, la velocidad/ir rápido/correr, el aire acondicionado/aire/calor, aparcar/aparcamiento, la ventanilla/ventana, parar a hacer pis/pis/parar, quién conduce/conducir, el asiento/sitio
Di algo que haría un ladrón muy torpe > tropezar/caerse, dejar huellas/huellas, hacer ruido/ruido, estornudar, dejarse el móvil/móvil, quedarse dormido/dormirse, encender la luz/luz, romper un jarrón/jarrón, quedarse encerrado/encerrarse, llamar al timbre/timbre
Di algo que se presta y no vuelve nunca > dinero, libro, bolígrafo/boli, mechero, paraguas, jersey/ropa/chaqueta, táper/tupper, azúcar/sal, taladro/herramientas, cargador
Di un sitio donde la gente se queda dormida > sofá, tren/metro/autobús, cine, clase/colegio, playa, coche, avión, iglesia/misa, sala de espera/médico, oficina/trabajo
Di algo que llevaría una bruja en el bolso > varita, poción/pociones, sapo/rana, gato, móvil, libro de hechizos/libro/hechizos, manzana envenenada/manzana, escoba, araña/arañas, pintalabios/maquillaje
Di algo que haría un vampiro en la playa > ponerse a la sombra/sombra/sombrilla, quemarse/arder, echarse crema/crema, morder a alguien/morder/chupar sangre, dormir, esperar a la noche/noche, ponerse gafas de sol/gafas, nadar/bañarse, beber gazpacho/gazpacho/zumo de tomate
Di algo que pediría un gato en su carta a los Reyes > atún/pescado/sardinas, ratón, caja de cartón/caja, ovillo de lana/lana/ovillo, cojín/cama, leche, que se vaya el perro/perro, rascador, caricias/mimos, pájaro
Di algo que se rompe cuando vienen visitas > vaso/copa, plato, váter/cisterna, silla, jarrón, silencio, mando/tele, juguete, sofá, lámpara
Di algo que se compra y no se usa > bicicleta estática/bici estática/bicicleta, libro, vestido/ropa/camisa, zapatos, batidora/freidora, gimnasio/apuntarse al gimnasio, crema/cremas, vela/velas, agenda/cuaderno, videojuego/juego
Di algo que se hace para no fregar los platos > esconderse, ir al baño/baño, hacerse el dormido/dormir/dormirse, irse/escaparse, decir que te duele algo/me duele/dolor, coger el móvil/móvil, jugar con los niños/niños/jugar, romper un plato/romper, decir que luego lo haces/luego, bajar la basura/basura
Di algo que llevan siempre los turistas > cámara de fotos/cámara, gorra/sombrero, mochila, sandalias con calcetines/sandalias/chanclas, mapa/plano, riñonera, gafas de sol/gafas, crema solar/crema, palo de selfi/móvil, botella de agua/agua
Di algo que no sale bien a la primera > aparcar, tortilla de patatas/tortilla, doblar una sábana/sábana, montar un mueble/mueble, conducir, montar en bici/bici, nudo de corbata/corbata, cortar jamón/jamón, patinar, envolver un regalo/regalo, silbar, paella
Di algo que se dice antes de colgar el teléfono > adiós, hasta luego, venga/venga va, un beso/besos, vale/vale vale, ya hablamos/hablamos, te dejo/te tengo que dejar, cuídate, te quiero, recuerdos/saluda
Di algo que suena cuando todos duermen > nevera, grifo/gotera, reloj, ronquido/ronquidos, gato, perro, pasos/suelo, puerta, viento, vecinos/vecino, móvil
Di algo que da vergüenza delante de la familia > bailar, cantar, que enseñen fotos tuyas/fotos/foto, caerse/tropezar, pedo, que pregunten por el novio/novio/novia, eructar, llorar, dar un discurso/discurso, que te besen/besos/beso
Di algo que la gente se deja en un restaurante > paraguas, móvil, chaqueta/abrigo, propina, bolso, pan/comida, gafas, cartera, llaves, bufanda
Di algo que haría un pingüino de vacaciones > nadar/bañarse, tomar el sol/sol, comer helado/helado, pescar/pescado, pasar calor/calor, esquiar/nieve, hacerse fotos/fotos, dormir, buscar hielo/hielo, pasear/andar
Di algo que se hace con los pies > andar/caminar, chutar/dar patadas/fútbol, bailar, correr, pisar uvas/uvas, nadar, saltar, frenar/conducir, hacer cosquillas/cosquillas, pedalear/bici
`.trim().split('\n').map(l=>{const [q,r]=l.split(' > ');return{q,r:r.split(', ').map(a=>a.split('/'))}});
 const CASILLAS=6,FALLOS=3,ROBO=3,SEG={escribe:75,panel:30,robo:30},LADOS=[{n:'Los del turrón',c:'#a8261c'},{n:'Los del mazapán',c:'#28506e'}];

 /* ---- comparar respuestas: sin mayúsculas, tildes, artículos ni plurales ---- */
 const VACIAS=new Set('el la los las un una unos unas de del al a mi mis tu tus su sus y e o con en para por que muy mucho mucha muchos muchas mas lo se me es son'.split(' '));
 const raiz=w=>{if(w.length>3)w=w.replace(/s$/,'');if(w.length>3)w=w.replace(/e$/,'');return w.replace(/c$/,'z')};
 function clave(s){
  const l=String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(Boolean),u=l.filter(w=>!VACIAS.has(w));
  return(u.length?u:l).map(raiz).join(' ')}
 const POBRES=new Set('hacer ver ir tener comer poner jugar cosa casa comida algo alguien gente persona ropa mirar dar dejar'.split(' ').map(raiz));
 function letras(a,b){/* cuántas letras cambian de una palabra a otra */
  let f=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,f[j]+1,f[j-1]+(a[i-1]!==b[j-1]));f=n}return f[b.length]}
 const errata=(a,b)=>{const m=Math.min(a.length,b.length);return m>4&&!/\d/.test(a+b)&&a[0]===b[0]&&Math.abs(a.length-b.length)<3&&letras(a,b)<=(m>8?2:1)};
 /* «patatas» y «patatas fritas»: todas las palabras de la corta están en la larga. Si el intento es el largo, la casilla
    tiene que llevar su primera palabra: así no vale escribir una lista y acertar con cualquiera */
 const cabeEn=(c,k)=>{let x=c.split(' '),y=k.split(' ');const largo=y.length>x.length;if(!largo)[x,y]=[y,x];return x.every(w=>w.length>2&&!POBRES.has(w)&&y.includes(w))&&(!largo||x.includes(y.find(w=>!POBRES.has(w))))};
 const claves=r=>r.map(clave);
 /* qué entrada del banco es: igual, con una errata o, si la del banco es una sola palabra, que empiece por ella */
 function delBanco(k,B){
  let i=B.findIndex(c=>c.includes(k));if(i<0)i=B.findIndex(c=>c.some(x=>errata(x,k)));
  if(i<0){const p=k.split(' ')[0];if(p.length>2&&!POBRES.has(p))i=B.findIndex(c=>c.includes(p))}return i}
 const luce=s=>{const t=s.trim().replace(/\s+/g,' ').replace(/^(el|la|los|las|un|una|unos|unas)\s+(?=\S)/i,'').replace(/[.!¡]+$/,'');return t.charAt(0).toUpperCase()+t.slice(1)};
 /* textos sueltos → panel. Entra lo que se repite y lo que también está en el banco; el resto se lee al final */
 function agrupa(x,textos){
  const B=x.r.map(claves),g=[];
  for(const t of textos){const k=clave(t);if(!k)continue;const i=delBanco(k,B);
   let e=g.find(o=>i>=0?o.i===i:o.i<0&&(o.ks.includes(k)||o.ks.some(c=>errata(c,k))));
   if(!e)g.push(e={i,n:0,ks:i<0?[]:B[i].slice(),tx:i<0?'':luce(x.r[i][0]),ts:{},az:Math.random()});
   e.n++;const l=luce(t);e.ts[l]=(e.ts[l]||0)+1;if(!e.ks.includes(k))e.ks.push(k)}
  g.forEach(o=>{if(!o.tx)o.tx=Object.keys(o.ts).sort((a,b)=>o.ts[b]-o.ts[a]||a.length-b.length||(a<b?-1:1))[0]});/* como más se ha escrito, sin mirar quién llegó antes */
  const orden=(a,b)=>b.n-a.n||(a.i<0?99:a.i)-(b.i<0?99:b.i)||a.az-b.az,si=g.filter(o=>o.n>1||o.i>=0).sort(orden),P=si.slice(0,CASILLAS);
  B.forEach((ks,i)=>{if(P.length<CASILLAS&&!g.some(o=>o.i===i))P.push({i,n:0,ks,tx:luce(x.r[i][0])})});
  const sale=o=>({tx:o.tx,n:o.n,ks:o.ks});
  return{q:x.q,P:P.map(sale),otras:g.filter(o=>!P.includes(o)).sort((a,b)=>b.n-a.n||a.az-b.az).map(sale)}}
 /* a qué casilla se refiere un intento: primero la igual, luego la errata y luego la que comparte palabras */
 function busca(v,P){
  const k=clave(v);if(!k)return -1;
  for(const f of[c=>c===k,c=>errata(c,k),c=>cabeEn(c,k)])for(const vis of[0,1]){const i=P.findIndex(o=>!!o.vis===!!vis&&o.ks.some(f));if(i>=0)return i}
  return -1}

 /* ================= TELE ================= */
 const juega=()=>!!G&&G.juego==='encuesta'&&(G.fase==='jugar'||G.fase==='votar'),ritmo=s=>Math.round(s*RITMO[G.cfg.ritmo].x);
 const pon=s=>{G.tot=ritmo(s);G.hasta=Date.now()+G.tot*1000};
 /* preguntas sin repetir de una partida a otra en este navegador */
 function elige(n){
  let v=[];try{v=JSON.parse(localStorage.getItem('calo-encuesta'))}catch(e){}if(!Array.isArray(v))v=[];
  let l=BANCO.map((_,i)=>i).filter(i=>!v.includes(i));if(l.length<n){v=v.slice(-n);l=BANCO.map((_,i)=>i).filter(i=>!v.includes(i))}
  const s=[];while(s.length<n&&l.length)s.push(l.splice(Math.floor(Math.random()*l.length),1)[0]);
  try{localStorage.setItem('calo-encuesta',JSON.stringify([...v,...s]))}catch(e){}return s}
 function plantea(){
  if(G.ronda===1||!G.enc)G.enc={cola:[],lado:{},int:{},sal:{}};
  if(G.enc.cola.length){panel();return}
  G.enc.qs=elige(Math.min(3,Math.max(1,rondas()-G.ronda+1)));G.d={paso:'escribe',qs:G.enc.qs.map(i=>BANCO[i].q)};pon(SEG.escribe);music('ambiente');fase('jugar');doble()}
 const doble=()=>{if(G.final){sello('¡Turrones dobles!');fanfare()}};
 /* bandos: los equipos, si los hay. Sin equipos, dos por sorteo que duran todo el juego; quien llega tarde va al más corto */
 function bandos(){
  const l=dentro().length?dentro():lista();
  if(unMovil())return l.map(p=>({id:p.id,n:p.n,c:p.c,js:[p]}));
  if(porEquipos())return EQUIPOS.slice(0,G.cfg.eq).map((e,i)=>({id:'e'+i,n:'Equipo '+e.n,c:e.c,js:l.filter(p=>p.e===i)})).filter(b=>b.js.length);
  const L=G.enc.lado,b=l.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  const cuantos=x=>l.filter(p=>L[p.id]===x).length;b.forEach(p=>{if(L[p.id]===undefined)L[p.id]=cuantos(0)===cuantos(1)?Math.round(Math.random()):cuantos(0)>cuantos(1)?1:0});
  while(Math.abs(cuantos(0)-cuantos(1))>1){const x=cuantos(0)>cuantos(1)?0:1;L[b.find(p=>L[p.id]===x).id]=1-x}/* se ha ido gente: se igualan */
  return LADOS.map((e,i)=>({id:'l'+i,...e,js:l.filter(p=>L[p.id]===i)})).filter(b=>b.js.length)}
 function panel(){
  const E0=G.enc,p=E0.cola.shift(),B=bandos(),s=b=>E0.sal[b.id]||0,media=b=>b.js.reduce((a,p)=>a+p.s,0)/b.js.length,nueva=G.fase!=='jugar';
  const b=B.map(b=>[b,Math.random()]).sort(([a,x],[c,y])=>s(a)-s(c)||media(a)-media(c)||x-y)[0][0];/* empieza quien menos ha empezado y, si empatan, quien va por detrás */
  E0.sal[b.id]=s(b)+1;E0.pan=p;G.resp={};
  G.d={paso:'panel',q:p.q,bn:{id:b.id,n:b.n,c:b.c,ids:b.js.map(p=>p.id)},f:0,ac:0,turno:0,va:'',per:'',mal:[],ab:[]};saca();music('tension');siguiente();if(nueva)doble()}
 const saca=()=>{G.d.ab=G.enc.pan.P.map(o=>o.vis?{tx:o.tx,n:o.n,...(o.vis===2?{rob:1}:{})}:null)};
 const quedanP=()=>G.enc.pan.P.some(o=>!o.vis);
 function siguiente(){
  const d=G.d,I=G.enc.int,l=d.bn.ids.map(i=>G.j[i]).filter(p=>p&&vivo(p)&&lleno(p));
  if(!quedanP()){remata();return}if(d.f>=FALLOS||!l.length){robo();return}
  const c=p=>I[p.id]||0,m=Math.min(...l.map(c)),p=l.find(p=>c(p)===m);
  d.per=unMovil()&&p.m&&p.m.length?p.m[c(p)%p.m.length].n:p.n;I[p.id]=c(p)+1;d.va=p.id;d.turno++;pon(SEG.panel);fase('votar')}
 function fallo(tx){const d=G.d;d.f++;d.ult={tx:luce(tx||''),de:d.per,ok:0};if(tx)d.mal.push(luce(tx));buzz();siguiente()}
 function intento(v){
  const d=G.d,P=G.enc.pan.P,t=String(v||'').trim().slice(0,40);if(!clave(t)){fallo('');return}
  const i=busca(t,P);
  if(i>=0&&P[i].vis||i<0&&d.mal.some(x=>clave(x)===clave(t))){d.ult={tx:luce(t),de:d.per,ok:0,rep:1};d.turno++;G.hasta=Math.max(G.hasta,Date.now()+10000);pintar();emitir();return}/* ya estaba dicha: no cuenta como fallo */
  if(i<0){fallo(t);return}
  P[i].vis=1;d.ac++;d.ult={tx:P[i].tx,de:d.per,ok:1,i};saca();ding();papelillos(40);siguiente()}
 function robo(){
  const d=G.d;d.va='';if(!quedanP()||!dentro().some(p=>!d.bn.ids.includes(p.id))){remata();return}
  d.paso='robo';G.resp={};pon(SEG.robo);sello('¡Robo!');fase('votar')}
 /* un momento para ver la última casilla antes de enseñar el panel entero */
 function remata(){G.d.paso='fin';G.d.va='';G.hasta=0;G.enc.t=Date.now()+2600;fase('votar')}
 function cierraRobo(){
  const d=G.d,P=G.enc.pan.P,da=[];d.rob=Object.keys(G.resp).filter(i=>G.j[i]&&juegaP(G.j[i])).map(i=>{const x=busca(G.resp[i],P.map(o=>({ks:o.ks,vis:o.vis===1})));const ok=x>=0&&P[x].vis!==1;if(ok)da.push(x);return{id:i,tx:luce(G.resp[i]),ok:ok?1:0}});
  da.forEach(x=>P[x].vis=2);saca();da.length?ding():buzz();remata()}
 function acaba(){
  const d=G.d,pan=G.enc.pan,pts={};d.bn.ids.forEach(i=>{if(G.j[i]&&d.ac)pts[i]=Math.min(5,d.ac)});(d.rob||[]).forEach(o=>{if(o.ok&&G.j[o.id])pts[o.id]=ROBO});
  d.falt=pan.P.map(o=>o.vis?0:1);pan.P.forEach(o=>o.vis=o.vis||1);saca();d.ab.forEach((o,i)=>{if(d.falt[i])o.f=1});delete d.falt;d.otras=pan.otras.map(o=>({tx:o.tx,n:o.n}));
  const p=pan.P[0];d.sol=p&&p.n?'Lo más dicho: '+p.tx:'';repartir(pts)}
 /* se acaba el tiempo o alguien lo da por terminado: cada paso avanza siempre */
 function cierra(){
  const d=G.d,s=d.paso;
  if(s==='escribe'){/* se agrupan y se olvida quién ha escrito qué */
   const R=Object.keys(G.resp).filter(i=>G.j[i]).map(i=>G.resp[i]);G.resp={};
   G.enc.cola=G.enc.qs.map((q,n)=>agrupa(BANCO[q],R.flatMap(r=>unMovil()?[...new Map((r[n]||'').split(/[,;]/).slice(0,6).map(t=>[clave(t),t])).values()]:[r[n]||''])));panel()}
  else if(s==='panel'){const p=G.j[d.va];if(p&&vivo(p))fallo('');else siguiente()}
  else if(s==='robo')cierraRobo();else acaba()}
 const juegaP=p=>G.d.paso==='escribe'||G.d.paso==='robo'&&!G.d.bn.ids.includes(p.id);
 function recibe(p,v){
  const s=G.d.paso;if(s==='escribe'){if(!Array.isArray(v))return null;const r=G.d.qs.map((_,i)=>String(v[i]||'').trim().slice(0,unMovil()?90:40));return r.some(clave)?r:null}
  if(s!=='robo'||!juegaP(p)||typeof v!=='string')return null;const t=v.trim().slice(0,40);return clave(t)?t:null}
 function oye(p,m){
  if(G.juego!=='encuesta'||m.k!==G.k)return;const d=G.d;
  if(m.a==='junta'){if(m.id===capitan())junta(m.x,m.y);return}
  if(G.fase==='votar'&&d.paso==='panel'&&p.id===d.va&&m.n===d.turno)intento(m.v)}
 /* dos casillas ya destapadas que son lo mismo: se suman los votos. No cambia los turrones */
 function junta(x,y){
  const pan=G.enc&&G.enc.pan;if(!pan||x===y||!['votar','reveal'].includes(G.fase))return;const fin=G.fase==='reveal',l=[...pan.P.filter(o=>o.vis),...(fin?pan.otras:[])],a=l.find(o=>o.tx===x),b=l.find(o=>o.tx===y);if(!a||!b)return;
  const enP=o=>pan.P.includes(o),q=enP(a)!==enP(b)?enP(a)?a:b:b.n>a.n?b:a,z=q===a?b:a;/* se queda la del panel o la más votada */
  q.n+=z.n;q.ks=[...new Set([...q.ks,...z.ks])];const f=G.d.ab.filter(o=>o&&o.f).map(o=>o.tx);
  pan.P=pan.P.filter(o=>o!==z);pan.otras=pan.otras.filter(o=>o!==z);if(fin){pan.P.sort((a,b)=>b.n-a.n);G.d.otras=pan.otras.map(o=>({tx:o.tx,n:o.n}))}
  saca();G.d.ab.forEach(o=>{if(o&&f.includes(o.tx))o.f=1});toque='';toast('«'+z.tx+'» se suma a «'+q.tx+'»');
  if(!fin&&G.d.paso==='panel'&&!quedanP())remata();else{pintar();emitir()}}
 /* si quien tiene el turno pierde la conexión, contesta otra persona de su bando sin contar fallo */
 setInterval(()=>{
  if(!juega()||eligiendo||!red||G.fase!=='votar')return;const d=G.d;
  if(d.paso==='fin'&&Date.now()>=(G.enc.t||0))acaba();
  else if(d.paso==='panel'&&!(G.j[d.va]&&vivo(G.j[d.va]))&&dentro().length)siguiente()},400);
 function quita(id){
  const d=G.d;if(!juega()||G.fase!=='votar')return false;d.bn.ids=d.bn.ids.filter(i=>i!==id);if(d.rob)d.rob=d.rob.filter(o=>o.id!==id);
  if(d.paso!=='panel'||d.va!==id)return false;siguiente();return true}
 function cambiaId(v,n){
  const k=o=>{if(o&&o[v]!==undefined){o[n]=o[v];delete o[v]}},d=G.d;if(G.enc){k(G.enc.lado);k(G.enc.int);k(G.enc.sal)}
  if(G.juego!=='encuesta')return;if(d.va===v)d.va=n;if(d.bn){d.bn.ids=d.bn.ids.map(i=>i===v?n:i);if(d.bn.id===v)d.bn.id=n}(d.rob||[]).forEach(o=>{if(o.id===v)o.id=n})}
 const seguirT=()=>!juega()||G.d.paso==='escribe'?null:{panel:'Pasar turno',robo:'Cerrar el robo'}[G.d.paso]||'';
 const pasar=()=>juega()&&G.d.paso==='fin'?'Enseñar el panel':seguirT();
 /* recién cambiado el turno, el toque era para la persona de antes: no se le apunta el fallo a la siguiente */
 const pronto=()=>{const s=G.d.paso;if(s==='panel'&&G.tot*1000-(G.hasta-Date.now())<1500)return true;if(s==='panel'||s==='fin')cerrar();return s==='panel'||s==='fin'};
 const quieta=()=>juega()&&(G.d.paso==='panel'||G.d.paso==='fin');

 /* ---- pantallas de la tele ---- */
 let toque='';
 const votos=n=>n?`${n} ${n===1?'voto':'votos'}`:'de la casa';
 const casillas=(d,fin)=>`<div class="enp">${d.ab.map((o,i)=>o?`<button class="enc ${o.n?'':'casa'} ${o.f?'falta':''} ${o.rob?'rob':''} ${d.ult&&d.ult.ok&&d.ult.i===i&&!fin?'nueva1':''}" data-en="${esc(o.tx)}" aria-pressed="${toque===o.tx}"><b>${esc(o.tx)}</b><i>${votos(o.n)}</i></button>`:`<div class="enc tapada"><b>${i+1}</b></div>`).join('')}</div>`;
 const equis=n=>`<span class="enx" aria-label="${n} de ${FALLOS} fallos">${Array.from({length:FALLOS},(_,i)=>`<i class="${i<n?'si':''}">✗</i>`).join('')}</span>`;
 const caras=ids=>ids.map(i=>G.j[i]).filter(Boolean).slice(0,8).map(p=>caraDe(p)).join('');
 function tele(){
  const d=G.d,s=d.paso;let c,b='';
  if(s==='escribe'){c=`<div class="card enq"><p class="note">Contestad en el móvil, cada cual lo suyo</p><ol>${d.qs.map(q=>`<li>${esc(q)}</li>`).join('')}</ol><p class="note">Nadie sabrá quién ha puesto qué.</p></div>`}
  else{
   const p=G.j[d.va],u=d.ult,ult=u?u.rep?`<p class="enu">«${esc(u.tx)}» ya se había dicho. Otra.</p>`:u.ok?`<p class="enu si">¡${esc(u.tx)}, está!</p>`:`<p class="enu no">${u.tx?`«${esc(u.tx)}» no está.`:'Sin respuesta.'}</p>`:'';
   const quien=s==='panel'&&p?`<div class="prota">${caraDe(p)}<span>${esc(d.bn.n)===esc(d.per)?'Le toca a':esc(d.bn.n)+' · Le toca a'}<b>${esc(d.per)}</b></span></div>`
    :s==='robo'?`<p class="enr">¡Robo! Escribid una que falte</p>`:`<p class="enr">${quedanP()?'Y lo que faltaba era…':'¡Panel completo!'}</p>`;
   c=`<div class="card enk" style="--e:${d.bn.c}"><div class="q2">${esc(d.q)}</div>${casillas(d)}<div class="enb">${quien}${s==='robo'?'':s==='fin'&&d.rob?`<p class="enu ${d.rob.some(o=>o.ok)?'si':'no'}">${d.rob.some(o=>o.ok)?'¡Robo conseguido!':'Nadie roba.'}</p>`:ult}${equis(d.f)}</div></div>`;
   if(seguirT())b=`<button class="btn sm ghost trb" data-t="sig">${esc(seguirT())}</button>`}
  return `<section class="hoja juego">${cab(juego('encuesta').name)}<div class="centro">${c}</div>${G.hasta?reloj():'<span></span>'}${b}</section>`}
 function fin(){
  const d=G.d,pts=d.pts||{},x=G.final?2:1,ok=(d.rob||[]).filter(o=>o.ok&&G.j[o.id]),q=d.bn.ids.find(i=>pts[i]),nom=o=>esc(G.j[o.id].n)+' ('+esc(o.tx.toLowerCase())+')';
  const el=d.bn.n.replace(/^Los /,'los ').replace(/^Equipo /,'el equipo ');
  const t=`${d.ac?`<p><b>+${pts[q]||Math.min(5,d.ac)*x}</b> para ${esc(el)}: ${d.ac===1?'1 acierto':d.ac+' aciertos'}</p>`:`<p>${esc(d.bn.n)} no destapa ninguna.</p>`}${ok.length?`<p><b>+${ROBO*x}</b> por robar: ${ok.map(nom).join(', ')}</p>`:d.rob?'<p>Nadie consigue robar.</p>':''}`;
  return `<div class="card enk" style="--e:${d.bn.c}"><div class="q2">${esc(d.q)}</div>${casillas(d,1)}${d.otras&&d.otras.length?`<div class="eno"><span>También habéis dicho:</span>${d.otras.slice(0,12).map(o=>`<button data-en="${esc(o.tx)}" aria-pressed="${toque===o.tx}">${esc(o.tx)}${o.n>1?' · '+o.n:''}</button>`).join('')}</div>`:''}<div class="cobros">${t}</div>${toque?`<p class="note">Toca otra que sea lo mismo que «${esc(toque)}»</p>`:'<p class="note">¿Hay dos que son lo mismo? Toca una y luego la otra para juntarlas.</p>'}</div>`}
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-en]');if(!b||!G||G.juego!=='encuesta'||eligiendo)return;A();const t=b.dataset.en;
  if(!toque||toque===t||!document.querySelector(`[data-en="${CSS.escape(toque)}"]`)){toque=toque===t?'':t;pintar();return}const a=toque;toque='';junta(a,t)});

 /* ================= MÓVIL ================= */
 let I=null,jun='';/* I: intento en camino, se repite hasta que la tele cambia de turno */
 const mio=()=>!!(M&&E&&M.dentro&&E.juego==='encuesta'&&E.fase==='votar'&&E.d.paso==='panel'&&E.d.va===M.id);
 const enCamino=()=>!!I&&I.k===E.k&&I.n===E.d.turno;
 function avisa(ya){if(!mio()||!enCamino()||!redM||!redM.vivo()||!ya&&Date.now()-I.t<800)return;I.t=Date.now();redM.decir({t:'enc',id:M.id,k:I.k,n:I.n,v:I.v})}
 setInterval(()=>avisa(),900);
 const lanza=v=>{if(!mio()||enCamino())return;I={k:E.k,n:E.d.turno,v,t:0};vibra(30);avisa(1);pintarM()};
 const dicha=t=>{const k=clave(t);return E.d.ab.some(o=>o&&clave(o.tx)===k)||(E.d.mal||[]).some(x=>clave(x)===k)};
 const escrita=()=>{const v=$('txt').value.trim();if(!clave(v)){mvFalla('Escribe una respuesta.',$('txt'));return ''}if(dicha(v)){mvFalla('Esa ya se ha dicho. Prueba otra.',$('txt'));return ''}return v};
 ACM.encuesta=()=>{
  if(E.fase==='jugar'){const v=E.d.qs.map((_,i)=>$('r'+i).value.trim());if(!v.some(clave)){mvFalla('Contesta al menos una.',$('r0'));return}manda(v.map(t=>t||'—'));return}
  if(E.d.paso==='panel'&&!mio())return;/* el robo que se va escribiendo no se manda hasta que haya robo */const v=escrita();if(v)mio()?lanza(v):manda(v)};
 ACM.enpaso=()=>lanza('');
 ACM.enjun=()=>{jun=jun?'':'1';pintarM()};
 ACM.enuna=b=>{const t=b.dataset.v;if(jun==='1')jun='1'+t;else if(jun.slice(1)===t)jun='1';else{if(!mvDice({t:'enc',id:M.id,k:E.k,a:'junta',x:jun.slice(1),y:t}))return;jun=''}vibra(15);pintarM()};
 const hoja=d=>`<div class="enl">${d.ab.map((o,i)=>`<span class="${o?o.n?'':'casa':'tapada'}">${o?esc(o.tx):i+1}</span>`).join('')}</div>`;
 const campo=t=>`<div class="uno"><input id="txt" class="tin" maxlength="40" autocomplete="off" enterkeyhint="send" aria-label="Tu respuesta" placeholder="${t}" value="${esc(bor.v||'')}"></div>`;
 /* recibe lo que pintaría movil.js y devuelve lo que toca, con la clave que evita repintar mientras se escribe */
 function movil(p,h,k){
  const d=E.d,s=d.paso;
  if(s==='escribe'){if((env||p.ok)&&!edita)return[h,k];
   return[`<div class="pm"><h2>Contesta rápido</h2>${tiempo()}</div><div class="enf">${d.qs.map((q,i)=>`<label for="r${i}">${esc(q)}</label><input id="r${i}" maxlength="${E.uno?90:40}" autocomplete="off" enterkeyhint="${i<d.qs.length-1?'next':'send'}" placeholder="${E.uno?'Una por persona, con comas':'Tu respuesta'}" value="${esc((bor.r||[])[i]||'')}">`).join('')}</div><p class="note">Nadie sabrá quién ha puesto qué.</p>${mvEnviar('encuesta')}`,'form'+edita+E.k]}
  const van=d.bn.ids.includes(M.id),q=`<p class="qm">${esc(d.q)}</p>`;
  if(s==='panel'){
   if(bor.tn!==d.turno){bor.tn=d.turno;if(van)bor.v='';/* el del otro bando guarda su robo */if(mio())vibra([60,40,60]);mvGuarda()}
   const u=d.ult&&d.ult.rep&&mio()?`<p class="note">«${esc(d.ult.tx)}» ya se había dicho. Prueba otra.</p>`:'';
   if(mio()){if(enCamino())return[espera('Enviando…','Mira la tele.'),'t'+d.turno+'yendo'];
    return[`<div class="pm"><h2>${E.uno?'Contesta '+esc(d.per):'¡Te toca!'}</h2>${tiempo()}</div>${q}${u}${campo('¿Qué habrán dicho?')}${mvEnviar('encuesta')}<button class="btn ghost" data-m="enpaso">No se me ocurre</button>${hoja(d)}`,'t'+d.turno+E.k]}
   if(van)return[`<h2>Ayuda a ${esc(d.per)}</h2>${q}<p>Es de tu bando: dile ideas en voz alta.</p>${hoja(d)}<p class="note">Fallos: ${d.f} de ${FALLOS}</p>`,'pan'+d.turno+E.k+JSON.stringify(d.ab)];
   /* el otro bando no espera mano sobre mano: va escribiendo su robo, que se queda en su móvil hasta que haya robo. Lo de arriba se pone al día sin repintar, para no cerrar el teclado */
   const viva=`<h2>Le toca a ${esc(d.per)}</h2>${hoja(d)}<p class="note">Fallos: ${d.f} de ${FALLOS}. A los ${FALLOS}, robáis.</p>`,e=$('enviva');if(e&&e.dataset.h!==viva){e.dataset.h=viva;e.innerHTML=viva}
   return[`<div id="enviva">${viva}</div>${q}<p>Ve escribiendo tu robo: una que crees que falta. Nadie la ve; sale si hay robo.</p>${campo('Tu robo, en secreto')}`,'panr'+E.k]}
  if(s==='robo'){
   if(van)return[espera('¡Os quieren robar!','Mira la tele.',4),'rob'+E.k];
   if((env||p.ok)&&!edita)return[`<div class="espera enviada"><h2>${pend?'Enviando…':'¡Robo enviado!'}</h2>${env?`<p class="tuya"><span>Tu respuesta</span><b>${esc(env.v)}</b></p>`:''}${tiempo()}<button class="btn ghost" data-m="corrige">Corregir</button></div>`,'enviada'+!!pend+E.k+(env?env.v:'')];
   return[`<div class="pm"><h2>¡Roba una!</h2>${tiempo()}</div>${q}${campo('Una que falte')}${bor.v?'<p class="note">La que ibas pensando. Cámbiala si ya ha salido.</p>':''}${mvEnviar('encuesta')}${hoja(d)}`,'rob'+edita+E.k]}
  return[espera('Mira la tele','Ahora sale el panel entero.',4),'fin'+E.k]}
 /* al revelar, quien lleva el mando puede juntar dos parecidas */
 function pie(){
  if(E.cap!==M.id||!E.d.ab)return '';if(!jun)return '<button class="btn ghost" data-m="enjun">Juntar dos parecidas</button>';const s=jun.slice(1);
  return `<p>${s?'Toca otra que sea lo mismo que «'+esc(s)+'».':'Toca las dos que son lo mismo.'}</p><div class="enj">${[...E.d.ab,...(E.d.otras||[])].filter(Boolean).map(o=>`<button data-m="enuna" data-v="${esc(o.tx)}" aria-pressed="${s===o.tx}">${esc(o.tx)}</button>`).join('')}</div><button class="btn ghost" data-m="enjun">Dejarlo así</button>`}

 JUEGOS.push({id:'encuesta',min:3,seg:125,name:'La encuesta',wl:['La','encuesta'],color:'#0f7a68',grupo:'movil',que:'Contestad y adivinad lo que más ha dicho la familia',tono:['risa'],
  pasos:['Contestáis en el móvil unas preguntas cortas. Nadie sabrá quién ha puesto qué.','Se sortean dos bandos. Uno adivina lo más dicho; los huecos se rellenan con respuestas «de la casa», que son nuestras.','Cada acierto da 1 turrón a todo el bando, hasta 5.','A los tres fallos hay robo: los demás escriben una que falte y quien acierta gana 3 turrones.'],
  eq:['Cada equipo contesta en su móvil unas preguntas cortas, una respuesta por persona. Nadie sabrá quién ha puesto qué.','Un equipo adivina lo más dicho. Los huecos se rellenan con respuestas «de la casa», que son nuestras.','Cada acierto da 1 turrón al equipo, hasta 5.','A los tres fallos hay robo: los demás equipos escriben una que falte y quien acierta gana 3 turrones.']});
 /* urna con papeletas y una lupa que cotillea */
 DIB.encuesta=()=>dibu(`<path d="M34 92h132l-10 88H44Z" fill="#0f7a68"/><path d="M26 74h148v24H26Z" fill="#f0b428"/><path d="M74 82h52v8H74Z" fill="#221c15"/><path d="m78 84-8-58 46-8 10 64Z" fill="#fff6dc"/><path d="M82 38l28-5M85 52l28-5M88 66l16-3" stroke-width="3"/><circle cx="80" cy="130" r="10" fill="#fff"/><circle cx="116" cy="130" r="10" fill="#fff"/><g fill="#221c15" stroke="none"><circle cx="83" cy="128" r="5"/><circle cx="119" cy="128" r="5"/></g><path d="M78 150q20 18 42 0" fill="#c8281c"/><circle cx="154" cy="42" r="22" fill="#bfe0e6"/><path d="m170 58 18 20" stroke-width="9"/><path d="M144 36q4-8 12-8" stroke-width="3"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>juega()&&['escribe','robo'].includes(G.d.paso)?juegan().map(p=>p.id):[],bandos:()=>{if(!G.d.bn)return[];const B=bandos();return B.map(b=>({n:b.n.replace(/^Los /,'los ').replace(/^Equipo /,'el equipo '),c:b.c,ids:b.js.map(p=>p.id)}))},
  turno:()=>juega()&&G.d.paso==='panel'?[{k:'va',t:'Contesta',va:G.d.va,l:G.d.bn.ids.filter(i=>G.j[i]).map(i=>[i,G.j[i].n])},{k:'bn',t:'Juega el panel',va:G.d.bn.id,l:bandos().map(b=>[b.id,b.n])}]:[],
  pon:(k,i)=>{const d=G.d,I=G.enc.int;
   if(k==='bn'){const b=bandos().find(b=>b.id===i);if(!b)return false;const S=G.enc.sal;S[d.bn.id]=Math.max(0,(S[d.bn.id]||0)-1);S[b.id]=(S[b.id]||0)+1;d.bn={id:b.id,n:b.n,c:b.c,ids:b.js.map(p=>p.id)};delete d.ult;siguiente();return}
   const p=G.j[i],m=unMovil()&&p.m&&p.m.length?p.m[(I[i]||0)%p.m.length].n:p.n;I[i]=(I[i]||0)+1;d.va=i;d.per=m;d.turno++;pon(SEG.panel);fase('votar')},
  mas:()=>{const d=G.d,u=d.ult;if(!juega()||!['panel','robo'].includes(d.paso)||!u||u.rep)return[];
   return u.ok?[{t:'La última no valía',f:()=>{if(u.i>=0)G.enc.pan.P[u.i].vis=0;d.ac=Math.max(0,d.ac-1);d.f++;d.ult={tx:u.tx,de:u.de,ok:0};saca();siguiente()}}]
    :[{t:'Dar por buena la última',f:()=>{d.f=Math.max(0,d.f-1);d.ac++;d.mal=d.mal.filter(x=>x!==u.tx);d.ult={tx:u.tx||'La última',de:u.de,ok:1,i:-1};d.paso='panel';G.resp={};siguiente()}}]}};
 /* en el plató 3D de los juegos de saber (plato.js), si está: mientras se escribe, se enciende quien ya ha contestado; en el panel salta quien tiene el turno */
 (self.PlatoAlta=self.PlatoAlta||{}).encuesta={tema:[0x0d3b34,0x125248,0x9fe0d0,0x7ff0d8],ges:id=>G.d&&G.d.paso==='panel'&&G.d.va===id?'salta':''};/* ges en el panel, si el plató acepta la fase votar */
 return{BANCO,clave,agrupa,busca,plantea,cierra,recibe,oye,junta,juega:juegaP,quita,cambiaId,seguir:seguirT,pasar,pronto,espera:quieta,tele,fin,movil,pie}
})();
