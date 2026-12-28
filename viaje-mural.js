/* El mural: una imagen con las fotos del álbum de uno, para guardarla o pasarla. Se pinta en el propio móvil y no sale de él hasta que alguien la comparte */
const Mural=(()=>{
 const W=1080,M=48,H=22,TIT='Anton,Impact,sans-serif',TXT='"Inter Tight",system-ui,sans-serif';let foto=null,url='',haciendo=false;
 const trae=u=>new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
 const cols=n=>n<2?1:n<5?2:n<13?3:4;
 /* l: [{u: dirección de la foto, t: nombre del sitio}] */
 async function pinta(l,quien){
  const n=l.length,k=cols(n),w=(W-2*M-(k-1)*H)/k,pie=k<3?74:58,alto=w+pie,filas=Math.ceil(n/k),Y=250,c=document.createElement('canvas');c.width=W;c.height=Math.round(Y+filas*(alto+H)+80);const x=c.getContext('2d');
  await Promise.all([document.fonts.load('60px Anton'),document.fonts.load('700 40px "Inter Tight"')]).catch(()=>{});
  x.fillStyle='#2f6a55';x.fillRect(0,0,c.width,c.height);x.textBaseline='alphabetic';
  const pon=(t,a,b,q,f,col,max)=>{x.fillStyle=col;x.textAlign='center';do{x.font=f.replace('%',q);q-=2}while(q>14&&x.measureText(t).width>max);x.fillText(t,a,b)};
  pon('ZARAGOZA',W/2,140,120,`%px ${TIT}`,'#fff8ef',W-2*M);pon(`El viaje de ${quien}`,W/2,205,46,`700 %px ${TXT}`,'#e3b45c',W-2*M);
  /* de una en una: con sesenta fotos abiertas a la vez, un móvil justo se queda sin memoria */
  for(let i=0;i<n;i++){const f=Math.floor(i/k),enFila=Math.min(k,n-f*k),a=(W-enFila*w-(enFila-1)*H)/2+(i%k)*(w+H),b=Y+f*(alto+H),g=await trae(l[i].u);
   x.fillStyle='#fff8ef';x.fillRect(a,b,w,alto);const p=Math.round(w*.035),q=w-2*p;x.fillStyle='#d9d2c7';x.fillRect(a+p,b+p,q,q);
   if(g){const s=Math.min(g.width,g.height);x.drawImage(g,(g.width-s)/2,(g.height-s)/2,s,s,a+p,b+p,q,q)}
   pon(l[i].t,a+w/2,b+w+pie*.55,k<3?34:k<4?27:22,`700 %px ${TXT}`,'#17120e',q)}
  pon(`27 a 29 de diciembre de 2026 · ${n} ${n===1?'foto':'fotos'}`,W/2,c.height-36,30,`600 %px ${TXT}`,'#fff8ef',W-2*M);return c}
 return{cols,
  async abre(l,quien){if(haciendo||!l.length)return;haciendo=true;U.toast('Pegando las fotos…');try{const c=await pinta(l,quien),b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.88));if(!b)throw 0;foto=new File([b],'mi-viaje-zaragoza.jpg',{type:'image/jpeg'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);
    if(typeof vista!=='undefined'&&vista!=='album'||document.querySelector('dialog[open]'))return;
    U.hoja(`<h2>Tu mural</h2><img class="diploma" src="${url}" alt="Mural con tus fotos del viaje"><div class="dos"><button class="bt rojo" data-a="album.pasa">Compartir</button><button class="bt" data-a="cierra">Cerrar</button></div><a class="min" href="${url}" download="mi-viaje-zaragoza.jpg">Guardar la imagen</a>${C.fin?'':'<p class="nota">Ojo: quien lo vea sabrá qué sitios has encontrado.</p>'}`)}catch(e){U.toast('Este móvil no ha podido hacer el mural')}finally{haciendo=false}},
  async comparte(){if(foto&&navigator.canShare&&navigator.canShare({files:[foto]}))try{return await navigator.share({files:[foto]})}catch(e){if(e.name==='AbortError')return}U.toast('Usa «Guardar la imagen»')}}})();
