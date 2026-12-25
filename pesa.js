/* ================= ¿QUÉ PESA MÁS?: cinco parejas seguidas, a tocar la que gana =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Pesa en unas pocas líneas.
   Una ronda son cinco parejas, cada una con su G.k: así las respuestas de una no se mezclan con las de otra.
   Pasos (G.d.paso), siempre en la fase «jugar»: toca (se elige) y ver (salen las cifras). Las cifras no están en G.d hasta «ver»;
   qué parejas tocan, en G.it, que se queda en la tele.
   Las parejas: tema|dibujo|la que GANA|cifra|dibujo|la que pierde|cifra. Cada cifra se miró en su fuente: no se añade ninguna a ojo. */
const Pesa=(()=>{
 const CADENA=5,TEMA={peso:'¿Qué pesa más?',dura:'¿Qué dura más?',alto:'¿Qué es más alto?',largo:'¿Qué es más largo?',grande:'¿Qué es más grande?',rapido:'¿Qué va más rápido?',viejo:'¿Qué es más antiguo?',hay:'¿De qué hay más?'};
 const P=`
peso|🦛|Un hipopótamo macho|unos 1.500 kg|🚗|Un SEAT 600|unos 600 kg
peso|🦏|Un rinoceronte blanco macho|unos 2.300 kg|🦒|Una jirafa macho|unos 1.200 kg
peso|🐋|La ballena azul más pesada|unas 190 toneladas|✈️|Un Airbus A320 vacío|unas 43 toneladas
peso|🚢|El Titanic|52.310 toneladas|🗼|El hierro de la Torre Eiffel|7.300 toneladas
peso|✈️|Un Airbus A380 al despegar, lleno|hasta 575 toneladas|🛰️|La Estación Espacial Internacional|unas 420 toneladas
peso|🔔|La campana del Big Ben|13,7 toneladas|🐘|Un elefante africano macho|unas 6 toneladas
peso|🏀|Un balón de baloncesto|unos 600 g|⚽|Un balón de fútbol|unos 430 g
peso|🎾|Una pelota de tenis|unos 58 g|⛳|Una pelota de golf|46 g como mucho
peso|🪙|Una moneda de 10 céntimos|4,1 g|🏓|Una pelota de ping-pong|2,7 g
peso|🐳|El cerebro de un cachalote|unos 8 kg|🧠|El cerebro de una persona|unos 1,4 kg
peso|🏆|La Copa del Mundo de fútbol|6,2 kg|🎬|Un Óscar|3,9 kg
peso|🥚|Un huevo de avestruz|unos 1.400 g|🏀|Un balón de baloncesto|unos 600 g
peso|🦒|El corazón de una jirafa|unos 11 kg|🎳|La bola de bolos más pesada que se permite|7,3 kg
peso|🐹|Una capibara|unos 50 kg|🐨|Un koala|15 kg como mucho
peso|🐧|Un pingüino emperador|de 22 a 45 kg|🦅|Un cóndor de los Andes|15 kg como mucho
peso|🪨|Una piedra grande de Stonehenge|unas 25 toneladas|🔺|Un bloque normal de la Gran Pirámide|unas 2,5 toneladas
peso|🪐|El planeta Neptuno|17 veces la Tierra|🪐|El planeta Urano|14 veces la Tierra
peso|🍯|Un litro de miel|unos 1,4 kg|💧|Un litro de agua|1 kg
peso|💧|Un litro de agua|1 kg|🫒|Un litro de aceite de oliva|unos 0,9 kg
peso|🥇|Un litro de oro|19,3 kg|🔩|Un litro de plomo|11,3 kg
peso|🐊|Un cocodrilo marino de los grandes|más de 1.000 kg|🦁|Un león macho|unos 190 kg
peso|🐼|Un oso panda adulto|unos 100 kg|🐺|Un lobo adulto|unos 40 kg
dura|🗽|Un vuelo de Madrid a Nueva York|unas 8 horas y media|💍|«El retorno del rey», en el cine|3 h 21 min
dura|💍|«El retorno del rey», en el cine|3 h 21 min|✈️|El Concorde, de Nueva York a Londres, en su récord|2 h 53 min
dura|🚢|La película «Titanic»|3 h 15 min|🦸|«Vengadores: Endgame»|3 h 1 min
dura|⚽|Un partido de fútbol, sin descanso ni añadido|90 min|🤠|«Toy Story»|81 min
dura|🏠|«Solo en casa»|1 h 43 min|⚽|Un partido de fútbol, sin descanso ni añadido|1 h 30 min
dura|🧙|«Harry Potter y la cámara secreta»|2 h 41 min|🧙|«Las reliquias de la Muerte», parte 2|2 h 10 min
dura|👼|«¡Qué bello es vivir!»|2 h 10 min|🏠|«Solo en casa»|1 h 43 min
dura|⛄|«Frozen»|1 h 42 min|🦁|«El rey león», la de dibujos|1 h 28 min
dura|🚂|«Polar Express»|1 h 40 min|🎃|«Pesadilla antes de Navidad»|1 h 16 min
dura|🛩️|El primer vuelo de los hermanos Wright|12 segundos|🏃|El récord de Usain Bolt en 100 metros|9,58 segundos
dura|🍇|Las doce campanadas de Nochevieja|unos 36 segundos|🛩️|El primer vuelo de los hermanos Wright|12 segundos
dura|☀️|El viaje de la luz del Sol hasta la Tierra|8 min 20 s|🎸|«Bohemian Rhapsody», de Queen|5 min 55 s
dura|🧟|El videoclip de «Thriller»|casi 14 min|☀️|El viaje de la luz del Sol hasta la Tierra|8 min 20 s
dura|🌍|Venus en dar una vuelta sobre sí mismo|243 días|☀️|Venus en dar una vuelta al Sol|225 días
dura|☀️|Mercurio en dar una vuelta al Sol|88 días|🐶|El embarazo de una perra|unos 63 días
dura|🐘|El embarazo de una elefanta|unos 22 meses|🦒|El embarazo de una jirafa|unos 15 meses
dura|🐪|El embarazo de una dromedaria|unos 15 meses|🐄|El embarazo de una vaca|unos 9 meses
dura|🐱|El embarazo de una gata|unos 2 meses|🐰|El embarazo de una coneja|1 mes
dura|🐧|Incubar un huevo de pingüino emperador|unos 65 días|🐔|Incubar un huevo de gallina|21 días
dura|⛪|Construir Notre Dame de París|unos 180 años|⚔️|La guerra de los Cien Años|116 años
dura|🗼|Construir la Torre Eiffel|unos 2 años|🏙️|Construir el Empire State|poco más de 1 año
dura|🏛️|Construir El Escorial|21 años|🗼|Construir la Torre Eiffel|unos 2 años
dura|🎩|«La vuelta al mundo», según Julio Verne|80 días|⛵|El primer viaje de Colón, desde Palos hasta América|70 días
dura|⛵|La primera vuelta al mundo en barco|casi 3 años|🔴|El viaje de ida a Marte del robot Perseverance|unos 7 meses
dura|💍|«El retorno del rey», en el cine|3 h 21 min|🛰️|La Estación Espacial en dar una vuelta a la Tierra|1 h 33 min
dura|🐜|La vida de algunas hormigas reinas|hasta 30 años|🐹|La vida de un hámster dorado|unos 2 años
dura|🐨|Lo que duerme un koala al día|hasta 20 horas|🦒|Lo que duerme una jirafa al día|unas 4 horas y media
dura|🌕|La Luna en dar una vuelta a la Tierra|27 días|👨‍🚀|El viaje completo del Apolo 11|8 días
alto|🏙️|El Empire State, con antena|443 m|🗼|La Torre Eiffel|330 m
alto|🏙️|El rascacielos Burj Khalifa|828 m|🗼|Dos torres Eiffel, una encima de otra|660 m
alto|🔺|La Gran Pirámide, cuando se construyó|147 m|🕰️|La torre del Big Ben|96 m
alto|🗽|La Estatua de la Libertad, sin el pedestal|46 m|⛰️|El Cristo de Río, sin el pedestal|30 m
alto|🕌|La Giralda de Sevilla|95 m|🏛️|La torre de Pisa|56 m
alto|🚀|El cohete que llevó al hombre a la Luna|111 m|🗽|La Estatua de la Libertad, con pedestal|93 m
alto|🌋|El monte Fuji|3.776 m|🌋|El Teide|3.715 m
alto|🌋|El Teide|3.715 m|⛰️|El Mulhacén|3.479 m
alto|🦁|El Kilimanjaro|5.895 m|🏔️|El Mont Blanc|4.806 m
alto|🔴|El monte Olimpo de Marte|unos 22 km|🏔️|El Everest|8,8 km
alto|🦒|Una jirafa macho|más de 5 m|🏀|Una canasta de baloncesto|3,05 m
alto|🏀|Una canasta de baloncesto|3,05 m|🥅|Una portería de fútbol|2,44 m
largo|🌊|La medusa melena de león más larga que se ha medido|unos 36 m|🐋|La ballena azul más larga|unos 30 m
largo|🐋|La ballena azul más larga|unos 30 m|🎾|Una pista de tenis|23,8 m
largo|🏊|Una piscina olímpica|50 m|🏀|Una pista de baloncesto|28 m
largo|🗼|La Torre Eiffel, tumbada|330 m|🚢|El Titanic|269 m
largo|🚢|El Titanic|269 m|✈️|El avión de pasajeros más grande, el Airbus A380|73 m
largo|🐉|Todas las murallas chinas juntas|21.196 km|🚂|El tren Transiberiano, de punta a punta|9.289 km
largo|🏞️|El río Nilo|más de 6.600 km|🎻|El río Danubio|2.850 km
largo|🏞️|El río Tajo|1.007 km|🏞️|El río Ebro|930 km
largo|🏞️|El río Ebro|930 km|🥐|El río Sena|777 km
largo|🌊|La fosa de las Marianas, hacia abajo|casi 11 km|🏔️|El Everest, hacia arriba|8,8 km
grande|🌕|La Luna|3.475 km de ancho|❄️|Plutón|2.377 km de ancho
grande|🪐|Ganímedes, una luna de Júpiter|5.268 km de ancho|☀️|El planeta Mercurio|4.879 km de ancho
grande|🪐|El planeta Urano|51.100 km de ancho|🪐|El planeta Neptuno|49.500 km de ancho
grande|🦘|Australia|7,7 millones de km²|🧊|Groenlandia|2,2 millones de km²
grande|🐫|Argelia|2,4 millones de km²|🧊|Groenlandia|2,2 millones de km²
grande|🦁|África|30 millones de km²|🗽|América del Norte|25 millones de km²
grande|💃|España|506.000 km²|🗾|Japón|378.000 km²
grande|🍕|Italia|302.000 km²|☕|El Reino Unido|244.000 km²
grande|🌋|Islandia|103.000 km²|🐓|Portugal|92.000 km²
grande|🏝️|Mallorca|3.640 km²|🏰|Luxemburgo|2.586 km²
grande|🌳|El parque del Retiro, en Madrid|más de 100 hectáreas|⛪|El Vaticano|menos de 50 hectáreas
grande|🌲|La Casa de Campo, en Madrid|más de 1.700 hectáreas|🗽|Central Park, en Nueva York|341 hectáreas
grande|🗽|Central Park, en Nueva York|3,4 km²|🎰|Mónaco|2,1 km²
rapido|🦅|Un halcón peregrino en picado|hasta 390 km/h|🚄|Un AVE|unos 300 km/h
rapido|🏸|El volante de bádminton, en su récord|565 km/h|🚄|Un AVE|unos 300 km/h
rapido|🦒|Una jirafa a la carrera|60 km/h|🏃|Usain Bolt en su mejor momento|44,7 km/h
rapido|🎢|La montaña rusa Red Force, en Tarragona|180 km/h|🐆|Un guepardo|unos 100 km/h
rapido|🐦|Un avestruz|70 km/h|🏃|Usain Bolt en su mejor momento|44,7 km/h
rapido|🏃|Usain Bolt en su mejor momento|44,7 km/h|🐘|Un elefante|25 km/h
rapido|🛗|El ascensor más rápido de la Torre de Shanghái|74 km/h|🏃|Usain Bolt en su mejor momento|44,7 km/h
rapido|🔊|El sonido|unos 1.235 km/h|✈️|Un avión Boeing 747|unos 900 km/h
rapido|✈️|El avión Concorde|2.179 km/h|🌍|El suelo del ecuador, por el giro de la Tierra|1.670 km/h
rapido|🌍|La Tierra alrededor del Sol|unos 107.000 km/h|🛰️|La Estación Espacial Internacional|unos 28.200 km/h
rapido|🦅|Un halcón peregrino en picado|hasta 390 km/h|🎢|La montaña rusa más rápida de España|180 km/h
viejo|🎓|La Universidad de Oxford|ya había clases en 1096|🦅|La capital de los aztecas|1325
viejo|🔺|La Gran Pirámide de Egipto|hacia el año 2600 antes de Cristo|🦣|La muerte de los últimos mamuts|hacia el año 2000 antes de Cristo
viejo|🦈|Los tiburones|más de 400 millones de años|🦕|Los dinosaurios|unos 230 millones de años
viejo|🦕|El estegosaurio|hace unos 150 millones de años|🦖|El tiranosaurio|hace unos 67 millones de años
viejo|🎮|La empresa Nintendo|1889|⚽|El Fútbol Club Barcelona|1899
viejo|🥤|La Coca-Cola|1886|🗼|La Torre Eiffel|1889
viejo|📠|El fax|1843|☎️|El teléfono|1876
viejo|🥫|La lata de conservas|1810|🔧|El abrelatas|1855
viejo|▶️|YouTube|2005|📱|El iPhone|2007
viejo|🔎|Google|1998|📚|La Wikipedia|2001
viejo|🕹️|La consola Game Boy|1989|💬|El primer mensaje SMS|1992
viejo|🍄|El juego «Super Mario Bros.»|1985|🍩|La serie «Los Simpson»|1989
viejo|⚡|El primer juego de Pokémon|1996|🧙|El primer libro de Harry Potter|1997
viejo|🕵️|Mortadelo y Filemón|1958|🏺|Astérix|1959
viejo|🐶|Tintín|1929|🦸|Superman|1938
viejo|🦆|El pato Donald|1934|🦇|Batman|1939
viejo|🧽|Bob Esponja|1999|👹|La película «Shrek»|2001
viejo|🎩|El Monopoly|1935|👠|La muñeca Barbie|1959
viejo|👠|La muñeca Barbie|1959|🧱|Los muñecos de Playmobil|1974
viejo|🚗|El SEAT 600|1957|🚙|El Mini original|1959
viejo|⛪|La catedral de Notre Dame|empezada en 1163|🏰|La Alhambra de Granada|empezada en 1238
viejo|🏰|La Alhambra de Granada|empezada en 1238|🦙|La ciudad inca de Machu Picchu|hacia 1450
viejo|🦙|La ciudad inca de Machu Picchu|hacia 1450|🕌|El Taj Mahal de la India|empezado hacia 1631
viejo|🖼️|«La Gioconda»|empezada hacia 1503|👑|«Las meninas»|1656
viejo|🌌|«La noche estrellada»|1889|🐴|El «Guernica»|1937
viejo|👓|Las gafas|hacia 1290|📖|La imprenta de Gutenberg|hacia 1440
viejo|🚲|La abuela de la bici, sin pedales|1817|🚗|El coche de gasolina|1886
viejo|🪂|El primer salto en paracaídas desde un globo|1797|✈️|El avión de los hermanos Wright|1903
hay|🏝️|Islas de Suecia|267.570|🌴|Islas de Indonesia|17.380
hay|👶|Huesos de un recién nacido|unos 270|🧑|Huesos de un adulto|206
hay|🐶|Dientes de un perro adulto|42|🧑|Dientes de una persona adulta|32
hay|🐌|Dientes diminutos de un caracol|miles|🐊|Dientes de un cocodrilo del Nilo|de 64 a 68
hay|🦁|Países de África|54|🗽|Estados de Estados Unidos|50
hay|🎹|Teclas de un piano|88|♟️|Casillas de un tablero de ajedrez|64
hay|🎲|Casillas numeradas del parchís|68|🦆|Casillas del juego de la oca|63
hay|♟️|Casillas de un tablero de ajedrez|64|🃏|Cartas de póquer, sin comodines|52
hay|🃏|Cartas de póquer, sin comodines|52|⚫|Fichas de un dominó|28
hay|🪆|Letras del alfabeto ruso|33|🐂|Letras del alfabeto español|27
hay|🎼|Cuerdas de un arpa de orquesta|47|🎸|Cuerdas de una guitarra española|6
hay|🗽|Estrellas de la bandera de Estados Unidos|50|🌟|Estrellas de la bandera de Europa|12
hay|🦀|Patas de un cangrejo, con las pinzas|10|🕷️|Patas de una araña|8
hay|🕷️|Ojos de casi todas las arañas|8|🐝|Ojos de una abeja|5
hay|🪐|Lunas conocidas de Saturno|más de 270|🪐|Lunas conocidas de Júpiter|115
hay|🐅|Habitantes de Bangladés|unos 179 millones|🪆|Habitantes de Rusia|unos 146 millones
hay|💃|Habitantes de España|casi 50 millones|🍁|Habitantes de Canadá|casi 42 millones
hay|🌴|Habitantes de California|unos 39 millones|🦘|Habitantes de Australia|unos 27 millones
hay|🚢|Personas a bordo del Titanic|unas 2.200|✈️|Pasajeros que caben, como mucho, en un Airbus A380|853
hay|🗼|Escalones de la Torre Eiffel hasta arriba del todo|1.665|🏛️|Escalones de la torre de Pisa|menos de 300
hay|🌍|Países que juegan el Mundial de fútbol desde 2026|48|🏀|Países que juegan el Mundial de baloncesto|32
rapido|🐕|Un galgo de carreras|69 km/h|🏃|Usain Bolt en su mejor momento|44,7 km/h
rapido|🐇|Una liebre europea|70 km/h|🐻|Un oso polar|40 km/h
rapido|🎾|El saque de tenis más rápido|263 km/h|🎢|La montaña rusa más rápida de España|180 km/h
hay|🦉|Huesos del cuello de un búho|14|🦒|Huesos del cuello de una jirafa|7
hay|🪱|Patas del milpiés con más patas|más de 1.300|🦀|Patas de cien cangrejos juntos|1.000
hay|🐙|Brazos de un pulpo|8|⭐|Brazos de casi todas las estrellas de mar|5`.trim().split('\n').map(l=>{const [t,e,n,c,e2,n2,c2]=l.trim().split('|');return{t,l:[{e,n,c},{e:e2,n:n2,c:c2}],id:n+'/'+n2+'/'+t}});

 /* ---- qué toca ---- no vuelve una pareja hasta gastarlas todas, ni una misma cosa hasta un par de partidas después */
 const VISTAS='calo-parejas',CERCA=100;
 const memo0=()=>{let m={};try{m=JSON.parse(localStorage.getItem(VISTAS))||{}}catch(e){}return{v:Array.isArray(m.v)?m.v:[],c:Array.isArray(m.c)?m.c:[]}};
 const mezcla=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 function elige(){
  const M=memo0(),sale=[],cosas=p=>p.l.map(o=>o.n);
  if(P.filter(p=>!M.v.includes(p.id)).length<CADENA*3)M.v=M.v.slice(-Math.floor(P.length/2));
  /* de más a menos exigente: tema nuevo y nada visto hace poco; si no llega, se afloja */
  for(const vale of [p=>!sale.some(q=>q.t===p.t)&&!cosas(p).some(n=>M.c.includes(n)),p=>!cosas(p).some(n=>M.c.includes(n)),()=>true])
   for(const p of mezcla(P)){if(sale.length>=CADENA)break;if(!M.v.includes(p.id)&&!sale.includes(p)&&!cosas(p).some(n=>sale.some(q=>cosas(q).includes(n)))&&vale(p))sale.push(p)}
  M.v.push(...sale.map(p=>p.id));M.c=[...M.c,...sale.flatMap(cosas)].slice(-CERCA);try{localStorage.setItem(VISTAS,JSON.stringify(M))}catch(e){}
  return mezcla(sale)}

 /* ================= TELE ================= */
 const VER=5;/* segundos con las cifras a la vista */
 const pon=(i,mas)=>{const p=P[G.it.l[i]],g=G.it.g[i];return{q:TEMA[p.t],paso:'toca',i,de:CADENA,it:(g?[1,0]:[0,1]).map(k=>({e:p.l[k].e,n:p.l[k].n})),ac:{},ra:{},mr:{},...mas}};
 /* g: en qué lado sale la que gana */
 function plantea(){G.it={l:elige().map(p=>P.indexOf(p)),g:Array.from({length:CADENA},()=>Math.random()<.5?1:0)};return pon(0)}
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
  d.res=Object.fromEntries(l.map(o=>[o.id,o.a]));d.por=Object.fromEntries(l.map(o=>[o.id,o.a===CADENA?'¡Las cinco! +1':o.r>1?'Racha de '+o.r:'']));
  d.sol=mx?mx+' de '+CADENA+': '+l.filter(o=>o.a===mx).map(o=>G.j[o.id].n).join(', ').replace(/, ([^,]*)$/,' y $1'):'Nadie ha acertado ninguna';
  repartir(puntos(l,G.n))}
 /* l:[{id,a:aciertos,r:mejor racha}] · como en Reto relámpago; a igual número de aciertos, manda la racha */
 const puntos=(l,n)=>Reglas.reto(l.map(o=>({id:o.id,x:o.a?o.a+o.r/10:0})),n);
 /* el reloj de «ver» llega a cero sin bocina: pasa solo, también tras recargar la tele */
 function vence(){if(!espera())return false;cierra();return true}
 const chapas=l=>l.map(i=>G.j[i]?`<span class="pev" style="--c:${G.j[i].c}">${esc(G.j[i].n)}</span>`:'').join('');
 function tele(){
  const d=G.d,ver=d.paso==='ver',v=d.v||{},vivos=Object.keys(d.ra).filter(i=>G.j[i]&&d.ra[i]>=2).sort((a,b)=>d.ra[b]-d.ra[a]),mx=vivos.length?d.ra[vivos[0]]:0,top=vivos.filter(i=>d.ra[i]===mx);
  const racha=mx?`<b>Racha de ${mx}:</b> ${top.length>6?top.length+' personas':top.map(i=>esc(G.j[i].n)).join(', ')}`:d.i||ver?'Sin rachas todavía':'Tocad en el móvil la que gana';
  return `<div class="card pe ${ver?'ver':''}"><p class="pei">${Array.from({length:d.de},(_,i)=>`<i class="${i<d.i?'ya':i===d.i?'es':''}">${i+1}</i>`).join('')}</p><div class="q">${esc(d.q)}</div><div class="pep">${d.it.map((o,i)=>`<div class="pec ${ver?i===d.ok?'gana':'pierde':''}"><span class="ped" aria-hidden="true">${o.e}</span><b>${esc(o.n)}</b>${ver?`<strong>${esc(d.c[i])}</strong><div class="pvs">${chapas(Object.keys(v).filter(k=>v[k]===i))}</div>`:''}</div>`).join('<em>o</em>')}</div><p class="note per">${racha}</p></div>`}
 function fin(){
  const d=G.d,l=Object.entries(d.res||{}).sort((a,b)=>b[1]-a[1]||(d.mr[b[0]]||0)-(d.mr[a[0]]||0));
  return `<div class="card"><div class="q2">Cinco parejas: así ha quedado</div><div class="ans m">${esc(l.filter(o=>o[1]===l[0][1]).length>4?l[0][1]+' de '+CADENA:d.sol)}</div><div class="filas">${l.slice(0,16).map(([i,a],k)=>fila(i,a+' de '+CADENA,0,k)).join('')}</div></div>`}

 /* ================= MÓVIL ================= */
 function movil(){
  const d=E.d,yo=M.id;
  if(d.paso==='ver'){const v=(d.v||{})[yo],si=v===d.ok,r=(d.ra||{})[yo]||0,a=(d.ac||{})[yo]||0;
   return[`<div class="pem ${si?'si':''}" data-foco tabindex="-1"><b>${v===undefined?'Sin respuesta':si?'¡Bien!':'¡Uy, no!'}</b></div><ul class="pel">${d.it.map((o,i)=>`<li class="${i===d.ok?'gana':''}"><span class="ped" aria-hidden="true">${o.e}</span><div>${esc(o.n)}<b>${esc(d.c[i])}</b></div></li>`).join('')}</ul><p class="qm">${E.uno?'Lleváis':'Llevas'} ${a} de ${d.i+1}${r>1?` · <b>racha de ${r}</b>`:''}</p>`,'verp'+E.k]}
  const t=env?env.v:undefined,p=E.js.find(x=>x.id===yo)||{},llego=p.ok&&!pend;
  return[pregunta(d.q)+`<div class="peb">${d.it.map((o,i)=>`<button data-m="petoca" data-i="${i}" aria-pressed="${t===i}"><span class="ped" aria-hidden="true">${o.e}</span><b>${esc(o.n)}</b></button>`).join('')}</div><p class="note ${env?llego?'llego':'yendo':''}">${env||p.ok?llego?'✓ La tele ya lo tiene. Puedes cambiar.':'Enviando…':`Pareja ${d.i+1} de ${d.de}`}</p>`,'toca'+E.k+t+llego]}
 ACM.petoca=b=>{if(E.juego==='pesa'&&E.d.paso==='toca')manda(+b.dataset.i)};

 const COBRO=['Cuantos más rivales superes en aciertos, más turrones: hasta 5. Si empatáis, manda la racha. Las cinco dan 1 más.','Con 4 o más jugadores, el primero suma 2 extra y el segundo, 1.'];
 JUEGOS.push({id:'pesa',min:2,seg:12,mas:35,grupo:'movil',que:'¿Un hipopótamo o un coche? Cinco parejas seguidas',tono:['rapido'],name:'¿Qué pesa más?',wl:['¿Qué pesa','más?'],color:'#8a4a1c',
  pasos:['Salen dos cosas. Tocad en el móvil la que pesa más, dura más, corre más…','Cinco parejas seguidas por ronda. ¡A ver quién aguanta la racha!',...COBRO]});
 DIB.pesa=()=>dibu(`<path d="M100 40v124M62 172h76" stroke-width="9"/><path d="M28 78 172 50" stroke-width="9"/><circle cx="100" cy="62" r="10" fill="#d3a03c"/><path d="M28 78 8 128h44ZM172 50l-22 50h44Z" fill="#fffaf0"/><path d="M4 128h50q-4 22-25 22T4 128Z" fill="#c8281c"/><path d="M146 100h50q-4 22-25 22t-25-22Z" fill="#1f6f78"/><path d="M12 126q0-22 17-22t18 22Z" fill="#8d8a94"/><circle cx="24" cy="116" r="2.500" fill="#221c15"/><circle cx="35" cy="116" r="2.500" fill="#221c15"/><path d="M158 98q2-20 14-20t13 20Z" fill="#f0b428"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>espera()?[]:juegan().map(p=>p.id),valida:1,
  recalcula:(R,s,q)=>{const d=G.d;q.forEach(i=>{d.ac[i]=0;d.mr[i]=0});s.forEach(i=>{d.ac[i]=CADENA;d.mr[i]=CADENA});G.fase='jugar';d.paso='ver';d.i=CADENA-1;cierra();return null}};
 return{P,TEMA,CADENA,plantea,recibe,espera,cierra,vence,puntos,tele,fin,movil};
})();
