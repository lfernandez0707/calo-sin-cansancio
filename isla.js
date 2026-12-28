/* ================= LA ISLA DEL TURRÓN: un modo de la partida normal, con tablero, dado y minijuegos =================
   Usa la sala, los equipos, los móviles y los JUEGOS de siempre: aquí solo están el tablero y sus pasos. Las reglas, en isla-motor.js.
   Hay una fase nueva, «isla». Todo lo suyo vive en G.isla (el estado del motor y unos campos más), así que la tele se puede recargar.
   tele.js, movil.js y pasar.js solo llaman a Isla en unas pocas líneas. Entre minijuegos no hay ruleta ni tabla: fase() lo desvía aquí.
   Una ficha es lo mismo que una fila de clasif(): 'e0' por equipos, y si no, el identificador del jugador o de su equipo.
   A los móviles solo les llega paraMovil(): nunca la respuesta de la pregunta (G.isla.preg.a) ni su explicación (n), que en el atajo salen solo en la tele al acabar. */
const Isla=(()=>{
 const I=IslaMotor,rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
 const on=()=>typeof G!=='undefined'&&!!G&&!!G.cfg.isla,va=()=>typeof G!=='undefined'&&!!G&&!!G.isla,aqui=()=>va()&&G.fase==='isla';
 const NOMBRE='La isla del turrón',QUIETO=['mapa','orden','pronos','cima'];/* pasos en los que no le toca a nadie */

 /* ================= FICHAS ================= */
 const suelto=()=>!porEquipos();
 /* sueltos: quien llega con las cuatro fichas ya puestas acompaña a una de ellas (con) */
 const suyos=id=>porEquipos()?lista().filter(p=>'e'+p.e===id):lista().filter(p=>p.id===id||(G.isla.con||{})[p.id]===id);
 const fichaDe=p=>porEquipos()?'e'+p.e:I.de(G.isla,p.id)?p.id:(G.isla.con||{})[p.id]||'';
 function quien(id){const js=suyos(id),e=porEquipos()&&EQUIPOS[+id.slice(1)],p=G.j[id]||js[0];return e?{n:e.n,c:e.c,js}:{n:p?p.n:'Nadie',c:p?p.c:'#574a37',js}}
 const nom=id=>esc(quien(id).n);
 const caras=id=>{const x=quien(id);return unMovil()&&x.js[0]&&(x.js[0].m||[]).length?x.js[0].m.map(m=>[m.f,x.c]):x.js.map(p=>[p.f,p.c])};
 const clasifica=()=>G.isla.f.map(f=>{const x=quien(f.id);return{id:f.id,n:x.n,c:x.c,s:f.pos,gan:x.js.reduce((a,p)=>a+p.s,0),js:x.js.length?x.js:[{f:0,c:x.c,n:x.n,s:0,id:''}]}}).sort((a,b)=>b.s-a.s||b.gan-a.gan);
 /* gente que llega o se va con la partida en marcha */
 function pon(){
  const s=G.isla;if(s.paso==='cima')return false;let c=0;
  if(porEquipos())equipos().forEach(e=>{if(I.mete(s,'e'+e.i))c=1});
  else{s.con=s.con||{};lista().forEach(p=>{if(I.de(s,p.id)||I.de(s,s.con[p.id]))return;if(I.mete(s,p.id))delete s.con[p.id];else s.con[p.id]=s.f.slice().sort((a,b)=>a.pos-b.pos)[0].id;c=1})}
  s.f.slice().forEach(f=>{if(!suyos(f.id).length){
    I.saca(s,f.id);c=1;/* si se ha ido alguien suelto, quien le acompañaba busca sitio en la siguiente pasada */}});
  return !!c}
 function cambiaId(v,n){const s=G.isla;if(!s)return;const t=JSON.stringify(s).split(JSON.stringify(v)).join(JSON.stringify(n)).split('\\"'+v+'\\"').join('\\"'+n+'\\"');G.isla=JSON.parse(t)}

 /* ================= QUÉ JUEGO VALE PARA QUÉ =================
    La tabla. Un juego nuevo se apunta aquí o, mejor, lleva el campo «isla» en su JUEGOS.push, que manda sobre la tabla:
     'todos'    ronda normal: compiten todas las fichas a la vez y cada una saca un puesto (con turrones por persona en G.d.pts)
     'equipos'  lo mismo, pero solo si se juega por equipos
     'duelo'    casilla de duelo: dos fichas, una contra otra. Tiene que preguntar a Isla.duelistas() quiénes son
     'contra'   casilla de uno contra todos: una ficha contra las demás
     ''         no sale en la isla
    Los de cara a cara que no estén aquí entran solos en los duelos si son de dos bandos (res: equipos o repartir). */
 const TABLA={
  cerca:'todos',time:'todos',reto:'todos',crono:'todos',porc:'todos',precio:'todos',linea:'todos',pesa:'todos',todo:'todos',bomba:'todos',letras:'todos',
  busca:'equipos',/* sin equipos, alguien hace de juez y no compite */
  rosco:'duelo',maletin:'duelo',c_maletines:'duelo',c_robar:'duelo',c_sinreir:'duelo',c_suena:'duelo',c_torre:'duelo',c_mimica:'duelo',
  c_quiensoy:'duelo',c_cinco:'duelo',c_telepatia:'duelo',
  /* fuera de la isla, por ser cuestión de gustos o de convencer: aquí solo hay juegos en los que se acierta o se falla. Sin «trola» no hay casilla de uno contra todos */
  quien:'',dibujo:'',cuela:'',trola:'',c_anuncio:'',c_doblaje:'',c_palabra:'',c_espejo:'',c_cancion:'',c_objeto:'',c_labios:'',
  bicho:'',/* caer en la casilla delataría quién es el impostor */ encuesta:'',/* en una sola ronda juega un bando y los demás solo roban */ subasta:'',/* no son dos bandos ni da puesto */ c_mentiroso:''/* es de tres contra el público */};
 const carta1=j=>Cara.es(j.id)&&JuegosCara.find(x=>'c_'+x.id===j.id);
 const tipo=j=>j.isla!==undefined?j.isla:TABLA[j.id]!==undefined?TABLA[j.id]:carta1(j)&&['equipos','repartir'].includes(carta1(j).res)?'duelo':'';
 const personas=id=>unMovil()?((G.j[id]||{}).m||[]).map(m=>m.i):suyos(id).filter(vivo).map(p=>p.id);
 const FORM=['1c1','2c2','3c3'],caben=(c,l)=>FORM.filter(x=>c.formatos.includes(x)&&l.every(id=>personas(id).length>=+x[0]));
 /* los que se pueden jugar ahora para eso. l: las dos fichas del duelo */
 const valen=(t,l)=>{const n=presentes();return JUEGOS.filter(j=>{const k=tipo(j);if(n<minDe(j)||k!==t&&!(t==='todos'&&k==='equipos'&&deEquipos()))return false;
  return t!=='duelo'||l.every(i=>personas(i).length)&&(!carta1(j)||caben(carta1(j),l).length>0)})};
 /* se respeta lo que se haya marcado en «Juegos». En la ronda normal siempre tiene que haber alguno; en las casillas, no */
 function lista1(t,l){const en=l=>{const c=l.filter(Juegos.entra);return c.length||t!=='todos'?c:l}/* con los móviles que hay */,v=en(valen(t,l)),m=en(valen(t,l).filter(j=>G.cfg.juegos.includes(j.id)));return m.length||t!=='todos'?m:v}
 const juegos=()=>lista1('todos');
 function siguiente(t,l){const s=G.isla,v=lista1(t,l);let q=v.filter(j=>!s.hechos.includes(j.id));if(!q.length&&v.length){const ids=v.map(j=>j.id),u=s.hechos.filter(i=>ids.includes(i)).at(-1);s.hechos=s.hechos.filter(i=>!ids.includes(i));q=v.filter(j=>j.id!==u);if(!q.length)q=v}return q[Math.floor(rnd()*q.length)]}
 /* quien va último elige entre tres (isla-elige.js). Un segundo «avanza», o que se acabe el tiempo, es a suertes; con uno elegido, se lanza */
 const hayTres=()=>!!G.isla.tres&&suyos(G.isla.tres.id).some(vivo);
 function ponTres(){const s=G.isla,t=IslaElige.saca(s,juegos(),rnd);if(!t)return false;s.tres=t;s.elr=s.r;s.num++;guardar();drumroll(.8);pinta();emitir();return true}
 function eligeTres(id,az){const s=G.isla,t=s.tres;if(!aqui()||eligiendo||s.paso!=='mapa'||!t||t.ya||!t.ops.includes(id))return;t.ya=id;if(az)t.az=1;s.num++;guardar();fanfare();pinta();emitir()}
 function sigueTres(){const s=G.isla,t=s.tres;if(!t.ya){eligeTres(t.ops[Math.floor(rnd()*t.ops.length)],1);return}
  s.tres=null;const j=juegos().find(j=>j.id===t.ya);if(!j){lanza();return}s.paso='juego';s.num++;arranca(j);IslaFx.quita();fanfare()}
 function lanza(){
  if(G.isla.tres){sigueTres();return}if(ponTres())return;
  const j=siguiente('todos'),s=G.isla;if(!j){toast('No hay ningún minijuego para esta gente');I.ordena(s,null,rnd);entra();return}
  s.paso='juego';s.num++;arranca(j)}
 function arranca(j,directo){const s=G.isla;s.hechos.push(j.id);G.juego=j.id;G.hechos.push(j.id);G.ronda=0;G.cambios=0;G.d={};G.resp={};G.k=azar(4);const du=s.mini&&s.paso==='duelo'?[I.actual(s),s.c.con]:null,l=lista1(s.mini?s.paso:'todos',du);fase('cartel');
  if(directo||!IslaFx.sorteo(l,j,!s.mini?'El minijuego de la ronda':du?du.map(i=>quien(i).n).join(' contra '):'Uno contra todos',!!s.mini))fanfare()}
 /* la nota de cada ficha. En los de acercarse cuenta la mejor respuesta de cada una, aunque no haya cobrado; en los demás, la media por persona */
 function notas(){
  const d=G.d||{},g=G.juego,o={};if(!d.pts)return null;
  if(d.man)return d.man.f.length?Object.fromEntries(G.isla.f.map(f=>[f.id,d.man.f.includes(f.id)?1:0])):null;/* lo ha dicho el mando */
  G.isla.f.forEach(f=>{const js=suyos(f.id);
   if((g==='cerca'||g==='time')&&d.res&&G.it){const l=js.map(p=>d.res[p.id]).filter(r=>r!==undefined).map(r=>g==='time'?r.x:-Math.abs(r-G.it.a));if(l.length)o[f.id]=Math.max(...l);return}
   /* sin pasarse, y las parejas en orden: aunque por equipos solo cobre el mejor, aquí hace falta el puesto de todos */
   if(d.res&&(g==='porc'||g==='crono'||g==='precio'&&d.m!=='duelo'||g==='linea')){const t=g==='crono'?d.obj:g==='linea'?6:d.a,l=js.map(p=>d.res[p.id]).filter(r=>r!==undefined).map(r=>r<0?-1e12:r>t?-1e9-(r-t):r);if(l.length)o[f.id]=Math.max(...l);return}
   if(d.ord){const l=js.map(p=>d.ord[p.id]).filter(x=>x!==undefined);if(l.length)o[f.id]=Math.max(...l);return}/* cada juego dice su orden */
   /* de cada equipo sale una persona: vale lo que saque */
   if(g==='busca'){o[f.id]=Math.max(0,...js.map(p=>d.pts[p.id]||0));return}
   const l=js.filter(p=>vivo(p)||d.pts[p.id]);o[f.id]=l.reduce((a,p)=>a+(d.pts[p.id]||0),0)/Math.max(1,l.length)});
  (d.val||[]).forEach(i=>{const f=G.j[i]&&fichaDe(G.j[i]);if(f)o[f]=Infinity});/* dada por válida desde el mando */
  return Object.keys(o).length?o:null}

 /* ================= DUELO Y UNO CONTRA TODOS, con los juegos de siempre ================= */
 const enDuelo=()=>va()&&G.isla.paso==='duelo'&&!!G.isla.mini,duelistas=()=>enDuelo()?[I.actual(G.isla),G.isla.c.con]:null;
 /* los de cara a cara: en vez de su sorteo, las dos fichas del duelo. undefined = no es cosa nuestra; null = no hay gente */
 function bandos(j,cu){
  const d=duelistas();if(!d)return undefined;const f=caben(j,d);if(!f.length)return null;
  const q=f[Math.floor(rnd()*f.length)],jug=i=>cu.jug[i]||0,eq=d.map(id=>Sorteo.baraja(personas(id)).sort((a,b)=>jug(a)-jug(b)).slice(0,+q[0])),van=eq.flat();
  return{f:q,eq,resto:Sorteo.reparteResto(G.isla.f.flatMap(x=>personas(x.id)).filter(i=>!van.includes(i)),cu),nom:d.map(i=>quien(i).n),col:d.map(i=>quien(i).c)}}
 /* El maletín: una persona de cada ficha, y a suertes quién mira y quién decide */
 function pareja(){const d=duelistas(),s=G.isla;if(!d)return null;
  /* al cambiar por otra siguen las mismas dos personas */
  if(s.par&&s.par.n===s.num&&s.par.l.every(i=>G.j[i]&&vivo(G.j[i])))return s.par.l.slice();/* en una ronda de prueba no se gasta el turno de nadie */
  const ya=JSON.stringify(s.ya),r=pareja1(d);if(G.prueba)s.ya=JSON.parse(ya);else s.par=r&&{n:s.num,l:r.slice()};return r}
 function pareja1(d){const l=d.map(i=>elige(i)).map((x,k)=>x?x.id:(suyos(d[k])[0]||{}).id);if(!l[0]||!l[1])return null;return rnd()<.5?l:l.reverse()}
 /* El rosco: los dos bandos */
 const grupos=()=>{const d=duelistas();return d&&d.map(i=>{const x=quien(i);return{k:[i],ids:x.js.map(p=>p.id),...(deEquipos()&&!unMovil()?{e:+i.slice(1)}:{}),n:x.n,c:x.c}})};
 /* ¿Verdad o trola?: cuenta alguien de la ficha que ha caído */
 const cuentan=p=>!va()||G.isla.paso!=='contra'||fichaDe(p)===I.actual(G.isla);
 /* quién ha ganado el duelo: la ficha que haya cobrado más entre quienes jugaban */
 function ganaDuelo(){
  const d=G.d||{},l=duelistas();if(!l||!d.pts)return '';if(d.man)return d.man.f.length===1?d.man.f[0]:'';if(G.juego==='maletin'){const p=G.j[d[d.gana]];return p&&Object.keys(d.pts).length?fichaDe(p):''}
  const x=l.map(id=>Math.max(0,...suyos(id).filter(p=>!d.jug||d.jug.includes(p.id)).map(p=>d.pts[p.id]||0)));return x[0]===x[1]?'':l[x[0]>x[1]?0:1]}
 /* ella engaña si no acierta más de la mitad de los rivales; si no, avanzan las fichas donde ha acertado más de la mitad */
 function ganaContra(){
  const s=G.isla,d=G.d||{},R=G.resp||{},a=I.actual(s);if(d.man)return!d.man.f.length?null:d.man.f.includes(a)?{ella:1}:{caza:d.man.f};
  /* si desde el mando se ha cambiado por un juego de los de siempre: gana si queda por delante de todas; si no, cobran las que la superan */
  if(G.juego!=='trola'){const n=notas();if(!n)return null;const x=i=>n[i]===undefined?-Infinity:n[i],o=s.f.map(f=>f.id).filter(i=>i!==a);return o.every(i=>x(i)<x(a))?{ella:1}:{caza:o.filter(i=>x(i)>x(a))}}
  if(!d.era)return null;const bien={},n={};
  Object.keys(R).forEach(i=>{const p=G.j[i],f=p&&fichaDe(p);if(!f||f===a||i===d.prota)return;n[f]=(n[f]||0)+1;if(R[i]===d.era)bien[f]=(bien[f]||0)+1});
  const T=Object.values(n).reduce((x,y)=>x+y,0),B=Object.values(bien).reduce((x,y)=>x+y,0);if(!T)return null;
  return B*2<=T?{ella:1}:{caza:Object.keys(n).filter(f=>(bien[f]||0)*2>n[f])}}
 /* al entrar en esos pasos se lanza el juego. Si no hay ninguno para esa gente, el duelo va a una cifra y la otra casilla no hace nada */
 function especial(p){
  const s=G.isla;s.mini='';if(p==='contra'){const j=siguiente('contra');if(!j){I.resuelve(s,null);return false}s.mini=j.id;arranca(j);return true}
  const j=siguiente('duelo',[I.actual(s),s.c.con]);if(!j)return false;s.mini=j.id;arranca(j);return true}

 /* ================= LA PARTIDA ================= */
 function empieza(){
  const ids=porEquipos()?equipos().map(e=>'e'+e.i):lista().map(p=>p.id).slice(0,4);
  G.isla={...I.nueva(ids,G.cfg.dur,rnd,[...(lista1('contra').length?[]:['contra']),...(Casillas.hay.fab?[]:Casillas.FAB)]),con:{},hechos:[],ya:{},resp:{},vistas:[],guia:guiada===G.codigo?0:1};guiada=G.codigo;entra();if(!G.isla.guia)sello('¡Todos a la isla!')}
 let guiada='';/* la explicación sale en la primera partida de cada sala; en las siguientes está el «?» */
 function entra(){G.hasta=0;G.juego='';G.d={};G.resp={};G.final=false;G.turno=null;G.k=azar(4);fase('isla')}
 /* ---- empates: los decide el dado (desempate.js). Se aplica y se guarda ya; se enseña al entrar en el paso siguiente ---- */
 function desata(n){
  if(!n)return null;const x=i=>n[i]===undefined?-1:n[i],l=G.isla.f.map(f=>({id:f.id})).sort((a,b)=>x(b.id)-x(a.id)),g=Desempate.empates(l,o=>x(o.id)),o=Desempate.decide(g,{titulo:'¡Empate!'}),fin=l.map(o=>o.id);
  g.forEach((q,k)=>fin.splice(q.p-1,q.ids.length,...o[k]));return Object.fromEntries(fin.map((i,k)=>[i,fin.length-k]))}
 const dadoDuelo=()=>Desempate.decide([{ids:[I.actual(G.isla),G.isla.c.con]}],{titulo:'¡Empate en el duelo!'})[0][0],sella=()=>{if(G.dado&&!G.dado.v&&!G.dado.n)G.dado.n=G.isla.num};
 /* fase('ruleta') y fase('tabla') acaban aquí: empieza la partida, o se vuelve del minijuego (jugado o saltado) */
 function vuelve(){
  IslaFx.quita();if(!va()){empieza();return}
  if(G.isla.paso==='juego'){const n=Rondas.notas()||(G.corte?{}:null);G.corte=0;pon();I.ordena(G.isla,desata(n),rnd);sella();drumroll(.7)}
  else if(G.isla.mini){const s=G.isla,p=s.paso;if(p==='duelo'){I.resuelve(s,ganaDuelo()||(G.d.pts||G.corte?dadoDuelo():''));sella();G.corte=0}if(p==='contra')I.resuelve(s,ganaContra());s.mini='';music('ambiente');entra();ruido(s.paso);return}
  music('ambiente');entra()}
 /* más de cuatro: se reparten en la pantalla de equipos. Devuelve si se puede empezar */
 function cabe(){if(porEquipos()||lista().length<=4)return true;toast('En la isla caben cuatro equipos: repartíos');Equipos.abre();return false}

 /* ---- quién tira: rota entre quienes tienen el móvil encendido ---- */
 function elige(id,no){
  const s=G.isla,y=s.ya[id]=s.ya[id]||{},js=suyos(id).filter(vivo);
  const l=unMovil()?js.flatMap(p=>(p.m||[]).map(m=>({id:p.id,n:m.n,k:m.i,f:m.f,c:p.c}))):js.map(p=>({id:p.id,n:p.n,k:p.id,f:p.f,c:p.c}));
  const v=l.filter(x=>x.id!==no||unMovil());if(!v.length)return null;const m=Math.min(...v.map(x=>y[x.k]||0)),x=v.find(x=>(y[x.k]||0)===m);y[x.k]=m+1;return x}
 /* quien tira ahora: si ya estaba puesta una persona de esta ficha y sigue ahí (tirada repetida, ficha movida a mano), no se cambia */
 function tirador(sigue){const s=G.isla,a=I.actual(s),t=s.tir;if(!(sigue&&t&&G.j[t.id]&&vivo(G.j[t.id])&&fichaDe(G.j[t.id])===a))s.tir=elige(a);if(s.tir)(s.cara||(s.cara={}))[a]=s.tir.f}
 /* ---- la pregunta del atajo y la del duelo: una cifra ---- */
 function falsa(a,q){
  const ano=/\baño\b/i.test(q)&&a>1000&&a<2100,s=rnd()<.5?-1:1;let v;
  if(ano)v=a+s*(8+Math.floor(rnd()*28));else if(Number.isInteger(a)&&Math.abs(a)<12)v=Math.max(0,a+s*(1+Math.floor(rnd()*3)));
  else{v=a*(s>0?1.35+rnd()*.7:.45+rnd()*.3);const e=10**(Math.floor(Math.log10(Math.abs(v)||1))-1);v=Math.round(v/e)*e;v=+v.toFixed(3)}
  if(ano&&v>new Date().getFullYear())v=a-10;return v===a?a+(Number.isInteger(a)?1:.5):v}
 function pregunta(){const x=Preguntas.cerca(2);return{q:x.q,a:x.a,n:x.n||'',v:falsa(x.a,x.q)}}

 /* la del atajo: cuatro respuestas, {q,op,a,n}. Las da trampa.js; si no está, sale una de cifras con cuatro opciones */
 function conTrampa(){
  try{if(typeof Trampa!=='undefined'){const t=Trampa.saca();if(t&&t.q&&t.op&&t.op.length===4&&t.a>=0)return{q:t.q,op:t.op.slice(),a:t.a,n:t.n||''}}}catch(e){console.warn('Sin preguntas con trampa',e)}
  const x=Preguntas.cerca(1),l=[x.a];for(let i=0;l.length<4;i++){const v=i<60?falsa(x.a,x.q):x.a+l.length*(i-58);if(!l.includes(v))l.push(v)}const op=Sorteo.baraja(l.slice());return{q:x.q,op:op.map(fmt),a:op.indexOf(x.a),n:x.n||''}}

 /* ---- avanzar un paso ---- */
 const SEG=()=>{const s=G.isla;if(s.tres&&s.paso==='mapa')return IslaElige.ms(s.tres,hayTres());if(demora&&demora.n===s.num)return demora.ms;return seg0()};
 const seg0=()=>{const s=G.isla,r=RITMO[G.cfg.ritmo].x,t=s.tir&&G.j[s.tir.id]&&vivo(G.j[s.tir.id]);
  return({mapa:s.guia&&s.guia<escenas()?Tuto.ms(s.guia,{islas:viaje(s.n)}):0,orden:Bolsillo.hay(s,puede)?3000+9000*r:8000,pronos:5500,turno:t?14000:3400,rueda:3500,dobles:3400,control:s.ctl&&s.ctl.t==='bola'?5200:4800,anda:s.anda&&s.anda[0]&&s.anda[0].regalo?300:380,cae:900,posa:1100,casilla:(s.c&&s.c.nueva?6500:3900)+(D3&&!quieto()?Casillas3D.TARDA:0),rifa:quieto()?2400:5200,cambio:3000,pozo:quieto()?2600:4400,elige:t?18000*r:1500,eligefin:s.c&&s.c.t==='doble'?4800:4000,reto:t?42000*r:3000,retofin:8000,apuesta:Object.values(s.apu||{}).some(Boolean)?16000*r:1500,duelo:38000*r,duelofin:4200,premio:s.pre&&G.j[s.pre.id]&&vivo(G.j[s.pre.id])?14000:2500,contrafin:5200,cima:quieto()?3600:6600}[s.paso]||0)+Desempate.espera(s.num)};
 /* lo que ha hecho quien acaba de tirar, para la banda del turno siguiente */
 let rec=null,quietoHasta=0;
 const recuento=a=>{const s=G.isla,f=rec&&rec.id!==a&&I.de(s,rec.id);return!f||!rec.t?'':`<b>${nom(rec.id)}</b> ha sacado ${rec.t} y ${I.dentro(f)?'está en la cueva':'está en la casilla '+f.pos}`};
 const luego=()=>{const s=G.isla;for(let i=s.i+1;i<s.orden.length;i++)if(I.de(s,s.orden[i].id))return s.orden[i].id;return''};
 const puede=id=>suyos(id).some(vivo);
 let reloj=0,visto=-1,fin=0,prisa=1,desde=0;
 function programa(){
  const s=G.isla;if(eligiendo||visto===s.num)return;visto=s.num;desde=Date.now();clearTimeout(reloj);const n=s.num,ms=SEG()/prisa;fin=ms?Date.now()+ms:0;if(!ms)return;
  reloj=setTimeout(vence(n),ms)}
 /* han pronosticado todas las que pueden: no se espera más, pero que dé tiempo a leer el orden */
 function cierraPro(){const s=G.isla;if(resta||visto!==s.num||!s.f.every(f=>(s.pro||{})[f.id]||!puede(f.id)))return;const ms=Math.max(900,4500-(Date.now()-desde))/prisa;if(fin&&Date.now()+ms>fin)return;fin=Date.now()+ms;clearTimeout(reloj);reloj=setTimeout(vence(s.num),ms)}
 const vence=n=>()=>{if(!aqui()||eligiendo||G.isla.num!==n)return;if(Tuto.repasando()||Equipos.abierta()){visto=-1;return}avanza()};
 function avanza(){
  if(!aqui()||eligiendo)return;if(Desempate.hay()){Desempate.salta();return}const s=G.isla,p=s.paso;
  if(p==='mapa'){if(s.guia&&s.guia<escenas()){guia(s.guia+1);return}s.guia=0;lanza();return}if(p==='cima'){clearTimeout(reloj);podio();return}
  if(p==='reto')I.resuelve(s,s.resp.reto===s.preg.a);
  else if(p==='elige')I.resuelve(s,s.resp.elige);
  else if(p==='apuesta')I.resuelve(s,{...s.resp});
  else if(p==='premio')I.resuelve(s,s.resp.premio||'avanza');
  else if(p==='duelo'){const k=Object.keys(s.resp).filter(i=>I.de(s,i)),x=i=>Math.abs(s.resp[i]-s.preg.a),m=Math.min(...k.map(x)),g=k.filter(i=>x(i)===m);I.resuelve(s,g.length>1?dadoDuelo():g[0]||'');sella()}
  else I.sigue(s,rnd);
  tras()}
 function tras(){
  const s=G.isla,p=s.paso,a=I.actual(s);
  IslaFx.quita();if(p==='rueda'||p==='dobles')rec={id:a,k:s.r,t:I.total(s)};if(p==='turno'){const v=s.sigo;delete s.sigo;tirador(v);s.resp={};s.ctl=null}
  if(s.esc){sello(Bolsillo.aviso('escudo',s.esc.map(i=>quien(i).n).join(' y ')));delete s.esc}
  if(p==='reto'){s.preg=conTrampa();s.resp={}}if(p==='elige')s.resp={};
  if(p==='casilla'){const k=s.c.t+(s.c.k||''),v=s.vistas=s.vistas||[];if(!v.includes(k)){v.push(k);s.c.nueva=1}}
  if(p==='duelo'||p==='contra')s.preg=null;if((p==='duelo'||p==='contra')&&especial(p))return;
  if(p==='contra'){tras();return}
  if(p==='apuesta'){s.resp={};s.apu=Object.fromEntries(s.f.filter(f=>f.id!==a&&f.id!==s.c.con&&!I.dentro(f)).map(f=>[f.id,elige(f.id)]))}
  if(p==='premio'){s.resp={};s.pre=elige(s.c.gana)}
  if(p==='duelo'){s.preg=pregunta();s.resp={};s.duo={[a]:s.tir&&G.j[s.tir.id]&&vivo(G.j[s.tir.id])?s.tir:elige(a),[s.c.con]:elige(s.c.con)}}
  /* a una buena tirada de la cima, la música aprieta */
  if(p==='turno')music(s.f.some(f=>s.n-f.pos<=8)?'tension':'ambiente');
  const mas=novedad(s);demora=null;if(mas)demora={n:s.num,ms:mas+(p==='anda'?0:seg0())};
  if(!mas&&p==='turno'&&vis.t!==a+s.r){vis.t=a+s.r;quietoHasta=prisa===1?Date.now()+1900:0;IslaFx.turno({...xq(a),antes:recuento(a),foto:FotoEq.img(quien(a).js[0]),gente:caras(a).map(([f,c])=>caraSVG(f,c)),tira:s.tir&&s.tir.n,dados:tipos(I.dadosDe(s))})}
  if(!mas&&p==='casilla'&&s.c.t==='duelo')IslaFx.duelo(xq(a),xq(s.c.con),s.f.filter(f=>f.id!==a&&f.id!==s.c.con).map(f=>xq(f.id)));
  ruido(p);pinta();if(p==='cima'){const x=quien(s.gana),g=x.js.flatMap(q=>unMovil()&&(q.m||[]).length?q.m.map(m=>[m.f,m.n]):[[q.f,q.n]]);IslaFx.victoria({...x,gente:g.map(([f,n])=>[`<span class="isro" style="--c:${x.c}">${caraSVG(f,x.c)}</span>`,n])},aPantalla,salta1)}
  if(p==='anda'||p==='cae'||p==='posa')guardar();else emitir()}/* los pasitos no se mandan: el móvil ya dice quién se mueve, y la red va justa */
 function ruido(p){
  const s=G.isla,c=s.c||{};if(Sonidos.isla(p,s))return;/* lo que tiene grabación */
  if(Casillas.suena(p,s))return;
  if(p==='turno')tone(660,.12,'triangle',.16);
  if(p==='anda'){const f=I.de(s,s.anda[0].id);tone(392*2**((f.pos%12)/12),.11,'triangle',.18);hit(0,.12,.05,900)}
  if(p==='cambio')ding();if(p==='control')Retos.suena(s.ctl);if(p==='pozo')Retos.cae();
  if(p==='casilla')({avanza:ding,retrocede:()=>{tone(330,.2,'triangle',.2);tone(247,.35,'triangle',.2,.15)},duelo:()=>drumroll(.8),contra:()=>drumroll(.8),otra:ding,cambio:()=>{tone(523,.15,'triangle',.18);tone(784,.15,'triangle',.18,.12);tone(523,.2,'triangle',.18,.24)},reto:()=>{tone(784,.15,'triangle',.2);tone(988,.3,'triangle',.2,.14)},control:()=>drumroll(.8),pozo:()=>buzz(),cvoro:ding,cvsaco:ding,cvgru:()=>{tone(147,.25,'sawtooth',.12);tone(110,.4,'sawtooth',.12,.22)},sorpresa:()=>[659,784,988,1319].forEach((f,i)=>tone(f,.16,'triangle',.16,i*.09))}[c.t]||tick)();
  if(p==='contrafin'||p==='premio'||p==='pronos')fanfare();if(p==='apuesta')ding();
  if(p==='retofin')c.ok?fanfare():buzz();if(p==='duelofin')c.gana?fanfare():buzz();
  if(p==='cima'){fanfare();papelillos(260)}}

 /* cada segundo, desde latido(): quien tenía que tirar o contestar se ha ido, o ha entrado alguien */
 function late(){
  if(!va()||eligiendo||['sala','podio'].includes(G.fase))return;const s=G.isla;
  /* se ha ido una de las dos fichas del duelo, o la que contaba: el juego se deja ahí */
  const cambia=pon();if(s.mini&&!['duelo','contra'].includes(s.paso)&&!aqui()){if(G.prueba)Probar.fin();s.mini='';dejarRonda();if(s.f.length<2){podio();return}if(s.paso==='turno')tirador();entra();return}
  if(cambia&&aqui()){if(s.f.length<2){podio();return}if(s.tres&&!s.tres.ya&&!I.de(s,s.tres.id)){s.tres.id=IslaElige.ultima(s,rnd);s.num++}if(s.paso==='turno'&&(!s.tir||!suyos(I.actual(s)).some(p=>p.id===s.tir.id)))s.tir=elige(I.actual(s));pinta();emitir()}
  if(!aqui())return;
  if(['turno','reto','elige'].includes(s.paso)&&s.tir&&!(G.j[s.tir.id]&&vivo(G.j[s.tir.id]))){s.tir=elige(I.actual(s),s.tir.id);s.num++;pinta();emitir()}
  if(s.paso==='duelo'){let c=0;Object.keys(s.duo||{}).forEach(i=>{const t=s.duo[i];if(s.resp[i]===undefined&&(!t||!(G.j[t.id]&&vivo(G.j[t.id])))){const n=I.de(s,i)?elige(i,t&&t.id):null;if((n||{}).id!==(t||{}).id){s.duo[i]=n;c=1}}});if(c){s.num++;pinta();emitir()}cierraDuelo()}}
 /* se cierra cuando han contestado todos los que pueden */
 const cierraDuelo=()=>{const s=G.isla;if(Object.keys(s.duo).every(i=>s.resp[i]!==undefined||!s.duo[i])){const n=s.num;setTimeout(()=>{if(aqui()&&G.isla.num===n)avanza()},700)}};
 function oye(p,m){
  if(!aqui()||eligiendo||m.n!==G.isla.num)return;const s=G.isla,t=s.tir&&s.tir.id===p.id;A();
  if(s.tres&&/^e[0-2]$/.test(m.a)){if(fichaDe(p)===s.tres.id)eligeTres(s.tres.ops[+m.a[1]]);return}
  if(m.a==='atras'||m.a==='salta'){if(p.id===capitan()&&s.guia)guia(m.a==='salta'?0:Math.max(1,s.guia-1));return}
  if(/^p[0-3]$/.test(m.a)&&s.paso==='orden'){const f=fichaDe(p),x=s.orden[+m.a[1]];if(Desempate.hay()||!x||!I.pronostica(s,f,x.id))return;guardar();tick();pinta();emitir();cierraPro();return}
  if((m.a==='usa'||/^b[0-2]$/.test(m.a))&&s.paso==='turno'&&t){const k=I.puedeUsar(s),x=k==='bola'?I.objetivos(s)[+m.a[1]]:'';if((k==='bola')!==(m.a!=='usa')||!I.usa(s,x))return;ding();sello(Bolsillo.aviso(k,'',x&&quien(x).n));quietoHasta=0;demora=null;tras();return}
  if(m.a==='tira'&&s.paso==='turno'&&t){const n=s.num,ms=quietoHasta-Date.now();if(ms>0&&ms<2000){setTimeout(()=>{if(aqui()&&!eligiendo&&G.isla.num===n)avanza()},ms);return}avanza();return}/* que dé tiempo a ver a quién le toca */
  if(m.a==='op'&&s.paso==='reto'&&t&&Number.isInteger(m.v)&&m.v>=0&&m.v<4){s.resp.reto=m.v;avanza();return}
  if(/^el\d$/.test(m.a)&&s.paso==='elige'&&t){const x=s.c.ops[+m.a[2]];if(x!==undefined){s.resp.elige=x;avanza()}return}
  if((m.a==='avanza'||m.a==='roba')&&s.paso==='premio'&&s.pre&&s.pre.id===p.id){s.resp.premio=m.a;avanza();return}
  if((m.a==='a0'||m.a==='a1')&&s.paso==='apuesta'){const f=fichaDe(p);if(!s.apu[f]||s.apu[f].id!==p.id||s.resp[f])return;s.resp[f]=m.a==='a0'?I.actual(s):s.c.con;tick();pinta();emitir();if(Object.keys(s.apu).every(i=>s.resp[i]||!s.apu[i]||!vivo(G.j[s.apu[i].id]||{visto:0}))){const n=s.num;setTimeout(()=>{if(aqui()&&G.isla.num===n)avanza()},700)}return}
  if(m.a==='cifra'&&s.paso==='duelo'){const f=fichaDe(p);if(!s.duo[f]||s.duo[f].id!==p.id||typeof m.v!=='number'||!isFinite(m.v)||s.resp[f]!==undefined)return;s.resp[f]=m.v;tick();pinta();emitir();cierraDuelo();return}
  if(m.a==='repite'&&p.id===capitan()&&I.puedeRepetir(s)){I.repite(s);otraVez()}}
 /* «Cambiar por otra», en el atajo y en el duelo a una cifra: otra pregunta para las mismas personas, sin límite y sin perder nada */
 /* para la chuleta de quien administra */
 const respuesta=()=>{if(!aqui()||!G.isla.preg)return null;const s=G.isla,q=s.preg;return s.paso==='reto'?{r:q.op[q.a],o:'',t:'El atajo'}:s.paso==='duelo'?{r:fmt(q.a),o:'',t:'El duelo'}:null};
 const cambiable=()=>aqui()&&!eligiendo&&['reto','duelo'].includes(G.isla.paso)&&!!G.isla.preg;
 function cambia(){if(!cambiable())return false;const s=G.isla,q=s.preg.q;for(let i=0;i<6&&s.preg.q===q;i++)s.preg=s.paso==='reto'?conTrampa():pregunta();s.resp={};s.num++;demora=null;toast('Va otra: esta no cuenta');tick();pinta();emitir();return true}
 const otraVez=()=>{tirador(1);G.isla.resp={};ruido('turno');pinta();emitir()};
 /* lo que dicen el botón grande de la tele, el mando del móvil y «pasar». null = no es cosa nuestra */
 function seguir(){
  if(!va())return null;if(G.fase==='reveal')return Rondas.otra()?null:G.isla.mini?'Volver a la isla':'¡A tirar los dados!';if(G.fase!=='isla')return null;
  return{mapa:G.isla.tres?G.isla.tres.ya?'':'A suertes':G.isla.guia&&G.isla.guia<escenas()?'Siguiente':'¡Al minijuego!',orden:'¡A tirar!',pronos:'Seguir',turno:'Tirar por ellos',casilla:'Seguir',reto:'Sin respuesta: seguir',retofin:'Seguir',duelo:'Cerrar el duelo',duelofin:'Seguir',apuesta:'Cerrar las apuestas',premio:'Que avance',elige:'Sin elegir: seguir',eligefin:'Seguir',contrafin:'Seguir',cima:'Ver el podio'}[G.isla.paso]||''}
 const pasoM=()=>va()&&G.fase==='isla'?''+G.isla.num:'';

 /* ================= EL DIBUJO DE LA ISLA ================= */
 /* El viaje: una sola línea de casillas repartida en islas de POR casillas. Cada isla es un fondo 4:3 y la línea central de su camino, en % del fondo,
    del muelle de salida al final. La montaña es siempre la última y tiene la meta. Para añadir otra, una línea aquí */
 const ISLAS=[
  {id:'a',n:'El puerto',zonas:[{desde:0,hasta:12,nombre:'La playa',det:'gaviotas'},{desde:13,hasta:25,nombre:'El mercadillo',det:'luces'},{desde:26,hasta:39,nombre:'El faro',det:'gaviotas'}],cam:[[23.5,82.3],[26.6,80.4],[31.1,78.3],[36.5,77.1],[42.6,76.1],[49.5,75.2],[56.5,74.3],[62.5,72.9],[68.0,71.2],[73.0,69.0],[77.2,66.6],[80.2,63.7],[81.8,60.7],[81.7,57.5],[80.2,54.5],[77.6,52.6],[73.7,51.2],[68.4,50.1],[62.2,49.3],[56.0,49.0],[49.5,48.7],[43.0,47.9],[36.9,46.5],[31.7,44.5],[27.6,41.9],[24.8,39.0],[23.5,36.1],[24.4,33.2],[27.0,30.8],[30.8,29.3],[35.7,28.4],[41.3,28.2],[47.2,28.4],[53.2,28.7],[58.8,28.7],[63.4,27.5],[67.5,25.9],[71.8,24.3],[74.9,23.1]]},
  {id:'b',n:'La fábrica de juguetes',zonas:[{desde:0,hasta:12,nombre:'El almacén de regalos',det:'regalos'},{desde:13,hasta:26,nombre:'La sala de máquinas',det:'engranes'},{desde:27,hasta:39,nombre:'La pista de pruebas',det:'luces'}],cam:[[80.0,83.0],[73.4,81.1],[66.8,79.3],[60.2,77.4],[53.6,75.5],[47.0,73.7],[40.4,71.8],[33.8,69.9],[27.2,68.1],[20.5,66.2],[17.7,63.8],[24.4,62.5],[31.1,61.1],[37.7,59.7],[44.4,58.3],[51.1,56.9],[57.8,55.5],[64.4,54.2],[71.1,52.8],[77.8,51.4],[84.4,49.8],[78.3,47.7],[71.6,45.9],[65.0,44.2],[58.4,42.5],[51.8,40.7],[45.1,39.0],[38.5,37.3],[31.9,35.5],[25.3,33.8],[18.6,32.1],[19.7,30.1],[26.4,29.0],[33.1,27.8],[39.8,26.7],[46.5,25.5],[53.2,24.4],[59.9,23.2],[66.6,22.1],[73.3,20.9],[80.0,19.8]]},
  {id:'m',n:'La montaña',meta:1,zonas:[{desde:0,hasta:9,nombre:'La playa',det:'gaviotas'},{desde:10,hasta:21,nombre:'El pueblo de turrón',det:'luces'},{desde:22,hasta:32,nombre:'El bosque nevado',det:'copos'},{desde:33,hasta:40,nombre:'La cima',det:'copos'}],cam:[[25.6,80.0],[28.1,77.6],[31.7,75.0],[36.1,73.9],[40.9,73.3],[45.9,73.3],[50.9,73.2],[55.8,72.4],[60.8,71.3],[65.9,69.7],[70.7,67.7],[75.0,65.2],[78.5,62.4],[80.7,59.3],[81.7,56.1],[81.7,53.0],[80.6,50.5],[78.6,49.1],[76.1,48.8],[73.1,49.8],[70.0,51.6],[66.9,53.7],[63.6,55.8],[59.6,57.4],[55.1,58.6],[50.2,59.1],[45.2,59.0],[40.1,58.0],[35.3,56.5],[30.8,54.7],[26.8,52.4],[23.4,49.3],[20.8,45.9],[19.5,42.7],[19.4,39.7],[20.6,37.1],[22.8,35.2],[25.9,34.4],[29.6,34.6],[33.7,36.0],[38.1,37.8],[43.0,39.3],[48.0,40.3],[53.1,40.1],[57.9,38.9],[62.0,36.8],[65.0,34.0],[66.5,30.9],[66.7,27.8],[65.7,24.9],[63.9,22.3],[61.6,20.2],[59.1,18.5],[56.6,17.4],[53.7,16.8],[49.0,17.0],[44.5,17.8],[41.6,19.3],[39.8,21.4],[39.2,23.6],[39.7,25.9],[41.3,28.0],[43.8,29.3],[47.2,28.4],[50.1,27.0]]}];
 /* la cinta y la máquina llegan con la fábrica: mientras la segunda isla no lo sea, no salen */
 Casillas.hay.fab=/fábrica/i.test((ISLAS.find(o=>o.id==='b')||{}).n||'');
 const W=1600,H=1200,ESC=y=>.62+.38*Math.min(1,Math.max(0,(y/H-.15)/.62)),r1=n=>+n.toFixed(1);
 const cuantas=n=>Math.min(ISLAS.length,Math.max(1,Math.round(n/40))),deN=n=>Math.ceil(n/cuantas(n)),islaDe=(p,n)=>Math.min(cuantas(n)-1,Math.floor(p/deN(n)));
 const viaje=n=>ISLAS.slice(-cuantas(n));
 let PT=[],R=40,VE=-1;
 /* las casillas de una isla, a la misma distancia contando la perspectiva: arriba, más pequeñas y más juntas. Devuelve {x,y,e} por posición */
 function camino(isla,n){
  const P=isla.cam.map(([x,y])=>[x*W/100,y*H/100]),Q=[],cr=(a,b,c,d,t)=>[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3));
  for(let i=0;i<P.length-1;i++)for(let t=0;t<8;t++)Q.push(cr(P[Math.max(0,i-1)],P[i],P[i+1],P[Math.min(P.length-1,i+2)],t/8));Q.push(P.at(-1));
  /* detrás del árbol de la montaña no se para nadie: ese trozo casi no cuenta */
  const L=[0];for(let i=1;i<Q.length;i++){const[a,b]=[Q[i-1],Q[i]];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1])/ESC((a[1]+b[1])/2)*(isla.meta&&a[0]/W>.445&&a[0]/W<.565&&a[1]/H<.19?.03:1))}
  const u=isla.meta?n:n-1,T=L.at(-1);R=Math.min(43,T/u*.47);let j=0;
  return Array.from({length:u+1},(_,k)=>{const q=T*k/u;while(j<L.length-2&&L[j+1]<q)j++;const f=(q-L[j])/(L[j+1]-L[j]||1),x=Q[j][0]+(Q[j+1][0]-Q[j][0])*f,y=Q[j][1]+(Q[j+1][1]-Q[j][1])*f;return{x,y,e:ESC(y)}})}
 const ico={
  avanza:'<path d="M0 9V-8M-8-1 0-9l8 8" fill="none"/>',retrocede:'<path d="M0-9V8M-8 1 0 9l8-8" fill="none"/>',
  duelo:'<path d="M-8 9 8-8M8 9-8-8" fill="none"/><path d="M-9 3l6 6M9 3l-6 6" fill="none"/>',otra:'<rect x="-8" y="-8" width="16" height="16" rx="4" fill="#fff6dc" stroke="none"/><g fill="#1b120c" stroke="none"><circle cx="-3.800" cy="-3.800" r="2"/><circle cx="3.800" cy="3.800" r="2"/><circle r="2"/></g>',
  contra:'<circle cx="-8" r="3.600" fill="#fff6dc" stroke="none"/><path d="M-1-8v16" stroke-width="2.600"/><g fill="#fff6dc" stroke="none"><circle cx="6" cy="-7" r="3"/><circle cx="6" cy="0" r="3"/><circle cx="6" cy="7" r="3"/></g>',cambio:'<path d="M-9-4H7L2-9M9 4H-7l5 5" fill="none"/>',reto:'<path d="M-9 8-2-6l4 7 3-4 5 11Z" fill="#fff6dc" stroke-width="2"/>',pozo:'<ellipse cy="2" rx="10" ry="6.500" fill="#1b120c" stroke-width="2.600"/><path d="M0-11V2M-4-2 0 3l4-5" fill="none" stroke-width="3"/>',cvoro:'<rect x="-8" y="-8" width="16" height="16" rx="4" fill="#fff6dc" stroke="none"/><g fill="#1b120c" stroke="none"><circle cx="-3.800" cy="-3.800" r="2"/><circle cx="3.800" cy="3.800" r="2"/><circle cx="3.800" cy="-3.800" r="2"/><circle cx="-3.800" cy="3.800" r="2"/><circle r="2"/></g>',cvsaco:'<path d="M-9 6H7q4 0 3-4M-6 6V1M4 6V1M-8 1H6L4-6" fill="none" stroke-width="3"/>',cvgru:'<path d="M-9-6-2-3M9-6 2-3M-6 8Q0 2 6 8" fill="none"/><circle cx="-4" cy="0" r="1.600" fill="#fff6dc" stroke="none"/><circle cx="4" cy="0" r="1.600" fill="#fff6dc" stroke="none"/>',control:'<rect x="-8" y="-1" width="16" height="11" rx="2" fill="#fff6dc" stroke="none"/><path d="M-5-1V-5a5 5 0 0 1 10 0v4" fill="none"/>',sorpresa:'<rect x="-8" y="-3" width="16" height="12" rx="1.500" fill="#fff6dc" stroke="none"/><path d="M0-3v12M-9-4H9M0-4q-9-8-6 0M0-4q9-8 6 0" fill="none" stroke="#c8281c" stroke-width="2.600"/>',...Casillas.ICO};
 const COL={...Casillas.COL,normal:'#fdf4da',avanza:'#2f8a3e',retrocede:'#2b5fa8',duelo:'#c8281c',otra:'#e09a1c',cambio:'#7a3b6b',reto:'#1f6f78',sorpresa:'#f0b428',contra:'#3b3b3b',control:'#8a3b12',pozo:'#4a2f5c',cvoro:'#f0b428',cvsaco:'#2f8a3e',cvgru:'#4a2f5c'};
 const icono=(t,x=0,y=0,k=1)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})" stroke="#fff6dc" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round">${ico[t]||''}</g>`;
 const insignia=t=>`<svg class="isi" viewBox="-17 -17 34 34" aria-hidden="true"><circle r="14.500" fill="${COL[t]}" stroke="#1b120c" stroke-width="3"/>${icono(t)}</svg>`;
 const EST='M0-34 9-11 34-10 14 5 21 29 0 15-21 29-14 5-34-10-9-11Z';
 /* una casilla: ficha gruesa de juego de mesa, con sombra, canto, tapa, brillo e icono */
 const oscuro={normal:'#c9a45c',salida:'#7d150d',cima:'#a87206'};
 function casilla(t,p,i,muelle){
  const a=R*p.e*(t==='salida'||t==='cima'?1.22:1),b=a*.62,c=a*.24,col=t==='salida'?'#c8281c':t==='cima'?'#f0b428':muelle?'#dff0f2':COL[t],k=a/19;
  const dentro=t==='normal'?muelle?`<g transform="translate(0 ${r1(-b*.1)}) scale(${r1(k*.95)} ${r1(k*.8)})" stroke="#1b120c" stroke-width="2" stroke-linejoin="round"><path d="M-12 4h24l-4 7H-8Z" fill="#c8281c"/><path d="M0 2v-15" /><path d="M2-13 11 1H2Z" fill="#f0b428"/></g>`:`<text y="${r1(b*.36)}" class="isnu sua" style="font-size:${r1(a*.74)}px">${i}</text>`
   :t==='cima'?`<path d="${EST}" transform="scale(${r1(a/46)} ${r1(a/60)})" fill="#fff6dc" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/>`:t==='salida'?'':
   `<g transform="scale(1 .82)">${['sorpresa','otra'].includes(t)?'':`<g class="ispe">${icono(t,0,0,r1(k))}</g>`}${icono(t,0,0,r1(k))}</g>`;
  return `<g transform="translate(${r1(p.x)} ${r1(p.y)})"><ellipse cx="${r1(a*.08)}" cy="${r1(c+b*.3)}" rx="${r1(a*1.1)}" ry="${r1(b*1.08)}" fill="#1b120c" opacity=".28"/><path d="M${r1(-a)} 0V${r1(c)}A${r1(a)} ${r1(b)} 0 0 0 ${r1(a)} ${r1(c)}V0Z" fill="${oscuro[t]||col}" stroke="#1b120c" stroke-width="4" stroke-linejoin="round"/>${oscuro[t]?'':`<path d="M${r1(-a)} 0V${r1(c)}A${r1(a)} ${r1(b)} 0 0 0 ${r1(a)} ${r1(c)}V0Z" fill="#1b120c" opacity=".38"/>`}<ellipse rx="${r1(a)}" ry="${r1(b)}" fill="${col}" stroke="#1b120c" stroke-width="4"/><path d="M${r1(-a*.8)} ${r1(-b*.2)}Q${r1(-a*.6)} ${r1(-b*.8)} ${r1(a*.1)} ${r1(-b*.82)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${r1(a*.09)}" stroke-linecap="round"/>${dentro}</g>`}
 const letrero1=(x,y,t)=>`<g transform="translate(${r1(x)} ${r1(y)})" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"><path d="M-78-20H78L66 0 78 20H-78l12-20Z" fill="#fff6dc"/><text y="9" class="isnu" stroke="none" style="font-size:25px">${t}</text></g>`;
 /* qué isla se ve: la de quien juega o se mueve; entre rondas, la de quien va delante */
 function mira(s){const q=s.paso==='anda'&&s.anda[0]?s.anda[0].id:!QUIETO.includes(s.paso)?I.actual(s):s.gana||'',f=s.f.find(f=>f.id===q)||s.f.slice().sort((a,b)=>b.pos-a.pos)[0];if(I.dentro(f)&&f.id===q&&s.paso!=='rifa'&&s.paso!=='cambio')return'c';return islaDe(f?f.pos:0,s.n)}
 const base=(s,v)=>v==='c'?0:v*deN(s.n),lugar=f=>I.dentro(f)?f.cue:f.pos,vista=(s,f)=>I.dentro(f)?'c':islaDe(f.pos,s.n);
 /* ---- los efectos: qué hay de nuevo en este paso. Solo se recuerda mientras la página está abierta: al recargar se sigue sin ellos ---- */
 const zonaDe=(p,n)=>{const v=islaDe(p,n),o=viaje(n)[v],q=(p-v*deN(n))*40/deN(n),j=o.zonas.findIndex(z=>q>=z.desde&&q<=z.hasta+.99);return{k:v+'-'+j,z:o.zonas[j]}};
 const xq=id=>({...quien(id),cara:redonda(id)}),salta1=()=>avanza();
 let vis={k:''},demora=null;
 function novedad(s){
  const k=G.codigo+s.n+s.cas.join(''),max=Math.max(...s.f.map(f=>f.pos));
  if(vis.k!==k){vis={k,z:new Set(),p:{},b:0,t:''};for(let i=0;i<=max;i++)if(!s.f.some(f=>f.pos===i&&i))vis.z.add(zonaDe(i,s.n).k);vis.z.add(zonaDe(0,s.n).k);s.f.forEach(f=>vis.p[f.id]=f.pos)}
  const x=s.f.find(f=>f.pos===(vis.p[f.id]??f.pos)+1);s.f.forEach(f=>vis.p[f.id]=f.pos);if(!x||s.paso==='cima')return 0;
  const z=zonaDe(x.pos,s.n);if(x.pos%deN(s.n)===0){const larga=!vis.b;vis.b=1;vis.z.add(z.k);return IslaFx.barco(xq(x.id),viaje(s.n)[islaDe(x.pos,s.n)].n,larga,salta1,viaje(s.n)[islaDe(x.pos,s.n)].id)?larga?3000:1000:0}
  if(vis.z.has(z.k)||!z.z)return 0;vis.z.add(z.k);return IslaFx.zona(z.z.nombre,z.z.det,salta1)?1500:0}
 /* la cámara se acerca a quien se mueve y vuelve */
 const mapaR=()=>{const r=document.querySelector('.ismar').getBoundingClientRect();return{r,k:Math.max(r.width/W,r.height/H)}};
 const aPantalla=(x,y)=>{const u=D3&&Isla3D.cumbre();if(u)return[u[0]+(x-50)*9,u[1]];const{r,k}=mapaR();return[r.left+r.width/2+(x/100*W-W/2)*k,r.top+r.height/2+(y/100*H-H/2)*k]};
 function camara(){
  const s=G.isla,c=document.querySelector('.iscam');if(!c)return;let t='';
  if(s.paso==='anda'&&s.anda[0]&&!quieto()&&!(s.c&&s.c.t==='juntos')){const f=I.de(s,s.anda[0].id),p=f&&VE!=='c'&&vista(s,f)===VE&&PT[f.pos-base(s,VE)];if(p){const w=c.offsetWidth,h=c.offsetHeight,k=Math.max(w/W,h/H),z=1.32,q=(v,m)=>Math.min(0,Math.max(m-m*z,m/2-v*z));t=`translate(${q(w/2+(p.x-W/2)*k,w).toFixed(0)}px,${q(h/2+(p.y-H/2)*k,h).toFixed(0)}px) scale(${z})`}}
  if(c.style.transform!==t)c.style.transform=t}
 /* la fábrica, de noche: humo en las chimeneas, un engranaje que gira a saltos, luces que tiemblan y la luna en el agua */
 const fabrica=()=>`${[[885,46],[955,54],[806,552],[853,564]].map(([x,y],i)=>[0,1].map(k=>`<circle class="ishum" style="animation-delay:-${r1(i*.9+k*2.2)}s" cx="${x}" cy="${y}" r="${i<2?15:10}"/>`).join('')).join('')}<g transform="translate(368 595)"><image class="isgir" href="img/corto/isla-engrane.webp" x="-96" y="-96" width="192" height="192"/></g>${[[790,165,62],[673,640,38],[372,200,40],[1025,560,24],[1310,905,34],[1060,205,30]].map(([x,y,r],i)=>`<circle class="istem" style="animation-delay:-${i*.7}s" cx="${x}" cy="${y}" r="${r}"/>`).join('')}${[[1440,150],[1450,330],[1470,860],[300,1090],[640,1150]].map(([x,y],i)=>`<path class="isbri" style="animation-delay:-${i}s" d="M${x} ${y}h46m14 0h16M${x+14} ${y+13}h34" fill="none" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/>`).join('')}`;
 const vida=o=>o.id==='b'?fabrica():`${o.meta?`<g class="isdes" transform="translate(800 74)"><path d="M0-78 8-9 78 0 8 9 0 78-8 9-78 0-8-9Z" fill="#fff3b0"/></g><g fill="#fff" stroke="#8fb0b4" stroke-width="1.500">${Array.from({length:12},(_,i)=>`<circle class="iscop" style="animation-delay:-${r1(i*.53)}s;animation-duration:${4+i%4}s" cx="${540+i*46}" cy="${120+(i*67)%130}" r="${4+i%3}"/>`).join('')}</g>`:''}${[[130,330],[1390,190],[1480,560],[70,900],[1330,1130],[560,1160]].map(([x,y],i)=>`<path class="isbri" style="animation-delay:-${i*.8}s" d="M${x} ${y}h46m14 0h16M${x+14} ${y+13}h34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('')}`;
 /* un obstáculo que ya ha abierto alguien no estorba a nadie: desaparece del mapa */
 const abierto=(s,c)=>c.t!=='cima'&&s.f.every(f=>(f.ok||[]).includes(c.pos));let AB='';
 let D3=false;/* el tablero, en 3D (isla3d.js) o el dibujo de siempre */
 function tablero(s,v){
  if(v==='c'){PT=Retos.CAM;R=46;return Retos.cueva(PT.map((p,i)=>casilla(i?i<I.SALIDA?I.CUEVA[i]:'cima':'salida',p,i)).join(''),W,H)}
  const o=viaje(s.n)[v],b=base(s,v),m=deN(s.n);PT=camino(o,m);if(D3)return '<div class="is3d"></div>';
  /* de atrás adelante: la de más abajo tapa a la de arriba */
  const l=PT.map((p,k)=>({p,k,i:b+k})).sort((a,c)=>a.p.y-c.p.y);
  return `<div class="iscam"><img class="isfon" src="img/corto/isla-${o.id}.webp" alt=""><svg class="ismapa" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${o.n}: casillas de la ${b||1} a la ${Math.min(s.n,b+m-1)} de ${s.n}"><defs><clipPath id="iscir"><circle r="25"/></clipPath></defs>${vida(o)}<g id="ispro"></g>
   ${l.map(({p,k,i})=>{const c=(s.ctrl||[]).find(c=>c.pos===i);return casilla(c?'control':s.cas[i],p,i,!c&&!o.meta&&k===PT.length-1)+(c&&!abierto(s,c)?Retos.enMapa(c.t,p,R):'')}).join('')}
   ${v?'':letrero1(PT[0].x-20,PT[0].y+78,'SALIDA')}<g id="isfic"></g></svg></div>`}
 /* el viaje entero, en pequeño: en qué isla va cada ficha */
 const ruta=s=>{const l=viaje(s.n);return l.length<2?'':`<ol class="isvia en-${(l[VE]||{}).id}">${l.map((o,v)=>`<li class="${v===VE?'aqui':''}"><img src="img/corto/isla-${o.id}-mini.webp" alt="${o.n}"><span>${clasifica().filter(x=>islaDe(x.s,s.n)===v).map(x=>redonda(x.id)).join('')}</span></li>`).join('')}</ol>`};
 /* la cara de cada ficha: la de quien tira, que va rotando. Sin nadie todavía, la primera de su gente */
 const rostro=id=>{const l=caras(id),c=(G.isla.cara||{})[id];return l.find(x=>x[0]===c)||l[0]||[0,quien(id).c]};
 const fotoEq=id=>{const p=quien(id).js[0];return FotoEq.lista(p)?p:null};/* un equipo lleva su foto en la ficha */
 const redonda=(id,x='')=>{const[f,c]=rostro(id),e=fotoEq(id);return e?`<span class="isro fo ${x}" style="--c:${quien(id).c}">${FotoEq.img(e)}</span>`:`<span class="isro ${x}" style="--c:${quien(id).c}">${caraSVG(f,c)}</span>`};
 /* la ficha: una sola cara, redonda, sobre la peana de su color, que lleva el número de la casilla para que nunca quede tapado */
 function ficha(id){
  const x=quien(id),[f,c]=rostro(id),w=58,e=fotoEq(id);
  return `<ellipse cx="5" cy="25" rx="34" ry="12" fill="#1b120c" opacity=".38"/><g class="isca"><g class="isbal" stroke="#1b120c" stroke-width="3.500" stroke-linejoin="round"><path d="M-28 8V20A28 11 0 0 0 28 20V8Z" fill="${x.c}"/><path d="M-28 8V20A28 11 0 0 0 28 20V8Z" fill="#1b120c" opacity=".2" stroke="none"/><ellipse cy="8" rx="28" ry="11" fill="${x.c}"/><circle cy="-26" r="35" fill="#f0b428"/><path d="M-25-40A29 29 0 0 1 4-55" fill="none" stroke="#fff6dc" stroke-width="4" stroke-linecap="round"/><circle cy="-26" r="26" fill="#fff6dc" stroke="${x.c}" stroke-width="6"/><g transform="translate(0 -26)" stroke="none">${e?FotoEq.enSvg(e,50):`<g clip-path="url(#iscir)">${caraSVG(f,c).replace('<svg ',`<svg x="${-w/2}" y="-31" width="${w}" height="${r1(w*1.26)}" `)}</g>`}</g><text y="27" class="isnu isnp" stroke="none"></text></g></g><g class="isfle"><path d="M-15-92h30L0-70Z" fill="#f0b428" stroke="#1b120c" stroke-width="4" stroke-linejoin="round"/></g>`}
 /* varias en la misma casilla: se separan sin taparse */
 const HUECO=[[[0,0]],[[-31,0],[31,0]],[[-34,-26],[34,-26],[0,34]],[[-34,-34],[34,-34],[-34,34],[34,34]]];
 function coloca(){
  const s=G.isla,g=$('isfic');if(!g)return;const firma=s.f.map(f=>f.id+rostro(f.id)[0]+quien(f.id).c+((fotoEq(f.id)||{}).fe||'')).join('|'),b=base(s,VE);
  if(g.dataset.k!==firma){const y=[...g.children].map(e=>[e.dataset.f,e.style.transform]);g.dataset.k=firma;g.innerHTML=s.f.map((f,i)=>`<g class="isf" data-f="${esc(f.id)}" style="--i:${i}">${ficha(f.id)}</g>`).join('');y.forEach(([i,t])=>{const e=[...g.children].find(e=>e.dataset.f===i);if(e&&t){e.style.transform=t;e.dataset.y=1}})}
  const va1=s.paso==='anda'&&s.anda[0]?s.anda[0].id:'',tur=!QUIETO.includes(s.paso)?I.actual(s):s.gana||'';
  s.f.forEach(f=>{const e=[...g.children].find(e=>e.dataset.f===f.id);if(!e)return;const fuera=vista(s,f)!==VE;e.classList.toggle('fuera',fuera);if(fuera){e.style.transform='';delete e.dataset.y;return}
   const p=PT[lugar(f)-b],j=s.f.filter(x=>lugar(x)===lugar(f)&&vista(s,x)===VE),i=j.findIndex(x=>x.id===f.id),m=Math.min(4,j.length),k=p.e*(m>1?1.12:1.5),[x,y]=HUECO[m-1][i%4];e.querySelector('.isnp').textContent=lugar(f)||'';
   const t=`translate(${r1(p.x+x*k)}px,${r1(p.y-R*p.e*.1+y*k)}px) scale(${k.toFixed(2)})`;if(e.style.transform!==t){e.style.transform=t;if(e.dataset.y){const c=e.querySelector('.isca');c.style.animation='none';void c.getBoundingClientRect();c.style.animation='';e.classList.add('salta')}}
   e.dataset.y=1;e.classList.toggle('toca',f.id===tur);e.dataset.o=r1(p.y+y+(f.id===va1||f.id===tur?1500:0)+i/9)});
  /* delante, la que está más abajo; y por encima de todas, la que juega. Solo se reordena si hace falta, que mover nodos corta la animación */
  const l=[...g.children],o=l.slice().sort((a,b)=>(a.dataset.o||0)-(b.dataset.o||0));if(o.some((e,i)=>e!==l[i])&&s.paso!=='anda')o.forEach(e=>g.append(e));
  /* dónde puede caer: se encienden al ir a tirar */
  pone('ispro',destinos(s).map(i=>PT[i]).map(p=>`<ellipse cx="${r1(p.x)}" cy="${r1(p.y+R*p.e*.12)}" rx="${r1(R*p.e*1.24)}" ry="${r1(R*p.e*.86)}"/>`).join(''))}
 function destinos(s){
  const tur=QUIETO.includes(s.paso)?'':I.actual(s),b=base(s,VE),f=I.de(s,tur),q=s.orden[s.i],ds=f&&q&&s.paso==='turno'?I.dadosDe(s):[],h=ds.reduce((a,d)=>a+I.maximo(d),0),z=[];const cv=I.dentro(f);if(h&&vista(s,f)===VE)for(let i=1,m=ds.reduce((a,d)=>a+I.minimo(d),0);i<=h&&(cv||!I.enControl(s,f,f.pos+i-1));i++){if(i<m&&(cv?lugar(f)+i!==I.SALIDA:!I.enControl(s,f,f.pos+i)))continue;const k=lugar(f)-b+i;if(PT[k])z.push(k)}
  return z}
 /* la escena de la casilla y la cara de cada uno, para el 3D */
 const PENA=['retrocede','pillado','pozo','cvgru'];
 function animo(s,b){const id=I.actual(s),f=I.de(s,id),c=s.c||{},o={};if(!f||I.dentro(f)||s.paso==='cima')return o;if(s.paso==='casilla'){o.escena={t:c.t,n:s.num,i:f.pos-b,id};}const mal=c.t==='pillado'||PENA.includes(c.t)||c.t==='maquina'&&c.el!==undefined&&c.cajas[+c.el]==='menos';if(['casilla','posa','eligefin','retofin'].includes(s.paso)&&c.t)o.animo={...Object.fromEntries((c.l||[]).map(i=>[i,'triste'])),...((c.l||[]).includes(id)?{}:{[id]:s.paso==='retofin'&&!c.ok||mal?'triste':'salta'})};return o}
 /* lo mismo, contado a isla3d.js */
 const EST2=`<path d="${EST}" fill="#fff6dc" stroke="#1b120c" stroke-width="4" stroke-linejoin="round" transform="scale(.3)"/>`,BARCO='<g stroke="#1b120c" stroke-width="1.600" stroke-linejoin="round"><path d="M-10 4h20l-4 6H-7Z" fill="#c8281c"/><path d="M0 3v-14"/><path d="M1.500-11 9 1H1.500Z" fill="#f0b428"/></g>';
 function en3d(){
  const c=D3&&document.querySelector('.is3d');if(!c)return;const s=G.isla,o=viaje(s.n)[VE],b=base(s,VE),va1=s.paso==='anda'&&s.anda[0]?s.anda[0].id:'',tur=!QUIETO.includes(s.paso)?I.actual(s):s.gana||'';
  const cs=PT.map((p,k)=>{const i=b+k,ct=(s.ctrl||[]).some(c=>c.pos===i),t=ct?'control':s.cas[i],mu=!ct&&!o.meta&&k===PT.length-1,num=t==='normal'&&!mu,col=t==='salida'?'#c8281c':t==='cima'?'#f0b428':mu?'#dff0f2':COL[t],dib=t==='cima'?EST2:mu?BARCO:num||t==='salida'?'':icono(t);return{t,color:col,borde:oscuro[t]||(mu?'#7fa9b5':col),txt:num?i:'',svg:dib&&`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="-12 -12 24 24">${dib}</svg>`}});
  Isla3D.pon(c,{clave:G.codigo+s.n+'|'+VE+s.cas.join(),isla:o.id,meta:!!o.meta,casillas:cs,ctrl:(s.ctrl||[]).filter(c=>PT[c.pos-b]).map(c=>({i:c.pos-b,t:c.t,ab:abierto(s,c)})),
   fichas:s.f.filter(f=>vista(s,f)===VE).map(f=>{const x=quien(f.id),[a,q]=rostro(f.id),e=fotoEq(f.id);return{id:f.id,c:x.c,r:a,foto:e?FotoEq.img(e):'',k:a+x.c+((e||{}).fe||''),i:f.pos-b}}),toca:tur,anda:va1,destinos:destinos(s),fin:s.paso==='cima',...animo(s,b)},()=>{if(aqui())pinta()})}

 /* ---- dados ---- */
 const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 const dado=(v,t='',cl='')=>`<svg class="isd ${t} ${cl}" viewBox="0 0 100 100" aria-hidden="true"><rect x="7" y="11" width="86" height="86" rx="20" class="so"/><rect x="7" y="5" width="86" height="86" rx="20" class="ca"/><g class="pu">${(PIPS[v]||[]).map(i=>`<circle cx="${26+i%3*24}" cy="${24+Math.floor(i/3)*24}" r="9.500"/>`).join('')}</g>${v?'':'<text x="50" y="66">?</text>'}</svg>`;
 const metal=d=>I.METAL[d]||'',tipos=l=>(l||[]).map(c=>Retos.dadito(c,metal(c))).join('');
 const nomDado=o=>o.tr&&!o.cue?`Cambiado con ${nom(o.tr)}`:o.cue?'Dado normal y el de oro de la cueva':o.dados.length>1?`Dado normal y de ${metal(o.dados[1])}: ${Retos.enum(I.caras(o.dados[1]))}`:'Dado normal';

 /* ---- qué dice cada casilla ---- */
 const TIT={avanza:'Viento a favor',retrocede:'Turrón blando',duelo:'¡Duelo!',otra:'¡Otra vez!',cambio:'Cambio de sitio',reto:'El atajo',sorpresa:'Sorpresa',contra:'Uno contra todos',control:'Aquí se para',pozo:'El pozo',...Casillas.TIT};
 const ent=l=>l[0]===l[1]?l[0]:l.join(' o ');
 const LEY={avanza:`Avanza ${ent(I.AVANZA)}`,retrocede:`Atrás ${ent(I.ATRAS)}`,duelo:`Uno contra uno: ganar da ${I.PREMIO_DUELO}`,otra:'Se tira otra vez',cambio:'Cambia de sitio con un equipo al azar',reto:`Acertar una pregunta con trampa da ${I.PREMIO_RETO}`,sorpresa:'Puede ser buena o mala',contra:`Cuela una historia: da ${I.ENGANO}`,control:`Nadie pasa de largo. A la cima, sumando ${I.PIDE.cima} o más`,pozo:'Se cae a la cueva: tres tiradas como mucho para salir',...Casillas.LEY};
 const cas1=n=>n===1?'1 casilla':n+' casillas',MU=I.MUEVE;
 const SOR={trineo:['Un trineo perdido','Os sube hacia la ficha de delante.'],aguinaldo:['El aguinaldo',`Avanzáis ${cas1(MU.aguinaldo)}.`],ronda:['Villancico general',`Avanza ${MU.ronda} todo el mundo.`],brindis:['Brindis por los de abajo',`Avanzan ${MU.brindis} todas las fichas menos la primera.`],resbalon:['Una cáscara de gamba',`Resbaláis ${cas1(MU.resbalon)}.`],siesta:['La sobremesa','Una cabezadita. No pasa nada.']};
 /* [nombre, qué pasa]. La frase solo sale la primera vez que alguien cae en esa clase de casilla (c.nueva); después, el nombre */
 function letrero(){const s=G.isla,c=s.c||{},n=!!c.nueva,yo1=quien(I.actual(s)).n,solo=(t,x)=>n?[t,x]:[t,''];
  if(Casillas.mia(c.t)){const l=Casillas.letrero(c,s,quien);return n||Casillas.siempre(c)?l:[l[0],'']}
  if(c.t==='avanza')return n?[TIT.avanza,`El viento empuja: avanza ${cas1(c.q)}.`]:[TIT.avanza+': +'+c.q,''];if(c.t==='retrocede')return n?[TIT.retrocede,`Se pega al suelo: atrás ${cas1(-c.q)}.`]:[TIT.retrocede+': −'+-c.q,''];
  if(c.t==='duelo')return solo(TIT.duelo,`${yo1} contra ${quien(c.con).n}. Quien gane avanza ${I.PREMIO_DUELO} o le roba ${I.ROBO} a la otra ficha.${s.f.length>2?` Quien mira apuesta: acertar da ${I.APUESTA}.`:''}`);if(c.t==='otra')return solo(TIT.otra,'Tira otra vez el dado normal.');
  if(c.t==='cambio')return s.f.length>2?solo(TIT.cambio,'Rueda el dado de los equipos: cambia de sitio con quien salga, vaya delante o detrás.'):solo(TIT.cambio,`Cambia su sitio con ${quien(c.con).n}.`);
  if(c.t==='pozo')return solo(TIT.pozo,`El suelo se abre… Abajo hay que llegar a la salida; a la tercera tirada, se sale seguro.`);if(c.t.startsWith('cv'))return Retos.enCueva(c.t,I);
  if(c.t==='control')return Retos.llega(c.k,I.pide(s,I.de(s,I.actual(s))||s.f[0]));
  if(c.t==='reto')return solo(TIT.reto,`Una pregunta con trampa y cuatro respuestas. Si acierta, avanza ${I.PREMIO_RETO}.`);if(c.t==='sorpresa')return solo(...SOR[c.k]);if(c.t==='contra')return solo(TIT.contra,`${yo1} cuenta una historia y el resto vota. Si cuela, avanza ${I.ENGANO}; si no, avanza ${I.CAZA} quien la pille.`);return['','']}

 /* ================= CÓMO SE JUEGA: un corto al empezar, y el botón «?» =================
    El corto está en isla-tuto.js. La escena va en G.isla.guia (0 = no hay), así que aguanta una recarga; pasan solas, menos la última */
 const hayContra=()=>typeof E!=='undefined'&&E&&E.isla?!E.isla.sc:!va()||G.isla.cas.includes('contra');
 const nIsla=()=>typeof E!=='undefined'&&E&&E.isla?E.isla.n||0:va()?G.isla.n:80;
 const leyenda=()=>{const caben=Casillas.caben(nIsla());return `<div class="isle8">${Object.keys(TIT).filter(k=>(k!=='contra'||hayContra())&&caben(k)).map(k=>`<p>${insignia(k)}<b>${TIT[k]}</b><small>${LEY[k]}</small></p>`).join('')}</div>`};
 /* cuántas fichas juegan; el móvil no tiene G */
 const cuantasF=()=>va()?G.isla.f.length:typeof E!=='undefined'&&E&&E.isla&&E.isla.nf||4;
 const dadosDe=i=>{const e=I.extra(i,cuantasF());return e?[I.NORMAL,e]:[I.NORMAL]};
 const premios=()=>`<div class="isg2">${[1,2,3,4].slice(0,cuantasF()).map((n,i)=>`<div style="--i:${i}"><b>${n}º</b>${tipos(dadosDe(i))}</div>`).join('')}</div>`;
 /* lo que el corto necesita saber de esta partida */
 const paraTuto=()=>{const s=G.isla;return{caras:s.f.map(f=>redonda(f.id)),islas:viaje(s.n).map(v=>v.id),juegos:juegos(),dibujo:j=>`<div>${IslaFx.dib(j.id)}</div><b>${esc(j.name)}</b>`,dados:i=>tipos(dadosDe(i)),dado,insignia,tit:TIT,ley:LEY,apuesta:I.APUESTA,contra:s.cas.includes('contra')}};
 const escenas=()=>Tuto.cuantas({islas:viaje(G.isla.n)}),hayGuia=()=>aqui()&&!eligiendo&&G.isla.paso==='mapa'&&G.isla.guia>0;
 let resto=0;
 /* parar el corto para también su reloj, que es el de programa() */
 function pausaGuia(){if(Tuto.parado()){Tuto.pausa(false);fin=Date.now()+resto;reloj=setTimeout(()=>{if(hayGuia())avanza()},resto)}else{resto=Math.max(600,fin-Date.now());clearTimeout(reloj);Tuto.pausa(true)}}
 function tuto(){
  if(hayGuia()){if(Tuto.repasando())Tuto.cierra();Tuto.pon(Math.min(G.isla.guia,escenas()),paraTuto(),{fin:'¡A jugar!',sig:avanza,atras:()=>guia(Math.max(1,G.isla.guia-1)),salta:()=>guia(0),pausa:pausaGuia},G.codigo+G.isla.num)}
  else if(!Tuto.repasando()||!va()||G.fase!=='isla'||eligiendo){if(Tuto.repasando())Tuto.cierra();Tuto.quita()}}
 if(typeof document!=='undefined')setInterval(()=>{if(document.getElementById('tuto')&&!hayGuia())tuto()},700);
 function guia(n){const s=G.isla;if(!aqui()||s.paso!=='mapa'||!s.guia)return;s.guia=Math.max(0,n);s.num++;tick();pinta();emitir()}
 /* la hoja del «?», igual en la tele y en el móvil. No toca la partida: el reloj y los turnos siguen */
 function ayuda(){
  let e=$('isayu');if(!e){e=document.createElement('dialog');e.id='isayu';document.body.append(e);e.addEventListener('click',x=>{const b=x.target.closest('[data-ay]');if(x.target===e||b)e.close();if(b&&b.dataset.ay&&aqui())Tuto.repasa(paraTuto(),()=>{if(aqui()){visto=-1;programa()}})})}
  e.innerHTML=`<h2>${NOMBRE}</h2><ol><li>Gana quien llegue antes al árbol de la cima.</li><li>Cada ronda empieza con un minijuego. Los puntos solo valen para ese minijuego: quien mejor lo hace tira antes y con mejor dado. Con dobles, un dado más.${premios()}</li>${Bolsillo.ayuda()}<li>Se tira desde el móvil y la ficha avanza lo que salga.</li><li>Antes de cada barco y de la cima hay que parar y superar un reto con los dados. Quien abre el de un barco lo abre para todos. Si no sale, la vez siguiente pide uno menos, salvo en la cima, que pide siempre ${I.PIDE.cima}.</li><li>La casilla donde caes hace algo:</li></ol>${leyenda()}<div class="ayb">${typeof G!=='undefined'&&aqui()&&!eligiendo?'<button class="btn" data-ay="tuto">Ver el tutorial</button>':''}<button class="btn red" data-ay>Volver al juego</button></div>`;
  if(!e.open)e.showModal();e.scrollTop=0}
 function botonAyuda(si){
  let b=$('isq');if(!b){if(!si)return;b=document.createElement('button');b.id='isq';b.textContent='?';b.setAttribute('aria-label','Cómo se juega a la isla');b.addEventListener('click',e=>{e.stopPropagation();ayuda()});document.body.append(b)}
  b.hidden=!si;document.body.classList.toggle('conisq',!!si);const d=$('isayu');if(!si&&d&&d.open)d.close()}
 if(typeof pasarPinta==='function')pasarPinta=(f=>()=>{f();tuto();botonAyuda(va()&&!G.prueba&&G.fase!=='podio'&&G.fase!=='sala')})(pasarPinta);
 if(typeof pintarM==='function')pintarM=(f=>()=>{f();botonAyuda(!!(M.dentro&&!M.echado&&E&&E.isla&&E.fase!=='podio'&&E.fase!=='sala'))})(pintarM);

 /* ================= TELE ================= */
 const cuatro=id=>caras(id).slice(0,4).map(([f,c])=>caraSVG(f,c)).join('');
 function puestos(){const s=G.isla,t=QUIETO.includes(s.paso)?'':I.actual(s);
  return `<p class="isroc">Casilla de cada uno, de ${s.n}</p><ol class="ispu">${clasifica().map(x=>`<li class="${x.id===t?'toca':''}" style="--c:${x.c}">${redonda(x.id)}<span class="no ${x.n.length>12?'largo':''}">${esc(x.n)}</span>${Bolsillo.icono(I.de(s,x.id).co)}<i${I.dentro(I.de(s,x.id))?' class="rtcv" title="En la cueva"':''}>${x.s}</i></li>`).join('')}</ol>`}
 function lado(){
  const s=G.isla,p=s.paso,b=seguir(),t=s.tir,x=quien(I.actual(s)||s.f[0].id);let c='';
  if(!QUIETO.includes(p)){const o=s.orden[s.i]||{dados:[]};c=`<div class="istu ${x.n.length>13||cambiable()?'largo':''}" style="--c:${x.c}">${redonda(I.actual(s),'gr')}<h3>${esc(x.n)}</h3>${p==='turno'?`<p>${t?t.n===x.n?'¡Te toca!':`Tira <b>${esc(t.n)}</b>`:'Tira la tele'}</p>`:''}<div class="isds">${tipos(p==='turno'?I.dadosDe(s):s.otra?[6]:o.dados)}</div></div><p class="islu">${luego()?`Después: <b>${nom(luego())}</b>`:'Último turno de la ronda'}</p>`}
  const gu=p==='mapa'&&s.guia;return `<h2>${gu?'Reglas':p==='cima'?'¡Cima!':'Ronda '+s.r}</h2>${c}${p==='mapa'&&!gu?Bolsillo.racha(s,quien):''}${puestos()}<div class="isbo">${b?`<button class="btn ${QUIETO.includes(p)?'big red':'ghost sm'}" data-t="sig">${esc(b)}</button>`:''}</div>`}
 const cuenta=()=>fin?`<div class="isre"><i style="animation-duration:${SEG()/prisa}ms;animation-delay:-${Math.max(0,Math.round(SEG()/prisa-(fin-Date.now())))}ms"></i></div>`:'';
 const xb={quien,redonda,puede};
 function cartel(){
  const s=G.isla,p=s.paso,c=s.c||{};
  if(p==='mapa')return s.tres?IslaElige.cartas(s.tres,quien(s.tres.id),redonda(s.tres.id),hayTres(),cuenta()):'';
  if(p==='orden')return `<div class="iscar ancho"><h2>${s.nev?'¡Nieva! Un solo dado para todos':s.sin?'Sin minijuego: dado normal para todos':'Así tiráis'}</h2><div class="isor">${s.orden.map((o,i)=>{const x=quien(o.id);return `<div style="--c:${x.c};--i:${i}"><b>${i+1}º</b><span class="cs">${cuatro(o.id)}</span><strong>${esc(x.n)}</strong><div class="isds">${tipos(o.dados)}</div><small>${nomDado(o)}</small></div>`}).join('')}</div>${Bolsillo.orden(s,xb)}</div>`;
  if(p==='pronos')return Bolsillo.pronos(s,xb);
  if(['turno','rueda','dobles','control'].includes(p)){const f=I.de(s,I.actual(s)),k=f&&(s.ctl||I.enControl(s,f));
   if(k)return Retos.control(p,k.t,{pide:s.ctl?s.ctl.pide:I.pide(s,f),ok:s.ctl&&s.ctl.ok,tot:s.ctl&&!s.ctl.mano&&s.ctl.tot,yo:xq(f.id),con:p==='control'?I.pilla(s).map(xq):[],cuesta:I.CUESTA,
    dados:p==='rueda'?s.sale.map((v,i)=>IslaFx.cubo(v,s.dados[i],metal(s.dados[i]),i)).join('')+`<b class="tot fxt">${I.total(s)-(s.dob||0)}</b>`:p==='dobles'?Retos.dobles(s,metal):''})}
  if(p==='rueda'){const t=I.total(s)-(s.dob||0);return `<div class="isti" aria-live="polite">${s.sale.map((v,i)=>IslaFx.cubo(v,(s.dados||[])[i],metal((s.dados||[])[i]),i)).join('')}<b class="tot fxt">${t}</b></div>`}
  if(p==='dobles')return Retos.dobles(s,metal);
  if(p==='casilla'){const[a,b]=letrero();return `<div class="iscar">${c.t==='cvgru'?Retos.grunon():insignia(c.t).replace('class="isi"',`class="isi re-${c.t}"`)}<h2>${esc(a)}</h2>${b?`<p>${esc(b)}</p>`:''}</div>`}
  if(p==='elige')return Casillas.elige(c,{yo:xq(I.actual(s)),tira:s.tir&&s.tir.n,op:I.esFicha(c)?c.ops.map(xq):[],cuenta:cuenta()});
  if(p==='eligefin')return Casillas.elegido(c,{yo:xq(I.actual(s)),con:c.t==='trueque'?xq(c.el):null});
  if(p==='reto'||p==='retofin'){const q=s.preg,si=c.ok,r=s.resp.reto;return `<div class="iscar ancho rtpr">${p==='reto'?'':`<h2>${si?`${c.mano?'¡Vale!':'¡Acierto!'} Avanza ${I.PREMIO_RETO}`:c.mano?'No vale':r===undefined?'Sin respuesta':'No era esa'}</h2>`}<p class="q">${esc(q.q)}</p>${Retos.opciones(q,p==='retofin',r)}${p==='reto'?`<p>${s.tir?`Contesta <b>${esc(s.tir.n)}</b> en su móvil. ${porEquipos()||unMovil()?'Su equipo puede ayudar.':''}`:'No hay nadie para contestar.'}</p>${cuenta()}`:q.n?`<p>${esc(q.n)}</p>`:''}</div>`}
  if((p==='duelo'||p==='duelofin'||p==='premio')&&s.preg){const q=s.preg,l=[I.actual(s),c.con];return `<div class="iscar ancho"><p class="q">${esc(q.q)}</p>${p!=='duelo'?`<h2>${fmt(q.a)}</h2>`:''}<div class="isdu">${l.map(i=>{const x=quien(i),t=(s.duo||{})[i],r=s.resp[i];return `<div class="${p!=='duelo'&&c.gana===i?'gana':''}" style="--c:${x.c}"><span class="cs">${t?caraSVG(t.f,t.c):cuatro(i)}</span><b>${esc(t?t.n:x.n)}</b><small>${esc(t?x.n===t.n?'':x.n:'Sin móvil')}</small><strong>${p!=='duelo'?r===undefined?'—':fmt(r):r===undefined?'…':'✓'}</strong></div>`}).join('<i>contra</i>')}</div><p>${p==='duelo'?'Los dos escriben una cifra en su móvil.':c.gana?`<b>Gana ${nom(c.gana)}.</b>${p==='premio'?` ¿Avanza ${I.PREMIO_DUELO}, o le roba ${I.ROBO} a ${nom(I.rival(s))}?`:''}`:'<b>Empate: nadie se mueve.</b>'}</p>${p==='duelo'?cuenta():''}</div>`}
  if(p==='apuesta'){const l=[I.actual(s),c.con];return `<div class="iscar ancho"><h2>¿Quién ganará?</h2><div class="isdu">${l.map(i=>{const x=quien(i),ap=Object.keys(s.resp).filter(k=>s.resp[k]===i);return `<div style="--c:${x.c}"><span class="cs">${cuatro(i)}</span><b>${esc(x.n)}</b><small>${ap.length?'Apuesta: '+ap.map(nom).join(', '):'&nbsp;'}</small></div>`}).join('<i>contra</i>')}</div><p>${Object.keys(s.apu).filter(i=>s.apu[i]&&!s.resp[i]).map(i=>esc(s.apu[i].n)).join(', ').replace(/, ([^,]*)$/,' y $1')||'Nadie más'} ${Object.keys(s.apu).filter(i=>s.apu[i]&&!s.resp[i]).length===1?'apuesta':'apuestan'} en el móvil. Acertar avanza ${I.APUESTA}.</p>${cuenta()}</div>`}
  if((p==='duelofin'||p==='premio')&&!s.preg){const ap=Object.keys(c.ap||{}).filter(i=>c.ap[i]===c.gana),g=c.gana&&quien(c.gana);return `<div class="iscar ancho">${g?`<div class="isga" style="--c:${g.c}"><span class="cs">${cuatro(c.gana)}</span></div><h2>¡Gana ${esc(g.n)}!</h2>${p==='premio'?`<p><b>¿Avanza ${I.PREMIO_DUELO}, o le roba ${I.ROBO} a ${nom(I.rival(s))}?</b> ${s.pre?`Lo elige ${esc(s.pre.n)} en su móvil.`:''}</p>${cuenta()}`:''}${ap.length?`<p>Aciertan la apuesta y avanzan ${I.APUESTA}: ${ap.map(nom).join(', ')}.</p>`:''}`:'<h2>Nadie gana el duelo</h2><p>Cada ficha se queda en su sitio.</p>'}</div>`}
  if(p==='contrafin'){const q=c.caza||[];return `<div class="iscar ancho">${insignia('contra')}<h2>${c.ella?`¡${nom(I.actual(s))} os la ha colado!`:q.length?'¡Pillada!':'Sin resolver'}</h2><p>${c.ella?`Avanza ${I.ENGANO}.`:q.length?`Avanzan ${I.CAZA}: ${q.map(nom).join(', ')}.`:'Nadie se mueve.'}</p></div>`}
  if(p==='pozo')return Retos.pozo(xq(I.actual(s)));if(p==='anda'&&s.echa)return Retos.echa();
  if(p==='rifa')return Retos.rifa(xq(I.actual(s)),otros(s),c.con);
  if(p==='cambio')return `<div class="iscar">${insignia('cambio')}<h2>¡Cambiazo!</h2><p>${nom(I.actual(s))} y ${nom(c.con)} cambian de sitio.</p></div>`;
  if(p==='cima')return `<div class="iscar"><h2>¡${nom(s.gana)} llega a la cima!</h2></div>`;
  return ''}
 const otros=s=>s.f.filter(f=>f.id!==I.actual(s)).map(f=>({...xq(f.id),id:f.id}));
 const rueda=()=>{if(quieto())ding();else IslaFx.suenaDado()};/* el número ya está sorteado: el cubo solo acaba en esa cara */
 const pone=(id,h,k)=>{const e=$(id);k=k||h;if(e&&e.k!==k){e.k=k;e.innerHTML=h;return true}return false};
 function pinta(){
  if(!aqui())return;const s=G.isla,clave=G.codigo+s.n+s.cas.join();let m=document.querySelector('.isla');const nueva=!m||m.k!==clave;document.body.dataset.fase='isla';
  if(nueva){$('app').innerHTML=`<section class="hoja isla nueva"><div class="ismar"><div class="iscen"></div><div id="isvia"></div><div id="iscar"></div></div><aside id="islad"></aside></section>`;m=document.querySelector('.isla');m.k=clave;pintar.antes='isla'+G.k;Corto.iris()}
  const v=mira(s),ab=(s.ctrl||[]).filter(c=>abierto(s,c)).length+'';const d3=v!=='c'&&Isla3D.on();if(v!==VE||nueva||d3!==D3||ab!==AB&&!d3){D3=d3;const c=document.querySelector('.iscen'),primera=nueva||VE<0||v===VE;VE=v;AB=ab;c.innerHTML=tablero(s,v);c.classList.toggle('cruza',!primera);if(!primera){c.style.animation='none';void c.offsetWidth;c.style.animation=''}/* la siguiente isla, sin prisa */const g=viaje(s.n)[v+1];if(nueva)setTimeout(()=>{IslaFx.prepara(viaje(s.n).map(x=>x.id));Retos.prepara(s.ctrl)},2500);if(g)setTimeout(()=>{new Image().src=`img/corto/isla-${g.id}.webp`},4000)}
  if(!eligiendo&&Desempate.toca(s.num)&&!Desempate.hay())Desempate.muestra().then(()=>{if(aqui()){visto=-1;programa();emitir()}});
  Casillas.nieve(s.nieve>=s.r);programa();coloca();camara();en3d();pone('islad',lado());pone('isvia',ruta(s));
  const cambia=pone('iscar',cartel(),s.paso+s.num+JSON.stringify(s.resp)+JSON.stringify(s.duo||0));$('iscar').className='p-'+s.paso;if(s.paso==='orden')pone('ibpro',Bolsillo.pro(s,xb));if(cambia)IslaFx.ajusta($('iscar'));if(cambia&&['rueda','dobles'].includes(s.paso))rueda();if(cambia&&s.paso==='rifa')Retos.gira(otros(s),s.c.con,SEG()/prisa-(fin-Date.now()));
  fichas();pasarPinta();pintarRed()}

 /* ---- lo que pide el mando del administrador (mando.js). El panel es suyo; aquí solo se hace ---- */
 let resta=0;/* lo que le quedaba al paso cuando se paró */
 const enTurno=()=>aqui()&&!QUIETO.includes(G.isla.paso);
 const duelo1=()=>aqui()&&G.isla.paso==='duelo'&&!!G.isla.preg;/* el duelo a una cifra */
 const tipoAhora=()=>duelo1()?'duelo':aqui()?G.isla.paso==='mapa'?'todos':'':G.isla.mini?G.isla.paso:'todos';
 const deDuelo=()=>[I.actual(G.isla),G.isla.c.con];
 const deMando={
  para(){resta=aqui()&&fin&&visto===G.isla.num&&!Tuto.parado()?Math.max(500,fin-Date.now()):0;clearTimeout(reloj)},
  sigue(){if(!aqui()||Tuto.parado())return;const n=G.isla.num;if(resta&&visto===n){fin=Date.now()+resta;clearTimeout(reloj);reloj=setTimeout(vence(n),resta)}else visto=-1;resta=0;const c=$('iscar');if(c)c.k='';pinta()},
  queda:()=>resta,mas(ms){if(!resta)return false;resta=Math.max(1000,resta+ms);demora={n:G.isla.num,ms:Math.max(SEG(),resta)}},entero(){if(!resta)return false;demora=null;resta=SEG()/prisa},
  refresca(){visto=-1;demora=null;IslaFx.quita();if(aqui()){const c=$('iscar');if(c)c.k='';pinta()}else pintar()},
  puedeRepetir:()=>aqui()&&I.puedeRepetir(G.isla),repite(){I.repite(G.isla);otraVez()},
  enTurno,pasa:()=>pasaTurno(),
  /* la casilla en la que ha caído no cuenta */
  puedeAnular:()=>aqui()&&I.puedeAnular(G.isla),anula(){if(!this.puedeAnular())return false;I.anula(G.isla);toast('Esa casilla no cuenta');tras()},
  mueve(id,d){const s=G.isla;if(!aqui()||s.paso==='cima')return false;I.mover(s,id,d);tick();pinta();emitir()},
  /* le toca a esa ficha, con los dados que sacó en el minijuego */
  toca(id){const s=G.isla,k=s.orden.findIndex(o=>o.id===id);if(!enTurno()||k<0)return false;if(I.apunta)I.apunta(s);if(s.ctl)s.ctl=null;['co','vuelta','sigo'].forEach(k=>delete s[k]);s.i=k;s.otra=0;s.c=null;s.anda=[];s.paso='turno';s.num++;tras()},
  /* turnoAntes y decide de este archivo, si están, dejan además la tele en ese paso */
  antes:()=>I.puedeAntes?va()&&!G.prueba&&(aqui()||!!G.isla.mini)&&I.puedeAntes(G.isla):aqui()&&!!I.turnoAntes,atras(){if(typeof turnoAntes==='function')return turnoAntes();const s=G.isla;if(I.turnoAntes(s)===false)return false;s.resp={};demora=null;visto=-1;if(s.paso==='turno')tirador(1);pinta();emitir()},
  /* el reto, por superado o por fallado; vale también cuando ya se ha dicho que no */
  reto:()=>aqui()&&(I.puedeDecidir?I.puedeDecidir(G.isla):['reto','retofin'].includes(G.isla.paso)),
  decide(ok){const s=G.isla;if(!this.reto())return false;if(typeof decide==='function')return decide(ok);if(s.paso==='retofin'){s.c.ok=ok?1:0;s.num++;pinta();emitir();return}if(I.decide)I.decide(s,ok);else I.resuelve(s,ok);tras()},
  /* quién gana: el duelo, también cuando ya se ha dicho y aún no se ha cobrado; y el minijuego, al ver el orden de tirada */
  duelo:()=>duelo1()||aqui()&&['duelofin','premio'].includes(G.isla.paso)?deDuelo():aqui()&&G.isla.paso==='orden'?G.isla.orden.map(o=>o.id):null,
  gana:()=>!aqui()?'':G.isla.paso==='orden'?G.isla.orden[0].id:['duelofin','premio'].includes(G.isla.paso)?G.isla.c.gana:'',
  ganaDuelo(id){const s=G.isla;if(!this.duelo())return false;if(s.paso==='orden'){if(!id)return false;I.primero(s,id)}else{s.paso='duelo';delete s.pre;I.resuelve(s,id)}tras()},
  /* otro minijuego para lo mismo: la ronda, el duelo o uno contra todos. En «uno contra todos» valen también los de siempre: con ellos la ficha tiene que quedar por delante de todas */
  otros(){const t=tipoAhora();if(!t)return[];const no=aqui()?'':G.juego;return[...valen(t,t==='duelo'?deDuelo():null),...(t==='contra'?valen('todos'):[])].filter((j,i,l)=>j.id!==no&&l.indexOf(j)===i)},
  otro(id){
   const s=G.isla,t=tipoAhora(),l=this.otros();if(!t||!l.length)return false;const m=l.filter(j=>G.cfg.juegos.includes(j.id)),v=m.length?m:l,q=v.filter(j=>!s.hechos.includes(j.id)),de=q.length?q:v,j=id?l.find(j=>j.id===id):de[Math.floor(rnd()*de.length)];if(!j)return false;
   IslaFx.quita();if(aqui()){if(t==='todos'){s.guia=0;delete s.tres;/* lo que se estaba eligiendo (isla-elige.js) */s.paso='juego';s.num++}else{s.preg=null;s.resp={}}}else G.hechos.pop();
   s.mini=t==='todos'?'':j.id;arranca(j,!!id)}};
 function pasaTurno(){const s=G.isla;if(QUIETO.includes(s.paso))return;const v=I.actual(s);I.apunta(s);s.i++;s.otra=0;s.c=s.ctl=null;s.anda=[];['co','vuelta','sigo'].forEach(k=>delete s[k]);if(s.i>=s.orden.length)I.cierra(s);else{s.num++;s.paso='turno'}toast('Pasa el turno de '+quien(v).n);tras()}
 /* para el mando. Hacen lo mismo que IslaMotor.turnoAntes y decide, y además dejan la tele en ese paso, aunque haya un duelo en marcha. Devuelven si se ha podido */
 function turnoAntes(){
  if(!va()||eligiendo||G.prueba)return false;const s=G.isla,mini=!!s.mini;if(G.fase!=='isla'&&!mini||!I.puedeAntes(s))return false;
  clearTimeout(reloj);if(mini&&G.fase!=='isla')dejarRonda();s.mini='';s.guia=0;s.preg=null;I.turnoAntes(s);IslaFx.quita();demora=null;tirador();s.resp={};toast('Vuelve a tirar '+quien(I.actual(s)).n);if(G.fase==='isla')otraVez();else{music('ambiente');entra()}return true}
 function decide(ok){if(!aqui()||eligiendo||!I.puedeDecidir(G.isla))return false;clearTimeout(reloj);const s=G.isla;I.decide(s,ok);if(s.paso==='control')s.resp={};tras();return true}
 const puedeAntes=()=>va()&&!eligiendo&&!G.prueba&&(G.fase==='isla'||!!G.isla.mini)&&I.puedeAntes(G.isla),puedeDecidir=()=>aqui()&&!eligiendo&&I.puedeDecidir(G.isla);
 if(typeof document!=='undefined')document.addEventListener('click',e=>{
  if(aqui()&&!eligiendo&&e.target.closest('.ismar')&&['rueda','dobles','control','anda','cae','posa','casilla','rifa','pozo'].includes(G.isla.paso)){avanza();return}/* tocar el mapa salta la animación */
  const b=e.target.closest('[data-is]');if(!b||!aqui()||eligiendo)return;A();const k=b.dataset.is;
  if(k.startsWith('tres:')){eligeTres(k.slice(5));return}});

 /* ================= MÓVIL ================= */
 function paraMovil(){
  const s=G.isla;if(!['isla','podio'].includes(G.fase))return{num:0,n:G.isla.n,nf:G.isla.f.length,sc:G.isla.cas.includes('contra')?0:1};const c=s.c||{},p=s.paso,[a,b]=p==='casilla'?letrero():['',''];
  const app=p==='apuesta',l2=[I.actual(s),c.con];
  return{num:s.num,nf:s.f.length,des:Desempate.toca(s.num)?1:0,sc:s.cas.includes('contra')?0:1,gu:p==='mapa'&&s.guia||0,...(p==='mapa'&&s.tres?{tr:IslaElige.paraMovil(s.tres)}:{}),paso:p,camb:cambiable()?1:0,n:s.n,r:s.r,a:QUIETO.includes(p)?'':I.actual(s),t:s.tir?{id:s.tir.id,n:s.tir.n}:null,fs:clasifica().map(x=>({id:x.id,n:x.n,c:x.c,s:x.s,p:I.puesto(s,x.id),...(I.dentro(I.de(s,x.id))?{cv:1}:{}),...(I.de(s,x.id).co?{co:I.de(s,x.id).co}:{})})),de:Object.fromEntries(lista().map(x=>[x.id,fichaDe(x)])),
   dados:p==='orden'?s.orden.map(o=>[o.id,o.dados]):p==='turno'?I.dadosDe(s):p==='rueda'?s.sale:p==='dobles'?[s.dob]:0,ds:p==='rueda'?s.dados:p==='dobles'?[6]:0,tx:[a,b],...(p==='turno'&&I.de(s,I.actual(s))&&I.pide(s,I.de(s,I.actual(s)))?{pi:I.pide(s,I.de(s,I.actual(s)))}:{}),...(p==='control'&&s.ctl?{g:s.ctl.ok,pi:s.ctl.pide,...(s.ctl.t==='cima'?{cm:1}:{})}:{}),rep:I.puedeRepetir(s)?1:0,
   ...(p==='reto'||p==='duelo'?{q:s.preg.q}:{}),...(p==='reto'?{op:s.preg.op}:{}),...(p==='duelo'?{duo:Object.fromEntries(Object.keys(s.duo).map(i=>[i,(s.duo[i]||{}).id||''])),ok:Object.keys(s.resp)}:{}),...(p==='duelofin'||p==='premio'?{g:c.gana}:{}),...(app?{duo:Object.fromEntries(Object.keys(s.apu).map(i=>[i,(s.apu[i]||{}).id||''])),par:l2.map(i=>[quien(i).n,quien(i).c]),ok:Object.keys(s.resp)}:{}),...Casillas.paraMovil(s,quien),...Bolsillo.paraMovil(s),...(p==='premio'?{pr:(s.pre||{}).id,rv:quien(I.rival(s)).n}:{}),...(p==='contrafin'?{g:c.ella?I.actual(s):'',cz:c.caza}:{}),...(p==='retofin'?{g:c.ok}:{}),...(p==='cambio'?{g:c.con}:{})}}
 const cifra={q:'',v:''};let mando1=null,vib=0;/* lo enviado se repite hasta que la tele pasa de paso */
 const manda1=(a,v)=>{const s=E.isla;mando1={n:s.num,a,v,t:Date.now()};vibra(30);if(redM&&redM.vivo())redM.decir({t:'isla',id:M.id,n:s.num,a,v});mvFir.mvcuerpo='';pintarM()};
 if(typeof document!=='undefined')setInterval(()=>{if(!mando1||typeof E==='undefined'||!E||!E.isla||!redM)return;const s=E.isla;if(s.num!==mando1.n||(s.ok||[]).includes((s.de||{})[M.id])){mando1=null;return}if(Date.now()-mando1.t>1500&&redM.vivo()){mando1.t=Date.now();redM.decir({t:'isla',id:M.id,n:mando1.n,a:mando1.a,v:mando1.v})}},500);
 function movil(){
  const s=E.isla,p=s.paso,yo1=s.de[M.id],f=s.fs.find(x=>x.id===yo1),mio=s.t&&s.t.id===M.id&&['turno','reto','elige'].includes(p),act=s.fs.find(x=>x.id===s.a)||{n:''},env1=mando1&&mando1.n===s.num;
  const sitio=f?`<div class="ism" style="--c:${f.c}"><b>${f.s||f.cv?f.p+'º':'¡Ya!'}</b><span>${f.cv?'En la cueva':f.s?`en la carrera. ${f.s<s.n?s.n-f.s===1?'¡Falta 1!':'Faltan '+(s.n-f.s):'¡La cima!'}`:'Todos en la salida'}</span></div>${Bolsillo.mio(s,f)}`:'';let h='';
  if((mio||p==='orden'&&E.fase==='isla'&&!s.des&&Bolsillo.pide(s,yo1)||s.tr&&!s.tr.ya&&s.tr.f===yo1||p==='premio'&&s.pr===M.id||(p==='duelo'||p==='apuesta')&&s.duo[yo1]===M.id)&&vib!==s.num){vib=s.num;vibra([70,40,70])}
  if(E.fase==='podio')h=espera(f&&f.p===1?s.fs[0].s>=s.n?'¡Habéis llegado a la cima!':'¡Vais los primeros!':'Fin de la escalada','',f&&f.p===1?7:8);
  else if(s.des)return[espera('¡Empate!','Mira la tele: decide el dado.',4)+sitio,'dado'+s.num];
  else if(p==='turno'&&mio)h=env1?espera(mando1.a==='tira'?'Rodando…':'¡Comodín!','Mira la tele.',7):`<h2>${E.uno?`Tira ${esc(s.t.n)}`:'¡Te toca tirar!'}</h2><button class="istira" data-m="isla" data-a="tira" aria-label="Tirar el dado">${(s.dados||[6]).map((c,i)=>Retos.dadito(c,metal(c))).join('')}<span>¡Tirar!</span></button>${s.pi?`<p class="rtpi">Hace falta sumar <b>${s.pi} o más</b></p>`:''}${Bolsillo.movilTurno(s)}`;
  else if((p==='rueda'||p==='dobles')&&s.t&&s.t.id===M.id)h=`<h2>${p==='dobles'?'¡Dobles! Un dado más':'¡A rodar!'}</h2><div class="isti ismv">${(s.dados||[]).map((v,i)=>IslaFx.cubo(v,(s.ds||[])[i]||6,metal((s.ds||[])[i]),i)).join('')}</div>`;
  else if(p==='turno')h=espera(s.t?`Tira ${esc(s.t.n)}`:'Tira la tele',act.id===yo1?'Es de los vuestros: ¡ánimo!':'Mira la tele.',4);
  else if(p==='reto')h=mio?env1?espera('Enviado','Mira la tele.',4):`<p class="rtqa"><b>El atajo:</b> ${E.uno?'contesta '+esc(s.t.n):'contestas tú'}. Acertar da ${I.PREMIO_RETO} casillas.</p><p class="qm rtqm">${esc(s.q)}</p><div class="rtbo">${(s.op||[]).map((o,i)=>`<button class="btn" data-m="isla" data-a="op${i}"><i>${'ABCD'[i]}</i><span>${esc(o)}</span></button>`).join('')}</div>`:espera(act.id===yo1?'¡Ayuda a '+esc((s.t||{}).n||'tu equipo')+'!':'El atajo de '+esc(act.n),esc(s.q));
  else if((p==='elige'||p==='eligefin')&&s.el)h=p==='elige'&&mio?env1?espera('Enviado','Mira la tele.',4):Casillas.movil(s.el):espera(...Casillas.espera(s.el,p,act.id===yo1));
  else if(p==='duelo'){const m=s.duo[yo1]===M.id;h=m&&!s.ok.includes(yo1)&&!env1?`<h2>¡Duelo!</h2><p class="qm">${esc(s.q)}</p><div class="uno"><input id="iscif" class="tin" inputmode="decimal" autocomplete="off" enterkeyhint="send" aria-label="Tu cifra" placeholder="Tu cifra" value="${esc(cifra.q===s.q?cifra.v:'')}"></div><p class="fallo" id="mverr" role="alert"></p><button class="btn big red" data-m="isla" data-a="cifra">Enviar</button>`:espera(m?'Cifra enviada':'¡Duelo!',m?'Mira la tele.':esc(s.q),m?4:0)}
  else if(p==='apuesta'){const m=s.duo[yo1]===M.id;h=m&&!s.ok.includes(yo1)&&!env1?`<h2>¿Quién ganará el duelo?</h2><p>Si aciertas, avanzáis ${I.APUESTA}.</p><div class="isap">${s.par.map(([n,c],i)=>`<button class="btn big" style="background:${esc(c)}" data-m="isla" data-a="a${i}">${esc(n)}</button>`).join('')}</div>`:espera(m?'Apuesta hecha':s.par.some((x,i)=>s.fs.some(f=>f.id===yo1&&f.n===x[0]))?'¡Vais a un duelo!':'Apuestas',m?'Mira la tele.':s.par.map(x=>esc(x[0])).join(' contra '),m?4:7)}
  else if(p==='premio')h=s.pr===M.id&&!env1?`<h2>¡Duelo ganado!</h2><p>¿Qué hacéis?</p><div class="isap"><button class="btn big red" data-m="isla" data-a="avanza">Avanzar ${I.PREMIO_DUELO}</button><button class="btn big" data-m="isla" data-a="roba">Robar ${I.ROBO} a ${esc(s.rv)}</button></div>`:espera(s.g===yo1?'¡Duelo ganado!':'Gana '+esc((s.fs.find(x=>x.id===s.g)||{}).n||''),'Mira la tele.',s.g===yo1?7:4);
  else if(p==='contrafin')h=espera(s.g?s.g===yo1?'¡Os lo han creído!':'¡Os la han colado!':(s.cz||[]).includes(yo1)?'¡Pillada! Avanzáis '+I.CAZA:'Mira la tele','',s.g===yo1||(s.cz||[]).includes(yo1)?7:8);
  else if(p==='orden'){const o=(s.dados||[]).find(x=>x[0]===yo1);h=o?`<h2>${s.dados.indexOf(o)?`Tiráis en el turno ${s.dados.indexOf(o)+1}`:'¡Tiráis los primeros!'}</h2><div class="isds gr">${tipos(o[1])}</div>${Bolsillo.movilOrden(s,yo1,env1)}`:espera('Mira la tele','')}
  else if(p==='pronos')h=Bolsillo.movilPronos(s,yo1);
  else if(p==='casilla')h=espera(esc(s.tx[0]),esc(s.tx[1]),act.id===yo1?7:4);
  else if(p==='control')h=espera(s.g?'¡Superado!':'¡Casi!',s.g?'Mira la tele.':`Hacía falta sumar ${s.pi}. ${s.cm?'Otra vez será.':'La próxima vez, uno menos.'}`,s.g?7:8);
  else if(p==='pozo')h=espera(act.id===yo1?'¡Os caéis al pozo!':'¡Al pozo!',act.id===yo1?'Con los dados buscáis la salida. En tres tiradas, fuera seguro.':'Mira la tele.',act.id===yo1?8:4);
  else if(p==='rifa')h=espera('¿Con quién se cambia?','Rueda el dado de los equipos.',4);
  else if(p==='cambio')h=espera(s.g===yo1||act.id===yo1?'¡Cambiáis de sitio!':'¡Cambiazo!','Mira la tele.',s.g===yo1||act.id===yo1?7:4);
  else if(p==='retofin')h=espera(s.g?'¡Acierto!':'No era eso','Mira la tele.',s.g?7:8);
  else if(p==='duelofin')h=espera(s.g?s.g===yo1?'¡Duelo ganado!':'Gana '+esc((s.fs.find(x=>x.id===s.g)||{}).n||''):'Empate','Mira la tele.',s.g===yo1?7:4);
  else if(p==='cima')h=espera('¡Cima!','Mira la tele.',7);
  else if(p==='mapa'&&s.gu)return['<div class="isgum">'+espera('Cómo se juega','Mira la tele.',2)+(E.cap===M.id?'<button class="btn ghost" data-m="isla" data-a="salta">Saltar</button>':'')+'</div>','gu'+s.num+(E.cap===M.id)];
  else if(p==='mapa'&&s.tr)h=IslaElige.movil(s.tr,yo1===s.tr.f,(s.fs.find(x=>x.id===s.tr.f)||{}).n||'',env1);
  else if(p==='mapa')h=espera('La isla del turrón','Ahora, un minijuego: decide quién tira primero y con qué dados.',2);
  else h=espera(act.id===yo1?'¡Se mueve vuestra ficha!':'Se mueve '+esc(act.n),'Mira la tele.',act.id===yo1?7:4);
  if(E.cap===M.id&&s.rep&&E.fase==='isla'&&!mio)h+='<button class="btn ghost" data-m="isla" data-a="repite">Repetir la última tirada</button>';
  /* mientras se escribe la cifra no se repinta, haga lo que haga el rival y aunque cambie de paso la tele: borraría lo escrito y el foco */
  if(p==='duelo'&&h.includes('id="iscif"'))return[h+sitio,'duel'+s.q];
  return[h+sitio,String(s.num).padStart(4,'_')+p+mio+env1+s.r+E.fase+(p==='duelo'||p==='apuesta'?s.ok.includes(yo1)+(s.duo[yo1]||''):'')+(s.pr||'')+(p==='orden'?(s.pro||{})[yo1]||'':'')+(f&&f.co||'')+(['turno','reto','elige'].includes(p)?(s.t||{}).id:'')+(f?f.s+'/'+f.p:'')+(E.cap===M.id)]}
 if(typeof ACM!=='undefined'){
  ACM.isla=b=>{if(!E.isla)return;const a=b.dataset.a;if(a==='cifra'){const v=num($('iscif').value);if(v===null){mvFalla('Escribe solo la cifra, con números.',$('iscif'));return}manda1(a,v);return}
   if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}if(a.startsWith('op')){manda1('op',+a[2]);return}if(['repite','atras','salta'].includes(a)){b.disabled=true;redM.decir({t:'isla',id:M.id,n:E.isla.num,a});return}manda1(a)};
  document.addEventListener('input',e=>{if(e.target.id==='iscif'){cifra.q=E.isla.q;cifra.v=e.target.value}});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='iscif'){e.preventDefault();ACM.isla({dataset:{a:'cifra'}})}})}

 /* ================= SALA Y PODIO ================= */
 /* los minutos, de pruebas/isla.cjs con cuatro fichas */
 const resumen1=()=>`Carrera hasta la cima, con dado y minijuegos. Corta, unos 20 min; normal, 45; larga, 65`;
 const rotulo=()=>G.isla.mini?G.isla.paso==='contra'?'Uno contra todos':'Duelo en la isla':rondas()>1?`Ronda ${G.ronda} de ${rondas()}`:`Ronda ${G.isla.r} en la isla`;
 /* ================= EN LA ISLA NO HAY TURRONES =================
    Los textos de los juegos dicen «cobráis 5 turrones» y aquí son puntos del minijuego. Se cambia en un solo sitio, según aparecen en la página,
    y vale para la tele, los móviles, los avisos y el mando. No se tocan los nombres propios (La isla del turrón) ni lo que venga de una
    pregunta o haya escrito alguien, que está en G.d. */
 const TU=/turrones|\b(?:1|un)\s+turrón\b/i,TUS=/turrones|\b(1|un)(\s+)turrón\b/gi;
 const enIsla=()=>typeof G!=='undefined'&&G?va()||G.fase==='sala'&&!!G.cfg.isla:typeof E!=='undefined'&&!!E&&!!E.isla;
 function ajenos(o,l,k){if(typeof o==='string'){if(TU.test(o)&&!['fin','por','nota'].includes(k))l.push(o)}else if(o&&typeof o==='object')Object.keys(o).forEach(i=>ajenos(o[i],l,k==='por'?k:i));return l}
 function puntos(t,no=[]){
  const q=no.find(x=>t.includes(x));if(q){const i=t.indexOf(q);return puntos(t.slice(0,i),no)+q+puntos(t.slice(i+q.length),no)}
  return t.replace(TUS,(m,n,e)=>n?n+e+'punto':m[0]==='T'?'Puntos':'puntos')}
 function limpia(n,no){
  if(n.nodeType===3){if(!TU.test(n.data)||n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))return;const x=puntos(n.data,no());if(x!==n.data)n.data=x;return}
  if(n.nodeType!==1||!TU.test(n.textContent))return;const w=document.createTreeWalker(n,4);while(w.nextNode())limpia(w.currentNode,no)}
 function vigila(){
  new MutationObserver(l=>{if(!enIsla())return;let v;const no=()=>v||(v=ajenos((typeof G!=='undefined'&&G||E).d,[]));
   l.forEach(m=>{if(m.type==='characterData')limpia(m.target,no);else m.addedNodes.forEach(n=>limpia(n,no))})}).observe(document.body,{childList:true,subtree:true,characterData:true})}
 if(typeof document!=='undefined'&&document.body&&typeof MutationObserver!=='undefined')vigila();
return{respuesta,puntos,turnoAntes,decide,puedeAntes,puedeDecidir,on,va,vuelve,cambiable,cambia,grupos,bandos,pareja,cuentan,duelistas,rotulo,tipo,valen,avanza,seguir,late,oye,cambiaId,clasifica,juegos,cabe,resumen:resumen1,pinta,paraMovil,movil,pasoM,notas,sigue(){if(!aqui())return;visto=-1;pinta()},en3d:()=>D3,prisa:x=>{prisa=x;IslaFx.velocidad(x)},tras,quien,fichaDe,mando:deMando}
})();
