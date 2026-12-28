/* ================= EL NINJA DE LA FRUTA: el móvil es la espada; saltan frutas y cada uno corta las suyas =================
   NinjaMotor son las cuentas, sin pantalla (pruebas/ninja.cjs). Ninja es el juego: va en directo (Fiesta.reg con directo:1) y usa Compas (quieto.js).
   Todos tienen las mismas frutas a la vez, cada uno en su sitio: es justo y nadie espera. La tele reparte el guion (G.d.o) y cada móvil juzga sus tajos con su
   propio reloj, como la máquina: la red no influye. Lo hecho viaja en {t:'fie', q, g} para verlo en la tele; al acabar, el móvil lo manda por el camino de siempre. */
const NinjaMotor=(()=>{
 /* ---- UMBRALES, para ajustarlos con el móvil en la mano. Nadie lo ha probado aún con un giroscopio de verdad ----
    VENT: ms alrededor de lo más alto del salto para un corte limpio y para un corte. FIRME: un tajo así de fuerte, respecto a lo que suele dar esa persona, vale al momento;
    uno más flojo antes de lo más alto puede ser cargar el brazo y se espera a ver si viene otro (ESPERA ms). MF: la fuerza de partida, en grados por segundo.
    BOTA: ms alrededor de la bota o el cactus en que un tajo firme se paga. VERT: si el giro alrededor de la vertical es menos de esto respecto al total, el tajo es de arriba abajo.
    GOLPE: ms mínimos entre dos golpes a la fruta gigante */
 const U={VENT:[150,400],FIRME:.75,ESPERA:450,MF:600,BOTA:250,VERT:.5,GOLPE:140};
 const CUENTA=2700,SUBE=1000,GIG=4800,FRUTAS=['sandia','naranja','pina','coco','limon','melon'],MALAS=['bota','cactus'];
 /* o: [cuándo está más alta, qué, dirección ('', 'h' de lado, 'v' de arriba abajo), grupo (las que salen juntas se cortan de un tajo), media ventana] */
 function guion(ronda,R=Math.random){
  const o=[],f=()=>FRUTAS[Math.floor(R()*FRUTAS.length)],dir=()=>R()<.5?'h':'v',r=Math.max(1,ronda||1);let t=CUENTA+1500,g=0,n=0;
  const una=(d='',paso=1250)=>{o.push([Math.round(t),f(),d,++g,U.VENT[1]]);t+=paso-Math.min(350,n++*25)};
  una();una();una();una('h');una('v');
  /* una doble: dos frutas a la vez, un solo tajo */{const G=++g;o.push([Math.round(t),f(),'',G,U.VENT[1]],[Math.round(t),f(),'',G,U.VENT[1]]);t+=1300}
  /* la bota, con un segundo libre antes y después */t+=250;o.push([Math.round(t),MALAS[0],'',++g,U.BOTA]);t+=1350;
  una(dir());una();
  /* ráfaga: tres seguidas, que piden tajos rápidos */for(let i=0;i<3+(r>1?1:0);i++){o.push([Math.round(t),f(),'',++g,230]);t+=470}t+=550;
  una(dir(),1300);t+=250;o.push([Math.round(t),MALAS[1],'',++g,U.BOTA]);t+=1350;una(dir());una(dir());una('',1500);
  o.push([Math.round(t),'gigante','',++g,GIG]);return{o,dura:Math.round(t+GIG+2400)}}
 const mala=k=>MALAS.includes(k),gig=k=>k==='gigante';
 /* el pico de giro entre a y b en lo que guarda Meneo (m.s.l: [t, gx, gy, gz, giro vertical]): {t, f, d} */
 function pico(l,a,b){let m=null;l.forEach(x=>{if(x[0]<a||x[0]>b)return;const w=Math.hypot(x[1],x[2],x[3]);if(!m||w>m.f)m={t:x[0],f:w,v:x[4]}});return m&&{t:m.t,f:Math.round(m.f),d:Math.abs(m.v)<m.f*U.VERT?'v':'h'}}
 /* el juez del móvil. q por objeto: 2 limpio, 1 corte, 0 fallo, -1 al revés; en la bota y el cactus, -1 si se cortan. g: golpes a la gigante */
 const juez=()=>({q:[],g:0,pend:null,mf:U.MF,ug:-1e9});
 const busca=(J,o,tr)=>{let b=-1,e=1e9;o.forEach((x,i)=>{if(J.q[i]!==undefined||gig(x[1]))return;const a=Math.abs(tr-x[0]);if(a<=x[4]&&a<e){e=a;b=i}});return b};
 /* juzga el tajo i: marca también las que salen con ella */
 function corta(J,o,i,tr,d){const x=o[i],a=Math.abs(tr-x[0]),q=x[2]&&x[2]!==d?-1:a<=U.VENT[0]?2:1,l=[];o.forEach((y,k)=>{if(y[3]===x[3]&&J.q[k]===undefined){J.q[k]=q;l.push(k)}});return{i,q,l}}
 /* un tajo: tr, la hora de la ronda; f, la fuerza; d, 'h' o 'v'; t, la hora del móvil, para volver a mirar los giros. Devuelve lo que ha pasado: {corte}, {bota}, {espera}, {golpe} o {aire} */
 function tajo(J,o,tr,f,d,t){
  const G=o.findIndex(x=>gig(x[1])&&tr>=x[0]&&tr<=x[0]+x[4]);if(G>=0){if(tr-J.ug<U.GOLPE)return{aire:1};J.ug=tr;J.g++;return{golpe:J.g}}
  const i=busca(J,o,tr);if(i<0)return{aire:1};const x=o[i],firme=f>=J.mf*U.FIRME;
  if(mala(x[1])){if(!firme)return{aire:1};J.q[i]=-1;return{bota:i}}
  if(J.pend&&J.pend.i===i){if(f<=J.pend.f)return{aire:1};J.pend=null}
  /* en una ráfaga no se espera: cada tajo es uno */
  if(firme||tr>=x[0]||x[4]<U.VENT[1]){J.mf=Math.round(Math.max(300,Math.min(1400,J.mf*.8+f*.2)));return{corte:corta(J,o,i,tr,d)}}
  J.pend={i,tr,f,d,t};return{espera:i}}
 /* con el paso del tiempo: lo pendiente se da por bueno (con el tajo más fuerte que haya habido, si se pasa l) y lo que ya ha caído, por fallado */
 function pasa(J,o,tr,l){const r=[];
  if(J.pend){const p=J.pend,x=o[p.i];if(tr>p.tr+U.ESPERA||tr>x[0]+x[4]){J.pend=null;let{tr:a,d}=p;if(l&&p.t!==undefined){const k=pico(l,p.t-20,p.t+U.ESPERA);if(k&&k.f>p.f*1.15){a=p.tr+(k.t-p.t);d=k.d}}if(J.q[p.i]===undefined){J.mf=Math.round(Math.max(300,Math.min(1400,J.mf*.85+p.f*.15)));r.push({corte:corta(J,o,p.i,a,d)})}}}
  o.forEach((x,i)=>{if(J.q[i]===undefined&&!gig(x[1])&&tr>x[0]+x[4]+20&&!(J.pend&&J.pend.i===i)){J.q[i]=0;r.push({cae:i})}});return r}
 const limpia=(q,n)=>Array.from({length:n},(_,i)=>q&&[-1,0,1,2].includes(q[i])?q[i]:0),golpes=g=>Number.isInteger(g)&&g>=0?Math.min(60,g):0;
 /* los puntos: limpio 2 y corte 1; con 5 o más seguidas sin fallar, 1 más cada una; la doble, 2 más; la bota, 3 menos; cada golpe a la gigante, 1, hasta 15 */
 function nota(o,q,g){let p=0,c=0,mx=0;const hecho={};o.forEach((x,i)=>{const v=q[i]||0;if(gig(x[1]))return;if(mala(x[1])){if(v<0){p-=3;c=0}return}
   if(hecho[x[3]])return;hecho[x[3]]=1;const n=o.filter(y=>y[3]===x[3]).length;if(v>0){c++;mx=Math.max(mx,c);p+=v+(c>=5?1:0)+(n>1?2:0)}else c=0});
  return{p:Math.max(0,p+Math.min(15,golpes(g))),c:mx}}
 /* la racha que se lleva en el momento i */
 const racha=(o,q,hasta)=>{let c=0;const h={};for(let i=0;i<=hasta&&i<o.length;i++){const x=o[i],v=q[i];if(v===undefined||gig(x[1]))continue;if(mala(x[1])){if(v<0)c=0;continue}if(h[x[3]])continue;h[x[3]]=1;c=v>0?c+1:0}return c};
 return{U,CUENTA,SUBE,GIG,FRUTAS,MALAS,guion,mala,gig,pico,juez,tajo,pasa,limpia,golpes,nota,racha}})();
if(typeof module!=='undefined')module.exports=NinjaMotor;

const Ninja=typeof document==='undefined'?null:(()=>{
 const N=NinjaMotor,U=N.U,ID='ninja',es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es();
 const NOM={sandia:'Sandía',naranja:'Naranja',pina:'Piña',coco:'Coco',limon:'Limón',melon:'Melón',bota:'¡La bota!',cactus:'¡El cactus!',gigante:'¡La gigante!'};
 const PIEL={sandia:0x2f8a3e,naranja:0xf08a1e,pina:0xd9a13a,coco:0x6b4a2e,limon:0xf3d23a,melon:0xc9d77a},CARNE={sandia:0xe0402f,naranja:0xffb347,pina:0xffe27a,coco:0xfffaf0,limon:0xfff2a0,melon:0xffa060};
 const RES=['¡Al revés!','Fallo','¡Corte!','¡Limpio!'];
 const SON={zas:()=>hit(0,.22,.13,2800),chof:q=>{hit(0,.5,.12,500);hit(.03,.3,.18,1300);if(q===2)tone(988,.12,'triangle',.12,.04)},clonk:()=>{hit(0,.7,.25,180);tone(196,.3,'square',.1)},golpe:()=>hit(0,.45,.08,700),revienta:()=>{hit(0,.9,.6,400);[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.13,i*.07))},sale:()=>tone(392+Math.random()*80,.09,'sine',.05)};

 /* ================= TELE ================= */
 const plantea=()=>({q:'Corta la fruta',...N.guion(G.ronda)});
 const recibe=(p,v)=>v&&Array.isArray(v.q)&&v.q.length===G.d.o.length?{q:N.limpia(v.q,G.d.o.length),g:N.golpes(v.g)}:null;
 /* vivo: lo que van contando los móviles; llega: cuándo se vio cada corte, para que la fruta se parta en ese momento */
 let vk='',vivo={},llega={},us=0;const mira=()=>{if(vk!==G.k){vk=G.k;vivo={};llega={}}};
 function oye(m){
  if(!va()||m.k!==G.k||!G.j[m.id]||!Array.isArray(m.q)||m.q.length!==G.d.o.length)return;mira();const a=vivo[m.id]||{q:[],g:0},q=m.q.map((x,i)=>[-1,0,1,2].includes(x)?x:a.q[i]),g=Math.max(a.g,N.golpes(m.g)),ahora=performance.now();
  q.forEach((x,i)=>{if(x!==undefined&&x!==null&&a.q[i]===undefined){llega[m.id+'/'+i]=ahora;if(ahora-us>70){us=ahora;if(x>0)SON.chof(x);else if(x<0&&N.mala(G.d.o[i][1]))SON.clonk()}}});
  if(g>a.g){for(let k=a.g;k<g;k++)llega[m.id+'/g'+k]=ahora;if(ahora-us>50){us=ahora;SON.golpe()}}vivo[m.id]={q:q.map(x=>x===null?undefined:x),g}}
 const jug=()=>Fiesta.quienes().filter(i=>G.fase!=='reveal'||(G.d.res||{})[i]||!G.d.res);
 const de=i=>G.fase==='reveal'&&G.d.res&&G.d.res[i]?G.d.res[i]:vivo[i]||{q:[],g:0};
 function cierra(ids){
  mira();const d=G.d,R=G.resp,l=[...new Set([...ids,...Object.keys(vivo)])].filter(i=>G.j[i]);
  d.res=Object.fromEntries(l.map(i=>{const v=R[i]||{q:N.limpia(vivo[i]&&vivo[i].q.map(x=>x===undefined?0:x),d.o.length),g:N.golpes(vivo[i]&&vivo[i].g)},n=N.nota(d.o,v.q,v.g);return[i,{q:v.q,g:v.g,p:n.p,c:n.c}]}));
  const x=Object.fromEntries(l.map(i=>[i,d.res[i].p])),top=l.slice().sort((a,b)=>x[b]-x[a])[0];d.sol=!top||!x[top]?'Ni una fruta':G.j[top].n+', '+x[top]+' puntos';
  Fiesta.reparte(d,x,Object.fromEntries(l.filter(i=>d.res[i].c>=10).map(i=>[i,[1,'Racha de '+d.res[i].c]])))}

 /* ---- el jardín al atardecer ---- */
 const X=(j,n)=>{const sp=n<=5?2.5:n<=8?1.85:Math.max(.95,13/n);return(j-(n-1)/2)*sp},Z=x=>x*x*.04,KM=n=>n<=5?1.25:n<=8?1:Math.max(.55,1-(n-8)*.07);
 /* las formas se hacen una vez y se comparten: muchas frutas, pocas geometrías */
 let FO=null;
 function formas(T){if(FO)return FO;const M=Escena3D.mat,b=(r,s=[1,1,1])=>{const g=new T.SphereGeometry(r,18,12);g.scale(...s);return g},h=r=>new T.SphereGeometry(r,18,8,0,Math.PI*2,0,Math.PI/2),t=r=>new T.CircleGeometry(r,18);
  const tinta=new T.MeshBasicMaterial({color:0x1b120c,side:T.BackSide}),o={tinta,m:{},carne:{}};const mat=c=>o.m[c]=o.m[c]||M(c);
  N.FRUTAS.forEach(k=>{const s=k==='pina'?[1,1.3,1]:k==='limon'?[1.25,1,1]:[1,1,1];o[k]={g:b(.3,s),b:b(.33,s),h:h(.3),t:t(.3),s}});
  o.hoja=new T.ConeGeometry(.12,.3,6);o.bota=[new T.BoxGeometry(.26,.46,.24),new T.BoxGeometry(.26,.18,.46)];o.cac=[new T.CylinderGeometry(.13,.15,.55,8),new T.CylinderGeometry(.07,.07,.25,6),new T.CylinderGeometry(.2,.16,.22,10)];
  o.flecha=new T.BoxGeometry(.9,.07,.03);o.punta=new T.ConeGeometry(.09,.2,3);o.aro=new T.TorusGeometry(1,.035,6,36);o.estela=new T.RingGeometry(.55,.95,20,1,0,Math.PI);o.gota=new T.SphereGeometry(.05,5,4);o.raja=new T.BoxGeometry(.05,.9,.05);
  o.mat=mat;FO=o;return o}
 function fruta(T,F,k,dir){
  const g=new T.Group(),ent=new T.Group();g.add(ent);
  if(N.FRUTAS.includes(k)){const f=F[k],m=new T.Mesh(f.g,F.mat(PIEL[k]));m.castShadow=true;ent.add(m,new T.Mesh(f.b,F.tinta));if(k==='pina'){const c=new T.Mesh(F.hoja,F.mat(0x2f8a3e));c.position.y=.45;ent.add(c)}if(k==='sandia')for(let i=0;i<4;i++){const r=new T.Mesh(new T.TorusGeometry(.302,.018,4,24),F.mat(0x1f5a2a));r.rotation.y=i*Math.PI/4;ent.add(r)}
   /* las dos mitades, escondidas hasta el corte */const mi=[0,1].map(s=>{const q=new T.Group(),c=new T.Mesh(f.h,F.mat(PIEL[k])),t=new T.Mesh(f.t,F.mat(CARNE[k]));t.rotation.x=Math.PI/2;q.add(c,t);q.scale.set(...f.s);q.rotation.x=s?Math.PI:0;q.visible=false;g.add(q);return q});g.mi=mi}
  else if(k==='bota'){ent.scale.setScalar(1.5);const c=F.mat(0x6b3a22);const a=new T.Mesh(F.bota[0],c),p=new T.Mesh(F.bota[1],c);a.position.y=.12;p.position.set(0,-.08,.1);ent.add(a,p);const s=new T.Mesh(new T.BoxGeometry(.28,.04,.48),F.mat(0x2b2a35));s.position.set(0,-.17,.1);ent.add(s)}
  else{ent.scale.setScalar(1.4);const v=F.mat(0x4f8a3a),c=new T.Mesh(F.cac[0],v);c.position.y=.15;ent.add(c);[-1,1].forEach(s=>{const a=new T.Mesh(F.cac[1],v);a.position.set(s*.16,.2+s*.05,0);ent.add(a)});const p=new T.Mesh(F.cac[2],F.mat(0xc0603a));p.position.y=-.2;ent.add(p)}
  if(dir){/* la marca de la dirección: una raya blanca de lado a lado, con sus puntas */const r=new T.Group(),w=F.mat(0xfffaf0),l=new T.Mesh(F.flecha,w);r.add(l);[-1,1].forEach(s=>{const p=new T.Mesh(F.punta,w);p.position.x=s*.5;p.rotation.z=-s*Math.PI/2;r.add(p)});r.position.z=.36;if(dir==='v')r.rotation.z=Math.PI/2;g.add(r);g.marca=r}
  g.visible=false;return g}
 function monta(l){
  const n=l.length,A=Fiesta.escena({cielo:0xf6c08a,suelo:0x8a6a4a,cerca:28,lejos:90,luz:Math.max(12,n*1.4),ang:38}),{e,T}=A,C=Cosas3D,d=C.G3(),F=formas(T);
  A.llano(220,220,0x7fae5a,0,-.02,-30,'revoco',.3);A.llano(Math.max(14,n*2.7),9,0xc49a6a,0,0,-1,'tabla',.5);
  /* el sol que se pone, las montañas, la puerta roja, los cerezos y los farolillos */
  const sol=new T.Mesh(new T.CircleGeometry(9,32),new T.MeshBasicMaterial({color:0xffd27a,fog:false}));sol.position.set(-14,10,-85);e.add(sol);
  for(let i=0;i<8;i++){const h=10+(i*37%9),m=C.pz(d,C.cono(9+(i%3)*3,h,7),[0x8a7aa8,0x7a6a98,0x9a88b0][i%3],-56+i*16,h/2-1,-62-(i%2)*8,.06);m.rotation.y=i;if(i%2)C.pz(d,C.cono((9+(i%3)*3)*.32,h*.32,7),0xfffaf0,-56+i*16,h*.84-1,-62-(i%2)*8,0).rotation.y=i}
  const to=x=>{[-1,1].forEach(s=>C.pz(d,C.cil(.28,.32,5.4,12),0xc8281c,x+s*2.6,2.7,-9,.04));C.pz(d,C.caja(7.4,.45,.6),0x1b120c,x,5.6,-9,.04);C.pz(d,C.caja(6.6,.32,.45),0xc8281c,x,4.6,-9,.03)};to(0);
  const cerezo=(x,z,k)=>{C.pz(d,C.tx('corteza',C.cil(.18*k,.26*k,2.4*k,8)),0x5a3d26,x,1.2*k,z,.03);for(let i=0;i<7;i++)C.pz(d,C.bola((.7+(i%3)*.2)*k,10),[0xf4a6c8,0xf7bdd6,0xe98ab4][i%3],x+Math.cos(i*2.4)*.9*k,(2.6+(i%3)*.35)*k,z+Math.sin(i*2.4)*.6*k,.02)};
  [[-9,-6,1.3],[9.5,-5,1.2],[-14,-12,1.5],[14,-11,1.4],[-6,-14,1.2],[7,-15,1.3]].forEach(([x,z,k])=>cerezo(x,z,k));
  const lin=[];for(let i=0;i<6;i++){const x=(i-2.5)*Math.max(3,n*.6),z=-4.2;C.pz(d,C.cil(.05,.05,2.6,6),0x3a2a22,x,1.3,z,.01);lin.push([x,2.75,z])}
  e.add(Escena3D.funde(d));
  lin.forEach(([x,y,z],i)=>{const f=new T.Mesh(new T.CylinderGeometry(.24,.24,.5,12),new T.MeshBasicMaterial({color:i%2?0xffc26a:0xff8a5a}));f.position.set(x,y,z);e.add(f)});
  /* la gente, en fila, cada una con su espada y sus frutas delante */
  const k=KM(n),o=G.d.o,gen=l.map((id,j)=>{const q=Fiesta.gente(id,k),c=Fiesta.color(G.j[id].c),es=new T.Group(),hoja=new T.Group();C.pz(hoja,C.caja(.07,.32,.07),c,0,.16,0,.015);C.deLado(C.pz(hoja,C.cil(.11,.11,.03,12),0xf0b428,0,.33,0,.01),'x',0).rotation.set(0,0,0);C.pz(hoja,C.caja(.05,1,.1),0xe6eef2,0,.85,0,.015);es.add(hoja);es.scale.setScalar(k);
   const x=X(j,n),z=Z(x);q.g.add(es);q.g.position.set(x,0,z);e.add(q.g);es.position.set(.42*k,1.05*k,.2*k);
   const fr=o.map(y=>{if(N.gig(y[1]))return null;const f=fruta(T,F,y[1],y[2]);f.scale.setScalar(k*1.4);e.add(f);return f});
   const aro=new T.Mesh(F.aro,new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));aro.visible=false;e.add(aro);
   const est=new T.Mesh(F.estela,new T.MeshBasicMaterial({color:c,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));est.scale.setScalar(k);e.add(est);
   const go=Array.from({length:16},()=>{const m=new T.Mesh(F.gota,new T.MeshBasicMaterial({color:0xe0402f}));m.visible=false;m.v=[0,0,0];e.add(m);return m});
   return{id,q:q.q,g:q.g,es,x,z,j,fr,aro,est,go,ng:0,sw:-9,sd:'h',visto:{},alto:q.q.alto*k}});
  /* la gigante, en medio, con sus rajas del color de quien la golpea */
  const gi=new T.Group(),gm=new T.Mesh(new T.SphereGeometry(1.2,28,18),F.mat(0x2f8a3e));gm.scale.set(1.15,1,1);gi.add(gm,new T.Mesh(new T.SphereGeometry(1.27,24,16),F.tinta));for(let i=0;i<8;i++){const r=new T.Mesh(new T.TorusGeometry(1.205,.05,4,40),F.mat(0x1f5a2a));r.rotation.y=i*Math.PI/8;r.scale.set(1.15,1,1);gi.add(r)}
  const rajas=Array.from({length:60},(_,i)=>{const r=new T.Mesh(F.raja,new T.MeshBasicMaterial({color:0xffffff}));const a=i*2.4,b=.3+(i*.37)%1.1;r.position.set(Math.sin(a)*Math.cos(b)*1.32,Math.sin(b)*1.2-.3,Math.cos(a)*Math.cos(b)*1.2);r.lookAt(0,0,0);r.rotateZ(i);r.visible=false;gi.add(r);return r});
  gi.scale.setScalar(k);gi.visible=false;e.add(gi);const tro=Array.from({length:40},(_,i)=>{const m=new T.Mesh(new T.SphereGeometry(.22*k,8,6),F.mat(i%3?0xe0402f:0x2f8a3e));m.visible=false;m.v=[0,0,0];e.add(m);return m});
  return{...A,gen,gi,rajas,tro,k,n,F,nr:0,ya:0,cl:G.k}}
 /* dónde va un objeto en el momento t (de la ronda): sube, se para arriba y baja */
 /* la bota y el cactus, pasado lo más alto, caen deprisa: así no tapan la fruta que viene detrás */
 const alto=(m,p,y,t)=>{const h=p.alto+.55*m.k,u=(t-y[0])/N.SUBE*(t>y[0]&&N.mala(y[1])?2.4:1);return h-(h+.8)*u*u};
 const ancho=m=>{const w=Math.abs(X(0,m.n))+1.15*m.k,a=Math.max(1.1,m.cam.aspect),dist=Math.max(5.5*m.k,w/(Math.tan(19*Math.PI/180)*a)+Z(X(0,m.n)));return[0,2.1*m.k,dist*1.08,0,1.85*m.k,-.5]};
 let son='';
 function late(m){
  if(!es()||!G.d.o)return;mira();const o=G.d.o,t=G.fase==='jugar'?Compas.tele():1e9,p=(id,h)=>{const e=$(id);if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.hidden=!h}};
  const cu=t<N.CUENTA?String(Math.min(3,Math.ceil((N.CUENTA-t)/900))):'',vu=o.filter(y=>Math.abs(t-y[0])<N.SUBE*.85&&!N.gig(y[1])),gi=o.find(y=>N.gig(y[1])&&t>y[0]-N.SUBE&&t<y[0]+y[4]+600);
  const k=G.k+cu+vu.map(y=>y[0]).join()+(gi?'g':'');if(k!==son&&G.fase==='jugar'&&!G.pausa){const an=son;son=k;if(an.startsWith(G.k)){if(cu)tone(392,.12,'triangle',.18);else if(vu.length)SON.sale()}}
  /* el aviso, de la que está más cerca de su punto y aún no ha pasado */const cur=vu.filter(y=>t<y[0]+y[4]).sort((a,b)=>Math.abs(t-a[0])-Math.abs(t-b[0]))[0],raf=!!cur&&cur[4]<U.VENT[1]&&!N.mala(cur[1]),mal=cur&&N.mala(cur[1])?cur:null,dir=cur&&cur[2]?cur:null;
  const tot=gi?Object.values(vivo).reduce((a,v)=>a+v.g,0):0,need=Math.max(10,jug().length*7);
  p('njn',G.fase!=='jugar'?'':cu);
  p('njb',G.fase!=='jugar'||cu?'':gi?'<b class="gig">¡Fruta gigante! ¡Dadle todos!<i></i></b>':mal?`<b class="mal">¡No cortes ${mal[1]==='bota'?'la bota':'el cactus'}!</b>`:dir?`<b class="dir">${dir[2]==='h'?'↔ ¡De lado!':'↕ ¡De arriba abajo!'}</b>`:raf?'<b>¡Ráfaga!</b>':'');
  {const b=document.querySelector('#njb .gig i');if(b)b.style.setProperty('--k',Math.min(1,tot/need).toFixed(3))}panel(t);return{t,tot,need,gi}}
 function panel(t){const e=$('njp');if(!e)return;const o=G.d.o,l=jug(),x=Object.fromEntries(l.map(i=>{const v=de(i),q=v.q.map(y=>y===undefined?0:y);return[i,{p:N.nota(o,q,v.g).p,c:N.racha(o,v.q,o.length)}]})),ord=l.slice().sort((a,b)=>x[b].p-x[a].p);
  const h=`<h2>${rondas()>1?`Ronda ${G.ronda} de ${rondas()}`:'¡A cortar!'}</h2>${l.length>8?'':'<p class="gfg">Dad el tajo cuando la fruta esté arriba. Si lleva raya, en esa dirección.</p>'}${Fiesta.lista1(ord,i=>`<div style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b>${x[i].c>=3?`<i class="gfo njc" title="Seguidas">×${x[i].c}</i>`:''}<span>${x[i].p}</span></div>`)}`;if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
 function tres(dv){
  const l=jug(),m=Fiesta.levanta('ninja'+G.k+Fiesta.firma(l),()=>monta(l));
  Fiesta.pon(dv,ID,m,(t0,dt)=>{
   const L=late(m)||{t:1e9},t=L.t,o=G.d.o,ahora=performance.now(),q=quieto(),fin=G.fase==='reveal';
   m.gen.forEach(p=>{const v=de(p.id);
    o.forEach((y,i)=>{const f=p.fr[i];if(!f)return;const u=(t-y[0])/N.SUBE,r=v.q[i],c=llega[p.id+'/'+i];if(u<-1||u>1.25||fin){f.visible=false;return}f.visible=true;
     const dx=y[3]===(o[i-1]||[])[3]?.5:y[3]===(o[i+1]||[])[3]?-.5:0,yy=alto(m,p,y,t),bx=p.x+dx*m.k,bz=p.z+1.1*m.k;
     if(r>0&&c){/* cortada: las mitades se separan y cae el zumo */if(!p.visto[i]){p.visto[i]={t,y:yy};p.sw=ahora;p.sd=y[2]||(i%2?'v':'h');if(!q)for(let k=0;k<8;k++){const g=p.go[p.ng++%p.go.length];g.material.color.setHex(CARNE[y[1]]||0xe0402f);g.visible=true;g.position.set(bx,yy,bz);g.v=[(Math.random()-.5)*4,1+Math.random()*3,Math.random()*2]}}
      const w=(t-p.visto[i].t)/1000,y0=p.visto[i].y;f.children[0].visible=false;if(f.marca)f.marca.visible=false;if(f.mi)f.mi.forEach((h,s)=>{h.visible=w<.75;const sg=s?-1:1,ve=p.sd==='v';h.position.set((ve?sg*w*2.2:0)/m.k,(ve?0:sg*w*1.6)/m.k-w*w*4/m.k,0);h.rotation.z=ve?sg*(Math.PI/2+w*4):0;h.rotation.x=ve?0:(s?Math.PI:0)+sg*w*3});f.position.set(bx,y0,bz)}
     else if(r<0&&c&&N.mala(y[1])){/* la bota, por los aires */const v=p.visto[i]=p.visto[i]||{t,y:yy},w=(t-v.t)/1000;f.visible=w<1.4;f.position.set(bx+w*.8,v.y+w*3.5-w*w*2,bz-w*5);f.rotation.set(w*9,w*7,0)}
     else{f.children[0].visible=true;f.position.set(bx,yy,bz);f.children[0].rotation.y=t0*1.3+i;f.rotation.z=r<0?Math.sin(t0*40)*.3:0}});
    /* el aro se cierra sobre la que llega: encaja cuando está más alta */
    const sig=o.findIndex((y,i)=>p.fr[i]&&v.q[i]===undefined&&t>y[0]-N.SUBE*.55&&t<y[0]+y[4]);if(sig>=0&&!fin&&!N.mala(o[sig][1])){const y=o[sig],a=Math.max(0,(y[0]-t)/(N.SUBE*.55)),s=(.45+a*.5)*m.k;p.aro.visible=true;p.aro.scale.setScalar(s);p.aro.position.set(p.x,alto(m,p,y,t),p.z+1.1*m.k);p.aro.material.color.setHex(Math.abs(t-y[0])<U.VENT[0]?0xffd94a:0xffffff);p.aro.material.opacity=.9}else p.aro.visible=false;
    /* la espada y su estela */const w=(ahora-p.sw)/1000,gi=w<.28?Math.sin(w/.28*Math.PI):0,ve=p.sd==='v';p.es.rotation.set(ve?-1.6*gi+.3:0,0,ve?-.2:-.25-(1.9*gi));p.est.material.opacity=w<.3&&!q?(1-w/.3)*.6:0;p.est.position.set(p.x,p.alto*.72,p.z+1.15*m.k);p.est.rotation.set(0,0,ve?Math.PI/2:0);
    p.go.forEach(g=>{if(!g.visible)return;g.v[1]-=dt*10;g.position.x+=g.v[0]*dt;g.position.y+=g.v[1]*dt;g.position.z+=g.v[2]*dt;if(g.position.y<0)g.visible=false});
    const pr=fin&&Fiesta.primero(G.d)[0]===p.id;p.q.vive(t0+p.j,pr?'salta':w<.35?'salta':'quieto',0)});
   /* la gigante */const gy=o.find(y=>N.gig(y[1]));if(gy&&!fin){const en=t>gy[0]-N.SUBE&&t<gy[0]+gy[4]+1500,u=Math.min(1,(t-(gy[0]-N.SUBE))/N.SUBE),rot=t>gy[0]+gy[4],ok=m.ya||L.tot>=L.need;/* reventada, se queda reventada aunque luego baje la cuenta */m.gi.visible=en&&!(rot&&ok);m.gi.position.set(0,(rot&&!ok?3.9-(t-gy[0]-gy[4])/1000*4:-.5+u*4.4)*m.k+Math.sin(t0*2)*.08,1.4*m.k);m.gi.rotation.y=t0*.4;
    let n=0;m.gen.forEach(p=>{const g=de(p.id).g;for(let k=0;k<g&&n<m.rajas.length;k++,n++){const r=m.rajas[n];if(!r.visible){r.visible=true;r.material.color.setHex(Fiesta.color(G.j[p.id].c));m.sh=ahora}}});m.gi.scale.setScalar(m.k*(1+(ahora-(m.sh||0)<120?.04:0)));
    if(rot&&ok&&!m.ya){m.ya=1;SON.revienta();if(!q)m.tro.forEach(r=>{r.visible=true;r.position.copy(m.gi.position);r.v=[(Math.random()-.5)*8,2+Math.random()*6,(Math.random()-.3)*5]})}}else m.gi.visible=false;
   m.tro.forEach(r=>{if(!r.visible)return;r.v[1]-=dt*10;r.position.x+=r.v[0]*dt;r.position.y+=r.v[1]*dt;r.position.z+=r.v[2]*dt;if(r.position.y<-.5)r.visible=false});
   const a=ancho(m),gq=L.gi?1:0,de0=q?0:Math.sin(t0*.35)*.25;Fiesta.acerca(m.cam,m,a[0]+de0,a[1]+gq*.9*m.k,a[2]+gq*3*m.k,a[3],a[4]+gq*.8*m.k,a[5],Math.min(1,dt*2.5))})}
 function plano(g,w,a,s){
  const L=late(null)||{t:1e9},t=L.t,o=G.d.o,l=jug(),an=w/l.length;g.fillStyle='#f6c08a';g.fillRect(0,0,w,a);g.fillStyle='#c49a6a';g.fillRect(0,a*.62,w,a);/* la fila, por encima de los avisos de abajo */
  l.forEach((id,j)=>{const x=an*(j+.5),v=de(id),c=G.j[id].c;g.fillStyle=c;g.beginPath();const rp=Math.min(an*.3,a*.07);g.arc(x,a*.7,rp,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke();g.fillStyle='#fff6dc';g.font=`800 ${rp}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText([...G.j[id].n.replace(/^Equipo /,'')][0]||'',x,a*.7);
   o.forEach((y,i)=>{if(N.gig(y[1]))return;const u=(t-y[0])/N.SUBE*(t>y[0]&&N.mala(y[1])?2.4:1);if(u<-1||u>1||v.q[i]>0&&llega[id+'/'+i])return;const yy=a*(.15+.45*u*u),r=Math.min(an*.18,a*.06);g.beginPath();/* la bota y el cactus, cuadrados: que no se confundan con la fruta */if(N.mala(y[1]))g.rect(x-r,yy-r,r*2,r*2);else g.arc(x,yy,r,0,7);g.fillStyle='#'+((PIEL[y[1]]||0x6b3a22)>>>0).toString(16).padStart(6,'0');g.fill();g.stroke();if(y[2]){g.strokeStyle='#fffaf0';g.lineWidth=4;g.beginPath();if(y[2]==='h'){g.moveTo(x-r*1.5,yy);g.lineTo(x+r*1.5,yy)}else{g.moveTo(x,yy-r*1.5);g.lineTo(x,yy+r*1.5)}g.stroke();g.lineWidth=3;g.strokeStyle='#1b120c'}})});
  if(L.gi){g.fillStyle='#2f8a3e';g.beginPath();g.arc(w/2,a*.35,a*.18,0,7);g.fill();g.stroke()}}
 function tele(){mira();return Fiesta.pantalla(ID,'<div id="njp"></div>','<b class="dln" id="njn" hidden></b><div class="dlb njb" id="njb" hidden></div>')}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>{const x=G.d.res[i];return!x?'':x.p+' puntos'+(x.c>=3&&Object.keys(G.d.res).length<=3?' · '+x.c+' seguidas':'')}));

 /* ================= MÓVIL ================= */
 const yoN={k:'',J:N.juez(),fin:0,m:null,ult:0,txt:'',tt:0};let cuM=0;
 const memoria=()=>{if(yoN.k===E.k)return;yoN.k=E.k;yoN.J=N.juez();yoN.fin=0;try{const o=JSON.parse(memo('ninja'));if(o&&o.k===E.k&&Array.isArray(o.q)){o.q.forEach((x,i)=>{if([-1,0,1,2].includes(x))yoN.J.q[i]=x});yoN.J.g=N.golpes(o.g)}}catch(e){}};
 const jugando=()=>Compas.mio(ID)&&!env&&yo()&&!yo().ok&&!E.pau&&!!E.d.o;
 const lista=()=>E.d.o.map((_,i)=>yoN.J.q[i]===undefined?null:yoN.J.q[i]);
 function cuenta(){memo('ninja',JSON.stringify({k:E.k,q:yoN.J.q,g:yoN.J.g}));const ahora=performance.now();if(ahora-yoN.ult<60&&yoN.J.pend)return;yoN.ult=ahora;const m={t:'fie',id:M.id,k:E.k,q:lista(),g:yoN.J.g};Directo.alTele(m);if(redM&&redM.vivo())redM.decir(m)}
 const dice=(t,c)=>{yoN.txt=t;yoN.tc=c;yoN.tt=performance.now();const e=$('njt');if(e){e.textContent=t;e.className='njt '+c;void e.offsetWidth;e.classList.add('va')}};
 /* lo que sale de un tajo: se oye y se nota al momento */
 function hecho(x){if(!x)return;if(x.corte){const c=x.corte;if(c.q>0){SON.chof(c.q);vibra(c.q===2?[30,20,50]:35);dice(c.l.length>1?'¡Doble!':RES[c.q+1],'q'+c.q)}else{hit(0,.4,.2,300);vibra([150]);dice('¡Al revés!','qm')}cuenta()}
  else if(x.bota!==undefined){SON.clonk();vibra([300]);dice(E.d.o[x.bota][1]==='bota'?'¡La bota! −3':'¡El cactus! −3','qm');cuenta()}else if(x.golpe){SON.golpe();vibra(20);dice('¡Zas! '+x.golpe,'q2');cuenta()}else if(x.cae!==undefined){if(!N.mala(E.d.o[x.cae][1]))dice('Fallo','q0');cuenta()}}
 /* el gesto: silbido al instante; 75 ms después se mira la fuerza y si ha sido de lado o de arriba abajo, con la hora del disparo */
 function gesto(q,m){if(!('pala'in q)||!E||E.juego!==ID)return;yoN.m=m;if(!jugando())return;memoria();SON.zas();const t=performance.now();
  setTimeout(()=>{if(!jugando())return;const r=m.raquetazo(t,q.pala),tr=Compas.movil()-(performance.now()-t);hecho(N.tajo(yoN.J,E.d.o,tr,r.f,r.g===null?'v':'h',t))},75)}
 function sigue(m){yoN.m=m}
 function prueba(l,m){const q=l.find(x=>'pala'in x);if(!q)return'';SON.zas();return q.pala===null?'¡Tajo de arriba abajo!':'¡Tajo de lado!'}
 function tic(){const o=E.d.o,t=Compas.movil();memoria();
  if(!E.pau){N.pasa(yoN.J,o,t,yoN.m?yoN.m.s.l:null).forEach(x=>hecho(x.corte?{corte:x.corte}:x));const gy=o.find(y=>N.gig(y[1]));if(!yoN.fin&&t>gy[0]+gy[4]+300){yoN.fin=1;manda({q:N.limpia(lista().map(x=>x===null?0:x),o.length),g:yoN.J.g});return}}
  pinta(t)}
 function pinta(t){
  const z=$('njz');if(!z)return;const o=E.d.o,J=yoN.J,sig=o.findIndex((y,i)=>J.q[i]===undefined&&(N.gig(y[1])?t<y[0]+y[4]:t<y[0]+y[4])),y=o[sig],cu=t<N.CUENTA;let s='',T='',S='';
  if(cu){s='cuenta';T=String(Math.min(3,Math.ceil((N.CUENTA-t)/900)));S='Agarra la espada'}
  else if(!y){s='fin';T='¡Hecho!';S='Mira la tele'}
  else if(N.gig(y[1])){s=t>=y[0]?'gig':'viene';T=t>=y[0]?'¡Dale!':'¡La gigante!';S=t>=y[0]?J.g+' golpes':'Prepárate'}
  else{const a=y[0]-t,en=Math.abs(a)<=y[4];s=N.mala(y[1])?'mala':en?'corta':'viene';T=N.mala(y[1])?(y[1]==='bota'?'¡Bota!':'¡Cactus!'):y[2]?(y[2]==='h'?'↔':'↕'):en?'¡Ya!':NOM[y[1]];S=N.mala(y[1])?'¡No la cortes!':y[2]?(y[2]==='h'?'Tajo de lado':'Tajo de arriba abajo'):en?'¡Corta!':'Córtala arriba del todo'}
  const k=Math.max(.6,Math.min(1.6,y&&!N.gig(y[1])&&!cu?.6+(y[0]-t)/N.SUBE*1.1:1));
  if(z.dataset.s!==s)z.dataset.s=s;const tx=(q,v)=>{const e=z.querySelector(q);if(e&&e.textContent!==v)e.textContent=v};tx('.njv',T);tx('.njs',S);const r=z.querySelector('.nja');if(r){r.style.transform=`scale(${k.toFixed(3)})`;const c=y&&PIEL[y[1]]?'#'+PIEL[y[1]].toString(16).padStart(6,'0'):'';if(r.dataset.c!==c){r.dataset.c=c;r.style.backgroundColor=c}}
  const n=N.nota(o,o.map((_,i)=>J.q[i]||0),J.g),c=N.racha(o,J.q,o.length);tx('.njk',n.p+' puntos'+(c>=3?' · ×'+c:''))}
 function corre(){cancelAnimationFrame(cuM);const f=()=>{if(!Compas.mio(ID)||env||!$('njz'))return;if(yo()&&!yo().ok)tic();cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 const tocando=()=>!Meneo.puede()||Meneo.falla();
 function movil(p){
  if(env||p.ok){const v=env?env.v:null,n=v?N.nota(E.d.o,v.q,v.g).p:0;return[espera(v?n+' puntos':'¡Hecho!','A ver los demás.'+(pend?'</p><p class="yendo">Enviando…':''),7),'njZ'+!!pend+E.k]}
  Meneo.solo();memoria();
  if(!Meneo.va()&&!tocando())return[`<div class="pdc1"><h2>Coge la espada</h2><p>Al ninja se juega moviendo el móvil. Agárralo fuerte, como una espada.</p><button class="btn big red" data-m="meneosi">Activar el movimiento</button></div>`,'njA'+E.k];
  setTimeout(corre,0);const T=!Meneo.va();
  return[`<div class="njz ${T?'toca':''}" id="njz" data-s=""><i class="nja"></i><b class="njv"></b><small class="njs"></small><b class="njt" id="njt" role="status"></b><span class="njk"></span></div><p class="note njq">${T?'Desliza el dedo de lado o de arriba abajo para cortar.':'Mira la tele. Da el tajo cuando la fruta esté arriba.'}</p>`,'njJ'+E.k+Meneo.n()]}
 /* sin sensores: deslizar el dedo es el tajo */
 let de0=null;document.addEventListener('pointerdown',e=>{const z=e.target.closest&&e.target.closest('#njz.toca');if(!z||e.button>0)return;e.preventDefault();de0={x:e.clientX,y:e.clientY,id:e.pointerId,t:0};try{z.setPointerCapture(e.pointerId)}catch(x){}});
 document.addEventListener('pointermove',e=>{const q=de0;if(!q||q.id!==e.pointerId)return;const dx=e.clientX-q.x,dy=e.clientY-q.y,ts=e.timeStamp||performance.now();if(Math.hypot(dx,dy)<40||ts-q.t<U.GOLPE)return;Object.assign(q,{x:e.clientX,y:e.clientY,t:ts});if(!jugando())return;memoria();SON.zas();hecho(N.tajo(yoN.J,E.d.o,Compas.movil()-(performance.now()-ts),9999,Math.abs(dx)>Math.abs(dy)?'h':'v'))});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(de0&&de0.id===e.pointerId)de0=null}));
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#njz'))e.preventDefault()});
 const pie=()=>{const x=(E.d.res||{})[(yo()||{}).id];return!x?'':`<p>${E.uno?'Hicisteis':'Hiciste'} ${x.p} puntos${x.c>=3?', con '+x.c+' frutas seguidas':''}.</p>`};

 addEventListener('DOMContentLoaded',()=>Meneo.apunta(ID,{t:['Agárralo fuerte, como una espada','Da un tajo corto cuando la fruta esté arriba del todo. Si lleva raya, de lado o de arriba abajo, como diga. No cortes la bota ni el cactus.','Da un tajo de lado y otro de arriba abajo'],siempre:1,b:['Tu móvil es la espada','Coger la espada'],gesto,sigue,prueba}));
 const PASOS=['Saltan frutas delante de cada uno, las mismas para todos. El móvil es la espada: agarradlo fuerte y dad un tajo corto cuando la fruta esté arriba del todo.','Si la fruta lleva raya, cortad en esa dirección: de lado o de arriba abajo. La bota y el cactus, ni tocarlos: quitan 3.','Hay ráfagas, frutas dobles y, al final, una sandía gigante: ¡dadle todos sin parar!'];
 JUEGOS.push({id:ID,min:2,seg:32,mas:4,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'rapido',que:'Cortar fruta en el aire con el móvil como espada',tono:['rapido','mueve'],name:'El ninja de la fruta',wl:['El ninja','de la fruta'],color:'#c8281c',
  pasos:[...PASOS,'Más turrones cuantos más puntos. Cinco seguidas sin fallar dan puntos extra.'],eqp:[...PASOS,'Cobra el equipo con más puntos: 5 turrones.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.ninja=()=>dibu('<circle cx="86" cy="118" r="52" fill="#2f8a3e" stroke-width="7"/><path d="M40 104q46 22 92 0" stroke="#1f5a2a" stroke-width="6"/><path d="M128 40 64 160" stroke="#fffaf0" stroke-width="16"/><path d="M128 40 64 160" stroke-width="5"/><path d="M150 30l-22 10 6 6Z" fill="#e6eef2" stroke-width="5"/><path d="M144 26l-40 74" stroke="#e6eef2" stroke-width="12"/><path d="M104 100l-12 22" stroke="#c8281c" stroke-width="12"/><circle cx="150" cy="150" r="9" fill="#e0402f"/><circle cx="168" cy="132" r="6" fill="#e0402f"/>');
 const J={directo:1,va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,yoN};Fiesta.reg(ID,J);return J
})();
