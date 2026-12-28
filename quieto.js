/* ================= COMPÁS: la tele y los móviles, a la vez, en los juegos que van enseñando cosas («¡Quieto… ya!», «¿Quién asoma?», «El pádel», «Los trineos», «Los vasos» y «El sumo en el hielo») =================
   La tele manda en cada mensaje cuánto lleva la ronda (G.d.va). El móvil calcula con eso cuándo empezó y se queda con el mensaje que menos ha tardado.
   Sale de G.hasta, así que parar la partida, alargarla o recargar la tele lo mueve todo a la vez. */
const Compas=(()=>{
 const JUEGO=['quieto','asoma','padel','maquina','trineo','vasos','sumo'],va=()=>!!G&&(JUEGO.includes(G.juego)||Fiesta.directo(G.juego))&&G.fase==='jugar'&&!G.desem;
 const tele=()=>G.d.dura-(G.hasta-(G.pausa||Date.now())),pon=()=>{if(va())G.d.va=Math.round(tele())};
 let k='',v=0,ini=0;
 function oye(){if(!E||E.v===v&&E.k===k)return;const b=Date.now()-E.d.va;if(E.k!==k||E.pau||b<ini||b-ini>1500)ini=b;k=E.k;v=E.v}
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
 const AMAGOS=[2,4,5],COSAS={calcetin:'un calcetín',reno:'un reno',carbon:'carbón',nieve:'un muñeco de nieve',bola:'una bola del árbol'};
 const marca=ms=>(ms/1000).toFixed(2).replace('.',',')+' s';

 /* ---- el guion ---- c: cuándo sale el cuñado; a: [cuándo, qué, hasta cuándo] */
 function guion(ronda){
  const n=AMAGOS[Math.min(AMAGOS.length,Math.max(1,ronda))-1],R=Math.random,a=[],ids=Object.keys(COSAS);let t=CUENTA+500+R()*700,era='';
  for(let i=0;i<n;i++){let q;do q=ids[Math.floor(R()*ids.length)];while(q===era);era=q;const v=620+R()*380;a.push([Math.round(t),q,Math.round(t+v)]);t+=v+350+R()*(n>3?700:1300)}
  return{a,c:Math.round(t+R()*1200),dura:DURA}}
 /* qué se ve en cada momento: '' es el regalo cerrado */
 const ve=(d,t)=>t<CUENTA?'cuenta':t>=d.c?'cunado':(d.a.find(x=>t>=x[0]&&t<x[2])||[0,''])[1];

 /* ================= DIBUJO ================= */
 const T='fill="none" stroke="#1b120c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"',ojos=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-13" rx="10" ry="14" fill="#fff6dc" stroke-width="4"/><ellipse cx="13" rx="10" ry="14" fill="#fff6dc" stroke-width="4"/><circle cx="-10" cy="3" r="4.500" fill="#1b120c" stroke="none"/><circle cx="16" cy="3" r="4.500" fill="#1b120c" stroke="none"/></g>`;
 const DIBUJO={
  calcetin:`<path d="M62 30h64v82q0 14 16 20l26 10q22 10 14 32-8 20-34 16l-52-8q-34-6-34-40Z" fill="#c8281c"/><path d="M54 14h80v34H54Z" fill="#fff6dc"/><path d="M62 78h64M62 100h64" stroke="#fff6dc" stroke-width="9"/>${ojos(94,72,.9)}`,
  reno:`<path d="M64 62Q30 54 28 14M40 40 18 36M136 62q34-8 36-48M160 40l22-4" stroke-width="10"/><path d="M58 92 26 82l12 28ZM142 92l32-10-12 28Z" fill="#8a5a2b"/><path d="M58 90q0-38 42-38t42 38v34q0 62-42 62t-42-62Z" fill="#a86c35"/><ellipse cx="100" cy="150" rx="35" ry="29" fill="#e6c08a"/><circle cx="100" cy="134" r="15" fill="#c8281c"/><path d="M84 164q16 12 32 0"/>${ojos(100,94)}`,
  carbon:`<path d="m28 128 16-54 42-34 52 8 36 44-4 54-46 34-66-6Z" fill="#3a3440"/><path d="m44 74 40 12 54-38M84 86l-10 88M84 86l86 60" stroke="#6a6274" stroke-width="5"/>${ojos(104,104,1.200)}<path d="M84 142q20-14 40 0" stroke="#fff6dc" stroke-width="7"/>`,
  nieve:`<circle cx="100" cy="156" r="46" fill="#fffaf0"/><circle cx="100" cy="86" r="40" fill="#fffaf0"/><path d="M58 52h84M72 50V12h56v38" fill="#1f6f78"/><path d="M66 118q34 20 68 0l4 14q-38 20-76 0Z" fill="#c8281c"/><path d="m100 88 40 10-40 8Z" fill="#e08a1e" stroke-width="5"/>${ojos(98,74,.9)}`,
  bola:`<path d="M84 34V18h32v16Z" fill="#d3a03c"/><circle cx="100" cy="108" r="74" fill="#1f6f78"/><path d="M30 92q70 34 140 0M30 126q70 34 140 0" stroke="#f0b428" stroke-width="9"/>${ojos(100,92,1.200)}<path d="M78 140q22 18 44 0" stroke-width="7"/>`};
 const CAJA=`<path d="M34 96h172v108q0 10-10 10H44q-10 0-10-10Z" fill="#c8281c"/><path d="M104 96h32v118h-32Z" fill="#f0b428"/>`,TAPA=`<path d="M24 66h192v36H24Z" fill="#e0402f"/><path d="M104 66h32v36h-32Z" fill="#f0b428"/><path d="M120 64Q74 60 72 34t48 30q0-56 48-30t-48 30Z" fill="#f0b428"/>`;
 /* todo está puesto desde el principio, para que al salir no haya nada que bajar ni que calcular */
 const escena=()=>`<div class="qte" data-s="" aria-hidden="true"><div class="qtf">${Object.entries(DIBUJO).map(([k,s])=>`<svg class="qt-${k}" viewBox="0 0 200 200" ${T}>${s}</svg>`).join('')}<img class="qt-cunado" src="img/corto/pose6.webp" alt="" decoding="sync"></div><svg class="qtc" viewBox="0 0 240 220" ${T}>${CAJA}</svg><svg class="qtt" viewBox="0 0 240 220" ${T}>${TAPA}</svg><b class="qtn"></b></div>`;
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
    if(s==='cunado'&&antes!==s){const l=$('qtl');if(l)l.textContent='¡YA!'}}
   cuadro=requestAnimationFrame(f)};cuadro=requestAnimationFrame(f)}
 function tele(){anda();return `<section class="hoja juego qth">${cab('¡Quieto… ya!')}<div class="centro"><div class="card qtk">${escena()}<div class="qtx"><div class="ans" id="qtl">Quietos…</div><p class="q2">Mirad vuestro móvil y pulsad solo cuando salga <b>el cuñado</b></p></div></div></div><div class="pie"><span class="note">Con calcetines, renos o carbón, ¡quietos!</span></div></section>`}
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
  const v=t0?{ms:Math.max(0,cuando-t0)}:{f:e.dataset.s};hecho={k:E.k,v};manda(v);vibra(t0&&v.ms>=PRONTO?[40,30,90]:[260])}
 document.addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('[data-quieto]'))||e.isPrimary===false||e.button>0)return;e.preventDefault();pulsa(e.timeStamp||performance.now())});
 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat&&e.target.closest&&e.target.closest('[data-quieto]')){e.preventDefault();pulsa(e.timeStamp||performance.now())}});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-quieto]'))e.preventDefault()});
 const pie=()=>{const r=(E.d.res||{})[M.id];return!r?'':`<p>${r.ms!==undefined?(E.uno?'Tardasteis ':'Tardaste ')+marca(r.ms):(E.uno?'Picasteis':'Picaste')+(r.f?' con '+COSAS[r.f]:'')}.</p>`};

 JUEGOS.push({id:'quieto',min:2,seg:17,grupo:'movil',moviles:'equipo',rondas:3,isla:'todos',musica:'intriga',que:'Pulsar cuando sale el cuñado, y solo entonces',tono:['rapido','risa'],name:'¡Quieto… ya!',wl:['¡Quieto…','ya!'],color:'#c8281c',
  pasos:['En el móvil hay un regalo que tiembla. Cuando salga el cuñado, ¡pulsad!','Si asoma un calcetín, un reno o carbón, quietos: quien pulsa en falso se queda fuera de esa ronda.','Cuanto más rápido, más turrones. Con 4 o más, el 1.º suma 2 extra y el 2.º, 1.','Son tres rondas, cada una con más amagos.'],
  eqp:['En el móvil hay un regalo que tiembla. Cuando salga el cuñado, ¡pulsad!','Si asoma un calcetín, un reno o carbón, quietos: quien pulsa en falso se queda fuera de esa ronda.','Solo cobra el equipo más rápido: 5 turrones.','Son tres rondas, cada una con más amagos.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.quieto=()=>`<svg class="dib" viewBox="0 -90 240 306" aria-hidden="true" ${T}><g transform="rotate(-24 30 80) translate(-14 -34)">${TAPA}</g><image href="img/corto/pose6.webp" x="20" y="-86" width="200" height="203"/>${CAJA}</svg>`;
 return{guion,ve,CUENTA,PRONTO,COSAS,marca,va,dura,plantea,recibe,tele,pronto,cierra,fin,movil,pie};
})();
