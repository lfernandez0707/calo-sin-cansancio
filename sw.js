/* El cuñado sabelotodo: abre rápido y sin conexión.
   - index.html: siempre de la red primero; la copia guardada solo sale si no hay red o tarda demasiado.
   - archivos con ?v=N: de la copia. Al cambiar N son otra dirección y se bajan nuevos.
   - lib/, img/ y manifest (sin ?v=): de la copia, y se renuevan por detrás para la siguiente apertura.
   - sonidos/efectos/*.mp3: igual, pero solo los pide la tele. La música no se guarda: ocupa mucho y tiene respaldo.
   - musica/, sonidos/musica/, pruebas/ y todo lo demás: ni se tocan.
   Para apagarlo en un aparato: abrir la web con ?sw=no (y ?sw=si para volver a encenderlo).
   Para apagarlo en todos: publicar este archivo con ACTIVO=false. */
const ACTIVO=true,MAX_FOTOS=60,ESPERA=6000;
const BASE=new URL('./',self.location).href,INDICE=BASE+'index.html',VIAJE=BASE+'viaje.html';/* el viaje se juega fuera de casa: también se abre sin cobertura */
/* otras webs del mismo dominio comparten almacén: el nombre lleva la carpeta y solo se borra lo propio */
const PROPIO='calo:'+new URL(BASE).pathname+':',WEB=PROPIO+'web-1',FOTOS=PROPIO+'fotos-1';
const enCurso=new Map();let apagado=!ACTIVO;
async function borrarTodo(){for(const k of await caches.keys())if(k.startsWith(PROPIO))await caches.delete(k)}

/* baja una dirección una sola vez aunque la pidan a la vez la página y el guardado */
function bajar(url,almacen){
 let p=enCurso.get(url);
 if(!p){
  p=(async()=>{const r=await fetch(url,{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout?AbortSignal.timeout(45000):undefined});
   if(r.ok&&r.status===200&&!r.redirected&&!apagado)try{await(await caches.open(almacen)).put(url,r.clone())}catch(e){}
   return r})();
  enCurso.set(url,p);const fin=()=>enCurso.delete(url);p.then(fin,fin);
 }
 return p.then(r=>r.clone());
}
async function deCopia(url,almacen){const c=await caches.open(almacen);return await c.match(url)||bajar(url,almacen)}
async function deCopiaYRenueva(ev,url){
 const c=await(await caches.open(WEB)).match(url);if(!c)return bajar(url,WEB);
 ev.waitUntil(bajar(url,WEB).catch(()=>{}));return c;
}
/* el índice guardado solo cambia cuando están guardados todos sus archivos: sin red nunca se mezclan versiones */
async function guardarVersion(html){
 if(apagado)return;if(!html.includes('id="app"'))throw Error('no es el juego');
 const c=await caches.open(WEB),urls=new Set();
 /* si la página del viaje no baja, se conserva la que hubiera, con sus archivos */
 let viaje=await fetch(VIAJE,{cache:'no-cache',credentials:'omit'}).then(r=>r.ok&&!r.redirected?r.text():'').catch(()=>'');const nuevo=viaje.includes('id="app"');if(!nuevo){const v=await c.match(VIAJE);viaje=v?await v.text():''}
 for(const m of (html+viaje).matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)){
  const u=new URL(m[1].replace(/&amp;/g,'&'),BASE);
  if(u.href.startsWith(BASE)||u.host==='fonts.googleapis.com'&&u.pathname!=='/')urls.add(u.href)}
 await Promise.all([...urls].map(async u=>{if(await c.match(u))return;const r=await bajar(u,WEB).catch(e=>{if(u.startsWith(BASE))throw e});if(r&&!r.ok&&u.startsWith(BASE))throw Error(u)}));
 if(apagado)return;await c.put(INDICE,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));if(nuevo)await c.put(VIAJE,new Response(viaje,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 for(const k of await c.keys())if(k.url.startsWith(BASE)&&/[?&]v=/.test(k.url)&&!urls.has(k.url))await c.delete(k);
}
const pedirIndice=()=>fetch(INDICE,{cache:'no-cache',credentials:'omit'}).then(r=>{if(!r.ok||r.redirected)throw Error('índice '+r.status);return r});
async function portada(ev){
 const red=pedirIndice();
 ev.waitUntil(red.then(r=>r.clone().text()).then(guardarVersion).catch(()=>{}));
 const copia=await(await caches.open(WEB)).match(INDICE);
 if(!copia)return red.then(r=>r.clone());
 return Promise.race([red.then(r=>r.clone(),()=>copia),new Promise(ok=>setTimeout(ok,ESPERA,copia))]);
}
/* el viaje: de la red; si tarda o no hay, la copia, que trae todos sus archivos */
async function viajar(){
 const red=fetch(VIAJE,{cache:'no-cache',credentials:'omit'}),copia=await(await caches.open(WEB)).match(VIAJE);if(!copia)return red;
 return Promise.race([red.then(r=>r.ok?r:copia,()=>copia),new Promise(ok=>setTimeout(ok,3000,copia))]);
}
async function foto(ev){
 const url=ev.request.url,c=await caches.open(FOTOS),ya=await c.match(url);if(ya)return ya;
 /* con CORS: una copia opaca ocuparía varios megas de cuota por foto */
 let r;try{r=await bajar(url,FOTOS)}catch(e){return fetch(ev.request)}
 ev.waitUntil((async()=>{const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-MAX_FOTOS)))await c.delete(x)})());
 return r;
}

self.addEventListener('install',ev=>{self.skipWaiting();if(ACTIVO)ev.waitUntil(pedirIndice().then(r=>r.text()).then(guardarVersion))});
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 if(!ACTIVO){await borrarTodo();await self.registration.unregister();
  /* el trabajador anterior puede estar acabando una descarga: se repasa */
  await new Promise(ok=>setTimeout(ok,3000));return borrarTodo()}
 for(const k of await caches.keys())if(k.startsWith(PROPIO)&&k!==WEB&&k!==FOTOS)await caches.delete(k);
 await self.clients.claim();
})()));
/* arranque.js avisa de las letras que ha usado la página en la primera visita */
self.addEventListener('message',ev=>{
 if(ev.data==='apagar'){apagado=true;ev.waitUntil(Promise.race([Promise.allSettled([...enCurso.values()]),new Promise(ok=>setTimeout(ok,1500))]).then(borrarTodo).then(()=>ev.ports[0]&&ev.ports[0].postMessage(1)));return}
 if(ACTIVO&&ev.data&&Array.isArray(ev.data.letras))ev.waitUntil(Promise.all(ev.data.letras.filter(u=>String(u).startsWith('https://fonts.gstatic.com/')).slice(0,30).map(u=>deCopia(u,WEB).catch(()=>{}))))});
if(ACTIVO)self.addEventListener('fetch',ev=>{
 const q=ev.request;if(apagado||q.method!=='GET'||q.headers.has('range'))return;
 const u=new URL(q.url);
 if(u.href.startsWith(BASE)){
  const ruta=u.pathname.slice(new URL(BASE).pathname.length);
  if(ruta===''||ruta==='index.html')return ev.respondWith(portada(ev));
  if(ruta==='viaje.html'){ev.waitUntil(pedirIndice().then(r=>r.text()).then(guardarVersion).catch(()=>{}));return ev.respondWith(viajar())}
  if(/^sonidos\/efectos\/[\w-]+\.mp3$/.test(ruta))return ev.respondWith(deCopiaYRenueva(ev,u.href));
  if(/^(musica|pruebas)\//.test(ruta)||ruta==='sw.js'||!/\.(js|css|png|jpe?g|svg|webp|webmanifest)$/.test(ruta))return;
  return ev.respondWith(u.searchParams.has('v')?deCopia(u.href,WEB):deCopiaYRenueva(ev,u.href));
 }
 if(u.host==='fonts.googleapis.com')return ev.respondWith(deCopiaYRenueva(ev,u.href));
 if(u.host==='fonts.gstatic.com')return ev.respondWith(deCopia(u.href,WEB));
 if((u.host==='upload.wikimedia.org'||u.host==='thumb.wikimedia.org')&&q.destination==='image')return ev.respondWith(foto(ev));
});
