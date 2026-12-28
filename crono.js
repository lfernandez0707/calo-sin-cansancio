/* ================= EL CRONÓMETRO CIEGO: parar en el segundo exacto, sin ver los números =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Crono en unas pocas líneas.
   Cada móvil mide con su propio reloj (performance.now, al apoyar el dedo) y manda solo el resultado: la red no influye.
   Nada puede dar pistas del tiempo mientras se juega: ni música, ni reloj de ronda, ni dibujos que se muevan, ni en la tele
   ni en el móvil. Y nadie ve su marca hasta que la enseña la tele. En G.resp van milisegundos; en G.d.res, centésimas. */
const Crono=(()=>{
 const OBJ=[1000,700,1500,1200,900],VES=[3000,2000,1000],CLAVA=10,PASO=1,TOPE=8000;/* OBJ y CLAVA en centésimas; VES (cuándo se apagan los números) y TOPE en milisegundos */
 const cifra=c=>(c/100).toFixed(2).replace('.',','),marca=c=>c<0?'Sin marca':cifra(c)+' s';
 /* pasarse es la centésima siguiente a la pedida: 10,009 s es un 10,00 */
 const centesimas=ms=>Math.floor(ms/10);
 /* de peor a mejor: sin marca, los pasados (de más a menos) y los que no se pasan (de menos a más) */
 const nota=(c,o)=>c<0?-1e9:c>o?-1e6-(c-o):c,orden=(res,o)=>Object.keys(res).sort((a,b)=>nota(res[a],o)-nota(res[b],o));

 /* ================= DIBUJO: un cronómetro con los ojos vendados ================= */
 const reloj=cls=>`<svg class="crnd ${cls||''}" viewBox="0 0 240 262" aria-hidden="true" fill="none" stroke="#1b120c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M70 214 54 246h-22M170 214l16 32h22" stroke-width="9"/><path d="M38 132 10 112M202 132l28 22" stroke-width="9"/><circle cx="9" cy="108" r="9" fill="#fff6dc"/><circle cx="232" cy="158" r="9" fill="#fff6dc"/><path d="M104 14h32v26h-32Z" fill="#d3a03c"/><path d="M96 6h48v16H96Z" fill="#c8281c"/><path d="m184 56 16-16 14 14-16 16Z" fill="#d3a03c"/><circle cx="120" cy="132" r="94" fill="#c8281c"/><circle cx="120" cy="132" r="74" fill="#fff6dc"/><path d="M120 66v12M120 186v12M54 132h12M174 132h12" stroke-width="7"/><path d="M50 106q70-22 140 0l-3 34q-67-18-134 0Z" fill="#1f6f78"/><path d="m188 108 30-14-8 22 16 14-38-2Z" fill="#1f6f78"/><path d="M66 122q20-7 34-7M126 115q20 0 40 6" stroke="#fff8" stroke-width="4"/><path d="M92 162q28 24 56 0" stroke-width="7"/><path d="M104 170q16 10 32 0v6q-16 14-32 0Z" fill="#c8281c" stroke-width="4"/></svg>`;

 /* ================= TELE ================= */
 /* cada ronda los números se apagan antes: a los 3, 2 y 1 segundos */
 const ve=d=>VES.includes(d&&d.ve)?d.ve:VES[0],seg1=d=>ve(d)/1000+(ve(d)>1000?' segundos':' segundo');
 function plantea(){const o=OBJ[G.prueba?3:(G.ronda-1)%OBJ.length];return{q:'Para el cronómetro en '+cifra(o)+' segundos',obj:o,ve:G.prueba?VES[0]:VES[Math.min(2,G.ronda-1)%3]}}
 const va=()=>!!G&&G.juego==='crono'&&!G.desem,callada=()=>va()&&G.fase==='jugar';
 /* una respuesta por persona: la primera es la que vale */
 function recibe(p,v){if(G.resp[p.id]!==undefined||!v)return null;if(v.x)return{x:1};return Number.isFinite(v.ms)&&v.ms>=0&&v.ms<120000?{ms:Math.round(v.ms*10)/10}:null}
 /* cerrar antes deja tiempo para un intento entero; al volver a tocar, se cierra ya */
 function pronto(){const s=G.d.obj/100+6;if(G.d.ul){cerrar();return}G.d.ul=1;if(!G.hasta||quedan()>s){G.hasta=Date.now()+s*1000;G.tot=s}sello('¡Último intento!');emitir()}
 function cierra(ids){
  const o=G.d.obj,R=G.resp,res={},eq=deEquipos();ids.forEach(i=>res[i]=R[i].x?-1:centesimas(R[i].ms));G.d.res=res;
  const l=ids.filter(i=>res[i]>=0&&res[i]<=o).map(i=>({id:i,x:res[i]}));let pts={};G.d.por={};
  if(l.length){pts=Reglas.cercania(l,G.n,eq);l.forEach(q=>{if(pts[q.id]&&o-q.x<=CLAVA)pts[q.id]+=2});pts=motivos(l,pts,'Clavado')}
  const pas=ids.filter(i=>res[i]>o),m=Math.min(...pas.map(i=>res[i]));
  pas.forEach(i=>{const solo=!l.length&&res[i]===m;if(solo)pts[i]=2;G.d.por[i]='Se pasa por '+cifra(res[i]-o)+(solo?': quien menos, +2':'')});
  ids.filter(i=>res[i]<0).forEach(i=>G.d.por[i]='Dos veces fuera del juego');
  const g=l.length?l.filter(q=>q.x===Math.max(...l.map(q=>q.x))).map(q=>q.id):[];
  G.d.sol=!ids.length?'Nadie lo ha parado':g.length?g.map(i=>G.j[i].n).join(' y ')+', en '+cifra(res[g[0]]):pas.length?'¡Os habéis pasado todos!':'Nadie tiene marca';repartir(pts)}
 /* salen de uno en uno, del peor al mejor. El mejor se guarda para el final */
 const cada=n=>n>8?420:750;
 function suspense(){
  const n=Object.keys(G.d.res).length-1,t=700+n*cada(n);G.paso=1;fase('suspense');for(let i=0;i<n;i++)tone(330+i*(420/Math.max(1,n)),.1,'square',.06,.5+i*cada(n)/1000);
  tPaso=setTimeout(()=>{G.paso=2;const s=document.querySelector('.hoja.susp'),e=$('intriga');if(s)s.classList.add('redoble');if(e)e.textContent=intriga();drumroll(1.9);tPaso=setTimeout(revelar,2000)},t+500)}
 const intriga=()=>G.paso>1?'¿Y quién falta?':'Del peor al mejor';
 function teleJuega(){const d=G.d;return `<section class="hoja juego crnt">${cab('El cronómetro ciego')}<div class="centro"><div class="card crnc"><div>${reloj()}</div><div><p class="q2">Parad en</p><div class="ans">${cifra(d.obj)}</div><p class="q2">segundos, sin pasaros</p></div></div></div><div class="pie"><span class="note">Cada uno en su móvil, cuando quiera. ${ve(d)===1000?'Esta vez, al segundo':'A los '+ve(d)/1000+' segundos'} se apagan los números. ¡No vale contar en voz alta!</span></div></section>`}
 /* la regla: cada marca cae en su sitio, con la meta en rojo. Sale en el mismo orden que la lista; la mejor, al final */
 function regla(d,l,tap){const o=d.obj,a=o-250,b=o+100,X=c=>Math.max(0,Math.min(100,(c-a)/(b-a)*100)),m=l.filter(i=>d.res[i]>=0);
  return `<div class="crnr" aria-hidden="true"><i style="left:${X(o)}%"><b>${cifra(o)}</b></i>${[-200,-100,100].map(k=>`<u style="left:${X(o+k)}%">${k>0?'+':''}${k/100}</u>`).join('')}${m.map((i,k)=>`<span class="${d.res[i]>o?'pasa':''}" style="left:${X(d.res[i])}%;--c:${G.j[i].c};--i:${tap?l.indexOf(i):k};top:${4+(k%3)*24}%">${caraSVG(G.j[i].f,G.j[i].c)}</span>`).join('')}</div>`}
 function teleFin(tap){
  const d=G.d,r=orden(d.res||{},d.obj),mejor=r[r.length-1],ve=tap?r.slice(0,-1):r.slice().reverse(),n=ve.length;
  return `<div class="card crnf ${tap?'crns':''}" style="--cada:${cada(n)}ms"><div class="q2">${esc(d.q)}</div>${regla(d,ve,tap)}<div class="ans m" ${tap?'id="intriga"':''}>${tap?intriga():esc(d.sol||'')}</div><div class="filas ${r.length>8?'densas':''}">${ve.map((i,k)=>fila(i,marca(d.res[i]),tap,k)).join('')}${tap&&mejor?`<div class="fl crnq" style="--c:#1b120c;--i:${n}"><b>¿Quién?</b><span>?,??</span></div>`:''}</div></div>`}

 /* ================= MÓVIL ================= */
 let t0=0,cuadro=0;const lee=()=>{try{const o=JSON.parse(memo('crono'));return o&&o.k===E.k?o:{k:E.k,n:0}}catch(e){return{k:E.k,n:0}}},pon=o=>memo('crono',JSON.stringify(o));
 const mio=()=>!!(M&&E&&E.juego==='crono'&&E.fase==='jugar'&&M.dentro&&!M.echado);
 function cuenta(){cancelAnimationFrame(cuadro);const f=()=>{const e=$('crnn');if(!t0||!e)return;const t=performance.now()-t0;if(t>=ve(E.d)){e.textContent='?,??';e.classList.add('ciego');return}e.textContent=cifra(centesimas(t));cuadro=requestAnimationFrame(f)};f()}
 let tope=0;
 function empieza(){
  const falta=fin?(fin-Date.now())/1000:999;if(falta<E.d.obj/100+1.5){toast('Ya no da tiempo a otro intento');return}
  t0=performance.now();pon({...lee(),corre:1});despierta();clearTimeout(tope);tope=setTimeout(()=>{if(t0)para()},E.d.obj*10+TOPE);pintarM();cuenta()}
 function para(){const t=performance.now()-t0;if(t<800)return;/* un doble toque sin querer */t0=0;clearTimeout(tope);cancelAnimationFrame(cuadro);pon({...lee(),corre:0,ya:1});manda({ms:t})}
 /* pantalla bloqueada, otra aplicación o página recargada: el intento no vale. La primera vez se repite */
 function corta(){t0=0;clearTimeout(tope);cancelAnimationFrame(cuadro);const o=lee();o.corre=0;o.n++;pon(o);if(o.n>1)manda({x:1});else pintarM()}
 function movil(p){
  const o=lee();if(o.corre&&!t0){o.corre=0;o.n++;pon(o)}
  if(env||p.ok){const no=env&&env.v&&env.v.x;return['<div class="crnz">'+espera(no?'Sin marca':'¡Parado!',(no?'Has salido dos veces del juego en pleno intento.':'Tu tiempo saldrá en la tele. ¡No digas nada, que otros siguen contando!')+(pend?'</p><p class="yendo">Enviando…':'</p><p class="llego">✓ La tele ya lo tiene.'),no?8:7)+'</div>','crnZ'+!!pend+E.k]}
  if(o.n>1&&!t0)return[espera('Sin marca','Has salido dos veces del juego en pleno intento.',8)+'<button class="btn" data-m="crnx">Avisar a la tele</button>','crnX'+E.k];
  const c=!!t0;return[`<div class="crnm"><h2>Para en <b>${cifra(E.d.obj)}</b></h2><div class="crnn" id="crnn" aria-hidden="true">0,00</div><button type="button" class="crnb ${c?'va':''}" data-crono="${c?'para':'ya'}">${c?'¡Para!':'Empezar'}</button><p>${o.n&&!c?'<b>Se cortó el intento.</b> Puedes repetirlo una vez.':c?'Sin pasarte.':'A '+(ve(E.d)===1000?'l segundo':'los '+seg1(E.d))+' se apagan los números. Solo hay un intento.'}</p></div>`,(c?'crnC':'crnL')+E.k+o.n]}
 const pieM=()=>{const c=(E.d.res||{})[M.id];return c===undefined?'':`<p>${c<0?'Sin marca esta vez.':(E.uno?'Parasteis en ':'Paraste en ')+marca(c)+(c>E.d.obj?(E.uno?', os pasáis por ':', te pasas por ')+cifra(c-E.d.obj):'')+'.'}</p>`};
 const pulsa=b=>{if(!mio())return;if(b.dataset.crono==='ya'){if(!t0&&!env)empieza()}else if(t0)para()};
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-crono]');if(!b||e.isPrimary===false||e.button)return;e.preventDefault();pulsa(b)});
 document.addEventListener('keydown',e=>{const b=(e.key==='Enter'||e.key===' ')&&!e.repeat&&e.target.closest&&e.target.closest('[data-crono]');if(b){e.preventDefault();pulsa(b)}});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.crnm'))e.preventDefault()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&t0)corta()});addEventListener('pagehide',()=>{if(t0)corta()});
 ACM.crnx=()=>{if(!env)manda({x:1})};

 JUEGOS.push({id:'crono',min:2,seg:45,grupo:'movil',que:'Parar en 10,00 segundos sin ver los números',tono:['rapido'],name:'El cronómetro ciego',wl:['El cronómetro','ciego'],color:'#1f6f78',
  pasos:['Cada uno en su móvil: pulsad Empezar y parad en el tiempo que pide la tele. Solo hay un intento.','Los números se apagan a los 3 segundos, y en cada ronda antes: a los 2 y al segundo. Contad por dentro, sin relojes.','Cuanto más cerca sin pasarse, más turrones. Con 4 o más, el 1.º suma 2 extra y el 2.º, 1. A una décima o menos, 2 más.','Quien se pasa no cobra. Si os pasáis todos, 2 para quien menos.'],
  eqp:['En el móvil, pulsad Empezar y parad en el tiempo que pide la tele. Hay un intento por móvil.','Los números se apagan a los 3 segundos, y en cada ronda antes: a los 2 y al segundo. Contad por dentro, sin relojes.','Solo cobra quien más se acerque sin pasarse: 5 turrones. A una décima o menos, 2 más.','Quien se pasa no cobra. Si os pasáis todos, 2 para quien menos.']});
 CON_SUSPENSE.push('crono');
 DIB.crono=()=>`<div class="dib crnx">${reloj()}</div>`;
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 return{OBJ,CLAVA,cifra,centesimas,orden,plantea,callada,recibe,pronto,cierra,suspense,teleJuega,teleFin,movil,pie:pieM,corriendo:()=>!!t0}
})();
