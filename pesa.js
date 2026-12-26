/* ================= ¿QUÉ PESA MÁS?: cinco parejas seguidas, a tocar la que gana =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Pesa en unas pocas líneas.
   Una ronda son cinco parejas, cada una con su G.k: así las respuestas de una no se mezclan con las de otra.
   Pasos (G.d.paso), siempre en la fase «jugar»: toca (se elige) y ver (salen las cifras). Las cifras no están en G.d hasta «ver»;
   qué parejas tocan, en G.it, que se queda en la tele.
   Las parejas: tema|la que GANA|cifra|la que pierde|cifra. La foto de cada cosa va por su nombre, en foto-objeto.js. Cada cifra se miró en su fuente: no se añade ninguna a ojo. */
const Pesa=(()=>{
 const CADENA=3,/* parejas por ronda */TEMA={peso:'¿Qué pesa más?',dura:'¿Qué dura más?',alto:'¿Qué es más alto?',largo:'¿Qué es más largo?',grande:'¿Qué es más grande?',rapido:'¿Qué va más rápido?',viejo:'¿Qué es más antiguo?',hay:'¿De qué hay más?'};
 const P=`
peso|La ballena azul más pesada|unas 190 toneladas|Un Airbus A320 vacío|unas 43 toneladas
peso|El Titanic|52.310 toneladas|El hierro de la Torre Eiffel|7.300 toneladas
peso|Un Airbus A380 al despegar, lleno|hasta 575 toneladas|La Estación Espacial Internacional|unas 420 toneladas
peso|La campana del Big Ben|13,7 toneladas|Un elefante africano macho|unas 6 toneladas
peso|Una pelota de tenis|unos 58 g|Una pelota de golf|46 g como mucho
peso|Un pingüino emperador|de 22 a 45 kg|Un cóndor de los Andes|15 kg como mucho
peso|Una piedra grande de Stonehenge|unas 25 toneladas|Un bloque normal de la Gran Pirámide|unas 2,5 toneladas
peso|El planeta Neptuno|17 veces la Tierra|El planeta Urano|14 veces la Tierra
peso|Un litro de oro|19,3 kg|Un litro de plomo|11,3 kg
dura|«El retorno del rey», en el cine|3 h 21 min|El Concorde, de Nueva York a Londres, en su récord|2 h 53 min
dura|La película «Titanic»|3 h 15 min|«Vengadores: Endgame»|3 h 1 min
dura|Un partido de fútbol, sin descanso ni añadido|90 min|«Toy Story»|81 min
dura|«Harry Potter y la cámara secreta»|2 h 41 min|«Las reliquias de la Muerte», parte 2|2 h 10 min
dura|«Frozen»|1 h 42 min|«El rey león», la de dibujos|1 h 28 min
dura|Las doce campanadas de Nochevieja|unos 36 segundos|El primer vuelo de los hermanos Wright|12 segundos
dura|Venus en dar una vuelta sobre sí mismo|243 días|Venus en dar una vuelta al Sol|225 días
dura|El embarazo de una dromedaria|unos 15 meses|El embarazo de una vaca|unos 9 meses
dura|Construir la Torre Eiffel|unos 2 años|Construir el Empire State|poco más de 1 año
dura|«El retorno del rey», en el cine|3 h 21 min|La Estación Espacial en dar una vuelta a la Tierra|1 h 33 min
alto|La Estatua de la Libertad, sin el pedestal|46 m|El Cristo de Río, sin el pedestal|30 m
largo|La medusa melena de león más larga que se ha medido|unos 36 m|La ballena azul más larga|unos 30 m
largo|La Torre Eiffel, tumbada|330 m|El Titanic|269 m
largo|El río Tajo|1.007 km|El río Ebro|930 km
largo|El río Ebro|930 km|El río Sena|777 km
grande|Ganímedes, una luna de Júpiter|5.268 km de ancho|El planeta Mercurio|4.879 km de ancho
grande|El planeta Urano|51.100 km de ancho|El planeta Neptuno|49.500 km de ancho
grande|Argelia|2,4 millones de km²|Groenlandia|2,2 millones de km²
grande|África|30 millones de km²|América del Norte|25 millones de km²
grande|España|506.000 km²|Japón|378.000 km²
grande|Italia|302.000 km²|El Reino Unido|244.000 km²
grande|Islandia|103.000 km²|Portugal|92.000 km²
grande|Mallorca|3.640 km²|Luxemburgo|2.586 km²
rapido|Un halcón peregrino en picado|hasta 390 km/h|Un AVE|unos 300 km/h
rapido|El volante de bádminton, en su récord|565 km/h|Un AVE|unos 300 km/h
rapido|El sonido|unos 1.235 km/h|Un avión Boeing 747|unos 900 km/h
rapido|El avión Concorde|2.179 km/h|El suelo del ecuador, por el giro de la Tierra|1.670 km/h
rapido|La Tierra alrededor del Sol|unos 107.000 km/h|La Estación Espacial Internacional|unos 28.200 km/h
viejo|La Universidad de Oxford|ya había clases en 1096|La capital de los aztecas|1325
viejo|Los tiburones|más de 400 millones de años|Los dinosaurios|unos 230 millones de años
viejo|La empresa Nintendo|1889|El Fútbol Club Barcelona|1899
viejo|La Coca-Cola|1886|La Torre Eiffel|1889
viejo|El fax|1843|El teléfono|1876
viejo|El juego «Super Mario Bros.»|1985|La serie «Los Simpson»|1989
viejo|El primer juego de Pokémon|1996|El primer libro de Harry Potter|1997
viejo|Mortadelo y Filemón|1958|Astérix|1959
viejo|Tintín|1929|Superman|1938
viejo|Bob Esponja|1999|La película «Shrek»|2001
viejo|El Monopoly|1935|La muñeca Barbie|1959
viejo|El SEAT 600|1957|El Mini original|1959
viejo|La Alhambra de Granada|empezada en 1238|La ciudad inca de Machu Picchu|hacia 1450
viejo|La ciudad inca de Machu Picchu|hacia 1450|El Taj Mahal de la India|empezado hacia 1631
viejo|«La Gioconda»|empezada hacia 1503|«Las meninas»|1656
viejo|Las gafas|hacia 1290|La imprenta de Gutenberg|hacia 1440
viejo|El primer salto en paracaídas desde un globo|1797|El avión de los hermanos Wright|1903
hay|Islas de Suecia|267.570|Islas de Indonesia|17.380
hay|Huesos de un recién nacido|unos 270|Huesos de un adulto|206
hay|Dientes diminutos de un caracol|miles|Dientes de un cocodrilo del Nilo|de 64 a 68
hay|Países de África|54|Estados de Estados Unidos|50
hay|Casillas numeradas del parchís|68|Casillas del juego de la oca|63
hay|Ojos de casi todas las arañas|8|Ojos de una abeja|5
hay|Lunas conocidas de Saturno|más de 270|Lunas conocidas de Júpiter|115
hay|Habitantes de Bangladés|unos 179 millones|Habitantes de Rusia|unos 146 millones
hay|Habitantes de España|casi 50 millones|Habitantes de Canadá|casi 42 millones
hay|Habitantes de California|unos 39 millones|Habitantes de Australia|unos 27 millones
hay|Países que juegan el Mundial de fútbol desde 2026|48|Países que juegan el Mundial de baloncesto|32
rapido|El saque de tenis más rápido|263 km/h|La montaña rusa más rápida de España|180 km/h
hay|Huesos del cuello de un búho|14|Huesos del cuello de una jirafa|7
hay|Patas del milpiés con más patas|más de 1.300|Patas de cien cangrejos juntos|1.000
peso|Una moneda de 50 céntimos|7,8 g|Una moneda de 1 euro|7,5 g
peso|Un folio normal|5 g|Una moneda de 10 céntimos|4,1 g
peso|Un litro de leche|unos 1,03 kg|Un litro de agua|1 kg
peso|La copa de la Champions|7,5 kg|La Copa del Mundo de fútbol|6,2 kg
peso|La Campana Gorda de Toledo|más de 17 toneladas|La campana del Big Ben|13,7 toneladas
peso|Un elefante marino macho|unos 3.000 kg|Un hipopótamo macho|unos 1.500 kg
peso|Un avestruz|unos 120 kg|Un canguro rojo macho|unos 85 kg
peso|Una tortuga laúd, la más grande del mar|unos 400 kg|Un gorila macho|unos 160 kg
dura|Un partido de rugby, sin descanso|80 min|Un partido de balonmano, sin descanso|60 min
dura|«Hey Jude», de los Beatles|7 min 11 s|«Bohemian Rhapsody», de Queen|5 min 55 s
dura|Un día en Marte|24 h 37 min|Un día en la Tierra|24 h
dura|El vuelo más largo, de Nueva York a Singapur|más de 18 h|Un día en Júpiter|unas 10 h
dura|El embarazo de una burra|unos 12 meses|El embarazo de una yegua|unos 11 meses
dura|El embarazo de una rinoceronte|unos 15 meses|El embarazo de una ballena azul|unos 11 meses
dura|Incubar un huevo de kiwi, el pájaro|unos 75 días|Incubar un huevo de avestruz|unos 42 días
dura|«Lo que el viento se llevó»|3 h 58 min|«Ben-Hur», la de Charlton Heston|3 h 32 min
dura|«Oppenheimer»|3 h|«Interstellar»|2 h 49 min
dura|«Tiburón»|2 h 4 min|«E. T., el extraterrestre»|1 h 55 min
dura|«La sirenita», la de dibujos|1 h 23 min|«Dumbo», la de dibujos|1 h 4 min
alto|El Salto Ángel, en Venezuela|979 m|El rascacielos Burj Khalifa|828 m
alto|La Sagrada Familia, con la torre más alta|172 m|La Gran Pirámide, cuando se construyó|147 m
alto|La ciudad de Cuzco|3.400 m sobre el mar|La ciudad inca de Machu Picchu|2.430 m sobre el mar
alto|Una jirafa macho|más de 5 m|Un tiranosaurio, hasta la cadera|casi 4 m
alto|Una canasta de baloncesto|3,05 m|Un avestruz con el cuello estirado|unos 2,7 m
alto|El árbol más alto del mundo|116 m|La torre del Big Ben|96 m
alto|El Cristo de Świebodzin, en Polonia|33 m sin corona ni montículo|El Cristo de Río, sin el pedestal|30 m
largo|Chile, de norte a sur|unos 4.300 km|De Madrid a Moscú, en línea recta|unos 3.440 km
largo|La costa de Noruega, con todas sus islas|más de 100.000 km|La vuelta a la Tierra por el ecuador|40.075 km
largo|El puente Vasco da Gama, en Lisboa|más de 12 km|El puente Golden Gate, en San Francisco|2,7 km
largo|El canal de Suez|193 km|El canal de Panamá|unos 80 km
largo|El túnel de San Gotardo, en los Alpes|57 km|El túnel del canal de la Mancha|50 km
largo|El río Rin|1.230 km|El río Tajo|1.007 km
largo|La carretera M-40, que rodea Madrid|unos 63 km|Una maratón|42,2 km
grande|Toda la superficie de Plutón|17,7 millones de km²|Rusia|17,1 millones de km²
grande|Groenlandia|2,2 millones de km²|México|casi 2 millones de km²
grande|Brasil|8,5 millones de km²|Australia|7,7 millones de km²
grande|Madagascar|587.000 km²|España|506.000 km²
grande|España|506.000 km²|Suecia|450.000 km²
grande|Finlandia|338.000 km²|Italia|302.000 km²
grande|Cuba|110.000 km²|Islandia|103.000 km²
grande|Castilla y León|94.200 km²|Portugal|92.200 km²
grande|Aragón|47.700 km²|Suiza|41.300 km²
grande|Asturias|10.600 km²|El Líbano|10.450 km²
grande|La provincia de Badajoz|21.800 km²|Eslovenia|20.300 km²
grande|Bélgica|30.700 km²|Galicia|29.600 km²
grande|Asia|44,6 millones de km²|Toda la superficie de la Luna|38 millones de km²
grande|Mallorca|3.640 km²|Tenerife|2.034 km²
grande|Fuerteventura|1.660 km²|Gran Canaria|1.560 km²
grande|Lanzarote|846 km²|Menorca|696 km²
grande|La ciudad de Londres, con todos sus distritos|1.570 km²|La ciudad de Nueva York, sin contar el agua|unos 780 km²
rapido|Un hipopótamo a la carrera|30 km/h|Quien gana una maratón|unos 21 km/h
rapido|La pelota de cesta punta, en su récord|más de 300 km/h|El saque de tenis más rápido|263 km/h
rapido|La Luna alrededor de la Tierra|unos 3.700 km/h|El avión Concorde|2.179 km/h
rapido|Un tsunami en mar abierto|hasta 800 km/h|Un Fórmula 1|unos 370 km/h
rapido|Una gota de lluvia de las gordas|unos 30 km/h|Quien gana una maratón|unos 21 km/h
viejo|Italia, como un solo país|1861|El metro de Londres|1863
viejo|El papel higiénico en paquete|1857|La bombilla de Edison|1879
viejo|El horno microondas|1947|La muñeca Barbie|1959
viejo|La empresa Nokia|1865|La empresa Nintendo|1889
viejo|Los vaqueros con remaches de Levi's|1873|La Coca-Cola|1886
viejo|La primera tienda de Zara|1975|La empresa Apple|1976
viejo|Mickey Mouse|1928|Popeye|1929
viejo|Los Pitufos|1958|Mafalda|1964
viejo|El libro de «Heidi»|1880|El libro de «Pinocho»|1883
viejo|Sherlock Holmes|1887|El conde Drácula|1897
viejo|La novela «Frankenstein»|1818|«Los tres mosqueteros»|1844
viejo|«Caperucita Roja», de Perrault|1697|«Blancanieves», de los hermanos Grimm|1812
viejo|El libro de «El mago de Oz»|1900|Peter Pan, en el teatro|1904
viejo|«El principito»|1943|«El señor de los anillos», el libro|1954
viejo|WhatsApp|2009|Instagram|2010
viejo|Facebook|2004|YouTube|2005
viejo|Netflix|1997|Google|1998
viejo|El Coliseo de Roma|año 80|El acueducto de Segovia|siglo II
hay|Árboles en la Tierra|unos 3 billones|Estrellas en la Vía Láctea|menos de medio billón
hay|Gallinas y pollos en el mundo|más de 25.000 millones|Personas en el mundo|unos 8.200 millones
hay|Personas en España|casi 50 millones|Cerdos en España|unos 34 millones
hay|Canguros en Australia|más de 30 millones|Personas en Australia|unos 27 millones
hay|Países y territorios que juegan con la FIFA|211|Países de la ONU|193
hay|Huesos de las dos manos|54|Huesos de los dos pies|52
hay|Sinfonías de Haydn|más de 100|Sinfonías de Mozart|unas 41
hay|Elementos de la tabla periódica|118|Constelaciones oficiales|88
hay|Cromosomas de una patata|48|Cromosomas de una persona|46
hay|Óscar que ganó Walt Disney, sin los de honor|22|Óscar que ganó «Titanic»|11
hay|Estrellas de la bandera de Brasil|27|Estrellas de la bandera de Europa|12
hay|Cuerdas que lleva dentro un piano|más de 200|Teclas de un piano|88
hay|Segundos de un día|86.400|Metros de dos maratones|84.390
hay|Minutos de una semana|10.080|Metros de una carrera de 10 kilómetros|10.000
hay|Días que ha vivido alguien de 12 años|unos 4.380|Semanas que ha vivido alguien de 80|unas 4.170
hay|Copas de Europa del Liverpool|6|Copas de Europa del Barça|5
hay|Personas en el área de Tokio|unos 37 millones|Personas en Uruguay, Paraguay y Bolivia juntos|unos 22 millones
hay|Islas de Noruega, contando las pequeñas|más de 200.000|Islas de Grecia, contando las pequeñas|unas 6.000`.trim().split('\n').map(l=>{const [t,n,c,n2,c2]=l.trim().split('|');return{t,l:[{n,c},{n:n2,c:c2}],id:n+'/'+n2+'/'+t}});

 /* ---- qué toca ---- no vuelve una pareja hasta gastarlas todas, ni una misma cosa hasta un par de partidas después */
 const VISTAS='calo-parejas',CERCA=100;
 const memo0=()=>{let m={};try{m=JSON.parse(localStorage.getItem(VISTAS))||{}}catch(e){}return{v:Array.isArray(m.v)?m.v:[],c:Array.isArray(m.c)?m.c:[]}};
 const mezcla=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 let cola=null;/* la ronda que viene, ya elegida para adelantar sus fotos; se apunta como vista al usarla */
 function elige(){
  const M=memo0(),sale=[],cosas=p=>p.l.map(o=>o.n);
  if(P.filter(p=>!M.v.includes(p.id)).length<CADENA*3)M.v=M.v.slice(-Math.floor(P.length/2));
  /* de más a menos exigente: tema nuevo y nada visto hace poco; si no llega, se afloja */
  for(const vale of [p=>!sale.some(q=>q.t===p.t)&&!cosas(p).some(n=>M.c.includes(n)),p=>!cosas(p).some(n=>M.c.includes(n)),()=>true])
   for(const p of mezcla(P)){if(sale.length>=CADENA)break;if(!M.v.includes(p.id)&&!sale.includes(p)&&!cosas(p).some(n=>sale.some(q=>cosas(q).includes(n)))&&vale(p))sale.push(p)}
  return mezcla(sale)}
 function gasta(){
  const M=memo0();if(!cola||cola.some(p=>M.v.includes(p.id)||p.l.some(o=>M.c.includes(o.n))))cola=elige();
  const l=cola;cola=null;if(P.filter(p=>!M.v.includes(p.id)).length<CADENA*3)M.v=M.v.slice(-Math.floor(P.length/2));
  M.v.push(...l.map(p=>p.id));M.c=[...M.c,...l.flatMap(p=>p.l.map(o=>o.n))].slice(-CERCA);try{localStorage.setItem(VISTAS,JSON.stringify(M))}catch(e){}
  return l}
 /* la tele baja las fotos de la ronda que viene con el cartel puesto, o mientras se juega la de antes */
 const prepara=()=>FotoObj.trae((cola=cola||elige()).flatMap(p=>p.l.map(o=>o.n)));
 /* las dos cosas de la pareja que viene, por orden alfabético: el móvil adelanta sus fotos y el orden no dice cuál gana */
 const luego=i=>{const p=i<CADENA?P[G.it.l[i]]:cola&&cola[0];return p?p.l.map(o=>o.n).sort():[]};

 /* ================= TELE ================= */
 const VER=5;/* segundos con las cifras a la vista */
 const pon=(i,mas)=>{const p=P[G.it.l[i]],g=G.it.g[i];return{q:TEMA[p.t],paso:'toca',i,de:CADENA,it:(g?[1,0]:[0,1]).map(k=>({n:p.l[k].n})),sg:luego(i+1),ac:{},ra:{},mr:{},...mas}};
 /* g: en qué lado sale la que gana */
 function plantea(){const l=gasta();prepara();G.it={l:l.map(p=>P.indexOf(p)),g:Array.from({length:CADENA},()=>Math.random()<.5?1:0)};return pon(0)}
 const recibe=v=>G.d.paso==='toca'&&(v===0||v===1)?v:undefined;
 const espera=()=>G.juego==='pesa'&&G.fase==='jugar'&&G.d.paso==='ver';
 /* se cierra una pareja: primero las cifras; al volver, la siguiente o el recuento */
 function cierra(){
  const d=G.d;clearTimeout(cierre);cierre=0;
  if(d.paso==='toca'){
   const p=P[G.it.l[d.i]],g=G.it.g[d.i],v={};Object.keys(G.resp).forEach(i=>{if(G.j[i])v[i]=G.resp[i]});
   lista().forEach(({id})=>{const si=v[id]===g;if(v[id]!==undefined)d.ac[id]=(d.ac[id]||0)+(si?1:0);d.ra[id]=si?(d.ra[id]||0)+1:0;d.mr[id]=Math.max(d.mr[id]||0,d.ra[id])});
   Object.assign(d,{paso:'ver',v,ok:g,c:(g?[1,0]:[0,1]).map(k=>p.l[k].c)});
   G.tot=Math.round(VER*Math.max(.8,RITMO[G.cfg.ritmo].x));G.hasta=Date.now()+G.tot*1000;Object.values(v).includes(g)?ding():buzz();fase('jugar');return}
  if(d.i+1<CADENA){G.k=azar(4);G.resp={};G.d=pon(d.i+1,{ac:d.ac,ra:d.ra,mr:d.mr});G.tot=segDe('pesa');G.hasta=Date.now()+G.tot*1000;fase('jugar');return}
  G.hasta=0;music('ambiente');const l=Object.keys(d.ac).filter(i=>G.j[i]).map(id=>({id,a:d.ac[id],r:d.mr[id]||0})),mx=Math.max(0,...l.map(o=>o.a));
  d.res=Object.fromEntries(l.map(o=>[o.id,o.a]));d.por=Object.fromEntries(l.map(o=>[o.id,o.a===CADENA?'¡Las tres! +1':o.r>1?'Racha de '+o.r:'']));
  d.sol=mx?mx+' de '+CADENA+': '+l.filter(o=>o.a===mx).map(o=>G.j[o.id].n).join(', ').replace(/, ([^,]*)$/,' y $1'):'Nadie ha acertado ninguna';
  repartir(puntos(l,G.n))}
 /* l:[{id,a:aciertos,r:mejor racha}] · como en Reto relámpago; a igual número de aciertos, manda la racha */
 const puntos=(l,n)=>{const p=Reglas.reto(l.map(o=>({id:o.id,x:o.a?o.a+o.r/10:0})),n);l.forEach(o=>{if(o.a===CADENA)p[o.id]=(p[o.id]||0)+1});return p};
 /* el reloj de «ver» llega a cero sin bocina: pasa solo, también tras recargar la tele */
 function vence(){if(!espera())return false;cierra();return true}
 const chapas=l=>l.map(i=>G.j[i]?`<span class="pev" style="--c:${G.j[i].c}">${esc(G.j[i].n)}</span>`:'').join('');
 function tele(){
  const d=G.d,ver=d.paso==='ver',v=d.v||{},vivos=Object.keys(d.ra).filter(i=>G.j[i]&&d.ra[i]>=2).sort((a,b)=>d.ra[b]-d.ra[a]),mx=vivos.length?d.ra[vivos[0]]:0,top=vivos.filter(i=>d.ra[i]===mx);
  const racha=mx?`<b>Racha de ${mx}:</b> ${top.length>6?top.length+' personas':top.map(i=>esc(G.j[i].n)).join(', ')}`:d.i||ver?'Sin rachas todavía':'Tocad en el móvil la que gana';
  return `<div class="card pe ${ver?'ver':''}"><p class="pei">${Array.from({length:d.de},(_,i)=>`<i class="${i<d.i?'ya':i===d.i?'es':''}">${i+1}</i>`).join('')}</p><div class="q">${esc(d.q)}</div><div class="pep">${d.it.map((o,i)=>`<div class="pec ${ver?i===d.ok?'gana':'pierde':''}"><span class="ped" aria-hidden="true">${FotoObj.de(o.n)}</span><b>${esc(o.n)}</b>${ver?`<strong>${esc(d.c[i])}</strong><div class="pvs">${chapas(Object.keys(v).filter(k=>v[k]===i))}</div>`:''}</div>`).join('<em>o</em>')}</div><p class="note per">${racha}</p></div>`}
 function fin(){
  const d=G.d,l=Object.entries(d.res||{}).sort((a,b)=>b[1]-a[1]||(d.mr[b[0]]||0)-(d.mr[a[0]]||0));
  return `<div class="card"><div class="q2">Tres parejas: así ha quedado</div><div class="ans m">${esc(l.filter(o=>o[1]===l[0][1]).length>4?l[0][1]+' de '+CADENA:d.sol)}</div><div class="filas">${l.slice(0,AFORO).map(([i,a],k)=>fila(i,a+' de '+CADENA,0,k)).join('')}</div></div>`}

 /* ================= MÓVIL ================= */
 function movil(){
  const d=E.d,yo=M.id;FotoObj.trae([...d.it.map(o=>o.n),...(d.sg||[])]);
  if(d.paso==='ver'){const v=(d.v||{})[yo],si=v===d.ok,r=(d.ra||{})[yo]||0,a=(d.ac||{})[yo]||0;
   return[`<div class="pem ${si?'si':''}" data-foco tabindex="-1"><b>${v===undefined?'Sin respuesta':si?'¡Bien!':'¡Uy, no!'}</b></div><ul class="pel">${d.it.map((o,i)=>`<li class="${i===d.ok?'gana':''}"><span class="ped" aria-hidden="true">${FotoObj.de(o.n)}</span><div>${esc(o.n)}<b>${esc(d.c[i])}</b></div></li>`).join('')}</ul><p class="qm">${E.uno?'Lleváis':'Llevas'} ${a} de ${d.i+1}${r>1?` · <b>racha de ${r}</b>`:''}</p>`,'verp'+E.k]}
  const t=env?env.v:undefined,p=E.js.find(x=>x.id===yo)||{},llego=p.ok&&!pend;
  return[pregunta(d.q)+`<div class="peb">${d.it.map((o,i)=>`<button data-m="petoca" data-i="${i}" aria-pressed="${t===i}"><span class="ped" aria-hidden="true">${FotoObj.de(o.n)}</span><b>${esc(o.n)}</b></button>`).join('')}</div><p class="note ${env?llego?'llego':'yendo':''}">${env||p.ok?llego?'✓ La tele ya lo tiene. Puedes cambiar.':'Enviando…':`Pareja ${d.i+1} de ${d.de}`}</p>`,'toca'+E.k+t+llego]}
 ACM.petoca=b=>{if(E.juego==='pesa'&&E.d.paso==='toca')manda(+b.dataset.i)};

 const COBRO=['Cuantos más rivales superes en aciertos, más turrones: hasta 5. Si empatáis, manda la racha. Las tres dan 1 más.','Con 4 o más jugadores, el primero suma 2 extra y el segundo, 1.'];
 JUEGOS.push({id:'pesa',min:2,seg:10,mas:18,grupo:'movil',que:'¿Un hipopótamo o un coche? Tres parejas seguidas por ronda',tono:['rapido'],name:'¿Qué pesa más?',wl:['¿Qué pesa','más?'],color:'#8a4a1c',
  pasos:['Salen dos cosas. Tocad en el móvil la que pesa más, dura más, corre más…','Tres parejas seguidas por ronda. ¡A ver quién aguanta la racha!',...COBRO]});
 DIB.pesa=()=>dibu(`<path d="M100 40v124M62 172h76" stroke-width="9"/><path d="M28 78 172 50" stroke-width="9"/><circle cx="100" cy="62" r="10" fill="#d3a03c"/><path d="M28 78 8 128h44ZM172 50l-22 50h44Z" fill="#fffaf0"/><path d="M4 128h50q-4 22-25 22T4 128Z" fill="#c8281c"/><path d="M146 100h50q-4 22-25 22t-25-22Z" fill="#1f6f78"/><path d="M12 126q0-22 17-22t18 22Z" fill="#8d8a94"/><circle cx="24" cy="116" r="2.500" fill="#221c15"/><circle cx="35" cy="116" r="2.500" fill="#221c15"/><path d="M158 98q2-20 14-20t13 20Z" fill="#f0b428"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>espera()?[]:juegan().map(p=>p.id),valida:1,
  recalcula:(R,s,q)=>{const d=G.d;q.forEach(i=>{d.ac[i]=0;d.mr[i]=0});s.forEach(i=>{d.ac[i]=CADENA;d.mr[i]=CADENA});G.fase='jugar';d.paso='ver';d.i=CADENA-1;cierra();return null}};
 return{P,TEMA,CADENA,prepara,plantea,recibe,espera,cierra,vence,puntos,tele,fin,movil};
})();
