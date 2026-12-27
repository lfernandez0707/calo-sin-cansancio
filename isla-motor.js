/* ================= LA ISLA DEL TURRÓN: el motor =================
   Funciones puras: ni pantalla ni red. Las usan la tele (isla.js) y la simulación (pruebas/isla.cjs), así que se mide lo mismo que se juega.
   st = {n, cas, f:[{id,pos}], r, paso, num, orden:[{id,lugar,dados}], i, ...}. `num` sube en cada paso: con él se descartan mensajes repetidos.
   Pasos: mapa → (minijuego) → orden → turno → rueda → (dobles) → anda → casilla → reto/duelo/contra/sorpresa/(rifa) cambio… → turno del siguiente → mapa. Acaba en cima.
   Controles: en st.ctrl, uno antes de cada barco y otro antes de la cima. Nadie pasa de largo: se para ahí, y en su siguiente turno lo intenta con sus dados
   (turno → rueda → (dobles) → control). Si lo supera sigue con lo que ha sacado; cada fallo pide un punto menos la vez siguiente, menos en la cima, que pide siempre lo mismo. f.ok: los ya superados; f.ay: los fallos.
   La muralla y el engranaje, en cuanto los abre una ficha, quedan abiertos para todas. Si falla el engranaje, retroceden todas.
   Cueva: la casilla «pozo» lleva a un camino aparte. f.cue es la casilla de la cueva y f.pos no cambia: se vuelve por donde se cayó. Dentro no llegan regalos ni duelos.
   Las que se eligen (juntos, doble, trueque, maquina): casilla → elige → (eligefin). En st.c: ops, lo que se puede elegir; el, lo elegido; def, lo que vale si nadie contesta.
   Trampas puestas, en st.tr; trueques de dado pendientes, en st.trq; st.nieve, la ronda en que todos tiran un solo dado normal. Nada de esto deja saltarse un control.
   Duelo: casilla → apuesta (quien mira) → duelo (se juega) → duelofin → premio (avanza o roba). Uno contra todos: casilla → contra (se juega) → contrafin.
   Pronóstico: en «orden» cada ficha dice quién sacará la tirada más alta de la ronda (st.pro; las tiradas, en st.td). Al acabar la ronda, si alguien acierta, paso «pronos» y se lleva un comodín.
   Comodines: uno por ficha, en f.co. Se usan en «turno», antes de tirar (usa), menos el escudo, que se gasta solo al ir hacia atrás. st.co: el dado especial de esta tirada. st.vuelta: tras la bola de nieve se vuelve al mismo turno.
   Racha: st.ra = {id, n} minijuegos seguidos. Quien corta una de RACHA o más se lleva un comodín (st.cor).
   Todo sorteo se guarda en st antes de enseñarse: al recargar la tele no se vuelve a sortear.
   Una casilla a la que se llega por el efecto de otra no hace nada, y «tira otra vez» sale una sola vez por turno: no hay cadenas sin fin. */
const IslaMotor=(()=>{
 const TAMANO={corta:40,normal:80,larga:120},POR=40/* casillas de cada isla: la última y la primera, muelles, van limpias */;
 /* el dado de más según el puesto, con sus caras: oro, plata, bronce y nada. El último nunca lleva premio: con dos, solo el oro;
    con tres, el oro y una plata hasta el 3; de cuatro en adelante, los tres */
 const NORMAL=6,EXTRA=['123456','1234','12',0],PLATA3='123',TRUCADO='456',METAL={'123456':'oro','1234':'plata','123':'plata','12':'bronce','456':'truc'};
 /* los comodines, lo que quita la bola de nieve y desde cuántos minijuegos seguidos hay racha que cortar */
 const COMODINES=['gemelo','trucado','bola','escudo'],BOLA=2,RACHA=2;
 const extra=(i,k)=>i>=k-1?0:k===3&&i===1?PLATA3:EXTRA[i]||0;
 const caras=d=>d===NORMAL?[1,2,3,4,5,6]:[...String(d)].map(Number),maximo=d=>Math.max(...caras(d)),minimo=d=>Math.min(...caras(d));
 /* lo que mueven las casillas y las sorpresas. La explicación del juego sale de aquí */
 const AVANZA=[2,3],ATRAS=[1,2],MUEVE={aguinaldo:3,ronda:2,brindis:3,resbalon:2};
 const PREMIO_RETO=4,PREMIO_DUELO=3,ROBO=2,APUESTA=1,ENGANO=4,CAZA=2;
 /* los controles: lo que hay que sumar, y cuánto hace rodar la bola */
 const PIDE={muralla:5,bola:4,cima:6},CUESTA=3;
 const controles=n=>{const k=Math.max(1,Math.round(n/POR));return Array.from({length:k},(_,v)=>({pos:v<k-1?POR*(v+1)-1:n-1,t:v===k-1?'cima':(k-v)%2?'muralla':'bola'}))};
 /* la cueva: qué hay en cada casilla; la salida va detrás de la última. A la tercera tirada se sale sí o sí */
 const CUEVA=['normal','normal','cvoro','cvgru','normal','cvsaco'],SALIDA=CUEVA.length,TOPE=3,EMPUJON=3,GRUNON=2;
 /* las casillas nuevas: lo que avanzan los dos del trineo, lo que quita la trampa, y las cajas de la fábrica */
 const JUNTOS=3,CEPO=2,MAQUINA={mas:5,menos:-2,otra:0},CANON=[3,6],MAREA=[2,1],TELE=[2,6],ALUD=2;
 /* las propias de cada isla, contando desde la montaña: solo salen en la suya, dos de cada */
 const PROPIAS=[['alud','teleferico'],['cinta','maquina'],['canon','marea']];
 const dentro=f=>!!f&&f.cue!==undefined;
 /* reparto de casillas, por cada diez. Lo demás son normales */
 const REPARTO=[['avanza',1.2],['retrocede',.4],['duelo',.6],['contra',.25],['otra',.8],['cambio',.5],['reto',.7],['sorpresa',1.5],['pozo',.35],['juntos',.4],['doble',.4],['nevada',.2],['trueque',.3],['cepo',.4]];
 const al=(rnd,n)=>Math.floor(rnd()*n),clon=x=>JSON.parse(JSON.stringify(x));

 /* el camino: de la 0 (la playa) a la n (la cima). Las tres primeras y la última antes de la cima son normales */
 function tablero(n,rnd,sin=[]){
  const MEZCLA=REPARTO.filter(x=>!sin.includes(x[0]));
  const cas=Array(n+1).fill('normal'),libres=[];for(let i=3;i<n-1;i++)if(i%POR&&i%POR!==POR-1)libres.push(i);cas[0]='salida';cas[n]='cima';
  const l=MEZCLA.flatMap(([t,x])=>Array(Math.max(1,Math.round(x*n/10))).fill(t));for(let i=l.length-1;i>0;i--){const j=al(rnd,i+1);[l[i],l[j]]=[l[j],l[i]]}
  /* repartidas a lo largo: a cada una le toca su tramo del camino, y nunca dos iguales seguidas */
  const paso=libres.length/l.length;l.forEach((t,k)=>{let i=Math.min(libres.length-1,Math.floor(k*paso+rnd()*paso));cas[libres[i]]=t});
  for(let i=4;i<n-1;i++)if(cas[i]!=='normal'&&cas[i]===cas[i-1])cas[i]='normal';
  /* las propias de cada isla: ocupan sitio de las que solo empujan */
  const ult=Math.round(n/POR)-1;for(let v=0;v<=ult;v++){const p=(PROPIAS[v]||[]).filter(t=>!sin.includes(t));if(!p.length)continue;const l=[...p,...p],h=libres.filter(i=>Math.floor(i/POR)===ult-v),paso=h.length/l.length;
   l.forEach((t,k)=>{const v=h.filter((i,j)=>Math.floor(j/paso)===k),m=v.filter(i=>['normal','avanza','retrocede'].includes(cas[i])),q=m.length?m:v;cas[q[al(rnd,q.length)]]=t})}
  /* al menos una de cada */
  MEZCLA.forEach(([t])=>{if(cas.includes(t))return;const h=libres.filter(i=>cas[i]==='normal'&&cas[i-1]!==t&&cas[i+1]!==t);if(h.length)cas[h[al(rnd,h.length)]]=t});
  return cas}
 function nueva(ids,dur,rnd,sin){const n=TAMANO[dur]||TAMANO.normal;return{n,cas:tablero(n,rnd,sin),ctrl:controles(n),f:ids.map(id=>({id,pos:0})),r:1,paso:'mapa',num:1,orden:[],i:0}}
 const de=(st,id)=>st.f.find(x=>x.id===id),pon=(st,p)=>{st.paso=p;st.num++;return st};
 const puesto=(st,id)=>{const p=de(st,id);return p?st.f.filter(x=>x.pos>p.pos).length+1:0};
 const actual=st=>(st.orden[st.i]||{}).id;
 /* el control que tiene delante esa ficha en esa casilla, si no lo ha superado; y lo que se le pide */
 const enControl=(st,f,pos=f.pos)=>(st.ctrl||[]).find(k=>k.pos===pos&&!(f.ok||[]).includes(pos));
 const pide=(st,f)=>{const k=enControl(st,f);return!k?0:k.t==='cima'?PIDE.cima:Math.max(2,PIDE[k.t]-((f.ay||{})[k.pos]||0))};
 /* quien llega más allá por un cambio o a mano no tiene que volver a pasar los de atrás */
 const deja=(st,f)=>{(st.ctrl||[]).forEach(k=>{if(k.pos<f.pos&&!(f.ok=f.ok||[]).includes(k.pos))f.ok.push(k.pos)})};

 /* res: {ficha: nota del minijuego}; más es mejor. Quien empata tira antes si va más abajo. Sin notas (minijuego saltado), solo el dado normal */
 function ordena(st,res,rnd){
  const hay=!!res&&Object.keys(res).length>0,x=id=>hay&&res[id]!==undefined?res[id]:-Infinity;
  const nev=st.nev=st.nieve===st.r?1:0;/* nieva: un dado normal para todos, y lo guardado espera */
  st.orden=st.f.map(f=>({f,z:rnd()})).sort((a,b)=>(x(b.f.id)>x(a.f.id)?1:x(b.f.id)<x(a.f.id)?-1:0)||a.f.pos-b.f.pos||a.z-b.z).map(({f},i)=>({id:f.id,lugar:i,dados:hay&&!nev&&extra(i,st.f.length)?[NORMAL,extra(i,st.f.length)]:[NORMAL]}));
  /* los trueques: cada uno con el dado de premio del otro, tire cuando tire */
  if(hay&&!nev){(st.trq||[]).forEach(({a,b})=>{const x=st.orden.find(o=>o.id===a),y=st.orden.find(o=>o.id===b);if(x&&y){[x.dados,y.dados]=[y.dados,x.dados];x.tr=b;y.tr=a}});delete st.trq}
  /* el dado de oro de la cueva se guarda hasta que hace falta */
  st.orden.forEach(o=>{const f=de(st,o.id);if(f.oro&&!nev&&o.dados[1]!==EXTRA[0]){o.dados=[NORMAL,EXTRA[0]];o.cue=1;delete f.oro}});
  st.i=0;st.otra=0;st.sin=hay?0:1;delete st.antes;
  /* el comodín que le tocaría a cada una esta ronda queda sorteado ya */
  st.baz=Object.fromEntries(st.f.map(f=>[f.id,COMODINES[al(rnd,COMODINES.length)]]));abre(st);racha(st,hay?st.orden[0].id:'');return pon(st,'orden')}
 const abre=st=>{st.pro={};st.td={};['pr','co','vuelta','sigo','esc'].forEach(k=>delete st[k])};
 /* g: quien gana el minijuego. Sin minijuego la racha ni sube ni se corta */
 function racha(st,g){
  const v=st.ra;st.rv=v||null;delete st.cor;if(!g)return;
  if(v&&v.id===g){st.ra={id:g,n:v.n+1};return}
  if(v&&v.n>=RACHA&&de(st,v.id)){const f=de(st,g);st.cor={de:v.id,a:g,n:v.n,co:''};if(!f.co)st.cor.co=f.co=COMODINES[(COMODINES.indexOf(st.baz[g])+1)%COMODINES.length]}
  st.ra={id:g,n:1}}
 /* cada ficha, una vez y mientras se enseña el orden */
 function pronostica(st,id,x){if(st.paso!=='orden'||st.f.length<2||!de(st,id)||!de(st,x)||(st.pro||{})[id])return false;(st.pro=st.pro||{})[id]=x;return true}
 /* fin de la ronda: quien acertó la tirada más alta se lleva su comodín, si no llevaba otro */
 function cierra(st){
  delete st.co;const td=st.td||{},v=Object.keys(td).filter(i=>de(st,i)),m=Math.max(0,...v.map(i=>td[i])),win=v.filter(i=>td[i]===m),si=Object.keys(st.pro||{}).filter(i=>de(st,i)&&win.includes(st.pro[i]));
  if(!si.length){st.r++;return pon(st,'mapa')}
  const da={};si.forEach(i=>{const f=de(st,i);if(!f.co)da[i]=f.co=st.baz[i]||COMODINES[0]});st.pr={win,m,si,da};return pon(st,'pronos')}
 /* los dados de esta tirada, con el comodín si se ha usado */
 function dadosDe(st){const d=st.otra?[NORMAL]:(st.orden[st.i]||{dados:[NORMAL]}).dados,k=st.co&&st.co.id===actual(st)?st.co.t:'';return k==='gemelo'?[...d,NORMAL]:k==='trucado'?[TRUCADO,...d.slice(1)]:d}
 const objetivos=st=>st.f.filter(f=>f.id!==actual(st)&&!dentro(f)&&f.pos>0).sort((a,b)=>b.pos-a.pos).map(f=>f.id);
 const puedeUsar=st=>{const f=de(st,actual(st));return st.paso==='turno'&&f&&f.co&&f.co!=='escudo'&&!st.co&&(f.co!=='bola'||objetivos(st).length)?f.co:''};
 /* x: a quién va la bola. Después sigue siendo el turno de la misma ficha, y de la misma persona (sigo) */
 function usa(st,x){
  const k=puedeUsar(st),id=actual(st);if(!k)return false;const l=objetivos(st);if(k==='bola'&&!l.includes(x))return false;delete de(st,id).co;st.sigo=1;
  if(k!=='bola'){st.co={id,t:k};pon(st,'turno');return true}
  st.vuelta=1;st.c=null;mueve(st,[{id:x,q:-BOLA}]);return true}
 /* quien administra dice quién ha ganado el minijuego: pasa a tirar en primer lugar y los dados se reparten otra vez por puesto */
 function primero(st,id){
  if(st.paso!=='orden'||!de(st,id))return st;const v=st.orden,n=st.f.length;
  st.orden=[...v.filter(o=>o.id===id),...v.filter(o=>o.id!==id)].map((o,i)=>({id:o.id,lugar:i,dados:!st.nev&&extra(i,n)?[NORMAL,extra(i,n)]:[NORMAL]}));
  const o1=i=>st.orden.find(o=>o.id===i),ya=[];v.forEach(o=>{const a=o1(o.id),b=o.tr&&o1(o.tr);if(b&&!ya.includes(o.id)){ya.push(o.id,o.tr);[a.dados,b.dados]=[b.dados,a.dados];a.tr=o.tr;b.tr=o.id}});
  v.forEach(o=>{if(!o.cue)return;const a=o1(o.id);if(a.dados[1]===EXTRA[0])de(st,o.id).oro=1;else{a.dados=[NORMAL,EXTRA[0]];a.cue=1}});
  /* la racha se cuenta otra vez, como si hubiera ganado siempre esta ficha */
  if(st.cor&&st.cor.co)delete (de(st,st.cor.a)||{}).co;if(st.rv)st.ra=st.rv;else delete st.ra;abre(st);racha(st,id);
  st.i=0;st.otra=0;st.sin=0;delete st.antes;return pon(st,'orden')}
 const echa=(d,rnd)=>{const c=caras(d);return c[al(rnd,c.length)]},total=st=>st.sale.reduce((a,b)=>a+b,0)+(st.dob||0);
 /* la copia para «repetir la tirada»: una sola, sin copias dentro. Y el historial de turnos: cómo estaba todo al empezar cada uno, los últimos seis */
 const copia=st=>{const {antes,hist,...lim}=st;st.antes=JSON.stringify(lim);apunta(st)};
 const DEHIST=['pro','td','baz','ra','co'];
 function apunta(st){const h=st.hist=st.hist||[];if(!st.orden[st.i]||h.some(x=>x.r===st.r&&x.i===st.i))return;h.push(clon({r:st.r,i:st.i,f:st.f,orden:st.orden,sin:st.sin||0,nev:st.nev||0,...(st.nieve?{nieve:st.nieve}:{}),...(st.tr?{tr:st.tr}:{}),...(st.trq?{trq:st.trq}:{}),...Object.fromEntries(DEHIST.filter(k=>st[k]).map(k=>[k,st[k]]))}));if(h.length>6)h.shift()}
 function tira(st,rnd){
  if(st.paso!=='turno')return st;copia(st);
  const d=dadosDe(st);delete st.co;delete st.sigo;st.dados=d;st.sale=d.map(c=>echa(c,rnd));
  /* con dobles, un dado normal más. Se sortea ya, aunque se enseñe después; en «tira otra vez» hay un solo dado y no puede repetirse */
  st.dob=st.sale.length>1&&st.sale[0]===st.sale[1]?echa(NORMAL,rnd):0;if(!st.otra)(st.td=st.td||{})[actual(st)]=total(st);st.anda=[{id:actual(st),q:total(st)}];st.ef=0;st.c=null;st.ctl=null;st.sube=st.echa=0;
  const f=de(st,actual(st)),k=enControl(st,f);
  if(dentro(f)){const a=st.anda[0];a.cue=1;f.ct=(f.ct||0)+1;if(f.ct>=TOPE&&f.cue+a.q<SALIDA){a.q=SALIDA-f.cue;st.echa=1}return pon(st,'rueda')}
  if(k){const p=pide(st,f);st.anda=[];st.ctl={t:k.t,pos:k.pos,pide:p,tot:total(st),ok:total(st)>=p?1:0}}
  return pon(st,'rueda')}
 /* después de ver si lo supera: el barco se cruza con lo que ha salido; a la cima se sube de un paso */
 function trasControl(st){
  const k=st.ctl,id=actual(st),f=de(st,id);st.ctl=null;if(!k||!f)return finTurno(st);
  if(k.ok){(k.t==='cima'?[f]:st.f).forEach(x=>{if(!(x.ok=x.ok||[]).includes(k.pos))x.ok.push(k.pos)});st.anda=[{id,q:k.t==='cima'?1:k.tot}];return pon(st,'anda')}
  (f.ay=f.ay||{})[k.pos]=(f.ay[k.pos]||0)+1;if(k.t!=='bola')return finTurno(st);
  /* la cinta se lleva hacia atrás a todas, a la vez */
  const l=[id,...pilla(st)];return mueve(st,Array.from({length:CUESTA*l.length},(_,i)=>({id:l[i%l.length],q:-1})))}
 const pilla=st=>{const f=de(st,actual(st));return f?st.f.filter(x=>x.id!==f.id&&!dentro(x)&&x.pos>0).map(x=>x.id):[]};
 /* un pasito. Los regalos (duelo, sorpresa) no meten a nadie en la cima: para ganar hay que tirar */
 function pasito(st){
  const a=st.anda[0];if(!a)return st;const f=de(st,a.id);if(f&&!!a.cue!==dentro(f))a.q=0;
  /* en la cueva; al salir, lo que sobra se anda ya por el tablero */
  if(f&&a.cue&&a.q){const s=Math.sign(a.q);if(f.cue+s<0)a.q=0;else{f.cue+=s;a.q-=s;if(f.cue>=SALIDA){a.cue=0;a.q+=f.saco?EMPUJON:0;['cue','ct','saco'].forEach(k=>delete f[k]);st.sube=1}}
   if(!a.q)st.anda.shift();return pon(st,st.anda.length?'anda':st.ef?'posa':'cae')}
  const s=Math.sign(a.q),tope=a.regalo?st.n-1:st.n;
  if(!f||!a.q||f.pos+s<0||f.pos+s>tope||s>0&&enControl(st,f))a.q=0;else{f.pos+=s;a.q-=s;if(s>0&&enControl(st,f))a.q=0}
  if(f&&f.pos>=st.n){st.anda=[];st.gana=f.id;return pon(st,'cima')}
  if(!a.q)st.anda.shift();if(st.anda.length)return pon(st,'anda');
  return pon(st,st.ef?'posa':'cae')}/* posa: un respiro para ver dónde ha quedado, antes del turno siguiente */
 function finTurno(st){
  if(st.vuelta){delete st.vuelta;st.c=st.ctl=null;st.ef=0;return pon(st,'turno')}
  if(st.c&&st.c.otra){st.otra=1;st.c=null;return pon(st,'turno')}
  st.otra=0;st.c=st.ctl=null;delete st.co;delete st.sigo;st.i++;while(st.i<st.orden.length&&!de(st,st.orden[st.i].id))st.i++;
  return st.i>=st.orden.length?cierra(st):pon(st,'turno')}
 /* el escudo: libra de ir hacia atrás una vez, entera. En «doble o nada» no vale: se lo ha buscado */
 const mueve=(st,l)=>{
  if(!(st.c&&st.c.t==='doble')){const e=[...new Set(l.filter(a=>a.q<0&&!a.cue).map(a=>a.id))].filter(i=>{const f=de(st,i);return f&&f.co==='escudo'&&!dentro(f)&&f.pos>0});if(e.length){e.forEach(i=>delete de(st,i).co);l=l.filter(a=>!(a.q<0&&e.includes(a.id)));st.esc=e}}
  st.anda=l.filter(a=>a.q&&de(st,a.id)&&!!a.cue===dentro(de(st,a.id)));st.ef=1;return st.anda.length?pon(st,'anda'):finTurno(st)};

 /* sorpresas: vale(st,f) dice cuándo pueden salir y hace(st,f) qué movimientos traen. Cuanto más abajo, mejores */
 const ultima=(st,f)=>st.f.every(x=>x.pos>=f.pos)&&st.f.some(x=>x.pos>f.pos),primera=(st,f)=>st.f.every(x=>x.pos<=f.pos);
 const SORPRESAS={
  trineo:{peso:(st,f)=>ultima(st,f)?3:0,hace:(st,f)=>{const s=st.f.filter(x=>x.pos>f.pos).sort((a,b)=>a.pos-b.pos)[0];return[{id:f.id,q:Math.max(3,Math.min(8,s.pos-f.pos)),regalo:1}]}},
  aguinaldo:{peso:()=>2,hace:(st,f)=>[{id:f.id,q:MUEVE.aguinaldo,regalo:1}]},
  ronda:{peso:()=>1,hace:st=>st.f.map(x=>({id:x.id,q:MUEVE.ronda,regalo:1}))},
  brindis:{peso:(st,f)=>primera(st,f)?3:1,hace:st=>{const m=Math.max(...st.f.map(x=>x.pos));return st.f.filter(x=>x.pos<m).map(x=>({id:x.id,q:MUEVE.brindis,regalo:1}))}},
  resbalon:{peso:(st,f)=>primera(st,f)?2:0,hace:(st,f)=>[{id:f.id,q:-MUEVE.resbalon}]},
  siesta:{peso:(st,f)=>primera(st,f)?1:.5,hace:()=>[]}};
 function saca(st,f,rnd){const l=Object.keys(SORPRESAS).map(k=>[k,SORPRESAS[k].peso(st,f)]).filter(x=>x[1]);let z=rnd()*l.reduce((a,x)=>a+x[1],0);for(const[k,p]of l)if((z-=p)<0)return k;return l[0][0]}
 /* al caer se decide ya todo lo que va a pasar, y se enseña antes de hacerlo */
 function cae(st,rnd){
  const id=actual(st),f=de(st,id);if(!f)return finTurno(st);let t=dentro(f)?CUEVA[f.cue]:st.cas[f.pos];if(t==='pozo'&&st.sube)return finTurno(st);/* acaba de salir por ahí */
  const otras=st.f.filter(x=>x.id!==id),k=enControl(st,f),tr=!dentro(f)&&!k&&(st.tr||[]).find(x=>x.pos===f.pos);if(k)t='control';
  if(tr){st.tr=st.tr.filter(x=>x!==tr);st.c={t:'pillado',q:-CEPO,de:tr.de};return pon(st,'casilla')}const c={t};if(k)c.k=k.t;if(t==='cvgru')c.q=-GRUNON;
  if(t==='normal'||t==='salida'||t==='otra'&&st.otra)return finTurno(st);
  if(t==='avanza')c.q=AVANZA[0]+al(rnd,AVANZA[1]-AVANZA[0]+1);if(t==='retrocede')c.q=-ATRAS[0]-al(rnd,ATRAS[1]-ATRAS[0]+1);if(t==='otra')c.otra=1;
  /* el cambio: con cualquiera, vaya delante o detrás. Se sortea aquí; el dado de la «rifa» solo lo enseña */
  if(t==='cambio'){if(!otras.length)return finTurno(st);c.con=otras[al(rnd,otras.length)].id}
  if(t==='duelo'){const otras=st.f.filter(x=>x.id!==id&&!dentro(x));if(!otras.length)return finTurno(st);/* contra quien va por delante, si hay alguien; si no, contra quien más cerca le sigue */
   const d=otras.filter(x=>x.pos>=f.pos).sort((a,b)=>b.pos-a.pos)[0]||otras.sort((a,b)=>b.pos-a.pos)[0];c.con=d.id}
  if(t==='sorpresa')c.k=saca(st,f,rnd);
  if(t==='juntos'){const l=otras.filter(x=>!dentro(x)).sort((a,b)=>a.pos-b.pos);c.ops=l.map(x=>x.id);c.def=c.ops[0];c.q=JUNTOS}
  if(t==='doble'){const h=(st.hist||[]).find(h=>h.r===st.r&&h.i===st.i),g=h&&h.f.find(x=>x.id===id);c.ops=['planta','tira'];c.def='planta';c.q=total(st);c.ini=Math.min(f.pos,g?g.pos:Math.max(0,f.pos-c.q));c.d=echa(NORMAL,rnd)}
  if(t==='trueque'){if(!otras.length||st.nieve===st.r+1)c.q=1;else{c.ops=otras.map(x=>x.id);c.def=(st.orden.find(o=>c.ops.includes(o.id))||{id:c.ops[0]}).id}}
  if(t==='cepo'){let l=[];for(let i=f.pos+2;i<st.n-1;i++)if(st.cas[i]==='normal'&&i%POR&&!(st.ctrl||[]).some(x=>x.pos===i)&&!(st.tr||[]).some(x=>x.pos===i))l.push(i);l=l.slice(0,6);if(l.length)c.pon=l[al(rnd,l.length)];else c.q=1}
  if(t==='canon')c.q=CANON[0]+al(rnd,CANON[1]-CANON[0]+1);
  /* el teleférico sube hasta quien va justo delante; si no hay nadie, un tramo corto */
  if(t==='teleferico'){const d=otras.filter(x=>!dentro(x)&&x.pos>f.pos).sort((a,b)=>a.pos-b.pos)[0];c.q=d?Math.max(TELE[0],Math.min(TELE[1],d.pos-f.pos)):TELE[0];if(d)c.con=d.id}
  /* a quién moja o a quién pilla queda dicho al caer: c.l, los que pierden */
  if(t==='marea'){const v=st.f.filter(x=>!dentro(x)),m=Math.max(...v.map(x=>x.pos)),p=v.filter(x=>x.pos===m);c.l=p.length<v.length?p.map(x=>x.id):[]}
  if(t==='alud'){const l=otras.filter(x=>!dentro(x)&&x.pos>f.pos).map(x=>x.id);c.l=l.length?l:[id]}
  if(t==='maquina'){const l=['mas','menos',st.otra?'mas':'otra'];for(let i=2;i;i--){const j=al(rnd,i+1);[l[i],l[j]]=[l[j],l[i]]}c.cajas=l;c.ops=['0','1','2'];c.def='1'}
  st.c=c;return pon(st,'casilla')}
 function permuta(st){const f=de(st,actual(st)),o=de(st,st.c.con);if(!f||!o)return finTurno(st);['pos','cue','ct','saco'].forEach(k=>{const v=f[k];f[k]=o[k];o[k]=v;[f,o].forEach(x=>{if(x[k]===undefined)delete x[k]})});deja(st,f);deja(st,o);return pon(st,'cambio')}
 /* después de leer la casilla */
 function efecto(st){
  const c=st.c,id=actual(st),f=de(st,id);if(!c||!f)return finTurno(st);
  if(c.t==='avanza')return mueve(st,[{id,q:c.q,regalo:1}]);
  if(c.t==='retrocede')return mueve(st,[{id,q:c.q}]);
  if(c.t==='cambio')return!de(st,c.con)?finTurno(st):st.f.length>2?pon(st,'rifa'):permuta(st);
  if(c.t==='pozo'){f.cue=f.ct=0;return pon(st,'pozo')}
  if(c.t==='cvoro'){f.oro=1;return finTurno(st)}
  if(c.t==='cvsaco'){f.saco=1;return finTurno(st)}
  if(c.t==='cvgru')return mueve(st,[{id,q:c.q,cue:1}]);
  if(c.t==='pillado')return mueve(st,[{id,q:c.q}]);
  /* la cinta lleva a la siguiente que haga algo, y esa sí cuenta: siempre va hacia delante, así que se acaba. Un control la para */
  if(c.t==='cinta'){let j=f.pos+1;while(j<st.n-1&&st.cas[j]==='normal'&&!enControl(st,f,j))j++;mueve(st,[{id,q:j-f.pos,regalo:1}]);if(st.paso==='anda')st.ef=0;return st}
  if(c.t==='canon'||c.t==='teleferico')return mueve(st,[{id,q:c.q,regalo:1}]);
  if(c.t==='marea')return mueve(st,aLaVez(st.f.filter(x=>!dentro(x)).map(x=>[x.id,c.l.includes(x.id)?-MAREA[1]:MAREA[0]])));
  if(c.t==='alud')return mueve(st,aLaVez(c.l.map(i=>[i,-ALUD])));
  if(c.t==='nevada'){st.nieve=st.r+1;return finTurno(st)}
  if(c.t==='cepo'&&c.pon){(st.tr=st.tr||[]).push({pos:c.pon,de:id});return finTurno(st)}
  if(c.ops){c.ops=c.ops.filter(x=>!esFicha(c)||de(st,x));if(c.ops.length>1)return pon(st,'elige');if(c.ops.length)return elegido(st,c.ops[0])}
  if(['juntos','trueque','cepo'].includes(c.t))return mueve(st,[{id,q:c.q,regalo:1}]);
  if(c.t==='duelo')return!de(st,c.con)?finTurno(st):pon(st,st.f.length>2?'apuesta':'duelo');
  if(c.t==='contra')return pon(st,'contra');
  if(c.t==='reto')return pon(st,'reto');
  if(c.t==='sorpresa')return mueve(st,SORPRESAS[c.k].hace(st,f));
  return finTurno(st)}
 /* varias fichas a la vez, casilla a casilla */
 const aLaVez=l=>{const s=[];for(let k=0;k<Math.max(0,...l.map(x=>Math.abs(x[1])));k++)l.forEach(([id,q])=>{if(k<Math.abs(q))s.push({id,q:Math.sign(q),...(q>0?{regalo:1}:{})})});return s};
 const esFicha=c=>c.t==='juntos'||c.t==='trueque';
 /* ya se sabe qué se elige. x que no valga, o nada: lo de por defecto */
 function elegido(st,x){
  const c=st.c,id=actual(st);if(!c||!c.ops||!c.ops.length)return finTurno(st);if(!c.ops.includes(x)){x=c.ops.includes(c.def)?c.def:c.ops[0];c.solo=1}c.el=x;
  /* los dos a la vez, casilla a casilla */
  if(c.t==='juntos'){c.con=x;return mueve(st,Array.from({length:2*JUNTOS},(_,i)=>({id:i%2?x:id,q:1,regalo:1})))}
  if(c.t==='trueque')(st.trq=st.trq||[]).push({a:id,b:x});
  if(c.t==='doble'&&x==='planta')return finTurno(st);
  return pon(st,'eligefin')}
 function trasElegir(st){
  const c=st.c,id=actual(st),f=de(st,id);if(!c||!f)return finTurno(st);
  if(c.t==='doble')return mueve(st,[c.d%2?{id,q:c.ini-f.pos}:{id,q:c.q,regalo:1}]);
  if(c.t==='maquina'){const k=c.cajas[+c.el];if(k==='otra'){c.otra=1;return finTurno(st)}return mueve(st,[{id,q:MAQUINA[k],...(k==='mas'?{regalo:1}:{})}])}
  return finTurno(st)}
 /* reto: sí o no. elige: una de st.c.ops. apuesta: {ficha: a quién}. duelo: ficha que gana, o '' si nadie. premio: 'roba' o 'avanza'.
    contra: {ella:1} si engaña quien ha caído; {caza:[fichas]} si la pillan */
 function resuelve(st,x){
  if(st.paso==='reto'){st.c.ok=x?1:0;return pon(st,'retofin')}
  if(st.paso==='duelo'){st.c.gana=de(st,x)?x:'';return pon(st,'duelofin')}
  if(st.paso==='elige')return elegido(st,x);
  if(st.paso==='apuesta'){st.c.ap=x||{};return pon(st,'duelo')}
  if(st.paso==='premio')return cobra(st,x==='roba');
  if(st.paso==='contra'){st.c.ella=x&&x.ella?1:0;st.c.caza=(x&&x.caza||[]).filter(i=>de(st,i)&&!dentro(de(st,i))&&i!==actual(st));return pon(st,'contrafin')}return st}
 const rival=st=>st.c.gana===actual(st)?st.c.con:actual(st);
 /* a quien va en la salida o casi no se le roba */
 const puedeRobar=st=>{const f=de(st,rival(st));return !!f&&f.pos>=ROBO};
 const cobra=(st,roba)=>mueve(st,[...(roba?[{id:rival(st),q:-ROBO},{id:st.c.gana,q:ROBO,regalo:1}]:[{id:st.c.gana,q:PREMIO_DUELO,regalo:1}]),...Object.keys(st.c.ap||{}).filter(i=>st.c.ap[i]===st.c.gana).map(id=>({id,q:APUESTA,regalo:1}))]);
 function sigue(st,rnd){
  const p=st.paso;
  if(p==='orden')return pon(st,'turno');
  if(p==='pronos'){st.r++;delete st.pr;return pon(st,'mapa')}
  if(p==='turno')return tira(st,rnd);
  if(p==='rueda'&&st.dob)return pon(st,'dobles');
  if(p==='rueda'||p==='dobles')return pon(st,st.ctl?'control':'anda');
  if(p==='control')return trasControl(st);
  if(p==='anda')return pasito(st);
  if(p==='posa')return finTurno(st);
  if(p==='cae')return cae(st,rnd);
  if(p==='casilla')return efecto(st);
  if(p==='elige')return elegido(st);
  if(p==='eligefin')return trasElegir(st);
  if(p==='rifa')return permuta(st);
  if(p==='cambio'||p==='pozo')return finTurno(st);
  if(p==='retofin')return st.c.ok?mueve(st,[{id:actual(st),q:PREMIO_RETO,regalo:1}]):finTurno(st);
  if(p==='duelofin')return!st.c.gana?finTurno(st):puedeRobar(st)?pon(st,'premio'):cobra(st,false);
  if(p==='premio')return cobra(st,false);
  if(p==='contrafin')return mueve(st,st.c.ella?[{id:actual(st),q:ENGANO,regalo:1}]:st.c.caza.map(id=>({id,q:CAZA,regalo:1})));
  return st}

 /* ---- quien administra ---- */
 const puedeRepetir=st=>!!st.antes&&st.paso!=='cima'&&st.paso!=='juego';
 function repite(st){if(!puedeRepetir(st))return st;const num=st.num,hist=st.hist,v=JSON.parse(st.antes),f=v.f.filter(x=>de(st,x.id));st.f.forEach(x=>{if(!f.some(y=>y.id===x.id))f.push({...x})});Object.keys(st).forEach(k=>delete st[k]);Object.assign(st,v,{f,num,hist});return pon(st,'turno')}
 /* volver al turno del equipo anterior: las fichas, como estaban antes de su tirada, y vuelve a tirar. Se puede repetir hacia atrás, también a la ronda de antes */
 const previos=st=>(st.hist||[]).filter(h=>(h.r!==st.r||h.i!==st.i)&&h.orden[h.i]&&de(st,h.orden[h.i].id));
 const puedeAntes=st=>!['cima','juego'].includes(st.paso)&&previos(st).length>0;
 function turnoAntes(st){
  if(!puedeAntes(st))return false;const h=previos(st).at(-1),v=clon(h);st.hist=st.hist.slice(0,st.hist.indexOf(h));
  st.f=[...v.f.filter(x=>de(st,x.id)),...st.f.filter(x=>!v.f.some(y=>y.id===x.id))];['pr','vuelta','sigo','esc','cor'].forEach(k=>delete st[k]);['nieve','tr','trq',...DEHIST].forEach(k=>{if(v[k])st[k]=v[k];else delete st[k]});st.nev=v.nev||0;Object.assign(st,{r:v.r,i:v.i,orden:v.orden,sin:v.sin,otra:0,c:null,ctl:null,anda:[],ef:0,echa:0,sube:0});delete st.antes;delete st.gana;return pon(st,'turno')}
 /* la casilla no cuenta: se queda donde ha caído y sigue el turno siguiente */
 const puedeAnular=st=>!!st.c&&st.c.t!=='control'&&['casilla','elige','eligefin'].includes(st.paso);
 function anula(st){if(!puedeAnular(st))return false;if(st.paso==='eligefin'&&st.c.t==='trueque'&&st.trq)st.trq.pop();st.c=null;return finTurno(st)}
 /* dar por superado (ok) o fallado un reto: la pregunta del atajo, o el control de quien tira, haya tirado ya o no. Después sigue solo, como si hubiera salido así */
 const suCtl=st=>{const f=de(st,actual(st));return f&&!dentro(f)&&['turno','rueda','dobles','control'].includes(st.paso)?st.ctl||enControl(st,f)||null:null};
 const puedeDecidir=st=>!!st.c&&['reto','retofin'].includes(st.paso)||!!suCtl(st);
 function decide(st,ok){
  if(!puedeDecidir(st))return st;if(st.paso==='reto'||st.paso==='retofin'){st.c.ok=ok?1:0;st.c.mano=1;return pon(st,'retofin')}
  if(!st.ctl){const f=de(st,actual(st)),k=enControl(st,f),p=pide(st,f);copia(st);st.dados=[];st.sale=[];st.dob=0;st.anda=[];st.ef=0;st.c=null;st.sube=st.echa=0;st.ctl={t:k.t,pos:k.pos,pide:p,tot:0}}
  st.ctl.ok=ok?1:0;st.ctl.mano=1;if(ok)st.ctl.tot=Math.max(st.ctl.tot,st.ctl.pide);return pon(st,'control')}
 /* mover a mano; si estaba andando, se queda donde la dejen y sigue el turno siguiente */
 function mover(st,id,d){const f=de(st,id);if(!f||st.paso==='cima')return st;f.pos=Math.max(0,Math.min(st.n-1,f.pos+d));['cue','ct','saco'].forEach(k=>delete f[k]);deja(st,f);if(['anda','cae','posa'].includes(st.paso))return finTurno(st);st.num++;return st}
 /* llega o se va alguien con la partida empezada */
 function mete(st,id){if(de(st,id)||st.f.length>3)return false;const ab=(st.ctrl||[]).filter(k=>k.t!=='cima'&&st.f.some(x=>(x.ok||[]).includes(k.pos))).map(k=>k.pos);st.f.push({id,pos:Math.min(...st.f.map(x=>x.pos),st.n-1),...(ab.length?{ok:ab}:{})});return true}
 function saca1(st,id){
  if(!de(st,id))return st;const suyo=actual(st)===id||st.c&&st.c.con===id,en=!['mapa','juego','orden','pronos','cima'].includes(st.paso);
  ['pro','td','baz'].forEach(k=>{if(st[k])delete st[k][id]});if(st.ra&&st.ra.id===id)delete st.ra;if(st.rv&&st.rv.id===id)st.rv=null;if(st.cor&&(st.cor.a===id||st.cor.de===id))delete st.cor;if(st.pr)st.pr.si=st.pr.si.filter(i=>i!==id);if(en&&suyo){delete st.vuelta;delete st.sigo;delete st.co}
  st.f=st.f.filter(x=>x.id!==id);if(st.trq)st.trq=st.trq.filter(x=>x.a!==id&&x.b!==id);if(st.c&&st.c.ops&&esFicha(st.c))st.c.ops=st.c.ops.filter(x=>x!==id);if(st.anda)st.anda=st.anda.filter(a=>a.id!==id);delete st.antes;
  /* también del historial: sus turnos, y su hueco en el orden de los demás */
  st.hist=(st.hist||[]).filter(h=>h.orden[h.i].id!==id);st.hist.forEach(h=>{h.f=h.f.filter(x=>x.id!==id);if(h.r===st.r&&!(en&&actual(st)===id)){const k=h.orden.findIndex(o=>o.id===id);if(k>=0){h.orden.splice(k,1);if(k<h.i)h.i--}}});
  const k=st.orden.findIndex(o=>o.id===id);if(k>=0&&!(en&&actual(st)===id)){st.orden.splice(k,1);if(k<st.i)st.i--}
  if(en&&suyo){st.c=null;return finTurno(st)}/* se ha ido el último a quien podía elegir */if(st.paso==='elige'&&!st.c.ops.length)return finTurno(st);/* sin c: «tira otra vez» le devolvería el turno a quien se ha ido */if(en&&st.paso==='anda'&&!st.anda.length)return finTurno(st);st.num++;return st}
 return{CANON,MAREA,TELE,ALUD,PROPIAS,COMODINES,BOLA,RACHA,TRUCADO,pronostica,cierra,dadosDe,objetivos,puedeUsar,usa,JUNTOS,CEPO,MAQUINA,esFicha,puedeAnular,anula,TAMANO,controles,CUEVA,SALIDA,TOPE,EMPUJON,GRUNON,dentro,PIDE,CUESTA,enControl,pide,pilla,NORMAL,EXTRA,METAL,extra,caras,maximo,minimo,total,AVANZA,ATRAS,MUEVE,PREMIO_RETO,PREMIO_DUELO,ROBO,APUESTA,ENGANO,CAZA,MEZCLA:REPARTO,puedeRobar,rival,SORPRESAS,nueva,tablero,ordena,tira,sigue,resuelve,de,actual,puesto,puedeRepetir,repite,apunta,puedeAntes,turnoAntes,puedeDecidir,decide,primero,mover,mete,saca:saca1,clon};
})();
if(typeof module!=='undefined')module.exports=IslaMotor;
