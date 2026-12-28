/* ================= AJUSTES: lo que no es jugar, en un solo sitio =================
   Se abre siempre con el botón de la esquina (#pasar, en pasar.js) o con la tecla M. Durante la partida es un apartado más del mando
   (mando.js), que la para y la sigue sin que nadie pierda tiempo; en la sala, donde no hay nada que parar, sale solo esto.
   Un ajuste nuevo es una fila() en pinta() y su línea en HAZ. Con el teclado o el mando de la tele: flecha arriba va al botón,
   Intro lo abre y las flechas se mueven por dentro. La tecla S sigue abriendo el sonido sin parar nada. */
const Ajustes=(()=>{
 const enSala=()=>G.fase==='sala',caja=()=>$('ajd'),abierto=()=>!!caja()&&caja().open;
 /* lo que cambia qué juegos salen, solo entre un juego y otro: a media ronda descuadraría lo que se está jugando */
 const libre=()=>!Isla.va()&&['sala','ruleta','tabla'].includes(G.fase),ENTRE=['juego','mezcla','dur','imp','rosco','panel'],SIEMPRE=['ritmo','arb','va'];
 const vale=k=>enSala()||(ENTRE.includes(k)?libre():SIEMPRE.includes(k));
 const varios=()=>unMovil()&&lista().some(p=>p.g&&p.g.filter(m=>m.t).length>1);
 const pleno=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);

 const seg=(k,t,o,v)=>`<div class="seg" role="group" aria-label="${t}">${o.map(([i,x])=>`<button data-ax="${k}:${i}" class="${String(v)===String(i)?'on':''}" aria-pressed="${String(v)===String(i)}" ${ENTRE.includes(k)&&!vale(k)?'disabled':''}>${x}</button>`).join('')}</div>`;
 const bot=(k,t,c='ghost')=>`<button class="btn sm ${c}" data-ax="${k}">${t}</button>`;
 const fila=(t,c,n)=>`<div class="ajf"><span>${t}${n?`<small>${n}</small>`:''}</span>${c}</div>`,SINO=[[1,'Sí'],[0,'No']];
 function pinta(){
  const sala=enSala(),isla=Isla.va(),fin=G.fase==='podio',c=G.cfg,espera=!sala&&!isla&&!libre()?'Se cambia al acabar este juego':'';
  return `<div class="ajs">
   ${fin?'':'<section><h3>La partida</h3>'}
    ${sala?fila('Modo',seg('isla','Modo',[[0,'Ruleta'],[1,'La isla']],c.isla?1:0)):''}
    ${isla||fin?'':fila('Duración',seg('dur','Duración',Object.entries(DURACION).map(([i,o])=>[i,o.t]),c.dur),espera||(sala&&!Isla.on()?resumen():''))}
    ${fin?'':fila('Tiempo para responder',seg('ritmo','Tiempo para responder',Object.entries(RITMO).map(([i,o])=>[i,o.t]),c.ritmo),sala?'':'Desde la próxima pregunta')}
    ${fin?'':fila('Quién corrige',seg('arb','Quién corrige',[[0,'La tele'],[1,'Quien administra']],c.arb?1:0))}
    ${varios()&&!fin?fila('Contesta',seg('va','Contesta',[[0,'Uno por equipo'],[1,'Varios']],c.va?1:0)):''}
    ${sala||libre()?fila('Juegos que entran',bot('juegos','Elegir juegos')):''}
   </section>
   <section><h3>Sonido e imagen</h3>
    ${fila('Sonido',seg('son','Sonido',SINO,S.muted?0:1))}
    ${fila('Volumen y canciones',bot('musica','Abrir'))}
    ${pideLlena&&(pleno()||!esLlena())?fila('Pantalla completa',seg('llena','Pantalla completa',SINO,pleno()?1:0)):''}
    ${Isla.on()&&Isla3D.puede()?fila('Isla en 3D',seg('isla3d','Isla en 3D',SINO,Isla3D.quiere()?1:0)):''}
    ${fila('Animar desde el móvil',seg('ani','Animar desde el móvil',SINO,Animar.on()?1:0))}
   </section>
   <section class="ajb"><h3>La gente</h3><div>${bot('gente',Gentes()+' y código QR')}${lista().length?bot('jefe',Jefe.nombre()?'Jefe: '+esc(Jefe.nombre()):'Elegir jefe de la sala'):''}${Equipos.puede()?bot('equipos','¿Quién juega con quién?'):''}</div></section>
   <section class="ajb"><h3>${isla||!sinArb()&&!sala?'Ayuda y salir':'Salir'}</h3><div>${isla&&G.fase!=='podio'?bot('reglas','Cómo se juega a la isla'):''}${sinArb()||sala?'':bot('chuleta','Respuestas en otra ventana')}${libre()&&!sala&&G.hechos.length?bot('podio','Acabar e ir al podio'):''}${G.fase==='podio'&&G.paso>2?bot('sala','Cambiar juegos o equipos'):''}${bot('menu','Salir al menú','teal')}</div></section></div>`}

 function abre(){
  let d=caja();if(!d){d=document.createElement('dialog');d.id='ajd';d.setAttribute('aria-label','Ajustes');document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}
  refresca(1);if(!d.open)d.showModal();d.querySelector('[data-ax=cierra]').focus()}
 /* se vuelve a pintar sin perder dónde estaba el teclado */
 function refresca(ya){
  const d=caja();if(!G||!ya&&!abierto())return;if(!enSala()){if(d.open)d.close();return}
  const f=d.contains(document.activeElement)?document.activeElement.dataset.ax:'';d.innerHTML=`<header><h2>Ajustes</h2>${bot('cierra','Listo','red')}</header>${pinta()}`;enfoca(d,f)}
 function enfoca(d,f){if(!f)return;const b=[...d.querySelectorAll('[data-ax]')].find(b=>b.dataset.ax===f);if(b)b.focus()}
 function repinta(){if(!G)return;if(enSala()){refresca();return}const d=$('mando');if(!d||!d.open||d.dataset.ap!=='ajustes')return;const f=d.contains(document.activeElement)?document.activeElement.dataset.ax:'';Mando.haz.ap('ajustes');enfoca(d,f)}
 const cierra=()=>{if(abierto())caja().close();if(G.pausa)Mando.sigue()};

 const pon=(k,v)=>{if(!vale(k))return;if(enSala()||libre())ajustar(k,v);else{G.cfg[k]=k==='ritmo'?v:+v;guardar();emitir()}};
 const HAZ={cierra,isla:v=>pon('isla',v),dur:v=>pon('dur',v),ritmo:v=>pon('ritmo',v),arb:v=>pon('arb',v),va:v=>pon('va',v),
  son:v=>{if(S.muted===!+v)return;silencio(!+v);emitir()},musica:()=>panelMusica(),isla3d:v=>{Isla3D.pone(+v);if(G.fase==='isla')Isla.pinta()},
  llena:v=>{if(+v)llenar();else if(pleno())(document.exitFullscreen||document.webkitExitFullscreen).call(document)},
  ani:v=>{if(Animar.on()!==!!+v)Animar.cambia();guardar();emitir()},
  juegos:()=>{cierra();abrirPanel('ajustes')},gente:()=>{cierra();abrirPanel('gente')},equipos:()=>{cierra();Equipos.abre()},
  jefe:()=>Jefe.abre(),reglas:()=>{cierra();const b=$('isq');if(b)b.click()},chuleta:()=>Chuleta.abre(),
  podio:()=>{cierra();if(libre())podio()},sala:()=>{cierra();aSala()},menu:()=>{cierra();aModos()}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ax]');if(!b||!G||b.disabled||eligiendo&&!G.pausa)return;const[k,v]=b.dataset.ax.split(':');A();tick();HAZ[k](v);repinta()});

 /* el mismo botón y la misma tecla: en la sala, solo los ajustes */
 Mando.haz.abre=(f=>()=>{if(!enSala())f();else if(eligiendo)return;else if(abierto())caja().close();else abre()})(Mando.haz.abre);
 pasarPinta=(f=>()=>{f();refresca()})(pasarPinta);
 document.addEventListener('close',e=>{if(['musd','jfd'].includes(e.target.id))repinta()},true);
 ['fullscreenchange','webkitfullscreenchange'].forEach(k=>document.addEventListener(k,repinta));

 addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&abierto()&&!e.defaultPrevented&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!document.querySelector('#musd[open]')){e.preventDefault();caja().close()}});

 /* flechas: dentro de los paneles, al botón más cercano en esa dirección */
 function cerca(d,a,[x,y]){
  const r=a.getBoundingClientRect();let m=null,min=1e9;
  for(const b of d.querySelectorAll('button,a,input,select,summary')){if(b===a||b.disabled||!b.offsetWidth)continue;const q=b.getBoundingClientRect(),
    va=x?(x>0?q.left-r.right:r.left-q.right):(y>0?q.top-r.bottom:r.top-q.bottom),fuera=x?Math.max(0,q.top-r.bottom,r.top-q.bottom):Math.max(0,q.left-r.right,r.left-q.right),
    eje=x?Math.abs(q.top+q.height/2-r.top-r.height/2):Math.abs(q.left+q.width/2-r.left-r.width/2);
   if(va<-6||x&&fuera>0)continue;const n=va+fuera*3+eje*.2;if(n<min){min=n;m=b}}
  return m}
 addEventListener('keydown',e=>{
  const D={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!D||!G||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!document.body.classList.contains('entele'))return;
  const l=[...document.querySelectorAll('dialog[open]')],a=document.activeElement,d=l.at(-1);
  if(!d){const p=$('pasar');if(!p||p.hidden||eligiendo||$('tuto'))return;/* arriba, al botón; abajo, a lo principal */
   if(e.key==='ArrowUp'){e.preventDefault();p.focus()}else if(e.key==='ArrowDown'&&a===p){e.preventDefault();const b=document.querySelector('#app .btn.big.red:not(:disabled)');if(b)b.focus();else p.blur()}return}
  if(!['mando','ajd','musd','pand','jfd'].includes(d.id)||a.matches('select')||a.matches('input:not([type=range]):not([type=file])')||a.type==='range'&&D[0])return;
  e.preventDefault();const m=d.contains(a)&&a!==d?cerca(d,a,D):d.querySelector('button:not(:disabled)');if(m){m.focus();m.scrollIntoView({block:'nearest'})}});
 return{pinta,abre,abierto,vale,libre,haz:HAZ}
})();
