/* ================= VOZ: el cuñado presenta (solo en la tele) =================
   Frases grabadas: voz/frases.js es la lista, VOZ={clave:[{t:'texto',f:'voz/archivo.mp3'},…]}. De serie, no: se enciende en «Música».
   Mira la partida cinco veces por segundo y no toca nada de ella. Nada espera por la voz: si no arranca en un segundo, si falta
   el archivo o si la pantalla cambia, se calla y el juego sigue igual. Nunca dice nombres de personas ni una respuesta. */
const Voz=(()=>{
 const GUARDADA='calo-voz',ARRANCA=1000,TOPE=12000,BAJA=.3,V=((document.currentScript||{}).src||'').split('?')[1]||'';
 let si=false;try{si=localStorage.getItem(GUARDADA)==='si'}catch(e){}
 /* el color de cada equipo, por su puesto en EQUIPOS: el nombre se puede cambiar, el color no */
 const COLOR=['rojo','azul','verde','marron'];
 /* mientras se juega solo se habla en los de mirar y tocar el móvil: en los demás habla la mesa, se escucha o se cuenta el tiempo */
 const FINAL=['time','cerca','porc','precio','linea','pesa','quien','dibujo','asoma'],ESPERA=['time','cerca','porc','precio','quien'],ESCUCHA=/^(pulsador|c_(cancion|suena))$/;
 const enTele=()=>document.body.classList.contains('entele'),lista0=()=>typeof VOZ==='object'&&VOZ||{},hay=()=>Object.values(lista0()).some(l=>l&&l.length);

 /* ---- los archivos: la lista se pide al abrir la tele; las frases, solo con la voz puesta, poco a poco ---- */
 const bajado={},falta=new Set();let pedida=false,bajando=false;
 function pide(){if(pedida||!enTele())return;pedida=true;const s=document.createElement('script');s.src='voz/frases.js'+(V?'?'+V:'');s.onload=()=>{const d=document.getElementById('musd');if(d&&d.open&&!d.querySelector('[data-x="voz"]'))panelMusica();baja()};s.onerror=()=>{};document.head.appendChild(s)}
 async function baja(){if(!si||bajando||!hay())return;bajando=true;const l=[...new Set(Object.values(lista0()).flat().map(x=>x.f))].filter(f=>!bajado[f]);
  await Promise.all([0,1,2].map(async()=>{while(l.length&&si){const f=l.shift();try{const r=await fetch(f);if(r.ok)bajado[f]=URL.createObjectURL(await r.blob());else falta.add(f)}catch(e){}}}));bajando=false}

 /* ---- barajadas: ninguna se repite hasta gastar su lista ---- */
 const bolsa={},ult={};
 function saca(claves){for(const k of claves){const l=(lista0()[k]||[]).filter(x=>!falta.has(x.f));if(!l.length)continue;
   let b=(bolsa[k]||[]).filter(x=>l.includes(x));if(!b.length){b=l.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b.length>1&&b.at(-1)===ult[k])b.unshift(b.pop())}
   const x=ult[k]=b.pop();bolsa[k]=b;return x}return null}

 /* ---- una frase cada vez ---- */
 let cur=null;const musica=v=>{try{Sonidos.habla(v)}catch(e){}};
 function acaba(c){if(cur!==c)return;cur=null;clearTimeout(c.r);try{c.a.pause();c.a.removeAttribute('src')}catch(e){}if(c.baja)musica(1)}
 const corta=()=>cur&&acaba(cur);
 function di(claves){try{
  corta();const x=saca(claves);if(!x)return false;const a=new Audio(bajado[x.f]||x.f),c=cur={a,x};a.volume=Math.max(0,Math.min(1,(S.ve===undefined?.8:S.ve)*1.25));
  a.onplaying=()=>{if(cur!==c||c.baja)return;clearTimeout(c.r);c.r=setTimeout(()=>acaba(c),TOPE);c.baja=1;musica(BAJA)};
  a.onended=()=>acaba(c);a.onerror=()=>{if(cur===c)acaba(c)};c.r=setTimeout(()=>acaba(c),ARRANCA);
  const p=a.play();if(p&&p.catch)p.catch(()=>acaba(c));return true}catch(e){corta();return false}}

 /* ---- qué toca decir: [identificador, espera en ms, claves por orden de preferencia] ---- */
 const dichas=new Set(),color=id=>/^e\d$/.test(id)?COLOR[+id[1]]:'',con=(k,id,...r)=>color(id)?[k+'-'+color(id),...r]:r;
 function gana(){
  const d=G.d||{},pts=d.pts;if(!pts||G.desem||G.juego==='todo'&&!d.fin||ESCUCHA.test(G.juego))return null;
  const l=clasif().map(x=>{const p=x.js.map(j=>pts[j.id]||0);return{id:x.id,x:porEquipos()?p.reduce((a,b)=>a+b,0)/(p.length||1):Math.max(0,...p)}}),mx=Math.max(0,...l.map(o=>o.x)),w=l.filter(o=>o.x===mx);
  return !mx?['nadie']:w.length>1?['empate']:con('gana',w[0].id,'ronda')}
 function podio(){const l=clasif(),w=l.filter(x=>puestoEn(l,x)===1);return !w.length||!l[0].s?null:w.length>1?['empate']:con('podio',w[0].id,'podio')}
 function cola(){const l=clasif();return l.length>2&&l.at(-1).s<l.at(-2).s?['ultimo']:null}
 function toca(){
  const f=G.fase,s=G.isla,r=[G.juego,G.ronda,G.k].join('|');
  if(f==='ruleta'&&!G.hechos.length||f==='isla'&&s&&s.paso==='mapa'&&!s.hechos.length)return['hola',900,['bienvenida']];
  if(f==='isla'&&s){const a=(s.orden&&s.orden[s.i]||{}).id||'';
   if(s.paso==='turno')return desde()>8000?['espera'+s.num,8000,['espera']]:['turno'+s.num,600,con('equipo',a,'turno')];
   if(s.paso==='rueda')return['tirar'+s.num,150,s.num%3?null:['tirar']];/* no en todas las tiradas: cansaría */
   if(s.paso==='retofin')return['reto'+s.num,900,[s.c&&s.c.ok?'acierto':'fallo']];return null}
  if(f==='cartel')return['cartel'+G.juego+G.hechos.length,500,['juego-'+G.juego,'juego']];
  if(f==='jugar'&&!G.desem){if(G.final&&FINAL.includes(G.juego)&&!dichas.has('final'+r))return['final'+r,900,['ultimaRonda']];
   if(ESPERA.includes(G.juego)&&G.hasta&&G.tot>=20&&Date.now()>G.hasta-G.tot*450&&G.hasta-Date.now()>7000)return['tarda'+r,3000,dentro().some(p=>G.resp[p.id]===undefined)?['espera']:null]}
  if(f==='reveal')return['gana'+r,1900,gana];if(f==='tabla')return['tabla'+G.juego+G.hechos.length,1300,cola];
  if(f==='podio'&&G.paso===3)return['podio',1700,podio];return null}

 /* la pantalla ha cambiado si cambia algo de esto: se corta la frase */
 const clave=()=>{const s=G.isla||{};return[G.codigo,G.fase,G.juego,G.ronda,G.k,G.paso,G.fase==='isla'?s.num+s.paso:'',G.desem?1:0].join('|')};
 let antes='',t0=0;const desde=()=>Date.now()-t0;
 function mira(){try{
  if(!enTele()||typeof G==='undefined'||!G)return;pide();if(!si)return;
  const k=clave();if(k!==antes){antes=k;t0=Date.now();corta();if(G.fase==='sala')dichas.clear()}
  if(S.muted||G.pausa||eligiendo){corta();return}if(cur)return;
  /* con la ruleta de minijuegos girando encima, el cartel aún no se ve */
  if(G.fase==='cartel'&&IslaFx.hay()){t0=Date.now();return}
  const m=toca();if(!m||dichas.has(m[0])||desde()<m[1])return;if(m[0]==='podio')dichas.clear();dichas.add(m[0]);
  const q=typeof m[2]==='function'?m[2]():m[2];if(q)di(q)}catch(e){corta()}}
 setInterval(mira,200);

 /* ---- el botón, junto al del sonido: solo si hay frases ---- */
 const boton=()=>enTele()&&hay()?`<button class="btn ghost" data-x="voz" aria-pressed="${si}">Voz: ${si?'sí':'no'}</button>`:'';
 function cambia(){si=!si;try{localStorage.setItem(GUARDADA,si?'si':'no')}catch(e){}corta();if(!si)return;
  baja();try{antes=clave();t0=Date.now();const m=toca();if(m)dichas.add(m[0]);dichas.add('hola')}catch(e){}if(!S.muted)di(['bienvenida'])}
 addEventListener('pagehide',corta);
 return{boton,cambia,corta,saca,toca,habla:()=>cur&&cur.x.f}
})();
