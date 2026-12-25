/* «Cara a cara» sin internet. Su ámbito es solo cara.html: no se mezcla con sw.js, que lleva el resto del juego
   (y que borra de su copia lo que no nombra index.html; por eso este guarda aparte, con otro nombre).
   La página, de la red primero, y si falla o tarda más de 4 s, de la copia. Lo demás, de la copia.
   Una versión nueva solo sustituye a la guardada cuando ha bajado entera. */
const BASE=new URL('./',self.location).href,PAG=BASE+'cara.html',COPIA='cara:'+new URL(BASE).pathname+':1',ESPERA=4000;
const DIBUJOS=['img/corto/fondo.webp',...Array.from({length:16},(_,i)=>`img/corto/g${i+1}.webp?c=2`),...Array.from({length:8},(_,i)=>`img/corto/pose${i+1}.webp`),
 /* un dibujo por juego de cara-juegos.js: al añadir uno, su id aquí */
 ...'bomba c_maletines c_robar c_mentiroso c_mimica c_anuncio c_doblaje c_sinreir c_palabra c_espejo c_cancion c_objeto c_torre c_suena c_labios c_quiensoy c_cinco c_telepatia'.split(' ').map(i=>`img/iconos/${i}.webp`)].map(x=>BASE+x);
const letra=u=>/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
async function baja(c,u){const r=await fetch(u,{cache:'no-cache',credentials:'omit'});if(!r.ok)throw Error(u);await c.put(u,r.clone());return r}
async function guardar(html){
 if(!html.includes('cara.js'))throw Error('no es la página');
 const c=await caches.open(COPIA),urls=new Set(DIBUJOS);
 for(const m of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)){const u=new URL(m[1].replace(/&amp;/g,'&'),BASE);if(u.href.startsWith(BASE)||u.host==='fonts.googleapis.com'&&u.pathname!=='/')urls.add(u.href)}
 await Promise.all([...urls].map(async u=>{const v=/[?&]v=/.test(u);if(v&&await c.match(u))return;
  try{const r=await baja(c,u);
   /* las letras: solo los alfabetos latinos de las tres que usa la página */
   if(letra(u)){const t=await r.text();await Promise.all(t.split('@font-face').filter(b=>/Chango|Oleo Script Swash|Vollkorn/.test(b)&&/U\+0000-00FF/.test(b)).map(b=>(b.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/)||[])[0]).filter(Boolean).map(async f=>{if(!await c.match(f))await baja(c,f)}))}
  }catch(e){if(!letra(u)&&!await c.match(u))throw e}}));
 await c.put(PAG,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 for(const k of await c.keys())if(/[?&]v=/.test(k.url)&&!urls.has(k.url))await c.delete(k)}
const pide=()=>fetch(PAG,{cache:'no-cache',credentials:'omit'}).then(r=>{if(!r.ok||r.redirected)throw Error('página '+r.status);return r});
async function pagina(ev){
 const red=pide();ev.waitUntil(red.then(r=>r.clone().text()).then(guardar).catch(()=>{}));
 const copia=await(await caches.open(COPIA)).match(PAG);if(!copia)return red.then(r=>r.clone());
 return Promise.race([red.then(r=>r.clone(),()=>copia),new Promise(ok=>setTimeout(ok,ESPERA,copia))])}
async function resto(ev){const c=await caches.open(COPIA),u=ev.request.url,ya=await c.match(u);
 if(!ya)return fetch(ev.request);if(!/[?&]v=/.test(u)&&!letra(u))ev.waitUntil(baja(c,u).catch(()=>{}));return ya}
self.addEventListener('install',ev=>{self.skipWaiting();ev.waitUntil(pide().then(r=>r.text()).then(guardar))});
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch',ev=>{const q=ev.request;if(q.method!=='GET'||q.headers.has('range'))return;
 if(q.mode==='navigate'){if(q.url.split(/[?#]/)[0]===PAG)ev.respondWith(pagina(ev));return}
 if(q.url.startsWith(BASE)||letra(q.url))ev.respondWith(resto(ev))});
