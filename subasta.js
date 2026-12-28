/* ================= LA SUBASTA: se puja en el móvil y se cumple en voz alta =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Subasta en unas pocas líneas.
   Usa las fases de siempre: «jugar» es la puja, «votar» las apuestas y «juicio» la actuación, que va por pasos en
   G.d.est: listos → va → fin. Todo lo que hace falta para seguir vive en G: la tele se puede recargar en cualquier momento.
   G.d.rt es el reto {t,x,s,mn,mx,p}; G.d.pu, las últimas pujas (la primera es la que manda); G.d.act, los móviles de
   quien actúa (con equipos, todo el equipo); G.d.des, los que descansan; G.d.c, la cuenta del juez. */
const Subasta=(()=>{
 /* ---- retos ----  t: 'c' se cuentan cosas · 'a' se aguantan los segundos prometidos · 'v' el juez dice sí o no
    Cada uno: texto con # donde va la cifra, mínimo-máximo y, si no es 1, /salto. Valen para cualquier edad, sentados o
    de pie, sin material, sin comer ni beber, sin equilibrios, fuerza, contacto ni aguantar la respiración */
 const lista0=(t,s,l)=>l.trim().split('\n').map(o=>{const m=/^(.+) (\d+)-(\d+)(?:\/(\d+))?$/.exec(o.trim());return{t,s,x:m[1],mn:+m[2],mx:+m[3],p:+(m[4]||1)}});
 const RETOS=[
  ...lista0('c',30,`Decir # villancicos 3-12
Decir # dulces de Navidad 4-14
Decir # animales con cuernos 3-12
Decir # cosas que hay en un belén 5-15
Decir # adornos de Navidad 4-13
Decir # cosas que se cenan en Nochebuena 5-16
Decir # películas de Navidad 3-11
Decir # regalos que no quiere nadie 4-13
Decir # frutas 6-20
Decir # verduras 5-17
Decir # animales que vuelan 5-17
Decir # animales que viven en el mar 5-17
Decir # animales de granja 4-13
Decir # animales con rayas o manchas 3-11
Decir # razas de perro 3-13
Decir # bichos con más de cuatro patas 3-12
Decir # cosas que hay en una cocina 7-20
Decir # cosas que hay en un cuarto de baño 6-18
Decir # cosas que caben en un bolsillo 6-18
Decir # cosas de color rojo 5-16
Decir # cosas de color verde 5-16
Decir # cosas redondas 5-16
Decir # cosas que pinchan 4-13
Decir # cosas que huelen mal 4-14
Decir # cosas que hacen ruido 5-16
Decir # cosas que dan miedo 4-14
Decir # cosas que se llevan a la playa 5-16
Decir # cosas que se guardan en la nevera 6-19
Decir # cosas frías 4-14
Decir # cosas que se pierden por casa 4-14
Decir # países de Europa 5-19
Decir # países que no son de Europa 5-19
Decir # capitales del mundo 5-17
Decir # provincias españolas 6-20
Decir # ríos 4-14
Decir # islas 4-14
Decir # pueblos que no sean capital 6-20
Decir # deportes 6-19
Decir # futbolistas, de ahora o de antes 5-17
Decir # instrumentos de música 5-17
Decir # cantantes o grupos españoles 5-17
Decir # títulos de canciones 4-14
Decir # canciones del verano 3-11
Decir # películas de dibujos animados 5-15
Decir # personajes de Disney 6-18
Decir # superhéroes o villanos 4-14
Decir # cuentos infantiles 4-13
Decir # series de televisión 5-16
Decir # programas o concursos de la tele 4-14
Decir # famosos que se llamen igual que alguien de la familia 3-10
Decir # nombres de chica que empiecen por M 5-15
Decir # nombres de chico que empiecen por A 5-15
Decir # nombres antiguos, de los de antes 5-15
Decir # apellidos muy españoles 7-20
Decir # palabras que empiecen por Z 4-13
Decir # palabras que empiecen por LL 3-12
Decir # palabras que rimen con turrón 5-16
Decir # palabras que rimen con pandereta 4-13
Decir # palabras de cinco letras 4-14
Decir # palabras en inglés 8-22
Decir # oficios 7-20
Decir # partes del cuerpo 8-22
Decir # prendas de ropa 7-20
Decir # marcas de coche 5-17
Decir # medios de transporte 6-17
Decir # herramientas 4-14
Decir # juegos de mesa o de cartas 4-13
Decir # juguetes de toda la vida 4-14
Decir # sabores de helado 5-16
Decir # tipos de queso 3-12
Decir # platos de cuchara 4-13
Decir # tapas de bar 5-16
Decir # ingredientes que valen para una pizza 6-17
Decir # excusas para no fregar los platos 3-10
Decir # frases típicas de iaia 3-10
Decir # frases típicas de cuñado 3-10
Decir # refranes 2-9
Decir # insultos graciosos que se puedan decir delante de un niño 4-14
Decir # cosas que se hacen en Nochevieja 4-13
Decir # propósitos de Año Nuevo que nadie cumple 3-11`),
  ...lista0('c',30,`Imitar el sonido de # animales distintos 4-14
Poner # caras distintas 4-13
Imitar # sonidos que se oyen en una casa 3-10
Echar # piropos distintos a quien ha cocinado 3-10
Decir «Feliz Navidad» con # voces distintas 3-10
Hacer # gestos que entienda todo el mundo, sin hablar 4-12`),
  ...lista0('c',45,`Cantar un trocito de # villancicos distintos 2-7
Imitar a # personajes famosos y que alguien los reconozca 2-7
Tararear # canciones y que alguien las acierte 2-7
Hacer con mímica # animales y que alguien los acierte 3-10
Hacer con mímica # oficios y que alguien los acierte 3-9
Deletrear al revés # palabras que digan los demás 2-7
Inventar # pareados que rimen 2-7
Decir # sumas de dos cifras que pregunten los demás, bien hechas 3-10`),
  ...lista0('a',0,`Aguantar # segundos sin reírse mientras los demás hacen el payaso, sin tocarle 15-75/5
Quedarse # segundos sentado como una estatua 20-90/10
Hablar # segundos seguidos sobre los langostinos, sin pararse 15-60/5
Hablar # segundos seguidos sobre los calcetines, sin pararse 15-60/5
Contestar preguntas # segundos sin decir ni «sí» ni «no» 20-75/5
Hablar # segundos sin decir «eh», «bueno» ni «pues» 15-60/5
Hablar cantando, como en una ópera, durante # segundos 15-60/5
Narrar # segundos lo que pasa en la mesa como si fuera un partido 20-75/5
Dar un discurso de Nochebuena de # segundos con cara seria 20-75/5
Hablar # segundos como un robot, sin salirse del papel 15-60/5
Contar una historia de # segundos sin repetir ningún nombre 15-60/5
Mantener una sonrisa de anuncio # segundos 20-90/10`),
  ...lista0('v',30,`Contar hacia atrás desde # sin equivocarse 20-60/5
Contar de tres en tres hasta # sin equivocarse 30-105/15
Contar de dos en dos hacia atrás desde # sin equivocarse 20-80/10
Decir # veces seguidas «tres tristes tigres» sin trabarse 3-12
Decir # veces seguidas «Pablito clavó un clavito» sin trabarse 2-10
Decir # veces seguidas «el cielo está enladrillado» sin trabarse 2-10
Contar en inglés hasta # sin equivocarse 15-50/5
Decir # letras del abecedario al revés, desde la Z 6-26/2`)];
 const VISTOS='calo-subastas';
 /* no se repite en la partida ni en la siguiente: se gastan todos y, al acabarse, se siguen guardando los 40 últimos */
 function reto(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTOS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  let l=RETOS.filter(r=>!v.includes(r.x));if(!l.length){v=v.slice(-40);l=RETOS.filter(r=>!v.includes(r.x))}
  const r=l[Math.floor(Math.random()*l.length)];try{localStorage.setItem(VISTOS,JSON.stringify([...v,r.x]))}catch(e){}return{...r}}
 const cola=r=>r.t==='a'?'':` en ${r.s} segundos`;
 const frase=(r,n)=>r.x.replace('#',n===undefined?'…':n)+cola(r);
 const fraseH=(r,n)=>esc(r.x).replace('#',`<b class="sbn">${n===undefined?'¿?':n}</b>`)+cola(r);
 const vale=(r,n)=>Number.isInteger(n)&&n>=r.mn&&n<=r.mx&&(n-r.mn)%r.p===0;
 /* cumplir da de 3 a 7: el mínimo del reto, 3; el máximo, 7. Acertar la apuesta, 3. Si falla, 1 para cada rival */
 const premio=(r,n)=>3+Math.round(4*(n-r.mn)/(r.mx-r.mn)),ACIERTO=3,FALLO=1;

 /* ================= TELE ================= */
 const PUJA=12,APUESTA=22,LISTOS=25,FIN=20,s=t=>Math.round(t*RITMO[G.cfg.ritmo].x);
 const mia=()=>G&&G.juego==='subasta',manda0=()=>(G.d.pu||[])[0],dobla=n=>G.final?n*2:n;
 const bando=id=>porEquipos()&&G.j[id]?lista().filter(p=>p.e===G.j[id].e).map(p=>p.id):[id];
 const nombre=id=>{const p=G.j[id];return !p?'':porEquipos()?(EQUIPOS[p.e]||{}).n||p.n:p.n};
 const reloj0=t=>{G.tot=t;G.hasta=Date.now()+t*1000};
 function plantea(js){
  const r=reto(),u=G.ult.sub;let des=u&&G.j[u]?bando(u):[];if(!js.some(p=>!des.includes(p.id)))des=[];
  des.forEach(i=>G.resp[i]='descansa');return{q:frase(r),rt:r,pu:[],act:[],des}}
 /* devuelve lo que se apunta en G.resp. Las pujas se resuelven aquí: solo vale una cifra mayor, así que en empate gana la primera en llegar */
 function recibe(p,v){
  const d=G.d;if(d.act.includes(p.id))return;
  if(G.fase==='votar')return v==='si'||v==='no'?v:undefined;
  if(d.des.includes(p.id))return;if(v==='paso')return G.resp[p.id]===undefined?v:undefined;
  const n=v&&v.p,m=manda0();if(!vale(d.rt,n)||m&&n<=m.v)return;
  d.act.forEach(i=>delete G.resp[i]);d.prota=p.id;d.act=bando(p.id);d.quien=nombre(p.id);d.act.forEach(i=>G.resp[i]=n);d.pu=[{id:p.id,v:n,n:d.quien},...d.pu].slice(0,4);
  clearTimeout(cierre);cierre=0;reloj0(n===d.rt.mx?2:s(PUJA));ding();
  const e=$('sbv');if(e){e.innerHTML=vaPuja();encaja()}emitir();fichas();comprobar()}
 function cierra(){
  const d=G.d;
  if(G.fase==='jugar'){
   const m=manda0();if(!m||!G.j[d.prota]){G.ult.sub='';d.sol='Nadie se ha atrevido: reto desierto';repartir({});return}
   G.ult.sub=d.prota;G.resp={};d.act.forEach(i=>G.resp[i]='actúa');d.q=frase(d.rt,m.v);reloj0(s(APUESTA));hit(0,.9,.3,500);fase('votar');sello('¡Adjudicado!');return}
  if(G.fase==='votar'){
   d.res={};Object.keys(G.resp).forEach(i=>{if(G.j[i]&&!d.act.includes(i))d.res[i]=G.resp[i]});
   d.est='listos';d.c=0;d.ok=0;d.queda=0;d.juez=juez();reloj0(LISTOS);fase('juicio')}}
 /* el juez rota y nunca es del bando que actúa. Si no queda nadie con móvil, se lleva desde la tele */
 const jueces=()=>dentro().filter(p=>!G.d.act.includes(p.id));
 function juez(){if(G.turno&&G.turno.rol==='juez')devolver();G.d.sq=0;if(Jefe.juez())return Jefe.juez();const l=jueces();return l.length?turnoDe('juez',l):''}
 const relevo=()=>!mia()||jueces().length>0||!!Jefe.juez();
 const logrado=()=>G.d.rt.t==='c'?G.d.c>=manda0().v:!!G.d.ok;
 const ve=()=>{pintar();emitir()};
 function arranca(seg){const d=G.d;d.est='va';reloj0(seg||(d.rt.t==='a'?manda0().v:d.rt.s));music('tension');tone(880,.4,'triangle',.25);ve()}
 function para(){const d=G.d;d.queda=quedan();d.est='fin';reloj0(FIN);music('ambiente');logrado()?fanfare():buzz();ve()}
 function paga(){
  const d=G.d,m=manda0(),ok=logrado(),pts={},por=d.por={},mas=(i,n,t)=>{pts[i]=(pts[i]||0)+n;por[i]=(por[i]?por[i]+' · ':'')+t};
  if(ok)d.act.forEach(i=>mas(i,premio(d.rt,m.v),'Cumple lo prometido'));
  lista().filter(p=>!d.act.includes(p.id)&&(vivo(p)||d.res[p.id])).forEach(p=>{if(d.res[p.id]===(ok?'si':'no'))mas(p.id,ACIERTO,'Acierta la apuesta');if(!ok)mas(p.id,FALLO,'Falla su rival')});
  d.ok=ok?1:0;d.sol=d.quien+(ok?' lo consigue':' no lo consigue')+(d.rt.t==='c'?`: ${d.c} de ${m.v}`:'');repartir(pts)}
 function anula(){G.d.sol='Subasta anulada: no cobra nadie';G.d.nula=1;repartir({})}
 /* el botón grande, en la tele y en el móvil del juez */
 const boton=()=>!mia()?'':G.fase==='jugar'?'Cerrar la puja':G.fase==='votar'?'Cerrar las apuestas':G.fase==='juicio'?{listos:'¡En marcha el reloj!',va:'Parar el reloj',fin:'Dar los turrones'}[G.d.est]:'';
 const avanza=()=>({listos:()=>arranca(),va:para,fin:paga})[G.d.est]();
 /* se acaba el tiempo de lo que sea */
 function vence(){
  if(!mia())return false;G.hasta=0;if(G.fase!=='juicio'){cerrar();return true}
  if(G.d.est==='va'){if(G.d.rt.t==='a')G.d.ok=1;sello(logrado()?'¡Conseguido!':'¡Tiempo!');para()}else avanza();return true}
 /* del móvil del juez llega la cuenta entera, no «uno más», y con número de orden: repetido o tarde no estropea nada */
 function juzga(m){if(!mia()||G.fase!=='juicio'||m.id!==G.d.juez||m.k!==G.k||!(m.s>(G.d.sq||0)))return;G.d.sq=m.s;A();aplica(m.a,m.c)}
 function aplica(a,c){
  const d=G.d;if(d.est==='listos'){if(a==='ya')arranca();else emitir();return}
  if(d.rt.t==='c'&&Number.isInteger(c)){c=Math.max(0,Math.min(99,c));if(c>d.c)ding();d.c=c}
  if(a==='paga'&&d.est==='fin'){paga();return}
  if(a==='sigue'&&d.est==='fin'&&d.queda>0&&!logrado()){arranca(d.queda);return}
  if((a==='si'||a==='no')&&d.rt.t!=='c'){d.ok=a==='si'?1:0;if(d.est==='va'){sello(d.ok?'¡Conseguido!':'¡Oooh!');para();return}}
  if(d.est==='va'&&(a==='para'||d.rt.t==='c'&&logrado())){if(logrado())sello('¡Conseguido!');para();return}
  if(d.est==='fin')reloj0(FIN);ve()}
 /* se quita a alguien de la partida: si era quien actuaba, la ronda se anula */
 function quita(id){
  const d=G.d;if(!mia()||!d.act)return false;d.des=d.des.filter(i=>i!==id);if(!d.act.includes(id))return false;d.act=d.act.filter(i=>i!==id);
  if(G.fase!=='juicio')return false;if(d.act.length){if(d.prota===id)d.prota=d.act[0];return false}anula();return true}

 /* ---- pantallas de la tele ---- */
 const caras=()=>G.d.act.filter(i=>G.j[i]).slice(0,4).map(i=>caraDe(G.j[i])).join('');
 const color=()=>porEquipos()?(EQUIPOS[(G.j[G.d.prota]||{}).e]||{}).c:(G.j[G.d.prota]||{}).c;
 /* la escalera de la puja, del mínimo al máximo: cada puja deja su marca del color de quien la hizo, y el premio crece con ella */
 function escala(){const d=G.d,r=d.rt,x=v=>((v-r.mn)/Math.max(1,r.mx-r.mn)*100).toFixed(1),m=manda0(),cl=id=>porEquipos()?(EQUIPOS[(G.j[id]||{}).e]||{}).c:(G.j[id]||{}).c;
  return `<div class="sbe" aria-hidden="true"><i style="--x:${m?x(m.v):0}%;--c:${color()||'var(--yel)'}"></i>${d.pu.slice(1).map(o=>`<s style="--x:${x(o.v)}%;--c:${cl(o.id)}"></s>`).join('')}<span>${r.mn}</span><span>${r.mx}</span><b style="--x:${m?x(m.v):0}%">${dobla(premio(r,m?m.v:r.mn))} turrones</b></div>`}
 function vaPuja(){
  const d=G.d,m=manda0(),des=d.des.length?`<p class="note">Descansa ${esc(nombre(d.des[0]))}, por ganar la anterior</p>`:'';
  return m?`<div class="sbg nueva" style="--c:${color()}"><span class="sbc">${caras()}</span><b class="ans">${m.v}</b><span class="sbd">${esc(d.quien)}</span></div>${escala()}<p class="lema" id="sbvoz">${m.v===d.rt.mx?'¡No se puede prometer más!':'¿Quién da más?'}</p>${d.pu.length>1?`<p class="note">Antes: ${d.pu.slice(1).map(o=>`${esc(o.n)}, ${o.v}`).join(' · ')}</p>`:des}`
   :`${escala()}<p class="lema">¿Quién se atreve? Desde ${d.rt.mn}</p><p class="note">Pujad en el móvil. A igual cifra, gana quien pujó primero.</p>${des}`}
 const telePuja=()=>`<div class="card sbp"><div class="q">${fraseH(G.d.rt)}</div><div id="sbv">${vaPuja()}</div></div>`;
 /* «a la una, a las dos…» mientras se agota la puja */
 setInterval(()=>{if(!mia()||G.fase!=='jugar'||!manda0()||!G.hasta)return;const e=$('sbvoz'),q=quedan();if(!e||manda0().v===G.d.rt.mx)return;const t=q>5?'¿Quién da más?':q>3?'¡A la una…!':q>1?'¡A las dos…!':'¡Y a las tres!';if(e.textContent!==t){e.textContent=t;e.className='lema'+(q>5?'':' sbya sbm'+Math.min(3,Math.max(1,Math.ceil((6-q)/2))));if(q<=5&&!S.muted)hit(0,.35,.25,q>1?700:420)}},250);
 const bandos=()=>{const r=Object.entries(G.d.res||{}).filter(([i])=>G.j[i]),q=(v,t)=>{const l=r.filter(x=>x[1]===v);return l.length?`<p><b>${t}</b> ${l.map(([i])=>esc(G.j[i].n)).join(', ')}</p>`:''};return r.length?`<div class="cobros sbb">${q('si','Creen que sí')}${q('no','Creen que no')}</div>`:''};
 const marcador=()=>{const d=G.d,v=manda0().v;return d.rt.t==='c'?`<b class="ans">${d.c}<small> de ${v}</small></b>`:d.est==='fin'?`<b class="ans m">${logrado()?'¡Conseguido!':'No ha podido ser'}</b>`:`<b class="ans">${v}${d.rt.t==='a'?'<small> segundos</small>':''}</b>`};
 function tele(){
  const d=G.d,m=manda0(),q=`<div class="q">${fraseH(d.rt,m.v)}</div>`,quien=`<span class="sbc">${caras()}</span>`,jz=G.j[d.juez];let c,abajo;
  if(G.fase==='votar'){c=`<div class="sbg" style="--c:${color()}">${quien}<span class="sbd">${esc(d.quien)}</span></div>${q}<p class="lema">¿Lo conseguirá? Apostad en el móvil</p><p class="note">Si cumple, cobra ${dobla(premio(d.rt,m.v))}. Si falla, ${dobla(FALLO)} para cada rival. Acertar la apuesta da ${dobla(ACIERTO)}.</p>`;abajo=''}
  else{
   const b=(a,t)=>`<button class="btn sm ghost" data-sb="${a}">${t}</button>`,ok=logrado();
   c=`${q}${d.est==='listos'?`<div class="sbg" style="--c:${color()}">${quien}<span class="sbd">${esc(d.quien)}</span></div><p class="lema">¡A escena!</p>`:`<div class="sbg" style="--c:${color()}">${quien}${marcador()}<span class="sbd">${esc(d.quien)}</span></div>${d.est==='fin'&&d.rt.t==='c'?`<p class="lema">${ok?'¡Conseguido!':'No ha llegado'}</p>`:''}`}${bandos()}`;
   abajo=pie(`<span class="note">${jz?`${d.rt.t==='c'?'Cuenta':'Decide'} <b>${esc(jz.n)}</b> en su móvil`:'Llevad la cuenta aquí'}</span>${d.est==='listos'?'':d.rt.t==='c'?b('menos','− 1')+b('mas','+ 1'):d.est==='va'?b('no','Ha fallado')+(d.rt.t==='v'?b('si','Lo ha hecho'):''):b(ok?'no':'si',ok?'No, ha fallado':'Sí, lo ha hecho')}${d.est==='fin'&&d.queda>0&&!ok?b('sigue','Seguir'):d.est==='va'?'':b('anula','Anular')}`)}
  return `<section class="hoja juego sb">${cab(juego('subasta').name)}<div class="centro"><div class="card sbp">${c}</div></div>${G.hasta?reloj():''}${abajo}</section>`}
 function resultado(){
  const d=G.d,m=manda0(),r=Object.entries(d.res||{}).sort((a,b)=>((d.pts||{})[b[0]]||0)-((d.pts||{})[a[0]]||0));
  return `<div class="card sbp"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.sol)}</div>${m&&!d.nula?`<div class="filas ${r.length>8?'densas':''}">${d.act.map((i,k)=>fila(i,'Ha prometido '+m.v,0,k)).join('')}${r.map(([i,v],k)=>fila(i,v==='si'?'Creía que sí':'Creía que no',0,k+1)).join('')}</div>`:''}</div>`}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-sb]');if(!b||!mia()||eligiendo||G.fase!=='juicio')return;A();const a=b.dataset.sb;if(a==='anula')anula();else if(a==='mas'||a==='menos')aplica('',G.d.c+(a==='mas'?1:-1));else aplica(a)});

 /* ================= MÓVIL ================= */
 let P=null,J=null,ultS=0,freno=0,pasoT=0,pasoE='',sup={};/* sup: la cifra y si ganaba yo, la última vez que se miró *//* P: puja sin confirmar · J: lo último que ha marcado el juez */
 const cifra=()=>((E.d.pu||[])[0]||{}).v,soy=()=>E.d.act.includes(M.id),nJ=id=>(E.js.find(x=>x.id===id)||{}).n||'';
 const dicePuja=()=>{P.t=Date.now();redM.decir({t:'r',id:M.id,k:P.k,v:P.v==='paso'?'paso':{p:P.v}})};
 const cuenta=()=>J&&J.k===E.k&&J.s>(E.d.sq||0)?J.c:E.d.c||0;
 const diceJ=()=>{J.t=Date.now();redM.decir({t:'sub',id:M.id,k:J.k,s:J.s,a:J.a,c:J.c})};
 function marcaJ(a,c){if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}ultS=Math.max(Date.now(),ultS+1,(E.d.sq||0)+1);J={k:E.k,s:ultS,a,c:Math.max(0,c===undefined?cuenta():c)};vibra(25);diceJ();monta()}
 /* lo que no llega se repite solo: ni la puja ni la cuenta se pueden aplicar dos veces */
 setInterval(()=>{
  if(!M||!E||!M.dentro||E.juego!=='subasta'||!redM||!redM.vivo())return;const t=Date.now();
  if(P&&P.k===E.k&&E.fase==='jugar'&&t-P.t>1500&&(P.v==='paso'?!(yo()||{}).ok:!(cifra()>=P.v)))dicePuja();
  if(J&&J.k===E.k&&E.fase==='juicio'&&E.d.juez===M.id&&J.s>(E.d.sq||0)&&t-J.t>1500)diceJ()},400);
 /* pone al día cifras y botones sin repintar: nada cambia de sitio debajo del dedo */
 function monta(){
  if(!M||!E||E.juego!=='subasta'||E.susp)return;const d=E.d,pon=(i,t)=>{const e=$(i);if(e&&e.textContent!==t)e.textContent=t},q=m=>document.querySelector(`[data-m=${m}]`);
  if(E.fase==='jugar'&&$('sbcif')){
   const r=d.rt,c=cifra(),gano=soy(),tope=c===r.mx,prox=c===undefined?r.mn:Math.min(r.mx,c+r.p),p=yo()||{};
   if(P&&P.k===E.k&&c>=P.v){if(c===P.v&&!gano)toast('Se te ha adelantado '+d.quien);P=null}
   /* quien iba ganando se entera al momento de que le han pasado */if(sup.k===E.k&&sup.yo&&!gano&&c>sup.c){vibra([70,40,70]);toast(`¡${d.quien} sube a ${c}!`)}sup={k:E.k,c,yo:gano};
   if(!vale(r,bor.sb)||bor.sb<prox){if(bor.sb!==undefined&&!gano){freno=Date.now()+400;setTimeout(monta,420)}bor.sb=prox;mvGuarda()}
   const espera0=!!P&&P.k===E.k&&P.v!=='paso',no=gano||tope||espera0||Date.now()<freno;
   pon('sbcif',''+(gano?c:bor.sb));pon('sbyo',gano?`${E.uno||E.eq.length?'Vais ganando':'Vas ganando'} con ${c}`:c===undefined?'Nadie ha pujado todavía':`Gana ${d.quien} con ${c}`);$('sbyo').className=gano?'llego':'yendo';
   pon('sbtx',espera0?'Enviando…':gano?'¡La puja es tuya!':tope?'No se puede subir más':'¡Yo digo '+bor.sb+'!');pon('sbgana',`Si cumples, ${premio(r,gano?c:bor.sb)*(E.final?2:1)} turrones`);
   q('sbpuja').disabled=no;q('sbbaja').disabled=no||bor.sb<=prox;q('sbsube').disabled=no||bor.sb>=r.mx;
   const pl=!gano&&(p.ok||P&&P.v==='paso');q('sbpaso').disabled=gano||pl;pon('sbpl',pl?'Te has plantado. Puedes volver a pujar':'Me planto')}
  if(E.fase==='juicio'){pon('sbk',cuenta()+'');pon('sbkt',cuenta()+' de '+cifra())}}
 function movil(){
  const d=E.d,f=E.fase,r=d.rt,v=cifra(),tit=`<div class="pm sbt"><h2>${fraseH(r,f==='jugar'?undefined:v)}</h2>${tiempo()}</div>`,b=(m,t,c)=>`<button class="btn ${c||'ghost'}" data-m="${m}">${t}</button>`;
  if(f==='jugar'){
   if(d.des.includes(M.id))return[espera('Esta vez descansas','Quien gana una subasta no puja en la siguiente. Luego podrás apostar.',4),'desc'+E.k];
   return[`${tit}<p id="sbyo" class="yendo" role="status"></p><div class="sbs"><button data-m="sbbaja" aria-label="Bajar">−</button><b id="sbcif" aria-live="polite"></b><button data-m="sbsube" aria-label="Subir">+</button></div><p class="note" id="sbgana"></p><button class="btn big red" data-m="sbpuja"><span id="sbtx"></span></button><button class="btn ghost" data-m="sbpaso"><span id="sbpl"></span></button>`,'puja'+E.k]}
  if(f==='votar'){
   if(soy())return[`${espera('¡Te toca!','Los demás están apostando. Prepárate:',7)}<p class="tuya"><span>Has prometido</span><b>${esc(d.q)}</b></p>`,'acto'+E.k];
   if((env||(yo()||{}).ok)&&!edita)return[`<div class="espera enviada"><h2>${pend?'Enviando tu apuesta…':'Apuesta guardada'}</h2>${env?`<p class="tuya"><span>Crees que ${esc(d.quien)}</span><b>${env.v==='si'?'lo conseguirá':'no lo conseguirá'}</b></p>`:''}<p class="${pend?'yendo':'llego'}">${pend?'Se reintenta solo. No cierres esta página.':'✓ La tele ya la tiene.'}</p>${tiempo()}${b('corrige','Cambiar la apuesta')}</div>`,'enviada'+!!pend+E.k+(env&&env.v)];
   return[`${tit}<p>${esc(d.quien)} promete cumplirlo. ¿Tú qué crees?</p><div class="sba"><button data-m="vota" data-id="si" aria-pressed="${!!env&&env.v==='si'}"><b>Sí</b>Lo conseguirá</button><button data-m="vota" data-id="no" aria-pressed="${!!env&&env.v==='no'}"><b>No</b>No lo conseguirá</button></div>${edita?mvDejar():''}`,'apue'+edita+E.k]}
  const e=d.est;if(pasoE!==E.k+e){pasoE=E.k+e;pasoT=Date.now()}
  if(d.juez!==M.id){
   const cu=r.t==='c'&&e!=='listos'?`<p class="sbk"><b id="sbkt"></b></p>`:'';
   return soy()?[(e==='fin'?espera('¡Ya está!','Mira la tele.',7):`${tit}${espera(e==='va'?'¡Vamos, vamos!':'¡A escena!',e==='va'?'Que te oigan todos.':`${esc(nJ(d.juez)||'La tele')} pondrá el reloj en marcha.`,e==='va'?6:7)}`)+cu,'actu'+e+E.k]
    :[`${tit}${espera(e==='fin'?'¿Todos de acuerdo?':esc(d.quien)+' a escena',e==='fin'?'La cuenta se puede corregir en la tele.':d.juez?`${r.t==='c'?'Cuenta':'Decide'} ${esc(nJ(d.juez))}. ¡Vigilad!`:'La cuenta se lleva en la tele.',4)}${cu}`,'mira'+e+d.juez+E.k]}
  const ok=r.t==='c'?d.c>=v:!!d.ok;
  if(e==='listos')return[`<div class="pm"><h2>Tú eres el juez</h2>${tiempo()}</div><p class="tuya"><span>${esc(d.quien)} ha prometido</span><b>${esc(d.q)}</b></p><p>${r.t==='c'?'Toca el botón cada vez que diga o haga una que valga. Lo repetido no cuenta.':r.t==='a'?'Vigila. Si falla antes de tiempo, toca «Ha fallado».':'Escucha bien y di si lo ha hecho.'}</p>${b('sbya','¡En marcha el reloj!','big red')}`,'jli-'+E.k];
  if(e==='va')return[`${tit}${r.t==='c'?`<button class="sbmas" data-m="sbmas"><b id="sbk"></b><span>Toca: una más</span></button><div class="sbdos">${b('sbmenos','Quitar una')}${b('sbpara','Parar el reloj')}</div>`:`${r.t==='v'?b('sbsi','¡Lo ha hecho!','big'):'<p>Si aguanta hasta el final, la tele lo da por bueno sola.</p>'}${b('sbno','Ha fallado','big red')}`}`,'jva-'+E.k];
  return[`<div class="pm"><h2>${ok?'¡Conseguido!':'No lo ha conseguido'}</h2>${tiempo()}</div><p>${esc(d.q)}. Si no estáis de acuerdo, corrígelo antes de cobrar.</p>${r.t==='c'?`<div class="sbs"><button data-m="sbmenos" aria-label="Quitar una">−</button><b id="sbk"></b><button data-m="sbmas" aria-label="Una más">+</button></div>`:b(ok?'sbno':'sbsi',ok?'No, ha fallado':'Sí, lo ha hecho')}${d.queda>0&&!ok?b('sbsigue',`Seguir: quedan ${d.queda} s`):''}${b('sbpaga','Dar los turrones','big red')}`,'jfi-'+E.k+ok+(d.queda>0)]}
 const mueve=n=>{const r=E.d.rt,v=bor.sb+n*r.p;if(vale(r,v)){bor.sb=v;vibra(15);mvGuarda();monta()}};
 const puja=v=>{if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}P={k:E.k,v};vibra(30);dicePuja();monta()};
 /* al llegar a la cifra cambia la pantalla: un toque de más no debe repartir los turrones ni reabrir el reloj */
 const tarde=()=>Date.now()-pasoT>900;
 Object.assign(ACM,{sbsube:()=>mueve(1),sbbaja:()=>mueve(-1),sbpuja:()=>{if(Date.now()>=freno)puja(bor.sb)},sbpaso:()=>puja('paso'),
  sbya:()=>marcaJ('ya'),sbmas:()=>marcaJ('',cuenta()+1),sbmenos:()=>marcaJ('',cuenta()-1),sbpara:()=>marcaJ('para'),sbsi:()=>marcaJ('si'),sbno:()=>marcaJ('no'),
  sbsigue:()=>{if(tarde())marcaJ('sigue')},sbpaga:()=>{if(tarde())marcaJ('paga')}});

 const PASOS=q=>['Pujad en el móvil: gana quien más prometa.',`${q} lo cumple y descansa en la siguiente.`,'Si cumple, de 3 a 7 turrones: más cuanto más prometió. Si falla, 1 para cada rival.','Los demás apostáis si lo logrará: acertar da 3.'];
 JUEGOS.push({id:'subasta',min:2,seg:20,mas:55,name:'La subasta',wl:['La','subasta'],color:'#b5521b',get pasos(){return PASOS(typeof G!=='undefined'&&G&&G.cfg.eq>1?'El equipo que gana':'Quien gana')},eq:PASOS('El equipo que gana')});
 DIB.subasta=()=>dibu(`<path d="M22 164h112v20H22Z" fill="#8f4a12"/><path d="M34 146h88v18H34Z" fill="#d3a03c"/><g transform="rotate(-32 112 84)"><path d="M104 96h14v92h-14Z" fill="#c98d3a"/><path d="M66 50h90v48H66Z" fill="#c8281c"/><path d="M56 44h18v60H56ZM148 44h18v60h-18Z" fill="#f0b428"/></g><path d="M20 128 8 118M44 124l-6-16M78 128l2-16" stroke-width="6"/><circle cx="164" cy="160" r="24" fill="#f3ead2"/><path d="M164 148v24M152 160h24" stroke-width="6"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>G.fase==='votar'?lista().filter(p=>!(G.d.act||[]).includes(p.id)).map(p=>p.id):[],valida:1,
  bandos:()=>{const a=G.d.act||[];return a.length?[{n:G.d.quien,c:color(),ids:a},{n:'los demás',ids:lista().map(p=>p.id).filter(i=>!a.includes(i))}]:[]},
  recalcula:(R,s,q)=>{const d=G.d;if(d.nula||!manda0()||!d.res)return{};if(s.some(i=>d.act.includes(i)))logra(1);else if(q.some(i=>d.act.includes(i)))logra(0);d.res=Object.fromEntries(Object.entries(R).filter(([i,v])=>(v==='si'||v==='no')&&!d.act.includes(i)));s.forEach(i=>{if(!d.act.includes(i))d.res[i]=logrado()?'si':'no'});paga();return null},
  turno:()=>{const d=G.d;if(!mia()||!['votar','juicio'].includes(G.fase))return[];return[{k:'act',t:'Actúa',va:d.prota,l:lista().map(p=>[p.id,p.n])},...(G.fase==='juicio'?[{k:'jz',t:'Hace de juez',va:d.juez,l:(Jefe.juez()?dentro():jueces()).map(p=>[p.id,p.n])}]:[])]},
  pon:(k,i)=>{const d=G.d;if(k==='jz'){d.juez=i;d.sq=0;ve();return}
   d.act.forEach(x=>delete G.resp[x]);d.prota=i;d.act=bando(i);d.quien=nombre(i);G.ult.sub=i;d.pu=[{id:i,v:manda0().v,n:d.quien},...d.pu.slice(1)];if(d.res)d.act.forEach(x=>delete d.res[x]);if(G.fase==='votar')d.act.forEach(x=>G.resp[x]='actúa');else{d.est='listos';d.c=0;d.ok=0;d.queda=0;d.juez=juez();reloj0(LISTOS)}ve()},
  mas:()=>{const d=G.d;if(!mia())return[];if(G.fase==='jugar'&&manda0())return[{t:'Quitar la última puja',f:()=>{d.act.forEach(x=>delete G.resp[x]);d.pu.shift();const m=manda0();d.prota=m?m.id:'';d.act=m?bando(m.id):[];d.quien=m?m.n:'';d.act.forEach(x=>G.resp[x]=m.v);if(!m)delete d.prota;reloj0(s(PUJA));ve()}}];
   return G.fase==='juicio'?[{t:'Lo ha conseguido',f:()=>{logra(1);paga()}},{t:'No lo ha conseguido',f:()=>{logra(0);paga()}}]:[]}};
 function logra(si){const d=G.d,v=manda0().v;d.ok=si?1:0;if(d.rt.t==='c')d.c=si?Math.max(d.c||0,v):Math.min(d.c||0,v-1)}
 /* en el plató 3D de los juegos de saber (plato.js), si está: se encienden los que pujan y salta quien manda; al acabar, salta o se viene abajo */
 (self.PlatoAlta=self.PlatoAlta||{}).subasta={tema:[0x3b2410,0x5a3618,0xd3a03c,0xffd27a],ges:id=>{const d=G.d;if(!mia()||!(d.act||[]).includes(id))return '';return G.fase==='juicio'&&d.est==='fin'?logrado()?'salta':'triste':'salta'}};
 return{RETOS,frase,vale,premio,plantea,recibe,cierra,juez,relevo,boton,avanza,vence,juzga,quita,telePuja,tele,resultado,movil,monta}})();
