/* ================= LA ISLA DEL TURRÓN: un modo de la partida normal, con tablero, dado y minijuegos =================
   Usa la sala, los equipos, los móviles y los JUEGOS de siempre: aquí solo están el tablero y sus pasos. Las reglas, en isla-motor.js.
   Hay una fase nueva, «isla». Todo lo suyo vive en G.isla (el estado del motor y unos campos más), así que la tele se puede recargar.
   tele.js, movil.js y pasar.js solo llaman a Isla en unas pocas líneas. Entre minijuegos no hay ruleta ni tabla: fase() lo desvía aquí.
   Una ficha es lo mismo que una fila de clasif(): 'e0' por equipos, y si no, el identificador del jugador o de su equipo.
   A los móviles solo les llega paraMovil(): nunca la respuesta de la pregunta (G.isla.preg.a). */
const Isla=(()=>{
 const I=IslaMotor,rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
 const on=()=>typeof G!=='undefined'&&!!G&&!!G.cfg.isla,va=()=>typeof G!=='undefined'&&!!G&&!!G.isla,aqui=()=>va()&&G.fase==='isla';
 const NOMBRE='La isla del turrón',DADO=['','oro','plata','bronce'];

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
  cerca:'todos',time:'todos',reto:'todos',dibujo:'todos',quien:'todos',
  busca:'equipos',/* sin equipos, alguien hace de juez y no compite */
  maletin:'duelo',c_maletines:'duelo',c_robar:'duelo',c_sinreir:'duelo',c_suena:'duelo',c_torre:'duelo',c_mimica:'duelo',c_anuncio:'duelo',c_doblaje:'duelo',c_palabra:'duelo',
  c_espejo:'duelo',c_cancion:'duelo',c_objeto:'duelo',c_labios:'duelo',c_quiensoy:'duelo',c_cinco:'duelo',c_telepatia:'duelo',
  trola:'contra',
  bicho:'',/* caer en la casilla delataría quién es el impostor */ subasta:'',/* no son dos bandos ni da puesto */ c_mentiroso:''/* es de tres contra el público */};
 const carta1=j=>Cara.es(j.id)&&JuegosCara.find(x=>'c_'+x.id===j.id);
 const tipo=j=>j.isla!==undefined?j.isla:TABLA[j.id]!==undefined?TABLA[j.id]:carta1(j)&&['equipos','repartir'].includes(carta1(j).res)?'duelo':'';
 const personas=id=>unMovil()?((G.j[id]||{}).m||[]).map(m=>m.i):suyos(id).filter(vivo).map(p=>p.id);
 const FORM=['1c1','2c2','3c3'],caben=(c,l)=>FORM.filter(x=>c.formatos.includes(x)&&l.every(id=>personas(id).length>=+x[0]));
 /* los que se pueden jugar ahora para eso. l: las dos fichas del duelo */
 const valen=(t,l)=>{const n=presentes();return JUEGOS.filter(j=>{const k=tipo(j);if(n<minDe(j)||k!==t&&!(t==='todos'&&k==='equipos'&&deEquipos()))return false;
  return t!=='duelo'||l.every(i=>personas(i).length)&&(!carta1(j)||caben(carta1(j),l).length>0)})};
 /* se respeta lo que se haya marcado en «Juegos». En la ronda normal siempre tiene que haber alguno; en las casillas, no */
 function lista1(t,l){const v=valen(t,l),m=v.filter(j=>G.cfg.juegos.includes(j.id));return m.length||t!=='todos'?m:v}
 const juegos=()=>lista1('todos');
 function siguiente(t,l){const s=G.isla,v=lista1(t,l);let q=v.filter(j=>!s.hechos.includes(j.id));if(!q.length&&v.length){const ids=v.map(j=>j.id),u=s.hechos.filter(i=>ids.includes(i)).at(-1);s.hechos=s.hechos.filter(i=>!ids.includes(i));q=v.filter(j=>j.id!==u);if(!q.length)q=v}return q[Math.floor(rnd()*q.length)]}
 function lanza(){
  const j=siguiente('todos'),s=G.isla;if(!j){toast('No hay ningún minijuego para esta gente');I.ordena(s,null,rnd);entra();return}
  s.paso='juego';s.num++;arranca(j)}
 function arranca(j){const s=G.isla;s.hechos.push(j.id);G.juego=j.id;G.hechos.push(j.id);G.ronda=0;G.cambios=0;G.d={};G.resp={};G.k=azar(4);fanfare();fase('cartel')}
 /* la nota de cada ficha. En los de acercarse cuenta la mejor respuesta de cada una, aunque no haya cobrado; en los demás, la media por persona */
 function notas(){
  const d=G.d||{},g=G.juego,o={};if(!d.pts)return null;
  G.isla.f.forEach(f=>{const js=suyos(f.id);
   if((g==='cerca'||g==='time')&&d.res&&G.it){const l=js.map(p=>d.res[p.id]).filter(r=>r!==undefined).map(r=>g==='time'?r.x:-Math.abs(r-G.it.a));if(l.length)o[f.id]=Math.max(...l);return}
   /* de cada equipo sale una persona: vale lo que saque */
   if(g==='busca'){o[f.id]=Math.max(0,...js.map(p=>d.pts[p.id]||0));return}
   const l=js.filter(p=>vivo(p)||d.pts[p.id]);o[f.id]=l.reduce((a,p)=>a+(d.pts[p.id]||0),0)/Math.max(1,l.length)});
  return Object.keys(o).length?o:null}

 /* ================= DUELO Y UNO CONTRA TODOS, con los juegos de siempre ================= */
 const enDuelo=()=>va()&&G.isla.paso==='duelo'&&!!G.isla.mini,duelistas=()=>enDuelo()?[I.actual(G.isla),G.isla.c.con]:null;
 /* los de cara a cara: en vez de su sorteo, las dos fichas del duelo. undefined = no es cosa nuestra; null = no hay gente */
 function bandos(j,cu){
  const d=duelistas();if(!d)return undefined;const f=caben(j,d);if(!f.length)return null;
  const q=f[Math.floor(rnd()*f.length)],jug=i=>cu.jug[i]||0,eq=d.map(id=>Sorteo.baraja(personas(id)).sort((a,b)=>jug(a)-jug(b)).slice(0,+q[0])),van=eq.flat();
  return{f:q,eq,resto:Sorteo.reparteResto(G.isla.f.flatMap(x=>personas(x.id)).filter(i=>!van.includes(i)),cu),nom:d.map(i=>quien(i).n),col:d.map(i=>quien(i).c)}}
 /* El maletín: una persona de cada ficha, y a suertes quién mira y quién decide */
 function pareja(){const d=duelistas();if(!d)return null;const l=d.map(i=>elige(i)).map((x,k)=>x?x.id:(suyos(d[k])[0]||{}).id);if(!l[0]||!l[1])return null;return rnd()<.5?l:l.reverse()}
 /* ¿Verdad o trola?: cuenta alguien de la ficha que ha caído */
 const cuentan=p=>!va()||G.isla.paso!=='contra'||fichaDe(p)===I.actual(G.isla);
 /* quién ha ganado el duelo: la ficha que haya cobrado más entre quienes jugaban */
 function ganaDuelo(){
  const d=G.d||{},l=duelistas();if(!l||!d.pts)return '';if(G.juego==='maletin'){const p=G.j[d[d.gana]];return p&&Object.keys(d.pts).length?fichaDe(p):''}
  const x=l.map(id=>Math.max(0,...suyos(id).filter(p=>!d.jug||d.jug.includes(p.id)).map(p=>d.pts[p.id]||0)));return x[0]===x[1]?'':l[x[0]>x[1]?0:1]}
 /* ella engaña si no acierta más de la mitad de los rivales; si no, avanzan las fichas donde ha acertado más de la mitad */
 function ganaContra(){
  const s=G.isla,d=G.d||{},R=G.resp||{},a=I.actual(s);if(!d.era)return null;const bien={},n={};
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
  G.isla={...I.nueva(ids,G.cfg.dur,rnd,JUEGOS.some(j=>tipo(j)==='contra'&&G.cfg.juegos.includes(j.id))?[]:['contra']),con:{},hechos:[],ya:{},resp:{}};entra();sello('¡Todos a la isla!')}
 function entra(){G.hasta=0;G.juego='';G.d={};G.resp={};G.final=false;G.turno=null;G.k=azar(4);fase('isla')}
 /* fase('ruleta') y fase('tabla') acaban aquí: empieza la partida, o se vuelve del minijuego (jugado o saltado) */
 function vuelve(){
  if(!va()){empieza();return}
  if(G.isla.paso==='juego'){const n=notas();pon();I.ordena(G.isla,n,rnd);drumroll(.7)}
  else if(G.isla.mini){const s=G.isla,p=s.paso;if(p==='duelo')I.resuelve(s,ganaDuelo());if(p==='contra')I.resuelve(s,ganaContra());s.mini='';music('ambiente');entra();ruido(s.paso);return}
  music('ambiente');entra()}
 /* más de cuatro personas sueltas: por equipos. Devuelve si se puede empezar */
 function prepara(){const n=lista().length;if(G.cfg.eq===0&&n>4){G.cfg.eq=n>7?4:n>5?3:2;barajar();return true}return false}
 function cabe(){
  if(unMovil()&&lista().length>4){toast('En la isla caben cuatro equipos');return false}
  if(prepara()){toast('Sois más de cuatro: os hemos puesto por equipos');pintar();panel();emitir();return false}return true}

 /* ---- quién tira: rota entre quienes tienen el móvil encendido ---- */
 function elige(id,no){
  const s=G.isla,y=s.ya[id]=s.ya[id]||{},js=suyos(id).filter(vivo);
  const l=unMovil()?js.flatMap(p=>(p.m||[]).map(m=>({id:p.id,n:m.n,k:m.i,f:m.f,c:p.c}))):js.map(p=>({id:p.id,n:p.n,k:p.id,f:p.f,c:p.c}));
  const v=l.filter(x=>x.id!==no||unMovil());if(!v.length)return null;const m=Math.min(...v.map(x=>y[x.k]||0)),x=v.find(x=>(y[x.k]||0)===m);y[x.k]=m+1;return x}
 /* quien tira ahora: si ya estaba puesta una persona de esta ficha y sigue ahí (tirada repetida, ficha movida a mano), no se cambia */
 function tirador(sigue){const s=G.isla,a=I.actual(s),t=s.tir;if(!(sigue&&t&&G.j[t.id]&&vivo(G.j[t.id])&&fichaDe(G.j[t.id])===a))s.tir=elige(a)}
 /* ---- la pregunta del atajo y la del duelo: una cifra ---- */
 function falsa(a,q){
  const ano=/\baño\b/i.test(q)&&a>1000&&a<2100,s=rnd()<.5?-1:1;let v;
  if(ano)v=a+s*(8+Math.floor(rnd()*28));else if(Number.isInteger(a)&&Math.abs(a)<12)v=Math.max(0,a+s*(1+Math.floor(rnd()*3)));
  else{v=a*(s>0?1.35+rnd()*.7:.45+rnd()*.3);const e=10**(Math.floor(Math.log10(Math.abs(v)||1))-1);v=Math.round(v/e)*e;v=+v.toFixed(3)}
  if(ano&&v>new Date().getFullYear())v=a-10;return v===a?a+(Number.isInteger(a)?1:.5):v}
 function pregunta(){const x=Preguntas.cerca(1);return{q:x.q,a:x.a,n:x.n||'',v:falsa(x.a,x.q)}}

 /* ---- avanzar un paso ---- */
 const SEG=()=>{const s=G.isla,r=RITMO[G.cfg.ritmo].x,t=s.tir&&G.j[s.tir.id]&&vivo(G.j[s.tir.id]);
  return{orden:8000,turno:t?20000:2500,rueda:2900,anda:s.anda&&s.anda[0]&&s.anda[0].regalo?300:380,cae:250,casilla:3900,cambio:2300,reto:t?28000*r:3000,retofin:4200,apuesta:Object.values(s.apu||{}).some(Boolean)?16000*r:1500,duelo:38000*r,duelofin:4200,premio:s.pre&&G.j[s.pre.id]&&vivo(G.j[s.pre.id])?14000:2500,contrafin:5200,cima:3600}[s.paso]||0};
 let reloj=0,visto=-1,fin=0,prisa=1;
 function programa(){
  const s=G.isla;if(eligiendo||visto===s.num)return;visto=s.num;clearTimeout(reloj);const n=s.num,ms=SEG()/prisa;fin=ms?Date.now()+ms:0;if(!ms)return;
  reloj=setTimeout(()=>{if(!aqui()||G.isla.num!==n)return;const d=$('isadm');if(d&&d.open){visto=-1;return}avanza()},ms)}
 function avanza(){
  if(!aqui())return;const s=G.isla,p=s.paso;
  if(p==='mapa'){lanza();return}if(p==='cima'){clearTimeout(reloj);podio();return}
  if(p==='reto')I.resuelve(s,s.resp.reto!==undefined&&(s.resp.reto==='mas')===(s.preg.a>s.preg.v));
  else if(p==='apuesta')I.resuelve(s,{...s.resp});
  else if(p==='premio')I.resuelve(s,s.resp.premio||'avanza');
  else if(p==='duelo'){const k=Object.keys(s.resp).filter(i=>I.de(s,i)),x=i=>Math.abs(s.resp[i]-s.preg.a),m=Math.min(...k.map(x)),g=k.filter(i=>x(i)===m);I.resuelve(s,g.length===1?g[0]:'')}
  else I.sigue(s,rnd);
  tras()}
 function tras(){
  const s=G.isla,p=s.paso,a=I.actual(s);
  if(p==='turno'){tirador();s.resp={}}
  if(p==='reto'){s.preg=pregunta();s.resp={}}
  if(p==='duelo'||p==='contra')s.preg=null;if((p==='duelo'||p==='contra')&&especial(p))return;
  if(p==='contra'){tras();return}
  if(p==='apuesta'){s.resp={};s.apu=Object.fromEntries(s.f.filter(f=>f.id!==a&&f.id!==s.c.con).map(f=>[f.id,elige(f.id)]))}
  if(p==='premio'){s.resp={};s.pre=elige(s.c.gana)}
  if(p==='duelo'){s.preg=pregunta();s.resp={};s.duo={[a]:s.tir&&G.j[s.tir.id]&&vivo(G.j[s.tir.id])?s.tir:elige(a),[s.c.con]:elige(s.c.con)}}
  /* a una buena tirada de la cima, la música aprieta */
  if(p==='turno')music(s.f.some(f=>s.n-f.pos<=8)?'tension':'ambiente');
  ruido(p);pinta();if(p==='anda'||p==='cae')guardar();else emitir()}/* los pasitos no se mandan: el móvil ya dice quién se mueve, y la red va justa */
 function ruido(p){
  const s=G.isla,c=s.c||{};
  if(p==='turno')tone(660,.12,'triangle',.16);
  if(p==='anda'){const f=I.de(s,s.anda[0].id);tone(392*2**((f.pos%12)/12),.11,'triangle',.18);hit(0,.12,.05,900)}
  if(p==='casilla')({avanza:ding,retrocede:()=>{tone(330,.2,'triangle',.2);tone(247,.35,'triangle',.2,.15)},duelo:()=>drumroll(.8),contra:()=>drumroll(.8),otra:ding,cambio:()=>{tone(523,.15,'triangle',.18);tone(784,.15,'triangle',.18,.12);tone(523,.2,'triangle',.18,.24)},reto:()=>{tone(784,.15,'triangle',.2);tone(988,.3,'triangle',.2,.14)},sorpresa:()=>[659,784,988,1319].forEach((f,i)=>tone(f,.16,'triangle',.16,i*.09))}[c.t]||tick)();
  if(p==='contrafin'||p==='premio')fanfare();if(p==='apuesta')ding();
  if(p==='retofin')c.ok?fanfare():buzz();if(p==='duelofin')c.gana?fanfare():buzz();
  if(p==='cima'){fanfare();papelillos(260)}}

 /* cada segundo, desde latido(): quien tenía que tirar o contestar se ha ido, o ha entrado alguien */
 function late(){
  if(!va()||eligiendo||['sala','podio'].includes(G.fase))return;const s=G.isla;
  /* se ha ido una de las dos fichas del duelo, o la que contaba: el juego se deja ahí */
  const cambia=pon();if(s.mini&&!['duelo','contra'].includes(s.paso)&&!aqui()){s.mini='';dejarRonda();if(s.f.length<2){podio();return}if(s.paso==='turno')tirador();entra();return}
  if(cambia&&aqui()){if(s.f.length<2){podio();return}if(s.paso==='turno'&&(!s.tir||!suyos(I.actual(s)).some(p=>p.id===s.tir.id)))s.tir=elige(I.actual(s));pinta();emitir()}
  if(!aqui())return;
  if((s.paso==='turno'||s.paso==='reto')&&s.tir&&!(G.j[s.tir.id]&&vivo(G.j[s.tir.id]))){s.tir=elige(I.actual(s),s.tir.id);s.num++;pinta();emitir()}
  if(s.paso==='duelo'){let c=0;Object.keys(s.duo||{}).forEach(i=>{const t=s.duo[i];if(s.resp[i]===undefined&&(!t||!(G.j[t.id]&&vivo(G.j[t.id])))){const n=I.de(s,i)?elige(i,t&&t.id):null;if((n||{}).id!==(t||{}).id){s.duo[i]=n;c=1}}});if(c){s.num++;pinta();emitir()}cierraDuelo()}}
 /* se cierra cuando han contestado todos los que pueden */
 const cierraDuelo=()=>{const s=G.isla;if(Object.keys(s.duo).every(i=>s.resp[i]!==undefined||!s.duo[i])){const n=s.num;setTimeout(()=>{if(aqui()&&G.isla.num===n)avanza()},700)}};
 function oye(p,m){
  if(!aqui()||eligiendo||m.n!==G.isla.num)return;const s=G.isla,t=s.tir&&s.tir.id===p.id;A();
  if(m.a==='tira'&&s.paso==='turno'&&t){avanza();return}
  if((m.a==='mas'||m.a==='menos')&&s.paso==='reto'&&t){s.resp.reto=m.a;avanza();return}
  if((m.a==='avanza'||m.a==='roba')&&s.paso==='premio'&&s.pre&&s.pre.id===p.id){s.resp.premio=m.a;avanza();return}
  if((m.a==='a0'||m.a==='a1')&&s.paso==='apuesta'){const f=fichaDe(p);if(!s.apu[f]||s.apu[f].id!==p.id||s.resp[f])return;s.resp[f]=m.a==='a0'?I.actual(s):s.c.con;tick();pinta();emitir();if(Object.keys(s.apu).every(i=>s.resp[i]||!s.apu[i]||!vivo(G.j[s.apu[i].id]||{visto:0}))){const n=s.num;setTimeout(()=>{if(aqui()&&G.isla.num===n)avanza()},700)}return}
  if(m.a==='cifra'&&s.paso==='duelo'){const f=fichaDe(p);if(!s.duo[f]||s.duo[f].id!==p.id||typeof m.v!=='number'||!isFinite(m.v)||s.resp[f]!==undefined)return;s.resp[f]=m.v;tick();pinta();emitir();cierraDuelo();return}
  if(m.a==='repite'&&p.id===capitan()&&I.puedeRepetir(s)){I.repite(s);otraVez()}}
 const otraVez=()=>{tirador(1);G.isla.resp={};ruido('turno');pinta();emitir()};
 /* lo que dicen el botón grande de la tele, el mando del móvil y «pasar». null = no es cosa nuestra */
 function seguir(){
  if(!va())return null;if(G.fase==='reveal')return G.isla.mini?'Volver a la isla':'¡A tirar los dados!';if(G.fase!=='isla')return null;
  return{mapa:'¡Al minijuego!',orden:'¡A tirar!',turno:'Que tire la tele',casilla:'Seguir',reto:'Sin respuesta: seguir',retofin:'Seguir',duelo:'Cerrar el duelo',duelofin:'Seguir',apuesta:'Cerrar las apuestas',premio:'Que avance',contrafin:'Seguir',cima:'Ver el podio'}[G.isla.paso]||''}
 const pasoM=()=>va()&&G.fase==='isla'?''+G.isla.num:'';

 /* ================= EL DIBUJO DE LA ISLA ================= */
 const W=1000,H=770,CX=500,CY=418,RX=440,RY=272,ALTO=112,VUELTAS=2.62,T0=2.05;
 const en=(u,mas=0)=>{const t=T0+u*VUELTAS*2*Math.PI,k=1-u*.84,o=.92+.05*Math.sin(3*t)+.03*Math.cos(5*t+1);return{x:CX+(RX*k*o+mas)*Math.cos(t),y:CY+(RY*k*o+mas*.62)*Math.sin(t)-ALTO*u}};
 /* n+1 puntos a la misma distancia por el camino, contando con que el fondo se ve aplastado */
 function camino(n){
  const N=1600,l=[en(0)],s=[0];for(let i=1;i<=N;i++){const p=en(i/N),a=l[i-1];l.push(p);s.push(s[i-1]+Math.hypot(p.x-a.x,(p.y-a.y)*1.45))}
  const o=[];let j=0;for(let k=0;k<n;k++){const q=s[N]*k/(n-.15);while(j<N&&s[j]<q)j++;o.push({...l[j],u:j/N})}o.push({x:CX,y:CY-ALTO+34,u:1});return o}
 /* la última terraza va cerrada y llana, como una mesa */
 const arriba=(u,q)=>{const t=T0+u*VUELTAS*2*Math.PI+q*2*Math.PI,k=1-u*.84;return{x:CX+(RX*k*.96+36)*Math.cos(t),y:CY+(RY*k*.96+22)*Math.sin(t)-ALTO*u-6}};
 const r1=n=>n.toFixed(1),d=l=>'M'+l.map(p=>r1(p.x)+' '+r1(p.y)).join('L');
 function monte(){/* cada vuelta del camino es una terraza de turrón: la pared y, encima, el suelo */
  const S=['#efd59b','#9dbb63','#c3d6a4','#f3f7f3'];let h='';
  for(let v=0;v<3;v++){const l=[],a=v/VUELTAS,b=Math.min(1,(v+1)/VUELTAS);for(let i=0;i<=70;i++)l.push(v<2?en(a+(b-a)*i/70,36):arriba(a,i/70));
   const z=d(l)+'Z',al=v?40:34;h+=`<g><path d="${z}" transform="translate(0 ${al})" fill="#5b3216" stroke="#1b120c" stroke-width="7" stroke-linejoin="round"/><path d="${z}" transform="translate(0 ${al-4})" fill="url(#istur)"/><path d="${z}" fill="${S[v+1]}" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/></g>`}
  return h}
 const ico={
  avanza:'<path d="M0 9V-8M-8-1 0-9l8 8" fill="none"/>',retrocede:'<path d="M0-9V8M-8 1 0 9l8-8" fill="none"/>',
  duelo:'<path d="M-8 9 8-8M8 9-8-8" fill="none"/><path d="M-9 3l6 6M9 3l-6 6" fill="none"/>',otra:'<rect x="-8" y="-8" width="16" height="16" rx="4" fill="#fff6dc" stroke="none"/><g fill="#1b120c" stroke="none"><circle cx="-3.800" cy="-3.800" r="2"/><circle cx="3.800" cy="3.800" r="2"/><circle r="2"/></g>',
  contra:'<circle cx="-8" r="3.600" fill="#fff6dc" stroke="none"/><path d="M-1-8v16" stroke-width="2.600"/><g fill="#fff6dc" stroke="none"><circle cx="6" cy="-7" r="3"/><circle cx="6" cy="0" r="3"/><circle cx="6" cy="7" r="3"/></g>',cambio:'<path d="M-9-4H7L2-9M9 4H-7l5 5" fill="none"/>',reto:'<path d="M-9 8-2-6l4 7 3-4 5 11Z" fill="#fff6dc" stroke-width="2"/>',sorpresa:'<rect x="-8" y="-3" width="16" height="12" rx="1.500" fill="#fff6dc" stroke="none"/><path d="M0-3v12M-9-4H9M0-4q-9-8-6 0M0-4q9-8 6 0" fill="none" stroke="#c8281c" stroke-width="2.600"/>'};
 const COL={normal:'#fdf4da',avanza:'#2f8a3e',retrocede:'#2b5fa8',duelo:'#c8281c',otra:'#e09a1c',cambio:'#7a3b6b',reto:'#1f6f78',sorpresa:'#f0b428',contra:'#3b3b3b'};
 const icono=(t,x=0,y=0,k=1)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})" stroke="#fff6dc" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round">${ico[t]||''}</g>`;
 const insignia=t=>`<svg class="isi" viewBox="-17 -17 34 34" aria-hidden="true"><circle r="14.500" fill="${COL[t]}" stroke="#1b120c" stroke-width="3"/>${icono(t)}</svg>`;
 const palmera=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#1b120c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-6 0q10-34 2-66l10-2q10 36 6 68Z" fill="#a9692f"/><g class="ispal"><path d="M2-66q-34-26-54 6 28-12 54-6ZM2-66q34-26 56 4-28-10-56-4ZM2-66q-20-40-48-28 30 4 48 28ZM2-66q18-42 46-30-28 6-46 30Z" fill="#2f8a3e"/><circle cx="-26" cy="-58" r="6" fill="#c8281c"/><circle cx="30" cy="-58" r="6" fill="#f0b428"/><circle cx="2" cy="-60" r="6" fill="#c8281c"/></g></g>`;
 const abeto=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#1b120c" stroke-width="4" stroke-linejoin="round"><path d="M-5 0v-10H5V0Z" fill="#8a5a2b"/><path d="M0-62 16-38H9L23-10H-23L-9-38h-7Z" fill="#2f6b3a"/><path d="M0-62 9-48-9-48Z" fill="#fff"/></g>`;
 const casa=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#1b120c" stroke-width="4" stroke-linejoin="round"><path d="M-24 0v-26h48V0Z" fill="#d98b4a"/><path d="M-32-24 0-50l32 26Z" fill="#fff"/><path d="M-7 0v-16H7V0Z" fill="#5b3216"/><path d="M12-18h7v7h-7Z" fill="#f0b428" stroke-width="3"/></g>`;
 const barca=()=>`<g class="isbar"><g transform="translate(92 690)" stroke="#1b120c" stroke-width="4" stroke-linejoin="round"><path d="M-46 0h92L30 24h-62Z" fill="#c8281c"/><path d="M0-4v-62" /><path d="M5-62 38-10H5Z" fill="#fff6dc"/><path d="M-5-52-28-10h23Z" fill="#f0b428"/></g></g>`;
 const estrella=(x,y)=>`<g class="isest" transform="translate(${x} ${y}) scale(.72)"><g><path d="M0-34 9-11 34-10 14 5 21 29 0 15-21 29-14 5-34-10-9-11Z" fill="#f0b428" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/></g></g>`;
 const tam=n=>n<45?25:n<58?22:19;
 const cangrejo=(x,y)=>`<g class="iscan"><g transform="translate(${x} ${y})" stroke="#1b120c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-22 6l-12 8M-20 12l-8 12M22 6l12 8M20 12l8 12M-22-6l-14-10M22-6l14-10" fill="none"/><circle cx="-40" cy="-20" r="9" fill="#e4572e"/><circle cx="40" cy="-20" r="9" fill="#e4572e"/><ellipse rx="25" ry="17" fill="#e4572e"/><circle cx="-8" cy="-5" r="5" fill="#fff"/><circle cx="8" cy="-5" r="5" fill="#fff"/><path d="M-7-4v1M7-4v1M-7 6q7 6 14 0" fill="none"/><path d="M-16-15Q0-46 22-30l-6 15Z" fill="#c8281c"/><path d="M-19-14h38" stroke="#fff" stroke-width="7"/><circle cx="23" cy="-30" r="5" fill="#fff"/></g></g>`;
 const muneco=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="#1b120c" stroke-width="4" stroke-linejoin="round"><circle cy="-14" r="16" fill="#fff"/><circle cy="-38" r="11" fill="#fff"/><path d="M-10-46h20v-12H-10ZM-15-46h30" fill="#1b120c"/><path d="M1-38l12 3-12 2Z" fill="#e4572e" stroke-width="2"/><path d="M-10-28q10 6 20 0" fill="none" stroke="#c8281c" stroke-width="6"/></g>`;
 const nube=(x,y,k,t)=>`<g class="isnub" style="animation-duration:${t}s"><path transform="translate(${x} ${y}) scale(${k})" d="M-46 14q-22-4-12-22 8-14 24-8 6-22 30-16 18 4 18 18 24-6 28 12 2 16-16 16Z" fill="#fffdf4" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/></g>`;
 const nieve=()=>`<g fill="#fff" stroke="#8fb0b4" stroke-width="1">${Array.from({length:14},(_,i)=>`<circle class="iscop" style="animation-delay:-${(i*.53).toFixed(2)}s;animation-duration:${4+i%4}s" cx="${CX-118+i*18}" cy="${CY-ALTO-120+(i*37)%50}" r="${2.5+i%3}"/>`).join('')}</g>`;
 let PT=[],R=20;
 function tablero(s){
  PT=camino(s.n);R=tam(s.n);const olas=[[60,130],[860,100],[905,690],[30,560],[230,44],[690,40],[760,752],[250,748]].map(([x,y],i)=>`<path class="isola" style="animation-delay:-${i*.7}s" d="M${x} ${y}q12-12 24 0t24 0 24 0" fill="none" stroke="#e9f6f2" stroke-width="5" stroke-linecap="round"/>`).join('');
  const orilla=k=>{const l=[];for(let i=0;i<72;i++){const t=i/72*2*Math.PI,o=1+.045*Math.sin(3*t)+.025*Math.cos(7*t);l.push({x:CX+(RX+k)*o*Math.cos(t),y:CY+22+(RY+k*.72)*o*Math.sin(t)})}return d(l)+'Z'};
  return `<svg class="ismapa" viewBox="0 0 ${W} ${H}" role="img" aria-label="La isla del turrón, con ${s.n} casillas hasta la cima"><defs><pattern id="istur" width="46" height="26" patternUnits="userSpaceOnUse"><path d="M0 0h46v26H0Z" fill="#e2b062"/><g fill="#fff3d3" stroke="#a8692a" stroke-width="2"><ellipse cx="11" cy="8" rx="7" ry="4" transform="rotate(-18 11 8)"/><ellipse cx="33" cy="17" rx="7" ry="4" transform="rotate(22 33 17)"/></g></pattern></defs>
   ${olas}<path d="${orilla(62)}" fill="#8fd0c8" opacity=".65"/><path d="${orilla(44)}" fill="#e9f6f2"/><path d="${orilla(32)}" fill="#efd59b" stroke="#1b120c" stroke-width="5"/>${monte()}
   ${barca()}${palmera(48,400,1)}${palmera(958,440,.95)}${palmera(880,640,.85)}
   <path d="${d(PT.slice(0,-1))}" fill="none" stroke="#1b120c" stroke-width="${R*.95}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d(PT.slice(0,-1))}" fill="none" stroke="#b9793a" stroke-width="${R*.6}" stroke-linecap="round" stroke-linejoin="round"/>
   ${s.cas.map((t,i)=>{const p=PT[i];if(t==='cima')return '';if(!i)return `<g><ellipse cx="${r1(p.x)}" cy="${r1(p.y)}" rx="${R*1.5}" ry="${R*1.05}" fill="#c8281c" stroke="#1b120c" stroke-width="4"/><text x="${r1(p.x)}" y="${r1(p.y+5)}" class="istx" style="font-size:${r1(R*.56)}px">SALIDA</text></g>`;
     return `<g><ellipse cx="${r1(p.x)}" cy="${r1(p.y+R*.2)}" rx="${R}" ry="${r1(R*.8)}" fill="#1b120c"/><ellipse cx="${r1(p.x)}" cy="${r1(p.y)}" rx="${r1(R*.95)}" ry="${r1(R*.76)}" fill="${COL[t]}" stroke="#1b120c" stroke-width="3"/>${t==='normal'?`<text x="${r1(p.x)}" y="${r1(p.y+R*.3)}" class="isnu" style="font-size:${r1(R*.82)}px">${i}</text>`:icono(t,p.x,p.y,R/21)}</g>`}).join('')}
   <g transform="translate(${CX} ${CY-ALTO+24})">${casa(-62,26,.6)}${abeto(58,22,.6)}${muneco(84,44,.55)}${abeto(0,22,1)}</g>${estrella(CX,CY-ALTO-14)}
   ${cangrejo(610,716)}<image class="iscun" href="img/corto/pose1.webp" x="690" y="590" width="150" height="150"/>${nieve()}<g id="isfic"></g>${nube(150,62,1,46)}${nube(820,52,.8,60)}</svg>`}
 /* la ficha: las caras de su gente sobre su color */
 function ficha(id){
  const x=quien(id),l=caras(id),v=l.slice(0,3),n=v.length,w=n<2?46:n<3?36:31,g=v.map(([f,c],i)=>caraSVG(f,c).replace('<svg ',`<svg x="${r1((i-(n-1)/2)*(n<3?25:19)-w/2)}" y="${-w*1.2-10}" width="${w}" height="${r1(w*1.26)}" `)).join('');
  return `<ellipse cx="0" cy="1" rx="30" ry="12" fill="#1b120c55"/><g class="isca"><path d="M-29-8v8q0 11 29 11T29 0v-8Z" fill="${x.c}" stroke="#1b120c" stroke-width="4"/><ellipse cx="0" cy="-8" rx="29" ry="11" fill="${x.c}" stroke="#1b120c" stroke-width="4"/><ellipse cx="0" cy="-9" rx="22" ry="6.500" fill="#fff6dc" opacity=".55"/>${g}${l.length>3?`<g><circle cx="27" cy="-46" r="11" fill="#fff6dc" stroke="#1b120c" stroke-width="3"/><text x="27" y="-41.500" class="isnu" style="font-size:13px">+${l.length-3}</text></g>`:''}</g>`}
 function coloca(){
  const s=G.isla,g=$('isfic');if(!g)return;const k=R/21*1.12,firma=s.f.map(f=>f.id+caras(f.id).map(x=>x[0]).join()+quien(f.id).c).join('|');
  if(g.dataset.k!==firma){g.dataset.k=firma;g.innerHTML=s.f.map(f=>`<g class="isf" data-f="${esc(f.id)}">${ficha(f.id)}</g>`).join('')}
  const va1=s.paso==='anda'&&s.anda[0]?s.anda[0].id:'',tur=!['mapa','orden','cima'].includes(s.paso)?I.actual(s):s.gana||'';
  s.f.forEach(f=>{const e=[...g.children].find(e=>e.dataset.f===f.id);if(!e)return;const p=PT[f.pos],j=s.f.filter(x=>x.pos===f.pos),i=j.findIndex(x=>x.id===f.id),m=j.length,w=f.pos?25:48;
   const t=`translate(${r1(p.x+(m>1?(i-(m-1)/2)*w:0))}px,${r1(p.y+(m>1?(i%2?5:-3):0))}px) scale(${k.toFixed(2)})`;if(e.style.transform!==t){e.style.transform=t;const c=e.querySelector('.isca');if(s.paso!=='mapa'||e.dataset.y){c.style.animation='none';void c.getBoundingClientRect();c.style.animation=''}e.classList.add('salta')}
   e.dataset.y=1;e.classList.toggle('toca',f.id===tur);e.dataset.o=r1(p.y+(f.id===va1||f.id===tur?500:0)+i)});
  /* delante, la que está más abajo; y por encima de todas, la que juega. Solo se reordena si hace falta, que mover nodos corta la animación */
  const l=[...g.children],o=l.slice().sort((a,b)=>a.dataset.o-b.dataset.o);if(o.some((e,i)=>e!==l[i])&&s.paso!=='anda')o.forEach(e=>g.append(e))}

 /* ---- dados ---- */
 const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 const dado=(v,t='',cl='')=>`<svg class="isd ${t} ${cl}" viewBox="0 0 100 100" aria-hidden="true"><rect x="7" y="11" width="86" height="86" rx="20" class="so"/><rect x="7" y="5" width="86" height="86" rx="20" class="ca"/><g class="pu">${(PIPS[v]||[]).map(i=>`<circle cx="${26+i%3*24}" cy="${24+Math.floor(i/3)*24}" r="9.500"/>`).join('')}</g>${v?'':'<text x="50" y="66">?</text>'}</svg>`;
 const tipos=l=>(l||[]).map((c,i)=>dado(0,i?DADO[I.EXTRA.indexOf(c)+1]:'')).join('');
 const nomDado=o=>o.dados.length>1?'Dado normal y dado de '+DADO[I.EXTRA.indexOf(o.dados[1])+1]:'Dado normal';

 /* ---- qué dice cada casilla ---- */
 const TIT={avanza:'Viento a favor',retrocede:'Turrón blando',duelo:'¡Duelo!',otra:'¡Otra vez!',cambio:'Cambio de sitio',reto:'El atajo',sorpresa:'Sorpresa',contra:'Uno contra todos'};
 const LEY={avanza:'Avanza 2 o 3',retrocede:'Atrás 1 o 2',duelo:'Un juego, uno contra uno',otra:'Se tira otra vez',cambio:'Con quien va delante',reto:`Acertad y avanzad ${I.PREMIO_RETO}`,sorpresa:'A saber',contra:'Colad una historia'};
 const SOR={trineo:['Un trineo perdido','Os sube hacia la ficha de delante.'],aguinaldo:['El aguinaldo','Avanzáis 3 casillas.'],ronda:['Villancico general','Avanza 2 todo el mundo.'],brindis:['Brindis por los de abajo','Avanzan 3 todas las fichas menos la primera.'],resbalon:['Una cáscara de gamba','Resbaláis 2 casillas.'],siesta:['La sobremesa','Una cabezadita. No pasa nada.']};
 const cas1=n=>n===1?'1 casilla':n+' casillas';
 function letrero(){const s=G.isla,c=s.c||{};
  if(c.t==='avanza')return[TIT.avanza,`Avanza ${cas1(c.q)}.`];if(c.t==='retrocede')return[TIT.retrocede,`Se pega al suelo: atrás ${cas1(-c.q)}.`];
  if(c.t==='duelo')return[TIT.duelo,`${quien(I.actual(s)).n} contra ${quien(c.con).n}. ${s.f.length>2?'Quien mira apuesta.':'¡A por ello!'}`];if(c.t==='otra')return[TIT.otra,'Tira otra vez el dado normal.'];
  if(c.t==='cambio')return[TIT.cambio,c.con?`Cambia su sitio con ${quien(c.con).n}, que va delante.`:'No hay nadie delante: se queda donde está.'];
  if(c.t==='reto')return[TIT.reto,`Una pregunta. Si acierta, avanza ${I.PREMIO_RETO} por el atajo.`];if(c.t==='sorpresa')return SOR[c.k];if(c.t==='contra')return[TIT.contra,`${quien(I.actual(s)).n} cuenta una historia y el resto vota: ¿verdad o trola?`];return['','']}

 /* ================= TELE ================= */
 const cuatro=id=>caras(id).slice(0,4).map(([f,c])=>caraSVG(f,c)).join('');
 function puestos(){const s=G.isla,t=['mapa','orden','cima'].includes(s.paso)?'':I.actual(s);
  return `<ol class="ispu">${clasifica().map(x=>`<li class="${x.id===t?'toca':''}" style="--c:${x.c}"><b>${I.puesto(s,x.id)}º</b><span class="cs">${cuatro(x.id)}</span><span class="no">${esc(x.n)}</span><i>${x.s}</i></li>`).join('')}</ol>`}
 function lado(){
  const s=G.isla,p=s.paso,b=seguir(),t=s.tir,x=quien(I.actual(s)||s.f[0].id);let c='';
  if(p==='mapa')c=`<div class="isle" aria-label="Las casillas">${Object.keys(TIT).map(k=>`<p>${insignia(k)}<span><b>${TIT[k]}${TIT[k].endsWith('!')?'':'.'}</b> ${LEY[k]}</span></p>`).join('')}</div>`;
  else if(p==='orden')c='<p class="ista">Tira primero quien ha ganado el minijuego, y con mejor dado.</p>';
  else if(p==='cima')c='<p class="ista">¡Ha llegado a la cima!</p>';
  else{const o=s.orden[s.i]||{dados:[]};c=`<div class="istu" style="--c:${x.c}"><span class="cs">${t&&G.j[t.id]?caraSVG(t.f,t.c):cuatro(I.actual(s))}</span><p>${p==='turno'?t?`Tira <b>${esc(t.n)}</b>`:'Tira la tele':'Juega'}</p><h3>${esc(x.n)}</h3><div class="isds">${tipos(s.otra?[6]:o.dados)}</div>${p==='turno'&&t?'<p class="nt">Toca el dado en tu móvil</p>':''}</div>`}
  return `<h2>${p==='cima'?'¡Cima!':'Ronda '+s.r}</h2>${puestos()}${c}<div class="isbo">${b?`<button class="btn ${p==='mapa'||p==='orden'||p==='cima'?'big red':'ghost sm'}" data-t="sig">${esc(b)}</button>`:''}<button class="btn sm ghost" data-is="adm">Ajustar</button>${p==='mapa'?`<button class="btn sm ghost" data-t="gente">${Gentes()}</button>`:''}</div>`}
 const cuenta=()=>fin?`<div class="isre"><i style="animation-duration:${SEG()/prisa}ms;animation-delay:-${Math.max(0,Math.round(SEG()/prisa-(fin-Date.now())))}ms"></i></div>`:'';
 function cartel(){
  const s=G.isla,p=s.paso,c=s.c||{};
  if(p==='orden')return `<div class="iscar ancho"><h2>${s.sin?'Sin minijuego: dado normal para todos':'Así tiráis'}</h2><div class="isor">${s.orden.map((o,i)=>{const x=quien(o.id);return `<div style="--c:${x.c};--i:${i}"><b>${i+1}º</b><span class="cs">${cuatro(o.id)}</span><strong>${esc(x.n)}</strong><div class="isds">${tipos(o.dados)}</div><small>${nomDado(o)}</small></div>`}).join('')}</div></div>`;
  if(p==='rueda'){const t=s.sale.reduce((a,b)=>a+b,0);return `<div class="isti" aria-live="polite">${s.sale.map((v,i)=>dado(v,i?DADO[I.EXTRA.indexOf(s.dados[1])+1]:'','gira')).join('<b class="mas">+</b>')}<b class="tot">${t}</b></div>`}
  if(p==='casilla'){const[a,b]=letrero();return `<div class="iscar">${insignia(c.t)}<h2>${esc(a)}</h2><p>${esc(b)}</p></div>`}
  if(p==='reto'||p==='retofin'){const q=s.preg,si=c.ok;return `<div class="iscar ancho">${insignia('reto')}<p class="q">${esc(q.q)}</p>${p==='reto'?`<h2>¿Más o menos de ${fmt(q.v)}?</h2><p>${s.tir?`Contesta <b>${esc(s.tir.n)}</b> en su móvil. ${porEquipos()||unMovil()?'Su equipo puede ayudar.':''}`:'No hay nadie para contestar.'}</p>${cuenta()}`:`<h2>${fmt(q.a)}</h2><p><b>${si?`¡Acierto! Avanza ${I.PREMIO_RETO}.`:s.resp.reto?'No era eso. Se queda donde está.':'Sin respuesta. Se queda donde está.'}</b> ${esc(q.n)}</p>`}</div>`}
  if((p==='duelo'||p==='duelofin'||p==='premio')&&s.preg){const q=s.preg,l=[I.actual(s),c.con];return `<div class="iscar ancho"><p class="q">${esc(q.q)}</p>${p!=='duelo'?`<h2>${fmt(q.a)}</h2>`:''}<div class="isdu">${l.map(i=>{const x=quien(i),t=(s.duo||{})[i],r=s.resp[i];return `<div class="${p!=='duelo'&&c.gana===i?'gana':''}" style="--c:${x.c}"><span class="cs">${t?caraSVG(t.f,t.c):cuatro(i)}</span><b>${esc(t?t.n:x.n)}</b><small>${esc(t?x.n===t.n?'':x.n:'Sin móvil')}</small><strong>${p!=='duelo'?r===undefined?'—':fmt(r):r===undefined?'…':'✓'}</strong></div>`}).join('<i>contra</i>')}</div><p>${p==='duelo'?'Los dos escriben una cifra en su móvil.':c.gana?`<b>Gana ${nom(c.gana)}.</b>${p==='premio'?` ¿Avanza ${I.PREMIO_DUELO}, o le roba ${I.ROBO} a ${nom(I.rival(s))}?`:''}`:'<b>Empate: nadie se mueve.</b>'}</p>${p==='duelo'?cuenta():''}</div>`}
  if(p==='apuesta'){const l=[I.actual(s),c.con];return `<div class="iscar ancho"><h2>¿Quién ganará?</h2><div class="isdu">${l.map(i=>{const x=quien(i),ap=Object.keys(s.resp).filter(k=>s.resp[k]===i);return `<div style="--c:${x.c}"><span class="cs">${cuatro(i)}</span><b>${esc(x.n)}</b><small>${ap.length?'Apuesta: '+ap.map(nom).join(', '):'&nbsp;'}</small></div>`}).join('<i>contra</i>')}</div><p>${Object.keys(s.apu).filter(i=>s.apu[i]&&!s.resp[i]).map(i=>esc(s.apu[i].n)).join(', ').replace(/, ([^,]*)$/,' y $1')||'Nadie más'} ${Object.keys(s.apu).filter(i=>s.apu[i]&&!s.resp[i]).length===1?'apuesta':'apuestan'} en el móvil. Acertar avanza ${I.APUESTA}.</p>${cuenta()}</div>`}
  if((p==='duelofin'||p==='premio')&&!s.preg){const ap=Object.keys(c.ap||{}).filter(i=>c.ap[i]===c.gana),g=c.gana&&quien(c.gana);return `<div class="iscar ancho">${g?`<div class="isga" style="--c:${g.c}"><span class="cs">${cuatro(c.gana)}</span></div><h2>¡Gana ${esc(g.n)}!</h2>${p==='premio'?`<p><b>¿Avanza ${I.PREMIO_DUELO}, o le roba ${I.ROBO} a ${nom(I.rival(s))}?</b> ${s.pre?`Lo elige ${esc(s.pre.n)} en su móvil.`:''}</p>${cuenta()}`:''}${ap.length?`<p>Aciertan la apuesta y avanzan ${I.APUESTA}: ${ap.map(nom).join(', ')}.</p>`:''}`:'<h2>Nadie gana el duelo</h2><p>Cada ficha se queda en su sitio.</p>'}</div>`}
  if(p==='contrafin'){const q=c.caza||[];return `<div class="iscar ancho">${insignia('contra')}<h2>${c.ella?`¡${nom(I.actual(s))} os la ha colado!`:q.length?'¡Pillada!':'Sin resolver'}</h2><p>${c.ella?`Avanza ${I.ENGANO}.`:q.length?`Avanzan ${I.CAZA}: ${q.map(nom).join(', ')}.`:'Nadie se mueve.'}</p></div>`}
  if(p==='cambio')return `<div class="iscar">${insignia('cambio')}<h2>¡Cambiazo!</h2></div>`;
  if(p==='cima')return `<div class="iscar"><h2>¡${nom(s.gana)} llega a la cima!</h2></div>`;
  return ''}
 let gira=0;
 function rueda(){/* las caras van cambiando; la buena ya está sorteada y es la que queda */
  clearInterval(gira);const s=G.isla;if(s.paso!=='rueda'||quieto())return;const c=$('iscar'),l=[...c.querySelectorAll('.isd')],t0=Date.now(),dura=1350/prisa;c.firstElementChild.classList.add('rodando');
  gira=setInterval(()=>{const ya=Date.now()-t0>dura||!c.isConnected||!aqui()||G.isla.paso!=='rueda';l.forEach((e,i)=>{const v=ya&&G.isla.sale?G.isla.sale[i]:1+Math.floor(Math.random()*((s.dados||[])[i]||6));e.querySelector('.pu').innerHTML=dado(v||1).match(/<g class="pu">(.*?)<\/g>/)[1]});
   if(ya){clearInterval(gira);if(c.firstElementChild)c.firstElementChild.classList.remove('rodando');if(aqui()&&G.isla.paso==='rueda'){hit(0,.5,.12,700);ding()}}else hit(0,.16,.05,1100+Math.random()*900)},95)}
 const pone=(id,h,k)=>{const e=$(id);k=k||h;if(e&&e.k!==k){e.k=k;e.innerHTML=h;return true}return false};
 function pinta(){
  if(!aqui())return;const s=G.isla,clave=G.codigo+s.n+s.cas.join();let m=document.querySelector('.isla');const nueva=!m||m.k!==clave;document.body.dataset.fase='isla';
  if(nueva){$('app').innerHTML=`<section class="hoja isla nueva"><div class="ismar">${tablero(s)}<div id="iscar"></div></div><aside id="islad"></aside></section>`;m=document.querySelector('.isla');m.k=clave;pintar.antes='isla'+G.k;Corto.iris()}
  programa();coloca();pone('islad',lado());
  const cambia=pone('iscar',cartel(),s.paso+s.num+JSON.stringify(s.resp)+JSON.stringify(s.duo||0));$('iscar').className=s.paso;if(cambia&&s.paso==='rueda')rueda();
  fichas();pasarPinta();pintarRed();adm()}

 /* ---- ajustes a mano ---- */
 function adm(abre){
  let e=$('isadm');if(!e){if(!abre)return;e=document.createElement('dialog');e.id='isadm';document.body.append(e);e.addEventListener('close',()=>{if(!aqui())return;visto=-1;programa();const c=$('iscar');if(c)c.k='';pinta()})}
  if(!abre&&!e.open)return;const s=G.isla,b=(k,t,no,x='')=>`<button class="btn sm ${x||'ghost'}" data-is="${k}" ${no?'disabled':''}>${t}</button>`;
  e.innerHTML=`<h2>Ajustar la partida</h2><p>El juego espera mientras esto está abierto.</p><ul>${clasifica().map(x=>`<li style="--c:${x.c}"><span class="cs">${cuatro(x.id)}</span><b>${esc(x.n)}</b><span>Casilla ${x.s}</span>${b('m-1:'+esc(x.id),'−1',x.s<1)}${b('m1:'+esc(x.id),'+1',x.s>=s.n-1)}</li>`).join('')}</ul><div class="row">${b('repite','Repetir la última tirada',!I.puedeRepetir(s))}${b('pasa','Pasar el turno',['mapa','orden','cima'].includes(s.paso))}${b('fin','Acabar: gana quien va más arriba')}${b('cierra','Seguir jugando',0,'red')}</div>`;
  if(!e.open)e.showModal()}
 function pasaTurno(){const s=G.isla;if(['mapa','orden','cima'].includes(s.paso))return;const v=I.actual(s);s.i++;s.otra=0;s.c=null;s.anda=[];s.num++;if(s.i>=s.orden.length){s.r++;s.paso='mapa'}else s.paso='turno';toast('Pasa el turno de '+quien(v).n);tras()}
 if(typeof document!=='undefined')document.addEventListener('click',e=>{
  const b=e.target.closest('[data-is]');if(!b||!aqui()||eligiendo)return;A();const k=b.dataset.is,s=G.isla,x=$('isadm');
  if(k==='adm'){adm(1);return}
  if(k==='cierra')x.close();
  if(k==='repite'&&I.puedeRepetir(s)){I.repite(s);x.close();otraVez()}
  if(k==='pasa'){x.close();pasaTurno()}
  if(k==='fin'){x.close();clearTimeout(reloj);podio()}
  const m=/^m(-?1):(.+)$/.exec(k);if(m){I.mover(s,m[2],+m[1]);tick();pinta();emitir()}});

 /* ================= MÓVIL ================= */
 function paraMovil(){
  const s=G.isla;if(!['isla','podio'].includes(G.fase))return{num:0};const c=s.c||{},p=s.paso,[a,b]=p==='casilla'?letrero():['',''];
  const app=p==='apuesta',l2=[I.actual(s),c.con];
  return{num:s.num,paso:p,n:s.n,r:s.r,a:['mapa','orden','cima'].includes(p)?'':I.actual(s),t:s.tir?{id:s.tir.id,n:s.tir.n}:null,fs:clasifica().map(x=>({id:x.id,n:x.n,c:x.c,s:x.s,p:I.puesto(s,x.id)})),de:Object.fromEntries(lista().map(x=>[x.id,fichaDe(x)])),
   dados:p==='orden'?s.orden.map(o=>[o.id,o.dados]):p==='turno'?s.otra?[6]:(s.orden[s.i]||{}).dados:p==='rueda'?s.sale:0,tx:[a,b],rep:I.puedeRepetir(s)?1:0,
   ...(p==='reto'||p==='duelo'?{q:s.preg.q,v:p==='reto'?s.preg.v:0}:{}),...(p==='duelo'?{duo:Object.fromEntries(Object.keys(s.duo).map(i=>[i,(s.duo[i]||{}).id||''])),ok:Object.keys(s.resp)}:{}),...(p==='duelofin'||p==='premio'?{g:c.gana}:{}),...(app?{duo:Object.fromEntries(Object.keys(s.apu).map(i=>[i,(s.apu[i]||{}).id||''])),par:l2.map(i=>[quien(i).n,quien(i).c]),ok:Object.keys(s.resp)}:{}),...(p==='premio'?{pr:(s.pre||{}).id,rv:quien(I.rival(s)).n}:{}),...(p==='contrafin'?{g:c.ella?I.actual(s):'',cz:c.caza}:{}),...(p==='retofin'?{g:c.ok}:{})}}
 const cifra={q:'',v:''};let mando1=null,vib=0;/* lo enviado se repite hasta que la tele pasa de paso */
 const manda1=(a,v)=>{const s=E.isla;mando1={n:s.num,a,v,t:Date.now()};vibra(30);if(redM&&redM.vivo())redM.decir({t:'isla',id:M.id,n:s.num,a,v});mvFir.mvcuerpo='';pintarM()};
 if(typeof document!=='undefined')setInterval(()=>{if(!mando1||typeof E==='undefined'||!E||!E.isla||!redM)return;const s=E.isla;if(s.num!==mando1.n||(s.ok||[]).includes((s.de||{})[M.id])){mando1=null;return}if(Date.now()-mando1.t>1500&&redM.vivo()){mando1.t=Date.now();redM.decir({t:'isla',id:M.id,n:mando1.n,a:mando1.a,v:mando1.v})}},500);
 function movil(){
  const s=E.isla,p=s.paso,yo1=s.de[M.id],f=s.fs.find(x=>x.id===yo1),mio=s.t&&s.t.id===M.id&&['turno','reto'].includes(p),act=s.fs.find(x=>x.id===s.a)||{n:''},env1=mando1&&mando1.n===s.num;
  const sitio=f?`<div class="ism" style="--c:${f.c}"><b>${f.p}º</b><span>${f.s?`Casilla ${f.s} de ${s.n}`:'En la salida'}</span></div>`:'';let h='';
  if((mio||p==='premio'&&s.pr===M.id||(p==='duelo'||p==='apuesta')&&s.duo[yo1]===M.id)&&vib!==s.num){vib=s.num;vibra([70,40,70])}
  if(E.fase==='podio')h=espera(f&&f.p===1?s.fs[0].s>=s.n?'¡Habéis llegado a la cima!':'¡Vais los primeros!':'Fin de la escalada','',f&&f.p===1?7:8);
  else if(p==='turno'&&mio)h=env1?espera('Rodando…','Mira la tele.',7):`<h2>${E.uno?`Tira ${esc(s.t.n)}`:'¡Te toca tirar!'}</h2><button class="istira" data-m="isla" data-a="tira" aria-label="Tirar el dado">${(s.dados||[6]).map((c,i)=>dado(i?0:5,i?DADO[I.EXTRA.indexOf(c)+1]:'')).join('')}<span>¡Tirar!</span></button>`;
  else if(p==='turno')h=espera(s.t?`Tira ${esc(s.t.n)}`:'Tira la tele',act.id===yo1?'Es de los vuestros: ¡ánimo!':'Mira la tele.',4);
  else if(p==='reto')h=mio?env1?espera('Enviado','Mira la tele.',4):`<h2>¿Más o menos de ${fmt(s.v)}?</h2><p class="qm">${esc(s.q)}</p><div class="isdos"><button class="btn big red" data-m="isla" data-a="mas">Más</button><button class="btn big" data-m="isla" data-a="menos">Menos</button></div>`:espera(act.id===yo1?'Ayuda a '+esc((s.t||{}).n||'tu equipo'):'El atajo',esc(s.q)+` ¿Más o menos de ${fmt(s.v)}?`);
  else if(p==='duelo'){const m=s.duo[yo1]===M.id;h=m&&!s.ok.includes(yo1)&&!env1?`<h2>¡Duelo!</h2><p class="qm">${esc(s.q)}</p><div class="uno"><input id="iscif" class="tin" inputmode="decimal" autocomplete="off" enterkeyhint="send" aria-label="Tu cifra" placeholder="Tu cifra" value="${esc(cifra.q===s.q?cifra.v:'')}"></div><p class="fallo" id="mverr" role="alert"></p><button class="btn big red" data-m="isla" data-a="cifra">Enviar</button>`:espera(m?'Cifra enviada':'¡Duelo!',m?'Mira la tele.':esc(s.q),m?4:0)}
  else if(p==='apuesta'){const m=s.duo[yo1]===M.id;h=m&&!s.ok.includes(yo1)&&!env1?`<h2>¿Quién ganará el duelo?</h2><p>Si aciertas, avanzáis ${I.APUESTA}.</p><div class="isap">${s.par.map(([n,c],i)=>`<button class="btn big" style="background:${esc(c)}" data-m="isla" data-a="a${i}">${esc(n)}</button>`).join('')}</div>`:espera(m?'Apuesta hecha':s.par.some((x,i)=>s.fs.some(f=>f.id===yo1&&f.n===x[0]))?'¡Vais a un duelo!':'Apuestas',m?'Mira la tele.':s.par.map(x=>esc(x[0])).join(' contra '),m?4:7)}
  else if(p==='premio')h=s.pr===M.id&&!env1?`<h2>¡Duelo ganado!</h2><p>¿Qué hacéis?</p><div class="isap"><button class="btn big red" data-m="isla" data-a="avanza">Avanzar ${I.PREMIO_DUELO}</button><button class="btn big" data-m="isla" data-a="roba">Robar ${I.ROBO} a ${esc(s.rv)}</button></div>`:espera(s.g===yo1?'¡Duelo ganado!':'Gana '+esc((s.fs.find(x=>x.id===s.g)||{}).n||''),'Mira la tele.',s.g===yo1?7:4);
  else if(p==='contrafin')h=espera(s.g?s.g===yo1?'¡Os lo han creído!':'¡Os la han colado!':(s.cz||[]).includes(yo1)?'¡Pillada! Avanzáis '+I.CAZA:'Mira la tele','',s.g===yo1||(s.cz||[]).includes(yo1)?7:8);
  else if(p==='orden'){const o=(s.dados||[]).find(x=>x[0]===yo1);h=o?`<h2>Tiráis ${['primero','en segundo lugar','en tercer lugar','en cuarto lugar'][s.dados.indexOf(o)]}</h2><div class="isds gr">${tipos(o[1])}</div>`:espera('Mira la tele','')}
  else if(p==='casilla')h=espera(esc(s.tx[0]),esc(s.tx[1]),act.id===yo1?7:4);
  else if(p==='retofin')h=espera(s.g?'¡Acierto!':'No era eso','Mira la tele.',s.g?7:8);
  else if(p==='duelofin')h=espera(s.g?s.g===yo1?'¡Duelo ganado!':'Gana '+esc((s.fs.find(x=>x.id===s.g)||{}).n||''):'Empate','Mira la tele.',s.g===yo1?7:4);
  else if(p==='cima')h=espera('¡Cima!','Mira la tele.',7);
  else if(p==='mapa')h=espera('La isla del turrón','Ahora, un minijuego: decide quién tira primero y con qué dados.',2);
  else h=espera(act.id===yo1?'¡Se mueve vuestra ficha!':'Se mueve '+esc(act.n),'Mira la tele.',act.id===yo1?7:4);
  if(E.cap===M.id&&s.rep&&E.fase==='isla'&&!mio)h+='<button class="btn ghost" data-m="isla" data-a="repite">Repetir la última tirada</button>';
  /* mientras se escribe la cifra no se repinta, haga lo que haga el rival y aunque cambie de paso la tele: borraría lo escrito y el foco */
  if(p==='duelo'&&h.includes('id="iscif"'))return[h+sitio,'duel'+s.q];
  return[h+sitio,String(s.num).padStart(4,'_')+p+mio+env1+s.r+E.fase+(p==='duelo'||p==='apuesta'?s.ok.includes(yo1)+(s.duo[yo1]||''):'')+(s.pr||'')+(p==='turno'||p==='reto'?(s.t||{}).id:'')+(f?f.s+'/'+f.p:'')+(E.cap===M.id)]}
 if(typeof ACM!=='undefined'){
  ACM.isla=b=>{if(!E.isla)return;const a=b.dataset.a;if(a==='cifra'){const v=num($('iscif').value);if(v===null){mvFalla('Escribe solo la cifra, con números.',$('iscif'));return}manda1(a,v);return}
   if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}if(a==='repite'){b.disabled=true;redM.decir({t:'isla',id:M.id,n:E.isla.num,a});return}manda1(a)};
  document.addEventListener('input',e=>{if(e.target.id==='iscif'){cifra.q=E.isla.q;cifra.v=e.target.value}});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='iscif'){e.preventDefault();ACM.isla({dataset:{a:'cifra'}})}})}

 /* ================= SALA Y PODIO ================= */
 const enSala=()=>opciones('isla',[[0,'Ruleta'],[1,'La isla']],G.cfg.isla?1:0);
 const resumen1=()=>`${NOMBRE}: ${I.TAMANO[G.cfg.dur]} casillas, unos ${{corta:20,normal:25,larga:35}[G.cfg.dur]} min`;
 const rotulo=()=>G.isla.mini?G.isla.paso==='contra'?'Uno contra todos':'Duelo en la isla':`Ronda ${G.isla.r} en la isla`;
 return{on,va,vuelve,bandos,pareja,cuentan,duelistas,rotulo,tipo,valen,avanza,seguir,late,oye,cambiaId,clasifica,juegos,cabe,enSala,resumen:resumen1,pinta,paraMovil,movil,pasoM,notas,prisa:x=>prisa=x,tras,quien}
})();
