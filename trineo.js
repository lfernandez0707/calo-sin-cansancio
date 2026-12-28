/* ================= LOS TRINEOS: todos bajan a la vez por la misma pista, y cada uno conduce en su móvil =================
   La pista sale de una semilla (G.d.s), así que la tele y los móviles la levantan igual. El móvil lleva su propia carrera con el reloj de Compas (quieto.js) y
   va mandando la lista entera de toques, {t:'fie',to:[[paso, 0 izquierda | 1 derecha | 2 salto]]}; la tele la vuelve a correr con medio segundo de retraso, para que lleguen.
   Si un mensaje se pierde, el siguiente lo trae todo. Al llegar, {to} va por el camino de siempre y es lo que vale. */
const Trineo=(()=>{
 const M3=FiestaMotor.Trineo,CUENTA=2900,RET=450,DURA=CUENTA+M3.TOPE*1000+2500,es=()=>Fiesta.es('trineo'),va=()=>Compas.va()&&es();
 let pk='',pis=null;const pista=d=>{const k=d.s+'-'+d.r;if(pk!==k){pk=k;pis=M3.pista(d.s,d.r)}return pis};
 const seg=n=>n.toFixed(1).replace('.',',')+' s';
 /* cada bajada, en un sitio. Se va rotando entre partidas para que no toque siempre el mismo */
 const TEMAS=['nieve','pueblo','agua'],QUE={nieve:'Baja sin chocar',pueblo:'Carretillas por el pueblo',agua:'El tobogán de agua'};
 function tema(){let n=0;try{n=+localStorage.getItem('calo-trineo-tema')||0;if(G.ronda===1)localStorage.setItem('calo-trineo-tema',++n)}catch(e){}return TEMAS[(n+G.ronda)%3]}
 const plantea=()=>{const te=tema();return{q:QUE[te],te,s:Math.floor(Math.random()*1e9),r:G.ronda,dura:DURA}};
 const te=d=>PIEL[d&&d.te]?d.te:'nieve',CONSEJO={nieve:'Esquivad árboles y rocas, saltad los troncos y pisad las flechas.',pueblo:'Esquivad cajas y barriles, saltad la paja y pisad las flechas.',agua:'Esquivad rocas y boyas, saltad los churros y pisad las flechas.'};
 /* los colores de cada sitio: en la tele (números) y en el móvil y sin 3D (textos) */
 const PIEL={
  nieve:{cielo:[0x9cc9e6,0xf0b98a,0x1d2f52],suelo:0x8a93a8,tx:'nieve',cor:[[-60,13,0xdfeaf3],[-22,3.4,0xeef5fa],[-9,.9,0xffffff],[-5.4,.75,0xffffff],[-4.5,0,0xc4e3f0],[4.5,0,0xc4e3f0],[5.4,.75,0xffffff],[9,.9,0xffffff],[22,3.4,0xeef5fa],[60,13,0xdfeaf3]],
   pos:[0xc8281c,0x2a6fb5],puerta:[0xc8281c,0xfff6dc],humo:[0xffffff],cae:[0xffffff],
   m:{cielo:'#9cc9e6',monte:'#7ba9c9',suelo:'#f4fafd',pista:['#c4e3f0','#b3d8e8'],borde:['#c8281c','#fff6dc'],r:'#2b7044',v:'#8a5a2b',vt:'#fff'}},
  pueblo:{cielo:[0x8fc5e8,0xf3b37a,0x27305a],suelo:0x9a8f80,tx:'adoquin',cor:[[-60,9,0xd8c8a8],[-22,4,0xe6d3b0],[-9,.55,0xe2d6c2],[-5.5,.45,0xf2efe8],[-4.9,.02,0x8f8a84],[-4.5,0,0xd9cbb5],[4.5,0,0xd9cbb5],[4.9,.02,0x8f8a84],[5.5,.45,0xf2efe8],[9,.55,0xe2d6c2],[22,4,0xe6d3b0],[60,9,0xd8c8a8]],
   pos:[0xe0402f,0xf0b428],puerta:[0x2a6fb5,0xfff6dc],humo:[0xd8c09a],cae:[0xe0402f,0xf0b428,0x2a6fb5,0x2f8a3e,0xffffff],
   m:{cielo:'#8fc5e8',monte:'#c9805a',suelo:'#e6d3b0',pista:['#d9cbb5','#c9bba4'],borde:['#8f8a84','#f2efe8'],r:'#c48f55',v:'#e8c25a',vt:'#c99a2e'}},
  agua:{cielo:[0x7cc6dc,0xf0b98a,0x24315a],suelo:0x5d8f5a,tx:'nieve',cor:[[-60,6,0x7dbf5a],[-22,2.6,0x8ccf62],[-9,2.1,0xe9cf95],[-6,2.1,0xfff6dc],[-5.3,1.3,0xf0b428],[-4.7,.25,0x9fdcf0],[-4.5,0,0x3fa9d6],[4.5,0,0x3fa9d6],[4.7,.25,0x9fdcf0],[5.3,1.3,0xf0b428],[6,2.1,0xfff6dc],[9,2.1,0xe9cf95],[22,2.6,0x8ccf62],[60,6,0x7dbf5a]],
   pos:[0xf0b428,0xfff6dc],puerta:[0xf0b428,0x1f6f78],humo:[0xdff6ff,0x9fdcf0],cae:[],
   m:{cielo:'#7cc6dc',monte:'#5d9f62',suelo:'#e9cf95',pista:['#3fa9d6','#58b7e0'],borde:['#f0b428','#fff6dc'],r:'#c8281c',v:'#ff6fa8',vt:'#ffd1e3'}}};
 const recibe=(p,v)=>{const to=v&&M3.limpia(v.to);return to?{to}:null};

 /* ================= TELE ================= */
 let vk='',vivo={};const mira=()=>{if(vk!==G.k){vk=G.k;vivo={}}},de=i=>vivo[i]||(vivo[i]={to:[],e:M3.sale(),s:0,x:1});
 const toma=(o,to)=>{if(to.length<=o.to.length)return;const n=to[o.to.length][0];if(n<o.e.n)o.e=M3.sale();/* llega tarde: se corre otra vez desde el principio */o.to=to};
 function oye(m){if(!va()||m.k!==G.k||!G.j[m.id]||G.resp[m.id])return;const to=M3.limpia(m.to);if(!to)return;mira();toma(de(m.id),to)}
 const paso=()=>G.fase==='jugar'?Math.max(0,Math.floor((Compas.tele()-CUENTA-RET)*.06)):Math.round(M3.TOPE*60);
 function corre1(l){mira();const p=pista(G.d),n=paso();l.forEach(i=>{const o=de(i),r=G.resp[i];if(r&&r.to&&!o.ya){o.ya=1;if(r.to.length!==o.to.length)toma(o,r.to)}const ch=o.e.ch;M3.hasta(p,o.to,o.e,n);o.toca=o.e.ch>ch&&ch>=(o.ch||0)?1:0;o.ch=o.e.ch})}
 const orden=l=>l.slice().sort((a,b)=>{const A=de(a).e,B=de(b).e;return A.fin&&B.fin?A.fin-B.fin:A.fin?-1:B.fin?1:B.s-A.s});
 /* a quien se le haya apagado el móvil a medias le vale lo que llevaba tocado */
 function cierra(ids){
  mira();const d=G.d,p=pista(d),l=[...new Set([...ids,...Object.keys(vivo).filter(i=>G.j[i]&&vivo[i].to.length)])];
  d.res=Object.fromEntries(l.map(i=>[i,M3.acaba(p,G.resp[i]&&G.resp[i].to||de(i).to)]));l.forEach(i=>{const t=G.resp[i]&&G.resp[i].to;if(t)toma(de(i),t);else G.resp[i]={to:de(i).to}/* por si se recarga la tele en el resultado */});
  const x=Object.fromEntries(l.map(i=>{const r=d.res[i];return[i,r.fin?1000-r.fin:r.s/10]})),m=l.slice().sort((a,b)=>x[b]-x[a])[0];
  d.sol=!m?'Nadie ha bajado':d.res[m].fin?G.j[m].n+', en '+seg(d.res[m].fin):'Nadie llega a la meta';
  Fiesta.reparte(d,x,Object.fromEntries(l.filter(i=>d.res[i].fin&&!d.res[i].ch).map(i=>[i,[2,'Sin chocar ni una vez']])))}

 /* ---- la montaña ---- s: metros de bajada. El carril 0 queda a la izquierda, igual que en el móvil */
 const AN=2.7,cx=s=>Math.sin(s/47)*8+Math.sin(s/21)*1.6,cy=s=>-s*.17+Math.sin(s/17)*.55,LISTAS=['s','x'];
 function monta(d,l){
  const P=PIEL[te(d)],TE=te(d),A=Fiesta.escena({cielo:P.cielo[(d.r-1)%3],noche:d.r%3===0,suelo:P.suelo,cerca:42,lejos:92,luz:26,ang:46}),{e,T}=A,C=Cosas3D,p=pista(d),L=p.l,VE=new T.Vector3();
  /* el suelo: una cinta que sigue la bajada, con el carril de hielo, los bordes de nieve y las laderas */
  const cor=P.cor,PO=[],N=[],K=[],U=[],k=new T.Color(),F=Math.ceil((L+130)/3);
  for(let i=0;i<=F;i++){const s=-50+i*3;cor.forEach(([x,y,c],j)=>{const m=Math.abs(x)>20?Math.sin(s*.13+x)*1.3:0;PO.push(cx(s)+x,cy(s)+y+m,s);k.set(c);K.push(k.r,k.g,k.b);U.push(x*.22,s*.22);if(i&&j){const a=(i-1)*cor.length+j-1,b=a+cor.length;N.push(a,b,a+1,b,b+1,a+1)}})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(PO,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(N);g.computeVertexNormals();const su=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:C.tex(P.tx),side:T.DoubleSide}));su.receiveShadow=true;su.frustumCulled=false;e.add(su);
  const hueco=n=>Array.from({length:n}),pon=(o,s,x,y=0)=>{o.position.set(cx(s)+x,cy(s)+y,s);o.rotation.set(.16,-Math.cos(s/47)*.17,0)};
  /* se pinta solo el trozo que se ve: estas piezas van pasando de detrás a delante */
  const banco=(n,f)=>hueco(n).map((_,i)=>{const o=new T.Group(),h=f(i);o.add(h.isGroup&&!h.fijo?Escena3D.funde(h):h);o.visible=false;e.add(o);return o});
  const rayas=banco(16,()=>{const q=C.G3();[-1,1].forEach(x=>C.pz(q,C.caja(.12,.02,2.2),0x7fb8d2,x*AN/2,.02,0,0));return q}),postes=banco(18,i=>{const q=C.G3();[-1,1].forEach(x=>{const y0=TE==='agua'?1.2:0;C.pz(q,C.cil(.07,.07,1.3,8),P.pos[i%2],x*(TE==='agua'?5.5:4.9),1+y0,0,.02);C.pz(q,C.caja(.5,.32,.05),P.pos[(i+1)%2],x*(TE==='agua'?5.5:4.9)+x*.25,1.5+y0,0,.02)});return q});
  /* lo de los lados: siete modelos por sitio; el 6.º sale cada 13 y el 4.º cada 13 a partir del 9 */
  const LADO={nieve:[k=>C.abeto(1,0,k),k=>C.abeto(1,1,k),k=>C.abeto(1,0,k+1),k=>C.roca(k,1),k=>C.abeto(1,0,k),()=>C.muneco(),()=>C.cabana(1)],pueblo:[k=>C.casa(k),()=>C.farola(),k=>C.casa(k+2),k=>C.puesto(k),k=>C.casa(k+1),()=>C.banco(),k=>C.casa(k+3)],agua:[k=>C.palmera(k),k=>C.sombrilla(k),k=>C.palmera(k+1),k=>C.arbusto(k),k=>C.sombrilla(k+2),k=>C.flores(k),k=>C.palmera(k+2)]}[TE];
  const lado=banco(26,i=>{const q=C.G3(),j=i%13===6?6:i%13===9?5:[0,1,2,3,4][i%5],h=LADO[j](i),z=TE==='pueblo'?(j===1||j===5?1.5:1.75):j===6?1.2:i%5===3?1.4:1.7+(i%3)*.35;h.scale.setScalar(z);q.add(h);return q});
  /* lo que tapa un carril y lo que lo cruza entero, de cada sitio */
  const tapa=i=>{if(TE==='pueblo'){if(i%2)return C.cajon(i);const q=C.G3();C.pz(q,C.tx('tabla',C.cil(.42,.36,.95,14)),0x9a5a2a,0,.48,0,.04);[.18,.78].forEach(y=>C.pz(q,C.cil(.44,.44,.07,14),0x3a3440,0,y,0,.015));q.scale.setScalar(1.3);return q}
   if(TE==='agua'){if(i%2){const r=C.roca(i,0);r.scale.setScalar(1.5);return r}const q=C.G3();C.pz(q,C.cil(.38,.46,.9,14),0xc8281c,0,.45,0,.04);C.pz(q,C.cil(.47,.47,.2,14),0xfff6dc,0,.5,0,.015);C.pz(q,C.bola(.22,10),0xfff6dc,0,1,0,.03);q.scale.setScalar(1.3);return q}
   const h=i%2?C.roca(i,1):C.abeto(1,0,i);h.scale.setScalar(i%2?1.55:1.02);return h};
  const cruza=()=>{const q=C.G3();if(TE==='pueblo'){/* una bala de paja */const t=C.pz(q,C.tx('tela',C.cil(.4,.4,AN*.98,16)),0xe8c25a,0,.4,0,.045);C.deLado(t);[-.6,0,.6].forEach(x=>C.deLado(C.pz(q,C.cil(.41,.41,.05,16),0xb9852a,x*AN*.5,.4,0,.01)));return q}
   if(TE==='agua'){/* un churro de piscina */const t=C.pz(q,C.cil(.3,.3,AN*.98,14),0xff6fa8,0,.42,0,.045);C.deLado(t);[-1,1].forEach(x=>C.deLado(C.pz(q,C.cil(.31,.31,.04,14),0xffd1e3,x*AN*.48,.42,0,.01)));return q}
   const t=C.pz(q,C.tx('corteza',C.cil(.36,.36,AN*.98,14)),0x8a5a2b,0,.36,0,.045);C.deLado(t);[-1,1].forEach(x=>C.deLado(C.pz(q,C.cil(.27,.27,.03,14),0xe6c08a,x*AN*.495,.36,0,.01)));const n=C.pz(q,C.tx('nieve',C.bola(.3,12)),0xffffff,.2,.63,0,0);n.scale.set(2.6,.42,.9);return q};
  const ARB=banco(12,i=>{const q=C.G3();q.add(tapa(i));return q}),TRO=banco(18,cruza),
   TUR=banco(8,()=>{const q=C.G3();for(let i=0;i<3;i++)[-1,1].forEach(x=>{const b=C.pz(q,C.caja(1.2,.06,.42),i%2?0xffd94a:0xe0701a,x*.42,.05,i*.85-.8,.03);b.rotation.y=x*.62});return q});
  /* la salida y la meta */
  const puerta=(s,tx)=>{const q=C.G3();[-1,1].forEach(x=>C.caramelo(q,x*5.1,0,0,5.6,.24,...P.puerta));C.pz(q,C.caja(10.6,1.25,.3),0xfff6dc,0,5.7,0,.05);for(let i=0;i<20;i++)for(let j=0;j<2;j++)if((i+j)%2)C.pz(q,C.caja(.53,.6,.05),tx,-5.03+i*.53,5.4+j*.6,.16,0);const o=Escena3D.funde(q);pon(o,s,0);o.rotation.set(0,0,0);e.add(o)};puerta(1.5,0xc8281c);puerta(L,0x1b120c);
  /* el público de la meta */
  const pu=C.G3();for(let i=0;i<10;i++){const m=TE==='pueblo'?(i%3===0?C.farola():C.puesto(i)):TE==='agua'?(i%3===0?C.palmera(i):C.sombrilla(i)):i%3===0?C.muneco():C.abeto(1,1,i);m.position.set(cx(L+20)+(i-4.5)*3.4,cy(L+20)+.9+Math.abs(i-4.5)*.35,L-3.5-(i%2)*3);if(Math.abs(i-4.5)>1.7)pu.add(m)}e.add(Escena3D.funde(pu));
  const n=l.length,gen=l.map((id,j)=>{const q=Fiesta.gente(id,.92),c=Fiesta.color(G.j[id].c),t=C.G3(),o=new T.Group();
   if(TE==='pueblo'){/* la carretilla: el cajón, una rueda delante y los mangos detrás */C.pz(t,C.caja(1.1,.5,1.35),c,0,.55,-.05,.045);C.pz(t,C.caja(1.16,.09,1.42),0x3a3440,0,.82,-.05,.02);const r=C.pz(t,C.cil(.3,.3,.16,16),0x1b120c,0,.3,.85,.03);C.deLado(r);const b=C.pz(t,C.cil(.12,.12,.18,10),0xb9c2cc,0,.3,.85,.01);C.deLado(b);[-1,1].forEach(x=>{C.pz(t,C.caja(.08,.08,1.2),0x8a5a2b,x*.42,.62,-.95,.02);C.pz(t,C.caja(.07,.32,.07),0x3a3440,x*.38,.16,-.5,.01)});q.g.position.set(0,.5,-.15)}
   else if(TE==='agua'){/* el flotador */const a=C.pz(t,C.toro(.6,.27),c,0,.28,0,.04);a.rotation.x=Math.PI/2;for(let i=0;i<4;i++){const b=C.pz(t,C.toro(.6,.28,Math.PI/5),0xfff6dc,0,.28,0,0);b.rotation.set(Math.PI/2,0,i*Math.PI/2)}q.g.position.set(0,-.05,0)}
   else{
   C.pz(t,C.caja(1.05,.5,1.5),c,0,.42,-.05,.045);const nz=C.pz(t,C.bola(.525,16),c,0,.42,.7,.045);nz.scale.set(1,.48,1.05);C.pz(t,C.caja(1.09,.1,1.3),0xfff6dc,0,.6,-.1,.02);C.pz(t,C.caja(.9,.55,.12),c,0,.8,-.78,.035);[-1,1].forEach(x=>{C.pz(t,C.caja(.1,.09,2),0xf0b428,x*.46,.07,.05,.025);const r=C.pz(t,C.toro(.2,.045,Math.PI),0xf0b428,x*.46,.27,1.05,.018);r.rotation.set(0,Math.PI/2,-Math.PI/2);[-.4,.4].forEach(z=>C.pz(t,C.cil(.04,.04,.2,8),0x1b120c,x*.44,.16,z,0))});q.g.position.set(0,.2,-.2)}
   const cu=new T.Group();cu.add(Escena3D.funde(t));cu.add(q.g);o.add(cu);e.add(o);const of=n<2?0:((j%4)/(Math.min(4,n)-1)-.5)*1.75;o.scale.setScalar(.84);return{id,q:q.q,o,cu,of,s:0,x:1,gi:0,llega:-1,j}});
  /* nieve que levantan y copos que caen */
  /* lo que levantan (nieve, polvo o agua) y lo que cae (copos o confeti; en el agua, nada) */
  const pol=hueco(50).map((_,i)=>{const m=new T.Mesh(C.bola(.16,7),new T.MeshBasicMaterial({color:P.humo[i%P.humo.length],transparent:true,depthWrite:false}));m.visible=false;m.t=9;m.v=[0,0,0];e.add(m);return m}),co=hueco(P.cae.length?70:0).map((_,i)=>{const cf=TE==='pueblo',m=new T.Mesh(cf?C.caja(.16,.02,.1):C.bola(.05+(i%3)*.02,5),new T.MeshBasicMaterial({color:P.cae[i%P.cae.length],side:T.DoubleSide}));m.d=[Math.random()*34-17,Math.random()*15,Math.random()*46];m.cf=cf;e.add(m);return m});
  return{...A,p,L,rayas,postes,lado,ARB,TRO,TUR,gen,pol,co,np:0,cs:0,pon,VE,TE}}
 const humo=(m,x,y,z,f)=>{const q=m.pol[m.np++%m.pol.length];q.visible=true;q.t=0;q.position.set(x,y,z);q.v=[(Math.random()-.5)*4*f,1+Math.random()*3*f,-Math.random()*4]};
 function tres(d){
  const l=Fiesta.quienes(),m=Fiesta.levanta('trineo'+G.d.s+G.d.r+te(G.d)+Fiesta.firma(l),()=>monta(G.d,l)),R=azar1();
  Fiesta.pon(d,'trineo',m,(ahora,dt)=>{
   const jug=G.fase==='jugar',t=jug?Compas.tele():1e9;corre1(l);sonidos(t);marcador();const or=orden(l);
   m.gen.forEach(p=>{const o=de(p.id),e=o.e;let s=e.s,x=(e.x-1)*AN+p.of,y=e.z;
    if(e.fin){/* pasada la meta, frenan y se ponen en fila */const r=or.indexOf(p.id),f=Math.ceil(r/2)*(r%2?1:-1);s=m.L+13-Math.floor(r/7)*3.2-(r?1.2:0);x=(Math.abs(f)>3?(f%4)*2:f)*1.75;y=0;if(p.llega<0)p.llega=ahora}
    if(!jug&&!p.visto){p.s=s;p.x=x}p.visto=1;const v=s-p.s;if(Math.abs(v)>40&&!e.fin)p.s=s;p.s+=v*Math.min(1,dt*(e.fin?1.7:9));const dx=x-p.x;p.x+=dx*Math.min(1,dt*(e.fin?2.5:12));
    if(o.toca){p.gi=1;hit(0,.3,.08,420);for(let i=0;i<9;i++)humo(m,p.o.position.x,p.o.position.y+.5,p.o.position.z,1.4)}p.gi=Math.max(0,p.gi-dt*1.35);
    m.pon(p.o,p.s-(e.fin?0:(p.j%4%2)*1.1+(p.j>3?2.1:0)),p.x,y*1.15);p.cu.rotation.set(-y*.12,p.gi*Math.PI*2+dx*.22,-dx*.16);p.cu.position.y=Math.sin(p.gi*Math.PI)*.7;if(jug&&!e.fin&&e.v>5&&y<.1&&R()<dt*(e.tu?40:11))humo(m,p.o.position.x+(R()-.5),p.o.position.y+.15,p.o.position.z-.8,e.tu?.9:.4);
    const gana=or[0]===p.id&&e.fin;p.q.vive(ahora+p.j,gana||y>.2||e.tu?'salta':p.gi>.1?'triste':!jug&&!e.fin?'triste':'quieto')});
   /* la cámara baja delante, mirando hacia atrás para ver las caras; con todos en marcha se queda entre la cabeza y el grueso */
   const vivas=m.gen.filter(p=>!de(p.id).e.fin),cab=Math.max(0,...m.gen.map(p=>Math.min(p.s,m.L+2))),med=vivas.length?vivas.map(p=>p.s).sort((a,b)=>b-a)[Math.floor(vivas.length/3)]:m.L,meta=cab>m.L-14||!jug,q=meta?m.L+4:Math.max(med+3,cab-3.5);
   m.cs=m.cs&&Math.abs(q-m.cs)<60?m.cs+(q-m.cs)*Math.min(1,dt*3):q;
   {const vv=vivas.length&&jug?vivas.map(p=>de(p.id).e.v).sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0)/Math.min(3,vivas.length):0,fo=46+(quieto()?0:Math.max(0,Math.min(12,(vv/M3.V-.85)*22)));m.fo=(m.fo||46)+(fo-(m.fo||46))*Math.min(1,dt*2.5);if(Math.abs(m.cam.fov-m.fo)>.05){m.cam.fov=m.fo;m.cam.updateProjectionMatrix()}}const c=m.cs,ap=Math.max(0,1.55-m.cam.aspect)*7,w=quieto()?0:Math.sin(ahora*.25);
   m.cam.position.set(cx(c+13)+w*2.4,cy(c+13)+(meta?5.4:5.9)+ap*.5,c+(meta?(jug?21:19):13.5)+ap);m.cam.lookAt(cx(c-3)*.8+cx(c+13)*.2,cy(c-3)+(meta?1.6:1.1),c-(meta?-7:4));m.sol.position.set(cx(c)-14,cy(c)+24,c+12);m.sol.target.position.set(cx(c),cy(c),c-6);
   /* lo que hay a la vista */
   const s0=c-84,s1=c+(meta?24:15),fila1=(b,k,f)=>{const a=Math.ceil(s0/k);b.forEach((o,i)=>{const j=a+((i-a)%b.length+b.length)%b.length,s=j*k;o.visible=s<s1&&s>-46;if(o.visible)f(o,s,j)})};
   fila1(m.rayas,6,(o,s)=>{o.visible=s>0&&s<m.L;m.pon(o,s,0)});fila1(m.postes,5.6,(o,s)=>{o.visible=s>0&&s<m.L;m.pon(o,s,0)});fila1(m.lado,4,(o,s,j)=>{const z=j%2?1:-1;if(s>m.L-9&&s<m.L+8){o.visible=false;return}{const w=9.6+(j*7%5)*(m.TE==='pueblo'?.5:1.6);m.pon(o,s,z*w,m.TE==='pueblo'?.55+(w-9)*.27:1+(j*7%5)*.35)}o.rotation.set(0,m.TE==='pueblo'?-z*Math.PI/2:j,0)/* en el pueblo, las casas miran a la calle */});
   const us={r:0,v:0,t:0},bk={r:m.ARB,v:m.TRO,t:m.TUR};[m.ARB,m.TRO,m.TUR].forEach(b=>b.forEach(o=>o.visible=false));for(const[y,k,z]of m.p.o){if(y<c-78||y>c+12)continue;const o=bk[z][us[z]++];if(!o)continue;o.visible=true;m.pon(o,y,(k-1)*AN);if(z==='t')o.position.y+=.03+Math.sin(ahora*6)*.02;else if(z==='r')o.rotation.y=y}
   m.pol.forEach(o=>{if(!o.visible)return;o.t+=dt*1.7;o.v[1]-=dt*7;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;o.material.opacity=Math.max(0,1-o.t);o.scale.setScalar(1+o.t*1.6);if(o.t>=1)o.visible=false});
   m.co.forEach((o,i)=>{o.d[1]-=dt*(1.6+(i%4)*.4);if(o.d[1]<0)o.d[1]+=15;o.position.set(cx(c)+o.d[0]+Math.sin(ahora+i)*.5,cy(c+13)+o.d[1]-3,c+12-o.d[2]);if(o.cf)o.rotation.set(ahora*3+i,ahora*2+i*.7,0)})})}
 const azar1=()=>Math.random;
 /* sin 3D: la pista de lado a lado, con un trineo por calle */
 function plano(g,w,a){
  const l=Fiesta.quienes(),t=G.fase==='jugar'?Compas.tele():1e9;corre1(l);sonidos(t);marcador();const p=pista(G.d),n=l.length,h=(a-70)/n,c=Math.max(0,...l.map(i=>de(i).e.s)),k=w/62,X=s=>w*.72+(s-Math.min(c,p.l-6))*k,PM=PIEL[te(G.d)].m;g.fillStyle=PM.cielo;g.fillRect(0,0,w,a);
  l.forEach((i,j)=>{const y0=62+j*h,ca=h*.86/3,e=de(i).e,Y=q=>y0+ca*(q+.5);g.fillStyle=PM.pista[j%2];g.fillRect(0,y0,w,h*.86);p.o.forEach(([s,q,z])=>{const x=X(s);if(x<-20||x>w+20)return;g.fillStyle=z==='t'?'#f0b428':z==='v'?PM.v:PM.r;g.strokeStyle='#1b120c';g.lineWidth=2;g.beginPath();if(z==='v')g.rect(x-4,Y(q)-ca*.45,8,ca*.9);else if(z==='t'){g.moveTo(x-8,Y(q)-ca*.35);g.lineTo(x+8,Y(q));g.lineTo(x-8,Y(q)+ca*.35)}else g.arc(x,Y(q),ca*.4,0,7);g.fill();g.stroke()});
   const m=X(p.l);g.fillStyle='#c8281c';g.fillRect(m,y0,6,h*.86);const r=Math.max(9,ca*.55),x=Math.min(w-r,X(e.s)),y=Y(e.x)-e.z*8;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=G.j[i].c;g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke();g.fillStyle='#fff6dc';g.font=`800 ${r*1.1}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText([...G.j[i].n][0]||'',x,y)})}
 /* quién va delante: la tira de arriba y la lista de al lado, que se reordena sola */
 let tM=0,cabeza='',tCab=0;function marcador(){const t=performance.now();if(t-tM<160)return;tM=t;const l=Fiesta.quienes(),o=orden(l),L=pista(G.d).l;
  /* cambia quien va primero: se oye y se lee. Al principio no, que van todos juntos */
  if(G.fase==='jugar'&&o[0]&&l.length>1){const k=G.k+o[0];if(cabeza&&cabeza!==k&&cabeza.startsWith(G.k)&&de(o[0]).e.s>40&&!de(o[0]).e.fin&&t-tCab>1500){tCab=t;tone(523,.08,'triangle',.14);tone(784,.16,'triangle',.14,.08);const b=$('tra');if(b){b.textContent='¡'+G.j[o[0]].n+' va en cabeza!';b.classList.remove('va');void b.offsetWidth;b.classList.add('va')}}cabeza=k}
  if(G.d.pu===undefined||t-(marcador.u||0)>900){marcador.u=t;G.d.pu=Object.fromEntries(o.map((i,n)=>[i,n+1]))}/* el puesto viaja con el estado de siempre: el móvil lo enseña */document.querySelectorAll('[data-tr]').forEach(e=>{const i=e.dataset.tr;if(!l.includes(i))return;const q=de(i).e;if(e.dataset.tira){e.style.left=Math.min(100,q.s/L*100)+'%';e.style.zIndex=20-o.indexOf(i);return}const n=o.indexOf(i);e.style.order=n;const x=q.fin?seg(q.fin):n+1+'.º';if(e.lastElementChild.textContent!==x)e.lastElementChild.textContent=x;e.classList.toggle('dentro',!!q.fin)})}
 let son='';/* la cuenta atrás y cada llegada */
 function sonidos(t){if(!va()||G.pausa)return;const u=t<CUENTA?'c'+Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/930))):'f'+Object.values(vivo).filter(o=>o.e.fin).length,k=G.k+u;if(k===son)return;const antes=son;son=k;const e=$('trn');if(e){e.textContent=u[0]==='c'?u.slice(1):'';e.hidden=u[0]!=='c'}if(!antes.startsWith(G.k))return;if(u[0]==='c')tone(392,.12,'triangle',.18);else if(u==='f0')tone(784,.35,'triangle',.22);else if(!u.endsWith('0')){tone(660,.1,'triangle',.16);tone(990,.22,'triangle',.16,.1)}}
 const tira=()=>`<b class="pdn" id="trn" hidden></b><b class="tra" id="tra" aria-live="polite"></b><div class="trt" aria-hidden="true"><i></i>${Fiesta.quienes().map(i=>`<span data-tr="${esc(i)}" data-tira="1" style="--c:${G.j[i].c}">${caraSVG(G.j[i].f,G.j[i].c)}</span>`).join('')}</div>`;
 function tele(){mira();const l=Fiesta.quienes();return Fiesta.pantalla('trineo',`<h2>${esc(QUE[te(G.d)])}</h2>${rondas()>1?`<p class="gfg trr">Bajada ${G.ronda} de ${rondas()}</p>`:''}${Fiesta.lista1(l,i=>`<div data-tr="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><span></span></div>`)}${l.length>6?'':`<p class="gfg">${CONSEJO[te(G.d)]}</p>`}`,tira())}
 /* la foto de la meta: dónde iba cada uno en el paso en que cruzó el primero. Sale de volver a correr sus toques, así que aguanta una recarga */
 function foto(){
  const d=G.d,res=d.res||{},l=Object.keys(res).filter(i=>G.j[i]&&res[i].fin).sort((a,b)=>res[a].fin-res[b].fin).slice(0,4);if(l.length<2)return'';
  const p=pista(d),n=Math.ceil(res[l[0]].fin*60-1e-6),s=l.map(i=>M3.en(p,(G.resp[i]||{}).to||de(i).to,n)),g=s.map(x=>Math.max(0,s[0]-x)),K=Math.min(26,62/Math.max(.5,...g)),pelo=res[l[1]].fin-res[l[0]].fin<.25;
  return `<div class="trf ${pelo?'pelo':''}" aria-label="La foto de la meta"><b>${pelo?'¡Por un pelo!':'La foto de la meta'}</b><div class="trfl">${l.map((i,k)=>`<p><span style="left:${(72-g[k]*K).toFixed(1)}%;--c:${G.j[i].c}">${caraSVG(G.j[i].f,G.j[i].c)}</span><em>${!k?esc(G.j[i].n):res[i].fin===res[l[0]].fin?'Empate':'+'+(res[i].fin-res[l[0]].fin).toFixed(2).replace('.',',')+' s'}</em></p>`).join('')}<i></i></div></div>`}
 const fin=()=>Fiesta.pantalla('trineo',Fiesta.final(G.d,i=>{const r=(G.d.res||{})[i]||{};return r.fin?seg(r.fin):Math.round(r.s||0)+' m'}),foto());

 /* ================= MÓVIL ================= */
 const yoT={k:'',to:[],e:null,tu:0,go:0};let cuM=0,de0=null;
 const memoria=()=>{if(yoT.k===E.k)return;yoT.k=E.k;yoT.to=[];yoT.e=M3.sale();yoT.go=0;try{const o=JSON.parse(memo('trineo'));const l=o&&o.k===E.k&&M3.limpia(o.to);if(l)yoT.to=l}catch(e){}};
 const pasoM=()=>Math.max(0,Math.floor((Compas.movil()-CUENTA)*.06));
 function toca(q){
  if(!Compas.mio('trineo')||env||yo().ok||E.pau)return;memoria();const n=pasoM();if(n<1||yoT.e.fin)return;M3.hasta(pista(E.d),yoT.to,yoT.e,n);if(q<2&&(q?yoT.e.c>1:yoT.e.c<1)||q===2&&(yoT.e.sa||yoT.e.no))return;/* lo que no hace nada no se apunta */
  yoT.to.push([yoT.e.n,q]);memo('trineo',JSON.stringify({k:E.k,to:yoT.to}));{const m={t:'fie',id:M.id,k:E.k,to:yoT.to};Directo.alTele(m);if(redM&&redM.vivo())redM.decir(m)}vibra(q===2?18:9);if(q===2)tone(330,.14,'triangle',.12);else hit(0,.12,.05,q?1600:1300)}
 function corre(){
  cancelAnimationFrame(cuM);const f=()=>{
   if(!Compas.mio('trineo')||env)return;const c=$('trc');if(!c)return;memoria();const p=pista(E.d),t=Compas.movil(),e=yoT.e,ch=e.ch,tu=e.tu;
   if(!E.pau){M3.hasta(p,yoT.to,e,Math.min(Math.round(M3.TOPE*60),pasoM()));if(e.ch>ch){vibra([90,40,90]);yoT.go=performance.now();hit(0,.5,.22,320);tone(140,.25,'sawtooth',.08)}if(e.tu>tu){vibra(25);tone(660,.08,'triangle',.12);tone(990,.14,'triangle',.12,.06)}
    if(e.fin||e.n>=M3.TOPE*60){manda({to:yoT.to});return}}
   const n=$('trk'),s=t<CUENTA?String(Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/930)))):t<CUENTA+600?'¡Ya!':'';if(n&&n.textContent!==s)n.textContent=s;
   pintaM(c,p,e);cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 /* la pista vista desde detrás del trineo */
 function pintaM(c,p,e){
  const x=Math.min(2,devicePixelRatio||1),W=c.clientWidth,A=c.clientHeight;if(!W)return;if(c.width!==Math.round(W*x)||c.height!==Math.round(A*x)){c.width=Math.round(W*x);c.height=Math.round(A*x)}const g=c.getContext('2d'),tb=performance.now()-yoT.go<260?Math.sin(performance.now()/18)*5:0;g.setTransform(x,0,0,x,tb*x,0);g.lineJoin=g.lineCap='round';
  const PM=PIEL[te(E.d)].m,TE=te(E.d),DE=5.6,AL=3.5,ve=Math.max(0,Math.min(1,(e.v/M3.V-.9)*2.5)),f=Math.min(W*.8,A*.95)*(1-ve*.06),ho=Math.max(A*.24,A*.9-AL*f/DE),mx=(e.x-1)*2*.5,P=(X,Y,z)=>[W/2+(X-mx)*f/z+Math.sin((e.s+z)/47)*z*z*.012*f/60,ho+(AL-Y)*f/z],T='#1b120c',poli=(l,co,b)=>{g.beginPath();l.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle=co;g.fill();if(b){g.strokeStyle=T;g.lineWidth=b;g.stroke()}};
  g.fillStyle=PM.cielo;g.fillRect(-9,0,W+18,ho+2);if(TE==='pueblo')[[.02,.16,.13],[.2,.2,.18],[.43,.14,.11],[.6,.22,.16],[.85,.18,.14]].forEach(([a,b,h])=>{g.fillStyle='#e9dcc4';g.fillRect(W*a,ho-A*h*.6,W*b,A*h*.6+2);poli([[W*a-4,ho-A*h*.6],[W*(a+b/2),ho-A*h],[W*(a+b)+4,ho-A*h*.6]],PM.monte)});else[[.1,.5,.17],[.42,.75,.22],[.8,.6,.19]].forEach(([a,b,h])=>poli([[W*(a-b*.5),ho+1],[W*a,ho-A*h],[W*(a+b*.5),ho+1]],PM.monte));g.fillStyle=PM.suelo;g.fillRect(-9,ho,W+18,A-ho);
  const FA=70;for(let z=FA;z>2.6;z-=2){const a=Math.max(2.4,z-2),q=P(-3.2,0,z),r=P(3.2,0,z),s=P(3.2,0,a),u=P(-3.2,0,a),k=Math.floor((e.s-DE+z)/4)%2;poli([q,r,[s[0],s[1]+1],[u[0],u[1]+1]],PM.pista[k]);[-1,1].forEach(l=>poli([P(l*3.2,0,z),P(l*3.55,0,z),P(l*3.55,0,a),P(l*3.2,0,a)],PM.borde[k]))}
  [-1,1].forEach(l=>{g.beginPath();for(let z=3;z<FA;z+=5)g[z===3?'moveTo':'lineTo'](...P(l,0,z));g.strokeStyle='#ffffffcc';g.lineWidth=2.5;g.stroke()});
  /* árboles de los lados y lo que hay en la pista, de lejos a cerca */
  const co=[];for(let i=Math.floor((e.s-DE)/7);i*7<e.s+FA;i++){const z=i*7-e.s+DE;if(z>2)co.push([z,(i%2?1:-1)*(5+i*5%4),'a'])}p.o.forEach(([s,k,q])=>{const z=s-e.s+DE;if(z>1.7&&z<FA)co.push([z,(k-1)*2,q])});if(p.l-e.s+DE<FA&&p.l-e.s+DE>1.5)co.push([p.l-e.s+DE,0,'m']);co.push([DE,0,'yo']);co.sort((a,b)=>b[0]-a[0]);
  const abeto=(X,z,h)=>{const b=Math.max(1,f/z*.05);poli([P(X-.14,0,z),P(X+.14,0,z),P(X+.14,.5,z),P(X-.14,.5,z)],'#7a4d2a',b);[[.35,.9,1.5],[1,.72,2.2],[1.65,.5,3]].forEach(([y,w,t],i)=>poli([P(X-w*h,y*h,z),P(X+w*h,y*h,z),P(X,t*h,z)],['#24633b','#2b7044','#34804e'][i],b));poli([P(X-.25*h,2.3*h,z),P(X+.25*h,2.3*h,z),P(X,3*h,z)],'#fff')};
  const casa=(X,z,i)=>{const b=Math.max(1,f/z*.05),w=1.3,h=1.6;poli([P(X-w,0,z),P(X+w,0,z),P(X+w,h,z),P(X-w,h,z)],['#f6e3bd','#eeb48c','#c3dcc8','#f2d2c4'][i&3],b);poli([P(X-w-.2,h,z),P(X+w+.2,h,z),P(X,h+1.1,z)],['#c0523a','#3f7f8c','#a8452f'][i%3],b);poli([P(X-.3,0,z),P(X+.3,0,z),P(X+.3,.9,z),P(X-.3,.9,z)],'#7a4d2a',b)},
   palma=(X,z)=>{const b=Math.max(1,f/z*.05);poli([P(X-.12,0,z),P(X+.12,0,z),P(X+.05,2.6,z),P(X-.05,2.6,z)],'#9c6a3a',b);[-1.3,-.6,.6,1.3].forEach(a=>poli([P(X,2.6,z),P(X+a,2.2+Math.abs(a)*.1,z),P(X+a*.5,2.85,z)],'#3f8f3a',b))},
   caja=(X,z)=>{const b=Math.max(1,f/z*.05);poli([P(X-.6,0,z),P(X+.6,0,z),P(X+.6,1.1,z),P(X-.6,1.1,z)],PM.r,b);poli([P(X-.6,.08,z),P(X+.6,1.02,z),P(X+.6,.9,z),P(X-.6,-.04,z)],'#8f5b2e')},
   boya=(X,z)=>{const b=Math.max(1,f/z*.05);poli([P(X-.45,0,z),P(X+.45,0,z),P(X+.35,1.1,z),P(X-.35,1.1,z)],PM.r,b);poli([P(X-.42,.45,z),P(X+.42,.45,z),P(X+.4,.7,z),P(X-.4,.7,z)],'#fff6dc')};
  co.forEach(([z,X,q],n)=>{const b=Math.max(1,f/z*.05);g.globalAlpha=Math.min(1,(FA-z)/12);if(q==='a')TE==='pueblo'?casa(X*1.15,z,Math.round(z+X)):TE==='agua'?palma(X,z):abeto(X,z,1.5);else if(q==='r')TE==='pueblo'?caja(X,z):TE==='agua'?boya(X,z):abeto(X,z,.95);
   else if(q==='v'){poli([P(X-.98,0,z),P(X+.98,0,z),P(X+.98,.72,z),P(X-.98,.72,z)],PM.v,b);poli([P(X-.98,.55,z),P(X+.98,.55,z),P(X+.98,.78,z),P(X-.98,.78,z)],PM.vt)}
   else if(q==='t'){for(let i=0;i<3;i++){const y=z+i*.8;poli([P(X-.8,.02,y),P(X,.02,y+.7),P(X+.8,.02,y),P(X+.8,.02,y+.4),P(X,.02,y+1.1),P(X-.8,.02,y+.4)],i%2?'#ffd94a':'#e0701a',Math.max(1,b*.6))}}
   else if(q==='m'){[-1,1].forEach(l=>poli([P(l*3.3-.15,0,z),P(l*3.3+.15,0,z),P(l*3.3+.15,4,z),P(l*3.3-.15,4,z)],'#c8281c',b));for(let i=0;i<12;i++)poli([P(-3.3+i*.55,3.2,z),P(-3.3+(i+1)*.55,3.2,z),P(-3.3+(i+1)*.55,4,z),P(-3.3+i*.55,4,z)],i%2?'#1b120c':'#fff')}
   else{g.globalAlpha=1;const Y=e.z*1.05,xs=(e.x-1)*2,j=yo(),in1=(e.c-e.x)*.35;const so=P(xs,0,z);g.beginPath();g.ellipse(so[0],so[1],f/z*.75,f/z*.16,0,0,7);g.fillStyle='#1b120c44';g.fill();const[ox,oy]=P(xs,Y,z),k=f/z;g.save();g.translate(ox,oy);g.rotate(in1+(e.no?Math.sin(e.no*Math.PI*2)*.5:0));
    g.lineWidth=Math.max(2,k*.05);g.strokeStyle=T;
    if(TE==='agua'){g.beginPath();g.ellipse(0,-k*.3,k*.82,k*.34,0,0,7);g.fillStyle=j.c;g.fill();g.stroke();[[-.6,.12],[.6,.12]].forEach(([a])=>{g.beginPath();g.ellipse(k*a,-k*.3,k*.12,k*.3,0,0,7);g.fillStyle='#fff6dc';g.fill()})}
    else if(TE==='pueblo'){[-1,1].forEach(l=>{g.beginPath();g.moveTo(l*k*.42,-k*.4);g.lineTo(l*k*.55,k*.05);g.lineWidth=Math.max(3,k*.1);g.strokeStyle='#8a5a2b';g.stroke()});g.lineWidth=Math.max(2,k*.05);g.strokeStyle=T;g.beginPath();g.moveTo(-k*.7,-k*.75);g.lineTo(k*.7,-k*.75);g.lineTo(k*.52,-k*.25);g.lineTo(-k*.52,-k*.25);g.closePath();g.fillStyle=j.c;g.fill();g.stroke()}
    else{[-1,1].forEach(l=>{g.beginPath();g.rect(l*k*.5-k*.06,-k*.14,k*.12,k*.14);g.fillStyle='#f0b428';g.fill();g.stroke()});g.beginPath();g.roundRect(-k*.66,-k*.62,k*1.32,k*.5,k*.12);g.fillStyle=j.c;g.fill();g.stroke()}
    g.beginPath();g.roundRect(-k*.4,-k*1.12,k*.8,k*.6,k*.16);g.fillStyle='#fff6dc';g.fill();g.stroke();g.beginPath();g.arc(0,-k*1.34,k*.34,0,7);g.fillStyle='#6b4a2e';g.fill();g.stroke();g.beginPath();g.ellipse(0,-k*1.5,k*.36,k*.14,0,0,7);g.fillStyle=j.c;g.fill();g.stroke();g.restore();
    if(e.tu){g.strokeStyle='#ffd94a';g.lineWidth=4;for(let i=0;i<6;i++){const a=i*1.05+e.n*.1,r=W*.32;g.beginPath();g.moveTo(W/2+Math.cos(a)*r,A*.55+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*r*1.35,A*.55+Math.sin(a)*r*1.35);g.stroke()}}}g.globalAlpha=1});
  /* con velocidad, rayas que pasan por los lados; con viento a favor, se dice */
  g.setTransform(x,0,0,x,0,0);if(ve>0&&!quieto()){g.strokeStyle='#ffffff';g.lineCap='round';const t=performance.now()/1000;for(let i=0;i<14;i++){const a=i*2.39+Math.floor(t*9+i)*.7,r0=(.55+((t*3+i*.37)%1)*.6)*W*.6,cxp=W/2,cyp=ho;const dx=Math.cos(a),dy=Math.abs(Math.sin(a))*.8+.2;g.globalAlpha=ve*.55;g.lineWidth=2+ve*2;g.beginPath();g.moveTo(cxp+dx*r0,cyp+dy*r0);g.lineTo(cxp+dx*r0*1.35,cyp+dy*r0*1.35);g.stroke()}g.globalAlpha=1}
  if(e.ay>.03&&!e.fin){g.font=`800 ${Math.round(W*.05)}px sans-serif`;g.textAlign='center';g.fillStyle='#1b120c';g.fillText('Viento a favor',W/2,44);g.fillStyle='#fff6dc';g.fillText('Viento a favor',W/2-1.5,42.5)}
  {const pu=(E.d.pu||{})[(yo()||{}).id];if(pu&&Object.keys(E.d.pu).length>1){const r=Math.max(20,W*.07);g.beginPath();g.arc(W-r-10,A-r-10,r,0,7);g.fillStyle=pu===1?'#f0b428':'#fff6dc';g.fill();g.lineWidth=4;g.strokeStyle='#1b120c';g.stroke();g.fillStyle='#1b120c';g.font=`800 ${Math.round(r*.9)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(pu+'.º',W-r-10,A-r-9);g.textBaseline='alphabetic'}}
  /* cuánto queda */g.fillStyle=T;g.beginPath();g.roundRect(12,10,W-24,14,7);g.fill();g.fillStyle='#ffd94a';g.beginPath();g.roundRect(15,13,Math.max(8,(W-30)*Math.min(1,e.s/p.l)),8,4);g.fill()}
 function movil(p){
  if(env||p.ok){const to=env&&env.v&&env.v.to,r=to?M3.acaba(pista(E.d),to):null;return[espera(r&&r.fin?'¡Meta! '+seg(r.fin):'¡Hecho!',(r&&r.fin&&!r.ch?'Sin chocar ni una vez. ':'')+'A ver los demás.'+(pend?'</p><p class="yendo">Enviando…':''),7),'trZ'+!!pend+E.k]}
  Meneo.empieza();setTimeout(corre,0);const b=(q,t,x,c='')=>`<button type="button" class="trb ${c}" data-trb="${q}" aria-label="${t}">${x}</button>`;
  return[`<div class="trw"><canvas id="trc" role="img" aria-label="Tu trineo, bajando. Desliza a los lados para cambiar de carril y hacia arriba para saltar"></canvas><b class="pdc" id="trk"></b></div>${Meneo.va()?'<p class="note">'+esc(CONSEJO[te(E.d)])+' Inclina el móvil para cambiar de carril; tirón hacia arriba, salto.</p><button class="btn ghost" data-m="meneoc">Así es recto</button>':`<div class="trm">${b(0,'A la izquierda','◀')}${b(2,'Saltar','Saltar','sal')}${b(1,'A la derecha','▶')}</div>`}`,'trJ'+E.k+Meneo.n()]}
 /* los botones, o deslizar el dedo por la pista: cuenta en cuanto se nota hacia dónde va, sin esperar a levantarlo */
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-trb]');if(b){if(e.button>0)return;e.preventDefault();toca(+b.dataset.trb);b.classList.add('da');setTimeout(()=>b.classList.remove('da'),110);return}if(e.target.id==='trc'){e.preventDefault();de0=[e.clientX,e.clientY];try{e.target.setPointerCapture(e.pointerId)}catch(x){}}});
 document.addEventListener('pointermove',e=>{if(!de0||e.target.id!=='trc')return;const x=e.clientX-de0[0],y=e.clientY-de0[1];if(Math.max(Math.abs(x),-y)<26)return;toca(-y>Math.abs(x)?2:x>0?1:0);de0=null});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{de0=null}));
 document.addEventListener('keydown',e=>{if(e.repeat||!$('trc'))return;const q={ArrowLeft:0,ArrowRight:1,ArrowUp:2,' ':2}[e.key];if(q===undefined)return;if(e.key===' '&&e.target.dataset&&e.target.dataset.trb){e.preventDefault();toca(+e.target.dataset.trb);return}e.preventDefault();toca(q)});
 document.addEventListener('contextmenu',e=>{if(e.target.id==='trc'||e.target.closest&&e.target.closest('[data-trb]'))e.preventDefault()});
 const pie=()=>{const r=(E.d.res||{})[(yo()||{}).id];return!r?'':`<p>${r.fin?(E.uno?'Bajasteis':'Bajaste')+' en '+seg(r.fin):(E.uno?'Os quedasteis':'Te quedaste')+' en '+Math.round(r.s)+' metros'}, ${r.ch?r.ch===1?'con un choque':'con '+r.ch+' choques':'sin chocar'}.</p>`};

 const PASOS=['Bajáis todos a la vez por la misma pista, cada uno en su móvil: en trineo por la nieve, en carretilla por el pueblo o en flotador por un tobogán de agua.','Deslizad el dedo a los lados para cambiar de carril y hacia arriba para saltar. También hay botones, o inclinad el móvil y dad un tirón para saltar.','Lo que tapa un carril se esquiva; lo que cruza de lado a lado se salta. Las flechas dan un acelerón, y quien se queda atrás baja con viento a favor.'];
 JUEGOS.push({id:'trineo',min:2,seg:45,mas:4,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'rapido',que:'Una carrera cuesta abajo esquivando árboles',tono:['rapido','mueve'],name:'Los trineos',wl:['Los','trineos'],color:'#2f6f9a',
  pasos:[...PASOS,'Más turrones cuanto antes lleguéis. Sin chocar ni una vez, 2 más.'],eqp:[...PASOS,'Cobra el equipo que llegue primero: 5 turrones. Sin chocar ni una vez, 2 más.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.trineo=()=>dibu('<path d="M10 168 190 128v52H10Z" fill="#eaf3f6" stroke-width="6"/><path d="M40 92h96l26 34-118 26Z" fill="#c8281c" stroke-width="6"/><path d="M34 160 156 132q26-8 18-30" stroke="#f0b428" stroke-width="10"/><circle cx="84" cy="60" r="28" fill="#f2c9a0" stroke-width="6"/><path d="M56 52q8-40 52-30l12 28Z" fill="#1f6f78" stroke-width="6"/><circle cx="122" cy="26" r="10" fill="#fff" stroke-width="5"/>');
 const J={va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,toca,corre1,de:i=>(mira(),de(i)),yoT,CUENTA};Fiesta.reg('trineo',J);return J
})();
