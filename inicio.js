/* ================= ENTRADA ================= */
const codigoDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
/* misión secreta: un sobre lacrado con alguien dentro que espía por la rendija */
const sobre=()=>`<svg class="sbr" viewBox="0 0 124 92" aria-hidden="true"><g stroke="#1b120c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M8 34 62 5l54 29v14H8Z" fill="#1b120c"/><g class="ojos" stroke-width="3"><path d="M36 30q14-2 23 6 1 16-11 16-12-1-12-22ZM88 30q-14-2-23 6-1 16 11 16 12-1 12-22Z" fill="#fff6dc"/><path class="nin" d="M48 39v5M74 39v5" stroke-width="8" fill="none"/></g><path d="M8 34v53h108V34L62 66Z" fill="#e8d19c"/><path d="m8 87 40-30M116 87 76 57" fill="none"/></g><g class="lacre"><path d="M62 43c6-4 9 1 13 3s7 4 6 10 4 9 0 14-7 5-11 8-10 0-15-1-8-5-10-10-1-10 2-15 9-4 15-9Z" fill="#c8281c" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/><path d="M50 57q3-8 11-8" fill="none" stroke="#ff8a70" stroke-width="3" stroke-linecap="round"/><path d="M56.500 58c1-7 13-6 11 1-1 4-6 4-6 8" fill="none" stroke="#f0b428" stroke-width="4.500" stroke-linecap="round"/><circle cx="61.500" cy="72" r="2.700" fill="#f0b428"/></g></svg>`;
/* portada: cuatro maneras de jugar. Los juegos, uno a uno, están en «Minijuegos», que sale de Juegos.catalogo() */
const regalo=()=>dibu('<path d="M34 86h132v92H34Z" fill="#c8281c"/><path d="M24 62h152v30H24Z" fill="#d8402f"/><path d="M88 62h24v116H88Z" fill="#f0b428"/><path d="M100 60C84 20 44 22 50 44c3 13 28 17 50 16 22 1 47-3 50-16 6-22-34-24-50 16Z" fill="#f0b428"/><path d="M66 118v14M134 118v14" stroke-width="9"/><path d="M80 146q20 18 40 0" stroke-width="5"/>');
/* puntuar el menú: un plato con su nota */
const platito=()=>`<svg class="sbr" viewBox="0 0 124 92" aria-hidden="true"><g stroke="#1b120c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="62" cy="54" rx="40" ry="33" fill="#fffdf2"/><ellipse cx="62" cy="54" rx="27" ry="21" fill="#cfe3e6" stroke-width="3"/><path d="M10 24v14q0 7 5 8v38M20 24v14q0 7-5 8M15 24v18M111 84V24q-11 8-9 30h9" fill="none"/><path d="M62 20l9.500 19.500 21.500 3-15.500 15 3.700 21.500L62 68.800 42.800 79l3.700-21.500-15.500-15 21.500-3Z" fill="#f0b428" stroke-width="4"/></g></svg>`;
/* el viaje: una maleta con sus pegatinas */
const maletita=()=>`<svg class="sbr" viewBox="0 0 124 92" aria-hidden="true"><g stroke="#1b120c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M46 26V12q0-6 6-6h20q6 0 6 6v14" fill="none"/><rect x="10" y="26" width="104" height="58" rx="10" fill="#1f6f78"/><path d="M30 26v58M94 26v58" fill="none"/><circle cx="52" cy="48" r="11" fill="#f0b428" stroke-width="4"/><path d="M62 74 74 52l12 22Z" fill="#fff6dc" stroke-width="4"/></g></svg>`;
const enViaje=()=>{try{const v=JSON.parse(localStorage.getItem('calo-viaje'));return !!v&&typeof v.yo==='number'}catch(e){return false}};
const PORTADA=[
 [{eq:2,isla:1},'La isla del turrón','Por equipos','Tirad el dado y llegad los primeros a la cima. Basta un móvil por equipo.','isla-m-lejos'],
 [{},'Todos contra todos','Con móviles','La ruleta de juegos. Cada uno con su móvil, o por equipos: se hacen en la sala.','pose7'],
 ['mini','Minijuegos','Uno suelto','Aquí están todos los juegos. Elegid uno y a jugar.','time'],
 ['amigo.html','El regalo del amigo invisible','Para los regalos','El orden de los regalos y quién ha hecho cada uno.',()=>Iconos.de('amigo-invisible',regalo)]];
/* abre la sala tal como se ha pedido en la portada; en la sala se puede cambiar */
function abrirSala(modo){A();llenar();MODO=modo;try{/* si vienen de «Modos», la sala y su gente siguen; si no, partida nueva */VUELVE=!!sessionStorage.getItem('calo-modos');sessionStorage.removeItem('calo-modos');if(!VUELVE)sessionStorage.removeItem(CLAVE)}catch(e){}history.replaceState(null,'','#tele');abrirTele();verLlena()}
const miCodigo=()=>{try{const y=JSON.parse(localStorage.getItem('calo-mision-yo'));return y&&Array.isArray(y.m)&&/^[A-Z]{4}$/.test(y.c)?y.c:''}catch(e){return ''}};
/* este móvil estaba en una partida: se vuelve con un toque, sin escanear. Solo si guarda todavía su sitio */
function volver(){let h='';const pon=(x,u,t)=>`<a class="volver" href="${u}#${x.c}">${typeof x.f==='number'||Personajes.vale(x.f)||Retrato.vale(x.f)?caraSVG(x.f,'#f0b428'):''}<span><b>${t}</b><small>Eres ${esc(x.n)} · sala ${x.c}</small></span></a>`;
 try{const j=Vuelta.ultima('juego'),m=Vuelta.ultima('menu');if(j&&localStorage.getItem('calo-id-'+j.c))h+=pon(j,'','Volver a la partida');if(m&&(!j||m.t>j.t))h+=pon(m,'menu.html','Volver a puntuar el menú')}catch(e){}return h}
function portada(aviso){
 const mia=miCodigo(),dib=d=>typeof d==='function'?d():`<img src="img/corto/${d}.webp" alt="">`;
 $('app').innerHTML=`<section class="hoja portal"><h1>${cut('El cuñado sabelotodo')}</h1>${volver()}
 <div class="pjs">${PORTADA.map(([u,n,c,q,d],k)=>{const w=u.at&&u!=='mini';return `<${w?`a href="${u}"`:`button id="${['crea','libre','mini'][k]}"${u==='mini'?'':' data-abre'}`} class="pj"><i>${dib(d)}</i><span><b>${n}</b><small>${c}</small><em>${q}</em></span></${w?'a':'button'}>`}).join('')}</div>
 <div class="ppie">${mia?`<a class="secre mia" href="mision.html#${mia}">${sobre()}<span><b>Mi misión</b><small>Que no la vea nadie</small></span></a>`:''}<form id="une" novalidate><label for="cod">¿Ya hay partida? <span>Escribe las 4 letras de la tele</span></label><div class="row"><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCD" aria-label="Las 4 letras de la tele" aria-describedby="coderr"><button class="btn">Entrar</button></div><p class="fallo" id="coderr" role="alert"></p></form>
 <a class="secre viaje antes" href="viaje.html">${maletita()}<span><b>El viaje</b><small>${enViaje()?'Seguir jugando':'Zaragoza, para todos los días'}</small></span></a><a class="secre" href="menu.html">${platito()}<span><b>Puntuar el menú</b><small>Estrellas para cada plato</small></span></a><a class="secre" href="mision.html">${sobre()}<span><b>Misiones secretas</b><small>Repartidlas antes de empezar</small></span></a></div></section>`;
 $('crea').onclick=()=>abrirSala(PORTADA[0][0]);$('libre').onclick=()=>abrirSala(PORTADA[1][0]);$('mini').onclick=catalogo;
 /* en la tele, el mando empieza sobre la partida; en un móvil no se abre el teclado ni se marca nada */
 if(!aviso&&innerWidth>900&&!matchMedia('(pointer:coarse) and (hover:none)').matches)$('crea').focus({preventScroll:true});
 const falla=t=>{$('coderr').textContent=t;$('cod').setAttribute('aria-invalid',!!t)};
 $('cod').oninput=e=>{const c=codigoDe(e.target.value);if(e.target.value!==c)e.target.value=c;falla('')};
 $('une').onsubmit=e=>{e.preventDefault();const c=codigoDe($('cod').value),mal=!c?'Escribe el código que sale en la tele.':c.length<4?`Faltan letras: son 4 y has puesto ${c.length}.`:/[IO]/.test(c)?'Los códigos no llevan ni I ni O. Míralo otra vez en la tele.':!navigator.onLine?'No tienes conexión a internet. Revisa el wifi o los datos.':'';
  falla(mal);if(mal){$('cod').focus();return}location.hash=c};
 if(aviso)falla(aviso);
}
/* Minijuegos: todos, por grupos (plegados en el móvil). Se vuelve a hacer cada vez que se abre: lo que se añada en otro sitio aparece aquí.
   Con página propia se abre allí; si no, la sala con solo ese juego */
function catalogo(){
 const d=document.createElement('dialog'),l=Juegos.catalogo(),ancha=innerWidth>900;d.id='catal';d.setAttribute('aria-labelledby','catt');
 const pon=x=>`<${x.u?`a href="${esc(x.u)}"`:`button data-abre="${esc(x.id)}"`} class="cj1">${x.d?`<i>${x.d}</i>`:''}<b>${esc(x.n)}</b><span>${esc(x.q)}</span><small>${esc(x.m)}</small></${x.u?'a':'button'}>`;
 d.innerHTML=`<header><h2 id="catt">Minijuegos</h2><span>${l.reduce((a,g)=>a+g.js.length,0)} para elegir</span><button class="btn red" data-c>Volver</button></header><div class="cats" tabindex="-1">${l.map(g=>`<details${ancha?' open':''}><summary>${g.t} <b>${g.js.length}</b> <small>${g.x}</small></summary><div class="catg">${g.js.map(pon).join('')}</div></details>`).join('')}</div>`;
 document.body.append(d);d.onclick=e=>{const j=e.target.closest('[data-abre]');if(j){d.onclose=null;d.close();d.remove();return abrirSala({juego:j.dataset.abre})}if(e.target===d||e.target.closest('[data-c]'))d.close()};
 d.onclose=()=>{d.remove();const b=$('mini');if(b)b.focus({preventScroll:true})};d.showModal();d.querySelector(ancha?'.cj1':'[data-c]').focus({preventScroll:true});
}
/* flechas del teclado o del mando, solo en la portada: van al botón más cercano en esa dirección; en el catálogo, además, desplazan */
addEventListener('keydown',e=>{
 const D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!D||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!document.querySelector('.portal'))return;
 const a=document.activeElement,cat=$('catal');if(document.querySelector('dialog[open]:not(#catal)')||a.matches('input')&&D[0]&&a.value)return;
 const [x,y]=D,vis=[...(cat||document).querySelectorAll(cat?'a,button,summary':'.portal a,.portal button,.portal input,#llena')].filter(b=>b!==a&&b.offsetParent!==null&&!b.closest('details:not([open])>.catg')||b.id==='llena'&&!b.hidden&&b!==a);
 e.preventDefault();if(!cat&&(a===document.body||!a.closest('.portal,#llena'))){$('crea').focus();return}
 const r=a.getBoundingClientRect();let m=null,min=1e9;
 for(const b of vis){const q=b.getBoundingClientRect(),
   delante=x?(x>0?q.left-r.right:r.left-q.right):(y>0?q.top-r.bottom:r.top-q.bottom),fuera=x?Math.max(0,q.top-r.bottom,r.top-q.bottom):Math.max(0,q.left-r.right,r.left-q.right),
   centro=x?Math.abs(q.top+q.height/2-r.top-r.height/2):Math.abs(q.left+q.width/2-r.left-r.width/2);
  if(delante<-6||x&&fuera>0&&cat)continue;const n=delante+fuera*3+centro*.2;if(n<min){min=n;m=b}}
 if(cat&&y){const c=cat.querySelector('.cats'),t=c.getBoundingClientRect(),q=m&&m.getBoundingClientRect(),alto=c.clientHeight*.6,sube=y<0&&c.scrollTop>1,baja=y>0&&c.scrollTop+c.clientHeight<c.scrollHeight-1;
  if((sube||baja)&&!(q&&c.contains(m)&&q.top>=t.top&&q.bottom<=t.bottom)){c.scrollBy({top:y*alto,behavior:'instant'});return}}
 if(m)m.focus();
});
/* pantalla completa (no en los móviles de los jugadores) */
const raiz=document.documentElement,pideLlena=raiz.requestFullscreen||raiz.webkitRequestFullscreen;
const esLlena=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches;
function llenar(){if(!pideLlena||esLlena())return;try{const r=pideLlena.call(raiz,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function verLlena(){$('llena').hidden=!pideLlena||esLlena()||!!M||document.body.classList.contains('entele')/* en la tele, desde «Ajustes» */}
$('llena').onclick=llenar;['fullscreenchange','webkitfullscreenchange','resize'].forEach(e=>document.addEventListener(e,verLlena));addEventListener('resize',verLlena);
function entrar(){let h=location.hash.slice(1);if(/^(musica|familia)=/.test(h)){/* enlace privado de la tele: la clave de las canciones y los nombres de la familia, que no están en la web */
 const q=new URLSearchParams(h);if(q.get('musica'))abrirIncluidas(q.get('musica'));if(q.get('familia'))ponFamilia(q.get('familia'));h='';history.replaceState(null,'',location.pathname+location.search)}if(h==='tele')abrirTele();else if(codigoDe(h).length===4&&h.length===4)abrirMovil(codigoDe(h));else{portada(h&&h!=='tele'?'Ese enlace no lleva un código válido. Escríbelo aquí.':'');cargarMusica()}verLlena()}
addEventListener('hashchange',()=>{if(location.hash!=='#tele'||!G)location.reload()});
entrar();
/* si en este móvil hay una misión secreta guardada, una pestañita arriba la abre en otra pestaña: la partida sigue donde estaba */
function miMision(){const c=miCodigo();if(c)$('app').insertAdjacentHTML('afterend',`<p id="mimision"><a class="secre" target="_blank" rel="noopener" href="mision.html#${c}">${sobre()}<b>Mi misión</b></a></p>`)}
if(document.body.classList.contains('enmovil'))miMision();
