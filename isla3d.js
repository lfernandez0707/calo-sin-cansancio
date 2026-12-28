/* ================= LA ISLA EN 3D =================
   Otra manera de pintar el tablero de la isla, con las mismas reglas y los mismos carteles. isla.js decide y llama a pon(); aquí solo se dibuja.
   Se apaga y se enciende en Ajustes («Isla en 3D»). Sin 3D, isla.js pinta los fondos dibujados de siempre. La cueva sigue siendo un dibujo.
   El terreno sale solo del camino: cada isla es su línea (linea), sus colores y lo que tiene alrededor (llena). */
const Isla3D=(()=>{
 const CLAVE='calo-isla3d';let quiero=true,mundo=null,ult=null,caja=null,pend=false,avisa=null;try{quiero=localStorage.getItem(CLAVE)!=='0'}catch(e){}
 const on=()=>quiero&&Escena3D.hay()&&Escena3D.puede();
 const pone=v=>{quiero=!!v;try{localStorage.setItem(CLAVE,quiero?'1':'0')}catch(e){}if(!quiero)suelta()};
 const E3=Escena3D,LARGO=2.05/* de casilla a casilla */;
 /* ---- los caminos: u de 0 a 1 → [x, y, z], con y hacia arriba y z hacia quien mira ---- */
 function ese(calles,ancho,sep,sube,onda=0){/* calles rectas unidas por medias vueltas, de delante hacia atrás */
  const r=sep/2,l=ancho-2*r,tr=[];for(let i=0;i<calles;i++){const d=i%2?-1:1;tr.push([l,t=>[-d*l/2+d*l*t,-i*sep]]);if(i<calles-1)tr.push([Math.PI*r,t=>[d*(l/2+Math.sin(t*Math.PI)*r),-i*sep-r+Math.cos(t*Math.PI)*r]])}
  const T=tr.reduce((a,x)=>a+x[0],0),cz=(calles-1)*sep/2;return u=>{let q=Math.min(.999999,Math.max(0,u))*T,k=0;while(q>tr[k][0]){q-=tr[k][0];k++}const[x,z]=tr[k][1](q/tr[k][0]);return[x,sube(u),z+cz+Math.sin(x*.42+k)*onda]}}
 const GIRO=.62,caracol=(R0,R1,vueltas,alto)=>{const n=400,l=[0],p=u=>{const r=R0+(R1-R0)*u,g=Math.PI*GIRO-u*vueltas*2*Math.PI;return[Math.cos(g)*r,.55+alto*Math.pow(u,1.12),Math.sin(g)*r]};for(let i=1;i<=n;i++){const a=p((i-1)/n),b=p(i/n);l.push(l[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))}
  return u=>{const q=Math.max(0,Math.min(1,u))*l[n];let a=0,b=n;while(b-a>1){const m=(a+b)>>1;if(l[m]<=q)a=m;else b=m}return p((a+(q-l[a])/(l[b]-l[a]||1))/n)}};
 /* plazas: tierra de más, llana, fuera del camino: [x, z, radio, altura, arena]. risco: el color de los muros; peana: la de las casillas */
 const MUNDOS={
  a:{cielo:0x7cc6dc,mar:0x2f93a6,espuma:0xd8f3f2,R:21,linea:ese(4,27,6.6,u=>.6+1.5*u+Math.sin(u*9)*.2,.7),risco:0xcbb391,peana:[0x8a5a2b,0xc98f52],suelo:[0xf0d99c,0xe9cf8b,0x8dbf6a,0x77ad58],llena:puerto,luz:[1.45,2.3],
   plazas:[[-7,16.2,4.6,.5,1],[1,16.8,4.6,.5,1],[9,16,4.4,.5,1],[15.5,-14,4.6,2.1],[8,-16.2,4.4,2.1],[0,-16.4,4.4,2.1],[-8,-16.6,4,2.1]]},
  b:{cielo:0x14223f,mar:0x173a5c,espuma:0x8fb4cc,R:21,linea:ese(4,27,6.6,u=>.6+4.4*u,.3),risco:0x7d7088,peana:[0x3d4459,0x7c88a3],suelo:[0x8d99ad,0x7f8ba1,0x7a6c86,0x6d607a],llena:fabrica,luz:[1.5,1.7],noche:1,
   plazas:[[-6,17,4.8,.6],[0,17.4,4.8,.6],[6,17,4.8,.6],[-5,-16.4,4.6,5],[0,-16.6,4.8,5],[5,-16.4,4.6,5],[13.5,-14.6,4.4,5]]},
  m:{cielo:0x8fc4dd,mar:0x2f8ba3,espuma:0xe6f6f8,R:21.5,linea:caracol(16.6,4.7,1.86,8.2),radio:[16.6,4.7,1.86,8.2],risco:0xb7aea6,peana:[0x9a8f86,0xeef5f8],suelo:[0xe7d6a6,0x9dbb86,0xe4edf2,0xffffff],llena:montana,luz:[1.4,2.1],nieva:1,
   plazas:[[-13,17,4.4,.55,1],[14.5,15.5,4.6,.55]]}};
 const C3=Cosas3D,{G3,pz,VIVOS,azar}=C3;

 /* ================= EL REPARTO =================
    Nada se pone a ojo: cada cosa se mide, ocupa su sitio de verdad (con su giro) y solo cabe donde no pisa el camino, ni un muro, ni otra cosa,
    apoya en terreno llano y no le tapa el camino a la cámara. pon() la deja donde se le pide o en el hueco bueno más cercano; si no hay, no se pone. */
 function medir(g){g.updateMatrixWorld(true);const v=new E3.T.Vector3(),q={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,h:0,a0:1e9,a1:-1e9,b0:1e9,b1:-1e9};g.traverse(o=>{if(!o.isMesh||!o.visible||o.material.side===E3.T.BackSide)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.y>-.2){q.x0=Math.min(q.x0,v.x);q.x1=Math.max(q.x1,v.x);q.z0=Math.min(q.z0,v.z);q.z1=Math.max(q.z1,v.z)}q.h=Math.max(q.h,v.y);if(v.y<.35){q.a0=Math.min(q.a0,v.x);q.a1=Math.max(q.a1,v.x);q.b0=Math.min(q.b0,v.z);q.b1=Math.max(q.b1,v.z)}}});if(q.a0>q.a1)Object.assign(q,{a0:q.x0,a1:q.x1,b0:q.z0,b1:q.z1});return q}
 const pisa=(a,b)=>{/* dos rectángulos girados: si hay un eje que los separa, no se tocan */const ej=[a.g,a.g+Math.PI/2,b.g,b.g+Math.PI/2];return ej.every(w=>{const ux=Math.cos(w),uz=-Math.sin(w),r=q=>q.w*Math.abs(Math.cos(q.g-w))+q.d*Math.abs(Math.sin(q.g-w));return Math.abs((a.x-b.x)*ux+(a.z-b.z)*uz)<r(a)+r(b)+.1})};
 function reparto(m){
  const mo=m.d.isla==='m',giro=(x,z,g)=>g+(mo?Math.atan2(x,z):0);
  const huella=(q,x,z,g,k)=>{const c=Math.cos(g),s=Math.sin(g),lx=(q.x0+q.x1)/2*k,lz=(q.z0+q.z1)/2*k;return{x:x+lx*c+lz*s,z:z-lx*s+lz*c,w:(q.x1-q.x0)/2*k,d:(q.z1-q.z0)/2*k,g}};
  m.cabe=(q,x,z,g,k,o={})=>{
   const c=Math.cos(g),s=Math.sin(g),en=(lx,lz)=>[x+lx*k*c+lz*k*s,z-lx*k*s+lz*k*c],hu=huella(q,x,z,g,k);if(m.huecos.some(h=>pisa(h,hu)))return null;const lej=o.camino||1.62;let mi=1e9,ma=-1e9;
   for(const a of[0,.25,.5,.75,1])for(const b of[0,.5,1]){const[u,v]=en(q.x0+(q.x1-q.x0)*a,q.z0+(q.z1-q.z0)*b);if(m.dist(u,v)<lej)return null;const[u2,v2]=en(q.a0+(q.a1-q.a0)*a,q.b0+(q.b1-q.b0)*b),y=m.alto(u2,v2);mi=Math.min(mi,y);ma=Math.max(ma,y);if(!o.agua&&y<.33)return null}
   if(ma-mi>(o.des||.16))return null;
   if(!o.tapa){const H=q.h*k,l=mo?Math.hypot(x,z)||1:1,dx=mo?-x/l:0,dz=mo?-z/l:-1;for(let t=.3;t<H*1.15;t+=.35)for(const a of[hu.x-hu.w*.6*Math.abs(c),hu.x+hu.w*.6*Math.abs(c)]){const u=(mo?hu.x:a)+dx*(t+hu.d*.5),v=hu.z+dz*(t+hu.d*.5);if(m.dist(u,v)<.85&&t<1.15*(mi+H-m.junto[1]-.3))return null}}
   return{y:mi,hu}};
  /* o: {g: giro, k: tamaño, r: cuánto se puede apartar del sitio pedido, vivo: fn} */
  m.pon=(g,x,z,o={})=>{const q=g.medida||(g.medida=medir(g)),k=o.k||1;for(let r=0;r<=(o.r===undefined?3:o.r);r+=.35)for(let i=0,n=r?Math.ceil(r*9):1;i<n;i++){const w=i/n*2*Math.PI+r,u=x+Math.cos(w)*r,v=z+Math.sin(w)*r,a=giro(u,v,o.g||0),s=m.cabe(q,u,v,a,k,o);if(!s)continue;m.huecos.push(s.hu);g.position.set(u,s.y-.02,v);g.rotation.y=a;g.scale.setScalar(k);let f=g;if(o.vivo){f=E3.funde((()=>{const q=G3(),p=g.position.clone(),e=g.rotation.y;g.position.set(0,0,0);g.rotation.y=0;g.scale.setScalar(1);q.add(g);const t=G3();t.p=p;t.e=e;q.t=t;return q})());f.position.set(u,s.y-.02,v);f.rotation.y=a;f.scale.setScalar(k);m.e.add(f);m.vivos.push([f,o.vivo])}else m.deco.add(g);return{x:u,y:s.y,z:v,g:a,k,o:f}}
   if(!o.vivo)E3.libera(g);m.sinSitio=(m.sinSitio||0)+1;return null};
  /* n cosas por la zona: u, el tramo del camino; d, a qué distancia de él. Se prueba en muchos sitios y se queda en el primero bueno */
  m.siembra=(n,fn,o={})=>{const r=m.r;for(let i=0;i<n;i++){const g=fn(i),k=(o.k||.85)*(1+(r()-.5)*.24);g.medida=medir(g);let ok=null;for(let j=0;j<130&&!ok;j++){const x=(r()-.5)*2*m.D.R,z=(r()-.5)*2*m.D.R,d=m.dist(x,z),uu=m.ju/160,[a,b]=o.d||[1.7,4.4];if(d<a||d>b||o.u&&(uu<o.u[0]||uu>o.u[1])||o.en&&!o.en(x,z))continue;ok=m.pon(g,x,z,{...o,k,g:(r()-.5)*(o.gira===undefined?.7:o.gira),r:0})}if(!ok&&g.parent===null)E3.libera(g)}}}
 const vuela=(m,g,fn)=>{const o=E3.funde(g),q=G3();q.add(o);m.e.add(q);m.vivos.push([q,fn]);return q};

 /* ================= LOS TRES MUNDOS ================= en las eses, las calles van en z = 9.9, 3.3, -3.3 y -9.9, y los jardines, entre ellas */
 function puerto(m){
  const F=m.pon(C3.faro(),-8.6,-16.6,{k:.95,r:2.5,tapa:1});if(F){const g=new E3.T.ConeGeometry(1.3,10,20,1,true);g.translate(0,-5,0);g.rotateZ(Math.PI/2);const h=new E3.T.Mesh(g,new E3.T.MeshBasicMaterial({color:0xfff3b0,transparent:true,opacity:.17,depthWrite:false,side:E3.T.DoubleSide}));h.position.set(F.x,F.y+6.55*F.k,F.z);m.e.add(h);m.vivos.push([h,(o,t)=>{o.rotation.y=t*.6}])}
  /* el muelle, al final del camino, y el barco que espera */
  const e=m.fin,mu=C3.muelle(6);mu.position.set(e.x+e.tx*.2,e.y-.34,e.z+e.tz*.2);mu.rotation.y=Math.atan2(-e.tz,e.tx);m.deco.add(mu);const b=vuela(m,C3.velero(),(o,t)=>{o.position.y=-.42+Math.sin(t*1.1)*.07;o.rotation.z=Math.sin(t*.8)*.025});b.position.set(e.x+e.tx*4.2,0,e.z+e.tz*4.2+2.7);b.rotation.y=.12;
  /* el pueblo, en la explanada del fondo */
  const M=m.pon(C3.molino(),13.5,-15,{k:1.05,tapa:1});if(M)vuela(m,C3.aspas(),(o,t)=>{o.rotation.z=t*.7}).position.set(M.x+Math.sin(M.g)*1.1,M.y+2.55*M.k,M.z+Math.cos(M.g)*1.1);
  [[9.5,-15.4],[6.6,-15.8],[3.6,-15.6],[.6,-15.8],[-2.4,-15.6],[-5.2,-15.5],[8,-18.2],[4.8,-18.4],[1.6,-18.4]].forEach(([x,z],k)=>m.pon(C3.casa(k),x,z,{k:.98,r:1.2,g:(k%3-1)*.12}));m.siembra(8,k=>C3.abeto(0,0,k),{en:(x,z)=>z<-13,d:[1.8,9],k:.85});
  /* entre calles: la plaza de la fuente, el mercado y el paseo de palmeras */
  m.pon(C3.fuente(),-1,-6.6,{k:.92,r:2});[-1,1].forEach(s=>{m.pon(C3.banco(),-1+s*2.5,-6.6,{g:s*-.5});m.pon(C3.farola(),-1+s*3.8,-6.7)});[[-8.5,-6.7],[6,-6.6],[8.7,-6.7]].forEach(([x,z],k)=>m.pon(C3.casa(k+2),x,z,{r:1.5}));
  [-6.5,-3.7,-.9,1.9,4.7].forEach((x,k)=>m.pon(C3.puesto(k),x,-.05,{k:.95,r:1}));[-9.2,7.3].forEach((x,k)=>m.pon(C3.cajon(k+1),x,0,{k:.9}));
  [-7,-3.5,0,3.5,7].forEach((x,k)=>m.pon(C3.palmera(k),x,6.6,{k:.92,r:1.2}));[-5.2,1.7].forEach((x,k)=>m.pon(C3.banco(),x,6.5,{r:1}));
  /* la playa */
  [[-9,16.3],[-5.5,17],[-2,16.5],[2,17.2],[5.5,16.5],[9.2,16.6]].forEach(([x,z],k)=>m.pon(C3.sombrilla(k),x,z,{k:1.02,g:(k%2-.5)*.3,r:1.5}));m.pon(C3.castillo(),-7.3,18.4,{k:.95});m.pon(C3.castillo(),3.7,19,{k:.8});m.pon(C3.barca(0x1f6f78),11.5,18,{g:.5,agua:1,des:.5});m.siembra(9,k=>C3.palmera(k),{en:(x,z)=>z>12.5,d:[1.8,8],k:.85});
  m.siembra(16,k=>C3.arbusto(k),{k:.8});m.siembra(12,k=>C3.flores(k),{k:1.1});m.siembra(9,k=>C3.roca(k),{k:.75});m.siembra(5,k=>C3.regalo(VIVOS[k%6],.6),{k:.9});
  for(let i=0;i<7;i++){const g=G3();pz(g,C3.bola(.15,8),0xffffff,0,0,0,.02).scale.x=2;pz(g,C3.cono(.05,.16,6),0xf0a030,.34,0,0,0).rotation.z=-Math.PI/2;const q=G3(),al=[-1,1].map(s=>{const w=new E3.T.Mesh(C3.caja(.2,.03,.7),new E3.T.MeshBasicMaterial({color:0xf4f7fa}));w.geometry.translate(0,0,s*.38);q.add(w);return[w,s]});q.add(g);m.e.add(q);const R=9+i*2.6,H=8+i%3*1.6;m.vivos.push([q,(o,t)=>{const a=t*(.2+i*.012)+i*1.4;o.position.set(Math.cos(a)*R,H+Math.sin(t+i)*.5,Math.sin(a)*R*.8);o.rotation.y=-a-Math.PI/2;al.forEach(([w,s])=>w.rotation.x=s*Math.sin(t*7+i)*.5)}])}}
 function fabrica(m){
  const F=m.pon(C3.fabrica(),0,-16.3,{r:2,tapa:1,k:.98});if(F)C3.BOCAS.forEach(([x,y,z])=>m.humo.push([F.x+x*F.k,F.y+y*F.k,F.z+z*F.k]));
  const e=m.fin,mu=C3.muelle(6);mu.position.set(e.x+e.tx*.2,e.y-.34,e.z+e.tz*.2);mu.rotation.y=Math.atan2(-e.tz,e.tx);m.deco.add(mu);
  const GR=m.pon(C3.grua(),12,-14.5,{r:3,tapa:1,k:.95});m.pon(C3.pila(1),14.5,-15.5,{r:3,tapa:1});
  /* el tren de juguete, en la explanada de delante, alrededor de su árbol */
  const y=.64,v=C3.via([[-6.5,17],[-5,15.3],[0,14.9],[5,15.3],[6.5,17],[5,18.9],[0,19.5],[-5,18.9]].map(([x,z])=>[x,y-.05,z]));m.deco.add(v);m.huecos.push({x:0,z:15.2,w:6,d:.75,g:0},{x:0,z:19.1,w:6,d:.8,g:0},{x:-6,z:17,w:.9,d:2,g:0},{x:6,z:17,w:.9,d:2,g:0});
  [C3.locomotora(),...[0xc8281c,0xf0b428,0x4a78c0].map(C3.vagon)].forEach((g,i)=>vuela(m,g,(o,t)=>{const u=((t*1.5-i*1.62)/v.largo%1+1)%1,p=v.curva.getPointAt(u),a=v.curva.getTangentAt(u);o.position.set(p.x,p.y+.12,p.z);o.rotation.y=Math.atan2(-a.z,a.x)}));m.vias=v;
  m.pon(C3.abeto(1,1),0,17.3,{k:1.05,r:.6,tapa:1});[-3.2,3.2].forEach((x,k)=>m.pon(C3.pila(k),x,17.2,{k:.9}));[-1.8,1.8].forEach((x,k)=>m.pon(k?C3.tambor():C3.bloques(),x,17,{k:.95}));
  /* entre calles: las cintas de regalos, las calderas y los juguetes ya hechos */
  const cinta=(x,z,L,k)=>{const p=m.pon(C3.cinta(L),x,z,{r:1.5});if(!p)return;for(let i=0;i<4;i++)vuela(m,C3.regalo(VIVOS[(i+k)%6],.48),(o,t)=>{const u=((t*.13+i/4)%1),x=-L/2+.3+u*(L-.6);o.position.set(p.x+x*Math.cos(p.g),p.y+.74,p.z-x*Math.sin(p.g));o.scale.setScalar(Math.min(1,u*9,(1-u)*9))})};
  cinta(-3,6.5,5,0);cinta(4.5,-.05,5,2);m.pon(C3.pila(0),1.5,6.6);m.pon(C3.cajon(1),4,6.6);m.pon(C3.pila(3),7,6.6);m.pon(C3.cajon(0),-7,6.6);
  [-7,-3.3].forEach(x=>m.pon(C3.caldera(),x,-.05,{r:1.5}));m.pon(C3.tambor(),.3,0);m.pon(C3.bloques(),-9,-.05);
  [[-5,0],[-2,1],[1,0],[4,1],[7,0]].forEach(([x,k])=>m.pon(k?C3.bloques():C3.abeto(1,x===1,Math.abs(x)),x,-6.6,{r:1.2,k:.95}));
  {const p=m.pon(C3.caldera(),-8,-6.6,{r:1.5});if(p)vuela(m,C3.engranaje(.6,0xd3a03c),(o,t)=>{o.rotation.z=t*.9}).position.set(p.x-.2,p.y+2.5,p.z)}
  m.siembra(16,()=>C3.farola(),{k:1,gira:0});m.siembra(16,k=>C3.abeto(1,0,k),{k:.85});m.siembra(9,k=>C3.regalo(VIVOS[k%6],.6),{k:1});m.siembra(6,()=>C3.muneco(),{k:.8});m.siembra(9,k=>C3.arbusto(k,1),{k:.8});m.siembra(6,k=>C3.roca(k,1),{k:.75});vuelaTrineo(m)}
 function vuelaTrineo(m){vuela(m,C3.trineo(),(o,t)=>{const k=(t+18)%38/12;o.visible=k<1;o.position.set(-34+k*68,15+Math.sin(k*Math.PI)*4,-7+k*4);o.rotation.z=.25-k*.5;o.rotation.y=-.06})}
 function montana(m){
  const a=C3.abeto(0,1);a.scale.set(1.75,1.95,1.75);const y=m.alto(0,0);a.position.set(0,y-.05,0);m.huecos.push({x:0,z:0,w:1.7,d:1.7,g:0});m.deco.add(a);m.arbol=y+5.55;for(let i=0;i<7;i++){const w=i*.9,g=C3.regalo(VIVOS[i%6],.5,i%2?0xf0b428:0xfff6dc);g.position.set(Math.cos(w)*2,m.alto(Math.cos(w)*2,Math.sin(w)*2)-.02,Math.sin(w)*2);g.rotation.y=w;m.deco.add(g)}
  /* polar: a tantos grados (0, de frente) y a tanto del centro. La repisa de cada vuelta queda entre el camino y el muro */
  const po=(g,gr,r,o)=>{const w=gr*Math.PI/180;return m.pon(g,Math.sin(w)*r,Math.cos(w)*r,o)};
  {const p=m.pon(C3.pista(),14.5,16,{k:.95,r:2,tapa:1});if(p)[0xc8281c,0x1f6f78,0xf0b428].forEach((c,i)=>vuela(m,C3.patinador(c),(o,t)=>{const w=t*(.7+i*.15)+i*2.1,r=.7+i*.38;o.position.set(p.x+Math.cos(w)*r,p.y+.27,p.z+Math.sin(w)*r);o.rotation.y=-w}))}
  [[-15,17],[-11.5,18.2],[-14,19.5]].forEach(([x,z],k)=>m.pon(C3.sombrilla(k),x,z,{k:.95,r:1.5}));m.siembra(6,k=>C3.palmera(k),{en:(x,z)=>x<-5&&z>10,d:[1.7,8],k:.82});
  po(C3.iglesia(1),62,13.6,{k:.92,r:2,des:.4});for(let i=0;i<13;i++)po(C3.casa(i,1,1),-30+i*21,13.7,{k:.86,r:1.3,des:.35});for(let i=0;i<9;i++)po(C3.casa(i+3,1,1),25+i*32,19.6,{k:.86,r:1.2,des:.3});
  [20,100,175,240].forEach(w=>po(C3.farola(),w,14.2,{r:1.5}));for(let i=0;i<4;i++)po(C3.cabana(),-60+i*80,7.3,{k:.8,r:1.6,des:.4});po(C3.muneco(),0,7.2,{k:.8,r:1.5});po(C3.muneco(),150,7.2,{k:.8,r:1.5});
  m.siembra(44,k=>C3.abeto(1,k%4===0,k),{k:.8,des:.3});m.siembra(12,k=>C3.arbusto(k,1),{k:.75,des:.25});m.siembra(9,k=>C3.roca(k,1),{k:.7,des:.3});m.siembra(4,()=>C3.muneco(),{k:.75});m.siembra(6,k=>C3.regalo(VIVOS[k%6],.6),{k:.9});
  /* el teleférico: dos postes de verdad y dos cabinas que se cruzan */
  const T=E3.T,poste=()=>{const g=G3();pz(g,C3.tx('piedra',C3.caja(.8,.5,.8)),0xb7aea6,0,.05,0,.025);pz(g,C3.tx('chapa',C3.cil(.12,.2,3.9,10)),0x7c88a3,0,2,0,.028);pz(g,C3.caja(1.7,.16,.22),0xc8281c,0,3.9,0,.025);[-.7,.7].forEach(x=>C3.deLado(pz(g,C3.cil(.16,.16,.12,14),0xf0b428,x,4.03,0,.018),'x'));return g},p0=po(poste(),75,19.2,{r:2.5,tapa:1}),p1=po(poste(),75,7.3,{r:1.5,tapa:1,des:.5});
  if(p0&&p1)[-1,1].forEach(s=>{const A=p=>new T.Vector3(p.x+Math.cos(p.g)*.7*s,p.y+4.1,p.z-Math.sin(p.g)*.7*s),a=A(p0),b=A(p1),c=new T.CatmullRomCurve3([a,a.clone().lerp(b,.5).add(new T.Vector3(0,-.3,0)),b]);m.e.add(new T.Mesh(new T.TubeGeometry(c,24,.022,5),new T.MeshBasicMaterial({color:0x3a3f52})));const g=G3();pz(g,C3.tx('chapa',C3.caja(.8,.36,.62)),s>0?0xc8281c:0x1f6f78,0,-1,0,.024);pz(g,C3.caja(.76,.34,.58),0xcfeaf5,0,-.67,0,0);[-.37,.37].forEach(x=>[-.28,.28].forEach(z=>pz(g,C3.caja(.05,.36,.05),0xfff6dc,x,-.67,z,0)));pz(g,C3.caja(.88,.09,.7),0xfff6dc,0,-.46,0,.02);pz(g,C3.cil(.025,.025,.46,6),0x3a3f52,0,-.22,0,0);const gi=Math.atan2(b.x-a.x,b.z-a.z);vuela(m,g,(o,t)=>{const k=.5-.42*Math.cos(t*.2+(s>0?Math.PI:0));c.getPoint(k,o.position);o.rotation.set(0,gi,Math.sin(t*1.4+s)*.05)})});
  vuelaTrineo(m)}
 /* a lo lejos, unos islotes con sus árboles */
 function lejos(m){const n=m.d.isla,no=n==='b',nv=n==='m';[[-36,-44,7,4],[27,-50,9,6],[50,-26,6,4],[-52,-16,6,3.5]].forEach(([x,z,w,h],i)=>{const g=G3(),pon=(r,k,c,y,dx=0)=>{const o=pz(g,C3.bola(r,16),c,dx,y,0,0,false);o.scale.y=k;return o};pon(w,.12,no?0x2c4066:0xe6d5a0,0);pon(w*.86,.34,no?0x24375c:0x6fa565,0);pon(w*.5,h/w*1.5,no?0x1f3050:nv?0xdfe9ef:0x5b9156,0,-w*.2);pon(w*.36,h/w*1.3,no?0x2a3f69:nv?0xf6fafc:0x7ab06c,0,w*.35);g.position.set(x,-.1,z);m.deco.add(g)})}

 /* ---- el suelo, pintado desde arriba en una sola textura: tierra, orilla y riscos difuminados, y el camino encima con el borde limpio ---- */
 function pintaSuelo(m,fino,W,K,ys){
  const D=m.D,T=E3.T,n=m.d.isla,L=2048,c=document.createElement('canvas');c.width=c.height=L;const g=c.getContext('2d'),k=L/W,X=v=>(v+W/2)*k,r=azar(77),hx=v=>'#'+v.toString(16).padStart(6,'0');
  const arena=(u,v)=>{let w=0;for(const[x,z,ra,,a]of D.plazas)if(a)w=Math.max(w,paso(ra+2.6,ra+1.2,Math.hypot(u-x,v-z)));return w},N=K+1,q=document.createElement('canvas');q.width=q.height=N;const x=q.getContext('2d'),im=x.createImageData(N,N),C=D.suelo.map(v=>[v>>16,v>>8&255,v&255]),ro=D.risco,es=[D.espuma>>16,D.espuma>>8&255,D.espuma&255],ma=[D.mar>>16,D.mar>>8&255,D.mar&255],mez=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),paso=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},R3=[ro>>16,ro>>8&255,ro&255],e=W/K;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const y=ys[j*N+i],a=ys[j*N+Math.min(N-1,i+1)]-ys[j*N+Math.max(0,i-1)],b=ys[Math.min(N-1,j+1)*N+i]-ys[Math.max(0,j-1)*N+i],pe=Math.hypot(a,b)/(2*e),ru=Math.sin(i*.33)*Math.cos(j*.29)*.5+Math.sin(i*.11+j*.17)*.5;let o;
   if(n==='m')o=mez(mez(mez(C[0],C[1],paso(1,1.5,y+ru*.25)),C[2],paso(2.8,3.7,y+ru*.3)),C[3],paso(5.5,7,y));else o=mez(C[0],mez(C[2],C[3],paso(-.3,.5,ru)),paso(.36,.62,y+ru*.08));{const w=arena(i*e-W/2,j*e-W/2);if(w)o=mez(o,C[0],w)}
   if(y<.14)o=mez(o,mez(es,ma,paso(.06,.85,-y)),paso(0,.24,.14-y));const p=(j*N+i)*4;im.data[p]=o[0];im.data[p+1]=o[1];im.data[p+2]=o[2];im.data[p+3]=255}
  x.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(q,0,0,N,N,-k*e/2,-k*e/2,L+k*e,L+k*e);
  g.lineCap=g.lineJoin='round';const F=fino.length,raya=(w,col,a=0,b=F-1)=>{g.lineWidth=w*k;g.strokeStyle=col;g.beginPath();for(let i=a;i<=b;i++)g[i>a?'lineTo':'moveTo'](X(fino[i][0]),X(fino[i][2]));g.stroke()};
  /* matas, flores, piedrecitas o huellas: solo donde hay tierra */
  const alt=(u,v)=>ys[Math.round((v+W/2)/e)*N+Math.round((u+W/2)/e)];for(let i=0;i<2600;i++){const u=(r()-.5)*W*.94,v=(r()-.5)*W*.94,y=alt(u,v);if(!(y>.45)||arena(u,v)>.5)continue;const a=X(u),b=X(v),z=r();g.globalAlpha=.55;const nv=n==='m'&&y>3.3||n==='b';
   if(nv){g.fillStyle=n==='b'?(z<.5?'#ffffff22':'#1b120c22'):(z<.5?'#ffffff':'#b9d2e0');g.beginPath();g.ellipse(a,b,(.06+z*.16)*k,(.04+z*.08)*k,z*3,0,7);g.fill()}
   else if(n==='m'&&y<1.3||z<.12){g.fillStyle='#b9975255';g.beginPath();g.arc(a,b,(.04+z*.05)*k,0,7);g.fill()}
   else if(z<.78){g.strokeStyle=z<.45?'#4c7f38':'#a9d482';g.lineWidth=.05*k;g.beginPath();[-1,0,1].forEach(s=>{g.moveTo(a+s*.05*k,b);g.lineTo(a+s*.14*k,b-(.2+z*.1)*k)});g.stroke()}
   else{g.globalAlpha=1;g.fillStyle=['#fff6dc','#f0b428','#e8674f','#c98bd0'][i%4];for(let w=0;w<5;w++){g.beginPath();g.arc(a+Math.cos(w*1.257)*.075*k,b+Math.sin(w*1.257)*.075*k,.05*k,0,7);g.fill()}g.fillStyle='#8a5a2b';g.beginPath();g.arc(a,b,.04*k,0,7);g.fill()}}g.globalAlpha=1;
  const tan=i=>{const a=fino[Math.max(0,i-1)],b=fino[Math.min(F-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;return[(b[0]-a[0])/l,(b[2]-a[2])/l]};
  if(n==='a'){/* paseo de tablas sobre la arena */
   raya(4.2,'#f3dfa655');raya(3.7,hx(D.suelo[0]));raya(3.06,'#6b4322');for(let i=0,ac=0,s=0;i<F-1;i++){const a=fino[i],b=fino[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),[tx,tz]=tan(i);for(ac+=l;ac>.4;ac-=.4,s++){const t=1-ac/l,px=a[0]+(b[0]-a[0])*t,pz1=a[2]+(b[2]-a[2])*t,w=1.4+(r()-.5)*.1;g.lineCap='butt';g.lineWidth=.35*k;g.strokeStyle=['#c98f52','#bd8246','#d39c60','#c4894c'][Math.floor(r()*4)];g.beginPath();g.moveTo(X(px-tz*w),X(pz1+tx*w));g.lineTo(X(px+tz*w),X(pz1-tx*w));g.stroke();[-1,1].forEach(q=>{g.fillStyle='#6b4322';g.beginPath();g.arc(X(px+q*tz*1.22),X(pz1-q*tx*1.22),.04*k,0,7);g.fill()})}}}
  else{const col=n==='b'?()=>['#4b4358','#8fa3c4']:y=>y<1.5?['#ecd9a0','#cbb074']:y<3.6?['#dcc692','#b89a62']:['#c3dbe8','#f8fcff'];
   for(const[w,z]of[[3.5,1],[3,0]])for(let i=0;i<F-1;i++)raya(w,col(fino[i][1])[z],i,i+1);
   /* empedrado: filas de adoquines, cada una corrida media piedra */
   for(let i=0,ac=0,s=0;i<F-1;i++){const a=fino[i],b=fino[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),[tx,tz]=tan(i),an=Math.atan2(tz,tx);for(ac+=l;ac>.42;ac-=.42,s++){const t=1-ac/l,px=a[0]+(b[0]-a[0])*t,pq=a[2]+(b[2]-a[2])*t,y=a[1];for(let u=-2;u<=2;u++){const o=(u+(s%2?.25:-.25))*.56;if(Math.abs(o)>1.3)continue;g.save();g.translate(X(px-tz*o),X(pq+tx*o));g.rotate(an);const z=r();g.fillStyle=n==='b'?['#6a6480','#5d5772','#776f8c'][Math.floor(z*3)]:y<1.5?['#f7e9bd','#efdca8','#fdf2cf'][Math.floor(z*3)]:y<3.6?['#ecd9ab','#e2cd9b','#f3e4bd'][Math.floor(z*3)]:['#deedf5','#d2e5ef','#ecf6fa'][Math.floor(z*3)];g.beginPath();g.roundRect(-.18*k,-.24*k,.36*k,.48*k,.1*k);g.fill();g.restore()}}}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

 /* lo empinado se ve de sillares, con la piedra puesta de lado para que no se estire; en lo llano, un grano fino */
 function conMuros(s,D){s.uniforms.uMu={value:C3.tex('piedra')};s.uniforms.uGr={value:C3.tex('revoco')};s.uniforms.uCo={value:new E3.T.Color(D.risco)};
  s.vertexShader='varying vec3 vPw;varying vec3 vNw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPw=position;vNw=normal;');
  s.fragmentShader='varying vec3 vPw;varying vec3 vNw;uniform sampler2D uMu;uniform sampler2D uGr;uniform vec3 uCo;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {vec3 n=normalize(vNw);float e=smoothstep(.84,.7,n.y)*smoothstep(.05,.35,vPw.y);vec2 u=abs(n.x)>abs(n.z)?vec2(vPw.z,vPw.y):vec2(vPw.x,vPw.y);vec3 m=texture2D(uMu,u*.42).rgb*uCo;vec3 g=texture2D(uGr,vPw.xz*.33).rgb;diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),g,.55),m,e);}`)}

 /* ================= MONTAR UNA ISLA ================= */
 function levanta(d){
  const T=E3.T,D=MUNDOS[d.isla],m={cl:d.clave,D,d,huecos:[],humo:[],vivos:[],R:D.R,e:new T.Scene(),cam:new T.PerspectiveCamera(38,1.4,.1,160),fic:{},nube:null,sit:null,mira:new T.Vector3()},r=azar(d.isla.charCodeAt(0)*977+d.casillas.length);
  const e=m.e,ci=new T.Color(D.cielo);e.background=ci;e.fog=new T.Fog(ci,58,130);e.add(new T.HemisphereLight(D.noche?0x9fb6ff:0xffffff,D.noche?0x51425e:0x8a7a5a,D.luz[0]));const sol=new T.DirectionalLight(D.noche?0xc9d6ff:0xfff1d2,D.luz[1]);sol.position.set(-20,34,18);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:90});sol.shadow.bias=-.001;sol.shadow.normalBias=.05;e.add(sol);if(D.noche)[[-6,5,-7],[6,4,-2],[-4,3.5,5]].forEach(p=>{const l=new T.PointLight(0xffb84a,34,17,1.5);l.position.set(p[0],p[1]+2,p[2]);e.add(l)});
  /* el camino y sus casillas */
  const N=d.casillas.length,L=D.linea,fino=Array.from({length:161},(_,i)=>L(i/160));m.P=d.casillas.map((_,i)=>L(d.meta?(i<N-1?i/(N-.1)*.99:.99):(i+.25)/(N+.7)));
  m.dist=(x,z)=>{let b=1e9;for(let i=0;i<161;i++){const p=fino[i],q=(p[0]-x)**2+(p[2]-z)**2;if(q<b){b=q;m.junto=p;m.ju=i}}return Math.sqrt(b)};
  /* la altura: el camino es llano a lo ancho; entre dos calles, una repisa a la altura de la de delante y un muro bajo la de detrás. Las plazas, llanas */
  const sua=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},peso=(q,h,o)=>{const k=1/(q+.25)**3;o[0]+=h*k;o[1]+=k};
  const alto=(x,z)=>{let b=1e9,h;for(const p of fino){const q=(p[0]-x)**2+(p[2]-z)**2;if(q<b)b=q}b=Math.sqrt(b);
   if(D.radio){const[R0,R1,V,A]=D.radio,r=Math.hypot(x,z),pa=(R0-R1)/V,f=((Math.PI*GIRO-Math.atan2(z,x))/(2*Math.PI)%1+1)%1,hy=n=>.55+A*Math.pow(Math.max(0,Math.min(1,(n+f)/V)),1.12),n=Math.floor((R0-r)/pa-f);/* n: la vuelta de fuera */const ri=R0-(n+1+f)*pa;h=hy(n)+(hy(n+1)-hy(n))*(1-sua(1.72,2.2,r-ri))}
   else{const de=[0,0],at=[0,0];let ba=1e9;for(const p of fino){const q=(p[0]-x)**2+(p[2]-z)**2;if(p[2]>=z)peso(q,p[1],de);else{peso(q,p[1],at);if(q<ba)ba=q}}const hd=de[1]?de[0]/de[1]:null,ha=at[1]?at[0]/at[1]:null;h=hd===null?ha:ha===null?hd:ha+(hd-ha)*(d.isla==='a'?sua(1.6,3.4,Math.sqrt(ba)):sua(1.72,2.2,Math.sqrt(ba)));if(b<1.72){const c=[0,0];for(const p of fino)peso((p[0]-x)**2+(p[2]-z)**2,p[1],c);h=c[0]/c[1]*(1-sua(1.4,1.72,b))+h*sua(1.4,1.72,b)}}
   let bo=b;for(const[u,v,ra,al]of D.plazas){const q=Math.hypot(x-u,z-v);bo=Math.min(bo,q-ra+3);const w=sua(ra+1.3,ra+.2,q)*sua(1.7,2.5,b);if(w)h+=(al-h)*w}
   const orilla=3.1+Math.sin(x*.7)*.3+Math.cos(z*.8+1)*.3,re=D.radio&&Math.hypot(x,z)<15?0:Math.max(0,(bo-orilla)/1.5);return h-re*re*(h+.8)-(re>1?1:0)};m.alto=alto;
  const K=210,W=m.R*2+9,geo=new T.PlaneGeometry(W,W,K,K);geo.rotateX(-Math.PI/2);const p=geo.attributes.position,ys=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=Math.max(-1.4,alto(x,z));p.setY(i,y);ys.push(y)}
  geo.computeVertexNormals();const suelo=new T.Mesh(geo,new T.MeshLambertMaterial({map:pintaSuelo(m,Array.from({length:641},(_,i)=>L(i/640)),W,K,ys),onBeforeCompile:s=>conMuros(s,D)}));suelo.receiveShadow=true;suelo.castShadow=true;e.add(suelo);
  /* el mar, medio transparente: la orilla se ve debajo y se aclara sola */
  const mar=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshBasicMaterial({color:D.mar,transparent:true,opacity:.55}));mar.rotation.x=-Math.PI/2;mar.position.y=-.02;Luz3D.agua(mar);e.add(mar);const fondo=new T.Mesh(new T.PlaneGeometry(260,260),new T.MeshBasicMaterial({color:D.mar}));fondo.rotation.x=-Math.PI/2;fondo.position.y=-1.3;e.add(fondo);m.olas=[];{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';const q=azar(5);for(let i=0;i<16;i++){const x=q()*230+8,y=q()*250,l=14+q()*26;g.globalAlpha=.35+q()*.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y-8,x+l,y);g.stroke()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,16);const o=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshBasicMaterial({map:t,transparent:true,opacity:D.noche?.3:.55,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.y=.01;e.add(o);m.olas.push(o)}
  /* alrededor */
  const deco=m.deco=G3();m.r=r;reparto(m);{const a=L(.985),b=L(1),l=Math.hypot(b[0]-a[0],b[2]-a[2]);m.fin={x:b[0],y:b[1],z:b[2],tx:(b[0]-a[0])/l,tz:(b[2]-a[2])/l}}
  /* las puertas y la salida cruzan el camino, un poco vueltas hacia la cámara para que se vean. q: a cuánto de la casilla, hacia delante o hacia atrás */
  m.cruza=(i,q,f=.5)=>{const A=m.P[i],B=m.P[i+(i?-1:1)],l=Math.hypot(A[0]-B[0],A[2]-B[2]),x=A[0]+(A[0]-B[0])/l*q,z=A[2]+(A[2]-B[2])/l*q,s=i?1:-1,nx=(B[0]-A[0])/l*s,nz=(B[2]-A[2])/l*s,h=Math.hypot(x,z),cx=d.isla==='m'?x/h:0,cz=d.isla==='m'?z/h:1,u=nx*(1-f)+cx*f,v=nz*(1-f)+cz*f;return{x,y:A[1],z,g:Math.atan2(u,v)}};
  d.ctrl.forEach(c=>{const s=m.cruza(c.i,1.72);m.huecos.push({x:s.x,z:s.z,w:2.4,d:.75,g:s.g})});if(d.casillas[0].t==='salida'){const s=m.cruza(0,1.75,.55),g=C3.arcoSalida();g.position.set(s.x,s.y,s.z);g.rotation.y=s.g;e.add(g);m.huecos.push({x:s.x,z:s.z,w:2.1,d:.4,g:s.g})}
  D.llena(m,r);lejos(m);
  /* las casillas: una ficha gruesa con su dibujo encima */
  d.casillas.forEach((c,i)=>peana(m,deco,c,...m.P[i]));
  const fijo=E3.funde(deco);e.add(fijo);
  const tapa=new T.CircleGeometry(1,40);tapa.rotateX(-Math.PI/2);m.tapas=d.casillas.map((c,i)=>{const[x,y,z]=m.P[i],q=c.t==='salida'||c.t==='cima'?1.225:.93,o=new T.Mesh(tapa,new T.MeshBasicMaterial({map:dibujo(c),side:T.DoubleSide}));o.scale.setScalar(q);o.position.set(x,y+.372,z);o.b={y:y+.372,q,g:d.isla==='m'?Math.atan2(x,z):0};e.add(o);return o});
  /* dónde puede caer: aros que laten */
  const aro=new T.RingGeometry(1.1,1.36,36);aro.rotateX(-Math.PI/2);m.aros=Array.from({length:26},()=>{const o=new T.Mesh(aro,new T.MeshBasicMaterial({color:0xffe14d,transparent:true,depthWrite:false}));o.visible=false;e.add(o);return o});
  /* lo que se mueve solo: barcas, humo, nieve o gaviotas */
  m.barcas=[0xc8281c,0x1f6f78,0xe08a1e].map((c,i)=>{const g=E3.funde((()=>{const g=G3();g.add(C3.barca(c));return g})());g.fase=i*2.1;g.radio=26+i*2.2;e.add(g);return g});
  if(m.humo.length){const h=new T.SphereGeometry(.42,10,8);m.nubes=m.humo.flatMap(q=>[0,1,2].map(k=>{const o=new T.Mesh(h,new T.MeshBasicMaterial({color:0xcfd6e2,transparent:true,opacity:.7}));o.q=q;o.k=k/3;e.add(o);return o}))}
  if(D.nieva||D.noche){const n=620,q=new Float32Array(n*3);for(let i=0;i<n;i++){q[i*3]=(r()-.5)*56;q[i*3+1]=r()*24;q[i*3+2]=(r()-.5)*56}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));m.copos=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:.13,transparent:true,opacity:.9}));e.add(m.copos)}
  if(m.arbol){const s=new T.Shape();for(let i=0;i<10;i++){const w=i*Math.PI/5+Math.PI/2,q=i%2?.45:1.05;s[i?'lineTo':'moveTo'](Math.cos(w)*q,Math.sin(w)*q)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});g.translate(0,0,-.1);m.estrella=E3.pieza(g,0xffd23f,.06);m.estrella.position.set(0,m.arbol,0);e.add(m.estrella)}
  m.ctrl={};m.ondas=[];if(!D.noche)[[-20,11,-19,1.5],[15,13,-24,1.9],[27,10,-6,1.2],[-29,12,2,1.4]].forEach(([x,y,z,k],i)=>vuela(m,C3.nube(k),(o,t)=>{o.position.set(x+Math.sin(t*.05+i*2)*5,y+Math.sin(t*.3+i)*.25,z)}));return m}
 /* la tapa de una casilla: su color con luz en el centro, un aro por dentro y el dibujo con relieve */
 function dibujo(c){const T=E3.T,L=256,k=document.createElement('canvas');k.width=k.height=L;const g=k.getContext('2d'),t=new T.CanvasTexture(k),M=L/2;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const num=c.txt!==undefined&&c.txt!=='',claro=num||c.color==='#dff0f2',nor=()=>{g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0};
  const base=()=>{nor();g.fillStyle=c.color;g.fillRect(0,0,L,L);const r=g.createRadialGradient(M,M*.75,10,M,M,M);r.addColorStop(0,claro?'#ffffffcc':'#ffffff4d');r.addColorStop(.55,'#ffffff00');r.addColorStop(1,claro?'#c9a45c88':'#00000059');g.fillStyle=r;g.fillRect(0,0,L,L);
   g.strokeStyle=claro?'#c9a45c':'#fff6dc';g.globalAlpha=claro?.9:.75;g.lineWidth=5;g.beginPath();g.arc(M,M,M-24,0,7);g.stroke();if(!claro){g.fillStyle='#fff6dc';for(let i=0;i<16;i++){const w=i*Math.PI/8;g.beginPath();g.arc(M+Math.cos(w)*(M-11),M+Math.sin(w)*(M-11),4,0,7);g.fill()}}g.globalAlpha=1;g.strokeStyle='#ffffff8c';g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(M,M,M-37,3.55,4.75);g.stroke()};base();
  if(num){g.fillStyle='#2a1a10';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ffffff';g.shadowOffsetY=4;g.font='400 '+(String(c.txt).length>2?92:120)+'px '+getComputedStyle(document.documentElement).getPropertyValue('--tit');g.fillText(c.txt,M,M+8);nor()}
  if(c.svg){const i=new Image();i.onload=()=>{base();g.shadowColor='#1b120c99';g.shadowOffsetY=9;g.drawImage(i,L*.17,L*.16,L*.66,L*.66);nor();t.needsUpdate=true};i.src='data:image/svg+xml,'+encodeURIComponent(c.svg)}return t}
 /* la peana de una casilla: base del material de la isla, cuerpo de su color y aro arriba. Las especiales, de ocho lados y con remaches dorados */
 function peana(m,g,c,x,y,z){const gr=c.t==='salida'||c.t==='cima',q=gr?1.3:.99,esp=c.txt===''||gr,col=new E3.T.Color(c.borde).getHex(),[b1,b2]=m.D.peana,u=G3(),n=esp?8:28;
  const b=pz(u,C3.cil(q*1.13,q*1.22,.3,n),b1,0,-.02,0,.05);pz(u,C3.cil(q*1.07,q*1.13,.07,n),b2,0,.16,0,0);if(esp){b.rotation.y=Math.PI/8;u.children[1].rotation.y=Math.PI/8;for(let i=0;i<8;i++){const w=i*Math.PI/4+Math.PI/8;pz(u,C3.bola(gr?.12:.085,8),0xf0b428,Math.cos(w)*q*1.1,.19,Math.sin(w)*q*1.1,.022)}}
  pz(u,C3.lat([[q*.99,.12],[q*1.02,.17],[q*1.02,.28],[q*.93,.37]],32),col,0,0,0,.03);const a=pz(u,new E3.T.TorusGeometry(q*.945,.052,8,36),esp?0xf6c64e:0xfff6dc,0,.365,0,0);a.rotation.x=Math.PI/2;u.position.set(x,y,z);if(m.d.isla==='m')u.rotation.y=Math.atan2(x,z);g.add(u)}

 /* ---- las fichas ---- cada una es su persona en 3D (cosas3d.js), de pie en una peana de su color */
 function ficha(m,f){const T=E3.T,g=G3(),col=new T.Color(f.c).getHex(),b=G3();pz(b,C3.lat([[0,0],[.62,0],[.65,.06],[.62,.14],[.54,.18],[0,.18]],28),col,0,0,0,.028);pz(b,C3.lat([[.55,.15],[.61,.17],[.55,.2]],28),0xf6c64e,0,0,0,0);g.add(E3.funde(b));const p=C3.persona(f.r,f.c,f.foto);p.g.position.y=.17;g.add(p.g);g.p=p;const fl=E3.pieza(C3.cono(.26,.48,4),0xf0b428,.035);fl.rotation.x=Math.PI;fl.visible=false;g.add(fl);g.fl=fl;g.k=f.k;m.e.add(g);return g}
 const TF=1.22,HUECO=[[[0,0]],[[-.62,.05],[.62,-.05]],[[-.68,.42],[.68,.42],[0,-.6]],[[-.68,.55],[.68,.55],[-.68,-.6],[.68,-.6]]];
 /* d: {clave, isla, meta, casillas:[{t,color,borde,txt,svg}], ctrl:[{i,t,ab}], fichas:[{id,k,c,cara,i}], toca, anda, destinos:[i], fin} — i, dentro de esta isla */
 function pon(donde,d,alFallar){
  ult=d;caja=donde;avisa=alFallar;if(!E3.T){if(!pend){pend=true;E3.carga().then(()=>{pend=false;if(ult&&caja&&caja.isConnected)pon(caja,ult,avisa)}).catch(()=>{pend=false;if(avisa)avisa()})}return}
  E3.siFalla(()=>{mundo=null;if(avisa)avisa()});
  if(!mundo||mundo.cl!==d.clave){suelta(1);const t0=performance.now();try{mundo=levanta(d);mundo.ms=performance.now()-t0}catch(e){console.warn('Isla 3D',e);quiero=false;if(avisa)avisa();return}}
  const m=mundo;m.d=d;
  /* las puertas, detrás de su casilla. Al abrirse se ve cómo se abren, y abiertas se quedan */
  Object.keys(m.ctrl).forEach(i=>{if(!d.ctrl.some(c=>c.i===+i)){m.e.remove(m.ctrl[i].g);E3.libera(m.ctrl[i].g);delete m.ctrl[i]}});
  d.ctrl.forEach(c=>{let p=m.ctrl[c.i];if(!p){p=m.ctrl[c.i]=C3.puerta(c.t);const s=m.cruza(c.i,1.72);p.g.position.set(s.x,s.y,s.z);p.g.rotation.y=s.g;p.g.scale.setScalar(.92);m.e.add(p.g);p.k=c.ab?1:0;p.abre(p.k)}p.meta=c.ab?1:0;if(p.k>p.meta)p.abre(p.k=p.meta)});
  /* las fichas que están en esta isla */
  Object.keys(m.fic).forEach(id=>{const f=d.fichas.find(f=>f.id===id);if(!f||f.k!==m.fic[id].k){m.e.remove(m.fic[id]);E3.libera(m.fic[id]);delete m.fic[id]}});
  d.fichas.forEach(f=>{let g=m.fic[f.id];const j=d.fichas.filter(x=>x.i===f.i),n=j.indexOf(f),[hx,hz]=HUECO[Math.min(4,j.length)-1][n%4],[x,y,z]=m.P[f.i],b=new E3.T.Vector3(x+hx,y+.37,z+hz);
   if(!g){g=m.fic[f.id]=ficha(m,f);g.position.copy(b);g.a=g.b=b;g.t0=-9}else if(!g.b.equals(b)){g.a=g.position.clone();g.b=b;g.t0=performance.now();g.cae=1;g.i=f.i}g.fl.visible=f.id===d.toca;g.toca=f.id===d.toca});
  m.aros.forEach((o,k)=>{const i=d.destinos[k];o.visible=i!==undefined;if(o.visible){const[x,y,z]=m.P[i];o.position.set(x,y+.24,z)}});
  /* la escena de la casilla en la que ha caído alguien: una vez por casilla */
  if(d.escena&&d.escena.n!==m.esN){m.esN=d.escena.n;acaba(m);const p=m.fic[d.escena.id],P=m.P,i=d.escena.i;if(p&&P[i]&&!quieto()){const a=P[Math.min(i,P.length-2)],b=P[Math.min(i,P.length-2)+1],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;m.esc=Casillas3D.lanza(m,d.escena.t,i,p,[(b[0]-a[0])/l,(b[2]-a[2])/l]);m.esc.p=p}}else if(!d.escena&&m.esc&&d.anda)acaba(m);
  E3.pon(donde,m.e,m.cam,vive)}
 function acaba(m){if(!m.esc)return;m.e.remove(m.esc.g);E3.libera(m.esc.g);m.esc.p.fx=null;m.esc=null}
 function vive(t,dt){
  const m=mundo;if(!m)return;const T=E3.T,d=m.d,ahora=performance.now(),q=quieto();let foco=null;
  Object.entries(m.fic).forEach(([id,g])=>{const k=q?1:Math.min(1,(ahora-g.t0)/330);g.position.lerpVectors(g.a,g.b,k);g.position.y+=Math.sin(k*Math.PI)*.75;const s=k<1?1:g.toca&&!q?1+Math.abs(Math.sin(t*4))*.07:1;g.scale.set((2-s)*TF,s*TF,(2-s)*TF);if(k>=1&&g.cae){g.cae=0;if(m.tapas[g.i])m.tapas[g.i].golpe=ahora;if(!q)m.ondas.push({x:g.b.x,y:g.b.y-.1,z:g.b.z,t:ahora})}if(g.toca&&!q&&k>=1)g.position.y+=Math.abs(Math.sin(t*4))*.16;g.fl.position.y=g.p.alto+.62+Math.sin(t*6)*.1;g.fl.rotation.y=t*2;{/* mira hacia donde anda; parada, a la cámara */const an=k<1||id===d.anda,dx=g.b.x-g.a.x,dz=g.b.z-g.a.z,w=an&&dx*dx+dz*dz>.05?Math.atan2(dx,dz):Math.atan2(m.cam.position.x-g.position.x,m.cam.position.z-g.position.z);let v=w-(g.gi||0);v=Math.atan2(Math.sin(v),Math.cos(v));g.gi=(g.gi||0)+v*(q?1:Math.min(1,dt*9));g.p.g.rotation.y=g.gi;g.p.vive(q?0:t,d.animo&&d.animo[id]?d.animo[id]:d.fin&&g.toca?'salta':an?'anda':g.toca?'salta':'quieto')}if(id===(d.anda||d.toca))foco=g});
  if(m.esc){const k=(ahora-m.esc.t0)/m.esc.dur;if(k>=1)acaba(m);else m.esc.f(k,t)}
  Object.values(m.fic).forEach(g=>{const f=g.fx||{};g.p.g.position.set(f.x||0,.17+(f.y||0),f.z||0);g.p.g.scale.setScalar((f.esc===undefined?1:Math.max(.02,f.esc))*g.p.k);if(f.giro)g.p.g.rotation.y+=f.giro;/* la flecha estorba durante la escena */if(g.fx)g.fl.visible=false;else g.fl.visible=!!g.toca});
  if(!q)m.tapas.forEach((o,i)=>{const w=d.destinos.indexOf(i);Casillas3D.reposo(o,d.casillas[i].t,t,i,o.golpe?(ahora-o.golpe)/1000:undefined,w<0?undefined:w)});
  m.aros.forEach(o=>{if(o.visible){const s=1+Math.sin(t*5)*.07;o.scale.set(s,1,s);o.material.opacity=.65+Math.sin(t*5)*.3}});
  m.vivos.forEach(([o,f])=>f(o,t));Object.values(m.ctrl).forEach(c=>{if(c.k<c.meta){c.k=q?1:Math.min(1,c.k+dt/1.5);const k=c.k;c.abre(k*k*(3-2*k))}c.vive(q?0:t)});
  /* al caer en una casilla, una onda */
  if(!m.anillos){const g=new T.RingGeometry(.86,1,36);g.rotateX(-Math.PI/2);m.anillos=Array.from({length:4},()=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({color:0xfff6dc,transparent:true,depthWrite:false}));m.e.add(o);return o})}m.ondas=m.ondas.filter(o=>ahora-o.t<450).slice(-4);m.anillos.forEach((o,i)=>{const w=m.ondas[i];o.visible=!!w;if(w){const k=(ahora-w.t)/450;o.position.set(w.x,w.y,w.z);o.scale.setScalar(.9+k*1.3);o.material.opacity=1-k}});m.olas.forEach(o=>{o.material.map.offset.set(t*.006,Math.sin(t*.3)*.02+t*.004)});
  m.barcas.forEach(g=>{const a=g.fase+t*.035;g.position.set(Math.cos(a)*g.radio,Math.sin(t*1.5+g.fase)*.07,Math.sin(a)*g.radio);g.rotation.y=-a-Math.PI/2;g.rotation.z=Math.sin(t*1.3+g.fase)*.06});
  (m.nubes||[]).forEach(o=>{const k=(t*.22+o.k)%1;o.position.set(o.q[0]+k*1.3,o.q[1]+k*3,o.q[2]);o.scale.setScalar(.5+k*1.5);o.material.opacity=.75*(1-k)});
  if(m.copos){const p=m.copos.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(.8+i%4*.2);if(y<0)y=24;p.setY(i,y)}p.needsUpdate=true}if(m.estrella)m.estrella.rotation.y=Math.atan2(m.cam.position.x,m.cam.position.z)+Math.sin(t*1.6)*.6;
  /* la cámara: de lejos y dando una vuelta lenta; o cerca de quien juega, desde fuera del caracol en la montaña */
  const vm=d.isla==='m',an=Math.max(.6,Math.min(1,m.cam.aspect/1.45)),a=new T.Vector3(),b=new T.Vector3();
  if(d.fin){const g=t*.35;a.set(Math.sin(g)*17,m.arbol+3,Math.cos(g)*17);b.set(0,m.arbol-3,0)}
  else if(foco){const p=foco.position,cerca=(d.anda?15.5:18.5)/an;if(vm){const g=Math.atan2(p.z,p.x);a.set(p.x+Math.cos(g)*cerca*.72,p.y+cerca*.62,p.z+Math.sin(g)*cerca*.72);b.set(p.x*.8,p.y+.6,p.z*.8)}else{a.set(p.x*.72,p.y+cerca*.68,p.z+cerca*.82);b.set(p.x*.92,p.y+.5,p.z-1)}}
  else{const g=q?.3:vm?t*.09:Math.sin(t*.12)*.45,l=(vm?46:43)/an;a.set(Math.sin(g)*l*.78,l*(vm?.66:.68),Math.cos(g)*l*.78);b.set(0,vm?4:0,vm?0:.8)}
  const k=q||!m.sit?1:1-Math.exp(-dt*2.6);if(!m.sit)m.sit=a.clone();else m.sit.lerp(a,k);m.mira.lerp(b,m.lista?k:1);m.lista=1;m.cam.position.copy(m.sit);m.cam.lookAt(m.mira)}
 /* dónde se ve la punta del árbol, en píxeles: la victoria sale de ahí */
 function cumbre(){const m=mundo;if(!m||!m.arbol||!caja)return null;const v=new E3.T.Vector3(0,m.arbol,0).project(m.cam),r=caja.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]}
 function suelta(solo){if(mundo){E3.libera(mundo.e);mundo=null}if(!solo){ult=caja=null}}
 return{on,pone,quiere:()=>quiero,puede:()=>Escena3D.puede(),pon,suelta,cumbre,mundo:()=>mundo}
})();
