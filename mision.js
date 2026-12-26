/* ================= MISIÓN SECRETA =================
   Página suelta, hermana de amigo.html. Cada uno recibe en su móvil una misión para toda la cena; el recuento, a los postres.
   Entre medias se juega a otra cosa y nadie está conectado, así que cada parte guarda lo suyo:
   - Tele, en calo-mision: codigo = sala; j = partida (cambia al empezar de nuevo); nom = nombres (copia propia, por si otro juego toca calo-familia);
     gente = {persona: {d: móvil, niv, m: [misión, reserva], cam, est, por, s, lib}}; fase = cena | reve | fin | lista;
     orden, i, paso = por dónde va la revelación; ver = {persona: {r: si|pi|no, por}} es lo que decide la familia.
   - Móvil, en calo-mision-yo: su misión y su reserva, si ha cambiado (cam), qué dice que ha pasado (est: ''|si|pi, por = quién le pilló) y s, el número del último cambio.
     El móvil manda en cam, est y por; la tele, en el reparto y en los turrones. La reserva se reparte al entrar: por eso se puede cambiar sin conexión.
   Los turrones no se guardan: se cuentan de `ver`. Una misión viaja solo como número y en un mensaje para su móvil. */
/* las listas solo pueden crecer por el final de DEMAS: el número de cada misión está guardado en los móviles */
const FACILES=[
'Consigue que alguien diga la palabra «calcetín».',
'Haz que alguien te cuente qué pedía a los Reyes de pequeño.',
'Di «¡qué rico!» cinco veces durante la cena sin que nadie lo note.',
'Consigue que alguien cante un trozo de un villancico.',
'Choca los cinco con tres personas distintas.',
'Consigue que alguien imite a un animal.',
'Haz reír a alguien con un chiste.',
'Consigue que dos personas te digan cuál es su turrón favorito.',
'Brinda con agua por los Reyes Magos y que alguien brinde contigo.',
'Consigue que alguien te cuente una trastada de cuando era pequeño.',
'Cuela la palabra «dinosaurio» tres veces en la conversación.',
'Consigue que alguien cuente hasta diez en voz alta.',
'Di algo bonito a tres personas distintas.',
'Consigue que tres personas te digan «feliz Navidad».',
'Consigue que alguien ponga cara de pez.',
'Pide a alguien que te enseñe a decir «hola» en otro idioma.',
'Consigue que tres personas distintas te pasen algo de la mesa.',
'Averigua el color favorito de tres personas.',
'Haz un dibujo en una servilleta de papel y regálaselo a alguien.',
'Consigue que la mesa hable un rato de perros o de gatos.',
'Di una frase con voz de robot y que alguien te conteste igual.',
'Consigue que alguien silbe una canción.',
'Consigue que alguien adivine en qué animal estás pensando.',
'Ponte a aplaudir y que al menos dos personas aplaudan contigo.',
'Consigue que alguien diga «abracadabra».',
'Consigue que alguien cuente de qué se disfrazaba de pequeño.',
'Di «¡jo, jo, jo!» como Papá Noel y que alguien te responda igual.',
'Consigue que alguien te cuente un cuento muy corto.',
'Pregunta a tres personas qué superpoder les gustaría tener.',
'Consigue que alguien haga el ruido de una moto.',
'Consigue que alguien diga un trabalenguas.',
'Consigue que alguien baile sin levantarse de la silla.',
'Consigue que dos personas discutan si es mejor la playa o la montaña.',
'Ponle nombre a una aceituna o a un trozo de pan y preséntaselo a alguien.',
'Usa una servilleta enrollada como micrófono y entrevista a alguien.',
'Consigue que alguien diga «¡me rindo!».',
'Saca la lengua a alguien y que te la saque también.',
'Consigue que alguien te diga que has crecido o que has cambiado mucho.'],
DEMAS=[
'Consigue que alguien brinde por los calcetines.',
'Cuela tres refranes en la conversación, como si fueras un sabio.',
'Consigue que alguien diga «eso lo sabía yo».',
'Consigue que dos personas discutan si la tortilla va con cebolla o sin cebolla.',
'Consigue que alguien explique algo usando cubiertos, vasos o migas de pan.',
'Saca el tema del tiempo tres veces y que siempre haya alguien que te siga.',
'Consigue que alguien cuente cómo conoció a su pareja o a su mejor amigo.',
'Consigue que alguien diga «en mis tiempos» o «antes esto no pasaba».',
'Repite la última palabra de lo que diga alguien. Hazlo cinco veces sin que lo note.',
'Inventa un dato sobre los langostinos y consigue que alguien se lo crea.',
'Consigue que toda la mesa se quede callada tres segundos.',
'Consigue que alguien cante la canción de un anuncio.',
'Consigue que la mesa hable de un programa de la tele de hace más de veinte años.',
'Consigue que alguien vuelva a contar una anécdota que ya os sabéis todos.',
'Di «como dijo Cervantes» delante de una frase que Cervantes no dijo jamás.',
'Consigue que alguien imite a un famoso.',
'Consigue que alguien te explique paso a paso cómo se pone una lavadora.',
'Tócate la nariz hasta que alguien te copie sin darse cuenta.',
'Consigue que alguien defienda la pizza con piña, o que la ataque con pasión.',
'Propón un viaje a la Luna y consigue que alguien se apunte.',
'Consigue que alguien haga una predicción para el año que viene.',
'Consigue un aplauso para quien ha cocinado sin pedirlo tú directamente.',
'Convence a alguien de que tome un bocado con la otra mano.',
'Consigue que alguien hable como un locutor de radio.',
'Di «no es por presumir, pero…» tres veces.',
'Consigue que alguien te cuente qué haría si le tocara el Gordo.',
'Consigue que alguien diga la palabra «murciélago».',
'Alaba el salero muy en serio hasta que alguien te dé la razón.',
'Consigue que dos personas elijan juntas la mejor canción del verano de la historia.',
'Consigue que alguien enseñe una foto antigua.',
'Consigue que alguien cuente cuál es el regalo más raro que ha visto en su vida.',
'Acaba tres frases con «y punto en boca».',
'Pide a alguien que repita algo «porque no lo has oído». Tres veces en toda la cena.',
'Consigue que alguien dé una clase de cómo se pela bien una mandarina.',
'Consigue que alguien diga de memoria un número de teléfono de hace años.',
'Dale la razón en todo a una persona durante cinco minutos.',
'Quédate mirando al techo hasta que otra persona mire también.',
'Consigue que la mesa vote algo a mano alzada.',
'Haz un brindis que rime y que todos levanten el vaso, aunque sea de agua.',
'Cuela los títulos de tres películas en la conversación sin que nadie lo note.',
'Consigue que alguien diga «¡qué barbaridad!».',
'Consigue que alguien cuente en voz alta cuántos sois a la mesa.',
'Pide consejo muy en serio sobre algo absurdo, como doblar servilletas, y que alguien te lo dé.',
'Convence a alguien de que en algún país se empieza a cenar por el postre.',
'Consigue que alguien recite la tabla del siete.',
'Consigue que alguien cuente cómo fue su primer trabajo o su primer día de cole.',
'Narra la cena como si fuera un partido de fútbol durante diez segundos.',
'Consigue que alguien diga una palabra que los más jóvenes no conozcan y la explique.'];
const MIS=[...FACILES,...DEMAS],VALE=3; /* turrones por misión */
let spinning=false; /* lo mira spinTicks() */
const TOTAL=AFORO,LARGO=14,IDS=Array.from({length:TOTAL},(_,i)=>'@'+(i+1));
const lee=k=>{try{const o=JSON.parse(localStorage.getItem(k));return o&&typeof o==='object'?o:null}catch(e){return null}},guarda=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o));return true}catch(e){toast('Este navegador no deja guardar: no cierres la página');return false}};
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,busto=id=>`<img class="busto" src="img/corto/g${id.slice(1)}.webp?c=4" alt="">`;
const pon=(id,f)=>{const e=$(id);if(e)e.onclick=f},boton=(id,t,off)=>`<button class="btn sm ghost" id="${id}"${off?' disabled':''}>${t}</button>`,turrones=n=>n===1?'1 turrón':n+' turrones';
/* azar uniforme: se descartan los números que harían más probables a los primeros */
function sorteo(n){const b=new Uint32Array(1),tope=2**32-2**32%n;do crypto.getRandomValues(b);while(b[0]>=tope);return b[0]%n}
const baraja=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const k=sorteo(i+1);[l[i],l[k]]=[l[k],l[i]]}return l};
/* una sola ventana para confirmar; Cancelar es lo que está marcado */
function pregunta(t,p,si,f){const d=$('seguro');d.innerHTML=`<h2>${t}</h2><p>${p}</p><div class="row"><button class="btn ghost" id="segno" autofocus>Cancelar</button><button class="btn red" id="segsi">${si}</button></div>`;$('segno').onclick=()=>d.close();$('segsi').onclick=()=>{d.close();f()};d.showModal()}

/* ================= TELE ================= */
const WEB='https://lfernandez0707.github.io/calo-sin-cansancio/mision.html',LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ',SALA=c=>'MISION-'+c; /* con prefijo: nunca coincide con una sala de otro juego */
let est,red=null,visto={},tEmite=0,latiendo=false,editando=false;
function leeEstado(){const g=lee('calo-mision')||{},ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 est={codigo:/^[A-Z]{4}$/.test(g.codigo)?g.codigo:'',j:+g.j||0,v:+g.v||0,nom:ob(g.nom),gente:ob(g.gente),fase:['reve','fin','lista'].includes(g.fase)?g.fase:'cena',orden:Array.isArray(g.orden)?g.orden:[],i:+g.i||0,paso:+g.paso||0,ver:ob(g.ver)}}
const nombre=p=>String(est.nom[p]||'').trim(),vivos=()=>IDS.filter(nombre),agentes=()=>vivos().filter(p=>est.gente[p]),presente=p=>Date.now()-(visto[p]||0)<14000,deMovil=d=>IDS.find(p=>est.gente[p]&&est.gente[p].d===d&&!est.gente[p].lib);
const apunta=()=>{guarda('calo-mision',est);emite()};
/* la misión y la reserva salen de lo que no tiene nadie, ni siquiera de reserva. Si se agota un nivel, se tira del otro */
function reparte(niv){const usadas=new Set(Object.values(est.gente).flatMap(g=>g.m)),libres=(a,n)=>Array.from({length:n},(_,i)=>a+i).filter(i=>!usadas.has(i)),f=libres(0,FACILES.length),n=libres(FACILES.length,DEMAS.length);
 return[...baraja(niv==='f'?f:n),...baraja(niv==='f'?n:f)].slice(0,2)}
const mision=p=>MIS[est.gente[p].m[est.gente[p].cam?1:0]];
function puntos(){const t={};agentes().forEach(p=>t[p]=0);Object.keys(est.ver).forEach(p=>{const v=est.ver[p],q=v.r==='si'?p:v.r==='pi'?v.por:'';if(q&&nombre(q))t[q]=(t[q]||0)+VALE});return t}
/* los empatados comparten puesto y el siguiente se salta: 1, 1, 3 */
function clasifica(){const t=puntos(),l=Object.keys(t).map(p=>({p,s:t[p]}));l.forEach(a=>a.n=1+l.filter(b=>b.s>a.s).length);return l.sort((a,b)=>a.n-b.n||nombre(a.p).localeCompare(nombre(b.p),'es'))}

/* lo que ven todos los móviles: quién tiene misión y qué cambios han llegado; nunca cuál es ni qué ha dicho cada uno */
const subeV=()=>est.v=Math.max(est.v+1,Date.now());
function paquete(){const fin=est.fase==='fin'||est.fase==='lista';
 return{t:'a',v:subeV(),j:est.j,nom:Object.fromEntries(vivos().map(p=>[p,nombre(p)])),sit:Object.fromEntries(agentes().map(p=>[p,[est.gente[p].d,est.gente[p].lib?1:0,est.gente[p].s]])),
  fase:fin?'fin':est.fase,x:est.fase==='reve'&&est.orden[est.i]||'',ver:est.ver,pt:fin?puntos():null}}
const yaEmite=()=>{clearTimeout(tEmite);tEmite=0;if(red)red.decir(paquete())};
function emite(){if(red&&!tEmite)tEmite=setTimeout(yaEmite,120)}
const manda1=p=>{const g=est.gente[p];if(red)red.decir({t:'mis',v:subeV(),j:est.j,d:g.d,p,niv:g.niv,m:g.m,cam:g.cam,est:g.est,por:g.por,s:g.s})};
const valeM=m=>Array.isArray(m)&&m.length===2&&m.every(i=>Number.isInteger(i)&&MIS[i]);
function pasa(g,m){g.cam=m.cam?1:0;g.est=['si','pi'].includes(m.est)?m.est:'';g.por=IDS.includes(m.por)?m.por:'';g.s=m.s}
function oir(m){
 if(m.t!=='hola'||typeof m.d!=='string'||!/^[0-9a-f]{16}$/.test(m.d))return;let p=deMovil(m.d),cambia=false;
 if(m.trae&&!p&&IDS.includes(m.p)&&nombre(m.p)&&valeM(m.m)&&(!est.gente[m.p]||est.gente[m.p].lib)){/* la tele ha perdido su memoria o es otra: el móvil trae su misión */
  p=m.p;est.gente[p]={d:m.d,niv:m.niv==='f'?'f':'n',m:m.m};pasa(est.gente[p],{...m,s:+m.s||0});cambia=true}
 /* una cara con misión es de su móvil aunque esté apagado: si la toca otro, la tele pregunta antes de enseñársela */
 else if(m.coge&&!p&&m.j===est.j&&IDS.includes(m.coge)&&nombre(m.coge)){const g=est.gente[m.coge];
  if(!g){if(est.fase!=='cena')return;p=m.coge;est.gente[p]={d:m.d,niv:m.niv==='f'?'f':'n',m:reparte(m.niv),cam:0,est:'',por:'',s:0};cambia=true}
  else if(g.lib){p=m.coge;g.d=m.d;delete g.lib;cambia=true}
  else if(negado.has(m.d+m.n))red.decir({t:'no',v:subeV(),d:m.d,n:m.n});else if(!editando&&!document.querySelector('dialog[open]'))pideCara(m.coge,m.d,m.n)}
 if(p){const g=est.gente[p],era=presente(p);visto[p]=Date.now();
  if(m.m&&!cambia&&(m.j===est.j||m.trae)&&m.p===p&&Number.isFinite(m.s)&&m.s>g.s){pasa(g,m);cambia=true}
  if(cambia)apunta(); /* se guarda antes de mandarla */
  if(!m.m||m.trae)manda1(p);
  if(cambia&&est.fase==='reve'&&est.orden[est.i]===p&&est.paso&&!est.ver[p]&&!document.querySelector('dialog[open]'))pinta();
  if(cambia||!era)refresca()}
 if(m.ya)emite()}
async function enlazar(){if(red||!est.codigo)return;
 try{red=await conectar(SALA(est.codigo),true,oir,()=>{refresca();emite()})}catch(e){toast('Este navegador no puede abrir la sala de móviles');return}
 if(!latiendo){latiendo=true;setInterval(()=>{yaEmite();refresca()},3000);let n=0;/* un servidor puede tener el enlace abierto y no entregar nada; rehacerlo a menudo cortaría los que tardan en entrar */setInterval(()=>{if(agentes().some(presente))red.renovar(20000);else if(++n%3===0)red.renovar(60000)},25000)}emite()}
const enlaceSala=()=>(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?WEB:location.href.split(/[?#]/)[0])+'#'+est.codigo;

const mandos=()=>`<p class="row mandos">${est.fase==='cena'?'<button class="btn red" id="recuento">Empezar el recuento</button>'+boton('nombres','Nombres'):''}${est.fase==='fin'?boton('lista','Ver todas las misiones')+boton('corrige','Corregir un resultado'):''}${boton('nuevo','Empezar de nuevo',!agentes().length)}<a class="btn sm ghost" href="index.html">Al juego</a></p>`;
function pinta(){editando=false;({cena:pSala,reve:pReve,fin:pFin,lista:pLista})[est.fase]();
 pon('nombres',escribe);pon('atras',atras);pon('corrige',corrige);pon('lista',()=>{est.fase='lista';apunta();pinta()});
 pon('nuevo',()=>pregunta('¿Empezar de nuevo?','Se borran todas las misiones y los turrones, también en los móviles. Cada uno tendrá que volver a tocar su cara.','Borrar y empezar',()=>{Object.assign(est,{j:Math.max(est.j+1,Date.now()),gente:{},fase:'cena',orden:[],i:0,paso:0,ver:{}});apunta();pinta()}));
 const p=document.querySelector('[data-prin]');if(p)p.focus({preventScroll:true});emite()}
function pSala(){const u=enlaceSala();
 $('app').innerHTML=`<section class="hoja salam msala"><h1>Misión secreta</h1><div class="dos"><div><div class="qrbox" id="qr"></div><p class="dir">${esc(u.replace(/^https?:\/\//,'').replace(/#.*/,''))}<b>#${est.codigo}</b></p></div><ol class="reglas"><li>Escanead, tocad vuestra cara y recibid <b>una misión para toda la cena</b>.</li><li>Cumplidla con disimulo: vale <b>${VALE} turrones</b>.</li><li>¿Sospecháis de alguien? Decidle en voz alta cuál creéis que es su misión. Si acertáis, <b>sus ${VALE} turrones son vuestros</b>.</li><li>Cuando estéis todos, poned otro juego o apagad la tele. <b>A los postres, volved aquí</b> para el recuento.</li></ol></div><p class="status" id="red"></p><ul class="gente mgente" id="dentro"></ul>${mandos()}</section>`;
 new QRCode($('qr'),{text:u,width:420,height:420,colorDark:'#221c15',colorLight:'#ffffff'});
 $('dentro').onclick=e=>{const b=e.target.closest('[data-p]');if(b)ficha(b.dataset.p)};
 $('recuento').onclick=()=>{A();const f=agentes().filter(p=>!presente(p)).length;pregunta('¿Empezamos el recuento?',(f?`${f===1?'Falta un móvil por volver':`Faltan ${f} móviles por volver`}: abrid en ellos esta misma página. Se puede seguir sin ellos, y decide la familia. `:'')+'Se descubrirán todas las misiones, una a una.','¡Al recuento!',()=>{Object.assign(est,{fase:'reve',orden:baraja(agentes()),i:0,paso:0,ver:{}});apunta();pinta()})};refresca()}
const negado=new Set();
function pideCara(p,d,n){const g=est.gente[p],q=esc(nombre(p)),w=$('seguro');let si=false;
 pregunta(`¿${q} cambia de móvil?`,`Han tocado su cara en otro móvil. Si de verdad es ${q}, verá allí la misma misión y el otro la soltará.`,`Sí, es ${q}`,()=>{si=true;if(est.gente[p]!==g)return;g.d=d;delete g.lib;visto[p]=Date.now();apunta();manda1(p);refresca()});
 w.addEventListener('close',()=>{if(!si){negado.add(d+n);red.decir({t:'no',v:subeV(),d,n})}},{once:true})}
/* tocar una cara en la tele: cambiar de móvil o quitar a alguien */
function ficha(p){const g=est.gente[p],d=$('seguro');if(!g)return;
 d.innerHTML=`<h2>${esc(nombre(p))}</h2><p>${g.lib?'Su cara está suelta: que la toque en el móvil nuevo y recibirá la misma misión.':'¿Se ha quedado sin móvil o ha tocado una cara que no era?'}</p><div class="row"><button class="btn ghost" id="segno" autofocus>Cerrar</button>${g.lib?'<button class="btn teal" id="queda">Dejarla en el mismo móvil</button>':'<button class="btn teal" id="suelta">Pasar a otro móvil</button>'}<button class="btn red" id="quita">Quitar del juego</button></div>`;
 $('segno').onclick=()=>d.close();pon('suelta',()=>{g.lib=1;apunta();ficha(p);refresca()});pon('queda',()=>{delete g.lib;d.close();apunta();refresca()});$('quita').onclick=()=>{delete est.gente[p];d.close();apunta();refresca()};if(!d.open)d.showModal()}
/* lo que cambia solo, sin repintar la pantalla ni mover el foco */
function refresca(){const d=$('dentro'),a=agentes();if(!d)return;
 $('red').textContent=!(red&&red.vivo())?'Conectando…':a.length?`${a.length} con misión. ${a.filter(presente).length} con el móvil en línea ahora.`:'Esperando al primer agente…';$('recuento').disabled=$('nuevo').disabled=!a.length;
 const h=vivos().map(p=>{const g=est.gente[p];return `<li>${g?`<button data-p="${p}" class="con${presente(p)?' on':''}">`:'<div>'}${busto(p)}<span>${esc(nombre(p))}</span>${g?`<small>${g.lib?'cambia de móvil':'con misión'}</small></button>`:'</div>'}</li>`}).join('');if(d.dataset.h!==h){d.dataset.h=h;d.innerHTML=h}}

/* ---- la revelación, una a una ---- */
const DICE={si:['Ni el CNI lo hace mejor.','Y nadie sospechaba nada.','Con esa cara de no haber roto un plato.','Qué manera de disimular.','Merece una película.'],pi:['Se le notaba en la cara.','El disimulo no era lo suyo.','Entre espías anda el juego.','Buen ojo en la mesa.','El próximo año, bigote postizo.'],no:['Otra vez será.','La misión sigue abierta desde hoy.','Culpa del segundo plato.','Los turrones se quedan en la caja.','Demasiada atención a los langostinos.']};
const caras=x=>`<div class="caras">${vivos().filter(p=>p!==x).map(p=>`<button data-p="${p}">${busto(p)}<span>${esc(nombre(p))}</span></button>`).join('')}</div>`;
function pReve(){
 est.orden=est.orden.filter(p=>est.gente[p]&&nombre(p));if(est.i>=est.orden.length){est.fase='fin';apunta();return pinta()}
 const p=est.orden[est.i],g=est.gente[p],v=est.ver[p],n=esc(nombre(p)),por=g.est==='pi'&&g.por&&g.por!==p&&nombre(g.por)?g.por:'',ult=est.i===est.orden.length-1;let c;
 if(!est.paso)c=`<div class="sobre"><b>Alto secreto</b></div><p class="row"><button class="btn big red" id="abre" data-prin>Abrir el sobre</button></p>`;
 else{c=`<p class="telegrama">${esc(mision(p))}</p>`;
  if(v)c+=`<p class="sellazo ${v.r}">${v.r==='si'?'¡Misión cumplida!':v.r==='pi'?'¡Le han pillado!':'No la hizo'}</p><p class="q2">${v.r==='si'?`${VALE} turrones para ${n}.`:v.r==='pi'?`Los ${VALE} turrones se los lleva ${esc(nombre(v.por))}.`:'Sin turrones.'} ${DICE[v.r][est.i%5]}</p><p class="row"><button class="btn red" id="sig" data-prin>${ult?'¡Al podio!':'Siguiente agente'}</button>${boton('corr','Corregir')}</p>`;
  else c+=`<p class="q2">${por?`Su móvil dice que le pilló ${esc(nombre(por))}. ¿Es verdad?`:g.est==='pi'?'Su móvil dice que le pillaron. ¿Quién fue?':g.est==='si'?'Dice que la ha cumplido. Que lo cuente. ¿Os lo creéis?':'No ha dicho nada. ¿Qué pasó? Decidid entre todos.'}</p><p class="row fallos">${por?`<button class="btn red" id="fue" data-prin>Sí: ${VALE} para ${esc(nombre(por))}</button><button class="btn" id="si">No, la cumplió</button>`:`<button class="btn red" id="si"${g.est==='si'?' data-prin':''}>Vale: ${VALE} para ${n}</button>`}<button class="btn" id="pi">${por?'Le pilló otra persona':'Le pillaron…'}</button><button class="btn" id="no">${g.est==='si'?'No cuela':'No la hizo'}</button></p>${presente(p)&&g.s?'':`<p class="row mandos">${boton('otra','Había cambiado de misión: enseñar la otra')}</p>`}`}
 $('app').innerHTML=`<section class="hoja revela mreve"><div class="quien">${busto(p)}</div><div><p class="nota">Agente ${est.i+1} de ${est.orden.length}</p><h1 class="gran" style="--l:${nombre(p).length+2}">${n}</h1>${c}${est.i||!est.paso?`<p class="row mandos">${est.i?boton('atras','Volver al anterior'):boton('asala','Aún no: volver a la sala')}</p>`:''}</div></section>`;
 const falla=(r,q)=>{est.ver[p]={r,por:q||''};apunta();pinta();if(r==='no')triste();else{fanfare();if(!quieto())confetti(r==='si'?220:120)}};
 pon('abre',()=>{A();est.paso=1;apunta();pinta();redoble()});pon('si',()=>{A();falla('si')});pon('no',()=>{A();falla('no')});pon('fue',()=>{A();falla('pi',por)});
 pon('pi',()=>{A();const d=$('seguro');d.innerHTML=`<h2>¿Quién le pilló?</h2>${caras(p)}<p class="row"><button class="btn sm" id="segno">Cancelar</button></p>`;$('segno').onclick=()=>d.close();d.querySelectorAll('.caras button').forEach(b=>b.onclick=()=>{d.close();falla('pi',b.dataset.p)});d.showModal()});
 pon('asala',()=>{Object.assign(est,{fase:'cena',orden:[]});apunta();pinta()});pon('otra',()=>{g.cam=g.cam?0:1;apunta();pinta()});pon('corr',()=>{delete est.ver[p];apunta();pinta()});
 pon('sig',()=>{A();if(ult){est.fase='fin'}else{est.i++;est.paso=est.ver[est.orden[est.i]]?1:0}apunta();pinta();if(ult){fanfare();if(!quieto())confetti(320)}})}
const redoble=()=>{for(let i=0;i<9;i++)tone(140+i*6,.09,'triangle',.16,i*.06);tone(392,.5,'triangle',.2,.6)},triste=()=>[330,294,262,220].forEach((f,i)=>tone(f,.32,'triangle',.18,i*.24));
function atras(){if(est.fase==='fin'){est.fase='reve';est.i=Math.max(0,est.orden.length-1)}else if(est.i)est.i--;est.paso=1;apunta();pinta()}
/* con el recuento acabado, se corrige lo de cualquiera: primero la cara y luego qué pasó. El podio se rehace solo */
const QUE=v=>!v||v.r==='no'?'no la hizo':v.r==='si'?'cumplida':'le pilló '+esc(nombre(v.por));
function corrige(){const d=$('seguro'),abre=h=>{d.innerHTML=h+'<p class="row"><button class="btn sm ghost" id="segno" autofocus>Cancelar</button></p>';$('segno').onclick=()=>d.close();if(!d.open)d.showModal()},
  da=(p,r,por)=>{est.ver[p]={r,por:por||''};d.close();apunta();pinta();toast('Corregido: '+nombre(p))},toca=f=>d.querySelectorAll('.caras button').forEach(b=>b.onclick=()=>f(b.dataset.p));
 abre(`<h2>¿De quién es el resultado que está mal?</h2><div class="caras">${est.orden.filter(p=>est.gente[p]&&nombre(p)).map(p=>`<button data-p="${p}">${busto(p)}<span>${esc(nombre(p))}</span><small>${QUE(est.ver[p])}</small></button>`).join('')}</div>`);
 toca(p=>{const n=esc(nombre(p));abre(`<h2>¿Qué pasó con la misión de ${n}?</h2><p>Ahora: ${QUE(est.ver[p])}.</p><p class="row"><button class="btn red" id="csi">La cumplió: ${VALE} para ${n}</button><button class="btn" id="cpi">Le pillaron…</button><button class="btn" id="cno">No la hizo</button></p>`);
  pon('csi',()=>da(p,'si'));pon('cno',()=>da(p,'no'));pon('cpi',()=>{abre(`<h2>¿Quién pilló a ${n}?</h2>${caras(p)}`);toca(q=>da(p,'pi',q))})})}
function pFin(){const l=clasifica(),alto=l.filter(c=>c.s&&c.n<4),col=n=>{const g=alto.filter(c=>c.n===n);return g.length?`<div class="col p${n}${g.length>2?' varios':''}${g.length>6?' muchos':''}"><div class="cs">${g.map(c=>`<figure>${busto(c.p)}<figcaption>${esc(nombre(c.p))}</figcaption></figure>`).join('')}</div><div class="blk"><b>${n}</b><span>${turrones(g[0].s)}</span></div></div>`:''};
 $('app').innerHTML=`<section class="mesa finalm"><div class="podioa">${alto.length?col(2)+col(1)+col(3):'<p class="nada">Ni un turrón. ¡Vaya agencia de espías!</p>'}</div><div class="hoja lado"><h1>Los mejores agentes</h1><ol>${l.map(c=>`<li class="${c.n===1&&c.s?'lider':''}"><b>${c.n}</b><span>${esc(nombre(c.p))}</span><i>${c.s}</i></li>`).join('')}</ol>${mandos()}</div></section>`}
function pLista(){const l=est.orden.filter(p=>est.gente[p]&&nombre(p));
 $('app').innerHTML=`<section class="hoja final mlista"><h1>Las misiones de la noche</h1><ul>${l.map(p=>{const v=est.ver[p]||{r:'no'};return `<li class="${v.r}">${busto(p)}<div><b>${esc(nombre(p))}</b> <i>${v.r==='si'?'cumplida':v.r==='pi'?'le pilló '+esc(nombre(v.por)):'sin cumplir'}</i><span>${esc(mision(p))}</span></div></li>`}).join('')}</ul><p class="row"><button class="btn red" id="alfin" data-prin>Volver al podio</button></p></section>`;
 $('alfin').onclick=()=>{est.fase='fin';apunta();pinta()}}

/* la lista: una línea por personaje, para que cada nombre conserve su caricatura */
function escribe(){editando=true;const hay=vivos().length>1;
 $('app').innerHTML=`<form class="hoja escribe" novalidate><h1>¿Quién juega?</h1><p>Un nombre por línea. Quien no juegue, en blanco.</p><div class="lineas">${IDS.map((id,i)=>`<label>${busto(id)}<input maxlength="${LARGO}" autocomplete="off" spellcheck="false" enterkeyhint="next" aria-label="Nombre ${i+1}" value="${esc(nombre(id))}"></label>`).join('')}</div><p class="fallo" id="mal" role="alert"></p><p class="row"><button class="btn red">Guardar la lista</button>${hay?'<button type="button" class="btn ghost" id="deja">Dejarla como estaba</button>':''}</p></form>`;
 const f=document.querySelector('.escribe'),c=[...f.querySelectorAll('input')];c[0].focus();pon('deja',pinta);
 c.forEach((e,i)=>{e.onkeydown=k=>{if(k.key==='Enter'&&i<TOTAL-1&&!k.isComposing){k.preventDefault();c[i+1].focus();c[i+1].select()}}});
 f.onsubmit=k=>{k.preventDefault();const v=c.map(e=>e.value.trim()),ll=v.filter(Boolean),rep=ll.find((x,i)=>ll.findIndex(y=>y.toLowerCase()===x.toLowerCase())!==i),sin=IDS.find((p,i)=>est.gente[p]&&!v[i]);
  if(ll.length<2||rep||sin){$('mal').textContent=rep?`${rep} está dos veces: añade algo para distinguirlos.`:sin?`${nombre(sin)} ya tiene misión: para dejar su línea en blanco, toca antes su cara en la pantalla del código.`:'Hacen falta al menos dos nombres.';return}
  ponNombres(v);apunta();pinta()}}
function ponNombres(v){const fam=leeFamilia();IDS.forEach((id,i)=>{if(v[i])fam[id]=est.nom[id]=v[i];else{delete fam[id];delete est.nom[id]}});fam.fijo=1;guarda('calo-familia',fam);guarda('calo-mision',est)}
/* enlace privado #familia=…: el mismo que entiende la tele (ponFamilia). Los nombres se quitan de la dirección */
function deEnlace(){const b=new URLSearchParams(location.hash.slice(1)).get('familia');if(location.hash)history.replaceState(null,'',location.pathname+location.search);if(b===null)return false;
 try{ponNombres(nombresDeEnlace(b));return true}catch(e){toast('Ese enlace de la familia está incompleto');return false}}
/* los nombres que hayan llegado por otro juego se copian; los que ya tenía esta página no se pierden aunque falten allí */
function traeNombres(){const fam=leeFamilia();IDS.forEach(p=>{const n=String(fam[p]||'').trim().slice(0,LARGO);if(n&&(fam.fijo||!nombre(p)))est.nom[p]=n});return !!fam.fijo}
/* barra o Intro: el botón principal; en otro botón o en una casilla hacen lo suyo */
function teclas(e){if(e.key!==' '&&e.key!=='Enter'||editando||document.querySelector('dialog[open]'))return;const f=document.activeElement;
 if(f&&f!==document.body&&!f.hasAttribute('data-prin')&&/^(BUTTON|A)$/.test(f.tagName)&&!f.disabled)return;e.preventDefault();if(e.repeat)return;const p=document.querySelector('[data-prin]');if(p&&!p.disabled)p.click()}
/* una sola pestaña lleva el juego: si no, cada una guardaría encima de la otra */
const candado=roba=>new Promise(ok=>{if(!navigator.locks)return ok(true);let mio=false;navigator.locks.request('calo-mision',roba?{steal:true}:{ifAvailable:true},l=>{ok(!!l);if(l){mio=true;return new Promise(()=>{})}}).catch(()=>{if(mio)location.reload();else ok(false)})});
async function abreTele(roba){
 let mia=false;for(let i=0;i<8&&!(mia=await candado(roba));i++)await new Promise(f=>setTimeout(f,250));
 if(!mia){$('app').innerHTML='<section class="hoja escribe"><h1>Misión secreta ya está en otra pestaña</h1><p>Solo una puede llevarla. Si la traes aquí, la otra se para.</p><p class="row"><button class="btn red" id="trae">Seguir aquí</button></p></section>';$('trae').onclick=()=>abreTele(true);return}
 leeEstado();deEnlace();const fijo=traeNombres();
 if(!est.codigo){est.codigo=Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>LETRAS[b%24]).join('');est.j=Date.now()}
 Sonidos.pagina(()=>({cena:'mision',reve:'intriga',fin:'victoria'})[est.fase]||'resultados',true);
 apunta();addEventListener('keydown',teclas);addEventListener('hashchange',()=>{if(CODIGO.test(location.hash))location.reload();else if(location.hash&&deEnlace())pinta()});
 enlazar();if(vivos().length<2||vivos().length<TOTAL&&!fijo&&!agentes().length)escribe();else pinta();despierta();document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()})}
async function despierta(){try{await navigator.wakeLock.request('screen')}catch(e){}}

/* ================= MÓVIL ================= */
let E=null,D='',C='',yo=null,ultT=0,nace=Date.now(),elige='',coge=null,viendo=false,pilla=false,renueva=0,ultH=0,oculta=0,mirado=Date.now(),cada=12000,uniendo=false;
const nom=p=>esc(E&&E.nom[p]||yo&&yo.nom[p]||''),mia=()=>MIS[yo.m[yo.cam?1:0]],guardaYo=()=>guarda('calo-mision-yo',yo),oyendo=()=>!!ultT&&Date.now()-ultT<9000;
const olvida=()=>{yo=null;pilla=false;elige='';try{localStorage.removeItem('calo-mision-yo')}catch(e){}};
function abreMovil(c){
 document.body.className='amg enmovil amov mmov';C=c;try{D=localStorage.getItem('calo-mision-disp')||''}catch(e){}if(!/^[0-9a-f]{16}$/.test(D)){D=azar(8);try{localStorage.setItem('calo-mision-disp',D)}catch(e){}}
 yo=lee('calo-mision-yo');if(yo&&!valeM(yo.m))yo=null;addEventListener('hashchange',()=>location.reload());$('app').addEventListener('click',tocaM);aprieta();
 if(yo&&yo.c!==c)return pOtra();sigueMovil()}
/* hay una misión de otra sala: o la tele ha perdido la memoria, o es de otro día */
function pOtra(){$('app').innerHTML=`<section class="hoja mov"><h2>Ya tenías una misión</h2><p>Este móvil guarda la misión de <b>${nom(yo.p)}</b> de otra sala.</p><button class="btn red" data-trae="1">Traerla a esta tele</button><button class="btn ghost" data-trae="0">Empezar con una nueva</button></section>`}
function sigueMovil(){pintaM();unir();
 setInterval(()=>{const t=Date.now();if(document.hidden){if(red&&oculta&&t-oculta>45000){red.fin();red=null}return}
  if(!red)return void unir();const callada=yo&&t-Math.max(ultT,mirado)>120000;/* en la cena la tele no está: a los dos minutos sin oírla se llama solo de vez en cuando */
  if(t-ultH>(callada?9000:2400))hola();if(t-Math.max(ultT,mirado)>9000&&t-renueva>(callada?60000:cada)){renueva=t;cada=Math.min(30000,cada*1.5);red.renovar(8000)}else if(oyendo()){cada=12000;if(t-renueva>25000){renueva=t;red.renovar(20000)}}if(!viendo)pintaM()},2500);
 const vuelve=()=>{if(document.hidden){oculta=Date.now();return}oculta=0;mirado=Date.now();if(red){red.renovar(6000);hola(1)}else unir();pintaM()};document.addEventListener('visibilitychange',vuelve);addEventListener('pageshow',e=>{if(e.persisted)vuelve()});addEventListener('online',vuelve)}
async function unir(){if(red||uniendo)return;uniendo=true;try{red=await conectar(SALA(C),false,oirM,v=>{if(v)hola(1)})}catch(e){if(!yo)$('app').innerHTML='<section class="hoja mov"><h2>No se puede conectar</h2><p>Abre el enlace en Chrome o Safari, con https.</p></section>'}uniendo=false}
function hola(ya){if(!red)return;ultH=Date.now();red.decir(yo?{t:'hola',d:D,ya:ya?1:0,j:yo.j,p:yo.p,niv:yo.niv,m:yo.m,cam:yo.cam,est:yo.est,por:yo.por,s:yo.s,trae:yo.trae?1:undefined}:{t:'hola',d:D,ya:ya||!E?1:0,j:E?E.j:0,...(coge||{})})}
/* cada cambio lleva un número mayor: la tele se queda con el último y se repite hasta que lo devuelve */
function apuntaYo(o){Object.assign(yo,o);yo.s=Math.max(Date.now(),yo.s+1);guardaYo();hola(1);pintaM()}
function oirM(m){
 if(m.t==='no'){if(m.d===D&&coge&&m.n===coge.n){coge=null;elige='';toast('En la tele han dicho que no');pintaM()}return}
 if(m.t==='mis'){if(m.d!==D||!valeM(m.m)||yo&&!yo.trae&&yo.j===m.j&&yo.v>=m.v)return;ultT=Date.now();
  if(yo&&!yo.trae&&yo.j===m.j)return;const nueva=!yo,mejor=yo&&yo.s>m.s?yo:m; /* si ya se había tocado algo aquí, manda lo de aquí */
  yo={c:C,j:m.j,v:m.v,p:m.p,niv:m.niv,m:m.m,cam:mejor.cam,est:mejor.est,por:mejor.por,s:mejor.s,nom:E?E.nom:yo&&yo.nom||{}};coge=null;elige='';guardaYo();if(nueva){try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}scrollTo(0,0)}pintaM();return}
 if(m.t!=='a'||m.v<=Math.max(E?E.v:0,yo&&yo.v||0))return;const era=E;E=m;ultT=Date.now();
 if(yo&&!yo.trae){const s=E.sit[yo.p];
  if(E.j!==yo.j){olvida();toast('Empieza otra partida: toca tu cara')}
  else if(!s||s[0]!==D){olvida();toast(s?'Has seguido desde otro móvil':'La tele te ha quitado del juego')}
  else if(JSON.stringify(yo.nom)!==JSON.stringify(E.nom)){yo.nom=E.nom;guardaYo()}}
 if(era&&yo&&E.ver[yo.p]&&!era.ver[yo.p]&&E.ver[yo.p].r==='si'&&!quieto())confetti(90);
 if(!yo&&E.sit&&Object.values(E.sit).some(s=>s[0]===D&&!s[1]))hola();pintaM()}
function tocaM(e){const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.trae){if(d.trae==='1'){yo.c=C;yo.trae=1;guardaYo()}else olvida();sigueMovil()}
 else if(d.soy){elige=d.soy;pintaM();scrollTo(0,0)}
 else if(d.niv){coge={coge:elige,niv:d.niv,n:Date.now()};hola(1);pintaM()}
 else if(d.no){elige='';coge=null;pintaM()}
 else if(d.si)apuntaYo({est:'si',por:''});
 else if(d.pilla){pilla=d.pilla==='1';pintaM();scrollTo(0,0)}
 else if(d.por){pilla=false;apuntaYo({est:'pi',por:d.por});scrollTo(0,0)}
 else if(d.corr)apuntaYo({est:'',por:''});
 else if(d.cambia)pregunta('¿Cambiar de misión?','Solo se puede una vez y no podrás volver a esta.','Cambiarla',()=>{apuntaYo({cam:1,est:'',por:''});toast('Ya tienes otra. Mírala con disimulo')})}
/* la misión solo se ve mientras se mantiene pulsado; a quien da solo un toque se le queda 6 segundos, y otro toque la tapa. El texto no está en la página hasta ese momento */
function aprieta(){const c=$('app');let tecla=false,desde=0,luego=0;
 const ver=()=>{const t=$('papel');if(!t||viendo||!yo)return;viendo=true;desde=Date.now();t.textContent=mia();t.classList.add('ve')},tapa=()=>{clearTimeout(luego);if(!viendo)return;viendo=tecla=false;const t=$('papel');if(t){t.classList.remove('ve');t.textContent='Alto secreto'}pintaM()};
 c.addEventListener('pointerdown',e=>{if(e.target.closest('#mira')){e.preventDefault();if(viendo)tapa();else ver()}});['pointerup','pointercancel'].forEach(k=>addEventListener(k,()=>{clearTimeout(luego);if(viendo&&Date.now()-desde<700)luego=setTimeout(tapa,6000);else tapa()}));addEventListener('blur',tapa);document.addEventListener('visibilitychange',tapa);
 c.addEventListener('contextmenu',e=>{if(e.target.closest('#mira'))e.preventDefault()});
 c.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&e.target.id==='mira'){e.preventDefault();if(!e.repeat){tecla=true;ver()}}});addEventListener('keyup',()=>{if(tecla)tapa()})}
const secreto=()=>`<div class="papel" id="papel" aria-live="polite">Alto secreto</div><button class="btn big teal" id="mira">Mantén pulsado para verla</button>`;
function pintaM(){if(viendo)return;let h;
 if(!yo){
  if(!E)h=`<section class="hoja mov"><h2>Conectando…</h2><p>${Date.now()-nace>12000?'La tele no responde. Comprueba que tiene abierta la página de «Misión secreta».':'La tele tiene que estar encendida, con «Misión secreta» abierta.'}</p></section>`;
  else if(coge)h=`<section class="hoja mov"><h2>Preparando tu misión…</h2><div class="solo">${busto(coge.coge)}</div><p>${E.sit[coge.coge]&&E.sit[coge.coge][0]!==D&&!E.sit[coge.coge][1]?`Esa cara ya tenía misión. Decid en la tele que sí eres ${nom(coge.coge)}.`:`Un momento, ${nom(coge.coge)}.`}</p><button class="btn ghost" data-no="1">Cancelar</button></section>`;
  else if(elige){const s=E.sit[elige];h=`<section class="hoja mov nivel"><header class="mc">${busto(elige)}<b>¿Eres ${nom(elige)}?</b></header><p>${s?'Esa cara ya tiene misión. Si eres tú, recibirás aquí la misma: la tele lo preguntará.':'Elige cómo quieres tu misión. Vale los mismos turrones.'}</p>${s?'<button class="btn big red" data-niv="n">Recuperarla</button>':'<button class="btn big red" data-niv="n">Normal</button><button class="btn big teal" data-niv="f">Fácil</button><p class="note">Fácil: la mejor para los peques.</p>'}<button class="btn ghost" data-no="1">No soy yo</button></section>`}
  else if(E.fase!=='cena'&&!Object.keys(E.sit).length)h='<section class="hoja mov"><h2>Ya es el recuento</h2><p>No se reparten más misiones. Mira la tele.</p></section>';
  else h=`<section class="hoja mov"><h2>¿Quién eres?</h2><p>${E.fase==='cena'?'Toca tu cara para recibir tu misión.':'Ya es el recuento: toca tu cara si tenías misión.'}</p>${Filtro.caja('quien')}<div class="caras">${Object.keys(E.nom).filter(q=>E.fase==='cena'||E.sit[q]).map(q=>{const s=E.sit[q];return `<button data-soy="${q}">${busto(q)}<span>${nom(q)}</span>${s?`<small>ya tiene misión</small>`:''}</button>`}).join('')}</div></section>`}
 else{const v=E&&oyendo()&&E.ver[yo.p],f=E&&oyendo()?E.fase:'cena',llego=E&&E.sit[yo.p]&&E.sit[yo.p][2]>=yo.s;let c;
  if(pilla)c=`<h2>¿Quién te ha pillado?</h2><p>Los ${VALE} turrones serán para esa persona.</p><div class="caras">${Object.keys(yo.nom).filter(q=>q!==yo.p).map(q=>`<button data-por="${q}">${busto(q)}<span>${nom(q)}</span></button>`).join('')}</div><button class="btn ghost" data-pilla="0">Volver</button>`;
  else if(f==='fin'&&E.pt){const s=E.pt[yo.p]||0,n=1+Object.values(E.pt).filter(x=>x>s).length;c=`<h2>${!s?'Sin turrones':n===1?'¡Entre los mejores agentes!':`Puesto ${n}`}</h2><div class="solo">${busto(yo.p)}</div><p class="q2">${s?`Te llevas ${turrones(s)}.`:'El año que viene, más disimulo.'}</p>`}
  else if(v)c=`<h2>${v.r==='si'?'¡Misión cumplida!':v.r==='pi'?'¡Te pillaron!':'Esta no ha colado'}</h2><p class="q2">${v.r==='si'?`${VALE} turrones para ti.`:v.r==='pi'?`${VALE} turrones para ${nom(v.por)}.`:'Sin turrones.'}</p><p class="tuyam">${esc(mia())}</p>`;
  else if(f==='reve'&&E.x===yo.p&&yo.est)c=`<h2>¡Te toca!</h2><p class="q2">${yo.est==='si'?'Cuenta a la familia cómo lo has hecho.':'Cuenta cómo te han pillado.'}</p>${secreto()}<button class="btn ghost" data-corr="1">Corregir</button>`;
  else if(yo.est)c=`<h2>${yo.est==='si'?'¡Cumplida!':'Te ha pillado '+nom(yo.por)}</h2><p>${yo.est==='si'?`Disimula hasta el recuento: allí la familia decide si te llevas los ${VALE} turrones.`:'No digas nada más: se cuenta en el recuento.'}</p>${secreto()}<button class="btn ghost" data-corr="1">Me he equivocado: corregir</button>`;
  else c=`${f==='reve'?'<h2>Ya es el recuento</h2><p>¿Cómo ha ido tu misión?</p>':'<h2>Tu misión secreta</h2>'}${secreto()}<div class="par"><button class="btn red" data-si="1">¡Cumplida!</button><button class="btn" data-pilla="1">Me han pillado</button></div>${yo.cam||f==='reve'?'':'<button class="btn sm ghost" data-cambia="1">Cambiar de misión (una vez)</button>'}<details><summary>Cómo se juega</summary><p>Cumple la misión durante la cena sin que se note: ${VALE} turrones. Si alguien dice en voz alta cuál es, toca «Me han pillado» y se los lleva. ¿Sospechas de alguien? Díselo.</p></details>`;
  h=`<section class="hoja mov"><header class="mc">${busto(yo.p)}<b>${nom(yo.p)}</b></header>${c}<p class="note guardada">${f==='fin'||v?'':f==='cena'?'Guardada en este móvil: puedes bloquearlo y jugar a otra cosa. Vuelve aquí a los postres.':llego?'La tele ya lo sabe.':'Avisando a la tele…'}</p></section>`}
 const a=$('app');if(a.dataset.h!==h){const ab=a.querySelector('details[open]');a.dataset.h=h;Filtro.pon(a,h);if(ab&&a.querySelector('details'))a.querySelector('details').open=true}}

/* ================= QUÉ ABRIR ================= */
const CODIGO=/^#[A-HJ-NP-Z]{4}$/i;
{const g=lee('calo-mision-yo'),t=lee('calo-mision'),mio=g&&valeM(g.m)&&/^[A-Z]{4}$/.test(g.c);
 if(CODIGO.test(location.hash))abreMovil(location.hash.slice(1).toUpperCase());
 else if(mio&&!location.hash&&!(t&&t.codigo))abreMovil(g.c);
 else if(mio&&!location.hash){document.body.classList.add('enmovil','amov');$('app').innerHTML=`<section class="hoja mov"><h2>Misión secreta</h2><p>En este aparato hay una misión guardada y también la pantalla de la tele.</p><button class="btn red" id="vm">Ver mi misión</button><button class="btn ghost" id="vt">Abrir la pantalla de la tele</button></section>`;$('vm').onclick=()=>{location.hash=g.c;location.reload()};$('vt').onclick=()=>{document.body.className='amg';abreTele()}}
 else abreTele()}
/* copia para abrir sin conexión: solo de esta página, aparte de sw.js */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('mision-sw.js',{scope:'./mision.html',updateViaCache:'none'}).catch(()=>{}));
