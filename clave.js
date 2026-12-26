/* ================= EL SOPLO: palabras por equipos =================
   La tele manda y guarda la partida; los móviles pintan lo que reciben y piden cosas.
   Los colores de las 25 palabras son secretos: a los jefes les llegan cifrados aparte, cada uno con su clave. */

/* ---------------- palabras ---------------- */
const NAVIDAD=`turrón mazapán polvorón belén pesebre villancico zambomba pandereta reno trineo estrella espumillón guirnalda muérdago
acebo abeto corona camello paje incienso oro roscón uvas campanada cotillón confeti brindis aguinaldo lotería bombo nieve bufanda gorro
guante chimenea calcetín vela lazo regalo carta buzón cabalgata caramelo pastor oveja burro buey ángel portal musgo castaña gamba
cordero pavo bombilla duende saco trompeta almendra mantel copa bandeja serpentina juguete chocolate abrigo leña tambor cascabel`.split(/\s+/);
const CORRIENTES=`gato perro caballo tortuga ballena tiburón delfín pulpo cangrejo gaviota águila búho loro pingüino elefante jirafa león mono
serpiente cocodrilo rana mariposa abeja hormiga araña mosca caracol conejo zorro lobo oso ratón gallina toro cerdo erizo dinosaurio dragón
playa montaña río lago isla desierto bosque volcán cueva cascada nube lluvia tormenta rayo viento arena piedra luna sol planeta cometa
flor rosa cactus hoja raíz semilla seta trigo jardín huerto manzana plátano naranja limón sandía melón fresa cereza piña tomate patata
cebolla ajo zanahoria pimiento lechuga aceituna queso leche huevo pan jamón tortilla paella croqueta churro helado galleta tarta miel azúcar
sal aceite pizza sopa café zumo agua bocadillo gazpacho cuchara tenedor cuchillo plato sartén horno nevera lavadora escoba cubo jabón toalla
peine espejo cepillo tijeras aguja botón cremallera zapato sandalia camisa pantalón falda vestido corbata cinturón sombrero paraguas gafas
reloj anillo collar bolso maleta mochila cartera moneda billete banco tienda mercado farmacia hospital colegio biblioteca museo cine teatro
circo estadio piscina parque castillo iglesia torre puente túnel carretera semáforo rotonda gasolinera aeropuerto estación puerto faro
coche moto bicicleta autobús camión tren avión barco globo cohete submarino tractor ambulancia patinete rueda volante motor ancla
casa puerta ventana escalera ascensor balcón tejado pared suelo cocina cama almohada manta sofá lámpara cortina alfombra cajón armario
mesa silla cuadro florero teléfono radio ordenador teclado pantalla cámara enchufe pila antena robot satélite imán lupa linterna
lápiz libro cuaderno goma pincel pegamento pizarra mapa brújula diccionario periódico sello candado martillo tornillo sierra clavo pala
cuerda red caña anzuelo tienda balón raqueta portería árbitro medalla trofeo dado ajedrez muñeca peonza columpio tobogán puzle
guitarra piano violín flauta campana micrófono orquesta baile disfraz máscara mago payaso pirata princesa caballero bruja fantasma
vampiro momia gigante sirena superhéroe detective ladrón policía bombero médico dentista cartero panadero cocinero camarero pescador
granjero astronauta piloto pintor peluquero abuela bebé novio vecino cumpleaños boda vacaciones viaje domingo verano otoño siesta sueño beso
abrazo risa secreto chiste cuento película noticia carrera fútbol natación esquí surf corazón diente nariz oreja mano rodilla barba bigote
trenza hueso sangre fiebre tirita termómetro humo fuego hielo sombra eco burbuja pluma escudo espada flecha trono tesoro llave jaula
nido pecera colmena telaraña molino pozo fuente estatua bandera desfile feria noria palomitas cohete examen recreo`.split(/\s+/);
/* no van juntas en un mismo tablero: se confunden o significan casi lo mismo */
const PAREJAS=['belén pesebre portal','abeto acebo musgo','campana campanada cascabel','bombilla lámpara linterna vela','bufanda guante gorro','gorro sombrero','carta buzón cartero sello','cohete astronauta satélite','lotería bombo','bombo tambor','trineo reno',
 'copa brindis','cordero oveja pastor','turrón mazapán polvorón','confeti serpentina','roscón tarta','abrigo manta','burro buey caballo','toro buey','zapato sandalia','cartera bolso maleta mochila','moneda billete','queso leche','río lago','casa tejado',
 'camisa vestido','cocina cocinero horno sartén','sofá silla','tormenta lluvia rayo','muñeca juguete','libro cuento diccionario','chimenea leña fuego','trofeo medalla','jardín parque huerto','escoba cepillo','anillo collar','barco submarino','camión coche','moto bicicleta patinete',
 'león tiburón','araña telaraña','abeja colmena miel','pincel pintor cuadro','cabalgata desfile','caballero caballo','portal puerta portería','pescador caña anzuelo','película cine','pantalla ordenador teclado','estación tren','avión aeropuerto','ladrón policía','isla playa arena',
 'cotillón campanada','sueño siesta','abrazo beso','cuchara cuchillo tenedor','bruja mago','fantasma momia vampiro','espada escudo','nieve hielo','estatua fuente','red portería','teatro circo','lobo zorro','risa chiste','calcetín zapato','feria noria','luna planeta sol','pared suelo'].map(x=>x.split(' '));
const llana=s=>String(s).toLowerCase().normalize('NFD').replace(/(?!n\u0303)([a-z])[\u0300-\u036f]+/g,'$1').normalize('NFC');
const PALABRAS=[...new Set([...NAVIDAD,...CORRIENTES])];
function distancia(a,b){let f=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]!==b[j-1]));f=g}return f[b.length]}
/* ¿se parecen demasiado? sin tildes: una dentro de otra, misma raíz o una letra de diferencia */
function parecidas(a,b){a=llana(a);b=llana(b);if(a===b)return true;const c=a.length<b.length?a:b,l=c===a?b:a;
 if(c.length>2&&l.startsWith(c)||c.length>3&&l.includes(c))return true;
 let r=0;while(r<c.length&&a[r]===b[r])r++;return r>=5||r>=4&&r>=c.length-1||distancia(a,b)<=1}
const chocan=(a,b)=>parecidas(a,b)||PAREJAS.some(g=>g.includes(a)&&g.includes(b));
const baraja=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
function sacaPalabras(usadas=[]){
 const u=new Set(usadas),t=[],mete=(l,hasta)=>{for(const p of l){if(t.length>=hasta)return;if(!t.some(x=>chocan(x,p)))t.push(p)}};
 const nuevas=l=>[...baraja(l.filter(p=>!u.has(p))),...baraja(l.filter(p=>u.has(p)))];
 mete(nuevas(NAVIDAD),6);mete(nuevas(CORRIENTES),25);return baraja(t)}

/* ---------------- común a la tele y al móvil ---------------- */
const SITIO='https://lfernandez0707.github.io/calo-sin-cansancio/clave.html',GUARDA='soplo-tele',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ';
const EQUIPO=[{n:'Rojos',s:'★',l:'A'},{n:'Azules',s:'●',l:'B'}],JUNTOS={n:'La familia',s:'★',l:'A'};
const memoria=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null};
const leer=(k)=>{try{return JSON.parse(memoria(k))}catch(e){return null}};
const codigoDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
const buenaCara=f=>/^@[1-9]\d?$/.test(f)&&+f.slice(1)<=AFORO;
const busto=(f,c)=>`<span class="busto ${c||''}"><img src="img/corto/g${f.slice(1)}.webp?c=4" alt=""></span>`;
const despierta=async()=>{try{await navigator.wakeLock.request('screen')}catch(e){}};
const plural=(n,a,b)=>n+' '+(n===1?a:b);
const sinRed='<section class="papel solo"><h2>No se puede conectar</h2><p>Abre la web con https, en Chrome o Safari, y revisa internet.</p></section>';
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* sobre cerrado: solo lo abre quien tiene la clave privada del móvil al que va */
const CURVA={name:'ECDH',namedCurve:'P-256'};
const claveDe=(priv,pub,uso)=>crypto.subtle.deriveKey({name:'ECDH',public:pub},priv,{name:'AES-GCM',length:256},false,[uso]);
async function cerrarSobre(pub,o){
 const suya=await crypto.subtle.importKey('raw',de64(pub),CURVA,false,[]),mia=await crypto.subtle.generateKey(CURVA,true,['deriveKey']),iv=crypto.getRandomValues(new Uint8Array(12));
 const c=await crypto.subtle.encrypt({name:'AES-GCM',iv},await claveDe(mia.privateKey,suya,'encrypt'),new TextEncoder().encode(JSON.stringify(o)));
 return{e:b64(await crypto.subtle.exportKey('raw',mia.publicKey)),i:b64(iv),c:b64(c)}}
async function abrirSobre(jwk,s){
 const mia=await crypto.subtle.importKey('jwk',jwk,CURVA,false,['deriveKey']),suya=await crypto.subtle.importKey('raw',de64(s.e),CURVA,false,[]);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(s.i)},await claveDe(mia,suya,'decrypt'),de64(s.c))))}
/* por qué no vale una pista; '' si vale. `pal` son las palabras sin destapar */
function pegaPista(p,pal){
 if(!p)return 'Escribe tu pista.';if(/\s/.test(p))return 'Solo una palabra, sin espacios.';if(!/^[\p{L}\p{M}-]{2,18}$/u.test(p))return 'Solo letras, y 18 como mucho.';
 const raiz=s=>llana(s).replace(/s$/,'').replace(/[aeo]$/,''),x=pal.find(w=>{const a=llana(p),b=llana(w),ra=raiz(p),rb=raiz(w),c=ra.length<rb.length?ra:rb,l=c===ra?b:a;return a===b||ra===rb||c.length>3&&l.startsWith(c)});
 return x?`Se parece a «${x.toUpperCase()}», que está en la mesa. Busca otra.`:''}
/* solo se repinta si cambia algo, y sin perder lo que se está escribiendo */
let pintado='';
function poner(h){
 if(h===pintado)return false;pintado=h;const a=document.activeElement,id=a&&a.tagName==='INPUT'&&a.id,v=id&&a.value,s=id&&[a.selectionStart,a.selectionEnd];
 Filtro.pon($('app'),h);const n=id&&$(id);if(n){n.value=v;n.focus({preventScroll:true});try{n.setSelectionRange(...s)}catch(e){}}return true}

/* ================= TELE ================= */
let G=null,red=null,SOBRES={},cierraPide=0,jefePide=0,corrige=0;
const lista=()=>G.orden.map(i=>G.j[i]),vivo=p=>!!p&&Date.now()-p.visto<14000;
const pocos=()=>G.orden.length<4;
const juntos=()=>G.fase==='juego'?!!G.p.coop:pocos();
const eqDe=(p,c=juntos())=>c?0:p.e;
const miembros=(e,c=juntos())=>lista().filter(p=>eqDe(p,c)===e);
/* quien ya ha visto los colores de esta partida no puede tocar palabras */
const adivinan=e=>miembros(e).filter(p=>!G.p.sabe.includes(p.id));
const quedanDe=(e,P=G.p)=>[...P.cla].filter((c,i)=>c===EQUIPO[e].l&&!P.des[i]).length;
const mandoDe=()=>(lista().find(vivo)||lista()[0]||{}).id||'';
const nueva=()=>({codigo:Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>LETRAS[b%24]).join(''),v:0,fase:'sala',j:{},orden:[],fuera:[],jefes:[null,null],veces:{},p:null,marc:[0,0],usadas:[],sale:Math.random()<.5?0:1,duda:null});
const guardadas=()=>{const l=[];try{for(const k of Object.keys(localStorage))if(k.startsWith(GUARDA+'-')){const x=leer(k);if(x&&x.g&&x.g.codigo&&Date.now()-x.t<6*36e5)l.push(x);else localStorage.removeItem(k)}}catch(e){}return l.sort((a,b)=>b.t-a.t)};
const guardar=()=>memoria(GUARDA+'-'+G.codigo,JSON.stringify({t:Date.now(),g:G}));
let nombresFam=null;
const familia=()=>{if(!nombresFam){const o=leeFamilia();nombresFam={};Object.keys(o).forEach(k=>{if(buenaCara(k)&&typeof o[k]==='string'&&o[k].trim())nombresFam[k]=o[k].trim().slice(0,14)})}return nombresFam};
function apunta(f,n){if(familia()[f]===n||leeFamilia().fijo)return;familia()[f]=n;memoria('calo-familia',JSON.stringify({...(leer('calo-familia')||{}),[f]:n}))}
/* una sola pestaña lleva cada sala */
let candado='';
const toma=(c,roba)=>new Promise(ok=>{if(candado===c||!navigator.locks)return ok(true);
 navigator.locks.request('soplo-tele-'+c,roba?{steal:true}:{ifAvailable:true},l=>{ok(!!l);if(!l)return;candado=c;return new Promise(()=>{})}).catch(()=>{ok(false);if(candado===c)location.reload()})});

async function abrirTele(){
 document.body.className='entele';let c='';try{c=sessionStorage.getItem(GUARDA)||''}catch(e){}
 const l=guardadas(),x=l.find(x=>x.g.codigo===c);
 if(x){let mia=false;for(let i=0;i<8&&!(mia=await toma(c));i++)await new Promise(f=>setTimeout(f,300));
  if(mia)return arrancar(x.g);
  poner(`<section class="papel solo"><h2>Esta partida ya está en otra pestaña</h2><p>Sala <b>${esc(c)}</b>. Solo una puede llevarla.</p><p class="fila"><button class="bt rojo" id="trae">Seguir aquí</button><button class="bt" id="otra">Empezar otra</button></p></section>`);
  $('trae').onclick=async()=>{if(await toma(c,true))arrancar((guardadas().find(y=>y.g.codigo===c)||x).g)};$('otra').onclick=()=>arrancar(nueva());return}
 const o=l.find(x=>x.g.orden.length);
 if(o){poner(`<section class="papel solo"><h2>¿Seguimos la partida?</h2><p>Sala <b>${esc(o.g.codigo)}</b> · ${o.g.orden.map(i=>esc(o.g.j[i].n)).join(', ')}</p><p>Nadie tiene que volver a entrar.</p><p class="fila"><button class="bt rojo" id="trae">Seguir la partida</button><button class="bt" id="otra">Empezar otra</button></p></section>`);
  $('trae').onclick=async()=>{A();if(await toma(o.g.codigo))arrancar(o.g);else toast('Esa partida está abierta en otra pestaña')};
  $('otra').onclick=async()=>{A();if(await toma(o.g.codigo))memoria(GUARDA+'-'+o.g.codigo,null);arrancar(nueva())};return}
 arrancar(nueva())}
async function arrancar(g){
 Sonidos.pagina(()=>G.fase==='sala'?'sala':G.fase==='fin'?'victoria':'espias',true);
 G={...nueva(),...g};await toma(G.codigo);try{sessionStorage.setItem(GUARDA,G.codigo)}catch(e){}
 lista().forEach(p=>p.visto=Date.now());despierta();guardar();
 try{red=await conectar('soplo-'+G.codigo,true,oir,()=>{pintar();emitir()})}catch(e){poner(sinRed);return}
 pintar();let n=0;setInterval(()=>{if(++n%3===0)emitir();if(n%25===0&&lista().some(vivo))red.renovar(20000);pintar()},1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()});
}
/* lo que ven todos los móviles. Los colores sin destapar no salen de aquí hasta que acaba la partida */
function emitir(){
 if(!red||!G)return;G.v=Math.max(G.v+1,Date.now());guardar();const P=G.p,fin=G.fase==='fin';
 const sec={};if(G.fase==='juego')P.jefes.forEach(i=>{const p=i&&G.j[i];if(!p)return;const k=P.k+i+p.pub,s=SOBRES[k];
  if(s===undefined){SOBRES[k]=null;cerrarSobre(p.pub,{k:P.k,cla:P.cla}).then(x=>{SOBRES[k]=x;emitir()}).catch(()=>{delete SOBRES[k]})}else if(s)sec[i]=s});
 red.decir({t:'e',v:G.v,fase:G.fase,fam:familia(),fuera:G.fuera,mando:mandoDe(),jefes:G.jefes,marc:G.marc,juntos:juntos()?1:0,falta:falta(),
  js:lista().map(p=>({id:p.id,f:p.f,n:p.n,e:eqDe(p),on:vivo(p)?1:0})),
  p:P&&G.fase!=='sala'?{k:P.k,s:P.s,pal:P.pal,des:fin?[...P.cla]:P.des,abiertas:P.des.map(x=>x?1:0),coop:P.coop?1:0,turno:P.turno,paso:P.paso,pista:P.pista,toques:P.toques,tocadas:P.tocadas,prop:P.prop,jefes:P.jefes,sabe:P.sabe,quedan:[quedanDe(0),quedanDe(1)],gana:P.gana,por:P.por}:null,sec})}

/* ---- sala ---- */
const corto=()=>{const n=[0,1].map(e=>lista().filter(p=>p.e===e).length);return n[0]===n[1]?Math.random()<.5?0:1:n[0]<n[1]?0:1};
/* jefe: le toca a quien menos veces lo ha sido, sin contar a quien ha pedido que no */
function eligeJefe(e,c,menos){
 let l=miembros(e,c);const de=f=>{const x=l.filter(f);if(x.length)l=x};de(p=>p.id!==menos);de(p=>!p.no);de(vivo);const m=Math.min(...l.map(p=>G.veces[p.id]||0));l=l.filter(p=>(G.veces[p.id]||0)===m);
 return l.length?l[Math.floor(Math.random()*l.length)].id:null}
function repasa(){if(G.fase==='juego')return;const c=pocos();[0,1].forEach(e=>{if(c&&e){G.jefes[1]=null;return}const l=miembros(e,c);if(!l.some(p=>p.id===G.jefes[e]))G.jefes[e]=eligeJefe(e,c)})}
function falta(){const n=G.orden.length;if(n<2)return n?'Falta al menos una persona más':'Hacen falta 2 personas';if(pocos())return '';
 const e=[0,1].find(e=>miembros(e,false).length<2);return e===undefined?'':`A los ${EQUIPO[e].n} les falta gente: 2 como mínimo`}
function barajar(){baraja(G.orden).forEach((id,i)=>G.j[id].e=i%2);G.jefes=[null,null];repasa()}
function empezar(){
 if(G.fase==='juego'||falta())return;repasa();const coop=pocos(),sale=coop?0:G.sale,L=sale?'BA':'AB';
 if(G.usadas.length>PALABRAS.length-120)G.usadas=[];const pal=sacaPalabras(G.usadas);G.usadas.push(...pal);G.sale=1-G.sale;
 const jefes=coop?[G.jefes[0],null]:[...G.jefes];jefes.forEach(i=>{if(i)G.veces[i]=(G.veces[i]||0)+1});SOBRES={};
 G.p={k:azar(6),s:0,pal,cla:baraja(L[0].repeat(9)+L[1].repeat(8)+'N'.repeat(7)+'X').join(''),des:Array(25).fill(null),coop,turno:sale,paso:'pista',pista:null,toques:0,tocadas:0,prop:null,jefes,sabe:jefes.filter(Boolean),log:[],ult:[],gana:null,por:''};
 G.duda=null;G.atras=[];corrige=0;G.fase='juego';fanfare();todo()}
const todo=()=>{if(G.p)G.p.s++;pintar();emitir()};

/* deshacer la última jugada, desde la tele: una copia de la mesa antes de cada pista, toque o pase. Solo mientras se juega: al acabar ya se han visto los colores.
   Los jefes y quien ya sabe los colores son los de ahora */
const recuerda=()=>{G.atras=[...(G.atras||[]),JSON.stringify(G.p)].slice(-6)};
function deshaz(){const x=(G.atras||[]).pop();if(!x||G.fase!=='juego')return;const p=JSON.parse(x),P=G.p;if(p.k!==P.k)return;G.p={...p,s:P.s,jefes:P.jefes,sabe:P.sabe,prop:null,ult:[]};toast('Última jugada deshecha');todo()}
/* quién ganó de verdad: 0 o 1, o -1 si no cuenta. El marcador de partidas se arregla solo */
function ganador(e){const P=G.p;corrige=0;if(G.fase!=='fin'||![0,1,-1].includes(e))return;if(e!==P.gana){if(P.gana>=0)G.marc[P.gana]=Math.max(0,G.marc[P.gana]-1);if(e>=0)G.marc[e]++;P.gana=e;P.por='mano'}todo()}

/* ---- partida ---- */
function darPista(p,n){recuerda();const P=G.p;P.pista={p,n};P.paso='tocar';P.toques=n+1;P.tocadas=0;P.prop=null;P.log.push({e:P.turno,p,n,t:''});ding();todo()}
function acaba(g,por){const P=G.p;P.gana=g;P.por=por;P.prop=null;G.fase='fin';if(g>=0)G.marc[g]++;const antes=G.jefes;const c=pocos();G.jefes=[0,1].map(e=>c&&e?null:eligeJefe(e,c,antes[e]));
 if(g>=0){fanfare();confetti(260)}else buzz()}
function cambiaTurno(){const P=G.p;P.pista=null;P.paso='pista';P.toques=0;P.tocadas=0;P.prop=null;
 if(!P.coop){P.turno=1-P.turno;return}
 /* jugando todos juntos, la tele hace de rival: en cada turno destapa una de las suyas */
 const l=[...P.cla].map((c,i)=>i).filter(i=>P.cla[i]==='B'&&!P.des[i]);if(l.length){const i=l[Math.floor(Math.random()*l.length)];P.des[i]='B';P.ult.push(i)}
 if(!quedanDe(1))acaba(-1,'tiempo')}
function destapar(i){
 recuerda();
 const P=G.p,c=P.cla[i],mia=EQUIPO[P.turno].l;P.des[i]=c;P.ult=[i];P.prop=null;P.tocadas++;P.toques--;const u=P.log[P.log.length-1];if(u)u.t+=c;
 if(c==='X'){buzz();acaba(P.coop?-1:1-P.turno,'carbon')}
 else if(!quedanDe(0))acaba(0,'todas');else if(!quedanDe(1))acaba(P.coop?-1:1,P.coop?'tiempo':'todas');
 else if(c===mia){ding();if(P.toques<=0)cambiaTurno()}else{tone(c==='N'?300:200,.5,'triangle',.25);cambiaTurno()}
 todo()}
function accion(p,m){
 const P=G.p;if(G.fase!=='juego'||m.k!==P.k||m.s!==P.s||eqDe(p)!==P.turno)return;const jefe=P.jefes[P.turno]===p.id;
 if(m.a==='pista'){const t=String(m.p||'').trim(),n=Math.floor(+m.n);if(jefe&&P.paso==='pista'&&n>=1&&n<=9&&!pegaPista(t,P.pal.filter((_,i)=>!P.des[i]))){P.ult=[];darPista(t.toUpperCase(),n)}return}
 if(P.paso!=='tocar'||P.sabe.includes(p.id))return;
 if(m.a==='prop'&&Number.isInteger(m.i)&&P.pal[m.i]&&!P.des[m.i]){P.ult=[];P.prop={i:m.i,id:p.id};tick();todo()}
 if(m.a==='no'&&P.prop){P.prop=null;todo()}
 if(m.a==='si'&&P.prop&&P.prop.i===m.i)destapar(m.i);
 if(m.a==='pasa'&&P.tocadas>0){recuerda();P.ult=[];cambiaTurno();todo()}}
/* si el jefe se ha ido, sigue otra persona de su equipo */
function otroJefe(e,aunque){const P=G.p,l=adivinan(e).filter(vivo);if(G.fase!=='juego'||!aunque&&vivo(G.j[P.jefes[e]])||l.length<2)return;const p=l.find(p=>!p.no)||l[0];P.jefes[e]=p.id;P.sabe.push(p.id);G.jefes[e]=p.id;toast(p.n+' es ahora el jefe');todo()}
function ordena(h,id,e){/* botones de la tele y de quien lleva el mando */
 const P=G.p;
 if(h==='empezar'&&G.fase!=='juego')empezar();
 if(h==='barajar'&&G.fase==='sala'){barajar();tick();todo()}
 if(h==='sala'&&G.fase==='fin'){G.fase='sala';repasa();todo()}
 if(h==='acabar'&&G.fase==='juego'){G.fase='sala';G.p=null;repasa();todo()}
 if(h==='pasar'&&G.fase==='juego'){recuerda();P.ult=[];cambiaTurno();todo()}
 if(h==='jefe')otroJefe(+e);
 if(h==='releva'&&G.fase==='juego')otroJefe(P.turno,1);
 if(h==='deshaz')deshaz();
 if(h==='corrige'&&G.fase==='fin'){corrige=1;pintar()}
 if(h==='gana'){e===''?(corrige=0,pintar()):ganador(+e)}
 if(h==='equipo'&&G.fase==='sala'&&!pocos()&&G.j[id]){G.j[id].e=1-G.j[id].e;repasa();tick();todo()}
 if(h==='echar'&&G.fase!=='juego'&&G.j[id]){quita(id);G.fuera=[...G.fuera.slice(-20),id];todo()}
 if(h==='dudasi'&&G.duda){const d=G.duda;G.duda=null;releva(d.viejo,d);todo()}
 if(h==='dudano'){if(G.duda)G.fuera.push(G.duda.id);G.duda=null;todo()}}
const quita=id=>{delete G.j[id];G.orden=G.orden.filter(x=>x!==id);repasa()};
/* la misma persona con otro móvil: hereda su sitio */
function releva(viejo,m){const p=G.j[viejo];if(!p)return;const c=l=>l&&l.forEach((x,i)=>{if(x===viejo)l[i]=m.id});delete G.j[viejo];G.j[m.id]={...p,id:m.id,pub:m.pub,visto:Date.now()};c(G.orden);c(G.jefes);if(G.p){c(G.p.jefes);c(G.p.sabe)}G.veces[m.id]=G.veces[viejo]||0;toast(p.n+' ha vuelto')}

function oir(m){
 if(typeof m.id!=='string'||m.id.length>40||G.fuera.includes(m.id))return;let p=G.j[m.id];
 if(m.t==='hola'){
  if(p){const off=!vivo(p);p.visto=Date.now();if(off||m.ya){pintar();emitir()}return}
  const n=String(m.n||'').trim().slice(0,14);if(!n||!buenaCara(m.f)||typeof m.pub!=='string'||m.pub.length>120)return;
  const otro=lista().find(x=>x.f===m.f);
  if(otro){if(vivo(otro)||G.duda&&G.duda.id!==m.id)return;
   /* a un jefe a media partida le llegarían los colores: lo confirma quien esté en la tele */
   if(G.fase==='juego'&&G.p.sabe.includes(otro.id)){if(!G.duda){G.duda={id:m.id,pub:m.pub,n:otro.n,viejo:otro.id};todo()}return}
   releva(otro.id,m);todo();return}
  G.j[m.id]={id:m.id,f:m.f,n,e:corto(),pub:m.pub,visto:Date.now()};G.orden.push(m.id);apunta(m.f,n);repasa();ding();if(G.fase!=='sala')toast(n+' se une a la partida');todo();return}
 if(!p)return;p.visto=Date.now();
 if(m.t==='a'){accion(p,m);return}
 if(m.t==='adios'&&G.fase!=='juego'){quita(p.id);todo();return}
 if(m.t==='equipo'&&G.fase==='sala'&&(m.e===0||m.e===1)&&p.e!==m.e){p.e=m.e;repasa();todo();return}
 if(m.t==='jefe'&&G.fase!=='juego'){const e=eqDe(p),c=pocos();if(m.q){p.no=0;G.jefes[e]=p.id}else{p.no=1;if(G.jefes[e]===p.id)G.jefes[e]=eligeJefe(e,c,p.id)}todo();return}
 if(m.t==='mando'&&m.id===mandoDe()&&m.fase===G.fase&&['empezar','barajar','sala','pasar','jefe'].includes(m.h)&&(m.h!=='pasar'&&m.h!=='jefe'||m.s===G.p.s))ordena(m.h,'',m.e)}

/* ---- pantallas de la tele ---- */
const enlace=()=>(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?SITIO:location.href.split('#')[0])+'#'+G.codigo;
const COMO=[['Los jefes miran su móvil','Solo ellos ven de qué color es cada palabra.'],['Una palabra y un número','«NIEVE, 3»: tres palabras de su color tienen que ver con la nieve.'],['El equipo toca en el móvil','Si acierta, sigue. Si falla, pasa el turno.'],['¡Ojo con el carbón!','Quien lo toca pierde en el acto.']];
const silla=(p,c)=>`<div class="silla ${vivo(p)?'':'aus'}"><button data-h="equipo" data-id="${p.id}" ${c?'disabled':''} aria-label="${esc(p.n)}: cambiar de equipo">${busto(p.f)}<b>${esc(p.n)}</b>${G.jefes.includes(p.id)?'<i class="cor">Jefe</i>':''}</button><button class="x" data-h="echar" data-id="${p.id}" aria-label="Quitar a ${esc(p.n)}">×</button></div>`;
function vistaSala(){
 const c=pocos(),f=falta(),u=enlace().split('#')[0].replace(/^https?:\/\//,'');
 return `<section class="papel sala"><div class="izq"><h1>El soplo</h1><div class="qr" id="qr"></div><p class="cod" aria-label="Código ${G.codigo}">${[...G.codigo].map(l=>`<b>${l}</b>`).join('')}</p><p class="nota">${esc(u)}</p></div>
 <div class="der"><ol class="como">${COMO.map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>
 <div class="bandos ${c?'uno':''}">${(c?[0]:[0,1]).map(e=>`<div class="bando ${c?'':'e'+e}"><h2>${c?(G.orden.length?'Jugáis todos juntos':'Escanead y tocad quién sois'):EQUIPO[e].s+' '+EQUIPO[e].n}</h2><div class="sillas n${Math.ceil(miembros(e,c).length/4)}">${miembros(e,c).map(p=>silla(p,c)).join('')}</div></div>`).join('')}</div>
 <div class="pie"><button class="bt rojo gran" data-h="empezar" ${f?'disabled':''}>¡Empezar!</button>${c?'':'<button class="bt" data-h="barajar">Barajar equipos</button>'}<span class="nota">${f||(c?'Con 4 o más se juega por equipos.':'Tocad a alguien para cambiarlo de equipo.')}</span></div></div></section>`}
function carta(P,i,fin){const d=P.des[i],c=d||(fin?P.cla[i]:''),l=P.pal[i].length,pr=P.prop&&P.prop.i===i;
 return `<div class="carta ${c?'c'+c:''} ${d?'abierta':''} ${fin&&!d?'velo':''} ${P.ult.includes(i)?'nueva':''} ${pr?'prop':''}" style="--l:${Math.max(6,l)}"><i>${i+1}</i><b>${esc(P.pal[i])}</b>${d?`<em>${{A:'★',B:'●',N:'',X:''}[c]}</em>`:''}${pr?`<u>${esc((G.j[P.prop.id]||{}).n||'')} propone</u>`:''}</div>`}
function lado(e){const P=G.p,jefe=G.j[P.jefes[e]],t=G.fase==='juego'&&P.turno===e,q=quedanDe(e);
 if(P.coop&&e)return `<div class="lado e1"><div><b>● La tele</b><span>Si llega a cero, perdéis</span></div><strong>${q}</strong></div>`;
 return `<div class="lado e${e} ${t?'toca':''}"><div><b>${P.coop?'★ Vosotros':EQUIPO[e].s+' '+EQUIPO[e].n}</b><span class="caras">${jefe?busto(jefe.f,vivo(jefe)?'jefe':'jefe aus'):''}${miembros(e,P.coop).filter(p=>p!==jefe).map(p=>busto(p.f,vivo(p)?'':'aus')).join('')}</span></div><strong>${q}</strong></div>`}
function vistaJuego(){
 const P=G.p,fin=G.fase==='fin',jefe=G.j[P.jefes[P.turno]]||{n:'El jefe'},eq=P.coop?JUNTOS:EQUIPO[P.turno];let c='';
 if(fin)c=`<div class="centro ${P.gana>=0?'e'+P.gana:''}"><p>${{carbon:'¡Han tocado el carbón!',todas:'¡Todas encontradas!',tiempo:'La tele ha destapado todas las suyas',mano:'Resultado corregido'}[P.por]}</p><h2>${P.gana<0?P.por==='mano'&&!P.coop?'Esta partida no cuenta':'Esta vez no ha podido ser':P.coop?'¡Habéis ganado!':'¡Ganan los '+EQUIPO[P.gana].n+'!'}</h2></div>`;
 else if(P.paso==='pista')c=`<div class="centro e${P.turno}"><p>${P.coop?'Pista':'Turno de los '+eq.n}</p><h2 class="piensa">${esc(jefe.n)} piensa una pista…</h2></div>`;
 else c=`<div class="centro e${P.turno}"><p>${P.coop?'La pista':'Pista de los '+eq.n} · ${P.toques===1?'queda 1 toque':'quedan '+P.toques+' toques'}</p><h2 class="pista" style="--l:${Math.max(8,P.pista.p.length+3)}">${esc(P.pista.p)} <b>${P.pista.n}</b></h2></div>`;
 const sin=[0,1].find(e=>P.jefes[e]&&!vivo(G.j[P.jefes[e]])&&!fin),hay=sin!==undefined&&adivinan(sin).filter(vivo).length>1;
 const cambiaJ=P.paso==='pista'&&adivinan(P.turno).filter(vivo).length>1;
 const pie=fin&&corrige?`<b>¿Quién ha ganado?</b>${P.coop?'<button class="bt" data-h="gana" data-e="0">Vosotros</button><button class="bt" data-h="gana" data-e="-1">La tele</button>':[0,1].map(e=>`<button class="bt" data-h="gana" data-e="${e}">${EQUIPO[e].s} Los ${EQUIPO[e].n}</button>`).join('')+'<button class="bt" data-h="gana" data-e="-1">Nadie: no cuenta</button>'}<span class="hueco"></span><button class="bt peq" data-h="gana" data-e="">Dejarlo como está</button>`
  :fin?`<button class="bt rojo gran" data-h="empezar" ${falta()?'disabled':''}>Revancha</button><button class="bt" data-h="sala">Cambiar equipos</button><button class="bt peq" data-h="corrige">Corregir quién gana</button><span class="nota">${pocos()?'Próximo jefe: ':'Próximos jefes: '}${G.jefes.map(i=>G.j[i]).filter(Boolean).map(p=>esc(p.n)).join(' y ')}${P.coop?'':` · Partidas: ★ ${G.marc[0]} – ${G.marc[1]} ●`}</span>`
  :G.duda?`<b>¿${esc(G.duda.n)} ha cambiado de móvil?</b><button class="bt rojo" data-h="dudasi">Sí</button><button class="bt" data-h="dudano">No</button>`
  :`<span class="nota">Sala <b>${G.codigo}</b></span>${sin!==undefined?`<span class="nota">${esc((G.j[P.jefes[sin]]||{}).n||'El jefe')} no está conectado.</span>${hay?`<button class="bt" data-h="jefe" data-e="${sin}">Que siga otro jefe</button>`:''}`:P.log.length?`<span class="nota hist">${P.log.slice(-5).map(x=>`<span class="e${x.e}">${esc(x.p)} ${x.n}</span>`).join('')}</span>`:''}<span class="hueco"></span>${(G.atras||[]).length?'<button class="bt peq" data-h="deshaz">Deshacer jugada</button>':''}${cambiaJ&&!hay?`<button class="bt peq" data-h="releva">${jefePide?'¿Seguro? Verá los colores':'Otro jefe'}</button>`:''}<button class="bt peq" data-h="pasar">Pasar turno</button><button class="bt peq" data-h="acabar">${cierraPide?'¿Seguro? Toca otra vez':'Acabar partida'}</button>`;
 return `<section class="mesa ${fin?'fin':''}"><header>${lado(0)}${c}${lado(1)}</header><div class="tablero">${P.pal.map((_,i)=>carta(P,i,fin)).join('')}</div><footer>${pie}</footer></section>`}
function pintar(){
 if(!G||!red)return;const sala=G.fase==='sala';if(poner(sala?vistaSala():vistaJuego())&&sala){const q=$('qr');new QRCode(q,{text:enlace(),width:400,height:400,colorDark:'#1b120c',colorLight:'#ffffff'});q.removeAttribute('title')}
 const a=$('aviso');a.hidden=red.vivo();a.textContent='Conectando…'}
function pulsaTele(e){const b=e.target.closest('[data-h]');if(!b||!G)return;A();const {h,id}=b.dataset;
 if(h==='acabar'&&!cierraPide){cierraPide=setTimeout(()=>{cierraPide=0;pintar()},4000);pintar();return}
 if(h==='releva'&&!jefePide){jefePide=setTimeout(()=>{jefePide=0;pintar()},4000);pintar();return}
 clearTimeout(cierraPide);clearTimeout(jefePide);cierraPide=jefePide=0;ordena(h,id,b.dataset.e)}

/* ================= MÓVIL ================= */
let M=null,E=null;
const yo=()=>E&&E.js.find(p=>p.id===M.id),vibra=p=>{try{if(!navigator.userActivation||navigator.userActivation.hasBeenActive)navigator.vibrate(p)}catch(e){}};
const guardaM=()=>memoria('soplo-yo-'+M.codigo,JSON.stringify({id:M.id,priv:M.priv,pub:M.pub,f:M.f,n:M.n,dentro:M.dentro,bor:M.bor,bn:M.bn,bk:M.bk}));
async function identidad(){const k=await crypto.subtle.generateKey(CURVA,true,['deriveKey']);M.id=azar(8);M.priv=await crypto.subtle.exportKey('jwk',k.privateKey);M.pub=b64(await crypto.subtle.exportKey('raw',k.publicKey));M.dentro=false;guardaM()}
async function abrirMovil(codigo){
 document.body.className='enmovil';const g=leer('soplo-yo-'+codigo)||{};try{Object.keys(localStorage).filter(k=>k.startsWith('soplo-yo-')&&k!=='soplo-yo-'+codigo).forEach(k=>localStorage.removeItem(k))}catch(e){}
 M={f:'',n:'',bor:'',bn:0,bk:'',dentro:false,...g,codigo,cla:null,clak:'',v:0,oido:0,ini:Date.now(),renueva:0,cada:12000,red:false,pend:null,pide:'',tapa:false,pasa:0,paso:''};
 pintaM();if(M.dentro)despierta();
 try{if(!M.id||!M.priv)await identidad();M.r=await conectar('soplo-'+codigo,false,oirM,v=>{M.red=v;if(v)hola(1);avisoM()})}catch(e){poner(sinRed);return}
 setInterval(()=>{hola();reenvia();const t=Date.now();if(t-(M.oido||M.ini)>9000&&t-M.renueva>M.cada){M.renueva=t;M.cada=Math.min(30000,M.cada*1.5);M.r.renovar(8000)}avisoM()},2500);
 /* un servidor puede tener el enlace abierto y no entregar nada: si lleva 20 s mudo y el otro funciona, se rehace */
 setInterval(()=>{if(M.dentro&&Date.now()-M.oido<9000)M.r.renovar(20000)},25000);
 const vuelve=()=>{if(document.hidden)return;M.r.renovar(6000);hola(1);reenvia();despierta();avisoM()};
 document.addEventListener('visibilitychange',vuelve);addEventListener('pageshow',e=>{if(e.persisted)vuelve()});addEventListener('online',vuelve);addEventListener('offline',avisoM)}
const hola=ya=>{if(M.r&&M.dentro)M.r.decir({t:'hola',id:M.id,f:M.f,n:M.n,pub:M.pub,ya:ya||!E?1:0})};
const di=o=>{if(!M.r||!M.r.vivo()){toast('Sin conexión. Espera un momento.');return false}M.r.decir({...o,id:M.id});return true};
/* las jugadas se repiten hasta que la tele cuenta otro paso; ella descarta las repetidas */
function juega(o){const P=E.p;M.pend={o:{t:'a',k:P.k,s:P.s,...o},t:0,n:0};vibra(30);reenvia();pintaM()}
function reenvia(){const p=M.pend;if(!p||!M.r||!M.r.vivo()||Date.now()-p.t<1400)return;if(++p.n>12){M.pend=null;pintaM();return}p.t=Date.now();M.r.decir({...p.o,id:M.id})}
function avisoM(){
 const t=Date.now(),a=$('aviso');let x='';if(!navigator.onLine)x='Sin conexión a internet';else if(!M.red)x=t-M.ini<2500?'':M.oido?'Reconectando…':'Conectando…';else if(t-(M.oido||M.ini)>10000)x=M.oido?'La tele no responde. ¿Sigue encendida?':'No encontramos esa sala. ¿Está abierta en la tele?';
 a.hidden=!x;if(a.textContent!==x)a.textContent=x}
async function oirM(m){
 if(m.t!=='e'||m.v<=M.v)return;M.v=m.v;M.oido=Date.now();M.cada=12000;E=m;const P=m.p;
 if(m.fuera.includes(M.id)){const d=M.dentro;M.f='';await identidad();if(d)toast('Te han sacado de la sala. Puedes volver a entrar.');pintaM();return}
 if(M.pend&&(!P||P.k!==M.pend.o.k||P.s!==M.pend.o.s)){M.pend=null}
 if(M.dentro&&!yo()){const x=m.js.find(p=>p.f===M.f);if(x&&x.on){M.dentro=false;M.f='';guardaM();toast('Ese personaje ya lo lleva otra persona')}else hola(1)}
 /* los colores, solo para el jefe */
 const s=m.sec[M.id],k=s?s.c:'';if(!P||m.fase!=='juego'||!P.jefes.includes(M.id)){M.cla=null;M.clak=''}
 else if(s&&M.clak!==k){M.clak=k;try{const o=await abrirSobre(M.priv,s);if(E.p&&o.k===E.p.k)M.cla=o.cla}catch(e){M.clak=''}if(E!==m){pintaM();return}}
 if(P&&M.bk!==P.k){M.bk=P.k;M.bor='';M.bn=0;guardaM()}
 const paso=P?P.k+P.turno+P.paso+m.fase:m.fase;if(M.paso!==paso){const y=yo();M.pasa=0;if(M.paso&&P&&y&&m.fase==='juego'&&y.e===P.turno&&(P.paso==='pista')===P.jefes.includes(y.id))vibra([80,60,80]);if(M.paso&&m.fase==='fin'&&y&&gano(P,y)){vibra([60,40,60,40,200]);confetti(120)}M.paso=paso}
 pintaM();avisoM()}

const chapa=p=>`<header class="yo ${E.juntos?'e0':'e'+p.e}">${busto(p.f)}<b>${esc(p.n)}</b><span>${E.juntos?'':EQUIPO[p.e].s+' '+EQUIPO[p.e].n}</span></header>`;
function vistaEntra(){
 if(!E)return `<section class="papel solo"><h1>El soplo</h1><p class="grande">Buscando la tele…</p><p class="cod">${[...M.codigo].map(l=>`<b>${l}</b>`).join('')}</p></section>`;
 if(M.dentro)return '<section class="papel solo"><h1>El soplo</h1><p class="grande">Entrando…</p><p>Si llevabas un jefe con otro móvil, tienen que decir que sí en la tele.</p></section>';
 if(M.pide){return `<section class="papel solo"><h2>¿Cómo te llamas?</h2>${busto(M.pide,'grandon')}<form id="fnom"><input id="nom" maxlength="14" autocomplete="off" enterkeyhint="go" aria-label="Tu nombre" value="${esc(memoria('calo-nombre')||'')}"><button class="bt rojo gran">Entrar</button></form><button class="bt" data-m="atras">Elegir otro personaje</button></section>`}
 return `<section class="papel solo"><h2>¿Quién eres?</h2>${Filtro.caja('quien')}<div class="gente">${Array.from({length:AFORO},(_,i)=>{const f='@'+(i+1),x=E.js.find(p=>p.f===f),n=x?x.n:E.fam[f]||'';return `<button data-m="soy" data-f="${f}" ${x&&x.on?'disabled':''}>${busto(f)}<b>${esc(n||'Libre')}</b></button>`}).join('')}</div></section>`}
const mandoM=()=>{if(E.mando!==M.id)return '';const b=(h,t,c,d='')=>`<button class="bt ${c||''}" data-m="mando" data-o="${h}" ${d}>${t}</button>`;
 if(E.fase==='sala')return `<div class="mando">${b('empezar','¡Empezar!','rojo gran',E.falta?'disabled':'')}${E.juntos?'':b('barajar','Barajar equipos')}<p class="nota">${E.falta||'Pulsa cuando estéis todos.'}</p></div>`;
 if(E.fase==='fin')return `<div class="mando">${b('empezar','Revancha','rojo gran',E.falta?'disabled':'')}${b('sala','Cambiar equipos')}</div>`;
 const P=E.p,e=[0,1].find(e=>P.jefes[e]&&!(E.js.find(p=>p.id===P.jefes[e])||{}).on),l=e===undefined?[]:E.js.filter(p=>p.e===e&&p.on&&!P.sabe.includes(p.id));
 const vivos=E.js.filter(p=>p.e===P.turno&&p.on),jt=P.jefes[P.turno],atasco=P.paso==='pista'?!vivos.some(p=>p.id===jt):!vivos.some(p=>!P.sabe.includes(p.id));
 return l.length>1||atasco?`<div class="mando"><p class="nota">Falta gente por conectarse.</p>${l.length>1?b('jefe','Que siga otro jefe','','data-e="'+e+'"'):''}${atasco?b('pasar','Pasar turno'):''}</div>`:''};
const botonJefe=p=>E.jefes.includes(p.id)?`<p class="grande">${E.fase==='fin'?'En la próxima, el jefe eres tú':'Vas a ser el jefe'}</p><button class="bt" data-m="jefe" data-q="0">Mejor que sea otro</button>`:`<button class="bt" data-m="jefe" data-q="1">Quiero ser el jefe</button>`;
function vistaSalaM(p){return `${chapa(p)}<section class="papel solo"><h2>¡Ya estás dentro!</h2>${E.juntos?'<p>Con 2 o 3 jugáis todos juntos contra la tele.</p>':`<div class="fila">${[0,1].map(e=>`<button class="bt eq e${e} ${p.e===e?'sel':''}" data-m="equipo" data-e="${e}" aria-pressed="${p.e===e}">${EQUIPO[e].s} ${EQUIPO[e].n}</button>`).join('')}</div>`}${botonJefe(p)}${mandoM()}<button class="bt peq" data-m="salir">No soy ${esc(p.n)}</button></section>`}
/* rejilla de tres columnas con los mismos números que la tele */
function rejilla(cla,toca){const P=E.p;return `<div class="rej ${toca?'viva':''}">${P.pal.map((w,i)=>{const d=P.des[i],ab=P.abiertas[i],c=d||(cla?cla[i]:''),l=Math.max(6,w.length);return `<button class="${c?'c'+c:''} ${ab?'abierta':''} ${P.prop&&P.prop.i===i?'prop':''}" style="--l:${l}" ${toca&&!d?`data-m="prop" data-i="${i}"`:'disabled'}><i>${i+1}</i>${esc(w)}${c==='A'?'<em>★</em>':c==='B'?'<em>●</em>':''}</button>`}).join('')}</div>`}
const pistaM=()=>`<p class="lapista"><b>${esc(E.p.pista.p)}</b><strong>${E.p.pista.n}</strong></p>`;
function vistaJefe(p){
 const P=E.p,mio=P.turno===p.e,max=Math.max(1,P.quedan[p.e]);let h;if(M.bn>max)M.bn=max;
 if(!M.cla)return `${chapa(p)}<p class="linea">Preparando tus colores…</p>`;
 if(mio&&P.paso==='pista')h=`<form id="fpista"><input id="pis" maxlength="18" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="Tu pista: una palabra" aria-label="Tu pista"><div class="nums" role="group" aria-label="¿Para cuántas palabras?">${Array.from({length:max},(_,i)=>`<button type="button" class="${M.bn===i+1?'sel':''}" data-m="num" data-n="${i+1}" aria-pressed="${M.bn===i+1}">${i+1}</button>`).join('')}</div><button class="bt rojo gran" ${M.pend?'disabled':''}>${M.pend?'Enviando…':'Dar la pista'}</button></form>`;
 else h=`${mio||P.paso==='tocar'?pistaM():''}<p class="linea">${mio?'Tu equipo está pensando. ¡Ni una mueca!':P.paso==='pista'?'Piensa el otro jefe. Prepárate.':'Juega el otro equipo.'}</p>`;
 return `${chapa(p)}${h}${M.tapa?'<p class="linea">Colores tapados</p>':rejilla(M.cla)}<div class="fila abajo"><button class="bt peq" data-m="tapa">${M.tapa?'Ver los colores':'Tapar los colores'}</button><span class="nota">Negro: el carbón. ¡Que nadie lo vea!</span></div>${mandoM()}`}
function vistaEquipo(p){
 const P=E.p,mio=P.turno===p.e,vio=P.sabe.includes(p.id),toca=mio&&P.paso==='tocar'&&!vio&&!M.pend;let h='',j=E.js.find(x=>x.id===P.jefes[P.turno])||{n:'El jefe'};
 if(P.paso==='pista')h=`<p class="linea">${mio?`<b>${esc(j.n)}</b> está pensando la pista…`:`Turno de los ${EQUIPO[P.turno].n}. Escuchad bien.`}</p>`;
 else{h=pistaM();if(!mio)h+=`<p class="linea">Juegan los ${EQUIPO[P.turno].n}</p>`;else if(vio)h+='<p class="linea">Ya has visto los colores: ahora te toca callar.</p>';
  else if(P.prop){const q=E.js.find(x=>x.id===P.prop.id);h+=`<p class="linea">¿Estáis de acuerdo?</p><div class="confirma"><p>${P.prop.id===M.id?'Propones':esc(q?q.n:'Alguien')+' propone'}</p><b>${esc(P.pal[P.prop.i])}</b><div class="fila"><button class="bt rojo gran" data-m="si" ${M.pend?'disabled':''}>Sí, esa</button><button class="bt gran" data-m="no" ${M.pend?'disabled':''}>No</button></div></div>`}
  else h+=`<p class="linea">${M.pend?'Enviando…':`Toca una palabra · ${P.toques===1?'queda 1 toque':'quedan '+P.toques+' toques'}`}</p>`}
 return `${chapa(p)}${h}${rejilla(null,toca)}${toca&&P.tocadas>0&&!P.prop?`<button class="bt pasar" data-m="pasa">${M.pasa?'¿Seguro? Toca otra vez':'Nos plantamos'}</button>`:''}${mandoM()}`}
const gano=(P,p)=>P.coop?P.gana===0:P.gana===p.e;
function vistaFinM(p){const P=E.p,g=gano(P,p);return `${chapa(p)}<section class="papel solo"><h1>${g?'¡Habéis ganado!':P.coop?'Esta vez no':P.gana<0?'Esta partida no cuenta':'Ganan los '+EQUIPO[P.gana].n}</h1><p>${{carbon:P.coop?'Era el carbón.':g?'El otro equipo ha tocado el carbón.':'Era el carbón.',todas:'Han salido todas las palabras.',tiempo:'La tele ha destapado todas las suyas.',mano:'Lo han corregido en la tele.'}[P.por]}</p>${botonJefe(p)}${mandoM()||'<p class="nota">Mirad la tele: allí está la revancha.</p>'}</section>`}
function pintaM(){
 if(!M)return;const p=yo();document.body.dataset.fase=p?E.fase:'';
 poner(!p?vistaEntra():E.fase==='sala'?vistaSalaM(p):E.fase==='fin'?vistaFinM(p):E.p.jefes.includes(p.id)?vistaJefe(p):vistaEquipo(p));
 /* el campo no se rehace mientras se escribe: en un móvil se cerraría el teclado */
 const i=$('pis');if(i&&i.value!==M.bor)i.value=M.bor}
function entra(f,n){M.f=f;M.n=n;M.pide='';M.dentro=true;memoria('calo-nombre',n);guardaM();despierta();hola(1);pintaM()}
function pulsaM(e){
 const b=e.target.closest('[data-m]');if(!b)return;A();const m=b.dataset.m,d=b.dataset;
 if(m==='soy'){const x=E.js.find(p=>p.f===d.f),n=x?x.n:E.fam[d.f];if(n)entra(d.f,n);else{M.pide=d.f;pintaM();$('nom').focus()}}
 if(m==='atras'){M.pide='';pintaM()}
 if(m==='equipo')di({t:'equipo',e:+d.e});
 if(m==='jefe')di({t:'jefe',q:+d.q});
 if(m==='mando')di({t:'mando',h:d.o,e:+d.e||0,fase:E.fase,s:E.p?E.p.s:0});
 if(m==='salir'&&di({t:'adios'})){M.dentro=false;M.f='';E.js=E.js.filter(p=>p.id!==M.id);guardaM();pintaM()}
 if(m==='tapa'){M.tapa=!M.tapa;pintaM()}
 if(m==='num'){M.bn=+d.n;guardaM();pintaM()}
 if(M.pend)return;
 if(m==='prop')juega({a:'prop',i:+d.i});
 if(m==='si'&&E.p.prop)juega({a:'si',i:E.p.prop.i});
 if(m==='no')juega({a:'no'});
 if(m==='pasa'){if(!M.pasa){M.pasa=1;pintaM();setTimeout(()=>{M.pasa=0;pintaM()},3500)}else juega({a:'pasa'})}}
function enviaM(e){
 e.preventDefault();
 if(e.target.id==='fnom'){const n=$('nom').value.trim();if(n)entra(M.pide,n);else $('nom').focus()}
 if(e.target.id==='fpista'){const p=$('pis').value.trim(),x=pegaPista(p,E.p.pal.filter((_,i)=>!E.p.des[i]))||(M.bn?'':'¿Para cuántas palabras? Toca un número.');if(x){toast(x);return}if(M.pend)return;$('pis').blur();const n=M.bn;M.bor='';M.bn=0;guardaM();juega({a:'pista',p,n})}}

/* ================= ENTRADA ================= */
function portada(){
 document.body.className='';poner(`<section class="papel solo portada"><h1>El soplo</h1><p class="grande">Dos equipos, 25 palabras y una sola pista.</p><button class="bt rojo gran" id="crea">Abrir en la tele</button><form id="une"><label for="cod">¿Ya está en la tele? Escribe las 4 letras</label><div class="fila"><input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="ABCD"><button class="bt gran">Entrar</button></div></form><p><a href="./">Volver a El cuñado sabelotodo</a></p></section>`);
 $('crea').onclick=()=>{A();try{const r=document.documentElement.requestFullscreen;if(r)r.call(document.documentElement).catch(()=>{})}catch(e){}history.replaceState(null,'','#tele');abrirTele()};
 $('cod').oninput=e=>{const c=codigoDe(e.target.value);if(c!==e.target.value)e.target.value=c};
 $('une').onsubmit=e=>{e.preventDefault();const c=codigoDe($('cod').value);if(c.length<4){toast('Son 4 letras');return}location.hash=c}}
$('app').addEventListener('click',e=>{if(M)pulsaM(e);else if(G)pulsaTele(e)});
$('app').addEventListener('submit',e=>{if(M)enviaM(e)});
$('app').addEventListener('input',e=>{if(M&&e.target.id==='pis'){M.bor=e.target.value;guardaM()}});
addEventListener('hashchange',()=>{if(location.hash!=='#tele'||!G)location.reload()});
{const h=location.hash.slice(1);if(h==='tele')abrirTele();else if(/^[A-Za-z]{4}$/.test(h))abrirMovil(codigoDe(h));else portada()}
