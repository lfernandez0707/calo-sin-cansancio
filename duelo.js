/* ================= EL DUELO: duelo del Oeste a mediodía; gana quien antes levanta el móvil hacia la tele =================
   DueloMotor son las cuentas, sin pantalla (pruebas/duelo.cjs). Duelo es el juego: va en directo (Fiesta.reg con directo:1) y usa Compas (quieto.js).
   La tele reparte el guion (G.d.du: cuatro duelos con sus amagos) y cada móvil mide sus disparos con su propio reloj, desde que él da la señal: la red no cuenta.
   Cada resultado viaja en {t:'fie', r: la lista entera hasta ahora} para que la tele lo enseñe; al acabar, el móvil manda la lista por el camino de siempre. */
const DueloMotor=(()=>{
 /* ---- UMBRALES, para ajustarlos con el móvil en la mano. Nadie lo ha probado aún con un giroscopio de verdad ----
    up1 es el seno de la inclinación del borde de arriba del móvil (el cañón): -1 apunta al suelo, 0 a la tele.
    FUNDA: por debajo, está en la cartuchera (unos 35° desde el suelo). ARMA: ms seguidos así para estar listo, que un vaivén no cuente.
    FUERA: por encima, desenfundado (unos 65° desde el suelo). Entre los dos no cambia nada: el brazo colgando puede balancearse.
    PRONTO: menos de esto tras la señal es haberse adelantado. LENTO: luego ya no cuenta. GIRO: grados de rumbo para izquierda o derecha, leídos RUMBO ms tras el cruce */
 const U={FUNDA:-.82,ARMA:250,FUERA:-.42,PRONTO:110,LENTO:1600,GIRO:22,RUMBO:220};
 /* ---- tiempos del guion, en ms ---- */
 const INTRO=2600,ENF=2000,RES=3600,AMA={gallo:800,puerta:560,casi:900,sheriff:1600,campana:620},SUELTOS=['gallo','puerta','casi'];
 const FALLOS=['p','gallo','puerta','casi','sheriff','campana','l','n'];/* p: antes de hora; el amago con que picó; l: hacia el otro lado; n: sin disparar */
 const GR=Math.PI/180;
 /* cuatro duelos: uno de siempre, dos con sorpresa y el final, que vale doble. La de izquierda o derecha nunca va primera: hace falta un disparo recto antes */
 function guion(ronda,R=Math.random){
  const par=[['sheriff','campanas'],['lado','sheriff'],['campanas','lado']][((ronda||1)-1)%3].sort(()=>R()-.5),V=['ya',...par,'final'],du=[];let t=INTRO;
  V.forEach(v=>{const t0=t,q=t0+ENF,a=[];let u=q+600+R()*600,era='';
   const am=k=>{a.push([Math.round(u),k,Math.round(u+AMA[k])]);u+=AMA[k]+500+R()*800;era=k},suelto=()=>{const l=SUELTOS.filter(k=>k!==era);am(l[Math.floor(R()*l.length)])};
   if(v==='ya'&&R()<.7)suelto();if(v==='lado'&&R()<.5)suelto();if(v==='sheriff'){if(R()<.5)suelto();am('sheriff')}if(v==='campanas'){am('campana');am('campana')}if(v==='final'){suelto();suelto();if(R()<.6)am('casi')}
   const s=Math.round(u+(v==='campanas'?100:200+R()*(v==='final'?1800:1100))),fin=s+RES+(v==='final'?600:0);
   du.push({v,t0,q,s,a,x:v==='final'?2:1,fin,...(v==='lado'?{l:R()<.5?0:1}:{})});t=fin});
  return{du,dura:t+1800}}
 /* qué toca en el momento t: {i, f: intro|enfunda|quieto|ya|res|fin, a: el amago que se ve, d: el duelo} */
 function ve(du,t){if(t<INTRO)return{i:-1,f:'intro',a:''};const i=du.findIndex(d=>t<d.fin);if(i<0)return{i:du.length,f:'fin',a:''};const d=du[i];
  const f=t<d.q?'enfunda':t<d.s?'quieto':t<d.s+U.LENTO?'ya':'res';return{i,f,a:f==='quieto'?(d.a.find(x=>t>=x[0]&&t<x[2])||[0,''])[1]:'',d}}
 /* la cartuchera, medida a medida: devuelve {arma:t} al quedar listo y {sale:t} al desenfundar, con la hora del cruce entre dos medidas */
 const funda=()=>({arm:0,de:-1,u:null,t:0});
 function paso(s,t,u){let ev='';if(u<U.FUNDA){if(s.de<0)s.de=t;if(!s.arm&&t-s.de>=U.ARMA){s.arm=1;ev={arma:t}}}else s.de=-1;
  if(s.arm&&u>U.FUERA){const k=s.u===null||u===s.u?1:(U.FUERA-s.u)/(u-s.u);ev={sale:s.t+(t-s.t)*Math.max(0,Math.min(1,k))};s.arm=0;s.de=-1}s.u=u;s.t=t;return ev}
 /* un disparo: tr, la hora de la ronda en el cruce; ms, desde la señal en este móvil (null si aún no ha salido); ok, si apuntó al lado bueno */
 const juzga=(d,tr,ms,ok=true)=>tr<d.q?null:tr<d.s?{f:(d.a.find(x=>tr>=x[0]&&tr<x[2])||[0,'p'])[1]}:ms===null||ms>U.LENTO?null:ms<U.PRONTO?{f:'p'}:ok?{ms:Math.round(ms)}:{f:'l'};
 /* el rumbo del borde de arriba, de deviceorientation; y si el giro desde los disparos rectos va hacia el lado pedido (0 izquierda, 1 derecha). Sin datos, vale */
 const rumbo=(al,be)=>al===null||al===undefined?null:Math.cos(be*GR)<0?al+180:al,dif=(x,y)=>((x-y)%360+540)%360-180;
 const lado=(l,ref,h)=>{if(ref===null||ref===undefined||h===null||h===undefined)return true;const g=dif(h,ref);return l===0?g>U.GIRO:g<-U.GIRO};
 const limpia=r=>r&&Number.isFinite(r.ms)&&r.ms>=0&&r.ms<=U.LENTO?{ms:Math.round(r.ms)}:r&&FALLOS.includes(r.f)?{f:r.f}:null;
 /* puntos: en cada duelo, uno por rival más lento o que no ha disparado bien; el final, doble. g: duelos ganados; m: el mejor tiempo */
 function puntos(du,res){const ids=Object.keys(res),x={},g={},m={};ids.forEach(i=>{x[i]=0;g[i]=0});
  du.forEach((d,k)=>{const v=ids.filter(i=>res[i][k]&&res[i][k].ms!==undefined).sort((a,b)=>res[a][k].ms-res[b][k].ms);
   v.forEach((i,j)=>{const ms=res[i][k].ms;x[i]+=ids.filter(o=>o!==i&&!(res[o][k]&&res[o][k].ms<=ms)).length*d.x;if(!j||res[v[0]][k].ms===ms)g[i]++;if(m[i]===undefined||ms<m[i])m[i]=ms})});
  return{x,g,m}}
 /* el orden de un duelo: los buenos por tiempo, y detrás los demás */
 const orden=(k,res)=>Object.keys(res).sort((a,b)=>{const p=res[a][k],q=res[b][k],x=p&&p.ms!==undefined?p.ms:1e5,y=q&&q.ms!==undefined?q.ms:1e5;return x-y});
 return{U,INTRO,ENF,RES,AMA,FALLOS,guion,ve,funda,paso,juzga,rumbo,dif,lado,limpia,puntos,orden}})();
if(typeof module!=='undefined')module.exports=DueloMotor;

const Duelo=typeof document==='undefined'?null:(()=>{
 const D=DueloMotor,U=D.U,ID='duelo',es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es();
 const marca=ms=>(ms/1000).toFixed(2).replace('.',',')+' s',que=r=>!r?'·':r.ms!==undefined?marca(r.ms):r.f==='l'?'Al otro lado':r.f==='n'?'Sin disparar':'¡Mojado!';
 const VAR={ya:'Al sonar la campana, ¡desenfundad!',sheriff:'Si sale el sheriff, ¡ni os mováis!',campanas:'Desenfundad a la tercera campanada',lado:'Apuntad hacia donde salga el bandido',final:'Vale doble. ¡Al sonar la campana!'};
 const CORTO={ya:'Al sonar la campana',sheriff:'Si sale el sheriff, quieto',campanas:'A la tercera campanada',lado:'Apunta adonde salga el bandido',final:'Duelo final: vale doble'};
 const AMT={gallo:'¡Kikirikí!',puerta:'¡Pum! Un portazo',casi:'¡Ya… casi!',sheriff:'¡El sheriff! Quietos',campana:'¡Dong!'};
 const PICO={gallo:'Era el gallo',puerta:'Era un portazo',casi:'Era «ya… casi»',sheriff:'Era el sheriff',campana:'Era otra campanada'};
 const dong=(d,t)=>d.a.filter(x=>x[1]==='campana'&&x[0]<=t).length;
 /* sonidos: los mismos en la tele y en el móvil, para que el oído no distinga un amago de la señal hasta oírlo */
 const SON={gallo:()=>{tone(640,.12,'sawtooth',.1);tone(860,.16,'sawtooth',.1,.12);tone(1050,.4,'sawtooth',.09,.3);tone(760,.3,'sawtooth',.07,.68)},puerta:()=>{hit(0,.8,.22,160);hit(.16,.45,.14,240)},
  casi:()=>{tone(523,.14,'square',.1);tone(392,.3,'square',.09,.13)},sheriff:()=>{tone(1568,.22,'sine',.14);tone(1175,.4,'sine',.14,.26)},campana:()=>{tone(659,1.3,'sine',.24);tone(1318,.8,'triangle',.07)},
  ya:()=>{tone(880,1.5,'sine',.3);tone(1760,.9,'triangle',.12);hit(0,.6,.1,2600)},viento:()=>hit(0,.09,2.8,360),chorro:()=>{hit(0,.28,.2,3400);hit(.08,.18,.25,2200)},moja:()=>{hit(0,.55,.6,800);tone(330,.35,'sine',.1)},
  arma:()=>hit(0,.35,.05,1500),pum:()=>{hit(0,.6,.08,1800);tone(988,.12,'triangle',.14)},gana:()=>{[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.14,i*.09));tone(1047,.6,'triangle',.16,.27)}};

 /* ================= TELE ================= */
 function plantea(){const g=D.guion(G.ronda);return{q:'Desenfunda al oír la campana',...g}}
 const recibe=(p,v)=>v&&Array.isArray(v.r)&&v.r.length===G.d.du.length?{r:v.r.map(x=>D.limpia(x)||{f:'n'})}:null;
 /* vivo: lo que van contando los móviles; llega: cuándo se vio cada disparo, para moverlo en la tele */
 let vk='',vivo={},llega={};const mira=()=>{if(vk!==G.k){vk=G.k;vivo={};llega={}}};
 function oye(m){
  if(!va()||m.k!==G.k||!G.j[m.id]||!Array.isArray(m.r)||m.r.length!==G.d.du.length)return;mira();const a=vivo[m.id]||[],b=m.r.map(D.limpia);
  b.forEach((r,k)=>{if(!r&&a[k])b[k]=a[k];if(r&&!a[k]){llega[m.id+'/'+k]=performance.now();if(r.ms!==undefined)SON.chorro();else if(r.f!=='n'&&r.f!=='l')SON.moja()}});vivo[m.id]=b}
 const jug=()=>Fiesta.quienes().filter(i=>G.fase!=='reveal'||(G.d.res||{})[i]||!G.d.res);
 const resDe=()=>{const r={};jug().forEach(i=>{const x=G.fase==='reveal'&&G.d.res&&G.d.res[i]?G.d.res[i].r:vivo[i]||[];r[i]=G.d.du.map((_,k)=>x[k]||null)});return r};
 /* sale entero de lo recibido: cerrar dos veces da lo mismo. A quien se le apagó el móvil le vale lo que se le vio */
 function cierra(ids){
  mira();const d=G.d,R=G.resp,l=[...new Set([...ids,...Object.keys(vivo)])].filter(i=>G.j[i]),res=Object.fromEntries(l.map(i=>[i,R[i]?R[i].r:d.du.map((_,k)=>(vivo[i]||[])[k]||{f:'n'})])),P=D.puntos(d.du,res);
  d.res=Object.fromEntries(l.map(i=>[i,{r:res[i],g:P.g[i],m:P.m[i]===undefined?null:P.m[i]}]));const fi=d.du.length-1,o=D.orden(fi,res).filter(i=>res[i][fi].ms!==undefined),gf=o.length?o[0]:'';
  const top=l.slice().sort((a,b)=>P.x[b]-P.x[a]||(P.m[a]??1e5)-(P.m[b]??1e5))[0];d.sol=!top||!P.x[top]&&P.m[top]===undefined?'¡Todos mojados!':G.j[top].n+(P.g[top]?', '+P.g[top]+(P.g[top]>1?' duelos ganados':' duelo ganado'):'');
  Fiesta.reparte(d,P.x,gf?{[gf]:[1,'Ganó el duelo final']}:{})}

 /* ---- el escenario ---- */
 const X=(j,n)=>{const sp=n<=5?2.5:n<=8?1.85:Math.max(.95,13/n);return(j-(n-1)/2)*sp},Z=x=>x*x*.04,KM=n=>n<=5?1.3:n<=8?1:Math.max(.55,1-(n-8)*.07);
 function monta(l){
  const n=l.length,A=Fiesta.escena({cielo:0xf4d9a2,suelo:0xc0925a,cerca:30,lejos:92,luz:Math.max(12,n*1.4),ang:38}),{e,T}=A,C=Cosas3D,d=C.G3();
  A.llano(220,220,0xd8ab6e,0,0,-30,'revoco',.25);A.llano(10,90,0xe8c48e,0,.012,-30,'revoco',.35);
  /* la calle: fachadas de madera con su porche y su letrero; al fondo, la iglesia y las mesetas */
  const MAD=[0x9a6a3e,0xb5824f,0x7d5a3c,0xc49a6a,0x8a4f32],LET=[0xc8281c,0x1f6f78,0xe08a1e,0x2f8a3e,0x7a3b6b];
  const fachada=(x,z,s,k)=>{const g=C.G3(),w=3.7,h=2.7+(k%3)*.55,c=MAD[k%5];C.pz(g,C.tx('tabla',C.caja(w,h,3)),c,0,h/2,0,.04);C.pz(g,C.tx('tabla',C.caja(w,1,.16)),c,0,h+.45,1.45,.03);C.pz(g,C.tx('tabla',C.caja(w+.2,.1,1.5)),0x6b4a2e,0,2.15,2.2,.03);
   [-1,1].forEach(q=>C.pz(g,C.cil(.07,.07,2.15,8),0x5a3d26,q*(w/2-.1),1.07,2.85,.02));C.pz(g,C.tx('tabla',C.caja(w+.2,.14,1.7)),0x7d5a3c,0,.07,2.2,.02);C.pz(g,C.caja(.8,1.55,.06),0x3a2618,k%2?-.95:.1,.85,1.53,.02);
   (k%2?[.75,1.45]:[-1.15,1.15]).forEach(q=>C.pz(g,C.caja(.65,.6,.06),0x2b3a4a,q,1.5,1.53,.02));C.pz(g,C.caja(w*.72,.5,.06),LET[k%5],0,h+.5,1.56,.02);C.pz(g,C.caja(w*.6,.12,.07),0xfff6dc,0,h+.5,1.6,0);g.position.set(x,0,z);g.rotation.y=s<0?Math.PI/2:-Math.PI/2;d.add(g)};
  for(let i=0;i<8;i++){fachada(-8.6,-4-i*4.2,-1,i);fachada(8.6,-4-i*4.2,1,i+2)}
  const ig=C.iglesia(false);ig.scale.setScalar(1.9);ig.position.set(0,0,-42);d.add(ig);
  for(let i=0;i<9;i++){const h=5+(i*37%6),m=C.pz(d,C.caja(9+(i%3)*4,h,7),[0xc0703a,0xb5603a,0xcf8a52][i%3],-48+i*12,h/2-.2,-70-(i%3)*6,.06);m.rotation.y=(i%2-.5)*.3;C.pz(d,C.caja(10+(i%3)*4,.4,8),0xa85a32,-48+i*12,h,-70-(i%3)*6,.04).rotation.y=(i%2-.5)*.3}
  const cactus=(x,z,k)=>{const g=C.G3(),v=0x4f8a3a;C.pz(g,C.cil(.22,.26,2.2*k,10),v,0,1.1*k,0,.03);C.pz(g,C.bola(.22,10),v,0,2.2*k,0,.02);[-1,1].forEach(s=>{C.deLado(C.pz(g,C.cil(.12,.12,.5,8),v,s*.4,1*k+s*.15,0,.02),'z');C.pz(g,C.cil(.12,.12,.7,8),v,s*.62,1.35*k+s*.15,0,.02);C.pz(g,C.bola(.12,8),v,s*.62,1.7*k+s*.15,0,.01)});g.position.set(x,0,z);g.rotation.y=x;d.add(g)};
  [[-9.5,3.5,1],[9.6,5,1.2],[-11,-1,1.3],[12,1,1],[-14,6,1.1],[15,7,1.3]].forEach(([x,z,k])=>cactus(x,z,k));
  const barril=(x,z)=>{C.pz(d,C.tx('tabla',C.cil(.42,.42,1,14)),0x8a5a2b,x,.5,z,.03);[.2,.8].forEach(y=>C.pz(d,C.cil(.44,.44,.07,14),0x3a3440,x,y,z,0))};barril(-7.6,1.6);barril(-8.4,.7);barril(7.9,1.1);
  C.pz(d,C.tx('tabla',C.caja(2.2,.6,.7)),0x7d5a3c,6.9,.3,-1.4,.03);C.pz(d,C.caja(2,.05,.5),0x4aa6c8,6.9,.58,-1.4,0);
  e.add(Escena3D.funde(d));
  /* lo que se mueve: el gallo, las puertas del saloon, la campana, la planta rodadora, el sheriff y el bandido */
  const ga=new T.Group();[[0,.35,0,.3,0x8a3a1c],[.22,.62,0,.16,0xc8281c]].forEach(([x,y,z,r,c])=>C.pz(ga,C.bola(r,12),c,x,y,z,.02));C.pz(ga,C.cono(.06,.16,6),0xf0b428,.36,.62,0,.01).rotation.z=-Math.PI/2;
  const cr=C.pz(ga,C.caja(.04,.14,.16),0xe0402f,.22,.8,0,.01),cola=C.pz(ga,C.cono(.2,.45,6),0x2f3a2a,-.32,.5,0,.02);cola.rotation.z=.9;ga.position.set(-7.6,1,1.6);ga.rotation.y=-.6;e.add(ga);
  const sal=new T.Group(),pu=[-1,1].map(s=>{const h=new T.Group();C.pz(h,C.tx('tabla',C.caja(.5,.8,.06)),0xc49a6a,-s*.25,0,0,.02);h.position.set(s*.52,1.15,0);sal.add(h);return h});C.pz(sal,C.caja(1.3,.12,.1),0x5a3d26,0,2,0,.02);C.pz(sal,C.caja(1.6,.5,.06),0xc8281c,0,2.5,0,.02);C.pz(sal,C.caja(1.3,.13,.07),0xfff6dc,0,2.5,.03,0);sal.position.set(-7.05,0,-4.3);sal.rotation.y=Math.PI/2;e.add(sal);
  const cpa=new T.Group(),cmp=new T.Group(),tq=C.G3();[-1,1].forEach(s=>C.pz(tq,C.tx('tabla',C.caja(.2,3.6,.2)),0x6b4a2e,s*.75,1.8,0,.03));C.pz(tq,C.tx('tabla',C.caja(1.8,.22,.26)),0x6b4a2e,0,3.62,0,.03);cpa.add(Escena3D.funde(tq));
  C.pz(cmp,C.lat([[0,0],[.42,0],[.36,.12],[.26,.5],[.22,.62],[0,.66]],18),0xf0b428,0,-.66,0,.025);C.pz(cmp,C.bola(.08,8),0x3a3440,0,-.7,0,.01);cmp.position.y=3.5;cpa.add(cmp);cpa.position.set(5.3,0,-2.4);cpa.rotation.y=-.35;e.add(cpa);
  const ro=new T.Group();for(let i=0;i<5;i++){const t=C.pz(ro,C.toro(.36-i*.03,.025,Math.PI*2,14),0x9a7a4a,0,0,0,.008);t.rotation.set(i*.9,i*1.7,i*.4)}ro.position.set(-14,.38,1);e.add(ro);
  const sh=Cosas3D.persona('@4',0xf0b428,''),shg=new T.Group();shg.add(sh.g);C.pz(shg,C.cil(.17,.17,.04,5),0xffd94a,.12,1.42,.36,.012).rotation.x=Math.PI/2;C.pz(shg,C.cil(.75,.75,.05,20),0x5a3d26,0,sh.alto+.02,0,.02);C.pz(shg,C.cil(.38,.45,.42,16),0x5a3d26,0,sh.alto+.24,0,.02);shg.position.set(0,-3,2.6);e.add(shg);
  const ba=Cosas3D.persona('@15',0x2b2a35,''),bag=new T.Group();bag.add(ba.g);C.pz(bag,C.cil(.75,.75,.05,20),0x1b120c,0,ba.alto+.02,0,.02);C.pz(bag,C.cil(.38,.45,.42,16),0x1b120c,0,ba.alto+.24,0,.02);C.pz(bag,C.caja(.7,.22,.1),0xc8281c,0,1.95,.42,.01);bag.position.set(-7,-3,-1);e.add(bag);
  /* el polvo que trae el viento */
  const polvo=Array.from({length:36},(_,i)=>{const m=new T.Mesh(C.bola(.05,5),new T.MeshBasicMaterial({color:0xf3dcb0,transparent:true,opacity:.55,depthWrite:false}));m.position.set(-12+Math.random()*24,.2+Math.random()*2.5,-6+Math.random()*12);e.add(m);return m});
  /* la gente, en un arco mirando a la cámara, cada uno con su pistola de agua */
  const k=KM(n),gen=l.map((id,j)=>{const q=Fiesta.gente(id,k),c=Fiesta.color(G.j[id].c),pi=new T.Group(),p=C.G3();C.pz(p,C.caja(.13,.3,.16),0x2b2a35,0,-.12,0,.02);C.pz(p,C.caja(.19,.19,.5),c,0,.05,.12,.025);C.pz(p,C.bola(.13,10),0x6ec6ff,0,.21,-.02,.02);C.deLado(C.pz(p,C.cil(.045,.05,.24,8),0xffd94a,0,.05,.46,.015),'x');pi.add(p);pi.scale.setScalar(k*1.25);
   const x=X(j,n),z=Z(x);q.g.add(pi);q.g.position.set(x,0,z);e.add(q.g);
   const go=Array.from({length:10},()=>{const m=new T.Mesh(C.bola(.045,6),new T.MeshBasicMaterial({color:0x7fd4ff}));m.visible=false;m.v=[0,0,0];e.add(m);return m});
   return{id,q:q.q,g:q.g,pi,x,z,j,u:0,go,ng:0,ult:-9,moja:-9,alto:q.q.alto*k,rumbo:0}});
  return{...A,gen,ga,cr,cola,pu,cmp,ro,sh,shg,ba,bag,polvo,k,n,tiro:{},plano:'',vis:0}}
 /* las cámaras: el plano general según cuántos sois, y los de cine */
 /* ex: sitio de más a los lados, en tamaños de persona, para que el bandido quepa al lado de la fila y no encima de nadie */
 const BAN=1.7,ancho=(m,ex=0)=>{const x0=Math.abs(X(0,m.n))+ex*m.k,w=x0+1.15*m.k,a=Math.max(1.1,m.cam.aspect),dist=Math.max(5.5*m.k,w/(Math.tan(19*Math.PI/180)*a)+Z(x0));return[0,1.35*m.k,dist,0,1.2*m.k,-.5]};
 function encuadre(m,t,w,ahora){
  const d=w.d,g=m.gen,cara=j=>{const p=g[((j%g.length)+g.length)%g.length];if(!p)return ancho(m);const y=p.alto*.8;return[p.x,y,p.z+1.2*m.k+.15,p.x,y,p.z]};
  if(w.f==='intro'){const u=Math.min(1,t/D.INTRO),a=ancho(m);return['in',[0,3.4-u*(3.4-a[1]),-26+u*(26+a[2]),0,1.3,-40+u*39]]}
  if(w.f==='quieto'&&w.a){const o={gallo:[-5.4,1.7,4.6,-7.6,1.5,1.6],puerta:[-2.6,1.5,-3.2,-7,1.3,-4.3],sheriff:[0,2.6,9.6,0,2.7,2.6],campana:[3.2,2.6,.4,5.3,3,-2.4],casi:null}[w.a];if(o)return['a'+w.a+t0Am(d,t),o]}
  if(w.f==='quieto'){const c=Math.floor((t-d.q)/1150),s=(w.i*3+c)%5,j=w.i*2+c;return['q'+w.i+'-'+c,s===3?[3.4,2.2,1,5.3,3.1,-2.4]:s===4?(()=>{const a=ancho(m);return[a[2]*.22,.75*m.k,a[2]*.8,0,1.55*m.k,-1]})():cara(j)]}
  if(w.f==='res'&&m.gana){const p=g.find(x=>x.id===m.gana);if(p){const y=p.alto*.55;return['r'+w.i,[p.x+(p.x>0?-.9:.9)*m.k,y+.35*m.k,p.z+3.3*m.k,p.x,y,p.z]]}}
  const lado=!!d&&d.v==='lado'&&(w.f==='ya'||w.f==='res');return['w'+lado,ancho(m,lado?BAN:0)]}
 const t0Am=(d,t)=>(d.a.find(x=>t>=x[0]&&t<x[2])||[0])[0];
 /* lo que se oye y lo que se ve encima de la escena: la cuenta, «¡YA!», los amagos y quién gana */
 let son='',tk='';
 function late(m){
  if(!es()||!G.d.du)return;mira();const t=G.fase==='jugar'?Compas.tele():1e9,w=D.ve(G.d.du,t),d=w.d,k=G.k+w.i+w.f+w.a+(w.f==='quieto'&&d.v==='campanas'?dong(d,t):'');
  const r=resDe(),gana=w.d&&w.f==='res'?D.orden(w.i,r).find(i=>r[i][w.i]&&r[i][w.i].ms!==undefined):'';if(m)m.gana=gana;
  if(k!==son&&G.fase==='jugar'&&!G.pausa){const an=son;son=k;if(an.startsWith(G.k)){if(w.a)SON[w.a]();else if(w.f==='ya'){SON.ya();if(!quieto())sacude=performance.now()}else if(w.f==='quieto')SON.viento();else if(w.f==='enfunda'){SON.arma();music(null)}else if(w.f==='res'&&gana)SON.gana()}if(w.f==='res')music('tension')}
  const p=(id,h)=>{const e=$(id);if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.hidden=!h}};
  const cu=w.f==='intro'?String(Math.min(3,Math.ceil((D.INTRO-t)/870))):'';
  p('dln',G.fase!=='jugar'?'':cu&&cu>0?cu:w.f==='ya'&&t<d.s+900?(d.v==='campanas'?'¡Dong! ¡YA!':'¡YA!'):'');{const f=$('fim');if(f)f.classList.toggle('dlcine',G.fase==='jugar'&&w.f==='quieto'&&!quieto())}
  p('dlv',G.fase!=='jugar'||w.f==='intro'||w.a||w.f==='ya'&&t<d.s+900||!d?'':esc(CORTO[d.v]));p('dla',G.fase!=='jugar'||!w.a?'':`<b>${AMT[w.a]}${w.a==='campana'?' '+dong(d,t):''}</b>`);
  const lado=d&&d.v==='lado'&&(w.f==='ya'||w.f==='res'&&t<d.s+U.LENTO+400)?`<b class="dll l${d.l}">${d.l?'¡A la derecha!':'¡A la izquierda!'}</b>`:'';
  const moj=d&&w.f!=='enfunda'?Object.keys(r).filter(i=>{const x=r[i][w.i];return x&&x.f&&!['n','l'].includes(x.f)&&performance.now()-(llega[i+'/'+w.i]||0)<1800}):[];
  p('dlb',G.fase!=='jugar'?'':gana?`<b style="--c:${G.j[gana].c}">¡${esc(G.j[gana].n)}! ${marca(r[gana][w.i].ms)}</b>`:w.f==='res'?'<b>Nadie ha disparado bien</b>':lado&&w.f==='ya'?lado:moj.length?`<b class="moj">¡${esc(moj.map(i=>G.j[i].n).join(' y '))} ${moj.length>1?'se mojan':'se moja'}!</b>`:lado);
  const mo=$('dlm');if(mo){const q=gana?G.k+w.i:'';if(mo.dataset.q!==q){mo.dataset.q=q;mo.classList.remove('va');if(q&&!quieto()){void mo.offsetWidth;mo.classList.add('va')}}}
  panel(w,r,t)}
 /* el lado: cómo va cada uno. Solo se rehace si ha cambiado algo */
 function panel(w,r,t){
  const e=$('dlp');if(!e)return;const du=G.d.du,i=Math.min(du.length-1,Math.max(0,w.i)),P=D.puntos(du.slice(0,w.f==='fin'||w.f==='res'?i+1:i),r),ord=w.f==='res'||w.f==='ya'?D.orden(i,r):Object.keys(r).sort((a,b)=>P.x[b]-P.x[a]),
   h=`<h2>${w.f==='intro'?'¡Duelo al sol!':du[i].v==='final'?'¡Duelo final!':`Duelo ${i+1} de ${du.length}`}</h2>${ord.length>8?'':`<p class="gfg dlg">${w.f==='intro'?'Apuntad al suelo, como en la cartuchera':VAR[du[i].v]}</p>`}${Fiesta.lista1(ord,x=>{const q=r[x][i],mal=q&&q.f&&q.f!=='n';return`<div class="${mal?'agua':''} ${q&&q.ms!==undefined&&w.f!=='quieto'&&w.f!=='enfunda'?'ya':''}" style="--c:${G.j[x].c}"><b>${esc(G.j[x].n)}</b><i class="gfo" title="Puntos">${P.x[x]||''}</i><span>${w.f==='quieto'||w.f==='enfunda'||w.f==='intro'?'':que(q)}</span></div>`})}`;
  if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
 let sacude=0;
 function tres(dv){
  const l=jug(),m=Fiesta.levanta('duelo'+Fiesta.firma(l),()=>monta(l));
  Fiesta.pon(dv,ID,m,(t0,dt)=>{
   late(m);const t=G.fase==='jugar'?Compas.tele():1e9,w=D.ve(G.d.du,t),d=w.d,r=resDe(),ahora=performance.now(),fin=G.fase==='reveal',q=quieto();
   /* la planta rodadora cruza mientras hay silencio; el polvo, siempre */
   const ro=m.ro;if(w.f==='quieto'||w.f==='enfunda'){ro.position.x+=dt*2.6;if(ro.position.x>14)ro.position.set(-14,.38,-1+Math.random()*3)}ro.rotation.z-=dt*2.6/.38;ro.position.y=.38+Math.abs(Math.sin(t0*3.1))*.25;
   m.polvo.forEach((o,i)=>{o.position.x+=dt*(1.2+i%3*.4);o.position.y+=Math.sin(t0*2+i)*dt*.2;if(o.position.x>13)o.position.x=-13});
   const am=w.a;m.ga.scale.y+=((am==='gallo'?1.35:1)-m.ga.scale.y)*Math.min(1,dt*14);m.cola.rotation.z=.9+(am==='gallo'?Math.sin(t0*30)*.3:0);
   const pp=am==='puerta'?Math.sin((t-t0Am(d,t))/90)*Math.exp(-(t-t0Am(d,t))/300)*1.3:0;m.pu.forEach((h,s)=>{h.rotation.y+=((s?-1:1)*pp-h.rotation.y)*Math.min(1,dt*20)});
   const tc=w.f==='ya'?(t-d.s)/1000:am==='campana'?(t-t0Am(d,t))/1000:9;m.cmp.rotation.z=tc<3?Math.sin(tc*9)*.6*Math.exp(-tc*1.2):m.cmp.rotation.z*.9;
   m.shg.position.y+=((am==='sheriff'?0:-7)-m.shg.position.y)*Math.min(1,dt*10);m.shg.visible=m.shg.position.y>-6;m.sh.vive(t0,am==='sheriff'?'salta':'quieto',0);
   const vb=d&&d.v==='lado'&&(w.f==='ya'||w.f==='res');{const bx=Math.abs(X(0,m.n))+BAN*m.k;m.bag.position.set((d&&d.l?1:-1)*bx,m.bag.position.y,Z(bx))}m.bag.scale.setScalar(m.k);m.shg.scale.setScalar(m.k);m.bag.position.y+=((vb?0:-7)-m.bag.position.y)*Math.min(1,dt*12);m.bag.visible=m.bag.position.y>-6;m.ba.vive(t0,'quieto',d&&d.l?-.6:.6);
   m.gen.forEach(p=>{const x=r[p.id]?r[p.id][w.i]:null,vis=llega[p.id+'/'+w.i]||0,dis=x&&x.ms!==undefined&&(w.f==='ya'||w.f==='res'),mo=x&&x.f&&!['n','l'].includes(x.f);
    /* la pistola sube cuando su móvil dice que ha disparado; vuelve a la funda en cada duelo */
    p.u+=((dis||fin&&p.id===m.gana?1:0)-p.u)*Math.min(1,dt*16);const u=p.u,e=u*u*(3-2*u),K=m.k;p.pi.position.set(K*(.42-.1*e),K*(.74+.56*e),K*(.12+.4*e));p.pi.rotation.set(Math.PI/2*(1-e)-.08*e,0,0);
    const rb=vb&&dis?(d.l?.5:-.5):0;p.rumbo+=(rb-p.rumbo)*Math.min(1,dt*10);p.g.rotation.y=p.rumbo;
    if(dis&&ahora-vis<1300&&ahora-p.ult>55&&!q){p.ult=ahora;const o=p.go[p.ng++%p.go.length],s=Math.sin(p.rumbo),c=Math.cos(p.rumbo);o.visible=true;o.position.set(p.x+(K*.32)*c+s*K*.9,K*1.32,p.z+K*.95*c-s*.3);o.v=[s*9,1.2,c*9]}
    if(mo&&ahora-vis<200&&p.moja<vis){p.moja=vis;if(!q)for(let i=0;i<p.go.length;i++){const o=p.go[i];o.visible=true;o.position.set(p.x+(Math.random()-.5)*.6*K,p.alto+.5+Math.random()*.6,p.z+(Math.random()-.5)*.5);o.v=[(Math.random()-.5)*1.2,-1-Math.random()*2,(Math.random()-.5)*1.2]}}
    p.go.forEach(o=>{if(!o.visible)return;o.v[1]-=dt*9;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;if(o.position.y<0||o.position.z>p.z+2.1*m.k)o.visible=false});
    const gana=p.id===m.gana||fin&&p.id===Fiesta.primero(G.d)[0];p.q.vive(t0+p.j,gana?'salta':mo&&ahora-vis<2600||fin&&!(G.d.res&&G.d.res[p.id]&&G.d.res[p.id].g)?'triste':'quieto',-p.rumbo)});
   /* cámara: corte al cambiar de plano y, dentro de cada uno, un deslizamiento suave */
   const[pk,o]=fin?['f',ancho(m)]:encuadre(m,t,w,ahora);if(pk!==m.plano){m.plano=pk;m.mira=null}const de=q?0:.18*Math.sin(t0*.5),sa=sacude&&ahora-sacude<350&&!q?(1-(ahora-sacude)/350)*.12:0;
   Fiesta.acerca(m.cam,m,o[0]+de+Math.sin(t0*60)*sa,o[1]+Math.cos(t0*55)*sa,o[2],o[3],o[4],o[5],Math.min(1,dt*3))})}
 /* sin 3D: la calle de frente, pintada en plano */
 function plano(g,w,a,s){
  late(null);const n=jug(),t=G.fase==='jugar'?Compas.tele():1e9,v=D.ve(G.d.du,t),r=resDe(),k=Math.min(w/(n.length+1),a*.22);g.fillStyle='#f4d9a2';g.fillRect(0,0,w,a);g.fillStyle='#d8ab6e';g.fillRect(0,a*.55,w,a);
  for(let i=0;i<6;i++){g.fillStyle=['#9a6a3e','#b5824f','#7d5a3c'][i%3];const x=i<3?i*w*.1:w-(6-i)*w*.1;g.fillRect(x,a*.2,w*.1,a*.35);g.lineWidth=3;g.strokeStyle='#1b120c';g.strokeRect(x,a*.2,w*.1,a*.35)}
  n.forEach((id,j)=>{const x=w*(j+1)/(n.length+1),y=a*.68,q=r[id][v.i],dis=q&&q.ms!==undefined&&(v.f==='ya'||v.f==='res'),p=G.j[id];g.fillStyle=p.c;g.beginPath();g.arc(x,y,k*.38,0,7);g.fill();g.lineWidth=4;g.strokeStyle='#1b120c';g.stroke();
   g.fillStyle='#fff6dc';g.font=`800 ${k*.36}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText([...p.n.replace(/^Equipo /,'')][0]||'',x,y);g.save();g.translate(x+k*.42,y+(dis?-k*.1:k*.25));g.rotate(dis?0:Math.PI/2);g.fillStyle='#6ec6ff';g.fillRect(-k*.05,-k*.08,k*.32,k*.16);g.strokeRect(-k*.05,-k*.08,k*.32,k*.16);g.restore();
   if(q&&q.f&&!['n','l'].includes(q.f)){g.fillStyle='#4aa6c8';for(let i=0;i<5;i++){g.beginPath();g.arc(x-k*.3+i*k*.15,y-k*.5-(s*300+i*40)%(k*.4),k*.04,0,7);g.fill()}}})}
 function tele(){mira();return Fiesta.pantalla(ID,'<div id="dlp"></div>','<p class="gft dlt" id="dlv" hidden></p><b class="dln" id="dln" hidden></b><div class="dla" id="dla" hidden></div><div class="dlb" id="dlb" hidden></div><div class="dlm" id="dlm" aria-hidden="true"></div>')}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>{const x=G.d.res[i];return!x?'':x.m===null?'Ningún disparo bueno':(x.g?x.g+(x.g>1?' ganados':' ganado')+' · ':'')+'mejor '+marca(x.m)}));

 /* ================= MÓVIL ================= */
 /* yoD: lo de esta ronda. r: resultado por duelo; t0: cuándo dio este móvil cada señal (performance.now) */
 const yoD={k:'',r:[],t0:[],ref:null,fu:D.funda(),dedo:null,visto:'',fin:0};let cuM=0,alfa=null,beta=0;
 addEventListener('deviceorientation',e=>{if(e.alpha!==null&&e.alpha!==undefined){alfa=e.alpha;beta=e.beta||0}});
 const memoria=()=>{if(yoD.k===E.k)return;Object.assign(yoD,{k:E.k,r:[],t0:[],fu:D.funda(),dedo:null,visto:'',fin:0});try{const o=JSON.parse(memo('duelo'));if(o&&o.k===E.k&&Array.isArray(o.r))yoD.r=o.r.map(x=>D.limpia(x)||undefined)}catch(e){}};
 const lista=()=>E.d.du.map((_,i)=>yoD.r[i]||null),armado=()=>Meneo.va()?!!yoD.fu.arm:!!yoD.dedo;
 const jugando=()=>Compas.mio(ID)&&!env&&yo()&&!yo().ok&&!E.pau&&!!E.d.du;
 /* la hora de la señal en este móvil: la primera vez que se ve, descontando lo que ya se ha pasado */
 const senal=(i,ahora,t)=>{if(!yoD.t0[i])yoD.t0[i]=ahora-(t-E.d.du[i].s);return yoD.t0[i]};
 function apunta(i,r){if(yoD.r[i])return;yoD.r[i]=r;memo('duelo',JSON.stringify({k:E.k,r:yoD.r}));const m={t:'fie',id:M.id,k:E.k,r:lista()};Directo.alTele(m);[0,250,700].forEach(q=>setTimeout(()=>{if(redM&&E&&E.k===m.k)redM.decir(m)},q));
  if(r.ms!==undefined){SON.pum();vibra([40,30,90])}else if(r.f==='n'){}else if(r.f==='l'){hit(0,.4,.2,300);vibra([200])}else{SON.moja();vibra([300])}pinta()}
 /* desenfunda en tc (performance.now). Con los sensores, el lado se mira un poco después, cuando el brazo ya apunta */
 function desenfunda(tc,dx){
  if(!jugando())return;memoria();const ahora=performance.now(),t=Compas.movil()-(ahora-tc),w=D.ve(E.d.du,t);if(w.i<0||w.i>=E.d.du.length||yoD.r[w.i])return;const d=w.d,i=w.i,ms=t>=d.s?tc-senal(i,ahora,Compas.movil()):null;
  const da=ok=>{const r=D.juzga(d,t,ms,ok);if(r)apunta(i,r)};
  if(dx!==undefined)return da(d.v!=='lado'||(d.l?dx>30:dx<-30));
  if(d.v!=='lado'){if(ms!==null)setTimeout(()=>{const h=D.rumbo(alfa,beta);if(h!==null)yoD.ref=yoD.ref===null?h:yoD.ref+D.dif(h,yoD.ref)*.5},U.RUMBO);return da(true)}
  if(ms===null)return da(true);setTimeout(()=>da(D.lado(d.l,yoD.ref,D.rumbo(alfa,beta))),U.RUMBO)}
 /* los sensores, medida a medida; en el cartel se prueba con otra cartuchera */
 const pru=D.funda();
 function sigue(m){if(!m.s.up||!E||E.juego!==ID)return;const ev=D.paso(yoD.fu,performance.now(),m.s.up[1]);if(ev.arma&&jugando()){vibra(25);SON.arma();pinta()}if(ev.sale!==undefined)desenfunda(ev.sale)}
 function prueba(l,m){if(!m.s.up)return'';const ev=D.paso(pru,performance.now(),m.s.up[1]);return ev.arma?'¡Listo! Ahora, levántalo hacia la tele':ev.sale!==undefined?'¡Pum! Así se desenfunda':''}
 /* lo que se ve y se oye en el móvil */
 function tic(){
  const du=E.d.du,t=Compas.movil(),w=D.ve(du,t),ahora=performance.now(),d=w.d,k=w.i+w.f+w.a+(d&&d.v==='campanas'?dong(d,t):'');
  if(w.i>=0&&w.i<du.length&&t>=d.s)senal(w.i,ahora,t);
  if(k!==yoD.visto){const an=yoD.visto;yoD.visto=k;if(an){if(w.a){SON[w.a]();vibra(90)}else if(w.f==='ya'&&!yoD.r[w.i]){SON.ya();vibra(90)}}}
  du.forEach((x,i)=>{if(!yoD.r[i]&&t>x.s+U.LENTO+80)apunta(i,{f:'n'})});
  if(!yoD.fin&&t>du.at(-1).fin-600){yoD.fin=1;manda({r:du.map((_,i)=>yoD.r[i]||{f:'n'})});return}
  pinta(w,t)}
 const ICO={funda:'<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="44" y="18" width="32" height="58" rx="7"/><path d="M60 84v22m-11-11 11 11 11-11"/></svg>',
  pum:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M10 40h74l6 6h14v16H54l-8 9-4 31H18l6-34-14-8Z"/><path d="M46 62q0 13 14 11"/><path d="M110 46q7-4 1-9M113 56q9 1 9-6"/></svg>',gota:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 14c18 26 30 42 30 60a30 30 0 0 1-60 0c0-18 12-34 30-60Z"/><path d="M46 80q2 12 14 14"/></svg>'};
 function pinta(w,t){
  const z=$('dlz');if(!z||!E.d.du)return;w=w||D.ve(E.d.du,t=Compas.movil());const du=E.d.du,d=w.d,i=w.i,r=i>=0&&i<du.length?yoD.r[i]:null,arm=armado();let s,T,S;
  if(w.f==='intro'){s=arm?'listo':'enfunda';T=arm?'¡Listo!':'Apunta al suelo';S='Duelo al sol'}
  else if(w.f==='fin'||yoD.fin){s='fin';T='¡Hecho!';S='Mira la tele'}
  else if(r){s=r.ms!==undefined?'bien':r.f==='l'?'mal':r.f==='n'?'nada':'moja';T=r.ms!==undefined?marca(r.ms):r.f==='l'?'¡Al otro lado!':r.f==='n'?'Sin disparar':'¡Mojado!';S=r.ms!==undefined?'¡Pum! A ver los demás':r.f==='n'?'Apunta al suelo antes de la señal':r.f==='l'?'Era '+(d.l?'a la derecha':'a la izquierda'):PICO[r.f]||'Te has adelantado'}
  else if(w.f==='enfunda'){s=arm?'listo':'enfunda';T=arm?'¡Listo!':'Apunta al suelo';S=CORTO[d.v]}
  else if(w.f==='quieto'){s=w.a?'ama':arm?'quieto':'enfunda';T=w.a?AMT[w.a]+(w.a==='campana'?' '+dong(d,t):''):arm?'Quieto…':'¡Apunta al suelo!';S=CORTO[d.v]}
  else if(w.f==='ya'){s='ya';T='¡YA!';S=d.v==='lado'?(d.l?'¡A la derecha!':'¡A la izquierda!'):Meneo.va()?'¡Desenfunda!':'¡Desliza hacia arriba!'}
  else{s='nada';T='…';S=''}
  const h=w.f==='intro'?'¡Duelo al sol!':i<du.length?(d.v==='final'?'Duelo final · vale doble':`Duelo ${i+1} de ${du.length}`):'',ic=['ya','bien'].includes(s)?ICO.pum:s==='moja'?ICO.gota:['enfunda','listo','quieto','intro'].includes(s)?ICO.funda:'';
  if(z.dataset.s!==s){z.dataset.s=s;z.querySelector('.dli').innerHTML=ic}const tx=(q,v)=>{const e=z.querySelector(q);if(e.textContent!==v)e.textContent=v};tx('.dlv',h);tx('b',T);tx('small',S)}
 function corre(){cancelAnimationFrame(cuM);const f=()=>{if(!Compas.mio(ID)||env||!$('dlz'))return;memoria();/* parado, la señal se vuelve a fijar al seguir y el reloj se mira cada cuadro (Compas se pone al día al mirarlo): la pausa no cuenta como tiempo */if(E.pau){yoD.t0=[];Compas.movil()}if(!E.pau&&yo()&&!yo().ok)tic();cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 const tocando=()=>!Meneo.puede()||Meneo.falla();
 function movil(p){
  if(env||p.ok){const v=env?env.v:{r:yoD.r},b=(v.r||[]).filter(x=>x&&x.ms!==undefined).map(x=>x.ms);return[espera(b.length?'Mejor: '+marca(Math.min(...b)):'¡Hecho!','A ver los demás.'+(pend?'</p><p class="yendo">Enviando…':''),7),'dlZ'+!!pend+E.k]}
  Meneo.solo();memoria();
  if(!Meneo.va()&&!tocando())return[`<div class="pdc1"><h2>Coge la pistola</h2><p>Al duelo se juega moviendo el móvil. Agárralo como una pistola, con la parte de arriba como cañón.</p><button class="btn big red" data-m="meneosi">Activar el movimiento</button></div>`,'dlA'+E.k];
  setTimeout(corre,0);const T=!Meneo.va();
  return[`<div class="dlz ${T?'toca':''}" id="dlz" data-s="" role="status" aria-live="polite"><p class="dlv"></p><div class="dli"></div><b></b><small></small></div><p class="note dlq">${T?'Apoya el dedo abajo y, a la señal, desliza hacia arriba.':'Agárralo como una pistola: la parte de arriba es el cañón.'}</p>`,'dlJ'+E.k+Meneo.n()]}
 /* sin sensores: el dedo apoyado es la cartuchera y deslizar hacia arriba, desenfundar */
 document.addEventListener('pointerdown',e=>{const z=e.target.closest&&e.target.closest('#dlz.toca');if(!z||e.button>0)return;e.preventDefault();try{z.setPointerCapture(e.pointerId)}catch(x){}yoD.dedo={x:e.clientX,y:e.clientY,id:e.pointerId,h:z.getBoundingClientRect().height};vibra(15);pinta()});
 document.addEventListener('pointermove',e=>{const q=yoD.dedo;if(!q||q.id!==e.pointerId)return;if(q.y-e.clientY>q.h*.18){yoD.dedo=null;desenfunda(e.timeStamp||performance.now(),e.clientX-q.x)}});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(yoD.dedo&&yoD.dedo.id===e.pointerId){yoD.dedo=null;pinta()}}));
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#dlz'))e.preventDefault()});
 const pie=()=>{const x=(E.d.res||{})[(yo()||{}).id];return!x?'':`<p>${x.m===null?(E.uno?'Os mojasteis':'Te mojaste')+' en todos.':(E.uno?'Vuestro':'Tu')+' mejor disparo: '+marca(x.m)+'.'}</p>`};

 addEventListener('DOMContentLoaded',()=>Meneo.apunta(ID,{t:['Agárralo como una pistola: la parte de arriba es el cañón','Apunta al suelo, como en la cartuchera. A la señal, levántalo hacia la tele sin soltarlo: gana quien antes desenfunde.','Apunta al suelo y levántalo'],siempre:1,b:['Tu móvil es la pistola','Coger la pistola'],sigue,prueba}));
 const PASOS=['Duelo del Oeste a mediodía. Agarrad el móvil como una pistola, con la parte de arriba como cañón, y apuntad al suelo.','Cuando suene la campana y salga «¡YA!», levantadlo hacia la tele, sin soltarlo. Gana quien antes desenfunde.','Cuidado con los amagos: un gallo, un portazo, el sheriff… Quien desenfunda antes de tiempo se moja.'];
 JUEGOS.push({id:ID,min:2,seg:45,mas:4,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'intriga',que:'Desenfundar el móvil antes que nadie al sonar la campana',tono:['rapido','mueve'],name:'El duelo',wl:['El','duelo'],color:'#b5652a',
  pasos:[...PASOS,'Cuatro duelos con sorpresas, y el último vale doble. Más turrones cuantos más rivales ganéis.'],eqp:[...PASOS,'Cuatro duelos con sorpresas, y el último vale doble. Cobra el equipo que gane a más rivales: 5 turrones.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.duelo=()=>dibu('<path d="M28 96q72-30 144 0-20 12-72 12T28 96Z" fill="#8a5a2b" stroke-width="6"/><path d="M62 92q-4-46 22-50 16 8 32 0 26 4 22 50" fill="#a86c35" stroke-width="6"/><path d="M64 80q36 10 72 0" stroke="#c8281c" stroke-width="9"/><path d="M40 150h70l12-14h26v28h-26l-12-14" fill="#4aa6c8" stroke-width="6"/><path d="M54 150v34h22v-34" fill="#f0b428" stroke-width="6"/><path d="M156 144q14-6 26 0M156 156q14 6 26 0" stroke="#4aa6c8" stroke-width="5"/>');
 const J={directo:1,va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,desenfunda,yoD};Fiesta.reg(ID,J);return J
})();
