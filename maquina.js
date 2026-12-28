/* ================= LA MÁQUINA DEL CUÑADO: su máquina del cuñado lanza a toda la fila a la vez, y cada uno golpea en su móvil =================
   Todo el juego está aquí; tele.js y movil.js lo llevan como a los de Fiesta (fiesta.js). Usa Compas (quieto.js): la tele reparte el guion (G.d.b) y
   cada móvil mide sus golpes con su propio reloj, así que la red no influye. Un golpe suelto viaja en un mensaje {t:'fie'} que solo sirve para verlo en la
   tele: si se pierde no pasa nada, porque al acabar el móvil manda la lista entera, {q:[0 a 3 por bola]}, por el camino de siempre.
   Izquierda y derecha son las de la pantalla, en la tele y en el móvil. Sin 3D se pinta la misma pista desde arriba. */
const Maquina=(()=>{
 const N=14,CUENTA=2700,VENT=[95,190,320],VUELO={n:1200,g:1950,b:760,o:1450},NOM=['Fuera','Por los pelos','Bien','¡Perfecto!'],RACHA=4;
 const es=()=>typeof G!=='undefined'&&!!G&&G.juego==='maquina',va=()=>Compas.va()&&es();
 /* b: [cuándo llega, lado (0 izquierda, 1 derecha), tipo]. n normal, g globo, b bala, o la de oro, que vale doble y es la última */
 function guion(ronda){
  const R=Math.random,b=[],[a,z]=[[1850,1300],[1600,1080],[1400,920]][Math.min(3,Math.max(1,ronda))-1];let t=CUENTA+1500,igual=0,l=R()<.5?1:0;
  for(let i=0;i<N;i++){const u=i===N-1,r=R(),k=u?'o':i<2?'n':r<.2?'g':r<.2+.08*ronda+.06?'b':'n';if(R()<.55||igual>1){l=1-l;igual=0}else igual++;if(i)t+=a+(z-a)*i/(N-1)+(k==='g'?350:0)+(u?500:0)+(R()-.5)*180;b.push([Math.round(t),l,k])}
  return b}
 const plantea=()=>{const b=guion(G.ronda);return{q:'Golpea cuando llegue la bola',b,dura:b.at(-1)[0]+2600}};
 /* racha: a partir de la 4.ª bola buena seguida (Bien o Perfecto), cada una suma 1 más. Sale solo de q, así que la tele y el móvil cuentan igual */
 const rachas=q=>{let r=0;return q.map(x=>r=x>1?r+1:0)},nota=(q,b)=>{const r=rachas(q);return q.reduce((a,x,i)=>a+x*(b[i]&&b[i][2]==='o'?2:1)+(r[i]>=RACHA?1:0),0)},MAX=3*(N+1)+N-RACHA+1,limpia=(q,n)=>Array.from({length:n},(_,i)=>q&&[1,2,3].includes(q[i])?q[i]:0);
 function recibe(p,v){return v&&Array.isArray(v.q)&&v.q.length===G.d.b.length?{q:limpia(v.q,G.d.b.length)}:null}

 /* ================= TELE ================= */
 let vk='',vivo={},golpes=[];const mira=()=>{if(vk!==G.k){vk=G.k;vivo={};golpes=[]}};
 function oye(m){
  if(!va()||m.k!==G.k||!G.j[m.id]||!Number.isInteger(m.i)||m.i<0||m.i>=G.d.b.length||![0,1,2,3].includes(m.q))return;mira();const l=vivo[m.id]=vivo[m.id]||{};if(l[m.i]!==undefined||Compas.tele()<G.d.b[m.i][0]-900)return;
  l[m.i]=m.q;golpes.push({id:m.id,i:m.i,q:m.q,t:performance.now()});if(m.q){hit(0,.1+m.q*.09,.05,900+m.q*500);if(m.q===3)tone(880,.09,'triangle',.07)}cuentas()}
 const lleva=i=>{const l=vivo[i]||{};return nota(limpia(Object.assign([],l),G.d.b.length),G.d.b)};
 function cuentas(){document.querySelectorAll('[data-mq]').forEach(e=>{const n=String(lleva(e.dataset.mq));if(e.lastElementChild.textContent!==n)e.lastElementChild.textContent=n})}
 /* a quien se le haya apagado el móvil a medias le vale lo que se le vio golpear */
 function cierra(ids){
  mira();const d=G.d,R=G.resp,l=[...new Set([...ids,...Object.keys(vivo).filter(i=>G.j[i])])];d.res=Object.fromEntries(l.map(i=>{const q=R[i]?R[i].q:limpia(Object.assign([],vivo[i]),d.b.length);return[i,{q,n:nota(q,d.b)}]}));
  d.ord=Object.fromEntries(l.map(i=>[i,d.res[i].n]));/* el puesto de cada uno en la isla */
  const v=l.filter(i=>d.res[i].n).map(i=>({id:i,x:d.res[i].n})),pts=v.length?Reglas.cercania(v,Math.max(G.n||0,l.length),deEquipos()):{};d.por={};
  l.forEach(i=>{if(d.res[i].q.every(x=>x>1)){pts[i]=(pts[i]||0)+2;d.por[i]='Sin fallar ni una: +2'}});
  const mx=Math.max(0,...v.map(o=>o.x)),g=v.filter(o=>o.x===mx);d.sol=!g.length?'Ni una bola':g.length>1?'Empate a '+mx+' puntos':G.j[g[0].id].n+', '+mx+' puntos';repartir(pts)}

 /* ---- dónde está cada bola: k va de 0 (sale de la máquina) a 1 (llega); más de 1, sigue de largo ---- */
 const X=(j,n)=>(j-(n-1)/2)*Math.min(2.7,15.5/n),jug=()=>(G.orden||[]).filter(i=>G.j[i]&&(G.fase!=='reveal'||(G.d.res||{})[i]||!G.d.res)).slice(0,16);
 const ZM=6.2,ZJ=-4.4,alto=(k,c)=>c==='g'?1.6+Math.sin(Math.min(1,k)*Math.PI*.92)*4.2-.55*k:c==='b'?1.7-.65*k+Math.sin(k*Math.PI)*.25:k<.62?1.65-1.5*(k/.62)+Math.sin(k/.62*Math.PI)*1.1:.15+Math.sin((k-.62)/.38*Math.PI*.62)*1.02;
 let mundo=null,cua=0;
 function levanta(l){
  const cl=l.map(i=>i+G.j[i].c+G.j[i].f).join()+(G.ronda%3);if(mundo&&mundo.cl===cl)return mundo;if(mundo){Escena3D.libera(mundo.e);mundo=null}Golf.sueltaMundo();Fiesta.suelta();Padel.suelta();
  const T=Escena3D.T,{mat}=Escena3D,C=Cosas3D,e=new T.Scene(),TE=[{c:0x7cc6dc,s:0xe9cf95,t:'revoco',p:0x2a6fb5},{c:0x9cc9e6,s:0xe9f3f9,t:'nieve',p:0x2f7a6a},{c:0x1d2f52,s:0x82759a,t:'nieve',p:0x9a3a4a,n:1}][(G.ronda+2)%3],co=new T.Color(TE.c);e.background=co;e.fog=new T.Fog(co,34,80);
  e.add(new T.HemisphereLight(TE.n?0xcfdcff:0xffffff,0x7b6a58,1.45));const sol=new T.DirectionalLight(0xffeccb,2);sol.position.set(-9,17,9);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:50});sol.shadow.bias=-.0012;sol.shadow.normalBias=.03;e.add(sol);
  const llano=(w,a,c,x,y,z,tx)=>{const g=new T.PlaneGeometry(w,a);if(tx){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*.5,u.getY(i)*a*.5)}const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,...(tx?{map:C.tex(tx)}:{})}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;e.add(m);return m};
  llano(160,160,TE.s,0,-.06,0,TE.t);llano(20,16,TE.p,0,0,0,'revoco');[[0,ZJ+1.6,18.6,.12],[0,ZM-2.2,18.6,.12]].forEach(([x,z,w,a])=>llano(w,a,0xffffff,x,.012,z));[-9.3,9.3].forEach(x=>llano(.12,14.6,0xffffff,x,.012,0));llano(.12,7.2,0xffffff,0,.012,.6);
  /* la red y las paredes: cristal al fondo y malla a los lados */
  const d=new T.Group();[-9.7,9.7].forEach(x=>C.pz(d,C.cil(.09,.11,1.15,12),0x2b2a35,x,.57,.9,.03));C.pz(d,C.caja(19.3,.12,.05),0xffffff,0,1.02,.9,.025);for(let i=0;i<39;i++)C.pz(d,C.caja(.025,.95,.025),0x2b2a35,-9.5+i*.5,.5,.9,0);for(let i=0;i<4;i++)C.pz(d,C.caja(19.2,.025,.025),0x2b2a35,0,.15+i*.24,.9,0);
  for(let i=0;i<=8;i++)C.pz(d,C.caja(.13,3.2,.13),0x2b2a35,-10+i*2.5,1.6,-8,.03);C.pz(d,C.caja(20.2,.13,.15),0x2b2a35,0,3.2,-8,.03);[-10,10].forEach(x=>{for(let i=0;i<=5;i++)C.pz(d,C.caja(.12,i<2?3.2:2.2,.12),0x2b2a35,x,i<2?1.6:1.1,-8+i*2.6,.03);C.pz(d,C.caja(.1,.1,13),0x2b2a35,x,2.2,-1.5,.025);for(let i=0;i<26;i++)C.pz(d,C.caja(.02,2.2,.02),0x5a5f6b,x,1.1,-7.8+i*.5,0)});
  /* alrededor */const cosas=TE.n?[C.abeto,C.farola,C.abeto,C.muneco]:TE.t==='nieve'?[C.abeto,C.cabana,C.abeto,C.muneco,C.casa]:[C.palmera,C.sombrilla,C.palmera,C.puesto,C.casa],pon=(f,x,z,k,a)=>{const g=f(a,1);g.position.set(x,-.05,z);g.scale.setScalar(k);d.add(g)};
  for(let i=0;i<13;i++)pon(cosas[i%cosas.length],-19+i*3.2,-11.4-(i%3)*2.1,1.15,i);for(let i=0;i<4;i++)[-1,1].forEach(s=>pon(cosas[(i+(s>0?2:0))%cosas.length],s*(13+(i%2)*1.8),-6.5+i*3.4,1.05,i));e.add(Escena3D.funde(d));
  const cr=new T.Mesh(new T.PlaneGeometry(20,3.1),new T.MeshBasicMaterial({color:0xd8f2ff,transparent:true,opacity:.16,depthWrite:false}));cr.position.set(0,1.6,-7.95);e.add(cr);
  /* la máquina del cuñado: una caja con su bigote, sus gafas y su gorro */
  const mq=new T.Group(),cu=new T.Group();C.pz(mq,C.caja(1.7,.3,1.2),0x2b2a35,0,.35,0,.04);[-.7,.7].forEach(x=>[-.45,.45].forEach(z=>C.deLado(C.pz(mq,C.cil(.2,.2,.16,14),0x1b120c,x,.2,z,.02),'x')));C.pz(cu,C.tx('chapa',C.caja(1.5,1.3,1.05)),0xc8281c,0,0,0,.045);
  const bo=C.pz(cu,C.cil(.3,.36,.6,18),0x3a3440,0,-.22,-.68,.04);bo.rotation.x=Math.PI/2;[-.34,.34].forEach(x=>{C.pz(cu,C.bola(.17,14),0xffffff,x,.28,.52,.03);C.pz(cu,C.bola(.07,8),0x1b120c,x,.28,.67,0);C.pz(cu,C.toro(.23,.035),0xf0b428,x,.28,.56,.012)});[-1,1].forEach(s=>{const b=C.pz(cu,C.bola(.27,12),0x1b120c,s*.24,-.12,.56,0);b.scale.set(1.2,.45,.5);b.rotation.z=s*.3});C.pz(cu,C.bola(.12,10),0xf0a27a,0,.08,.58,.025);
  /* la gorra del cuñado, con la visera hacia delante */const go=C.pz(cu,C.bola(.62,18),0x2a6fb5,0,.66,0,.04);go.scale.set(1.08,.6,1);C.pz(cu,C.caja(1.05,.06,.6),0x2a6fb5,0,.68,.72,.03);C.pz(cu,C.bola(.1,8),0xf0b428,0,1.03,0,.02);cu.position.y=1.2;mq.add(cu);mq.position.set(0,0,ZM);e.add(mq);
  const n=l.length,k=Math.min(n<=6?1.38:1.12,Math.min(2.7,15.5/n)/1.75);/* con pocos, más grandes: se ven desde el sofá */
  const gente=l.map((id,j)=>{const p=G.j[id],q=C.persona(p.g&&p.g[0]?p.g[0].f:p.f,p.c,''),g=new T.Group(),s=q.g.scale.x;q.g.scale.setScalar(s*k);g.add(q.g);const pa=new T.Group(),c=C.pz(pa,C.cil(.34,.34,.08,20),p.c,0,.46,0,.035);C.deLado(c,'z');c.rotation.set(Math.PI/2,0,0);C.pz(pa,C.cil(.05,.05,.36,8),0x1b120c,0,.04,0,.015);for(let i=0;i<5;i++){const o=C.pz(pa,C.bola(.035,6),0x1b120c,[0,.13,-.13,.13,-.13][i],.46+[0,.13,.13,-.13,-.13][i],.05,0);o.scale.z=.4}pa.scale.setScalar(k*1.15);g.add(pa);g.position.set(X(j,n),0,ZJ);e.add(g);return{id,q,g,pa,x:X(j,n),lado:1,golpe:-9,q0:0}});
  /* cada uno con su bola: tres a la vez como mucho en el aire */
  const bolas=l.map(()=>[0,1,2].map(()=>{const b=Escena3D.pieza(new T.SphereGeometry(.17,14,10),0xd8e83a,.035);b.visible=false;e.add(b);return b})),aros=Array.from({length:24},()=>{const a=new T.Mesh(new T.TorusGeometry(.4,.06,8,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));a.visible=false;a.t=9;e.add(a);return a});
  return mundo={cl,e,l,mq,cu,gente,bolas,aros,k,cam:new T.PerspectiveCamera(40,1.6,.1,160),na:0,visto:0,tk:''}}
 const suelta=()=>{if(mundo){Escena3D.libera(mundo.e);mundo=null}};
 const COL=[0xe0402f,0xb9c2cc,0x5fe07a,0xffd94a];
 function enTres(d){
  const m=levanta(jug()),B=G.d.b,n=m.l.length;if(m.tk!==G.k){m.tk=G.k;m.visto=0}
  const pinta=(ahora,dt)=>{
   if(!es()||!d.isConnected)return;mira();const jugando=G.fase==='jugar',t=jugando?Compas.tele():1e9;sonidos(t);
   while(m.visto<golpes.length){const g=golpes[m.visto++],p=m.gente.find(p=>p.id===g.id);if(!p)continue;p.golpe=ahora;p.q0=g.q;const a=m.aros[m.na++%m.aros.length];a.t=0;a.visible=true;a.material.color.setHex(COL[g.q]);a.gr=.5+g.q*.45;a.position.set(p.x+(B[g.i][1]?.75:-.75)*m.k,1.05*m.k,ZJ+.5)}
   m.aros.forEach(a=>{if(!a.visible)return;a.t+=dt*2.2;a.scale.setScalar((.5+a.t*1.5)*a.gr);a.material.opacity=Math.max(0,1-a.t);if(a.t>=1)a.visible=false});
   /* las bolas de esta tanda que están en el aire */
   m.bolas.forEach(l=>l.forEach(b=>b.visible=false));let sale=0;
   if(jugando)B.forEach(([tb,lado,c],i)=>{const v=VUELO[c],k=(t-tb+v)/v;if(k<0||t>tb+900)return;if(k<.12)sale=1-k/.12;
    m.gente.forEach((p,j)=>{const b=m.bolas[j][i%3],g=(vivo[p.id]||{})[i],x1=p.x+(lado?.75:-.75)*m.k;let x,y,z;if(g&&t>tb-VENT[2]){/* devuelta */const w=Math.min(1,Math.max(0,(t-Math.max(tb-60,Math.min(tb,t)))/620));x=x1+(X((j*7+i*3)%n,n)*.35-x1)*w;z=ZJ+.3+(ZM-1-ZJ)*w;y=1.05+Math.sin(w*Math.PI)*(g===1?3.4:g===2?1.7:.9);if(w>=1)return}
     else if(k<=1){x=x1*k;z=ZM-1.1+(ZJ+.35-ZM+1.1)*k;y=alto(k,c)*(k>.8?1-(1-m.k)*(k-.8)*5:1)}else{/* se escapa y rebota en el cristal */const w=(t-tb)/900;x=x1;z=w<.4?ZJ+.35-w/.4*3.7:-7.7+(w-.4)*3;y=1.05*Math.abs(Math.cos(w*7))*(1-w*.6)+.15}
     b.position.set(x,Math.max(.17,y),z);b.scale.setScalar(c==='o'?1.7:c==='b'?.95:1.15);b.material.color.setHex(c==='o'?0xffc21a:c==='b'?0xff7a3a:0xd8e83a);b.visible=true});});
   m.cu.rotation.x=-sale*.16;m.cu.position.y=1.2+sale*.1+Math.sin(ahora*3)*.02;m.cu.scale.set(1+sale*.08,1-sale*.08,1+sale*.12);
   /* quién: se coloca hacia el lado por el que le viene y mueve la pala */
   const sig=jugando?B.find(b=>b[0]>t-120):null,mx=G.fase==='reveal'?Math.max(1,...Object.values(G.d.ord||{})):0;
   m.gente.forEach(p=>{if(sig&&t>sig[0]-VUELO[sig[2]]*.75)p.lado=sig[1];const w=ahora-p.golpe,s=p.lado?1:-1,gana=mx&&(G.d.ord||{})[p.id]===mx,o=p.g.position;o.x+=(p.x+s*.14*m.k-o.x)*Math.min(1,dt*9);p.q.vive(ahora,gana||w<.7&&p.q0===3?'salta':mx||w<.8&&!p.q0?'triste':jugando&&Math.abs(p.x+s*.14*m.k-o.x)>.04?'anda':'quieto');
    const gi=w<.32?Math.sin(w/.32*Math.PI):0,pre=sig?Math.max(0,1-Math.abs(sig[0]-t)/500):0;p.pa.position.set(s*(.62-gi*.25)*m.k,(gana?1.7:.72+pre*.18+gi*.4)*m.k,(.28+gi*.5)*m.k);p.pa.rotation.set(gi*-.9,s*gi*.9,s*(-.55-pre*.5+gi*1.5))});
   const q=quieto()?0:Math.sin(ahora*.22),a=Math.max(0,1.55-m.cam.aspect)*9;m.cam.position.set(q*2.2,(mx?4.6:7.4)+a*.4,(mx?5:14.2)+a);m.cam.lookAt(q*.4,1,mx?-5:-2.2)};
  const p=d.querySelector('canvas.gfp');if(p)p.remove();Escena3D.pon(d,m.e,m.cam,pinta)}
 /* la misma pista, desde arriba */
 function enPlano(d){
  let c=d.querySelector('canvas.gfp');if(!c){c=document.createElement('canvas');c.className='gfp';d.prepend(c)}
  const f=()=>{if(!c.isConnected||!es())return;mira();const w=d.clientWidth,a=d.clientHeight;if(c.width!==w||c.height!==a){c.width=w;c.height=a}const g=c.getContext('2d'),l=jug(),n=l.length,t=G.fase==='jugar'?Compas.tele():1e9,an=w/n,r=Math.min(an*.32,a*.09),yj=a*.8;sonidos(t);
   g.fillStyle='#2a6fb5';g.fillRect(0,0,w,a);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(12,12,w-24,a-24);g.setLineDash([8,8]);g.beginPath();g.moveTo(12,a*.4);g.lineTo(w-12,a*.4);g.stroke();g.setLineDash([]);
   l.forEach((i,j)=>{const x=an*(j+.5),u=golpes.filter(q=>q.id===i).at(-1),z=u&&performance.now()-u.t<450;g.beginPath();g.arc(x,yj,r,0,7);g.fillStyle=G.j[i].c;g.fill();g.lineWidth=z?9:4;g.strokeStyle=z?['#e0402f','#b9c2cc','#5fe07a','#ffd94a'][u.q]:'#1b120c';g.stroke();g.fillStyle='#fff6dc';g.font=`800 ${r*.9}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText([...G.j[i].n][0]||'',x,yj);
    if(t<1e8)G.d.b.forEach(([tb,lado,k],b)=>{const q=(t-tb+VUELO[k])/VUELO[k];if(q<0||q>1.25||(vivo[i]||{})[b]&&q>1)return;const X1=x+(lado?1:-1)*r*1.15;g.beginPath();g.arc(w/2+(X1-w/2)*Math.min(1,q),a*.08+(yj-a*.08)*q,Math.max(6,r*.26)*(k==='o'?1.6:1)*(1+Math.sin(Math.min(1,q)*Math.PI)*(k==='g'?1:.35)),0,7);g.fillStyle=k==='o'?'#ffc21a':k==='b'?'#ff7a3a':'#d8e83a';g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke()})});
   g.fillStyle='#c8281c';g.fillRect(w/2-34,0,68,a*.1);cua=requestAnimationFrame(f)};f()}
 let son='';/* la cuenta atrás y cada lanzamiento */
 function sonidos(t){if(!va()||G.pausa)return;const u=t<CUENTA?'c'+Math.ceil((CUENTA-t)/900):'b'+G.d.b.filter(b=>b[0]-VUELO[b[2]]<=t).length,k=G.k+u;if(k===son)return;const antes=son;son=k;const e=$('mqn');if(e){e.textContent=u[0]==='c'?u.slice(1):'';e.hidden=u[0]!=='c'}if(!antes.startsWith(G.k))return;if(u[0]==='c')tone(392,.12,'triangle',.18);else if(u!=='b0'){hit(0,.42,.07,320);if(u==='b'+G.d.b.length){/* sale la de oro */tone(784,.12,'triangle',.16);tone(1046,.25,'triangle',.16,.1);const o=$('mqo');if(o){o.classList.remove('va');void o.offsetWidth;o.classList.add('va')}}}else tone(784,.3,'triangle',.2)}
 function anda(){cancelAnimationFrame(cua);cua=requestAnimationFrame(async()=>{const d0=$('mqm');if(!d0||!es())return;Escena3D.siFalla(()=>{mundo=null;if(es()&&$('mqm'))anda()});if(Escena3D.puede())try{await Escena3D.carga();const d=$('mqm');if(!d||!es())return;enTres(d);return}catch(e){console.warn(e)}const d=$('mqm');if(d)enPlano(d)})}
 const pista=lado=>{anda();return `<div class="gfz"><div class="gfm" id="mqm"><b class="pdn" id="mqn" hidden></b><b class="tra mqo" id="mqo">¡La de oro! Vale doble</b></div><div class="gfl">${lado}</div></div>`};
 function tele(){mira();const l=jug();return pista(`<h2>${rondas()>1?`Tanda ${G.ronda} de ${rondas()}`:'La máquina'}</h2><div class="gfs ${l.length>6?'muchos':''}">${l.map(i=>`<div data-mq="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><span>${lleva(i)}</span></div>`).join('')}</div>${l.length>6?'':'<p class="gfg">Tocad el lado por el que llega, justo cuando llegue.</p>'}`)}
 function fin(){const d=G.d,l=Object.keys(d.res||{}).filter(i=>G.j[i]).sort((a,b)=>d.ord[b]-d.ord[a]);return pista(`<h2>${esc(d.sol||'')}</h2><div class="filas gff ${l.length>4?'muchos':''} ${l.length>6?'mil':''}">${l.map((i,k)=>fila(i,d.res[i].n+' de '+MAX,0,k)).join('')||'<p class="note">Nadie ha golpeado</p>'}</div>`)}

 /* ================= MÓVIL ================= */
 /* q: lo hecho, por bola. corr: lo que esta persona se adelanta o se retrasa de costumbre (la tele y su cable también tardan); se aprende sola y con tope */
 const yoP={k:'',q:[],er:[]};let cuM=0,corr=0,txt=0;try{corr=Math.max(-120,Math.min(120,+localStorage.getItem('calo-padel-corr')||0))}catch(e){}
 const memoria=()=>{if(yoP.k===E.k)return;yoP.k=E.k;yoP.q=[];yoP.er=[];try{const o=JSON.parse(memo('maquina'));if(o&&o.k===E.k&&Array.isArray(o.q))yoP.q=o.q}catch(e){}};
 function apunta(i,q){yoP.q[i]=q;memo('maquina',JSON.stringify({k:E.k,q:yoP.q}));if(redM&&redM.vivo())redM.decir({t:'fie',id:M.id,k:E.k,i,q});
  const r=rachas(limpia(yoP.q,E.d.b.length))[i],e=$('mqt');if(e){e.textContent=NOM[q]+(r>=RACHA?' · racha de '+r:'');e.className='mqt q'+q;void e.offsetWidth;e.classList.add('va');txt=performance.now()}vibra(q===3?[30,25,70]:q?30:[140]);
  /* también suena: el iPhone no vibra desde la web */if(q){hit(0,.2+q*.1,.05,900+q*400);if(q===3)tone(988+Math.min(6,r)*60,.1,'triangle',.1)}else tone(196,.14,'square',.06)}
 function corre(){
  cancelAnimationFrame(cuM);const f=()=>{
   if(!Compas.mio('maquina')||env)return;const c=$('mqz');if(!c)return;memoria();
   if(!E.pau){const t=Compas.movil(),B=E.d.b;B.forEach(([tb],i)=>{if(yoP.q[i]==null&&t>tb+corr+VENT[2])apunta(i,0)});
    const n=$('mqc');if(n){const s=t<CUENTA?String(Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/900)))):'';if(n.textContent!==s)n.textContent=s}
    /* el aro se cierra sobre la pelota en el lado por el que llega; en su punto, encaja */
    const i=B.findIndex((b,i)=>yoP.q[i]==null&&t>b[0]-VUELO[b[2]]);[0,1].forEach(l=>{const e=c.children[l],b=i>=0&&B[i][1]===l?B[i]:null,k=b?(b[0]+corr-t)/VUELO[b[2]]:0;e.classList.toggle('viene',!!b);e.classList.toggle('oro',!!b&&b[2]==='o');if(b)e.querySelector('i').style.transform=`scale(${Math.max(.75,1+k*2.1).toFixed(3)})`});
    if(B.every((b,i)=>yoP.q[i]!=null)){if(yoP.er.length>4){const s=yoP.er.slice().sort((a,b)=>a-b)[yoP.er.length>>1];corr=Math.max(-120,Math.min(120,Math.round(corr+s*.6)));memo('padel-corr',corr)}manda({q:limpia(yoP.q,B.length)});return}}
   cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 /* con el móvil de raqueta: null, de arriba abajo, vale para los dos lados. Hacia el lado que no es no cuenta: suele ser el brazo que vuelve */
 function menea(lado){if(!Compas.mio('maquina')||env||yo().ok||E.pau)return;memoria();const t=Compas.movil(),b=E.d.b.find((b,i)=>yoP.q[i]==null&&Math.abs(t-b[0]-corr)<=VENT[2]);if(lado!==null&&b&&b[1]!==lado)return;golpea(b?b[1]:lado||0)}
 function golpea(lado){
  if(!Compas.mio('maquina')||env||yo().ok||E.pau)return;memoria();const t=Compas.movil(),B=E.d.b,i=B.findIndex((b,i)=>yoP.q[i]==null&&Math.abs(t-b[0]-corr)<=VENT[2]);const e=$('mqz')&&$('mqz').children[lado];if(e){e.classList.remove('da');void e.offsetWidth;e.classList.add('da')}if(i<0)return;/* al aire: no cuesta nada */
  const er=t-B[i][0]-corr,a=Math.abs(er);if(B[i][1]!==lado){apunta(i,0);return}yoP.er.push(er);apunta(i,a<=VENT[0]?3:a<=VENT[1]?2:1)}
 function movil(p){
  if(env||p.ok){const v=env?env.v:null,n=v?nota(v.q,E.d.b):0;return[espera(v?n+' puntos':'¡Hecho!',(v&&Math.max(0,...rachas(v.q))>=RACHA?'Mejor racha: '+Math.max(...rachas(v.q))+' seguidas. ':'')+'A ver los demás.'+(pend?'</p><p class="yendo">Enviando…':''),7),'pdZ'+!!pend+E.k]}
  setTimeout(corre,0);const l=(x,t)=>Meneo.va()?`<div class="mql"><span><i></i><u></u></span><small>${t}</small></div>`:`<button type="button" class="mql" data-mql="${x}" aria-label="${t}"><span><i></i><u></u></span><small>${t}</small></button>`;
  return[`<p class="note mqp">${Meneo.va()?'Mira la tele y da el raquetazo desde el lado por el que llega la bola':'Toca el lado por el que llega la bola, justo cuando el aro encaje'}</p><div class="mqw"><div class="mqz" id="mqz">${l(0,'Izquierda')}${l(1,'Derecha')}</div><b class="mqc" id="mqc"></b><b class="mqt" id="mqt" role="status"></b></div>`,'pdJ'+E.k+Meneo.n()]}
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-mql]');if(!b||e.button>0)return;e.preventDefault();golpea(+b.dataset.mql)});
 document.addEventListener('keydown',e=>{if(e.repeat||!$('mqz'))return;const l={ArrowLeft:0,ArrowRight:1}[e.key];if(l!==undefined){e.preventDefault();golpea(l)}else if((e.key==='Enter'||e.key===' ')&&e.target.dataset&&e.target.dataset.mql){e.preventDefault();golpea(+e.target.dataset.mql)}});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-mql]'))e.preventDefault()});
 const pie=()=>{const r=(E.d.res||{})[(yo()||{}).id];return!r?'':`<p>${E.uno?'Hicisteis':'Hiciste'} ${r.n} puntos, con ${r.q.filter(x=>x===3).length} golpes perfectos y una racha de ${Math.max(0,...rachas(r.q))}.</p>`};

 const PASOS=['La máquina del cuñado lanza una bola a cada uno, a todos a la vez.','En el móvil, tocad el lado por el que llega la bola justo cuando llegue: ni antes ni después. O usadlo como pala y dad el raquetazo.'];
 JUEGOS.push({id:'maquina',min:2,seg:30,mas:4,grupo:'movil',moviles:'equipo',rondas:[3,2],isla:'todos',musica:'rapido',que:'Devolver las bolas de la máquina en el momento justo',tono:['rapido','mueve'],name:'La máquina del cuñado',wl:['La máquina','del cuñado'],color:'#8a5a14',
  pasos:[...PASOS,'Hay globos lentos y balas rapidísimas. La última, la de oro, vale doble. De la 4.ª buena seguida en adelante, cada una suma 1 más.','Más turrones cuantos más puntos. Sin fallar ni una, 2 más.'],eqp:[...PASOS,'Hay globos lentos y balas rapidísimas. La última, la de oro, vale doble. De la 4.ª buena seguida en adelante, cada una suma 1 más.','Cobra el equipo con más puntos: 5 turrones. Sin fallar ni una, 2 más.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.maquina=()=>dibu('<path d="M40 92h92v76H40Z" fill="#c8281c" stroke-width="7"/><path d="M52 92 86 34l34 58Z" fill="#c8281c" stroke-width="6"/><path d="M46 84h80v18H46Z" fill="#fffaf0" stroke-width="5"/><circle cx="86" cy="32" r="11" fill="#fffaf0" stroke-width="5"/><g stroke-width="5"><circle cx="68" cy="122" r="13" fill="#fff"/><circle cx="104" cy="122" r="13" fill="#fff"/></g><path d="M56 146q14 14 30 0 16 14 30 0" fill="#1b120c"/><circle cx="60" cy="172" r="12" fill="#1b120c"/><circle cx="112" cy="172" r="12" fill="#1b120c"/><circle cx="164" cy="74" r="20" fill="#d8e83a" stroke-width="6"/><path d="M150 66q14 8 10 24" stroke="#fffaf0" stroke-width="4"/>');
 Fiesta.reg('maquina',{plantea,recibe,cierra,tele,fin,movil,pie,oye});
 return{N,VENT,VUELO,MAX,RACHA,rachas,guion,nota,va,es,plantea,recibe,oye,cierra,tele,fin,movil,pie,golpea,menea,suelta,corr:()=>corr}
})();
