/* ================= EL CORRO: la gente en 3D, de cuerpo entero, en un escenario de fiestas =================
   Para los juegos de hablar y votar (el impostor, ¿Verdad o trola?, ¿Quién de nosotros?). Solo pinta: lee G en cada cuadro y no manda nada.
   Cada juego dice en ESTADO qué toca: a quién da el foco, quién tiene ya su bombilla encendida (ha mirado o ha votado, nunca qué), los votos que ya
   se ven en la tele y qué hace cada uno. Nunca lee lo secreto (G.imp, G.mal): al impostor solo se le señala con la fase 'reveal'.
   El texto sigue en HTML, arriba y más corto; el escenario ocupa el resto de .centro. Sin 3D, con más de TOPE o en pantallas pequeñas no se pone
   y queda la pantalla de siempre. Se engancha envolviendo pintar(), al final del archivo. */
const Corro=(()=>{
 const TOPE=10,FASES=['jugar','votar','suspense','reveal'];
 /* telón, suelo y bombillas de cada juego */
 const TEMA={busca:[0x3a2a5a,0x6a4a2c,0xffd23a],cuela:[0x1f4a3a,0x6a4a2c,0xb6ff9a],maletin:[0x2c3a1c,0x6a4a2c,0xffd23a],bicho:[0x5a1020,0x7a4a2a,0xffc23a],trola:[0x1d4a6e,0x6a4a2c,0x9fe0ff],quien:[0x5a1f52,0x6a4a2c,0xff9ad8]};
 const vivoId=i=>!!G.j[i];
 /* cada jugador con la cara y el nombre de quien le representa (un móvil por equipo), como caraDe() y nomRep() */
 const jug=i=>{const p=G.j[i],r=typeof repre==='function'&&repre(i);return{id:i,n:r?r.n:p.n,f:r?r.f:p.g&&p.g[0]?p.g[0].f:p.f,c:p.c}};
 /* {gente:[{id,n,f,c}], foco, sig, luz:{id:1}, ges:{id:gesto}, votos:{id:n}, cartel:{id:[texto,color]}, rojo} */
 const ESTADO={
  bicho(){
   const d=G.d,f=G.fase,l=(d.orden||[]).filter(vivoId);if(!l.length||!d.sub&&f==='jugar')return null;
   const s={gente:l.map(jug),luz:{},ges:{},cartel:{},votos:null};
   if(f==='jugar'&&d.sub==='mira')l.forEach(i=>{const y=G.resp[i]!==undefined;if(y)s.luz[i]=1;s.cartel[i]=y?['Listo','#9be07a']:['Mirando…','#fff6dc']});
   if(f==='jugar'&&d.sub==='pistas'){const n=d.orden.length;s.foco=d.orden[d.t%n];s.sig=d.t+1<n*2?d.orden[(d.t+1)%n]:'';s.habla=1}
   if(f==='jugar'&&d.sub==='debate')l.forEach((i,k)=>{s.cartel[i]=['?','#fff6dc'];s.ges[i]='anda'});
   if(f==='votar')l.forEach(i=>{const y=G.resp[i]!==undefined;if(y)s.luz[i]=1;s.cartel[i]=y?['Votado','#9be07a']:['?','#fff6dc']});
   if(f==='jugar'&&d.sub==='ultima')(d.caz||[]).forEach(i=>{s.foco=i;s.ges[i]='triste';s.cartel[i]=['¡Pillado!','#f0b428']});
   if(f==='suspense'||f==='reveal')s.votos=d.votos||{};
   if(f==='reveal'&&d.malos){const caz=d.caz||[],todos=d.malos.every(i=>caz.includes(i));s.rojo=1;
    l.forEach(i=>{s.ges[i]=d.malos.includes(i)?(caz.includes(i)?'triste':'salta'):(todos?'salta':'triste')});
    d.malos.forEach(i=>{s.foco=i;s.cartel[i]=[d.malos.length>1?'Impostor':'¡El impostor!','#c8281c']})}
   return s},
  trola(){
   const d=G.d,f=G.fase,P=d.prota,l=lista().map(p=>p.id);if(!G.j[P]||!d.paso&&f!=='suspense'&&f!=='reveal')return null;
   const s={gente:l.map(jug),luz:{},ges:{},cartel:{},votos:null,foco:P},otros=l.filter(i=>i!==P),VC={verdad:['Verdad','#5fbf6a'],trola:['Trola','#e8584a']};
   if(d.paso==='piensa'){s.cartel[P]=d.visto?['Pensando…','#fff6dc']:['Mirando su papel','#fff6dc'];if(d.visto)s.luz[P]=1}
   if(d.paso==='cuenta'){s.habla=1;s.cartel[P]=['Contando','#f0b428']}
   if(d.paso==='pregunta'){s.cartel[P]=['¡Interrogadle!','#f0b428'];otros.forEach(i=>{s.cartel[i]=['?','#fff6dc'];s.ges[i]='anda'})}
   if(f==='votar'&&d.paso==='voto'){s.cartel[P]=['¿Verdad o trola?','#fff6dc'];otros.forEach(i=>{const y=G.resp[i]!==undefined;if(y)s.luz[i]=1;s.cartel[i]=y?['Votado','#9be07a']:['?','#fff6dc']})}
   if(f==='votar'&&d.paso==='abre')s.cartel[P]=['…','#fff6dc'];
   /* los votos ya están en la tele al destapar; lo que era, solo al revelar */
   if(f==='suspense'||f==='reveal'){const R=G.resp||{};otros.forEach(i=>{if(VC[R[i]])s.cartel[i]=VC[R[i]]});
    if(f==='reveal'&&d.era){s.cartel[P]=[d.era==='verdad'?'¡Era verdad!':'¡Era trola!',VC[d.era][1]];const n=otros.filter(i=>VC[R[i]]).length,mal=otros.filter(i=>VC[R[i]]&&R[i]!==d.era).length;
     otros.forEach(i=>{if(VC[R[i]])s.ges[i]=R[i]===d.era?'salta':'triste'});s.ges[P]=n&&mal*2>=n?'salta':'triste'}}
   return s},
  quien(){
   const d=G.d,f=G.fase,g=personas();if(d.mano&&f!=='jugar')return null;/* a mano alzada, el juicio y el final son botones y la lista de apuestas */
   const s={gente:g,luz:{},ges:{},cartel:{},votos:null};
   if(f==='jugar')lista().forEach(p=>{if(G.resp[p.id]!==undefined)g.filter(x=>x.id===p.id||x.p===p.id).forEach(x=>s.luz[x.id]=1)});
   if(f==='jugar')g.forEach(x=>s.cartel[x.id]=s.luz[x.id]?['Votado','#9be07a']:['?','#fff6dc']);
   /* en el suspense no se sabe aún a quién han votado: solo al revelar */
   if(f==='suspense'){g.forEach(x=>s.ges[x.id]='anda');s.barre=1}
   if(f==='reveal'){const v=d.votos||{},mx=Math.max(0,...Object.values(v)),top=Object.keys(v).filter(i=>v[i]===mx);s.votos=v;if(mx)top.forEach(i=>{s.ges[i]='salta';s.cartel[i]=[top.length>1?'¡Empate!':'¡Le toca!','#f0b428']});if(top.length===1&&mx)s.foco=top[0]}
   return s},
  /* Cuela la trola: al escribir, quién ha mandado ya la suya; al destapar, cada trola con quién ha picado y, cuando la tele lo
     dice (.cuq.ya), quién la ha colado. Al votar y al revelar no sale: las respuestas necesitan la pantalla entera */
  cuela(){
   const d=G.d,f=G.fase,l=lista();if(f==='votar'||f==='reveal'||!G.cue)return null;const s={gente:l.map(p=>jug(p.id)),luz:{},ges:{},cartel:{},votos:null};
   if(f==='jugar')l.forEach(p=>{if(d.esc&&!d.esc.includes(p.id))return;const y=G.resp[p.id]!==undefined;if(y)s.luz[p.id]=1;s.cartel[p.id]=y?['Escrita','#9be07a']:['Escribiendo…','#fff6dc']});
   if(f==='suspense'){const pi=(G.cue.ops||[]).filter(o=>!o.si&&o.v.length).sort((a,b)=>a.v.length-b.v.length),o=pi[G.paso-1];
    if(o){o.v.forEach(i=>{s.ges[i]='triste';s.cartel[i]=['¡Ha picado!','#fff6dc']});if(document.querySelector('.cuq.ya'))o.de.forEach(i=>{s.ges[i]='salta';s.cartel[i]=['¡La ha colado!','#f0b428'];s.foco=i})}
    else if(G.paso)l.forEach(p=>s.ges[p.id]='anda')}
   return s},
  /* Busca y trae: quien busca corre en su sitio hasta que vuelve con algo; entonces da un paso al frente con su puesto */
  busca(){
   const d=G.d;if(G.fase!=='jugar'||!d.sale)return null;const l=lista(),s={gente:l.map(p=>jug(p.id)),luz:{},ges:{},cartel:{},votos:null};
   l.forEach(p=>{const i=p.id,k=(d.van||[]).indexOf(i);if(i===d.juez&&!d.sale.includes(i)){s.cartel[i]=['Juez','#fff6dc'];return}if(!d.sale.includes(i))return;
    if(k>=0){s.ges[i]='salta';s.cartel[i]=[(k+1)+'º',k?'#fff6dc':'#f0b428'];s.luz[i]=1;s.adelante=s.adelante||{};s.adelante[i]=1}else if(G.resp[i]==='paso'){s.ges[i]='triste';s.cartel[i]=['Pasa','#8d7d6e']}else{s.ges[i]='anda';s.cartel[i]=['Buscando…','#fff6dc']}});
   return s},
  /* el maletín: los dos con su maleta delante y el resto detrás, de público. Las apuestas se ven desde el suspense, como en la tele;
     el premio, solo al revelar (d.gana). Quién tiene el premio de verdad (G.mal) no se lee nunca */
  maletin(){
   const d=G.d,f=G.fase,A=G.j[d.mira],B=G.j[d.decide];if(!A||!B)return null;
   const otros=lista().filter(p=>p.id!==A.id&&p.id!==B.id),s={gente:[A,B,...otros].map(p=>jug(p.id)),luz:{},ges:{},cartel:{},votos:null,pos:{},mal:1},ap=f==='jugar'?{}:d.votos||{},abre=f==='reveal'&&d.gana;
   s.pos[A.id]=[-2.75,0,1];s.pos[B.id]=[2.75,0,1];
   const lado={mira:[],decide:[],nada:[]};otros.forEach(p=>lado[ap[p.id]||'nada'].push(p.id));
   /* el público, en una grada detrás; al apostar, cada uno se va detrás de la maleta que cree que gana */
   lado.mira.forEach((i,k)=>s.pos[i]=[-1.4-k*.9,-2.6,.7,1.05]);lado.decide.forEach((i,k)=>s.pos[i]=[1.4+k*.9,-2.6,.7,1.05]);lado.nada.forEach((i,k,l)=>s.pos[i]=[(k-(l.length-1)/2)*(f==='jugar'?1.2:.75),-2.6,.7,1.05]);
   if(f==='jugar'){s.cartel[A.id]=d.sobre?['Lo sabe','#9be07a']:['Mirando…','#fff6dc'];s.cartel[B.id]=d.trato?['¡Trato hecho!','#f0b428']:['¿Cambia?','#fff6dc'];otros.forEach(p=>{if(G.resp[p.id]!==undefined){s.luz[p.id]=1;s.cartel[p.id]=['Apostado','#9be07a']}})}
   if(f==='suspense')s.cartel[B.id]=d.cambia?['¡Cambio!','#f0b428']:(d.res||{})[d.decide]?['Me lo quedo','#fff6dc']:['Sin cambio','#fff6dc'];
   if(abre){const g=d.gana;[['mira',A],['decide',B]].forEach(([r,p])=>{s.ges[p.id]=r===g?'salta':'triste';s.cartel[p.id]=r===g?['+'+((d.pts||{})[p.id]||d.pr),'#f0b428']:['¡Carbón!','#8d7d6e']});
    otros.forEach(p=>{if(ap[p.id])s.ges[p.id]=ap[p.id]===g?'salta':'triste'});s.foco=(g==='mira'?A:B).id}
   return s}};
 const es=()=>typeof G!=='undefined'&&!!G&&!!ESTADO[G.juego]&&FASES.includes(G.fase)&&!G.desem&&document.body.classList.contains('entele')&&innerWidth>=700;

 /* ¿sale el escenario? Los juegos lo preguntan al pintar, para poner el texto más corto */
 const va=()=>{if(!es()||!Escena3D.puede())return false;const s=ESTADO[G.juego]();return!!s&&s.gente.length>1&&s.gente.length<=TOPE};
 /* ---- montaje ---- */
 let mundo=null;
 function pon(){
  if(!va())return;
  const c=document.querySelector('#app>.hoja.juego>.centro');if(!c||c.querySelector('.corro'))return;
  const d=document.createElement('div');d.className='corro';d.id='corro';c.classList.add('con3d');c.append(d);
  const otra=()=>{mundo=null;if(es())pintar()};Escena3D.siFalla(otra);
  Escena3D.carga().then(()=>{if(d.isConnected&&es())monta(d)}).catch(otra)}
 const firma=l=>l.map(p=>p.id+p.c+JSON.stringify(p.f)).join();
 function monta(d){
  const s=ESTADO[G.juego]();if(!s)return;const m=Fiesta.levanta('corro'+G.juego+firma(s.gente),()=>crea(s.gente));mundo=m;
  Escena3D.pon(d,m.e,m.cam,(t,dt)=>{if(es()&&d.isConnected)cuadro(m,d,t,dt)})}
 /* un rótulo dibujado en un lienzo: nombres, interrogaciones y carteles */
 function rotulo(alto=.42){
  const T=Escena3D.T,c=document.createElement('canvas');c.width=512;c.height=128;const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;
  const s=new T.Sprite(new T.SpriteMaterial({map:x,depthTest:false,transparent:true}));s.renderOrder=9;s.alto=alto;s.txt=null;
  s.pon=(t,fondo,tinta='#1b120c')=>{const k=t+fondo+tinta;if(s.txt===k)return;s.txt=k;s.args=[t,fondo,tinta];const g=c.getContext('2d');g.clearRect(0,0,512,128);if(!t){x.needsUpdate=true;return}
   let z=84;g.font=`${z}px Chango, system-ui, sans-serif`;let w=g.measureText(t).width;if(w>440){z=Math.floor(z*440/w);g.font=`${z}px Chango, system-ui, sans-serif`;w=g.measureText(t).width}
   const a=Math.min(504,w+64),x0=(512-a)/2;g.fillStyle='#1b120c';g.beginPath();g.roundRect(x0,8,a,112,40);g.fill();g.fillStyle=fondo;g.beginPath();g.roundRect(x0+7,15,a-14,98,34);g.fill();
   g.fillStyle=tinta;g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,68);x.needsUpdate=true;s.scale.set(s.alto*4,s.alto,1)};
  /* si la letra aún no ha bajado, se vuelve a pintar cuando llegue */
  if(document.fonts&&!document.fonts.check('84px Chango'))document.fonts.load('84px Chango').then(()=>{if(s.args){s.txt=null;s.pon(...s.args)}}).catch(()=>{});return s}
 function lienzo(w,h,f){const T=Escena3D.T,c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;return x}
 function crea(gente){
  const T=Escena3D.T,C=Cosas3D,e=new T.Scene();e.add(new T.HemisphereLight(0xfff4e0,0x3a2418,1.5));const sol=new T.DirectionalLight(0xfff0d8,1.5);sol.position.set(-4,9,10);e.add(sol);
  /* el telón: pliegues verticales; el suelo, tablas */
  const telon=new T.Mesh(new T.PlaneGeometry(60,14),new T.MeshBasicMaterial({map:lienzo(512,64,(g,w,h)=>{for(let i=0;i<32;i++){const x=i*w/32,gr=g.createLinearGradient(x,0,x+w/32,0);gr.addColorStop(0,'#000a');gr.addColorStop(.5,'#fff3');gr.addColorStop(1,'#000a');g.fillStyle=gr;g.fillRect(x,0,w/32,h)}})}));
  telon.material.map.wrapS=T.RepeatWrapping;telon.material.map.repeat.set(3,1);telon.position.set(0,5,-3);e.add(telon);
  const suelo=new T.Mesh(new T.PlaneGeometry(60,12),new T.MeshLambertMaterial({map:lienzo(64,512,(g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#b98552':'#a8743f';g.fillRect(0,i*h/16,w,h/16);g.fillStyle='#0003';g.fillRect(0,i*h/16,w,3)}})}));
  suelo.material.map.wrapS=suelo.material.map.wrapT=T.RepeatWrapping;suelo.material.map.repeat.set(20,4);suelo.rotation.x=-Math.PI/2;suelo.position.set(0,0,2);e.add(suelo);
  /* la guirnalda de bombillas, como en las fiestas del pueblo */
  const bomb=Array.from({length:34},(_,i)=>{const u=i/33-.5,b=new T.Mesh(C.bola(.09,8),new T.MeshBasicMaterial({color:0xffc23a}));b.position.set(u*22,3.95-Math.cos(u*Math.PI*2.4)*.18-.25*(1-Math.abs(Math.sin(u*Math.PI*2.4))),-1.6);e.add(b);return b});
  const tono=new T.MeshBasicMaterial({color:0x6b5a40});
  const gen=gente.map((p,j)=>{const q=C.persona(p.g&&p.g[0]?p.g[0].f:p.f,p.c,''),o=new T.Group(),col=new T.Color(p.c).getHex();o.add(q.g);
   /* su charco de luz, su bombilla, su nombre, su cartel y sus votos */
   const charco=new T.Mesh(new T.CircleGeometry(.85,32),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.35,depthWrite:false}));charco.rotation.x=-Math.PI/2;charco.position.y=.012;o.add(charco);
   const luz=new T.Mesh(C.bola(.13,12),tono.clone());luz.position.set(0,q.alto+.25,0);o.add(luz);
   const nom=rotulo(.36);nom.position.set(0,.16,.62);nom.pon(Juntos.corta?Juntos.corta(p.n,14):p.n,'#fff6dc',p.c);o.add(nom);
   const car=rotulo(.5);car.position.set(0,q.alto+.5,0);o.add(car);
   const fi=Array.from({length:12},(_,k)=>{const x=new T.Mesh(C.cil(.34,.34,.12,20),new T.MeshLambertMaterial({color:0xf0b428}));x.position.set(0,.06+k*.13,.95);x.visible=false;o.add(x);return x});
   const cu=rotulo(.4);cu.position.set(0,.5,.95);o.add(cu);
   e.add(o);return{id:p.id,q,o,charco,luz,nom,car,fi,cu,x:null,z:0,v:0,k:1,ges:'quieto'}});
  const cono=new T.Mesh(new T.CylinderGeometry(.18,1.05,7,28,1,true),/* solo la mitad de detrás: por delante velaría la cara */new T.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide}));cono.position.y=3.5;e.add(cono);
  const pozo=new T.Mesh(new T.CircleGeometry(1.05,40),new T.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));pozo.rotation.x=-Math.PI/2;pozo.position.y=.02;e.add(pozo);
  return{e,cam:new T.PerspectiveCamera(26,16/9,.5,200),telon,suelo,bomb,gen,cono,pozo,fx:0,clave:'',t0:0}}

 function cuadro(m,d,t0,dt){
  const s=ESTADO[G.juego]();if(!s)return;const q=quieto(),t=q?0:t0,w=d.clientWidth||1,h=d.clientHeight||1,cam=m.cam,tm=TEMA[G.juego]||TEMA.bicho;
  if(m.tema!==G.juego){m.tema=G.juego;m.telon.material.color.setHex(tm[0]);m.suelo.material.color.setHex(0xffffff).lerp(new Escena3D.T.Color(tm[1]),.3)}
  /* cada paso nuevo vuelve a contar desde cero (votos que caen, gente que se acerca) */
  const cl=G.k+G.fase+(G.paso||0);if(m.clave!==cl){m.clave=cl;m.t0=t0;m.gen.forEach(g=>g.v=0)}const dd=t0-m.t0;
  const l=s.gente.map(p=>p.id),n=l.length,vf=cam.fov*Math.PI/360,as=w/h;
  /* encuadre: toda la gente, de los nombres a los carteles; si sobra ancho, más separados */
  let dist=(n>4?2.55:2.4)/Math.tan(vf);const W=dist*Math.tan(vf)*as*2,paso=s.pos?1.9:Math.max(1.3,Math.min(2.4,(W-2.6)/Math.max(1,n-1)));dist=Math.max(dist,(s.pos?4.1:(n-1)*paso/2+1.3)/(Math.tan(vf)*as));
  cam.aspect=as;cam.position.set(0,2.2,dist);cam.lookAt(0,n>4?2.1:2,0);cam.updateProjectionMatrix();
  /* el foco que barre a todos, cada vez más despacio, mientras suena el redoble */
  if(s.barre&&!q){const v=Math.sqrt(dd*7);s.foco=l[Math.floor(v*2.2)%n];s.rojo=0;if(m.bk!==s.foco){m.bk=s.foco;tone(330+((v*2.2|0)%5)*40,.05,'square',.04)}}
  const mx=Math.max(1,...Object.values(s.votos||{})),a=Math.min(.6,paso*(n>6?.23:.27));let fx=null;
  m.gen.forEach((g,i)=>{const k=l.indexOf(g.id),en=k>=0;g.o.visible=en;if(!en)return;
   const u=n>1?k/(n-1)-.5:0,foco=s.foco===g.id,P=s.pos&&s.pos[g.id],x=P?P[0]:(k-(n-1)/2)*paso,z=P?P[1]:-Math.abs(u)*1.1+(foco||s.adelante&&s.adelante[g.id]?.6:0);
   g.x=g.x===null||q?x:g.x+(x-g.x)*Math.min(1,dt*6);g.z=q?z:g.z+(z-g.z)*Math.min(1,dt*5);g.o.position.set(g.x,P&&P[3]||0,g.z);
   const an=P&&P[2]<1?a*.66:a;g.nom.scale.set(an*4,an,1);g.car.scale.set(an*4.4,an*1.1,1);
   const ges=s.ges[g.id]||(foco&&s.habla?'quieto':'quieto');if(g.ges!==ges)g.ges=ges;g.q.vive(t+i*.37,ges);
   /* quien habla se mueve al compás, como si contara algo con mucho arte */
   g.q.g.position.y=foco&&s.habla&&!q?Math.abs(Math.sin(t*5.2))*.06:0;g.o.scale.setScalar(P?P[2]:foco?1.12:1);
   const on=!!s.luz[g.id];g.luz.material.color.setHex(on?tm[2]:0x4a3b28);g.luz.scale.setScalar(on&&!q?1+Math.sin(t*6+i)*.12:1);g.luz.visible=!s.votos;
   g.charco.material.opacity=foco?0:s.sig===g.id?.6:.3;
   const ct=s.cartel[g.id];if(ct)g.car.pon(ct[0],ct[1],ct[1]==='#c8281c'?'#fff6dc':'#1b120c');else if(s.sig===g.id)g.car.pon('Después','#fff6dc');else g.car.pon('','');
   g.car.position.y=g.q.alto+.5+(n>4&&k%2?.32:0)+(q?0:Math.sin(t*2.2+i)*.05);
   /* los votos caen uno a uno, del menos votado al más votado */
   const vt=s.votos?s.votos[g.id]||0:0,orden=Object.entries(s.votos||{}).sort((a,b)=>a[1]-b[1]).map(e=>e[0]),retraso=.5+Math.max(0,orden.indexOf(g.id))*.15,ve=q||G.fase==='reveal'?vt:Math.max(0,Math.min(vt,Math.floor((dd-retraso)/.32)+1));
   if(ve>g.v){if(!q&&G.fase==='suspense')tone(392+ve*60,.08,'triangle',.06);g.v=ve}
   g.fi.forEach((f,j)=>{f.visible=j<g.v;f.material.color.setHex(j<g.v&&vt===mx&&G.fase==='reveal'?0xffd23a:0xe0a020)});
   g.cu.visible=!!s.votos&&g.v>0;g.cu.position.y=.42+Math.min(12,g.v)*.13;g.cu.scale.set(a*4.4,a*1.1,1);g.cu.pon(s.votos?String(g.v):'',g.v===mx&&g.v?'#f0b428':'#fff6dc');
   if(foco)fx=g});
  /* el foco: blanco para quien habla, rojo para el impostor */
  m.cono.visible=m.pozo.visible=!!fx;if(fx){m.cono.position.x=m.pozo.position.x=fx.x;m.cono.position.z=m.pozo.position.z=fx.z;const c=s.rojo?0xff5a3a:0xfff2c0;m.cono.material.color.setHex(c);m.pozo.material.color.setHex(c);m.cono.material.opacity=.22+(q?0:Math.sin(t*3)*.03)}
  if(s.mal)maletas(m,t,dd,q);
  m.bomb.forEach((b,i)=>b.material.color.setHex((q?i%3:Math.floor(t*2+i)%3)?tm[2]:0xfff6dc))}

 /* ---- las maletas del maletín: cada una conserva su color (roja la de quien mira) aunque cambie de manos ---- */
 function maleta(T,C,color){
  const g=new T.Group(),cu=new T.Group(),ta=new T.Group(),c=new T.Color(color).getHex(),ma=0x6b4422,la=0xd3a03c;g.add(cu,ta);
  const piel=[C.pz(cu,C.caja(1.25,.3,.86),c,0,.15,0,.04)];[-.36,.36].forEach(x=>C.pz(cu,C.caja(.13,.31,.88),ma,x,.15,0,.01));
  /* la tapa gira por la bisagra de atrás */
  ta.position.set(0,.3,-.43);piel.push(C.pz(ta,C.caja(1.25,.12,.86),c,0,.06,.43,.04));[-.36,.36].forEach(x=>C.pz(ta,C.caja(.13,.13,.88),ma,x,.06,.43,.01));C.pz(ta,C.caja(.22,.09,.06),la,0,.0,.88,.01);
  const asa=new T.Mesh(new T.TorusGeometry(.17,.045,8,16,Math.PI),new T.MeshLambertMaterial({color:la}));asa.position.set(0,.3,.46);asa.rotation.x=-Math.PI/2;cu.add(asa);
  /* dentro: turrones de oro que suben o carbón que humea */
  const oro=new T.Group(),car=new T.Group();
  for(let i=0;i<5;i++){const b=C.pz(oro,C.caja(.42,.18,.24),i%2?0xf0b428:0xe2b062,(i-2)*.2,.32+Math.abs(i-2)*-.03,(i%2)*.12-.06,.02);b.rotation.y=(i-2)*.25}
  const brillo=new T.Mesh(new T.SphereGeometry(1,20,12),new T.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}));brillo.position.y=.45;oro.add(brillo);oro.brillo=brillo;
  for(let i=0;i<6;i++){const b=C.pz(car,C.bola(.15+(i%3)*.03,7),0x2b211b,(i%3-1)*.3,.32,(i>2?.12:-.12),.02);b.scale.y=.7}
  car.humo=Array.from({length:4},(_,i)=>{const h=new T.Mesh(C.bola(.16,8),new T.MeshBasicMaterial({color:0x8d8378,transparent:true,opacity:.5,depthWrite:false}));car.add(h);return h});
  oro.visible=car.visible=false;g.add(oro,car);return{g,ta,oro,car,piel,c}}
 function maletas(m,t,dd,q){
  const T=Escena3D.T,C=Cosas3D,d=G.d,f=G.fase;
  if(!m.mal){const e=m.e;m.mal=[maleta(T,C,'#c8281c'),maleta(T,C,'#1f6f78')];m.mal.forEach(x=>e.add(x.g));
   m.ped=[-1,1].map(s=>{const p=C.pz(e,C.cil(.62,.7,.7,24),0xfff6dc,s*1.25,.35,.5,.02);return p});m.letrero=rotulo(.6);m.letrero.position.set(0,3.55,-.4);e.add(m.letrero);C.pz(e,C.caja(10,1.05,1.3),0x9a6a3c,0,.525,-2.7,.03)}
  /* en la ronda del maletín de oro, las dos doradas; las correas siguen siendo de su color */
  m.mal.forEach(x=>{x.g.visible=true;const c=d.oro?0xf0b428:x.c;if(x.pc!==c){x.pc=c;x.piel.forEach(o=>[].concat(o.material).forEach(mm=>mm.color&&mm.color.setHex(c)))}});m.ped.forEach(p=>p.visible=true);m.letrero.visible=f==='jugar';/* en la isla no hay turrones, son puntos (vigila, en isla.js, solo cambia el HTML) */
  if(f==='jugar')m.letrero.pon(d.pr+(Isla.va()?' puntos en juego':' turrones en juego'),'#f0b428');
  /* el cruce: la roja empieza delante de quien mira; si hay cambio, se cruzan por el aire (a la vez que el cruce de la versión plana) */
  const cam=d.cambia&&(f==='suspense'||f==='reveal'),k=f==='reveal'||q?1:Math.max(0,Math.min(1,(dd-1.1)/1.5)),e=k*k*(3-2*k);
  m.mal.forEach((x,i)=>{const de=i?1.25:-1.25,a=cam?-de:de,xx=de+(a-de)*e;x.g.position.set(xx,.7+(cam?Math.sin(e*Math.PI)*(i?.7:1.4):0),.5+(cam?Math.sin(e*Math.PI)*(i?-.6:.6):0));
   /* tiembla con el redoble y, al revelar, se abre */
   const tie=f==='suspense'&&!q&&dd>2.9;x.g.rotation.z=tie?Math.sin(t*38+i)*.06:0;x.g.rotation.y=cam?e*Math.PI*2*(i?-1:1):0;
   const lado=(cam?!i:!!i)?'decide':'mira',ab=f==='reveal'&&d.gana,pa=ab?q?1:Math.max(0,Math.min(1,(dd-.15)/.45)):0,premio=ab&&lado===d.gana;
   x.ta.rotation.x=-pa*1.9;x.oro.visible=pa>0&&premio;x.car.visible=pa>0&&!premio;
   if(x.oro.visible){x.oro.position.y=pa*.8+(q?0:Math.sin(t*3)*.04);x.oro.brillo.scale.setScalar(1+(q?0:Math.sin(t*5)*.12));x.oro.rotation.y=q?0:t*.6}
   if(x.car.visible)x.car.humo.forEach((h,j)=>{const v=q?.5:((t*.5+j/4)%1);h.position.set(Math.sin(j*2.3+v*3)*.25,.4+v*1.6,0);h.material.opacity=.5*(1-v);h.scale.setScalar(.6+v*1.4)})});
  if(m.mk!==m.clave&&f==='reveal'&&d.gana&&!q){m.mk=m.clave;tone(523,.12,'triangle',.08,.2);tone(784,.25,'triangle',.08,.35)}}
 /* tele.js rehace #app en cada pintar(): después se vuelve a colgar el escenario */
 if(typeof pintar==='function'){const p0=pintar;pintar=function(){const r=p0.apply(this,arguments);try{pon()}catch(e){console.warn('corro',e)}return r}}
 return{pon,es,va,ESTADO}
})();
