/* ================= ENTRADA ================= */
const codigoDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
function portada(){
 $('app').innerHTML=`<section class="home"><div class="fecha"><span>Edición de sobremesa</span><span>${hoy()}</span><span>Precio: una calada</span></div><h1>${cut('Calo sin Cansancio')}</h1><div class="plana"><figure class="foto"><i class="celo"></i><i class="celo b"></i>${escena()}<figcaption>La pandilla, minutos antes de que empezaran las discusiones por el marcador.</figcaption></figure><div class="lead"><h2>La tele pregunta, vuestros móviles responden</h2><p>Abre la partida en la tele. Cada amigo escanea el código, escribe su nombre y juega desde su móvil. Sin cuentas ni descargas.</p><div class="row"><button class="btn big red" id="crea">Abrir partida en la tele</button></div><form id="une"><label for="cod">¿Ya hay partida? Escribe el código de la tele</label><div class="row"><input id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD"><button class="btn">Entrar</button></div></form></div></div><h2 class="secc">En esta edición</h2><div class="recortes">${JUEGOS.map((g,i)=>`<article class="clip r${i%4}">${DIB[g.id]()}<div><h3>${esc(g.name)}</h3><p>${esc(g.pasos[1])}</p>${g.min>2?`<p class="note">Desde ${g.min} jugadores</p>`:''}</div></article>`).join('')}</div></section>`;
 $('crea').onclick=()=>{A();llenar();try{sessionStorage.removeItem(CLAVE)}catch(e){}history.replaceState(null,'','#tele');abrirTele()};
 $('une').onsubmit=e=>{e.preventDefault();const c=codigoDe($('cod').value);if(c.length!==4){toast('El código tiene 4 letras');return}location.hash=c};
}
/* pantalla completa (no en los móviles de los jugadores) */
const raiz=document.documentElement,pideLlena=raiz.requestFullscreen||raiz.webkitRequestFullscreen;
const esLlena=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches;
function llenar(){if(!pideLlena||esLlena())return;try{const r=pideLlena.call(raiz,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function verLlena(){$('llena').hidden=!pideLlena||esLlena()||!!M}
$('llena').onclick=llenar;['fullscreenchange','webkitfullscreenchange','resize'].forEach(e=>document.addEventListener(e,verLlena));addEventListener('resize',verLlena);
function entrar(){let h=location.hash.slice(1);if(h.startsWith('musica=')){abrirIncluidas(h.slice(7));h='';history.replaceState(null,'',location.pathname+location.search)}if(h==='tele')abrirTele();else if(codigoDe(h).length===4&&h.length===4)abrirMovil(codigoDe(h));else{portada();cargarMusica()}verLlena()}
addEventListener('hashchange',()=>{if(location.hash!=='#tele'||!G)location.reload()});
entrar();
