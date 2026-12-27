/* ================= PUNTUAR EL MENÚ =================
   La tele enseña el código y quién ha votado; cada móvil puntúa los platos con estrellas.
   Las notas de cada uno viajan del móvil a la tele y no se enseñan a nadie: solo sale la media.
   Voto: de 1 a 5 estrellas enteras · 0 = no lo ha comido (no cuenta) · null = sin contestar
   Hay varias cartas (CARTAS): la tele elige una al abrirse y se lo dice a los móviles (E.mn). tele es lo que va detrás de la # para abrirla,
   y fo, el principio de sus dibujos en img/menu. Una carta nueva es solo otra entrada aquí. */
const CARTAS={
iaia:{tele:'tele',mesa:'La mesa de la Iaia Mari',fo:'p',menu:[
 ['Mientras llegan todos',[['Jamón Visto y No Visto','Plato de jamón ibérico'],['Papas «Deja Alguna»','Papas crujientes, en peligro de extinción'],['Quesos de Ir Picando','Tabla de quesos con pasas']]],
 ['Para chuparse los dedos',[['Langostinos de Etiqueta','Langostinos frescos'],['Gambas de Alfombra Roja','Gambas rojas'],['Pequeñas pero Matonas','Tellinas']]],
 ['De un bocado',[['Vieiras de Terciopelo','Vieiras con bechamel'],['Joyas en su Concha','Zamburiñas'],['Caracoles con Carácter','Caracoles punchosos al horno con ajoaceite'],['Gulas que Quitan el Frío','Gulas con cayena y ajo']]],
 ['Los grandes platos de la iaia',[['La Sopa que Todo lo Cura','Sopa de cocido de galets con pelotas de Navidad'],['Redondo de Tiros Largos','Pollo relleno de queso, jamón serrano, jamón York y tomate']]],
 ['Siempre queda hueco para el postre',[['Fruta para Compensar','Piña, mango, fresas y melón'],['La Sobremesa Infinita','Cafés'],['Dulces de Toda la Vida','Turrones y pasteles de Navidad de cabello de ángel y boniato'],['Bombón al Ignacio','La receta, que la cuente Ignacio']]]]},
nadalet:{tele:'nadalet',mesa:'Dinar de Nadalet',sub:'Menú de festa 2026',fo:'n',menu:[
 ['Entrants',[['Taula de formatges artesans','Curats, semicurats, cremosos i aromatitzats, amb els seus acompanyaments'],['Taula d’ibèrics','Pernil curat, llom, xoriço, salsitxó i fuet'],['Assortiment d’embotits','Embotits curats seleccionats i especialitats de xarcuteria'],['Degustació de patés i terrines','Patés variats, terrines de carn i especialitats untables'],['Selecció de pans i cruixents','Picos, rosquilletes, regañás, torrades, crackers i galetes salades']]],
 ['De la mar',[['Polp a la gallega','Polp tendre sobre base de creïlla, amb oli d’oliva, pebre roig i sal'],['Tellines a l’allet','Tellines saltades amb oli d’oliva i all'],['Cloïsses a la marinera','Cloïsses en salsa marinera tradicional']]],
 ['Plat principal',[['Arròs al forn tradicional','Costella de porc, cansalada, llonganissa, botifarra seca, cigrons, creïlla, tomaca, all i caldo casolà de pollastre']]],
 ['Postres',[['Pastissets de Nadal','De cabell d’àngel i de moniato, estos últims casolans del tio José'],['Dolços nadalencs','Selecció de torrons i polvorons']]]]}};
let CARTA,MENU,PLATOS,NP;
const carta=k=>{CARTA=Object.hasOwn(CARTAS,k)?k:'iaia';MENU=CARTAS[CARTA].menu;PLATOS=MENU.flatMap(g=>g[1]);NP=PLATOS.length};carta('iaia');

/* ---------------- común ---------------- */
const SITIO='https://lfernandez0707.github.io/calo-sin-cansancio/menu.html',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ';
const memoria=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null};
const leer=k=>{try{return JSON.parse(memoria(k))}catch(e){return null}};
/* cada carta guarda su votación aparte */
const GUARDA=()=>CARTA==='iaia'?'menu-tele':'menu-tele-'+CARTA;
const codigoDe=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
const buenaCara=f=>/^@[1-9]\d?$/.test(f)&&+f.slice(1)<=AFORO;
const busto=(f,c)=>`<span class="busto ${c||''}"><img src="img/corto/g${f.slice(1)}.webp?c=7" alt=""></span>`;
const despierta=()=>Vuelta.enciende();
const plural=(n,a,b)=>n+' '+(n===1?a:b),coma=(x,d=2)=>x.toFixed(d).replace('.',',');
const sinRed='<section class="papel solo"><h2>No se puede conectar</h2><p>Abre la web con https, en Chrome o Safari, y revisa internet.</p></section>';
const letrero=c=>`<p class="cod" aria-label="Código ${c}">${[...c].map(l=>`<b>${l}</b>`).join('')}</p>`;
const buenVoto=x=>x===null||typeof x==='number'&&x>=0&&x<=5&&x*2%1===0;
const hechos=v=>v.filter(x=>x!==null).length,vacio=()=>Array(NP).fill(null);
const foto=(i,c='')=>`<img class="fo ${c}" src="img/menu/${CARTAS[CARTA].fo}${i}.webp" alt="" width="440" height="340">`,guir='<img class="guir" src="img/menu/guirnalda.webp" alt="">';
const PUNTA='M12 1.6l3.2 6.7 7.3 1-5.3 5.100 1.300 7.300L12 18.200l-6.500 3.500 1.300-7.300L1.500 9.300l7.300-1z';
const estrella=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PUNTA}" class="hu"/><path d="${PUNTA}" class="ll" style="clip-path:inset(-2px ${100-p*100}% -2px -2px)"/><path d="${PUNTA}" class="bo"/></svg>`;
const estrellas=v=>`<span class="ests" role="img" aria-label="${coma(v)} de 5">${[0,1,2,3,4].map(i=>estrella(Math.max(0,Math.min(1,v-i)))).join('')}</span>`;
/* solo se repinta si cambia algo, sin perder el foco */
let pintado='';
function poner(h){if(h===pintado)return false;pintado=h;const a=document.activeElement,k=a&&a.dataset&&a.dataset.k;Filtro.pon($('app'),h);if(k){const n=document.querySelector(`[data-k="${k}"]`);if(n)n.focus({preventScroll:true})}return true}

/* ---------------- las cuentas ---------------- */
/* un plato que ha probado muy poca gente no puede ganar por un solo 5: va aparte, con su nota */
function cuentas(votos){
 const con=votos.filter(v=>hechos(v)),min=con.length<4?1:Math.max(2,Math.ceil(con.length/4));
 const l=PLATOS.map(([n,d],i)=>{const x=con.map(v=>v[i]).filter(z=>z>0);return{i,n,d,c:x.length,m:x.length?x.reduce((a,b)=>a+b,0)/x.length:0}});
 const orden=(a,b)=>b.m-a.m||b.c-a.c||a.i-b.i;let si=l.filter(p=>p.c>=min).sort(orden),no=l.filter(p=>p.c&&p.c<min).sort(orden);
 if(si.length<3){si=l.filter(p=>p.c).sort(orden);no=[]}
 si.forEach((p,k)=>p.p=k&&Math.abs(si[k-1].m-p.m)<1e-9?si[k-1].p:k+1);
 /* el que más divide a la mesa: la mayor diferencia entre unos y otros */
 const dis=p=>{const x=con.map(v=>v[p.i]).filter(z=>z>0);return x.reduce((a,z)=>a+(z-p.m)**2,0)/x.length},lio=si.filter(p=>p.c>2).map(p=>[dis(p),p]).sort((a,b)=>b[0]-a[0])[0];
 const t=con.flat().filter(z=>z>0);return{lio:lio&&lio[0]>=.5?lio[1]:null,si,no,nada:l.filter(p=>!p.c),gente:con.length,media:t.length?t.reduce((a,b)=>a+b,0)/t.length:0}}

/* ================= TELE ================= */
let G=null,red=null,seguro=0;
const lista=()=>G.orden.map(f=>G.j[f]),vivo=p=>Date.now()-p.visto<14000;
const nueva=()=>({codigo:Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>LETRAS[b%24]).join(''),v:0,fase:'votar',paso:0,j:{},orden:[],fuera:[]});
const guardar=()=>memoria(GUARDA(),JSON.stringify({t:Date.now(),g:G}));
const enlace=()=>(location.protocol==='https:'?location.href.split('#')[0]:SITIO)+'#'+G.codigo;
async function abrirTele(k){
 carta(k);
 document.body.className='entele';const x=leer(GUARDA());
 G={...nueva(),...(x&&x.g&&/^[A-Z]{4}$/.test(x.g.codigo)&&Date.now()-x.t<18*36e5?x.g:{})};
 Sonidos.pagina(()=>G.fase==='votar'?'navidad':G.paso<4?'intriga':'victoria',true);despierta();guardar();pintar();
 try{red=await conectar('menu-'+G.codigo,true,oir,()=>{pintar();emitir()})}catch(e){poner(sinRed);return}
 pintar();let n=0;setInterval(()=>{/* quien se equivocó de persona y se fue sin votar no se queda en la lista */const f=lista().filter(p=>!p.fin&&!vivo(p)&&!hechos(p.v));f.forEach(p=>delete G.j[p.f]);if(f.length)G.orden=G.orden.filter(x=>G.j[x]);if(++n%3===0)emitir();if(n%25===0&&lista().some(vivo))red.renovar(20000);pintar()},1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()})}
/* a los móviles no les llega ninguna nota, solo quién ha acabado */
function emitir(){if(!red||!G)return;G.v=Math.max(G.v+1,Date.now());guardar();
 red.decir({t:'e',mn:CARTA,v:G.v,fase:G.fase,fam:leeFamilia(),fuera:G.fuera.slice(-40),js:lista().map(p=>({id:p.id,f:p.f,n:p.n,k:p.k,fin:p.fin,on:vivo(p)?1:0}))})}
function oir(m){
 if(m.t==='adios'){const p=G.j[m.f];if(p&&p.id===m.id&&!p.fin){delete G.j[m.f];G.orden=G.orden.filter(f=>f!==m.f);pintar();emitir()}return}
 if(m.t!=='voto'||typeof m.id!=='string'||m.id.length>40||G.fuera.includes(m.id)||!buenaCara(m.f))return;
 let p=G.j[m.f];const nuevo=!p;
 if(p&&p.id!==m.id){if(p.fin||vivo(p))return;p=null}
 if(!p){const n=String(m.n||'').trim().slice(0,14);if(!n)return;p=G.j[m.f]={id:m.id,f:m.f,n,v:vacio(),k:-1,fin:0,visto:0};if(nuevo)G.orden.push(m.f)}
 const off=!vivo(p);p.visto=Date.now();let cambia=nuevo||off;
 if(G.fase==='votar'&&Number.isFinite(m.k)&&m.k>p.k&&Array.isArray(m.v)&&m.v.length===NP&&m.v.every(buenVoto)){const antes=p.fin;p.k=m.k;p.v=m.v;p.fin=m.fin&&hechos(m.v)===NP?1:0;cambia=true;if(p.fin&&!antes)ding()}
 if(cambia||m.ya){pintar();emitir()}}

const ficha=p=>`<div class="com ${p.fin?'ya':''} ${vivo(p)||p.fin?'':'aus'}">${busto(p.f)}<b>${esc(p.n)}</b><span>${p.fin?'¡Listo!':`${hechos(p.v)} de ${NP}`}</span><button class="x" data-h="echar" data-f="${p.f}" aria-label="Quitar a ${esc(p.n)}">×</button></div>`;
function vistaVotar(){
 const l=lista(),fin=l.filter(p=>p.fin).length,hay=l.some(p=>p.v.some(x=>x>0)),u=enlace().split('#')[0].replace(/^https?:\/\//,'');
 return `<section class="papel sala">${guir}<div class="izq"><h1>Puntuad el menú</h1><div class="qr" id="qr"></div>${letrero(G.codigo)}<p class="nota">${esc(u)}</p></div>
 <div class="der"><header class="mcab"><h2>${CARTAS[CARTA].mesa}</h2>${CARTAS[CARTA].sub?`<p class="sub">${CARTAS[CARTA].sub}</p>`:''}<p>Escanead el código, tocad quién sois y poned estrellas a cada plato.</p></header>
 <div class="comen n${Math.min(4,Math.ceil(l.length/6))}">${l.map(ficha).join('')||'<p class="grande">Aquí iréis saliendo.</p>'}</div>
 <div class="pie"><button class="bt rojo gran" data-h="ver" ${hay?'':'disabled'}>${seguro==='ver'?'¿Seguro? Toca otra vez':'Ver los resultados'}</button><span class="nota">${!l.length?'Todavía no ha entrado nadie.':seguro==='ver'?`Aún ${l.length-fin===1?'falta 1 persona':'faltan '+(l.length-fin)+' personas'} por acabar.`:fin===l.length?`Han acabado ${l.length===1?'la única persona que ha entrado':'todos los que han entrado, '+l.length}.`:`Han acabado ${fin} de ${l.length}.`}</span>${l.length?`<button class="bt peq" data-h="cero">${seguro==='cero'?'¿Borrar todo? Otra vez':'Empezar de cero'}</button>`:''}</div></div></section>`}
const PUESTO=['','El mejor plato','El segundo','El tercero'];
function vistaRes(){
 const R=cuentas(lista().map(p=>p.v)),k=3-G.paso;/* paso 0: redoble; 1: tercero; 2: segundo; 3: primero; 4: la lista */
 const top=Math.min(3,R.si.length);
 if(G.paso<4){const p=G.paso?R.si[k]:null;
  return `<section class="papel premio p${G.paso}">${p?`<p class="grande">${PUESTO[k+1]}</p>${foto(p.i)}<h1>${esc(p.n)}</h1><p class="que">${esc(p.d)}</p>${estrellas(p.m)}<strong>${coma(p.m)}</strong><p class="nota">${plural(p.c,'persona lo ha puntuado','personas lo han puntuado')}</p>`:`${guir}<p class="grande">${CARTAS[CARTA].mesa}</p><h1>¿Cuál ha sido el mejor plato?</h1><p class="que">Han votado ${plural(R.gente,'persona','personas')}.</p>`}
  <div class="pie"><button class="bt rojo gran" data-h="sigue">${!p?(top>2?'El tercer puesto':top>1?'El segundo puesto':'El ganador'):k===2?'El segundo puesto':k===1?'¡El ganador!':'Ver todos los platos'}</button></div></section>`}
 const fila=(p,c='')=>`<li class="${c} ${p.p===1?'uno':''}"><i>${p.p||'–'}</i>${foto(p.i)}<span><b>${esc(p.n)}</b><small>${esc(p.d)}</small></span>${p.c?`${estrellas(p.m)}<strong>${coma(p.m)}</strong>`:'<em>Nadie lo ha probado</em>'}<u>${p.c?plural(p.c,'voto','votos'):''}</u></li>`;
 const pr=lista().map(p=>[p.v.filter(x=>x>0).length,p]),mx=Math.max(...pr.map(x=>x[0])),com=pr.filter(x=>x[0]===mx).map(x=>x[1].n);
 return `<section class="papel notas"><header><h1>Las notas del menú</h1><p class="total">Nota de la comida <b>${coma(R.media)}</b> de 5</p></header>
 <p class="extra">${com.length<4?`<span><b>${com.length>1?'Quienes más han probado':'Quien más ha probado'}:</b> ${esc(com.join(', ').replace(/, ([^,]*)$/,' y $1'))}, ${mx} platos</span>`:''}${R.lio?`<span><b>El que más os divide:</b> ${esc(R.lio.n)}</span>`:''}</p>
 <ol class="${CARTA}" style="--f:${Math.ceil(NP/2)}">${R.si.map(p=>fila(p)).join('')}${R.no.map(p=>fila(p,'poco')).join('')}${R.nada.map(p=>fila(p,'poco')).join('')}</ol>
 <div class="pie"><button class="bt" data-h="otra">Ver otra vez el podio</button><button class="bt" data-h="abre">Volver a votar</button><span class="nota">${R.no.length?'Con «–», los platos que ha probado muy poca gente.':`Han votado ${plural(R.gente,'persona','personas')}. «No lo he comido» no cuenta.`}</span></div></section>`}
function pintar(){
 if(!G||!red&&G.fase==='votar'&&pintado)return;
 if(poner(G.fase==='votar'?vistaVotar():vistaRes())&&G.fase==='votar'){const q=$('qr');new QRCode(q,{text:enlace(),width:400,height:400,colorDark:'#1b120c',colorLight:'#ffffff'});q.removeAttribute('title')}}
let segT=0;const pregunta=k=>{if(seguro===k){seguro=0;return true}seguro=k;clearTimeout(segT);segT=setTimeout(()=>{seguro=0;pintar()},4000);pintar();return false};
function pulsaTele(e){
 const b=e.target.closest('[data-h]');if(!b)return;A();const h=b.dataset.h;
 if(h==='echar'){const p=G.j[b.dataset.f];if(!p||!pregunta('x'+p.f)){if(p)toast(`Toca otra vez la × para quitar a ${p.n} y sus notas`);return}G.fuera.push(p.id);delete G.j[p.f];G.orden=G.orden.filter(f=>f!==p.f)}
 if(h==='cero'){if(!pregunta('cero'))return;memoria(GUARDA(),null);location.reload();return}
 if(h==='ver'){if(lista().some(p=>!p.fin)&&!pregunta('ver'))return;G.fase='res';G.paso=0;drumroll(1)}
 if(h==='sigue'){const n=cuentas(lista().map(p=>p.v)).si.length;G.paso=G.paso?G.paso+1:Math.max(1,4-Math.min(3,n));if(G.paso===3){fanfare();confetti(260)}else if(G.paso<3)ding();else confetti(120)}
 if(h==='otra')G.paso=0;
 if(h==='abre'){G.fase='votar';G.paso=0}
 pintar();emitir()}

/* ================= MÓVIL ================= */
let M=null,E=null;
const DICE=['','No repito','Se deja comer','Rico','Muy rico','¡Para repetir!'];
const vibra=p=>{try{navigator.vibrate(p)}catch(e){}};
const guardaM=()=>memoria('menu-yo-'+M.codigo,JSON.stringify({id:M.id,f:M.f,n:M.n,v:M.v,k:M.k,fin:M.fin,mn:CARTA}));
const limpia=()=>{Object.assign(M,{id:azar(8),f:'',n:'',v:vacio(),k:0,fin:0});guardaM()};
async function abrirMovil(codigo){
 document.body.className='enmovil';M={codigo,e:0,oido:0,ini:Date.now(),renueva:0,cada:12000,red:false};
 const g=leer('menu-yo-'+codigo);if(g)carta(g.mn);if(g&&g.id&&Array.isArray(g.v)&&g.v.length===NP&&g.v.every(buenVoto))Object.assign(M,g);else limpia();delete M.mn;
 pintaM();
 try{M.r=await conectar('menu-'+codigo,false,oirM,v=>{M.red=v;if(v)manda(1);avisoM()})}catch(e){poner(sinRed);return}
 setInterval(()=>{manda();const t=Date.now();if(t-(M.oido||M.ini)>9000&&t-M.renueva>M.cada){M.renueva=t;M.cada=Math.min(30000,M.cada*1.5);M.r.renovar(8000)}avisoM()},2500);
 setInterval(()=>{if(M.f&&Date.now()-M.oido<9000)M.r.renovar(20000)},25000);
 const vuelve=()=>{if(document.hidden)return;M.r.renovar(6000);manda(1);avisoM()};document.addEventListener('resume',vuelve);despierta();
 document.addEventListener('visibilitychange',vuelve);addEventListener('pageshow',e=>{if(e.persisted)vuelve()});addEventListener('online',vuelve);addEventListener('offline',avisoM)}
/* siempre va la papeleta entera: si un mensaje se pierde, el siguiente lo arregla */
const manda=ya=>{if(M.r&&M.f)M.r.decir({t:'voto',id:M.id,f:M.f,n:M.n,v:M.v,k:M.k,fin:M.fin,ya:ya||!E?1:0})};
let mandaT=0;const cambia=()=>{M.k++;guardaM();clearTimeout(mandaT);mandaT=setTimeout(()=>manda(),350);pintaM()};
function avisoM(){
 const t=Date.now(),a=$('aviso');let x='';if(!navigator.onLine)x='Sin conexión a internet. Tus notas están guardadas.';else if(!M.red)x=t-M.ini<2500?'':M.oido?'Reconectando…':'Conectando…';else if(t-(M.oido||M.ini)>10000)x=M.oido?'La tele no responde. ¿Sigue abierta?':'No encontramos esa mesa. ¿Está abierta en la tele?';
 a.hidden=!x;if(a.textContent!==x)a.textContent=x}
const mio=()=>E&&E.js.find(p=>p.id===M.id&&p.f===M.f);
function oirM(m){
 if(m.t!=='e'||m.v<=M.e)return;M.e=m.v;M.oido=Date.now();M.cada=12000;E=m;
 /* la carta la dice la tele; los platos sin contestar dependen de cuántos tenga */
 if(typeof m.mn==='string'&&m.mn!==CARTA&&Object.hasOwn(CARTAS,m.mn)){carta(m.mn);limpia()}
 if(m.fuera.includes(M.id)){const d=M.f;limpia();if(d)toast('Te han quitado de la lista. Puedes volver a entrar.')}
 else if(M.f&&!mio()){const x=m.js.find(p=>p.f===M.f);if(x&&(x.fin||x.on)){limpia();toast('Esa persona ya está votando con otro móvil')}else manda(1)}
 if(mio())Vuelta.apunta('menu',M.codigo,M.n,M.f);
 pintaM();avisoM()}
const cabeza=()=>`<header class="yo e0">${busto(M.f)}<b>${esc(M.n)}</b><span>${hechos(M.v)} de ${NP}</span></header>`;
function vistaEntra(){
 if(!E)return `<section class="papel solo">${guir}<h1>Puntuar el menú</h1><p class="grande">Buscando la tele…</p>${letrero(M.codigo)}</section>`;
 if(E.fase!=='votar')return '<section class="papel solo"><h1>¡A mirar la tele!</h1><p class="grande">Ya están saliendo los resultados.</p></section>';
 return `<section class="papel solo">${guir}<h2>¿Quién eres?</h2>${Filtro.caja('quien')}<div class="gente">${NOMBRES.map((nn,i)=>{const f='@'+(i+1),x=E.js.find(p=>p.f===f),n=x?x.n:E.fam[f]||nn;return `<button data-m="soy" data-f="${f}" data-n="${esc(n)}" ${x&&(x.fin||x.on)?'disabled':''}>${busto(f)}<b>${esc(n)}</b>${x&&x.fin?'<small>Ya ha votado</small>':''}</button>`}).join('')}</div></section>`}
function plato([n,d],i){const v=M.v[i];
 return `<article class="plato ${v===null?'':'ok'} ${v===0?'nop':''}" id="p${i}">${foto(i)}<h3>${esc(n)}</h3><p>${esc(d)}</p><div class="pone" role="group" aria-label="Estrellas para ${esc(n)}">${[1,2,3,4,5].map(s=>`<button data-m="pon" data-i="${i}" data-s="${s}" data-k="${i}-${s}" aria-label="${plural(s,'estrella','estrellas')}">${estrella(Math.max(0,Math.min(1,(v||0)-s+1)))}</button>`).join('')}</div><output>${v?DICE[Math.ceil(v)]:''}</output><button class="noc ${v===0?'sel':''}" data-m="no" data-i="${i}" data-k="${i}-no" aria-pressed="${v===0}">${v===0?'✓ ':''}No lo he comido</button></article>`}
function vistaVota(){let i=0;const f=NP-hechos(M.v);
 return `${cabeza()}${guir}<p class="ayu">De 1 a 5 estrellas. <b>Nadie verá tus notas, solo la media.</b> <button class="nosoy" data-m="nosoy">No soy ${esc(M.n)}</button></p>${MENU.map(([t,l])=>`<section class="papel grupo"><h2>${t}</h2>${l.map(p=>plato(p,i++)).join('')}</section>`).join('')}<div class="envia"><button class="bt gran ${f?'':'rojo'}" data-m="envia">${f?(f===1?'Falta 1 plato':`Faltan ${f} platos`):'Enviar mis notas'}</button></div>`}
function vistaHecho(){const p=mio(),ok=p&&p.fin&&p.k>=M.k,m=Math.max(...M.v),mej=PLATOS.filter((_,i)=>m>0&&M.v[i]===m),abre=!E||E.fase==='votar';
 return `${cabeza()}<section class="papel solo"><h1>${abre?ok?'¡Notas enviadas!':'Enviando…':'¡A mirar la tele!'}</h1><p class="grande">${abre?ok?'Los resultados saldrán en la tele.':'No cierres esta página todavía.':'Ya están saliendo los resultados.'}</p>${mej.length?`<p>${mej.length===1?'Tu favorito':'Tus favoritos'}: <b>${esc(mej.slice(0,3).map(x=>x[0]).join(', '))}${mej.length>3?' y '+(mej.length-3)+' más':''}</b></p>`:''}${abre?`<button class="bt" data-m="edita">Cambiar mis notas</button>${ok?'<button class="bt" data-m="otro">Que vote otra persona con este móvil</button>':''}`:''}</section>`}
function pintaM(){if(M)poner(!M.f?vistaEntra():M.fin||E&&E.fase!=='votar'?vistaHecho():vistaVota())}
function pulsaM(e){
 const b=e.target.closest('[data-m]');if(!b)return;A();const m=b.dataset.m,i=+b.dataset.i;
 if(m==='soy'){M.f=b.dataset.f;M.n=b.dataset.n;guardaM();manda(1);pintaM();scrollTo(0,0)}
 if(E&&E.fase!=='votar')return;
 if(m==='pon'){M.v[i]=+b.dataset.s;vibra(15);cambia()}
 if(m==='no'){M.v[i]=M.v[i]===0?null:0;vibra(15);cambia()}
 if(m==='envia'){const f=M.v.indexOf(null);if(f>=0){const x=$('p'+f);x.scrollIntoView({block:'center',behavior:'smooth'});x.classList.add('mira');return}M.fin=1;cambia();manda(1);scrollTo(0,0)}
 if(m==='edita'){M.fin=0;cambia();scrollTo(0,0)}
 if(m==='nosoy'){if(M.r)M.r.decir({t:'adios',id:M.id,f:M.f});limpia();Vuelta.olvida('menu');pintaM();scrollTo(0,0)}
 if(m==='otro'){limpia();pintaM();scrollTo(0,0)}}

/* ================= ENTRADA ================= */
function portada(){
 document.body.className='';poner(`<section class="papel solo portada">${guir}<h1>Puntuar el menú</h1><p class="grande">Estrellas para cada plato.</p>${(x=>x&&memoria('menu-yo-'+x.c)?`<a class="bt rojo gran" href="#${x.c}">Volver a mis notas · eres ${esc(x.n)}</a>`:'')(Vuelta.ultima('menu'))}<p>¿Qué menú abrís en la tele?</p>${Object.entries(CARTAS).reverse().map(([k,c])=>`<button class="bt rojo gran" data-c="${k}">${c.mesa}</button>`).join('')}<form id="une"><label for="cod">¿Ya está en la tele? Escribe las 4 letras</label><div class="fila"><input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="ABCD"><button class="bt gran">Entrar</button></div></form></section>`);
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{A();history.replaceState(null,'','#'+CARTAS[b.dataset.c].tele);abrirTele(b.dataset.c)});
 $('cod').oninput=e=>{const c=codigoDe(e.target.value);if(c!==e.target.value)e.target.value=c};
 $('une').onsubmit=e=>{e.preventDefault();const c=codigoDe($('cod').value);if(c.length<4){toast('Son 4 letras');return}location.hash=c}}
$('app').addEventListener('click',e=>{if(M)pulsaM(e);else if(G)pulsaTele(e)});
addEventListener('hashchange',()=>{if(!G||location.hash!=='#'+CARTAS[CARTA].tele)location.reload()});
{const h=location.hash.slice(1),k=Object.keys(CARTAS).find(k=>CARTAS[k].tele===h);if(k)abrirTele(k);else if(/^[A-Za-z]{4}$/.test(h))abrirMovil(codigoDe(h));else portada()}
