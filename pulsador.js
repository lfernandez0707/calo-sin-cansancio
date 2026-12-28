/* ================= EL PULSADOR: suena algo o sale una pista, y contesta de viva voz quien pulse antes =================
   Lo que se adivina está en pulsador-datos.js. Una ronda es una tanda de cuatro cosas del mismo tipo, y al final cobran por orden de aciertos.
   No hay fases nuevas: todo pasa en «jugar», y manda G.d.paso: listo (atentos) → suena → pulsado (cinco segundos para decirlo) →
   suena otra vez para los demás, si no era → sabido (sale la respuesta) → la siguiente. G.d.v sube en cada paso: lo que llega de otro no vale.
   La respuesta vive en G.pul, solo en la tele. Al móvil que administra le llega cifrada y solo si la pide.
   Gana quien pulsa antes, no quien tiene mejor red: cada móvil dice cuánto tardó desde que le llegó «ya», y la tele espera un poco antes de
   decidir. Sin árbitro (G.cfg.arb=0, lo normal), quien pulsa elige en su móvil entre cuatro: G.d.ops, sin decir cuál es; corrige la tele.
   Con árbitro se dice en voz alta y lo juzga quien administra. Lo que diga no puede bajar más de TOPE de lo que ha tardado en llegar. */
const Pulsador=(()=>{
 const TANDA=4,ESPERA=250,TOPE=800,SEG=5,ELIGE=14,ELIGE_ROSCO=9,/* en el rosco son cuatro palabras sueltas; en lo demás, cuatro títulos que hay que leer */GRACIA=3000,PREMIO=[4,2,1],CLAVE='calo-pulsador';
 const TIPO={cancion:['¿Qué canción es?','Suena un trozo de una canción',32],peli:['¿Qué película es?','Una película contada a nuestra manera',26],refran:['Acaba el refrán','El principio de un refrán',20],rosco:['El rosco','Una definición por letra',12],quien:['¿Quién es?','Tres pistas, de la más difícil a la más fácil',34],suena:['¿Qué suena?','Un ruido',22]};
 /* El rosco se juega con este mismo pulsador, salvo que se elija el de dos bandos (G.cfg.rosco). Una letra es una cosa de la tanda */
 const ros=()=>G.juego==='rosco',conRosco=()=>!G.cfg.rosco||sinArb();/* el de dos bandos necesita juez */
 const va=()=>!!G&&(G.juego==='pulsador'||ros()&&conRosco())&&!G.desem,jugando=()=>va()&&G.fase==='jugar'&&!!G.pul,en=s=>jugando()&&G.d.paso===s;

 /* ================= LO QUE SUENA, solo en la tele ================= */
 let voz=null;/* {fin():segundos que lleva sonando} */
 function calla(){if(!voz)return 0;const v=voz;voz=null;try{return v.fin()}catch(e){return 0}}
 const NOTA={C:60,D:62,E:64,F:65,G:67,A:69,B:71};
 function notas(m){let t=0;return[...m.matchAll(/([\^_]?)([A-Ga-gz])([,']?)(\d+)/g)].map(([,a,l,o,d])=>{const x={t,d:+d,n:l==='z'?0:NOTA[l.toUpperCase()]+(l>'Z'?12:0)+(o===','?-12:o==="'"?12:0)+(a==='^'?1:a==='_'?-1:0)};t+=+d;return x})}
 function toca(x,desde){/* una caja de música: nota clara, su octava y un bajo suave */
  const a=A();if(!a||S.muted)return null;const l=notas(x.m),s=x.s,largo=l.reduce((q,n)=>q+n.d,0)*s+1.2,g=a.createGain(),t0=a.currentTime+.06,os=[];g.gain.value=1;g.connect(a.efectos);
  for(let v=Math.floor(desde/largo);v*largo<desde+45;v++)for(const n of l){const t=v*largo+n.t*s-desde,d=n.d*s;if(!n.n||t<-.02)continue;
   for(const[k,tipo,vol]of[[0,'triangle',.34],[12,'sine',.08],[-12,'sine',.1]]){const o=a.createOscillator(),e=a.createGain(),i=Math.max(0,t)+t0,f=i+Math.max(.09,d*.94);o.type=tipo;o.frequency.value=440*2**((n.n+k-69)/12);
    e.gain.setValueAtTime(0,i);e.gain.linearRampToValueAtTime(vol,i+.012);e.gain.exponentialRampToValueAtTime(vol*.35,f-.03);e.gain.linearRampToValueAtTime(0,f);o.connect(e).connect(g);o.start(i);o.stop(f+.02);os.push(o)}}
  return{fin(){const q=a.currentTime-t0;g.gain.setTargetAtTime(0,a.currentTime,.02);setTimeout(()=>{os.forEach(o=>{try{o.stop()}catch(e){}});g.disconnect()},160);return Math.max(0,desde+q)}}}
 function ruido(x){/* grabaciones de sonidos/efectos, en bucle con un respiro */
  if(S.muted)return null;let k=0,t=0,vivo=true,a=null;const pon=()=>{if(!vivo)return;a=new Audio('sonidos/efectos/'+x.e[k%x.e.length]+'.mp3');a.volume=Math.min(1,.8*fuerza(S.ve));const p=a.play();if(p)p.catch(()=>{});k++;t=setTimeout(pon,x.c*1000+(k%x.e.length?0:900))};pon();
  return{fin(){vivo=false;clearTimeout(t);if(a)a.pause();return 0}}}
 function propia(k,desde){/* las canciones guardadas en esta tele (musica.js) */
  const o=AU[k];if(!o||S.muted)return null;clearInterval(o.iv);const a=o.a;a.muted=false;a.volume=Math.min(1,.8*fuerza(Math.max(S.ve??.8,S.vm??0)));/* es la pregunta: se oye aunque la música de ambiente esté quitada */try{a.currentTime=desde}catch(e){}const p=a.play();if(p)p.catch(()=>{});
  return{fin(){const t=a.currentTime;a.pause();return t}}}
 /* las cantadas (pulsador-canciones.js): el fragmento que ofrece Apple, tal cual, desde sus servidores. Se bajan al empezar la tanda; la que no carga se cambia por otra */
 const CARGA={},rota=x=>!!(x.u&&CARGA[x.u]&&CARGA[x.u].mal),lista0=x=>!!(x.u&&CARGA[x.u]&&CARGA[x.u].a.readyState>2);
 function baja(x){if(!x.u||CARGA[x.u]&&!CARGA[x.u].mal)return;const a=new Audio(),o=CARGA[x.u]={a,mal:0};a.preload='auto';a.loop=true;a.onerror=()=>{o.mal=1};a.src='https://audio-ssl.itunes.apple.com/itunes-assets/'+x.u;a.load()}
 function cantada(x,desde){baja(x);if(S.muted)return null;const a=CARGA[x.u].a;a.volume=Math.min(1,.9*fuerza(Math.max(S.ve??.8,S.vm??0)));try{a.currentTime=desde}catch(e){}const p=a.play();if(p)p.catch(()=>{});return{fin(){const t=a.currentTime;a.pause();return t}}}
 /* antes de sonar: si no ha cargado, una de las de reserva; y sin conexión, una melodía de las nuestras */
 function vale(x){if(!x.u||lista0(x))return x;const P=G.pul,i=(P.res||[]).findIndex(lista0);if(i>=0)return P.res.splice(i,1)[0];if(!rota(x)&&navigator.onLine)return x;return mezcla(PULSA.cancion.filter(m=>!P.l.includes(m)))[0]}
 function suena(){calla();const P=G.pul,x=P.x;if(x.u)voz=cantada(x,P.pos||0);else if(x.au)voz=propia(x.au,P.pos||0);else if(x.m)voz=toca(x,P.pos||0);else if(x.e)voz=ruido(x)}
 const corta=()=>{const oye=!!voz,t=calla();if(oye)G.pul.pos=t};

 /* ================= TELE: la tanda ================= */
 const bando=p=>porEquipos()?'e'+p.e:p.id;
 const todos0=()=>porEquipos()?equipos().map(e=>({id:'e'+e.i,n:e.n,c:e.c,js:e.js})):lista().map(p=>({id:p.id,n:p.n,c:p.c,js:[p]}));
 const bandos=()=>G.d.du?todos0().filter(b=>G.d.du.includes(b.id)):todos0();/* du: los dos del duelo, en la isla */
 const suyo=id=>bandos().find(b=>b.id===id);
 const pueden=()=>bandos().filter(b=>!(G.d.no||[]).includes(b.id));
 const mezcla=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 let mem=null;const leeU=()=>{if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(CLAVE))}catch(e){}return mem=Array.isArray(mem)?mem:[]};
 function coge(t,n){/* sin repetir en esta tele hasta gastarlas */
  const u=leeU(),D=t==='cancion'?CANTADAS:PULSA[t];let l=D.filter(x=>!u.includes(x.r));if(l.length<n){const ya=l,s=D.map(x=>x.r);mem=u.filter(r=>!s.includes(r));l=[...ya,...mezcla(D.filter(x=>!ya.includes(x)))].slice(0,Math.max(n,ya.length))}
  l=mezcla(l).slice(0,n);mem=[...leeU(),...l.map(x=>x.r)];try{localStorage.setItem(CLAVE,JSON.stringify(mem))}catch(e){}return l}
 /* de las canciones guardadas en la tele no se sabe el título, salvo que lo diga el archivo: las demás no salen */
 function privadas(){return Object.keys(AU).filter(k=>PISTAS[k]).map(k=>({au:k,r:String(AU[k].n||'').replace(/\.\w+$/,'').replace(/[_-]+/g,' ').trim()})).filter(x=>x.r.length>3&&/[a-záéíóúñ]{3}/i.test(x.r)&&!/^(intro|tensi|suspens|ambient|track|pista|audio|grabaci|recording|whatsapp|aud |ptt)/i.test(x.r))}
 function tipo(){/* la primera, de canciones; luego, un tipo que no haya salido en este juego */
  const c=G.hechos.length+'-'+G.codigo,h=G.pult&&G.pult.c===c?G.pult:G.pult={c,l:[]};const T=Object.keys(PULSA);let l=T.filter(t=>!h.l.includes(t));if(!l.length){h.l=[];l=T}
  const t=!h.l.length?'cancion':mezcla(l)[0];h.l.push(t);return t}
 /* el rosco: todas las letras; en los duelos de la isla, nueve de las corrientes. La definición, de rosco.js */
 const letra=(l,no)=>{const x=Rosco.definicion(l,false,no);return{l,c:x.c,q:x.q,r:x.s[0].replace(/^./,c=>c.toUpperCase()),o:x.s.slice(1).join(', ')}};
 function planteaRosco(){
  calla();G.it=null;G.ros=null;G.hasta=0;G.tot=0;const g=Isla.grupos(),L=[...Rosco.LETRAS],ls=g?mezcla(L.filter(x=>!'KÑWXY'.includes(x))).slice(0,9).sort((a,b)=>L.indexOf(a)-L.indexOf(b)):L,no=[];
  G.pul={l:ls.map(l=>{const x=letra(l,no);no.push(x.q);return x}),x:null,pos:0,q:0,c:{},t:0,queda:0};
  G.d={paso:'listo',v:0,n:-1,de:ls.length,ls:ls.join(''),tipo:'rosco',tit:TIPO.rosco[0],ac:{},hist:[],no:[],...(g?{du:g.map(x=>bando(G.j[x.ids[0]]))}:{})};music(null);siguiente(3600);if(G.final){sello('¡Turrones dobles!');fanfare()}}
 /* «cambiar»: otra definición de la misma letra, y se empieza de nuevo */
 function cambia(){if(!jugando()||!ros())return false;if(en('sabido'))return true;const P=G.pul,n=G.d.n;P.l[n]=letra(P.l[n].l,P.l.map(x=>x.q));G.d.n=n-1;P.c={};siguiente(1200);return true}
 function plantea(){
  if(ros()){planteaRosco();return}
  calla();G.it=null;G.hasta=0;G.tot=0;const t=tipo(),l=coge(t,TANDA);let res=[];if(t==='cancion'){Object.keys(CARGA).forEach(u=>{CARGA[u].a.pause();delete CARGA[u]});res=mezcla(CANTADAS.filter(x=>!leeU().includes(x.r)&&!l.includes(x))).slice(0,2);[...l,...res].forEach(baja);const p=mezcla(privadas())[0];if(p)l[1+Math.floor(Math.random()*(TANDA-1))]=p}
  G.pul={l,res,x:null,pos:0,q:0,c:{},t:0,queda:0};G.d={paso:'listo',v:0,n:-1,de:l.length,tipo:t,tit:TIPO[t][0],ac:{},hist:[],no:[]};music(null);siguiente(3600);if(G.final){sello('¡Turrones dobles!');fanfare()}}
 const pon=o=>{Object.assign(G.d,o,{v:G.d.v+1});pintar();emitir()};
 const limpia={tu:'',tn:'',tc:'',quien:'',sol:'',tarde:0,gana:'',ver:'',ops:null,qp:'',rms:-1,por:-1,pn:''};
 function siguiente(ms){const P=G.pul,n=G.d.n+1;if(n>=P.l.length){paga();return}
  P.x=P.l[n];P.pos=0;P.c={};P.q=ms||(ros()?700:2200+Math.random()*1600);P.queda=0;G.hasta=0;const x=P.x;G.d.no=[];if(ros())G.d.pi=(x.c?'Contiene la ':'Empieza por ')+x.l;if(fase0())pon({...limpia,dijo:'',paso:'listo',n,q:'',pis:[]});else{Object.assign(G.d,limpia,{dijo:'',n,v:G.d.v+1,q:'',pis:[]});fase('jugar')}}
 const fase0=()=>G.fase==='jugar'&&G.d.n>=0;
 const segundos=()=>Math.round(TIPO[G.d.tipo][2]*RITMO[G.cfg.ritmo].x);
 function ya(){const P=G.pul;if(!P.queda&&!P.pos&&G.d.tipo==='cancion')P.x=P.l[G.d.n]=vale(P.x);const x=P.x,s=P.queda?Math.max(9,P.queda):segundos();P.c={};P.t=Date.now();P.q=0;G.tot=segundos();G.hasta=Date.now()+s*1000;music(null);
  const l=Array.isArray(x.q)?x.q:null;pon({...limpia,dijo:'',paso:'suena',q:l?'':x.q||'',pis:l?l.slice(0,Math.max(1,G.d.pis.length)):[],oye:x.u||x.m||x.au||x.e?1:0});suena()}
 /* a quién se le da: el que menos tardó. m: {id,ms} */
 function oye(m){
  if(!jugando()||m.k!==G.k)return;const p=G.j[m.id]||G.con[m.id]&&G.j[G.con[m.id].a];if(!p||G.d.du&&m.a==='pulsa'&&!suyo(bando(p)))return;(G.con[m.id]||p).visto=Date.now();
  if(m.a==='pulsa'){if(m.v===G.d.v&&en('suena'))entra(p,+m.ms,m.id);return}
  if(m.a==='elige'){if(m.v===G.d.v&&en('pulsado')&&G.d.ops&&m.id===G.d.qp&&typeof m.x==='string'&&G.d.ops.includes(m.x))m.x===G.pul.x.r?acierta():falla(m.x);return}
  if(m.id!==capitan()||G.d.ops||sinArb()&&m.a==='resp')return;
  if(m.a==='resp')contesta(m);else if(m.v!==G.d.v)return;else if(m.a==='si')acierta();else if(m.a==='no')falla();else if(m.a==='sig')avanza()}
 function entra(p,ms,id){
  const b=bando(p),P=G.pul,ha=Date.now()-P.t;if((G.d.no||[]).includes(b))return;ms=ms>=0?ms:ha;ms=Math.max(0,ha-TOPE,Math.min(ms,ha));
  const primero=!Object.keys(P.c).length;if(P.c[b]===undefined||ms<P.c[b].ms)P.c[b]={ms,p:p.id,m:id||''};if(primero){corta();P.q=ESPERA;setTimeout(reloj1,ESPERA+5)}}
 function decide(){const P=G.pul,l=Object.keys(P.c).filter(b=>suyo(b)).sort((a,b)=>P.c[a].ms-P.c[b].ms);if(!l.length){P.c={};P.q=0;suena();return}
  const b=suyo(l[0]),c=P.c[l[0]],p=G.j[c.p]||b.js[0],de=p.g&&p.g.find(m=>m.t===c.m),P0=P.c;P.c={};P.q=0;P.queda=quedan();const ops=sinArb()&&c.m?opciones4():null;G.tot=ops?ros()?ELIGE_ROSCO:ELIGE:SEG;G.hasta=Date.now()+G.tot*1000;
  const s2=l[1]&&P0[l[1]];/* lo rápido que ha sido y por cuánto ha ganado: se ve en la tele */
  pon({paso:'pulsado',tu:b.id,tn:b.n,tc:b.c,quien:porEquipos()?p.n:de&&p.g.length>1?de.n:'',cara:p.id,ver:'',ops,qp:ops?c.m:'',rms:Math.round(c.ms),por:s2?Math.round(s2.ms-c.ms):-1,pn:s2?(suyo(l[1])||{}).n||'':''});golpe()}
 /* la buena y tres del mismo tipo, mezcladas */
 function opciones4(){const x=G.pul.x,T=G.d.tipo,l=ros()?Rosco.parecidas(x):mezcla((x.u||x.au?CANTADAS:PULSA[T]).map(o=>o.r).filter(r=>r!==x.r));return mezcla([x.r,...l.slice(0,3)])}
 const golpe=()=>{if(S.muted)return;tone(196,.5,'square',.16);tone(98,.6,'sawtooth',.14);hit(0,.5,.12,900)};
 function acierta(){if(!en('pulsado'))return;const d=G.d,b=d.tu;G.hasta=0;d.ac[b]=(d.ac[b]||0)+1;d.hist.push({s:G.pul.x.r,b,n:d.tn,c:d.tc});acaba({gana:b});if(ros())ding();else{fanfare();sello('¡Sí!');papelillos(70)}}
 function falla(dijo){if(!en('pulsado'))return;G.hasta=0;const d=G.d;d.no=[...(d.no||[]),d.tu];buzz();if(!pueden().length||d.ver)nadie();else{sello('¡Rebote!');G.pul.q=typeof dijo==='string'?1900:700;pon({...limpia,paso:'listo',re:1,dijo:typeof dijo==='string'?dijo:''})}}
 function nadie(){const d=G.d;G.hasta=0;corta();d.hist.push({s:G.pul.x.r,b:'',n:'',c:''});acaba({gana:''})}
 function acaba(o){const x=G.pul.x;corta();G.pul.q=ros()?1900:5200;pon({...limpia,re:0,paso:'sabido',tn:G.d.tn,tc:G.d.tc,cara:G.d.cara,...o,sol:x.r,o:x.o||''})}
 /* cobran los tres primeros por aciertos; a igualdad, lo mismo */
 function paga(){
  calla();const d=G.d,l=bandos().map(b=>({b,x:d.ac[b.id]||0})).filter(o=>o.x),orden=[...new Set(l.map(o=>o.x))].sort((a,b)=>b-a),pts={};
  l.forEach(o=>{const v=(ros()?[5,3,1]:PREMIO)[orden.indexOf(o.x)];if(v)o.b.js.forEach(p=>pts[p.id]=v)});G.hasta=0;d.sol=ros()?l.length?(w=>w.length>1?'Empate a '+orden[0]:'Gana '+w[0].b.n+', con '+orden[0]+(orden[0]===1?' letra':' letras'))(l.filter(o=>o.x===orden[0])):'Nadie ha acertado':'';d.paso='fin';music('ambiente');repartir(pts)}
 /* el botón del mando, «pasar» y las pruebas */
 const seguir=()=>!jugando()?null:{listo:'¡Ya!',suena:'Nadie la sabe',pulsado:'',sabido:G.d.n+1<G.d.de?ros()?'Siguiente letra':'La siguiente':'Dar los turrones'}[G.d.paso]??null;
 const pasa=()=>en('pulsado')?'No ha acertado':seguir();
 function avanza(){const s=G.d.paso;if(s==='listo')ya();else if(s==='suena')nadie();else if(s==='pulsado')falla();else if(s==='sabido')siguiente()}
 const cierra=()=>{if(!va())return false;if(jugando())avanza();return true};
 /* se acaba el tiempo del reloj. Tras los cinco segundos hay tres más para decir si ha acertado */
 function vence(){if(!jugando())return false;G.hasta=0;if(en('suena')){if(!Object.keys(G.pul.c).length)nadie()}else if(en('pulsado')&&!G.d.tarde){Sonidos.pon('tiempo');G.pul.q=G.d.ops?800:GRACIA;G.d.tarde=1;pintar();emitir()}return true}
 /* lo que pasa solo: con la partida parada no corre, y al recargar la tele sigue por donde iba */
 let antes=0;
 function reloj1(){
  const t=Date.now(),dt=Math.min(1500,t-(antes||t));antes=t;if(typeof G==='undefined'||!jugando()){if(voz)calla();return}
  if(eligiendo){if(voz)corta();G.pul.t+=dt;return}const P=G.pul,s=G.d.paso;
  if(s==='suena'&&!voz&&!Object.keys(P.c).length&&G.d.oye&&!S.muted&&t-P.t>400&&(P.x.u||P.x.m||P.x.e||AU[P.x.au]))suena();if(voz&&S.muted)corta();
  if(s==='suena'&&Array.isArray(P.x.q)&&G.hasta){const n=Math.min(P.x.q.length,1+Math.floor((G.tot-quedan())/(G.tot/P.x.q.length)));if(n>G.d.pis.length){G.d.pis=P.x.q.slice(0,n);tick();pintar();emitir()}}
  if(P.q>0){P.q-=dt;if(P.q<=0){P.q=0;if(s==='suena')decide();else if(s==='listo')ya();else if(s==='pulsado'&&G.d.tarde&&!G.d.ver)falla();else if(s==='sabido')siguiente()}}}
 setInterval(reloj1,100);
 function quita(id){if(!va()||G.fase!=='jugar')return false;if(faltan()){calla();irTabla();return true}const d=G.d;
  if(d.tu&&!suyo(d.tu)){falla();return true}if(en('suena')&&!pueden().length){nadie();return true}pintar();emitir();return true}
 /* la respuesta, cifrada para el móvil que administra: la sala es pública */
 const B64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),CURVA={name:'ECDH',namedCurve:'P-256'};
 const comun=(priv,pub)=>crypto.subtle.deriveKey({name:'ECDH',public:pub},priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 async function contesta(m){
  if(typeof m.pub!=='string'||m.pub.length>120||m.n!==G.d.n||!G.pul.x)return;const x=G.pul.x,n=G.d.n,k0=G.k,t=JSON.stringify({r:x.r,o:x.o||''}).padEnd(160);
  try{const yo=await crypto.subtle.generateKey(CURVA,false,['deriveKey']),k=await comun(yo.privateKey,await crypto.subtle.importKey('raw',de64(m.pub),CURVA,false,[])),iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(t));
   red.decir({t:'pulr',id:m.id,k:k0,n,pub:B64(await crypto.subtle.exportKey('raw',yo.publicKey)),iv:B64(iv),c:B64(c)})}catch(e){}}

 /* ---- pantallas de la tele ---- */
 const seta=(c,cls='')=>`<svg class="pus ${cls}" viewBox="0 0 240 190" aria-hidden="true" stroke="#1b120c" stroke-width="7" stroke-linejoin="round"><ellipse cx="120" cy="150" rx="108" ry="34" fill="#574a37"/><path d="M12 132v18c0 19 48 34 108 34s108-15 108-34v-18" fill="#d3a03c"/><ellipse cx="120" cy="132" rx="108" ry="34" fill="#f0b428"/><g class="cap"><path d="M42 112v14c0 13 35 24 78 24s78-11 78-24v-14Z" fill="${c}"/><path d="M42 112C42 52 76 22 120 22s78 30 78 90c0 13-35 24-78 24s-78-11-78-24Z" fill="${c}"/><path d="M68 84c4-24 18-38 38-42" fill="none" stroke="#fff6dc" stroke-width="10" stroke-linecap="round"/></g></svg>`;
 const seg=ms=>(ms/1000).toFixed(2).replace('.',','),reac=()=>{const d=G.d;return d.rms>=50?`<p class="pur">En ${seg(d.rms)} s${d.por>=0?`, ${d.por<10?'por un pelo':seg(d.por)+' s'} antes que ${esc(d.pn)}`:''}</p>`:''};
 const boton=(k,t,c)=>`<button class="btn ${c||'sm ghost'}" data-pu="${k}">${t}</button>`;
 const marcador=()=>{const d=G.d,l=bandos();return `<div class="pum ${l.length>8?'m16':l.length>4?'m8':''}">${l.map(b=>{const no=(d.no||[]).includes(b.id),n=d.ac[b.id]||0;return `<button data-pu="toca" data-id="${esc(b.id)}" class="${no?'no':''} ${d.tu===b.id?'si':''}" style="--c:${b.c}" ${d.paso!=='suena'||no?'disabled':''} aria-label="Pulsa ${esc(b.n)}"><b>${esc(b.n)}</b><i>${n}</i></button>`}).join('')}</div>`};
 function tele(){
  if(ros())return teleRosco();
  const d=G.d,s=d.paso,p=G.j[d.cara];let c='',pie='';
  const pista=d.pis&&d.pis.length?`<ol class="pup">${d.pis.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:d.q?`<p class="puq">${esc(d.q)}</p>`:'';
  if(s==='listo'){c=`<div class="pud">${seta('#c8281c')}<div><p class="q2">${esc(d.tit)}</p><div class="ans m">${d.re?'¡Rebote! Atentos…':'Atentos…'}</div>${d.dijo?`<p class="puq">No era «${esc(d.dijo)}»</p>`:''}<p class="note">Pulsad cuando lo sepáis. Quien se adelanta, dos segundos de castigo.</p></div></div>`}
  if(s==='suena'){c=`<div class="pud">${d.oye?`<div class="puo" aria-hidden="true">${'<i></i>'.repeat(7)}</div>`:seta('#c8281c','late')}<div><p class="q2">${esc(d.tit)}</p>${pista||`<div class="ans m">¡Escuchad!</div>`}${d.oye&&S.muted?'<p class="note"><b>La tele está sin sonido.</b> Quitad el silencio.</p>':''}</div></div>`;pie='<span class="note">Sin móvil: tocad aquí el nombre de quien levante antes la mano.</span>'+mirar()}
  if(s==='pulsado'){c=`<div class="pud tu" style="--c:${d.tc}">${p?`<div class="puc">${caraDe(p)}</div>`:''}<div><p class="q2">${d.quien?esc(d.quien)+', por':'Ha pulsado'}</p><div class="ans m">${esc(d.tn)}</div>${reac()}${d.ver?`<p class="puq">Era: <b>${esc(d.ver)}</b></p>`:`<p class="puq">${d.ops?d.tarde?'¡Tiempo!':'Está eligiendo en su móvil…':d.tarde?'¡Tiempo! ¿Lo ha dicho bien?':'¡Dilo en voz alta!'}</p>`}</div></div>`;
   if(!d.ops)pie=`<div class="puj">${boton('si','✓ Ha acertado','big red')}${boton('no','✗ No','big')}</div>${d.ver?'':boton('ver','No lo sabemos: enseñar la respuesta')}${mirar()}`}
  if(s==='sabido')c=`<div class="pud"><div class="pue">${d.gana?seta(d.tc):seta('#8a7a60','triste')}</div><div><p class="q2">${d.gana?`Punto para <b>${esc(d.tn)}</b>`:'Esta vez, nadie. Era…'}</p><div class="ans m">${esc(d.sol)}</div>${d.o?`<p class="note">También vale: ${esc(d.o)}</p>`:''}</div></div>`;
  return hoja(c,pie,s)}
 const hoja=(c,pie,s)=>{const d=G.d,sig=seguir();return `<section class="hoja juego">${cab(juego(G.juego).name)}<div class="centro"><div class="card puk"><p class="pun">${d.n+1} de ${d.de}</p>${c}</div>${marcador()}</div>${G.hasta?reloj():''}<div class="pie pupi">${pie}${sig?`<button class="btn ${s==='sabido'?'big red':'sm ghost'}" data-t="sig">${sig}</button>`:''}</div></section>`};
 function fin(){
  if(ros())return finRosco();
  const d=G.d,g={};lista().forEach(p=>{const n=(d.pts||{})[p.id];if(n)(g[n]=g[n]||[]).push(p)});
  return `<div class="card puf"><div class="q2">${esc(d.tit)}</div><ol class="puh">${(d.hist||[]).map(h=>`<li style="--c:${h.c||'#8a7a60'}"><b>${esc(h.s)}</b><span>${h.b?esc(h.n):'Nadie'}</span></li>`).join('')}</ol><div class="cobros">${Object.keys(g).sort((a,b)=>b-a).map(n=>`<p><b>+${n}</b> ${esc([...new Set(g[n].map(p=>{const b=bandos().find(b=>b.id===bando(p));return b.n+' ('+(d.ac[b.id]||0)+')'}))].join(', '))}</p>`).join('')||'<p>Sin aciertos, sin turrones.</p>'}</div></div>`}
 /* ---- el rosco en la tele: una letra, del color de quien la acierta ---- */
 function anillo(){
  const d=G.d,L=[...d.ls],n=L.length,R=84,r=n>12?8.4:15,fin=G.fase==='reveal';
  return `<svg class="rza" viewBox="-6 -6 212 212" role="img" aria-label="${d.hist.filter(h=>h.b).length} letras acertadas de ${n}">${L.map((c,i)=>{const a=i/n*Math.PI*2-Math.PI/2,x=100+R*Math.cos(a),y=100+R*Math.sin(a),h=d.hist[i],ya=!fin&&i===d.n,q=ya?r*1.3:r;return `<g class="${h?h.b?'si':'no':ya?'ya':''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${q.toFixed(1)}" ${h&&h.b?`style="fill:${h.c}"`:''}/><text x="${x.toFixed(1)}" y="${(y+q*.42).toFixed(1)}" font-size="${(q*1.25).toFixed(1)}">${c}</text></g>`}).join('')}<text class="rzl" x="100" y="128">${fin?'':L[d.n]||''}</text></svg>`}
 /* ---- el rosco en 3D, solo en la tele: un anillo de fichas que se encienden del color de quien acierta. Solo pinta, desde G.d; sin 3D, el de siempre ---- */
 const T3=()=>typeof Escena3D!=='undefined'&&Escena3D.puede();
 function pon3(){cancelAnimationFrame(pon3.f);pon3.f=requestAnimationFrame(()=>{const d=$('rz3');if(!d||!ros()||!T3())return;
  Escena3D.siFalla(()=>{if(ros())pintar()});Escena3D.carga().then(()=>{if(!d.isConnected||!ros())return;const m=Fiesta.levanta('rosco'+G.k+G.d.ls,crea3);Escena3D.pon(d,m.e,m.cam,(t,dt)=>{if(d.isConnected&&ros())cuadro3(m,t,dt)})}).catch(()=>{})})}
 const ficha=(c,k,r,fo)=>{/* r: en la tapa de un cilindro la letra sale de lado. fo: color de fondo, y entonces la letra clara con borde, como en la versión plana */const x=document.createElement('canvas');x.width=x.height=k;const g=x.getContext('2d');g.fillStyle=fo||'#fff';g.fillRect(0,0,k,k);g.textAlign='center';g.textBaseline='middle';
  g.font=`800 ${k*.62}px ${getComputedStyle(document.body).getPropertyValue('--txt')||'serif'}`;if(fo){g.lineWidth=k*.09;g.strokeStyle='#1b120c';g.lineJoin='round';g.strokeText(c,k/2,k*.55);g.fillStyle='#fffaf0'}else g.fillStyle='#1b120c';g.fillText(c,k/2,k*.55);const t=new Escena3D.T.CanvasTexture(x);t.colorSpace=Escena3D.T.SRGBColorSpace;if(r){t.center.set(.5,.5);t.rotation=r}return t};
 function crea3(){
  const T=Escena3D.T,e=new T.Scene(),L=[...G.d.ls],n=L.length,R=n>12?4.6:3.2,cam=new T.PerspectiveCamera(30,1,.1,100);e.background=new T.Color(0x1d3a6b);e.add(new T.HemisphereLight(0xffffff,0x6b5236,1.5));const sol=new T.DirectionalLight(0xfff0d8,1.4);sol.position.set(-3,5,9);e.add(sol);
  const ani=new T.Group();e.add(ani);const canto=Escena3D.mat(0x1b120c),geo=new T.CylinderGeometry(n>12?.6:.95,n>12?.6:.95,.22,32);geo.rotateX(Math.PI/2);
  const fs=L.map((c,i)=>{const a=Math.PI/2-i/n*Math.PI*2,m=new T.Mesh(geo,[canto,new T.MeshBasicMaterial({map:ficha(c,128,Math.PI/2),color:0xd9cba6}),new T.MeshBasicMaterial({map:ficha(c,128,Math.PI/2),color:0xd9cba6})]);m.position.set(R*Math.cos(a),R*Math.sin(a),0);ani.add(m);return{m,c,a,st:'',t:-9}});
  /* la letra de ahora, grande en el centro: gira al cambiar */
  const gran=new T.Mesh(new T.CircleGeometry(1.9,48),new T.MeshBasicMaterial({map:ficha(L[0],256),color:0xf0b428,transparent:true}));e.add(gran);
  return{e,cam,ani,fs,gran,R,n,le:L[0],lt:-9}}
 function cuadro3(m,t0,dt){
  const d=G.d,q=quieto(),t=q?0:t0,fin=G.fase==='reveal',T=Escena3D.T,cv=m.cam,w=(Escena3D.T&&$('rz3')||{}).clientWidth||1,h=($('rz3')||{}).clientHeight||1;
  cv.aspect=w/h;const tf=Math.tan(cv.fov*Math.PI/360),r=m.R+1.6;cv.position.set(0,0,r/tf/Math.min(1,w/h));cv.lookAt(0,0,0);cv.updateProjectionMatrix();
  m.ani.rotation.x=q?0:Math.sin(t*.5)*.12;m.ani.rotation.y=q?0:Math.sin(t*.37)*.16;
  m.fs.forEach((f,i)=>{const hh=d.hist[i],ya=!fin&&i===d.n,st=hh?hh.b?'si':'no':ya?'ya':'';if(st!==f.st){f.st=st;f.t=t0;const c=st==='si'?0xffffff:st==='no'?0x8a7a60:st==='ya'?0xf0b428:0xd9cba6;[1,2].forEach(k=>{const mt=f.m.material[k];if(st==='si'){mt.map.dispose();mt.map=ficha(f.c,128,Math.PI/2,hh.c);mt.needsUpdate=true}mt.color.setHex(c)})}
   const k=q?1:Math.min(1,(t0-f.t)/.6),M=f.m;M.rotation.set(0,0,0);M.position.z=0;M.scale.setScalar(1);
   if(st==='ya'){M.scale.setScalar(1.3+(q?0:Math.sin(t*4)*.06));M.position.z=.8}
   else if(st==='si'&&k<1)M.rotation.y=Math.PI*2*(1-Math.pow(1-k,3));else if(st==='no'&&k<1)M.position.x=m.R*Math.cos(f.a)+Math.sin(k*30)*.15*(1-k);
   if(st!=='no'||k>=1)M.position.x=m.R*Math.cos(f.a);if(fin&&!q)M.position.z=Math.max(0,Math.sin(t*3-i*.45))*.5});
  const le=fin?'':d.ls[d.n]||'';if(le!==m.le){m.le=le;m.lt=t0;if(le){m.gran.material.map.dispose();m.gran.material.map=ficha(le,256)}}m.gran.visible=!!le;
  const k=q?1:Math.min(1,(t0-m.lt)/.5);m.gran.rotation.y=(1-k)*Math.PI;m.gran.scale.setScalar(.6+.4*k+(q?0:Math.sin(t*2.2)*.03))}
 function teleRosco(){
  const d=G.d,s=d.paso;let c='',pie='';
  if(s==='listo')c=`<p class="q2">${d.re?'¡Rebote!':d.n?'Siguiente letra':'¡Atentos!'}</p><div class="ans m">${d.re?'Siguen los demás':'Con la '+d.ls[d.n]}</div>${d.dijo?`<p class="q2">No era «${esc(d.dijo)}»</p>`:''}${d.n||d.re?'':`<p class="note">El primero que pulse ${sinArb()?'elige la respuesta en su móvil':'contesta en voz alta'}.</p>`}`;
  if(s==='suena'){c=`<p class="rzp">${esc(d.pi)}</p><p class="puq">${esc(d.q)}</p>`;pie=mirar()}
  if(s==='pulsado'){c=`<p class="rzp">${esc(d.pi)}</p><p class="rzq">${esc(G.pul.x.q)}</p><div class="ans m" style="color:${d.tc}">${esc(d.tn)}</div>${reac()}<p class="q2">${d.ver?`Era: <b>${esc(d.ver)}</b>`:d.ops?d.tarde?'¡Tiempo!':'Está eligiendo en su móvil…':d.tarde?'¡Tiempo! ¿Lo ha dicho bien?':(d.quien?esc(d.quien)+': ':'')+'¡Dilo en voz alta!'}</p>`;
   if(!d.ops)pie=`<div class="puj">${boton('si','✓ Ha acertado <kbd>A</kbd>','big red')}${boton('no','✗ No <kbd>N</kbd>','big')}</div>${mirar()}`}
  if(s==='sabido')c=`<p class="q2">${d.gana?`¡Sí! Letra para <b>${esc(d.tn)}</b>`:'Nadie. Era…'}</p><div class="ans m">${esc(d.sol)}</div>${d.o?`<p class="note">También vale: ${esc(d.o)}</p>`:''}`;
  if(T3())pon3();return hoja(`<div class="rzo">${T3()?'<div class="rz3" id="rz3"></div>':anillo()}<div class="rzc">${c}</div></div>`,pie,s)}
 function finRosco(){
  const d=G.d,l=bandos().map(b=>({b,x:d.ac[b.id]||0})).sort((a,b)=>b.x-a.x).slice(0,6);
  if(T3())pon3();return `<div class="card puf"><div class="rzo">${T3()?'<div class="rz3" id="rz3"></div>':anillo()}<div class="rzc"><div class="ans m">${esc(d.sol)}</div><ol class="rzm">${l.map(({b,x})=>{const n=(d.pts||{})[b.js[0].id];return `<li style="--c:${b.c}"><i>${x}</i><b>${esc(b.n)}</b><span>${n?'+'+n:''}</span></li>`}).join('')}</ol></div></div></div>`}
 /* quien arbitra desde la tele y no la sabe: se ve solo mientras se aprieta. No viaja a los móviles */
 const mirar=()=>'';/* de enseñarla se ocupa chuleta.js, para todos los juegos */
 const tapa=()=>{const e=$('puver');if(e)e.remove()};
 const destapa=()=>{if(typeof G==='undefined'||!G||!jugando()||!['suena','pulsado'].includes(G.d.paso))return;tapa();const e=document.createElement('div');e.id='puver';e.textContent=G.pul.x.r;document.body.append(e)};
 document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-puv]')){e.preventDefault();destapa()}});
 ['pointerup','pointercancel','blur','keyup'].forEach(k=>addEventListener(k,tapa));document.addEventListener('visibilitychange',tapa);
 addEventListener('keydown',e=>{if(typeof G==='undefined'||!G||M||eligiendo||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)||!jugando())return;
  if((e.key===' '||e.key==='Enter')&&e.target.closest&&e.target.closest('[data-puv]')){e.preventDefault();destapa();return}
  const k=e.key.toLowerCase();if(en('pulsado')&&!G.d.ops&&(k==='a'||k==='n')){e.preventDefault();A();k==='a'?acierta():falla()}});
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pu]');if(!b||typeof G==='undefined'||!G||eligiendo||!jugando())return;A();const k=b.dataset.pu;
  if(k==='si')acierta();if(k==='no')falla();if(k==='ver'&&en('pulsado')){G.hasta=0;pon({ver:G.pul.x.r,tarde:1});}
  if(k==='toca'&&en('suena')){const x=suyo(b.dataset.id);if(x)entra(x.js[0])}});

 /* ================= MÓVIL =================
    Y: cuándo le llegó «ya». P: lo que ha pulsado, que se repite hasta que la tele lo tenga. castigo: hasta cuándo no puede */
 let Y=null,P=null,castigo=0,cambio={},par=null,sabe=null,pidio=0,ultSi=0;
 const jug=()=>{const c=M&&E&&E.otros&&E.otros[M.id];return M&&E&&(E.js.find(p=>p.id===M.id)||c&&E.js.find(p=>p.id===c.a))||null};
 const mio=p=>{const e=!E.uno&&(E.eq||[]).find(x=>x.i===p.e);return e?{id:'e'+e.i,c:e.c,n:e.n}:{id:p.id,c:p.c,n:p.n}};
 const activo=()=>!!(M&&E&&M.dentro&&!M.echado&&!!E.d.tipo&&['pulsador','rosco'].includes(E.juego)&&E.fase==='jugar'&&!E.des&&E.d.v!==undefined);
 const di=o=>{if(redM&&redM.vivo())redM.decir({t:'pul',id:M.id,k:E.k,v:E.d.v,...o})};
 function mira(){if(activo()&&cambio.v!==E.k+E.d.v)cambio={v:E.k+E.d.v,t:Date.now()};if(activo()&&E.d.paso==='suena'&&(!Y||Y.v!==E.d.v||Y.k!==E.k))Y={v:E.d.v,k:E.k,t:performance.now()};if(P&&(!activo()||P.v!==E.d.v||P.k!==E.k))P=null;if(sabe&&(!activo()||sabe.k!==E.k||sabe.n!==E.d.n))sabe=null;if(L&&(!activo()||L.v!==E.d.v||L.k!==E.k))L=null}
 /* L: lo elegido, que se repite hasta que la tele lo tenga */
 let L=null;const manda4=()=>{L.z=Date.now();di({a:'elige',x:L.x})};
 ACM.puel=b=>{if(!activo()||L||E.d.qp!==M.id||Date.now()-cambio.t<350)return;const x=(E.d.ops||[])[+b.dataset.i];if(x===undefined)return;L={k:E.k,v:E.d.v,x};vibra(40);manda4();pinta()};
 function pulsa(b){
  if(!activo()||E.pau)return;const d=E.d,p=jug();if(!p)return;mira();const t=performance.now();if(t<castigo||P||(d.no||[]).includes(mio(p).id))return;
  if(d.du&&!d.du.includes(mio(p).id)||d.paso==='listo'&&(d.re||d.tipo==='rosco'&&d.n))return;/* en el rebote, tener prisa no es adelantarse */if(d.paso==='listo'){castigo=t+2000;vibra([40,40,40]);pinta();setTimeout(pinta,2020);return}
  if(d.paso!=='suena')return;P={k:E.k,v:d.v,ms:Math.round(t-Y.t),z:Date.now()};di({a:'pulsa',ms:P.ms});vibra(90);b.classList.add('ya');pinta()}
 const pinta=()=>{if(M&&E&&M.dentro)pintarM()};
 setInterval(()=>{if(typeof M==='undefined'||!M||!E)return;mira();if(P&&Date.now()-P.z>400){P.z=Date.now();di({a:'pulsa',ms:P.ms})}if(L&&Date.now()-L.z>400)manda4()},200);
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-pul]');if(!b||e.button||typeof M==='undefined')return;e.preventDefault();pulsa(b)});
 document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' '||e.repeat)return;const b=e.target.closest&&e.target.closest('[data-pul]');if(b&&typeof M!=='undefined'){e.preventDefault();pulsa(b)}});
 function movil(){
  mira();const d=E.d,p=jug(),cap=E.cap===M.id,s=d.paso;if(!p)return[espera('Mirad a la tele',''),'puX'];
  const m=mio(p),no=(d.no||[]).includes(m.id),mal=performance.now()<castigo&&(s==='listo'||s==='suena'),k=E.k+d.v+s+(P?1:0)+(mal?1:0)+(cap?'c':'')+(sabe?sabe.r||sabe.e:'')+(d.tarde||'')+(L?'L':'');let h='';
  if(s==='pulsado'&&d.ops&&d.qp===M.id)h=L?`<div class="puz tu" style="--c:${m.c}"><span>Has dicho</span><b>${esc(L.x)}</b></div>`:`<div class="puz tu op4" style="--c:${m.c}"><span>${d.tarde?'¡Tiempo!':'¿Cuál es?'} ${d.tarde?'':tiempo()}</span></div><div class="pu4">${d.ops.map((o,i)=>`<button class="btn" data-m="puel" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
  else if(s==='pulsado'&&d.ops)h=`<div class="puz" style="--c:${d.tc}"><span>${d.tu===m.id?'De los vuestros, elige':'Ha pulsado antes'}</span><b>${esc(d.quien||d.tn)}</b><span>${d.tu===m.id?'¡Ayudadle!':'Si falla, seguís los demás.'}</span></div>`;
  else if(s==='pulsado')h=d.tu===m.id?`<div class="puz tu" style="--c:${m.c}"><b>¡${E.uno||p.g||E.eq&&E.eq.length?'Vuestro':'Tu'} turno!</b><span>${d.tarde?'¡Tiempo!':'Dilo en voz alta'}</span>${d.tarde?'':tiempo()}</div>`:`<div class="puz" style="--c:${d.tc}"><span>Ha pulsado antes</span><b>${esc(d.tn)}</b><span>Si falla, seguís los demás.</span></div>`;
  else if(s==='sabido')h=`<div class="puz" style="--c:${d.gana?d.tc:'#574a37'}"><span>${d.gana===m.id?'¡Punto!':d.gana?'Punto para '+esc(d.tn):'Nadie la sabía'}</span><b>${esc(d.sol)}</b></div>`;
  else if(d.du&&!d.du.includes(m.id))h=`<div class="puz" style="--c:#574a37"><b>Es un duelo</b><span>Esta vez, a mirar la tele.</span></div>`;
  else if(no)h=`<div class="puz" style="--c:#574a37"><b>En esta ya no</b><span>Has fallado. Vuelves en la siguiente.</span></div>`;
  else h=`<button class="pul ${s==='suena'&&!mal?'on':''} ${P?'ya':''} ${mal?'mal':''}" data-pul data-foco style="--c:${m.c}" aria-label="Pulsar"><b>${mal?'¡Muy pronto!':P?'¡Pulsado!':s==='suena'?'¡PULSA!':d.re?'¡Rebote!':'Espera…'}</b><span>${mal?'Dos segundos de castigo':s==='suena'?esc(d.tipo==='rosco'?d.pi:d.tit):d.re?'Atentos, que sigue':'Cuando suene, el primero que pulse'}</span></button>`;
  if(cap&&!d.ops&&(!E.sa||s==='pulsado')){const ve=E.sa?'':sabe&&sabe.r?`<p class="pur">Es: <b>${esc(sabe.r)}</b>${sabe.o?`<small>También vale: ${esc(sabe.o)}</small>`:''}</p>`:s==='sabido'?'':`<button class="btn ghost" data-m="puver" ${sabe?'disabled':''}>${sabe?'Un segundo…':'Toca para ver la respuesta'}<small>Si juegas, no mires</small></button>`;
   h=(s==='pulsado'?`<div class="puj"><button class="btn big red" data-m="pusi">✓ Ha acertado</button><button class="btn big" data-m="puno">✗ No</button></div>`:'')+ve+h}
  return[`<div class="pub ${cap&&!E.sa?'cap':''}">${h}</div>`,'pu'+k]}
 async function pide(){
  if(!activo()||E.cap!==M.id||Date.now()-pidio<700)return;pidio=Date.now();sabe={k:E.k,n:E.d.n,e:1};const n=E.d.n;pinta();setTimeout(()=>{if(sabe&&!sabe.r&&sabe.n===n){sabe=null;pinta()}},4000);
  try{if(!par)par=await crypto.subtle.generateKey(CURVA,false,['deriveKey']);di({a:'resp',n,pub:B64(await crypto.subtle.exportKey('raw',par.publicKey))})}catch(e){toast('Este móvil no puede enseñarla')}}
 async function llega(m){if(!M||m.id!==M.id||!par||!activo()||m.k!==E.k||m.n!==E.d.n)return;
  try{const k=await comun(par.privateKey,await crypto.subtle.importKey('raw',de64(m.pub),CURVA,false,[])),x=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(m.iv)},k,de64(m.c))));sabe={k:m.k,n:m.n,...x};pinta()}catch(e){}}
 const juzga=a=>{if(Date.now()-ultSi<500||!mvDice({t:'pul',id:M.id,k:E.k,v:E.d.v,a}))return;ultSi=Date.now();vibra(40)};
 ACM.pusi=()=>juzga('si');ACM.puno=()=>juzga('no');ACM.puver=()=>{if(activo()&&E.d.paso==='pulsado'&&Date.now()-cambio.t<900)return;A();pide()};/* el dedo iba al pulsador, no a la respuesta */

 const PASOS=(q,c)=>sinArb()?['Suena una canción o sale algo que adivinar. El móvil es un pulsador: quien lo sepa, que pulse.',`${q} se queda el turno y elige en su móvil entre cuatro respuestas: catorce segundos. Quien se adelanta, dos segundos sin pulsar.`,'Corrige la tele. Si falla, rebote: siguen los demás.',c]:['Suena una canción o sale algo que adivinar. El móvil es un pulsador: quien lo sepa, que pulse.',`${q} se queda el turno: cinco segundos para decirlo en voz alta. Quien se adelanta, dos segundos sin pulsar.`,'Quien administra dice si ha acertado. Si falla, rebote: siguen los demás.',c];
 JUEGOS.push({id:'pulsador',min:2,seg:30,mas:70,rondas:3,moviles:'equipo',isla:'todos',grupo:'movil',que:'Adivina la canción: contesta quien pulse antes',tono:['rapido','risa'],musica:'rapido',name:'El pulsador',wl:['El','pulsador'],color:'#a8261c',
  get pasos(){return PASOS('Quien pulsa antes','Cada ronda son cuatro. Quien más acierta, 4 turrones; el segundo, 2, y el tercero, 1.')},
  get eqp(){return PASOS('El equipo que pulsa antes','Cada ronda son cuatro. El equipo con más aciertos, 4 turrones por jugador; el segundo, 2, y el tercero, 1.')}});
 DIB.pulsador=()=>`<div class="dib pudi">${seta('#c8281c').replace('</g></svg>','<g stroke-width="5"><ellipse cx="98" cy="76" rx="15" ry="21" fill="#fff6dc"/><ellipse cx="142" cy="76" rx="15" ry="21" fill="#fff6dc"/><path d="M98 80 89 71a11 13 0 1 0 18 0ZM142 80l-9-9a11 13 0 1 0 18 0Z" fill="#1b120c" stroke="none"/><path d="M80 50q14-10 28-3M132 47q14-7 28 3M88 108q32 24 64 0" fill="none" stroke-linecap="round"/></g></g></svg>')}</div>`;
 /* lo que admite el mando de la tele (mando.js) */
 const rehaz=(h,b)=>{const d=G.d;if(h.b)d.ac[h.b]=Math.max(0,(d.ac[h.b]||0)-1);if(b)d.ac[b.id]=(d.ac[b.id]||0)+1;Object.assign(h,{b:b?b.id:'',n:b?b.n:'',c:b?b.c:''})};
 const MANDO=JUEGOS.at(-1).mando={contestan:()=>[],
  turno:()=>{if(!va()||G.d.man)return[];const l=bandos().map(b=>[b.id,b.n]);if(en('suena')||en('pulsado'))return[{k:'tu',t:'Ha pulsado antes',va:G.d.tu||'',l:pueden().map(b=>[b.id,b.n])}];
   /* cualquiera de las que ya han salido, la última arriba */
   const H=G.d.hist||[];return H.length&&(en('sabido')||en('listo')||G.fase==='reveal')?H.map((h,n)=>({k:'ac'+n,uno:1,t:ros()?'¿De quién es la '+G.d.ls[n]+'?':'¿Quién acertó «'+h.s+'»?',va:h.b,l:[...l,['','Nadie']]})).reverse():[]},
  pon:(k,i)=>{const b=suyo(i);if(k==='tu'){if(!b||!jugando())return;corta();if(en('suena'))G.pul.queda=quedan();G.pul.q=0;G.tot=SEG;G.hasta=(G.pausa||Date.now())+SEG*1000;pon({...limpia,paso:'pulsado',tu:b.id,tn:b.n,tc:b.c,cara:b.js[0].id});return}
   const n=+k.slice(2),h=(G.d.hist||[])[n];if(!h)return false;if(G.fase==='reveal'){Mando.descobra();G.fase='jugar';rehaz(h,b);paga();return}rehaz(h,b);if(en('sabido')&&n===G.d.hist.length-1)Object.assign(G.d,{gana:h.b,tn:h.n,tc:h.c});pintar();emitir()},
  mas:()=>jugando()?[...(en('suena')||en('pulsado')?[{t:'Empezar esta de nuevo',f:()=>{calla();Object.assign(G.pul,{pos:0,queda:0,c:{},q:1500});G.hasta=0;G.d.no=[];pon({...limpia,re:0,paso:'listo',pis:[]})}}]:[]),...(!en('sabido')?[{t:'Pasar a la siguiente',f:()=>nadie()}]:[])]:[]};
 {const j=juego('rosco'),m=j.mando,p=j.pasos;Object.defineProperties(j,{mando:{configurable:true,get:()=>typeof G!=='undefined'&&G&&va()?MANDO:m},
  pasos:{configurable:true,get:()=>typeof G!=='undefined'&&G&&!conRosco()?p:['Van saliendo las letras, cada una con su definición. Quien la sepa, que pulse en su móvil.',''+(sinArb()?'Quien pulsa antes elige en su móvil entre cuatro palabras: nueve segundos. Corrige la tele.':'Quien pulsa antes tiene cinco segundos para decirla en voz alta. Quien administra dice si vale, en la tele.'),'Si falla, rebote: pueden pulsar los demás. Si nadie la acierta, la letra se apaga.','Cada letra se queda del color de quien la acierta. Quien más tenga, 5 turrones; el segundo, 3, y el tercero, 1.']}});
  const r=Rosco.rondas;Rosco.rondas=()=>conRosco()?1:r()}
 /* en el plató 3D de los juegos de saber (plato.js), si está: salta quien ha pulsado o acierta y se viene abajo quien ya no puede pulsar */
 (self.PlatoAlta=self.PlatoAlta||{}).pulsador={tema:[0x3a1414,0x5a1f1f,0xf0b428,0xff5a3a],ges:id=>{const p=G.j[id],d=G.d;if(!p||!d||!d.paso)return '';const b=bando(p);return d.tu===b&&d.paso==='pulsado'||d.gana===b&&d.paso==='sabido'?'salta':(d.no||[]).includes(b)?'triste':''}};
 return{respuesta:()=>jugando()&&G.pul&&G.pul.x&&G.d.paso!=='sabido'?{r:G.pul.x.r,o:G.pul.x.o||''}:null,cambia,conRosco,va,tele,fin,movil,plantea,oye,llega,quita,vence,cierra,avanza,acierta,falla,seguir,pasa,puede:()=>en('listo')&&!G.d.n&&!G.d.re,mueve:()=>activo(),calla,notas}
})();
