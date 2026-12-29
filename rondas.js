/* ================= RONDAS Y AFORO: cuántas rondas tiene cada juego, su marcador y para cuántos móviles vale =================
   Va cargado después de todos los juegos: a cada uno le pone lo que no diga su JUEGOS.push. Un juego nuevo puede llevar allí:
     moviles     'todos'    necesita que mucha gente vote o conteste con su móvil · 'equipo' va bien con un móvil por equipo · 'ninguno'
     minMoviles  con menos móviles no tiene gracia: la ruleta y la isla no lo sacan solas (Juegos.cabe)
     rondas      un número, o [en la ruleta, en la isla], o una función. Sin decirlo: 3 con móvil y 1 en persona
   El marcador del minijuego va en G.mar, y se suma al revelar cada ronda. En la ruleta son los turrones; en la isla, los mismos
   números se llaman puntos, empiezan de cero en cada minijuego y solo deciden el puesto. A igualdad de puntos manda G.mar.f: una marca por
   cada ficha que se supera en la ronda, porque en algunos juegos solo cobra la mejor y allí hace falta el orden de todas. */
const Rondas=(()=>{
 const MUCHOS=5;/* con menos móviles, una votación no dice nada */
 const bandos=()=>Math.max(2,Math.min(4,porEquipos()?equipos().length:unMovil()?presentes():2));
 const TABLA={
  time:{moviles:'equipo'},cerca:{moviles:'equipo'},reto:{moviles:'equipo'},porc:{moviles:'equipo'},precio:{moviles:'equipo'},crono:{moviles:'equipo'},pesa:{moviles:'equipo'},linea:{moviles:'equipo'},todo:{moviles:'equipo'},
  quien:{moviles:'equipo'},/* con pocos móviles va a mano alzada: ver abajo */
  bomba:{moviles:'equipo',rondas:3},
  bicho:{moviles:'equipo',minMoviles:4,rondas:2},/* la segunda es la de la palabra parecida */
  dibujo:{moviles:'todos',rondas:[2,1]},cuela:{moviles:'equipo',rondas:[2,1]},letras:{moviles:'equipo'},/* sus rondas, en letras.js */maletin:{moviles:'equipo',rondas:[2,1]},subasta:{moviles:'equipo',rondas:3},
  encuesta:{get moviles(){return typeof G!=='undefined'&&G&&unMovil()?'equipo':'todos'},get minMoviles(){return this.moviles==='todos'?MUCHOS:0},rondas:()=>bandos()},/* una por bando, para que adivinen todos. Con un móvil por equipo contesta cada persona */
  trola:{moviles:'equipo'},rosco:{moviles:'equipo'},/* estos dos llevan su cuenta */
  busca:{moviles:'equipo',rondas:1}};
 JUEGOS.forEach(j=>{const t=TABLA[j.id]||{};
  if(j.moviles===undefined)Object.defineProperty(j,'moviles',{enumerable:true,configurable:true,get:()=>t.moviles||(j.grupo==='persona'?'ninguno':'equipo')});
  if(j.minMoviles===undefined)Object.defineProperty(j,'minMoviles',{enumerable:true,configurable:true,get:()=>t.minMoviles||(j.moviles==='todos'?MUCHOS:0)});
  if(j.rondas===undefined)j.rondas=t.rondas||(j.grupo==='persona'?1:3)});
 /* los de acercarse o contestar rápido: tres rondas seguidas, y de una a otra se pasa solo */
 const RAPIDO=['time','cerca','reto','porc','precio','crono','pesa','linea','todo','quien','quieto','asoma','golf','padel','maquina','trineo','bolos','sumo','vasos','helados','duelo','pesca','ninja','fantasmas','micro'];

 /* ---- cuántas ---- */
 function de(id){
  const j=id&&juego(id);if(!j)return 3;const is=Isla.va();if(is&&G.isla.mini)return 1;
  if(!is&&id==='trola')return Trola.rondas();if(!is&&id==='rosco')return Rosco.rondas();
  if(G.cfg.rondas)return G.cfg.rondas;/* solo para las pruebas */
  let r=j.rondas;if(Array.isArray(r))r=r[is?1:0];return typeof r==='function'?r():r}
 const TOPE=7*6e4,PTS=7;/* lo más que da una ronda: 5 y 2 de propina */
 const cuenta=()=>G.hechos.length+'-'+G.juego,mar=()=>G.mar&&G.mar.c===cuenta()?G.mar:null;
 /* se alarga demasiado: no se empieza otra ronda. En el último juego de la noche no, que faltaría la de turrones dobles */
 const larga=()=>{const m=mar();return !!m&&(Isla.va()||!acabado())&&RAPIDO.includes(G.juego)&&G.juego!=='todo'&&Date.now()-m.t>TOPE};
 /* nadie alcanza ya al primero y los demás puestos no están empatados. Solo en la isla: en la ruleta cada ronda reparte turrones */
 function claro(){
  const m=mar();if(!m||!Isla.va()||G.juego==='todo')return false;const l=filas(),q=de(G.juego)-G.ronda;if(l.length<2||!q)return false;
  return l[0].x-l[1].x>q*PTS&&new Set(l.map(o=>o.x)).size===l.length}
 /* ¿va otra ronda de este juego? Lo preguntan seguir, los botones y «pasar» */
 const otra=()=>!!G.juego&&G.ronda<rondas()&&!faltan()&&!claro()&&!larga();

 /* ---- marcador ---- */
 function nueva(){G.mar={c:cuenta(),t:Date.now(),p:{},f:{},u:{},r:0}}
 const media=l=>l.length?l.reduce((a,x)=>a+x,0)/l.length:0;
 /* desde anotar(), una vez por ronda. En «Probar» no se llega aquí */
 function apunta(pts){
  if(!mar())nueva();const m=G.mar;if(m.r>=G.ronda)return;m.r=G.ronda;m.u={};
  lista().forEach(p=>{const n=pts[p.id]||0;m.p[p.id]=(m.p[p.id]||0)+n;if(n)m.u[p.id]=n});
  if(!Isla.va()||G.isla.mini)return;const n=Isla.notas()||{},v=i=>n[i]===undefined?-Infinity:n[i],ids=G.isla.f.map(f=>f.id);
  ids.forEach(i=>{const x=ids.filter(k=>v(k)<v(i)).length;m.f[i]=(m.f[i]||0)+x})}
 /* lo que se enseña junto a cada jugador: en la isla, los puntos de este minijuego; si no, sus turrones */
 const de1=p=>Isla.va()?mar()&&G.mar.p[p.id]||0:p.s;
 const monedas=()=>G.juego==='todo'&&!!G.todo;
 /* de mejor a peor: [{id,n,c,js,x}] con una fila por ficha, equipo o jugador */
 function filas(){
  const m=mar();if(!m)return[];const cl=clasif(),is=Isla.va(),mx=Math.max(1,...cl.map(x=>x.js.length));
  const x=o=>monedas()?Math.round(media(o.js.map(p=>G.todo.mon[p.id]||0))):porEquipos()?Math.round(media(o.js.map(p=>m.p[p.id]||0))*mx):m.p[o.id]||0;
  const u=o=>monedas()?0:porEquipos()?Math.round(media(o.js.map(p=>m.u[p.id]||0))*mx):m.u[o.id]||0;
  return cl.map(o=>({id:o.id,n:o.n,c:o.c,js:o.js,x:x(o),u:u(o),y:is&&!monedas()?m.f[o.id]||0:0})).sort((a,b)=>b.x-a.x||b.y-a.y)}
 /* para la isla: {ficha: puntos} de lo jugado, o null si no se ha acabado ninguna ronda */
 const notas=()=>mar()&&G.mar.r&&!G.isla.mini?Object.fromEntries(filas().map(o=>[o.id,o.x*1000+o.y])):null;
 /* la tira que sale bajo la solución: cómo va el juego y, en la última ronda, quién lo gana */
 function tira(){
  const m=mar();if(!m||G.prueba||G.fase!=='reveal'||G.isla&&G.isla.mini||G.desem)return '';const sigue=otra(),R=rondas();if(R<2&&!Isla.va())return '';
  const l=filas(),mx=l.length?l[0].x:0,top=l.filter(o=>o.x===mx&&o.y===l[0].y),que=monedas()?'monedas':Isla.va()?'puntos':'turrones',nom=top.map(o=>o.n).join(', ').replace(/, ([^,]*)$/,' y $1');
  const t=sigue?`Van ${G.ronda} de ${R}`:!mx&&!(l[0]&&l[0].y)?'Nadie puntúa':top.length>1?Isla.va()?'Empate: decide el dado':top.length>2||nom.length>24?'Empate arriba':'Empatan '+nom:'¡Gana '+nom+'!';
  /* solo los que caben con el nombre entero */
  let hueco=96-t.length*(sigue?1.8:2.3);const ver=l.filter((o,i)=>(hueco-=o.n.length+6)>(i<l.length-1?6:0)||!i);
  return `<div class="rdt ${sigue?'':'fin'}"><b>${esc(t)}</b><ol aria-label="Marcador del juego, en ${que}">${ver.map(o=>`<li class="${!sigue&&(mx||o.y)&&top.includes(o)?'gana':''}" style="--c:${o.c}"><span>${esc(o.n)}</span><i>${o.x}</i></li>`).join('')}${l.length>ver.length?`<li class="mas">+${l.length-ver.length}</li>`:''}</ol><small>${que}</small>${sigue&&auto1()?`<u style="animation-duration:${dur()}ms;animation-delay:-${Math.max(0,Date.now()-t0)}ms"></u>`:''}</div>`}

 /* ---- entre ronda y ronda pasa solo: da tiempo a leer la solución y no hay que estar pulsando ---- */
 const SEG={time:15,precio:12,linea:13,quien:12,reto:13,quieto:8,asoma:9,golf:9,padel:9,maquina:9,trineo:9,bolos:9,sumo:9,vasos:9,helados:9,duelo:9,pesca:9,ninja:9,fantasmas:9,micro:9},dur=()=>Math.round((SEG[G.juego]||11)*1000*Math.max(.8,RITMO[G.cfg.ritmo].x));
 let tA=0,kA='',t0=0;
 const auto1=()=>G.fase==='reveal'&&!G.prueba&&!G.desem&&RAPIDO.includes(G.juego)&&otra();
 function auto(){
  if(!auto1()){clearTimeout(tA);kA='';return}if(kA===G.k)return;kA=G.k;t0=Date.now();clearTimeout(tA);const k=G.k;
  const va=()=>{if(G.k!==k||!auto1())return;if(eligiendo||document.querySelector('dialog[open]')){tA=setTimeout(va,2500);return}/* alguien está tocando los ajustes */seguir()};tA=setTimeout(va,dur())}

 /* ---- cortar: vale lo jugado y, si hay empate o no ha dado tiempo a nada, decide el dado. Solo en la isla ---- */
 const cortable=()=>Isla.va()&&!G.prueba&&G.fase!=='isla'&&G.fase!=='podio'&&G.fase!=='sala'&&G.isla.paso!=='contra';
 function corta(){
  if(!cortable())return false;if(EN_RONDA.includes(G.fase))dejarRonda();G.resp={};G.d={};G.corte=1;toast('Hasta aquí: si hay empate, decide el dado');irTabla();return true}

 /* ================= ¿QUIÉN DE NOSOTROS? A MANO ALZADA =================
    Con menos de cinco móviles, tres votos no dicen nada. Cada móvil apuesta a quién señalará la mesa; luego señaláis todos a la vez con el
    dedo y en la tele se toca a quien salga más. Cobra quien lo había adivinado. Lo marca la tele o el móvil que lleva el mando. */
 const aMano=()=>G.juego==='quien'&&presentes()<MUCHOS&&personas().length>2;
 const mano=()=>!!G&&G.juego==='quien'&&!!G.d.mano;
 function manoCierra(ids){
  G.d.ap=Object.fromEntries(ids.filter(i=>votable(G.resp[i])).map(i=>[i,G.resp[i]]));G.d.op=personas().map(p=>({id:p.id,n:p.n,si:false}));if(!Votos.abre())G.d.juez=capitan();fase('juicio')}
 function manoMarca(id,v){const o=(G.d.op||[]).find(o=>o.id===id);if(!o||G.fase!=='juicio')return;o.si=v===undefined?!o.si:v;tick();pintar();emitir()}
 function manoPuntua(){
  const w=G.d.op.filter(o=>o.si).map(o=>o.id),pts={};Object.keys(G.d.ap).forEach(i=>{if(G.j[i]&&w.includes(G.d.ap[i]))pts[i]=(w.length>1?1:3)*(G.final?2:1)});
  G.d.votos=Object.fromEntries(w.map(i=>[i,2]));G.d.sol=w.length?w.map(i=>votable(i)?votable(i).n:'').filter(Boolean).join(' y '):'Nadie';G.d.pts=pts;revelar()}
 const manoTele=()=>`<section class="hoja juego">${cab(juego('quien').name)}<div class="centro"><div class="card rdm"><div class="q2">${esc(G.d.q)}</div><div class="ans m">A la de tres, ¡señalad!</div><p class="note">Contad en alto y señalad todos a la vez. Luego ${G.d.vt?'decid en el móvil quién ha salido más':'tocad aquí a quien salga más'}.</p><div class="rdp ${G.d.op.length>8?'muchos':''}">${G.d.op.map(o=>{const p=votable(o.id);return p?`<button data-mano="${esc(o.id)}" aria-pressed="${o.si}" style="--c:${p.c}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b></button>`:''}).join('')}</div></div></div>${G.d.vt?reloj()+pie(Votos.nota()):pie('<span class="note">Si hay empate, tocad a los dos.</span>')}</section>`;
 function manoFin(){
  const w=Object.keys(G.d.votos||{}),l=Object.entries(G.d.ap||{});
  return `<div class="card"><div class="q2">${esc(G.d.q)}</div><div class="ans m">${esc(G.d.sol)}</div><div class="filas">${l.map(([i,v],k)=>fila(i,'Apostó por '+((votable(v)||{}).n||'…'),0,k)).join('')}</div>${encargo()}${w.length?'':'<p class="note">Nadie señalado: esta ronda no da turrones.</p>'}</div>`}
 const manoMovil=()=>`<h2>¿A quién habéis señalado?</h2><p class="qm">${esc(E.d.q)}</p>${E.d.op.map(o=>`<button class="juz ${o.si?'si':''}" data-m="juez" data-id="${esc(o.id)}" data-si="${o.si?'':1}" aria-pressed="${!!o.si}"><span></span><b>${esc(o.n)}</b><i>${o.si?'✓ Sale':''}</i></button>`).join('')}<button class="btn big red" data-m="listo">Dar los turrones</button>`;
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mano]');if(b&&typeof G!=='undefined'&&G&&!eligiendo){A();manoMarca(b.dataset.mano)}});

 return{de1,TABLA,RAPIDO,MUCHOS,de,otra,nueva,apunta,filas,notas,tira,auto,claro,larga,cortable,corta,aMano,mano,manoCierra,manoMarca,manoPuntua,manoTele,manoFin,manoMovil}
})();
