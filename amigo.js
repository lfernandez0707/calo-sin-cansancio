/* ================= RULETA DEL AMIGO INVISIBLE =================
   Página suelta: decide en qué orden escoge cada uno. Usa de comun.js el sonido, el confeti y el tictac.
   Los nombres están solo en este navegador (calo-familia); aquí no va ninguno, que el repositorio es público.
   calo-amigo guarda personajes (@1…@16), no nombres: sal = los que ya han salido, va = el de la tirada en marcha.
   Con móviles, además, se vota quién ha hecho cada regalo. Todo lo que se ve sale de `est`:
   codigo = sala; sit = {persona: móvil}; voto = ronda abierta {x, k, fase: votar|quien, votos: {persona: {a, s}}};
   hechas = rondas acabadas {x, k, real, votos} o {x, k, salto}; pant = sala | rev | tabla | ''.
   Los puntos no se guardan: se cuentan de `hechas`, y por eso corregir o deshacer nunca los descuadra. */
let spinning=false; /* lo mira spinTicks() */
const TOTAL=16,LARGO=14,IDS=Array.from({length:TOTAL},(_,i)=>'@'+(i+1)),COLORES=['#c8281c','#1f6f78','#e09a1c','#2f6b3a','#7a3b6b','#c2571a'];
const lee=k=>{try{const o=JSON.parse(localStorage.getItem(k));return o&&typeof o==='object'?o:null}catch(e){return null}},guarda=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o))}catch(e){toast('Este navegador no deja guardar: no recargues la página')}};
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let fam=lee('calo-familia')||{},est,giro=0,girando=false,editando=false,abierta=0,lista=[];
function leeEstado(){const g=lee('calo-amigo')||{},ob=x=>x&&typeof x==='object'?x:null;
 est={sal:[...new Set(Array.isArray(g.sal)?g.sal:[])].filter(x=>IDS.includes(x)),va:IDS.includes(g.va)?g.va:null,codigo:/^[A-Z]{4}$/.test(g.codigo)?g.codigo:'',v:+g.v||0,nr:+g.nr||0,sit:ob(g.sit)||{},voto:ob(g.voto),hechas:Array.isArray(g.hechas)?g.hechas:[],pant:g.pant||''}}
leeEstado();
const nombre=id=>String(fam[id]||'').trim(),busto=id=>`<img class="busto" src="img/corto/g${id.slice(1)}.webp?c=2" alt="">`;
const vivos=()=>IDS.filter(nombre),quedan=()=>vivos().filter(id=>!est.sal.includes(id));
/* el último no se guarda: sale solo cuando no queda nadie más */
const orden=()=>{const o=est.sal.filter(nombre),q=quedan();return q.length===1&&o.length?[...o,q[0]]:o};
const apunta=()=>{guarda('calo-amigo',est);emite()};
/* azar uniforme: se descartan los números que harían más probables a los primeros */
function sorteo(n){const b=new Uint32Array(1),tope=2**32-2**32%n;do crypto.getRandomValues(b);while(b[0]>=tope);return b[0]%n}

/* la flecha está a la derecha, para que el nombre elegido se lea en horizontal: el sector i va de i·a a (i+1)·a grados */
function disco(l){
 const n=l.length,a=360/n,R=94,xy=(g,r)=>`${(r*Math.cos(g*Math.PI/180)).toFixed(3)} ${(r*Math.sin(g*Math.PI/180)).toFixed(3)}`;let p='',t='',c='';
 l.forEach((id,i)=>{const col=i&&i===n-1&&i%COLORES.length===0?COLORES[2]:COLORES[i%COLORES.length];
  p+=`<path data-id="${id}" d="M0 0L${xy(i*a,R)}A${R} ${R} 0 ${a>180?1:0} 1 ${xy((i+1)*a,R)}Z" fill="${col}" stroke="#1b120c" stroke-width="2.2" stroke-linejoin="round"/>`;
  t+=`<g transform="rotate(${(i+.5)*a}) translate(88.5 0)"><text class="nom" text-anchor="end" dy=".35em">${esc(nombre(id))}</text></g>`});
 for(let i=0;i<32;i++)c+=`<circle cx="${xy(i*11.25,98.5).replace(' ','" cy="')}" class="lz ${i%2?'o':''}" r="1.7" fill="${i%2?'#f0b428':'#fff6dc'}"/>`;
 return `<svg viewBox="-104 -104 208 208"><circle r="103" fill="#1b120c"/>${p}${t}<circle r="${R}" fill="none" stroke="#1b120c" stroke-width="2.4"/>${c}<circle r="18.5" fill="#1b120c"/><circle r="16.5" fill="#fdf4da"/><clipPath id="cc"><circle r="16.5"/></clipPath><g clip-path="url(#cc)"><image href="img/corto/p1.webp" x="-17" y="-16" width="34" height="35" preserveAspectRatio="xMidYMin meet"/></g></svg>`}
/* cada nombre, lo más grande que quepa entre el centro y el borde: primero se estrecha la letra y, si no basta, se achica */
function encaja(){const t=document.querySelectorAll('.nom'),s=Math.min(15,9.8*TOTAL/t.length),HUECO=64;t.forEach(e=>{e.removeAttribute('transform');e.setAttribute('font-size',s);const w=e.getComputedTextLength(),x=Math.min(1,Math.max(.7,HUECO/w));if(w*x>HUECO)e.setAttribute('font-size',s*HUECO/(w*x));if(x<1)e.setAttribute('transform',`scale(${x} 1)`)})}

const fila=(id,i)=>`<li><b>${i+1}</b>${busto(id)}<span>${esc(nombre(id))}</span></li>`;
const boton=(id,t,off)=>`<button class="btn sm ghost" id="${id}"${off?' disabled':''}>${t}</button>`;
const mandos=()=>`<p class="row mandos">${boton('atras','Deshacer el último',!orden().length)}${boton('nuevo','Empezar de nuevo',!orden().length)}${boton('nombres','Nombres')}${boton('movs',conMoviles()?`Móviles: <span id="nmov">${sentados().length}</span>`:'Votar con móviles')}${est.hechas.some(r=>r.real)?boton('fallos','Corregir un regalo'):''}<a class="btn sm ghost" href="index.html">Al juego</a></p>`;
const pon=(id,f)=>{const e=$(id);if(e)e.onclick=f};
function pinta(){
 editando=false;const v=est.voto;
 if(est.pant==='sala')pSala();else if(v)v.fase==='votar'?pVota():pQuien();else if(est.pant==='rev'&&ultima())pRev();else if(est.pant==='tabla')pTabla();else pRuleta();
 pon('atras',deshacer);pon('nuevo',()=>pregunta('¿Empezar de nuevo?','Todos vuelven a la ruleta y se borra '+(est.hechas.length?'el orden, los votos y la clasificación.':'el orden que ha salido.'),'Empezar de nuevo',()=>{Object.assign(est,{sal:[],va:null,voto:null,hechas:[],pant:''});apunta();pinta()}));
 pon('nombres',escribe);pon('movs',abreSala);pon('fallos',corregir);
 const p=document.querySelector('[data-prin]');if(p)p.focus({preventScroll:true});emite()}
function pRuleta(){
 const o=orden(),q=quedan(),fin=q.length<2;lista=q;
 if(fin&&est.hechas.some(r=>r.real))return pPodio();
 if(!fin){const a=360/q.length;giro=(Math.round(giro/a)-.5)*a} /* parada, la flecha nunca señala una raya */
 $('app').innerHTML=fin?`<section class="hoja final"><h1>¡Ya está el orden!</h1><ol>${o.map(fila).join('')}</ol>${mandos()}</section>`:
 `<section class="mesa"><div class="wheelbox"><div class="flecha"><svg class="pointer" viewBox="0 0 40 46"><path d="M4 3h32l-4 18-12 24L8 21Z" fill="#c8281c" stroke="#1b120c" stroke-width="3" stroke-linejoin="round"/></svg></div><div class="wheel" id="wheel" style="transform:rotate(${giro}deg)">${disco(q)}</div></div>
 <div class="hoja lado"><h1>El amigo invisible</h1><p class="cuantos">${o.length?`Quedan ${q.length} por salir`:`${q.length} en la ruleta. A quien le toque, ${conMoviles()?'abre su regalo':'escoge'}.`}</p><button class="btn big red" id="gira" data-prin>¡Girar!</button>${o.length?`<ol>${o.map(fila).join('')}</ol>`:''}${mandos()}</div></section>`;
 if(!fin){encaja();$('gira').onclick=girar}
}
/* una sola ventana para confirmar; Cancelar es lo que está marcado */
function pregunta(t,p,si,f){const d=$('seguro');d.innerHTML=`<h2>${t}</h2><p>${p}</p><div class="row"><button class="btn ghost" id="segno" autofocus>Cancelar</button><button class="btn red" id="segsi">${si}</button></div>`;$('segno').onclick=()=>d.close();$('segsi').onclick=()=>{d.close();f()};d.showModal()}
function girar(){
 if(girando||abierta||editando||lista.length<2)return;A();
 const n=lista.length,a=360/n,i=sorteo(n);girando=spinning=true;
 /* se apunta ya: recargar a media vuelta no da otra oportunidad */
 est.va=lista[i];apunta();document.querySelectorAll('#app button').forEach(b=>b.disabled=true);
 const w=$('wheel'),corto=quieto(),meta=-(i+.5)*a+(sorteo(1001)/1000-.5)*a*.7;w.getBoundingClientRect();
 giro+=(corto?0:2160)+((meta-giro)%360+360)%360;w.style.transform=`rotate(${giro}deg)`;spinTicks(n);
 let ya=false;const fin=()=>{if(ya)return;ya=true;clearTimeout(r);parar()},r=setTimeout(fin,corto?1100:6200);
 w.addEventListener('transitionend',e=>{if(e.target===w)setTimeout(fin,350)});
}
function parar(){const id=est.va;girando=spinning=false;est.va=null;sale(id)}
/* con móviles, la votación se abre a la vez que el anuncio y ya queda guardada: recargar no se la salta */
function sale(id){if(!est.sal.includes(id))est.sal.push(id);est.pant='';if(conMoviles())est.voto={x:id,k:++est.nr,fase:'votar',votos:{}};apunta();anuncia(id)}
function anuncia(id){
 const o=orden(),k=o.indexOf(id)+1,ult=k===vivos().length,c=$('carta');abierta=Date.now();
 c.innerHTML=`<div class="rayos"></div><p class="turno">${ult?'Y para terminar':k===1?(est.voto?'El primer regalo':'Escoge en primer lugar'):'Turno '+k}</p>${busto(id)}<h2>¡Te toca ${est.voto?'abrir':'escoger'}, <strong style="--l:${nombre(id).length+1}">${esc(nombre(id))}!</strong></h2><button class="btn big red" id="sigue">${est.voto?'¡A votar!':ult?'Ver el orden':'Seguir'}</button>`;
 c.dataset.id=id;c.hidden=false;$('sigue').onclick=sigue;$('sigue').focus({preventScroll:true});fanfare();if(!quieto())confetti(280)}
function sigue(){
 if(!abierta||Date.now()-abierta<700)return;const id=$('carta').dataset.id,q=quedan();abierta=0;
 if(!est.voto&&q.length===1&&q[0]!==id)return anuncia(q[0]);
 $('carta').hidden=true;pinta()}
/* devuelve a la ruleta al último; si solo quedara uno, saldría solo otra vez, así que vuelven dos */
function deshacer(){if(girando||abierta)return;const l=est.sal.filter(nombre),n=quedan().length?1:2,u=l.slice(-n);if(!u.length)return;
 const o=orden(),v=o.slice(o.indexOf(u[0])).map(nombre),hace=()=>{est.sal=est.sal.filter(x=>!u.includes(x));est.hechas=est.hechas.filter(r=>!u.includes(r.x));est.voto=null;est.pant='';apunta();pinta();toast(v.length>1?'Vuelven a la ruleta: '+v.join(' y '):v[0]+' vuelve a la ruleta')};
 if(est.voto||est.hechas.some(r=>u.includes(r.x)))pregunta('¿Deshacer la tirada?',`${v.map(esc).join(' y ')} ${v.length>1?'vuelven':'vuelve'} a la ruleta y se borran los votos de su regalo.`,'Deshacer',hace);else hace()}

/* la lista: una línea por personaje, para que cada nombre conserve su caricatura */
function escribe(){
 if(girando||abierta)return;editando=true;const hay=vivos().length>1;
 $('app').innerHTML=`<form class="hoja escribe" novalidate><h1>¿Quién entra en la ruleta?</h1><p>Un nombre por línea. Quien no participe, en blanco.</p><div class="lineas">${IDS.map((id,i)=>`<label>${busto(id)}<input maxlength="${LARGO}" autocomplete="off" spellcheck="false" enterkeyhint="next" aria-label="Nombre ${i+1}" value="${esc(nombre(id))}"></label>`).join('')}</div><p class="fallo" id="mal" role="alert"></p><p class="row"><button class="btn red">Guardar la lista</button>${hay&&fam.fijo?'<button type="button" class="btn ghost" id="deja">Dejarla como estaba</button>':''}</p></form>`;
 const f=document.querySelector('.escribe'),c=[...f.querySelectorAll('input')];c[0].focus();
 if($('deja'))$('deja').onclick=pinta;
 c.forEach((e,i)=>{e.onkeydown=k=>{if(k.key==='Enter'&&i<TOTAL-1&&!k.isComposing){k.preventDefault();c[i+1].focus();c[i+1].select()}};
  /* pegar una lista entera reparte los nombres desde esta línea */
  e.onpaste=k=>{const l=k.clipboardData.getData('text').split(/\r?\n|,/).map(x=>x.trim());while(l.length&&!l[l.length-1])l.pop();if(l.length<2)return;k.preventDefault();l.slice(0,TOTAL-i).forEach((x,j)=>c[i+j].value=x.slice(0,LARGO))}});
 f.onsubmit=k=>{k.preventDefault();const v=c.map(e=>e.value.trim()),ll=v.filter(Boolean),rep=ll.find((x,i)=>ll.findIndex(y=>y.toLowerCase()===x.toLowerCase())!==i);
  if(ll.length<2||rep){$('mal').textContent=rep?`${rep} está dos veces: añade algo para distinguirlos.`:'Hacen falta al menos dos nombres.';return}
  ponNombres(v);empieza()}}
function ponNombres(v){fam=lee('calo-familia')||{};IDS.forEach((id,i)=>{if(v[i])fam[id]=v[i];else delete fam[id]});fam.fijo=1;guarda('calo-familia',fam)}
/* enlace privado #familia=…: el mismo que entiende la tele (ponFamilia). Los nombres se quitan de la dirección */
function deEnlace(){const b=new URLSearchParams(location.hash.slice(1)).get('familia');if(location.hash)history.replaceState(null,'',location.pathname+location.search);if(b===null)return false;
 try{const l=new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))).split(',').map(x=>x.trim().slice(0,LARGO));if(l.length!==TOTAL||l.filter(Boolean).length<2)throw 0;ponNombres(l);return true}catch(e){toast('Ese enlace de la familia está incompleto');return false}}
/* si solo están los nombres de quienes ya han jugado, se enseña la lista para completarla antes de girar */
function empieza(){const n=vivos().length;if(n<2||n<TOTAL&&!fam.fijo)return escribe();if(est.va&&!nombre(est.va)){est.va=null;apunta()}pinta();if(est.va)parar()}
/* barra o Intro: el botón principal de cada pantalla; en otro botón o en una casilla hacen lo suyo */
function teclas(e){if(e.key!==' '&&e.key!=='Enter'||editando||document.querySelector('dialog[open]'))return;const f=document.activeElement;
 if(!abierta&&f&&f!==document.body&&!f.hasAttribute('data-prin')&&/^(BUTTON|A)$/.test(f.tagName)&&!f.disabled)return;
 e.preventDefault();if(e.repeat)return;if(abierta)return sigue();const p=document.querySelector('[data-prin]');if(p&&!p.disabled)p.click()}

/* ================= SALA: los móviles votan quién ha hecho cada regalo ================= */
const WEB='https://lfernandez0707.github.io/calo-sin-cansancio/amigo.html',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ',SALA=c=>'AMIGO-'+c; /* con prefijo: nunca coincide con una sala del juego */
const enlaceSala=()=>(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?WEB:location.href.split(/[?#]/)[0])+'#'+est.codigo;
let red=null,visto={},tEmite=0;
const sentados=()=>vivos().filter(p=>est.sit[p]),conMoviles=()=>!!est.codigo&&sentados().length>0,presente=p=>Date.now()-(visto[p]||0)<14000,sitioDe=d=>IDS.find(p=>est.sit[p]===d);
const ultima=()=>est.hechas[est.hechas.length-1],gastados=()=>est.hechas.filter(r=>r.real).map(r=>r.real);
/* a quién puede votar p: ni a sí mismo, ni a quien abre, ni a quien ya se ha descubierto */
const opciones=(p,x,g)=>vivos().filter(q=>q!==p&&q!==x&&!g.includes(q));
const votantes=()=>{const v=est.voto,g=gastados();return v?sentados().filter(p=>p!==v.x&&opciones(p,v.x,g).length&&(v.votos[p]||presente(p))):[]};
const acierta=(r,p)=>!!r.real&&p!==r.real&&r.votos[p]===r.real;
function puntos(){const t={};sentados().forEach(p=>t[p]=0);est.hechas.forEach(r=>Object.keys(r.votos||{}).filter(nombre).forEach(p=>t[p]=(t[p]||0)+(acierta(r,p)?1:0)));return t}
/* los empatados comparten puesto y el siguiente se salta: 1, 1, 3 */
function clasifica(){const t=puntos(),l=Object.keys(t).map(p=>({p,s:t[p]}));l.forEach(a=>a.n=1+l.filter(b=>b.s>a.s).length);return l.sort((a,b)=>a.n-b.n||nombre(a.p).localeCompare(nombre(b.p),'es'))}

/* lo que ven todos los móviles. Mientras se vota viaja qué voto ha llegado de cada uno (su número), nunca a quién */
function paquete(){const v=est.voto,r=ultima(),fin=!v&&!est.pant&&quedan().length<2&&est.hechas.some(x=>x.real),rev=!v&&r&&(est.pant==='rev'||est.pant==='tabla'||fin);
 return{t:'a',v:est.v=Math.max(est.v+1,Date.now()),nom:Object.fromEntries(vivos().map(p=>[p,nombre(p)])),sit:Object.fromEntries(sentados().map(p=>[p,[est.sit[p],presente(p)?1:0]])),
  fase:girando?'gira':v?v.fase:fin?'fin':rev&&est.pant==='rev'?'rev':'espera',k:v?v.k:rev?r.k:0,x:v?v.x:rev?r.x:'',ok:v?Object.fromEntries(Object.entries(v.votos).map(([p,o])=>[p,o.s])):{},gas:gastados(),rev:rev&&r.real?{real:r.real,votos:r.votos}:null,pt:puntos()}}
const yaEmite=()=>{clearTimeout(tEmite);tEmite=0;if(red)red.decir(paquete())};
function emite(){if(red&&!tEmite)tEmite=setTimeout(yaEmite,120)}
function oir(m){
 if(typeof m.d!=='string'||!/^[0-9a-f]{16}$/.test(m.d))return;const p=sitioDe(m.d);if(p)visto[p]=Date.now();
 if(m.t==='hola'){
  /* solo quien toca una cara coge el sitio (coge); el saludo de siempre no quita nada a nadie */
  if(m.coge&&m.coge!==p&&IDS.includes(m.coge)&&nombre(m.coge)&&(!est.sit[m.coge]||!presente(m.coge))){if(p)levanta(p);est.sit[m.coge]=m.d;visto[m.coge]=Date.now();apunta()}
  if(m.coge||m.ya)emite()}
 else if(m.t==='sale'&&p){levanta(p);apunta()}
 else if(m.t==='voto'&&p){const v=est.voto,ya=v&&v.votos[p];
  if(v&&v.fase==='votar'&&m.k===v.k&&p!==v.x&&Number.isFinite(m.s)&&(!ya||m.s>ya.s)&&(m.a==='-'||opciones(p,v.x,gastados()).includes(m.a))){v.votos[p]={a:m.a,s:m.s};apunta()}else emite()}
 refresca()}
function levanta(p){delete est.sit[p];if(est.voto)delete est.voto.votos[p]}
let latiendo=false;
async function enlazar(){if(red||!est.codigo)return;IDS.forEach(p=>visto[p]=Date.now());
 try{red=await conectar(SALA(est.codigo),true,oir,()=>{refresca();emite()})}catch(e){toast('Este navegador no puede abrir la sala de móviles');return}
 if(!latiendo){latiendo=true;setInterval(()=>{yaEmite();refresca()},3000);setInterval(()=>red.renovar(sentados().some(presente)?20000:1e9),10000)}emite()}
function abreSala(){if(girando||abierta)return;A();if(!est.codigo)est.codigo=Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>LETRAS[b%24]).join('');est.pant='sala';apunta();enlazar();pinta()}
/* lo que cambia solo, sin repintar la pantalla ni mover el foco */
function refresca(){const d=$('dentro'),c=$('cuenta'),n=$('nmov');if(n)n.textContent=sentados().length;
 if($('red'))$('red').textContent=red&&red.vivo()?'':'Conectando…';
 if(d){const h=sentados().map(p=>`<li class="${presente(p)?'':'lejos'}">${busto(p)}<span>${esc(nombre(p))}</span></li>`).join('')||'<li class="nadie">Aún no ha entrado nadie</li>';if(d.dataset.h!==h){d.dataset.h=h;d.innerHTML=h}}
 if(c&&est.voto){const v=votantes(),y=v.filter(p=>est.voto.votos[p]).length,h=`<b>${y}</b> de ${v.length}`;if(c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h}const f=$('faltan');f.textContent=!v.length?'Nadie puede votar ahora mismo':y===v.length?'¡Ya han votado todos!':'votos recibidos'}}

/* ---- pantallas de la tele ---- */
function pSala(){const u=enlaceSala(),v=est.voto;
 $('app').innerHTML=`<section class="hoja salam"><h1>¿Quién ha hecho cada regalo?</h1><div class="dos"><div class="qrbox" id="qr"></div><div><p class="q2">Escanead con el móvil y tocad vuestra cara.</p><p>o entrad en <b>${esc(u.replace(/^https?:\/\//,''))}</b></p><p>Cuando la ruleta diga a quién le toca abrir, cada uno vota en secreto quién le ha hecho el regalo. Acertar suma 1.</p><p class="status" id="red"></p></div></div><ul class="gente" id="dentro"></ul><p class="row"><button class="btn red" id="aruleta" data-prin>${v?'Volver a la votación':'A la ruleta'}</button></p></section>`;
 new QRCode($('qr'),{text:u,width:420,height:420,colorDark:'#221c15',colorLight:'#ffffff'});$('aruleta').onclick=()=>{A();est.pant='';apunta();pinta()};refresca()}
function pVota(){const x=est.voto.x;
 $('app').innerHTML=`<section class="hoja vota"><div class="quien">${busto(x)}</div><div><h1>¿Quién le ha hecho el regalo a ${esc(nombre(x))}?</h1><p class="q2">Votad en secreto en el móvil. Podéis cambiar hasta el cierre.</p><p class="cuenta"><span id="cuenta"></span> <small id="faltan"></small></p><p>Quien lo haya regalado, que vote también, para no delatarse: ese voto no suma.</p><p class="row"><button class="btn big red" id="cierra" data-prin>Cerrar la votación</button></p><p class="row mandos">${boton('salta','Saltar esta votación')}${boton('atras','Deshacer la tirada')}${boton('movs','Móviles: <span id="nmov"></span>')}${est.hechas.some(r=>r.real)?boton('fallos','Corregir un regalo'):''}</p></div></section>`;
 const cierra=()=>{if(est.voto){est.voto.fase='quien';apunta();pinta()}};
 $('cierra').onclick=()=>{A();const f=votantes().filter(p=>!est.voto.votos[p]).length;f?pregunta('¿Cerrar ya?',f===1?'Falta un voto.':`Faltan ${f} votos.`,'Cerrar la votación',cierra):cierra()};$('salta').onclick=saltar;refresca()}
const saltar=()=>pregunta('¿Saltar esta votación?','Este regalo no dará puntos a nadie y se sigue con la ruleta.','Saltar',()=>{const v=est.voto;if(!v)return;est.hechas.push({x:v.x,k:v.k,salto:1});est.voto=null;avanza()});
/* las caras para tocar quién era; pulsa() recibe la elegida */
const caras=(x,g)=>`<div class="caras">${vivos().map(p=>`<button data-p="${p}" class="${g.includes(p)?'gris':''}"${p===x?' disabled':''}>${busto(p)}<span>${esc(nombre(p))}</span></button>`).join('')}</div>`;
function pQuien(){const v=est.voto,g=gastados();
 $('app').innerHTML=`<section class="hoja elige"><h1>¿Quién era de verdad?</h1><p class="q2">Votación cerrada. Tocad a quien le ha hecho el regalo a ${esc(nombre(v.x))}.</p>${caras(v.x,g)}<p class="row mandos">${boton('reabre','Volver a abrir la votación')}${boton('salta','Saltar esta votación')}${boton('fallos','Corregir un regalo',!g.length)}</p></section>`;
 $('reabre').onclick=()=>{v.fase='votar';apunta();pinta()};$('salta').onclick=saltar;
 document.querySelectorAll('.caras button').forEach(b=>b.onclick=()=>{const p=b.dataset.p,ya=est.hechas.find(r=>r.real===p);if(ya){toast(`${nombre(p)} ya salió con el regalo de ${nombre(ya.x)}. Si no era así, corregid ese primero.`);return}
  est.hechas.push({x:v.x,k:v.k,real:p,votos:Object.fromEntries(Object.entries(v.votos).filter(([,o])=>o.a!=='-').map(([q,o])=>[q,o.a]))});est.voto=null;est.pant='rev';apunta();pinta();fanfare();if(!quieto())confetti(200)})}
function pRev(){const r=ultima(),vs=Object.keys(r.votos||{}).filter(nombre).sort((a,b)=>acierta(r,b)-acierta(r,a)||IDS.indexOf(a)-IDS.indexOf(b)),n=vs.filter(p=>acierta(r,p)).length,ult=!quedan().length;
 $('app').innerHTML=`<section class="hoja revela"><div class="quien">${busto(r.real)}</div><div><p class="q2">El regalo de ${esc(nombre(r.x))} era de…</p><h1 class="gran" style="--l:${nombre(r.real).length+2}">¡${esc(nombre(r.real))}!</h1><p class="q2">${!vs.length?'Nadie ha votado.':n?n===1?'Una persona ha acertado.':`Han acertado ${n}.`:'¡No lo ha acertado nadie!'}</p><ul class="votos">${vs.map(p=>`<li class="${acierta(r,p)?'si':''}"><b>${esc(nombre(p))}</b> <span>${p===r.real?'no suma':esc(nombre(r.votos[p]))}</span>${acierta(r,p)?'<i>+1</i>':''}</li>`).join('')}</ul><p class="row"><button class="btn red" id="sigrev" data-prin>${ult?'¡Al podio!':'Clasificación'}</button>${boton('dehaz','Me he equivocado: deshacer')}</p></div></section>`;
 $('sigrev').onclick=()=>{A();if(ult)return avanza();est.pant='tabla';apunta();pinta()};
 $('dehaz').onclick=()=>{est.hechas.pop();est.voto={x:r.x,k:r.k,fase:'quien',votos:Object.fromEntries(Object.entries(r.votos).map(([p,a])=>[p,{a,s:1}]))};est.pant='';apunta();pinta()}}
const filaP=c=>`<li class="${c.n===1&&c.s?'lider':''}"><b>${c.n}</b>${busto(c.p)}<span>${esc(nombre(c.p))}</span><i>${c.s}</i></li>`;
function pTabla(){$('app').innerHTML=`<section class="hoja final tabla"><h1>El que mejor adivina</h1><ol>${clasifica().map(filaP).join('')}</ol><p class="row"><button class="btn big red" id="sigtab" data-prin>${quedan().length===1?'El último regalo':'A la ruleta'}</button></p><p class="row mandos">${boton('fallos','Corregir un regalo')}</p></section>`;$('sigtab').onclick=()=>{A();avanza()}}
/* al acabar una ronda: si solo queda uno, sale solo, también con su votación */
function avanza(){est.pant='';const q=quedan();if(q.length===1&&conMoviles())return sale(q[0]);apunta();pinta();if(!q.length&&est.hechas.some(r=>r.real)){fanfare();if(!quieto())confetti(320)}}
function pPodio(){const l=clasifica(),alto=l.filter(c=>c.s&&c.n<4),col=n=>{const g=alto.filter(c=>c.n===n);return g.length?`<div class="col p${n}${g.length>2?' varios':''}"><div class="cs">${g.map(c=>`<figure>${busto(c.p)}<figcaption>${esc(nombre(c.p))}</figcaption></figure>`).join('')}</div><div class="blk"><b>${n}</b><span>${g[0].s} ${g[0].s===1?'acierto':'aciertos'}</span></div></div>`:''};
 $('app').innerHTML=`<section class="mesa finalm"><div class="podioa">${alto.length?col(2)+col(1)+col(3):'<p class="nada">Nadie ha acertado ni uno. ¡Qué bien guardáis los secretos!</p>'}</div><div class="hoja lado"><h1>El que mejor adivina</h1><ol>${l.map(filaP).join('')}</ol>${mandos()}</div></section>`}
/* corregir quién regaló a quién en cualquier ronda ya revelada */
function corregir(){const d=$('seguro'),l=est.hechas.filter(r=>r.real&&nombre(r.x)&&nombre(r.real));if(!l.length)return;
 d.innerHTML=`<h2>¿Qué regalo está mal?</h2><div class="rondas">${l.map((r,i)=>`<button class="btn sm ghost" data-i="${i}">${esc(nombre(r.x))}: se lo hizo ${esc(nombre(r.real))}</button>`).join('')}</div><p class="row"><button class="btn sm" id="segno">Cerrar</button></p>`;
 $('segno').onclick=()=>d.close();d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const r=l[b.dataset.i];
  d.innerHTML=`<h2>¿Quién le hizo el regalo a ${esc(nombre(r.x))}?</h2>${caras(r.x,gastados().filter(p=>p!==r.real))}<p class="fallo" id="choca" role="alert"></p><p class="row"><button class="btn sm" id="segno">Cancelar</button></p>`;$('segno').onclick=()=>d.close();
  d.querySelectorAll('.caras button').forEach(c=>c.onclick=()=>{const p=c.dataset.p,otra=l.find(q=>q!==r&&q.real===p);
   if(otra&&otra.x===r.real){$('choca').textContent=`${nombre(p)} ya sale con el regalo de ${nombre(otra.x)}. Corregid ese primero.`;return}
   if(otra)otra.real=r.real;r.real=p;d.close();apunta();pinta();toast(otra?`Cambiados: ${nombre(r.x)} y ${nombre(otra.x)}`:'Corregido. Los puntos ya están al día')})});
 if(!d.open)d.showModal()}

/* una sola pestaña lleva la ruleta: si no, cada una guardaría encima de la otra */
const candado=roba=>new Promise(ok=>{if(!navigator.locks)return ok(true);let mio=false;navigator.locks.request('calo-amigo',roba?{steal:true}:{ifAvailable:true},l=>{ok(!!l);if(l){mio=true;return new Promise(()=>{})}}).catch(()=>{if(mio)location.reload();else ok(false)})});
async function abreTele(roba){
 let mia=false;for(let i=0;i<8&&!(mia=await candado(roba));i++)await new Promise(f=>setTimeout(f,250));
 if(!mia){$('app').innerHTML='<section class="hoja escribe"><h1>La ruleta ya está en otra pestaña</h1><p>Solo una puede llevarla. Si la traes aquí, la otra se para.</p><p class="row"><button class="btn red" id="trae">Seguir aquí</button></p></section>';$('trae').onclick=()=>abreTele(true);return}
 leeEstado();deEnlace();fam=lee('calo-familia')||{};addEventListener('keydown',teclas);addEventListener('hashchange',()=>{if(CODIGO.test(location.hash))location.reload();else if(location.hash&&!girando&&!abierta&&deEnlace())empieza()});
 enlazar();empieza();if(document.fonts)document.fonts.load('10px Chango').then(encaja,()=>{});despierta();document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()})}
async function despierta(){try{await navigator.wakeLock.request('screen')}catch(e){}}

/* ================= MÓVIL: tocar quién eres y votar ================= */
let E=null,D='',ultT=0,mio=null,coge='',nace=Date.now(),mPaso='',renueva=0;
const yo=()=>E&&Object.keys(E.sit).find(p=>E.sit[p][0]===D)||'',nom=p=>esc(E.nom[p]||''),mandaM=o=>red&&red.decir({...o,d:D});
async function abreMovil(c){
 document.body.className='enmovil amov';try{D=localStorage.getItem('calo-amigo-disp')||''}catch(e){}if(!/^[0-9a-f]{16}$/.test(D)){D=azar(8);try{localStorage.setItem('calo-amigo-disp',D)}catch(e){}}
 mio=lee('calo-amigo-voto');if(mio&&mio.c!==c)mio=null;addEventListener('hashchange',()=>location.reload());pintaM();
 try{red=await conectar(SALA(c),false,oirM,v=>{if(v)hola(1);avisoM()})}catch(e){$('app').innerHTML='<section class="hoja mov"><h2>No se puede conectar</h2><p>Abre el enlace en Chrome o Safari, con https.</p></section>';return}
 $('app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.soy){coge=b.dataset.soy;hola(1);pintaM()}
  else if(b.dataset.v){mio={c,k:E.k,a:b.dataset.v,s:Math.max(Date.now(),(E.ok[yo()]||0)+1),t:0};guarda('calo-amigo-voto',mio);try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}reenvia();pintaM()}
  else if(b.dataset.otro){coge='';mio=null;mandaM({t:'sale'})}});
 setInterval(()=>{hola();reenvia();avisoM();const t=Date.now();if(t-(ultT||nace)>9000&&t-renueva>12000){renueva=t;red.renovar(8000)}},2500);
 const vuelve=()=>{if(document.hidden)return;red.renovar(6000);hola(1);reenvia();despierta()};document.addEventListener('visibilitychange',vuelve);addEventListener('pageshow',e=>{if(e.persisted)vuelve()});addEventListener('online',vuelve);despierta()}
const hola=ya=>mandaM({t:'hola',ya:ya||!E?1:0,coge:coge||undefined});
/* el voto se repite hasta que la tele devuelve su número */
function reenvia(){if(!mio||!E||E.fase!=='votar'||mio.k!==E.k||!yo()||(E.ok[yo()]||0)>=mio.s||Date.now()-mio.t<1200)return;mio.t=Date.now();mandaM({t:'voto',k:mio.k,a:mio.a,s:mio.s})}
function oirM(m){
 if(m.t!=='a'||E&&m.v<=E.v)return;const antes=yo(),era=E;E=m;ultT=Date.now();const p=yo();
 if(coge){if(p===coge){coge='';toast('¡Dentro! Eres '+E.nom[p])}else if(E.sit[coge]&&E.sit[coge][1]){toast(E.nom[coge]+' ya está en otro móvil');coge=''}}
 else if(antes&&!p&&E.nom[antes]&&E.sit[antes])toast('Has seguido desde otro móvil');
 if(era&&era.fase==='votar'&&E.fase!=='votar'&&mio&&mio.k===era.k&&(E.k===era.k)&&(E.ok[p]||0)<mio.s&&E.fase==='quien')toast('Se ha cerrado antes de que llegara tu último voto');
 const paso=E.fase+E.k;if(era&&paso!==mPaso){if(E.fase==='votar'&&p!==E.x)try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}if(E.fase==='rev'&&E.rev&&p!==E.rev.real&&E.rev.votos[p]===E.rev.real&&!quieto())confetti(90);scrollTo(0,0)}mPaso=paso;
 pintaM();avisoM();reenvia()}
function avisoM(){const t=Date.now(),h=!navigator.onLine?'<b>Sin conexión a internet</b><span>Volverás a tu sitio en cuanto haya red.</span>':ultT&&t-ultT>9000?'<b>Reconectando con la tele…</b><span>Tu sitio y tus aciertos siguen guardados.</span>':!ultT&&t-nace>12000?'<b>La tele no responde</b><span>Comprueba que tiene la ruleta abierta.</span>':'';
 let e=$('mvaviso');if(!e){e=document.createElement('div');e.id='mvaviso';e.setAttribute('role','status');document.body.append(e)}if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;document.body.classList.toggle('mvcaido',!!h)}}
const puesto=p=>{const s=E.pt[p]||0,v=Object.values(E.pt);return[1+v.filter(x=>x>s).length,v.filter(x=>x===s).length>1,s]};
const aciertos=n=>n===1?'1 acierto':n+' aciertos';
function pintaM(){const p=yo();let h;
 if(!E)h='<section class="hoja mov"><h2>Conectando…</h2><p>La tele tiene que estar encendida, con la ruleta abierta.</p></section>';
 else if(!p)h=`<section class="hoja mov"><h2>¿Quién eres?</h2><p>${coge?`Entrando como ${nom(coge)}…`:'Toca tu cara para entrar.'}</p><div class="caras">${Object.keys(E.nom).map(q=>{const s=E.sit[q],o=s&&s[1];return `<button data-soy="${q}"${o?' disabled':''}${q===coge?' aria-pressed="true"':''}>${busto(q)}<span>${nom(q)}</span>${s?`<small>${o?'ya está dentro':'sin conexión: seguir aquí'}</small>`:''}</button>`}).join('')}</div></section>`;
 else{const f=E.fase,r=E.rev;let c;
  if(f==='votar'||f==='quien'){const ops=Object.keys(E.nom).filter(q=>q!==p&&q!==E.x),libre=ops.filter(q=>!E.gas.includes(q)),ack=E.ok[p]||0,mia=mio&&mio.k===E.k&&mio.s>=ack?mio:null,llego=mia&&ack>=mia.s;
   if(p===E.x)c='<h2>¡Es tu regalo!</h2><p>Te toca abrirlo. En esta ronda no votas: los demás intentan adivinar quién te lo ha hecho.</p>';
   else if(f==='quien')c=`<h2>Votación cerrada</h2><p>¿Quién le habrá hecho el regalo a ${nom(E.x)}? Mira la tele.</p>${mia&&mia.a!=='-'&&llego?`<p>Tu voto: <b>${nom(mia.a)}</b>.</p>`:''}`;
   else if(!libre.length)c='<h2>En esta no votas</h2><p>Eres la única persona que queda por descubrir. Disimula.</p>';
   else c=`<h2>¿Quién le ha hecho el regalo a ${nom(E.x)}?</h2><p class="envio ${llego?'bien':''}" role="status">${mia?llego?mia.a==='-'?'No votas en esta. Puedes cambiar de idea.':`Votado: ${nom(mia.a)}. Puedes cambiarlo.`:'Enviando…':ack?'Ya has votado desde otro móvil. Puedes cambiarlo.':'Toca una cara. Es secreto.'}</p><div class="caras">${ops.map(q=>{const g=E.gas.includes(q);return `<button data-v="${q}" class="${g?'gris':''}"${g?' disabled':''} aria-pressed="${!!mia&&mia.a===q}">${busto(q)}<span>${nom(q)}</span>${g?'<small>ya ha salido</small>':''}</button>`}).join('')}</div><p class="note">¿El regalo es tuyo? Vota igual, para no delatarte: ese voto no te suma.</p><button class="btn ghost" data-v="-" aria-pressed="${!!mia&&mia.a==='-'}">Prefiero no votar</button>`}
  else if(f==='rev'&&r){const a=r.votos[p];c=`<h2>Era de ${nom(r.real)}</h2><div class="solo">${busto(r.real)}</div><p class="q2">${p===r.real?'¡Te han descubierto! Tu voto en esta no sumaba.':p===E.x?'Ya sabes a quién dar las gracias.':a===r.real?'¡Has acertado! Sumas 1.':a?`Habías votado a ${nom(a)}.`:'En esta no has votado.'}</p>`}
  else if(f==='fin'){const[n,emp,s]=puesto(p);c=s?`<h2>${n===1?emp?'¡Empate en cabeza!':'¡Nadie adivina como tú!':`Has quedado en el puesto ${n}`}</h2><div class="solo">${busto(p)}</div><p class="q2">${aciertos(s)}${emp&&n>1?', con empate':''}.</p>`:'<h2>Ni un acierto</h2><p class="q2">El año que viene, más atención.</p>'}
  else c=`<h2>${f==='gira'?'¡Gira la ruleta!':'Mira la tele'}</h2><p>Cuando salga a quién le toca abrir, votarás aquí quién le ha hecho el regalo.</p>`;
  h=`<section class="hoja mov"><header class="mc">${busto(p)}<b>${nom(p)}</b><span>${aciertos(E.pt[p]||0)}</span></header>${c}${f==='espera'||f==='gira'?`<button class="btn sm ghost" data-otro="1">No soy ${nom(p)}</button>`:''}</section>`}
 const a=$('app');if(a.dataset.h!==h){a.dataset.h=h;a.innerHTML=h}}

const CODIGO=/^#[A-HJ-NP-Z]{4}$/i;
if(CODIGO.test(location.hash))abreMovil(location.hash.slice(1).toUpperCase());else abreTele();
