/* Reglas de Misión secreta, sin navegador.   node pruebas/viaje-mision.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-mision.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const J=V.deJuego('mision'),G=V.GENTE,M=J.MISIONES,f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),ID=()=>(++n).toString(16).padStart(12,'0');
const nuevo=()=>Object.fromEntries(G.map(p=>[p,{}])),pon=(o,p,k,x,t)=>{const e={i:ID(),k:k[1]==='.'?k:'mision.'+k,x,t};if(!V.vale(e))throw Error('malo '+k);o[p][e.i]=e;return e.i},cu=(o,t=f(27,21))=>V.cuenta(o,'ABCDEF',t),es=(o,t)=>cu(o,t).est.mision;
nota(M.length>=45&&new Set(M).size===M.length&&M.every(x=>x.length<=80),M.length+' misiones, distintas y cortas');
{const o=nuevo();let t=f(27,10),rep=0;const ms={};for(let i=0;i<49;i++){const p=G[i%7],c=cu(o,t),m=J.otra(c.est.mision,c,p);if((ms[p]=ms[p]||[]).includes(m))rep++;ms[p].push(m);pon(o,p,'hecha',pon(o,p,'sobre',[m,0],t+=1000),t+=1000)}nota(!rep&&new Set(Object.values(ms).flat()).size===49,'siete por persona sin repetir ninguna');nota(cu(o,t).pts[2]===10+10+5*4,'dos a 10 y las demás a 4')}
{const o=nuevo(),a=pon(o,2,'sobre',[0,0],f(27,11));nota(!cu(o).noticias.length,'coger un sobre no se ve');pon(o,3,'hecha',a,f(27,11,5));nota(cu(o).pts[3]===0,'nadie cobra la de otro');pon(o,2,'sobre',[1,1],f(27,11,6));pon(o,2,'sobre',[2,1],f(27,11,7));nota(es(o).mi[2].m===1,'se cambia una vez al día');pon(o,2,'hecha',a,f(27,11,8));nota(cu(o).pts[2]===0,'la cambiada ya no vale');
 const b=es(o).mi[2].i,h=pon(o,2,'hecha',b,f(27,12)),z=pon(o,2,'sobre',[5,0],f(27,12,1));nota(cu(o).pts[2]===10,'cumplida: 10');pon(o,3,'n.no',h,f(27,13));pon(o,4,'n.no',h,f(27,13));const c=cu(o);nota(c.pts[2]===0&&c.est.mision.mi[2].i===z&&c.noticias.some(x=>x.fuera&&/dice que/.test(x.html)),'dos «¡Mentira!» la anulan, y sigue el sobre nuevo');
 pon(o,2,'n.gala',0,f(27,22));const g=cu(o,f(27,22,1));nota(!g.est.mision.mi[2]&&/sin cumplir/.test(g.resumen[0].escenas[0].t),'la Gala destapa las que faltan');pon(o,2,'sobre',[6,0],f(28,11));pon(o,2,'sobre',[7,1],f(28,11,1));nota(es(o,f(28,12)).mi[2].m===7,'mañana hay otro cambio')}
nota(!cu(nuevo(),f(30,12)).resumen.some(r=>r.escenas.length),'sin jugar no hay nada que contar');
const ev=(k,x)=>({i:ID(),k:'mision.'+k,x,t:f(27,12)});nota(![ev('sobre',[999,0]),ev('sobre',['0',0]),ev('sobre',[0,2]),ev('sobre',0),ev('hecha',0),ev('hecha',null)].some(V.vale),'los datos raros no entran');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
