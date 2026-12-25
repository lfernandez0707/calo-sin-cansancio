/* ================= LA ISLA DEL TURRÓN: lo que pasa en el camino =================
   Los dados de premio con sus caras, el dado de equipos del cambio, los retos de los barcos y de la cima, y la cueva del Gruñón de la Navidad.
   Solo pinta, como isla-fx.js: todo sale ya decidido de isla-motor.js y llega aquí desde isla.js. Las escenas van dentro de #iscar, así que aguantan una recarga.
   En isla-retos.css el estado sin animación es el final de cada escena: con «reducir movimiento» se ve cómo acaba. */
const Retos=(()=>{
 const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),pic=(n,c='')=>`<img class="${c}" src="img/corto/isla-${n}.webp" alt="">`;
 /* 4, 5 o 6 */
 const enumera=l=>l.length<2?'siempre '+l[0]:l.slice(0,-1).join(', ')+' o '+l.at(-1);

 /* ---- los dados quietos: un cubo con tres caras de las que de verdad tiene ---- */
 const PUN={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},VE={6:[1,2,3],456:[6,4,5],23:[3,2,3],1:[1,1,1]};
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
  bola:{n:'La bola de nieve',q:'Está arriba de la cuesta. Hay que apartarla para subir al barco.',si:'¡Fuera la bola!',no:'¡Cuesta abajo!'},
  cima:{n:'La verja de caramelo',q:'Detrás está el árbol. ¡El último esfuerzo!',si:'¡Se abre!',no:'Cerrada a cal y canto.'}};
 const ficha=(x,c='',i=0)=>`<div class="rtfi ${c}" style="--c:${x.c};--i:${i}">${x.cara}</div>`;
 const HAZ={
  muralla:x=>`<div class="mu">${veces(20,i=>{const a=i%4,b=Math.floor(i/4);return `<i style="--a:${a};--b:${b};--x:${((a-1.2)*7+(b%2?2:-1)).toFixed(1)}em;--y:${(-9+b*2.4-(a%2)*3).toFixed(1)}em;--g:${(a*2-3)*70+b*40}deg"></i>`})}</div>${ficha(x.yo,'yo')}`,
  bola:x=>`${x.con.map((y,i)=>ficha(y,'pi',i)).join('')}${ficha(x.yo,'yo')}<div class="bo">${pic('bola')}</div>`,
  cima:x=>`<div class="ve"><div class="v1"></div><div class="v2"></div></div>${ficha(x.yo,'yo')}`};
 /* paso: turno, rueda, dobles o control. x: {pide, tot, ok, yo, con, cuesta, dados} */
 const control=(paso,t,x)=>{const k=CON[t],fin=paso==='control',cl=!fin?paso:x.ok?'si':'no',mas=t==='bola'&&fin&&!x.ok?`Rueda ${x.cuesta} casillas${x.con.length?' y se lleva a '+x.con.map(y=>esc(y.n)).join(' y a '):''}.`:'';
  return `<div class="rtes rt-${t} es-${cl}">${pic('f-'+t,'fo')}${HAZ[t](x)}<div class="rtti"><h2>${fin?x.ok?k.si:k.no:k.n}</h2>${fin?x.ok?`<p>Ha sumado <b>${x.tot}</b>.</p>`:`<p>${mas} La próxima vez, con <b>${Math.max(2,x.pide-1)}</b> basta.</p>`:`<p>Hay que sumar <b>${x.pide} o más</b></p>`}</div>${x.dados?`<div class="rtda ${paso==='rueda'?'isti':''}" aria-live="polite">${x.dados}</div>`:''}</div>`};
 const llega=(t,p)=>[CON[t].n,`${CON[t].q} En su próximo turno, con ${p} o más.`];
 function suena(k){if(!k)return;const d=k.t==='muralla'?.85:.7;tone(196,.2,'triangle',.16);
  if(k.ok){hit(d,.9,.45,k.t==='cima'?2600:700);if(k.t!=='cima')hit(d+.18,.5,.4,1100);setTimeout(fanfare,d*1000+350)}
  else{hit(d,.7,.18,320);if(k.t==='bola')hit(d+.1,.5,1.5,240);setTimeout(buzz,d*1000+250)}}
 /* en el tablero, el obstáculo junto a su casilla */
 const enMapa=(t,p,R)=>{const h=R*p.e*2.5,w=h*({muralla:1,bola:.86,cima:1.42}[t]);return `<image class="rtob" href="img/corto/isla-${t==='cima'?'verja':t}.webp" x="${(p.x-w/2).toFixed(1)}" y="${(p.y-h*1.12).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`};
 return{enum:enumera,dadito,dobles,rifa,gira,control,llega,suena,enMapa}
})();
