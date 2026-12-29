/* ================= LA TORRE DE HELADO: el móvil es el cucurucho; las bolas van cayendo encima y hay que aguantar la torre en equilibrio =================
   No se cazan: van llegando de un lado y de otro y se quedan torcidas, así que la torre se vence y hay que inclinar el móvil al contrario, como con una escoba en la mano.
   Si se cae, se empieza otra al momento con las bolas que siguen llegando, y cuenta la más alta: nadie se queda mirando. Se juega siempre hasta el final.
   Cada móvil lleva su propia torre, así que lo que se nota en la mano no depende de la red. Las bolas y el viento son iguales para todos: salen de una semilla (G.d.s).
   El móvil va mandando cómo la tiene, {t:'fie',n: número, a: cuánto se vence, h: lo inclinado que está el cucurucho, m: cuántas bolas han llegado, b: con cuál empezó esta torre,
   x: cuántas tuvo la más alta que se cayó, y: con cuál empezó esa, f: cuándo se le cayó la primera, o 0}; vale siempre el último. Al acabar lo manda por el camino de siempre. */
const HeladosMotor=(()=>{
 /* Ajustes. TOPE: cuánto hay que inclinar para el máximo (seno: .42 son 25 grados). MANO: lo que puede la mano. VENCE: lo deprisa que se vence sola, y MAS, lo que aumenta por bola.
    TORCIDA: lo que tira el peso que ha quedado a un lado. GOLPE: el empujón de cada bola al caer. AIRE: el viento. ROCE: lo que se frena sola. CAIDA: de aquí no vuelve. VUELA: lo que tarda una bola en llegar */
 const TOPE=.42,MANO=2,VENCE=.4,MAS=.16,TORCIDA=.42,GOLPE=.12,AIRE=.55,ROCE=1.2,CAIDA=.62,VUELA=.75,R=.42,ALTO=.6,DT=1/60,FIN=47,GUINDA=48,TOTAL=50,/* tras caerse, lo que se tarda en tener el cucurucho vacío y listo: las que llegan entretanto se pierden */OTRA=1.2;
 const azar=s=>{let a=s|0;return()=>{a=a*1664525+1013904223|0;return(a>>>0)/4294967296}};
 /* f fresa, v vainilla, c chocolate, p pistacho, l pitufo, m mora; g, la guinda, para quien llegue al final sin que se le caiga */
 const SABOR=['f','v','c','p','l','m'];
 /* c: [cuándo cae, de qué lado viene, qué, tamaño, cuánto se queda torcida respecto a la de abajo]. v: ráfagas de viento [desde, hasta, fuerza: menos, a la izquierda; más, a la derecha] */
 function guion(sem){
  const A=azar(sem),c=[],v=[];for(let i=0;i<5;i++)A();let t=3,x=0,u='';
  for(let i=0;t<FIN;i++){let l=A()<.5?-1:1;if(Math.abs(x)>.5&&Math.sign(x)===l)l=-l;let k;do k=SABOR[Math.floor(A()*6)];while(k===u);u=k;/* de vez en cuando, una bien grande */const g=i>4&&A()<.13&&c.at(-1)[3]===1?1.45:1,o=i?+(l*(.06+A()*.16)*(g>1?1.3:1)).toFixed(2):0;x+=o;c.push([+t.toFixed(2),l,k,g,o]);t+=Math.max(.95,2.1-i*.045)*(.9+A()*.2)+(g>1?.5:0)}
  c.push([GUINDA,1,'g',1,0]);
  /* de tres a seis ráfagas, sin aviso: cuándo, hacia dónde, cuánto duran y lo fuertes que son, al azar */let a=9+A()*6;while(a<43&&v.length<6){const u=.9+A()*1.9;v.push([+a.toFixed(1),+(a+u).toFixed(1),+((A()<.5?-1:1)*(.6+A()*.8)).toFixed(2)]);a+=u+2.5+A()*(v.length<3?6:9)}return{c,v}}
 const crea=()=>({t:0,a:0,va:0,h:0,m:0,f:0,b:0,x:0,y:0});
 /* las bolas de la torre que va de la b a la m del guion: {k, r, x: centro respecto al cucurucho con la torre recta, y}. La primera, siempre centrada */
 /* una torre que empieza a medias no ha pasado por el arreglo del guion: si ya va muy torcida hacia un lado, la siguiente se queda hacia el otro (desde la primera no cambia nada) */
 const tuerce=(x,o)=>Math.abs(x)>.5&&Math.sign(x)===Math.sign(o)?-o:o;
 const torre=(g,m,b=0)=>{const l=[];let x=0,y=0;for(let i=b;i<m&&i<g.c.length;i++){const[,,k,r,o]=g.c[i];if(i>b)x+=tuerce(x,o);l.push({k:b&&k==='g'?'f':k/* a la torre rehecha ya no le toca la guinda: es una bola más */,r,x,y:y+ALTO*r/2});y+=ALTO*r}return l},alto=(g,m,b=0)=>{let y=0;for(let i=b;i<m&&i<g.c.length;i++)y+=ALTO*g.c[i][3];return y};
 /* hacia dónde pesa lo torcida que está, de -1 a 1 más o menos */
 const peso=(g,m,b)=>{const l=torre(g,m,b);let p=0,q=0;l.forEach(b=>{const w=b.r**3;p+=b.x*w;q+=w});return q?p/q/.6:0};
 const viento=(g,t)=>{const w=g.v.find(w=>t>=w[0]&&t<w[1]);return w?w[2]*Math.min(1,(t-w[0])*2,(w[1]-t)*2):0};
 /* un paso. in: cuánto se inclina la mano, de -1 a 1. Devuelve lo que ha pasado: {coge: sabor, gr: era grande, cae: cuántas tenía, lado: hacia dónde} */
 function pasito(s,g,incl){
  const o={};s.t+=DT;s.h+=(Math.max(-1,Math.min(1,incl))-s.h)*Math.min(1,DT*14);
  /* recién caída: las que llegan ahora se pierden, y la torre nueva empieza con la siguiente */
  if(s.pa>s.t){while(s.m<g.c.length&&g.c[s.m][0]<=s.t)s.b=++s.m;return o}
  const n=s.m-s.b;if(n>1){const w=Math.min(1,n/4),k=s.m+'/'+s.b;if(s.pm!==k){s.pm=k;s.pe=peso(g,s.m,s.b)}s.va+=((VENCE+MAS*n)*s.a+(MANO*s.h+TORCIDA*s.pe+AIRE*viento(g,s.t))*w-ROCE*s.va)*DT;s.a+=s.va*DT}
  while(s.m<g.c.length&&g.c[s.m][0]<=s.t){const c=g.c[s.m];s.m++;o.coge=c[2];o.gr=c[3]>1;if(s.m-s.b>1)s.va-=c[1]*GOLPE*c[3]**2}
  s.ri=Math.min(1,Math.abs(s.a)/CAIDA);if(s.ri>=1){const n=s.m-s.b;if(n>s.x){s.x=n;s.y=s.b}if(!s.f)s.f=+s.t.toFixed(2);o.cae=n;o.lado=s.ld=Math.sign(s.a);s.b=s.m;s.a=s.va=s.ri=0;s.pa=s.t+OTRA}return o}
 /* cuenta la torre más alta: la de ahora o la mejor de las que se cayeron. mejor() dice de qué bola a qué bola va */
 const puntos=s=>Math.max(s.x||0,s.m-(s.b||0)),mejor=s=>s.m-(s.b||0)>=(s.x||0)?{b:s.b||0,m:s.m}:{b:s.y||0,m:(s.y||0)+s.x};
 return{TOPE,VUELA,R,ALTO,DT,FIN,GUINDA,TOTAL,CAIDA,OTRA,azar,guion,crea,tuerce,torre,alto,viento,pasito,puntos,mejor}})();
if(typeof module!=='undefined')module.exports=HeladosMotor;

if(typeof document!=='undefined'){const Helados=(()=>{
 const H=HeladosMotor,ID='helados',CUENTA=600,DURA=H.TOTAL*1000+CUENTA+3500,es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es();
 const COL={f:0xf58fae,v:0xfbe7b0,c:0x7a4a30,p:0xa9cf7a,l:0x58c1df,m:0x8a5fb0,g:0xd4202c},hex=k=>'#'+COL[k].toString(16).padStart(6,'0');
 let gk='',gu=null;const guion=d=>{if(gk!==d.s){gk=d.s;gu=H.guion(d.s)}return gu},seg=()=>(Compas.va()?Compas.tele()-CUENTA:1e9)/1000;
 const plantea=()=>({q:'La torre más alta',s:Math.floor(Math.random()*1e9),dura:DURA});
 const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),limpia=v=>{if(!v||![v.a,v.h,v.m,v.f].every(Number.isFinite))return null;const m=lim(Math.round(v.m),0,60),n=k=>Number.isFinite(v[k])?Math.round(v[k]):0,b=lim(n('b'),0,m),x=lim(n('x'),0,m),y=lim(n('y'),0,m-x);return{a:lim(v.a,-1,1),h:lim(v.h,-1,1),m,f:lim(v.f,0,H.TOTAL),b,x,y}},recibe=(p,v)=>limpia(v);
 /* lo que se ve de una torre: se vence como mucho lo que cabe en su sitio, por alta que sea */
 const ve=(g,o)=>{const b=o.b||0,l=H.torre(g,o.m,b),y=H.alto(g,o.m,b),q=(o.a+o.h*.05)*Math.min(1,4.4/Math.max(1,y));l.forEach(u=>u.X=u.x+q*u.y);l.q=q;l.y=y;l.b=b;return l};

 /* ================= TELE ================= */
 let vk='',vivo={};const mira=()=>{if(vk!==G.k){vk=G.k;vivo={}}},nada={a:0,h:0,m:0,f:0,b:0,x:0,y:0};
 function oye(m){if(!va()||m.k!==G.k||!G.j[m.id]||G.resp[m.id]||!Number.isInteger(m.n))return;mira();const o=vivo[m.id];if(o&&o.c===m.c&&m.n<=o.n)return;const r=limpia(m);if(r)vivo[m.id]={...r,n:m.n,c:m.c}}
 /* cómo la tiene cada uno: lo último que ha llegado, o lo que mandó al acabar */
 const de=i=>{const r=G.resp[i]&&limpia(G.resp[i])||(G.d.res||{})[i]&&limpia(G.d.res[i]);return r||vivo[i]||nada},pts=o=>H.puntos(o),con=(o,g)=>!o.f&&o.m>=g.c.length,bolas=n=>n+(n===1?' bola':' bolas'),vacio=o=>!!o.f&&o.m<=(o.b||0),dicho=(o,g)=>con(o,g)?pts(o)-1+' y guinda':bolas(pts(o));
 function cierra(){
  mira();const d=G.d,g=guion(d),l=(G.orden||[]).filter(i=>G.j[i]&&(G.resp[i]||vivo[i]||(d.res||{})[i]));d.res=Object.fromEntries(l.map(i=>[i,de(i)]));
  /* a igual altura, quien ha aguantado más */const x=Object.fromEntries(l.map(i=>{const o=de(i);return[i,pts(o)+(o.f||H.TOTAL)*.001]})),q=l.slice().sort((a,b)=>x[b]-x[a])[0];d.sol=q?G.j[q].n+', con '+dicho(de(q),g):'Nadie';
  Fiesta.reparte(d,x,Object.fromEntries(l.map(i=>[i,[con(de(i),g)?1:0,'Con guinda']])))}

 /* ---- el paseo de la playa ---- cada uno en su sitio, con el cucurucho en alto */
 const CALLE=n=>n<=5?4:n<=8?3.7:2.9,PIE=3.3,SX=n=>n>8?.72:.95;
 /* de cada sabor se hace una sola, y las demás son copias: caen decenas y no puede dar tirones */let mol={};const bola=k=>(mol[k]=mol[k]||hazbola(k)).clone();
 function hazbola(k){const C=Cosas3D,q=C.G3();if(k==='g'){C.pz(q,C.bola(.3,14),COL.g,0,0,0,.03);const p=C.pz(q,C.cil(.025,.025,.42,6),0x3f6a2a,.08,.4,0,.01);p.rotation.z=-.3}
  else{const m=C.pz(q,C.bola(H.R,18),COL[k],0,0,0,.03);m.scale.y=.9;for(let i=0;i<9;i++){const w=i*.698;C.pz(q,C.bola(.13,8),COL[k],Math.cos(w)*.34,-.24,Math.sin(w)*.34,.012)}
   if(k==='v'||k==='f'||k==='m')for(let i=0;i<7;i++){const w=i*2.4,o=C.pz(q,C.caja(.035,.12,.035),[0xc8281c,0x2a6fb5,0x2f8a3e,0xf0b428][i%4],Math.cos(w)*.3,.12+(i%3)*.08,Math.sin(w)*.3,0);o.rotation.set(w,w,1)}}
  return Escena3D.funde(q)}
 function playa(W){
  mol={};const A=Fiesta.escena({cielo:0x9fdcf0,suelo:0xd9b27a,cerca:60,lejos:150,luz:Math.max(14,W*.62),ang:38}),{e}=A,C=Cosas3D,d=C.G3();
  Luz3D.agua(A.llano(240,60,0x1587b0,0,-.6,-52,'revoco',.2));A.llano(240,18,0xf2d9a0,0,-.25,-14,'revoco',.3);A.llano(240,16,0xe3c9a4,0,0,2,'revoco',.5);
  /* la barandilla del paseo, sombrillas, palmeras, casetas y el mar con veleros */
  for(let i=-16;i<=16;i++){C.pz(d,C.cil(.09,.11,1.05,8),0xffffff,i*2.4,.52,-5.4,.02);C.pz(d,C.bola(.15,8),0xffffff,i*2.4,1.1,-5.4,.02)}[.35,.85].forEach(y=>C.pz(d,C.caja(80,.08,.08),0xffffff,0,y,-5.4,.015));
  for(let i=0;i<14;i++){const x=(i-6.5)*5.4+(i%3),q=C.sombrilla(i);q.position.set(x,-.25,-9.5-(i%3)*2.6);q.scale.setScalar(1.15);d.add(q)}
  for(let i=0;i<8;i++){const q=C.palmera(i);q.scale.setScalar(1.5+(i%3)*.2);q.position.set((i-3.5)*10+(i%2)*3,-.2,-7.4-(i%2)*1.4);d.add(q)}
  for(let i=0;i<9;i++){const x=(i-4)*4.2,c=[0xe0402f,0xffffff,0x2a6fb5,0xffffff,0xf0b428][i%5];if(Math.abs(i-4)<2)continue;C.pz(d,C.caja(1.9,2.3,1.6),c,x*1.7,.9,-17.5,.04);const t=C.pz(d,C.cono(1.65,1.1,4),0xfff6dc,x*1.7,2.6,-17.5,.04);t.rotation.y=Math.PI/4}
  for(let i=0;i<4;i++){const q=C.nube(i);q.scale.setScalar(1.5+(i%2)*.7);q.position.set((i-1.5)*19,20+(i%2)*6,-60);d.add(q)}
  /* el carrito de los helados */{const q=C.G3();C.pz(q,C.caja(3.1,1.35,1.5),0xf58fae,0,1,0,.05);C.pz(q,C.caja(3.3,.16,1.7),0xfff6dc,0,1.72,0,.03);[-1,1].forEach(s=>{const r=C.pz(q,C.toro(.42,.1),0x1b120c,s*1,.45,.82,.02);C.pz(q,C.cil(.06,.06,2,8),0xffffff,s*1.4,2.6,0,.02)});for(let i=0;i<8;i++){const m=C.pz(q,C.caja(.44,.12,2.1),i%2?0xffffff:0xe0402f,-1.54+i*.44,3.6,0,.02);m.rotation.x=.12}q.position.set(-W/2-3,0,-3);d.add(q)}
  e.add(Escena3D.funde(d));
  const vel=[0,1,2].map(i=>{const v=C.G3(),q=C.velero();v.add(Escena3D.funde(q));v.position.set((i-1)*26,-.5,-46-i*6);v.scale.setScalar(1.7);e.add(v);return v});/* las rayas del viento */const ra=Array.from({length:16},(_,i)=>{const q=new A.T.Mesh(new A.T.BoxGeometry(2.2+(i%3),.07,.05),new A.T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));q.position.set((i*7.3)%36-18,1.5+(i*2.7)%11,1.2+(i%4)*.5);q.visible=false;e.add(q);return q});return{...A,vel,ra,sue:[],caen:{}}}
 const sopla=(m,v,dt)=>m.ra.forEach((q,i)=>{const o=q.material;o.opacity+=((v?.85:0)-o.opacity)*Math.min(1,dt*7);q.visible=o.opacity>.02;if(v)q.position.x+=dt*(16+(i%5)*3)*v;if(Math.abs(q.position.x)>19)q.position.x=-19*Math.sign(q.position.x)});
 /* el cucurucho, con su servilleta del color de cada uno */
 const cono=co=>{const C=Cosas3D,c=C.G3(),cu=new Escena3D.T.Group();C.pz(c,C.cono(.46,1.15,16),0xd9964a,0,-.52,0,.035).rotation.x=Math.PI;C.pz(c,C.cil(.5,.46,.2,18),0xe8ad62,0,-.02,0,.03);C.pz(c,C.cil(.34,.2,.42,16),co,0,-.55,0,.03);cu.c=Escena3D.funde(c);cu.add(cu.c);cu.position.y=PIE;return cu};
 function monta(l){
  const n=l.length,W=Math.max(12,n*CALLE(n)),A=playa(W),{e,T}=A,C=Cosas3D;
  const gen=l.map((id,j)=>{const x0=(j-(n-1)/2)*CALLE(n),q=Fiesta.gente(id,.9),o=new T.Group(),co=Fiesta.color(G.j[id].c),cu=cono(co);o.add(q.g,cu);o.position.set(x0,0,0);e.add(o);
   const al=C.G3();C.pz(al,C.cil(1,1.06,.14,30),co,0,.07,0,.03);const F=Escena3D.funde(al);F.position.set(x0,0,0);F.scale.set(CALLE(n)*.44,1,1.05);e.add(F);
   return{id,q:q.q,o,cu,x0,j,a:0,b:[],n:-1,y:0,sal:0}});
  return{...A,gen,n,alto:6}}
 /* desde arriba, mirando hacia abajo. Da [z, cy]: a qué distancia y a qué altura apunta la cámara para que quepan de y0 a y1 y mw a cada lado, con los pies siempre cerca del borde */
 const PICA=.47,SE=Math.sin(PICA),CO=Math.cos(PICA),TG=Math.tan(19*Math.PI/180),K0=CO/TG,encuadra=(as,mw,y0,y1)=>{const t=(y1-y0)*(K0-SE)/(2*K0),z=Math.max(t*(K0+SE),mw/TG/as+t*SE);return[z,y0+z/(K0-SE)]},
  desde=(m,x,z,cy,k)=>Fiesta.acerca(m.cam,m,x,cy+z*SE,z*CO,x,cy,0,k);
 let nb=0;
 /* p es quien lleva la torre ({cu,x0,x,a,b,n,sal}) y o cómo la tiene de verdad: esto vale igual para la tele y para el móvil */
 function apila(m,p,l,k,dt,son){
  /* si es otra torre, se caen todas las de la vieja, aunque se haya perdido el mensaje de la caída */const cor=l.b!==p.bb&&p.bb!==undefined?0:l.length;p.bb=l.b;if(cor<p.b.length){p.b.splice(cor).forEach((b,j)=>{const w=new m.T.Vector3();b.g.getWorldPosition(w);p.cu.remove(b.g);b.g.position.copy(w);const s=Math.sign(p.a)||p.ld||1;b.v=[s*(1+j*.22)+(Math.random()-.5),1.5+Math.random()*1.5,.6+Math.random()*1.8];b.t=0;m.e.add(b.g);m.sue.push(b)});if(son){hit(0,.55,.3,420);tone(196,.35,'sawtooth',.07);p.sal=-1}}
  for(let i=p.b.length;i<l.length;i++){const b={g:bola(l[i].k),r:l[i].r,s:p.n<0?1:-(i-p.b.length&&i-p.b.length)*.06,f:nb++};if(m.crece)b.s=-i*.12;b.g.scale.setScalar(.001);p.cu.add(b.g);p.b.push(b);if(p.n>=0&&son){p.sal=1;tone(330*2**(Math.min(24,i)/12),.09,'sine',l[i].k==='g'?.16:.06)}}p.n=1;
  l.forEach((q,i)=>{const b=p.b[i];b.s=Math.min(1,b.s+dt*6);const u=Math.max(0,b.s),e=1+Math.sin(u*Math.PI)*.2,z=k*q.r*(m.crece?Math.min(1,u*3):1);b.g.position.set(q.X*k,q.y*k,0);b.g.rotation.set(0,b.f*1.3,-l.q);b.g.scale.set(Math.max(.001,z*e),Math.max(.001,z/e),Math.max(.001,z*e))})}
 /* las que vienen por el aire: de un lado y de arriba, hasta la punta de la torre. Se quedan ahí hasta que cuentan */
 function lluvia(m,p,l,o,k,g,t,t0){
  const mias=m.caen[p.id]=m.caen[p.id]||{};g.c.forEach((c,i)=>{const u=(t-c[0])/H.VUELA+1;if(i<o.m||u<0||u>2){if(mias[i]){m.e.remove(mias[i]);delete mias[i]}return}
   const q=mias[i]||(mias[i]=bola(o.f&&c[2]==='g'?'f':c[2]));if(!q.parent)m.e.add(q);const w=llega(l,c,Math.min(1,u));q.position.set(p.x0+w[0]*k,PIE+w[1]*k,0);q.rotation.y=t0*3+i;q.scale.setScalar(k*c[3])})}
 const llega=(l,c,u)=>{const y=l.y+H.ALTO*c[3]/2,x=(l.length?l.at(-1).x+H.tuerce(l.at(-1).x,c[4]):0)+l.q*y;return[x+c[1]*2.1*(1-u),y+6.5*(1-u)**1.3]};
 function suelo(m,k,t0,dt){
   m.sue=m.sue.filter(b=>{b.t+=dt;b.v[1]-=dt*13;['x','y','z'].forEach((c,i)=>b.g.position[c]+=b.v[i]*dt);b.g.rotation.x+=dt*5;if(b.g.position.y<.2){b.g.position.y=.12;b.v=[0,0,0];const s=b.g.scale.x,x=k*b.r*1.7;b.g.scale.set(Math.min(s*1.02,x),k*.22,Math.min(s*1.02,x))}if(b.t>3.2){m.e.remove(b.g);return false}return true});
   m.vel.forEach((v,i)=>{v.position.x+=dt*(.5+i*.2)*(i%2?-1:1);if(Math.abs(v.position.x)>60)v.position.x*=-1;v.rotation.z=Math.sin(t0+i)*.04});}
 function tres(d){
  const l=Fiesta.quienes(),n=l.length,m=Fiesta.levanta('helados'+G.k+Fiesta.firma(l),()=>monta(l)),k=SX(n);
  Fiesta.pon(d,ID,m,(t0,dt)=>{
   sonidos();marcador();const D=G.d,g=guion(D),fin=G.fase==='reveal',t=fin?1e9:seg(),pr=fin?Fiesta.primero(D)[0]:'';let alto=2;
   m.gen.forEach(p=>{
    let o=de(p.id);const f=Math.min(1,dt*18);if(fin)o={a:0,h:0,...H.mejor(o),f:0};p.a+=(o.a-p.a)*f;p.h=(p.h||0)+(o.h-(p.h||0))*f;const l=ve(g,{...o,a:p.a,h:p.h});m.crece=fin;
    apila(m,p,l,k,dt,!fin);p.cu.c.rotation.z=-(p.h*.4+p.a*.25);p.o.rotation.z=-p.a*.08;
    const h=PIE+l.y*k;alto=Math.max(alto,h);p.y=h;p.sal*=Math.exp(-dt*1.6);p.q.vive(t0+p.j,pr===p.id?'salta':vacio(o)?'triste':'salta',0);if(pr!==p.id)p.q.g.position.y=0;
    /* van con el reloj de la tele, un pelo más tarde, para que dé tiempo a que llegue lo del móvil */if(!fin)lluvia(m,p,l,o,k,g,t-.09,t0)});
   suelo(m,k,t0,dt);sopla(m,fin?0:H.viento(g,t),dt);
   /* la cámara se aparta según crecen las torres */const G1=m.gen.find(p=>p.id===pr),as=m.cam.aspect;
   if(fin&&G1){const sub=quieto()?1:Math.min(1,(m.tf=(m.tf||0)+dt)/2.6),gx=G1.x0;/* sube por la torre ganadora y se aparta */if(sub<1)desde(m,gx,8.5,2+(G1.y-1.8)*sub,dt*6);else{const[z,cy]=encuadra(as,3.4,-1.4,G1.y+1.2);desde(m,gx+Math.sin(t0*.4)*.8,z,cy,dt*2.2)}}
   else{m.alto+=(Math.max(8.4,alto+3.2)-m.alto)*Math.min(1,dt*1.4);const[z,cy]=encuadra(as,(m.n*CALLE(m.n)+.6)/2,-1.5,m.alto);desde(m,0,z,cy,dt*3)}})}
 /* sin 3D */
 function plano(g,w,a){
  sonidos();marcador();const l=Fiesta.quienes(),n=l.length,fi=G.fase==='reveal',t=fi?1e9:seg(),gu=guion(G.d),an=w/n,L=l.map(i=>{const o=de(i);return ve(gu,fi?{...o,a:0,h:0,...H.mejor(o),f:0}:o)}),al=Math.max(9,...L.map(q=>q.y+3.4)),k=Math.min(an/3.9,(a-70)/al),Y=y=>a-62-y*k;g.fillStyle='#9fdcf0';g.fillRect(0,0,w,a);g.fillStyle='#37a6c4';g.fillRect(0,a*.55,w,a);g.fillStyle='#f2d9a0';g.fillRect(0,a*.78,w,a);g.strokeStyle='#1b120c';
  l.forEach((i,j)=>{const x0=an*(j+.5),X=x=>x0+x*k;torre(g,L[j],X,Y,k,G.j[i].c);if(!fi)aire(g,gu,L[j],de(i),t,X,Y,k)})}
 const aire=(q,g,l,o,t,X,Y,k)=>{g.c.forEach((c,i)=>{const u=(t-c[0])/H.VUELA+1;if(i<o.m||u<0||u>2)return;const w=llega(l,c,Math.min(1,u));una(q,o.f&&c[2]==='g'?'f':c[2],X(w[0]),Y(w[1]),k*c[3])})};
 const una=(g,k,x,y,e)=>{const r=H.R*e;g.lineWidth=Math.max(2,e*.05);g.strokeStyle='#1b120c';if(k==='g'){g.beginPath();g.moveTo(x,y-r*.5);g.quadraticCurveTo(x+r*.3,y-r*1.4,x+r*.8,y-r*1.5);g.stroke();g.beginPath();g.arc(x,y,r*.72,0,7);g.fillStyle=hex(k);g.fill();g.stroke();return}
  g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=hex(k);g.fill();g.stroke();g.beginPath();g.arc(x-r*.35,y-r*.35,r*.2,0,7);g.fillStyle='#ffffffb0';g.fill();};
 function torre(g,l,X,Y,k,c){const x=0;g.lineWidth=Math.max(2,k*.06);g.strokeStyle='#1b120c';g.lineJoin='round';g.beginPath();g.moveTo(X(x-.48),Y(0));g.lineTo(X(x+.48),Y(0));g.lineTo(X(x+.06),Y(-1.35));g.lineTo(X(x-.06),Y(-1.35));g.closePath();g.fillStyle='#d9964a';g.fill();g.stroke();g.beginPath();g.moveTo(X(x-.36),Y(-.4));g.lineTo(X(x+.36),Y(-.4));g.lineTo(X(x+.17),Y(-1));g.lineTo(X(x-.17),Y(-1));g.closePath();g.fillStyle=c;g.fill();g.stroke();l.forEach(b=>una(g,b.k,X(b.X),Y(b.y),k*b.r))}
 /* cuando solo a uno no se le ha caído nunca */const solo=()=>{const l=Fiesta.quienes(),q=l.filter(i=>!de(i).f);return l.length>1&&q.length===1?q[0]:''};
 let son='';function sonidos(){if(!va()||G.pausa)return;const t=seg(),u=t<3?'a'+Math.max(1,Math.ceil(3-t)):H.viento(guion(G.d),t)?'v'+Math.sign(H.viento(guion(G.d),t)):t>H.GUINDA-3&&t<H.GUINDA+.6?'g':solo()?'s'+solo():'j',k=G.k+u;if(k===son)return;const antes=son;son=k;const e=$('hen'),r=$('her');if(e){e.textContent=u[0]==='a'?u[1]:'';e.hidden=u[0]!=='a'}
  if(r){const x={v1:'¡Viento! →','v-1':'← ¡Viento!',g:'¡La guinda!'}[u]||(u[0]==='s'&&G.j[solo()]?'¡Solo a '+G.j[solo()].n+' no se le ha caído!':'');r.textContent=x;r.hidden=!x}if(!antes.startsWith(G.k))return;if(u[0]==='a')tone(392,.12,'triangle',.18);else if(u[0]==='v'){hit(0,.3,1.6,420);hit(.5,.25,1.4,700)}else if(u==='g')[784,988,1175].forEach((f,i)=>tone(f,.16,'triangle',.18,i*.12));else if(u[0]==='s')[523,659,784].forEach((f,i)=>tone(f,.14,'triangle',.18,i*.09));else if(u==='j')tone(784,.3,'triangle',.2)}
 let tM=0;function marcador(){const t=performance.now();if(t-tM<180)return;tM=t;const l=Fiesta.quienes(),o=l.slice().sort((a,b)=>pts(de(b))-pts(de(a))||!!de(a).f-!!de(b).f);document.querySelectorAll('[data-he]').forEach(e=>{const i=e.dataset.he;if(!l.includes(i))return;e.style.order=o.indexOf(i);e.classList.toggle('caida',vacio(de(i)));const x=String(pts(de(i)));if(e.lastElementChild.textContent!==x)e.lastElementChild.textContent=x})}
 function tele(){mira();const l=Fiesta.quienes();return Fiesta.pantalla(ID,`<h2>${rondas()>1?`Torre ${G.ronda} de ${rondas()}`:'¡Marchando!'}</h2>${Fiesta.lista1(l,i=>`<div data-he="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><span>0</span></div>`)}${l.length>6?'':'<p class="gfg">Si se cae, otra al momento. Cuenta la más alta.</p>'}`,'<b class="pdn" id="hen" hidden></b><p class="her" id="her" role="status" hidden></p>')}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>{const o=de(i);return dicho(o,guion(G.d))}));

 /* ================= MÓVIL ================= */
 const yoH={k:'',s:null,n:0,mano:0,c:Math.random().toString(36).slice(2,8),fi:0},memoria=()=>{if(yoH.k===E.k)return;Object.assign(yoH,{k:E.k,s:H.crea(),n:0,mano:0,fi:0,ed:0,ei:0,dic:'',dt:0,vi:0});
  /* si se recarga la página a medias, se sigue con la torre que había */try{const o=JSON.parse(memo(ID)),r=o&&o.k===E.k&&limpia(o);if(r)Object.assign(yoH.s,r,{t:o.t})}catch(e){}};
 const estado=s=>({a:+s.a.toFixed(3),h:+s.h.toFixed(2),m:s.m,f:s.f,b:s.b,x:s.x,y:s.y});let cuM=0,arr=null;
 const dice=(t,c='')=>{yoH.dic=t;yoH.dc=c;yoH.dt=performance.now()};
 const BIEN={5:'¡Bien!',10:'¡Muy bien!',15:'¡Genial!',20:'¡Increíble!',25:'¡Qué locura!'};
 function pasa(o,s){
  if(o.coge){const n=s.m-s.b;tone(330*2**(Math.min(24,n)/12),.12,'sine',.22);if(o.coge==='g'&&!s.f){[1.25,1.5,2].forEach((x,i)=>tone(660*x,.12,'triangle',.18,.05+i*.07));vibra([25,20,25,20,60]);dice('¡Con guinda!','oro')}else{if(o.gr){hit(0,.4,.12,260);vibra(60);dice('¡Menuda bola!')}else vibra(22);if(BIEN[n])dice(BIEN[n],'bien')}}
  if(o.cae){hit(0,.8,.35,350);tone(220,.3,'sawtooth',.1);tone(150,.5,'sawtooth',.1,.14);vibra([120,50,220]);dice('¡A por otra!','mal');yoH.fi=performance.now()}}
 function corre(){
  cancelAnimationFrame(cuM);const f=()=>{
   const c=$('hec');if(!c||!Compas.mio(ID)||env)return;memoria();const g=guion(E.d),s=yoH.s;if(!E.pau){const t=Math.min(H.TOTAL,(Compas.movil()-CUENTA)/1000);/* si la pestaña se ha dormido, no se juega de golpe lo perdido: las bolas de ese rato se dan por puestas */if(t-s.t>1.2){s.t=t-.02;while(s.m<g.c.length&&g.c[s.m][0]<=s.t)s.m++}
     while(s.t+H.DT<=t){pasa(H.pasito(s,g,yoH.mano),s);const v=Math.sign(H.viento(g,s.t));if(v&&v!==yoH.vi){vibra([35,25,35]);hit(0,.25,.9,500);dice(v>0?'¡Viento! →':'← ¡Viento!')}yoH.vi=v}
     /* cuando peligra, un temblor que avisa */if(s.ri>.55&&performance.now()-(yoH.av||0)>240){yoH.av=performance.now();vibra(9)}
     const pn=performance.now();if(pn-yoH.ed>60){yoH.ed=pn;const m={t:'fie',id:M.id,k:E.k,c:yoH.c,n:++yoH.n,...estado(s)};Directo.alTele(m);if(pn-yoH.ei>(Directo.va()?900:230)&&redM){yoH.ei=pn;redM.decir(m);memo(ID,JSON.stringify({k:E.k,t:s.t,...estado(s)}))}}
     /* se juega hasta el final, aunque se haya caído alguna */if(s.t>=H.TOTAL-.05){manda(estado(s));return}}
   pinta(c,s,g);cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 /* el mismo paseo en el móvil: el 3D va detrás, y encima el lienzo de siempre con las letras y la guía. Si el móvil no puede, ese lienzo lo pinta todo */
 let mm=null;const B0=1.55;
 async function tresM(){
  const d=$('hew'),k=E.k;if(!d||!Escena3D.puede())return;try{await Escena3D.carga()}catch(e){return}if(!d.isConnected||E.k!==k)return;
  Escena3D.siFalla(()=>{mm=null});if(mm&&mm.k!==k){Escena3D.libera(mm.e);mm=null}
  if(!mm){const A=playa(12);mm={...A,k,p:{id:'yo',cu:cono(Fiesta.color(yo().c)),x0:0,a:0,b:[],n:-1,sal:0}};A.e.add(mm.p.cu);/* una de cada, para que la primera vez no dé un tirón */[...'fvcplmg'].forEach((q,i)=>{const b=bola(q);b.position.set(i-4,-4,-8);b.scale.setScalar(.01);A.e.add(b)})}
  const m=mm;if(!Escena3D.pon(d,m.e,m.cam,(t0,dt)=>{const s=yoH.s,A=d.clientHeight,W=d.clientWidth;if(!s||!W||E.k!==k)return;const g=guion(E.d),l=ve(g,s);m.p.a=s.a;m.p.ld=s.ld;m.p.cu.c.rotation.z=-(s.h*.4+s.a*.25);apila(m,m.p,l,1,dt,false);lluvia(m,m.p,l,s,1,g,s.t,t0);suelo(m,1,t0,dt);sopla(m,H.viento(guion(E.d),s.t),dt);
   const an=yoH.an||4.6,al=A*an/W,y0=PIE+(yoH.su||0)-B0,[z,cy]=encuadra(W/A,an/2,y0,y0+al*.92);m.cam.position.set(0,cy+z*SE,z*CO);m.cam.lookAt(0,cy,0);m.cam.updateMatrixWorld()}))mm=null}
 const con3=()=>!!(mm&&mm.k===E.k&&Escena3D.hay()&&document.querySelector('#hew canvas.lienzo3d'));
 function pinta(c,s,g){
  const x=Math.min(2,devicePixelRatio||1),W=c.clientWidth,A=c.clientHeight;if(!W)return;if(c.width!==Math.round(W*x)||c.height!==Math.round(A*x)){c.width=Math.round(W*x);c.height=Math.round(A*x)}const q=c.getContext('2d');q.setTransform(x,0,0,x,0,0);
  /* con la torre alta, se ve de más lejos */const l=ve(g,s),to=l.y,b0=B0,z3=con3();yoH.an=(yoH.an||4.6)+(Math.min(7.4,4.6+to*.2)-(yoH.an||4.6))*.05;const k=W/yoH.an,al=A/k,sube=Math.max(0,to-al*.5);yoH.su=(yoH.su||0)+(sube-(yoH.su||0))*.12;const Y=y=>A-(b0+y-yoH.su)*k,X=v=>W/2+v*k,v=H.viento(g,s.t);
  if(z3)q.clearRect(0,0,W,A);else{const cie=q.createLinearGradient(0,0,0,A);cie.addColorStop(0,'#9fdcf0');cie.addColorStop(1,'#e8f6e0');q.fillStyle=cie;q.fillRect(0,0,W,A);const m=Y(-.9);q.fillStyle='#37a6c4';q.fillRect(0,m,W,A);q.fillStyle='#f2d9a0';q.fillRect(0,m+k*.5,W,A)}
  if(v&&!z3){q.strokeStyle='#ffffffd0';q.lineWidth=4;q.lineCap='round';for(let i=0;i<7;i++){const y=A*(.12+i*.11),z=((performance.now()*.5*Math.sign(v)+i*97)%(W+120)+W+120)%(W+120)-60;q.beginPath();q.moveTo(z,y);q.lineTo(z+46,y);q.stroke()}}
  if(!z3){torre(q,l,X,Y,k,yo().c);aire(q,g,l,s,s.t,X,Y,k)}
  /* el equilibrio, como un nivel de burbuja: en rojo, a punto de caerse */if(s.m-s.b>1){const w=W*.5,x0=W/2-w/2,y=A-26,u=lim(s.a/H.CAIDA,-1,1);q.lineWidth=5;q.strokeStyle='#1b120c';q.fillStyle='#fff6dc';q.beginPath();(q.roundRect||q.rect).call(q,x0-10,y-9,w+20,18,9);q.fill();q.stroke();q.beginPath();q.arc(W/2+u*w/2,y,12,0,7);q.fillStyle=Math.abs(u)>.6?'#e0402f':Math.abs(u)>.3?'#f0b428':'#5fae4a';q.fill();q.stroke()}
  q.fillStyle='#fff6dc';q.font='400 40px '+getComputedStyle(document.body).getPropertyValue('--tit');q.textAlign='left';q.textBaseline='top';q.lineWidth=9;q.lineJoin='round';q.strokeStyle='#1b120c';const nb=String(s.m-s.b);q.strokeText(nb,16,14);q.fillText(nb,16,14);if(s.x){const mj='Mejor: '+s.x;q.font='400 22px '+getComputedStyle(document.body).getPropertyValue('--tit');q.lineWidth=7;q.textAlign='right';q.strokeText(mj,W-16,22);q.fillStyle='#ffd94a';q.fillText(mj,W-16,22)}
  const pn=performance.now()-yoH.dt;if(yoH.dic&&pn<900){q.save();q.translate(W/2,A*.2);const e=pn<120?.6+pn/300:1;q.scale(e,e);q.font='400 30px '+getComputedStyle(document.body).getPropertyValue('--tit');q.textAlign='center';q.lineWidth=8;q.lineJoin='round';q.strokeStyle='#1b120c';q.strokeText(yoH.dic,0,0);q.fillStyle={mal:'#ff8a6a',oro:'#ffd94a',bien:'#b8f08a'}[yoH.dc]||'#fff6dc';q.fillText(yoH.dic,0,0);q.restore()}
  if(s.t<3){q.font='400 110px '+getComputedStyle(document.body).getPropertyValue('--tit');q.textAlign='center';q.textBaseline='middle';q.lineWidth=12;q.strokeStyle='#1b120c';const z=String(Math.max(1,Math.ceil(3-s.t)));q.strokeText(z,W/2,A*.4);q.fillStyle='#ffd94a';q.fillText(z,W/2,A*.4)}}
 function movil(p){
  if(env||p.ok){const v=env&&env.v,o=v&&limpia(v);return[espera(o?bolas(pts(o)):'¡Hecho!',(o&&!o.f?'¡Sin caerse ni una vez! ':'')+'A ver las demás torres.'+(pend?'</p><p class="yendo">Enviando…':''),7),'heZ'+!!pend+E.k]}
  Meneo.solo();Meneo.empieza();setTimeout(()=>{corre();tresM()},0);const T=!Meneo.va();
  return[`<div class="hew" id="hew"><canvas id="hec" role="img" aria-label="Tu cucurucho. ${T?'Arrastra el dedo a los lados para inclinarlo':'Inclina el móvil para que no se caiga'}"></canvas></div>${T?`<p class="note">Arrastra el dedo a los lados.</p>${Meneo.puede()?'<button class="btn red" data-m="meneosi">Jugar inclinando el móvil</button>':''}`:'<button class="btn ghost" data-m="meneoc">Así es recto</button>'}`,'heJ'+E.k+Meneo.n()]}
 /* sin sensores, con el dedo; y con las flechas */
 document.addEventListener('pointerdown',e=>{if(e.target.id!=='hec'||Meneo.va())return;e.preventDefault();arr=[e.clientX,yoH.mano];try{e.target.setPointerCapture(e.pointerId)}catch(x){}});
 document.addEventListener('pointermove',e=>{if(!arr||e.target.id!=='hec')return;yoH.mano=Math.max(-1,Math.min(1,arr[1]+(e.clientX-arr[0])/(e.target.clientWidth*.36)))});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{arr=null}));
 document.addEventListener('keydown',e=>{if(!$('hec'))return;const q={ArrowLeft:-1,ArrowRight:1}[e.key];if(!q)return;e.preventDefault();yoH.mano=Math.max(-1,Math.min(1,yoH.mano+q*.14))});
 addEventListener('DOMContentLoaded',()=>Meneo.apunta(ID,{t:['Agárralo derecho, como un cucurucho','Van cayendo bolas y la torre se tuerce. Si se vence hacia un lado, inclínalo hacia el otro, con suavidad.','Inclínalo a los lados'],siempre:1,b:['Tu móvil es el cucurucho','Coger el cucurucho'],
  sigue:m=>{yoH.mano=Math.max(-1,Math.min(1,m.inclina()[0]/H.TOPE))},prueba:(l,m)=>{const x=m.inclina()[0];return x>.2?'A la derecha':x<-.2?'A la izquierda':''}}));
 const pie=()=>{const r=(E.d.res||{})[(yo()||{}).id],o=r&&limpia(r);return o&&pts(o)?`<p>${E.uno?'Vuestra':'Tu'} torre más alta: ${bolas(pts(o))}.</p>`:''};

 const PASOS=['Cada uno lleva un cucurucho: el móvil, derecho. Van cayendo bolas de helado, de un lado y de otro, y se quedan torcidas.','Si la torre se vence hacia un lado, inclinad el móvil hacia el otro, con suavidad. Ojo con las bolas grandes y con las ráfagas de viento.','Si se cae, empezáis otra al momento. Cuenta la más alta.'];
 JUEGOS.push({id:ID,min:2,seg:54,mas:4,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'rapido',que:'Aguanta la torre de helado sin que se caiga',tono:['risa','mueve'],name:'La torre de helado',wl:['La torre','de helado'],color:'#d4577e',
  pasos:[...PASOS,'Más turrones cuanto más alta. Quien llegue al final sin que se le caiga nunca se lleva la guinda, y 1 más.'],eqp:[...PASOS,'El equipo con la torre más alta cobra 5 turrones. Quien llegue al final sin que se le caiga nunca se lleva la guinda, y 1 más.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.helados=()=>dibu('<path d="M66 118h68l-32 74h-4Z" fill="#d9964a" stroke-width="6"/><path d="M74 134l44 26M126 134l-44 26" stroke="#8a5a2b" stroke-width="4"/><circle cx="100" cy="100" r="33" fill="#7a4a30" stroke-width="6"/><circle cx="106" cy="66" r="29" fill="#f58fae" stroke-width="6"/><circle cx="97" cy="37" r="24" fill="#a9cf7a" stroke-width="6"/><circle cx="102" cy="13" r="9" fill="#d4202c" stroke-width="5"/><path d="M95 58q6-8 14-7M88 32q4-7 11-7" stroke="#fffaf0" stroke-width="5"/>');
 const J={directo:1,va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,yoH,de:i=>(mira(),de(i)),guion:()=>guion(G.d)};Fiesta.reg(ID,J);return J
})();window.Helados=Helados}
