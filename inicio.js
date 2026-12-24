/* ================= ENTRADA ================= */
const codigoDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
/* portada: la partida con móviles y, al lado, lo que se abre en su página. El catálogo entero sale de Juegos.catalogo() */
const regalo=()=>dibu('<path d="M34 86h132v92H34Z" fill="#c8281c"/><path d="M24 62h152v30H24Z" fill="#d8402f"/><path d="M88 62h24v116H88Z" fill="#f0b428"/><path d="M100 60C84 20 44 22 50 44c3 13 28 17 50 16 22 1 47-3 50-16 6-22-34-24-50 16Z" fill="#f0b428"/><path d="M66 118v14M134 118v14" stroke-width="9"/><path d="M80 146q20 18 40 0" stroke-width="5"/>');
const PORTADA=[
 ['mision.html','Misión secreta','Antes de cenar','Un encargo secreto para cada uno durante toda la cena.','bicho'],
 ['amigo.html','Amigo invisible','Para los regalos','El orden de los regalos y quién ha hecho cada uno.',regalo],
 ['cara.html','Cara a cara','Sin móviles','Parejas y equipos al azar, y pruebas en persona.','amigo'],
 ['clave.html','El soplo','Por equipos','Adivinad las palabras con una sola pista.','pose2']];
const miCodigo=()=>{try{const y=JSON.parse(localStorage.getItem('calo-mision-yo'));return y&&Array.isArray(y.m)&&/^[A-Z]{4}$/.test(y.c)?y.c:''}catch(e){return ''}};
function portada(aviso){
 const mia=miCodigo(),dib=d=>typeof d==='function'?d():`<img src="img/corto/${d}.webp" alt="">`;
 $('app').innerHTML=`<section class="hoja portal"><h1>${cut('El cuñado sabelotodo')}</h1>
 <div class="pjs"><button class="pj gran" id="crea"><img src="img/corto/portada.webp" width="1344" height="756" alt=""><span><b>Partida con móviles</b><em>La tele pregunta y cada uno responde con su móvil. Escaneáis el código y tocáis vuestra cara.</em></span></button>
 ${PORTADA.map(([u,n,c,q,d])=>`<a class="pj" href="${u}"><i>${dib(d)}</i><span><b>${n}</b><small>${c}</small><em>${q}</em></span></a>`).join('')}</div>
 <div class="ppie">${mia?`<a class="btn mia" href="mision.html#${mia}">Mi misión</a>`:''}<form id="une" novalidate><label for="cod">¿Ya hay partida? <span>Escribe las 4 letras de la tele</span></label><div class="row"><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCD" aria-describedby="coderr"><button class="btn">Entrar</button></div><p class="fallo" id="coderr" role="alert"></p></form>
 <button class="btn ghost" id="todos">Ver todos los juegos</button></div></section>`;
 $('crea').onclick=()=>{A();llenar();try{sessionStorage.removeItem(CLAVE)}catch(e){}history.replaceState(null,'','#tele');abrirTele()};
 $('todos').onclick=catalogo;
 /* en la tele, el mando empieza sobre la partida; en un móvil no se abre el teclado ni se marca nada */
 if(!aviso&&innerWidth>900&&!matchMedia('(pointer:coarse) and (hover:none)').matches)$('crea').focus({preventScroll:true});
 const falla=t=>{$('coderr').textContent=t;$('cod').setAttribute('aria-invalid',!!t)};
 $('cod').oninput=e=>{const c=codigoDe(e.target.value);if(e.target.value!==c)e.target.value=c;falla('')};
 $('une').onsubmit=e=>{e.preventDefault();const c=codigoDe($('cod').value),mal=!c?'Escribe el código que sale en la tele.':c.length<4?`Faltan letras: son 4 y has puesto ${c.length}.`:/[IO]/.test(c)?'Los códigos no llevan ni I ni O. Míralo otra vez en la tele.':!navigator.onLine?'No tienes conexión a internet. Revisa el wifi o los datos.':'';
  falla(mal);if(mal){$('cod').focus();return}location.hash=c};
 if(aviso)falla(aviso);
}
/* todos los juegos, por grupos. Se vuelve a hacer cada vez que se abre: lo que se añada en otro sitio aparece aquí */
function catalogo(){
 const d=document.createElement('dialog');d.id='catal';d.setAttribute('aria-labelledby','catt');
 const pon=(x,t)=>`<${x.u?`a href="${esc(x.u)}"`:'div'} class="cj1">${x.d?`<i>${x.d}</i>`:''}<b>${esc(x.n)}</b><span>${esc(x.q)}</span><small>${esc(x.m)}</small></${x.u?'a':'div'}>`;
 const l=Juegos.catalogo();
 d.innerHTML=`<header><h2 id="catt">Todos los juegos</h2><span>${l.reduce((a,g)=>a+g.js.length,0)} en total</span><button class="btn red" data-c>Volver</button></header><div class="cats" tabindex="-1">${l.map(g=>`<h3>${g.t} <small>${g.x}</small></h3><div class="catg">${g.js.map(pon).join('')}</div>`).join('')}</div>`;
 document.body.append(d);d.onclick=e=>{if(e.target===d||e.target.closest('[data-c]'))d.close()};d.onclose=()=>{d.remove();const b=$('todos');if(b)b.focus({preventScroll:true})};d.showModal();d.querySelector('[data-c]').focus();
}
/* flechas del teclado o del mando, solo en la portada: van al botón más cercano en esa dirección; en el catálogo, además, desplazan */
addEventListener('keydown',e=>{
 const D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!D||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!document.querySelector('.portal'))return;
 const a=document.activeElement,cat=$('catal');if(document.querySelector('dialog[open]:not(#catal)')||a.matches('input')&&D[0]&&a.value)return;
 const [x,y]=D,vis=[...(cat||document).querySelectorAll(cat?'a,button':'.portal a,.portal button,.portal input,#llena')].filter(b=>b!==a&&b.offsetParent!==null||b.id==='llena'&&!b.hidden&&b!==a);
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
function verLlena(){$('llena').hidden=!pideLlena||esLlena()||!!M}
$('llena').onclick=llenar;['fullscreenchange','webkitfullscreenchange','resize'].forEach(e=>document.addEventListener(e,verLlena));addEventListener('resize',verLlena);
function entrar(){let h=location.hash.slice(1);if(/^(musica|familia)=/.test(h)){/* enlace privado de la tele: la clave de las canciones y los nombres de la familia, que no están en la web */
 const q=new URLSearchParams(h);if(q.get('musica'))abrirIncluidas(q.get('musica'));if(q.get('familia'))ponFamilia(q.get('familia'));h='';history.replaceState(null,'',location.pathname+location.search)}if(h==='tele')abrirTele();else if(codigoDe(h).length===4&&h.length===4)abrirMovil(codigoDe(h));else{portada(h&&h!=='tele'?'Ese enlace no lleva un código válido. Escríbelo aquí.':'');cargarMusica()}verLlena()}
addEventListener('hashchange',()=>{if(location.hash!=='#tele'||!G)location.reload()});
entrar();
/* si en este móvil hay una misión secreta guardada, una pestañita arriba la abre en otra pestaña: la partida sigue donde estaba */
function miMision(){const c=miCodigo();if(c)$('app').insertAdjacentHTML('afterend',`<p id="mimision" style="position:absolute;z-index:40;top:0;left:50%;transform:translateX(-50%);margin:0"><a style="display:block;padding:5px 14px 6px;border:3px solid var(--ink);border-top:0;border-radius:0 0 14px 14px;background:var(--yel);color:var(--ink);font:800 14px/1.1 var(--txt);text-decoration:none;white-space:nowrap" target="_blank" rel="noopener" href="mision.html#${c}">Mi misión</a></p>`)}
if(document.body.classList.contains('enmovil'))miMision();
