/* ================= EL ROSCO: se contesta en voz alta y un juez marca en su móvil =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Rosco en unas pocas líneas.
   Usa las fases de siempre: «jugar» presenta los bandos y recoge las apuestas, y «juicio» es el rosco, por pasos en
   G.d.est: listos → va → (listos del otro bando) → … → fin. «ver» solo sale si no queda nadie con móvil que pueda juzgar.
   Todos los pasos tienen G.hasta y vence() siempre avanza: pase lo que pase con los móviles, la ronda acaba sola.
   G.d.b son los dos bandos {ids,n,c,r,t,u}: r, el estado de cada letra (. sin salir, p pasada, o acierto, x fallo), y t,
   los segundos que les quedan. G.d.n cambia con cada definición: un veredicto solo vale para la suya, repetido o tarde no cuenta.
   G.ros guarda lo que no se manda: las definiciones de cada bando y la solución. El móvil del juez la busca en su propia
   copia del banco; los demás no la enseñan y la tele tampoco, hasta que la letra está resuelta. */
const Rosco=(()=>{
 /* ---- definiciones ----  letra nivel(f fácil, n normal) definición=solución|otra que vale. Con *, «contiene la letra».
    Propias. Para añadir una, otra línea: la solución ha de empezar por la letra (o contenerla) y no salir en la definición */
 const BANCO=`
A f Insecto que hace la miel=abeja
A f Sale del grifo y es lo mejor para la sed=agua
A f Planta grande con tronco y ramas=árbol
A f Se lleva en el dedo, sobre todo al casarse=anillo|alianza
A f Tiene alas y lleva pasajeros por el cielo=avión|aeroplano
A f Color del cielo en un día despejado=azul
A f Bicho de ocho patas que teje telas=araña
A f Lo contrario de bajo=alto
A n Persona que diseña casas y edificios=arquitecto|arquitecta
A n Se tira al fondo para que el barco no se mueva=ancla
A n Instrumento grande de muchas cuerdas que se toca con las dos manos, sin arco=arpa
A n Salsa de ajo y aceite=alioli|ajoaceite
A n Fruto verde con el que se hace el guacamole=aguacate
A n Todas las letras, puestas en orden=abecedario|alfabeto
A n Persona que viaja al espacio=astronauta
A n El día antes de hoy=ayer
B f Se llena de agua para lavarse tumbado=bañera
B f Animal enorme que vive en el mar y echa un chorro por arriba=ballena
B f Tiene dos ruedas y pedales=bicicleta|bici
B f Prenda larga que abriga el cuello=bufanda
B f Se da con los labios=beso
B f Sirve para viajar por el mar=barco|buque
B f Figuritas de Navidad con pesebre, pastores y Reyes=belén
B f Señora de los cuentos que vuela en una escoba=bruja
B n Lugar con libros que se pueden llevar prestados=biblioteca
B n Aparato con una aguja que señala el norte=brújula
B n Pan partido por la mitad y relleno, para comer con las manos=bocadillo|bocata
B n Pescado que se vende salado y se come mucho en Semana Santa=bacalao
B n Persona que apaga incendios=bombero|bombera
B n Ave de ojos grandes que caza de noche=búho
B n Se escapa abriendo la boca cuando hay sueño=bostezo
B n País más grande de Sudamérica=Brasil
C f Animal con joroba en el que vienen los Reyes Magos=camello
C f Mueble para dormir=cama|cuna
C f Lugar donde vive una familia=casa
C f Juguete que vuela atado a un hilo=cometa
C f Animal que salta y tiene las orejas muy largas=conejo
C f Late dentro del pecho=corazón
C f Con ella se come la sopa=cuchara
C f Sitio donde los niños aprenden a leer y a sumar=colegio|cole|clase
C n Tiene los días, las semanas y los meses del año=calendario
C n Edificio con torres y almenas donde vivían los reyes=castillo
C n Persona que hace muebles de madera=carpintero|carpintera
C n Vino con burbujas típico de Cataluña=cava
C n El marido de mi hermana=cuñado
C n Hortaliza que hace llorar al picarla=cebolla
C n Se escribe, se mete en un sobre y se echa al buzón=carta
C n Animal australiano que lleva a su cría en una bolsa=canguro
D f Con ellos se mastica=dientes|dentadura
D f En cada mano hay cinco=dedos
D f Se tira para saber cuántas casillas se avanza=dado
D f Reptil gigante de hace millones de años=dinosaurio
D f Lo contrario de noche=día
D f Ropa para ir de pirata o de princesa en Carnaval=disfraz
D f Animal de los cuentos que echa fuego por la boca=dragón
D f Se usa para comprar y se guarda en la cartera=dinero
D n Persona que arregla las caries=dentista
D n Último mes del año=diciembre
D n Lugar seco, muchas veces con dunas, donde casi nunca llueve=desierto
D n Libro que explica lo que significan las palabras=diccionario
D n Primera comida del día=desayuno
D n Persona que busca pistas para resolver un caso=detective
D n Juego de fichas con puntos en el que se gana antes con menos dobles=dominó
D n Diez años seguidos=década|decenio
E f Animal enorme con trompa=elefante
E f Sirve para barrer=escoba
E f Brilla de noche en el cielo y corona el árbol de Navidad=estrella
E f Tiene peldaños y sirve para subir=escalera
E f Cristal donde te ves la cara=espejo
E f Juego en el que uno cuenta con los ojos cerrados y los demás se meten donde pueden=escondite
E f Puerta por la que se pasa adentro=entrada
E f Verdura verde que comía Popeye=espinaca|espinacas
E n Mes en el que vienen los Reyes Magos=enero
E n Arma larga y afilada de los mosqueteros=espada
E n Continente en el que está España=Europa
E n Persona que hace novelas o cuentos=escritor|escritora
E n Pasa cuando la Luna tapa al Sol=eclipse
E n Persona que pone inyecciones y ayuda al médico en el hospital=enfermero|enfermera
E n Animal pequeño con púas que se hace una bola=erizo
E n Masa cerrada con relleno dentro, muy típica de Galicia=empanada
F f Deporte con dos porterías y once jugadores por equipo=fútbol
F f Quema, da calor y da luz=fuego
F f Lleva una sábana y asusta en los castillos=fantasma
F f Se hace con una cámara o con el móvil=foto|fotografía
F f La rosa y la margarita lo son=flor|flores
F f Fruta roja con pepitas por fuera=fresa|fresón
F f Reunión con música, globos y tarta=fiesta
F f Lo contrario de calor=frío
F n Tienda con una cruz verde donde se compran las medicinas=farmacia
F n Plato parecido a la paella, pero sin arroz=fideuá|fideuada
F n Mes más corto del año=febrero
F n Torre con una luz que guía a los barcos=faro
F n Persona que arregla los grifos=fontanero|fontanera
F n Línea que separa dos países=frontera
F n Postre de huevo y leche que tiembla en el plato=flan
F n Arte andaluz de cante, guitarra y taconeo=flamenco
G f Animal que maúlla=gato|gata
G f Ave que pone huevos=gallina
G f Se infla y se ata con un nudo=globo
G f Se ponen en las manos cuando hace frío=guantes
G f Persona altísima de los cuentos=gigante
G f Sirve para borrar el lápiz=goma
G f Instrumento de seis cuerdas=guitarra
G f Tienen dos cristales y ayudan a ver mejor=gafas
G n Sopa fría de tomate y otras hortalizas=gazpacho
G n País de los antiguos Juegos Olímpicos=Grecia
G n Sitio donde se guarda el coche=garaje
G n Sitio con pesas y máquinas para hacer ejercicio=gimnasio
G n Legumbre redonda que se pone en el cocido=garbanzo|garbanzos
G n Enfermedad de invierno con fiebre y dolor de cuerpo=gripe
G n Ave blanca y gris que vive en la costa=gaviota
G n Conjunto enorme de estrellas, como la Vía Láctea=galaxia
H f Se come frío en cucurucho=helado
H f Insecto pequeñito que camina en fila=hormiga
H f Lo ponen las gallinas=huevo
H f Agua congelada=hielo
H f Otro hijo de tus padres=hermano|hermana
H f Lugar donde operan a los enfermos=hospital
H f Tiene alas y una varita mágica=hada
H f Sitio de la cocina donde se asan las pizzas=horno
H n Vuela, se queda quieto en el aire y aterriza en una azotea=helicóptero
H n Sesenta minutos=hora
H n Edificio con habitaciones donde duermen los turistas=hotel|hostal
H n Herramienta para partir leña=hacha
H n Animal africano muy gordo que se pasa el día en el agua=hipopótamo
H n Polvo blanco con el que se hace el pan=harina
H n Trozo de tierra donde se plantan tomates y lechugas=huerto|huerta
H n Cada pieza del esqueleto=hueso
I f Trozo de tierra con agua por todos los lados=isla
I f Estación más fría del año=invierno
I f Lo contrario de derecha=izquierda
I f Casa redonda hecha con bloques de hielo=iglú
I f Edificio con campanario=iglesia
I f Red para ver vídeos, buscar cosas y mandar mensajes=internet
I f Se pega solo en la puerta de la nevera=imán
I f Dos cosas que no se diferencian en nada=iguales|idénticas|igual
I n País con forma de bota=Italia
I n Idioma que se habla en Londres=inglés
I n Pasa cuando llueve tanto que el agua entra en las casas=inundación
I n Persona que crea aparatos que no existían=inventor|inventora
I n Fuego grande que quema un bosque o una casa=incendio
I n Quien no ha hecho nada malo; el 28 de diciembre es su día=inocente|inocentes
I n País que tiene por capital Dublín=Irlanda
I n Pinchazo para meter una medicina=inyección
J f Animal africano de cuello larguísimo=jirafa
J f Hace espuma y sirve para lavarse las manos=jabón
J f Sitio con césped y flores=jardín
J f Viene de la pata del cerdo y se corta en lonchas=jamón
J f Las muñecas, los puzles y los coches pequeños lo son=juguetes|juguete
J f Lo que hacen los niños en el recreo=jugar|juegos
J f Día que va después del miércoles=jueves
J f Medicina dulce y espesa para la tos=jarabe
J n Adorno de oro o con piedras preciosas=joya
J n País del sushi y de los samuráis=Japón
J n Persona que decide en un tribunal=juez|jueza
J n Verdura verde y alargada que se come con patata=judía|judía verde|judías
J n Mes en el que empieza el verano=junio
J n Prenda de lana que se mete por la cabeza=jersey
J n Planeta más grande del sistema solar=Júpiter
J n Tiene barrotes y dentro hay pájaros=jaula
L f Dicen que es el rey de la selva=león
L f Se ve de noche, a veces entera y a veces a medias=Luna
L f Bebida blanca que dan las vacas=leche
L f Tiene páginas y se lee=libro
L f Sirve para escribir y se le saca punta=lápiz|lapicero
L f Animal que aúlla y quiere comerse a Caperucita=lobo
L f Fruta amarilla muy ácida=limón|lima
L f Cae de las nubes y moja=lluvia
L n Sorteo que cantan los niños de San Ildefonso=lotería
L n Máquina que limpia la ropa=lavadora
L n Marisco alargado que se pela en Nochebuena y se moja en mayonesa=langostino|langostinos
L n Legumbre pequeña y marrón que se come con chorizo=lenteja|lentejas
L n Capital de Portugal=Lisboa
L n Sirve para abrir una cerradura=llave
L n Reptil pequeño que toma el sol en las paredes y puede perder la cola=lagartija|lagarto
L n Agua dulce rodeada de tierra por todas partes=lago|laguna
M f Animal que trepa a los árboles y come plátanos=mono
M f Fruta que le dieron a Blancanieves=manzana
M f Mueble con patas sobre el que se come=mesa
M f Se lleva a la espalda para ir al colegio=mochila
M f Insecto de alas de colores que antes fue oruga=mariposa
M f Allí hay olas, peces y agua salada=mar
M f Rey Mago que suele llevar la barba blanca=Melchor
M f Persona que saca conejos de una chistera=mago|maga
M n Dulce de almendra típico de Toledo=mazapán
M n Persona que cura a los enfermos=médico|médica
M n Edificio donde se ven cuadros y esculturas=museo
M n Capital de España=Madrid
M n Tren que va por debajo de la ciudad=metro
M n Molusco de concha negra que se abre al vapor=mejillón|mejillones
M n Que no puede hablar=mudo|muda
M n Salsa de huevo y aceite=mayonesa|mahonesa
N f Sirve para oler=nariz
N f Cae en copos blancos=nieve
N f Allí ponen los huevos los pájaros=nido
N f Es una fruta y también un color=naranja
N f Blanca o gris, flota en el cielo y trae lluvia=nube
N f Aparato de la cocina que conserva la comida fría=nevera
N f Lo contrario de sí=no
N f Cuando se va el sol y salen las estrellas=noche
N n Cena familiar del 24 de diciembre=Nochebuena
N n Fruto seco con cáscara dura que recuerda a un cerebro=nuez
N n El hijo de mi hijo=nieto
N n Deporte que se practica en una piscina=natación
N n Planeta del sistema solar más alejado del Sol=Neptuno
N n Libro largo que cuenta una historia inventada=novela
N n Mes que va antes de diciembre=noviembre
N n Vehículo para viajar por el espacio=nave
O f Animal grande y peludo que duerme todo el invierno=oso
O f Tienes dos, a los lados de la cabeza=orejas|oreja|oídos
O f Sirven para ver=ojos
O f Animal que da lana=oveja
O f Personaje enorme y bruto, como Shrek=ogro
O f Juego de tablero en el que se va de casilla en casilla «y tiro porque me toca»=oca
O f Sube, baja y rompe en la orilla de la playa=ola
O f Metal amarillo muy caro=oro
O n Número de patas de un pulpo=ocho
O n Grupo grande de músicos con un director=orquesta
O n De ella sale el aceite, y también se toma de aperitivo=oliva
O n Hierba que se echa en la pizza=orégano
O n Médico de los ojos=oftalmólogo|oculista|oftalmóloga
O n Animal que come carne y también plantas=omnívoro
O n Capital de Asturias=Oviedo
O n Mes que va antes de noviembre=octubre
P f Animal que ladra=perro|perra
P f Ave blanca y negra que no vuela y nada muy bien=pingüino
P f Es redonda, bota y se juega con ella=pelota
P f Ladrón de los mares con un parche en el ojo=pirata
P f Fruta amarilla que se pela con la mano=plátano
P f Masa redonda con tomate y queso=pizza
P f Persona de nariz roja que hace reír en el circo=payaso|payasa
P f Se abre cuando llueve=paraguas
P n Dulce navideño que se deshace y lo llena todo de migas=polvorón
P n Capital de Francia=París
P n Plato de arroz típico de Valencia=paella
P n Persona que hace barras y hogazas=panadero|panadera
P n Instrumento de teclas blancas y negras=piano
P n Instrumento de Navidad redondo y con sonajas=pandereta|pandero
P n Pintor del «Guernica»=Picasso
P n Persona que lleva los mandos de un avión=piloto
Q f Se hace con leche y dicen que gusta a los ratones=queso
Q f Herida que te haces al tocar una sartén caliente=quemadura
Q f Sentir mucho cariño por alguien=querer
Q f Número que va después del catorce=quince
Q f Lo contrario de poner=quitar
Q f Así se queda una estatua, sin moverse=quieta|quieto
Q f Se dice de quien protesta por todo=quejica
Q f Palabra para preguntar por una persona=quién
Q n Ciencia de los átomos, las fórmulas y las mezclas=química
Q n Puesto de la calle donde se venden periódicos=quiosco
Q n Caballero que confundió los molinos con gigantes=Quijote
Q n Se rellena con unos, equis y doses=quiniela
Q n Capital de Ecuador=Quito
Q n Sala donde trabaja el cirujano=quirófano
Q n Cinco hermanos nacidos en el mismo parto=quintillizos
Q n Dos semanas, más o menos=quincena
R f Animal pequeño, con cola larga, que huye del gato=ratón|rata
R f Animal con cuernos que tira del trineo de Papá Noel=reno
R f Animal verde que salta y croa=rana
R f Sirve para saber la hora=reloj
R f Viene envuelto en papel y con un lazo=regalo
R f Color de la sangre=rojo
R f Lleva agua dulce hasta el mar=río
R f Máquina que se mueve sola y a veces parece una persona=robot
R n Dulce redondo del 6 de enero, con una figurita dentro=roscón
R n Luz que cae del cielo en una tormenta=rayo|relámpago
R n Capital de Italia=Roma
R n Sitio donde un camarero te sirve la comida=restaurante
R n Hortaliza pequeña, roja por fuera, blanca por dentro y un poco picante=rábano|rabanito
R n Parte de la planta que está bajo la tierra=raíz
R n Sirve para trazar líneas rectas=regla
R n Por ella se dobla la pierna=rodilla
S f Nos da luz y calor durante el día=Sol
S f Reptil largo y sin patas=serpiente
S f Fruta grande, verde por fuera y roja por dentro=sandía
S f Mueble con respaldo para una sola persona=silla|sillón
S f Plato de caldo, a veces con fideos=sopa
S f Se pone en la cabeza y suele tener ala=sombrero
S f Mitad mujer y mitad pez=sirena
S f Es blanca, se saca del mar y se echa a la comida=sal
S n Barco que navega por debajo del agua=submarino
S n Siete días seguidos=semana
S n Cien años=siglo
S n Día que va antes del domingo=sábado
S n Ciudad de la Giralda=Sevilla
S n Asiento blando y largo donde caben varios=sofá
S n Luces de la calle: roja, ámbar y verde=semáforo
S n La madre de mi marido o de mi mujer=suegra
T f Animal lento que lleva la casa a cuestas y tiene cuatro patas=tortuga
T f Postre en el que se ponen las velas de cumpleaños=tarta
T f Va por las vías=tren|tranvía
T f Sirven para cortar papel=tijeras
T f Felino grande con rayas=tigre
T f Hortaliza roja con la que se hace el kétchup=tomate
T f La hermana de tu madre=tía
T f Pantalla del salón para ver películas y dibujos=tele|televisión|televisor
T n Dulce navideño de almendra: el de Jijona es blando y el de Alicante, duro=turrón
T n Instrumento que se golpea con dos palos=tambor|timbal
T n Cubierto que pincha=tenedor
T n Lleva huevo y patata, y se discute si con cebolla=tortilla
T n Vehículo de ruedas enormes que trabaja en el campo=tractor
T n Planeta en el que vivimos=Tierra
T n Deporte de raqueta que se juega en Wimbledon=tenis
T n Sitio con telón donde actúan los actores en directo=teatro
U f Se comen doce en Nochevieja=uvas|uva
U f El primer número para contar=uno
U f Caballo de los cuentos con un cuerno en la frente=unicornio
U f Ropa igual para todos los de un colegio=uniforme
U f Se cortan y se pintan, en los dedos=uñas|uña
U f El que llega detrás de todos=último
U f Pegar dos cosas para que queden juntas=unir
U f De ahí sale la leche cuando se ordeña a la vaca=ubre|ubres
U n Lugar donde se estudia una carrera=universidad
U n El espacio entero, con todas sus galaxias=universo
U n País que tiene por capital Montevideo=Uruguay
U n Parte del hospital a la que se va sin cita=urgencias
U n Ave blanca y negra con fama de llevarse lo que brilla=urraca
U n Que no hay otro como él=único
U n Caja donde se meten los votos=urna
U n Según el refrán, es la que hace la fuerza=unión
V f Animal que hace «muuu»=vaca
V f Tiene mecha, se enciende y se sopla=vela
V f Montaña que echa lava=volcán
V f Color de la hierba=verde
V f Estación en la que más calor hace=verano
V f Canción de Navidad=villancico
V f Tiene cristales y se abre para que entre el aire=ventana
V f Mueve las hojas y vuelve los paraguas del revés=viento|vendaval
V n Monstruo de colmillos largos que bebe sangre=vampiro|vampiresa
V n Médico de animales=veterinario|veterinaria
V n Ciudad italiana de los canales y las góndolas=Venecia
V n Bebida que se hace con uvas pisadas=vino
V n Ciudad de las Fallas=Valencia
V n Persona que vive en la puerta de al lado=vecino|vecina
V n Líquido ácido que se echa en la ensalada=vinagre
V n Instrumento de cuatro cuerdas que se apoya en el hombro=violín
Z f Se ponen en los pies para salir a la calle=zapatos|zapatillas
Z f Parque donde se ven leones, monos y jirafas=zoo|zoológico
Z f Hortaliza naranja que se pone de nariz al muñeco de nieve=zanahoria
Z f Animal parecido al perro, rojizo y con fama de listo=zorro
Z f Bebida de fruta exprimida=zumo
Z f Muerto que anda en las películas de miedo=zombi
Z f Que escribe con la mano izquierda=zurdo|zurda
Z f Ruido que hacen las abejas=zumbido
Z n Instrumento navideño que suena frotando una caña=zambomba
Z n Ciudad de la basílica del Pilar=Zaragoza
Z n Arbusto con pinchos que da moras=zarza|zarzamora
Z n Persona que arregla el calzado=zapatero|zapatera
Z n Teatro español en el que se canta y también se habla=zarzuela
Z n Los doce signos: Aries, Tauro, Géminis…=Zodiaco|Zodíaco
Z n Piedra preciosa azul=zafiro
Z n Se pone con el pie para que otro se caiga=zancadilla
K f Fruta marrón y peluda por fuera, y verde por dentro=kiwi
K f Salsa roja para las patatas fritas=kétchup
K f Animal gris de Australia que vive abrazado a los eucaliptos=koala
K f Mil gramos=kilo|kilogramo
K n Arte marcial de origen japonés que se practica descalzo=kárate|karate|kendo
K n Mil metros=kilómetro
K n Cantar siguiendo la letra en una pantalla=karaoke
K n Vestido tradicional japonés=kimono
Ñ f *Fruta tropical con una corona de hojas=piña
Ñ f *Juguete con forma de persona=muñeca|muñeco
Ñ f *Persona de pocos años=niño|niña
Ñ f *Día en que se soplan las velas=cumpleaños
Ñ n *País de Cervantes=España
Ñ n *Estación en la que se caen las hojas=otoño
Ñ n *Se sube a pie, y arriba suele haber nieve=montaña
Ñ n *Fruto que se vende asado en la calle cuando llega el frío=castaña|castañas
W f Sirve para tener internet en casa sin cables=wifi
W f *Dos rebanadas de pan de molde con algo dentro=sándwich
W f Nombre de pila del señor Disney=Walt
W f Aplicación verde para mandar mensajes con el móvil=WhatsApp
W n *Islas de Estados Unidos con volcanes y collares de flores=Hawái|Hawaii
W n Deporte de porterías que se juega dentro de una piscina=waterpolo
W n Capital de Estados Unidos=Washington
W n Deporte de tabla y vela sobre el mar=windsurf
X f *Coche que te lleva adonde le digas si le pagas=taxi
X f *Deporte de guantes, entre cuatro cuerdas=boxeo
X f *Prueba del colegio en la que ponen nota=examen
X f *Aparato rojo que cuelga de la pared y apaga fuegos=extintor
X n *Persona que viene de otro país=extranjero|extranjera
X n *País de los mariachis=México
X n Instrumento de láminas que se golpean con dos baquetas=xilófono|xilofón
X n *Gas del aire que necesitamos para respirar=oxígeno
Y f Parte amarilla del huevo=yema
Y f Postre de leche que viene en un vasito=yogur
Y f Juguete que sube y baja por una cuerda=yoyó|yoyo
Y f Palabra que usas para hablar de ti=yo
Y n Hembra del caballo=yegua
Y n Barco de lujo para pasear=yate
Y n El marido de mi hija=yerno
Y n Ejercicio de posturas y calma que nació en la India=yoga`.trim().split('\n').map(o=>{const m=/^(\S) ([fn]) (\*?)(.+)=(.+)$/.exec(o.trim());return{l:m[1],v:m[2],c:m[3]?1:0,q:m[4],s:m[5].split('|')}});
 const LETRAS='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',RARAS='KÑWXY',USADAS='calo-roscos';
 const azarDe=l=>l[Math.floor(Math.random()*l.length)],mezcla=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const usadas=()=>{let v=[];try{v=JSON.parse(localStorage.getItem(USADAS))}catch(e){}return Array.isArray(v)?v:[]};
 /* se apunta al enseñarla. Primero las que no han salido (del nivel pedido y, si es el normal, luego las fáciles); si no
    quedan, la que salió hace más tiempo: no se repite ni en la partida ni en la siguiente */
 function definicion(l,facil,no){
  const v=usadas(),t=BANCO.filter(b=>b.l===l&&!no.includes(b.q)),niv=t.filter(b=>b.v===(facil?'f':'n')),nuevas=x=>x.filter(b=>!v.includes(b.s[0]));
  let c=nuevas(niv);if(!c.length&&!facil)c=nuevas(t);
  const b=c.length?azarDe(c):(facil&&niv.length?niv:t).slice().sort((a,z)=>v.indexOf(a.s[0])-v.indexOf(z.s[0]))[0];
  try{localStorage.setItem(USADAS,JSON.stringify([...v.filter(x=>x!==b.s[0]),b.s[0]]))}catch(e){}return b}
 const pista=(l,c)=>(c?'Contiene la ':'Empieza por ')+l;
 /* turrones: la escala de los demás juegos */
 const GANA=5,PIERDE=2,EMPATE=3,LLENO=2,ACIERTO=3,JUEZ=2;
 const cuantos=(r,x)=>[...r].filter(c=>c===x).length;
 /* gana quien más acierte; a igualdad, quien menos falle. -1 es empate */
 const ganador=b=>{const o=b.map(x=>cuantos(x.r,'o')),f=b.map(x=>cuantos(x.r,'x'));return o[0]!==o[1]?+(o[1]>o[0]):f[0]!==f[1]?+(f[1]<f[0]):-1};

 /* ================= TELE ================= */
 const LISTOS=5,PRIMERO=15,VER=30,FIN=15,largo=()=>!!G.cfg.rosco,seg=()=>Math.round((largo()?165:75)*RITMO[G.cfg.ritmo].x);
 const mia=()=>!!G&&G.juego==='rosco'&&!!G.d.b,pone=t=>{G.tot=t;G.hasta=Date.now()+t*1000},ve=()=>{pintar();emitir()};
 let visto=false;/* esta página ya llevaba el reloj: al recargar la tele a medias se para y se devuelve el tiempo */
 /* cuántos roscos: con tres, tres (todos juegan dos); con cuatro, dos; si no, según lo larga que sea la partida */
 function calcula(){const n=porEquipos()?equipos().length:lista().length,b=largo()||G.cfg.dur==='corta'?1:G.cfg.dur==='larga'?3:2;return n===3?3:n===4?Math.max(2,b):b}
 const rondas=()=>!G.ronda||!G.rr?G.rr=calcula():G.rr;
 const cuenta0=()=>G.rep.rosco||(G.rep.rosco={});
 const menos=(l,k)=>{const c=cuenta0();return mezcla(l).sort((a,b)=>(c[k(a)]||0)-(c[k(b)]||0))};
 function bandos(js){const is=Isla.grupos();if(is)return is;
  if(js.length<2)js=lista();/* si solo queda un móvil despierto, cuentan todos */
  if(porEquipos()){const q=equipos().filter(e=>e.js.some(p=>js.includes(p))),e=menos(q.length>1?q:equipos(),e=>'e'+e.i).slice(0,2);if(e.length>1)return e.map(e=>({k:['e'+e.i],ids:e.js.map(p=>p.id),e:e.i,n:e.n,c:e.c}))}
  const l=menos(js,p=>p.id),t=unMovil()?1:Math.max(1,Math.min(4,Math.floor((js.length-1)/2))),x=mezcla(l.slice(0,t*2));
  return [0,1].map(i=>{const g=x.slice(i*t,i*t+t);return{k:g.map(p=>p.id),ids:g.map(p=>p.id),n:t>1?['Rojos','Azules'][i]:g[0].n,c:t>1?['#a8261c','#28506e'][i]:g[0].c}})}
 function plantea(js){
  const b=bandos(js),ls=largo()?G.ronda>2?[...LETRAS].filter(l=>!RARAS.includes(l)).join(''):LETRAS:/* de las raras hay menos: el tercer rosco completo va sin ellas, para no repetir */mezcla([...LETRAS].filter(l=>!RARAS.includes(l))).slice(0,12).sort((a,z)=>LETRAS.indexOf(a)-LETRAS.indexOf(z)).join('');
  const jug=b.flatMap(x=>x.k);jug.forEach(k=>cuenta0()[k]=(cuenta0()[k]||0)+1);G.ros={q:[{},{}],jug,jz:['',''],t0:0,sol:''};visto=true;
  G.d={q:'El rosco',ls,seg:seg(),b:b.map(({k,...x})=>({...x,r:'.'.repeat(ls.length),t:seg(),u:-1,v:-1})),tu:0,n:0,est:'',fa:Object.keys(G.rf||{})};
  G.d.b.forEach(x=>x.ids.forEach(i=>G.resp[i]='juega'));G.d.juez=juezDe();if(neutral(G.d.juez))G.resp[G.d.juez]='juez';return G.d}
 /* la ronda no cuenta: a quien jugaba o juzgaba le vuelve a tocar */
 function devuelve(){const R=G.ros;if(!R)return;G.ros=null;R.jug.forEach(k=>{if(cuenta0()[k])cuenta0()[k]--});[...new Set(R.jz)].forEach(i=>{if(G.rep.juez[i])G.rep.juez[i]--})}

 /* ---- el juez: rota, y nunca es del bando que contesta. Si todos juegan, juzga alguien del otro bando ---- */
 const juegan0=()=>G.d.b.flatMap(b=>b.ids),neutral=i=>!!i&&!juegan0().includes(i)&&!(porEquipos()&&G.j[i]&&G.d.b.some(b=>b.e===G.j[i].e));/* quien llega tarde a un equipo que juega tampoco es neutral */
 const jueces=()=>{const l=dentro().filter(p=>neutral(p.id));return l.length?l:dentro().filter(p=>G.d.b[1-G.d.tu].ids.includes(p.id))};
 function juezDe(){
  const l=jueces().map(p=>p.id),R=G.ros;if(!l.length||!R)return '';const va=R.jz.find(i=>l.includes(i));if(va)return va;
  const id=Reglas.turno(l,G.rep.juez,G.ult.juez);G.ult.juez=id;R.jz[neutral(id)?0:G.d.tu]=id;return id}
 /* tele.js lo pide cuando el juez se desconecta o se le quita */
 function juez(){if(G.d.est==='va')para();return juezDe()}
 function relevo(){if(!mia())return true;if(jueces().length)return true;if(G.d.juez){if(G.d.est==='va')para();G.d.juez='';ve()}return false}
 /* parón con el reloj en marcha: se repite la definición con el tiempo que había al empezarla */
 function para(){const d=G.d;d.b[d.tu].t=G.ros.t0;d.est='listos';pone(LISTOS*2);music('ambiente')}

 /* ---- quién contesta: una persona del bando en cada turno, y los suyos le ayudan ---- */
 const voces=b=>{if(unMovil()){const p=G.j[b.ids[0]];return p?(p.m||[]).map(m=>({i:m.i,n:m.n})):[]}const l=b.ids.map(i=>G.j[i]).filter(Boolean),v=l.filter(vivo);return(v.length?v:l).map(p=>({i:p.id,n:p.n}))};
 const facil=()=>!!(G.rf||{})[(G.d.voz||{}).i];
 const pendiente=b=>{const n=b.r.length;for(let k=1;k<=n;k++){const i=(b.u+k+n)%n;if('.p'.includes(b.r[i]))return i}return -1};
 const acabado=b=>b.t<1||pendiente(b)<0;
 const pregunta0=()=>G.ros.q[G.d.tu][G.d.i];
 function saca(){/* la definición de la letra que toca; si se pasó antes, la misma, salvo que ahora conteste alguien que las pide fáciles */
  const d=G.d,Q=G.ros.q,q=Q[d.tu][d.i];d.n++;
  if(!q||facil()&&q.v==='n')Q[d.tu][d.i]=definicion(d.ls[d.i],facil(),[...Object.values(Q[0]),...Object.values(Q[1])].map(x=>x.q));
  const x=pregunta0();G.ros.sol=x.s[0];d.df=x.q;d.co=x.c;d.fc=x.v==='f'?1:0}
 function turno(i,sg,misma){
  const d=G.d,b=d.b[i],l=voces(b);d.tu=i;if(!misma||b.v<0)b.v++;d.voz=l.length?l[b.v%l.length]:{i:'',n:b.n};
  d.i=pendiente(b);d.n++;d.df='';d.co=RARAS.includes(d.ls[d.i])&&pregunta0()?pregunta0().c:0;d.est='listos';d.juez=juezDe();pone(sg||LISTOS);music('ambiente');ve()}
 function arranca(){const d=G.d,b=d.b[d.tu];d.era='';saca();G.ros.t0=b.t;d.est='va';visto=true;G.tot=d.seg;G.hasta=Date.now()+b.t*1000;music('tension');tone(880,.3,'triangle',.2);ve()}
 const cambia=b=>{const d=G.d;if(!acabado(d.b[1-b]))turno(1-b);else if(!acabado(d.b[b]))turno(b);else cierraTodo()};
 const queda=()=>Math.max(0,(G.hasta-Date.now())/1000);
 const letra=(b,i,v)=>{b.r=b.r.slice(0,i)+v+b.r.slice(i+1)};
 function marca(v){
  const d=G.d,b=d.b[d.tu],va=d.est==='va';if(!va&&d.est!=='ver')return;if(va)b.t=queda();
  letra(b,d.i,v);b.u=d.i;d.uv={b:d.tu,i:d.i,v,n:d.n,j:d.juez,voz:d.voz};d.era=v==='x'?`${d.ls[d.i]}: era «${G.ros.sol}»`:'';
  if(v==='o'){ding();if(pendiente(b)<0){sello('¡Rosco entero!');fanfare()}else if(b.t>=1){d.i=pendiente(b);if(va){saca();G.ros.t0=b.t;ve()}else turno(d.tu,0,true);return}}else if(v==='x')buzz();else tick();
  cambia(d.tu)}
 function agotado(){const d=G.d;d.b[d.tu].t=0;d.uv=null;d.era=`${d.ls[d.i]}: era «${G.ros.sol}»`;sello('¡Tiempo!');buzz();cambia(d.tu)}
 function cierraTodo(){const d=G.d;d.est='fin';d.df='';d.n++;pone(FIN);music('ambiente');fanfare();ve()}
 /* el juez se ha equivocado: la letra cambia y sigue quien debía seguir */
 function corrige(v){
  const d=G.d,u=d.uv;if(!u||u.v===v||!['listos','va','fin'].includes(d.est))return;const b=d.b[u.b];u.v=v;letra(b,u.i,v);d.era='';ding();
  if(v==='x'){if(d.est==='va'&&d.tu===u.b){b.t=queda();cambia(u.b)}else if(d.est==='listos'&&d.tu===u.b&&!acabado(d.b[1-u.b]))turno(1-u.b);else ve();return}
  if((d.est==='listos'&&d.tu!==u.b||d.est==='fin')&&!acabado(b)){if(d.est==='listos')d.b[d.tu].v--;turno(u.b,0,true)}else ve()}
 function paga(){
  const d=G.d,g=ganador(d.b),o=d.b.map(b=>cuantos(b.r,'o')),pts={},por=d.por={},mas=(i,n,t)=>{if(!G.j[i])return;pts[i]=(pts[i]||0)+n;por[i]=(por[i]?por[i]+' · ':'')+t};
  if(o[0]+o[1])d.b.forEach((b,k)=>b.ids.forEach(i=>{if(g===k)mas(i,GANA,'Gana su bando');else if(g<0)mas(i,EMPATE,'Empate');else if(o[k])mas(i,PIERDE,'Aciertos de su bando');if(o[k]===d.ls.length)mas(i,LLENO,'Rosco entero')}));
  d.gana=g;Object.keys(d.res).forEach(i=>{if(g>=0&&i!==d.juez&&d.res[i]===String(g))mas(i,ACIERTO,'Acierta quién gana')});if(neutral(d.juez))mas(d.juez,JUEZ,'Por hacer de juez');
  d.sol=g<0?`Empate a ${o[0]}`:o[0]===o[1]?`Gana ${d.b[g].n}: empate a ${o[0]}, con menos fallos`:`Gana ${d.b[g].n}: ${o[g]}\u00a0a\u00a0${o[1-g]}`;if(d.b[0].ids.length>1&&!porEquipos())d.sol=d.sol.replace('Gana ','Ganan los ');repartir(pts)}

 /* ---- lo que llama tele.js ---- */
 const recibe=(p,v)=>!neutral(p.id)||p.id===G.d.juez||v!=='0'&&v!=='1'?undefined:v;
 function cierra(){
  if(G.fase!=='jugar')return;const d=G.d;clearTimeout(cierre);cierre=0;d.res={};Object.keys(G.resp).forEach(i=>{if(G.j[i]&&(G.resp[i]==='0'||G.resp[i]==='1'))d.res[i]=G.resp[i]});
  d.tu=Math.random()<.5?0:1;G.fase='juicio';turno(d.tu,PRIMERO);sello('¡A por el rosco!')}
 const aguarda=()=>G.juego==='rosco'&&G.fase==='jugar'&&G.tot-quedan()<10;/* que dé tiempo a ver quién va con quién */
 const boton=()=>!mia()?'':G.fase==='jugar'?'Empezar el rosco':G.fase==='juicio'?{listos:'¡En marcha el reloj!',va:'Pasapalabra',ver:'Ha acertado',fin:'Dar los turrones'}[G.d.est]||'':'';
 const avanza=()=>{const e=G.d.est;e==='listos'?arranca():e==='va'?marca('p'):e==='ver'?marca('o'):e==='fin'&&paga()};
 function vence(){
  if(!mia()||!['jugar','juicio'].includes(G.fase))return false;const e=G.d.est;G.hasta=0;
  if(G.fase==='jugar')cerrar();else if(e==='va')agotado();else if(e==='ver')marca('x');else avanza();return true}
 setInterval(()=>{if(visto||typeof G==='undefined'||!mia()||!enMarcha||G.fase!=='juicio')return;visto=true;if(G.d.est==='va'){para();ve()}},300);
 /* del móvil: el juez, para la definición n; y quien juega, para pedirlas fáciles */
 function oye(p,m){
  if(!mia()||m.k!==G.k)return;const d=G.d;
  if(m.a==='facil'){const z=unMovil()?(p.m||[]).some(x=>x.i===m.z)?m.z:'':p.id;if(z&&['jugar','juicio'].includes(G.fase))ponFacil(z,!!m.v);return}
  if(G.fase!=='juicio')return;
  if(m.a==='corr'){if(d.uv&&d.uv.j===p.id&&d.uv.n===m.n&&(m.v==='o'||m.v==='x')){A();corrige(m.v)}return}
  if(p.id!==d.juez||m.n!==d.n)return;A();
  if(m.a==='ya'&&d.est==='listos')arranca();else if(m.a==='paga'&&d.est==='fin')paga();else if(['o','x','p'].includes(m.a)&&d.est==='va')marca(m.a);else if(m.a==='otra'&&d.est==='va')masFacil()}
 function masFacil(){const d=G.d,q=pregunta0();if(d.est!=='va'||q.v==='f')return;const z=d.voz.i,F=G.rf||(G.rf={}),era=F[z];F[z]=1;saca();if(!era)delete F[z];emitir();pintar()}
 function ponFacil(z,v){const F=G.rf||(G.rf={});if(!!F[z]===v)return;if(v)F[z]=1;else delete F[z];G.d.fa=Object.keys(F);if(v&&G.d.est==='va'&&G.d.voz.i===z&&pregunta0().v==='n')saca();ve()}
 /* se quita a alguien: si su bando se queda vacío, la ronda acaba sin turrones o se vuelve a sortear */
 function quita(id){
  if(!mia()||!['jugar','juicio'].includes(G.fase))return false;const d=G.d,b=d.b.find(b=>b.ids.includes(id));if(!b){if(G.fase==='jugar'&&!d.juez)d.juez=juezDe();return false}
  b.ids=b.ids.filter(i=>i!==id);if(!b.ids.length){if(G.fase==='jugar'){otra(true);return true}d.sol='Un bando se ha quedado sin nadie: no cobra nadie';d.nula=1;repartir({});return true}
  if(G.fase==='juicio'&&d.voz&&d.voz.i===id&&d.est!=='fin'){if(d.est==='va')para();turno(d.tu,LISTOS*2);return true}return false}
 function cambiaId(v,n){
  const d=G.d,R=G.ros,q=(o,c)=>{if(o&&o[c]===v)o[c]=n},l=a=>a&&a.forEach((x,i)=>{if(x===v)a[i]=n});if(G.rf&&G.rf[v]){G.rf[n]=1;delete G.rf[v]}
  if(G.juego!=='rosco'||!d.b)return;d.b.forEach(b=>l(b.ids));q(d.voz,'i');q(d.uv,'j');if(d.uv)q(d.uv.voz,'i');l(d.fa);if(R){l(R.jug);l(R.jz)}}

 /* ---- pantallas de la tele ---- */
 const TAU=Math.PI*2;
 function anillo(k){
  const d=G.d,b=d.b[k],n=d.ls.length,R=82,r=n>12?8.6:14.5,mio=G.fase==='juicio'&&d.tu===k&&d.est!=='fin';
  const l=[...d.ls].map((c,i)=>{const a=i/n*TAU-TAU/4,x=100+R*Math.cos(a),y=100+R*Math.sin(a),ya=mio&&i===d.i;return `<g class="l${{'.':'n',p:'p',o:'o',x:'x'}[b.r[i]]} ${ya?'ya':''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${ya?r*1.22:r}"/><text x="${x.toFixed(1)}" y="${(y+r*.42).toFixed(1)}" font-size="${(r*1.25).toFixed(1)}">${c}</text></g>`}).join('');
  return `<div class="ro ${mio?'mio':''} ${G.fase==='juicio'&&!mio&&d.est!=='fin'?'off':''}" style="--c:${b.c}"><svg viewBox="-3 -3 206 206" role="img" aria-label="${esc(b.n)}: ${cuantos(b.r,'o')} aciertos">${l}<text class="rn" x="100" y="106">${cuantos(b.r,'o')}</text><text class="rt" x="100" y="132" ${mio&&d.est==='va'?'id="rot"':''}>${Math.ceil(b.t)} s</text></svg><b class="rob">${esc(b.n)}</b></div>`}
 setInterval(()=>{const e=$('rot');if(e&&typeof G!=='undefined'&&mia()&&G.d.est==='va'){const t=quedan()+' s';if(e.textContent!==t)e.textContent=t}},250);
 const gente0=b=>b.ids.filter(i=>G.j[i]).map(i=>`<span class="rog">${caraDe(G.j[i])}<b>${esc(G.j[i].n)}</b></span>`).join('');
 function telePuja(){
  const d=G.d,j=G.j[d.juez],hay=lista().length>juegan0().length+(neutral(d.juez)?1:0);
  return `<div class="card roc"><div class="rov">${d.b.map((b,k)=>`<div style="--c:${b.c}"><b class="rob">${esc(b.n)}</b><div class="rogs">${gente0(b)}</div></div>`).join('<i class="rovs">contra</i>')}</div><p class="lema">${hay?'¿Quién ganará? Apostad en el móvil':'¡Preparaos!'}</p><p class="note">${d.ls.length} letras y ${d.seg} segundos por bando. ${neutral(d.juez)&&j?`Juez: ${esc(j.n)}.`:'Juzga siempre alguien del otro bando.'}</p></div>`}
 function centro0(){
  const d=G.d,L=d.ls[d.i],era=d.era?`<p class="roe">${esc(d.era)}</p>`:'',b=d.b[d.tu],solo=d.voz&&d.voz.n===b.n;
  if(d.est==='fin'){const g=ganador(d.b),o=d.b.map(b=>cuantos(b.r,'o'));return `${era}<b class="ans m">${o[0]} a ${o[1]}</b><p class="lema">${g<0?'¡Empate!':(d.b[0].ids.length>1&&!porEquipos()?'¡Ganan los ':'¡Gana ')+esc(d.b[g].n)+'!'}</p>`}
  if(d.est==='listos')return `${era}<p class="q2">${solo?'Turno de':`${esc(b.n)}: contesta`}</p><b class="ans m" style="color:${b.c}">${esc(d.voz.n)}</b><p class="lema">Con la ${L}</p>`;
  return `<p class="rop"><b>${esc(d.voz.n)}</b>${d.fc?' <small>fácil</small>':''}</p><p class="rol">${pista(L,d.co)}</p><div class="q">${esc(d.df)}</div>${d.est==='ver'?`<b class="ans m">${esc(G.ros.sol)}</b>`:''}`}
 function tele(){
  const d=G.d,j=G.j[d.juez],hay=j&&vivo(j),b=(a,t)=>`<button class="btn sm ghost" data-ro="${a}">${t}</button>`,u=d.uv;
  const nota=d.est==='ver'?'¿Ha acertado?':hay?`Juez: <b>${esc(j.n)}</b>, en su móvil`:'Sin juez';
  const bot=d.est==='ver'?b('x','Ha fallado'):d.est==='va'?(hay?'':b('ver','Ver la solución'))+(d.fc?'':b('facil','Más fácil')):u?b('corr',u.v==='o'?`La ${d.ls[u.i]} era fallo`:`La ${d.ls[u.i]} era acierto`):'';
  return `<section class="hoja juego ros">${cab(juego('rosco').name)}<div class="centro"><div class="card roj">${anillo(0)}<div class="roq">${centro0()}</div>${anillo(1)}</div></div>${G.hasta?reloj():''}${pie(`<span class="note">${nota}</span>${bot}${d.est==='fin'?'':b('acaba','Acabar ya')}`)}</section>`}
 function resultado(){
  const d=G.d,g=d.gana,r=Object.entries(d.res||{}).filter(([i])=>i!==d.juez),fl=[];
  if(!d.nula){d.b.forEach((b,k)=>b.ids.forEach(i=>fl.push([i,`${b.n}: ${cuantos(b.r,'o')}`])));if(neutral(d.juez))fl.push([d.juez,'Juez']);r.forEach(([i,v])=>fl.push([i,'Apostó por '+d.b[v].n]))}
  const x=fl.filter(([i])=>G.j[i]);return `<div class="card roc"><div class="ans m">${esc(d.sol)}</div>${x.length?`<div class="filas ${x.length>8?'densas':''}">${x.map(([i,t],k)=>fila(i,t,0,k)).join('')}</div>`:''}</div>`}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ro]');if(!b||!mia()||eligiendo||G.fase!=='juicio')return;A();const a=b.dataset.ro,d=G.d;
  if(a==='x')marca('x');if(a==='facil')masFacil();if(a==='corr'&&d.uv)corrige(d.uv.v==='o'?'x':'o');
  if(a==='ver'&&d.est==='va'){d.b[d.tu].t=queda();d.est='ver';pone(VER);ve()}
  if(a==='acaba'&&d.est!=='fin'){if(d.est==='va')d.b[d.tu].t=queda();d.era='';d.uv=null;cierraTodo()}});

 /* ================= MÓVIL ================= */
 let J=null,pasoT=0,pasoN='';/* J: el último toque del juez, que se repite solo hasta que la tele pasa de definición */
 const solucion=()=>{const x=BANCO.find(b=>b.l===E.d.ls[E.d.i]&&b.q===E.d.df);return x?x.s:null};
 const mio=()=>E.d.b.findIndex(b=>b.ids.includes(M.id)),nJ=id=>(E.js.find(x=>x.id===id)||{}).n||'';
 const sigue=()=>J&&J.k===E.k&&(J.a==='corr'?!!E.d.uv&&E.d.uv.n===J.n&&E.d.uv.v!==J.v:J.a==='facil'?(E.d.fa||[]).includes(J.z)!==!!J.v:J.n===E.d.n&&E.fase==='juicio'&&E.d.juez===M.id);
 const dice0=()=>{J.t=Date.now();const{t,...m}=J;redM.decir({...m,t:'ros',id:M.id})};
 function dice(a,x){if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}if(sigue())return;J={k:E.k,n:E.d.n,a,...x};vibra(25);dice0();monta()}
 setInterval(()=>{if(!M||!E||!M.dentro||E.juego!=='rosco'||E.susp||!E.d.b||!redM||!redM.vivo())return;if(!sigue()){if(J){J=null;monta()}return}if(Date.now()-J.t>1200)dice0()},300);
 /* mientras viaja un toque los botones esperan: así no se juzga la letra siguiente sin querer */
 function monta(){if(!M||!E||E.juego!=='rosco'||E.susp)return;const s=sigue();document.querySelectorAll('[data-rj]').forEach(b=>b.disabled=!!s);const e=$('rov0');if(e)e.textContent=s?'Enviando…':''}
 const marcador=()=>{const d=E.d;return `<div class="rom">${d.b.map((b,k)=>`<div style="--c:${b.c}" class="${d.tu===k&&d.est!=='fin'?'mio':''}"><b>${cuantos(b.r,'o')}</b><span>${esc(b.n)}</span></div>`).join('')}</div>`};
 function botonFacil(){
  const d=E.d,p=yo(),z=E.uno?d.voz?d.voz.i:'':M.id;if(!z||E.uno&&!(p.m||[]).some(m=>m.i===z))return '';const si=(d.fa||[]).includes(z);
  return `<button class="btn ghost" data-rj data-m="rofacil" data-id="${esc(z)}" data-si="${si?'':1}" aria-pressed="${si}">${si?'✓ Preguntas fáciles':E.uno?`Preguntas fáciles para ${esc(d.voz.n)}`:'Las quiero fáciles'}</button>`}
 function movil(){
  const d=E.d,b=(m,t,c)=>`<button class="btn ${c||'ghost'}" data-rj data-m="${m}">${t}</button>`;if(!d.b)return[espera('El rosco','Mira la tele.',4),'nada'+E.k];
  const m=mio(),B=d.b[m<0?0:m];
  if(E.fase==='jugar'){
   if(m>=0){const co=B.ids.filter(i=>i!==M.id).map(nJ);return[espera(E.uno||E.eq.length?`¡Juega ${esc(B.n)}!`:'¡Te toca jugar!',`${co.length?`Vas con ${esc(co.join(', '))}. `:''}Se contesta en voz alta${co.length||E.uno?' y os podéis ayudar':''}.`,7)+(E.uno?'':botonFacil()),'juga'+E.k+(d.fa||[]).includes(M.id)]}
   if(d.juez===M.id)return[espera('Tú eres el juez','Aquí verás la solución: que no la vea nadie. Marca si aciertan, fallan o dicen «pasapalabra». Cobras '+JUEZ*(E.final?2:1)+' turrones.',2),'juez'+E.k];
   const p=yo(),ya=(env||p.ok)&&!edita;
   if(ya)return[`<div class="espera enviada"><h2>${pend?'Enviando tu apuesta…':'Apuesta guardada'}</h2>${env&&d.b[env.v]?`<p class="tuya"><span>Crees que ganará</span><b>${esc(d.b[env.v].n)}</b></p>`:''}<p class="${pend?'yendo':'llego'}">${pend?'Se reintenta solo. No cierres esta página.':'✓ La tele ya la tiene.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">Cambiar la apuesta</button></div>`,'enviada'+!!pend+E.k+(env&&env.v)];
   return[`<div class="pm"><h2>¿Quién ganará?</h2>${tiempo()}</div><p>Si aciertas, ${ACIERTO*(E.final?2:1)} turrones.</p><div class="roa">${d.b.map((x,k)=>`<button data-m="vota" data-id="${k}" style="--c:${x.c}" aria-pressed="${!!env&&env.v===String(k)}"><b>${esc(x.n)}</b>${x.ids.length>1?`<span>${esc(x.ids.map(nJ).join(', '))}</span>`:''}</button>`).join('')}</div>${edita?mvDejar():''}`,'apue'+edita+E.k]}
  const e=d.est,L=d.ls[d.i],bt=d.b[d.tu],u=d.uv,z=d.voz||{n:''};if(pasoN!==E.k+d.n+e){pasoN=E.k+d.n+e;pasoT=Date.now()}
  const corr=u&&u.j===M.id&&e!=='va'&&e!=='ver'?`<button class="btn ghost" data-rj data-m="rocorr" data-v="${u.v==='o'?'x':'o'}">Me he equivocado: la ${d.ls[u.i]} era ${u.v==='o'?'fallo':'acierto'}</button>`:'',fir=e+d.n+d.juez+E.k+(u?u.n+u.v:'')+(d.fa||[]).length;
  if(d.juez===M.id&&e!=='ver'){
   if(e==='fin')return[`<div class="pm"><h2>¡Se acabó!</h2>${tiempo()}</div>${marcador()}${b('ropaga','Dar los turrones','big red')}${corr}`,'jfin'+fir];
   if(e==='listos')return[`<div class="pm"><h2>Tú eres el juez</h2>${tiempo()}</div><p>Contesta <b>${esc(z.n)}</b>${z.n===bt.n?'':', de '+esc(bt.n)}, con la <b>${L}</b>. Que nadie vea tu pantalla.</p>${b('roya','¡En marcha el reloj!','big red')}${corr}`,'jlis'+fir];
   const s=solucion();
   return[`<div class="pm rod"><h2>${pista(L,d.co)}: ${esc(d.df)}</h2>${tiempo()}</div><p class="tuya ros0"><span>Solución</span><b>${s?esc(s[0]):'Decide tú'}</b>${s&&s[1]?`<small>También vale: ${esc(s.slice(1).join(', '))}</small>`:''}</p><button class="btn big rosi" data-rj data-m="rosi">Acierto</button><div class="rodos">${b('rono','Fallo','big red')}${b('ropasa','Pasa','big ropa')}</div>${d.fc?'':b('rootra','Más fácil')}<p class="note" id="rov0" role="status"></p>`,'jva-'+fir]}
  const def=e==='va'||e==='ver'?`<p class="qm"><b>${pista(L,d.co)}</b><br>${esc(d.df)}</p>`:'';
  if(e==='fin')return[espera('¡Se acabó!','Mira la tele.')+marcador()+corr,'fin-'+fir];
  if(m===d.tu){const yoSoy=!E.uno&&z.i===M.id;return[`<div class="pm"><h2>${yoSoy||E.uno&&z.n===bt.n?'¡Contesta tú!':`Contesta ${esc(z.n)}`}</h2>${tiempo()}</div><p>${yoSoy?'En voz alta. Si no lo sabes, di «pasapalabra».':'Ayudadle, pero vale lo que diga.'}</p>${def}${marcador()}${corr}${yoSoy||E.uno?botonFacil():''}`,'toca'+fir]}
  return[`<div class="pm"><h2>Contesta ${esc(z.n)}</h2>${tiempo()}</div>${def}${marcador()}${corr}${m>=0?`<p>${d.juez?`Juzga ${esc(nJ(d.juez))}. `:''}Después vais vosotros.</p>${E.uno?'':botonFacil()}`:'<p>No soples: tu apuesta está hecha.</p>'}`,'mira'+fir]}
 const tarde=()=>Date.now()-pasoT>500;
 Object.assign(ACM,{roya:()=>{if(tarde())dice('ya')},rosi:()=>{if(tarde())dice('o')},rono:()=>{if(tarde())dice('x')},ropasa:()=>{if(tarde())dice('p')},rootra:()=>{if(tarde())dice('otra')},ropaga:()=>{if(Date.now()-pasoT>900)dice('paga')},
  rocorr:b=>dice('corr',{n:E.d.uv.n,v:b.dataset.v}),rofacil:b=>dice('facil',{z:b.dataset.id,v:b.dataset.si?1:0})});

 JUEGOS.push({id:'rosco',min:2,seg:20,mas:125,grupo:'movil',que:'Una definición por letra, en voz alta y contra el reloj',tono:['rapido'],name:'El rosco',wl:['El','rosco'],color:'#2b6a4d',
  pasos:['Dos bandos, cada uno con su rosco y su reloj. Se contesta en voz alta.','Si aciertas, sigues. Si fallas o dices «pasapalabra», le toca al otro bando.','Gana quien más acierte: 5 turrones cada uno; el otro bando, 2. Si empatáis, 3. El rosco entero, 2 más.','Los demás apostáis quién gana: acertar da 3. El juez cobra 2.']});
 DIB.rosco=()=>dibu(`<circle cx="100" cy="100" r="74" fill="#c98d3a"/><circle cx="100" cy="100" r="34" fill="#fbf3dc"/><g>${[...'ABCDEFGH'].map((c,i)=>{const a=i/8*TAU-TAU/4,x=100+54*Math.cos(a),y=100+54*Math.sin(a);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="${['#50612f','#50612f','#c8281c','#50612f','#f0b428','#28506e','#28506e','#28506e'][i]}"/><text x="${x.toFixed(1)}" y="${(y+7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="800" fill="#fffaf0" stroke="none">${c}</text>`}).join('')}</g>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>mia()&&G.fase==='jugar'?lista().filter(p=>neutral(p.id)&&p.id!==G.d.juez).map(p=>p.id):[],bandos:()=>mia()&&G.d.b.map(b=>({n:(b.ids.length>1&&!porEquipos()?'los ':'')+b.n,c:b.c,ids:b.ids})),valida:1,
  /* se corrigen las apuestas; las letras, mientras se juega */
  recalcula:(R,s,q)=>{const d=G.d;if(d.nula)return{};d.res=Object.fromEntries(Object.entries(R).filter(([,v])=>v==='0'||v==='1'));s.forEach(i=>{if(d.gana>=0&&neutral(i))d.res[i]=String(d.gana)});paga();return null},
  turno:()=>{const d=G.d;if(!mia()||G.fase!=='juicio'||d.est==='fin')return[];return[{k:'b',t:'Contesta',va:''+d.tu,l:d.b.map((b,i)=>[''+i,b.n]).filter(([i])=>!acabado(d.b[+i])||+i===d.tu)},{k:'voz',t:'Pone la voz',va:(d.voz||{}).i||'',l:voces(d.b[d.tu]).map(v=>[v.i,v.n])},{k:'jz',t:'Hace de juez',va:d.juez,l:jueces().map(p=>[p.id,p.n])}]},
  pon:(k,i)=>{const d=G.d,b=d.b[d.tu];if(k==='jz'){d.juez=i;G.ros.jz[neutral(i)?0:d.tu]=i;ve();return}if(['va','ver'].includes(d.est)&&d.est==='va')b.t=queda();
   if(k==='b'){d.era='';turno(+i);return}b.v=voces(b).findIndex(v=>v.i===i);turno(d.tu,0,true)},
  mas:()=>{const d=G.d,u=d.uv;if(!mia()||G.fase!=='juicio')return[];return[...(['va','ver'].includes(d.est)?[{t:'Dar por buena esta letra',f:()=>marca('o')},{t:'Darla por fallada',f:()=>marca('x')}]:[]),...(u?[{t:`La ${d.ls[u.i]} de antes era ${u.v==='o'?'fallo':'acierto'}`,f:()=>corrige(u.v==='o'?'x':'o')}]:[])]}};
 return{BANCO,LETRAS,definicion,ganador,rondas,plantea,devuelve,juez,relevo,recibe,cierra,espera:aguarda,boton,avanza,vence,oye,quita,cambiaId,telePuja,tele,resultado,movil,monta}})();
