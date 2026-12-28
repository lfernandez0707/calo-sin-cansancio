/* Reglas de La reliquia, sin navegador.   node pruebas/viaje-reliquia.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-reliquia.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const J=V.deJuego('reliquia'),f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),ID=()=>(++n).toString(16).padStart(12,'0'),G=V.GENTE;
/* cada línea: [persona, tipo, dato, hora, minuto, día] */
const arma=(...l)=>{const o=Object.fromEntries(G.map(p=>[p,{}])),ids=[];for(const[p,k,x,h,m=0,d=27]of l){const e={i:ID(),k:(k==='no'||k==='gala'||k==='un'?'n.':'reliquia.')+k,x:typeof x==='function'?x(ids):x,t:f(d,h,m)};if(!V.vale(e))throw Error('malo '+k);o[p][e.i]=e;ids.push(e.i)}return o};
const cu=(o,t=f(27,21),cod='ABCDEF')=>V.cuenta(o,cod,t),fin=(o,cod)=>{o[23].abcdefabcdef={i:'abcdefabcdef',k:'n.gala',x:0,t:f(27,22)};return cu(o,f(27,22,1),cod)},dia=c=>c.est.reliquia.dia[0],qn=o=>J.camino(cu(o).est.reliquia).q,sb=(o,p)=>J.sabe(cu(o).est.reliquia,p);
const E=[2,'empieza',0,10];
global.U={reglas:()=>'',esc:x=>x,nom:p=>'N'+p,cara:()=>'',tapa:(k,h,t)=>`{${k}}${h}`};const ve=(o,p,t)=>{const c=cu(o,t),s=c.est.reliquia;return J.pantalla(s,c,p).replace(/[0-9a-f]{12}/g,'·')+JSON.stringify(J.tarjeta(s,c,p))+c.pts[p]+JSON.stringify(c.publicas.map(({i,...x})=>x))};
{const c=cu(arma());nota(G.filter(p=>J.tarjeta(c.est.reliquia,c,p).toca).length===1,'antes de empezar le toca a una sola persona');nota(J.primero({}, {cod:'A',d:0,GENTE:G,gente:[5]})===5,'y es alguien que ya ha entrado')}
{const o=arma(E,[3,'empieza',1,10,5]);nota(qn(o)===2&&cu(o).noticias.length===1,'si dos empiezan a la vez, vale la primera')}
/* secreto */
{const a=arma(E),b=arma(E,[2,'cuela',[3,0],12]);nota(G.filter(p=>p!==2).every(p=>ve(a,p)===ve(b,p)),'colarla no cambia nada en la pantalla de nadie más, ni en quien la lleva');nota(ve(a,2)!==ve(b,2),'sí en la de quien la coló');
 const d=arma(E,[2,'cuela',[3,0],12],[3,'halla',0,13]);nota(G.filter(p=>p!==3).every(p=>ve(b,p)===ve(d,p)),'encontrarla tampoco se nota');nota(cu(d).noticias.filter(x=>x.secreta).length===2&&cu(d).publicas.length===1,'los apuntes secretos no salen en el diario');
 const c=fin(d);nota(c.publicas.length===3,'tras la Gala, sí')
 const x=ve(a,4)+ve(b,4);nota(!/colaste|La tienes/.test(x),'quien no sabe nada no ve pistas')}
/* cadena */
{const o=arma(E,[2,'cuela',[3,0],12],[3,'halla',0,13],[3,'cuela',[4,0],14]),c=fin(o),r=dia(c);nota(r.q===4&&r.colas.every(z=>z.ok&&z.n===10),'dos coladas buenas: 10 cada una');nota(r.horas.length===3&&r.horas.every(h=>h.t>=f(27,10)&&h.t<=f(27,22)),'tres horas malditas dentro del rato jugado');
 nota(r.horas.every(h=>h.p===(h.t<f(27,12)?2:h.t<f(27,14)?3:4)),'paga quien la tenía a esa hora');nota(c.d===1&&c.est.reliquia.ini===4&&J.sabe(c.est.reliquia,4).q==='tengo','al día siguiente la tiene quien se descubrió en la Gala')}
nota(JSON.stringify(dia(fin(arma(E))))===JSON.stringify(dia(fin(arma(E)))),'las horas salen iguales en todos los móviles');
{const o=arma(E,[2,'cuela',[3,0],12],[4,'cuela',[5,0],13]);nota(qn(o)===3,'quien no la tiene no puede colarla');nota(qn(arma(E,[2,'cuela',[2,0],12]))===2,'ni a sí mismo')}
{const r=dia(fin(arma(E,[2,'cuela',[3,0],12],[3,'halla',0,12,5])));nota(!r.colas[0].ok&&r.colas[0].n===0,'encontrarla antes de 10 minutos: no paga')}
/* la pillan */
{const o=arma(E,[3,'pilla',2,12]),antes=cu(o).pts[3],r=dia(fin(o));nota(r.pillas[0].n===6&&r.q===2,'pillar en el acto: 6, y se la queda quien la colaba');nota(antes===0,'no se cobra hasta la Gala');nota(!dia(fin(arma(E,[3,'pilla',4,12]))).pillas.length,'acusar en falso no paga')}
{const o=arma(E,[2,'cuela',[3,0],12],[3,'pilla',2,12,1]),r=dia(fin(o));nota(r.colas[0].no&&r.colas[0].n===0&&r.q===2&&sb(o,2).q==='tengo','si la apuntó y le pillan enseguida, se anula y vuelve a tenerla');const p=arma(E,[2,'cuela',[3,0],12],[3,'halla',0,12,1],[3,'pilla',2,12,2]);nota(qn(p)===2&&sb(p,3).q==='nada','igual si primero dijo que la había encontrado')}
{const o=arma(E,[3,'pilla',2,12],[4,'no',i=>i[1],12,5],[5,'no',i=>i[1],12,6]);nota(!dia(fin(o)).pillas.length,'dos «¡Mentira!» anulan la pillada')}
/* contradicciones y retrasos */
{const o=arma(E,[3,'halla',0,13]);nota(qn(o)===3&&sb(o,2).q==='tengo','la encuentran sin que se haya apuntado: la tiene quien la encuentra, y al otro no se le chiva');
 const p=arma(E,[3,'halla',0,13],[3,'cuela',[4,0],14],[2,'cuela',[3,0],15]),r=dia(fin(p));nota(r.q===4&&r.colas.length===2&&r.colas.every(z=>z.n===10),'si lo apunta después, cobra y la reliquia no salta hacia atrás')}
{const o=arma(E,[2,'cuela',[3,120],14]),s=cu(o).est.reliquia;nota(J.camino(s).colas[0].t===f(27,12),'«hace dos horas» cuenta desde entonces');nota(J.camino(cu(arma(E,[2,'cuela',[3,120],11])).est.reliquia).colas[0].t>f(27,10),'pero nunca antes de haberla tenido')}
{const o=arma(E,[3,'halla',0,13],[2,'cuela',[5,0],14]);nota(qn(o)===5,'si dos apuntes se contradicen, manda el último')}
/* perderla, comérsela, borrar */
{const o=arma(E,[2,'cuela',[3,0],11],[4,'fin',0,12]);nota(qn(o)===null,'si se pierde, no la tiene nadie');const r=dia(fin(o));nota(r.q===null&&r.horas.every(h=>(h.t<f(27,12))===(h.p!==null)),'y a esas horas no paga nadie');
 const p=arma(E,[4,'fin',0,12],[5,'empieza',2,13],[5,'cuela',[6,0],14]);nota(qn(p)===6&&cu(p).est.reliquia.cosa===2,'se puede empezar con otra');nota(qn(arma(E,[4,'fin',0,12],[3,'halla',0,13]))===null,'encontrar una ya dada por perdida no cuenta');
 nota(qn(arma(E,[4,'fin',0,12],[5,'no',i=>i[1],13],[6,'no',i=>i[1],13]))===2,'si era mentira que se perdió, sigue en juego')}
{const o=arma(E,[2,'cuela',[3,0],12],[2,'borra',i=>i[1],12,1]);nota(qn(o)===2&&cu(o).noticias.length===1&&sb(o,2).q==='tengo','quitar un apunte secreto lo borra del todo');nota(qn(arma(E,[2,'cuela',[3,0],12],[4,'borra',i=>i[1],12,1]))===3,'nadie borra lo de otro')}
/* límites */
{const l=[E];for(let i=0;i<5;i++)l.push([2,'cuela',[3,0],11+i],[3,'halla',0,11+i,20],[3,'cuela',[2,0],11+i,30],[2,'halla',0,11+i,45]);const r=dia(fin(arma(...l)));nota(r.colas.filter(z=>z.de===2&&z.n).length===3&&r.colas.filter(z=>z.de===2).length===5,'como mucho se cobran tres coladas al día')}
{const o=arma([2,'empieza',0,21,50]),r=dia(fin(o));nota(r.horas.length===1&&r.horas[0].t>=f(27,21,50),'si se empieza justo antes de la Gala, una sola hora');nota(!/colaste/.test(JSON.stringify(cu(o)))&&fin(arma(E)).resumen[0].escenas.some(e=>/no la ha colado nadie/.test(e.html)),'si nadie la mueve, se dice')}
{const c=cu(arma(E,[2,'cuela',[3,0],23]),f(30,12)),s=c.est.reliquia;nota(s.dia.length===2&&s.dia[0].horas.every(h=>h.t<f(28,0))&&s.dia[1].horas.every(h=>h.t>=f(28,9)&&h.t<=f(29,0))&&s.dia[1].horas.every(h=>h.p===3),'sin Gala los días pasan solos y nunca toca una hora de madrugada')}
{const o=arma([2,'empieza',0,2,0,28],[2,'cuela',[3,0],2,30,28]),c=cu(o,f(28,6));nota(dia(c).horas.length>0&&dia(c).horas.every(h=>h.t>=f(28,2)&&h.t<=f(28,5)),'quien empieza de madrugada también tiene horas');}
{const suma=(es,o)=>{const t={};for(const e of es)for(const[p,n]of e.pts)t[p]=(t[p]||0)+n;return G.every(p=>(t[p]||0)===o(p))};const l=[E];for(let i=0;i<5;i++)l.push([2,'cuela',[3,0],11+i],[3,'halla',0,11+i,20],[3,'cuela',[2,0],11+i,30],[2,'halla',0,11+i,45]);
 const c=fin(arma(...l)),es=c.resumen[0].escenas;nota(es.length===2&&(es[0].html.match(/<p>/g)||[]).length===9&&/Y 2 veces más/.test(es[0].html),'dos escenas, y el recorrido no se hace eterno');nota(suma(es,p=>c.resumen[0].hoy[p]),'los puntos de las escenas suman los del día');
 nota(es.every(e=>new Set(e.pts.map(x=>x[0])).size===e.pts.length)&&/Ahora la tiene/.test(es[1].html),'cada persona sale una vez, y se dice quién la tiene');nota(fin(arma(E,[4,'fin',0,12])).resumen[0].escenas.length===2,'también son dos si se pierde')}
nota(!cu(arma(),f(30,12)).resumen.some(r=>r.escenas.length),'sin reliquia no hay nada que contar');
{let peor=0;for(let i=0;i<300;i++){const r=dia(fin(arma(E),'C'+i));if(new Set(r.horas.map(h=>h.t)).size!==3||r.horas.some((h,k)=>k&&h.t<r.horas[k-1].t))peor++}nota(!peor,'300 sorteos: tres horas distintas y en orden')}
const ev=(k,x)=>({i:ID(),k:'reliquia.'+k,x,t:f(27,12)});nota(![ev('empieza',9),ev('empieza','0'),ev('cuela',[3,7]),ev('cuela',[0,0]),ev('cuela',null),ev('cuela',3),ev('halla',1),ev('borra',1),ev('pilla','2'),ev('pilla',0),ev('fin',2)].some(V.vale),'los datos raros no entran');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
