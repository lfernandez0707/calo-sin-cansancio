/* ================= ANIMAR: quien no juega manda un gesto y su cara asoma por abajo en la tele =================
   Sale en los móviles mientras tiran otros en la isla y siempre en los de reserva (los de un equipo que no contestan).
   No toca la partida: es un mensaje suelto, {t:'anima',id,g}, que no se guarda ni se repite. Si se pierde, se pierde.
   En la tele solo asoma donde no hay textos ni botones, como mucho seis a la vez, y calla mientras se pregunta, se vota o se da la solución.
   Se apaga en el mando de la tele: G.cfg.ani=0. */
const Animar=(()=>{
 const CADA=2000,TOPE=6,DURA=2000,SONIDO=700,VOL=.35;
 const nota=(l,p,d,v,t='triangle')=>l.forEach((f,i)=>tone(f,d,t,v,i*p));
 const graba=n=>()=>Sonidos.pon(n,{vol:VOL,sin:1,hasta:1.3});
 const GE={
  aplauso:['👏','¡Bravo!',graba('aplauso')],risa:['😂','¡Ja, ja!',graba('risa')],
  susto:['😱','¡Qué susto!',()=>nota([392,587,880],.06,.22,.06)],uy:['🙈','¡Uy!',()=>nota([494,370],.13,.2,.07)],
  buu:['🍅','¡Buuu!',()=>nota([185,165,147],.14,.24,.06,'sawtooth')],
  zambomba:['🥁','Zambomba',()=>{[0,.2,.4,.5,.6].forEach(t=>{tone(98,.13,'sawtooth',.07,t);hit(t,.05,.06,400)});nota([523,523,659,784],.2,.16,.04)}]};
 const on=()=>G.cfg.ani!==0;

 /* ================= TELE ================= */
 const ult={},QUIETO=['reto','retofin','duelo','duelofin','apuesta','elige','eligefin','premio'];let ultS=0;
 const suena=()=>G.fase==='isla'?!QUIETO.includes(G.isla.paso)&&!G.isla.guia:['sala','ruleta','gira','tabla','podio'].includes(G.fase)&&!secreto();
 /* un hueco en el borde de abajo que no tape ningún texto, botón, dibujo ni otra cara. null: no lo hay */
 function hueco(w,h){
  const W=innerWidth,H=innerHeight,ocupa=[],mete=r=>{if(r.width&&r.bottom>H-h&&r.top<H)ocupa.push([r.left-6,r.right+6])};
  const t=document.createTreeWalker(document.body,4),g=document.createRange();
  while(t.nextNode()){const n=t.currentNode;if(!n.data.trim()||n.parentElement.closest('script,style,#animv'))continue;g.selectNodeContents(n);for(const r of g.getClientRects())mete(r)}
  document.querySelectorAll('button,input,output,#fichas>*').forEach(e=>mete(e.getBoundingClientRect()));
  /* las otras caras, por su sitio y no por donde vayan de la subida */document.querySelectorAll('#animv>i').forEach(e=>ocupa.push([e.offsetLeft,e.offsetLeft+e.offsetWidth]));
  if(G.fase!=='isla')document.querySelectorAll('img,svg,canvas').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<W*.7&&!e.closest('#animv'))mete(r)});
  const libres=[];for(let x=W*.01;x+w<W*.99;x+=W*.02)if(!ocupa.some(([a,b])=>a<x+w&&b>x))libres.push(x);
  return libres.length?libres[Math.floor(Math.random()*libres.length)]:null}
 function sale(f,c,g){
  let d=$('animv');if(!d){d=document.createElement('div');d.id='animv';d.setAttribute('aria-hidden','true');document.body.appendChild(d)}
  if(d.childElementCount>=TOPE)return false;
  for(const k of[1,.75,.55]){const s=Math.min(innerHeight*.13,innerWidth*.08)*k,x=hueco(s*1.35,s*1.3);if(x===null)continue;
   const e=document.createElement('i');e.style.cssText=`left:${x.toFixed(0)}px;font-size:${s.toFixed(0)}px;--c:${c}`;e.innerHTML=`<span>${caraSVG(f,c)}</span><b>${GE[g][0]}</b>`;d.appendChild(e);setTimeout(()=>e.remove(),DURA);return true}
  return false}
 /* mensaje de un móvil. No contesta ni cambia nada de la partida */
 function oye(m){
  if(!on()||G.pausa||eligiendo||typeof m.id!=='string'||!Object.hasOwn(GE,m.g))return;
  const p=Juntos.grupoDe(m.id);if(!p||G.j[m.id]&&G.fase!=='isla')return;
  const t=Date.now();if(t-(ult[m.id]||0)<CADA*.85)return;ult[m.id]=t;
  const y=p.g&&p.g.find(x=>x.t===m.id);if(!sale(y?y.f:p.f,p.c,m.g))return;
  if(t-ultS>=SONIDO&&suena()){ultS=t;GE[m.g][2]()}}

 /* ================= MÓVIL ================= */
 let ultM=0,quitado=0;
 const reserva=()=>!!Juntos.miCon();
 /* en su turno, o si tiene algo que contestar, los botones de animar no están */
 const toca=()=>!!E&&E.ani===1&&!Pulsador.mueve()&&!E.pau&&!M.jt&&(reserva()||E.fase==='isla'&&!document.querySelector('#mvcuerpo :is([data-m=isla]:not([data-a=repite],[data-a=salta]),input)'));
 function movil(){
  let d=$('animar');const c=$('mvcuerpo');if(!c)return;
  if(!toca()){if(d){d.remove();quitado=Date.now()}return}
  if(d)return;
  d=document.createElement('div');d.id='animar';d.setAttribute('role','group');d.setAttribute('aria-label','Animar en la tele');
  d.innerHTML=`<p>Anima: tu cara sale en la tele</p><div>${Object.entries(GE).map(([k,[e,t]])=>`<button type="button" data-g="${k}"><i aria-hidden="true">${e}</i>${t}</button>`).join('')}</div>`;
  d.onclick=e=>{const b=e.target.closest('[data-g]');if(!b||Date.now()-ultM<CADA||!redM||!redM.vivo())return;
   ultM=Date.now();vibra(20);redM.decir({t:'anima',id:M.id,g:b.dataset.g});b.classList.add('va');d.classList.add('lleno');
   setTimeout(()=>{b.classList.remove('va');d.classList.remove('lleno')},CADA)};
  c.before(d)}
 /* si los botones se acaban de quitar bajo el dedo, ese toque no contesta por error una pregunta */
 if(typeof document!=='undefined')document.addEventListener('click',e=>{const t=Date.now();if(t-quitado<600&&t-ultM<3000&&e.isTrusted&&e.target.closest('#mvcuerpo')){e.stopPropagation();e.preventDefault()}},true);
 return{on,oye,movil,GE,suena,cambia(){G.cfg.ani=on()?0:1;const d=$('animv');if(d)d.remove()}};
})();
