/* ================= BUSCA Y TRAE: la tele pide algo de la casa y hay que traerlo =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Busca en unas pocas líneas.
   No hay fases nuevas: se busca en «jugar», se enseña y se juzga en «juicio», y se cobra en «reveal».
   En G.d: sale (los móviles que buscan), van (quién lo tiene, por orden), no (quién ha pasado), juez, op, ori (el más original)
   y sen (quién se queda sentado). Con un móvil por equipo, rep dice qué persona sale. */
const Busca=(()=>{
 const VALE=3,PRIMERO=1,ORIGINAL=2;
 const NORMA='Sin correr. No vale traer cristal, cuchillos, fuego, medicinas, joyas, regalos sin abrir ni mascotas, ni abrir cajones.';

 /* ---- encargos: cosas a la vista en cualquier casa en Navidad, y siempre con muchas respuestas buenas ---- */
 const ENCARGOS=`rojo que haga ruido|verde que no sea una planta|dorado que no sea una joya|blanco y blandito|con más de tres colores|de rayas|con lunares o con estrellas|con los colores de una bandera|redondo que no se rompa si se cae|cuadrado que quepa en la mano|con forma de corazón, aunque sea de lejos|transparente que no sea de cristal|más largo que tu brazo|más pequeño que tu uña|que pese más de lo que parece|que pese menos que una carta
que huela a Navidad y no sea una vela|que huela mejor que tú|que haga un ruido gracioso|que cruja|que suene al agitarlo|que haga cosquillas|más suave que un gato|áspero|frío que no esté en la nevera|para marcar el ritmo de un villancico
que Papá Noel se dejaría olvidado|que un rey mago llevaría en el camello|que sirva de barba de Papá Noel|que podría colgar del árbol y no es un adorno|que quedaría bien en el belén|para hacer un muñeco de nieve sin nieve|que pedirías en la carta a los Reyes|de comer que casi solo salga en Navidad|para envolver un regalo sin papel de regalo|que explique a un extraterrestre qué es la Nochebuena
más viejo que tú|más joven que la persona más pequeña de la casa|que no existía cuando los iaios eran pequeños|que ya se usaba hace cien años|que casi nadie usa ya|que uses todos los días|que se use una vez al año|con una fecha escrita
que empiece por la primera letra de tu nombre|que lleve una eñe en su nombre|con una palabra en otro idioma|con un número mayor que cien|donde salga el número 7|con una cara dibujada|con el dibujo de un animal|con letras que no sea un libro|que rime con «turrón»|hecho muy lejos de aquí
que sirva de micrófono|que sirva de sombrero y no lo sea|que sirva de corona|que sirva de teléfono y no lo sea|que sirva de capa de superhéroe|que sirva de almohada y no lo sea|que sirva de maraca|que sirva de varita mágica|que sirva de medalla|que sirva de abanico|que sirva de volante de coche|que sirva de bigote
que te llevarías a una isla desierta|que un pirata guardaría en su cofre|que se llevaría un astronauta al espacio|que usaría un espía|que usaría un mago en su truco|que necesitaría un árbitro|que asuste un poco|que haga reír sin decir nada|que podría estar en un museo de arte moderno|que se parezca a ti|que el cuñado diría que inventó él|que no sepas bien para qué sirve
que ruede|que flote en la bañera|que vuele, aunque sea un segundo|que se estire|que se doble sin romperse|que se aguante en equilibrio en tu cabeza|que vaya siempre en pareja|que tenga agujeros|que tenga botones|que tenga cremallera|que dé luz sin fuego|que funcione con pilas|que se pueda anudar
de madera|de cartón|de lana|de goma|hecho a mano|que te pondrías para salir a la nieve|que usarías un día de lluvia|para echar una buena siesta|que haga falta para poner la mesa y no corte|que compartirías con todos|para limpiar un estropicio|que lleves encima y tenga su historia|que la casa echaría mucho de menos`.split(/[|\n]/).map(t=>'algo '+t);
 const VISTOS='calo-busca';
 /* no se repite ninguno hasta gastarlos todos; entonces se siguen evitando los 30 últimos, que son más de dos partidas */
 function encargo(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTOS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  let l=ENCARGOS.filter(x=>!v.includes(x));if(!l.length){v=v.slice(-30);l=ENCARGOS.filter(x=>!v.includes(x))}
  const x=l[Math.floor(Math.random()*l.length)];try{localStorage.setItem(VISTOS,JSON.stringify([...v,x]))}catch(e){}return x}

 /* 3 por traerlo, 1 más al primero que valga y 2 al más original. l:[{id,si}] por orden de llegada */
 function puntos(l,ori){const p={};l.filter(o=>o.si).forEach((o,i)=>p[o.id]=VALE+(i?0:PRIMERO)+(o.id===ori?ORIGINAL:0));return p}
 const media=(p,n)=>n?Math.round(Object.values(p).reduce((a,x)=>a+x,0)/n):0;
 const junta=l=>l.join(', ').replace(/, ([^,]*)$/,' y $1');

 /* ================= TELE ================= */
 const suelto=()=>!unMovil()&&!porEquipos();
 const presente=()=>{const l=dentro();return l.length?l:lista()};
 /* sentados: cada jugador, o cada persona del equipo si hay un móvil por equipo */
 const sentados=()=>lista().flatMap(p=>unMovil()?(p.sm||[]).filter(i=>(p.m||[]).some(m=>m.i===i)):p.sen?[p.id]:[]);
 const activos=p=>(p.m||[]).filter(m=>!(p.sm||[]).includes(m.i));
 const cuenta=()=>G.rep.busca||(G.rep.busca={});
 const quienVa=id=>unMovil()?(G.d.rep||{})[id]:id;
 const salen=()=>(G.d.sale||[]).map(i=>G.j[i]).filter(Boolean);
 /* sale quien menos veces ha salido; la vez se apunta al cerrar la ronda, así que pasar no gasta el turno */
 const toca=(l,no)=>{const q=l.filter(i=>!no.includes(i));return q.length?Reglas.turno(q,{...cuenta()}):''};
 const deEquipo=e=>dentro().filter(p=>p.e===e);
 function saleDe(e,no){const l=deEquipo(e);return toca(l.filter(p=>!p.sen).map(p=>p.id),no)||(no.length?'':toca(l.map(p=>p.id),[]))}
 const saleRep=(p,no)=>toca(activos(p).map(m=>m.i),no)||(no.length?'':((p.m||[])[0]||{}).i||'');
 /* juzga quien esté sentado; si no hay nadie, rota entre quienes no buscan; y si buscan todos, uno de ellos: lo suyo se decide en la tele */
 function nuevo(){
  if(G.turno&&G.turno.rol==='juez')devolver();if(Jefe.juez()){G.d.jn=Jefe.hay().p.g?Jefe.nombre():'';return Jefe.juez()}const js=presente(),s=G.d.sale||[],fijo=js.filter(p=>unMovil()?(p.sm||[]).some(i=>activos(p).length&&(p.m||[]).some(m=>m.i===i)):p.sen&&!s.includes(p.id)),libre=js.filter(p=>!s.includes(p.id));
  const id=turnoDe('juez',fijo.length?fijo:libre.length?libre:js),p=G.j[id];G.d.jn='';
  if(unMovil()&&p){const m=(p.m||[]).find(m=>(p.sm||[]).includes(m.i))||(p.m||[]).find(m=>m.i!==quienVa(id));if(m)G.d.jn=m.n}
  return id}
 const nomJuez=()=>{const p=G.j[G.d.juez];return p?G.d.jn?G.d.jn+' ('+p.n+')':p.n:'cualquiera'};
 function plantea(js){
  const q='Trae '+encargo(),a=G.d;
  if(a.sale)return{...a,q,van:[],no:[]};/* otro encargo en la misma ronda: siguen los mismos */
  G.d={sale:[],van:[],no:[]};
  if(sinArb()){if(unMovil()){G.d.sale=js.map(p=>p.id);G.d.rep=Object.fromEntries(js.map(p=>[p.id,saleRep(p,[])]))}else G.d.sale=porEquipos()?equipos().map(e=>saleDe(e.i,[])).filter(Boolean):js.filter(p=>!p.sen).map(p=>p.id);G.d.juez=''}
  else if(suelto()){G.d.juez=nuevo();G.d.sale=js.filter(p=>p.id!==G.d.juez&&!p.sen).map(p=>p.id)}
  else{if(unMovil()){G.d.sale=js.map(p=>p.id);G.d.rep=Object.fromEntries(js.map(p=>[p.id,saleRep(p,[])]))}
   else G.d.sale=equipos().map(e=>saleDe(e.i,[])).filter(Boolean);
   G.d.juez=nuevo()}
  G.n=G.d.sale.length;return{...G.d,q}}
 /* se mira cada segundo: quien llega tarde se suma, y si a un equipo se le va quien buscaba, sale otra persona */
 function vigila(){
  const d=G.d;if(!d.sale)return;const antes=JSON.stringify([d.sale,d.rep]);d.sale=d.sale.filter(i=>G.j[i]);d.van=d.van.filter(i=>G.j[i]);
  if(suelto())dentro().forEach(p=>{if(!d.sale.includes(p.id)&&p.id!==d.juez&&!p.sen&&!d.no.includes(p.id))d.sale.push(p.id)});
  else if(unMovil())dentro().forEach(p=>{if(!d.sale.includes(p.id)){d.sale.push(p.id);d.rep[p.id]=saleRep(p,[])}});
  else equipos().forEach(e=>{if(!d.sale.some(i=>G.j[i].e===e.i)){const id=saleDe(e.i,[]);if(id)d.sale.push(id)}});
  G.n=d.sale.length;
  /* un móvil bloqueado en el bolsillo sigue buscando. Si solo faltan móviles callados, se les esperan 20 segundos */
  const falta=salen().filter(p=>G.resp[p.id]===undefined);
  if(falta.length&&falta.length<d.sale.length&&!falta.some(vivo)&&quedan()>20){G.hasta=Date.now()+20000;G.tot=20;emitir()}
  if(antes!==JSON.stringify([d.sale,d.rep])){repinta();emitir()}}
 const recibe=p=>{const d=G.d;if(!(d.sale||[]).includes(p.id))return 0;if(!d.van.includes(p.id)){d.van.push(p.id);ding()}d.no=d.no.filter(i=>i!==p.id);setTimeout(repinta);return 1};
 /* pasar: sale otra persona del equipo si queda alguna; si no, el sitio pasa esta ronda. «de» evita que un mensaje repetido pase dos veces */
 function pasa(p,de){
  const d=G.d,id=porEquipos()?(d.sale||[]).find(i=>G.j[i]&&G.j[i].e===p.e):p.id;if(!id||!d.sale.includes(id)||d.van.includes(id)||G.resp[id]!==undefined||de!==quienVa(id))return;
  d.no.push(de);const o=unMovil()?saleRep(p,d.no):porEquipos()?saleDe(p.e,d.no):'';
  if(!o)G.resp[id]='paso';else{if(unMovil())d.rep[id]=o;else d.sale=d.sale.map(i=>i===id?o:i);ding();if(quedan()<30){G.hasta=Date.now()+30000;G.tot=Math.max(30,G.tot||0)}}
  repinta();fichas();emitir();comprobar()}
 function sienta(p,i,si){
  if(unMovil()){if(!(p.m||[]).some(m=>m.i===i))return;const l=(p.sm||[]).filter(x=>x!==i);if(si&&!activos(p).some(m=>m.i!==i))return;p.sm=si?[...l,i]:l;if(si&&G.fase==='jugar')pasa(p,i)}
  else{const otros=lista().filter(x=>x!==p&&vivo(x)&&!x.sen&&(suelto()||x.e===p.e)).length;if(si&&otros<(suelto()?2:1))return;p.sen=si?1:0;
   if(si&&G.fase==='jugar'&&(G.d.sale||[]).includes(p.id)&&!G.d.van.includes(p.id)){if(suelto()){G.d.no.push(p.id);G.d.sale=G.d.sale.filter(x=>x!==p.id);delete G.resp[p.id];comprobar()}else pasa(p,p.id)}}
  repinta();emitir()}
 function oye(p,m){
  if(m.t!=='busca')return false;
  if(m.a==='sit')sienta(p,m.i,!!m.si);else if(m.a==='paso'&&m.k===G.k&&G.fase==='jugar')pasa(p,m.de);return true}
 function cierra(){
  const d=G.d;d.op=d.van.filter(i=>G.j[i]).map(id=>({id,si:true}));d.ori='';if(!d.op.length){puntua();return}
  if(!Votos.abre()&&(!G.j[d.juez]||!vivo(G.j[d.juez])))d.juez=nuevo();fase('juicio')}
 function marca(id,i,v){
  const d=G.d,o=d.op.find(o=>o.id===id);if(!o)return;if(i==='o'){d.ori=v?id:'';if(v)o.si=true}else{o.si=v;if(!v&&d.ori===id)d.ori=''}tick();repinta();emitir()}
 /* sueltos, quien juzga o se queda sentado cobra la media de quienes buscan; por equipos, los compañeros cobran la mitad */
 function puntua(){
  const d=G.d,p=puntos(d.op,d.ori),pts={...p},pri=d.op.find(o=>o.si);d.por={};
  /* la vez se apunta aquí: una ronda saltada o pasar no la gastan */
  const c=cuenta();salen().forEach(p=>{const q=quienVa(p.id);if(G.resp[p.id]!=='paso')c[q]=(c[q]||0)+1});
  d.op.forEach(o=>d.por[o.id]=o.si?['Lo trae: +'+VALE,o===pri?'El primero: +'+PRIMERO:'',o.id===d.ori?'El más original: +'+ORIGINAL:''].filter(Boolean).join(' · '):'');
  if(suelto()){const m=media(p,salen().length);if(m)lista().filter(x=>!d.sale.includes(x.id)&&(x.id===d.juez||x.sen)).forEach(x=>pts[x.id]=m)}
  else if(porEquipos())Object.keys(p).forEach(i=>lista().filter(x=>x.id!==i&&x.e===G.j[i].e).forEach(x=>pts[x.id]=Math.round(p[i]/2)));
  d.sol=!d.op.length?'Nadie lo ha traído':!pri?'Ninguno vale':d.ori&&G.j[d.ori]?'El más original: '+nomRep(d.ori):'¡Conseguido!';repartir(pts)}

 /* ---- pantallas de la tele ---- */
 const col=n=>n<4?1:n<9?2:3;
 const chapas=()=>salen().map(p=>{const i=G.d.van.indexOf(p.id),no=G.resp[p.id]==='paso';return `<button data-b="tengo" data-id="${esc(p.id)}" class="${i>=0?'ya':no?'no':''}" style="--c:${p.c}" ${i>=0?'disabled':''}>${caraDe(p)}<span><b>${esc(nomRep(p.id))}</b>${unMovil()?`<small>${esc(p.n)}</small>`:porEquipos()?`<small>${esc(EQUIPOS[p.e].n)}</small>`:''}</span>${i>=0?`<i>${i+1}º</i>`:no?'<em>Pasa</em>':''}</button>`}).join('');
 const mesa=()=>G.d.op.map((o,i)=>{const p=G.j[o.id];return p?`<div class="${o.si?'':'no'}" style="--c:${p.c}"><i>${i+1}º</i>${caraDe(p)}<b>${esc(nomRep(p.id))}</b>${G.d.vt?'':`<button data-b="vale" data-id="${esc(p.id)}" aria-pressed="${!!o.si}">${o.si?'✓ Vale':'✗ No vale'}</button><button data-b="ori" data-id="${esc(p.id)}" aria-pressed="${G.d.ori===o.id}" aria-label="El más original">★<span> Original</span></button>`}</div>`:''}).join('');
 function repinta(){const a=$('bul'),b=$('bum');if(a&&G.fase==='jugar'){a.innerHTML=chapas();a.className='bul c'+Math.min(4,Math.ceil(salen().length/4));const j=$('buj');if(j)j.textContent=nomJuez();encaja()}if(b&&G.fase==='juicio'){b.innerHTML=mesa();encaja()}}
 const teleBusca=()=>`<section class="hoja juego">${cab(juego('busca').name)}<div class="centro"><div class="card buc"><div class="q">${esc(G.d.q)}</div><div id="bul" class="bul c${Math.min(4,Math.ceil(salen().length/4))}">${chapas()}</div><p class="q2">Al volver, pulsad «¡Lo tengo!» en el móvil. ${seVota()?'Juzgáis entre todos.':`Juzga <b id="buj">${esc(Jefe.nombre()||nomJuez())}</b>.`}</p><p class="note">${NORMA}</p></div></div>${reloj()}<button class="btn sm ghost otra" data-t="otra">Cambiar encargo</button></section>`;
 const teleJuicio=()=>`<section class="hoja juego">${cab(juego('busca').name)}<div class="centro"><div class="card buc"><div class="q2">${esc(G.d.q)}</div><p class="lema">¡Enseñad lo que traéis!</p><div id="bum" class="bum" style="--co:${col(G.d.op.length)}">${mesa()}</div></div></div>${G.d.vt?reloj()+pie(Votos.nota()):pie(`<span class="note">Decide <b>${esc(nomJuez())}</b>, en su móvil o tocando aquí: si vale y cuál es el más original.${!Jefe.es(G.d.juez)&&G.d.op.some(o=>o.id===G.d.juez)?' Lo suyo lo decidís entre todos en la tele.':''}</span>`)}</section>`;
 function teleReveal(){
  const d=G.d,pts=d.pts||{},op=(d.op||[]).filter(o=>G.j[o.id]).sort((a,b)=>(pts[b.id]||0)-(pts[a.id]||0)),x=lista().filter(p=>pts[p.id]&&!op.some(o=>o.id===p.id));
  const extra=!x.length?'':suelto()?`<p><b>+${pts[x[0].id]}</b> ${sinArb()?'Sentados':'De juez'}, la media: ${x.map(p=>esc(p.n)).join(', ')}</p>`:'<p>Sus compañeros de equipo cobran la mitad.</p>';
  return `<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.sol||'')}</div><div class="filas ${op.length>8?'densas':''}">${op.map((o,k)=>fila(o.id,unMovil()?nomRep(o.id)+(o.si?'':': no vale'):porEquipos()&&!o.si?EQUIPOS[G.j[o.id].e].n+': no vale':porEquipos()?EQUIPOS[G.j[o.id].e].n:o.si?'':'No vale',0,k)).join('')}</div>${extra?`<div class="cobros">${extra}</div>`:''}</div>`}
 /* en la tele también se puede apuntar a quien no lleve el móvil encima, y juzgar */
 document.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b||!G||eligiendo||G.juego!=='busca')return;const {id}=b.dataset,t=b.dataset.b,o=(G.d.op||[]).find(o=>o.id===id);A();
  if(t==='tengo'&&G.fase==='jugar'&&G.j[id])responder(G.j[id],1);if(G.fase==='juicio'&&o){if(t==='vale')marca(id,undefined,!o.si);if(t==='ori')marca(id,'o',G.d.ori!==id)}});

 /* ================= MÓVIL ================= */
 const nom=id=>{const p=E.js.find(x=>x.id===id),m=mvRepDe(p);return m?m.n:p?p.n:''};
 const sen=()=>E.d.sen||[];
 /* quedarse sentado o volver a buscar; en el móvil del equipo se toca a cada persona */
 function silla(p){
  if(E.uno){const m=p.m||[];if(m.length<2)return '';const quedan=m.filter(x=>!sen().includes(x.i)).length;
   return `<div class="busi"><h3>¿Quién se queda sentado${E.sa?'':' de juez'}?</h3><div>${m.map(x=>{const si=sen().includes(x.i);return `<button data-m="bsit" data-id="${esc(x.i)}" data-si="${si?'':1}" aria-pressed="${si}" ${!si&&quedan<2?'disabled':''}>${esc(x.n)}</button>`}).join('')}</div></div>`}
  const si=sen().includes(M.id),eq=E.eq.length,otros=E.js.filter(x=>x.id!==M.id&&x.on&&!sen().includes(x.id)&&(!eq||x.e===p.e)).length;
  return si?'<button class="btn ghost" data-m="bsit" data-si="">Volver a buscar</button>':otros<(eq?1:2)?'':'<button class="btn ghost" data-m="bsit" data-si="1">'+(E.sa?'Quedarme sentado':'Quedarme de juez')+'</button>'}
 const paso=(de,t)=>`<button class="btn ghost" data-m="bpaso" data-de="${esc(de)}">${t}</button>`;
 function buscar(p){
  const d=E.d,eq=E.eq.length,sale=d.sale||[],i=(d.van||[]).indexOf(M.id),m=mvRepDe(p),jz=d.juez===M.id;
  const cab=pregunta(d.q).replace('"pm"','"pm bup"'),juzga=jz&&sale.includes(M.id)?'<p class="note">Además, vuestro equipo juzga esta ronda.</p>':'';
  if(sale.includes(M.id)){
   if(i>=0||env)return['a',`<div class="espera enviada"><h2>${i>=0?'¡Apuntado!':'Enviando…'}</h2>${i>=0?`<p class="tuya"><span>${E.uno?'Llegáis':'Llegas'}</span><b>${i?'En el puesto '+(i+1):'Antes que nadie'}</b></p>`:''}<p class="${i>=0?'llego':'yendo'}">${i>=0?'✓ Ten el objeto a mano: ahora toca enseñarlo.':'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}</div>${juzga}`];
   if(p.ok)return['b',cab+`<p>${E.uno||eq?'Tu equipo pasa':'Pasas'} esta ronda. En la próxima vuelves a tener tu turno.</p><button class="btn big red" data-m="tengo">Al final sí: ¡lo tengo!</button>${E.uno?'':silla(p)}`];
   return['c',cab+`${m?`<div class="busa" style="--c:${p.c}">${caraSVG(m.f,p.c)}<span>Sale <b>${esc(m.n)}</b></span></div>`:eq?'<p><b>Te toca salir por tu equipo.</b></p>':''}<button class="btn big red butengo" data-m="tengo">¡Lo tengo!</button><p>Púlsalo cuando estés de vuelta. Sin correr: traerlo ya da ${VALE} turrones.</p>${paso(m?m.i:M.id,E.uno||eq?'Que salga otra persona':'Paso esta ronda')}${E.uno?'':silla(p)}${juzga}`]}
  if(jz)return['d',`<div class="pm"><h2>Eres el juez</h2>${tiempo()}</div><p class="qm">${esc(d.q)}</p><p>Sigue sentado. Cuando vuelvan, decides si vale lo que traen y qué es lo más original.</p>${silla(p)}`];
  const c=eq&&E.js.find(x=>x.e===p.e&&sale.includes(x.id));
  if(c)return['e'+c.id,`<div class="pm"><h2>Sale ${esc(c.n)}</h2>${tiempo()}</div><p class="qm">${esc(d.q)}</p><p>${(d.van||[]).includes(c.id)?'¡Ya lo tiene!':'¡Dale ideas a voces!'} Lo que gane también os da turrones.</p>${(d.van||[]).includes(c.id)||c.ok?'':paso(c.id,'Que salga otra persona')}${silla(p)}`];
  return['f',`<div class="pm"><h2>${sen().includes(M.id)?E.sa?'Te quedas sentado':'Estás en el jurado':'Esta ronda, a mirar'}</h2>${tiempo()}</div><p class="qm">${esc(d.q)}</p><p>${d.juez?'Juzga '+esc(nom(d.juez))+': ayúdale a decidir.':E.sa?'Luego votáis entre todos.':''}</p>${silla(p)}`]}
 function juzgar(){
  const d=E.d;if(d.juez!==M.id)return(d.van||[]).includes(M.id)?espera('¡Enséñalo!','Decide '+esc(d.jn||nom(d.juez))+'.',1):espera('Toca decidir','Mira lo que han traído.',4);
  return `<h2>${d.jn?esc(d.jn)+', ¿vale':'¿Vale'} lo que traen?</h2><p class="qm">${esc(d.q)}</p>${d.op.map(o=>{const mio=o.id===M.id&&!E.jf,n=esc(nom(o.id));return `<div class="buz ${o.si?'':'no'}"><b>${n}${mio?' <small>Lo vuestro se decide en la tele</small>':''}</b><button data-m="juez" data-id="${esc(o.id)}" data-si="${o.si?'':1}" aria-pressed="${!!o.si}" aria-label="${n}: ${o.si?'vale':'no vale'}" ${mio?'disabled':''}>${o.si?'✓ Vale':'✗ No vale'}</button><button data-m="bori" data-id="${esc(o.id)}" data-no="${d.ori===o.id?'':1}" aria-pressed="${d.ori===o.id}" aria-label="${n}: el más original" ${mio?'disabled':''}>★ Original</button></div>`}).join('')}<p class="note">${d.ori?'':'Toca la estrella del más original: son '+ORIGINAL+' turrones más.'}</p><button class="btn big red" data-m="listo">Dar los turrones</button>`}
 /* lo llama movil.js al final: devuelve lo que se pinta y la clave que evita repintar por el reloj */
 function movil(p,h,clave){
  const f=E.fase;if(f==='cartel'||f==='reveal')return[h+silla(p),clave];if(f==='juicio')return[juzgar(),''];if(f!=='jugar')return[h,clave];
  const [e,t]=buscar(p);return[t,'bus'+e[0]+e+E.k+t.replace(/(role="timer"[^>]*>)\d+/,'$1')]}
 ACM.tengo=()=>{A();manda(1)};
 ACM.bpaso=b=>{if(!mvDice({t:'busca',a:'paso',id:M.id,k:E.k,de:b.dataset.de}))return;b.disabled=true;vibra(20);setTimeout(()=>b.disabled=false,2500)};
 ACM.bsit=b=>{if(!mvDice({t:'busca',a:'sit',id:M.id,i:b.dataset.id,si:b.dataset.si?1:0}))return;b.disabled=true;vibra(20);setTimeout(()=>b.disabled=false,2500)};
 ACM.bori=b=>{const no=!!b.dataset.no,id=b.dataset.id;if(mvDice({t:'juez',id:M.id,k:E.k,a:id,i:'o',no})){E.d.ori=no?id:'';if(no)E.d.op.find(o=>o.id===id).si=true;pintarM()}};

 const PAGA=`Traerlo da ${VALE} turrones; el primero, ${PRIMERO} más, y el más original, ${ORIGINAL} más.`,OJO='Sin correr y con el suelo despejado. Nada de cristal, cuchillos, fuego, joyas ni cajones.',SENTADO=' ¿Mejor sentado? Quédate de juez.';
 const PASOS={
  suelto:['La tele pide algo. Buscadlo por la casa y, al volver, pulsad «¡Lo tengo!» en el móvil.','Un juez, que va rotando, decide si vale y cuál es el más original.'+SENTADO,PAGA+' El juez cobra la media.',OJO],
  eq:['La tele pide algo y sale a buscarlo una persona de cada equipo, distinta en cada ronda.','Un juez decide si vale y cuál es el más original.'+SENTADO,PAGA+' Sus compañeros, la mitad.',OJO],
  uno:['La tele pide algo y sale a buscarlo una persona de cada equipo, distinta en cada ronda.','Un juez decide si vale y qué es lo más original. Quien prefiera estar sentado puede ser juez fijo.',PAGA,OJO]};
 const sinar=l=>G&&Jefe.juez()?l.map((x,i)=>i===1?'Al volver lo enseñáis, y el jefe de la sala decide si vale y cuál es el más original.':x.replace(' El juez cobra la media.','')):sinArb()?l.map((x,i)=>i===1?'Al volver lo enseñáis y votáis entre todos, en el móvil: si vale y cuál es el más original. ¿Mejor sentado? Puedes quedarte y votar.':x.replace(' El juez cobra la media.',' Quien se queda sentado cobra la media.')):l;
 JUEGOS.push({id:'busca',seg:120,name:'Busca y trae',wl:['Busca','y trae'],color:'#c2571a',get min(){return G&&(unMovil()||sinArb())?2:3},get pasos(){return sinar(PASOS[G&&porEquipos()?'eq':'suelto'])},get eq(){return sinar(PASOS.uno)}});
 DIB.busca=()=>dibu(`<path d="M28 176h144" stroke-width="7"/><path d="M52 92h96l-10 82H62Z" fill="#d3a03c"/><path d="M58 116h84M61 138h78M64 158h72M82 94l6 78M118 94l-6 78" stroke-width="3"/><path d="M64 92q36-66 72 0" stroke-width="9"/><path d="M78 92q-10-34 12-44 20-8 26 10l-6 34Z" fill="#c8281c"/><path d="M74 50q18-14 36-2" stroke="#fffaf0" stroke-width="11"/><circle cx="126" cy="76" r="17" fill="#2b6fb8"/><path d="M112 70q14-8 28 0" stroke="#fffaf0"/><circle cx="142" cy="48" r="30" fill="#e8f1ee" fill-opacity=".75" stroke-width="8"/><path d="m162 71 26 30" stroke-width="12"/><path d="M128 40q8-12 20-9" stroke="#fffaf0" stroke-width="5"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>G.fase==='jugar'?salen().map(p=>p.id):[],valida:1,
  recalcula:(R,s,q,r)=>{const d=G.d,c=JSON.stringify(cuenta());if(!d.op)return{};d.op=d.op.filter(o=>!q.includes(o.id));if(q.includes(d.ori))d.ori='';Object.keys(R).forEach(i=>{if((r.f||[]).includes(i)&&(r.van||[]).includes(i)&&!d.op.some(o=>o.id===i))d.op.push({id:i,si:true})});if(r.van)d.op.sort((a,b)=>r.van.indexOf(a.id)-r.van.indexOf(b.id));s.forEach(i=>{const o=d.op.find(o=>o.id===i);if(o)o.si=true;else if((d.sale||[]).includes(i))d.op.push({id:i,si:true})});puntua();G.rep.busca=JSON.parse(c);return null},
  turno:()=>{const d=G.d;if(!['jugar','juicio'].includes(G.fase)||!d.sale)return[];
   return[...(G.fase==='jugar'&&porEquipos()?equipos().map(e=>({k:'s'+e.i,t:'Busca por '+e.n,va:(d.sale.find(i=>G.j[i]&&G.j[i].e===e.i))||'',l:e.js.map(p=>[p.id,p.n])})):[]),...(Votos.va()?[]:[{k:'jz',t:'Hace de juez',va:d.juez,l:presente().map(p=>[p.id,p.n])}])]},
  pon:(k,i)=>{const d=G.d;if(k==='jz'){d.juez=i;d.jn='';pintar();emitir();return}const e=+k.slice(1),v=d.sale.find(x=>G.j[x]&&G.j[x].e===e);d.sale=v?d.sale.map(x=>x===v?i:x):[...d.sale,i];if(v){delete G.resp[v];d.van=d.van.filter(x=>x!==v)}pintar();emitir()}};
 return{ENCARGOS,encargo,puntos,media,sentados,salen,nuevo,plantea,vigila,recibe,oye,cierra,marca,puntua,teleBusca,teleJuicio,teleReveal,movil};
})();
