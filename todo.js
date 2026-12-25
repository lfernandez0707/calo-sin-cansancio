/* ================= TODO O NADA: 100 monedas de chocolate, repartidas entre las respuestas =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Todo en unas pocas líneas.
   Cada ronda es una pregunta, con las monedas que quedaron de la anterior. Las monedas viven en G.todo, en la tele, y en
   G.d.mon van las de cada uno. La respuesta buena está solo en G.it hasta que se abren las trampillas: nunca en G.d.
   Los turrones se pagan una vez, al final; si se salta el resto del juego, los paga salda(). */
const Todo=(()=>{
 const INICIO=100,RESCATE=20,PASO=5;
 /* nivel|pregunta|la buena|falsas, de la más creíble a la menos: con tres respuestas se quita la última y con dos, las dos últimas */
 const PREGUNTAS=`1|¿Cuál es el animal más grande del mundo?|La ballena azul|El cachalote|El tiburón ballena|El elefante africano
1|¿Cuántas patas tiene una araña?|Ocho|Seis|Diez|Doce
1|¿Con las semillas de qué planta se hace el chocolate?|Cacao|Algarrobo|Café|Vainilla
1|¿A qué planeta llamamos «el planeta rojo»?|Marte|Júpiter|Venus|Mercurio
1|¿Qué río pasa por Zaragoza?|El Ebro|El Duero|El Tajo|El Júcar
1|¿Qué río pasa por Sevilla?|El Guadalquivir|El Guadiana|El Tajo|El Segura
1|¿Qué idioma oficial se habla en Brasil?|Portugués|Español|Brasileño|Inglés
1|¿En qué ciudad está la Alhambra?|Granada|Córdoba|Sevilla|Málaga
1|¿Quién pintó «Las meninas»?|Velázquez|Goya|Murillo|El Greco
1|¿Qué gas toman las plantas del aire para fabricar su alimento?|Dióxido de carbono|Oxígeno|Nitrógeno|Helio
1|Según la tradición española, ¿qué rey mago trae la mirra?|Baltasar|Gaspar|Melchor|Artabán
1|¿Con qué se hace el mazapán?|Almendra y azúcar|Avellana y miel|Coco y harina|Piñones y huevo
1|¿Cuántos jugadores de cada equipo hay en la pista de baloncesto?|Cinco|Seis|Siete|Cuatro
1|¿Cuál es el océano más grande?|El Pacífico|El Atlántico|El Índico|El Ártico
1|¿En qué país están las pirámides de Guiza?|Egipto|Sudán|México|Marruecos
1|¿Cómo se llama la cría de la rana?|Renacuajo|Alevín|Oruga|Polluelo
1|¿Cuál es el hueso más largo del cuerpo?|El fémur|La tibia|El húmero|El peroné
1|¿Quién escribió «Don Quijote de la Mancha»?|Miguel de Cervantes|Lope de Vega|Francisco de Quevedo|Calderón de la Barca
1|¿De qué color es la esmeralda?|Verde|Azul|Roja|Amarilla
1|¿Qué ciudad tiene un acueducto romano en la plaza del Azoguejo?|Segovia|Mérida|Tarragona|Toledo
1|¿Cuál es el continente más frío?|La Antártida|Asia|Europa|América del Norte
1|¿Cuál es la moneda de Japón?|El yen|El yuan|El won|La rupia
1|¿De qué árbol es la hoja de la bandera de Canadá?|Arce|Roble|Plátano de sombra|Vid
1|¿Cuál es el animal terrestre más rápido?|El guepardo|El berrendo|El león|El galgo
1|¿Cuál es el ave más grande del mundo?|El avestruz|El emú|El cóndor|El albatros
1|¿Qué metal es líquido a temperatura ambiente?|Mercurio|Plomo|Estaño|Aluminio
1|¿Cuál es la isla más grande de Baleares?|Mallorca|Menorca|Ibiza|Formentera
1|¿Cuál es el pico más alto de España?|El Teide|El Mulhacén|El Aneto|El Almanzor
1|¿Qué parte del cuerpo cuida un oftalmólogo?|Los ojos|Los oídos|Los pies|Los huesos
1|¿Qué árbol da bellotas?|La encina|El castaño|El nogal|El pino
1|¿Qué deporte se juega en el torneo de Wimbledon?|Tenis|Críquet|Golf|Rugby
1|¿Cuál es el planeta más cercano al Sol?|Mercurio|Venus|Marte|La Tierra
1|¿Qué fruto seco lleva el turrón de Jijona?|Almendra|Avellana|Cacahuete|Nuez
1|¿Qué arquitecto está enterrado en la Sagrada Familia?|Antoni Gaudí|Josep Puig i Cadafalch|Santiago Calatrava|Lluís Domènech i Montaner
1|¿Qué mar baña la costa de Asturias?|El Cantábrico|El Mediterráneo|El mar del Norte|El Adriático
1|¿Quién talló a Pinocho?|Geppetto|Comefuego|Pepito Grillo|El zorro
1|¿Qué paga quien encuentra el haba en el roscón, según la tradición?|El roscón|El chocolate|La cena de Reyes|Un décimo de lotería
1|¿Qué mineral es el más duro?|El diamante|El cuarzo|El topacio|El rubí
1|¿Cómo se llama el miedo a los espacios cerrados?|Claustrofobia|Agorafobia|Acrofobia|Aracnofobia
1|¿Quién dibujó a Mafalda?|Quino|Mingote|Forges|Ibáñez
1|¿En qué ciudad viven los Simpson?|Springfield|Shelbyville|South Park|Quahog
1|¿En qué fruta vive Bob Esponja?|En una piña|En un coco|En una sandía|En una papaya
1|¿Cómo se llama el reno de la nariz roja?|Rodolfo|Cometa|Relámpago|Bailarín
1|¿Cómo se llama el muñeco de nieve de «Frozen»?|Olaf|Sven|Kristoff|Hans
1|¿De qué continente vino la patata a Europa?|De América|De Asia|De África|De Oceanía
1|¿Quién pintó «La noche estrellada»?|Vincent van Gogh|Claude Monet|Paul Gauguin|Paul Cézanne
1|¿Qué animal sale en el logotipo de WWF?|El panda gigante|El koala|El tigre|El elefante
2|¿Cuál es la capital de Australia?|Canberra|Sídney|Melbourne|Perth
2|¿Cuál es la isla más grande de Canarias?|Tenerife|Fuerteventura|Gran Canaria|Lanzarote
2|¿Quién escribió «La casa de Bernarda Alba»?|Federico García Lorca|Ramón del Valle-Inclán|Jacinto Benavente|Rafael Alberti
2|¿Qué ciudad fue la capital del Imperio inca?|Cuzco|Machu Picchu|Lima|Quito
2|¿Qué elemento químico tiene el símbolo Ag?|La plata|El oro|El mercurio|El argón
2|¿Qué país regaló la Estatua de la Libertad a Estados Unidos?|Francia|Reino Unido|Italia|España
2|¿Quién pintó «El jardín de las delicias»?|El Bosco|Brueghel el Viejo|Durero|Jan van Eyck
2|¿En qué museo está el «Guernica»?|En el Reina Sofía|En el Prado|En el Thyssen|En el Guggenheim de Bilbao
2|¿Quién compuso «Las cuatro estaciones»?|Vivaldi|Bach|Boccherini|Händel
2|¿Quién compuso el ballet «El cascanueces»?|Chaikovski|Stravinski|Prokófiev|Johann Strauss
2|¿De qué país es originaria la flor de Pascua?|México|Países Bajos|Brasil|China
2|¿Con qué recoge una serpiente los olores del aire?|Con la lengua|Con las escamas|Con los colmillos|Con los párpados
2|¿Cuál es el país más pequeño del mundo?|Ciudad del Vaticano|Mónaco|San Marino|Nauru
2|¿Quién completó la primera vuelta al mundo cuando murió Magallanes?|Juan Sebastián Elcano|Vasco Núñez de Balboa|Américo Vespucio|Vasco de Gama
2|¿Qué ciudad se llamó antes Constantinopla?|Estambul|Atenas|El Cairo|Ankara
2|¿Quién ganó un Nobel de Física y otro de Química?|Marie Curie|Rosalind Franklin|Irène Joliot-Curie|Lise Meitner
2|¿Quién descubrió la penicilina?|Alexander Fleming|Louis Pasteur|Santiago Ramón y Cajal|Robert Koch
2|¿Qué estudiaba Santiago Ramón y Cajal cuando ganó el Nobel?|Las neuronas|La sangre|El corazón|Los virus
2|¿Qué especia se saca de una flor morada, hebra a hebra?|El azafrán|La canela|La cúrcuma|El pimentón
2|¿De dónde es típico el cachopo?|De Asturias|De Cantabria|De Galicia|De La Rioja
2|¿De qué animal es la leche del queso manchego?|De oveja|De cabra|De vaca|De búfala
2|¿Cómo se llama el tronco navideño al que pegan con un palo los niños en Cataluña?|Caga tió|Caganer|Pessebre|Escudella
2|¿Quién escribió «Cuento de Navidad», el del señor Scrooge?|Charles Dickens|Hans Christian Andersen|Mark Twain|Oscar Wilde
2|¿En qué ciudad nació Mozart?|En Salzburgo|En Viena|En Praga|En Múnich
2|¿Cuál es el hueso más pequeño del cuerpo?|El estribo|El martillo|La rótula|La falange del meñique
2|¿Qué ciudad gallega está rodeada por una muralla romana?|Lugo|Ourense|Pontevedra|Santiago de Compostela
2|¿Quién fue la mascota de la Expo de Sevilla del 92?|Curro|Cobi|Naranjito|Fluvi
2|¿Quién dirigió «Todo sobre mi madre» y «Volver»?|Pedro Almodóvar|Alejandro Amenábar|Fernando Trueba|Luis García Berlanga
2|¿Cuál es la capital de Canadá?|Ottawa|Toronto|Montreal|Vancouver
2|¿Cuál es la capital de Turquía?|Ankara|Estambul|Esmirna|Antalya
2|¿Qué invento popularizó el ingeniero Manuel Jalón?|La fregona|El futbolín|El botijo|El abrelatas
2|¿Qué rey mandó construir el monasterio de El Escorial?|Felipe II|Carlos I|Felipe III|Fernando VI
2|¿Quién fue el último rey de la Granada musulmana?|Boabdil|Almanzor|Muley Hacén|Abderramán III
2|¿En qué batalla fue herido Cervantes en la mano?|En Lepanto|En Trafalgar|En Pavía|En San Quintín
2|¿Qué mamífero pone huevos?|El ornitorrinco|El canguro|El armadillo|El pangolín
2|¿En qué animal es el macho quien lleva los huevos en una bolsa?|El caballito de mar|El canguro|El koala|El pingüino
2|¿Qué estudia la micología?|Los hongos y las setas|Los insectos|Los caracoles|Las rocas
2|¿Qué se mide con la escala Scoville?|El picante|El dulzor|La acidez|Lo salado
2|¿Qué estrecho separa Asia de América?|El de Bering|El de Magallanes|El de Gibraltar|El de Ormuz
2|¿Cuál es la montaña más alta de África?|El Kilimanjaro|El monte Kenia|El Toubkal|El Ras Dashen
2|¿En qué país está la ciudad de Petra, tallada en la roca?|En Jordania|En Egipto|En Siria|En Arabia Saudí
2|¿Qué país tiene una bandera formada por dos triángulos?|Nepal|Bután|Sri Lanka|Mongolia
2|¿Quién estrenó su novena sinfonía cuando ya estaba sordo?|Beethoven|Mozart|Schubert|Haydn
2|¿Quién esculpió «El pensador»?|Auguste Rodin|Miguel Ángel|Donatello|Bernini
2|¿Qué santo montó el primer belén, según la tradición?|San Francisco de Asís|San Nicolás|San Benito|San Antonio de Padua
2|¿Qué hormona baja el azúcar en la sangre?|La insulina|La adrenalina|La melatonina|El cortisol
2|¿Cuál es el grupo de sangre donante universal?|O negativo|AB positivo|A negativo|B positivo
2|¿Qué perra fue el primer ser vivo que dio vueltas a la Tierra?|Laika|Belka|Strelka|Lassie
2|¿Quién dibujó a Mortadelo y Filemón?|Francisco Ibáñez|José Escobar|Manuel Vázquez|Jan
2|¿Qué animal es Pumba, el amigo de Timón?|Un facóquero|Una hiena|Un tapir|Un hipopótamo
2|¿Qué país ganó el primer Mundial de fútbol?|Uruguay|Argentina|Brasil|Italia
2|¿Cómo es el maillot del mejor escalador del Tour?|Blanco con lunares rojos|Verde|Amarillo|Rosa
2|¿Qué río es el más largo de la península ibérica?|El Tajo|El Ebro|El Duero|El Guadalquivir
2|¿En qué isla está el parque de Timanfaya?|En Lanzarote|En La Palma|En El Hierro|En La Gomera
2|¿Qué volcán sepultó Pompeya?|El Vesubio|El Etna|El Estrómboli|El Teide
2|¿Qué fruto madura bajo tierra?|El cacahuete|La almendra|La avellana|El pistacho
2|¿Qué lengua de España no viene del latín?|El euskera|El catalán|El gallego|El aragonés
2|¿De qué lengua viene la palabra «almohada»?|Del árabe|Del latín|Del griego|Del euskera
2|¿Quién fue maestro de Alejandro Magno?|Aristóteles|Platón|Sócrates|Pitágoras
2|¿Cómo se llamaba el caballo del Cid?|Babieca|Rocinante|Bucéfalo|Pegaso
3|¿Cuál es la luna más grande del sistema solar?|Ganímedes|Titán|La Luna|Europa
3|¿Quién dirigió «Plácido», la película de la cena de Nochebuena con un pobre?|Luis García Berlanga|Juan Antonio Bardem|Luis Buñuel|Fernando Fernán Gómez
3|¿En qué ciudad tiene su sede el Gobierno de Suiza?|En Berna|En Zúrich|En Ginebra|En Basilea
3|¿Cuál es la capital de Kazajistán?|Astaná|Almaty|Taskent|Biskek
3|¿Qué metal aguanta más calor sin fundirse?|El wolframio|El titanio|El platino|El hierro
3|¿Qué hermanos españoles aislaron por primera vez el wolframio?|Los Elhuyar|Los Bécquer|Los Machado|Los Álvarez Quintero
3|¿Qué elemento descubrió en México el madrileño Andrés Manuel del Río?|El vanadio|El cobalto|El titanio|El níquel
3|¿Quién diseñó un submarino eléctrico, botado en Cádiz en 1888?|Isaac Peral|Narciso Monturiol|Leonardo Torres Quevedo|Juan de la Cierva
3|¿Qué inventó Juan de la Cierva?|El autogiro|El paracaídas|El teleférico|El zepelín
3|¿Quién patentó el futbolín en España?|Alejandro Finisterre|Enric Bernat|Manuel Jalón|José María Escrivá
3|¿Quién fue la primera académica de número de la Real Academia Española?|Carmen Conde|Ana María Matute|Carmen Laforet|Rosa Chacel
3|¿Qué novela ganó el primer Premio Nadal?|«Nada»|«La colmena»|«El Jarama»|«Entre visillos»
3|¿Qué español ganó el Nobel de Literatura en 1989?|Camilo José Cela|Miguel Delibes|Vicente Aleixandre|Rafael Alberti
3|¿En qué pueblo francés murió Antonio Machado?|En Colliure|En Bayona|En Lourdes|En Carcasona
3|¿A qué rey llamaron «el mejor alcalde de Madrid»?|A Carlos III|A Carlos IV|A Felipe V|A Fernando VI
3|¿Qué victoria pintó Velázquez en «Las lanzas»?|La rendición de Breda|La batalla de Pavía|La de San Quintín|La de Lepanto
3|En el escudo británico hay un león y otro animal, que representa a Escocia. ¿Cuál?|El unicornio|El ciervo|El águila real|El lobo
3|¿De qué color tiene la piel el oso polar, debajo del pelo?|Negra|Rosa|Blanca|Marrón
3|¿De qué está hecho el cuerno del rinoceronte?|De queratina|De hueso|De marfil|De cartílago
3|¿Qué mide la escala de Beaufort?|La fuerza del viento|Los terremotos|La lluvia|La altura de las mareas
3|¿Cuál es el lago más profundo del mundo?|El Baikal|El Tanganica|El Titicaca|El Superior
3|¿En qué país está Angkor Wat?|En Camboya|En Tailandia|En Vietnam|En Birmania
3|¿Qué país lleva un cedro en la bandera?|Líbano|Chipre|Jordania|Israel
3|¿En qué ciudad transcurre la ópera «Carmen»?|En Sevilla|En Madrid|En Granada|En Toledo
3|¿Quién compuso «El amor brujo»?|Manuel de Falla|Isaac Albéniz|Joaquín Turina|Enrique Granados
3|¿Quién compuso el «Concierto de Aranjuez»?|Joaquín Rodrigo|Manuel de Falla|Isaac Albéniz|Francisco Tárrega
3|¿De quién es el «Peine del viento» de San Sebastián?|De Eduardo Chillida|De Jorge Oteiza|De Pablo Gargallo|De Joan Miró
3|¿Qué país regala cada año el árbol de Navidad de Trafalgar Square, en Londres?|Noruega|Suecia|Finlandia|Canadá
3|¿En qué ciudad se celebró el primer sorteo de la Lotería de Navidad, en 1812?|En Cádiz|En Madrid|En Sevilla|En Barcelona
3|¿Qué mineral es el más blando de la escala de Mohs?|El talco|El yeso|La calcita|La fluorita
3|¿En qué planeta dura más un giro sobre sí mismo que un año?|En Venus|En Mercurio|En Marte|En Saturno
3|¿Qué planeta gira tumbado, casi de lado?|Urano|Neptuno|Saturno|Júpiter
3|¿Quién llegó primero al Polo Sur?|Roald Amundsen|Robert Falcon Scott|Ernest Shackleton|Robert Peary
3|¿Quién fue la primera mujer en viajar al espacio?|Valentina Tereshkova|Sally Ride|Svetlana Savítskaya|Kathryn Sullivan
3|¿Qué país fue el primero en dar el voto a las mujeres en todo su territorio?|Nueva Zelanda|Finlandia|Reino Unido|Estados Unidos
3|¿Quién defendió el voto de las mujeres en las Cortes de 1931?|Clara Campoamor|Victoria Kent|Federica Montseny|Concepción Arenal
3|¿Qué escritora firmaba como «Fernán Caballero»?|Cecilia Böhl de Faber|Emilia Pardo Bazán|Rosalía de Castro|Carolina Coronado
3|¿Qué español ganó el primer Tour de Francia para España?|Federico Martín Bahamontes|Luis Ocaña|Pedro Delgado|Miguel Induráin
3|¿En qué pueblo nació Goya?|En Fuendetodos|En Calanda|En Chinchón|En Tordesillas
3|¿Cuál es la provincia más grande de España?|Badajoz|Cáceres|Ciudad Real|Zaragoza
3|¿Qué pasta italiana significa «gusanitos»?|Los vermicelli|Los fusilli|Los farfalle|Los linguine
3|¿De qué planta sale la vainilla?|De una orquídea|De una palmera|De un cactus|De un lirio
3|¿Quién inventó la World Wide Web?|Tim Berners-Lee|Bill Gates|Steve Jobs|Linus Torvalds
3|La Revolución rusa de Octubre, ¿en qué mes cae en nuestro calendario?|En noviembre|En octubre|En septiembre|En enero
3|¿Cuánto duró la guerra de los Cien Años?|116 años|100 años|99 años|130 años
3|¿Qué día celebra la Navidad la Iglesia ortodoxa rusa?|El 7 de enero|El 6 de enero|El 1 de enero|El 13 de diciembre`.split('\n').map(l=>{const [nv,q,...o]=l.trim().split('|');return{nv:+nv,q,o}});

 /* ---- cuentas, sin pantalla ---- */
 const cuantas=(r,R)=>r>=R?2:r<=Math.ceil((R-1)/2)?4:3;
 const nivel=(r,R)=>1+Math.round(2*(r-1)/Math.max(1,R-1));
 /* lo que vale: enteros de 5 en 5, sin pasarse, y una respuesta vacía como poco */
 const vale=(v,n,mon)=>Array.isArray(v)&&v.length===n&&v.every(x=>Number.isInteger(x)&&x>=0&&x%PASO===0)&&v.reduce((a,x)=>a+x,0)<=mon&&v.includes(0);
 const suma=v=>v.reduce((a,x)=>a+x,0);
 /* como los demás juegos: cinco turrones por ronda para quien no pierde nada, y la última noche, una ronda más */
 const cambio=(mon,tope,parte=1)=>Math.round(mon/INICIO*tope*parte);
 const baraja=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 /* no se repite ninguna hasta gastar las de su nivel; entonces se siguen evitando las 15 últimas, más de dos partidas */
 const VISTAS='calo-todo';
 function saca(nv){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTAS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  const del=PREGUNTAS.filter(p=>p.nv===nv);let l=del.filter(p=>!v.includes(p.q));
  if(!l.length){const g=v.filter(q=>del.some(p=>p.q===q)),fuera=g.slice(0,-15);v=v.filter(q=>!fuera.includes(q));l=del.filter(p=>!v.includes(p.q))}
  const x=l[Math.floor(Math.random()*l.length)];try{localStorage.setItem(VISTAS,JSON.stringify([...v,x.q]))}catch(e){}return x}

 /* ================= TELE ================= */
 const T=()=>G.todo||(G.todo={mon:{},bor:{},hechas:0,pagado:0});
 const tope=()=>5*(rondas()+(G.final||acabado()?1:0));
 /* quien llega tarde entra con lo de quien menos tiene */
 function asegura(){const t=T(),l=lista(),hay=l.map(p=>t.mon[p.id]).filter(x=>x!==undefined);l.forEach(p=>{if(t.mon[p.id]===undefined)t.mon[p.id]=G.ronda>1&&hay.length?Math.max(RESCATE,Math.min(...hay)):INICIO})}
 function plantea(){
  if(G.ronda===1||!G.todo)G.todo={mon:{},bor:{},hechas:0,pagado:0};const t=T(),R=rondas(),n=cuantas(G.ronda,R),x=saca(nivel(G.ronda,R));t.bor={};asegura();
  const resc=lista().filter(p=>t.mon[p.id]<RESCATE).map(p=>p.id);resc.forEach(i=>t.mon[i]=RESCATE);
  const ops=baraja(x.o.slice(0,n));G.it={q:x.q,nv:x.nv,b:ops.indexOf(x.o[0])};
  return{q:x.q,ops,nv:x.nv,mon:{...t.mon},resc,tope:tope(),fin:G.ronda>=R?1:0}}
 /* antes de cada emisión: los que han entrado a media pregunta también tienen monedas */
 function pon(){if(G.fase==='jugar'&&G.d.ops&&lista().some(p=>G.d.mon[p.id]===undefined)){asegura();G.d.mon={...T().mon}}}
 const recibe=(p,v)=>{pon();return G.d.ops&&vale(v,G.d.ops.length,G.d.mon[p.id]||0)&&suma(v)?v.slice():null};
 /* lo que cada uno va poniendo: así, si se acaba el tiempo o se le va el móvil, vale lo que haya puesto */
 function oye(p,m){
  if(m.t!=='todo'||G.juego!=='todo'||G.fase!=='jugar'||m.k!==G.k||!G.d.ops)return;pon();const b=T().bor[p.id];
  if(!vale(m.v,G.d.ops.length,G.d.mon[p.id]||0)||!Number.isFinite(m.n)||b&&b.n>=m.n)return;T().bor[p.id]={n:m.n,v:m.v.slice()};guardar()}
 function cierra(){
  pon();const d=G.d,t=T(),b=G.it.b,cero=d.ops.map(()=>0);d.pone={};d.queda={};d.pierde={};
  lista().forEach(p=>{const i=p.id,v=G.resp[i]||(t.bor[i]||{}).v||cero;d.pone[i]=v;d.queda[i]=v[b];d.pierde[i]=(d.mon[i]||0)-v[b]});
  /* nadie ha tocado nada: no se pierde nada */
  if(!lista().some(p=>suma(d.pone[p.id]))){d.nula=1;d.queda={...d.mon};d.pierde={}}
  d.buena=b;d.sol=d.ops[b];d.pts={};
  if(d.fin&&!d.nula||d.fin&&t.hechas)lista().forEach(p=>{const n=cambio(d.queda[p.id]||0,d.tope);if(n)d.pts[p.id]=n});
  abre()}
 /* se abren las falsas, de la que menos monedas tiene a la que más. Si se recarga la tele, vuelven a empezar */
 const total=i=>Object.keys(G.d.pone||{}).reduce((a,id)=>a+(G.j[id]?G.d.pone[id][i]:0),0);
 function abre(){
  const d=G.d,k=G.k,vive=()=>G.k===k&&G.fase==='suspense',l=d.ops.map((_,i)=>i).filter(i=>i!==d.buena).sort((a,b)=>total(a)-total(b));
  G.paso=1;d.ab=[];fase('suspense');for(let i=0;i<8;i++)tone(700+i*55,.06,'square',.05,.3+i*.11);
  const paso=n=>{
   if(!vive())return;if(n>=l.length){revelar();return}G.paso=n+2;const z=document.querySelector('.tdz');if(z)z.classList.add('tiembla');dice(n?'¿Y ahora?':'Se abre una trampilla…');drumroll(1.2);
   tPaso=setTimeout(()=>{if(!vive())return;const i=l[n],x=total(i),e=document.querySelector(`[data-tr="${i}"]`),z=document.querySelector('.tdz');d.ab.push(i);if(z)z.classList.remove('tiembla');if(e)e.classList.add('cae');
    [420,330,250,170].forEach((f,j)=>tone(f,.12,'square',.12,j*.09));hit(.38,.7,.3,300);dice(x?`Se pierden ${x} monedas`:'Aquí no había nadie');tPaso=setTimeout(()=>paso(n+1),1700)},1350)};
  tPaso=setTimeout(()=>paso(0),2400)}
 const dice=t=>{const e=$('intriga');if(e)e.textContent=t};
 /* al revelar: se apuntan las monedas. Devuelve true si el juego sigue, y entonces aún no hay turrones que anotar */
 function asienta(){
  const d=G.d,t=T();Object.assign(t.mon,d.queda);t.bor={};if(!d.nula)t.hechas++;if(d.fin){t.pagado=1;return false}
  const l=lista(),salvos=l.filter(p=>d.queda[p.id]&&!d.pierde[p.id]),cero=l.filter(p=>!d.queda[p.id]);
  G.nota=d.nula?'Nadie ha repartido: os guardáis las monedas.':cero.length===l.length?`Todos a cero. La casa os deja ${RESCATE} monedas para seguir.`:cero.length?`Quien se queda a cero sigue con ${RESCATE} monedas de la casa.`:salvos.length===l.length?'Nadie pierde nada.':'';return true}
 const suena=()=>{if(Object.values(G.d.queda).some(x=>x)){fanfare();papelillos(80)}else buzz()};
 /* el juego se deja a medias: se pagan las monedas en proporción a las preguntas jugadas, una sola vez */
 function salda(){
  const t=G.todo;if(!t||t.pagado||!t.hechas)return;t.pagado=1;const top=tope(),R=rondas();let n=0;
  lista().forEach(p=>{const x=cambio(t.mon[p.id]||0,top,Math.min(1,t.hechas/R));p.s+=x;n+=x});if(n)toast('Las monedas que os quedaban ya son turrones')}

 const MONEDA='<svg class="tdg" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#f0b428" stroke="#1b120c" stroke-width="3.500"/><circle cx="20" cy="20" r="11" fill="#8a4b22" stroke="#1b120c" stroke-width="2"/><path d="m20 12 2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8Z" fill="#f0b428"/></svg>';
 const quien=(p,x)=>`<span class="tdc" style="--c:${p.c}">${caraDe(p)}${x}</span>`;
 function trampa(i,estado){
  const d=G.d,t=d.pone?total(i):0,l=d.pone?lista().filter(p=>(d.pone[p.id]||[])[i]).sort((a,b)=>d.pone[b.id][i]-d.pone[a.id][i]):[];
  return `<div class="tdo ${estado}" data-tr="${i}"><b>${esc(d.ops[i])}</b><div class="tdm ${l.length>8?'llena':''}">${l.map(p=>quien(p,d.pone[p.id][i])).join('')}</div><div class="tdp"><i></i><i></i></div>${d.pone?`<em>${t?'−'+t:'0'}</em>`:''}</div>`}
 const cambia=()=>`100 monedas valen ${G.d.tope} turrones`;
 function tele(){
  const d=G.d,f=G.fase,n=lista().length;
  if(f==='jugar')return `<div class="card tdk"><p class="tdn">${d.fin?'<b>Última pregunta.</b> '+cambia():(NIVEL[d.nv]||'')+'Repartid las monedas en el móvil'}</p><div class="q">${esc(d.q)}</div><div class="tdz n${d.ops.length}">${d.ops.map((_,i)=>trampa(i,'')).join('')}</div><div class="tdr ${n>8?'llena':''}">${lista().slice().sort((a,b)=>(d.mon[b.id]||0)-(d.mon[a.id]||0)).map(p=>quien(p,MONEDA+(d.mon[p.id]??''))).join('')}</div>${d.resc.length?`<p class="tdn">La casa deja ${RESCATE} monedas a ${esc(d.resc.map(i=>(G.j[i]||{}).n).filter(Boolean).join(', ').replace(/, ([^,]*)$/,' y $1'))}.</p>`:''}</div>`;
  if(f==='suspense')return `<div class="card tdk"><div class="q2">${esc(d.q)}</div><p class="lema" id="intriga">Las monedas están en su sitio</p><div class="tdz alta n${d.ops.length}">${d.ops.map((_,i)=>trampa(i,(d.ab||[]).includes(i)?'cae ya':'')).join('')}</div></div>`;
  const l=lista().filter(p=>d.queda[p.id]!==undefined).sort((a,b)=>d.queda[b.id]-d.queda[a.id]||d.pierde[a.id]-d.pierde[b.id]);
  return `<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.sol)}</div><p class="tdn">${d.fin?cambia():'Monedas que os quedan'}</p><div class="filas ${l.length>8?'densas':''}">${l.map((p,k)=>fila(p.id,d.queda[p.id]+(d.pierde[p.id]?' · pierde '+d.pierde[p.id]:d.queda[p.id]?' · no pierde':''),0,k)).join('')}</div></div>`}

 /* ================= MÓVIL ================= */
 const mias=()=>(E.d.mon||{})[M.id]||0,puesto=()=>{const n=E.d.ops.length;return Array.isArray(bor.td)&&bor.td.length===n?bor.td:(bor.td=Array(n).fill(0))},resto=()=>mias()-suma(puesto());
 let tBor=0,dicho='';const firma=()=>E.k+bor.td;
 const dicta=()=>{if(redM&&redM.vivo()&&E&&E.juego==='todo'&&E.fase==='jugar'&&bor.td){dicho=firma();redM.decir({t:'todo',id:M.id,k:E.k,n:Date.now(),v:bor.td})}};
 setInterval(()=>{if(E&&E.juego==='todo'&&bor.td&&dicho!==firma())dicta()},2000);/* si no había conexión, en cuanto vuelva */
 /* se manda al parar un instante y otra vez poco después, por si el primero se pierde. Tras enviar, vale lo enviado */
 function cambiado(){A();vibra(15);M.tdav='';mvGuarda();pintarM();clearTimeout(tBor);if(fin&&fin-Date.now()<6000){dicta();return}/* al final, cada toque sale al momento */tBor=setTimeout(()=>{dicta();tBor=setTimeout(dicta,1500)},350)}
 const LLENA='Una respuesta tiene que quedarse vacía';
 const cabe=i=>puesto()[i]>0||puesto().filter(x=>!x).length>1;
 ACM.tdmas=b=>{const i=+b.dataset.i,v=puesto(),r=resto();if(!cabe(i)){toast(LLENA);return}if(r<=0){toast('Ya no quedan. Quita de otra o toca «Todo aquí».');return}v[i]+=Math.min(+b.dataset.d,r);cambiado()};
 ACM.tdno=b=>{puesto()[+b.dataset.i]=0;cambiado()};
 ACM.tdtodo=b=>{bor.td=puesto().map((_,i)=>i===+b.dataset.i?mias():0);cambiado()};
 /* a partes iguales, de 5 en 5, entre las que ya tienen algo */
 ACM.tdresto=()=>{const v=puesto(),l=v.map((x,i)=>i).filter(i=>v[i]);if(!l.length)return;for(let r=resto(),j=0;r>0;r-=PASO,j++)v[l[j%l.length]]+=PASO;cambiado()};
 ACM.todo=()=>{const r=resto();if(!suma(puesto()))return;if(r&&M.tdav!==E.k){M.tdav=E.k;pintarM();return}M.tdav='';clearTimeout(tBor);dicta();manda(puesto().slice())};
 const lineas=v=>v?`<p class="tuya tdy">${E.d.ops.map((o,i)=>v[i]?`<span>${esc(o)}</span><b>${v[i]}</b>`:'').join('')}</p>`:'';
 /* lo llama movil.js al final: devuelve lo que se pinta y la clave; sus cuatro primeras letras cambian de pantalla */
 function movil(p,h,clave){
  const d=E.d,f=E.fase,uno=E.uno;
  if(f==='juicio'&&!(E.sal||[]).length)return[h,clave];/* el podio a medias también llega como «juicio», pero sin nada que saltar */
  if(f==='juicio')return[`<h2>¡Atentos a las trampillas!</h2><p>Mira la tele: se abren las falsas.</p>${M.tdop&&M.tdop.k===E.k&&bor.td?M.tdop.html:''}`,'tdoS'+E.k];
  if(f==='reveal'&&d.queda){const q=d.queda[M.id]||0,x=d.pierde[M.id]||0,n=(d.pts||{})[M.id]||0;
   return[`${mvPose(q?7:8)}<div class="premio ${q?'':'cero'}" data-foco tabindex="-1">${d.fin?n?`<b class="sello">+${n} ${n===1?'turrón':'turrones'}</b>`:'<b>Sin monedas, sin turrones</b>':q?`<b class="sello">${q} monedas</b>`:`<b>${uno?'Os quedáis':'Te quedas'} a cero</b>`}</div><p class="qm">${esc(d.sol)}</p><p>${d.nula?'Nadie ha repartido: no se pierde nada.':x?`${uno?'Perdéis':'Pierdes'} ${x} monedas.`:`No ${uno?'perdéis':'pierdes'} ninguna.`}${d.fin&&q?` ${q} monedas valen ${n} ${n===1?'turrón':'turrones'}.`:!d.fin&&q<RESCATE?` La casa ${uno?'os':'te'} deja ${RESCATE} para la siguiente.`:''}</p>`,'tdoR'+E.k]}
  if(f!=='jugar'||!d.ops)return[h,clave];
  const mon=mias();if((d.mon||{})[M.id]===undefined)return[espera('Un momento','La tele está contando tus monedas.'),'tdoW'];
  if((env||p.ok)&&!edita){const v=env&&env.v,ya=!pend,l=lineas(v);M.tdop={k:E.k,html:l};
   return[`<div class="espera enviada"><h2>${ya?'¡Monedas puestas!':'Enviando…'}</h2>${l}<p class="${ya?'llego':'yendo'}">${ya?'✓ La tele ya las tiene.':'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">Cambiar el reparto</button></div>`,'tdoE'+E.k+ya+JSON.stringify(v)]}
  const v=puesto(),r=resto(),s=suma(v),aviso=M.tdav===E.k&&r;M.tdop={k:E.k,html:lineas(v)};
  return[pregunta(d.q).replace('"pm"','"pm tdh"')+`<p class="tdl ${r?'':'cero'}">${MONEDA}<b>${r}</b><span>${r?`por poner, de ${mon}`:`¡Todo puesto!`}${(d.resc||[]).includes(M.id)?' · Regalo de la casa':''}</span></p>
   <div class="tdx">${d.ops.map((o,i)=>{const n=esc(o);return `<div class="${v[i]?'con':''}"><b>${n}</b><output aria-label="${v[i]} monedas en ${n}">${v[i]}</output><p><button data-m="tdno" data-i="${i}" ${v[i]?'':'disabled'} aria-label="Quitar las de ${n}">Quitar</button><button data-m="tdmas" data-i="${i}" data-d="5" aria-label="5 más en ${n}">+5</button><button data-m="tdmas" data-i="${i}" data-d="25" aria-label="25 más en ${n}">+25</button><button data-m="tdtodo" data-i="${i}" aria-label="Todo en ${n}">Todo aquí</button></p></div>`}).join('')}</div>
   <p class="note">${edita?'Hasta que envíes el cambio, vale el reparto de antes.':`Lo que ${uno?'no pongáis':'no pongas'} se pierde. ${LLENA}.`}</p>
   ${s?`<div class="manda tdf">${aviso?`<p class="fallo" role="alert">Quedan ${r} monedas sin poner y se perderían.</p>`:''}${r&&s?'<button class="btn ghost" data-m="tdresto">Repartir el resto</button>':''}<button class="btn red" data-m="todo">${aviso?'Enviar así':edita?'Enviar cambio':'Enviar'}</button></div>`:''}${edita?mvDejar():''}`,
   'tdoF'+E.k+JSON.stringify([v,mon,aviso,edita,d.resc])]}

 const PASOS=()=>{const R=G?rondas():3,t=G&&G.juego==='todo'?tope():5*R;return[
  'Cada uno reparte 100 monedas de chocolate en su móvil y deja una respuesta vacía.',
  'Se abren las trampillas falsas y lo que haya encima se pierde.',
  (R<3?'Hay 4 respuestas y al final, 2.':'Hay 4 respuestas, luego 3 y al final 2.')+' Quien llega a cero sigue con 20 monedas.',
  `Al acabar, 100 monedas valen ${t} turrones; 50, la mitad.`]};
 JUEGOS.push({id:'todo',grupo:'movil',que:'Reparte 100 monedas entre las respuestas; lo falso se pierde',tono:['rapido'],min:2,seg:45,mas:8,name:'Todo o nada',wl:['Todo','o nada'],color:'#2b6fb8',get pasos(){return PASOS()},get eq(){return PASOS().map((t,i)=>i?t:t.replace('Cada uno','Cada equipo'))}});
 DIB.todo=()=>dibu(`<path d="M18 112h164v20H18Z" fill="#8a5a2b"/><path d="M42 132v52M158 132v52" stroke-width="8"/><path d="M60 122 78 176M140 122l-18 54" stroke-width="13"/><path d="M60 122 78 176M140 122l-18 54" stroke="#d3a03c" stroke-width="5"/><path d="M62 112h76v20H62Z" fill="#1b120c"/><g fill="#f0b428"><ellipse cx="38" cy="103" rx="17" ry="8"/><ellipse cx="38" cy="92" rx="17" ry="8"/><ellipse cx="38" cy="81" rx="17" ry="8"/><ellipse cx="162" cy="103" rx="17" ry="8"/></g><g fill="#f0b428"><circle cx="100" cy="42" r="26"/><circle cx="78" cy="88" r="13"/><circle cx="122" cy="92" r="13"/><circle cx="100" cy="152" r="12"/></g><circle cx="100" cy="42" r="17" fill="#8a4b22"/><path d="m100 30 4 8 9 1-6.500 6 1.500 9-8-4-8 4 1.500-9L87 39l9-1Z" fill="#f0b428" stroke-width="3"/><path d="M66 26q-6 8-4 20M134 26q6 8 4 20" stroke-width="5"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={valida:1,sinDoble:1,dice:i=>(G.d.queda||{})[i]===undefined?'':G.d.queda[i]+' monedas',
  /* a media partida lo que se corrige son las monedas; en la última pregunta, los turrones */
  recalcula:(R,s,q)=>{const d=G.d,t=T(),pts={};if(!d.queda)return{};if(!d.nula)Object.keys(R).forEach(i=>{d.pone[i]=R[i];d.queda[i]=R[i][d.buena];d.pierde[i]=(d.mon[i]||0)-d.queda[i]});q.forEach(i=>{d.queda[i]=0;d.pierde[i]=d.mon[i]||0});s.forEach(i=>{d.queda[i]=d.mon[i]||0;d.pierde[i]=0});if(!d.nula)t.hechas--;
   if(d.fin)lista().forEach(p=>{const n=cambio(d.queda[p.id]||0,d.tope);if(n)pts[p.id]=n});return pts}};
 return{PREGUNTAS,INICIO,RESCATE,cuantas,nivel,vale,cambio,saca,tope,plantea,pon,recibe,oye,cierra,abre,asienta,suena,salda,tele,movil};
})();
