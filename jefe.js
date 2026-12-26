/* ================= EL JEFE DE LA SALA: una persona elegida que manda y juzga siempre =================
   Se elige en la sala o en «Jugadores». Sin jefe, como siempre: lleva el mando el primero que entró y lo que no puede comprobar la tele se vota.
   Con jefe, la tele sigue corrigiendo lo que sabe corregir y lo demás (los juegos de viva voz y en persona) lo decide él en su móvil: ni se vota ni
   rota el jurado, y también decide lo suyo. Entre juego y juego puede elegir el siguiente, y con el resultado a la vista, corregir a cualquiera.
   Solo no juzga donde el juez ve la solución y contesta su propio bando (el rosco de dos bandos y el panel de letras de viva voz).
   Se guarda la persona, no el móvil: G.cfg.jf es su i (ver equipos.js) y G.cap, el jugador que contesta por ella. Así, si cambia de equipo o su
   equipo contesta desde otro móvil, sigue siendo el jefe. Si se queda sin conexión, mientras tanto manda y juzga otra persona, como sin jefe. */
const Jefe=(()=>{
 let junto='';
 const gente=()=>lista().flatMap(p=>Equipos.gente(p).map(m=>({p,m})));
 /* {p,m} del jefe, o null. Quien va solo y cambia de personaje cambia de i: se le sigue por su móvil */
 function hay(){
  if(typeof G==='undefined'||!G||!G.cfg||!G.cfg.jf)return null;let x=gente().find(x=>x.m.i===G.cfg.jf);
  if(!x&&G.j[G.cap]&&!G.j[G.cap].g){const p=G.j[G.cap];x={p,m:Equipos.gente(p)[0]};G.cfg.jf=x.m.i}
  if(x)G.cap=x.p.id;return x||null}
 const juez=()=>{const x=hay();return x&&vivo(x.p)?x.p.id:''},es=i=>!!i&&juez()===i,nombre=()=>{const x=hay();return x?x.m.n:''};
 /* al elegirlo o al cambiar de equipo, contesta por el equipo su móvil, si tiene. Después cualquiera puede coger el relevo */
 function suMovil(){
  const x=hay();if(!x){junto='';return}const c=x.m.i+'|'+Equipos.gente(x.p).map(m=>m.i).sort().join();if(c===junto||!Equipos.puede())return;junto=c;
  if(x.m.t&&x.m.t!==x.p.id&&G.con[x.m.t]&&vivo(G.con[x.m.t])&&Juntos.releva(x.p.id,x.m.t)){G.cap=x.m.t;pintar();emitir()}}
 function pon(i){
  if(i&&!gente().some(x=>x.m.i===i))return;G.cfg.jf=i||'';G.cap='';junto='';hay();suMovil();guardar();if(G.fase!=='gira'&&!G.pausa)pintar();panel();emitir();
  toast(i?nombre()+' es el jefe de la sala':'Sin jefe: lo que no corrija la tele se vota')}

 /* ================= TELE ================= */
 const boton=()=>{const n=nombre();return `<button class="btn sm ${n?'teal':'ghost'} jfb" data-jf="abre">${n?'Jefe: '+esc(n):'Elegir jefe'}</button>`};
 function abre(){
  let d=$('jfd');if(!d){d=document.createElement('dialog');d.id='jfd';d.setAttribute('aria-labelledby','jft');document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}
  const x=hay(),v=x?x.m.i:'';
  d.innerHTML=`<h2 id="jft">¿Quién es el jefe de la sala?</h2><p>La tele corrige lo que puede. En los juegos de hablar o de moverse decide siempre el jefe, desde su móvil o el de su equipo. También elige el siguiente juego.</p>
   <div class="jfl ${gente().length>14?'muchos':''}">${gente().map(({p,m})=>`<button data-jf="${esc(m.i)}" aria-pressed="${m.i===v}" style="--c:${p.c}">${caraSVG(m.f,p.c)}<b>${esc(m.n)}</b></button>`).join('')||'<p class="note">Aún no ha entrado nadie.</p>'}</div>
   <div class="row"><button class="btn ghost" data-jf="" aria-pressed="${!v}">Sin jefe: votamos entre todos</button><button class="btn red" data-jf="cierra">Listo</button></div>`;
  if(!d.open)d.showModal();const f=d.querySelector('.jfl [aria-pressed=true]')||d.querySelector('[data-jf]');if(f)f.focus()}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-jf]');if(!b||typeof G==='undefined'||!G)return;const k=b.dataset.jf;A();if(k==='abre'){abre();return}if(k!=='cierra'){tick();pon(k)}$('jfd').close()});

 /* lo que puede hacer el jefe ahora desde su móvil, además de seguir y saltar */
 const elegibles0=()=>!Isla.va()&&!G.prueba&&['ruleta','cartel','tabla'].includes(G.fase)?disponibles().map(j=>j.id):[];
 const corrige=()=>G.fase==='reveal'&&!!G.d.pts&&!G.d.man&&!G.desem&&!G.prueba;
 function paraMovil(){
  if(!juez())return undefined;const r=G.md&&G.md.rev&&G.md.rev.k===G.k?G.md.rev:null;
  return{n:nombre(),j:elegibles0(),...(corrige()?{c:Object.fromEntries(lista().map(p=>[p.id,r&&r.q.includes(p.id)?'n':r&&r.s.includes(p.id)?'s':'']))}:{})}}
 /* todo pasa por el mando de la tele: así se puede deshacer allí igual que lo que se toca en él */
 function conMando(f){const ya=Mando.abierto();if(!ya)Mando.abre();if(!G.pausa)return;f();if(!ya&&G.pausa)Mando.sigue()}
 function oye(m){
  if(!es(m.id)||m.k!==G.k||eligiendo&&!Mando.abierto())return;
  if(m.a==='juego'&&elegibles0().includes(m.v))conMando(()=>Mando.haz.j(m.v));
  /* llega cómo tiene que quedar, no «cámbialo»: repetido no lo deshace */
  if(m.a==='c'&&corrige()&&G.j[m.v]){const a=paraMovil().c[m.v];if(a!==m.x)conMando(()=>{if(m.x==='n'||!m.x&&a==='n')Mando.haz.anu(m.v);else Mando.haz.val(m.v)})}}
 oir=(f=>m=>{if(m&&m.t==='jefe'){if(typeof m.id==='string')oye(m);return}f(m)})(oir);
 latido=(f=>()=>{f();if(typeof G!=='undefined'&&G&&!eligiendo)suMovil()})(latido);

 /* ================= MÓVIL ================= */
 let ver='';
 function movil(){
  const x=E.jf;if(!x||E.cap!==M.id)return '';const k=E.k+E.fase,abierto=ver===k;
  if(x.j.length)return abierto?`<p><b>Elige el juego</b></p><div class="jfm">${x.j.map(i=>`<button class="btn" data-m="jfj" data-id="${esc(i)}">${esc(juego(i).name)}</button>`).join('')}</div><button class="btn ghost" data-m="jfv">Volver</button>`:'<button class="btn" data-m="jfv">Elegir yo el juego…</button>';
  if(x.c)return abierto?`<p><b>¿Vale la respuesta?</b></p>${E.js.map(p=>`<div class="jfc"><b>${esc(p.n)}</b>${[['s','✓ Vale'],['n','✗ No vale']].map(([v,t])=>`<button class="btn sm ${x.c[p.id]===v?'teal':'ghost'}" data-m="jfc" data-id="${esc(p.id)}" data-v="${x.c[p.id]===v?'':v}" aria-pressed="${x.c[p.id]===v}">${t}</button>`).join('')}</div>`).join('')}<button class="btn ghost" data-m="jfv">Volver</button>`:'<button class="btn ghost" data-m="jfv">Corregir a alguien…</button>';
  return ''}
 Object.assign(ACM,{jfv:()=>{const k=E.k+E.fase;ver=ver===k?'':k;pintarM();const l=ver&&document.querySelector('.jfm,.jfc');if(l)(l.previousElementSibling||l).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},jfj:b=>{if(mvDice({t:'jefe',id:M.id,k:E.k,a:'juego',v:b.dataset.id}))ver=''},
  jfc:b=>{if(mvDice({t:'jefe',id:M.id,k:E.k,a:'c',v:b.dataset.id,x:b.dataset.v}))vibra(20)}});
 return{hay,juez,es,nombre,pon,boton,abre,paraMovil,movil}})();
/* ¿lo que no puede comprobar la tele se vota? Solo sin árbitro y sin jefe */
const seVota=()=>sinArb()&&!Jefe.juez();
