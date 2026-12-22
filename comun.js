/* Calo sin Cansancio: piezas comunes (dibujos, mapa, sonido) */
const S={muted:false};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('es-ES');
let toastT;
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2200)}

let ac;
function A(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,d,type,vol,at){const a=A();if(!a||S.muted)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.2,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}
let nbuf;
function hit(at,vol,len,freq){const a=A();if(!a||S.muted)return;if(!nbuf){nbuf=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const t=a.currentTime+at,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nbuf;f.type='bandpass';f.frequency.value=freq||1800;f.Q.value=.8;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+(len||.08));s.connect(f).connect(g).connect(a.destination);s.start(t,Math.random()*.5);s.stop(t+(len||.08)+.02)}
function drumroll(sec){for(let t=0;t<sec;t+=.045)hit(t,.12+.5*(t/sec),.07,1500);hit(sec,.9,1.2,3500);tone(98,.5,'sine',.5,sec)}
function fanfare(){[523,659,784,1047].forEach((f,i)=>{tone(f,.35,'square',.08,i*.13);tone(f,.4,'triangle',.18,i*.13)});tone(1047,1,'triangle',.22,.55);tone(1319,1,'triangle',.15,.55)}
const ding=()=>{tone(1319,.25,'triangle',.25);tone(1760,.5,'triangle',.2,.1)};
const tick=()=>tone(880,.08,'square',.08);
const buzz=()=>{tone(140,.7,'sawtooth',.25);tone(147,.7,'sawtooth',.2)};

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
/* cuatro personajes: caballero, dama, forzudo y aviadora */
const PAPEL='#f3ead2',TINTA='#221c15';
function cara(k){
 const base=`<path d="M-80 132C-80 84-44 70-16 66L16 66C44 70 80 84 80 132Z" fill="${[TINTA,'url(#ry)',PAPEL,'#a8261c'][k]}" stroke="${TINTA}" stroke-width="3.5"/><path d="M-17 40v28q17 14 34 0V40Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/><path d="M-17 52q17 16 34 2v14q-17 14-34 0Z" fill="url(#ht)"/><path d="M-42-20C-45 30-24 59 0 59S45 30 42-20C40-62-40-62-42-20Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.5"/><path d="M41-20C45 30 24 58 2 58 24 40 32 10 25-44 34-40 40-32 41-20Z" fill="url(#ht)"/>`;
 const ojos='<g fill="#221c15"><ellipse cx="-17" cy="-3" rx="4" ry="5.5"/><ellipse cx="17" cy="-3" rx="4" ry="5.5"/></g>',nariz='<path d="M1-4q8 14 1 18-6 2-8-2" fill="none" stroke="#221c15" stroke-width="3" stroke-linecap="round"/>',cejas='<path d="M-27-14q9-8 18-2M9-16q9-6 18 2" fill="none" stroke="#221c15" stroke-width="4.5" stroke-linecap="round"/>';
 const vaper='<g transform="translate(14 34) rotate(14)"><rect width="46" height="13" rx="4" fill="#a8261c" stroke="#221c15" stroke-width="3"/><path d="M36 1v11M-7 6.500h7" stroke="#221c15" stroke-width="4"/><circle cx="20" cy="6.500" r="2.500" fill="#f3ead2"/></g>';
 const ex=[
  `<path d="M-46-34q46 16 92 0l12 3q-58 26-116 0Z" fill="${TINTA}"/><path d="M-34-38l-5-62q39-12 78 0l-5 62q-34 12-68 0Z" fill="${TINTA}" stroke="${TINTA}" stroke-width="3"/><path d="M-36-50q36 12 71 0l1-11q-36 11-73 0Z" fill="#a8261c"/><path d="M-26-92l3 28" stroke="${PAPEL}" stroke-width="3" opacity=".6"/>${cejas+ojos+nariz}<circle cx="17" cy="-3" r="12" fill="none" stroke="${TINTA}" stroke-width="3"/><path d="M29 0q9 24 4 62" fill="none" stroke="${TINTA}" stroke-width="1.800"/><path d="M0 24q-12-9-22 1-9 8-17-1 2 17 19 15 13-1 20-10 7 9 20 10 17 2 19-15-8 9-17 1-10-10-22-1Z" fill="${TINTA}"/><path d="M0 78l-24-11v24ZM0 78l24-11v24Z" fill="#a8261c" stroke="${PAPEL}" stroke-width="2"/>`,
  `<path d="M-47 34C-62-10-54-60 0-64S62-10 47 34Q34 26 40-16H-40Q-34 26-47 34Z" fill="${TINTA}"/><path d="M-54-18C-54-86 54-86 54-18Q0-38-54-18Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3.500"/><path d="M-52-28Q0-50 52-28" fill="none" stroke="${TINTA}" stroke-width="7"/><g transform="translate(32 -40)" stroke="${TINTA}" stroke-width="2.500" fill="${PAPEL}"><circle cx="-8" cy="0" r="8"/><circle cx="8" cy="0" r="8"/><circle cx="0" cy="-8" r="8"/><circle cx="0" cy="8" r="8"/><circle r="5" fill="#d3a03c"/></g>${ojos}<path d="M-26-9q8-7 17-1M9-10q9-6 17 1M-27-7l-6-4M27-7l6-4" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>${nariz}<path d="M-12 31q6-7 12-2 6-5 12 2-12 14-24 0Z" fill="#a8261c" stroke="${TINTA}" stroke-width="2"/><g fill="${PAPEL}" stroke="${TINTA}" stroke-width="2">${[-24,-16,-8,0,8,16,24].map(x=>`<circle cx="${x}" cy="${82-x*x/60}" r="5"/>`).join('')}</g>${vaper}`,
  `<path d="M-42 6C-46 52-22 78 0 78S46 52 42 6Q30 22 0 18-30 22-42 6Z" fill="${TINTA}"/><path d="M-30 40q8 22 22 30M30 40q-8 22-22 30M0 46v28" stroke="${PAPEL}" stroke-width="2" opacity=".5" fill="none"/><path d="M-14 32q14 12 28 0-14-5-28 0Z" fill="${PAPEL}"/><path d="M-60-30q60 22 120 0-4 14-18 16-42 10-84 0-14-2-18-16Z" fill="${TINTA}"/><path d="M-40-28C-42-84 42-84 40-28Q0-14-40-28Z" fill="#28506e" stroke="${TINTA}" stroke-width="3.500"/><path d="M-41-34Q0-20 41-34" fill="none" stroke="${PAPEL}" stroke-width="5"/><ellipse cx="-17" cy="0" rx="4" ry="5.500" fill="${TINTA}"/><path d="M9 1q8-7 17 0" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/><path d="M1 0q8 11 0 15-6 2-8-2" fill="none" stroke="${TINTA}" stroke-width="3"/><g fill="none" stroke="${TINTA}" stroke-width="7"><path d="M-66 100q66 22 132 0M-76 120q76 22 152 0"/></g>`,
  `<path d="M-48 26C-56-70-26-70 0-70S56-70 48 26L36 30Q42-20 30-30H-30Q-42-20-36 30Z" fill="#6b4a1d" stroke="${TINTA}" stroke-width="3.500"/><path d="M0-70v36" stroke="${TINTA}" stroke-width="2.500"/><g stroke="${TINTA}" stroke-width="4" fill="${PAPEL}"><circle cx="-19" cy="-40" r="16"/><circle cx="19" cy="-40" r="16"/></g><path d="M-27-46l10-6M11-46l10-6" stroke="${TINTA}" stroke-width="3"/><path d="M-50-40h15M35-40h15" stroke="${TINTA}" stroke-width="7"/>${ojos+nariz}<path d="M-26-15q9-6 17-1M9-16q9-5 17 1" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/><path d="M-18 27q18 6 36 0-4 19-18 19t-18-19Z" fill="${TINTA}"/><path d="M-14 29q14 4 28 0l-2 6h-24Z" fill="${PAPEL}"/><path d="M-34 66q34 26 68 0l8 16q-42 26-84 0Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/><path d="M26 86l30 44H30L12 92Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3"/>`][k];
 return base+ex}
const caraSVG=(k,c)=>`<svg class="cara" viewBox="-92 -112 184 244" aria-hidden="true">${c?cara(k).replaceAll('#a8261c',c):cara(k)}</svg>`;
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
 return `<svg viewBox="0 0 640 440" role="img" aria-label="Grabado de cuatro amigos alrededor de una ruleta, entre nubes de vapor"><rect width="640" height="440" fill="#e6d8b2"/><g fill="url(#hl)">${rayos}</g>
 ${nube(70,62,.95,'vap')}${nube(556,52,1.050,'vap v2')}${nube(322,34,.8,'vap v3')}
 <g transform="translate(222 190) scale(.98)">${cara(2)}</g><g transform="translate(420 190) scale(.98)">${cara(3)}</g>
 <g transform="translate(92 232) scale(1.120)">${cara(0)}</g><g transform="translate(546 232) scale(1.120)">${cara(1)}</g>
 <path d="M0 352Q320 300 640 352V440H0Z" fill="#50612f" stroke="${TINTA}" stroke-width="4"/><path d="M0 352Q320 300 640 352V372Q320 320 0 372Z" fill="${TINTA}"/><path d="M0 392Q320 340 640 392V440H0Z" fill="url(#ht)" opacity=".55"/>
 <g transform="translate(320 330)"><ellipse cx="6" cy="112" rx="120" ry="14" fill="${TINTA}" opacity=".4"/><circle r="128" fill="${TINTA}"/><g class="gira">${sec}</g><circle r="118" fill="none" stroke="${PAPEL}" stroke-width="2"/><circle r="26" fill="${PAPEL}" stroke="${TINTA}" stroke-width="4"/><circle r="9" fill="${TINTA}"/><path d="M-13-140h26l-13 34Z" fill="#a8261c" stroke="${TINTA}" stroke-width="3.500"/></g></svg>`}
function wheelSVG(list){
 const n=list.length,a=360/n,R=94;let p='';
 list.forEach((g,i)=>{
  const a0=(i*a-90)*Math.PI/180,a1=((i+1)*a-90)*Math.PI/180;
  const d=n===1?`M0 ${-R} A${R} ${R} 0 1 1 -0.01 ${-R}Z`:`M0 0 L${(R*Math.cos(a0)).toFixed(2)} ${(R*Math.sin(a0)).toFixed(2)} A${R} ${R} 0 ${a>180?1:0} 1 ${(R*Math.cos(a1)).toFixed(2)} ${(R*Math.sin(a1)).toFixed(2)}Z`;
  p+=`<path d="${d}" fill="${g.color}" stroke="#f3ead2" stroke-width="1.6"/>`;
  const mid=(i+.5)*a-90,dark=g.color==='#d3a03c',l=Math.max(...g.wl.map(w=>w.length));
  p+=`<g transform="rotate(${mid})"><text text-anchor="middle" font-family="Abril Fatface,Georgia,serif" font-size="${Math.min(9.5,88/l).toFixed(1)}" fill="${dark?'#221c15':'#f9f1dc'}">${g.wl.map((w,j)=>`<tspan x="63" dy="${j===0?(g.wl.length>1?-1.5:3):9.5}">${esc(w)}</tspan>`).join('')}</text></g>`;
 });
 let clav='';for(let i=0;i<30;i++){const t=i/30*Math.PI*2;clav+=`<circle cx="${(98.5*Math.cos(t)).toFixed(2)}" cy="${(98.5*Math.sin(t)).toFixed(2)}" r="1.7" fill="${i%2?'#d3a03c':'#f3ead2'}"/>`}
 return `<svg viewBox="-104 -104 208 208"><circle r="103" fill="#221c15"/>${p}<circle r="${R}" fill="none" stroke="#f3ead2" stroke-width="1"/>${clav}<circle r="33" fill="#221c15"/><circle r="30.5" fill="#e6d8b2"/><circle r="30.5" fill="url(#hl)"/><clipPath id="cc"><circle r="30"/></clipPath><g clip-path="url(#cc)"><g transform="translate(0 6) scale(.29)">${cara(0)}</g></g></svg>`;
}
function spinTicks(n){const w=$('wheel'),pt=document.querySelector('.pointer'),seg=360/n;let last=null;(function f(){if(!spinning||!w||!w.isConnected)return;const m=getComputedStyle(w).transform;if(m&&m!=='none'){const v=m.slice(m.indexOf('(')+1,-1).split(',').map(Number);const ang=((Math.atan2(v[1],v[0])*180/Math.PI)+360)%360,idx=Math.floor(ang/seg);if(last!==null&&idx!==last){tick();if(pt){pt.classList.remove('flick');void pt.getBoundingClientRect();pt.classList.add('flick')}}last=idx}requestAnimationFrame(f)})()}
const num=s=>{s=String(s??'').trim().replace(/\s/g,'');if(!s)return null;s=s.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');const v=parseFloat(s);return isNaN(v)?null:v};
/* pianola sintetizada: notas MIDI por pulso, 0 = silencio */
const TRACKS={
 intro:{name:'Intro',loop:false,ms:135,m:[74,75,76,84,0,76,84,0,76,84,0,0,84,86,87,88,84,86,88,0,83,86,0,84],b:[0,0,0,0,48,0,55,0,48,0,55,0,48,0,55,0,48,0,43,0,55,0,48,0],v:.13},
 tension:{name:'Tensión',loop:true,ms:210,m:[0,0,69,0,0,0,68,0,0,0,69,0,0,72,71,0],b:[45,0,45,0,44,0,44,0,45,0,45,0,41,0,40,0],v:.06},
 ambiente:{name:'Ambiente',loop:true,ms:190,m:[76,0,79,81,0,79,76,0,74,0,77,79,0,77,74,0,72,0,76,79,0,76,72,0,71,74,0,79,77,0,74,0],b:[48,0,55,0,52,0,55,0,50,0,57,0,53,0,57,0,48,0,55,0,52,0,55,0,43,0,55,0,47,0,50,0],v:.05}};
const MUS={cur:null,iv:0,n:0};
function music(id,restart){
 if(id&&!TRACKS[id])return;
 if(id&&id===MUS.cur&&!restart)return;
 clearInterval(MUS.iv);MUS.cur=id||null;MUS.n=0;
 if(id){const t=TRACKS[id],hz=n=>440*Math.pow(2,(n-69)/12);
  MUS.iv=setInterval(()=>{const i=MUS.n++;if(!t.loop&&i>=t.m.length){clearInterval(MUS.iv);MUS.cur=null;music('ambiente');return}
   const m=t.m[i%t.m.length],b=t.b[i%t.b.length];if(m)tone(hz(m),.28,'triangle',t.v);if(b)tone(hz(b),.32,'sine',t.v*1.6)},t.ms)}
}
