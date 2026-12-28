/* Reglas del juzgado, sin navegador.   node pruebas/viaje-juicio.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-juicio.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=50;const G=V.GENTE,J=V.deJuego('juicio'),f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),id=()=>(++n).toString(16).padStart(12,'0');
const arma=l=>{const o=Object.fromEntries(G.map(p=>[p,{}]));for(const[p,k,x,h,m=0,d=28,i=id()]of l){const e={i,k,x,t:f(d,h,m)};if(!V.vale(e))throw Error('malo '+k+JSON.stringify(x));o[p][e.i]=e}return o},cu=(l,t=f(28,21))=>V.cuenta(arma(l),'ABCDEF',t);
const D='d'.repeat(12),D2='e'.repeat(12),pi=(p,t,a,n=10,i=D,h=10,d=28)=>[p,'juicio.pide',{t,a,n,m:'Se comió mi <b>croqueta</b>'},h,0,d,i],vo=(p,v,h=11,i=D,d=28)=>[p,'juicio.voto',[i,v],h,p,d],pt=(l,p)=>cu(l).pts[p]-50;
{const l=[pi(2,2,[3]),vo(4,1),vo(5,1)];nota(pt(l,2)===0,'con dos de cinco no basta');const m=[...l,vo(6,1)];nota(pt(m,2)===10&&pt(m,3)===-10,'con tres de cinco se cumple: suma a uno y quita al otro');nota(pt([...m,vo(22,1),vo(23,1)],2)===10,'y solo una vez')}
nota(pt([pi(2,0,[]),vo(3,1),vo(4,1),vo(5,1)],2)===0&&pt([pi(2,0,[]),vo(3,1),vo(4,1),vo(5,1),vo(6,1)],2)===10,'sin nadie implicado votan seis: hacen falta cuatro, la mitad no vale');
{const l=[pi(2,1,[3,4],15),vo(5,1),vo(6,1),vo(22,1)];nota(pt(l,3)===-15&&pt(l,4)===-15&&pt(l,2)===0,'quitar a varios, sin sumar')}
nota(cu([pi(2,2,[3]),vo(2,1),vo(3,0),vo(4,1),vo(5,1)]).est.juicio.D[D].fin==='','los implicados no votan');
{const c=cu([pi(2,2,[3]),vo(4,0),vo(5,0),vo(6,0),vo(22,1),vo(23,1)]);nota(c.est.juicio.D[D].fin==='no'&&c.pts[2]===50,'con la mayoría en contra se archiva')}
nota(cu([pi(2,2,[3,4,5]),vo(6,1),vo(22,0)]).est.juicio.D[D].fin===''&&cu([pi(2,2,[3,4]),vo(5,1),vo(6,1),vo(22,0),vo(23,0)]).est.juicio.D[D].fin==='no','un empate no es más de la mitad');
{const c=cu([pi(2,2,[3]),vo(4,0,11),[4,'juicio.voto',[D,1],12],vo(5,1),vo(6,1)]);nota(c.est.juicio.D[D].fin==='si','se puede cambiar el voto mientras no esté decidido')}
{const c=cu([vo(4,1,9),pi(2,2,[3]),vo(3,1,9),vo(5,1),vo(6,1)]);nota(c.est.juicio.D[D].si===3,'un voto que llega antes que la denuncia también cuenta, si puede votar')}
{const c=cu([pi(2,2,[3]),pi(2,0,[],5,D2),pi(2,0,[],5,'f'.repeat(12),12)]);nota(Object.keys(c.est.juicio.D).length===2,'dos denuncias al día')}
nota(!cu([pi(2,2,[2])]).est.juicio.D[D]&&!cu([pi(2,2,[3],10,D,10,27)]).est.juicio.D[D],'no contra uno mismo, ni el 27');
{const c=cu([pi(2,2,[3]),[2,'juicio.retira',D,11],vo(4,1,12),vo(5,1,12),vo(6,1,12)]);nota(c.pts[2]===50&&c.est.juicio.D[D].fin==='retirada','se puede retirar')}
{const c=cu([pi(2,2,[3]),[3,'juicio.dice',[D,'Era <i>mía</i>'],11],[4,'juicio.dice',[D,'nada'],11]]),t=JSON.stringify(c.noticias);nota(Object.keys(c.est.juicio.D[D].def).join()==='3','solo se defiende quien está denunciado');nota(!t.includes('<b>croqueta')&&!t.includes('<i>'),'lo escrito no se cuela como código')}
{const c=cu([pi(2,2,[3]),vo(4,1),vo(5,1),vo(6,1)]),x=c.publicas[0];nota(x.p===2&&x.pts===10&&!/P[456]/.test(x.html),'el resultado sale a nombre de quien denunció, sin decir quién votó')}
{const g=[2,'n.gala',1,22],c=cu([pi(2,2,[3]),vo(4,1),vo(5,1),vo(6,1),g],f(28,23)),e=c.resumen[1].escenas.filter(x=>x.j==='juicio');nota(e.length===1&&e[0].pts.length===2&&e[0].html.includes('3 a 0'),'sale en la Gala');const c2=cu([pi(2,2,[3]),g,vo(4,1,10,D,29),vo(5,1,10,D,29),vo(6,1,10,D,29)],f(29,12));nota(c2.pts[2]===60&&!c2.resumen[1].escenas.length,'lo que no dé tiempo, sigue al día siguiente');
 const c3=cu([pi(2,2,[3]),g,[2,'n.gala',2,23,0,29]],f(29,23,30));nota(c3.est.juicio.D[D].fin==='nada'&&!c3.resumen[2].escenas.length,'y al acabar el viaje se archiva')}
const z={t:2,a:[3],n:10,m:'Algo pasó'};for(const x of[null,{...z,t:3},{...z,a:[]},{...z,a:[3,3]},{...z,a:[99]},{...z,n:100},{...z,n:-5},{...z,m:'no'},{...z,m:'x'.repeat(141)},{...z,a:3}])nota(!V.vale({i:D,k:'juicio.pide',x,t:1}),'no traga '+JSON.stringify(x).slice(0,60));
for(const x of[null,[D],[D,2],['x',1],[D,true]])nota(!V.vale({i:D,k:'juicio.voto',x,t:1}),'ni el voto '+JSON.stringify(x));
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
