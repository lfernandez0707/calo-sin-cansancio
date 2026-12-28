/* ================= EL PLATÓ: los concursantes en 3D, cada uno tras su atril =================
   Una franja común a los juegos de saber y calcular (JUEGOS), debajo de la pregunta: la pregunta, las cifras y las filas siguen en HTML y no pierden sitio de más.
   Cada uno está encima de su ficha. Mientras se juega, al contestar se enciende su luz y da un saltito (nada dice si acierta); en el destape se ponen nerviosos y,
   al revelar, quien más cobra salta, quien cobra algo aplaude y quien no cobra se viene abajo. Solo pinta: lee G cada cuadro y no manda nada.
   El mundo es el mismo para todos estos juegos (clave: quién juega); cada juego solo cambia los colores del decorado.
   En los de cifras (CARTEL), al destapar las filas de cada uno pasan a ser el cartel de su atril: la tarjeta se queda con la pregunta y la respuesta, a lo grande.
   Hasta 8 jugadores; con más, o sin 3D, no se pone la franja y todo queda como antes. tele.js llama a Plato.pon() al final de pintar().
   Otro juego se apunta desde su archivo, cargue antes o después que este:  (self.PlatoAlta=self.PlatoAlta||{}).mio={tema:[pared,franjas,atril,bombillas],cartel:true,ges:id=>…}
   Pide una hoja «.hoja.juego>.centro» y fases jugar, votar, suspense, reveal o juicio; enciende la luz de quien está en G.resp, y al revelar mira G.d.pts. Con cartel,
   las filas «.filas>.fl[data-id]» (las de fila()) suben a los atriles en el destape. ges(id), si la pone, devuelve 'salta' o 'triste' mientras se juega. */
const Plato=(()=>{
 const JUEGOS=['time','cerca','reto','precio','porc','pesa','linea','todo'],FASES=['jugar','votar','suspense','reveal','juicio'];
 /* los que se apuntan de fuera (ver arriba) */
 const alta=()=>(typeof self!=='undefined'&&self.PlatoAlta)||{},de=j=>JUEGOS.includes(j)||!!alta()[j];
 /* pared, franjas, atril y bombillas de cada juego */
 const TEMA={time:[0x3b2a1e,0x5a4130,0xe8c98a,0xffd27a],cerca:[0x123c44,0x1b5560,0x9fd8d2,0x7ff0e0],reto:[0x2a1d55,0x3b2a78,0xc9b8ff,0xff7ad9],precio:[0x173d24,0x225733,0xf2d36b,0xffe066],
  porc:[0x4a2412,0x6a3519,0xffc48a,0xffa43a],pesa:[0x2e3540,0x434c5b,0xd9dee6,0xfff1b0],linea:[0x4a1622,0x66202f,0xf0c9a0,0xff9c6a],todo:[0x30240a,0x4a3810,0xf6d36a,0xffd23a]};
 const CARTEL=['cerca','time','porc','precio','reto','linea','todo','pesa'],TOPE=8;
 const es=()=>typeof G!=='undefined'&&!!G&&de(G.juego)&&FASES.includes(G.fase)&&!(G.d&&G.d.man)&&!G.desem&&lista().length<=TOPE;
 const cartel=()=>(CARTEL.includes(G.juego)||!!(alta()[G.juego]||{}).cartel)&&['suspense','reveal'].includes(G.fase)&&!(G.juego==='precio'&&G.d.m==='duelo');
 /* el orden de las fichas de abajo, para ponerse cada uno encima de la suya */
 const orden=()=>{const l=lista();if(porEquipos())l.sort((a,b)=>a.e-b.e);return l.map(p=>p.id)};
 let mundo=null;
 function pon(){
  const s=document.querySelector('#app>.hoja.juego');if(!s||!es()||!Escena3D.puede()||s.querySelector('.plato'))return;
  const c=s.querySelector(':scope>.centro');if(!c)return;const d=document.createElement('div');d.className='plato d-'+G.juego+' f-'+G.fase;d.id='plato';c.after(d);
  /* en pantalla estrecha el CSS esconde la franja: entonces nada se mueve y las filas siguen donde estaban */
  if(getComputedStyle(d).display==='none'){d.remove();return}
  /* las filas, al atril de cada uno */
  const fl=cartel()?[...c.querySelectorAll('.filas>.fl[data-id]')]:[];if(fl.length){const k=document.createElement('div');k.className='carteles';fl.forEach(x=>{const t=(x.querySelector(':scope>span')||{}).textContent||'';if(t.length>9)x.classList.add(t.length>16?'lg2':'lg');k.append(x)});d.append(k);d.classList.add('con');c.querySelectorAll('.filas').forEach(x=>{if(!x.children.length)x.remove()})}
  const otra=()=>{mundo=null;if(es())pintar()};Escena3D.siFalla(otra);
  Escena3D.carga().then(()=>{if(d.isConnected&&es())monta(d)}).catch(otra)}
 function monta(d){
  const l=orden().filter(i=>G.j[i]).slice(0,16),m=Fiesta.levanta('plato'+Fiesta.firma(l),()=>crea(l));mundo=m;
  Escena3D.pon(d,m.e,m.cam,(t,dt)=>{if(es()&&d.isConnected)cuadro(m,d,t,dt)})}
 function crea(l){
  const T=Escena3D.T,{pieza,mat}=Escena3D,C=Cosas3D,e=new T.Scene();e.add(new T.HemisphereLight(0xffffff,0x553a2a,1.7));const sol=new T.DirectionalLight(0xfff0d8,1.6);sol.position.set(-3,8,9);e.add(sol);
  /* el fondo: pared, franjas que se encienden y el suelo */
  const pared=new T.Mesh(new T.PlaneGeometry(80,12),new T.MeshBasicMaterial({color:0x222222}));pared.position.set(0,3,-2.2);e.add(pared);
  const franjas=Array.from({length:21},(_,i)=>{const f=new T.Mesh(new T.PlaneGeometry(.9,12),new T.MeshBasicMaterial({color:0x333333,transparent:true,opacity:.55}));f.position.set(-30+i*3,3,-2.15);e.add(f);return f});
  const suelo=new T.Mesh(new T.PlaneGeometry(80,8),mat(0x5b4636));suelo.rotation.x=-Math.PI/2;suelo.position.set(0,0,1);e.add(suelo);
  const gen=l.map((id,j)=>{const q=Fiesta.gente(id,.9),c=Fiesta.color(G.j[id].c),o=new T.Group(),at=C.G3();
   /* el atril, de su color, con el frente claro y la luz delante */
   C.pz(at,C.caja(1.5,1.3,.62),c,0,.65,.62,.035);C.pz(at,C.caja(1.62,.1,.74),0xfff6dc,0,1.34,.62,.025);C.pz(at,C.caja(1.18,.7,.04),0xfff6dc,0,.72,.94,.012);
   const atril=Escena3D.funde(at),luz=new T.Mesh(C.bola(.15,12),new T.MeshBasicMaterial({color:0x6b5a40}));luz.position.set(0,1.47,.82);
   const bom=Array.from({length:5},(_,k)=>{const b=new T.Mesh(C.bola(.055,6),new T.MeshBasicMaterial({color:0x8a7a5a}));b.position.set(-.48+k*.24,1.16,.97);o.add(b);return b});
   q.g.position.set(0,.05,0);o.add(q.g,atril,luz);e.add(o);
   const nodos=[];q.g.traverse(x=>nodos.push(x));return{id,q:q.q,o,luz,bom,j,x:null,ok:0,salto:-9,ges:'quieto',de:'quieto',k:1,nodos}});
  return{e,cam:new T.PerspectiveCamera(9,8,1,300),pared,franjas,gen,tema:'',ox:0}}
 /* de un gesto a otro sin saltos: se pinta el de antes y el nuevo y se mezclan */
 const mezcla=(g,t)=>{if(g.k>=1){g.q.vive(t,g.ges);return}g.q.vive(t,g.de);const a=g.nodos.map(n=>[n.position.clone(),n.quaternion.clone(),n.scale.clone()]);g.q.vive(t,g.ges);const k=g.k*g.k*(3-2*g.k);g.nodos.forEach((n,i)=>{n.position.lerpVectors(a[i][0],n.position.clone(),k);n.quaternion.slerpQuaternions(a[i][1],n.quaternion.clone(),k);n.scale.lerpVectors(a[i][2],n.scale.clone(),k)})};
 const gesto=(g,q)=>{if(g.ges===q)return;g.de=g.k<.5?g.de:g.ges;g.ges=q;g.k=0};
 function cuadro(m,d,t0,dt){
  const T=Escena3D.T,f=G.fase,q=quieto(),t=q?0:t0,w=d.clientWidth||1,h=d.clientHeight||1,cam=m.cam;
  /* al revelar, cada cartel que sube suena un poco más agudo; el último, que es el que más se acerca, con acorde */
  const rk=G.k+f;if(m.rk!==rk){m.rk=rk;if(f==='reveal'&&!q){const l=[...d.querySelectorAll('.carteles>.fl')].map(x=>[parseFloat(getComputedStyle(x).animationDelay)||0,x]).sort((a,b)=>a[0]-b[0]);l.forEach(([t,x],k)=>{const u=k===l.length-1;tone(440+k*70,.09,'triangle',.07,t+.25);if(u&&x.classList.contains('gana')){tone(660+k*70,.18,'triangle',.08,t+.4);tone(880+k*70,.25,'triangle',.07,t+.5)}})}}
  /* el tema del juego */
  if(m.tema!==G.juego){m.tema=G.juego;const c=TEMA[G.juego]||(alta()[G.juego]||{}).tema||TEMA.cerca;m.pared.material.color.setHex(c[0]);m.franjas.forEach(x=>x.material.color.setHex(c[1]));m.gen.forEach(g=>g.bom.forEach(b=>b.material.color.setHex(c[2])));m.c=c}
  /* encuadre: 2 de alto (cintura a coronilla) y lo que dé de ancho; cada uno sobre su ficha */
  const con=d.classList.contains('con'),alto=1.85/(con?.5:1),cy=3.2-alto/2,ancho=alto*w/h,dist=alto/2/Math.tan(cam.fov*Math.PI/360);cam.aspect=w/h;cam.position.set(0,cy,dist);cam.lookAt(0,cy,0);cam.updateProjectionMatrix();
  const fi=[...document.querySelectorAll('#fichas>.fi')],r=d.getBoundingClientRect(),ids=orden(),n=m.gen.length,paso=con?ancho/n*.98:Math.min(2.2,ancho/Math.max(1,n));/* con carteles, a todo lo ancho: cada cartel bajo su dueño sin pisarse (el cartel ya lleva el nombre) */
  m.gen.forEach((g,i)=>{const k=ids.indexOf(g.id),e=n<=6&&!con&&fi[k]?fi[k].getBoundingClientRect():null,x=e?((e.left+e.width/2-r.left)/w-.5)*ancho:(i-(n-1)/2)*paso;g.x=g.x===null||q?x:g.x+(x-g.x)*Math.min(1,dt*8);g.o.position.x=g.x;g.o.scale.setScalar(Math.min(1,paso/1.75));g.o.visible=!!G.j[g.id]&&k>=0;
   const c=d.querySelector(`.carteles>.fl[data-id="${CSS.escape(g.id)}"]`);if(c){const cw=Math.min(w*.97/n,w*.3)-8;c.style.width=cw+'px';c.style.left=Math.max(cw/2+4,Math.min(w-cw/2-4,(g.x/ancho+.5)*w)).toFixed(1)+'px'}});
  /* quién ha contestado, quién cobra */
  const R=G.resp||{},pts=G.d&&G.d.pts||{},mx=Math.max(0,...Object.values(pts));
  m.gen.forEach((g,i)=>{const jv=f==='jugar'||f==='votar',ya=jv?R[g.id]!==undefined:1;if(jv&&ya&&!g.ok){g.salto=t0}g.ok=ya?1:0;
   let ges='quieto';if(jv&&t0-g.salto<.7)ges='salta';
   /* ¿Qué pesa más?: en cada pareja, al salir las cifras, salta quien acierta y se viene abajo quien falla */
   const pv=G.juego==='pesa'&&f==='jugar'&&G.d.paso==='ver'?(G.d.v||{})[g.id]:undefined;const xg=(jv||f==='juicio')&&(alta()[G.juego]||{}).ges,ex=xg?xg(g.id):'';if(pv!==undefined)ges=pv===G.d.ok?'salta':'triste';else if(ex==='salta'||ex==='triste')ges=ex;const vb=pv!==undefined?pv===G.d.ok:ex==='salta'?true:ex==='triste'?false:undefined;if(f==='reveal'){const p=pts[g.id]||0;ges=!p?'triste':p===mx?'salta':'aplaude'}
   gesto(g,ges==='aplaude'?'quieto':ges);g.k=Math.min(1,g.k+dt*(q?99:4));mezcla(g,ges==='aplaude'?t*1.6:t);
   if(ges==='aplaude'&&!q)g.q.g.position.y=.05+Math.abs(Math.sin(t*6+i))*.08;else g.q.g.position.y=.05;
   /* la luz: apagada, encendida al contestar; en el destape parpadean en ronda; al revelar, verde si cobra y roja si no */
   const L=m.c||TEMA.cerca,on=f==='suspense'?(Math.floor(t*6)%Math.max(2,n))===i||q:f==='reveal'?1:g.ok;g.luz.material.color.setHex(f==='reveal'?(pts[g.id]?0x5fe07a:0xe0402f):vb!==undefined?(vb?0x5fe07a:0xe0402f):on?L[3]:0x6b5a40);
   g.bom.forEach((b,k)=>b.material.color.setHex(f==='reveal'&&pts[g.id]===mx&&mx?((Math.floor(t*8)+k)%2?L[3]:0xffffff):on&&!jv?L[3]:L[2]))});
  m.franjas.forEach((x,i)=>{x.material.opacity=q?.5:.38+.2*Math.sin(t*(f==='suspense'?7:1.4)+i*.9)})}
 return{JUEGOS,pon,es,get mundo(){return mundo}}})();
