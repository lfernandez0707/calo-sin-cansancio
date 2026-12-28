/* La Gala: en la cena, un móvil hace de presentador y va destapando lo que ha pasado en el día. Al empezarla se cierra el día en todos los móviles.
   Las escenas las pone cada juego (escenas, en docs/viaje.md); aquí van el orden, el podio y el Cuñado del Día */
const Gala=(()=>{
 let n=-1,dia=0,tapado=false,t0=0,red=0;const RITMO=900;const TITULO=['La primera Gala','La segunda Gala','La Gran Final'],pide=['Hacedla en la cena de hoy.','Esta noche, desde las once.','Esta noche, desde las once: es la última.'];
 const juntos=l=>{const x=l.map(p=>nom(p));return x.length<2?x[0]||'':x.slice(0,-1).join(', ')+' y '+x[x.length-1]},signo=v=>(v>0?'+':'')+v;
 /* desde cuándo se puede hacer cada una, en hora UTC (Zaragoza, una más): la primera a las seis de la tarde; las otras dos, a las once de la noche, pedido por la familia el 28 */
 const ABRE=[Date.UTC(2026,11,27,17),Date.UTC(2026,11,28,22),Date.UTC(2026,11,29,22)],hora=()=>Date.now()>=ABRE[C.d];
 const mano=()=>{try{return localStorage.getItem('calo-viaje-gala-'+V.cod)||''}catch(e){return ''}},apuntaVista=d=>{try{localStorage.setItem('calo-viaje-gala-'+V.cod,String(d))}catch(e){}};
 /* por dónde va quien presenta: si se sale o se recarga la página, puede seguir */
 const CLAVE=()=>'calo-viaje-gala-paso-'+V.cod,guardaPaso=()=>{try{n>0?localStorage.setItem(CLAVE(),dia+':'+n):localStorage.removeItem(CLAVE())}catch(e){}},paso=()=>{try{const[d,k]=(localStorage.getItem(CLAVE())||'').split(':').map(Number);return k>0&&C.resumen[d]&&k<lista(C.resumen[d]).length?[d,k]:null}catch(e){return null}};
 /* varias horas malditas que no paga nadie, en una sola escena */
 const junta=l=>{const o=[];for(const s of l){const u=o[o.length-1],h=s.j==='reliquia'&&/^Hora maldita: /.test(s.t)&&!s.pts.length;if(!h){o.push(s);continue}const x=s.html.replace('<p>',`<p>${s.t.slice(14)} · `);if(u&&u.gratis){u.html+=x;u.t='Horas malditas sin pagar'}else o.push({...s,gratis:1,una:s,html:x})}return o.map(s=>s.gratis&&s.t!=='Horas malditas sin pagar'?s.una:s)};
 /* lo que se tapa hasta que lo destapa quien presenta, con lo que se lee mientras */
 const intriga=s=>s.j==='reliquia'?/^Hora maldita: /.test(s.t)?s.pts.length&&'Alguien la llevaba encima y le toca pagar.':/ahora/.test(s.t)?'Que nadie se mire los bolsillos todavía.':'':s.j==='asesino'?s.pts.length&&'¿Quién se lleva la ronda de hoy?':s.j==='quiz'?s.pts.length&&'¿Quién sabe más de Zaragoza?':s.j==='oscar'&&s.sus?'Los sobres, por favor…':'';
 function lista(r){const fin=r.d===2,orden=Object.keys(r.pts).map(Number).filter(p=>C.gente.includes(p)).sort((a,b)=>r.pts[b]-r.pts[a]||a-b),malos=C.gente.map(p=>[p,r.hoy[p]]).sort((a,b)=>a[1]-b[1]),peor=malos[0],max=orden.length?r.pts[orden[0]]:0,gana=orden.filter(p=>r.pts[p]===max);
  const l=[{t:TITULO[r.d],html:'<p class="gran">Buenas noches, familia. Hoy se sabe todo.</p><p>Deja el móvil donde lo vean los demás y ve tocando «Siguiente».</p>',cl:'abre',dib:'gala'}];
  l.push(...junta(r.escenas).map(s=>({...s,dib:'j-'+s.j,sus:intriga(s)})));
  const doble=Object.keys(r.doble||{}).map(Number);if(doble.length)l.push({t:'¡Hoy todo valía doble!',sus:'Queda una sorpresa para el último día.',html:'<p>Lo ganado hoy se vuelve a sumar. A ver quién remonta.</p>',pts:doble.sort((a,b)=>r.doble[b]-r.doble[a]).map(p=>[p,r.doble[p]]),dib:'moneda'});
  /* lo mejor de los tres días, antes de la clasificación */
  const premios=fin?mejores():[];if(premios.length)l.push({t:'Los premios del viaje',html:premios.map(([t,g])=>`<p>${t}: <b>${juntos(g)}</b></p>`).join(''),dib:'moneda'});
  /* la boina va en la misma pantalla que la corona, para no alargar */
  const boina=C.gente.length>2&&peor&&malos[1][1]>peor[1]?`<p>La boina de plomo es para <b>${U.nom(peor[0])}</b>, con ${peor[1]===1?'1 punto':peor[1]+' puntos'}.</p>`:'';
  if(r.reyes.length)l.push({t:r.reyes.length>1?'Cuñados del Día':'El Cuñado del Día',cl:'rey',sus:`Con ${r.hoy[r.reyes[0]]} puntos en un solo día…`,html:`<div class="gc">${r.reyes.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(r.reyes)}</p><p>${r.hoy[r.reyes[0]]} puntos hoy, y ${Viaje.GALA} más de premio.</p>${boina}`,dib:'corona'});
  l.push({t:fin?'Así ha acabado el viaje':'Así vais',tabla:orden.length,html:`<ol class="tabla">${orden.map((p,i)=>`<li style="--i:${orden.length-1-i}"><i>${orden.filter(q=>r.pts[q]>r.pts[p]).length+1}</i>${U.cara(p)}<div><b>${U.nom(p)}</b><small>${signo(r.pts[p]-(r.d?(C.resumen[r.d-1].pts[p]||0):Viaje.SALIDA))} hoy</small></div><strong>${r.pts[p]}</strong></li>`).join('')}</ol>`});
  if(fin&&max>0)l.push({t:gana.length>1?'¡Empate! Cuñados de Zaragoza':'¡Cuñado de Zaragoza!',cl:'rey gana',fiesta:1,html:`<div class="gc">${gana.map(p=>U.cara(p)).join('')}</div><p class="gran">${juntos(gana)}, con ${max} puntos.</p><p>Tiene${gana.length>1?'n':''} razón en todo hasta el próximo viaje.</p>`,dib:'corona',boton:'<button class="bt" data-a="gala.diploma">Ver el diploma</button>'});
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
   return`<section class="gala ${s.cl||''}" style="--y:${t0-Date.now()}ms;--r:${RITMO}ms">${s.dib&&U.dib(s.dib)?`<div class="gd">${U.dib(s.dib)}</div>`:''}<h2>${s.t}</h2><div class="gh">${h}</div>${s.pts&&s.pts.length?`<ul class="gp" style="--i:${k}">${s.pts.map(([p,v])=>`<li>${U.cara(p)}<b>${U.nom(p)}</b><strong class="${v<0?'mal':''}">${signo(v)}</strong></li>`).join('')}</ul>`:''}${s.boton||''}${pie(ult?'Acabar':'Siguiente',l)}</section>`}
  const hechas=C.resumen.filter(Boolean),solo=C.gente.length<2;
  const pa=paso();return(pa?`<section class="caja"><h2>${TITULO[pa[0]]}, a medias</h2><p>Os quedasteis en la escena ${pa[1]+1}.</p><button class="bt rojo" data-a="gala.sigueen">Seguir por ahí</button></section>`:'')+(C.fin?'':`<section class="caja gx"><div class="gd">${U.dib('gala')}</div><h2>${TITULO[C.d]}</h2><p class="gran">${pide[C.d]}</p>${C.d===2?'<p class="doble">Hoy todo vale doble: se suma al final.</p>':''}${U.pasos(['<b>Un solo móvil</b> hace de presentador. Los demás bajan el telón.','Se destapan los crímenes, las horas malditas y los engaños.',`Sale el <b>Cuñado del Día</b>, que gana ${Viaje.GALA} puntos más.`])}${solo?'<p><b>Hacen falta al menos dos personas en el viaje.</b></p>':hora()?'<button class="bt rojo" data-a="gala.empieza">Empezar la Gala</button>':`<p class="cuenta">${falta()}</p>`}${solo?'':'<button class="bt" data-a="gala.recuerda">Avisar al grupo</button><p class="nota">Prepara un mensaje para la familia. Lo mandas tú.</p>'}</section>`)
  +(C.fin?'<section class="caja"><h2>El diploma</h2><p>Una imagen con el campeón y lo mejor del viaje, para guardarla o pasarla al grupo.</p><button class="bt rojo" data-a="gala.diploma">Ver el diploma</button></section>':'')
  +(hechas.length?`<section class="caja"><h2>${C.fin?'Las Galas':'Galas anteriores'}</h2>${hechas.map(x=>`<button class="bt" data-a="gala.ver" data-x="${x.d}">${TITULO[x.d]}${x.reyes.length?`: ${juntos(x.reyes)}`:''}</button>`).join('')}</section>`:'')}
 /* en la lista de juegos: avisa de que ya se puede hacer, o de que hay una sin ver */
 const falta=()=>{const q=C.d?'las once de la noche':'las seis de la tarde';if(Viaje.dia(Date.now())<C.d)return`Mañana, a partir de ${q}.`;const m=Math.max(1,Math.ceil((ABRE[C.d]-Date.now())/6e4)),h=Math.floor(m/60);return`Se abre a ${q}: ${h?`faltan ${h} h${m%60?` y ${m%60} min`:''}`:`faltan ${m} min`}.`};
 const sinVer=()=>{const u=C.resumen[C.cerrados-1];return u&&mano()!==String(u.d)?u:null};
 function aviso(){const u=sinVer(),b=(t,x,toca,a,d)=>`<button class="jg jgala ${toca?'toca':''}" data-a="${a}" data-x="${d}"><span class="jx"><b ${t.length>(toca?12:17)?'class="lg"':''}>${t}</b><small>${x}</small></span>${toca?'<em>Ya se puede</em>':''}<span class="jd">${U.dib('gala')}</span></button>`;
  return u?b(TITULO[u.d],'Ya se ha destapado todo. Mira qué ha pasado.',true,'gala.ver',u.d):C.fin||C.gente.length<2?'':hora()?b(TITULO[C.d],'Cuando estéis todos juntos, empezadla.',true,'ve','gala'):b(TITULO[C.d],C.d===2?`Hoy todo vale doble. ${falta()}`:falta(),false,'ve','gala')}
 /* mientras otro presenta la Gala, los demás móviles no cuentan nada: se baja el telón hasta que lo levantan o pasan veinte minutos */
 function telon(){const u=sinVer();if(!u||u.quien===null||u.quien===V.yo||Date.now()-u.t>20*6e4||n>=0)return'';
  return`<section class="gala telon"><div class="gd">${U.dib('gala')}</div><h2>${TITULO[u.d]}</h2><div class="gh"><div class="gc">${U.cara(u.quien)}</div><p class="gran">Mirad el móvil de ${U.nom(u.quien)}.</p><p>Está destapando todo lo de hoy. Aquí no sale nada hasta que acabe.</p></div><div class="gb"><button class="bt rojo" data-a="gala.sube" data-x="${u.d}">Ya ha acabado</button></div></section>`}
 /* lo mejor del viaje: en cada juego, quien más puntos ha sacado con él */
 const MEJOR=[['reliquia','Manos más largas'],['mision','Don de gentes'],['maldito','Más sufrido'],['miente','Más cuñado'],['album','Mejor turista'],['golf','Mejor pulso'],['quiz','Más sabelotodo'],['bingo','Mejor oído'],['oscar','Más votado']];
 const mejores=()=>MEJOR.map(([j,t])=>{const n={};C.resumen.forEach(r=>r&&r.movs.forEach(m=>{if(m.j===j&&m.n>0)n[m.p]=(n[m.p]||0)+m.n}));const m=Math.max(0,...Object.values(n));return m?[t,Object.keys(n).map(Number).filter(p=>n[p]===m)]:null}).filter(Boolean);
 const trae=u=>new Promise(ok=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u}),sinHtml=t=>{const d=document.createElement('div');d.innerHTML=t;return d.textContent};
 /* el diploma se pinta aquí mismo: no sale del móvil hasta que alguien lo comparte */
 async function pinta(){
  const W=1080,H=1500,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=C.resumen[2],orden=[...C.orden],gana=orden.filter(o=>o.pts===orden[0].pts).map(o=>o.p),N=p=>sinHtml(U.nom(p)),TIT='Anton,Impact,sans-serif',TXT='"Inter Tight",system-ui,sans-serif';
  await Promise.all([document.fonts.load('60px Anton'),document.fonts.load('700 40px "Inter Tight"'),document.fonts.load('500 40px "Inter Tight"')]).catch(()=>{});
  const caras={};await Promise.all(orden.map(async o=>caras[o.p]=await trae(`img/corto/g${o.p+1}.webp?c=9`)));const corona=await trae('img/viaje/corona.webp'),pilar=await trae('img/viaje/c0.webp'),leon=await trae('img/viaje/c4.webp');
  const caja=(a,b,w,h,q,f,g)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,q):x.rect(a,b,w,h);if(f){x.fillStyle=f;x.fill()}if(g){x.lineWidth=g;x.strokeStyle='#1b120c';x.stroke()}};
  const pon=(t,a,b,q,f,col,al='center',max=940)=>{x.textAlign=al;x.fillStyle=col;do{x.font=f.replace('%',q);q-=2}while(q>16&&x.measureText(t).width>max);x.fillText(t,a,b)};
  const cara=(p,a,b,q,g)=>{x.save();x.beginPath();x.arc(a,b,q,0,7);x.fillStyle='#fff3d6';x.fill();x.lineWidth=g;x.strokeStyle='#1b120c';x.stroke();x.clip();const i=caras[p];if(i){const k=2*q/Math.min(i.width,i.height);x.drawImage(i,a-i.width*k/2,b-q,i.width*k,i.height*k)}x.restore()};
  x.fillStyle='#a5432a';x.fillRect(0,0,W,H);caja(36,36,W-72,H-72,44,'#FFF8EF',10);caja(60,60,W-120,H-120,30,null,4);
  if(pilar)x.drawImage(pilar,80,84,190,190);if(leon)x.drawImage(leon,W-270,84,190,190);
  pon('Diploma de',W/2,140,46,`800 %px ${TXT}`,'#1b120c','center',520);pon(gana.length>1?'Cuñados de':'Cuñado de',W/2,205,64,`%px ${TIT}`,'#a5432a','center',540);pon('Zaragoza',W/2,275,70,`%px ${TIT}`,'#a5432a','center',540);
  const q=gana.length>1?Math.min(120,430/gana.length):120,paso=q*2+30;gana.forEach((p,i)=>cara(p,W/2+(i-(gana.length-1)/2)*paso,540,q,9));if(corona)x.drawImage(corona,0,0,300,200,W/2-105,540-q-122,210,140);
  pon(gana.map(N).join(' y '),W/2,750,72,`%px ${TIT}`,'#1b120c');pon(`${orden[0].pts} puntos. Tiene${gana.length>1?'n':''} razón en todo hasta el próximo viaje.`,W/2,800,34,`600 %px ${TXT}`,'#1b120c');
  const m=mejores();x.fillStyle='#1b120c';x.fillRect(110,832,W-220,4);
  orden.slice(0,7).forEach((o,i)=>{const b=880+i*72;pon(o.pos+'.',150,b+12,34,`%px ${TIT}`,'#a5432a');cara(o.p,215,b,30,4);pon(N(o.p),262,b+12,36,`800 %px ${TXT}`,'#1b120c','left',170);pon(String(o.pts),520,b+12,34,`%px ${TIT}`,'#1b120c','right',110)});
  /* con más de siete premios, más juntos */const pm=Math.min(72,512/m.length),pq=pm<72?28:36;m.forEach(([t,l],i)=>{const b=876+i*pm;pon(t,575,b,pm<72?22:28,`600 %px ${TXT}`,'#6b5236','left',400);pon(l.map(N).join(', '),575,b+(pm<72?28:36),pq,`800 %px ${TXT}`,'#1b120c','left',400)});
  pon('27 a 29 de diciembre de 2026',W/2,H-82,30,`600 %px ${TXT}`,'#6b5236');return c}
 let foto=null;
 async function diploma(){const c=await pinta(),b=await new Promise(ok=>c.toBlob(ok,'image/png'));if(!b)return U.toast('Este móvil no ha podido hacer el diploma');foto=new File([b],'diploma-zaragoza.png',{type:'image/png'});const u=URL.createObjectURL(b);
  U.hoja(`<h2>El diploma</h2><img class="diploma" src="${u}" alt="Diploma del viaje con la clasificación"><div class="dos"><button class="bt rojo" data-a="gala.comparte">Compartir</button><button class="bt" data-a="cierra">Cerrar</button></div><a class="min" href="${u}" download="diploma-zaragoza.png">Guardar la imagen</a>`)}
 const mensaje=()=>`🎭 ${TITULO[C.d]} de «El viaje», ${C.d?'esta noche a partir de las once':'esta noche en la cena'}. Abrid todos la app un momento antes, para que llegue lo último. Se destapa todo.`;
 const haz={
  async recuerda(){const text=mensaje();if(navigator.share)try{return await navigator.share({text})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(text);U.toast('Copiado. Pégalo en el grupo')}catch(e){U.toast('No se ha podido copiar')}},
  diploma,
  async comparte(){if(foto&&navigator.canShare&&navigator.canShare({files:[foto]}))try{return await navigator.share({files:[foto]})}catch(e){if(e.name==='AbortError')return}U.toast('Usa «Guardar la imagen»')},
  empieza(){const d=C.d,ya=C.cerrados;U.pregunta('¿Estáis todos?','Se cierra el día para los siete: lo que hagáis después cuenta para el siguiente. Abrid antes el juego en cada móvil, para que llegue todo.','Empezar',()=>{if(C.d!==d||C.cerrados!==ya){U.toast('La Gala ya la ha empezado otro');return U.pinta()}apuntaVista(d);U.apunta('n.gala',d);dia=d;drumroll(1.2);U.efecto('cortina','<i></i><i></i>',1900);entra(0)})},
  ver(x){dia=+x;apuntaVista(dia);U.ve('gala');U.efecto('cortina','<i></i><i></i>',1900);entra(0)},
  sigueen(){const p=paso();if(p){dia=p[0];entra(p[1])}},
  sube(x){U.pregunta('¿Ha acabado la Gala?','Verás tus puntos y lo que ha hecho cada uno.','Sí, levanta el telón',()=>{apuntaVista(+x);U.ve('tabla');U.miDia(+x)})},
  /* tres toques distintos: destapar (con redoble; otro toque lo corta), enseñar de golpe lo que falte y pasar a la siguiente */
  sigue(){const l=lista(C.resumen[dia]),s=l[n];if(navigator.vibrate)navigator.vibrate(20);
   if(tapado){if(red||quieto())return destapa();red=setTimeout(destapa,1700);drumroll(1.6);return U.pinta()}
   if(!quieto()&&Date.now()-t0<dura(s)){t0=Date.now()-dura(s)-1e4;golpes.forEach(clearTimeout);return U.pinta()}
   if(n<l.length-1)return entra(n+1);const d=dia;n=-1;guardaPaso();U.ve('tabla');U.miDia(d)},
  atras(){if(n>0){entra(n-1);clearTimeout(red);red=0;tapado=false;t0-=1e5;golpes.forEach(clearTimeout);U.pinta()}}};
 return{pantalla,aviso,haz,telon,lista:()=>!!sinVer()||!C.fin&&hora()&&C.gente.length>1,sal(){n=-1;clearTimeout(red);red=0;golpes.forEach(clearTimeout)},puesta:()=>n>=0}})();
