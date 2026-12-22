let spinning=false;
/* ================= TELE: dirige la partida ================= */
const COLORES=['#a8261c','#28506e','#50612f','#6b4a1d','#7a2f5c','#1f635c','#44407a','#8f4a12','#5c1f2a','#3b3b3b','#2f6b3a','#8a1f5a'];
const JUEGOS=[
 {id:'time',min:2,seg:80,name:'TimeGuesser',wl:['Time','Guesser'],color:'#a8261c',pasos:['Mirad la foto de la tele.','En el móvil, marcad en el mapa dónde se hizo y poned el año.','Los tres más precisos se llevan 3, 2 y 1 caladas.']},
 {id:'cerca',min:2,seg:35,name:'El que más se acerque',wl:['El que más','se acerque'],color:'#28506e',pasos:['Sale una pregunta que se contesta con un número.','Cada uno escribe su cifra en el móvil.','Los tres más cercanos se llevan 3, 2 y 1 caladas. Clavarlo da una más.']},
 {id:'amigo',min:2,seg:50,name:'¿Cuánto me conoces?',wl:['¿Cuánto me','conoces?'],color:'#d3a03c',pasos:['En cada ronda hay un protagonista.','Él contesta la verdad y los demás escriben qué creen que dirá.','El protagonista marca en su móvil quién ha acertado: 2 caladas.']},
 {id:'reto',min:2,seg:35,name:'Reto relámpago',wl:['Reto','relámpago'],color:'#221c15',pasos:['Sale una categoría, por ejemplo frutas.','Escribid hasta 5 cosas en el móvil antes de que acabe el tiempo.','Lo que repita otro jugador no cuenta. Quien más válidas tenga, gana.']},
 {id:'bicho',min:3,seg:120,name:'El bicho raro',wl:['El bicho','raro'],color:'#50612f',pasos:['Todos recibís la misma palabra en el móvil, menos uno: el bicho raro.','Por turnos, decid en voz alta una pista sin pasaros de claros.','Votad en el móvil. Si el bicho escapa, se lleva 3 caladas.']},
 {id:'quien',min:3,seg:30,name:'¿Quién de nosotros?',wl:['¿Quién de','nosotros?'],color:'#7a2f5c',pasos:['Sale una pregunta sobre la pandilla.','Votad en secreto a quien mejor le pegue.','Quien vote como la mayoría se lleva 2 caladas.']}
];
DIB.quien=()=>`<svg class="dib" viewBox="-110 -115 220 200" aria-hidden="true"><g transform="translate(-52 0) scale(.62)">${cara(0)}</g><g transform="translate(52 0) scale(.62)">${cara(2)}</g><g transform="translate(0 18) scale(.72)">${cara(1)}</g></svg>`;
const juego=id=>JUEGOS.find(j=>j.id===id);
const RONDAS=3,CLAVE='calo-sala';
let G=null,red=null,cuenta=0,girando=false,giro=0;
const lista=()=>G.orden.map(id=>G.j[id]).filter(Boolean);
const vivo=p=>Date.now()-p.visto<14000;
const dentro=()=>lista().filter(vivo);
const capitan=()=>(dentro()[0]||lista()[0]||{}).id;
const disponibles=()=>JUEGOS.filter(j=>!G.hechos.includes(j.id)&&lista().length>=j.min);
const guardar=()=>{try{sessionStorage.setItem(CLAVE,JSON.stringify(G))}catch(e){}};
const quedan=()=>G.hasta?Math.max(0,Math.ceil((G.hasta-Date.now())/1000)):0;
const nuevaPartida=()=>({codigo:Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[b%24]).join(''),fase:'sala',j:{},orden:[],hechos:[],ord:{},pos:{},ronda:0,k:'0',resp:{},d:{},prota:0,v:0});
async function abrirTele(){
 let g=null;try{g=JSON.parse(sessionStorage.getItem(CLAVE))}catch(e){}
 G=g&&g.codigo?g:nuevaPartida();if(G.fase==='gira')G.fase='ruleta';lista().forEach(p=>p.visto=Date.now());
 document.body.classList.add('entele');despierta();cargarMusica().then(()=>{if(!MUS.cur)music(G.fase==='jugar'?'tension':'ambiente')});document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()});
 try{red=await conectar(G.codigo,true,oir,()=>{pintarRed();emitir()})}catch(e){$('app').innerHTML='<section class="hoja"><h2>No se puede conectar</h2><p>Abre la web con https y revisa internet.</p></section>';return}
 pintar();setInterval(latido,1000);
 addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();A();seguir()}});
}
function pintarRed(){const e=$('red');if(e)e.textContent=red&&red.vivo()?'':'Conectando…'}
let latidos=0;
function latido(){
 latidos++;const s=quedan();
 if(G.hasta){const n=$('tnum');if(n){n.textContent=s;n.classList.toggle('low',s<=5);$('tbar').style.width=s/juego(G.juego).seg*100+'%'}
  if(s<=5&&s>0)tone(1200,.12,'square',.12);
  if(s<=0){G.hasta=0;buzz();sello('¡Tiempo!');cerrar()}}
 if(latidos%3===0){emitir();fichas()}
 if(G.fase==='jugar'||G.fase==='votar')comprobar();
}
function sello(t){const d=document.createElement('div');d.className='timeup';d.innerHTML=`<b class="sello">${esc(t)}</b>`;document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}
/* lo que ven los móviles */
function emitir(){
 if(!red)return;G.v=Math.max(G.v+1,Date.now());guardar();const g=G.juego&&juego(G.juego);
 red.decir({t:'e',v:G.v,fase:G.fase,juego:G.juego,nombre:g?g.name:'',k:G.k,ronda:G.ronda,seg:quedan(),cap:capitan(),d:G.d,
  js:lista().map(p=>({id:p.id,n:p.n,c:p.c,f:p.f,s:p.s,on:vivo(p),ok:G.resp[p.id]!==undefined})),sig:textoSeguir()});
}
function textoSeguir(){return {sala:lista().length>1?'¡Empezar!':'',ruleta:disponibles().length?'¡Girar la ruleta!':'Ver el podio',gira:'',cartel:'¡A jugar!',jugar:G.juego==='bicho'?'Pasar a votar':'Cerrar ya las respuestas',votar:'Cerrar la votación',juicio:'Dar las caladas',reveal:G.ronda<RONDAS?'Siguiente pregunta':'Ver clasificación',tabla:disponibles().length?'A la ruleta':'Ver el podio',podio:'Jugar otra vez'}[G.fase]||''}
/* lo que llega de los móviles */
function oir(m){
 if(typeof m.id!=='string'||m.id.length>40)return;const p=G.j[m.id];
 if(m.t==='hola'){
  if(!p){if(G.orden.length>=16||!m.n)return;let n=String(m.n).trim().slice(0,14)||'Sin nombre',b=n,i=2;while(lista().some(x=>x.n.toLowerCase()===n.toLowerCase()))n=b.slice(0,11)+' '+i++;
   const usados=lista().map(x=>x.c);G.j[m.id]={id:m.id,n,c:COLORES.find(c=>!usados.includes(c))||COLORES[G.orden.length%COLORES.length],f:G.orden.length%4,s:0,visto:Date.now()};G.orden.push(m.id);ding();
   if(G.fase==='sala')pintar();else{fichas();toast(n+' se une a la partida')}emitir();
  }else{const off=!vivo(p);p.visto=Date.now();if(off||m.ya)emitir();if(off)fichas()}
  return}
 if(!p)return;p.visto=Date.now();
 if(m.t==='adios'&&G.fase==='sala'){delete G.j[m.id];G.orden=G.orden.filter(x=>x!==m.id);pintar();emitir();return}
 if(m.t==='r'&&m.k===G.k&&(G.fase==='jugar'||G.fase==='votar'))responder(p,m.v);
 if(m.t==='sig'&&m.id===capitan()&&m.k===G.k&&m.fase===G.fase){A();seguir()}
 if(m.t==='listo'&&G.fase==='juicio'&&m.id===G.d.juez&&m.k===G.k)seguir();
 if(m.t==='juez'&&G.fase==='juicio'&&m.id===G.d.juez&&m.k===G.k){const a=G.d.op.find(o=>o.id===m.a);if(a&&(m.i===undefined||a.items&&a.items[m.i])){if(m.i===undefined)a.si=!!m.si;else a.items[m.i].no=!!m.no;juicioTele();emitir()}}
}
function responder(p,v){
 const g=G.juego;let r;
 if(g==='time'){if(!v||!isFinite(v.lat)||!isFinite(v.lon)||!isFinite(v.y))return;r={lat:Math.max(-85,Math.min(85,+v.lat)),lon:+v.lon,y:Math.round(+v.y)}}
 else if(g==='cerca'){r=+v;if(v===null||!isFinite(r))return}
 else if(g==='amigo'){r=String(v||'').trim().slice(0,80);if(!r)return}
 else if(g==='reto'){if(!Array.isArray(v))return;r=v.slice(0,5).map(x=>String(x).trim().slice(0,30)).filter(Boolean)}
 else if(g==='quien'||(g==='bicho'&&G.fase==='votar')){if(!G.j[v]||(g==='bicho'&&v===p.id))return;r=v}
 else return;
 const nuevo=G.resp[p.id]===undefined;G.resp[p.id]=r;if(nuevo)tick();emitir();fichas();comprobar();
}
let cierre=0;
function comprobar(){
 if(G.fase==='jugar'&&G.juego==='bicho')return;const d=dentro();
 if(!cierre&&d.length&&d.every(p=>G.resp[p.id]!==undefined)){const k=G.k,f=G.fase;cierre=setTimeout(()=>{cierre=0;if(G.k===k&&G.fase===f)cerrar()},1400)}
}
/* ---- ritmo de la partida ---- */
function fase(f){clearTimeout(cierre);cierre=0;G.fase=f;pintar();emitir()}
function seguir(){
 const f=G.fase;
 if(f==='sala'){if(lista().length<2){toast('Hacen falta al menos 2 jugadores');return}music('intro');fase('ruleta')}
 else if(f==='ruleta')disponibles().length?girar():podio();
 else if(f==='cartel')ronda();
 else if(f==='jugar'||f==='votar')cerrar();
 else if(f==='juicio')puntuarJuicio();
 else if(f==='reveal'){if(G.ronda<RONDAS)ronda();else fase('tabla')}
 else if(f==='tabla')disponibles().length?fase('ruleta'):podio();
 else if(f==='podio'){lista().forEach(p=>p.s=0);G.hechos=[];G.juego='';G.d={};G.resp={};fase('sala')}
}
function girar(){
 if(girando)return;const l=disponibles(),n=l.length,a=360/n,i=Math.floor(Math.random()*n);girando=true;G.fase='gira';emitir();
 const b=$('spinbtn');if(b)b.disabled=true;
 giro+=2160+(((360-(i*a+a/2)+(Math.random()-.5)*a*.7)-giro%360)%360+360)%360;spinning=true;$('wheel').style.transform=`rotate(${giro}deg)`;spinTicks(n);
 setTimeout(()=>{girando=spinning=false;G.juego=l[i].id;G.hechos.push(l[i].id);G.ronda=0;G.d={};G.resp={};G.k=azar(4);fanfare();confetti(120);fase('cartel')},5700);
}
function sacar(b,arr){if(!G.ord[b]||G.ord[b].length!==arr.length){G.ord[b]=arr.map((_,i)=>i);for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[G.ord[b][i],G.ord[b][j]]=[G.ord[b][j],G.ord[b][i]]}G.pos[b]=0}return arr[G.ord[b][G.pos[b]++%arr.length]]}
function ronda(){
 const g=G.juego;G.ronda++;G.k=azar(4);G.resp={};G.d={};G.it=null;const js=dentro().length?dentro():lista();
 if(g==='time'){G.it=sacar('time',TG);G.d={img:G.it.img}}
 if(g==='cerca'){G.it=sacar('cerca',BANK.cerca);G.d={q:G.it.q}}
 if(g==='amigo'){const p=js[G.prota++%js.length];G.d={q:sacar('amigo',BANK.amigo).replace(/@/g,p.n),prota:p.id}}
 if(g==='reto')G.d={q:sacar('reto',BANK.reto)};
 if(g==='quien')G.d={q:sacar('quien',CATS)};
 if(g==='bicho'){const c=js.filter(p=>p.id!==G.bichoAnt),b=(c.length?c:js)[Math.floor(Math.random()*(c.length||js.length))];G.bichoAnt=b.id;G.d={pal:sacar('bicho',PALABRAS),bicho:b.id,empieza:js[Math.floor(Math.random()*js.length)].n}}
 G.hasta=Date.now()+juego(g).seg*1000;music('tension');fase('jugar');
}
const da=(pts,id,n)=>{if(n){pts[id]=(pts[id]||0)+n}};
function premios(l){/* l: [{id,x}] cuanto mayor x, mejor; los empates cobran lo mismo */
 const pts={};l.sort((a,b)=>b.x-a.x);l.forEach(o=>{const pos=l.filter(q=>q.x>o.x).length;if(pos<3&&(l.length<2||pos<l.length-1))da(pts,o.id,3-pos)});return pts}
const limpio=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(el|la|los|las|un|una)\s+/,'').replace(/[^a-z0-9]/g,'').replace(/(es|s)$/,'');
function cerrar(){
 G.hasta=0;const g=G.juego,R=G.resp,ids=Object.keys(R).filter(i=>G.j[i]);music('ambiente');
 if(g==='bicho'&&G.fase==='jugar'){G.resp={};G.hasta=0;fase('votar');return}
 if(g==='time'){const res={};ids.forEach(i=>{const r=R[i],d=km(r.lat,r.lon,G.it.lat,G.it.lon),dy=Math.abs(r.y-G.it.a);res[i]={...r,km:Math.round(d),dy,col:G.j[i].c,x:Math.round(5000*Math.exp(-d/1500))+Math.round(5000*Math.max(0,1-dy/40))}});
  G.d.res=res;G.d.sol=G.it.a+', '+G.it.q;repartir(premios(ids.map(i=>({id:i,x:res[i].x}))));return}
 if(g==='cerca'){const pts=premios(ids.map(i=>({id:i,x:-Math.abs(R[i]-G.it.a)})));ids.forEach(i=>{if(R[i]===G.it.a)da(pts,i,1)});G.d.sol=fmt(G.it.a);G.d.res={...R};repartir(pts);return}
 if(g==='quien'){const m={};ids.forEach(i=>m[R[i]]=(m[R[i]]||0)+1);const mx=Math.max(0,...Object.values(m)),pts={};ids.forEach(i=>{if(m[R[i]]===mx)da(pts,i,2)});G.d.votos=m;G.d.sol=Object.keys(m).filter(i=>m[i]===mx).map(i=>G.j[i].n).join(' y ')||'Nadie ha votado';repartir(pts);return}
 if(g==='bicho'){const m={};ids.forEach(i=>m[R[i]]=(m[R[i]]||0)+1);const b=G.d.bicho,mx=Math.max(0,...Object.values(m)),top=Object.keys(m).filter(i=>m[i]===mx),caza=top.length===1&&top[0]===b,pts={};
  ids.forEach(i=>{if(i!==b&&R[i]===b)da(pts,i,caza?2:1)});if(!caza)da(pts,b,3);G.d.votos=m;G.d.caza=caza;G.d.sol=caza?'¡Cazado! Era '+G.j[b].n:'El bicho escapa: era '+G.j[b].n;repartir(pts);return}
 if(g==='amigo'){const p=G.d.prota;G.d.verdad=R[p]||'';G.d.juez=vivo(G.j[p])?p:capitan();G.d.op=ids.filter(i=>i!==p).map(i=>({id:i,tx:R[i],si:!!R[p]&&limpio(R[i])===limpio(R[p])}))}
 if(g==='reto'){const n={};ids.forEach(i=>new Set(R[i].map(limpio)).forEach(w=>n[w]=(n[w]||0)+1));G.d.juez=capitan();G.d.op=ids.map(i=>{const ya=new Set();return{id:i,items:R[i].map(tx=>{const w=limpio(tx),rep=n[w]>1||ya.has(w);ya.add(w);return{tx,rep}})}})}
 if(!G.d.op.length)repartir({});else fase('juicio');
}
const validas=o=>o.items.filter(x=>!x.rep&&!x.no).length;
function puntuarJuicio(){let pts={};
 if(G.juego==='amigo'){G.d.op.forEach(o=>{if(o.si)da(pts,o.id,2)});if(Object.keys(pts).length)da(pts,G.d.prota,1)}
 else{pts=premios(G.d.op.map(o=>({id:o.id,x:validas(o)})));G.d.op.forEach(o=>{if(!validas(o))delete pts[o.id]})}
 repartir(pts)}
function repartir(pts){
 G.d.pts=pts;Object.entries(pts).forEach(([i,n])=>G.j[i].s+=n);G.hasta=0;fase('reveal');
 if(Object.keys(pts).length){fanfare();confetti(160)}else buzz();
 const el=$('cuenta');if(el){const a=G.it.a,de=G.juego==='time'?a-60:0,t0=performance.now(),pinta=v=>el.textContent=G.juego==='time'?v:fmt(v);(function f(t){const q=Math.max(0,Math.min(1,(t-t0)/1600));pinta(Math.round(de+(a-de)*(1-(1-q)**3)));if(q<1&&el.isConnected)requestAnimationFrame(f)})(t0);setTimeout(()=>pinta(a),1700)}
}
function podio(){music('intro',true);fase('podio');setTimeout(()=>{fanfare();confetti(320)},900)}
/* ---- pantallas ---- */
const ranking=()=>lista().slice().sort((a,b)=>b.s-a.s);
const puesto=p=>lista().filter(x=>x.s>p.s).length+1;
function fichas(){const f=$('fichas'),q=['ruleta','gira','cartel','jugar','votar','juicio','reveal'].includes(G.fase);f.hidden=!q;if(!q)return;const resp=G.fase==='votar'||(G.fase==='jugar'&&G.juego!=='bicho'),mx=Math.max(1,...lista().map(p=>p.s));
 f.classList.toggle('muchos',lista().length>7);f.innerHTML=lista().map(p=>`<div class="fi ${vivo(p)?'':'off'} ${resp&&G.resp[p.id]!==undefined?'ok':''}" style="--c:${p.c}">${caraSVG(p.f,p.c)}<span>${p.s===mx?CORONA:''}${esc(p.n)}</span><b>${p.s}</b>${G.fase==='reveal'&&G.d.pts&&G.d.pts[p.id]?`<i>+${G.d.pts[p.id]}</i>`:''}</div>`).join('')}
const cab=(t,x)=>`<div class="ghead"><h2>${esc(t)}</h2><span class="note">${x||`Ronda ${G.ronda} de ${RONDAS}`}</span></div>`;
const pie=t=>`<div class="pie">${t}${textoSeguir()?`<button class="btn big red" data-t="sig">${esc(textoSeguir())}</button>`:''}</div>`;
const reloj=()=>`<div class="timer"><div class="tnum" id="tnum">${quedan()}</div><div class="tbar"><i id="tbar" style="width:${quedan()/juego(G.juego).seg*100}%"></i></div></div>`;
const enlace=()=>location.href.split('#')[0]+'#'+G.codigo;
function pintar(){
 const a=$('app'),f=G.fase,g=G.juego&&juego(G.juego),d=G.d,n=i=>esc((G.j[i]||{}).n||'');let h='';
 if(f==='sala')h=`<section class="hoja sala"><h1>${cut('Calo sin Cansancio')}</h1><div class="salag"><div class="entra"><div class="qrbox" id="qr"></div><div><p class="q">Escanead con el móvil</p><p class="note">o entrad en <b>${esc(location.host+location.pathname.replace(/index\.html$/,''))}</b> y poned este código</p><div class="codigo" aria-label="${G.codigo}">${[...G.codigo].map(c=>`<b>${c}</b>`).join('')}</div><p class="status" id="red"></p></div></div>
  <div><h2>${lista().length?(lista().length===1?'1 en la mesa':lista().length+' en la mesa'):'Esperando a la pandilla'}</h2><div class="mesa">${lista().map(p=>`<div class="silla" style="--c:${p.c}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b></div>`).join('')||'<p class="note vacia">Según entréis, vuestro retrato saldrá aquí.</p>'}</div></div></div>${pie(`<span class="note">${lista().length<2?'<b>Hacen falta 2 jugadores para empezar.</b> ':''}El primero en entrar lleva el mando en su móvil. Con 3 o más se abren todos los juegos.</span><button class="btn sm ghost" data-mus="1">Música</button>`)}</section>`;
 if(f==='ruleta'||f==='gira'){const l=disponibles();h=`<section class="hoja rul"><div class="wheelbox">${l.length?`<svg class="pointer" viewBox="0 0 40 46"><path d="M4 3h32l-4 18-12 24L8 21Z" fill="#a8261c" stroke="#221c15" stroke-width="3" stroke-linejoin="round"/></svg><div class="wheel" id="wheel" style="transform:rotate(${giro}deg)">${wheelSVG(l)}</div>`:''}</div><div><h2>La ruleta de la suerte</h2><p class="q2">${l.length===1?'Queda 1 juego':'Quedan '+l.length+' juegos'}</p><button class="btn big red" id="spinbtn" data-t="sig">${esc(textoSeguir())}</button><p class="note">También puede girarla ${n(capitan())} desde su móvil.</p><p class="row"><button class="btn sm ghost" data-mus="1">Música</button>${G.hechos.length?'<button class="btn sm ghost" data-t="fin">Acabar e ir al podio</button>':''}</p></div></section>`}
 if(f==='cartel')h=`<section class="hoja cartel"><div class="ill">${DIB[g.id]()}</div><div><div class="titj">${cut(g.name)}</div><ol class="pasos">${g.pasos.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${pie('')}</div></section>`;
 if(f==='jugar'){
  let c='';
  if(g.id==='time')c=`<div class="tgw"><img src="img/${esc(d.img)}" alt="Foto: ¿dónde y cuándo se hizo?"></div>`;
  if(g.id==='cerca'||g.id==='quien')c=`<div class="card"><div class="q">${esc(d.q)}</div><p class="note">${g.id==='cerca'?'Escribid vuestra cifra en el móvil':'Votad en secreto desde el móvil'}</p></div>`;
  if(g.id==='amigo'){const p=G.j[d.prota];c=`<div class="card"><div class="prota">${caraSVG(p.f,p.c)}<span>Protagonista de la ronda<b>${esc(p.n)}</b></span></div><div class="q">${esc(d.q)}</div><p class="note">${esc(p.n)} contesta la verdad. El resto, lo que creéis que dirá.</p></div>`}
  if(g.id==='reto')c=`<div class="card"><p class="note">Escribid 5…</p><div class="ans">${esc(d.q)}</div><p class="note">Lo que repita otro no cuenta</p></div>`;
  if(g.id==='bicho')c=`<div class="card"><div class="q">Mirad vuestra palabra en el móvil. ¡Que nadie la vea!</div><p class="q2">Empieza <b>${esc(d.empieza)}</b> y seguís hacia la derecha: una pista cada uno, en voz alta.</p></div>`;
  h=`<section class="hoja juego">${cab(g.name)}<div class="centro">${c}</div>${reloj()}</section>`}
 if(f==='votar')h=`<section class="hoja juego">${cab(g.name)}<div class="centro"><div class="card"><div class="q">¿Quién es el bicho raro?</div><p class="note">Votad en secreto desde el móvil</p></div></div></section>`;
 if(f==='juicio')h=`<section class="hoja juego">${cab(g.name)}<div class="centro"><div class="card"><div class="q2">${esc(d.q)}</div>${g.id==='amigo'?`<div class="ans">${esc(d.verdad||'Que lo diga en voz alta')}</div>`:''}<div id="jui"></div><p class="note">${n(d.juez)} ${g.id==='amigo'?'marca en su móvil quién ha acertado':'puede tachar en su móvil lo que no valga'}</p></div></div></section>`;
 if(f==='reveal'){
  let c='';const pts=d.pts||{};
  if(g.id==='time')c=`<div class="revt"><div><div class="tgw"><img src="img/${esc(d.img)}" alt=""></div><div class="ans" id="cuenta">${G.it.a}</div><p class="q2">${esc(G.it.q)}</p><p class="cred">Foto: ${esc(G.it.c)} · Wikimedia Commons</p></div><div>${revealMap(G.it,d.res)}<div class="filas">${Object.entries(d.res).sort((a,b)=>b[1].x-a[1].x).slice(0,6).map(([i,r])=>fila(i,`${r.y} · a ${fmt(r.km)}\u00a0km`)).join('')}</div></div></div>`;
  if(g.id==='cerca')c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans" id="cuenta">${d.sol}</div>${G.it.n?`<p class="note">${esc(G.it.n)}</p>`:''}<div class="filas">${Object.entries(d.res).sort((a,b)=>Math.abs(a[1]-G.it.a)-Math.abs(b[1]-G.it.a)).slice(0,8).map(([i,v])=>fila(i,fmt(v))).join('')}</div></div>`;
  if(g.id==='quien'||g.id==='bicho')c=`<div class="card"><div class="q2">${g.id==='quien'?esc(d.q):'La palabra era «'+esc(d.pal)+'»'}</div><div class="ans m">${esc(d.sol)}</div><div class="filas">${Object.entries(d.votos).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([i,v])=>fila(i,v===1?'1 voto':v+' votos',1)).join('')}</div></div>`;
  if(g.id==='amigo')c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.verdad||'')}</div><div class="filas">${(d.op||[]).map(o=>fila(o.id,o.tx)).join('')}</div></div>`;
  if(g.id==='reto')c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="filas">${(d.op||[]).slice().sort((a,b)=>validas(b)-validas(a)).map(o=>fila(o.id,validas(o)===1?'1 válida':validas(o)+' válidas')).join('')}</div></div>`;
  h=`<section class="hoja juego">${cab(g.name)}<div class="centro">${c}</div>${pie(Object.keys(pts).length?'':'<span class="note">Esta ronda no reparte caladas.</span>')}</section>`}
 if(f==='tabla'){const mx=Math.max(1,...lista().map(p=>p.s));h=`<section class="hoja juego">${cab('Así va la noche',G.hechos.length===1?'1 juego disputado':G.hechos.length+' juegos disputados')}<div class="centro tabla ${lista().length>6?'dos':''}">${ranking().map(p=>`<div class="tf" style="--c:${p.c}"><b>${puesto(p)}</b>${caraSVG(p.f,p.c)}<span>${esc(p.n)}</span><div><i style="width:${p.s/mx*100}%"></i></div><b>${p.s}</b></div>`).join('')}</div>${pie('')}</section>`}
 if(f==='podio'){const r=ranking(),w=r.filter(p=>p.s===r[0].s),t=r.slice(0,3),o=t.length>2?[t[1],t[0],t[2]]:[t[1],t[0]].filter(Boolean),al={1:50,2:37,3:25};
  h=`<section class="podium hojap"><div class="fecha"><span>Última hora</span><span>${hoy()}</span><span>Edición especial</span></div><h2>${w.length>1?'¡Empate en lo más alto!':'¡Victoria para '+esc(w[0].n)+'!'}</h2><div class="pod">${o.map((p,j)=>`<div class="col" style="--c:${p.c};--k:#f9f1dc"><div class="ret">${puesto(p)===1?CORONA:''}${caraSVG(p.f,p.c)}</div><div class="tn">${esc(p.n)}</div><div class="blk" style="height:${al[puesto(p)]||28}%;animation-delay:${[.4,1.1,0][j]}s"><b>${puesto(p)}º</b><span>${p.s} ${p.s===1?'calada':'caladas'}</span></div></div>`).join('')}</div>${r.length>3?`<p class="note">${r.slice(3).map(p=>puesto(p)+'º '+esc(p.n)+' ('+p.s+')').join(' · ')}</p>`:''}${pie('')}</section>`}
 a.innerHTML=h;fichas();pintarRed();if(f==='sala')new QRCode($('qr'),{text:enlace(),width:420,height:420,colorDark:'#221c15',colorLight:'#ffffff'});if(f==='juicio')juicioTele();
}
function fila(i,tx,plano){const p=G.j[i],n=!plano&&G.d.pts&&G.d.pts[i];return p?`<div class="fl" style="--c:${p.c}"><b>${esc(p.n)}</b><span>${esc(tx)}</span>${n?`<i>+${n}</i>`:''}</div>`:''}
function juicioTele(){const e=$('jui');if(!e)return;e.innerHTML=`<div class="filas">${G.d.op.map(o=>{const p=G.j[o.id];return `<div class="fl ${o.si?'si':''}" style="--c:${p.c}"><b>${esc(p.n)}</b><span>${o.items?(o.items.map(x=>x.rep||x.no?`<s>${esc(x.tx)}</s>`:esc(x.tx)).join(', ')||'En blanco'):esc(o.tx)}</span>${o.items?`<i>${validas(o)}</i>`:o.si?'<i>✓</i>':''}</div>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b||!G)return;A();if(b.dataset.t==='sig')seguir();if(b.dataset.t==='fin')podio()});
