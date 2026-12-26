/* Los ajustes de las páginas aparte (amigo, cara, clave, mision y menu .html): el mismo botón y en la misma esquina que en la partida.
   No repite nada: esconde los botones de siempre (los ids de data-ids, el menú y el sonido) y los ofrece dentro de una ventana;
   al tocar uno se pulsa el de verdad. Si este archivo no baja, los botones siguen donde estaban. Solo en la tele. */
(()=>{
 const IDS=(document.currentScript.dataset.ids||'').split(' ').filter(Boolean),FIJOS=['sonidoya','amodos'],SIGUEN=['sonidoya','mudo','mez'];
 const st=document.createElement('style');st.textContent=`body:not(.enmovil) :is(${[...IDS,...FIJOS].map(i=>'#'+i).join()},#app a.btn[href="index.html"]){display:none!important}`;document.head.append(st);
 const b=document.createElement('button');b.id='ajpb';b.type='button';b.title='Ajustes (tecla M)';b.setAttribute('aria-label','Ajustes');b.setAttribute('aria-haspopup','dialog');
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><g fill="currentColor"><circle cx="8" cy="6" r="3"/><circle cx="16" cy="12" r="3"/><circle cx="10" cy="18" r="3"/></g></svg>';
 const d=document.createElement('dialog');d.id='ajp';d.setAttribute('aria-label','Ajustes');document.body.append(b,d);
 const hay=()=>[...IDS,...FIJOS].map(i=>document.getElementById(i)).filter(Boolean);
 function pinta(foco){
  d.replaceChildren();const h=document.createElement('h2');h.textContent='Ajustes';d.append(h);
  for(const o of hay()){const c=document.createElement('button');c.type='button';c.dataset.de=o.id;c.textContent=o.id==='amodos'?'Salir al menú':o.textContent;c.disabled=!!o.disabled;if(o.id==='amodos')c.className='sale';d.append(c)}
  const l=document.createElement('button');l.type='button';l.dataset.de='';l.className='listo';l.textContent='Listo';d.append(l);
  const f=foco&&d.querySelector(`[data-de="${foco}"]:not(:disabled)`)||d.querySelector('[data-de]:not(:disabled)');f.focus()}
 const abre=()=>{d.showModal();pinta()};b.onclick=abre;
 d.addEventListener('click',e=>{if(e.target===d){d.close();return}const c=e.target.closest('[data-de]');if(!c)return;const id=c.dataset.de;
  if(!SIGUEN.includes(id))d.close();if(id){const o=document.getElementById(id);if(o)o.click();if(d.open)pinta(id)}});
 /* las teclas de la página no se enteran mientras está abierta; las flechas pasan de un botón a otro */
 d.addEventListener('keydown',e=>{e.stopPropagation();const l=[...d.querySelectorAll('button:not(:disabled)')],i=l.indexOf(document.activeElement);
  if(['ArrowDown','ArrowRight'].includes(e.key)){e.preventDefault();l[(i+1)%l.length].focus()}if(['ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();l[(i+l.length-1)%l.length].focus()}if(e.key.toLowerCase()==='m'){e.preventDefault();d.close()}});
 addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='m'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.body.classList.contains('enmovil')||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;e.preventDefault();abre()});
})();
