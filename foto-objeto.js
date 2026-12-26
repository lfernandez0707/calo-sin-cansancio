/* ================= FOTOS DE LOS OBJETOS =================
   La foto de verdad de cada cosa de «¿Qué pesa más?» y «El precio justo». Todas miden 720×480 y se enseñan enteras, con el mismo marco (foto-objeto.css).
   LISTA: archivo de img/fotos (sin .webp)|nombre de la cosa, igual que en su banco|otros nombres. Autor y licencia de cada una, en img/fotos/CREDITOS.md, que se ve en creditos.html.
   Toda cosa de esos bancos lleva foto, y las dos de una pareja, distinta: lo comprueba pruebas/bancos.cjs. Para añadir una, pruebas/montar-fotos.py; que no se vean el precio, el peso, el año ni otra pista.
   Mientras baja, o si no hay red, queda el marco con la inicial. */
const FotoObj=(()=>{
 const LISTA=`
1-euro|Una moneda de 1 euro
10-centimos|Una moneda de 10 céntimos
50-centimos|Una moneda de 50 céntimos
a320|Un Airbus A320 vacío
a380|Un Airbus A380 al despegar, lleno
abeja|Ojos de una abeja
abrelatas|Abrelatas de palomilla
aceite|Un litro de aceite de oliva
acueducto|El acueducto de Segovia
ajedrez|Ajedrez y damas
alhambra|La Alhambra de Granada
archivador|Archivador jaspeado
ave|Un AVE
avecrem|Avecrem de pollo
avestruz|Incubar un huevo de avestruz|Un avestruz|Un avestruz con el cuello estirado
ballena|El embarazo de una ballena azul|La ballena azul más pesada|La ballena azul más larga
baloncesto|Balón de baloncesto
barra-pan|Una barra de pan
bic|Bolígrafos Bic
big-ben|La torre del Big Ben|La campana del Big Ben
boeing-747|Un avión Boeing 747
bolas|Bolas antipolillas
bollycao|Bollycao
bombilla|La bombilla de Edison
buho|Huesos del cuello de un búho
burra|El embarazo de una burra
cafe-bar|Un café en el bar
cafe-grano|Un kilo de café
cafetera|Cafetera italiana
canal-suez|El canal de Suez
caracol|Dientes diminutos de un caracol
carro-compra|Carro de la compra
chupa-chups|Chupa Chups
cocodrilo|Dientes de un cocodrilo del Nilo
cola-cao|Cola Cao
coliseo|El Coliseo de Roma
cometa|Una cometa
concorde|El Concorde, de Nueva York a Londres, en su récord|El avión Concorde
condor|Un cóndor de los Andes
conecta-4|Conecta 4
conguitos|Conguitos
copa-champions|La copa de la Champions
copa-mundo|La Copa del Mundo de fútbol
cristo-polonia|El Cristo de Świebodzin, en Polonia
cristo-rio|El Cristo de Río, sin el pedestal
cuatro-colores|Boli de cuatro colores
digestive|Galletas Digestive
dinosaurio|Los dinosaurios
donut|Donuts
dromedario|El embarazo de una dromedaria
elefante|Un elefante africano macho
elefante-marino|Un elefante marino macho
empire-state|Construir el Empire State
estacion-espacial|La Estación Espacial Internacional|La Estación Espacial en dar una vuelta a la Tierra
fairy|Fairy
fanta|Fanta de naranja
fax|El fax
gafas|Las gafas
galletas-danesas|Lata de galletas danesas
ganimedes|Ganímedes, una luna de Júpiter
gioconda|«La Gioconda»
golden-gate|El puente Golden Gate, en San Francisco
gorila|Un gorila macho
gran-piramide|Un bloque normal de la Gran Pirámide|La Gran Pirámide, cuando se construyó
grapadora|Grapadora
halcon|Un halcón peregrino en picado
hipopotamo|Un hipopótamo macho|Un hipopótamo a la carrera
horchata|Horchata
hundir-flota|Hundir la flota
imprenta|La imprenta de Gutenberg
jabon|Jabón en pastilla
jenga|Jenga
jupiter|Lunas conocidas de Júpiter|Un día en Júpiter
kiwi|Incubar un huevo de kiwi, el pájaro
la-casera|La Casera
lacasitos|Lacasitos
lapices|Lápices Alpino
lechera|Leche condensada La Lechera
libertad|La Estatua de la Libertad, sin el pedestal
luna|Toda la superficie de la Luna|La Luna alrededor de la Tierra
machu-picchu|La ciudad inca de Machu Picchu
magdalenas|Magdalenas redondas
marte|Un día en Marte
medusa|La medusa melena de león más larga que se ha medido
meninas|«Las meninas»
mercurio|El planeta Mercurio
microondas|El horno microondas
mikado|Mikado
mini|El Mini original
monopoly|Monopoly|El Monopoly
muelle|Muelle de colores
nancy|Muñeca Nancy
natillas|Natillas de vainilla
neptuno|El planeta Neptuno
nocilla|Nocilla
operacion|Operación
oro|Un litro de oro
papel-higienico|El papel higiénico en paquete
paraguas|Paraguas plegable
parchis|Parchís y oca
patito|Patito de goma
peladillas|Peladillas
pelota-golf|Una pelota de golf
pelota-tenis|El saque de tenis más rápido|Una pelota de tenis
pinguino|Un pingüino emperador
pinzas|Pinzas de la ropa
pipas|Pipas aguasal
pizarra|Pizarra mágica
play-doh|Play-Doh
pluton|Toda la superficie de Plutón
radio|Radio portátil
rinoceronte|El embarazo de una rinoceronte
risk|Risk
rubik|Cubo de Rubik
sagrada-familia|La Sagrada Familia, con la torre más alta
salto-angel|El Salto Ángel, en Venezuela
sardinas|Sardinas en aceite de oliva
saturno|Lunas conocidas de Saturno
scrabble|Scrabble
seat-600|Un SEAT 600|El SEAT 600
secuoya|El árbol más alto del mundo
simon|Simon
stonehenge|Una piedra grande de Stonehenge
sugus|Sugus
surtidor|Un litro de gasolina
tabla-planchar|Tabla de planchar
taj-mahal|El Taj Mahal de la India
tamagotchi|Tamagotchi
tele-pequena|Una tele pequeña
telefono|El teléfono
telefono-ruedas|Teléfono con cara y ruedas
tiburon|Los tiburones
tiranosaurio|Un tiranosaurio, hasta la cadera
titanic|El Titanic
torre-eiffel|El hierro de la Torre Eiffel|La Torre Eiffel|La Torre Eiffel, tumbada|Construir la Torre Eiffel
tortuga-laud|Una tortuga laúd, la más grande del mar
trivial|Trivial
turron|Turrón de Alicante
urano|El planeta Urano
vaca|El embarazo de una vaca
vasco-da-gama|El puente Vasco da Gama, en Lisboa
venus|Venus en dar una vuelta sobre sí mismo
volante|El volante de bádminton, en su récord
yegua|El embarazo de una yegua
plomo|Un litro de plomo
hobbiton|«El retorno del rey», en el cine
iceberg|La película «Titanic»
sala-cine|«Vengadores: Endgame»
futbol|Un partido de fútbol, sin descanso ni añadido
juguetes|«Toy Story»
glenfinnan|«Harry Potter y la cámara secreta»
anden-9|«Las reliquias de la Muerte», parte 2
muneco-nieve|«Frozen»
leon|«El rey león», la de dibujos
puerta-del-sol|Las doce campanadas de Nochevieja
wright|El primer vuelo de los hermanos Wright|El avión de los hermanos Wright
rio-tajo|El río Tajo
rio-ebro|El río Ebro
rio-sena|El río Sena
argelia|Argelia
groenlandia|Groenlandia
africa|África|Países de África
norteamerica|América del Norte
espana|España
japon|Japón
italia|Italia|Italia, como un solo país
reino-unido|El Reino Unido
islandia|Islandia
portugal|Portugal
mallorca|Mallorca
luxemburgo|Luxemburgo
altavoz|El sonido
tierra|El suelo del ecuador, por el giro de la Tierra|Un día en la Tierra|La vuelta a la Tierra por el ecuador
tierra-sol|La Tierra alrededor del Sol
oxford|La Universidad de Oxford
aztecas|La capital de los aztecas
mando-consola|La empresa Nintendo
camp-nou|El Fútbol Club Barcelona|Copas de Europa del Barça
coca-cola|La Coca-Cola
nes|El juego «Super Mario Bros.»
donut-rosa|La serie «Los Simpson»
game-boy|El primer juego de Pokémon
lechuza|El primer libro de Harry Potter
tebeos|Mortadelo y Filemón
menhir|Astérix
fox-terrier|Tintín
cabina|Superman
esponja|Bob Esponja
pantano|La película «Shrek»
tacones-rosas|La muñeca Barbie
globo-aerostatico|El primer salto en paracaídas desde un globo
suecia-islas|Islas de Suecia
indonesia|Islas de Indonesia
recien-nacido|Huesos de un recién nacido
esqueleto|Huesos de un adulto
nueva-york|La ciudad de Nueva York, sin contar el agua
rushmore|Estados de Estados Unidos
parchis-fichas|Casillas numeradas del parchís
oca|Casillas del juego de la oca
arana|Ojos de casi todas las arañas
banglades|Habitantes de Bangladés
rusia|Habitantes de Rusia|Rusia
gente-espana|Habitantes de España|Personas en España
canada|Habitantes de Canadá
california|Habitantes de California
australia-sidney|Habitantes de Australia|Personas en Australia
estadio|Países que juegan el Mundial de fútbol desde 2026
balon-canasta|Países que juegan el Mundial de baloncesto
montana-rusa|La montaña rusa más rápida de España
jirafa|Huesos del cuello de una jirafa|Una jirafa macho
milpies|Patas del milpiés con más patas
cangrejo|Patas de cien cangrejos juntos
folio|Un folio normal
leche|Un litro de leche
agua|Un litro de agua
campana-toledo|La Campana Gorda de Toledo
canguro|Un canguro rojo macho
rugby|Un partido de rugby, sin descanso
balonmano|Un partido de balonmano, sin descanso
abbey-road|«Hey Jude», de los Beatles
freddie|«Bohemian Rhapsody», de Queen
singapur|El vuelo más largo, de Nueva York a Singapur
plantacion|«Lo que el viento se llevó»
cuadriga|«Ben-Hur», la de Charlton Heston
trinity|«Oppenheimer»
agujero-negro|«Interstellar»
tiburon-blanco|«Tiburón»
bici-luna|«E. T., el extraterrestre»
sirena|«La sirenita», la de dibujos
elefantito|«Dumbo», la de dibujos
burj-khalifa|El rascacielos Burj Khalifa
cuzco|La ciudad de Cuzco
canasta|Una canasta de baloncesto
chile|Chile, de norte a sur
avion-ventana|De Madrid a Moscú, en línea recta
noruega|La costa de Noruega, con todas sus islas
canal-panama|El canal de Panamá
san-gotardo|El túnel de San Gotardo, en los Alpes
eurotunel|El túnel del canal de la Mancha
rio-rin|El río Rin
m40|La carretera M-40, que rodea Madrid
maraton|Una maratón|Metros de dos maratones
zapatillas-correr|Quien gana una maratón|Metros de una carrera de 10 kilómetros
mexico|México
brasil|Brasil
australia|Australia
madagascar|Madagascar
suecia|Suecia
finlandia|Finlandia
cuba|Cuba
castilla-leon|Castilla y León
aragon|Aragón
suiza|Suiza
asturias|Asturias
libano|El Líbano
badajoz|La provincia de Badajoz
eslovenia|Eslovenia
belgica|Bélgica
galicia|Galicia
asia|Asia
tenerife|Tenerife
fuerteventura|Fuerteventura
gran-canaria|Gran Canaria
lanzarote|Lanzarote
menorca|Menorca
londres|La ciudad de Londres, con todos sus distritos
cesta-punta|La pelota de cesta punta, en su récord
ola|Un tsunami en mar abierto
formula-1|Un Fórmula 1
lluvia|Una gota de lluvia de las gordas
metro-londres|El metro de Londres
nokia|La empresa Nokia
vaqueros|Los vaqueros con remaches de Levi's
zara|La primera tienda de Zara
apple|La empresa Apple
raton|Mickey Mouse
espinacas|Popeye
juzcar|Los Pitufos
sopa|Mafalda
cabras|El libro de «Heidi»
marionetas|El libro de «Pinocho»
lupa|Sherlock Holmes
castillo-bran|El conde Drácula
rayo|La novela «Frankenstein»
espadas|«Los tres mosqueteros»
lobo|«Caperucita Roja», de Perrault
manzana|«Blancanieves», de los hermanos Grimm
tornado|El libro de «El mago de Oz»
peter-pan|Peter Pan, en el teatro
rosa|«El principito»
anillo|«El señor de los anillos», el libro
movil-manos|WhatsApp
movil-foto|Instagram
facebook|Facebook
camara-video|YouTube
mando-tele|Netflix
googleplex|Google
bosque|Árboles en la Tierra
via-lactea|Estrellas en la Vía Láctea
gallina|Gallinas y pollos en el mundo
multitud|Personas en el mundo
cerdo|Cerdos en España
canguros|Canguros en Australia
porteria|Países y territorios que juegan con la FIFA
onu|Países de la ONU
manos|Huesos de las dos manos
pies|Huesos de los dos pies
haydn|Sinfonías de Haydn
mozart|Sinfonías de Mozart
quimica|Elementos de la tabla periódica
constelacion|Constelaciones oficiales
patatas|Cromosomas de una patata
adn|Cromosomas de una persona
walt-disney|Óscar que ganó Walt Disney, sin los de honor
titanic-proa|Óscar que ganó «Titanic»
brasilia|Estrellas de la bandera de Brasil
parlamento-europeo|Estrellas de la bandera de Europa
piano-cuerdas|Cuerdas que lleva dentro un piano
piano-teclas|Teclas de un piano
reloj|Segundos de un día
calendario|Minutos de una semana
mochila|Días que ha vivido alguien de 12 años
manos-mayores|Semanas que ha vivido alguien de 80
anfield|Copas de Europa del Liverpool
tokio|Personas en el área de Tokio
uruguay-mate|Personas en Uruguay, Paraguay y Bolivia juntos
noruega-islas|Islas de Noruega, contando las pequeñas
grecia|Islas de Grecia, contando las pequeñas
sacamuelas|Cocodrilo sacamuelas
tragabolas|Tragabolas
quien-es-quien|¿Quién es quién?
cluedo|Cluedo
magia|Magia Borras
twister|Twister
diabolo|Diábolo
lince|Lince
pictionary|Pictionary
walkie|Walkie-talkies
xilofono|Xilófono
pompas|Pompas de jabón
bingo|Bingo
luciernaga|Gusy Luz
potato|Familia Potato
reyes-magos|Reyes Magos de Playmobil
galletas-chocolate|Galletas Príncipe
pastelito-rosa|Pantera Rosa
paraguitas|Paragüitas de chocolate
flan|Flan Royal
galletas-maria|Galletas Tosta Rica
costurero|Costurero
estropajo|Estropajos verdes
betun|Betún marrón
zapatillas-casa|Zapatillas de cuadros
ceras|Plastidecor
goma|Gomas Milan
compas|Compás
regla|Regla de 30 cm
tijeras|Tijeras escolares
carpeta|Carpeta azul de cartón
cuaderno|Cuaderno de cuadros
billete-metro|Un billete sencillo de metro
periodicos|El periódico
entrada-cine|Una entrada de cine
menu-dia|Un menú del día
venus-sol|Venus en dar una vuelta al Sol
`.trim().split('\n').filter(Boolean).map(l=>l.trim().split('|')),DE=new Map(LISTA.flatMap(([f,...n])=>n.map(x=>[x,f]))),rotas=new Set(),guarda=new Map();
 const dir=f=>`img/fotos/${f}.webp`;
 const inicial=n=>(/[\p{L}\p{N}]/u.exec(n.replace(/^[^\p{L}\p{N}]+/u,'').replace(/^(el|la|los|las|un|una|unos|unas)\s+[«"]?(?=\S)/i,''))||['?'])[0].toUpperCase();
 /* n: el nombre de la cosa */
 const de=n=>{const f=DE.get(n);return `<span class="fobj" data-l="${inicial(n)}">${f&&!rotas.has(f)?`<img src="${dir(f)}" alt="" decoding="async" data-f="${f}">`:''}</span>`};
 document.addEventListener('error',ev=>{const i=ev.target;if(!i||!i.matches||!i.matches('.fobj img'))return;const f=i.dataset.f;i.remove();
  /* sin red un momento: se prueba otra vez la próxima vez que se pinte, pasados unos segundos */
  rotas.add(f);guarda.delete(f);setTimeout(()=>rotas.delete(f),8000)},true);
 /* se bajan de dos en dos, en el orden en que se piden; una que falla se puede volver a pedir. Se guardan las últimas, para que no se suelten antes de salir */
 function trae(l){l=[...new Set(l.map(n=>DE.get(n)).filter(f=>f&&!guarda.has(f)))];
  const sig=()=>{const f=l.shift();if(!f)return;if(guarda.has(f)){sig();return}const i=new Image();guarda.set(f,i);if(guarda.size>24)guarda.delete(guarda.keys().next().value);i.onload=sig;i.onerror=()=>{guarda.delete(f);sig()};i.src=dir(f)};sig();sig()}
 /* con el cartel puesto, las de la primera ronda del juego que viene */
 const prepara=j=>{if(j==='pesa')Pesa.prepara();if(j==='precio')Precio.prepara()};
 return{LISTA,de,trae,hay:n=>DE.has(n),prepara}})();
