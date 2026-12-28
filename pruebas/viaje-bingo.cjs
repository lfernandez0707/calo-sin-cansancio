/* Reglas del bingo y de los Óscar, sin navegador.   node pruebas/viaje-bingo.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-bingo.js');require('../viaje-oscar.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;const B=V.deJuego('bingo'),O=V.deJuego('oscar'),G=V.GENTE,COD='ABCDEF',f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m);
const arma=l=>{const o=Object.fromEntries(G.map(p=>[p,{}])),ids=[];for(const[p,k,x,h,m=0,d=28]of l){const e={i:(++n).toString(16).padStart(12,'0'),k,x:typeof x==='function'?x(ids):x,t:f(d,h,m)};if(!V.vale(e))throw Error('malo '+k);o[p][e.i]=e;ids.push(e.i)}return o},cu=(l,t=f(28,21))=>V.cuenta(arma(l),COD,t);
/* ---- bingo ---- */
const K=(p,d=1)=>B.carton(COD,p,d),marca=(p,l,h=10,d=1)=>l.map((x,i)=>[p,'bingo.oye',[d,K(p,d)[x],-1],h,i,27+d]),li=(p,i,h,m=30,d=1)=>[p,'bingo.linea',[d,i],h,m,27+d];
nota(B.FRASES.length===48&&new Set(B.FRASES).size===48&&B.FRASES.every(x=>x.length<=34),'48 frases distintas y cortas');
{let ok=true;for(let k=0;k<300;k++)for(const p of G){const a=B.carton('C'+k,p,1),b=B.carton('C'+k,p,2);if(a.length!==9||new Set([...a,...b]).size!==18||[...a,...b].some(x=>!B.FRASES[x]))ok=false}nota(ok,'nueve por cartón, y las del 29 no repiten las del 28')}
nota(new Set(G.map(p=>K(p).join())).size===7,'cada uno tiene el suyo');
{const c=cu([...marca(2,[0,1,2]),li(2,0,10),li(2,0,10,31),...marca(3,[3,4,5],11),li(3,1,11)]);nota(c.pts[2]===4&&c.pts[3]===2,'2 por línea y 2 más la primera, una sola vez');nota(c.publicas.length===2&&c.publicas[1].duda,'marcar no sale en el Diario; cantar sí, y se puede discutir')}
nota(cu([...marca(2,[0,1]),li(2,0,10)]).pts[2]===0,'sin las tres no hay línea');
{const l=[...marca(2,[0,1,2]),li(2,0,10),[2,'n.un',i=>i[0],12]];nota(cu(l).pts[2]===0,'si se quita una casilla, la línea deja de valer')}
{const c=cu([...marca(2,[0,1,2]),li(2,0,10),[3,'n.no',i=>i[3],11],[4,'n.no',i=>i[3],11]]);nota(c.pts[2]===0&&c.publicas.length===1&&c.publicas[0].fuera,'con dos «¡Mentira!» no cuenta')}
{const c=cu([...marca(2,[0,1,2,3,4,5,6,7,8]),...[...Array(8).keys()].map(i=>li(2,i,11,i)),[2,'bingo.pleno',1,12],[2,'bingo.pleno',1,13]]);nota(c.pts[2]===8*2+2+6,'cartón entero: 24, el tope del día')}
nota(cu([[2,'bingo.oye',[1,K(2)[0],2],10]]).est.bingo.m[1]===undefined,'no vale oírse a uno mismo');nota(cu([[2,'bingo.oye',[1,[...Array(48).keys()].find(x=>!K(2).includes(x)),3],10]]).est.bingo.m[1]===undefined,'ni marcar lo que no está en tu cartón');
nota(cu([...marca(2,[0,1,2],10).map(e=>[...e.slice(0,5),27]),li(2,0,11)]).pts[2]===0,'lo apuntado el 27 no cuenta');
{const c=cu([[2,'bingo.oye',[1,K(2)[0],5],10],[3,'bingo.oye',[1,K(3)[0],5],10],[4,'bingo.oye',[1,K(4)[0],6],10],...marca(2,[3,4,5],11),li(2,1,11),[2,'n.gala',1,22]],f(28,23)),e=c.resumen[1].escenas.filter(x=>x.j==='bingo');nota(e.length===1&&e[0].html.includes('P5')&&e[0].html.includes('P2')&&e[0].pts[0][1]===4,'la Gala dice quién cantó primero y a quién más se le ha oído')}
nota(cu([[2,'n.gala',1,22]],f(28,23)).resumen[1].escenas.length===0,'sin jugar, nada en la Gala');
for(const x of[null,[1,2],[0,1,-1],[3,1,-1],[1,48,-1],[1,1,99],[1,1,'2']])nota(!V.vale({i:'0'.repeat(12),k:'bingo.oye',x,t:1}),'no traga '+JSON.stringify(x));
/* ---- Óscar ---- */
const vo=(p,k,q,t='',h=10,d=28)=>[p,'oscar.voto',[k,q,t],h,p,d],fin=(l,t=f(29,23,30))=>cu([[2,'n.gala',0,20,0,27],[2,'n.gala',1,22,0,28],...l,[2,'n.gala',2,23,0,29]],t);
{const l=[vo(2,0,3,'por las <b>llaves</b>'),vo(4,0,3),vo(5,0,6)],a=cu(l);nota(G.every(p=>a.pts[p]===0)&&!a.noticias.length,'hasta la Gran Final no se nota nada');nota(!/llaves|P3/.test(JSON.stringify(O.tarjeta(a.est.oscar,a,4))),'ni en la tarjeta');
 const c=fin(l),e=c.resumen[2].escenas.filter(x=>x.j==='oscar'),h=c.resumen[2].hoy;nota(h[3]===2&&h[2]===1&&h[4]===1&&!h[5],'2 a quien gana y 1 a quien acierta');nota(c.resumen[2].doble[3]===2,'y se dobla, como todo el último día');nota(e.length===1&&e[0].html.includes('P3')&&!e[0].html.includes('<b>llaves')&&e[0].html.includes('llaves'),'sale en la Gala con su porqué, sin colar código')}
{const c=fin([vo(2,0,3),vo(4,0,3),vo(2,0,5,'',12),vo(3,1,3+0===3?4:4)]);nota(!c.resumen[2].hoy[3]&&!c.resumen[2].escenas.some(x=>x.j==='oscar'),'manda el último voto, y con uno solo no hay premio')}
nota(!fin([vo(3,0,3),vo(4,0,3)]).resumen[2].hoy[3],'votarse no vale');
{const c=fin([vo(2,0,3),vo(4,0,3),vo(3,0,5),vo(6,0,5)]);nota(c.resumen[2].hoy[3]===3&&c.resumen[2].hoy[5]===2,'en un empate ganan los dos')}
{const l=[];for(let k=0;k<6;k++)for(const p of G)if(p!==3)l.push(vo(p,k,3,'',10,29));else l.push(vo(3,k,4,'',10,29));const c=fin(l),e=c.resumen[2].escenas.filter(x=>x.j==='oscar');nota(e.length===2&&!e[0].pts.length&&e[1].pts.length===7-0-0-(e[1].pts.length===6?1:0),'seis premios, dos escenas');nota(c.resumen[2].hoy[3]===12,'arrasando en todo, 12 (24 con el doble)')}
{const a=arma([vo(2,0,3),vo(4,0,3),[2,'n.gala',1,22]]),c=V.cuenta(a,COD,f(29,12));nota(!c.resumen[1].escenas.length&&!c.fin,'en la Gala del 28 no se cuenta nada')}
for(const x of[null,[0,3],[6,3,''],[0,1,''],[0,3,5],[0,3,'x'.repeat(71)]])nota(!V.vale({i:'0'.repeat(12),k:'oscar.voto',x,t:1}),'no traga '+JSON.stringify(x).slice(0,30));
nota(V.vale({i:'0'.repeat(12),k:'oscar.voto',x:[5,23,'ñ'.repeat(70)],t:1}),'cabe el porqué más largo');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
