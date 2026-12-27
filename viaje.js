/* ================= EL VIAJE =================
   Juegos que duran tres días, sin tele. Las cuentas, en viaje-nucleo.js; cada juego, en el suyo (docs/viaje.md); la Gala, en viaje-gala.js;
   la conexión, en viaje-red.js. Este móvil guarda en calo-viaje: {cod, yo, todo:{persona:{id:apunte}}}. */
const GUARDA='calo-viaje',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ',WEBV='https://lfernandez0707.github.io/calo-sin-cansancio/';
let V=null,red=null,enLinea=false,vista='juegos',C=null,guardado=true;
const leeV=()=>{try{const v=JSON.parse(localStorage.getItem(GUARDA));return v&&/^[A-Z]{6}$/.test(v.cod)&&v.todo?v:null}catch(e){return null}};
const guardaV=()=>{try{localStorage.setItem(GUARDA,JSON.stringify(V));guardado=true}catch(e){if(guardado)toast('Este móvil no deja guardar. No cierres la página');guardado=false}};
const codDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
const nuevoCod=()=>Array.from(crypto.getRandomValues(new Uint32Array(6)),n=>LETRAS[n%LETRAS.length]).join('');
const nom=p=>esc(NOMBRES[p]||'Alguien'),carita=(p,c='')=>`<img class="cara ${c}" src="img/corto/g${+p+1}.webp?c=9" alt="">`;
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
const saca=()=>Viaje.cuenta(V.todo,V.cod,Date.now());
const hace=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'ahora':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:m<2880?'ayer':`hace ${Math.round(m/1440)} días`};
const pts=n=>`${n} ${Math.abs(n)===1?'punto':'puntos'}`;
/* se rellena al hacer los dibujos: los nombres de img/viaje */
const DIBUJOS=new Set('c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 r0 r1 r2 r3 r4 r5 r6 r7 r8 r9 j-album j-asesino j-mision maldicion j-reliquia j-maldito j-miente j-golf gala corona escudo reloj verdad trola secreto moneda'.split(' ')),dib=n=>DIBUJOS.has(n)?`<img src="img/viaje/${n}.webp" alt="" loading="lazy">`:'';

/* ---- apuntar y juntar ---- */
/* calla: no lo celebra; ya lo hará el juego cuando se vea el resultado (U.celebra con las cuentas de antes) */
function apunta(k,x,calla){
 const yo=V.yo,pt=C.pts[yo],e={i:id(),k,x,t:Date.now()};if(!Viaje.vale(e)){console.error('apunte malo',k,x);return 0}
 V.todo[yo][e.i]=e;guardaV();const vieja=C;C=saca();if(red)red.manda(yo);
 pinta();if(navigator.vibrate)navigator.vibrate(30);if(!calla)fiesta(vieja);return C.pts[yo]-pt}
/* lo que ganas tú: el cartel y, si has llegado a otro escalón, lo de la maleta */
function fiesta(v){celebra(v,true);const ma=p=>Viaje.MALETA.filter(m=>m[0]<=p).length,n=ma(C.pts[V.yo]),m=n>ma(v.pts[V.yo]||0)?Viaje.MALETA[n-1]:null;
 if(m&&v.cerrados===C.cerrados&&!(V.pre||[]).includes(n)){if(navigator.vibrate)navigator.vibrate([60,40,120]);V.pre=[...V.pre||[],n];guardaV();setTimeout(()=>{if(!$('hoja').open)premio(m,n-1)},900)}}
function deshaz(i){if(V.todo[V.yo]&&V.todo[V.yo][i])apunta('n.un',i)}
function llega(p,l){
 if(!V||!Viaje.GENTE.includes(p))return;const m=V.todo[p]||{};let n=0;for(const e of l.slice(0,3000))if(Viaje.vale(e)&&!m[e.i]){m[e.i]={i:e.i,k:e.k,x:e.x,t:e.t};n++}
 const nueva=!V.todo[p];V.todo[p]=m;if(!n&&!nueva)return;guardaV();const vieja=C;C=saca();pinta();celebra(vieja,false)}
/* lo que se nota al cambiar los puntos: la cifra sube, un cartel dice a quién adelantas y suena. Al cerrarse el día no, que lo cuenta la Gala */
let cartelT;
function celebra(v,mio){
 if(!v||!('yo'in V)||!(V.yo in v.pts)||v.cerrados!==C.cerrados||v.d!==C.d)return;const yo=V.yo,d=C.pts[yo]-v.pts[yo],otros=C.gente.filter(p=>p!==yo&&v.gente.includes(p)),pasa=otros.filter(p=>v.pts[p]>=v.pts[yo]&&C.pts[p]<C.pts[yo]&&C.pts[p]>0),me=otros.filter(p=>v.pts[p]<=v.pts[yo]&&C.pts[p]>C.pts[yo]&&C.pts[yo]>0),y=l=>l.map(nom).join(' y ');
 if(!d&&!me.length)return;let x=pasa.length&&d>0?`Adelantas a ${y(pasa)}`:me.length?`${y(me)} te ${me.length>1?'adelantan':'adelanta'}`:'';if(!d&&!x)return;
 const e=$('mas');e.className='';e.innerHTML=(d?`<b class="${d<0?'mal':''}">${d>0?'+':'−'}${Math.abs(d)}</b>`:'')+(x?`<span>${x}</span>`:'');void e.offsetWidth;e.className='on';clearTimeout(cartelT);cartelT=setTimeout(()=>e.className='',2300);
 if(d>0){sube(v.pts[yo],C.pts[yo]);if(mio||d>1)[659,784,988].forEach((f,i)=>tone(f,.18,'triangle',.13,i*.08));if(pasa.length||d>=9)confetti(pasa.length?140:60)}else if(d<0&&!mio)tone(196,.35,'triangle',.14)}
function sube(a,b){const e=document.querySelector('.yo strong');if(!e||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const n=e.firstChild,t0=performance.now(),paso=t=>{if(!n.isConnected)return;const k=Math.min(1,(t-t0)/600);n.nodeValue=Math.round(a+(b-a)*k);if(k<1)requestAnimationFrame(paso)};e.classList.add('bota');requestAnimationFrame(paso)}
function conecta(){if(red)red.fin();enLinea=false;red=redViaje(V.cod,{todo:()=>V.todo,yo:()=>V&&V.yo,llega,estado:v=>{enLinea=v;const e=$('red');if(e)e.innerHTML=txtRed();else if(!('yo'in V))pinta()}})}
const txtRed=()=>enLinea?'<i class="ok"></i>Al día':'<i></i>Sin conexión. Puedes seguir jugando: se enviará solo';

/* ---- entrar ---- */
function entrada(aviso=''){
 $('abajo').hidden=true;document.body.className='fuera';const h=codDe(location.hash.slice(1));
 $('app').innerHTML=`<a class="atras" href="index.html">◀ Volver al juego</a><header class="cartel"><small>Destino</small><h1>Zaragoza</h1><p>Del 27 al 29. Crímenes, maldiciones y mentiras hasta la vuelta.</p></header>
 <section class="caja"><h2>Entrar en el viaje</h2><form id="une" novalidate><label for="cod">Escribe las 6 letras que te han pasado</label><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCDEF" value="${h}" aria-describedby="fallo"><p id="fallo" class="fallo" role="alert">${esc(aviso)}</p><button class="bt rojo">Entrar</button></form></section>
 <section class="caja"><h2>¿Sois los primeros?</h2><p>Solo una persona crea el viaje. Después pasa las letras a los demás.</p><button class="bt" id="crea">Crear el viaje</button></section>`;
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
const DIAN=['día 1','día 2','día 3'];
function cabecera(){const y=C.orden.find(o=>o.p===V.yo),M=Viaje.MALETA,s=M[y.ma],a=y.ma?M[y.ma-1][0]:0;
 return`<header class="yo">${carita(V.yo)}<div><b>${nom(V.yo)}</b><span>${y.pos}.º de ${C.orden.length} · ${DIAN[C.d]}</span></div><strong>${y.pts}<small>${y.pts===1?'punto':'puntos'}</small></strong></header>
 <div class="camino" aria-hidden="true"><i style="width:${s?Math.max(4,(y.pts-a)/(s[0]-a)*100):100}%"></i></div><p class="sig">${s?`Te faltan ${pts(s[0]-y.pts)} para: <b>${s[1]}</b>`:'Tienes la maleta completa'}${rival(y)}</p>`}
/* a quién tienes delante, o detrás si vas en cabeza */
function rival(y){const l=C.orden,i=l.indexOf(y),a=l.filter(z=>z.pts>y.pts).pop(),b=l.filter(z=>z!==y)[0];return a?` · A ${pts(a.pts-y.pts)} de <b>${nom(a.p)}</b>`:b&&y.pts>b.pts?` · Le sacas ${y.pts-b.pts} a <b>${nom(b.p)}</b>`:b&&y.pts?` · Empatas con <b>${nom(b.p)}</b>`:''}
const solo=()=>C.orden.length<2?`<section class="caja aviso"><h2>Estás solo en el viaje</h2><p>Pasa estas letras a los demás: <b class="cod">${V.cod}</b></p><button class="bt" data-a="invita">Invitar</button></section>`:'';
/* lo que ha hecho el resto y aún no se ha visto en este móvil. V.leido: las noticias ya vistas */
const nuevas=()=>C.publicas.filter(e=>e.p!==V.yo&&!V.leido.includes(e.i));
function leidas(){const l=C.publicas.map(e=>e.i);if(l.some(i=>!V.leido.includes(i))){V.leido=l;guardaV()}}
const novedades=()=>{const l=nuevas();return l.length?`<section class="caja nuevo"><h2>${l.length===1?'Ha pasado algo':`Han pasado ${l.length} cosas`}</h2><ul class="noti">${l.slice(0,3).map(e=>`<li class="${e.fuera?'fuera':''}">${carita(e.p)}<div><p><b>${nom(e.p)}</b> ${e.html}.</p><small>${hace(e.t)}</small></div></li>`).join('')}</ul><div class="dos"><button class="bt" data-a="ve" data-x="noti">Ver el diario</button><button class="bt" data-a="visto">Vale</button></div></section>`:''};
function verJuegos(){const l=Viaje.JUEGOS.filter(j=>!j.oculto).map(j=>[j,j.tarjeta(C.est[j.id],C,V.yo)]),si=l.filter(x=>x[1].toca),no=l.filter(x=>!x[1].toca),pon=l=>`<div class="juegos">${l.map(([j,t])=>{return`<button class="jg j-${j.id} ${t.toca?'toca':''}" data-a="abre" data-x="${j.id}"><span class="jd">${dib('j-'+j.id)}</span><span><b>${t.t}</b><small>${t.x}</small></span></button>`}).join('')}</div>`;
 return cabecera()+solo()+Gala.aviso()+(si.length?`<h2 class="tit">Te toca</h2>${pon(si)}`:'')+novedades()+(no.length?`<h2 class="tit">Cuando quieras</h2>${pon(no)}`:'')+`<section class="caja">${reglas('viaje',{pasos:['Juega a lo que quieras durante el día. Lo de <b>«Te toca»</b> es lo que te espera a ti.','Los puntos salen al momento, pero los secretos se guardan.','En la cena, <b>la Gala</b>: un móvil lo destapa todo y sale el Cuñado del Día.','El 29, quien más puntos lleve es el <b>Cuñado de Zaragoza</b>.'],ojo:['Sin cobertura se juega igual: se envía solo al volver.','Si algo del diario no te lo crees, pulsa «¡Mentira!». Con dos, no cuenta.']},'Cómo va el viaje')}</section>`}
const verJuego=j=>cabecera()+`<button class="atras" data-a="ve" data-x="juegos">◀ Todos los juegos</button>`+j.pantalla(C.est[j.id],C,V.yo);
function risas(e){const J=Viaje.deJuego('risa'),l=J.de(C.est.risa,e.i),mio=e.p===V.yo;return l.length||!mio&&!C.fin?`<div class="risa">${l.map(([n,q])=>`<span title="${q.map(nom).join(', ')}">${J.CARAS[n]} ${q.map(nom).join(', ')}</span>`).join('')}${mio||C.fin?'':`<button data-a="risa.abre" data-x="${e.i}" aria-label="Reaccionar">☺+</button>`}</div>`:''}
function noticia(e){const mio=e.p===V.yo,ya=e.no.includes(V.yo);
 return`<li class="${e.fuera?'fuera':''} ${V.leido.includes(e.i)||mio?'':'nueva'}">${carita(e.p)}<div><p><b>${nom(e.p)}</b> ${e.html}.</p><small>${hace(e.t)}${e.fuera?' · anulado, no se lo cree nadie':e.pts?` · ${e.pts>0?'+':''}${e.pts}`:''}${!e.fuera&&e.no.length?` · ${e.no.map(nom).join(' y ')} no se lo cree`:''}</small>${risas(e)}</div>${mio?e.quita&&!e.fuera?`<button class="min" data-a="deshaz" data-x="${e.i}">Quitar</button>`:'':e.duda?`<button class="min ${ya?'sel':''}" data-a="${ya?'creo':'mentira'}" data-x="${e.i}" aria-pressed="${ya}">¡Mentira!</button>`:''}</li>`}
function verNoti(){const l=C.publicas;return cabecera()+`<section class="caja"><h2>Lo último</h2>${l.length?`<ul class="noti">${l.slice(0,40).map(noticia).join('')}</ul><p class="nota">Si dos personas pulsan «¡Mentira!», no cuenta.</p>`:'<p>Aún no ha pasado nada. Alguien tiene que empezar.</p>'}</section>`}
/* de dónde sale cada punto, juntando los iguales. El escudo es secreto hasta la Gala: hoy va con las maldiciones */
const suma=(l,p)=>{const o={};for(const m of l)if(m.p===p){const t=m.que||(Viaje.deJuego(m.j)||{}).nombre||'Otros';o[t]=(o[t]||0)+m.n}return Object.entries(o).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])},cuadro=l=>`<ul class="cuentas">${l.map(([t,n])=>`<li><span>${t}</span><b class="${n<0?'mal':''}">${n>0?'+':'−'}${Math.abs(n)}</b></li>`).join('')}</ul>`;
function misPuntos(){const l=C.fin?[]:[['Hoy',suma(C.movs.map(m=>m.que==='Escudo'?{...m,que:'Maldición'}:m),V.yo)]];for(const r of C.resumen.slice().reverse())if(r)l.push([DIAN[r.d][0].toUpperCase()+DIAN[r.d].slice(1),suma(r.movs,V.yo)]);return`<section class="caja"><h2>De dónde salen tus puntos</h2>${l.map(([t,x])=>`<h3>${t}</h3>${x.length?cuadro(x):'<p class="nota">Nada todavía.</p>'}`).join('')}</section>`}
/* después de la Gala, lo de cada uno */
function miDia(d){const r=C.resumen[d];if(!r)return;const l=suma(r.movs,V.yo),n=l.reduce((a,x)=>a+x[1],0);if(!l.length)return;abreHoja(`<h2>Tu ${DIAN[d]}</h2><p class="gran">${n>0?'+':''}${pts(n)}${r.reyes.includes(V.yo)?', y Cuñado del Día':''}</p>${cuadro(l)}<button class="bt rojo" data-a="cierra">${n>0?'¡Bien!':'Mañana más'}</button>`);if(r.reyes.includes(V.yo)){confetti();fanfare()}}
function verTabla(){const M=Viaje.MALETA,y=C.orden.find(o=>o.p===V.yo);
 return cabecera()+`<section class="caja"><h2>Clasificación</h2><ol class="tabla">${C.orden.map(z=>`<li class="${z.p===V.yo?'el':''}"><i>${z.pos}</i>${carita(z.p)}<div><b>${nom(z.p)}</b><small>${C.hoy[z.p]>0?'+':''}${C.hoy[z.p]} hoy</small></div><strong>${z.pts}</strong></li>`).join('')}</ol></section>
 <section class="caja"><h2>Tu maleta</h2><p>Se llena sola al conseguir puntos.</p><div class="maleta">${M.map(([n,t],i)=>`<div class="${i<y.ma?'si':''}"><span class="dib"><em>${n}</em>${i<y.ma?dib('r'+i):''}</span><b>${i<y.ma?t:pts(n)}</b></div>`).join('')}</div></section>
 ${misPuntos()}
 <section class="caja"><h2>El viaje</h2><p>Letras: <b class="cod">${V.cod}</b></p><button class="bt" data-a="invita">Invitar a alguien</button><button class="min" data-a="sonido">${V.mudo?'Poner el sonido':'Quitar el sonido'}</button><button class="min" data-a="cambia">No soy ${nom(V.yo)}</button><button class="min" data-a="sal">Salir del viaje</button></section>`}
const verGala=()=>(typeof Gala==='object'&&Gala.puesta()?'':cabecera())+(typeof Gala==='object'?Gala.pantalla():'<section class="caja"><h2>La Gala</h2><p>En la cena.</p></section>');
function pinta(){
 if(!V)return entrada();if(!('yo'in V))return quien();if(!C||!C.gente.includes(V.yo))C=saca();
 /* un móvil con el viaje de antes de esta versión: lo que ya había se da por visto */
 if(!V.leido){V.leido=C.publicas.map(e=>e.i);guardaV()}V.reglas=V.reglas||[];S.muted=!!V.mudo;
 const j=Viaje.deJuego(vista),t=j?'juegos':vista;document.body.className='dentro'+(j?' en-'+j.id:'');
 /* si están escribiendo, no se les borra: se repinta al salir de la casilla */
 const f=document.activeElement;if(f&&f.closest&&f.closest('#app')&&/^(INPUT|TEXTAREA)$/.test(f.tagName)&&f.dataset.v===vista){f.addEventListener('blur',()=>setTimeout(pinta,200),{once:true});return}
 const telon=Gala.telon();if(telon){document.body.className='dentro telon';Viaje.deJuego('golf').quita()}
 $('app').innerHTML=`<div class="barra"><a href="index.html">◀ Juego</a><span id="red">${txtRed()}</span></div>`+(telon||(j?verJuego(j):({juegos:verJuegos,noti:verNoti,tabla:verTabla,gala:verGala})[vista]()));if(vista==='noti'&&!telon)leidas();
 $('app').querySelectorAll('input,textarea').forEach(x=>x.dataset.v=vista);
 const n=$('abajo'),nNoti=telon||vista==='noti'?0:nuevas().length;n.hidden=!!telon;n.innerHTML=TABS.map(([k,x])=>`<button data-a="ve" data-x="${k}" ${k===t?'aria-current="page"':''}>${x}${k==='noti'&&nNoti?`<i class="punto">${nNoti>9?'9+':nNoti}</i>`:k==='gala'&&Gala.lista()?'<i class="punto">!</i>':''}</button>`).join('')}

/* ---- ventanas ---- */
function abreHoja(h){const d=$('hoja');d.innerHTML=h;if(!d.open)d.showModal()}
const cierraHoja=()=>{const d=$('hoja');if(d.open)d.close()};
function pregunta(t,x,si,f){abreHoja(`<h2>${t}</h2><p>${x}</p><div class="dos"><button class="bt rojo" id="hsi">${si}</button><button class="bt" data-a="cierra">No</button></div>`);$('hsi').onclick=()=>{cierraHoja();f()}}
function premio([n,t],i){confetti(160);fanfare();abreHoja(`<p class="cuenta">Has llegado a ${pts(n)}</p><div class="dib grande"><em>${n}</em>${dib('r'+i)}</div><h2>${t}</h2><p>Ya está en tu maleta.</p><button class="bt rojo" data-a="cierra">¡Bien!</button>`)}
const enlace=()=>`${WEBV}viaje.html#${V.cod}`,texto=()=>`¡Viaje a Zaragoza! Abre «El cuñado sabelotodo», toca «El viaje» y escribe estas letras: ${V.cod}`;
function invita(){V.mio=false;guardaV();abreHoja(`<h2>Pasa las letras</h2><p class="cod grande">${V.cod}</p>${pasos(['Abrid el juego en cada móvil.','Tocad <b>El viaje</b>.','Escribid las letras. También vale el enlace.'])}<div class="dos"><button class="bt rojo" data-a="manda">Enviar</button><button class="bt" data-a="cierra">Listo</button></div>`)}
async function manda(){const t=texto();if(navigator.share)try{await navigator.share({text:t,url:enlace()});return}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t+'\n'+enlace());toast('Copiado. Pégalo en el grupo')}catch(e){toast('No se ha podido copiar. Dicta las letras')}}
function elige(t,x,l,f){abreHoja(`<h2>${t}</h2><p>${x}</p><div class="caras">${l.map(p=>`<button data-el="${p}">${carita(p)}<b>${nom(p)}</b></button>`).join('')}</div><button class="bt" data-a="cierra">Cancelar</button>`);$('hoja').querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{cierraHoja();f(+b.dataset.el)})}
/* lo secreto: tapado hasta que se toca, y otra vez al cambiar de pantalla */
const tapa=(k,h,t='Tócalo para verlo')=>destapado.has(k)?h+`<button class="min" data-a="oculta" data-x="${k}">Esconder</button>`:`<button class="sobre" data-a="destapa" data-x="${k}">${dib('secreto')}<span>${t}</span><small>Que no mire nadie</small></button>`;
/* las reglas: abiertas la primera vez que se entra en un juego; después, plegadas debajo de lo que hay que hacer */
/* r: {pasos:['…'], puntos:[['+10','por qué']], ojo:['…']}. fichas: solo la parte de los puntos; las que restan, en rojo */
const fichas=l=>`<ul class="rf">${l.map(([n,t])=>`<li class="${/^−/.test(n)?'mal':''}"><b>${n}</b><span>${t}</span></li>`).join('')}</ul>`,pasos=l=>`<ol class="rp">${l.map((t,i)=>`<li><i>${i+1}</i><span>${t}</span></li>`).join('')}</ol>`;
const reglas=(k,r,t='Cómo se juega')=>`<details class="reglas" ${V.reglas.includes(k)?'':'open'}><summary>${t}</summary>${r.pasos?pasos(r.pasos):''}${r.puntos?`<h3>Puntos</h3>${fichas(r.puntos)}`:''}${r.ojo?`<div class="ro"><b>Ojo</b><ul>${r.ojo.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}</details>`;
const U={reglas,fichas,pasos,celebra:fiesta,miDia,apunta,deshaz,pregunta,elige,hoja:abreHoja,cierra:cierraHoja,toast,cara:carita,nom,dib,tapa,pinta,esc,ve:x=>HAZ.ve(x)};

const HAZ={
 ve:x=>{const v=Viaje.deJuego('golf').quita();if(v)setTimeout(fiesta,0,v);const r=vista==='juegos'?'viaje':vista;if(V&&V.reglas&&(r==='viaje'||Viaje.deJuego(r))&&!V.reglas.includes(r)){V.reglas.push(r);guardaV()}vista=x;if(typeof Gala==='object')Gala.sal();destapado.clear();if(document.activeElement)document.activeElement.blur();pinta();scrollTo(0,0)},cierra:cierraHoja,invita,manda,
 fuera:()=>{if(red)red.fin();red=null;V=null;localStorage.removeItem(GUARDA);history.replaceState(null,'',location.pathname);entrada()},
 soy:x=>{const p=+x;V.todo[p]?pregunta(`¿Eres ${nom(p)}?`,'Ya hay un móvil con esta cara. Dile que sí solo si has cambiado de móvil: seguirás con sus puntos.','Sí, soy yo',()=>soy(p)):soy(p)},
 cambia:()=>pregunta('¿Cambiar de persona?',`Los puntos de ${nom(V.yo)} no se borran.`,'Cambiar',()=>{delete V.yo;guardaV();pinta();scrollTo(0,0)}),
 sal:()=>pregunta('¿Salir del viaje?',`Para volver necesitarás las letras ${V.cod}.${enLinea?'':' Ahora no hay conexión: lo último que hayas hecho se puede perder.'}`,'Salir',()=>HAZ.fuera()),
 visto:()=>{leidas();pinta()},sonido:()=>{V.mudo=!V.mudo;guardaV();pinta();if(!V.mudo)ding()},recarga:()=>location.reload(),
 abre:x=>HAZ.ve(x),destapa:x=>{destapado.add(x);pinta()},oculta:x=>{destapado.delete(x);pinta()},
 deshaz:x=>pregunta('¿Quitarlo?','Se restan los puntos que te dio.','Quitar',()=>deshaz(x)),
 mentira:x=>{apunta('n.no',x)},creo:x=>{const e=Object.values(V.todo[V.yo]).filter(e=>e.k==='n.no'&&e.x===x&&!Object.values(V.todo[V.yo]).some(u=>u.k==='n.un'&&u.x===e.i));e.forEach(u=>deshaz(u.i))},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[g,k]=b.dataset.a.split('.'),j=k&&Viaje.deJuego(g);if(j)j.haz[k](b.dataset.x,C.est[g],C,V.yo);else if(k&&g==='gala')Gala.haz[k](b.dataset.x);else if(HAZ[g])HAZ[g](b.dataset.x)});
$('hoja').addEventListener('click',e=>{if(e.target===$('hoja'))cierraHoja()});
/* al volver a la app se reconecta, y si ha cambiado el día salen los retos nuevos */
const despierta=()=>{if(document.hidden||!V)return;if(red)red.despierta();if('yo'in V&&C){const d=C.d+'/'+C.cerrados;C=saca();if(d!==C.d+'/'+C.cerrados){destapado.clear();pinta()}else if(vista==='juegos'&&!$('hoja').open||document.body.classList.contains('telon'))pinta()}mira()};
/* una página abierta desde ayer no se entera de que hay versión nueva: se compara con la publicada y se ofrece cambiar */
let miraT=0,avisada=false;const huella=h=>[...h.matchAll(/(?:src|href)="(viaje[\w-]*\.(?:js|css)\?v=\w+)"/g)].map(m=>m[1]).join();
function mira(){if(avisada||Date.now()-miraT<10*6e4)return;miraT=Date.now();fetch('viaje.html',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(h=>{const a=huella(h);if(!a||a===huella(document.documentElement.outerHTML)||avisada||$('hoja').open||Gala.puesta())return;avisada=true;abreHoja('<h2>Hay novedades en el viaje</h2><p>Se cargan en un momento y no se pierde nada.</p><button class="bt rojo" data-a="recarga">Cargarlas</button><button class="min" data-a="cierra">Luego</button>')}).catch(()=>{})}
document.addEventListener('visibilitychange',despierta);addEventListener('online',despierta);setInterval(despierta,60000);
/* dos ventanas del mismo móvil: se juntan */
addEventListener('storage',e=>{if(e.key!==GUARDA||!V)return;const o=leeV();if(o&&o.cod===V.cod)for(const p in o.todo)llega(+p,Object.values(o.todo[p]))});
addEventListener('DOMContentLoaded',()=>{const h=codDe(location.hash.slice(1)),o=leeV();
 if(o&&(!h||h===o.cod||h.length<6)){V=o;C=saca();conecta();return pinta()}
 if(o&&h.length===6){entrada();$('cod').value=h;$('une').onsubmit=e=>{e.preventDefault();const c=codDe($('cod').value);if(c.length===6&&!/[IO]/.test(c))pregunta('¿Cambiar de viaje?',`Este móvil ya está en el viaje ${o.cod}.`,'Cambiar',()=>empieza(c,false))};V=null;return}
 entrada()});
