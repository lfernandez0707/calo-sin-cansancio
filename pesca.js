/* ================= LA PESCA: el móvil es la caña. Todos pescan a la vez en el mismo lago, cada uno con su flotador =================
   Quién lleva la cuenta: cada móvil lleva su propia caña con PescaMotor, a partir de la semilla G.d.s y de lo que hace la mano, apuntado en un registro que solo crece:
   [[paso, 'l' lanza | 'c' clava | 'r' recoge, valor]] (un paso es 1/60 s desde el «¡Ya!"). Lo que se nota en la mano sale de ahí, sin esperar a nadie.
   El móvil manda el registro entero, {t:'fie', to}, por el hilo directo en cada cosa que hace y cada poco por internet; la tele lo vuelve a correr igual.
   Si un mensaje se pierde, el siguiente lo trae todo. Al acabar, {to} va por el camino de siempre y es lo que vale.
   El pez gigante del final lo comparten todos: su guion de tirones sale de la semilla y del reloj, y lo que tira cada uno sale de su propio registro.
   El motor no usa senos ni raíces: solo sumas, productos y tablas, para que Chrome y Safari den lo mismo hasta el último decimal.
   NADIE LO HA PROBADO CON UN MÓVIL DE VERDAD: los umbrales de los gestos van juntos aquí abajo para ajustarlos rápido. */
const PescaMotor=(()=>{
 /* ---- los gestos (en el móvil). Grados por segundo de la punta de la caña, y grados de inclinación ---- */
 const GESTO={
  LANZA:220,/* punta hacia delante, más rápido que esto: es un lance */
  LANZA_TOPE:950,/* a esta velocidad, el lance más largo */
  CLAVA:170,/* punta hacia arriba, más rápido que esto: clava */
  SORDO:800,/* ms después de lanzar sin hacer caso a nada: la mano vuelve arriba sola y parecería un clavado */
  CALMA:45,/* por debajo de esto el móvil está quieto, y se puede volver a mirar hacia dónde apunta */
  SUBE:11,/* grados por encima de como la tenías esperando: tira */
  BAJA:11,/* grados por debajo: afloja */
  HOLGURA:4,/* para no ir y venir entre dos niveles */
  ENTRE:130,/* ms entre dos cambios de nivel, como poco */
  TOQUE_MIN:180,TOQUE_MAX:1300/* sin sensores: ms de dedo apoyado para el lance más corto y el más largo */};
 /* ---- el juego, en pasos de 1/60 s ---- */
 const AJ={
  LIBRE:3000,/* 50 s de pesca libre */
  GIG:900,/* 15 s de gigante */
  VUELO:48,/* lo que tarda el flotador en caer */
  VENT:54,/* tiempo para clavar desde que pica de verdad */
  FOTO:96,NADA:66,/* lo que dura la foto y el «se ha escapado» */
  ROMPE:24,/* pasos con el hilo pasado de tensión hasta que se rompe */
  FLOJO:100,/* pasos con el hilo flojo, sin que el pez tire, hasta que se suelta */
  REC:5.6,/* metros por segundo que se recogen tirando del todo */
  SALE:1.7,/* metros por segundo que se lleva el pez más fuerte con el hilo suelto */
  GTIEMPO:4.5,/* segundos tirando bien para llenar una «parte» del gigante */
  GPTS:35/* lo que vale el gigante para quien más ha tirado */};
 const PG=AJ.LIBRE,PFIN=AJ.LIBRE+AJ.GIG,D=1/60;
 /* id, nombre, kilos de y a, puntos, fuerza (0 a 1), color, largo del dibujo */
 const PECES=[['pececillo','Pececillo',.04,.12,2,.08,'#9fc7d8',.55],['sol','Perca sol',.1,.35,4,.2,'#e0a43a',.7],['trucha','Trucha',.4,2.2,7,.4,'#7fa86b',.95],['barbo','Barbo',.6,3.5,10,.52,'#b59a6a',1.05],
  ['carpa','Carpa',2,12,14,.64,'#c98a3a',1.25],['lucio','Lucio',3,14,20,.8,'#5f8a4a',1.5],['siluro','Siluro',15,45,30,.95,'#4a4f5c',1.9],
  ['bota','Una bota vieja',.8,1.4,1,.15,'#6b4a2e',.8],['patito','Un patito de goma',.03,.06,3,.05,'#ffd23a',.6],['bigote','El bigote del cuñado',.01,.02,6,.1,'#3a2a1f',.6],['turron','Un turrón mojado',.25,.3,2,.12,'#d9a65a',.7]];
 const GIGANTE=['Siluro abuelo',80,130];
 /* qué pica en cada zona: cerca (0) hasta muy lejos (3). Los grandes, lejos. Las risas, en todas */
 const ZONAS=[[42,30,14,4,0,0,0],[14,24,30,17,5,0,0],[0,8,22,28,27,7,0],[0,0,8,17,30,28,11]],RISAS=10;
 const zona=v=>v<35?0:v<60?1:v<85?2:3;
 const azar=s=>{let a=s|0;return()=>{a=Math.imul(a,1664525)+1013904223|0;return(a>>>0)/4294967296}};
 const mezcla=(...l)=>{let h=0x811c9dc5;for(const v of l){h=Math.imul(h^(v|0),16777619);h^=h>>>13}return h|0};
 /* el pez del lance número l en la zona z, lanzado en el medio segundo b: lo mismo da lo mismo, sea quien sea */
 function pez(sem,l,z,b=0){
  const R=azar(mezcla(sem,l,z,b,77)),t=ZONAS[z].reduce((a,b)=>a+b,0);let i=0;
  if(R()*100<RISAS)i=7+Math.floor(R()*4);else{let q=R()*t;while(q>=ZONAS[z][i])q-=ZONAS[z][i++]}
  const p=PECES[i],k=R(),kg=Math.round((p[2]+(p[3]-p[2])*k)*100)/100,pts=p[4]+Math.round(p[4]*.5*k),F=p[5],esp=Math.round(60*(1.7+R()*3.3)),am=[];
  /* amagos: toquecitos falsos antes de picar de verdad, separados entre sí */
  const na=1+Math.floor(R()*3);for(let j=0;j<na;j++){const v=Math.round(55+R()*(esp-85));if(v>40&&am.every(x=>x<v-22||x>v+22))am.push(v)}am.sort((a,b)=>a-b);
  const r=[];for(let j=0;j<40;j++)r.push(j%2?Math.round(60*(.3+.75*F+R()*.35)):Math.round(60*(1.2-.4*F+R()*.5)));
  return{i,kg,pts,F,esp,am,r,x0:Math.round((4+z*2+F*2.5)*10)/10}}
 /* el gigante: cuándo pica y su guion de tirones, en pasos desde el principio */
 function gigante(sem){const R=azar(mezcla(sem,999)),pica=PG+170+Math.floor(R()*70),am=[pica-120+Math.floor(R()*20),pica-60-Math.floor(R()*15)],r=[];let t=pica;while(t<PFIN+60){const a=Math.round(55+R()*35),b=Math.round(40+R()*35);r.push([t+a,t+a+b]);t+=a+b}return{pica,am,r,kg:Math.round(GIGANTE[1]+R()*(GIGANTE[2]-GIGANTE[1]))}}
 const gTira=(g,n)=>g.r.some(([a,b])=>n>=a&&n<b);
 const sale=()=>({n:0,k:0,f:'lanza',t0:0,l:0,v:0,z:0,pz:null,c:1,x:0,te:0,rr:0,fl:0,ri:0,rq:0,cap:[],gp:0,gl:0,fin:0,por:''});
 /* avanza e hasta el paso n. to: el registro. ev, si se da, recoge lo que pasa: [paso, qué, más] */
 function hasta(sem,to,e,n,ev){
  const di=(q,x)=>{if(ev)ev.push([e.n,q,x])};let g=null;
  while(e.n<n&&!e.fin){
   if(e.n>=PG&&e.f[0]!=='g'){e.f='gespera';e.t0=e.n;e.pz=null;e.te=0;di('gig')}
   if(e.f[0]==='g'&&!g)g=gigante(sem);
   while(e.k<to.length&&to[e.k][0]<=e.n){const[,q,v]=to[e.k++];
    if(q==='r')e.c=v;
    else if(q==='l'&&e.f==='lanza'){e.l++;e.v=v;e.z=zona(v);e.pz=pez(sem,e.l,e.z,Math.floor(e.n/30));e.f='vuela';e.t0=e.n;di('lanza',v)}
    else if(q==='c'){if(e.f==='espera'){e.f='nada';e.t0=e.n;e.por='espanta';di('espanta')}else if(e.f==='pica'){e.f='lucha';e.t0=e.n;e.x=e.pz.x0;e.te=.3;e.c=1;e.rr=e.fl=e.ri=0;e.rq=e.pz.r[0];di('clava')}
     else if(e.f==='gespera'){if(e.n<g.pica){e.gl=e.n+60;di('pronto')}else if(e.n>=e.gl){e.f='glucha';e.t0=e.n;e.te=.3;e.rr=0;e.c=1;di('gclava')}}}}
   const f=e.f,t=e.n-e.t0;
   if(f==='vuela'&&t>=AJ.VUELO){e.f='espera';e.t0=e.n;di('cae')}
   else if(f==='espera'){if(e.pz.am.includes(t))di('amago');if(t>=e.pz.esp){e.f='pica';e.t0=e.n;di('pica')}}
   else if(f==='pica'&&t>=AJ.VENT){e.f='nada';e.t0=e.n;e.por='tarde';di('tarde')}
   else if(f==='lucha'){const p=e.pz,F=p.F,c=e.c/2;if(--e.rq<=0){e.ri++;e.rq=p.r[e.ri%p.r.length];di(e.ri%2?'tira':'descansa')}const ti=e.ri%2===1;
    const ob=ti?c*(.5+.75*F)+.18*F:c*.55;e.te+=(ob-e.te)*.08;
    if(ti)e.x+=AJ.SALE*F*(1-.7*c)*D;else e.x-=AJ.REC*(1-.3*F)*c*D;
    e.rr=e.te>1?e.rr+1:Math.max(0,e.rr-1);e.fl=!ti&&e.te<.15?e.fl+1:0;
    if(e.x<=0){e.f='foto';e.t0=e.n;e.cap.push([e.l,e.z,p.i,p.kg,p.pts]);di('saca',p.i)}
    else if(e.rr>=AJ.ROMPE){e.f='nada';e.t0=e.n;e.por='rompe';di('rompe')}
    else if(e.fl>=AJ.FLOJO||e.x>p.x0+7){e.f='nada';e.t0=e.n;e.por='suelta';di('suelta')}}
   else if((f==='foto'&&t>=AJ.FOTO)||(f==='nada'&&t>=AJ.NADA)){e.f='lanza';e.t0=e.n;e.pz=null}
   else if(f==='gespera'){if(g.am.includes(e.n))di('amago');if(e.n===g.pica)di('gpica')}
   else if(f==='glucha'){const c=e.c/2,ti=gTira(g,e.n),suelto=e.n<e.gl;if(g.r.some(([a])=>a===e.n))di('tira');
    const ob=suelto?0:ti?c*1.25+.2:c*.55;e.te+=(ob-e.te)*.08;if(!suelto&&!ti)e.gp+=c*D/AJ.GTIEMPO;
    e.rr=e.te>1?e.rr+1:Math.max(0,e.rr-1);if(e.rr>=AJ.ROMPE){e.rr=0;e.te=0;e.gl=e.n+75;e.gp=Math.max(0,e.gp-.06);di('grompe')}}
   e.n++;if(e.n>=PFIN){e.fin=1;di('fin')}}
  return e}
 /* cómo acaba quien ha hecho eso: {pts, cap: lo que ha sacado, gp: lo que ha tirado del gigante} */
 function acaba(sem,to){const e=hasta(sem,to,sale(),PFIN+1);return{pts:e.cap.reduce((a,c)=>a+c[4],0),cap:e.cap,gp:Math.round(e.gp*1000)/1000,l:e.l}}
 /* el gigante, para quien más ha tirado; a los demás que han tirado, una propina */
 function reparte(res){const l=Object.keys(res).filter(i=>res[i].gp>.02).sort((a,b)=>res[b].gp-res[a].gp||(a<b?-1:1)),g=l[0]||'',x={};
  Object.keys(res).forEach(i=>{x[i]=res[i].pts+(i===g?AJ.GPTS:Math.min(6,Math.round(res[i].gp*4)))});return{g,x}}
 const limpia=l=>Array.isArray(l)&&l.length<=1500&&l.every((x,i)=>Array.isArray(x)&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<=PFIN+60&&(x[1]==='l'?Number.isInteger(x[2])&&x[2]>=0&&x[2]<=100:x[1]==='r'?[0,1,2].includes(x[2]):x[1]==='c')&&(!i||x[0]>=l[i-1][0]))?l.map(x=>x[1]==='c'?[x[0],'c',0]:[x[0],x[1],x[2]]):null;
 /* ---- la mano: de lo que miden los sensores a lanzar, clavar y el nivel al recoger. Solo en el móvil ----
    La punta de la caña es el borde de arriba del móvil (y). Su giro hacia arriba es el giro sobre el eje horizontal que la cruza: [arriba.z, 0, -arriba.x].
    Vale con la pantalla hacia arriba o de canto. Cerca de la vertical ese eje se anula: se guarda cuando el móvil está en calma y no se cambia en pleno gesto */
 const mano=()=>({eje:[1,0,0],pk:0,ti:0,uc:-1e9,ul:-1e9,ref:null,niv:1,un:-1e9});
 function siente(s,t,giro,up,quiere){
  const o=[];if(!giro||!up)return o;const w=Math.hypot(giro[0],giro[1],giro[2]);
  if(w<GESTO.CALMA){const a=[up[2],0,-up[0]],l=Math.hypot(a[0],a[2]);if(l>.35){const u=[a[0]/l,0,a[2]/l];if(u[0]*s.eje[0]+u[2]*s.eje[2]>-.2)s.eje=u}}
  const v=giro[0]*s.eje[0]+giro[2]*s.eje[2],el=Math.asin(Math.max(-1,Math.min(1,up[1])))*180/Math.PI;
  if(quiere==='l'){/* fecha al cruzar el umbral; la fuerza, del pico, que llega enseguida */
   if(!s.ti&&v<-GESTO.LANZA&&t-s.ul>600){s.ti=t;s.pk=0}if(s.ti){s.pk=Math.max(s.pk,-v);if(v>-GESTO.LANZA*.45||t-s.ti>220){o.push({q:'l',v:Math.round(Math.max(0,Math.min(1,(s.pk-GESTO.LANZA)/(GESTO.LANZA_TOPE-GESTO.LANZA)))*100),t:s.ti});s.ul=t;s.ti=0}}}
  else s.ti=0;
  if(quiere==='c'&&v>GESTO.CLAVA&&t-s.uc>450&&t-s.ul>GESTO.SORDO){s.uc=t;o.push({q:'c',t})}
  /* esperando, se aprende cómo la sueles tener; recogiendo, se compara con eso */
  if(quiere==='c'||quiere==='l'){s.ref=s.ref===null?el:s.ref+(el-s.ref)*.03;s.ref=Math.max(-30,Math.min(75,s.ref));s.niv=1}
  if(quiere==='r'){const r=s.ref===null?40:s.ref,h=GESTO.HOLGURA,n=s.niv===2?(el>r+GESTO.SUBE-h?2:el<r-GESTO.BAJA?0:1):s.niv===0?(el<r-GESTO.BAJA+h?0:el>r+GESTO.SUBE?2:1):el>r+GESTO.SUBE?2:el<r-GESTO.BAJA?0:1;if(n!==s.niv&&t-s.un>GESTO.ENTRE){s.niv=n;s.un=t;o.push({q:'r',v:n,t})}}
  return o}
 return{GESTO,AJ,PG,PFIN,D,PECES,GIGANTE,ZONAS,zona,azar,mezcla,pez,gigante,gTira,sale,hasta,acaba,reparte,limpia,mano,siente}})();
if(typeof module!=='undefined')module.exports=PescaMotor;

if(typeof document!=='undefined')window.Pesca=(()=>{
 const P3=PescaMotor,ID='pesca',CUENTA=3000,DURA=CUENTA+Math.round(P3.PFIN/.06)+2500,RET=27/* pasos de retraso para anunciar lo que pasa: un mensaje tardío aún puede cambiarlo */,es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es(),PZ=P3.PECES;
 const plantea=()=>({q:'Pesca lo que puedas',s:Math.floor(Math.random()*1e9),dura:DURA});
 const recibe=(p,v)=>{const to=v&&P3.limpia(v.to);return to?{to}:null};
 const kg=x=>(x<1?Math.round(x*1000)+' g':x.toFixed(x<10?1:0).replace('.',',')+' kg'),seg=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const nomPez=i=>PZ[i][1].replace(/^(Una?|El) /,''),conArt=i=>i>6?PZ[i][1]:(['lucio','siluro','barbo','pececillo'].includes(PZ[i][0])?'Un ':'Una ')+PZ[i][1].toLowerCase();
 /* el dibujo de cada captura, para las fotos de la tele, del móvil y el cartel */
 function dibujo(i,c=''){const p=PZ[i],co=c||p[6],T='stroke="#1b120c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  if(p[0]==='bota')return`<svg viewBox="0 0 200 140" ${T}><path d="M60 14h56v62q0 8 10 12l42 14q20 8 18 26H40q-8 0-8-10V24q0-10 10-10Z" fill="${co}"/><path d="M58 40h58M58 58h58" stroke="#e6c08a" stroke-width="6"/><path d="M30 128h158" stroke-width="9"/><circle cx="150" cy="40" r="7" fill="#9fd3e6"/><circle cx="168" cy="22" r="5" fill="#9fd3e6"/></svg>`;
  if(p[0]==='patito')return`<svg viewBox="0 0 200 140" ${T}><path d="M40 92q0 38 64 38t66-38q0-18-26-22 14-10 14-28 0-30-32-30T94 42q0 16 10 24-64-6-64 26Z" fill="${co}"/><path d="m124 40 34-2-30 16Z" fill="#e08a1e"/><circle cx="110" cy="34" r="6" fill="#1b120c"/><path d="M70 92q20 14 46 4" /></svg>`;
  if(p[0]==='bigote')return`<svg viewBox="0 0 200 140" ${T}><path d="M100 60q-14-20-44-14-30 8-40 40 14-10 30-6 30 8 54-8 24 16 54 8 16-4 30 6-10-32-40-40-30-6-44 14Z" fill="${co}"/><path d="M100 58v10" stroke="#fff6dc"/></svg>`;
  if(p[0]==='turron')return`<svg viewBox="0 0 200 140" ${T}><path d="M30 56 150 34l26 40-122 26Z" fill="${co}"/><path d="M54 100V116l122-26V74Z" fill="#b5803e"/><path d="m30 56 24 44v16L30 70Z" fill="#c8913f"/><circle cx="80" cy="62" r="6" fill="#f4dcae"/><circle cx="112" cy="56" r="6" fill="#f4dcae"/><circle cx="138" cy="66" r="6" fill="#f4dcae"/><path d="M150 120q4 10 0 16M120 126q4 8 0 12" stroke="#4aa6c8"/></svg>`;
  const L=p[7]||1,w=60+L*45,h=30+L*10;return`<svg viewBox="0 0 200 140" ${T}><path d="M${100+w/2-10} 70 ${186} ${70-h*.7}v${h*1.4}Z" fill="${co}"/><path d="M${100-w/2} 70q${w*.35}-${h*1.05} ${w*.75} -${h*.1}q${w*.2} ${h*.25} ${w*.25} ${h*.1}q-${w*.05} ${h*.25}-${w*.25} ${h*.25}Q${100-w/2+w*.35} ${70+h*1.05} ${100-w/2} 70Z" fill="${co}"/><path d="M${100-w*.05} ${70-h*.55}q${w*.12}-${h*.5} ${w*.3} -${h*.1}" fill="${co}"/>${p[0]==='trucha'||p[0]==='lucio'?[0,1,2,3].map(k=>`<circle cx="${100-w*.15+k*w*.13}" cy="${68-(k%2)*8}" r="4" fill="#1b120c55" stroke="none"/>`).join(''):''}${p[0]==='siluro'?`<path d="M${100-w/2+6} 76q-20 8-30 26M${100-w/2+8} 72q-24 0-36 10" fill="none"/>`:''}<circle cx="${100-w/2+w*.16}" cy="${66}" r="7" fill="#fff6dc"/><circle cx="${100-w/2+w*.16+1}" cy="66" r="3.5" fill="#1b120c" stroke="none"/><path d="M${100-w/2+w*.3} 58q8 12 0 24" fill="none"/></svg>`}

 /* ================= TELE ================= */
 /* por persona: su registro, la caña en hora real (e: para mover el flotador a la vez que la mano) y la de hace RET pasos (e2: para anunciar capturas y escapes) */
 let vk='',vivo={};const mira=()=>{if(vk!==G.k){vk=G.k;vivo={};fotos=[];gv=null}},de=i=>vivo[i]||(vivo[i]={to:[],e:P3.sale(),e2:P3.sale(),ev:[],ev2:[],vis:{}});
 const toma=(o,to)=>{if(to.length<=o.to.length)return;const n=to[o.to.length][0];if(n<o.e.n)o.e=P3.sale();if(n<o.e2.n)o.e2=P3.sale();o.to=to};
 function oye(m){if(!va()||m.k!==G.k||!G.j[m.id]||G.resp[m.id])return;const to=P3.limpia(m.to);if(!to)return;mira();toma(de(m.id),to)}
 const pasoT=()=>G.fase==='jugar'?Math.max(0,Math.floor((Compas.tele()-CUENTA)*.06)):P3.PFIN+1;
 let fotos=[],gv=null;
 /* lo que pasa, una sola vez aunque se vuelva a correr */
 const nuevo=(o,x,k)=>{const c=k+x[0]+x[1];if(o.vis[c])return false;o.vis[c]=1;return true};
 function corre1(l){mira();const s=G.d.s,n=pasoT(),ahora=performance.now();l.forEach(i=>{const o=de(i),r=G.resp[i];if(r&&r.to&&!o.ya){o.ya=1;if(r.to.length!==o.to.length)toma(o,r.to)}
  const a=[],b=[];P3.hasta(s,o.to,o.e,Math.min(n,P3.PFIN+1),a);P3.hasta(s,o.to,o.e2,Math.min(Math.max(0,n-RET),P3.PFIN+1),b);
  a.forEach(x=>{if(n-x[0]>40||!nuevo(o,x,'a'))return;o.ev.push({q:x[1],t:ahora,x:x[2]});if(x[1]==='cae'&&!quieto())hit(0,.16,.14,520);if(x[1]==='pica')tone(170,.18,'sine',.16)});
  b.forEach(x=>{if(n-RET-x[0]>60||!nuevo(o,x,'b'))return;o.ev2.push({q:x[1],t:ahora,x:x[2]});if(x[1]==='saca'){const c=o.e2.cap.at(-1);if(c){fotos.push({id:i,c,t:ahora});tone(784,.12,'triangle',.16);tone(1175,.22,'triangle',.14,.1)}}if(x[1]==='rompe'||x[1]==='grompe')hit(0,.4,.18,260)});
  o.ev=o.ev.filter(v=>ahora-v.t<3000);o.ev2=o.ev2.filter(v=>ahora-v.t<3000)})}
 const total=i=>{const e=de(i).e2;return e.cap.reduce((a,c)=>a+c[4],0)};
 /* a quien se le haya apagado el móvil a medias le vale lo que llevaba */
 function cierra(ids){
  mira();const d=G.d,l=[...new Set([...ids,...Object.keys(vivo).filter(i=>G.j[i]&&vivo[i].to.length)])],res={};
  l.forEach(i=>{const t=G.resp[i]&&G.resp[i].to||de(i).to;if(!G.resp[i])G.resp[i]={to:t};else toma(de(i),t);res[i]=P3.acaba(d.s,t)});
  const{g,x}=P3.reparte(res);d.gig=g;d.gkg=P3.gigante(d.s).kg;
  d.res=Object.fromEntries(l.map(i=>{const r=res[i],m=r.cap.slice().sort((a,b)=>b[4]-a[4])[0];return[i,{p:r.pts,n:r.cap.length,m:m?[m[2],m[3]]:null,gp:r.gp}]}));
  const m=l.slice().sort((a,b)=>x[b]-x[a])[0];d.sol=g?G.j[g].n+' saca el siluro abuelo':m&&res[m].cap.length?G.j[m].n+', '+x[m]+' puntos':'Hoy no pica nada';
  Fiesta.reparte(d,x,g?{[g]:[1,'El siluro abuelo']}:{})}

 /* ---- el lago, visto desde el agua: el muelle con la gente de frente, y los flotadores delante ---- */
 const reparto=n=>{const S=n<=3?3.1:n<=5?2.7:n<=8?2:1.3;return{S,k:n<=5?1.3:n<=8?1.05:.78,W:(n-1)*S+3}};
 const hacia=(g,v,ZA=2.5,ZB=4.9)=>[(g.x||0),ZA+v/100*ZB];
 function pezM(C,i,T){const q=C.G3(),p=PZ[i],c=new T.Color(p[6]).getHex(),L=p[7]||1;
  if(p[0]==='bota'){C.pz(q,C.caja(.3,.55,.32),c,0,.27,0,.03);C.pz(q,C.caja(.3,.22,.62),c,0,.11,.15,.03);C.pz(q,C.caja(.34,.06,.66),0x2a1d12,0,0,.15,.02)}
  else if(p[0]==='patito'){C.pz(q,C.bola(.26,14),c,0,.22,0,.03).scale.set(1.2,.9,1);C.pz(q,C.bola(.17,12),c,0,.5,.12,.03);C.deLado(C.pz(q,C.cono(.07,.18,8),0xe08a1e,0,.48,.32,.02),'x');[-1,1].forEach(s=>C.pz(q,C.bola(.03,6),0x1b120c,s*.08,.56,.25,0))}
  else if(p[0]==='bigote'){[-1,1].forEach(s=>{const b=C.pz(q,C.bola(.2,12),c,s*.17,.1,0,.03);b.scale.set(1.1,.45,.5);b.rotation.z=s*.35})}
  else if(p[0]==='turron'){C.pz(q,C.caja(.6,.22,.36),c,0,.11,0,.03);for(let k=0;k<5;k++)C.pz(q,C.bola(.04,6),0xf4dcae,-.22+k*.11,.23,(k%2)*.1-.05,0)}
  else{const b=C.pz(q,C.bola(.32,16),c,0,0,0,.03);b.scale.set(1.25*L,.62*(.8+L*.2),.42*(.8+L*.2));const co=C.pz(q,C.cono(.22*(.8+L*.2),.34*L,4),c,-.48*L,0,0,.03);co.rotation.z=Math.PI/2;co.scale.z=.3;
   C.pz(q,C.bola(.06,8),0xfff6dc,.27*L,.06,.1,.01);C.pz(q,C.bola(.03,6),0x1b120c,.3*L,.06,.13,0);const al=C.pz(q,C.cono(.12,.2*L,3),c,0,.18*(.8+L*.2),0,.02);al.scale.z=.25}
  const o=new T.Group();o.add(Escena3D.funde(q));return o}
 function monta(l){
  const n=l.length,{S,k,W}=reparto(n),A=Fiesta.escena({cielo:0xa6d6ec,suelo:0x6b8a55,cerca:30,lejos:80,luz:Math.max(14,W*.7),ang:40}),{e,T}=A,C=Cosas3D,q=C.G3();
  /* el agua: más clara cerca del muelle */
  {const g=new T.PlaneGeometry(140,70,1,14),p=g.attributes.position,c=[],K=new T.Color();for(let i=0;i<p.count;i++){const z=-p.getY(i);K.set(0x3c93b8).lerp(new T.Color(0x174f74),Math.min(1,Math.max(0,(z+2)/14)));c.push(K.r,K.g,K.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.rotation.x=-Math.PI/2;m.position.set(0,0,33);Luz3D.agua(m);e.add(m)}
  /* la orilla de detrás: hierba, pinos, rocas, juncos y montes */
  A.llano(140,40,0x7fae5a,0,.08,-21.2,'hoja',.18);C.pz(q,C.caja(140,.5,1.2),0xc9b48a,0,-.12,-1.35,.02);
  for(let i=0;i<26;i++){const x=-W/2-12+i*((W+24)/25)+(i*37%5)*.3,z=-3.4-(i*53%7)*1.3;if(Math.abs(x)<W/2+.5&&z>-5)continue;const h=[()=>C.abeto(0,0,i),()=>C.arbusto(i),()=>C.abeto(0,0,i+1),()=>C.roca(i),()=>C.flores(i)][i%5]();h.position.set(x,.08,z);h.scale.setScalar(i%5===4?1.6:i%5===3?1.1:1.4+(i%3)*.3);h.rotation.y=i;q.add(h)}
  for(let i=0;i<9;i++){const h=8+(i*37%6),m=C.pz(q,C.cono(9+(i%3)*2,h,8),0x6f9a66,-48+i*12,h/2-.5,-34-(i%3)*4,.05);m.rotation.y=i}
  for(let i=0;i<30;i++){const x=(i%2?1:-1)*(W/2+1.5+(i*13%9)*.9),z=-.9+(i*7%5)*.5;C.pz(q,C.cil(.03,.04,1+(i%3)*.3,5),0x6f8a3a,x,.4,z,0)}
  const L=W+1.5,mu=C.muelle(L);mu.position.set(-L/2+.15,0,0);q.add(mu);
  {const b=C.barca(0xc8281c);b.position.set(-W/2-5,0,6);b.rotation.y=.6;q.add(b)}
  e.add(Escena3D.funde(q));
  /* lo que se mueve */
  const una=(geo,col,op)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;e.add(m);return m};
  const ondas=Array.from({length:30},()=>{const m=una(new T.RingGeometry(.8,1,28),0xffffff,.6);m.t=9;return m}),got=Array.from({length:60},()=>{const m=new T.Mesh(C.bola(.07,6),new T.MeshBasicMaterial({color:0xeaf8ff}));m.visible=false;m.v=[0,0,0];e.add(m);return m});
  const nadan=Array.from({length:6},(_,i)=>{const m=una(new T.CircleGeometry(1,18),0x0b2a3a,.22);m.visible=true;m.w=i*1.7;m.r=2+i*.9;m.cz=3+i*.9;m.s=.45+i*.13;return m});
  const cyl=new T.CylinderGeometry(1,1,1,5);
  const gen=l.map((id,j)=>{const p=Fiesta.gente(id,k),c=Fiesta.color(G.j[id].c),x=(j-(n-1)/2)*S;p.g.position.set(x,.37,-.1);e.add(p.g);
   const al=new T.Mesh(new T.CircleGeometry(.62*k,24),new T.MeshBasicMaterial({color:c}));al.rotation.x=-Math.PI/2;al.position.set(x,.385,-.1);e.add(al);
   /* la caña: gira por el puño; la punta, aparte, para que se doble */
   const ca=new T.Group(),pu=new T.Group(),Lc=2.3*k;ca.position.set(x+.42*k,1.05*k+.37,.25*k);const b1=Escena3D.pieza(new T.CylinderGeometry(.03,.05,Lc*.55,7),0x5a3a22,.015);b1.position.y=Lc*.275;ca.add(b1);C.pz(ca,C.cil(.07,.07,.14,8),0x2a2a2a,.06,.25,0,.01);pu.position.y=Lc*.55;const b2=Escena3D.pieza(new T.CylinderGeometry(.012,.03,Lc*.45,6),0xc8281c,.012);b2.position.y=Lc*.225;pu.add(b2);ca.add(pu);e.add(ca);
   const pt=new T.Group();pt.position.y=Lc*.45;pu.add(pt);
   /* el flotador, con su aro del color de cada uno */
   const fl=new T.Group(),fq=C.G3();C.pz(fq,C.bola(.2*k,12),c,0,.08*k,0,.025);C.pz(fq,C.bola(.19*k,12),0xfffaf0,0,-.02*k,0,.02);C.pz(fq,C.cil(.025,.025,.3*k,6),0xfffaf0,0,.3*k,0,.01);fl.add(Escena3D.funde(fq));e.add(fl);
   const aro=una(new T.RingGeometry(.42*k,.56*k,26),c,.85);const so=una(new T.CircleGeometry(1,18),0x0b2a3a,.3);
   const hi=Array.from({length:9},()=>{const m=new T.Mesh(cyl,new T.MeshBasicMaterial({color:0xf4f1e6}));m.scale.set(.016,1,.016);e.add(m);return m});
   return{id,j,x,q:p.q,g:p.g,ca,pu,pt,fl,aro,so,hi,a:-.3,b:0,fp:new T.Vector3(x,1.6,1),fv:0,pez:null,pk:-1,dob:0,ten:0}});
  const gi=pezM(C,6,T);gi.scale.setScalar(3.4);gi.visible=false;e.add(gi);const gs=una(new T.CircleGeometry(1,24),0x081e2a,.35);
  return{...A,gen,ondas,got,nadan,gi,gs,no:0,ng:0,S,k,W,V1:new T.Vector3(),V2:new T.Vector3(),PT:new T.Vector3(),UP:new T.Vector3(0,1,0),Q:new T.Quaternion(),gp:{x:0,y:-3,z:8,vis:0,t:0}}}
 const onda=(m,x,z,r=1)=>{const o=m.ondas[m.no++%m.ondas.length];o.visible=true;o.t=0;o.r=r;o.position.set(x,.02,z)};
 const salpica=(m,x,y,z,n=10,f=1)=>{for(let i=0;i<n;i++){const g=m.got[m.ng++%m.got.length];g.visible=true;g.position.set(x,y,z);g.v=[(Math.random()-.5)*3*f,2+Math.random()*3*f,(Math.random()-.5)*3*f]}};
 /* dónde está el flotador de alguien ahora: [x, y, z] y cuánto se hunde. Sale de la caña en hora real */
 function flotador(p,e,s,t,gz){const P=P3,pz=e.pz,ft=e.n-e.t0,[x0,z0]=hacia(p,e.v);const xo=x0+((e.l*37)%7-3)*.07*2;
  if(e.f==='vuela'){const u=Math.min(1,ft/P.AJ.VUELO);return{x:null,u,to:[xo,0,z0]}}
  if(e.f==='espera'){const am=pz.am.some(a=>ft>=a&&ft<a+9);return{x:xo,y:am?-.12:Math.sin(t*2.2+p.j)*.03,z:z0,am}}
  if(e.f==='pica')return{x:xo+Math.sin(t*30)*.04,y:-.3,z:z0,hu:1};
  if(e.f==='lucha'){const fr=Math.max(0,Math.min(1.25,e.x/pz.x0)),ti=e.ri%2===1;return{x:xo+(ti?Math.sin(t*9+p.j)*.5:Math.sin(t*2)*.15)*fr,y:ti?-.08:0,z:.9+(z0-.9)*fr,ti}}
  if(e.f==='glucha'||e.f==='gespera')return{x:(gz.hx===undefined?gz.x:gz.hx)+(p.j%3-1)*.25,y:e.f==='glucha'?.1:0,z:(gz.hz===undefined?gz.z-1.7:gz.hz)+(p.j%2)*.2,g:1};
  return null}
 function tres(d){
  const l=Fiesta.quienes(),m=Fiesta.levanta('pesca'+G.d.s+Fiesta.firma(l),()=>monta(l)),T=Escena3D.T;
  Fiesta.pon(d,ID,m,(t,dt)=>{
   const jug=G.fase==='jugar',n=pasoT();corre1(l);sonidos();marcador();
   const sum=l.reduce((a,i)=>a+de(i).e.gp,0),gg=G.d.s?P3.gigante(G.d.s):null,gz=m.gp,engig=n>=P3.PG&&jug,fin=G.fase==='reveal';
   /* el gigante: primero su sombra, después salta y se acerca al muelle según lo que tiran todos */
   if(engig||fin){const ob=7.4-Math.min(1,sum/Math.max(1,l.length*.9))*3.6,tg=gg&&P3.gTira(gg,n);gz.z+=(ob-gz.z)*Math.min(1,dt*1.5);gz.x=Math.sin(t*.7)*m.S*.6*(tg?1.4:1);gz.vis=1;
    if(gg&&n>=gg.pica&&n<gg.pica+3&&!gz.salto){gz.salto=t;salpica(m,gz.x,0,gz.z,30,1.8);onda(m,gz.x,gz.z,3);hit(0,.7,.5,220)}if(tg&&Math.random()<dt*8)salpica(m,gz.x+(Math.random()-.5)*2,0,gz.z,3,1.2)}else{gz.vis=0;gz.salto=0;gz.z=7.4}
   const sj=gz.salto?t-gz.salto:9,ga=fin&&G.d.gig?m.gen.find(p=>p.id===G.d.gig):null;m.gs.visible=!!gz.vis&&!ga;m.gs.position.set(gz.x,.012,gz.z);m.gs.scale.set(3.6,1.3,1);
   m.gi.visible=!!gz.vis&&(sj<1.2||n>=(gg?gg.pica:1e9))||!!ga;
   if(ga){const h=ga.g.position;m.gi.position.lerp(m.V1.set(h.x,h.y+m.k*2.9,h.z+.6),Math.min(1,dt*3));m.gi.rotation.set(0,Math.sin(t*3)*.25,.25+Math.sin(t*5)*.15);m.gi.scale.setScalar(1.6*m.k)}
   else if(m.gi.visible){const y=sj<1.2?Math.max(0,4.6*sj-3.8*sj*sj):-.25+Math.sin(t*3)*.08;m.gi.position.set(gz.x,y,gz.z);m.gi.rotation.set(0,.45+Math.sin(t*2.6)*.4,sj<1.2?(sj-.6)*1.4:Math.sin(t*6)*.12);m.gi.scale.setScalar(3.4)}
   /* la boca, donde acaban los hilos */if(gz.vis){m.gi.updateMatrixWorld(true);const b=m.gi.localToWorld(m.V1.set(.5*1.9,0,0));gz.hx=b.x;gz.hz=b.z}
   m.gen.forEach(p=>{const o=de(p.id),e=o.e,f=fin?'lanza':e.f,ft=e.n-e.t0,s=fin?null:flotador(p,e,G.d.s,t,gz),c=e.c;
    o.ev.forEach(v=>{if(v.hecho)return;v.hecho=1;const F=p.fl.position;if(v.q==='cae'){onda(m,F.x,F.z,.9);salpica(m,F.x,0,F.z,6,.6)}else if(v.q==='pica'){onda(m,F.x,F.z,1.6);salpica(m,F.x,0,F.z,10,1)}else if(v.q==='amago')onda(m,F.x,F.z,.5);else if(v.q==='tira')salpica(m,F.x,0,F.z,8,1);else if(v.q==='saca'){salpica(m,F.x,0,F.z,14,1.3);onda(m,F.x,F.z,1.3)}else if(v.q==='rompe'||v.q==='suelta')onda(m,F.x,F.z,1.2)});
    /* la caña: hacia atrás para lanzar, delante esperando, y en la lucha según el nivel y la tensión */
    const ti=f==='lucha'&&e.ri%2===1||f==='glucha'&&gg&&P3.gTira(gg,n);p.ten+=(e.te-p.ten)*Math.min(1,dt*8);
    const ob=!jug&&!fin?.2:f==='lanza'?-.35+Math.sin(t*1.5+p.j)*.05:f==='vuela'?(ft<8?-.75:1.05):f==='espera'?.8+Math.sin(t*1.3)*.03:f==='pica'?1.15:f==='lucha'||f==='glucha'?[1.05,.7,.3][c]+p.ten*.2:f==='foto'?-.15:f==='gespera'?.75:.5;
    p.a+=(ob-p.a)*Math.min(1,dt*(f==='vuela'&&ft<12?22:7));p.ca.rotation.set(p.a,0,-.42);p.b+=((f==='lucha'||f==='glucha'?p.ten*.55+(ti?.25:0):f==='pica'?.3:0)-p.b)*Math.min(1,dt*9);p.pu.rotation.x=p.b;
    p.ca.updateMatrixWorld(true);const pt=p.pt.getWorldPosition(m.PT);
    /* el flotador, siempre suave: en la mano, por el aire, en el agua */
    let F;if(!s||f==='lanza')F=m.V2.set(pt.x,pt.y-.55*m.k,pt.z);else if(s.x===null){const u=s.u,a=p.desde||(p.desde=pt.clone());F=m.V2.set(a.x+(s.to[0]-a.x)*u,a.y+(0-a.y)*u+Math.sin(u*Math.PI)*2.6,a.z+(s.to[2]-a.z)*u)}else{p.desde=null;F=m.V2.set(s.x,s.y,s.z)}
    if(f!=='vuela')p.desde=null;const fl=p.fl.position,lento=f==='vuela'||!s?30:s.hu||s.am?20:6;fl.lerp(F,Math.min(1,dt*lento));p.fl.rotation.z=s&&s.ti?Math.sin(t*14)*.35:0;
    const enAgua=s&&s.x!==null;p.aro.visible=enAgua&&!s.g;p.aro.position.set(fl.x,.015,fl.z);p.aro.material.opacity=.85-(s&&s.hu?.5:0);
    /* la sombra del pez que se acerca: es el que va a picar */
    const sp=f==='espera'||f==='pica'||f==='lucha'?e.pz:null;p.so.visible=!!sp;if(sp){const L=(PZ[sp.i][7]||1)*.85,u=f==='espera'?Math.min(1,ft/sp.esp):1,w=t*1.3+p.j,dx=f==='espera'?Math.cos(w)*(1-u)*2.2:0,dz=f==='espera'?Math.sin(w)*(1-u)*1.6+(1-u)*1.5:0;p.so.position.set(fl.x+dx,.01,fl.z+dz+.15);p.so.scale.set(L,L*.36,1);p.so.rotation.z=f==='espera'?-w:Math.sin(t*8)*.4;p.so.material.opacity=.15+.2*u}
    /* el hilo: de la punta al flotador, colgando más cuanto más flojo */
    const hl=p.hi,N=hl.length,col=p.ten>.8?0xff5a3a:p.ten>.55?0xffd23a:0xf4f1e6,cae=(1-Math.min(1,p.ten*1.3))*(f==='lucha'||f==='glucha'?.5:1.1)*(enAgua?1:.05);
    let ax=pt.x,ay=pt.y,az=pt.z;for(let i=0;i<N;i++){const u=(i+1)/N,bx=pt.x+(fl.x-pt.x)*u,by=pt.y+(fl.y+.12-pt.y)*u-Math.sin(u*Math.PI)*cae,bz=pt.z+(fl.z-pt.z)*u,h=hl[i],dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz)||.001;h.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);h.scale.set(.018,L,.018);h.quaternion.setFromUnitVectors(m.UP,m.V1.set(dx/L,dy/L,dz/L));h.material.color.setHex(col);ax=bx;ay=by;az=bz}
    /* lo que ha sacado, en alto: la foto */
    const cap=f==='foto'&&e.cap.at(-1);if(cap&&p.pk!==cap[0]){p.pk=cap[0];if(p.pez){m.e.remove(p.pez);Escena3D.libera(p.pez)}p.pez=pezM(Cosas3D,cap[2],T);p.pez.position.copy(fl);m.e.add(p.pez)}if(p.pez){p.pez.visible=!!cap&&!ga;if(cap){const h=p.g.position,ob2=m.V1.set(h.x,h.y+m.k*3.05,h.z+.35);p.pez.position.lerp(ob2,Math.min(1,dt*6));p.pez.rotation.set(0,Math.sin(t*4)*.3,.2+Math.sin(t*7)*.12);p.pez.scale.setScalar(m.k*(1+Math.min(.6,cap[3]/20)))}}
    const gana=fin&&(G.d.gig===p.id||!G.d.gig&&Fiesta.primero(G.d)[0]===p.id);p.q.vive(t+p.j,gana||f==='foto'?'salta':f==='nada'?'triste':ti?'anda':'quieto',0)});
   m.ondas.forEach(o=>{if(!o.visible)return;o.t+=dt*1.2;o.scale.setScalar(o.r*(.3+o.t*1.4));o.material.opacity=.55*(1-o.t);if(o.t>=1)o.visible=false});
   m.got.forEach(o=>{if(!o.visible)return;o.v[1]-=dt*10;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;if(o.position.y<-.1)o.visible=false});
   m.nadan.forEach((o,i)=>{const w=t*.18*(i%2?1:-1)+o.w;o.position.set(Math.cos(w)*o.r*1.4,.008,o.cz+Math.sin(w)*o.r*.5);o.scale.set(o.s*1.3,o.s*.45,1);o.rotation.z=-w-(i%2?0:Math.PI)});
   /* la cámara, sobre el agua mirando al muelle; se balancea un poco, como una barca */
   const ap=m.cam.aspect,hf=Math.atan(Math.tan(20*Math.PI/180)*ap),dist=Math.max(12.5,(m.W/2+.6)/Math.tan(hf)),w=quieto()?0:Math.sin(t*.35);/* con poca gente, más lejos: si no, los lances largos y el gigante se salen por abajo */
   m.cam.position.set(w*.5,4.4+dist*.2,dist+2.2);m.cam.lookAt(0,1.05+dist*.02,2.6);
   /* la foto sale encima de quien la ha pescado */document.querySelectorAll('.psfo[data-id]').forEach(c=>{const p=m.gen.find(p=>p.id===c.dataset.id);if(!p)return;m.cam.updateMatrixWorld();const v=m.V1.copy(p.g.position);v.y+=m.k*3.4;v.project(m.cam);c.style.left=Math.max(9,Math.min(91,(v.x+1)*50))+'%'})})}
 /* sin 3D: el lago desde arriba, con el muelle abajo */
 function plano(g,w,a){
  const l=Fiesta.quienes(),n=l.length;corre1(l);sonidos();marcador();g.fillStyle='#3d8fb8';g.fillRect(0,0,w,a);g.fillStyle='#7fae5a';g.fillRect(0,a*.84,w,a*.16);g.fillStyle='#b9804a';g.fillRect(w*.04,a*.78,w*.92,a*.07);g.lineWidth=3;g.strokeStyle='#1b120c';g.strokeRect(w*.04,a*.78,w*.92,a*.07);
  const t=performance.now()/1000,X=j=>w*(.5+(j-(n-1)/2)*Math.min(.18,.86/n)),Z=v=>a*(.72-v/100*.6);
  l.forEach((i,j)=>{const e=de(i).e,x=X(j),y=a*.815,c=G.j[i].c;let fx=x,fy=y-30;
   if(['espera','pica','lucha'].includes(e.f)){fy=Z(e.v);if(e.f==='lucha')fy=y-30+(fy-y+30)*Math.max(0,Math.min(1,e.x/e.pz.x0));if(e.f==='pica')fx+=Math.sin(t*30)*3}
   else if(e.f==='vuela'){const u=Math.min(1,(e.n-e.t0)/P3.AJ.VUELO);fy=y-30+(Z(e.v)-y+30)*u}
   else if(e.f[0]==='g'){fy=a*.46;fx=w/2+(j-(n-1)/2)*12}
   g.beginPath();g.moveTo(x,y);g.lineTo(fx,fy);g.lineWidth=2;g.strokeStyle=e.te>.8?'#ff5a3a':'#fff6dc';g.stroke();g.beginPath();g.arc(fx,fy,9,0,7);g.fillStyle=c;g.fill();g.lineWidth=2.5;g.strokeStyle='#1b120c';g.stroke();
   g.beginPath();g.arc(x,y,Math.min(20,w/n*.22),0,7);g.fillStyle=c;g.fill();g.lineWidth=3;g.stroke();g.fillStyle='#fff6dc';g.font='800 16px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText([...G.j[i].n][0]||'',x,y+1)});
  if(pasoT()>=P3.PG&&G.fase==='jugar'){g.beginPath();g.ellipse(w/2,a*.46,w*.12,a*.05,0,0,7);g.fillStyle='#081e2a88';g.fill()}}
 /* el marcador de al lado y el reloj */
 let tM=0;function marcador(){const t=performance.now();if(t-tM<180)return;tM=t;const l=Fiesta.quienes(),o=l.slice().sort((a,b)=>total(b)-total(a));
  document.querySelectorAll('[data-ps]').forEach(e=>{const i=e.dataset.ps;if(!l.includes(i))return;const q=de(i).e2,p=total(i),n=q.cap.length;e.style.order=o.indexOf(i);const x=String(p),y=n?String(n):'';if(e.lastElementChild.textContent!==x)e.lastElementChild.textContent=x;const z=e.querySelector('.psn');if(z.textContent!==y)z.textContent=y;e.classList.toggle('lucha',q.f==='lucha'||q.f==='glucha')});
  const r=$('psr');if(r&&G.fase==='jugar'){const n=pasoT(),s=n<P3.PG?(P3.PG-n)/60:(P3.PFIN-n)/60,x=seg(Math.max(0,s));if(r.textContent!==x)r.textContent=x;r.classList.toggle('gig',n>=P3.PG);const h=$('psh');if(h&&n>=P3.PG&&h.textContent!=='¡El siluro abuelo!')h.textContent='¡El siluro abuelo!'}
  /* las fotos, de dos en dos */
  const f=$('pso');if(f){fotos=fotos.filter(x=>t-x.t<2800);const v=fotos.slice(0,2),k=v.map(x=>x.id+x.c[0]).join();if(f.dataset.k!==k){f.dataset.k=k;f.innerHTML=v.map(x=>`<div class="psfo" data-id="${esc(x.id)}" style="--c:${G.j[x.id].c}">${dibujo(x.c[2])}<p><b>${esc(PZ[x.c[2]][1])}</b><span>${kg(x.c[3])} · +${x.c[4]}</span></p></div>`).join('')}}}
 let son='';/* la cuenta atrás y el gigante */
 function sonidos(){if(!va()||G.pausa)return;const t=Compas.tele(),n=pasoT(),u=t<CUENTA?'c'+Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/930))):n>=P3.PG?'g':'y',k=G.k+u;if(k===son)return;const antes=son;son=k;const e=$('psn0');if(e){e.textContent=u[0]==='c'?u.slice(1):'';e.hidden=u[0]!=='c'}const b=$('psg');if(b)b.hidden=u!=='g';if(!antes.startsWith(G.k))return;if(u[0]==='c')tone(392,.12,'triangle',.18);else if(u==='y')tone(784,.35,'triangle',.22);else if(u==='g')drumroll(1.6)}
 function tele(){mira();const l=Fiesta.quienes();return Fiesta.pantalla(ID,`<p class="psr" id="psr">${seg(P3.AJ.LIBRE/60)}</p><h2 id="psh">${rondas()>1?`Pesca ${G.ronda} de ${rondas()}`:'¡A pescar!'}</h2>${Fiesta.lista1(l,i=>`<div data-ps="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><i class="psn"></i><span>0</span></div>`)}${l.length>4?'':'<p class="gfg">Clava con el tirón largo, no con los toquecitos.</p>'}`,`<b class="pdn" id="psn0" hidden></b><b class="psg" id="psg" hidden>¡El siluro abuelo!</b><div class="pso" id="pso"></div>`)}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>{const r=(G.d.res||{})[i]||{};return (G.d.ord[i]||0)+' pts'+(r.n?' · '+r.n+(r.n===1?' pez':' peces'):'')+(G.d.gig===i?' y el gigante':'')}));

 /* ================= MÓVIL ================= */
 /* El móvil corre su caña al momento: vibra, suena y lo pinta sin esperar a la tele. En el iPhone no vibra: por eso siempre hay también sonido e imagen */
 const yoP={k:'',to:[],e:null,nv:1,vis:{}};let cuM=0,manoS=P3.mano(),pr={a:P3.mano(),b:P3.mano(),lt:0},tim=0,ult=0,lat=0,carga=0,flash=0,flc='#fff',clic=0,largo=0,ondasM=[];
 const memoria=()=>{if(yoP.k===E.k)return;Object.assign(yoP,{k:E.k,to:[],e:P3.sale(),nv:1,vis:{}});manoS=P3.mano();ondasM=[];try{const o=JSON.parse(memo('pesca'));const l=o&&o.k===E.k&&P3.limpia(o.to);if(l){yoP.to=l;const r=l.filter(x=>x[1]==='r').pop();if(r)yoP.nv=r[2]}}catch(e){}};
 const pasoM=()=>Math.max(0,Math.floor((Compas.movil()-CUENTA)*.06)),toca1=()=>Compas.mio(ID)&&!env&&!(yo()||{}).ok&&!E.pau;
 const dice=()=>({t:'fie',id:M.id,k:yoP.k,to:yoP.to});
 /* por el hilo directo en cada cosa; por internet, con freno, y un latido para la tele que se haya recargado */
 function envia(ya){if(ya)Directo.alTele(dice());if(tim)return;const f=()=>{tim=0;if(!E||E.k!==yoP.k||!redM||!redM.vivo())return;redM.decir(dice());ult=Date.now()};tim=setTimeout(f,Math.max(0,(Directo.va()?700:180)-(Date.now()-ult)))}
 const evM=[];const avanza=n=>{if(yoP.e)P3.hasta(E.d.s,yoP.to,yoP.e,Math.min(n,P3.PFIN),evM)};
 /* todo acaba aquí: el gesto, el dedo o el teclado. Lo que no hace nada no se apunta */
 function haz(q,v=0){
  if(!toca1())return false;memoria();if(Compas.movil()<CUENTA)return false;const n=pasoM();avanza(n);const e=yoP.e,f=e.f;if(e.fin)return false;
  if(q==='l'&&f!=='lanza'||q==='c'&&!['espera','pica','gespera'].includes(f)||q==='r'&&(v===yoP.nv||!['lucha','glucha','pica','gespera'].includes(f))||yoP.to.length>=1400)return false;
  yoP.to.push([e.n,q,v]);if(q==='r')yoP.nv=v;if(q==='c'&&f!=='espera'){yoP.nv=1;manoS.niv=1}memo('pesca',JSON.stringify({k:E.k,to:yoP.to}));envia(1);
  if(q==='l'){vibra(25);hit(0,.28,.22,1000)}else if(q==='c'&&f!=='espera'&&f!=='gespera')vibra(45);return true}
 const yaVibra=()=>performance.now()<largo;/* el tirón largo no se pisa */
 function efectos(n){
  const T=performance.now();while(evM.length){const x=evM.shift(),k=x[0]+x[1];if(yoP.vis[k]||n-x[0]>12){yoP.vis[k]=1;continue}yoP.vis[k]=1;const q=x[1];
   if(q==='cae'){hit(0,.25,.14,480);ondasM.push({t:T,r:1})}
   else if(q==='amago'){if(!yaVibra())vibra(22);hit(0,.14,.05,1500);flash=T;flc='#ffffff55';ondasM.push({t:T,r:.5})}
   else if(q==='pica'||q==='gpica'){vibra([480]);largo=T+520;hit(0,.85,.28,260);tone(196,.3,'sine',.3);flash=T;flc='#e0402fcc';ondasM.push({t:T,r:1.6})}
   else if(q==='clava'||q==='gclava'){if(!yaVibra())vibra(50);hit(0,.6,.08,700)}
   else if(q==='tira'){if(!yaVibra())vibra(120);for(let i=0;i<6;i++)hit(i*.035,.22,.03,2600)}
   else if(q==='saca'){vibra([30,40,30,40,170]);largo=T+320;tone(784,.12,'triangle',.2);tone(1047,.14,'triangle',.2,.11);tone(1568,.3,'triangle',.18,.23);flash=T;flc='#ffd94acc'}
   else if(q==='rompe'||q==='grompe'){vibra([90,50,90]);largo=T+240;hit(0,.7,.25,240);tone(147,.3,'square',.08);flash=T;flc='#1b120ccc'}
   else if(q==='suelta'||q==='tarde'||q==='espanta'){vibra([40,40,40]);tone(262,.12,'triangle',.12);tone(196,.25,'triangle',.12,.1)}
   else if(q==='pronto'){vibra(30);tone(330,.1,'square',.06)}
   else if(q==='gig'){vibra([200,90,200,90,300]);largo=T+900;[392,330,262,196].forEach((f,i)=>tone(f,.25,'triangle',.18,i*.16));flash=T;flc='#0b2a3acc'}}}
 /* lo que dice la pantalla en cada momento: [arriba, abajo] */
 function textos(e,t,T){
  if(t<CUENTA)return[String(Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/930)))),'Prepárate'];const f=e.f,ti=f==='lucha'&&e.ri%2===1||f==='glucha'&&P3.gTira(P3.gigante(E.d.s),e.n);
  if(e.fin)return['¡Tiempo!','A ver en la tele quién saca más'];
  if(f==='lanza')return['¡Lanza!',T?'Mantén el dedo y suelta: cuanto más rato, más lejos':'Echa la caña atrás y lánzala hacia delante'];
  if(f==='vuela')return['¡Allá va!',''];if(f==='espera')return['Espera…','Los toquecitos son de mentira. Clava con el tirón largo'];if(f==='pica')return['¡PICA! ¡Clava!',T?'Toca ya':'Tirón hacia arriba, ya'];
  if(f==='lucha'||f==='glucha')return ti?['¡Tira el pez! Afloja',T?'Suelta el dedo':'Baja la caña']:['¡Recoge!',T?'Mantén el dedo':'Sube la caña'];
  if(f==='foto'){const c=e.cap.at(-1);return[c?'¡'+conArt(c[2])+'!':'¡Fuera!',c?kg(c[3])+' · +'+c[4]+' puntos':'']}
  if(f==='nada')return[{espanta:'¡Lo has espantado!',tarde:'Se ha llevado el cebo',rompe:'¡Se ha roto el hilo!',suelta:'Se ha soltado'}[e.por]||'Se ha escapado',e.por==='espanta'?'Clava solo con el tirón largo':e.por==='rompe'?'Cuando el pez tira, afloja':e.por==='suelta'?'Cuando descansa, recoge':'Clava antes'];
  if(f==='gespera')return['¡El siluro abuelo!',e.gl>e.n?'¡Aún no! Espera su tirón':'Espera a que pique y clava'];return['','']}
 function corre(){cancelAnimationFrame(cuM);const f=()=>{
  if(!Compas.mio(ID)||env)return;const c=$('psc');if(!c)return;memoria();const t=Compas.movil(),T=performance.now(),n=pasoM(),e=yoP.e;
  if(!E.pau){avanza(n);efectos(n);if(e.fin){manda({to:yoP.to});return}
   /* el carrete chasca más deprisa cuanto más tenso va el hilo */
   if((e.f==='lucha'||e.f==='glucha')&&T-clic>260-Math.min(1,e.te)*210){clic=T;hit(0,.06+.22*Math.min(1,e.te),.025,1800+e.te*1600);if(e.te>.85&&!yaVibra())vibra(18)}
   if(T-lat>1500&&t>CUENTA){lat=T;envia(1)}}
  const[a,b]=textos(e,t,!Meneo.va()),p=$('pst'),q=$('psp');if(p.textContent!==a)p.textContent=a;if(q.textContent!==b)q.textContent=b;
  const z=$('psz');z.dataset.f=t<CUENTA?'cuenta':e.f;const pts=e.cap.reduce((s,x)=>s+x[4],0),m=$('psm'),mx=e.cap.length?e.cap.length+(e.cap.length===1?' pez · ':' peces · ')+pts+' puntos':'';if(m.textContent!==mx)m.textContent=mx;
  const fo=$('psf'),k=e.f==='foto'&&e.cap.at(-1);if(fo&&(k?k[0]+'':'')!==fo.dataset.k){fo.dataset.k=k?k[0]+'':'';fo.hidden=!k;if(k)fo.innerHTML=dibujo(k[2])}
  pintaM(c,e,T);cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 /* el lago desde arriba: tu flotador, la sombra que se acerca y, recogiendo, la tensión del hilo */
 function pintaM(c,e,T){
  const x=Math.min(2,devicePixelRatio||1),W=c.clientWidth,A=c.clientHeight;if(!W)return;if(c.width!==Math.round(W*x)||c.height!==Math.round(A*x)){c.width=Math.round(W*x);c.height=Math.round(A*x)}const g=c.getContext('2d'),t=T/1000,f=e.f,j=yo()||{c:'#c8281c'};g.setTransform(x,0,0,x,0,0);
  const gr=g.createLinearGradient(0,0,0,A);gr.addColorStop(0,'#2a6f96');gr.addColorStop(1,'#56a9c9');g.fillStyle=gr;g.fillRect(0,0,W,A);g.fillStyle='#b9804a';g.fillRect(0,A-26,W,26);g.strokeStyle='#1b120c';g.lineWidth=3;g.beginPath();g.moveTo(0,A-26);g.lineTo(W,A-26);g.stroke();
  for(let i=1;i<6;i++){g.beginPath();g.moveTo(W*i/6,A-26);g.lineTo(W*i/6,A);g.stroke()}
  const gi=f[0]==='g',ti=f==='lucha'&&e.ri%2===1||f==='glucha'&&P3.gTira(P3.gigante(E.d.s),e.n),ft=e.n-e.t0,lejos=v=>A-60-(A-120)*v/100;
  let fx=W/2,fy=A-70,hu=0;
  if(f==='vuela'){const u=Math.min(1,ft/P3.AJ.VUELO);fy=A-70+(lejos(e.v)-A+70)*u;fx=W/2;hu=-Math.sin(u*Math.PI)*.6}
  else if(f==='espera'||f==='pica'){fy=lejos(e.v);if(e.pz.am.some(a=>ft>=a&&ft<a+9))hu=.35;if(f==='pica'){hu=1;fx+=Math.sin(t*40)*4}}
  else if(f==='lucha'){fy=A-70+(lejos(e.v)-A+70)*Math.max(0,Math.min(1.2,e.x/e.pz.x0));if(ti)fx+=Math.sin(t*9)*W*.12}
  else if(gi){fy=A*.38;fx=W/2+(ti?Math.sin(t*7)*W*.15:Math.sin(t*1.5)*10)}
  /* sombras: la del pez que va a picar, que se acerca; la del gigante, enorme */
  if(f==='espera'||f==='pica'||f==='lucha'){const L=(PZ[e.pz.i][7]||1)*26,u=f==='espera'?Math.min(1,ft/e.pz.esp):1,w=t*1.4;g.save();g.translate(fx+Math.cos(w)*(1-u)*W*.3,fy+Math.sin(w)*(1-u)*70+(1-u)*60+8);g.rotate(f==='espera'?-w:Math.sin(t*8)*.4);g.beginPath();g.ellipse(0,0,L,L*.38,0,0,7);g.fillStyle=`rgba(8,30,42,${.18+.25*u})`;g.fill();g.restore()}
  if(gi){g.beginPath();g.ellipse(fx,fy+16,W*.34,W*.1,Math.sin(t)*.2,0,7);g.fillStyle='rgba(8,30,42,.45)';g.fill()}
  ondasM=ondasM.filter(o=>T-o.t<1100);ondasM.forEach(o=>{const u=(T-o.t)/1100;g.beginPath();g.ellipse(fx,fy,(14+u*70)*o.r,(6+u*30)*o.r,0,0,7);g.strokeStyle=`rgba(255,255,255,${.7*(1-u)})`;g.lineWidth=3;g.stroke()});
  /* el hilo y el flotador */
  const lucha=f==='lucha'||f==='glucha',te=Math.min(1.2,e.te);if(f!=='lanza'&&f!=='foto'&&f!=='nada'){g.beginPath();g.moveTo(W/2,A-8);g.quadraticCurveTo(W/2+(fx-W/2)*.5+(lucha?0:18),(A+fy)/2+(lucha?0:20)*(1-te),fx,fy);g.strokeStyle=te>.8?'#ff5a3a':te>.55?'#ffd23a':'#fff6dc';g.lineWidth=lucha?3+te*3:2;g.stroke()}
  if(f!=='lanza'&&f!=='foto'&&f!=='nada'&&!(lucha&&gi)){const r=Math.min(W,A)*.06,y=fy+hu*r*.8;g.save();g.beginPath();g.rect(0,0,W,fy+r*.15);g.clip();g.beginPath();g.arc(fx,y,r,0,7);g.fillStyle='#fffaf0';g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke();g.beginPath();g.arc(fx,y,r,Math.PI,0);g.fillStyle=j.c;g.fill();g.stroke();/* la antena blanca: con colores oscuros, si no, el flotador no se ve sobre el agua */g.beginPath();g.moveTo(fx,y-r);g.lineTo(fx,y-r*1.9);g.lineWidth=7;g.stroke();g.strokeStyle='#fffaf0';g.lineWidth=3.5;g.stroke();g.restore();g.beginPath();g.ellipse(fx,fy+r*.15,r*1.4,r*.45,0,0,7);g.strokeStyle='#ffffffaa';g.lineWidth=2;g.stroke()}
  /* lanzando con el dedo: cuánto llegará */
  if(f==='lanza'){const u=carga?Math.min(1,Math.max(0,(T-carga-P3.GESTO.TOQUE_MIN)/(P3.GESTO.TOQUE_MAX-P3.GESTO.TOQUE_MIN))):0,y=lejos(u*100);g.setLineDash([8,8]);g.strokeStyle='#fff6dc88';g.lineWidth=3;[0,35,60,85].forEach(v=>{g.beginPath();g.moveTo(W*.2,lejos(v));g.lineTo(W*.8,lejos(v));g.stroke()});g.setLineDash([]);if(carga){g.beginPath();g.arc(W/2,y,16,0,7);g.fillStyle=j.c;g.fill();g.lineWidth=4;g.strokeStyle='#1b120c';g.stroke()}else{const k=(t%1.4)/1.4;g.globalAlpha=1-k;g.beginPath();g.moveTo(W/2-22,A-60-k*90);g.lineTo(W/2,A-84-k*90);g.lineTo(W/2+22,A-60-k*90);g.lineWidth=8;g.strokeStyle='#fff6dc';g.stroke();g.globalAlpha=1}}
  /* la tensión: verde, amarillo y rojo; y la caña, arriba o abajo */
  if(lucha){const bw=W-40,v=Math.min(1,te/1.05);g.fillStyle='#1b120c';g.beginPath();g.roundRect(20,14,bw,26,13);g.fill();const z=g.createLinearGradient(20,0,20+bw,0);z.addColorStop(0,'#2f8a3e');z.addColorStop(.6,'#f0b428');z.addColorStop(.9,'#e0402f');g.fillStyle=z;g.beginPath();g.roundRect(24,18,Math.max(10,(bw-8)*v),18,9);g.fill();
   if(gi){const p=Math.min(1,e.gp/1.5);g.fillStyle='#1b120c';g.beginPath();g.roundRect(20,48,bw,14,7);g.fill();g.fillStyle='#9fd3e6';g.beginPath();g.roundRect(23,51,Math.max(6,(bw-6)*p),8,4);g.fill()}
   const cx=W-34,cy=A*.5;[2,1,0].forEach((k,i)=>{g.beginPath();const y=cy-40+i*40;g.moveTo(cx-16,y+(k===2?8:k===0?-8:0));g.lineTo(cx,y+(k===2?-8:k===0?8:0));g.lineTo(cx+16,y+(k===2?8:k===0?-8:0));g.lineWidth=7;g.strokeStyle=e.c===k?'#ffd94a':'#ffffff44';g.stroke()});
   if(ti){g.strokeStyle=`rgba(224,64,47,${.5+.5*Math.sin(t*20)})`;g.lineWidth=10;g.strokeRect(5,5,W-10,A-10)}}
  const fl=T-flash;if(fl<450){g.fillStyle=flc;g.globalAlpha=1-fl/450;g.fillRect(0,0,W,A);g.globalAlpha=1}}
 function movil(p){
  if(env||p.ok){const to=env&&env.v&&env.v.to,r=to?P3.acaba(E.d.s,to):null;return[espera('¡Tiempo!',r?(r.cap.length?(E.uno?'Habéis sacado ':'Has sacado ')+r.cap.length+(r.cap.length===1?' pez':' peces')+', '+r.pts+' puntos.':'Hoy no ha picado nada.')+' A ver quién se lleva el gigante.':'A ver los demás.'+(pend?'</p><p class="yendo">Enviando…':''),7),'psZ'+!!pend+E.k]}
  memoria();Meneo.solo();setTimeout(corre,0);const toc=!Meneo.puede()||Meneo.falla();
  if(!Meneo.va()&&!toc)return[`<div class="pdc1"><h2>Coge la caña</h2><p>A la pesca se juega moviendo el móvil, como una caña. Agárralo fuerte y no lo sueltes.</p><button class="btn big red" data-m="meneosi">Coger la caña</button></div>`,'psA'+E.k];
  const T=!Meneo.va();return[`<div class="psz ${T?'tq':''}" id="psz" ${T?'role="button" tabindex="0" aria-label="Lanzar, clavar y recoger"':''}><p class="pstx" id="pst" role="status"></p><canvas id="psc" aria-hidden="true"></canvas><p class="psp" id="psp"></p><p class="psm" id="psm"></p><div class="psf" id="psf" hidden></div></div>${T&&Meneo.puede()?'<button class="btn ghost" data-m="meneosi">Probar otra vez con el movimiento</button>':''}`,'psJ'+E.k+Meneo.n()]}
 /* sin sensores: mantener y soltar para lanzar, tocar para clavar, mantener o soltar para recoger */
 function abajo(){if(!toca1()||Meneo.va())return;memoria();avanza(pasoM());const f=yoP.e.f;if(f==='lanza')carga=performance.now();else if(f==='espera'||f==='pica'||f==='gespera'){haz('c');if(f!=='espera')haz('r',2)}else haz('r',2)}
 function arriba(){if(!toca1()||Meneo.va())return;avanza(pasoM());const f=yoP.e.f,c=carga;carga=0;if(f==='lanza'&&c){const G2=P3.GESTO;haz('l',Math.round(Math.max(0,Math.min(1,(performance.now()-c-G2.TOQUE_MIN)/(G2.TOQUE_MAX-G2.TOQUE_MIN)))*100))}else haz('r',0)}
 document.addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('#psz.tq'))||e.button>0)return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(x){}abajo()});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(e.target.closest&&e.target.closest('#psz.tq'))arriba()}));
 document.addEventListener('keydown',e=>{if(e.repeat||!$('psz')||![' ','Enter'].includes(e.key))return;e.preventDefault();abajo()});
 document.addEventListener('keyup',e=>{if(!$('psz')||![' ','Enter'].includes(e.key))return;e.preventDefault();arriba()});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#psz'))e.preventDefault()});
 /* con los sensores: cada fase escucha solo su gesto */
 addEventListener('DOMContentLoaded',()=>Meneo.apunta(ID,{t:['Agárralo como una caña','Echa la caña atrás y lánzala hacia delante. Cuando pique de verdad, tirón hacia arriba. Para recoger, sube la caña; si el pez tira, bájala.','Lanza la caña'],siempre:1,b:['Tu móvil es la caña','Coger la caña'],
  sigue(m){if(!toca1()||!yoP.e)return;const L=m.s.l[m.s.l.length-1];if(!L||L[0]===manoS.lt)return;manoS.lt=L[0];avanza(pasoM());const f=yoP.e.f,qu=f==='lanza'?'l':['espera','pica','gespera'].includes(f)?'c':f==='lucha'||f==='glucha'?'r':'';P3.siente(manoS,L[0],[L[1],L[2],L[3]],m.s.up,qu).forEach(x=>haz(x.q,x.v))},
  prueba(l,m){const L=m.s.l[m.s.l.length-1];if(!L||L[0]===pr.lt)return'';pr.lt=L[0];const g=[L[1],L[2],L[3]],a=P3.siente(pr.a,L[0],g,m.s.up,'l'),b=P3.siente(pr.b,L[0],g,m.s.up,'c');if(a.length){pr.b.ul=L[0];return a[0].v>66?'¡Lance largo!':a[0].v>33?'¡Buen lance!':'Lance cortito: más fuerte'}return b.length?'¡Clavado!':''}}));
 const pie=()=>{const r=(E.d.res||{})[(yo()||{}).id];if(!r)return'';const m=r.m;return`<p>${r.n?(E.uno?'Sacasteis ':'Sacaste ')+r.n+(r.n===1?' pez':' peces')+(m?'; la mejor pieza, '+conArt(m[0]).toLowerCase().replace(/^el /,'el ')+' de '+kg(m[1]):''):(E.uno?'No sacasteis nada':'No sacaste nada')}${E.d.gig===(yo()||{}).id?'. ¡Y el siluro abuelo, de '+E.d.gkg+' kg!':''}.</p>`};

 const PASOS=['Todos pescáis a la vez en el mismo lago. El móvil es la caña.','Echad la caña atrás y lanzadla hacia delante: cuanto más fuerte, más lejos, y lejos pican los grandes. Sin movimiento, mantened el dedo y soltad.','Notaréis toquecitos de mentira. Cuando pique de verdad, un tirón largo: clavad con un tirón hacia arriba. Ni antes ni tarde.','Para recoger, subid la caña cuando el pez descansa y bajadla cuando tira, o se rompe el hilo. Al final sale el siluro abuelo: se lo lleva quien mejor tire.'];
 JUEGOS.push({id:ID,min:2,seg:70,mas:6,grupo:'movil',moviles:'equipo',rondas:[1,1],isla:'todos',musica:'intriga',que:'Pescar con el móvil como caña',tono:['mueve','risa'],name:'La pesca',wl:['La','pesca'],color:'#2a6f96',
  pasos:[...PASOS,'Más turrones cuantos más puntos saquéis. Quien saque el gigante, 1 más.'],eqp:[...PASOS,'Cobra el equipo con más puntos: 5 turrones. Quien saque el gigante, 1 más.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.pesca=()=>dibu('<path d="M8 150q46-18 92 0t92 0v42H8Z" fill="#56a9c9" stroke-width="6"/><path d="M40 160 150 20" stroke="#7a4d2a" stroke-width="9"/><path d="M150 20q30 60 10 120" stroke="#fff6dc" stroke-width="3"/><circle cx="160" cy="146" r="11" fill="#c8281c" stroke-width="5"/><path d="M60 110q22-24 52-6-30 22-52 6Zm52-6 18-12v26Z" fill="#e0a43a" stroke-width="5"/><circle cx="74" cy="106" r="3" fill="#1b120c"/>');
 const J={directo:1,va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,corre1,haz,de:i=>(mira(),de(i)),yoP,CUENTA,dibujo};Fiesta.reg(ID,J);return J
})();
