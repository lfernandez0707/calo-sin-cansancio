/* ================= VOZ: el cuñado presenta (solo en la tele) =================
   Frases grabadas: voz/<clave>-<n>.mp3, con n desde 1. voz/frases.js dice cuántas hay: const VOCES={clave:cuántas}. De serie, sí: se quita en «Sonido».
   Mira la partida cinco veces por segundo y no toca nada de ella. Nada espera por la voz: si no arranca en un segundo o falta
   el archivo, se calla y el juego sigue igual. Si la pantalla cambia, la frase acaba encima, salvo que toque decir otra cosa o callarse. Nunca dice una respuesta. Solo nombra a
   quien está jugando con su personaje (p<N>-…, con N su puesto en NOMBRES), y nunca donde un nombre pueda ser la solución.
   Mientras se juega, solo para meter prisa a quien tarda (p<N>-tarda). */
const Voz=(()=>{
 const GUARDADA='calo-voz',ARRANCA=1000,TOPE=12000,BAJA=.2,V=((document.currentScript||{}).src||'').split('?')[1]||'';
 let si=true;try{si=localStorage.getItem(GUARDADA)!=='no'}catch(e){}
 /* el color que lleva pintado el equipo: los seis primeros de COLORES y los de EQUIPOS. Con otro color, la frase sin color */
 const TINTES=['rojo','azul','verde','marron','morado','turquesa'],color=x=>{if(!porEquipos()&&!(x.js[0]||{}).g)return '';const c=String(x.c).toLowerCase(),i=COLORES.findIndex(k=>k.toLowerCase()===c),e=EQUIPOS.findIndex(k=>k.c.toLowerCase()===c);return TINTES[i]||TINTES[e]||''};
 const con=(k,x)=>color(x)?[k+'-'+color(x),k]:[k];
 /* aquí la solución es una persona: ni se dice quién gana */
 const SIN_NOMBRE=['asoma','bicho','quien','amigo','dibujo','c_quiensoy'];
 /* mientras se juega solo se habla en los de mirar y tocar el móvil: en los demás habla la mesa, se escucha o se cuenta el tiempo */
 const FINAL=['time','cerca','porc','precio','linea','pesa','quien','dibujo','asoma'],ESPERA=['time','cerca','porc','precio','quien'],ESCUCHA=/^(pulsador|c_(cancion|suena))$/;
 const enTele=()=>document.body.classList.contains('entele'),cuantas=()=>typeof VOCES==='object'&&VOCES||{},hay=()=>Object.values(cuantas()).some(n=>n>0);
 /* solo suena lo que habla de quien está jugando ahora: el dueño de la frase y todos los que se nombran en ella. Los números, puestos en NOMBRES.
    Una frase grabada que nombre a alguien más se apunta aquí; con varias listas, basta con que esté uno de cada una */
 const NOMBRA={'p1-pulla-3':[[2]],'p2-pulla-2':[[1]],'p3-ultimo-2':[[4]],'p3-pulla-4':[[4]],'p7-pulla-3':[[6]],'p21-pulla-3':[[22]],'p22-pulla-2':[[1]],'p23-pulla-2':[[4]],
  'p24-turno-1':[[3]],'p24-tarda-1':[[3]],'p24-ultimo-1':[[3]],'p24-pulla-1':[[3]],'p24-pulla-3':[[3]],'juego-bomba-1':[[2,17]]};
 const de=k=>{const g=gente(),n=+(/^p(\d+)-/.exec(k)||[])[1]||0;if(n&&!g.includes(n))return[];
  return Array.from({length:cuantas()[k]||0},(_,i)=>`${k}-${i+1}`).filter(x=>(NOMBRA[x]||[]).every(l=>l.some(i=>g.includes(i)))).map(x=>`voz/${x}.mp3`)};

 /* el personaje de alguien: su puesto en NOMBRES, o 0 si no usa ninguno o se le ha puesto otro nombre */
 const puesto=p=>{const n=+(/^@(\d+)$/.exec(p&&p.f||'')||[])[1]||0,q=x=>String(x||'').trim().toLowerCase();return n&&NOMBRES[n-1]&&q(NOMBRES[n-1])===q(p.n)?n:0};
 const gente=()=>typeof G==='undefined'||!G?[]:[...new Set(personas(dentro()).map(puesto).filter(Boolean))];
 /* sin equipos, la mitad de las veces va delante la frase con su nombre */
 const con1=(k,id,x)=>{const p=G.j[id],n=!porEquipos()&&!unMovil()&&p&&!p.g&&dentro().includes(p)?puesto(p):0;return n&&Math.random()<.5?[`p${n}-${k}`,...con(k,x)]:con(k,x)};
 /* una frase con nombre por algo que acaba de pasar (tarda, falla, ultimo, gana). l: jugadores; si son equipos, vale cualquiera de su gente, no solo quien lleva el móvil */
 let nombrado=0;
 const mote=(k,l)=>{let n=[...new Set(personas((l||[]).filter(Boolean)).map(puesto))].filter(n=>n&&de(`p${n}-${k}`).some(x=>!falta.has(x)));if(n.length>1)n=n.filter(x=>x!==nombrado);if(!n.length)return null;nombrado=n[Math.floor(Math.random()*n.length)];return`p${nombrado}-${k}`};
 const suya=a=>(Isla.quien(a)||{}).js||[G.j[a]];
 /* una pulla: a alguien de los que están, sin repetir hasta pasar por todos */
 let pullados=new Set(),pullado=0;
 const pullables=()=>gente().filter(n=>de(`p${n}-pulla`).some(x=>!falta.has(x)));
 function pulla(){const l=pullables();if(!l.length)return null;let q=l.filter(n=>!pullados.has(n));if(!q.length){pullados.clear();q=l.length>1?l.filter(n=>n!==pullado):l}pullado=q[Math.floor(Math.random()*q.length)];pullados.add(pullado);return[`p${pullado}-pulla`]}

 /* ---- los archivos: la lista se pide al abrir la tele; las frases, tras el primer toque y solo con la voz puesta, de tres en tres ---- */
 const bajado={},falta=new Set();let pedida=false,bajando=false,otra=false,tocada=false;
 ['pointerdown','keydown'].forEach(e=>addEventListener(e,()=>{if(tocada)return;tocada=true;baja()},true));
 function pide(){if(pedida||!enTele())return;pedida=true;const s=document.createElement('script');s.src='voz/frases.js'+(V?'?'+V:'');s.onload=()=>{const d=document.getElementById('musd');if(d&&d.open&&!d.querySelector('[data-x="voz"]'))panelMusica();baja()};s.onerror=()=>{};document.head.appendChild(s)}
 async function baja(){if(!si||!tocada||!enTele()||!hay())return;if(bajando){otra=true;return}bajando=true;otra=false;const l=Object.keys(cuantas()).flatMap(de).filter(f=>!bajado[f]);
  await Promise.all([0,1,2].map(async()=>{while(l.length&&si){const f=l.shift();try{const r=await fetch(f,{cache:'no-cache'});if(r.ok)bajado[f]=URL.createObjectURL(await r.blob());else falta.add(f)}catch(e){}}}));bajando=false;if(otra)baja()}

 /* ---- barajadas: ninguna se repite hasta gastar su lista ---- */
 const bolsa={},ult={};
 function saca(claves){for(const k of claves){const l=de(k).filter(x=>!falta.has(x));if(!l.length)continue;
   let b=(bolsa[k]||[]).filter(x=>l.includes(x));if(!b.length&&!bolsa[k]&&/^p\d/.test(k))b=l.slice();/* las que llevan nombre, la primera vuelta de la última grabada a la primera */
   if(!b.length){b=l.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b.length>1&&b.at(-1)===ult[k])b.unshift(b.pop())}
   const x=ult[k]=b.pop();bolsa[k]=b;return x}return null}

 /* ---- una frase cada vez ---- */
 let cur=null;const musica=v=>{try{Sonidos.habla(v)}catch(e){}};
 function acaba(c){if(cur!==c)return;cur=null;clearTimeout(c.r);try{c.a.pause();c.a.removeAttribute('src');if(c.g)c.g.disconnect()}catch(e){}if(c.baja)musica(1)}
 const corta=()=>cur&&acaba(cur),fuerte=()=>Math.max(0,Math.min(1,(S.vv===undefined?.8:S.vv)*1.25)),nivel=()=>{if(!cur)return;if(cur.g)cur.g.gain.value=gana1();else cur.a.volume=fuerte()};
 /* las grabaciones a tope se quedaban cortas en la tele: pasan por un amplificador con limitador, que sube la voz sin que raspe.
    El 80 % de siempre suena unos 3,5 dB más fuerte que antes y el 100 %, unos 5. Sin él, como antes */
 const gana1=()=>1.3*Math.pow((S.vv===undefined?.8:S.vv)/.8,2.56);let lim=null;
 function limita(c){const l=c.createDynamicsCompressor();l.threshold.value=-6;l.knee.value=3;l.ratio.value=20;l.attack.value=.002;l.release.value=.12;return l}
 function enchufa(c){try{const x=typeof A==='function'&&A();if(!x||x.state!=='running')return;if(!lim||lim.context!==x){lim=limita(x);lim.connect(x.destination)}
  const g=x.createGain();g.gain.value=gana1();const n=x.createMediaElementSource(c.a);n.connect(g);g.connect(lim);c.g=g;c.a.volume=1}catch(e){}}
 /* al mover el volumen se oye una, si no está hablando */
 const prueba=()=>{if(si&&!cur&&!S.muted)di(['hola'])};
 function di(claves){try{
  const x=saca(claves);if(!x)return false;corta();const a=new Audio(bajado[x]||x),c=cur={a,x,k:antes};a.volume=fuerte();enchufa(c);
  a.onplaying=()=>{if(cur!==c||c.baja)return;clearTimeout(c.r);c.r=setTimeout(()=>acaba(c),TOPE);c.baja=1;musica(BAJA)};
  a.onended=()=>acaba(c);a.onerror=()=>{if(cur===c)acaba(c)};c.r=setTimeout(()=>acaba(c),ARRANCA);
  const p=a.play();if(p&&p.catch)p.catch(()=>acaba(c));return true}catch(e){corta();return false}}

 /* ---- qué toca decir: [identificador, espera en ms, claves por orden de preferencia, 1 si no debe cortar la frase de antes, 2 si la espera] ---- */
 const dichas=new Set();
 function gana(){
  const d=G.d||{},pts=d.pts;if(!pts||G.desem||G.juego==='todo'&&!d.fin||ESCUCHA.test(G.juego))return null;if(SIN_NOMBRE.includes(G.juego))return['sinNombre'];
  const l=clasif().map(x=>{const p=x.js.map(j=>pts[j.id]||0);return{f:x,x:porEquipos()?p.reduce((a,b)=>a+b,0)/(p.length||1):Math.max(0,...p)}}),mx=Math.max(0,...l.map(o=>o.x)),w=l.filter(o=>o.x===mx);
  /* quien ha contestado y se queda a cero, solo en los que contestan todos */
  if(mx&&FINAL.includes(G.juego)&&Math.random()<.4){const m=mote('falla',l.filter(o=>!o.x).flatMap(o=>o.f.js.filter(p=>G.resp[p.id]!==undefined)));if(m)return[m]}
  if(mx&&w.length===1&&(porEquipos()||unMovil()||(w[0].f.js[0]||{}).g)&&Math.random()<.4){const m=mote('gana',w[0].f.js);if(m)return[m]}
  return !mx?['nadie']:w.length>1?['empate']:con1('gana',w[0].f.id,w[0].f)}
 function podio(){const l=clasif(),w=l.filter(x=>puestoEn(l,x)===1);return !w.length||!l[0].s?null:w.length>1?['podios']:con('podio',w[0])}
 function cola(){const l=clasif();return l.length>1&&l.at(-1).s<l.at(-2).s?[mote('ultimo',l.at(-1).js),l.length>2?'ultimo':''].filter(Boolean):null}
 /* en la isla, a quien le toca tirar y va el último */
 const colista=a=>{const l=clasif();return l.length>1&&l.at(-1).id===a&&l.at(-1).s<l.at(-2).s&&Math.random()<.4?mote('ultimo',l.at(-1).js):null}
 /* lo que saldría a cada paso, solo la mitad de las veces, para que no canse */
 const aveces=k=>()=>Math.random()<.5?[k]:null;
 function toca(){
  const f=G.fase,s=G.isla,r=[G.juego,G.ronda,G.k].join('|');
  if(f==='ruleta'&&!G.hechos.length||f==='isla'&&s&&s.paso==='mapa'&&!s.hechos.length)return['hola',900,['hola']];
  if(f==='isla'&&s){const a=(s.orden&&s.orden[s.i]||{}).id||'';
   if(s.paso==='turno'&&a)return desde()>8000?['espera'+s.num,8000,()=>{const m=mote('tarda',suya(a));return m?[m]:aveces('espera')()},1]:['turno'+s.num,600,()=>{const m=s.hechos.length>1&&colista(a);return m?[m]:con1('turno',a,Isla.quien(a))}];
   if(s.paso==='rueda')return['tirar'+s.num,150,aveces('tirar'),1];
   if(s.paso==='casilla'&&s.c)return['casilla'+s.num,300,['casilla-'+s.c.t]];if(s.paso==='cima')return['cima'+s.num,900,['cima']];
   if(s.paso==='retofin')return['reto'+s.num,900,()=>{const ok=s.c&&s.c.ok,m=!ok&&a&&Math.random()<.4?mote('falla',suya(a)):null;return m?[m]:aveces(ok?'acierto':'fallo')()}];return null}
  /* una pulla por juego, en la ruleta; en la tabla, si no hay nada que decir del último */
  const pu='pulla'+G.hechos.length;if((f==='ruleta'||f==='gira')&&!dichas.has(pu)&&pullables().length)return[pu,f==='gira'?500:1200,()=>Math.random()<.5?pulla():aveces('ruleta')(),2];
  if(f==='gira')return dichas.has('en'+antes)?null:['ruleta'+G.hechos.length,500,aveces('ruleta'),1];
  if(f==='cartel')return['cartel'+G.juego+G.hechos.length,500,[/^c_/.test(G.juego)?'duelo':'juego-'+G.juego,'cartel']];
  if(f==='jugar'&&!G.desem){if(G.final&&FINAL.includes(G.juego)&&!dichas.has('final'+r))return['final'+r,900,['final']];
   if(ESPERA.includes(G.juego)&&G.hasta&&G.tot>=20&&Date.now()>G.hasta-G.tot*450&&G.hasta-Date.now()>7000&&dentro().some(p=>G.resp[p.id]===undefined))return['tarda'+r,3000,()=>{const m=SIN_NOMBRE.includes(G.juego)?null:mote('tarda',dentro().filter(p=>G.resp[p.id]===undefined));return m&&Math.random()<.7?[m]:aveces('espera')()},1]}
  if(f==='tabla')return['tabla'+G.juego+G.hechos.length,1300,()=>{const c=cola();if(c&&de('ultimo').length||dichas.has(pu)||!pullables().length)return c;dichas.add(pu);return pulla()}];
  if(f==='reveal')return['gana'+r,1900,gana];
  if(f==='podio'&&G.paso===3)return['podio',1700,podio];return null}

 /* dónde no puede quedar sonando la frase de antes: donde la mesa habla, escucha o cuenta */
 const calla=()=>{const f=G.fase;return['sala','votar','juicio'].includes(f)||f==='jugar'&&!FINAL.includes(G.juego)||f==='reveal'&&ESCUCHA.test(G.juego)};
 /* y una con nombre, además, no llega ni a donde se juega ni a los juegos en los que un nombre puede ser la solución */
 const calla1=()=>{const f=G.fase,s=G.isla;return !!cur&&/^voz\/p\d/.test(cur.x)&&!(/-tarda-/.test(cur.x)&&G.fase==='jugar')&&(['elegir','jugar','suspense'].includes(f)||['cartel','reveal'].includes(f)&&SIN_NOMBRE.includes(G.juego)||f==='isla'&&!!s&&['reto','duelo','contra'].includes(s.paso))};
 /* la pantalla ha cambiado si cambia algo de esto */
 const clave=()=>{const s=G.isla||{};return[G.codigo,G.fase,G.juego,G.ronda,G.k,G.paso,G.fase==='isla'?s.num+s.paso:'',G.desem?1:0].join('|')};
 let antes='',t0=0,tr=0,van='';const desde=()=>Date.now()-t0;
 function mira(){try{
  if(!enTele()||typeof G==='undefined'||!G)return;pide();if(!si)return;
  const k=clave();if(k!==antes){antes=k;t0=tr=Date.now();if(calla()||calla1())corta();if(G.fase==='sala')dichas.clear();const g=gente().join();if(g!==van){van=g;baja()}}
  if(S.muted||G.pausa||eligiendo){corta();return}if(cur&&cur.k===k)return;
  /* con la ruleta de minijuegos girando encima, el cartel aún no se ve */
  if(G.fase==='cartel'&&IslaFx.hay()){t0=Date.now();const id='ruleta'+G.hechos.length;if(t0-tr>400&&!dichas.has(id)){dichas.add(id);const q=!cur&&(!SIN_NOMBRE.includes(G.juego)&&pulla()||aveces('ruleta')());if(q)di(q)}return}
  const m=toca();if(!m||dichas.has(m[0])||desde()<m[1])return;if(m[0]==='podio')dichas.clear();if(cur&&m[3]===2)return;dichas.add(m[0]);if(m[3]===2)dichas.add('en'+antes);if(cur&&m[3])return;
  const q=typeof m[2]==='function'?m[2]():m[2];if(q)di(q)}catch(e){corta()}}
 setInterval(mira,200);

 /* ---- el botón, junto al del sonido: solo si hay frases ---- */
 const boton=()=>enTele()&&hay()?`<button class="btn ghost" data-x="voz" aria-pressed="${si}">Comentarios: ${si?'sí':'no'}</button>`:'';
 function cambia(){si=!si;try{localStorage.setItem(GUARDADA,si?'si':'no')}catch(e){}corta();if(!si)return;
  tocada=true;baja();try{antes=clave();t0=tr=Date.now();const m=toca();if(m)dichas.add(m[0]);dichas.add('hola')}catch(e){}if(!S.muted)di(['hola'])}
 addEventListener('pagehide',corta);
 return{boton,cambia,nivel,prueba,hay:()=>enTele()&&hay(),puesta:()=>si,corta,saca,toca,gente,pulla,habla:()=>cur&&cur.x}
})();
