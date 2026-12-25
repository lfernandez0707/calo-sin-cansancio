/* ================= LA ISLA DEL TURRÓN: lo que pasa en el camino =================
   Los dados de premio con sus caras, el dado de equipos del cambio, los retos de los barcos y de la cima, y la cueva del Gruñón de la Navidad.
   Solo pinta, como isla-fx.js: todo sale ya decidido de isla-motor.js y llega aquí desde isla.js. Las escenas van dentro de #iscar, así que aguantan una recarga.
   En isla-retos.css el estado sin animación es el final de cada escena: con «reducir movimiento» se ve cómo acaba. */
const Retos=(()=>{
 const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),pic=(n,c='')=>`<img class="${c}" src="img/corto/isla-${n}.webp" alt="">`;
 /* 4, 5 o 6 */
 const enumera=l=>l.length<2?'siempre '+l[0]:l.slice(0,-1).join(', ')+' o '+l.at(-1);

 /* ---- los dados quietos: un cubo con tres caras de las que de verdad tiene ---- */
 const PUN={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},VE={6:[1,2,3],123456:[6,4,5],1234:[4,2,3],123:[3,1,2],12:[2,1,2]};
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
  bola:{n:'El cascanueces',q:'Guarda el muelle y se ha quedado sin cuerda. Hay que dársela para que os deje pasar.',si:'¡A sus órdenes!',no:'¡Marcha atrás!'},
  cima:{n:'La verja de caramelo',q:'Detrás está el árbol. ¡El último esfuerzo!',si:'¡Se abre!',no:'Cerrada a cal y canto.'}};
 const DIB_={bola:'casca'};/* los dibujos que no se llaman como su control */
 const ficha=(x,c='',i=0)=>`<div class="rtfi ${c}" style="--c:${x.c};--i:${i}">${x.cara}</div>`;
 const HAZ={
  muralla:x=>`<div class="mu">${veces(20,i=>{const a=i%4,b=Math.floor(i/4);return `<i style="--a:${a};--b:${b};--x:${((a-1.2)*7+(b%2?2:-1)).toFixed(1)}em;--y:${(-9+b*2.4-(a%2)*3).toFixed(1)}em;--g:${(a*2-3)*70+b*40}deg"></i>`})}</div>${ficha(x.yo,'yo')}`,
  bola:x=>`${x.con.map((y,i)=>ficha(y,'pi',i)).join('')}<div class="ci"></div><div class="cn">${pic('casca1','n1')}${pic('casca2','n2')}<svg viewBox="-50 -50 100 100"><path d="M-34-14A37 37 0 1 1-30 21M-46 6-31 22-15 8"/></svg></div>${ficha(x.yo,'yo')}`,
  cima:x=>`<div class="ve"><div class="v1"></div><div class="v2"></div></div>${ficha(x.yo,'yo')}`};
 /* paso: turno, rueda, dobles o control. x: {pide, tot, ok, yo, con, cuesta, dados} */
 const control=(paso,t,x)=>{const k=CON[t],fin=paso==='control',cl=!fin?paso:x.ok?'si':'no',mas=t==='bola'&&fin&&!x.ok?`La cinta retrocede ${x.cuesta} casillas${x.con.length?' y se lleva a '+x.con.map(y=>esc(y.n)).join(' y a '):''}.`:'';
  return `<div class="rtes rt-${t} es-${cl}">${pic('f-'+(DIB_[t]||t),'fo')}${HAZ[t](x)}<div class="rtti"><h2>${fin?x.ok?k.si:k.no:k.n}</h2>${fin?x.ok?x.tot?`<p>Ha sumado <b>${x.tot}</b>.</p>`:'':`<p>${mas} La próxima vez, con <b>${Math.max(2,x.pide-1)}</b> basta.</p>`:`<p>Hay que sumar <b>${x.pide} o más</b></p>`}</div>${x.dados?`<div class="rtda ${paso==='rueda'?'isti':''}" aria-live="polite">${x.dados}</div>`:''}</div>`};
 /* la llave: cric, cric, cric. Con cuerda, se cuadra y saluda; sin ella, un quejido de muelle y la cinta para atrás */
 const cuerda=ok=>{for(let i=0;i<(ok?7:3);i++){hit(.55+i*.13,.5,.05,2600);tone(330+i*(ok?45:-40),.07,'square',.07,.55+i*.13)}
  if(ok){hit(1.55,.7,.12,900);hit(1.75,.6,.1,1100);setTimeout(fanfare,1850)}else{[290,240,190,120].forEach((f,i)=>tone(f,.2,'sawtooth',.1,1+i*.14));for(let i=0;i<9;i++)hit(1.5+i*.16,.4,.09,260+i%2*120);setTimeout(buzz,1500)}};
 const llega=(t,p)=>[CON[t].n,`${CON[t].q} En su próximo turno, con ${p} o más.`];
 function suena(k){if(!k)return;if(k.t==='bola')return cuerda(k.ok);const d=k.t==='muralla'?.85:.7;tone(196,.2,'triangle',.16);
  if(k.ok){hit(d,.9,.45,k.t==='cima'?2600:700);if(k.t!=='cima')hit(d+.18,.5,.4,1100);setTimeout(fanfare,d*1000+350)}
  else{hit(d,.7,.18,320);if(k.t==='bola')hit(d+.1,.5,1.5,240);setTimeout(buzz,d*1000+250)}}
 /* en el tablero, el obstáculo junto a su casilla */
 const CASCA=.743;/* ancho entre alto de isla-casca1.webp */
 const enMapa=(t,p,R)=>{const h=R*p.e*2.5,w=h*({muralla:1,bola:CASCA,cima:1.42}[t]);return `<image class="rtob" href="img/corto/isla-${t==='cima'?'verja':t==='bola'?'casca1':t}.webp" x="${(p.x-w/2).toFixed(1)}" y="${(p.y-h*1.12).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`};
 /* ---- la cueva del Gruñón de la Navidad: un topo con orejeras que no soporta los villancicos ----
    CAM: el centro de cada casilla, de la caída (0) a la escalera, sobre isla-cueva.webp a 1600×1200 */
 const CAM=[[11,44.5,1.1],[14.5,61.5,1.2],[34,75.5,1.3],[56.5,70,1.25],[61.5,53,1.1],[69,38,1],[88,37.5,1]].map(([x,y,e])=>({x:x*16,y:y*12,e}));
 const cueva=(casillas,W,H)=>`<div class="iscam"><img class="isfon" src="img/corto/isla-cueva.webp" alt=""><svg class="ismapa" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="La cueva del Gruñón de la Navidad"><defs><clipPath id="iscir"><circle r="25"/></clipPath></defs><image class="rtgr" href="img/corto/isla-grunon.webp" x="500" y="225" width="298" height="380"/><g transform="translate(800 80)" stroke="#1b120c" stroke-width="6" stroke-linejoin="round"><path d="M-450-42h900l-26 42 26 42h-900l26-42Z" fill="#fff6dc"/><text y="13" class="isnu" stroke="none" style="font-size:35px">La cueva del Gruñón de la Navidad</text></g><g id="ispro"></g>${casillas}<text x="1408" y="560" class="isnu rtsa">SALIDA</text><g id="isfic"></g></svg></div>`;
 const grunon=()=>`<img class="rtgi" src="img/corto/isla-grunon.webp" alt="">`;
 /* sus casillas: los premios se explican siempre, que dan algo para después */
 const enCueva=(t,I)=>({cvoro:['¡Un dado de oro!','Estaba entre los trastos. Se guarda para la próxima tirada en que haga falta.'],cvsaco:['Un trineo viejo',`Todavía corre: al salir, avanza ${I.EMPUJON} casillas más.`],cvgru:['¡Silencio!',`El Gruñón no quiere oír ni un villancico: atrás ${I.GRUNON}.`]}[t]);
 const pozo=x=>`<div class="rtes rtpz">${veces(7,i=>`<i style="--i:${i}"></i>`)}${ficha(x,'yo')}<div class="rtti"><h2>¡Al pozo!</h2><p>${esc(x.n)} cae a la cueva del Gruñón de la Navidad.</p></div></div>`;
 const cae=()=>{for(let i=0;i<9;i++)tone(880*2**(-i/5),.16,'triangle',.16,.5+i*.17);hit(2.15,.9,.3,260)};
 const echa=()=>`<div class="rtec">${grunon()}<b>¡Fuera de mi cueva!</b></div>`;
 /* ---- las cuatro respuestas del atajo, en la tele. fin: ya se enseña cuál era; r: la que han dicho ---- */
 const opciones=(q,fin,r)=>`<div class="rtop">${q.op.map((o,i)=>`<div class="${fin?i===q.a?'bien':i===r?'mal':'otra':''}"><i>${'ABCD'[i]}</i><b>${esc(o)}</b></div>`).join('')}</div>`;
 /* las imágenes de esta partida, al empezar y sin prisa: la escena no puede salir en blanco */
 const prepara=ctrl=>[...(ctrl||[]).flatMap(k=>k.t==='bola'?['f-casca','casca1','casca2']:['f-'+k.t,k.t==='cima'?'verja':k.t]),'cueva','grunon'].forEach(n=>{new Image().src=`img/corto/isla-${n}.webp`});
 return{prepara,opciones,enum:enumera,dadito,dobles,rifa,gira,control,llega,suena,enMapa,CAM,cueva,enCueva,grunon,pozo,cae,echa}
})();
