/* ================= ¿QUIÉN ASOMA?: un dibujo muy pixelado, o visto por una rendija, que se va aclarando =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Asoma en unas pocas líneas. Usa Compas (quieto.js).
   Salen los personajes de la familia y los dibujos de los juegos; nunca fotos. Lo que es está en G.it, en la tele, y no llega a los
   móviles hasta que se cierra la ronda. Cada móvil manda cuál toca y en qué segundo; la primera respuesta es la que vale. */
const Asoma=(()=>{
 /* se aclara en 11,5 s: quien contesta pronto no espera mucho a los demás */const DURA=13000,LIMPIO=11500,MODOS=['pixel','rendija','foco'];/* foco: a oscuras, una linterna que se pasea y se abre *//* al final queda un segundo y medio a la vista */
 const OBJETOS={'amigo-invisible':'Un regalo',bomba:'Una bomba',busca:'Una cesta',c_anuncio:'Un altavoz',c_cancion:'Un micrófono',c_cinco:'Un guante',c_doblaje:'Una claqueta',c_espejo:'Un espejo',c_labios:'Una boca',c_maletines:'Dos maletas',c_mentiroso:'Unos bolos',
  c_quiensoy:'Una pera',c_robar:'Un saco',c_sinreir:'Un globo',c_suena:'Una olla',c_telepatia:'Un cerebro',bicho:'Un lobo',cerca:'Una diana',clave:'Una llave',crono:'Un reloj',cuela:'Una pluma',dibujo:'Un cuadro',isla:'Una isla',maletin:'Un maletín',mision:'Un sobre',pesa:'Una balanza',
  porc:'Una tarta',precio:'Una etiqueta',quien:'Una urna',rosco:'Un roscón',subasta:'Un mazo',time:'Una cámara',todo:'Una hucha'};
 const marca=ms=>(ms/1000).toFixed(1).replace('.',',')+' s',mezcla=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 /* los personajes con nombre, y los objetos. No se repite ninguno hasta gastarlos casi todos */
 const VISTOS='calo-asoma',gente=()=>Personajes.LISTA.map((p,i)=>({id:p.id,n:familia()[p.id]||'',s:p.img})).filter(p=>p.n),cosas=()=>Object.entries(OBJETOS).map(([id,n])=>({id,n,s:`img/iconos/${id}.webp`}));
 function elige(ronda){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTOS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  let l=ronda===2?cosas():gente();if(l.length<4)l=cosas();let q=l.filter(x=>!v.includes(x.id));if(q.length<3){v=v.filter(i=>!l.some(x=>x.id===i));q=l}
  const b=q[Math.floor(Math.random()*q.length)];try{localStorage.setItem(VISTOS,JSON.stringify([...v,b.id]))}catch(e){}
  return{b,ops:mezcla([b,...mezcla(l.filter(x=>x.id!==b.id&&x.n!==b.n)).slice(0,3)])}}

 /* ================= TELE ================= */
 const va=()=>Compas.va()&&G.juego==='asoma',dura=()=>DURA;
 function plantea(){
  const r=G.ronda,{b,ops}=elige(r);G.it={a:ops.indexOf(b),s:b.s,n:b.n};
  return{q:r===2?'¿Qué es?':'¿Quién es?',ops:ops.map(o=>o.n),m:MODOS[(r-1)%MODOS.length],se:Math.floor(Math.random()*1000),dura:DURA}}
 function recibe(p,v){
  if(G.resp[p.id]!==undefined||!v||!Number.isInteger(v.i)||v.i<0||v.i>=(G.d.ops||[]).length||!Number.isFinite(v.ms))return null;
  return{i:v.i,ms:Math.round(Math.max(0,Math.min(v.ms,Compas.tele())))}}
 let foto=null,cuadro=0,dicho='';
 const PASOS=[5,6,8,10,13,16,20,26,34,44,60,84,120];/* cuántos cuadros de lado se ven */
 function pinta(c,t,todo){
  const x=c.getContext('2d'),L=c.width;if(!foto||!foto.complete||!foto.naturalWidth)return;
  const e=Math.min(L*.96/foto.naturalWidth,L*.96/foto.naturalHeight),w=foto.naturalWidth*e,h=foto.naturalHeight*e,X=(L-w)/2,Y=(L-h)/2,q=todo?1:Math.max(0,Math.min(1,t/LIMPIO));
  x.setTransform(1,0,0,1,0,0);x.fillStyle='#e9d9b4';x.fillRect(0,0,L,L);
  if(todo||q>=1){x.imageSmoothingEnabled=true;x.drawImage(foto,X,Y,w,h);return}
  if(G.d.m==='foco'){/* la linterna sale de la semilla de la ronda: tras recargar, va por el mismo sitio */
   x.drawImage(foto,X,Y,w,h);const z=t/1000,f=(G.d.se||0)/159,cx=L*(.5+.3*Math.sin(z*.9+f)*Math.cos(z*.37+f*2)),cy=L*(.5+.28*Math.sin(z*.71+f*3)),r=L*(.09+.5*Math.pow(q,1.6));
   x.save();x.beginPath();x.rect(0,0,L,L);x.moveTo(cx+r,cy);x.arc(cx,cy,r,0,Math.PI*2,true);x.fillStyle='#14101c';x.fill('evenodd');x.restore();const gr=x.createRadialGradient(cx,cy,r*.75,cx,cy,r);gr.addColorStop(0,'#14101c00');gr.addColorStop(1,'#14101caa');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();return}
  if(G.d.m==='rendija'){/* dos tablones que se separan poco a poco */
   x.drawImage(foto,X,Y,w,h);const a=L*(.035+.5*Math.pow(q,1.700)),m=L*.5;x.fillStyle='#8a5a2b';x.fillRect(0,0,m-a,L);x.fillRect(m+a,0,L,L);
   x.strokeStyle='#5d3a1a';x.lineWidth=4;for(let i=0;i<9;i++){const u=L*i/9;[m-a-u,m+a+u].forEach(z=>{if(z>0&&z<L){x.beginPath();x.moveTo(z,0);x.lineTo(z,L);x.stroke()}})}return}
  const n=PASOS[Math.min(PASOS.length-1,Math.floor(q*PASOS.length))],o=pinta.o=pinta.o||document.createElement('canvas');o.width=o.height=n;const y=o.getContext('2d');
  y.fillStyle='#e9d9b4';y.fillRect(0,0,n,n);y.imageSmoothingEnabled=true;y.imageSmoothingQuality='high';y.drawImage(foto,X/L*n,Y/L*n,w/L*n,h/L*n);x.imageSmoothingEnabled=false;x.drawImage(o,0,0,L,L)}
 function anda(todo){
  cancelAnimationFrame(cuadro);if(!G.it||!G.it.s)return;if(!foto||foto.dataset.s!==G.it.s){foto=new Image();foto.dataset.s=G.it.s;foto.src=G.it.s}
  const f=()=>{const c=$('asc');if(!c||G.juego!=='asoma')return;if(todo){pinta(c,0,1);if(!foto.complete)cuadro=requestAnimationFrame(f);return}
   if(!va())return;vivos();if(!G.pausa){const t=Compas.tele();pinta(c,t);const s=G.k+Math.floor(t/1000);if(s!==dicho&&t>0&&t<LIMPIO){dicho=s;tone(262+t/40,.07,'triangle',.07)}}cuadro=requestAnimationFrame(f)};cuadro=requestAnimationFrame(f)}
 /* las caras de quien ya ha contestado, con una marca: qué ha dicho no se sabe hasta el final */
 let vk='';function vivos(){const l=Object.keys(G.resp).filter(i=>G.j[i]),k=G.k+l.join();if(k===vk)return;const e=$('asv');if(!e)return;if(vk.startsWith(G.k)&&l.length)tone(700+l.length*40,.06,'triangle',.1);vk=k;e.innerHTML=l.sort((a,b)=>G.resp[a].ms-G.resp[b].ms).map(i=>`<span style="--c:${G.j[i].c}">${caraSVG(G.j[i].f,G.j[i].c)}<b>✓</b></span>`).join('')}
 function tele(){anda();vk='';return `<section class="hoja juego">${cab('¿Quién asoma?')}<div class="centro"><div class="card ask"><canvas id="asc" width="640" height="640" aria-hidden="true"></canvas><div class="asx"><div class="ans m">${esc(G.d.q)}</div><ol>${G.d.ops.map(o=>`<li>${esc(o)}</li>`).join('')}</ol><div class="asv" id="asv" aria-live="polite"></div></div></div></div><div class="pie"><span class="note">Tocad el nombre en el móvil cuanto antes. Solo hay un intento.</span></div></section>`}
 function cierra(ids){
  const d=G.d,R=G.resp,a=G.it.a,l=ids.filter(i=>R[i].i===a).map(i=>({id:i,x:-Math.round(R[i].ms/10)}));
  d.a=a;d.sol=G.it.n;d.res=Object.fromEntries(ids.map(i=>[i,R[i]]));d.ord=Object.fromEntries(ids.map(i=>[i,R[i].i===a?-R[i].ms:-1e9]));/* el puesto de cada uno en la isla */
  repartir(l.length?Reglas.cercania(l,G.n,deEquipos()):{})}
 function fin(){
  anda(1);const d=G.d,l=Object.keys(d.res||{}).filter(i=>G.j[i]).sort((a,b)=>d.ord[b]-d.ord[a]);
  return `<div class="card ask asf"><canvas id="asc" width="640" height="640" aria-hidden="true"></canvas><div class="asx"><p class="q2">¡Era…</p><div class="ans m asok">${esc(d.sol||'')}</div><div class="filas ${l.length>8?'densas':''}">${l.map((i,k)=>fila(i,d.res[i].i===d.a?marca(d.res[i].ms):'Dijo '+d.ops[d.res[i].i],0,k)).join('')||'<p class="note">Nadie ha contestado</p>'}</div></div></div>`}

 /* ================= MÓVIL ================= */
 function movil(p){
  if(env||p.ok)return[espera(env?'Has dicho: '+esc(E.d.ops[env.v.i]):'¡Contestado!','A ver si es verdad. Mira la tele.'+(pend?'</p><p class="yendo">Enviando…':'</p><p class="llego">✓ La tele ya lo tiene.'),4),'asZ'+!!pend+E.k];
  Compas.movil();return[`<h2>${esc(E.d.q)}</h2><p>Mira la tele. Cuanto antes, mejor, pero solo hay un intento.</p><div class="asb">${E.d.ops.map((o,i)=>`<button type="button" data-m="asoma" data-i="${i}">${esc(o)}</button>`).join('')}</div>`,'asJ'+E.k]}
 ACM.asoma=b=>{if(Compas.mio('asoma')&&!env&&!yo().ok&&!E.pau){manda({i:+b.dataset.i,ms:Math.max(0,Math.round(Compas.movil()))});vibra(30);tone(660,.07,'triangle',.12);tone(880,.1,'triangle',.12,.05)}};
 const pie=()=>{const r=(E.d.res||{})[M.id];return!r?'':`<p>${r.i===E.d.a?(E.uno?'Acertasteis a los ':'Acertaste a los ')+marca(r.ms):(E.uno?'Dijisteis: ':'Dijiste: ')+esc(E.d.ops[r.i])}.</p>`};

 JUEGOS.push({id:'asoma',min:2,seg:13,grupo:'movil',moviles:'equipo',rondas:3,isla:'todos',musica:'rapido',que:'Un dibujo borroso que se aclara: ¿quién es?',tono:['rapido'],name:'¿Quién asoma?',wl:['¿Quién','asoma?'],color:'#6b2f7a',
  pasos:['En la tele sale alguien de la familia, o una cosa, muy borroso, por una rendija o a oscuras con una linterna. Poco a poco se aclara.','En el móvil hay cuatro nombres. Tocad el bueno cuanto antes.','Solo hay un intento: si falláis, fuera de esa ronda.','Entre los que aciertan, más turrones cuanto antes. Con 4 o más, el 1.º suma 2 extra y el 2.º, 1.'],
  eqp:['En la tele sale alguien de la familia, o una cosa, muy borroso, por una rendija o a oscuras con una linterna. Poco a poco se aclara.','En el móvil hay cuatro nombres. Tocad el bueno cuanto antes.','Solo hay un intento: si falláis, fuera de esa ronda.','Cobra el equipo que acierte primero: 5 turrones.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.asoma=()=>dibu(`<path d="M22 22h156v156H22Z" fill="#6b2f7a" stroke-width="7"/><path d="M62 178V84q0-42 38-42t38 42v94Z" fill="#f0b428" stroke-width="6"/><path d="M62 62h26v26H62ZM112 62h26v26h-26ZM88 88h24v24H88ZM62 112h26v26H62ZM112 112h26v26h-26ZM88 138h24v24H88Z" fill="#e08a1e" stroke="none"/><path d="M22 22h34v156H22ZM144 22h34v156h-34Z" fill="#8a5a2b" stroke-width="6"/><ellipse cx="86" cy="88" rx="11" ry="15" fill="#fffaf0"/><ellipse cx="114" cy="88" rx="11" ry="15" fill="#fffaf0"/><circle cx="89" cy="91" r="5" fill="#221c15" stroke="none"/><circle cx="117" cy="91" r="5" fill="#221c15" stroke="none"/><path d="M46 104q10-10 20 0M46 118q10-8 20 0M154 104q-10-10-20 0M154 118q-10-8-20 0" stroke="#fffaf0" stroke-width="10"/><path d="M46 104q10-10 20 0M46 118q10-8 20 0M154 104q-10-10-20 0M154 118q-10-8-20 0"/>`);
 return{OBJETOS,MODOS,va,dura,plantea,recibe,tele,cierra,fin,movil,pie};
})();
