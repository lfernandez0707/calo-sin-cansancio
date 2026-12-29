/* ================= COMPÁS: la tele y los móviles, a la vez, en los juegos que van enseñando cosas («¡Quieto… ya!», «¿Quién asoma?», «El pádel», «Los trineos», «Los vasos» y «El sumo en el hielo») =================
   La tele manda en cada mensaje cuánto lleva la ronda (G.d.va). El móvil calcula con eso cuándo empezó y se queda con el mensaje que menos ha tardado.
   Sale de G.hasta, así que parar la partida, alargarla o recargar la tele lo mueve todo a la vez. */
const Compas=(()=>{
 const JUEGO=['quieto','asoma','padel','maquina','trineo','vasos','sumo'],va=()=>!!G&&(JUEGO.includes(G.juego)||Fiesta.directo(G.juego))&&G.fase==='jugar'&&!G.desem;
 const tele=()=>G.d.dura-(G.hasta-(G.pausa||Date.now())),pon=()=>{if(va())G.d.va=Math.round(tele())};
 let k='',v=0,ini=0,pa=0;
 /* al seguir tras una pausa también se vuelve a fijar: si no, una pausa corta (menos de 1,5 s) adelantaba el reloj del móvil */
 function oye(){if(!E||E.v===v&&E.k===k)return;const b=Date.now()-E.d.va;if(E.k!==k||E.pau||pa||b<ini||b-ini>1500)ini=b;k=E.k;v=E.v;pa=E.pau}
 const movil=()=>{oye();return E.pau?E.d.va:Date.now()-ini};
 const mio=g=>!!(M&&E&&E.juego===g&&E.fase==='jugar'&&M.dentro&&!M.echado&&yo());
 return{va,tele,pon,movil,mio}
})();

/* ================= ¡QUIETO… YA!: pulsar cuando sale el cuñado, y solo entonces =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Quieto en unas pocas líneas.
   La tele reparte el guion de la ronda (qué asoma y cuándo) y cada móvil lo pinta por su cuenta. El tiempo lo mide el móvil, desde que él
   pinta al cuñado hasta que se apoya el dedo: la red no cuenta. En G.resp van {ms} o, si se ha pulsado antes de hora, {f:qué había}. */
const Quieto=(()=>{
 const CUENTA=2600,DURA=16500,PRONTO=100;/* en milisegundos. Menos de PRONTO no es reflejo: es haber pulsado a ciegas */
 /* en la última ronda, uno de los amagos es la sombra del cuñado: se parece mucho, pero no es él */
 const AMAGOS=[2,4,5],COSAS={calcetin:'un calcetín',pato:'un pato de goma',gato:'un gato',tostada:'una tostada',pez:'un pez',sombra:'la sombra del cuñado'},SUELTOS=['calcetin','pato','gato','tostada','pez'];
 const marca=ms=>(ms/1000).toFixed(2).replace('.',',')+' s';

 /* ---- el guion ---- c: cuándo sale el cuñado; a: [cuándo, qué, hasta cuándo] */
 function guion(ronda){
  const n=AMAGOS[Math.min(AMAGOS.length,Math.max(1,ronda))-1],R=Math.random,a=[],ids=SUELTOS;let t=CUENTA+500+R()*700,era='';
  for(let i=0;i<n;i++){let q;do q=ids[Math.floor(R()*ids.length)];while(q===era);if(ronda>=3&&i===n-2)q='sombra';era=q;const v=620+R()*380;a.push([Math.round(t),q,Math.round(t+v)]);t+=v+(n>3?300+R()*500:350+R()*1300)}
  /* con muchos amagos van más seguidos: quien pica en el primero no espera más de unos 10 s a que salga el cuñado */
  return{a,c:Math.round(t+R()*(n>3?900:1200)),dura:DURA}}
 /* qué se ve en cada momento: '' es el regalo cerrado */
 const ve=(d,t)=>t<CUENTA?'cuenta':t>=d.c?'cunado':(d.a.find(x=>t>=x[0]&&t<x[2])||[0,''])[1];

 /* ================= DIBUJO ================= */
 const T='fill="none" stroke="#1b120c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"',ojos=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-13" rx="10" ry="14" fill="#fff6dc" stroke-width="4"/><ellipse cx="13" rx="10" ry="14" fill="#fff6dc" stroke-width="4"/><circle cx="-10" cy="3" r="4.500" fill="#1b120c" stroke="none"/><circle cx="16" cy="3" r="4.500" fill="#1b120c" stroke="none"/></g>`;
 const DIBUJO={
  calcetin:`<path d="M62 30h64v82q0 14 16 20l26 10q22 10 14 32-8 20-34 16l-52-8q-34-6-34-40Z" fill="#c8281c"/><path d="M54 14h80v34H54Z" fill="#fff6dc"/><path d="M62 78h64M62 100h64" stroke="#fff6dc" stroke-width="9"/>${ojos(94,72,.9)}`,
  pato:`<ellipse cx="96" cy="152" rx="72" ry="42" fill="#f0b428"/><path d="M40 140q34 26 84 4" stroke="#c98a12" stroke-width="5"/><circle cx="128" cy="78" r="40" fill="#f0b428"/><path d="M160 80q32-6 34 10-14 14-36 6Z" fill="#e08a1e"/>${ojos(124,70,.8)}`,
  gato:`<path d="M44 200q0-56 56-56t56 56Z" fill="#8a8f99"/><path d="M46 72 54 16l38 36M154 72l-8-56-38 36" fill="#8a8f99"/><circle cx="100" cy="98" r="60" fill="#8a8f99"/><path d="M60 30l8 22M140 30l-8 22" stroke="#e6a3a3" stroke-width="5"/><path d="M100 116v8M84 132q16 12 32 0M28 110l40 6M28 132l40-6M172 110l-40 6M172 132l-40-6"/>${ojos(100,90)}`,
  tostada:`<path d="M44 196V98q-22-6-22-30 0-42 78-42t78 42q0 24-22 30v98Z" fill="#c9822e"/><path d="M60 184V104q-18-6-18-28 0-32 58-32t58 32q0 22-18 28v80Z" fill="#f5d38a" stroke="none"/>${ojos(100,112)}<path d="M80 150q20 14 40 0"/>`,
  pez:`<path d="M24 112q56-70 128 0-72 70-128 0Z" fill="#e08a1e"/><path d="M148 112l42-38v76Z" fill="#e08a1e"/><path d="M92 82q-8 30 0 60" stroke="#fff6dc" stroke-width="7"/>${ojos(62,106,.7)}<path d="M38 130q10 6 20 0"/>`};
 const CAJA=`<path d="M34 96h172v108q0 10-10 10H44q-10 0-10-10Z" fill="#c8281c"/><path d="M104 96h32v118h-32Z" fill="#f0b428"/>`,TAPA=`<path d="M24 66h192v36H24Z" fill="#e0402f"/><path d="M104 66h32v36h-32Z" fill="#f0b428"/><path d="M120 64Q74 60 72 34t48 30q0-56 48-30t-48 30Z" fill="#f0b428"/>`;
 /* todo está puesto desde el principio, para que al salir no haya nada que bajar ni que calcular */
 const escena=()=>`<div class="qte" data-s="" aria-hidden="true"><div class="qtf">${Object.entries(DIBUJO).map(([k,s])=>`<svg class="qt-${k}" viewBox="0 0 200 200" ${T}>${s}</svg>`).join('')}<img class="qt-cunado" src="img/corto/pose6.webp" alt="" decoding="sync"><img class="qt-sombra" src="img/corto/pose6.webp" alt="" decoding="sync"></div><svg class="qtc" viewBox="0 0 240 220" ${T}>${CAJA}</svg><svg class="qtt" viewBox="0 0 240 220" ${T}>${TAPA}</svg><b class="qtn"></b></div>`;
 function pon(e,s,t){
  const n=s==='cuenta'?String(Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/870)))):'',b=e.lastElementChild;if(b.textContent!==n)b.textContent=n;
  if(e.dataset.s===s)return false;e.dataset.s=s;return true}

 /* ================= TELE ================= */
 const va=()=>Compas.va()&&G.juego==='quieto',dura=()=>DURA;
 const plantea=()=>({q:'Pulsa cuando salga el cuñado',...guion(G.ronda)});
 /* una respuesta por persona: la primera es la que vale */
 function recibe(p,v){
  if(G.resp[p.id]!==undefined||!v)return null;if(v.f!==undefined)return{f:Object.hasOwn(COSAS,v.f)?v.f:''};
  return Number.isFinite(v.ms)&&v.ms>=0&&v.ms<DURA?v.ms<PRONTO?{f:''}:{ms:Math.round(v.ms*10)/10}:null}
 let cuadro=0;
 function anda(){
  cancelAnimationFrame(cuadro);const f=()=>{
   if(!va())return;const e=document.querySelector('.qth .qte');if(e&&!G.pausa){const t=Compas.tele(),s=ve(G.d,t),antes=e.dataset.s;
    /* suena igual salga lo que salga: el oído no puede adelantarse a la vista */
    if(pon(e,s,t)&&s!=='cuenta'&&s){hit(0,.5,.09,900);tone(300,.14,'square',.1);tone(520,.16,'square',.1,.07)}
    else if(s==='cuenta'&&e.dataset.n!==e.lastElementChild.textContent){e.dataset.n=e.lastElementChild.textContent;tone(392,.12,'triangle',.18)}
    if(s==='cunado'&&antes!==s){const l=$('qtl');if(l)l.textContent='¡YA!'}vivos(s)}
   cuadro=requestAnimationFrame(f)};cuadro=requestAnimationFrame(f)}
 /* las caras de quien ya ha pulsado: rojas si ha picado, con su tiempo si no. Lo que se ve no ayuda a nadie: quien pica, ya ha picado */
 let vk='';function vivos(s){const R=G.resp,l=Object.keys(R).filter(i=>G.j[i]),k=G.k+l.join()+(s==='cunado');if(k===vk)return;vk=k;const e=$('qtv');if(!e)return;
  const o=l.sort((a,b)=>(R[a].ms??1e9)-(R[b].ms??1e9));e.innerHTML=o.map((i,n)=>{const r=R[i],mal=r.ms===undefined;return`<span class="${mal?'mal':n===0?'uno':''}" style="--c:${G.j[i].c}">${caraSVG(G.j[i].f,G.j[i].c)}<b>${mal?'¡Picó!':marca(r.ms)}</b></span>`}).join('');
  const m=o.filter(i=>R[i].ms===undefined).length;if(vivos.k!==G.k){vivos.k=G.k;vivos.m=0}if(m>vivos.m&&!G.pausa){tone(220,.12,'square',.08);tone(165,.2,'square',.08,.1)}vivos.m=m}
 /* ---- en la tele, el regalo en 3D. Lo que asoma son láminas con el mismo dibujo; el estado sale del de siempre (data-s), así que va a la par. Sin 3D queda el dibujo ---- */
 let q3=null,c3=0;
 function lamina(T,svg,img){const c=document.createElement('canvas');c.width=c.height=256;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const i=new Image();i.onload=()=>{const g=c.getContext('2d'),k=Math.min(256/i.naturalWidth,256/i.naturalHeight)||1,w=(i.naturalWidth||256)*k,h=(i.naturalHeight||256)*k;g.clearRect(0,0,256,256);g.drawImage(i,(256-w)/2,256-h,w,h);t.needsUpdate=true};i.src=img||'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="256" height="256" ${T0}>${svg}</svg>`);return t}
 const T0='fill="none" stroke="#1b120c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
 function monta3(){
  const T=Escena3D.T,C=Cosas3D,e=new T.Scene(),co=new T.Color(0xfdf0d2);e.background=co;e.fog=new T.Fog(co,10,24);e.add(new T.HemisphereLight(0xffffff,0x8a6a48,1.5));
  const sol=new T.DirectionalLight(0xffeccb,1.8);sol.position.set(-4,9,6);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-4,right:4,top:5,bottom:-4,near:1,far:24});e.add(sol);
  const me=new T.Group();C.pz(me,C.tx('tabla',C.caja(6.5,.25,3.6)),0xb9804a,0,-.13,0,.03);e.add(Escena3D.funde(me));
  const K=1.7,ca=new T.Group(),ta=new T.Group();C.pz(ca,C.tx('tela',C.caja(K,K*.8,K)),0xc8281c,0,K*.4,0,.04);C.pz(ca,C.caja(K*1.01,K*.8,K*.18),0xf0b428,0,K*.4,0,0);C.pz(ca,C.caja(K*.18,K*.8,K*1.01),0xf0b428,0,K*.4,0,0);
  C.pz(ta,C.tx('tela',C.caja(K*1.1,K*.2,K*1.1)),0xe0402f,0,0,0,.04);C.pz(ta,C.caja(K*1.12,K*.21,K*.19),0xf0b428,0,0,0,0);C.pz(ta,C.caja(K*.19,K*.21,K*1.12),0xf0b428,0,0,0,0);[-1,1].forEach(x=>{const l=C.pz(ta,C.toro(.26,.08),0xf0b428,x*.24,.3,0,.02);l.rotation.y=Math.PI/2;l.rotation.x=x*.5});ta.position.y=K*.9;ca.add(ta);e.add(ca);
  const co3=[...Object.entries(DIBUJO).map(([k,v])=>[k,lamina(T,v)]),['cunado',lamina(T,'','img/corto/pose6.webp')]],L={};co3.forEach(([k,t])=>{const m=new T.Mesh(new T.PlaneGeometry(1.55,1.55),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.08,side:T.DoubleSide}));m.position.set(0,.4,0);m.visible=false;ca.add(m);L[k]=m});
  {const m=new T.Mesh(new T.PlaneGeometry(1.55,1.55),new T.MeshBasicMaterial({map:L.cunado.material.map,color:0x000000,transparent:true,opacity:.9,alphaTest:.08,side:T.DoubleSide}));m.visible=false;ca.add(m);L.sombra=m}
  const pa=Array.from({length:36},(_,i)=>{const m=new T.Mesh(C.caja(.12,.02,.08),new T.MeshBasicMaterial({color:[0xc8281c,0xf0b428,0x2a6fb5,0x2f8a3e,0xffffff][i%5],side:T.DoubleSide}));m.visible=false;m.t=9;m.v=[0,0,0];e.add(m);return m});
  return{e,ca,ta,L,pa,ph:0,s:'',sube:0,cam:new T.PerspectiveCamera(32,1.4,.1,60)}}
 function anima3(t,dt){
  const m=q3,el=document.querySelector('.qth .qte'),s=el?el.dataset.s:'',q=quieto(),abre=s&&s!=='cuenta';
  if(s!==m.s){if(s==='cunado'&&!q)m.pa.forEach((p,i)=>{p.visible=true;p.t=0;p.position.set(0,1.9,0);const a=i*2.4;p.v=[Math.cos(a)*(1.5+i%3),3+i%4*.8,Math.sin(a)*(1.5+i%3)]});m.s=s;m.sube=0}
  m.sube=Math.min(1,m.sube+dt*9);Object.entries(m.L).forEach(([k,o])=>{o.visible=k===s;if(o.visible){const y=.5+m.sube*(k==='cunado'||k==='sombra'?1.55:1.3);o.position.y=y;o.scale.setScalar(k==='cunado'||k==='sombra'?1.35:1)}});
  m.ph+=dt*(s===''?48:s==='cuenta'?18:0);const tb=q||abre?0:.035;m.ca.rotation.z=Math.sin(m.ph)*tb;m.ca.position.x=Math.sin(m.ph*.5)*tb*.6;
  const tx=abre?-1.25:0,ty=abre?1.2:1.53,rz=abre?1.25:0,k=q?1:Math.min(1,dt*18);m.ta.position.x+=(tx-m.ta.position.x)*k;m.ta.position.y+=(ty-m.ta.position.y)*k;m.ta.rotation.z+=(rz-m.ta.rotation.z)*k;
  m.pa.forEach(p=>{if(!p.visible)return;p.t+=dt*.7;p.v[1]-=dt*7;p.position.x+=p.v[0]*dt;p.position.y+=p.v[1]*dt;p.position.z+=p.v[2]*dt;p.rotation.x+=dt*9;p.rotation.y+=dt*6;if(p.t>=1||p.position.y<0)p.visible=false});
  m.cam.position.set(q?0:Math.sin(t*.3)*.4,2.5,6.6);m.cam.lookAt(0,1.45,0)}
 function tres3(){cancelAnimationFrame(c3);c3=requestAnimationFrame(async()=>{if(!$('qt3')||!va()||!Escena3D.puede())return;try{await Escena3D.carga()}catch(e){return}const d=$('qt3');if(!d||!va())return;if(!q3)q3=monta3();Escena3D.pon(d,q3.e,q3.cam,(t,dt)=>{if(d.isConnected&&G.juego==='quieto')anima3(t,dt)})})}
 function tele(){anda();vk='';tres3();return `<section class="hoja juego qth">${cab('¡Quieto… ya!')}<div class="centro"><div class="card qtk"><div class="qt3" id="qt3">${escena()}</div><div class="qtx"><div class="ans" id="qtl">Quietos…</div><p class="q2">Mirad vuestro móvil y pulsad solo cuando salga <b>el cuñado</b></p><div class="qtv" id="qtv" aria-live="polite"></div></div></div></div><div class="pie"><span class="note">${G.ronda>=3?'Ojo, que en esta ronda asoma su sombra: ¡no es él!':'Con calcetines, patos o tostadas, ¡quietos!'}</span></div></section>`}
 /* cerrar antes de que salga dejaría a todos sin nada: hasta entonces, a esperar */
 function pronto(){if(Compas.tele()<G.d.c+1200){sello('¡Paciencia!');return}cerrar()}
 function cierra(ids){
  const d=G.d,R=G.resp,l=ids.filter(i=>R[i].ms!==undefined).map(i=>({id:i,x:-R[i].ms})),eq=deEquipos();d.res=Object.fromEntries(ids.map(i=>[i,R[i]]));
  d.ord=Object.fromEntries(ids.map(i=>[i,R[i].ms!==undefined?-R[i].ms:-1e9]));/* el puesto de cada uno en la isla */
  const pts=l.length?Reglas.cercania(l,G.n,eq):{},mx=Math.max(...l.map(o=>o.x)),g=l.filter(o=>o.x===mx).map(o=>o.id);
  d.por=Object.fromEntries(ids.filter(i=>R[i].f!==undefined).map(i=>[i,R[i].f?'Pulsó con '+COSAS[R[i].f]:'Pulsó antes de hora']));
  d.sol=g.length?g.map(i=>G.j[i].n).join(' y ')+', en '+marca(-mx):ids.length?'¡Habéis picado todos!':'Nadie ha pulsado';repartir(pts)}
 function fin(){
  const d=G.d,l=Object.keys(d.res||{}).filter(i=>G.j[i]).sort((a,b)=>d.ord[b]-d.ord[a]);
  return `<div class="card"><div class="q2">El más rápido</div><div class="ans m">${esc(d.sol||'')}</div><div class="filas ${l.length>8?'densas':''}">${l.map((i,k)=>fila(i,d.res[i].ms!==undefined?marca(d.res[i].ms):'¡Picó!',0,k)).join('')}</div></div>`}

 /* ================= MÓVIL ================= */
 let kM='',t0=0,cuM=0,hecho='';
 const memoria=()=>{try{const o=JSON.parse(memo('quieto'));return o&&o.k===E.k?o:null}catch(e){return null}};
 function corre(){
  cancelAnimationFrame(cuM);const f=()=>{
   if(!Compas.mio('quieto')||env)return;const e=document.querySelector('#mvcuerpo .qte');if(!e)return;
   if(kM!==E.k){kM=E.k;t0=0;const o=memoria();if(o)t0=performance.now()-(Date.now()-o.t)}/* recargado con el cuñado ya fuera: el reloj no vuelve a empezar */
   if(!E.pau){const t=Compas.movil(),s=t0?'cunado':ve(E.d,t);
    if(pon(e,s,t)){const b=e.closest('.qtb');b.classList.toggle('ya',s==='cunado');if(s==='cunado'&&!t0){const k=E.k;t0=performance.now();memo('quieto',JSON.stringify({k,t:Date.now()}));requestAnimationFrame(x=>{if(kM===k)t0=x})/* el cuadro siguiente: ya se ha pintado */}}}
   cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 function movil(p){
  if(env||p.ok){const v=env?env.v:hecho&&hecho.k===E.k?hecho.v:null,mal=v&&v.f!==undefined||v&&v.ms<PRONTO;
   return[`<div class="qtz ${mal?'mal':''}">`+espera(!v?'¡Pulsado!':mal?v.f?'¡Era '+COSAS[v.f]+'!':'¡Demasiado pronto!':'¡'+marca(v.ms)+'!',(mal?'Fuera de esta ronda.':'A ver los demás.')+(pend?'</p><p class="yendo">Enviando…':''),mal?8:7)+'</div>','qtZ'+!!pend+E.k]}
  setTimeout(corre,0);
  return[`<button type="button" class="qtb" data-quieto aria-label="Pulsar">${escena()}<strong>Quieto…</strong><strong>¡YA!</strong></button><p class="note qtp">Toca en cualquier parte solo cuando salga el cuñado</p>`,'qtJ'+E.k]}
 function pulsa(cuando){
  if(!Compas.mio('quieto')||env||yo().ok||E.pau||kM!==E.k)return;const e=document.querySelector('#mvcuerpo .qte');if(!e||e.dataset.s==='cuenta'||!e.dataset.s&&Compas.movil()<CUENTA)return;/* en la cuenta atrás aún no se juega */
  const v=t0?{ms:Math.max(0,cuando-t0)}:{f:e.dataset.s};hecho={k:E.k,v};manda(v);const ok=t0&&v.ms>=PRONTO;vibra(ok?[40,30,90]:[260]);if(ok){tone(880,.08,'triangle',.14);tone(1320,.14,'triangle',.14,.06)}else{tone(220,.14,'square',.1);tone(150,.28,'square',.1,.12)}}
 document.addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('[data-quieto]'))||e.isPrimary===false||e.button>0)return;e.preventDefault();pulsa(e.timeStamp||performance.now())});
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat&&e.target.closest&&e.target.closest('[data-quieto]')){e.preventDefault();pulsa(e.timeStamp||performance.now())}});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-quieto]'))e.preventDefault()});
 const pie=()=>{const r=(E.d.res||{})[M.id];return!r?'':`<p>${r.ms!==undefined?(E.uno?'Tardasteis ':'Tardaste ')+marca(r.ms):(E.uno?'Picasteis':'Picaste')+(r.f?' con '+COSAS[r.f]:'')}.</p>`};

 JUEGOS.push({id:'quieto',min:2,seg:17,grupo:'movil',moviles:'equipo',rondas:3,isla:'todos',musica:'intriga',que:'Pulsar cuando sale el cuñado, y solo entonces',tono:['rapido','risa'],name:'¡Quieto… ya!',wl:['¡Quieto…','ya!'],color:'#c8281c',
  pasos:['En el móvil hay un regalo que tiembla. Cuando salga el cuñado, ¡pulsad!','Si asoma un calcetín, un pato o un gato, quietos: quien pulsa en falso se queda fuera de esa ronda. En la última asoma su sombra: tampoco vale.','Cuanto más rápido, más turrones. Con 4 o más, el 1.º suma 2 extra y el 2.º, 1.','Son tres rondas, cada una con más amagos.'],
  eqp:['En el móvil hay un regalo que tiembla. Cuando salga el cuñado, ¡pulsad!','Si asoma un calcetín, un pato o un gato, quietos: quien pulsa en falso se queda fuera de esa ronda. En la última asoma su sombra: tampoco vale.','Solo cobra el equipo más rápido: 5 turrones.','Son tres rondas, cada una con más amagos.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.quieto=()=>`<svg class="dib" viewBox="0 -90 240 306" aria-hidden="true" ${T}><g transform="rotate(-24 30 80) translate(-14 -34)">${TAPA}</g><image href="img/corto/pose6.webp" x="20" y="-86" width="200" height="203"/>${CAJA}</svg>`;
 return{guion,ve,CUENTA,PRONTO,COSAS,marca,va,dura,plantea,recibe,tele,pronto,cierra,fin,movil,pie};
})();
