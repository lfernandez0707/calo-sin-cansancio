/* ================= FOTOS DE LOS OBJETOS =================
   La foto de verdad en vez del dibujo pequeño, en cualquier juego que enseñe una cosa por su nombre.
   LISTA: archivo de img/fotos (sin .webp)|nombre de la cosa, igual que en su banco|otros nombres. Autor y licencia de cada una, en img/fotos/CREDITOS.md.
   Quien no está en la lista, o si la foto no carga, se queda con su dibujo. Para añadir una: que no se vean el precio, el peso, el año ni otra pista. */
const FotoObj=(()=>{
 const LISTA=`
abrelatas|Abrelatas de palomilla
aceite|Un litro de aceite de oliva
ajedrez|Ajedrez y damas
archivador|Archivador jaspeado
avecrem|Avecrem de pollo
baloncesto|Balón de baloncesto
barra-pan|Una barra de pan
bic|Bolígrafos Bic
bolas|Bolas antipolillas
bollycao|Bollycao
cafe-bar|Un café en el bar
cafe-grano|Un kilo de café
cafetera|Cafetera italiana
carro-compra|Carro de la compra
cola-cao|Cola Cao
conecta-4|Conecta 4
conguitos|Conguitos
cuatro-colores|Boli de cuatro colores
digestive|Galletas Digestive
donut|Donuts
fairy|Fairy
fanta|Fanta de naranja
galletas-danesas|Lata de galletas danesas
grapadora|Grapadora
horchata|Horchata
hundir-flota|Hundir la flota
jabon|Jabón en pastilla
jenga|Jenga
la-casera|La Casera
lacasitos|Lacasitos
lapices|Lápices Alpino
lechera|Leche condensada La Lechera
magdalenas|Magdalenas redondas
mikado|Mikado
monopoly|Monopoly|El Monopoly
nancy|Muñeca Nancy
natillas|Natillas de vainilla
nocilla|Nocilla
parchis|Parchís y oca
patito|Patito de goma
peladillas|Peladillas
pipas|Pipas aguasal
pizarra|Pizarra mágica
play-doh|Play-Doh
radio|Radio portátil
rubik|Cubo de Rubik
sardinas|Sardinas en aceite de oliva
scrabble|Scrabble
seat-600|Un SEAT 600|El SEAT 600
simon|Simon
sugus|Sugus
tabla-planchar|Tabla de planchar
tamagotchi|Tamagotchi
trivial|Trivial
turron|Turrón de Alicante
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
 return{LISTA,de,prepara}})();
