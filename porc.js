/* ================= EL PORCENTAJE: a ojo, de 0 a 100, y sin pasarse =================
   Todo el juego está aquí; tele.js y movil.js solo llaman a Porc en unas pocas líneas. Usa las fases de siempre: jugar, suspense y reveal.
   El porcentaje bueno está en G.it, en la tele, y no pasa a G.d hasta que se cierran las respuestas.
   Las preguntas: tema|pregunta|porcentaje|quién lo dice|país|año. Salen de encuestas publicadas, redondeadas a un entero: no se añade ninguna sin su fuente. */
const Porc=(()=>{
 const P=`
comida|¿Qué porcentaje de los españoles cree que la tortilla de patatas debe hacerse con cebolla?|70|CIS|España|2023
comida|¿Qué porcentaje de los españoles cree que la tortilla de patatas debe hacerse poco hecha?|54|CIS|España|2023
comida|¿Qué porcentaje de los españoles dice que la mejor cocina del mundo es la española?|81|CIS|España|2023
comida|¿Qué porcentaje de los españoles elige la paella como el plato más típico de la cocina española?|48|CIS|España|2023
dormir|¿Qué porcentaje de los españoles adultos dice que duerme la siesta a diario o habitualmente?|25|40dB. para El País y la SER|España|2024
dormir|¿Qué porcentaje de los españoles adultos reconoce que ronca a diario o habitualmente?|30|40dB. para El País y la SER|España|2024
dormir|¿Qué porcentaje de los españoles adultos dice que le cuesta levantarse a diario o habitualmente?|29|40dB. para El País y la SER|España|2024
musica|¿Qué porcentaje de los conductores españoles confiesa que canta en el coche y lo disfruta?|74|Encuesta de Cepsa a conductores|España|2023
dormir|¿Qué porcentaje de los adultos de Estados Unidos dice que suele dormir con calcetines?|19|YouGov|Estados Unidos|2015
varios|¿Qué porcentaje de los adultos de Estados Unidos ha salido alguna vez a la calle en pijama?|22|YouGov|Estados Unidos|2015
dormir|¿Qué porcentaje de los británicos dice que suele dormir boca arriba?|7|YouGov|Reino Unido|2022
dormir|¿Qué porcentaje de los británicos dice que le cuesta dormirse en una cama que no es la suya?|44|YouGov|Reino Unido|2022
dormir|¿Qué porcentaje de los británicos duerme con dos almohadas?|50|YouGov|Reino Unido|2022
comida|¿Qué porcentaje de los británicos dice que le gusta la piña en la pizza?|53|YouGov|Reino Unido|2017
suerte|¿Qué porcentaje de los británicos se considera muy o algo supersticioso?|34|YouGov|Reino Unido|2023
suerte|¿Qué porcentaje de los británicos cree que abrir un paraguas dentro de casa trae mala suerte?|26|YouGov|Reino Unido|2023
suerte|¿Qué porcentaje de los británicos tiene un objeto que cree que le da suerte, como una moneda?|16|YouGov|Reino Unido|2023
mascota|¿Qué porcentaje de los españoles adultos tiene al menos una mascota en casa?|55|YouGov|España|2026
mascota|¿En qué porcentaje de los hogares españoles hay un gato?|26|YouGov|España|2026
dormir|¿Qué porcentaje de los británicos no pulsa nunca el botón de «posponer» del despertador?|36|YouGov|Reino Unido|2022
dormir|¿Qué porcentaje de los británicos dice que no pone despertador nunca?|22|YouGov|Reino Unido|2022
mascota|¿Qué porcentaje de los dueños de perro de Estados Unidos le ha hecho alguna vez una fiesta a su perro?|10|YouGov|Estados Unidos|2025
mascota|¿Qué porcentaje de los dueños de perro de Estados Unidos dice que su perro le conoce muy bien?|77|YouGov|Estados Unidos|2025
varios|¿Qué porcentaje de los españoles de 25 a 79 años se ducha todos los días?|61|OCU|España|2024
dormir|¿Qué porcentaje de los adultos británicos cambia las sábanas cada semana?|39|YouGov|Reino Unido|2025
comida|¿Qué porcentaje de los adultos de Estados Unidos echa primero los cereales y después la leche?|93|YouGov|Estados Unidos|2025
comida|¿Qué porcentaje de los adultos de Estados Unidos prefiere comerse fría la pizza que sobra?|28|YouGov|Estados Unidos|2025
mascota|¿Qué porcentaje de los españoles con perro o gato comparte la cama con su mascota?|30|Encuesta de Santévet|España|2025
navidad|¿Qué porcentaje de los españoles adultos suele poner el árbol u otros adornos en Navidad?|78|CIS|España|2025
navidad|¿Qué porcentaje de los españoles adultos suele poner el belén en Navidad?|50|CIS|España|2025
navidad|¿Qué porcentaje de los españoles adultos suele cenar en Nochebuena en su propia casa?|47|CIS|España|2025
navidad|¿Qué porcentaje de los españoles adultos suele cenar en Nochebuena con amigos?|14|CIS|España|2025
navidad|¿Qué porcentaje de españoles dice que lo que más le gusta de la Navidad son las reuniones familiares?|63|CIS|España|2025
leer|¿Qué porcentaje de los españoles mayores de 14 años lee libros en su tiempo libre?|66|Federación de Gremios de Editores|España|2024
varios|Si pudieran elegir un viaje, ¿qué porcentaje de los españoles pondría primero el sol y la playa?|35|CIS|España|2025
varios|¿Qué porcentaje de los británicos ve probable que haya vida extraterrestre en el universo?|75|YouGov|Reino Unido|2025
pantallas|¿Qué porcentaje de los españoles de 10 a 15 años usa teléfono móvil?|68|INE|España|2025
varios|¿Qué porcentaje de españoles de 16 a 74 años usó en los últimos 3 meses una IA que crea textos o imágenes?|38|INE|España|2025
deporte|¿Qué porcentaje de españoles de 15 años o más usa la bici cada semana para pasear o desplazarse?|9|Encuesta de Hábitos Deportivos|España|2025
deporte|¿Qué porcentaje de los españoles de 15 años o más tiene un tablero de ajedrez en casa?|32|Encuesta de Hábitos Deportivos|España|2025
deporte|¿Qué porcentaje de los españoles de 15 años o más tiene alguna bicicleta en casa?|50|Encuesta de Hábitos Deportivos|España|2025
deporte|¿Qué porcentaje de españoles de 15 años o más fue a un campo a ver fútbol en el último año?|21|Encuesta de Hábitos Deportivos|España|2025
pantallas|¿Qué porcentaje de los estadounidenses adultos ha visto la película «Solo en casa»?|89|YouGov|Estados Unidos|2025
musica|¿Qué porcentaje de los británicos adultos dice que sabe tocar al menos un instrumento musical?|25|YouGov|Reino Unido|2025
varios|¿Qué porcentaje de los españoles adultos dice que habla y escribe inglés?|28|CIS|España|2016
navidad|De los británicos con villancico favorito, ¿qué porcentaje elige «Noche de paz»?|28|YouGov|Reino Unido|2025
navidad|¿Qué porcentaje de los españoles compró turrón en la semana antes de Navidad?|56|YouGov|España|2022
pantallas|¿Qué porcentaje de los niños españoles de 6 a 11 años juega a videojuegos de forma habitual?|79|Asociación Española de Videojuegos|España|2023
navidad|¿Qué porcentaje de los españoles adultos suele jugar a la lotería de Navidad o a la del Niño?|78|CIS|España|2025
familia|¿Qué porcentaje de los españoles adultos suele cenar en Nochebuena con sus suegros (o uno de ellos)?|29|CIS|España|2025
navidad|¿Qué porcentaje de españoles adultos dice que lo que menos le gusta de la Navidad es el consumismo?|30|CIS|España|2025
navidad|¿Qué porcentaje de españoles adultos dice que lo que menos le gusta de la Navidad es el jaleo de gente?|15|CIS|España|2025
navidad|¿Qué porcentaje de los españoles adultos dice que la Navidad le hace sentir agobio?|36|CIS|España|2025
familia|De los españoles adultos que salen de vacaciones, ¿qué porcentaje viaja siempre acompañado?|92|CIS|España|2024
comida|¿Qué porcentaje de españoles adultos pone la cocina italiana entre las tres mejores del mundo?|73|CIS|España|2023
mascota|De los españoles con perro o gato, ¿qué porcentaje ha encontrado el amor gracias a su mascota?|32|Encuesta de Santévet|España|2025
mascota|De los españoles con perro o gato, ¿qué porcentaje cambiaría de pareja si no se adaptara al animal?|21|Encuesta de Santévet|España|2025
mascota|¿Qué porcentaje de los españoles con perro o gato se cambiaría de casa para que el animal viva mejor?|34|Encuesta de Santévet|España|2025
mascota|¿Qué porcentaje de los españoles con perro o gato decide sus horarios según lo que necesita el animal?|36|Encuesta de Santévet|España|2025
mascota|¿Qué porcentaje de los españoles con perro o gato ve a su mascota como a un hijo o una hija?|33|Encuesta de Santévet|España|2025
mascota|¿Qué porcentaje de los españoles con perro o gato ve a su mascota como su mejor amigo?|38|Encuesta de Santévet|España|2025
navidad|¿Qué porcentaje de los españoles encuestados ha devuelto alguna vez un regalo de Navidad?|57|Milanuncios y Appinio|España|2025
navidad|¿Qué porcentaje de los españoles encuestados suele cambiar en la tienda el regalo que no le gusta?|70|Milanuncios y Appinio|España|2025
casa|¿Qué porcentaje de los españoles ha cancelado alguna vez un plan en casa por vergüenza al desorden?|39|Estudio de IKEA|España|2026
casa|¿En qué porcentaje de los hogares españoles el orden provoca discusiones habituales?|17|Estudio de IKEA|España|2026
casa|¿Qué porcentaje de españoles pierde tiempo buscando cosas en casa a diario o varios días por semana?|68|Estudio de IKEA|España|2026
navidad|¿Qué porcentaje de españoles de 18 a 74 años dice que comprar los regalos obligados le estresa?|40|OCU|España|2025
casa|Al volver de viaje, ¿qué porcentaje de los viajeros españoles pone toda la ropa sobre la cama?|31|Encuesta de eDreams Odigeo|España|2026
varios|¿Qué porcentaje de viajeros españoles se tumba en el sofá nada más volver, sin pensar en la maleta?|15|Encuesta de eDreams Odigeo|España|2026
varios|¿Qué porcentaje de viajeros españoles lleva más de una muda de ropa interior por día de viaje?|56|Encuesta de eDreams Odigeo|España|2026
varios|¿Qué porcentaje de viajeros españoles mantiene fuera la misma rutina de higiene y belleza que en casa?|39|Encuesta de eDreams Odigeo|España|2026
suerte|De los españoles adultos que trabajan, ¿qué porcentaje compra o comparte un décimo en la empresa?|25|YouGov|España|2025
casa|¿Qué porcentaje de los adultos británicos dice que se cepilla los dientes más de una vez al día?|72|YouGov|Reino Unido|2025
casa|¿Qué porcentaje de los adultos británicos reconoce que nunca usa hilo dental?|20|YouGov|Reino Unido|2025
comida|¿Qué porcentaje de los adultos británicos dice que siempre se lava las manos antes de comer?|36|YouGov|Reino Unido|2025
pantallas|¿Qué porcentaje de los adultos británicos limpia a diario la pantalla del móvil u otros aparatos?|14|YouGov|Reino Unido|2025
casa|¿Qué porcentaje de los adultos británicos cambia las toallas una vez a la semana?|44|YouGov|Reino Unido|2025
navidad|De los británicos que decoran en Navidad, ¿qué porcentaje pone un árbol artificial?|76|YouGov|Reino Unido|2025
navidad|De los británicos que decoran en Navidad, ¿qué porcentaje lo quita todo antes de Año Nuevo?|22|YouGov|Reino Unido|2025
navidad|¿Qué porcentaje de los británicos adultos suele poner los adornos de Navidad ya en noviembre?|10|YouGov|Reino Unido|2025
navidad|De los británicos que compran regalos de Navidad, ¿qué porcentaje no acaba hasta el 24?|6|YouGov|Reino Unido|2025
navidad|¿Qué porcentaje de los británicos adultos preferiría no recibir ningún regalo en Navidad?|15|YouGov|Reino Unido|2025
familia|¿Qué porcentaje de los británicos que pasan la Navidad en familia dice que ese día nunca hay broncas serias?|65|YouGov|Reino Unido|2025
casa|¿Qué porcentaje de los adultos de Estados Unidos reconoce haber hecho pis en la ducha?|62|YouGov|Estados Unidos|2014
varios|¿Qué porcentaje de los británicos reconoce haber regalado a otro un regalo que no quería?|40|YouGov|Reino Unido|2020
comida|¿Qué porcentaje de los consumidores españoles admite que se come cosas ya caducadas?|69|Barómetro de Aecoc|España|2026
casa|¿Qué porcentaje de consumidores españoles encuestados guarda en la nevera la lata ya abierta?|41|Barómetro de Aecoc|España|2026
casa|¿A qué porcentaje de españoles encuestados le irritan, entre otros ruidos, las obras de la calle?|67|Estudio de GAES|España|2023
coche|¿Qué porcentaje de los conductores españoles insulta habitualmente a otros en la carretera?|74|Fundación Línea Directa|España|2026
comida|¿Qué porcentaje de españoles que van a hoteles dice que suele sacar comida del comedor?|70|Encuesta de Hotelscan|España|2018
varios|¿Qué porcentaje de españoles que van a hoteles suele reservar hamaca dejando la toalla?|28|Encuesta de Hotelscan|España|2018
dormir|¿Qué porcentaje de los encuestados en España se desvela por la noche para mirar el móvil?|7|Encuesta de Asisa|España|2017`.trim().split('\n').map(l=>{const [t,q,a,w,p,y]=l.trim().split('|');return{t,q,a:+a,s:`${w} · ${p}, ${y}`}});
 /* ---- qué toca ---- no se repite ninguna hasta gastarlas todas, y el tema cambia de una a otra */
 const VISTAS='calo-porcentajes';
 function elige(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTAS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  let l=P.filter(p=>!v.includes(p.q));if(l.length<5){v=v.slice(-Math.floor(P.length/2));l=P.filter(p=>!v.includes(p.q))}
  const t=v.slice(-2).map(q=>(P.find(p=>p.q===q)||{}).t),o=l.filter(p=>!t.includes(p.t)),c=o.length?o:l,p=c[Math.floor(Math.random()*c.length)];
  try{localStorage.setItem(VISTAS,JSON.stringify([...v,p.q]))}catch(e){}return p}
 /* ---- puntos ---- l:[{id,v}], a: el bueno. Quien no se pasa cobra como en «El que más se acerque»; quien se pasa cuenta como rival superado.
    Si se pasan todos, 2 para quien menos. Clavarlo, +2 */
 function puntos(l,a,n,eq){
  const den=l.filter(o=>o.v<=a),p={};if(!l.length)return p;
  if(!den.length){const m=Math.min(...l.map(o=>o.v));l.forEach(o=>{if(o.v===m)p[o.id]=2});return p}
  const r=Reglas.cercania(den.map(o=>({id:o.id,x:o.v})),Math.max(n||0,l.length),eq);den.forEach(o=>{if(r[o.id])p[o.id]=r[o.id]+(o.v===a?2:0)});return p}

 /* ================= TELE ================= */
 function plantea(){const p=elige();G.it={a:p.a};return{q:p.q,s:p.s}}
 const recibe=v=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=100?v:undefined;
 function cierra(ids){
  const d=G.d,R=G.resp,a=G.it.a,l=ids.map(i=>({id:i,v:R[i]})),p=puntos(l,a,G.n,deEquipos());d.a=a;d.sol=a+' %';d.res=Object.fromEntries(l.map(o=>[o.id,o.v]));
  d.por=Object.fromEntries(l.map(o=>[o.id,o.v>a?(p[o.id]?'Quien menos se pasa: por ':'Se pasa por ')+(o.v-a):o.v===a?'¡Clavado! +2':'Se queda a '+(a-o.v)]));repartir(p)}
 const fuente=d=>`<p class="note poq">Lo dice: ${esc(d.s)}</p>`;
 const tele=()=>`<div class="card po"><div class="q">${esc(G.d.q)}</div><div class="pob vacia" aria-hidden="true"><i></i></div><p class="q2">De 0 a 100, <b>¡sin pasarse!</b></p>${fuente(G.d)}</div>`;
 function fin(tap){
  const d=G.d,l=Object.entries(d.res||{}).sort((a,b)=>tap?a[1]-b[1]:(a[1]>d.a)-(b[1]>d.a)||Math.abs(a[1]-d.a)-Math.abs(b[1]-d.a)),mucha=l.length>8;
  const marca=([i,v])=>G.j[i]?`<b style="left:${v}%;--c:${G.j[i].c}"></b>`:'';
  return `<div class="card po fin ${mucha?'mucha':''}"><div class="q2">${esc(d.q)}</div><div class="ans">${tap?'¿?':`<span id="cuenta">${d.a}</span> %`}</div><div class="pob ${tap?'vacia':''}" style="--a:${tap?0:d.a}%" aria-hidden="true"><i></i>${l.map(marca).join('')}</div>${tap?`<p class="lema" id="intriga">${intriga()}</p>`:fuente(d)}<div class="filas">${l.slice(0,AFORO).map(([i,v],k)=>fila(i,v+' %'+(mucha&&!tap&&v>d.a?' · se pasa':''),tap,k).replace('class="fl','class="fl'+(!tap&&v>d.a?' pasa':''))).join('')}</div>${l.length?'':'<p class="note">Nadie ha dicho nada</p>'}</div>`}

 /* ================= MÓVIL ================= */
 const val=()=>Number.isInteger(bor.v)?bor.v:null;
 const form=()=>{const v=val();return pregunta(E.d.q).replace('"pm"','"pm pop"')+`<div class="pod"><div class="pot"><button class="btn ghost" data-m="pomas" data-d="-1" aria-label="Uno menos">−</button><output id="pon" for="por">${v===null?'¿?':v+' %'}</output><button class="btn ghost" data-m="pomas" data-d="1" aria-label="Uno más">+</button></div><input type="range" id="por" min="0" max="100" step="1" value="${v===null?50:v}" style="--v:${v===null?50:v}%" aria-label="Porcentaje, de 0 a 100"><div class="poe" aria-hidden="true"><span>0</span><span>50</span><span>100</span></div></div><p class="note">Si te pasas, no cobras. ${esc(E.d.s)}</p>${mvEnviar('porc')}`};
 function pon(v){bor.v=Math.max(0,Math.min(100,v));const r=$('por');r.value=bor.v;r.style.setProperty('--v',bor.v+'%');$('pon').textContent=bor.v+' %';const f=$('mverr');if(f)f.textContent='';mvGuarda()}
 document.addEventListener('input',e=>{if(M&&e.target.id==='por')pon(+e.target.value)});
 /* tocar la barra justo en el 50 también vale como respuesta, aunque no se mueva */
 document.addEventListener('click',e=>{if(M&&e.target.id==='por')pon(+e.target.value)});
 ACM.pomas=b=>{const v=val();pon((v===null?50:v)+ +b.dataset.d);vibra(10)};
 ACM.porc=()=>{const v=val();if(v===null){mvFalla('Mueve la barra para elegir tu porcentaje.',$('por'));return}manda(v)};
 const pie=id=>{const d=E.d,v=(d.res||{})[id];return v===undefined?'':`<p>${E.uno?'Dijisteis':'Tú dijiste'} ${v} %${v>d.a?E.uno?', y os pasasteis':', y te pasaste':v===d.a?'. ¡Clavado!':''}</p>`};

 JUEGOS.push({id:'porc',min:2,seg:25,mas:6,grupo:'movil',que:'¿Cuánta gente canta en el coche? A ojo y sin pasarse',tono:['rapido'],name:'El porcentaje',wl:['El','porcentaje'],color:'#6b2f7a',
  pasos:['Sale el dato de una encuesta de verdad. Moved la barra del móvil, de 0 a 100. ¡Sin pasaros!','Quien se pasa no cobra. Los demás, más turrones cuanto más cerca.','Con 4 o más, el 1.º suma 2 extra y el 2.º, 1. Si os pasáis todos, 2 para quien menos.','Clavarlo da 2 más.'],
  eqp:['Sale el dato de una encuesta de verdad. Moved la barra del móvil, de 0 a 100. ¡Sin pasaros!','Solo cobra el equipo que más se acerque sin pasarse: 5 turrones.','Si os pasáis todos, 2 para quien menos se pase.','Clavarlo da 2 más.']});
 CON_SUSPENSE.push('porc');const intriga=()=>G.paso>1?'Y el porcentaje es…':'Esto habéis dicho';
 DIB.porc=()=>dibu(`<circle cx="100" cy="100" r="74" fill="#fffaf0"/><path d="M100 100V26a74 74 0 0 1 60 117Z" fill="#c8281c"/><path d="M100 100 160 143A74 74 0 0 1 37 139Z" fill="#f0b428"/><path d="M124 58 76 142" stroke-width="13" stroke="#fffaf0"/><path d="M124 58 76 142" stroke-width="7"/><circle cx="76" cy="74" r="16" fill="#1f6f78" stroke-width="6"/><circle cx="126" cy="126" r="16" fill="#1f6f78" stroke-width="6"/>`);
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 return{P,puntos,plantea,recibe,cierra,intriga,tele,fin,form,pie};
})();
