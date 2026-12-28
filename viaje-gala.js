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
  const doble=Object.keys(r.doble||{}).map(Number);if(doble.length)l.push({t:'¡Hoy todo valía doble!',html:'<p>Lo ganado en el último día se vuelve a sumar. A ver quién remonta.</p>',pts:doble.sort((a,b)=>r.doble[b]-r.doble[a]).map(p=>[p,r.doble[p]]),dib:'moneda'});
  /* la boina va en la misma pantalla que la corona, para no alargar */
  const boina=C.gente.length>2&&peor&&malos[1][1]>peor[1]?`<p>La boina de plomo es para <b>${U.nom(peor[0])}</b>, con ${peor[1]===1?'1 punto':peor[1]+' puntos'}.</p>`:'';
  if(r.reyes.length)l.push({t:r.reyes.length>1?'Cuñados del Día':'El Cuñado del Día',cl:'rey',html:`<div class="gc">${r.reyes.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(r.reyes)}</p><p>${r.hoy[r.reyes[0]]} puntos hoy, y ${Viaje.GALA} más de premio.</p>${boina}`,dib:'corona'});
  l.push({t:fin?'Así ha acabado el viaje':'Así vais',html:`<ol class="tabla">${orden.map(p=>`<li class="${p===V.yo?'el':''}"><i>${orden.filter(q=>r.pts[q]>r.pts[p]).length+1}</i>${U.cara(p)}<div><b>${U.nom(p)}</b><small>${signo(r.pts[p]-(r.d?(C.resumen[r.d-1].pts[p]||0):Viaje.SALIDA))} hoy</small></div><strong>${r.pts[p]}</strong></li>`).join('')}</ol>`});
  if(fin&&max>0)l.push({t:gana.length>1?'¡Empate! Cuñados de Zaragoza':'¡Cuñado de Zaragoza!',cl:'rey gana',html:`<div class="gc">${gana.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(gana)}, con ${max} puntos.</p><p>Tiene${gana.length>1?'n':''} razón en todo hasta el próximo viaje.</p>`,dib:'corona',boton:'<button class="bt" data-a="gala.diploma">Ver el diploma</button>'});
  return l}
 let ult='';const telon=()=>{ult='';U.efecto('telon','<i></i><i></i>',1900)};
 function pantalla(){
  const r=C.resumen[dia];if(n>=0&&r){const l=lista(r),s=l[Math.min(n,l.length-1)];
   const nueva=ult!==dia+'/'+n;ult=dia+'/'+n;/* se anima al llegar a la escena, no cada vez que se repinta */
   return`<section class="gala ${s.cl||''} ${nueva?'nueva':''}">${s.dib&&U.dib(s.dib)?`<div class="gd">${U.dib(s.dib)}</div>`:''}<h2>${s.t}</h2><div class="gh">${s.html}</div>${s.pts&&s.pts.length?`<ul class="gp">${s.pts.map(([p,v])=>`<li>${U.cara(p)}<b>${U.nom(p)}</b><strong class="${v<0?'mal':''}">${signo(v)}</strong></li>`).join('')}</ul>`:''}${s.boton||''}<div class="dos"><button class="bt" data-a="gala.atras" ${n?'':'disabled'}>Atrás</button><button class="bt rojo" data-a="gala.sigue">${n>=l.length-1?'Acabar':'Siguiente'}</button></div><p class="nota">${n+1} de ${l.length}</p></section>`}
  const hechas=C.resumen.filter(Boolean),solo=C.gente.length<2;
  return(C.fin?'':`<section class="caja gx"><div class="gd">${U.dib('gala')}</div><h2>${TITULO[C.d]}</h2><p>${pide[C.d]} Un solo móvil hace de presentador: se descubren los crímenes, las horas malditas y los engaños, y sale el Cuñado del Día, que gana ${Viaje.GALA} puntos.</p>${solo?'<p><b>Hacen falta al menos dos personas en el viaje.</b></p>':hora()?'<button class="bt rojo" data-a="gala.empieza">Empezar la Gala</button>':'<p class="cuenta">Se abre a las seis de la tarde.</p>'}${solo?'':'<button class="bt" data-a="gala.recuerda">Avisar al grupo</button><p class="nota">Prepara un mensaje para la familia. Lo mandas tú.</p>'}</section>`)
  +(C.fin?'<section class="caja"><h2>El diploma</h2><p>Una imagen con el campeón y lo mejor del viaje, para guardarla o pasarla al grupo.</p><button class="bt rojo" data-a="gala.diploma">Ver el diploma</button></section>':'')
  +(hechas.length?`<section class="caja"><h2>${C.fin?'Las Galas':'Galas anteriores'}</h2>${hechas.map(x=>`<button class="bt" data-a="gala.ver" data-x="${x.d}">${TITULO[x.d]}${x.reyes.length?`: ${juntos(x.reyes)}`:''}</button>`).join('')}</section>`:'')}
 /* en la lista de juegos: avisa de que ya se puede hacer, o de que hay una sin ver */
 const hoyDoble=()=>C.d===2&&!C.fin?'<p class="doble">Hoy todo vale doble: se suma en la Gran Final.</p>':'';
 function aviso(){const u=C.resumen[C.cerrados-1],sin=u&&mano()!==String(u.d);
  return hoyDoble()+(sin?`<button class="tira toca" data-a="gala.ver" data-x="${u.d}"><span class="jd">${U.dib('gala')}</span><span><b>${TITULO[u.d]}</b><small>Ya se ha destapado todo. Mira qué ha pasado.</small></span></button>`:!C.fin&&hora()&&C.gente.length>1?`<button class="tira" data-a="ve" data-x="gala"><span class="jd">${U.dib('gala')}</span><span><b>${TITULO[C.d]}</b><small>Cuando estéis todos en la mesa, empezadla.</small></span></button>`:'')}
 /* lo mejor del viaje: en cada juego, quien más puntos ha sacado con él */
 const MEJOR=[['asesino','Más peligroso'],['reliquia','Manos más largas'],['mision','Don de gentes'],['maldito','Más sufrido'],['miente','Más cuñado'],['album','Mejor turista']];
 const mejores=()=>MEJOR.map(([j,t])=>{const n={};C.resumen.forEach(r=>r&&r.movs.forEach(m=>{if(m.j===j&&m.n>0)n[m.p]=(n[m.p]||0)+m.n}));const m=Math.max(0,...Object.values(n));return m?[t,Object.keys(n).map(Number).filter(p=>n[p]===m)]:null}).filter(Boolean);
 const trae=u=>new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u}),sinHtml=t=>{const d=document.createElement('div');d.innerHTML=t;return d.textContent};
 /* el diploma se pinta aquí mismo: no sale del móvil hasta que alguien lo comparte */
 async function pinta(){
  const W=1080,H=1500,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=C.resumen[2],orden=[...C.orden],gana=orden.filter(o=>o.pts===orden[0].pts).map(o=>o.p),N=p=>sinHtml(U.nom(p)),TIT='Chango,Impact,sans-serif',TXT='Vollkorn,Georgia,serif';
  await Promise.all([document.fonts.load('60px Chango'),document.fonts.load('800 40px Vollkorn'),document.fonts.load('600 40px Vollkorn')]).catch(()=>{});
  const caras={};await Promise.all(orden.map(async o=>caras[o.p]=await trae(`img/corto/g${o.p+1}.webp?c=4`)));const corona=await trae('img/viaje/corona.webp'),pilar=await trae('img/viaje/c0.webp'),leon=await trae('img/viaje/c4.webp');
  const caja=(a,b,w,h,q,f,g)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,q):x.rect(a,b,w,h);if(f){x.fillStyle=f;x.fill()}if(g){x.lineWidth=g;x.strokeStyle='#1b120c';x.stroke()}};
  const pon=(t,a,b,q,f,col,al='center',max=940)=>{x.textAlign=al;x.fillStyle=col;do{x.font=f.replace('%',q);q-=2}while(q>16&&x.measureText(t).width>max);x.fillText(t,a,b)};
  const cara=(p,a,b,q,g)=>{x.save();x.beginPath();x.arc(a,b,q,0,7);x.fillStyle='#fff3d6';x.fill();x.lineWidth=g;x.strokeStyle='#1b120c';x.stroke();x.clip();const i=caras[p];if(i){const k=2*q/Math.min(i.width,i.height);x.drawImage(i,a-i.width*k/2,b-q,i.width*k,i.height*k)}x.restore()};
  x.fillStyle='#1f6f78';x.fillRect(0,0,W,H);caja(36,36,W-72,H-72,44,'#fff3d6',10);caja(60,60,W-120,H-120,30,null,4);
  if(pilar)x.drawImage(pilar,80,84,190,190);if(leon)x.drawImage(leon,W-270,84,190,190);
  pon('Diploma de',W/2,140,46,`800 %px ${TXT}`,'#1b120c','center',520);pon(gana.length>1?'Cuñados de':'Cuñado de',W/2,205,64,`%px ${TIT}`,'#c8281c','center',540);pon('Zaragoza',W/2,275,70,`%px ${TIT}`,'#c8281c','center',540);
  const q=gana.length>1?Math.min(120,430/gana.length):120,paso=q*2+30;gana.forEach((p,i)=>cara(p,W/2+(i-(gana.length-1)/2)*paso,540,q,9));if(corona)x.drawImage(corona,0,0,300,200,W/2-105,540-q-122,210,140);
  pon(gana.map(N).join(' y '),W/2,750,72,`%px ${TIT}`,'#1b120c');pon(`${orden[0].pts} puntos. Tiene${gana.length>1?'n':''} razón en todo hasta el próximo viaje.`,W/2,800,34,`600 %px ${TXT}`,'#1b120c');
  const m=mejores();x.fillStyle='#1b120c';x.fillRect(110,832,W-220,4);
  orden.slice(0,7).forEach((o,i)=>{const b=880+i*72;pon(o.pos+'.',150,b+12,34,`%px ${TIT}`,'#c8281c');cara(o.p,215,b,30,4);pon(N(o.p),262,b+12,36,`800 %px ${TXT}`,'#1b120c','left',170);pon(String(o.pts),520,b+12,34,`%px ${TIT}`,'#1b120c','right',110)});
  m.forEach(([t,l],i)=>{const b=876+i*84;pon(t,575,b,28,`600 %px ${TXT}`,'#6b5236','left',400);pon(l.map(N).join(', '),575,b+36,36,`800 %px ${TXT}`,'#1b120c','left',400)});
  pon('27 a 29 de diciembre de 2026',W/2,H-82,30,`600 %px ${TXT}`,'#6b5236');return c}
 let foto=null;
 async function diploma(){const c=await pinta(),b=await new Promise(ok=>c.toBlob(ok,'image/png'));if(!b)return U.toast('Este móvil no ha podido hacer el diploma');foto=new File([b],'diploma-zaragoza.png',{type:'image/png'});const u=URL.createObjectURL(b);
  U.hoja(`<h2>El diploma</h2><img class="diploma" src="${u}" alt="Diploma del viaje con la clasificación"><div class="dos"><button class="bt rojo" data-a="gala.comparte">Compartir</button><button class="bt" data-a="cierra">Cerrar</button></div><a class="min" href="${u}" download="diploma-zaragoza.png">Guardar la imagen</a>`)}
 const mensaje=()=>`🎭 ${TITULO[C.d]} de «El viaje», ${C.d===2?'antes de volver a casa':'esta noche en la cena'}. Abrid todos la app un momento antes, para que llegue lo último. Se destapa todo.`;
 const haz={
  async recuerda(){const text=mensaje();if(navigator.share)try{return await navigator.share({text})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(text);U.toast('Copiado. Pégalo en el grupo')}catch(e){U.toast('No se ha podido copiar')}},
  diploma,
  async comparte(){if(foto&&navigator.canShare&&navigator.canShare({files:[foto]}))try{return await navigator.share({files:[foto]})}catch(e){if(e.name==='AbortError')return}U.toast('Usa «Guardar la imagen»')},
  empieza(){const d=C.d,ya=C.cerrados;U.pregunta('¿Estáis todos?','Se cierra el día para los siete: lo que hagáis después cuenta para el siguiente. Abrid antes el juego en cada móvil, para que llegue todo.','Empezar',()=>{if(C.d!==d||C.cerrados!==ya){U.toast('La Gala ya la ha empezado otro');return U.pinta()}U.apunta('n.gala',d);dia=d;n=0;apuntaVista(d);telon();U.pinta();scrollTo(0,0)})},
  ver(x){dia=+x;n=0;apuntaVista(dia);telon();U.ve('gala');n=0;ult='';U.pinta()},
  sigue(){const l=lista(C.resumen[dia]);n=n>=l.length-1?-1:n+1;U.pinta();scrollTo(0,0);if(navigator.vibrate)navigator.vibrate(20)},
  atras(){n=Math.max(0,n-1);U.pinta()}};
 return{pantalla,aviso,haz,sal(){n=-1},puesta:()=>n>=0,/* hay una sin ver, o ya se puede empezar la de hoy */toca:()=>{const u=C.resumen[C.cerrados-1];return u&&mano()!==String(u.d)||!C.fin&&hora()&&C.gente.length>1}}})();
