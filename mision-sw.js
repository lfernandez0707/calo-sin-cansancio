/* Copia de «Misión secreta» para abrirla sin conexión en mitad de la cena. Solo manda en mision.html: el resto del juego lo lleva sw.js.
   La página, de la red primero y, si no hay o tarda, de la copia. Lo demás, de la copia: al cambiar el ?v= es otra dirección.
   El nombre del almacén no empieza por «calo:» para que sw.js no lo borre. */
const BASE=new URL('./',self.location).href,PAGINA=BASE+'mision.html',CAJA='calo-mision:'+new URL(BASE).pathname,ESPERA=4000;
const DIBUJOS=['fondo','p1',...Array.from({length:22},(_,i)=>'g'+(i+1))].map(n=>BASE+'img/corto/'+n+'.webp'+(/^g/.test(n)?'?c=3':''));
const pide=()=>fetch(PAGINA,{cache:'no-cache',credentials:'omit'}).then(r=>{if(!r.ok||r.redirected)throw Error('página '+r.status);return r});
async function mete(c,u){const r=await fetch(u,{credentials:'omit'});if(r.ok)await c.put(u,r.clone());return r}
/* la página nueva solo sustituye a la guardada cuando están todos sus archivos: nunca se mezclan versiones */
async function guarda(html){
 const c=await caches.open(CAJA),urls=new Set(DIBUJOS);
 for(const m of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)){const u=new URL(m[1].replace(/&amp;/g,'&'),BASE);if(u.href.startsWith(BASE)||u.host==='fonts.googleapis.com'&&u.pathname!=='/')urls.add(u.href)}
 await Promise.all([...urls].map(async u=>{if(await c.match(u))return;try{if((await mete(c,u)).ok)return}catch(e){}if(u.startsWith(BASE)&&!DIBUJOS.includes(u))throw Error(u)}));
 await c.put(PAGINA,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 for(const k of await c.keys())if(k.url.startsWith(BASE)&&/[?&]v=/.test(k.url)&&!urls.has(k.url))await c.delete(k)}
async function pagina(ev){const red=pide();ev.waitUntil(red.then(r=>r.clone().text()).then(guarda).catch(()=>{}));
 const copia=await(await caches.open(CAJA)).match(PAGINA);if(!copia)return red.then(r=>r.clone());
 return Promise.race([red.then(r=>r.clone(),()=>copia),new Promise(ok=>setTimeout(ok,ESPERA,copia))])}
async function deCopia(u){const c=await caches.open(CAJA);return await c.match(u)||mete(c,u)}
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(pide().then(r=>r.text()).then(guarda))});
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch',ev=>{const q=ev.request,u=new URL(q.url);if(q.method!=='GET'||q.headers.has('range'))return;
 if(u.origin+u.pathname===PAGINA)return ev.respondWith(pagina(ev));
 if(u.href.startsWith(BASE)&&/\.(js|css|webp|png)$/.test(u.pathname)||u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com')ev.respondWith(deCopia(u.href))});
