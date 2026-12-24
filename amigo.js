/* ================= RULETA DEL AMIGO INVISIBLE =================
   Página suelta: decide en qué orden escoge cada uno. Usa de comun.js el sonido, el confeti y el tictac.
   Los nombres están solo en este navegador (calo-familia); aquí no va ninguno, que el repositorio es público.
   calo-amigo guarda personajes (@1…@16), no nombres: sal = los que ya han salido, va = el de la tirada en marcha. */
let spinning=false; /* lo mira spinTicks() */
const TOTAL=16,LARGO=14,IDS=Array.from({length:TOTAL},(_,i)=>'@'+(i+1)),COLORES=['#c8281c','#1f6f78','#e09a1c','#2f6b3a','#7a3b6b','#c2571a'];
const lee=k=>{try{const o=JSON.parse(localStorage.getItem(k));return o&&typeof o==='object'?o:null}catch(e){return null}},guarda=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o))}catch(e){toast('Este navegador no deja guardar: no recargues la página')}};
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let fam=lee('calo-familia')||{},est={sal:[],va:null},giro=0,girando=false,editando=false,abierta=0,lista=[];
{const g=lee('calo-amigo');if(g&&Array.isArray(g.sal))est={sal:[...new Set(g.sal)].filter(x=>IDS.includes(x)),va:IDS.includes(g.va)?g.va:null}}
const nombre=id=>String(fam[id]||'').trim(),busto=id=>`<img class="busto" src="img/corto/g${id.slice(1)}.webp" alt="">`;
const vivos=()=>IDS.filter(nombre),quedan=()=>vivos().filter(id=>!est.sal.includes(id));
/* el último no se guarda: sale solo cuando no queda nadie más */
const orden=()=>{const o=est.sal.filter(nombre),q=quedan();return q.length===1&&o.length?[...o,q[0]]:o};
const apunta=()=>guarda('calo-amigo',est);
/* azar uniforme: se descartan los números que harían más probables a los primeros */
function sorteo(n){const b=new Uint32Array(1),tope=2**32-2**32%n;do crypto.getRandomValues(b);while(b[0]>=tope);return b[0]%n}

/* la flecha está a la derecha, para que el nombre elegido se lea en horizontal: el sector i va de i·a a (i+1)·a grados */
function disco(l){
 const n=l.length,a=360/n,R=94,xy=(g,r)=>`${(r*Math.cos(g*Math.PI/180)).toFixed(3)} ${(r*Math.sin(g*Math.PI/180)).toFixed(3)}`;let p='',t='',c='';
 l.forEach((id,i)=>{const col=i&&i===n-1&&i%COLORES.length===0?COLORES[2]:COLORES[i%COLORES.length];
  p+=`<path data-id="${id}" d="M0 0L${xy(i*a,R)}A${R} ${R} 0 ${a>180?1:0} 1 ${xy((i+1)*a,R)}Z" fill="${col}" stroke="#1b120c" stroke-width="2.2" stroke-linejoin="round"/>`;
  t+=`<g transform="rotate(${(i+.5)*a}) translate(88.5 0)"><text class="nom" text-anchor="end" dy=".35em">${esc(nombre(id))}</text></g>`});
 for(let i=0;i<32;i++)c+=`<circle cx="${xy(i*11.25,98.5).replace(' ','" cy="')}" class="lz ${i%2?'o':''}" r="1.7" fill="${i%2?'#f0b428':'#fff6dc'}"/>`;
 return `<svg viewBox="-104 -104 208 208"><circle r="103" fill="#1b120c"/>${p}${t}<circle r="${R}" fill="none" stroke="#1b120c" stroke-width="2.4"/>${c}<circle r="18.5" fill="#1b120c"/><circle r="16.5" fill="#fdf4da"/><clipPath id="cc"><circle r="16.5"/></clipPath><g clip-path="url(#cc)"><image href="img/corto/p1.webp" x="-17" y="-16" width="34" height="35" preserveAspectRatio="xMidYMin meet"/></g></svg>`}
/* cada nombre, lo más grande que quepa entre el centro y el borde: primero se estrecha la letra y, si no basta, se achica */
function encaja(){const t=document.querySelectorAll('.nom'),s=Math.min(15,9.8*TOTAL/t.length),HUECO=64;t.forEach(e=>{e.removeAttribute('transform');e.setAttribute('font-size',s);const w=e.getComputedTextLength(),x=Math.min(1,Math.max(.7,HUECO/w));if(w*x>HUECO)e.setAttribute('font-size',s*HUECO/(w*x));if(x<1)e.setAttribute('transform',`scale(${x} 1)`)})}

const fila=(id,i)=>`<li><b>${i+1}</b>${busto(id)}<span>${esc(nombre(id))}</span></li>`;
function pinta(){
 const o=orden(),q=quedan(),fin=q.length<2,bot=`<p class="row mandos"><button class="btn sm ghost" id="atras"${o.length?'':' disabled'}>Deshacer el último</button><button class="btn sm ghost" id="nuevo"${o.length?'':' disabled'}>Empezar de nuevo</button><button class="btn sm ghost" id="nombres">Corregir nombres</button><a class="btn sm ghost" href="index.html">Volver al juego</a></p>`;
 editando=false;lista=q;{const a=360/q.length;giro=(Math.round(giro/a)-.5)*a} /* parada, la flecha nunca señala una raya */
 $('app').innerHTML=fin?`<section class="hoja final"><h1>¡Ya está el orden!</h1><ol>${o.map(fila).join('')}</ol>${bot}</section>`:
 `<section class="mesa"><div class="wheelbox"><div class="flecha"><svg class="pointer" viewBox="0 0 40 46"><path d="M4 3h32l-4 18-12 24L8 21Z" fill="#c8281c" stroke="#1b120c" stroke-width="3" stroke-linejoin="round"/></svg></div><div class="wheel" id="wheel" style="transform:rotate(${giro}deg)">${disco(q)}</div></div>
 <div class="hoja lado"><h1>El amigo invisible</h1><p class="cuantos">${o.length?`Quedan ${q.length} por salir`:`${q.length} en la ruleta. A quien le toque, escoge.`}</p><button class="btn big red" id="gira">¡Girar!</button>${o.length?`<ol>${o.map(fila).join('')}</ol>`:''}${bot}</div></section>`;
 if(!fin){encaja();$('gira').onclick=girar;$('gira').focus({preventScroll:true})}
 $('atras').onclick=deshacer;$('nuevo').onclick=()=>$('seguro').showModal();$('nombres').onclick=escribe;
}
function girar(){
 if(girando||abierta||editando||lista.length<2)return;A();
 const n=lista.length,a=360/n,i=sorteo(n);girando=spinning=true;
 /* se apunta ya: recargar a media vuelta no da otra oportunidad */
 est.va=lista[i];apunta();document.querySelectorAll('#app button').forEach(b=>b.disabled=true);
 const w=$('wheel'),corto=quieto(),meta=-(i+.5)*a+(sorteo(1001)/1000-.5)*a*.7;w.getBoundingClientRect();
 giro+=(corto?0:2160)+((meta-giro)%360+360)%360;w.style.transform=`rotate(${giro}deg)`;spinTicks(n);
 let ya=false;const fin=()=>{if(ya)return;ya=true;clearTimeout(r);parar()},r=setTimeout(fin,corto?1100:6200);
 w.addEventListener('transitionend',e=>{if(e.target===w)setTimeout(fin,350)});
}
function parar(){const id=est.va;girando=spinning=false;est.va=null;if(!est.sal.includes(id))est.sal.push(id);apunta();anuncia(id)}
function anuncia(id){
 const o=orden(),k=o.indexOf(id)+1,ult=k===vivos().length,c=$('carta');abierta=Date.now();
 c.innerHTML=`<div class="rayos"></div><p class="turno">${ult?'Y para terminar':k===1?'Escoge en primer lugar':'Turno '+k}</p>${busto(id)}<h2>¡Te toca escoger, <strong style="--l:${nombre(id).length+1}">${esc(nombre(id))}!</strong></h2><button class="btn big red" id="sigue">${ult?'Ver el orden':'Seguir'}</button>`;
 c.dataset.id=id;c.hidden=false;$('sigue').onclick=sigue;$('sigue').focus({preventScroll:true});fanfare();if(!quieto())confetti(280)}
function sigue(){
 if(!abierta||Date.now()-abierta<700)return;const id=$('carta').dataset.id,q=quedan();abierta=0;
 if(q.length===1&&q[0]!==id)return anuncia(q[0]);
 $('carta').hidden=true;pinta()}
function deshacer(){if(girando||abierta)return;const o=orden(),u=o.filter(id=>est.sal.includes(id)).pop();if(!u)return;est.sal=est.sal.filter(x=>x!==u);apunta();const v=o.slice(o.indexOf(u)).map(nombre);pinta();toast(v.length>1?'Vuelven a la ruleta: '+v.join(' y '):v[0]+' vuelve a la ruleta')}
$('seguro').addEventListener('close',()=>{const d=$('seguro');if(d.returnValue==='si'){est={sal:[],va:null};apunta();pinta()}d.returnValue=''});

/* la lista: una línea por personaje, para que cada nombre conserve su caricatura */
function escribe(){
 if(girando||abierta)return;editando=true;const hay=vivos().length>1;
 $('app').innerHTML=`<form class="hoja escribe" novalidate><h1>¿Quién entra en la ruleta?</h1><p>Un nombre por línea. Quien no participe, en blanco.</p><div class="lineas">${IDS.map((id,i)=>`<label>${busto(id)}<input maxlength="${LARGO}" autocomplete="off" spellcheck="false" enterkeyhint="next" aria-label="Nombre ${i+1}" value="${esc(nombre(id))}"></label>`).join('')}</div><p class="fallo" id="mal" role="alert"></p><p class="row"><button class="btn red">Guardar la lista</button>${hay&&fam.fijo?'<button type="button" class="btn ghost" id="deja">Dejarla como estaba</button>':''}</p></form>`;
 const f=document.querySelector('.escribe'),c=[...f.querySelectorAll('input')];c[0].focus();
 if($('deja'))$('deja').onclick=pinta;
 c.forEach((e,i)=>{e.onkeydown=k=>{if(k.key==='Enter'&&i<TOTAL-1&&!k.isComposing){k.preventDefault();c[i+1].focus();c[i+1].select()}};
  /* pegar una lista entera reparte los nombres desde esta línea */
  e.onpaste=k=>{const l=k.clipboardData.getData('text').split(/\r?\n|,/).map(x=>x.trim());while(l.length&&!l[l.length-1])l.pop();if(l.length<2)return;k.preventDefault();l.slice(0,TOTAL-i).forEach((x,j)=>c[i+j].value=x.slice(0,LARGO))}});
 f.onsubmit=k=>{k.preventDefault();const v=c.map(e=>e.value.trim()),ll=v.filter(Boolean),rep=ll.find((x,i)=>ll.findIndex(y=>y.toLowerCase()===x.toLowerCase())!==i);
  if(ll.length<2||rep){$('mal').textContent=rep?`${rep} está dos veces: añade algo para distinguirlos.`:'Hacen falta al menos dos nombres.';return}
  ponNombres(v);empieza()}}
function ponNombres(v){fam=lee('calo-familia')||{};IDS.forEach((id,i)=>{if(v[i])fam[id]=v[i];else delete fam[id]});fam.fijo=1;guarda('calo-familia',fam)}
/* enlace privado #familia=…: el mismo que entiende la tele (ponFamilia). Los nombres se quitan de la dirección */
function deEnlace(){const b=new URLSearchParams(location.hash.slice(1)).get('familia');if(location.hash)history.replaceState(null,'',location.pathname+location.search);if(b===null)return false;
 try{const l=new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))).split(',').map(x=>x.trim().slice(0,LARGO));if(l.length!==TOTAL||l.filter(Boolean).length<2)throw 0;ponNombres(l);return true}catch(e){toast('Ese enlace de la familia está incompleto');return false}}
/* si solo están los nombres de quienes ya han jugado, se enseña la lista para completarla antes de girar */
function empieza(){const n=vivos().length;if(n<2||n<TOTAL&&!fam.fijo)return escribe();if(est.va&&!nombre(est.va)){est.va=null;apunta()}pinta();if(est.va)parar()}
/* barra o Intro: giran o cierran el anuncio; en otro botón o en una casilla hacen lo suyo */
addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter'||editando||$('seguro').open)return;const f=document.activeElement;
 if(!abierta&&f&&f!==document.body&&f.id!=='gira'&&/^(BUTTON|A)$/.test(f.tagName)&&!f.disabled)return;
 e.preventDefault();if(e.repeat)return;abierta?sigue():girar()});
addEventListener('hashchange',()=>{if(location.hash&&!girando&&!abierta&&deEnlace())empieza()});
deEnlace();empieza();
if(document.fonts)document.fonts.load('10px Chango').then(encaja,()=>{});
