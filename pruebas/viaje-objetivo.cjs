/* Reglas de El objetivo, sin navegador.   node pruebas/viaje-objetivo.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-objetivo.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
const J=V.deJuego('objetivo'),f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),ID=()=>(++n).toString(16).padStart(12,'0'),G=V.GENTE;
const bz=()=>Object.fromEntries(G.map(p=>[p,{}])),pon=(o,p,k,x,t)=>{const e={i:ID(),k,x,t};if(!V.vale(e))throw Error('malo '+k+JSON.stringify(x));o[p][e.i]=e;return e.i},cu=(o,t=f(27,22))=>V.cuenta(o,'ABCDEF',t),est=c=>c.est.objetivo;
const de=t=>J.TRAMPAS.findIndex(x=>x[0]===t);
/* trampas */
const T=J.TRAMPAS.map(x=>x[1]);nota(T.length>=60&&new Set(T).size===T.length&&J.TRAMPAS.every(([t,x])=>J.TEMAS[t]&&/^Que /.test(x)&&x.length<=80),`${T.length} trampas, todas distintas y cortas`);
nota(J.TEMAS.every((_,k)=>J.TRAMPAS.filter(x=>x[0]===k).length>=10),'cada tipo tiene al menos diez');
/* reparto */
{const o=bz();let t=f(27,12);for(const p of G)pon(o,p,'objetivo.sobre',J.reparte(est(cu(o,t)),cu(o,t),p),t+=1000);const s=est(cu(o)),vs=G.map(p=>s.mi[p].v);
 nota(G.every(p=>s.mi[p].v!==p),'nadie se persigue a sí mismo');nota(Math.max(...G.map(p=>vs.filter(v=>v===p).length))<=2,'las víctimas salen repartidas');nota(new Set(G.map(p=>s.mi[p].m)).size===7,'siete trampas distintas');
 let seg=0,rep=0;const ult={},ms={};for(let r=0;r<60;r++){const p=G[V.sorteo('q'+r,7)],c=cu(o,t),m=est(c).mi[p];if(m){ult[p]=m.v;(ms[p]=ms[p]||[]).push(m.m);pon(o,p,'objetivo.caza',m.i,t+=1000)}const c2=cu(o,t),x=J.reparte(est(c2),c2,p);if(x[0]===ult[p]||x[0]===p)seg++;if((ms[p]||[]).includes(x[1]))rep++;pon(o,p,'objetivo.sobre',x,t+=1000)}
 nota(!seg,'60 cazas: nunca la misma víctima dos veces seguidas');nota(!rep,'nadie repite trampa');const c=cu(o);nota(G.every(p=>c.pts[p]>=0),'nadie baja de cero')}
{const o={2:{},3:{}};let c=cu(o);nota(J.reparte(est(c),c,2)[0]===3,'con dos personas no se rompe');c=cu({2:{}});nota(J.reparte(est(c),c,2)===null,'a solas no hay víctima')}
/* cazar */
{const o=bz();const a=pon(o,2,'objetivo.sobre',[3,0,0],f(27,12));let c=cu(o);nota(!c.noticias.length,'coger un sobre no sale en el diario');
 pon(o,3,'objetivo.acusa',[4,1],f(27,12,1));const k=pon(o,2,'objetivo.caza',a,f(27,12,5));c=cu(o);nota(c.pts[2]===12&&c.pts[3]===0&&!est(c).mi[2],'cazar da 12; sin puntos no se pierde nada');
 const doble=pon(o,2,'objetivo.caza',a,f(27,12,6));nota(cu(o).pts[2]===12,'el mismo sobre no se cobra dos veces');delete o[2][doble];pon(o,4,'objetivo.caza',a,f(27,12,6));nota(cu(o).pts[4]===0,'ni lo cobra otro');
 const b=pon(o,2,'objetivo.sobre',[4,5,0],f(27,12,7));pon(o,4,'n.no',k,f(27,13));nota(cu(o).pts[2]===12,'un «¡Mentira!» no basta');const no=pon(o,3,'n.no',k,f(27,13));c=cu(o);
 nota(c.pts[2]===0&&c.noticias.some(x=>x.fuera&&/cazado a/.test(x.html))&&est(c).mi[2].i===b,'dos la anulan y se conserva el sobre nuevo');pon(o,2,'objetivo.caza',b,f(27,14));nota(cu(o).pts[2]===12,'y ese sí se puede cobrar');
 pon(o,3,'n.un',no,f(27,15));nota(cu(o).pts[2]===24,'si se arrepienten, valen las dos');pon(o,2,'n.un',k,f(27,16));nota(cu(o).pts[2]===12,'se puede quitar una caza apuntada por error')}
{const o=bz();let t=f(27,12);for(let i=0;i<3;i++)pon(o,3,'objetivo.caza',pon(o,3,'objetivo.sobre',[4+i,i,0],t+=1000),t+=1000);nota(cu(o).pts[3]===29,'tercera caza del día: 5');
 for(const p of[2,4,5])pon(o,p,'objetivo.caza',pon(o,p,'objetivo.sobre',[3,p,0],t+=1000),t+=1000);nota(cu(o).pts[3]===21,'nadie pierde más de 8 al día')}
/* cambio */
{const o=bz();pon(o,2,'objetivo.sobre',[3,0,0],f(27,12));pon(o,2,'objetivo.sobre',[4,1,1],f(27,12,1));nota(est(cu(o)).mi[2].m===0,'el cambio no deja cambiar de víctima');pon(o,2,'objetivo.sobre',[3,1,1],f(27,12,2));nota(est(cu(o)).mi[2].m===1,'se cambia la trampa');
 pon(o,2,'objetivo.sobre',[3,2,1],f(27,12,3));nota(est(cu(o)).mi[2].m===1,'solo una vez al día');pon(o,3,'n.gala',0,f(27,22));const c=cu(o,f(27,22,5));nota(!est(c).mi[2]&&!est(c).cambio[2]&&/iba a por/.test(JSON.stringify(c.resumen[0].escenas)),'la Gala destapa los sobres sin cumplir y al día siguiente se empieza con otros');
 pon(o,2,'objetivo.sobre',[3,0,0],f(28,12));pon(o,2,'objetivo.sobre',[3,1,1],f(28,12,1));nota(est(cu(o,f(28,13))).mi[2].m===1,'mañana hay otro cambio')}
/* acusar */
{const o=bz();const a=pon(o,2,'objetivo.sobre',[3,de(1),0],f(27,12));pon(o,3,'objetivo.acusa',[2,0],f(27,13));let c=cu(o);nota(c.pts[3]===0&&est(c).mi[2],'acertar quién pero no qué: nada');nota(!/abrigo/.test(JSON.stringify(c.noticias)),'fallar no descubre la trampa');
 pon(o,3,'objetivo.acusa',[2,1],f(27,14));c=cu(o);nota(c.pts[3]===8&&!est(c).mi[2]&&est(c).aviso[2]===3,'acertar da 8 y quien cazaba necesita otro sobre');pon(o,2,'objetivo.caza',a,f(27,15));nota(cu(o).pts[2]===0,'el sobre descubierto ya no se cobra');
 pon(o,2,'objetivo.sobre',[3,de(2),0],f(27,16));pon(o,3,'objetivo.acusa',[2,2],f(27,17));nota(cu(o).pts[3]===8,'dos acusaciones al día, ni una más');pon(o,2,'objetivo.caza',a,f(27,13,30));c=cu(o);nota(c.pts[2]===12&&c.pts[3]===0,'si la caza llega tarde pero fue antes, vale la caza');nota(c.pts[3]===0,'y la acusación deja de acertar')}
{const o=bz();pon(o,2,'objetivo.sobre',[4,de(1),0],f(27,12));pon(o,3,'objetivo.acusa',[2,1],f(27,13));nota(cu(o).pts[3]===0,'acusar a quien persigue a otra persona falla')}
/* Gala */
{const o=bz();pon(o,2,'objetivo.caza',pon(o,2,'objetivo.sobre',[3,0,0],f(27,12)),f(27,13));pon(o,3,'objetivo.caza',pon(o,3,'objetivo.sobre',[4,1,0],f(27,12)),f(27,14));pon(o,4,'n.gala',0,f(27,22));const c=cu(o,f(27,22,1)),e=c.resumen[0].escenas;
 nota(c.pts[2]===12+5+10&&c.pts[3]===12&&c.pts[4]===0,'+5 a quien ha jugado y no ha picado; quien no juega, nada');nota(e.filter(x=>/ha cazado/.test(x.t)).length===2&&e.every(x=>x.t&&x.html&&Array.isArray(x.pts)),'la Gala cuenta quién cazó a quién');
 nota(cu(bz(),f(30,12)).resumen.every(r=>!r.escenas.length),'sin jugar no hay nada que contar')}
const ev=(k,x)=>({i:ID(),k:'objetivo.'+k,x,t:f(27,12)});
nota(![ev('sobre',[0,0,0]),ev('sobre',[2,999,0]),ev('sobre',[2,'0',0]),ev('sobre',[2,0]),ev('sobre',null),ev('sobre',[2,0,2]),ev('caza',0),ev('caza','<b>'),ev('caza',null),ev('acusa',[2,9]),ev('acusa',{0:2,1:1}),ev('acusa',['2',1])].some(V.vale),'los datos raros no entran');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
