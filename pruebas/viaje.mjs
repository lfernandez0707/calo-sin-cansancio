/* El viaje con siete móviles.   node pruebas/viaje.mjs [carpeta de capturas] [juego: solo ese] */
import{arranca,pausa}from './viaje-moviles.mjs';const dir=process.argv[2],uno=process.argv[3];
if(uno){const o=await arranca({n:3,dir});for(const[k,m]of o.ms.entries()){await m.js(`HAZ.ve('${uno}');0`);await o.cabe(m,uno+' '+k);await o.foto(m,uno+'-'+k,true)}await o.acaba()}
const o=await arranca({n:7,dir}),{ms,toca,nota,cabe,foto}=o;nota(true,'los siete se ven entre ellos');
await foto(ms[0],'juegos',true);const cromo=async(m,i)=>{await m.js("HAZ.ve('album');0");await toca(m,`[data-a="album.toca"][data-x="${i}"]`);await toca(m,'#hsi')};
await cromo(ms[0],0);await ms[1].hasta('C.pts[2]===Viaje.SALIDA+9');await cromo(ms[1],0);await ms[0].hasta('C.pts[3]===Viaje.SALIDA+6');nota(true,'cromo: 9 al primero y 6 al segundo');await foto(ms[0],'album',true);
await ms[2].js('corta(true);0');await ms[3].js('corta(true);0');nota(await ms[2].js("$('red').textContent.includes('Sin conexión')"),'avisa de que no hay conexión');await cromo(ms[2],3);await cromo(ms[3],4);nota(await ms[2].js('C.pts[4]-Viaje.SALIDA')===9&&await ms[0].js('C.pts[4]-Viaje.SALIDA')===0,'sin conexión se puntúa en el propio móvil');
await ms[2].js('corta(false);0');await ms[3].js('corta(false);0');for(const m of ms)await m.hasta('C.pts[4]===Viaje.SALIDA+9&&C.pts[5]===Viaje.SALIDA+9',15000);nota(true,'al volver la conexión llega a todos');
/* como lo guardaba la versión anterior, sin lo leído ni las reglas vistas */await ms[2].js('delete V.leido;delete V.reglas;guardaV();0');await ms[2].ve('about:blank');await ms[2].ve(o.url(2));await ms[2].hasta('!!V&&V.yo===4&&C.pts[4]===Viaje.SALIDA+9');nota(true,'al cerrar y abrir sigue donde estaba');
await ms[0].js("Object.keys(localStorage).filter(k=>k[0]==='Q').forEach(k=>localStorage.removeItem(k));0");await ms[2].ve('about:blank');await ms[2].ve(o.url(2));await ms[2].hasta('!!V');await pausa(6500);
const x=await o.movil(320,568);await x.ve(o.url('nuevo','#'+o.cod));await x.hasta("!!document.getElementById('une')");await foto(x,'entrada');await x.js("$('une').requestSubmit();0");await x.hasta('Object.keys(V.todo).length===7&&saca().pts[4]===Viaje.SALIDA+9',15000);nota(true,'si se vacía el servidor, los móviles lo reponen');await cabe(x,'quién eres');
const i0=await ms[0].js('C.est.album.de[2][0]');for(const m of[ms[1],ms[2]]){await m.js("HAZ.ve('noti');0");await toca(m,`[data-a=mentira][data-x="${i0}"]`)}for(const m of ms)await m.hasta('C.pts[2]===Viaje.SALIDA+0&&C.pts[3]===Viaje.SALIDA+9',15000);nota(true,'dos «¡Mentira!» anulan el cromo en todos');await foto(ms[1],'noti',true);
await toca(ms[1],`[data-a=creo][data-x="${i0}"]`);for(const m of ms)await m.hasta('C.pts[2]===Viaje.SALIDA+9&&C.pts[3]===Viaje.SALIDA+6',15000);nota(true,'arrepentirse lo devuelve');
for(const m of[ms[1],ms[2]])for(const v of['juegos','album','noti','tabla','gala']){await m.js(`HAZ.ve('${v}');0`);await cabe(m,v)}await ms[0].js("HAZ.ve('tabla');0");await foto(ms[0],'tabla',true);
nota(new Set(await Promise.all(ms.map(m=>m.js('C=saca();JSON.stringify([C.pts,C.d,C.cerrados])')))).size===1,'los siete acaban con las mismas cuentas');
await o.acaba();
