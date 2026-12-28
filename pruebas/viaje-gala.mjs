/* Las tres Galas con siete móviles.   node pruebas/viaje-gala.mjs [carpeta de capturas] */
import{arranca,pausa}from './viaje-moviles.mjs';const o=await arranca({n:7,dir:process.argv[2],hora:Date.UTC(2026,11,27,20)}),{ms,toca,nota,cabe,foto}=o;
const cromo=async(m,i)=>{await m.js("HAZ.ve('album');0");await toca(m,`[data-a="album.toca"][data-x="${i}"]`);await toca(m,'#hsi');if(await m.js("$('hoja').open"))await toca(m,'#hoja [data-a=cierra]')};
const pasa=async(m,pre)=>{let n=0;while(await m.js("!!document.querySelector('.gala')")&&n<90){await cabe(m,pre+' '+(n+1));await foto(m,pre+'-'+(n+1),true);n++;await toca(m,'[data-a="gala.sigue"]')}return n};
for(const d of[0,1,2]){
 await cromo(ms[0],d*3);await cromo(ms[1],d*3+1);await cromo(ms[1],d*3+2);await cromo(ms[4],d*3);for(const m of ms)await m.hasta(`Object.keys(C.est.album.de[6]||{}).length===${d+1}`,15000);
 await ms[2].js("HAZ.ve('gala');0");if(!d)await foto(ms[2],'g-antes');nota(await toca(ms[2],'[data-a="gala.empieza"]'),'día '+(d+1)+': se puede empezar');await toca(ms[2],'#hsi');nota(await ms[2].js(`C.cerrados===${d+1}`),'el día queda cerrado');
 for(const m of ms)await m.hasta(`C.cerrados===${d+1}`,15000);nota(new Set(await Promise.all(ms.map(m=>m.js('JSON.stringify([C.pts,C.resumen.map(r=>r.reyes)])')))).size===1,'los siete ven lo mismo');
 nota(await pasa(ms[2],'g'+(d+1))>=3,'se ve entera');if(d<2){await ms[2].js("HAZ.ve('gala');0");nota(!await ms[2].js("!!document.querySelector('[data-a=\"gala.empieza\"]')"),'la siguiente no se puede empezar hasta mañana');await o.adelanta(24)}}
nota(await ms[0].js('C.fin'),'la última acaba el viaje');await ms[1].js("HAZ.ve('juegos');0");nota(await ms[1].js("!!document.querySelector('.telon')&&!document.querySelector('.yo')"),'mientras se presenta, los demás tienen el telón bajado y no ven los puntos');await ms[1].js('parts=[];0');await foto(ms[1],'telon');
await toca(ms[1],'[data-a="gala.sube"]');await toca(ms[1],'#hsi');nota(await ms[1].js("$('hoja').open&&!document.querySelector('.telon')&&!!document.querySelector('#hoja .cuentas')"),'al levantarlo sale lo de cada uno');await foto(ms[1],'mi-dia');
await ms[3].js("adelanta(30*6e4);HAZ.ve('juegos');0");nota(await ms[3].js("document.body.textContent.includes('Mira qué ha pasado')"),'y pasado un rato, se levanta solo y avisa de que se puede ver');
await ms[0].js("adelanta(30*6e4);HAZ.ve('gala');0");await cabe(ms[0],'el diploma');await toca(ms[0],'[data-a="gala.diploma"]');await ms[0].hasta("!!document.querySelector('.diploma')&&document.querySelector('.diploma').naturalWidth===1080",15000);await foto(ms[0],'diploma');
if(process.argv[2]){const u=await ms[0].js("(async()=>{const b=await(await fetch(document.querySelector('.diploma').src)).blob();return await new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})})()");(await import('fs')).writeFileSync(process.argv[2]+'/diploma-entero.png',Buffer.from(u,'base64'))}
await o.acaba();
