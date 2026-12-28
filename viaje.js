/* ================= EL VIAJE =================
   Juegos que duran tres días, sin tele. Las cuentas, en viaje-nucleo.js; cada juego, en el suyo (docs/viaje.md); la Gala, en viaje-gala.js;
   la conexión, en viaje-red.js. Este móvil guarda en calo-viaje: {cod, yo, todo:{persona:{id:apunte}}}. */
const GUARDA='calo-viaje',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ',WEBV='https://lfernandez0707.github.io/calo-sin-cansancio/';
let V=null,red=null,enLinea=false,vista='juegos',C=null,guardado=true;
const leeV=()=>{try{const v=JSON.parse(localStorage.getItem(GUARDA));return v&&/^[A-Z]{6}$/.test(v.cod)&&v.todo?v:null}catch(e){return null}};
const guardaV=()=>{try{localStorage.setItem(GUARDA,JSON.stringify(V));guardado=true}catch(e){if(guardado)toast('Este móvil no deja guardar. No cierres la página');guardado=false}};
const codDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
const nuevoCod=()=>Array.from(crypto.getRandomValues(new Uint32Array(6)),n=>LETRAS[n%LETRAS.length]).join('');
const nom=p=>esc(NOMBRES[p]||'Alguien'),carita=(p,c='')=>`<img class="cara ${c}" src="img/corto/g${+p+1}.webp?c=4" alt="">`;
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
const saca=()=>Viaje.cuenta(V.todo,V.cod,Date.now());
const hace=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'ahora':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:m<2880?'ayer':`hace ${Math.round(m/1440)} días`};
const pts=n=>`${n} ${Math.abs(n)===1?'punto':'puntos'}`;
/* se rellena al hacer los dibujos: los nombres de img/viaje */
const DIBUJOS=new Set('c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 r0 r1 r2 r3 r4 r5 r6 r7 r8 r9 j-album j-asesino j-mision maldicion j-reliquia j-maldito j-miente gala corona escudo reloj verdad trola secreto moneda n-juegos n-diario n-puntos n-gala n-foto n-calavera n-lupa n-megafono'.split(' ')),dib=n=>DIBUJOS.has(n)?`<img src="img/viaje/${n}.webp" alt="" loading="lazy">`:'';

/* ---- apuntar y juntar ---- */
/* adornos: no tocan las cuentas ni tapan los botones, y no salen si el móvil pide menos movimiento */
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function efecto(cl,h,ms=1300){if(quieto())return;const d=document.createElement('div');d.className='efecto '+cl;d.setAttribute('aria-hidden','true');d.innerHTML=h;document.body.append(d);setTimeout(()=>d.remove(),ms)}
/* los puntos nuevos salen volando del marcador; vistos = los que ya se han enseñado en este móvil */
let vistos=null,ultima='';
function marcador(){const s=document.querySelector('.yo strong');if(!s||!C)return;const n=C.pts[V.yo],quien=V.cod+V.yo,a=vistos&&vistos.quien===quien?vistos.n:n;vistos={quien,n};if(a===n||quieto())return;
 const b=document.createElement('em');b.className='vuela'+(n<a?' mal':'');b.setAttribute('aria-hidden','true');b.textContent=(n>a?'+':'−')+Math.abs(n-a);s.append(b);s.classList.add(n>a?'gana':'pierde')}
function apunta(k,x){
 const yo=V.yo,ma=(C.orden.find(o=>o.p===yo)||{ma:0}).ma,pt=C.pts[yo],e={i:id(),k,x,t:Date.now()};if(!Viaje.vale(e)){console.error('apunte malo',k,x);return 0}
 V.todo[yo][e.i]=e;guardaV();C=saca();if(red)red.manda(yo);
 const n=C.orden.find(o=>o.p===yo).ma,m=n>ma?Viaje.MALETA[n-1]:null;pinta();if(k==='asesino.muere')efecto('muerte',`<div>${dib('n-calavera')}<b>¡Fiambre!</b></div>`,1700);if(navigator.vibrate)navigator.vibrate(m?[60,40,120]:30);
 if(m&&!(V.pre||[]).includes(n)){V.pre=[...V.pre||[],n];guardaV();/* espera a que acabe la Gala o se cierre la ventana: taparía lo que se está destapando */const di=()=>{if(!V)return;if($('hoja').open||typeof Gala==='object'&&Gala.puesta())return setTimeout(di,900);premio(m,n-1)};setTimeout(di,900)};return C.pts[yo]-pt}
function deshaz(i){if(V.todo[V.yo]&&V.todo[V.yo][i])apunta('n.un',i)}
function llega(p,l){
 if(!V||!Viaje.GENTE.includes(p))return;const m=V.todo[p]||{};let n=0;for(const e of l.slice(0,3000))if(Viaje.vale(e)&&!m[e.i]){m[e.i]={i:e.i,k:e.k,x:e.x,t:e.t};n++}
 const nueva=!V.todo[p];V.todo[p]=m;if(!n&&!nueva)return;guardaV();C=saca();pinta()}
function conecta(){if(red)red.fin();enLinea=false;red=redViaje(V.cod,{todo:()=>V.todo,yo:()=>V&&V.yo,llega,estado:v=>{enLinea=v;const e=$('red');if(e)e.innerHTML=txtRed();else if(!('yo'in V))pinta()}})}
const txtRed=()=>enLinea?'<i class="ok"></i>Al día':'<i></i>Sin conexión. Puedes seguir jugando: se enviará solo';

/* ---- entrar ---- */
function entrada(aviso=''){
 $('abajo').hidden=true;document.body.className='fuera';const h=codDe(location.hash.slice(1));
 $('app').innerHTML=`<a class="atras" href="index.html">◀ Volver al juego</a><header class="cartel"><small>Destino</small><h1>Zaragoza</h1><p>Del 27 al 29. Crímenes, maldiciones y mentiras hasta la vuelta.</p></header>
 <section class="caja"><h2>Entrar en el viaje</h2><form id="une" novalidate><label for="cod">Escribe las 6 letras que te han pasado</label><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCDEF" value="${h}" aria-describedby="fallo"><p id="fallo" class="fallo" role="alert">${esc(aviso)}</p><button class="bt rojo">Entrar</button></form></section>
 <section class="caja nuevo"><p><b>¿Sois los primeros?</b> Que lo cree una sola persona.</p><button class="bt" id="crea">Crear el viaje</button></section>`;
 $('cod').oninput=e=>{const c=codDe(e.target.value);if(c!==e.target.value)e.target.value=c;$('fallo').textContent=''};
 $('une').onsubmit=e=>{e.preventDefault();const c=codDe($('cod').value);if(c.length<6){$('fallo').textContent='Son 6 letras. Míralas otra vez.';return}if(/[IO]/.test(c)){$('fallo').textContent='Las letras del viaje no llevan ni I ni O.';return}empieza(c,false)};
 $('crea').onclick=()=>empieza(nuevoCod(),true)}
function empieza(cod,mio){V={cod,mio,todo:{}};C=saca();history.replaceState(null,'','#'+cod);guardaV();conecta();pinta()}
function quien(){
 $('abajo').hidden=true;document.body.className='fuera';const n=Object.keys(V.todo).length;
 $('app').innerHTML=`<button class="atras" data-a="fuera">◀ Cambiar las letras</button><section class="caja"><h2>¿Quién eres?</h2><p>${V.mio?'Elige tu cara y luego pasa las letras a los demás.':n?`Ya ${n===1?'hay una persona':`hay ${n} personas`} en este viaje.`:enLinea?'Todavía no ha llegado nadie con estas letras. Si no es normal, repásalas: '+V.cod+'.':'Buscando a los demás…'}</p>
 <div class="caras">${Viaje.GENTE.map(p=>`<button data-a="soy" data-x="${p}" class="${V.todo[p]?'ya':''}">${carita(p)}<b>${nom(p)}</b>${V.todo[p]?'<small>Ya está</small>':''}</button>`).join('')}</div></section>`}
function soy(p){V.yo=p;if(!V.todo[p]){V.todo[p]={};const e={i:id(),k:'n.hola',x:0,t:Date.now()};V.todo[p][e.i]=e}guardaV();C=saca();red.manda(p);vista='juegos';pinta();scrollTo(0,0);if(V.mio)invita()}

/* ---- pantallas ---- */
const TABS=[['juegos','Juegos'],['noti','Diario'],['tabla','Puntos'],['gala','Gala']],destapado=new Set();
const DIAN=['día 1','día 2','día 3'],DIAS=['Domingo 27','Lunes 28','Martes 29'];let nuevasAhora=new Set();
function cabecera(){const y=C.orden.find(o=>o.p===V.yo),M=Viaje.MALETA,s=M[y.ma],a=y.ma?M[y.ma-1][0]:0;
 return`<header class="yo">${carita(V.yo)}<div><b>${nom(V.yo)}</b><span>${y.pos}.º de ${C.orden.length} · ${DIAN[C.d]}</span></div><strong>${y.pts}<small>${y.pts===1?'punto':'puntos'}</small></strong></header>
 <div class="camino" aria-hidden="true"><i style="width:${s?Math.max(4,(y.pts-a)/(s[0]-a)*100):100}%"></i></div><p class="sig">${s?`Te faltan ${pts(s[0]-y.pts)} para: <b>${s[1]}</b>`:'Tienes la maleta completa'}</p>`}
const solo=()=>C.orden.length<2?`<section class="caja aviso"><h2>Estás solo en el viaje</h2><p>Pasa estas letras a los demás: <b class="cod">${V.cod}</b></p><button class="bt" data-a="invita">Invitar</button></section>`:'';
/* el menú: los seis carteles a la vez, sin deslizar. Los que piden algo, encendidos */
function verJuegos(){return cabecera()+solo()+`<div class="juegos">${Viaje.JUEGOS.map(j=>{const t=j.tarjeta(C.est[j.id],C,V.yo);return`<button class="jg j-${j.id} ${t.toca?'toca':''}" data-a="abre" data-x="${j.id}"><span class="jd">${dib('j-'+j.id)}</span><b>${t.t}</b><small>${t.x}</small>${t.toca?'<i class="ya">¡Te toca!</i>':''}</button>`}).join('')}</div>${typeof Gala==='object'?Gala.aviso():''}`}
const verJuego=j=>cabecera()+`<div class="sube ${ultima===j.id?'':'nueva'}"><button class="atras" data-a="ve" data-x="juegos">◀ Todos los juegos</button><span>${dib('j-'+j.id)}</span></div>`+j.pantalla(C.est[j.id],C,V.yo);
/* ---- el Diario: un periódico. Portada con lo último, y debajo lo demás por días ---- */
let filtro='';const deQue=e=>e.k.split('.')[0],sinLeer=()=>C.publicas.filter(e=>e.p!==V.yo&&!(V.leidas||[]).includes(e.i));
const horaDe=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'});
function mentira(e){const ya=e.no.includes(V.yo);return e.p===V.yo?e.quita&&!e.fuera?`<button class="min" data-a="deshaz" data-x="${e.i}">Quitar</button>`:'':e.duda?`<button class="min duda ${ya?'sel':''}" data-a="${ya?'creo':'mentira'}" data-x="${e.i}" aria-pressed="${ya}">${dib('n-lupa')}¡Mentira!</button>`:''}
const pieDe=e=>e.fuera?'<b class="nulo">Anulado</b>':e.no.length?`<span>${e.no.map(nom).join(' y ')} no se lo cree</span>`:'';
const chapa=e=>e.pts&&!e.fuera?`<strong class="chapa ${e.pts<0?'mal':''}">${e.pts>0?'+':'−'}${Math.abs(e.pts)}</strong>`:'';
function noticia(e,nueva){return`<li class="j-${deQue(e)} ${e.fuera?'fuera':''} ${nueva?'nueva':''}"><span class="quien">${carita(e.p)}<i>${dib('j-'+deQue(e))}</i></span><div><p><b>${nom(e.p)}</b> ${e.html}.</p><small>${horaDe(e.t)}${pieDe(e)?' · '+pieDe(e):''}</small>${mentira(e)}</div>${chapa(e)}</li>`}
function portada(e){return`<article class="portada j-${deQue(e)} ${e.fuera?'fuera':''}"><div class="foto">${dib('j-'+deQue(e))}${carita(e.p)}</div><div><small>Última hora · ${hace(e.t)}</small><h3><b>${nom(e.p)}</b> ${e.html}</h3></div><div class="pie">${chapa(e)}${pieDe(e)}${mentira(e)}</div></article>`}
function verNoti(){
 const todas=C.publicas,nuevas=new Set(sinLeer().map(e=>e.i)),hay=new Set(todas.map(deQue)),l=todas.filter(e=>!filtro||deQue(e)===filtro).slice(0,60),dias=[...new Set(l.slice(1).map(e=>e.d))];
 if(nuevas.size){V.leidas=todas.map(e=>e.i).slice(0,600);guardaV();nuevasAhora=nuevas}
 const marca=e=>nuevasAhora.has(e.i);
 return`<section class="diario"><header><small>${DIAS[C.d]} de diciembre · Edición familiar</small><h2>La Gaceta del Cuñado</h2></header>
 ${todas.length?`<div class="filtro" role="group" aria-label="Ver solo un juego"><button data-a="filtra" data-x="" aria-pressed="${!filtro}">Todo</button>${Viaje.JUEGOS.map(j=>`<button class="j-${j.id}" data-a="filtra" data-x="${j.id}" aria-pressed="${filtro===j.id}" aria-label="${j.nombre}" ${hay.has(j.id)?'':'disabled'}>${dib('j-'+j.id)}</button>`).join('')}</div>`:''}
 ${l.length?portada(l[0])+dias.map(d=>`<h4>${d===C.d?'Hoy':d===C.d-1?'Ayer':DIAS[d]}</h4><ul class="noti">${l.slice(1).filter(e=>e.d===d).map(e=>noticia(e,marca(e))).join('')}</ul>`).join(''):`<div class="vacio">${dib('n-diario')}<p class="gran">Sin noticias todavía.</p><p>La primera portada puede ser tuya.</p><button class="bt rojo" data-a="ve" data-x="juegos">Ir a los juegos</button></div>`}
 ${l.some(e=>e.duda)?'<p class="nota">Si dos personas pulsan «¡Mentira!», no cuenta.</p>':''}</section>`}
function verTabla(){const M=Viaje.MALETA,y=C.orden.find(o=>o.p===V.yo);
 return cabecera()+`<section class="caja"><h2>Clasificación</h2><ol class="tabla">${C.orden.map(z=>`<li class="${z.p===V.yo?'el':''}"><i>${z.pos}</i>${carita(z.p)}<div><b>${nom(z.p)}</b><small>${C.hoy[z.p]>0?'+':''}${C.hoy[z.p]} hoy</small></div><strong>${z.pts}</strong></li>`).join('')}</ol></section>
 <section class="caja"><h2>Tu maleta</h2><p>Se llena sola al conseguir puntos.</p><div class="baul"><div class="maleta">${M.map(([n,t],i)=>`<div class="${i<y.ma?'si':''}"><span class="dib"><em>${n}</em>${dib('r'+i)}</span><b>${i<y.ma?t:pts(n)}</b></div>`).join('')}</div></div></section>
 <section class="caja"><h2>El viaje</h2><p>Letras: <b class="cod">${V.cod}</b></p><button class="bt" data-a="invita">Invitar a alguien</button><button class="min" data-a="cambia">No soy ${nom(V.yo)}</button><button class="min" data-a="sal">Salir del viaje</button></section>`}
const verGala=()=>(typeof Gala==='object'&&Gala.puesta()?'':cabecera())+(typeof Gala==='object'?Gala.pantalla():'<section class="caja"><h2>La Gala</h2><p>En la cena.</p></section>');
function pinta(){
 if(!V)return entrada();if(!('yo'in V))return quien();if(!C||!C.gente.includes(V.yo))C=saca();
 const j=Viaje.deJuego(vista),t=j?'juegos':vista;document.body.className='dentro'+(j?' en-'+j.id:'');
 /* si están escribiendo, no se les borra: se repinta al salir de la casilla */
 const f=document.activeElement;if(f&&f.closest&&f.closest('#app')&&/^(INPUT|TEXTAREA)$/.test(f.tagName)&&f.dataset.v===vista){f.addEventListener('blur',()=>setTimeout(pinta,200),{once:true});return}
 $('app').innerHTML=`<div class="barra"><a href="index.html">◀ Juego</a><span id="red">${txtRed()}</span></div>`+(j?verJuego(j):({juegos:verJuegos,noti:verNoti,tabla:verTabla,gala:verGala})[vista]());
 $('app').querySelectorAll('input,textarea').forEach(x=>x.dataset.v=vista);
 ultima=vista;marcador();const n=$('abajo');n.hidden=false;const sin=t==='noti'?0:sinLeer().length;n.innerHTML=TABS.map(([k,x])=>`<button data-a="ve" data-x="${k}" ${k===t?'aria-current="page"':''}><span class="ni">${dib('n-'+({noti:'diario',tabla:'puntos'}[k]||k))}${k==='noti'&&sin?`<i aria-hidden="true">${sin>9?'9+':sin}</i>`:k==='gala'&&typeof Gala==='object'&&Gala.toca()?'<i class="pun" aria-hidden="true"></i>':''}</span>${x}${k==='noti'&&sin?`<span class="oculto">, ${sin} sin leer</span>`:''}</button>`).join('')}

/* ---- ventanas ---- */
function abreHoja(h){const d=$('hoja');d.innerHTML=h;if(!d.open)d.showModal()}
const cierraHoja=()=>{const d=$('hoja');if(d.open)d.close()};
function pregunta(t,x,si,f){abreHoja(`<h2>${t}</h2><p>${x}</p><div class="dos"><button class="bt rojo" id="hsi">${si}</button><button class="bt" data-a="cierra">No</button></div>`);$('hsi').onclick=()=>{cierraHoja();f()}}
function premio([n,t],i){abreHoja(`<p class="cuenta">Has llegado a ${pts(n)}</p><div class="dib grande nace"><em>${n}</em>${dib('r'+i)}</div><h2>${t}</h2><p>Ya está en tu maleta.</p><button class="bt rojo" data-a="cierra">¡Bien!</button>`)}
const enlace=()=>`${WEBV}viaje.html#${V.cod}`,texto=()=>`¡Viaje a Zaragoza! Abre «El cuñado sabelotodo», toca «El viaje» y escribe estas letras: ${V.cod}`;
function invita(){V.mio=false;guardaV();abreHoja(`<h2>Pasa las letras</h2><p class="cod grande">${V.cod}</p><p>Cada uno abre el juego en su móvil, toca <b>El viaje</b> y las escribe. También vale el enlace.</p><div class="dos"><button class="bt rojo" data-a="manda">Enviar</button><button class="bt" data-a="cierra">Listo</button></div>`)}
async function manda(){const t=texto();if(navigator.share)try{await navigator.share({text:t,url:enlace()});return}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t+'\n'+enlace());toast('Copiado. Pégalo en el grupo')}catch(e){toast('No se ha podido copiar. Dicta las letras')}}
function elige(t,x,l,f){abreHoja(`<h2>${t}</h2><p>${x}</p><div class="caras">${l.map(p=>`<button data-el="${p}">${carita(p)}<b>${nom(p)}</b></button>`).join('')}</div><button class="bt" data-a="cierra">Cancelar</button>`);$('hoja').querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{cierraHoja();f(+b.dataset.el)})}
/* lo secreto: tapado hasta que se toca, y otra vez al cambiar de pantalla */
const tapa=(k,h,t='Tócalo para verlo')=>destapado.has(k)?h+`<button class="min" data-a="oculta" data-x="${k}">Esconder</button>`:`<button class="sobre" data-a="destapa" data-x="${k}">${dib('secreto')}<span>${t}</span><small>Que no mire nadie</small></button>`;
const U={efecto,apunta,deshaz,pregunta,elige,hoja:abreHoja,cierra:cierraHoja,toast,cara:carita,nom,dib,tapa,pinta,esc,ve:x=>HAZ.ve(x)};

const HAZ={
 filtra:x=>{filtro=x;pinta()},
 ve:x=>{if(vista==='noti'&&x!=='noti'){nuevasAhora=new Set();filtro=''}vista=x;if(typeof Gala==='object')Gala.sal();destapado.clear();if(document.activeElement)document.activeElement.blur();pinta();scrollTo(0,0)},cierra:cierraHoja,invita,manda,
 fuera:()=>{if(red)red.fin();red=null;V=null;localStorage.removeItem(GUARDA);history.replaceState(null,'',location.pathname);entrada()},
 soy:x=>{const p=+x;V.todo[p]?pregunta(`¿Eres ${nom(p)}?`,'Ya hay un móvil con esta cara. Dile que sí solo si has cambiado de móvil: seguirás con sus puntos.','Sí, soy yo',()=>soy(p)):soy(p)},
 cambia:()=>pregunta('¿Cambiar de persona?',`Los puntos de ${nom(V.yo)} no se borran.`,'Cambiar',()=>{delete V.yo;guardaV();pinta();scrollTo(0,0)}),
 sal:()=>pregunta('¿Salir del viaje?',`Para volver necesitarás las letras ${V.cod}.${enLinea?'':' Ahora no hay conexión: lo último que hayas hecho se puede perder.'}`,'Salir',()=>HAZ.fuera()),
 abre:x=>HAZ.ve(x),destapa:x=>{destapado.add(x);pinta()},oculta:x=>{destapado.delete(x);pinta()},
 deshaz:x=>pregunta('¿Quitarlo?','Se restan los puntos que te dio.','Quitar',()=>deshaz(x)),
 mentira:x=>{apunta('n.no',x)},creo:x=>{const e=Object.values(V.todo[V.yo]).filter(e=>e.k==='n.no'&&e.x===x&&!Object.values(V.todo[V.yo]).some(u=>u.k==='n.un'&&u.x===e.i));e.forEach(u=>deshaz(u.i))},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[g,k]=b.dataset.a.split('.'),j=k&&Viaje.deJuego(g);if(j)j.haz[k](b.dataset.x,C.est[g],C,V.yo);else if(k&&g==='gala')Gala.haz[k](b.dataset.x);else if(HAZ[g])HAZ[g](b.dataset.x)});
$('hoja').addEventListener('click',e=>{if(e.target===$('hoja'))cierraHoja()});
/* al volver a la app se reconecta, y si ha cambiado el día salen los retos nuevos */
const despierta=()=>{if(document.hidden||!V)return;if(red)red.despierta();if('yo'in V&&C){const d=C.d+'/'+C.cerrados;C=saca();if(d!==C.d+'/'+C.cerrados){destapado.clear();pinta()}}};
document.addEventListener('visibilitychange',despierta);addEventListener('online',despierta);setInterval(despierta,60000);
/* dos ventanas del mismo móvil: se juntan */
addEventListener('storage',e=>{if(e.key!==GUARDA||!V)return;const o=leeV();if(o&&o.cod===V.cod)for(const p in o.todo)llega(+p,Object.values(o.todo[p]))});
addEventListener('DOMContentLoaded',()=>{const h=codDe(location.hash.slice(1)),o=leeV();
 if(o&&(!h||h===o.cod||h.length<6)){V=o;C=saca();conecta();return pinta()}
 if(o&&h.length===6){entrada();$('cod').value=h;$('une').onsubmit=e=>{e.preventDefault();const c=codDe($('cod').value);if(c.length===6&&!/[IO]/.test(c))pregunta('¿Cambiar de viaje?',`Este móvil ya está en el viaje ${o.cod}.`,'Cambiar',()=>empieza(c,false))};V=null;return}
 entrada()});
