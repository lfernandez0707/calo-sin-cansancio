/* Canciones propias: se guardan solo en este aparato (IndexedDB) y nunca se suben.
   La banda de jazz toca cuando faltan, o alternando con ellas. */
const PISTAS={intro:{t:'Inicio y podio',v:.75,re:/intro|grand|prix/i},tension:{t:'Mientras respondéis',v:.55,re:/tensi|suspens/i},ambiente:{t:'Resto del tiempo',v:.4,re:/ambient|celtic|elf|forest/i}};
const AU={},banda=music;let sonando=null,turno=0;
let modo='mezcla';try{modo=localStorage.getItem('calo-modo')||'mezcla'}catch(e){}
/* volumen de la música y de los efectos, de 0 a 1; 0,8 es el nivel normal */
try{const v=JSON.parse(localStorage.getItem('calo-vol'))||{};for(const k of ['vm','ve'])if(v[k]>=0&&v[k]<=1)S[k]=v[k]}catch(e){}
for(const k of ['vm','ve'])if(S[k]===undefined)S[k]=.8;
const volCancion=k=>Math.min(1,PISTAS[k].v*fuerza(S.vm));
function volumen(k,v){S[k]=v;try{localStorage.setItem('calo-vol',JSON.stringify({vm:S.vm,ve:S.ve}))}catch(e){}
 if(ac&&ac.musica)(k==='vm'?ac.musica:ac.efectos).gain.setTargetAtTime(fuerza(v),ac.currentTime,.04);
 if(k==='vm'&&sonando&&AU[sonando]&&!S.muted){const o=AU[sonando];clearInterval(o.iv);o.a.volume=volCancion(sonando);o.a.muted=!v}}
const MODOS={mezcla:'Canciones y banda, alternando',canciones:'Solo mis canciones',banda:'Solo la banda'};
const tocaCancion=id=>modo==='canciones'||(modo==='mezcla'&&(id==='intro'||turno%2===0));
const bd=()=>new Promise((ok,no)=>{const r=indexedDB.open('calo-musica',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const bdOp=async(modo,f)=>{const d=await bd();try{return await new Promise((ok,no)=>{const t=d.transaction('p',modo),r=f(t.objectStore('p'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
function montar(k,f){quitarAu(k);const a=new Audio(URL.createObjectURL(f.b));a.loop=k!=='intro';a.preload='auto';AU[k]={a,n:f.n,iv:0};if(k==='intro')a.onended=()=>{if(MUS.cur==='intro')music('ambiente')}}
function quitarAu(k){const o=AU[k];if(!o)return;clearInterval(o.iv);o.a.pause();URL.revokeObjectURL(o.a.src);delete AU[k];if(sonando===k)sonando=null}
function fundir(k,a1,ms){const o=AU[k],de=o.a.volume,t0=performance.now();clearInterval(o.iv);o.iv=setInterval(()=>{const q=Math.min(1,(performance.now()-t0)/ms);o.a.volume=Math.max(0,Math.min(1,de+(a1-de)*q));if(q>=1){clearInterval(o.iv);if(!a1)o.a.pause()}},40)}
const tocar=k=>{const p=AU[k].a.play();if(p)p.catch(()=>{})};
music=function(id,otra){
 if(id&&id===MUS.cur&&!otra)return;
 if(id==='intro'||id==='tension')turno++;
 const canta=id&&AU[id]&&tocaCancion(id);
 if(sonando&&AU[sonando]&&(sonando!==id||!canta))fundir(sonando,0,700);sonando=null;
 if(!canta){banda(id,otra);return}
 banda(null);MUS.cur=id;sonando=id;const o=AU[id];if(otra||id==='intro'||o.a.ended)o.a.currentTime=0;
 if(S.muted)return;o.a.volume=0;o.a.muted=!S.vm;tocar(id);fundir(id,volCancion(id),600);
};
/* los navegadores no dejan sonar nada hasta el primer toque */
function desbloquear(){if(ac||MUS.cur)A();for(const k in AU){const o=AU[k];if(o.ya)continue;
 if(k===sonando){if(S.muted)continue;if(!o.a.paused){o.ya=1;continue}const p=o.a.play();if(p)p.then(()=>{o.ya=1}).catch(()=>{});continue}
 o.a.muted=true;const p=o.a.play();if(p)p.then(()=>{o.ya=1;if(sonando!==k)o.a.pause();o.a.muted=false}).catch(()=>{o.a.muted=false})}}
['touchend','pointerup','click','keydown'].forEach(e=>addEventListener(e,desbloquear,true));
function silencio(v){S.muted=v;if(!sonando){const c=MUS.cur;MUS.cur=null;banda(c)}if(sonando&&AU[sonando]){clearInterval(AU[sonando].iv);if(v)AU[sonando].a.pause();else{AU[sonando].a.volume=volCancion(sonando);AU[sonando].a.muted=!S.vm;tocar(sonando)}}}
async function cargarMusica(){Banda.prepara();for(const k in PISTAS){if(AU[k])continue;try{const f=await bdOp('readonly',s=>s.get(k));if(f&&!AU[k]){const era=MUS.cur===k;montar(k,f);if(era){MUS.cur=null;music(k)}}}catch(e){}}}
async function ponerPista(k,file){const f={n:file.name,b:file};const era=MUS.cur===k;montar(k,f);if(era){MUS.cur=null;music(k)}try{await bdOp('readwrite',s=>s.put(f,k))}catch(e){toast('Suena ahora, pero no se ha podido guardar en este aparato')}}
async function repartirPistas(fs,k){
 fs=[...fs].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|ogg|wav|aac)$/i.test(f.name));if(!fs.length){toast('Elige archivos de audio');return}
 if(k)await ponerPista(k,fs[0]);
 else{const libres=Object.keys(PISTAS),resto=[];for(const f of fs){const c=libres.find(x=>PISTAS[x].re.test(f.name));if(c){libres.splice(libres.indexOf(c),1);await ponerPista(c,f)}else resto.push(f)}for(const f of resto){const c=libres.shift();if(c)await ponerPista(c,f)}}
 panelMusica();
}
function panelMusica(){
 let d=$('musd');if(!d){d=document.createElement('dialog');d.id='musd';document.body.appendChild(d);
  d.onchange=e=>{if(e.target.dataset.v==='ve')ding();if(e.target.type==='file')repartirPistas(e.target.files,e.target.dataset.k)};
  d.oninput=e=>{const k=e.target.dataset.v;if(k){volumen(k,e.target.value/100);e.target.nextElementSibling.textContent=e.target.value+' %'}};
  d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='fin')d.close();if(b.dataset.w){modo=b.dataset.w;try{localStorage.setItem('calo-modo',modo)}catch(x){}turno=modo==='mezcla'?1:0;const c=MUS.cur;MUS.cur=null;music(c);panelMusica()}if(b.dataset.x==='son'){silencio(!S.muted);panelMusica()}if(b.dataset.q){const k=b.dataset.q,era=MUS.cur===k;quitarAu(k);if(era){MUS.cur=null;music(k)}try{await bdOp('readwrite',s=>s.delete(k))}catch(x){}panelMusica()}}}
 d.innerHTML=`<h2>Música</h2><p>La banda de jazz fusion improvisa: cada partida suena distinta.</p>${Object.keys(AU).length?`<div class="modos">${Object.keys(MODOS).map(k=>`<button class="btn sm ${modo===k?'':'ghost'}" data-w="${k}" aria-pressed="${modo===k}">${MODOS[k]}</button>`).join('')}</div>`:''}${[['vm','Volumen de la música'],['ve','Volumen de los efectos']].map(([k,t])=>`<label style="display:flex;justify-content:flex-start;gap:12px;margin:4px 0;color:inherit"><span style="flex:0 0 11em">${t}</span><input type="range" min="0" max="100" step="5" value="${Math.round(S[k]*100)}" data-v="${k}" style="position:static;opacity:1;flex:1;min-width:0;width:auto;height:44px;padding:0;border:0;background:none;font-size:16px;accent-color:#a8261c"><output style="flex:0 0 3.4em;text-align:right">${Math.round(S[k]*100)} %</output></label>`).join('')}<p>Elige canciones guardadas en este aparato. Se quedan aquí, no se suben a internet.</p><label class="btn red">Elegir las tres a la vez<input type="file" accept="audio/*,.mp3,.m4a" multiple></label><ul>${Object.keys(PISTAS).map(k=>`<li><div><b>${PISTAS[k].t}</b><span>${AU[k]?esc(AU[k].n):'La banda de jazz'}</span></div>${AU[k]?`<button class="btn sm ghost" data-q="${k}">Quitar</button>`:`<label class="btn sm ghost">Elegir<input type="file" accept="audio/*,.mp3,.m4a" data-k="${k}"></label>`}</li>`).join('')}</ul><div class="row"><button class="btn ghost" data-x="son">Sonido: ${S.muted?'no':'sí'}</button><button class="btn" data-x="fin">Listo</button></div>`;
 if(!d.open)d.showModal();
}
document.addEventListener('click',e=>{if(e.target.closest('[data-mus]'))panelMusica()});
/* canciones incluidas: van cifradas y solo se abren con la clave del enlace privado */
async function abrirIncluidas(clave){
 toast('Preparando la música…');
 try{const b=Uint8Array.from(atob(clave.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),k=await crypto.subtle.importKey('raw',b,'AES-GCM',false,['decrypt']);
  await Promise.all(Object.keys(PISTAS).map(async n=>{const r=await fetch('musica/'+n+'.bin');if(!r.ok)throw 0;const d=new Uint8Array(await r.arrayBuffer());await ponerPista(n,new File([await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},k,d.slice(12))],n+'.mp3',{type:'audio/mpeg'}))}));
  toast('Música lista en este aparato')}catch(e){toast('No se ha podido cargar la música. Abre otra vez el enlace')}
}
