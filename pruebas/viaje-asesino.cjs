/* Reglas de El asesino, sin navegador.   node pruebas/viaje-asesino.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-asesino.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const J=V.deJuego('asesino'),G=V.GENTE,f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),ID=()=>(++n).toString(16).padStart(12,'0');
const nuevo=()=>Object.fromEntries(G.map(p=>[p,{}])),pon=(o,p,k,x,t)=>{const e={i:ID(),k:k[1]==='.'?k:'asesino.'+k,x,t};if(!V.vale(e))throw Error('malo '+k+JSON.stringify(x));o[p][e.i]=e;return e.i},cu=(o,t=f(27,21))=>V.cuenta(o,'ABCDEF',t),ro=(o,t)=>{const c=cu(o,t);return J.ronda(c.est.asesino,c.cod)};
const empieza=(l=G)=>{const o=nuevo(),r=pon(o,l[0],'empieza',l,f(27,10));return{o,r}},gala=o=>{pon(o,2,'n.gala',0,f(27,22));return cu(o,f(27,22,1))},pts=c=>G.map(p=>c.pts[p]);
{const{o}=empieza(),r=ro(o);let p=r.l[0],vistos=[];for(let i=0;i<7;i++){vistos.push(p);p=r.mi[p].v}nota(new Set(vistos).size===7&&p===r.l[0],'un solo círculo con los siete');nota(new Set(G.map(p=>r.mi[p].o)).size===7,'siete objetos distintos');
 pon(o,3,'empieza',[3,4,5],f(27,10,5));nota(ro(o).l.length===7,'si dos empiezan a la vez, vale la primera')}
{const o=nuevo();delete o[23];pon(o,2,'empieza',[2,3,4],f(27,10));const a=JSON.stringify(ro(o));o[23]={};nota(JSON.stringify(ro(o))===a,'si entra alguien después, el círculo no cambia')}
/* matar y heredar */
{const{o,r}=empieza(),R=ro(o),[a,b,c,d]=R.l;pon(o,a,'mata',[r,c],f(27,11));nota(ro(o).muertes.length===0,'no se puede matar a quien no es tu víctima');
 pon(o,a,'mata',[r,b],f(27,12));let q=ro(o);nota(!q.vivo(b)&&q.mi[a].v===c&&q.mi[a].o===R.mi[b].o,'quien mata hereda la víctima y el objeto');pon(o,b,'muere',[r],f(27,12,1));pon(o,b,'mata',[r,c],f(27,12,2));nota(ro(o).muertes.length===1,'apuntarlo los dos cuenta una vez, y un muerto no mata');
 nota(pts(cu(o)).every(x=>!x)&&!cu(o).publicas.some(x=>x.p===a&&/mató/.test(x.html)),'antes de la Gala no se sabe quién ha sido, ni por los puntos');
 pon(o,c,'mata',[r,d],f(27,11,30));q=ro(o);nota(q.mi[a].v===R.l[4]||q.mi[a].v===c,'un apunte que llega tarde no rompe el círculo');nota(q.vivos.length===5&&q.mi[a].v===c&&q.mi[c].v===R.l[4],'y se coloca a su hora')}
{const{o,r}=empieza(),[a,b,c]=ro(o).l;pon(o,b,'mata',[r,c],f(27,11));pon(o,a,'mata',[r,b],f(27,12));const q=ro(o);nota(q.mi[a].v===q.l[3]&&q.vivos.length===5,'se hereda la víctima que tuviera entonces, no la del principio')}
/* lo dice quien muere, y se niega */
{const{o,r}=empieza(),[a,b,c]=ro(o).l;pon(o,b,'muere',[r],f(27,12));let q=ro(o);nota(q.muertes[0].p===a&&q.mi[a].v===c,'si lo apunta quien muere, la muerte es de quien le perseguía');nota(!JSON.stringify(cu(o).publicas).includes('P'+a+'<'),'y el diario no lo descubre');
 pon(o,b,'niega',[r],f(27,12,5));q=ro(o);nota(q.vivos.length===7&&q.mi[a].v===b,'«sigo en pie» deshace la muerte');pon(o,a,'mata',[r,b],f(27,13));nota(!ro(o).vivo(b),'y se le puede volver a matar');nota(!V.vale({i:ID(),k:'asesino.niega',x:0,t:1}),'negar pide la ronda')}
{const{o,r}=empieza(),[a,b,c]=ro(o).l;pon(o,a,'niega',[r],f(27,11));nota(!cu(o).noticias.some(x=>/sigue/.test(x.html)),'quien está en pie no niega nada')}
/* cambio */
{const{o,r}=empieza(),R=ro(o),a=R.l[0];pon(o,a,'cambia',[r,29],f(27,11));pon(o,a,'cambia',[r,28],f(27,11,1));const q=ro(o);nota(q.mi[a].o===29&&q.mi[a].v===R.mi[a].v,'el objeto se cambia una vez, con la misma víctima')}
/* final */
{const{o,r}=empieza([2,3,4]),[a,b,c]=ro(o).l;pon(o,a,'mata',[r,b],f(27,12));pon(o,a,'mata',[r,c],f(27,13));nota(ro(o).fin&&ro(o).vivos[0]===a,'queda uno: se acaba la ronda');pon(o,a,'mata',[r,a],f(27,14));nota(ro(o).vivos.length===1,'nadie se mata a sí mismo');pon(o,b,'empieza',[2,3,4],f(27,15));nota(ro(o).fin,'solo una ronda al día');
 const g=gala(o);nota(g.pts[a]===10+10+15+10&&g.pts[b]===0,'dos muertes y último en pie: 35, más el Cuñado del Día');nota(!g.est.asesino.r&&g.resumen[0].escenas.length===2&&g.publicas.some(x=>/mató/.test(x.html)),'la Gala lo cuenta y deja sitio a la ronda siguiente');
 pon(o,b,'mata',[r,c],f(28,12));pon(o,b,'empieza',[2,3,4,5],f(28,13));nota(ro(o,f(28,14)).l.length===4&&ro(o,f(28,14)).vivos.length===4,'al día siguiente, otra ronda; lo de la de ayer no cuenta')}
{const{o,r}=empieza(),[a,b,c,d]=ro(o).l;pon(o,a,'mata',[r,b],f(27,12));pon(o,c,'mata',[r,d],f(27,13));const g=gala(o),x=g.est.asesino.dia[0];nota(x.gana.length===2&&x.premio.every(z=>z[1]===15)&&g.resumen[0].escenas.some(e=>/iba a matar/.test(e.html)),'si quedan varios, cobran los que más han matado')}
{const g=gala(empieza().o);nota(pts(g).every(x=>!x)&&/Ni una sola/.test(g.resumen[0].escenas[0].html),'sin muertes no cobra nadie');nota(!gala(nuevo()).resumen[0].escenas.length,'sin ronda no hay nada que contar')}
/* al azar: siempre acaba con una sola persona y las cuentas dan lo mismo al repetirlas */
{let ok=true;for(let i=0;i<60;i++){const{o,r}=empieza();for(let k=0;k<6;k++){const q=ro(o),p=q.vivos[V.sorteo(i+'/'+k,q.vivos.length)];k%2?pon(o,q.mi[p].v,'muere',[r],f(27,11+k)):pon(o,p,'mata',[r,q.mi[p].v],f(27,11+k))}const q=ro(o);if(!q.fin||q.muertes.length!==6||JSON.stringify(q)!==JSON.stringify(ro(Object.fromEntries(Object.entries(o).reverse()))))ok=false}nota(ok,'60 rondas al azar acaban bien')}
const ev=(k,x)=>({i:ID(),k:'asesino.'+k,x,t:f(27,12)}),r0='00000000000a';nota(![ev('empieza',[2,3]),ev('empieza',[2,2,3]),ev('empieza',[0,2,3]),ev('empieza','234'),ev('mata',[r0,0]),ev('mata',[3,3]),ev('mata',null),ev('muere',0),ev('muere',['<b>']),ev('cambia',[r0,99]),ev('cambia',[r0,'1'])].some(V.vale),'los datos raros no entran');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
