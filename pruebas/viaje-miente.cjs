/* El Cuñado Miente: reglas, casos límite e historias.   node pruebas/viaje-miente.cjs */
const V=require('../viaje-nucleo.js');globalThis.U={nom:p=>'P'+p};require('../viaje-miente.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const J=V.deJuego('miente'),H=J.HISTORIAS,G=V.GENTE,COD='ABCDEF',T0=Date.UTC(2026,11,27,10),M=6e4,f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m);
const ev=(k,x,t)=>({i:(++n).toString(16).padStart(12,'0'),k:'miente.'+k,x,t}),gala=(d,t)=>({...ev('x',d,t),k:'n.gala'}),rec=(...l)=>Object.fromEntries(l.map(e=>[e.i,e])),cu=(o,t=T0+60*M)=>V.cuenta({2:{},3:{},4:{},5:{},...o},COD,t),op=p=>J.opciones(J.nuevo(),COD,p),R=c=>c.est.miente.orden.map(i=>c.est.miente.r[i]);
/* ---- las historias ---- */
const si=H.filter(h=>h[1]===1),no=H.filter(h=>h[1]===0),media=(l,g)=>l.reduce((a,h)=>a+g(h),0)/l.length,cerca=(g,tol,x)=>{const a=media(si,g),b=media(no,g);nota(Math.abs(a-b)/Math.max(a,b)<=tol,`${x}: ${a.toFixed(1)} las reales y ${b.toFixed(1)} las inventadas`)},frases=t=>t.split(/(?<=[.»]) (?=[A-ZÁÉÍÓÚÑ])/).length;
nota(si.length>=21&&no.length>=21&&si.length+no.length===H.length,`${si.length} reales y ${no.length} inventadas: hay para los tres días`);
nota(H.every(h=>h.length===6&&h.slice(2,5).every(t=>t.length>20&&/[.]$/.test(t))&&h[5].length>=2&&h[5].every(u=>/^https:\/\//.test(u))),'todas completas y con dos fuentes o más');
nota(new Set(H.map(h=>h[2])).size===H.length&&new Set(H.map(h=>h[3])).size===H.length&&new Set(H.map(h=>h[4])).size===H.length,'ninguna repetida');
const pal=t=>new Set(t.toLowerCase().match(/[a-záéíóúñ]{5,}/g)),igual=[];H.forEach((a,i)=>H.slice(i+1).forEach(b=>{const x=pal(a[2]),y=pal(b[2]),k=[...x].filter(w=>y.has(w)).length/Math.min(x.size,y.size);if(k>.45)igual.push(a[0]+'/'+b[0])}));nota(!igual.length,'ninguna se parece demasiado a otra '+igual.join(', '));
nota(H.every(h=>frases(h[2])>=2&&frases(h[2])<=4),'guiones de dos a cuatro frases');nota(H.every(h=>h[2].length>=150&&h[2].length<=270),'guiones ni cortos ni largos '+H.filter(h=>h[2].length<150||h[2].length>270).map(h=>h[0]+' '+h[2].length));
cerca(h=>h[2].length,.05,'letras del guion');cerca(h=>h[3].length,.12,'letras del detalle');cerca(h=>h[4].length,.2,'letras de la solución');cerca(h=>frases(h[2]),.05,'frases');cerca(h=>/\d/.test(h[2]+h[3])?1:0,.15,'con año o cifra');
nota(H.every(h=>JSON.stringify(h).length<1500),'caben');
/* ---- el reparto ---- */
let bien=true,rep=true;for(const cod of['ABCDEF','ZARAGZ','QWERTY','LLLLLL','PATATA']){const t=G.flatMap(p=>J.mazo(cod,p));if(new Set(t).size!==42)rep=false;for(const p of G){const m=J.mazo(cod,p);if(m.length!==6||m.filter(h=>H[h][1]).length!==3)bien=false}}
nota(rep,'nadie tiene la historia de otro');nota(bien,'tres reales y tres inventadas para cada uno');nota(J.mazo('ABCDEF',2).join()!==J.mazo('ZARAGZ',2).join(),'cada viaje, su reparto');
nota(G.every(p=>{const o=op(p);return o.length===2&&H[o[0]][0]!==H[o[1]][0]}),'se elige entre dos lugares distintos');
/* ---- una ronda ---- */
const h=op(2)[0],v=H[h][1],a=ev('cuenta',h,T0),vo=(p,x,t=T0+M,i=a.i)=>ev('voto',{i,v:x},t),ab=(t=T0+3*M,l=[],i=a.i)=>ev('abre',{i,v:l},t);
let c=cu({2:rec(a,ab()),3:rec(vo(3,v)),4:rec(vo(4,1-v)),5:rec(vo(5,1-v))});nota(c.pts[2]===4&&c.pts[3]===2&&c.pts[4]===0,'dos puntos al que acierta y dos al que cuenta por cada engañado');
nota(c.publicas.length===1&&c.publicas[0].p===2&&c.publicas[0].pts===4,'sale en el diario con sus puntos');
c=cu({2:rec(a),3:rec(vo(3,v))});nota(c.pts[3]===0&&!c.publicas.length&&!R(c)[0].fin,'sin destapar no hay puntos ni noticia');
nota(cu({2:rec(a,ab()),3:rec(vo(3,1-v),vo(3,v,T0+2*M))}).pts[3]===2,'se puede cambiar el voto antes de destapar');
nota(cu({2:rec(a,ab()),3:rec(vo(3,v,T0+4*M)),4:rec(vo(4,v))}).pts[3]===0,'votar después de destapar no cuenta');
nota(cu({2:rec(a,ab(T0+3*M,[3])),3:rec(vo(3,v,T0+9*M)),4:rec(vo(4,v))}).pts[3]===2,'el voto que ya había llegado cuenta aunque ese reloj vaya adelantado');
nota(cu({2:rec(a,ab(T0+3*M,[3])),3:rec(vo(3,v,T0+9*M),vo(3,1-v,T0+10*M))}).pts[3]===2,'y no se cambia después');
nota(cu({2:rec(a,ab()),3:rec(vo(3,v,T0-5*M))}).pts[3]===2,'y también si va atrasado');
nota(!R(cu({2:rec(a,ab())}))[0].fin,'sin ningún voto no se destapa');nota(cu({2:rec(a,vo(2,1-v),ab()),3:rec(vo(3,v))}).pts[2]===0,'nadie se vota a sí mismo');
/* ---- sin cobertura ---- */
const ma=(p,x,t=T0+M)=>ev('mano',{i:a.i,p,v:x},t);nota(cu({2:rec(a,ma(3,v),ma(4,1-v),ab())}).pts[3]===2,'quien cuenta apunta los votos de los que no tienen cobertura');
nota(cu({2:rec(a,ma(3,1-v),ab()),3:rec(vo(3,v))}).pts[3]===2,'manda el voto propio');nota(cu({2:rec(a,ab()),3:rec(vo(3,v),ma(4,1-v))}).pts[2]===0,'solo apunta votos quien cuenta');
c=cu({2:rec(a,ma(3,1-v),ab()),3:rec(vo(3,v,T0+9*M))});nota(c.pts[3]===0&&c.pts[2]===2,'el voto apuntado no se corrige tras ver la solución');
/* ---- el que cuenta no destapa ---- */
nota(cu({2:rec(a),3:rec(vo(3,v),ab(T0+6*M))}).pts[3]===2,'a los cinco minutos la destapa otro');nota(cu({2:rec(a),3:rec(vo(3,v),ab(T0+4*M))}).pts[3]===0,'antes, no');nota(!R(cu({2:rec(a),3:rec(vo(3,v)),4:rec(ab(T0+20*M))}))[0].fin,'ni alguien que no ha votado');
c=cu({2:rec(a,ab()),3:rec(vo(3,v),ab(T0+6*M))});nota(c.pts[3]===2&&c.publicas.length===1,'destaparla dos veces no suma dos veces');
/* ---- turnos ---- */
const b3=ev('cuenta',op(3)[0],T0+1000);c=cu({2:rec(a,ab(),vo(2,H[b3.x][1],T0+2*M,b3.i)),3:rec(b3,vo(3,v),ab(T0+4*M,[],b3.i))});nota(c.pts[2]===2&&c.pts[3]===2&&R(c).length===2,'dos pueden contar a la vez');
nota(R(cu({2:rec(a,ev('cuenta',op(2)[1],T0+M))})).length===1,'no se empieza otra con una abierta');nota(!R(cu({3:rec(ev('cuenta',h,T0))})).length,'nadie cuenta la historia de otro');
/* juega el viaje entero: dos por persona y día */
const todo={};for(const p of G)todo[p]={};let t=T0,x;const pon=(p,e)=>{todo[p][e.i]=e;return e},corre=()=>V.cuenta(todo,COD,t);let tres=0;
for(let d=0;d<3;d++){t=f(27+d,10);for(let k=0;k<3;k++)for(const p of G){c=corre();const o=J.opciones(c.est.miente,COD,p);if(!o.length)continue;const e=pon(p,ev('cuenta',o[o.length>1&&k%2?1:0],t+=M));c=corre();const r=R(c).find(r=>r.i===e.i);if(!r)continue;if(k===2)tres++;G.filter(q=>q!==p).forEach((q,j)=>pon(q,ev('voto',{i:e.i,v:(q+j+k)%2},t+=1000)));pon(p,ab(t+=M,[],e.i))}pon(2,gala(d,t+=M))}
t+=M;c=corre();x=R(c);nota(!tres&&x.length===42,'dos por persona y día, 42 en el viaje');nota(new Set(x.map(r=>r.h)).size===42,'sin repetir ninguna en todo el viaje');nota(G.every(p=>x.filter(r=>r.p===p&&H[r.h][1]).length===3),'cada uno acaba con tres verdades y tres trolas');
const dia=c.resumen.map(r=>r.movs.filter(m=>m.j==='miente').reduce((a,m)=>a+m.n,0)/G.length);nota(dia.every(n=>n<=25),'si juegan todos los turnos, de media por persona y día: '+dia.join(', '));
const suyos=r=>{const f={};r.movs.filter(m=>m.j==='miente').forEach(m=>f[m.p]=(f[m.p]||0)+m.n);return G.filter(p=>f[p]).map(p=>[p,f[p]]).join('|')},esc=r=>r.escenas.filter(e=>e.j==='miente');
nota(c.resumen.length===3&&c.resumen.every(r=>esc(r).length===1&&esc(r)[0].t==='El mejor engaño del día'),'una sola escena por día, con el mejor engaño');nota(c.resumen.every(r=>[...esc(r)[0].pts].sort((a,b)=>a[0]-b[0]).join('|')===suyos(r)&&suyos(r)),'y sus puntos son los de todos, sumados por persona');
{const z=cu({2:rec(a,ab(),gala(0,T0+9*M)),3:rec(vo(3,v)),4:rec(vo(4,v))}).resumen[0],e=esc(z);nota(e.length===1&&e[0].pts.join('|')==='3,2|4,2'&&/no ha colado/.test(e[0].t),'si nadie se deja engañar, sale igual y con los puntos')}
/* ---- dejarla, cerrar el día ---- */
c=cu({2:rec(a,ev('deja',a.i,T0+M))});nota(!R(c).length&&J.opciones(c.est.miente,COD,2).join()===String(h),'dejarla no gasta turno y guarda la misma');nota(R(cu({2:rec(a,ev('deja',a.i,T0+2*M)),3:rec(vo(3,v))})).length===1,'con votos ya no se deja');
c=cu({2:rec(a,ev('deja',a.i,T0+M),ev('cuenta',op(2)[1],T0+2*M))});nota(!R(c).length,'dejarla no sirve para cambiar de historia');
c=cu({2:rec(a,gala(0,T0+9*M)),3:rec(vo(3,v))});nota(c.pts[3]>=2&&R(c)[0].fin==='cierra'&&c.resumen[0].hoy[3]===2,'con votos, al cerrar el día se destapa sola');nota(cu({2:rec(a,gala(0,T0+9*M),ab(T0+20*M)),3:rec(vo(3,v))}).resumen[0].hoy[3]===2&&cu({2:rec(a,gala(0,T0+9*M),ab(T0+20*M)),3:rec(vo(3,v))}).publicas.length===1,'destaparla después no la cuenta otra vez');
c=cu({2:rec(a,gala(0,T0+9*M))});nota(!R(c).length&&J.opciones(c.est.miente,COD,2)[0]===h&&!c.resumen[0].escenas.length,'sin votos se guarda para el día siguiente');
c=cu({2:rec(a),3:rec(vo(3,1-v))},f(28,12));nota(c.pts[2]===2+V.GALA,'sin Gala, se salda a las cinco');
/* ---- lo que llega de fuera ---- */
const malos=[['cuenta',-1],['cuenta',H.length],['cuenta','0'],['cuenta',1.5],['voto',null],['voto',{i:a.i}],['voto',{i:a.i,v:'1'}],['voto',{i:'x',v:1}],['voto',{i:[a.i],v:1}],['mano',{i:a.i,v:1,p:0}],['mano',{i:a.i,v:1,p:'2'}],['abre',a.i],['abre',{i:a.i,v:[99]}],['abre',{i:a.i,v:Array(9).fill(2)}],['deja',[a.i]],['deja','<b>']];
nota(malos.every(([k,x])=>!V.vale(ev(k,x,T0))),'los apuntes raros no entran');nota([a,vo(3,1),ma(3,0),ab(T0,[2,3]),ev('deja',a.i,T0)].every(V.vale),'los buenos, sí');
const o1={2:rec(a,ab()),3:rec(vo(3,v)),4:rec(vo(4,1-v))},o2={4:o1[4],3:o1[3],2:Object.fromEntries(Object.entries(o1[2]).reverse())};nota(JSON.stringify(cu(o1).pts)===JSON.stringify(V.cuenta({5:{},...o2},COD,T0+60*M).pts),'da igual en qué orden lleguen');
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
