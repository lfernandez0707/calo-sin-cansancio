/* Enciende sw.js. ?sw=no lo apaga y borra sus copias en este aparato; ?sw=si lo vuelve a encender.
   En local está apagado salvo con ?sw=si, para que al desarrollar no salgan archivos viejos. */
(()=>{
 if(!('serviceWorker' in navigator)||/\/pruebas\//.test(location.pathname))return;
 const base=new URL('./',location.href.split(/[?#]/)[0]),local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
 const orden=new URLSearchParams(location.search).get('sw'),CLAVE='calo-sw:'+base.pathname;
 let modo=null;try{if(orden==='si'||orden==='no')localStorage.setItem(CLAVE,orden);modo=localStorage.getItem(CLAVE)}catch(e){modo=orden}
 async function apagar(){
  for(const r of await navigator.serviceWorker.getRegistrations())if(r.scope===base.href){
   const w=r.active;if(w)await new Promise(ok=>{const c=new MessageChannel();c.port1.onmessage=ok;w.postMessage('apagar',[c.port2]);setTimeout(ok,4000)});
   await r.unregister()}
  if(window.caches)for(const k of await caches.keys())if(k.startsWith('calo:'+base.pathname+':'))await caches.delete(k);
  if(orden==='no'&&typeof toast==='function')toast('Copia sin conexión apagada en este aparato');
 }
 async function encender(){
  const reg=await navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.pathname,updateViaCache:'none'});reg.update().catch(()=>{});
  const {active}=await navigator.serviceWorker.ready;if(document.fonts)await document.fonts.ready;
  active.postMessage({letras:performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.startsWith('https://fonts.gstatic.com/'))});
 }
 const ya=()=>((modo==='no'||local&&modo!=='si')?apagar():encender()).catch(()=>{});
 if(document.readyState==='complete')ya();else addEventListener('load',ya);
})();
