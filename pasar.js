/* ================= PASAR: el botón de quien lleva la partida =================
   Uno solo, en la esquina de la tele, en todas las fases y para todos los juegos: pasar a lo siguiente, saltar la ronda
   o saltar el juego entero. Un juego nuevo no tiene que hacer nada: usa sus fases y su cerrar().
   Una ronda saltada no da turrones ni rompe rachas, y a quien le tocaba un papel le vuelve a tocar. */
const EN_RONDA=['elegir','jugar','votar','juicio','suspense'];
const puedeSaltar=q=>q==='ronda'?EN_RONDA.includes(G.fase):!G.desem&&[...EN_RONDA,'cartel','reveal'].includes(G.fase);
const loQueSigue=()=>(EN_RONDA.includes(G.fase)&&(Cara.va()?Cara.seguir():Bomba.va()?Bomba.pasa():G.juego==='trola'?Trola.seguir()||{piensa:G.d.visto?'Que empiece a contar':'Que cuente otra persona',abre:'Dejarlo sin resolver'}[G.d.paso]:G.juego==='encuesta'?Encuesta.pasar():G.juego==='letras'?Letras.pasar():G.juego==='subasta'?Subasta.boton():G.juego==='rosco'&&Rosco.boton()))||({elegir:porElegir().length?'Que decida la suerte':'Empezar ya la ronda',jugar:Pesa.espera()?'Siguiente pareja':G.juego==='bicho'?Impostor.textoPasar():G.juego==='dibujo'?'Acabar de dibujar':G.juego==='busca'?'Cerrar la búsqueda':G.juego==='maletin'?'Acabar ya el tiempo':G.juego==='crono'?'Cerrar los intentos':'Cerrar ya las respuestas',votar:'Cerrar ya la votación'})[G.fase]||textoSeguir();
/* sin esperar a nadie. En el dibujo y en la línea del tiempo se dan 5 segundos, para que los móviles manden lo que haya; al volver a tocar, ya */
function pasarYa(){
 const f=G.fase;
 if(f==='jugar'&&['dibujo','linea','cuela'].includes(G.juego)&&!(G.hasta&&quedan()<=5))cerrarPronto();
 else if(f==='jugar'||f==='votar')cerrar();
 else if(f!=='sala'&&f!=='gira')seguir()}
function dejarRonda(){clearTimeout(cierre);cierre=0;clearTimeout(tPaso);devolver();G.hasta=0;music('ambiente')}
function saltar(q){
 if(!puedeSaltar(q))return;
 if(G.desem){dejarRonda();G.resp={};desempatar([]);podio();return}
 const deRonda=EN_RONDA.includes(G.fase),nombre=juego(G.juego).name;if(deRonda)dejarRonda();
 G.resp={};G.d={};
 if(q==='ronda'){toast('Ronda saltada: sin turrones');if(G.ronda<rondas()&&!faltan()){ronda();return}}else toast('Se salta «'+nombre+'»');
 if(acabado())podio();else if(q==='juego'&&(!G.ronda||G.ronda===1&&deRonda))fase('ruleta');else irTabla()}
/* ---- en la tele ---- */
let pasaSeguro=false;
function pasarPinta(){
 let b=$('pasar');if(!b){b=document.createElement('button');b.id='pasar';b.dataset.p='abre';b.setAttribute('aria-label','Pasar o saltar');b.title='Pasar o saltar';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5l8 7-8 7ZM11 5l8 7-8 7ZM19 5h3v14h-3Z" fill="currentColor"/></svg>';document.body.appendChild(b)}
 b.hidden=!G||G.fase==='sala';const d=$('dpasa');if(d&&d.open){if(b.hidden)d.close();else if(d.dataset.k!==G.k+G.fase)pasarPanel()}}
function pasarPanel(){
 let d=$('dpasa');if(!d){d=document.createElement('dialog');d.id='dpasa';document.body.appendChild(d);d.addEventListener('close',()=>pasaSeguro=false)}
 if(d.dataset.k!==G.k+G.fase)pasaSeguro=false;d.dataset.k=G.k+G.fase;const s=loQueSigue(),b=(p,t,x,no)=>`<button class="btn ${x}" data-p="${p}" ${no?'disabled':''}>${esc(t)}</button>`;
 d.innerHTML=pasaSeguro?`<h2>¿Saltar «${esc(juego(G.juego).name)}» entero?</h2><p>No se juegan las rondas que quedan. Los turrones ya ganados se conservan.</p><div class="ops">${b('juegosi','Sí, saltar el juego','big red')}${b('no','No, seguir jugando','ghost')}</div>`
  :`<h2>¿Pasamos?</h2><div class="ops">${b('ya',s||'La ruleta está girando','big red',!s)}${b('ronda','Saltar esta ronda, sin turrones','',!puedeSaltar('ronda'))}${b('juego','Saltar el juego entero','',!puedeSaltar('juego'))}${b('cierra','Volver','ghost')}</div>`;
 if(!d.open)d.showModal()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-p]');if(!b||!G||eligiendo)return;A();const p=b.dataset.p,d=$('dpasa');
 if(p==='abre'){pasarPanel();return}
 if(p==='juego'){pasaSeguro=true;pasarPanel();return}
 if(p==='no'){pasaSeguro=false;pasarPanel();return}
 d.close();if(p==='ya')pasarYa();if(p==='ronda')saltar('ronda');if(p==='juegosi')saltar('juego')});
document.addEventListener('change',e=>{if(e.target.id!=='elmando'||!G)return;G.cap=e.target.value;tick();if(['sala','ruleta'].includes(G.fase))pintar();emitir()});
