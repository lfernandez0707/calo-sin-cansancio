let spinning=false;
/* ================= TELE: dirige la partida ================= */
const COLORES=['#a8261c','#28506e','#50612f','#6b4a1d','#7a2f5c','#1f635c','#44407a','#8f4a12','#5c1f2a','#3b3b3b','#2f6b3a','#8a1f5a'];
const JUEGOS=[
 {id:'time',min:2,seg:80,name:'TimeGuesser',wl:['Time','Guesser'],color:'#a8261c',pasos:['Mirad la foto de la tele.','En el móvil, marcad en el mapa dónde se hizo y poned el año.','Los tres más precisos se llevan 3, 2 y 1 turrones.']},
 {id:'cerca',min:2,seg:35,name:'El que más se acerque',wl:['El que más','se acerque'],color:'#28506e',pasos:['Sale una pregunta que se contesta con un número.','Cada uno escribe su cifra en el móvil.','Los tres más cercanos se llevan 3, 2 y 1 turrones. Clavarlo da una más.']},
 {id:'amigo',min:2,seg:50,name:'¿Cuánto me conoces?',wl:['¿Cuánto me','conoces?'],color:'#d3a03c',pasos:['En cada ronda hay un protagonista.','Él contesta la verdad y los demás escriben qué creen que dirá.','El protagonista marca en su móvil quién ha acertado: 2 turrones.']},
 {id:'reto',min:2,seg:35,name:'Reto relámpago',wl:['Reto','relámpago'],color:'#221c15',pasos:['Sale una categoría, por ejemplo frutas.','Escribid hasta 5 cosas en el móvil antes de que acabe el tiempo.','Lo que repita otro jugador no cuenta. Quien más válidas tenga, gana.']},
 {id:'bicho',min:3,seg:120,name:'El bicho raro',wl:['El bicho','raro'],color:'#50612f',pasos:['Todos recibís la misma palabra en el móvil, menos uno: el bicho raro.','Por turnos, decid en voz alta una pista sin pasaros de claros.','Votad en el móvil. Si el bicho escapa, se lleva 3 turrones.']},
 {id:'quien',min:3,seg:30,name:'¿Quién de nosotros?',wl:['¿Quién de','nosotros?'],color:'#7a2f5c',pasos:['Sale una pregunta sobre la familia.','Votad en secreto a quien mejor le pegue.','Quien vote como la mayoría se lleva 2 turrones.']}
];
DIB.quien=()=>`<svg class="dib" viewBox="-110 -115 220 200" aria-hidden="true"><g transform="translate(-52 0) scale(.62)">${cara(0)}</g><g transform="translate(52 0) scale(.62)">${cara(2)}</g><g transform="translate(0 18) scale(.72)">${cara(1)}</g></svg>`;
const juego=id=>JUEGOS.find(j=>j.id===id);
/* partida a medida: cuántos juegos salen, cuántas rondas tiene cada uno y cuánto tiempo hay */
const DURACION={corta:{t:'Corta',j:3,r:2},normal:{t:'Normal',j:9,r:3},larga:{t:'Larga',j:9,r:5}};
const RITMO={rapido:{t:'Deprisa',x:.7},normal:{t:'Normal',x:1},calma:{t:'Con calma',x:1.5}};
const EQUIPOS=[{n:'Portada',c:'#a8261c'},{n:'Sucesos',c:'#28506e'},{n:'Deportes',c:'#50612f'},{n:'Cultura',c:'#8f4a12'}];
const cfgNormal=()=>({dur:'normal',ritmo:'normal',eq:0,juegos:JUEGOS.map(j=>j.id)});
const CLAVE='calo-sala';
let G=null,red=null,girando=false,giro=0,tPaso=0;
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const papelillos=n=>{if(!quieto())confetti(n)};
const rondas=()=>DURACION[G.cfg.dur].r;
const segDe=id=>Math.round(juego(id).seg*RITMO[G.cfg.ritmo].x);
const lista=()=>G.orden.map(id=>G.j[id]).filter(Boolean);
const vivo=p=>Date.now()-p.visto<14000;
const dentro=()=>lista().filter(vivo);
const capitan=()=>(dentro()[0]||lista()[0]||{}).id;
const elegibles=n=>JUEGOS.filter(j=>G.cfg.juegos.includes(j.id)&&n>=j.min);
const disponibles=()=>G.final||G.hechos.length>=DURACION[G.cfg.dur].j?[]:elegibles(lista().length).filter(j=>!G.hechos.includes(j.id));
/* equipos: solo los conoce la tele. Si uno tiene menos gente, sus turrones cuentan en proporción */
const porEquipos=()=>G.cfg.eq>1;
function equipos(){const l=EQUIPOS.slice(0,G.cfg.eq).map((e,i)=>({...e,i,js:lista().filter(p=>p.e===i)})).filter(e=>e.js.length),mx=Math.max(1,...l.map(e=>e.js.length));l.forEach(e=>e.s=Math.round(e.js.reduce((a,p)=>a+p.s,0)*mx/e.js.length));return l}
const desiguales=()=>new Set(equipos().map(e=>e.js.length)).size>1;
function barajar(){const l=lista();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}l.forEach((p,i)=>p.e=i%G.cfg.eq)}
const equipoCorto=()=>{const n=EQUIPOS.slice(0,G.cfg.eq).map((_,i)=>lista().filter(p=>p.e===i).length);return Math.max(0,n.indexOf(Math.min(...n)))};
/* clasificación: jugadores sueltos o equipos, con la misma forma */
const clasif=()=>(porEquipos()?equipos().map(e=>({id:'e'+e.i,n:e.n,c:e.c,s:e.s,js:e.js})):lista().map(p=>({id:p.id,n:p.n,c:p.c,s:p.s,js:[p]}))).sort((a,b)=>b.s-a.s);
const puestoEn=(l,x)=>l.filter(y=>y.s>x.s).length+1;
const guardar=()=>{try{sessionStorage.setItem(CLAVE,JSON.stringify(G))}catch(e){}};
const quedan=()=>G.hasta?Math.max(0,Math.ceil((G.hasta-Date.now())/1000)):0;
const nuevaPartida=()=>({codigo:Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[b%24]).join(''),fase:'sala',j:{},orden:[],hechos:[],ord:{},pos:{},ronda:0,k:'0',resp:{},d:{},prota:0,v:0,cfg:cfgNormal(),fuera:{},paso:0,final:false,nota:'',ant:null,mov:{}});
async function abrirTele(){
 let g=null;try{g=JSON.parse(sessionStorage.getItem(CLAVE))}catch(e){}
 G=g&&g.codigo?{...nuevaPartida(),...g}:nuevaPartida();if(G.fase==='gira')G.fase='ruleta';if(G.fase==='podio')G.paso=3;lista().forEach(p=>p.visto=Date.now());
 document.body.classList.add('entele');despierta();Preguntas.preparar();cargarMusica().then(()=>{if(!MUS.cur)music(G.fase==='jugar'?'tension':'ambiente')});document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()});
 try{red=await conectar(G.codigo,true,oir,()=>{pintarRed();emitir()})}catch(e){$('app').innerHTML='<section class="hoja"><h2>No se puede conectar</h2><p>Abre la web con https y revisa internet.</p></section>';return}
 if(G.fase==='suspense')suspense();else pintar();setInterval(latido,1000);addEventListener('resize',encaja);if(document.fonts)document.fonts.ready.then(encaja);
 addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();A();seguir()}});
}
function pintarRed(){const e=$('red');if(e)e.textContent=red&&red.vivo()?'':'Conectando…'}
let latidos=0;
function latido(){
 latidos++;const s=quedan();
 if(G.hasta){const n=$('tnum');if(n){n.textContent=s;n.classList.toggle('low',s<=5);$('tbar').style.width=s/segDe(G.juego)*100+'%'}
  if(s<=5&&s>0)tone(1200,.12,'square',.12);
  if(s<=0){G.hasta=0;buzz();sello('¡Tiempo!');cerrar()}}
 if(latidos%3===0){emitir();fichas()}
 if(G.fase==='jugar'||G.fase==='votar')comprobar();
 if(G.fase==='juicio'&&!vivo(G.j[G.d.juez]||{visto:0})&&dentro().length&&G.d.juez!==capitan()){G.d.juez=capitan();pintar();emitir()}/* el juez se ha ido: decide quien lleva el mando */
}
function sello(t){const d=document.createElement('div');d.className='timeup';d.innerHTML=`<b class="sello ${t.length>9?'largo':''}">${esc(t)}</b>`;document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}
/* lo que ven los móviles. Mientras la tele guarda un secreto (suspense, podio a medias) reciben
   la fase 'juicio' sin juez, que les dice que miren la tele, y el campo nuevo susp:1 */
const secreto=()=>G.fase==='suspense'||(G.fase==='podio'&&G.paso<3);
const faseMovil=()=>secreto()?'juicio':G.fase;
function emitir(){
 if(!red)return;G.v=Math.max(G.v+1,Date.now());guardar();const g=G.juego&&juego(G.juego);
 const eq=porEquipos()?equipos():[],sEq=p=>(eq.find(e=>e.i===p.e)||p).s;
 red.decir({t:'e',v:G.v,fase:faseMovil(),juego:G.juego,nombre:g?g.name:'',k:G.k,ronda:G.ronda,seg:quedan(),cap:capitan(),d:secreto()?{q:G.d.q}:G.d,susp:secreto()?1:0,rondas:rondas(),final:G.final?1:0,eq:eq.map(e=>({i:e.i,n:e.n,c:e.c,s:e.s})),
  js:lista().map(p=>({id:p.id,n:p.n,c:p.c,f:p.f,s:G.fase==='podio'&&!secreto()?sEq(p):p.s,si:p.s,e:p.e,racha:p.racha||0,on:vivo(p),ok:G.resp[p.id]!==undefined})),sig:textoSeguir()});
}
const acabado=()=>!disponibles().length;
function textoSeguir(){return {sala:lista().length>1?'¡Empezar!':'',ruleta:acabado()?'Ver el podio':'¡Girar la ruleta!',gira:'',cartel:'¡A jugar!',jugar:G.juego==='bicho'?'Pasar a votar':'Cerrar ya las respuestas',votar:'Cerrar la votación',juicio:'Dar los turrones',suspense:'Enseñar ya',reveal:G.ronda<rondas()?(ultima(G.ronda+1)?'A la última ronda':'Siguiente pregunta'):acabado()?'Ver el podio':'Ver clasificación',tabla:acabado()?'Ver el podio':'A la ruleta',podio:G.paso<3?'Enseñar ya':'Jugar otra vez'}[G.fase]||''}
const ultima=r=>r===rondas()&&acabado();
/* lo que llega de los móviles */
function oir(m){
 if(typeof m.id!=='string'||m.id.length>40)return;const p=G.j[m.id];
 if(m.t==='hola'){
  if(!p){const fu=G.fuera[m.id];if(fu&&fu.veto||G.orden.length>=16||!m.n)return;
   if(fu){delete G.fuera[m.id];fu.p.visto=Date.now();if(porEquipos())fu.p.e=equipoCorto();G.j[m.id]=fu.p;G.orden.push(m.id);if(G.fase==='sala')pintar();else{fichas();toast(fu.p.n+' ha vuelto')}panel();emitir();return}
   let n=String(m.n).trim().slice(0,14)||'Sin nombre',b=n,i=2;while(lista().some(x=>x.n.toLowerCase()===n.toLowerCase()))n=b.slice(0,11)+' '+i++;
   const usados=lista().map(x=>x.c);G.j[m.id]={id:m.id,n,c:COLORES.find(c=>!usados.includes(c))||COLORES[G.orden.length%COLORES.length],f:G.orden.length%4,s:0,e:porEquipos()?equipoCorto():0,visto:Date.now()};G.orden.push(m.id);ding();
   if(G.fase==='sala')pintar();else{fichas();toast(n+' se une a la partida')}panel();emitir();
  }else{const off=!vivo(p);p.visto=Date.now();if(off||m.ya)emitir();if(off)fichas()}
  return}
 if(!p)return;p.visto=Date.now();
 if(m.t==='adios'&&G.fase==='sala'){delete G.j[m.id];G.orden=G.orden.filter(x=>x!==m.id);pintar();emitir();return}
 if(m.t==='r'&&m.k===G.k&&(G.fase==='jugar'||G.fase==='votar'))responder(p,m.v);
 if(m.t==='otra'&&m.id===capitan()&&m.k===G.k)otra();
 if(m.t==='sig'&&m.id===capitan()&&m.k===G.k&&m.fase===faseMovil()){A();seguir()}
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
function fase(f){clearTimeout(cierre);clearTimeout(tPaso);cierre=0;G.fase=f;pintar();emitir()}
function seguir(){
 const f=G.fase;
 if(f==='sala')empezar();
 else if(f==='ruleta')disponibles().length?girar():podio();
 else if(f==='cartel')ronda();
 else if(f==='jugar'||f==='votar')cerrar();
 else if(f==='juicio')puntuarJuicio();
 else if(f==='suspense')revelar();
 else if(f==='reveal'){if(G.ronda<rondas())ronda();else if(acabado())podio();else irTabla()}
 else if(f==='tabla')disponibles().length?fase('ruleta'):podio();
 else if(f==='podio'){if(G.paso<3)pasoPodio(3);else revancha()}
}
function limpiar(){
 lista().forEach(p=>{p.s=p.racha=p.mx=p.gan=p.sub=0});Object.keys(G.fuera).forEach(i=>{if(!G.fuera[i].veto)delete G.fuera[i]});
 G.hechos=[];G.ant=null;G.mov={};G.final=false;G.nota='';G.juego='';G.ronda=0;G.d={};G.resp={};G.k=azar(4);
}
function empezar(){
 if(lista().length<2){toast('Hacen falta al menos 2 jugadores');return}
 if(!elegibles(lista().length).length){toast('Con '+lista().length+' jugadores hay que elegir algún juego más');return}
 if(porEquipos()&&equipos().length<2){toast('Hace falta gente en dos equipos');return}
 limpiar();music('intro');fase('ruleta');
}
/* otra partida con la misma gente y los mismos ajustes; quien se fue puede volver solo con abrir su móvil */
function revancha(){
 if(dentro().length>1){const fuera=lista().filter(p=>!vivo(p)).map(p=>p.id);fuera.forEach(i=>delete G.j[i]);G.orden=G.orden.filter(i=>G.j[i])}
 if(porEquipos()&&equipos().length<2)barajar();
 if(elegibles(lista().length).length)empezar();else aSala();
}
function aSala(){limpiar();music('ambiente');fase('sala')}
/* quitar a alguien: si ya se había ido, vuelve con sus turrones al abrir el móvil; si estaba, queda vetado */
function quitar(id){
 const p=G.j[id],d=G.d;if(!p)return;if(G.fase!=='sala'&&lista().length<=2){toast('Sois 2: si se va uno, no hay partida');return}
 G.fuera[id]={p,veto:vivo(p)};delete G.j[id];G.orden=G.orden.filter(i=>i!==id);delete G.resp[id];
 ['pts','res','votos'].forEach(c=>{if(d[c])delete d[c][id]});if(d.op)d.op=d.op.filter(o=>o.id!==id);if(d.juez===id)d.juez=capitan();
 toast(p.n+' sale de la partida');
 if((G.fase==='jugar'||G.fase==='votar')&&(d.prota===id||d.bicho===id)){G.fase='jugar';otra();return}
 if(G.fase!=='gira')pintar();emitir();if(G.fase==='jugar'||G.fase==='votar')comprobar();
}
function ajustar(k,v){
 const c=G.cfg;if(G.fase!=='sala')return;
 if(k==='juego'){const q=c.juegos.includes(v)?c.juegos.filter(j=>j!==v):[...c.juegos,v];if(!q.length){toast('Deja al menos un juego');return}c.juegos=q}
 if(k==='dur')c.dur=v;if(k==='ritmo')c.ritmo=v;
 if(k==='eq'){c.eq=+v;if(c.eq)barajar()}
 if(k==='todo'){G.cfg=cfgNormal()}
 tick();pintar();panel();emitir();
}
function girar(){
 if(girando)return;const l=disponibles(),n=l.length,a=360/n,i=Math.floor(Math.random()*n);girando=true;G.fase='gira';emitir();
 const b=$('spinbtn');if(b)b.disabled=true;
 giro+=2160+(((360-(i*a+a/2)+(Math.random()-.5)*a*.7)-giro%360)%360+360)%360;spinning=true;$('wheel').style.transform=`rotate(${giro}deg)`;spinTicks(n);
 setTimeout(()=>{girando=spinning=false;G.juego=l[i].id;G.hechos.push(l[i].id);G.ronda=0;G.d={};G.resp={};G.k=azar(4);fanfare();papelillos(120);fase('cartel')},quieto()?900:5700);
}
function otra(){if(G.fase!=='jugar')return;clearTimeout(cierre);cierre=0;G.ronda--;if(G.juego==='amigo')G.prota--;ronda()}
function ronda(){
 const g=G.juego;G.ronda++;G.final=false;G.final=ultima(G.ronda);G.nota='';G.k=azar(4);G.resp={};G.d={};G.it=null;const js=dentro().length?dentro():lista();
 if(g==='time'){G.it=Preguntas.foto();G.d={img:G.it.img}}
 if(g==='cerca'){G.it=Preguntas.cerca();G.d={q:G.it.q}}
 if(g==='amigo'){const p=js[G.prota++%js.length];G.d={q:Preguntas.amigo().replace(/@/g,p.n),prota:p.id}}
 if(g==='reto')G.d={q:Preguntas.reto()};
 if(g==='quien')G.d={q:Preguntas.quien()};
 if(g==='bicho'){const c=js.filter(p=>p.id!==G.bichoAnt),b=(c.length?c:js)[Math.floor(Math.random()*(c.length||js.length))];G.bichoAnt=b.id;G.d={pal:Preguntas.bicho(),bicho:b.id,empieza:js[Math.floor(Math.random()*js.length)].n}}
 G.hasta=Date.now()+segDe(g)*1000;music('tension');fase('jugar');if(G.final){sello('¡Turrones dobles!');fanfare()}
}
const da=(pts,id,n)=>{if(n){pts[id]=(pts[id]||0)+n}};
function premios(l){/* l: [{id,x}] cuanto mayor x, mejor; los empates cobran lo mismo */
 const pts={};l.sort((a,b)=>b.x-a.x);l.forEach(o=>{const pos=l.filter(q=>q.x>o.x).length;if(pos<3&&(l.length<2||pos<l.length-1))da(pts,o.id,3-pos)});return pts}
const limpio=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(el|la|los|las|un|una)\s+/,'').replace(/[^a-z0-9]/g,'').replace(/(es|s)$/,'');
function cerrar(){
 G.hasta=0;const g=G.juego,R=G.resp;let ids=Object.keys(R).filter(i=>G.j[i]);music('ambiente');
 if(g==='bicho'&&G.fase==='jugar'){G.resp={};G.hasta=0;fase('votar');return}
 if(g==='time'){const res={};ids.forEach(i=>{const r=R[i],d=km(r.lat,r.lon,G.it.lat,G.it.lon),dy=Math.abs(r.y-G.it.a);res[i]={...r,km:Math.round(d),dy,col:G.j[i].c,x:Math.round(5000*Math.exp(-d/1500))+Math.round(5000*Math.max(0,1-dy/40))}});
  G.d.res=res;G.d.sol=G.it.a+', '+G.it.q;repartir(premios(ids.map(i=>({id:i,x:res[i].x}))));return}
 if(g==='cerca'){const pts=premios(ids.map(i=>({id:i,x:-Math.abs(R[i]-G.it.a)})));ids.forEach(i=>{if(R[i]===G.it.a)da(pts,i,1)});G.d.sol=fmt(G.it.a);G.d.res={...R};repartir(pts);return}
 if(g==='quien'||g==='bicho')ids=ids.filter(i=>G.j[R[i]]);
 if(g==='quien'){const m={};ids.forEach(i=>m[R[i]]=(m[R[i]]||0)+1);const mx=Math.max(0,...Object.values(m)),pts={};ids.forEach(i=>{if(m[R[i]]===mx)da(pts,i,2)});G.d.votos=m;G.d.sol=Object.keys(m).filter(i=>m[i]===mx).map(i=>G.j[i].n).join(' y ')||'Nadie ha votado';repartir(pts);return}
 if(g==='bicho'){const m={};ids.forEach(i=>m[R[i]]=(m[R[i]]||0)+1);const b=G.d.bicho,mx=Math.max(0,...Object.values(m)),top=Object.keys(m).filter(i=>m[i]===mx),caza=top.length===1&&top[0]===b,pts={};
  ids.forEach(i=>{if(i!==b&&R[i]===b)da(pts,i,caza?2:1)});if(!caza)da(pts,b,3);G.d.votos=m;G.d.caza=caza;G.d.sol=caza?'¡Cazado! Era '+G.j[b].n:'El bicho escapa: era '+G.j[b].n;repartir(pts);return}
 if(g==='amigo'){const p=G.d.prota;G.d.verdad=R[p]||'';G.d.juez=G.j[p]&&vivo(G.j[p])?p:capitan();G.d.op=ids.filter(i=>i!==p).map(i=>({id:i,tx:R[i],si:!!R[p]&&limpio(R[i])===limpio(R[p])}))}
 if(g==='reto'){const n={};ids.forEach(i=>new Set(R[i].map(limpio)).forEach(w=>n[w]=(n[w]||0)+1));G.d.juez=capitan();G.d.op=ids.map(i=>{const ya=new Set();return{id:i,items:R[i].map(tx=>{const w=limpio(tx),rep=n[w]>1||ya.has(w);ya.add(w);return{tx,rep}})}})}
 if(!G.d.op.length)repartir({});else fase('juicio');
}
const validas=o=>o.items.filter(x=>!x.rep&&!x.no).length;
function puntuarJuicio(){let pts={};
 if(G.juego==='amigo'){G.d.op.forEach(o=>{if(o.si)da(pts,o.id,2)});if(Object.keys(pts).length)da(pts,G.d.prota,1)}
 else{pts=premios(G.d.op.map(o=>({id:o.id,x:validas(o)})));G.d.op.forEach(o=>{if(!validas(o))delete pts[o.id]})}
 repartir(pts)}
/* revelación por pasos: primero lo que habéis dicho, luego redoble, y al final la respuesta */
const CON_SUSPENSE=['time','cerca','quien','bicho'];
function repartir(pts){
 if(G.final)Object.keys(pts).forEach(i=>pts[i]*=2);G.d.pts=pts;
 if(CON_SUSPENSE.includes(G.juego)&&Object.keys(G.d.res||G.d.votos||{}).length)suspense();else revelar();
}
function suspense(){
 G.paso=1;fase('suspense');const n=Math.min(8,Object.keys(G.d.res||G.d.votos).length);for(let i=0;i<n;i++)tone(520+i*60,.08,'square',.06,.35+i*.22);
 tPaso=setTimeout(()=>{G.paso=2;const s=document.querySelector('.hoja.susp');if(s)s.classList.add('redoble');const c=$('intriga');if(c)c.textContent=intriga();drumroll(1.9);tPaso=setTimeout(revelar,2000)},1700+n*220);
}
const intriga=()=>({time:['Esto habéis marcado','Y la foto es de…'],cerca:['Esto habéis dicho','Y la respuesta es…'],quien:['La urna está abierta','Y la mayoría señala a…'],bicho:['Los votos, sobre la mesa','El bicho raro era…']}[G.juego]||['',''])[G.paso>1?1:0];
function revelar(){
 if(G.fase==='reveal')return;const pts=G.d.pts,lider=()=>{const l=clasif();return l.length&&l[0].s?l.filter(x=>x.s===l[0].s):[]},antes=lider().map(x=>x.id),mx=Math.max(0,...Object.values(pts));
 lista().forEach(p=>{const n=pts[p.id]||0;p.s+=n;p.racha=n?(p.racha||0)+1:0;p.mx=Math.max(p.mx||0,p.racha);if(n&&n===mx)p.gan=(p.gan||0)+1});
 const l=lider(),r=lista().slice().sort((a,b)=>b.racha-a.racha)[0];
 G.nota=!Object.keys(pts).length?'Esta ronda no reparte turrones.':G.final?'':l.length===1&&!antes.includes(l[0].id)?l[0].n+' se pone en cabeza.':r&&r.racha>2?r.n+' lleva '+r.racha+' rondas seguidas sumando.':'';
 G.hasta=0;fase('reveal');
 if(Object.keys(pts).length){fanfare();papelillos(G.final?300:160)}else buzz();
 const el=$('cuenta');if(el&&!quieto()){const a=G.it.a,de=G.juego==='time'?a-60:0,t0=performance.now(),pinta=v=>el.textContent=G.juego==='time'?v:fmt(v);(function f(t){const q=Math.max(0,Math.min(1,(t-t0)/1600));pinta(Math.round(de+(a-de)*(1-(1-q)**3)));if(q<1&&el.isConnected)requestAnimationFrame(f)})(t0);setTimeout(()=>pinta(a),1700)}
}
/* clasificación entre juegos: guarda el puesto anterior para enseñar quién sube */
function irTabla(){
 const l=clasif(),a=G.ant||{};G.mov={};
 l.forEach((x,i)=>{const v=a[x.id],p=puestoEn(l,x);G.mov[x.id]=v?{de:v.s,i:v.i,sube:v.p-p}:{de:0,i,sube:0};if(v&&!porEquipos())x.js[0].sub=Math.max(x.js[0].sub||0,v.p-p)});
 G.ant=Object.fromEntries(l.map((x,i)=>[x.id,{s:x.s,i,p:puestoEn(l,x)}]));fase('tabla');
}
/* podio: tercero, segundo, redoble y ganador */
function podio(){
 music('tension');G.paso=0;fase('podio');const hay=clasif().length;
 tPaso=setTimeout(()=>pasoPodio(hay>2?1:2),hay>2?1500:900);
}
function pasoPodio(n){
 clearTimeout(tPaso);G.paso=n;const s=document.querySelector('.podium');
 if(n<3){if(s)s.dataset.paso=n;hit(0,.6,.3,300);tone(90,.4,'sine',.4);if(n===2)drumroll(2.6);tPaso=setTimeout(()=>pasoPodio(n+1),n===2?2700:1900);guardar();return}
 fase('podio');music('intro',true);fanfare();papelillos(320);[1500,3200,5200].forEach(t=>setTimeout(()=>{if(G.fase==='podio')papelillos(180)},t));
}
/* ---- pantallas ---- */


function fichas(){
 const f=$('fichas'),q=['ruleta','gira','cartel','jugar','votar','juicio','suspense','reveal'].includes(G.fase);f.hidden=!q;if(!q)return;
 const resp=G.fase==='votar'||(G.fase==='jugar'&&G.juego!=='bicho'),l=lista(),mx=Math.max(1,...l.map(p=>p.s)),oculto=G.final;if(porEquipos())l.sort((a,b)=>a.e-b.e);
 f.classList.toggle('muchos',l.length>4);f.style.setProperty('--col',l.length>6?Math.ceil(l.length/2):l.length);
 const h=l.map(p=>`<div class="fi ${vivo(p)?'':'off'} ${resp&&G.resp[p.id]!==undefined?'ok':''} ${porEquipos()?'eq':''}" data-t="gente" style="--c:${p.c};--e:${(EQUIPOS[p.e]||{}).c}">${caraSVG(p.f,p.c)}<span>${p.s===mx&&!oculto?CORONA:''}${esc(p.n)}</span><b>${oculto?'?':p.s}</b>${G.fase==='reveal'&&G.d.pts&&G.d.pts[p.id]?`<i>+${G.d.pts[p.id]}</i>`:''}</div>`).join('');
 if(f.dataset.k!==G.k+G.fase||f.h!==h){f.dataset.k=G.k+G.fase;f.h=h;f.innerHTML=h}/* sin repintar en balde: el «+3» solo salta una vez */
}
const marcaEq=()=>porEquipos()&&!G.final?`<span class="meq">${equipos().map(e=>`<b style="--c:${e.c}">${e.n} <i>${e.s}</i></b>`).join('')}</span>`:'';
const cab=(t,x)=>`<div class="ghead"><h2>${esc(t)}</h2>${x?'':marcaEq()}<span class="note">${x||(G.final?'<b class="dobles">Última ronda: turrones dobles</b>':`Ronda ${G.ronda} de ${rondas()}`)}</span></div>`;
const pie=t=>`<div class="pie">${t}${textoSeguir()?`<button class="btn big red" data-t="sig">${esc(textoSeguir())}</button>`:''}</div>`;
const reloj=()=>`<div class="timer"><div class="tnum" id="tnum">${quedan()}</div><div class="tbar"><i id="tbar" style="width:${quedan()/segDe(G.juego)*100}%"></i></div></div>`;
/* sala: ajustes a la vista y panel con el resto */
const opciones=(k,o,v)=>`<div class="seg" role="group">${o.map(([id,t])=>`<button data-aj="${k}:${id}" class="${String(v)===String(id)?'on':''}" aria-pressed="${String(v)===String(id)}">${t}</button>`).join('')}</div>`;
const deDur=()=>opciones('dur',Object.entries(DURACION).map(([i,o])=>[i,o.t]),G.cfg.dur),deEq=()=>opciones('eq',[[0,'Sin equipos'],[2,'2'],[3,'3'],[4,'4']],G.cfg.eq);
function resumen(){const n=lista().length,l=elegibles(n<2?9:n),j=Math.min(l.length,DURACION[G.cfg.dur].j);if(!j)return 'Con '+n+' jugadores no hay juegos elegidos';
 const s=l.reduce((a,g)=>a+segDe(g.id)*.6+25,0)/l.length,m=Math.max(5,Math.round(j*(35+s*rondas())/300)*5);return `${j===1?'1 juego':j+' juegos'} de ${rondas()} rondas, unos ${m} min`}
const mesaEq=()=>`<div class="eqs" style="--n:${G.cfg.eq}">${EQUIPOS.slice(0,G.cfg.eq).map((e,i)=>`<div class="eq" style="--c:${e.c}"><h3>${e.n}</h3>${lista().filter(p=>p.e===i).map(p=>`<button data-h="equipo" data-id="${esc(p.id)}" title="Cambiar de equipo">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b></button>`).join('')||'<p class="note">Vacío</p>'}</div>`).join('')}</div>`;
let panelDe='';
function abrirPanel(q){panelDe=q;panel(1)}
function panel(abre){
 let d=$('pand');if(!d){if(!abre)return;d=document.createElement('dialog');d.id='pand';document.body.appendChild(d)}if(!abre&&!d.open)return;
 const fuera=Object.values(G.fuera).filter(x=>x.veto);
 d.innerHTML=panelDe==='gente'?`<h2>Jugadores</h2><p>Quita a quien se haya ido. Si vuelve a abrir su móvil, recupera su sitio y sus turrones. Quien siga conectado se queda fuera hasta que lo readmitas.</p><ul>${lista().map(p=>`<li>${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b><span>${vivo(p)?'Conectado':'Se ha ido'}</span><button class="btn sm ${vivo(p)?'ghost':'red'}" data-h="quitar" data-id="${esc(p.id)}" aria-label="Quitar a ${esc(p.n)}">Quitar</button></li>`).join('')||'<li>Todavía no ha entrado nadie.</li>'}${fuera.map(x=>`<li class="veto">${caraSVG(x.p.f,x.p.c)}<b>${esc(x.p.n)}</b><span>Fuera</span><button class="btn sm" data-h="volver" data-id="${esc(x.p.id)}" aria-label="Readmitir a ${esc(x.p.n)}">Readmitir</button></li>`).join('')}</ul><div class="row"><button class="btn" data-h="fin">Listo</button></div>`
  :`<h2>Partida a medida</h2><h3>Juegos</h3><div class="jgs">${JUEGOS.map(j=>{const si=G.cfg.juegos.includes(j.id);return `<button data-aj="juego:${j.id}" class="${si?'on':''}" aria-pressed="${si}">${DIB[j.id]()}<b>${esc(j.name)}</b><span>${si?'Entra':'Fuera'}${j.min>2?', desde '+j.min+' jugadores':''}</span></button>`}).join('')}</div><div class="dosc"><div><h3>Tiempo para responder</h3>${opciones('ritmo',Object.entries(RITMO).map(([i,o])=>[i,o.t]),G.cfg.ritmo)}</div><div><h3>Duración</h3>${deDur()}</div></div><p>${resumen()}. La última ronda vale el doble.</p><div class="row"><button class="btn ghost" data-aj="todo:1">Volver a lo normal</button><button class="btn" data-h="fin">Listo</button></div>`;
 if(!d.open)d.showModal();
}
/* la letra del centro, tan grande como quepa entera */
function encaja(){
 const c=document.querySelector('.centro');if(!c||innerWidth<=860)return;
 const cabe=()=>{const k=c.firstElementChild;if(!k)return true;
  if(c.classList.contains('tabla'))return [...c.children].every(x=>x.offsetTop>=-1&&x.offsetTop+x.offsetHeight<=c.clientHeight+1&&x.scrollHeight<=x.clientHeight+3);
  const e=k.classList.contains('card')?k:c;return [...(e===k?k.children:k.classList.contains('revt')?k.children:[k])].every(x=>(e===k?x.offsetTop>=4&&x.offsetTop+x.offsetHeight<=k.clientHeight-4:x.offsetHeight<=c.clientHeight))};
 let z=1.3;c.style.setProperty('--z',z);while(z>.45&&!cabe()){z-=.05;c.style.setProperty('--z',z.toFixed(2))}
}
const enlace=()=>location.href.split('#')[0]+'#'+G.codigo;
function pintar(){
 const a=$('app'),f=G.fase,g=G.juego&&juego(G.juego),d=G.d,n=i=>esc((G.j[i]||{}).n||'');let h='';
 if(f==='sala')h=`<section class="hoja sala"><h1>${cut('El cuñado sabelotodo')}</h1><div class="salag"><div class="entra"><div class="qrbox" id="qr"></div><div><p class="q">Escanead con el móvil</p><p class="note">o entrad en <b>${esc(location.host+location.pathname.replace(/index\.html$/,''))}</b> y poned este código</p><div class="codigo" aria-label="${G.codigo}">${[...G.codigo].map(c=>`<b>${c}</b>`).join('')}</div><p class="status" id="red"></p></div></div>
  <div><div class="mesat"><h2>${lista().length?(lista().length===1?'1 en la mesa':lista().length+' en la mesa'):'Esperando a la familia'}</h2>${porEquipos()&&lista().length>1?'<button class="btn sm ghost" data-h="baraja">Barajar equipos</button>':''}</div>${porEquipos()&&lista().length?mesaEq():`<div class="mesa ${lista().length>9?'llena':''}">${lista().map(p=>`<div class="silla" style="--c:${p.c}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b></div>`).join('')||'<p class="note vacia">Según entréis, vuestro retrato saldrá aquí.</p>'}</div>`}</div></div><div class="ajus">${deDur()}${deEq()}<button class="btn sm ghost" data-t="ajustes">Juegos y tiempo</button><span class="note">${resumen()}</span></div>${pie(`<span class="note">${lista().length<2?'<b>Hacen falta 2 jugadores para empezar.</b>':porEquipos()?'Tocad un nombre para cambiarlo de equipo.'+(desiguales()?' Con menos gente, los turrones cuentan en proporción.':''):lista().length<3?'Con 3 o más se abren todos los juegos.':'El primero en entrar lleva el mando en su móvil.'}</span>${lista().length?'<button class="btn sm ghost" data-t="gente">Jugadores</button>':''}<button class="btn sm ghost" data-mus="1">Música</button>`)}</section>`;
 if(f==='ruleta'||f==='gira'){const l=disponibles();h=`<section class="hoja rul"><div class="wheelbox">${l.length?`<svg class="pointer" viewBox="0 0 40 46"><path d="M4 3h32l-4 18-12 24L8 21Z" fill="#a8261c" stroke="#221c15" stroke-width="3" stroke-linejoin="round"/></svg><div class="wheel" id="wheel" style="transform:rotate(${giro}deg)">${wheelSVG(l)}</div>`:''}</div><div><h2>La ruleta de la suerte</h2><p class="q2">${(q=>q===1?'Último juego: la ronda final vale doble':'Quedan '+q+' juegos')(Math.min(l.length,DURACION[G.cfg.dur].j-G.hechos.length))}</p><button class="btn big red" id="spinbtn" data-t="sig">${esc(textoSeguir())}</button><p class="note">También puede girarla ${n(capitan())} desde su móvil.</p><p class="row"><button class="btn sm ghost" data-mus="1">Música</button><button class="btn sm ghost" data-t="gente">Jugadores</button>${G.hechos.length?'<button class="btn sm ghost" data-t="fin">Acabar e ir al podio</button>':''}</p></div></section>`}
 if(f==='cartel')h=`<section class="hoja cartel"><div class="ill">${DIB[g.id]()}</div><div><div class="titj">${cut(g.name)}</div><ol class="pasos">${g.pasos.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${pie('')}</div></section>`;
 if(f==='jugar'){
  let c='';
  if(g.id==='time')c=`<div class="tgw"><img src="${esc(d.img)}" alt="Foto: ¿dónde y cuándo se hizo?"></div>`;
  if(g.id==='cerca'||g.id==='quien')c=`<div class="card"><div class="q">${esc(d.q)}</div><p class="note">${g.id==='cerca'?'Escribid vuestra cifra en el móvil':'Votad en secreto desde el móvil'}</p></div>`;
  if(g.id==='amigo'){const p=G.j[d.prota]||lista()[0];c=`<div class="card"><div class="prota">${caraSVG(p.f,p.c)}<span>Protagonista de la ronda<b>${esc(p.n)}</b></span></div><div class="q">${esc(d.q)}</div><p class="note">${esc(p.n)} contesta la verdad. El resto, lo que creéis que dirá.</p></div>`}
  if(g.id==='reto')c=`<div class="card"><p class="note">Escribid 5…</p><div class="ans">${esc(d.q)}</div><p class="note">Lo que repita otro no cuenta</p></div>`;
  if(g.id==='bicho')c=`<div class="card"><div class="q">Mirad vuestra palabra en el móvil. ¡Que nadie la vea!</div><p class="q2">Empieza <b>${esc(d.empieza)}</b> y seguís hacia la derecha: una pista cada uno, en voz alta.</p></div>`;
  h=`<section class="hoja juego">${cab(g.name)}<div class="centro">${c}</div>${reloj()}<button class="btn sm ghost otra" data-t="otra">Cambiar pregunta</button></section>`}
 if(f==='votar')h=`<section class="hoja juego">${cab(g.name)}<div class="centro"><div class="card"><div class="q">¿Quién es el bicho raro?</div><p class="note">Votad en secreto desde el móvil</p></div></div></section>`;
 if(f==='juicio')h=`<section class="hoja juego">${cab(g.name)}<div class="centro"><div class="card"><div class="q2">${esc(d.q)}</div>${g.id==='amigo'?`<div class="ans">${esc(d.verdad||'Que lo diga en voz alta')}</div>`:''}<div id="jui"></div></div></div>${pie(`<span class="note">${n(d.juez)} ${g.id==='amigo'?'marca en su móvil quién ha acertado':'puede tachar en su móvil lo que no valga'}</span>`)}</section>`;
 if(f==='reveal'||f==='suspense'){
  let c='';const tap=f==='suspense',ent=o=>Object.entries(o),v=x=>x===1?'1 voto':x+' votos';
  if(g.id==='time'){const r=ent(d.res);if(!tap)r.sort((a,b)=>b[1].x-a[1].x);c=`<div class="revt ${tap?'tapado':''}"><div><div class="tgw"><img src="${esc(d.img)}" alt=""></div><div class="ans" ${tap?'':'id="cuenta"'}>${tap?'¿?':G.it.a}</div><p class="q2">${tap?intriga():esc(G.it.q)}</p>${tap?'':`<p class="cred">Foto: ${esc(G.it.c)} · Wikimedia Commons</p>`}</div><div>${revealMap(G.it,d.res)}<div class="filas">${r.slice(0,8).map(([i,r],k)=>fila(i,tap?r.y:`${r.y} · ${fmt(r.km)}\u00a0km`,tap,k)).join('')}</div></div></div>`}
  if(g.id==='cerca'){const r=ent(d.res).sort((a,b)=>tap?a[1]-b[1]:Math.abs(a[1]-G.it.a)-Math.abs(b[1]-G.it.a));c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans" ${tap?'':'id="cuenta"'}>${tap?'¿?':d.sol}</div>${!tap&&G.it.n?`<p class="note">${esc(G.it.n)}</p>`:''}<div class="filas">${r.slice(0,12).map(([i,v],k)=>fila(i,fmt(v),tap,k)).join('')}</div></div>`}
  if(g.id==='quien'||g.id==='bicho'){const r=ent(d.votos).sort((a,b)=>b[1]-a[1]);c=`<div class="card"><div class="q2">${g.id==='quien'?esc(d.q):tap?'¿A quién habéis señalado?':'La palabra era «'+esc(d.pal)+'»'}</div><div class="ans m" ${tap?'id="intriga"':''}>${tap?intriga():esc(d.sol)}</div><div class="filas">${r.slice(0,12).map(([i,x],k)=>tap&&g.id==='quien'?`<div class="fl anonimo" style="--c:var(--ink);--i:${k}"><b>¿Quién?</b><span>${v(x)}</span></div>`:fila(i,v(x),1,k)).join('')}</div></div>`}
  if(g.id==='amigo')c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.verdad||'')}</div><div class="filas">${(d.op||[]).map((o,k)=>fila(o.id,o.tx,0,k)).join('')}</div></div>`;
  if(g.id==='reto')c=`<div class="card"><div class="q2">${esc(d.q)}</div><div class="filas">${(d.op||[]).slice().sort((a,b)=>validas(b)-validas(a)).map((o,k)=>fila(o.id,validas(o)===1?'1 válida':validas(o)+' válidas',0,k)).join('')}</div></div>`;
  h=`<section class="hoja juego ${tap?'susp':'rev'}">${cab(g.name)}<div class="centro">${c}</div>${pie(tap?'':`<span class="note nota">${esc(G.nota)}</span>`)}</section>`}
 if(f==='tabla'){const l=clasif(),mx=Math.max(1,...l.map(x=>x.s)),mv=x=>G.mov[x.id]||{de:0,i:0,sube:0},sm=Math.max(...l.map(x=>mv(x).sube));
  h=`<section class="hoja juego">${cab('Así va la noche',G.hechos.length===1?'1 juego disputado':G.hechos.length+' juegos disputados')}<div class="centro tabla ${l.length>6?'dos':''} ${porEquipos()?'deeq':''}" style="--f:${Math.ceil(l.length/2)}">${l.map((x,i)=>{const m=mv(x),r=x.js.length===1&&!porEquipos()?x.js[0].racha||0:0;return `<div class="tf" style="--c:${x.c};--m:${m.i-i};--de:${m.de/Math.max(1,x.s)}"><b>${puestoEn(l,x)}</b><div class="cs">${x.js.slice(0,porEquipos()?4:1).map(p=>caraSVG(p.f,p.c)).join('')}</div><div class="tn2"><span>${esc(x.n)}</span>${m.sube>0?`<em class="est">${m.sube>1&&m.sube===sm?'¡Remontada! ':''}Sube ${m.sube}</em>`:''}${r>2?`<em class="est racha">Racha de ${r}</em>`:''}<div class="barra">${x.s?`<i style="width:${x.s/mx*100}%"></i>`:''}</div>${porEquipos()?`<p>${x.js.slice().sort((a,b)=>b.s-a.s).map(p=>esc(p.n)+'\u00a0'+p.s).join(' · ')}</p>`:''}</div><b>${x.s}</b></div>`}).join('')}</div>${pie('<button class="btn sm ghost" data-t="gente">Jugadores</button>')}</section>`}
 if(f==='podio'){const r=clasif(),w=r.filter(x=>x.s===r[0].s),t=r.slice(0,3),o=t.length>2?[t[1],t[0],t[2]]:[t[1],t[0]].filter(Boolean),al={1:100,2:72,3:50},fin=G.paso>2;
  h=`<section class="podium hojap ${r.length>3?'lleno':''}" data-paso="${G.paso}"><div class="fecha"><span>Última hora</span><span>${hoy()}</span><span>Edición especial</span></div><h2>${!fin?'Y la noche es para…':w.length>1?'¡Empate en lo más alto!':'¡Victoria para '+esc(w[0].n)+'!'}</h2><div class="pod">${o.map(x=>{const q=puestoEn(r,x);return `<div class="col c${q}" style="--c:${x.c};--k:#f9f1dc"><div class="ret">${q===1?CORONA:''}<div class="cs">${x.js.slice(0,6).map(p=>caraSVG(p.f,p.c)).join('')}</div></div><div class="tn">${esc(x.n)}</div><div class="hue"><div class="blk" style="height:${al[q]}%"><b>${q}º</b><span>${x.s} ${x.s===1?'turrón':'turrones'}</span></div></div></div>`}).join('')}</div>${r.length>3?`<p class="resto">${r.slice(3).map(x=>`<span>${puestoEn(r,x)}º ${esc(x.n)} (${x.s})</span>`).join('')}</p>`:''}${menciones()}${pie(fin?'<button class="btn sm ghost" data-t="gente">Jugadores</button><button class="btn sm ghost" data-t="sala">Cambiar juegos o equipos</button>':'')}</section>`}
 a.innerHTML=h;fichas();encaja();pintarRed();if(f==='sala')new QRCode($('qr'),{text:enlace(),width:420,height:420,colorDark:'#221c15',colorLight:'#ffffff'});if(f==='juicio')juicioTele();
}
function menciones(){
 const l=lista(),top=(c,min)=>{const m=Math.max(0,...l.map(p=>p[c]||0));return m<min?null:{m,q:l.filter(p=>p[c]===m).slice(0,2).map(p=>esc(p.n)).join(' y ')}},o=[];let x;
 if(porEquipos()&&(x=top('s',1)))o.push(['Mejor firma',x.q,x.m===1?'1 turrón':x.m+' turrones']);
 if(x=top('mx',3))o.push(['Mejor racha',x.q,x.m+' rondas seguidas']);
 if(x=top('sub',2))o.push(['La remontada',x.q,x.m+' puestos arriba']);
 if(x=top('gan',2))o.push(['Más rondas ganadas',x.q,x.m+' rondas']);
 return o.length?`<div class="menc">${o.slice(0,3).map(m=>`<div><span>${m[0]}: ${m[2]}</span><b>${m[1]}</b></div>`).join('')}</div>`:''}
function fila(i,tx,plano,k){const p=G.j[i],n=!plano&&G.d.pts&&G.d.pts[i];return p?`<div class="fl ${n?'gana':''} ${String(tx).length>22?'largo':''}" style="--c:${p.c};--i:${k||0}"><b>${esc(p.n)}</b><span>${esc(tx)}</span>${n?`<i>+${n}</i>`:''}</div>`:''}
function juicioTele(){const e=$('jui');if(!e)return;e.innerHTML=`<div class="filas">${G.d.op.map(o=>{const p=G.j[o.id];return `<div class="fl ${o.si?'si':''} ${o.items||o.tx.length>22?'largo':''}" style="--c:${p.c}"><b>${esc(p.n)}</b><span>${o.items?(o.items.map(x=>x.rep||x.no?`<s>${esc(x.tx)}</s>`:esc(x.tx)).join(', ')||'En blanco'):esc(o.tx)}</span>${o.items?`<i>${validas(o)}</i>`:o.si?'<i>✓</i>':''}</div>`}).join('')}</div>`;encaja()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-t],[data-aj],[data-h]');if(!b||!G)return;A();const {t,aj,h,id}=b.dataset,tecla=b.matches('button:focus-visible'),sel=aj?`[data-aj="${aj}"]`:'',caja=b.closest('dialog')||$('app');
 if(t==='sig')seguir();if(t==='otra')otra();if(t==='fin')podio();if(t==='sala')aSala();if(t==='gente'||t==='ajustes')abrirPanel(t);
 if(aj)ajustar(...aj.split(':'));
 if(h==='fin')$('pand').close();
 if(h==='quitar'){quitar(id);panel()}
 if(h==='volver'){G.fuera[id].veto=false;toast(G.fuera[id].p.n+' puede volver');panel();emitir()}
 if(h==='baraja'){barajar();tick();pintar();emitir()}
 if(h==='equipo'&&G.j[id]){G.j[id].e=((G.j[id].e||0)+1)%G.cfg.eq;tick();pintar();emitir()}
 if(tecla&&sel){const n=caja.querySelector(sel);if(n)n.focus()}
});
