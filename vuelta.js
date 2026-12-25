/* ================= NO IRSE Y VOLVER SOLO: lo comparten index.html y menu.html =================
   enciende(): la pantalla no se apaga mientras la página se ve. El permiso se pierde al salir de ella, al recargar y con la batería baja:
   se vuelve a pedir al volver y en cada toque. Donde no existe o no lo dan, un vídeo mudo de dos píxeles.
   apunta/ultima/olvida: en qué sala estaba este móvil y quién era, doce horas. Una por página: 'juego' y 'menu' */
const Vuelta=(()=>{
 let luz=null,quiere=false,pide=false,video=null;
 async function enciende(){
  quiere=true;if(document.hidden||pide||luz&&!luz.released)return;
  if(navigator.wakeLock){pide=true;try{const l=luz=await navigator.wakeLock.request('screen');l.addEventListener('release',()=>{if(luz===l)luz=null});return}catch(e){luz=null}finally{pide=false}}
  reserva()}
 function reserva(){try{
  if(!video){const c=document.createElement('canvas');if(!c.captureStream)return;c.width=c.height=2;const x=c.getContext('2d');let n=0;x.fillRect(0,0,2,2);
   video=document.createElement('video');video.muted=true;video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');video.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
   video.srcObject=c.captureStream(2);document.body.append(video);setInterval(()=>{x.fillStyle=n++%2?'#000':'#010101';x.fillRect(0,0,2,2)},500)}
  const p=video.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
 const otra=()=>{if(quiere)enciende()};
 document.addEventListener('visibilitychange',otra);addEventListener('pageshow',otra);addEventListener('focus',otra);
 for(const e of['pointerup','click'])addEventListener(e,otra,{passive:true,capture:true});/* el primer toque: algunos navegadores no lo dan sin él */

 const DURA=12*36e5,K=q=>'calo-vuelta-'+q;
 function ultima(q){try{const x=JSON.parse(localStorage.getItem(K(q)));if(x&&/^[A-Z]{4}$/.test(x.c)&&typeof x.n==='string'&&Date.now()-x.t<DURA)return x;if(x)localStorage.removeItem(K(q))}catch(e){}return null}
 let ap={};
 function apunta(q,c,n,f){const v=c+n+f;if(ap.v===v&&Date.now()-ap.t<60000)return;ap={v,t:Date.now()};try{localStorage.setItem(K(q),JSON.stringify({c,n,f,t:ap.t}))}catch(e){}}
 const olvida=q=>{ap={};try{localStorage.removeItem(K(q))}catch(e){}};
 return{enciende,apunta,ultima,olvida}})();
