/* ================= LOS FANTASMAS: el móvil es el cazafantasmas; se busca al fantasma por la habitación, se engancha con el rayo, se trae hasta la tele y se forcejea =================
   Cada móvil lleva su caza entera con FantasmasMotor y la semilla G.d.s, así que pita y vibra sin esperar a la red. Los fantasmas son los mismos para todos, con el lado cambiado según quién.
   Apuntar es girar el móvil: la guiñada sale de integrar el giro sobre la vertical (m.s.up) y el cabeceo, de la gravedad. Todo se cuenta desde lo último centrado, así que la deriva no estropea nada.
   El móvil va mandando su estado entero, {t:'fie',f: fase, i: fantasma, y,p: adónde apunta, gy,gp: dónde está el fantasma, z: los cazados 'ngp…', r: lo que ha tirado de los grandes…}; vale el último.
   Los dos grandes (el gordo y el rey) salen a su hora para todos y los decide la tele: suma a quienes tiran a la vez y lo cuenta en G.d.co. */
const FantasmasMotor=(()=>{
 /* Ajustes, en grados y segundos. RADIO: a cuánto del fantasma engancha el rayo. ZONA: a cuánto de la tele entra en pantalla. TIRA: cuánto hay que mover el móvil contra el tirón para aguantarlo del todo.
    PEGA: cuánto rato con el rayo sin fantasma hasta que se engancha un trasto. GORDO y REY: cuándo salen los grandes */
 const TOTAL=72,LISTO=3,DT=1/60,RADIO=11,ZONA=14,TIRA=10,PEGA=.5,GORDO=[26,38],REY=[56,72],GR=Math.PI/180;
 /* n normal, g el que da vueltas, p el que se parte en tres, l el ladrón que se lleva a tu muñeco, t el que sale ya en la tele; G el gordo y R el rey, entre varios */
 const VALE={n:10,g:15,p:20,l:20,t:5,G:30,R:50},RITMO={n:.55,g:.45,p:.5,l:.5,t:.7},CADA={n:1.25,g:.75,p:1.1,l:1,t:1.4},TRASTOS=['silla','perro','ovni','lampara','reloj'];
 const azar=s=>{let a=s|0;return()=>{a=a*1664525+1013904223|0;return(a>>>0)/4294967296}},ruido=(a,b)=>{const x=Math.sin(a*12.9898+b*78.233)*43758.5453;return x-Math.floor(x)};
 const aju=(v,a,b)=>Math.max(a,Math.min(b,v)),DIR=[[1,0],[-1,0],[0,1],[0,-1]];
 /* hacia dónde tira en el tirón n: cambia siempre, y más a los lados que arriba o abajo */
 const tiron=(q,n)=>{let d=ruido(q,0)<.5?0:1;for(let k=1;k<=n;k++){const o=[0,1,2,3].filter(x=>x!==d),w=o.map(x=>x<2?2:1),r=ruido(q,k)*w.reduce((a,b)=>a+b,0);let c=0;for(let j=0;j<o.length;j++){c+=w[j];if(r<c){d=o[j];break}}}return d};
 /* f: los fantasmas de cada uno, por orden: [tipo, guiñada, cabeceo, fase, cuál es el bueno si se parte]. go: dónde sale el gordo; re: dónde va saliendo el rey */
 function guion(sem){
  const A=azar(sem),f=[];let u='n';for(let i=0;i<40;i++){const r=A();let k=i<2?'n':r<.36?'n':r<.53?'g':r<.68?'p':r<.81?'l':'t';if(k===u&&k!=='n')k='n';u=k;
   let sg=i%2?1:-1;if(A()<.3)sg=-sg;const m=k==='t'?A()*5:k==='l'?30+A()*14:22+A()*(i<2?30:i<5?55:75);f.push([k,+(sg*m).toFixed(1),+(k==='t'?A()*4-2:-8+A()*32).toFixed(1),+(A()*6.28).toFixed(2),Math.floor(A()*3)])}
  return{f,go:[+((A()<.5?-1:1)*(30+A()*35)).toFixed(1),+(6+A()*16).toFixed(1)],re:(()=>{/* el rey reaparece no muy lejos de donde se esfumó */let y=(A()<.5?-1:1)*(30+A()*30);return Array.from({length:4},(_,i)=>{if(i){const d=(20+A()*16)*(A()<.5?-1:1),b=v=>Math.abs(v)<=80&&Math.abs(v)>=22;y=b(y+d)?y+d:b(y-d)?y-d:-y}return[+y.toFixed(1),+(-4+A()*26).toFixed(1)]})})(),q:sem%100003}}
 const crea=(lado=1)=>({t:0,f:'listo',i:0,lado,ay:0,ap:0,gy:0,gp:0,oy:0,op:0,ta:0,tn:0,tf:0,tl:0,tp:0,ry:0,rp:0,pr:0,e:0,h:0,bt:0,su:9,bl:0,z:'',tr:0,tq:'',esc:0,ci:-1,cf:'',ch:0,r:[0,0],pc:[0,0,0],vi:7});
 /* lo lejos que están dos sitios, en grados */
 const lejos=(y1,p1,y2,p2)=>{let d=(y1-y2)%360;if(d>180)d-=360;if(d<-180)d+=360;return Math.hypot(d*Math.cos((p1+p2)/2*GR),p1-p2)};
 /* dónde está ahora el fantasma de cada uno, mientras se busca */
 function sitio(s,g,t){const q=g.f[s.i],k=q[0],w=t-s.ta;let y=s.oy,p=s.op;
  if(k==='g'){y+=Math.cos(q[3]+w*2.1)*15;p+=Math.sin(q[3]+w*2.1)*8}else if(k==='l')y+=Math.sign(y||1)*w*4;else{y+=Math.sin(q[3]+w*.7)*5;p+=Math.sin(q[3]*1.7+w*.9)*3}return[y,aju(p,-14,40)]}
 /* el grande que toca: {i: 0 el gordo, 1 el rey, k, y, p, ve: si se le ve (el rey se esfuma a ratos), t0: cuándo empezó} */
 function comun(g,t){if(t>=GORDO[0]&&t<GORDO[1])return{i:0,k:'G',y:g.go[0]+Math.sin(t*.6)*4,p:g.go[1]+Math.sin(t*.8)*2,ve:1,t0:GORDO[0]};
  if(t>=REY[0]&&t<REY[1]){const w=t-REY[0],c=Math.floor(w/5),q=g.re[c%g.re.length];return{i:1,k:'R',y:q[0]+Math.sin(w*.8)*4,p:q[1],ve:w-c*5<3.8?1:0,t0:REY[0],c}}return null}
 const vuelve=(s,t,o)=>{const sg=Math.sign(s.gy)||1;s.oy=aju(s.gy+sg*20,-105,105);if(Math.abs(s.oy)<20)s.oy=sg*24;s.op=aju(s.gp+6,-8,30);s.ta=t;s.f='busca';s.pr=0;s.e=0;s.esc++;s.bl=1;o.escapa=1};
 /* lo que tira el fantasma ahora: [x, y] */
 const tira=(s,g)=>{const q=g.f[s.i],n=Math.floor((s.t-s.tl)/CADA[q[0]]);return DIR[tiron(g.q*977+s.i*31+s.esc*7,n)]},tiraCo=(g,C,t)=>DIR[tiron(g.q+101+C.i*53,Math.floor((t-C.t0)/1.15))];
 /* aguante: de -1 (se va hacia donde tira) a 1 (se le lleva la contraria del todo) */
 const aguante=(s,v)=>aju(-((s.ay-s.ry)*v[0]+(s.ap-s.rp)*v[1])/TIRA,-1,1);
 /* un paso. inp: {y,p: adónde apunta; b: si aprieta el rayo}. ok: los grandes ya cazados, {i:[quiénes]}, de la tele. Devuelve lo que ha pasado, para los pitidos */
 function paso(s,g,inp,ok){
  const o={};s.t+=DT;const t=s.t,b=!!inp.b;s.ay=inp.y;s.ap=inp.p;s.bt=b?s.bt+DT:0;s.su=b?0:s.su+DT;if(!b)s.bl=0;
  if(t<LISTO)return o;if(s.f==='listo'){s.f='nuevo';s.tn=t-1;o.centra=1}
  const C=comun(g,t),co=!!C&&!(ok&&ok[C.i]);
  /* el grande no corta a nadie a medias: entra al acabar con el suyo */if(co&&s.f!=='co'&&/^(busca|nuevo|flup)$/.test(s.f)){if(s.f==='flup')s.i++;s.f='co';s.cf='busca';s.ci=C.i;s.ch=0;s.bl=b?1:0;o.comun=C.k}
  if(!co&&s.f==='co'){o.finco=ok&&ok[s.ci]?1:-1;s.f='nuevo';s.tn=t-.3;s.ch=0}
  const q=g.f[s.i],k=q[0];s.h=0;
  if(s.f==='nuevo'){if(t-s.tn>.6){s.oy=q[1]*s.lado;s.op=q[2];s.ta=t;s.f='busca';s.esc=0;o.sale=k}return o}
  if(s.f==='busca'){[s.gy,s.gp]=sitio(s,g,t);const d=lejos(s.ay,s.ap,s.gy,s.gp);o.d=d;
   if(k==='l'&&(t-s.ta>10||Math.abs(s.gy)>118)){o.huye=1;s.i++;s.f='nuevo';s.tn=t;return o}
   if(b&&!s.bl){if(d<RADIO){o.engancha=k;s.bt=0;if(k==='t')empieza(s,t);else s.f='lleva'}else if(s.bt>PEGA){s.f='trasto';s.tp=t;s.tq=TRASTOS[(s.tr+s.i)%5];s.tr++;o.trasto=s.tq}}return o}
  if(s.f==='trasto'){if(t-s.tp>1.4){s.f='busca';s.bl=1}return o}
  if(s.f==='lleva'){const f=1-Math.exp(-DT*4.5);s.gy+=(s.ay-s.gy)*f;s.gp+=(s.ap-s.gp)*f;if(!b&&s.su>.3){vuelve(s,t,o);return o}
   if(Math.hypot(s.gy,s.gp)<ZONA){o.pantalla=1;if(k==='p'){s.f='parte';s.tp=t;s.ry=s.ay;s.rp=s.ap;s.pc=[0,0,0];s.vi=7}else empieza(s,t)}return o}
  if(s.f==='parte'){/* tres iguales: solo uno es de verdad, y es al que hay que apuntar con el rayo */
   for(let j=0;j<3;j++){if(!(s.vi>>j&1))continue;const[y,p]=copia(s,j),d=lejos(s.ay,s.ap,y,p);if(j===q[4])o.d=d;s.pc[j]=b&&d<8?s.pc[j]+DT:Math.max(0,s.pc[j]-DT);if(s.pc[j]>.45){if(j===q[4]){o.bien=1;empieza(s,t);return o}s.vi&=~(1<<j);s.pc[j]=0;o.copia=1}}
   if(t-s.tp>8){s.gy=s.ry;s.gp=s.rp;vuelve(s,t,o)}return o}
  if(s.f==='lucha'){const v=tira(s,g),h=aguante(s,v),n=Math.floor((t-s.tl)/CADA[k]);if(n!==s.tn2){s.tn2=n;if(n)o.tiron=1}s.h=h;s.gy=s.ry+v[0]*(1-h)*6;s.gp=s.rp+v[1]*(1-h)*6;
   if(b||s.su<.25){s.pr=aju(s.pr+DT*(h>0?h*RITMO[k]:h*.08),0,1);s.e=aju(s.e+DT*(h<.2?(.2-h)*.36:-.4),0,1)}else s.e=aju(s.e+DT*1.2,0,1);
   if(s.e>=1){vuelve(s,t,o);return o}if(s.pr>=1){s.f='flup';s.tf=t;s.z+=k;o.flup=k}return o}
  if(s.f==='flup'){if(t-s.tf>1){s.i++;s.f='nuevo';s.tn=t}return o}
  if(s.f==='co'){/* el grande: se busca igual, y al engancharlo se tira entre todos */
   if(!C.ve){if(s.cf==='tira')o.esfuma=1;s.cf='busca';s.ch=0;return o}const d=lejos(s.ay,s.ap,C.y,C.p);s.gy=C.y;s.gp=C.p;
   if(s.cf==='busca'){o.d=d;s.ch=0;if(b&&!s.bl&&d<RADIO*1.3){s.cf='tira';s.ry=s.ay;s.rp=s.ap;o.engancha=C.k}return o}
   if(!b&&s.su>.3){s.cf='busca';s.ch=0;s.bl=0;return o}const h=aguante(s,tiraCo(g,C,t));s.h=s.ch=b?h:0;if(h>.2&&b)s.r[C.i]+=DT;return o}
  return o}
 const copia=(s,j)=>[s.ry+(j-1)*17+Math.sin(s.t*2+j)*2,s.rp+4+Math.cos(s.t*1.7+j)*2];
 function empieza(s,t){s.f='lucha';s.tl=t;s.tn2=0;s.ry=s.ay;s.rp=s.ap;s.pr=0;s.e=0}
 /* lo que tiran a la vez del grande i quienes lo tienen enganchado (h, de 0 a 1): cuánto avanza por segundo. Hacen falta al menos dos, o tres con el rey si sois seis o más; entre dos, los dos ceden antes */
 const hacen=(n,i)=>Math.min(n,i&&n>=6?3:2),juntos=(l,n,i,ve=1)=>{if(!ve)return 0;const q=l.filter(h=>h>.15),S=q.reduce((a,h)=>a+h,0),c=hacen(n,i);return q.length>=c?Math.min(i?.3:.32,(n<3?.38:i?.22:.3)*S/c):-.05};
 const puntos=(z,ok,id)=>[...String(z||'')].reduce((a,k)=>a+(VALE[k]||0),0)+Object.keys(ok||{}).reduce((a,i)=>a+((ok[i]||[]).includes(id)?VALE[+i?'R':'G']:0),0);
 /* la guiñada: se suma el giro alrededor de la vertical. v en grados por segundo, positivo hacia la izquierda; el sesgo del sensor se va restando mientras el móvil está casi quieto */
 const guina=(q,t,v,w)=>{if(q.lt===undefined||t<=q.lt||t-q.lt>250){q.lt=t;q.y=q.y||0;q.b=q.b||0;return q.y}const dt=(t-q.lt)/1000;q.lt=t;if(w<9)q.b=aju(q.b+(v-q.b)*Math.min(1,dt*.4),-2.5,2.5);const x=v-q.b;if(Math.abs(x)>1.2)q.y-=x*dt;return q.y};
 /* el cabeceo, de la gravedad: sube al apuntar arriba, con el móvil de pie o tumbado */
 const cabeceo=u=>Math.atan2(u[1],u[2])/GR;
 const lee=v=>!!v&&typeof v.z==='string'&&/^[ngplt]{0,30}$/.test(v.z)&&Array.isArray(v.r)&&v.r.length===2&&v.r.every(x=>Number.isFinite(x)&&x>=0&&x<200);
 return{TOTAL,LISTO,DT,RADIO,ZONA,TIRA,GORDO,REY,VALE,TRASTOS,DIR,azar,tiron,guion,crea,lejos,sitio,comun,tira,tiraCo,aguante,paso,copia,hacen,juntos,puntos,guina,cabeceo,lee}})();
if(typeof module!=='undefined')module.exports=FantasmasMotor;
if(typeof document!=='undefined'){const Fantasmas=(()=>{
 const F=FantasmasMotor,ID='fantasmas',CUENTA=600,DURA=F.TOTAL*1000+CUENTA+3500,GR=Math.PI/180,es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es();
 let gk='',gu=null;const guion=d=>{if(gk!==d.s){gk=d.s;gu=F.guion(d.s)}return gu},seg=()=>(Compas.va()?Compas.tele()-CUENTA:1e9)/1000;
 const plantea=()=>({q:'Caza fantasmas',s:Math.floor(Math.random()*1e9),dura:DURA,co:{},pr:[0,0]});
 /* lo que manda el móvil: f fase, i qué fantasma, y,p adónde apunta, gy,gp dónde está el suyo, h cuánto aguanta, u hacia dónde tira, pr lo que le falta, e lo cerca que está de escaparse,
    z los cazados, r lo que ha tirado de los grandes, cf/ci si tira del grande y de cuál, tq el trasto enganchado, vi las copias que quedan */
 const FASES=['listo','nuevo','busca','trasto','lleva','parte','lucha','flup','co'],lim=(x,a,b)=>Math.max(a,Math.min(b,x)),num=(x,a,b)=>Number.isFinite(x)?lim(x,a,b):0;
 const limpia=v=>!v||!F.lee(v)?null:{z:v.z,r:v.r.map(Number),f:FASES.includes(v.f)?v.f:'busca',i:num(v.i,0,39)|0,y:num(v.y,-200,200),p:num(v.p,-90,90),gy:num(v.gy,-200,200),gp:num(v.gp,-90,90),h:num(v.h,-1,1),u:num(v.u,0,3)|0,pr:num(v.pr,0,1),e:num(v.e,0,1),cf:v.cf==='tira'?'tira':'busca',ci:v.ci===1?1:0,tq:F.TRASTOS.includes(v.tq)?v.tq:'',vi:num(v.vi,0,7)|0};
 const recibe=(p,v)=>{const r=limpia(v);return r&&{z:r.z,r:r.r}};
 const COL={n:0xf4f1ff,g:0x9fd8ff,p:0xb9f0a0,l:0xd7b8ff,t:0xffc98a,G:0xffb3d1,R:0xfff1b0},hex=k=>'#'+COL[k].toString(16).padStart(6,'0');
 const NOMBRE={silla:'una silla',perro:'el perro',ovni:'un ovni',lampara:'la lámpara',reloj:'el reloj'};

 /* ================= TELE ================= */
 let vk='',vivo={};const mira=()=>{if(vk!==G.k){vk=G.k;vivo={}}};
 const nada={z:'',r:[0,0],f:'listo',i:0,y:0,p:0,gy:0,gp:0,h:0,u:0,pr:0,e:0,cf:'busca',ci:0,tq:'',vi:7};
 function oye(m){if(!va()||m.k!==G.k||!G.j[m.id]||G.resp[m.id]||!Number.isInteger(m.n))return;mira();const o=vivo[m.id];if(o&&o.c===m.c&&m.n<=o.n)return;const r=limpia(m);if(r)vivo[m.id]={...r,n:m.n,c:m.c,w:performance.now()}}
 const de=i=>{const r=G.resp[i]&&limpia(G.resp[i])||(G.d.res||{})[i]&&limpia(G.d.res[i]);return r?{...nada,...r,f:'fin'}:vivo[i]||nada};
 const co=()=>G.d.co||{},pts=i=>F.puntos(de(i).z,co(),i),cuantos=i=>de(i).z.length+[0,1].filter(k=>(co()[k]||[]).includes(i)).length;
 const dicho=i=>{const n=cuantos(i);return Fiesta.quienes().length>8?pts(i)+' puntos':n+(n===1?' fantasma':' fantasmas')+', '+pts(i)+' puntos'};
 function cierra(){
  mira();const d=G.d,l=(G.orden||[]).filter(i=>G.j[i]&&(G.resp[i]||vivo[i]||(d.res||{})[i]));d.res=Object.fromEntries(l.map(i=>{const o=de(i);return[i,{z:o.z,r:o.r}]}));
  /* a iguales puntos, quien ha cazado más */const x=Object.fromEntries(l.map(i=>[i,pts(i)+cuantos(i)*.01])),q=l.slice().sort((a,b)=>x[b]-x[a])[0];d.sol=q?G.j[q].n+', con '+dicho(q):'Nadie';
  Fiesta.reparte(d,x,Object.fromEntries(l.map(i=>[i,[(co()[1]||[]).includes(i)?1:0,'Contra el rey']])))}

 /* ---- los grandes los lleva la tele, con su reloj: suma lo que tiran a la vez quienes lo tienen enganchado ---- */
 let rel=0,ul=0,ue=0,pe=[0,0];
 function late(){
  if(!va()){clearInterval(rel);rel=0;return}if(G.pausa||!G.hasta){ul=0;return}mira();const d=G.d,t=seg(),C=F.comun(guion(d),t);d.co=d.co||{};d.pr=d.pr||[0,0];if(!ul)ul=t;const dt=lim(t-ul,0,.25);ul=t;if(!C||d.co[C.i])return;
  const ya=performance.now(),l=Fiesta.quienes(),vivos=l.filter(i=>vivo[i]&&ya-vivo[i].w<3000),tiran=vivos.filter(i=>{const o=vivo[i];return o.f==='co'&&o.cf==='tira'&&o.ci===C.i&&ya-o.w<700});
  d.pr[C.i]=lim(d.pr[C.i]+F.juntos(tiran.map(i=>vivo[i].h),Math.max(2,vivos.length),C.i,C.ve)*dt,0,1);
  if(d.pr[C.i]>=1){d.co[C.i]=l.filter(i=>tiran.includes(i)||vivo[i]&&vivo[i].r[C.i]>=.6);cazado=[C.i,performance.now()];emitir();pe[C.i]=1;ue=ya;return}
  if(Math.abs(d.pr[C.i]-pe[C.i])>.04&&ya-ue>450){pe[C.i]=d.pr[C.i];ue=ya;emitir()}}
 const arranca=()=>{if(!rel&&va())rel=setInterval(late,50)};let cazado=null;

 /* ---- la sala ---- de -HX a HX se ve la tele entera; un fantasma a HA grados del centro ya está en el borde */
 const HA=18,HX=8.4,HY=3.4,Y0=3,ZF=2.4,FUN=[0,4.15,0];
 const aTele=(y,p,fuera=1.6)=>{const x=y/HA*HX,q=lim(x,-HX-fuera,HX+fuera);return[q,lim(Y0+p/HA*HY,.9,6.8),ZF]};
 /* dónde se pone cada uno, alrededor de la máquina, y dónde forcejea su fantasma */
 const sitioJ=(j,n)=>{const s=j%2?1:-1,k=j>>1,m=Math.ceil(n/2);return[s*(2.1+k*Math.min(1.6,8.6/m)),.9-k*Math.min(.45,2.4/m)]};
 const hueco=(j,n)=>{const s=j%2?1:-1,k=j>>1;return[s*(1.15+k*.42),4.6+(k%3)*.55-(k>2?.3:0),.7]};
 /* ---- el fantasma: cabeza redonda y faldón con ondas; ojos, boca de «o» y mofletes. Cada tipo con lo suyo ---- */
 const molde={};
 function hazFantasma(k){const C=Cosas3D,q=C.G3(),c=COL[k],g=k==='G'?1.25:1;
  const pf=[[.68,-.12],[.62,.1],[.6,.3],[.61,.5],[.59,.68],[.52,.84],[.4,.96],[.22,1.03],[0,1.05]];C.pz(q,C.lat(pf.map(([x,y])=>[x*g,y]),24),c,0,0,0,.03);
  for(let i=0;i<8;i++){const w=i*.785;C.pz(q,C.bola(.17*g,8),c,Math.cos(w)*.6*g,-.14,Math.sin(w)*.6*g,.02)}
  [-1,1].forEach(s=>{const o=C.pz(q,C.bola(.11,10),0x1b120c,s*.19*g,.66,.56*g,0);o.scale.set(.8,1.25,.6);C.pz(q,C.bola(.035,6),0xffffff,s*.19*g+.03,.72,.62*g,0);C.pz(q,C.bola(.08,8),0xff9fb8,s*.34*g,.47,.55*g,0).scale.z=.4;const b=C.pz(q,C.bola(.13,8),c,s*.62*g,.38,.1,.02);b.scale.set(.7,1,.7)});
  C.pz(q,C.bola(.075,8),0x6a2030,0,.44,.61*g,0).scale.set(1,1.2,.5);
  if(k==='g'){const r=C.pz(q,C.toro(.75,.05),0x4aa8e0,0,.2,0,.015);r.rotation.x=1.3}
  if(k==='l'){const b=C.pz(q,C.bola(.32,10),0xa6713b,.72,.05,.1,.025);b.scale.set(.9,1.05,.9);C.pz(q,C.cil(.08,.12,.18,8),0x8a5a2b,.72,.38,.1,.015)}
  if(k==='t')C.pz(q,C.cono(.22,.48,10),0xe0402f,0,1.26,0,.02);
  if(k==='R'){C.pz(q,C.cil(.36,.38,.22,14),0xf0b428,0,1.12,0,.02);for(let i=0;i<5;i++){const w=i*1.256;C.pz(q,C.cono(.08,.2,6),0xf0b428,Math.cos(w)*.33,1.32,Math.sin(w)*.33,.012);C.pz(q,C.bola(.045,6),[0xd4202c,0x2a6fb5,0x2f8a3e][i%3],Math.cos(w)*.37,1.12,Math.sin(w)*.37,0)}const m=C.pz(q,C.lat([[0,-.1],[.78,-.1],[.66,.4],[.58,.9]],16),0x7a3b9b,0,0,-.08,.02);m.scale.z=.6}
  if(k==='G')[-1,1].forEach(s=>C.pz(q,C.bola(.1,8),0xff7aa8,s*.5,.35,.62,0));
  const m=Escena3D.funde(q);m.traverse(o=>{if(o.material&&o.material.side!==Escena3D.T.BackSide){o.material.emissive=new Escena3D.T.Color(c).multiplyScalar(.28);o.material.transparent=true;o.material.opacity=.93}});return m}
 const fantasma=k=>(molde[k]=molde[k]||hazFantasma(k)).clone();
 /* con transparencia propia, para el rey que se esfuma */
 const propio=o=>{o.traverse(x=>{if(x.material){x.material=x.material.clone();x.material.transparent=true}});return o},opaca=(o,a)=>o.traverse(x=>{if(x.material)x.material.opacity=x.material.side===Escena3D.T.BackSide?a:a*.93});
 /* los trastos que se enganchan por error */
 function hazTrasto(q){const C=Cosas3D,g=C.G3();
  if(q==='silla'){C.pz(g,C.caja(.8,.12,.8),0xb5652e,0,.6,0);C.pz(g,C.caja(.8,.9,.12),0xb5652e,0,1.1,-.34);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>C.pz(g,C.cil(.05,.05,.6,6),0x7a4320,a*.33,.3,b*.33,.015))}
  else if(q==='perro'){C.pz(g,C.bola(.4,12),0xd9a066,0,.5,0).scale.set(1.3,.9,.9);C.pz(g,C.bola(.3,12),0xd9a066,.5,.85,0);[-1,1].forEach(s=>{C.pz(g,C.bola(.12,8),0x7a4a30,.48,1.05,s*.2).scale.y=1.6;C.pz(g,C.bola(.05,6),0x1b120c,.72,.92,s*.1,0)});C.pz(g,C.bola(.07,6),0x1b120c,.8,.82,0,0)}
  else if(q==='ovni'){C.pz(g,C.cil(.9,.9,.18,20),0x9aa6b8,0,.6,0);C.pz(g,C.bola(.42,14),0x7fe0ff,0,.8,0).scale.y=.7;for(let i=0;i<6;i++){const w=i*1.047;C.pz(g,C.bola(.07,6),[0xffd94a,0xe0402f][i%2],Math.cos(w)*.8,.55,Math.sin(w)*.8,0)}}
  else if(q==='lampara'){C.pz(g,C.cil(.3,.36,.1,12),0x6a4a2a,0,.05,0);C.pz(g,C.cil(.05,.05,1.2,8),0x6a4a2a,0,.65,0);C.pz(g,C.cil(.25,.5,.5,14),0xf6d58a,0,1.35,0)}
  else{C.pz(g,C.cil(.5,.5,.16,20),0xf0b428,0,.8,0).rotation.x=Math.PI/2;C.pz(g,C.cil(.42,.42,.18,20),0xfff6dc,0,.8,.01).rotation.x=Math.PI/2;C.pz(g,C.caja(.05,.32,.05),0x1b120c,0,.92,.12,0);C.pz(g,C.caja(.24,.05,.05),0x1b120c,.1,.8,.12,0)}
  return Escena3D.funde(g)}
 /* el aparato de cada uno: un tubo de su color con una boquilla */
 const aparato=co=>{const C=Cosas3D,g=C.G3();C.pz(g,C.cil(.13,.13,.7,10),co,0,0,0,.025).rotation.x=Math.PI/2;C.pz(g,C.cono(.2,.3,10),0x4a4f63,0,0,.45,.02).rotation.x=-Math.PI/2;C.pz(g,C.caja(.12,.3,.12),0x4a4f63,0,-.2,-.15,.02);return Escena3D.funde(g)};
 const rayo=(T,co)=>{const g=new T.Group(),ge=new T.CylinderGeometry(1,1,1,8,1,true);ge.translate(0,.5,0);[[.06,.95],[.18,.32]].forEach(([r,a])=>{const m=new T.Mesh(ge,new T.MeshBasicMaterial({color:co,transparent:true,opacity:a,depthWrite:false}));m.scale.set(r,1,r);g.add(m)});g.visible=false;return g};
 const V=[0,0,0];let v1=null,v2=null,q1=null,UP=null;
 const tiende=(T,r,a,b,t)=>{if(!v1){v1=new T.Vector3();v2=new T.Vector3();q1=new T.Quaternion();UP=new T.Vector3(0,1,0)}v1.copy(a);v2.copy(b).sub(a);const l=v2.length();if(l<.01){r.visible=false;return}r.visible=true;r.position.copy(a);q1.setFromUnitVectors(UP,v2.normalize());r.quaternion.copy(q1);r.scale.set(1+Math.sin(t*40)*.15,l,1+Math.sin(t*40)*.15)};
 const rotula=(sp,tx)=>{const c=sp.material.map.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);let px=64;g.font='400 64px '+getComputedStyle(document.body).getPropertyValue('--tit');const w=g.measureText(tx).width;if(w>c.width-24){px=64*(c.width-24)/w;g.font='400 '+px+'px '+getComputedStyle(document.body).getPropertyValue('--tit')}g.textAlign='center';g.textBaseline='middle';g.lineWidth=px/5;g.lineJoin='round';g.strokeStyle='#1b120c';g.strokeText(tx,c.width/2,c.height/2);g.fillStyle=sp.co;g.fillText(tx,c.width/2,c.height/2);sp.material.map.needsUpdate=true};
 function letrero(T,tx,co){const c=document.createElement('canvas');c.width=tx?256:512;c.height=128;const g=c.getContext('2d');g.font='400 64px '+getComputedStyle(document.body).getPropertyValue('--tit');g.textAlign='center';g.textBaseline='middle';g.lineWidth=12;g.lineJoin='round';g.strokeStyle='#1b120c';g.strokeText(tx,c.width/2,64);g.fillStyle=co;g.fillText(tx,c.width/2,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.scale.set(2.4,1.2,1);s.visible=false;s.renderOrder=5;s.co=co;return s}
 /* la sala de la casa encantada: de colores, con velas, librerías, ventanales con luna, escalera y la máquina en el centro */
 function sala(n){
  for(const k in molde)delete molde[k];const A=Fiesta.escena({cielo:0x2b2452,suelo:0x5a3a2a,cerca:30,lejos:70,luz:18,ang:42,noche:1}),{e,T}=A,C=Cosas3D,d=C.G3();
  A.llano(40,24,0x9a6a44,0,0,-2,'tabla',.45);
  C.pz(d,C.tx('ladrillo',C.caja(40,11,.4)),0x6b5aa8,0,5.5,-7.2,0,false);[-1,1].forEach(s=>{const w=C.pz(d,C.tx('ladrillo',C.caja(.4,11,18)),0x5d4e98,s*14,5.5,1.5,0,false)});C.pz(d,C.caja(40,.5,.6),0x3a2a5a,0,.25,-6.9,0,false);C.pz(d,C.caja(40,.4,.6),0x3a2a5a,0,10.6,-6.9,0,false);
  /* dos ventanales con la luna y estrellas */[-1,1].forEach(s=>{const x=s*6.2;C.pz(d,C.caja(3.6,5.4,.3),0x24345e,x,5.4,-6.95,0,false);C.pz(d,C.caja(4,.35,.5),0x5a3a2a,x,2.6,-6.85,.02);C.pz(d,C.caja(.18,5.4,.4),0x5a3a2a,x,5.4,-6.85,.015);C.pz(d,C.caja(3.6,.18,.4),0x5a3a2a,x,5.8,-6.85,.015);C.pz(d,C.caja(4,.4,.5),0x5a3a2a,x,8.2,-6.85,.02);
   [-1,1].forEach(t=>{const c=C.pz(d,C.tx('tela',C.caja(.9,6.4,.2)),0xc8406a,x+t*2.2,5.6,-6.6,.02)})});
  {const L=new T.Mesh(new T.CircleGeometry(.9,24),new T.MeshBasicMaterial({color:0xfff3c4}));L.position.set(-5.6,7,-6.75);e.add(L);for(let i=0;i<14;i++){const s=new T.Mesh(new T.CircleGeometry(.05+(i%3)*.03,6),new T.MeshBasicMaterial({color:0xfffbe8}));s.position.set((i%2?6.2:-6.2)+((i*1.7)%3)-1.5,3.6+((i*2.3)%4.4),-6.78);e.add(s)}}
  /* librerías llenas de libros de colores */[-1,1].forEach(s=>{const x=s*11.2;C.pz(d,C.caja(3.4,7,1.2),0x6a3f22,x,3.5,-6.3,.03);for(let f=0;f<5;f++){C.pz(d,C.caja(3.1,.1,1),0x4a2a16,x,.8+f*1.35,-6.1,0);for(let b=0;b<9;b++){const h=.7+((b*7+f*3)%5)*.09;C.pz(d,C.caja(.26,h,.8),C.VIVOS[(b+f*2)%6],x-1.3+b*.32,.86+f*1.35+h/2,-6.05,.01)}}});
  /* la escalera de la derecha, y el reloj de pie y el sillón de la izquierda */for(let i=0;i<8;i++)C.pz(d,C.tx('tabla',C.caja(2.6,.4,.8)),0x8a5a36,11.8,.2+i*.4,-4+i*.8,.02);for(let i=0;i<8;i++)C.pz(d,C.cil(.06,.06,1.2,6),0xd9a066,10.6,.8+i*.4,-4+i*.8,.012);{const b=C.pz(d,C.cil(.08,.08,7.2,8),0xb5652e,10.6,2.6,-1.2,.015);b.rotation.x=-1.11}
  C.pz(d,C.caja(1.1,4,.8),0x5a3a2a,-12,2,-1.6,.03);C.pz(d,C.cil(.42,.42,.1,18),0xfff6dc,-12,3.2,-1.15,.02).rotation.x=Math.PI/2;C.pz(d,C.caja(1.3,.4,1),0x3a2414,-12,4.2,-1.6,.02);
  C.pz(d,C.caja(2.6,1,1.4),0x2a8a7a,-11.6,.5,2.4,.03);C.pz(d,C.caja(2.6,1.5,.4),0x2a8a7a,-11.6,1.2,1.85,.03);[-1,1].forEach(s=>C.pz(d,C.caja(.4,1.2,1.4),0x247a6c,-11.6+s*1.3,.8,2.4,.03));
  /* cuadros en la pared con caras sonrientes */[[-2.8,7.4,0xffc98a],[2.8,7.4,0x9fd8ff]].forEach(([x,y,c])=>{C.pz(d,C.caja(1.8,2.2,.15),0xf0b428,x,y,-6.95,.02);C.pz(d,C.caja(1.4,1.8,.17),c,x,y,-6.92,0);C.pz(d,C.bola(.4,12),0xf4f1ff,x,y+.1,-6.85,.015).scale.z=.3});
  /* la lámpara de velas del techo */{C.pz(d,C.toro(1.4,.08),0xf0b428,0,8.6,-1,.015).rotation.x=Math.PI/2;C.pz(d,C.cil(.04,.04,2.4,6),0x3a2414,0,9.8,-1,0);for(let i=0;i<8;i++){const w=i*.785;C.pz(d,C.cil(.07,.07,.4,8),0xfff6dc,Math.cos(w)*1.4,8.85,-1+Math.sin(w)*1.4,.01);C.pz(d,C.bola(.08,6),0xffc040,Math.cos(w)*1.4,9.12,-1+Math.sin(w)*1.4,0)}}
  /* calabazas que sonríen, una alfombra y la máquina */[[-8.5,4.5],[8.6,4.2],[-4.4,-5.6],[4.6,-5.7]].forEach(([x,z],i)=>{C.pz(d,C.bola(.5,12),0xf08a24,x,.45,z,.025).scale.y=.8;C.pz(d,C.cil(.06,.08,.3,6),0x3f6a2a,x,.9,z,.01)});
  C.pz(d,C.cil(4.4,4.4,.04,32),0x8a2f4a,0,.02,0,0,false);C.pz(d,C.cil(3.9,3.9,.05,32),0xc8a040,0,.03,0,0,false);
  const ma=C.G3();C.pz(ma,C.caja(2.4,1,1.6),0xd4572c,0,.6,0,.04);[-1,1].forEach(s=>[-1,1].forEach(t=>{C.pz(ma,C.cil(.28,.28,.16,14),0x2a2a34,s*.95,.28,t*.82,.02).rotation.x=Math.PI/2}));
  C.pz(ma,C.cil(1.02,1.02,.24,24),0xf0b428,0,1.18,0,.03);C.pz(ma,C.cil(1.02,1.02,.24,24),0xf0b428,0,3.2,0,.03);C.pz(ma,C.cono(1.35,1.1,24),0xb8c0cc,0,3.85,0,.04).rotation.x=Math.PI;
  [-1,1].forEach(s=>{C.pz(ma,C.cil(.09,.09,2.3,8),0xf0b428,s*1.02,2.2,0,.02)});C.pz(ma,C.cil(.03,.03,1,6),0x3a3a44,.6,4.6,-.2,0);
  C.pz(ma,C.cil(.32,.32,.1,16),0xfff6dc,0,.62,.82,.015).rotation.x=Math.PI/2;
  const M=Escena3D.funde(ma);e.add(M);const fr=new T.Mesh(new T.CylinderGeometry(.96,.96,1.8,24,1,true),new T.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.28,depthWrite:false}));fr.position.y=2.2;e.add(fr);
  const bom=new T.Mesh(new T.SphereGeometry(.14,10,8),new T.MeshBasicMaterial({color:0xff4a35}));bom.position.set(.6,5.15,-.2);e.add(bom);
  const ag=new T.Mesh(new T.BoxGeometry(.05,.24,.03),new T.MeshBasicMaterial({color:0x1b120c}));ag.geometry.translate(0,.1,0);ag.position.set(0,.62,.89);e.add(ag);
  e.add(Escena3D.funde(d));
  const vel=new T.PointLight(0xffc27a,22,16,1.4);vel.position.set(0,8.4,-1);e.add(vel);const hemi=e.children.find(o=>o.isHemisphereLight);
  /* los cazados dan vueltas dentro del frasco */const tarro=Array.from({length:24},(_,i)=>{const f=fantasma('n');f.scale.setScalar(.26);f.visible=false;e.add(f);return f});
  return{...A,fr,bom,ag,vel,hemi,tarro,cam:A.cam}}
 function monta(l){
  const n=l.length,A=sala(n),{e,T}=A,k=n>8?.72:n>5?.82:.9;
  const gen=l.map((id,j)=>{const[x,z]=sitioJ(j,n),q=Fiesta.gente(id,k),o=new T.Group(),co=Fiesta.color(G.j[id].c),ap=aparato(co);ap.position.set(.38*k/.9,1.28*k/.9,.42);o.add(q.g,ap);o.position.set(x,0,z);e.add(o);
   const r=rayo(T,co),fg=new T.Group(),tr=new T.Group(),cps=[0,1,2].map(()=>{const c=new T.Group();e.add(c);return c}),fl=letrero(T,'¡Flup!','#ffd94a');e.add(r,fg,tr,fl);
   return{id,j,q:q.q,o,ap,r,fg,tr,cps,fl,x,z,k:'',tk:'',ff:'',pos:new T.Vector3(x,3,z+2),fx:0,ft:-9,et:-9,ru:0}});
  const cuenta=letrero(T,'','#ffd94a');cuenta.scale.set(4.4,1.4,1);cuenta.position.set(0,5.4,1);e.add(cuenta);const big=[0,1].map(i=>{const f=propio(fantasma(i?'R':'G'));f.scale.setScalar(i?1.9:2.1);f.visible=false;e.add(f);return f});
  return{...A,gen,n,big,cuenta,bp:[new T.Vector3(),new T.Vector3()],luz:1,rayoT:-9}}
 const ojo=(m,t,dt,fin)=>{const r=fin?Math.sin(t*.25)*2.5:0;Fiesta.acerca(m.cam,m,r,5.2,15.2,0,2.6,0,dt*2.5)};
 let nTar=0;
 function tres(d){
  const l=Fiesta.quienes(),n=l.length,m=Fiesta.levanta('fantasmas'+G.k+Fiesta.firma(l),()=>monta(l));arranca();
  Fiesta.pon(d,ID,m,(t0,dt)=>{
   sonidos();marcador();const D=G.d,g=guion(D),fin=G.fase==='reveal',t=fin?1e9:seg(),C=fin?null:F.comun(g,t),T=m.T,pr=fin?Fiesta.primero(D)[0]:'';
   /* el apagón del rey: se va la luz y caen rayos */const rey=!!C&&C.i===1&&!co()[1],ra=rey&&(t-F.REY[0]<.35||((t-F.REY[0])%6.5)<.18);if(ra&&t0-m.rayoT>1){m.rayoT=t0;if(!quieto())hit(0,.7,1.6,110)}
   const flash=quieto()?0:Math.max(0,1-(t0-m.rayoT)*5);m.luz+=((rey?.13:1)-m.luz)*Math.min(1,dt*3);m.hemi.intensity=1.6*m.luz+flash*3;m.sol.intensity=2*m.luz+flash*2;m.vel.intensity=22*(rey?.5+Math.sin(t0*13)*.15:1);m.e.background.setHex(flash>.3?0xc8c8ff:rey?0x0c0a1a:0x2b2452);
   m.bom.visible=Math.sin(t0*6)>0;m.ag.rotation.z=Math.sin(t0*.9)*.8;
   const V3=(a,b,c)=>new T.Vector3(a,b,c),GS=m.n>8?.75:.95;let caz=0;
   m.gen.forEach(p=>{const o=de(p.id),k=o.f==='co'?'':g.f[o.i]?g.f[o.i][0]:'n',ya=t0;caz+=cuantos(p.id);
    if(k&&k!==p.k){p.fg.clear();p.fg.add(fantasma(k));p.k=k;p.cps.forEach(c=>{c.clear();c.add(propio(fantasma('p')))})}
    if(o.f!==p.ff){if(o.f==='flup'){p.ft=ya;p.fp=p.pos.clone();if(!fin)flup()}if(p.ff==='lleva'&&o.f==='busca'||p.ff==='lucha'&&o.f==='busca')p.et=ya;p.ff=o.f}
    let mira=null,ve=false,ra2=null;const[hx,hy,hz]=hueco(p.j,m.n);
    if(fin){p.fg.visible=false;p.r.visible=false}
    else if(o.f==='busca'||o.f==='nuevo'||o.f==='listo'){const[x,y,z]=aTele(o.gy,o.gp,3);mira=V3(x,y,z);ve=o.f==='busca'&&Math.abs(o.gy)<HA+1;if(ve)p.pos.lerp(mira,Math.min(1,dt*8))}
    else if(o.f==='lleva'){const[x,y,z]=aTele(o.gy,o.gp,1.4);mira=V3(x,y,z);p.pos.lerp(mira,Math.min(1,dt*10));ve=true;ra2=p.pos}
    else if(o.f==='lucha'){const w=F.DIR[o.u],s=(1-o.h)*.7,c=V3(hx+w[0]*s+Math.sin(t0*31)*o.e*.12,hy+w[1]*s,hz);c.lerp(V3(...FUN),o.pr*.55);p.pos.lerp(c,Math.min(1,dt*9));mira=p.pos;ve=true;ra2=p.pos;p.fg.scale.setScalar(GS*(1-o.pr*.35));p.fg.rotation.z=Math.sin(t0*14)*.25*(1-o.h)}
    else if(o.f==='parte'){mira=V3(hx,hy,hz);p.pos.lerp(mira,Math.min(1,dt*8));ra2=V3(hx+Math.sin(t0*1.3),hy,hz)}
    else if(o.f==='trasto'){/* se ve entrar por el borde, para que todos se rían */const[x,y,z]=aTele(o.y,o.p,-1.6);mira=V3(x,y,z);ra2=mira;if(p.tk!==o.tq){p.tr.clear();if(o.tq)p.tr.add(hazTrasto(o.tq));p.tk=o.tq}p.tr.position.copy(mira);p.tr.rotation.set(Math.sin(t0*9)*.4,t0*3,0)}
    else if(o.f==='co'){const b=m.bp[o.ci];mira=b;if(o.cf==='tira'&&C&&C.ve)ra2=b}
    if(o.f==='flup'){const u=Math.min(1,(ya-p.ft)/.45);if(p.fp)p.pos.copy(p.fp).lerp(V3(...FUN),u);ve=u<1;p.fg.scale.setScalar(GS*(1-u*.8));p.fg.rotation.y+=dt*20}
    else if(o.f!=='lucha'){p.fg.scale.setScalar(GS);p.fg.rotation.set(0,k==='g'?t0*3:Math.sin(t0*1.7)*.3,0)}
    p.fg.visible=ve&&!fin;p.fg.position.copy(p.pos);if(p.fg.visible&&o.f!=='flup')p.fg.position.y+=Math.sin(t0*2.2+p.j)*.15;
    p.tr.visible=o.f==='trasto'&&!fin;p.cps.forEach((c,j)=>{c.visible=o.f==='parte'&&!!(o.vi>>j&1)&&!fin;if(c.visible)opaca(c,j===(g.f[o.i]||[])[4]?1:.38);c.position.set(hx+(j-1)*1.15+Math.sin(t0*2+j)*.12,hy+.3+Math.cos(t0*1.7+j)*.12,hz);c.scale.setScalar(.6)});
    p.fl.visible=!fin&&ya-p.ft<.9;if(p.fl.visible){p.fl.position.set(FUN[0]+(p.j%2?1:-1)*.8,FUN[1]+.9+(ya-p.ft),1.2);p.fl.material.opacity=1-(ya-p.ft)/.9}
    /* el muñeco señala adonde está su fantasma, y tiene el rayo encendido mientras lo lleva */
    const want=mira?Math.atan2(mira.x-p.x,Math.max(.4,mira.z-p.z)):0;p.ru+=(lim(want,-1.3,1.3)-p.ru)*Math.min(1,dt*6);p.o.rotation.y=p.ru;
    const ges=fin?pr===p.id?'salta':'quieto':ya-p.ft<1.2?'salta':ya-p.et<1.4?'triste':'quieto';p.q.vive(t0+p.j,ges,p.ru);p.ap.rotation.x=mira?-lim(Math.atan2(mira.y-1.3,Math.hypot(mira.x-p.x,mira.z-p.z)),-.5,.9):0;
    if(ra2){p.o.updateMatrixWorld(true);const a=V3(0,0,.55).applyMatrix4(p.ap.matrixWorld);tiende(T,p.r,a,ra2,t0)}else p.r.visible=false});
   /* los grandes */
   m.big.forEach((b,i)=>{const on=!!C&&C.i===i&&!co()[i];if(on){const tir=m.gen.some(p=>{const o=de(p.id);return o.f==='co'&&o.cf==='tira'&&o.ci===i}),[x,y0,z]=aTele(C.y,C.p,tir?-1.2:2.5),y=lim(y0,2.2,4.6),q=(G.d.pr||[0,0])[i];m.bp[i].lerp(V3(x,y,z).lerp(V3(...FUN),q*.6),Math.min(1,dt*4));b.position.copy(m.bp[i]);b.position.y+=Math.sin(t0*1.6)*.2;b.rotation.y=Math.sin(t0)*.3;b.scale.setScalar((i?1.9:2.1)*(1-q*.3));const a0=b.userData.a||0;b.userData.a=C.ve?Math.min(1,a0+dt*3):Math.max(0,a0-dt*3);opaca(b,b.userData.a);b.visible=b.userData.a>.02}else b.visible=false});
   /* el frasco se va llenando; al final se cuentan uno a uno */let nv=Math.min(24,caz);if(fin){if(!m.rv)m.rv=t0;const k=quieto()?caz:Math.max(0,Math.min(caz,Math.floor((t0-m.rv-.5)*Math.max(7,caz/3))));if(k!==m.cu){if(!quieto()&&k)tone(440+Math.min(k,30)*25,.06,'triangle',.1);m.cu=k;rotula(m.cuenta,k+(k===1?' fantasma':' fantasmas'))}m.cuenta.visible=k>0;nv=Math.min(24,k)}else m.cuenta.visible=false;m.tarro.forEach((f,i)=>{f.visible=i<nv;if(i<nv){const w=t0*(.8+i%3*.2)+i*1.7,r=.25+(i%4)*.15;f.position.set(Math.cos(w)*r,1.5+(i%6)*.24+Math.sin(t0*2+i)*.08,Math.sin(w)*r);f.rotation.y=-w}});m.fr.material.opacity=.28+(nTar!==nv?.25:0);nTar=nv;
   const w=fin&&m.gen.find(p=>p.id===pr);if(w&&!quieto()&&t0-m.rv>1.2)Fiesta.acerca(m.cam,m,w.x*.45,4.6,12.6,w.x*.55,2.3,w.z,dt*1.4);else ojo(m,t0,dt,fin)})}

 /* ---- sin 3D: lo mismo dibujado de frente ---- */
 function plano(c,w,a){
  sonidos();marcador();arranca();const D=G.d,g=guion(D),fin=G.fase==='reveal',t=fin?1e9:seg(),C=fin?null:F.comun(g,t),l=Fiesta.quienes(),n=l.length,rey=!!C&&C.i===1&&!co()[1],u=Math.min(w/23,a/8.6),X=x=>w/2+x*u,Y=y=>a-.6*u-y*u,T0=performance.now()/1000;
  c.fillStyle=rey?'#231c40':'#4a3c86';c.fillRect(0,0,w,a);c.fillStyle='#6a4a36';c.fillRect(0,Y(1.2),w,a);[-1,1].forEach(s=>{c.fillStyle='#24345e';c.fillRect(X(s*6.2-1.8),Y(8),3.6*u,5.4*u);c.strokeStyle='#5a3a2a';c.lineWidth=.2*u;c.strokeRect(X(s*6.2-1.8),Y(8),3.6*u,5.4*u)});c.fillStyle='#fff3c4';c.beginPath();c.arc(X(-5.6),Y(7),.7*u,0,7);c.fill();/* librerías con libros de colores */[-1,1].forEach(s=>{const x=s*9.6;c.fillStyle='#6a3f22';c.fillRect(X(x-1.5),Y(7.4),3*u,6.2*u);for(let f=0;f<4;f++)for(let b=0;b<7;b++){c.fillStyle=['#c8281c','#1f6f78','#e08a1e','#7a3b6b','#2f8a3e','#f0b428'][(b+f*2)%6];c.fillRect(X(x-1.3+b*.38),Y(2.2+f*1.35),.3*u,1*u)}});
  /* la máquina */c.lineWidth=Math.max(2,u*.08);c.strokeStyle='#1b120c';c.fillStyle='#d4572c';c.fillRect(X(-1.2),Y(1.6),2.4*u,1.2*u);c.strokeRect(X(-1.2),Y(1.6),2.4*u,1.2*u);c.fillStyle='#bfeeff';c.fillRect(X(-.95),Y(3.3),1.9*u,1.7*u);c.strokeRect(X(-.95),Y(3.3),1.9*u,1.7*u);c.fillStyle='#b8c0cc';c.beginPath();c.moveTo(X(-1.4),Y(4.6));c.lineTo(X(1.4),Y(4.6));c.lineTo(X(.5),Y(3.3));c.lineTo(X(-.5),Y(3.3));c.closePath();c.fill();c.stroke();
  const caz=l.reduce((s,i)=>s+cuantos(i),0);for(let i=0;i<Math.min(18,caz);i++)bicho(c,'n',X(Math.cos(T0+i*1.7)*.6),Y(1.9+(i%6)*.22),u*.22);
  l.forEach((id,j)=>{const o=de(id),[x0]=sitioJ(j,n),[hx,hy]=hueco(j,n),k=o.f==='co'?'':(g.f[o.i]||['n'])[0],co=G.j[id].c;let gx=null,gy=null,rx=null;
   if(o.f==='busca'&&Math.abs(o.gy)<HA+1){[gx,gy]=aTele(o.gy,o.gp,0)}else if(o.f==='lleva'){[gx,gy]=aTele(o.gy,o.gp,.5);rx=1}else if(o.f==='lucha'){const v=[[1,0],[-1,0],[0,1],[0,-1]][o.u],s=(1-o.h)*.7;gx=hx+v[0]*s+(FUN[0]-hx)*o.pr*.55;gy=hy+v[1]*s+(FUN[1]-hy)*o.pr*.55;rx=1}else if(o.f==='parte'){for(let q=0;q<3;q++)if(o.vi>>q&1)bicho(c,'p',X(hx+(q-1)*1.15),Y(hy+.3),u*.55,q===(g.f[o.i]||[])[4]?1:.4)}
   if(o.f==='co'&&o.cf==='tira'&&C&&C.ve){const[bx,by]=aTele(C.y,C.p,-.6);c.strokeStyle=co;c.lineWidth=u*.12;c.beginPath();c.moveTo(X(x0),Y(2.2));c.lineTo(X(bx),Y(by));c.stroke()}
   if(rx&&!fin){c.strokeStyle=co;c.lineWidth=u*.14;c.beginPath();c.moveTo(X(x0),Y(2.2));c.lineTo(X(gx),Y(gy));c.stroke()}
   if(gx!==null&&!fin)bicho(c,k,X(gx),Y(gy+Math.sin(T0*2+j)*.12),u*.7*(1-o.pr*.3));
   /* el muñeco, con la cabeza de su color */c.fillStyle=co;c.strokeStyle='#1b120c';c.lineWidth=Math.max(2,u*.07);c.beginPath();c.roundRect?c.roundRect(X(x0-.45),Y(2),.9*u,1.4*u,.3*u):c.rect(X(x0-.45),Y(2),.9*u,1.4*u);c.fill();c.stroke();c.fillStyle='#f6d2b0';c.beginPath();c.arc(X(x0),Y(2.5),.42*u,0,7);c.fill();c.stroke();
   const pr=fin&&Fiesta.primero(D)[0]===id;if(pr){c.fillStyle='#ffd94a';c.beginPath();c.arc(X(x0),Y(3.2),.2*u,0,7);c.fill();c.stroke()}});
  if(C&&!co()[C.i]&&C.ve){const q=(D.pr||[0,0])[C.i],[x,y]=aTele(C.y,C.p,-.6);bicho(c,C.i?'R':'G',X(x+(FUN[0]-x)*q*.6),Y(y+(FUN[1]-y)*q*.6),u*1.6)}}
 /* un fantasma en lienzo: también lo usa el móvil */
 function bicho(c,k,x,y,r,a=1){c.save();c.globalAlpha=a;c.translate(x,y);const g=k==='G'?1.3:1;c.lineWidth=Math.max(2,r*.07);c.strokeStyle='#1b120c';c.fillStyle=hex(k);c.beginPath();c.moveTo(-.62*r*g,.2*r);c.quadraticCurveTo(-.62*r*g,-1*r,0,-1*r);c.quadraticCurveTo(.62*r*g,-1*r,.62*r*g,.2*r);for(let i=0;i<4;i++){const x0=.62*r*g-(i+.5)*.31*r*g;c.quadraticCurveTo(x0+.08*r,.48*r,x0,.25*r)}c.quadraticCurveTo(-.62*r*g,.48*r,-.62*r*g,.2*r);c.closePath();c.fill();c.stroke();
  c.fillStyle='#1b120c';[-1,1].forEach(s=>{c.beginPath();c.ellipse(s*.2*r*g,-.5*r,.08*r,.12*r,0,0,7);c.fill()});c.fillStyle='#6a2030';c.beginPath();c.ellipse(0,-.25*r,.07*r,.09*r,0,0,7);c.fill();c.fillStyle='#ff9fb880';[-1,1].forEach(s=>{c.beginPath();c.arc(s*.36*r*g,-.3*r,.08*r,0,7);c.fill()});
  if(k==='R'){c.fillStyle='#f0b428';c.beginPath();c.moveTo(-.35*r,-.95*r);for(let i=0;i<5;i++){c.lineTo(-.35*r+(i+.5)*.14*r,-1.3*r);c.lineTo(-.35*r+(i+1)*.14*r,-1.05*r)}c.lineTo(.35*r,-.95*r);c.closePath();c.fill();c.stroke()}
  if(k==='t'){c.fillStyle='#e0402f';c.beginPath();c.moveTo(-.2*r,-.95*r);c.lineTo(0,-1.45*r);c.lineTo(.2*r,-.95*r);c.closePath();c.fill();c.stroke()}
  if(k==='l'){c.fillStyle='#a6713b';c.beginPath();c.arc(.75*r,-.1*r,.3*r,0,7);c.fill();c.stroke()}c.restore()}

 /* ---- avisos y marcador ---- */
 let son='',uf=0;const flup=()=>{const t=performance.now();if(t-uf<130)return;uf=t;tone(330,.08,'sine',.12);tone(990,.14,'sine',.12,.06)};
 function sonidos(){if(!va()||G.pausa)return;const t=seg(),C=F.comun(guion(G.d),t),u=t<F.LISTO?'a'+Math.max(1,Math.ceil(F.LISTO-t)):t>F.TOTAL-10&&t<F.TOTAL-7.5?'q':cazado&&performance.now()-cazado[1]<2500?'z'+cazado[0]:C&&!co()[C.i]?'c'+C.i:'j',k=G.k+u;if(k===son)return;const antes=son;son=k;const e=$('fan'),r=$('far');
  if(e){e.textContent=u[0]==='a'?u[1]:'';e.hidden=u[0]!=='a'}if(r){const x={a1:'¡Apuntad a la tele!',a2:'¡Apuntad a la tele!',a3:'¡Apuntad a la tele!',c0:'¡El gordo! Tirad entre varios',c1:'¡El rey! Tirad juntos',z0:'¡Gordo cazado!',z1:'¡Rey cazado!',q:'¡Quedan 10 segundos!'}[u]||'';r.textContent=x;r.hidden=!x}
  if(!antes.startsWith(G.k))return;if(u[0]==='a')tone(392,.12,'triangle',.18);else if(u==='c0'){tone(196,.3,'square',.1);tone(147,.5,'square',.1,.25)}else if(u==='c1'){hit(0,.8,1.8,90);[262,233,208].forEach((f,i)=>tone(f,.35,'square',.08,.4+i*.3))}else if(u[0]==='z')[523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',.18,i*.1));else if(u==='q')[880,880].forEach((f,i)=>tone(f,.1,'square',.1,i*.18));else if(u==='j')tone(784,.3,'triangle',.2)}
 let tM=0;function marcador(){const t=performance.now();if(t-tM<200)return;tM=t;const l=Fiesta.quienes(),o=l.slice().sort((a,b)=>pts(b)-pts(a));document.querySelectorAll('[data-fa]').forEach(e=>{const i=e.dataset.fa;if(!l.includes(i))return;e.style.order=o.indexOf(i);const x=String(pts(i));if(e.lastElementChild.textContent!==x){e.lastElementChild.textContent=x;e.classList.remove('sube');void e.offsetWidth;e.classList.add('sube')}})}
 function tele(){mira();arranca();const l=Fiesta.quienes();return Fiesta.pantalla(ID,`<h2>${rondas()>1?`Caza ${G.ronda} de ${rondas()}`:'¡A cazar!'}</h2>${Fiesta.lista1(l,i=>`<div data-fa="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><span>0</span></div>`)}${l.length>6?'':'<p class="gfg">Cada uno busca los suyos por la habitación. Los grandes, entre varios.</p>'}`,'<b class="pdn" id="fan" hidden></b><p class="far" id="far" role="status" hidden></p>')}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>dicho(i)));

 /* ================= MÓVIL ================= */
 const FOV=64,yoF={k:'',s:null,n:0,c:Math.random().toString(36).slice(2,8),q:{},y:0,p:0,y0:0,p0:null,pc:0,b:0,dedo:0,ed:0,ei:0,dic:'',dt:0,d:null,bip:0,vi:0,ult:0,pau:0},lado=()=>[...String(M&&M.id||'')].reduce((a,c)=>a+c.charCodeAt(0),0)%2?-1:1;
 const memoria=()=>{if(yoF.k===E.k)return;Object.assign(yoF,{k:E.k,s:F.crea(lado()),n:0,ed:0,ei:0,dic:'',d:null,ya:0,ini:performance.now(),dedo:0,b:0,hz:0,cen:0,pcN:0,mv:0});
  /* si se recarga la página a medias, se sigue con lo que había; el fantasma que llevaba, vuelve a salir */try{const o=JSON.parse(memo(ID));if(o&&o.k===E.k&&o.s&&F.lee(o.s)){Object.assign(yoF.s,o.s);if(!/^(busca|co|listo)$/.test(yoF.s.f)){yoF.s.f='nuevo';yoF.s.tn=yoF.s.t}yoF.ya=1}}catch(e){}};
 const centra=()=>{yoF.y0=yoF.q.y||0;yoF.p0=yoF.pc;yoF.y=0;yoF.p=0;yoF.cen=0},
  /* centrar en cuanto haya medidas nuevas, y no antes de 1,5 s: da tiempo a apuntar a la tele */luego=()=>{yoF.cen=performance.now()+1500;yoF.pcN=0;dice('Apunta a la tele','')};
 const estado=s=>({f:s.f,i:s.i,y:+s.ay.toFixed(1),p:+s.ap.toFixed(1),gy:+s.gy.toFixed(1),gp:+s.gp.toFixed(1),h:+s.h.toFixed(2),u:s.f==='lucha'?F.DIR.indexOf(F.tira(s,yoF.g)):0,pr:+s.pr.toFixed(2),e:+s.e.toFixed(2),z:s.z,r:s.r.map(x=>+x.toFixed(2)),cf:s.cf,ci:s.ci,tq:s.tq,vi:s.vi});
 const dice=(t,c='')=>{yoF.dic=t;yoF.dc=c;yoF.dt=performance.now()};
 const okM=()=>{const c=E.d.co||{},o={};[0,1].forEach(i=>{if(Array.isArray(c[i]))o[i]=c[i]});return o};
 /* lo que pasa se oye y se nota en la mano al momento, sin esperar a la tele */
 function pasa(o,s){
  if(o.centra){if(yoF.pcN||yoF.dedo||!Meneo.va())centra();else yoF.cen=performance.now();dice('¡A cazar!','bien');tone(660,.1,'triangle',.18);tone(880,.14,'triangle',.18,.1)}
  if(o.sale&&s.i)tone(520,.08,'sine',.08);
  if(o.engancha){tone(240,.08,'sawtooth',.14);tone(480,.2,'sawtooth',.1,.05);vibra(50);dice(o.engancha==='G'||o.engancha==='R'?'¡Tirad todos!':'¡Enganchado! Tráelo a la tele','bien')}
  if(o.trasto){hit(0,.3,.15,700);tone(300,.25,'triangle',.14);tone(200,.3,'triangle',.12,.15);vibra([30,40,30]);dice('¡Uy! Era '+NOMBRE[o.trasto],'mal')}
  if(o.pantalla){[523,784].forEach((f,i)=>tone(f,.1,'triangle',.16,i*.07));vibra(40);dice(s.f==='parte'?'¡Se parte! ¿Cuál es el bueno?':'¡En la tele! Tira al revés','oro')}
  if(o.tiron){vibra(30);tone(150,.12,'sawtooth',.1)}
  if(o.escapa){tone(500,.15,'sine',.12);tone(300,.3,'sine',.12,.12);vibra([80,40,80]);dice('¡Se ha escapado!','mal')}
  if(o.copia){hit(0,.25,.2,1200);dice('Era una copia','mal');vibra(30)}
  if(o.bien){vibra(40);dice('¡Ese era!','oro')}
  if(o.huye){tone(400,.4,'sine',.1);dice('Se ha ido con su saco','mal')}
  if(o.flup){[392,523,659,784,1047].forEach((f,i)=>tone(f,.1,'triangle',.18,i*.05));vibra([20,30,20,30,90]);dice('¡Flup! +'+F.VALE[o.flup],'oro')}
  if(o.comun){vibra([60,60,60]);tone(196,.3,'square',.1);dice(o.comun==='R'?'¡El rey! Buscadlo entre todos':'¡El gordo! Buscadlo entre todos','oro')}
  if(o.finco){if(o.finco>0&&(okM()[s.ci]||[]).includes(M.id)){[523,659,784,1047].forEach((f,i)=>tone(f,.14,'triangle',.18,i*.08));vibra([40,40,120]);dice('¡Cazado entre todos! +'+F.VALE[s.ci?'R':'G'],'oro')}else dice(o.finco>0?'¡Lo han cazado!':'¡Se ha ido!','')}
  if(o.esfuma)dice('¡Se ha esfumado!','mal');
  if('d'in o)yoF.d=o.d}
 /* el detector: pita más rápido cuanto más cerca, y suena la alarma al tenerlo */
 function detector(s){const t=performance.now(),d=yoF.d;if(d===null||!/^(busca|co|parte)$/.test(s.f)||s.f==='co'&&s.cf!=='busca'){yoF.d=null;if(s.f==='lucha'||s.f==='co'&&s.cf==='tira'){if(t-yoF.bip>170){yoF.bip=t;tone(170+Math.max(0,s.h)*260,.15,'sawtooth',.05);if(s.h<0)vibra(25)}}return}
  const cerca=d<F.RADIO,cada=cerca?85:d<30?120+(d-F.RADIO)*12:Math.min(1300,350+(d-30)*9);if(t-yoF.bip<cada)return;yoF.bip=t;if(cerca){tone(1320,.06,'square',.1);if(t-yoF.vi>170){yoF.vi=t;vibra(45)}}else{tone(Math.max(440,1100-d*6),.05,'sine',.12);if(d<40)vibra(12)}}
 let cuM=0;
 function corre(){
  cancelAnimationFrame(cuM);const f=()=>{
   const c=$('fac');if(!c||!Compas.mio(ID)||env)return;memoria();const g=guion(E.d),s=yoF.s;yoF.g=g;
   const mv=Meneo.va();if(mv&&!yoF.mv){yoF.ini=performance.now();yoF.hz=0;if(s.t>F.LISTO)luego()}yoF.mv=mv;if(yoF.cen&&performance.now()>yoF.cen&&(yoF.pcN||yoF.dedo||!mv))centra();
   if(E.pau){yoF.pau=1}else{if(yoF.pau||yoF.ya){yoF.pau=0;yoF.ya=0;yoF.hz=0;yoF.ini=performance.now();luego()}const t=Math.min(F.TOTAL,(Compas.movil()-CUENTA)/1000);
    /* si la pestaña se ha dormido, no se juega de golpe lo perdido: se sigue desde ahora con otro fantasma */if(t-s.t>1.2){s.t=t-.02;if(!/^(busca|co|listo)$/.test(s.f)){s.f='nuevo';s.tn=s.t}}
    /* sin giróscopo no se puede apuntar: al dedo */if(Meneo.va()&&!yoF.dedo&&!yoF.hz&&performance.now()-yoF.ini>1800){yoF.dedo=1;toast('Este móvil no sabe girar: arrastra el dedo para mirar');pintarM();return}
    const ok=okM();while(s.t+F.DT<=t){const bot=window.faBot,inp=bot?bot(s,g):{y:yoF.y,p:yoF.p,b:yoF.b};pasa(F.paso(s,g,inp,ok),s)}
    detector(s);const pn=performance.now();if(pn-yoF.ed>60){yoF.ed=pn;const m={t:'fie',id:M.id,k:E.k,c:yoF.c,n:++yoF.n,...estado(s)};Directo.alTele(m);if(pn-yoF.ei>(Directo.va()?900:230)&&redM){yoF.ei=pn;redM.decir(m);memo(ID,JSON.stringify({k:E.k,s}))}}
    if(s.t>=F.TOTAL-.05){manda({z:s.z,r:s.r.map(x=>+x.toFixed(2))});return}}
   pinta(c,s,g);cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 /* adónde mira el móvil: la guiñada se suma en cada medida; el cabeceo sale de la gravedad */
 function sigue(m){const e=m.s.l.at(-1);if(!m.s.up)return;yoF.pc=F.cabeceo(m.s.up);yoF.pcN=(yoF.pcN||0)+1;if(yoF.p0===null)yoF.p0=yoF.pc;if(e&&e!==yoF.ult){yoF.ult=e;yoF.hz=1;F.guina(yoF.q,e[0],e[4],Math.hypot(e[1],e[2],e[3]))}if(yoF.dedo)return;yoF.y=(yoF.q.y||0)-yoF.y0;let d=yoF.pc-yoF.p0;if(d>180)d-=360;if(d<-180)d+=360;yoF.p=lim(d,-50,75)}
 /* en la pantalla del móvil: x = (grados - adónde mira) × K */
 const sitio=(s,g)=>{if(s.f==='co'){const C=F.comun(g,s.t);return C&&C.ve?[C.y,C.p,C.k]:null}if(/^(busca|lleva|lucha|flup)$/.test(s.f))return[s.gy,s.gp,(g.f[s.i]||['n'])[0]];return null};
 let mm=null;
 async function tresM(){
  const d=$('faw'),k=E.k;if(!d||!Escena3D.puede())return;try{await Escena3D.carga()}catch(e){return}if(!d.isConnected||E.k!==k)return;Escena3D.siFalla(()=>{mm=null});if(mm&&mm.k!==k){Escena3D.libera(mm.e);mm=null}
  if(!mm){const T=Escena3D.T,C=Cosas3D,e=new T.Scene();e.background=new T.Color(0x15122b);e.add(new T.HemisphereLight(0x8f86c8,0x2a1c14,1.1));const cam=new T.PerspectiveCamera(50,.6,.05,60);cam.rotation.order='YXZ';cam.position.set(0,1.3,0);const lu=new T.PointLight(0xfff0c8,26,16,1.3);cam.add(lu);e.add(cam);
   const q=C.G3(),cas=(a,dist,y,o)=>{o.position.set(Math.sin(a*GR)*dist,y,-Math.cos(a*GR)*dist);o.rotation.y=-a*GR;q.add(o);return o};
   {const pa=new T.Mesh(new T.CylinderGeometry(9,9,7,40,1,true),Escena3D.mat(0x4b3f78,{side:T.BackSide}));pa.position.y=3.5;q.add(pa)}
   const su=new T.Mesh(new T.CircleGeometry(9,40),Escena3D.mat(0x6a4a36));su.rotation.x=-Math.PI/2;q.add(su);
   /* la tele, justo donde está la de verdad */{const o=C.G3();C.pz(o,C.caja(3.4,2,.2),0x1b1b22,0,0,0);C.pz(o,C.caja(3.1,1.75,.05),0x6fd3ff,0,0,.12,0);C.pz(o,C.caja(4,1.1,.8),0x6a3f22,0,-1.5,0);cas(0,8.4,1.9,o)}
   [-62,62].forEach(a=>{const o=C.G3();C.pz(o,C.caja(2.2,3.2,.1),0x24345e,0,0,0,0);C.pz(o,C.caja(2.4,.15,.2),0x5a3a2a,0,0,.05);C.pz(o,C.caja(.15,3.2,.2),0x5a3a2a,0,0,.05);C.pz(o,C.bola(.4,10),0xfff3c4,.5,.8,.1,0);cas(a,8.7,3,o)});
   [-115,115].forEach(a=>{const o=C.G3();C.pz(o,C.caja(3,5,1),0x6a3f22,0,0,0);for(let f=0;f<4;f++)for(let b=0;b<7;b++)C.pz(o,C.caja(.3,.7,.6),C.VIVOS[(b+f)%6],-1.05+b*.35,-1.7+f*1.2,.3,.01);cas(a,8.2,2.5,o)});
   {const o=C.G3();C.pz(o,C.caja(2,4,.2),0x8a5a36,0,0,0);C.pz(o,C.bola(.12,8),0xf0b428,.7,0,.15,0);cas(180,8.7,2,o)}
   {const o=C.G3();C.pz(o,C.caja(1,3.8,.8),0x5a3a2a,0,0,0);C.pz(o,C.cil(.4,.4,.1,16),0xfff6dc,0,1,.42,0).rotation.x=Math.PI/2;cas(35,8.2,1.9,o)}
   {const o=C.G3();C.pz(o,C.caja(3,1,1.4),0x2a8a7a,0,0,0);C.pz(o,C.caja(3,1.4,.4),0x2a8a7a,0,.6,-.55);cas(150,7.6,.5,o)}
   {const o=C.G3();C.pz(o,C.cil(.06,.06,1.6,6),0x3a2414,0,0,0);C.pz(o,C.cil(.35,.6,.7,14),0xf6d58a,0,.9,0);cas(-35,8,1.2,o)}
   e.add(Escena3D.funde(q));const fg=new T.Group(),cps=[0,1,2].map(()=>{const c=propio(fantasma('p'));c.scale.setScalar(.9);e.add(c);return c});e.add(fg);
   const tr=new T.Group();e.add(tr);mm={k,e,cam,fg,cps,tr,tk:'',tq:''};[...'ngpltGR'].forEach((x,i)=>{const b=fantasma(x);b.position.set(i-3,-6,0);b.scale.setScalar(.01);e.add(b)})}
  const m=mm,R=5.2,pos=(y,p,v)=>v.set(Math.sin(y*GR)*Math.cos(p*GR)*R,1.3+Math.sin(p*GR)*R,-Math.cos(y*GR)*Math.cos(p*GR)*R);
  if(!Escena3D.pon(d,m.e,m.cam,(t0,dt)=>{const s=yoF.s,A=d.clientHeight,W=d.clientWidth;if(!s||!W||E.k!==k)return;const g=guion(E.d),q=sitio(s,g),y=s.ay,p=s.ap;
   m.cam.aspect=W/A;m.cam.fov=2*Math.atan(Math.tan(FOV/2*GR)/m.cam.aspect)/GR;m.cam.updateProjectionMatrix();m.cam.rotation.set(p*GR,-y*GR,0);
   if(q){if(m.tk!==q[2]){m.fg.clear();m.fg.add(fantasma(q[2]));m.tk=q[2]}let[gy,gp]=q;if(s.f==='lucha'){gy=s.gy;gp=s.gp}pos(gy,gp,m.fg.position);m.fg.lookAt(m.cam.position);const u=s.f==='flup'?Math.max(0,1-(s.t-s.tf)*2):1;m.fg.scale.setScalar((q[2]==='G'||q[2]==='R'?1.5:1)*u);m.fg.position.y+=Math.sin(t0*2.2)*.12;m.fg.visible=u>.02}else m.fg.visible=false;
   /* el trasto enganchado, bailando en el rayo */m.tr.visible=s.f==='trasto'&&!!s.tq;if(m.tr.visible){if(m.tq!==s.tq){m.tr.clear();m.tr.add(hazTrasto(s.tq));m.tq=s.tq}pos(y,p-4,m.tr.position);m.tr.position.y-=.5;m.tr.rotation.set(Math.sin(t0*9)*.4,t0*2,Math.sin(t0*7)*.3);m.tr.scale.setScalar(1.3)}
   m.cps.forEach((c,j)=>{c.visible=s.f==='parte'&&!!(s.vi>>j&1);if(c.visible){const[a,b]=F.copia(s,j);pos(a,b,c.position);c.lookAt(m.cam.position);opaca(c,j===g.f[s.i][4]?1:.38)}})}))mm=null}
 const con3=()=>!!(mm&&mm.k===E.k&&Escena3D.hay()&&document.querySelector('#faw canvas.lienzo3d'));
 const flecha=(q,x,y,dx,dy,l,co)=>{const a=Math.atan2(dy,dx);q.save();q.translate(x,y);q.rotate(a);q.fillStyle=co;q.strokeStyle='#1b120c';q.lineWidth=5;q.beginPath();q.moveTo(l,0);q.lineTo(l*.35,-l*.42);q.lineTo(l*.35,-l*.16);q.lineTo(-l*.5,-l*.16);q.lineTo(-l*.5,l*.16);q.lineTo(l*.35,l*.16);q.lineTo(l*.35,l*.42);q.closePath();q.fill();q.stroke();q.restore()};
 const letra=(q,tx,x,y,px,co,al='center')=>{const f=getComputedStyle(document.body).getPropertyValue('--tit'),an=q.canvas.clientWidth*.92;q.font='400 '+px+'px '+f;const m=q.measureText(tx).width;/* lo largo, más pequeño, para que quepa */if(m>an){px=Math.max(12,px*an/m);q.font='400 '+px+'px '+f}q.textAlign=al;q.textBaseline='middle';q.lineWidth=Math.max(5,px/5);q.lineJoin='round';q.strokeStyle='#1b120c';q.strokeText(tx,x,y);q.fillStyle=co;q.fillText(tx,x,y)};
 function pinta(c,s,g){
  const x=Math.min(2,devicePixelRatio||1),W=c.clientWidth,A=c.clientHeight;if(!W)return;if(c.width!==Math.round(W*x)||c.height!==Math.round(A*x)){c.width=Math.round(W*x);c.height=Math.round(A*x)}const q=c.getContext('2d');q.setTransform(x,0,0,x,0,0);
  const z3=con3(),K=W/FOV,y=s.ay,p=s.ap,SX=a=>{let d=(a-y)%360;if(d>180)d-=360;if(d<-180)d+=360;return W/2+d*K},SY=b=>A/2-(b-p)*K,co=yo()?yo().c:'#ffd94a',T0=performance.now()/1000,u=sitio(s,g);
  if(z3)q.clearRect(0,0,W,A);else{q.fillStyle='#2a2350';q.fillRect(0,0,W,A);const su=SY(-14);q.fillStyle='#4a3428';q.fillRect(0,su,W,A);
   /* la habitación, pintada alrededor: la tele delante, ventanas, librerías y la puerta detrás */[[0,'#6fd3ff',46,26,8],[-62,'#24345e',30,44,16],[62,'#24345e',30,44,16],[-115,'#7a4a2a',40,60,4],[115,'#7a4a2a',40,60,4],[180,'#8a5a36',28,52,0],[35,'#5a3a2a',14,46,2],[150,'#2a8a7a',40,14,-12]].forEach(([a,c0,w,h,b])=>{const X=SX(a);if(X<-w*K||X>W+w*K)return;q.fillStyle=c0;q.strokeStyle='#1b120c';q.lineWidth=4;q.fillRect(X-w*K/2,SY(b+h/2),w*K,h*K);q.strokeRect(X-w*K/2,SY(b+h/2),w*K,h*K);if(a===0)letra(q,'TELE',X,SY(b),Math.max(14,K*7),'#fff6dc')})}
  if(u&&!z3){let[gy,gp]=u;const X=SX(gy),Y=SY(gp),f=s.f==='flup'?Math.max(0,1-(s.t-s.tf)*2):1;if(f>.02)bicho(q,u[2],X,Y+Math.sin(T0*2.2)*6,K*10*(u[2]==='G'||u[2]==='R'?1.5:1)*f)}
  if(s.f==='parte'&&!z3)for(let j=0;j<3;j++)if(s.vi>>j&1){const[a,b]=F.copia(s,j);/* las copias, medio transparentes: el de verdad es el sólido */bicho(q,'p',SX(a),SY(b),K*8,j===g.f[s.i][4]?1:.4)}
  /* la linterna: todo a oscuras menos donde apuntas; con el rayo encendido, más luz */
  const ra=s.bt>0&&s.f!=='trasto'||s.f==='lucha'||s.f==='lleva'||s.f==='co'&&s.cf==='tira',R0=Math.min(W,A)*(ra?.42:.34),lu=q.createRadialGradient(W/2,A/2,R0*.35,W/2,A/2,R0);lu.addColorStop(0,'rgba(8,6,20,0)');lu.addColorStop(1,'rgba(8,6,20,.9)');q.fillStyle=lu;q.fillRect(0,0,W,A);
  /* el rayo, de abajo hasta lo enganchado */if(ra||yoF.b){const tx=u&&(s.f==='lleva'||s.f==='lucha'||s.f==='co'&&s.cf==='tira')?[SX(u[0]),SY(u[1])]:[W/2,A/2];q.strokeStyle=co;q.globalAlpha=.85;q.lineCap='round';q.lineWidth=10+Math.sin(T0*40)*3;q.beginPath();q.moveTo(W/2,A+10);q.quadraticCurveTo(W/2+Math.sin(T0*13)*20,(A+tx[1])/2,tx[0],tx[1]);q.stroke();q.lineWidth=3;q.strokeStyle='#fffaf0';q.stroke();q.globalAlpha=1}
  if(s.f==='trasto'&&s.tq&&!z3)letra(q,NOMBRE[s.tq],W/2+Math.sin(T0*20)*6,A/2,34,'#ffc98a');
  /* qué hay que hacer ahora */
  if(s.f==='lleva'){const dx=-s.ay,dy=s.ap,l=Math.hypot(dx,dy);if(l>4)flecha(q,W/2,A*.62,dx,dy,42,'#ffd94a');letra(q,'¡A la tele!',W/2,A*.78,26,'#ffd94a')}
  if(s.f==='lucha'||s.f==='co'&&s.cf==='tira'){const v=s.f==='lucha'?F.tira(s,g):F.tiraCo(g,F.comun(g,s.t)||{i:0,t0:0},s.t);flecha(q,W/2,A*.62,-v[0],v[1],48,s.h>.2?'#b8f08a':'#ff8a6a');letra(q,s.f==='lucha'?'¡Tira al revés!':'¡Tirad juntos!',W/2,A*.8,26,s.h>.2?'#b8f08a':'#ff8a6a');
   const pr=s.f==='lucha'?s.pr:((E.d.pr||[0,0])[s.ci]||0);q.lineWidth=10;q.strokeStyle='#1b120c';q.beginPath();q.arc(W/2,A/2,R0*.62,-Math.PI/2,Math.PI*1.5);q.stroke();q.lineWidth=7;q.strokeStyle='#5fe07a';q.beginPath();q.arc(W/2,A/2,R0*.62,-Math.PI/2,-Math.PI/2+pr*Math.PI*2);q.stroke();if(s.f==='lucha'&&s.e>.05){q.strokeStyle='#ff4a35';q.beginPath();q.arc(W/2,A/2,R0*.72,-Math.PI/2,-Math.PI/2+s.e*Math.PI*2);q.stroke()}}
  if(s.f==='busca'&&s.t-s.ta>7&&u){/* pasado un rato, una ayuda */const dx=u[0]-s.ay,dy=u[1]-s.ap;if(Math.hypot(dx,dy)>FOV*.45){q.globalAlpha=.6;flecha(q,W/2+Math.sign(dx)*W*.32,A/2,dx,dy,30,'#fff6dc');q.globalAlpha=1}}
  /* el medidor del detector, arriba a la derecha */const dd=yoF.d===null?999:yoF.d;for(let i=0;i<5;i++){const on=dd<[90,60,38,22,F.RADIO][i];q.fillStyle=on?['#5fae4a','#9fd64a','#f0d040','#f0a030','#ff4a35'][i]:'#3a3358';q.strokeStyle='#1b120c';q.lineWidth=3;const h=10+i*7;q.fillRect(W-96+i*17,48-h,12,h);q.strokeRect(W-96+i*17,48-h,12,h)}
  letra(q,String(F.puntos(s.z,okM(),M.id)),16,30,38,'#fff6dc','left');
  const pn=performance.now()-yoF.dt;if(yoF.dic&&pn<1300){q.save();q.translate(W/2,Math.max(A*.2,84));const e=pn<120?.6+pn/300:1;q.scale(e,e);letra(q,yoF.dic,0,0,Math.min(30,W/13),{mal:'#ff8a6a',oro:'#ffd94a',bien:'#b8f08a'}[yoF.dc]||'#fff6dc');q.restore()}
  if(s.t<F.LISTO){letra(q,String(Math.max(1,Math.ceil(F.LISTO-s.t))),W/2,A*.42,110,'#ffd94a');letra(q,'Apunta a la tele',W/2,A*.62,28,'#fff6dc')}}
 function movil(p){
  if(env||p.ok){const v=env&&env.v,o=v&&limpia(v),n=o?o.z.length:0;return[espera(o?n+(n===1?' fantasma':' fantasmas'):'¡Hecho!','A ver cómo ha ido a los demás.'+(pend?'</p><p class="yendo">Enviando…':''),7),'faZ'+!!pend+E.k]}
  Meneo.solo();Meneo.empieza();setTimeout(()=>{corre();tresM()},0);memoria();const T=!Meneo.va()||yoF.dedo;
  return[`${T?'':'<button class="btn ghost fa0" data-m="facentra">Apunta a la tele y toca aquí para centrar</button>'}<div class="faw" id="faw"><canvas id="fac" role="img" aria-label="Tu linterna cazafantasmas. ${T?'Arrastra el dedo para mirar y mantén el botón para el rayo':'Gira el móvil para buscar y mantén el dedo en la pantalla para el rayo'}"></canvas></div>${T?`<button type="button" class="btn big red fab" data-fab="1">Mantén pulsado: ¡rayo!</button>${Meneo.puede()&&!yoF.dedo?'<button class="btn ghost" data-m="meneosi">Jugar moviendo el móvil</button>':''}`:''}`,'faJ'+E.k+Meneo.n()+(yoF.dedo?'d':'')]}
 /* el rayo: con sensores, toda la pantalla; con el dedo, el botón. Y con el dedo se mira arrastrando */
 let arr=null;const suelta=()=>{yoF.b=0;yoF.bp=null;document.querySelectorAll('.fab.da').forEach(b=>b.classList.remove('da'))};
 document.addEventListener('pointerdown',e=>{const t=e.target;if(!t||!t.closest)return;const b=t.closest('[data-fab]');if(b||t.id==='fac'&&Meneo.va()&&!yoF.dedo){e.preventDefault();try{t.setPointerCapture(e.pointerId)}catch(x){}yoF.b=1;yoF.bp=e.pointerId;if(b)b.classList.add('da');vibra(15);return}
  if(t.id==='fac'){e.preventDefault();try{t.setPointerCapture(e.pointerId)}catch(x){}arr=[e.clientX,e.clientY,yoF.y,yoF.p,e.pointerId]}});
 document.addEventListener('pointermove',e=>{if(!arr||e.pointerId!==arr[4])return;const c=$('fac');if(!c)return;const k=FOV/c.clientWidth*1.1;yoF.y=lim(arr[2]-(e.clientX-arr[0])*k,-150,150);yoF.p=lim(arr[3]+(e.clientY-arr[1])*k,-40,60)});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(e.pointerId===yoF.bp)suelta();if(arr&&e.pointerId===arr[4])arr=null}));
 addEventListener('blur',suelta);document.addEventListener('visibilitychange',()=>{if(document.hidden)suelta()});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#fac,[data-fab]'))e.preventDefault()});
 document.addEventListener('keydown',e=>{if(!$('fac'))return;const q={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,4],ArrowDown:[0,-4]}[e.key];if(q){e.preventDefault();yoF.y=lim(yoF.y+q[0],-150,150);yoF.p=lim(yoF.p+q[1],-40,60)}if(e.key===' '){e.preventDefault();yoF.b=1}});
 document.addEventListener('keyup',e=>{if(e.key===' '&&$('fac'))yoF.b=0});
 const pruebaG={q:{},y0:null};
 addEventListener('DOMContentLoaded',()=>{ACM.facentra=()=>{centra();vibra(20);dice('Centrado','bien')};Meneo.apunta(ID,{t:['Agárralo como una linterna y apunta a la tele','Gira el móvil despacio por la habitación: cuanto más cerca del fantasma, más rápido pita. Mantén el dedo en la pantalla para el rayo y tráelo hasta la tele. Sin tirones ni lanzar nada.','Gíralo a los lados'],siempre:1,b:['Tu móvil es el cazafantasmas','Coger el cazafantasmas'],
  sigue,prueba:(l,m)=>{const e=m.s.l.at(-1);if(!e)return'';const y=F.guina(pruebaG.q,e[0],e[4],Math.hypot(e[1],e[2],e[3]));if(pruebaG.y0===null)pruebaG.y0=y;const d=y-pruebaG.y0;if(Math.abs(d)>25)pruebaG.y0=y;return d>12?'A la derecha':d<-12?'A la izquierda':''}})});
 const pie=()=>{const r=(E.d.res||{})[(yo()||{}).id],o=r&&limpia(r);return o&&o.z.length?`<p>${E.uno?'Cazasteis':'Cazaste'} ${o.z.length} ${o.z.length===1?'fantasma':'fantasmas'}${o.r.some(x=>x>=.6)?' y ayudaste con los grandes':''}.</p>`:''};

 const PASOS=['Hay fantasmas escondidos por la habitación, fuera de la tele. El móvil es el detector: giradlo despacio y, cuanto más cerca, más rápido pita.','Al tenerlo delante, mantened el dedo en la pantalla: el rayo lo engancha. Traedlo hasta la tele y, cuando tire, moved el móvil al revés hasta que la máquina lo chupe.'];
 JUEGOS.push({id:ID,min:2,seg:76,mas:4,grupo:'movil',moviles:'equipo',rondas:[1,1],isla:'todos',musica:'intriga',que:'Busca fantasmas por la habitación con el móvil y tráelos a la tele',tono:['risa','mueve'],name:'Los fantasmas',wl:['Los','fantasmas'],color:'#6b4fb3',
  pasos:[...PASOS,'Cada fantasma da puntos, y unos más que otros. El gordo y el rey solo caen si tiráis varios a la vez: puntúan a quienes tiran. Quien más puntos haga, más turrones.'],eqp:[...PASOS,'Cada fantasma da puntos, y el gordo y el rey solo caen tirando varios equipos a la vez. El equipo con más puntos cobra 5 turrones.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.fantasmas=()=>dibu('<path d="M52 150V86a48 48 0 0 1 96 0v64l-12-10-12 12-12-12-12 12-12-12-12 12-12-12Z" fill="#f4f1ff" stroke-width="6"/><ellipse cx="84" cy="88" rx="7" ry="11" fill="#221c15"/><ellipse cx="116" cy="88" rx="7" ry="11" fill="#221c15"/><ellipse cx="100" cy="112" rx="7" ry="9" fill="#6a2030"/><circle cx="72" cy="106" r="6" fill="#ff9fb8" stroke="none"/><circle cx="128" cy="106" r="6" fill="#ff9fb8" stroke="none"/><path d="M150 60l26-18M154 74l30-4" stroke="#ffd94a" stroke-width="6"/>');
 const J={directo:1,va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,yoF,de:i=>(mira(),de(i)),guion:()=>guion(G.d)};Fiesta.reg(ID,J);return J
})();window.Fantasmas=Fantasmas}
