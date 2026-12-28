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
/* qué sitio del álbum ha encontrado cada uno solo lo ve esa persona hasta que acabe el viaje: si se supiera, los demás lo marcarían sin haberlo visto */
const saca=()=>{const c=Viaje.cuenta(V.todo,V.cod,Date.now());if(!c.fin)c.publicas=c.publicas.map(e=>e.p!==V.yo&&e.k.startsWith('album.')?{...e,html:'ha encontrado un sitio del álbum',duda:false}:e);return c};
const hace=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'ahora':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:m<2880?'ayer':`hace ${Math.round(m/1440)} días`};
const pts=n=>`${n} ${Math.abs(n)===1?'punto':'puntos'}`;
/* se rellena al hacer los dibujos: los nombres de img/viaje */
const DIBUJOS=new Set('c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 c12 c13 c14 c15 c16 c17 c18 c19 c20 c21 c22 c23 r0 r1 r2 r3 r4 r5 r6 r7 r8 r9 j-album j-asesino j-mision maldicion j-reliquia j-maldito j-miente j-golf j-quiz j-bingo j-oscar j-juicio gala corona escudo reloj verdad trola secreto moneda n-juegos n-diario n-puntos n-gala n-foto n-calavera n-lupa n-megafono'.split(' ')),dib=n=>DIBUJOS.has(n)?`<img src="img/viaje/${n}.webp" alt="" loading="lazy">`:'';

/* adornos: no tocan las cuentas ni tapan los botones, y no salen si el móvil pide menos movimiento */
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function efecto(cl,h,ms=1300){if(quieto())return;const d=document.createElement('div');d.className='efecto '+cl;d.setAttribute('aria-hidden','true');d.innerHTML=h;document.body.append(d);setTimeout(()=>d.remove(),ms)}

/* ---- apuntar y juntar ---- */
/* calla: no lo celebra; ya lo hará el juego cuando se vea el resultado (U.celebra con las cuentas de antes) */
function apunta(k,x,calla){
 const yo=V.yo,pt=C.pts[yo],e={i:id(),k,x,t:Date.now()};if(!Viaje.vale(e)){console.error('apunte malo',k,x);return 0}
 V.todo[yo][e.i]=e;guardaV();const vieja=C;C=saca();if(red)red.manda(yo);
 if(k==='asesino.muere'){const m=Viaje.deJuego('asesino').ronda(C.est.asesino,C.cod),z=m&&m.muertes.find(z=>z.v===yo);if(z){V.caido=m.i+'/'+z.t;guardaV()}}
 pinta();if(k==='asesino.muere')efecto('muerte',`<div>${dib('n-calavera')}<b>¡Fiambre!</b></div>`,1700);if(navigator.vibrate)navigator.vibrate(30);if(!calla)fiesta(vieja);return C.pts[yo]-pt}
/* lo que ganas tú: el cartel y, si has llegado a otro escalón, lo de la maleta */
function fiesta(v){celebra(v,true);const ma=p=>Viaje.MALETA.filter(m=>m[0]<=p).length,n=ma(C.pts[V.yo]),m=n>ma(v.pts[V.yo]||0)?Viaje.MALETA[n-1]:null;
 if(m&&v.cerrados===C.cerrados&&!(V.pre||[]).includes(n)){if(navigator.vibrate)navigator.vibrate([60,40,120]);V.pre=[...V.pre||[],n];guardaV();const di=()=>{if(!V)return;/* taparía lo que se está destapando */if($('hoja').open||Gala.puesta()||$('campo'))return setTimeout(di,900);premio(m,n-1)};setTimeout(di,900)}}
function deshaz(i){if(V.todo[V.yo]&&V.todo[V.yo][i])apunta('n.un',i)}
function llega(p,l){
 if(!V||!Viaje.GENTE.includes(p))return;const m=V.todo[p]||{};let n=0;for(const e of l.slice(0,3000))if(Viaje.vale(e)&&!m[e.i]){m[e.i]={i:e.i,k:e.k,x:e.x,t:e.t};n++}
 const nueva=!V.todo[p];V.todo[p]=m;if(!n&&!nueva)return;guardaV();const vieja=C;C=saca();pinta();celebra(vieja,false);caes()}
/* si otra persona apunta que te ha matado, te sale a ti, y solo a ti. Una vez por muerte: se recuerda en V.caido. No tapa la cámara, el hoyo, la Gala ni otra ventana */
let caeT=0;
function caes(){
 if(!V||!('yo'in V)||!C)return;const s=C.est.asesino,r=s&&Viaje.deJuego('asesino').ronda(s,C.cod),m=r&&r.muertes.find(m=>m.v===V.yo);if(!m)return;const k=r.i+'/'+m.t;if(V.caido===k)return;
 if(document.hidden||document.querySelector('dialog[open]')||Gala.puesta()||$('campo')||document.querySelector('.as-crimen')||document.body.classList.contains('telon')){clearTimeout(caeT);caeT=setTimeout(caes,900);return}
 V.caido=k;guardaV();pinta();
 Viaje.deJuego('asesino').crimen(V.yo,m.o,()=>abreHoja(`<h2>Te han matado</h2><p class="gran">Has caído en El asesino. Ya no tienes víctima.</p><p>No se lo digas a nadie.</p><button class="bt rojo" data-a="cierra">Vale, guardo el secreto</button><button class="min" data-a="asesino.niega">No es verdad, sigo en pie</button>`))}
/* lo que se nota al cambiar los puntos: la cifra sube, un cartel dice a quién adelantas y suena. Al cerrarse el día no, que lo cuenta la Gala */
let cartelT;
function celebra(v,mio){
 if(!v||!('yo'in V)||!(V.yo in v.pts)||v.cerrados!==C.cerrados||v.d!==C.d)return;const yo=V.yo,d=C.pts[yo]-v.pts[yo],otros=C.gente.filter(p=>p!==yo&&v.gente.includes(p)),pasa=otros.filter(p=>v.pts[p]>=v.pts[yo]&&C.pts[p]<C.pts[yo]&&C.pts[p]>0),me=otros.filter(p=>v.pts[p]<=v.pts[yo]&&C.pts[p]>C.pts[yo]&&C.pts[yo]>0),y=l=>l.map(nom).join(' y ');
 if(!d&&!me.length)return;let x=pasa.length&&d>0?`Adelantas a ${y(pasa)}`:me.length?`${y(me)} te ${me.length>1?'adelantan':'adelanta'}`:'';if(!d&&!x)return;
 const e=$('mas');e.className='';e.innerHTML=(d?`<b class="${d<0?'mal':''}">${d>0?'+':'−'}${Math.abs(d)}</b>`:'')+(x?`<span>${x}</span>`:'');void e.offsetWidth;e.className='on';clearTimeout(cartelT);cartelT=setTimeout(()=>e.className='',2300);
 if(d>0){sube(v.pts[yo],C.pts[yo]);if(mio||d>1)[659,784,988].forEach((f,i)=>tone(f,.18,'triangle',.13,i*.08));if(pasa.length||d>=9)confetti(pasa.length?140:60)}else if(d<0&&!mio)tone(196,.35,'triangle',.14)}
function sube(a,b){const e=document.querySelector('.yo strong');if(!e||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const n=e.firstChild,t0=performance.now(),paso=t=>{if(!n.isConnected)return;const k=Math.min(1,(t-t0)/600);n.nodeValue=Math.round(a+(b-a)*k);if(k<1)requestAnimationFrame(paso)};e.classList.add('bota');requestAnimationFrame(paso)}
function conecta(){if(red)red.fin();enLinea=false;red=redViaje(V.cod,{todo:()=>V.todo,yo:()=>V&&V.yo,llega,estado:v=>{enLinea=v;const e=$('red');if(e)e.innerHTML=txtRed();else if(!('yo'in V))pinta();if(e)e.className=v?'ok':''}})}
const txtRed=()=>enLinea?'<i class="ok"></i>Al día':'<i></i>Sin conexión. Sigue jugando: se enviará solo';

/* ---- entrar ---- */
function entrada(aviso=''){
 $('abajo').hidden=true;document.body.className='fuera';const h=codDe(location.hash.slice(1));
 $('app').innerHTML=`<a class="atras" href="index.html">${ATRAS}Volver al juego</a><header class="cartel">${letras('Zaragoza')}<p>Tres días de crímenes, maldiciones y mentiras en familia.</p></header>
 <section class="caja"><h2>Entrar en el viaje</h2><form id="une" novalidate><label for="cod">Escribe las 6 letras que te han pasado</label><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCDEF" value="${h}" aria-describedby="fallo"><p id="fallo" class="fallo" role="alert">${esc(aviso)}</p><button class="bt rojo">Entrar</button></form></section>
 <section class="primeros"><p>¿Sois los primeros? Que lo cree una sola persona.</p><button class="min" id="crea">Crear el viaje</button></section>`;
 $('cod').oninput=e=>{const c=codDe(e.target.value);if(c!==e.target.value)e.target.value=c;$('fallo').textContent=''};
 $('une').onsubmit=e=>{e.preventDefault();const c=codDe($('cod').value);if(c.length<6){$('fallo').textContent='Son 6 letras. Míralas otra vez.';return}if(/[IO]/.test(c)){$('fallo').textContent='Las letras del viaje no llevan ni I ni O.';return}empieza(c,false)};
 $('crea').onclick=()=>empieza(nuevoCod(),true)}
function empieza(cod,mio){V={cod,mio,todo:{}};C=saca();history.replaceState(null,'','#'+cod);guardaV();conecta();pinta()}
function quien(){
 $('abajo').hidden=true;document.body.className='fuera';const n=Object.keys(V.todo).length;
 $('app').innerHTML=`<button class="atras" data-a="fuera">${ATRAS}Cambiar las letras</button><section class="caja"><h2>¿Quién eres?</h2><p>${V.mio?'Elige tu cara y luego pasa las letras a los demás.':n?`Ya ${n===1?'hay una persona':`hay ${n} personas`} en este viaje.`:enLinea?'Todavía no ha llegado nadie con estas letras. Si no es normal, repásalas: '+V.cod+'.':'Buscando a los demás…'}</p>
 <div class="caras">${Viaje.GENTE.map(p=>`<button data-a="soy" data-x="${p}" class="${V.todo[p]?'ya':''}">${carita(p)}<b>${nom(p)}</b>${V.todo[p]?'<small>Ya está</small>':''}</button>`).join('')}</div></section>`}
function soy(p){V.yo=p;if(!V.todo[p]){V.todo[p]={};const e={i:id(),k:'n.hola',x:0,t:Date.now()};V.todo[p][e.i]=e}guardaV();C=saca();red.manda(p);vista='juegos';pinta();scrollTo(0,0);if(V.mio)invita()}

/* ---- pantallas ---- */
const TABS=[['juegos','Juegos','M5 3h14a2 2 0 0 1 2 2v1.5H3V5a2 2 0 0 1 2-2zM3 8.5h18V12H3zM3 14h18v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],['maldito','Maldición','M13.6 1.6L3.8 13.6h6.3L8.7 22.4 20.2 9.8h-6.9z'],['noti','Diario','M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 4.5V17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'],['tabla','Puntos','M9 3h6v18H9zM2 10h6v11H2zM16 14h6v7h-6z'],['gala','Gala','M12 1.8l3.1 6.6 7.1.9-5.2 4.9 1.3 7.1L12 17.9l-6.3 3.4L7 14.2 1.8 9.3l7.1-.9z']],destapado=new Set();
const DIAN=['día 1','día 2','día 3'],DIAS=['domingo 27','lunes 28','martes 29'];
const ATRAS='<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
/* título gigante, letra a letra. nueva: se anima solo al llegar a la pantalla */
let ultima='';
const letras=(t,cl='')=>`<h1 class="tt ${cl} ${ultima===vista?'':'nueva'}" aria-label="${t}">${t.split(' ').map(w=>`<span aria-hidden="true">${[...w].map((c,i)=>`<i style="--l:${i}">${c}</i>`).join('')}</span>`).join(' ')}</h1>`;
const barra=(iz,de)=>`<div class="barra">${iz}${de||''}</div>`,red_=()=>`<span id="red" class="${enLinea?'ok':''}">${txtRed()}</span>`;
const marca=()=>{const y=C.pts[V.yo];return`<button class="yo" data-a="ve" data-x="tabla" aria-label="Llevas ${pts(y)}. Ver la clasificación">${carita(V.yo)}<strong>${y}</strong></button>`};
/* la cabecera de la primera pantalla: Zaragoza, de día o de noche según la hora */
function cabecera(){const y=C.orden.find(o=>o.p===V.yo),M=Viaje.MALETA,s=M[y.ma],a=y.ma?M[y.ma-1][0]:Viaje.SALIDA,h=new Date(Date.now()).getHours(),u=C.publicas[0];
 return`<header class="cielo ${h>=18||h<7?'noche':''}">${barra(`<a class="atras" href="index.html">${ATRAS}El Cuñado</a>`,`<button class="ayuda" data-a="como" aria-label="Cómo va el viaje">?</button>`)}
 <div class="yo grande">${carita(V.yo)}<div><b>${nom(V.yo)}</b><span>${y.pos}.º de ${C.orden.length}${rival(y)}</span></div><strong>${y.pts}<small>${y.pts===1?'punto':'puntos'}</small></strong></div>
 <button class="meta" data-a="ve" data-x="tabla"><i style="--w:${s?Math.max(4,Math.min(100,(y.pts-a)/(s[0]-a)*100)):100}%"></i><span>${s?`${pts(Math.max(0,s[0]-y.pts))} más y te llevas: <b>${s[1]}</b>`:'Tienes la maleta completa'}</span></button>
 ${u?`<button class="ultima" data-a="ve" data-x="noti">${carita(u.p)}<span><b>${nom(u.p)}</b> ${u.html.replace(/<\/?(?:b|q)>/g,'')}</span></button>`:''}</header>`}
/* a quién tienes delante, o detrás si vas en cabeza */
function rival(y){const l=C.orden,i=l.indexOf(y),a=l.filter(z=>z.pts>y.pts).pop(),b=l.filter(z=>z!==y)[0];return a?`, a ${a.pts-y.pts} de ${nom(a.p)}`:b&&y.pts>b.pts?`, le sacas ${y.pts-b.pts} a ${nom(b.p)}`:b&&y.pts?`, empatas con ${nom(b.p)}`:''}
const solo=()=>C.orden.length<2?`<section class="caja solo"><h2>Estás solo en el viaje</h2><p>Pasa estas letras a los demás: <b class="cod">${V.cod}</b></p><button class="bt" data-a="invita">Invitar</button></section>`:'';
/* lo que ha hecho el resto y aún no se ha visto en este móvil. V.leido: las noticias ya vistas */
const nuevas=()=>C.publicas.filter(e=>e.p!==V.yo&&!V.leido.includes(e.i));
function leidas(){const l=C.publicas.map(e=>e.i);if(l.some(i=>!V.leido.includes(i))){V.leido=l;guardaV()}}
/* La Maldición va en la barra de abajo (`aparte`), no con los demás juegos */
const enPila=()=>Viaje.JUEGOS.filter(j=>!j.oculto&&!j.aparte);
/* la pila de fichas: siempre en el mismo orden, para encontrarlas sin mirar; las que piden algo, más altas */
function verJuegos(){return cabecera()+`<div class="pila">${solo()}${enPila().map(j=>{const t=j.tarjeta(C.est[j.id],C,V.yo);return`<button class="jg j-${j.id} ${t.toca?'toca':''}" data-a="abre" data-x="${j.id}"><span class="jx"><b ${t.t.length>(t.toca?13:17)?'class="lg"':''}>${t.t}</b><small>${t.x}</small></span>${t.toca?'<em>Te toca</em>':''}<span class="jd">${dib('j-'+j.id)}</span></button>`}).join('')}${Gala.aviso()}</div>`}
const COMO={pasos:['Juega a lo que quieras durante el día. Lo de <b>«Te toca»</b> es lo que te espera a ti.','Los puntos salen al momento, pero los secretos se guardan.','Por la noche, desde las once, <b>la Gala</b>: un móvil lo destapa todo y sale el Cuñado del Día.','El 29, quien más puntos lleve es el <b>Cuñado de Zaragoza</b>.'],ojo:['Sin cobertura se juega igual: se envía solo al volver.','Si algo del diario no te lo crees, pulsa «¡Mentira!». Con dos, no cuenta y quien mintió pierde 1 punto.']};
/* dentro de un juego: volver, tus puntos y la fila para saltar a otro */
const saltos=id=>`<nav class="saltos" aria-label="Los juegos">${enPila().map(j=>`<button class="j-${j.id}" data-a="ve" data-x="${j.id}" aria-label="${j.nombre}" ${j.id===id?'aria-current="page"':''}>${dib('j-'+j.id)}${j.id!==id&&j.tarjeta(C.est[j.id],C,V.yo).toca?'<i></i>':''}</button>`).join('')}</nav>`;
const verJuego=j=>`<div class="fijo">${barra(j.aparte?'<span></span>':`<button class="atras" data-a="ve" data-x="juegos">${ATRAS}Juegos</button>`,marca())}${j.aparte?'':saltos(j.id)}</div><header class="heroe"><div style="--n:${Math.max(...j.nombre.split(' ').map(w=>w.length))}">${letras(j.nombre)}</div><span class="hd ${ultima===j.id?'':'nueva'}">${dib('j-'+j.id)}</span></header>`+j.pantalla(C.est[j.id],C,V.yo);
function risas(e){const J=Viaje.deJuego('risa'),l=J.de(C.est.risa,e.i),mio=e.p===V.yo;return l.length||!mio&&!C.fin?`<div class="risa">${l.map(([n,q])=>`<span title="${q.map(nom).join(', ')}">${J.CARAS[n]} ${q.map(nom).join(', ')}</span>`).join('')}${mio||C.fin?'':`<button data-a="risa.abre" data-x="${e.i}" aria-label="Reaccionar">☺+</button>`}</div>`:''}
/* ---- el Diario: lo último en grande y lo demás por días. Se puede ver un solo juego ---- */
let filtro='';const deQue=e=>e.k.split('.')[0],horaDe=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'});
const duda=e=>{const ya=e.no.includes(V.yo);return e.p===V.yo?e.quita&&!e.fuera?`<button class="min" data-a="deshaz" data-x="${e.i}">Quitar</button>`:'':e.duda?`<button class="min ${ya?'sel':''}" data-a="${ya?'creo':'mentira'}" data-x="${e.i}" aria-pressed="${ya}">¡Mentira!</button>`:''};
const pieDe=e=>e.fuera?'Anulado, no se lo cree nadie':e.no.length?`${e.no.map(nom).join(' y ')} no se lo cree`:'',chapa=e=>e.pts&&!e.fuera?`<strong class="chapa ${e.pts<0?'mal':''}">${e.pts>0?'+':'−'}${Math.abs(e.pts)}</strong>`:'';
const noticia=e=>`<li class="j-${deQue(e)} ${e.fuera?'fuera':''} ${V.leido.includes(e.i)||e.p===V.yo?'':'nueva'}"><span class="quien">${carita(e.p)}<i>${dib('j-'+deQue(e))}</i></span><div><p><b>${nom(e.p)}</b> ${e.html}.</p><small>${horaDe(e.t)}${pieDe(e)?`. ${pieDe(e)}`:''}</small><div class="hace">${risas(e)}${duda(e)}</div></div>${chapa(e)}</li>`;
const portada=e=>`<article class="portada j-${deQue(e)} ${e.fuera?'fuera':''}"><span class="pd">${dib('j-'+deQue(e))}</span><p class="pq">${carita(e.p)}<span><b>${nom(e.p)}</b><small>${hace(e.t)}</small></span>${chapa(e)}</p><h2>${nom(e.p)} ${e.html}</h2>${pieDe(e)?`<p class="nota">${pieDe(e)}</p>`:''}<div class="hace">${risas(e)}${duda(e)}</div></article>`;
function verNoti(){const todas=C.publicas,hay=new Set(todas.map(deQue)),l=todas.filter(e=>!filtro||deQue(e)===filtro).slice(0,60),dias=[...new Set(l.slice(1).map(e=>e.d))];
 return letras('Diario')+(todas.length?`<div class="filtro" role="group" aria-label="Ver solo un juego"><button data-a="filtra" data-x="" aria-pressed="${!filtro}">Todo</button>${Viaje.JUEGOS.filter(j=>hay.has(j.id)).map(j=>`<button class="j-${j.id}" data-a="filtra" data-x="${j.id}" aria-pressed="${filtro===j.id}">${j.nombre}</button>`).join('')}</div>`:'')
 +(l.length?portada(l[0])+dias.map(d=>`<h3 class="fecha">${d===C.d?'Hoy':d===C.d-1?'Ayer':'El '+DIAS[d]}</h3><ul class="noti">${l.slice(1).filter(e=>e.d===d).map(noticia).join('')}</ul>`).join('')+(l.some(e=>e.duda)?'<p class="nota">Si dos personas pulsan «¡Mentira!», no cuenta y quien lo apuntó pierde 1 punto.</p>':''):`<div class="vacio">${dib('n-diario')}<p class="gran">Aún no ha pasado nada</p><p>La primera noticia puede ser tuya.</p><button class="bt rojo" data-a="ve" data-x="juegos">Ir a los juegos</button></div>`)}
/* de dónde sale cada punto, juntando los iguales. El escudo es secreto hasta la Gala: hoy va con las maldiciones */
const suma=(l,p)=>{const o={};for(const m of l)if(m.p===p){const t=m.que||(Viaje.deJuego(m.j)||{}).nombre||'Otros';o[t]=(o[t]||0)+m.n}return Object.entries(o).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])},cuadro=l=>`<ul class="cuentas">${l.map(([t,n])=>`<li><span>${t}</span><b class="${n<0?'mal':''}">${n>0?'+':'−'}${Math.abs(n)}</b></li>`).join('')}</ul>`;
function misPuntos(){const l=C.fin?[]:[['Hoy',suma(C.movs.map(m=>m.que==='Escudo'?{...m,que:'Maldición'}:m),V.yo)]];for(const r of C.resumen.slice().reverse())if(r)l.push([DIAN[r.d][0].toUpperCase()+DIAN[r.d].slice(1),suma(r.movs,V.yo)]);return`<section class="caja"><h2>De dónde salen los tuyos</h2>${l.map(([t,x])=>`<h3>${t}</h3>${x.length?cuadro(x):'<p class="nota">Nada todavía.</p>'}`).join('')}</section>`}
/* después de la Gala, lo de cada uno */
function miDia(d){const r=C.resumen[d];if(!r)return;const l=suma(r.movs,V.yo),n=l.reduce((a,x)=>a+x[1],0);if(!l.length)return;abreHoja(`<h2>Tu ${DIAN[d]}</h2><p class="gran">${n>0?'+':''}${pts(n)}${r.reyes.includes(V.yo)?', y Cuñado del Día':''}</p>${cuadro(l)}<button class="bt rojo" data-a="cierra">${n>0?'¡Bien!':'Mañana más'}</button>`);if(r.reyes.includes(V.yo)){confetti();fanfare()}}
/* la clasificación es una carrera: cada barra llega hasta donde va cada uno */
function verTabla(){const M=Viaje.MALETA,y=C.orden.find(o=>o.p===V.yo),max=Math.max(1,...C.orden.map(z=>z.pts));
 return letras('Puntos')+`<ol class="carrera ${ultima===vista?'':'nueva'}">${C.orden.map((z,i)=>`<li class="p${Viaje.GENTE.indexOf(z.p)} ${z.p===V.yo?'el':''}" style="--w:${Math.max(0,z.pts/max).toFixed(3)};--i:${i}"><i>${z.pos}</i><div class="pista"><span>${carita(z.p)}</span></div><p><b>${nom(z.p)}</b><small>${C.hoy[z.p]>0?'+':''}${C.hoy[z.p]} hoy</small></p><strong>${z.pts}</strong></li>`).join('')}</ol>
 <section class="caja"><h2>Tu maleta</h2><p>Se llena sola al conseguir puntos. Llevas ${y.ma} de ${M.length} recuerdos.</p><div class="baul"><div class="maleta">${M.map(([n,t],i)=>`<div class="${i<y.ma?'si':''}"><span class="dib"><em>${n}</em>${dib('r'+i)}</span><b>${i<y.ma?t:n}</b></div>`).join('')}</div></div></section>
 ${misPuntos()}
 <section class="caja lista"><h2>El viaje</h2><p>Las letras son <b class="cod">${V.cod}</b></p><button data-a="invita">Invitar a alguien</button><button data-a="sonido">${V.mudo?'Poner el sonido':'Quitar el sonido'}</button><button data-a="cambia">No soy ${nom(V.yo)}</button><button data-a="sal">Salir del viaje</button></section>`}
const verGala=()=>(Gala.puesta()?'':letras('La Gala'))+Gala.pantalla();
function pinta(){
 if(!V)return entrada();if(!('yo'in V))return quien();if(!C||!C.gente.includes(V.yo))C=saca();
 /* un móvil con el viaje de antes de esta versión: lo que ya había se da por visto */
 if(!V.leido){V.leido=C.publicas.map(e=>e.i);guardaV()}V.reglas=V.reglas||[];S.muted=!!V.mudo;
 const j=Viaje.deJuego(vista),t=j?'juegos':vista;document.body.className='dentro v-'+t+(j?' en-'+j.id:'')+(vista==='gala'&&Gala.puesta()?' escena':'');
 /* si están escribiendo, no se les borra: se repinta al salir de la casilla */
 const f=document.activeElement;if(f&&f.closest&&f.closest('#app')&&/^(INPUT|TEXTAREA)$/.test(f.tagName)&&f.dataset.v===vista){f.addEventListener('blur',()=>setTimeout(pinta,200),{once:true});return}
 const telon=Gala.telon();if(telon){document.body.className='dentro telon';Viaje.deJuego('golf').quita()}
 $('app').innerHTML=red_()+(telon||(j?verJuego(j):({juegos:verJuegos,noti:verNoti,tabla:verTabla,gala:verGala})[vista]()));if(vista==='noti'&&!telon)leidas();if(j&&!telon)arregla(j);ultima=vista;
 $('app').querySelectorAll('input,textarea').forEach(x=>x.dataset.v=vista);
 const n=$('abajo'),nNoti=telon||vista==='noti'?0:nuevas().length;llama=k=>{const a=!telon&&!Gala.puesta()&&k!==vista&&Viaje.deJuego(k);return a&&a.tarjeta(C.est[k],C,V.yo).toca};n.hidden=!!telon;n.innerHTML=TABS.map(([k,x,g])=>`<button data-a="ve" data-x="${k}" ${k===(j&&j.aparte?j.id:t)?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${g}"/></svg><span>${x}</span>${k==='noti'&&nNoti?`<i class="punto">${nNoti>9?'9+':nNoti}</i>`:k==='gala'&&Gala.lista()||llama(k)?'<i class="punto">!</i>':''}</button>`).join('')}

/* el nombre ya está en grande arriba: se quita de la primera caja, que pasa a ir directamente sobre el color */
function arregla(j){const l=[...$('app').querySelectorAll('.caja')],h=l.map(c=>c.querySelector(':scope>h2')).find(h=>h&&h.textContent.toLowerCase().includes(j.nombre.toLowerCase()));if(h){h.parentNode.classList.add('prin');h.remove()}else if(l[0])l[0].classList.add('prin')}
/* de la ficha a su pantalla y al revés: la misma ficha crece o encoge. Donde no se puede, cambia sin más */
function mueve(f,x){const d=document,de=vista,j=Viaje.deJuego(x),k=Viaje.deJuego(de);if(j&&j.aparte||k&&k.aparte||!d.startViewTransition||quieto()||d.hidden||!(j&&de==='juegos'||k&&x==='juegos'))return f();
 const pon=(id,si)=>{const b=d.querySelector('.pila .j-'+id);if(b){b.style.viewTransitionName=si?'ficha':'';const i=b.querySelector('.jd');i.style.viewTransitionName=si?'dibujo':''}},pag=si=>{const i=d.querySelector('.hd');d.body.classList.toggle('ficha',si);if(i)i.style.viewTransitionName=si?'dibujo':''};
 j?pon(j.id,true):pag(true);const t=d.startViewTransition(()=>{d.body.classList.remove('ficha');f();j?pag(true):pon(k.id,true)});t.finished.finally(()=>{pag(false);if(k)pon(k.id,false)});t.ready.catch(()=>{})}

/* ---- ventanas ---- */
function abreHoja(h){const d=$('hoja');d.innerHTML=h;if(!d.open)d.showModal()}
const cierraHoja=()=>{const d=$('hoja');if(d.open)d.close()};
function pregunta(t,x,si,f){abreHoja(`<h2>${t}</h2><p>${x}</p><div class="dos"><button class="bt rojo" id="hsi">${si}</button><button class="bt" data-a="cierra">No</button></div>`);$('hsi').onclick=()=>{cierraHoja();f()}}
function premio([n,t],i){confetti(160);fanfare();abreHoja(`<p class="cuenta">Has llegado a ${pts(n)}</p><div class="dib grande nace"><em>${n}</em>${dib('r'+i)}</div><h2>${t}</h2><p>Ya está en tu maleta.</p><button class="bt rojo" data-a="cierra">¡Bien!</button>`)}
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
const U={efecto,reglas,fichas,pasos,celebra:fiesta,miDia,apunta,deshaz,pregunta,elige,hoja:abreHoja,cierra:cierraHoja,toast,cara:carita,nom,dib,tapa,pinta,esc,ve:x=>HAZ.ve(x)};

const HAZ={
 ve:x=>{const v=Viaje.deJuego('golf').quita();if(v)setTimeout(fiesta,0,v);const r=vista==='juegos'?'viaje':vista;if(V&&V.reglas&&(Viaje.deJuego(r))&&!V.reglas.includes(r)){V.reglas.push(r);guardaV()}if(vista==='noti'&&x!=='noti')filtro='';vista=x;Gala.sal();destapado.clear();if(document.activeElement)document.activeElement.blur();pinta();scrollTo(0,0)},cierra:cierraHoja,invita,manda,
 filtra:x=>{filtro=x;pinta()},como:()=>abreHoja(`<h2>Cómo va el viaje</h2>${pasos(COMO.pasos)}<div class="ro"><b>Ojo</b><ul>${COMO.ojo.map(x=>`<li>${x}</li>`).join('')}</ul></div><button class="bt rojo" data-a="cierra">Entendido</button>`),
 fuera:()=>{if(red)red.fin();red=null;V=null;localStorage.removeItem(GUARDA);history.replaceState(null,'',location.pathname);entrada()},
 soy:x=>{const p=+x;V.todo[p]?pregunta(`¿Eres ${nom(p)}?`,'Ya hay un móvil con esta cara. Dile que sí solo si has cambiado de móvil: seguirás con sus puntos.','Sí, soy yo',()=>soy(p)):soy(p)},
 cambia:()=>pregunta('¿Cambiar de persona?',`Los puntos de ${nom(V.yo)} no se borran.`,'Cambiar',()=>{delete V.yo;guardaV();pinta();scrollTo(0,0)}),
 sal:()=>pregunta('¿Salir del viaje?',`Para volver necesitarás las letras ${V.cod}.${enLinea?'':' Ahora no hay conexión: lo último que hayas hecho se puede perder.'}`,'Salir',()=>HAZ.fuera()),
 visto:()=>{leidas();pinta()},sonido:()=>{V.mudo=!V.mudo;guardaV();pinta();if(!V.mudo)ding()},recarga:()=>location.reload(),
 abre:x=>HAZ.ve(x),destapa:x=>{destapado.add(x);pinta()},oculta:x=>{destapado.delete(x);pinta()},
 deshaz:x=>pregunta('¿Quitarlo?','Se restan los puntos que te dio.','Quitar',()=>deshaz(x)),
 mentira:x=>{apunta('n.no',x)},creo:x=>{const e=Object.values(V.todo[V.yo]).filter(e=>e.k==='n.no'&&e.x===x&&!Object.values(V.todo[V.yo]).some(u=>u.k==='n.un'&&u.x===e.i));e.forEach(u=>deshaz(u.i))},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[g,k]=b.dataset.a.split('.'),j=k&&Viaje.deJuego(g);if(j)j.haz[k](b.dataset.x,C.est[g],C,V.yo);else if(k&&g==='gala')Gala.haz[k](b.dataset.x);else if(g==='ve'||g==='abre')mueve(()=>HAZ.ve(b.dataset.x),b.dataset.x);else if(HAZ[g])HAZ[g](b.dataset.x)});
$('hoja').addEventListener('click',e=>{if(e.target===$('hoja'))cierraHoja()});
/* al volver a la app se reconecta, y si ha cambiado el día salen los retos nuevos */
const despierta=()=>{if(document.hidden||!V)return;if(red)red.despierta();if('yo'in V&&C){const d=C.d+'/'+C.cerrados;C=saca();if(d!==C.d+'/'+C.cerrados){destapado.clear();pinta()}else if(vista==='juegos'&&!$('hoja').open||document.body.classList.contains('telon'))pinta();caes()}mira()};
/* una página abierta desde ayer no se entera de que hay versión nueva: se compara con la publicada y se ofrece cambiar */
let miraT=0,avisada=false;const huella=h=>[...h.matchAll(/(?:src|href)="(viaje[\w-]*\.(?:js|css)\?v=\w+)"/g)].map(m=>m[1]).join();
function mira(){if(avisada||Date.now()-miraT<10*6e4)return;miraT=Date.now();fetch('viaje.html',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(h=>{const a=huella(h);if(!a||a===huella(document.documentElement.outerHTML)||avisada||$('hoja').open||Gala.puesta())return;avisada=true;abreHoja('<h2>Hay novedades en el viaje</h2><p>Se cargan en un momento y no se pierde nada.</p><button class="bt rojo" data-a="recarga">Cargarlas</button><button class="min" data-a="cierra">Luego</button>')}).catch(()=>{})}
document.addEventListener('visibilitychange',despierta);addEventListener('online',despierta);setInterval(despierta,60000);
/* dos ventanas del mismo móvil: se juntan */
addEventListener('storage',e=>{if(e.key!==GUARDA||!V)return;const o=leeV();if(o&&o.cod===V.cod)for(const p in o.todo)llega(+p,Object.values(o.todo[p]))});
/* Samsung Internet oscurece los colores aunque la página pida solo claro, y desde aquí no se puede evitar: se explica cómo quitarlo, una sola vez */
function oscuro(){
 if(!/SamsungBrowser/i.test(navigator.userAgent))return;try{if(localStorage.getItem('calo-oscuro'))return}catch(e){return}
 if(!V||!('yo'in V)||!C||document.hidden||document.querySelector('dialog[open],.as-crimen')||Gala.puesta()||$('campo')||document.body.classList.contains('telon'))return setTimeout(oscuro,1500);
 try{localStorage.setItem('calo-oscuro','1')}catch(e){}
 abreHoja(`<h2>¿Lo ves oscuro?</h2><p>El navegador de Samsung cambia los colores. Para verlo bien:</p>${pasos(['Toca los <b>tres puntos</b> o las <b>tres rayas</b> del navegador, abajo a la derecha.','Toca <b>«Modo claro»</b>. Si no sale, búscalo en Ajustes.'])}<p class="nota">No se pierde nada. Si ya lo ves claro, no hagas nada.</p><button class="bt rojo" data-a="cierra">Entendido</button>`)}
addEventListener('DOMContentLoaded',()=>{setTimeout(oscuro,1200);const h=codDe(location.hash.slice(1)),o=leeV();
 if(o&&(!h||h===o.cod||h.length<6)){V=o;C=saca();conecta();pinta();return caes()}
 if(o&&h.length===6){entrada();$('cod').value=h;$('une').onsubmit=e=>{e.preventDefault();const c=codDe($('cod').value);if(c.length===6&&!/[IO]/.test(c))pregunta('¿Cambiar de viaje?',`Este móvil ya está en el viaje ${o.cod}.`,'Cambiar',()=>empieza(c,false))};V=null;return}
 entrada()});
