/* Reglas de Misión secreta, sin navegador.   node pruebas/viaje-mision.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-mision.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const J=V.deJuego('mision'),G=V.GENTE,M=J.MISIONES,f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),ID=()=>(++n).toString(16).padStart(12,'0');
const nuevo=()=>Object.fromEntries(G.map(p=>[p,{}])),pon=(o,p,k,x,t)=>{const e={i:ID(),k:k[1]==='.'?k:'mision.'+k,x,t};if(!V.vale(e))throw Error('malo '+k);o[p][e.i]=e;return e.i},cu=(o,t=f(27,21))=>V.cuenta(o,'ABCDEF',t),es=(o,t)=>cu(o,t).est.mision;
nota(M.length>=45&&new Set(M).size===M.length&&M.every(x=>x.length<=80),M.length+' misiones, distintas y cortas');
{const o=nuevo();let t=f(27,10),rep=0;const ms={};for(let i=0;i<49;i++){const p=G[i%7],c=cu(o,t),m=J.otra(c.est.mision,c,p);if((ms[p]=ms[p]||[]).includes(m))rep++;ms[p].push(m);pon(o,p,'hecha',pon(o,p,'sobre',[m,0],t+=1000),t+=1000)}nota(!rep&&new Set(Object.values(ms).flat()).size===49,'siete por persona sin repetir ninguna');nota(cu(o,t).pts[2]===10,'el 27 solo cuenta una, a 10')}
{const o=nuevo(),a=pon(o,2,'sobre',[0,0],f(27,11));nota(!cu(o).noticias.length,'coger un sobre no se ve');pon(o,3,'hecha',a,f(27,11,5));nota(cu(o).pts[3]===0,'nadie cobra la de otro');pon(o,2,'sobre',[1,1],f(27,11,6));pon(o,2,'sobre',[2,1],f(27,11,7));nota(es(o).mi[2].m===1,'se cambia una vez al día');pon(o,2,'hecha',a,f(27,11,8));nota(cu(o).pts[2]===0,'la cambiada ya no vale');
 const b=es(o).mi[2].i,h=pon(o,2,'hecha',b,f(27,12)),z=pon(o,2,'sobre',[5,0],f(27,12,1));nota(cu(o).pts[2]===10,'cumplida: 10');pon(o,3,'n.no',h,f(27,13));pon(o,4,'n.no',h,f(27,13));const c=cu(o);nota(c.pts[2]===0&&c.est.mision.mi[2].i===z&&c.noticias.some(x=>x.fuera&&/dice que/.test(x.html)),'dos «¡Mentira!» la anulan, y sigue el sobre nuevo');
 pon(o,2,'n.gala',0,f(27,22));const g=cu(o,f(27,22,1));nota(!g.est.mision.mi[2]&&/a medias/.test(g.resumen[0].escenas[0].html),'la Gala destapa las que faltan');pon(o,2,'sobre',[6,0],f(28,11));pon(o,2,'sobre',[7,1],f(28,11,1));nota(es(o,f(28,12)).mi[2].m===7,'mañana hay otro cambio')}
{const o=nuevo();let t=f(27,10);for(let i=0;i<10;i++)pon(o,G[i%5],'hecha',pon(o,G[i%5],'sobre',[i,0],t+=1000),t+=1000);for(const p of[2,3,22])pon(o,p,'sobre',[20+p,0],t+=1000);pon(o,2,'n.gala',0,f(27,22));const r=cu(o,f(27,22,1)).resumen[0],e=r.escenas;
 nota(e.length===1&&/Y 2 más/.test(e[0].html)&&/P22/.test(e[0].html),'una sola escena, aunque haya muchas');nota(e[0].pts.length===5&&e[0].pts.every(([p,n])=>n===r.hoy[p]),'con los puntos sumados por persona')}
/* desde el 28: una al día */
{const N=J.VIEJAS,todas=[];nota(N===50&&M.length-N>=28,'las 50 antiguas siguen en su sitio, y hay 28 nuevas');let o=nuevo();const uno=(d,p,ch,m=0)=>{const t=f(d,11,m),c=cu(o,t),x=J.otra(c.est.mision,c,p);todas.push(x);return[pon(o,p,'sobre',[x,ch],t+1),x]};
 for(const d of[28,29])for(const p of G){uno(d,p,0);uno(d,p,1,5)}nota(new Set(todas).size===28&&todas.every(x=>x>=N),'cada uno la suya y otra de repuesto, sin repetir en los dos días');
 o=nuevo();const[i]=uno(28,2,0);pon(o,2,'hecha',i,f(28,12));const c=()=>cu(o,f(28,14));nota(c().pts[2]===10&&!J.tarjeta(c().est.mision,c(),2).toca,'cumplida el 28: 10, y la tarjeta no pide otra');
 pon(o,2,'hecha',pon(o,2,'sobre',[N+1,0],f(28,13)),f(28,13,1));nota(c().pts[2]===10&&c().est.mision.hechas.length===1,'no hay segunda misión el mismo día');nota(J.tarjeta(cu(o,f(29,9)).est.mision,cu(o,f(29,9)),2).toca,'el 29 hay otro sobre');
 pon(o,3,'sobre',[4,0],f(28,10));nota(J.tarjeta(c().est.mision,c(),3).toca,'un sobre antiguo del 28 sin cumplir se cambia por uno nuevo');uno(28,3,0,30);nota(c().est.mision.mi[3].m>=N,'y el nuevo lo sustituye')
 pon(o,4,'hecha',pon(o,4,'sobre',[5,0],f(28,10)),f(28,10,1));nota(c().pts[4]===10&&!J.tarjeta(c().est.mision,c(),4).toca,'si ya lo había cumplido, vale como la del día')}
/* el 29, con la familia */
{const F=J.FAMILIA,o=nuevo(),l=[],t=f(29,11);nota(M.length-F===2*G.length&&M.slice(F).every(x=>/familia/.test(x)),'dos de familia por persona');const v=pon(o,2,'sobre',[60,0],t),w=pon(o,3,'sobre',[61,0],t);pon(o,3,'hecha',w,t+1);let c=cu(o,t+9);nota(J.tarjeta(c.est.mision,c,2).toca,'el sobre de desconocidos cogido hoy se cambia por uno de familia');nota(c.pts[3]===10&&!J.tarjeta(c.est.mision,c,3).toca,'si ya la había cumplido, vale');
 for(const p of G)if(p!==3)for(const ch of[0,1]){c=cu(o,t+99+l.length);const x=J.otra(c.est.mision,c,p);l.push(x);pon(o,p,'sobre',[x,ch],t+100+l.length)}nota(new Set(l).size===12&&l.every(x=>x>=F),'todas de familia y sin repetir, con su repuesto');
 c=cu(o,t+999);nota(/familia/.test(J.tarjeta(cu(nuevo(),t).est.mision,cu(nuevo(),t),2).x),'y la tarjeta lo dice')}
nota(!cu(nuevo(),f(30,12)).resumen.some(r=>r.escenas.length),'sin jugar no hay nada que contar');
const ev=(k,x)=>({i:ID(),k:'mision.'+k,x,t:f(27,12)});nota(![ev('sobre',[999,0]),ev('sobre',['0',0]),ev('sobre',[0,2]),ev('sobre',0),ev('hecha',0),ev('hecha',null)].some(V.vale),'los datos raros no entran');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
