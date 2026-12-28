/* ================= LA ISLA DEL TURRÓN: las casillas en las que se elige, la nevada, la trampa y las de la fábrica =================
   Las reglas están en isla-motor.js (juntos, doble, nevada, trueque, cepo, cinta, maquina, y «pillado», que es caer en una trampa). Aquí, cómo se ven y se oyen.
   Solo pinta: lo sorteado llega decidido. A los móviles va paraMovil(), que no lleva lo que hay en cada caja, ni el dado de «doble o nada», ni dónde está la trampa.
   En isla-casillas.css el estado sin animación es el final de cada escena. */
const Casillas=(()=>{
 const I=IslaMotor,veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),cas=n=>n===1?'1 casilla':n+' casillas',M=I.MAQUINA;
 const TIT={juntos:'El trineo compartido',doble:'Doble o nada',nevada:'La nevada',trueque:'El trueque',cepo:'La trampa',cinta:'Cinta rápida',maquina:'Máquina de regalos',canon:'El cañón',marea:'La marea',teleferico:'El teleférico',alud:'El alud'};
 const LEY={juntos:`Eliges equipo y avanzáis ${I.JUNTOS} los dos`,doble:'Te plantas o tiras: par, repites avance; impar, vuelves atrás',nevada:'La ronda siguiente, un solo dado normal para todos',trueque:'Cambias tu próximo dado de premio con quien elijas',
  cepo:`Se esconde más adelante: el primero que caiga, atrás ${I.CEPO}`,cinta:'Te lleva a la siguiente casilla especial',maquina:`Tres cajas: avanza ${M.mas}, atrás ${-M.menos} o repite tirada`,
  canon:`Sales disparado: avanza de ${I.CANON[0]} a ${I.CANON[1]}`,marea:`Todos avanzan ${I.MAREA[0]}, menos quien va primero: atrás ${I.MAREA[1]}`,teleferico:`Te sube hasta quien va justo delante, de ${I.TELE[0]} a ${I.TELE[1]}`,alud:`Atrás ${I.ALUD} a todos los que van por delante`};
 const COL={juntos:'#b8432f',doble:'#24344d',nevada:'#5aa9c9',trueque:'#96651c',cepo:'#54632b',pillado:'#54632b',cinta:'#d9681d',maquina:'#a3346b',canon:'#3a4152',marea:'#1b7f96',teleferico:'#b3262e',alud:'#6f8fae'};
 const cepo='<path d="M-11-4Q-10 9 0 9T11-4L7.500 2 4-4 0 3-4-4-7.500 2Z" fill="#fff6dc" stroke-width="1.600"/><path d="M-4-9H4" fill="none" stroke-width="2.600"/><circle cy="-9" r="2.600" fill="#fff6dc" stroke="none"/>';
 const ICO={
  juntos:'<path d="M-9 3H8M-6 3v5M5 3v5M-11 8H9q4 0 3-5" fill="none" stroke-width="2.800"/><g fill="#fff6dc" stroke="none"><circle cx="-5" cy="-6" r="3.200"/><circle cx="3.500" cy="-6" r="3.200"/><path d="M-9 2a4 4 0 0 1 8 0ZM-.5 2a4 4 0 0 1 8 0Z"/></g>',
  doble:'<rect x="-11" y="-7" width="11" height="14" rx="3" fill="#fff6dc" stroke="none"/><g fill="#1b120c" stroke="none"><circle cx="-8" cy="-3.500" r="1.700"/><circle cx="-3" cy="3.500" r="1.700"/></g><path d="M4-5 11 5M11-5 4 5" fill="none" stroke-width="3"/>',
  nevada:'<path d="M0-11V11M-9.500-5.500 9.500 5.500M9.500-5.500-9.500 5.500M-3-9 0-6 3-9M-3 9 0 6 3 9" fill="none" stroke-width="2.600"/>',
  trueque:'<rect x="-11" y="-9" width="9" height="9" rx="2" fill="#f7bf2f" stroke="none"/><rect x="2" y="0" width="9" height="9" rx="2" fill="#cfd6dc" stroke="none"/><path d="M1-7q7-1 7 4M-1 7q-7 1-7-4" fill="none" stroke-width="2.600"/>',
  cepo,pillado:cepo,
  cinta:'<rect x="-11" y="2" width="22" height="7" rx="3.500" fill="none" stroke-width="2.600"/><path d="M-9-5h5M-3-9 3-4-3 1M4-9l6 5-6 5" fill="none" stroke-width="2.800"/>',
  maquina:'<rect x="-9" y="-2" width="18" height="11" rx="2" fill="#fff6dc" stroke="none"/><path d="M-6-2v-6H6v6" fill="none" stroke-width="2.800"/><path d="M-4 3.500H4" stroke="#a3346b" stroke-width="3"/><path d="M9 1h3v-5" fill="none" stroke-width="2.400"/>',
  canon:'<path d="M-9 3 5-7l5 6-14 9Z" fill="#fff6dc" stroke-width="1.600"/><circle cx="-4" cy="6" r="4.600" fill="#3a4152" stroke-width="2.600"/><path d="M8-10l1.500-2M12-6l2-1" stroke-width="2.200"/>',
  marea:'<path d="M-11 6q4-4 7.500 0t7.500 0 7 0" fill="none" stroke-width="2.800"/><path d="M-10 0Q-6-11 3-10q8 1 7 8-4-5-7-2-2 3 1 4Z" fill="#fff6dc" stroke-width="1.600"/>',
  teleferico:'<path d="M-11-6 11-11" fill="none" stroke-width="2.400"/><path d="M0-8.500V-3" stroke-width="2.400"/><path d="M-8-3H8V7q0 2-2 2H-6q-2 0-2-2Z" fill="#fff6dc" stroke="none"/><path d="M-5 0h4v4h-4ZM1 0h4v4H1Z" fill="#b3262e" stroke="none"/>',
  alud:'<circle cx="3" cy="2" r="7.500" fill="#fff6dc" stroke="none"/><path d="M0 0q3-3 6 0" stroke="#6f8fae" fill="none" stroke-width="2"/><path d="M-11-9l5 4M-11-2l4 2M-11 6l4-1" fill="none" stroke-width="2.600"/>'};
 const mia=t=>!!ICO[t],hayFabrica=n=>n>=80;
 const dado=v=>`<b class="cldd">${v}</b>`;

 /* ---- el letrero al caer: [nombre, qué pasa]. c: st.c; quien(id): {n,c} ---- */
 function letrero(c,s,quien){
  const yo=quien(I.actual(s)).n;return({
   juntos:[TIT.juntos,c.ops&&c.ops.length?`Hay sitio para dos: ${yo} elige con quién y avanzan ${I.JUNTOS} cada uno.`:`No hay nadie más: avanza ${cas(c.q)}.`],
   doble:[TIT.doble,`Puede plantarse o tirar un dado. Par: avanza otra vez lo de antes, ${cas(c.q||0)}. Impar: vuelve a donde empezó el turno.`],
   nevada:[TIT.nevada,'La ronda siguiente, todos tiran un solo dado normal. Los premios esperan.'],
   trueque:[TIT.trueque,c.ops?`${yo} elige con quién cambia el dado de premio de la próxima ronda.`:'Va a nevar y no hay dado que cambiar: avanza 1 casilla.'],
   cepo:[TIT.cepo,c.pon?`Queda escondida más adelante. El primero que caiga vuelve ${I.CEPO} casillas atrás. ¿Dónde está? No se dice.`:'No queda sitio para esconderla: avanza 1 casilla.'],
   pillado:['¡Una trampa!',`${c.de===I.actual(s)?'Era la suya':s.f.some(f=>f.id===c.de)?`La había puesto ${quien(c.de).n}`:'Estaba escondida aquí'}. Atrás ${cas(I.CEPO)}.`],
   cinta:[TIT.cinta,'Le lleva hasta la siguiente casilla especial.'],
   maquina:[TIT.maquina,`Tres cajas cerradas. En una, avanza ${M.mas}; en otra, atrás ${-M.menos}${c.cajas&&!c.cajas.includes('otra')?'':', y en otra, repite tirada'}.`],
   canon:[TIT.canon,`¡Fuego! ${yo} sale volando y avanza ${cas(c.q||0)}.`],
   teleferico:[TIT.teleferico,c.con?`Sube ${cas(c.q||0)}, en busca de ${quien(c.con).n}.`:`Va en cabeza: solo sube ${cas(c.q||0)}.`],
   marea:[TIT.marea,(c.l||[]).length?`Todos avanzan ${I.MAREA[0]}, menos quien va primero: ${(c.l||[]).map(i=>quien(i).n).join(' y ')}, atrás ${I.MAREA[1]}.`:`Vais todos a la par: avanzáis ${I.MAREA[0]}.`],
   alud:[TIT.alud,(c.l||[])[0]===I.actual(s)?`No hay nadie delante, así que le cae encima: atrás ${cas(I.ALUD)}.`:`Se lleva atrás ${cas(I.ALUD)} a quien va por delante: ${(c.l||[]).map(i=>quien(i).n).join(', ').replace(/, ([^,]*)$/,' y $1')}.`]}[c.t]||['',''])}
 /* al caer siempre se lee qué pasa cuando no es evidente; en las que se elige lo explica la pantalla siguiente */
 const siempre=c=>['canon','marea','teleferico','alud'].includes(c.t)||c.t==='pillado'||c.t==='nevada'||['trueque','cepo','juntos'].includes(c.t)&&!c.ops&&!c.pon;

 /* ---- elegir, en la tele. x: {yo, tira, op:[{id,n,c,cara}], cuenta} ---- */
 const caja=(i,k='',c='')=>`<div class="clca c${i} ${c}" style="--i:${i}"><i class="lo"></i><i class="cu"></i><i class="tp"></i><b>${i+1}</b>${k?`<strong>${k}</strong>`:''}</div>`;
 const QUE={mas:'+'+M.mas,menos:'−'+-M.menos,otra:'Repite'};
 const PREG={juntos:'¿A quién sube al trineo?',trueque:'¿Con quién cambia el dado de premio?',doble:'¿Se planta o tira?',maquina:'¿Qué caja abre?'};
 function elige(c,x){
  const gente=()=>`<div class="clge">${x.op.map((o,i)=>`<div style="--c:${o.c};--i:${i}">${o.cara}<b>${esc(o.n)}</b></div>`).join('')}</div>`;
  const cu=c.t==='juntos'?`<div class="cltr"><div class="pa">${x.yo.cara}<u>?</u></div>${trineo()}</div>${gente()}<p>Los dos avanzan ${I.JUNTOS}.</p>`
   :c.t==='trueque'?gente()+'<p>Vale para la próxima ronda, salga el que salga.</p>'
   :c.t==='doble'?`<div class="cldo"><div><b>Par</b><span>avanza ${c.q}</span></div><div class="no"><b>Impar</b><span>${c.ini?`vuelve a la casilla ${c.ini}`:'vuelve a la salida'}</span></div></div>`
   :`<div class="clmaq">${maquina()}<div class="clcs">${veces(3,i=>caja(i))}</div></div><p>Avanza ${M.mas}, atrás ${-M.menos}${c.cajas.includes('otra')?' o repite tirada':''}.</p>`;
  return `<div class="iscar ancho clel cl-${c.t}"><h2>${PREG[c.t]}</h2>${cu}<p>${x.tira?`Lo elige <b>${esc(x.tira)}</b> en su móvil.`:'No hay nadie para elegir.'}</p>${x.cuenta}</div>`}
 const trineo=()=>'<svg class="cltn" viewBox="0 0 240 96" aria-hidden="true"><g stroke="#1b120c" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round"><path d="M34 88h166q30 0 30-26 0-12-11-12-9 0-9 8" fill="none" stroke-width="11"/><path d="M34 88h166q30 0 30-26 0-12-11-12-9 0-9 8" fill="none" stroke="#f0b428" stroke-width="4.500"/><path d="M66 66v20M172 66v20" fill="none" stroke-width="8"/><path d="M16 6q26-6 34 8 6 24 34 24h122q4 32-28 32H54Q22 70 16 6Z" fill="#c8281c"/><path d="M30 26q8 32 34 34h112q14 0 20-10" fill="none" stroke="#8f1a11" stroke-width="5"/><path d="M16 6q26-6 34 8 6 24 34 24h122" fill="none" stroke="#f0b428" stroke-width="5"/><path d="M24 16q4 20 14 30" fill="none" stroke="#ff8d7c" stroke-width="4.500"/><circle cx="122" cy="54" r="6" fill="#f0b428" stroke-width="3.500"/></g></svg>';
 /* la máquina: las cajas salen por su cinta */
 const maquina=()=>'<svg class="clmq" viewBox="0 0 480 210" aria-hidden="true"><g stroke="#1b120c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M364 46V18h34v28" fill="#7d858c"/><path d="M356 18h50" stroke-width="10"/><path d="M118 46 96 8h92l-22 38Z" fill="#f0b428"/><path d="M106 24h72" stroke="#a87206" stroke-width="4"/><rect x="44" y="44" width="392" height="128" rx="24" fill="#a3346b"/><path d="M62 74q2-14 18-14h210" fill="none" stroke="#e58ab4" stroke-width="6"/><rect x="72" y="88" width="336" height="84" rx="14" fill="#3a1630"/><g fill="#f0b428" stroke-width="3"><circle cx="58" cy="152" r="5"/><circle cx="422" cy="152" r="5"/><circle cx="422" cy="66" r="5"/></g><g stroke-width="4"><circle class="lz" cx="322" cy="67" r="9" fill="#8bd450"/><circle class="lz l2" cx="350" cy="67" r="9" fill="#ffd75e"/><circle class="lz l3" cx="378" cy="67" r="9" fill="#ff6a5a"/></g><path d="M436 100h22V68" fill="none" stroke-width="9"/><circle cx="458" cy="62" r="11" fill="#c8281c"/><rect x="10" y="168" width="460" height="32" rx="16" fill="#574a37"/><path class="cn" d="M30 184h420" fill="none" stroke="#f0b428" stroke-width="7" stroke-dasharray="16 20"/></g></svg>';
 /* lo que sale */
 function elegido(c,x){
  if(c.t==='trueque')return `<div class="iscar clel cl-trueque"><h2>¡Trato hecho!</h2><div class="cltq"><div>${x.yo.cara}</div><i>⇄</i><div>${x.con.cara}</div></div><p>En la próxima ronda, ${esc(x.yo.n)} y ${esc(x.con.n)} cambian su dado de premio.</p></div>`;
  if(c.t==='doble'){const par=!(c.d%2);return `<div class="iscar clel cl-doble ${par?'si':'no'}"><div class="isti">${IslaFx.cubo(c.d,6,'',0)}</div><h2 class="clre">${par?`¡Par! Avanza ${c.q}`:c.ini?`Impar: a la casilla ${c.ini}`:'Impar: a la salida'}</h2></div>`}
  const k=c.cajas[+c.el];return `<div class="iscar clel cl-maquina ya k-${k}"><div class="clcs">${c.cajas.map((q,i)=>caja(i,QUE[q],i===+c.el?'clsi':'clno')).join('')}</div><h2 class="clre">${{mas:`¡Avanza ${M.mas}!`,menos:`Carbón: atrás ${-M.menos}`,otra:'¡Tira otra vez!'}[k]}</h2></div>`}

 /* ---- la nieve sobre el mapa, mientras dure ---- */
 function nieve(si){
  const m=document.querySelector('.ismar');if(!m)return;let e=document.getElementById('clni');if(!si){if(e)e.remove();return}if(e&&e.parentNode===m)return;if(e)e.remove();
  e=document.createElement('div');e.id='clni';e.setAttribute('aria-hidden','true');e.innerHTML=veces(70,i=>`<i style="left:${(i*37+11)%100}%;--t:${(4.5+i*7%5).toFixed(1)}s;--d:-${(i*1.37%9).toFixed(1)}s;--z:${(.7+i*3%7*.2).toFixed(2)};--x:${(i%2?1:-1)*(2+i%4)}em"></i>`);m.append(e)}

 /* ---- cómo suena. Devuelve si es cosa de aquí ---- */
 function suena(p,s){
  const c=s.c||{};if(!mia(c.t))return false;
  if(p==='casilla'){({juntos:()=>[784,988,784,988,1175].forEach((f,i)=>tone(f,.09,'square',.05,i*.11)),doble:()=>drumroll(.8),nevada:()=>{hit(0,.5,1.3,3800);[1568,1319,1175,988].forEach((f,i)=>tone(f,.4,'sine',.12,.1+i*.2))},
    trueque:()=>{tone(523,.15,'triangle',.18);tone(784,.15,'triangle',.18,.12);tone(523,.2,'triangle',.18,.24)},cepo:()=>[330,294,330,262].forEach((f,i)=>tone(f,.13,'triangle',.18,i*.17)),pillado:()=>{hit(0,.9,.12,2600);tone(196,.4,'sawtooth',.13,.1);tone(147,.5,'sawtooth',.13,.3)},
    cinta:()=>{for(let i=0;i<8;i++)hit(i*.1,.25,.05,700+i*160)},maquina:()=>{for(let i=0;i<6;i++)hit(i*.14,.35,.07,i%2?420:900);tone(1047,.35,'triangle',.18,.9)},
    canon:()=>{for(let i=0;i<6;i++)hit(i*.12,.18,.05,3200);hit(.9,1,.5,240);tone(70,.6,'sine',.35,.9)},marea:()=>{hit(0,.5,1.2,700);hit(.5,.7,1,1400)},teleferico:()=>[392,494,587,784].forEach((f,i)=>tone(f,.22,'triangle',.15,i*.2)),alud:()=>{hit(0,.6,1.3,180);tone(62,1.2,'sawtooth',.14);hit(.7,.8,.6,500)}}[c.t])();return true}
  if(p==='elige'){ding();return true}
  if(p==='eligefin'){if(c.t==='trueque')fanfare();
   if(c.t==='maquina'){const k=c.cajas[+c.el];drumroll(.6);setTimeout(()=>k==='menos'?buzz():fanfare(),700)}
   if(c.t==='doble'){if(!matchMedia('(prefers-reduced-motion:reduce)').matches)IslaFx.suenaDado();setTimeout(()=>c.d%2?buzz():fanfare(),matchMedia('(prefers-reduced-motion:reduce)').matches?100:IslaFx.DADO_MS+100)}return true}
  return false}

 /* ================= MÓVIL ================= */
 /* lo justo: nada de lo que hay en las cajas, ni del dado, ni de la trampa */
 function paraMovil(s,quien){
  const c=s.c||{};if(s.paso==='elige')return{el:{t:c.t,op:I.esFicha(c)?c.ops.map(i=>[quien(i).n,quien(i).c]):[],q:c.q||0,ini:c.ini||0,o:c.cajas?+c.cajas.includes('otra'):0}};
  if(s.paso==='eligefin')return{el:{t:c.t,k:c.t==='maquina'?c.cajas[+c.el]:c.t==='doble'?c.d%2?'no':'si':'',con:c.t==='trueque'?c.el:''}};return{}}
 const bot=(i,t,c='',x='')=>`<button class="btn big ${c}" ${x} data-m="isla" data-a="el${i}">${t}</button>`;
 function movil(e){
  const g=()=>e.op.map(([n,c],i)=>bot(i,esc(n),'',`style="background:${esc(c)}"`)).join('');
  if(e.t==='juntos')return `<h2>¿A quién subes al trineo?</h2><p>Avanzáis ${I.JUNTOS} los dos.</p><div class="isap">${g()}</div>`;
  if(e.t==='trueque')return `<h2>¿Con quién cambias?</h2><p>Tu dado de premio de la próxima ronda, por el suyo.</p><div class="isap">${g()}</div>`;
  if(e.t==='doble')return `<h2>¿Doble o nada?</h2><p>Con par, avanzas ${e.q}. Con impar, ${e.ini?`vuelves a la casilla ${e.ini}`:'vuelves a la salida'}.</p><div class="isap">${bot(1,'Tirar el dado','red')}${bot(0,'Me planto')}</div>`;
  return `<h2>Elige una caja</h2><p>Avanza ${M.mas}, atrás ${-M.menos}${e.o?' o repite tirada':''}.</p><div class="clmv">${veces(3,i=>`<button data-m="isla" data-a="el${i}" aria-label="Caja ${i+1}">${caja(i)}</button>`)}</div>`}
 /* [título, frase, pose] de quien mira, o de cuando ya se sabe */
 function espera(e,p,mio){
  if(p==='elige')return[{juntos:'¿Quién sube al trineo?',trueque:'¿Con quién se cambia?',doble:'¿Doble o nada?',maquina:'¿Qué caja será?'}[e.t],mio?'Ayuda a elegir.':'Mira la tele.',4];
  if(e.t==='trueque')return['¡Trato hecho!','Se cambian el dado de premio.',7];
  /* el resultado, en la tele: que el móvil no lo diga antes */
  return e.t==='doble'?['Rueda el dado…','Mira la tele.',4]:['Se abre la caja…','Mira la tele.',4]}

 /* ================= TUTORIAL ================= */
 const tuto={
  juntos:x=>`<div class="clts">${trineo()}<div class="tfi">${x.caras[0]}</div><div class="tfj">${x.caras[1%x.caras.length]}</div></div>`,
  doble:x=>`<div class="d1">${x.dado(4)}</div><i class="ap clap">¿Par o impar?</i>`,
  nevada:x=>`<div class="d2 cln1">${x.dado(3)}</div>${veces(9,i=>`<s class="clco" style="left:${8+i*11}%;--d2:${i*.23%1}s"></s>`)}`,
  trueque:x=>`<div class="clt1">${x.dados(0)}</div><div class="clt2">${x.dados(1)}</div>`,
  cepo:x=>`<svg class="clce" viewBox="-14 -10 28 20" aria-hidden="true"><g stroke="#1b120c" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${cepo}</g></svg><div class="tfi">${x.caras[0]}</div>`,
  cinta:x=>`<div class="clba"></div><div class="tfi">${x.caras[0]}</div>`,
  maquina:()=>`<div class="clmaq">${maquina()}<div class="clcs">${veces(3,i=>caja(i))}</div></div>`};
 /* cuáles pueden salir con n casillas: cada isla, las suyas */
 const caben=n=>t=>{const v=I.PROPIAS.findIndex(l=>l.includes(t));return v<0||v<Math.round(n/40)&&(v!==1||Casillas.hay.fab)};
 return{hay:{fab:false}/* lo pone isla.js */,TIT,LEY,COL,ICO,mia,caben,hayFabrica,FAB:['cinta','maquina'],letrero,siempre,elige,elegido,nieve,suena,paraMovil,movil,espera,tuto}
})();
