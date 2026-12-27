/* La Gala: en la cena, un móvil hace de presentador y va destapando lo que ha pasado en el día. Al empezarla se cierra el día en todos los móviles.
   Las escenas las pone cada juego (escenas, en docs/viaje.md); aquí van el orden, el podio y el Cuñado del Día */
const Gala=(()=>{
 let n=-1,dia=0;const TITULO=['La primera Gala','La segunda Gala','La Gran Final'],pide=['Hacedla en la cena de hoy.','Hacedla en la cena de hoy.','Hacedla antes de volver a casa: es la última.'];
 const juntos=l=>{const x=l.map(p=>nom(p));return x.length<2?x[0]||'':x.slice(0,-1).join(', ')+' y '+x[x.length-1]},signo=v=>(v>0?'+':'')+v;
 /* a partir de las seis de la tarde; el último día, desde por la mañana */
 const hora=()=>{const h=new Date(Date.now()).getHours();return C.d===2||h>=18||h<5};
 const mano=()=>{try{return localStorage.getItem('calo-viaje-gala-'+V.cod)||''}catch(e){return ''}},apuntaVista=d=>{try{localStorage.setItem('calo-viaje-gala-'+V.cod,String(d))}catch(e){}};
 function lista(r){const fin=r.d===2,orden=Object.keys(r.pts).map(Number).filter(p=>C.gente.includes(p)).sort((a,b)=>r.pts[b]-r.pts[a]||a-b),malos=C.gente.map(p=>[p,r.hoy[p]]).sort((a,b)=>a[1]-b[1]),peor=malos[0],max=orden.length?r.pts[orden[0]]:0,gana=orden.filter(p=>r.pts[p]===max);
  const l=[{t:TITULO[r.d],html:'<p class="gran">Buenas noches, familia. Hoy se sabe todo.</p><p>Deja el móvil donde lo vean los demás y ve tocando «Siguiente».</p>',cl:'abre',dib:'gala'}];
  l.push(...r.escenas.map(s=>({...s,dib:'j-'+s.j})));
  if(C.gente.length>2&&peor&&malos[1][1]>peor[1])l.push({t:'La boina de plomo',html:`<div class="gc">${U.cara(peor[0])}</div><p class="gran">Para ${U.nom(peor[0])}, que hoy ha sacado ${peor[1]===1?'1 punto':peor[1]+' puntos'}.</p>${fin?'':'<p>Mañana será otro día.</p>'}`});
  if(r.reyes.length)l.push({t:r.reyes.length>1?'Cuñados del Día':'El Cuñado del Día',cl:'rey',html:`<div class="gc">${r.reyes.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(r.reyes)}</p><p>${r.hoy[r.reyes[0]]} puntos hoy, y ${Viaje.GALA} más de premio.</p>`,dib:'corona'});
  l.push({t:fin?'Así ha acabado el viaje':'Así vais',html:`<ol class="tabla">${orden.map(p=>`<li class="${p===V.yo?'el':''}"><i>${orden.filter(q=>r.pts[q]>r.pts[p]).length+1}</i>${U.cara(p)}<div><b>${U.nom(p)}</b><small>${signo(r.pts[p]-(r.d?(C.resumen[r.d-1].pts[p]||0):0))} hoy</small></div><strong>${r.pts[p]}</strong></li>`).join('')}</ol>`});
  if(fin&&max>0)l.push({t:gana.length>1?'¡Empate! Cuñados de Zaragoza':'¡Cuñado de Zaragoza!',cl:'rey gana',html:`<div class="gc">${gana.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(gana)}, con ${max} puntos.</p><p>Tiene${gana.length>1?'n':''} razón en todo hasta el próximo viaje.</p>`,dib:'corona'});
  return l}
 function pantalla(){
  const r=C.resumen[dia];if(n>=0&&r){const l=lista(r),s=l[Math.min(n,l.length-1)];
   return`<section class="gala ${s.cl||''}">${s.dib&&U.dib(s.dib)?`<div class="gd">${U.dib(s.dib)}</div>`:''}<h2>${s.t}</h2><div class="gh">${s.html}</div>${s.pts&&s.pts.length?`<ul class="gp">${s.pts.map(([p,v])=>`<li>${U.cara(p)}<b>${U.nom(p)}</b><strong class="${v<0?'mal':''}">${signo(v)}</strong></li>`).join('')}</ul>`:''}<div class="dos"><button class="bt" data-a="gala.atras" ${n?'':'disabled'}>Atrás</button><button class="bt rojo" data-a="gala.sigue">${n>=l.length-1?'Acabar':'Siguiente'}</button></div><p class="nota">${n+1} de ${l.length}</p></section>`}
  const hechas=C.resumen.filter(Boolean),solo=C.gente.length<2;
  return(C.fin?'':`<section class="caja gx"><div class="gd">${U.dib('gala')}</div><h2>${TITULO[C.d]}</h2><p>${pide[C.d]} Un solo móvil hace de presentador: se descubren los crímenes, las horas malditas y los engaños, y sale el Cuñado del Día, que gana ${Viaje.GALA} puntos.</p>${solo?'<p><b>Hacen falta al menos dos personas en el viaje.</b></p>':hora()?'<button class="bt rojo" data-a="gala.empieza">Empezar la Gala</button>':'<p class="cuenta">Se abre a las seis de la tarde.</p>'}</section>`)
  +(hechas.length?`<section class="caja"><h2>${C.fin?'Las Galas':'Galas anteriores'}</h2>${hechas.map(x=>`<button class="bt" data-a="gala.ver" data-x="${x.d}">${TITULO[x.d]}${x.reyes.length?`: ${juntos(x.reyes)}`:''}</button>`).join('')}</section>`:'')}
 /* en la lista de juegos: avisa de que ya se puede hacer, o de que hay una sin ver */
 function aviso(){const u=C.resumen[C.cerrados-1],sin=u&&mano()!==String(u.d);
  return sin?`<button class="jg toca" data-a="gala.ver" data-x="${u.d}"><span class="jd">${U.dib('gala')}</span><span><b>${TITULO[u.d]}</b><small>Ya se ha destapado todo. Mira qué ha pasado.</small></span></button>`:!C.fin&&hora()&&C.gente.length>1?`<button class="jg" data-a="ve" data-x="gala"><span class="jd">${U.dib('gala')}</span><span><b>${TITULO[C.d]}</b><small>Cuando estéis todos en la mesa, empezadla.</small></span></button>`:''}
 const haz={
  empieza(){const d=C.d,ya=C.cerrados;U.pregunta('¿Estáis todos?','Se cierra el día para los siete: lo que hagáis después cuenta para el siguiente. Abrid antes el juego en cada móvil, para que llegue todo.','Empezar',()=>{if(C.d!==d||C.cerrados!==ya){U.toast('La Gala ya la ha empezado otro');return U.pinta()}U.apunta('n.gala',d);dia=d;n=0;apuntaVista(d);U.pinta();scrollTo(0,0)})},
  ver(x){dia=+x;n=0;apuntaVista(dia);U.ve('gala');n=0;U.pinta()},
  sigue(){const l=lista(C.resumen[dia]);n=n>=l.length-1?-1:n+1;U.pinta();scrollTo(0,0);if(navigator.vibrate)navigator.vibrate(20)},
  atras(){n=Math.max(0,n-1);U.pinta()}};
 return{pantalla,aviso,haz,sal(){n=-1},puesta:()=>n>=0}})();
