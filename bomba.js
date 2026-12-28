/* ================= LA BOMBA: una categoría y un móvil que pasa de mano en mano hasta que explota =================
   La parte de la partida; lo común con Cara a cara (categorías, dibujo y tictac) está en mecha.js.
   Un solo móvil hace de bomba (G.d.lleva). La mecha la lleva ese móvil, y nadie más sabe cuánto dura: si se queda sin red,
   sigue y explota igual, y en la tele se toca «Ya ha explotado» y la cara de quien la tenía.
   No hay fases nuevas: todo pasa en «jugar», y manda G.d.paso: lista (sin encender) → arde → boom (falta decir quién) → se cobra.
   G.d.v es el número de intento: al repetir sube, y el móvil deja la bomba que tuviera. */
const Bomba=(()=>{
 const VIVE=3,CLAVE='calo-bombas';
 /* en la 2.ª ronda no hay categoría: vale cualquier palabra que lleve esas letras juntas, como en el juego de siempre */
 const SILABAS=['ca','to','ma','pa','lo','sa','te','ri','no','ba','pe','la','co','mi','ra','de','ve','ga','po','cha','li','tu','fe','ro'],silabas=()=>G.ronda%3===2;
 const va=()=>!!G&&G.juego==='bomba'&&!G.desem,jugando=()=>va()&&G.fase==='jugar';

 /* ================= TELE ================= */
 function saca(){if(silabas())return'Palabras que llevan «'+SILABAS[Math.floor(Math.random()*SILABAS.length)]+'»';/* sin repetir en esta tele hasta gastarlas */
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
  if(m.a==='arde'&&s==='lista'){music(null);pon({paso:'arde',ta:Date.now()});hit(0,.5,.4,3500)}
  else if(m.a==='boom'&&s!=='boom')explota();
  else if(m.a==='quien'){if(s!=='boom')explota();cobra(m.q)}
  else if(m.a==='cat')repite(true);else if(m.a==='repite')repite()}
 function quita(id){if(!va()||G.fase!=='jugar')return false;if(faltan()){irTabla();return true}if(id!==G.d.lleva){return false}
  if(G.d.paso==='boom'){pintar();emitir()}else{G.turno=null;toast('Se ha ido el móvil que hacía de bomba');pon({lleva:lleva(),paso:'lista',v:G.d.v+1});music('ambiente')}return true}
 /* si el móvil de la bomba deja de contestar, la tele lo dice */
 let habia=true;function late(){if(!jugando())return;const v=vivo(G.j[G.d.lleva]||{visto:0});if(v!==habia){habia=v;pintar()}
  /* cuanto más lleva encendida, más tiembla (nunca según lo que falta) */const c=document.querySelector('.bbc');if(c&&G.d.paso==='arde'){const t=(Date.now()-(G.d.ta||Date.now()))/1000;c.classList.toggle('prisa',t>14);c.classList.toggle('panico',t>28)}}
 /* ---- la bomba en 3D, en la tele: tiembla más cuanto más lleva encendida y echa chispas. Sin 3D queda el dibujo ---- */
 let b3=null,c3=0;
 function monta3(){
  const T=Escena3D.T,C=Cosas3D,e=new T.Scene(),co=new T.Color(0xfdf0d2);e.background=co;e.fog=new T.Fog(co,9,22);e.add(new T.HemisphereLight(0xffffff,0x8a6a48,1.5));
  const sol=new T.DirectionalLight(0xffeccb,1.8);sol.position.set(-4,8,6);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});e.add(sol);
  const su=new T.Mesh(new T.CircleGeometry(3.2,40),new T.MeshLambertMaterial({color:0xc8281c}));su.rotation.x=-Math.PI/2;su.receiveShadow=true;e.add(su);const su2=new T.Mesh(new T.RingGeometry(2.6,2.85,40),new T.MeshBasicMaterial({color:0xf0b428}));su2.rotation.x=-Math.PI/2;su2.position.y=.01;e.add(su2);
  const b=new T.Group(),cu=new T.Group();C.pz(cu,C.bola(1,28),0x3a3440,0,0,0,.05);const br=C.pz(cu,C.bola(.22,10),0x9a96a8,-.48,.5,.62,0);br.scale.set(1,.5,.4);br.rotation.z=.7;
  C.pz(cu,C.cil(.3,.34,.32,16),0x8a5a2b,.36,.92,0,.03).rotation.z=-.4;
  [-1,1].forEach(x=>{const o=C.pz(cu,C.bola(.24,14),0xfff6dc,x*.3,.12,.86,.03);o.scale.set(1,1.35,.5);C.pz(cu,C.bola(.09,8),0x1b120c,x*.27,.08,1.0,0);C.pz(cu,C.bola(.16,10),0xfff6dc,x*1.05,-.15,0,.03)});
  const ce=[-1,1].map(x=>{const c=C.pz(cu,C.caja(.34,.07,.05),0x1b120c,x*.3,.5,.93,0);c.rotation.z=x*.45;return c}),bo=C.pz(cu,C.bola(.13,10),0xc8281c,0,-.38,.92,.02);bo.scale.set(1,1.2,.4);
  [-1,1].forEach(x=>C.pz(b,C.caja(.36,.12,.5),0x1b120c,x*.42,.06,.1,.02));cu.position.y=1.12;b.add(cu);
  const curva=new T.CatmullRomCurve3([new T.Vector3(.48,1.05,0),new T.Vector3(.75,1.45,0),new T.Vector3(1.1,1.5,.05),new T.Vector3(1.3,1.8,0)]),me=new T.Mesh(new T.TubeGeometry(curva,24,.06,8),new T.MeshLambertMaterial({color:0xd3a03c}));cu.add(me);
  const ch=new T.Mesh(C.bola(.13,10),new T.MeshBasicMaterial({color:0xffe27a}));ch.position.set(1.3,1.8,0);cu.add(ch);const lu=new T.PointLight(0xffa030,0,6);lu.position.copy(ch.position);cu.add(lu);e.add(b);
  const pa=Array.from({length:40},()=>{const m=new T.Mesh(C.bola(.045,5),new T.MeshBasicMaterial({color:0xffd24a,transparent:true,depthWrite:false}));m.visible=false;m.t=9;m.v=[0,0,0];e.add(m);return m});
  return{e,b,cu,ce,ch,lu,pa,np:0,ph:0,cam:new T.PerspectiveCamera(34,1,.1,60)}}
 function anima3(t,dt){
  const m=b3,ar=G.d.paso==='arde',el=ar?(Date.now()-(G.d.ta||Date.now()))/1000:0,q=quieto(),w=ar?7+Math.min(26,el*.75):1.6,a=q?0:ar?.05+Math.min(.13,el*.004):.025;
  m.ph+=dt*w;m.cu.rotation.z=Math.sin(m.ph)*a;m.cu.position.y=1.12+Math.abs(Math.sin(m.ph))*a*1.2;m.cu.scale.set(1+Math.sin(m.ph*2)*a*.25,1-Math.sin(m.ph*2)*a*.25,1);
  m.ce.forEach(c=>c.visible=ar);m.ch.visible=ar;m.lu.intensity=ar?2+Math.random()*2:0;if(ar)m.ch.scale.setScalar(.8+Math.random()*.6);
  if(ar&&!q&&Math.random()<dt*40){const p=m.pa[m.np++%m.pa.length],v=new Escena3D.T.Vector3();m.ch.getWorldPosition(v);p.position.copy(v);p.visible=true;p.t=0;p.v=[(Math.random()-.5)*2.4,1+Math.random()*2,(Math.random()-.5)*2.4]}
  m.pa.forEach(p=>{if(!p.visible)return;p.t+=dt*1.8;p.v[1]-=dt*5;p.position.x+=p.v[0]*dt;p.position.y+=p.v[1]*dt;p.position.z+=p.v[2]*dt;p.material.opacity=Math.max(0,1-p.t);if(p.t>=1)p.visible=false});
  const o=q?0:Math.sin(t*.35)*.5;m.cam.position.set(o,1.9,5.3);m.cam.lookAt(0,1.3,0)}
 function tres3(){cancelAnimationFrame(c3);c3=requestAnimationFrame(async()=>{if(!$('bb3')||!jugando()||!Escena3D.puede())return;try{await Escena3D.carga()}catch(e){return}const d=$('bb3');if(!d||!jugando())return;if(!b3)b3=monta3();Escena3D.pon(d,b3.e,b3.cam,(t,dt)=>{if(d.isConnected&&jugando())anima3(t,dt)})})}
 const boton=(k,t,c)=>`<button class="btn ${c||'sm ghost'}" data-b="${k}">${t}</button>`;
 function tele(){
  const d=G.d,p=G.j[d.lleva]||{n:'Se ha ido',f:0,c:'#574a37'},n=esc(p.n),mudo=!vivo(G.j[d.lleva]||{visto:0}),l=gente(),s=d.paso;
  if(s==='boom')return `<section class="hoja juego bbboom">${cab('La bomba')}<div class="centro"><div class="card"><p class="q2">¿Quién la tenía en la mano?</p><div class="bbg ${l.length>10?'m16':l.length>5?'m10':''}">${l.map(x=>`<button data-b="quien" data-id="${esc(x.id)}">${caraSVG(x.f,x.c)}<b>${esc(x.n)}</b></button>`).join('')}</div></div></div><div class="pie"><span class="note">Tocad su cara aquí o en el móvil de la bomba.</span>${boton('repite','Repetir')}</div></section>`;
  tres3();return `<section class="hoja juego">${cab('La bomba')}<div class="centro"><div class="card bbc"><div class="bb3" id="bb3">${Mecha.svg(s==='arde'?'arde':'')}</div><div><p class="q2">${G.ronda%3===2&&/«/.test(d.q)?'Di palabras que lleven…':'Di…'}</p><div class="ans m ${/«/.test(d.q)?'bbsil':''}">${/«/.test(d.q)?esc(d.q.split('«')[1].replace('»','').toUpperCase()):esc(d.q.replace(/^./,c=>c.toLowerCase()))}</div><p class="q2">${s==='arde'?mudo?`El móvil de ${n} se ha quedado sin red, pero la bomba sigue. Cuando explote, tocad «Ya ha explotado».`:'Una cada uno, sin repetir. ¡Y pasadla en la mano!':`Hace de bomba el móvil de <b>${n}</b>. ${mudo?'No contesta: elegid otro.':'Poneos en corro y encended la mecha.'}`}</p></div></div></div>
  <div class="pie bbp">${s==='arde'?boton('repite','Parar y repetir')+boton('ya','Ya ha explotado',mudo?'big red':''):boton('cat','Otra categoría')+boton('movil','Que la lleve otro móvil',mudo?'big red':'')}<span class="note">Se pasa de mano en mano. <b>Nunca se lanza.</b></span></div></section>`}
 function fin(){
  const d=G.d,x=d.cae&&quien(d.cae),l=lista().filter(p=>(d.pts||{})[p.id]);
  return `<div class="card bbfin"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.sol||'')}</div>${x?`<div class="bbx"><div class="bbxb">${Mecha.svg('bum')}<div class="bbxc">${caraSVG(x.f,x.c)}</div></div></div>`:''}<div class="cobros">${l.length?`<p class="bbsv"><b>+${d.pts[l[0].id]}</b> Se salvan:</p><div class="bbcs">${l.map(p=>`<span title="${esc(p.n)}">${caraSVG(p.f,p.c)}<i>${esc(p.n)}</i></span>`).join('')}</div>`:''}${d.eq?`<p>Sin turrones: ${esc(d.eq)}</p>`:''}</div></div>`}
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
  if(s==='boom')return[`<div class="bbfl" aria-hidden="true"></div><h2>¡BUM! ¿Quién la tenía?</h2><div class="names gal">${caras().map(x=>`<button data-m="bbquien" data-id="${esc(x.id)}">${caraSVG(x.f,x.c)}${esc(x.n)}</button>`).join('')}</div><button class="btn ghost" data-m="bbrepite">Repetir la ronda</button>`,cl+caras().map(x=>x.id)];
  if(s==='fin')return[espera('Apuntado','Mirad a la tele.',6),cl];
  return[`<div class="espera"><h2>La bomba se ha perdido</h2><p>Se encendió en otra página. Repetid la ronda o decidlo en la tele.</p></div><button class="btn big red" data-m="bbrepite">Repetir la ronda</button>`,cl]}
 ACM.bbarde=()=>{if(!mia()||!B||B.est!=='lista')return;A();const t=Date.now();Object.assign(B,{est:'arde',ini:t,fin:t+Mecha.dura(caras().length),p:Mecha.prisa()});guardaB();despierta();dice('arde');pintarM();late()};
 ACM.bbpara=()=>{para=1;pintarM()};ACM.bbno=()=>{para=0;pintarM()};
 ACM.bbcat=()=>{if(B&&mvDice({t:'bomba',id:M.id,k:E.k,v:B.v,a:'cat'}))vibra(20)};
 ACM.bbrepite=()=>{if(!B||Date.now()-desde<900)return;if(mvDice({t:'bomba',id:M.id,k:E.k,v:B.v,a:'repite'})){para=0;if(B.est==='arde'){clearTimeout(cita);B.est='perdida';guardaB()}pintarM()}};
 ACM.bbquien=b=>{if(!B||Date.now()-desde<900)return;B.est='fin';B.q=b.dataset.id;guardaB();dice('quien',B.q);vibra(30);pintarM()};/* un toque que iba a la bomba no cuenta */

 JUEGOS.push({id:'bomba',min:2,seg:60,grupo:'persona',que:'Di una palabra y pasa el móvil antes de que explote',tono:['risa'],name:'La bomba',wl:['La bomba'],color:'#3b3b3b',
  pasos:['Sale una categoría y un móvil hace de bomba. Poneos en corro. En la 2.ª ronda vale cualquier palabra que lleve unas letras, como «CA».','Di una cosa de la categoría y pasa el móvil al de al lado, en la mano. ¡Nunca se lanza!','Repetir no vale, y quien se atasca se la queda. Nadie sabe cuándo explota.','A quien le explote, nada. Los demás, 3 turrones.'],
  eqp:['Sale una categoría y un móvil hace de bomba. Poneos en corro, mezclando los equipos. En la 2.ª ronda vale cualquier palabra que lleve unas letras, como «CA».','Di una cosa de la categoría y pasa el móvil al de al lado, en la mano. ¡Nunca se lanza!','Repetir no vale, y quien se atasca se la queda. Nadie sabe cuándo explota.','El equipo al que le explote no cobra. Los demás, 3 turrones por jugador.']});
 DIB.bomba=()=>`<div class="dib bbd">${Mecha.svg('arde')}</div>`;
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>[],
  turno:()=>!va()?[]:jugando()&&G.d.paso!=='boom'?[{k:'lleva',t:'Hace de bomba el móvil de',va:G.d.lleva,l:lista().map(p=>[p.id,p.n])}]:!G.d.man&&(jugando()||G.fase==='reveal')?[{k:'cae',uno:1,t:'¿A quién le ha explotado?',va:G.d.cae||'',l:gente().map(p=>[p.id,p.n])}]:[],
  pon:(k,i)=>{if(k==='cae'){if(G.fase==='reveal'){Mando.descobra();G.fase='jugar'}cobra(i);return}
   const R=G.rep.bomba=G.rep.bomba||{};devolver();R[i]=(R[i]||0)+1;G.turno={rol:'bomba',id:i,ant:G.ult.bomba};G.ult.bomba=i;pon({lleva:i,paso:'lista',v:G.d.v+1});music('ambiente')},
  mas:()=>jugando()?[...(G.d.paso!=='lista'?[{t:'Parar y repetir',f:()=>repite()}]:[]),{t:'Otra categoría',f:()=>repite(true)}]:[]};
 return{va,seguir,pasa,avanza,plantea,oye,quita,late,tele,fin,movil,cobra,explota,/* en el móvil que quema no hay nada más que tocar */quema:()=>!!(B&&mia()&&B.est!=='lista')}
})();
