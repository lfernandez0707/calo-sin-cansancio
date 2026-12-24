/* ================= EL PRECIO JUSTO: quien más se acerque sin pasarse =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Precio en unas pocas líneas.
   Tres tipos de ronda en G.d.m: «precio» (se escribe), «duelo» (se toca el más caro o el más barato) y «cesta» (se suma a ojo),
   que siempre es la última. En G.d va lo que se ve: d.it, las cosas {e,n,d}, sin precio; d.u, la moneda; d.s, sitio y fecha.
   El precio bueno está en G.it, en la tele, y no pasa a G.d hasta que se cierran las respuestas.
   Los productos: tipo|dibujo|nombre|detalle|precio y, en los de antes, |sitio y año. c comida · j juguetes · h casa · t aparatos · p pesetas.
   Cada precio se leyó en su fuente; no se añade ninguno a ojo. Los de euros llevan la fecha de CUANDO: si se cambian, se cambia también. */
const Precio=(()=>{
 const CUANDO='En una tienda de España, diciembre de 2026';
 const P=`
c|🥜|Turrón de Alicante|Caja de 250 g|2.90
c|🥥|Turrón de coco|Caja de 200 g|1.90
c|🍫|Turrón de chocolate crujiente|Tableta de 250 g|1.95
c|🍬|Peladillas|Bolsa de 150 g|2.49
c|🍰|Pan de Cádiz de mazapán|Caja de 350 g|5.09
c|🎁|Surtido de mantecados y polvorones|Caja grande, de 1,33 kg|20.95
c|🍞|Panettone clásico|Caja de 500 g|4.59
c|🦐|Langostinos cocidos|Bandeja de 900 g|9.49
c|🍖|Un jamón curado entero|Pieza de 7 a 8 kg|79.00
c|🍇|Uvas blancas sin pepitas|Medio kilo, para las campanadas|2.80
c|🍊|Mandarinas|Malla de 1 kg|1.69
c|🍌|Plátanos de Canarias|1 kg|2.29
c|🥚|Una docena de huevos|Talla L|3.05
c|🏺|Aceite de oliva virgen extra|Botella de 1 litro|4.00
c|🥛|Leche entera|Un cartón de 1 litro|1.15
c|🍚|Azúcar blanco|Paquete de 1 kg|0.85
c|🥖|Una barra de pan|Baguette de 220 g|0.57
c|🍕|Pizza congelada de mozzarella|335 g|3.95
c|🍗|Croquetas de pollo congeladas|Bolsa de 500 g|4.30
c|🍪|Galletas María|Cuatro paquetes de 200 g|1.35
c|☕|Café molido natural|Paquete de 500 g|4.40
c|🍯|Miel de mil flores|Tarro de 1 kg|5.00
c|🍫|Chocolate a la taza instantáneo|Bolsa de 350 g|2.30
c|🐻|Ositos de gominola|Bolsa de 100 g|1.35
c|🍭|Un bote enorme de gominolas|Tarrina de 1 kg|11.99
c|💧|Agua mineral|Botella de litro y medio|0.44
c|🍹|Zumo de naranja con pulpa|Cartón de 1 litro, de nevera|2.09
c|🥔|Patatas fritas de bolsa|150 g, lisas|1.15
c|🌻|Pipas aguasal|Bolsa de 200 g|1.10
c|🍮|Flanes de huevo|Cuatro unidades|1.55
j|❓|El clásico juego de preguntas y quesitos|De mesa, en caja|26.49
j|✏️|Juego de mesa de dibujar y adivinar|Con tablero y tarjetas|20.99
j|🃏|Juego de cartas de colores y números|Versión de echarse faroles|9.99
j|🛴|Patinete plegable|Infantil, desde 3 años|29.95
j|🚲|Bici sin pedales|De 2 a 5 años|36.99
j|⛑️|Casco de bici infantil|Con talla ajustable|17.99
j|🎨|Un bote de plastilina|85 g, de un color|1.00
j|🍳|Cocinita con plastilina|Desde 3 años|37.95
j|✈️|Avión teledirigido|Desde 8 años|39.99
j|🚑|Ambulancia con muñecos|Desde 4 años|27.99
j|⚽|Campo de fútbol con jugadores|De juguete, desde 5 años|36.99
j|👶|Muñeco bebé|De 30 cm, con seis funciones|19.99
j|🌷|Ramo de tulipanes para construir|De piezas, para adultos|41.00
j|🦎|Lagarto trepador teledirigido|Desde 4 años|29.99
j|🎒|Mochila escolar|De 20 litros|29.90
h|🔋|Diez pilas|De las AA, alcalinas|2.29
h|🧻|Papel higiénico|Doce rollos de dos capas, el más sencillo|2.45
h|🦷|Pasta de dientes|Tubo de 75 ml|2.85
h|🎄|Árbol de Navidad|De 120 cm|12.90
h|✨|Luces de Navidad|Guirnalda de 120 luces led|7.99
h|🐪|Portal de Belén con figuras|Cueva rústica, figuras de 7 cm|21.90
h|👕|Tabla de planchar|De 113 × 34 cm|36.90
h|☂️|Paraguas plegable automático|De bolso|9.99
h|🍳|Tres sartenes|De 20, 24 y 28 cm|39.90
h|🍲|Dos ollas a presión|De 4 y 6 litros|64.90
h|🧦|Zapatillas de cuadros de estar por casa|De paño, cerradas|10.99
h|🛒|Carro de la compra|Plegable, de dos ruedas|16.90
h|🧳|Maleta de cabina|Rígida, con cuatro ruedas|24.90
h|☕|Cafetera italiana|De aluminio, para 9 tazas|14.90
h|🍞|Tostador|De dos ranuras|19.90
h|🥪|Sandwichera|Para dos sándwiches grandes|19.90
h|🍟|Freidora de aire|De 6 litros|47.90
h|⏲️|Microondas sin grill|De los sencillos|59.90
h|🧺|Lavadora|De 8 kg y 1.400 revoluciones|386.84
h|❄️|Frigorífico con congelador|De 262 litros y 1,76 m de alto|329.00
t|📺|Tele de 32 pulgadas|Con internet|139.00
t|📺|Tele de 65 pulgadas|4K, con internet|499.00
t|📞|Móvil de teclas|Solo para llamar|39.90
t|📱|Móvil moderno de 6,7 pulgadas|Con 256 GB|499.00
t|🎧|Auriculares sin cable|De botón, por bluetooth|13.99
t|🔊|Altavoz portátil|De 15 W, aguanta el agua|19.99
t|⌚|Reloj inteligente|De los sencillos|29.90
t|🖱️|Ratón sin cable|Para el ordenador|16.90
t|💾|Memoria USB|De 64 GB|15.99
t|🖨️|Impresora|Imprime, copia y escanea|49.90
t|📖|Libro electrónico|Pantalla táctil de 6 pulgadas|149.00
t|📻|Radio portátil|De las de toda la vida|11.90
t|⏰|Radio despertador|Para la mesilla|21.90
t|💻|Ordenador portátil|De 15,6 pulgadas y 256 GB|479.00
t|📱|Tableta|De 10,9 pulgadas y 128 GB|329.00
p|🚗|Un SEAT 600|Recién salido de fábrica|65000|España, 1957
p|🥖|Una barra de pan|De las de diario|9|Lugo, 1977
p|☕|Un kilo de café|En el supermercado|195|Lugo, 1977
p|🧀|Un kilo de queso|En el supermercado|200|Lugo, 1977
p|🥔|Un kilo de patatas|En el supermercado|7|Lugo, 1977
p|🍊|Un kilo de naranjas|En el supermercado|37|Lugo, 1977
p|🐚|Un kilo de mejillones|En el supermercado|35|Lugo, 1977
p|🏺|Un litro de aceite de oliva|En el supermercado|72|Lugo, 1977
p|⛽|Un litro de gasolina|En el surtidor|24|Lugo, 1977
p|📺|Una tele pequeña|De 12 pulgadas|10750|Lugo, 1977
p|☕|Un café en el bar|Justo antes del euro|140|Madrid, 2001
p|📰|El periódico|Justo antes del euro|150|España, 2001
p|🎬|Una entrada de cine|Justo antes del euro|825|España, 2001
p|🍽️|Un menú del día|Justo antes del euro|1100|España, 2001
p|🎟️|Un décimo de la Lotería de Navidad|El último sorteo en pesetas|3000|España, 2001
p|🎟️|Un décimo de la Lotería de Navidad|Aquel año subió al doble|1000|España, 1967
p|🚇|Un billete sencillo de metro|Un solo viaje|3|Madrid, 1970
p|🚇|Un billete sencillo de metro|Un solo viaje|65|Madrid, 1989
p|📰|Un periódico|El de cada mañana|3|Madrid, 1961
p|🚌|Un bonobús|Diez viajes|105|Madrid, 1979
p|📖|Una revista de tebeos|El primer número de una muy famosa|140|España, abril de 1987
p|🎮|Una consola de 8 bits|Nueva, con dos mandos y un juego|25000|España, 1988
p|👾|Un cartucho de tenis|Para la consola de 8 bits|4200|España, 1988
p|🎮|Una consola de 64 bits|Recién salida|34990|España, 1997
p|🕹️|Una consola de bolsillo|La que se jugaba en horizontal|19990|España, 2001`.trim().split('\n').map(l=>{const [c,e,n,d,a,s]=l.split('|');return{id:n+(s?' '+s:''),c,e,n,d,a:+a,s:s||'',an:s?s.slice(-4):''}});
 const VISTOS='calo-precios',CESTAS={c:['La cesta de la compra',4],j:['La carta a los Reyes',3],h:['Para estrenar casa',3],t:['El escaparate de los aparatos',3]};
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
 const parecidos=(a,b)=>{const r=Math.max(a.a,b.a)/Math.min(a.a,b.a);return a!==b&&a.an===b.an&&r>=1.06&&r<=(a.an?6:3.5)};
 function pareja(M){
  const antes=Math.random()<.34;
  for(const f of antes?[p=>p.an==='1977'||p.an==='2001',p=>!p.an]:[p=>!p.an]){const l=mezcla(libres0(M,f,8));for(const a of l){const b=l.find(b=>parecidos(a,b));if(b)return[a,b]}}
  const a=P[0];return[a,P.find(b=>parecidos(a,b))]}
 /* el tipo se queda fijo en cada ronda aunque se cambie la pregunta o se recargue la tele */
 function tipo(M){
  if(G.prt&&G.prt.r===G.ronda&&G.prt.h===G.hechos.length)return G.prt;
  const t={r:G.ronda,h:G.hechos.length,t:G.ronda>=rondas()?'cesta':M.n++%2?'duelo':'precio',a:0};if(t.t==='precio')t.a=M.a++%2;return G.prt=t}
 function plantea(){
  const M=memo0(),t=tipo(M),ve=p=>({e:p.e,n:p.n,d:p.d});let l,d;
  if(t.t==='duelo'){l=pareja(M);const mas=Math.random()<.5?1:0,k=(l[0].a>l[1].a)===!!mas?0:1;G.it={a:l[k].a,ok:k,pr:l.map(p=>p.a)};d={t:'¿Más caro o más barato?',mas,q:mas?'¿Cuál es más caro?':'¿Cuál es más barato?'}}
  else if(t.t==='cesta'){
   const op=Object.keys(CESTAS).map(c=>[c,libres0(M,p=>p.c===c&&p.a<=150,CESTAS[c][1])]),mx=Math.max(...op.map(o=>o[1].length)),[c,li]=al(op.filter(o=>o[1].length>=Math.min(mx,8)));
   l=mezcla(li).slice(0,CESTAS[c][1]);G.it={a:cent(l.reduce((s,p)=>s+p.a,0)),pr:l.map(p=>p.a)};d={t:'El escaparate',c:CESTAS[c][0],q:'¿Cuánto suma todo?'}}
  else{l=[al(libres0(M,p=>!!p.an===!!t.a,1))];G.it={a:l[0].a,pr:[l[0].a]};d={t:t.a?'El precio de antes':'El precio',q:'¿Cuánto '+(t.a?'costaba':'cuesta')+'?'}}
  M.v.push(...l.map(p=>p.id));try{localStorage.setItem(VISTOS,JSON.stringify(M))}catch(e){}
  const an=l[0].an,si=[...new Set(l.map(p=>p.s))];return{...d,m:t.t,u:an?'pts':'€',s:an?(si.length>1?'En España, '+an:'En '+si[0]):CUANDO,it:l.map(ve)}}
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
 const cosa=(o,i,pr)=>`<div class="prcosa" ${i===undefined?'':`id="pr${i}"`}><span class="prdib" aria-hidden="true">${o.e}</span><b>${esc(o.n)}</b><small>${esc(o.d)}</small>${pr===undefined?'':`<i class="pretq" ${typeof pr==='string'?`id="${pr}"`:''}>${typeof pr==='string'?'¿?':din(pr,G.d.u)}</i>`}</div>`;
 const sitio=()=>`<p class="prsitio">${esc(G.d.s)}${G.d.u==='pts'?' · en pesetas':''}</p>`;
 function tele(){const d=G.d;
  return `<div class="card pr ${d.m}">${d.m==='duelo'?`<div class="q">${esc(d.q)}</div>`:`<p class="prtit">${esc(d.c||d.t)}</p>`}<div class="prcosas n${d.it.length}">${d.it.map(o=>cosa(o)).join(d.m==='duelo'?'<em class="pro">o</em>':'')}</div>${d.m==='duelo'?'':`<div class="q2">${esc(d.q)} <b>¡Sin pasarse!</b></div>`}${sitio()}</div>`}
 function fin(tap){const d=G.d,l=Object.entries(d.res||{}),marca=(i,h,v)=>h.replace('<div class="fl',`<div data-p="${esc(i)}" data-pv="${v}" class="fl`);
  if(d.m==='duelo'){
   const dice=k=>l.filter(o=>o[1]===k).map(([i])=>G.j[i]?`<span class="prv" style="--c:${G.j[i].c}">${esc(G.j[i].n)}${!tap&&(d.pts||{})[i]?` <u>+${d.pts[i]}</u>`:''}</span>`:'').join('');
   return `<div class="card pr duelo fin"><div class="q2">${esc(d.q)}</div><div class="prcosas n2">${d.it.map((o,i)=>`<div class="prlado">${cosa(o,i,tap?'prn'+i:d.pr[i]).replace('class="prcosa"',`class="prcosa ${!tap&&i===d.ok?'bien':''}"`)}<div class="prvs">${dice(i)}</div></div>`).join('')}</div>${sitio()}</div>`}
  l.sort((a,b)=>tap?a[1]-b[1]:pasa(a[1],d.a)-pasa(b[1],d.a)||Math.abs(a[1]-d.a)-Math.abs(b[1]-d.a));
  const mucha=l.length>8,dt=v=>din(v,d.u)+(!tap&&mucha?pasa(v,d.a)?' · se pasa':clava(v,d.a,d.u)?' · clavado':'':'');
  return `<div class="card pr ${d.m} fin ${mucha?'mucha':''}"><div class="prres">${d.m==='cesta'?`<div class="prcosas n${d.it.length} mini">${d.it.map((o,i)=>cosa(o,undefined,tap?undefined:d.pr[i])).join('')}</div>`:`<div class="q2"><span class="prdib">${d.it[0].e}</span> ${esc(d.it[0].n)}</div>`}<div class="ans" id="prn">${tap?din(0,d.u):esc(d.sol)}</div></div>${mucha?'':sitio()}<div class="filas">${l.slice(0,16).map(([i,v],k)=>marca(i,fila(i,dt(v),tap,k),v)).join('')}</div>${l.length?'':'<p class="note">Nadie ha dicho nada</p>'}</div>`}

 /* ---- el móvil ---- */
 const CENT=['00','25','50','75','95','99'],lee=()=>{const e=String(bor.pe||'').trim(),c=String(bor.pc||'').trim();if(!e&&!c)return null;return E.d.u==='€'?cent((+e||0)+(c?+c.padEnd(2,'0')/100:0)):+e||0};
 const dices=()=>{const v=lee();return v===null?'Si te pasas, no cobras':'Dices '+din(v,E.d.u)};
 function form(){
  const d=E.d,q=pregunta(d.q)+(d.m==='cesta'?'':`<p class="prsm">${esc(d.s)}</p>`)/* en la cesta hace falta el sitio: la fecha está en la tele */;
  if(d.m==='duelo')return q+`<div class="prds">${d.it.map((o,i)=>`<button data-m="prtoca" data-i="${i}" aria-pressed="${!!env&&env.v===i}"><span class="prdib" aria-hidden="true">${o.e}</span><b>${esc(o.n)}</b><small>${esc(o.d)}</small></button>`).join('')}</div>${edita?mvDejar():''}`;
  const en=(id,t,v,m,ph)=>`<label><input id="${id}" class="tin" inputmode="numeric" pattern="[0-9]*" maxlength="${m}" autocomplete="off" enterkeyhint="send" placeholder="${ph}" value="${esc(v||'')}"><span>${t}</span></label>`;
  return q+`<ul class="prl n${d.it.length}">${d.it.map(o=>`<li><span class="prdib" aria-hidden="true">${o.e}</span><div><b>${esc(o.n)}</b><small>${esc(o.d)}</small></div></li>`).join('')}</ul>`+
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

 const ULT='Clavarlo da 2 más. «¿Más caro o más barato?» se toca: acertar da 3.';
 JUEGOS.push({id:'precio',min:2,seg:35,mas:6,grupo:'movil',que:'Cuánto cuesta algo, o cuánto costaba: sin pasarse',tono:['rapido'],name:'El precio justo',wl:['El precio','justo'],color:'#2f6b3a',
  pasos:['Escribid en el móvil cuánto cuesta. ¡Sin pasaros!','Quien se pasa no cobra. Los demás, más turrones cuanto más cerca.','Con 4 o más, el 1.º suma 2 extra y el 2.º, 1. Si os pasáis todos, 2 para quien menos.',ULT],
  eqp:['Escribid en el móvil cuánto cuesta. ¡Sin pasaros!','Solo cobra el equipo que más se acerque sin pasarse: 5 turrones.','Si os pasáis todos, 2 para quien menos se pase.',ULT]});
 CON_SUSPENSE.push('precio');
 DIB.precio=()=>dibu(`<path d="M100 40C84 14 128 6 124 30" stroke-width="5"/><g transform="rotate(-10 100 110)"><path d="M58 62 100 34l42 28v112H58Z" fill="#f0b428"/><circle cx="100" cy="62" r="8" fill="#f3ead2"/><path d="M122 98c-24-14-46 0-46 22s24 36 46 20M66 114h38M66 128h34" stroke="#a8261c" stroke-width="9"/></g><path d="M24 74 38 82M18 108h16M26 142l14-8M176 66l-14 10M184 100h-16M178 136l-14-8" stroke-width="5"/>`);
 return{P,reglas,plantea,recibe,cierra,sube,tele,fin,form,dice,pie,din}})();
