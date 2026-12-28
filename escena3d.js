/* ================= ESCENA 3D: un solo lienzo para todo lo que la tele pinta en tres dimensiones =================
   La biblioteca (lib/tres.js, three.js recortado; cómo se hace, en CONTINUAR.md) solo se baja cuando un juego la pide, y en los móviles, solo en los juegos que la usan ahí (los helados).
   La tele rehace #app en cada pantalla: el lienzo no se tira, se vuelve a colgar donde toque con pon().
   Si no hay WebGL2, si no baja o si va a tirones, hay() pasa a falso, y quien la usa pinta su versión plana. `?3d=no` en la dirección la apaga en ese aparato y `?3d=si` la enciende. */
const Escena3D=(()=>{
 let T=null,R=null,cv=null,esc1=null,cam=null,cada=null,raf=0,mal=false,bajando=null,alFallar=null,ult=0,cu=0,suma=0,baja=0,obs=null,fijo=false,dos=null,an=0,al=0;
 try{const q=/[?&]3d=(no|si)/.exec(location.search);if(q)localStorage.setItem('calo-3d',q[1]);const v=localStorage.getItem('calo-3d');if(v==='no')mal=true;fijo=v==='si'/* pase lo que pase */}catch(e){}
 const puede=()=>{if(mal)return false;if(cv)return true;try{const c=document.createElement('canvas'),g=c.getContext('webgl2',{failIfMajorPerformanceCaveat:false});if(!g)mal=true;else{const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}catch(e){mal=true}return!mal};
 function falla(e){if(mal)return;mal=true;console.warn('Sin 3D',e||'');para();if(cv)cv.remove();if(alFallar)alFallar()}
 function carga(){
  if(!puede())return Promise.reject(Error('sin 3D'));if(T)return Promise.resolve(T);
  return bajando=bajando||import('./lib/tres.js').then(m=>{T=m;R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});cv=R.domElement;cv.className='lienzo3d';cv.setAttribute('aria-hidden','true');R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;Luz3D.inicia(T,R);
   cv.addEventListener('webglcontextlost',e=>{e.preventDefault();falla('se ha perdido el lienzo')});return T}).catch(e=>{bajando=null;falla(e);throw e})}
 /* cuánto se afina: 1 es un punto por punto. En una tele de 4K no hace falta más, y si va a tirones se baja */
 function mide(){const p=cv&&cv.parentNode;if(!p||!cam)return;const w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;R.setPixelRatio([Math.min(1.5,devicePixelRatio||1),.8,.55][baja]);R.setSize(w,h,false);an=w;al=h;cam.aspect=w/h;cam.updateProjectionMatrix();if(dos)dos.cams.forEach(c=>{c.aspect=w/2/h;c.updateProjectionMatrix()})}
 /* f(t, dt), en segundos, antes de cada cuadro. pp, pantalla partida: {va(): si toca partirla, cams: [izquierda, derecha], antes(k): justo antes de pintar cada mitad} */
 function pon(donde,escena,camara,f,pp=null){
  if(mal||!R)return false;Luz3D.viste(escena);esc1=escena;cam=camara;cada=f;dos=pp;if(cv.parentNode!==donde){donde.prepend(cv);if(obs)obs.disconnect();if(typeof ResizeObserver!=='undefined'){obs=new ResizeObserver(mide);obs.observe(donde)}}mide();
  if(!raf){ult=0;cu=suma=0;raf=requestAnimationFrame(cuadro)}return true}
 function cuadro(t){
  raf=0;if(!cv||!cv.isConnected||!esc1){return}if(performance.now()<cla){raf=requestAnimationFrame(cuadro);return}const dt=ult?(t-ult)/1000:0;ult=t;
  try{if(cada)cada(t/1000,Math.min(.1,dt));sacude(performance.now(),1);if(Luz3D.pinta(esc1,cam,dos,baja,t/1000));else if(dos&&dos.va()){R.setScissorTest(true);dos.cams.forEach((c,k)=>{R.setViewport(k*an/2,0,an/2,al);R.setScissor(k*an/2,0,an/2,al);dos.antes(k);R.render(esc1,c)});R.setScissorTest(false);R.setViewport(0,0,an,al)}else R.render(esc1,cam)}catch(e){falla(e);return}
  /* la primera media docena no cuenta: se están preparando los colores. Con la pestaña tapada, tampoco */
  if(!fijo&&dt&&dt<1&&++cu>6){suma+=dt;if(cu>=46){const m=suma/40;cu=6;suma=0;if(m>(baja?.055:.026)){if(baja<2){baja++;cu=0;if(baja===2)R.shadowMap.enabled=false,esc1.traverse(o=>{if(o.material)o.material.needsUpdate=true});mide()}else if(m>.08){falla('va a tirones');return}}}}
  raf=requestAnimationFrame(cuadro)}
 /* un golpe: la imagen se clava tres cuadros y la cámara da una sacudida de dos décimas. f: de 0 a 1. Con «reducir movimiento», nada */
 let gol=0,gf=0,cla=0;const golpe=f=>{if(!raf||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const n=performance.now();if(n-gol<260)return;gol=n;gf=Math.min(1,f);cla=n+(f>=.7?48:0)};
 const sacude=(t,k)=>{const u=(t-gol)/210;if(u<0||u>1)return;const c=dos&&dos.va()?dos.cams:[cam],a=(1-u)*(1-u)*gf*.0075*k;c.forEach(q=>{const w=t*.06;q.rotation.x+=Math.sin(w*1.7)*a;q.rotation.z+=Math.sin(w*2.3+1)*a*1.2;q.rotation.y+=Math.sin(w*1.3+2)*a})};
 function para(){cancelAnimationFrame(raf);raf=0;esc1=cam=cada=dos=null}
 function libera(e){if(!e)return;e.traverse(o=>{if(o.geometry)o.geometry.dispose();[].concat(o.material||[]).forEach(m=>{if(m.map&&!m.map.fija)m.map.dispose();m.dispose()})})}

 /* ---- piezas: el material de luz3d.js y un contorno fino de tinta ---- */
 const TINTA=0x1b120c,mat=(c,x={})=>Luz3D.mat(c,x);
 let tinta=null;
 /* g: la forma. borde: grosor del contorno; se dibuja la misma forma un poco hinchada y vista por dentro */
 function pieza(g,m,borde=.05,sombra=true){
  const o=new T.Mesh(g,typeof m==='object'?m:mat(m));o.castShadow=sombra;o.receiveShadow=true;if(borde){const q=hinchada(g,borde*.45);tinta=tinta||new T.MeshBasicMaterial({color:TINTA,side:T.BackSide});const b=new T.Mesh(q,tinta.clone());b.material.side=T.BackSide;o.add(b)}return o}
 /* cada punto se separa hacia fuera desde el centro de su forma: vale también para las esquinas de las cajas */
 function hinchada(g,k){
  const q=g.clone(),p=q.attributes.position,n=q.attributes.normal,m={};for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e3)).join(),s=m[c]=m[c]||[0,0,0];s[0]+=n.getX(i);s[1]+=n.getY(i);s[2]+=n.getZ(i)}
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=m[[x,y,z].map(v=>Math.round(v*1e3)).join()],l=Math.hypot(...s)||1;p.setXYZ(i,x+s[0]/l*k,y+s[1]/l*k,z+s[2]/l*k)}return q}
 /* todo un grupo quieto, en unas pocas mallas: una por textura y otra con los contornos. De cientos de piezas a menos de una docena, que es lo que cuesta pintar */
 function funde(g){
  g.updateMatrixWorld(true);const C=new Map(),B={p:[],n:[]},v=new T.Vector3(),q=new T.Matrix4(),k=new T.Color();let sombra=false;
  g.traverse(o=>{if(!o.isMesh||!o.visible)return;const tin=o.material.side===T.BackSide,mp=o.material.map||null,e=o.geometry,p=e.attributes.position,n=e.attributes.normal,c=e.attributes.color,u=e.attributes.uv,ix=e.index,N=ix?ix.count:p.count;let d=B;if(!tin){d=C.get(mp);if(!d)C.set(mp,d={p:[],n:[],c:[],u:[]});if(o.castShadow)sombra=true}q.copy(o.matrixWorld);k.copy(o.material.color);const nm=q.clone().invert().transpose();
   for(let i=0;i<N;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(p,j).applyMatrix4(q);d.p.push(v.x,v.y,v.z);v.fromBufferAttribute(n,j).transformDirection(nm);d.n.push(v.x,v.y,v.z);if(!tin){c?d.c.push(c.getX(j),c.getY(j),c.getZ(j)):d.c.push(k.r,k.g,k.b);if(mp)u?d.u.push(u.getX(j),u.getY(j)):d.u.push(0,0)}}
   e.dispose();o.material.dispose()});
  const r=new T.Group(),mk=(d,m)=>{const e=new T.BufferGeometry(),pon=(a,l,t)=>{if(l&&l.length)e.setAttribute(a,new T.Float32BufferAttribute(l,t))};pon('position',d.p,3);pon('normal',d.n,3);pon('color',d.c,3);pon('uv',d.u,2);const o=new T.Mesh(e,m);r.add(o);return o};
  C.forEach((d,mp)=>{const o=mk(d,mat(0xffffff,{vertexColors:true,...(mp?{map:mp}:{})}));o.castShadow=sombra;o.receiveShadow=true});if(B.p.length)mk(B,new T.MeshBasicMaterial({color:TINTA,side:T.BackSide}));return r}
 /* la cara de alguien en un redondel de su color, siempre mirando a la tele */
 const fuente=c=>{const s=String(c||''),m=/<image[^>]*href="([^"]+)"/.exec(s)||/<img[^>]*src="([^"]+)"/.exec(s);return m?m[1].replace(/&amp;/g,'&'):/^\s*<svg/.test(s)?'data:image/svg+xml,'+encodeURIComponent(s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="368" height="488" ')):s};
 function cara(html,color,lado=1){
  const L=160,c=document.createElement('canvas');c.width=c.height=L;const g=c.getContext('2d'),x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;
  const pinta=i=>{g.clearRect(0,0,L,L);g.beginPath();g.arc(L/2,L/2,L/2-3,0,7);g.fillStyle='#1b120c';g.fill();g.beginPath();g.arc(L/2,L/2,L/2-9,0,7);g.fillStyle=color;g.fill();g.save();g.beginPath();g.arc(L/2,L/2,L/2-22,0,7);g.fillStyle='#fff6dc';g.fill();g.clip();if(i&&i.naturalWidth){const w=L-34,h=w*i.naturalHeight/i.naturalWidth;g.drawImage(i,(L-w)/2,22+Math.min(0,(L-44-h)*.12),w,h)}g.restore();x.needsUpdate=true};
  pinta();const i=new Image();i.onload=()=>pinta(i);i.src=fuente(html);const s=new T.Sprite(new T.SpriteMaterial({map:x,depthTest:false,transparent:true}));s.scale.set(lado,lado,1);s.renderOrder=9;return s}
 return{puede,hay:()=>!mal,carga,pon,para,libera,mat,pieza,funde,cara,fuente,get T(){return T},siFalla(f){alFallar=f},nivel:()=>baja,golpe}
})();
