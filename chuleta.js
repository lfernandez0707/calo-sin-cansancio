/* ================= LA CHULETA: la respuesta, para quien administra =================
   En los juegos en los que alguien tiene que decir si está bien, la tele pone dos botones pequeños:
   «Respuesta» la enseña solo mientras se aprieta (o con la tecla R), y «Ventana» abre chuleta.html, que la tiene siempre a la vista.
   Esa ventana se deja en la pantalla del portátil, con la tele como segunda pantalla. Va por BroadcastChannel: no sale de este ordenador
   ni llega a los móviles. Para que un juego entre aquí: respuesta() en lo que devuelve, con {r, o: también vale, t: de qué es}, o null. */
const Chuleta=(()=>{
 const DE=()=>[Letras,Pulsador,Rosco,Cara,Isla],canal=typeof BroadcastChannel==='function'?new BroadcastChannel('calo-chuleta'):null;
 const enTele=()=>typeof G!=='undefined'&&!!G&&document.body.classList.contains('entele')&&G.fase!=='sala';
 function ahora(){if(!enTele()||sinArb())return null;/* sin árbitro nadie tiene que mirarla */for(const j of DE()){let x=null;try{x=j.respuesta()}catch(e){}if(x&&x.r)return x}return null}
 let ult='';
 function manda(ya){
  if(!canal)return;const x=ahora(),n=enTele()?Isla.va()&&G.fase==='isla'?'La isla':(juego(G.juego)||{}).name||'':'',m=JSON.stringify({n,...(x||{})});
  if(ya||m!==ult){ult=m;canal.postMessage(m)}}
 if(canal)canal.onmessage=e=>{if(e.data==='hola'&&enTele())manda(1)};
 const tapa=()=>{const e=$('chuver');if(e)e.remove()};
 function destapa(){const x=ahora();if(!x)return;tapa();const e=document.createElement('div');e.id='chuver';e.innerHTML=`<b>${esc(x.r)}</b>${x.o?`<small>También vale: ${esc(x.o)}</small>`:''}`;document.body.append(e)}
 function abre(){const w=window.open('chuleta.html','calo-chuleta','popup,width=560,height=360');if(!w)toast('El navegador no deja abrir la ventana: permite las ventanas emergentes');setTimeout(()=>manda(1),900)}
 function pinta(){
  let c=$('chul');const si=!!ahora();if(!c){if(!si)return;c=document.createElement('div');c.id='chul';c.innerHTML='<button data-chu="ver" title="Apretad para verla (tecla R)">Respuesta</button><button data-chu="abre" title="La respuesta en otra ventana, para el portátil">Ventana</button>';document.body.append(c)}
  if(c.hidden===si){c.hidden=!si;if(!si)tapa()}manda()}
 setInterval(pinta,250);
 document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-chu="ver"]')){e.preventDefault();destapa()}});
 ['pointerup','pointercancel','blur','keyup'].forEach(k=>addEventListener(k,tapa));document.addEventListener('visibilitychange',tapa);
 addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!enTele()||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
  if(e.key.toLowerCase()==='r'||(e.key===' '||e.key==='Enter')&&e.target.closest&&e.target.closest('[data-chu="ver"]')){if(ahora())e.preventDefault();destapa()}});
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-chu="abre"]'))abre()});
 return{ahora,abre}})();
