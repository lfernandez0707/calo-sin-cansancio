/* ================= MÓVIL de cada jugador ================= */
let M=null,E=null,redM=null,pend=null,bor={},firma='',ultV=0,ultT=0,fin=0;
const memo=(k,v)=>{try{if(v===undefined)return localStorage.getItem('calo-'+k);localStorage.setItem('calo-'+k,v)}catch(e){return null}};
const yo=()=>E&&E.js.find(p=>p.id===M.id);
const vibra=p=>{try{navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)&&navigator.vibrate(p)}catch(e){}};
async function abrirMovil(codigo){
 document.body.classList.add('enmovil');let id=memo('id-'+codigo);
 M={codigo,id,n:memo('nombre')||'',dentro:!!id,red:false};if(!id)M.id=azar(8);
 pintarM();
 try{redM=await conectar(codigo,false,oirM,v=>{M.red=v;if(v&&M.dentro)hola(1);marca()})}catch(e){$('app').innerHTML='<section class="hoja"><h2>No se puede conectar</h2><p>Abre la web con https y revisa internet.</p></section>';return}
 setInterval(()=>{if(M.dentro)hola();if(pend&&E&&pend.k===E.k&&redM)redM.decir(pend);marca()},2500);
 setInterval(()=>{const t=$('mt');if(t&&fin)t.textContent=Math.max(0,Math.ceil((fin-Date.now())/1000))},300);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(M.dentro)hola(1);despierta()}});
}
let wl=null;async function despierta(){try{wl=await navigator.wakeLock.request('screen')}catch(e){}}
const hola=ya=>redM&&redM.decir({t:'hola',id:M.id,n:M.n,ya:ya||!E?1:0});
function marca(){const e=$('mred');if(e)e.textContent=!M.red?'Conectando…':M.dentro&&Date.now()-ultT>9000?'Buscando la tele…':''}
function oirM(m){
 if(m.t!=='e'||m.v<=ultV)return;ultV=m.v;ultT=Date.now();const antes=E;E=m;if(!M.dentro)return;fin=m.seg?Date.now()+m.seg*1000:0;const p=yo();
 if(!p){hola(1);if(antes)return;marca();return}
 if(pend&&(pend.k!==m.k||p.ok))pend=null;
 if(!antes||antes.k!==m.k||antes.fase!==m.fase){if(!antes||antes.k!==m.k||m.fase==='votar')bor={};if(m.fase==='jugar')vibra(80);if(m.fase==='reveal'&&m.d.pts&&m.d.pts[M.id]){vibra([60,40,60]);confetti(90)}}
 const s=JSON.stringify([m.fase,m.k,p.ok,p.s,m.cap,m.sig,m.fase==='juicio'?m.d.op:0,['sala','votar'].includes(m.fase)||m.juego==='quien'?m.js.map(x=>x.id+x.on):0]);
 if(s!==firma){firma=s;pintarM()}marca();
}
function manda(v){pend={t:'r',id:M.id,k:E.k,v};redM.decir(pend);vibra(30);const b=$('envia');if(b){b.disabled=true;b.textContent='Enviando…'}}
const cabM=p=>`<header class="mc" style="--c:${p.c}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b><span>${p.s} ${p.s===1?'calada':'caladas'}</span></header>`;
const mando=()=>E.cap===M.id&&E.sig&&!(E.fase==='juicio'&&E.d.juez===M.id)?`<div class="mandom"><span>Llevas el mando</span><button class="btn big red" data-m="sig">${esc(E.sig)}</button>${E.fase==='jugar'?'<button class="btn ghost" data-m="otra">Cambiar pregunta</button>':''}</div>`:'';
const espera=(t,x)=>`<div class="espera"><h2>${t}</h2>${x?`<p>${x}</p>`:''}</div>`;
const tiempo=()=>fin?`<span class="mt" id="mt">${E.seg}</span>`:'';
const pregunta=t=>`<div class="pm"><h2>${esc(t)}</h2>${tiempo()}</div>`;
const gente=(yoTambien)=>`<div class="names">${E.js.filter(p=>yoTambien||p.id!==M.id).map(p=>`<button data-m="vota" data-id="${esc(p.id)}">${caraSVG(p.f,p.c)}${esc(p.n)}</button>`).join('')}</div>`;
function pintarM(){
 const a=$('app');
 if(!M.dentro){a.innerHTML=`<section class="hoja mov"><h1>${cut('Calo sin Cansancio')}</h1><label for="nom">¿Cómo te llamas?</label><input id="nom" maxlength="14" autocomplete="off" value="${esc(M.n)}"><button class="btn big red" data-m="entra">Entrar en la sala ${esc(M.codigo)}</button><p class="status" id="mred"></p></section>`;return}
 const p=yo();if(!p){a.innerHTML=`<section class="hoja mov">${espera('Entrando en la sala '+esc(M.codigo),'Comprueba que el código coincide con el de la tele y que la tele sigue encendida.')}<p class="status" id="mred"></p><button class="btn ghost" data-m="sal">Usar otro código</button></section>`;marca();return}
 const f=E.fase,g=E.juego,d=E.d;let h='';
 if(f==='sala')h=espera('¡Estás dentro!','Busca tu retrato en la tele.')+(E.cap===M.id&&!E.sig?'<p class="note">Llevas el mando. En cuanto entre alguien más, podrás empezar.</p>':'');
 if(f==='ruleta')h=espera('A la ruleta',E.cap===M.id?'':'Mira la tele: está a punto de girar.');
 if(f==='gira')h=espera('Girando…','¿Qué tocará?');
 if(f==='cartel')h=`<div class="dm">${DIB[g]()}</div>`+espera(esc(E.nombre),'Las reglas están en la tele.');
 if(f==='jugar'){
  if(g==='bicho')h=d.bicho===M.id?`<div class="secreto b"><span>Tú eres</span><b>el bicho raro</b></div><p>No sabes la palabra. Escucha las pistas, disimula y que no te pillen.</p>`:`<div class="secreto"><span>La palabra es</span><b>${esc(d.pal)}</b></div><p>Da una pista en voz alta, sin decir la palabra. Hay alguien que no la conoce.</p>`;
  else if(p.ok)h=espera('¡Respuesta enviada!','Ahora mira la tele.');
  else if(g==='time'){h=`<div class="pm"><h2>¿Dónde y cuándo?</h2>${tiempo()}</div><img class="fm" src="${esc(d.img)}" alt="La foto de la tele">${mapHTML('pmap')}<label for="ano">¿En qué año?</label><div class="yr"><button class="btn sm ghost" data-m="ano" data-d="-10">−10</button><button class="btn sm ghost" data-m="ano" data-d="-1">−1</button><input id="ano" inputmode="numeric" maxlength="4" value="${bor.y||1975}"><button class="btn sm ghost" data-m="ano" data-d="1">+1</button><button class="btn sm ghost" data-m="ano" data-d="10">+10</button></div><button class="btn big red" id="envia" data-m="time">Enviar</button>`}
  else if(g==='cerca')h=pregunta(d.q)+`<input id="cif" class="tin" inputmode="decimal" autocomplete="off" aria-label="Tu cifra" placeholder="Tu cifra" value="${esc(bor.v||'')}"><button class="btn big red" id="envia" data-m="cerca">Enviar</button>`;
  else if(g==='amigo')h=pregunta(d.prota===M.id?'Te toca decir la verdad':'¿Qué va a contestar?')+`<p class="qm">${esc(d.q)}</p><input id="txt" class="tin" maxlength="80" autocomplete="off" aria-label="Tu respuesta" placeholder="${d.prota===M.id?'Tu respuesta sincera':'Lo que crees que dirá'}" value="${esc(bor.v||'')}"><button class="btn big red" id="envia" data-m="amigo">Enviar</button>`;
  else if(g==='reto')h=pregunta('Escribe 5: '+d.q)+`<div class="cinco">${[0,1,2,3,4].map(i=>`<input id="r${i}" maxlength="30" autocomplete="off" aria-label="Respuesta ${i+1}" placeholder="${i+1}" value="${esc((bor.r||[])[i]||'')}">`).join('')}</div><button class="btn big red" id="envia" data-m="reto">Enviar</button>`;
  else if(g==='quien')h=pregunta(d.q)+gente(true)}
 if(f==='votar')h=p.ok?espera('Voto guardado','Que no se te note en la cara.'):pregunta('¿Quién es el bicho raro?')+gente(false);
 if(f==='juicio'){
  if(d.juez!==M.id)h=espera('Toca decidir','Mira la tele.');
  else if(g==='amigo')h=`<h2>¿Quién ha acertado?</h2><p class="qm">${esc(d.q)}</p>${d.op.map(o=>`<button class="juz ${o.si?'si':''}" data-m="juez" data-id="${esc(o.id)}" data-si="${o.si?'':1}" aria-pressed="${!!o.si}"><span>${esc((E.js.find(x=>x.id===o.id)||{}).n||'')}</span><b>${esc(o.tx)}</b><i>${o.si?'✓ Acierto':'No'}</i></button>`).join('')}<button class="btn big red" data-m="listo">Dar las caladas</button>`;
  else h=`<h2>¿Algo que no valga?</h2><p>Categoría: ${esc(d.q)}. Toca para tachar. Lo repetido ya no cuenta.</p>${d.op.map(o=>`<div class="tach"><span>${esc((E.js.find(x=>x.id===o.id)||{}).n||'')}</span>${o.items.map((x,i)=>`<button class="${x.no||x.rep?'no':''}" ${x.rep?'disabled':''} data-m="tacha" data-id="${esc(o.id)}" data-i="${i}" data-no="${x.no?'':1}">${esc(x.tx)}</button>`).join('')||'<em>En blanco</em>'}</div>`).join('')}<button class="btn big red" data-m="listo">Dar las caladas</button>`}
 if(f==='reveal'){const n=d.pts&&d.pts[M.id]||0,r=d.res&&d.res[M.id];h=`<div class="premio ${n?'':'cero'}">${n?`<b class="sello">+${n} ${n===1?'calada':'caladas'}</b>`:'<b>Esta vez, nada</b>'}</div>${d.sol?`<p class="qm">${esc(d.sol)}</p>`:''}${g==='time'&&r?`<p>Te has quedado a ${fmt(r.km)} km y ${r.dy===1?'1 año':r.dy+' años'}.</p>`:''}${g==='cerca'&&r!==undefined?`<p>Tú dijiste ${fmt(r)}.</p>`:''}`}
 if(f==='tabla'||f==='podio'){const pos=E.js.filter(x=>x.s>p.s).length+1;h=`<div class="puesto"><b>${pos}º</b><p>de ${E.js.length}, con ${p.s} ${p.s===1?'calada':'caladas'}</p></div>`+(f==='podio'&&pos===1?espera('¡Has ganado!'):'')}
 a.innerHTML=`<section class="hoja mov">${cabM(p)}${h}${mando()}<p class="status" id="mred"></p></section>`;
 if($('pmap')){if(!bor.p)delete MAPS.pmap;mapInit('pmap',q=>{bor.p=q},bor.p||null)}scrollTo(0,0);
}
const ACM={
 entra(){const n=$('nom').value.trim();if(!n){toast('Escribe tu nombre');return}A();M.n=n;M.dentro=true;memo('nombre',n);memo('id-'+M.codigo,M.id);despierta();hola(1);pintarM()},
 sal(){try{localStorage.removeItem('calo-id-'+M.codigo)}catch(e){}location.hash='';location.reload()},
 sig(b){b.disabled=true;setTimeout(()=>b.disabled=false,2500);redM.decir({t:'sig',id:M.id,k:E.k,fase:E.fase});vibra(30)},
 otra(b){b.disabled=true;setTimeout(()=>b.disabled=false,2500);redM.decir({t:'otra',id:M.id,k:E.k})},
 ano(b){const i=$('ano');i.value=(parseInt(i.value,10)||1975)+ +b.dataset.d;bor.y=+i.value},
 time(){const y=parseInt($('ano').value,10);if(!bor.p){toast('Toca el mapa para marcar el sitio');return}if(!(y>=1800&&y<=2030)){toast('Pon un año válido');return}manda({lat:bor.p.lat,lon:bor.p.lon,y})},
 cerca(){const v=num($('cif').value);if(v===null){toast('Tiene que ser un número');return}manda(v)},
 amigo(){const v=$('txt').value.trim();if(!v){toast('Escribe una respuesta');return}manda(v)},
 reto(){const v=[0,1,2,3,4].map(i=>$('r'+i).value.trim()).filter(Boolean);if(!v.length){toast('Escribe al menos una');return}manda(v)},
 vota(b){document.querySelectorAll('.names button').forEach(x=>x.disabled=true);b.classList.add('el');manda(b.dataset.id)},
 juez(b){redM.decir({t:'juez',id:M.id,k:E.k,a:b.dataset.id,si:!!b.dataset.si})},
 tacha(b){redM.decir({t:'juez',id:M.id,k:E.k,a:b.dataset.id,i:+b.dataset.i,no:!!b.dataset.no})},
 listo(b){b.disabled=true;setTimeout(()=>b.disabled=false,2500);redM.decir({t:'listo',id:M.id,k:E.k})}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-m]'),z=e.target.closest('[data-a=mz]');if(z)return mapZoom(z.dataset.m,+z.dataset.z);if(b&&M&&ACM[b.dataset.m])ACM[b.dataset.m](b)});
document.addEventListener('input',e=>{const i=e.target.id;if(i==='cif'||i==='txt')bor.v=e.target.value;if(i==='ano')bor.y=parseInt(e.target.value,10)||0;if(/^r\d$/.test(i)){bor.r=bor.r||[];bor.r[+i[1]]=e.target.value}});
document.addEventListener('keydown',e=>{if(!M||e.key!=='Enter'||e.target.tagName!=='INPUT')return;const n=/^r([0-3])$/.exec(e.target.id);if(n){e.preventDefault();$('r'+(+n[1]+1)).focus();return}const b=$('envia')||document.querySelector('[data-m=entra]');e.target.blur();if(b)b.click()});
