/* ================= EL MANDO: el panel de quien administra la partida, en la tele =================
   Se abre con el botón fijo de la esquina (#pasar, en pasar.js) o con la tecla M, en todas las fases y para todos los juegos.
   Mientras está abierto la partida está parada: G.pausa es desde cuándo, y `eligiendo` (tele.js) frena los relojes, los pasos y a los móviles.
   Al seguir, los plazos se corren lo que haya durado la parada. Dice quién ha contestado, nunca qué, y no enseña soluciones.
   Lo suyo vive en G.md y G.pausa, que no vuelven atrás con «cambiar» ni con la ronda de prueba; las copias para deshacer, fuera de G.

   Un juego nuevo no tiene que hacer nada: ya tiene tiempo, cambiar por otro, repetir, decir quién gana, anular y corregir. En su JUEGOS.push
   (o después, con JUEGOS.at(-1).mando={…}) puede llevar «mando», con todo opcional:
     bandos:()=>[{n,ids}]     los bandos de esta ronda, si no son los equipos ni cada uno por su cuenta. ids, de jugadores
     turno:()=>[{k,t,va,l:[[id,nombre]]}]   a quién se le puede dar el turno o un papel ahora: k, cuál; t, cómo se llama; va, quién lo tiene
     pon:(k,id)=>{…}          se lo da a esa persona o bando
     (con uno:1 en un turno no salen «el anterior» y «el siguiente»: no es un turno, es corregir a quién se apuntó)
     mas:()=>[{t,f}]          acciones propias de este momento
     recalcula:'cerrar', 'votar' o 'juicio'   al anular o dar por válida una respuesta ya cobrada, los puntos salen enteros de volver a llamar a
       cerrar() (en esa fase) o a puntuarJuicio(). O una función (R,validas,anuladas) que devuelve los puntos sin doblar, o null si ha llamado a repartir()
     valida:1                 esa función ya sabe qué hacer con las que se dan por válidas; si no, cobran como la mejor
     rehace:1                 a quien se anula se le quita también lo que gana por su papel o por lo que hizo antes: se rehace la cuenta
     propia:1                 las respuestas que se corrigen son las que queden en G.resp al revelar, no las de la última vez que se contestó
     dice:id=>texto           lo que se enseña de cada uno al corregir, si no son turrones
     contestan:()=>[ids]      quién tiene que contestar, si no es todo el mundo; [] si en este juego no se contesta */
const Mando=(()=>{
 const md=()=>G.md||(G.md={}),decl=()=>({...DE[G.juego],...((G.juego&&juego(G.juego)||{}).mando||{})});
 /* los que están escritos en tele.js y los que se recalculan solos */
 const DE={time:{recalcula:'cerrar'},cerca:{recalcula:'cerrar'},quien:{
   /* a mano alzada no hay votos que contar: se rehace con las apuestas y con a quién se señaló, que también se puede corregir */
   get recalcula(){return G.d.mano?(R,s,q)=>{const d=G.d,w=Object.keys(d.votos||{}),p={};d.ap=Object.fromEntries(Object.entries({...R,...d.ap}).filter(([i,v])=>G.j[i]&&!q.includes(i)&&votable(v)));Object.keys(d.ap).forEach(i=>{if(w.includes(d.ap[i]))p[i]=w.length>1?1:3});return p}:'cerrar'},
   turno:()=>{const d=G.d,l=d.mano&&!d.man&&['juicio','reveal'].includes(G.fase)&&d.op||[],w=l.filter(o=>o.si);return l.length?[{k:'sale',uno:1,t:'¿A quién habéis señalado más?',va:w.length===1?w[0].id:'',l:l.map(o=>[o.id,o.n])}]:[]},
   pon:(k,i)=>{const d=G.d;if(G.fase==='reveal'){descobra();G.fase='juicio'}['vt','hv','solo'].forEach(c=>delete d[c]);G.hasta=0;d.op.forEach(o=>o.si=o.id===i);Rondas.manoPuntua()}},reto:{valida:1,recalcula:(R,s)=>{
   /* como al cerrar: sin las anuladas, lo que solo repetían ellas deja de estar repetido. Se respeta lo que tachó el jurado */
   const no={},n={};(G.d.op||[]).forEach(o=>o.items.forEach(x=>{if(x.no)no[o.id+x.tx]=1}));Object.values(R).forEach(l=>new Set(l.map(limpio)).forEach(w=>n[w]=(n[w]||0)+1));
   G.d.op=Object.keys(R).map(id=>{const ya=new Set(),v=s.includes(id);return{id,items:R[id].map(tx=>{const w=limpio(tx),rep=!v&&(n[w]>1||ya.has(w));ya.add(w);return{tx,rep,no:!v&&!!no[id+tx]}})}});if(!G.d.op.length)return{};puntuarJuicio();return null},turno:()=>G.fase==='juicio'&&!Votos.va()?[{k:'jz',t:'Hace de jurado',va:G.d.juez,l:lista().map(p=>[p.id,p.n])}]:[],pon:(k,i)=>{G.d.juez=i;pintar();emitir()}},bicho:Impostor.mando};
 const RONDA=[...EN_RONDA,'reveal'],enRonda=()=>RONDA.includes(G.fase),gira=()=>G.fase==='gira',aqui=()=>Isla.va()&&G.fase==='isla';
 const oculto=()=>!!(G.final||G.desem||G.fase==='podio'&&G.paso<3);
 const abierto=()=>!!($('mando')&&$('mando').open);

 /* ================= PARAR Y SEGUIR ================= */
 function corre(ms){const f=(o,c)=>{if(o&&o[c]>0)o[c]+=ms};if(!(ms>0))return;f(G,'hasta');f(G.let,'t');f(G.let,'lim');f(G.enc,'t');f(G,'tra');f(G.imp,'t');f(G.it,'ve')}
 function para(){
  if(G.pausa)return true;if(eligiendo)return false;/* se está ofreciendo seguir una partida */
  Isla.mando.para();G.pausa=Date.now();eligiendo=true;clearTimeout(cierre);cierre=0;clearTimeout(tPaso);return true}
 function suelta(){if(!G.pausa)return;corre(Date.now()-G.pausa);G.pausa=0;eligiendo=false;Isla.mando.sigue()}
 /* lo que estaba a medias con un temporizador vuelve a empezar su paso */
 function arranca(){
  const f=G.fase,ve=(G.it||{}).ve-Date.now(),k=G.k;
  if(f==='suspense')suspense();else if(f==='podio'&&G.paso<3)tPaso=setTimeout(()=>pasoPodio(G.paso?G.paso+1:clasif().length>2?1:2),900);
  else if(f==='jugar'||f==='votar')comprobar();else if(f==='elegir')comprobarRep();
  if(ve>0)setTimeout(()=>{if(G.k===k&&G.fase===f&&!eligiendo)pintar()},ve+50)}
 function sigue(){if(!G||!G.pausa)return;delete md().fija;delete md().ap;const d=$('mando');if(d&&d.open)d.close();suelta();arranca();cartel();emitir()}
 function abre(ap){
  if(!G||G.fase==='sala'||!para())return;const o=document.querySelector('dialog[open]');if(o&&o.id!=='mando')o.close();
  delete md().fija;md().ap=ap||(aqui()?'isla':'partida');panel(1);cartel();emitir()}
 function dejaParado(){md().fija=1;delete md().ap;$('mando').close();cartel();emitir()}
 /* al recargar la tele con la partida parada, sigue parada y con el panel como estaba. Si se ofrece seguir una vieja, el reloj lo pone ofrecer() */
 function recarga(oferta){if(!G.pausa)return false;if(oferta){corre(oferta.t-G.pausa);G.pausa=0;delete md().fija;delete md().ap}return!!G.pausa}
 suspense=(f=>()=>{if(G.pausa){G.paso=G.paso||1;pintar();return}f()})(suspense);
 function cartel(){
  let e=$('parada');const si=!!G&&!!G.pausa&&!!md().fija;if(!e){if(!si)return;e=document.createElement('div');e.id='parada';e.setAttribute('role','status');e.innerHTML='<b>Partida parada</b><button class="btn sm red" data-md="sigue">Seguir</button>';document.body.appendChild(e)}e.hidden=!si}
 function alPintar(){if(!G)return;apuntaT();cartel();if(G.pausa&&!md().fija&&G.fase!=='sala')panel(!abierto())}

 /* ================= EL TIEMPO ================= */
 const conLet=()=>G.juego==='letras'&&G.fase==='jugar'&&G.let&&G.let.t>0,ahora=()=>G.pausa||Date.now();
 const resta=()=>aqui()?Isla.mando.queda()/1000:conLet()?(G.let.t-ahora())/1000:G.hasta?(G.hasta-ahora())/1000:0;
 const claveT=()=>[aqui()?G.isla.num:'',G.k,G.fase,G.d.paso,G.d.sub,G.d.est,G.d.t,G.d.tu,G.d.turno].join('|');
 function apuntaT(){if(G.pausa||!G.d)return;const c=claveT(),m=md();if((m.t0||{}).c!==c){const s=conLet()?resta():G.hasta?G.tot:0;if(s>0)m.t0={c,s};else delete m.t0}}
 function mas(s){
  if(aqui())return Isla.mando.mas(s*1000);if(conLet()){const n=Math.max(G.pausa+1000,G.let.t+s*1000);G.let.lim+=n-G.let.t;G.let.t=n;return}
  if(!G.hasta)return false;G.hasta=Math.max(G.pausa+1000,G.hasta+s*1000);G.tot=Math.max(G.tot||0,quedan())}
 function entero(){if(aqui())return Isla.mando.entero();const t=(md().t0||{}).s;if(!t)return false;if(!conLet())G.tot=t;return mas(t-resta())}

 /* ================= DESHACER: hasta seis pasos. Lo pequeño, con su contrario; lo demás, con una copia de la partida =================
    Caduca solo: una copia, en cuanto se cobra una ronda o cambia el turno en la isla sin que lo haga el mando (volver atrás se llevaría lo jugado);
    el reloj, al pasar a otra cosa, y anular, al acabar esa ronda. Corregir turrones vale siempre */
 const SITIO='calo-mando';let pila=null;
 const lee=()=>{if(!pila){pila=[];try{const x=JSON.parse(sessionStorage.getItem(SITIO));if(x&&x.c===G.codigo)pila=x.l}catch(e){}}
  if(pila.some(x=>!sirve(x)))pila=pila.filter(sirve);return pila};
 const sirve=x=>!x.inv||x.inv[0]==='pts'&&!x.m||(x.inv[0]==='pts'?conPuntos()&&x.m===G.mar.t:x.inv[0]==='mas'?x.z===claveT():x.z===G.k+G.fase||['suspense','reveal'].includes(G.fase)&&x.z.startsWith(G.k)&&!!rev()&&rev().q.includes(x.inv[1]));
 let actua=0;const turnoI=()=>Isla.va()?[G.isla.r,G.isla.i,G.isla.paso==='mapa'].join():'';
 const caduca=()=>{if(lee().some(x=>x.s)){pila=pila.filter(x=>!x.s);guardaPila()}},miraTurno=()=>{const t=turnoI(),m=md();if(m.tk===t)return;if(!actua&&!G.pausa&&m.tk!==undefined)caduca();m.tk=t};
 const guardaPila=()=>{while(pila.length>6)pila.shift();for(;;){try{sessionStorage.setItem(SITIO,JSON.stringify({c:G.codigo,l:pila}));return}catch(e){if(pila.length<2){try{sessionStorage.removeItem(SITIO)}catch(e){}return}pila.shift()}}};
 const apunta=(t,x)=>{lee().push({t,...x,...(x.inv?{z:x.inv[0]==='mas'?claveT():G.k+G.fase}:{})});guardaPila()},olvida=()=>{pila=[];try{sessionStorage.removeItem(SITIO)}catch(e){}};
 const copia=()=>JSON.stringify(G);
 function deshace(){
  const u=lee().at(-1);if(!u)return;if(u.inv&&u.inv[0]==='anu'&&G.fase==='suspense'){toast('Espera a ver el resultado');return}const x=pila.pop();guardaPila();
  if(x.inv){const[q,a,b]=x.inv;if(q==='mas')mas(a);if(q==='pts'&&G.j[a])turron(a,b);if(q==='anu')anula(a)}
  else{
   clearTimeout(cierre);cierre=0;clearTimeout(tPaso);const era=G,g=JSON.parse(x.s);
   /* la gente y la conexión, las de ahora; los turrones y los papeles, los de entonces */
   const j={};era.orden.forEach(i=>{const p=era.j[i],q=g.j[i];j[i]=q?{...q,ses:p.ses,visto:p.visto,n:p.n,f:p.f,c:p.c,...(p.g?{g:p.g}:{})}:p});
   const nuevos=era.orden.filter(i=>!g.j[i]);G={...g,j,orden:era.orden,fuera:era.fuera,con:era.con,deja:era.deja,cap:era.cap,cfg:era.cfg,v:era.v,md:{...g.md,ap:(era.md||{}).ap}};
   if(G.isla)G.isla.num=Math.max(G.isla.num,era.isla?era.isla.num:0)+1;if(G.fase==='gira')G.fase='ruleta';if(G.fase==='podio')G.paso=3;
   if(G.pausa)corre(era.pausa-G.pausa);G.pausa=era.pausa||Date.now();nuevos.forEach(nivelar);md().tk=turnoI();if(Isla.va())Isla.mando.refresca();pintar()}
  toast('Deshecho: '+x.t);emitir()}

 /* hace algo con la partida en marcha y la vuelve a parar. cierra: 1, lo que viene hay que verlo, así que se sigue jugando */
 function hacer(t,f,cierra){
  if(!G.pausa||gira())return;const s=copia();let ok=true;actua=1;try{suelta();ok=f()}finally{para();md().tk=turnoI();actua=0}
  if(ok===false){toast('Ahora no se puede');panel();return}apunta(t,{s});if(cierra)sigue();else{panel();emitir()}}

 /* ================= DEJAR LA RONDA COMO ANTES DE EMPEZARLA ================= */
 const MARCA=['s','racha','mx','gan','sub','ya'],clon=x=>JSON.parse(JSON.stringify(x));
 /* cómo estaban los turrones antes de cobrar esta ronda, para poder corregir sin cobrar dos veces */
 anotar=(f=>pts=>{if(!actua)caduca();md().cob={k:G.k,j:Object.fromEntries(lista().map(p=>[p.id,clon(Object.fromEntries(MARCA.map(c=>[c,p[c]])))])),geq:clon(G.geq||{}),mar:clon(G.mar||null)/* el marcador del minijuego (rondas.js) */,pts:clon(pts)};f(pts)})(anotar);
 function descobra(){const c=md().cob;if(!c||c.k!==G.k)return;lista().forEach(p=>{const x=c.j[p.id];if(x)MARCA.forEach(m=>{if(x[m]===undefined)delete p[m];else p[m]=clon(x[m])})});G.geq=clon(c.geq);if(G.mar||c.mar)G.mar=clon(c.mar||null)}
 function quitaRonda(){
  if(!enRonda())return;if(G.fase==='reveal')descobra();
  const z=G.vez&&JSON.parse(G.vez.s),mia=z&&z.juego===G.juego&&z.ronda===G.ronda&&z.hechos.length===G.hechos.length&&G.fase!=='elegir'&&G.juego!=='trola';
  if(mia){const van=G.vez.van;Object.keys(G).forEach(c=>{if(!NO_VUELVE.includes(c))delete G[c]});Object.assign(G,z);G.vez=null;G.orden.filter(i=>!van.includes(i)).forEach(nivelar);
   const t=G.turno;if(t&&G.rep[t.rol]){G.rep[t.rol][t.id]--;G.ult[t.rol]=t.ant}G.turno=null;repite=[]}
  else if(G.fase!=='reveal')dejarRonda();
  clearTimeout(cierre);cierre=0;clearTimeout(tPaso);G.hasta=0;G.resp={};G.d={};music('ambiente')}
 function repite1(){if(!enRonda()||G.desem)return false;quitaRonda();['trr','prt'].forEach(c=>delete G[c]);G.ronda--;toast('Se repite la ronda');ronda()}

 /* ================= OTRO MINIJUEGO ================= */
 const vale=j=>presentes()>=minDe(j)&&(typeof Juegos.cabe!=='function'||Juegos.cabe(j)),enJuego=()=>G.fase==='cartel'||enRonda();
 const cambiaJ=()=>!G.desem&&(Isla.va()?!!Isla.mando.otros().length:['ruleta','tabla','cartel',...RONDA].includes(G.fase));
 const posibles=()=>Isla.va()?Isla.mando.otros():JUEGOS.filter(j=>vale(j)&&!(enJuego()&&j.id===G.juego));
 /* al volver a girar no puede salir el mismo. Si era el último que quedaba, vuelven a entrar los que ya han salido */
 function sinRepetir(l){
  const x=G.md&&G.md.ex;if(!x||x.n!==G.hechos.length||!['ruleta','gira'].includes(G.fase))return l;
  const q=l.filter(j=>j.id!==x.id);if(q.length)return q;const o=elegibles(presentes()).filter(j=>vale(j)&&j.id!==x.id);return o.length?o:JUEGOS.filter(j=>vale(j)&&j.id!==x.id)}
 function otroJuego(id){
  if(!cambiaJ())return false;if(G.prueba)Probar.fin();
  if(Isla.va()){if(!aqui())quitaRonda();const ok=Isla.mando.otro(id);if(ok!==false)delete G.mar;return ok}
  const era=enJuego()?G.juego:'';
  if(era){quitaRonda();if(era==='todo'&&G.todo&&G.ronda)Todo.salda();G.hechos.pop();['trr','rt','rr','prt','vez','todo','ros','let','enc','turno','mar'].forEach(c=>delete G[c]);G.turno=null}
  G.juego='';G.ronda=0;G.final=false;G.nota='';
  if(!id){md().ex={id:era,n:G.hechos.length};fase('ruleta');girar();return}
  G.juego=id;G.hechos.push(id);G.cambios=0;G.d={};G.resp={};G.it=null;G.k=azar(4);fanfare();fase('cartel')}

 /* ================= QUIÉN HA GANADO ================= */
 function candidatos(){
  if(Isla.va()){const l=aqui()?Isla.mando.duelo()||[]:Isla.duelistas()||G.isla.f.map(f=>f.id);return l.map(id=>({id,...Isla.quien(id)}))}
  if(G.desem)return clasif().filter(x=>G.desem.ent.includes(x.id));
  let b=null;try{b=decl().bandos&&decl().bandos()}catch(e){}b=(b||[]).map((x,i)=>({id:'b'+i,n:x.n,c:x.c||'#574a37',js:[...new Set(x.ids)].map(i=>G.j[i]).filter(Boolean)})).filter(x=>x.js.length);
  if(b.length>1)return b;return porEquipos()?equipos().map(e=>({id:'e'+e.i,n:e.n,c:e.c,js:e.js})):lista().map(p=>({id:p.id,n:p.n,c:p.c,js:[p]}))}
 const decidible=()=>aqui()?!!Isla.mando.duelo():enRonda();
 function decide(id){
  if(!decidible())return false;const l=candidatos(),w=l.find(x=>x.id===id);if(id&&!w)return false;
  if(aqui())return Isla.mando.ganaDuelo(id);
  if(G.fase==='reveal')descobra();clearTimeout(cierre);cierre=0;clearTimeout(tPaso);G.hasta=0;music('ambiente');
  const d=G.d,man={f:w?[w.id]:[],n:w?w.n:'',c:w?w.c:'',v:w&&(w.js.length===1&&w.js[0].g||/^los /i.test(w.n))?1:0};let pts={};
  G.d={q:d.q||'',man,por:{}};if(d.rep)G.d.rep=d.rep;if(d.prota)G.d.prota=d.prota;
  if(G.desem)pts=desempatar(w?[{id:w.js[0].id,x:1}]:[]);else (w?[w]:l).forEach(x=>x.js.forEach(p=>pts[p.id]=(w?5:3)*(G.final?2:1)));
  if(G.juego==='todo'){/* se acaba el juego: ya no cuentan las monedas de cada uno */G.d.fin=1;G.ronda=Math.max(G.ronda,rondas());if(G.todo){G.todo.pagado=1;l.forEach(x=>x.js.forEach(p=>G.todo.mon[p.id]=!w||x===w?100:0))}}G.d.pts=pts;G.fase='suspense';revelar()}
 /* la tele: el resultado, sin nada del juego. En los móviles basta con lo de siempre: cuánto ha cobrado cada uno */
 function pinta(){
  const m=G.d.man,p=G.d.pts||{},g=juego(G.juego),l=lista().filter(x=>p[x.id]);
  return `<section class="hoja juego rev">${cab(g?g.name:'')}<div class="centro"><div class="card mdfin"><p class="q2">Resultado</p><div class="ans m">${m.f.length?`${m.v?'Ganan':'Gana'} ${esc(m.n)}`:'¡Empate!'}</div><div class="filas">${l.slice(0,16).map((x,k)=>fila(x.id,'',0,k)).join('')}</div></div></div>${pie(`<span class="note nota">${esc(G.nota)}</span>`)}</section>`}

 /* ================= RESPUESTAS Y TURRONES ================= */
 const contesta=()=>{const x=decl().contestan;return x?x().map(i=>G.j[i]).filter(Boolean):juegan()};
 const enPlazo=()=>['jugar','votar'].includes(G.fase),anulada=i=>{const a=md().anu;return enPlazo()?!!a&&a.c===G.k+G.fase&&a.q.includes(i):!!rev()&&rev().q.includes(i)};
 let captura=null;const rev=()=>md().rev&&md().rev.k===G.k?md().rev:null;
 /* mientras se contesta solo se apunta, y se quita al cerrar: si se borrase ya, el móvil la volvería a mandar solo */
 function anula(i){
  const m=md();if(enPlazo()){const c=G.k+G.fase;if(!m.anu||m.anu.c!==c)m.anu={c,q:[]};m.anu.q=m.anu.q.includes(i)?m.anu.q.filter(x=>x!==i):[...m.anu.q,i];return}
  if(!corregible())return false;const r=creaRev();r.s=r.s.filter(x=>x!==i);r.q=r.q.includes(i)?r.q.filter(x=>x!==i):[...r.q,i];recalcula()}
 function valida(i){if(!corregible())return false;const r=creaRev();r.q=r.q.filter(x=>x!==i);r.s=r.s.includes(i)?r.s.filter(x=>x!==i):[...r.s,i];recalcula()}
 cerrar=(f=>()=>{Varios.llena();
  if(!captura&&G.md)delete G.md.rev;/* lo anulado en una fase anterior (un texto, un dibujo) ya no tiene que ver con esta */
  const a=!captura&&G.md&&G.md.anu;if(a&&a.c===G.k+G.fase&&a.q.length){if(!decl().propia)G.md.rev={k:G.k,R:clon(G.resp),q:a.q.slice(),f:a.q.slice(),s:[],van:(G.d.van||[]).slice()};a.q.forEach(i=>{if(G.juego==='busca')G.d.van=G.d.van.filter(x=>x!==i);delete G.resp[i];if(G.juego==='todo'&&G.todo&&G.todo.bor)delete G.todo.bor[i]});delete G.md.anu}f()})(cerrar);
 const corregible=()=>G.fase==='reveal'&&!!G.d.pts&&!G.d.man&&!G.desem;
 function creaRev(){const m=md();let r=rev();if(!r)r=m.rev={k:G.k,R:clon(G.resp),q:[],s:[]};if(!r.p0){r.p0=clon((m.cob&&m.cob.k===G.k?m.cob.pts:G.d.pts)||{});r.d0=clon(G.d)}return r}
 repartir=(f=>pts=>{if(captura){captura(pts);return}f(pts)})(repartir);
 function recalcula(){
  const r=rev(),x=decl(),como=x.recalcula,fn=typeof como==='function',doble=G.final&&!x.sinDoble?2:1,f=G.fase,n=G.nota;let pts=null;descobra();G.d=clon(r.d0);
  if(como){
   const R=G.resp=Object.fromEntries(Object.entries(r.R).filter(([i])=>G.j[i]&&!r.q.includes(i)));
   if(como==='juicio'&&G.d.op)G.d.op=G.d.op.filter(o=>!r.q.includes(o.id)).map(o=>{if(r.s.includes(o.id)){if(o.items)o.items.forEach(z=>{z.no=false;z.rep=false});else o.si=true}return o});
   captura=p=>pts=p;try{if(fn){const y=como(R,r.s,r.q,r);if(y)pts=y}else{G.fase=como==='cerrar'?'jugar':como;como==='juicio'?puntuarJuicio():cerrar()}}catch(e){console.error(e)}finally{captura=null;G.fase=f;G.nota=n;clearTimeout(cierre);cierre=0;clearTimeout(tPaso)}
   if(pts&&doble>1)Object.keys(pts).forEach(i=>pts[i]*=2)}
  if(!pts){pts=clon(r.p0);r.q.forEach(i=>delete pts[i])}
  if(!x.valida&&!(como==='juicio'&&G.d.op)){const mx=Math.max(3*doble,...Object.values(pts));r.s.forEach(i=>{pts[i]=mx;(G.d.por=G.d.por||{})[i]='Dada por válida'})}
  G.d.val=r.s.slice();G.d.pts=pts;anotar(pts);G.hasta=0;pintar()}
 /* si anular quita además lo que esa persona había hecho antes (su dibujo, su texto), se rehace la cuenta entera antes de enseñarla */
 revelar=(f=>()=>{const r=G.fase==='suspense'&&!G.desem&&rev();if(r&&r.q.length&&!r.p0&&decl().rehace){const a=actua;actua=1;try{creaRev();recalcula();descobra()/* se cobra al revelar */}finally{actua=a}}f()})(revelar);
 function turron(i,n){const p=G.j[i],c=md().cob;if(!p)return;if(conPuntos())return punto(i,n);n=Math.max(-p.s,n);p.s+=n;if(G.fase==='reveal'&&c&&c.k===G.k&&c.j[i])c.j[i].s+=n;
  if(G.fase==='podio'){podio1();pintar()}else fichas()}
 const conPuntos=()=>Isla.va()&&!aqui()&&!!G.mar&&!G.isla.mini&&!G.prueba&&G.juego!=='todo';
 /* en la isla no hay turrones: se corrigen los puntos del minijuego, que son los que reparten los dados */
 function punto(i,n){
  const c=md().cob,m=G.mar;n=Math.max(-(m.p[i]||0),n);m.p[i]=(m.p[i]||0)+n;
  if(G.fase==='reveal'&&c&&c.k===G.k){if(!c.mar)c.mar={...clon(m),p:{},f:{},u:{},r:0};c.mar.p[i]=(c.mar.p[i]||0)+n}
  pintar()}
 const tiene=i=>conPuntos()?G.mar.p[i]||0:(G.j[i]||{}).s||0;
 /* en el podio, los empates se rehacen al corregir. El dado que ya salió vale; para los empates nuevos se sortea una vez, y deshacer deja lo de antes */
 function podio1(){
  const m=md();if(!m.dd)return;G.oro='';G.des={};G.desTx=null;const l=clasif();
  Desempate.empates(l,x=>x.s).forEach(g=>{const o=g.ids.slice().sort((a,b)=>(m.dd[b]||0)-(m.dd[a]||0));o.forEach((i,k)=>G.des[i]=o.length-k);if(g.p===1&&l[0].s){G.oro=o[0];G.desTx=['Desempate por el primer puesto',esc(l.find(x=>x.id===o[0]).n),'el dado más alto']}})}
 function dados1(){
  const m=md();if(m.dd||G.fase!=='podio')return;const l=clasif().map(x=>({id:x.id,s:x.s-(G.oro===x.id?1:0)})),d=m.dd={},z=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;l.forEach(x=>d[x.id]=z());
  new Set(l.map(x=>x.s)).forEach(s=>{const g=l.filter(x=>x.s===s),v=g.map(x=>d[x.id]).sort((a,b)=>b-a);g.forEach((x,i)=>d[x.id]=v[i])})}
 /* una palabra del reto, por mala o por buena, con el resultado ya en pantalla */
 const conPalabras=()=>G.juego==='reto'&&corregible()&&(G.d.op||[]).some(o=>o.items.length);
 function palabra(i,n){if(!conPalabras())return false;const r=creaRev(),o=(r.d0.op||[]).find(o=>o.id===i),x=o&&o.items[n];if(!x||x.rep)return false;x.no=!x.no;recalcula()}

 /* ================= EL PANEL ================= */
 const B=(k,t,o={})=>`<button class="btn sm ${o.c||''}" data-md="${esc(k)}" ${o.no?'disabled':''} ${o.on!==undefined?`aria-pressed="${!!o.on}"`:''}>${o.h||esc(t)}</button>`;
 const APS=()=>[['partida','Partida'],['juego','Minijuego'],['turnos','Turnos'],['resp','Respuestas'],['fin','Resultado'],...(Isla.va()?[['isla','La isla']]:[])];
 const quienVa=(p,c)=>`<span class="mdq" style="--c:${c||p.c}">${p.f!==undefined?caraDe(p):''}<b>${esc(p.n)}</b></span>`;
 const nada=t=>`<p class="mdno">${t}</p>`;
 const turnos=()=>{let l=[];try{l=decl().turno&&enRonda()?decl().turno():[]}catch(e){}return(l||[]).filter(x=>x&&x.l&&x.l.length)};
 const extras=()=>{let l=[];try{l=decl().mas&&enRonda()?decl().mas():[]}catch(e){}return(l||[]).filter(Boolean)};
 const PINTA={
  partida(){const s=gira()?'':loQueSigue(),u=lee().at(-1);return `<div class="mdg">${s?B('pasa',s,{c:'red'}):''}${B('otra','Cambiar solo la pregunta',{c:'teal',no:!cambiable()||G.fase==='reveal'})}
    ${B('repite','Repetir la ronda',{c:'teal',no:!enRonda()||!!G.desem})}${B('ronda','Saltar la ronda',{no:!puedeSaltar('ronda')})}${B('salta','Saltar el juego entero',{no:!puedeSaltar('juego')})}${typeof Rondas!=='undefined'&&Rondas.cortable()?B('corta','Cortar aquí: si hay empate, decide el dado'):''}${sinArb()?'':B('chuleta','Respuestas en otra ventana',{c:'ghost'})}${B('arb',sinArb()?'Corrige la tele: jugáis todos':'Corrige quien administra',{on:sinArb()})}${B('gente',Gentes()+' y código QR',{c:'ghost'})}${unMovil()?B('va','Contesta: '+(G.cfg.va?'varios por equipo':'uno por equipo'),{on:!!G.cfg.va}):''}${B('animar','Animar desde el móvil: '+(Animar.on()?'sí':'no'),{on:Animar.on()})}${G.prueba?B('noprueba','Dejar la prueba',{c:'ghost'}):''}</div>
    <p class="note">${G.fase==='jugar'&&G.juego==='bomba'?'La mecha arde en el móvil y no se puede parar desde aquí.':'Una ronda saltada no da turrones.'}</p>`},
  juego(){
   const l=posibles();if(!cambiaJ()||gira())return nada('Ahora no hay ningún minijuego que cambiar.');
   const en=Isla.va()||enJuego();return `<div class="mdx">${B('gira',en?'Que salga otro a suertes':'Girar la ruleta',{c:'red'})}<p class="note">${enJuego()&&G.juego?`Ahora: <b>${esc(juego(G.juego).name)}</b>. `:''}${Isla.va()?'El que elijas cuenta igual y da sus dados.':enRonda()?'La ronda que está en pantalla no cuenta.':'O elige uno:'}</p></div>
    <div class="mdj">${l.map(j=>B('j:'+j.id,j.name,{h:`<i style="background:${j.color}"></i><span>${esc(j.name)}${!Isla.va()&&G.hechos.includes(j.id)?'<small>Ya ha salido</small>':''}</span>`})).join('')}</div>`},
  turnos(){
   const l=turnos(),h=l.map(x=>`<div class="mdr"><h3>${esc(x.t)}</h3><div class="mdf">${x.l.length>1&&!x.uno?B('ant:'+x.k,'◀ El anterior',{c:'ghost'}):''}${x.l.map(([i,n])=>B('tu:'+x.k+':'+i,n,{on:i===x.va,c:i===x.va?'teal':''})).join('')}${x.l.length>1&&!x.uno?B('sig:'+x.k,'El siguiente ▶',{c:'ghost'}):''}</div></div>`).join(''),e=extras(),a=atras();
   return `${h}${e.length||a?`<div class="mdg">${a?B('atras','Volver al turno anterior',{c:'teal'}):''}${e.map((x,i)=>B('mas:'+i,x.t)).join('')}</div>`:''}${h||e.length||a?'':aqui()?nada('Los turnos de la isla están en «La isla».'):nada('En este momento juegan todos a la vez: no hay turnos.')}`},
  resp(){
   if(!(enPlazo()||corregible()))return nada('Aquí sale quién ha contestado, y al ver el resultado se puede corregir.');
   const f=G.fase==='reveal',l=f?lista():contesta(),r=rev(),sin=f&&!decl().recalcula&&!!decl().contestan/* sin nada en el móvil no hay respuesta que anular: se dice si cobra o no */,calla=!f&&Crono.callada();if(!l.length)return nada('En este juego no se contesta desde el móvil.');
   return `<ul class="mdl ${l.length>6?'dos':''}">${l.map(p=>{const a=anulada(p.id),si=G.resp[p.id]!==undefined||!!(r&&r.R[p.id]!==undefined),v=!!r&&r.s.includes(p.id);
     return `<li style="--c:${p.c}">${caraDe(p)}<b>${esc(p.n)}</b><span class="${a?'mal':si?'bien':''}">${a?sin?'No cobra':'Anulada':v?sin?'Cobra':'Dada por válida':f?(G.d.pts[p.id]?'+'+G.d.pts[p.id]:decl().dice&&decl().dice(p.id)||'Sin turrones'):calla?'Jugando':si?'Ha contestado':vivo(p)?'Pensando…':'Sin conexión'}</span>${B('anu:'+p.id,sin?a?'Sí cobra':'Que no cobre':a?'No anular':'Anular',{no:!a&&!si&&!f||f&&a&&!decl().recalcula&&(r.f||[]).includes(p.id)})}${f?B('val:'+p.id,v?'Quitar':sin?'Que cobre':'Dar por válida',{on:v}):''}</li>`}).join('')}</ul>${conPalabras()?`<div class="mdr"><h3>Palabras: toca la que esté mal corregida</h3><div class="mdf">${G.d.op.flatMap(o=>o.items.map((x,n)=>x.rep?'':B('pal:'+n+':'+o.id,x.tx,{h:`<i style="background:${(G.j[o.id]||{}).c}"></i>${x.no?`<s>${esc(x.tx)}</s>`:esc(x.tx)}`}))).join('')}</div></div>`:''}${f?'':'<p class="note">Lo que anules se quita al cerrar. No se ve qué ha puesto nadie.</p>'}`},
  fin(){
   const l=decidible()?candidatos():[],o=oculto(),pu=conPuntos(),t=pu||!Isla.va()&&!G.prueba&&!G.desem&&G.fase!=='sala',es=aqui()?Isla.mando.gana():G.d.man?G.d.man.f[0]:'',yo=aqui()&&G.isla.paso==='orden';
   return `${l.length?`<div class="mdr"><h3>${yo?'¿Quién ha ganado el minijuego? Tira en primer lugar, con el mejor dado':'¿Quién ha ganado?'}</h3><div class="mdf">${l.map(x=>B('gana:'+x.id,x.n,{h:`<i style="background:${x.c}"></i>${esc(x.n)}`,on:!!es&&es===x.id})).join('')}${yo?'':B('gana:','Empate',{c:'ghost'})}</div></div>`:nada('Durante una ronda, aquí se dice quién ha ganado.')}
    ${t?`<div class="mdr"><h3>${pu?'Corregir los puntos de este minijuego':'Corregir turrones'}</h3><ul class="mdl tur ${lista().length>4?'dos':''}">${lista().map(p=>`<li style="--c:${p.c}">${caraDe(p)}<b>${esc(p.n)}</b>${B('pt:-1:'+p.id,'−1',{no:!tiene(p.id)&&!o})}<output>${o&&!pu?'?':tiene(p.id)}</output>${B('pt:1:'+p.id,'+1')}</li>`).join('')}</ul></div>`:''}`},
  isla(){
   const s=G.isla,I=Isla.mando,ro=aqui()&&s.paso!=='cima',ac=IslaMotor.actual(s),tu=I.enTurno();
   return `<ul class="mdl isl">${s.f.map(f=>{const x=Isla.quien(f.id);return `<li style="--c:${x.c}">${x.js[0]?caraDe(x.js[0]):''}<b>${esc(x.n)}</b>${B('is:-1:'+f.id,'−1',{no:!ro||!f.pos})}<output title="Casilla">${f.pos}</output>${B('is:1:'+f.id,'+1',{no:!ro||f.pos>=s.n-1})}${B('ist:'+f.id,f.id===ac&&tu?'Le toca':'Que le toque',{no:!tu,on:f.id===ac&&tu})}</li>`}).join('')}</ul>
    <div class="mdg">${B('isrep','Repetir la tirada',{c:'teal',no:!I.puedeRepetir()})}${I.antes()?B('isant','Volver al turno anterior',{c:'teal'}):''}${B('ispasa','Pasar el turno',{no:!tu})}${I.puedeAnular()?B('isanu','Anular la casilla'):''}${I.reto()?B('isreto:1','Reto superado',{c:'red'})+B('isreto:','Reto fallado'):''}${B('isfin','Acabar la partida aquí',{c:'ghost',no:!aqui()})}</div>
    ${aqui()?'':'<p class="note">Durante un minijuego no se mueven las fichas.</p>'}`}};
 function panel(nuevo){
  let d=$('mando');if(!d){d=document.createElement('dialog');d.id='mando';d.setAttribute('aria-label','Mando de la partida');document.body.appendChild(d);d.addEventListener('cancel',e=>{e.preventDefault();sigue()})}
  if(!nuevo&&!d.open)return;const l=APS();let ap=md().ap;if(!l.some(x=>x[0]===ap))ap=md().ap='partida';const s=Math.ceil(resta()),u=lee().at(-1),foco=document.activeElement&&d.contains(document.activeElement)?document.activeElement.dataset.md:'',y=(d.querySelector('.mdc')||{}).scrollTop||0,era=d.dataset.ap;
  d.dataset.ap=ap;d.innerHTML=`<header><h2>El mando</h2><p>${gira()?'La ruleta está girando…':''}</p>${B('deshace',u?'Deshacer: '+u.t:'Nada que deshacer',{c:'ghost',no:!u||gira()})}${B('para','Dejar parada',{c:'ghost'})}${B('sigue','Seguir jugando',{c:'red'})}</header>
   <div class="mdt"><b class="mdnum">${s>0?s+' s':'Sin reloj'}</b>${B('t:-15','−15 s',{no:s<=0})}${B('t:15','+15 s',{no:s<=0})}${B('t:30','+30 s',{no:s<=0})}${B('t0','Reloj desde el principio',{no:s<=0||!aqui()&&!md().t0})}</div>
   <nav role="tablist">${l.map(([k,t])=>`<button role="tab" data-md="ap:${k}" aria-selected="${k===ap}">${t}</button>`).join('')}</nav>
   <div class="mdc">${PINTA[ap]()}</div>`;
  if(!d.open){d.showModal();const f=d.querySelector('[data-md=sigue]');if(f)f.focus()}else if(foco){const f=[...d.querySelectorAll('[data-md]')].find(e=>e.dataset.md===foco);if(f&&!f.disabled)f.focus()}
  if(era===ap)d.querySelector('.mdc').scrollTop=y}

 const nom=i=>(G.j[i]||{}).n||'';
 const HAZ={
  abre:()=>abierto()?sigue():abre(),sigue,para:dejaParado,ap:k=>{md().ap=k;guardar();panel()},deshace:()=>{if(!gira()){deshace();panel()}},
  t:s=>{if(gira()||mas(+s)===false)return;apunta((s>0?'+':'−')+Math.abs(s)+' s',{inv:['mas',-s]});guardar();emitir();pintaReloj();panel()},
  va:()=>{G.cfg.va=G.cfg.va?0:1;guardar();emitir();panel()},animar:()=>{Animar.cambia();guardar();emitir();panel()},
  t0:()=>{const a=resta();if(gira()||entero()===false)return;apunta('reloj desde el principio',{inv:['mas',a-resta()]});guardar();emitir();pintaReloj();panel()},
  pasa:()=>hacer('pasar',()=>{pasarYa()},1),otra:()=>hacer('cambiar la pregunta',()=>cambiable()?void cambiar():false,1),repite:()=>hacer('repetir la ronda',repite1,1),
  ronda:()=>hacer('saltar la ronda',()=>{saltar('ronda')},1),corta:()=>hacer('cortar el juego',()=>Rondas.corta(),1),salta:()=>hacer('saltar el juego',()=>{saltar('juego')},1),
  chuleta:()=>Chuleta.abre(),arb:()=>{G.cfg.arb=G.cfg.arb?0:1;guardar();emitir();panel()},gente:()=>{sigue();abrirPanel('gente')},noprueba:()=>{sigue();Probar.fin()},
  gira:()=>hacer('cambiar de minijuego',()=>otroJuego(''),1),j:id=>hacer('cambiar de minijuego',()=>otroJuego(id),1),
  gana:id=>hacer('decir quién gana',()=>decide(id),1),
  anu:i=>{if(enPlazo()){anula(i);apunta('anular a '+nom(i),{inv:['anu',i]});guardar();panel()}else hacer('anular a '+nom(i),()=>anula(i))},
  val:i=>hacer('dar por válida la de '+nom(i),()=>valida(i)),
  pt:x=>{const[n,...r]=x.split(':'),i=r.join(':'),a=tiene(i),m=conPuntos()?G.mar.t:0;if(Isla.va()&&!m)return;dados1();turron(i,+n);const q=tiene(i)-a;if(!q)return;apunta(`${q>0?'+1':'−1'} a ${nom(i)}`,{inv:['pts',i,-q],...(m?{m}:{})});emitir();panel()},
  pal:x=>{const[n,...r]=x.split(':'),i=r.join(':');hacer('corregir una palabra de '+nom(i),()=>palabra(i,+n))},
  tu:x=>{const[k,...r]=x.split(':');hacer('elegir a quién le toca',()=>dale(k,r.join(':')),1)},ant:k=>hacer('volver al turno anterior',()=>rueda1(k,-1),1),sig:k=>hacer('pasar el turno',()=>rueda1(k,1),1),
  mas:i=>{const x=extras()[+i];if(x)hacer(x.t.toLowerCase(),()=>denuevo(x.f),1)},atras:()=>hacer('volver al turno anterior',vuelveTurno,1),
  is:x=>{const[n,...r]=x.split(':'),i=r.join(':');hacer(`${n>0?'+1':'−1'} casilla a ${Isla.quien(i).n}`,()=>Isla.mando.mueve(i,+n))},ist:i=>hacer('elegir a quién le toca',()=>Isla.mando.toca(i),1),
  isrep:()=>hacer('repetir la tirada',()=>Isla.mando.puedeRepetir()?Isla.mando.repite():false,1),isant:()=>hacer('volver al turno anterior',()=>Isla.mando.atras(),1),ispasa:()=>hacer('pasar el turno',()=>Isla.mando.enTurno()?Isla.mando.pasa():false,1),
  isanu:()=>hacer('anular la casilla',()=>Isla.mando.anula(),1),
  isreto:v=>hacer(v?'reto superado':'reto fallado',()=>Isla.mando.decide(!!v),1),isfin:()=>hacer('acabar la partida',()=>aqui()?void podio():false,1)};
 function pintaReloj(){const n=$('tnum');if(n){n.textContent=quedan();$('tbar').style.width=quedan()/(G.tot||1)*100+'%'}}

 /* ================= TURNOS ================= */
 /* lo que se corrige así cambia el resultado: lo anulado o validado antes ya no tiene con qué rehacerse */
 const denuevo=f=>{const r=f();if(r!==false)delete md().rev;return r};
 function dale(k,id){const x=turnos().find(x=>x.k===k);if(!x||!x.l.some(([i])=>i===id))return false;return denuevo(()=>decl().pon(k,id))}
 function rueda1(k,n){const x=turnos().find(x=>x.k===k);if(!x||x.l.length<2)return false;const i=x.l.findIndex(([i])=>i===x.va);return decl().pon(k,x.l[(i<0?0:i+n+x.l.length)%x.l.length][0])}
 /* al empezar cada turno de un juego por turnos se guarda cómo estaba, para poder volver */
 const pasos=[];let ultimo='';
 const firmaT=()=>{const l=turnos();return l.length?JSON.stringify([G.juego,G.hechos.length,G.ronda,l.map(x=>[x.k,x.va])]):''};
 const mismo=x=>x.c===G.codigo&&x.r===G.hechos.length+'|'+G.ronda+'|'+G.juego;
 function apuntaPaso(){if(G.pausa||!enRonda()||G.fase==='reveal')return;const f=firmaT();if(!f||f===ultimo)return;ultimo=f;pasos.push({c:G.codigo,r:G.hechos.length+'|'+G.ronda+'|'+G.juego,f,s:copia(),t:Date.now()});while(pasos.length>8)pasos.shift()}
 const atras=()=>{const l=enRonda()?pasos.filter(mismo):[],f=firmaT();return l.length&&l.at(-1).f===f?l.at(-2):G.fase==='reveal'?l.at(-1):null};
 function vuelveTurno(){
  const x=atras();if(!x)return false;clearTimeout(cierre);cierre=0;clearTimeout(tPaso);const g=JSON.parse(x.s);if(G.fase==='reveal')descobra();
  Object.keys(G).forEach(c=>{if(!SIGUEN.includes(c))delete G[c]});Object.keys(g).forEach(c=>{if(!SIGUEN.includes(c))G[c]=g[c]});corre(Date.now()-x.t);G.k=azar(4);G.resp={};
  pasos.splice(pasos.indexOf(x));ultimo='';pintar();emitir()}
 const SIGUEN=['codigo','j','orden','fuera','con','deja','meq','cfg','cap','v','isla','prueba','vez','md','pausa','probado'];

 /* ================= A LA ESCUCHA ================= */
 const mio=e=>e.target.closest('[data-md]');
 document.addEventListener('click',e=>{const b=mio(e);if(!b||!G||b.disabled)return;const[k,...r]=b.dataset.md.split(':');if(!G.pausa&&k!=='abre')return;A();tick();if(HAZ[k])HAZ[k](r.join(':'))});
 addEventListener('keydown',e=>{
  if(e.key!=='m'&&e.key!=='M'||e.ctrlKey||e.altKey||e.metaKey||e.repeat||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||e.target.isContentEditable)return;
  const b=$('pasar'),o=document.querySelector('dialog[open]');if(!G||!b||b.hidden||o&&o.id!=='mando')return;e.preventDefault();A();HAZ.abre()});
 latido=(f=>()=>{f();if(G){apuntaT();if(!eligiendo)apuntaPaso()}})(latido);
 emitir=(f=>()=>{f();if(!G)return;miraTurno();if(!eligiendo)apuntaPaso()})(emitir);
 limpiar=(f=>()=>{olvida();pasos.length=0;ultimo='';delete G.md;f()})(limpiar);
 quitar=(f=>id=>{const n=lista().length;f(id);if(lista().length!==n){olvida();pasos.length=0}})(quitar);
 cambiarId=(f=>(v,n)=>{f(v,n);if(!/^[0-9a-f]{12,}$/.test(v))return;const c=t=>t.split(v).join(n);if(lee().length){pila=JSON.parse(c(JSON.stringify(pila)));guardaPila()}pasos.forEach(x=>{x.s=c(x.s);x.f=c(x.f)});ultimo=c(ultimo)})(cambiarId);
 return{descobra,abre,sigue,para,recarga,alPintar,sinRepetir,pinta,abierto,decl,hacer,candidatos,turnos,extras,posibles,mas,resta,haz:HAZ,pila:lee}
})();
