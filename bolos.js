/* ================= LOS BOLOS: cada uno en su calle, y todos tiran a la vez =================
   Una partida son tres turnos de hasta dos tiros, y cada tiro lleva su G.k (Fiesta.otro). El móvil manda {x: desde dónde, a: ángulo, f: fuerza, e: efecto}; la tele echa a rodar
   cada bola al llegar y al cerrar calcula cómo quedan los bolos (fiesta-motor.js), lo guarda en G.d.res y espera a las que sigan rodando. G.d.pie son los bolos en pie antes del tiro y G.d.tab los puntos: solo cambian en `sigue`.
   Quien hace pleno no se queda mirando: mientras los demás tiran el segundo, él tira uno de exhibición, con los diez de pie y sin que cuente (G.d.ex). */
const Bolos=(()=>{
 const B=FiestaMotor.Bolos,ID='bolos',es=()=>Fiesta.es(ID),TURNOS=()=>typeof Isla!=='undefined'&&Isla.va()?2:3,OTRO=.62;
 const caen=p=>10-p.reduce((a,b)=>a+b,0);
 /* un turno: [primer tiro, segundo]. El pleno vale 15 y el semipleno, 13 */
 const vale=t=>t[0]===10?15:t[0]+(t[1]||0)===10?13:t[0]+(t[1]||0),total=l=>(l||[]).reduce((a,t)=>a+vale(t),0),dice=t=>t[0]===10?'¡Pleno!':t.length>1&&t[0]+t[1]===10?'¡Semipleno!':String(t.reduce((a,b)=>a+b,0));
 const plantea=()=>({q:'Tira los diez',n:TURNOS(),tu:1,ti:1,pie:{},tab:{},res:{}});
 const recibe=(p,v)=>(G.d.no||[]).includes(p.id)?null:B.limpia(v);
 /* cómo queda la tabla con este tiro ya contado */
 const conTiro=d=>{const t=JSON.parse(JSON.stringify(d.tab));Object.entries(d.res||{}).forEach(([i,r])=>{if((d.ex||[]).includes(i))return;const l=t[i]=t[i]||[];while(l.length<d.tu-1)l.push([0,0]);if(d.ti===1)l[d.tu-1]=[r.n];else{const u=l[d.tu-1]||(l[d.tu-1]=[0]);u[1]=r.n}});return t};
 function cierra(ids){
  const d=G.d;d.res={};ids.forEach(i=>{const v=G.resp[i];if(!v||v.x===1&&v.f===undefined||(d.no||[]).includes(i))return;const an=d.ti===2&&d.pie[i]||Array(10).fill(1),r=B.tira(v,an);d.res[i]={v,an,pie:r.pie,t:r.t,n:caen(r.pie)-caen(an)}});
  const hay=Object.keys(d.res).length;
  if(!d.fin&&(d.tu<d.n||d.ti===1&&juegan().some(p=>{const r=d.res[p.id];return !r||r.n<10}))){d.mas=1;if(hay)suelta();else sigue();return}
  d.mas=0;d.fin=1;d.tabf=conTiro(d);const l=Object.keys(d.tabf).filter(i=>G.j[i]),x=Object.fromEntries(l.map(i=>[i,total(d.tabf[i])])),mx=Math.max(0,...Object.values(x)),g=l.filter(i=>x[i]===mx&&mx);
  d.sol=!g.length?'Ni un bolo':g.length>1?'Empate a '+mx+' puntos':G.j[g[0]].n+', '+mx+' puntos';
  l.forEach(i=>{if(!x[i])delete x[i]});Fiesta.reparte(d,x,Object.fromEntries(l.map(i=>{const n=d.tabf[i].filter(t=>t[0]===10).length;return[i,[Math.min(2,n),n===1?'Un pleno':n+' plenos']]})))}
 function sigue(){
  const d=G.d;if(!es()||!d.mas)return false;d.tab=conTiro(d);d.mas=0;
  if(d.ti===1){d.pie=Object.fromEntries(Object.entries(d.res).map(([i,r])=>[i,r.pie]));d.no=[];d.ex=Object.keys(d.res).filter(i=>d.res[i].n===10);d.ti=2;if(juegan().every(p=>d.ex.includes(p.id))){d.ti=1;d.tu++;d.pie={};d.ex=[]}else d.ex.forEach(i=>{d.pie[i]=Array(10).fill(1)})}
  else{d.ti=1;d.tu++;d.pie={};d.no=[];d.ex=[]}
  /* la exhibición no hace esperar a nadie: cuenta como ya tirada, y si tira de verdad, su tiro la sustituye */
  d.res={};return Fiesta.otro(ID,d.ti===2?OTRO*.8:OTRO,[...(d.no||[]),...(d.ex||[])])}
 /* si todas las bolas ya rodaban, solo se espera a la última; si no (recarga, o han tirado a la vez), salen las que faltan tras el redoble */
 const suelta=()=>{const now=performance.now()/1000,R=Object.entries(G.d.res);let falta=0,todas=1;R.forEach(([i,r])=>{const s=sim[i];/* el pleno aún por llegar va a cámara lenta: algo más */if(s&&s.t0&&s.k===JSON.stringify(r.v))falta=Math.max(falta,r.t+ARR-(s.vt||0)+(s.vs===undefined&&lento(r.n)?LENTO:0));else todas=0});
  Fiesta.echa(ID,todas?Math.max(.3,falta):Math.max(2,falta,...R.map(([,r])=>r.t)),todas?0:1000)};

 /* ================= TELE ================= */
 /* Cada bola sale en cuanto llega su tiro, sin esperar a los demás: B.tira da siempre lo mismo, así que la tele la echa a rodar ya y al cerrar solo espera a las que siguen en marcha.
    sim[i] es la calle de cada uno: su reloj empieza al llegar el tiro (t0) o, si no lo vio llegar (recarga), con el de Fiesta.echa. ARR es la carrerilla antes de soltar */
 const CA=2.5,X=(j,n)=>(j-(n-1)/2)*CA,ARR=.6;let vk='',sim={},ult=0,son=0;
 /* el pleno, a cámara lenta al llegar a los bolos: .4 s de bola a un tercio de velocidad (LENTO, lo que se alarga) */
 const lento=n=>n===10&&G.d.ti===1&&!quieto(),LENTO=.85;
 /* lo que llega por el hilo directo (oye): viva, la postura del brazo de quien tiene la bola agarrada; atr, el tiro hacia atrás de cada uno */
 const viva={},atr={},GR=Math.PI/180;
 function oye(x){if(G.juego!==ID||G.fase!=='jugar'||x.k!==G.k||!G.j[x.id]||sim[x.id])return;const now=performance.now()/1000;
  if(Array.isArray(x.p)&&x.p.length===2&&x.p.every(Number.isFinite)){const v=viva[x.id]||(viva[x.id]={a:0,r:0});v.ma=Math.max(-120,Math.min(120,x.p[0]));v.mr=Math.max(-90,Math.min(90,x.p[1]));v.t=now}
  else if(x.atras&&!(atr[x.id]&&atr[x.id].k===G.k)){atr[x.id]={k:G.k,t:now};{const e=document.querySelector('#fim .gft');if(e)e.textContent='¡Hacia atrás! '+G.j[x.id].n.split(' ')[0]+' repite'}tone(220,.5,'sawtooth',.06);[.3,.62,.86,1.04].forEach((w,i)=>hit(w,.22-i*.04,.08,420-i*40))}}
 const tiroDe=i=>{const d=G.d,v=G.fase==='jugar'?(d.no||[]).includes(i)?null:G.resp[i]:((d.res||{})[i]||{}).v;return v&&v.f!==undefined?v:null};
 /* lo que sale en el cartel de la calle y en la lista al acabar la bola */
 const dice1=(ti,an,n,canal,ex)=>{const t=caen(an)+n;return ex?n===10?'¡Otro pleno!':n?String(n):'Ni uno':ti===1?n===10?'¡Pleno!':n===9?'¡Casi!':n?String(n):canal?'¡Al canal!':'Ni uno':t===10?'¡Semipleno!':t===9?'¡Casi!':n?'+'+n:'Nada'},letrero=s=>dice1(G.d.ti,s.an,s.n,s.b.canal,s.ex);
 const clase=s=>{const t=caen(s.an)+s.n;return t===10?s.n===10&&G.d.ti===1?'pleno':'semi':t===9?'casi':s.n?'':'cero'};
 /* el ruido de los bolos, mayor cuantos más caen */
 const estruendo=n=>{if(!n)return;hit(0,Math.min(.75,.16+n*.055),.22+n*.035,1000);for(let k=0;k<Math.min(7,n);k++)hit(.03+k*.045+Math.random()*.02,.12+Math.random()*.1,.07,1400+Math.random()*1400)};
 function celebra(s){const c=clase(s);if(c==='pleno'){if(!grabado('aplauso'))fanfare();tone(660,.1,'triangle',.18);tone(880,.12,'triangle',.18,.1);tone(1320,.35,'triangle',.18,.2);if(!quieto())confetti(90)}
  else if(c==='semi'){tone(660,.1,'triangle',.18);tone(990,.3,'triangle',.18,.1)}else if(c==='casi'){tone(523,.16,'triangle',.16);tone(415,.4,'triangle',.16,.16)}else if(c==='cero')tone(147,.4,'sawtooth',.07)}
 function rueda(l){
  const d=G.d,now=performance.now()/1000,q=quieto(),glo=Fiesta.reloj();if(vk!==G.k){vk=G.k;sim={}}
  /* con la partida parada, las bolas también */if(G.pausa)Object.values(sim).forEach(s=>{if(s.t0)s.t0+=now-ult});ult=now;
  l.forEach(i=>{const v=tiroDe(i);if(!v){delete sim[i];return}const k=JSON.stringify(v);let s=sim[i];
   if(!s||s.k!==k){const an=d.ti===2&&d.pie[i]||Array(10).fill(1);s=sim[i]=B.sale(v,an);Object.assign(s,{k,an,x0:s.b.x,n:caen(B.tira(v,an).pie)-caen(an),ex:(d.ex||[]).includes(i),t0:G.fase==='jugar'&&!q?now:0})}
   if(s.t0){if(s.ul===undefined){s.ul=now;s.vt=now-s.t0}const dr=G.pausa?0:now-s.ul;s.ul=now;if(s.vs===undefined&&lento(s.n)&&s.b.y>B.Y1-1)s.vs=s.vt;s.vt+=dr*(s.vs!==undefined&&s.vt-s.vs<.4?.3:1)}
   s.tl=s.t0?s.vt-ARR:G.fase==='jugar'?99:glo;let n=0;s.oye=0;while(!s.fin&&s.t<s.tl&&n++<900){B.pasito(s);s.oye=Math.max(s.oye,s.suena)}
   if(s.tl>60){if(s.fin)s.dicho=1;return}/* lo que ya ha pasado no suena */
   if(!s.fin&&s.tl>0&&!s.b.canal&&now-son>.16){son=now;hit(0,.05,.2,170)}
   if(!s.choca&&s.oye>.25){s.choca=1;estruendo(s.n)}else if(s.oye>.8&&!(s.ult>now-.06)){s.ult=now;hit(0,Math.min(.4,s.oye*.05),.06,1500+Math.random()*900)}
   if(s.b.canal&&!s.dicho0){s.dicho0=1;hit(0,.2,.25,240)}
   if(s.fin&&!s.dicho){s.dicho=1;celebra(s)}});return glo}
 /* los bolos de alguien ahora mismo: [{x,y,cae: 0 de pie, -1 retirado, o cuándo cayó}] */
 const ahora=i=>{const s=sim[i];if(s)return s.p;const d=G.d,pie=d.ti===2&&d.pie[i];return B.bolos().map(([x,y],k)=>({x,y,x0:x,y0:y,vx:0,vy:0,cae:pie&&!pie[k]?-1:0}))};
 /* el cartel de encima de cada calle: su nombre y sus puntos, o lo que acaba de hacer */
 function cartel(T){const c=document.createElement('canvas');c.width=320;c.height=120;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.62,.6),new T.MeshBasicMaterial({map:t}));m.pon=(co,a,b)=>{const k=co+a+b;if(m.k===k)return;m.k=k;const g=c.getContext('2d');g.fillStyle=co;g.fillRect(0,0,320,120);g.fillStyle='#fff6dc';g.textAlign='center';g.textBaseline='middle';g.font=b?'800 44px sans-serif':'800 74px sans-serif';g.fillText(a,160,b?36:64,300);if(b){g.font='800 50px sans-serif';g.fillStyle='#ffe27a';g.fillText(b,160,88,300)}t.needsUpdate=true};return m}
 /* un letrero de neón, pintado en un lienzo */
 function neon(T,tx,w,co){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.font='800 92px sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=co;g.shadowBlur=26;g.strokeStyle=co;g.lineWidth=10;g.strokeText(tx,256,66);g.shadowBlur=8;g.fillStyle='#fff6f6';g.fillText(tx,256,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))}
 function monta(l){
  const A=Fiesta.escena({cielo:0x1c1230,suelo:0x6a4a7a,cerca:30,lejos:70,luz:Math.max(14,l.length*CA*.62),ang:40}),{e,T}=A,C=Cosas3D,n=l.length,W=n*CA,d=C.G3();
  A.llano(90,80,0x4a3226,0,-.3,0,'tabla',.35);A.llano(90,7,0x23305a,0,-.05,4.4,'tela',.6);
  /* la bolera de los ochenta: pared morada con neones, y cada calle con su madera, sus canales y sus marcas */
  C.pz(d,C.tx('tabla',C.caja(W+16,7.5,.4)),0x3a2050,0,2.6,-19.4,.05);C.pz(d,C.caja(W+1,1.5,1.5),0x1f6f78,0,2.45,-16.7,.05);C.pz(d,C.caja(W+1,.14,1.6),0xf0b428,0,1.74,-16.7,.02);C.pz(d,C.caja(W+1,.14,1.6),0xf0b428,0,3.2,-16.7,.02);
  for(let j=0;j<=n;j++){const x=(j-n/2)*CA;C.pz(d,C.caja(.42,.3,17.5),0x3a2a4a,x,.02,-7.6,.03);C.pz(d,C.caja(.3,2.2,1.3),0x1f6f78,x,.9,-16.7,.04);if(j<n)C.pz(d,C.bola(.13,8),0xffe27a,x+CA/2,3.45,-15.95,.02)}
  for(let j=0;j<n;j++){const x=X(j,n);C.pz(d,C.tx('tabla',C.caja(B.AN*2,.2,17.6)),j%2?0xf2c98a:0xe9bd7c,x,-.1,-7.6,.02);[-1,1].forEach(s=>C.pz(d,C.caja(.3,.08,17.4),0x3b3442,x+s*(B.AN+.16),-.12,-7.6,0));C.pz(d,C.caja(B.AN*2,.02,.12),0x1b120c,x,.012,.1,0);
   for(let i=-2;i<3;i++){const f=C.pz(d,C.cono(.06,.3,3),0x8a3a1a,x+i*.28,.012,-4.6+Math.abs(i)*.45,0);f.rotation.x=-Math.PI/2;f.scale.y=1}C.pz(d,C.caja(1.7,.62,.1),0x1b120c,x,2.45,-15.9,.04);C.pz(d,C.tx('tabla',C.caja(B.AN*2,2,.1)),0x2b2030,x,.8,-17.9,0)}
  /* a los lados: bolas en su soporte, máquinas de marcianos, sofás y una gramola */
  const COL=[0xe0407a,0x1f6f78,0xf0b428,0x7a3bb0,0x2f8a3e,0xc8281c],soporte=k=>{const g=C.G3();C.pz(g,C.caja(1.5,.5,.6),0x2b2030,0,.25,0,.03);C.pz(g,C.caja(1.5,.08,.7),0xb9804a,0,.55,0,.02);for(let i=0;i<4;i++)C.pz(g,C.bola(.19,12),COL[(i+k)%6],-.55+i*.37,.78,0,.025);return g},
   maquina=k=>{const g=C.G3();C.pz(g,C.caja(.95,1.9,.8),0x22183a,0,.95,0,.035);C.pz(g,C.caja(.8,.55,.05),COL[k%6],0,1.4,.42,.015);C.pz(g,C.caja(.85,.28,.06),0xffe27a,0,1.98,.38,.015);C.pz(g,C.caja(.95,.12,.4),0x3a2a4a,0,1,.55,.02);C.pz(g,C.cil(.05,.05,.18,8),0x1b120c,-.2,1.12,.55,.01);C.pz(g,C.bola(.07,8),0xc8281c,-.2,1.24,.55,.01);C.pz(g,C.bola(.06,8),0x4fe0ff,.15,1.08,.6,.01);return g},
   sofa=k=>{const g=C.G3(),c=k%2?0xc8281c:0x1f6f78;C.pz(g,C.caja(1.9,.45,.9),c,0,.22,0,.035);C.pz(g,C.caja(1.9,.7,.25),c,0,.7,-.35,.035);[-1,1].forEach(s=>C.pz(g,C.caja(.22,.65,.9),c,s*.95,.4,0,.03));return g},
   gramola=()=>{const g=C.G3();C.pz(g,C.caja(1.1,1.4,.7),0x7a3bb0,0,.7,0,.035);const a=C.pz(g,C.cil(.55,.55,.7,20),0xe0407a,0,1.4,0,.035);a.rotation.x=Math.PI/2;C.pz(g,C.caja(.7,.5,.05),0xffe27a,0,.85,.36,.015);[-.36,.36].forEach(x=>C.pz(g,C.caja(.08,1.2,.05),0x4fe0ff,x,.75,.37,.01));return g};
  [-1,1].forEach(s=>{for(let i=0;i<5;i++){const h=[()=>soporte(i+(s>0?3:0)),()=>maquina(i+(s>0?1:4)),()=>sofa(i+(s>0?1:0)),()=>s>0?gramola():maquina(2),()=>soporte(i+2)][i]();h.position.set(s*(W/2+2.3+(i%2)*1.4),-.3,-2-i*3.3);h.rotation.y=-s*Math.PI/2;h.scale.setScalar(1.25);d.add(h)}});
  e.add(Escena3D.funde(d));
  /* los neones van aparte, sin sombra ni contorno, para que brillen */
  const tubo=(w,y,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,.08,.06),new T.MeshBasicMaterial({color:c}));m.position.set(0,y,-19.15);e.add(m)};tubo(W+16,5.95,0xff5fa8);tubo(W+16,5.75,0x4fe0ff);tubo(W+16,1.05,0xff5fa8);
  const le=neon(T,'BOLERA',Math.min(5,W+1),'#ff5fa8');le.position.set(0,3.95,-19.1);e.add(le);
  const carteles=l.map((id,j)=>{const m=cartel(T);m.position.set(X(j,n),2.45,-15.83);e.add(m);return m});
  /* la madera, encerada: refleja los bolos y las luces */l.forEach((_,j)=>{const g=C.tx('tabla',new T.PlaneGeometry(B.AN*2,17.6)),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*B.AN*1.6,u.getY(i)*14);const m=Luz3D.espejo(new T.Mesh(g,new T.MeshBasicMaterial({color:j%2?0xf2c98a:0xe9bd7c,map:C.tex('tabla')})),{fuerza:.62,rug:.003,manda:1});m.rotation.x=-Math.PI/2;m.position.set(X(j,n),.003,-7.6);e.add(m)});
  /* un bolo: barriga, cuello y sus dos rayas rojas */
  const perfil=[[0,0],[.075,0],[.12,.16],[.135,.3],[.1,.48],[.06,.6],[.058,.66],[.08,.76],[.07,.85],[0,.89]],bolo=()=>{const q=C.G3();C.pz(q,C.lat(perfil,16),0xfffaf0,0,0,0,.016);[.585,.665].forEach(y=>C.pz(q,C.cil(.066,.066,.035,14),0xc8281c,0,y,0,0));const g=Escena3D.funde(q),o=new T.Group();g.scale.setScalar(1.18);o.add(g);return o};
  const cal=l.map((id,j)=>{const c=Fiesta.color(G.j[id].c),q=Fiesta.gente(id,n>8?.8:.92),b=Escena3D.pieza(new T.SphereGeometry(B.RB,22,16),c,.022),x=X(j,n);[[.05,.13],[-.05,.13],[0,.06]].forEach(([a,y])=>{const h=C.pz(b,C.bola(.035,6),0x1b120c,a,y+.05,Math.sqrt(Math.max(0,B.RB**2-a*a-(y+.05)**2)),0);h.scale.z=.4});q.g.position.set(x+.72,-.05,1.35);e.add(q.g,b);return{id,q:q.q,g:q.g,b,x,cartel:carteles[j],bolos:Array.from({length:10},()=>{const o=bolo();e.add(o);return o})}});
  return{...A,cal,W,zz:0}}
 function tres(d){
  const l=Fiesta.quienes(),n=l.length,m=Fiesta.levanta('bolos'+Fiesta.firma(l),()=>monta(l)),eje=new Escena3D.T.Vector3(1,0,0),V3=new Escena3D.T.Vector3();
  Fiesta.pon(d,ID,m,(ahoraT,dt)=>{
   const jug=G.fase==='jugar',fin=G.fase==='reveal';rueda(l);rotula();const pr=fin?Fiesta.primero(G.d)[0]:'',k3=Math.min(1,dt*3),de=G.d,now=performance.now()/1000;
   /* con un tiro hacia atrás, los de al lado se asustan */const susto=jug?Object.entries(atr).filter(([i,a])=>a.k===G.k&&now-a.t<1.2).map(([i])=>i):[];
   m.cal.forEach(c=>{const s=sim[c.id],P=ahora(c.id),tl=s?s.tl:-9,u=s?tl+ARR:-1;
    /* al final se retiran los tumbados, para que quien gana quepa entre los que quedan */
    c.bolos.forEach((o,i)=>{const p=P[i];o.visible=p.cae>=0&&!(fin&&p.cae);if(!o.visible)return;const q=p.cae?Math.min(1,((s?Math.min(s.t,99):99)-p.cae)*5.5):0,a=Math.atan2(p.x-p.x0||.01,p.y-p.y0||.01);o.position.set(c.x+p.x,q>0?.1*q+Math.sin(q*Math.PI)*.22:0,-p.y);o.rotation.set(0,0,0);if(q){eje.set(-Math.cos(a),0,-Math.sin(a));o.rotateOnWorldAxis(eje,q*Math.PI/2)}});
    /* la persona: coge carrerilla, se agacha al soltar y luego se queda mirando */
    const tira=s&&u>=0&&!fin,ka=tira?Math.min(1,u/ARR):0,gx=fin?pr===c.id?0:c.x+.72:tira?c.x+s.x0+.3:c.x+.72,gz=fin?-13.4+(pr===c.id?0:14.8):tira?1.35-.75*ka:1.35;
    if(tira&&u<ARR){c.g.position.x=c.x+.72+(gx-c.x-.72)*ka;c.g.position.z=gz}else{c.g.position.x+=(gx-c.g.position.x)*k3;c.g.position.z+=(gz-c.g.position.z)*k3}
    /* la mano viva: mientras agarra la bola, el brazo sigue al móvil; se pone de perfil, mirando a su calle, para que el balanceo se vea desde la cámara. Si no llega su postura, se balancea solo */
    const mano=jug&&!s&&!(de.no||[]).includes(c.id),v=viva[c.id],vivo=mano&&v&&now-v.t<.4,at=atr[c.id],ta=at&&at.k===G.k?now-at.t:99;
    const agacha=tira?u<ARR?Math.sin(ka*Math.PI/2):Math.max(0,1-(u-ARR)/.8):0;c.g.rotation.set(-agacha*.45,tira?Math.PI:vivo?-Math.PI/2:0,0);
    c.q.vive(ahoraT+c.x,fin?pr===c.id?'salta':'quieto':s&&s.dicho?['pleno','semi'].includes(clase(s))?'salta':clase(s)==='cero'?'triste':'quieto':tira&&u<ARR?'anda':susto.length&&!susto.includes(c.id)?'salta':ta<1.6?'triste':'quieto',vivo?-Math.PI/2:undefined);
    const br=mano&&c.q.brazo&&c.q.brazo[0];if(br){const k=Math.min(1,dt*14);c.th=(c.th||0)+((vivo?v.ma:quieto()?0:Math.sin(ahoraT*2.3+c.x)*20)-(c.th||0))*k;c.ro=(c.ro||0)+((vivo?v.mr:0)-(c.ro||0))*k;br.rotation.x=-c.th*GR;br.rotation.y=c.ro*GR;br.rotation.z=br.s*.12;c.g.updateMatrixWorld(true);br.localToWorld(V3.set(0,-.62,0))}
    /* la bola: en la mano, el balanceo, y rodando */
    if(fin)c.b.visible=false;else if(s&&tl>0){const b=s.b,v=b.y>B.FONDO?Math.max(0,1-(b.y-B.FONDO)*1.5):1;c.b.visible=v>0;c.b.position.set(c.x+b.x,b.canal?.05:B.RB,-b.y);/* rueda y, con efecto, gira sobre sí misma hacia ese lado */c.b.rotation.order='YXZ';c.b.rotation.set(-b.y/B.RB,(b.e||0)*b.y*1.8,0)}
    else if(br&&ta<2.1){/* hacia atrás: sale de la mano hacia atrás y se va dando botes por delante de los demás, hacia el centro; luego vuelve a la mano */if(!at.p)at.p=V3.clone();const q=Math.min(ta,1.7),sx=c.x>0?-1:1;c.b.visible=ta<1.7;c.b.position.set(at.p.x+sx*q*2.6,B.RB+Math.abs(Math.sin(q*5.5))*.9*(1-q/1.9),at.p.z+q*.45);c.b.rotation.set(0,0,-sx*q*12)}
    else if(br){c.b.visible=true;c.b.position.copy(V3);c.b.rotation.set(0,c.ro*GR,0)}
    else{c.b.visible=true;const p=c.g.position,w=s&&u>=0?ka:0,y=B.RB+.55*(1-w)+Math.sin(w*Math.PI)*.18,z=p.z-.35+Math.sin(w*Math.PI)*.5*(1-w)-.2*w;c.b.position.set(s&&u>=0?c.x+s.x0+(p.x-.34-c.x-s.x0)*(1-w):p.x-.34,y,z);c.b.rotation.set(0,0,0)}
    const t1=total((fin?de.tabf:de.tab)[c.id]),di=s&&s.dicho&&!fin;c.cartel.pon(G.j[c.id].c,di?letrero(s):[...G.j[c.id].n.replace(/^Equipo /,'Eq. ')].slice(0,10).join(''),di?'':t1+(t1===1?' punto':' puntos'))});
   /* la cámara: de espaldas a la salida para apuntar; si rueda alguna bola, se va con la más atrasada hasta los bolos */
   const ap=Math.max(1,1.55/m.cam.aspect),an=Math.max(4.2,m.W*.5+.4)*ap,w=quieto()?0:Math.sin(ahoraT*.2)*.5,lej=an/Math.tan(m.cam.fov*Math.PI/360)/Math.max(1.2,m.cam.aspect);
   const act=Object.values(sim).filter(s=>s.tl>.15&&s.tl<(s.fin?s.t+1.4:99)),ru=act.filter(s=>!s.fin&&s.tl>0&&s.b.y<B.FONDO).map(s=>s.b.y),z=!act.length?0:ru.length?Math.min(14,...ru):14;
   if(fin)Fiesta.acerca(m.cam,m,w*2,2.6,-13.4+6.4,0,1.35,-13.4,dt*3);
   else if(!act.length&&jug)Fiesta.acerca(m.cam,m,w,3.6+lej*.42,3.2+lej*.72,0,.4,-3.4-lej*.12,dt*2.5);
   else{m.zz+=(z-m.zz)*Math.min(1,dt*(z>m.zz?6:2.5));Fiesta.acerca(m.cam,m,w*.4,2.3+lej*.3,Math.max(-14+lej*.92,2.6+lej*.55-m.zz),0,.5,-Math.min(14,5+m.zz*.75),dt*3)}})}
 function plano(g,w,a){
  const l=Fiesta.quienes(),n=l.length,an=w/n,k=Math.min(an/2.4,a/15.5),Y=y=>a-24-y*(a-40)/15.6,fin=G.fase==='reveal';rueda(l);rotula();g.fillStyle='#2a1a3a';g.fillRect(0,0,w,a);
  l.forEach((i,j)=>{const x=an*(j+.5),X1=v=>x+v*k,s=sim[i];g.fillStyle='#2b2030';g.fillRect(X1(-B.AN-.32),0,k*(B.AN*2+.64),a);g.fillStyle='#e9bd7c';g.fillRect(X1(-B.AN),0,k*B.AN*2,a);g.fillStyle=G.j[i].c;g.fillRect(X1(-B.AN),a-12,k*B.AN*2,12);
   ahora(i).forEach(p=>{if(p.cae<0||fin&&p.cae)return;g.globalAlpha=p.cae?.45:1;g.beginPath();g.arc(X1(p.x),Y(p.y),Math.max(4,k*.13),0,7);g.fillStyle='#fffaf0';g.fill();g.lineWidth=2;g.strokeStyle='#1b120c';g.stroke();g.globalAlpha=1});
   if(!fin&&(!s||s.b.y<B.FONDO)){const r=s&&s.tl>0;g.beginPath();g.arc(X1(r?s.b.x:s?s.x0:0),Y(r?s.b.y:0),Math.max(7,k*B.RB),0,7);g.fillStyle=G.j[i].c;g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke()}
   if(s&&s.dicho&&!fin){const t=letrero(s);g.font=`800 ${Math.max(14,Math.min(30,an*.16))}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle='#1b120c';g.strokeText(t,x,a*.42);g.fillStyle='#ffe27a';g.fillText(t,x,a*.42)}})}
 /* al acabar cada bola, a cada uno le sale en la lista lo que ha hecho. Se mira en cada cuadro porque la lista se puede volver a pintar */
 function rotula(){if(G.fase==='reveal')return;Object.entries(sim).forEach(([i,s])=>{if(!s.dicho)return;const e=document.querySelector(`[data-bo="${CSS.escape(i)}"]`);if(!e||e.classList.contains('ya'))return;e.classList.add('ya');e.lastElementChild.textContent=letrero(s)})}
 const casillas=(l,n)=>`<span class="bot">${Array.from({length:n},(_,k)=>{const t=(l||[])[k];return `<i>${!t?'':t[0]===10?'X':t.length<2?t[0]+' ·':t[0]+t[1]===10?t[0]+' /':t[0]+' '+t[1]}</i>`}).join('')}</span>`;
 const cab1=()=>{const d=G.d;return `<h2>Turno ${d.tu} de ${d.n}</h2>`};
 function tele(){const d=G.d,l=Fiesta.quienes().sort((a,b)=>total(d.tab[b])-total(d.tab[a]));return Fiesta.pantalla(ID,`${cab1()}${Fiesta.lista1(l,i=>`<div data-bo="${esc(i)}" class="${(d.ex||[]).includes(i)?'dentro':''}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b>${casillas(d.tab[i],d.n)}<span>${total(d.tab[i])}</span></div>`)}${l.length>6?'':`<p class="gfg">${d.ti===2?(d.ex||[]).length?'Segundo tiro. Quien hizo pleno tira uno de exhibición.':'Segundo tiro, a por los que quedan.':'Pleno, 15 puntos. Semipleno, 13.'}</p>`}`,'',d.ti===2?'Segundo tiro':'Primer tiro')}
 function fin(tap){const d=G.d;if(tap){const l=Fiesta.quienes().filter(i=>d.res[i]);return Fiesta.pantalla(ID,cab1()+Fiesta.lista1(l,i=>`<div data-bo="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><span>…</span></div>`))}
  return Fiesta.pantalla(ID,Fiesta.final(d,i=>total((d.tabf||{})[i])+' puntos'))}

 /* ================= MÓVIL ================= */
 const mio={k:'',x:0,ts:0,dice:''};let dedo=null;const memoria=()=>{if(mio.k!==E.k){mio.k=E.k;mio.x=0;mio.ts=0;mio.dice=''}};
 function dibuja(){
  const c=$('boc');if(!c||!E||E.juego!==ID)return;const W=c.clientWidth,A=c.clientHeight,x=Math.min(2,devicePixelRatio||1);if(!W)return;c.width=W*x;c.height=A*x;const g=c.getContext('2d');g.scale(x,x);g.lineJoin=g.lineCap='round';const d=E.d,j=yo(),T='#1b120c';
  /* la calle, en perspectiva: abajo la bola, arriba los bolos */
  const DE=5,f=W*.8/(B.AN*2+.5)*DE,ho=A*.1,H=A*.72*DE/f,P=(X,Y,z)=>[W/2+X*f/(z+DE),ho+(H-Y)*f/(z+DE)],q=(l,co,b)=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=co;g.fill();if(b){g.strokeStyle=T;g.lineWidth=b;g.stroke()}};
  g.fillStyle='#4a2a24';g.fillRect(0,0,W,A);q([P(-B.AN-.3,0,-1.6),P(B.AN+.3,0,-1.6),P(B.AN+.3,0,15.6),P(-B.AN-.3,0,15.6)],'#2b2030',3);q([P(-B.AN,0,-1.6),P(B.AN,0,-1.6),P(B.AN,0,15.6),P(-B.AN,0,15.6)],'#e9bd7c',2);g.strokeStyle='#c9985a';g.lineWidth=1;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(...P(i*.2,0,-1.6));g.lineTo(...P(i*.2,0,15.6));g.stroke()}g.beginPath();g.moveTo(...P(-B.AN,0,.6));g.lineTo(...P(B.AN,0,.6));g.lineWidth=4;g.strokeStyle='#8a3a1a';g.stroke();for(let i=-2;i<3;i++){const z=4.2-Math.abs(i)*.4;q([P(i*.28-.06,0,z),P(i*.28+.06,0,z),P(i*.28,0,z+.8)],'#8a3a1a')}
  const pie=d.ti===2&&d.pie[j.id]||null,bo=B.bolos().map((p,i)=>[...p,i]).filter(p=>!pie||pie[p[2]]).sort((a,b)=>b[1]-a[1]),AM=1.75;/* algo más grandes de lo que son, para verlos */bo.forEach(([X,y])=>{const[a,b]=P(X*1.12,0,y),k=f/(y+DE)*AM;g.beginPath();g.moveTo(a-k*.07,b);g.bezierCurveTo(a-k*.2,b-k*.4,a-k*.02,b-k*.5,a-k*.08,b-k*.74);g.arc(a,b-k*.78,k*.09,Math.PI,0);g.bezierCurveTo(a+k*.02,b-k*.5,a+k*.2,b-k*.4,a+k*.07,b);g.closePath();g.fillStyle='#fffaf0';g.fill();g.lineWidth=1.6;g.strokeStyle=T;g.stroke();g.fillStyle='#c8281c';g.fillRect(a-k*.055,b-k*.62,k*.11,k*.06)});
  const bx=mio.x*(B.AN-B.RB),[a,b]=P(bx,B.RB,0),r=f/DE*B.RB*1.25;if(!dedo||!dedo.sube){g.setLineDash([7,9]);g.beginPath();g.moveTo(a,b-r);g.lineTo(...P(bx,0,7));g.strokeStyle='#fff6dc';g.lineWidth=4;g.stroke();g.setLineDash([])}else if(dedo.l.length>1){g.beginPath();dedo.l.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]-dedo.l[0][0]+a,p[1]-dedo.l[0][1]+b));g.strokeStyle='#ffd94a';g.lineWidth=7;g.stroke()}
  g.beginPath();g.arc(a,b,r,0,7);g.fillStyle=j.c;g.fill();g.lineWidth=4;g.strokeStyle=T;g.stroke();[[-.25,-.35],[.2,-.4],[0,-.05]].forEach(([u,v])=>{g.beginPath();g.arc(a+u*r,b+v*r,r*.12,0,7);g.fillStyle=T;g.fill()});g.beginPath();g.arc(a-r*.45,b-r*.5,r*.14,0,7);g.fillStyle='#ffffffaa';g.fill()}
 function tira(v){const l=B.limpia(v);if(!l||env||yo().ok&&!(E.d.ex||[]).includes(M.id))return;mio.ts=performance.now();mio.dice='';manda(l);vibra([25,20,60])}
 /* el móvil hace la misma cuenta que la tele y, cuando la bola llega a los bolos, dice cómo ha ido y vibra */
 function aviso(){const v=env&&env.v,k=E.k;if(!v||!mio.ts||mio.av===k)return;mio.av=k;const d=E.d,an=d.ti===2&&d.pie[M.id]||Array(10).fill(1),s=B.sale(v,an);while(!s.fin&&s.b.y<B.Y1-.25&&!s.b.canal)B.pasito(s);const n=caen(B.tira(v,an).pie)-caen(an),ti=d.ti;
  setTimeout(()=>{if(E.k!==k)return;mio.dice=dice1(ti,an,n,s.b.canal,(d.ex||[]).includes(M.id));const e=document.querySelector('.espera h2');if(e){e.textContent=mio.dice;e.classList.add('bodi')}vibra(caen(an)+n===10?[90,50,90,50,260]:n?[30+n*9]:[12])},Math.max(0,(.6+s.t)*1000+250-(performance.now()-mio.ts)))}
 /* con el móvil en la mano. v: {a,f,e}, o nada si apenas se ha movido */
 /* hacia atrás: la tele lo enseña y se repite el tiro una vez; la segunda vez cuenta como un tiro flojo */
 const lanza=v=>{if(!v)return false;memoria();if(v.atras){if(mio.at!==E.k){mio.at=E.k;const o={t:'fie',id:M.id,k:E.k,atras:1};Directo.alTele(o);if(redM)redM.decir(o);vibra([60,40,60,40,60]);toast('¡Hacia atrás! Repite el tiro');return true}tira({x:mio.x,a:v.a,f:.04,e:0});return true}tira({x:mio.x,...v});return true};
 /* la mano viva: con la bola agarrada, el móvil manda su postura por el hilo directo, unas 20 veces por segundo. Solo se ve: el tiro sale al soltar */
 let pos0=0;function postura(a,r){if(!E||E.juego!==ID||env||!M||!Directo.va()||(E.d.no||[]).includes(M.id))return;const t=performance.now();if(t-pos0<50)return;pos0=t;Directo.alTele({t:'fie',id:M.id,k:E.k,p:[Math.round(a),Math.round(r)]})}
 function movil(p){
  const d=E.d,hechos=(d.tab[p.id]||[]);
  const ex=(d.ex||[]).includes(p.id);if((d.no||[]).includes(p.id))return[espera('¡Pleno!','Los demás tiran otra vez.',7),'boP'+E.k];if(env||p.ok&&!ex){setTimeout(aviso,0);const y=mio.dice&&mio.k===E.k;return[espera(y?mio.dice:'¡Allá va!','Mira tu calle en la tele.'+(pend?'</p><p class="yendo">Enviando…':''),7),'boZ'+!!pend+E.k+y]}memoria();setTimeout(dibuja,0);
  return[`<div class="gfx"><p class="gfv"><b>${ex?'¡Pleno! Uno de exhibición, no cuenta':`Turno ${d.tu} de ${d.n}, ${d.ti===2?'segundo':'primer'} tiro`}</b> · ${total(hechos)} puntos</p><canvas id="boc" role="img" aria-label="Tu calle. Mueve la bola a los lados y desliza hacia arriba para tirar"></canvas><p class="note">${Meneo.va()?'Coloca la bola. Mantén pulsado el botón, balancea el brazo y suelta. Si giras la muñeca, coge efecto.':'Mueve la bola a los lados y deslízala hacia arriba. En curva coge efecto.'}</p><div class="gfa"><button class="btn" data-m="bolm" data-v="-1" aria-label="Más a la izquierda">◀</button>${Meneo.va()?Meneo.agarra('bolos','Agarrar la bola'):'<button class="btn big red" data-m="bolt">Tirar recto</button>'}<button class="btn" data-m="bolm" data-v="1" aria-label="Más a la derecha">▶</button></div></div>`,'boJ'+E.k+Meneo.n()]}
 /* de lado se coloca la bola; en cuanto el dedo sube, ya es el tiro: hacia dónde va, a qué velocidad y si se curva */
 document.addEventListener('pointerdown',e=>{if(e.target.id!=='boc'||e.isPrimary===false||env)return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(x){}dedo={x:e.clientX,y:e.clientY,x0:mio.x,l:[[e.clientX,e.clientY,e.timeStamp]],sube:0}});
 document.addEventListener('pointermove',e=>{if(!dedo||e.target.id!=='boc')return;const w=e.target.clientWidth;if(!dedo.sube){if(dedo.y-e.clientY>22){dedo.sube=1;dedo.l=[[e.clientX,e.clientY,e.timeStamp]]}else{mio.x=Math.max(-1,Math.min(1,dedo.x0+(e.clientX-dedo.x)/(w*.32)));if(e.clientY>dedo.y)dedo.y=e.clientY}}else dedo.l.push([e.clientX,e.clientY,e.timeStamp]);dibuja()});
 function gesto(l,alto){/* de los puntos del dedo al tiro, o nada si ha sido muy corto */
  const p=l[0],q=l.at(-1),dx=q[0]-p[0],dy=p[1]-q[1],s=Math.hypot(dx,dy);if(dy<alto*.1)return null;const ms=Math.max(16,q[2]-p[2]),v=s/ms/(alto/400);/* cuánto se separa el camino de la recta, hacia un lado u otro */let c=0;l.forEach(u=>{const k=((u[0]-p[0])*dy+(u[1]-p[1])*dx)/s;if(Math.abs(k)>Math.abs(c))c=k});const fi=l.length>4?Math.abs(c)/s<.045?0:Math.max(-1,Math.min(1,-c/s*4)):0;
  return{a:Math.atan2(dx,dy)*.16,f:(v-.25)/1.9,e:fi}}
 document.addEventListener('pointerup',e=>{const d=dedo;dedo=null;if(!d||e.target.id!=='boc')return;if(d.sube){d.l.push([e.clientX,e.clientY,e.timeStamp]);const v=gesto(d.l,e.target.clientHeight);if(v){tira({x:mio.x,...v});return}}dibuja()});
 document.addEventListener('pointercancel',()=>{if(dedo){dedo=null;dibuja()}});addEventListener('resize',()=>dibuja());
 Object.assign(ACM,{bolm:b=>{memoria();mio.x=Math.max(-1,Math.min(1,mio.x+(+b.dataset.v)*.1));dibuja()},bolt:()=>{memoria();tira({x:mio.x,a:0,f:.6,e:0})}});
 const pie=()=>{const t=(E.d.tabf||{})[(yo()||{}).id];if(!t)return '';const p=t.filter(x=>x[0]===10).length;return `<p>${E.uno?'Hicisteis':'Hiciste'} ${total(t)} puntos${p?p===1?', con un pleno':', con '+p+' plenos':''}.</p>`};

 const PASOS=['Cada uno tiene su calle en la tele, y la bola sale en cuanto tiráis.','En el móvil, colocad la bola moviendo el dedo a los lados y deslizadlo hacia arriba para tirar. Si lo curváis, coge efecto. O mantened pulsado, balancead el brazo y soltad.','Son tres turnos de dos tiros. Tirar los diez de una vez vale 15 puntos; en dos veces, 13. Tras un pleno, uno de exhibición: no cuenta.'];
 JUEGOS.push({id:ID,min:2,seg:24,mas:8,grupo:'movil',moviles:'equipo',rondas:1,isla:'todos',musica:'rapido',que:'Una bolera entera, con efecto y plenos',tono:['rapido','risa'],name:'Los bolos',wl:['Los','bolos'],color:'#8a3a4a',
  pasos:[...PASOS,'Más turrones cuantos más puntos. Cada pleno da 1 más, hasta 2.'],eqp:[...PASOS,'Cobra el equipo con más puntos: 5 turrones. Cada pleno da 1 más, hasta 2.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};CON_SUSPENSE.push(ID);
 DIB.bolos=()=>dibu('<g stroke-width="6"><path d="M64 150q-22-46-6-78 6-14 2-26a16 16 0 1 1 32 0q-4 12 2 26 16 32-6 78Z" fill="#fffaf0"/><path d="M60 60h32M59 70h34" stroke="#c8281c"/><path d="M118 150q-22-46-6-78 6-14 2-26a16 16 0 1 1 32 0q-4 12 2 26 16 32-6 78Z" fill="#fffaf0"/><path d="M114 60h32M113 70h34" stroke="#c8281c"/><circle cx="100" cy="140" r="42" fill="#1f6f78"/></g><g fill="#1b120c" stroke="none"><circle cx="88" cy="122" r="6"/><circle cx="106" cy="118" r="6"/><circle cx="100" cy="134" r="6"/></g>');
 const J={lanza,postura,oye,viva,atr,plantea,recibe,cierra,sigue,suelta,tele,fin,movil,pie,tres,plano,gesto,total,vale,mio,dibuja};Fiesta.reg(ID,J);return J
})();
