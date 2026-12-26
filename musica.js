/* Canciones propias: se guardan solo en este aparato (IndexedDB) y nunca se suben.
   La banda toca cuando faltan, o alternando con ellas. */
const PISTAS={intro:{t:'Inicio y podio',v:.75,re:/intro|grand|prix/i},tension:{t:'Mientras respondéis',v:.55,re:/tensi|suspens/i},ambiente:{t:'Resto del tiempo',v:.4,re:/ambient|celtic|elf|forest/i}};
const AU={},calculada=music;let sonando=null,turno=0;
let modo='mezcla';try{modo=localStorage.getItem('calo-modo')||'mezcla'}catch(e){}
/* volumen de la música y de los efectos, de 0 a 1; 0,8 es el nivel normal */
try{const v=JSON.parse(localStorage.getItem('calo-vol'))||{};for(const k of ['vm','ve','vv'])if(v[k]>=0&&v[k]<=1)S[k]=v[k]}catch(e){}
for(const k of ['vm','ve'])if(S[k]===undefined)S[k]=.8;if(S.vv===undefined)S.vv=S.ve;/* vv: los comentarios (voz.js) */
/* cuánto baja la música mientras suena un efecto o hay que leer: lo dice sonidos.js. Los temas grabados bajan por su cuenta */
let bajada=1;
function bajaMusica(v){bajada=v;if(S.muted||!S.vm)return;if(sonando&&AU[sonando])fundir(sonando,volCancion(sonando),v<1?120:500);if(canal)funde(canal,volGrab(canal.id),v<1?120:500)}
const volCancion=k=>Math.min(1,PISTAS[k].v*fuerza(S.vm)*bajada);
function volumen(k,v){S[k]=v;try{localStorage.setItem('calo-vol',JSON.stringify({vm:S.vm,ve:S.ve,vv:S.vv}))}catch(e){}if(k==='vv'){Voz.nivel();return}
 if(ac&&ac.musica)(k==='vm'?ac.musica:ac.efectos).gain.setTargetAtTime(fuerza(v),ac.currentTime,.04);
 if(k==='vm'&&sonando&&AU[sonando]&&!S.muted){const o=AU[sonando];clearInterval(o.iv);o.a.volume=volCancion(sonando);o.a.muted=!v}
 if(k==='vm'&&canal){clearInterval(canal.iv);canal.a.volume=volGrab(canal.id);canal.a.muted=!v}}
const MODOS={mezcla:'Canciones y banda, alternando',canciones:'Solo mis canciones',banda:'Solo la banda'};
const tocaCancion=id=>modo==='canciones'||(modo==='mezcla'&&(id==='intro'||turno%2===0));
const bd=()=>new Promise((ok,no)=>{const r=indexedDB.open('calo-musica',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const bdOp=async(modo,f)=>{const d=await bd();try{return await new Promise((ok,no)=>{const t=d.transaction('p',modo),r=f(t.objectStore('p'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
function montar(k,f){quitarAu(k);const a=new Audio(URL.createObjectURL(f.b));a.loop=k!=='intro';a.preload='auto';AU[k]={a,n:f.n,iv:0};if(k==='intro')a.onended=()=>{if(MUS.cur==='intro')music('ambiente')}}
function quitarAu(k){const o=AU[k];if(!o)return;clearInterval(o.iv);o.a.pause();URL.revokeObjectURL(o.a.src);delete AU[k];if(sonando===k)sonando=null}
const fundir=(k,a1,ms)=>funde(AU[k],a1,ms);
function funde(o,a1,ms){const de=o.a.volume,t0=performance.now();clearInterval(o.iv);o.iv=setInterval(()=>{const q=Math.min(1,(performance.now()-t0)/ms);o.a.volume=Math.max(0,Math.min(1,de+(a1-de)*q));if(q>=1){clearInterval(o.iv);if(!a1)o.a.pause()}},40)}
/* Lo primero son los temas de sonidos.js. Lo de aquí es la reserva, y solo se descarga si aquellos fallan.
   La banda: grabaciones de músicos con licencia libre (musica/libres/CREDITOS.txt). Si no se pueden descargar, toca la banda calculada. */
const GRAB={intro:['intro-wenceslas'],tension:['tension-rhodes','tension-ruleta'],ambiente:['ambiente-lounge','ambiente-venecia']},VOLG={intro:.75,tension:.6,ambiente:.64};
const MUDA='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==';
const CAN=[0,1].map(()=>({a:new Audio(MUDA),iv:0,ya:0})),bajadas={},donde={};let canal=null,vez=0;
const pista=n=>bajadas[n]||(bajadas[n]=fetch('musica/libres/'+n+'.mp3').then(x=>{if(!x.ok)throw 0;return x.blob()}).then(b=>URL.createObjectURL(b)).catch(e=>{delete bajadas[n];throw e}));
const volGrab=id=>Math.min(1,VOLG[id]*fuerza(S.vm)*bajada);
function calla(){vez++;Sonidos.para();if(!canal)return;const c=canal;canal=null;clearInterval(c.sube);donde[c.id]={i:c.i,t:c.a.currentTime};c.a.onended=null;funde(c,0,700)}
async function graba(id,otra){ // sigue por donde se quedó la última vez
 const mia=vez,d=!otra&&donde[id]||{i:0,t:0},n=GRAB[id];let u;
 try{u=await pista(n[d.i])}catch(e){if(mia===vez){MUS.cur=null;calculada(id,otra)}return}
 if(mia!==vez)return;const c=canal=CAN.find(x=>x!==canal&&x.a.paused)||CAN[0];clearInterval(c.iv);c.id=id;c.i=d.i;c.a.src=u;c.a.volume=0;c.a.muted=!S.vm;if(d.t)c.a.currentTime=d.t;
 c.a.onended=()=>{if(canal!==c)return;canal=null;clearInterval(c.sube);if(id==='intro'){donde.intro=null;music('ambiente');return}donde[id]={i:(d.i+1)%n.length,t:0};graba(id)};
 const p=c.a.play();if(p)p.catch(()=>{});funde(c,volGrab(id),600);
 if(id==='tension')c.sube=setInterval(()=>{let q=0;try{q=G.hasta&&G.fase==='jugar'?(G.hasta-Date.now())/1000:0}catch(e){}if(q>0&&q<10&&!S.muted)c.a.volume=Math.min(1,volGrab(id)*(1.4-.04*q))},300)} // los últimos segundos, algo más fuerte
function banda(id,otra){if(id&&id===MUS.cur&&!otra)return;calculada(null);calla();MUS.cur=id||null;if(id&&!S.muted&&!Sonidos.toca(id,()=>graba(id,otra)))graba(id,otra)}
const tocar=k=>{const p=AU[k].a.play();if(p)p.catch(()=>{})};
music=function(id,otra){
 id=Sonidos.tema(id);if(id&&id===MUS.cur&&!otra){if(!sonando)Sonidos.mira();return}
 if(id==='intro'||id==='tension')turno++;
 const canta=id&&AU[id]&&tocaCancion(id);
 if(sonando&&AU[sonando]&&(sonando!==id||!canta))fundir(sonando,0,700);sonando=null;
 if(!canta){banda(id,otra);return}
 banda(null);MUS.cur=id;sonando=id;const o=AU[id];if(otra||id==='intro'||o.a.ended)o.a.currentTime=0;
 if(S.muted)return;o.a.volume=0;o.a.muted=!S.vm;tocar(id);fundir(id,volCancion(id),600);
};
/* los navegadores no dejan sonar nada hasta el primer toque */
function desbloquear(e){if(!MUS.cur&&!S.muted&&Sonidos.portada())music('ambiente');if(ac||MUS.cur)A();
 if(MUS.cur||e.target.closest&&e.target.closest('[data-abre]'))for(const c of CAN){if(c===canal){if(c.a.paused&&!S.muted){const p=c.a.play();if(p)p.then(()=>{c.ya=1}).catch(()=>{})}}else if(!c.ya&&c.a.paused){const p=c.a.play();if(p)p.then(()=>{c.ya=1}).catch(()=>{})}}
 for(const k in AU){const o=AU[k];if(o.ya)continue;
 if(k===sonando){if(S.muted)continue;if(!o.a.paused){o.ya=1;continue}const p=o.a.play();if(p)p.then(()=>{o.ya=1}).catch(()=>{});continue}
 o.a.muted=true;const p=o.a.play();if(p)p.then(()=>{o.ya=1;if(sonando!==k)o.a.pause();o.a.muted=false}).catch(()=>{o.a.muted=false})}}
['touchend','pointerup','click','keydown'].forEach(e=>addEventListener(e,desbloquear,true));
function silencio(v){S.muted=v;if(v)Sonidos.corta();if(!sonando){const c=MUS.cur;MUS.cur=null;banda(c)}if(sonando&&AU[sonando]){clearInterval(AU[sonando].iv);if(v)AU[sonando].a.pause();else{AU[sonando].a.volume=volCancion(sonando);AU[sonando].a.muted=!S.vm;tocar(sonando)}}}
async function cargarMusica(){if(document.body.classList.contains('entele'))Sonidos.prepara();for(const k in PISTAS){if(AU[k])continue;try{const f=await bdOp('readonly',s=>s.get(k));if(f&&!AU[k]){const era=MUS.cur===k;montar(k,f);if(era){MUS.cur=null;music(k)}}}catch(e){}}}
async function ponerPista(k,file){const f={n:file.name,b:file};const era=MUS.cur===k;montar(k,f);if(era){MUS.cur=null;music(k)}try{await bdOp('readwrite',s=>s.put(f,k))}catch(e){toast('Suena ahora, pero no se ha podido guardar en este aparato')}}
async function repartirPistas(fs,k){
 fs=[...fs].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|ogg|wav|aac)$/i.test(f.name));if(!fs.length){toast('Elige archivos de audio');return}
 if(k)await ponerPista(k,fs[0]);
 else{const libres=Object.keys(PISTAS),resto=[];for(const f of fs){const c=libres.find(x=>PISTAS[x].re.test(f.name));if(c){libres.splice(libres.indexOf(c),1);await ponerPista(c,f)}else resto.push(f)}for(const f of resto){const c=libres.shift();if(c)await ponerPista(c,f)}}
 panelMusica();
}
function panelMusica(){
 let d=$('musd');if(!d){d=document.createElement('dialog');d.id='musd';document.body.appendChild(d);
  d.onchange=e=>{if(e.target.dataset.v==='ve')Sonidos.pon('acierto');if(e.target.dataset.v==='vv')Voz.prueba();if(e.target.dataset.v&&typeof G!=='undefined'&&G&&red)emitir();if(e.target.type==='file')repartirPistas(e.target.files,e.target.dataset.k)};
  d.oninput=e=>{const k=e.target.dataset.v;if(k){volumen(k,e.target.value/100);e.target.nextElementSibling.textContent=e.target.value+' %'}};
  d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='fin')d.close();if(b.dataset.w){modo=b.dataset.w;try{localStorage.setItem('calo-modo',modo)}catch(x){}turno=modo==='mezcla'?1:0;const c=MUS.cur;MUS.cur=null;music(c);panelMusica()}if(b.dataset.x==='voz'){Voz.cambia();panelMusica();if(G&&red)emitir()}if(b.dataset.x==='son'){silencio(!S.muted);panelMusica();if(G&&red)emitir()}if(b.dataset.q){const k=b.dataset.q,era=MUS.cur===k;quitarAu(k);if(era){MUS.cur=null;music(k)}try{await bdOp('readwrite',s=>s.delete(k))}catch(x){}panelMusica()}}}
 const mas=(d.querySelector('details')||{}).open,hayVoz=typeof Voz!=='undefined'&&Voz.hay();
 d.innerHTML=`<h2>Sonido</h2>${[['vm','Música de ambiente'],['ve','Efectos'],...(hayVoz?[['vv','Comentarios']]:[])].map(([k,t])=>`<label style="display:flex;justify-content:flex-start;gap:12px;margin:4px 0;color:inherit"><span style="flex:0 0 11em">${t}</span><input type="range" min="0" max="100" step="5" value="${Math.round(S[k]*100)}" data-v="${k}" style="position:static;opacity:1;flex:1;min-width:0;width:auto;height:44px;padding:0;border:0;background:none;font-size:16px;accent-color:#a8261c"><output style="flex:0 0 3.4em;text-align:right">${Math.round(S[k]*100)} %</output></label>`).join('')}<div class="row muda"><button class="btn ghost" data-x="son">Sonido: ${S.muted?'no':'sí'}</button>${hayVoz?Voz.boton():''}<button class="btn" data-x="fin">Listo</button></div><details ${mas?'open':''}><summary>Elegir la música</summary><p>Suena una banda de los años 30 grabada, con un tema para cada momento: la sala, la isla, los minijuegos, los duelos y el podio.</p>${Object.keys(AU).length?`<div class="modos">${Object.keys(MODOS).map(k=>`<button class="btn sm ${modo===k?'':'ghost'}" data-w="${k}" aria-pressed="${modo===k}">${MODOS[k]}</button>`).join('')}</div>`:''}<p>Elige canciones guardadas en este aparato. Se quedan aquí, no se suben a internet.</p><label class="btn red">Elegir las tres a la vez<input type="file" accept="audio/*,.mp3,.m4a" multiple></label><ul>${Object.keys(PISTAS).map(k=>`<li><div><b>${PISTAS[k].t}</b><span>${AU[k]?esc(AU[k].n):'La banda de jazz'}</span></div>${AU[k]?`<button class="btn sm ghost" data-q="${k}">Quitar</button>`:`<label class="btn sm ghost">Elegir<input type="file" accept="audio/*,.mp3,.m4a" data-k="${k}"></label>`}</li>`).join('')}</ul><p style="font-size:14px">${Sonidos.CREDITOS} De reserva: «Good King Wenceslas», Airmen of Note (dominio público). «Airport Lounge», «Night in Venice», «Dirt Rhodes» y «Deadly Roulette», <a href="https://incompetech.com" target="_blank" rel="noopener">Kevin MacLeod (incompetech.com)</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>, con el volumen y los agudos ajustados.</p></details><p style="font-size:14px;margin:.6em 0 0"><a href="creditos.html" target="_blank" rel="noopener">De quién son las fotos de los juegos</a></p>`;
 if(!d.open)d.showModal();
}
document.addEventListener('click',e=>{if(e.target.closest('[data-mus]'))panelMusica()});
/* en la tele, siempre a mano: abajo a la izquierda, o con la tecla S */
{const pon=()=>{if(!document.body.classList.contains('entele')||document.getElementById('sonido'))return;const b=document.createElement('button');b.id='sonido';b.dataset.mus='';b.title='Sonido (tecla S)';b.setAttribute('aria-label','Sonido: música y comentarios');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor"/><path d="M16 8.500q3 3.500 0 7M18.500 6q5 6 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';document.body.append(b)};setInterval(pon,500);
 addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='s'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!document.body.classList.contains('entele')||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;e.preventDefault();panelMusica()})}
/* y desde el móvil que lleva el mando (movil.js): {a:'vm'|'ve'|'vv',v:0-100}, {a:'voz'} o {a:'mudo'} */
function oyeSonido(m){
 if(['vm','ve','vv'].includes(m.a)&&m.v>=0&&m.v<=100)volumen(m.a,Math.round(m.v)/100);else if(m.a==='voz'&&!!m.v!==Voz.puesta())Voz.cambia();else if(m.a==='mudo')silencio(!!m.v);else return;
 const d=$('musd');if(d&&d.open)panelMusica();emitir()}
const sonidoMovil=()=>({vm:Math.round(S.vm*100),vv:Math.round(S.vv*100),c:Voz.hay()?Voz.puesta()?1:0:-1,mu:S.muted?1:0});
/* canciones incluidas: van cifradas y solo se abren con la clave del enlace privado */
async function abrirIncluidas(clave){
 toast('Preparando la música…');
 try{const b=Uint8Array.from(atob(clave.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),k=await crypto.subtle.importKey('raw',b,'AES-GCM',false,['decrypt']);
  await Promise.all(Object.keys(PISTAS).map(async n=>{const r=await fetch('musica/'+n+'.bin');if(!r.ok)throw 0;const d=new Uint8Array(await r.arrayBuffer());await ponerPista(n,new File([await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},k,d.slice(12))],n+'.mp3',{type:'audio/mpeg'}))}));
  toast('Música lista en este aparato')}catch(e){toast('No se ha podido cargar la música. Abre otra vez el enlace')}
}
