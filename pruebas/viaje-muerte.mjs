/* A quien matan le sale en su móvil, y solo en el suyo.   node pruebas/viaje-muerte.mjs [carpeta de capturas] */
import{arranca,pausa}from './viaje-moviles.mjs';const o=await arranca({n:4,dir:process.argv[2],hora:Date.UTC(2026,11,28,10)}),{ms,toca,nota,cabe,foto}=o;
const R="Viaje.deJuego('asesino').ronda(C.est.asesino,C.cod)",sale=m=>m.js("$('hoja').open&&$('hoja').textContent.includes('Te han matado')");
await ms[0].hasta('C.gente.length===4');await ms[0].js("apunta('asesino.empieza',C.gente);0");for(const m of ms)await m.hasta('!!C.est.asesino.r');
const l=await ms[0].js(R+'.l'),de=p=>ms[[2,3,4,5].indexOf(p)],[a,b,c,d]=l.map(de);
/* el objeto se lee: el texto no es del color del fondo */
await a.di('Page.bringToFront');await a.js(`apunta('asesino.gana',[C.est.asesino.r.i,${l[3]}]);HAZ.ve('asesino');0`);await toca(a,'[data-a="destapa"]');await pausa(400);
const lum=x=>{const c=x.match(/[\d.]+/g).slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},col=await a.js("[getComputedStyle(document.querySelector('.as-victima p b')).color,getComputedStyle(document.body).backgroundColor,document.querySelector('.as-victima p b').textContent]"),[x,y]=[lum(col[0]),lum(col[1])].sort((p,q)=>q-p);
nota((x+.05)/(y+.05)>3&&col[2].length>3,'se lee a quién y con qué: '+col[2]);await cabe(a,'víctima');await foto(a,'victima',true);await cabe(d,'asesino');
/* mata desde su pantalla, sin haber apostado nadie más */
await a.js("HAZ.ve('asesino');0");await b.js("HAZ.ve('asesino');0");
await b.di('Page.bringToFront');await a.js(`apunta('asesino.mata',[C.est.asesino.r.i,${l[1]}]);0`);
await b.hasta("$('hoja').open&&$('hoja').textContent.includes('Te han matado')",12000);nota(true,'a la víctima le salta el aviso');await pausa(1900);await cabe(b,'aviso');await foto(b,'muerte-aviso');
nota(!await sale(a)&&!await sale(c)&&!await sale(d),'a los demás no les sale nada');nota(await b.js("$('app').textContent.includes('Has muerto')&&!$('app').textContent.includes('Ver mi víctima')"),'y ya no tiene víctima');
nota(await a.js(R+`.mi[V.yo].v`)===l[2],'quien mata pasa a la víctima siguiente');
await toca(b,'#hoja [data-a="cierra"]');await b.ve('about:blank');await b.ve(o.url(ms.indexOf(b)));await b.hasta('!!V&&!!C');await pausa(2500);nota(!await sale(b),'al volver a abrir no se repite');
/* con la página cerrada: le sale al abrirla */
await c.ve('about:blank');await a.js(`apunta('asesino.mata',[C.est.asesino.r.i,${l[2]}]);0`);await pausa(1500);await c.ve(o.url(ms.indexOf(c)));await c.di('Page.bringToFront');await c.hasta("!!V&&$('hoja').open&&$('hoja').textContent.includes('Te han matado')",15000);nota(true,'si tenía la página cerrada, le sale al abrirla');
/* no es verdad: revive, y si le matan de nuevo vuelve a salir */
await toca(c,'#hoja [data-a="asesino.niega"]');await toca(c,'#hsi');await c.hasta(R+'.vivo(V.yo)');await a.hasta(R+`.vivo(${l[2]})`);nota(await a.js(R+'.mi[V.yo].v')===l[2],'con «sigo en pie» revive y vuelve a ser su víctima');nota(JSON.stringify(await a.js("Viaje.deJuego('asesino').falsas(C.est.asesino)"))===JSON.stringify([[l[0],1]]),'y queda apuntado a quien mintió');
await pausa(1100);await a.js(`apunta('asesino.mata',[C.est.asesino.r.i,${l[2]}]);0`);await c.hasta("$('hoja').open&&$('hoja').textContent.includes('Te han matado')",12000);nota(true,'si le matan otra vez, vuelve a salir');await toca(c,'#hoja [data-a="cierra"]');
/* si lo dice la propia persona, no hace falta avisarla */
await d.js("apunta('asesino.muere',[C.est.asesino.r.i]);0");await pausa(2200);nota(!await sale(d),'quien dice «me han matado» no recibe el aviso');await o.acaba();
