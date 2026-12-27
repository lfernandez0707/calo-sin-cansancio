/* La Gala: en la cena, un móvil hace de presentador y va destapando lo que ha pasado en el día. Al empezarla se cierra el día en todos los móviles.
   Las escenas las pone cada juego (escenas, en docs/viaje.md); aquí van el orden, el podio y el Cuñado del Día */
const Gala=(()=>{
 let n=-1,dia=0,tapado=false,t0=0,red=0;const RITMO=900;const TITULO=['La primera Gala','La segunda Gala','La Gran Final'],pide=['Hacedla en la cena de hoy.','Hacedla en la cena de hoy.','Hacedla antes de volver a casa: es la última.'];
 const juntos=l=>{const x=l.map(p=>nom(p));return x.length<2?x[0]||'':x.slice(0,-1).join(', ')+' y '+x[x.length-1]},signo=v=>(v>0?'+':'')+v;
 /* a partir de las seis de la tarde; el último día, desde por la mañana. Recién hecha una, la siguiente no se puede empezar hasta mañana */
 const hora=()=>{const h=new Date(Date.now()).getHours();return Viaje.dia(Date.now())>=C.d&&(C.d===2||h>=18||h<5)};
 const mano=()=>{try{return localStorage.getItem('calo-viaje-gala-'+V.cod)||''}catch(e){return ''}},apuntaVista=d=>{try{localStorage.setItem('calo-viaje-gala-'+V.cod,String(d))}catch(e){}};
 /* por dónde va quien presenta: si se sale o se recarga la página, puede seguir */
 const CLAVE=()=>'calo-viaje-gala-paso-'+V.cod,guardaPaso=()=>{try{n>0?localStorage.setItem(CLAVE(),dia+':'+n):localStorage.removeItem(CLAVE())}catch(e){}},paso=()=>{try{const[d,k]=(localStorage.getItem(CLAVE())||'').split(':').map(Number);return k>0&&C.resumen[d]&&k<lista(C.resumen[d]).length?[d,k]:null}catch(e){return null}};
 /* varias horas malditas que no paga nadie, en una sola escena */
 const junta=l=>{const o=[];for(const s of l){const u=o[o.length-1],h=s.j==='reliquia'&&/^Hora maldita: /.test(s.t)&&!s.pts.length;if(!h){o.push(s);continue}const x=s.html.replace('<p>',`<p>${s.t.slice(14)} · `);if(u&&u.gratis){u.html+=x;u.t='Horas malditas sin pagar'}else o.push({...s,gratis:1,una:s,html:x})}return o.map(s=>s.gratis&&s.t!=='Horas malditas sin pagar'?s.una:s)};
 /* lo que se tapa hasta que lo destapa quien presenta, con lo que se lee mientras */
 const intriga=s=>s.j==='reliquia'?/^Hora maldita: /.test(s.t)?s.pts.length&&'Alguien la llevaba encima y le toca pagar.':/ahora/.test(s.t)?'Que nadie se mire los bolsillos todavía.':'':s.j==='asesino'?/^Último/.test(s.t)?'Solo queda una persona viva.':/^(El asesino|Los asesinos) del/.test(s.t)?'Alguien ha tenido un día muy malo. O muy bueno.':'':'';
 function lista(r){const fin=r.d===2,orden=Object.keys(r.pts).map(Number).filter(p=>C.gente.includes(p)).sort((a,b)=>r.pts[b]-r.pts[a]||a-b),malos=C.gente.map(p=>[p,r.hoy[p]]).sort((a,b)=>a[1]-b[1]),peor=malos[0],max=orden.length?r.pts[orden[0]]:0,gana=orden.filter(p=>r.pts[p]===max);
  const l=[{t:TITULO[r.d],html:'<p class="gran">Buenas noches, familia. Hoy se sabe todo.</p><p>Deja el móvil donde lo vean los demás y ve tocando «Siguiente».</p>',cl:'abre',dib:'gala'}];
  l.push(...junta(r.escenas).map(s=>({...s,dib:'j-'+s.j,sus:intriga(s)})));
  if(C.gente.length>2&&peor&&malos[1][1]>peor[1])l.push({t:'La boina de plomo',sus:'Para quien menos ha sacado hoy.',html:`<div class="gc">${U.cara(peor[0])}</div><p class="gran">Para ${U.nom(peor[0])}, que hoy ha sacado ${peor[1]===1?'1 punto':peor[1]+' puntos'}.</p>${fin?'':'<p>Mañana será otro día.</p>'}`});
  if(r.reyes.length)l.push({t:r.reyes.length>1?'Cuñados del Día':'El Cuñado del Día',cl:'rey',sus:`Con ${r.hoy[r.reyes[0]]} puntos en un solo día…`,html:`<div class="gc">${r.reyes.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(r.reyes)}</p><p>${r.hoy[r.reyes[0]]} puntos hoy, y ${Viaje.GALA} más de premio.</p>`,dib:'corona'});
  l.push({t:fin?'Así ha acabado el viaje':'Así vais',tabla:orden.length,html:`<ol class="tabla">${orden.map((p,i)=>`<li style="--i:${orden.length-1-i}"><i>${orden.filter(q=>r.pts[q]>r.pts[p]).length+1}</i>${U.cara(p)}<div><b>${U.nom(p)}</b><small>${signo(r.pts[p]-(r.d?(C.resumen[r.d-1].pts[p]||0):0))} hoy</small></div><strong>${r.pts[p]}</strong></li>`).join('')}</ol>`});
  if(fin&&max>0)l.push({t:gana.length>1?'¡Empate! Cuñados de Zaragoza':'¡Cuñado de Zaragoza!',cl:'rey gana',fiesta:1,html:`<div class="gc">${gana.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(gana)}, con ${max} puntos.</p><p>Tiene${gana.length>1?'n':''} razón en todo hasta el próximo viaje.</p>`,dib:'corona'});
  return l}
 const pie=(t,l)=>`<div class="gb"><div class="dos"><button class="bt" data-a="gala.atras" ${n?'':'disabled'}>Atrás</button><button class="bt rojo" data-a="gala.sigue">${t}</button></div><p class="nota">${n+1} de ${l.length}</p></div>`;
 /* cuánto tarda en salir entera una escena */
 const dura=s=>s.tabla?s.tabla*RITMO:((s.html.match(/<(p|blockquote)[ >]/g)||[]).length-1+(s.pts&&s.pts.length?1:0))*RITMO;
 const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 function entra(k){n=k;clearTimeout(red);red=0;const s=lista(C.resumen[dia])[n];tapado=!!(s&&s.sus);t0=Date.now();guardaPaso();if(s&&s.fiesta){confetti(400);fanfare()}else if(s&&!tapado)compas(s);U.pinta();scrollTo(0,0)}
 /* un golpecito con cada línea que sale */
 let golpes=[];function compas(s){golpes.forEach(clearTimeout);golpes=[];if(quieto())return;const c=Math.round(dura(s)/RITMO);for(let i=1;i<=c;i++)golpes.push(setTimeout(()=>{if(n>=0)tone(i===c?784:392,.14,'triangle',.12)},i*RITMO))}
 function destapa(){clearTimeout(red);red=0;tapado=false;const s=lista(C.resumen[dia])[n];t0=Date.now();if(s.cl){confetti(300);fanfare()}else hit(0,.7,.9,3000);if(navigator.vibrate)navigator.vibrate([40,40,140]);compas(s);U.pinta()}
 function pantalla(){
  const r=C.resumen[dia];if(n>=0&&r){const l=lista(r),s=l[Math.min(n,l.length-1)],tap=tapado&&s.sus,ult=n>=l.length-1;
   if(tap)return`<section class="gala tapa ${red?'redoble':''}">${s.dib&&U.dib(s.dib)&&!s.cl?`<div class="gd">${U.dib(s.dib)}</div>`:''}<h2>${s.t}</h2><div class="gh"><div class="incog" aria-hidden="true">?</div><p class="gran">${s.sus}</p></div>${pie('¡Destápalo!',l)}</section>`;
   /* cada línea sale a su tiempo; --y es lo que ya ha pasado, para que repintar no empiece de cero */
   let k=0;const h=s.tabla?s.html:s.html.replace(/<(p|blockquote)(?=[ >])/g,(m,t)=>`<${t} style="--i:${k++}"`);
   return`<section class="gala ${s.cl||''}" style="--y:${t0-Date.now()}ms;--r:${RITMO}ms">${s.dib&&U.dib(s.dib)?`<div class="gd">${U.dib(s.dib)}</div>`:''}<h2>${s.t}</h2><div class="gh">${h}</div>${s.pts&&s.pts.length?`<ul class="gp" style="--i:${k}">${s.pts.map(([p,v])=>`<li>${U.cara(p)}<b>${U.nom(p)}</b><strong class="${v<0?'mal':''}">${signo(v)}</strong></li>`).join('')}</ul>`:''}${pie(ult?'Acabar':'Siguiente',l)}</section>`}
  const hechas=C.resumen.filter(Boolean),solo=C.gente.length<2;
  const pa=paso();return(pa?`<section class="caja"><h2>${TITULO[pa[0]]}, a medias</h2><p>Os quedasteis en la escena ${pa[1]+1}.</p><button class="bt rojo" data-a="gala.sigueen">Seguir por ahí</button></section>`:'')+(C.fin?'':`<section class="caja gx"><div class="gd">${U.dib('gala')}</div><h2>${TITULO[C.d]}</h2><p class="gran">${pide[C.d]}</p>${U.pasos(['<b>Un solo móvil</b> hace de presentador. Los demás bajan el telón.','Se destapan los crímenes, las horas malditas y los engaños.',`Sale el <b>Cuñado del Día</b>, que gana ${Viaje.GALA} puntos más.`])}${solo?'<p><b>Hacen falta al menos dos personas en el viaje.</b></p>':hora()?'<button class="bt rojo" data-a="gala.empieza">Empezar la Gala</button>':`<p class="cuenta">${falta()}</p>`}</section>`)
  +(hechas.length?`<section class="caja"><h2>${C.fin?'Las Galas':'Galas anteriores'}</h2>${hechas.map(x=>`<button class="bt" data-a="gala.ver" data-x="${x.d}">${TITULO[x.d]}${x.reyes.length?`: ${juntos(x.reyes)}`:''}</button>`).join('')}</section>`:'')}
 /* en la lista de juegos: avisa de que ya se puede hacer, o de que hay una sin ver */
 const falta=()=>{if(Viaje.dia(Date.now())<C.d)return C.d===2?'Mañana, antes de volver a casa.':'Mañana, a partir de las seis de la tarde.';const a=new Date(Date.now()),m=(18-a.getHours())*60-a.getMinutes(),h=Math.floor(m/60);return`Se abre a las seis de la tarde: ${h?`faltan ${h} h${m%60?` y ${m%60} min`:''}`:`faltan ${m} min`}.`};
 const sinVer=()=>{const u=C.resumen[C.cerrados-1];return u&&mano()!==String(u.d)?u:null};
 function aviso(){const u=sinVer(),b=(t,x,toca,a,d)=>`<button class="jg jgala ${toca?'toca':''}" data-a="${a}" data-x="${d}"><span class="jd">${U.dib('gala')}</span><span><b>${t}</b><small>${x}</small></span></button>`;
  return u?b(TITULO[u.d],'Ya se ha destapado todo. Mira qué ha pasado.',true,'gala.ver',u.d):C.fin||C.gente.length<2?'':hora()?b(TITULO[C.d],'Cuando estéis todos en la mesa, empezadla.',C.d<2,'ve','gala'):b(TITULO[C.d],falta(),false,'ve','gala')}
 /* mientras otro presenta la Gala, los demás móviles no cuentan nada: se baja el telón hasta que lo levantan o pasan veinte minutos */
 function telon(){const u=sinVer();if(!u||u.quien===null||u.quien===V.yo||Date.now()-u.t>20*6e4||n>=0)return'';
  return`<section class="gala telon"><div class="gd">${U.dib('gala')}</div><h2>${TITULO[u.d]}</h2><div class="gh"><div class="gc">${U.cara(u.quien)}</div><p class="gran">Mirad el móvil de ${U.nom(u.quien)}.</p><p>Está destapando todo lo de hoy. Aquí no sale nada hasta que acabe.</p></div><div class="gb"><button class="bt rojo" data-a="gala.sube" data-x="${u.d}">Ya ha acabado</button></div></section>`}
 const haz={
  empieza(){const d=C.d,ya=C.cerrados;U.pregunta('¿Estáis todos?','Se cierra el día para los siete: lo que hagáis después cuenta para el siguiente. Abrid antes el juego en cada móvil, para que llegue todo.','Empezar',()=>{if(C.d!==d||C.cerrados!==ya){U.toast('La Gala ya la ha empezado otro');return U.pinta()}apuntaVista(d);U.apunta('n.gala',d);dia=d;drumroll(1.2);entra(0)})},
  ver(x){dia=+x;apuntaVista(dia);U.ve('gala');entra(0)},
  sigueen(){const p=paso();if(p){dia=p[0];entra(p[1])}},
  sube(x){U.pregunta('¿Ha acabado la Gala?','Verás tus puntos y lo que ha hecho cada uno.','Sí, levanta el telón',()=>{apuntaVista(+x);U.ve('tabla');U.miDia(+x)})},
  /* tres toques distintos: destapar (con redoble; otro toque lo corta), enseñar de golpe lo que falte y pasar a la siguiente */
  sigue(){const l=lista(C.resumen[dia]),s=l[n];if(navigator.vibrate)navigator.vibrate(20);
   if(tapado){if(red||quieto())return destapa();red=setTimeout(destapa,1700);drumroll(1.6);return U.pinta()}
   if(!quieto()&&Date.now()-t0<dura(s)){t0=Date.now()-dura(s)-1e4;golpes.forEach(clearTimeout);return U.pinta()}
   if(n<l.length-1)return entra(n+1);const d=dia;n=-1;guardaPaso();U.pinta();scrollTo(0,0);U.miDia(d)},
  atras(){if(n>0){entra(n-1);clearTimeout(red);red=0;tapado=false;t0-=1e5;golpes.forEach(clearTimeout);U.pinta()}}};
 return{pantalla,aviso,haz,telon,lista:()=>!!sinVer()||!C.fin&&C.d<2&&hora()&&C.gente.length>1,sal(){n=-1;clearTimeout(red);red=0;golpes.forEach(clearTimeout)},puesta:()=>n>=0}})();
