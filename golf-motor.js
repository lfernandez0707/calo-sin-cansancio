/* ================= MINIGOLF: los hoyos y cómo rueda la bola =================
   Funciones puras, sin pantalla ni red. Las usan la tele (golf.js), el móvil, para dibujar el hoyo, y las pruebas (pruebas/golf.cjs).
   Un hoyo se mira desde arriba: x a la derecha, y hacia delante; se sale de `ini` hacia `fin`. Todo en las mismas unidades (la bola mide .44).
     s  el contorno, un polígono        m  muros de dentro: [x1,y1,x2,y2]     b  topes redondos que rebotan: [x,y,radio]
     a  arena, frena: [x,y,radio]       g  agua: [x,y,ancho,alto]             l  lomas: [x,y,radio,altura]; con altura negativa, un hoyo en el suelo
     w  aspas que giran: [x,y,largo,vueltas por segundo]                      i  hielo, casi no frena: [x,y,ancho,alto]
     v  turbos, empujan: [x,y,ancho,alto,empuje x,empuje y]                   p  tubos: se entra por x1,y1 y se sale por x2,y2 hacia ese ángulo: [x1,y1,x2,y2,ángulo]
     j  rampas, saltan por encima de agua, muros de dentro y topes si se llega con fuerza: [x,y,ancho,alto,ángulo]
     e  barreras que se abren y se cierran: [x1,y1,x2,y2,segundos de la vuelta,parte abierta (0 a 1),desfase]
     k  lo que cruza de lado a lado: [x1,y1,x2,y2,radio,segundos de ida y vuelta]                    o  monedas: [x,y]
     t  el escenario: puerto, feria, pueblo o montana (fabrica queda sin uso)
   Se juega a varios golpes (GOLPES): cada uno sale desde donde quedó la bola, y todo lo que se mueve vuelve a empezar con cada golpe.
   `simula` es exacta: el mismo golpe da siempre el mismo resultado, así que la tele guarda solo el golpe y vuelve a rodar la bola al enseñarlo. */
const GolfMotor=(()=>{
 const RB=.22,RH=.36,GOLPES=4,VMAX=18,VCAE=5.2,DT=1/120,TOPE=9,FRENO=1,AIRE=.35,ARENA=5.5,G=9,REB=.78,RT=.6,VTUBO=5,GZ=12,ALTO=.45,RM=.55;
 const HOYOS=[
  {id:'muelle',n:'La vuelta al puerto',t:'puerto',ini:[-5.5,1.8],fin:[5.5,9],s:[[-9,0],[-2,0],[-2,19],[2,19],[2,6],[9,6],[9,26],[6.5,29],[-6.5,29],[-9,26]],
   g:[[-9,10.5,4.2,3.2]],j:[[-8.1,7.4,2.4,1.8,0]],b:[[-3.4,17,.5],[-7,18.5,.5],[-5,20.6,.5],[4,17.4,.5],[7,15,.5]],v:[[-1,22.4,2.2,2,11,0]],k:[[-6,25.6,-1.5,25.6,.6,3.4],[3,12.6,8,12.6,.6,3]],p:[[-8.2,24.6,4,21.5,2.8]],a:[[7.8,8,.9]],l:[[5.5,9,2.6,-.3]],o:[[-6.9,12.4],[0,26.8],[7.8,20]]},
  {id:'islote',n:'El islote del tesoro',t:'puerto',ini:[0,1.8],fin:[0,24.4],s:[[-6,0],[6,0],[10,5],[10,30],[7,33],[-7,33],[-10,30],[-10,5]],
   g:[[-6.8,16.4,13.6,2.6],[-6.8,19,2.6,9.4],[4.2,19,2.6,2.6],[4.2,24.8,2.6,3.6],[-6.8,28.4,5.5,1.6],[1.3,28.4,5.5,1.6]],j:[[-1.5,12.8,3,1.8,0]],b:[[-3.4,7,.55],[3.4,7,.55],[-2.4,10,.5],[-5.4,11,.5],[6.6,11,.5],[-2.4,22,.45],[2.2,26.6,.45]],p:[[-8.6,14.8,-3.2,21,.75]],m:[[-4.1,19.2,-4.1,28.2],[4.1,19.2,4.1,21.6],[4.1,24.8,4.1,28.2],[-4.1,28.2,-1.3,28.2],[1.3,28.2,4.1,28.2]],e:[[-1.3,28.6,1.3,28.6,3,.55,0]],v:[[7.4,14.6,2.2,2,0,9]],k:[[7.4,27.6,9.4,27.6,.55,2.4],[-9.4,24,-7.4,24,.55,2.4]],l:[[0,24.4,3.4,-.4],[-8.6,14.8,1.6,-.3]],a:[[-8.4,30.4,1]],o:[[0,18],[8.8,29],[-8.8,20]]},
  {id:'cadena',n:'El tren de la feria',t:'feria',ini:[-6.4,1.8],fin:[6.6,27],s:[[-9,0],[9,0],[9,30],[-9,30]],
   m:[[-9,9.6,4.2,9.6],[-4.2,19.6,9,19.6]],j:[[-7.6,5.8,2.4,1.8,0],[3.6,15.8,2.4,1.8,0]],v:[[-1,3.4,2.4,2,11,0],[1,13.4,2.4,2,-11,0]],w:[[6.6,9.6,1.6,.28],[-6.6,19.6,1.6,-.28]],k:[[-7.6,14.4,-2.6,14.4,.7,3.2],[-1,24.6,4,24.6,.7,3.6]],b:[[2,6.6,.5],[7.4,5,.5],[-6.8,11.8,.5],[-7,25.6,.5],[-4,27.8,.5],[3.8,28,.5]],a:[[8,23,.9]],l:[[6.6,27,2.6,-.3]],o:[[7.6,13.6],[-7.8,16.8],[-1.4,28.6]]},
  {id:'reloj',n:'El reloj de la plaza',t:'pueblo',ini:[0,1.8],fin:[0,32.6],s:[[-3,0],[3,0],[3,6],[10,11],[10,22],[3,27],[3,34.6],[-3,34.6],[-3,27],[-10,22],[-10,11],[-3,6]],
   w:[[0,16.5,4.4,.11],[-7.4,16.5,1.7,-.3],[7.4,16.5,1.7,.3]],b:[[0,8.6,.5],[-3.6,24,.5],[3.6,24,.5],[0,16.5,.7]],v:[[-8.9,12.2,1.8,2,0,13],[7.1,12.2,1.8,2,0,13]],e:[[-3,27.4,3,27.4,3.2,.6,.1]],p:[[-8.6,21,-2,29.6,.3]],k:[[-2.2,30.4,2.2,30.4,.5,2.6]],l:[[0,32.6,2,-.25]],o:[[-5,10.6],[5,22.6],[8.8,20.8]]},
  {id:'descenso',n:'La pista de hielo',t:'feria',ini:[-4.5,1.8],fin:[-3,34],s:[[-8,0],[-1,0],[-1,8.5],[9,13],[9,25.5],[1,30],[1,36],[-7,36],[-7,27],[1.5,22.6],[1.5,16.5],[-8,12]],
   i:[[-1,11.5,10,9]],l:[[-4.5,6.6,2.6,.6],[5.4,24.6,2.6,-.35],[-3,34,2.6,-.3]],b:[[-3,10.6,.5],[3.2,14,.5],[6,17,.5],[3.4,19.8,.5],[7.4,21.8,.5],[-1.6,28.6,.5]],v:[[-7.6,8.4,1.9,2,8,9]],k:[[2.6,22.4,8,22.4,.65,3.4],[-6,30.6,0,30.6,.65,3.2]],j:[[-3.4,3.2,2,1.7,.75]],a:[[-6,35,.8]],o:[[5.2,14.6],[8.2,24.4],[-5.8,28.4]]},
  {id:'lago',n:'El lago helado',t:'montana',ini:[0,1.8],fin:[0,28.6],s:[[-5,0],[5,0],[10,4.5],[10,29],[7,32.5],[-7,32.5],[-10,29],[-10,4.5]],
   i:[[-8,8.6,16,12.6]],g:[[-5.4,11,3,2.6],[2.6,13.2,3,2.6],[-2.6,16.8,2.6,2.4]],m:[[-3.6,25.4,-1.3,25.4],[1.3,25.4,3.6,25.4],[-3.6,25.4,-3.6,29.4],[3.6,25.4,3.6,29.4]],e:[[-1.3,25.4,1.3,25.4,2.8,.6,0]],k:[[-7.4,15.2,7.4,15.2,.65,5.2],[7,22.6,-7,22.6,.65,4.6]],j:[[-1.3,5.4,2.6,1.8,0]],b:[[-7,6.4,.5],[7,6.4,.5],[-6.4,24.4,.5],[6.4,24.4,.5],[0,31.2,.45]],p:[[8.8,22,1.8,31,-2.4]],l:[[0,28.6,2.4,-.25]],o:[[-1.4,14.6],[6.6,18.6],[-8.6,27.6]]}];
 const de=(id,es)=>{const h=HOYOS.find(h=>h.id===id)||HOYOS[0];if(!es)return h;const f=l=>l&&l.map(x=>[-x[0],...x.slice(1)]);
  return{...h,ini:[-h.ini[0],h.ini[1]],fin:[-h.fin[0],h.fin[1]],s:f(h.s).reverse(),b:f(h.b),a:f(h.a),l:f(h.l),g:h.g&&h.g.map(([x,y,w,a])=>[-x-w,y,w,a]),i:h.i&&h.i.map(([x,y,w,a])=>[-x-w,y,w,a]),v:h.v&&h.v.map(([x,y,w,a,u,q])=>[-x-w,y,w,a,-u,q]),p:h.p&&h.p.map(([a,b,c,d,g])=>[-a,b,-c,d,-g]),m:h.m&&h.m.map(([a,b,c,d])=>[-a,b,-c,d]),w:h.w&&h.w.map(([x,y,l,v])=>[-x,y,l,-v]),j:h.j&&h.j.map(([x,y,w,a,g])=>[-x-w,y,w,a,-g]),e:h.e&&h.e.map(([a,b,c,d,...q])=>[-a,b,-c,d,...q]),k:h.k&&h.k.map(([a,b,c,d,...q])=>[-a,b,-c,d,...q]),o:f(h.o)}};
 const muros=h=>{const fuera=h.s.map((p,i)=>{const q=h.s[(i+1)%h.s.length];return[p[0],p[1],q[0],q[1]]}),dentro=h.m||[];return Object.assign([...fuera,...dentro],{fuera,dentro})};
 const altura=(h,x,y)=>(h.l||[]).reduce((z,[a,b,r,k])=>{const q=((x-a)**2+(y-b)**2)/r**2;return q<1?z+k*(1-q)**2:z},0);
 const cuesta=(h,x,y)=>(h.l||[]).reduce((v,[a,b,r,k])=>{const q=((x-a)**2+(y-b)**2)/r**2;if(q<1){const c=G*k*4*(1-q)/r**2;v[0]+=c*(x-a);v[1]+=c*(y-b)}return v},[0,0]);
 const en=(l,x,y)=>(l||[]).find(([a,b,w,t])=>x>a&&x<a+w&&y>b&&y<b+t),enAgua=(h,x,y)=>!!en(h.g,x,y),enArena=(h,x,y)=>(h.a||[]).some(([a,b,r])=>(x-a)**2+(y-b)**2<r*r);
 const aspa=([x,y,l,v],t)=>{const g=v*t*2*Math.PI,c=Math.cos(g)*l,s=Math.sin(g)*l;return[x-c,y-s,x+c,y+s]};
 /* dónde está en el segundo t lo que cruza, y a qué velocidad; y si una barrera está cerrada */
 const cruza=([a,b,c,d,r,T],t)=>{const q=(1-Math.cos(t/T*2*Math.PI))/2,v=Math.sin(t/T*2*Math.PI)*Math.PI/T;return[a+(c-a)*q,b+(d-b)*q,(c-a)*v,(d-b)*v]},cerrada=(e,t)=>((t/e[4]+e[6])%1)>e[5];
 /* de0: [x,y] desde donde se golpea; sin él, la salida. ya: las monedas que ya tiene */
 const sale=(h,a,f,de0,ya)=>({z:0,vz:0,mon:[...(ya||[])],x:de0?de0[0]:h.ini[0],y:de0?de0[1]:h.ini[1],vx:Math.sin(a)*f*VMAX,vy:Math.cos(a)*f*VMAX,t:0,est:'',toca:0});
 /* rebota contra un trozo recto (o un punto), que puede ir a su vez a velocidad (ux,uy) */
 function choca(o,px,py,r,ux=0,uy=0){
  const dx=o.x-px,dy=o.y-py,d=Math.hypot(dx,dy);if(d>=r||!d)return false;const nx=dx/d,ny=dy/d,v=(o.vx-ux)*nx+(o.vy-uy)*ny;o.x=px+nx*r;o.y=py+ny*r;
  if(v<0){o.vx-=(1+REB)*v*nx;o.vy-=(1+REB)*v*ny;if(v<-.7)o.toca=-v}return true}
 const cerca=([a,b,c,d],x,y)=>{const u=c-a,v=d-b,k=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));return[a+u*k,b+v*k]};
 /* un pasito de DT segundos. est: 'dentro', 'agua' o 'para' al acabar */
 const monedas=(h,o)=>(h.o||[]).forEach(([x,y],i)=>{if(!o.mon.includes(i)&&(o.x-x)**2+(o.y-y)**2<RM*RM){o.mon.push(i);o.coge=i+1}});
 function pasito(h,o,M){
  if(o.est)return o;o.toca=0;o.t+=DT;
  /* en el aire: ni frena ni toca nada bajo, solo la valla de fuera */
  if(o.z>0||o.vz>0){o.z+=o.vz*DT;o.vz-=GZ*DT;o.x+=o.vx*DT;o.y+=o.vy*DT;for(const m of M.fuera){const[x,y]=cerca(m,o.x,o.y);choca(o,x,y,RB)}if(o.z<ALTO)for(const m of M.dentro){const[x,y]=cerca(m,o.x,o.y);choca(o,x,y,RB)}monedas(h,o);
   if(o.z<=0){o.z=0;o.toca=3;if(enAgua(h,o.x,o.y))o.est='agua';else if(o.vz<-2.4)o.vz*=-.3;else o.vz=0}return o}
  const v=Math.hypot(o.vx,o.vy),[cx,cy]=h.l?cuesta(h,o.x,o.y):[0,0],tu=en(h.v,o.x,o.y),ax=cx+(tu?tu[4]:0),ay=cy+(tu?tu[5]:0),fr=en(h.i,o.x,o.y)?.15+AIRE*.3*v:(enArena(h,o.x,o.y)?ARENA:FRENO)+AIRE*v;
  o.vx+=ax*DT;o.vy+=ay*DT;const w=Math.hypot(o.vx,o.vy),k=w>0?Math.max(0,1-fr*DT/w):0;o.vx*=k;o.vy*=k;o.x+=o.vx*DT;o.y+=o.vy*DT;
  for(const m of M){const[x,y]=cerca(m,o.x,o.y);choca(o,x,y,RB)}
  for(const[x,y,r]of h.b||[])choca(o,x,y,r+RB);
  for(const a of h.w||[]){const[x,y]=cerca(aspa(a,o.t),o.x,o.y),g=a[3]*2*Math.PI;choca(o,x,y,RB+.09,-g*(y-a[1]),g*(x-a[0]))}
  for(const[a,b,c,d,g]of h.p||[])if(Math.hypot(o.x-a,o.y-b)<RT){const q=Math.max(VTUBO,Math.hypot(o.vx,o.vy)*.85);o.x=c;o.y=d;o.vx=Math.sin(g)*q;o.vy=Math.cos(g)*q;o.toca=4;o.tubo=o.t}
  for(const e of h.e||[])if(cerrada(e,o.t)){const[x,y]=cerca(e,o.x,o.y);choca(o,x,y,RB+.06)}
  for(const c of h.k||[]){const[x,y,u,q]=cruza(c,o.t);choca(o,x,y,c[4]+RB,u,q)}
  const ra=en(h.j,o.x,o.y);if(ra){const q=o.vx*Math.sin(ra[4])+o.vy*Math.cos(ra[4]);if(q>4.5){o.vz=Math.min(5,.4*q);o.toca=2;o.salta=o.t}}
  monedas(h,o);
  const dh=Math.hypot(o.x-h.fin[0],o.y-h.fin[1]);
  if(dh<RH&&w<VCAE)o.est='dentro';else if(enAgua(h,o.x,o.y))o.est='agua';
  else if(w*k<.05&&Math.hypot(ax,ay)<(en(h.i,o.x,o.y)?.15:FRENO)||o.t>TOPE)o.est='para';return o}
 const dentro=(s,x,y)=>{let c=false;for(let i=0,j=s.length-1;i<s.length;j=i++)if(s[i][1]>y!==s[j][1]>y&&x<(s[j][0]-s[i][0])*(y-s[i][1])/(s[j][1]-s[i][1])+s[i][0])c=!c;return c};
 /* cuánto falta para el hoyo andando, sin atravesar vallas, muros ni agua: así quien da la vuelta no parece más lejos que quien se queda detrás de un muro */
 const C=.5,mapas=new WeakMap();
 function lejos(h,x,y){
  let m=mapas.get(h.s);if(!m){const xs=h.s.map(p=>p[0]),ys=h.s.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),W=Math.ceil((Math.max(...xs)-x0)/C)+1,A=Math.ceil((Math.max(...ys)-y0)/C)+1,D=new Float64Array(W*A).fill(Infinity),libre=new Uint8Array(W*A),din=h.m||[];
   for(let j=0;j<A;j++)for(let i=0;i<W;i++){const a=x0+i*C,b=y0+j*C;libre[j*W+i]=dentro(h.s,a,b)&&!enAgua(h,a,b)&&!din.some(q=>{const[u,v]=cerca(q,a,b);return Math.hypot(a-u,b-v)<.36})?1:0}
   const cel=(a,b)=>Math.round((b-y0)/C)*W+Math.round((a-x0)/C),cola=[[0,cel(...h.fin)]];D[cola[0][1]]=0;
   while(cola.length){let k=0;for(let q=1;q<cola.length;q++)if(cola[q][0]<cola[k][0])k=q;const[d,c]=cola[k];cola[k]=cola.at(-1);cola.pop();if(d>D[c])continue;const i=c%W,j=(c-i)/W,mete=(n,w)=>{if(d+w<D[n]-1e-9){D[n]=d+w;cola.push([d+w,n])}};
    for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const a=i+u,b=j+v;if((u||v)&&a>=0&&b>=0&&a<W&&b<A&&libre[b*W+a])mete(b*W+a,C*Math.hypot(u,v))}
    for(const[a,b,e,f]of h.p||[])if(cel(e,f)===c)mete(cel(a,b),1)}
   m={D,W,A,x0,y0};mapas.set(h.s,m)}
  const recto=Math.hypot(x-h.fin[0],y-h.fin[1]);let mj=Infinity;const ci=Math.round((x-m.x0)/C),cj=Math.round((y-m.y0)/C);for(let u=-2;u<3;u++)for(let v=-2;v<3;v++){const a=ci+u,b=cj+v;if(a<0||b<0||a>=m.W||b>=m.A)continue;const q=m.D[b*m.W+a];if(q<Infinity)mj=Math.min(mj,q+Math.hypot(x-m.x0-a*C,y-m.y0-b*C))}
  return mj===Infinity||mj<2.5?recto:Math.max(recto,mj)}
 /* un golpe. {est, x,y: dónde queda (si cae al agua, donde estaba), d: lo que le falta, t: segundos, m: las monedas que tiene} */
 function simula(h,a,f,de0,ya){const o=sale(h,a,f,de0,ya),M=muros(h);while(!o.est)pasito(h,o,M);const ag=o.est==='agua',[x,y]=ag?de0||h.ini:[o.x,o.y];
  return{est:o.est,x:+x.toFixed(3),y:+y.toFixed(3),t:+o.t.toFixed(2),m:ag?[...(ya||[])]:o.mon,d:o.est==='dentro'?0:Math.max(.01,Math.round(Math.max(0,lejos(h,x,y)-RH)*100)/100)}}
 /* el último golpe del hoyo: GOLPES, o el siguiente a que entre la primera bola. ul es el que había */
 const ultimo=(golpe,ul,entra)=>ul||(entra&&golpe<GOLPES?golpe+1:0);
 return{HOYOS,GOLPES,ultimo,cruza,cerrada,dentro,lejos,RT,RB,RH,VMAX,DT,TOPE,de,muros,altura,enAgua,enArena,aspa,sale,pasito,simula}
})();
if(typeof module!=='undefined')module.exports=GolfMotor;
