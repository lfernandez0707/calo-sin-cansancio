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
function dejarRonda(){repite=[];clearTimeout(cierre);cierre=0;clearTimeout(tPaso);devolver();G.hasta=0;music('ambiente')}
function saltar(q){
 if(!puedeSaltar(q))return;
 if(G.desem){dejarRonda();G.resp={};desempatar([]);podio();return}
 const deRonda=EN_RONDA.includes(G.fase),nombre=juego(G.juego).name;if(deRonda)dejarRonda();
 G.resp={};G.d={};
 if(q==='ronda'){toast('Ronda saltada: sin turrones');if(Rondas.otra()){ronda();return}}else toast('Se salta «'+nombre+'»');
 if(acabado())podio();else if(q==='juego'&&(!G.ronda||G.ronda===1&&deRonda))fase('ruleta');else irTabla()}
/* ---- en la tele ---- */
let pasaSeguro=false;
function pasarPinta(){
 let b=$('pasar');if(!b){b=document.createElement('button');b.id='pasar';b.dataset.p='abre';b.setAttribute('aria-label','Pasar o saltar');b.title='Pasar o saltar';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5l8 7-8 7ZM11 5l8 7-8 7ZM19 5h3v14h-3Z" fill="currentColor"/></svg>';document.body.appendChild(b)}
 let m=$('salir');if(!m){m=document.createElement('button');m.id='salir';m.dataset.t='modos';m.textContent='◀ Menú';document.body.appendChild(m)}m.hidden=!G||G.fase==='sala';
 b.hidden=!G||G.fase==='sala';const d=$('dpasa');if(d&&d.open){if(b.hidden)d.close();else if(d.dataset.k!==G.k+G.fase)pasarPanel()}}
function pasarPanel(){
 let d=$('dpasa');if(!d){d=document.createElement('dialog');d.id='dpasa';document.body.appendChild(d);d.addEventListener('close',()=>pasaSeguro=false)}
 if(d.dataset.k!==G.k+G.fase)pasaSeguro=false;d.dataset.k=G.k+G.fase;const s=loQueSigue(),b=(p,t,x,no)=>`<button class="btn ${x}" data-p="${p}" ${no?'disabled':''}>${esc(t)}</button>`;
 d.innerHTML=pasaSeguro?`<h2>¿Saltar «${esc(juego(G.juego).name)}» entero?</h2><p>No se juegan las rondas que quedan. Los turrones ya ganados se conservan.</p><div class="ops">${b('juegosi','Sí, saltar el juego','big red')}${b('no','No, seguir jugando','ghost')}</div>`
  :`<h2>¿Pasamos?</h2><div class="ops">${b('cambia','Cambiar por otra','big red',!cambiable())}${b('ya',s||(Isla.va()?'La ficha está en marcha':'La ruleta está girando'),cambiable()?'':'big red',!s)}${b('ronda','Saltar esta ronda, sin turrones','',!puedeSaltar('ronda'))}${b('juego','Saltar el juego entero','',!puedeSaltar('juego'))}${Rondas.cortable()?b('corta','Cortar aquí: si hay empate, decide el dado',''):''}${b('cierra','Volver','ghost')}</div>`;
 if(!d.open)d.showModal()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-p]');if(!b||!G||eligiendo)return;A();const p=b.dataset.p,d=$('dpasa');
 if(p==='abre'){pasarPanel();return}
 if(p==='juego'){pasaSeguro=true;pasarPanel();return}
 if(p==='no'){pasaSeguro=false;pasarPanel();return}
 d.close();if(p==='cambia')cambiar();if(p==='ya')pasarYa();if(p==='ronda')saltar('ronda');if(p==='juegosi')saltar('juego');if(p==='corta')Rondas.corta()});
document.addEventListener('change',e=>{if(e.target.id!=='elmando'||!G)return;G.cap=e.target.value;tick();if(['sala','ruleta'].includes(G.fase))pintar();emitir()});
/* ================= CAMBIAR POR OTRA: la misma ronda con otra pregunta, las veces que haga falta =================
   Vale para todos los juegos sin que hagan nada: plantean la ronda desde plantear() y reparten los papeles con Reglas.turno.
   Antes de plantear se guarda cómo estaba la partida y, desde ahí, a quién le toca cada papel. Al cambiar se vuelve a ese
   punto y se plantea otra vez, con los mismos papeles y sin turrones. Lo ya visto lo apunta cada juego, fuera de G. */
/* con el rosco ya acabado, o en la trola sin nadie que cuente, no queda nada que cambiar */
const cambiable=()=>Isla.cambiable()||EN_RONDA.includes(G.fase)&&G.fase!=='elegir'&&!(G.juego==='trola'&&!G.j[G.d.prota])&&!(G.juego==='rosco'&&G.d.est==='fin');
const NO_VUELVE=['codigo','j','orden','fuera','con','deja','meq','cfg','cap','v','k','resp','isla','prt','vez'];
let cambiando=false,repite=[];
function apuntaVez(){
 if(!cambiando)repite=[];const o={};Object.keys(G).forEach(c=>{if(!NO_VUELVE.includes(c))o[c]=G[c]});G.vez={s:JSON.stringify(o),t:[],van:G.orden.slice()}}
{const turno=Reglas.turno;Reglas.turno=(ids,cuenta,no)=>{
 let id=repite.shift();if(ids.includes(id)&&(id!==no||ids.length<2))cuenta[id]=(cuenta[id]||0)+1;else id=turno(ids,cuenta,no);
 if(typeof G!=='undefined'&&G&&G.vez&&G.vez.t.length<60)G.vez.t.push(id);return id}}
{const plantea0=plantear,cambia0=cambiarId;
 plantear=()=>{apuntaVez();plantea0()};
 cambiarId=(v,n)=>{const z=G.vez;if(z){const q=x=>x===v?n:x;z.s=z.s.split('"'+v+'"').join('"'+n+'"');z.t=z.t.map(q);z.van=z.van.map(q)}cambia0(v,n)}}
function cambiar(){
 if(Isla.cambia())return;if(!cambiable()){toast('Ahora no hay nada que cambiar');return}
 clearTimeout(cierre);cierre=0;clearTimeout(tPaso);toast('Va otra: esta no cuenta');
 if(G.desem){desempate(G.desem);return}
 if(Cara.va()){Cara.cambia();return}
 if(G.juego==='trola'){G.k=azar(4);G.resp={};Trola.plantea();return}/* cuenta la misma persona, con otro papel */
 const d=G.d;
 if(G.juego==='rosco'&&G.fase==='juicio'){/* otra definición de la misma letra: el reloj espera */
  delete G.ros.q[d.tu][d.i];if(d.est!=='listos'){d.est='va';d.juez=Rosco.juez()}d.n++;d.df='';pintar();emitir();return}
 if(!G.vez){otra(true);return}
 const era=G.vez,van=G.juego==='rosco'?{rosco:(G.ros||{}).jug}:G.juego==='maletin'?{mal:[d.mira,d.decide],mira:[d.mira]}:{};
 Object.keys(G).forEach(c=>{if(!NO_VUELVE.includes(c))delete G[c]});Object.assign(G,JSON.parse(era.s));G.orden.filter(i=>!era.van.includes(i)).forEach(nivelar);/* quien ha entrado a media ronda */
 if(G.juego==='encuesta'&&G.enc&&G.enc.cola)G.enc.cola.shift();/* el panel de esta ronda se tira */
 /* estos dos no reparten con Reglas.turno: un empujón mientras se plantea, para que salgan los mismos */
 const empuja=n=>Object.keys(van).forEach(r=>{const c=G.rep[r]=G.rep[r]||{};(van[r]||[]).forEach(i=>c[i]=(c[i]||0)+n)});
 G.k=azar(4);G.resp={};repite=era.t.slice();cambiando=true;empuja(-.5);
 try{plantear()}finally{cambiando=false;empuja(.5)}G.vez={...era,t:G.vez.t};
 if(G.juego==='crono'){const l=Crono.OBJ,x=l[(l.indexOf(d.obj)+1)%l.length];G.d.obj=x;G.d.q=d.q.replace(Crono.cifra(d.obj),Crono.cifra(x));pintar();emitir()}/* su marca sale del número de ronda */
 guardar()}
