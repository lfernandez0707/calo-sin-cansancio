/* ================= MÓVIL de cada jugador ================= */
let M=null,E=null,redM=null,pend=null,env=null,edita=false,bor={},ultV=0,ultT=0,fin=0;
const memo=(k,v)=>{try{if(v===undefined)return localStorage.getItem('calo-'+k);localStorage.setItem('calo-'+k,v)}catch(e){return null}};
const yo=()=>E&&E.js.find(p=>p.id===M.id);
const vibra=p=>{try{navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)&&navigator.vibrate(p)}catch(e){}};
async function abrirMovil(codigo){
 document.body.classList.add('enmovil');mvVentana();mvOlvida(codigo);let id=memo('id-'+codigo);
 M={codigo,id,n:memo('nombre')||'',dentro:!!id,red:false,ini:Date.now(),redT:0,renueva:0,cada:12000};if(!id)M.id=azar(8);
 pintarM();
 try{redM=await conectar(codigo,false,oirM,v=>{if(v&&!M.red)M.redT=Date.now();M.red=v;if(v&&M.dentro){hola(1);mvReenvia()}marca()})}catch(e){$('app').innerHTML='<section class="hoja mov"><h2>No se puede conectar</h2><p>Este navegador no deja cifrar los mensajes. Abre el enlace con https o en Chrome o Safari.</p></section>';return}
 setInterval(()=>{if(M.dentro)hola();mvReenvia();
  const t=Date.now();if(ultT&&t-ultT>9000&&t-M.renueva>M.cada){M.renueva=t;M.cada=Math.min(30000,M.cada*1.5);redM.renovar(8000)}},2500);
 setInterval(()=>{mvReloj();marca()},300);
 const vuelve=()=>{if(document.hidden)return;if(Date.now()-ultT>5000)M.vuelta=Date.now();redM.renovar(6000);if(M.dentro)hola(1);mvReenvia();despierta();marca()};
 document.addEventListener('visibilitychange',vuelve);addEventListener('pageshow',e=>{if(e.persisted)vuelve()});
 addEventListener('online',vuelve);addEventListener('offline',marca);
}
let wl=null;async function despierta(){try{wl=await navigator.wakeLock.request('screen')}catch(e){}}
const hola=ya=>redM&&redM.decir({t:'hola',id:M.id,n:M.n,f:memo('cara')||undefined,ya:ya||!E?1:0});
/* lo escrito y lo enviado se guardan en el móvil: sobreviven a una recarga */
const mvGuarda=()=>{if(M&&E)memo('est-'+M.codigo,JSON.stringify({k:E.k,f:E.fase,bor,env,pend}))};
function mvOlvida(codigo){try{Object.keys(localStorage).filter(k=>k.startsWith('calo-est-')&&k!=='calo-est-'+codigo).forEach(k=>localStorage.removeItem(k))}catch(e){}}

/* ---- avisos ---- */
function mvCaja(id,rol){let e=$(id);if(!e){e=document.createElement('div');e.id=id;e.setAttribute('role',rol);document.body.appendChild(e)}return e}
const mvDi=t=>{const e=mvCaja('mvoz','status');if(e.textContent!==t)e.textContent=t};
function mvProblema(){
 const t=Date.now();if(!M.dentro)return '';
 if(!navigator.onLine)return ['Sin conexión a internet','Volverás a tu sitio en cuanto haya red.'];
 if(!M.red)return ultT?['Reconectando…','Tu sitio y tus turrones siguen en la tele.']:t-M.ini>12000?['No llegamos al servidor','Prueba a cambiar de wifi a datos.']:['Conectando…',''];
 if(M.vuelta>ultT&&t-M.vuelta<6000)return ['Reconectando…','Tu sitio y tus turrones siguen en la tele.'];
 if(t-(ultT||M.redT)>9000)return ['La tele no responde','Comprueba que sigue encendida y con la partida abierta.'];
 return '';
}
function marca(){
 if(!M)return;if(!M.dentro){mvPuerta();return}
 const p=mvProblema(),e=mvCaja('mvaviso','status'),h=p?`<b>${esc(p[0])}</b>${p[1]?`<span>${esc(p[1])}</span>`:''}`:'';
 if(e.dataset.h!==h){const habia=e.dataset.h;e.dataset.h=h;e.innerHTML=h;document.body.classList.toggle('mvcaido',!!h);if(!h&&habia&&!habia.includes('Conectando')&&yo())toast('Ya estás de vuelta')}
}
function mvReloj(){
 if(!fin)return;const s=Math.max(0,Math.ceil((fin-Date.now())/1000));
 document.querySelectorAll('.mt').forEach(t=>{if(t.textContent!==''+s)t.textContent=s;t.classList.toggle('poco',s<=5)});
 if(M.dentro&&!M.vuelta||ultT>M.vuelta)if([30,10,5].includes(s)&&M.dicho!==E.k+s){M.dicho=E.k+s;if(document.querySelector('.mt'))mvDi(`Quedan ${s} segundos`)}
}

/* ---- mensajes de la tele ---- */
function oirM(m){
 if(m.t!=='e'||m.v<=ultV)return;ultV=m.v;ultT=Date.now();M.cada=12000;E=m;
 if(!M.dentro){marca();return}
 const f=m.seg?Date.now()+m.seg*1000:0;if(!f||!fin||Math.abs(f-fin)>1300)fin=f;
 const p=yo();if(!p){M.llena=m.js.length>=16;if(!M.llena)hola(1);pintarM();marca();return}
 if(M.nuevo){M.nuevo=false;if(p.n.toLowerCase()!==M.n.toLowerCase())toast('Ese nombre ya estaba: aquí eres '+p.n)}
 M.n=p.n;const paso=m.k+m.fase,cambia=M.paso!==paso,primera=!M.paso;
 if(cambia){
  if(primera){let g=null;try{g=JSON.parse(memo('est-'+M.codigo))}catch(e){}if(g&&g.k===m.k){pend=g.pend;env=g.env;bor=g.bor||{};M.pk=g.k}}
  if(pend&&pend.k===m.k&&pend.f!==m.fase&&!p.ok&&m.fase!=='votar')toast('Se acabó el tiempo antes de que llegara tu respuesta');
  if(pend&&(pend.k!==m.k||pend.f!==m.fase))pend=null;
  if(env&&(env.k!==m.k||env.f!==m.fase))env=null;
  if(M.pk!==m.k||m.fase==='votar'&&!primera)bor={};
  M.pk=m.k;M.paso=paso;edita=false;
  if(m.fase==='jugar')vibra(80);if(m.fase==='reveal'&&!primera&&m.d.pts&&m.d.pts[M.id]){vibra([60,40,60]);confetti(90)}
 }
 /* la tele confirma con «ok»; una corrección se da por buena tras repetirla y seguir oyendo a la tele */
 if(pend&&p.ok&&(!pend.corr||pend.n>1&&Date.now()-pend.t>150)){pend=null;if(env)env.ok=true}
 else if(!pend&&env&&env.ok&&!p.ok)pend={k:env.k,f:env.f,v:env.v,n:0,t:0};
 mvGuarda();pintarM();marca();
}
function mvReenvia(){if(!pend||!E||!redM||pend.k!==E.k||pend.f!==E.fase||!redM.vivo()||Date.now()-pend.t<1500)return;pend.n++;pend.t=Date.now();redM.decir({t:'r',id:M.id,k:pend.k,v:pend.v})}
function manda(v){const p=yo();env={k:E.k,f:E.fase,v,ok:false};pend={k:E.k,f:E.fase,v,n:0,t:0,corr:!!(p&&p.ok)};edita=false;vibra(30);mvReenvia();mvGuarda();pintarM()}
const mvDice=o=>{if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return false}redM.decir(o);return true};

/* ---- piezas ---- */
const cabM=p=>`<header class="mc" style="--c:${p.c}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b><span>${p.s} ${p.s===1?'turrón':'turrones'}</span></header>`;
const mando=()=>{const juega=E.fase==='jugar'||E.fase==='votar';return E.cap===M.id&&E.sig&&!(E.fase==='juicio'&&E.d.juez===M.id)?`<div class="mandom"><span>Llevas el mando</span><button class="btn ${juega?'ghost':'big red'}" data-m="sig">${esc(E.sig)}</button>${E.fase==='jugar'?'<button class="btn ghost" data-m="otra">Cambiar pregunta</button>':''}</div>`:''};
const espera=(t,x)=>`<div class="espera"><h2>${t}</h2>${x?`<p>${x}</p>`:''}</div>`;
const tiempo=()=>fin?`<span class="mt" role="timer" aria-label="Segundos que quedan">${Math.max(0,Math.ceil((fin-Date.now())/1000))}</span>`:'';
const pregunta=t=>`<div class="pm"><h2>${esc(t)}</h2>${tiempo()}</div>`;
const mvNombreDe=id=>(E.js.find(x=>x.id===id)||{}).n||'';
const gente=yoTambien=>`<div class="names">${E.js.filter(p=>yoTambien||p.id!==M.id).map(p=>`<button data-m="vota" data-id="${esc(p.id)}" ${env?`aria-pressed="${env.v===p.id}"`:''} class="${env&&env.v===p.id?'el':''}">${caraSVG(p.f,p.c)}${esc(p.n)}</button>`).join('')}</div>`;
const mvEnviar=a=>`<p class="fallo" id="mverr" role="alert"></p><div class="manda"><button class="btn big red" id="envia" data-m="${a}">${edita?'Enviar corrección':'Enviar'}</button>${edita?mvDejar():''}</div>`;
const mvDejar=()=>'<button class="btn ghost" data-m="deja">Dejar la que envié</button>';
function mvFalla(t,el){const e=$('mverr');if(e)e.textContent=t;else toast(t);if(el)el.focus()}
function mvResumen(v){
 if(E.fase==='votar'||E.juego==='quien')return mvNombreDe(v);
 if(E.juego==='time')return v.y+', '+mvCerca(v).replace(/^./,c=>c.toLowerCase());
 if(E.juego==='cerca')return fmt(v);
 return Array.isArray(v)?v.join(' · '):String(v);
}
function mvEnviada(){
 const voto=E.fase==='votar'||E.juego==='quien',ya=!pend;
 return `<div class="espera enviada"><h2>${voto?(ya?'Voto guardado':'Enviando tu voto…'):ya?'¡Respuesta enviada!':'Enviando…'}</h2>${env?`<p class="tuya"><span>${voto?'Has votado a':'Tu respuesta'}</span><b>${esc(mvResumen(env.v))}</b></p>`:''}<p class="${ya?'llego':'yendo'}">${ya?(voto?'✓ La tele ya lo tiene.':'✓ La tele ya la tiene.'):'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">${voto?'Cambiar el voto':'Corregir'}</button><p class="note">Puedes cambiar${voto?'lo':'la'} hasta que se cierre la ronda.</p></div>`;
}
const mvHASTA=new Date().getFullYear(),mvANO=1975;
function mvFormulario(){
 const g=E.juego,d=E.d;
 if(E.fase==='votar')return pregunta('¿Quién es el bicho raro?')+gente(false)+(edita?mvDejar():'');
 if(g==='time')return `<div class="pm"><h2>¿Dónde y cuándo?</h2>${tiempo()}</div><div class="tg"><button class="fotob" data-m="foto" aria-label="Ampliar la foto"><img class="fm" src="${esc(d.img)}" alt="La foto de la tele"><span aria-hidden="true">Ampliar</span></button><div id="mvmapa"></div><div class="anos"><label for="ano">¿En qué año?</label><div class="yr"><button class="btn ghost" data-m="ano" data-d="-1" aria-label="Un año menos">−</button><input id="ano" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" enterkeyhint="done" value="${bor.y||mvANO}"><button class="btn ghost" data-m="ano" data-d="1" aria-label="Un año más">+</button></div><input type="range" id="anor" min="1850" max="${mvHASTA}" value="${bor.y||mvANO}" aria-label="Año, deslizador"><div class="siglos" aria-hidden="true">${[1850,1900,1950,2000].map(a=>`<span style="left:${(a-1850)/(mvHASTA-1850)*100}%">${a}</span>`).join('')}</div></div></div>${mvEnviar('time')}`;
 if(g==='cerca')return pregunta(d.q)+`<div class="uno"><input id="cif" class="tin" inputmode="decimal" autocomplete="off" enterkeyhint="send" aria-label="Tu cifra" aria-describedby="cifv" placeholder="Tu cifra" value="${esc(bor.v||'')}"><p class="note" id="cifv">${mvCifra(bor.v)}</p></div>${mvEnviar('cerca')}`;
 if(g==='amigo'){const pr=d.prota===M.id;return pregunta(pr?'Te toca decir la verdad':'¿Qué va a contestar?')+`<p class="qm">${esc(d.q)}</p><input id="txt" class="tin" maxlength="80" autocomplete="off" enterkeyhint="send" aria-label="Tu respuesta" placeholder="${pr?'Tu respuesta sincera':'Lo que crees que dirá'}" value="${esc(bor.v||'')}">${mvEnviar('amigo')}`}
 if(g==='reto')return pregunta('Escribe 5: '+d.q)+`<div class="cinco">${[0,1,2,3,4].map(i=>`<input id="r${i}" maxlength="30" autocomplete="off" enterkeyhint="${i<4?'next':'send'}" aria-label="Respuesta ${i+1} de 5" placeholder="${i+1}" value="${esc((bor.r||[])[i]||'')}">`).join('')}</div>${mvEnviar('reto')}`;
 if(g==='quien')return pregunta(d.q)+gente(true)+(edita?mvDejar():'');
 return '';
}
const mvCifra=v=>{const n=num(v);return n!==null&&Math.abs(n)>=10000?'Son '+fmt(n):''};

/* ---- pantallas: solo se repinta el trozo que cambia, y nunca lo que se está escribiendo ---- */
let mvFir={},mvTipo='',mvMira=()=>{};
const mvClave=e=>e&&(e.id?'#'+e.id:e.dataset&&e.dataset.m?`[data-m="${e.dataset.m}"]`+['id','i','d'].filter(k=>e.dataset[k]!==undefined).map(k=>`[data-${k}="${CSS.escape(e.dataset[k])}"]`).join(''):'');
function mvMarco(tipo,html){if(mvTipo===tipo)return false;mvTipo=tipo;mvFir={};$('app').innerHTML=html;return true}
function mvPon(id,html,clave){
 const e=$(id);clave=clave||html;if(!e||mvFir[id]===clave)return false;mvFir[id]=clave;
 const a=document.activeElement,s=e.contains(a)?mvClave(a):'';e.innerHTML=html;
 if(s){const n=e.querySelector(s);if(n)n.focus({preventScroll:true})}return true;
}
function pintarM(){
 if(!M.dentro){if(mvMarco('puerta',`<section class="hoja mov puerta"><h1>${cut('El cuñado sabelotodo')}</h1><div class="salac"><span>Sala</span><div class="codigo" role="text" aria-label="${esc([...M.codigo].join(' '))}">${[...M.codigo].map(c=>`<b>${esc(c)}</b>`).join('')}</div></div><p class="estado" id="mvsala" role="status"></p><form id="pnom" novalidate><label for="nom">¿Cómo te llamas?</label><input id="nom" maxlength="14" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="go" aria-describedby="nomerr" value="${esc(M.n)}"><div class="fallo" id="nomerr" role="alert"></div><button class="btn big red">Entrar en la partida</button></form><button class="btn ghost" data-m="sal">Usar otro código</button></section>`))$('pnom').onsubmit=e=>{e.preventDefault();ACM.entra()};mvPuerta();return}
 const p=yo();if(!p){mvMarco('espera'+!!M.llena,`<section class="hoja mov">${M.llena?espera('La sala está llena','Caben 16 jugadores. Puedes ver la partida en la tele.'):espera((M.nuevo?'Entrando en la sala ':'Volviendo a la sala ')+esc(M.codigo),M.nuevo?'Un segundo…':'Tu sitio y tus turrones siguen en la tele.')}<button class="btn ghost" data-m="sal">Usar otro código</button></section>`);return}
 const f=E.fase,g=E.juego,d=E.d;let h='',clave='';if(f!=='sala')Taller.cierra();
 mvMarco('juego','<section class="hoja mov"><div id="mvcab"></div><div id="mvcuerpo"></div><div id="mvmando"></div></section>');
 if(f==='sala')h=espera('¡Estás dentro!','Busca tu retrato en la tele.')+(E.cap===M.id&&!E.sig?'<p class="note">Llevas el mando. En cuanto entre alguien más, podrás empezar.</p>':'')+`<div class="mia">${caraSVG(p.f,p.c)}</div><button class="btn ${typeof p.f==='string'?'':'red'}" data-m="cara">${typeof p.f==='string'?'Cambiar mi caricatura':'Elegir mi caricatura'}</button>`+'<button class="btn ghost" data-m="sal">Salir de la sala</button>';
 if(f==='ruleta')h=espera('A la ruleta',E.cap===M.id?'':'Mira la tele: está a punto de girar.');
 if(f==='gira')h=espera('Girando…','¿Qué tocará?');
 if(f==='cartel')h=`<div class="dm">${DIB[g]()}</div>`+espera(esc(E.nombre),'Las reglas están en la tele.');
 if(f==='jugar'&&g==='bicho')h=(d.bicho===M.id?`<div class="secreto b" data-foco tabindex="-1"><span>Tú eres</span><b>el bicho raro</b></div><p>No sabes la palabra. Escucha las pistas, disimula y que no te pillen.</p>`:`<div class="secreto" data-foco tabindex="-1"><span>La palabra es</span><b>${esc(d.pal)}</b></div><p>Da una pista en voz alta, sin decir la palabra. Hay alguien que no la conoce.</p>`);
 else if(f==='jugar'||f==='votar'){
  if((env||p.ok)&&!edita){h=mvEnviada();clave='enviada'+!!pend+JSON.stringify(env&&env.v)}
  else{h=mvFormulario();clave='form'+edita+(f==='votar'||g==='quien'?E.js.map(x=>x.id):'')}
  clave+=E.k+f}
 if(f==='juicio'){
  if(d.juez!==M.id)h=espera('Toca decidir','Mira la tele.');
  else if(g==='amigo')h=`<h2>¿Quién ha acertado?</h2><p class="qm">${esc(d.q)}</p>${d.op.map(o=>`<button class="juz ${o.si?'si':''}" data-m="juez" data-id="${esc(o.id)}" data-si="${o.si?'':1}" aria-pressed="${!!o.si}"><span>${esc((E.js.find(x=>x.id===o.id)||{}).n||'')}</span><b>${esc(o.tx)}</b><i>${o.si?'✓ Acierto':'No'}</i></button>`).join('')}<button class="btn big red" data-m="listo">Dar los turrones</button>`;
  else h=`<h2>¿Algo que no valga?</h2><p>Categoría: ${esc(d.q)}. Toca para tachar. Lo repetido ya no cuenta.</p>${d.op.map(o=>`<div class="tach"><span>${esc((E.js.find(x=>x.id===o.id)||{}).n||'')}</span>${o.items.map((x,i)=>`<button class="${x.no||x.rep?'no':''}" ${x.rep?'disabled':''} data-m="tacha" data-id="${esc(o.id)}" data-i="${i}" data-no="${x.no?'':1}">${esc(x.tx)}</button>`).join('')||'<em>En blanco</em>'}</div>`).join('')}<button class="btn big red" data-m="listo">Dar los turrones</button>`}
 if(f==='reveal'){const n=d.pts&&d.pts[M.id]||0,r=d.res&&d.res[M.id];h=`<div class="premio ${n?'':'cero'}" data-foco tabindex="-1">${n?`<b class="sello">+${n} ${n===1?'turrón':'turrones'}</b>`:'<b>Esta vez, nada</b>'}</div>${d.sol?`<p class="qm">${esc(d.sol)}</p>`:''}${g==='time'&&r?`<p>Te has quedado a ${fmt(r.km)} km y ${r.dy===1?'1 año':r.dy+' años'}.</p>`:''}${g==='cerca'&&r!==undefined?`<p>Tú dijiste ${fmt(r)}.</p>`:''}`}
 if(f==='tabla'||f==='podio'){const pos=E.js.filter(x=>x.s>p.s).length+1;h=`<div class="puesto" data-foco tabindex="-1"><b>${pos}º</b><p>de ${E.js.length}, con ${p.s} ${p.s===1?'turrón':'turrones'}</p></div>`+(f==='podio'&&pos===1?espera('¡Has ganado!'):'')}
 mvPon('mvcab',cabM(p));
 const lugar=E.k+f+clave.slice(0,4)+edita,nuevo=mvFir.lugar!==lugar;
 if(nuevo){const dl=$('mvfoto');if(dl&&dl.open)dl.close();document.body.classList.remove('mvtapa')}
 if(mvPon('mvcuerpo',h,clave)&&$('mvmapa'))mvMapa($('mvmapa'));
 mvPon('mvmando',mando());mvMira();
 if(nuevo){mvFir.lugar=lugar;scrollTo(0,0);const c=$('mvcuerpo');if(!c.contains(document.activeElement)){const t=c.querySelector('[data-foco],h2');if(t){t.tabIndex=-1;t.focus({preventScroll:true})}}}
}

/* ---- entrada ---- */
function mvPuerta(){
 const e=$('mvsala');if(!e)return;const t=Date.now(),n=E?E.js.length:0,hay=E&&t-ultT<15000;let c='',x;
 if(!navigator.onLine){c='mal';x='No tienes conexión a internet. Revisa el wifi o los datos.'}
 else if(hay){c='bien';x=n>=16?'Sala encontrada, pero está llena: caben 16.':'✓ Sala encontrada. '+(n?n===1?'Hay 1 jugador.':`Hay ${n} jugadores.`:'Serás el primero.')}
 else if(!M.red){if(t-M.ini>12000){c='mal';x='No llegamos al servidor del juego. Prueba a cambiar de wifi a datos.'}else x='Conectando…'}
 else if(E){c='mal';x='La tele no responde. Comprueba que sigue encendida y con la partida abierta.'}
 else if(t-M.redT>10000){c='mal';x=`No encontramos la sala ${M.codigo}. Revisa las letras y que la tele tenga la partida abierta.`}
 else x='Buscando la sala…';
 if(e.textContent!==x){e.textContent=x;e.className='estado '+c}
 if(c==='mal'&&M.quiere){M.quiere=false;mvNombre('')}
 if(hay&&M.quiere)ACM.entra();else if(hay&&M.dup)mvRepe(M.dup);
}
function mvNombre(h){const e=$('nomerr');if(!e||e.dataset.h===h)return;e.dataset.h=h;e.innerHTML=h;$('nom').setAttribute('aria-invalid',!!h&&!M.quiere)}
/* nombre repetido: si quien lo lleva está desconectado, puede ser la misma persona con otro navegador */
function mvRepe(n){
 const x=E.js.find(p=>p.n.toLowerCase()===n.toLowerCase());if(!x){M.dup='';mvNombre('');return false}
 M.dup=n;mvNombre(x.on?`Ya hay alguien que se llama ${esc(x.n)}. Pon otro nombre. Si eres tú, espera unos segundos.`:`${esc(x.n)} ya está en la partida, pero sin conexión. <button type="button" class="btn" data-m="recupera" data-id="${esc(x.id)}">Soy yo, volver a mi sitio</button> Si no eres tú, pon otro nombre.`);return true;
}
function mvEntra(){A();M.quiere=false;M.dup='';M.dentro=true;memo('nombre',M.n);memo('id-'+M.codigo,M.id);despierta();hola(1);pintarM();marca()}

const ACM={
 entra(){const n=$('nom').value.trim().replace(/\s+/g,' ');M.n=n;M.quiere=false;if(!n){mvNombre('Escribe tu nombre para entrar.');$('nom').focus();return}
  if(!E||Date.now()-ultT>15000){if($('mvsala').classList.contains('mal')){mvNombre('Todavía no podemos entrar: mira el aviso de arriba.');return}M.quiere=true;mvNombre('Entrarás en cuanto encontremos la sala…');return}
  if(E.js.length>=16){mvNombre('La sala está llena: caben 16 jugadores.');return}
  if(mvRepe(n)){$('nom').focus();return}M.nuevo=true;mvEntra()},
 recupera(b){const x=E.js.find(p=>p.id===b.dataset.id);if(!x||x.on)return;M.id=x.id;M.n=x.n;mvEntra()},
 sal(){const va=M.dentro&&E&&E.fase==='sala'&&redM&&redM.vivo();M.dentro=false;if(va)redM.decir({t:'adios',id:M.id});try{localStorage.removeItem('calo-id-'+M.codigo)}catch(e){}setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);location.reload()},va?400:0)},
 cara(){const p=E.js.find(x=>x.id===M.id);if(p)Taller.abre(typeof p.f==='string'?p.f:memo('cara'),p.c,c=>{memo('cara',c);mvDice({t:'cara',id:M.id,f:c})})},
 sig(b){if(!mvDice({t:'sig',id:M.id,k:E.k,fase:E.fase}))return;b.disabled=true;setTimeout(()=>b.disabled=false,2500);vibra(30)},
 otra(b){if(!mvDice({t:'otra',id:M.id,k:E.k}))return;b.disabled=true;setTimeout(()=>b.disabled=false,2500)},
 corrige(){edita=true;if(E.juego==='time'&&env&&!bor.p){bor.p={lat:env.v.lat,lon:env.v.lon};bor.y=env.v.y}pintarM();const i=document.querySelector('#cif,#txt,#r0');if(i)i.focus()},
 deja(){edita=false;pintarM()},
 foto(){mvFoto(E.d.img)},
 ano(b){if(b.dataset.ya){delete b.dataset.ya;return}mvAno((bor.y||mvANO)+ +b.dataset.d)},
 time(){const y=parseInt($('ano').value,10);if(!bor.p){mvFalla('Falta el sitio: toca el mapa para marcarlo.');$('mvmapa').scrollIntoView({block:'center'});return}if(!(y>=1800&&y<=mvHASTA)){mvFalla(`Pon un año entre 1800 y ${mvHASTA}.`,$('ano'));return}manda({lat:bor.p.lat,lon:bor.p.lon,y})},
 cerca(){const v=num($('cif').value);if(v===null){mvFalla($('cif').value.trim()?'Tiene que ser un número.':'Escribe tu cifra.',$('cif'));return}manda(v)},
 amigo(){const v=$('txt').value.trim();if(!v){mvFalla('Escribe una respuesta.',$('txt'));return}manda(v)},
 reto(){const v=[0,1,2,3,4].map(i=>$('r'+i).value.trim()).filter(Boolean);if(!v.length){mvFalla('Escribe al menos una.',$('r0'));return}manda(v)},
 vota(b){manda(b.dataset.id)},
 juez(b){const si=!!b.dataset.si,o=E.d.op.find(x=>x.id===b.dataset.id);if(o&&mvDice({t:'juez',id:M.id,k:E.k,a:b.dataset.id,si})){o.si=si;pintarM()}},
 tacha(b){const no=!!b.dataset.no,o=E.d.op.find(x=>x.id===b.dataset.id);if(o&&mvDice({t:'juez',id:M.id,k:E.k,a:b.dataset.id,i:+b.dataset.i,no})){o.items[+b.dataset.i].no=no;pintarM()}},
 listo(b){if(!mvDice({t:'listo',id:M.id,k:E.k}))return;b.disabled=true;setTimeout(()=>b.disabled=false,2500)}
};
function mvAno(y,deTexto){y=Math.max(1800,Math.min(mvHASTA,y));bor.y=y;if(!deTexto&&$('ano'))$('ano').value=y;if($('anor'))$('anor').value=y;mvGuarda()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-m]'),z=e.target.closest('[data-a=mz]');if(z)return mapZoom(z.dataset.m,+z.dataset.z);if(b&&M&&ACM[b.dataset.m])ACM[b.dataset.m](b)});
document.addEventListener('input',e=>{
 if(!M)return;const i=e.target.id,v=e.target.value;if(i==='nom'){M.dup='';M.quiere=false;mvNombre('');return}
 if(i==='cif'||i==='txt')bor.v=v;if(i==='cif')$('cifv').textContent=mvCifra(v);
 if(i==='ano'&&/^\d{4}$/.test(v.trim()))mvAno(+v,true);if(i==='anor')mvAno(+v);
 if(/^r\d$/.test(i)){bor.r=bor.r||[];bor.r[+i[1]]=v}
 const f=$('mverr');if(f&&f.textContent)f.textContent='';mvGuarda()});
document.addEventListener('change',e=>{if(M&&e.target.id==='ano'){const y=parseInt(e.target.value,10);mvAno(y>=1800&&y<=mvHASTA?y:bor.y||mvANO)}});
document.addEventListener('keydown',e=>{if(!M||e.key!=='Enter'||e.isComposing||e.target.tagName!=='INPUT'||e.target.form)return;const n=/^r([0-3])$/.exec(e.target.id);e.preventDefault();if(n){$('r'+(+n[1]+1)).focus();return}if(e.target.id==='ano'){e.target.blur();return}const b=$('envia');if(b)b.click()});
document.addEventListener('error',e=>{if(M&&e.target.classList&&e.target.classList.contains('fm')){const b=e.target.closest('.fotob');b.disabled=true;b.innerHTML='<em>La foto no carga aquí: mírala en la tele.</em>'}},true);
/* mantener pulsado − o + corre los años */
(()=>{let t=0,r=0;const para=()=>{clearTimeout(t);clearInterval(r)};
 document.addEventListener('pointerdown',e=>{const b=M&&e.target.closest&&e.target.closest('[data-m=ano]');if(!b)return;para();delete b.dataset.ya;t=setTimeout(()=>{b.dataset.ya=1;r=setInterval(()=>b.isConnected?mvAno((bor.y||mvANO)+ +b.dataset.d):para(),70)},420)});
 ['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,para));
 document.addEventListener('contextmenu',e=>{if(M&&e.target.closest('[data-m=ano],.mvm'))e.preventDefault()});
})();

/* ---- teclado en pantalla: nada debe quedar debajo ---- */
function mvVentana(){
 const v=document.querySelector('meta[name=viewport]');if(v)v.content='width=device-width,initial-scale=1,minimum-scale=1,viewport-fit=cover,interactive-widget=resizes-content';
 const vv=window.visualViewport;let alto=0,ancho=0,antes=false;
 const mira=()=>{
  const h=vv?vv.height*vv.scale:innerHeight,a=document.activeElement,esc=!!a&&a.matches('input:not([type=range])');if(ancho!==innerWidth){ancho=innerWidth;alto=esc?screen.height*.8:0}
  alto=Math.max(alto,h);const on=esc&&(h<alto*.78||h<260);document.body.classList.toggle('teclado',on);
  document.body.style.setProperty('--tapado',(vv&&vv.scale<1.05?Math.max(0,innerHeight-vv.height-vv.offsetTop):0)+'px');
  if(on&&!antes)requestAnimationFrame(()=>{const s=a.closest('.cinco,.uno')||a;s.scrollIntoView({block:'center'})});antes=on};
 (vv||window).addEventListener('resize',mira);if(vv)vv.addEventListener('scroll',mira);
 document.addEventListener('focusin',e=>{mira();if(antes&&e.target.matches('input'))e.target.scrollIntoView({block:'nearest'})});document.addEventListener('focusout',()=>setTimeout(mira,80));mvMira=mira;mira();
}

/* ---- gestos con uno o dos dedos, para el mapa y la foto ---- */
function mvGestos(el,h){
 const p=new Map();let ini=null,corre=false,modo='pan',u=null,tap={t:0,x:0,y:0};
 const rel=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left-el.clientLeft,e.clientY-r.top-el.clientTop]};
 const dos=()=>{const [a,b]=[...p.values()];return{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.max(24,Math.hypot(a[0]-b[0],a[1]-b[1]))}};
 el.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button||p.size>1)return;try{el.setPointerCapture(e.pointerId)}catch(x){}const q=rel(e);p.set(e.pointerId,q);
  if(p.size===1){ini=q;corre=false;modo=h.agarra&&h.agarra(...q)?'pin':'pan'}else{u=dos();corre=true;modo='pan'}});
 el.addEventListener('pointermove',e=>{const a=p.get(e.pointerId);if(!a)return;const q=rel(e);
  if(p.size===2){p.set(e.pointerId,q);const n=dos();h.zoom(n.d/u.d,u.x,u.y);h.mueve(n.x-u.x,n.y-u.y,'pan');u=n;return}
  if(!corre){if(Math.hypot(q[0]-ini[0],q[1]-ini[1])<9)return;corre=true}p.set(e.pointerId,q);h.mueve(q[0]-a[0],q[1]-a[1],modo)});
 const sube=e=>{if(!p.delete(e.pointerId))return;if(p.size){modo='pan';return}
  if(e.type==='pointerup'&&!corre){const [x,y]=ini,t=Date.now(),doble=t-tap.t<330&&Math.hypot(x-tap.x,y-tap.y)<30;tap={t:doble?0:t,x,y};h.toca&&h.toca(x,y,doble)}
  h.fin&&h.fin(modo,corre)};
 el.addEventListener('pointerup',sube);el.addEventListener('pointercancel',sube);
 el.addEventListener('wheel',e=>{e.preventDefault();h.zoom(Math.exp(-e.deltaY*.0018),...rel(e));h.fin&&h.fin('pan',true)},{passive:false});
}

/* ---- mapa del móvil: mientras se mueve solo se desplaza la lámina; al parar se redibuja ---- */
function mvCerca(p){
 if(!window.MAPA)return 'Sitio marcado';let m=null;for(const c of MAPA.cities){const [lon,lat]=unproj(c.x,c.y),d=km(p.lat,p.lon,lat,lon);if(!m||d<m.d)m={d,n:c.n}}
 return m.d<40?'En '+m.n:m.d<1500?`A ${fmt(m.d<100?Math.round(m.d/10)*10:Math.round(m.d/50)*50)} km de ${m.n}`:'Lejos de cualquier gran ciudad';
}
function mvMapa(caja){
 if(!window.MAPA){
  caja.innerHTML='<div class="mvm vacio"><p>Cargando el mapa…</p></div>';const t0=Date.now();
  const t=setInterval(()=>{if(!caja.isConnected)return clearInterval(t);if(window.MAPA){clearInterval(t);mvMapa(caja)}
   else if(Date.now()-t0>15000){clearInterval(t);caja.innerHTML='<div class="mvm vacio"><p>El mapa no ha llegado.</p><button class="btn" type="button">Volver a cargarlo</button></div>';caja.querySelector('button').onclick=()=>{const s=document.createElement('script');s.src='lib/mapa.js';document.head.appendChild(s);mvMapa(caja)}}},300);return}
 mundoDefs();
 caja.innerHTML=`<div class="mvw"><div class="mvm" tabindex="0" role="application" aria-label="Mapa del mundo. Flechas para moverte, más y menos para acercar o alejar, Intro para marcar el centro." aria-describedby="mvsitio"><div class="mvl"><svg class="map" aria-hidden="true"><rect x="-3000" y="-3000" width="7000" height="7000" fill="#b7c3b8"/><use href="#mundo"/><g class="lb"></g></svg></div><i class="mira" aria-hidden="true"></i><svg class="mvpin" viewBox="-12 -27 24 28" aria-hidden="true" hidden>${pinSVG(0,0,1,'#a8261c')}</svg><div class="mvz"><button type="button" data-z="2" aria-label="Acercar">+</button><button type="button" data-z=".5" aria-label="Alejar">−</button></div><button type="button" class="mvg" aria-expanded="false">Mapa grande</button></div><div class="mvp"><p class="maph" id="mvsitio" role="status"></p>${tiempo()}<button type="button" class="btn red mvhecho">Listo</button></div></div>`;
 const w=caja.firstChild,el=w.querySelector('.mvm'),lam=w.querySelector('.mvl'),svg=lam.firstChild,pin=w.querySelector('.mvpin'),sitio=w.querySelector('#mvsitio');
 const a=bor.vista?{...bor.vista}:{cx:500,cy:400,w:1000};let b=null,W=1,H=1,t=0,pide=0;
 const esca=()=>W/a.w,xy=(x,y)=>[a.cx+(x-W/2)/esca(),a.cy+(y-H/2)/esca()];
 const limita=()=>{a.w=Math.max(5,Math.min(1000,1000*W/H,a.w));const m=a.w*H/W/2;a.cx=Math.max(0,Math.min(MW,a.cx));a.cy=Math.max(m-20,Math.min(MW+20-m,a.cy))};
 const ponPin=()=>{pin.toggleAttribute('hidden',!bor.p);if(!bor.p)return;const [x,y]=proj(bor.p.lon,bor.p.lat);pin.style.transform=`translate(${(W/2+(x-a.cx)*esca()).toFixed(1)}px,${(H/2+(y-a.cy)*esca()).toFixed(1)}px)`};
 const fija=()=>{clearTimeout(t);t=0;b={...a};const h=a.w*H/W;svg.setAttribute('viewBox',[a.cx-a.w,a.cy-h,2*a.w,2*h].map(n=>n.toFixed(3)).join(' '));lam.style.transform='none';svg.querySelector('.lb').innerHTML=labelsSVG([a.cx-a.w/2,a.cy-h/2,a.w,h],W);ponPin();if(E&&E.juego==='time'){bor.vista={...a};mvGuarda()}};
 const dibuja=()=>{pide=0;const r=b.w/a.w,x=(b.cx-a.cx)*esca(),y=(b.cy-a.cy)*esca();if(r<.62||r>3||Math.abs(x)>W*.45||Math.abs(y)>H*.45){fija();return}lam.style.transform=`translate(${x}px,${y}px) scale(${r})`;ponPin();clearTimeout(t);t=setTimeout(fija,140)};
 const mueve=()=>{limita();if(!pide)pide=requestAnimationFrame(dibuja)};
 const zoom=(f,x,y)=>{const q=xy(x,y);a.w/=f;limita();const s=esca();a.cx=q[0]-(x-W/2)/s;a.cy=q[1]-(y-H/2)/s;mueve()};
 const cuenta=()=>{sitio.textContent=bor.p?mvCerca(bor.p)+'. Toca otro punto o arrastra la chincheta.':'Toca para marcar. Pellizca para ampliar.';w.classList.toggle('marcado',!!bor.p)};
 const marcaEn=(x,y)=>{const [lon,lat]=unproj(...xy(x,y));bor.p={lat:Math.max(-85,Math.min(85,lat)),lon};mvGuarda();ponPin();cuenta();const f=$('mverr');if(f)f.textContent=''};
 const pinXY=()=>{const [x,y]=proj(bor.p.lon,bor.p.lat);return[W/2+(x-a.cx)*esca(),H/2+(y-a.cy)*esca()]};
 mvGestos(el,{agarra(x,y){if(!bor.p)return false;const q=pinXY(),si=Math.hypot(x-q[0],y-(q[1]-20))<26;pin.classList.toggle('cogida',si);return si},
  mueve(dx,dy,modo){if(modo==='pin'){const q=pinXY(),[lon,lat]=unproj(...xy(Math.max(0,Math.min(W,q[0]+dx)),Math.max(0,Math.min(H,q[1]+dy))));bor.p={lat:Math.max(-85,Math.min(85,lat)),lon};ponPin()}else{a.cx-=dx/esca();a.cy-=dy/esca();mueve()}},
  zoom,toca(x,y,doble){if(doble)zoom(2.5,x,y);else{marcaEn(x,y);tick();vibra(15)}},
  fin(modo,corre){pin.classList.remove('cogida');if(modo==='pin'&&corre){mvGuarda();cuenta()}}});
 w.querySelectorAll('.mvz button').forEach(z=>z.onclick=()=>{const q=bor.p?pinXY():[W/2,H/2],cabe=q[0]>0&&q[0]<W&&q[1]>0&&q[1]<H;zoom(+z.dataset.z,...(cabe?q:[W/2,H/2]))});
 el.addEventListener('keydown',e=>{if(e.target!==el)return;const f={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(f){a.cx+=f[0]*a.w/10;a.cy+=f[1]*a.w/10;mueve()}else if(e.key==='+')zoom(1.6,W/2,H/2);else if(e.key==='-')zoom(1/1.6,W/2,H/2);else if(e.key==='Enter'||e.key===' ')marcaEn(W/2,H/2);else return;e.preventDefault()});
 const bg=w.querySelector('.mvg'),grande=si=>{w.classList.toggle('grande',si);document.body.classList.toggle('mvtapa',si);bg.setAttribute('aria-expanded',si);mide();if(si)el.focus();else{bg.focus({preventScroll:true});w.scrollIntoView({block:'center'})}};
 bg.onclick=()=>grande(true);w.querySelector('.mvhecho').onclick=()=>grande(false);w.addEventListener('keydown',e=>{if(e.key==='Escape'&&w.classList.contains('grande'))grande(false)});
 const mide=()=>{const nw=el.clientWidth,nh=el.clientHeight;if(!nw||!nh||nw===W&&nh===H)return;if(W>1)a.w*=nw/W;W=nw;H=nh;limita();fija()};
 new ResizeObserver(mide).observe(el);mide();cuenta();
}

/* ---- foto a pantalla completa ---- */
function mvFoto(src){
 let d=$('mvfoto');if(!d){d=document.createElement('dialog');d.id='mvfoto';d.setAttribute('aria-label','Foto ampliada');document.body.appendChild(d)}
 d.innerHTML=`<div class="mvfv"><img src="${esc(src)}" alt="La foto de la tele, ampliada" draggable="false"></div><div class="mvfb">${tiempo()}<button type="button" class="btn ghost" data-z=".625" aria-label="Alejar">−</button><button type="button" class="btn ghost" data-z="1.6" aria-label="Acercar">+</button><button type="button" class="btn red" data-z="0">Cerrar</button></div>`;
 const v=d.firstChild,i=v.firstChild;let k=1,x=0,y=0;
 const pon=()=>{const mx=Math.max(0,(i.offsetWidth*k-v.clientWidth)/2),my=Math.max(0,(i.offsetHeight*k-v.clientHeight)/2);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));i.style.transform=`translate(${x}px,${y}px) scale(${k})`};
 const zoom=(f,px,py)=>{const n=Math.max(1,Math.min(8,k*f)),r=n/k,cx=px-v.clientWidth/2,cy=py-v.clientHeight/2;x=cx-(cx-x)*r;y=cy-(cy-y)*r;k=n;pon()};
 mvGestos(v,{mueve(dx,dy){x+=dx;y+=dy;pon()},zoom,toca(px,py,doble){if(doble)zoom(k>1.2?1/k:2.8,px,py)}});
 d.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>+b.dataset.z?zoom(+b.dataset.z,v.clientWidth/2,v.clientHeight/2):d.close());
 d.showModal();d.querySelector('[data-z="0"]').focus();
}
