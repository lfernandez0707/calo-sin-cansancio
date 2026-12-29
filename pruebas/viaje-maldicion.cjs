/* Las reglas de La Maldición, sin navegador.   node pruebas/viaje-maldicion.cjs */
const V=require('../viaje-nucleo.js');/* de dónde salen los puntos para maldecir: nueve por apunte */V.juego({id:'caja',nombre:'Caja',orden:8,tipos:{da:{vale:()=>true,pasa:(s,e,c)=>{c.suma(e.p,9)}}}});require('../viaje-maldicion.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const T=Date.UTC(2026,11,27,11),M=6e4,J=V.deJuego('maldito'),CA=J.CARTAS;
const ev=(k,x,t)=>({i:(++n).toString(16).padStart(12,'0'),k,x,t}),rec=(...l)=>Object.fromEntries(l.map(e=>[e.i,e])),cu=(o,t=T+300*M)=>V.cuenta(o,'ABCDEF',t),p=(o,...a)=>cu(o,...a).pts,s=(o,...a)=>cu(o,...a).est.maldito;
const rico=(i,k=2)=>Array.from({length:k},(_,j)=>ev('caja.da',i*2+j,T+j)),echa=(c,a,m=10)=>ev('maldito.echa',{c,a},T+m*M),de=(k,e,m=30)=>ev('maldito.'+k,e.i,T+m*M),esc=(m=5)=>ev('maldito.escudo',0,T+m*M),gala=(m,d=0)=>ev('n.gala',d,T+m*M);
nota(CA.length===42&&new Set(CA.map(x=>x[0])).size===42&&CA.every(x=>x[0].length<=130&&x[1].length<=32),'42 cartas distintas, 14 de cada precio');
const a=rico(0),b=rico(1),c=rico(2),d=rico(3);let e=echa(0,3),x;
nota(p({2:rec(...a,e),3:rec(...b)})[2]===14,'echar una suave cuesta 4');nota(p({2:rec(...a,echa(20,3)),3:rec(...b)})[2]===10&&p({2:rec(...a,echa(41,3)),3:rec(...b)})[2]===6,'las otras, 8 y 12');
nota(p({2:rec(...a,e),3:rec(...b),4:rec(de('hecha',e))})[3]===21&&p({2:rec(...a,e,de('hecha',e)),3:rec(...b)})[3]===21,'la da por buena un testigo o quien la echó');
nota(p({2:rec(...a,e),3:rec(...b,de('hecha',e))})[3]===18,'uno no da fe de sí mismo');
nota(p({2:rec(...a,e),3:rec(...b),4:rec(de('hecha',e)),5:rec(de('hecha',e,31))})[3]===21,'dar fe dos veces no paga dos');
x=p({2:rec(...a,e),3:rec(...b,de('niega',e))});nota(x[3]===12&&x[2]===18,'negarse cuesta 6 y quien la echó recupera sus 4');
nota(p({2:rec(...a,e,de('niega',e)),3:rec(...b)})[3]===18,'nadie se niega por otro');
x=cu({2:rec(...a,e),3:rec(ev('caja.da',2,T),ev('maldito.escudo',0,T+M),ev('maldito.escudo',0,T+2*M)),4:rec(...c)});nota(x.pts[3]===5,'un escudo al día, a 4 puntos');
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
/* ---- normas secretas ---- */
const NO=[],src=require('fs').readFileSync(require('path').join(__dirname,'../viaje-maldicion.js'),'utf8');for(const m of src.slice(src.indexOf('const NORMAS=['),src.indexOf('const PALABRAS')).matchAll(/^  \['(\w+)','(.+?)','(.+)'\],$/gm))NO.push(m.slice(1));
nota(NO.length===78&&new Set(NO.map(x=>x[1])).size===78&&NO.every(x=>x[1].length<=100&&x[2].length<=125),'78 normas distintas');
const la=(k,a,m=10)=>ev('maldito.lanza',{k,a},T+m*M),N=(o,l,...z)=>cu(o,...z).est.maldito.N[l.i],con=(l,o={})=>({2:rec(...a,l,...o[2]||[]),3:rec(...b,...o[3]||[]),4:rec(...o[4]||[]),5:rec(...o[5]||[])});
let w=la(0,3);const f3=[de('falla',w,20),de('falla',w,25),de('falla',w,30)];
nota(p(con(w))[2]===8&&p(con(la(9,3)))[2]===8,'una maldición cuesta 10, sea la que sea');
nota(p(con(w,{4:[de('pilla',w)]}))[3]===28&&p(con(w,{4:[de('pilla',w)]}))[2]===8&&!cu(con(w,{4:[de('pilla',w)]})).est.maldito.M[w.i],'si la pilla, gana 10 y se libra');
x=cu(con(w,{4:f3}));nota(x.pts[2]===18+10&&x.est.maldito.M[w.i].a===3&&x.est.maldito.M[w.i].n===2,'con tres fallos, quien la echó recupera y gana 10, y al otro le cae un castigo fuerte');
nota(N(con(w,{4:[f3[0]],5:[de('falla',w,20.3)]}),w).fallos===1&&N(con(w,{4:[f3[0]],5:[de('falla',w,22)]}),w).fallos===2,'el mismo fallo apuntado por dos cuenta una vez');
nota(!N(con(w,{3:[de('pilla',w),de('falla',w,31)]}),w).fin&&!N(con(w,{3:[de('falla',w)]}),w).fallos,'el maldito no se juzga a sí mismo');
nota(N(con(w,{3:[de('rinde',w)]}),w).fin==='perdida'&&!N(con(w,{4:[de('rinde',w)]}),w).fin&&N(con(w,{4:[de('rinde',w,75)]}),w).fin==='perdida','se rinde él, o cualquiera cuando pasa la hora');
nota(N(con(w,{4:[de('pilla',w,75)]}),w).fin==='pillada'&&!N(con(w,{4:[de('pilla',w,85)]}),w).fin&&!N(con(w,{4:[de('falla',w,75)]}),w).fallos,'diez minutos de margen para apuntar que la pilló');
const pi=de('pilla',w);nota(!N(con(w,{4:[pi],2:[ev('n.no',pi.i,T+40*M)],5:[ev('n.no',pi.i,T+41*M)]}),w).fin,'con dos «¡Mentira!» sigue en marcha');
let w2=la(1,4,20);nota(!N(con(w,{3:[w2]}),w2)&&p(con(w,{3:[w2]}))[3]===18,'solo una a la vez, y la que llega segunda no cuesta');
w2=la(1,4,80);x=cu(con(w,{3:[w2]}));nota(x.est.maldito.N[w.i].fin==='perdida'&&!x.est.maldito.N[w2.i].fin,'si la anterior se quedó sin acabar, se cierra al echar otra');
w2=la(1,3,40);nota(!N(con(w,{4:[...c,de('pilla',w),w2]}),w2),'nadie recibe dos al día');w2=la(0,4,40);nota(!N(con(w,{4:[de('pilla',w)],5:[...d,w2]}),w2),'una norma no se repite: ya la saben');
const w4=la(1,4,40);nota(!N(con(w,{4:[de('pilla',w)],2:[w4]}),w4)&&!!N(con(w,{4:[de('pilla',w)],5:[...d,w4]}),w4),'una echada al día por persona');
nota(!cu({2:rec(...a,w),3:rec(...b)}).est.maldito.N[w.i],'hacen falta tres personas');
x=cu(con(w,{2:[ev('maldito.chiva',{i:w.i,p:4},T+20*M)],4:c}));nota(x.pts[4]===12&&x.pts[2]===18&&x.est.maldito.N[w.i].fin==='chivada','el chivato paga 6 y se deshace');nota(!N(con(w,{4:[ev('maldito.chiva',{i:w.i,p:5},T+20*M)]}),w).fin&&!N(con(w,{2:[ev('maldito.chiva',{i:w.i,p:3},T+20*M)]}),w).fin,'solo acusa quien la echó, y no al maldito');
/* escudo */
const bl=r=>{for(;;){const e=la(0,3);if((V.sorteo('ABCDEF'+e.i,3)===0)===r)return e}},w6=bl(false),w7=bl(true);x=cu(con(w6,{3:[esc()]}));nota(x.pts[2]===8&&!x.est.maldito.N[w6.i]&&!x.est.maldito.M[w6.i],'el escudo la para');x=cu(con(w7,{3:[esc()]}));nota(x.est.maldito.M[w7.i].a===2&&x.est.maldito.M[w7.i].rebote,'si rebota, el castigo es para quien la echó');
/* castigos */
nota(p(con(w,{4:[...f3,de('hecha',w,40)]}))[3]===26&&p(con(w,{4:f3,3:[de('niega',w,40)]}))[3]===3&&p(con(w,{4:f3,3:[de('niega',w,40)]}))[2]===28,'cumplirlo da 8 y negarse quita 15');
const pas=(a,m=40)=>ev('maldito.pasala',{i:w.i,a},T+m*M);x=cu(con(w,{4:f3,3:[pas(5)]}));nota(x.pts[3]===8&&x.est.maldito.M[w.i].a===5,'pasarlo cuesta 10');x=cu(con(w,{4:f3,3:[pas(5)],5:[...d,pas(4,41)]}));nota(x.est.maldito.M[w.i].a===5&&x.pts[5]===18,'y no se puede volver a pasar');
nota(p(con(w,{4:[...f3],3:[de('niega',w,40),la(1,4,50)]}))[3]===3,'quien se niega ya no maldice ese día');
/* lengua */
const at=ev('maldito.ata',{a:3,w:0},T+10*M),cae=(m,q)=>de('cae',at,m);x=cu(con(at,{4:[cae(11),cae(12)],5:[cae(12.05)],3:[cae(14)]}));nota(x.pts[2]===18-10+4&&x.pts[3]===14&&x.est.maldito.L[at.i].n===2,'cada palabra pasa 2 puntos, y la misma no cuenta dos veces');
nota(p(con(at,{4:[cae(75)]}))[3]===18,'pasada la hora, no');nota(p(con(at,{4:Array.from({length:14},(_,i)=>cae(11+i))}))[3]===0&&p(con(at,{4:Array.from({length:14},(_,i)=>cae(11+i))}))[2]===8+18,'nunca se cobra más de lo que hay');
x=cu(con(at,{3:c,4:Array.from({length:14},(_,i)=>cae(11+i))}));nota(x.pts[3]===x.pts[2]-28+16&&x.est.maldito.L[at.i].n===10,'diez veces como mucho');
/* fin del día */
x=cu(con(w,{5:[gala(40)]}));nota(x.est.maldito.N[w.i].fin==='nada'&&x.pts[2]===18+10,'si llega la Gala a mitad, se devuelve');x=cu(con(w,{5:[gala(90)]}));nota(x.est.maldito.N[w.i].fin==='perdida'&&!x.est.maldito.M[w.i]&&x.pts[2]===28+10,'si ya había pasado la hora, la pierde, pero sin castigo');
x=cu(con(w,{4:[...f3,de('hecha',w,40),gala(100)]}));const Z=x.resumen[0].escenas.filter(q=>q.j==='maldito');nota(Z.length===2&&Z[1].t==='Lo sabíais todos menos uno'&&Z[1].html.includes('Una vez cabe'),'la Gala enseña el castigo y destapa la norma');
nota(!x.noticias.some(q=>q.k==='maldito.lanza'&&/Una vez cabe/.test(q.html))&&!J.tarjeta(cu(con(w)).est.maldito,cu(con(w)),3).x.includes('Una vez'),'el maldito no puede leer la norma por ahí');
nota([w,at,pas(5),de('visto',w),de('cae',w)].every(V.vale)&&![la(78,3),ev('maldito.lanza',{k:-1,a:3},T),ev('maldito.lanza',{k:-1,a:3,x:'corta'},T),ev('maldito.lanza',{k:-1,a:3,x:'x'.repeat(141)},T),ev('maldito.lanza',{k:-1,a:3,x:'una norma larga',y:7},T),la(-1,3),la('0',3),la(0,9),ev('maldito.lanza',null,T),ev('maldito.ata',{a:3,w:99},T),ev('maldito.pasala',{i:'x',a:3},T),ev('maldito.chiva',{i:w.i,p:'4'},T),ev('maldito.falla',3,T)].some(V.vale),'lo raro tampoco entra aquí');
{const t=con(w,{4:[...f3],3:[pas(5)],5:[de('hecha',w,50)]});nota(JSON.stringify(cu(t).pts)===JSON.stringify(cu(gira(Object.fromEntries(Object.entries(t).map(([k,v])=>[k,gira(v)])))).pts),'da igual en qué orden lleguen, también con normas')}
/* precios nuevos desde el 28 a mediodía; lo de antes, a su precio */
{const H=Date.UTC(2026,11,28,11),v=(k,x,t,cajas)=>{const g=Array.from({length:cajas},(_,j)=>ev('caja.da',j,T+j)),r=m=>V.cuenta({2:rec(...g,...m),3:rec(),4:rec()},'ABCDEF',H+9*M).pts[2];return r([])-r([ev(k,x,t)])};
 for(const[k,x,y,z]of[['maldito.lanza',{k:0,a:3},10,30],['maldito.escudo',0,4,20],['maldito.ata',{a:3,w:0},10,15]])nota(v(k,x,H-M,9)===y&&v(k,x,H+M,9)===z,`${k}: ${y} antes del cambio y ${z} después`);
 nota(v('maldito.escudo',0,H+M,0)===0&&v('maldito.ata',{a:3,w:0},H+M,0)===0,'sin llegar al precio nuevo no se compra')}
/* desde REPITE se puede echar más de una al día; recibir, una */
{const H=+new Function('return '+src.match(/REPITE=(Date\.UTC\([^)]*\))/)[1])(),q=(k,x,m)=>ev('maldito.'+k,x,H+m*M),g=()=>Array.from({length:9},(_,j)=>ev('caja.da',j,T+j)),hay=(m0,a)=>{const w=q('lanza',{k:4,a:3},m0),z=q('lanza',{k:5,a},m0+20);return!!V.cuenta({2:rec(...g(),w,z),3:rec(...g()),4:rec(...g(),q('pilla',w.i,m0+10)),5:rec(...g())},'ABCDEF',H+(m0+21)*M).est.maldito.N[z.i]};
 nota(!hay(-30,5)&&hay(1,5)&&!hay(1,3),'quien maldice puede volver a maldecir el mismo día, pero no a la misma víctima')}
/* desde SEGUIDA, a la misma persona se le puede repetir, pero no dos seguidas */
{const H=+new Function('return '+src.match(/SEGUIDA=(Date\.UTC\([^)]*\))/)[1])(),q=(k,x,m)=>ev('maldito.'+k,x,H+m*M),g=()=>Array.from({length:16},(_,j)=>ev('caja.da',j,T+j)),van=(l,m0=1)=>{const w=l.map((a,i)=>q('lanza',{k:4+i,a},m0+i*20)),N=V.cuenta({2:rec(...g(),...w),3:rec(...g()),4:rec(...g(),...w.map((e,i)=>q('pilla',e.i,m0+i*20+10))),5:rec(...g())},'ABCDEF',H+(m0+l.length*20)*M).est.maldito.N;return w.map(e=>N[e.i]?1:0).join('')};
 nota(van([3,3])==='10','no se maldice dos veces seguidas a la misma persona');nota(van([3,5,3])==='111','con otra en medio, sí, el mismo día');nota(van([3,5,3],-42)==='110','lo de antes del cambio sigue igual');nota(van([3],-20)==='1'&&van([3,3],-20)==='10','y la última de antes también cuenta')}
/* la de Elena del 28, quitada como si nunca se hubiera echado */
{const R=Date.UTC(2026,11,28,17,44),q=(k,x,m)=>ev('maldito.'+k,x,R+m*M),g=()=>Array.from({length:16},(_,j)=>ev('caja.da',j,T+j)),de=(l,z=[])=>V.cuenta({3:rec(...g(),...l),4:rec(...g(),...z),6:rec(...g())},'ABCDEF',R+90*M),w=q('lanza',{k:6,a:6},-10),n0=de([]),x=de([w],[q('pilla',w.i,-5),q('rinde',w.i,70)]),b=q('lanza',{k:5,a:6},2),y=q('lanza',{k:5,a:4},-10);
 nota(JSON.stringify(x.pts)===JSON.stringify(n0.pts)&&!Object.keys(x.est.maldito.N).length&&!Object.keys(x.est.maldito.M).length&&x.noticias.length===n0.noticias.length,'la de Elena desaparece entera, con sus puntos');
 nota(!!de([w,b]).est.maldito.N[b.i]&&!!de([y]).est.maldito.N[y.i],'y después se la puede maldecir; las de otros siguen')}
/* desde CHIVO, al chivato le cae la maldición con otra norma */
{const H=+new Function('return '+src.match(/CHIVO=(Date\.UTC\([^)]*\))/)[1])(),q=(k,x,m)=>ev('maldito.'+k,x,H+m*M),g=()=>Array.from({length:16},(_,j)=>ev('caja.da',j,T+j)),de=(m,l)=>V.cuenta({2:rec(...g(),...l[2]||[]),3:rec(...g(),...l[3]||[]),4:rec(...g(),...l[4]||[]),5:rec(...g(),...l[5]||[])},'ABCDEF',H+m*M),n0=de(1,{}).pts,w=q('lanza',{k:12,a:3},1),z=q('chiva',{i:w.i,p:4},20);let x=de(21,{2:[w,z]}),N=x.est.maldito.N;
 nota(N[w.i].fin==='chivada'&&N[z.i].a===4&&N[z.i].k!==12&&N[z.i].fin===''&&N[z.i].t===z.t,'al chivato le cae otra, con la hora entera');nota(x.pts[3]===n0[3]&&x.pts[4]===n0[4]&&x.pts[2]===n0[2]-30,'la víctima se libra y nadie paga de más');
 x=de(90,{2:[w,z],5:[q('rinde',z.i,81)]});nota(x.pts[4]===n0[4]-20&&x.pts[2]===n0[2]+20&&!!x.est.maldito.M[z.i],'si no la pilla, pierde 20 y castigo, como cualquiera');x=de(40,{2:[w,z],3:[q('pilla',z.i,30)]});nota(x.pts[4]===n0[4]+10&&x.pts[2]===n0[2]-20,'y puede pillarla');
 nota(!de(40,{2:[w],5:[q('chiva',{i:w.i,p:4},20)]}).est.maldito.N[w.i].fin,'solo lo señala quien la echó')}
/* ocultar la norma a más gente */
{const w=o=>ev('maldito.lanza',{k:12,a:3,...o},T+10*M),N=e=>cu(con(e)).est.maldito.N[e.i];let e=w({o:[4,4,3,2,9]});nota(!V.vale(e)&&!V.vale(w({o:4}))&&!V.vale(w({o:['4']}))&&V.vale(w({o:[]})),'solo se le oculta a gente de verdad');
 e=w({o:[4,4,3,2]});const x=cu(con(e)),n=N(e);nota(JSON.stringify(n.o)==='[4]','sin repetir, y ni a la víctima ni a quien la echa');nota(N(w({o:[4,5]})).o.length===cu(con(w())).gente.length-3,'siempre queda un cómplice');
 nota(JSON.stringify(x.pts)===JSON.stringify(cu(con(w())).pts),'no cambia los puntos');
 const U0=global.U;global.U={nom:p=>'N'+p,cara:()=>'',dib:()=>'',tapa:(k,h)=>h,reglas:()=>'',esc:x=>x};const h=q=>J.pantalla(x.est.maldito,x,q),t=q=>J.tarjeta(x.est.maldito,x,q),sec='Que haya una sola persona';x.est.maldito.N[e.i].t=Date.now();let a=[4,5,3].map(h),b=t(4);global.U=U0;
 nota(!a[0].includes(sec)&&!a[0].includes('maldito.pilla')&&!a[0].includes('maldito.mira')&&a[0].includes('tampoco te lo cuentan'),'a quien se la ocultan no le sale la norma ni el botón de pillada');nota(/maldito\.(mira|pilla)/.test(a[1])&&a[1].includes('Tampoco la sabe N4')&&a[2].includes('Tampoco sabe la norma: N4'),'los demás saben a quién no contárselo');nota(!b.toca,'y no le avisa de que mire la norma')}
/* escribir la propia */
{const w=ev('maldito.lanza',{k:-1,a:3,x:'Cuando <b>bebe</b>, todos tosen',y:'¿Y esa "tos"?'},T+10*M),w2=ev('maldito.lanza',{k:-1,a:4,x:'Otra norma inventada'},T+40*M);x=cu(con(w,{4:[...c,de('pilla',w)],5:[...d,w2]}));const N=x.est.maldito.N;
 nota(N[w.i].fin==='pillada'&&N[w2.i]&&N[w2.i].y==='','se puede escribir la propia, y más de una');nota(!JSON.stringify(x.noticias).includes('<b>bebe')&&JSON.stringify(x.noticias).includes('todos tosen'),'lo escrito sale al acabar, sin colar código');nota(V.vale(ev('maldito.lanza',{k:-1,a:3,x:'ñ'.repeat(140),y:'"'.repeat(100)},T)),'cabe la más larga')}
/* las cuentas nuevas */
{const H=+new Function('return '+src.match(/NUEVO=(Date\.UTC\([^)]*\))/)[1])(),q=(k,x,m)=>ev('maldito.'+k,x,H+m*M),g=(k=4)=>Array.from({length:k},(_,j)=>ev('caja.da',n+j,T+j)),B=(m,l)=>V.cuenta({2:rec(...g(),...l[2]||[]),3:rec(...g(),...l[3]||[]),4:rec(...g(),...l[4]||[]),5:rec(...g(),...l[5]||[])},'ABCDEF',H+m*M),F=r=>{for(;;){const e=q('lanza',{k:0,a:3},1);if((V.sorteo('ABCDEF'+e.i,3)===0)===r)return e}};let w=q('lanza',{k:0,a:3},1);/* 36 de la caja y 10 del 27, que empatan todos */
 let x=B(5,{2:[w]});nota(x.pts[2]===16,'nuevas: echarla cuesta 30');
 x=B(30,{2:[w],4:[q('pilla',w.i,20)]});nota(x.pts[2]===26&&x.pts[3]===56,'si la pilla, +10, y quien la echó recupera 10');
 x=B(30,{2:[w],3:[q('rinde',w.i,20)]});nota(x.pts[2]===66&&x.pts[3]===26,'si no la pilla, pierde 20, y quien la echó gana 20');
 nota(B(40,{2:[w],3:[q('rinde',w.i,20)],4:[q('hecha',w.i,30)]}).pts[3]===36&&B(40,{2:[w],3:[q('rinde',w.i,20),q('niega',w.i,30)]}).pts[3]===11,'cumplir el castigo devuelve 10; negarse quita otros 15');
 nota(!B(30,{2:[w],4:[5,10,15,20].map(m=>q('falla',w.i,m))}).est.maldito.N[w.i].fin,'sin límite de intentos');
 x=B(30,{2:[w=F(false)],3:[q('escudo',0,.5)]});nota(x.pts[3]===26&&x.pts[2]===16,'el escudo cuesta 20, para una sin dar puntos, y quien la echó pierde los 30');
 x=B(30,{2:[w=F(true)],3:[q('escudo',0,.5)]});nota(x.est.maldito.M[w.i].a===2&&x.pts[3]===26,'si rebota, tampoco da puntos, y el castigo es para quien la echó');
 w=q('lanza',{k:0,a:3},1);const o=m=>q('lanza',{k:1,a:5},m),hay=(m,l,z)=>!!B(m+1,{2:[w],...l,4:[...l[4]||[],z=o(m)]}).est.maldito.N[z.i];
 nota(!hay(30,{})&&hay(62,{}),'una sola persona maldita: hasta que pasa la hora no se puede echar otra');
 nota(!hay(30,{3:[q('rinde',w.i,20)]})&&hay(30,{3:[q('rinde',w.i,20)],5:[q('hecha',w.i,25)]})&&hay(62,{3:[q('rinde',w.i,20)]}),'con el castigo pendiente tampoco; al cumplirlo o pasar la hora, sí');
 nota(hay(30,{5:[q('pilla',w.i,20)]}),'si la pilla, queda libre en el momento');
 const at=q('ata',{a:3,w:0},1);x=B(30,{2:[at],4:[1,2,3,4,5,6].map(i=>q('cae',at.i,1+i))});nota(x.pts[2]===46-15+18&&x.pts[3]===28,'lengua atada: 3 por palabra; con seis ya se gana');
 x=B(24*60,{3:[q('escudo',0,1)],2:[ev('n.gala',1,H+300*M)]});nota(x.d===2&&x.est.maldito.escudo[3]===1,'el escudo sin gastar pasa al 29')}
{const t=+new Function('return '+src.match(/BAJA=(Date\.UTC\([^)]*\))/)[1])(),f=m=>V.cuenta({2:rec(...Array.from({length:4},(_,j)=>ev('caja.da',j,T+j)),ev('maldito.escudo',0,t+m*M)),3:rec()},'ABCDEF',t+9*M).movs.find(x=>x.que==='Escudo').n;nota(f(-1)===-20&&f(1)===-15,'el escudo baja de 20 a 15')}
nota(CA.filter(x=>x[0].includes('quien te ha maldecido')).length===5&&!CA.some(x=>/\botro\b|diga el grupo/.test(x[0].replace('cuenta otro',''))),'los castigos con otra persona son con quien echó la maldición');
{const pinta=(de,a,pas)=>{const U0=global.U;global.U={nom:p=>'N'+p,cara:()=>'',dib:()=>'',tapa:(k,h)=>h,reglas:()=>'',esc:x=>x};const m={i:'x',k:30,n:2,de,a,pasado:pas,castigo:true,nu:true,fin:'',d:1,t:0,hasta:0},c=cu({2:rec(...a_),3:rec(),4:rec()},Date.UTC(2026,11,28,17));c.est.maldito.M={x:m};const h=q=>J.pantalla(c.est.maldito,c,q);const o=[h(a),h(de===a?pas:de)];global.U=U0;return o},a_=[ev('caja.da',0,T)];
 let h=pinta(2,3);nota(h[0].includes('mayordomo de N2')&&h[1].includes('Este castigo es contigo'),'sale el nombre de quien la echó, y a esa persona se le avisa');h=pinta(2,2,3);nota(h[0].includes('mayordomo de N3'),'si se lo pasan a quien la echó, es con quien se lo pasó')}
{const H=+new Function('return '+src.match(/ELIGE=(Date\.UTC\([^)]*\))/)[1])(),q=(k,x,m)=>ev('maldito.'+k,x,H+m*M),g=()=>Array.from({length:4},(_,j)=>ev('caja.da',j,T+j)),B=(m,l)=>V.cuenta({2:rec(...g(),...l[2]||[]),3:rec(...g(),...l[3]||[]),4:rec(...g(),...l[4]||[])},'ABCDEF',H+m*M).est.maldito,w=q('lanza',{k:4,a:3},1),fin=q('rinde',w.i,5),m0=B(6,{2:[w],3:[fin]}).M[w.i];
 nota(m0.ops.length===3&&new Set(m0.ops).size===3&&m0.k===m0.ops[0],'tres castigos distintos para escoger');const e=k=>q('pena',{i:w.i,k},8),o=m0.ops[2];
 const u=B(9,{2:[w,e(o)],3:[fin]});nota(u.M[w.i].k===o&&u.usadas[o]&&!u.usadas[m0.ops[0]],'vale el que escoge quien la echó');
 nota(B(9,{2:[w],3:[fin,e(o)]}).M[w.i].k===m0.k&&B(9,{2:[w],3:[fin],4:[e(o)]}).M[w.i].k===m0.k,'no lo escoge nadie más');
 nota(B(30,{2:[w,q('pena',{i:w.i,k:o},16)],3:[fin]}).M[w.i].k===m0.k,'a los diez minutos se queda el primero');nota(B(30,{2:[w,e(o),q('pena',{i:w.i,k:m0.ops[1]},9)],3:[fin]}).M[w.i].k===o,'y no se cambia dos veces');
 const n=new Set;for(let i=0;i<400;i++){const w=q('lanza',{k:4,a:3},1);B(6,{2:[w],3:[q('rinde',w.i,5)]}).M[w.i].ops.forEach(k=>n.add(k))}nota(n.size===42,'salen los 42');
 nota(![{i:'x',k:1},{i:w.i,k:42},{i:w.i,k:'1'},null].some(x=>V.vale(q('pena',x,1))),'lo raro no entra')}
/* cambiarla por otra y ponerla en pausa (29) */
{const H=Date.UTC(2026,11,29,12),q=(k,x,m)=>ev('maldito.'+k,x,H+m*M),g=()=>Array.from({length:9},(_,j)=>ev('caja.da',j,H-9e5+j)),w=q('lanza',{k:44,a:3},0),de=(o,t)=>V.cuenta({2:rec(...g(),w,...o[2]||[]),3:rec(...g(),...o[3]||[]),4:rec(...g(),...o[4]||[]),5:rec(...g(),...o[5]||[])},'ABCDEF',H+t*M),N=(o,t)=>de(o,t).est.maldito.N[w.i];
 const ca=(k,m,z={})=>q('cambia',{i:w.i,k,...z},m),pa=m=>q('pausa',w.i,m),si=m=>q('sigue',w.i,m),rin=m=>q('rinde',w.i,m),pi=m=>q('pilla',w.i,m);
 let m=N({2:[ca(50,40)],4:[q('visto',w.i,5)]},41);nota(m.k===50&&m.a===3&&m.t===H+40*M&&!m.visto[4]&&m.visto[2],'cambiarla: otra norma, la misma víctima, la hora entera y a mirar otra vez');
 const antes=de({},41).pts[2];nota(de({2:[ca(50,40)]},41).pts[2]===antes,'y no se paga');nota(de({2:[ca(50,40)]},41).est.maldito.normas[44]===1,'la de antes no vuelve a salir');
 nota(N({4:[ca(50,40)]},41).k===44&&N({3:[ca(50,40)]},41).k===44&&N({2:[ca(44,40)]},41).cam===undefined&&N({2:[ca(50,61)]},62).k===44,'solo quien la echó, por una sin usar y antes de la hora');
 nota(N({2:[ca(50,40)],4:[rin(70)]},71).fin===''&&N({2:[ca(50,40)],4:[rin(101)]},102).fin==='perdida','la hora cuenta desde el cambio');
 m=N({2:[ca(-1,40,{x:'Una norma <b>mía</b>',y:'pista'})]},41);nota(m.k===-1&&!/<b>/.test(J.tarjeta(de({2:[ca(-1,40,{x:'Una norma <b>mía</b>'})]},41).est.maldito,de({},41),4).x)&&N({2:[ca(-1,40,{x:'Una norma mía'}),ca(50,41)]},42).x===undefined,'se puede cambiar por una escrita, y de vuelta');
 nota(N({4:[pa(20),rin(90)]},91).fin===''&&N({4:[pa(20)],3:[si(80)],5:[rin(110)]},111).fin===''&&N({4:[pa(20)],3:[si(80)],5:[rin(121)]},122).fin==='perdida','en pausa no se acaba la hora, y luego quedan los cuarenta minutos que quedaban');
 nota(!N({3:[pa(20)]},21).pau&&!N({4:[pa(61)]},62).pau&&N({4:[pa(20)],5:[pa(30)]},31).pau===H+20*M,'la víctima no la para, ni se para pasada la hora, ni dos veces');
 nota(N({4:[pa(20),pi(200)]},201).fin==='pillada'&&N({4:[pa(20)],3:[rin(30)]},31).fin==='perdida','en pausa también se puede pillar o rendirse');
 m=N({4:[pa(20)],2:[ca(50,30)],5:[si(90)]},91);nota(m.t===H+90*M&&!m.pau,'cambiarla en pausa deja la hora entera al seguir');
 const x=(k,a,t)=>q('lanza',{k,a},t);nota(Object.keys(de({4:[pa(20)],5:[x(51,4,100)]},101).est.maldito.N).length===1,'en pausa no se maldice a nadie más');
 nota(Object.values(de({4:[pa(20)]},21).est.maldito.N)[0].pau>0&&/pausa/.test(J.tarjeta(de({4:[pa(20)]},21).est.maldito,de({4:[pa(20)]},21),5).x),'la tarjeta dice que está en pausa');
 m=de({4:[pa(20),ev('n.gala',2,H+200*M)]},201);nota(m.est.maldito.N[w.i].fin==='nada','si llega la Gala en pausa, se devuelve');
 nota(![ca(999,1),ca(-1,1),q('cambia',{k:1},1),q('cambia',null,1),q('pausa',0,1),q('sigue','x',1)].some(V.vale),'lo raro no entra en cambiar ni en pausar')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
