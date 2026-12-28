/* ================= EL IMPOSTOR (id «bicho», el de antes, para no romper ajustes guardados) =================
   Fases: 'jugar' con G.d.sub = mira → pistas → debate, 'votar' y, si le pillan, 'jugar' con sub = ultima.
   G.k cambia en cada paso; G.d.s es la clave de la ronda. Lo secreto vive en G.imp, solo en la tele.
   Todos los móviles oyen los mismos mensajes, así que la palabra no va en G.d: cada móvil la pide con una
   llave propia de un solo uso (ECDH) y la tele se la manda cifrada para él. */
const Impostor=(()=>{
 const B64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),CURVA={name:'ECDH',namedCurve:'P-256'};
 /* parejas parecidas: una es la palabra y la otra, la del impostor en la variante de la palabra parecida */
 const BANCO=`Animales:perro/lobo|gato/tigre|caballo/burro|gallina/pato|rana/sapo|delfín/ballena|abeja/mosca|oveja/cabra|cocodrilo/lagarto|conejo/ratón|águila/búho|pulpo/calamar|mariposa/libélula|tortuga/caracol
Comida y bebida:pizza/empanada|paella/fideuá|tortilla/revuelto|sopa/puré|queso/yogur|naranja/mandarina|sandía/melón|chocolate/caramelo|helado/granizado|pan/bizcocho|jamón/chorizo|gamba/langostino|tomate/pimiento|huevo frito/croqueta|café/té|macarrones/lentejas
Navidad:turrón/mazapán|polvorón/mantecado|Papá Noel/rey mago|belén/árbol de Navidad|reno/camello|villancico/zambomba|roscón/panettone|regalo/calcetín|uvas/campanadas|cabalgata/desfile|muñeco de nieve/bola de nieve|espumillón/guirnalda
La casa:sofá/cama|mesa/silla|nevera/congelador|lavadora/lavavajillas|ducha/bañera|puerta/ventana|escoba/fregona|cuchara/tenedor|almohada/manta|lámpara/vela|espejo/cuadro|horno/microondas|llave/candado|sartén/olla
Transporte:coche/furgoneta|tren/metro|avión/helicóptero|barco/submarino|bicicleta/patinete|autobús/taxi|moto/quad|globo/cometa|ambulancia/camión de bomberos|cohete/platillo volante|grúa/tractor
Lugares:playa/piscina|montaña/volcán|colegio/biblioteca|hospital/farmacia|cine/teatro|supermercado/mercadillo|aeropuerto/estación de tren|castillo/palacio|zoo/granja|desierto/isla|parque/bosque|restaurante/bar|museo/iglesia|hotel/camping
Oficios:médico/veterinario|bombero/policía|cocinero/panadero|profesor/entrenador|peluquero/sastre|fontanero/electricista|piloto/astronauta|cantante/actor|pescador/marinero|cartero/repartidor|payaso/mago|jardinero/agricultor
Ropa y complementos:zapato/zapatilla|bufanda/corbata|guantes/calcetines|gorro/sombrero|abrigo/chaleco|pijama/bata|gafas/lentillas|reloj/pulsera|bolso/mochila|bañador/pantalón corto|cinturón/tirantes|paraguas/chubasquero
Juegos y deportes:fútbol/baloncesto|tenis/ping-pong|parchís/oca|ajedrez/damas|escondite/pillapilla|natación/buceo|esquí/patinaje|bingo/lotería|dominó/cartas|boxeo/kárate|puzle/sopa de letras|ciclismo/atletismo
Personajes:pirata/vikingo|bruja/hada|vampiro/hombre lobo|princesa/reina|dragón/dinosaurio|fantasma/momia|robot/extraterrestre|sirena/unicornio|superhéroe/espía|Caperucita/Blancanieves|vaquero/caballero|ogro/duende
Cosas de clase y trabajo:lápiz/bolígrafo|libro/revista|tijeras/cúter|ordenador/tableta|goma/sacapuntas|regla/compás|calculadora/teléfono|pizarra/cuaderno|carpeta/archivador|grapadora/pegamento
El cielo y el tiempo:sol/luna|lluvia/nieve|rayo/trueno|nube/niebla|viento/huracán|arcoíris/aurora boreal|estrella/planeta|verano/primavera`.split('\n').flatMap(l=>{const [cat,x]=l.split(':');return x.split('|').map(p=>({cat,a:p.split('/')}))});
 const VISTAS='calo-impostor';
 function saca(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTAS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  let l=BANCO.filter(x=>!v.includes(x.a[0]));if(!l.length){v=v.slice(-20);l=BANCO.filter(x=>!v.includes(x.a[0]))}
  const cats=[...new Set(l.map(x=>x.cat))],c=cats[Math.floor(Math.random()*cats.length)];l=l.filter(x=>x.cat===c);const x=l[Math.floor(Math.random()*l.length)],i=Math.random()<.5?0:1;
  try{localStorage.setItem(VISTAS,JSON.stringify([...v,x.a[0]]))}catch(e){}return{cat:x.cat,pal:x.a[i],pal2:x.a[1-i]}}
 /* ¿es la misma palabra? Sin tildes, artículos ni mayúsculas, en singular o plural, y con una errata si es larga */
 const llana=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(el|la|los|las|un|una|unos|unas) (?=.)/,'');
 const formas=w=>new Set([w,w.replace(/s$/,''),w.replace(/es$/,''),w.replace(/ces$/,'z')]);
 function errata(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)}
 const clavada=(a,b)=>{const x=llana(a).split(' '),y=llana(b).split(' ');return x.join('')===y.join('')||x.length===y.length&&x.every((w,i)=>{const f=formas(y[i]);return [...formas(w)].some(z=>f.has(z))})};
 const igual=(v,pal,otra)=>!!llana(v)&&(clavada(v,pal)||!(otra&&clavada(v,otra))&&llana(pal).length>5&&errata(llana(v),llana(pal)));
 /* V:{votante:votado} · con dos impostores, los pillados son los que quedan entre los dos más votados, sin empates que lo dejen en duda */
 function pillados(V,malos){const c={};Object.values(V).forEach(v=>c[v]=(c[v]||0)+1);return malos.filter(b=>c[b]&&Object.values(c).filter(n=>n>=c[b]).length<=malos.length)}
 function puntos(V,malos,sabe){
  const p={},caz=pillados(V,malos);if(!Object.keys(V).length)return p;
  Object.keys(V).forEach(i=>{const b=V[i];if(malos.includes(b)&&!malos.includes(i))p[i]=!caz.includes(b)?1:sabe.includes(b)?2:4});
  malos.forEach(b=>{if(!caz.includes(b))p[b]=4;else if(sabe.includes(b))p[b]=3});return p}

 /* ================= TELE ================= */
 const seg=(s,f=1)=>{G.tot=Math.round(s*f*RITMO[G.cfg.ritmo].x);G.hasta=Date.now()+G.tot*1000};
 const en=s=>!!G.imp&&G.juego==='bicho'&&G.fase==='jugar'&&G.d.sub===s;
 const nom=id=>nomRep(id)||'Se ha ido',une=l=>l.join(', ').replace(/, ([^,]*)$/,' y $1');
 const cuantos=n=>{const c=G.cfg.imp||0;return n>4&&(c===2||!c&&n>7)?2:1};
 function mezcla(l){l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
 function plantea(js){
  const x=saca(),ids=js.map(p=>p.id),malos=[turnoDe('bicho',js)];
  if(cuantos(ids.length)>1)malos.push(Reglas.turno(ids.filter(i=>i!==malos[0]),G.rep.bicho));
  G.imp={s:azar(4),pal:x.pal,pal2:x.pal2,malos,votos:null,t:Date.now()};
  /* la salida es al azar entre todos: el impostor empieza tantas veces como cualquiera */
  return{sub:'mira',s:G.imp.s,cat:x.cat,par:G.ronda%2?0:1,ni:malos.length,orden:mezcla(ids),t:0}}
 function paso(sub,s,f='jugar'){G.k=azar(4);G.resp={};G.d.sub=sub;G.imp.t=Date.now();seg(s);fase(f)}
 const turnoDeQuien=()=>G.d.orden[G.d.t%G.d.orden.length];
 function habla(){/* se salta a quien no esté conectado */
  const d=G.d,n=d.orden.length;while(d.t<n*2&&!vivo(G.j[turnoDeQuien()]||{visto:0}))d.t++;
  if(d.t>=n*2){debate();return}G.imp.t=Date.now();seg(20);pintar();emitir();ding()}
 function debate(){music('tension');paso('debate',60);sello('¡A debatir!')}
 function pistas(){paso('pistas',20);music('tension');habla()}
 /* un paso: lo usan el reloj, el mando y quien acaba de dar su pista */
 function sigue(){
  if(!G.imp||!G.d.sub){otra(true);return}
  if(en('pistas')){G.d.t++;habla();return}cierra([])}
 /* el mando: dos toques casi a la vez no se comen el turno de nadie */
 const manda1=()=>{if(!G.imp||Date.now()-G.imp.t>900)sigue()};
 /* cerrar(): la fase entera */
 function cierra(ids){
  if(!G.imp||!G.d.sub){otra(true);return}
  if(en('mira')){pistas();return}if(en('pistas')){debate();return}
  if(en('debate')){paso('votar',40,'votar');sello('¡A votar!');return}
  if(en('ultima')){fin();return}
  const V={};ids.forEach(i=>{const v=G.resp[i];if(G.j[v]&&v!==i)V[i]=v});G.imp.votos=V;const caz=pillados(V,G.imp.malos);
  if(!caz.some(i=>G.j[i]&&vivo(G.j[i]))){fin();return}
  G.d.caz=caz;paso('ultima',30);sello(caz.length>1?'¡Pillados!':'¡Pillado!');fanfare()}
 function fin(){
  const I=G.imp,d=G.d,V=I.votos||{},caz=pillados(V,I.malos),dicho=en('ultima')?G.resp:{},sabe=caz.filter(i=>dicho[i]!==undefined&&igual(dicho[i],I.pal,I.pal2)),m={};Object.values(V).forEach(v=>m[v]=(m[v]||0)+1);
  d.adiv=caz.filter(i=>dicho[i]!==undefined).map(i=>({id:i,tx:dicho[i],si:sabe.includes(i)}));d.caz=caz;d.malos=I.malos.slice();d.pal=I.pal;d.pal2=d.par?I.pal2:'';d.votos=m;G.resp=V;
  d.sol=I.malos.map(i=>caz.includes(i)?sabe.includes(i)?`Pilláis a ${nom(i)}, pero adivina la palabra`:`¡Pilláis a ${nom(i)}!`:I.malos.length>1?`${nom(i)} escapa`:`El impostor escapa: era ${nom(i)}`).join('. ').replace(/!\. /g,'! ');
  repartir(puntos(V,I.malos,sabe))}
 const esperan=()=>en('mira')||en('ultima');
 const juega=p=>!G.imp||(en('ultima')?G.d.caz:G.d.orden||[]).includes(p.id);
 const recibe=v=>en('mira')?v==='visto'?1:null:en('ultima')?String(v||'').trim().slice(0,40)||null:null;
 /* una vez por segundo: el reloj de cada paso y los turnos de quien se ha ido */
 function late(){if(!G.imp||G.juego!=='bicho'||G.fase!=='jugar')return;
  if(G.hasta&&quedan()<=0||en('pistas')&&!vivo(G.j[turnoDeQuien()]||{visto:0}))sigue()}
 /* se quita a alguien: true si la ronda ya se ha resuelto aquí */
 function quita(id){
  const I=G.imp,d=G.d;if(!I||!['jugar','votar'].includes(G.fase)||!d.orden)return false;const n=d.orden.length,i=d.orden.indexOf(id),era=I.malos.includes(id);
  if(i>=0){let q=d.t%n;const v=Math.floor(d.t/n);d.orden.splice(i,1);if(i<q)q--;d.t=v*(n-1)+q}
  I.malos=I.malos.filter(x=>x!==id);if(I.votos)delete I.votos[id];if(d.caz)d.caz=d.caz.filter(x=>x!==id);
  if(!I.malos.length){G.fase='jugar';otra(true);return true}if(era)d.ni=I.malos.length;
  if(en('ultima')&&!d.caz.length){fin();return true}if(en('pistas')){habla();return true}return false}
 /* la palabra de cada uno, cifrada solo para su móvil */
 let mio=null;const llave=()=>mio||(mio=crypto.subtle.generateKey(CURVA,false,['deriveKey']));
 const comun=(priv,pub)=>crypto.subtle.deriveKey({name:'ECDH',public:pub},priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 async function oye(p,m){
  if(m.t==='turno'){if(en('pistas')&&m.k===G.k&&m.i===G.d.t&&turnoDeQuien()===p.id)sigue();return}
  const I=G.imp;if(!I||G.juego!=='bicho'||m.s!==I.s||typeof m.pub!=='string'||m.pub.length>120||!(G.d.orden||[]).includes(p.id))return;
  const malo=I.malos.includes(p.id),x=JSON.stringify(G.d.par?{p:malo?I.pal2:I.pal}:malo?{m:1}:{p:I.pal}).padEnd(90);/* siempre igual de largo */
  try{const yo=await llave(),k=await comun(yo.privateKey,await crypto.subtle.importKey('raw',de64(m.pub),CURVA,false,[])),iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(x));
   red.decir({t:'sec',id:p.id,s:I.s,pub:B64(await crypto.subtle.exportKey('raw',yo.publicKey)),iv:B64(iv),c:B64(c)})}catch(e){}}
 const texto=()=>({mira:'Empezar las pistas',pistas:'Siguiente turno',debate:'Pasar a votar',ultima:'Enseñar la palabra'})[G.d.sub]||'Pasar a votar';
 const textoPasar=()=>en('pistas')?'Pasar al debate':texto();
 const intriga=()=>(G.d.caz||[]).length&&G.d.adiv.length?['¿Habrá adivinado la palabra?','La palabra era…']:['Los votos, sobre la mesa',G.d.ni>1?'Los impostores eran…':'El impostor era…'];
 const categoria=()=>`<p class="icat">Categoría: <b>${esc(G.d.cat)}</b></p>`;
 function teleJuega(){
  const d=G.d,n=(d.orden||[]).length;let c='',bot=true;if(!d.sub)return '';
  if(d.sub==='mira'){bot=false;c=`<div class="card"><div class="q">${d.rep?'Que cada representante mire su palabra. ¡Solo él o ella!':'Mirad vuestro móvil. ¡Que nadie más lo vea!'}</div>${categoria()}<p class="q2">${d.par?d.ni>1?'Dos de vosotros tenéis una palabra parecida… y no lo sabéis.':'Uno de vosotros tiene una palabra parecida… y no lo sabe.':d.ni>1?'Hay dos impostores, y ninguno sabe quién es el otro.':'Hay un impostor. Solo sabe la categoría.'}</p></div>`}
  const tres=typeof Corro!=='undefined'&&Corro.va();
  if(d.sub==='pistas'&&tres){const id=turnoDeQuien(),p=G.j[id]||{};c=`<div class="card imt"><div class="q">${p.g?'Les':'Le'} toca a <b class="imq" style="--c:${p.c}">${esc(nom(id))}</b>${Juntos.quienes(p)}: una pista, una sola palabra</div>${categoria()}<p class="note">Vuelta ${d.t<n?1:2} de 2${d.t+1<n*2?'':'. Es la última pista'}</p></div>`}
  else if(d.sub==='pistas'){const id=turnoDeQuien(),p=G.j[id]||{},s=d.orden[(d.t+1)%n];c=`<div class="card imt"><div class="prota" style="--c:${p.c}">${caraDe(p)}<span>Vuelta ${d.t<n?1:2} de 2: ${p.g?'les':'le'} toca a<b>${esc(nom(id))}</b>${Juntos.quienes(p)}</span></div><div class="q">Una pista. Una sola palabra.</div>${categoria()}<p class="note">${d.t+1<n*2?'Después, '+esc(nom(s)):'Es la última pista'}</p></div>`}
  if(d.sub==='debate')c=`<div class="card"><div class="q">¿Quién no sabía de qué hablabais?</div>${categoria()}<p class="q2">${d.par?'Ojo: el impostor quizá ni sabe que lo es.':d.ni>1?'Son dos. Preguntaos lo que queráis.':'Preguntaos lo que queráis, sin decir la palabra.'}</p></div>`;
  if(d.sub==='ultima'){bot=false;c=`<div class="card"><div class="reps">${d.caz.map(i=>{const p=G.j[i]||{};return `<div class="ya" style="--c:${p.c}">${caraDe(p)}<b>${esc(nom(i))}</b></div>`}).join('')}</div><div class="q">Última oportunidad</div><p class="q2">Si ${d.caz.length>1?'escriben':'escribe'} la palabra en el móvil, se ${d.caz.length>1?'salvan':'salva'} a medias. ¡Nadie la diga!</p></div>`}
  return `<section class="hoja juego">${cab(juego('bicho').name)}<div class="centro">${c}</div>${G.hasta?reloj():''}${bot?`<button class="btn sm imsig" data-t="sig">${texto()}</button>`:''}</section>`}
 const teleVota=()=>`<section class="hoja juego">${cab(juego('bicho').name)}<div class="centro"><div class="card"><div class="q">¿Quién es el impostor?</div>${categoria()}<p class="note">${G.d.ni>1?'Hay dos. Votad a uno, en secreto, desde el móvil':'Votad en secreto desde el móvil'}</p></div></div>${G.hasta?reloj():''}</section>`;
 function teleFin(tap){
  const d=G.d,malo=i=>!tap&&d.malos.includes(i),r=Object.entries(d.votos||{}).sort((a,b)=>b[1]-a[1]);
  return `<div class="card"><div class="q2">${tap?'¿A quién habéis señalado?':`La palabra era <b>«${esc(d.pal)}»</b>${d.pal2?` y la del impostor, <b>«${esc(d.pal2)}»</b>`:''}`}</div><div class="ans m" ${tap?'id="intriga"':''}>${esc(tap?intriga()[G.paso>1?1:0]:d.sol)}</div>${tap?'':d.adiv.map(a=>`<p class="note">${esc(nom(a.id))} ha escrito «${esc(a.tx)}» ${a.si?'✓':'✗'}</p>`).join('')}<div class="filas">${r.map(([i,x],k)=>fila(i,(x===1?'1 voto':x+' votos')+(malo(i)?' · impostor':''),1,k)).join('')}</div>${tap?'':cobra()}</div>`}
 function cobra(){
  const p=G.d.pts||{},V=G.resp,d=G.d,m=i=>d.malos.includes(i),g={},di=(i,t)=>{if(p[i])(g[t]=g[t]||[]).push(i)};
  lista().forEach(({id:i})=>di(i,m(i)?d.caz.includes(i)?'Pillado, pero adivina la palabra':'Escapa sin que le pillen':!d.caz.includes(V[i])?'Señalan al impostor, pero escapa':d.adiv.some(a=>a.id===V[i]&&a.si)?'Le señalan y le pilláis, pero adivina':'Señalan al impostor y le pilláis'));
  const h=Object.entries(g).map(([t,l])=>`<p><b>+${p[l[0]]}</b> ${t}: ${l.map(i=>esc(G.j[i].n)).join(', ')}</p>`).join('');return h?`<div class="cobros">${h}</div>`:''}

 /* ================= MÓVIL ================= */
 let par=null,pedido=0;
 async function pide(){
  if(!M||!M.dentro||M.echado||!E||E.juego!=='bicho'||E.fase!=='jugar'||!E.d.s||!(E.d.orden||[]).includes(M.id)||M.sec&&M.sec.s===E.d.s||!redM||!redM.vivo()||Date.now()-pedido<2000)return;
  pedido=Date.now();const s=E.d.s;try{if(!par)par=await crypto.subtle.generateKey(CURVA,false,['deriveKey']);redM.decir({t:'sec',id:M.id,s,pub:B64(await crypto.subtle.exportKey('raw',par.publicKey))})}catch(e){}}
 async function llega(m){
  if(!M||m.id!==M.id||!par||M.sec&&M.sec.s===m.s)return;
  try{const k=await comun(par.privateKey,await crypto.subtle.importKey('raw',de64(m.pub),CURVA,false,[])),x=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(m.iv)},k,de64(m.c))));M.sec={s:m.s,...x};if(E&&yo())pintarM()}catch(e){}}
 setInterval(pide,500);
 const carta=()=>{const x=M.sec,d=E.d,ayuda=E.d.par?'Ojo: el impostor tiene otra parecida y no lo sabe. ¡Puedes ser tú!':d.ni>1?'Hay dos impostores que no la conocen.':'Hay un impostor que no la conoce.';
  return (x.m?`<div class="secreto b" data-foco tabindex="-1"><span>Eres</span><b>el impostor</b><small>Categoría: ${esc(d.cat)}</small></div><p>${d.ni>1?'Hay otro impostor, pero tampoco sabe quién eres. ':''}Escucha las pistas, disimula y averigua la palabra.</p>`:`<div class="secreto" data-foco tabindex="-1"><span>La palabra es</span><b>${esc(x.p)}</b><small>Categoría: ${esc(d.cat)}</small></div><p>${ayuda}</p>`)};
 const nomE=id=>{const p=E.js.find(x=>x.id===id),m=mvRepDe(p);return(m||p||{n:'otra persona'}).n};
 /* devuelve null cuando vale la pantalla de siempre (votar) */
 function movil(p){
  const d=E.d,o=d.orden||[],n=o.length,sub=d.sub,hay=M.sec&&M.sec.s===d.s,ve=M.visto===E.k,fase=E.fase+E.k;
  if(!sub)return null;
  if(!o.includes(M.id))return[espera('Entras en la próxima ronda','Mientras, escucha las pistas y piensa quién es el impostor.',4),'fuera'+fase];
  if(E.fase==='votar')return null;pide();
  const mira=`<button class="btn ghost" data-m="${ve?'tapa':'ver'}">${ve?'Tapar la pantalla':'Ver lo mío otra vez'}</button>`,cola=ve&&hay?carta()+mira:mira,firma=fase+ve+!!hay+!!env+!!p.ok+edita;
  if(sub==='mira'){
   if(!hay)return[espera('Recibiendo lo tuyo…','Un segundo. No cierres esta página.'),'pide'+firma];
   if((env||p.ok)&&!ve)return[espera('¡Listo!','Ahora, las pistas. Mira la tele.',2)+mira,'list'+firma];
   if(!ve)return[mvRepDe(p)?mvPasa(p):`<div class="pm"><h2>Lo tuyo es secreto</h2>${tiempo()}</div><button class="secreto tapado" data-m="ver"><span>Que nadie mire</span><b>Toca para verlo</b></button>`,'tapa'+firma];
   return[carta()+`<button class="btn big red" data-m="imok">Entendido, taparlo</button>`,'cart'+firma]}
  if(sub==='pistas'){
   const q=o[d.t%n],falta=(()=>{for(let i=d.t;i<n*2;i++)if(o[i%n]===M.id)return i-d.t;return-1})();
   if(q===M.id)return[`<div class="pm"><h2>¡Te toca!</h2>${tiempo()}</div><p>Di en voz alta una pista de una sola palabra.</p><button class="btn big red" data-m="imya">Ya la he dicho</button>${cola}`,'toca'+firma+d.t];
   return[`<div class="soy" style="--c:${(E.js.find(x=>x.id===q)||{}).c||'#574a37'}"><span>Vuelta ${d.t<n?1:2} de 2. Habla</span><b>${esc(nomE(q))}</b></div><p>${falta<0?'Ya has dado tus dos pistas.':falta===1?'Después te toca a ti.':`Faltan ${falta} turnos para el tuyo.`}</p>${cola}`,'oyes'+firma+d.t]}
  if(sub==='debate')return[`<div class="pm"><h2>A debatir</h2>${tiempo()}</div><p>¿Quién no sabía de qué hablabais? En un minuto se vota.</p>${cola}`,'deba'+firma];
  const caz=d.caz||[];if(!caz.includes(M.id))return[espera('¡Pillado!',`A ${esc(caz.map(nomE).join(' y a '))} le queda una oportunidad: escribir la palabra. ¡No la digáis!`,5),'mira'+fase];
  if((env||p.ok)&&!edita)return[espera(pend?'Enviando…':'¡Enviada!',env?'Has escrito «'+esc(env.v)+'».':'Mira la tele.',6),'dich'+firma+!!pend];
  return[`<div class="pm"><h2>¡Te han pillado!</h2>${tiempo()}</div><p>${d.par?'El impostor eras tú. ':''}Última oportunidad: ¿cuál es la palabra${d.par?' de los demás':''}? Categoría: ${esc(d.cat)}.</p><input id="txt" class="tin" maxlength="40" autocomplete="off" enterkeyhint="send" aria-label="La palabra" placeholder="La palabra" value="${esc(bor.v||'')}">${mvEnviar('impostor')}`,'form'+firma]}
 ACM.imok=()=>{M.visto='';manda('visto')};
 ACM.imya=b=>{if(!mvDice({t:'turno',id:M.id,k:E.k,i:E.d.t}))return;b.disabled=true;vibra(30);setTimeout(()=>b.disabled=false,1800)};
 ACM.impostor=()=>{const v=$('txt').value.trim();if(!v){mvFalla('Escribe la palabra.',$('txt'));return}manda(v)};

 DIB.bicho=()=>dibu(`<path d="M34 190c0-44 28-60 66-60s66 16 66 60Z" fill="#221c15"/><path d="m78 134 22 24 22-24-8 56H86Z" fill="#a8261c"/><path d="M58 84c0 44 18 64 42 64s42-20 42-64Z" fill="#f2b896"/><path d="M50 78q50-14 100 0v18q-10 20-32 16-10-2-18-12-8 10-18 12-22 4-32-16Z" fill="#221c15"/><g fill="#fffaf0" stroke="none"><ellipse cx="78" cy="94" rx="11" ry="8"/><ellipse cx="122" cy="94" rx="11" ry="8"/></g><g fill="#221c15" stroke="none"><circle cx="82" cy="94" r="4.500"/><circle cx="126" cy="94" r="4.500"/></g><path d="M84 126q18 12 32-2"/><path d="M60 66q2-46 40-46t40 46Z" fill="#3a5a8c"/><path d="M60 58q40 12 80 0v10H60Z" fill="#a8261c"/><path d="M24 74q76-28 152 0-76 16-152 0Z" fill="#3a5a8c"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 const mando={contestan:()=>G.fase==='votar'||en('ultima')?juegan().map(p=>p.id):[],valida:1,propia:1,
  bandos:()=>{const m=(G.imp||{}).malos||[];return m.length?[{n:m.length>1?'los impostores':'el impostor',c:'#221c15',ids:m},{n:'los demás',ids:(G.d.orden||lista().map(p=>p.id)).filter(i=>!m.includes(i))}]:[]},
  recalcula:(R,s)=>{const d=G.d;if(!d.malos)return{};s.forEach(i=>{if(!d.malos.includes(i))R[i]=d.caz[0]||d.malos[0]});const m={},era=''+d.caz;Object.values(R).forEach(v=>m[v]=(m[v]||0)+1);d.votos=m;d.caz=pillados(R,d.malos);if(era!==''+d.caz)d.sol=d.caz.length?`¡Pilláis a ${une(d.caz.map(nom))}!`:'El impostor escapa: era '+une(d.malos.map(nom));return puntos(R,d.malos,[...d.adiv.filter(a=>a.si).map(a=>a.id),...s.filter(i=>d.caz.includes(i))])},
  turno:()=>en('pistas')?[{k:'t',t:'Da su pista',va:turnoDeQuien(),l:G.d.orden.filter(i=>G.j[i]).map(i=>[i,nom(i)])}]:[],
  pon:(k,i)=>{const d=G.d,n=d.orden.length,x=d.orden.indexOf(i);if(x<0)return false;d.t=Math.floor(d.t/n)*n+x;habla()},
  mas:()=>en('debate')?[{t:'Otra vuelta de pistas',f:()=>{G.d.t=G.d.orden.length;pistas()}}]:G.juego==='bicho'&&G.fase==='votar'?[{t:'Volver al debate',f:debate}]:[]};
 return{mando,BANCO,igual,pillados,puntos,plantea,cierra,sigue,manda1,espera:esperan,juega,recibe,late,quita,oye,texto,textoPasar,intriga,teleJuega,teleVota,teleFin,llega,movil}
})();
