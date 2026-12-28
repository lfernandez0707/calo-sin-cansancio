/* El aviso del modo oscuro: solo en Samsung Internet y una sola vez.   node pruebas/viaje-oscuro.mjs [carpeta de capturas] */
import{arranca,pausa}from './viaje-moviles.mjs';const o=await arranca({n:2,dir:process.argv[2]}),{ms:[a,b],nota,cabe,foto,toca}=o,sale=m=>m.js("$('hoja').open&&$('hoja').textContent.includes('¿Lo ves oscuro?')");
await a.di('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Linux; Android 16; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36'});
const abre=async(m,i)=>{await m.ve('about:blank');await m.ve(o.url(i));await m.di('Page.bringToFront');await m.hasta('!!V&&!!C')};
await abre(a,0);await a.hasta("$('hoja').open",8000);nota(await sale(a),'en Samsung sale el aviso');await cabe(a,'aviso');await foto(a,'oscuro');await toca(a,'#hoja [data-a="cierra"]');
await abre(a,0);await pausa(3500);nota(!await sale(a),'y no se repite');await abre(b,1);await pausa(3500);nota(!await sale(b),'en los demás navegadores no sale');await o.acaba();
