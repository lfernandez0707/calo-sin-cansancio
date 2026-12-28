/* Los sonidos grabados: efectos (sonidos/efectos) y música por temas (sonidos/musica). Autores y licencias, en sonidos/CREDITOS.md.
   Sonidos.pon(nombre,{seg,ritmo,vol})  toca un efecto; si su grabación no está, el generado de siempre. Con varias tomas, nunca repite la última.
     victoria bien pena acierto fallo empate redoble{seg} tictac dado avanza{ritmo} retrocede cambio pozo turno aplauso risa campana tiempo
   music('duelo')  pide un tema concreto (los de TEMAS). Con los tres de siempre, music('ambiente'|'tension'|'intro'), el tema sale solo
     del momento de la partida: ver auto(). Quien toca es musica.js; esto solo pone la grabación. Si no baja, siguen las de musica/libres y la banda.
   Para escucharlos y descartar: pruebas/sonidos.html (lo descartado se guarda en este aparato, en calo-fuera).
   Tiene que ser window.Sonidos: con const, los demás archivos no lo encontrarían en window. */
window.Sonidos=(()=>{
 const RUTA='sonidos/',MARGEN=.1;/* cada tema lleva 0,1 s de más por delante y por detrás del bucle: así el relleno del MP3 no se oye */
 /* tomas · v: volumen · b: hasta dónde baja la música mientras suena (sin b, no baja) */
 const EFECTOS={
  victoria:{f:['victoria-1','victoria-2'],b:.25},bien:{f:['bien-1','bien-2','bien-3','bien-4'],b:.45},pena:{f:['pena-1','pena-2','pena-3','pena-4'],b:.3},
  acierto:{f:['acierto-1','acierto-2'],b:.6},campana:{f:['acierto-1'],v:.6},fallo:{f:['fallo-1','fallo-2','fallo-3'],v:.8,b:.55},empate:{f:['empate-1','empate-2'],b:.4},
  tictac:{f:['tic-1','tic-2'],v:.9},dado:{f:['dado-rueda'],v:1.1},avanza:{f:['avanza','avanza-2'],v:.6},
  retrocede:{f:['retrocede-1','retrocede-2'],v:.8,b:.5},cambio:{f:['cambio-1','cambio-2'],v:.8,b:.5},pozo:{f:['pozo-1','pozo-2'],b:.35},
  turno:{f:['turno-1','turno-2'],b:.6},tiempo:{f:['turno-1'],r:.75,v:1.2,b:.4},aplauso:{f:['aplauso-1','aplauso-2','aplauso-3'],v:.8,b:.45},risa:{f:['risa-1','risa-2','risa-3'],v:.8,b:.45}};
 const PIEZAS=['redoble','redoble-fin','dado-1','dado-2','dado-3'];
 /* tema: archivos (se turnan), de cuál de los tres de siempre es, volumen, y si empieza de cero cada vez */
 const TEMAS={
  sala:{f:['sala'],de:'ambiente',v:1,n:'Portada y sala'},navidad:{f:['navidad'],de:'intro',v:1.1,n:'Empieza la partida, ruleta y reglas'},isla:{f:['isla'],de:'ambiente',v:.95,n:'El tablero de la isla'},
  turno:{f:['turno'],de:'ambiente',v:1.1,n:'Te toca tirar'},tranquilo:{f:['tranquilo','tranquilo2'],de:'tension',v:.95,n:'Minijuego tranquilo'},rapido:{f:['rapido','rapido2'],de:'tension',v:1,n:'Minijuego rápido'},
  ultimos:{f:['ultimos'],de:'tension',v:1.45,cero:1,n:'Los últimos segundos'},duelo:{f:['duelo'],de:'tension',v:1.05,n:'Duelo y desempate'},cueva:{f:['cueva'],de:'ambiente',v:1.15,n:'La cueva'},
  cima:{f:['cima'],de:'tension',v:1.1,n:'Cerca de la cima'},resultados:{f:['resultados'],de:'ambiente',v:1,n:'Resultados'},victoria:{f:['victoria'],de:'intro',v:1.2,cero:1,n:'Victoria final'},
  risa:{f:['risa','risa2'],de:'tension',v:1,n:'Juegos de risa'},engano:{f:['engano'],de:'tension',v:1,n:'Juegos de engañar'},dibujar:{f:['dibujar'],de:'tension',v:1,n:'Dibujar'},mover:{f:['mover'],de:'tension',v:1,n:'Moverse por la casa'},
  intriga:{f:['intriga'],de:'tension',v:1.1,n:'El maletín, la bomba y el momento antes de la respuesta'},concurso:{f:['concurso'],de:'tension',v:1.05,n:'Concursos: el rosco, las letras, la encuesta y la subasta'},tabla:{f:['tabla'],de:'ambiente',v:1.1,n:'La clasificación'},
  feria:{f:['feria'],de:'ambiente',v:.95,n:'La segunda isla, la fábrica de juguetes'},montana:{f:['montana'],de:'ambiente',v:.95,n:'La última isla, la montaña'},reto:{f:['reto'],de:'ambiente',v:1.2,n:'Los retos de la isla'},
  regalos:{f:['regalos'],de:'ambiente',v:1,n:'El amigo invisible'},espias:{f:['espias'],de:'ambiente',v:1,n:'El soplo'},mision:{f:['mision'],de:'ambiente',v:.9,n:'Misión secreta'}};
 /* el carácter de cada juego. Uno nuevo lo dice con musica:'risa' en su JUEGOS.push, que manda sobre esta lista. Sin nada: risa si es en persona; tranquilo si no */
 const CARACTER={time:'tranquilo',cerca:'tranquilo',linea:'tranquilo',porc:'tranquilo',precio:'tranquilo',todo:'tranquilo',pesa:'rapido',reto:'rapido',quien:'risa',dibujo:'dibujar',trola:'engano',cuela:'engano',bicho:'engano',maletin:'intriga',bomba:'intriga',
  busca:'mover',encuesta:'concurso',letras:'concurso',subasta:'concurso',rosco:'concurso',c_mentiroso:'engano',c_robar:'engano',c_maletines:'intriga',c_telepatia:'intriga',c_torre:'mover',c_espejo:'mover',c_cinco:'rapido',c_quiensoy:'tranquilo'};
 /* donde hay que hablar o hacer algo en voz alta, más baja; donde hay que cantar o escuchar, callada */
 const HABLA=/^(rosco|reto|trola|bicho|subasta|c_)/,ESCUCHA=/^(pulsador|c_(cancion|suena))$/;
 /* segundos exactos del bucle */
 const LARGO={sala:52.3637,navidad:42.6664,isla:56.6362,turno:26.6666,tranquilo:44.8598,tranquilo2:58.7754,rapido:38.4,rapido2:46.5455,ultimos:28.5717,duelo:33.5057,cueva:22.663,cima:41.9199,resultados:26.6666,victoria:36.3633,risa:31.4761,risa2:26.022,engano:44.1468,dibujar:40,mover:45.4053,montana:42.6666,feria:60.3289,intriga:40.421,tabla:41.3795,reto:61.7143,regalos:25.2,espias:56.7283,mision:36.3632,concurso:32.8203},REDOBLE=2.08;
 const K=.45;/* las grabaciones de efectos van directas al tope, sin el filtro que suaviza los generados. El tope dobla lo que entra: .5 es dejarlas igual */
 const FONDO={ambiente:.48,tension:.6,intro:.83};/* la música queda tan alta como estaba: de fondo, algo más al pensar y más en la intro y el podio */
 const fz=v=>v===undefined?1:(v/.8)**2;
 let fuera=[];const lee0=()=>{try{fuera=JSON.parse(localStorage.getItem('calo-fuera'))||[]}catch(e){fuera=[]}};lee0();
 const vale=l=>{const q=l.filter(n=>!fuera.includes(n));return q};

 /* ---- bajar y descomprimir. Lo bajado se guarda comprimido; descomprimido, los efectos y los tres últimos temas ---- */
 const bytes={},audio={},listo={};let fallos={};
 const baja=r=>bytes[r]||(bytes[r]=fetch(RUTA+r+'.mp3').then(x=>{if(!x.ok)throw Error(x.status);return x.arrayBuffer()}).catch(e=>{delete bytes[r];throw e}));
 const abre=r=>audio[r]||(audio[r]=baja(r).then(b=>{const a=A();if(!a)throw Error('sin audio');return new Promise((ok,no)=>{const p=a.decodeAudioData(b.slice(0),ok,no);if(p&&p.catch)p.catch(no)})}).then(b=>listo[r]=b).catch(e=>{delete audio[r];fallos[r]=Date.now();throw e}));
 const nada=()=>{};
 const efectos=()=>[...new Set([...Object.values(EFECTOS).flatMap(e=>vale(e.f)),...PIEZAS])];
 /* los efectos, de seis en seis: son 1 MB */
 let cargando=0;
 async function carga(){if(cargando)return cargando;return cargando=(async()=>{const l=efectos();await Promise.all([0,1,2,3,4,5].map(async()=>{while(l.length){try{await abre('efectos/'+l.shift())}catch(e){}}}))})()}
 /* lo de la tele al abrirse: efectos y, después y de uno en uno, los temas que van a hacer falta. No descomprime la música */
 async function prepara(){
  await carga();for(const t of ['sala','navidad','tranquilo','resultados','rapido','ultimos','duelo','victoria'])for(const n of vale(TEMAS[t].f).slice(0,1))await baja('musica/'+n).catch(nada);
  if(fallos['efectos/bien-1'])try{Banda.prepara()}catch(e){}}

 /* ---- efectos ---- */
 const ult={},vivos=new Set();let finVictoria=0,sal=null;
 function salida(a){if(!sal||sal.context!==a){sal=a.createGain();sal.connect(a.tope||a.destination)}sal.gain.value=K*fz(S.ve);return sal}
 function dispara(n,o={}){// una grabación concreta. Devuelve sus segundos, o 0 si no se puede
  const b=listo['efectos/'+n];if(!b)return 0;const a=A();if(!a)return 0;
  const t=a.currentTime+(o.en||0),s=a.createBufferSource(),g=a.createGain(),r=o.ritmo||1;s.buffer=b;s.playbackRate.value=r;g.gain.value=o.vol===undefined?1:o.vol;s.connect(g).connect(salida(a));
  let seg=b.duration/r;if(o.bucle){s.loop=true;s.loopStart=MARGEN;s.loopEnd=MARGEN+REDOBLE;seg=o.bucle;g.gain.setValueAtTime(.3,t);g.gain.linearRampToValueAtTime(1,t+seg);s.start(t,MARGEN);s.stop(t+seg+.03)}else{s.start(t);if(o.hasta&&o.hasta<seg){g.gain.setValueAtTime(g.gain.value,t+o.hasta-.3);g.gain.linearRampToValueAtTime(0,t+o.hasta);s.stop(t+o.hasta+.02)}}
  vivos.add(s);s.onended=()=>{vivos.delete(s);g.disconnect()};return seg}
 const elige=l=>{if(l.length<2)return l[0];const k=l.join(),q=l.filter(n=>n!==ult[k]),n=q[Math.floor(Math.random()*q.length)];ult[k]=n;return n};
 /* con sonido quitado o en el cronómetro ciego se da por hecho y no suena nada */
 const callado=()=>{if(S.muted)return true;try{return Crono.callada()}catch(e){return false}};
 /* true si se ha ocupado la grabación (o tocaba callar); false: que suene el generado */
 function suena(nombre,o={}){
  if(callado())return true;const a=A();if(a&&a.state!=='running'&&vivos.size>3)return true;/* antes del primer toque no se acumulan */
  if(nombre==='redoble'){
   const s=o.seg||1.5,l=dispara('redoble',{bucle:s});if(!l){pide(['redoble','redoble-fin']);return false}dispara('redoble-fin',{en:s,vol:s<1?.5:.9});agacha(.35,s+.9);return true}
  const e=EFECTOS[nombre];if(!e)return false;const t=vale(e.f);if(!t.length)return false;const hay=t.filter(n=>listo['efectos/'+n]);if(!hay.length){pide(t);return false}
  if(a&&nombre==='bien'&&a.currentTime<finVictoria)return true;/* la fanfarria pequeña no pisa a la grande */
  const n=elige(hay),d=dispara(n,{ritmo:(o.ritmo||1)*(e.r||1),vol:(e.v||1)*(o.vol===undefined?1:o.vol),en:o.en,hasta:o.hasta});if(!d)return false;
  if(nombre==='victoria')finVictoria=a.currentTime+3.5;if(e.b&&!o.sin)agacha(e.b,Math.min(d,5)+(o.en||0));return true}
 const pide=l=>l.forEach(n=>{const r='efectos/'+n;if(!(Date.now()-fallos[r]<20000))abre(r).catch(nada)});
 /* los generados. Llaman a los de comun.js, que solo prueban con suena(): no hay vuelta sin fin */
 const NOTAS=(l,p,d,v)=>l.forEach((f,i)=>tone(f,d,'triangle',v||.18,i*p));
 const GENERADO={victoria:()=>fanfare(),bien:()=>fanfare(),pena:()=>NOTAS([330,294,262,220],.24,.32),acierto:()=>ding(),campana:()=>ding(),fallo:()=>buzz(),empate:()=>NOTAS([523,659,523],.14,.18),redoble:o=>drumroll(o.seg||1.5),
  tictac:()=>tone(1200,.12,'square',.12),dado:()=>[0,.3,.58,.78].forEach((t,k)=>hit(t,.55-.13*k,.1,600+k*230)),avanza:o=>{tone(392*(o.ritmo||1),.11,'triangle',.18);hit(0,.12,.05,900)},
  retrocede:()=>NOTAS([330,247],.15,.3,.2),cambio:()=>NOTAS([523,784,523],.12,.18),pozo:()=>NOTAS([392,330,262,196,131],.12,.2,.2),turno:()=>tone(660,.12,'triangle',.16),tiempo:()=>buzz(),
  aplauso:()=>{for(let i=0;i<26;i++)hit(i*.07,.16*(1-i/30),.05,1200+Math.random()*900)},risa:()=>NOTAS([523,494,523,494],.12,.1)};
 function pon(nombre,o={}){try{if(suena(nombre,o))return true;const g=GENERADO[nombre];if(g)g(o);return !!g}catch(e){return false}}
 /* el dado que rebota: un golpe suelto en cada toque con la mesa (segundos), cada vez más flojo */
 function toques(l){if(callado())return true;if(!listo['efectos/dado-1']){pide(['dado-1','dado-2','dado-3']);return false}l.forEach((t,k)=>dispara('dado-'+(1+k%3),{en:t,vol:1.2-.22*k,ritmo:1+.05*k}));return true}
 function corta(){vivos.forEach(s=>{try{s.stop()}catch(e){}});vivos.clear();finVictoria=0}

 /* ---- la música baja mientras suena un efecto y mientras hay que leer ---- */
 let bajaHasta=0,bajaA=1,vuelve=0;
 function agacha(n,seg){const h=Date.now()+seg*1000;bajaA=Date.now()<bajaHasta?Math.min(bajaA,n):n;bajaHasta=Math.max(bajaHasta,h);aplica();clearTimeout(vuelve);vuelve=setTimeout(aplica,bajaHasta-Date.now()+30)}
 function leyendo(){if(pagina)return nPagina;try{const s=G.isla;if(G.fase==='jugar'||G.fase==='juicio'){if(G.fase==='jugar'&&ESCUCHA.test(G.juego))return .001;if(HABLA.test(G.juego))return .4}return G.fase==='cartel'||G.fase==='isla'&&s&&(s.guia||s.paso==='casilla'&&s.c&&s.c.nueva||s.paso==='reto')?.55:1}catch(e){return 1}}
 let nivel=1,mesa=null,voz=1;/* voz: lo que baja todo mientras habla el cuñado (voz.js) */
 function aplica(){
  const v=Math.min(leyendo(),voz,Date.now()<bajaHasta?bajaA:1);if(v===nivel)return;const sube=v>nivel;nivel=v;
  if(mesa){const t=mesa.context.currentTime;mesa.gain.cancelScheduledValues(t);mesa.gain.setTargetAtTime(v,t,sube?.35:.05)}
  if(typeof bajaMusica==='function')bajaMusica(v)}

 /* ---- la música ---- */
 let base=null,pedido=null,falla=null,cur=null,vez=0,puesto='',desde=0;const sitio={},vuelta={},ultimas=[];
 /* un tema por su nombre: se apunta y se devuelve de cuál de los tres de siempre es */
 function tema(id){const t=TEMAS[id];pedido=t?id:null;return t?t.de:id}
 const caracter=id=>{let j;try{j=JUEGOS.find(j=>j.id===id)}catch(e){}const t=j&&j.musica||CARACTER[id];return TEMAS[t]?t:/^c_/.test(id||'')?'risa':'tranquilo'};
 /* la isla que se está viendo: la de quien juega o, entre rondas, la de quien va delante. El mismo reparto que isla.js */
 function islaDe(s){const l=s.f||[],n=s.n||40,k=Math.min(3,Math.max(1,Math.round(n/40))),o=(s.orden||[])[s.i]||{},f=!['mapa','orden','pronos'].includes(s.paso)&&l.find(x=>x.id===(s.paso==='anda'&&s.anda&&s.anda[0]?s.anda[0].id:o.id))||l.slice().sort((a,b)=>b.pos-a.pos)[0]||{pos:0};
  return{t:['isla','feria','montana'].slice(-k)[Math.min(k-1,Math.floor(f.pos/Math.ceil(n/k)))],f}}
 /* qué tema toca ahora mismo */
 function auto(){
  if(pagina)try{const x=[].concat(pagina());nPagina=x[1]||1;return x[0]}catch(e){return''}
  if(pedido)return pedido;let f,s;try{f=G.fase;s=G.isla&&(f==='isla'||G.isla.mini)?G.isla:null}catch(e){}
  if(!f)return{ambiente:'sala',tension:'tranquilo',intro:'navidad'}[base];
  if(f==='podio')return base==='intro'?'victoria':'cima';if(base==='intro')return'navidad';
  if(f==='isla'&&s){const p=s.paso,c=s.c||{};
   if(p==='cima')return'victoria';if(['apuesta','duelo','duelofin','premio'].includes(p))return'duelo';
   if(p==='cueva'||['casilla','pozo'].includes(p)&&/^cv|pozo|cueva/.test(c.t||''))return'cueva';
   const{t,f}=islaDe(s);if(f.cue!==undefined)return'cueva';
   if(['reto','retofin','control','rifa'].includes(p)||p==='turno'&&(s.ctrl||[]).some(k=>k.pos===f.pos&&!(f.ok||[]).includes(k.pos)))return'reto';
   if(base==='tension')return'cima';return p==='turno'?'turno':t}
  if(f==='jugar'||f==='votar'||f==='juicio'){
   const q=G.hasta?(G.hasta-Date.now())/1000:99;if(base==='tension'&&(q<10||puesto==='ultimos'&&q<14))return'ultimos';
   if(base==='tension'&&(G.desem||s&&s.mini&&s.paso==='duelo'))return'duelo';return caracter(G.juego)}
  return{sala:'sala',ruleta:'navidad',gira:'navidad',cartel:'navidad',elegir:'navidad',suspense:'intriga',tabla:'tabla'}[f]||'resultados'}
 /* si un tema está descartado entero, su vecino */
 const VECINO={turno:'isla',cueva:'isla',cima:'duelo',duelo:'rapido',ultimos:'tranquilo',rapido:'tranquilo',tranquilo:'rapido',resultados:'sala',isla:'sala',navidad:'sala',victoria:'navidad',sala:'resultados',risa:'concurso',engano:'intriga',dibujar:'tranquilo',mover:'rapido',intriga:'tranquilo',concurso:'rapido',tabla:'resultados',feria:'isla',montana:'isla',reto:'duelo',regalos:'navidad',espias:'intriga',mision:'tranquilo'};
 function buena(t){if(!TEMAS[t])return'';for(let i=0;i<5;i++){if(vale(TEMAS[t].f).length)return t;t=VECINO[t]}return''}
 /* base: 'ambiente', 'tension' o 'intro'. si no baja la grabación, llama a no(). Devuelve false si está todo descartado */
 function toca(b,no){base=b;falla=no;puesto='';if(!buena(auto()))return false;cambia();return true}
 const donde=c=>((c.a.currentTime-c.t0)+c.off)%c.largo;
 function suelta(ms=700){if(!cur)return;const c=cur;cur=null;sitio[c.n]=donde(c);const t=c.a.currentTime;try{c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+ms/1000);c.s.stop(t+ms/1000+.05)}catch(e){}}
 function para(){vez++;base=null;puesto='';suelta()}
 function cambia(){
  const t=buena(auto());if(!t||t===puesto)return;const T=TEMAS[t],l=vale(T.f),mia=++vez;puesto=t;desde=Date.now();
  vuelta[t]=(vuelta[t]===undefined?-1:vuelta[t])+1;const n=l[vuelta[t]%l.length],r='musica/'+n;
  abre(r).then(b=>{if(mia!==vez||!base||S.muted)return;suelta();
   const a=A();if(!a)throw 0;if(!mesa||mesa.context!==a){mesa=a.createGain();mesa.gain.value=nivel;mesa.connect(a.musica||a.destination)}
   const s=a.createBufferSource(),g=a.createGain(),largo=LARGO[n],off=T.cero?0:sitio[n]||0,t0=a.currentTime+.02;s.buffer=b;s.loop=true;s.loopStart=MARGEN;s.loopEnd=MARGEN+largo;
   g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(T.v*FONDO[T.de],t0+(T.cero?.12:.6));s.connect(g).connect(mesa);s.onended=()=>g.disconnect();s.start(t0,MARGEN+off);cur={a,s,g,n,t0,off,largo};
   /* descomprimidos, solo los tres últimos: cada uno ocupa unos 20 MB */
   const i=ultimas.indexOf(r);if(i>=0)ultimas.splice(i,1);ultimas.push(r);while(ultimas.length>3){const x=ultimas.shift();delete audio[x];delete listo[x]}
  }).catch(()=>{if(mia!==vez||!base)return;if(!cur){const f=falla;base=null;puesto='';if(f)f()}})}
 /* cada 0,4 s: ¿ha cambiado el momento? Sin saltar a cada paso: un tema dura al menos cuatro segundos, salvo que corra prisa */
 const PRISA=['ultimos','duelo','victoria','cima'];
 const calla=()=>{vez++;puesto='';suelta()};
 /* solo suena la tele: en la portada, si la pantalla es grande; en los móviles, nunca */
 const enTele=()=>document.body.classList.contains('entele'),portada=()=>!enTele()&&!!document.querySelector('.portal')&&matchMedia('(min-width:900px)').matches;
 /* las páginas aparte, que no llevan musica.js: f() dice el tema de cada pantalla ('' es silencio; ['risa',.4], más baja). Pone un botón para quitarla si la página no tiene el suyo */
 let pagina=null,nPagina=1,reposo=0;
 function enPagina(f,boton){pagina=f;const m=k=>{try{return localStorage.getItem('calo-callado')===k}catch(e){return false}};if(boton)S.muted=m('1');
  ['pointerup','keydown','click'].forEach(e=>addEventListener(e,()=>{A();carga()},{capture:true,passive:true}));
  if(boton){const b=document.createElement('button');b.id='sonidoya';b.style.cssText='position:fixed;right:12px;bottom:12px;z-index:60;font:600 16px Vollkorn,Georgia,serif;padding:8px 14px;min-height:44px;border:3px solid #1b120c;border-radius:22px;background:#fff6dc;color:#1b120c;cursor:pointer';const p=()=>b.textContent='Sonido: '+(S.muted?'no':'sí');p();b.onclick=()=>{S.muted=!S.muted;if(S.muted)corta();try{localStorage.setItem('calo-callado',S.muted?'1':'0')}catch(e){}p()};document.body.append(b)}}
 function mira(){aplica();if(pagina){if(S.muted){if(cur||puesto)calla();return}if(!base&&ac&&ac.state==='running'&&Date.now()>reposo){base='ambiente';falla=()=>{reposo=Date.now()+30000}}}
  else if(base&&typeof music==='function'&&!enTele()&&!portada()&&base!=='prueba'){music(null);return}
  if(!base||base==='prueba'||S.muted)return;const t=buena(auto());if(!t){if(cur||puesto)calla();return}
  if(typeof G!=='undefined'&&G&&G.fase==='cartel'&&!pagina)baja('musica/'+(vale(TEMAS[caracter(G.juego)].f)[0]||'tranquilo')).catch(nada);if(t&&t!==puesto&&(Date.now()-desde>4000||PRISA.includes(t)||pedido))cambia()}
 setInterval(()=>{try{mira()}catch(e){}},400);

 /* ---- por significado ---- */
 /* al abrir la respuesta: nadie suma, todos igual, última ronda o lo normal */
 const RISAS=/^(trola|cuela|dibujo|busca|subasta|c_)/;/* en estos, detrás, el público ríe o aplaude */
 function revela(pts,final,n){const v=Object.values(pts||{}).filter(x=>x>0),q=!v.length?'pena':final?'victoria':v.length>1&&v.length>=n&&v.every(x=>x===v[0])?'empate':'bien',r=pon(q);
  try{if(q==='bien'&&RISAS.test(G.juego))suena(Math.random()<.5?'risa':'aplauso',{en:1.2})}catch(e){}return r}
 /* la isla: true si ese paso ya suena. Lo que no está aquí lo pone isla.js como siempre */
 function isla(p,s){
  const c=s.c||{};
  if(p==='turno')return pon('turno');
  if(p==='anda'&&s.anda&&s.anda[0]){const f=s.f.find(x=>x.id===s.anda[0].id);return pon('avanza',{ritmo:2**(((f?f.pos:0)%12)/12)})}
  if(p==='casilla'&&['avanza','retrocede','cambio'].includes(c.t))return pon(c.t==='avanza'?'acierto':c.t);
  if(p==='pozo')return pon('pozo',{en:.25});
  if(p==='retofin')return pon(c.ok?'bien':'pena');if(p==='duelofin')return pon(c.gana?'bien':'empate');
  if(p==='cima')pon('victoria');return false}
 /* la elección de la página de escucha */
 function descarta(n,si){fuera=fuera.filter(x=>x!==n);if(si)fuera.push(n);try{localStorage.setItem('calo-fuera',JSON.stringify(fuera))}catch(e){}}

 const CREDITOS='Música: «The Show Must Be Go», «Up on a Housetop», «Mister Exposition», «Super Circus», «Olde Timey», «Long Stroll», «Hyperfun», «DarxieLand», «Scheming Weasel (faster version)», «Iron Horse - Distressed», «Dark Hallway (distressed)», «Amazing Plan - Distressed», «Hot Swing», «Super Polka», «Fluffing a Duck», «Happy Boy Theme», «Sneaky Snitch», «Carefree», «Run Amok», «Deck the Halls B», «Meanwhile in Bavaria», «Investigations», «Glee Club Polka», «Marty Gots a Plan», «Oh, Christmas Tree», «Spy Glass», «Hidden Agenda» y «Off to Osaka», <a href="https://incompetech.com" target="_blank" rel="noopener">Kevin MacLeod (incompetech.com)</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>; recortadas, en bucle y con el volumen igualado. Efectos: grabaciones CC0 de <a href="https://freesound.org" target="_blank" rel="noopener">freesound.org</a>.';
 return{habla:v=>{voz=v;aplica()},pagina:enPagina,portada,caracter,LARGO,pon,suena,toques,corta,carga,prepara,tema,toca,para,mira,revela,isla,descarta,EFECTOS,TEMAS,CREDITOS,fuera:()=>[...fuera],
  /* para las pruebas y la página de escucha */
  dispara,abre,ahora:()=>({base,tema:puesto,suena:cur&&cur.n,seg:cur?donde(cur):0,nivel,efectos:vivos.size,listos:Object.keys(listo).length}),
  sola(n,v){para();base='prueba';const mia=vez;return abre('musica/'+n).then(b=>{if(mia!==vez)return;pedido=Object.keys(TEMAS).find(t=>TEMAS[t].f.includes(n));const T=TEMAS[pedido],a=A();if(!mesa||mesa.context!==a){mesa=a.createGain();mesa.connect(a.musica||a.destination)}
   const s=a.createBufferSource(),g=a.createGain(),off=v?LARGO[n]-v:0;g.gain.value=T.v*FONDO[T.de];s.buffer=b;s.loop=true;s.loopStart=MARGEN;s.loopEnd=MARGEN+LARGO[n];s.connect(g).connect(mesa);s.start(0,MARGEN+off);puesto=pedido;cur={a,s,g,n,t0:a.currentTime,off,largo:LARGO[n]}})}}
})();
