/* ================= EL VIAJE =================
   Juegos que duran varios días, sin tele: cromos, bingo, misión, preguntas y palabra prohibida. Las reglas, en viaje-datos.js;
   la conexión, en viaje-red.js. Este móvil guarda en calo-viaje: {cod, yo, todo:{persona:{id:apunte}}}. */
const GUARDA='calo-viaje',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ',WEBV='https://lfernandez0707.github.io/calo-sin-cansancio/';
let V=null,red=null,enLinea=false,vista='hoy',C=null,tapada=true,guardado=true,filtro='';
const leeV=()=>{try{const v=JSON.parse(localStorage.getItem(GUARDA));return v&&/^[A-Z]{6}$/.test(v.cod)&&v.todo?v:null}catch(e){return null}};
const guardaV=()=>{try{localStorage.setItem(GUARDA,JSON.stringify(V));guardado=true}catch(e){if(guardado)toast('Este móvil no deja guardar. No cierres la página');guardado=false}};
const codDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
const nuevoCod=()=>Array.from(crypto.getRandomValues(new Uint32Array(6)),n=>LETRAS[n%LETRAS.length]).join('');
const nom=p=>esc(NOMBRES[p]||'Alguien'),carita=(p,c='')=>`<img class="cara ${c}" src="img/corto/g${+p+1}.webp?c=4" alt="">`;
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');
const diaDe=()=>Reglas.dia();
const hace=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'ahora':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:m<2880?'ayer':`hace ${Math.round(m/1440)} días`};
const pts=n=>`${n} ${Math.abs(n)===1?'punto':'puntos'}`,dib=(c,n)=>!VIAJE.dibujos?'':`<img src="img/viaje/${c}${n}.webp" alt="" loading="lazy" onerror="this.remove()">`;

/* ---- apuntar y juntar ---- */
function apunta(k,x){
 const antes=C.g[V.yo],e={i:id(),k,x,t:Date.now(),d:diaDe()};V.todo[V.yo][e.i]=e;guardaV();C=Reglas.cuenta(V.todo);if(red)red.manda(V.yo);
 const y=C.g[V.yo],m=y.ma>antes.ma?VIAJE.maleta[y.ma-1]:null;pinta();if(navigator.vibrate)navigator.vibrate(m?[60,40,120]:30);
 if(m)premio(m,y.ma-1);return{dif:y.pts-antes.pts,e}}
function deshaz(i){V.todo[V.yo]&&V.todo[V.yo][i]&&apunta('un',i)}
function llega(p,l){
 if(!V||!(p in NOMBRES))return;const m=V.todo[p]||{};let n=0;for(const e of l.slice(0,3000))if(Reglas.vale(e)&&!m[e.i]){m[e.i]={i:e.i,k:e.k,x:e.x,t:e.t,d:e.d};n++}
 const nueva=!V.todo[p];V.todo[p]=m;if(!n&&!nueva)return;guardaV();C=Reglas.cuenta(V.todo);pinta()}
function conecta(){if(red)red.fin();enLinea=false;red=redViaje(V.cod,{todo:()=>V.todo,llega,estado:v=>{enLinea=v;const e=$('red');if(e)e.innerHTML=txtRed();else if(!('yo'in V))pinta()}})}
const txtRed=()=>enLinea?'<i class="ok"></i>Al día':'<i></i>Sin conexión. Puedes seguir jugando: se enviará solo';

/* ---- entrar ---- */
function entrada(aviso=''){
 $('abajo').hidden=true;document.body.className='fuera';const h=codDe(location.hash.slice(1));
 $('app').innerHTML=`<a class="atras" href="index.html">◀ Volver al juego</a><header class="cartel"><small>Destino</small><h1>Zaragoza</h1><p>Un juego para todo el viaje: cromos, misiones y puntos hasta la vuelta.</p></header>
 <section class="caja"><h2>Entrar en el viaje</h2><form id="une" novalidate><label for="cod">Escribe las 6 letras que te han pasado</label><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCDEF" value="${h}" aria-describedby="fallo"><p id="fallo" class="fallo" role="alert">${esc(aviso)}</p><button class="bt rojo">Entrar</button></form></section>
 <section class="caja"><h2>¿Sois los primeros?</h2><p>Solo una persona crea el viaje. Después pasa las letras a los demás.</p><button class="bt" id="crea">Crear el viaje</button></section>`;
 $('cod').oninput=e=>{const c=codDe(e.target.value);if(c!==e.target.value)e.target.value=c;$('fallo').textContent=''};
 $('une').onsubmit=e=>{e.preventDefault();const c=codDe($('cod').value);if(c.length<6){$('fallo').textContent='Son 6 letras. Míralas otra vez.';return}if(/[IO]/.test(c)){$('fallo').textContent='Las letras del viaje no llevan ni I ni O.';return}empieza(c,false)};
 $('crea').onclick=()=>empieza(nuevoCod(),true)}
function empieza(cod,mio){V={cod,mio,todo:{}};filtro='';C=Reglas.cuenta(V.todo);history.replaceState(null,'','#'+cod);guardaV();conecta();pinta()}
function quien(){
 $('abajo').hidden=true;document.body.className='fuera';const n=Object.keys(V.todo).length;
 $('app').innerHTML=`<button class="atras" data-a="fuera">◀ Cambiar las letras</button><section class="caja"><h2>¿Quién eres?</h2><p>${V.mio?'Elige tu cara y luego pasa las letras a los demás.':n?`Ya ${n===1?'hay una persona':`hay ${n} personas`} en este viaje.`:enLinea?'Todavía no ha llegado nadie con estas letras. Si no es normal, repásalas: '+V.cod+'.':'Buscando a los demás…'}</p>
 <div class="caras">${NOMBRES.map((x,p)=>`<button data-a="soy" data-x="${p}" class="${V.todo[p]?'ya':''}">${carita(p)}<b>${esc(x)}</b>${V.todo[p]?'<small>Ya está</small>':''}</button>`).join('')}</div></section>`}
function soy(p){V.yo=p;V.todo[p]=V.todo[p]||{};guardaV();C=Reglas.cuenta(V.todo);red.manda(p);vista='hoy';pinta();scrollTo(0,0);if(V.mio)invita()}

/* ---- pantallas ---- */
const TABS=[['hoy','Hoy'],['album','Álbum'],['bingo','Bingo'],['tabla','Puntos']];
function cabecera(y){const s=VIAJE.maleta[y.ma],a=y.ma?VIAJE.maleta[y.ma-1][0]:0;
 return`<header class="yo">${carita(V.yo)}<div><b>${nom(V.yo)}</b><span>${y.pos}.º de ${C.orden.length}</span></div><strong>${y.pts}<small>${Math.abs(y.pts)===1?'punto':'puntos'}</small></strong></header>
 <div class="camino" aria-hidden="true"><i style="width:${s?Math.max(4,(y.pts-a)/(s[0]-a)*100):100}%"></i></div><p class="sig">${s?`Te faltan ${pts(s[0]-y.pts)} para: <b>${s[1]}</b>`:'Tienes la maleta completa'}</p>`}
function noticia(e){
 const P=Reglas.P,mio=e.p===V.yo,ya=e.no.includes(V.yo),c=e.k==='cr'?`ha encontrado <b>${VIAJE.cromos[e.x][0]}</b>${e.pri?' antes que nadie':''}`:e.k==='bi'?(e.ll?'ha llenado un cartón de bingo':'ha hecho línea en el bingo'):e.k==='mi'?`ha cumplido su misión: <q>${VIAJE.misiones[Reglas.mision(e.p,e.d)]}</q>`:e.k==='mf'?(C.g[e.x]?`se ha quedado sin misión: le ha pillado <b>${nom(e.x)}</b>`:'se ha quedado sin misión'):`ha pillado a <b>${nom(e.x)}</b> diciendo «${Reglas.palabra(e.d)}»`;
 return`<li class="${e.fuera?'fuera':''}">${carita(e.p)}<div><p><b>${nom(e.p)}</b> ${c}.</p><small>${hace(e.t)}${e.fuera?' · anulado, no se lo ha creído nadie':e.pts?` · +${e.pts}`:''}${!e.fuera&&e.no.length?` · ${e.no.map(nom).join(' y ')} no se lo cree`:''}</small></div>${'cr mi pa'.includes(e.k)?mio?(e.fuera?'':`<button class="min" data-a="deshaz" data-x="${e.i}">Quitar</button>`):`<button class="min ${ya?'sel':''}" data-a="${ya?'creo':'mentira'}" data-x="${e.i}" aria-pressed="${ya}">¡Mentira!</button>`:''}</li>`}
function verHoy(y){
 const d=diaDe(),mi=y.mi[d],P=Reglas.P,q=Reglas.delDia(d),toca=q.find(i=>!(i in y.pr)),hechas=q.filter(i=>i in y.pr),bien=hechas.filter(i=>y.pr[i]===0).length,pill=C.noticias.filter(e=>e.k==='pa'&&e.p===V.yo&&e.d===d&&!e.fuera).length;
 return cabecera(y)+(C.orden.length<2?`<section class="caja aviso"><h2>Estás solo en el viaje</h2><p>Pasa estas letras a los demás: <b class="cod">${V.cod}</b></p><button class="bt" data-a="invita">Invitar</button></section>`:'')+
 `<section class="caja mision"><h2>Tu misión de hoy</h2>${mi?`<p>${mi.k==='mi'?`Cumplida: +${P.mision}.`:'Te han pillado.'} Mañana tendrás otra.</p><button class="min" data-a="deshaz" data-x="${mi.i}">Me he equivocado</button>`:tapada?`<button class="sobre" data-a="destapa">Tócalo para verla<small>Que no mire nadie</small></button>`:`<p class="gran">${VIAJE.misiones[Reglas.mision(V.yo,d)]}</p><div class="dos"><button class="bt rojo" data-a="mision">¡Hecha! +${P.mision}</button><button class="bt" data-a="pillado">Me han pillado</button></div><button class="min" data-a="tapa">Esconderla</button>`}</section>
 <section class="caja"><h2>El cuñado pregunta</h2>${toca===undefined?`<p>Hoy has acertado ${bien} de ${q.length}. Mañana hay otras cinco.</p>`:`<p class="cuenta">Pregunta ${hechas.length+1} de ${q.length} · +${P.pregunta} si aciertas</p><p class="gran">${VIAJE.preguntas[toca][0]}</p><div class="ops">${Reglas.mezcla(V.cod+V.yo+'q'+toca,3).map(r=>`<button class="bt" data-a="responde" data-x="${toca}-${r}">${VIAJE.preguntas[toca][r+1]}</button>`).join('')}</div>`}</section>
 <section class="caja"><h2>Palabra prohibida</h2><p class="prohi">${Reglas.palabra(d)}</p><p>Hoy no la puede decir nadie. Quien la diga pierde ${-P.dicha} puntos y quien le pille gana ${P.palabra}.</p>${pill>=Reglas.TOPE?`<p><b>Ya has pillado a ${Reglas.TOPE} hoy. Mañana más.</b></p>`:`<button class="bt rojo" data-a="pillo" ${C.orden.length<2?'disabled':''}>¡La ha dicho!</button>`}</section>
 <section class="caja"><h2>Lo último</h2>${C.noticias.length?`<ul class="noti">${C.noticias.slice(0,25).map(noticia).join('')}</ul><p class="nota">Si ${C.hacen===1?'alguien pulsa':'dos personas pulsan'} «¡Mentira!», no cuenta.</p>`:'<p>Aún no ha pasado nada. Empieza por el álbum.</p>'}</section>`}
function verAlbum(y){const n=Object.keys(y.cr).length;
 return cabecera(y)+`<section class="caja"><h2>Álbum de Zaragoza</h2><p>Toca un cromo cuando lo veas de verdad. +${Reglas.P.cromo} cada uno, y +${Reglas.P.primero} más si eres el primero.</p><p class="cuenta">Tienes ${n} de ${VIAJE.cromos.length}</p>
 <div class="album">${VIAJE.cromos.map(([t,p],i)=>{const s=i in y.cr,f=C.primero[i];return`<button class="cromo ${s?'si':''}" data-a="cromo" data-x="${i}" aria-pressed="${s}"><span class="dib"><em>${i+1}</em>${dib('c',i)}</span><b>${t}</b><small>${s?'¡Lo tienes!':p}</small>${f!==undefined?`<span class="pri" title="${nom(f)}, primero">${carita(f)}</span>`:''}</button>`}).join('')}</div></section>`}
function verBingo(y){let c=0;while(c<9&&y.bi[c]&&Object.keys(y.bi[c]).length===9)c++;const s=y.bi[c]||{},l=Reglas.carton(V.cod,V.yo,c),li=Reglas.LIN.filter(a=>a.every(k=>k in s)).length,todo=Object.keys(s).length===9;
 return cabecera(y)+`<section class="caja"><h2>Bingo de carretera</h2><p>Toca lo que veas por la ventanilla. Cada casilla da ${Reglas.P.casilla}, cada línea ${Reglas.P.linea} y el cartón lleno ${Reglas.P.lleno} más.</p><p class="cuenta">Cartón ${c+1} · ${li===1?'1 línea':li+' líneas'}</p>
 <div class="bingo">${l.map((x,k)=>`<button data-a="casilla" data-x="${c}-${k}" class="${k in s?'si':''}" aria-pressed="${k in s}">${VIAJE.bingo[x]}</button>`).join('')}</div><p class="nota">${todo?'¡Has llenado los diez cartones!':'Cada uno tiene un cartón distinto. Al llenarlo sale otro. Quien conduce no juega.'}</p></section>`}
function verTabla(y){
 return cabecera(y)+`<section class="caja"><h2>Clasificación</h2><ol class="tabla">${C.orden.map(z=>`<li class="${z.p===V.yo?'el':''}"><i>${z.pos}</i>${carita(z.p)}<div><b>${nom(z.p)}</b><small>${[[Object.keys(z.cr).length,'cromo','cromos'],[Object.values(z.mi).filter(m=>m.k==='mi').length,'misión','misiones'],[z.buenas,'acierto','aciertos']].map(([n,a,b])=>`${n} ${n===1?a:b}`).join(' · ')}</small></div><strong>${z.pts}</strong></li>`).join('')}</ol></section>
 <section class="caja"><h2>Tu maleta</h2><p>Se llena sola al conseguir puntos.</p><div class="maleta">${VIAJE.maleta.map(([n,t],i)=>`<div class="${i<y.ma?'si':''}"><span class="dib"><em>${n}</em>${i<y.ma?dib('r',i):''}</span><b>${i<y.ma?t:pts(n)}</b></div>`).join('')}</div></section>
 <section class="caja"><h2>El viaje</h2><p>Letras: <b class="cod">${V.cod}</b></p><button class="bt" data-a="invita">Invitar a alguien</button><button class="min" data-a="cambia">No soy ${nom(V.yo)}</button><button class="min" data-a="sal">Salir del viaje</button></section>`}
function pinta(){
 if(!V)return entrada();if(!('yo'in V))return quien();
 C=C||Reglas.cuenta(V.todo);const y=C.g[V.yo];document.body.className='dentro';
 $('app').innerHTML=`<div class="barra"><a href="index.html">◀ Juego</a><span id="red">${txtRed()}</span></div>`+({hoy:verHoy,album:verAlbum,bingo:verBingo,tabla:verTabla})[vista](y);
 const n=$('abajo');n.hidden=false;n.innerHTML=TABS.map(([k,t])=>`<button data-a="ve" data-x="${k}" ${k===vista?'aria-current="page"':''}>${t}</button>`).join('')}

/* ---- ventanas ---- */
function abreHoja(h){const d=$('hoja');d.innerHTML=h;if(!d.open)d.showModal()}
const cierraHoja=()=>{const d=$('hoja');if(d.open)d.close()};
function pregunta(t,x,si,f){abreHoja(`<h2>${t}</h2><p>${x}</p><div class="dos"><button class="bt rojo" id="hsi">${si}</button><button class="bt" data-a="cierra">No</button></div>`);$('hsi').onclick=()=>{cierraHoja();f()}}
function premio([n,t],i){abreHoja(`<p class="cuenta">Has llegado a ${pts(n)}</p><div class="dib grande"><em>${n}</em>${dib('r',i)}</div><h2>${t}</h2><p>Ya está en tu maleta.</p><button class="bt rojo" data-a="cierra">¡Bien!</button>`)}
const enlace=()=>`${WEBV}viaje.html#${V.cod}`,texto=()=>`¡Viaje a Zaragoza! Abre «El cuñado sabelotodo», toca «El viaje» y escribe estas letras: ${V.cod}`;
function invita(){V.mio=false;guardaV();abreHoja(`<h2>Pasa las letras</h2><p class="cod grande">${V.cod}</p><p>Cada uno abre el juego en su móvil, toca <b>El viaje</b> y las escribe. También vale el enlace.</p><div class="dos"><button class="bt rojo" data-a="manda">Enviar</button><button class="bt" data-a="cierra">Listo</button></div>`)}
async function manda(){const t=texto();if(navigator.share)try{await navigator.share({text:t,url:enlace()});return}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t+'\n'+enlace());toast('Copiado. Pégalo en el grupo')}catch(e){toast('No se ha podido copiar. Dicta las letras')}}
function elige(t,x,k){const l=C.orden.filter(z=>z.p!==V.yo).sort((a,b)=>a.p-b.p);abreHoja(`<h2>${t}</h2><p>${x}</p><div class="caras">${l.map(z=>`<button data-a="${k}" data-x="${z.p}">${carita(z.p)}<b>${nom(z.p)}</b></button>`).join('')}</div><button class="bt" data-a="cierra">Cancelar</button>`)}

const HAZ={
 ve:x=>{vista=x;tapada=true;pinta();scrollTo(0,0)},cierra:cierraHoja,invita,manda,
 fuera:()=>{if(red)red.fin();red=null;V=null;localStorage.removeItem(GUARDA);history.replaceState(null,'',location.pathname);entrada()},
 soy:x=>{const p=+x;V.todo[p]?pregunta(`¿Eres ${nom(p)}?`,'Ya hay un móvil con esta cara. Dile que sí solo si has cambiado de móvil: seguirás con sus puntos.','Sí, soy yo',()=>soy(p)):soy(p)},
 cambia:()=>pregunta('¿Cambiar de persona?',`Los puntos de ${nom(V.yo)} no se borran.`,'Cambiar',()=>{delete V.yo;guardaV();pinta();scrollTo(0,0)}),
 sal:()=>pregunta('¿Salir del viaje?',`Para volver necesitarás las letras ${V.cod}.${enLinea?'':' Ahora no hay conexión: lo último que hayas hecho se puede perder.'}`,'Salir',()=>HAZ.fuera()),
 destapa:()=>{tapada=false;pinta()},tapa:()=>{tapada=true;pinta()},
 mision:()=>pregunta('¿Misión cumplida?','Los demás la van a leer. Si no se lo creen, no cuenta.','Sí, cumplida',()=>{tapada=true;apunta('mi',0);toast(`+${Reglas.P.mision} puntos`)}),
 pillado:()=>elige('¿Quién te ha pillado?',`Se lleva ${pts(Reglas.P.pilla)}.`,'pilla'),pilla:x=>{cierraHoja();tapada=true;apunta('mf',+x)},
 responde:x=>{const[q,r]=x.split('-').map(Number);if(q in C.g[V.yo].pr)return;apunta('pr',x);toast(r===0?`¡Bien! +${Reglas.P.pregunta} puntos`:`No: era «${VIAJE.preguntas[q][1]}»`)},
 pillo:()=>elige(`¿Quién ha dicho «${Reglas.palabra(diaDe())}»?`,'A cada persona se la puede pillar dos veces al día.','dijo'),
 dijo:x=>{cierraHoja();const r=apunta('pa',+x);if(r.dif<=0){V.todo[V.yo][r.e.i]&&deshaz(r.e.i);toast('Hoy ya no puedes pillar más a esa persona')}else toast(`¡Pillado! +${r.dif} puntos`)},
 cromo:x=>{const i=+x,y=C.g[V.yo],t=VIAJE.cromos[i];if(i in y.cr)return pregunta(t[0],'Ya lo tienes en el álbum. ¿Quitarlo?','Quitarlo',()=>deshaz(C.g[V.yo].cr[i]));
  pregunta(t[0],`${t[1]}. ¿Lo has visto de verdad?`,'¡Visto!',()=>{const r=apunta('cr',i);if(!$('hoja').open)toast(`+${r.dif} puntos${r.dif>Reglas.P.cromo?'. ¡Eres el primero!':''}`)})},
 casilla:x=>{const[c,k]=x.split('-').map(Number),s=(C.g[V.yo].bi[c]||{})[k];if(s)return deshaz(s);const r=apunta('bi',x);toast(r.dif>=Reglas.P.lleno+Reglas.P.casilla?`¡Cartón lleno! +${r.dif}`:r.dif>Reglas.P.casilla?`¡Línea! +${r.dif}`:`+${r.dif} puntos`)},
 deshaz:x=>pregunta('¿Quitarlo?','Se restan los puntos que te dio.','Quitar',()=>deshaz(x)),
 mentira:x=>{apunta('no',x)},creo:x=>{const e=Object.values(V.todo[V.yo]).filter(e=>e.k==='no'&&e.x===x&&!Object.values(V.todo[V.yo]).some(u=>u.k==='un'&&u.x===e.i));e.forEach(u=>deshaz(u.i))},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&HAZ[b.dataset.a])HAZ[b.dataset.a](b.dataset.x)});
$('hoja').addEventListener('click',e=>{if(e.target===$('hoja'))cierraHoja()});
/* al volver a la app se reconecta, y si ha cambiado el día salen los retos nuevos */
let diaVisto=diaDe();const despierta=()=>{if(document.hidden||!V)return;if(red)red.despierta();if(diaVisto!==diaDe()){diaVisto=diaDe();tapada=true;pinta()}};
document.addEventListener('visibilitychange',despierta);addEventListener('online',despierta);setInterval(despierta,60000);
/* dos ventanas del mismo móvil: se juntan */
addEventListener('storage',e=>{if(e.key!==GUARDA||!V)return;const o=leeV();if(o&&o.cod===V.cod)for(const p in o.todo)llega(+p,Object.values(o.todo[p]))});
(()=>{const h=codDe(location.hash.slice(1)),o=leeV();
 if(o&&(!h||h===o.cod||h.length<6)){V=o;C=Reglas.cuenta(V.todo);conecta();return pinta()}
 if(o&&h.length===6){entrada();$('cod').value=h;$('une').onsubmit=e=>{e.preventDefault();const c=codDe($('cod').value);if(c.length===6&&!/[IO]/.test(c))pregunta('¿Cambiar de viaje?',`Este móvil ya está en el viaje ${o.cod}.`,'Cambiar',()=>empieza(c,false))};V=null;return}
 entrada()})();
