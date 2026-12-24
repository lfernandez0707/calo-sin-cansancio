/* La isla del turrón, sin pantalla: node pruebas/isla.cjs [partidas por caso]
   Primero, las reglas; después, miles de partidas con el mismo motor que usa la tele, para medir duración y equilibrio. */
const I=require('../isla-motor.js'),N=+process.argv[2]||4000;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const semilla=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* segundos de cada paso en la tele, los mismos de isla.js; el minijuego, con sus reglas y su solución */
const SEG={mapa:6,orden:7,turno:5,rueda:2.6,anda:.38,cae:.2,casilla:3.6,reto:16,retofin:3.5,duelo:20,duelofin:4.5,cambio:2.4},JUEGO=[65,120];
function juega(ids,dur,rnd,fuerza={},revisa){
 const st=I.nueva(ids,dur,rnd);let t=0,g=0,medio=null;const casillas={};
 while(st.paso!=='cima'){
  if(++g>20000)throw Error('no acaba: '+st.paso);t+=SEG[st.paso]||0;
  if(revisa)revisa(st);
  if(!medio&&Math.max(...st.f.map(f=>f.pos))>=st.n/2)medio=st.f.map(f=>({...f}));
  if(st.paso==='casilla')casillas[st.c.t]=(casillas[st.c.t]||0)+1;
  if(st.paso==='mapa'){t+=JUEGO[0]+rnd()*(JUEGO[1]-JUEGO[0]);I.ordena(st,Object.fromEntries(ids.map(i=>[i,rnd()+(fuerza[i]||0)])),rnd)}
  else if(st.paso==='reto')I.resuelve(st,rnd()<.5+(fuerza[I.actual(st)]||0)/4);
  else if(st.paso==='duelo'){const a=I.actual(st),b=st.c.con;I.resuelve(st,rnd()+(fuerza[a]||0)>rnd()+(fuerza[b]||0)?a:b)}
  else I.sigue(st,rnd)}
 return{st,min:t/60,medio,casillas}}

/* ---- reglas ---- */
{const r=semilla(1);let e='',vistas={};
 try{for(let i=0;i<3000;i++){const ids=['a','b','c','d'].slice(0,2+i%3);const x=juega(ids,['corta','normal','larga'][i%3],r,{},st=>{
   if(st.f.some(f=>!Number.isInteger(f.pos)||f.pos<0||f.pos>st.n))throw Error('fuera del camino');if(JSON.stringify(st).length>9000)throw Error('estado enorme')});
  Object.assign(vistas,x.casillas);if(x.st.f.filter(f=>f.pos===x.st.n).length!==1||I.de(x.st,x.st.gana).pos!==x.st.n)throw Error('cima sin ganador')}}catch(x){e=x.message}
 nota(!e,'3.000 partidas acaban, con una sola ficha en la cima '+e);nota(Object.keys(vistas).length===7,'se pisan las siete clases de casilla: '+Object.keys(vistas).join(', '))}
{const r=semilla(2);let ok=true;for(let i=0;i<2000;i++)for(const n of Object.values(I.TAMANO)){const c=I.tablero(n,r);if(c.length!==n+1||I.MEZCLA.some(([t])=>!c.includes(t))||c.slice(1,3).some(x=>x!=='normal')||c[n-1]!=='normal'||c.some((t,k)=>k&&t!=='normal'&&t===c[k-1]))ok=false}
 nota(ok,'6.000 tableros: todas las clases, sin dos iguales seguidas, y la salida y la llegada limpias')}
{const r=semilla(3),st=I.nueva(['a','b','c','d'],'corta',r);st.f[0].pos=9;st.f[1].pos=4;I.ordena(st,{a:3,b:3,c:5},r);
 nota(st.orden.map(o=>o.id).join('')==='cbad'&&JSON.stringify(st.orden.map(o=>o.dados))==='[[6,4],[6,3],[6,2],[6]]','el puesto da el orden y los dados; el empate, a quien va más abajo');
 I.ordena(st,null,r);nota(st.orden.every(o=>o.dados.length===1)&&st.orden[3].id==='a','minijuego saltado: todos con el dado normal, y abre quien va último');
 I.sigue(st,r);const pos=JSON.stringify(st.f),n=st.num;I.sigue(st,r);while(['rueda','anda'].includes(st.paso))I.sigue(st,r);I.repite(st);nota(JSON.stringify(st.f)===pos&&st.paso==='turno'&&st.num>n&&st.i===0,'repetir la tirada devuelve las fichas a su sitio');
 I.sigue(st,r);I.sigue(st,r);I.sigue(st,r);const otro=JSON.parse(JSON.stringify(st));nota(JSON.stringify(otro.anda)===JSON.stringify(st.anda)&&st.sale,'lo sorteado viaja en el estado: recargar no cambia la tirada');
 const q=st.f[1].pos;I.mover(st,'b',3);nota(st.f[1].pos===q+3&&(I.mover(st,'b',999),st.f[1].pos===st.n-1),'mover a mano, sin pasarse de la cima')}
{const r=semilla(4);let e='';try{for(let i=0;i<4000;i++){const st=I.nueva(['a','b','c','d'],'corta',r),k=Math.floor(r()*60);let g=0;const da=()=>{if(st.paso==='turno'&&!I.de(st,I.actual(st)))throw Error('turno de quien se ha ido');if(st.paso==='mapa')I.ordena(st,{a:r(),b:r(),c:r(),d:r()},r);else if(st.paso==='reto')I.resuelve(st,r()<.5);else if(st.paso==='duelo')I.resuelve(st,st.c.con);else I.sigue(st,r)};
  while(g++<k&&st.paso!=='cima')da();if(st.paso==='cima')continue;const v='abcd'[i%4];I.saca(st,v);if(r()<.5)I.mete(st,'z');if(r()<.3)I.repite(st);if(st.f.some(f=>f.id===v))throw Error('sigue quien se ha ido');g=0;while(st.paso!=='cima'){if(g++>9000)throw Error('atascada en '+st.paso);da()}}}catch(x){e=x.message}
 nota(!e,'4.000 partidas en las que se va una ficha en cualquier momento: ninguna se atasca '+e)}

/* ---- medidas ---- */
const pct=(l,p)=>l[Math.floor(l.length*p)],r=semilla(77);
for(const dur of['corta','normal','larga'])for(const n of[2,3,4]){
 const ids=['a','b','c','d'].slice(0,n),m=[],ro=[],gana={},g2={a:0};let lider=0,ult=0;
 for(let i=0;i<N;i++){const x=juega(ids,dur,r);m.push(x.min);ro.push(x.st.r);gana[x.st.gana]=(gana[x.st.gana]||0)+1;const mx=Math.max(...x.medio.map(f=>f.pos)),mn=Math.min(...x.medio.map(f=>f.pos)),q=x.medio.find(f=>f.id===x.st.gana);if(q.pos===mx)lider++;else if(q.pos===mn)ult++;
  const y=juega(ids,dur,r,{a:.35});if(y.st.gana==='a')g2.a++}
 m.sort((a,b)=>a-b);ro.sort((a,b)=>a-b);const v=ids.map(i=>gana[i]/N*100);
 console.log(`  ${dur.padEnd(6)} ${n} fichas: ${pct(ro,.1)}-${pct(ro,.5)}-${pct(ro,.9)} rondas, ${pct(m,.1).toFixed(0)}-${pct(m,.5).toFixed(0)}-${pct(m,.9).toFixed(0)} min · gana cada una ${v.map(x=>x.toFixed(0)).join('/')} % · quien va delante a mitad, ${(lider/N*100).toFixed(0)} %; quien va última, ${(ult/N*100).toFixed(0)} % · si una juega mejor, gana el ${(g2.a/N*100).toFixed(0)} %`);
 nota(Math.max(...v)-Math.min(...v)<5,`${dur}, ${n}: a igual habilidad, reparto parejo`)}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
