/* ================= MINIGOLF: hoyos enormes, a varios golpes, todos a la vez =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Golf en unas pocas líneas. Cómo rueda la bola y los mapas, en golf-motor.js; el 3D común, en escena3d.js.
   Una ronda es un hoyo y tiene hasta H.GOLPES golpes, cada uno con su G.k: jugar → suspense (ruedan) → jugar… y al último, reveal. El móvil manda {a: ángulo, f: fuerza};
   la tele calcula al cerrar dónde acaba cada bola, lo guarda en G.d.res y las echa a rodar. G.d.pos es dónde está cada uno, y solo cambia al pasar al golpe siguiente
   (`sigue`, desde revelar): así, si la tele se recarga con las bolas en marcha, salen otra vez del mismo sitio. Sin 3D se pinta el mismo hoyo plano, como en el móvil.
   En cuanto alguien la mete, a los demás les queda un último golpe (G.d.ul), con menos tiempo: quien ya ha entrado no espera más de un golpe. */
const Golf=(()=>{
 const H=GolfMotor,VISTOS='calo-golf',es=()=>typeof G!=='undefined'&&!!G&&G.juego==='golf';
 const hoyo=d=>H.de(d.h,d.es);
 const metros=d=>d<1?Math.max(1,Math.round(d*100))+' cm':d.toFixed(1).replace('.',',')+' m',falta=r=>r.e==='dentro'?r.n===1?'¡Hoyo en uno!':'¡Dentro!':r.e==='agua'?'Al agua':'A '+metros(r.d);

 /* ---- qué hoyo toca: al azar, sin repetir mientras queden ---- */
 function plantea(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTOS))||[]}catch(e){}v=v.filter(i=>H.HOYOS.some(h=>h.id===i));let q=H.HOYOS.filter(h=>!v.includes(h.id));if(!q.length){const u=v.at(-1);v=[];q=H.HOYOS.filter(h=>h.id!==u)}
  const h=q[Math.floor(Math.random()*q.length)];v.push(h.id);try{localStorage.setItem(VISTOS,JSON.stringify(v))}catch(e){}
  return{q:h.n,h:h.id,es:Math.random()<.5?1:0,golpe:1,pos:{},res:{}}}
 function recibe(p,v){if((G.d.pos[p.id]||{}).ent||!v||!Number.isFinite(v.a)||!Number.isFinite(v.f)||Math.abs(v.a)>Math.PI+.01)return null;return{a:+v.a.toFixed(4),f:+Math.max(.05,Math.min(1,v.f)).toFixed(3)}}
 /* cómo queda cada uno tras este golpe: {x,y,d,m: monedas, ent: en qué golpe entró} */
 const ultimo=d=>d.ul||H.GOLPES,ULTIMO=10;/* segundos para apuntar el último golpe tras entrar alguien */
 const queda=(d,i)=>{const r=(d.res||{})[i],p=d.pos[i];return r?{x:r.x,y:r.y,d:r.d,m:r.m,ent:r.e==='dentro'?d.golpe:0}:p||null};
 function cierra(ids){
  const d=G.d,h=hoyo(d);d.res={};ids.forEach(i=>{const v=G.resp[i],p=d.pos[i];if(!v||v.x||p&&p.ent)return;const r=H.simula(h,v.a,v.f,p&&[p.x,p.y],p&&p.m);d.res[i]={a:v.a,f:v.f,e:r.est,d:r.d,t:r.t,x:r.x,y:r.y,m:r.m,n:d.golpe}});
  d.ul=H.ultimo(d.golpe,d.ul,Object.values(d.res).some(r=>r.e==='dentro'));if(!d.ul)delete d.ul;
  if(!d.fin&&d.golpe<ultimo(d)&&!juegan().every(p=>(queda(d,p.id)||{}).ent)){d.mas=1;if(Object.keys(d.res).length)suelta();else sigue();return}
  /* el último: gana quien ha entrado en menos golpes, y detrás, quien se queda más cerca. De propina, 2 como mucho: las monedas y entrar en uno o dos golpes */
  d.mas=0;d.fin=1;const l=lista().map(p=>p.id).filter(i=>queda(d,i));d.tab=Object.fromEntries(l.map(i=>{const q=queda(d,i);return[i,{e:q.ent?'dentro':'para',d:q.d,n:q.ent,m:q.m.length}]}));
  const x=i=>d.tab[i].n?100-d.tab[i].n:-d.tab[i].d;d.ord=Object.fromEntries(l.map(i=>[i,x(i)]));/* el puesto de cada uno en la isla */
  const pts=l.length?Reglas.cercania(l.map(i=>({id:i,x:x(i)})),Math.max(G.n||0,l.length),deEquipos()):{};d.por={};
  l.forEach(i=>{const t=d.tab[i],p=[];if(t.n&&t.n<3)p.push(t.n===1?'Hoyo en uno':'En dos golpes');if(t.m)p.push(t.m===1?'Una moneda':t.m+' monedas');const n=Math.min(2,(t.n&&t.n<3?2:0)+t.m);if(n){pts[i]=(pts[i]||0)+n;d.por[i]=p.map((x,k)=>k?x[0].toLowerCase()+x.slice(1):x).join(' y ')+': +'+n}});
  const m=l.slice().sort((a,b)=>x(b)-x(a))[0];d.sol=!m?'Nadie ha golpeado':d.tab[m].n===1?'¡Hoyo en uno!':G.j[m].n+(d.tab[m].n?', en '+d.tab[m].n+' golpes':', a '+metros(d.tab[m].d));repartir(pts)}
 /* de un golpe al siguiente. Lo llama revelar(), venga del reloj, de «Enseñar ya» o de una recarga */
 function sigue(){
  const d=G.d;if(!es()||!d.mas)return false;Object.keys(d.res).forEach(i=>{d.pos[i]=queda(d,i)});d.mas=0;d.res={};d.golpe++;G.k=azar(4);G.paso=0;G.resp={};lista().forEach(p=>{if((d.pos[p.id]||{}).ent)G.resp[p.id]={x:1}});
  G.tot=d.ul===d.golpe?ULTIMO:Math.max(12,Math.round(segDe('golf')*.62));G.hasta=Date.now()+G.tot*1000;music('rapido');fase('jugar');if(d.ul===d.golpe)sello('¡Último golpe!');return true}

 /* ================= EL HOYO DESDE ARRIBA, en un lienzo: el móvil y la tele sin 3D ================= */
 const limites=h=>{const x=h.s.map(p=>p[0]),y=h.s.map(p=>p[1]);return{x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)}};
 /* o: {a,f} la puntería; t: segundos, para las aspas; bolas: [{x,y,c,i}]; tumba: el hoyo, de izquierda a derecha */
 function plano(c,h,o={}){
  const g=c.getContext('2d'),L=limites(h),W=c.width,A=c.height,an=L.x1-L.x0+1,al=L.y1-L.y0+1,k=o.vista?W/o.vista.an:o.tumba?Math.min(W/al,A/an):Math.min(W/an,A/al),mx=o.vista?o.vista.x:(L.x0+L.x1)/2,my=o.vista?o.vista.y:(L.y0+L.y1)/2;
  const P=o.tumba?(x,y)=>[W/2+(y-my)*k,A/2+(x-mx)*k]:(x,y)=>[W/2+(x-mx)*k,A/2-(y-my)*k],TI='#1b120c';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,A);g.lineJoin=g.lineCap='round';
  const camino=l=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)))},redondo=(x,y,r)=>{g.beginPath();g.arc(...P(x,y),r*k,0,7)},contorno=()=>{camino(h.s);g.closePath()};
  contorno();g.strokeStyle=TI;g.lineWidth=k*.62;g.stroke();g.strokeStyle='#c8281c';g.lineWidth=k*.42;g.stroke();g.save();g.setLineDash([k*.5,k*.5]);g.lineCap='butt';g.strokeStyle='#fff6dc';g.stroke();g.restore();
  g.save();contorno();g.clip();g.fillStyle='#4f9a4a';g.fillRect(0,0,W,A);g.fillStyle='#5cab55';for(let y=Math.floor(L.y0);y<L.y1;y+=2){const a=P(L.x0,y),b=P(L.x1,y+1);g.fillRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))}
  (h.a||[]).forEach(([x,y,r])=>{redondo(x,y,r);g.fillStyle='#ecd08a';g.fill();g.strokeStyle='#b98f45';g.lineWidth=k*.08;g.stroke()});
  (h.g||[]).forEach(([x,y,w,t])=>{const a=P(x,y),b=P(x+w,y+t),X=Math.min(a[0],b[0]),Y=Math.min(a[1],b[1]),w1=Math.abs(b[0]-a[0]),h1=Math.abs(b[1]-a[1]);g.fillStyle='#3f93b5';g.fillRect(X,Y,w1,h1);g.strokeStyle=TI;g.lineWidth=k*.09;g.strokeRect(X,Y,w1,h1);g.strokeStyle='#cfeaf2';for(let i=0;i<3;i++){g.beginPath();g.moveTo(X+w1*(.2+i*.2),Y+h1*(.25+i*.25));g.lineTo(X+w1*(.4+i*.2),Y+h1*(.25+i*.25));g.stroke()}});
  const caja=([x,y,w,t])=>{const a=P(x,y),b=P(x+w,y+t);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])]};
  (h.i||[]).forEach(q=>{const[X,Y,w,t]=caja(q);g.fillStyle='#cdeefa';g.fillRect(X,Y,w,t);g.strokeStyle='#ffffff';g.lineWidth=k*.1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(X+w*(.08+i*.18),Y+t*(.3+i%2*.35));g.lineTo(X+w*(.16+i*.18),Y+t*(.18+i%2*.35));g.stroke()}});
  (h.v||[]).forEach(q=>{const[X,Y,w,t]=caja(q);g.fillStyle='#e0701a';g.fillRect(X,Y,w,t);g.strokeStyle=TI;g.lineWidth=k*.07;g.strokeRect(X,Y,w,t);const a=Math.atan2(q[4],q[5]),cx=q[0]+q[2]/2,cy=q[1]+q[3]/2;g.strokeStyle='#ffe27a';g.lineWidth=k*.15;[-.4,.05,.5].forEach(d=>{const p=(u,v)=>[cx+Math.sin(a)*v+Math.cos(a)*u,cy+Math.cos(a)*v-Math.sin(a)*u];camino([p(-.45,d-.35),p(0,d),p(.45,d-.35)]);g.stroke()})});
  (h.p||[]).forEach(([a,b,c,d])=>{camino([[a,b],[c,d]]);g.setLineDash([k*.2,k*.25]);g.strokeStyle='#ffffffaa';g.lineWidth=k*.1;g.stroke();g.setLineDash([]);[[a,b,'#120c08'],[c,d,'#8be08f']].forEach(([x,y,f])=>{redondo(x,y,H.RT);g.fillStyle=f;g.fill();g.strokeStyle='#2f8a3e';g.lineWidth=k*.2;g.stroke()})});
  /* rampas: tablas con flechas */
  (h.j||[]).forEach(q=>{const[X,Y,w,t]=caja(q);g.fillStyle='#b98046';g.fillRect(X,Y,w,t);g.strokeStyle=TI;g.lineWidth=k*.12;g.strokeRect(X,Y,w,t);const a=q[4],cx=q[0]+q[2]/2,cy=q[1]+q[3]/2;g.strokeStyle='#fff6dc';g.lineWidth=k*.18;[-.3,.3].forEach(d=>{const p=(u,v)=>[cx+Math.sin(a)*v+Math.cos(a)*u,cy+Math.cos(a)*v-Math.sin(a)*u];camino([p(-.6,d-.35),p(0,d+.1),p(.6,d-.35)]);g.stroke()})});
  /* las lomas, con curvas de nivel; las flechas dicen hacia dónde empujan */
  (h.l||[]).forEach(([x,y,r,z])=>{[1,.72,.44].forEach((q,i)=>{redondo(x,y,r*q);g.fillStyle=z>0?`rgba(255,246,170,${.13+i*.05})`:`rgba(20,40,15,${.12+i*.05})`;g.fill();g.strokeStyle='#1b120c55';g.lineWidth=k*.05;g.stroke()});
   g.strokeStyle='#1b120c99';g.lineWidth=k*.08;for(let i=0;i<6;i++){const w=i*Math.PI/3+.5,[a,b]=z>0?[.58,.86]:[.9,.62],u=[x+Math.cos(w)*r*a,y+Math.sin(w)*r*a],v=[x+Math.cos(w)*r*b,y+Math.sin(w)*r*b],q=Math.atan2(v[1]-u[1],v[0]-u[0]);camino([u,v]);g.stroke();camino([[v[0]+Math.cos(q+2.6)*.22,v[1]+Math.sin(q+2.6)*.22],v,[v[0]+Math.cos(q-2.6)*.22,v[1]+Math.sin(q-2.6)*.22]]);g.stroke()}});
  g.restore();
  (h.m||[]).forEach(m=>{camino([[m[0],m[1]],[m[2],m[3]]]);g.strokeStyle=TI;g.lineWidth=k*.36;g.stroke();g.strokeStyle='#8a5a2b';g.lineWidth=k*.2;g.stroke()});
  (h.b||[]).forEach(([x,y,r])=>{redondo(x,y,r);g.fillStyle='#f0b428';g.fill();g.strokeStyle=TI;g.lineWidth=k*.1;g.stroke();redondo(x,y,r*.45);g.fillStyle='#c8281c';g.fill()});
  (h.e||[]).forEach(e=>{const ce=H.cerrada(e,o.t||0);camino([[e[0],e[1]],[e[2],e[3]]]);g.strokeStyle=TI;g.lineWidth=k*.4;g.globalAlpha=ce?1:.35;g.stroke();g.strokeStyle='#c8281c';g.lineWidth=k*.24;g.stroke();g.save();g.setLineDash([k*.35,k*.35]);g.lineCap='butt';g.strokeStyle='#fff6dc';g.stroke();g.restore();g.globalAlpha=1});
  (h.k||[]).forEach(c=>{camino([[c[0],c[1]],[c[2],c[3]]]);g.setLineDash([k*.2,k*.3]);g.strokeStyle='#1b120c88';g.lineWidth=k*.12;g.stroke();g.setLineDash([]);const[x,y]=H.cruza(c,o.t||0);redondo(x,y,c[4]);g.fillStyle='#7a3b6b';g.fill();g.strokeStyle=TI;g.lineWidth=k*.1;g.stroke();[-.25,.25].forEach(d=>{redondo(x+d,y+.1,.13);g.fillStyle='#fff';g.fill()})});
  (h.o||[]).forEach(([x,y],i)=>{if(o.ya&&o.ya.includes(i))return;redondo(x,y,.42);g.fillStyle='#ffd94a';g.fill();g.strokeStyle=TI;g.lineWidth=k*.1;g.stroke();redondo(x,y,.2);g.strokeStyle='#b97c10';g.stroke()});
  redondo(...h.fin,H.RH);g.fillStyle=TI;g.fill();const[fx,fy]=P(...h.fin);g.strokeStyle=TI;g.lineWidth=k*.1;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-k*1.5);g.stroke();g.beginPath();g.moveTo(fx,fy-k*1.5);g.lineTo(fx+k*.9,fy-k*1.15);g.lineTo(fx,fy-k*.8);g.closePath();g.fillStyle='#c8281c';g.fill();g.stroke();
  (h.w||[]).forEach(w=>{const q=H.aspa(w,o.t||0);camino([[q[0],q[1]],[q[2],q[3]]]);g.strokeStyle=TI;g.lineWidth=k*.38;g.stroke();g.strokeStyle='#f0b428';g.lineWidth=k*.2;g.stroke();redondo(w[0],w[1],.26);g.fillStyle='#c8281c';g.fill();g.strokeStyle=TI;g.lineWidth=k*.08;g.stroke()});
  if(o.f){const[x,y]=o.yo||h.ini,n=1.2+o.f*4.2,X=x+Math.sin(o.a)*n,Y=y+Math.cos(o.a)*n;camino([[x,y],[X,Y]]);g.setLineDash([k*.28,k*.3]);g.strokeStyle=TI;g.lineWidth=k*.26;g.stroke();g.strokeStyle='#fff6dc';g.lineWidth=k*.13;g.stroke();g.setLineDash([]);
   const p=q=>[X+Math.sin(o.a+q)*.42,Y+Math.cos(o.a+q)*.42];camino([p(0),p(2.4),p(-2.4)]);g.closePath();g.fillStyle='#fff6dc';g.fill();g.strokeStyle=TI;g.lineWidth=k*.09;g.stroke()}
  /* si el hoyo no se ve, una banderita en el borde dice hacia dónde queda */
  if(o.vista){const m=16*(W/c.clientWidth||1),X=Math.max(m,Math.min(W-m,fx)),Y=Math.max(m,Math.min(A-m,fy));if(X!==fx||Y!==fy){const w=Math.atan2(fy-Y,fx-X);g.save();g.translate(X,Y);g.beginPath();g.arc(0,0,m*.85,0,7);g.fillStyle='#c8281c';g.fill();g.strokeStyle=TI;g.lineWidth=m*.16;g.stroke();g.rotate(w);g.beginPath();g.moveTo(m*.5,0);g.lineTo(-m*.3,m*.42);g.lineTo(-m*.3,-m*.42);g.closePath();g.fillStyle='#fff6dc';g.fill();g.restore()}}
  (o.bolas||[{x:h.ini[0],y:h.ini[1],c:'#fffaf0'}]).forEach(b=>{if(b.oculta)return;redondo(b.x,b.y,Math.max((b.r||.36)*(1+(b.z||0)*.6),5/k));g.fillStyle=b.c;g.fill();g.strokeStyle=TI;g.lineWidth=k*.09;g.stroke()})}

 /* ================= EL HOYO EN 3D ================= */
 const NIEVE=0xeaf3f6;let mundo=null;
 /* los escenarios: el cielo, el suelo de alrededor, los dos verdes, la valla y lo que hay. Cada cosa ocupa su sitio de verdad y no pisa el campo ni a otra */
 const C3=typeof Cosas3D!=='undefined'?Cosas3D:null;
 /* la noria y el tiovivo de la feria, de piezas sueltas como las de cosas3d.js */
 function noria(){const c=C3,g=c.G3(),R=2.3,Y=2.9,COL=[0xe0407a,0x1f6f78,0xf0b428,0x7a3bb0,0x2f8a3e,0xc8281c];[-1,1].forEach(s=>{[-1,1].forEach(k=>{const p=c.pz(g,c.caja(.16,3.3,.16),0x3a3f52,k*.75,1.5,s*.45,.02);p.rotation.z=k*.24});const a=c.pz(g,c.toro(R,.07,Math.PI*2,30),0xfff6dc,0,Y,s*.35,.02);void a});
  for(let i=0;i<8;i++){const w=i*Math.PI/4,x=Math.cos(w)*R,y=Y+Math.sin(w)*R,r=c.pz(g,c.caja(R*2,.07,.07),0xfff6dc,0,Y,0,.01);r.rotation.z=w;c.pz(g,c.caja(.5,.42,.5),COL[i%6],x,y-.35,0,.025);c.pz(g,c.bola(.1,8),0xffe27a,x,y,.4,0)}c.pz(g,c.cil(.2,.2,1,12),0xc8281c,0,Y,0,.02).rotation.x=Math.PI/2;return g}
 function tiovivo(){const c=C3,g=c.G3(),COL=[0xe0407a,0x1f6f78,0xf0b428,0x7a3bb0];c.pz(g,c.cil(1.9,1.95,.3,20),0xc8281c,0,.15,0,.03);c.pz(g,c.cil(.12,.12,2.6,10),0xf0b428,0,1.5,0,.02);for(let i=0;i<8;i++){const t=c.pz(g,c.cono(1.05,1,3),i%2?0xfff6dc:0xe0407a,Math.cos(i*Math.PI/4)*.9,3.05,Math.sin(i*Math.PI/4)*.9,.02);t.rotation.y=-i*Math.PI/4}c.pz(g,c.cono(2.1,.9,16),0xe0407a,0,3.2,0,.03);c.pz(g,c.bola(.18,10),0xf0b428,0,3.75,0,.02);
  for(let i=0;i<6;i++){const w=i*Math.PI/3,x=Math.cos(w)*1.35,z=Math.sin(w)*1.35;c.pz(g,c.cil(.04,.04,2.4,6),0xfff6dc,x,1.5,z,.01);const b=c.pz(g,c.caja(.7,.36,.24),COL[i%4],x,.95+(i%2)*.3,z,.025);b.rotation.y=-w;c.pz(g,c.bola(.15,8),COL[i%4],x+Math.cos(w+Math.PI/2)*.38,1.18+(i%2)*.3,z+Math.sin(w+Math.PI/2)*.38,.02)}return g}
 const TEMA={
  puerto:{cielo:0x7cc6dc,suelo:0xe9cf95,t:'revoco',v:[0x5aa24f,0x6cb65f],va:[0x1f6f78,0xfff6dc],pie:0xcbb391,luz:[1.45,2.1],
   grandes:c=>[[c.faro,.95],[c.molino,.95],[c.fuente,.9],[c.barca,1.1,0xc8281c]],cosas:c=>[[c.palmera,1.05],[c.sombrilla,1],[c.palmera,.95],[c.puesto,.95],[c.casa,1],[c.roca,.9],[c.palmera,1.1],[c.castillo,.9],[c.arbusto,1],[c.cajon,.9]]},
  fabrica:{cielo:0x1d2f52,suelo:0x82759a,t:'nieve',v:[0x4f9a4a,0x62b35a],va:[0xc8281c,0xfff6dc],pie:0x7d7088,luz:[1.5,2],noche:1,copos:1,
   grandes:c=>[[c.fabrica,.8],[c.grua,.95],[c.caldera,1.15],[c.locomotora,1.3]],cosas:c=>[[c.abeto,1,1,1],[c.farola,1.1],[c.pila,1],[c.caldera,.9],[c.bloques,1.1],[c.abeto,1.2,1],[c.tambor,1.1],[c.cajon,1],[c.farola,1.1],[c.muneco,.9]]},
  /* la feria de noche, con noria y tiovivo; y el pueblo en fiestas, con su plaza */
  feria:{cielo:0x1d2f52,suelo:0x8a7458,t:'revoco',v:[0x4f9a4a,0x62b35a],va:[0xe0407a,0xfff6dc],pie:0x6d5f7a,luz:[1.55,2],noche:1,tapa:0xf0b428,
   grandes:c=>[[noria,1.3],[tiovivo,1.15],[c.puesto,1.15,1],[c.puesto,1.15,3]],cosas:c=>[[c.farola,1.1],[c.puesto,.95],[c.cajon,1],[c.sombrilla,1],[c.tambor,1],[c.farola,1.1],[c.arbusto,1],[c.banco,1.2],[c.puesto,.9],[c.sombrilla,.9]]},
  pueblo:{cielo:0x8cc6e8,suelo:0xd9c9a0,t:'revoco',v:[0x4f9a4a,0x5fae58],va:[0xc8281c,0xf0b428],pie:0xb7a68c,luz:[1.45,2.1],tapa:0xf0b428,
   grandes:c=>[[c.iglesia,1.05],[c.fuente,.95],[c.molino,.9],[c.casa,1.15,2]],cosas:c=>[[c.casa,1],[c.arbusto,1],[c.farola,1.1],[c.banco,1.2],[c.casa,1],[c.flores,1.4],[c.puesto,.95],[c.roca,.9],[c.arbusto,1],[c.cajon,.9]]},
  montana:{cielo:0x9cc9e6,suelo:0xe9f3f9,t:'nieve',v:[0x4f9a4a,0x5fae58],va:[0x2f7a45,0xfff6dc],pie:0x9c948c,luz:[1.35,1.9],nieva:1,
   grandes:c=>[[c.iglesia,1.05,1],[c.cabana,1.1],[c.pista,.95],[c.cabana,1]],cosas:c=>[[c.abeto,1.15,1],[c.casa,1,0,1,1],[c.abeto,1,1,1],[c.muneco,1],[c.abeto,1.3,1],[c.roca,1,0,1],[c.cabana,.95],[c.abeto,.95,1],[c.arbusto,1,0,1],[c.regalo,.9,0xc8281c]]}};
 function levanta(d){
  const T=Escena3D.T,{mat,pieza}=Escena3D,h=hoyo(d),L=limites(h),cl=d.h+d.es;if(mundo&&mundo.cl===cl)return mundo;if(mundo){Escena3D.libera(mundo.e);mundo=null}if(typeof Padel!=='undefined')Padel.suelta();Maquina.suelta();
  const e=new T.Scene(),TE=TEMA[h.t]||TEMA.fabrica,noche=new T.Color(TE.cielo),al=L.y1-L.y0,deco=new T.Group(),V=(x,y,z=0)=>new T.Vector3(x,z,-y);e.background=noche;e.fog=new T.Fog(noche,48,120);
  e.add(new T.HemisphereLight(TE.noche?0xcfdcff:0xffffff,0x7b6a58,TE.luz[0]));const sol=new T.DirectionalLight(0xffeccb,TE.luz[1]);const am=Math.max(al,L.x1-L.x0)/2+3;sol.position.set(L.x0-9,24,-al/2+13);sol.target.position.set(0,0,-al/2);sol.castShadow=true;sol.shadow.mapSize.set(3072,3072);Object.assign(sol.shadow.camera,{left:-am,right:am,top:am,bottom:-am,near:1,far:80});sol.shadow.bias=-.0012;sol.shadow.normalBias=.03;e.add(sol,sol.target);
  /* la hierba: cuadritos a dos verdes, con la altura de las lomas. Los que caen en el agua no están */
  const dentro=(x,y)=>{let c=false;const s=h.s;for(let i=0,j=s.length-1;i<s.length;j=i++)if(s[i][1]>y!==s[j][1]>y&&x<(s[j][0]-s[i][0])*(y-s[i][1])/(s[j][1]-s[i][1])+s[i][0])c=!c;return c};
  const Q=.2,po=[],co=[],no=[],c1=new T.Color(TE.v[0]),c2=new T.Color(TE.v[1]),uv=[],cq=new T.Color(),z=(x,y)=>H.altura(h,x,y),nor=(x,y)=>{const a=z(x+.05,y)-z(x-.05,y),b=z(x,y+.05)-z(x,y-.05),l=Math.hypot(a,b,.1);return[-a/l,.1/l,b/l]};
  for(let x=L.x0;x<L.x1-1e-6;x+=Q)for(let y=L.y0;y<L.y1-1e-6;y+=Q){const cx=x+Q/2,cy=y+Q/2;if(![[x,y],[x+Q,y],[x,y+Q],[x+Q,y+Q]].some(p=>dentro(...p))||H.enAgua(h,cx,cy))continue;cq.copy((Math.floor(cy)&1)^(Math.floor((cx+50)/2)&1)?c1:c2);const a=z(cx,cy);if(a)cq.offsetHSL(0,0,Math.max(-.08,Math.min(.1,a*.2)));
   [[x,y],[x+Q,y],[x+Q,y+Q],[x,y],[x+Q,y+Q],[x,y+Q]].forEach(([u,v])=>{po.push(u,z(u,v),-v);no.push(...nor(u,v));co.push(cq.r,cq.g,cq.b);uv.push(u*.3,v*.3)})}
  const suelo=new T.BufferGeometry();suelo.setAttribute('position',new T.Float32BufferAttribute(po,3));suelo.setAttribute('normal',new T.Float32BufferAttribute(no,3));suelo.setAttribute('color',new T.Float32BufferAttribute(co,3));suelo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const ms=new T.Mesh(suelo,mat(0xffffff,{vertexColors:true,map:C3.tex('aguja')}));ms.receiveShadow=true;e.add(ms);
  const base=new T.Shape(h.s.map(p=>new T.Vector2(p[0],p[1]))),mb=new T.Mesh(new T.ShapeGeometry(base),new T.MeshBasicMaterial({color:0x1b3b4d}));mb.rotation.x=-Math.PI/2;mb.position.y=-.7;e.add(mb);
  const disco=(x,y,r,c,a)=>{const m=new T.Mesh(new T.CircleGeometry(r,40),mat(c));m.rotation.x=-Math.PI/2;m.position.set(x,a+z(x,y),-y);m.receiveShadow=true;e.add(m);return m};
  (h.a||[]).forEach(([x,y,r])=>{disco(x,y,r+.07,0xb98f45,.012);disco(x,y,r,0xf0d694,.02)});
  const aguas=(h.g||[]).map(([x,y,w,t])=>{const m=new T.Mesh(new T.PlaneGeometry(w,t),new T.MeshBasicMaterial({color:0x4aa6c8,transparent:true,opacity:.9}));m.rotation.x=-Math.PI/2;m.position.set(x+w/2,-.17,-(y+t/2));Luz3D.agua(m);e.add(m);for(const[ax,ay,aw,at]of[[x,y,w,.05],[x,y+t-.05,w,.05],[x,y,.05,t],[x+w-.05,y,.05,t]]){const o=new T.Mesh(new T.BoxGeometry(aw,.34,at),mat(0x2f6e2c));o.position.set(ax+aw/2,-.17,-(ay+at/2));e.add(o)}return m});
  /* hielo, turbos y tubos */
  /* el hielo va a cuadritos, como la hierba, para no tapar el agua ni salirse de la valla */
  {const p=[],u=[],qi=.1;(h.i||[]).forEach(([x,y,w,t])=>{for(let a=x;a<x+w-1e-6;a+=Q)for(let b=y;b<y+t-1e-6;b+=Q){if(!dentro(a+qi,b+qi)||H.enAgua(h,a+qi,b+qi))continue;[[0,0],[Q,0],[Q,Q],[0,0],[Q,Q],[0,Q]].forEach(([c,d])=>{p.push(a+c,z(a+c,b+d)+.014,-(b+d));u.push((a+c)*.3,(b+d)*.3)})}});
   if(p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:0xbfeaf8,map:C3.tex('nieve'),emissive:0x2a5a70}));m.receiveShadow=true;e.add(m)}}
  const flechas=[];(h.v||[]).forEach(([x,y,w,t,u,v])=>{const m=new T.Mesh(new T.PlaneGeometry(w,t),mat(0xc85a14));m.rotation.x=-Math.PI/2;m.position.set(x+w/2,.016,-(y+t/2));m.receiveShadow=true;e.add(m);const a=Math.atan2(u,v),s=new T.Shape();[[-.5,-.2],[0,.25],[.5,-.2],[.5,.08],[0,.53],[-.5,.08]].forEach(([p,q],i)=>s[i?'lineTo':'moveTo'](p,q));const G=new T.ShapeGeometry(s);for(let i=0;i<3;i++){const f=new T.Mesh(G,new T.MeshBasicMaterial({color:0xffe27a,transparent:true}));f.rotation.set(-Math.PI/2,0,-a);f.c=[x+w/2,y+t/2,Math.sin(a),Math.cos(a),i/3,t];e.add(f);flechas.push(f)}});
  (h.p||[]).forEach(([a,b,c,d,g])=>{[[a,b,0],[c,d,1]].forEach(([x,y,k])=>{const q=new T.Group(),t=pieza(C3.lat([[H.RT+.05,0],[H.RT+.12,0],[H.RT+.12,.2],[H.RT+.24,.2],[H.RT+.24,.42],[H.RT+.02,.42],[H.RT+.02,.02]],28),0x2f8a3e,.03);q.add(t);const n=new T.Mesh(new T.CircleGeometry(H.RT+.03,28),new T.MeshBasicMaterial({color:0x0c1a0e}));n.rotation.x=-Math.PI/2;n.position.y=.05;q.add(n);if(k){/* la salida, tumbada hacia donde escupe */q.rotation.set(Math.PI/2,0,0,'YXZ');q.rotation.y=Math.PI-g}q.position.set(x-(k?Math.sin(g)*.75:0),k?.62:.005,-(y-(k?Math.cos(g)*.75:0)));if(!k)q.scale.y=.35;e.add(q)})});
  /* la valla: un bastón de caramelo que da la vuelta, por fuera de la línea en la que rebota la bola */
  const area=h.s.reduce((a,p,i)=>{const q=h.s[(i+1)%h.s.length];return a+p[0]*q[1]-q[0]*p[1]},0),sg=area>0?1:-1;
  h.s.forEach((p,i)=>{const q=h.s[(i+1)%h.s.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=uy*sg,ny=-ux*sg,n=Math.max(1,Math.round(l/.9));
   for(let j=0;j<n;j++){const w=l/n,m=pieza(new T.BoxGeometry(w+.001,.62,.34),TE.va[(i+j)%2],.035);m.position.copy(V(p[0]+ux*w*(j+.5)+nx*.17,p[1]+uy*w*(j+.5)+ny*.17,.06));m.rotation.y=Math.atan2(uy,ux);deco.add(m)}C3.pz(deco,C3.tx('piedra',new T.BoxGeometry(l+.5,.75,.55)),TE.pie,0,0,0,.035);{const m=deco.children.at(-1);m.position.copy(V((p[0]+q[0])/2+nx*.24,(p[1]+q[1])/2+ny*.24,-.42));m.rotation.y=Math.atan2(uy,ux)}
   const t=pieza(new T.SphereGeometry(.31,16,12),0xf0b428,.05);t.position.copy(V(p[0]+(nx+0)*.12,p[1]+ny*.12,.36));deco.add(t)});
  (h.m||[]).forEach(([a,b,c,f])=>{const l=Math.hypot(c-a,f-b),m=C3.pz(new T.Group(),C3.tx('tabla',new T.BoxGeometry(l,.5,.16)),0xa06a38,0,0,0,.035);m.position.copy(V((a+c)/2,(b+f)/2,.22));m.rotation.y=Math.atan2(f-b,c-a);e.add(m);const n=pieza(new T.BoxGeometry(l,.1,.26),TE.tapa||NIEVE,.03);n.position.copy(m.position).y=.5;n.rotation.y=m.rotation.y;e.add(n)});
  (h.b||[]).forEach(([x,y,r],i)=>{const g=new T.Group(),p=pieza(new T.CylinderGeometry(r*.9,r,.55,24),0xfff6dc,.05);p.position.y=.27;const s=pieza(new T.SphereGeometry(r*1.12,24,14,0,Math.PI*2,0,Math.PI/2),0xc8281c,.05);s.position.y=.5;g.add(p,s);for(let k=0;k<5;k++){const o=new T.Mesh(new T.SphereGeometry(r*.17,10,8),mat(0xfff6dc)),w=k*1.257+i;o.position.set(Math.cos(w)*r*.8,.5+r*.72,Math.sin(w)*r*.8);g.add(o)}g.position.copy(V(x,y,z(x,y)));g.pos=[x,y];g.toca=0;e.add(g);(e.topes=e.topes||[]).push(g)});
  const aspas=(h.w||[]).map(w=>{const g=new T.Group(),b=pieza(new T.BoxGeometry(w[2]*2,.3,.2),0xf0b428,.05);b.position.y=.26;const p=pieza(new T.CylinderGeometry(.24,.3,.8,20),0xc8281c,.05);p.position.y=.4;const n=pieza(new T.SphereGeometry(.24,16,12),NIEVE,.05);n.position.y=.88;g.add(b,p,n);[-1,1].forEach(k=>{const o=pieza(new T.SphereGeometry(.2,14,10),0xc8281c,.045);o.position.set(k*w[2],.26,0);g.add(o)});g.position.copy(V(w[0],w[1]));e.add(g);return{g,w}});
  /* rampas, barreras, lo que cruza y monedas */
  (h.j||[]).forEach(([x,y,w,t,a])=>{const g=new T.Group(),p=new T.Shape();p.moveTo(0,0);p.lineTo(t,0);p.lineTo(t,.5);p.closePath();const q=C3.tx('tabla',new T.ExtrudeGeometry(p,{depth:w,bevelEnabled:false}));q.translate(-t/2,0,-w/2);q.rotateY(Math.PI/2);C3.pz(g,q,0xc08a4e,0,0,0,.035);const n=Math.atan2(.5,t);[-.28,.28].forEach(d=>{const s=new T.Shape();[[-.5,-.2],[0,.2],[.5,-.2],[.5,.05],[0,.45],[-.5,.05]].forEach(([u,v],i)=>s[i?'lineTo':'moveTo'](u,v));const f=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:0xfff6dc}));f.rotation.x=-Math.PI/2+n;f.position.set(0,.25+d*t*.5*.5/t*2*.5+.03,-d*t*.5);g.add(f)});g.rotation.y=-a;g.position.copy(V(x+w/2,y+t/2));e.add(g)});
  const barreras=(h.e||[]).map(q=>{const[a,b,c,d]=q,l=Math.hypot(c-a,d-b),g=new T.Group(),bz=new T.Group(),n=Math.max(4,Math.round(l/.5));for(let i=0;i<n;i++)C3.pz(bz,C3.caja(l/n,.2,.16),i%2?0xfff6dc:0xc8281c,l/n*(i+.5),0,0,.03);bz.position.y=.32;g.add(bz);[0,l].forEach(x=>{C3.pz(g,C3.cil(.17,.2,.8,14),0xf0b428,x,.4,0,.035);C3.pz(g,C3.bola(.17,12),0xc8281c,x,.86,0,.03)});g.position.copy(V(a,b));g.rotation.y=Math.atan2(d-b,c-a);e.add(g);return{q,bz,k:0}});
  const CRUZA={puerto(){const g=new T.Group(),R=0xd8432a;const c=C3.bola(.6,18);c.scale(1.15,.62,.85);C3.pz(g,c,R,0,.42,0,.04);[-1,1].forEach(k=>{C3.pz(g,C3.cil(.035,.035,.34,6),R,k*.2,.88,.2,.02);C3.pz(g,C3.bola(.13,10),0xffffff,k*.2,1.08,.2,.03);C3.pz(g,C3.bola(.06,8),0x1b120c,k*.2,1.09,.32,0);const p=C3.bola(.24,12);p.scale(1,.7,1.15);C3.pz(g,p,R,k*.86,.6,.34,.035);C3.pz(g,C3.bola(.1,8),0xfff6dc,k*.86,.62,.6,.02);for(let i=0;i<3;i++){const m=C3.pz(g,C3.cil(.05,.04,.5,6),0xa8301c,k*.72,.2,.25-i*.28,.02);m.rotation.z=k*.9}});return g},
   fabrica:()=>{const g=C3.locomotora();g.gira=1;return g},feria:()=>{const g=C3.locomotora();g.gira=1;return g},pueblo:()=>{/* un barril que rueda */const g=new T.Group(),t=new T.Group(),b=C3.tambor();b.position.y=-.4;t.add(b);t.rotation.x=Math.PI/2;t.position.y=.56;g.add(t);g.rueda=t;return g},montana:()=>C3.muneco()};
  const cruzan=(h.k||[]).map(q=>{const g=new T.Group(),c=(CRUZA[h.t]||CRUZA.montana)();c.scale.setScalar(q[4]/(h.t==='fabrica'||h.t==='feria'?.72:h.t==='puerto'?.85:h.t==='pueblo'?.6:.5));g.add(c);const n=new T.Mesh(new T.PlaneGeometry(Math.hypot(q[2]-q[0],q[3]-q[1])+.3,.22),new T.MeshBasicMaterial({color:0x1b120c,transparent:true,opacity:.28}));n.rotation.set(-Math.PI/2,0,Math.atan2(q[3]-q[1],q[2]-q[0]));n.position.copy(V((q[0]+q[2])/2,(q[1]+q[3])/2,.02));e.add(n,g);return{q,g,c}});
  const monedas=(h.o||[]).map(([x,y])=>{const g=new T.Group(),t=new T.Group();C3.deLado(C3.pz(t,C3.cil(.4,.4,.12,24),0xf6c22e,0,0,0,.04),'x');C3.deLado(C3.pz(t,C3.cil(.26,.26,.16,20),0xffe58a,0,0,0,0),'x');g.add(t);g.t=t;g.toca=0;g.position.copy(V(x,y,z(x,y)+.75));const s=new T.Mesh(new T.CircleGeometry(.35,18),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22}));s.rotation.x=-Math.PI/2;s.position.copy(V(x,y,z(x,y)+(H.enAgua(h,x,y)?-.12:.02)));e.add(g,s);return g});
  /* el hoyo y su bandera */
  const zf=z(...h.fin);disco(...h.fin,H.RH+.07,0xfff6dc,.026);const neg=disco(...h.fin,H.RH,0x120c08,.034);neg.material.dispose();neg.material=new T.MeshBasicMaterial({color:0x120c08});
  const palo=pieza(new T.CylinderGeometry(.045,.045,2.7,10),0xfff6dc,.03);palo.position.copy(V(h.fin[0],h.fin[1],zf+1.35));e.add(palo);const tela=new T.PlaneGeometry(1.15,.7,8,1);tela.translate(.575,0,0);const ban=new T.Mesh(tela,new T.MeshBasicMaterial({color:0xc8281c,side:T.DoubleSide}));ban.position.copy(V(h.fin[0],h.fin[1],zf+2.3));e.add(ban);
  /* alrededor: nieve, abetos, regalos y farolas. Siempre los mismos para el mismo hoyo */
  let sm=[...cl].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);const az=()=>{sm=sm*1664525+1013904223|0;return(sm>>>0)/4294967296};
  const ng=new T.CircleGeometry(130,48),nu=ng.attributes.uv;for(let i=0;i<nu.count;i++)nu.setXY(i,nu.getX(i)*70,nu.getY(i)*70);const nieve=new T.Mesh(ng,new T.MeshLambertMaterial({color:TE.suelo,map:C3.tex(TE.t)}));nieve.rotation.x=-Math.PI/2;nieve.position.set(0,-.42,-al/2);nieve.receiveShadow=true;e.add(nieve);
  /* alrededor, cada cosa medida: se prueba sitio a sitio y solo se queda donde no pisa el campo, ni a la gente, ni a otra. Lo alto, detrás o a los lados */
  const puestas=[[h.ini[0],-2.2,6.9,1.5]],mide=g=>{g.updateMatrixWorld(true);const v=new T.Vector3();let r=0,h=0,x=0,z=0;g.traverse(o=>{if(!o.isMesh||o.material.side===T.BackSide)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);x=Math.max(x,Math.abs(v.x));z=Math.max(z,Math.abs(v.z));h=Math.max(h,v.y)}});return[x,z,h]};
  const cabe=(x,y,a,b)=>{for(let i=0;i<=4;i++)for(let k=0;k<=4;k++){const u=x-a+a*i/2,v=y-b+b*k/2;if(dentro(u,v)||H.muros(h).some(([p,q,r,s])=>{const w=r-p,t=s-q,n=Math.max(0,Math.min(1,((u-p)*w+(v-q)*t)/(w*w+t*t||1)));return Math.hypot(u-p-w*n,v-q-t*n)<.75}))return false}return!puestas.some(([p,q,c,d])=>Math.abs(p-x)<c+a+.25&&Math.abs(q-y)<d+b+.25)};
  const cx0=(L.x0+L.x1)/2,an=(L.x1-L.x0)/2,planta=(g,k,zona)=>{const[a0,b0,h0]=mide(g),a=a0*k,b=b0*k;for(let i=0;i<160;i++){const[x,y]=zona(i);if(!cabe(x,y,a,b)||y-b<L.y0+1&&h0*k>1.6&&Math.abs(x-cx0)<an+4||x>L.x0&&x<L.x1&&y>L.y0&&y<L.y1&&h0*k>2.1)continue;puestas.push([x,y,a,b]);g.position.set(x,-.42,-y);g.scale.setScalar(k);deco.add(g);return true}Escena3D.libera(g);return false};
  TE.grandes(C3).forEach(([f,k,...a],i)=>planta(f(...a),k,n=>i%2?[cx0+(az()<.5?-1:1)*(an+3+az()*5+n*.03),4+az()*(al-3)]:[cx0+(az()-.5)*(an*2+6+n*.1),L.y1+2.5+az()*4+n*.03]));
  const L1=TE.cosas(C3);for(let i=0;i<78;i++){const[f,k,...a]=L1[i%L1.length],ar=f===C3.palmera||f===C3.casa||f===C3.puesto||f===C3.sombrilla||f===C3.roca||f===C3.arbusto||f===C3.pila||f===C3.cajon?[i,...a.slice(1)]:a;planta(f(...ar),k*(.88+az()*.24),n=>{const d=az()*(5+n*.06);if(i%4===3)return[L.x0+az()*an*2,L.y0+az()*al];return az()<.75?[cx0+(az()<.5?-1:1)*(an+1+d),az()*(al+3)]:[cx0+(az()-.5)*(an*2+12),L.y1+1+d]})}
  e.add(Escena3D.funde(deco));
  const cp=new Float32Array(420*3);for(let i=0;i<420;i++){cp[i*3]=(az()-.5)*46;cp[i*3+1]=az()*14;cp[i*3+2]=6-az()*(al+10)}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cp,3));const copos=new T.Points(cg,new T.PointsMaterial({color:0xffffff,size:.1,transparent:true,opacity:.85}));e.add(copos);
  return mundo={cl,e,h,L,V,z,cam:new T.PerspectiveCamera(42,1.6,.1,220),aguas,aspas,barreras,cruzan,monedas,ban,copos,flechas,gente:[],bolas:[],mira:new T.Vector3(),sit:null}}
 /* lo que se mueve siempre: la bandera, la nieve y el agua */
 function vida(m,t){
  const p=m.ban.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*5-t*6)*.1*x)}p.needsUpdate=true;
  const c=m.copos.geometry.attributes.position;for(let i=0;i<c.count;i++){let y=c.getY(i)-.018-(i%5)*.003;if(y<-.4)y=12;c.setY(i,y);c.setX(i,c.getX(i)+Math.sin(t+i)*.004)}c.needsUpdate=true;
  m.copos.visible=!!(TEMA[m.h.t]||{}).nieva||!!(TEMA[m.h.t]||{}).copos;m.flechas.forEach(f=>{const[x,y,u,v,k,l]=f.c,q=(t*.9+k)%1;f.position.set(x+u*(q-.5)*l*.7,.03,-(y+v*(q-.5)*l*.7));f.material.opacity=Math.sin(q*Math.PI)});m.gente.forEach(p=>p.vive(t,p.gesto||'quieto'));
  m.aguas.forEach((a,i)=>{a.position.y=-.17+Math.sin(t*1.7+i)*.025});(m.e.topes||[]).forEach(g=>{g.toca=Math.max(0,g.toca-.06);g.scale.set(1+g.toca*.25,1-g.toca*.2,1+g.toca*.25)})}
 const giraAspas=(m,t)=>{m.aspas.forEach(({g,w})=>g.rotation.y=w[3]*t*2*Math.PI);m.barreras.forEach(b=>{b.k+=((H.cerrada(b.q,t)?0:1)-b.k)*.3;b.bz.rotation.z=b.k*1.35});
  m.cruzan.forEach(({q,g,c})=>{const[x,y,u,v]=H.cruza(q,t);g.position.set(x,Math.abs(Math.sin(t*9))*.06,-y);if(c.gira&&Math.hypot(u,v)>.05)c.rotation.y=Math.atan2(v,u);else if(c.rueda){c.rueda.rotation.y=-x/.56;g.position.y=0}else if(!c.gira)c.rotation.z=Math.sin(t*9)*.07});
  const w=performance.now()/1000;m.monedas.forEach((g,i)=>{g.t.rotation.y=w*2.6+i;g.toca=Math.max(0,g.toca-.03);g.t.position.y=Math.sin(w*2+i)*.1+g.toca*1.6;g.t.scale.setScalar(1+g.toca*.8)})};
 /* un letrero que flota sobre el hoyo */
 function letrero3d(T,tx,co){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.font='800 84px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle='#1b120c';g.strokeText(tx,256,66,490);g.fillStyle=co;g.fillText(tx,256,66,490);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.scale.set(3.6,.9,1);s.renderOrder=10;return s}
 /* la cámara va hacia donde tiene que estar sin llegar de golpe */
 function camara(m,px,py,pz,mx,my,mz,k){const T=Escena3D.T,a=new T.Vector3(px,py,pz),b=new T.Vector3(mx,my,mz);if(!m.sit){m.sit=a;m.mira.copy(b)}else{m.sit.lerp(a,k);m.mira.lerp(b,k)}m.cam.position.copy(m.sit);m.cam.lookAt(m.mira)}
 /* todo el hoyo a la vista, dando vueltas despacio */
 function paseo(m,t,k=.04){/* desde detrás de la salida, para que quepa la gente */const L={...m.L,y0:m.L.y0-2.6},al=L.y1-L.y0,cx=(L.x0+L.x1)/2,q=quieto()?.5:Math.sin(t*.25)*.55,r=Math.max(al,(L.x1-L.x0)*1.5)*.8+Math.max(0,1.5-m.cam.aspect)*14;camara(m,cx+Math.sin(q)*r,al*.8,-(L.y0+al/2)+Math.cos(q)*r,cx,-.6,-(L.y0+al*.45),k)}

 /* ================= TELE ================= */
 let T0=0,DUR=0,rueda=null,cua=0;
 const vivas=()=>Object.keys(G.d.res||{}).filter(i=>G.j[i]);
 /* las bolas de este golpe, listas para salir, con la misma cuenta que se hizo al cerrar; y las que siguen donde estaban */
 function bolas(){const d=G.d,h=hoyo(d),ju=G.fase==='jugar',l=Object.keys(G.j).filter(i=>ju?d.pos[i]&&!d.pos[i].ent:d.res[i]||d.pos[i]&&!d.pos[i].ent);
  if(ju&&d.golpe===1)return[{o:H.sale(h,0,0),c:'#fffaf0',r:{d:0}}];
  return l.map(i=>{const p=d.pos[i],q=p&&[p.x,p.y],v=!ju&&d.res[i],o=H.sale(h,v?v.a:0,v?v.f:0,q,p&&p.m);if(!v)o.est='para';return{i,o,c:G.j[i].c,r:v||{d:p.d,e:'para'},fija:!v,z:0}})}
 function empuja(B,h,M,t,suena){let q=0;B.forEach(b=>{while(!b.o.est&&b.o.t<t){H.pasito(h,b.o,M);if(b.o.toca)q=Math.max(q,b.o.toca),b.golpe=[b.o.x,b.o.y];if(b.o.coge){b.coge=b.o.coge;b.o.coge=0;if(suena){tone(1180,.09,'square',.09);tone(1570,.22,'square',.09,.08)}}if(b.o.salta&&b.salto!==b.o.salta){b.salto=b.o.salta;if(suena)tone(300,.3,'sine',.14)}const dh=Math.hypot(b.o.x-h.fin[0],b.o.y-h.fin[1]);/* si roza el hoyo y no cae: ¡uy! */if(!b.o.est&&dh<H.RH+.32)b.roza=1;else if(b.roza===1&&(dh>H.RH+.8||b.o.est&&b.o.est!=='dentro')){b.roza=2;b.uy=1;if(suena){tone(520,.12,'triangle',.16);tone(330,.38,'triangle',.16,.12)}}
   if(b.o.est&&suena){if(b.o.est==='dentro'){b.dentroT=performance.now();hit(0,.4,.12,380);tone(196,.12,'square',.12);setTimeout(fanfare,160);if(!quieto())confetti(G.d.golpe===1?240:70);b.ya=1}else if(b.o.est==='agua'){hit(0,.45,.3,700);tone(220,.25,'sine',.14)}}}});
  if(q&&suena&&performance.now()-(empuja.u||0)>70){empuja.u=performance.now();hit(0,Math.min(.4,.08+q*.03),.05,1500)}}
 const sueltaMundo=()=>{if(mundo){Escena3D.libera(mundo.e);mundo=null}};
 function anda(){
  cancelAnimationFrame(cua);cua=requestAnimationFrame(async()=>{
   const d0=$('gfm');if(!d0||!es())return;Escena3D.siFalla(()=>{mundo=null;if(es()&&$('gfm'))anda()});
   if(Escena3D.puede())try{await Escena3D.carga();const d=$('gfm');if(!d||!es())return;enTres(d);return}catch(e){}
   enPlano()})}
 function enPlano(){
  const d=$('gfm');if(!d)return;let c=d.querySelector('canvas.gfp');if(!c){c=document.createElement('canvas');c.className='gfp';d.prepend(c)}
  const h=hoyo(G.d),M=H.muros(h),B=bolas(),f=()=>{if(!c.isConnected||!es())return;const w=d.clientWidth,a=d.clientHeight;if(c.width!==w||c.height!==a){c.width=w;c.height=a}const t=reloj1();if(G.fase!=='jugar')empuja(B,h,M,t,G.fase==='suspense');plano(c,h,{tumba:1,t:Math.max(0,t),bolas:B&&B.map(b=>({x:b.o.x,y:b.o.y,z:b.o.z,c:b.c,oculta:b.o.est==='agua'||b.o.est==='dentro'}))});rotulos(B);cua=requestAnimationFrame(f)};f()}
 /* cuánto llevan rodando: en «jugar» no han salido y en el resultado ya han llegado todas */
 const reloj1=()=>G.fase==='suspense'?quieto()?99:(performance.now()-T0)/1000:G.fase==='jugar'?-1:99;
 function enTres(d){
  const T=Escena3D.T,m=levanta(G.d),h=m.h,M=H.muros(h),clave=G.k+(G.fase==='jugar'?'j':'r'),d1=G.d;
  if(m.clave!==clave){m.clave=clave;m.bolas.forEach(b=>{m.e.remove(b.g,b.s);Escena3D.libera(b.g);Escena3D.libera(b.s)});
   m.bolas=bolas().map(b=>{const g=Escena3D.pieza(new T.SphereGeometry(H.RB,24,18),new T.Color(b.c).getHex(),.045);m.e.add(g);const p=b.i&&G.j[b.i],s=p?Escena3D.cara((p.fe&&typeof FotoEq!=='undefined'&&FotoEq.lista(p)?FotoEq.img(p):caraSVG(p.f,p.c)),p.c,1.15):null;if(s){s.visible=false;m.e.add(s)}return{...b,g,s,x:b.o.x,y:b.o.y,sube:0,cae:0}})}
  const quienes=(G.orden||[]).filter(i=>G.j[i]).slice(0,8),cl2=quienes.map(i=>i+G.j[i].f+G.j[i].c).join();if(m.gcl!==cl2){m.gcl=cl2;m.gente.forEach(p=>{m.e.remove(p.g);Escena3D.libera(p.g)});m.gente=quienes.map((i,k)=>{const j=G.j[i],q=C3.persona(j.g&&j.g[0]?j.g[0].f:j.f,j.c,'');q.id=i;const lx=(k-(quienes.length-1)/2)*1.35;q.sitio=[h.ini[0]+lx,-1.7-(k%2)*.35];q.lado=[h.ini[0]+(lx<0?-1:1)*(3.7+Math.floor(Math.abs(lx)/1.35)*1.1),q.sitio[1]];q.k=k;q.g.position.set(q.sitio[0],-.42,-q.sitio[1]);m.e.add(q.g);return q})}
  /* dónde espera cada uno: detrás de la salida, junto a su bola o, si ya ha entrado, alrededor del hoyo. Nunca en el agua ni fuera del campo */
  const cabeEn=(x,y)=>H.dentro(h.s,x,y)&&[[.45,0],[-.45,0],[0,.45],[0,-.45]].every(([a,b])=>H.dentro(h.s,x+a,y+b)&&!H.enAgua(h,x+a,y+b)),junto=(x,y,r,n)=>{for(let i=0;i<12;i++){const w=n+i*Math.PI/6*(i%2?1:-1),a=x+Math.cos(w)*r,b=y+Math.sin(w)*r;if(cabeEn(a,b))return[a,b]}return null};
  m.gente.forEach(q=>{const p=d1.pos[q.id],e=p&&p.ent;q.ent=e;q.en=p&&(e?junto(...h.fin,1.9,1.57+(q.k%2?1:-1)*Math.ceil(q.k/2)*.62):junto(p.x,p.y,1.05,Math.PI))});
  const cab=d1.fin&&G.fase!=='jugar'?Object.keys(d1.ord||{}).sort((a,b)=>d1.ord[b]-d1.ord[a])[0]:'';
  const sobre=b=>{if(b.o.z>0)return b.o.z+.12;const j=(h.j||[]).find(([x,y,w,t])=>b.x>x&&b.x<x+w&&b.y>y&&b.y<y+t);return j?Math.max(0,Math.min(1,.5+((b.x-j[0]-j[2]/2)*Math.sin(j[4])+(b.y-j[1]-j[3]/2)*Math.cos(j[4]))/j[3]))*.5:0};
  const eje=new T.Vector3(),pinta=(t,dt)=>{
   if(!es()||!d.isConnected)return;vida(m,t);const r=reloj1(),fin=r>=DUR+.1||G.fase==='reveal';giraAspas(m,Math.max(0,Math.min(r,H.TOPE)));if(G.fase!=='jugar')empuja(m.bolas,h,M,r,G.fase==='suspense');
   m.bolas.forEach(b=>{const dx=b.o.x-b.x,dy=b.o.y-b.y,l=Math.hypot(dx,dy);if(l>1e-4){eje.set(-dy,0,-dx).normalize();b.g.rotateOnWorldAxis(eje,-l/H.RB)}b.x=b.o.x;b.y=b.o.y;
    if(b.o.est==='dentro'||b.o.est==='agua')b.cae=Math.min(1,b.cae+dt*3);b.g.position.set(b.x,m.z(b.x,b.y)+sobre(b)+H.RB-b.cae*1.1,-b.y);if(b.coge){const c=m.monedas[b.coge-1];if(c)c.toca=1;b.coge=0}b.g.visible=b.cae<1;if(b.golpe){(m.e.topes||[]).forEach(g=>{if(Math.hypot(g.pos[0]-b.golpe[0],g.pos[1]-b.golpe[1])<.8)g.toca=1});b.golpe=null}});
   /* ¡Uy! si roza y no entra; ¡Dentro! si cae. Suben y se apagan */
   m.bolas.forEach(b=>{const tx=b.uy===1?'¡Uy!':b.dentroT&&!b.dicho3?b.r.n===1?'¡Hoyo en uno!':'¡Dentro!':'';if(!tx)return;if(b.uy===1)b.uy=2;else b.dicho3=1;const s=letrero3d(T,tx,b.uy?'#ffe27a':'#7fe08a');/* si ya flota otro, este sale más allá y más alto: no se pisan, mire la cámara desde arriba o de lado */const o=(m.flota||[]).length;s.t0=t;s.y0=1.3+o*.6;s.position.set(h.fin[0],s.y0,-h.fin[1]-o*.9);m.e.add(s);(m.flota=m.flota||[]).push(s)});
   (m.flota||[]).forEach(s=>{const k=t-s.t0;s.position.y=(s.y0||1.3)+k*.45;s.material.opacity=Math.max(0,1-Math.max(0,k-1)*1.5);if(k>1.8){m.e.remove(s);s.material.map.dispose();s.material.dispose();s.fuera=1}});if(m.flota)m.flota=m.flota.filter(s=>!s.fuera);
   /* las caras, sobre su bola; si coinciden varias, una encima de otra */
   const v=m.bolas.filter(b=>b.s).sort((a,b)=>a.r.d-b.r.d),pue=[];v.forEach(b=>{let n=0;while(pue.some(p=>Math.abs(p[0]-b.x)<1&&Math.abs(p[1]-b.y)<1.1&&p[2]===n))n++;pue.push([b.x,b.y,n]);b.sube+=(n-b.sube)*Math.min(1,dt*6);b.s.visible=G.fase==='jugar'?!m.gente.some(p=>p.id===b.i&&p.en):r>.35;b.s.material.opacity=b.o.est==='agua'?.45:1;b.s.position.set(b.x,1.15+b.o.z+m.z(b.x,b.y)+b.sube*1.06,-b.y)});
   m.gente.forEach(p=>{const b=m.bolas.find(b=>b.i===p.id),g=cab===p.id&&fin,acaba=b&&!b.fija&&b.o.est;p.gesto=g||p.ent&&fin||acaba==='dentro'?'salta':acaba==='agua'?'triste':'quieto';
    const[x,y]=g?junto(...h.fin,1.4,.9)||h.fin:p.en||(G.fase==='jugar'?p.sitio:p.lado),su=H.dentro(h.s,x,y)?m.z(x,y):-.42,o=p.g.position,dx=x-o.x,dz=-y-o.z,l=Math.hypot(dx,dz);
    if(l>5||l<.04)o.set(x,su,-y);else{const q=Math.min(1,dt*7);o.set(o.x+dx*q,su,o.z+dz*q);if(p.gesto==='quieto'&&l>.3)p.gesto='anda'}});
   /* mientras ruedan, la cámara lleva a la vista las que siguen en marcha; al parar, a todas */
   const grupo=(l,k)=>{if(!l.length)return paseo(m,t);const X=l.map(p=>p[0]),Y=l.map(p=>p[1]),x=(Math.min(...X)+Math.max(...X))/2,y=(Math.min(...Y)+Math.max(...Y))/2,s=Math.max((Math.max(...X)-Math.min(...X))*.62/Math.min(1.7,m.cam.aspect)*1.7,(Math.max(...Y)-Math.min(...Y))*.8);camara(m,x*.9,6.4+s*.86,-y+6.6+s*.7,x,.2,-y-.6,k)};
   if(G.fase==='jugar'){if(d1.golpe>1&&t%16>8)grupo([...m.bolas.map(b=>[b.x,b.y]),h.fin],.04);else paseo(m,t)}
   else if(fin&&d1.fin){const[x,y]=h.fin,q=quieto()?.4:.4+Math.sin(t*.3)*.35;camara(m,x+Math.sin(q)*7.5,5.6,-y+Math.cos(q)*8.5+1.2,x,.5,-y+1.4,.035)}
   else if(r<0&&d1.golpe===1)camara(m,h.ini[0],3.4,-h.ini[1]+5.6,h.ini[0]*.6+h.fin[0]*.1,.2,-h.ini[1]-3.4,.09);
   else{const l=m.bolas.filter(b=>!b.fija&&!b.o.est),[fx,fy]=h.fin,ya=performance.now();
    /* si una bola llega despacio al hoyo, la cámara baja a verlo de cerca */const f=quieto()||fin?null:m.bolas.find(b=>!b.fija&&(!b.o.est&&Math.hypot(b.x-fx,b.y-fy)<3&&Math.hypot(b.o.vx,b.o.vy)<4.5||b.o.est==='dentro'&&ya-(b.dentroT||0)<1300));
    if(f){if(!m.fdir||m.fdir.b!==f){const dx=fx-f.x,dy=fy-f.y,l1=Math.hypot(dx,dy)||1;m.fdir={b:f,x:dx/l1,y:dy/l1}}/* desde el otro lado del hoyo: se ve la bola venir de frente */camara(m,fx+m.fdir.x*4.6-m.fdir.y*1.4,4.3,-(fy+m.fdir.y*4.6+m.fdir.x*1.4),fx-m.fdir.x*.8,.1,-(fy-m.fdir.y*.8),.07)}
    else{m.fdir=null;grupo((l.length&&!fin?l:m.bolas.filter(b=>!b.fija)).map(b=>[b.x,b.y]),.05)}}
   rotulos(m.bolas)};
  const p=d.querySelector('canvas.gfp');if(p)p.remove();Escena3D.pon(d,m.e,m.cam,pinta)}
 /* al ir parando, a cada uno le sale a cuánto se ha quedado */
 function rotulos(B){if(!B||G.fase!=='suspense')return;B.forEach(b=>{if(!b.o.est||b.dicho||b.fija)return;b.dicho=1;const e=document.querySelector(`[data-gf="${CSS.escape(b.i)}"]`);if(e){e.classList.add('ya',b.r.e);e.lastElementChild.textContent=falta(b.r)}if(b.r.e==='para')tick()})}
 function pantalla(lado,x){anda();return `<div class="gfz"><div class="gfm" id="gfm"><p class="gft">${esc(G.d.q)}</p></div><div class="gfl">${lado}</div></div>${x||''}`}
 /* la clasificación del hoyo hasta ahora */
 const tabla=()=>{const d=G.d,x=i=>{const p=d.pos[i];return p?p.ent?1e3-p.ent:-p.d:-999};return lista().map(p=>p.id).sort((a,b)=>x(b)-x(a))},moneda=n=>n?`<i class="gfo" title="Monedas">${n}</i>`:'';
 const cual=d=>d.ul===d.golpe&&d.golpe<H.GOLPES?'¡Último golpe!':`Golpe ${d.golpe} de ${H.GOLPES}`;
 function tele(){const d=G.d,h=hoyo(d),cab=`<h2>${d.golpe>1?cual(d):rondas()>1?`Hoyo ${G.ronda} de ${rondas()}`:'Un hoyo'}</h2>`;
  if(d.golpe>1){const l=tabla();return pantalla(`${cab}<div class="gfs ${l.length>6?'muchos':''}">${l.map(i=>{const p=d.pos[i];return `<div class="${p&&p.ent?'dentro':''}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b>${moneda(p?p.m.length:0)}<span>${!p?'En la salida':p.ent?'En '+p.ent:metros(p.d)}</span></div>`}).join('')}</div><p class="gfg">${d.ul===d.golpe&&d.golpe<H.GOLPES?'Alguien ya la ha metido: es el último golpe.':'Se golpea desde donde está cada bola.'}</p>`)}
  return pantalla(`${cab}<p class="gfg">Tenéis <b>${H.GOLPES} golpes</b> para meterla. Gana quien entre en menos, y detrás, quien se quede más cerca.</p><p class="gfg">Cuando alguien la mete, queda un último golpe.</p><p class="gfg">Cada moneda da 1 más.</p>${(h.g||[]).length?'<p class="gfg">Quien caiga al agua vuelve a donde estaba y pierde el golpe.</p>':''}`)}
 function fin(tap){
  const d=G.d;if(tap){const l=vivas();return pantalla(`<h2>${d.golpe>1?cual(d):'¡Allá van!'}</h2><div class="gfs ${l.length>6?'muchos':''}">${l.map(i=>`<div data-gf="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><span>…</span></div>`).join('')}</div>`)}
  const T=d.tab||{},l=Object.keys(T).filter(i=>G.j[i]).sort((a,b)=>d.ord[b]-d.ord[a]);
  return pantalla(`<h2>${esc(d.sol||'')}</h2><div class="filas gff ${l.length>4?'muchos':''}">${l.map((i,k)=>fila(i,T[i].n?T[i].n===1?'¡En uno!':'En '+T[i].n+' golpes':'A '+metros(T[i].d),0,k)).join('')||'<p class="note">Nadie ha golpeado</p>'}</div>`)}
 function suelta(){
  const q=quieto(),l=vivas();G.paso=1;DUR=Math.min(H.TOPE+.2,Math.max(1,...l.map(i=>G.d.res[i].t)));T0=performance.now()+(q?0:1300);clearTimeout(tPaso);fase('suspense');if(!q){drumroll(1.2);setTimeout(()=>{if(es()&&G.fase==='suspense')hit(0,.6,.08,1800)},1300)}
  tPaso=setTimeout(revelar,q?1500:1300+DUR*1000+1500)}

 /* ================= MÓVIL ================= */
 const mira={k:'',a:0,f:0};let de0=null,cerca=true;
 const mio=()=>(E.d.pos||{})[(yo()||{}).id]||null,desde=()=>{const p=mio();return p?[p.x,p.y]:hoyo(E.d).ini};
 const memoria=()=>{if(mira.k!==E.k){mira.k=E.k;mira.a=0;mira.f=0}};
 function dibuja(){const c=$('gfc');if(!c||!E||E.juego!=='golf')return;const r=c.getBoundingClientRect(),x=Math.min(2,devicePixelRatio||1);if(!r.width)return;c.width=r.width*x;c.height=r.height*x;const h=hoyo(E.d),q=desde(),L=limites(h),an=Math.min(15,L.x1-L.x0+1),al=an*c.height/c.width,med=(v,a,b,l)=>b-a+1<l?(a+b)/2:Math.max(a-.5+l/2,Math.min(b+.5-l/2,v)),j=E.js.find(p=>p.id===M.id)||{};
  plano(c,h,{a:mira.a,f:mira.f,yo:q,ya:(mio()||{}).m,...(cerca?{vista:{x:med(q[0]+(h.fin[0]-q[0])*.15,L.x0,L.x1,an),y:med(q[1]+(h.fin[1]>q[1]?al*.22:-al*.22),L.y0,L.y1,al),an}}:{}),
   bolas:[...Object.entries(E.d.pos||{}).filter(([i,p])=>i!==j.id&&!p.ent).map(([i,p])=>({x:p.x,y:p.y,r:.2,c:(E.js.find(z=>z.id===i)||{}).c||'#999'})),{x:q[0],y:q[1],c:'#fffaf0',r:.34}]});
  const b=$('gfb'),i=$('gfi');if(b)b.disabled=!mira.f&&!Meneo.va();if(i){i.style.width=mira.f*100+'%'}const n=$('gfn');if(n)n.textContent=Meneo.va()?mira.f?'Mantén pulsado, da el golpe y suelta. La fuerza la pones tú':'Arrastra en el mapa para apuntar':mira.f?'Fuerza: '+Math.round(mira.f*100)+' %':'Arrastra hacia atrás para apuntar, como un tirachinas'}
 /* sin apuntar, hacia el hoyo */
 const apunta0=()=>{const h=hoyo(E.d),q=desde();mira.a=Math.atan2(h.fin[0]-q[0],h.fin[1]-q[1])};
 const lanza=f=>{if(!f)return false;memoria();if(!mira.f)apunta0();mira.f=f;ACM.golf();return true};
 function movil(p){const d=E.d,m=mio(),va=cual(d);
  if(m&&m.ent)return[espera(m.ent===1?'¡Hoyo en uno!':'¡Dentro en '+m.ent+'!','Mira la tele: a los demás les queda un último golpe.',7),'gfD'+E.k];
  if(env||p.ok)return[espera('¡Golpe dado!',(env&&env.v&&env.v.f?'Con el '+Math.round(env.v.f*100)+' % de fuerza. ':'')+'Mira la tele: ruedan todas a la vez.'+(pend?'</p><p class="yendo">Enviando…':''),7),'gfZ'+!!pend+E.k];memoria();setTimeout(dibuja,0);
  return[`<div class="gfx"><h2>${esc(E.d.q)}</h2><p class="gfv"><b>${va}</b>${m?` · ${E.uno?'os':'te'} faltan ${metros(m.d)}`:''}</p><div class="gfw"><canvas id="gfc" role="img" aria-label="El hoyo, desde arriba. Arrastra para apuntar"></canvas><button class="gfm1" data-m="golfz">${cerca?'Ver todo':'Acercar'}</button></div><p class="note" id="gfn" role="status"></p><div class="gfb"><i id="gfi"></i></div><div class="gfa"><button class="btn" data-m="golfa" data-v="-1" aria-label="Girar a la izquierda">◀</button>${Meneo.va()?Meneo.agarra('golf','Agarrar el palo'):'<button class="btn big red" id="gfb" data-m="golf">¡Golpear!</button>'}<button class="btn" data-m="golfa" data-v="1" aria-label="Girar a la derecha">▶</button></div></div>`,'gfJ'+E.k+Meneo.n()]}
 /* se tira hacia atrás desde donde se apoye el dedo: la bola sale hacia el lado contrario */
 document.addEventListener('pointerdown',e=>{if(e.target.id!=='gfc'||e.isPrimary===false)return;e.preventDefault();de0=[e.clientX,e.clientY];try{e.target.setPointerCapture(e.pointerId)}catch(x){}});
 document.addEventListener('pointermove',e=>{if(!de0||e.target.id!=='gfc')return;const x=de0[0]-e.clientX,y=e.clientY-de0[1],l=Math.hypot(x,y);if(l<12)return;mira.a=Math.atan2(x,y);const v=Math.max(.05,Math.min(1,(l-8)/Math.min(190,innerHeight*.28)));if(Math.floor(v*10)!==Math.floor(mira.f*10))vibra(6);mira.f=v;dibuja()});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{de0=null}));addEventListener('resize',()=>dibuja());
 Object.assign(ACM,{golfz:b=>{cerca=!cerca;b.textContent=cerca?'Ver todo':'Acercar';dibuja()},golfa:b=>{if(!mira.f){mira.f=.5;apunta0()}mira.a+=(+b.dataset.v)*Math.PI/180;mira.a=Math.atan2(Math.sin(mira.a),Math.cos(mira.a));dibuja()},golf:()=>{if(!mira.f||env||yo().ok)return;manda({a:+mira.a.toFixed(4),f:+mira.f.toFixed(3)});vibra([30,20,70])}});
 const pie=()=>{const t=(E.d.tab||{})[(yo()||{}).id];return!t?'':`<p>${t.n?(E.uno?'La metisteis en ':'La metiste en ')+(t.n===1?'uno':t.n+' golpes')+'.':(E.uno?'Os quedasteis a ':'Te quedaste a ')+metros(t.d)+' del hoyo.'}${t.m?` Monedas: ${t.m}.`:''}</p>`};

 const PASOS=['En el móvil sale el hoyo desde arriba. Arrastrad hacia atrás para apuntar y dar fuerza, como un tirachinas. O apuntad, mantened pulsado y dad el golpe con el brazo.',`Hay ${H.GOLPES} golpes, y todos a la vez. Cada uno sale desde donde quedó la bola. En cuanto alguien la mete, a los demás les queda un último golpe.`];
 JUEGOS.push({id:'golf',min:2,seg:28,mas:9,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'rapido',que:'Mapas enormes con saltos, barreras y atajos',tono:['rapido','risa'],name:'El minigolf',wl:['El','minigolf'],color:'#2f7a45',
  pasos:[...PASOS,'Gana quien la meta en menos golpes y, detrás, quien se quede más cerca.','Cada moneda da 1 más, y meterla en uno o dos golpes, 2. El agua hace perder el golpe.'],
  eqp:[...PASOS,'Gana el equipo que la meta en menos golpes o, si nadie entra, el que se quede más cerca: 5 turrones.','Cada moneda da 1 más, y meterla en uno o dos golpes, 2. El agua hace perder el golpe.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};CON_SUSPENSE.push('golf');
 DIB.golf=()=>dibu('<path d="M14 150q86-52 172 0v36H14Z" fill="#4f9a4a" stroke-width="6"/><ellipse cx="126" cy="146" rx="24" ry="9" fill="#1b120c"/><path d="M126 146V24" stroke-width="7"/><path d="M126 26l52 20-52 22Z" fill="#c8281c" stroke-width="6"/><circle cx="62" cy="146" r="20" fill="#fffaf0" stroke-width="6"/><path d="M54 140h1M66 138h1M60 150h1M71 149h1" stroke-width="5"/>');
 return{lanza,plantea,recibe,cierra,sigue,tele,fin,suelta,movil,pie,plano,falta,hoyo,va:es,sueltaMundo,mira,dibuja}
})();
