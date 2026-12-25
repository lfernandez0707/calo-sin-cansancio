/* ================= TODO O NADA: 100 monedas de chocolate, repartidas entre las respuestas =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Todo en unas pocas líneas.
   Cada ronda es una pregunta, con las monedas que quedaron de la anterior. Las monedas viven en G.todo, en la tele, y en
   G.d.mon van las de cada uno. La respuesta buena está solo en G.it hasta que se abren las trampillas: nunca en G.d.
   Los turrones se pagan una vez, al final; si se salta el resto del juego, los paga salda(). */
const Todo=(()=>{
 const INICIO=100,RESCATE=20,PASO=5;
 /* nivel|pregunta|la buena|falsas, de la más creíble a la menos: con tres respuestas se quita la última y con dos, las dos últimas */
 const PREGUNTAS=`1|Según la tradición española, ¿qué rey mago trae la mirra?|Baltasar|Gaspar|Melchor|Artabán
2|¿Cuál es la capital de Australia?|Canberra|Sídney|Melbourne|Perth
2|¿Cuál es la isla más grande de Canarias?|Tenerife|Fuerteventura|Gran Canaria|Lanzarote
2|¿De qué país es originaria la flor de Pascua?|México|Países Bajos|Brasil|China
2|¿En qué ciudad nació Mozart?|En Salzburgo|En Viena|En Praga|En Múnich
2|¿Cuál es el hueso más pequeño del cuerpo?|El estribo|El martillo|La rótula|La falange del meñique
2|¿Quién fue la mascota de la Expo de Sevilla del 92?|Curro|Cobi|Naranjito|Fluvi
2|¿Cuál es la capital de Canadá?|Ottawa|Toronto|Montreal|Vancouver
2|¿Cuál es la capital de Turquía?|Ankara|Estambul|Esmirna|Antalya
2|¿En qué país está la ciudad de Petra, tallada en la roca?|En Jordania|En Egipto|En Siria|En Arabia Saudí
2|¿Qué santo montó el primer belén, según la tradición?|San Francisco de Asís|San Nicolás|San Benito|San Antonio de Padua
2|¿Qué animal es Pumba, el amigo de Timón?|Un facóquero|Una hiena|Un tapir|Un hipopótamo
2|¿Qué país ganó el primer Mundial de fútbol?|Uruguay|Argentina|Brasil|Italia
2|¿Qué río es el más largo de la península ibérica?|El Tajo|El Ebro|El Duero|El Guadalquivir
3|¿Cuál es la luna más grande del sistema solar?|Ganímedes|Titán|La Luna|Europa
3|¿En qué ciudad tiene su sede el Gobierno de Suiza?|En Berna|En Zúrich|En Ginebra|En Basilea
3|¿Cuál es la capital de Kazajistán?|Astaná|Almaty|Taskent|Biskek
3|¿Qué metal aguanta más calor sin fundirse?|El wolframio|El titanio|El platino|El hierro
3|¿Qué hermanos españoles aislaron por primera vez el wolframio?|Los Elhuyar|Los Bécquer|Los Machado|Los Álvarez Quintero
3|¿Qué elemento descubrió en México el madrileño Andrés Manuel del Río?|El vanadio|El cobalto|El titanio|El níquel
3|¿Quién patentó el futbolín en España?|Alejandro Finisterre|Enric Bernat|Manuel Jalón|José María Escrivá
3|¿Quién fue la primera académica de número de la Real Academia Española?|Carmen Conde|Ana María Matute|Carmen Laforet|Rosa Chacel
3|¿Qué victoria pintó Velázquez en «Las lanzas»?|La rendición de Breda|La batalla de Pavía|La de San Quintín|La de Lepanto
3|¿De qué color tiene la piel el oso polar, debajo del pelo?|Negra|Rosa|Blanca|Marrón
3|¿De qué está hecho el cuerno del rinoceronte?|De queratina|De hueso|De marfil|De cartílago
3|¿Cuál es el lago más profundo del mundo?|El Baikal|El Tanganica|El Titicaca|El Superior
3|¿En qué país está Angkor Wat?|En Camboya|En Tailandia|En Vietnam|En Birmania
3|¿En qué ciudad se celebró el primer sorteo de la Lotería de Navidad, en 1812?|En Cádiz|En Madrid|En Sevilla|En Barcelona
3|¿Qué mineral es el más blando de la escala de Mohs?|El talco|El yeso|La calcita|La fluorita
3|¿En qué planeta dura más un giro sobre sí mismo que un año?|En Venus|En Mercurio|En Marte|En Saturno
3|¿Qué planeta gira tumbado, casi de lado?|Urano|Neptuno|Saturno|Júpiter
3|¿Qué país fue el primero en dar el voto a las mujeres en todo su territorio?|Nueva Zelanda|Finlandia|Reino Unido|Estados Unidos
3|¿Qué escritora firmaba como «Fernán Caballero»?|Cecilia Böhl de Faber|Emilia Pardo Bazán|Rosalía de Castro|Carolina Coronado
3|¿Cuál es la provincia más grande de España?|Badajoz|Cáceres|Ciudad Real|Zaragoza
3|¿Qué pasta italiana significa «gusanitos»?|Los vermicelli|Los fusilli|Los farfalle|Los linguine
3|¿De qué planta sale la vainilla?|De una orquídea|De una palmera|De un cactus|De un lirio
3|¿Quién inventó la World Wide Web?|Tim Berners-Lee|Bill Gates|Steve Jobs|Linus Torvalds
3|¿Qué día celebra la Navidad la Iglesia ortodoxa rusa?|El 7 de enero|El 6 de enero|El 1 de enero|El 13 de diciembre
1|¿Qué es en realidad la planta que da los plátanos?|Una hierba gigante|Un árbol|Una palmera|Un arbusto
1|¿Qué animal causa más muertes de personas al año?|El mosquito|La serpiente|El tiburón|El hipopótamo
1|¿De qué ciudad viene el antepasado del cruasán?|De Viena|De París|De Bruselas|De Zúrich
1|¿Qué hace que un toro embista el capote?|El movimiento|El color rojo|El olor|La música
1|¿Qué hace de verdad un avestruz cuando ve un peligro?|Corre o se tumba|Mete la cabeza en la arena|Se queda dormido|Se sube a un árbol
1|¿Qué mosquitos pican a la gente?|Solo las hembras|Los machos y las hembras|Solo los machos|Solo los que tienen crías cerca
1|¿Qué ciudad está más al norte?|Barcelona|Nueva York|Madrid|Pekín
1|¿Qué capital de provincia está más al norte?|Santander|A Coruña|Oviedo|San Sebastián
1|En línea recta, ¿qué ciudad está más cerca de Madrid?|Guadalajara|Toledo|Segovia|Ávila
1|¿Qué provincia no tiene mar?|Ourense|Lugo|Huelva|Granada
1|¿Qué país de América del Sur no tiene mar?|Paraguay|Uruguay|Ecuador|Surinam
1|¿Qué vendía Ikea cuando empezó?|Bolígrafos y carteras|Muebles de jardín|Camas de hierro|Albóndigas
1|¿Qué fabricaba Lamborghini antes que coches?|Tractores|Relojes|Aviones|Motos
1|¿Qué país cultiva más café?|Brasil|Colombia|Vietnam|Etiopía
1|¿Qué país cultiva más tomates?|China|España|Italia|México
1|¿Qué país tiene más habitantes?|India|China|Estados Unidos|Indonesia
1|¿En qué isla nació Napoleón?|En Córcega|En Elba|En Santa Elena|En Sicilia
1|¿De qué país viene la costumbre de poner un árbol de Navidad en casa?|De Alemania|De Noruega|De Finlandia|De Estados Unidos
1|¿Qué villancico es una canción que nació en inglés?|El tamborilero|Campana sobre campana|Los peces en el río|Hacia Belén va una burra
1|¿Dónde se inventó el juego del ajedrez?|En la India|En Persia|En China|En Grecia
1|¿De qué país es típica la tarta Selva Negra?|De Alemania|De Austria|De Suiza|De Hungría
2|¿Cuál de estas ciudades queda más al norte?|París|Montreal|Toronto|Nueva York
2|¿De qué lengua de América viene la palabra «tomate»?|Del náhuatl|Del quechua|Del guaraní|Del maya
2|¿De dónde viene la palabra «izquierda»?|De la lengua de los vascos|Del latín|Del árabe|Del griego
1|¿Qué significa «karaoke» en japonés?|Orquesta vacía|Cantar mal|Voz de la noche|Micrófono feliz
1|¿De dónde sacó su nombre el bikini?|De un atolón del Pacífico|De una playa de Brasil|De una actriz italiana|De un baile
2|¿Qué quiere decir «Lego», en danés?|Juega bien|Ladrillo pequeño|Construye|Mil colores
2|¿Quién escribió el que se considera el primer programa de ordenador?|Ada Lovelace|Alan Turing|Bill Gates|Grace Hopper
2|¿Qué actriz inventó una técnica en la que se inspiran el wifi y el Bluetooth?|Hedy Lamarr|Marlene Dietrich|Greta Garbo|Ava Gardner
2|¿En qué ciudad murió Cristóbal Colón?|En Valladolid|En Sevilla|En Génova|En Huelva
2|¿Qué ciudad fue capital de España entre 1601 y 1606?|Valladolid|Toledo|Burgos|Sevilla
2|¿Cómo se llama la cría de la oca?|Ansarino|Ocato|Pollino|Lechón
2|¿Qué animal crotora?|La cigüeña|El grillo|La rana|El cocodrilo
1|¿De dónde sale la gelatina de muchas gominolas?|De piel y huesos de animales|De algas marinas|De fruta cocida|De harina de maíz
2|¿Cómo quería llamar Walt Disney al ratón Mickey?|Mortimer|Oswald|Jerry|Montgomery
2|¿Cómo se apellida la muñeca Barbie?|Roberts|Handler|Malibú|Mattel
1|¿De qué país son los Pitufos?|De Bélgica|De Francia|De los Países Bajos|De Suecia
2|¿Qué equipo ganó la primera Liga española de fútbol?|El Barcelona|El Athletic|El Real Madrid|El Arenas de Getxo
1|¿De qué país eran los a-ha, los de «Take on Me»?|De Noruega|De Suecia|De Dinamarca|De Alemania
2|¿Cuál es el municipio con más superficie de España?|Cáceres|Lorca|Badajoz|Córdoba
1|¿Qué cenan muchas familias de Japón en Navidad?|Pollo frito|Pavo relleno|Sushi|Fideos con marisco
2|¿Qué ponen en Ucrania en el árbol de Navidad para que dé suerte?|Telarañas|Cucharas|Cabezas de ajo|Zapatitos
1|¿Cómo es tradición ir a misa en Navidad por las calles de Caracas?|En patines|Descalzos|En burro|Con zancos
2|¿Qué se suele decir que significa «Belén» en hebreo?|Casa del pan|Ciudad de reyes|Estrella que brilla|Lugar de pastores
1|¿Qué es la mirra?|Una resina|Un metal|Un aceite de flores|Una raíz
2|¿Cómo se llama la puntita de plástico o metal del cordón del zapato?|Herrete|Ojete|Lengüeta|Vira
2|¿Dónde tiene los oídos un grillo?|En las patas|En las antenas|En las alas|En la barriga
3|¿Qué capital está más al sur?|Atenas|Lisboa|Madrid|Roma
3|¿Qué ciudad está más al oeste?|Sevilla|Oviedo|Gijón|León
3|¿Qué país tiene más premios Nobel de Literatura?|Francia|Estados Unidos|Reino Unido|Alemania
3|¿Qué astronauta del Apolo 11 no llegó a pisar la Luna?|Michael Collins|Buzz Aldrin|John Glenn|Alan Shepard
3|¿Quién murió más joven?|Schubert|Mozart|Chopin|Beethoven
3|¿Quién nació antes, por solo unas semanas?|Isabel II de Inglaterra|Marilyn Monroe|Audrey Hepburn|Sofía Loren
3|¿Qué metal conduce mejor la electricidad?|La plata|El cobre|El oro|El aluminio
3|¿En qué país de hoy nació Freddie Mercury?|En Tanzania|En la India|En Irán|En el Reino Unido
3|¿En qué país nació Tolkien, el autor de «El señor de los anillos»?|En Sudáfrica|En Inglaterra|En Irlanda|En Australia
3|¿En qué ciudad nació el escritor argentino Julio Cortázar?|En Bruselas|En Buenos Aires|En París|En Montevideo
3|¿Qué rey de España ya era rey el día en que nació?|Alfonso XIII|Carlos II|Alfonso XII|Fernando VI
3|¿Qué ciudad tiene más habitantes?|Zaragoza|Málaga|Murcia|Palma
3|¿Qué ave pone el huevo más grande en proporción a su tamaño?|El kiwi|El avestruz|El pingüino|La gallina
3|¿En qué país está el punto más bajo de Sudamérica?|En Argentina|En Chile|En Perú|En Bolivia
3|¿Qué continente tiene más países?|África|Asia|Europa|América
3|¿Qué es más grande, por superficie?|El océano Pacífico|Toda la tierra firme junta|El océano Atlántico|El continente asiático
3|¿Qué animal puede pasar más tiempo sin beber agua?|La rata canguro|El camello|El elefante|La cabra
3|¿Qué país bebe más café por persona?|Finlandia|Italia|Brasil|Colombia`.split('\n').map(l=>{const [nv,q,...o]=l.trim().split('|');return{nv:+nv,q,o}});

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
 JUEGOS.push({id:'todo',grupo:'movil',que:'Reparte 100 monedas entre las respuestas; lo falso se pierde',tono:['rapido'],min:2,seg:40,mas:8,name:'Todo o nada',wl:['Todo','o nada'],color:'#2b6fb8',get pasos(){return PASOS()},get eq(){return PASOS().map((t,i)=>i?t:t.replace('Cada uno','Cada equipo'))}});
 DIB.todo=()=>dibu(`<path d="M18 112h164v20H18Z" fill="#8a5a2b"/><path d="M42 132v52M158 132v52" stroke-width="8"/><path d="M60 122 78 176M140 122l-18 54" stroke-width="13"/><path d="M60 122 78 176M140 122l-18 54" stroke="#d3a03c" stroke-width="5"/><path d="M62 112h76v20H62Z" fill="#1b120c"/><g fill="#f0b428"><ellipse cx="38" cy="103" rx="17" ry="8"/><ellipse cx="38" cy="92" rx="17" ry="8"/><ellipse cx="38" cy="81" rx="17" ry="8"/><ellipse cx="162" cy="103" rx="17" ry="8"/></g><g fill="#f0b428"><circle cx="100" cy="42" r="26"/><circle cx="78" cy="88" r="13"/><circle cx="122" cy="92" r="13"/><circle cx="100" cy="152" r="12"/></g><circle cx="100" cy="42" r="17" fill="#8a4b22"/><path d="m100 30 4 8 9 1-6.500 6 1.500 9-8-4-8 4 1.500-9L87 39l9-1Z" fill="#f0b428" stroke-width="3"/><path d="M66 26q-6 8-4 20M134 26q6 8 4 20" stroke-width="5"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={valida:1,sinDoble:1,dice:i=>(G.d.queda||{})[i]===undefined?'':G.d.queda[i]+' monedas',
  /* a media partida lo que se corrige son las monedas; en la última pregunta, los turrones */
  recalcula:(R,s,q)=>{const d=G.d,t=T(),pts={};if(!d.queda)return{};if(!d.nula)Object.keys(R).forEach(i=>{d.pone[i]=R[i];d.queda[i]=R[i][d.buena];d.pierde[i]=(d.mon[i]||0)-d.queda[i]});q.forEach(i=>{d.queda[i]=0;d.pierde[i]=d.mon[i]||0});s.forEach(i=>{d.queda[i]=d.mon[i]||0;d.pierde[i]=0});if(!d.nula)t.hechas--;
   if(d.fin)lista().forEach(p=>{const n=cambio(d.queda[p.id]||0,d.tope);if(n)pts[p.id]=n});return pts}};
 return{PREGUNTAS,INICIO,RESCATE,cuantas,nivel,vale,cambio,saca,tope,plantea,pon,recibe,oye,cierra,abre,asienta,suena,salda,tele,movil};
})();
