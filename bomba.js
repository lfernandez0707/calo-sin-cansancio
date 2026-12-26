/* ================= LA BOMBA: una categoría y un móvil que pasa de mano en mano hasta que explota =================
   La parte de la partida; lo común con Cara a cara (categorías, dibujo y tictac) está en mecha.js.
   Un solo móvil hace de bomba (G.d.lleva). La mecha la lleva ese móvil, y nadie más sabe cuánto dura: si se queda sin red,
   sigue y explota igual, y en la tele se toca «Ya ha explotado» y la cara de quien la tenía.
   No hay fases nuevas: todo pasa en «jugar», y manda G.d.paso: lista (sin encender) → arde → boom (falta decir quién) → se cobra.
   G.d.v es el número de intento: al repetir sube, y el móvil deja la bomba que tuviera. */
const Bomba=(()=>{
 const VIVE=3,CLAVE='calo-bombas';
 const va=()=>!!G&&G.juego==='bomba'&&!G.desem,jugando=()=>va()&&G.fase==='jugar';

 /* ================= TELE ================= */
 function saca(){/* sin repetir en esta tele hasta gastarlas */
  let u=[];try{u=JSON.parse(localStorage.getItem(CLAVE))||[]}catch(e){}if(!Array.isArray(u))u=[];
  let l=Mecha.CATS.filter(c=>!u.includes(c));if(!l.length){u=u.slice(-20);l=Mecha.CATS.filter(c=>!u.includes(c))}
  const c=l[Math.floor(Math.random()*l.length)];try{localStorage.setItem(CLAVE,JSON.stringify([...u,c]))}catch(e){}return c}
 function lleva(no){G.rep.bomba=G.rep.bomba||{};const l=dentro().length?dentro():lista(),x=l.filter(p=>p.id!==no);return turnoDe('bomba',x.length?x:l)}
 const gente=()=>unMovil()?lista().flatMap(p=>(p.m||[]).map(m=>({...m,id:m.i,c:p.c}))):lista();
 const quien=i=>(unMovil()?persona(i):G.j[i])||null;
 function plantea(){G.it=null;G.hasta=0;G.tot=0;G.d={q:saca(),lleva:lleva(),paso:'lista',v:1};music('ambiente');fase('jugar');if(G.final){sello('¡Turrones dobles!');fanfare()}}
 const pon=o=>{Object.assign(G.d,o);pintar();emitir()};
 function repite(otra){pon({paso:'lista',v:G.d.v+1,...(otra?{q:saca()}:{})});music('ambiente');tick()}
 function cambiaMovil(){devolver();pon({lleva:lleva(G.d.lleva),paso:'lista',v:G.d.v+1});music('ambiente');ding()}
 function explota(){if(G.d.paso==='boom')return;music(null);Mecha.bum();pon({paso:'boom'});sello('¡BUM!')}
 /* se quedan sin turrones quien la tenía y, si hay equipos, todo su equipo */
 function cobra(i){
  const x=quien(i);if(!jugando()||!x)return;const eq=porEquipos(),mal=unMovil()?(lista().find(p=>(p.m||[]).some(m=>m.i===i))||{}).id:i,pts={};
  lista().forEach(p=>{if(p.id!==mal&&!(eq&&p.e===G.j[mal].e))pts[p.id]=VIVE});
  Object.assign(G.d,{cae:i,sol:'¡Le ha explotado a '+x.n+'!',eq:eq?EQUIPOS[G.j[mal].e].n:unMovil()?G.j[mal].n:''});music('ambiente');repartir(pts)}
 function nadie(){G.d.sol='Esta vez no pierde nadie';music('ambiente');repartir({})}
 /* el botón del mando y «pasar» */
 const seguir=()=>jugando()?{lista:'Que la lleve otro móvil',arde:'Ya ha explotado',boom:''}[G.d.paso]:null;
 const pasa=()=>G.d.paso==='boom'?'Que no pierda nadie':seguir();
 function avanza(ya){const p=G.d.paso;if(p==='lista')cambiaMovil();else if(p==='arde')explota();else if(ya)nadie();else toast('Tocad la cara de quien la tenía')}
 function oye(p,m){
  if(!jugando()||p.id!==G.d.lleva||m.k!==G.k||m.v!==G.d.v)return;const s=G.d.paso;
  if(m.a==='arde'&&s==='lista'){music(null);pon({paso:'arde'});hit(0,.5,.4,3500)}
  else if(m.a==='boom'&&s!=='boom')explota();
  else if(m.a==='quien'){if(s!=='boom')explota();cobra(m.q)}
  else if(m.a==='cat')repite(true);else if(m.a==='repite')repite()}
 function quita(id){if(!va()||G.fase!=='jugar')return false;if(faltan()){irTabla();return true}if(id!==G.d.lleva){return false}
  if(G.d.paso==='boom'){pintar();emitir()}else{G.turno=null;toast('Se ha ido el móvil que hacía de bomba');pon({lleva:lleva(),paso:'lista',v:G.d.v+1});music('ambiente')}return true}
 /* si el móvil de la bomba deja de contestar, la tele lo dice */
 let habia=true;function late(){if(!jugando())return;const v=vivo(G.j[G.d.lleva]||{visto:0});if(v!==habia){habia=v;pintar()}}
 const boton=(k,t,c)=>`<button class="btn ${c||'sm ghost'}" data-b="${k}">${t}</button>`;
 function tele(){
  const d=G.d,p=G.j[d.lleva]||{n:'Se ha ido',f:0,c:'#574a37'},n=esc(p.n),mudo=!vivo(G.j[d.lleva]||{visto:0}),l=gente(),s=d.paso;
  if(s==='boom')return `<section class="hoja juego">${cab('La bomba')}<div class="centro"><div class="card"><p class="q2">¿Quién la tenía en la mano?</p><div class="bbg ${l.length>10?'m16':l.length>5?'m10':''}">${l.map(x=>`<button data-b="quien" data-id="${esc(x.id)}">${caraSVG(x.f,x.c)}<b>${esc(x.n)}</b></button>`).join('')}</div></div></div><div class="pie"><span class="note">Tocad su cara aquí o en el móvil de la bomba.</span>${boton('repite','Repetir')}</div></section>`;
  return `<section class="hoja juego">${cab('La bomba')}<div class="centro"><div class="card bbc"><div>${Mecha.svg(s==='arde'?'arde':'')}</div><div><p class="q2">Di…</p><div class="ans m">${esc(d.q.replace(/^./,c=>c.toLowerCase()))}</div><p class="q2">${s==='arde'?mudo?`El móvil de ${n} se ha quedado sin red, pero la bomba sigue. Cuando explote, tocad «Ya ha explotado».`:'Una cada uno, sin repetir. ¡Y pasadla en la mano!':`Hace de bomba el móvil de <b>${n}</b>. ${mudo?'No contesta: elegid otro.':'Poneos en corro y encended la mecha.'}`}</p></div></div></div>
  <div class="pie bbp">${s==='arde'?boton('repite','Parar y repetir')+boton('ya','Ya ha explotado',mudo?'big red':''):boton('cat','Otra categoría')+boton('movil','Que la lleve otro móvil',mudo?'big red':'')}<span class="note">Se pasa de mano en mano. <b>Nunca se lanza.</b></span></div></section>`}
 function fin(){
  const d=G.d,x=d.cae&&quien(d.cae),l=lista().filter(p=>(d.pts||{})[p.id]);
  return `<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.sol||'')}</div>${x?`<div class="bbx">${caraSVG(x.f,x.c)}${Mecha.svg('bum')}</div>`:''}<div class="cobros">${l.length?`<p><b>+${d.pts[l[0].id]}</b> Se salvan: ${l.map(p=>esc(p.n)).join(', ')}</p>`:''}${d.eq?`<p>Sin turrones: ${esc(d.eq)}</p>`:''}</div></div>`}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b||!G||eligiendo||!jugando())return;A();const k=b.dataset.b;
  if(k==='cat')repite(true);if(k==='repite')repite();if(k==='movil')cambiaMovil();if(k==='ya')explota();if(k==='quien')cobra(b.dataset.id)});

 /* ================= MÓVIL QUE HACE DE BOMBA =================
    B se guarda en el móvil: si se recarga, sigue con la misma mecha. est: lista, arde, boom, fin */
 let B=null,cita=0,dicho=0,para=0,desde=0;
 const guardaB=()=>memo('bomba',JSON.stringify(B)),mia=()=>!!(M&&E&&M.dentro&&!M.echado&&E.juego==='bomba'&&E.fase==='jugar'&&E.d.lleva===M.id);
 const dice=(a,q)=>{dicho=Date.now();if(redM&&redM.vivo())redM.decir({t:'bomba',id:M.id,k:E.k,v:B.v,a,q})};
 function mira(){
  if(!mia()){if(B&&(!E||E.juego!=='bomba'||E.fase!=='jugar'||E.d.lleva!==M.id)){clearTimeout(cita);B=null}return}
  if(!B){try{B=JSON.parse(memo('bomba'))}catch(e){}if(B&&B.k===E.k&&B.v===E.d.v&&B.est==='arde')late()}
  if(!B||B.k!==E.k||B.v!==E.d.v){clearTimeout(cita);para=0;B={k:E.k,v:E.d.v,est:E.d.paso==='lista'?'lista':E.d.paso==='boom'?'boom':'perdida'};guardaB()}
  /* la tele manda en una cosa: si allí ya han dicho que ha explotado, aquí también */
  if(E.d.paso==='boom'&&(B.est==='arde'||B.est==='perdida')){clearTimeout(cita);B.est='boom';guardaB()}
  /* lo que se perdió por el camino se vuelve a decir */
  if(Date.now()-dicho>1200){if(B.est==='arde'&&E.d.paso==='lista')dice('arde');if(B.est==='boom'&&E.d.paso!=='boom')dice('boom');if(B.est==='fin')dice('quien',B.q)}}
 function late(){
  clearTimeout(cita);if(!B||B.est!=='arde')return;const t=Date.now();if(t>=B.fin){boom();return}
  Mecha.tic();const c=$('bbm');if(c){c.classList.remove('tic');void c.offsetWidth;c.classList.add('tic')}vibra(12);
  cita=setTimeout(late,Math.min(B.fin-t,Mecha.espera(t-B.ini,B.p)))}
 function boom(){B.est='boom';para=0;desde=Date.now();guardaB();Mecha.bum();vibra([300,80,500]);dice('boom');pintarM()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&B&&B.est==='arde'&&M){despierta();late()}});
 const caras=()=>E.uno?E.js.flatMap(p=>(p.m||[]).map(m=>({id:m.i,n:m.n,f:m.f,c:p.c}))):E.js;
 function movil(){
  const d=E.d,p=E.js.find(x=>x.id===d.lleva)||{n:'otra persona'};mira();
  if(!mia())return[espera(d.paso==='arde'?'¡Corre la bomba!':d.paso==='boom'?'¡BUM!':'Mirad a la tele',d.paso==='arde'?'Di una y pásala en la mano, sin lanzarla.':d.paso==='boom'?'¿Quién la tenía?':`Hace de bomba el móvil de ${esc(p.n)}. El tuyo no hace falta.`,d.paso==='boom'?6:1),'bbO'+d.paso+E.k+p.n];
  const s=B.est,q=`<p class="bbq">${esc(d.q)}</p>`,cl='bbB'+s+E.k+B.v+d.q+para;
  if(s==='lista')return[`<div class="bbm"><h2>¡Este móvil es la bomba!</h2>${q}<div class="bbs">${Mecha.svg()}</div><button class="btn big red" data-m="bbarde">Encender la mecha</button><p><b>Pasadlo de mano en mano, sin lanzarlo.</b> Sube el volumen.</p><button class="btn ghost" data-m="bbcat">Otra categoría</button></div>`,cl];
  if(s==='arde')return[`<div class="bbm arde" id="bbm">${q}<div class="bbs">${Mecha.svg('arde')}</div><p><b>Di una y pásalo en la mano.</b></p>${para?'<div class="bbf"><button class="btn red" data-m="bbrepite">Sí, parar</button><button class="btn ghost" data-m="bbno">Seguir</button></div>':'<button class="btn ghost bbpa" data-m="bbpara">Parar y repetir</button>'}</div>`,cl];
  if(s==='boom')return[`<h2>¡BUM! ¿Quién la tenía?</h2><div class="names gal">${caras().map(x=>`<button data-m="bbquien" data-id="${esc(x.id)}">${caraSVG(x.f,x.c)}${esc(x.n)}</button>`).join('')}</div><button class="btn ghost" data-m="bbrepite">Repetir la ronda</button>`,cl+caras().map(x=>x.id)];
  if(s==='fin')return[espera('Apuntado','Mirad a la tele.',6),cl];
  return[`<div class="espera"><h2>La bomba se ha perdido</h2><p>Se encendió en otra página. Repetid la ronda o decidlo en la tele.</p></div><button class="btn big red" data-m="bbrepite">Repetir la ronda</button>`,cl]}
 ACM.bbarde=()=>{if(!mia()||!B||B.est!=='lista')return;A();const t=Date.now();Object.assign(B,{est:'arde',ini:t,fin:t+Mecha.dura(caras().length),p:Mecha.prisa()});guardaB();despierta();dice('arde');pintarM();late()};
 ACM.bbpara=()=>{para=1;pintarM()};ACM.bbno=()=>{para=0;pintarM()};
 ACM.bbcat=()=>{if(B&&mvDice({t:'bomba',id:M.id,k:E.k,v:B.v,a:'cat'}))vibra(20)};
 ACM.bbrepite=()=>{if(!B||Date.now()-desde<900)return;if(mvDice({t:'bomba',id:M.id,k:E.k,v:B.v,a:'repite'})){para=0;if(B.est==='arde'){clearTimeout(cita);B.est='perdida';guardaB()}pintarM()}};
 ACM.bbquien=b=>{if(!B||Date.now()-desde<900)return;B.est='fin';B.q=b.dataset.id;guardaB();dice('quien',B.q);vibra(30);pintarM()};/* un toque que iba a la bomba no cuenta */

 JUEGOS.push({id:'bomba',min:2,seg:60,grupo:'persona',que:'Di una palabra y pasa el móvil antes de que explote',tono:['risa'],name:'La bomba',wl:['La bomba'],color:'#3b3b3b',
  pasos:['Sale una categoría y un móvil hace de bomba. Poneos en corro.','Di una cosa de la categoría y pasa el móvil al de al lado, en la mano. ¡Nunca se lanza!','Repetir no vale, y quien se atasca se la queda. Nadie sabe cuándo explota.','A quien le explote, nada. Los demás, 3 turrones.'],
  eqp:['Sale una categoría y un móvil hace de bomba. Poneos en corro, mezclando los equipos.','Di una cosa de la categoría y pasa el móvil al de al lado, en la mano. ¡Nunca se lanza!','Repetir no vale, y quien se atasca se la queda. Nadie sabe cuándo explota.','El equipo al que le explote no cobra. Los demás, 3 turrones por jugador.']});
 DIB.bomba=()=>`<div class="dib bbd">${Mecha.svg('arde')}</div>`;
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>[],
  turno:()=>!va()?[]:jugando()&&G.d.paso!=='boom'?[{k:'lleva',t:'Hace de bomba el móvil de',va:G.d.lleva,l:lista().map(p=>[p.id,p.n])}]:!G.d.man&&(jugando()||G.fase==='reveal')?[{k:'cae',uno:1,t:'¿A quién le ha explotado?',va:G.d.cae||'',l:gente().map(p=>[p.id,p.n])}]:[],
  pon:(k,i)=>{if(k==='cae'){if(G.fase==='reveal'){Mando.descobra();G.fase='jugar'}cobra(i);return}
   const R=G.rep.bomba=G.rep.bomba||{};devolver();R[i]=(R[i]||0)+1;G.turno={rol:'bomba',id:i,ant:G.ult.bomba};G.ult.bomba=i;pon({lleva:i,paso:'lista',v:G.d.v+1});music('ambiente')},
  mas:()=>jugando()?[...(G.d.paso!=='lista'?[{t:'Parar y repetir',f:()=>repite()}]:[]),{t:'Otra categoría',f:()=>repite(true)}]:[]};
 return{va,seguir,pasa,avanza,plantea,oye,quita,late,tele,fin,movil,cobra,explota,/* en el móvil que quema no hay nada más que tocar */quema:()=>!!(B&&mia()&&B.est!=='lista')}
})();
