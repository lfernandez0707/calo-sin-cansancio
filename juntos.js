/* ================= JUGAR JUNTOS: varias personas, un jugador, un móvil =================
   Un grupo es un jugador más de G.j, con su gente en p.g: [{i,n,f,t}] (t: su móvil, si tiene). Los juegos no saben nada:
   leen p.n, que ya es «Elena y Diego», y pintan caraSVG(p.f), donde p.f es la lista de caras. Eso se escribe solo en pon().
   El identificador del jugador es el del móvil que representa. Los otros móviles del grupo van en G.con: {id:{a,ses,visto}}.
   Quien necesite a las personas una a una (votar o dibujar a alguien) usa personas() en la tele y mvQuienes() en el móvil. */
const Juntos=(()=>{
 const TOPE=AFORO,LARGO=24,REGLA='Cobráis como un solo jugador. Al juntaros empezáis con la media de vuestros turrones; al separaros, cada uno se queda con los del grupo.';
 const igual=(a,b)=>a.toLowerCase()===b.toLowerCase(),y=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+(/^h?[ií](?![aeou])/i.test(l.at(-1))?' e ':' y ')+l.at(-1);
 /* todos los nombres si caben; con tres o más, los que quepan y «+2» */
 function nombre(g,tope=LARGO){
  const l=g.map(m=>m.n),t=y(l);if(l.length<3&&tope>=LARGO||t.length<=tope)return t;
  for(let k=l.length-1;k>1;k--){const x=l.slice(0,k).join(', ')+' +'+(l.length-k);if(x.length<=tope)return x}return l[0].slice(0,tope-4)+' +'+(l.length-1)}

 /* ---- motes: el texto de un mote es siempre texto. corta() lo limpia igual en la tele y en el móvil ---- */
 const MOTE=16,MOTEQ=14;/* el nombre de un equipo mide 14 desde siempre */
 const SORPRESA=['Los Polvorones','Los Turroneros','Los Mazapanes','Los Roscones','Los Panderetas','Los Calcetines','Los Empachados','Los Repetimos','Los Sabiondos','Los Gorrones','Los Sin Siesta','Los del Postre','La Sobremesa','Cuñaos y Cía','Cava y Siesta','Doble Postre','Team Croqueta','Gambas Unidas','Zambomba Club','Patrulla Pavo','Reno Cansado','Pijama Party','Más Pan Porfa','El Comando Pan','Zampabollos','Rey Merengue','Pura Chiripa','Suerte Loca','Ni Idea Team','A Ver Si Cuela','Modo Siesta','Mucho Morro'];
 const trozos=t=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter('es',{granularity:'grapheme'}).segment(t)].map(x=>x.segment):[...t];
 const ancho=s=>/\p{Extended_Pictographic}|\p{RI}|\u20e3/u.test(s)?2:1;/* un emoji ocupa como dos letras */
 function corta(t,max=MOTE){
  t=String(t??'').slice(0,300).normalize('NFC').replace(/[\p{Cc}\p{Cs}\p{Co}\u00ad\u115f\u1160\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufeff\uffa0]/gu,' ').replace(/(\p{M}{2})\p{M}+/gu,'$1').replace(/</g,'‹').replace(/>/g,'›').replace(/\s+/g,' ').trim();
  let n=0,s='';for(const x of trozos(t)){n+=ancho(x);if(n>max||s.length+x.length>max*4)break;s+=x}s=s.trim();return /[\p{L}\p{N}\p{S}\p{P}]/u.test(s)?s:''}
 const llano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g,'');
 /* js: jugadores, eq: nombres de los equipos. Vale en la tele y en el móvil. yo: el jugador o el número de equipo que se lo pone */
 const cogido=(n,js,eq,yo)=>{const k=llano(n);return js.some(p=>p.id!==yo&&llano(p.n)===k||(p.g||[]).some(m=>llano(m.n)===k))||eq.some((x,i)=>i!==yo&&llano(x)===k)};
 const sorpresa=(vale,no)=>{const l=SORPRESA.filter(x=>x!==no&&vale(x));return l[Math.floor(Math.random()*l.length)]||no||''};
 const YA='Ese nombre ya está cogido. Probad con otro.';
 /* ventana para escribirlo, la misma en la tele y en el móvil. Va aparte de la página: aunque se repinte, no se pierde lo escrito */
 let ventana=null;
 function pideMote(o){/* {t:título, de:quiénes, ahora, max, quitar:texto o '', vale(n), pon(n), sola:se abrió sin pedirla} */
  cierraMote();const d=document.createElement('dialog');d.className='mote';d.setAttribute('aria-labelledby','mott');
  d.innerHTML=`<h2 id="mott" tabindex="-1" autofocus>${esc(o.t)}</h2>${o.de?`<p>${esc(o.de)}</p>`:''}<label for="motn">Mote, de ${o.max} letras como mucho</label><input id="motn" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${esc(o.ahora)}"><p class="fallo" id="motf" role="alert"></p><button class="btn" data-mo="azar">Sorpresa</button><button class="btn red" data-mo="pon">Guardar</button>${o.quitar?`<button class="btn ghost" data-mo="quita">${esc(o.quitar)}</button>`:''}${o.sola?'':'<button class="btn ghost" data-mo="cierra">Cancelar</button>'}`;
  document.body.appendChild(d);ventana=d;d.o=o;const i=d.querySelector('input'),f=d.querySelector('.fallo');
  const pon=()=>{const n=corta(i.value,o.max);if(!n){f.textContent=o.quitar?`Escribid un mote o tocad «${o.quitar}».`:'Escribid un nombre.';return}if(!o.vale(n)){f.textContent=YA;return}cierraMote();o.pon(n)};
  i.addEventListener('input',e=>{f.textContent='';if(e.isComposing)return;const n=corta(i.value,o.max);if(corta(i.value,99)!==n&&i.value.trim().length>n.length)i.value=n});
  i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();pon()}});
  d.addEventListener('click',e=>{const b=e.target.closest('[data-mo]');if(!b)return;A();const q=b.dataset.mo;if(q==='azar'){f.textContent='';i.value=sorpresa(o.vale,i.value)}if(q==='pon')pon();if(q==='quita'){cierraMote();o.pon('')}if(q==='cierra')cierraMote()});
  d.addEventListener('close',()=>{if(ventana===d)ventana=null;d.remove();if(o.sola&&!o.hecho)o.pon('')});d.showModal()}
 function cierraMote(){const d=ventana;if(!d)return;ventana=null;d.o.hecho=1;d.close()}
 /* bajo el mote, quiénes son; vacío si no hay mote o el nombre ya lo dice */
 const quienes=p=>p&&p.g&&(p.mote||p.mo)&&!(E?E.uno:unMovil())?`<small class="quis">${esc(nombre(p.g,34))}</small>`:'';

 /* ================= TELE ================= */
 const movilVivo=i=>{const x=G.j[i]||G.con[i];return !!x&&vivo(x)};
 /* solo entre juegos: a media ronda hay respuestas, turnos y papeles repartidos */
 const FASES=['sala','ruleta','cartel','tabla'],puede=()=>FASES.includes(G.fase);
 /* el único sitio donde se escribe cómo se ve un grupo */
 function pon(p){
  if(!p.g)return;const r=p.g.length>1?{n:p.mote||nombre(p.g),f:p.g.map(m=>m.f)}:{n:p.g[0].n,f:p.g[0].f};if(p.g.length<2){delete p.g;delete p.mote;delete p.pm}
  if(unMovil()&&p.yo)p.yo=r;else Object.assign(p,r)}
 const ficha=p=>{const w=unMovil()&&p.yo||p;return{i:Personajes.vale(w.f)?w.f:'x'+azar(4),n:w.n,f:w.f,t:p.id}};
 const mia=p=>p.g&&p.g.find(m=>m.t===p.id);
 const grupoDe=i=>G.j[i]||G.con[i]&&G.j[G.con[i].a];
 const usaCara=(f,no)=>lista().some(p=>p.g?p.g.some(m=>m.f===f&&m.t!==no):p.id!==no&&p.f===f);
 const usaNombre=n=>lista().some(p=>igual(p.n,n)||(p.g||[]).some(m=>igual(m.n,n)));
 /* otro móvil del mismo grupo pasa a llevarlo. Vale a media ronda: cambiarId lo mueve todo, la respuesta incluida */
 function releva(a,b){
  const p=G.j[a],co=G.con[b];if(!p||!p.g||!co||co.a!==a)return false;const ma=mia(p),mb=p.g.find(m=>m.t===b),ses=p.ses,visto=p.visto;
  delete G.con[b];cambiarId(a,b);if(ma)ma.t=a;if(mb)mb.t=b;p.ses=co.ses;p.visto=co.visto;if(ma)G.con[a]={a:b,ses,visto};return true}
 /* lo llama cambiarId: el móvil que representa ha cambiado de identificador */
 function cambia(v,n){Object.values(G.con).forEach(c=>{if(c.a===v)c.a=n});const p=G.j[n];if(p&&p.g)p.g.forEach(m=>{if(m.t===v)m.t=n})}
 const pinta=()=>{if(G.fase!=='gira')pintar();panel();emitir()};
 const nEq=()=>EQUIPOS.map(e=>e.n);
 /* los juegos que apuntan el nombre al empezar la ronda en G.d.nom (En persona) reciben el nuevo */
 const renombra=(v,n)=>{if(Array.isArray(G.d.nom))G.d.nom=G.d.nom.map(x=>x===v?n:x)};
 const trasMote=t=>{toast(t);if(G.fase==='gira'||G.fase==='podio'&&G.paso<3)fichas();else pintar();panel();emitir();return ''};
 /* en cualquier momento. '' lo quita y vuelven los nombres. Con un móvil por equipo, el mote es el nombre del equipo */
 function mote(p,n){
  const uno=unMovil(),v=p.n;if(!p.g&&!uno)return '';n=corta(n,uno?MOTEQ:MOTE);if(n&&cogido(n,lista(),nEq(),p.id))return YA;
  if(!n&&!p.g)return '';const pm=p.pm;delete p.pm;if(ventana&&ventana.o.sola)cierraMote();if(p.g){if(n)p.mote=n;else delete p.mote}
  if(uno){p.n=n||nombre(p.g,MOTEQ);if(p.eqn)p.eqn=p.n}else if(p.eqn)p.eqn=corta(n,MOTEQ)||nombre(p.g,MOTEQ);pon(p);if(p.n===v){if(pm)emitir();return ''}renombra(v,p.n);return trasMote(n?nombre(p.g||p.m||[{n:v}])+': ahora sois «'+n+'»':p.n+' juegan sin mote')}
 function moteEq(i,n){
  if(!porEquipos()||!(i>=0&&i<G.cfg.eq))return '';const v=EQUIPOS[i].n;n=corta(n,MOTEQ);if(n&&cogido(n,lista(),nEq(),i))return YA;
  G.meq=G.meq||{};if(n)G.meq[i]=n;else delete G.meq[i];if(EQUIPOS[i].n===v)return '';renombra(v,EQUIPOS[i].n);return trasMote('El equipo '+v+' es ahora «'+EQUIPOS[i].n+'»')}
 const abreMote=(p,sola)=>pideMote({t:unMovil()?'Nombre del equipo':'¿Queréis un mote?',de:unMovil()?'':completo(p),ahora:unMovil()?p.n:p.mote||'',max:unMovil()?MOTEQ:MOTE,quitar:p.g?'Sin mote':'',vale:n=>!cogido(n,lista(),nEq(),p.id),pon:n=>{const x=G.j[p.id]||lista().find(q=>q===p);if(x){const t=mote(x,n);if(t)toast(t)}},sola,fase:G.fase});
 const abreMoteEq=i=>pideMote({t:'Mote del equipo '+EQUIPOS[i].n,ahora:(G.meq||{})[i]||'',max:MOTEQ,quitar:'Sin mote',vale:n=>!cogido(n,lista(),nEq(),i),pon:n=>{const t=moteEq(i,n);if(t)toast(t)}});
 /* ids: jugadores (o grupos) · nu: gente sin móvil [{i,n,f}] · rep: el móvil que representa. Devuelve por qué no, o '' */
 function junta(ids,nu,rep){
  if(unMovil())return 'Con un móvil por equipo, formad el equipo en el móvil';if(!puede())return 'Podréis juntaros antes del próximo juego';
  const js=[...new Set(ids)].map(i=>G.j[i]).filter(Boolean),R=js.find(p=>p.id===rep)||js[0];if(!R)return 'No encuentro a esos jugadores';
  const ya=[],hay=js.reduce((n,p)=>n+(p.g||[1]).length,0),mas=(nu||[]).filter(m=>m&&typeof m.i==='string'&&/^[@x][0-9a-f]{1,12}$/.test(m.i)&&(m.i[0]==='@'?m.f===m.i&&Personajes.vale(m.f):Retrato.vale(m.f))&&!usaCara(m.f)&&!ya.includes(m.i)&&ya.push(m.i))
   .map(m=>({i:m.i,n:String(m.n||'').trim().slice(0,14),f:m.f,t:''})).filter((m,k,l)=>m.n&&!usaNombre(m.n)&&!l.slice(0,k).some(x=>igual(x.n,m.n))).slice(0,TOPE-hay);
  if(js.length<2&&!mas.length)return 'Elegid al menos a dos personas';
  if(G.fase!=='sala'&&lista().length-js.length<1)return 'Tiene que quedar alguien contra quien jugar';
  const pos=Math.min(...js.map(p=>G.orden.indexOf(p.id))),o=js.filter(p=>p!==R),g=[R,...o].flatMap(p=>p.g||[ficha(p)]).concat(mas);Object.assign(R,Reglas.junta(js));const mote=(js.find(p=>p===R&&p.mote)||js.find(p=>p.mote)||{}).mote;if(mote)R.mote=mote;else R.pm=1;
  o.forEach(p=>{Object.values(G.con).forEach(c=>{if(c.a===p.id)c.a=R.id});G.con[p.id]={a:R.id,ses:p.ses,visto:p.visto};delete G.j[p.id];delete G.resp[p.id];if(G.cap===p.id)G.cap=R.id});
  G.orden=G.orden.filter(i=>G.j[i]&&i!==R.id);G.orden.splice(pos,0,R.id);R.g=g;pon(R);mas.forEach(m=>apuntaFam(m.f,m.n));
  if(R.id!==rep)releva(R.id,rep);ding();toast(nombre(g)+' juegan juntos');return ''}
 /* sale una persona del grupo: si tiene móvil, jugador nuevo con los turrones que había; si no, se guardan por si entra */
 function suelta(p,m){
  p.g=p.g.filter(x=>x!==m);G.deja=G.deja||{};
  if(unMovil()&&p.m){p.m=p.m.filter(x=>x.i!==m.i);if(!p.m.length)p.listo=false;else if(!p.m.some(x=>x.i===p.cp)){p.cp=p.m[0].i;p.f=p.m[0].f}}
  if(!m.t){G.deja[m.n.toLowerCase()]={s:p.s,gan:p.gan||0};return}
  const c=G.con[m.t]||{},usados=lista().map(x=>x.c);delete G.con[m.t];
  G.j[m.t]={id:m.t,n:m.n,f:m.f,c:COLORES.find(c=>!usados.includes(c))||COLORES[G.orden.length%COLORES.length],s:p.s,gan:p.gan||0,racha:0,e:p.e,ses:c.ses,visto:c.visto||0};
  if(unMovil())G.j[m.t].yo={n:m.n,f:m.f};G.orden.splice(G.orden.indexOf(p.id)+1,0,m.t);if(G.ant&&G.ant[p.id])G.ant[m.t]={...G.ant[p.id]};nivelar(m.t)}
 /* quien: el móvil que lo pide. Si representa (o lo hace la tele), se separan todos; si no, sale él */
 function separa(p,quien){
  if(!p||!p.g)return '';if(!puede())return 'Podréis separaros antes del próximo juego';
  const l=p.g.filter(m=>m.t!==p.id&&(!quien||quien===p.id||m.t===quien));if(lista().length+l.filter(m=>m.t).length>AFORO)return `No caben más jugadores: son ${AFORO} como mucho`;
  const n=nombre(p.g);l.reverse().forEach(m=>suelta(p,m));pon(p);ding();toast(l.length>1||!p.g?n+' se separan':l[0].n+' juega por su cuenta');return ''}
 /* se va de la sala */
 function adios(id){
  const p=grupoDe(id);if(!p||!p.g)return false;
  if(p.id===id){const o=p.g.find(m=>m.t&&m.t!==id);if(!o)return false;releva(id,o.t)}
  const m=p.g.find(m=>m.t===id);delete G.con[id];if(m){p.g=p.g.filter(x=>x!==m);if(unMovil()&&p.m){p.m=p.m.filter(x=>x.i!==m.i);if(!p.m.length)p.listo=false}pon(p)}return true}
 /* mensajes de los móviles. true: ya está atendido aquí */
 function oye(m){
  const p=G.j[m.id],di=t=>{if(t){toast(t);return}pinta()};let c=G.con[m.id];
  if(m.t==='hola'){
   if(p)return false;const nom=String(m.n||'').trim().slice(0,14);
   if(!c&&!G.fuera[m.id]){
    /* alguien del grupo abre un móvil: si no tenía, el suyo; si lo tenía apagado, este en su lugar */
    for(const q of lista())for(const x of q.g||[])if(nom&&igual(x.n,nom)&&!(x.t&&movilVivo(x.t))){
     if(x.t===q.id){cambiarId(q.id,m.id);q.ses=m.ses;q.visto=Date.now()}else{delete G.con[x.t];x.t=m.id;G.con[m.id]={a:q.id,ses:m.ses,visto:Date.now()}}
     toast(x.n+' ya está con '+nombre(q.g.filter(z=>z!==x)));pinta();return true}
    return false}
   if(!c)return false;
   if(!G.j[c.a]){const fu=G.fuera[c.a];
    if(!fu){delete G.con[m.id];return false}if(fu.veto){c.visto=Date.now();return true}
    /* el grupo se había ido entero y vuelve primero este móvil */
    const a=c.a;delete G.con[m.id];delete G.fuera[a];cambiarId(a,m.id);fu.p.id=m.id;G.fuera[m.id]=fu;Object.values(G.con).forEach(x=>{if(x.a===a)x.a=m.id});G.con[a]={a:m.id,ses:fu.p.ses,visto:0};return false}
   if(!vivo(c))c.des=Date.now();/* desde cuándo se le vuelve a oír */
   if(m.ses){if(m.toma||!c.ses){if(c.ses!==m.ses){c.ses=m.ses;c.visto=Date.now();emitir()}}else if(c.ses!==m.ses)return true}
   const off=!vivo(c);c.visto=Date.now();if(off||m.ya)emitir();return true}
  if(eligiendo)return false;
  if(m.t==='junta'){const g=grupoDe(m.id);if(g&&Array.isArray(m.ids)){const nu=Array.isArray(m.nu)?m.nu.slice(0,TOPE):[],ids=m.ids.filter(i=>typeof i==='string'&&G.j[i]&&i!==g.id);if(ids.length||nu.some(x=>x&&!(g.g||[]).some(z=>z.i===x.i)))di(junta([g.id,...ids],nu,typeof m.rep==='string'?m.rep:g.id))}return true}
  if(m.t==='separa'){const g=grupoDe(m.id);if(g&&g.g)di(separa(g,m.id));return true}
  if(m.t==='lleva'){if(c&&releva(c.a,m.id)){toast(nombre(G.j[m.id].g)+' cambian de móvil');if(G.fase!=='gira')pintar();panel();emitir()}return true}
  if(m.t==='mote'&&typeof m.n==='string'){const g=grupoDe(m.id);if(g){const t=m.eq?moteEq(g.e,m.n):mote(g,m.n);if(t)toast(t)}return true}
  if(m.t==='adios'&&G.fase==='sala'){if(!adios(m.id))return false;pinta();return true}
  if(m.t==='cara'&&p&&p.g){const x=mia(p);if(!unMovil()&&caraOk(m.f,m.id)&&x&&x.f!==m.f){olvidaFam(x.f,x.n);x.f=m.f;x.i=Personajes.vale(m.f)?m.f:'x'+azar(4);apuntaFam(m.f,x.n);pon(p);if(G.fase==='sala')pintar();else fichas();emitir()}return true}
  return !p&&!!c}
 /* una vez por segundo: si se apaga el móvil que representa, sigue otro del grupo */
 /* quien acaba de volver espera seis segundos: si la que se ha quedado muda es la tele, el que representa saluda enseguida y no se le quita */
 const firme=c=>c&&vivo(c)&&Date.now()-(c.des||0)>6000;
 function late(){if(ventana&&ventana.o.sola&&ventana.o.fase!==G.fase)cierraMote();lista().forEach(p=>{if(p.pm&&!puede())delete p.pm;/* se pregunta una vez */if(!p.g||vivo(p))return;const o=p.g.find(m=>m.t&&firme(G.con[m.t]));if(o&&releva(p.id,o.t)){toast('Ahora lleva el móvil '+o.n);if(!['gira','podio'].includes(G.fase))pintar();emitir()}})}
 /* vuelve un grupo que se había quitado: quien haya cogido entre tanto un personaje suyo se lo queda */
 function vuelve(p){if(!p.g)return;p.g.forEach((m,k)=>{if(Personajes.vale(m.f)&&usaCara(m.f,m.t||0)){m.f=k%8;m.i='x'+azar(4)}});if(p.mote&&cogido(p.mote,lista(),nEq(),p.id))delete p.mote;pon(p)}
 /* turrones de quien iba en un grupo sin móvil y ahora entra por su cuenta */
 function deja(n){const k=n.toLowerCase(),x=(G.deja||{})[k];if(!x||G.fase==='sala')return null;delete G.deja[k];return x}
 /* al pasar a «un móvil por equipo», el grupo ya es un equipo formado */
 function aEquipo(p){if(!p.g||(p.m||[]).length)return;const m=p.g.filter(x=>!persona(x.i)).map(({i,n,f})=>({i,n,f}));if(!m.length)return;p.m=m;p.cp=m[0].i;p.f=m[0].f;p.listo=true;p.n=corta(p.mote||'',MOTEQ)||nombre(p.g,MOTEQ)}
 const con=()=>Object.fromEntries(Object.entries(G.con).filter(([,c])=>G.j[c.a]||G.fuera[c.a]).map(([i,c])=>[i,{a:c.a,ses:c.ses,on:vivo(c)}]));

 /* ---- panel «Jugadores» de la tele ---- */
 let sel=null;
 const boton=()=>unMovil()||!puede()||lista().length<2?'':'<button class="btn" data-j="abre">Jugar juntos</button>';
 const botonMote=p=>p.g||unMovil()?`<button class="btn sm ghost" data-j="mote" data-id="${esc(p.id)}">${unMovil()?'Cambiar nombre':p.mote?'Cambiar mote':'Poner mote'}</button>`:'';
 const enFila=p=>{if(!p.g)return botonMote(p);const tel=p.g.filter(m=>m.t),l=mia(p);return `${botonMote(p)}${tel.length>1?`<button class="btn sm ghost" data-j="movil" data-id="${esc(p.id)}">Móvil: ${esc((l||tel[0]).n)}</button>`:''}${puede()?`<button class="btn sm" data-j="separa" data-id="${esc(p.id)}">Separar</button>`:''}`};
 const completo=p=>p.g?y(p.g.map(m=>m.n)):p.n;
 const filaEq=()=>porEquipos()?`<p class="moteq">Mote de cada equipo: ${EQUIPOS.slice(0,G.cfg.eq).map((e,i)=>`<button class="btn sm" style="--b:${e.c};background:${e.c}" data-j="moteq" data-i="${i}" aria-label="Cambiar el mote del equipo ${esc(e.n)}">${esc(e.n)}</button>`).join(' ')}</p>`:'';
 function panelJ(){
  if(!sel)return '';if(!puede()||unMovil()){sel=null;return ''}sel.ids=sel.ids.filter(i=>G.j[i]);const js=sel.ids.map(i=>G.j[i]),tel=js.flatMap(p=>(p.g||[ficha(p)]).filter(m=>m.t));
  if(sel.paso===2&&js.length<2)sel.paso=1;
  if(sel.paso===2)return `<h2>¿Con qué móvil jugáis?</h2><p>Solo contestará ese. Los otros quedan de reserva y pueden coger el mando.</p><div class="jug">${tel.map(m=>`<button data-j="rep" data-id="${esc(m.t)}">${caraSVG(m.f)}<b>El de ${esc(m.n)}</b></button>`).join('')}</div><div class="row"><button class="btn ghost" data-j="atras">Volver</button></div>`;
  return `<h2>¿Quiénes jugáis juntos?</h2><p>Tocad a dos o más. ${REGLA}</p>${lista().length>8?Filtro.caja('juntar'):''}<div class="jug">${lista().map(p=>{const si=sel.ids.includes(p.id);return `<button data-j="marca" data-id="${esc(p.id)}" aria-pressed="${si}" class="${si?'el':''}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b></button>`}).join('')}</div><p class="note">Para sumar a alguien sin móvil, usad «Jugamos juntos» en el móvil de su compañero.</p><div class="row"><button class="btn ghost" data-j="cierra">Cancelar</button><button class="btn red" data-j="sigue" ${js.length<2?'disabled':''}>${js.length<2?'Juntar':'Juntar a '+js.length}</button></div>`}
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-j]');if(!b||!G||eligiendo)return;A();const {j,id}=b.dataset;
  if(j==='mote'&&G.j[id]){abreMote(G.j[id]);return}if(j==='moteq'){abreMoteEq(+b.dataset.i);return}
  if(j==='abre')sel={ids:[],paso:1};if(j==='cierra')sel=null;if(j==='atras')sel.paso=1;if(j==='sigue')sel.paso=2;
  if(j==='marca'&&sel)sel.ids=sel.ids.includes(id)?sel.ids.filter(i=>i!==id):[...sel.ids,id];
  if(j==='rep'&&sel){const g=grupoDe(id),t=junta(g?[g.id,...sel.ids]:sel.ids,[],id);if(t)toast(t);sel=null;pinta();const q=G.j[id];if(!t&&q&&q.pm)abreMote(q,1);return}
  if(j==='separa'){const t=separa(G.j[id]);if(t)toast(t);pinta();return}
  if(j==='movil'&&G.j[id]&&G.j[id].g){const l=G.j[id].g.filter(m=>m.t),k=l.findIndex(m=>m.t===id),o=l[(k+1)%l.length];if(o&&o.t!==id){const n=o.n;releva(id,o.t);toast('Ahora lleva el móvil '+n)}pinta();return}
  tick();panel()});

 /* ================= MÓVIL =================
    M.jt: la pantalla de elegir con quién. orden: lo pedido a la tele, que se repite hasta verlo hecho */
 let orden=null;
 const miCon=()=>E&&E.otros&&!yo()&&E.otros[M.id]||null;
 const miGrupo=()=>{const c=miCon();return yo()||c&&E.js.find(p=>p.id===c.a)||null};
 const yoSoy=p=>p&&p.g&&p.g.find(m=>m.t===M.id)||p;
 const puedeM=()=>!!E&&FASES.includes(E.fase);
 function pide(o,hecho){orden={o:{...o,id:M.id},hecho,n:0,t:Date.now()};manda()}
 function manda(){
  if(!orden||!E||!redM)return;if(orden.hecho()){orden=null;pintarM();return}
  if(orden.n>4){orden=null;toast('La tele no lo ha podido hacer. Probad otra vez.');pintarM();return}
  if(!redM.vivo()||orden.n&&Date.now()-orden.t<1500)return;orden.n++;orden.t=Date.now();redM.decir(orden.o)}
 setInterval(()=>{if(M&&orden)manda()},500);
 /* llega el estado y este móvil no representa a nadie */
 function otro(){if(ventana&&ventana.o.sola)cierraMote();M.nuevo=false;M.sin=0;M.paso='';M.acompana=1;pend=env=null;edita=false;M.jt=null;const g=miGrupo();if(g&&g.g)M.n=yoSoy(g).n;pintarM();marca()}
 /* recién juntados: se pregunta una vez en el móvil que representa. Si ya se contesta en la tele o empieza el juego, se cierra */
 function preguntaMote(p){if(p.pm&&puedeM()&&!E.uno&&!orden){if(!ventana)moteM(p,1)}else if(ventana&&ventana.o.sola&&!orden)cierraMote()}
 function moteM(p,sola){const uno=E.uno;pideMote({t:uno?'Nombre del equipo':'¿Queréis un mote?',de:uno||!p.g?'':y(p.g.map(m=>m.n)),ahora:uno?p.n:p.mo||'',max:uno?MOTEQ:MOTE,quitar:p.g?'Sin mote':'',vale:n=>!cogido(n,E.js,nomEq(),p.id),sola,
  pon:n=>{if(uno&&M.eq&&n)M.eq.n=n;pide({t:'mote',n},()=>{const g=miGrupo();return !g||!g.pm&&(n?g.n===n:!g.mo)});pintarM()}})}
 /* la tele manda solo los equipos con gente; los demás, por su nombre de siempre */
 const nomEq=()=>EQUIPOS.map((e,i)=>((E.eq||[]).find(x=>x.i===i)||e).n);
 const deEq=p=>(E.eq||[]).find(x=>x.i===p.e);
 const botonEq=p=>{const e=!E.uno&&deEq(p);return e?`<div class="jun"><button class="btn ghost" data-m="jmoteq" ${orden?'disabled':''}>Mote del equipo «${esc(e.n)}»</button></div>`:''};
 const botonM=(p,ya)=>p.g||E.uno?`<button class="btn ghost" data-m="jmote" ${ya}>${E.uno?'Cambiar el nombre del equipo':p.mo?'Cambiar el mote':'Ponernos un mote'}</button>`:'';
 function esMio(p){preguntaMote(p);if(M.acompana){M.acompana=0;vibra([60,40,60]);toast('Ahora jugáis desde este móvil')}if(M.jt&&(!puedeM()||E.uno)){M.jt=null;Taller.cierra();toast('Podréis juntaros antes del próximo juego')}M.n=yoSoy(p).n}
 const los=g=>g.filter(m=>m.t!==M.id);
 function pintaOtro(){
  const p=miGrupo(),c=miCon();if(!p||!p.g){mvMarco('conx','<section class="hoja mov">'+espera('Tu grupo está fuera','Pedid a quien lleva la tele que os readmita.')+'<button class="btn ghost" data-m="sal">Salir</button></section>');return}
  const rep=p.g.find(m=>m.t===p.id)||p.g[0],ya=orden;mvMarco('con','<section class="hoja mov"><div id="mvcab"></div><div id="mvcuerpo"></div></section>');mvPon('mvcab',cabM(p));
  mvPon('mvcuerpo',`<div class="espera corta"><h2>Juegas con ${esc(y(los(p.g).map(m=>m.n)))}</h2><p>Contestáis desde el móvil de <b>${esc(rep.n)}</b>.</p></div>${mvOrla(p,p.g)}<button class="btn big red" data-m="jlleva" ${ya?'disabled':''}>Llevar yo el móvil</button>${botonM(p,ya?'disabled':'')}<button class="btn ghost" data-m="jsepara" ${ya||!puedeM()?'disabled':''}>${p.g.length>2?'Salir del grupo':'Separarnos'}</button>${puedeM()?`<p class="note">${REGLA}</p>`:'<p class="note">Podréis separaros antes del próximo juego.</p>'}${E.fase==='sala'?'<button class="btn ghost" data-m="sal">Salir de la sala</button>':''}`)}
 /* lo que se añade a las pantallas de entre juegos del que representa o juega solo */
 function bloque(p){
  if(!puedeM())return '';const ya=orden?'disabled':'',mo=botonM(p,ya);if(E.uno&&(!p.g||E.fase==='sala'))return `<div class="jun">${mo}</div>`;
  return p.g?`<div class="jun">${E.fase==='sala'?'':mvOrla(p,p.g)}<p class="note">${REGLA}</p>${E.uno?'':`<button class="btn" data-m="jabre" ${ya}>Sumar a alguien más</button>`}${mo}<button class="btn ghost" data-m="jsepara" ${ya}>Separarnos</button></div>`+botonEq(p):`<div class="jun"><button class="btn" data-m="jabre" ${ya}>Jugamos juntos</button><p class="note">Dos o más personas, un solo móvil.</p></div>`+botonEq(p)}
 const mios=p=>(p.g||[]).map(m=>m.i);
 /* a quién se puede tocar: todos los personajes, quien haya entrado sin personaje y las caras inventadas aquí */
 function opciones(p){
  const l=Personajes.LISTA.map(({id})=>{const x=mvQuien(id);return x?{k:id,f:id,n:x.n,id:x.p.id,tel:!x.sin,no:x.p.id===p.id?'Contigo':x.p.g?'Con '+y(x.p.g.filter(m=>m.i!==x.i).map(m=>m.n)):''}:{k:id,f:id,n:mvSabe(id)}});
  mvQuienes().forEach(x=>{if(!Personajes.vale(x.f))l.push({k:x.id||x.i,f:x.f,n:x.n,id:x.p.id,tel:!x.sin,no:x.p.id===p.id?'Contigo':x.p.g?'Ya va con alguien':'',c:x.p.c})});
  return l.concat(M.jt.x)}
 const elegidos=p=>opciones(p).filter(o=>!o.no&&M.jt.sel.includes(o.k)),nombreDe=o=>o.id?o.n:M.jt.n[o.k]===undefined?o.n:M.jt.n[o.k];
 function elige(p){
  const J=M.jt,l=opciones(p),s=elegidos(p);
  if(J.paso===2){
   const sin=s.filter(o=>!o.id),tel=[{id:M.id,n:yoSoy(p).n,f:yoSoy(p).f},...s.filter(o=>o.id)];
   return[`<h2>Ya casi está</h2>${sin.length?`<p>¿Cómo se llaman?</p><div class="vais">${sin.map((o,i)=>`<div>${caraSVG(o.f,p.c)}<input class="jn" id="jn${i}" data-k="${esc(o.k)}" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="${i<sin.length-1?'next':'done'}" aria-label="Nombre de la persona ${i+1}" placeholder="Nombre" value="${esc(nombreDe(o))}"></div>`).join('')}</div>`:''}${tel.length>1?`<h3>¿Con qué móvil jugáis?</h3><div class="names">${tel.map(o=>`<button data-m="jrep" data-id="${esc(o.id)}" aria-pressed="${J.rep===o.id}" class="${J.rep===o.id?'el':''}">${caraSVG(o.f,p.c)}${o.id===M.id?'Este móvil':'El de '+esc(o.n)}</button>`).join('')}</div>`:''}<p class="fallo" id="mverr" role="alert"></p><div class="manda"><button class="btn big red" id="envia" data-m="jlisto">¡Jugamos juntos!</button></div><button class="btn ghost" data-m="jatras">Volver</button>`,'jt2'+s.map(o=>o.k)+J.rep]}
  return[`<h2>¿Con quién juegas?</h2><p>Toca a una persona o a varias, aunque no tengan móvil. ${REGLA}</p>${Filtro.caja('juntos')}<div class="names gal">${l.map(o=>{const si=J.sel.includes(o.k)&&!o.no;return `<button data-m="jtoca" data-id="${esc(o.k)}" aria-pressed="${si}" class="${si?'el':''}" ${o.no?'disabled':''}>${caraSVG(o.f,o.c||p.c)}<span>${esc(nombreDe(o)||'')}</span>${o.no?`<small>${esc(o.no)}</small>`:o.tel?'<small>Con su móvil</small>':''}</button>`}).join('')}<button data-m="jotra" class="mas"><b aria-hidden="true">+</b><span>Otra persona</span></button></div><p class="fallo" id="mverr" role="alert"></p><div class="manda"><button class="btn big red" data-m="jsigue">${s.length?`Seguir con ${s.length+1}`:'Seguir'}</button></div><button class="btn ghost" data-m="jcierra">Cancelar</button>`,'jt1'+JSON.stringify([l.map(o=>[o.k,o.n,o.no]),J.sel])]}
 function envia(p){
  const s=elegidos(p),nu=s.filter(o=>!o.id).map(o=>({i:o.k,n:nombreDe(o).trim(),f:o.f})),ids=[...new Set(s.filter(o=>o.id).map(o=>o.id))],todos=mvQuienes().map(x=>x.n.toLowerCase());
  for(const [k,m] of nu.entries()){const el=$('jn'+k),v=m.n.toLowerCase();if(!v){mvFalla('Falta un nombre.',el);return}if(todos.includes(v)||nu.some((z,q)=>q<k&&z.n.toLowerCase()===v)){mvFalla('Ya hay alguien que se llama '+m.n+'. Pon otro nombre.',el);return}}
  const rep=M.jt.rep;M.jt=null;A();vibra(30);pide({t:'junta',ids,nu,rep},()=>{const g=miGrupo();return !!g&&!!g.g&&ids.every(i=>i===g.id||!E.js.some(x=>x.id===i))&&nu.every(m=>g.g.some(z=>z.i===m.i))});pintarM()}
 Object.assign(ACM,{
  jabre(){M.jt={paso:1,sel:[],n:{},x:[],rep:M.id};pintarM()},jcierra(){M.jt=null;pintarM()},jatras(){M.jt.paso=1;pintarM()},
  jtoca(b){const k=b.dataset.id,s=M.jt.sel;M.jt.sel=s.includes(k)?s.filter(x=>x!==k):[...s,k];vibra(15);pintarM()},
  jotra(){const J=M.jt;Taller.abre(Retrato.azar(),yo().c,f=>{if(M.jt!==J)return;const k='x'+azar(4);J.x.push({k,f,n:''});J.sel.push(k);pintarM()},E.js.flatMap(p=>[p.f].flat()).concat(Personajes.LISTA.map(x=>x.id)))},
  jsigue(){const p=yo(),s=elegidos(p);if(!s.length){mvFalla('Toca al menos a una persona.');return}if(s.some(o=>!o.id&&!nombreDe(o))||s.some(o=>o.id)){M.jt.paso=2;M.jt.rep=M.id;pintarM()}else envia(p)},
  jrep(b){M.jt.rep=b.dataset.id;vibra(15);pintarM()},jlisto(){envia(yo())},
  jmote(){A();const g=miGrupo();if(g&&!orden)moteM(g)},
  jmoteq(){A();const p=yo(),e=p&&deEq(p);if(!e||orden)return;const suyo=E.mq&&E.mq.includes(p.e)?e.n:'';pideMote({t:'Mote del equipo '+e.n,ahora:suyo,max:MOTEQ,quitar:'Sin mote',vale:n=>!cogido(n,E.js,nomEq(),p.e),pon:n=>{pide({t:'mote',eq:1,n},()=>{const q=yo(),x=q&&deEq(q);return !x||(n?x.n===n:!(E.mq||[]).includes(q.e))});pintarM()}})},
  jsepara(){A();const eran=miGrupo();if(!eran||!eran.g)return;pide({t:'separa'},()=>{const g=miGrupo();return !!g&&!g.g});pintarM()},
  jlleva(){A();vibra(30);pide({t:'lleva'},()=>!!yo());pintarM()}});
 document.addEventListener('input',e=>{if(M&&M.jt&&e.target.classList.contains('jn'))M.jt.n[e.target.dataset.k]=e.target.value});
 return{REGLA,SORPRESA,corta,cogido,quienes,mote,moteEq,filaEq,sorpresa:(js,eq,yo,no)=>sorpresa(n=>!cogido(n,js,eq,yo),no),nombre,y,pon,puede,junta,separa,releva,cambia,oye,late,vuelve,deja,aEquipo,con,usaCara,usaNombre,boton,enFila,completo,panel:panelJ,cierra:()=>{sel=null},miCon,yoSoy,otro,esMio,pintaOtro,bloque,elige,quieto:()=>!!orden}
})();
