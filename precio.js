/* ================= EL PRECIO JUSTO: quien más se acerque sin pasarse =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Precio en unas pocas líneas.
   Tres tipos de ronda en G.d.m: «precio» (se escribe), «duelo» (se toca el más caro o el más barato) y «cesta» (se suma a ojo),
   que siempre es la última. En G.d va lo que se ve: d.it, las cosas {n,d}, sin precio; d.u, la moneda; d.s, sitio y fecha.
   El precio bueno está en G.it, en la tele, y no pasa a G.d hasta que se cierran las respuestas.
   Los productos: tipo|nombre|detalle|precio y, en los de antes, |sitio y año. La foto va por el nombre, en foto-objeto.js. j juguetes · c comida · h casa · e colegio · p pesetas.
   Cada precio se leyó en su fuente; no se añade ninguno a ojo. Los de euros llevan la tienda de TIENDA y la fecha de CUANDO: si se cambian, se cambian también. Un duelo o una cesta son siempre de una sola tienda. */
const Precio=(()=>{
 const CUANDO='diciembre de 2026',TIENDA={j:'Toys"R"Us',c:'Eroski',h:'Eroski',e:'Eroski'};
 const P=`
j|Cocodrilo sacamuelas|El que muerde si tocas la muela mala|24.99
j|Tragabolas|El de los hipopótamos comilones|24.99
j|Operación|El del pitido si tocas el borde|22.99
j|¿Quién es quién?|Juego de mesa|17.99
j|Conecta 4|El de las fichas en vertical|16.99
j|Monopoly|Edición Madrid|24.99
j|Parchís y oca|Los dos juegos en uno|12.99
j|Cluedo|El de descubrir al asesino|29.99
j|Trivial|Edición clásica, con 2.400 preguntas|36.99
j|Scrabble|El original, de formar palabras|27.99
j|Hundir la flota|Agua, tocado y hundido|23.99
j|Jenga|La torre de bloques|18.99
j|Cubo de Rubik|El clásico, de 3 × 3|14.99
j|Play-Doh|Pack de 4 botes de plastilina|3.74
j|Pizarra mágica|De colores, con sellos|16.99
j|Muñeca Nancy|Con vestidos para cambiarla|33.59
j|Magia Borras|La caja de 100 trucos|22.99
j|Simon|El de repetir luces y sonidos|21.99
j|Twister|El tapete de los círculos de colores|21.99
j|Mikado|Palillos de madera de 26 cm|4.99
j|Diábolo|De madera|9.99
j|Una cometa|Con forma de animal|19.99
j|Lince|El juego de mesa, edición familia|31.99
j|Tamagotchi|El original, la mascota virtual|24.99
j|Pictionary|El de dibujar y adivinar|29.99
j|Ajedrez y damas|Los dos juegos en uno|24.99
j|Walkie-talkies|Infantiles, de juguete|49.99
j|Xilófono|De madera, de colores|22.49
j|Pompas de jabón|Un bote de 59 ml|1.49
j|Muelle de colores|El de toda la vida|1.99
j|Risk|El clásico de conquistar el mundo|39.99
j|Bingo|Juego de mesa|14.99
j|Gusy Luz|Se ilumina al apretarle la barriga|17.24
j|Familia Potato|Para montarle la cara|22.99
j|Patito de goma|Para la bañera|1.99
j|Teléfono con cara y ruedas|De arrastre, para los más pequeños|15.99
j|Balón de baloncesto|De goma, talla 7|7.49
j|Reyes Magos de Playmobil|Los tres, con sus regalos|15.99
c|Lata de galletas danesas|454 g; luego sirve de costurero|3.69
c|Cola Cao|El original, bote de 383 g|5.00
c|Nocilla|Vaso de 360 g, de un sabor|4.00
c|Galletas Príncipe|Paquete de 300 g|2.29
c|Donuts|Cuatro, glaseados|2.85
c|Bollycao|Paquete de cuatro|3.09
c|Pantera Rosa|Paquete de tres pastelitos|2.75
c|Avecrem de pollo|Caja de 24 pastillas|2.95
c|Chupa Chups|Bolsa de diez|2.25
c|Sugus|Bolsa de 150 g|2.99
c|Conguitos|Con leche, bolsa de 200 g|4.30
c|Lacasitos|Bolsa de 190 g|3.99
c|Paragüitas de chocolate|Uno, de 11 g|1.09
c|La Casera|Botella de litro y medio|1.29
c|Fanta de naranja|Botella de 2 litros|1.99
c|Leche condensada La Lechera|Lata de 370 g|3.05
c|Flan Royal|Caja para 4 flanes|1.31
c|Galletas Tosta Rica|Caja de 570 g|2.95
c|Galletas Digestive|Caja de 700 g|3.99
c|Horchata|Botella de 1 litro|1.76
c|Natillas de vainilla|Cuatro, de 120 g|2.39
c|Pipas aguasal|Bolsa de 190 g|3.19
c|Sardinas en aceite de oliva|Lata de 115 g|1.99
c|Magdalenas redondas|Paquete de 464 g|3.45
c|Turrón de Alicante|Caja de 250 g|2.90
c|Peladillas|Bolsa de 150 g|2.49
h|Costurero|En caja de metal, con hilos y tijeras|3.50
h|Pinzas de la ropa|De madera, 24|1.45
h|Estropajos verdes|Paquete de tres|2.39
h|Jabón en pastilla|Del de lavar a mano, 226 g|1.22
h|Betún marrón|Una lata|3.35
h|Bolas antipolillas|Bolsa de 20|3.15
h|Fairy|Verde, botella de 654 ml|3.39
h|Abrelatas de palomilla|El que hay que saber usar|6.59
h|Cafetera italiana|De aluminio, para 9 tazas|14.90
h|Carro de la compra|Plegable, de dos ruedas|16.90
h|Paraguas plegable|Automático|9.99
h|Tabla de planchar|De 113 × 34 cm|36.90
h|Radio portátil|La de escuchar el partido|11.90
h|Zapatillas de cuadros|De paño, de estar por casa|10.99
e|Bolígrafos Bic|Cinco Cristal, azules|2.79
e|Boli de cuatro colores|Bic, con el cuerpo metalizado|2.99
e|Plastidecor|Caja de 12|2.19
e|Lápices Alpino|Caja de 12|3.39
e|Gomas Milan|Cuatro, del modelo 430|1.49
e|Compás|Con accesorios, 5 piezas|6.79
e|Regla de 30 cm|Plana y transparente|1.39
e|Tijeras escolares|De 13 cm, con punta roma|4.59
e|Grapadora|Con 400 grapas|8.99
e|Carpeta azul de cartón|Con gomas y solapas|1.99
e|Cuaderno de cuadros|A4, 80 hojas, tapa de plástico|3.59
e|Archivador jaspeado|De cartón, con su caja|3.39
p|Un SEAT 600|Recién salido de fábrica|65000|España, 1957
p|Una barra de pan|De las de diario|9|Lugo, 1977
p|Un kilo de café|En el supermercado|195|Lugo, 1977
p|Un litro de aceite de oliva|En el supermercado|72|Lugo, 1977
p|Un litro de gasolina|En el surtidor|24|Lugo, 1977
p|Una tele pequeña|De 12 pulgadas|10750|Lugo, 1977
p|Un billete sencillo de metro|Un solo viaje|3|Madrid, 1970
p|Un café en el bar|Justo antes del euro|140|Madrid, 2001
p|El periódico|Justo antes del euro|150|España, 2001
p|Una entrada de cine|Justo antes del euro|825|España, 2001
p|Un menú del día|Justo antes del euro|1100|España, 2001`.trim().split('\n').map(l=>{const [c,n,d,a,s]=l.split('|');return{id:n+(s?' '+s:''),c,n,d,a:+a,s:s||'',an:s?s.slice(-4):'',t:TIENDA[c]||''}});
 const VISTOS='calo-precios',CESTAS={c:['La cesta de la compra',4],j:['La carta a los Reyes',3],h:['Cosas de casa',3],e:['La vuelta al cole',3]};
 const al=l=>l[Math.floor(Math.random()*l.length)],mezcla=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const miles=t=>t.replace(/\B(?=(\d{3})+$)/g,'.'),cifra=(v,u)=>u==='€'?(([e,c])=>miles(e)+','+c)(Number(v).toFixed(2).split('.')):miles(String(Math.round(v)));
 const din=(v,u)=>cifra(v,u)+(u==='€'?' €':Math.round(v)===1?' peseta':' pesetas');
 const cent=v=>Math.round(v*100)/100;
 /* ---- puntos ---- l:[{id,v}], a: el precio. Los que no se pasan cobran como en «El que más se acerque»; quien se pasa cuenta como rival superado.
    Si se pasan todos, 2 para quien menos se pase. Clavarlo, +2: por debajo, a 5 céntimos o a un 1 % */
 const pasa=(v,a)=>cent(v-a)>0,margen=(a,u)=>u==='€'?Math.max(.05,a*.01):a*.01,clava=(v,a,u)=>!pasa(v,a)&&cent(a-v)<=margen(a,u);
 function reglas(l,a,n,u,eq){
  const den=l.filter(o=>!pasa(o.v,a)),p={};if(!l.length)return p;
  if(!den.length){const m=Math.min(...l.map(o=>o.v));l.forEach(o=>{if(o.v===m)p[o.id]=2});return p}
  const r=Reglas.cercania(den.map(o=>({id:o.id,x:o.v})),Math.max(n||0,l.length),eq);den.forEach(o=>{if(r[o.id])p[o.id]=r[o.id]+(clava(o.v,a,u)?2:0)});return p}
 /* ---- qué toca ---- se gastan todos antes de repetir, y al acabarse se guarda la mitad más reciente */
 const memo0=()=>{let m={};try{m=JSON.parse(localStorage.getItem(VISTOS))||{}}catch(e){}return{v:Array.isArray(m.v)?m.v:[],n:+m.n||0,a:+m.a||0}};
 function libres0(M,f,k){const de=P.filter(f);let l=de.filter(p=>!M.v.includes(p.id));if(l.length<k){const ids=de.map(p=>p.id),q=M.v.filter(i=>ids.includes(i)),ult=M.v.slice(-20)/* dos partidas largas: eso no vuelve nunca, aunque falte */,tira=q.slice(0,Math.max(k-l.length,q.length-Math.floor(de.length/2))).filter(i=>!ult.includes(i));M.v=M.v.filter(i=>!tira.includes(i));l=de.filter(p=>!M.v.includes(p.id))}return l}
 const parecidos=(a,b)=>{const r=Math.max(a.a,b.a)/Math.min(a.a,b.a);return a!==b&&a.t===b.t&&r>=1.06&&r<=3.5};
 function pareja(M){
  const l=mezcla(libres0(M,p=>!p.an,8));for(const a of l){const b=l.find(b=>parecidos(a,b));if(b)return[a,b]}
  const a=P[0];return[a,P.find(b=>!b.an&&parecidos(a,b))]}
 /* el tipo se queda fijo en cada ronda aunque se cambie la pregunta o se recargue la tele */
 function tipo(M,r){const t={r,h:G.hechos.length,t:r>=rondas()?'cesta':M.n++%2?'duelo':'precio',a:0};if(t.t==='precio')t.a=M.a++%2;return t}
 function saca(M,t){
  if(t.t==='duelo')return{l:pareja(M)};
  if(t.t==='precio')return{l:[al(libres0(M,p=>!!p.an===!!t.a,1))]};
  const op=Object.keys(CESTAS).map(c=>[c,libres0(M,p=>p.c===c&&p.a<=150,CESTAS[c][1])]),mx=Math.max(...op.map(o=>o[1].length)),[c,li]=al(op.filter(o=>o[1].length>=Math.min(mx,8)));
  return{l:mezcla(li).slice(0,CESTAS[c][1]),c}}
 /* lo de la ronda que viene se elige ya, para que la tele adelante sus fotos: con el cartel puesto o mientras se juega la de antes */
 let cola=null;
 function prepara(){const r=G.ronda+1,h=G.hechos.length;if(cola&&cola.r===r&&cola.h===h)return;if(r>rondas()){cola=null;return}const M=memo0(),t=tipo(M,r);cola={r,h,k:t.t+t.a,...saca(M,t)};FotoObj.trae(cola.l.map(p=>p.n))}
 function plantea(){
  const M=memo0(),ve=p=>({n:p.n,d:p.d}),t=G.prt&&G.prt.r===G.ronda&&G.prt.h===G.hechos.length?G.prt:G.prt=tipo(M,G.ronda),x=cola&&cola.k===t.t+t.a&&!cola.l.some(p=>M.v.includes(p.id))?cola:saca(M,t),l=x.l;let d;cola=null;
  if(t.t==='duelo'){const mas=Math.random()<.5?1:0,k=(l[0].a>l[1].a)===!!mas?0:1;G.it={a:l[k].a,ok:k,pr:l.map(p=>p.a)};d={t:'¿Más caro o más barato?',mas,q:mas?'¿Cuál es más caro?':'¿Cuál es más barato?'}}
  else if(t.t==='cesta'){G.it={a:cent(l.reduce((s,p)=>s+p.a,0)),pr:l.map(p=>p.a)};d={t:'El escaparate',c:CESTAS[x.c][0],q:'¿Cuánto suma todo?'}}
  else{G.it={a:l[0].a,pr:[l[0].a]};d={t:t.a?'El precio de antes':'El precio',q:'¿Cuánto '+(t.a?'costaba':'cuesta')+'?'}}
  M.v.push(...l.map(p=>p.id));try{localStorage.setItem(VISTOS,JSON.stringify(M))}catch(e){}prepara();
  const an=l[0].an;return{...d,m:t.t,u:an?'pts':'€',s:an?'En '+l[0].s:'Precio en '+l[0].t+', '+CUANDO,it:l.map(ve),sg:cola?cola.l.map(p=>p.n):[]}}
 function recibe(p,v){
  if(G.fase!=='jugar'||typeof v!=='number'||!isFinite(v))return;if(G.d.m==='duelo')return v===0||v===1?v:undefined;
  if(v<0||v>9999999)return;return G.d.u==='€'?cent(v):Math.round(v)}
 function cierra(ids){
  const d=G.d,R=G.resp,a=G.it.a,pts={};d.res=Object.fromEntries(ids.map(i=>[i,R[i]]));d.pr=G.it.pr;d.por={};
  if(d.m==='duelo'){d.ok=G.it.ok;d.sol=d.it[d.ok].n+': '+din(a,d.u);ids.forEach(i=>{if(R[i]===d.ok)pts[i]=3});repartir(pts);return}
  d.sol=din(a,d.u);d.a=a;const l=ids.map(i=>({id:i,v:R[i]})),p=reglas(l,a,G.n,d.u,deEquipos());
  l.forEach(o=>{const m=din(Math.abs(cent(a-o.v)),d.u);d.por[o.id]=pasa(o.v,a)?(p[o.id]?'Es quien menos se pasa: ':'Se pasa ')+m:!cent(a-o.v)?'¡Exacto! +2':clava(o.v,a,d.u)?`Clavado, a ${m}: +2`:'Le falta'+(/^1 /.test(m)?' ':'n ')+m});
  repartir(p)}

 /* ---- el momento de concurso: el precio sube y va dejando a la gente atrás ---- */
 let T0=0,DUR=0,pas=new Set(),raf=0,ult=0;
 function sube(){
  G.paso=1;const q=quieto();T0=performance.now()+(q?300:900);DUR=q?500:G.d.m==='duelo'?3600:5600;pas=new Set();ult=0;clearTimeout(tPaso);fase('suspense');if(!q)drumroll((DUR+900)/1000);
  cancelAnimationFrame(raf);cuadro();tPaso=setTimeout(()=>{G.paso=2;cuadro(1);hit(0,.6,.3,300);tPaso=setTimeout(revelar,q?900:1900)},DUR+(q?300:950))}
 /* deprisa al principio y con suspense al final. Se mira la hora, no los cuadros: si se repinta la pantalla sigue por donde iba */
 function cuadro(fin){
  if(!G||G.fase!=='suspense'||G.juego!=='precio')return;const d=G.d,t=performance.now(),x=fin?1:Math.max(0,Math.min(1,(t-T0)/DUR)),y=1-(1-x)**2.6;
  if(d.m==='duelo'){const mx=Math.max(...d.pr);d.pr.forEach((p,i)=>{const e=$('prn'+i),v=Math.min(p,mx*y);if(e){e.textContent=din(v>=p?p:v,d.u);e.classList.toggle('para',v>=p)}});if(fin){const c=$('pr'+d.ok);if(c)c.classList.add('bien')}}
  else{const v=x>=1?d.a:Math.min(d.a,d.a*y),e=$('prn');if(e)e.textContent=din(v,d.u);
   document.querySelectorAll('[data-pv]').forEach(f=>{const w=+f.dataset.pv,k=f.dataset.p,at=w<v||x>=1&&!pasa(w,d.a);f.classList.toggle('atras',at&&!(x>=1&&!pasa(w,d.a)&&w===mejor0()));f.classList.toggle('pasa',x>=1&&pasa(w,d.a));f.classList.toggle('cerca',x>=1&&w===mejor0());
    if(at&&!pas.has(k)){pas.add(k);if(!fin&&t-ult>90){ult=t;tone(420+pas.size*45,.1,'square',.1)}}})}
  if(!fin&&x<1&&!quieto())raf=requestAnimationFrame(()=>cuadro())}
 const mejor0=()=>{const v=Object.values(G.d.res),b=v.filter(x=>!pasa(x,G.d.a));return b.length?Math.max(...b):Math.min(...v)};

 /* ---- la tele ---- */
 const cosa=(o,i,pr)=>`<div class="prcosa" ${i===undefined?'':`id="pr${i}"`}><span class="prdib" aria-hidden="true">${FotoObj.de(o.n)}</span><b>${esc(o.n)}</b><small>${esc(o.d)}</small>${pr===undefined?'':`<i class="pretq" ${typeof pr==='string'?`id="${pr}"`:''}>${typeof pr==='string'?'¿?':din(pr,G.d.u)}</i>`}</div>`;
 const sitio=()=>`<p class="prsitio">${esc(G.d.s)}${G.d.u==='pts'?' · en pesetas':''}</p>`;
 function tele(){const d=G.d;
  return `<div class="card pr ${d.m}">${d.m==='duelo'?`<div class="q">${esc(d.q)}</div>`:`<p class="prtit">${esc(d.c||d.t)}</p>`}<div class="prcosas n${d.it.length}">${d.it.map(o=>cosa(o)).join(d.m==='duelo'?'<em class="pro">o</em>':'')}</div>${d.m==='duelo'?'':`<div class="q2">${esc(d.q)} <b>¡Sin pasarse!</b></div>`}${sitio()}</div>`}
 function fin(tap){const d=G.d,l=Object.entries(d.res||{}),marca=(i,h,v)=>h.replace('<div class="fl',`<div data-p="${esc(i)}" data-pv="${v}" class="fl`);
  if(d.m==='duelo'){
   const dice=k=>l.filter(o=>o[1]===k).map(([i])=>G.j[i]?`<span class="prv" style="--c:${G.j[i].c}">${esc(G.j[i].n)}${!tap&&(d.pts||{})[i]?` <u>+${d.pts[i]}</u>`:''}</span>`:'').join('');
   return `<div class="card pr duelo fin"><div class="q2">${esc(d.q)}</div><div class="prcosas n2">${d.it.map((o,i)=>`<div class="prlado">${cosa(o,i,tap?'prn'+i:d.pr[i]).replace('class="prcosa"',`class="prcosa ${!tap&&i===d.ok?'bien':''}"`)}<div class="prvs">${dice(i)}</div></div>`).join('')}</div>${sitio()}</div>`}
  l.sort((a,b)=>tap?a[1]-b[1]:pasa(a[1],d.a)-pasa(b[1],d.a)||Math.abs(a[1]-d.a)-Math.abs(b[1]-d.a));
  const mucha=l.length>8,dt=v=>din(v,d.u)+(!tap&&mucha?pasa(v,d.a)?' · se pasa':clava(v,d.a,d.u)?' · clavado':'':'');
  return `<div class="card pr ${d.m} fin ${mucha?'mucha':''}"><div class="prres">${d.m==='cesta'?`<div class="prcosas n${d.it.length} mini">${d.it.map((o,i)=>cosa(o,undefined,tap?undefined:d.pr[i])).join('')}</div>`:`<div class="q2"><span class="prdib">${FotoObj.de(d.it[0].n)}</span> ${esc(d.it[0].n)}</div>`}<div class="ans" id="prn">${tap?din(0,d.u):esc(d.sol)}</div></div>${mucha?'':sitio()}<div class="filas">${l.slice(0,AFORO).map(([i,v],k)=>marca(i,fila(i,dt(v),tap,k),v)).join('')}</div>${l.length?'':'<p class="note">Nadie ha dicho nada</p>'}</div>`}

 /* ---- el móvil ---- */
 const CENT=['00','25','50','75','95','99'],lee=()=>{const e=String(bor.pe||'').trim(),c=String(bor.pc||'').trim();if(!e&&!c)return null;return E.d.u==='€'?cent((+e||0)+(c?+c.padEnd(2,'0')/100:0)):+e||0};
 const dices=()=>{const v=lee();return v===null?'Si te pasas, no cobras':'Dices '+din(v,E.d.u)};
 function form(){
  FotoObj.trae([...E.d.it.map(o=>o.n),...(E.d.sg||[])]);const d=E.d,q=pregunta(d.q)+(d.m==='cesta'?'':`<p class="prsm">${esc(d.s)}</p>`)/* en la cesta hace falta el sitio: la fecha está en la tele */;
  if(d.m==='duelo')return q+`<div class="prds">${d.it.map((o,i)=>`<button data-m="prtoca" data-i="${i}" aria-pressed="${!!env&&env.v===i}"><span class="prdib" aria-hidden="true">${FotoObj.de(o.n)}</span><b>${esc(o.n)}</b><small>${esc(o.d)}</small></button>`).join('')}</div>${edita?mvDejar():''}`;
  const en=(id,t,v,m,ph)=>`<label><input id="${id}" class="tin" inputmode="numeric" pattern="[0-9]*" maxlength="${m}" autocomplete="off" enterkeyhint="send" placeholder="${ph}" value="${esc(v||'')}"><span>${t}</span></label>`;
  return q+`<ul class="prl n${d.it.length}">${d.it.map(o=>`<li><span class="prdib" aria-hidden="true">${FotoObj.de(o.n)}</span><div><b>${esc(o.n)}</b><small>${esc(o.d)}</small></div></li>`).join('')}</ul>`+
   (d.u==='€'?`<div class="prx">${en('pre','euros',bor.pe,7,'0')}<b aria-hidden="true">,</b>${en('prc','céntimos',bor.pc,2,'00')}</div><div class="prq" role="group" aria-label="Céntimos">${CENT.map(c=>`<button data-m="prcent" data-i="${c}">,${c}</button>`).join('')}</div>`:`<div class="prx una">${en('pre','pesetas',bor.pe,7,'0')}</div>`)+
   `<p class="note" id="prv" role="status">${dices()}</p>${mvEnviar('precio')}`}
 const dice=v=>E.d.m==='duelo'?E.d.it[v].n:din(v,E.d.u);
 const pie=id=>{const d=E.d,v=(d.res||{})[id];return v===undefined?'':`<p>${E.uno?'Dijisteis':'Tú dijiste'} ${d.m==='duelo'?'«'+esc(d.it[v].n)+'»':din(v,d.u)}${d.m!=='duelo'&&pasa(v,d.a)?(E.uno?', y os pasasteis':', y te pasaste'):''}.</p>`};
 const pinta=()=>{const e=$('prv');if(e)e.textContent=dices();const x=$('mverr');if(x)x.textContent=''};
 document.addEventListener('input',e=>{const i=e.target.id;if(i!=='pre'&&i!=='prc')return;const v=e.target.value,n=v.replace(/\D/g,'');
  /* quien escribe «12,5» de un tirón: la coma salta a los céntimos */
  if(i==='pre'&&$('prc')&&/^\s*\d*[.,]\d{0,2}$/.test(v)){const [a,b]=v.trim().split(/[.,]/);e.target.value=bor.pe=a;$('prc').value=bor.pc=b;$('prc').focus()}
  else{if(n!==v)e.target.value=n;bor[i==='pre'?'pe':'pc']=n}
  mvGuarda();pinta()});
 Object.assign(ACM,{prtoca:b=>manda(+b.dataset.i),prcent:b=>{bor.pc=b.dataset.i;$('prc').value=bor.pc;vibra(15);mvGuarda();pinta()},
  precio(){const v=lee();if(v===null){mvFalla(E.d.u==='€'?'Escribe cuántos euros.':'Escribe cuántas pesetas.',$('pre'));return}manda(v)}});

 const ULT='Clavarlo da 2 más. «¿Más caro o más barato?» se toca: acertar da 3. Precios de Eroski y Toys"R"Us, '+CUANDO+'.';
 JUEGOS.push({id:'precio',min:2,seg:30,mas:6,grupo:'movil',que:'Cuánto cuesta algo, o cuánto costaba: sin pasarse',tono:['rapido'],name:'El precio justo',wl:['El precio','justo'],color:'#2f6b3a',
  pasos:['Escribid en el móvil cuánto cuesta. ¡Sin pasaros!','Quien se pasa no cobra. Los demás, más turrones cuanto más cerca.','Con 4 o más, el 1.º suma 2 extra y el 2.º, 1. Si os pasáis todos, 2 para quien menos.',ULT],
  eqp:['Escribid en el móvil cuánto cuesta. ¡Sin pasaros!','Solo cobra el equipo que más se acerque sin pasarse: 5 turrones.','Si os pasáis todos, 2 para quien menos se pase.',ULT]});
 CON_SUSPENSE.push('precio');
 DIB.precio=()=>dibu(`<path d="M100 40C84 14 128 6 124 30" stroke-width="5"/><g transform="rotate(-10 100 110)"><path d="M58 62 100 34l42 28v112H58Z" fill="#f0b428"/><circle cx="100" cy="62" r="8" fill="#f3ead2"/><path d="M122 98c-24-14-46 0-46 22s24 36 46 20M66 114h38M66 128h34" stroke="#a8261c" stroke-width="9"/></g><path d="M24 74 38 82M18 108h16M26 142l14-8M176 66l-14 10M184 100h-16M178 136l-14-8" stroke-width="5"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 return{P,reglas,prepara,plantea,recibe,cierra,sube,tele,fin,form,dice,pie,din}})();
