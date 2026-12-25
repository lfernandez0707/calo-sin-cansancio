/* ================= EQUIPOS: la única manera de juntarse. Un equipo es gente y uno o varios móviles =================
   El recorrido y las reglas, en docs/equipos.md. Un equipo es un jugador de G.j con p.g (juntos.js); quien va solo no tiene p.g.
   Aquí: mover a la gente, la pantalla «¿Quién juega con quién?» de la tele y la del móvil.
   asienta() es el único sitio que escribe lo que leen los juegos: G.cfg.eq (0 sin equipos, 1 con alguno), p.m, p.cp y p.listo.
   A cada persona se la nombra por su i (@n o x…), que no cambia al coger otro móvil. */
const Equipos=(()=>{
 const CABEN=12,ISLA=4,tope=()=>Math.max(16,Personajes.LISTA.length);
 const gente=p=>p.g||[Juntos.ficha(p)],sinMovil=p=>!!p.g&&!p.g.some(m=>m.t===p.id);
 const movilVivo=t=>{const x=G.j[t]||G.con[t];return !!x&&vivo(x)};
 /* solo en la sala y entre juegos: a media ronda hay respuestas, turnos y papeles repartidos */
 function puede(){
  if(!G||eligiendo||G.prueba)return false;const s=Isla.va()&&G.isla;if(!s)return['sala','ruleta','cartel','tabla'].includes(G.fase);
  return !s.mini&&(G.fase==='cartel'||G.fase==='isla'&&['mapa','orden','turno'].includes(s.paso))}

 /* ================= LO QUE LEEN LOS JUEGOS ================= */
 function asienta(){
  if(G)FotoEq.asigna();if(!G||porEquipos())return;const eq=lista().some(p=>p.g)?1:0;
  if(eq!==G.cfg.eq){if(puede()||G.fase==='sala'){G.cfg.eq=eq;G.eqp=0}else G.eqp=1}/* a media ronda se espera: cambiaría las reglas del juego */
  lista().forEach(p=>{if(G.cfg.eq!==1){delete p.m;delete p.cp;delete p.listo;return}
   const g=gente(p);p.m=g.map(({i,n,f})=>({i,n,f}));p.cp=(g.find(m=>m.t===p.id)||g[0]).i;p.listo=true})}
 /* cada segundo, desde latido() */
 function late(){
  if(G)FotoEq.asigna();if(!puede()||porEquipos())return;if(G.eqp)asienta();
  /* en la isla, quien entró con las cuatro fichas puestas pasa a un equipo */
  const s=Isla.va()&&G.isla;if(s)for(const p of lista())if(lista().length>ISLA&&!s.f.some(f=>f.id===p.id)){const q=lista().filter(x=>s.f.some(f=>f.id===x.id)).sort((a,b)=>gente(a).length-gente(b).length)[0];if(q&&!p.g){const n=p.n;haz(()=>mover([Juntos.ficha(p).i],q.id));toast(n+' entra en «'+q.n+'»');cambio()}}}

 /* ================= MOVER A LA GENTE ================= */
 function busca(i){for(const p of lista()){const m=gente(p).find(m=>m.i===i);if(m)return{p,m}}const m=(G.sin||[]).find(m=>m.i===i);return m?{p:null,m}:null}
 const quitaDe=id=>{delete G.j[id];delete G.resp[id];G.orden=G.orden.filter(i=>i!==id)};
 /* saca a alguien de su jugador y devuelve la sesión de su móvil. Si contestaba, sigue otro; si era el último, el jugador desaparece */
 function saca(p,m){
  let tel=null;
  if(m.t&&m.t===p.id){
   tel={ses:p.ses,visto:p.visto};const v=p.id,c=(p.g||[]).filter(x=>x.t&&x.t!==v),o=c.find(x=>movilVivo(x.t))||c[0];
   if(o){Juntos.releva(v,o.t);delete G.con[v]}
   else if(p.g&&p.g.length>1){cambiarId(v,azar(8));m.t=v;p.ses='';p.visto=0}
   else{const n='fin'+azar(4);cambiarId(v,n);quitaDe(n);m.t=v;return tel}}
  else if(m.t){const c=G.con[m.t]||{};tel={ses:c.ses,visto:c.visto||0};delete G.con[m.t]}
  p.g=p.g.filter(x=>x!==m);if(p.g.length)Juntos.pon(p);else quitaDe(p.id);return tel}
 const color=()=>{const u=lista().map(x=>x.c);return COLORES.find(c=>!u.includes(c))||COLORES[G.orden.length%COLORES.length]};
 /* jugador nuevo para alguien que sale de un equipo: con los turrones que tenía ese equipo */
 function crea(m,tel,de){
  const id=m.t||azar(8),x=de||{},p=G.j[id]={id,n:m.n,f:m.f,c:color(),s:x.s||0,gan:x.gan||0,racha:0,e:x.e||0,ses:(tel||{}).ses,visto:(tel||{}).visto||0};if(!Personajes.vale(m.f))p.xi=m.i;
  const k=de?G.orden.indexOf(de.id):-1;G.orden.splice(k<0?G.orden.length:k+1,0,id);if(de&&G.ant&&G.ant[de.id])G.ant[id]={...G.ant[de.id]};nivelar(id);return p}
 /* todo equipo tiene nombre desde el principio; se cambia o se quita cuando quieran */
 function bautiza(p){if(!p.mote&&!p.nm)p.mote=Juntos.sorpresa(lista(),EQUIPOS.map(e=>e.n),p.id);Juntos.pon(p)}
 const abre=p=>{if(!p.g){p.g=gente(p);bautiza(p)}return p};
 /* un equipo de uno vuelve a ser alguien que va solo */
 function suelto(p){const m=p.g[0];p.n=m.n;p.f=m.f;if(!Personajes.vale(m.f))p.xi=m.i;['g','mote','nm'].forEach(k=>delete p[k])}
 function mete(q,m,tel){
  abre(q);const v=q.id,falta=sinMovil(q);q.g.push(m);
  if(m.t){if(falta){cambiarId(v,m.t);q.ses=tel.ses;q.visto=tel.visto}else G.con[m.t]={a:q.id,ses:tel.ses,visto:tel.visto}}bautiza(q)}
 /* is: a quién · a: el equipo, 'nuevo', 'solo' o 'fuera' (deja la partida). Devuelve por qué no, o '' */
 function mover(is,a){
  const q=G.j[a];let nuevo=null;if(!q&&!['nuevo','solo','fuera'].includes(a))return 'Ese equipo ya no está';
  for(const i of is){
   const x=busca(i);if(!x)continue;const {p,m}=x;
   if(q){if(p===q)continue;if(gente(q).length>=CABEN)return `Caben ${CABEN} por equipo`}
   if(a==='solo'&&(!p||!p.g))continue;
   if((a==='solo'&&m.t||a==='nuevo'&&!nuevo)&&p&&gente(p).length===1){if(a==='solo')suelto(p);else nuevo=abre(p);continue}
   let tel=null;if(p)tel=saca(p,m);else G.sin=G.sin.filter(z=>z!==m);const de=p&&{id:p.id,s:p.s,gan:p.gan,e:p.e};
   if(q||nuevo)mete(q||nuevo,m,tel);
   else if(a==='nuevo'){nuevo=crea(m,tel,de);nuevo.g=[m];bautiza(nuevo)}
   else if(a==='solo'){if(m.t)crea(m,tel,de);else G.sin.push(m)}
   else if(m.t){crea(m,tel,de);quitar(m.t)}}
  return ''}
 /* antes de cada cambio se guarda la partida entera. Vale mientras no empiece otro juego */
 let hist=[];const llave=()=>G.codigo+G.fase+G.k+(Isla.va()?G.isla.num:'');
 const NO=['v','codigo','fuera','cfg','cap'];
 function vuelca(t){const g=JSON.parse(t);Object.keys(G).forEach(k=>{if(!NO.includes(k)&&!(k in g))delete G[k]});Object.keys(g).forEach(k=>{if(!NO.includes(k))G[k]=g[k]})}
 function haz(f){
  if(!puede())return 'Podréis cambiar los equipos antes del próximo juego';
  if(porEquipos())G.cfg.eq=0;/* una partida guardada con la forma antigua */
  const era=JSON.stringify(G),n=lista().length,r=f(),l=lista(),mal=r||(l.length>tope()?`Caben ${tope()} equipos como mucho`:G.fase!=='sala'&&l.length<2?'Tiene que quedar alguien contra quien jugar':Isla.va()&&l.length>ISLA&&l.length>n?'En la isla caben cuatro equipos':'');
  if(mal){vuelca(era);return mal}
  if(hist.length&&hist.at(-1).k!==llave())hist=[];hist.push({k:llave(),t:era});if(hist.length>30)hist.shift();asienta();return ''}
 const hayVuelta=()=>!!hist.length&&hist.at(-1).k===llave()&&puede();
 function deshaz(){
  if(!hayVuelta())return;
  /* los móviles siguen como están ahora, y quien haya entrado entre tanto se queda */
  const ahora=lista().flatMap(p=>gente(p).filter(m=>m.t).map(m=>({m:{...m},x:m.t===p.id?p:G.con[m.t]||{},de:p})));vuelca(hist.pop().t);
  ahora.forEach(({m,x,de})=>{const v=G.j[m.t]||G.con[m.t];if(v){v.ses=x.ses;v.visto=x.visto;delete G.fuera[m.t];return}
   const z=busca(m.i),tel={ses:x.ses,visto:x.visto};if(z&&!z.p)G.sin=G.sin.filter(y=>y!==z.m);if(!z||!z.p){crea(m,tel,{id:'',s:de.s,gan:de.gan});return}
   if(sinMovil(z.p)){cambiarId(z.p.id,m.t);Object.assign(z.p,tel)}else{delete G.con[z.m.t];G.con[m.t]={a:z.p.id,...tel}}z.m.t=m.t});
  asienta()}
 const olvida=()=>{hist=[]};
 const baraja=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 /* primero se reparten los móviles y luego el resto, para que ningún equipo se quede sin contestar */
 function azarEn(n){
  const tenia={};lista().forEach(p=>gente(p).forEach(m=>tenia[m.i]={s:p.s||0,gan:p.gan||0}));
  lista().slice().forEach(p=>{if(p.g)p.g.filter(m=>m.t!==p.id).forEach(m=>{const de={id:p.id,s:p.s,gan:p.gan},t=saca(p,m);if(m.t)crea(m,t,de);else G.sin.push(m)})});
  const enIsla=p=>Isla.va()&&G.isla.f.some(f=>f.id===p.id)?0:1,l=baraja(lista()).sort((a,b)=>enIsla(a)-enIsla(b)||(vivo(b)?1:0)-(vivo(a)?1:0));
  if(l.length<n)return `Para ${n} equipos hacen falta ${n} móviles, y hay ${l.length}`;
  const eqs=l.slice(0,n).map(abre),menos=()=>baraja(eqs).sort((a,b)=>a.g.length-b.g.length)[0];
  l.slice(n).forEach(p=>{const m=gente(p)[0],t=saca(p,m);mete(menos(),m,t)});baraja(G.sin).forEach(m=>mete(menos(),m));G.sin=[];
  if(eqs.some(p=>p.g.length>CABEN))return `Caben ${CABEN} por equipo: haced más equipos`;
  eqs.forEach(p=>{const x=p.g.map(m=>tenia[m.i]).filter(Boolean),d=k=>x.length?Math.round(x.reduce((a,o)=>a+o[k],0)/x.length):0;p.s=d('s');p.gan=d('gan');p.racha=0});return ''}
 /* a cada uno, al equipo con menos gente; si hay varios, a suertes. Nadie más se mueve */
 function suerte(is){
  if(!lista().some(p=>p.g))return 'Primero haced algún equipo';
  for(const i of baraja(is)){const x=busca(i);if(!x)continue;const l=baraja(lista().filter(p=>p.g&&p!==x.p&&p.g.length<CABEN)).sort((a,b)=>a.g.length-b.g.length);if(!l.length)return 'No hay otro equipo con sitio';const r=mover([i],l[0].id);if(r)return r}
  return ''}
 const sinEq=()=>[...lista().filter(p=>!p.g).map(p=>Juntos.ficha(p).i),...(G.sin||[]).map(m=>m.i)];
 const todosSolos=()=>{lista().slice().forEach(p=>{if(p.g)mover(p.g.slice().sort((a,b)=>(a.t===p.id)-(b.t===p.id)).map(m=>m.i),'solo')});return ''};
 /* apunta a quien no tiene móvil: queda «Sin equipo» hasta que lo pongan en uno */
 function apunta(l){(l||[]).forEach(m=>{const n=String(m&&m.n||'').trim().slice(0,14);if(!n||!/^[@x][0-9a-f]{1,12}$/.test(m.i)||(m.i[0]==='@'?m.f!==m.i||!Personajes.vale(m.f):!Retrato.vale(m.f))||busca(m.i)||Juntos.usaCara(m.f)||Juntos.usaNombre(n))return;G.sin.push({i:m.i,n,f:m.f,t:''});apuntaFam(m.f,n)});return ''}
 /* para juntar y separar por código: ids de jugadores, gente sin móvil y el móvil que contesta */
 function junta(ids,nu,rep){
  return haz(()=>{const js=[...new Set(ids)].map(i=>G.j[i]).filter(Boolean),q=js.find(p=>p.id===rep)||js[0];if(!q)return 'No encuentro a esos jugadores';
   const antes=G.sin.length;apunta(nu);const mas=G.sin.slice(antes);if(js.length<2&&!mas.length)return 'Elegid al menos a dos personas';
   const pos=Math.min(...js.map(p=>G.orden.indexOf(p.id))),r=mover([...js.filter(p=>p!==q).flatMap(p=>gente(p).map(m=>m.i)),...mas.map(m=>m.i)],q.id);G.orden=G.orden.filter(i=>i!==q.id);G.orden.splice(pos,0,q.id);if(rep&&q.id!==rep)Juntos.releva(q.id,rep);return r})}
 function separa(p,quien){if(!p||!p.g)return '';return haz(()=>quien&&quien!==p.id?mover(p.g.filter(m=>m.t===quien).map(m=>m.i),'solo'):mover([...p.g.filter(m=>m.t!==p.id),...p.g.filter(m=>m.t===p.id)].map(m=>m.i),'solo'))}
 /* lo pide un móvil: {t:'va',a:el equipo, 'nuevo', 'solo' o 'azar', n:el nombre del equipo, por si ha cambiado de móvil} */
 const hechas={};/* la última orden de cada móvil: la repite hasta ver el resultado, y solo vale una vez */
 function pide(m){
  if(m.r&&hechas[m.id]===m.r)return null;
  const p=Juntos.grupoDe(m.id);if(!p||typeof m.a!=='string')return null;const x=gente(p).find(z=>z.t===m.id);if(!x)return null;
  if(m.a==='nuevo'&&p.g&&p.g.length===1||m.a==='solo'&&!p.g)return null;/* repetido: ya está hecho */
  if(m.a==='azar'){const r=haz(()=>suerte([x.i]));if(m.r)hechas[m.id]=m.r;if(!r){ding();toast('A suertes: '+x.n+' va con «'+Juntos.grupoDe(m.id).n+'»')}return r}
  const q=['nuevo','solo'].includes(m.a)?null:G.j[m.a]&&G.j[m.a].g?G.j[m.a]:lista().find(z=>z.g&&z.n===m.n);if(!['nuevo','solo'].includes(m.a)&&!q)return 'Ese equipo ya no está';if(q===p)return null;
  const r=haz(()=>mover([x.i],q?q.id:m.a));if(m.r)hechas[m.id]=m.r;if(!r){ding();const y=Juntos.grupoDe(m.id);if(q||m.a==='nuevo')toast(x.n+(q?' entra en «':' hace el equipo «')+y.n+'»')}return r}

 /* ================= TELE: «¿Quién juega con quién?» ================= */
 let sel=[],vacias=0,vista='',arr=null,firma='';
 const TEL='<svg class="qtel" viewBox="0 0 20 30" role="img" aria-label="Con móvil"><rect x="2" y="2" width="16" height="26" rx="4" fill="#fff6dc" stroke="#1b120c" stroke-width="3"/><path d="M8 23h4" stroke="#1b120c" stroke-width="3" stroke-linecap="round"/></svg>';
 const abierta=()=>{const d=$('equip');return !!d&&d.open};
 const cambio=()=>{if(G.fase!=='gira')pintar();panel();emitir();pinta()};
 const chapa=(m,p)=>`<button class="qp ${sel.includes(m.i)?'el':''} ${m.t&&!movilVivo(m.t)?'off':''}" data-q="p" data-i="${esc(m.i)}" aria-pressed="${sel.includes(m.i)}">${caraSVG(m.f,p?p.c:'#574a37')}<b>${esc(m.n)}</b>${m.t?TEL:''}</button>`;
 const quienContesta=p=>{const m=p.g.find(m=>m.t===p.id),n=p.g.filter(m=>m.t).length;return !m?'<em>Falta un móvil</em>':`Contesta ${esc(m.n)}${n>1?` · ${n} móviles`:''}`};
 const tarjeta=p=>`<article class="qe ${sinMovil(p)?'falta':''}" data-eq="${esc(p.id)}" style="--c:${p.c}"><header><button class="bfe" data-foto="${esc(p.id)}" aria-label="Cambiar la foto del equipo" title="Cambiar la foto">${FotoEq.img(p)}</button><button data-q="mote" data-id="${esc(p.id)}" title="Cambiar el nombre">${esc(p.n)}</button><small>${quienContesta(p)}</small></header><div class="qg">${p.g.map(m=>chapa(m,p)).join('')}</div>${sel.length&&!p.g.every(m=>sel.includes(m.i))?`<button class="btn sm red qa" data-q="aqui" data-id="${esc(p.id)}">Aquí</button>`:''}</article>`;
 const hueco=()=>`<article class="qe qvac" data-eq="nuevo"><header><b>Equipo nuevo</b></header><p>${sel.length?'':'Tocad a alguien y ponedlo aquí'}</p>${sel.length?'<button class="btn sm red qa" data-q="aqui" data-id="nuevo">Aquí</button>':''}</article>`;
 function principal(){
  const l=lista(),eq=l.filter(p=>p.g),solos=l.filter(p=>!p.g),sin=G.sin||[],k0=eq.length+vacias,n=Math.max(2,k0+(k0>2&&k0%2&&!(Isla.on()&&k0>=ISLA)?1:0)),/* siempre hay un hueco a mano si queda sitio */tel=l.reduce((a,p)=>a+(p.g?p.g.filter(m=>m.t).length:1),0),max=Math.min(Isla.on()?ISLA:8,tel);
  const uno=sel.length===1&&busca(sel[0]),nom=sel.map(i=>busca(i)).filter(Boolean).map(x=>x.m.n),quien=nom.length>3?nom.length+' personas':Juntos.y(nom);
  return`<header class="qh"><h2 id="qtit">¿Quién juega con quién?</h2><p>${sel.length?`<b>${esc(quien)}</b>: tocad el equipo donde va.`:'Tocad a alguien y luego su equipo, o arrastradlo. Un equipo puede compartir un solo móvil.'}</p><button class="btn sm ghost" data-q="deshaz" ${hayVuelta()?'':'disabled'}>Deshacer</button></header>
  <div class="qm" style="--b:${(k=>k?k<5?23:k<9?29:41:17)(solos.length+sin.length)}%"><div class="qes" style="--n:${n<=4?n<=2?n:2:n<=6?3:4};--f:${n<=2?1:n<=8?2:Math.ceil(n/4)}">${eq.map(tarjeta).join('')}${Array.from({length:n-eq.length},hueco).join('')}</div>
  <aside class="qs" data-eq="solo"><h3>Sin equipo</h3><p>${solos.length?'Con móvil, juegan por su cuenta.':sin.length?'':'Todos tienen equipo.'}${sin.length?' Sin móvil, <b>necesitan un equipo</b>.':''}</p><div class="qg">${solos.map(p=>chapa(Juntos.ficha(p),p)).join('')}${sin.map(m=>chapa(m)).join('')}</div>${sel.some(i=>{const x=busca(i);return x&&x.p&&x.p.g})?'<button class="btn sm red qa" data-q="aqui" data-id="solo">Sin equipo</button>':''}${!sel.length&&eq.length&&solos.length+sin.length?'<button class="btn sm teal qa" data-q="reparte">Repartir al azar</button>':''}<button class="btn sm" data-q="apunta">Apuntar a gente sin móvil</button></aside></div>
  <footer class="qf">${sel.length?`${eq.length?'<button class="btn sm teal" data-q="suerte">Al azar</button>':''}${uno&&uno.p&&uno.m.t&&uno.p.g&&uno.m.t!==uno.p.id?'<button class="btn sm" data-q="lleva">Que conteste su móvil</button>':''}<button class="btn sm ghost" data-q="quita">Quitar de la partida</button><button class="btn sm ghost" data-q="nada">Soltar</button>`
   :`<span class="qz">Al azar en ${[2,3,4,5,6,7,8].filter(k=>k<=Math.max(2,max)).map(k=>`<button class="btn sm teal" data-q="azar" data-n="${k}" ${k>max?'disabled title="Hacen falta más móviles"':''} aria-label="Repartir al azar en ${k} equipos">${k}</button>`).join('')}</span><button class="btn sm ghost" data-q="nuevo">Equipo nuevo</button><button class="btn sm ghost" data-q="solos" ${eq.length?'':'disabled'}>Cada uno por su cuenta</button>`}<button class="btn red" data-q="fin">Listo</button></footer>`}
 /* la familia que falta: se toca y queda apuntada; otra vez, y se quita */
 function lista2(){
  const esta=i=>busca(i),otros=lista().flatMap(gente).concat(G.sin).filter(m=>m.i[0]!=='@'&&!m.t);
  return`<header class="qh"><h2 id="qtit">¿Quién juega sin móvil?</h2><p>Tocad a quien vaya a jugar. Luego lo ponéis en un equipo.</p></header>
  <div class="qfam">${Personajes.LISTA.map(({id})=>{const x=esta(id),n=x?x.m.n:familia()[id]||'';return`<button class="qp ${x?'el':''}" data-q="fam" data-i="${id}" aria-pressed="${!!x}" ${x&&x.m.t?'disabled':''}>${Personajes.svg(id)}<b>${esc(n)}</b>${x&&x.m.t?TEL:''}</button>`}).join('')}${otros.map(m=>`<button class="qp el" data-q="fam" data-i="${esc(m.i)}" aria-pressed="true">${caraSVG(m.f)}<b>${esc(m.n)}</b></button>`).join('')}</div>
  <footer class="qf"><label for="qotra">Otra persona</label><input id="qotra" maxlength="14" autocomplete="off" placeholder="Su nombre"><button class="btn sm" data-q="otra">Apuntar</button><button class="btn red" data-q="vuelve">Hecho</button></footer>`}
 function pinta(ya){
  const d=$('equip');if(!d||!d.open||arr)return;if(!puede()){d.close();return}
  sel=sel.filter(busca);const h=vista==='apunta'?lista2():principal();if(!ya&&h===firma)return;firma=h;
  const a=document.activeElement,k=d.contains(a)&&(a.id?'#'+a.id:a.dataset.q?`[data-q="${a.dataset.q}"]`+['i','id','n'].filter(c=>a.dataset[c]).map(c=>`[data-${c}="${CSS.escape(a.dataset[c])}"]`).join(''):''),v=$('qotra')&&$('qotra').value;
  d.innerHTML=h;if(v&&$('qotra'))$('qotra').value=v;const n=k&&d.querySelector(k);if(n)n.focus({preventScroll:true});cabe()}
 /* las caras, tan grandes como quepan todas */
 function cabe(){const d=$('equip');if(!d)return;for(const c of d.querySelectorAll('.qg,.qfam')){let z=c.matches('.qfam')?1.7:1.9;c.style.setProperty('--z',z);while(z>.45&&(c.scrollHeight>c.clientHeight+1||c.scrollWidth>c.clientWidth+1)){z-=.08;c.style.setProperty('--z',z.toFixed(2))}}}
 function abrirla(){
  if(!puede()){toast('Podréis cambiar los equipos antes del próximo juego');return}
  let d=$('equip');if(!d){d=document.createElement('dialog');d.id='equip';d.setAttribute('aria-labelledby','qtit');document.body.append(d);d.addEventListener('close',cerrada);d.addEventListener('pointerdown',coge)}
  const o=$('pand');if(o&&o.open)o.close();sel=[];vacias=0;vista='';firma='';if(!d.open)d.showModal();pinta(1)}
 function cerrada(){arr=null;sel=[];if(!G)return;if(Isla.va())Isla.sigue();else if(G.fase!=='gira')pintar();emitir()}
 const trae=r=>{if(r)toast(r);else{tick();sel=[]}cambio()};
 const pon=(is,a)=>{trae(haz(()=>mover(is,a)));if(a==='nuevo'&&vacias)vacias--;pinta()};
 function toca(b){
  const {q,i,id,n}=b.dataset;
  if(q==='p'){sel=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i];tick()}
  if(q==='aqui'){pon(sel.slice(),id);return}
  if(q==='mote'&&G.j[id]){Juntos.abreMote(G.j[id]);return}
  if(q==='nuevo')vacias++;if(q==='nada')sel=[];
  if(q==='azar'){vacias=0;trae(haz(()=>azarEn(+n)));return}
  if(q==='suerte'){const l=sel.slice(),r=haz(()=>suerte(l));trae(r);if(!r&&l.length===1&&busca(l[0]).p)toast('A suertes: '+busca(l[0]).m.n+' va con «'+busca(l[0]).p.n+'»');return}
  if(q==='reparte'){trae(haz(()=>suerte(sinEq())));return}
  if(q==='solos'){vacias=0;trae(haz(todosSolos));return}
  if(q==='deshaz'){deshaz();trae('');return}
  if(q==='quita'){pon(sel.slice(),'fuera');return}
  if(q==='lleva'){const x=busca(sel[0]);if(x&&x.p&&G.con[x.m.t]){haz(()=>{Juntos.releva(x.p.id,x.m.t);return ''});trae('')}return}
  if(q==='apunta'){vista='apunta';sel=[]}if(q==='vuelve')vista='';
  if(q==='fam'){const x=busca(i);if(!x)haz(()=>apunta([{i,n:familia()[i]||'Invitado '+i.slice(1),f:i}]));else if(!x.m.t)haz(()=>mover([i],'fuera'));cambio();return}
  if(q==='otra'){const e=$('qotra'),v=e.value.trim();if(!v){e.focus();return}if(Juntos.usaNombre(v)){toast('Ya hay alguien que se llama así');return}haz(()=>apunta([{i:'x'+azar(4),n:v,f:Retrato.azar()}]));e.value='';cambio();const z=$('qotra');if(z)z.focus();return}
  if(q==='fin'){$('equip').close();return}
  pinta()}
 /* arrastrar: con el ratón o con el dedo. Mientras dura no se repinta; al soltar fuera de un equipo no pasa nada */
 let falta='',hecho='';
 function coge(e){
  const b=e.target.closest('[data-q=p]');if(!b||e.button||arr)return;const i=b.dataset.i;arr={i,x:e.clientX,y:e.clientY,va:false,p:e.pointerId};
  const quita=()=>{removeEventListener('pointermove',mueve);removeEventListener('pointerup',suelta1);removeEventListener('pointercancel',deja);document.querySelectorAll('.qe.sobre,.qs.sobre').forEach(x=>x.classList.remove('sobre'));if(arr&&arr.f)arr.f.remove()};
  const sitio=ev=>{const x=document.elementFromPoint(ev.clientX,ev.clientY);return x&&x.closest('[data-eq]')};
  const mueve=ev=>{if(!arr||ev.pointerId!==arr.p)return;if(!arr.va){if(Math.hypot(ev.clientX-arr.x,ev.clientY-arr.y)<9)return;arr.va=true;const r=b.getBoundingClientRect(),f=b.cloneNode(true);f.removeAttribute('data-q');f.className='qp qvuela';f.style.cssText=`width:${r.width}px;height:${r.height}px;font-size:${getComputedStyle(b).fontSize}`;f.style.setProperty('--z',getComputedStyle(b).getPropertyValue('--z'));$('equip').append(f);arr.f=f;arr.d=[arr.x-r.left,arr.y-r.top];arr.l=sel.includes(i)?sel.slice():[i];if(arr.l.length>1)f.insertAdjacentHTML('beforeend',`<i>+${arr.l.length-1}</i>`)}
   ev.preventDefault();arr.f.style.transform=`translate(${ev.clientX-arr.d[0]}px,${ev.clientY-arr.d[1]}px)`;const s=sitio(ev);document.querySelectorAll('.qe,.qs').forEach(x=>x.classList.toggle('sobre',x===s))};
  const suelta1=ev=>{if(!arr||ev.pointerId!==arr.p)return;const va=arr.va,l=arr.l,s=va&&sitio(ev);quita();arr=null;if(!va){/* tras arrastrar con el dedo, el navegador a veces se come el clic del toque siguiente */if(ev.pointerType==='touch'){falta=i;setTimeout(()=>{if(falta===i&&b.isConnected){falta='';hecho=i;setTimeout(()=>hecho='',500);toca(b)}},120)}return}const no=x=>{x.stopPropagation();x.preventDefault()};addEventListener('click',no,true);setTimeout(()=>removeEventListener('click',no,true),60);/* soltar no es tocar */if(s)pon(l,s.dataset.eq);else pinta(1)};
  const deja=()=>{quita();arr=null;pinta(1)};
  addEventListener('pointermove',mueve,{passive:false});addEventListener('pointerup',suelta1);addEventListener('pointercancel',deja)}
 document.addEventListener('click',e=>{
  if(!G||eligiendo)return;const b=e.target.closest('[data-q]');if(b){A();if(b.dataset.q==='p'){falta='';if(hecho===b.dataset.i){hecho='';return}}toca(b);return}
  if(e.target.closest('[data-t=equipos]')){A();abrirla();return}
  /* con alguien elegido, vale tocar en cualquier parte de la tarjeta */
  const c=sel.length&&e.target.closest('#equip [data-eq]');if(c){A();pon(sel.slice(),c.dataset.eq)}});
 document.addEventListener('keydown',e=>{if(e.target.id==='qotra'){e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();toca(document.querySelector('[data-q=otra]'))}}});
 addEventListener('resize',()=>abierta()&&cabe());

 /* ---- la sala: los equipos a la vista ---- */
 const faltas=()=>lista().filter(sinMovil);
 function mesa(){
  const l=lista(),eq=l.filter(p=>p.g),so=l.filter(p=>!p.g),n=eq.length;
  return`<div class="qmesa ${n>6?'dos tres':n+(so.length?1:0)>3?'dos':''}" data-t="equipos">${eq.map(p=>`<div class="qme ${vivo(p)?'':'off'}" style="--c:${p.c}"><h3>${FotoEq.img(p)}${esc(p.n)}</h3><div>${p.g.slice(0,CABEN).map(m=>`<span>${caraSVG(m.f,p.c)}<b>${esc(m.n)}</b></span>`).join('')}</div>${sinMovil(p)?'<em>Falta un móvil</em>':''}</div>`).join('')}${so.length?`<div class="qme solos"><h3>${n?'Por su cuenta':'Cada uno por su cuenta'}</h3><div>${so.map(p=>`<span>${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b></span>`).join('')}</div></div>`:''}</div>`}
 /* lo que va al pie de la sala. '' si no hay nada que avisar */
 function aviso(){const f=faltas(),s=G.sin||[];return f.length?`A ${esc(Juntos.y(f.map(p=>'«'+p.n+'»')))} le${f.length>1?'s':''} falta un móvil.`:s.length?`${esc(s.length>3?s.length+' personas':Juntos.y(s.map(m=>m.n)))} sin móvil y sin equipo: así no juega${s.length>1?'n':''}.`:''}

 /* ================= MÓVIL: entrar en un equipo, crearlo o ir solo =================
    M.jt: la pantalla está abierta. Sale sola la primera vez si en la tele hay equipos */
 const claveSolo=()=>'solo-'+M.codigo;
 function pregunta(p){if(!M.jt&&E.jun&&!p.g&&!Juntos.quieto()&&(E.pe||E.js.some(x=>x.g))&&!M.eligio&&!memo(claveSolo()))M.jt={sola:1};if(M.jt&&M.jt.sola&&p.g){M.jt=null;M.eligio=1}}
 const boton=ya=>E.jun?`<button class="btn ghost" data-m="qabre" ${ya||''}>${E.fase==='sala'?'Cambiar de equipo':'Equipos'}</button>`:'';
 function movil(p){
  const eq=E.js.filter(x=>x.g),ya=Juntos.quieto()?'disabled':'',mio=p.g;
  return[`<h2>¿En qué equipo vas?</h2>${ya?'<p class="yendo">Un momento…</p>':''}<div class="qml">${eq.map(x=>{const si=x.id===p.id;return`<div class="qmt ${si?'mio':''}" style="--c:${x.c}"><h3>${FotoEq.img(x)}${esc(x.n)}</h3><div class="qmc">${x.g.map(m=>`<span>${caraSVG(m.f,x.c)}<small>${esc(m.n)}</small></span>`).join('')}</div>${si?'<p>Es tu equipo</p>':`<button class="btn red" data-m="qva" data-a="${esc(x.id)}" data-n="${esc(x.n)}" ${ya}>Entrar en este</button>`}</div>`}).join('')||'<p>Todavía no hay equipos. Crea uno y los demás podrán entrar.</p>'}</div>${eq.some(x=>x.id!==p.id)||!eq.length?`<button class="btn big red" data-m="qva" data-a="azar" ${ya}>Al azar</button>`:''}${mio&&mio.length===1?'':`<button class="btn big" data-m="qva" data-a="nuevo" ${ya}>Crear equipo</button>`}<button class="btn big ghost" data-m="qva" data-a="solo" ${ya}>Voy solo</button>${M.jt&&M.jt.sola?'':'<button class="btn ghost" data-m="qcierra">Volver</button>'}`,'arma'+ya+JSON.stringify(eq.map(x=>[x.id,x.n,x.g.map(m=>m.n+m.f)]))+p.id+!!mio]}
 /* entre juegos: en la sala, quién va contigo; después, un solo botón */
 function bloque(p){
  if(!E.jun)return '';const ya=Juntos.quieto()?'disabled':'';if(E.fase!=='sala')return`<div class="jun">${boton(ya)}</div>`;
  return`<div class="jun">${p.g?`<button class="btn ghost" data-m="jmote" ${ya}>Cambiar el nombre del equipo</button>`+FotoEq.boton(p,ya):''}${p.g||E.pe||E.js.some(x=>x.g)?boton(ya):`<button class="btn" data-m="qabre" ${ya}>Formar equipos</button>`}</div>`+Juntos.botonEq(p)}
 const dentroM=p=>{const o=p.g.filter(m=>m.t).length>1;return`${FotoEq.img(p,'gr')}<div class="espera corta"><h2>Vas en «${esc(p.n)}»</h2><p>${p.g.length<2?'Que entren los demás: tu equipo ya sale en sus móviles.':o?'Contestáis todos desde <b>este móvil</b>. Los otros quedan de reserva.':'Contestáis todos desde <b>este móvil</b>.'}</p></div>${mvOrla(p,p.g,(p.g.find(m=>m.t===p.id)||{}).i)}`};
 Object.assign(ACM,{
  qabre(){M.jt={};pintarM()},qcierra(){M.jt=null;pintarM()},
  qva(b){
   const {a,n}=b.dataset;if(Juntos.quieto())return;A();vibra(30);const g0=Juntos.miGrupo();
   if(a==='azar'&&!E.js.some(x=>x.g)){M.eligio=1;M.jt=null;toast('Vale: la tele te pondrá en un equipo cuando los reparta');pintarM();return}
   if(a==='solo'){memo(claveSolo(),1);M.eligio=1;if(!g0||!g0.g){M.jt=null;pintarM();return}}
   const de=g0&&g0.g?g0.n:'';Juntos.pide({t:'va',a,n,r:azar(4)},()=>{const g=Juntos.miGrupo(),ok=!!g&&(a==='solo'?!g.g:a==='nuevo'||a==='azar'?!!g.g&&g.n!==de:!!g.g&&g.n===n);if(ok){M.jt=null;M.eligio=1;if(a==='azar'){toast('¡Te ha tocado «'+g.n+'»!');vibra([60,40,60]);confetti(70)}}return ok});pintarM()}});
 return{CABEN,puede,asienta,late,sinMovil,faltas,saca,junta,separa,pide,mover:(is,a)=>haz(()=>mover(is,a)),azar:n=>haz(()=>azarEn(n)),suerte:is=>haz(()=>suerte(is||sinEq())),solos:()=>haz(todosSolos),apunta:l=>haz(()=>apunta(l)),deshaz,hayVuelta,olvida,busca,gente,
  abre:abrirla,abierta,pinta,mesa,aviso,cambio,pregunta,boton,movil,bloque,dentro:dentroM}
})();
