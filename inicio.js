/* ================= ENTRADA ================= */
const codigoDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
function portada(aviso){
 $('app').innerHTML=`<section class="home"><div class="fecha"><span>Edición especial de Navidad</span><span>${hoy()}</span><span>Precio: un turrón</span></div><h1>${cut('El cuñado sabelotodo')}</h1><div class="plana"><figure class="foto"><i class="celo"></i><i class="celo b"></i><img class="cartelera" src="img/corto/portada.webp" width="1344" height="756" alt="Dibujo animado antiguo: el cuñado, subido a la mesa, da lecciones y toda la familia se ríe"><figcaption>La familia, minutos antes de que el cuñado dijera «eso lo sabía yo».</figcaption></figure><div class="lead"><h2>La tele pregunta, vuestros móviles responden</h2><p>Recoged los platos y abrid la partida en la tele. Cada uno escanea el código, escribe su nombre y juega desde su móvil. De los nietos a los abuelos, sin cuentas ni descargas.</p><div class="row"><button class="btn big red" id="crea">Abrir partida en la tele</button></div><form id="une" novalidate><label for="cod">¿Ya hay partida? Escribe las 4 letras que salen en la tele</label><div class="row"><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCD" aria-describedby="coderr"><button class="btn">Entrar</button></div><p class="fallo" id="coderr" role="alert"></p></form></div></div><h2 class="secc">En esta edición</h2><div class="recortes">${JUEGOS.map((g,i)=>`<article class="clip r${i%4}">${DIB[g.id]()}<div><h3>${esc(g.name)}</h3><p>${esc({time:'Una foto antigua: ¿de dónde es y de qué año?',cerca:'Nadie sabe la cifra exacta. Gana quien menos se equivoque.',amigo:'Uno dice la verdad y los demás intentan adivinarla.',reto:'Cinco respuestas contra el reloj. Lo repetido no vale.',bicho:'Todos conocen la palabra menos uno. A ver si lo pilláis.',quien:'Votad en secreto a quien mejor le pegue la pregunta.'}[g.id]||g.pasos[0])}</p>${g.min>2?`<p class="note">Desde ${g.min} jugadores</p>`:''}</div></article>`).join('')}</div></section>`;
 $('crea').closest('.row').insertAdjacentHTML('afterend','<p class="row"><a class="btn teal" style="text-decoration:none" href="clave.html">El soplo: palabras por equipos</a></p>');
 $('crea').onclick=()=>{A();llenar();try{sessionStorage.removeItem(CLAVE)}catch(e){}history.replaceState(null,'','#tele');abrirTele()};
 $('une').insertAdjacentHTML('afterend','<p class="row"><a class="btn sm ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="amigo.html">Ruleta del amigo invisible</a></p>');
 $('une').nextElementSibling.insertAdjacentHTML('beforeend','<a class="btn sm ghost" style="text-decoration:none;display:inline-grid;place-items:center;font:800 .92em var(--txt);padding-inline:.6em" href="mision.html">Misión secreta</a>');
 const falla=t=>{$('coderr').textContent=t;$('cod').setAttribute('aria-invalid',!!t)};
 $('cod').oninput=e=>{const c=codigoDe(e.target.value);if(e.target.value!==c)e.target.value=c;falla('')};
 $('une').onsubmit=e=>{e.preventDefault();const c=codigoDe($('cod').value),mal=!c?'Escribe el código que sale en la tele.':c.length<4?`Faltan letras: son 4 y has puesto ${c.length}.`:/[IO]/.test(c)?'Los códigos no llevan ni I ni O. Míralo otra vez en la tele.':!navigator.onLine?'No tienes conexión a internet. Revisa el wifi o los datos.':'';
  falla(mal);if(mal){$('cod').focus();return}location.hash=c};
 if(aviso)falla(aviso);
}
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
/* si en este móvil hay una misión secreta guardada, un botón al pie la abre en otra pestaña: la partida sigue donde estaba */
function miMision(){try{const y=JSON.parse(localStorage.getItem('calo-mision-yo'));if(!y||!Array.isArray(y.m)||!/^[A-Z]{4}$/.test(y.c))return;
 $('app').insertAdjacentHTML('afterend',`<p id="mimision" style="margin:0;padding:0 0 18px;text-align:center"><a class="btn sm ghost" style="display:inline-block;text-decoration:none" target="_blank" rel="noopener" href="mision.html#${y.c}">Mi misión</a></p>`)}catch(e){}}
if(document.body.classList.contains('enmovil'))miMision();
