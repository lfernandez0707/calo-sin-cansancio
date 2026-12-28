/* Reglas del quiz, sin navegador.   node pruebas/viaje-quiz.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-quiz.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;const J=V.deJuego('quiz'),G=V.GENTE,f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m);
const arma=(...l)=>{const o=Object.fromEntries(G.map(p=>[p,{}])),ids=[];for(const[p,k,x,h,m=0,d=28]of l){const e={i:(++n).toString(16).padStart(12,'0'),k:(k==='gala'?'n.':'quiz.')+k,x:typeof x==='function'?x(ids):x,t:f(d,h,m)};if(!V.vale(e))throw Error('malo '+k);o[p][e.i]=e;ids.push(e.i)}return o},cu=(o,t=f(28,21))=>V.cuenta(o,'ABCDEF',t);
nota(J.PREG.length===2&&J.PREG.every(P=>P.length===10&&P.every(q=>q.length===6&&new Set(q.slice(1,5)).size===4)),'dos días de diez preguntas con cuatro respuestas distintas');
{const c=cu(arma([2,'r',[1,0,0],10],[2,'r',[1,0,0],11],[3,'r',[1,0,2],10],[3,'r',[1,0,0],11],[4,'r',[1,1,-1],10]));nota(c.pts[2]===1,'acertar da 1, una sola vez');nota(c.pts[3]===0,'tras fallar no se puede corregir');nota(c.pts[4]===0,'sin tiempo no da nada')}
nota(cu(arma([2,'r',[2,0,0],10])).pts[2]===0&&cu(arma([2,'r',[1,0,0],10,0,27])).pts[2]===0,'solo cuentan las del día');
{const o=arma(...[...Array(10).keys()].map(q=>[5,'r',[1,q,q<7?0:1],10,q])),c=cu(o);nota(c.publicas.length===1&&c.publicas[0].html.includes('7 de 10')&&c.publicas[0].pts===7,'al terminar sale en el Diario');const e=J.escenas(c.est.quiz,c,1);nota(e.length===1&&e[0].pts[0][0]===5&&e[0].pts[0][1]===7,'y en la Gala')}
const P={q:'¿Quién se rió?',o:['A','B','C'],b:1};
{const c=cu(arma([2,'pon',P,10],[3,'di',i=>[i[0],1],11],[4,'di',i=>[i[0],0],11],[5,'di',i=>[i[0],2],11],[6,'di',i=>[i[0],0],11],[22,'di',i=>[i[0],0],11],[2,'di',i=>[i[0],1],12],[4,'di',i=>[i[0],1],12]));nota(c.pts[3]===2,'acertar una de la familia da 2');nota(c.pts[2]===3,'quien la pone gana 1 por fallo, 3 como mucho, y no contesta la suya');nota(c.pts[4]===0,'no vale cambiar la respuesta')}
{const a=arma([2,'pon',P,10,5]),i=Object.keys(a[2])[0],x=(p,o,m)=>{const e={i:(++n).toString(16).padStart(12,'0'),k:'quiz.di',x:[i,o],t:f(28,10,m)};a[p][e.i]=e};x(3,1,0);x(4,0,0);x(2,1,0);const c=cu(a);nota(c.pts[3]===2&&c.pts[2]===1&&c.pts[4]===0,'una respuesta con el reloj atrasado también cuenta')}
{const c=cu(arma([2,'pon',P,10],[2,'pon',{...P,q:'¿Otra más?'},11]));nota(Object.keys(c.est.quiz.pon).length===1,'una pregunta por persona y día')}
{const c=cu(arma([2,'pon',{...P,q:'<img src=x onerror=1>'},10]));nota(!c.publicas[0].html.includes('<img'),'lo escrito no se cuela como código')}
{const c=cu(arma([2,'pon',P,10],[2,'gala',1,22],[3,'di',i=>[i[0],1],10,0,29]),f(29,11));nota(c.pts[3]===2&&c.d===2,'las de ayer se pueden contestar hoy')}
const no=[['r',[0,0,0]],['r',[3,0,0]],['r',[1,10,0]],['r',[1,0,4]],['r','x'],['pon',null],['pon',{...P,o:['a','b']}],['pon',{...P,b:3}],['pon',{...P,q:'x'.repeat(121)}],['pon',{...P,o:['a','b',{}]}],['di',['zz',0]],['di',['0'.repeat(12),3]]];nota(no.every(([k,x])=>!V.vale({i:'0'.repeat(12),k:'quiz.'+k,x,t:1})),'los apuntes mal hechos se rechazan');
nota(V.vale({i:'0'.repeat(12),k:'quiz.pon',t:1,x:{q:'ñ'.repeat(120),o:['á'.repeat(40),'b'.repeat(40),'c'.repeat(40)],b:2}}),'cabe la pregunta más larga');
nota(new Set(G.map(p=>J.orden_('ABCDEF',p,1).join())).size>4,'cada uno las ve en otro orden');
{const c=[0,0,0,0];for(let k=0;k<4000;k++)c[J.ops('C'+k,2,1,3).indexOf(0)]++;nota(c.every(x=>x>850&&x<1150),'la buena cae igual en los cuatro botones '+c)}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
