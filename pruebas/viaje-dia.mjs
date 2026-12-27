/* Un día entero con todos los juegos y siete móviles, hasta la Gala.   node pruebas/viaje-dia.mjs [carpeta de capturas] */
import{arranca}from './viaje-moviles.mjs';const o=await arranca({n:7,dir:process.argv[2],hora:Date.UTC(2026,11,27,14)}),{ms,toca,nota,cabe,foto}=o;
const G=[2,3,4,5,6,22,23],de=p=>ms[G.indexOf(p)],ap=(m,k,x)=>m.js(`apunta(${JSON.stringify(k)},${x})`),todos=async()=>{const n=await Promise.all(ms.map(m=>m.js("Object.values(V.todo[V.yo]).length")));const t=n.reduce((a,b)=>a+b);for(const m of ms)await m.hasta(`Object.values(V.todo).reduce((a,l)=>a+Object.keys(l).length,0)===${t}`,20000)};
const iguales=async x=>nota(new Set(await Promise.all(ms.map(m=>m.js('JSON.stringify([C.pts,C.orden.map(r=>r.p)])')))).size===1,x);
for(const m of ms)await m.js("document.getElementById('hoja').open&&HAZ.cierra();0");
/* el asesino: tres muertes en cadena */
await ap(ms[0],'asesino.empieza','C.gente');await todos();
for(let k=0;k<3;k++){const[p,v]=await ms[0].js("(()=>{const G=Viaje.GENTE,s=C.est.asesino,J=Object.values(Viaje.JUEGOS).find(j=>j.id==='asesino'),r=J.ronda(s,C.cod),p=r.vivos[0];return[p,r.mi[p].v]})()");await ap(de(p),'asesino.mata',`[C.est.asesino.r.i,${v}]`);await todos()}
await ap(ms[1],'reliquia.empieza','0');await todos();await ap(ms[1],'reliquia.cuela','[4,0]');
for(const m of ms){await m.js("HAZ.ve('mision');0");await toca(m,'[data-a="mision.sobre"]')}for(const m of ms.slice(0,4)){await ap(m,'mision.hecha','C.est.mision.mi[V.yo].i')}await todos();
await ap(ms[0],'miente.cuenta',"Object.values(Viaje.JUEGOS).find(j=>j.id==='miente').opciones(C.est.miente,C.cod,V.yo)[0]");await todos();const r=await ms[0].js("Object.keys(C.est.miente.r)[0]");
for(const[i,m]of ms.slice(1).entries())await ap(m,'miente.voto',`{i:'${r}',v:${i%2}}`);await todos();await ap(ms[0],'miente.abre',`{i:'${r}',v:[3,4,5,6,22,23]}`);await todos();
await o.adelanta(1);
await todos();await ap(ms[0],'maldito.echa','{c:0,a:23}');await todos();
await ms[6].js("HAZ.ve('juegos');0");await foto(ms[6],'maldito-aviso');await ms[6].js("document.getElementById('hoja').open&&HAZ.cierra();0");
await ap(ms[6],'maldito.lista','Object.keys(C.est.maldito.M)[0]');await todos();await ap(ms[0],'maldito.hecha','Object.keys(C.est.maldito.M)[0]');await todos();await iguales('mismos puntos al final de la tarde');
const j=await ms[1].js("C&&Object.keys(C.est).join(' ')");console.log(j);
for(const[k,m]of[[0,ms[0]],[2,ms[2]]]){for(const x of['juegos','noti','tabla',...j.split(' ')]){await m.js(`HAZ.ve('${x}');0`);await cabe(m,k+' '+x);await foto(m,'d'+k+'-'+x,true)}}
await o.adelanta(4);
/* presenta quien va primero: es a quien le tocan recuerdos al repartir los premios */
let pr=ms[0];{const y=await ms[0].js('C.orden[0].p');for(const m of ms)if(await m.js('V.yo')===y)pr=m}
await pr.js("HAZ.ve('gala');0");/* se le deja a un punto del siguiente recuerdo, para que le salte en plena Gala */
const sube=await pr.js('(()=>{const y=C.pts[V.yo];return Viaje.MALETA.find(m=>m[0]>y)[0]-1-y})()');for(const m of ms)await m.js(`Viaje.SALIDA+=${sube};C=saca();0`);
const pre=await pr.js('(V.pre||[]).length');await toca(pr,'[data-a="gala.empieza"]');await toca(pr,'#hsi');let n=0,tapada=0;
while(await pr.js("!!document.querySelector('.gala')")&&n<30){n++;if(await pr.js("$('hoja').open"))tapada++;await cabe(pr,'gala '+n);await foto(pr,'gala-'+String(n).padStart(2,'0'),true);await toca(pr,'[data-a="gala.sigue"]')}
nota(n>8,'la Gala tiene '+n+' escenas');nota(!tapada,'ningún aviso tapa la Gala');nota(await pr.js('(V.pre||[]).length')>pre,'le toca un recuerdo');await pr.hasta("$('hoja').open",6000).then(()=>nota(true,'el recuerdo sale al acabar'),()=>nota(false,'el recuerdo sale al acabar'));await todos();await iguales('mismos puntos tras la Gala');console.log(await ms[0].js('JSON.stringify(C.resumen[0].pts)'));await o.acaba();
