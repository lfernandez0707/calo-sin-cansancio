/* El que no se ha enterado: reglas, casos límite y textos.   node pruebas/viaje-miente.cjs [archivo del juego de antes, para comparar sus cuentas] */
const V=require('../viaje-nucleo.js'),path=require('path');globalThis.U={nom:p=>'P'+p,cara:()=>'',dib:()=>''};require('../viaje-miente.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
const J=V.deJuego('miente'),S=J.SITUACIONES,G=V.GENTE,COD='ABCDEF',T0=Date.UTC(2026,11,28,10),M=6e4;
const ev=(k,x,t)=>({i:(++n).toString(16).padStart(12,'0'),k:'miente.'+k,x,t}),gala=(d,t)=>({...ev('x',d,t),k:'n.gala'}),rec=(...l)=>Object.fromEntries(l.map(e=>[e.i,e])),cu=(o,t=T0+60*M)=>V.cuenta({...Object.fromEntries(G.map(p=>[p,{}])),...o},COD,t),pts=(c,p)=>c.pts[p]-V.SALIDA,todas=c=>c.est.miente.or.map(i=>c.est.miente.ro[i]);
/* ---- los textos ---- */
nota(S.length>=40&&new Set(S.map(x=>x[0])).size===S.length,S.length+' situaciones, ninguna repetida');
nota(S.every(x=>x.length===8&&J.CLASES[x[1]]&&[0,1,2].includes(x[2])&&x[6].length===4&&/\.$/.test(x[3])),'todas completas');
nota(S.every(x=>x[0].length>=30&&x[0].length<=62),'las situaciones caben en la nube '+S.filter(x=>x[0].length<30||x[0].length>62).map(x=>x[0]+' '+x[0].length));
nota(S.every(x=>x[2]===1?/^Pasó de verdad/.test(x[3]):x[2]===2?/leyenda/.test(x[3]):/^Inventad/.test(x[3])),'al final se dice si pasó, si es leyenda o si es inventado');
const fr=[...S.flatMap(x=>x[6]),...Object.values(J.CLASES).flat(),...J.SALIDAS];nota(new Set(fr).size===fr.length&&fr.every(f=>f.length>=12&&f.length<=62),fr.length+' frases de apoyo, cortas y sin repetir '+fr.filter((f,i)=>f.length<12||f.length>62||fr.indexOf(f)!==i));
const pal=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z]{5,}/g)?.filter(w=>!/^(nadie|gente|tienen?|tienes)$/.test(w))||[],raiz=w=>w.slice(0,5),chiva=S.flatMap(x=>[...x[6],x[5],...J.CLASES[x[1]]].filter(f=>pal(f).some(w=>pal(x[0]).some(y=>raiz(y)===raiz(w)))).map(f=>x[0]+' → '+f));nota(!chiva.length,'ninguna frase dice una palabra de su situación '+chiva.join(' | '));
nota(S.every(x=>x[7].length>=150&&x[7].length<=265&&/[.]$/.test(x[7]))&&new Set(S.map(x=>x[7])).size===S.length,'cada una con su historia entera para el final '+S.filter(x=>x[7].length<150||x[7].length>265).map(x=>x[7].length+' '+x[0]));
nota(S.every(x=>x[4].length>=35&&x[4].length<=66&&/\.$/.test(x[4])&&x[5].length>=18&&x[5].length<=52&&/\.$/.test(x[5]))&&new Set(S.map(x=>x[5])).size===S.length,'cada una con su detalle para quien lo sabe y su pista para quien no '+S.filter(x=>x[4].length<35||x[4].length>66||x[5].length>52).map(x=>x[4]+x[4].length+x[5]));
nota(Object.keys(J.CLASES).every(k=>S.filter(x=>x[1]===k).length>=5),'cinco o más de cada clase');
/* ---- una ronda ---- */
const m=(q,f='',t=T0,g=[2,3,4,5,6],s=0)=>ev('mesa',{g,s,q,f},t),des=(i,v,t=T0+3*M)=>ev('destapa',{i,v},t),ba=(i,o,t=T0+4*M,p)=>ev('bala',p?{i,o,p}:{i,o},t);
let a=m(4),c=cu({2:rec(a,des(a.i,[[2,4],[3,4],[4,2],[5,4],[6,3]])),4:rec(ba(a.i,1))});
nota(todas(c)[0].fin==='pillado'&&[2,3,5].every(p=>pts(c,p)===J.SENALA)&&pts(c,4)===0&&pts(c,6)===0,'si le pillan y falla la bala, cobran los que le señalaron');
c=cu({2:rec(a,des(a.i,[[2,4],[3,4],[4,2],[5,4],[6,3]])),4:rec(ba(a.i,0))});nota(pts(c,4)===J.BALA&&[2,3,5].every(p=>pts(c,p)===J.SENALA)&&pts(c,6)===0,'si acierta la bala, cobra también');
c=cu({2:rec(a,des(a.i,[[2,4],[3,4],[4,2],[5,2],[6,3]]))});nota(todas(c)[0].fin==='libre'&&pts(c,4)===J.LIBRE&&pts(c,2)===0,'con empate no le pillan');
c=cu({2:rec(a,des(a.i,[[2,4],[3,4],[4,2],[5,4],[6,3]]),ba(a.i,0))});nota(todas(c)[0].bala&&!todas(c)[0].fin,'nadie dispara la bala de otro');
c=cu({2:rec(a,des(a.i,[[2,4],[3,4],[4,2],[5,4],[6,3]]),ba(a.i,0,T0+4*M,4))});nota(pts(c,4)===J.BALA,'salvo si le presta el móvil');
a=m(0);c=cu({2:rec(a,des(a.i,[[2,0],[3,4],[4,2],[5,0],[6,3]]))});nota(todas(c)[0].fin==='trampa'&&pts(c,2)===J.SENALA&&pts(c,5)===J.SENALA&&pts(c,3)===0&&/P2<\/b>|descubierto/.test(c.publicas[0].html),'ronda trampa: cobra quien dice que nadie sabe nada');
c=cu({2:rec(a,des(a.i,[[2,3],[3,4]]))});nota(todas(c)[0].fin==='trampa'&&G.every(p=>pts(c,p)===0),'y si nadie lo ve, no cobra nadie');
a=m(4);c=cu({2:rec(a,des(a.i,[[2,0],[3,0],[4,2],[5,0],[6,4]]))});nota(todas(c)[0].fin==='libre'&&pts(c,2)===0,'«nadie sabe nada» en una ronda normal le libra');
const v5=[[2,4],[3,4],[4,2],[5,4],[6,3]];c=cu({2:rec(a,des(a.i,v5)),3:rec(des(a.i,[[2,3]],T0+3*M+500)),4:rec(ba(a.i,1),ba(a.i,0,T0+5*M))});nota(todas(c)[0].fin==='pillado'&&pts(c,2)===J.SENALA&&c.publicas.length===1,'destapar o disparar dos veces no cambia nada');
nota(!todas(cu({2:rec(a),7:{},22:rec(des(a.i,v5))}))[0].bala,'quien no está en la mesa no destapa');
/* ---- preguntas y dedos ---- */
const pr=(p)=>ev('pregunta',{i:a.i},T0+M+p),de=(x,t=T0+2*M,p)=>ev('dedo',p?{i:a.i,a:x,p}:{i:a.i,a:x},t);c=cu({2:rec(a),3:rec(pr(1),pr(2),pr(3))});nota(c.est.miente.pr[a.i][3]===2,'dos preguntas por persona y ronda');
c=cu({2:rec(a,de(5,T0+2*M,3),de(6,T0+4*M,3)),3:rec(de(4,T0+3*M))});nota(c.est.miente.de[a.i][3].a===4,'el dedo propio manda sobre el puesto por otro');nota(!(cu({2:rec(a),3:rec(de(3))}).est.miente.de[a.i]||{})[3],'nadie se señala a sí mismo');
c=cu({2:rec(a),3:rec(ev('visto',{i:a.i},T0-3*M),de(4,T0-2*M),ev('senala',{i:a.i},T0-M))});nota(c.est.miente.vi[a.i][3]&&c.est.miente.de[a.i][3].a===4&&J.fase(c.est.miente,todas(c)[0])==='senala','vale lo de un móvil con el reloj atrasado');
/* ---- dos a la vez, dejarla, cerrar el día ---- */
let b=m(5,'',T0+1000);c=cu({2:rec(a),3:rec(b)});nota(todas(c).length===1,'si reparten dos a la vez, vale la primera');
b=m(5,a.i,T0+9*M);c=cu({2:rec(a),3:rec(b)});nota(todas(c)[0].fin==='nada'&&!todas(c)[1].fin&&!c.publicas.length,'se puede dejar a medias y repartir otra');
c=cu({2:rec(a,des(a.i,v5)),3:rec(b)});nota(todas(c)[0].fin==='pillado'&&pts(c,2)===J.SENALA,'repartir con la bala pendiente la da por perdida');
c=cu({2:rec(a,des(a.i,v5,T0+10*M)),3:rec(b)});nota(todas(c)[0].fin==='pillado'&&!todas(c)[1].fin,'si el destape llega con la hora cambiada, cuenta igual');
c=cu({2:rec(a,des(a.i,v5),gala(1,T0+9*M))},T0+10*M);nota(c.resumen[1].hoy[2]===J.SENALA&&todas(c)[0].fin==='pillado','al cerrar el día, la bala sin usar se pierde');
c=cu({2:rec(a,gala(1,T0+9*M))},T0+10*M);nota(todas(c)[0].fin==='nada'&&!c.resumen[1].escenas.length,'y una ronda a medias no da nada');
/* ---- tope del día y la Gala ---- */
{const l=[];let f='';for(let k=0;k<7;k++){const x=m(4,f,T0+k*10*M,G,k);l.push(x,des(x.i,G.map(p=>[p,p===2?4:2].map((y,j)=>j&&p===2?4:y)).map(([p,y])=>[p,p===y?3:y]),T0+k*10*M+M));f=x.i}l.push(gala(1,T0+80*M));c=cu({2:rec(...l)},T0+81*M);const e=c.resumen[1].escenas.filter(e=>e.j==='miente');
 nota(todas(c).length===7&&c.resumen[1].hoy[4]===J.RONDAS*J.LIBRE,'solo puntúan '+J.RONDAS+' rondas al día');nota(e.length===1&&e[0].pts.join()==='4,'+J.RONDAS*J.LIBRE&&e[0].t==='El mejor disimulo','una sola escena por día, con los puntos sumados')}
/* ---- lo que ve cada uno ---- */
let igual=true,rep=true,dice=true;for(let k=0;k<400;k++){const r={i:(k*7919).toString(16).padStart(12,'0'),g:G,s:k%S.length,q:k%8===7?0:G[k%7],fin:''},f=G.map(p=>J.apoyo(r,p));if(new Set(f.map(x=>x[0])).size!==7||new Set(f.map(x=>x[1])).size!==7||f.flat().some(x=>!x))rep=false;
 for(const p of G){const h=J.carta(r,p),no=r.q===0||r.q===p;if(no===h.includes(S[r.s][0])||no!==h.includes('No tienes ni idea')||no===h.includes(S[r.s][4])||h.includes(S[r.s][7].slice(0,30))||no!==/Una pista/.test(h))dice=false;if(h.replace(/<h2>.*?<\/h2><p>.*?<\/p>/,'').replace(/«.*?»/g,'')!==J.carta({...r,q:G[(G.indexOf(p)+1)%7]},p).replace(/<h2>.*?<\/h2><p>.*?<\/p>/,'').replace(/«.*?»/g,''))igual=false}
 const o=J.balas({or:[],ro:{}},r);if(o.length!==6||new Set(o).size!==6||!o.includes(r.s))rep=false}
nota(rep,'en cada ronda, frases distintas para los siete y seis opciones en la bala');nota(dice,'solo quien no se entera se queda sin saberlo');nota(igual,'las dos cartas tienen la misma forma');
/* ---- el reparto ---- */
{const s=J.nuevo(),cuantas={},sit=new Set;let tr=0,seg=0,pron=0;for(let k=0;k<6000;k++){if(k%S.length===0){s.or=[];s.ro={}}const x=J.reparte(s,G),i=(k+1).toString(16).padStart(12,'0'),h=s.or.length;if(!V.vale({i,k:'miente.mesa',x,t:1}))throw Error('reparto malo');if(x.q===0){tr++;if(h<2)pron++;if(h&&s.ro[s.or[h-1]].q===0)seg++}cuantas[x.q]=(cuantas[x.q]||0)+1;sit.add(Math.floor(k/S.length)+'/'+x.s);s.or.push(i);s.ro[i]={i,...x,fin:'libre',cuenta:true,d:1}}
 nota(sit.size===6000,'no se repite ninguna situación hasta gastarlas todas');nota(!pron&&!seg&&tr/6000>.08&&tr/6000<.2,'ronda trampa en una de cada '+(6000/tr).toFixed(1)+', nunca en las dos primeras ni dos seguidas');nota(G.every(p=>Math.abs(cuantas[p]/(6000-tr)-1/7)<.02),'a todos les toca parecido')}
/* ---- lo que llega de fuera ---- */
const I=a.i,malos=[['mesa',0],['mesa',{g:[2,3,4],s:0,q:2,f:''}],['mesa',{g:[2,3,4,4],s:0,q:2,f:''}],['mesa',{g:[2,3,4,5],s:99,q:2,f:''}],['mesa',{g:[2,3,4,5],s:0,q:6,f:''}],['mesa',{g:[2,3,4,5],s:0,q:2}],['visto',I],['visto',{i:'x'}],['visto',{i:I,p:99}],['dedo',{i:I}],['dedo',{i:I,a:'2'}],['destapa',{i:I,v:[]}],['destapa',{i:I,v:[[2,2]]}],['destapa',{i:I,v:[[2,3],[2,4]]}],['destapa',{i:I,v:[[2]]}],['bala',{i:I,o:-1}],['bala',{i:I,o:'<b>'}]];
nota(malos.every(([k,x])=>!V.vale(ev(k,x,T0))),'los apuntes raros no entran');nota([a,des(I,v5),ba(I,0),de(0),de(3,T0,5),pr(1)].every(V.vale),'los buenos, sí');
{const o={2:rec(a,des(I,v5)),4:rec(ba(I,1)),3:rec(de(4))},x=cu(o).pts,y=V.cuenta({4:o[4],3:o[3],22:{},6:{},5:{},23:{},2:Object.fromEntries(Object.entries(o[2]).reverse())},COD,T0+60*M).pts;nota(JSON.stringify(x)===JSON.stringify(y),'da igual en qué orden lleguen')}
/* ---- los puntos de El Cuñado Miente no se pierden ---- */
const viejo=process.argv[2];{const op=J.opciones(J.nuevo(),COD,2);nota(op.length===2,'el reparto de antes sigue ahí');const h=op[0],v=h<22?1:0,T=Date.UTC(2026,11,27,11),x=ev('cuenta',h,T),o={2:rec(x,ev('abre',{i:x.i,v:[]},T+3*M)),3:rec(ev('voto',{i:x.i,v},T+M)),4:rec(ev('voto',{i:x.i,v:1-v},T+M))};c=cu(o);nota(c.resumen[0].hoy[2]===2&&c.resumen[0].hoy[3]===2&&c.resumen[0].escenas.length===1,'y sus puntos y su Gala también')}
if(viejo){const base=globalThis.Viaje,ks=Object.keys(require.cache).filter(k=>/viaje-nucleo/.test(k));ks.forEach(k=>delete require.cache[k]);const W=require('../viaje-nucleo.js');require(path.resolve(viejo));globalThis.Viaje=base;let ig=0,tot=0;const N=300;for(let z=0;z<N;z++){const R=V.semilla('z'+z),cod='ZA'+'BCDEFGHJKLMN'.slice(z%8,z%8+4),o=Object.fromEntries(G.map(p=>[p,{}])),pon=(p,e)=>o[p][e.i]=e,ab=[];let t=Date.UTC(2026,11,27,9);
  for(let k=0;k<90;k++){t+=R()*20*M;const p=G[Math.floor(R()*7)],w=R(),c0=W.cuenta(o,cod,t),J0=W.deJuego('miente');globalThis.Viaje=W;const l=J0.opciones(c0.est.miente,cod,p);if(w<.3&&l.length){const e=ev('cuenta',l[Math.floor(R()*l.length)],t);pon(p,e);ab.push([e.i,p])}else if(ab.length){const[i,q]=ab[Math.floor(R()*ab.length)];pon(w<.75?p:q,w<.75?ev('voto',{i,v:R()<.5?1:0},t-R()*3*M):w<.8?ev('mano',{i,p,v:R()<.5?1:0},t):w<.85?ev('deja',i,t):ev('abre',{i,v:[p]},t))}if(R()<.02)pon(p,gala(c0.d,t))}
  const f=Date.UTC(2026,11,30,9);globalThis.Viaje=W;const x=W.cuenta(o,cod,f);globalThis.Viaje=base;const y=V.cuenta(o,cod,f);tot+=x.est.miente.orden.length;if(JSON.stringify(x.pts)===JSON.stringify(y.pts)&&JSON.stringify(x.resumen.map(r=>r.hoy))===JSON.stringify(y.resumen.map(r=>r.hoy)))ig++}nota(ig===N&&tot>N,`en ${N} viajes al azar con ${tot} historias, los puntos de antes salen iguales (${ig})`)}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
