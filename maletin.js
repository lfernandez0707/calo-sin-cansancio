/* ================= EL MALETÍN: uno mira el suyo, miente si quiere, y el otro decide =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Maletin en unas pocas líneas.
   El secreto: quién tiene el premio solo está en G.mal, que se queda en la tele y no se pinta hasta abrir. Lo que se
   manda a los móviles (G.d) lleva un «sobre» tapado con un número al azar que elige el móvil de quien mira. Ese número
   viaja solo del móvil a la tele, por un canal que los demás móviles no oyen: nadie más puede abrir el sobre.
   Papeles: «mira» y «decide». Las apuestas y el premio se guardan por papel, no por jugador. */
const Maletin=(()=>{
 const PREMIO=5,APUESTA=3,ROLES=['mira','decide'],otro=r=>r==='mira'?'decide':'mira';
 const COLOR={mira:'#c8281c',decide:'#1f6f78'};/* cada maletín conserva su color aunque cambie de manos */
 /* quién acaba con el premio y cuánto cobra cada uno. ap:{jugador:papel} */
 const ganador=(con,cambia)=>cambia?otro(con):con;
 function puntos(par,gana,ap,oro){const p={[par[gana]]:PREMIO*(oro?2:1)};Object.keys(ap).forEach(i=>{if(ap[i]===gana)p[i]=APUESTA});return p}
 /* la pareja que menos ha salido; por equipos, de equipos distintos. Se evita repetir a los de la vez anterior.
    De los dos, mira quien menos veces lo ha hecho en proporción. C: veces que ha salido · V: veces que ha mirado */
 function pareja(js,C,V,antes,eq){
  const n=(o,i)=>o[i]||0,l=[];js.forEach((a,i)=>js.slice(i+1).forEach(b=>l.push([a,b])));const v=eq?l.filter(([a,b])=>a.e!==b.e):l;
  const x=(v.length?v:l).map(q=>({q,c:q.reduce((s,p)=>s+n(C,p.id)+(antes.includes(p.id)?.1:0),Math.random()*.01)})).sort((a,b)=>a.c-b.c)[0].q.map(p=>p.id);
  const d=i=>2*n(V,i)-n(C,i)+Math.random()*.01;return d(x[0])<=d(x[1])?x:x.reverse()}

 /* ================= DIBUJOS ================= */
 /* q: '' cerrado · 'premio' · 'carbon' */
 function maleta(color,q='',oro){
  const la='#d3a03c',cu=oro?'#f0b428':color,cierre=y=>`<path d="M52 ${y}h20v${212-y}H52ZM168 ${y}h20v${212-y}h-20Z" fill="${oro?color:'#8a5a2b'}"/><path d="M104 ${y+6}h32v26h-32Z" fill="${la}"/><path d="M120 ${y+15}v9" stroke-width="6"/>`;
  const dentro=q==='premio'?`<g class="mlx"><path d="m120 84-92-52M120 84 70 6M120 84V-8M120 84l50-78M120 84l92-52" stroke="#f0b428" stroke-width="9"/><g transform="rotate(-9 74 96)"><path d="M46 58h54v92H46Z" fill="#e2b062"/><path d="M46 58h54v26H46Z" fill="#c8281c"/><g fill="#fff6dc" stroke-width="3"><ellipse cx="62" cy="100" rx="8" ry="5"/><ellipse cx="86" cy="112" rx="8" ry="5"/></g></g><g transform="rotate(8 168 96)"><path d="M140 58h54v92h-54Z" fill="#8a5a2b"/><path d="M140 58h54v26h-54Z" fill="#2f8a3e"/><g fill="#f3ddb0" stroke-width="3"><ellipse cx="156" cy="102" rx="8" ry="5"/><ellipse cx="180" cy="112" rx="8" ry="5"/></g></g><path d="M92 44h56v106H92Z" fill="#f6dfa6"/><path d="M92 44h56v30H92Z" fill="#f0b428"/><path d="m120 48 4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1Z" fill="#fff6dc" stroke-width="2.500"/><g fill="#b9793a" stroke-width="3"><ellipse cx="108" cy="90" rx="8" ry="5"/><ellipse cx="132" cy="102" rx="8" ry="5"/></g></g>`
   :q==='carbon'?`<g class="mlx" fill="#2b211b"><path d="m40 140 6-34 26-16 28 12 6 38Z"/><path d="m134 140 4-36 28-16 28 14 8 38Z"/><path d="m82 144 0-46 24-24 34 6 20 28-4 36Z" fill="#3b2e26"/><g stroke="#8d7d6e" stroke-width="4"><path d="m96 100 14-14M56 112l12-9M154 108l12-8"/></g><g fill="#fff6dc" stroke="none"><ellipse cx="110" cy="112" rx="7" ry="9"/><ellipse cx="134" cy="112" rx="7" ry="9"/></g><g fill="#1b120c" stroke="none"><circle cx="112" cy="114" r="3.500"/><circle cx="132" cy="114" r="3.500"/></g><path d="M110 134q12-9 24 0" stroke="#fff6dc" stroke-width="4"/></g>`:'';
  return `<svg class="mlm" viewBox="0 -12 240 232" aria-hidden="true" fill="none" stroke="#1b120c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${q
   ?`<g class="mlt"><path d="M26 136 12 36q0-14 14-14h188q14 0 14 14l-14 100Z" fill="${cu}"/><path d="M42 132 30 38h180l-12 94Z" fill="#f3ddb0"/></g>${dentro}<path d="M34 130h172q18 0 18 18v46q0 18-18 18H34q-18 0-18-18v-46q0-18 18-18Z" fill="${cu}"/>${cierre(130)}`
   :`<path d="M88 72V52q0-14 14-14h36q14 0 14 14v20" stroke-width="17"/><path d="M88 72V52q0-14 14-14h36q14 0 14 14v20" stroke="${la}" stroke-width="7"/><path d="M34 70h172q18 0 18 18v106q0 18-18 18H34q-18 0-18-18V88q0-18 18-18Z" fill="${cu}"/><path d="M204 76q14 2 14 14v102q0 12-12 14 6-60-2-130Z" fill="#1b120c33" stroke="none"/><path d="M16 118h208"/>${cierre(70).replace(/M104 76h32v26h-32Z/,'M104 104h32v28h-32Z').replace('M120 85v9','M120 114v9')}<path d="M30 86q-2 6-1 18" stroke="#fff8" stroke-width="6"/>`}</svg>`}

 /* ================= TELE ================= */
 const quien=r=>G.j[G.d[r]]||{id:'',n:'Se ha ido',c:'#574a37',f:0},nom=r=>esc(quien(r).n);
 function plantea(js){
  const l=js.length>1?js:lista(),R=G.rep,C=R.mal=R.mal||{},V=R.mira=R.mira||{},[mira,decide]=Isla.pareja()||pareja(l,C,V,(G.mal||{}).par||[],porEquipos());
  [mira,decide].forEach(i=>C[i]=(C[i]||0)+1);V[mira]=(V[mira]||0)+1;
  G.mal={con:ROLES[crypto.getRandomValues(new Uint8Array(1))[0]&1],par:[mira,decide]};const x=G.final?2:1,oro=!G.final&&G.ronda===2?1:0;
  return{q:'¿Quién se lleva el premio?',mira,decide,oro,pr:PREMIO*x*(oro?2:1),ap:APUESTA*x}}
 /* la ronda se anula (se ha quitado a uno de los dos): no cuenta como salida */
 function devuelve(){const p=(G.mal||{}).par;if(!p)return;p.forEach(i=>{if(G.rep.mal[i])G.rep.mal[i]--});if(G.rep.mira[p[0]])G.rep.mira[p[0]]--;G.mal={con:'',par:[]}}
 /* quien mira manda su número al azar; quien decide, su opción y si cierra el trato; los demás, a quién apuestan */
 function recibe(p,v){
  const d=G.d;
  if(p.id===d.mira){if(!v||!/^[0-9a-f]{8}$/.test(v.t)||v.m!==0&&v.m!==1)return null;d.sobre=[v.t,(G.mal.con==='mira'?1:0)^v.m];return{t:v.t,m:v.m}}
  if(p.id===d.decide){if(d.trato||!v||v.o!=='mio'&&v.o!=='cambio')return null;if(v.ya)d.trato=1;return{o:v.o,ya:v.ya?1:0}}
  return ROLES.includes(v)?v:null}
 /* solo se abre antes de tiempo con el trato cerrado. Si alguien no ha apostado, tiene cinco segundos */
 function trato(){
  const d=G.d;if(!d.trato)return false;if(!d.av){d.av=1;pintar();if(juegan().every(p=>G.resp[p.id]!==undefined))sello('¡Trato hecho!');else cerrarPronto()}return true}
 function cierra(){
  const d=G.d,R=G.resp,o=R[d.decide],ap={};Object.keys(R).forEach(i=>{if(G.j[i]&&i!==d.mira&&i!==d.decide&&ROLES.includes(R[i]))ap[i]=R[i]});
  d.cambia=o&&o.o==='cambio'?1:0;d.gana=ganador(G.mal.con,d.cambia);d.votos=ap;d.res={[d.decide]:o?o.o:''};
  const n=r=>quien(r).n;d.sol='¡Premio para '+n(d.gana)+'!';
  d.fin=!o?n('decide')+pl(quien('decide'),' no ha',' no han')+' decidido: cada uno con el suyo.':d.gana==='mira'?n('mira')+pl(quien('mira'),' se sale',' se salen')+' con la suya.':n('decide')+pl(quien('decide'),' ha',' han')+' elegido bien.';
  /* si nadie ha tocado nada, nadie cobra por azar */
  const nadie=!Object.keys(R).length;if(nadie)d.fin='Nadie ha jugado: sin turrones.';repartir(nadie?{}:puntos({mira:d.mira,decide:d.decide},d.gana,ap,d.oro))}
 /* un grupo que juega junto habla en plural */
 const pl=(p,uno,varios)=>p&&p.g?varios:uno;
 const intriga=()=>G.paso>1?'Y dentro hay…':G.d.cambia?quien('decide').n+pl(quien('decide'),' dice',' dicen')+': ¡cambio!':(G.d.res||{})[G.d.decide]?quien('decide').n+pl(quien('decide'),' se queda',' se quedan')+' el suyo':quien('decide').n+pl(quien('decide'),' no se decide',' no se deciden')+': no hay cambio';
 function tele(){
  const d=G.d,f=G.fase,abre=f==='reveal',susp=f==='suspense',pts=d.pts||{};
  const lado=r=>{const p=quien(r),m=d.cambia?otro(r):r,g=abre&&d.gana===r,ap=Object.keys(d.votos||{}).filter(i=>d.votos[i]===r&&G.j[i]);
   return `<div class="mll ${r==='mira'?'izq':'der'} ${abre?g?'gana':'pierde':''}" style="--c:${p.c}"><div class="mlq">${caraSVG(p.f,p.c)}<div><b class="${p.n.length>10?'largo':''}">${esc(p.n)}</b>${Juntos.quienes(p)}<span>${abre?g?`+${pts[p.id]||d.pr} turrones`:'¡Carbón!':r==='mira'?pl(p,'Sabe','Saben')+' lo que lleva'+pl(p,'','n'):pl(p,'Tiene','Tienen')+' que decidir'}</span></div></div><div class="mlb">${maleta(COLOR[m],abre?g?'premio':'carbon':'',d.oro)}</div>${f==='jugar'?'':`<p class="mla">${ap.length?'Apuestan aquí: '+ap.map(i=>esc(G.j[i].n)).join(', ')+(g?` <i>+${d.ap}</i>`:''):'Nadie apuesta aquí'}</p>`}</div>`};
  const arriba=abre?`<p class="lema">${esc(d.sol)}</p><p class="q2">${esc(d.fin)}</p>`:susp?`<p class="lema" id="intriga">${esc(intriga())}</p>`:`<p class="lema">${d.trato?'¡Trato hecho! Últimas apuestas':d.oro?'¡Maletín de oro! Hoy vale doble':'Un premio y un carbón'}</p><p class="q2">${d.trato?'En nada se abren los dos.':`${nom('mira')} ${pl(quien('mira'),'puede','pueden')} mentir. ${nom('decide')}, ${pl(quien('decide'),'¿cambias o te lo quedas?','¿cambiáis u os lo quedáis?')}`}</p>`;
  return `<div class="mlz ${susp&&d.cambia?'cruce':''}">${arriba}<div class="mlp">${lado('mira')}<div class="mlv">${abre||susp?'':`<b>${d.pr}</b><span>turrones en juego</span><small>+${d.ap} si aciertas la apuesta</small>`}</div>${lado('decide')}</div></div>`}

 /* ================= MÓVIL ================= */
 const deE=r=>{const p=E.js.find(x=>x.id===E.d[r])||{n:'Se ha ido',c:'#574a37',f:0};return p};
 /* devuelve lo que se pinta y la clave que evita repintar sin motivo; sus cuatro primeras letras son el papel */
 function movil(p){
  const d=E.d,r=M.id===d.mira?'mira':M.id===d.decide?'decide':'',a=deE('mira'),b=deE('decide'),ya=env&&!pend,envio=env?`<p class="${ya?'llego':'yendo'}">${ya?'✓ La tele ya lo tiene.':'Enviando…'}</p>`:'';
  const fir=[E.k,!!pend,JSON.stringify(env&&env.v),d.sobre,d.trato,M.mlve===E.k,a.n,b.n].join('|');
  if(r==='mira'){
   const s=d.sobre,abierto=env&&s&&s[0]===env.v.t,premio=abierto&&(s[1]^env.v.m)===1;let h;
   if(!env||!abierto&&!pend)h=`<div class="mlb">${maleta(COLOR.mira,'',d.oro)}</div><p>Solo tú puedes ver lo que hay. Que nadie mire tu pantalla.</p><button class="btn big red" data-m="mlmira">Mirar mi maletín</button>`;
   else if(!abierto)h=`<div class="mlb">${maleta(COLOR.mira,'',d.oro)}</div><p class="yendo">Abriendo…</p>`;
   else if(M.mlve!==E.k)h=`<div class="mlb">${maleta(COLOR.mira,'',d.oro)}</div><p>Ya sabes lo que hay. Convence a ${esc(b.n)}: puedes mentir.</p><button class="btn ghost" data-m="mlver">Volver a mirar</button>`;
   else h=`<div class="mlb">${maleta(COLOR.mira,premio?'premio':'carbon',d.oro)}</div><p class="mls ${premio?'si':''}">${premio?`¡${d.pr} turrones!`:'¡Carbón!'}</p><p>${premio?`Consigue que ${esc(b.n)} ${pl(b,'no cambie','no cambien')}. Puedes mentir.`:`El premio lo ${pl(b,'tiene','tienen')} ${esc(b.n)}. Consigue que ${pl(b,'cambie','cambien')}. Puedes mentir.`}</p><button class="btn ghost" data-m="mltapa">Cerrar el maletín</button>`;
   return[pregunta('Tu maletín')+`<div class="mlu">${h}</div>`,'mltM'+fir]}
  if(r==='decide'){
   const o=env&&env.v.o,fin=d.trato||env&&env.v.ya,bo=(v,t,q)=>`<button data-m="mlo" data-v="${v}" aria-pressed="${o===v}" class="${o===v?'el':''}" ${fin?'disabled':''}>${maleta(COLOR[q],'',d.oro)}${t}</button>`;
   return[pregunta('¿Cambias de maletín?')+`<div class="mlu"><p>${esc(a.n)} ${pl(a,'sabe lo que lleva y puede','saben lo que llevan y pueden')} mentir. Pregunta y decide.</p><div class="names mld">${bo('mio','Me quedo el mío','decide')}${bo('cambio','Cambio','mira')}</div>${fin?'<p class="mls si">¡Trato hecho!</p>':`<button class="btn big red" data-m="mltrato" ${o?'':'disabled'}>Cerrar el trato</button><p class="note">${o?'Puedes cambiar de idea hasta cerrar el trato.':'Si se acaba el tiempo sin elegir, no hay cambio.'}</p>`}</div>`,'mltD'+fir]}
  if(p.ok&&!env)return[pregunta(d.q)+`<div class="mlu"><p class="llego">✓ La tele ya tiene tu apuesta. Puedes cambiarla.</p>${apuestas(a,b)}</div>`,'mltA'+fir];
  return[pregunta(d.q)+`<div class="mlu"><p>Uno acabará con el premio y otro con carbón. Si aciertas, <b>+${d.ap}</b>.</p>${apuestas(a,b)}${envio}<p class="note">Escúchalos bien: puedes cambiar hasta que se cierre el trato.</p></div>`,'mltA'+fir]}
 /* a quien está en la pareja no le sale el botón del mando: lo tocaría creyendo que abre el suyo */
 const sale=id=>E.juego==='maletin'&&(id===E.d.mira||id===E.d.decide);
 const apuestas=(a,b)=>`<div class="names">${[['mira',a,pl(a,'Sabe lo que lleva','Saben lo que llevan')],['decide',b,pl(b,'Tiene','Tienen')+' que decidir']].map(([r,x,t])=>`<button data-m="vota" data-id="${r}" aria-pressed="${!!env&&env.v===r}" class="${env&&env.v===r?'el':''}">${caraSVG(x.f,x.c)}${esc(x.n)}<small>${t}</small></button>`).join('')}</div>`;
 ACM.mlmira=()=>{M.mlve=E.k;manda({t:azar(4),m:crypto.getRandomValues(new Uint8Array(1))[0]&1})};
 ACM.mlver=()=>{M.mlve=E.k;pintarM()};
 ACM.mltapa=()=>{M.mlve='';pintarM()};
 /* dos toques seguidos: se repite siempre una vez, para que el visto bueno del primero no dé por llegado el segundo */
 const dice=v=>{manda(v);if(pend)pend.corr=true};
 ACM.mlo=b=>{if(!E.d.trato)dice({o:b.dataset.v,ya:0})};
 ACM.mltrato=()=>{if(env&&env.v.o&&!env.v.ya)dice({o:env.v.o,ya:1})};

 JUEGOS.push({id:'maletin',min:3,seg:60,name:'El maletín',wl:['El','maletín'],color:'#7a4a1c',pasos:['Salen dos con un maletín cada uno: en uno hay premio y en el otro, carbón.','Uno mira el suyo en el móvil y puede mentir. El otro decide si los cambian.','El premio son 5 turrones. En la segunda ronda, el maletín de oro da 10.','Los demás apuestan quién gana: +3.']});
 CON_SUSPENSE.push('maletin');
 DIB.maletin=()=>`<div class="dib mlm2">${maleta('#c8281c','premio')}</div>`;
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={rehace:1,valida:1,bandos:()=>['mira','decide'].filter(r=>G.j[G.d[r]]).map(r=>({n:quien(r).n,c:quien(r).c,ids:[G.d[r]]})),
  recalcula:(R,s,q)=>{const d=G.d;cierra();if(!Object.keys(R).length)return{};const ap=d.votos;s.forEach(i=>{if(i!==d.mira&&i!==d.decide)ap[i]=d.gana});const p=puntos({mira:d.mira,decide:d.decide},d.gana,ap,d.oro);q.forEach(i=>delete p[i]);return p},
  turno:()=>{if(G.fase!=='jugar')return[];const du=Isla.duelistas(),l=r=>lista().filter(p=>!du||Isla.fichaDe(p)===Isla.fichaDe(G.j[G.d[r]]||p)).map(p=>[p.id,p.n]);return[{k:'mira',t:'Mira su maletín',va:G.d.mira,l:l('mira')},{k:'decide',t:'Decide',va:G.d.decide,l:l('decide')}]},
  /* otra pareja: se reparten de nuevo los maletines, que el de antes ya lo ha visto alguien */
  pon:(k,i)=>{const d=G.d,p=[d.mira,d.decide],n=k==='mira'?0:1,C=G.rep.mal,V=G.rep.mira;if(p[n]===i)return false;if(p[1-n]===i)p.reverse();else p[n]=i;devuelve();p.forEach(x=>C[x]=(C[x]||0)+1);V[p[0]]=(V[p[0]]||0)+1;
   G.mal={con:ROLES[crypto.getRandomValues(new Uint8Array(1))[0]&1],par:p};G.k=azar(4);G.resp={};G.d={q:d.q,mira:p[0],decide:p[1],oro:d.oro,pr:d.pr,ap:d.ap};G.tot=segDe('maletin');G.hasta=Date.now()+G.tot*1000;fase('jugar')}};
 return{PREMIO,APUESTA,ganador,puntos,pareja,maleta,plantea,devuelve,recibe,trato,cierra,intriga,tele,movil,sale};
})();
