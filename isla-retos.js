/* ================= LA ISLA DEL TURRÓN: lo que pasa en el camino =================
   Los dados de premio con sus caras, el dado de equipos del cambio, los retos de los barcos y de la cima, y la cueva del Gruñón de la Navidad.
   Solo pinta, como isla-fx.js: todo sale ya decidido de isla-motor.js y llega aquí desde isla.js. Las escenas van dentro de #iscar, así que aguantan una recarga.
   En isla-retos.css el estado sin animación es el final de cada escena: con «reducir movimiento» se ve cómo acaba. */
const Retos=(()=>{
 const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),pic=(n,c='')=>`<img class="${c}" src="img/corto/isla-${n}.webp" alt="">`;
 /* 4, 5 o 6 */
 const enumera=l=>l.length<2?'siempre '+l[0]:l.slice(0,-1).join(', ')+' o '+l.at(-1);

 /* ---- los dados quietos: un cubo con tres caras de las que de verdad tiene ---- */
 const PUN={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},VE={6:[1,2,3],123456:[6,4,5],1234:[4,2,3],123:[3,1,2],12:[2,1,2],456:[6,4,5]};
 const cara=(v,m,c)=>`<g transform="matrix(${m})"><rect width="1" height="1" class="${c}"/>${PUN[v].map(i=>`<circle cx="${.23+i%3*.27}" cy="${.23+Math.floor(i/3)*.27}" r="${v===1?.15:.11}"/>`).join('')}</g>`;
 const dadito=(d,metal='')=>{const[a,b,c]=VE[d]||VE[6];return `<svg class="isd rtd ${metal}" viewBox="0 0 100 100" aria-hidden="true"><path class="bo" d="M50 5 89 26V73L50 95 11 73V26Z"/>${cara(a,'39 -21 39 21 11 26','ca')}${cara(b,'39 21 0 47 11 26','ca c2')}${cara(c,'39 -21 0 47 50 47','ca c3')}<path class="ar" d="M11 26 50 47 89 26M50 47V94"/></svg>`};
 const plano=(v,metal='')=>`<svg class="isd ${metal}" viewBox="0 0 100 100" aria-hidden="true"><rect x="7" y="11" width="86" height="86" rx="20" class="so"/><rect x="7" y="5" width="86" height="86" rx="20" class="ca"/>${PUN[v].map(i=>`<circle cx="${26+i%3*24}" cy="${24+Math.floor(i/3)*24}" r="9.500"/>`).join('')}</svg>`;
 /* dobles: los dos que han salido y el que se tira de más */
 const dobles=(s,metal)=>`<div class="rtdo" aria-live="polite"><h2>¡Dobles! Un dado más</h2><div class="isti"><span class="rtpa">${s.sale.map((v,i)=>plano(v,metal(s.dados[i]))).join('')}</span><b>+</b>${IslaFx.cubo(s.dob,6,'',0)}<b class="tot fxt">${IslaMotor.total(s)}</b></div></div>`;
 /* ---- el dado de los equipos: da tumbos enseñando a unos y a otros, se frena y queda delante quien ya estaba sorteado ----
    otros: [{id,n,c,cara}]; con: quien ha salido; van: ms que lleva, por si se recarga a mitad */
 let rt=0;const RN=11;
 const rifa=(yo,otros,con)=>{const fin=otros.find(o=>o.id===con)||otros[0];return `<div class="iscar ancho rtrf" style="--c:${fin.c}"><h2>¿Con quién cambia ${esc(yo.n)}?</h2><div class="rtme"><div class="rtyo">${yo.cara}</div><i>⇄</i><div class="rtcu"><div class="la"></div><div class="ar"></div><div class="de"></div></div></div><strong>¡${esc(fin.n)}!</strong></div>`};
 function gira(otros,con,van){
  const N=RN,k=otros.findIndex(o=>o.id===con),fin=otros[k]||otros[0],pasa=i=>otros[((k-(N-i))%otros.length+otros.length*N)%otros.length];
  const pon=i=>{const e=document.querySelector('.rtrf');if(!e)return;[['de',0],['ar',1],['la',2]].forEach(([c,j])=>{const x=pasa(i+j),d=e.querySelector('.'+c);d.style.setProperty('--c',x.c);d.innerHTML=x.cara});if(i<N){const q=e.querySelector('.rtcu');q.style.animation='none';void q.offsetWidth;q.style.animation=`rttum ${espera(i)}ms ease-in-out`}else e.classList.add('ya')};
  const espera=i=>110+7*i*i*.62,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;clearTimeout(rt);
  const anda=i=>{pon(i);if(i>=N){fanfare();return}hit(0,.3,.05,900+i*60);rt=setTimeout(()=>{if(document.querySelector('.rtrf'))anda(i+1)},espera(i))};
  if(quieto||van>1500)pon(N);else anda(0)}
 /* ---- los controles: el obstáculo delante mientras se tira, y lo que pasa después ----
    Para añadir otro: su línea aquí, su dibujo en HAZ y lo que pide en PIDE, en isla-motor.js */
 const CON={
  muralla:{n:'La muralla de turrón',q:'¡Turrón del duro! Hay que derribarla para subir al barco.',si:'¡Abajo la muralla!',no:'Ni una miga.'},
  /* en isla-motor.js se sigue llamando «bola»: es el control que, si se falla, arrastra hacia atrás */
  bola:{n:'El engranaje atascado',q:'La última cinta no arranca. Hay que soltar el engranaje para llegar al barco.',si:'¡En marcha!',no:'¡Marcha atrás!'},
  cima:{n:'La verja de caramelo',q:'Detrás está el árbol. ¡El último esfuerzo!',si:'¡Se abre!',no:'Cerrada a cal y canto.'}};
 const DIB_={bola:'engrane'};/* los dibujos que no se llaman como su control */
 /* la cinta, el muelle y el engranaje grande, en vectorial sobre un recorte lejano del mapa. Medidas en 1600×1200, recortadas como el fondo */
 const BY=x=>936-.2386*x,G150=150,dientes=(n,r,R,a)=>veces(n,i=>`<path d="M${-a} ${-r}L${-a*.62} ${-R}H${a*.62}L${a} ${-r}Z" transform="rotate(${i*360/n})"/>`);
 const CINTA=()=>`<svg class="ci" viewBox="0 0 1600 1200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke="#1b120c" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><defs><clipPath id="rtcc"><path d="M-20 ${BY(-20)}L1400 ${BY(1400)}V${BY(1400)+G150}L-20 ${BY(-20)+G150}Z"/></clipPath></defs>
  <g fill="#4a4650">${[120,470,1330].map(x=>`<path d="M${x-26} ${BY(x)+G150+20}H${x+26}L${x+44} 1220H${x-44}Z"/><path d="M${x} ${BY(x)+G150+60}V1200" stroke="#77727c" stroke-width="7"/>`).join('')}</g><path d="M120 1160 470 900M120 ${BY(120)+G150+60} 470 1160" fill="none" stroke="#1b120c" stroke-width="30"/><path d="M120 1160 470 900M120 ${BY(120)+G150+60} 470 1160" fill="none" stroke="#5c5762" stroke-width="15"/>
  <g><path d="M1420 640V1220M1560 650V1220" stroke-width="52"/><path d="M1420 640V1220M1560 650V1220" stroke="#8a5a2b" stroke-width="36"/><path d="M1372 590H1640V672H1372Z" fill="#c98d3a"/><path d="M1384 612H1640" stroke="#e9b765" stroke-width="9"/>${[1440,1508,1576].map(x=>`<path d="M${x} 594V668" stroke-width="5"/>`).join('')}</g>
  <path d="M-20 ${BY(-20)}L1400 ${BY(1400)}V${BY(1400)+G150}L-20 ${BY(-20)+G150}Z" fill="#452c3b"/><g clip-path="url(#rtcc)"><g class="li">${veces(38,i=>{const x=-760+i*80;return `<path d="M${x} ${BY(x)-10}L${x-34} ${BY(x-34)+G150+10}" stroke="#2a1722" stroke-width="12"/><path d="M${x+11} ${BY(x+11)-10}L${x-23} ${BY(x-23)+G150+10}" stroke="#6b4a5c" stroke-width="5"/>`})}</g></g>
  ${[0,G150].map(d=>`<path d="M-20 ${BY(-20)+d}L1400 ${BY(1400)+d}" stroke-width="30"/><path d="M-20 ${BY(-20)+d}L1400 ${BY(1400)+d}" stroke="#dd9c2c" stroke-width="16"/><path d="M-20 ${BY(-20)+d-4}L1400 ${BY(1400)+d-4}" stroke="#ffd87a" stroke-width="4"/>`).join('')}
  <g stroke-width="5">${veces(12,i=>{const x=60+i*118;return `<circle cx="${x}" cy="${BY(x)+G150+27}" r="19" fill="#b9791f"/><circle cx="${x}" cy="${BY(x)+G150+27}" r="6" fill="#1b120c" stroke="none"/>`})}</g></svg>`;
 const ENGRANE=()=>`<svg class="en" viewBox="-300 -300 600 600" aria-hidden="true" stroke="#1b120c" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"><path d="M-70 0-120 330H120L70 0Z" fill="#4a4650"/><g class="ru"><g fill="#d8962a">${dientes(14,205,268,36)}</g><circle r="218" fill="#e5a836"/><circle r="218" fill="none" stroke="#ffd87a" stroke-width="9" stroke-dasharray="260 1200" stroke-dashoffset="-690" transform="scale(.93)"/><circle r="150" fill="#33222b"/><g fill="#e5a836">${veces(3,i=>`<path d="M-25-160H25L19 160H-19Z" transform="rotate(${i*60})"/>`)}</g><g stroke="#8a5a1c" stroke-width="5">${veces(28,i=>`<path d="M${i%2?168:176} 0H${i%2?186:200}" transform="rotate(${i*12.86+4})"/>`)}</g><g fill="#ffd87a" stroke-width="6">${veces(6,i=>`<circle cx="184" r="11" transform="rotate(${i*60+30})"/>`)}</g><circle r="62" fill="#d8962a"/><circle r="26" fill="#33222b"/></g>
  <g class="ba"><path d="M-292-92-138-214" stroke-width="66"/><path d="M-292-92-138-214" stroke="#fff6dc" stroke-width="44"/><path d="M-286-112-262-100M-244-146-220-132M-202-179-178-165M-160-212-138-200" stroke="#c8281c" stroke-width="19"/><path d="M-138-214Q-86-256-104-300" fill="none" stroke-width="66"/><path d="M-138-214Q-86-256-104-300" fill="none" stroke="#fff6dc" stroke-width="44"/><path d="M-112-236-90-262" stroke="#c8281c" stroke-width="19"/></g>
  <g class="ch" fill="#ffd84a" stroke-width="5">${veces(9,i=>`<path style="--a:${-175+i*21}deg;--i:${i%3}" d="M0-24 7-7 24 0 7 7 0 24-7 7-24 0-7-7Z"/>`)}</g></svg>`;
 const ficha=(x,c='',i=0)=>`<div class="rtfi ${c}" style="--c:${x.c};--i:${i}">${x.cara}</div>`;
 const HAZ={
  muralla:x=>`<div class="mu">${veces(20,i=>{const a=i%4,b=Math.floor(i/4);return `<i style="--a:${a};--b:${b};--x:${((a-1.2)*7+(b%2?2:-1)).toFixed(1)}em;--y:${(-9+b*2.4-(a%2)*3).toFixed(1)}em;--g:${(a*2-3)*70+b*40}deg"></i>`})}</div>${ficha(x.yo,'yo')}`,
  bola:x=>`${CINTA()}${pic('velero','ve')}${ENGRANE()}${x.con.map((y,i)=>ficha(y,'pi',i)).join('')}${ficha(x.yo,'yo')}`,
  cima:x=>`<div class="ve"><div class="v1"></div><div class="v2"></div></div>${ficha(x.yo,'yo')}`};
 /* paso: turno, rueda, dobles o control. x: {pide, tot, ok, yo, con, cuesta, dados} */
 const control=(paso,t,x)=>{const k=CON[t],fin=paso==='control',cl=!fin?paso:x.ok?'si':'no',mas=t==='bola'&&fin&&!x.ok?`${x.con.length?'¡Todos atrás':'Atrás'} ${x.cuesta} casillas${x.con.length?'!':'.'}`:t!=='cima'&&fin&&x.ok?'Queda abierto para todos.':'';
  return `<div class="rtes rt-${t} es-${cl}">${pic('f-'+(DIB_[t]||t),'fo')}${HAZ[t](x)}<div class="rtti"><h2>${fin?x.ok?k.si:k.no:k.n}</h2>${fin?x.ok?x.tot||mas?`<p>${x.tot?`Ha sumado <b>${x.tot}</b>. `:''}${mas}</p>`:'':t==='cima'?`<p>Hay que volver a intentarlo: <b>${x.pide} o más</b>.</p>`:`<p>${mas} La próxima vez basta con sumar <b>${Math.max(2,x.pide-1)}</b>.</p>`:`<p>Hay que sumar <b>${x.pide} o más</b></p>`}</div>${x.dados?`<div class="rtda ${paso==='rueda'?'isti':''}" aria-live="polite">${x.dados}</div>`:''}</div>`};
 /* tirones con chispas. Suelto, gira a saltos y la cinta arranca; si no, cruje y la cinta va para atrás */
 const engrana=ok=>{for(let i=0;i<4;i++){hit(.5+i*.2,.6,.07,1900);tone(150+i*(ok?22:-14),.1,'square',.08,.5+i*.2)}
  if(ok){hit(1.35,.9,.2,3200);tone(880,.12,'triangle',.14,1.36);for(let i=0;i<12;i++)hit(1.55+i*.15,.35,.05,i%2?900:1300);setTimeout(fanfare,1900)}else{[260,210,160,110].forEach((f,i)=>tone(f,.2,'sawtooth',.09,1.15+i*.13));for(let i=0;i<11;i++)hit(1.5+i*.16,.4,.08,i%2?300:220);setTimeout(buzz,1500)}};
 const llega=(t,p)=>[CON[t].n,`${CON[t].q} En el próximo turno, los dados tienen que sumar ${p} o más.`];
 function suena(k){if(!k)return;if(k.t==='bola')return engrana(k.ok);const d=k.t==='muralla'?.85:.7;tone(196,.2,'triangle',.16);
  if(k.ok){hit(d,.9,.45,k.t==='cima'?2600:700);if(k.t!=='cima')hit(d+.18,.5,.4,1100);setTimeout(fanfare,d*1000+350)}
  else{hit(d,.7,.18,320);if(k.t==='bola')hit(d+.1,.5,1.5,240);setTimeout(buzz,d*1000+250)}}
 /* en el tablero, el obstáculo junto a su casilla */
 const enMapa=(t,p,R)=>{const h=R*p.e*2.5,w=h*({muralla:1,bola:1,cima:1.42}[t]);return `<image class="rtob" href="img/corto/isla-${t==='cima'?'verja':t==='bola'?'engrane':t}.webp" x="${(p.x-w/2).toFixed(1)}" y="${(p.y-h*1.12).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`};
 /* ---- la cueva del Gruñón de la Navidad: un topo con orejeras que no soporta los villancicos ----
    CAM: el centro de cada casilla, de la caída (0) a la escalera, sobre isla-cueva.webp a 1600×1200 */
 const CAM=[[11,44.5,1.1],[14.5,61.5,1.2],[34,75.5,1.3],[56.5,70,1.25],[61.5,53,1.1],[69,38,1],[88,37.5,1]].map(([x,y,e])=>({x:x*16,y:y*12,e}));
 const cueva=(casillas,W,H)=>`<div class="iscam"><img class="isfon" src="img/corto/isla-cueva.webp" alt=""><svg class="ismapa" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="La cueva del Gruñón de la Navidad"><defs><clipPath id="iscir"><circle r="25"/></clipPath></defs><image class="rtgr" href="img/corto/isla-grunon.webp" x="500" y="225" width="298" height="380"/><g transform="translate(800 80)" stroke="#1b120c" stroke-width="6" stroke-linejoin="round"><path d="M-450-42h900l-26 42 26 42h-900l26-42Z" fill="#fff6dc"/><text y="13" class="isnu" stroke="none" style="font-size:35px">La cueva del Gruñón de la Navidad</text></g><g id="ispro"></g>${casillas}<text x="1408" y="560" class="isnu rtsa">SALIDA</text><g id="isfic"></g></svg></div>`;
 const grunon=()=>`<img class="rtgi" src="img/corto/isla-grunon.webp" alt="">`;
 /* sus casillas: los premios se explican siempre, que dan algo para después */
 const enCueva=(t,I)=>({cvoro:['¡Un dado de oro!','Estaba entre los trastos. Se guarda para la próxima tirada en que haga falta.'],cvsaco:['Un trineo viejo',`Todavía corre: al salir, avanza ${I.EMPUJON} casillas más.`],cvgru:['¡Silencio!',`El Gruñón no quiere oír ni un villancico: atrás ${I.GRUNON}.`]}[t]);
 const pozo=x=>`<div class="rtes rtpz">${veces(7,i=>`<i style="--i:${i}"></i>`)}${ficha(x,'yo')}<div class="rtti"><h2>¡Al pozo!</h2><p>${esc(x.n)} cae a la cueva del Gruñón. Con los dados se busca la salida: tres tiradas como mucho.</p></div></div>`;
 const cae=()=>{for(let i=0;i<9;i++)tone(880*2**(-i/5),.16,'triangle',.16,.5+i*.17);hit(2.15,.9,.3,260)};
 const echa=()=>`<div class="rtec">${grunon()}<b>¡Fuera de mi cueva!</b></div>`;
 /* ---- las cuatro respuestas del atajo, en la tele. fin: ya se enseña cuál era; r: la que han dicho ---- */
 const opciones=(q,fin,r)=>`<div class="rtop">${q.op.map((o,i)=>`<div class="${fin?i===q.a?'bien':i===r?'mal':'otra':''}"><i>${'ABCD'[i]}</i><b>${esc(o)}</b></div>`).join('')}</div>`;
 /* las imágenes de esta partida, al empezar y sin prisa: la escena no puede salir en blanco */
 const prepara=ctrl=>[...(ctrl||[]).flatMap(k=>k.t==='bola'?['f-engrane','engrane','velero']:['f-'+k.t,k.t==='cima'?'verja':k.t]),'cueva','grunon'].forEach(n=>{new Image().src=`img/corto/isla-${n}.webp`});
 return{prepara,opciones,enum:enumera,dadito,dobles,rifa,gira,control,llega,suena,enMapa,CAM,cueva,enCueva,grunon,pozo,cae,echa}
})();
