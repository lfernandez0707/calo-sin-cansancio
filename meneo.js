/* ================= JUGAR MOVIENDO EL MÓVIL, COMO UN MANDO DE WII =================
   MeneoMotor son las cuentas, sin pantalla: recibe lo que miden los sensores y dice qué gesto ha sido (pruebas/meneo.cjs). Meneo lo enchufa a los juegos.
   La tele no se entera: cada gesto acaba en la misma función que el toque de siempre, así que en una partida se mezclan los dos modos.
   Da igual cómo se agarre el móvil, porque todo se mide respecto a la vertical:
     arriba  hacia dónde está el techo, visto desde el móvil. Sale de deviceorientation, que es igual en iPhone y Android
     giro    grados por segundo en cada eje del móvil (devicemotion.rotationRate: alpha es x, beta es y, gamma es z, comprobado en el código de Chrome y de Safari; en deviceorientation es otro orden)
     acel    aceleración con la gravedad dentro. En iPhone viene con el signo cambiado: por eso se compara antes con `arriba` */
const MeneoMotor=(()=>{
 const esc3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],largo=a=>Math.hypot(a[0],a[1],a[2]),uni=a=>{const l=largo(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],aju=(v,a,b)=>Math.max(a,Math.min(b,v)),GR=Math.PI/180;
 const deAngulos=(be,ga)=>[-Math.cos(be*GR)*Math.sin(ga*GR),Math.sin(be*GR),Math.cos(be*GR)*Math.cos(ga*GR)];
 const PALA=230,DESCANSO=360,LADO=.3,SUELTO=.17,REPITE=430,TIRON=6.5,TRAS=620;
 function crea(){
  const s={up:null,cero:null,l:[],pala:[-1e9,-1e9,-1e9],lado:0,rep:0,salto:-1e9,signo:0,lento:null};
  return{s,
   arriba(be,ga){s.up=deAngulos(be,ga);if(!s.cero)s.cero=s.up},
   /* la postura de ahora es «quieto y recto» */
   centra(){s.cero=s.up;s.lado=0},
   /* al agarrar la bola: hacia delante es hacia donde no mira la pantalla, en horizontal (quien pulsa mira el móvil). Si está tumbado no se sabe, y entonces nunca hay tiro hacia atrás */
   agarra(){const u=s.up,h=u?[-u[0]*u[2],-u[1]*u[2],1-u[2]*u[2]]:[0,0,0],l=largo(h);s.fw=l>.3?[-h[0]/l,-h[1]/l,-h[2]/l]:null;s.tf=0;s.ang=0;s.rol=0},
   /* una medida. Devuelve los gestos que hayan salido: {pala:1|0|null}: raquetazo desde la derecha, desde la izquierda o de arriba abajo; {gira:1|0}; {salta:1} */
   mide(t,giro,acel){const r=[],up=s.up||[0,1,0];
    /* lo de delante, visto desde el móvil, gira al revés que él; ad: a qué velocidad va la mano hacia delante (+) o hacia atrás (-) */
    let ad=0;if(giro&&s.fw){const dt=s.tf?Math.min(.05,(t-s.tf)/1000):0,o=giro.map(x=>x*GR),c=cruz(o,s.fw);let f=s.fw.map((x,i)=>x-c[i]*dt);const k=esc3(f,up);f=uni(f.map((x,i)=>x-k*up[i]));s.fw=f;ad=esc3(giro,cruz(f,up))}
    /* la postura del brazo, solo para verla en la tele: grados hacia delante y de muñeca, sumando el giro y volviendo poco a poco a cero para que no se desvíe */if(giro&&s.tf&&s.ang!==undefined){const dt=Math.min(.05,(t-s.tf)/1000),k=1-dt*1.2;s.ang=aju((s.ang+(s.fw?ad:giro[0])*dt)*k,-120,120);s.rol=aju((s.rol+(s.fw?esc3(giro,s.fw):giro[1])*dt)*k,-90,90)}if(giro)s.tf=t;
    if(giro){const v=esc3(giro,up),w=largo(giro),su=(giro[0]*up[2]-giro[2]*up[0])/Math.sqrt(Math.max(.04,1-up[1]*up[1]))/* grados por segundo que sube la punta */;/* [5]: la punta que sube (pádel); [6]: la mano hacia delante (bolos) */s.l.push([t,...giro,v,su,ad]);while(s.l.length&&t-s.l[0][0]>1500)s.l.shift();
     /* cada sentido descansa por su cuenta: si no, cargar el brazo hacia atrás taparía el golpe bueno */const q=Math.abs(v)>PALA?v>0?1:0:w>PALA*1.7?2:-1;
     /* de arriba abajo o de abajo arriba: mientras gire hacia el mismo lado es el mismo golpe (aunque la punta pase por abajo); si da la vuelta, es otro. Así subir el brazo no tapa el remate, ni bajarlo, el globo */
     if(q===2){const mismo=s.gv&&esc3(giro,s.gv)>0&&t-s.pala[2]<DESCANSO;s.gv=giro;if(mismo)s.pala[2]=Math.max(s.pala[2],t-DESCANSO+120);else if(t-Math.max(s.pala[0],s.pala[1])>DESCANSO){s.pala[2]=t;r.push({pala:null,f:w})}}
     else if(q>=0&&t-s.pala[q]>DESCANSO){s.pala[q]=t;r.push({pala:q,f:w})}else if(q>=0&&t-s.pala[q]<DESCANSO)s.pala[q]=Math.max(s.pala[q],t-DESCANSO+120)}
    if(s.up&&s.cero){const x=this.inclina()[0];if(Math.abs(x)<SUELTO)s.lado=0;else if(Math.abs(x)>LADO){const q=Math.sign(x);if(q!==s.lado||t-s.rep>REPITE){s.lado=q;s.rep=t;r.push({gira:q>0?1:0})}}}
    if(acel&&s.up){/* el signo, de la media lenta, que es la gravedad */s.lento=s.lento?s.lento.map((v,i)=>v+(acel[i]-v)*.05):[...acel];const m=esc3(s.lento,s.up);if(Math.abs(m)>4)s.signo=Math.sign(m);if(s.signo&&esc3(acel,s.up)*s.signo-9.81>TIRON&&t-s.salto>TRAS){s.salto=t;r.push({salta:1})}}
    return r},
   /* el raquetazo que se disparó en t, visto un momento después: {f: el pico, en grados por segundo; g: 1 desde la derecha, 0 desde la izquierda, null de arriba abajo o de abajo arriba; p: cuánto ha subido la punta} */
   raquetazo(t,g){let w=0,v=0,su=0,pi=null;s.l.forEach(m=>{if(m[0]<t-30||m[0]>t+140)return;const q=Math.hypot(m[1],m[2],m[3]);if(q>w){w=q;v=m[4];pi=m}});const alto=Math.abs(v)<w*.5;
    /* cuánto ha subido la punta en el golpe, en grados: solo mientras gira hacia el mismo lado que en el pico, para que no cuente lo que se cargó antes */if(pi)s.l.forEach((m,i)=>{if(i&&m[0]>=t-200&&m[0]<=t+140&&m[1]*pi[1]+m[2]*pi[2]+m[3]*pi[3]>0)su+=(m[5]||0)*Math.min(.05,(m[0]-s.l[i-1][0])/1000)});
    /* p: grados que ha subido la punta en el golpe. El pádel decide con eso si es un globo */return{f:Math.round(w),g:alto?null:g===null?v>0?1:0:g,p:Math.round(su)}},
   /* cuánto se inclina respecto a la postura de partida: [a la derecha, hacia delante], en senos. Vale con el móvil de pie, tumbado o apaisado */
   inclina(){const u=s.up,c=s.cero;if(!u||!c)return[0,0];let d=cruz(c,[0,0,1]);d=largo(d)<.35?[1,0,0]:uni(d);const de=uni(cruz(c,d));/* hacia delante, en horizontal */return[-(esc3(u,d)-esc3(c,d)),-(esc3(u,de)-esc3(c,de))]},
   /* el balanceo del brazo que acaba en t: {pico: grados por segundo, gira: grados a la izquierda (+), rosca: grados de muñeca en el sentido del reloj (+)} */
   tiro(t,desde=-1e9){
    /* casi nadie suelta justo a tiempo: si el brazo ya se había parado, se mira el último balanceo de verdad de los 1,2 segundos anteriores */
    const fu=m=>Math.hypot(m[1],m[2],m[3]),de=(a,b)=>s.l.filter(m=>m[0]>=Math.max(a,desde)&&m[0]<=b),max=l=>l.reduce((a,m)=>Math.max(a,fu(m)),0),an=de(t-1200,t),tope=max(an);if(tope>60&&max(de(t-180,t))<tope*.3){const u=an.filter(m=>fu(m)>=tope*.45).pop();if(u)t=Math.min(t,u[0]+60)}
    const l=de(t-420,t);let pico=0,gira=0,rosca=0;l.forEach((m,i)=>{const w=Math.hypot(m[1],m[2],m[3]);pico=Math.max(pico,w);const dt=i?Math.min(.05,(m[0]-l[i-1][0])/1000):0;if(t-m[0]<260){gira+=m[4]*dt;rosca+=m[2]*dt}});
    /* hacia atrás: al soltar, la mano iba deprisa hacia atrás (casi tanto como el pico). Un tiro normal se suelta yendo hacia delante */const u=l.filter(m=>t-m[0]<110),ad=u.length?u.reduce((a,m)=>a+(m[6]||0),0)/u.length:0;
    return{pico,gira,rosca,atras:pico>150&&ad<-pico*.55?1:0}}}}
 /* del balanceo al tiro de los bolos {a,f,e} y a la fuerza del minigolf; nada si apenas se ha movido */
 const bolos=q=>q.pico<110?null:{...q.atras?{atras:1}:{},a:aju(Math.abs(q.gira)<9?0:-(q.gira-Math.sign(q.gira)*9)*GR*.16,-.1,.1),f:aju((q.pico-130)/560,.04,1),e:aju(Math.abs(q.rosca)<22?0:(q.rosca-Math.sign(q.rosca)*22)/80,-1,1)},golf=q=>q.pico<26?null:aju((q.pico-16)/520,.05,1);
 return{crea,bolos,golf,deAngulos}})();
if(typeof module!=='undefined')module.exports=MeneoMotor;

if(typeof document!=='undefined')window.Meneo=(()=>{
 const J={padel:['Agárralo como una pala','Da el raquetazo cuando te llegue la bola. Da igual el lado: si le das pronto va a la izquierda, y si le das tarde, a la derecha. De abajo arriba, con la punta al techo, es un globo.','Da un raquetazo'],maquina:['Agárralo como una pala','Da el raquetazo cuando llegue la bola, desde el lado por el que viene.','Da un raquetazo'],trineo:['Agárralo con las dos manos','Inclínalo a los lados para cambiar de carril y da un tirón hacia arriba para saltar.','Inclínalo o da un tirón'],
  bolos:['Agárralo como una bola','Mantén pulsado el botón, balancea el brazo y suelta al lanzar.','Balancea el brazo'],golf:['Agárralo como un palo','Apunta en la pantalla. Después mantén pulsado, da el golpe y suelta.','Balancea el brazo'],vasos:['Agárralo con la pantalla a la vista','Inclínalo a los lados para elegir vaso y da un tirón hacia arriba para levantarlo.','Inclínalo o da un tirón']};
 /* un juego nuevo se enchufa solo, desde su archivo: Meneo.apunta(id,{t:[cómo se agarra, qué se hace, qué probar], siempre: se juega siempre así, como el pádel, b:[título, botón] para pedir permiso,
    gesto(q,m): un gesto suelto (lo que devuelve `mide`), sigue(m): en cada medida, con m.inclina() y m.s.up, y prueba(l,m): qué decir en el cartel al probarlo, o ''}) */
 const X={padel:{siempre:1,b:['Tu móvil es la pala','Coger la pala'],sigue:m=>Padel.postura(m)}},apunta=(id,o)=>{J[id]=o.t;X[id]=o},siempre=g=>!!(X[g]&&X[g].siempre);
 let on=false,ult=0,pide=false,roto=false/* no hay sensores o no ha dado permiso */,prest=false/* puesto por el pádel a quien prefiere tocar */,m=MeneoMotor.crea(),coge=null,visto='',cuM=0;const hay=typeof DeviceMotionEvent!=='undefined'&&typeof DeviceOrientationEvent!=='undefined',tactil=()=>matchMedia('(pointer:coarse)').matches||/[?&]meneo=si/.test(location.search);
 const puede=()=>hay&&isSecureContext!==false&&tactil(),va=()=>on,mio=g=>on&&!!(M&&E&&E.juego===g&&E.fase==='jugar'&&M.dentro&&!env&&yo()&&!yo().ok&&!E.pau);
 const grados=e=>{if(e.beta===null||e.gamma===null||e.beta===undefined)return;m.arriba(e.beta,e.gamma)};
 function mueve(e){
  const r=e.rotationRate,a=e.accelerationIncludingGravity,g=r&&r.alpha!==null&&r.alpha!==undefined?[r.alpha,r.beta,r.gamma]:null;if(!g&&!(a&&a.x!==null))return;ult=Date.now();
  const l=m.mide(performance.now(),g,a&&a.x!==null?[a.x,a.y,a.z]:null);if(!E||!M||!M.dentro)return;
  /* la mano viva: con la bola agarrada, la tele ve el brazo */if(coge&&coge.g==='bolos'&&typeof Bolos!=='undefined'&&Bolos.postura)Bolos.postura(m.s.ang||0,m.s.rol||0);
  /* mientras se mantiene pulsado, el botón se llena con la fuerza del balanceo: así se nota antes de soltar */if(coge&&g){const w=Math.hypot(...g);coge.p=Math.max(coge.p||0,w);coge.b.style.setProperty('--f',Math.max(0,Math.min(1,coge.g==='golf'?(coge.p-16)/520:(coge.p-130)/560)).toFixed(2))}
  if(E.fase==='cartel'&&J[E.juego]){const x=X[E.juego];if(x&&x.prueba)canta(x.prueba(l,m));else if(l.length)probado(l)}
  {const x=X[E.juego];if(x&&mio(E.juego)){if(x.gesto)for(const q of l)x.gesto(q,m);if(x.sigue)x.sigue(m)}}
  for(const q of l){if('pala'in q&&mio('padel')&&Padel.menea)raqueta(q.pala);if('pala'in q&&mio('maquina'))Maquina.menea(q.pala);if('gira'in q&&mio('trineo'))Trineo.toca(q.gira);if(q.salta&&mio('trineo'))Trineo.toca(2);if('gira'in q&&mio('vasos'))Vasos.gira(q.gira);if(q.salta&&mio('vasos'))Vasos.levanta()}}
 /* en el pádel cuenta la fuerza: el gesto salta al empezar, y el pico llega unas centésimas después. A la tele se le avisa ya, para que el muñeco se mueva a la vez */
 const raqueta=g=>{const t=performance.now(),de=m;Padel.empieza(g);setTimeout(()=>{if(mio('padel'))Padel.menea({...de.raquetazo(t,g),hace:performance.now()-t})},75)};
 /* en el cartel se puede probar antes de empezar */
 function probado(l){const e=$('mnp'),g=E.juego;if(!e)return;const q=l[0],t=g==='trineo'||g==='vasos'?q.salta?g==='vasos'?'¡Arriba!':'¡Salto!':'gira'in q?q.gira?'A la derecha':'A la izquierda':'':'pala'in q?g==='maquina'&&q.pala!==null?q.pala?'¡Golpe desde la derecha!':'¡Golpe desde la izquierda!':'¡Muy bien!':'';canta(t)}
 let dijo='',cuando=0;function canta(t){const e=$('mnp');if(!e||!t||t===dijo&&Date.now()-cuando<700)return;dijo=t;cuando=Date.now();{e.textContent=t;e.classList.remove('ya');void e.offsetWidth;e.classList.add('ya');vibra(30)}}
 async function permiso(){/* solo el iPhone lo pide, y tiene que ser al tocar algo */
  for(const C of[DeviceMotionEvent,DeviceOrientationEvent])if(typeof C.requestPermission==='function'&&await C.requestPermission()!=='granted')return false;return true}
 function enchufa(){m=MeneoMotor.crea();addEventListener('devicemotion',mueve);addEventListener('deviceorientation',grados);on=true;roto=false;ult=0;if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(()=>{});
  setTimeout(()=>{if(on&&!ult){suelta();roto=true;memo('meneo','');toast('Este móvil no deja usar el movimiento. Se juega tocando');pintarM()}},1500)}
 function suelta(){on=false;coge=null;removeEventListener('devicemotion',mueve);removeEventListener('deviceorientation',grados)}
 async function pon(v){
  if(!v){suelta();memo('meneo','no');pintarM();return}if(pide)return;pide=true;let ok=false;try{ok=await permiso()}catch(e){}pide=false;
  if(!ok){roto=true;pintarM();toast('El móvil no ha dado permiso. En el iPhone, cierra la página y ábrela otra vez');return}memo('meneo','si');prest=false;enchufa();pintarM()}
 /* al pádel se juega siempre así: donde no hace falta tocar nada para dar permiso, se enciende solo. A quien prefiere tocar se le quita al acabar */
 let tanteo=false;
 async function solo(){if(on||roto||pide||!puede())return;const da=()=>{if(on||roto)return;prest=memo('meneo')!=='si';enchufa();pintarM()};
  if(typeof DeviceMotionEvent.requestPermission!=='function'){setTimeout(da,0);return}
  /* los Chrome nuevos también tienen requestPermission, pero contestan que sí sin preguntar. El iPhone, sin un toque, se niega: entonces sale el botón */if(tanteo)return;tanteo=true;try{if(await permiso())da()}catch(e){}}
 /* quien ya lo usaba: en Android vuelve solo; en el iPhone, al primer toque, porque el permiso se pierde al cerrar la página */
 function recuerda(){if(!puede()||memo('meneo')!=='si')return;if(typeof DeviceMotionEvent.requestPermission!=='function'){enchufa();return}
  document.addEventListener('click',async()=>{if(on)return;try{if(await permiso()){enchufa();if(E&&M&&M.dentro)pintarM()}}catch(e){}},{once:true,capture:true})}
 const boton=()=>!puede()?'':`<button class="btn ghost" data-m="${on?'meneono':'meneosi'}">${on?'Prefiero tocar la pantalla':'Jugar moviendo el móvil'}</button>`;
 /* el gesto, en un dibujo que se mueve: se entiende antes que leyendo. Un juego nuevo dice el suyo en su `apunta`, con g */
 const GES={bolos:'bola',golf:'palo',padel:'pala',trineo:'inclina',vasos:'inclina',helados:'inclina',pesca:'cana',duelo:'pistola',ninja:'espada',fantasmas:'linterna'};
 const demo=g=>{const q=X[g]&&X[g].g||GES[g];return !q||!J[g]?'':`<div class="gsd gs-${q}" aria-hidden="true"><svg viewBox="0 0 160 160"><g class="gsm"><path class="gsl" d="M80 34 42-20h76Z"/><path class="gsr" d="M34 52A62 62 0 0 1 126 52"/><rect x="58" y="34" width="44" height="82" rx="9"/><rect class="gsp" x="63" y="42" width="34" height="62" rx="3"/><path class="gsh" d="M50 92c0-9 10-12 14-5l4 6h28c6 0 9 4 9 9l-3 26c-1 9-7 15-16 15H74c-7 0-13-4-16-10l-7-22c-2-6-1-12-1-19Z"/><path class="gsn" d="M99 96h9M98 108h9M96 120h8"/></g></svg></div>`};
 const cartel=g=>{if(siempre(g))solo();else if(prest){prest=false;suelta()}return !J[g]||!puede()?'':on?`<div class="mn"><b>${J[g][0]}</b><p>${J[g][1]}</p><p class="mnp" id="mnp" role="status">Pruébalo ahora: ${J[g][2].toLowerCase()}</p><small>Agárralo fuerte y deja sitio alrededor.</small>${siempre(g)?'':boton()}</div>`:`<div class="mn"><b>${X[g]&&X[g].b?X[g].b[0]:'¿Lo usas como mando?'}</b><p>${J[g][1]}</p><button class="btn big red" data-m="meneosi">${X[g]&&X[g].b?X[g].b[1]:'Jugar moviendo el móvil'}</button></div>`};
 /* mantener pulsado, balancear y soltar: bolos y minigolf */
 const agarra=(g,t)=>`<button type="button" class="btn big red mna" data-mna="${g}">${t}</button>`;
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-mna]');if(!b||!on||e.isPrimary===false)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}coge={g:b.dataset.mna,t:performance.now(),b,p:0};if(coge.g==='bolos')m.agarra();b.style.setProperty('--f',0);b.classList.add('da');vibra(15)});
 const deja=e=>{const c=coge;if(!c)return;coge=null;c.b.classList.remove('da');if(e.type==='pointercancel'||!mio(c.g))return;const q=m.tiro(performance.now(),c.t);if(!(c.g==='bolos'?Bolos.lanza(MeneoMotor.bolos(q)):Golf.lanza(MeneoMotor.golf(q))))toast('Muy flojo: balancea el brazo y suelta')};
 document.addEventListener('pointerup',deja);document.addEventListener('pointercancel',deja);
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-mna]'))e.preventDefault()});
 Object.assign(ACM,{meneosi:()=>pon(true),meneono:()=>pon(false),meneoc:()=>{m.centra();vibra(20)}});
 /* al empezar a jugar, la postura de ese momento es la recta */
 const empieza=()=>{const k=E.k+E.juego;if(k!==visto){visto=k;m.centra()}};
 addEventListener('DOMContentLoaded',recuerda);
 return{apunta,va,puede,demo,falla:()=>roto,solo,pon,cartel,boton,agarra,empieza,centra:()=>m.centra(),n:()=>on?'M':roto?'T':''}})();
