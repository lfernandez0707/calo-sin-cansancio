/* ================= LOS BOLOS: cada uno en su calle, y todos tiran a la vez =================
   Una partida son tres turnos de hasta dos tiros, y cada tiro lleva su G.k (Fiesta.otro). El móvil manda {x: desde dónde, a: ángulo, f: fuerza, e: efecto}; la tele calcula
   al cerrar cómo quedan los bolos (fiesta-motor.js), lo guarda en G.d.res y lo repite en pantalla. G.d.pie son los bolos en pie antes del tiro y G.d.tab los puntos: solo cambian en `sigue`. */
const Bolos=(()=>{
 const B=FiestaMotor.Bolos,ID='bolos',es=()=>Fiesta.es(ID),TURNOS=()=>typeof Isla!=='undefined'&&Isla.va()?2:3,OTRO=.62;
 const caen=p=>10-p.reduce((a,b)=>a+b,0);
 /* un turno: [primer tiro, segundo]. El pleno vale 15 y el semipleno, 13 */
 const vale=t=>t[0]===10?15:t[0]+(t[1]||0)===10?13:t[0]+(t[1]||0),total=l=>(l||[]).reduce((a,t)=>a+vale(t),0),dice=t=>t[0]===10?'¡Pleno!':t.length>1&&t[0]+t[1]===10?'¡Semipleno!':String(t.reduce((a,b)=>a+b,0));
 const plantea=()=>({q:'Tira los diez',n:TURNOS(),tu:1,ti:1,pie:{},tab:{},res:{}});
 const recibe=(p,v)=>(G.d.no||[]).includes(p.id)?null:B.limpia(v);
 /* cómo queda la tabla con este tiro ya contado */
 const conTiro=d=>{const t=JSON.parse(JSON.stringify(d.tab));Object.entries(d.res||{}).forEach(([i,r])=>{const l=t[i]=t[i]||[];while(l.length<d.tu-1)l.push([0,0]);if(d.ti===1)l[d.tu-1]=[r.n];else{const u=l[d.tu-1]||(l[d.tu-1]=[0]);u[1]=r.n}});return t};
 function cierra(ids){
  const d=G.d;d.res={};ids.forEach(i=>{const v=G.resp[i];if(!v||v.x===1&&v.f===undefined||(d.no||[]).includes(i))return;const an=d.ti===2&&d.pie[i]||Array(10).fill(1),r=B.tira(v,an);d.res[i]={v,an,pie:r.pie,t:r.t,n:caen(r.pie)-caen(an)}});
  const hay=Object.keys(d.res).length;
  if(!d.fin&&(d.tu<d.n||d.ti===1&&juegan().some(p=>{const r=d.res[p.id];return !r||r.n<10}))){d.mas=1;if(hay)suelta();else sigue();return}
  d.mas=0;d.fin=1;d.tabf=conTiro(d);const l=Object.keys(d.tabf).filter(i=>G.j[i]),x=Object.fromEntries(l.map(i=>[i,total(d.tabf[i])])),mx=Math.max(0,...Object.values(x)),g=l.filter(i=>x[i]===mx&&mx);
  d.sol=!g.length?'Ni un bolo':g.length>1?'Empate a '+mx+' puntos':G.j[g[0]].n+', '+mx+' puntos';
  l.forEach(i=>{if(!x[i])delete x[i]});Fiesta.reparte(d,x,Object.fromEntries(l.map(i=>{const n=d.tabf[i].filter(t=>t[0]===10).length;return[i,[Math.min(2,n),n===1?'Un pleno':n+' plenos']]})))}
 function sigue(){
  const d=G.d;if(!es()||!d.mas)return false;d.tab=conTiro(d);d.mas=0;
  if(d.ti===1){d.pie=Object.fromEntries(Object.entries(d.res).map(([i,r])=>[i,r.pie]));d.no=Object.keys(d.res).filter(i=>d.res[i].n===10);d.ti=2;if(juegan().every(p=>d.no.includes(p.id))){d.ti=1;d.tu++;d.pie={};d.no=[]}}
  else{d.ti=1;d.tu++;d.pie={};d.no=[]}
  d.res={};return Fiesta.otro(ID,OTRO,d.no)}
 const suelta=()=>Fiesta.echa(ID,Math.max(2,...Object.values(G.d.res).map(r=>r.t)),1000);

 /* ================= TELE ================= */
 const CA=2.5,X=(j,n)=>(j-(n-1)/2)*CA;let vk='',sim={};
 /* cada tiro se vuelve a calcular en pantalla, al ritmo del reloj */
 function rueda(l){const t=Fiesta.reloj(),k=G.k+(G.fase==='jugar'?'j':'r');if(vk!==k){vk=k;sim={}}l.forEach(i=>{const r=(G.d.res||{})[i];if(!r||G.fase==='jugar')return;const s=sim[i]||(sim[i]=B.sale(r.v,r.an));let n=0;s.oye=0;while(!s.fin&&s.t<t&&n++<900){B.pasito(s);s.oye=Math.max(s.oye,s.suena)}if(s.oye>.8&&t<90&&!(s.ult>t-.06)){s.ult=t;hit(0,Math.min(.5,s.oye*.06),.06,1500+Math.random()*900)}if(s.b.canal&&!s.dicho){s.dicho=1;if(t<90)hit(0,.2,.25,240)}});return t}
 /* los bolos de alguien ahora mismo: [{x,y,cae: 0 de pie, -1 retirado, o cuándo cayó}] */
 const ahora=i=>{const s=sim[i];if(s)return s.p;const d=G.d,pie=d.ti===2&&d.pie[i];return B.bolos().map(([x,y],k)=>({x,y,x0:x,y0:y,vx:0,vy:0,cae:pie&&!pie[k]?-1:0}))};
 function monta(l){
  const A=Fiesta.escena({cielo:0x2a1a14,suelo:0x9a7a5a,cerca:30,lejos:70,luz:Math.max(14,l.length*CA*.62),ang:40}),{e,T}=A,C=Cosas3D,n=l.length,W=n*CA,d=C.G3();
  A.llano(90,80,0x5a3a2a,0,-.3,0,'tabla',.35);A.llano(90,7,0x7a3b3b,0,-.05,4.4,'tela',.6);
  /* la pared del fondo, con luces, y cada calle con su madera, sus canales y sus marcas */
  C.pz(d,C.tx('tabla',C.caja(W+16,7.5,.4)),0x7a2a2a,0,2.6,-19.4,.05);C.pz(d,C.caja(W+1,1.5,1.5),0x1f3a5a,0,2.45,-16.7,.05);C.pz(d,C.caja(W+1,.14,1.6),0xf0b428,0,1.74,-16.7,.02);C.pz(d,C.caja(W+1,.14,1.6),0xf0b428,0,3.2,-16.7,.02);
  for(let j=0;j<=n;j++){const x=(j-n/2)*CA;C.pz(d,C.caja(.42,.3,17.5),0x3a2a4a,x,.02,-7.6,.03);C.pz(d,C.caja(.3,2.2,1.3),0x1f3a5a,x,.9,-16.7,.04);if(j<n)C.pz(d,C.bola(.13,8),0xffe27a,x+CA/2,3.45,-15.95,.02)}
  for(let j=0;j<n;j++){const x=X(j,n),c=Fiesta.color(G.j[l[j]].c);C.pz(d,C.tx('tabla',C.caja(B.AN*2,.2,17.6)),j%2?0xf2c98a:0xe9bd7c,x,-.1,-7.6,.02);[-1,1].forEach(s=>C.pz(d,C.caja(.3,.08,17.4),0x3b3442,x+s*(B.AN+.16),-.12,-7.6,0));C.pz(d,C.caja(B.AN*2,.02,.12),0x1b120c,x,.012,.1,0);
   for(let i=-2;i<3;i++){const f=C.pz(d,C.cono(.06,.3,3),0x8a3a1a,x+i*.28,.012,-4.6+Math.abs(i)*.45,0);f.rotation.x=-Math.PI/2;f.scale.y=1}C.pz(d,C.caja(1.7,.62,.1),c,x,2.45,-15.9,.04);C.pz(d,C.tx('tabla',C.caja(B.AN*2,2,.1)),0x2b2030,x,.8,-17.9,0)}
  /* a los lados, para que no quede vacío */[-1,1].forEach(s=>{for(let i=0;i<5;i++){const h=[()=>C.abeto(0,1,i),()=>C.regalo([0xc8281c,0x2f8a3e,0xe08a1e][i%3],1.2),()=>C.farola(),()=>C.pila?C.regalo(0x1f6f78,1.5):0,()=>C.abeto(0,1,i+1)][i]();h.position.set(s*(W/2+2.2+(i%2)*1.5),-.3,-2-i*3.3);h.scale.setScalar(1.25);d.add(h)}});
  e.add(Escena3D.funde(d));
  /* un bolo: barriga, cuello y sus dos rayas rojas */
  const perfil=[[0,0],[.075,0],[.12,.16],[.135,.3],[.1,.48],[.06,.6],[.058,.66],[.08,.76],[.07,.85],[0,.89]],bolo=()=>{const q=C.G3();C.pz(q,C.lat(perfil,16),0xfffaf0,0,0,0,.016);[.585,.665].forEach(y=>C.pz(q,C.cil(.066,.066,.035,14),0xc8281c,0,y,0,0));const g=Escena3D.funde(q),o=new T.Group();g.scale.setScalar(1.18);o.add(g);return o};
  const cal=l.map((id,j)=>{const c=Fiesta.color(G.j[id].c),q=Fiesta.gente(id,n>8?.8:.92),b=Escena3D.pieza(new T.SphereGeometry(B.RB,22,16),c,.022),x=X(j,n);[[.05,.13],[-.05,.13],[0,.06]].forEach(([a,y])=>{const h=C.pz(b,C.bola(.035,6),0x1b120c,a,y+.05,Math.sqrt(Math.max(0,B.RB**2-a*a-(y+.05)**2)),0);h.scale.z=.4});q.g.position.set(x+.72,-.05,1.35);e.add(q.g,b);return{id,q:q.q,g:q.g,b,x,bolos:Array.from({length:10},()=>{const o=bolo();e.add(o);return o}),tira:-9}});
  return{...A,cal,W}}
 function tres(d){
  const l=Fiesta.quienes(),n=l.length,m=Fiesta.levanta('bolos'+Fiesta.firma(l),()=>monta(l)),eje=new Escena3D.T.Vector3(1,0,0);
  Fiesta.pon(d,ID,m,(ahoraT,dt)=>{
   const jug=G.fase==='jugar',fin=G.fase==='reveal',t=rueda(l);let mov=0;rotula();const pr=fin?Fiesta.primero(G.d)[0]:'';
   m.cal.forEach(c=>{const s=sim[c.id],P=ahora(c.id),r=(G.d.res||{})[c.id];
    c.bolos.forEach((o,i)=>{const p=P[i];o.visible=p.cae>=0;if(!o.visible)return;const q=p.cae?Math.min(1,((s?Math.min(s.t,99):99)-p.cae)*5.5):0,a=Math.atan2(p.x-p.x0||.01,p.y-p.y0||.01);o.position.set(c.x+p.x,q>0?.1*q+Math.sin(q*Math.PI)*.22:0,-p.y);o.rotation.set(0,0,0);if(q){eje.set(-Math.cos(a),0,-Math.sin(a));o.rotateOnWorldAxis(eje,q*Math.PI/2)}});
    if(s&&t>0){const b=s.b,v=b.y>B.FONDO?Math.max(0,1-(b.y-B.FONDO)*1.5):1;c.b.visible=v>0;c.b.position.set(c.x+b.x,b.canal?.05:B.RB,-b.y);c.b.rotation.set(-b.y/B.RB,0,-b.e*b.y*.4);if(!s.fin&&b.y<B.FONDO)mov=Math.max(mov,b.y)}else{c.b.visible=!fin;const pe=!jug&&r?Math.min(1,Math.max(0,1+t)):0;c.b.position.set(c.x+(r&&!jug?r.v.x*(B.AN-B.RB):.38)*(jug?1:pe)+(jug?0:.38*(1-pe)),B.RB+(jug?.55:.55*(1-pe)),.95-pe*.95);c.b.rotation.set(0,0,0)}
    const acaba=s&&(s.fin||s.b.y>B.Y1+2),cae=acaba?r.n:0,nada=acaba&&!r.n;c.q.vive(ahoraT+c.x,fin?pr===c.id?'salta':'quieto':acaba?cae+(10-r.an.reduce((a,b)=>a+b,0))===10?'salta':nada?'triste':'quieto':'quieto');const gz=fin?-13.4+(pr===c.id?0:14.8):1.35,gx=fin&&pr===c.id?0:c.x+.72;c.g.position.x+=(gx-c.g.position.x)*Math.min(1,dt*3);c.g.position.z+=(gz-c.g.position.z)*Math.min(1,dt*3);c.g.rotation.y=!jug&&!fin&&t<90?Math.PI*.86:0});
   /* de espaldas a la salida para apuntar; al rodar, la cámara se va con las bolas hasta los bolos */
   const ap=Math.max(1,1.55/m.cam.aspect),an=Math.max(4.2,m.W*.5+.4)*ap,w=quieto()?0:Math.sin(ahoraT*.2)*.5,lej=an/Math.tan(m.cam.fov*Math.PI/360)/Math.max(1.2,m.cam.aspect);
   if(fin)Fiesta.acerca(m.cam,m,w*2,2.6,-13.4+6.4,0,1.35,-13.4,dt*3);
   else if(jug)Fiesta.acerca(m.cam,m,w,3.6+lej*.42,3.2+lej*.72,0,.4,-3.4-lej*.12,dt*2.5);
   else{const z=t<0?0:t>90?14:Math.min(14,m.zz=mov?Math.max(m.zz||0,mov):t>.5?14:0);if(t<0)m.zz=0;Fiesta.acerca(m.cam,m,w*.4,2.3+lej*.3,Math.max(-14+lej*.92,2.6+lej*.55-z),0,.5,-Math.min(14,5+z*.75),dt*3)}})}
 function plano(g,w,a){
  const l=Fiesta.quienes(),n=l.length,t=rueda(l),an=w/n,k=Math.min(an/2.4,a/15.5),Y=y=>a-24-y*(a-40)/15.6;rotula();g.fillStyle='#3a2420';g.fillRect(0,0,w,a);
  l.forEach((i,j)=>{const x=an*(j+.5),X1=v=>x+v*k,s=sim[i];g.fillStyle='#2b2030';g.fillRect(X1(-B.AN-.32),0,k*(B.AN*2+.64),a);g.fillStyle='#e9bd7c';g.fillRect(X1(-B.AN),0,k*B.AN*2,a);g.fillStyle=G.j[i].c;g.fillRect(X1(-B.AN),a-12,k*B.AN*2,12);
   ahora(i).forEach(p=>{if(p.cae<0)return;g.globalAlpha=p.cae?.45:1;g.beginPath();g.arc(X1(p.x),Y(p.y),Math.max(4,k*.13),0,7);g.fillStyle='#fffaf0';g.fill();g.lineWidth=2;g.strokeStyle='#1b120c';g.stroke();g.globalAlpha=1});
   if(!s||s.b.y<B.FONDO){g.beginPath();g.arc(X1(s&&t>0?s.b.x:0),Y(s&&t>0?s.b.y:0),Math.max(7,k*B.RB),0,7);g.fillStyle=G.j[i].c;g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke()}})}
 /* al ir acabando, a cada uno le sale lo que ha hecho */
 function rotula(){if(G.fase!=='suspense')return;Object.entries(sim).forEach(([i,s])=>{if(!s.fin||s.puesto)return;s.puesto=1;const r=G.d.res[i],e=document.querySelector(`[data-bo="${CSS.escape(i)}"]`),ti=G.d.ti===1?[r.n]:[caen(r.an),r.n],x=dice(ti);if(e){e.classList.add('ya');e.lastElementChild.textContent=G.d.ti===2&&ti[0]+ti[1]<10?'+'+r.n:x}if(x[0]==='¡'){tone(660,.1,'triangle',.18);tone(880,.12,'triangle',.18,.1);tone(1320,.3,'triangle',.18,.2)}})}
 const casillas=(l,n)=>`<span class="bot">${Array.from({length:n},(_,k)=>{const t=(l||[])[k];return `<i>${!t?'':t[0]===10?'X':t.length<2?t[0]+' ·':t[0]+t[1]===10?t[0]+' /':t[0]+' '+t[1]}</i>`}).join('')}</span>`;
 const cab1=()=>{const d=G.d;return `<h2>Turno ${d.tu} de ${d.n}</h2>`};
 function tele(){const d=G.d,l=Fiesta.quienes().sort((a,b)=>total(d.tab[b])-total(d.tab[a]));return Fiesta.pantalla(ID,`${cab1()}${Fiesta.lista1(l,i=>`<div class="${(d.no||[]).includes(i)?'dentro':''}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b>${casillas(d.tab[i],d.n)}<span>${total(d.tab[i])}</span></div>`)}${l.length>6?'':`<p class="gfg">${d.ti===2?'Segundo tiro, a por los que quedan.':'Pleno, 15 puntos. Semipleno, 13.'}</p>`}`,'',d.ti===2?'Segundo tiro':'Primer tiro')}
 function fin(tap){const d=G.d;if(tap){const l=Fiesta.quienes().filter(i=>d.res[i]);return Fiesta.pantalla(ID,cab1()+Fiesta.lista1(l,i=>`<div data-bo="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><span>…</span></div>`))}
  return Fiesta.pantalla(ID,Fiesta.final(d,i=>total((d.tabf||{})[i])+' puntos'))}

 /* ================= MÓVIL ================= */
 const mio={k:'',x:0};let dedo=null;const memoria=()=>{if(mio.k!==E.k){mio.k=E.k;mio.x=0}};
 function dibuja(){
  const c=$('boc');if(!c||!E||E.juego!==ID)return;const W=c.clientWidth,A=c.clientHeight,x=Math.min(2,devicePixelRatio||1);if(!W)return;c.width=W*x;c.height=A*x;const g=c.getContext('2d');g.scale(x,x);g.lineJoin=g.lineCap='round';const d=E.d,j=yo(),T='#1b120c';
  /* la calle, en perspectiva: abajo la bola, arriba los bolos */
  const DE=5,f=W*.8/(B.AN*2+.5)*DE,ho=A*.1,H=A*.72*DE/f,P=(X,Y,z)=>[W/2+X*f/(z+DE),ho+(H-Y)*f/(z+DE)],q=(l,co,b)=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=co;g.fill();if(b){g.strokeStyle=T;g.lineWidth=b;g.stroke()}};
  g.fillStyle='#4a2a24';g.fillRect(0,0,W,A);q([P(-B.AN-.3,0,-1.6),P(B.AN+.3,0,-1.6),P(B.AN+.3,0,15.6),P(-B.AN-.3,0,15.6)],'#2b2030',3);q([P(-B.AN,0,-1.6),P(B.AN,0,-1.6),P(B.AN,0,15.6),P(-B.AN,0,15.6)],'#e9bd7c',2);g.strokeStyle='#c9985a';g.lineWidth=1;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(...P(i*.2,0,-1.6));g.lineTo(...P(i*.2,0,15.6));g.stroke()}g.beginPath();g.moveTo(...P(-B.AN,0,.6));g.lineTo(...P(B.AN,0,.6));g.lineWidth=4;g.strokeStyle='#8a3a1a';g.stroke();for(let i=-2;i<3;i++){const z=4.2-Math.abs(i)*.4;q([P(i*.28-.06,0,z),P(i*.28+.06,0,z),P(i*.28,0,z+.8)],'#8a3a1a')}
  const pie=d.ti===2&&d.pie[j.id]||null,bo=B.bolos().map((p,i)=>[...p,i]).filter(p=>!pie||pie[p[2]]).sort((a,b)=>b[1]-a[1]),AM=1.75;/* algo más grandes de lo que son, para verlos */bo.forEach(([X,y])=>{const[a,b]=P(X*1.12,0,y),k=f/(y+DE)*AM;g.beginPath();g.moveTo(a-k*.07,b);g.bezierCurveTo(a-k*.2,b-k*.4,a-k*.02,b-k*.5,a-k*.08,b-k*.74);g.arc(a,b-k*.78,k*.09,Math.PI,0);g.bezierCurveTo(a+k*.02,b-k*.5,a+k*.2,b-k*.4,a+k*.07,b);g.closePath();g.fillStyle='#fffaf0';g.fill();g.lineWidth=1.6;g.strokeStyle=T;g.stroke();g.fillStyle='#c8281c';g.fillRect(a-k*.055,b-k*.62,k*.11,k*.06)});
  const bx=mio.x*(B.AN-B.RB),[a,b]=P(bx,B.RB,0),r=f/DE*B.RB*1.25;if(!dedo||!dedo.sube){g.setLineDash([7,9]);g.beginPath();g.moveTo(a,b-r);g.lineTo(...P(bx,0,7));g.strokeStyle='#fff6dc';g.lineWidth=4;g.stroke();g.setLineDash([])}else if(dedo.l.length>1){g.beginPath();dedo.l.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]-dedo.l[0][0]+a,p[1]-dedo.l[0][1]+b));g.strokeStyle='#ffd94a';g.lineWidth=7;g.stroke()}
  g.beginPath();g.arc(a,b,r,0,7);g.fillStyle=j.c;g.fill();g.lineWidth=4;g.strokeStyle=T;g.stroke();[[-.25,-.35],[.2,-.4],[0,-.05]].forEach(([u,v])=>{g.beginPath();g.arc(a+u*r,b+v*r,r*.12,0,7);g.fillStyle=T;g.fill()});g.beginPath();g.arc(a-r*.45,b-r*.5,r*.14,0,7);g.fillStyle='#ffffffaa';g.fill()}
 function tira(v){const l=B.limpia(v);if(!l||env||yo().ok)return;manda(l);vibra([25,20,60])}
 /* con el móvil en la mano. v: {a,f,e}, o nada si apenas se ha movido */
 const lanza=v=>{if(!v)return false;memoria();tira({x:mio.x,...v});return true};
 function movil(p){
  const d=E.d,hechos=(d.tab[p.id]||[]);
  if((d.no||[]).includes(p.id))return[espera('¡Pleno!','Los demás tiran otra vez.',7),'boP'+E.k];if(env||p.ok)return[espera('¡Allá va!','Mira la tele: ruedan todas a la vez.'+(pend?'</p><p class="yendo">Enviando…':''),7),'boZ'+!!pend+E.k];memoria();setTimeout(dibuja,0);
  return[`<div class="gfx"><p class="gfv"><b>Turno ${d.tu} de ${d.n}, ${d.ti===2?'segundo':'primer'} tiro</b> · ${total(hechos)} puntos</p><canvas id="boc" role="img" aria-label="Tu calle. Mueve la bola a los lados y desliza hacia arriba para tirar"></canvas><p class="note">${Meneo.va()?'Coloca la bola. Mantén pulsado el botón, balancea el brazo y suelta. Si giras la muñeca, coge efecto.':'Mueve la bola a los lados y deslízala hacia arriba. En curva coge efecto.'}</p><div class="gfa"><button class="btn" data-m="bolm" data-v="-1" aria-label="Más a la izquierda">◀</button>${Meneo.va()?Meneo.agarra('bolos','Agarrar la bola'):'<button class="btn big red" data-m="bolt">Tirar recto</button>'}<button class="btn" data-m="bolm" data-v="1" aria-label="Más a la derecha">▶</button></div></div>`,'boJ'+E.k+Meneo.n()]}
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

 const PASOS=['Cada uno tiene su calle, y tiráis todos a la vez.','En el móvil, colocad la bola moviendo el dedo a los lados y deslizadlo hacia arriba para tirar. Si lo curváis, coge efecto. O mantened pulsado, balancead el brazo y soltad.','Son tres turnos de dos tiros. Tirar los diez de una vez vale 15 puntos; en dos veces, 13.'];
 JUEGOS.push({id:ID,min:2,seg:24,mas:8,grupo:'movil',moviles:'equipo',rondas:1,isla:'todos',musica:'rapido',que:'Una bolera entera, con efecto y plenos',tono:['rapido','risa'],name:'Los bolos',wl:['Los','bolos'],color:'#8a3a4a',
  pasos:[...PASOS,'Más turrones cuantos más puntos. Cada pleno da 1 más, hasta 2.'],eqp:[...PASOS,'Cobra el equipo con más puntos: 5 turrones. Cada pleno da 1 más, hasta 2.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};CON_SUSPENSE.push(ID);
 DIB.bolos=()=>dibu('<g stroke-width="6"><path d="M64 150q-22-46-6-78 6-14 2-26a16 16 0 1 1 32 0q-4 12 2 26 16 32-6 78Z" fill="#fffaf0"/><path d="M60 60h32M59 70h34" stroke="#c8281c"/><path d="M118 150q-22-46-6-78 6-14 2-26a16 16 0 1 1 32 0q-4 12 2 26 16 32-6 78Z" fill="#fffaf0"/><path d="M114 60h32M113 70h34" stroke="#c8281c"/><circle cx="100" cy="140" r="42" fill="#1f6f78"/></g><g fill="#1b120c" stroke="none"><circle cx="88" cy="122" r="6"/><circle cx="106" cy="118" r="6"/><circle cx="100" cy="134" r="6"/></g>');
 const J={lanza,plantea,recibe,cierra,sigue,suelta,tele,fin,movil,pie,tres,plano,gesto,total,vale,mio,dibuja};Fiesta.reg(ID,J);return J
})();
