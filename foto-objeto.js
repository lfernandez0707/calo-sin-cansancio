/* ================= FOTOS DE LOS OBJETOS =================
   La foto de verdad en vez del dibujo pequeño, en cualquier juego que enseñe una cosa por su nombre.
   LISTA: archivo de img/fotos (sin .webp)|nombre de la cosa, igual que en su banco|otros nombres. Autor y licencia de cada una, en img/fotos/CREDITOS.md.
   Quien no está en la lista, o si la foto no carga, se queda con su dibujo. Para añadir una: que no se vean el precio, el peso, el año ni otra pista. */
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
big-ben|La torre del Big Ben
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
venus|Venus en dar una vuelta sobre sí mismo|Venus en dar una vuelta al Sol
volante|El volante de bádminton, en su récord
yegua|El embarazo de una yegua
`.trim().split('\n').filter(Boolean).map(l=>l.trim().split('|')),DE=new Map(LISTA.flatMap(([f,...n])=>n.map(x=>[x,f]))),rotas=new Set(),guarda=new Map();
 const dir=f=>`img/fotos/${f}.webp`;
 /* n: el nombre; e: su dibujo */
 const de=(n,e)=>{const f=DE.get(n);return f&&!rotas.has(f)?`<img class="fobj" src="${dir(f)}" alt="" data-f="${f}" data-e="${e}">`:e};
 document.addEventListener('error',ev=>{const i=ev.target;if(!i||!i.classList||!i.classList.contains('fobj'))return;rotas.add(i.dataset.f);i.replaceWith(i.dataset.e)},true);
 /* se bajan de una en una mientras se lee el cartel; una sin red no se da por perdida */
 function trae(l){l=[...new Set(l.map(n=>DE.get(n)).filter(f=>f&&!guarda.has(f)))];const sig=()=>{const f=l.shift();if(!f)return;const i=new Image();guarda.set(f,i);i.onload=sig;i.onerror=()=>{guarda.delete(f);sig()};i.src=dir(f)};sig();sig()}
 /* con el cartel puesto, las del juego que viene */
 const COSAS={precio:()=>Precio.P.map(p=>p.n),pesa:()=>Pesa.P.flatMap(p=>p.l.map(o=>o.n))};
 const prepara=j=>{if(COSAS[j])trae(COSAS[j]())};
 return{LISTA,de,hay:n=>DE.has(n),prepara}})();
