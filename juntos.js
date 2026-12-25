/* ================= UN EQUIPO POR DENTRO: varias personas, un jugador, un móvil que contesta =================
   Un equipo es un jugador más de G.j, con su gente en p.g: [{i,n,f,t}] (t: su móvil, si tiene). Quien va solo no tiene p.g.
   Los juegos leen p.n, que ya es el nombre del equipo, y pintan caraSVG(p.f), donde p.f es la lista de caras. Eso se escribe solo en pon().
   El identificador del jugador es el del móvil que contesta. Los otros móviles del equipo van en G.con: {id:{a,ses,visto}}.
   Quien necesite a las personas una a una (votar o dibujar a alguien) usa personas() en la tele y mvQuienes() en el móvil.
   Aquí están los nombres, los motes, el relevo y la entrada; quién va con quién y las pantallas, en equipos.js. */
const Juntos=(()=>{
 const LARGO=24;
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
 const quienes=p=>p&&p.g&&(p.mote||p.mo)&&!(E?0:unMovil())?`<small class="quis">${esc(nombre(p.g,34))}</small>`:'';

 /* ================= TELE ================= */
 const movilVivo=i=>{const x=G.j[i]||G.con[i];return !!x&&vivo(x)};
 /* el único sitio donde se escribe cómo se ve un equipo */
 function pon(p){if(!p.g)return;p.n=p.mote||nombre(p.g,MOTEQ);p.f=p.g.length>1?p.g.map(m=>m.f):p.g[0].f}
 /* quién es quien va solo, con la misma forma que la gente de un equipo */
 const ficha=p=>({i:Personajes.vale(p.f)?p.f:p.xi||(p.xi='x'+azar(4)),n:p.n,f:p.f,t:p.id});
 const mia=p=>p.g&&p.g.find(m=>m.t===p.id);
 const grupoDe=i=>G.j[i]||G.con[i]&&G.j[G.con[i].a];
 const usaCara=(f,no)=>lista().some(p=>p.g?p.g.some(m=>m.f===f&&(!m.t||m.t!==no)):p.id!==no&&p.f===f)||(G.sin||[]).some(m=>m.f===f);
 const usaNombre=n=>lista().some(p=>igual(p.n,n)||(p.g||[]).some(m=>igual(m.n,n)))||(G.sin||[]).some(m=>igual(m.n,n));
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
 /* en cualquier momento. '' lo quita y vuelven los nombres */
 function mote(p,n){
  const v=p.n;if(!p.g)return '';n=corta(n,MOTEQ);if(n&&cogido(n,lista(),nEq(),p.id))return YA;
  if(n){p.mote=n;delete p.nm}else{delete p.mote;p.nm=1}
  pon(p);if(p.n===v)return '';renombra(v,p.n);return trasMote(n?nombre(p.g)+': ahora sois «'+n+'»':p.n+' juegan sin mote')}
 function moteEq(i,n){
  if(!porEquipos()||!(i>=0&&i<G.cfg.eq))return '';const v=EQUIPOS[i].n;n=corta(n,MOTEQ);if(n&&cogido(n,lista(),nEq(),i))return YA;
  G.meq=G.meq||{};if(n)G.meq[i]=n;else delete G.meq[i];if(EQUIPOS[i].n===v)return '';renombra(v,EQUIPOS[i].n);return trasMote('El equipo '+v+' es ahora «'+EQUIPOS[i].n+'»')}
 const abreMote=p=>pideMote({t:'Nombre del equipo',de:completo(p),ahora:p.mote||'',max:MOTEQ,quitar:'Usar nuestros nombres',vale:n=>!cogido(n,lista(),nEq(),p.id),pon:n=>{const x=G.j[p.id]||lista().find(q=>q===p);if(x){const t=mote(x,n);if(t)toast(t)}}});
 const abreMoteEq=i=>pideMote({t:'Mote del equipo '+EQUIPOS[i].n,ahora:(G.meq||{})[i]||'',max:MOTEQ,quitar:'Sin mote',vale:n=>!cogido(n,lista(),nEq(),i),pon:n=>{const t=moteEq(i,n);if(t)toast(t)}});
 /* se va de la sala. Si iba en un equipo, los demás siguen */
 function adios(id){
  const p=grupoDe(id);if(!p||!p.g)return false;const m=p.g.find(m=>m.t===id);if(!m){delete G.con[id];return true}
  Equipos.saca(p,m);Equipos.asienta();return true}
 /* mensajes de los móviles. true: ya está atendido aquí */
 function oye(m){
  const p=G.j[m.id],di=t=>{if(t){toast(t);return}pinta()};let c=G.con[m.id];
  if(m.t==='hola'){
   if(p)return false;const nom=String(m.n||'').trim().slice(0,14);
   if(!c&&!G.fuera[m.id]){
    /* apuntado en la tele sin móvil ni equipo: entra como cualquiera, con su sitio y su cara */
    const es=x=>nom&&igual(x.n,nom)||Personajes.vale(m.f)&&x.f===m.f,z=(G.sin||[]).find(es);if(z){G.sin=G.sin.filter(x=>x!==z);if(!Personajes.vale(m.f))m.f=z.f;return false}
    /* alguien del equipo abre un móvil: si no tenía, el suyo; si lo tenía apagado, este en su lugar */
    for(const q of lista())for(const x of q.g||[])if((nom&&igual(x.n,nom)||!x.t&&es(x))&&!(x.t&&movilVivo(x.t))){
     if(x.t===q.id||Equipos.sinMovil(q)){cambiarId(q.id,m.id);x.t=m.id;q.ses=m.ses;q.visto=Date.now()}else{delete G.con[x.t];x.t=m.id;G.con[m.id]={a:q.id,ses:m.ses,visto:Date.now()}}
     Equipos.asienta();toast(x.n+' ya está en «'+q.n+'»');pinta();return true}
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
  if(m.t==='va'){const t=Equipos.pide(m);if(t)toast(t);else if(t==='')pinta();return true}
  if(m.t==='lleva'){if(c&&releva(c.a,m.id)){Equipos.asienta();toast('Ahora contesta '+nomT(m.id));if(G.fase!=='gira')pintar();panel();emitir()}return true}
  if(m.t==='mote'&&typeof m.n==='string'){const g=grupoDe(m.id);if(g){const t=m.eq?moteEq(g.e,m.n):mote(g,m.n);if(t)toast(t)}return true}
  if(m.t==='foto'){const g=grupoDe(m.id),t=g&&FotoEq.cambia(g,m.f);if(t)toast(t);return true}
  if(m.t==='adios'&&G.fase==='sala'){if(!adios(m.id))return false;pinta();return true}
  if(m.t==='cara'&&m.f!==undefined&&p&&p.g){/* con «a» es de Cara a cara: quién ha ganado */const x=mia(p);if(caraOk(m.f,m.id)&&x&&x.f!==m.f){olvidaFam(x.f,x.n);x.f=m.f;x.i=Personajes.vale(m.f)?m.f:'x'+azar(4);apuntaFam(m.f,x.n);pon(p);Equipos.asienta();if(G.fase==='sala')pintar();else fichas();emitir()}return true}
  return !p&&!!c}
 /* una vez por segundo: si se apaga el móvil que representa, sigue otro del grupo */
 /* quien acaba de volver espera seis segundos: si la que se ha quedado muda es la tele, el que representa saluda enseguida y no se le quita */
 const nomT=i=>((grupoDe(i)||{}).g||[]).find(m=>m.t===i)?.n||'';
 const firme=c=>c&&vivo(c)&&Date.now()-(c.des||0)>6000;
 function late(){lista().forEach(p=>{if(!p.g||vivo(p))return;const o=p.g.find(m=>m.t&&firme(G.con[m.t]));if(o&&releva(p.id,o.t)){Equipos.asienta();toast('Ahora contesta '+o.n);if(!['gira','podio'].includes(G.fase))pintar();emitir()}})}
 /* vuelve un grupo que se había quitado: quien haya cogido entre tanto un personaje suyo se lo queda */
 function vuelve(p){if(!p.g)return;p.g.forEach((m,k)=>{if(Personajes.vale(m.f)&&usaCara(m.f,m.t||0)){m.f=k%8;m.i='x'+azar(4)}});if(p.mote&&cogido(p.mote,lista(),nEq(),p.id))delete p.mote;pon(p)}
 /* turrones de quien iba en un grupo sin móvil y ahora entra por su cuenta */
 function deja(n){const k=n.toLowerCase(),x=(G.deja||{})[k];if(!x||G.fase==='sala')return null;delete G.deja[k];return x}
 const con=()=>Object.fromEntries(Object.entries(G.con).filter(([,c])=>G.j[c.a]||G.fuera[c.a]).map(([i,c])=>[i,{a:c.a,ses:c.ses,on:vivo(c)}]));

 /* ---- panel «Jugadores» de la tele ---- */
 const completo=p=>p.g?y(p.g.map(m=>m.n)):p.n;
 const filaEq=()=>porEquipos()?`<p class="moteq">Mote de cada equipo: ${EQUIPOS.slice(0,G.cfg.eq).map((e,i)=>`<button class="btn sm" style="--b:${e.c};background:${e.c}" data-j="moteq" data-i="${i}" aria-label="Cambiar el mote del equipo ${esc(e.n)}">${esc(e.n)}</button>`).join(' ')}</p>`:'';
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-j]');if(!b||!G||eligiendo)return;A();const {j,id}=b.dataset;
  if(j==='mote'&&G.j[id]&&G.j[id].g)abreMote(G.j[id]);if(j==='moteq')abreMoteEq(+b.dataset.i)});

 /* ================= MÓVIL =================
    M.jt: la pantalla de elegir con quién. orden: lo pedido a la tele, que se repite hasta verlo hecho */
 let orden=null;
 const miCon=()=>E&&E.otros&&!yo()&&E.otros[M.id]||null;
 const miGrupo=()=>{const c=miCon();return yo()||c&&E.js.find(p=>p.id===c.a)||null};
 const yoSoy=p=>p&&p.g&&p.g.find(m=>m.t===M.id)||p;
 const puedeM=()=>!!E&&!!E.jun;
 function pide(o,hecho){orden={o:{...o,id:M.id},hecho,n:0,t:Date.now()};manda()}
 function manda(){
  if(!orden||!E||!redM)return;if(orden.hecho()){orden=null;pintarM();return}
  if(orden.n>4){orden=null;toast('La tele no lo ha podido hacer. Probad otra vez.');pintarM();return}
  if(!redM.vivo()||orden.n&&Date.now()-orden.t<1500)return;orden.n++;orden.t=Date.now();redM.decir(orden.o)}
 setInterval(()=>{if(M&&orden)manda()},500);
 /* llega el estado y este móvil no representa a nadie */
 function otro(){M.nuevo=false;M.sin=0;M.paso='';M.acompana=1;pend=env=null;edita=false;if(!puedeM())M.jt=null;if(M.jt&&M.jt.sola){M.jt=null;M.eligio=1}/* ya tiene equipo: no hace falta preguntarle */const g=miGrupo();if(g&&g.g)M.n=yoSoy(g).n;pintarM();marca()}
 function moteM(p){pideMote({t:'Nombre del equipo',de:y(p.g.map(m=>m.n)),ahora:p.mo||'',max:MOTEQ,quitar:'Usar nuestros nombres',vale:n=>!cogido(n,E.js,nomEq(),p.id),
  pon:n=>{pide({t:'mote',n},()=>{const g=miGrupo();return !g||(n?g.n===n:!g.mo)});pintarM()}})}
 /* la tele manda solo los equipos con gente; los demás, por su nombre de siempre */
 const nomEq=()=>EQUIPOS.map((e,i)=>((E.eq||[]).find(x=>x.i===i)||e).n);
 const deEq=p=>(E.eq||[]).find(x=>x.i===p.e);
 const botonEq=p=>{const e=!E.uno&&deEq(p);return e?`<div class="jun"><button class="btn ghost" data-m="jmoteq" ${orden?'disabled':''}>Mote del equipo «${esc(e.n)}»</button></div>`:''};
 const botonM=(p,ya)=>p.g?`<button class="btn ghost" data-m="jmote" ${ya}>Cambiar el nombre del equipo</button>`+FotoEq.boton(p,ya):'';
 function esMio(p){if(M.acompana){M.acompana=0;vibra([60,40,60]);toast('Ahora contestáis desde este móvil')}if(M.jt&&!puedeM()){M.jt=null;toast('Podréis cambiar de equipo antes del próximo juego')}M.n=yoSoy(p).n}
 const los=g=>g.filter(m=>m.t!==M.id);
 function pintaOtro(){
  const p=miGrupo();if(!p||!p.g){mvMarco('conx','<section class="hoja mov">'+espera('Tu equipo está fuera','Pedid a quien lleva la tele que os readmita.')+'<button class="btn ghost" data-m="sal">Salir</button></section>');return}
  const rep=p.g.find(m=>m.t===p.id)||p.g[0],ya=orden?'disabled':'';mvMarco('con','<section class="hoja mov"><div id="mvcab"></div><div id="mvcuerpo"></div></section>');mvPon('mvcab',cabM(p));
  if(M.jt){mvPon('mvcuerpo',...Equipos.movil(p));return}
  if(Pulsador.mueve()){mvPon('mvcuerpo',...Pulsador.movil());return}/* los de reserva también pulsan */
  if(E.va&&Varios.otro(p)){mvPon('mvcuerpo',Varios.otro(p));return}
  mvPon('mvcuerpo',`${FotoEq.img(p,'gr')}<div class="espera corta"><h2>Vas en «${esc(p.n)}»</h2><p>Contesta el móvil de <b>${esc(rep.n)}</b>.</p></div>${mvOrla(p,p.g,rep.i)}<button class="btn big red" data-m="jlleva" ${ya}>Contestar desde este móvil</button>${botonM(p,ya)}${Equipos.boton(ya)}${E.fase==='sala'?'<button class="btn ghost" data-m="sal">Salir de la sala</button>':''}`)}
 Object.assign(ACM,{
  jmote(){A();const g=miGrupo();if(g&&!orden)moteM(g)},
  jmoteq(){A();const p=yo(),e=p&&deEq(p);if(!e||orden)return;const suyo=E.mq&&E.mq.includes(p.e)?e.n:'';pideMote({t:'Mote del equipo '+e.n,ahora:suyo,max:MOTEQ,quitar:'Sin mote',vale:n=>!cogido(n,E.js,nomEq(),p.e),pon:n=>{pide({t:'mote',eq:1,n},()=>{const q=yo(),x=q&&deEq(q);return !x||(n?x.n===n:!(E.mq||[]).includes(q.e))});pintarM()}})},
  jlleva(){A();vibra(30);pide({t:'lleva'},()=>!!yo());pintarM()}});
 return{SORPRESA,MOTEQ,corta,cogido,quienes,mote,moteEq,filaEq,sorpresa:(js,eq,yo,no)=>sorpresa(n=>!cogido(n,js,eq,yo),no),nombre,y,pon,ficha,grupoDe,releva,cambia,oye,late,vuelve,deja,con,usaCara,usaNombre,abreMote,completo,cierra:()=>{},
  /* las pruebas y quien quiera juntar por código: devuelven por qué no, o '' */junta:(...a)=>Equipos.junta(...a),separa:(...a)=>Equipos.separa(...a),puede:()=>Equipos.puede(),miCon,miGrupo,yoSoy,otro,esMio,pintaOtro,pide,botonEq,quieto:()=>!!orden}
})();
