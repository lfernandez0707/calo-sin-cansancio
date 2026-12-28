/* La Gran Final con premio en todos los juegos y con el quiz.   node pruebas/viaje-premios.mjs [carpeta de capturas] */
import{arranca,pausa}from './viaje-moviles.mjs';const o=await arranca({n:3,dir:process.argv[2],hora:Date.UTC(2026,11,29,11)}),{ms,toca,nota,cabe,foto}=o,m=ms[2];
for(const[k,x]of ms.entries())for(let q=0;q<10;q++)await x.js(`apunta('quiz.r',[2,${q},${q<9-k*2?0:1}],true);0`);
await m.hasta("Object.keys((C.est.quiz.r[2]||{})[2]||{}).length===10&&Object.keys((C.est.quiz.r[3]||{})[2]||{}).length===10",15000);
await m.js("HAZ.cierra();HAZ.ve('gala');0");await toca(m,'[data-a="gala.empieza"]');await toca(m,'#hsi');
/* como si todos los juegos hubieran dado puntos, con un empate a tres */
await m.js("['reliquia','mision','maldito','miente','album','golf'].forEach((j,i)=>(i===3?[2,3,4]:[2+i%3]).forEach(p=>C.resumen[2].movs.push({p,n:9,j,que:''})));0");
let quiz=0,pre=0;for(let k=0;k<40&&await m.js("!!document.querySelector('.gala')");k++){const t=await m.js("document.querySelector('.gala h2').textContent"),tap=await m.js("!!document.querySelector('.gala.tapa')");if(t==='El quiz de hoy'){quiz++;if(!tap){await cabe(m,'quiz');await foto(m,'quiz',true)}}if(t==='Los premios del viaje'){pre++;await cabe(m,'premios');await foto(m,'premios-'+pre,true)}await toca(m,'[data-a="gala.sigue"]');await pausa(tap?1900:30)}
nota(quiz>1,'el quiz sale en la Gala, tapado primero');nota(pre>0,'salen los premios del viaje');await m.js("$('hoja').open&&HAZ.cierra();HAZ.ve('gala');0");await toca(m,'[data-a="gala.diploma"]');await m.hasta("!!document.querySelector('.diploma')&&document.querySelector('.diploma').naturalWidth===1080",15000);
if(process.argv[2]){const u=await m.js("(async()=>{const b=await(await fetch(document.querySelector('.diploma').src)).blob();return await new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})})()");(await import('fs')).writeFileSync(process.argv[2]+'/diploma.png',Buffer.from(u,'base64'))}
await o.acaba();
