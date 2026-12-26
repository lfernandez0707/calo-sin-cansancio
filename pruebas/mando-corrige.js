/* El mando: lo que se corrige con el resultado ya en pantalla, juego por juego, además de anular y decir quién gana (eso está en mando-turnos.js).
   Se ejecuta dentro de la tele (node pruebas/ejecutar.mjs mandos-corrige; con 1, solo los de en persona, y con 2, lo demás) y devuelve [[bien, texto]…] */
(async()=>{
 const l=[],di=(ok,t)=>l.push([!!ok,t]);S.muted=true;red.fin();red={vivo:()=>true,decir(){}};
 const errores=[],ce=console.error;console.error=(...a)=>{errores.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,300))};addEventListener('error',e=>errores.push(e.message));
 const ID=i=>'abcdef012345678'+i.toString(16),vivos=()=>lista().forEach(p=>p.visto=Date.now()+6e5),M=(k,...r)=>{if(!Mando.abierto())Mando.abre();Mando.haz[k](...r)},ap=k=>{Mando.abre(k);return document.querySelector('#mando .mdc').textContent},cierra=()=>{if(G.pausa)Mando.sigue();clearTimeout(tPaso)};
 const gente=n=>{cierra();G.fase='sala';/* con la partida en marcha no deja bajar de dos */lista().slice().forEach(p=>quitar(p.id));G.fuera={};['Ana','Berto','Carla','Dani','Elsa','Fran'].slice(0,n).forEach((x,i)=>oir({t:'hola',id:ID(i),n:x}));vivos()};
 const cartel=id=>{cierra();clearTimeout(cierre);cierre=0;limpiar();lista().forEach(p=>p.s=10);vivos();G.juego=id;G.hechos=['time',id];G.k=azar(4);fase('cartel')},gana=()=>lista().map(p=>p.s-10).join(),pts=()=>lista().map(p=>G.d.pts[p.id]||0).join(),bien=t=>{if(gana()!==pts())di(false,t+': marcador '+gana()+' y ronda '+pts())};
 const P=window.PARTE||0,prueba=async(t,f)=>{if(P&&(P===1)!==t.startsWith('c_'))return;try{await f()}catch(e){di(false,t+': '+(e.stack||e).toString().slice(0,300))}cierra()};
 G.cfg.juegos=JUEGOS.map(j=>j.id);ajustar('eq',0);
 for(const arb of[0,1])await prueba('quién, a mano alzada',async()=>{
  const m=arb?', con quien administra':', votando';G.cfg.arb=arb;gente(3);cartel('quien');ronda();lista().forEach((p,i)=>responder(p,ID(i===2?1:0)));clearTimeout(cierre);cierre=0;cerrar();di(G.d.mano&&G.fase==='juicio'&&(!arb===!!Votos.va()),'quién: a mano alzada'+m);
  M('tu','sale:'+ID(0));cierra();di(G.fase==='reveal'&&pts()==='3,3,0','quién: el mando dice a quién habéis señalado'+m);bien('quién');
  M('tu','sale:'+ID(1));cierra();di(G.fase==='reveal'&&pts()==='0,0,3','y se corrige al ver el resultado'+m);bien('quién corregido');
  M('anu',ID(2));di(G.fase==='reveal'&&pts()==='0,0,0','anular una apuesta no vuelve a abrir la votación'+m);bien('quién anulado');M('anu',ID(2));di(pts()==='0,0,3','y se recupera'+m);M('val',ID(0));di(pts()==='3,0,3','y se da por válida otra'+m);bien('quién validado');
  for(let i=0;i<5;i++)Mando.haz.deshace();cierra();di(G.fase==='juicio','deshacer vuelve a la pregunta'+m)});
 G.cfg.arb=0;gente(4);
 await prueba('reto',async()=>{
  cartel('reto');ronda();lista().forEach((p,i)=>responder(p,['uno'+i,'dos'+i,'tres'].slice(0,3)));clearTimeout(cierre);cierre=0;cerrar();di(Votos.va()&&!Mando.turnos().length,'reto: votando no se ofrece «hace de jurado»');
  Votos.cierra();clearTimeout(tPaso);const p0=pts();ap('resp');di(document.querySelectorAll('#mando [data-md^="pal:"]').length===8,'reto: se ven las palabras que se pueden corregir, sin las repetidas');
  Mando.haz.pal('0:'+ID(0));Mando.haz.pal('1:'+ID(0));di(G.d.op.find(o=>o.id===ID(0)).items.filter(x=>x.no).length===2&&pts()!==p0&&!G.d.pts[ID(0)],'reto: palabras tachadas desde el mando');bien('reto');
  Mando.haz.pal('0:'+ID(0));Mando.haz.pal('1:'+ID(0));di(pts()===p0,'y puestas otra vez, como estaba');bien('reto vuelto')});
 await prueba('busca',async()=>{cartel('busca');ronda();if(G.fase==='elegir'){sortear();plantear()}G.fase='juicio';G.d.op=G.d.op||[];di((Votos.abre(),Votos.va())&&!Mando.turnos().some(x=>x.k==='jz'),'busca: votando no se ofrece «hace de juez»')});
 /* los de en persona: cada resultado posible, y otra vez, sin cobrar dos veces ni gastar dos veces la vez */
 let n=0;const mal=[];for(const j of JUEGOS.filter(j=>j.id.startsWith('c_')))await prueba(j.id,async()=>{
  for(const num of[4,6]){if(lista().length!==num)gente(num);cartel(j.id);if(faltan())continue;ronda();M('mas',''+Mando.extras().findIndex(x=>x.t==='Pasar a quién ha ganado'));cierra();if(G.fase!=='juicio'){mal.push(j.id+' no llega a juicio '+G.fase);continue}
   const ops=Cara.salidas().map(o=>o.k),u=ops[0].startsWith('u:');if(u)Cara.acaba('u',[ops[0].slice(2)]);else Cara.acaba(ops[0]);clearTimeout(tPaso);const p0=pts(),c0=JSON.stringify(G.cara);if(G.fase!=='reveal')mal.push(j.id+' sin resultado');
   if(u){M('mas','0');cierra();if(G.fase!=='juicio'||Votos.va()||gana().match(/[1-9]/))mal.push(j.id+' no vuelve a preguntar '+G.fase+gana());Cara.acaba('u',[ops[1].slice(2)]);clearTimeout(tPaso)}
   else for(const x of[1,0]){M('mas',''+x);cierra();if(G.fase!=='reveal')mal.push(j.id+' no se corrige '+G.fase);if(gana()!==pts())mal.push(j.id+' cobra dos veces '+gana()+' '+pts())}
   if(gana()!==pts())mal.push(j.id+' marcador '+gana()+' '+pts());if(!u&&pts()!==p0)mal.push(j.id+' no vuelve '+p0+' '+pts());if(JSON.stringify(G.cara)!==c0)mal.push(j.id+' apunta dos veces a quién le tocó');
   const t=ap('resp');if(!/Que no cobre/.test(t)||/Dar por válida/.test(t))mal.push(j.id+' habla de respuestas');n++}});
 if(P!==2)di(!mal.length&&n>15,`los de en persona: ${n} resultados corregidos ${mal.slice(0,8).join(' | ')}`);
 gente(4);
 for(const id of['pulsador','rosco'])await prueba(id,async()=>{
  cartel(id);ronda();const b=i=>lista()[i].id;for(let i=0;i<3;i++){for(let k=0;k<20&&G.d.paso!=='suena';k++)Pulsador.avanza();const d=G.d;d.paso='pulsado';d.tu=b(i%2);d.tn=G.j[d.tu].n;d.tc='#123456';Pulsador.acierta();if(i<2)Pulsador.avanza()}
  const T=Mando.turnos();di(G.d.hist.length===3&&T.length===3&&T[0].k==='ac2'&&T[2].k==='ac0',id+': se pueden corregir todas las que han salido, la última arriba');
  M('tu','ac0:'+b(1));cierra();di(G.d.ac[b(1)]===2&&G.d.ac[b(0)]===1&&G.d.hist[0].b===b(1)&&G.fase==='jugar',id+': la primera, cambiada con la ronda en marcha');
  for(let k=0;k<400&&G.fase==='jugar';k++)Pulsador.avanza();clearTimeout(tPaso);di(G.fase==='reveal'&&G.d.pts[b(1)]>G.d.pts[b(0)]&&G.d.pts[b(0)]>0,id+': cobran por aciertos '+pts());bien(id);
  M('tu','ac1:');cierra();di(G.fase==='reveal'&&G.d.ac[b(1)]===1&&G.d.pts[b(1)]>0&&G.d.pts[b(1)]===G.d.pts[b(0)],id+': y al ver el resultado, quitar una de en medio '+pts());bien(id+' corregido');M('deshace');cierra();di(G.d.ac[b(1)]===2&&gana()===pts(),id+': deshacer')});
 /* ---- la isla ---- */
 const isla=()=>{cierra();vivos();G.fase='sala';G.cfg.isla=1;limpiar();fase('ruleta');G.isla.guia=0},s=()=>G.isla,ord=()=>s().orden.map(o=>+o.id.slice(-1)).join('');
 await prueba('isla, puntos',async()=>{
  isla();Isla.avanza();IslaFx.quita();M('j','cerca');IslaFx.quita();cierra();seguir();responder(G.j[ID(0)],G.it.a);clearTimeout(cierre);cierre=0;cerrar();clearTimeout(tPaso);revelar();const p=()=>lista().map(x=>G.mar.p[x.id]||0).join(),p0=p();
  di(/Corregir los puntos de este minijuego/.test(ap('fin')),'isla: se ofrecen los puntos del minijuego');for(let i=0;i<14;i++)Mando.haz.pt('1:'+ID(3));di(G.mar.p[ID(3)]===14&&!lista().some(x=>x.s>12),'isla: puntos a mano');Mando.haz.anu(ID(0));Mando.haz.anu(ID(0));di(G.mar.p[ID(3)]===14,'y no se pierden al anular y recuperar una respuesta: '+p());
  Mando.haz.deshace();Mando.haz.deshace();Mando.haz.deshace();di(G.mar.p[ID(3)]===13,'deshacer quita uno: '+p0+' → '+p());cierra();G.ronda=99;seguir();for(let i=0;i<4&&G.fase!=='isla';i++)seguir();di(s().paso==='orden'&&ord()[0]==='3','y con esos puntos tira primero: '+ord())});
 await prueba('isla, orden',async()=>{
  isla();IslaMotor.ordena(s(),{[ID(0)]:9,[ID(1)]:3,[ID(2)]:2,[ID(3)]:1},Math.random);G.fase='isla';Isla.tras();const d0=s().orden.map(o=>o.dados.join());M('gana',ID(2));cierra();di(s().paso==='orden'&&ord()==='2013'&&s().orden.map(o=>o.dados.join()).join('/')===d0.join('/'),'isla: al ver el orden se dice quién ganó, y los dados van por puesto');
  M('gana','');cierra();di(ord()==='2013','sin empate en el orden');M('deshace');cierra();di(ord()==='0123','y se deshace')});
 await prueba('isla, duelo',async()=>{
  isla();G.cfg.juegos=['cerca'];IslaMotor.ordena(s(),{[ID(0)]:9,[ID(1)]:3},Math.random);s().f.forEach(f=>f.pos=6);s().paso='duelo';s().num++;s().c={t:'duelo',con:ID(1),ap:{}};G.fase='isla';Isla.tras();M('gana',ID(0));cierra();di(s().paso==='duelofin','isla: duelo decidido');
  M('gana',ID(1));cierra();di(s().paso==='duelofin'&&s().c.gana===ID(1),'y corregido antes de cobrar');for(let i=0;i<3&&s().paso==='duelofin';i++)Isla.avanza();if(s().paso==='premio'){M('gana',ID(0));cierra();di(s().paso==='duelofin'&&s().c.gana===ID(0),'también cuando ya elegía el premio')}else di(false,'no llega al premio '+[s().paso,Desempate.hay(),eligiendo,JSON.stringify(s().c)]);G.cfg.juegos=JUEGOS.map(j=>j.id)});
 cierra();G.isla=null;G.cfg.isla=0;
 /* ---- el podio ---- */
 await prueba('podio',async()=>{
  cierra();G.fase='sala';limpiar();[8,8,5,3].forEach((x,i)=>lista()[i].s=x);podio();clearTimeout(tPaso);Desempate.salta();G.paso=3;fase('podio');const uno=()=>clasif()[0].id,w=uno(),o=w===ID(0)?ID(1):ID(0);
  M('pt','1:'+o);di(uno()===o&&!G.oro&&!G.desTx,'podio: con un turrón más, gana la otra y ya no hay turrón de oro');Mando.haz.deshace();di(uno()===w&&G.oro===w&&!!G.desTx,'podio: al deshacer vale el dado que ya salió');
  for(let i=0;i<3;i++)Mando.haz.pt('1:'+ID(2));const x=uno();di([8,8,8].join()===[0,1,2].map(i=>G.j[ID(i)].s).join()&&G.oro===x,'podio: un empate nuevo tiene un solo ganador');Mando.haz.pt('1:'+ID(3));Mando.haz.deshace();di(uno()===x,'y no cambia solo')});
 cierra();G.fase='sala';di(!errores.length,'sin errores sueltos '+errores.slice(0,5).join(' | '));console.error=ce;return l})()
