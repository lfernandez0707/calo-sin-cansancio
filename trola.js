/* ================= ¿VERDAD O TROLA?: uno cuenta una anécdota, la familia le interroga y vota =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Trola en unas pocas líneas.
   El secreto lo sortea el móvil de quien cuenta y ahí se queda (localStorage, atado a la clave de la ronda). La tele no
   lo sabe: lo pide cuando ya ha cerrado los votos. Así no viaja a los demás móviles, que reciben G.d entero, ni se guarda.
   Pasos (G.d.paso): piensa, cuenta y pregunta en la fase 'jugar'; voto y abre en la fase 'votar'. */
const Trola=(()=>{
 /* ---- temas y, para las trolas, arranques: cada arranque vale para cualquier tema de su grupo ---- */
 const GRUPOS=[
  {t:['un viaje que salió mal','la vez que te perdiste','una excursión que no olvidas','el sitio más raro donde has dormido','un trayecto larguísimo en coche, tren o autobús','un día de playa o de piscina accidentado','lo que se quedó en casa al hacer la maleta','una aventura en el campo o en la montaña','un sitio al que llegaste por error'],
   a:['Salimos tempranísimo y, a mitad de camino, nos dimos cuenta de que íbamos justo en dirección contraria. Entonces…','Paramos en un pueblo diminuto y resultó que nos estaban esperando con una banda de música. Nos habían confundido con…','Seguimos a un señor que decía conocer un atajo. A la media hora, el señor también se había perdido y…','Todo iba bien hasta que una cabra se comió el mapa. Sin mapa, decidimos…','Llegamos de noche, encendimos la luz y allí dentro había ya otra familia cenando. Nos miraron y…','Cerré los ojos un ratito, o eso creía yo. Al abrirlos, todo el mundo hablaba en portugués y…','Llevábamos una sola mochila para todos, y al abrirla solo había bañadores y un melón. Así que…']},
  {t:['algo que rompiste y no confesaste','un invento casero que acabó mal','el día que intentaste arreglar algo','un desastre en casa que tuviste que esconder','la peor trastada de tu infancia','algo que pintaste, cortaste o pegaste sin permiso','una mudanza o una limpieza con sorpresa','la vez que te quedaste sin poder entrar o salir','una culpa que se llevó otra persona'],
   a:['Solo quería mover el mueble dos dedos. Al empujarlo sonó un «crac» y detrás apareció…','Vi un vídeo de un minuto y parecía facilísimo. Una hora después, el salón entero estaba lleno de espuma y…','Lo pegué todo con pegamento, pero también me pegué la manga del jersey a la mesa. En ese momento sonó el timbre y…','Escondí los trozos dentro de una olla, porque esa olla no se usaba nunca. Aquella noche tocaba sopa y…','Le eché la culpa al gato. El problema es que nosotros no teníamos gato, así que tuve que…','Me puse a hacerlo a oscuras para no despertar a nadie. A la mañana siguiente, la pared era de color verde y…']},
  {t:['algo que te pasó en el colegio','la excusa más rara que has puesto','una función o una actuación con problemas','el día que llegaste tardísimo','un profesor o una profesora que no olvidas','algo que te pasó en el recreo','un examen o un trabajo desastroso','la vez que te pillaron copiando, hablando o durmiéndote','tu primer día en un sitio nuevo'],
   a:['Entré, saludé y me senté. Tardé veinte minutos en darme cuenta de que aquella no era mi clase, porque…','Dije que no traía los deberes porque se los había llevado un loro. Y justo entonces, por la ventana…','Me tocaba decir una sola frase delante de todos. Se levantó el telón y yo llevaba puesto…','Quise lanzar el papel a la papelera desde lejos. Rebotó, salió por la puerta y le dio a…','Se fue la luz en todo el edificio y alguien propuso hacer una carrera por el pasillo. Yo iba ganando hasta que…','Había una silla en la que no se sentaba nadie, y nadie me avisó de por qué. En cuanto me senté…','El director me llamó por el altavoz con nombre y apellidos. Fui temblando y me dijo que…']},
  {t:['algo que te hizo un animal','una mascota tuya o de alguien cercano','un bicho que apareció donde no debía','la vez que un animal te robó algo','un encuentro con un animal salvaje','el animal más listo que has conocido','una visita al zoo, a una granja o a un acuario','un pájaro, un pez o una tortuga con mucha historia','la vez que tuviste que perseguir a un animal'],
   a:['Oí un ruido en la cocina y pensé que era mi hermano. Encendí la luz y era una gallina, que me miró y…','El animal se sentó delante de mí y no me dejaba pasar. Probé a darle una galleta y entonces…','Aquel perro sabía abrir la nevera. Lo descubrimos el día que preparamos una tarta y…','Una gaviota me quitó el bocadillo, pero a los cinco minutos volvió con…','Nos dijeron que la tortuga era muy tranquila. En cuanto nos dimos la vuelta, había llegado ya hasta…','Un burro se enamoró de mi gorro y no hubo manera de que lo soltara. Tuvimos que…']},
  {t:['un plato que te salió fatal','lo más raro que has comido','una comida familiar accidentada','algo que comiste a escondidas','una confusión entre azúcar y sal, o algo peor','un restaurante que no olvidas','la vez que cocinaste para mucha gente','un postre con mala suerte','algo que te sirvieron y no te atreviste a comer'],
   a:['La receta decía «una pizca», y yo entendí «una pinta». Al primer bocado, todos se quedaron callados y…','Metí la masa en el horno y me fui a ver la tele. Al volver, la masa había abierto la puerta ella sola y…','Le di las gracias, dije que estaba buenísimo y me lo guardé en el bolsillo. Lo malo es que era sopa, así que…','El camarero se equivocó de mesa y nos trajo una tarta con velas y el nombre de otra persona. Nosotros soplamos y…','Se nos olvidó encender el fuego. Dos horas después, con doce invitados en la mesa, a alguien se le ocurrió…','Aquel queso olía tanto que lo sacamos al balcón. Al cabo de un rato, llamó a la puerta una vecina con…','Aposté a que me comía veinte croquetas. Iba por la número diecinueve cuando…']},
  {t:['una Navidad con sorpresa','un regalo que no era lo que parecía','una fiesta que se torció','un disfraz que dio problemas','algo que pasó en una boda, un bautizo o una comunión','la Nochebuena que más recuerdas','un cumpleaños accidentado','una Nochevieja con las uvas o los petardos','una fiesta del pueblo o del barrio'],
   a:['Abrimos la caja y dentro había otra caja, y dentro otra más. En la última encontramos una llave y una nota que decía…','Me disfracé de cangrejo porque me dijeron que era una fiesta de disfraces. Cuando se abrió la puerta…','Justo antes de empezar, quien tenía que tocar la pandereta se quedó atrapado en el ascensor. Me miraron a mí y…','Los músicos no llegaban, así que un tío mío sacó una zambomba. Lo que nadie sabía es que…','Alguien ató los globos a la tarta para que quedara más bonita. Salimos al patio, sopló el viento y…','Llegamos, saludamos a todo el mundo, comimos y bailamos. Al ir a despedirnos, descubrimos que era la fiesta de…']},
  {t:['el mayor susto de tu vida','un ruido misterioso','algo que nunca has podido explicar','la vez que creíste ver un fantasma','una noche rarísima','un apagón, una tormenta o una nevada','una broma que te gastaron o que gastaste','algo que te daba miedo de pequeño y ahora da risa','la vez que te quedaste a oscuras'],
   a:['Todas las noches, a las tres en punto, sonaba una campanilla. Nos turnamos para vigilar y la tercera noche vi…','La puerta se abrió sola, muy despacio. Cogí lo primero que encontré, que era un matamoscas, y…','Vi una figura blanca al fondo del pasillo que movía los brazos. Me acerqué temblando y resultó ser…','Se fue la luz justo cuando alguien estaba contando una historia de miedo. Al volver, había una persona más en el sofá y…','Encontramos unas huellas enormes que empezaban en la cocina y terminaban en mitad del salón. Las seguimos y…','Oí que alguien decía mi nombre desde dentro del armario. Era una voz conocida, así que contesté y…','Mi plan era esconderme debajo de la cama y salir gritando. Lo que no sabía es que allí debajo ya había…']},
  {t:['la vez que metiste la pata','una confusión de persona','un ataque de risa en el peor momento','un mensaje o una llamada a quien no era','algo que se te cayó delante de todo el mundo','una caída tonta con mucho público','un malentendido con alguien de otro país','la vez que saludaste a quien no te saludaba','un día con la ropa mal puesta'],
   a:['Me acerqué por detrás, le tapé los ojos y dije: «¿Quién soy?». Se dio la vuelta y era…','Le hablé un cuarto de hora a una persona por teléfono, con todo detalle, y al final me dijo que ella solo vendía…','Vi que toda la fila me saludaba con la mano, así que saludé yo también. Lo que pasaba es que detrás de mí…','Me pidieron que guardara silencio un minuto. A los diez segundos me sonó el móvil con la canción de…','Salí de casa con mucha prisa. En el autobús, una señora me dijo que llevaba una percha colgada y…','Entendí que aquel señor quería una foto conmigo, y me puse a posar. En realidad, lo que me pedía era…']},
  {t:['algo que ganaste sin esperarlo','una competición o un partido con historia','una habilidad rara que tienes o tuviste','la apuesta más tonta que has hecho','una vez que hiciste trampas en un juego','la cosa más valiente que has hecho','un récord que solo conoces tú','el día que aprendiste a nadar, a montar en bici o a patinar','un baile, una canción o un concurso'],
   a:['Me apunté sin saber de qué era el concurso, solo porque daban un bocadillo. Dijeron mi nombre y…','Faltaba un jugador y me señalaron a mí. Yo no había jugado nunca, pero en el último minuto…','Descubrí que podía hacerlo un día de lluvia, de puro aburrimiento. Se corrió la voz y vinieron a verme de…','Quedé en segundo lugar, pero al ganador lo descalificaron porque llevaba escondido un…','Cerré los ojos, tiré con todas mis fuerzas y la pelota desapareció. La encontramos tres días después dentro de…','Me dieron una medalla que pesaba muchísimo. Al llegar a casa, le quitamos el papel dorado y era…']},
  {t:['la vez que conociste a alguien famoso','una casualidad increíble','algo que perdiste y apareció en un sitio raro','algo que encontraste en la calle','lo más inútil que has comprado','un favor que se complicó','una espera larguísima','un vecino o una vecina con mucha historia','la vez que saliste en la tele, en la radio o en el periódico'],
   a:['Había una mochila abandonada en un banco, y dentro se movía algo. Miré a los lados, la abrí y…','Me senté a su lado sin reconocerle. Me pidió la hora, le dije que no tenía reloj y entonces se quitó el suyo y…','Lo busqué durante dos años. Apareció el día menos pensado, dentro de una barra de pan que…','Mi vecina me pidió que le regara las plantas una semana. No me explicó que una de ellas…','Me pararon por la calle para una entrevista. Solo tenía que decir mi nombre, pero dije el de…','Lo compré porque el vendedor me aseguró que solo quedaba uno en el mundo. Al doblar la esquina…']}
 ];
 const TEMAS=GRUPOS.flatMap((g,c)=>g.t.map(t=>({t,c}))),DICE={verdad:'Verdad',trola:'Trola'};
 const una=l=>l[Math.floor(Math.random()*l.length)],y=l=>l.join(', ').replace(/, ([^,]*)$/,' y $1');

 /* ================= TELE ================= */
 const SEG={piensa:40,cuenta:60,pregunta:30,voto:30};
 const juega=()=>!!G&&G.juego==='trola'&&(G.fase==='jugar'||G.fase==='votar');
 const nom=()=>nomRep(G.d.prota);
 /* cada uno cuenta una vez si sois pocos; con mucha gente, dos o tres rondas. Por equipos, una persona de cada equipo.
    El número queda fijo al empezar la primera ronda, aunque luego entre o salga gente */
 function rondasT(){
  if(!G.ronda||!G.rt){const b=DURACION[G.cfg.dur].r,eq=porEquipos(),n=eq?equipos().length:presentes();
   G.rt=eq?Math.max(2,n):n>7?Math.min(b,b>3?3:2):n>4?Math.min(b,3):b<3?2:n<3?(b>3?4:2):n}
  return G.rt}
 /* turrones: 4 por acertar, como en los otros juegos de votos; quien cuenta, hasta 4 según a cuántos engaña */
 function puntos(R,era,prota){
  const p={},ids=Object.keys(R).filter(i=>i!==prota),mal=ids.filter(i=>R[i]!==era).length;ids.forEach(i=>{if(R[i]===era)p[i]=4});
  if(mal)p[prota]=Math.max(1,Math.round(4*mal/ids.length));return p}
 /* quien ya ha pasado en esta ronda va en G.trp (con un móvil por equipo, cada persona del equipo) */
 const libre=p=>{const f=G.trp||[];return unMovil()?(p.m||[]).some(m=>!f.includes(m.i)):!f.includes(p.id)};
 function rondaT(){
  const r=G.hechos.length+'-'+G.ronda;if(G.ronda===1&&G.trr!==r)G.trq={};
  if(G.trr!==r){G.trr=r;G.trp=[];toca(1);return}
  if(G.tre!==undefined&&G.trq[G.tre])G.trq[G.tre]--;/* han quitado a quien contaba: sigue la misma ronda */
  toca()}
 function toca(nueva){
  const antes=G.d.prota,js=(dentro().length?dentro():lista()).filter(p=>libre(p)&&Isla.cuentan(p));G.k=azar(4);G.resp={};G.d={};G.hasta=0;G.turno=null;
  if(!js.length){G.d={paso:'fin',votos:{},sol:'Nadie quiere contar nada'};repartir({});return}
  let l=js;G.rep.cuenta=G.rep.cuenta||{};
  if(unMovil()&&js.some(p=>p.id===antes))l=js.filter(p=>p.id===antes);/* pasa una persona: cuenta otra de su equipo */
  if(porEquipos()){const c=p=>G.trq[p.e]||0,m=Math.min(...js.map(c));mio=nueva?[]:js.filter(p=>p.e===G.tre);l=mio.length?mio:js.filter(p=>c(p)===m)}/* si pasa o se va, sigue su equipo */
  const id=turnoDe('cuenta',l);G.tre=G.j[id].e;if(porEquipos())G.trq[G.tre]=(G.trq[G.tre]||0)+1;
  if(unMovil()){music('ambiente');elegir([id],{prota:id});return}
  G.d={prota:id};plantea()}
 function plantea(){
  const {prota,rep}=G.d;G.d={prota,us:(G.trt||[]).slice(-40),tema:'',visto:0};if(rep)G.d.rep=rep;
  paso('piensa');if(G.final&&!(G.trp||[]).length){sello('¡Turrones dobles!');fanfare()}}
 function paso(p){
  G.d.paso=p;G.tot=p==='abre'?25:Math.round(SEG[p]*RITMO[G.cfg.ritmo].x);G.hasta=Date.now()+G.tot*1000;if(p==='voto')G.resp={};if(p==='abre')G.tra=Date.now();
  music(p==='voto'?'tension':'ambiente');fase(p==='voto'||p==='abre'?'votar':'jugar')}
 /* cuenta otra persona: porque pasa (gasta su turno) o porque su móvil no está (lo conserva) */
 function otro(ido){
  const p=G.j[G.d.prota],m=p&&repre(p.id);if(!p)return;const n=nom();
  G.trp=[...(G.trp||[]),...(unMovil()?m&&!ido?[m.i]:(p.m||[]).map(x=>x.i):[p.id])];
  if(m&&!ido)p.ya=[...new Set([...(p.ya||[]),m.i])];if(porEquipos())G.trq[p.e]=Math.max(0,(G.trq[p.e]||0)-1);
  if(ido||unMovil()&&libre(p))devolver();toast(ido?n+' no contesta: le toca a otra persona':n+' pasa: le toca a otra persona');toca()}
 /* se acaba el tiempo de un paso, o alguien lo da por terminado */
 function cierra(){
  const p=G.d.paso;
  if(p==='piensa'){if(G.d.visto)paso('cuenta');else otro(1)}
  else if(p==='cuenta')paso('pregunta');else if(p==='pregunta')paso('voto');else if(p==='voto')paso('abre');
  else if(!G.d.mano){G.d.mano=1;G.hasta=Date.now()+25000;pintar();emitir()}/* con prisa por pasar: antes de perder la ronda, que lo marquen a mano */
  else destapa('')}
 function destapa(v){
  const d=G.d;if(!juega()||d.paso!=='abre')return;const R={};Object.keys(G.resp).forEach(i=>{if(G.j[i]&&i!==d.prota)R[i]=G.resp[i]});G.resp=R;G.hasta=0;const l=Object.values(R);
  if(!DICE[v]){d.votos={};d.sol='Se queda sin resolver';repartir({});return}
  d.era=v;d.sol=v==='verdad'?'¡Era verdad!':'¡Era trola!';d.votos=l.length?{verdad:l.filter(x=>x==='verdad').length,trola:l.filter(x=>x==='trola').length}:{};
  repartir(puntos(R,v,d.prota))}
 /* lo que manda el móvil de quien cuenta. Cada mensaje se repite hasta que hace efecto, así que repetirlo no estropea nada */
 function oye(p,m){
  const d=G.d;if(!juega()||p.id!==d.prota)return;
  if(m.a==='visto'&&d.paso==='piensa'&&!d.visto){d.visto=1;emitir()}
  else if(m.a==='tema'&&(d.paso==='piensa'||d.paso==='cuenta')&&Number.isInteger(m.v)&&TEMAS[m.v]&&d.tema!==TEMAS[m.v].t){d.tema=TEMAS[m.v].t;G.trt=[...(G.trt||[]).filter(x=>x!==m.v),m.v].slice(-60);pintar();emitir()}
  else if(m.a==='pasa'&&d.paso==='piensa')otro();
  else if(m.a==='sigue'&&m.p===d.paso&&G.fase==='jugar'&&(d.visto||d.paso!=='piensa'))cerrar();
  else if(m.a==='fin'&&d.paso==='abre'&&DICE[m.v])destapa(m.v)}
 const voto=(p,v)=>G.d.paso==='voto'&&p.id!==G.d.prota&&typeof v==='string'&&Object.keys(DICE).includes(v)?v:null;
 /* los ratos en que nadie tiene que contestar: no se cierra solo aunque estén todas las respuestas */
 const quieta=()=>juega()&&G.d.paso!=='voto';
 /* el botón de seguir, en la tele o en el mando. null: lo decide tele.js como siempre */
 const seguirT=()=>!juega()?null:{piensa:'',cuenta:'Pasar a las preguntas',pregunta:'Pasar a votar',voto:'Cerrar la votación',abre:G.d.mano?'Dejarlo sin resolver':''}[G.d.paso]||'';
 /* lo que hará «Pasar» de pasar.js, que llama a cerrar() sin esperar a nadie */
 const pasar=()=>!juega()?'':seguirT()||(G.d.paso==='piensa'?G.d.visto?'Que empiece a contar':'Que cuente otra persona':'Marcarlo a mano');
 function pronto(){const p=G.d.paso;if(p==='cuenta'||p==='pregunta'||p==='abre'&&G.d.mano)cerrar();return p!=='voto'}
 /* si el móvil de quien cuenta desaparece mientras piensa, le toca a otro. Después ya da igual: la historia se cuenta
    en voz alta. Y si al destapar no contesta (se ha dormido o apagado), se marca a mano en la tele */
 setInterval(()=>{
  if(!juega()&&!(G&&G.juego==='trola'&&G.fase==='elegir')||eligiendo||!red)return;const d=G.d,p=G.j[d.prota];
  if((G.fase==='elegir'||d.paso==='piensa')&&p&&!vivo(p)&&dentro().length)otro(1);
  else if(d.paso==='abre'&&!d.mano&&Date.now()-G.tra>4500){d.mano=1;pintar();emitir()}},1000);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(!b||!juega()||eligiendo)return;A();const t=b.dataset.tr;if(t==='otro'&&G.d.paso==='piensa')otro();if(DICE[t]&&G.d.mano)destapa(t)});
 /* pantallas de la tele: las mismas sea verdad o trola */
 const PIDE=['¿Quién más estaba?','¿Y qué hiciste después?','¿Cuándo fue?','¿Qué cara pusieron?','¿Quién puede confirmarlo?'];
 function tele(){
  const d=G.d,p=G.j[d.prota]||lista()[0],n=esc(nom()),f=d.paso,tema=d.tema?`<p class="trt">${esc(d.tema)}</p>`:'',cara=t=>`<div class="prota">${caraDe(p)}<span>${t}<b>${n}</b>${Juntos.quienes(p)}</span></div>`;
  const c=f==='piensa'?cara('Va a contar una anécdota')+tema+`<p class="note">Su móvil le dice en secreto si tiene que ser verdad o trola. ¡No miréis!</p>`
   :f==='cuenta'?cara('Cuenta una anécdota')+(tema||'<p class="trt">con el tema que quiera</p>')+'<p class="note">Escuchad bien. Después podréis preguntar.</p>'
   :f==='pregunta'?cara('Interrogad a')+`<p class="trt">¡Preguntad!</p><p class="q2">${PIDE.slice(0,3).map(esc).join(' ')}</p>`
   :f==='voto'?`<div class="trd"><b class="ve">Verdad</b><i>o</i><b class="tr">Trola</b></div><p class="q2">¿Os creéis a ${n}?</p><p class="note">Votad en secreto desde el móvil</p>`
   :`<p class="trt">Votos cerrados</p><p class="q2">${d.mano?`El móvil de ${n} no contesta. ${n}, dilo en voz alta: ¿qué era?`:`${n}, ¿era verdad o trola?`}</p>${d.mano?'<p class="row trm"><button class="btn big teal" data-tr="verdad">Era verdad</button><button class="btn big red" data-tr="trola">Era trola</button></p>':'<p class="note">Lo dice su móvil…</p>'}`;
  const s=seguirT(),b=f==='piensa'?'<button class="btn sm ghost trb" data-tr="otro">Que cuente otra persona</button>':s&&f!=='voto'?`<button class="btn sm ghost trb" data-t="sig">${esc(s)}</button>`:'';
  return `<section class="hoja juego">${cab(juego('trola').name)}<div class="centro"><div class="card trk">${c}</div></div>${G.hasta&&f!=='abre'?reloj():'<span></span>'}${b}</section>`}
 function fin(tap){
  const d=G.d,R=G.resp,pts=d.pts||{},p=G.j[d.prota],n=esc(nom());
  if(!p||!d.era)return `<div class="card trk"><div class="ans m">${esc(d.sol||'')}</div>${p?`<p class="q2">Solo ${n} sabe la verdad.</p>`:''}</div>`;
  const l=v=>lista().filter(x=>R[x.id]===v),col=v=>{const g=l(v);return `<div class="trc ${v} ${tap?'':d.era===v?'si':'no'}"><h3>${DICE[v]} <b>${g.length}</b></h3><div>${g.map((x,i)=>`<span style="--c:${x.c};--i:${i}">${caraSVG(x.f,x.c)}<b>${esc(x.n)}</b></span>`).join('')||'<em>Nadie</em>'}</div></div>`};
  const total=Object.keys(R).length,mal=total-l(d.era).length,ok=l(d.era)[0],q=(x,t)=>x?`<p><b>+${x}</b> ${t}</p>`:'';
  return `<div class="card trk"><div class="q2">${n}${d.tema?`: «${esc(d.tema)}»`:''}</div><div class="ans m" ${tap?'id="intriga"':''}>${tap?intriga():esc(d.sol)}</div><div class="trv">${col('verdad')}${col('trola')}</div>${tap?'':`<div class="cobros">${q(ok&&pts[ok.id],unMovil()?'para cada equipo que acierta':'para cada persona que acierta')}${q(pts[d.prota],`para ${n}, que engaña a ${mal} de ${total}`)}${total?'':'<p>Nadie ha votado.</p>'}</div>`}</div>`}
 /* partidas y ajustes guardados de cuando estaba «¿Cuánto me conoces?» (id amigo) */
 function migra(g){
  const c=g.cfg;if(c&&Array.isArray(c.juegos)&&c.juegos.includes('amigo'))c.juegos=[...new Set(c.juegos.map(j=>j==='amigo'?'trola':j))];
  if(g.juego==='amigo'){
   if(!['sala','ruleta','gira','tabla','podio'].includes(g.fase)){g.hechos=(g.hechos||[]).filter(j=>j!=='amigo');g.fase='ruleta';g.final=false}
   Object.assign(g,{juego:'',ronda:0,d:{},resp:{},hasta:0,turno:null,k:azar(4)})}
  return g}

 /* ================= MÓVIL ================= */
 let T=null,envio=0;
 const cuento=()=>!!(M&&E&&M.dentro&&E.juego==='trola'&&(E.fase==='jugar'||E.fase==='votar')&&E.d.prota===M.id);
 const guardaT=()=>memo('trola',JSON.stringify(T));
 const sortea=()=>crypto.getRandomValues(new Uint8Array(1))[0]&1?'verdad':'trola';
 const vistosT=()=>{try{const v=JSON.parse(memo('trola-vistos'));return Array.isArray(v)?v:[]}catch(e){return[]}};
 /* tres temas de grupos distintos, sin los que ya han salido */
 function propone(){
  const no=new Set([...(E.d.us||[]),...vistosT()]),cs=GRUPOS.map((_,c)=>c),o=[];
  while(o.length<3){const c=cs.splice(Math.floor(Math.random()*cs.length),1)[0],l=TEMAS.map((x,i)=>i).filter(i=>TEMAS[i].c===c),n=l.filter(i=>!no.has(i));o.push(una(n.length?n:l))}
  memo('trola-vistos',JSON.stringify([...vistosT(),...o].slice(-45)));return o}
 /* el papel de esta ronda: se sortea una vez y sobrevive a una recarga. Quien llega a media historia desde otro
    navegador no tiene papel: no se le inventa, se le pregunta al destapar */
 function papel(){
  if(T&&T.k===E.k)return T;let g=null;try{g=JSON.parse(memo('trola'))}catch(e){}
  T=g&&g.k===E.k?g:{k:E.k,v:E.d.paso==='piensa'?sortea():'',ops:propone(),sel:-1,arr:'',visto:0,mira:0,sigue:'',pasa:0};guardaT();return T}
 function avisa(ya){
  if(!cuento()||!redM||!redM.vivo()||!ya&&Date.now()-envio<800)return;envio=Date.now();const t=papel(),d=E.d,di=o=>redM.decir({t:'trola',id:M.id,k:E.k,p:d.paso,...o});
  if(t.pasa&&d.paso==='piensa'){di({a:'pasa'});return}
  if(t.visto&&!d.visto&&d.paso==='piensa')di({a:'visto'});
  if(t.sel>=0&&TEMAS[t.sel].t!==d.tema&&(d.paso==='piensa'||d.paso==='cuenta'))di({a:'tema',v:t.sel});
  if(t.sigue===d.paso&&E.fase==='jugar')di({a:'sigue'});
  if(d.paso==='abre'&&t.v)di({a:'fin',v:t.v})}
 setInterval(avisa,900);
 const cambia=o=>{if(!cuento())return;Object.assign(papel(),o);guardaT();avisa(1);pintarM()};
 const arranque=(c,no)=>una(GRUPOS[c].a.filter(a=>a!==no));
 ACM.trve=()=>{A();vibra(20);cambia({visto:1})};
 ACM.trte=b=>{const i=+b.dataset.i,t=papel();if(!t.ops.includes(i))return;vibra(15);cambia({sel:i,arr:t.v==='trola'?arranque(TEMAS[i].c):''})};
 ACM.trca=()=>cambia({sel:-1,arr:''});
 ACM.trot=()=>cambia({ops:propone(),sel:-1,arr:''});
 ACM.trar=()=>{const t=papel();if(t.sel>=0)cambia({arr:arranque(TEMAS[t.sel].c,t.arr)})};
 ACM.trpa=()=>cambia({pasa:1});
 ACM.trsi=()=>{vibra(30);cambia({sigue:E.d.paso,mira:0})};
 ACM.trmi=()=>cambia({mira:papel().mira?0:1});
 ACM.trfi=b=>{if(DICE[b.dataset.v]&&E.d.paso==='abre')cambia({v:b.dataset.v})};
 const cartel=t=>t.v?`<div class="secreto trs ${t.v}"><span>Tiene que ser</span><b>${t.v==='verdad'?'VERDAD':'TROLA'}</b></div>`:'';
 const idea=t=>t.v==='trola'?t.arr?`<div class="tra"><span>Puedes empezar así</span><p>${esc(t.arr)}</p><button class="btn ghost" data-m="trar">Otro arranque</button></div>`:'<p>Invéntatelo todo. Elige un tema y te damos un arranque.</p>'
  :t.v?'<p>Cuenta algo que te haya pasado de verdad. Cuanto más raro parezca, mejor.</p>':'';
 const elige=t=>`<div class="trl">${t.ops.filter(i=>t.sel<0||t.sel===i).map(i=>`<button data-m="trte" data-i="${i}" aria-pressed="${t.sel===i}">${esc(TEMAS[i].t)}</button>`).join('')}</div>`;
 function cuentaM(p){
  const t=papel(),d=E.d,m=mvRepDe(p),s=d.paso,k='tr'+s+E.k+JSON.stringify([t.visto,t.ops,t.sel,t.arr,t.mira,t.sigue===s,t.pasa,t.v,d.visto,d.tema]);if(s==='abre'&&t.v)avisa();
  if(s==='piensa'){
   if(t.pasa)return[espera0('Pasas esta vez','Le toca a otra persona.'),k];
   if(!t.visto)return[`<div class="soy trs0" style="--c:${p.c}" data-foco tabindex="-1">${caraSVG((m||p).f,p.c)}<span>${m?'Pásale el móvil a':'Te toca contar una anécdota'}</span><b>${esc((m||p).n)}</b></div><p>Que nadie más mire la pantalla.</p><button class="btn big red" data-m="trve">Ver mi papel</button><button class="btn ghost" data-m="trpa">Paso, que cuente otra persona</button>`,k];
   return[`<div class="pm"><h2>${t.sel<0?'Elige un tema':'Piénsalo un poco'}</h2>${tiempo()}</div>${cartel(t)}${elige(t)}${idea(t)}<div class="manda"><button class="btn big red" data-m="trsi" ${t.sel<0||t.sigue===s?'disabled':''}>¡Empezar a contar!</button></div><div class="trx">${t.sel<0?'<button class="btn ghost" data-m="trot">Otros temas</button>':'<button class="btn ghost" data-m="trca">Cambiar tema</button>'}<button class="btn ghost" data-m="trpa">Paso</button></div>`,k]}
  if(s==='cuenta'||s==='pregunta'){
   const sin=s==='cuenta'&&t.sel<0&&!d.tema,h=s==='cuenta'?sin?'Elige un tema y cuenta':'Cuéntalo en voz alta':'Te están interrogando';
   return[`<div class="pm"><h2>${h}</h2>${tiempo()}</div>${sin?elige(t):`<p class="qm">${esc(t.sel>=0?TEMAS[t.sel].t:d.tema||'')}</p>`}${t.mira?cartel(t)+idea(t):`<p>${s==='cuenta'?'Con muchos detalles, cuela todo mejor.':'Contesta sin reírte y no te contradigas.'}</p>`}<button class="btn big red" data-m="trsi" ${t.sigue===s?'disabled':''}>${s==='cuenta'?'Ya está: que pregunten':'Que voten ya'}</button>${t.v?`<button class="btn ghost" data-m="trmi">${t.mira?'Tapar mi papel':'Ver mi papel'}</button>`:''}`,k]}
  if(s==='abre'&&!t.v)return[`<h2>¿Qué era lo que has contado?</h2><div class="trz"><button class="ve" data-m="trfi" data-v="verdad">Verdad</button><button class="tr" data-m="trfi" data-v="trola">Trola</button></div>`,k];
  return[espera0(s==='abre'?'Votos cerrados':'Están votando',s==='abre'?'Mira la tele.':'Pon cara de no haber roto un plato.'),k]}
 const espera0=(t,x)=>espera(t,x,4);
 /* devuelve lo que se pinta y la clave que evita repintarlo */
 function movil(p){
  if(cuento())return cuentaM(p);
  const d=E.d,s=d.paso,x=E.js.find(q=>q.id===d.prota),n=(mvRepDe(x)||x||{n:''}).n,k='tr'+s+E.k+d.tema;
  if(s==='piensa')return[espera0(esc(n)+' prepara su historia','Puede ser verdad o puede ser trola. Ve pensando qué le vas a preguntar.'),k];
  if(s==='cuenta')return[espera0('Escucha a '+esc(n),d.tema?esc(d.tema.replace(/^./,c=>c.toUpperCase()))+'.':'Fíjate en los detalles.'),k];
  if(s==='pregunta')return[`<div class="pm"><h2>Interroga a ${esc(n)}</h2>${tiempo()}</div><p>Pregunta en voz alta. Por ejemplo:</p><ul class="trq">${PIDE.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`,k];
  if(s==='abre')return[espera0('Votos cerrados','Mira la tele.'),k];
  const ya=!pend;
  if((env||p.ok)&&!edita)return[`<div class="espera enviada"><h2>${ya?'Voto guardado':'Enviando tu voto…'}</h2>${env?`<p class="tuya"><span>${E.uno?'Habéis votado':'Has votado'}</span><b>${DICE[env.v]||''}</b></p>`:''}<p class="${ya?'llego':'yendo'}">${ya?'✓ La tele ya lo tiene.':'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">Cambiar el voto</button></div>`,'enviada'+ya+E.k+(env?env.v:'')];
  return[pregunta('¿Te crees a '+n+'?')+`${d.tema?`<p class="qm">${esc(d.tema)}</p>`:''}<div class="trz">${['verdad','trola'].map(v=>`<button class="${v.slice(0,2)}" data-m="vota" data-id="${v}" aria-pressed="${!!env&&env.v===v}">${DICE[v]}</button>`).join('')}</div>${edita?mvDejar():''}`,'form'+edita+E.k+'voto']}
 /* al revelar: cómo le ha ido a cada uno */
 function pie(){
  const d=E.d,v=d.votos||{};if(!d.era||!v.verdad&&!v.trola)return '';const t=v.verdad+v.trola,mal=t-v[d.era];
  return d.prota===M.id?`<p>${E.uno?'Habéis':'Has'} engañado a ${mal} de ${t}.</p>`:''}

 JUEGOS.push({id:'trola',min:2,seg:150,name:'¿Verdad o trola?',wl:['¿Verdad','o trola?'],color:'#e09a1c',
  pasos:['Alguien cuenta una anécdota. Su móvil le dice en secreto si tiene que ser verdad o inventada.','La familia le interroga y vota en el móvil: ¿verdad o trola?','Acertar da 4 turrones.','Quien cuenta gana hasta 4: los 4 si engaña a todos, 2 si engaña a la mitad. Si no quiere contar, puede pasar.'],
  eq:['Le toca a un equipo, que elige quién cuenta una anécdota. El móvil le dice en secreto si tiene que ser verdad o inventada.','Los demás equipos le interrogan y votan: ¿verdad o trola?','Acertar da 4 turrones.','El equipo que cuenta gana hasta 4: los 4 si engaña a todos, 2 si engaña a la mitad. Se puede pasar.']});
 CON_SUSPENSE.push('trola');
 /* cara de inocente, aureola de alambre y nariz delatora */
 DIB.trola=()=>dibu(`<path d="M44 40q-6-22 34-24t42 16-34 18-42-10Z" fill="#f0b428"/><path d="M58 38q0-9 22-10t26 6-20 9-28-5Z" fill="#fff6dc" stroke-width="3"/><path d="M112 40q14 12 6 26" stroke-width="3"/><path d="M34 176q6-28 48-28t50 28Z" fill="#c8281c"/><path d="m68 152 14 14 16-14-16-6Z" fill="#fff6dc"/><circle cx="82" cy="104" r="50" fill="#f2b896"/><path d="M34 98q0-42 48-44 34 0 46 28-20-6-30-14-28 18-56 10-6 8-8 20Z" fill="#221c15"/><circle cx="34" cy="108" r="9" fill="#f2b896"/><ellipse cx="74" cy="98" rx="9" ry="13" fill="#fff"/><ellipse cx="104" cy="96" rx="9" ry="13" fill="#fff"/><g fill="#221c15" stroke="none"><circle cx="75" cy="91" r="6"/><circle cx="105" cy="89" r="6"/></g><path d="M62 80q8-7 18-3M98 76q8-4 15 2"/><path d="M94 106q50-14 92-12 10 8 0 14-44 4-90 12-8-6-2-14Z" fill="#f0a07c"/><path d="M128 100v14M150 97v13" stroke-width="2.500"/><path d="M62 128q16 14 40 4"/><path d="M160 95q-2-20 12-24 12 2 10 12l8 3-9 4q-4 8-14 6Z" fill="#2b6fb8"/><circle cx="175" cy="80" r="2.500" fill="#221c15" stroke="none"/><circle cx="58" cy="120" r="7" fill="#e8806a" stroke="none"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>juega()&&G.d.paso==='voto'?juegan().map(p=>p.id):[],valida:1,
  recalcula:(R,s)=>{const d=G.d;if(!d.era)return{};s.forEach(i=>{if(i!==d.prota)R[i]=d.era});const l=Object.values(R);d.votos=l.length?{verdad:l.filter(x=>x==='verdad').length,trola:l.filter(x=>x==='trola').length}:{};return puntos(R,d.era,d.prota)},
  turno:()=>juega()||G.fase==='elegir'?[{k:'prota',t:'Cuenta',va:G.d.prota,l:lista().filter(p=>Isla.cuentan(p)).map(p=>[p.id,p.n])}]:[],
  pon:(k,i)=>{const p=G.j[i],R=G.rep.cuenta=G.rep.cuenta||{};if(!p)return false;devolver();R[i]=(R[i]||0)+1;G.turno={rol:'cuenta',id:i,ant:G.ult.cuenta};G.ult.cuenta=i;
   if(porEquipos()){const Q=G.trq=G.trq||{};if(Q[G.tre])Q[G.tre]--;Q[p.e]=(Q[p.e]||0)+1}G.tre=p.e;G.k=azar(4);G.resp={};G.hasta=0;if(unMovil()){music('ambiente');elegir([i],{prota:i});return}G.d={prota:i};plantea()},
  mas:()=>{const d=G.d;if(juega()&&d.paso==='abre')return[{t:'Volver a votar',f:()=>paso('voto')},{t:'Era verdad',f:()=>destapa('verdad')},{t:'Era trola',f:()=>destapa('trola')}];
   if(G.fase==='reveal'&&d.era){const x=d.era==='verdad'?'trola':'verdad';return[{t:'No: era '+x,f:()=>{Mando.descobra();G.fase='votar';d.paso='abre';destapa(x)}}]}return[]}};
 return{GRUPOS,TEMAS,SEG,rondas:rondasT,puntos,ronda:rondaT,plantea,cierra,oye,voto,espera:quieta,seguir:seguirT,pasar,pronto,tele,fin,migra,movil,pie}
})();
