/* Las reglas de La Maldición, sin navegador.   node pruebas/viaje-maldicion.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-album.js');require('../viaje-maldicion.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const T=Date.UTC(2026,11,27,11),M=6e4,J=V.deJuego('maldito'),CA=J.CARTAS;
const ev=(k,x,t)=>({i:(++n).toString(16).padStart(12,'0'),k,x,t}),rec=(...l)=>Object.fromEntries(l.map(e=>[e.i,e])),cu=(o,t=T+300*M)=>V.cuenta(o,'ABCDEF',t),p=(o,...a)=>cu(o,...a).pts,s=(o,...a)=>cu(o,...a).est.maldito;
const rico=(i,k=2)=>Array.from({length:k},(_,j)=>ev('album.cromo',i*2+j,T+j)),echa=(c,a,m=10)=>ev('maldito.echa',{c,a},T+m*M),de=(k,e,m=30)=>ev('maldito.'+k,e.i,T+m*M),esc=(m=5)=>ev('maldito.escudo',0,T+m*M),gala=(m,d=0)=>ev('n.gala',d,T+m*M);
nota(CA.length===42&&new Set(CA.map(x=>x[0])).size===42&&CA.every(x=>x[0].length<=130&&x[1].length<=32),'42 cartas distintas, 14 de cada precio');
const a=rico(0),b=rico(1),c=rico(2),d=rico(3);let e=echa(0,3),x;
nota(p({2:rec(...a,e),3:rec(...b)})[2]===14,'echar una suave cuesta 4');nota(p({2:rec(...a,echa(20,3)),3:rec(...b)})[2]===10&&p({2:rec(...a,echa(41,3)),3:rec(...b)})[2]===6,'las otras, 8 y 12');
nota(p({2:rec(...a,e),3:rec(...b),4:rec(de('hecha',e))})[3]===21&&p({2:rec(...a,e,de('hecha',e)),3:rec(...b)})[3]===21,'la da por buena un testigo o quien la echó');
nota(p({2:rec(...a,e),3:rec(...b,de('hecha',e))})[3]===18,'uno no da fe de sí mismo');
nota(p({2:rec(...a,e),3:rec(...b),4:rec(de('hecha',e)),5:rec(de('hecha',e,31))})[3]===21,'dar fe dos veces no paga dos');
x=p({2:rec(...a,e),3:rec(...b,de('niega',e))});nota(x[3]===12&&x[2]===18,'negarse cuesta 6 y quien la echó recupera sus 4');
nota(p({2:rec(...a,e,de('niega',e)),3:rec(...b)})[3]===18,'nadie se niega por otro');
x=cu({2:rec(...a,e),3:rec(ev('album.cromo',2,T),ev('maldito.escudo',0,T+M),ev('maldito.escudo',0,T+2*M)),4:rec(...c)});nota(x.pts[3]===5,'un escudo al día, a 4 puntos');
x=p({2:rec(...a,e),3:rec(de('niega',e))});nota(x[3]===0&&x[2]===14,'si no tiene con qué pagar, quien la echó no recupera de la nada');
nota(s({2:rec(...a,e),3:rec(...b,de('niega',e),echa(5,4,40)),4:rec(...c)}).M[e.i].fin==='negada'&&Object.keys(s({2:rec(...a,e),3:rec(...b,de('niega',e),echa(5,4,40)),4:rec(...c)}).M).length===1,'quien se niega ya no maldice ese día');
nota(p({2:rec(...a,e,de('perdona',e)),3:rec(...b)})[2]===14&&s({2:rec(...a,e,de('perdona',e)),3:rec(...b)}).M[e.i].fin==='perdon'&&!s({2:rec(...a,e),3:rec(...b,de('perdona',e))}).M[e.i].fin,'solo perdona quien la echó, y no recupera nada');
/* límites */
const cuantas=o=>Object.keys(s(o).M).length,rica=[...a,...rico(4,2)];
nota(cuantas({2:rec(...rica,echa(0,3),echa(1,4,11),echa(2,5,12)),3:rec(),4:rec(),5:rec()})===2,'dos echadas al día');
nota(cuantas({2:rec(...rica,echa(0,3),echa(1,3,11)),3:rec()})===1,'dos veces al mismo, no');
nota(cuantas({2:rec(...a,echa(0,3)),4:rec(...c,echa(1,3,11)),5:rec(...d,echa(2,3,12)),3:rec()})===2&&p({2:rec(...a,echa(0,3)),4:rec(...c,echa(1,3,11)),5:rec(...d,echa(2,3,12)),3:rec()})[5]===18,'nadie recibe más de dos; la tercera no cuesta');
nota(cuantas({2:rec(...a,echa(0,2)),3:rec()})===0&&cuantas({2:rec(...a,echa(0,3))})===0,'ni a uno mismo ni a quien no ha entrado');
nota(cuantas({2:rec(...a,echa(0,3)),4:rec(...c,echa(0,5,11)),3:rec(),5:rec()})===1&&cuantas({2:rec(...a,echa(0,3),gala(100),echa(0,3,120)),3:rec()})===1,'una carta sale una sola vez en todo el viaje');
nota(cuantas({2:rec(...a,echa(0,3),gala(100),echa(1,3,120)),3:rec()})===2,'al día siguiente se puede repetir víctima');
nota(cuantas({2:rec(echa(0,3)),3:rec()})===0,'sin puntos no se maldice');
/* sin cobertura */
const tarde=echa(1,3,9);x=cu({2:rec(...a,e),4:rec(...c,tarde),3:rec(...b),5:rec(de('hecha',e))});nota(x.est.maldito.M[e.i].fin==='hecha'&&!x.est.maldito.M[tarde.i].fin&&x.pts[3]===21,'dos a la vez: la que ya había cumplido sigue valiendo y la otra espera');
x=cu({2:rec(...rico(0,1),echa(41,3)),3:rec(...b)});nota(x.pts[2]===0&&!!Object.keys(x.est.maldito.M).length,'si al recontar faltan puntos, paga lo que tenga y la maldición sigue');
const ne=Object.values(cu({2:rec(...rico(0,1),e=echa(41,3)),3:rec(...b,de('niega',e))}).pts);nota(ne[0]===9&&ne[1]===0,'y no recupera más de lo que pagó');
/* escudo y rebote: el azar sale del apunte, así que se buscan dos que den cada cosa */
const busca=r=>{for(;;){const e=echa(28,3);if((V.sorteo('ABCDEF'+e.i,3)===0)===r)return e}},para=busca(false),reb=busca(true);
x=cu({2:rec(...a,para),3:rec(...b,esc())});nota(!Object.keys(x.est.maldito.M).length&&x.pts[2]===6&&x.pts[3]===14,'el escudo la para y quien la echó pierde lo pagado');
x=cu({2:rec(...a,reb),3:rec(...b,esc())});nota(x.est.maldito.M[reb.i].a===2&&x.noticias[x.noticias.length-1].html.includes('rebotado'),'si rebota, le toca a quien la echó');
nota(p({2:rec(...a,reb),3:rec(...b,esc(),de('hecha',reb))})[2]===15&&p({2:rec(...a,reb,de('niega',reb)),3:rec(...b,esc())})[2]===0&&p({2:rec(...a,reb,de('niega',reb)),3:rec(...b,esc())})[3]===14,'el rebote se cumple o se paga, y nadie gana con él');
nota(cuantas({2:rec(...a,para),3:rec(...b,esc()),4:rec(...c,echa(1,3,20))})===1,'el escudo para solo una');nota(!s({2:rec(...a,esc(),gala(50)),3:rec()}).escudo[2],'el escudo se acaba con el día');
nota(!cu({2:rec(...a,esc()),3:rec()}).noticias.some(q=>q.k==='maldito.escudo'),'nadie se entera de que llevas escudo');let t=0;for(let i=0;i<3000;i++)t+=V.sorteo('ABCDEF'+i.toString(16).padStart(12,'0'),3)===0;nota(t>850&&t<1150,'rebota una de cada tres');
/* fin del día */
e=echa(0,3);x=o=>cu({2:rec(...a,e,gala(o)),3:rec(...b)});nota(x(90).est.maldito.M[e.i].fin==='negada'&&x(90).pts[3]===12+0&&x(90).pts[2]===28,'en la Gala, con más de una hora y sin hacer, es que se ha negado');
nota(x(40).est.maldito.M[e.i].fin==='nada'&&x(40).pts[2]===28&&x(40).pts[3]===28,'si le acababa de caer, se deshace y se devuelve');
x=cu({2:rec(...a,e,gala(90)),3:rec(...b,de('lista',e))});nota(x.est.maldito.M[e.i].fin==='hecha'&&x.pts[3]===21+10,'si dijo que ya estaba y nadie lo discute, vale');
const l=de('lista',e);x=cu({2:rec(...a,e,ev('n.no',l.i,T+40*M),gala(90)),3:rec(...b,l),4:rec(ev('n.no',l.i,T+41*M))});nota(x.est.maldito.M[e.i].fin==='negada','si dos dicen «¡Mentira!», no');
nota(cu({2:rec(...a,e,gala(90)),3:rec(...b),4:rec(de('hecha',e,95))}).est.maldito.M[e.i].fin==='negada'&&cu({2:rec(...a,e,gala(90)),3:rec(...b),4:rec(de('hecha',e,85))}).est.maldito.M[e.i].fin==='hecha','cuenta la hora en que se dio fe, no cuándo llegó');
/* la Gala */
e=echa(0,3,9);const R=echa(16,4,12);x=cu({2:rec(...a,e,reb),3:rec(...b,R,gala(100)),4:rec(...c,de('hecha',e),de('niega',R))});const S=x.resumen[0].escenas.filter(q=>q.j==='maldito');nota(S.map(q=>q.t).join()==='Me niego,La maldición del día'&&S[1].pts[0].join()==='3,3','la Gala enseña la que no quiso nadie y la mejor');
x=cu({2:rec(...a,reb,gala(100)),3:rec(...b,esc())}).resumen[0].escenas.filter(q=>q.j==='maldito');nota(x.length===1&&x[0].t==='¡Rebote!','y el rebote');nota(!cu({2:rec(...a,gala(50)),3:rec()}).resumen[0].escenas.length,'sin maldiciones no hay escena');
nota([e,esc(),de('hecha',e),de('niega',e),de('lista',e),de('perdona',e)].every(V.vale)&&![echa(42,3),echa(-1,3),echa('0',3),echa(0,99),echa(0,'3'),ev('maldito.echa',null,T),ev('maldito.echa',3,T),ev('maldito.escudo',1,T),ev('maldito.hecha','x',T),ev('maldito.hecha',{},T)].some(V.vale),'lo raro no entra');
const todo={2:rec(...a,e,reb),3:rec(...b,esc(),R),4:rec(...c,de('hecha',e),de('niega',R))},gira=o=>Object.fromEntries(Object.entries(o).reverse());nota(JSON.stringify(cu(todo).pts)===JSON.stringify(cu(gira(Object.fromEntries(Object.entries(todo).map(([k,v])=>[k,gira(v)])))).pts),'da igual en qué orden lleguen');
/* el reparto de cartas, tal como lo enseña la pantalla */
globalThis.U={reglas:()=>'',cara:()=>'',nom:q=>'#'+q,dib:()=>'',tapa:()=>'',esc:q=>q};const manos=(o,t)=>{const c=cu(o,t);return V.GENTE.map(q=>[...J.pantalla(c.est.maldito,c,q).matchAll(/data-a="maldito.elige" data-x="(\d+)"/g)].map(m=>+m[1]))};
const D=864e5,todos=Object.fromEntries(V.GENTE.map(q=>[q,rec()])),h0=manos(todos),h1=manos(todos,T+D),h2=manos(todos,T+2*D);
nota([h0,h1,h2].every(h=>h.every(m=>m.length===3&&m.every((k,i)=>Math.floor(k/14)===i))&&new Set(h.flat()).size===21),'cada uno ve tres cartas al día, una de cada precio, y nadie comparte carta');nota(new Set([...h0.flat(),...h1.flat()]).size===42&&V.GENTE.every((_,i)=>new Set([...h0[i],...h1[i],...h2[i]]).size===9),'nadie ve dos veces la misma en los tres días');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
