/* ================= CARA A CARA =================
   Página de la tele, sin móviles y sin servidores: sortea quién juega contra quién, explica el juego y cuenta los puntos.
   Usa de comun.js el sonido, el confeti y el aviso; de cara-sorteo.js el sorteo y de cara-juegos.js los juegos.
   Los nombres salen de comun.js, o de este navegador (calo-familia) si se han corregido.
   calo-cara lo guarda todo con personajes (@1, @2…), no nombres. Los puntos y quién ha jugado se cuentan siempre de `hist`,
   y por eso deshacer nunca los descuadra. */
(()=>{
const TOTAL=AFORO,LARGO=14,IDS=Array.from({length:TOTAL},(_,i)=>'@'+(i+1)),F=Sorteo.FORMATOS;
const lee=k=>{try{const o=JSON.parse(localStorage.getItem(k));return o&&typeof o==='object'?o:null}catch(e){return null}};
let avisado=0;const guarda=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o))}catch(e){if(!avisado++)toast('Este navegador no deja guardar: no recargues la página')}};
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let fam={},est={},anima=0,elige='',marcados=[],pedido='',visto=0,tVisto=0,reloj=0,ultSeg=-1,editando=false;
const JUEGO=id=>JuegosCara.find(j=>j.id===id);
function leeEstado(){
 const g=lee('calo-cara')||{},ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},li=x=>Array.isArray(x)?x:[];
 est={estan:Array.isArray(g.estan)?IDS.filter(x=>g.estan.includes(x)):[...IDS],edad:ob(g.edad),mezcla:!!g.mezcla,off:li(g.off).filter(JUEGO),base:ob(g.base),hist:li(g.hist).filter(p=>p&&JUEGO(p.j)&&F[p.f]&&Array.isArray(p.eq)),pasados:li(g.pasados),usadas:ob(g.usadas),ult:g.ult||'',mudo:!!g.mudo,pant:g.pant||'quien',ronda:null};
 const r=g.ronda;if(r&&JUEGO(r.j)&&F[r.f]&&Array.isArray(r.eq)&&r.eq.every(Array.isArray)&&Array.isArray(r.resto)&&r.eq.flat().every(x=>IDS.includes(x)))est.ronda={...r,corre:false}; /* tras recargar, el cronómetro espera en pausa */
 if(!['quien','ronda','marca','podio'].includes(est.pant)||est.pant==='ronda'&&!est.ronda||est.pant==='marca'&&!est.hist.length)est.pant='quien';
 S.muted=est.mudo}
const apunta=()=>guarda('calo-cara',est);
const nombre=id=>String(fam[id]||'').trim()||'Personaje '+id.slice(1),CARA=id=>`img/corto/g${id.slice(1)}.webp?c=7`,busto=id=>`<img class="busto" src="${CARA(id)}" alt="">`; /* la misma dirección en la precarga y en DIBUJOS de sw-cara.js: si no, sin red no salen */
const cuentas=()=>Sorteo.cuentas(est.hist,est.base),activos=()=>JuegosCara.filter(j=>!est.off.includes(j.id)),posibles=()=>activos().filter(j=>Sorteo.caben(j,est.estan.length).length);
const pon=(id,f)=>{const e=$(id);if(e)e.onclick=f};
const boton=(id,t,c='sm ghost',x='')=>`<button class="btn ${c}" id="${id}" ${x}>${t}</button>`;
const prin=(id,t)=>boton(id,t,'big red','data-prin');
const varios=(n,uno,mas)=>n===1?'1 '+uno:n+' '+mas;

/* ---------- puntos ---------- */
function clasifica(){const t={},j=cuentas().jug;est.hist.forEach(p=>Object.entries(p.pts||{}).forEach(([x,n])=>t[x]=(t[x]||0)+n));
 const l=IDS.filter(x=>est.estan.includes(x)||t[x]).map(p=>({p,s:t[p]||0}));l.forEach(a=>a.n=1+l.filter(b=>b.s>a.s).length);return l.sort((a,b)=>a.n-b.n||(j[b.p]||0)-(j[a.p]||0)||IDS.indexOf(a.p)-IDS.indexOf(b.p))}
const equipo=(r,i)=>r.f==='1c1'?nombre(r.eq[i][0]):r.eq.length<2?(r.f==='trio'?'Los tres':'Todos'):i?'Equipo azul':'Equipo rojo';
const elEquipo=(r,i)=>r.f==='1c1'?nombre(r.eq[i][0]):i?'el equipo azul':'el equipo rojo';

/* ---------- la ronda ---------- */
function carta(j,otra){ /* sin repetir hasta gastar el mazo */
 let u=(est.usadas[j.id]||[]).filter(i=>i<j.mazo.length);if(u.length>=j.mazo.length)u=u.slice(-1);
 const l=j.mazo.map((_,i)=>i).filter(i=>!u.includes(i)&&i!==otra),x=l[Sorteo.azar(l.length)];est.usadas[j.id]=[...u,x];return x}
function sortea(j,f,evita){
 const n=est.estan.length,c=cuentas(),lleva=Sorteo.espera(est.estan,c);f=f||Sorteo.formato(j,n,c,lleva,est.mezcla);
 const r=Sorteo.reparte(f,est.estan,c,{edad:est.edad,mezcla:est.mezcla,evita});
 est.ronda={j:j.id,f,...r,fase:'sorteo',turno:0,ti:0,resta:0,corre:false,tarj:[]};est.pant='ronda';elige='';apunta();pinta();animar()}
function nueva(){
 if(est.estan.length<3){toast('Hacen falta al menos 3 personas');est.pant='quien';apunta();return pinta()}
 const j=Sorteo.juego(activos(),est.estan.length,est.hist,est.pasados,est.ult,Sorteo.espera(est.estan,cuentas()));
 if(!j){toast('Con esta gente no cabe ningún juego de los marcados');est.pant='quien';apunta();return pinta()}
 est.ult=j.id;sortea(j)}
/* un juego elegido en la portada (cara.html#juego=…). La primera vez, antes se dice quién está */
function elPedido(){const j=JUEGO(pedido);if(!j)return false;
 if(est.estan.length<3||!Sorteo.caben(j,est.estan.length).length){est.pant='quien';toast(est.estan.length<3?'Hacen falta al menos 3 personas':`«${j.nombre}» no se puede jugar con ${est.estan.length} personas`);apunta();pinta();return true}
 pedido='';est.ult=j.id;sortea(j);return true}
/* si alguien se va o llega con la ronda en marcha, se arregla con lo justo */
function encajaGente(){
 const r=est.ronda;if(!r||r.fase==='hecha')return;const hay=x=>est.estan.includes(x),j=JUEGO(r.j),c=cuentas();
 if(!Sorteo.caben(j,est.estan.length).includes(r.f)&&r.f!=='mitades'||est.estan.length<r.eq.flat().filter(hay).length){est.ronda=null;return}
 if(r.f==='todos')r.eq=[[...r.eq[0].filter(hay),...est.estan.filter(x=>!r.eq[0].includes(x))]];
 else{const antes=r.resto.map(x=>x.id).join();let fuera=est.estan.filter(x=>!r.eq.flat().includes(x)).sort((a,b)=>(c.jug[a]||0)-(c.jug[b]||0));
  r.eq=r.eq.map(e=>e.map(x=>hay(x)?x:fuera.shift()));if(r.eq.flat().some(x=>!x)){est.ronda=null;return}
  if(fuera.slice().sort().join()!==antes.split(',').sort().join())r.resto=Sorteo.reparteResto(fuera,c)}}
function cambia(a,b){const r=est.ronda,t=x=>x===a?b:x===b?a:x;r.eq=r.eq.map(e=>e.map(t));r.resto=r.resto.map(o=>({...o,id:t(o.id)}));r.mezcla=true}
/* los ganadores suman lo mismo sea cual sea el equipo. El reparto queda escrito en la partida */
function acaba(txt,pts,gana){
 const r=est.ronda;for(const k in pts)if(!pts[k])delete pts[k];
 if(r.corr!==undefined){est.hist[r.corr]={...est.hist[r.corr],pts,txt,gana};return vuelve('Resultado corregido')}
 est.hist.push({j:r.j,f:r.f,eq:r.eq,resto:r.resto,pts,txt,gana});r.fase='hecha';r.corre=false;est.pant='marca';apunta();pinta();
 if(gana.length){fanfare();if(!quieto())confetti(200)}else buzz()}

/* corregir un juego ya apuntado, aunque se hayan jugado más: se vuelve a preguntar quién ganó y luego se sigue donde se estaba.
   La ronda en marcha espera dentro de la que se corrige (antes), así que recargar no la pierde */
function corrige(i){const p=est.hist[i];if(!p)return;const antes={ronda:est.ronda,pant:est.pant};if(antes.ronda)antes.ronda.corre=false;
 est.ronda={j:p.j,f:p.f,eq:p.eq,resto:p.resto||[],mezcla:true,turno:0,ti:0,resta:0,tarj:[],fase:'gana',corr:i,antes};marcados=[];est.pant='ronda';apunta();pinta()}
function vuelve(t){const a=est.ronda.antes||{};est.ronda=a.ronda||null;est.pant=a.pant==='marca'&&est.hist.length||a.pant==='podio'?a.pant:'quien';apunta();pinta();if(t)toast(t)}
function historial(){const d=$('seguro');d.className='ancho';
 d.innerHTML=`<h2>¿Qué resultado está mal?</h2><div class="lisj lisr">${est.hist.map((p,i)=>`<button class="btn" data-r="${i}"><b>${i+1}. ${JUEGO(p.j).nombre}</b><small>${esc(p.txt||'')}</small></button>`).reverse().join('')}</div><div class="row">${boton('listo','Cerrar','ghost','autofocus')}</div>`;
 $('listo').onclick=()=>d.close();d.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{d.close();corrige(+b.dataset.r)});d.showModal()}

/* ---------- cronómetro ---------- */
const tiempos=()=>{const r=est.ronda,j=JUEGO(r.j);return Reglamento.tramos(j,r.f,r.eq.length).map(x=>[x.t+(x.e<0?'':`: ${equipo(r,x.e)}${x.v?` (${x.v} de ${j.vueltas})`:''}`),x.s,x.e])};
const paso=r=>JUEGO(r.j).turnos?r.turno:r.ti,seg=ms=>Math.ceil(ms/1000);
function ponPaso(i){const r=est.ronda;if(JUEGO(r.j).turnos)r.turno=i;else r.ti=i;r.resta=tiempos()[i][1]*1000;r.corre=false;visto=0;ultSeg=-1;apunta();pinta()}
let marca0=0;
function corre(si){const r=est.ronda;A();r.corre=si;marca0=performance.now();ultSeg=seg(r.resta);if(si)tone(660,.15,'triangle',.2);apunta();pinta()}
/* La bomba: aquí hace de bomba la tele. Si se recarga o se sale de la pantalla, se apaga y se vuelve a encender */
let mch=null,cMecha=0;
function enciende(){const r=est.ronda,t=performance.now();A();mch={ini:t,fin:t+Mecha.dura(r.eq.flat().length),p:Mecha.prisa()};r.corre=true;apunta();pinta();tictac(r)}
function tictac(r){
 clearTimeout(cMecha);if(est.ronda!==r||est.pant!=='ronda'||r.fase!=='juego'||!r.corre)return;const t=performance.now();
 if(t>=mch.fin){r.corre=false;r.fase='gana';marcados=[];apunta();Mecha.bum();suenaFin('¡BUM!');pinta();return}
 Mecha.tic();const e=$('mecha');if(e){e.classList.remove('tic');void e.offsetWidth;e.classList.add('tic')}cMecha=setTimeout(tictac,Math.min(mch.fin-t,Mecha.espera(t-mch.ini,mch.p)),r)}
function pMecha(r,j){
 const c=j.mazo[r.tarj[0]].replace(/^./,x=>x.toLowerCase());
 $('app').innerHTML=`<section class="hoja juego">${cabeza(r)}<div class="mecha"><div class="bbs" id="mecha">${Mecha.svg(r.corre?'arde':'')}</div><div><p>${j.tarjeta}</p><strong>${c}</strong><p>${r.corre?'Una cada uno, sin repetir. <b>En la mano, sin lanzarla.</b>':'Coged el objeto blando. Cuando estéis en corro, encended la mecha.'}</p></div></div>
 <div class="row pie">${r.corre?boton('apaga','Parar y repetir'):prin('va','Encender la mecha')+boton('otrat','Otra categoría')+boton('reglas','Reglas')+boton('pasa','Otro juego')+boton('gente','Quién juega')}${mudo()}</div></section>`;
 pon('va',enciende);pon('apaga',()=>{r.corre=false;apunta();pinta()});pon('otrat',()=>{r.tarj[0]=carta(j,r.tarj[0]);apunta();pinta()});
 pon('reglas',()=>{r.fase='reglas';apunta();pinta()});pon('pasa',()=>{est.pasados.push(j.id);nueva()})}
function late(){
 const r=est.ronda;if(est.pant!=='ronda'||!r||r.fase!=='juego'||!r.corre||JUEGO(r.j).mecha)return;
 const t=performance.now();r.resta=Math.max(0,r.resta-(t-marca0));marca0=t;const s=seg(r.resta);if(s===ultSeg)return;ultSeg=s;apunta();
 if(s>0&&s<=5)tone(s===1?1100:880,.12,'triangle',.3);else if(s>0&&s<=10)hit(0,.25,.05,1800);
 verReloj();if(!s){r.corre=false;apunta();buzz();hit(0,.8,.8,2500);suenaFin();pinta()}}
function suenaFin(t='¡Tiempo!'){const e=$('tiempo');e.innerHTML='<b>'+t+'</b>';e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,1500)}
function verReloj(){const e=$('reloj'),r=est.ronda;if(!e)return;const s=seg(r.resta),tot=tiempos()[paso(r)][1];e.querySelector('b').textContent=s;e.style.setProperty('--q',r.resta/(tot*1000));e.classList.toggle('poco',s<=10)}

/* ---------- pantallas ---------- */
function pinta(){
 editando=false;const p=est.pant,r=est.ronda;document.body.dataset.p=p==='ronda'?r.fase:p;
 if(p==='quien')pQuien();else if(p==='marca')pMarca();else if(p==='podio')pPodio();else({sorteo:pSorteo,reglas:pReglas,juego:pJuego,gana:pGana}[r.fase]||pMarca)();
 pon('gente',()=>{est.pant='quien';if(r)r.corre=false;apunta();pinta()});pon('tabla',()=>{est.pant='podio';if(r)r.corre=false;apunta();pinta()});
 pon('mudo',()=>{est.mudo=S.muted=!S.muted;apunta();pinta()});
 const q=document.querySelector('[data-prin]');if(q)q.focus({preventScroll:true})}
const mudo=()=>boton('mudo',S.muted?'Poner sonido':'Quitar sonido');
function pregunta(t,p,si,f){const d=$('seguro');d.className='';d.innerHTML=`<h2>${t}</h2><p>${p}</p><div class="row">${boton('segno','Cancelar','ghost','autofocus')}${boton('segsi',si,'red')}</div>`;$('segno').onclick=()=>d.close();$('segsi').onclick=()=>{d.close();f()};d.showModal()}

const EDAD={'':'Normal',p:'Peque',m:'Mayor'};
function pQuien(){
 const n=est.estan.length,v=posibles().length,marcha=est.ronda&&est.ronda.fase!=='hecha',ya=est.hist.length;
 Filtro.pon($('app'),`<section class="hoja quienes"><header><h1>Cara a cara</h1><p>Sin móviles: la tele sortea, explica y cuenta los puntos. <b>Tocad las caras de quien esté: ${varios(n,'persona','personas')}.</b></p></header>
 ${Filtro.caja('quien')}<div class="gale">${IDS.map(x=>{const si=est.estan.includes(x),e=est.edad[x]||'';return `<div class="per${si?'':' no'}"><button class="quita" data-x="${x}" aria-pressed="${si}">${busto(x)}<span>${esc(nombre(x))}</span></button><button class="edad e${e}" data-queda data-e="${x}" aria-label="Edad de ${esc(nombre(x))}: ${EDAD[e]}">${EDAD[e]}</button></div>`}).join('')}</div>
 <div class="row pie">${prin('juega',pedido?`¡A jugar: ${JUEGO(pedido).nombre}!`:ya||marcha?'¡Seguir jugando!':'¡A jugar!')}${boton('losj',`Juegos: ${activos().length} de ${JuegosCara.length}`)}${boton('mez',`Un peque y un mayor por equipo: ${est.mezcla?'sí':'no'}`,'sm '+(est.mezcla?'teal':'ghost'),`aria-pressed="${est.mezcla}"`)}${boton('todos',n===TOTAL?'Quitar a todos':'Marcar a todos')}${boton('nombres','Nombres')}${ya?boton('tabla','Marcador')+boton('cero','Empezar de cero'):''}${mudo()}<a class="btn sm ghost" href="index.html">Al juego</a></div>
 <p class="nota">${n<3?'Hacen falta al menos 3 personas.':!v?'Con esta gente no cabe ningún juego de los marcados: marcad más.':est.mezcla&&['p','m'].some(t=>est.estan.filter(x=>est.edad[x]===t).length<2)?'Para mezclar edades hacen falta dos peques y dos mayores: tocad «Normal» debajo de cada cara.':'Podéis volver aquí en cualquier momento si alguien llega o se va.'}</p></section>`);
 document.querySelectorAll('.quita').forEach(b=>b.onclick=()=>{const x=b.dataset.x;if(est.estan.includes(x))est.estan=est.estan.filter(y=>y!==x);else{est.estan=IDS.filter(y=>y===x||est.estan.includes(y));est.base=Sorteo.entra(x,est.estan,est.hist,est.base)}apunta();pinta();const o=document.querySelector(`[data-x="${x}"]`);if(o)o.focus()});
 document.querySelectorAll('.edad').forEach(b=>b.onclick=()=>{const x=b.dataset.e,o=['','p','m'];est.edad[x]=o[(o.indexOf(est.edad[x]||'')+1)%3];if(!est.edad[x])delete est.edad[x];apunta();pinta();const q=document.querySelector(`[data-e="${x}"]`);if(q)q.focus()});
 pon('juega',()=>{A();if(n<3)return toast('Hacen falta al menos 3 personas');if(pedido)return elPedido();if(marcha){encajaGente();if(est.ronda){est.pant='ronda';apunta();return pinta()}}nueva()});
 pon('todos',()=>{if(n===TOTAL)est.estan=[];else for(const x of IDS)if(!est.estan.includes(x)){est.estan=IDS.filter(y=>y===x||est.estan.includes(y));est.base=Sorteo.entra(x,est.estan,est.hist,est.base)}apunta();pinta()});
 pon('mez',()=>{est.mezcla=!est.mezcla;apunta();pinta()});pon('nombres',escribe);pon('losj',eligeJuegos);
 pon('cero',()=>pregunta('¿Empezar de cero?','Se borran los puntos y quién ha jugado. La gente, las edades y los juegos marcados se quedan.','Empezar de cero',()=>{Object.assign(est,{hist:[],base:{},pasados:[],ult:'',ronda:null,usadas:{},pant:'quien'});apunta();pinta()}))}
function eligeJuegos(){const d=$('seguro');d.className='ancho';d.innerHTML=`<h2>¿Qué juegos pueden salir?</h2><div class="lisj">${JuegosCara.map(j=>`<label><input type="checkbox" value="${j.id}"${est.off.includes(j.id)?'':' checked'}><span><b>${j.nombre}</b><small>${j.formatos.map(f=>F[Array.isArray(f)?f[0]:f].n).join(', ')}${j.material?'. Hace falta material':''}</small></span></label>`).join('')}</div><div class="row">${boton('listo','Listo','red','autofocus')}</div>`;
 d.onchange=()=>{est.off=[...d.querySelectorAll('input:not(:checked)')].map(i=>i.value);apunta()};$('listo').onclick=()=>d.close();d.onclose=()=>{d.onchange=d.onclose=null;if(est.pant==='quien')pinta()};d.showModal()}

const ficha=(x,c='')=>`<button class="fic ${c}" style="--l:${largo(x)}" data-f="${x}" aria-pressed="${elige===x}">${busto(x)}<span>${esc(nombre(x))}</span></button>`;
const largo=x=>Math.max(4,...nombre(x).split(/\s+/).map(p=>p.length));
const estatica=x=>`<figure class="fic" style="--l:${largo(x)}">${busto(x)}<figcaption><span>${esc(nombre(x))}</span></figcaption></figure>`;
const bando=(r,i,f=ficha)=>{const j=JUEGO(r.j),t=j.turnos&&j.papeles?(i+r.turno)%2:i,p=j.papeles&&r.f!=='todos'&&j.papeles[t];
 return `<div class="bando b${i} n${r.eq[i].length>4?r.eq[i].length>8?16:8:r.eq[i].length}">${r.f==='1c1'&&!p?'':`<h2>${r.f==='1c1'||r.f==='trio'?p:equipo(r,i)+(p?`: ${p.toLowerCase()}`:'')}</h2>`}<div class="fics">${r.eq[i].map(x=>f(x)).join('')}</div></div>`};
const bandos=(r,f)=>`<div class="bandos u${r.eq.length}">${r.eq.map((_,i)=>bando(r,i,f)).join('<i class="vs">contra</i>')}</div>`;
const cabeza=r=>`<header><p class="fmt">${r.corr===undefined?'':'Corregir · '}Juego ${(r.corr===undefined?est.hist.length:r.corr)+1} · ${F[r.f].n}</p><h1>${JUEGO(r.j).nombre}</h1></header>`;
function pSorteo(){
 const r=est.ronda,j=JUEGO(r.j),fs=Sorteo.caben(j,est.estan.length);
 $('app').innerHTML=`<section class="hoja sorteo">${cabeza(r)}${bandos(r)}
 ${r.resto.length?`<ul class="resto r${r.resto.length>10?3:r.resto.length>5?2:1}">${r.resto.map(o=>`<li class="${o.juez?'juez':''}">${ficha(o.id,'mini')}<small>${o.rol}</small></li>`).join('')}</ul>`:'<p class="nota">Hoy juega todo el mundo: aquí no mira nadie.</p>'}
 <p class="nota" id="pista">${elige?`¿Por quién cambiamos a ${esc(nombre(elige))}? Toca otra cara.`:r.mezcla?'':'Esta vez no sale un peque y un mayor en cada equipo: así nadie juega de menos.'}</p>
 <div class="row pie">${prin('vale','¿Cómo se juega?')}${boton('otra','Volver a sortear')}${r.f!=='todos'?boton('camb',elige?'No cambiar':'Cambiar a alguien'):''}${boton('pasa','Otro juego')}${fs.length>1?boton('form','Otro formato'):''}${boton('gente','Quién juega')}${est.hist.length?boton('tabla','Marcador'):''}</div></section>`;
 pon('vale',()=>{if(anima)return paraAnima();r.fase='reglas';elige='';apunta();pinta()});
 pon('otra',()=>sortea(j,r.f,r.eq));
 pon('camb',()=>{paraAnima();if(elige){elige='';return pinta()}$('pista').textContent='Toca la cara de quien sale y luego la de quien entra.'});
 pon('pasa',()=>{est.pasados.push(j.id);nueva()});
 pon('form',()=>sortea(j,fs[(fs.indexOf(r.f)+1)%fs.length]));
 if(r.f!=='todos')document.querySelectorAll('.sorteo .fic').forEach(b=>b.onclick=()=>{paraAnima();const x=b.dataset.f;if(!elige)elige=x;else{if(elige!==x)cambia(elige,x);elige='';apunta()}pinta()})}
/* el sorteo ya está hecho y guardado: esto solo lo enseña */
function animar(){
 clearInterval(anima);anima=0;if(quieto())return fanfare();
 const l=[...document.querySelectorAll('.bandos .fic')],caras=est.estan,app=$('app');if(!l.length)return;app.classList.add('girando');
 const fin=l.map((_,i)=>9+Math.round(i*Math.min(5,24/l.length)));let n=0;
 const fuera=l.map(b=>b.dataset.f);
 anima=setInterval(()=>{n++;l.forEach((b,i)=>{if(b.dataset.ok)return;const ya=n>=fin[i],x=ya?fuera[i]:caras[Sorteo.azar(caras.length)];b.querySelector('img').src=CARA(x);b.querySelector('span').textContent=ya?nombre(x):'¿?';if(ya){b.dataset.ok=1;b.classList.add('cae');tone(520+i*45,.18,'triangle',.2)}});
  if(n%2)hit(0,.18,.04,2200);if(l.every(b=>b.dataset.ok)){clearInterval(anima);anima=0;app.classList.remove('girando');ding()}},85)}
function paraAnima(){if(!anima)return;clearInterval(anima);anima=0;$('app').classList.remove('girando');pinta()}
const POSES=8,ICO=j=>(j.mecha?'':'c_')+j.id; /* el dibujo del juego, el mismo que en la ruleta: iconos.js */
function pReglas(){
 const r=est.ronda,j=JUEGO(r.j),p=Reglamento.pasos(j,r.f);
 $('app').innerHTML=`<section class="hoja reglas">${cabeza(r)}<div class="cuerpo"><ol class="tres">${p.map((t,i)=>`<li><b>${i+1}</b><span>${t}</span></li>`).join('')}</ol>${Iconos.de(ICO(j),()=>`<img class="pose" src="img/corto/pose${JuegosCara.indexOf(j)%POSES+1}.webp" alt="">`,'pose')}</div>
 <ul class="avisos">${j.material?`<li><b>Hace falta</b> ${j.material}.</li>`:''}<li><b>Sentados</b> ${j.sentado}</li><li><b>${r.resto.length?'Quien mira':'Sin jurado'}</b> ${r.resto.length?j.juez:r.f==='todos'?'Decidís entre todos.':'Decidís entre los dos equipos. Si no os ponéis de acuerdo, empate.'}</li></ul>
 <div class="row pie">${prin('vale',j.mecha?'¡Listos! A la bomba':j.mazo?'¡Listos! A la tarjeta':'¡Listos! Al reloj')}${boton('atras','Ver los equipos')}${boton('pasa','Otro juego')}${boton('gente','Quién juega')}</div></section>`;
 pon('vale',()=>{A();if(!r.tarj.length){for(let i=Reglamento.cartas(j,r.f);i--;)r.tarj.push(carta(j));r.turno=r.ti=0;r.resta=tiempos()[0][1]*1000}r.fase='juego';apunta();pinta()});
 pon('atras',()=>{r.fase='sorteo';apunta();pinta()});pon('pasa',()=>{est.pasados.push(j.id);nueva()})}
function pJuego(){
 if(JUEGO(est.ronda.j).mecha)return pMecha(est.ronda,JUEGO(est.ronda.j));
 const r=est.ronda,j=JUEGO(r.j),T=tiempos(),i=paso(r),s=seg(r.resta),ent=r.resta>=T[i][1]*1000,ult=i>=T.length-1,k=Reglamento.carta(r.tarj,r.turno),tap=Reglamento.oculta(j,visto,ent&&!r.corre),de=T[i][2];
 $('app').innerHTML=`<section class="hoja juego">${cabeza(r)}<div class="cuerpo"><div class="izq">
 ${j.mazo?`<div class="tarj${tap?' tapada':''}"><p>${j.tarjeta}</p>${tap?`<strong>Tarjeta tapada</strong>${j.tapada==='reloj'?'<small>Sale en cuanto arranque el reloj.</small>':boton('ensena',j.tapada==='queda'?'Enseñarla':'Enseñarla 8 segundos','teal')+`<small>${j.avisoTapa||Reglamento.AVISO}</small>`}`:`<strong>${j.mazo[k]}</strong>`}</div>`:`<div class="tarj"><p>${r.resto.length?'Quien mira':'A tener en cuenta'}</p><strong class="men">${r.resto.length?j.juez:'Decidís entre los dos equipos'}</strong></div>`}
 ${bandos(r,estatica)}</div>
 <div class="der"><p class="fmt">${esc(T[i][0])}</p><div id="reloj" class="reloj"><b>${s}</b><small>${s===1?'segundo':'segundos'}</small></div>
 ${!s?ult?prin('gana','¿Quién ha ganado?'):prin('sigue',j.turnos?`Turno: ${esc(equipo(r,T[i+1][2]))}`:T[i+1][0]):prin('va',r.corre?'Parar':ent?'¡Empezar!':'Seguir')}</div></div>
 <div class="row pie">${s?ult?boton('gana','Acabar ya: ¿quién ha ganado?'):boton('sigue',j.turnos?`Pasar ${r.f==='1c1'?'a ':'al '}${esc(elEquipo(r,T[i+1][2]).replace(/^el /,''))}`:'Pasar a: '+T[i+1][0].toLowerCase()):''}${!ent?boton('repon','Reiniciar el reloj'):''}${i?boton('antes',j.turnos?'Volver al turno anterior':'Volver al paso anterior'):''}${j.mazo?boton('otrat','Cambiar por otra'):''}${boton('reglas','Reglas')}${boton('pasa','Otro juego')}${boton('gente','Quién juega')}${mudo()}</div></section>`;
 verReloj();if(j.turnos&&r.eq.length>1)document.querySelectorAll('.bando').forEach((b,x)=>b.classList.toggle('espera',!j.papeles&&x!==de));
 pon('va',()=>corre(!r.corre));pon('repon',()=>ponPaso(i));pon('sigue',()=>ponPaso(i+1));pon('antes',()=>ponPaso(i-1));
 pon('gana',()=>{r.corre=false;r.fase='gana';marcados=[];apunta();pinta()});
 pon('otrat',()=>{const x=Math.min(r.turno,r.tarj.length-1);r.tarj[x]=carta(j,r.tarj[x]);visto=0;ponPaso(i)});
 pon('reglas',()=>{r.corre=false;r.fase='reglas';apunta();pinta()});pon('pasa',()=>{est.pasados.push(j.id);nueva()});
 pon('ensena',()=>{visto=1;clearTimeout(tVisto);if(j.tapada!=='queda')tVisto=setTimeout(()=>{visto=0;if(est.pant==='ronda'&&est.ronda.fase==='juego')pinta()},8000);pinta()})}
const da=(l,n)=>Object.fromEntries(l.map(x=>[x,n]));
function pGana(){
 const r=est.ronda,j=JUEGO(r.j),res=r.f==='todos'&&j.todos||j.res,[a,b]=r.eq;let h,t='¿Quién ha ganado?';
 const op=(id,txt,sub,l,c='')=>`<button class="op ${c}" id="${id}">${l?`<div class="fics m${l.length>4?8:l.length}">${l.map(busto).join('')}</div>`:''}<strong>${esc(txt)}</strong><small>${sub}</small></button>`;
 if(res==='equipos')h=op('g0',equipo(r,0),'2 puntos cada persona',a,'b0')+op('ge','Empate','1 punto cada persona','', 'em')+op('g1',equipo(r,1),'2 puntos cada persona',b,'b1');
 else if(res==='repartir'){t='¿Qué han hecho?';h=op('ra','Roba '+elEquipo(r,0),'3 puntos; el otro, nada',a,'b0')+`<div class="pila">${op('rr','Los dos reparten','2 puntos cada persona','','em')}${op('rn','Los dos roban','Nadie se lleva nada','','em')}</div>`+op('rb','Roba '+elEquipo(r,1),'3 puntos; el otro, nada',b,'b1')}
 else if(res==='trio'){t='¿Ha adivinado el público de quién era?';h=op('ts','No: ¡ha colado!','2 puntos para cada uno de los tres',a,'b0')+op('tn','Sí, lo han pillado','1 punto para cada persona del público',r.resto.map(x=>x.id),'b1')}
 else if(res==='coop'){t='¿Ha salido bien?';h=op('cs','¡Conseguido!','1 punto para todo el mundo','','b0')+op('cn','No ha salido','Sin puntos','','em')}
 else{t=res==='cae'?'¿Quién la tenía en la mano?':'¿Quién ha aguantado hasta el final?';h=`<div class="gale elegir">${a.map(x=>`<div class="per"><button class="quita" data-g="${x}" aria-pressed="${marcados.includes(x)}">${busto(x)}<span>${esc(nombre(x))}</span></button></div>`).join('')}</div>`}
 $('app').innerHTML=`<section class="hoja gana">${cabeza(r)}<h2>${t}</h2><div class="ops">${h}</div><div class="row pie">${res==='cae'?prin('cae',marcados.length?'1 punto para los demás':'No pierde nadie'):res==='uno'?prin('uno',marcados.length?'2 puntos para '+varios(marcados.length,'persona','personas'):'No ha ganado nadie'):''}${r.corr===undefined?boton('atras','Volver al juego')+boton('sin','Dejarlo sin apuntar'):boton('atras','Dejarlo como estaba')+boton('sin','Quitar este juego')}</div></section>`;
 const g=i=>acaba(`¡Gana ${elEquipo(r,i)}!`,da(r.eq[i],2),r.eq[i]);
 pon('g0',()=>g(0));pon('g1',()=>g(1));pon('ge',()=>acaba('¡Empate!',da([...a,...b||[]],1),[...a,...b||[]]));
 pon('ra',()=>acaba(`¡Roba ${elEquipo(r,0)}!`,da(a,3),a));pon('rb',()=>acaba(`¡Roba ${elEquipo(r,1)}!`,da(b,3),b));pon('rr',()=>acaba('¡Han repartido!',da([...a,...b],2),[...a,...b]));pon('rn',()=>acaba('Han robado todos: nadie se lleva nada',{},[]));
 pon('ts',()=>acaba('¡Han engañado al público!',da(a,2),a));pon('tn',()=>{const l=r.resto.map(x=>x.id);acaba('¡El público los ha pillado!',da(l,1),l)});
 pon('cs',()=>acaba('¡Conseguido entre todos!',da(a,1),a));pon('cn',()=>acaba('Esta vez no ha salido',{},[]));
 document.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>{const x=e.dataset.g;marcados=marcados.includes(x)?marcados.filter(y=>y!==x):res==='cae'?[x]:[...marcados,x];pinta()});
 pon('cae',()=>{const l=marcados.length?a.filter(x=>!marcados.includes(x)):[];acaba(marcados.length?`¡Le ha explotado a ${nombre(marcados[0])}!`:'Esta vez no pierde nadie',da(l,1),l)});
 pon('uno',()=>acaba(!marcados.length?'No ha aguantado nadie':marcados.length===1?`¡Gana ${nombre(marcados[0])}!`:'¡Aguantan '+marcados.length+'!',da(marcados,2),[...marcados]));
 if(r.corr!==undefined){pon('atras',()=>vuelve());pon('sin',()=>pregunta('¿Quitar este juego?','Se borra del marcador, con los puntos que dio.','Quitar',()=>{est.hist.splice(r.corr,1);vuelve('Juego quitado')}));return}
 pon('atras',()=>{r.fase='juego';apunta();pinta()});pon('sin',()=>{est.pasados.push(j.id);nueva()})}
const puntos=n=>n===1?'1 punto':n+' puntos';
const tabla=l=>`<ol class="tabla t${l.length>16?22:l.length>12?16:l.length>8?12:8}">${l.map(o=>`<li class="${o.n===1&&o.s?'lider':''}"><b>${o.n}</b>${busto(o.p)}<span>${esc(nombre(o.p))}</span><i>${o.s}</i></li>`).join('')}</ol>`;
function pMarca(){
 const u=est.hist[est.hist.length-1];if(!u){est.pant='quien';return pQuien()}const l=u.gana||[];
 $('app').innerHTML=`<section class="hoja marca"><header><p class="fmt">Juego ${est.hist.length} · ${JUEGO(u.j).nombre}</p><h1>${esc(u.txt)}</h1></header>
 ${l.length&&l.length<=8?`<div class="ganan">${l.map(busto).join('')}</div>`:''}${tabla(clasifica())}
 <div class="row pie">${prin('mas','Siguiente juego')}${boton('desh','Corregir el resultado')}${est.hist.length>1?boton('cor','Corregir otro juego'):''}${boton('gente','Quién juega')}${boton('tabla','Podio')}${mudo()}</div></section>`;
 pon('mas',nueva);pon('cor',historial);pon('desh',()=>{const p=est.hist.pop();if(!est.ronda||est.ronda.j!==p.j)est.ronda={j:p.j,f:p.f,eq:p.eq,resto:p.resto,mezcla:true,turno:0,ti:0,resta:0,tarj:[]};est.ronda.fase='gana';marcados=[];est.pant='ronda';apunta();pinta()})}
function pPodio(){
 const l=clasifica(),hay=l.some(o=>o.s),g=n=>hay?l.filter(o=>o.n===n&&o.s):[],resto=l.filter(o=>!(o.s&&o.n<4)),
 col=n=>{const c=g(n);return `<div class="col p${n}${c.length>1?' varios':''}${c.length>4?' muchos':''}${c.length>9?' turba':''}"><div class="cs">${c.map(o=>`<figure>${busto(o.p)}<figcaption>${esc(nombre(o.p))}</figcaption></figure>`).join('')}</div><div class="blk"><b>${n}</b>${c.length?puntos(c[0].s):''}</div></div>`};
 $('app').innerHTML=`<section class="podioc"><div class="podioa">${col(2)}${col(1)}${col(3)}</div><div class="hoja lado"><h1>${hay?'El podio':'Aún no hay puntos'}</h1><p>${varios(est.hist.length,'juego jugado','juegos jugados')}</p>${tabla(resto)}<div class="row pie">${prin('vuelve','Seguir jugando')}${est.hist.length?boton('cor','Corregir un resultado'):''}${boton('gente','Quién juega')}<a class="btn sm ghost" href="index.html">Al juego</a></div></div></section>`;
 pon('cor',historial);pon('vuelve',()=>{if(est.ronda&&est.ronda.fase!=='hecha'){est.pant='ronda';encajaGente();if(est.ronda){apunta();return pinta()}}nueva()});
 if(hay){fanfare();if(!quieto())confetti(260)}}

/* ---------- nombres: los mismos de todo el juego ---------- */
function escribe(){
 $('app').innerHTML=`<section class="hoja escribe"><h1>¿Quiénes sois?</h1><p>Un nombre por personaje. Lo que cambies se queda en este navegador. También se puede pegar la lista entera en la primera casilla.</p><form id="fn"><div class="lineas">${IDS.map(x=>`<label>${busto(x)}<input maxlength="${LARGO}" value="${esc(String(fam[x]||''))}" aria-label="Personaje ${x.slice(1)}" autocomplete="off" spellcheck="false"></label>`).join('')}</div><div class="row"><button class="btn red">Guardar</button>${boton('nada','Cancelar','ghost','type="button"')}</div></form></section>`;
 editando=true;document.body.dataset.p='nombres';const c=[...document.querySelectorAll('.lineas input')];pon('nada',pinta);
 c.forEach((e,i)=>e.onpaste=k=>{const l=k.clipboardData.getData('text').split(/\r?\n|,/).map(x=>x.trim());while(l.length&&!l[l.length-1])l.pop();if(l.length<2)return;k.preventDefault();l.slice(0,TOTAL-i).forEach((x,q)=>c[i+q].value=x.slice(0,LARGO))});
 $('fn').onsubmit=k=>{k.preventDefault();ponNombres(c.map(e=>e.value.trim()));pinta()}}
function ponNombres(v){fam=leeFamilia();IDS.forEach((x,i)=>{if(v[i])fam[x]=v[i];else delete fam[x]});fam.fijo=1;guarda('calo-familia',fam)}
/* enlace privado #familia=…: el mismo que entienden la tele y la ruleta. Los nombres se quitan de la dirección */
function deEnlace(){const q=new URLSearchParams(location.hash.slice(1)),b=q.get('familia');if(JUEGO(q.get('juego')))pedido=q.get('juego');if(location.hash)history.replaceState(null,'',location.pathname+location.search);if(b===null)return;
 try{ponNombres(nombresDeEnlace(b));toast('La familia ya está en esta tele')}catch(e){toast('Ese enlace de la familia está incompleto')}}

/* barra o Intro: el botón principal de cada pantalla; en otro botón o en una casilla hacen lo suyo */
function teclas(e){if(e.key!==' '&&e.key!=='Enter'||editando||document.querySelector('dialog[open]'))return;const f=document.activeElement;
 if(f&&f!==document.body&&!f.hasAttribute('data-prin')&&/^(BUTTON|A)$/.test(f.tagName)&&!f.disabled)return;
 e.preventDefault();if(e.repeat)return;const p=document.querySelector('[data-prin]');if(p)p.click()}
async function despierta(){try{await navigator.wakeLock.request('screen')}catch(e){}}
/* una sola pestaña: si no, cada una guardaría encima de la otra */
const candado=roba=>new Promise(ok=>{if(!navigator.locks)return ok(true);let mio=false;navigator.locks.request('calo-cara',roba?{steal:true}:{ifAvailable:true},l=>{ok(!!l);if(l){mio=true;return new Promise(()=>{})}}).catch(()=>{if(mio)location.reload();else ok(false)})});
/* los dibujos y las letras se quedan en memoria: si se va internet, la página sigue entera */
const DIBUJOS=[];
function precarga(){for(const u of['img/corto/fondo.webp',...IDS.map(CARA),...Array.from({length:POSES},(_,i)=>`img/corto/pose${i+1}.webp`),...JuegosCara.map(j=>`img/iconos/${ICO(j)}.webp`)]){const i=new Image();i.src=u;DIBUJOS.push(i);if(i.decode)i.decode().catch(()=>{})}
 if(document.fonts)for(const f of['20px Chango','700 20px "Oleo Script Swash Caps"','600 20px Vollkorn','800 20px Vollkorn'])document.fonts.load(f,'Aáñ¿¡').catch(()=>{})}
/* copia para abrirla o recargarla sin internet. En local, solo con ?sw=si */
function sinRed(){if(!('serviceWorker'in navigator))return;const local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname),q=new URLSearchParams(location.search).get('sw');
 if(q==='no')return navigator.serviceWorker.getRegistrations().then(l=>l.forEach(r=>{if(r.scope.endsWith('/cara.html'))r.unregister()}));if(local&&q!=='si')return;
 navigator.serviceWorker.register('sw-cara.js',{scope:'cara.html',updateViaCache:'none'}).catch(()=>{})}
const abrePedido=()=>{if(!pedido)return false;if((lee('calo-cara')||{}).estan)return elPedido();est.pant='quien';return false};
async function abre(roba){
 let mia=false;for(let i=0;i<8&&!(mia=await candado(roba));i++)await new Promise(f=>setTimeout(f,250));
 if(!mia){$('app').innerHTML='<section class="hoja escribe"><h1>Ya está abierto en otra pestaña</h1><p>Solo una puede llevar el marcador. Si lo traes aquí, la otra se para.</p><p class="row"><button class="btn red" id="trae">Seguir aquí</button></p></section>';$('trae').onclick=()=>abre(true);return}
 leeEstado();deEnlace();fam=leeFamilia();addEventListener('keydown',teclas);addEventListener('hashchange',()=>{if(location.hash){deEnlace();fam=leeFamilia();if(!editando&&!abrePedido())pinta()}});
 /* los de cantar o escuchar y la bomba encendida, en silencio */
 Sonidos.pagina(()=>{const p=est.pant,r=est.ronda;if(p==='quien')return'sala';if(p==='marca')return'tabla';if(p==='podio')return'victoria';if(!r||r.fase!=='juego')return r&&(r.fase==='gana'||r.fase==='hecha')?'resultados':'navidad';
  if(['cancion','suena'].includes(r.j)||r.j==='bomba'&&r.corre)return'';return r.corre&&r.resta>0&&r.resta<10000?['ultimos',.6]:[Sonidos.caracter('c_'+r.j),.45]});
 addEventListener('pointerdown',()=>A(),{passive:true});if(!abrePedido())pinta();setInterval(late,100);despierta();document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()})}
precarga();sinRed();abre();
})();
