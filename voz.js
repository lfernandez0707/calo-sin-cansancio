/* ================= VOZ: el cuñado presenta (solo en la tele) =================
   Frases grabadas: voz/<clave>-<n>.mp3, con n desde 1. voz/frases.js dice cuántas hay: const VOCES={clave:cuántas}. De serie, sí: se quita en «Música».
   Mira la partida cinco veces por segundo y no toca nada de ella. Nada espera por la voz: si no arranca en un segundo o falta
   el archivo, se calla y el juego sigue igual. Si la pantalla cambia, la frase acaba encima, salvo que toque decir otra cosa o callarse. Nunca dice nombres de personas ni una respuesta. */
const Voz=(()=>{
 const GUARDADA='calo-voz',ARRANCA=1000,TOPE=12000,BAJA=.3,V=((document.currentScript||{}).src||'').split('?')[1]||'';
 let si=true;try{si=localStorage.getItem(GUARDADA)!=='no'}catch(e){}
 /* el color que lleva pintado el equipo: los seis primeros de COLORES y los de EQUIPOS. Con otro color, la frase sin color */
 const TINTES=['rojo','azul','verde','marron','morado','turquesa'],color=x=>{if(!porEquipos()&&!(x.js[0]||{}).g)return '';const c=String(x.c).toLowerCase(),i=COLORES.findIndex(k=>k.toLowerCase()===c),e=EQUIPOS.findIndex(k=>k.c.toLowerCase()===c);return TINTES[i]||TINTES[e]||''};
 const con=(k,x)=>color(x)?[k+'-'+color(x),k]:[k];
 /* aquí la solución es una persona: ni se dice quién gana */
 const SIN_NOMBRE=['asoma','bicho','quien','amigo','dibujo','c_quiensoy'];
 /* mientras se juega solo se habla en los de mirar y tocar el móvil: en los demás habla la mesa, se escucha o se cuenta el tiempo */
 const FINAL=['time','cerca','porc','precio','linea','pesa','quien','dibujo','asoma'],ESPERA=['time','cerca','porc','precio','quien'],ESCUCHA=/^(pulsador|c_(cancion|suena))$/;
 const enTele=()=>document.body.classList.contains('entele'),cuantas=()=>typeof VOCES==='object'&&VOCES||{},hay=()=>Object.values(cuantas()).some(n=>n>0);
 const de=k=>Array.from({length:cuantas()[k]||0},(_,i)=>`voz/${k}-${i+1}.mp3`);

 /* ---- los archivos: la lista se pide al abrir la tele; las frases, tras el primer toque y solo con la voz puesta, de tres en tres ---- */
 const bajado={},falta=new Set();let pedida=false,bajando=false,tocada=false;
 ['pointerdown','keydown'].forEach(e=>addEventListener(e,()=>{if(tocada)return;tocada=true;baja()},true));
 function pide(){if(pedida||!enTele())return;pedida=true;const s=document.createElement('script');s.src='voz/frases.js'+(V?'?'+V:'');s.onload=()=>{const d=document.getElementById('musd');if(d&&d.open&&!d.querySelector('[data-x="voz"]'))panelMusica();baja()};s.onerror=()=>{};document.head.appendChild(s)}
 async function baja(){if(!si||!tocada||!enTele()||bajando||!hay())return;bajando=true;const l=Object.keys(cuantas()).flatMap(de).filter(f=>!bajado[f]);
  await Promise.all([0,1,2].map(async()=>{while(l.length&&si){const f=l.shift();try{const r=await fetch(f);if(r.ok)bajado[f]=URL.createObjectURL(await r.blob());else falta.add(f)}catch(e){}}}));bajando=false}

 /* ---- barajadas: ninguna se repite hasta gastar su lista ---- */
 const bolsa={},ult={};
 function saca(claves){for(const k of claves){const l=de(k).filter(x=>!falta.has(x));if(!l.length)continue;
   let b=(bolsa[k]||[]).filter(x=>l.includes(x));if(!b.length){b=l.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b.length>1&&b.at(-1)===ult[k])b.unshift(b.pop())}
   const x=ult[k]=b.pop();bolsa[k]=b;return x}return null}

 /* ---- una frase cada vez ---- */
 let cur=null;const musica=v=>{try{Sonidos.habla(v)}catch(e){}};
 function acaba(c){if(cur!==c)return;cur=null;clearTimeout(c.r);try{c.a.pause();c.a.removeAttribute('src')}catch(e){}if(c.baja)musica(1)}
 const corta=()=>cur&&acaba(cur);
 function di(claves){try{
  const x=saca(claves);if(!x)return false;corta();const a=new Audio(bajado[x]||x),c=cur={a,x,k:antes};a.volume=Math.max(0,Math.min(1,(S.ve===undefined?.8:S.ve)*1.25));
  a.onplaying=()=>{if(cur!==c||c.baja)return;clearTimeout(c.r);c.r=setTimeout(()=>acaba(c),TOPE);c.baja=1;musica(BAJA)};
  a.onended=()=>acaba(c);a.onerror=()=>{if(cur===c)acaba(c)};c.r=setTimeout(()=>acaba(c),ARRANCA);
  const p=a.play();if(p&&p.catch)p.catch(()=>acaba(c));return true}catch(e){corta();return false}}

 /* ---- qué toca decir: [identificador, espera en ms, claves por orden de preferencia, 1 si no debe cortar la frase de antes] ---- */
 const dichas=new Set();
 function gana(){
  const d=G.d||{},pts=d.pts;if(!pts||G.desem||G.juego==='todo'&&!d.fin||ESCUCHA.test(G.juego))return null;if(SIN_NOMBRE.includes(G.juego))return['sinNombre'];
  const l=clasif().map(x=>{const p=x.js.map(j=>pts[j.id]||0);return{f:x,x:porEquipos()?p.reduce((a,b)=>a+b,0)/(p.length||1):Math.max(0,...p)}}),mx=Math.max(0,...l.map(o=>o.x)),w=l.filter(o=>o.x===mx);
  return !mx?['nadie']:w.length>1?['empate']:con('gana',w[0].f)}
 function podio(){const l=clasif(),w=l.filter(x=>puestoEn(l,x)===1);return !w.length||!l[0].s?null:w.length>1?['podios']:con('podio',w[0])}
 function cola(){const l=clasif();return l.length>2&&l.at(-1).s<l.at(-2).s?['ultimo']:null}
 /* lo que saldría a cada paso, solo la mitad de las veces, para que no canse */
 const aveces=k=>()=>Math.random()<.5?[k]:null;
 function toca(){
  const f=G.fase,s=G.isla,r=[G.juego,G.ronda,G.k].join('|');
  if(f==='ruleta'&&!G.hechos.length||f==='isla'&&s&&s.paso==='mapa'&&!s.hechos.length)return['hola',900,['hola']];
  if(f==='isla'&&s){const a=(s.orden&&s.orden[s.i]||{}).id||'';
   if(s.paso==='turno'&&a)return desde()>8000?['espera'+s.num,8000,aveces('espera'),1]:['turno'+s.num,600,con('turno',Isla.quien(a))];
   if(s.paso==='rueda')return['tirar'+s.num,150,aveces('tirar'),1];
   if(s.paso==='casilla'&&s.c)return['casilla'+s.num,300,['casilla-'+s.c.t]];if(s.paso==='cima')return['cima'+s.num,900,['cima']];
   if(s.paso==='retofin')return['reto'+s.num,900,aveces(s.c&&s.c.ok?'acierto':'fallo')];return null}
  if(f==='gira')return['ruleta'+G.hechos.length,500,aveces('ruleta'),1];
  if(f==='cartel')return['cartel'+G.juego+G.hechos.length,500,[/^c_/.test(G.juego)?'duelo':'juego-'+G.juego,'cartel']];
  if(f==='jugar'&&!G.desem){if(G.final&&FINAL.includes(G.juego)&&!dichas.has('final'+r))return['final'+r,900,['final']];
   if(ESPERA.includes(G.juego)&&G.hasta&&G.tot>=20&&Date.now()>G.hasta-G.tot*450&&G.hasta-Date.now()>7000&&dentro().some(p=>G.resp[p.id]===undefined))return['tarda'+r,3000,aveces('espera'),1]}
  if(f==='tabla')return['tabla'+G.juego+G.hechos.length,1300,cola];
  if(f==='reveal')return['gana'+r,1900,gana];
  if(f==='podio'&&G.paso===3)return['podio',1700,podio];return null}

 /* dónde no puede quedar sonando la frase de antes: donde la mesa habla, escucha o cuenta */
 const calla=()=>{const f=G.fase;return['sala','votar','juicio'].includes(f)||f==='jugar'&&!FINAL.includes(G.juego)||f==='reveal'&&ESCUCHA.test(G.juego)};
 /* la pantalla ha cambiado si cambia algo de esto */
 const clave=()=>{const s=G.isla||{};return[G.codigo,G.fase,G.juego,G.ronda,G.k,G.paso,G.fase==='isla'?s.num+s.paso:'',G.desem?1:0].join('|')};
 let antes='',t0=0,tr=0;const desde=()=>Date.now()-t0;
 function mira(){try{
  if(!enTele()||typeof G==='undefined'||!G)return;pide();if(!si)return;
  const k=clave();if(k!==antes){antes=k;t0=tr=Date.now();if(calla())corta();if(G.fase==='sala')dichas.clear()}
  if(S.muted||G.pausa||eligiendo){corta();return}if(cur&&cur.k===k)return;
  /* con la ruleta de minijuegos girando encima, el cartel aún no se ve */
  if(G.fase==='cartel'&&IslaFx.hay()){t0=Date.now();const id='ruleta'+G.hechos.length;if(t0-tr>400&&!dichas.has(id)){dichas.add(id);const q=!cur&&aveces('ruleta')();if(q)di(q)}return}
  const m=toca();if(!m||dichas.has(m[0])||desde()<m[1])return;if(m[0]==='podio')dichas.clear();dichas.add(m[0]);if(cur&&m[3])return;
  const q=typeof m[2]==='function'?m[2]():m[2];if(q)di(q)}catch(e){corta()}}
 setInterval(mira,200);

 /* ---- el botón, junto al del sonido: solo si hay frases ---- */
 const boton=()=>enTele()&&hay()?`<button class="btn ghost" data-x="voz" aria-pressed="${si}">Voz: ${si?'sí':'no'}</button>`:'';
 function cambia(){si=!si;try{localStorage.setItem(GUARDADA,si?'si':'no')}catch(e){}corta();if(!si)return;
  tocada=true;baja();try{antes=clave();t0=tr=Date.now();const m=toca();if(m)dichas.add(m[0]);dichas.add('hola')}catch(e){}if(!S.muted)di(['hola'])}
 addEventListener('pagehide',corta);
 return{boton,cambia,corta,saca,toca,habla:()=>cur&&cur.x}
})();
