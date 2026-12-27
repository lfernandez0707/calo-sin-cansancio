/* Las reglas de La Porra, sin navegador.   node pruebas/viaje-porra.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-album.js');require('../viaje-porra.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
const f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),T=f(27,12),M=6e4,P=V.deJuego('porra').PORRAS;
const ev=(k,x,t)=>({i:(++n).toString(16).padStart(12,'0'),k,x,t}),rec=(...l)=>Object.fromEntries(l.map(e=>[e.i,e])),cu=(o,t=T+300*M)=>V.cuenta(o,'ABCDEF',t);
const ap=(q,o,n,t=T+20*M)=>ev('porra.apuesta',{q,o,n},t),sa=(q,o,t=T+60*M,h=0)=>ev('porra.sale',{q,o,h},t);
/* k cromos: 9 puntos el primero en verlo. Cada persona ve los suyos */
const rico=(i,k=2)=>Array.from({length:k},(_,j)=>ev('album.cromo',i*2+j,T+j)),p=(o,...a)=>cu(o,...a).pts;
/* 0 tramos, 1 persona, 2 sí o no */
nota([0,1,2].every(d=>P.filter(x=>x[0]===d).length>=6)&&new Set(P.map(x=>x[2])).size===P.length,'al menos seis por día y ninguna repetida');
nota(P.every(([d,h,t,m,o])=>h<=23&&t.length<=90&&m&&(o==='g'||o==='s'||o.length>2&&o.every(x=>x.length<=24))),'todas bien escritas');
let a=rico(0),b=rico(1),c=rico(2);
nota(p({2:rec(...a,ap(2,0,5)),3:rec(...b)})[2]===13,'lo apostado se quita al momento');
let r=p({2:rec(...a,ap(2,0,10)),3:rec(...b,ap(2,1,10),sa(2,0)),4:rec(...c,ap(2,0,5),sa(2,0))});
nota(r[2]===18+6+3&&r[3]===8&&r[4]===18+3+3,'el bote se reparte según lo puesto, más 3 de la banca');
nota(p({2:rec(...a,ap(2,0,5),sa(2,0)),3:rec(...b,ap(2,0,5),sa(2,0))})[2]===21,'si aciertan todos, también se gana');
nota(p({2:rec(...a,ap(2,0,5),sa(2,1)),3:rec(...b,sa(2,1))})[2]===18,'si no acierta nadie, se devuelve');
nota(p({2:rec(...a,ap(2,0,10),ap(2,1,5,T+21*M)),3:rec(sa(2,1)),4:rec(sa(2,1))})[2]===18,'solo cuenta la primera apuesta');
nota(p({2:rec(...a,ap(2,0,5)),3:rec(...b,sa(2,0))})[2]===13,'con una sola persona no se resuelve');
nota(p({2:rec(...a,ap(2,0,5)),3:rec(...b,sa(2,0),sa(2,0,T+61*M))})[2]===13,'uno no se confirma a sí mismo');
nota(p({2:rec(...a,ap(2,0,5)),3:rec(sa(2,0)),4:rec(sa(2,1)),5:rec(sa(2,1,T+70*M))})[2]===18-0&&cu({2:rec(...a,ap(2,0,5)),3:rec(sa(2,0)),4:rec(sa(2,1)),5:rec(sa(2,1,T+70*M))}).est.porra.L[2].res.o===1,'si dos dicen cosas distintas, decide el tercero');
nota(cu({2:rec(sa(2,0)),3:rec(sa(2,1),sa(2,0,T+61*M))}).est.porra.L[2].res.o===0,'se puede rectificar');
/* tarde y sin cobertura */
nota(p({2:rec(...a,ap(2,0,5,T+61*M)),3:rec(sa(2,0)),4:rec(sa(2,0))})[2]===18,'apostar después del primer resultado no cuenta ni cuesta');
nota(p({2:rec(...a,ap(2,0,5,T+59*M)),3:rec(sa(2,0)),4:rec(sa(2,0,T+90*M))})[2]===21,'la hecha antes cuenta, aunque llegue tarde');
nota(p({2:rec(...a,ap(2,0,5,T+50*M)),3:rec(...b,ap(2,1,5)),4:rec(sa(2,0,T+60*M,30)),5:rec(sa(2,0,T+65*M,30))})[2]===18,'si ya se sabía al apostar, se devuelve');
nota(cu({2:rec(ap(2,0,3,f(27,20,1)))},f(27,21)).est.porra.L[2].ap[2]===undefined,'pasada la hora no se apuesta');
/* sin puntos */
r=p({2:rec(ap(2,0,3)),3:rec(...b,ap(2,1,5),sa(2,0)),4:rec(sa(2,0))});nota(r[2]===8,'con cero puntos se apuesta 3 fiado');
nota(p({2:rec(ap(2,0,3)),3:rec(sa(2,1)),4:rec(ap(2,1,3),sa(2,1))})[2]===0&&p({2:rec(ap(2,0,3)),3:rec(...b)},f(28,12))[2]===0,'lo fiado ni se debe ni se devuelve');
let x=cu({2:rec(...rico(0,1),ap(2,0,10))});nota(x.pts[2]===0&&x.est.porra.L[2].ap[2].n===9,'si al recontar faltan puntos, la apuesta se queda en lo que había');
nota(p({2:rec(...a,ap(2,0,10)),...Object.fromEntries([3,4,5,6,22].map((q,i)=>[q,rec(...rico(i+1),ap(2,1,10),...i<2?[sa(2,0)]:[])]))})[2]===18+25,'nunca se ganan más de 25');
/* personas */
nota(p({2:rec(...a,ap(1,0,5)),3:rec(...b,ap(1,0,5))})[2]===18,'nadie apuesta por sí mismo');nota(p({3:rec(...b,ap(1,0,5))})[3]===13,'por otro, sí');
nota(p({2:rec(...a,ap(2,5,5))})[2]===18,'una opción que no existe no cuenta');nota(p({2:rec(...a,ap(12,0,5))})[2]===18,'las de otro día no se pueden apostar');
/* cierre del día */
const g=ev('n.gala',0,T+80*M);x=cu({2:rec(...a,ap(2,0,10)),3:rec(sa(2,0),g)});nota(x.pts[2]===18+10&&x.est.porra.L[2].aire,'en la Gala, sin resultado confirmado, se devuelve');
x=cu({2:rec(...a,ap(2,0,10)),3:rec(sa(2,0),g),4:rec(sa(2,0,T+90*M))});nota(x.pts[2]===28,'confirmar después de la Gala no vale');
x=cu({2:rec(...a,ap(2,0,5),ap(12,0,5,T+81*M)),3:rec(g)});nota(x.est.porra.L[12].ap[2].n===5&&x.pts[2]===18+10-5,'tras la Gala salen las del día siguiente');
x=cu({2:rec(...a,ap(2,0,10),ap(6,1,3)),3:rec(...b,ap(2,1,10),sa(2,0),sa(6,1),g),4:rec(sa(2,0),sa(6,1))});const E=x.resumen[0].escenas.filter(e=>e.j==='porra');
nota(E.length===3&&E[1].t==='La porra del día'&&E[1].pts[0].join()==='2,13'&&E[2].html.includes('2 porras'),'la Gala cuenta las mejores y el ojo del día');
nota(cu({2:rec(...a),3:rec(g)}).resumen[0].escenas.length===0,'sin porras no hay escena');
/* ¡Mentira! */
let v1=sa(2,0),todo={2:rec(...a,ap(2,0,5)),3:rec(...b,ap(2,1,5),ev('n.no',v1.i,T+99*M)),4:rec(v1),5:rec(sa(2,0)),6:rec(ev('n.no',v1.i,T+99*M))};x=cu(todo);nota(!x.est.porra.L[2].res&&x.pts[2]===13&&x.noticias.some(e=>e.fuera&&e.html.includes('media vuelta')),'dos «¡Mentira!» tumban un resultado');
/* inventadas */
const nv=(x,t=T+M)=>ev('porra.nueva',x,t),N=nv({t:'¿Quién pide <b>croquetas</b>?',o:['Tú & yo','"Nadie"']});
r=cu({2:rec(...a,N,ap(N.i,0,5)),3:rec(...b,ap(N.i,1,5),sa(N.i,0)),4:rec(sa(N.i,0))});nota(r.pts[2]===18+5+1&&r.pts[3]===13,'una inventada se apuesta igual y la banca da 1');
nota(!r.noticias.some(e=>/<b>croquetas|"Nadie"|Tú & yo/.test(e.html)),'lo escrito sale siempre escapado');
nota(Object.values(cu({2:rec(N,nv({t:'Otra distinta de hoy',o:'s'},T+2*M))}).est.porra.L).filter(q=>q.de===2).length===1,'una por persona y día');
const bo=t=>ev('porra.borra',N.i,t);nota(!cu({2:rec(N,bo(T+5*M))}).est.porra.L[N.i]&&!cu({2:rec(N,bo(T+5*M))}).noticias.length,'se puede quitar si nadie ha apostado');
nota(!!cu({2:rec(N,bo(T+30*M)),3:rec(...b,ap(N.i,0,5))}).est.porra.L[N.i]&&!!cu({2:rec(N),3:rec(bo(T+5*M))}).est.porra.L[N.i],'con apuestas, o si es de otro, no');
nota(p({3:rec(...b,ap('00000000ffff',0,5))})[3]===18,'apostar a una que no ha llegado no cuesta');
const L='x'.repeat(24);nota([N,nv({t:'a'.repeat(90),o:[L+'','b','c','d']}),nv({t:'¿Uno de los siete?',o:'g'})].every(V.vale),'las normales entran');
nota(![nv(null),nv([]),nv({t:'corta',o:'s'}),nv({t:'a'.repeat(91),o:'s'}),nv({t:'¿Una sola opción?',o:['a']}),nv({t:'¿Muchas opciones?',o:['a','b','c','d','e']}),nv({t:'¿Iguales?? sí',o:['a','A']}),nv({t:'¿Largas? sí sí',o:[L+'x','b']}),nv({t:'dos\nlíneas aquí',o:'s'}),nv({t:'al revés \u202e aquí',o:'s'}),nv({t:'¿Números aquí?',o:[1,2]}),nv({t:['¿Lista de texto?'],o:'s'}),
 ap(99,0,5),ap(-1,0,5),ap('0',0,5),ap(1,7,5),ap(1,'0',5),ap(1,0,4),ap(1,0,-5),ap('__proto__',0,5),sa(1,0,T,5),sa(1,1.5),ev('porra.borra',3,T),ev('porra.apuesta',null,T)].some(V.vale),'lo raro no entra');
nota(JSON.stringify(cu(todo).pts)===JSON.stringify(cu(Object.fromEntries(Object.entries(todo).reverse().map(([k,v])=>[k,Object.fromEntries(Object.entries(v).reverse())]))).pts),'da igual en qué orden lleguen');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
