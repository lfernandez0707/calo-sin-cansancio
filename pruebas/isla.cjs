/* La isla del turrón, sin pantalla: node pruebas/isla.cjs [partidas por caso] [reglas|corta|normal|larga]   con lo segundo, solo esa parte: se pueden lanzar a la vez
   Primero, las reglas; después, miles de partidas con el mismo motor que usa la tele, para medir duración y equilibrio. */
const I=require(process.env.MOTOR||'../isla-motor.js'),N=+process.argv[2]||4000;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const semilla=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* segundos de cada paso en la tele, los mismos de isla.js; el minijuego, con sus reglas y su solución */
const SEG={mapa:6,orden:7,turno:5,rueda:3.5,dobles:3.4,control:4.9,anda:.38,posa:1.1,cae:.9,casilla:3.6,reto:24,retofin:8,apuesta:10,duelo:0,duelofin:4.5,premio:7,contra:0,contrafin:4.5,rifa:5.2,elige:7,eligefin:3.6,cambio:3,pozo:4.4},JUEGO=[65,120],DUELO=[60,190],CONTRA=[150,230];/* con el cartel, el sorteo, el jurado y la solución */
function juega(ids,dur,rnd,fuerza={},revisa){
 const st=I.nueva(ids,dur,rnd,FAB?[]:["cinta","maquina"]);let t=0,g=0,medio=null;const casillas={};
 while(st.paso!=='cima'){
  if(++g>20000)throw Error('no acaba: '+st.paso);t+=SEG[st.paso]||0;
  if(revisa)revisa(st);
  if(!medio&&Math.max(...st.f.map(f=>f.pos))>=st.n/2)medio=st.f.map(f=>({...f}));
  if(st.paso==='casilla')casillas[st.c.t]=(casillas[st.c.t]||0)+1;
  if(st.paso==='mapa'){t+=JUEGO[0]+rnd()*(JUEGO[1]-JUEGO[0]);I.ordena(st,Object.fromEntries(ids.map(i=>[i,rnd()+(fuerza[i]||0)])),rnd)}
  else if(st.paso==='reto')I.resuelve(st,rnd()<.5+(fuerza[I.actual(st)]||0)/4);
  else if(st.paso==='elige')I.resuelve(st,st.c.ops[Math.floor(rnd()*st.c.ops.length)]);
  else if(st.paso==='apuesta')I.resuelve(st,Object.fromEntries(ids.filter(i=>i!==I.actual(st)&&i!==st.c.con).map(i=>[i,rnd()<.5?st.c.con:I.actual(st)])));
  else if(st.paso==='premio')I.resuelve(st,rnd()<.5?'roba':'avanza');
  else if(st.paso==='contra'){t+=CONTRA[0]+rnd()*(CONTRA[1]-CONTRA[0]);I.resuelve(st,rnd()<.45?{ella:1}:{caza:ids.filter(()=>rnd()<.6)})}
  else if(st.paso==='duelo'){t+=DUELO[0]+rnd()*(DUELO[1]-DUELO[0]);const a=I.actual(st),b=st.c.con;I.resuelve(st,rnd()+(fuerza[a]||0)>rnd()+(fuerza[b]||0)?a:b)}
  else I.sigue(st,rnd)}
 return{st,min:t/60,medio,casillas}}

let FAB=true;/* la cinta y la máquina: en las reglas, sí; al medir, solo con FAB=1 */
const SOLO=process.argv[3]||'';
/* ---- reglas ---- */
if(!SOLO||SOLO==='reglas'){
{const r=semilla(1);let e='',vistas={};
 try{for(let i=0;i<3000;i++){const ids=['a','b','c','d'].slice(0,2+i%3);const x=juega(ids,['corta','normal','larga'][i%3],r,{},st=>{
   if(st.f.some(f=>!Number.isInteger(f.pos)||f.pos<0||f.pos>st.n))throw Error('fuera del camino');if(JSON.stringify(st).length>9000)throw Error('estado enorme')});
  Object.assign(vistas,x.casillas);if(x.st.f.filter(f=>f.pos===x.st.n).length!==1||I.de(x.st,x.st.gana).pos!==x.st.n)throw Error('cima sin ganador')}}catch(x){e=x.message}
 nota(!e,'3.000 partidas acaban, con una sola ficha en la cima '+e);nota(Object.keys(vistas).length===I.MEZCLA.length+7,'se pisan todas las clases de casilla, los controles y las de la cueva: '+Object.keys(vistas).join(', '))}
{const r=semilla(2);let ok=true;for(let i=0;i<2000;i++)for(const n of Object.values(I.TAMANO)){const c=I.tablero(n,r);if(c.length!==n+1||I.MEZCLA.some(([t])=>!c.includes(t))||c.slice(1,3).some(x=>x!=='normal')||c[n-1]!=='normal'||I.controles(n).some(k=>c[k.pos]!=='normal')||c.some((t,k)=>k&&t!=='normal'&&t===c[k-1]))ok=false}
 nota(ok,'6.000 tableros: todas las clases, sin dos iguales seguidas, y la salida y la llegada limpias')}
{const r=semilla(3),st=I.nueva(['a','b','c','d'],'corta',r);st.f[0].pos=9;st.f[1].pos=4;I.ordena(st,{a:3,b:3,c:5},r);
 nota(st.orden.map(o=>o.id).join('')==='cbad'&&JSON.stringify(st.orden.map(o=>o.dados))==='[[6,"123456"],[6,"1234"],[6,"12"],[6]]','el puesto da el orden y los dados; el empate, a quien va más abajo');
 I.ordena(st,null,r);nota(st.orden.every(o=>o.dados.length===1)&&st.orden[3].id==='a','minijuego saltado: todos con el dado normal, y abre quien va último');
 I.sigue(st,r);const pos=JSON.stringify(st.f),n=st.num;I.sigue(st,r);while(['rueda','anda','posa'].includes(st.paso))I.sigue(st,r);I.repite(st);nota(JSON.stringify(st.f)===pos&&st.paso==='turno'&&st.num>n&&st.i===0,'repetir la tirada devuelve las fichas a su sitio');
 I.sigue(st,r);I.sigue(st,r);I.sigue(st,r);const otro=JSON.parse(JSON.stringify(st));nota(JSON.stringify(otro.anda)===JSON.stringify(st.anda)&&st.sale,'lo sorteado viaja en el estado: recargar no cambia la tirada');
 const q=st.f[1].pos;I.mover(st,'b',3);nota(st.f[1].pos===q+3&&(I.mover(st,'b',999),st.f[1].pos===st.n-1),'mover a mano, sin pasarse de la cima')}
{const r=semilla(4);let e='';try{for(let i=0;i<4000;i++){const st=I.nueva(['a','b','c','d'],'corta',r),k=Math.floor(r()*60);let g=0;const da=()=>{if(st.paso==='turno'&&!I.de(st,I.actual(st)))throw Error('turno de quien se ha ido');if(st.paso==='mapa')I.ordena(st,{a:r(),b:r(),c:r(),d:r()},r);else if(st.paso==='reto')I.resuelve(st,r()<.5);else if(st.paso==='duelo')I.resuelve(st,st.c.con);else if(st.paso==='contra')I.resuelve(st,{caza:['a','b','z']});else if(st.paso==='apuesta')I.resuelve(st,{a:st.c.con,b:st.c.con});else I.sigue(st,r)};
  while(g++<k&&st.paso!=='cima')da();if(st.paso==='cima')continue;const v='abcd'[i%4];I.saca(st,v);if(r()<.5)I.mete(st,'z');if(r()<.3)I.repite(st);if(st.f.some(f=>f.id===v))throw Error('sigue quien se ha ido');g=0;while(st.paso!=='cima'){if(g++>9000)throw Error('atascada en '+st.paso);da()}}}catch(x){e=x.message}
 nota(!e,'4.000 partidas en las que se va una ficha en cualquier momento: ninguna se atasca '+e)}

{const r=semilla(5),haz=(ap,x)=>{const st=I.nueva(['a','b','c','d'],'corta',r);st.f.forEach((f,i)=>f.pos=[10,14,12,6][i]);st.orden=st.f.map(f=>({id:f.id,dados:[6]}));st.c={t:'duelo',con:'b'};st.paso='apuesta';I.resuelve(st,ap);I.resuelve(st,'a');I.sigue(st,r);I.resuelve(st,x);while(['anda','posa'].includes(st.paso))I.sigue(st,r);return st.f.map(f=>f.pos).join()+st.paso};
 nota(haz({c:'a',d:'b'},'avanza')==='13,14,13,6turno'&&haz({c:'b',d:'a'},'roba')==='12,12,12,7turno','duelo: el premio avanza 3 o roba 2, y quien acierta la apuesta avanza 1');
 const st=I.nueva(['a','b','c'],'corta',r);st.f.forEach(f=>f.pos=5);st.orden=st.f.map(f=>({id:f.id,dados:[6]}));const c=x=>{st.i=0;st.f.forEach(f=>f.pos=5);st.c={t:'contra'};st.paso='contra';I.resuelve(st,x);I.sigue(st,r);while(['anda','posa'].includes(st.paso))I.sigue(st,r);return st.f.map(f=>f.pos).join()};
 nota(c({ella:1})==='9,5,5'&&c({caza:['a','c']})==='5,5,7'&&c(null)==='5,5,5','uno contra todos: engaña y avanza 4, o avanzan 2 quienes le pillan');
 nota(!I.tablero(40,r,['contra']).includes('contra'),'sin juego de uno contra todos, no sale su casilla')}
nota([2,3,4,8].map(k=>[0,1,2,3].slice(0,k).map(i=>I.extra(i,k)||'-').join()).join('|')==='123456,-|123456,123,-|123456,1234,12,-|123456,1234,12,-','los dados de premio van según los equipos, y el último nunca lleva');
{const r=semilla(6),v={},d={si:0,no:0};let ok=true;for(let i=0;i<20000;i++){const st=I.nueva(['a','b','c','d'],'larga',r);I.ordena(st,{a:4,b:3,c:2,d:1},r);st.i=i%4;st.paso='turno';if(i%5===0)st.otra=1;I.sigue(st,r);const e=st.sale[1];if(e)(v[st.i]=v[st.i]||new Set()).add(e);
  const doble=st.sale.length>1&&st.sale[0]===e;if(doble!==st.dob>0||st.anda[0].q!==st.sale.reduce((a,b)=>a+b,0)+st.dob||st.otra&&st.dob)ok=false;d[doble?'si':'no']++;I.sigue(st,r);if(st.paso!==(doble?'dobles':'anda'))ok=false;if(doble){I.sigue(st,r);if(st.paso!=='anda')ok=false}}
 nota([0,1,2].map(i=>[...v[i]].sort().join('')).join()==='123456,1234,12'&&!v[3],'dados de premio: oro, del 1 al 6; plata, del 1 al 4; bronce, 1 o 2; el cuarto, nada');nota(ok&&d.si>500,'con dobles, un dado normal más, una sola vez, y suma')}
{const r=semilla(7),s={};let ok=true;for(let i=0;i<9000;i++){const n=2+i%3,st=I.nueva(['a','b','c','d'].slice(0,n),'corta',r);st.f.forEach((f,k)=>f.pos=[15,9,22,3][k]);st.orden=st.f.map(f=>({id:f.id,dados:[6]}));st.cas[15]='cambio';st.paso='cae';I.sigue(st,r);const con=st.c.con,q=I.de(st,con).pos;I.sigue(st,r);if(st.paso!==(n>2?'rifa':'cambio'))ok=false;if(n>2){if(I.de(st,'a').pos!==15)ok=false;const v=JSON.parse(JSON.stringify(st));if(v.c.con!==con)ok=false;I.sigue(st,r)}if(I.de(st,'a').pos!==q||I.de(st,con).pos!==15||st.paso!=='cambio')ok=false;if(n===4)s[con]=(s[con]||0)+1}
 nota(ok&&Object.keys(s).join('')&&['b','c','d'].every(k=>s[k]>850&&s[k]<1150),'cambio: con cualquiera, delante o detrás, a partes iguales, y ya sorteado antes de enseñarse '+JSON.stringify(s))}
{const r=semilla(8);let e='',par=0;const inten=[];try{for(let i=0;i<4000;i++){const ids=['a','b','c','d'].slice(0,2+i%3);let ult={},en={};juega(ids,['corta','normal','larga'][i%3],r,{},st=>{
   if(st.paso==='control'){const f=I.de(st,I.actual(st)),k=st.ctl;if(f.pos!==k.pos||k.ok!==(I.total(st)>=k.pide?1:0)||k.pide!==I.pide(st,f))throw Error('control mal');const x=f.id+k.pos;en[x]=(en[x]||0)+1;if(en[x]>(k.t==='cima'?80:6))throw Error('atascada');if(k.ok)inten.push([k.t,en[x]])}
   if(st.paso==='anda'||st.paso==='rifa'||st.paso==='cambio'||st.paso==='mapa'){st.f.forEach(f=>{const u=ult[f.id];if(u&&u.paso==='anda')st.ctrl.forEach(k=>{if(u.pos<k.pos&&f.pos>k.pos)throw Error('pasa de largo');if(u.pos===k.pos&&f.pos>u.pos&&!(f.ok||[]).includes(k.pos))throw Error('sale sin superarlo')});ult[f.id]={pos:f.pos,paso:st.paso}})}
   if(st.paso==='cima'&&!(I.de(st,st.gana).ok||[]).includes(st.n-1))throw Error('cima sin control')})}}catch(x){e=x.message}
 const m=t=>{const l=inten.filter(x=>x[0]===t).map(x=>x[1]);return t+' '+(l.reduce((a,b)=>a+b,0)/l.length).toFixed(2)+' intentos, máximo '+Math.max(...l)};nota(!e,'nadie pasa de largo un control ni se atasca: '+['muralla','bola','cima'].map(m).join('; ')+' '+e)}
{const r=semilla(9),prueba=(t,dado,ay)=>{const dur=t==='cima'?'corta':t==='bola'?'normal':'larga',st=I.nueva(['a','b','c'],dur,r),k=st.ctrl[0];st.f.forEach((f,i)=>f.pos=k.pos-[0,2,9][i]);if(ay)st.f[0].ay={[k.pos]:ay};st.orden=st.f.map(f=>({id:f.id,dados:[6]}));st.paso='turno';I.tira(st,()=>(dado-.5)/6);I.sigue(st,r);const p=st.paso;I.sigue(st,r);while(['anda','posa'].includes(st.paso))I.sigue(st,r);return p+' '+st.f.map(f=>f.pos-k.pos).join()+' '+I.pide(st,st.f[0])};
 const v=[prueba('muralla',4),prueba('muralla',5),prueba('muralla',4,1),prueba('bola',3),prueba('bola',4),prueba('cima',5),prueba('cima',6),prueba('cima',5,1)];
 nota(v.join('|')==='control 0,-2,-9 4|control 5,-2,-9 0|control 4,-2,-9 0|control -3,-5,-12 0|control 4,-2,-9 0|control 0,-2,-9 6|control 1,-2,-9 0|control 0,-2,-9 6','muralla con 5, bola con 4 (si no, atrás 3 todas), y un punto menos por fallo; la cima, siempre con 6')}
{const r=semilla(31),v=[];for(const[t,dur]of[['muralla','larga'],['bola','normal']]){const st=I.nueva(['a','b','c'],dur,r),k=st.ctrl[0];st.f.forEach((f,i)=>f.pos=k.pos-[0,1,5][i]);st.orden=st.f.map(f=>({id:f.id,dados:[6]}));st.paso='turno';I.tira(st,()=>.99);while(st.paso!=='turno'&&st.paso!=='mapa'&&st.paso!=='casilla')I.sigue(st,r);
  const b=st.f[1];v.push(st.f.every(f=>f.ok.includes(k.pos)));st.paso='anda';st.ef=1;st.anda=[{id:'b',q:4}];while(st.paso==='anda')I.sigue(st,r);v.push(b.pos-k.pos);I.mete(st,'z');v.push(I.de(st,'z').ok.includes(k.pos))}
 nota(v.join()==='true,3,true,true,3,true','la muralla y el engranaje: quien los abre los abre para todos, también para quien llega después: '+v.join())}
{let n=0,g={oro:0,plata:0,bronce:0,nada:0};const r=semilla(10);for(const[k,d]of[['oro',[6,'123456']],['plata',[6,'1234']],['bronce',[6,'12']],['nada',[6]]])for(let i=0;i<8000;i++){const st=I.nueva(['a','b'],'corta',r);st.f[0].pos=39;st.orden=[{id:'a',dados:d}];st.paso='turno';I.tira(st,r);if(st.ctl.ok)g[k]++}
 console.log('  a la cima al primer intento: '+Object.keys(g).map(k=>k+' '+(g[k]/80).toFixed(0)+' %').join(', '));nota(g.oro>5500&&g.oro>g.plata&&g.plata>g.bronce&&g.bronce>g.nada,'cuanto mejor es el dado de premio, más fácil es la cima')}
{const r=semilla(11);let e='',caidas=0;const turnos={},fuera=[];try{for(let i=0;i<5000;i++){const ids=['a','b','c','d'].slice(0,2+i%3),den={},don={},enOrden={};juega(ids,['corta','normal','larga'][i%3],r,{},st=>{
   if(st.paso==='pozo'){const f=I.de(st,I.actual(st));caidas++;den[f.id]=0;don[f.id]=f.pos;if(f.cue!==0||st.cas[f.pos]!=='pozo')throw Error('cae mal')}
   if(st.paso==='turno'&&I.dentro(I.de(st,I.actual(st))))den[I.actual(st)]++;
   st.f.forEach(f=>{if(I.dentro(f)&&(f.cue<0||f.cue>=I.SALIDA||st.cas[f.pos]!=='pozo'))throw Error('cueva rara '+f.cue+' '+st.paso)});
   if(st.paso==='duelo'&&I.dentro(I.de(st,st.c.con)))throw Error('duelo con quien está en la cueva');
   if(st.paso==='anda'||st.paso==='cae')ids.forEach(k=>{if(den[k]&&!I.dentro(I.de(st,k))){turnos[den[k]]=(turnos[den[k]]||0)+1;if(den[k]>I.TOPE)throw Error('demasiados turnos');den[k]=0}})})}}catch(x){e=x.message}
 nota(!e&&caidas>1000,'la cueva: se entra y se sale por el pozo, en '+Object.keys(turnos).map(k=>k+' turno'+(k>1?'s':'')+' '+(turnos[k]/Object.values(turnos).reduce((a,b)=>a+b)*100).toFixed(0)+' %').join(', ')+'; '+(caidas/5000).toFixed(2)+' caídas por partida '+e)}
{const r=semilla(12),st=I.nueva(['a','b','c'],'corta',r),[a,b]=st.f,vivo=q=>{while(['anda','posa'].includes(st.paso))I.sigue(st,r);I.sigue(st,r);return q};st.cas=st.cas.map(()=>'normal');st.cas[10]='pozo';a.pos=10;a.cue=0;a.ct=0;b.pos=20;const tira=(d,x)=>{st.orden=st.f.map(f=>({id:f.id,dados:[6]}));st.i=0;st.otra=0;st.paso='turno';I.tira(st,()=>(d-.5)/6);I.sigue(st,r);while(['anda','posa'].includes(st.paso))I.sigue(st,r);I.sigue(st,r);const k=st.c&&st.c.t;if(st.paso==='casilla')I.sigue(st,r);while(['anda','posa'].includes(st.paso))I.sigue(st,r);return k};
 const v=[tira(5),a.cue,a.saco,tira(1),a.pos,a.cue,a.saco];/* la casilla 5, el trineo; y con un 1, fuera y tres más */
 a.pos=10;a.cue=0;a.ct=0;v.push(tira(2),a.oro);I.ordena(st,{b:3,c:2,a:1},r);v.push(st.orden[2].id+st.orden[2].dados.join(),a.oro);a.ct=0;a.cue=0;v.push(tira(3),a.cue);
 st.paso='anda';st.ef=1;st.anda=[{id:'a',q:3,regalo:1}];I.sigue(st,r);v.push(a.pos,a.cue);
 nota(v.map(x=>x===undefined?'-':x).join('|')==='cvsaco|5|1||13|-|-|cvoro|1|a6,123456|-|cvgru|1|10|1','la cueva: trineo, dado de oro, Gruñón, y no llegan regalos dentro: '+v.join('|'))}
{const r=semilla(13);let e='',n=0,rondas=0;const F=st=>JSON.stringify([st.r,st.i,st.f,st.orden,st.sin||0]),paso=(st)=>{if(st.paso==='mapa')I.ordena(st,{a:r(),b:r(),c:r()},r);else if(st.paso==='reto')I.resuelve(st,r()<.5);else if(st.paso==='duelo')I.resuelve(st,st.c.con);else if(st.paso==='contra')I.resuelve(st,{caza:['a']});else if(st.paso==='apuesta')I.resuelve(st,{});else I.sigue(st,r)};
 try{for(let i=0;i<1500;i++){const st=I.nueva(['a','b','c'],i%2?'corta':'normal',r),ini=[];let g=0;const tope=20+Math.floor(r()*260);
   while(st.paso!=='cima'&&g++<tope){if(st.paso==='turno'){const k=st.r+'·'+st.i;if(!ini.length||ini.at(-1).k!==k)ini.push({k,v:F(st)})}paso(st);if(JSON.stringify(st).length>9000)throw Error('estado enorme')}
   if(st.paso==='cima')continue;const yo=st.r+'·'+st.i;while(ini.length&&ini.at(-1).k===yo)ini.pop();const r0=st.r;
   for(let z=0;z<3&&ini.length;z++){const x=ini.pop(),num=st.num;if(!I.puedeAntes(st))throw Error('no deja volver');I.turnoAntes(st);if(st.paso!=='turno'||st.num<=num||F(st)!==x.v)throw Error('no vuelve igual: '+F(st)+' / '+x.v);n++;if(st.r<r0)rondas++}
   if(i%3===0){I.saca(st,'b');if((st.hist||[]).some(h=>JSON.stringify(h).includes('"b"')&&h.orden[h.i].id==='b'))throw Error('historial de quien se fue')}
   g=0;while(st.paso!=='cima'){if(g++>9000)throw Error('se atasca en '+st.paso);paso(st);if(st.paso==='turno'&&g%97===0&&g<400)I.turnoAntes(st)}}}catch(x){e=x.message}
 nota(!e&&rondas>200,`volver al turno anterior: ${n} vueltas, ${rondas} a otra ronda, y la partida sigue `+e)}
{const r=semilla(14),v=[];for(const[p,ok]of[['turno',1],['turno',0],['rueda',1],['control',0]]){const st=I.nueva(['a','b'],'corta',r);st.f[0].pos=39;st.orden=[{id:'a',dados:[6]},{id:'b',dados:[6]}];st.paso='turno';if(p!=='turno')I.tira(st,r);if(p==='control')I.sigue(st,r);I.decide(st,ok);const a=st.paso;while(['control','anda','posa'].includes(st.paso))I.sigue(st,r);v.push(a+st.paso+I.pide(st,st.f[0]))}
 const st=I.nueva(['a','b'],'corta',r);st.f[0].pos=9;st.orden=[{id:'a',dados:[6]},{id:'b',dados:[6]}];st.c={t:'reto'};st.paso='reto';I.decide(st,1);I.sigue(st,r);while(['anda','posa'].includes(st.paso))I.sigue(st,r);v.push(st.f[0].pos);v.push(I.puedeDecidir(st),I.decide(st,1)===st&&st.paso);
 nota(v.join()==='controlcima0,controlturno6,controlcima0,controlturno6,13,false,turno','dar por superado o fallado un control o el atajo: '+v.join())}
}
/* las casillas nuevas */
if(!SOLO||SOLO==='reglas'){const R=semilla(21),monta=(t,pos=[10,14,6],dur='corta')=>{const st=I.nueva(['a','b','c'],dur,R);st.cas=st.cas.map((x,i)=>i&&i<st.n?'normal':x);st.f.forEach((f,i)=>f.pos=pos[i]);st.cas[pos[0]]=t;st.orden=st.f.map(f=>({id:f.id,dados:[6]}));st.sale=[4];st.dob=0;st.hist=[{r:1,i:0,orden:st.orden,f:[{id:'a',pos:pos[0]-4}]}];st.paso='cae';I.sigue(st,R);return st},anda=st=>{while(['anda','posa'].includes(st.paso))I.sigue(st,R);return st.f.map(f=>f.pos).join()+' '+st.paso};
 {const s=monta('juntos');I.sigue(s,R);const a=s.paso+s.c.ops;I.resuelve(s,'b');const b=anda(s),s2=monta('juntos');I.sigue(s2,R);I.sigue(s2,R);const c=anda(s2),s3=monta('juntos',[30,38,6]);I.sigue(s3,R);I.resuelve(s3,'b');const d=anda(s3);nota([a,b,c,d].join('|')==='eligec,b|13,17,6 turno|13,14,9 turno|33,39,6 turno','trineo compartido: 3 los dos; sin elegir, con quien va último; y se para en el control: '+[a,b,c,d].join('|'))}
 {const v=[];for(const[el,d]of[['tira',2],['tira',3],['planta',2]]){const s=monta('doble');s.c.d=d;I.sigue(s,R);I.resuelve(s,el);if(el==='tira')I.sigue(s,R);v.push(anda(s))}const s=monta('doble');I.sigue(s,R);I.sigue(s,R);v.push(anda(s));const q=monta('doble',[38,2,3]);q.c.d=6;I.sigue(q,R);I.resuelve(q,'tira');I.sigue(q,R);v.push(anda(q));nota(v.join('|')==='14,14,6 turno|6,14,6 turno|10,14,6 turno|10,14,6 turno|39,2,3 turno','doble o nada: par, otra vez lo tirado; impar, al principio del turno; sin contestar, se planta; nunca pasa un control: '+v.join('|'))}
 {const s=monta('nevada');I.sigue(s,R);const a=s.nieve;s.paso='mapa';s.r=2;s.f[2].oro=1;s.trq=[{a:'a',b:'b'}];I.ordena(s,{a:3,b:2,c:1},R);const b=s.orden.map(o=>o.dados.length).join('')+s.nev+s.trq.length+s.f[2].oro;s.r=3;I.ordena(s,{a:3,b:2,c:1},R);nota(a===2&&b==='111111'&&s.orden.map(o=>o.id+o.dados[1]+(o.tr||'')).join()==='a123b,b123456a,c123456'&&!s.trq&&!s.nev,'la nevada: una ronda con un dado para todos; el trueque y el oro de la cueva esperan a la siguiente')}
 {const s=monta('trueque');I.sigue(s,R);I.resuelve(s,'c');const a=s.paso+JSON.stringify(s.trq);I.sigue(s,R);const b=s.paso;I.ordena(s,{a:1,b:2,c:3},R);const c=s.orden.map(o=>o.id+(o.dados[1]||0)).join(),n=monta('trueque');n.nieve=2;n.paso='cae';I.sigue(n,R);I.sigue(n,R);const d=anda(n);nota(a+b+c+d==='eligefin[{"a":"a","b":"c"}]turnoc0,b123,a12345611,14,6 turno','el trueque: cada uno con el dado del otro; si va a nevar, avanza 1: '+a+b+c+d)}
 {let ok=true;for(let i=0;i<500;i++){const s=monta('cepo');I.sigue(s,R);const p=s.tr[0].pos;if(p<12||s.cas[p]!=='normal'||s.paso!=='turno')ok=false;s.i=1;s.f[1].pos=p;s.paso='cae';I.sigue(s,R);if(s.c.t!=='pillado'||s.c.de!=='a'||s.tr.length)ok=false;I.sigue(s,R);anda(s);if(s.f[1].pos!==p-2)ok=false;s.i=2;s.f[2].pos=p;s.paso='cae';I.sigue(s,R);if(s.paso==='casilla')ok=false}nota(ok,'la trampa: más adelante, en una normal; quien cae pierde 2 y desaparece')}
 {const s=monta('cinta',[10,14,6],'normal');s.cas[17]='nevada';I.sigue(s,R);while(['anda','posa'].includes(s.paso))I.sigue(s,R);I.sigue(s,R);const a=s.f[0].pos+s.c.t,q=monta('cinta',[33,14,6],'normal');I.sigue(q,R);while(['anda','posa'].includes(q.paso))I.sigue(q,R);I.sigue(q,R);const b=q.f[0].pos+q.c.t;nota(a+b==='17nevada39control','cinta rápida: hasta la siguiente especial, que sí cuenta, y se para en el control: '+a+b)}
 {const v={};for(const k of['mas','menos','otra']){const s=monta('maquina',[10,14,6],'normal');I.sigue(s,R);I.resuelve(s,''+s.c.cajas.indexOf(k));I.sigue(s,R);v[k]=anda(s)+s.i+(s.otra||0)}const s=monta('maquina',[10,14,6],'normal');s.otra=1;s.paso='cae';I.sigue(s,R);nota(JSON.stringify(v)==='{"mas":"15,14,6 turno10","menos":"8,14,6 turno10","otra":"10,14,6 turno01"}'&&!s.c.cajas.includes('otra'),'máquina de regalos: +5, −2 u otra tirada, y no dos veces en el mismo turno '+JSON.stringify(v))}
 {let ok=true;for(let i=0;i<1500;i++)for(const n of[40,80,120]){const c=I.tablero(n,R),k=n/40-2;c.forEach((t,p)=>{if(['cinta','maquina'].includes(t)&&Math.floor(p/40)!==k)ok=false});if(k>=0&&(c.filter(t=>t==='cinta').length<1||c.filter(t=>t==='maquina').length<1))ok=false}nota(ok,'cinta y máquina, solo en la fábrica');
  const s=monta('doble');I.sigue(s,R);const a=I.puedeAnular(s);I.anula(s);nota(a&&s.paso==='turno'&&s.i===1&&s.f[0].pos===10&&!I.puedeAnular(s),'anular la casilla: se queda ahí y sigue el siguiente')}
 {const c=I.tablero(40,R),m={};for(let i=0;i<400;i++)I.tablero(80,R).forEach(t=>m[t]=(m[t]||0)+1/400);console.log('  tablero normal: '+Object.keys(m).map(k=>k+' '+m[k].toFixed(1)).join(', '))}}
/* ---- medidas ---- */
FAB=!!process.env.FAB;
const pct=(l,p)=>l[Math.floor(l.length*p)],r=semilla(77);
for(const dur of['corta','normal','larga'].filter(d=>!SOLO||SOLO===d))for(const n of[2,3,4]){
 const ids=['a','b','c','d'].slice(0,n),m=[],ro=[],gana={},g2={a:0};let lider=0,ult=0;
 for(let i=0;i<N;i++){const x=juega(ids,dur,r);m.push(x.min);ro.push(x.st.r);gana[x.st.gana]=(gana[x.st.gana]||0)+1;const mx=Math.max(...x.medio.map(f=>f.pos)),mn=Math.min(...x.medio.map(f=>f.pos)),q=x.medio.find(f=>f.id===x.st.gana);if(q.pos===mx)lider++;else if(q.pos===mn)ult++;
  const y=juega(ids,dur,r,{a:.35});if(y.st.gana==='a')g2.a++}
 m.sort((a,b)=>a-b);ro.sort((a,b)=>a-b);const v=ids.map(i=>gana[i]/N*100);
 console.log(`  ${dur.padEnd(6)} ${n} fichas: ${pct(ro,.1)}-${pct(ro,.5)}-${pct(ro,.9)} rondas, ${pct(m,.1).toFixed(0)}-${pct(m,.5).toFixed(0)}-${pct(m,.9).toFixed(0)} min · gana cada una ${v.map(x=>x.toFixed(0)).join('/')} % · quien va delante a mitad, ${(lider/N*100).toFixed(0)} %; quien va última, ${(ult/N*100).toFixed(0)} % · si una juega mejor, gana el ${(g2.a/N*100).toFixed(0)} %`);
 nota(Math.max(...v)-Math.min(...v)<3+130/Math.sqrt(N),`${dur}, ${n}: a igual habilidad, reparto parejo`)}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
