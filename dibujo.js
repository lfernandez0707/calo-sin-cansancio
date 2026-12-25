/* ================= EL RETRATO ROBOT: se dibuja en el móvil y se vota en la tele =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Dibujo en unas pocas líneas.
   Un dibujo viaja una sola vez, del móvil a la tele, como un texto corto: trazos separados por puntos, y cada
   trazo es color, grosor y parejas de coordenadas de 0 a 1000 con dos letras cada una. Los dibujos se quedan en la tele
   (G.resp y luego G.dib): nunca van en G.d, que se manda entero a los móviles cada tres segundos. */
const Dibujo=(()=>{
 const LADO=1000,MAX=5600,TRAZOS=400,ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
 const PAPEL_D='#fffaf0',COL=[['#1b120c','Negro'],['#c8281c','Rojo'],['#f0b428','Amarillo'],['#2f8a3e','Verde'],['#2b6fb8','Azul'],['#8a5a2b','Marrón'],['#f2b896','Color piel'],[PAPEL_D,'Goma']],GR=[[9,'Fino'],[22,'Medio'],[56,'Gordo']];

 /* ---- el texto del dibujo: la misma comprobación en el móvil, antes de enviar, y en la tele, al recibir ---- */
 const n2=n=>ABC[n>>6]+ABC[n&63],de2=(s,i)=>ABC.indexOf(s[i])*64+ABC.indexOf(s[i+1]);
 const escribe=o=>''+o.c+o.g+o.p.map(([x,y])=>n2(x)+n2(y)).join('');
 function trazo(s){
  if(!/^[0-7][0-2](?:[\w-]{4})+$/.test(s))return null;const p=[];
  for(let i=2;i<s.length;i+=4){const x=de2(s,i),y=de2(s,i+2);if(x>LADO||y>LADO)return null;p.push([x,y])}
  return{c:+s[0],g:+s[1],p}}
 function lee(t){if(typeof t!=='string'||!t||t.length>MAX)return null;const l=t.split('.');if(l.length>TRAZOS)return null;const o=l.map(trazo);return o.every(Boolean)?o:null}
 /* quita los puntos que no se notan (Douglas-Peucker) */
 function simple(p,tol){
  if(p.length<3)return p;const si=new Uint8Array(p.length),pila=[[0,p.length-1]];si[0]=si[p.length-1]=1;
  while(pila.length){const [a,b]=pila.pop(),[ax,ay]=p[a],dx=p[b][0]-ax,dy=p[b][1]-ay,L=dx*dx+dy*dy;let m=0,k=0;
   for(let i=a+1;i<b;i++){const u=L?Math.max(0,Math.min(1,((p[i][0]-ax)*dx+(p[i][1]-ay)*dy)/L)):0,d=Math.hypot(p[i][0]-ax-u*dx,p[i][1]-ay-u*dy);if(d>m){m=d;k=i}}
   if(m>tol){si[k]=1;pila.push([a,k],[k,b])}}
  return p.filter((_,i)=>si[i])}
 const mide=l=>l.reduce((a,s)=>a+s.length+1,-1);
 /* si no cabe, se simplifica cada vez más hasta que quepa con un poco de sitio */
 function aprieta(l){
  if(mide(l)<=MAX)return l;for(let tol=3;tol<80&&mide(l)>MAX*.88;tol*=1.5)l=l.map(s=>{const o=trazo(s);o.p=simple(o.p,tol);return escribe(o)});
  while(mide(l)>MAX)l=l.slice(0,-1);return l}
 const camino=p=>'M'+p.map(a=>a.join(' ')).join('L')+(p.length<2?'l.1 0':'');
 const via=o=>`<path d="${camino(o.p)}" stroke="${COL[o.c][0]}" stroke-width="${GR[o.g][0]}"/>`;
 const marco=(h,x='')=>`<svg class="dbs" viewBox="0 0 ${LADO} ${LADO}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}><rect width="${LADO}" height="${LADO}" fill="${PAPEL_D}"/>${h}</svg>`;
 const svg=t=>marco((lee(t)||[]).map(via).join(''));
 /* la clave de cada dibujo sale de quién lo hace y de la ronda: el móvil reconoce el suyo hasta después de recargar */
 function clave(id,k){let h=2166136261;for(const c of id+'/'+k)h=Math.imul(h^c.charCodeAt(0),16777619);return 'd'+(h>>>0).toString(36)}

 /* ---- consignas: valen para cualquiera, de los nietos a los abuelos ---- */
 const IDEAS=['con superpoderes','en la Luna','cantando villancicos en la ducha','bailando en la cocina','montando en un dinosaurio','con el peinado más raro del mundo','dentro de cien años','de bebé','a los cien años','en su isla desierta','buscando las gafas que lleva puestas','durmiendo la siesta','al frente de un barco pirata','peleando con la cáscara de un langostino','abriendo un regalo que no le gusta','de estatua en una plaza','en un billete de banco','repartiendo regalos por la chimenea','con un disfraz de croqueta','domando un león con una zapatilla','haciendo la compra con mucha prisa','en la portada de un disco','esquiando por primera vez','dirigiendo una orquesta de gatos','en su coche de carreras','con patas de pulpo','intentando montar un mueble','huyendo de una paloma','de fantasma en un castillo','el día que le tocó la lotería','volando con un paraguas','con la abeja más pesada del verano','recién levantándose de la cama','ganando una medalla olímpica','en la playa con todos los trastos','llevando veinte platos a la vez','paseando a un dragón','como si fuera un animal','comiéndose el último turrón a escondidas',
  'haciendo un muñeco de nieve que se le parece','cantando ópera en la cola del pan','con una gallina en la cabeza','en un ascensor lleno de ovejas','atascándose en una puerta giratoria','de superhéroe con pantuflas','persiguiendo un queso cuesta abajo','haciéndose un selfi con un oso','en una bici con ruedas cuadradas','desenredando las luces del árbol','de astronauta que se ha dejado las llaves','en la carroza de la cabalgata','sin encontrar el mando de la tele','cocinando con los pies','en un cuadro de un museo','montando en un camello con prisa','de vampiro en la playa','bañando a un gato que no quiere','con una nariz de zanahoria','en una barca que hace agua','haciendo yoga encima de un elefante','de pirata con un loro que no se calla','en la silla que cojea','con un jersey navideño gigante','intentando entrar en un bañador de cuando era bebé','pescando una bota','en el recreo del colegio','de robot sin pilas','soplando las velas de los cien años','bailando con una fregona','con la boca llena de uvas','en un partido contra unos pingüinos','aparcando un barco','escondiendo el último polvorón','en una cama llena de perros','de camarero en la Luna','hablando con una planta','con unas gafas enormes','en una montaña rusa','de momia que se desenrolla','paseando a una tortuga con mucha prisa','cayéndose de la silla de la risa','dentro de una bola de nieve','en un duelo de almohadas','de sirena o de tritón','conduciendo un carrito del supermercado','tocando la zambomba en un estadio','en el sofá con cara de lunes','de caballero con armadura de papel de aluminio','rescatando a un gato de un árbol','con el pelo hecho de espaguetis','en una nube, con pijama','saliendo de un regalo gigante','de mago al que se le escapa el conejo','encontrando un tesoro en la playa','huyendo de una ola','con seis brazos y mucho trabajo','montando una tienda de campaña al revés','de rey o de reina de un país muy pequeño','en el dentista'];
 const VISTAS='calo-dibujos';
 function idea(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTAS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  let l=IDEAS.filter(x=>!v.includes(x));if(!l.length){v=v.slice(-5);l=IDEAS.filter(x=>!v.includes(x))}
  const x=l[Math.floor(Math.random()*l.length)];try{localStorage.setItem(VISTAS,JSON.stringify([...v,x]))}catch(e){}return x}

 /* ================= TELE ================= */
 function plantea(js){
  G.dib=[];G.rep.dib=G.rep.dib||{};const gente=personas(js),id=turnoDe('dib',gente),p=gente.find(x=>x.id===id);
  return{q:`Dibuja a ${p.n} ${idea()}`,mod:{f:p.f,c:p.c}}}
 const recibe=v=>lee(v)?v:null;
 /* se acaba de dibujar: se barajan y a votar. Al acabar de votar, cobra cada autor por sus votos */
 function cierra(ids){
  if(G.fase==='jugar'){
   const l=ids.map(id=>({id,s:clave(id,G.k),t:G.resp[id]}));for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
   G.dib=l;G.resp={};
   if(l.length>1){G.d.lam=l.map(o=>o.s);G.tot=Math.round((22+l.length*1.5)*RITMO[G.cfg.ritmo].x);G.hasta=Date.now()+G.tot*1000;fase('votar');return}
   G.d.votos={};G.d.sol=l.length?'Solo ha dibujado '+G.j[l[0].id].n:'Nadie ha dibujado';repartir(l.length?Reglas.duelos([{id:l[0].id,x:1}],G.n):{});return}
  const v={};ids.forEach(i=>{const o=G.dib.find(o=>o.s===G.resp[i]);if(o&&o.id!==i&&G.j[o.id])v[o.id]=(v[o.id]||0)+1});
  const mx=Math.max(0,...Object.values(v)),l=G.dib.filter(o=>G.j[o.id]).map(o=>({id:o.id,x:v[o.id]||0})),pts=Reglas.duelos(l,G.n);l.forEach(o=>{if(!o.x)delete pts[o.id]});
  G.d.votos=v;G.d.sol=mx?'Gana el dibujo de '+Object.keys(v).filter(i=>v[i]===mx).map(i=>G.j[i].n).join(', ').replace(/, ([^,]*)$/,' y $1'):'Nadie ha votado';repartir(mx?pts:{})}
 const teleDibuja=()=>`<div class="card dbq"><div class="mod">${caraSVG(G.d.mod.f,G.d.mod.c)}</div><div class="q">${esc(G.d.q)}</div><p class="note">Con el dedo, en el móvil. Al acabar el tiempo se envía solo.</p></div>`;
 /* columnas que dejan los dibujos más grandes en un hueco de esa proporción */
 function reja(n,ancho,alto,filas){let c=1,m=0;if(filas)c=Math.ceil(n/filas);else for(let i=1;i<=n;i++){const s=Math.min(ancho*16/9/i,alto/Math.ceil(n/i));if(s>m){m=s;c=i}}return `--co:${c};--an:${ancho/c}vw;--al:${alto/Math.ceil(n/c)}vh`}
 const pieza=(o,i,pie)=>`<figure class="${pie&&o.gana?'gana':''}" style="--i:${i}">${svg(o.t)}<b class="nu">${o.nu}</b>${pie||''}</figure>`;
 function galeria(){
  const l=(G.dib||[]).map((o,i)=>({...o,nu:i+1})),f=G.fase,d=G.d;
  if(f!=='reveal')return `<div class="dbt"><p class="q2">${esc(d.q)}</p><p class="lema">${f==='votar'?'¿Cuál es el mejor? Votad su número en el móvil':'Y el favorito es…'}</p><div class="dbg" style="${reja(l.length,84,46)}">${l.map((o,i)=>pieza(o,i)).join('')}</div></div>`;
  const v=d.votos||{},pts=d.pts||{},mx=Math.max(0,...Object.values(v)),pie=o=>{const p=G.j[o.id]||{n:'Se ha ido',c:'#574a37'},x=v[o.id]||0;return `<figcaption style="--c:${p.c}"><b style="--l:${Math.max(...p.n.split(' ').map(w=>w.length))}">${esc(p.n)}</b><span>${x===1?'1 voto':x+' votos'}${pts[o.id]?` <i>+${pts[o.id]}</i>`:''}</span></figcaption>`};
  l.forEach(o=>o.gana=mx>0&&v[o.id]===mx);l.sort((a,b)=>(v[b.id]||0)-(v[a.id]||0));const solo=l.filter(o=>o.gana).length===1&&l.length>1,resto=solo?l.slice(1):l;
  return `<div class="dbt"><p class="q2">${esc(d.q)}</p><p class="lema">${esc(d.sol)}</p><div class="dbr">${solo?`<div class="dbg uno" style="--co:1;--an:32vw;--al:44vh">${pieza(l[0],0,pie(l[0]))}</div>`:''}${resto.length?`<div class="dbg ${resto.length>7?'mini':''}" style="${solo?resto.length>7?reja(resto.length,50,40,2):reja(resto.length,52,40):reja(resto.length,84,40)}">${resto.map((o,i)=>pieza(o,i+1,pie(o))).join('')}</div>`:''}</div></div>`}
 const teleVota=()=>`<section class="hoja juego">${cab(juego('dibujo').name)}<div class="centro">${galeria()}</div>${G.hasta?reloj():''}</section>`;

 /* ================= MÓVIL ================= */
 let vivoT=null;/* el trazo que se está haciendo, con sus puntos sin simplificar */
 const trazos=()=>bor.tr||(bor.tr=[]);
 const caja=()=>$('dbl');
 function repinta(){const e=caja();if(!e)return;e.innerHTML=marco(trazos().map(s=>via(trazo(s))).join('')+'<path class="vivo"/>');botones()}
 function botones(){
  const c=bor.c||0,g=bor.g===undefined?1:bor.g;document.querySelectorAll('[data-m=dbc]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===c));document.querySelectorAll('[data-m=dbg]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===g));
  const u=document.querySelector('[data-m=dbu]'),x=document.querySelector('[data-m=dbx]');if(u)u.disabled=!trazos().length&&!bor.antes;if(x)x.disabled=!trazos().length}
 function acaba(){
  const v=vivoT;vivoT=null;if(!v)return;const o={c:v.c,g:v.g,p:simple(v.p,2)};bor.tr=aprieta([...trazos(),escribe(o)]);delete bor.antes;mvGuarda();repinta()}
 function monta(){
  const e=caja();if(!e||e.dataset.ya)return;e.dataset.ya=1;vivoT=null;repinta();let guardado=0,pide=0;
  const xy=ev=>{const r=e.getBoundingClientRect(),f=(a,b,c)=>Math.max(0,Math.min(LADO,Math.round((a-b)/c*LADO)));return[f(ev.clientX,r.left+e.clientLeft,e.clientWidth),f(ev.clientY,r.top+e.clientTop,e.clientHeight)]};
  const pinta=()=>{pide=0;const w=e.querySelector('.vivo');if(!w||!vivoT)return;w.setAttribute('d',camino(vivoT.p));w.setAttribute('stroke',COL[vivoT.c][0]);w.setAttribute('stroke-width',GR[vivoT.g][0])};
  e.addEventListener('pointerdown',ev=>{if(vivoT||ev.button)return;ev.preventDefault();if(trazos().length>=TRAZOS){toast('No cabe más tinta. Deshaz algo.');return}try{e.setPointerCapture(ev.pointerId)}catch(x){}
   vivoT={id:ev.pointerId,c:bor.c||0,g:bor.g===undefined?1:bor.g,p:[xy(ev)]};pinta();const f=$('mverr');if(f)f.textContent=''});
  e.addEventListener('pointermove',ev=>{if(!vivoT||ev.pointerId!==vivoT.id)return;const l=ev.getCoalescedEvents?ev.getCoalescedEvents():[];
   (l.length?l:[ev]).forEach(q=>{const p=xy(q),u=vivoT.p[vivoT.p.length-1];if(Math.hypot(p[0]-u[0],p[1]-u[1])>=4)vivoT.p.push(p)});if(!pide)pide=requestAnimationFrame(pinta);
   /* un trazo largo también se guarda a medias, por si la página se recarga con el dedo puesto */
   if(Date.now()-guardado>500){guardado=Date.now();const tr=bor.tr;bor.tr=aprieta([...tr,escribe({...vivoT,p:simple(vivoT.p,2)})]);mvGuarda();bor.tr=tr}});
  const sube=ev=>{if(vivoT&&ev.pointerId===vivoT.id)acaba()};e.addEventListener('pointerup',sube);e.addEventListener('pointercancel',sube);
  e.addEventListener('contextmenu',ev=>ev.preventDefault());e.addEventListener('touchmove',ev=>ev.preventDefault(),{passive:false})}
 const texto=()=>{acaba();return aprieta(trazos()).join('.')};
 const lienzo=()=>`<div class="pm dbp"><h2>${esc(E.d.q)}</h2>${tiempo()}</div><div id="dbl" class="dbl" role="img" aria-label="Lienzo: dibuja con el dedo"></div><div class="dbh"><div class="dbc">${COL.map(([c,n],i)=>`<button data-m="dbc" data-i="${i}" aria-label="${n}" style="--c:${c}">${i===7?'Goma':''}</button>`).join('')}</div><div class="dbo">${GR.map(([g,n],i)=>`<button data-m="dbg" data-i="${i}" aria-label="Trazo ${n.toLowerCase()}"><i style="--g:${[5,11,20][i]}px"></i></button>`).join('')}<button data-m="dbu">Deshacer</button><button data-m="dbx">Borrar</button></div></div>${mvEnviar('dibujo')}`;
 /* devuelve lo que se pinta y la clave que evita repintarlo mientras se dibuja */
 function movil(p){
  const vota=E.fase==='votar',ya=!pend,mia=clave(M.id,E.k),lam=E.d.lam||[];
  if((env||p.ok)&&!edita){const nu=vota&&env?lam.indexOf(env.v)+1:0;
   return[`<div class="espera enviada"><h2>${vota?ya?'Voto guardado':'Enviando tu voto…':ya?'¡Dibujo enviado!':'Enviando tu dibujo…'}</h2>${nu?`<p class="tuya"><span>${E.uno?'Habéis votado':'Has votado'}</span><b>El dibujo ${nu}</b></p>`:!vota&&env?`<div class="dbv">${svg(env.v)}</div>`:''}<p class="${ya?'llego':'yendo'}">${ya?'✓ La tele ya lo tiene.':'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">${vota?'Cambiar el voto':'Seguir dibujando'}</button></div>`,'enviada'+ya+E.k+E.fase+(env?clave(String(env.v),''):'')]}
  if(vota)return[pregunta('¿Qué dibujo te gusta más?')+`<p>Míralos en la tele y toca su número.</p><div class="dbn">${lam.map((s,i)=>`<button data-m="vota" data-id="${esc(s)}" ${s===mia?'disabled':''} aria-pressed="${!!env&&env.v===s}" aria-label="Dibujo ${i+1}${s===mia?', es el tuyo':''}"><b>${i+1}</b>${s===mia?`<small>${E.uno?'Vuestro':'El tuyo'}</small>`:''}</button>`).join('')}</div>${edita?mvDejar():''}`,'form'+edita+E.k+'votar'+lam];
  return[lienzo(),'form'+edita+E.k+'jugar']}
 ACM.dbc=b=>{bor.c=+b.dataset.i;if(bor.c===7&&(bor.g===undefined||bor.g<1))bor.g=1;botones();mvGuarda()};
 ACM.dbg=b=>{bor.g=+b.dataset.i;botones();mvGuarda()};
 ACM.dbu=()=>{vivoT=null;if(!trazos().length&&bor.antes){bor.tr=bor.antes;delete bor.antes}else bor.tr=trazos().slice(0,-1);mvGuarda();repinta()};
 ACM.dbx=()=>{vivoT=null;if(!trazos().length)return;bor.antes=bor.tr;bor.tr=[];mvGuarda();repinta();toast('Borrado. «Deshacer» lo recupera.')};
 ACM.dibujo=()=>{const t=texto();if(!t){mvFalla('Dibuja algo antes de enviar.');return}manda(t)};
 /* a quien no haya enviado se le envía solo cuando quedan tres segundos: nadie pierde su dibujo */
 setInterval(()=>{
  if(!M||!E||!M.dentro||E.juego!=='dibujo'||E.fase!=='jugar'||!fin||fin-Date.now()>3200||M.autodb===E.k||env&&!edita||!yo())return;
  const t=texto();if(!t)return;M.autodb=E.k;manda(t)},250);
 /* al guardar el móvil a media línea, el trazo no se queda colgado */
 document.addEventListener('visibilitychange',()=>{if(document.hidden)acaba()});

 JUEGOS.push({id:'dibujo',min:3,seg:75,name:'El retrato robot',wl:['El retrato','robot'],color:'#2b5fa8',pasos:['Sale una consigna sobre alguien de la partida. Dibujadla con el dedo en el móvil.','La tele enseña los dibujos sin decir de quién son. Votad vuestro favorito: el propio no vale.','Cuantos más rivales superes en votos, más turrones: hasta 5. Sin votos no se cobra.','Con 4 o más jugadores, el primero suma 2 extra y el segundo, 1.']});
 CON_SUSPENSE.push('dibujo');
 DIB.dibujo=()=>dibu(`<path d="M62 150 40 190M138 150l22 40M100 150v34" stroke-width="9"/><path d="M30 22h140v132H30Z" fill="#d3a03c"/><path d="M42 34h116v108H42Z" fill="#fffaf0"/><circle cx="96" cy="88" r="38" fill="#f2b896"/><path d="M58 78q8-36 40-34t36 34q-16-18-36-14T58 78Z" fill="#c8281c"/><g fill="#221c15" stroke="none"><circle cx="84" cy="86" r="5"/><circle cx="110" cy="86" r="5"/></g><path d="M80 104q16 14 32 0"/><path d="m118 128 48-60 16 13-48 60-20 8Z" fill="#2b6fb8"/><path d="m118 128 16 13-20 8Z" fill="#f3ead2"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={rehace:1,recalcula:(R,s,q)=>{const l=G.dib;G.fase='votar';G.dib=l.filter(o=>!q.includes(o.id));/* sin su dibujo ni su voto */cierra(Object.keys(R));G.dib=l;return null}};
 return{MAX,lee,svg,simple,aprieta,escribe,clave,plantea,recibe,cierra,teleDibuja,galeria,teleVota,movil,monta,IDEAS};
})();
