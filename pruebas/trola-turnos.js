/* ¿Verdad o trola? sin móviles ni red: rondas, turnos, equipos, pasar y quitar. Lo lanza  node pruebas/ejecutar.mjs turnos
   Se evalúa dentro de la página de la tele y devuelve una lista de [bien, texto]. */
(()=>{
 const o=[],ok=(c,t)=>o.push([!!c,t]);S.muted=true;red.fin();red={vivo:()=>true,decir(){}};
 const nueva=(n,eq,dur)=>{
  G=nuevaPartida();G.cfg.eq=eq;G.cfg.dur=dur||'normal';
  for(let i=0;i<n;i++){oir({t:'hola',id:'b'+i,n:'N'+i});const p=G.j['b'+i];p.e=eq>1?(i<n-1?i%eq:0):0;if(eq===1){p.m=['p','q'].map((x,j)=>({i:'@'+(i*2+j+1),n:x+i,f:'@1'}));p.listo=true}}
  G.hechos=['trola'];G.juego='trola';G.ronda=0;G.fase='cartel';emitir()};
 const representa=()=>{if(G.fase!=='elegir')return;sortear();clearTimeout(cierre);cierre=0;if(G.fase==='elegir')plantear()};
 const pasos=n=>{G.d.visto=1;for(let i=0;i<n;i++)cerrar()};
 const acaba=()=>{pasos(4);Trola.oye(G.j[G.d.prota],{a:'fin',v:'verdad'});if(G.fase==='suspense')revelar();clearTimeout(tPaso)};
 for(const [n,eq,dur,esp] of [[2,0,'corta',2],[2,0,'normal',2],[2,0,'larga',4],[3,0,'normal',3],[4,0,'normal',4],[6,0,'normal',3],[12,0,'normal',2],[16,0,'larga',3],[5,2,'normal',2],[9,3,'normal',3],[8,4,'corta',4],[3,1,'normal',3],[8,1,'normal',2]]){
  let mal=0;
  for(let v=0;v<8;v++){
   nueva(n,eq,dur);if(rondas()!==esp)mal++;const c={},u=eq>1?eq:n;
   for(let r=0;r<esp;r++){ronda();representa();if(G.fase!=='jugar'||G.d.paso!=='piensa')mal++;const q=eq>1?G.j[G.d.prota].e:G.d.prota;c[q]=(c[q]||0)+1;acaba();if(G.fase!=='reveal')mal++}
   const l=Object.values(c),menos=l.length<u?0:Math.min(...l);if(l.length!==Math.min(u,esp)||Math.max(...l)-menos>1)mal++}
  ok(!mal,`${n} jugadores, equipos ${eq}, ${dur}: ${esp} rondas y nadie repite antes de tiempo`)}
 /* pasan todos */
 nueva(4,0);ronda();const s=new Set();for(let i=0;i<4;i++){s.add(G.d.prota);Trola.oye(G.j[G.d.prota],{a:'pasa'})}
 ok(s.size===4&&G.fase==='reveal'&&/Nadie/.test(G.d.sol),'si pasan los cuatro, la ronda acaba sola: '+G.d.sol);ronda();ok(G.fase==='jugar'&&G.ronda===2,'y la siguiente empieza');
 /* quitar a quien cuenta */
 for(const n of[0,1,2,3,4]){nueva(6,2);ronda();pasos(n);const q=G.d.prota,e=G.j[q].e,ps=G.d.paso;quitar(q);ok(G.d.prota!==q&&G.d.paso==='piensa'&&G.ronda===1&&G.j[G.d.prota].e===e,`quitar a quien cuenta en «${ps}»: sigue la ronda con otra persona de su equipo`)}
 /* un móvil por equipo */
 nueva(3,1);ronda();representa();const eqp=G.d.prota,r1=G.d.rep[eqp];Trola.oye(G.j[eqp],{a:'pasa'});
 ok(G.fase==='elegir'&&G.d.prota===eqp&&!libres(G.j[eqp]).some(x=>x.i===r1),'un móvil por equipo: pasa una persona y el equipo elige a otra');
 representa();Trola.oye(G.j[eqp],{a:'pasa'});ok(G.d.prota!==eqp,'si pasa todo el equipo, le toca a otro');
 nueva(3,0);ronda();pasos(5);ok(G.fase==='votar'&&G.d.mano,'pasar al destapar no pierde la ronda: se puede marcar a mano');cerrar();ok(G.fase==='reveal'&&!Object.keys(G.d.pts).length,'y si se vuelve a pasar, acaba sin turrones');
 /* tiempo, mando y última ronda */
 nueva(4,0);ronda();const a=G.d.prota;cerrar();ok(G.d.prota!==a&&G.ronda===1,'si no mira su papel a tiempo, le toca a otra persona');
 pasos(1);const m={t:'sig',id:capitan(),k:G.k,fase:'jugar',p:'cuenta'};oir(m);oir(m);ok(G.d.paso==='pregunta','dos toques seguidos del mando avanzan un solo paso');
 G.final=true;cerrar();G.orden.filter(i=>i!==G.d.prota).forEach(i=>G.resp[i]='trola');cerrar();const pr=G.d.prota;Trola.oye(G.j[pr],{a:'fin',v:'verdad'});clearTimeout(tPaso);ok(G.d.pts[pr]===8,'última ronda: engañar a todos vale el doble, 8');
 const t=Trola.TEMAS.map(x=>x.t),r=Trola.GRUPOS.flatMap(g=>g.a);ok(new Set(t).size===t.length&&t.length>=80&&new Set(r).size===r.length&&r.length>=60,`${t.length} temas y ${r.length} arranques, sin repetir`);
 ok(!JUEGOS.some(j=>j.id==='amigo'),'el juego viejo no está en la lista');
 /* el papel lo sortea el móvil: se le hacen llegar 400 rondas */
 M={codigo:'ZZZZ',id:'a',n:'A',dentro:true,red:true,ini:0,redT:0};redM={vivo:()=>true,renovar(){},decir(){}};let v=0,cambia=0,u='',tres=0;
 for(let i=0;i<400;i++){oirM({t:'e',v:Date.now()+i*10,fase:'jugar',juego:'trola',k:'k'+i,seg:30,d:{prota:'a',paso:'piensa',us:[],tema:''},js:[{id:'a',n:'A',c:'#a8261c',f:1,s:0,on:true}]});
  const p=JSON.parse(memo('trola'));if(p.v==='verdad')v++;if(p.v!==u)cambia++;u=p.v;if(new Set(p.ops.map(i=>Trola.TEMAS[i].c)).size===3)tres++}
 ok(v>150&&v<250&&cambia>150&&cambia<250&&tres===400,`sorteo parejo: ${v} verdades de 400 y cambia ${cambia} veces; siempre tres temas de grupos distintos`);
 return o})()
