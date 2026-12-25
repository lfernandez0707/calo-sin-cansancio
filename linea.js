/* ================= LA LÍNEA DEL TIEMPO: cuatro cosas, de la más antigua a la más moderna =================
   Todo el juego está aquí; tele.js, movil.js y pasar.js solo llaman a Linea en unas pocas líneas.
   Un orden es un texto de cuatro cifras: qué ficha va primero, segunda, tercera y cuarta. Los años y el orden bueno
   se quedan en la tele (G.lin) hasta revelar: nunca van en G.d, que se manda entero a los móviles. */
const Linea=(()=>{
 /* tema | para quién es más fácil: i iaios, n nietos, m todos | 1 fácil, 2 media, 3 difícil | cuatro fichas, ya en orden, con su año.
    Las cuatro separadas 3 años o más (5 en las fáciles). Para añadir una ronda, una línea; lo comprueba «pruebas/linea.cjs» */
 const RONDAS=`
inventos|m|2|Primer cajero automático, en Londres=1967;Primer código de barras en una tienda=1974;Se funda Amazon=1994;Llega Bizum=2016
obras|i|2|El metro de Londres=1863;El metro de Madrid=1919;El AVE de Madrid a Sevilla=1992;El AVE de Madrid a Barcelona=2008
cine|m|2|Bambi=1942;Los aristogatos=1970;Aladdín, de dibujos=1992;Encanto=2021
cine|n|2|Toy Story=1995;Buscando a Nemo=2003;Up=2009;Del revés=2015
cine|n|3|Monstruos, S.A.=2001;Cars=2006;Brave=2012;Coco=2017
cine|i|1|Lo que el viento se llevó=1939;Ben-Hur, la de Charlton Heston=1959;Tiburón=1975;Titanic, la de DiCaprio=1997
cine|i|2|Marcelino, pan y vino=1955;Los santos inocentes=1984;Los otros=2001;Campeones=2018
cine|m|2|La guerra de las galaxias=1977;Los cazafantasmas=1984;Solo en casa=1990;Matrix=1999
cine|n|2|Mi vecino Totoro, en Japón=1988;El viaje de Chihiro=2001;Gru, mi villano favorito=2010;Super Mario Bros.: la película=2023
cine|m|2|¡Qué bello es vivir!=1946;Gremlins=1984;Pesadilla antes de Navidad=1993;Polar Express=2004
canciones|i|2|Un rayo de sol, de Los Diablos=1970;La barbacoa, de Georgie Dann=1994;La bomba, de King África=2000;Bailando, de Enrique Iglesias=2014
canciones|m|2|Hoy no me puedo levantar, de Mecano=1981;La flaca, de Jarabe de Palo=1996;Antes muerta que sencilla, de María Isabel=2004;Con altura, de Rosalía y J Balvin=2019
canciones|m|2|Se separan los Beatles=1970;Primer disco de Mecano=1982;Primer disco de Estopa=1999;Debutan los coreanos BTS=2013
juguetes|m|1|La muñeca Barbie=1959;Los clics de Playmobil=1974;El Tamagotchi=1996;La Nintendo Switch=2017
juguetes|i|3|El Monopoly, de Parker Brothers=1935;El Cluedo=1949;El UNO=1971;Catan=1995
juguetes|n|2|Pong=1972;Super Mario Bros.=1985;Los Sims=2000;Minecraft, versión completa=2011
juguetes|i|2|Los coches de Scalextric=1957;La muñeca Nancy, de Famosa=1968;Rubik inventa su cubo=1974;El Furby=1998
juguetes|m|2|El ladrillo de Lego, como el de hoy=1958;Los primeros juegos de Pokémon, en Japón=1996;El Nintendo DS=2004;Pokémon GO=2016
historia|m|1|Colón llega a América=1492;Se publica la primera parte del Quijote=1605;El levantamiento del 2 de mayo=1808;Se aprueba la Constitución actual=1978
historia|i|2|Primer sorteo de Navidad de la Lotería=1812;Se funda la ONCE=1938;Primera San Silvestre Vallecana=1964;Primer anuncio del calvo de la Lotería=1998
historia|m|2|La primera aventura de Tintín=1929;Nacen Mortadelo y Filemón=1958;Nace la tira de Mafalda=1964;El primer libro del Diario de Greg=2007
deporte|m|1|Primeros Juegos Olímpicos modernos=1896;Primer Mundial de fútbol=1930;Los Juegos de Barcelona=1992;Los Juegos de Río de Janeiro=2016
deporte|m|2|Bahamontes gana el Tour=1959;El 12 a 1 de España a Malta=1983;Pau Gasol llega a la NBA=2001;Las chicas ganan el Mundial de fútbol=2023
comida|i|2|El ColaCao llega a las tiendas=1946;El Chupa Chups=1958;El primer McDonald's de España=1981;MasterChef llega a la tele española=2013
comida|i|3|El Toblerone=1908;Se funda Danone, en Barcelona=1919;El primer Starbucks=1971;Se funda Nespresso=1986
series|i|1|Verano azul=1981;Farmacia de guardia=1991;Aquí no hay quien viva=2003;La casa de papel=2017
series|i|2|La casa de la pradera=1974;El coche fantástico=1982;Los vigilantes de la playa=1989;Perdidos=2004
series|n|2|Los Teletubbies=1997;Pocoyó=2005;La Patrulla Canina=2013;Bluey=2018
series|m|3|Mazinger Z, la serie, en Japón=1972;Oliver y Benji, en Japón=1983;La serie de Pokémon, en Japón=1997;La serie de Naruto, en Japón=2002
series|n|3|Lizzie McGuire=2001;Hannah Montana=2006;Violetta=2012;Soy Luna=2016
internet|m|1|El primer SMS=1992;Facebook=2004;WhatsApp=2009;ChatGPT=2022
internet|n|3|Se funda Google=1998;Skype=2003;Spotify, abierto al público=2008;Netflix llega a España=2015
internet|i|2|El primer PC de IBM=1981;La web se abre al público=1991;La primera wifi con ese nombre=1999;Alexa, el altavoz que habla=2014
inventos|m|1|El sello de correos=1840;El primer semáforo, en Londres=1868;La bombilla de Edison=1879;El osito de peluche=1902
inventos|m|2|La lata de conservas=1810;La cerilla de rascar, a la venta=1827;El abrelatas=1855;El teléfono de Bell=1876
inventos|m|2|Los vaqueros con remaches de Levi's=1873;El coche de gasolina de Benz, patentado=1886;La aspirina=1899;El avión de los hermanos Wright=1903
inventos|m|2|El primer horno microondas a la venta=1947;La primera tarjeta Diners Club=1950;El mando de la tele sin cable=1955;La lata que se abre con anilla=1962
inventos|m|2|El código QR=1994;La palabra «wifi»=1999;El primer iPhone, a la venta=2007;El primer iPad, a la venta=2010
inventos|m|2|El primer satélite, el Sputnik=1957;Valentina Tereshkova va al espacio=1963;La primera estación espacial=1971;La primera nave que pasa junto a Saturno=1979
inventos|m|1|La vacuna de la viruela=1796;Una operación con anestesia, en público=1846;Los rayos X=1895;El primer trasplante de corazón=1967
obras|m|2|Machu Picchu, más o menos=1450;El techo de la Capilla Sixtina, acabado=1512;El Escorial, acabado=1584;El Taj Mahal, acabado=1653
obras|m|2|La Puerta de Alcalá=1778;El Big Ben empieza a sonar=1859;La Torre Eiffel abre al público=1889;El Cristo de Río=1931
obras|m|1|El Golden Gate de San Francisco=1937;La Ópera de Sídney=1973;La pirámide del Louvre=1989;El museo Guggenheim de Bilbao=1997
obras|m|2|Disneyland París=1992;PortAventura=1995;El parque Warner de Madrid=2002;Las «setas» de Sevilla=2011
cine|m|2|Dumbo, la de dibujos=1941;Peter Pan, de Disney=1953;101 dálmatas, la de dibujos=1961;Robin Hood, de Disney=1973
cine|m|3|La dama y el vagabundo=1955;Merlín el encantador=1963;Los rescatadores=1977;Oliver y su pandilla=1988
cine|n|2|Bichos=1998;Los Increíbles=2004;Ratatouille=2007;Luca=2021
cine|n|2|Shrek=2001;Madagascar=2005;Kung Fu Panda=2008;El gato con botas=2011
cine|i|2|Rocky=1976;Blade Runner=1982;Top Gun=1986;Pretty Woman=1990
cine|i|2|El bueno, el feo y el malo=1966;El padrino=1972;Alien=1979;Terminator=1984
cine|i|2|El verdugo, de Berlanga=1963;El día de la bestia=1995;Torrente, la primera=1998;El laberinto del fauno=2006
cine|m|2|Los Goonies=1985;Eduardo Manostijeras=1990;Babe, el cerdito valiente=1995;Stuart Little=1999
cine|n|2|El Grinch, la de Jim Carrey=2000;Elf=2003;Arthur Christmas=2011;Klaus=2019
canciones|m|2|White Christmas, por Bing Crosby=1942;El tamborilero, por Raphael=1965;Feliz Navidad, de José Feliciano=1970;Last Christmas, de Wham!=1984
canciones|i|1|Eva María, de Fórmula V=1973;Vamos a la playa, de Righeira=1983;Tractor amarillo, de Zapato Veloz=1992;Opá, yo viazé un corrá=2006
canciones|i|2|Mi gran noche, de Raphael=1967;Hijo de la Luna, de Mecano=1986;Corazón partío, de Alejandro Sanz=1997;Rosas, de La Oreja de Van Gogh=2003
canciones|m|1|Satisfaction, de los Rolling=1965;El disco Hotel California, de los Eagles=1976;Billie Jean, de Michael Jackson=1983;Losing My Religion, de R.E.M.=1991
canciones|n|2|Baby One More Time, de Britney Spears=1998;Hips Don't Lie, de Shakira=2006;Danza Kuduro, de Don Omar=2010;Uptown Funk, de Bruno Mars=2014
canciones|m|2|Gasolina, de Daddy Yankee=2004;Viva la Vida, de Coldplay=2008;Ai se eu te pego, de Michel Teló=2011;La gozadera, de Gente de Zona=2015
juguetes|m|3|El Scrabble, ya con ese nombre=1948;El Risk=1957;El Twister=1966;El Conecta 4=1974
juguetes|m|2|El Simon, el de las luces=1978;El Trivial=1981;El Furby, el que habla=1998;Angry Birds=2009
juguetes|n|2|La NES de Nintendo, en Japón=1983;La Mega Drive de Sega, en Japón=1988;La PlayStation 2=2000;La Xbox 360=2005
juguetes|m|1|Space Invaders, los marcianitos=1978;Tetris=1984;Sonic=1991;Tomb Raider=1996
historia|m|3|Roban la Gioconda del Louvre=1911;Descubren la tumba de Tutankamón=1922;Descubren Plutón=1930;La foto del monstruo del lago Ness=1934
historia|m|3|Zarpa el Titanic=1912;Acaba la Primera Guerra Mundial=1918;Nace la radio BBC=1922;Lindbergh cruza el Atlántico solo=1927
historia|i|1|El 23-F=1981;España entra en la Comunidad Europea=1986;La Expo de Sevilla, la de Curro=1992;Se acaba la mili obligatoria=2001
historia|m|2|Marie Curie gana su primer Nobel=1903;Las españolas votan en unas generales=1933;Una mujer sube al Everest=1975;Margaret Thatcher llega al Gobierno=1979
historia|m|1|La novela Frankenstein=1818;Moby Dick=1851;Alicia en el país de las maravillas=1865;La novela Drácula=1897
historia|m|2|El principito, el libro=1943;Charlie y la fábrica de chocolate=1964;La historia interminable=1979;Matilda, el libro=1988
historia|m|3|El muñeco de Michelin=1898;La vaca que ríe=1921;El toro de Osborne=1956;Los Juegos de Moscú, los del oso Misha=1980
deporte|i|3|Se funda el Athletic de Bilbao=1898;Se funda el Real Madrid=1902;Se funda el Betis=1907;Se funda el Valencia=1919
deporte|m|2|La mano de Dios de Maradona=1986;El codazo a Luis Enrique=1994;El cabezazo de Zidane=2006;El mordisco de Suárez a Chiellini=2014
deporte|i|2|Los siete oros de Mark Spitz=1972;El 10 de Nadia Comaneci=1976;Los cuatro oros de Carl Lewis=1984;El oro de Fermín Cacho=1992
deporte|i|2|Arantxa gana su primer Roland Garros=1989;Conchita Martínez gana Wimbledon=1994;Carlos Moyá gana Roland Garros=1998;Garbiñe Muguruza gana Roland Garros=2016
comida|m|3|El kétchup de Heinz=1876;La pizza margarita, según se cuenta=1889;El KitKat, en Inglaterra=1935;La Fanta, en Alemania=1940
comida|m|1|El primer McDonald's del mundo=1940;Burger King=1954;Telepizza=1987;El primer Starbucks de España=2002
series|m|1|Los Picapiedra, en Estados Unidos=1960;Scooby-Doo=1969;Los Pitufos, en la tele=1981;Las Tortugas Ninja, en la tele=1987
series|m|2|La bola de cristal=1984;Médico de familia, en Telecinco=1995;Un paso adelante=2002;Física o Química=2008
series|i|2|El precio justo, con Joaquín Prat=1988;Lo que necesitas es amor=1993;Saber y ganar, en La 2=1997;El primer Gran Hermano español=2000
internet|m|2|MSN Messenger=1999;Tuenti=2006;Instagram, la aplicación=2010;TikTok, con su versión china=2016
internet|m|2|El primer correo basura=1978;El primer emoticono, :-)=1982;La primera cámara web=1991;El primer vídeo de YouTube=2005`.trim().split(/\r?\n/).map(l=>{const [t,q,n,c]=l.split('|');return{t,q,n:+n,c:c.split(';').map(x=>{const [a,b]=x.split('=');return[a,+b]})}});
 const TEMAS={inventos:'Inventos: ¿qué llegó antes?',obras:'Obras: ¿qué se inauguró antes?',cine:'Películas: ¿cuál se estrenó antes?',canciones:'Música: ¿qué sonó antes?',juguetes:'Para jugar: ¿cuál salió antes?',historia:'Historia y cultura: ¿qué pasó antes?',deporte:'Deporte: ¿qué pasó antes?',comida:'De comer y beber: ¿qué llegó antes?',series:'La tele: ¿qué se estrenó antes?',internet:'Móviles e internet: ¿qué llegó antes?'};

 /* ---- reglas: de las 6 parejas que forman cuatro fichas, cuántas quedan bien colocadas ---- */
 const vale=v=>typeof v==='string'&&/^[0-3]{4}$/.test(v)&&new Set(v).size===4;
 function parejas(v,o){let n=0;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(o.indexOf(v[i])<o.indexOf(v[j]))n++;return n}
 const turrones=x=>Math.max(0,x-1)+(x===6?2:0);

 /* ---- qué ronda toca: la primera, fácil; sin repetir hasta gastarlas y cambiando de tema y de generación ---- */
 const VISTAS='calo-linea';let mem=[];
 const baraja=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 function sortea(n){
  let v=mem;try{v=JSON.parse(localStorage.getItem(VISTAS))||mem}catch(e){}if(!Array.isArray(v))v=[];
  const de=r=>r.c[0][0],libres=()=>RONDAS.filter(r=>!v.includes(de(r)));let l=libres();if(l.length<20){v=v.slice(-20);l=libres()}
  const si=p=>{const x=l.filter(p);if(x.length)l=x},ant=v.slice(-3).map(k=>RONDAS.find(r=>de(r)===k)).filter(Boolean),u=ant[ant.length-1];
  si(n===1?r=>r.n===1:r=>r.n>1);si(r=>!ant.some(a=>a.t===r.t));if(u)si(r=>r.q==='m'||r.q!==u.q);
  const r=l[Math.floor(Math.random()*l.length)];mem=[...v,de(r)];try{localStorage.setItem(VISTAS,JSON.stringify(mem))}catch(e){}return r}
 /* las fichas salen a medio ordenar, siempre igual de lejos de estar bien: el orden de salida no da pistas */
 function desordena(r){let p;do p=baraja([0,1,2,3]);while(parejas(p.join(''),'0123')!==3);
  return{c:p.map(i=>r.c[i][0]),o:[0,1,2,3].map(i=>p.indexOf(i)).join(''),a:r.c.map(x=>x[1])}}

 /* ================= TELE ================= */
 function plantea(){const r=sortea(G.ronda),x=desordena(r);G.lin={o:x.o,a:x.a};return{q:TEMAS[r.t],c:x.c}}
 const recibe=v=>vale(v)?v:null;
 function cierra(ids){
  const {o,a}=G.lin,res={},pts={},por={};ids.forEach(i=>res[i]=parejas(G.resp[i],o));
  /* por equipos, de cada uno cobra solo el mejor; si empatan, quien lleve menos turrones */
  const grupos=porEquipos()?equipos().map(e=>e.js.map(p=>p.id).filter(i=>ids.includes(i))).filter(g=>g.length):ids.map(i=>[i]);
  grupos.forEach(g=>{const m=g.slice().sort((x,y)=>res[y]-res[x]||G.j[x].s-G.j[y].s)[0],t=turrones(res[m]);if(t)pts[m]=t;if(t&&g.length>1)g.forEach(i=>{if(i!==m)por[i]='Cobra '+G.j[m].n+' por el equipo'})});
  G.d.res=res;G.d.por=por;G.d.fin=[...o].map((i,k)=>[G.d.c[i],a[k]]);repartir(pts)}
 /* la tele coloca las fichas de una en una, con su año */
 const ESPERA=[1500,1900,1900,1900,1700];
 function suspense(){G.paso=0;fase('suspense');coloca1()}
 function coloca1(){tPaso=setTimeout(()=>{if(G.fase!=='suspense')return;if(G.paso>3){revelar();return}G.paso++;pintar();hit(0,.5,.12,500);tone(392*[1,1.26,1.5,2][G.paso-1],.3,'triangle',.16);coloca1()},ESPERA[G.paso]||1700)}
 const ficha=(t,x='')=>`<div class="lnf ${x}"><b>${esc(t)}</b></div>`;
 const tele=()=>`<div class="card"><div class="q">${esc(G.d.q)}</div><div class="lnp">${G.d.c.map(t=>ficha(t)).join('')}</div><p class="note">Ordenadlas en el móvil, de la más antigua a la más moderna.</p></div>`;
 function linea(n){return `<div class="lnt">${G.d.fin.map(([t,a],i)=>`<div class="lns ${i<n?'ya':''} ${i===n-1&&G.fase==='suspense'?'cae':''}"><i>${i<n?a:'¿?'}</i>${i<n?ficha(t):'<div class="lnf hueco"></div>'}</div>`).join('')}</div>`}
 function final(tap){
  const d=G.d,n=tap?G.paso:4;if(tap){const van=d.fin.slice(0,n).map(x=>x[0]);return `<div class="card lnk"><div class="q2">${esc(d.q)}</div>${linea(n)}<div class="lnp">${d.c.map(t=>ficha(t,van.includes(t)?'fuera':'')).join('')}</div></div>`}
  const r=Object.entries(d.res||{}).sort((a,b)=>b[1]-a[1]),bien=r.filter(x=>x[1]===6).length;
  return `<div class="card lnk"><div class="q2">${esc(d.q)}</div>${linea(4)}<p class="q2 lnq">${!r.length?'Nadie ha contestado':bien?bien===1?'¡Un orden perfecto!':`¡${bien} órdenes perfectos!`:'Nadie las ha puesto todas bien'}</p><div class="filas">${r.slice(0,AFORO).map(([i,x],k)=>fila(i,x===6?r.length>8?'¡Perfecto!':'¡Las cuatro bien!':x+' de 6'+(r.length>8?'':' parejas'),0,k)).join('')}</div></div>`}

 /* ================= MÓVIL ================= */
 let lleva=null;/* la ficha que se está arrastrando */
 const orden=()=>vale(bor.o)?bor.o:'0123',caja=()=>$('lnl');
 function pon(o){if(!vale(o)||o===orden())return;bor.o=o;bor.toc=1;mvGuarda();coloca()}
 function mueve(i,a){const l=[...orden()].filter(x=>x!==i);l.splice(Math.max(0,Math.min(3,a)),0,i);pon(l.join(''))}
 function coloca(){const e=caja();if(!e)return;const o=orden();e.querySelectorAll('.lnc').forEach(c=>{const p=o.indexOf(c.dataset.f);c.style.setProperty('--p',p);c.querySelector('.nu').textContent=p+1;
  c.querySelectorAll('button').forEach(b=>b.setAttribute('aria-disabled',b.dataset.d<0?p===0:p===3))})}
 function monta(){
  const e=caja();if(!e||e.dataset.ya)return;e.dataset.ya=1;lleva=null;coloca();
  const suelta=ev=>{if(!lleva||ev.pointerId!==lleva.id)return;const c=lleva.c;lleva=null;c.classList.remove('lleva');c.style.removeProperty('--y')};
  e.addEventListener('pointerdown',ev=>{const c=ev.target.closest('.lnc');if(!c||lleva||ev.button||ev.target.closest('button'))return;ev.preventDefault();try{c.setPointerCapture(ev.pointerId)}catch(x){}
   const l=[...e.querySelectorAll('.lnc')],alto=(e.clientHeight-c.offsetHeight)/(l.length-1),p=orden().indexOf(c.dataset.f);lleva={id:ev.pointerId,c,y:ev.clientY,alto,de:p*alto};c.style.setProperty('--y',p*alto+'px');c.classList.add('lleva');vibra(15)});
  e.addEventListener('pointermove',ev=>{if(!lleva||ev.pointerId!==lleva.id)return;const {c,alto,de,y}=lleva,t=Math.max(-8,Math.min(alto*3+8,de+ev.clientY-y)),p=Math.max(0,Math.min(3,Math.round(t/alto)));
   c.style.setProperty('--y',t+'px');if(p!==orden().indexOf(c.dataset.f)){mueve(c.dataset.f,p);vibra(10)}});
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>e.addEventListener(t,suelta));
  e.addEventListener('contextmenu',ev=>ev.preventDefault());e.addEventListener('touchmove',ev=>ev.preventDefault(),{passive:false})}
 function movil(p){
  const c=E.d.c||[],ya=!pend;
  if((env||p.ok)&&!edita)return[`<div class="espera enviada"><h2>${ya?'¡Orden enviado!':'Enviando…'}</h2>${env?`<ol class="lnr">${[...env.v].map(i=>`<li>${esc(c[i])}</li>`).join('')}</ol>`:''}<p class="${ya?'llego':'yendo'}">${ya?'✓ La tele ya lo tiene.':'Se reintenta solo. No cierres esta página.'}</p>${tiempo()}<button class="btn ghost" data-m="corrige">Cambiar el orden</button></div>`,'enviada'+ya+E.k+(env?env.v:'')];
  return[`<div class="pm lnm"><h2>${esc(E.d.q)}</h2>${tiempo()}</div><p class="lnx">▲ Arriba, lo más antiguo</p><div id="lnl" class="lnl">${c.map((t,i)=>`<div class="lnc" data-f="${i}" style="--p:${i}"><b class="nu">${i+1}</b><span class="${t.length>30?'lar':''}">${esc(t)}</span><button data-m="lnm" data-i="${i}" data-d="-1" aria-label="Subir ${esc(t)}">▲</button><button data-m="lnm" data-i="${i}" data-d="1" aria-label="Bajar ${esc(t)}">▼</button></div>`).join('')}</div><p class="lnx">▼ Abajo, lo más moderno</p><p class="fallo" id="mverr" role="alert"></p><div class="manda"><button class="btn big red" id="envia" data-m="linea">Listo</button>${edita?mvDejar():''}</div>`,'form'+edita+E.k]}
 /* al revelar, el orden bueno con sus años */
 const pie=()=>{const d=E.d,x=(d.res||{})[M.id];return `${x===undefined?'':`<p>${x===6?'¡Las cuatro en su sitio!':(E.uno?'Tenéis':'Tienes')+' bien '+x+' de las 6 parejas.'}</p>`}<ol class="lnr">${(d.fin||[]).map(([t,a])=>`<li><b>${a}</b> ${esc(t)}</li>`).join('')}</ol>`};
 ACM.lnm=b=>{if(b.getAttribute('aria-disabled')==='true')return;mueve(b.dataset.i,orden().indexOf(b.dataset.i)+ +b.dataset.d);vibra(10)};
 ACM.linea=()=>manda(orden());
 /* si queda poco y ha movido algo, el orden que haya se envía solo */
 setInterval(()=>{
  if(!M||!E||!M.dentro||E.juego!=='linea'||E.fase!=='jugar'||!fin||fin-Date.now()>3200||M.autoln===E.k||!bor.toc||env&&(!edita||env.v===orden())||!yo())return;M.autoln=E.k;manda(orden())},250);

 JUEGOS.push({id:'linea',min:2,seg:45,name:'La línea del tiempo',wl:['La línea','del tiempo'],color:'#8a5a12',grupo:'movil',que:'Ordenad cuatro cosas, de la más antigua a la más moderna',tono:['rapido'],mas:8,
  pasos:['Salen cuatro cosas. En el móvil, arrastradlas o usad las flechas: arriba la más antigua, abajo la más moderna.','Forman 6 parejas. Con las 6 en orden cobras 5 turrones, y cada pareja al revés quita 1.','Las cuatro en su sitio dan 2 más: 7 en total. La rapidez no cuenta.','Si se acaba el tiempo, vale el orden que tengas, siempre que hayas movido algo.'],
  eqp:['Salen cuatro cosas. En el móvil, arrastradlas o usad las flechas: arriba la más antigua, abajo la más moderna.','Forman 6 parejas. Con las 6 en orden se cobran 5 turrones, y cada pareja al revés quita 1.','Las cuatro en su sitio dan 2 más: 7 en total. De cada equipo cobra solo el mejor orden.','Si se acaba el tiempo, vale el orden que tengáis, siempre que hayáis movido algo.']});
 CON_SUSPENSE.push('linea');
 DIB.linea=()=>dibu(`<path d="M16 150h160" stroke-width="9"/><path d="m170 134 22 16-22 16Z" fill="#c8281c"/><g fill="#f0b428"><circle cx="36" cy="150" r="10"/><circle cx="82" cy="150" r="10"/><circle cx="128" cy="150" r="10"/></g><path d="M14 72h44v52H14Z" fill="#fffaf0"/><path d="M60 52h44v72H60Z" fill="#9cc3b8"/><path d="M106 32h50v92h-50Z" fill="#f3a48a"/><circle cx="131" cy="66" r="17" fill="#fffaf0"/><path d="M131 55v12l8 6M24 90h24M24 104h16M70 76h24M70 92h24M70 108h14M116 98h30M116 111h20"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 return{RONDAS,TEMAS,vale,parejas,turrones,sortea,desordena,plantea,recibe,cierra,suspense,tele,final,movil,monta,pie,pon,orden};
})();
