/* El cuñado sabelotodo: piezas comunes (dibujos, mapa, sonido) */
const S={muted:false};
const $=id=>document.getElementById(id);
/* iPhone con iOS 15.0-15.3 y navegadores viejos: no tienen <dialog>. Este apaño abre, cierra y avisa igual */
if(!('showModal' in document.createElement('dialog'))){
 const P=window.HTMLUnknownElement.prototype;Object.defineProperty(P,'open',{configurable:true,get(){return this.hasAttribute('open')}});
 P.show=P.showModal=function(){this.setAttribute('open','');this.setAttribute('role','dialog');this.setAttribute('aria-modal','true')};
 P.close=function(){if(!this.open)return;this.removeAttribute('open');const e=new Event('close');this.dispatchEvent(e);if(typeof this.onclose==='function')this.onclose(e)};
 const e=document.createElement('style');e.textContent='dialog{display:block;position:fixed;z-index:9999;top:50%;left:50%;transform:translate(-50%,-50%);max-height:94vh;overflow:auto;box-shadow:0 0 0 200vmax #1a120bcc}dialog:not([open]){display:none!important}';document.head.prepend(e)}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('es-ES');
let toastT;
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2200)}

let ac;
/* salida común: un volumen para la música y otro para los efectos, y un tope suave que evita la saturación */
const fuerza=v=>v===undefined?1:(v/.8)**2;
function maestro(a){
 const m=a.createGain(),e=a.createGain(),p=a.createGain(),w=a.createWaveShaper(),dulce=a.createBiquadFilter(),c=new Float32Array(4097);
 for(let i=0;i<c.length;i++){const x=(i-2048)/1024,y=Math.abs(x);c[i]=Math.sign(x)*(y<.6?y:.6+.33*Math.tanh((y-.6)/.33))}
 w.curve=c;p.gain.value=.5;m.gain.value=fuerza(S.vm);e.gain.value=fuerza(S.ve);m.connect(p);dulce.type='lowpass';dulce.frequency.value=3200;dulce.Q.value=.5;e.connect(dulce);dulce.connect(p);p.connect(w);w.connect(a.destination);
 a.musica=m;a.efectos=e;a.tope=w;return{musica:m,efectos:e}}
function A(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();maestro(ac)}if(ac.state!=='running'&&ac.state!=='closed'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{})}return ac}catch(e){return null}}
/* los efectos se afinan con el acorde que esté tocando la banda */
const afinado=(f,at)=>{try{return Banda.afina(f,at)}catch(e){return f}};
function tone(f,d,type,vol,at){const a=A();if(!a||S.muted)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=type||'triangle';o.frequency.value=afinado(f,at);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.2,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.efectos);o.onended=()=>g.disconnect();o.start(t);o.stop(t+d+.05)}
let nbuf;
/* con un golpe gordo tiembla también la escena 3D; y nunca suenan dos iguales */
function hit(at,vol,len,freq){if(!at&&vol>=.5&&freq&&freq<=950&&typeof Escena3D!=='undefined')Escena3D.golpe(vol);const a=A();if(!a||S.muted)return;if(!nbuf){nbuf=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const t=a.currentTime+at,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf;s.loop=true;f.type='bandpass';f.frequency.value=(freq||1800)*(.95+Math.random()*.1);f.Q.value=.8;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+(len||.08));s.connect(f).connect(g).connect(a.efectos);s.onended=()=>{f.disconnect();g.disconnect()};s.start(t,Math.random()*.5);s.stop(t+(len||.08)+.02)}
/* si sonidos.js está y ha bajado la grabación, suena ella; si no, el generado */
const grabado=(n,o)=>!!(window.Sonidos&&Sonidos.suena(n,o));
function drumroll(sec){if(grabado('redoble',{seg:sec}))return;for(let t=0;t<sec;t+=.045)hit(t,.12+.5*(t/sec),.07,1500);hit(sec,.9,1.2,3500);tone(98,.5,'sine',.5,sec)}
function fanfare(){if(grabado('bien'))return;[523,659,784,1047].forEach((f,i)=>{tone(f*2,.3,'sine',.05,i*.13);tone(f,.4,'triangle',.18,i*.13)});tone(1047,1,'triangle',.22,.55);tone(1319,1,'triangle',.15,.55)}
const ding=()=>{if(grabado('campana'))return;tone(1319,.25,'triangle',.25);tone(1760,.5,'triangle',.2,.1)};
const tick=()=>tone(880,.09,'triangle',.14);
const buzz=()=>{if(grabado('fallo'))return;let r=0;try{r=Banda.raiz()}catch(e){}r=r||140;tone(r,.7,'sawtooth',.25);tone(r*1.05,.7,'sawtooth',.2)};

const cv=$('fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function confetti(n){cv.width=innerWidth;cv.height=innerHeight;const cols=['#f3ead2','#e0d2ae','#a8261c','#221c15','#cbbb92','#28506e'];for(let i=0;i<(n||260);i++)parts.push({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.6,vx:(Math.random()-.5)*6,vy:2+Math.random()*5,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,w:8+Math.random()*10,h:5+Math.random()*7,c:cols[i%cols.length]});if(!raf)raf=requestAnimationFrame(step)}
function step(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.y<cv.height+30);for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.r+=p.vr;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore()}raf=parts.length?requestAnimationFrame(step):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}

/* ---- mapa (Mercator con nombres y zoom) ---- */
const MAPS={},MW=1000,MKK=MW/(2*Math.PI),VB0=[0,150,1000,560];
const proj=(lon,lat)=>{lat=Math.max(-85,Math.min(85,lat));return [MW/2+lon*Math.PI/180*MKK,MW/2-MKK*Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))]};
const unproj=(x,y)=>[((x-MW/2)/MKK*180/Math.PI+540)%360-180,(2*Math.atan(Math.exp((MW/2-y)/MKK))-Math.PI/2)*180/Math.PI];
/* ---- recortes y grabados ---- */
const CORONA='<svg viewBox="0 0 60 44" width="1em" height=".74em"><path d="M5 38 2 9l15 12L30 3l13 18L58 9l-3 29Z" fill="#d3a03c" stroke="#221c15" stroke-width="4" stroke-linejoin="round"/><path d="M8 32h44" stroke="#221c15" stroke-width="3"/></svg>';
const hoy=()=>new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
/* título de anónimo: cada letra, un recorte distinto */
function cut(s){let n=0;return `<span class="anon" role="text" aria-label="${esc(s)}">${String(s).split(' ').map(w=>`<span class="pal" aria-hidden="true">${[...w].map(l=>{const k=(n*5+l.charCodeAt(0))%8;n++;return `<i class="l${k}" style="--g:${((n*37)%13-6)}deg;--d:${n*45}ms">${esc(l)}</i>`}).join('')}</span>`).join(' ')}</span>`}
(function(){const d=document.createElement('div');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';d.innerHTML='<svg width="0" height="0" aria-hidden="true"><defs><pattern id="ht" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r="1.45" fill="#221c15"/></pattern><pattern id="hl" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r=".8" fill="#221c15"/></pattern><pattern id="ry" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 2h4" stroke="#221c15" stroke-width="1.3"/></pattern></defs></svg>';document.body.appendChild(d)})();
/* la familia: el cuñado, la abuela, el rey mago y la prima pequeña */
const PAPEL='#f3ead2',TINTA='#221c15';
function cara(k){
 const base=`<path d="M-80 132C-80 84-44 70-16 66L16 66C44 70 80 84 80 132Z" fill="${[TINTA,'url(#ry)',PAPEL,'#a8261c'][k]}" stroke="${TINTA}" stroke-width="3.5"/><path d="M-17 40v28q17 14 34 0V40Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/><path d="M-17 52q17 16 34 2v14q-17 14-34 0Z" fill="url(#ht)"/><path d="M-42-20C-45 30-24 59 0 59S45 30 42-20C40-62-40-62-42-20Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.5"/><path d="M41-20C45 30 24 58 2 58 24 40 32 10 25-44 34-40 40-32 41-20Z" fill="url(#ht)"/>`;
 const ojos='<g fill="#221c15"><ellipse cx="-17" cy="-3" rx="4" ry="5.5"/><ellipse cx="17" cy="-3" rx="4" ry="5.5"/></g>',nariz='<path d="M1-4q8 14 1 18-6 2-8-2" fill="none" stroke="#221c15" stroke-width="3" stroke-linecap="round"/>',cejas='<path d="M-27-14q9-8 18-2M9-16q9-6 18 2" fill="none" stroke="#221c15" stroke-width="4.5" stroke-linecap="round"/>';
 const acebo=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"><path d="M0 0q-8-13-20-10 0-8-12-8 6 9 0 16 10 2 13 9 8-7 19-7Z" fill="#50612f"/><path d="M0 0q8-13 20-10 0-8 12-8-6 9 0 16-10 2-13 9-8-7-19-7Z" fill="#50612f"/><circle cx="-5" cy="3" r="5.500" fill="#a8261d"/><circle cx="6" cy="3" r="5.500" fill="#a8261d"/><circle cx="0" cy="-5" r="5.500" fill="#a8261d"/></g>`;
 const ex=[
  /* el cuñado: gorro, gafas y bigote */
  `<path d="M-43-34C-44-88 6-112 48-86 70-72 74-46 66-26 58-48 48-56 36-58 42-50 44-42 43-34Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3.500" stroke-linejoin="round"/><path d="M20-82q22 4 30 26" fill="none" stroke="${TINTA}" stroke-width="2.500"/><rect x="-51" y="-46" width="102" height="21" rx="10" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><circle cx="66" cy="-20" r="12" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><path d="M-29-12q9-3 19 1M9-18q10-8 20-1" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"/>${ojos+nariz}<g fill="none" stroke="${TINTA}" stroke-width="3.500"><rect x="-32" y="-13" width="27" height="20" rx="5"/><rect x="5" y="-13" width="27" height="20" rx="5"/><path d="M-5-5h10M-32-6l-10-3M32-6l10-3"/></g><path d="M0 22q-13-8-25 5 3 9 13 6 8-1 12-6 4 5 12 6 10 3 13-6-12-13-25-5Z" fill="${TINTA}"/><path d="M-8 40q12 6 20-4" fill="none" stroke="${TINTA}" stroke-width="3.500" stroke-linecap="round"/><path d="M0 78l-26-12v26ZM0 78l26-12v26Z" fill="#a8261c" stroke="${PAPEL}" stroke-width="2"/>`,
  /* la abuela: moño, gafas redondas y collar de perlas */
  `<circle cx="0" cy="-78" r="22" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><path d="M-14-84q14-12 28 0M-16-74q16-10 32 0" fill="none" stroke="${TINTA}" stroke-width="2"/><path d="M-46 14C-60-40-40-66 0-66S60-40 46 14Q38-26 14-38 0-30-14-38-38-26-46 14Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-42-18q6-26 26-36M42-18q-6-26-26-36M-30-34q8-12 20-18M30-34q-8-12-20-18" fill="none" stroke="${TINTA}" stroke-width="2"/>${acebo(24,-62,.9)}<g fill="none" stroke="${TINTA}" stroke-width="3.500"><circle cx="-17" cy="-2" r="13"/><circle cx="17" cy="-2" r="13"/><path d="M-4-4q4-3 8 0M-30-4l-12-4M30-4l12-4"/></g><g fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"><path d="M-23 0q6-7 12 0M11 0q6-7 12 0"/><path d="M-26-20q8-5 16-1M10-21q8-4 16 1" stroke-width="2.500"/></g><path d="M1 6q6 8 0 11-5 1-7-2" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/><circle cx="-28" cy="20" r="7" fill="url(#ht)"/><circle cx="28" cy="20" r="7" fill="url(#ht)"/><path d="M-16 29q16 14 32 0" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/><path d="M-80 132C-78 88-50 72-20 68L0 100 20 68C50 72 78 88 80 132Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3.500"/><g fill="${PAPEL}" stroke="${TINTA}" stroke-width="2">${[-24,-16,-8,0,8,16,24].map(x=>`<circle cx="${x}" cy="${88-x*x/34}" r="5"/>`).join('')}</g>`,
  /* el rey mago: corona, barba y capa de armiño */
  `<path d="M-80 132C-80 84-44 70-16 66L16 66C44 70 80 84 80 132Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3.500"/><path d="M-58 92Q0 56 58 92L46 122Q0 92-46 122Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><g fill="${TINTA}"><path d="M-40 98l4 9-7-1ZM40 98l-4 9 7-1Z"/></g><path d="M-44 0C-52 54-24 92 0 92S52 54 44 0Q32 20 0 17-32 20-44 0Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><path d="M-32 34q6 26 22 42M32 34q-6 26-22 42M-14 46q2 22 10 34M14 46q-2 22-10 34" stroke="${TINTA}" stroke-width="2.500" fill="none"/><path d="M0 22q-14-6-24 6 14 8 24 0 10 8 24 0-10-12-24-6Z" fill="${TINTA}"/><path d="M-10 38q10 8 20 0Z" fill="#a8261c" stroke="${TINTA}" stroke-width="2.500"/><path d="M-46-34L-54-86-28-62 0-104 28-62 54-86 46-34Q0-20-46-34Z" fill="#d3a03c" stroke="${TINTA}" stroke-width="3.500" stroke-linejoin="round"/><g fill="${PAPEL}" stroke="${TINTA}" stroke-width="2.500"><circle cx="-54" cy="-88" r="6"/><circle cx="0" cy="-104" r="7"/><circle cx="54" cy="-88" r="6"/></g><path d="M-45-46Q0-30 45-46L44-30Q0-16-44-30Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3"/><g fill="${PAPEL}"><circle cx="-26" cy="-32" r="3.500"/><circle cx="0" cy="-28" r="4.500"/><circle cx="26" cy="-32" r="3.500"/></g><ellipse cx="-17" cy="-2" rx="4" ry="5.500" fill="${TINTA}"/><ellipse cx="17" cy="-2" rx="4" ry="5.500" fill="${TINTA}"/><path d="M-27-13q9-6 18 0M9-13q9-6 18 0" fill="none" stroke="${TINTA}" stroke-width="4.500" stroke-linecap="round"/><path d="M1-2q8 11 0 15-6 2-8-2" fill="none" stroke="${TINTA}" stroke-width="3"/>`,
  /* la prima pequeña: gorro de lana, trenzas, pecas y un diente de menos */
  `<g fill="#6b4a1d" stroke="${TINTA}" stroke-width="3.500"><path d="M-42-14q-16 8-12 24-10 10 0 22-6 12 4 20l12-4q4-10-2-18 8-10 0-20 6-10 6-20Z"/><path d="M42-14q16 8 12 24 10 10 0 22 6 12-4 20l-12-4q-4-10 2-18-8-10 0-20-6-10-6-20Z"/></g><path d="M-54 50h16M38 50h16" stroke="#a8261c" stroke-width="7"/><path d="M-40-26Q-20-8 0-28 20-8 40-26V-40H-40Z" fill="#6b4a1d" stroke="${TINTA}" stroke-width="3"/><path d="M-46-36C-48-96 48-96 46-36Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3.500"/><path d="M-40-58l10-9 10 9 10-9 10 9 10-9 10 9 10-9 10 9" fill="none" stroke="${PAPEL}" stroke-width="4"/><rect x="-52" y="-46" width="104" height="18" rx="8" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><path d="M-36-45v16M-22-45v16M-8-45v16M8-45v16M22-45v16M36-45v16" stroke="${TINTA}" stroke-width="2"/><circle cx="0" cy="-88" r="15" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><g fill="${TINTA}"><ellipse cx="-17" cy="0" rx="5.500" ry="7.500"/><ellipse cx="17" cy="0" rx="5.500" ry="7.500"/></g><g fill="${PAPEL}"><circle cx="-15" cy="-3" r="2"/><circle cx="19" cy="-3" r="2"/></g><path d="M-4 12q5 4 9-1" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/><g fill="${TINTA}"><circle cx="-27" cy="13" r="1.600"/><circle cx="-21" cy="16" r="1.600"/><circle cx="-29" cy="19" r="1.600"/><circle cx="27" cy="13" r="1.600"/><circle cx="21" cy="16" r="1.600"/><circle cx="29" cy="19" r="1.600"/></g><path d="M-20 25q20 7 40 0-4 21-20 21t-20-21Z" fill="${TINTA}"/><path d="M-16 27q16 5 32 0l-2 7h-28Z" fill="${PAPEL}"/><path d="M1 28h8v7H1Z" fill="${TINTA}"/><path d="M-34 62q34 24 68 0l8 16q-42 26-84 0Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/><path d="M14 84l24-4 8 44-26 6Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/><path d="M-20 74v12M0 78v12M34 92l-16 3M37 106l-15 3" stroke="#a8261c" stroke-width="5"/>`][k];
 return base+ex}
/* la familia, desde @1 y por orden: el único sitio donde van los nombres. Si en este navegador se han corregido a mano o con el enlace, mandan esos.
   Para sumar a alguien: su nombre al final, su línea en HECHOS (retrato.js), su dibujo img/corto/gN.webp y el número de sw-cara.js y mision-sw.js */
const NOMBRES=['Iaio Alfonso','Iaia Gloria','Liam','Joel','Aileen','Gerardo','Elena','Ada','Noah','Abril','Isra','María','Diego','Aitana','Arantxa','Alfonso','Iaia Mari','Iaio Gerardo','Ignacio','Ares','Estela','Nacho','Carmen','Blanca','Borja','Rosa','Vicent','Manolo','Mari','Laia','Rosita','Jacinto','Spot','Jose'];
/* cuántos caben en una sala, y cuántos en un equipo que comparte móvil */
const AFORO=NOMBRES.length,POREQUIPO=12;
function leeFamilia(){let o=null;try{o=JSON.parse(localStorage.getItem('calo-familia'))}catch(e){}if(!(o&&typeof o==='object'&&o.fijo))o={fijo:1,hasta:0};
 /* hasta: cuántos personajes había al guardarse (16 si no lo dice). Los llegados después entran con su nombre; un hueco de los de antes es que lo quitaron */
 for(let i=o.hasta??16;i<AFORO;i++)if(!o['@'+(i+1)]&&!yaEsta(Object.values(o),NOMBRES[i]))o['@'+(i+1)]=NOMBRES[i];
 o.hasta=AFORO;return o}
const yaEsta=(l,n)=>l.some(x=>String(x).toLowerCase()===n.toLowerCase());
/* los nombres del enlace privado #familia=…: separados por comas, en el orden de los personajes, en base64url. Los de antes traen 16: el resto sale de aquí */
function nombresDeEnlace(b){
 const l=new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))).split(',').map(x=>x.trim().slice(0,14));
 if(l.length<16||l.length>AFORO||l.filter(Boolean).length<2)throw 0;return l.concat(NOMBRES.slice(l.length).map(n=>yaEsta(l,n)?'':n))}
/* ================= BUSCADOR de personas: encima de cualquier galería =================
   Filtro.caja('clave') va justo antes de la lista, y la página se pinta con Filtro.pon(sitio,html) en vez de innerHTML.
   Al repintar no se toca la casilla (en un móvil se cerraría el teclado): solo cambia lo de alrededor.
   Lo que lleva la clase «mas» (otra persona) se ve siempre. Al tocar a alguien, la búsqueda se vacía para la siguiente. */
const Filtro=(()=>{
 const val={},llano=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const caja=k=>`<div class="filtro" data-f="${k}"><input id="fil-${k}" type="search" maxlength="20" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Busca un nombre" aria-label="Busca un nombre"><p role="status"></p></div>`;
 const nombre=e=>llano([...e.querySelectorAll('span,b')].map(x=>x.textContent.trim()).find(Boolean));
 const lista=f=>f.nextElementSibling,vistos=f=>[...lista(f).children].filter(e=>!e.hidden&&!e.classList.contains('mas'));
 function mira(f){
  const i=f.querySelector('input'),l=lista(f),v=val[f.dataset.f]||'',q=llano(v).split(/\s+/).filter(Boolean);if(i.value!==v)i.value=v;if(!l)return;
  for(const e of l.children){const n=' '+nombre(e);e.hidden=!e.classList.contains('mas')&&!q.every(x=>n.includes(' '+x))}
  l.classList.toggle('filtrando',!!q.length);const t=vistos(f).length?'':'No hay nadie con ese nombre.'+(l.querySelector('.mas')?' Toca «Otra persona».':''),p=f.querySelector('p');if(p.textContent!==t)p.textContent=t}
 const aplica=e=>e.querySelectorAll('.filtro:not([hidden])').forEach(mira),camino=(x,r)=>{const l=[];for(;x!==r;x=x.parentNode)l.push(x);return l};
 function pon(e,h){
  if(!h.includes('class="filtro"')){e.innerHTML=h;return}
  const t=document.createElement('template');t.innerHTML=h;const v=e.querySelector('.filtro'),n=t.content.querySelector('.filtro'),igual=v&&v.dataset.f===n.dataset.f;
  if(!igual)val[n.dataset.f]='';const a=igual?camino(v,e):[],b=camino(n,t.content);
  if(!igual||a.length!==b.length||a.some((x,i)=>x.tagName!==b[i].tagName)){e.innerHTML=h;aplica(e);return}
  a.forEach((x,i)=>{const y=b[i],p=x.parentNode,l=[...y.parentNode.childNodes],k=l.indexOf(y);[...p.childNodes].forEach(z=>z!==x&&z.remove());x.before(...l.slice(0,k));x.after(...l.slice(k+1));
   if(i){[...x.attributes].forEach(o=>y.hasAttribute(o.name)||x.removeAttribute(o.name));[...y.attributes].forEach(o=>x.setAttribute(o.name,o.value))}});
  aplica(e)}
 const de=e=>e.target.closest&&e.target.closest('.filtro');
 document.addEventListener('input',e=>{const f=de(e);if(f){val[f.dataset.f]=e.target.value;mira(f)}});
 /* las teclas de la casilla no llegan a la página: en la tele, espacio e Intro son el botón principal */
 addEventListener('keydown',e=>{const f=de(e);if(!f)return;e.stopPropagation();
  if(e.key==='Escape'&&val[f.dataset.f]){e.preventDefault();val[f.dataset.f]='';mira(f)}
  if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();const l=val[f.dataset.f]?vistos(f):[],b=l.length===1&&(l[0].matches('button')?l[0]:l[0].querySelector('button'));if(b)b.click();else e.target.blur()},true);
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.filtro+* button:not([data-queda])'),f=b&&b.closest('.filtro+*').previousElementSibling;if(!f||!val[f.dataset.f])return;val[f.dataset.f]='';setTimeout(()=>aplica(document))},true);
 const s=document.createElement('style');s.textContent=`.filtro.filtro{margin:.3em 0 .5em;padding:0}.filtro.filtro input{display:block;box-sizing:border-box;width:100%;max-width:none;min-height:48px;margin:0;padding:.25em .7em;border:3px solid #1b120c;border-radius:14px;background:#fffdf2;color:#1b120c;text-align:left;font:800 20px/1.2 Vollkorn,Georgia,serif;-webkit-appearance:none;appearance:none}
.filtro.filtro p{margin:0;font-weight:700;color:#8c1c13;text-align:left}.filtro.filtro p:not(:empty){margin-top:.35em}.filtro+*>[hidden]{display:none!important}
@media (max-width:860px){.filtro.filtro{position:sticky;top:6px;z-index:4;scroll-margin-top:6px}.filtro+.filtrando{min-height:52vh;align-content:start}}`;document.head.append(s);
 return{caja,pon,aplica,vacia:k=>{val[k]=''}}
})();
/* quien entra sin elegir retrato (un invitado): silueta de su color, nunca otro personaje */
const silueta=c=>`<svg class="cara" viewBox="-92 -112 184 244" aria-hidden="true"><path d="M-80 132C-80 84-44 70-16 66L16 66C44 70 80 84 80 132Z" fill="${c||'#574a37'}" stroke="#221c15" stroke-width="4"/><path d="M-46-20C-48 32-26 62 0 62S48 32 46-20C44-74-44-74-46-20Z" fill="#f3ead2" stroke="#221c15" stroke-width="4"/><text y="22" text-anchor="middle" font-family="Chango,sans-serif" font-size="62" fill="#221c15">?</text></svg>`;
/* una lista es la cara de un grupo (juntos.js): todas en un solo dibujo, para que quepa donde cabía una */
function carasJuntas(l,c){
 const n=l.length,filas=n<4?1:n<11?2:3,por=Math.ceil(n/filas),PX=132,PY=172,w=184+PX*(por-1),h=244+PY*(filas-1);
 return `<svg class="cara varias v${filas}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${l.map((k,i)=>{const r=Math.floor(i/por),q=r<filas-1?por:n-por*(filas-1);return caraSVG(k,c).replace(/^<svg class="cara"/,`<svg x="${(w-184-PX*(q-1))/2+PX*(i%por)}" y="${PY*r}" width="184" height="244"`)}).join('')}</svg>`}
const caraSVG=(k,c)=>Array.isArray(k)?k.length===1?caraSVG(k[0],c):carasJuntas(k,c):typeof k==='string'?k[0]==='@'?Personajes.svg(k,c):Retrato.svg(k,c):silueta(c);
const nube=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${c||''}"><path d="M-46 18c-20-2-20-28 0-30 2-22 34-26 42-8 16-12 40 0 34 18 20 2 18 24-2 24-10 12-28 10-34 0-10 10-32 8-40-4Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.500"/><path d="M-30 8c6 8 18 8 24 0M0 10c8 8 20 6 26-2" fill="none" stroke="${TINTA}" stroke-width="2.500" stroke-linecap="round"/></g></g>`;
const dibu=s=>`<svg class="dib" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="#221c15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const DIB={
 time:()=>dibu(`<circle cx="96" cy="112" r="70" fill="#f3ead2"/><path d="M62 62q22-10 34 4t-8 24-30 8-22 22M112 92q28-14 44 6t-6 40-28 24-14-34 4-36ZM62 128q16-4 22 12t-10 30" fill="url(#ry)"/><path d="M96 42a70 70 0 0 1 0 140q48-22 48-70T96 42Z" fill="url(#hl)" stroke="none"/><path d="M96 42v140M26 112h140M96 42q-52 70 0 140M96 42q52 70 0 140" stroke-width="2"/><path d="M134 92C126 72 108 62 108 40a26 26 0 0 1 52 0c0 22-18 32-26 52Z" fill="#a8261c"/><circle cx="134" cy="40" r="9" fill="#f3ead2"/>`),
 cerca:()=>dibu(`<circle cx="100" cy="104" r="78" fill="#221c15"/><circle cx="100" cy="104" r="60" fill="#f3ead2"/><circle cx="100" cy="104" r="42" fill="#a8261c"/><circle cx="100" cy="104" r="24" fill="#f3ead2"/><circle cx="100" cy="104" r="8" fill="#221c15"/><path d="M100 26a78 78 0 0 1 0 156q36-30 36-78t-36-78Z" fill="url(#hl)" stroke="none"/><path d="M106 98 172 32" stroke-width="7"/><path d="m154 50 4-28 22-14-2 20 18-2-14 22Z" fill="#d3a03c"/>`),
 amigo:()=>`<svg class="dib" viewBox="-100 -120 200 200" aria-hidden="true"><g transform="translate(-14 10) scale(.86)">${cara(3)}</g><g fill="#f3ead2" stroke="#221c15" stroke-width="4" stroke-linejoin="round"><path d="M30-112h60v48H64L44-44l2-20H30Z"/></g><text x="60" y="-73" text-anchor="middle" font-family="Abril Fatface,Georgia,serif" font-size="42" fill="#a8261c">?</text></svg>`,
 reto:()=>dibu(`<path d="M84 14h32v18H84Z" fill="#221c15"/><path d="m154 44 14 14" stroke-width="10"/><circle cx="100" cy="112" r="76" fill="#221c15"/><circle cx="100" cy="112" r="62" fill="#f3ead2"/><path d="M100 112V54a58 58 0 0 1 50 87Z" fill="#a8261c"/><path d="M100 58v10M100 156v10M46 112h10M144 112h10M62 74l7 7M138 74l-7 7M62 150l7-7M138 150l-7-7"/><path d="m100 112 40 23" stroke-width="6"/><circle cx="100" cy="112" r="7" fill="#221c15"/>`),
 bicho:()=>dibu(`<path d="m128 136 48 48" stroke-width="18"/><path d="m134 142 38 38" stroke="#a8261c" stroke-width="8"/><circle cx="84" cy="88" r="68" fill="#221c15"/><circle cx="84" cy="88" r="56" fill="#f3ead2"/><path d="M58 80 40 70M58 94H36M60 108l-16 12M110 80l18-10M110 94h22M108 108l16 12M76 56 66 42M92 56l10-14"/><ellipse cx="84" cy="98" rx="27" ry="33" fill="#a8261c"/><path d="M62 72q22-28 44 0-22 10-44 0Z" fill="#221c15"/><path d="M84 76v54"/><g fill="#221c15" stroke="none"><circle cx="72" cy="94" r="5"/><circle cx="97" cy="90" r="5"/><circle cx="74" cy="112" r="5"/><circle cx="96" cy="110" r="5"/></g><path d="M46 62q10-16 24-20" stroke="#fff" stroke-width="5"/>`),
 voto:()=>dibu(`<path d="m70 20 62-8 8 74-62 8Z" fill="#f9f1dc"/><path d="m86 40 34-4M88 54l34-4" stroke-width="3"/><path d="m90 68 8 8 16-20" stroke="#a8261c" stroke-width="6"/><path d="M26 86h148v96H26Z" fill="#a8261c"/><path d="M132 86h42v96h-42Z" fill="url(#ry)" stroke="none"/><path d="M20 78h160v18H20Z" fill="#221c15"/><path d="M62 87h76" stroke="#f3ead2" stroke-width="5"/><path d="M58 122h70v36H58Z" fill="#f3ead2"/><path d="m68 140 8 8 14-16M100 134h18M100 146h14" stroke-width="3.500"/>`),
 podio:()=>dibu(`<path d="M10 118h58v68H10Z" fill="#28506e"/><path d="M132 136h58v50h-58Z" fill="#50612f"/><path d="M68 84h64v102H68Z" fill="#a8261c"/><path d="M114 84h18v102h-18Z" fill="url(#ry)" stroke="none"/><path d="m70 74-6-46 20 18 16-30 16 30 20-18-6 46Z" fill="#d3a03c"/><g fill="#f9f1dc" stroke="none" font-family="Abril Fatface,Georgia,serif" font-size="40" text-anchor="middle"><text x="98" y="142">1</text><text x="39" y="166">2</text><text x="161" y="176">3</text></g>`)
};

function mundoDefs(){if($('mundo')||!window.MAPA)return;const d=document.createElement('div');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';d.innerHTML=`<svg width="0" height="0" aria-hidden="true"><defs><g id="mundo" fill="#f3e8cb" stroke="#8d7d5e" stroke-width=".35" stroke-linejoin="round" vector-effect="non-scaling-stroke">${MAPA.countries.map(c=>`<path d="${c.d}"/>`).join('')}</g></defs></svg>`;document.body.appendChild(d)}
function mapHTML(id,static_){
 mundoDefs();
 return `<div class="mapw"><svg id="${id}" class="map" viewBox="${VB0.join(' ')}" preserveAspectRatio="xMidYMid meet"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#b7c3b8"/><use href="#mundo"/><g class="lb"></g><g class="mk"></g></svg>${static_?'':`<div class="mapz"><button data-a="mz" data-m="${id}" data-z="0.5" aria-label="Acercar">+</button><button data-a="mz" data-m="${id}" data-z="2" aria-label="Alejar">−</button></div><div class="maph">Arrastra para moverte · rueda o pellizco para ampliar · toca para marcar</div>`}${window.MAPA?'':'<div class="note">No se ha podido cargar el mapa</div>'}</div>`;
}
function labelsSVG(vb,pxw,extra,noCity){
 if(!window.MAPA)return '';const u=vb[2]/(pxw||600),z=MW/vb[2],th=1800/(z*z);let o='';
 const inV=(x,y)=>x>vb[0]-20*u&&x<vb[0]+vb[2]+20*u&&y>vb[1]-10*u&&y<vb[1]+vb[3]+10*u;
 for(const c of MAPA.countries){if(c.a<th)break;if(!inV(c.x,c.y))continue;const fs=(c.a*z*z>40000?14:12)*u;o+=`<text x="${c.x}" y="${c.y}" font-size="${fs.toFixed(3)}" stroke-width="${(3*u).toFixed(3)}" class="cn">${esc(c.n)}</text>`}
 if(z>=2.6&&!noCity)for(const t of MAPA.cities){if(!inV(t.x,t.y))continue;o+=`<circle cx="${t.x}" cy="${t.y}" r="${(2.6*u).toFixed(3)}" class="ct"/><text x="${t.x+4*u}" y="${t.y+4*u}" font-size="${(11.5*u).toFixed(3)}" stroke-width="${(3*u).toFixed(3)}" class="ctn">${esc(t.n)}</text>`}
 return o+(extra||'');
}
function mapInit(id,onPick,pick){
 const svg=$(id);if(!svg)return;
 const M=MAPS[id]=MAPS[id]&&(MAPS[id].keep||id==='pmap')?MAPS[id]:{vb:VB0.slice()};
 M.onPick=onPick;if(pick!==undefined)M.pick=pick;
 mapVB(id);
 const pts=new Map();let down=null,moved=false,pinch=null;
 const toVB=(cx,cy)=>{const r=svg.getBoundingClientRect(),v=M.vb,k=Math.max(v[2]/r.width,v[3]/r.height),ox=(r.width-v[2]/k)/2,oy=(r.height-v[3]/k)/2;return [v[0]+(cx-r.left-ox)*k,v[1]+(cy-r.top-oy)*k,k]};
 svg.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);svg.setPointerCapture(e.pointerId);if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),vb:M.vb.slice(),c:toVB((a[0]+b[0])/2,(a[1]+b[1])/2)};moved=true}else{down={x:e.clientX,y:e.clientY,vb:M.vb.slice()};moved=false}});
 svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomAt(id,pinch.vb,pinch.c[0],pinch.c[1],pinch.d/Math.max(d,1));return}
  if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.abs(dx)+Math.abs(dy)>8)moved=true;if(moved){const k=toVB(0,0)[2];M.vb=[down.vb[0]-dx*k,down.vb[1]-dy*k,down.vb[2],down.vb[3]];mapVB(id)}});
 const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(e.type==='pointerup'&&down&&!moved&&pts.size===0){const [x,y]=toVB(e.clientX,e.clientY),[lon,lat]=unproj(x,y);M.pick={lat:Math.max(-85,Math.min(85,lat)),lon};mapDraw(id);tick();if(M.onPick)M.onPick(M.pick)}if(pts.size===0)down=null};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 svg.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=toVB(e.clientX,e.clientY);zoomAt(id,M.vb,x,y,Math.exp(e.deltaY*.0018))},{passive:false});
 svg.addEventListener('dblclick',e=>{e.preventDefault();const [x,y]=toVB(e.clientX,e.clientY);zoomAt(id,M.vb,x,y,.5)});
}
function zoomAt(id,vb,x,y,f){const M=MAPS[id];if(!M)return;const w=Math.max(6,Math.min(MW*1.2,vb[2]*f)),r=w/vb[2],h=vb[3]*r;M.vb=[x-(x-vb[0])*r,y-(y-vb[1])*r,w,h];mapVB(id)}
let lbT=0;
function mapVB(id){const M=MAPS[id],svg=$(id);if(!svg)return;const v=M.vb;v[1]=Math.max(-30,Math.min(MW+30-v[3],v[1]));svg.setAttribute('viewBox',v.map(n=>n.toFixed(3)).join(' '));mapDraw(id);clearTimeout(lbT);lbT=setTimeout(()=>{const g=svg.querySelector('.lb');if(g)g.innerHTML=labelsSVG(M.vb,svg.clientWidth)},40)}
function mapZoom(id,z){const M=MAPS[id];if(!M)return;const v=M.vb,c=M.pick?proj(M.pick.lon,M.pick.lat):[v[0]+v[2]/2,v[1]+v[3]/2];const w=Math.max(6,Math.min(MW*1.2,v[2]*z)),r=w/v[2];M.vb=[c[0]-w/2,c[1]-v[3]*r/2,w,v[3]*r];mapVB(id)}
function pinSVG(x,y,u,col){return `<g transform="translate(${x} ${y}) scale(${u})"><path d="M0 0C-3-6-9-9-9-15a9 9 0 0 1 18 0C9-9 3-6 0 0Z" fill="${col}" stroke="#141413" stroke-width="1.6"/><circle cy="-15" r="3.2" fill="#fff"/></g>`}
function mapDraw(id){const M=MAPS[id],svg=$(id);if(!svg)return;const g=svg.querySelector('.mk'),u=M.vb[2]/(svg.clientWidth||600);if(!M.pick){g.innerHTML='';return}const [x,y]=proj(M.pick.lon,M.pick.lat);g.innerHTML=pinSVG(x,y,u*1.4,'#a8261c')}
function km(a,b,c,d){const R=6371,q=Math.PI/180,x=Math.sin((c-a)*q/2),y=Math.sin((d-b)*q/2),h=x*x+Math.cos(a*q)*Math.cos(c*q)*y*y;return 2*R*Math.asin(Math.min(1,Math.sqrt(h)))}
function revealMap(it,res){
 const real=proj(it.lon,it.lat),ps=[real].concat(Object.values(res).filter(r=>r.lat!=null).map(r=>proj(r.lon,r.lat)));
 const xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]);
 let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 let w=Math.max(60,(x1-x0)*1.35),h=Math.max(w*.56,(y1-y0)*1.35);w=Math.max(w,h/.56);h=w*.56;
 const vb=[(x0+x1)/2-w/2,(y0+y1)/2-h/2,w,h],u=w/600;
 let mk='';
 Object.entries(res).forEach(([i,o])=>{if(o.lat==null)return;const [X,Y]=proj(o.lon,o.lat);mk+=`<line x1="${X}" y1="${Y}" x2="${real[0]}" y2="${real[1]}" stroke="${o.col}" stroke-width="${2.2*u}" stroke-dasharray="${6*u} ${4*u}"/><g class="mk2">${pinSVG(X,Y,u*1.3,o.col)}</g>`});
 mk+=`<g class="real"><circle cx="${real[0]}" cy="${real[1]}" r="${9*u}" fill="#fff" stroke="#141413" stroke-width="${2.4*u}"/><circle cx="${real[0]}" cy="${real[1]}" r="${4*u}" fill="#141413"/></g>`;
 mundoDefs();
 return `<div class="mapw revmap"><svg class="map" viewBox="${vb.map(v=>v.toFixed(3)).join(' ')}"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#b7c3b8"/><use href="#mundo"/><g>${labelsSVG(vb,600,"",true)}</g>${mk}</svg></div>`;
}
function escena(){
 let rayos='';for(let i=0;i<28;i++){const a=i/28*Math.PI*2,b=a+.11;rayos+=`<path d="M320 250L${(320+620*Math.cos(a)).toFixed(0)} ${(250+620*Math.sin(a)).toFixed(0)}L${(320+620*Math.cos(b)).toFixed(0)} ${(250+620*Math.sin(b)).toFixed(0)}Z"/>`}
 const cs=['#a8261c',PAPEL,TINTA,'#d3a03c','#28506e',PAPEL,TINTA,'#a8261c',PAPEL,'#d3a03c'];
 const sec=cs.map((c,i)=>{const p=q=>`${(118*Math.cos(q)).toFixed(1)} ${(118*Math.sin(q)).toFixed(1)}`,a=i*Math.PI/5;return `<path d="M0 0L${p(a)}A118 118 0 0 1 ${p(a+Math.PI/5)}Z" fill="${c}" stroke="${TINTA}" stroke-width="2.500"/>`}).join('');
 let copos='';for(let i=0;i<46;i++)copos+=`<circle cx="${(i*137)%640}" cy="${(i*89)%300+8}" r="${3+i%4}"/>`;
 const pino=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"><path d="M-9 0h18v26H-9Z" fill="#6b4a1d"/><path d="M0-190l34 62H18l32 56H28l36 72H-64l36-72h-22l32-56h-16Z" fill="#50612f"/><path d="M0-190l34 62H18l32 56H28l36 72H20Q30-70 0-190Z" fill="url(#ht)" stroke="none"/><path d="M0-206l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1Z" fill="#d3a03c" stroke-width="3"/><g fill="#a8261c" stroke-width="3"><circle cx="-14" cy="-112" r="7"/><circle cx="16" cy="-60" r="7"/><circle cx="-30" cy="-22" r="7"/></g></g>`;
 return `<svg viewBox="0 0 640 440" role="img" aria-label="Grabado de una familia en Navidad alrededor de una ruleta, bajo la nieve"><rect width="640" height="440" fill="#e6d8b2"/><g fill="url(#hl)">${rayos}</g>
 ${nube(70,62,.95,'vap')}${nube(556,52,1.050,'vap v2')}${nube(322,34,.8,'vap v3')}
 <g fill="#fff" stroke="${TINTA}" stroke-width="1.500">${copos}</g>${pino(24,350,1)}${pino(616,350,1)}
 <g transform="translate(222 190) scale(.98)">${cara(2)}</g><g transform="translate(420 190) scale(.98)">${cara(3)}</g>
 <g transform="translate(92 232) scale(1.120)">${cara(0)}</g><g transform="translate(546 232) scale(1.120)">${cara(1)}</g>
 <path d="M0 352Q320 300 640 352V440H0Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="4"/><path d="M0 392Q320 340 640 392V440H0Z" fill="url(#ht)" opacity=".22"/>
 <g transform="translate(320 330)"><ellipse cx="6" cy="112" rx="120" ry="14" fill="${TINTA}" opacity=".4"/><circle r="128" fill="${TINTA}"/><g class="gira">${sec}</g><circle r="118" fill="none" stroke="${PAPEL}" stroke-width="2"/><circle r="26" fill="${PAPEL}" stroke="${TINTA}" stroke-width="4"/><circle r="9" fill="${TINTA}"/><path d="M-13-140h26l-13 34Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3.500"/></g></svg>`}
/* con muchas casillas el nombre va pegado al borde, en una línea o en dos: la forma que permita la letra más grande sin salirse del sector */
function radio(g,mid,a){
 const X=90,cabe=(l,f)=>{const w=Math.max(...l.map(x=>x.length))*f*.84,r=X-w;return r>36&&2*r*Math.tan(a*Math.PI/360)>=l.length*f*1.12},
  mayor=l=>{for(let f=8.6;f>2;f-=.1)if(cabe(l,f))return f;return 2},una=[g.wl.join(' ')],f1=mayor(una),f2=mayor(g.wl),l=f1>=f2?una:g.wl,f=Math.max(f1,f2);
 return `<g transform="rotate(${mid})"><text text-anchor="end" font-family="Chango,Bowlby One,Georgia,serif" stroke="#1b120c" stroke-width="${(f*.2).toFixed(2)}" paint-order="stroke" stroke-linejoin="round" font-size="${f.toFixed(1)}" fill="#fff6dc">${l.map((w,j)=>`<tspan x="${X}" y="${((j-(l.length-1)/2)*f*1.05+f*.36).toFixed(2)}">${esc(w)}</tspan>`).join('')}</text></g>`}
function wheelSVG(list){
 const n=list.length,a=360/n,R=94;let p='';
 list.forEach((g,i)=>{
  const a0=(i*a-90)*Math.PI/180,a1=((i+1)*a-90)*Math.PI/180;
  const d=n===1?`M0 ${-R} A${R} ${R} 0 1 1 -0.01 ${-R}Z`:`M0 0 L${(R*Math.cos(a0)).toFixed(2)} ${(R*Math.sin(a0)).toFixed(2)} A${R} ${R} 0 ${a>180?1:0} 1 ${(R*Math.cos(a1)).toFixed(2)} ${(R*Math.sin(a1)).toFixed(2)}Z`;
  p+=`<path d="${d}" fill="${g.color}" stroke="#1b120c" stroke-width="2.4" stroke-linejoin="round"/>`;
  const mid=(i+.5)*a-90,l=Math.max(...g.wl.map(w=>w.length));if(n>7){p+=radio(g,mid,a);return}
  p+=`<g transform="rotate(${mid})"><text text-anchor="middle" font-family="Chango,Bowlby One,Georgia,serif" stroke="#1b120c" stroke-width="1.7" paint-order="stroke" stroke-linejoin="round" font-size="${Math.min(8.6,66/l).toFixed(1)}" fill="#fff6dc">${g.wl.map((w,j)=>`<tspan x="63" dy="${j===0?(g.wl.length>1?-1.5:3):9.5}">${esc(w)}</tspan>`).join('')}</text></g>`;
 });
 let clav='';for(let i=0;i<30;i++){const t=i/30*Math.PI*2;clav+=`<circle cx="${(98.5*Math.cos(t)).toFixed(2)}" cy="${(98.5*Math.sin(t)).toFixed(2)}" class="lz ${i%2?'o':''}" r="1.7" fill="${i%2?'#d3a03c':'#f3ead2'}"/>`}
 return `<svg viewBox="-104 -104 208 208"><circle r="103" fill="#221c15"/>${p}<circle r="${R}" fill="none" stroke="#1b120c" stroke-width="2.4"/>${clav}<circle r="33" fill="#221c15"/><circle r="30.5" fill="#e6d8b2"/><circle r="30.5" fill="url(#hl)"/><clipPath id="cc"><circle r="30"/></clipPath><g clip-path="url(#cc)"><image href="img/corto/p1.webp" x="-30" y="-29" width="60" height="62" preserveAspectRatio="xMidYMin meet"/></g></svg>`;
}
function spinTicks(n){const w=$('wheel'),pt=document.querySelector('.pointer'),seg=360/n;let last=null;(function f(){if(!spinning||!w||!w.isConnected)return;const m=getComputedStyle(w).transform;if(m&&m!=='none'){const v=m.slice(m.indexOf('(')+1,-1).split(',').map(Number);const ang=((Math.atan2(v[1],v[0])*180/Math.PI)+360)%360,idx=Math.floor(ang/seg);if(last!==null&&idx!==last){tick();if(pt){pt.classList.remove('flick');void pt.getBoundingClientRect();pt.classList.add('flick')}}last=idx}requestAnimationFrame(f)})()}
const num=s=>{s=String(s??'').trim().replace(/\s/g,'');if(!s)return null;s=s.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');if(!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s))return null;/* «384 mil» no puede valer 384 */const v=parseFloat(s);return isNaN(v)?null:v};
