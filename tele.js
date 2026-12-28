let spinning=false;
/* ================= TELE: dirige la partida ================= */
const COLORES=['#a8261c','#28506e','#50612f','#6b4a1d','#7a2f5c','#1f635c','#44407a','#8f4a12','#5c1f2a','#3b3b3b','#2f6b3a','#8a1f5a'];
const JUEGOS=[
 {id:'time',min:2,seg:75,name:'TimeGuesser',wl:['Time','Guesser'],color:'#c8281c',pasos:['Mirad la foto. En el móvil, marcad dónde y en qué año se hizo.','Cobráis todos los que contestéis, por orden: cuanto más cerca, más turrones.','Con 4 o más jugadores, el primero suma 2 extra y el segundo, 1.','Casi clavarla da 2 más: a 100 km y 2 años como mucho.'],eqp:['Mirad la foto. En el móvil, marcad dónde y en qué año se hizo.','Solo cobra el equipo que más se acerque: 5 turrones.','Casi clavarla da 2 más: a 100 km y 2 años como mucho.']},
 {id:'cerca',min:2,seg:35,name:'El que más se acerque',wl:['El que más','se acerque'],color:'#1f6f78',pasos:['Escribid en el móvil la cifra que creáis.','Cobráis todos: cuanto más cerca, más turrones.','Con 4 o más, el 1.º suma 2 extra y el 2.º, 1.','Clavarla da 2 más (1 % de margen si es grande).'],eqp:['Escribid en el móvil la cifra que creáis.','Solo cobra el equipo que más se acerque: 5 turrones.','Clavarla da 2 más. En cifras grandes vale un 1 % de margen.']},
 {id:'reto',min:2,seg:40,name:'Reto relámpago',wl:['Reto','relámpago'],color:'#4a3a8c',pasos:['Sale una categoría. Escribid hasta 5 cosas: lo repetido no cuenta.','Cuantos más rivales superes, más turrones: hasta 5. Las cinco válidas dan 1 más.','Con 4 o más jugadores, el primero suma 2 extra y el segundo, 1.','El jurado va rotando y no juzga lo suyo: eso se toca en la tele.']},
 {id:'bicho',min:3,seg:220,name:'El impostor',wl:['El','impostor'],color:'#3f7a3a',pasos:['Todos recibís la misma palabra en el móvil, menos el impostor, que solo sabe la categoría. Si sois muchos, hay dos.','Dos vueltas: cuando salga tu nombre, di una pista de una sola palabra. Luego, un minuto de debate y a votar.','Señalar al impostor da 4 turrones si le pilláis y 1 si escapa. Si escapa, él cobra 4.','Pillado, aún puede escribir la palabra: si acierta, él cobra 3 y quienes le señalaron, 2.','En la segunda ronda recibe una palabra parecida… ¡y no sabe que es el impostor!'],eq:['Cada equipo elige quién le representa: solo esa persona mira el móvil. El impostor no recibe la palabra, solo la categoría.','Dos vueltas: cuando salga tu nombre, di una pista de una sola palabra. Luego, un minuto de debate y a votar.','Señalar al impostor da 4 turrones si le pilláis y 1 si escapa. Si escapa, él cobra 4.','Pillado, aún puede escribir la palabra: si acierta, él cobra 3 y quienes le señalaron, 2.','En la segunda ronda recibe una palabra parecida… ¡y no sabe que es el impostor!']},
 {id:'quien',min:3,seg:30,name:'¿Quién de nosotros?',wl:['¿Quién de','nosotros?'],color:'#a8447a',pasos:['Sale una pregunta sobre la familia.','Votad en secreto a quien mejor le pegue. A quien salga le cae un encargo, por echar unas risas.','Votar como la mayoría da 3 turrones. Si hay empate arriba, 1.'],eq:['Sale una pregunta sobre la familia.','Cada equipo vota a una persona, sea del equipo que sea. A quien salga le cae un encargo, por echar unas risas.','Votar como la mayoría da 3 turrones. Si hay empate arriba, 1.']}
];
DIB.quien=()=>`<svg class="dib" viewBox="-110 -115 220 200" aria-hidden="true"><g transform="translate(-52 0) scale(.62)">${cara(0)}</g><g transform="translate(52 0) scale(.62)">${cara(2)}</g><g transform="translate(0 18) scale(.72)">${cara(1)}</g></svg>`;
const juego=id=>JUEGOS.find(j=>j.id===id);
/* partida a medida: cuántos juegos salen y cuánto tiempo hay. Las rondas las dice cada juego (rondas.js); r solo lo usan la trola y el rosco */
const DURACION={corta:{t:'Corta',j:3,r:2},normal:{t:'Normal',j:9,r:3},larga:{t:'Larga',j:14,r:5}};
const RITMO={rapido:{t:'Deprisa',x:.7},normal:{t:'Normal',x:1},calma:{t:'Con calma',x:1.5}};
/* n es el mote del equipo si lo tiene (G.meq); se cambia con Juntos.moteEq. Es texto de la gente: siempre con esc() */
const EQUIPOS=[['Portada','#a8261c'],['Sucesos','#28506e'],['Deportes','#50612f'],['Cultura','#8f4a12']].map(([b,c],i)=>({get n(){return G&&G.meq&&G.meq[i]||b},c}));
/* lo que se ha tocado en la portada: {eq:2,isla:1} la isla, por equipos; {juego:id} un juego suelto. Vale para la sala nueva, también tras «Empezar otra» */
let MODO={},VUELVE=false;
/* volver a la portada sin perder a nadie: la sala queda guardada y la siguiente elección la abre con el mismo código */
function aModos(){
 if(!G||eligiendo)return;
 const va=()=>{if(G.fase!=='sala')aSala();guardar();try{sessionStorage.setItem('calo-modos','1')}catch(e){}history.replaceState(null,'',location.pathname+location.search);location.reload()};
 if(G.fase==='sala')return va();
 const d=document.createElement('dialog');d.innerHTML='<h2>¿Salir al menú?</h2><p>Se acaba esta partida y los turrones no se guardan. Nadie tiene que volver a entrar.</p><div class="row"><button class="btn ghost" data-o="no" autofocus>Seguir jugando</button><button class="btn red" data-o="si">Salir al menú</button></div>';
 document.body.append(d);d.onclose=()=>d.remove();d.onclick=e=>{const b=e.target.closest('[data-o]');if(b){d.close();if(b.dataset.o==='si')va()}};d.showModal()}
/* sin árbitro (lo normal): nadie corrige ni tiene que mirar la respuesta. Con G.cfg.arb=1, corrige quien administra, como antes */
const sinArb=()=>!!G&&!G.cfg.arb;
const cfgNormal=()=>({dur:'normal',ritmo:'normal',eq:0,pe:MODO.eq?1:0,isla:MODO.isla?1:0,juegos:MODO.juego?[MODO.juego]:Juegos.recordados(),...(MODO.juego?{solo:true}:{})});
const CLAVE='calo-sala';
let G=null,red=null,girando=false,giro=0,tPaso=0;
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const papelillos=n=>{if(!quieto())confetti(n)};
const rondas=()=>Rondas.de(G.juego);
const segDe=id=>Math.round(juego(id).seg*RITMO[G.cfg.ritmo].x*(Isla.va()&&Rondas.de(id)>1?.8:1));/* en la isla, tres rondas más ágiles */
const lista=()=>G.orden.map(id=>G.j[id]).filter(Boolean);
const vivo=p=>Date.now()-p.visto<14000;
/* un móvil por equipo (cfg.eq=1): cada jugador de G.j es un equipo entero. Su gente va en p.m [{i,n,f}],
   el capitán en p.cp y quienes ya han representado en p.ya. En G.d.rep va el representante de cada equipo */
const unMovil=()=>G.cfg.eq===1;
const lleno=p=>!unMovil()||!!(p.listo&&p.m&&p.m.length);
const sinFormar=()=>Equipos.faltas();/* equipos a los que les falta un móvil */
/* las personas una a una: para votar o dibujar a alguien. Con un móvil por equipo o jugando juntos, un jugador son varias */
const susGentes=p=>(unMovil()?p.m:p.g)||[];
const personas=l=>(l||lista()).flatMap(p=>unMovil()||p.g?susGentes(p).map(m=>({id:m.i,n:m.n,f:m.f,c:p.c,p:p.id})):[p]);
const gentes=n=>unMovil()?n===1?'equipo':'equipos':n===1?'jugador':'jugadores',Gentes=()=>'Jugadores';
const minDe=j=>unMovil()&&(j.id==='quien'||j.id==='encuesta')?2:j.min;
/* «solo cobra el equipo que más se acerque» es para cuando casi todos van en equipo; con mucha gente suelta y una pareja, cobran todos por orden */
const deEquipos=()=>porEquipos()||unMovil()&&(l=>!l.some(p=>p.g)||l.filter(p=>p.g&&p.g.length>1).length*2>=l.length)(lista());
const pasosDe=g=>Varios.pasos(g)||(deEquipos()&&g.eqp?g.eqp:unMovil()?g.eq||g.pasos.map(t=>t.replace('jugadores','equipos')):g.pasos);
function persona(id){for(const p of lista()){const m=susGentes(p).find(m=>m.i===id);if(m)return{...m,c:p.c}}return null}
const votable=id=>G.juego!=='quien'?G.j[id]:persona(id)||(unMovil()||(G.j[id]||{}).g?null:G.j[id]);
const repre=id=>{const p=G.j[id],r=G.d.rep;return unMovil()&&p&&r&&(p.m||[]).find(m=>m.i===r[id])||null};
const nomRep=id=>(repre(id)||G.j[id]||{n:''}).n;
const caraDe=p=>caraSVG((repre(p.id)||p).f,p.c);
const carasDe=(x,n)=>(unMovil()&&(x.js[0].m||[]).length?x.js[0].m.map(m=>caraSVG(m.f,x.c)):x.js.map(p=>caraSVG(p.f,p.c))).slice(0,n).join('');
const libres=p=>{const m=p.m||[],l=m.filter(x=>!(p.ya||[]).includes(x.i));return l.length?l:m};
const dentro=()=>lista().filter(p=>vivo(p)&&lleno(p));
/* con cuánta gente se cuenta para elegir juego: los presentes; si se apagan casi todos los móviles a la vez, dos */
/* se cuenta a quien se ha oído en el último minuto y medio: un móvil bloqueado un rato no acaba la partida ni pone los turrones dobles */
const presentes=()=>Math.max(lista().filter(p=>Date.now()-p.visto<90000&&lleno(p)).length,Math.min(2,lista().length));
/* el mando: quien se elija en la tele mientras esté conectado; si no, el primero que entró */
const capitan=()=>Jefe.juez()||(dentro().find(p=>p.id===G.cap)||dentro()[0]||lista()[0]||{}).id;
/* los que no tienen sentido con los móviles que hay no salen solos (Juegos.entra). Si no queda otro, sí */
const elegibles=n=>{const l=JUEGOS.filter(j=>G.cfg.juegos.includes(j.id)&&n>=minDe(j)),c=l.filter(Juegos.entra);return c.length?c:l};
const disponibles=()=>Isla.va()?Isla.juegos():G.final||G.hechos.length>=DURACION[G.cfg.dur].j?[]:Mando.sinRepetir(elegibles(presentes()).filter(j=>!G.hechos.includes(j.id)));
/* equipos: solo los conoce la tele. Si uno tiene menos gente, sus turrones cuentan en proporción */
const porEquipos=()=>G.cfg.eq>1;
function equipos(){const l=EQUIPOS.slice(0,G.cfg.eq).map((e,i)=>({...e,i,js:lista().filter(p=>p.e===i)})).filter(e=>e.js.length),mx=Math.max(1,...l.map(e=>e.js.length));l.forEach(e=>e.s=Math.round(e.js.reduce((a,p)=>a+p.s,0)*mx/e.js.length));return l}
const desiguales=()=>new Set(equipos().map(e=>e.js.length)).size>1;
function barajar(){const l=lista();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}l.forEach((p,i)=>p.e=i%G.cfg.eq)}
const equipoCorto=()=>{const n=EQUIPOS.slice(0,G.cfg.eq).map((_,i)=>lista().filter(p=>p.e===i).length);return Math.max(0,n.indexOf(Math.min(...n)))};
/* clasificación: jugadores sueltos o equipos, con la misma forma */
const clasif=()=>Isla.va()?Isla.clasifica():(porEquipos()?equipos().map(e=>({id:'e'+e.i,n:e.n,c:e.c,s:e.s,gan:G.geq[e.i]||0,js:e.js})):lista().map(p=>({id:p.id,n:p.n,c:p.c,s:p.s,gan:p.gan||0,js:[p]}))).map(x=>({...x,s:x.s+(G.oro===x.id?1:0)})).sort(mejor);
/* al acabar, los empates los rompe el dado: G.des, más es mejor */
const mejor=(a,b)=>b.s-a.s||(G.fin?(G.des[b.id]||0)-(G.des[a.id]||0):0);
const puestoEn=(l,x)=>l.filter(y=>mejor(y,x)<0).length+1;
/* la pestaña recuerda su partida (recargar) y el navegador la conserva unas horas (cerrarla sin querer) */
const CADUCA=6*36e5;
const guardar=()=>{const g=JSON.stringify(G);try{sessionStorage.setItem(CLAVE,g)}catch(e){}try{if(G.orden.length)localStorage.setItem(CLAVE+'-'+G.codigo,JSON.stringify({t:Date.now(),g:G}))}catch(e){}};
const olvidar=c=>{try{localStorage.removeItem(CLAVE+'-'+c)}catch(e){}};
function guardadas(){
 const l=[];try{Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k.startsWith(CLAVE+'-')).forEach(k=>{let x=null;try{x=JSON.parse(localStorage.getItem(k))}catch(e){}if(x&&x.g&&x.g.codigo&&Date.now()-x.t<CADUCA)l.push(x);else localStorage.removeItem(k)})}catch(e){}
 return l.sort((a,b)=>b.t-a.t)}
/* una sola pestaña dirige cada sala: la que tiene el candado. Se suelta solo al cerrarla.
   En navegadores sin candados se mira si la otra ha guardado hace poco */
let tengo='',suelta=null;
const toma=(c,roba)=>new Promise(ok=>{
 if(tengo===c||!navigator.locks){ok(true);return}
 navigator.locks.request('calo-tele-'+c,roba?{steal:true}:{ifAvailable:true},l=>{ok(!!l);if(!l)return;tengo=c;return new Promise(f=>suelta=f)}).catch(()=>{ok(false);if(tengo===c)location.reload()/* otra pestaña ha pedido seguir allí */})});

/* papeles por turno (bicho, protagonista, jurado): cuentas a cero en cada partida */
const reparto=()=>({isla:null,rep:{bicho:{},prota:{},juez:{},rosco:{}},ult:{},turno:null,cambios:0,fin:0,des:{},desem:null,oro:'',desTx:null,geq:{},mar:null,dado:null,corte:0});
function turnoDe(rol,js){const id=Reglas.turno(js.map(p=>p.id),G.rep[rol],G.ult[rol]);G.turno={rol,id,ant:G.ult[rol]};G.ult[rol]=id;return id}
function devolver(){if(G.juego==='maletin')Maletin.devuelve();if(G.juego==='rosco')Rosco.devuelve();const t=G.turno;if(t){G.rep[t.rol][t.id]--;G.ult[t.rol]=t.ant;G.turno=null}}
/* quien llega tarde no paga de golpe los turnos que no ha vivido */
const nivelar=id=>Object.values(G.rep).forEach(c=>{const o=lista().filter(p=>p.id!==id).map(p=>c[p.id]||0);c[id]=Math.max(c[id]||0,o.length?Math.min(...o):0)});
/* turrones de entrada: las del último; por equipos, la media del suyo, para que ni gane ni pierda */
function entrada(e){const l=lista();if(!l.length||G.fase==='sala')return 0;const q=porEquipos()?l.filter(p=>p.e===e):[];if(q.length)return Math.round(q.reduce((a,p)=>a+p.s,0)/q.length);return G.fin||G.final&&G.fase==='reveal'?0:Math.min(...l.map(p=>p.s))}
const juegan=()=>G.juego==='busca'?Busca.salen():dentro().filter(p=>(!G.desem||G.desem.ids.includes(p.id))&&!(G.juego==='trola'&&G.d.prota===p.id)&&(G.juego!=='bicho'||Impostor.juega(p))&&(G.juego!=='encuesta'||Encuesta.juega(p))&&(G.juego!=='cuela'||Cuela.juega(p)));/* quien cuenta no vota */
const puedeCambiar=()=>G.fase==='jugar'&&!['trola','maletin','crono','bomba','quieto','asoma','padel','maquina','trineo','vasos','sumo'].includes(G.juego)&&!Fiesta.directo(G.juego)&&G.juego!=='rosco'&&G.juego!=='letras'&&G.juego!=='pesa'&&(G.juego!=='bicho'||G.d.sub==='mira')&&!G.desem&&(Pulsador.va()?Pulsador.puede()&&G.cambios<2:Cara.va()?(G.d.paso||'')[0]==='s':G.juego==='subasta'?G.cambios<6&&!G.d.prota:G.cambios<2&&Object.keys(G.resp).length*2<Math.max(1,G.n||lista().length));
const quedan=()=>G.hasta?Math.max(0,Math.ceil((G.hasta-(G.pausa||Date.now()))/1000)):0;/* G.pausa: desde cuándo está parado, en mando.js */
const nuevaPartida=()=>({codigo:Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[b%24]).join(''),fase:'sala',j:{},orden:[],hechos:[],ord:{},pos:{},ronda:0,k:'0',resp:{},d:{},n:0,tot:0,v:0,...reparto(),cfg:cfgNormal(),fuera:{},paso:0,final:false,nota:'',ant:null,mov:{},con:{},deja:{},sin:[]});
/* la familia: un personaje solo lo lleva una persona, la primera que lo coge, aunque se quede sin conexión.
   La tele recuerda en este navegador cómo se llama cada uno, para la próxima partida */
const caraOk=(f,id)=>Retrato.vale(f)||Personajes.vale(f)&&!Juntos.usaCara(f,id);
let FAM=null;
const familia=()=>{if(!FAM)FAM=leeFamilia();return FAM};
/* fijo: los nombres vienen del enlace privado y ya no los cambia nadie desde un móvil */
function apuntaFam(f,n,deEnlace){if(!Personajes.vale(f)||!n||familia().fijo&&!deEnlace||familia()[f]===n)return;familia()[f]=n;try{localStorage.setItem('calo-familia',JSON.stringify(FAM))}catch(e){}}
function ponFamilia(b){try{const l=nombresDeEnlace(b);familia().fijo=1;l.forEach((n,i)=>apuntaFam('@'+(i+1),n,1));toast('La familia ya está en esta tele')}catch(e){toast('Ese enlace de la familia está incompleto')}}
function olvidaFam(f,n){if(familia().fijo||familia()[f]!==n)return;delete familia()[f];try{localStorage.setItem('calo-familia',JSON.stringify(FAM))}catch(e){}}
let eligiendo=false,enMarcha=false;
async function abrirTele(){setTimeout(()=>Iconos.precarga(),2500);
 let g=null,oferta=null;try{g=JSON.parse(sessionStorage.getItem(CLAVE))}catch(e){}
 document.body.classList.add('entele');
 if(g&&g.codigo){
  const x=guardadas().find(x=>x.g.codigo===g.codigo);if(x&&x.g.v>=g.v)g=x.g;
  let mia=false;for(let i=0;i<8&&!(mia=await toma(g.codigo));i++)await new Promise(f=>setTimeout(f,300));
  if(!mia){ocupada(g.codigo);return}
 }else{g=null;for(const x of guardadas())if((navigator.locks||Date.now()-x.t>8000)&&await toma(x.g.codigo)){g=x.g;oferta=x;break}}
 G=g?{...nuevaPartida(),...g}:nuevaPartida();Trola.migra(G);if(!g)await toma(G.codigo);
 if(G.fase==='gira')G.fase='ruleta';if(G.fase==='podio')G.paso=3;eligiendo=Mando.recarga(oferta)||!!oferta;lista().forEach(p=>p.visto=Date.now());
 despierta();Preguntas.preparar();cargarMusica().then(()=>{if(!MUS.cur&&!Crono.callada())music(G.fase==='jugar'?'tension':'ambiente')});
 const cambia=VUELVE&&g&&!oferta&&G.fase==='sala';VUELVE=false;
 if(cambia){const {dur,ritmo,eq}=G.cfg;G.cfg={...cfgNormal(),dur,ritmo,eq:eq>1?0:eq};Equipos.asienta()}
 if(!await enlazar())return;
 if(cambia){marcha();emitir();if(MODO.eq&&lista().length>1)Equipos.abre();return}
 if(oferta)ofrecer(oferta);else marcha();
}
async function enlazar(){try{red=await conectar(G.codigo,true,oir,()=>{pintarRed();emitir()});return true}catch(e){$('app').innerHTML='<section class="hoja"><h2>No se puede conectar</h2><p>Abre la web con https y revisa internet.</p></section>';return false}}
function marcha(){
 if(G.fase==='suspense')suspense();else pintar();if(enMarcha)return;enMarcha=true;
 setInterval(latido,1000);addEventListener('resize',encaja);if(document.fonts)document.fonts.ready.then(encaja);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()});
 addEventListener('keydown',e=>{if(eligiendo||document.querySelector('dialog[open]')||e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();A();seguir()}});
}
/* se cerró la tele a media partida: la sala ya está abierta, con el reloj parado hasta que elijan */
function ofrecer(x){
 pintar();const d=document.createElement('dialog'),l=lista().map(p=>esc(p.n)),m=Math.round((Date.now()-x.t)/6e4);d.id='sigue';
 d.innerHTML=`<h2>¿Seguimos la partida?</h2><p>Sala <b>${esc(G.codigo)}</b> · ${l.length>4?l.slice(0,3).join(', ')+' y '+(l.length-3)+' más':l.join(', ').replace(/, ([^,]*)$/,' y $1')} · ${m<2?'hace un momento':m<60?'hace '+m+' minutos':m<120?'hace una hora':'hace '+Math.floor(m/60)+' horas'}</p><p>Nadie tiene que volver a entrar: los móviles se reconectan solos.</p><div class="row"><button class="btn ghost" data-o="no">Empezar otra</button><button class="btn big red" data-o="si">Seguir la partida</button></div>`;
 document.body.appendChild(d);let hecho=false;
 const fin=async si=>{
  if(hecho)return;hecho=true;A();d.close();d.remove();
  if(si){lista().forEach(p=>p.visto=Date.now());if(G.hasta)G.hasta=Date.now()+Math.max(15000,G.hasta-x.t);eligiendo=false;marcha();emitir();return}
  guardadas().forEach(y=>{if(y.g.codigo===G.codigo)olvidar(y.g.codigo)});red.fin();red=null;if(suelta)suelta();tengo='';G=nuevaPartida();await toma(G.codigo);eligiendo=false;music('ambiente');if(await enlazar())marcha();
 };
 d.addEventListener('cancel',e=>{e.preventDefault();fin(true)});d.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b)fin(b.dataset.o==='si')});
 d.showModal();d.querySelector('[data-o=si]').focus();
}
/* la misma sala, abierta en otra pestaña: aquí no se dirige nada hasta que la pidan */
function ocupada(c){
 $('app').innerHTML=`<section class="hoja"><h2>Esta partida ya está en otra pestaña</h2><p>Sala <b>${esc(c)}</b>. Solo una puede llevarla. Si la traes aquí, la otra se para.</p><p class="row"><button class="btn big red" id="trae">Seguir aquí</button><button class="btn ghost" id="otraP">Empezar otra</button></p></section>`;
 $('trae').onclick=async()=>{A();if(await toma(c,true))abrirTele()};
 $('otraP').onclick=async()=>{A();try{sessionStorage.removeItem(CLAVE)}catch(e){}abrirTele()};
}
function pintarRed(){const e=$('red');if(e)e.textContent=red&&red.vivo()?'':'Conectando…'}
let latidos=0,rueda='';
const enRueda=()=>disponibles().map(j=>j.id).join();
function latido(){
 if(eligiendo){if(++latidos%3===0){emitir();fichas()}return}/* parada desde el mando: se sigue saludando a los móviles */
 Impostor.late();Isla.late();Bomba.late();Juntos.late();Equipos.late();Varios.late();Votos.late();
 latidos++;const s=quedan();if(G.fase==='ruleta'&&rueda!==enRueda())pintar();
 if(G.hasta){const n=$('tnum');if(n){n.textContent=s;n.classList.toggle('low',s<=5);$('tbar').style.width=s/(G.tot||segDe(G.juego))*100+'%'}
  if(s<=5&&s>0&&!Crono.callada()&&!Pesa.espera()&&!Compas.va())Sonidos.pon('tictac');
  if(s<=0&&!Subasta.vence()&&!Rosco.vence()&&!Letras.vence()&&!Pesa.vence()&&!Pulsador.vence()&&!Votos.vence()){G.hasta=0;Sonidos.pon('tiempo');if(G.fase==='elegir'){sello('¡A suertes!');sortear()}else{sello('¡Tiempo!');cerrar()}}}
 if(latidos%3===0){emitir();fichas()}
 if(G.fase==='jugar'||G.fase==='votar')comprobar();if(G.fase==='elegir')comprobarRep();
 if(G.fase==='juicio'&&!Votos.va()&&!vivo(G.j[G.d.juez]||{visto:0})&&dentro().length&&Subasta.relevo()&&Rosco.relevo()){G.d.juez=nuevoJuez();pintar();emitir()}/* el juez se ha ido: le toca a otra persona */
}
function sello(t){const d=document.createElement('div');d.className='timeup';d.innerHTML=`<b class="sello ${t.length>9?'largo':''}">${esc(t)}</b>`;document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}
/* lo que ven los móviles. Mientras la tele guarda un secreto (suspense, podio a medias) reciben
   la fase 'juicio' sin juez, que les dice que miren la tele, y el campo nuevo susp:1 */
const secreto=()=>G.fase==='suspense'||(G.fase==='podio'&&G.paso<3);
const faseMovil=()=>secreto()?'juicio':G.fase;
function emitir(){
 Equipos.pinta();if(!red)return;G.v=Math.max(G.v+1,Date.now());guardar();const g=G.juego&&juego(G.juego);
 const eq=porEquipos()?equipos():[],cl=G.fase==='podio'&&!secreto()?clasif():[],mia=p=>cl.find(x=>x.js.includes(p));
 if(G.juego==='busca')G.d.sen=Busca.sentados();
 if(G.juego==='todo')Todo.pon();
 Compas.pon();
 const es={t:'e',v:G.v,sa:sinArb()?1:0,son:sonidoMovil(),fase:faseMovil(),juego:G.juego,nombre:g?g.name:'',k:G.k,ronda:G.ronda,seg:quedan(),jf:Jefe.paraMovil(),cap:capitan(),d:secreto()?{q:G.d.q}:G.d,jun:Equipos.puede()?1:0,pe:G.cfg.pe?1:0,isla:Isla.va()?Isla.paraMovil():undefined,susp:secreto()?1:0,rondas:rondas(),llena:G.orden.length>=AFORO?1:0,final:G.final?1:0,uno:unMovil()?1:0,eq:eq.map(e=>({i:e.i,n:e.n,c:e.c,s:e.s})),mq:Object.keys(G.meq||{}).map(Number),
  pau:G.pausa?1:0,ani:Animar.on()?1:0,prueba:Probar.paraMovil(),camb:puedeCambiar()?1:0,des:G.desem?1:0,/* en el desempate, quien no juega figura como contestado */
  va:Varios.para(),otros:Juntos.con(),fam:familia(),js:lista().map(p=>{const x=mia(p);return {id:p.id,n:p.n,c:p.c,f:p.f,ses:p.ses,s:x&&!Isla.va()?x.s:Rondas.de1(p),pos:x?puestoEn(cl,x):0,si:p.s,e:p.e,...(unMovil()?{m:p.m||[],cp:p.cp||'',listo:p.listo?1:0,ya:p.ya||[]}:{}),...(p.g?{g:p.g,mo:p.mote||'',pm:p.pm?1:0,fe:p.fe}:{}),racha:p.racha||0,on:vivo(p),ok:G.resp[p.id]!==undefined||!!G.desem&&!G.desem.ids.includes(p.id)}}),sig:G.fase==='juicio'?'':textoSeguir(),sal:['ronda','juego'].filter(puedeSaltar)};
 red.decir(es);if(Padel.va()||Sumo.va()||Compas.va()&&Fiesta.directo(G.juego))Directo.alMovil(es);
}
const acabado=()=>!disponibles().length;
function textoSeguir(){const is=Isla.seguir();if(is!==null)return is;const tr=Trola.seguir()??Encuesta.seguir()??Cara.seguir()??Bomba.seguir()??Letras.seguir()??Pulsador.seguir();if(tr!==null)return tr;return Subasta.boton()||Rosco.boton()||{sala:dentro().length>1&&!sinFormar().length?'¡Empezar!':'',elegir:G.fase==='elegir'&&porElegir().length?'Que decida la suerte':'',ruleta:acabado()?'Ver el podio':'¡Girar la ruleta!',gira:'',cartel:'¡A jugar!',jugar:Pesa.espera()?'Siguiente pareja':G.juego==='bicho'?Impostor.texto():G.juego==='busca'?'Cerrar la búsqueda':G.juego==='maletin'?'Acabar ya el tiempo':G.juego==='crono'?'Cerrar los intentos':'Cerrar ya las respuestas',votar:'Cerrar la votación',juicio:'Dar los turrones',suspense:'Enseñar ya',reveal:G.desem?'Ver el podio':Rondas.otra()?(ultima(G.ronda+1)?'A la última ronda':G.juego==='trola'?'Que cuente otra persona':G.juego==='maletin'?'Siguiente pareja':G.juego==='crono'?'Otro intento':G.juego==='busca'?'Siguiente encargo':G.juego==='subasta'?'Siguiente reto':G.juego==='rosco'?'Siguiente rosco':G.juego==='golf'?'Siguiente hoyo':G.juego==='padel'?'Siguiente tanda':G.juego==='trineo'?'Siguiente bajada':G.juego==='sumo'?'Otra vez al hielo':Cara.va()||Bomba.va()||G.juego==='quieto'||G.juego==='asoma'||Pulsador.va()?'Siguiente ronda':'Siguiente pregunta'):acabado()?'Ver el podio':'Ver clasificación',tabla:acabado()?'Ver el podio':'A la ruleta',podio:G.paso<3?'Enseñar ya':'Jugar otra vez'}[G.fase]||''}
const ultima=r=>r===rondas()&&acabado();
/* lo que llega de los móviles */
const refresca=()=>{if(G.fase==='sala'||G.fase==='ruleta')pintar();else fichas()};
const dudas={},avisos={};
/* la misma persona con otro identificador (otro navegador): se cambia allí donde salga */
function cambiarId(v,n){
 Padel.cambiaId(v,n);const d=G.d,k=o=>{if(o&&o[v]!==undefined){o[n]=o[v];delete o[v]}},q=(o,c)=>{if(o&&o[c]===v)o[c]=n},l=a=>a&&a.forEach((x,i)=>{if(x===v)a[i]=n});
 [G.j,G.resp,d.pts,d.res,d.votos,d.por,d.v,d.ac,d.ra,d.mr,G.des,G.mov,G.ant,d.rep,...Object.values(G.rep)].forEach(k);Cara.cambiaId(v,n);Isla.cambiaId(v,n);Encuesta.cambiaId(v,n);Rosco.cambiaId(v,n);Letras.cambiaId(v,n);Cuela.cambiaId(v,n);Juntos.cambia(v,n);l(G.orden);l(d.elige);[d.sale,d.van,d.no].forEach(l);q(d,'ori');
 if(G.todo)[G.todo.mon,G.todo.bor,d.mon,d.pone,d.queda,d.pierde].forEach(k);l(d.resc);
 if(G.juego==='quien'||G.juego==='bicho')Object.keys(G.resp).forEach(i=>q(G.resp,i));
 ['juez','prota','bicho','mira','decide','lleva','cae'].forEach(c=>q(d,c));l(d.act);l(d.des);(d.pu||[]).forEach(o=>q(o,'id'));(d.op||[]).forEach(o=>q(o,'id'));Object.keys(G.ult).forEach(c=>q(G.ult,c));q(G.turno,'id');q(G.turno,'ant');q(G,'oro');q(G,'cap');if(G.desem){l(G.desem.ids);l(G.desem.ent)}
 (G.dib||[]).forEach(o=>q(o,'id'));
 if(G.imp){const w=G.imp.votos||{};[G.imp.malos,d.orden,d.caz,d.malos].forEach(l);Object.keys(w).forEach(i=>q(w,i));k(w);(d.adiv||[]).forEach(o=>q(o,'id'))}
 if(G.j[n])G.j[n].id=n;repasaId(v,n);
}
/* repaso general: lo que un juego guarde en G con el identificador de un móvil, como clave o como valor, cambia solo.
   Un juego nuevo no tiene que apuntarse arriba si no lo mete dentro de otro texto ni lo guarda fuera de G */
function repasaId(v,n){
 if(!/^[0-9a-f]{16}$/.test(v))return;
 const ve=o=>{if(!o||typeof o!=='object')return;for(const c of Object.keys(o)){if(o[c]===v)o[c]=n;else ve(o[c]);if(c===v){o[n]=o[v];delete o[v]}}};
 for(const c of Object.keys(G))if(!['j','con','fuera','deja','va'].includes(c)){if(G[c]===v)G[c]=n;else ve(G[c])}
}
/* devuelve true si ese nombre ya tiene sitio y hay que esperar o se lo ha quedado.
   Solo se da el sitio de alguien ausente. Si el nombre está conectado, se espera a saber si es
   la misma persona cambiando de navegador (deja de saludar) u otra que se llama igual */
function recuperar(id,nombre){
 const igual=p=>!p.g&&p.n.toLowerCase()===nombre.toLowerCase();/* a un grupo se vuelve por el nombre de cada uno, no por el mote */
 const f=Object.keys(G.fuera).find(i=>!G.fuera[i].veto&&igual(G.fuera[i].p));
 if(f&&G.orden.length<AFORO){const x=G.fuera[f];delete G.fuera[f];cambiarId(f,id);x.p.id=id;G.fuera[id]=x;return false}
 const p=lista().find(igual);if(!p){delete dudas[id];return false}
 if(vivo(p)){if(!dudas[id])dudas[id]=Date.now();if(p.visto<=dudas[id])return true;delete dudas[id];return false}
 delete dudas[id];cambiarId(p.id,id);p.ses='';p.visto=Date.now();toast(p.n+' ha vuelto');refresca();if(G.fase==='juicio')pintar();panel();emitir();return true;
}
function oir(m){
 if(m.t==='pul'){if(!eligiendo&&typeof m.id==='string')Pulsador.oye(m);return}
 if(m.t==='pad'){Padel.oye(m);return}if(m.t==='rtc'){Directo.propone(m);return}
 if(m.t==='fie'){const f=Fiesta.de(G.juego);if(f&&f.oye)f.oye(m);return}
 if(m.t==='anima'){Animar.oye(m);return}/* un gesto suelto: no toca la partida */
 if(typeof m.id!=='string'||m.id.length>40||eligiendo&&m.t!=='hola'||Varios.oye(m)||Juntos.oye(m))return;let p=G.j[m.id];
 if(m.t==='hola'){
  /* el sitio es de la última página que lo pide (toma): la pestaña olvidada de antes ya no cuenta como presente */
  if(p&&m.ses){if(m.toma||!p.ses){if(p.ses!==m.ses){p.ses=m.ses;p.visto=Date.now();emitir()}}else if(p.ses!==m.ses)return}
  if(!p){const nom=String(m.n||'').trim().slice(0,14);if(G.fuera[m.id]&&G.fuera[m.id].veto||!nom)return;
   if(!G.fuera[m.id]&&recuperar(m.id,nom))return;
   if(G.orden.length>=AFORO){const t=avisos[m.id];if(!t)toast('La sala está llena: '+nom+' no cabe. Son '+AFORO+' como mucho.');if(!t||Date.now()-t>2500){avisos[m.id]=Date.now();emitir()}return}
   const fu=G.fuera[m.id];
   if(fu){delete G.fuera[m.id];fu.p.visto=Date.now();fu.p.ses=m.ses;if(porEquipos())fu.p.e=equipoCorto();if(!fu.p.g&&Personajes.vale(fu.p.f)&&!caraOk(fu.p.f,m.id))fu.p.f=G.orden.length%8;Juntos.vuelve(fu.p);G.j[m.id]=fu.p;G.orden.push(m.id);nivelar(m.id);Equipos.asienta();refresca();if(G.fase!=='sala')toast(fu.p.n+' ha vuelto');panel();emitir();return}
   let n=nom,b=n,i=2;while(Juntos.usaNombre(n))n=b.slice(0,11)+' '+i++;
   const usados=lista().map(x=>x.c),e=porEquipos()?equipoCorto():0,dj=Juntos.deja(n),s=dj?dj.s:entrada(e);G.j[m.id]={id:m.id,n,gan:dj?dj.gan:0,c:COLORES.find(c=>!usados.includes(c))||COLORES[G.orden.length%COLORES.length],f:caraOk(m.f,m.id)?m.f:G.orden.length%8,s,e,ses:m.ses,visto:Date.now()};if(G.j[m.id].f===m.f)apuntaFam(m.f,nom);G.orden.push(m.id);nivelar(m.id);Equipos.asienta();ding();
   refresca();if(G.fase!=='sala'){toast(n+' se une a la partida'+(s&&!Isla.va()?' con '+(s===1?'1 turrón':s+' turrones'):''))}panel();emitir();
  }else{const off=!vivo(p);p.visto=Date.now();if(off||m.ya)emitir();if(off)fichas()}
  return}
 if(!p)return;p.visto=Date.now();
 if(G.juego==='busca'&&Busca.oye(p,m))return;
 if(m.t==='repre'){if(G.fase==='elegir'&&m.k===G.k)elegido(p,m.i);return}
 if(m.t==='cara'&&caraOk(m.f,m.id)&&p.f!==m.f){olvidaFam(p.f,p.n);p.f=m.f;apuntaFam(m.f,p.n);Equipos.asienta();if(G.fase==='sala')pintar();else fichas();emitir();return}
 if(m.t==='adios'&&G.fase==='sala'){delete G.j[m.id];G.orden=G.orden.filter(x=>x!==m.id);Equipos.asienta();Equipos.olvida();pintar();emitir();return}
 if(m.t==='sec'||m.t==='turno'){Impostor.oye(p,m);return}
 if(m.t==='r'&&m.k===G.k&&(G.fase==='jugar'||G.fase==='votar'))responder(p,m.v);
 if(m.t==='son'){if(m.id===capitan())oyeSonido(m);return}
 if(m.t==='otra'&&m.id===capitan()&&m.k===G.k)otra();
 if(m.t==='sig'&&m.id===capitan()&&!Equipos.abierta()&&m.k===G.k&&m.fase===faseMovil()&&(m.p||'')===(Isla.pasoM()||G.fase==='jugar'&&G.d.paso||'')&&G.fase!=='juicio'){A();seguir()}/* en el juicio manda el jurado */
 if(m.t==='salta'&&m.id===capitan()&&m.k===G.k&&m.fase===faseMovil()){A();saltar(m.q==='juego'?'juego':'ronda')}
 if(m.t==='trola'&&m.k===G.k)Trola.oye(p,m);
 if(m.t==='enc')Encuesta.oye(p,m);
 if(m.t==='cuela'&&m.k===G.k)Cuela.oye(p,m);
 if(m.t==='voto'){Votos.oye(p,m);return}
 if(m.t==='listo'&&G.fase==='juicio'&&G.juego!=='subasta'&&G.juego!=='rosco'&&m.id===G.d.juez&&m.k===G.k)seguir();
 if(m.t==='sub')Subasta.juzga(m);
 if(m.t==='todo')Todo.oye(p,m);
 if(m.t==='ros')Rosco.oye(p,m);
 if(m.t==='let'&&m.k===G.k)Letras.oye(p,m);
 if(m.t==='cara')Cara.oye(p,m);
 if(m.t==='isla')Isla.oye(p,m);
 if(m.t==='bomba')Bomba.oye(p,m);
 if(m.t==='juez'&&G.fase==='juicio'&&m.id===G.d.juez&&(m.a!==m.id||G.juego==='quien'||Jefe.es(m.id))&&m.k===G.k)marcar(m.a,m.i,m.i===undefined?!!m.si:!!m.no);
}
/* veredicto: el jurado desde su móvil, salvo sobre lo suyo, que se toca en la tele */
function marcar(id,i,v){
 if(G.juego==='busca'){Busca.marca(id,i,v);return}
 if(G.juego==='quien'){Rondas.manoMarca(id,v);return}
 const a=(G.d.op||[]).find(o=>o.id===id);if(!a||(i!==undefined&&!(a.items&&a.items[i])))return;if(i===undefined)a.si=v;else a.items[i].no=v;juicioTele();emitir()}
function nuevoJuez(){if(Cara.va()||G.juego==='quien')return capitan();if(G.juego==='busca')return Busca.nuevo();if(G.juego==='subasta')return Subasta.juez();if(G.juego==='rosco')return Rosco.juez();if(Jefe.juez())return Jefe.juez();const p=G.j[G.d.prota];if(G.juego==='amigo'&&p&&vivo(p))return p.id;if(G.turno&&G.turno.rol==='juez')devolver();return turnoDe('juez',dentro().length?dentro():lista())}
/* ---- representante: antes de la ronda, quien haga falta elige en su móvil ---- */
const porElegir=()=>(G.d.elige||[]).filter(i=>G.j[i]&&!G.d.rep[i]);
function elegir(ids,mas){
 G.d={elige:ids,rep:{},...mas};ids.forEach(i=>{const m=G.j[i].m||[];if(m.length===1)G.d.rep[i]=m[0].i});
 G.tot=Math.round(30*RITMO[G.cfg.ritmo].x);G.hasta=Date.now()+G.tot*1000;fase('elegir');comprobarRep()}
function elegido(p,i){if(!G.d.elige.includes(p.id)||G.d.rep[p.id]===i||!libres(p).some(m=>m.i===i))return;G.d.rep[p.id]=i;ding();pintar();emitir();comprobarRep()}
const luegoPlantea=()=>{const k=G.k;clearTimeout(cierre);cierre=setTimeout(()=>{cierre=0;if(G.k===k&&G.fase==='elegir')sortear()},2800)};
function comprobarRep(){if(!cierre&&Object.keys(G.d.rep).length&&!porElegir().some(i=>vivo(G.j[i])))luegoPlantea()}
/* a quien no haya elegido le toca alguien al azar; se enseña un momento y empieza la ronda */
function sortear(){
 let n=0;porElegir().forEach(i=>{const l=libres(G.j[i]);if(l.length){G.d.rep[i]=l[Math.floor(Math.random()*l.length)].i;n++}});
 if(!n){plantear();return}G.hasta=0;ding();pintar();emitir();luegoPlantea()}
function responder(p,v){
 const g=G.juego;let r;if(G.desem&&!G.desem.ids.includes(p.id))return;
 if(g==='time'){if(!v||!isFinite(v.lat)||!isFinite(v.lon)||!isFinite(v.y))return;r={lat:Math.max(-85,Math.min(85,+v.lat)),lon:+v.lon,y:Math.round(+v.y)}}
 else if(g==='cerca'){r=+v;if(v===null||!isFinite(r))return}
 else if(g==='amigo'){r=String(v||'').trim().slice(0,80);if(!r)return}
 else if(g==='reto'){if(!Array.isArray(v))return;r=v.slice(0,5).map(x=>String(x).trim().slice(0,30)).filter(Boolean)}
 else if(g==='bicho'&&!Impostor.juega(p))return;
 else if(g==='bicho'&&G.fase==='jugar'){r=Impostor.recibe(v);if(r===null)return}
 else if(g==='quien'||(g==='bicho'&&G.fase==='votar')){if(!votable(v)||(g==='bicho'&&v===p.id))return;r=v}
 else if(g==='busca'){r=Busca.recibe(p);if(!r)return}
 else if(g==='dibujo'&&G.fase==='jugar'){r=Dibujo.recibe(v);if(!r)return}
 else if(g==='trola'){r=Trola.voto(p,v);if(!r)return}
 else if(g==='encuesta'){r=Encuesta.recibe(p,v);if(!r)return}
 else if(g==='cuela'){r=Cuela.recibe(p,v);if(!r)return}
 else if(g==='dibujo'){if(!(G.d.lam||[]).includes(v))return;r=v}
 else if(g==='linea'){r=Linea.recibe(v);if(!r)return}
 else if(g==='maletin'){r=Maletin.recibe(p,v);if(!r)return}
 else if(g==='crono'){r=Crono.recibe(p,v);if(!r)return}
 else if(g==='todo'){r=Todo.recibe(p,v);if(!r)return}
 else if(g==='porc'){r=Porc.recibe(v);if(r===undefined)return}
 else if(g==='pesa'){r=Pesa.recibe(v);if(r===undefined)return}
 else if(g==='subasta'){r=Subasta.recibe(p,v);if(r===undefined)return}
 else if(g==='rosco'){r=Rosco.recibe(p,v);if(r===undefined)return}
 else if(g==='precio'){r=Precio.recibe(p,v);if(r===undefined)return}
 else if(g==='quieto'){r=Quieto.recibe(p,v);if(!r)return}
 else if(g==='asoma'){r=Asoma.recibe(p,v);if(!r)return}
 else if(g==='golf'){r=Golf.recibe(p,v);if(!r)return}
 else if(g==='padel'){r=Padel.recibe(p,v);if(!r)return}
 else if(Fiesta.de(g)){r=Fiesta.de(g).recibe(p,v);if(!r)return}
 else return;
 const nuevo=G.resp[p.id]===undefined;G.resp[p.id]=r;if(nuevo&&!Crono.callada())tick();/* oír que otro ha parado daría una pista */emitir();fichas();comprobar();
}
let cierre=0;
function comprobar(){
 if(G.juego==='busca'&&G.fase==='jugar')Busca.vigila();
 if(G.fase==='jugar'&&G.juego==='bicho'&&!Impostor.espera()||Trola.espera()||Encuesta.espera()||Rosco.espera()||Pesa.espera())return;const d=juegan();
 if(Cara.va()||Bomba.va()||Pulsador.va()||G.juego==='maletin'&&!Maletin.trato())return;/* hablar es el juego: no se cierra porque ya hayan apostado todos */
 if(!cierre&&d.length&&d.every(p=>G.resp[p.id]!==undefined)){const k=G.k,f=G.fase;cierre=setTimeout(()=>{cierre=0;if(G.k===k&&G.fase===f)cerrar()},G.juego==='pesa'?800:1400)}
}
/* ---- ritmo de la partida ---- */
function fase(f){if(Isla.on()&&(f==='ruleta'||f==='tabla')){Isla.vuelve();return}clearTimeout(cierre);clearTimeout(tPaso);cierre=0;G.fase=f;pintar();emitir()}
function seguir(){
 const f=G.fase;
 if(f==='sala')empezar();
 else if(f==='ruleta')disponibles().length?girar():podio();
 else if(f==='cartel'){if(faltan()){G.hechos.pop();toast('Para «'+juego(G.juego).name+'» hacen falta '+minDe(juego(G.juego))+'. Otra tirada.');fase('ruleta')}else ronda()}
 else if(f==='elegir')sortear();
 else if(f==='isla')Isla.avanza();
 else if(f==='jugar'||f==='votar')cerrarPronto();
 else if(f==='juicio')puntuarJuicio();
 else if(f==='suspense')revelar();
 else if(f==='reveal'){if(G.desem)podio();else if(Rondas.otra())ronda();else if(acabado())podio();else irTabla()}
 else if(f==='tabla')disponibles().length?fase('ruleta'):podio();
 else if(f==='podio'){if(G.paso<3)pasoPodio(3);else revancha()}
}
/* si se va tanta gente que el juego ya no tiene sentido, se deja ahí */
const faltan=()=>!!G.juego&&presentes()<minDe(juego(G.juego));
/* nadie se queda a medias: si falta alguien por contestar, tiene 5 segundos */
function cerrarPronto(){
 if(Letras.pronto()||Pulsador.cierra())return;
 if(Cara.va()){Cara.avanza();return}
 if(Bomba.va()){Bomba.avanza();return}
 if(G.juego==='trola'&&Trola.pronto())return;if(Pesa.espera()){Pesa.cierra();return}
 if(Crono.callada()&&!juegan().every(p=>G.resp[p.id]!==undefined)){Crono.pronto();return}
 if(G.juego==='encuesta'&&Encuesta.pronto())return;
 if(G.juego==='bicho'&&G.fase==='jugar'&&!Impostor.espera()){Impostor.manda1();return}
 if(juegan().every(p=>G.resp[p.id]!==undefined)){cerrar();return}
 if(Quieto.va()){Quieto.pronto();return}if(Asoma.va()||Padel.va()||Maquina.va()||Trineo.va()||Sumo.va()||Compas.va()&&Fiesta.directo(G.juego)){cerrar();return}
 if(G.hasta&&quedan()<=5)return;G.hasta=Date.now()+5000;G.tot=5;sello('¡Últimos 5 segundos!');if(G.fase==='votar')pintar();emitir();
}
function limpiar(){
 lista().forEach(p=>{p.s=p.racha=p.mx=p.gan=p.sub=0;p.ya=[]});Object.keys(G.fuera).forEach(i=>{if(!G.fuera[i].veto)delete G.fuera[i]});
 G.hechos=[];G.ant=null;G.mov={};G.final=false;G.nota='';G.juego='';G.ronda=0;G.d={};G.resp={};G.k=azar(4);Object.assign(G,reparto());
}
function empezar(){
 Equipos.asienta();
 if(lista().length<2){toast('Hacen falta al menos 2 '+gentes());return}
 if(sinFormar().length||unMovil()&&dentro().length<2){const p=sinFormar()[0];toast(p?'A «'+p.n+'» le falta un móvil':'Hacen falta dos equipos con móvil');Equipos.abre();return}
 if(Isla.on()&&!Isla.cabe())return;
 if(!Isla.on()&&!elegibles(presentes()).length){toast('Con '+presentes()+' '+gentes()+' hay que elegir algún juego más');return}
 if(porEquipos()&&equipos().length<2){toast('Hace falta gente en dos equipos');return}
 limpiar();music('intro');fase('ruleta');
}
/* otra partida con la misma gente y los mismos ajustes; quien se fue puede volver solo con abrir su móvil */
function revancha(){
 if(dentro().length>1){const fuera=lista().filter(p=>Date.now()-p.visto>12e5&&!p.g)/* dormidos: hasta 20 minutos conservan su sitio */.map(p=>p.id);fuera.forEach(i=>delete G.j[i]);G.orden=G.orden.filter(i=>G.j[i])}
 if(porEquipos()&&equipos().length<2)barajar();
 if(Isla.on()||elegibles(presentes()).length)empezar();else aSala();
}
function aSala(){limpiar();music('ambiente');fase('sala')}
/* quitar a alguien: si ya se había ido, vuelve con sus turrones al abrir el móvil; si estaba, queda vetado */
function quitar(id){
 const p=G.j[id],d=G.d;if(!p)return;if(G.fase!=='sala'&&lista().length<=2){toast('Sois 2: si se va uno, no hay partida');return}
 G.fuera[id]={p,veto:vivo(p)};delete G.j[id];G.orden=G.orden.filter(i=>i!==id);delete G.resp[id];
 ['pts','res','votos'].forEach(c=>{if(d[c])delete d[c][id]});if(d.op)d.op=d.op.filter(o=>o.id!==id);if(d.juez===id)d.juez=G.fase==='juicio'?nuevoJuez():'';
 toast(p.n+' sale de la partida');Equipos.asienta();Equipos.olvida();Isla.late();
 if(d.elige)d.elige=d.elige.filter(i=>i!==id);
 Cuela.quita(id);
 Letras.quita(id);if(Subasta.quita(id)||Rosco.quita(id)||Cara.quita()||Bomba.quita(id)||Encuesta.quita(id)||Pulsador.quita(id))return;
 if(G.juego==='bicho'&&Impostor.quita(id))return;
 if(['elegir','jugar','votar'].includes(G.fase)&&[d.prota,d.mira,d.decide].includes(id)){G.fase='jugar';otra(true);return}
 if(G.desem&&G.fase==='jugar'){G.desem.ids=G.desem.ids.filter(i=>i!==id);if(new Set(G.desem.ids.map(i=>porEquipos()?G.j[i].e:i)).size<2){podio();return}}
 if(G.fase!=='gira')pintar();emitir();if(G.fase==='jugar'||G.fase==='votar')comprobar();if(G.fase==='elegir')comprobarRep();
}
function ajustar(k,v){
 const c=G.cfg;if(!Ajustes.vale(k))return;
 if(k==='juego')Juegos.cambia(v);if(k==='mezcla')Juegos.mezcla(v);
 if(k==='imp')c.imp=+v;if(k==='arb')c.arb=+v;if(k==='rosco')c.rosco=+v;if(k==='panel')c.panel=+v;
 if(k==='isla')c.isla=+v;if(k==='va')c.va=+v;if(k==='dur')c.dur=v;if(k==='ritmo')c.ritmo=v;
 if(k==='eq'){c.eq=+v;if(c.eq>1)barajar();else Equipos.asienta()}/* ya no hay botón: solo lo usan las pruebas de equipos de varios jugadores */
 tick();pintar();panel();emitir();
}
/* qué casilla sale: más o menos un juego en persona por cada dos con móvil, y nunca dos en persona seguidos mientras queden de los otros.
   Si solo hay de un tipo, cualquiera */
function sale(l,h=G.hechos){
 const per=j=>!!j&&j.grupo==='persona',ult=h.slice(-2).map(i=>per(juego(i))),toca=ult.length&&!ult[ult.length-1]&&(ult.length===2&&!ult[0]||Math.random()<.2);
 const x=l.filter(j=>per(j)===!!toca),de=x.length?x:l;return l.indexOf(de[Math.floor(Math.random()*de.length)])}
function girar(){
 if(girando)return;if(rueda!==enRueda())pintar();const l=disponibles(),n=l.length,a=360/n,i=sale(l);girando=true;if(!n){girando=false;return}G.fase=document.body.dataset.fase='gira';emitir();$('wheel').getBoundingClientRect();
 const b=$('spinbtn');if(b)b.disabled=true;
 giro+=2880+(((360-(i*a+a/2)+(Math.random()-.5)*a*.7)-giro%360)%360+360)%360;spinning=true;$('wheel').style.transform=`rotate(${giro}deg)`;spinTicks(n);
 setTimeout(()=>{girando=spinning=false;G.juego=l[i].id;G.hechos.push(l[i].id);G.ronda=0;G.cambios=0;G.d={};G.resp={};G.k=azar(4);fanfare();papelillos(120);fase('cartel')},quieto()?900:9000);
}
/* cambiar por otra lo lleva pasar.js. Forzada (se ha ido quien jugaba) es la ronda entera otra vez, y el papel gastado se devuelve */
function otra(forzada){
 if(forzada!==true){cambiar();return}if(G.fase!=='jugar')return;
 clearTimeout(cierre);cierre=0;devolver();G.ronda--;ronda()}
function ronda(){
 if(faltan()){toast('Para «'+juego(G.juego).name+'» hacen falta '+minDe(juego(G.juego))+'.');irTabla();return}/* p. ej. se quita al bicho y quedan 2 */
 const g=G.juego;G.ronda++;G.final=false;G.final=!G.prueba&&ultima(G.ronda);G.nota='';G.k=azar(4);G.resp={};G.d={};G.it=null;G.turno=null;const js=dentro().length?dentro():lista();G.n=js.length;
 if(unMovil()&&g==='amigo'){const id=turnoDe('prota',js);music('ambiente');elegir([id],{prota:id});return}
 if(unMovil()&&g==='bicho'){music('ambiente');elegir(js.map(p=>p.id));return}
 if(g==='trola'){Trola.ronda();return}
 plantear()}
function plantear(){
 if(Cara.va()){Cara.plantea();return}
 if(Bomba.va()){Bomba.plantea();return}
 if(G.juego==='trola'){Trola.plantea();return}
 if(G.juego==='encuesta'){Encuesta.plantea();return}
 if(G.juego==='letras'){Letras.plantea();return}
 if(Pulsador.va()){Pulsador.plantea();return}
 const g=G.juego,rep=G.d.rep,aqui=dentro().length?dentro():lista(),con=rep?aqui.filter(p=>rep[p.id]):aqui,js=con.length?con:aqui;
 if(g==='time'){G.it=Preguntas.foto();G.d={img:G.it.img}}
 if(g==='cerca'){G.it=Preguntas.cerca(1+Math.round(2*(G.ronda-1)/Math.max(1,rondas()-1)));G.d={q:G.it.q}}
 if(g==='amigo'){const id=rep?G.d.prota:turnoDe('prota',js),n=nomRep(id);G.d={q:Preguntas.amigo().replace(/@/g,()=>n),prota:id}}
 if(g==='reto')G.d={q:Preguntas.reto()};
 if(g==='quien'){const x=Preguntas.quien();G.d={q:x.q||x,m:x.m||'',...(Rondas.aMano()?{mano:1}:{})}}
 G.imp=null;if(g==='bicho')G.d=Impostor.plantea(js);
 if(g==='dibujo')G.d=Dibujo.plantea(js);
 if(g==='cuela')G.d=Cuela.plantea();
 if(g==='busca')G.d=Busca.plantea(js);
 if(g==='maletin')G.d=Maletin.plantea(js);
 if(g==='crono')G.d=Crono.plantea();
 if(g==='linea')G.d=Linea.plantea();
 if(g==='pesa')G.d=Pesa.plantea();
 if(g==='porc')G.d=Porc.plantea();
 if(g==='subasta')G.d=Subasta.plantea(js);
 if(g==='todo')G.d=Todo.plantea();
 if(g==='rosco')G.d=Rosco.plantea(js);
 if(g==='precio')G.d=Precio.plantea();
 if(g==='quieto')G.d=Quieto.plantea();
 if(g==='asoma')G.d=Asoma.plantea();
 if(g==='golf')G.d=Golf.plantea();
 if(g==='padel')G.d=Padel.plantea();
 if(Fiesta.de(g))G.d=Fiesta.de(g).plantea();
 if(rep&&g!=='busca')G.d.rep=rep;
 G.tot=g==='bicho'?Math.round(30*RITMO[G.cfg.ritmo].x):G.d.dura?G.d.dura/1000:segDe(g);G.hasta=Date.now()+G.tot*1000;music(g==='crono'?null:'tension');fase('jugar');if(G.final){sello(g==='todo'?'¡Última!':'¡Turrones dobles!');fanfare()}else if(G.d.oro){sello('¡Maletín de oro!');fanfare()}
}
/* por qué cobra cada uno en los juegos de duelos, con el mismo recuento que Reglas */
function motivos(l,pts,extra){
 if(G.juego!=='reto'&&deEquipos()){const g=Object.keys(pts).length;G.d.por={};l.forEach(o=>{const p=pts[o.id];G.d.por[o.id]=p?(g>1?'Empatan los más cercanos':'El que más se acerca')+(p>(g>1?3:Reglas.MAX)?' · '+extra+': +2':''):''});return pts}
 const m=Math.max(G.n||0,l.length)-1,reto=G.juego==='reto',base=reto?Reglas.duelos(l,G.n):Reglas.cercania(l,G.n);G.d.por={};
 l.forEach(o=>{const e=l.filter(q=>q!==o&&q.x===o.x).length,d=l.filter(q=>q.x>o.x).length,g=m-e-d,p=pts[o.id]||0,t=[];
  if(!p)t.push('No supera a nadie');else{t.push(e?(g?`Gana a ${g}, empata con ${e}`:'Empata con '+e):`Gana a ${g} de ${m}`);if(m>2&&!e&&d<2)t.push(d?'2º: +1':'1º: +2');if(p>(base[o.id]||0))t.push(extra+(reto?': +1':': +2'))}
  G.d.por[o.id]=t.join(' · ')});
 return pts}
const limpio=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(el|la|los|las|un|una)\s+/,'').replace(/[^a-z0-9]/g,'').replace(/(es|s)$/,'');
function cerrar(){
 if(Letras.cierra()||Pulsador.cierra())return;
 if(G.juego==='pesa'){Pesa.cierra();return}
 G.hasta=0;const g=G.juego,R=G.resp;let ids=Object.keys(R).filter(i=>G.j[i]);music('ambiente');
 if(g==='bicho'){Impostor.cierra(ids);return}
 if(g==='dibujo'){Dibujo.cierra(ids);return}
 if(g==='trola'){Trola.cierra();return}
 if(g==='encuesta'){Encuesta.cierra();return}
 if(g==='cuela'){Cuela.cierra();return}
 if(g==='busca'){Busca.cierra();return}
 if(g==='maletin'){Maletin.cierra();return}
 if(g==='crono'){Crono.cierra(ids);return}
 if(Bomba.va()){Bomba.avanza(true);return}
 if(g==='linea'){Linea.cierra(ids);return}
 if(g==='todo'){Todo.cierra();return}
 if(g==='porc'){Porc.cierra(ids);return}
 if(Cara.va()){Cara.avanza();return}
 if(g==='subasta'){Subasta.cierra();return}
 if(g==='rosco'){Rosco.cierra();return}
 if(g==='precio'){Precio.cierra(ids);return}
 if(g==='quieto'){Quieto.cierra(ids);return}
 if(g==='asoma'){Asoma.cierra(ids);return}
 if(g==='golf'){Golf.cierra(ids);return}
 if(g==='padel'){Padel.cierra(ids);return}
 if(Fiesta.de(g)){Fiesta.de(g).cierra(ids);return}
 if(g==='time'){const res={};ids.forEach(i=>{const r=R[i],d=km(r.lat,r.lon,G.it.lat,G.it.lon),dy=Math.abs(r.y-G.it.a);res[i]={...r,km:Math.round(d),dy,col:G.j[i].c,x:Math.round(5000*Math.exp(-d/1500))+Math.round(5000*Math.max(0,1-dy/40))}});
  G.d.res=res;G.d.sol=G.it.a+', '+G.it.q;const l=ids.map(i=>({id:i,x:res[i].x,km:res[i].km,dy:res[i].dy}));repartir(motivos(l,Reglas.time(l,G.n,deEquipos()),'Casi clavada'));return}
 if(g==='cerca'){const l=ids.map(i=>({id:i,v:R[i],x:-Math.abs(R[i]-G.it.a)}));G.d.sol=fmt(G.it.a);G.d.res=Object.fromEntries(ids.map(i=>[i,R[i]]));
  repartir(G.desem?desempatar(l):motivos(l,Reglas.cerca(l,G.it.a,G.n,G.it.q,deEquipos()),'Clavada'));return}
 if(g==='quien'&&G.d.mano){Rondas.manoCierra(ids);return}
 if(g==='quien')ids=ids.filter(i=>votable(R[i]));
 if(g==='quien'){const V=Object.fromEntries(ids.map(i=>[i,R[i]])),m={};ids.forEach(i=>m[R[i]]=(m[R[i]]||0)+1);G.d.votos=m;
  const mx=Math.max(0,...Object.values(m));G.d.sol=!mx?'Nadie ha votado':mx<2?'Sin mayoría':Object.keys(m).filter(i=>m[i]===mx).map(i=>votable(i).n).join(' y ');repartir(Reglas.quien(V));return}
 if(g==='amigo'){const p=G.d.prota;G.d.verdad=R[p]||'';G.d.op=ids.filter(i=>i!==p).map(i=>({id:i,tx:R[i],si:!!R[p]&&limpio(R[i])===limpio(R[p])}))}
 if(g==='reto'){const n={};ids.forEach(i=>new Set(R[i].map(limpio)).forEach(w=>n[w]=(n[w]||0)+1));G.d.op=ids.map(i=>{const ya=new Set();return{id:i,items:R[i].map(tx=>{const w=limpio(tx),rep=n[w]>1||ya.has(w);ya.add(w);return{tx,rep}})}})}
 if(!G.d.op.length)repartir({});else{if(!Votos.abre())G.d.juez=nuevoJuez();fase('juicio')}
}
const validas=o=>o.items.filter(x=>!x.rep&&!x.no).length;
function puntuarJuicio(){
 if(Votos.va()){Votos.cierra();return}
 if(Cara.va()){Cara.puntua();return}
 if(G.juego==='busca'){Busca.puntua();return}
 if(G.juego==='quien'){Rondas.manoPuntua();return}
 if(G.juego==='subasta'){Subasta.avanza();return}
 if(G.juego==='rosco'){Rosco.avanza();return}
 if(G.juego==='amigo'){repartir(Reglas.amigo(G.d.op.map(o=>({id:o.id,si:!!o.si})),G.d.prota));return}
 const l=G.d.op.map(o=>({id:o.id,x:validas(o)})),pts=motivos(l,Reglas.reto(l,G.n),'Las cinco');l.forEach(o=>{if(!o.x)G.d.por[o.id]='Ninguna válida'});repartir(pts)}
/* revelación por pasos: primero lo que habéis dicho, luego redoble, y al final la respuesta */
const CON_SUSPENSE=['time','cerca','quien','bicho'];
function repartir(pts){
 if(G.final&&!G.desem)Object.keys(pts).forEach(i=>pts[i]*=2);G.d.pts=pts;
 if(CON_SUSPENSE.includes(G.juego)&&Object.keys(G.d.res||G.d.votos||{}).length)suspense();else revelar();
}
function suspense(){
 if(G.juego==='crono'){Crono.suspense();return}
 if(G.juego==='linea'){Linea.suspense();return}
 if(G.juego==='todo'){Todo.abre();return}
 if(G.juego==='cuela'){Cuela.destape();return}
 if(G.juego==='precio'){Precio.sube();return}
 if(G.juego==='golf'){Golf.suelta();return}
 if(Fiesta.de(G.juego)){Fiesta.de(G.juego).suelta();return}
 G.paso=1;fase('suspense');const n=Math.min(8,Object.keys(G.d.res||G.d.votos).length);for(let i=0;i<n;i++)tone(520+i*60,.08,'square',.06,.35+i*.22);
 tPaso=setTimeout(()=>{G.paso=2;const s=document.querySelector('.hoja.susp');if(s)s.classList.add('redoble');const c=$('intriga');if(c)c.textContent=intriga();drumroll(1.9);tPaso=setTimeout(revelar,2000)},1700+n*220+(G.juego==='maletin'?1700:0));
}
const intriga=()=>G.juego==='maletin'?Maletin.intriga():({time:['Esto habéis marcado','Y la foto es de…'],cerca:['Esto habéis dicho','Y la respuesta es…'],quien:['La urna está abierta','Y la mayoría señala a…'],bicho:G.juego==='bicho'?Impostor.intriga():0,porc:['Esto habéis dicho','Y el porcentaje es…'],trola:['Votos sobre la mesa','Y la verdad es que…']}[G.juego]||['',''])[G.paso>1?1:0];
/* con estas reglas casi todos suman algo: la racha pide rondas de 3 turrones o más.
   Ser protagonista no la rompe, porque no depende de uno */
function anotar(pts){
 if(G.juego==='todo'&&!G.d.man&&Todo.asienta()){Rondas.apunta(pts);return}/* a media partida solo hay monedas: ni turrones ni rachas */
 Rondas.apunta(pts);
 Object.entries(G.d.rep||{}).forEach(([i,m])=>{const p=G.j[i];if(p){if(libres(p)===p.m)p.ya=[];p.ya=[...(p.ya||[]),m]}});
 const lider=()=>{const l=clasif();return l.length&&l[0].s?l.filter(x=>x.s===l[0].s):[]},antes=lider().map(x=>x.id),mx=Math.max(0,...Object.values(pts));
 lista().forEach(p=>{const n=pts[p.id]||0,buena=n/(G.final?2:1)>=3;p.s+=n;p.racha=buena?(p.racha||0)+1:G.d.prota===p.id?p.racha||0:0;p.mx=Math.max(p.mx||0,p.racha);if(n&&n===mx)p.gan=(p.gan||0)+1});
 if(porEquipos()){const v=equipos().map(e=>({i:e.i,x:e.js.reduce((a,p)=>a+(pts[p.id]||0),0)/e.js.length})),m=Math.max(...v.map(o=>o.x));if(m)v.forEach(o=>{if(o.x===m)G.geq[o.i]=(G.geq[o.i]||0)+1})}
 const l=lider(),r=lista().slice().sort((a,b)=>b.racha-a.racha)[0];
 G.nota=!Object.keys(pts).length?'Esta ronda no reparte turrones.':G.final?'':l.length===1&&!antes.includes(l[0].id)?l[0].n+(l[0].js[0].g&&!porEquipos()?' se ponen':' se pone')+' en cabeza.':r&&r.racha>2?r.n+(r.g?' llevan ':' lleva ')+r.racha+' rondas buenas seguidas.':'';
}
function revelar(){
 if(G.fase==='reveal'||G.juego==='golf'&&Golf.sigue())return;{const f=Fiesta.de(G.juego);if(f&&f.sigue&&f.sigue())return}const pts=G.d.pts;if(!G.desem)anotar(pts);
 G.hasta=0;fase('reveal');if(G.juego==='todo'&&!G.d.fin){Todo.suena();return}
 Sonidos.revela(pts,G.final,juegan().length);if(Object.keys(pts).length)papelillos(G.final?300:160);
 const el=$('cuenta');if(el&&!quieto()){const a=G.it.a,de=G.juego==='time'?a-60:0,t0=performance.now(),pinta=v=>el.textContent=G.juego==='time'?v:fmt(v);(function f(t){const q=Math.max(0,Math.min(1,(t-t0)/1600));pinta(Math.round(de+(a-de)*(1-(1-q)**3)));if(q<1&&el.isConnected)requestAnimationFrame(f)})(t0);setTimeout(()=>pinta(a),1700)}
}
/* clasificación entre juegos: guarda el puesto anterior para enseñar quién sube */
function irTabla(){
 if(G.juego==='todo')Todo.salda();
 G.hasta=0;const l=clasif(),a=G.ant||{};G.mov={};
 l.forEach((x,i)=>{const v=a[x.id],p=puestoEn(l,x);G.mov[x.id]=v?{de:v.s,i:v.i,sube:v.p-p}:{de:0,i,sube:0};if(v&&!porEquipos())x.js[0].sub=Math.max(x.js[0].sub||0,v.p-p)});
 G.ant=Object.fromEntries(l.map((x,i)=>[x.id,{s:x.s,i,p:puestoEn(l,x)}]));fase('tabla');
}
/* desempate con una pregunta: ya no sale solo. Los empates del podio los decide el dado (dadosPodio y desempate.js) */
function desempate(g){
 G.desem=g;G.juego='cerca';G.k=azar(4);G.resp={};G.it=Preguntas.cerca(2);G.d={q:G.it.q};G.nota='';G.n=g.ids.length;G.tot=segDe('cerca');G.hasta=Date.now()+G.tot*1000;
 music('tension');fase('jugar');sello('¡Desempate!');fanfare();
}
/* gana la cifra más cercana; por equipos, la mejor de cada equipo. El primer puesto se lleva un turrón de oro */
function desempatar(l){
 const D=G.desem,cl=clasif().filter(x=>D.ent.includes(x.id)),x=e=>Math.max(-1e15,...l.filter(o=>e.js.some(p=>p.id===o.id)).map(o=>o.x));cl.forEach(e=>G.des[e.id]=x(e));
 const mx=Math.max(...cl.map(x)),w=mx>-1e15?cl.filter(e=>x(e)===mx):[];G.d.por={};
 if(w.length!==1){G.nota='Nadie rompe el empate: compartís puesto.';return{}}
 const o=l.find(o=>o.x===mx&&w[0].js.some(p=>p.id===o.id));G.d.por[o.id]='Gana el desempate';G.nota=w[0].n+' gana el desempate.';return D.p===1?{[o.id]:1}:{}}
/* cuánto cuesta la pregunta: en cada juego van de menos a más */
const NIVEL=['','<b>Para calentar.</b> ','<b>Esta ya tiene miga.</b> ','<b>Para valientes.</b> '];
const ORD=['','primer','segundo','tercer'];
/* podio: tercero, segundo, redoble y ganador */
/* los empates del podio (tres primeros puestos y el último) los decide el dado. Se sortea y se guarda aquí; luego se enseña */
function dadosPodio(){
 const l=clasif();if(G.dado&&G.dado.c==='podio'||!l.length||!l[0].s)return false;
 const g=Desempate.empates(l,x=>x.s).filter(x=>x.p<4||x.p+x.ids.length-1===l.length),o=Desempate.decide(g,{clave:'podio',titulo:'¡Empate!'});if(!o.length)return false;
 o.forEach((ids,k)=>{ids.forEach((id,i)=>G.des[id]=ids.length-i);if(g[k].p===1){if(!Isla.va())G.oro=ids[0];G.desTx=['Desempate por el primer puesto',esc(l.find(x=>x.id===ids[0]).n),'el dado más alto']}});return true}
function podio(){
 if(G.juego==='todo')Todo.salda();
 G.fin=1;G.desem=null;G.hasta=0;const dado=dadosPodio(),hay=clasif().length;
 music('tension');G.paso=0;fase('podio');const va=()=>{if(G.fase==='podio'&&!G.paso)tPaso=setTimeout(()=>pasoPodio(hay>2?1:2),hay>2?1500:900)};
 if(dado)Desempate.muestra().then(va);else va();
}
function pasoPodio(n){
 clearTimeout(tPaso);G.paso=n;Desempate.salta();const s=document.querySelector('.podium');
 if(n<3){if(s)s.dataset.paso=n;hit(0,.6,.3,300);tone(90,.4,'sine',.4);if(n===2)drumroll(2.6);tPaso=setTimeout(()=>pasoPodio(n+1),n===2?2700:1900);guardar();return}
 fase('podio');music('intro',true);Sonidos.pon('victoria');papelillos(320);[1500,3200,5200].forEach(t=>setTimeout(()=>{if(G.fase==='podio')papelillos(180)},t));
}
/* ---- pantallas ---- */


function fichas(){
 const f=$('fichas'),q=['ruleta','gira','cartel','elegir','jugar','votar','juicio','suspense','reveal'].includes(G.fase);f.hidden=!q;if(!q)return;
 const resp=G.fase==='votar'||(G.fase==='jugar'&&!Crono.callada()&&(G.juego!=='bicho'||Impostor.espera())),l=lista(),mx=Math.max(1,...l.map(Rondas.de1)),oculto=G.final||G.desem;if(porEquipos())l.sort((a,b)=>a.e-b.e);
 f.classList.toggle('muchos',l.length>4);f.classList.toggle('caras',l.length<13);f.style.setProperty('--col',l.length>6?Math.ceil(l.length/(l.length>16?3:2)):l.length);
 const h=l.map(p=>`<div class="fi ${vivo(p)?'':'off'} ${resp&&G.resp[p.id]!==undefined||G.fase==='elegir'&&G.d.rep[p.id]?'ok':''} ${porEquipos()?'eq':''} ${p.g?'gru':''}" data-t="gente" style="--c:${p.c};--e:${(EQUIPOS[p.e]||{}).c}">${p.g?`<u class="feg">${FotoEq.img(p)}${caraDe(p)}</u>`:caraDe(p)}<span>${Rondas.de1(p)===mx&&!oculto?CORONA:''}${esc(p.n)}${Varios.falta(p)}</span><b>${oculto?'?':Rondas.de1(p)}</b>${G.fase==='reveal'&&G.d.pts&&G.d.pts[p.id]?`<i>+${G.d.pts[p.id]}</i>`:''}</div>`).join('');
 if(f.dataset.k!==G.k+G.fase||f.h!==h){f.dataset.k=G.k+G.fase;f.h=h;f.innerHTML=h}/* sin repintar en balde: el «+3» solo salta una vez */
}
const marcaEq=()=>porEquipos()&&!Isla.va()&&!G.final?`<span class="meq">${equipos().map(e=>`<b style="--c:${e.c}">${esc(e.n)} <i>${e.s}</i></b>`).join('')}</span>`:'';
/* a quien sale elegido en solitario le cae un encargo de viva voz: sin turrones */
const encargo=()=>{const d=G.d,v=Object.values(d.votos||{}),mx=Math.max(0,...v),i=Object.keys(d.votos||{}).filter(k=>d.votos[k]===mx),x=i.length===1&&mx>1&&votable(i[0]);return G.juego==='quien'&&d.m&&x?`<p class="q2 encargo"><b>Encargo para ${esc(x.n)}:</b> ${esc(d.m)}</p>`:''};
const cab=(t,x)=>G.desem&&!x?cab('Desempate','Por el '+ORD[G.desem.p]+' puesto'):`<div class="ghead"><h2>${esc(t)}</h2>${x?'':marcaEq()}<span class="note">${x||(G.final&&G.juego!=='todo'?'<b class="dobles">Última ronda: turrones dobles</b>':Isla.va()?Isla.rotulo():`Ronda ${G.ronda} de ${rondas()}`)}</span></div>`;
const pie=t=>`<div class="pie">${t}${textoSeguir()?`<button class="btn big red" data-t="sig">${esc(textoSeguir())}</button>`:''}</div>`;
const reloj=()=>`<div class="timer"><div class="tnum" id="tnum">${quedan()}</div><div class="tbar"><i id="tbar" style="width:${quedan()/(G.tot||segDe(G.juego))*100}%"></i></div></div>`;
/* panel de juegos y de gente. Los demás ajustes, en ajustes.js */
const opciones=(k,o,v)=>`<div class="seg" role="group">${o.map(([id,t])=>`<button data-aj="${k}:${id}" class="${String(v)===String(id)?'on':''}" aria-pressed="${String(v)===String(id)}">${t}</button>`).join('')}</div>`;
function resumen(){if(Isla.on())return Isla.resumen();const n=lista().length,l=elegibles(n<2?9:n),j=Math.min(l.length,DURACION[G.cfg.dur].j);if(!j)return 'Con '+n+' '+gentes(n)+' no hay juegos elegidos';
 const s=l.reduce((a,g)=>a+(segDe(g.id)*.6+25+(g.mas||0))*Rondas.de(g.id),0)/l.length,m=Math.max(5,Math.round(j*(35+s)/300)*5);return `${j===1?'1 juego':j+' juegos'}, unos ${m} min`}
const mesaEq=()=>`<div class="eqs" style="--n:${G.cfg.eq}">${EQUIPOS.slice(0,G.cfg.eq).map((e,i)=>`<div class="eq" style="--c:${e.c}"><h3><button data-j="moteq" data-i="${i}" title="Cambiar el mote del equipo">${esc(e.n)}</button></h3>${lista().filter(p=>p.e===i).map(p=>`<button data-h="equipo" data-id="${esc(p.id)}" title="Cambiar de equipo">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b></button>`).join('')||'<p class="note">Vacío</p>'}</div>`).join('')}</div>`;
let panelDe='';
function abrirPanel(q){panelDe=q;panel(1)}
function panel(abre){
 Equipos.pinta();
 let d=$('pand');if(!d){if(!abre)return;d=document.createElement('dialog');d.id='pand';document.body.appendChild(d)}if(!abre&&!d.open)return;if(abre)Juntos.cierra();
 const fuera=Object.values(G.fuera).filter(x=>x.veto);
 Filtro.pon(d,panelDe==='gente'?`<h2>${Gentes()}</h2><div class="suma"><div id="qr2"></div><p><b>¿Falta alguien?</b> Que escanee este código, o que entre con <b>${esc(G.codigo)}</b>. Quien venga con otro móvil toca su cara y sigue con sus turrones.</p></div>${lista().length?`<p>${Jefe.boton()}</p>`:''}<p>${porEquipos()?'Toca el equipo de alguien para cambiarlo. ':''}Quita a quien se haya ido. Si vuelve a abrir su móvil, recupera su sitio y sus turrones. Quien siga conectado se queda fuera hasta que lo readmitas.</p>${Juntos.filaEq()}<ul>${lista().map(p=>`<li ${p.g?'class="gru"':''}>${caraSVG(p.f,p.c)}<b>${esc(p.n)}${p.g?`<small class="quis">${esc(Juntos.y(p.g.map(m=>m.n)))}</small>`:''}</b><span>${vivo(p)?'Conectado':Equipos.sinMovil(p)?'Sin móvil':'Dormido'}</span>${p.g?`<button class="btn sm bfe" data-foto="${esc(p.id)}" aria-label="Cambiar la foto de ${esc(p.n)}">${FotoEq.img(p)}Foto</button>`:''}${porEquipos()?`<button class="btn sm" style="--b:${EQUIPOS[p.e].c};background:${EQUIPOS[p.e].c}" data-h="equipo" data-id="${esc(p.id)}" aria-label="Cambiar de equipo a ${esc(p.n)}">${esc(EQUIPOS[p.e].n)}</button>`:''}<button class="btn sm ${vivo(p)?'ghost':'red'}" data-h="quitar" data-id="${esc(p.id)}" aria-label="Quitar a ${esc(p.n)}">Quitar</button></li>`).join('')||'<li>Todavía no ha entrado nadie.</li>'}${fuera.map(x=>`<li class="veto">${caraSVG(x.p.f,x.p.c)}<b>${esc(x.p.n)}</b><span>Fuera</span><button class="btn sm" data-h="volver" data-id="${esc(x.p.id)}" aria-label="Readmitir a ${esc(x.p.n)}">Readmitir</button></li>`).join('')}</ul><div class="row">${Equipos.puede()?'<button class="btn" data-t="equipos">¿Quién juega con quién?</button>':''}${porEquipos()?'<button class="btn ghost" data-h="baraja">Barajar equipos</button>':''}<button class="btn" data-h="fin">Listo</button></div>`
  :Juegos.panel());
 if($('qr2'))new QRCode($('qr2'),{text:enlace(),width:220,height:220,colorDark:'#221c15',colorLight:'#ffffff'});
 if(!d.open)d.showModal();
}
/* pantallas donde la tele se lee bajando (la misma condición está en sala.css y tele.css). Un portátil al 150 % mide 853×480: es bajito, pero apaisado, y ahí todo tiene que caber sin bajar */
const ESTRECHA='(max-width:699px),(max-width:860px) and (max-aspect-ratio:3/2),(max-width:860px) and (max-height:395px)';
/* la letra del centro, tan grande como quepa entera */
function encaja(){
 const ps=document.querySelector('.cartel .pasos'),c=ps?ps.closest('.cartel'):document.querySelector('.centro');if(!c||matchMedia(ESTRECHA).matches)return;
 const cabe=()=>{if(ps){const u=ps.lastElementChild,o=ps.parentNode;return u.offsetTop+u.offsetHeight<=ps.clientHeight+1&&[...o.children].reduce((s,x)=>s+x.offsetHeight,0)<=o.clientHeight}
  const k=c.firstElementChild;if(!k)return true;
  if(c.classList.contains('tabla'))return [...c.children].every(x=>x.offsetTop>=-1&&x.offsetTop+x.offsetHeight<=c.clientHeight+1&&x.scrollHeight<=x.clientHeight+3);
  const e=k.classList.contains('card')?k:c;return [...(e===k?k.children:k.classList.contains('revt')?k.children:[k])].every(x=>(e===k?x.offsetTop>=4&&x.offsetTop+x.offsetHeight<=k.clientHeight-4:x.offsetHeight<=c.clientHeight))};
 /* de .45 a 1.3 de cinco en cinco centésimas, partiendo por la mitad: cinco medidas en vez de dieciocho */
 const pon=i=>c.style.setProperty('--z',(.45+i*.05).toFixed(2));let a=0,b=ps?13:17;while(a<b){const m=(a+b+1)>>1;pon(m);if(cabe())a=m;else b=m-1}pon(a);
}
/* una foto o una letra que llegan tarde cambian lo que ocupa todo */
document.addEventListener('load',e=>{if(e.target.closest&&e.target.closest('.entele :is(.centro,.cartel)'))encaja()},true);if(document.fonts)document.fonts.ready.then(encaja);
/* en una copia local el móvil no puede llegar a «localhost»: el QR lleva a la web publicada, que se entiende con esta tele */
const WEB='https://lfernandez0707.github.io/calo-sin-cansancio/',enlace=()=>(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?WEB:location.href.split('#')[0])+'#'+G.codigo;
function pintar(){
 if(G.fase==='isla'){Isla.pinta();return}
 const a=$('app'),f=G.fase,g=G.juego&&juego(G.juego),d=G.d,n=i=>esc((G.j[i]||{}).n||'');let h='';
 if(f==='sala')h=`<section class="hoja sala"><h1>${cut('El cuñado sabelotodo')}</h1><div class="salag"><div class="entra"><div class="qrbox" id="qr"></div><div><p class="q">Escanead con el móvil</p><p class="note">o entrad en <b>${esc(enlace().split('#')[0].replace(/^https?:\/\//,'').replace(/index\.html$/,''))}</b> y poned este código</p><div class="codigo" aria-label="${G.codigo}">${[...G.codigo].map(c=>`<b>${c}</b>`).join('')}</div><p class="status" id="red"></p></div></div>
  <div><div class="mesat"><h2>${lista().length?personas().length+' en la mesa'+(unMovil()?', '+lista().filter(p=>p.g).length+(lista().filter(p=>p.g).length===1?' equipo':' equipos'):''):'Esperando a la familia'}</h2>${porEquipos()&&lista().length>1?'<button class="btn sm ghost" data-h="baraja">Barajar equipos</button>':''}</div>${unMovil()&&lista().length?Equipos.mesa():porEquipos()&&lista().length?mesaEq():`<div class="mesa ${lista().length>9?'llena':''} ${lista().length>16?'repleta':''}">${lista().map(p=>`<div class="silla" style="--c:${p.c}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b>${Juntos.quienes(p)}</div>`).join('')||`<p class="note vacia">Según entréis, vuestro retrato saldrá aquí.</p>`}</div>`}</div></div>${pie(`<span class="note salpie"><b>${Isla.on()?'La isla':'La ruleta'}</b><span>${resumen()}</span><span>${lista().length<2?'<b>'+(unMovil()?'Hacen falta 2 equipos para empezar.':G.sin.length?'Falta otro móvil para empezar.':'Hacen falta 2 móviles para empezar.')+'</b>':Equipos.aviso()?'<b>'+Equipos.aviso()+'</b>':unMovil()?lista().length<3?'Con 3 equipos o más se abren todos los juegos.':(Jefe.nombre()?'Manda '+esc(Jefe.nombre())+'.':'El primer equipo en entrar lleva el mando.'):porEquipos()?'Tocad un nombre para cambiarlo de equipo, y el del equipo para ponerle un mote.'+(desiguales()?' Con menos gente, los turrones cuentan en proporción.':''):lista().length<3?'Con 3 o más se abren todos los juegos.':(Jefe.nombre()?'Manda '+esc(Jefe.nombre())+'.':'El primero en entrar lleva el mando en su móvil.')}</span></span>${lista().length?Jefe.boton():''}<button class="btn teal" data-t="equipos">¿Quién juega con quién?</button>`)}</section>`;
 if(f==='ruleta'||f==='gira'){const l=disponibles();rueda=enRueda();h=`<section class="hoja rul"><div class="wheelbox">${l.length?`<svg class="pointer" viewBox="0 0 40 46"><path d="M4 3h32l-4 18-12 24L8 21Z" fill="#a8261c" stroke="#221c15" stroke-width="3" stroke-linejoin="round"/></svg><div class="wheel" id="wheel" style="transform:rotate(${giro}deg)">${wheelSVG(l)}</div>`:''}</div><div><h2>La ruleta de la suerte</h2><p class="q2">${(q=>q===1?'Último juego: la ronda final vale doble':'Quedan '+q+' juegos')(Math.min(l.length,DURACION[G.cfg.dur].j-G.hechos.length))}</p><button class="btn big red" id="spinbtn" data-t="sig">${esc(textoSeguir())}</button><p class="note">También ${(G.j[capitan()]||{}).g?'pueden':'puede'} girarla ${n(capitan())} desde su móvil.</p></div></section>`}
 if(f==='cartel')FotoObj.prepara(g.id),h=`<section class="hoja cartel"><div class="ill">${DIB[g.id]()}</div><div><div class="titj">${cut(g.name)}</div><div class="afl">${Varios.cuantos(g.id)?`<small class="af">${Varios.cuantos(g.id)} móviles por equipo</small>`:Juegos.aforo(g,1)}</div><ol class="pasos">${pasosDe(g).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${pie(Probar.boton())}</div></section>`;
 if(f==='elegir'){const uno=d.elige.length===1;h=`<section class="hoja juego">${cab(g.name)}<div class="centro"><div class="card"><div class="q">${uno?'¿Quién representa a '+n(d.elige[0])+'?':'¿Quién representa a cada equipo?'}</div><div class="reps ${d.elige.length>4?'muchos':''}">${d.elige.map(i=>{const p=G.j[i],m=repre(i);return p?`<div class="${m?'ya':''}" style="--c:${p.c}">${m?caraSVG(m.f,p.c):'<span class="inc">?</span>'}<b>${esc(m?m.n:'Eligiendo…')}</b>${uno?'':`<i>${esc(p.n)}</i>`}</div>`:''}).join('')}</div><p class="note">${porElegir().length?'Elegid en el móvil del equipo':g.id==='bicho'||g.id==='trola'?'¡Que coja el móvil, y que nadie más mire!':'¡Todo listo!'}</p></div></div>${G.hasta?reloj():''}</section>`}
 if(f==='jugar'){
  let c='';
  if(g.id==='time')c=`<div class="tgw"><img src="${esc(d.img)}" alt="Foto: ¿dónde y cuándo se hizo?"></div>`;
  if(g.id==='cerca'||g.id==='quien')c=`<div class="card"><div class="q">${esc(d.q)}</div><p class="note">${G.desem?'Solo contestan '+esc(G.desem.noms.join(', ').replace(/, ([^,]*)$/,' y $1')):g.id==='cerca'?(NIVEL[G.it.nv]||'')+'Escribid vuestra cifra en el móvil':d.mano?'Apostad en el móvil: ¿a quién señalará la mesa?':'Votad en secreto desde el móvil'}</p></div>`;
  if(g.id==='amigo'){const p=G.j[d.prota]||lista()[0];c=`<div class="card"><div class="prota">${caraDe(p)}<span>${repre(p.id)?'Representa a '+esc(p.n):'Protagonista de la ronda'}<b>${esc(nomRep(p.id))}</b>${Juntos.quienes(p)}</span></div><div class="q">${esc(d.q)}</div><p class="note">${esc(nomRep(p.id))} contesta la verdad. El resto, lo que creéis que dirá.</p></div>`}
  if(g.id==='reto')c=`<div class="card"><p class="note">Escribid 5…</p><div class="ans">${esc(d.q)}</div><p class="note">Lo que repita otro no cuenta</p></div>`;
  if(g.id==='dibujo')c=Dibujo.teleDibuja();
  if(g.id==='maletin')c=Maletin.tele();
  if(g.id==='linea')c=Linea.tele();
  if(g.id==='pesa')c=Pesa.tele();
  if(g.id==='porc')c=Porc.tele();
  if(g.id==='subasta')c=Subasta.telePuja();
  if(g.id==='todo')c=Todo.tele();
  if(g.id==='rosco'&&d.b)c=Rosco.telePuja();
  if(g.id==='precio')c=Precio.tele();
  h=`<section class="hoja juego">${cab(g.name)}<div class="centro">${c}</div>${Pesa.espera()?'':reloj()}</section>`}
 if(f==='jugar'&&g.id==='bicho')h=Impostor.teleJuega();
 if(f==='jugar'&&g.id==='crono')h=Crono.teleJuega();
 if(f==='jugar'&&g.id==='quieto')h=Quieto.tele();
 if(f==='jugar'&&g.id==='asoma')h=Asoma.tele();
 if(f==='jugar'&&g.id==='padel')h=`<section class="hoja juego">${cab(g.name)}${Padel.tele()}</section>`;
 if(f==='jugar'&&Fiesta.de(g.id))h=`<section class="hoja juego">${cab(g.name)}${Fiesta.de(g.id).tele()}${['trineo','sumo'].includes(g.id)||Fiesta.directo(g.id)?'':reloj()}</section>`;
 if(f==='jugar'&&g.id==='golf')h=`<section class="hoja juego">${cab(g.name)}${Golf.tele()}${reloj()}</section>`;
 if(f==='votar')h=g.id==='dibujo'?Dibujo.teleVota():Impostor.teleVota();
 if((f==='jugar'||f==='votar')&&g.id==='trola')h=Trola.tele();
 if((f==='jugar'||f==='votar')&&g.id==='encuesta')h=Encuesta.tele();
 if((f==='jugar'||f==='votar')&&g.id==='cuela')h=Cuela.tele();
 if(f==='jugar'&&g.id==='busca')h=Busca.teleBusca();
 if(f==='jugar'&&g.id==='letras')h=Letras.tele();
 if((f==='votar'||f==='juicio')&&g.id==='subasta')h=Subasta.tele();
 if(f==='juicio'&&g.id==='rosco')h=Rosco.tele();
 if((f==='jugar'||f==='juicio')&&Cara.va())h=Cara.tele();
 if(f==='jugar'&&Bomba.va())h=Bomba.tele();
 if(f==='jugar'&&Pulsador.va())h=Pulsador.tele();
 if(f==='juicio'&&g.id!=='subasta'&&g.id!=='rosco'&&g.id!=='quien'&&!Cara.va())h=`<section class="hoja juego">${cab(g.name)}<div class="centro"><div class="card"><div class="q2">${esc(d.q)}</div>${g.id==='amigo'?`<div class="ans">${esc(d.verdad||'Que lo diga en voz alta')}</div>`:''}<div id="jui"></div></div></div>${d.vt?reloj()+pie(Votos.nota()):pie(`<span class="note">${n(d.juez)} ${g.id==='amigo'?'marca en su móvil quién ha acertado':'es el jurado: tacha en su móvil lo que no valga'}${!Jefe.es(d.juez)&&d.op.some(o=>o.id===d.juez&&(!o.items||o.items.length))?'. Lo suyo lo decidís entre todos, tocando aquí':''}.</span>`)}</section>`;
 if(f==='juicio'&&g.id==='quien')h=Rondas.manoTele();
 if(f==='juicio'&&g.id==='busca')h=Busca.teleJuicio();
 if(f==='reveal'&&d.man)h=Mando.pinta();else if(f==='reveal'||f==='suspense'){
  let c='';const tap=f==='suspense',ent=o=>Object.entries(o),v=x=>x===1?'1 voto':x+' votos';
  if(g.id==='time'){const r=ent(d.res);if(!tap)r.sort((a,b)=>b[1].x-a[1].x);c=`<div class="revt ${tap?'tapado':''}"><div><div class="tgw"><img src="${esc(d.img)}" alt=""></div><div class="ans" ${tap?'':'id="cuenta"'}>${tap?'¿?':G.it.a}</div><p class="q2">${tap?intriga():esc(G.it.q)}</p>${tap?'':`<p class="cred">Foto: ${esc(G.it.c)} · Wikimedia Commons</p>${apretado()&&!Varios.act()?deEquipos()?'<p class="q2">Cobra el equipo que más se acerca</p>':'<p class="q2">Cobran todos: cuanto más cerca, más turrones</p>':''}`}</div><div class="${r.length>5?'muchas':''}">${revealMap(G.it,d.res)}<div class="filas">${r.slice(0,AFORO).map(([i,r],k)=>fila(i,tap?r.y:`${r.y} · ${fmt(r.km)}\u00a0km`,tap,k)).join('')}</div></div></div>`}
  if(g.id==='cerca'){const r=ent(d.res).sort((a,b)=>tap?a[1]-b[1]:Math.abs(a[1]-G.it.a)-Math.abs(b[1]-G.it.a));c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans" ${tap?'':'id="cuenta"'}>${tap?'¿?':d.sol}</div>${!tap&&G.it.n?`<p class="note">${esc(G.it.n)}</p>`:''}<div class="filas">${r.slice(0,AFORO).map(([i,v],k)=>fila(i,fmt(v),tap,k)).join('')}</div></div>`}
  if(g.id==='quien'&&d.mano)c=Rondas.manoFin();else if(g.id==='quien'){const r=ent(d.votos).sort((a,b)=>b[1]-a[1]);c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m" ${tap?'id="intriga"':''}>${tap?intriga():esc(d.sol)}</div><div class="filas">${r.slice(0,AFORO).map(([i,x],k)=>tap?`<div class="fl anonimo" style="--c:var(--ink);--i:${k}"><b>¿Quién?</b><span>${v(x)}</span></div>`:fila(i,v(x),1,k)).join('')}</div>${tap?'':encargo()+cobros()}</div>`}
  if(g.id==='amigo')c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.verdad||'')}</div><div class="filas">${(d.op||[]).map((o,k)=>fila(o.id,o.tx,0,k)).join('')}</div>${cobros()}</div>`;
  if(g.id==='reto')c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="filas">${(d.op||[]).slice().sort((a,b)=>validas(b)-validas(a)).map((o,k)=>fila(o.id,validas(o)===1?'1 válida':validas(o)+' válidas',0,k)).join('')}</div></div>`;
  if(g.id==='dibujo')c=Dibujo.galeria();
  if(g.id==='trola')c=Trola.fin(tap);
  if(g.id==='encuesta')c=Encuesta.fin();
  if(g.id==='cuela')c=Cuela.fin(tap);
  if(g.id==='busca')c=Busca.teleReveal();
  if(g.id==='maletin')c=Maletin.tele();
  if(g.id==='crono')c=Crono.teleFin(tap);
  if(g.id==='pesa')c=Pesa.fin();
  if(g.id==='porc')c=Porc.fin(tap);
  if(g.id==='subasta')c=Subasta.resultado();
  if(g.id==='linea')c=Linea.final(tap);
  if(g.id==='todo')c=Todo.tele();
  if(g.id==='rosco'&&d.b)c=Rosco.resultado();
  if(g.id==='letras')c=Letras.resultado();
  if(g.id==='precio')c=Precio.fin(tap);
  if(g.id==='quieto')c=Quieto.fin();
  if(g.id==='asoma')c=Asoma.fin();
  if(g.id==='bicho')c=Impostor.teleFin(tap);
  if(Cara.va())c=Cara.fin();
  if(Bomba.va())c=Bomba.fin();
  if(Pulsador.va())c=Pulsador.fin();
  h=`<section class="hoja juego ${tap?'susp':'rev'}">${cab(g.name)}${g.id==='golf'?Golf.fin(tap):g.id==='padel'?Padel.fin():Fiesta.de(g.id)?Fiesta.de(g.id).fin(tap):`<div class="centro">${c}</div>`}${tap?'':Rondas.tira()}${pie(tap?'':`<span class="note nota">${esc(G.nota)}</span>`)}</section>`}
 if(f==='tabla'){const l=clasif(),mx=Math.max(1,...l.map(x=>x.s)),mv=x=>G.mov[x.id]||{de:0,i:0,sube:0},sm=Math.max(...l.map(x=>mv(x).sube));
  h=`<section class="hoja juego">${cab('Así va la noche',G.hechos.length===1?'1 juego disputado':G.hechos.length+' juegos disputados')}<div class="centro tabla ${l.length>6?'dos':''} ${porEquipos()||unMovil()?'deeq':''}" style="--f:${Math.ceil(l.length/2)}">${l.map((x,i)=>{const m=mv(x),r=x.js.length===1&&!porEquipos()?x.js[0].racha||0:0;return `<div class="tf" style="--c:${x.c};--m:${m.i-i};--de:${m.de/Math.max(1,x.s)}"><b>${puestoEn(l,x)}</b><div class="cs">${FotoEq.img(x.js[0])}${carasDe(x,4)}</div><div class="tn2"><span>${esc(x.n)}</span>${m.sube>0?`<em class="est">${m.sube>1&&m.sube===sm?'¡Remontada! ':''}Sube ${m.sube}</em>`:''}${r>2?`<em class="est racha">Racha de ${r}</em>`:''}<div class="barra">${x.s?`<i style="width:${x.s/mx*100}%"></i>`:''}</div>${unMovil()?`<p>${(x.js[0].m||[]).map(m=>esc(m.n)).join(' · ')}</p>`:''}${porEquipos()?'':Juntos.quienes(x.js[0])}${porEquipos()?`<p>${x.js.slice().sort((a,b)=>b.s-a.s).map(p=>esc(p.n)+'\u00a0'+p.s).join(' · ')}</p>`:''}</div><b>${x.s}</b></div>`}).join('')}</div>${pie('')}</section>`}
 if(f==='podio'){const r=clasif(),w=r.filter(x=>puestoEn(r,x)===1),t=r.slice(0,3),o=t.length>2?[t[1],t[0],t[2]]:[t[1],t[0]].filter(Boolean),al={1:100,2:72,3:50},fin=G.paso>2;
  h=`<section class="podium hojap ${r.length>3?'lleno':''}" data-paso="${G.paso}"><div class="fecha"><span>Última hora</span><span>${hoy()}</span><span>Edición especial</span></div><h2>${!fin?'Y la noche es para…':w.length>1?'¡Empate en lo más alto!':esc(w[0].n)+(Isla.va()?', en lo más alto de la isla':unMovil()||w[0].js[0].g&&!porEquipos()?', sabelotodos oficiales de la familia':', sabelotodo oficial de la familia')}</h2><div class="pod">${o.map(x=>{const q=puestoEn(r,x);return `<div class="col c${q}" style="--c:${x.c};--k:#f9f1dc"><div class="ret">${q===1?CORONA:''}${FotoEq.img(x.js[0])}<div class="cs">${carasDe(x,6)}</div></div><div class="tn">${esc(x.n)}${porEquipos()?'':Juntos.quienes(x.js[0])}</div><div class="hue"><div class="blk" style="height:${al[q]}%"><b>${q}º</b><span>${Isla.va()?x.s<G.isla.n?'Casilla '+x.s:'¡La cima!':x.s+(x.s===1?' turrón':' turrones')}</span></div></div></div>`}).join('')}</div>${r.length>3?`<p class="resto">${r.slice(3).map(x=>`<span>${puestoEn(r,x)}º ${esc(x.n)} (${Isla.va()?'casilla ':''}${x.s})</span>`).join('')}</p>`:''}${menciones()}${pie('')}</section>`}
 const donde=f==='gira'?'ruleta':f,nueva=pintar.antes!==donde+(f==='sala'?'':G.k);pintar.antes=donde+(f==='sala'?'':G.k);document.body.dataset.fase=f;a.innerHTML=h;if(nueva&&f!=='gira'&&f!=='podio'&&a.firstElementChild)a.firstElementChild.classList.add('nueva');Corto.fase(f,nueva,G);Rondas.auto();fichas();pasarPinta();encaja();pintarRed();if(f==='sala')new QRCode($('qr'),{text:enlace(),width:420,height:420,colorDark:'#221c15',colorLight:'#ffffff'});if(f==='juicio')juicioTele();
}
function menciones(){
 const l=lista(),top=(c,min)=>{const m=Math.max(0,...l.map(p=>p[c]||0));return m<min?null:{m,q:l.filter(p=>p[c]===m).slice(0,2).map(p=>esc(p.n)).join(' y ')}},o=G.desTx?[G.desTx]:[];let x;
 if(porEquipos()&&!Isla.va()&&(x=top('s',1)))o.push(['Mejor firma',x.q,x.m===1?'1 turrón':x.m+' turrones']);
 if(x=top('mx',3))o.push(['Mejor racha',x.q,x.m+' rondas seguidas']);
 if(x=top('sub',2))o.push(['La remontada',x.q,x.m+' puestos arriba']);
 if(x=top('gan',2))o.push(['Más rondas ganadas',x.q,x.m+' rondas']);
 return o.length?`<div class="menc">${o.slice(0,3).map(m=>`<div><span>${m[0]}: ${m[2]}</span><b>${m[1]}</b></div>`).join('')}</div>`:''}
function fila(i,tx,plano,k){const x=votable(i),p=x&&G.juego==='bicho'?{...x,n:nomRep(i)}:x||G.j[i],n=!plano&&G.d.pts&&G.d.pts[i];return p?`<div class="fl ${n?'gana':''} ${String(tx).length>22?'largo':''}" style="--c:${p.c};--i:${k||0}"><b>${esc(p.n)}</b><span>${esc(tx)}</span>${n?`<i>+${n}</i>`:''}${!plano&&porque(i)?`<em>${esc(porque(i))}</em>`:''}</div>`:''}
/* TimeGuesser con mucha gente: solo los extras en cada fila; la regla general va bajo la foto */
const apretado=()=>G.juego==='time'&&Object.keys(G.d.res||{}).length>6;
const porque=i=>{const t=(G.d.por||{})[i]||'';return apretado()?t.split(' · ').filter(x=>x.includes(': +')).join(' · '):t};
/* en los juegos de votos, quién cobra y por qué, agrupado */
function cobros(){
 const p=G.d.pts||{},g=G.juego,R=G.resp,l=lista().filter(x=>p[x.id]),q=(f,t)=>{const x=l.filter(f);return x.length?`<p><b>+${p[x[0].id]}</b> ${t}: ${x.map(y=>esc(y.n)).join(', ')}</p>`:''};
 const h=g==='quien'?q(()=>1,Object.values(G.d.votos).filter((v,_,a)=>v===Math.max(...a)).length>1?'Votan con la mayoría, empatada':'Votan como la mayoría'):q(x=>x.id!==G.d.prota,'Aciertan')+q(x=>x.id===G.d.prota,'Protagonista, la media de los demás');
 return h?`<div class="cobros">${h}</div>`:''}
function juicioTele(){
 const e=$('jui');if(!e)return;const tx=(o,x,i)=>{const t=x.rep||x.no?`<s>${esc(x.tx)}</s>`:esc(x.tx);return o.id===G.d.juez&&!x.rep?`<button data-t="mia" data-i="${i}" aria-pressed="${!!x.no}">${t}</button>`:t};
 e.innerHTML=`<div class="filas ${G.d.op.length>8?'densas':''}">${G.d.op.map(o=>{const p=G.j[o.id],mia=o.id===G.d.juez;return `<div class="fl ${o.si?'si':''} ${mia?'mia':''} ${o.items||o.tx.length>22?'largo':''}" style="--c:${p.c}"><b>${esc(p.n)}</b><span>${o.items?(o.items.map((x,i)=>tx(o,x,i)).join(mia?' ':', ')||'En blanco'):mia?`<button data-t="mia" aria-pressed="${!!o.si}">${esc(o.tx)}</button>`:esc(o.tx)}</span>${o.items?`<i>${validas(o)}</i>`:o.si?'<i>✓</i>':''}</div>`}).join('')}</div>`;encaja()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-t],[data-aj],[data-h]');if(!b||!G||eligiendo)return;A();const {t,aj,h,id}=b.dataset,tecla=b.matches('button:focus-visible'),sel=aj?`[data-aj="${aj}"]`:'',caja=b.closest('dialog')||$('app');
 if(t==='sig'){/* antes de empezar se eligen los juegos; desde el móvil se empieza con los que haya */if(G.fase==='sala'&&!Isla.on())abrirPanel('ajustes');else seguir()}if(t==='mia'&&G.fase==='juicio'){const o=G.d.op.find(o=>o.id===G.d.juez),i=b.dataset.i;if(o)i===undefined?marcar(o.id,undefined,!o.si):marcar(o.id,+i,!o.items[i].no)}if(t==='gente')abrirPanel(t);
 if(aj)ajustar(...aj.split(':'));
 if(h==='fin')$('pand').close();if(h==='arranca'&&G.fase==='sala'){$('pand').close();seguir()}
 if(h==='quitar'){quitar(id);panel()}
 if(h==='volver'){G.fuera[id].veto=false;toast(G.fuera[id].p.n+' puede volver');panel();emitir()}
 if(h==='baraja'){barajar();tick();if(G.fase!=='gira')pintar();panel();emitir()}
 if(h==='equipo'&&G.j[id]){G.j[id].e=((G.j[id].e||0)+1)%G.cfg.eq;tick();if(G.fase!=='gira')pintar();panel();emitir()}
 if(tecla&&sel){const n=caja.querySelector(sel);if(n)n.focus()}
});
