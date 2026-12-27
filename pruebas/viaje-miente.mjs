/* El Cuñado Miente en cinco móviles: contar, votar, destapar.   node pruebas/viaje-miente.mjs [carpeta de capturas] */
import{arranca}from './viaje-moviles.mjs';
const o=await arranca({n:5,dir:process.argv[2]}),{ms,toca,nota,cabe,foto}=o,[a,b,c,d,e]=ms,va=async(m,x)=>{await m.js(`HAZ.ve('${x}');0`)},pide=async(m,q)=>{if(!await toca(m,q))nota(false,'no se puede tocar '+q)},E='C.est.miente',R=`Object.values(${E}.r)`;
for(const m of ms)await va(m,'miente');await cabe(c,'inicio');await foto(c,'miente-1-inicio',true);
await pide(c,'[data-a="miente.contar"]');await cabe(c,'elegir sitio');await foto(c,'miente-2-elegir');await pide(c,'#hoja [data-a="miente.saca"]');
await c.hasta(`${R}.length===1`);await cabe(c,'contar tapado');await foto(c,'miente-3-tapado',true);
const visto=await c.js("$('app').innerText"),h=await c.js(`Viaje.deJuego('miente').HISTORIAS[${R}[0].h]`);nota(!visto.includes(h[2].slice(0,30))&&!/Trola|Verdad/.test(visto.replace('Destapar la verdad','')),'la historia sale tapada');
await pide(c,'[data-a=destapa]');await cabe(c,'contar');await foto(c,'miente-4-contar',true);
await va(b,'juegos');for(const m of[a,b,d,e])await m.hasta(`${R}.length===1`);const t=await b.js("document.querySelector('.j-miente').innerText");nota(/Vota/.test(t)&&!/Trola|Verdad/.test(t),'la tarjeta avisa sin contar el secreto');await foto(b,'miente-5-tarjeta');await va(b,'miente');await cabe(b,'votar');await foto(b,'miente-6-votar',true);
const id=await c.js(`${R}[0].i`),voto=(m,v)=>pide(m,`[data-a="miente.voto"][data-x="${id}:${v}"]`);await voto(a,h[1]);await voto(b,1-h[1]);await cabe(b,'votado');await foto(b,'miente-7-votado',true);
nota(!/Has votado/.test(await b.js("$('app').innerText")),'el voto propio queda tapado');await pide(b,'[data-a=destapa]');await foto(b,'miente-8-ver-voto',true);
await c.hasta(`Object.keys(${E}.voto['${id}']||{}).length===2`);
/* d se queda sin conexión y su voto lo apunta quien cuenta */
await d.js('corta(true);0');await pide(c,'[data-a="miente.mano"]');await cabe(c,'de quién es el voto');await foto(c,'miente-9-mano');await pide(c,'#hoja [data-el="5"]');await cabe(c,'qué vota');await pide(c,`#hoja [data-x="${id}:5:${1-h[1]}"]`);await c.hasta(`${E}.mano['${id}'][5]!==undefined`);
await pide(c,'[data-a="miente.abre"]');await foto(c,'miente-10-pregunta');await pide(c,'#hsi');for(const m of[a,b,c,e])await m.hasta(`${R}[0].fin==='abre'`);
nota(await a.js('C.pts[2]-Viaje.SALIDA')===2&&await a.js('C.pts[4]-Viaje.SALIDA')===4,'acertar da 2 y engañar a dos, 4');for(const[m,n]of[[a,'acierta'],[b,'engañado'],[c,'cuenta'],[e,'no votó']]){await cabe(m,'solución: '+n);await foto(m,'miente-11-'+n.replace(/\W/g,''),true)}
await voto(d,h[1]);await d.js('corta(false);0');await d.hasta(`${R}[0].fin==='abre'`,15000);await c.hasta('C.est.miente.voto["'+id+'"][5]===undefined||C.pts[5]===Viaje.SALIDA+0');nota(await d.js('C.pts[5]-Viaje.SALIDA')===await c.js('C.pts[5]-Viaje.SALIDA'),'al volver la conexión, los dos móviles dicen lo mismo');
/* quien cuenta desaparece: lo destapa otro a los cinco minutos */
await pide(b,'[data-a="miente.contar"]');await pide(b,'#hoja [data-a="miente.saca"]');await b.hasta(`${R}.length===2`);const i2=await b.js(`${R}.find(r=>r.p===3).i`);await b.js('corta(true);0');await a.hasta(`${R}.length===2`);await pide(a,`[data-a="miente.voto"][data-x="${i2}:1"]`);await pide(a,'[data-a="miente.ayuda"]');nota(!await a.js(`${E}.r['${i2}'].fin`),'antes de cinco minutos hay que esperar');
await o.adelanta(.1);await pide(a,'[data-a="miente.ayuda"]');await pide(a,'#hsi');nota(await a.js(`${E}.r['${i2}'].fin`)==='abre','después la destapa otro');await cabe(a,'dos contadas');await foto(a,'miente-12-dos',true);
await va(a,'noti');await foto(a,'miente-13-diario',true);await o.acaba();
