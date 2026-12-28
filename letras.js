/* ================= EL PANEL DE LETRAS: una frase tapada y quien la acierte, cobra =================
   Con pulsador (G.d.pul, lo normal): las letras salen solas; quien pulsa primero lo para y tiene 5 segundos para decirla en voz alta.
   Sin árbitro (G.cfg.arb=0, lo normal) se escribe en el móvil y corrige la tele; con árbitro, quien administra dice si era. Si no, rebote: ese equipo ya no pulsa en esa frase y siguen saliendo. Con rodillo (G.cfg.panel=1), el de los turnos.
   Todo el juego está aquí; tele.js, movil.js y pasar.js solo llaman a Letras en unas pocas líneas.
   No hay fases nuevas: todo pasa en «jugar» y se cobra en «reveal». La frase se queda en la tele (G.let.f): a los móviles
   va G.d.pan, el panel con «_» donde falta letra. No la pongas nunca en G.d ni en la página antes de resolver.
   G.d.paso es una letra y un número que sube con cada cambio: a = le toca, g = gira el rodillo, l = elige consonante,
   p = pausa para leer lo que ha pasado, r = resuelve, j = la ha dicho en voz alta y hay que juzgar, c = panel a la carrera,
   v = ha pulsado y la está diciendo (G.d.tarde: se le han acabado los 5 segundos y falta el veredicto).
   Un toque del móvil lleva el paso en que se dio: repetido o tarde, la tele no le hace caso.
   Los relojes viven en G.let.t, no en un setTimeout: la tele se puede recargar en cualquier momento. */
const Letras=(()=>{
 /* ---- frases ---- sin signos, palabras de 12 letras como mucho y que quepan en 4 filas de 14. Las comprueba pruebas/letras.cjs */
 const FRASES={
 'Refrán':`Quien mucho abarca poco aprieta
Dime con quién andas y te diré quién eres
Cría cuervos y te sacarán los ojos
En casa del herrero cuchillo de palo
Quien tiene un amigo tiene un tesoro
Agua que no has de beber déjala correr
A falta de pan buenas son tortas
El que la sigue la consigue
Quien ríe el último ríe mejor
A palabras necias oídos sordos
No es oro todo lo que reluce
Más sabe el diablo por viejo que por diablo
Hasta el cuarenta de mayo no te quites el sayo
En abril aguas mil
Zapatero a tus zapatos
Barriga llena corazón contento
Cuando el gato no está los ratones bailan
A perro flaco todo son pulgas
Quien fue a Sevilla perdió su silla
Nunca llueve a gusto de todos
De noche todos los gatos son pardos
Quien no llora no mama
Una golondrina no hace verano
Nadie es profeta en su tierra
El hábito no hace al monje
A otro perro con ese hueso
Cada oveja con su pareja
Las cuentas claras y el chocolate espeso
Año de nieves año de bienes
Vísteme despacio que tengo prisa
El que parte y reparte se lleva la mejor parte
Al pan pan y al vino vino`,
 'Dicho':`Meter la pata hasta el fondo
Tirar la casa por la ventana
Dar gato por liebre
Buscarle tres pies al gato
Tener la sartén por el mango
Quedarse de piedra
Hablar por los codos
Costar un ojo de la cara
Empezar la casa por el tejado
Estar entre la espada y la pared
Irse por los cerros de Úbeda
No tener pelos en la lengua
Ahogarse en un vaso de agua
Echar leña al fuego
Pedir peras al olmo
Marear la perdiz
Ser más raro que un perro verde
Estar como unas castañuelas
Tener más cara que espalda
Meterse en camisa de once varas
Poner el grito en el cielo
No ver tres en un burro
Quedarse con la miel en los labios
Matar dos pájaros de un tiro
Estar a partir un piñón
Buscar una aguja en un pajar
Salir el tiro por la culata
Llegar y besar el santo
Ir de punta en blanco
Pasar la noche en blanco
Tener un as en la manga
Echar una cana al aire`,
 'Película':`La vida es bella
Lo que el viento se llevó
Regreso al futuro
Parque Jurásico
La guerra de las galaxias
El señor de los anillos
Cantando bajo la lluvia
Bienvenido Míster Marshall
La gran familia
Ocho apellidos vascos
Mary Poppins
Qué bello es vivir
Sonrisas y lágrimas
Blancanieves y los siete enanitos
La bella y la bestia
El libro de la selva
En busca del arca perdida
Atrapado en el tiempo
Con faldas y a lo loco
El bueno el feo y el malo
La ventana indiscreta
Cuatro bodas y un funeral
Memorias de África
El puente sobre el río Kwai
Los santos inocentes
Amanece que no es poco
Bailando con lobos
El silencio de los corderos
Mujeres al borde de un ataque de nervios`,
 'Villancico':`Noche de paz
Campana sobre campana
Los peces en el río
El tamborilero
Blanca Navidad
Hacia Belén va una burra
Arre borriquito
La marimorena
Ay del chiquirritín
Ya vienen los Reyes
Dime Niño de quién eres
El burrito sabanero`,
 'Comida':`Paella valenciana
Turrón de Jijona
Turrón de chocolate
Langostinos con mayonesa
Cordero al horno
Croquetas de la abuela
Pulpo a la gallega
Ensaladilla rusa
Cocido madrileño
Gazpacho andaluz
Huevos fritos con patatas
Macarrones con tomate
Polvorones y mazapanes
Las doce uvas de la suerte
Pan con tomate
Lentejas con chorizo
Roscón de Reyes con nata
Migas con chorizo y uvas
Callos a la madrileña
Berenjenas con miel
Bacalao al pil pil
Patatas a la importancia
Boquerones en vinagre
Rabo de toro estofado
Huevos rotos con jamón
Pescadito frito con limón`,
 'Lugar':`La Sagrada Familia
La Alhambra de Granada
La estatua de la Libertad
La torre inclinada de Pisa
Santiago de Compostela
Las islas Canarias
El Museo del Prado
La muralla china
El Coliseo de Roma
Las pirámides de Egipto
La plaza del pueblo
El parque de atracciones
La cola del supermercado
El Camino de Santiago
La casa de los abuelos
El Polo Norte
Las cataratas del Niágara
La playa en agosto
La sala de espera del dentista
El camarote de los hermanos Marx
La fosa de las Marianas
El desierto de Tabernas
El triángulo de las Bermudas
La playa de la Concha
Los lagos de Covadonga
La cueva de Altamira
El quinto pino
La isla de Pascua`,
 'En Navidad':`El gordo de la lotería
La cabalgata de Reyes
La carta a los Reyes Magos
Poner el árbol de Navidad
Montar el belén
El discurso del rey
Envolver los regalos
La cena de Nochebuena
La misa del gallo
El calendario de adviento
Las luces de la calle
El amigo invisible
Una inocentada en diciembre
Cantar con la pandereta
La sobremesa interminable
Zapatos junto a la ventana`};
 const MAZO=Object.entries(FRASES).flatMap(([p,t])=>t.trim().split('\n').map(f=>({p,f:f.trim()})));
 const COLS=14,FILAS=4,VOC='AEIOU',CONS='BCDFGHJKLMNÑPQRSTVWXYZ';
 /* en el panel no hay tildes ni diéresis, pero la Ñ es otra letra */
 const llana=s=>s.toUpperCase().replace(/Ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'Ñ');
 /* al escribir la solución dan igual tildes, mayúsculas, espacios, signos y la Ñ; en frases largas se perdona una letra */
 const junta=s=>llana(String(s)).replace(/Ñ/g,'N').replace(/[^A-Z0-9]/g,'');
 function vale(dicho,f){const a=junta(dicho),b=junta(f);if(!a)return false;if(a===b)return true;if(b.length<10||Math.abs(a.length-b.length)>1)return false;
  let i=0,j=a.length-1,k=b.length-1;while(i<a.length&&i<b.length&&a[i]===b[i])i++;while(j>=i&&k>=i&&a[j]===b[k]){j--;k--}return j-i<1&&k-i<1}
 /* escribiendo con prisa y sin nadie que juzgue: una errata por cada ocho letras */
 function parece(dicho,f){if(vale(dicho,f))return true;const a=junta(dicho),b=junta(f),tope=Math.floor(b.length/8);if(!a||!tope||Math.abs(a.length-b.length)>tope)return false;
  let u=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const w=[i];for(let j=1;j<=b.length;j++)w[j]=Math.min(u[j]+1,w[j-1]+1,u[j-1]+(a[i-1]===b[j-1]?0:1));u=w}return u[b.length]<=tope}
 /* reparte las palabras en filas sin partirlas. Devuelve filas de [letra, posición en la frase] */
 function filas(pan,cols){const F=[[]];let i=0;pan.split(' ').forEach(w=>{const l=[...w].map((c,k)=>[c,i+k]),u=F[F.length-1];if(u.length&&u.length+1+l.length>cols)F.push(l);else{if(u.length)u.push([' ',-1]);u.push(...l)}i+=w.length+1});return F}
 /*SIGUE*/
 const VISTOS='calo-letras';
 /* no se repite en la partida ni en la siguiente: se gastan todas y, al acabarse, se siguen guardando las 40 últimas.
    Cada ronda de un mismo juego, de otro tipo (refrán, comida…): dos seguidas del mismo parecen la misma pregunta */
 function frase(){
  let v=[];try{v=JSON.parse(localStorage.getItem(VISTOS))||[]}catch(e){}if(!Array.isArray(v))v=[];
  let l=MAZO.filter(x=>!v.includes(x.f));if(!l.length){v=v.slice(-40);l=MAZO.filter(x=>!v.includes(x.f))}
  const c=G.hechos.length+'-'+G.codigo,h=G.letp&&G.letp.c===c?G.letp:G.letp={c,l:[]},ot=()=>l.filter(x=>!h.l.includes(x.p));let o=ot();if(!o.length){h.l=h.l.slice(-2);o=ot()}if(o.length)l=o;
  const x=l[Math.floor(Math.random()*l.length)];h.l.push(x.p);try{localStorage.setItem(VISTOS,JSON.stringify([...v,x.f]))}catch(e){}return x}

 /* ================= TELE ================= */
 /* el rodillo: diez de las doce casillas dan algo */
 const ROD=[100,50,'x2',150,50,'turno',100,75,200,50,'carbon',100],ROT={x2:'Doble',turno:'Pierde turno',carbon:'Carbón'},VOCAL=50;
 const BANDOS=[['Polvorones','#c8281c'],['Mazapanes','#1f6f78'],['Peladillas','#8a5a12']];
 /* resolver da 3 y uno más por cada 150 del bote, hasta 7. A la carrera, de 3 a 7 según lo que quede tapado. Con bote y sin resolver, 1 */
 const premio=din=>Math.min(7,3+Math.floor(din/150)),premioR=parte=>3+Math.round(4*parte);
 const mia=()=>!!G&&G.juego==='letras'&&G.fase==='jugar'&&!G.desem&&!!G.let&&!!G.d.paso;
 const que=()=>G.d.paso[0],x=t=>t*RITMO[G.cfg.ritmo].x*1000,llena0=()=>llana(G.let.f),vivos=l=>l.filter(i=>G.j[i]&&vivo(G.j[i]));
 const tapadas=()=>[...G.d.pan].map((c,i)=>c==='_'?i:-1).filter(i=>i>=0),tiradas=()=>G.d.ba.filter(b=>b.ids.length).length>2?2:3;
 const DECIR=5,VERED=20;/* segundos para decirla, y lo que se espera después el veredicto */
 const conRodillo=()=>!!G&&G.cfg.panel===1,parte=()=>tapadas().length/llena0().replace(/ /g,'').length,tasa=()=>{if(G.d.pul)G.d.vale=premioR(parte())*(G.final?2:1)};
 const bandoDe=i=>G.d.ba.findIndex(b=>b.ids.includes(i)),nom=i=>(G.j[i]||{}).n||'';
 function reparteBandos(js,rap){
  const uno=p=>({n:p.n,c:p.c,ids:[p.id],din:0});
  if(porEquipos()){const o={};js.forEach(p=>{const e=EQUIPOS[p.e]||EQUIPOS[0];(o[p.e]=o[p.e]||{n:e.n,c:e.c,e:p.e,ids:[],din:0}).ids.push(p.id)});return Object.values(o)}
  if(rap||unMovil()||js.length<5)return js.map(uno);
  const ba=BANDOS.slice(0,js.length<9?2:3).map(([n,c])=>({n,c,ids:[],din:0,m:1})),l=js.map(p=>p.id);
  for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}l.forEach((id,i)=>ba[i%ba.length].ids.push(id));return ba}
 function plantea(){
  const js=dentro().length?dentro():lista(),f=frase(),pul=conRodillo()?0:1,rap=pul||G.ronda%2===0?1:0;G.rep.let=G.rep.let||{};
  G.let={f:f.f,t:0,lim:Date.now()+x(110),re:'',tap:1,ult:'',tras:''};
  G.d={q:f.p,pan:llana(f.f).replace(/[^ ]/g,'_'),us:'',ba:reparteBandos(js,rap),b:0,tu:'',jz:'',paso:'p0',rap,ti:0,val:0,ro:0,ant:0,msg:'',nu:[],fu:[],qc:1,vol:0,...(pul?{pul:1,mir:[]}:{})};tasa();
  music('tension');if(G.final){sello('¡Turrones dobles!');fanfare()}
  if(rap)carrera('Las letras salen solas');else{const id=Reglas.turno(js.map(p=>p.id),G.rep.let,'');toca(bandoDe(id),id)}
  fase('jugar')}
 /* cambia de paso. con=1: el reloj se ve en la tele y en los móviles */
 function pas(l,seg,con,fijo){
  const d=G.d,ms=fijo?seg*1000:x(seg);G.let.t0=Date.now();d.paso=l+(1+ +d.paso.slice(1));G.let.t=Date.now()+ms;G.let.re='';d.qc=consonantes()?1:0;
  G.tot=con?Math.round(ms/1000):1;G.hasta=con?G.let.t:0;ve()}
 const consonantes=()=>{const f=llena0();return tapadas().some(i=>CONS.includes(f[i]))};
 function toca(b,id){const d=G.d,L=G.let;d.b=b;d.tu=id||Reglas.turno(vivos(d.ba[b].ids),G.rep.let,L.ult);L.ult=d.tu;d.ti=0;d.val=0;d.vol=0;pas('a',16,1)}
 function siguiente(){
  const d=G.d,n=d.ba.length;if(Date.now()>G.let.lim){carrera('¡Se acaba el tiempo!');return}
  for(let i=1;i<=n;i++){const b=(d.b+i)%n;if(vivos(d.ba[b].ids).length){toca(b);return}}carrera('')}
 function pausa(msg,seg,tras){G.d.msg=msg;G.d.nu=[];G.let.tras=tras||'sig';pas('p',seg||2.2)}
 /* a la carrera: se destapan solas y resuelve quien pulse antes. También remata las rondas que se alargan */
 function carrera(msg){
  const d=G.d,L=G.let;d.tu='';d.val=0;d.msg=msg||'';d.nu=[];if(!d.rap&&!d.car)sello('¡A la carrera!');d.car=1;
  if(d.fu.length&&!dentro().some(p=>!d.fu.includes(p.id))){fin(-1,'');return}
  {const n=llena0().replace(/ /g,'').length;L.iv=d.pul?Math.max(1.4,Math.min(3,55/n)):Math.max(1.1,Math.min(2.5,40/n))}pas('c',2.2)}
 function destapa(ii){const f=llena0(),a=[...G.d.pan];ii.forEach(i=>a[i]=f[i]);G.d.pan=a.join('');G.d.nu=ii;tasa()}
 const donde=l=>[...llena0()].map((c,i)=>c===l&&G.d.pan[i]==='_'?i:-1).filter(i=>i>=0);
 function gira(){
  const d=G.d;d.ti++;d.ant=d.ro;d.ro=Math.floor(Math.random()*ROD.length);d.msg='';d.nu=[];
  for(let i=0;i<16;i++)tone(700,.03,'square',.05,2.6*(1-Math.pow(1-i/16,.45)));/* el tictac se va frenando */
  pas('g',3)}
 function cae(){
  const d=G.d,v=ROD[d.ro],b=d.ba[d.b],q=b.m||b.e!==undefined?b.n:nom(d.tu);
  if(v==='turno'){buzz();pausa('Pierde turno');return}
  if(v==='carbon'){const n=b.din;b.din=0;buzz();pausa(n?`¡Carbón! ${q}: adiós a ${n}`:'¡Carbón! Menos mal que no había bote',2.8);return}
  d.val=v;ding();pas('l',14,1)}
 function letra(l){
  const d=G.d,b=d.ba[d.b],ii=donde(l),v=d.val;d.us+=l;d.val=0;
  if(!ii.length){buzz();pausa(`No hay ninguna ${l}`);return}
  const antes=b.din;if(v==='x2')b.din=Math.max(100,b.din*2);else b.din+=v*ii.length;
  d.msg=`${ii.length>1?`¡Hay ${ii.length} letras ${l}!`:`¡Hay una ${l}!`} +${b.din-antes}`;acierta(ii)}
 function vocal(l){
  const d=G.d,ii=donde(l);d.ba[d.b].din-=VOCAL;d.us+=l;if(!ii.length){buzz();pausa(`No hay ninguna ${l}`);return}
  d.msg=ii.length>1?`¡Hay ${ii.length} letras ${l}!`:`¡Hay una ${l}!`;acierta(ii)}
 function acierta(ii){destapa(ii);ii.forEach((_,i)=>tone(660+i*90,.12,'triangle',.2,i*.12));if(!tapadas().length){G.d.gan=G.d.tu;fin(G.d.b,'Completa el panel');return}pas('a',16,1)}
 function resuelve(){const d=G.d;d.msg='';d.nu=[];G.let.tap=parte();pas('r',d.car?Math.min(25,15+d.pan.length/2):20+d.pan.length/2,1)}
 function dice(t){
  const d=G.d;t=String(t||'').trim().slice(0,80);if(!t)return;
  if((sinArb()?parece:vale)(t,G.let.f)){d.gan=d.tu;fin(d.b,'Resuelve');return}falla(`«${t.length>34?t.slice(0,33)+'…':t}» no es`)}
 function falla(msg){
  const d=G.d;buzz();if(d.car)d.fu=[...new Set([...d.fu,...(porEquipos()&&d.ba[d.b]?d.ba[d.b].ids:[d.tu])])];
  if(d.pul)msg=`${msg&&sinArb()?msg:nom(d.tu)+' no la acierta'}${fuera()?'':'. ¡Rebote!'}`;
  pausa(msg||`${nom(d.tu)} se queda sin tiempo`,2.8,d.car?'car':'sig')}
 /* con el pulsador: lo que se cobra queda fijado al pulsar */
 function habla(){const d=G.d;d.msg='';d.nu=[];d.tarde=0;G.let.tap=parte();d.jz=juez();pas('v',DECIR,1,1)}
 const responde=()=>G.d.pul&&!sinArb()?habla():resuelve();
 const fuera=()=>!vivos(G.d.ba.flatMap(b=>b.ids)).some(i=>!G.d.fu.includes(i));
 /* juzga quien administra; si es quien ha pulsado, alguien del otro lado */
 function juez(){
  const d=G.d,l=dentro().filter(p=>p.id!==d.tu),rival=l.filter(p=>!(d.ba[d.b]||{ids:[]}).ids.includes(p.id)),c=capitan();
  return l.some(p=>p.id===c)?c:((rival[0]||l[0]||{}).id||'')}
 /* en voz alta va a todo o nada: la tele enseña la frase, alguien del otro lado dice si era esa y la ronda se acaba */
 function voz(){
  const d=G.d;d.jz=juez();d.nu=tapadas();d.pan=llena0();d.msg='';pas('j',40,1)}
 function juzga(si){if(que()==='v'){if(si){G.d.gan=G.d.tu;fin(G.d.b,'La dice bien')}else falla('');return}G.d.gan=si?G.d.tu:'';fin(si?G.d.b:-1,'Resuelve en voz alta')}
 function fin(b,por){
  const d=G.d,L=G.let,pts={},P=d.por={};clearTimeout(cierre);
  d.ba.forEach((o,i)=>o.ids.filter(k=>G.j[k]).forEach(k=>{
   if(i===b){pts[k]=d.rap?premioR(L.tap):premio(o.din);P[k]=(k===d.gan?por:'Su bando resuelve')+(!d.rap&&o.din?` con ${o.din} en el bote`:'')}
   else if(o.din>0){pts[k]=1;P[k]=`Tenía ${o.din} en el bote`}}));
  d.nu=tapadas();d.pan=llena0();d.sol=L.f;d.vb=b;d.msg='';d.tu='';
  G.resp={};lista().forEach(p=>G.resp[p.id]=1);music('ambiente');repartir(pts)}
 /* gana quien pulsa antes, no quien tiene mejor red: cada móvil dice cuánto tardó desde que vio que se podía, y se espera un poco al resto.
    Lo que diga no puede bajar más de 800 ms de lo que ha tardado en llegar. OPT: los que han pulsado; mientras, no salen letras */
 let OPT=null;
 function opta(p,ms){
  const t=Date.now(),ha=t-(G.let.t0||t);ms=Math.max(0,ha-800,Math.min(ms,ha));
  if(!OPT||OPT.n!==G.d.paso||OPT.k!==G.k){OPT={n:G.d.paso,k:G.k,l:[]};setTimeout(decide,250)}if(!OPT.l.some(o=>o.id===p.id))OPT.l.push({id:p.id,ms})}
 function decide(){
  const o=OPT;if(!o)return;if(eligiendo){setTimeout(decide,250);return}OPT=null;if(!mia()||G.d.paso!==o.n||G.k!==o.k)return;
  const x=o.l.sort((a,b)=>a.ms-b.ms).find(x=>G.j[x.id]&&!G.d.fu.includes(x.id)&&bandoDe(x.id)>=0);if(x)oye(G.j[x.id],{n:o.n,a:'pulsa'})}
 /* lo que llega de los móviles: solo vale si se tocó en este paso y le toca a esa persona */
 function oye(p,m){
  if(!mia()||eligiendo||m.n!==G.d.paso)return;const d=G.d,q=que(),v=m.v;
  if(q==='c'){if(m.a==='pulsa'&&!d.fu.includes(p.id)&&tapadas().length){if(bandoDe(p.id)<0)suma(p);if(d.pul&&m.ms>=0){opta(p,m.ms);return}d.b=bandoDe(p.id);d.tu=p.id;A();tone(880,.25,'square',.2);responde()}return}
  if(q==='v'&&p.id===d.jz&&m.a==='mira'){ensena(p,m);return}
  if(q==='j'||q==='v'){if(p.id===d.jz&&(m.a==='si'||m.a==='no'))juzga(m.a==='si');return}
  if(p.id!==d.tu)return;
  if(q==='a'){
   if(m.a==='gira'&&d.qc&&d.ti<tiradas())gira();
   else if(m.a==='vocal'&&VOC.includes(v)&&String(v).length===1&&!d.us.includes(v)&&d.ba[d.b].din>=VOCAL)vocal(v);
   else if(m.a==='resuelve')resuelve();else if(m.a==='pasa')siguiente()}
  else if(q==='l'){if(m.a==='letra'&&String(v).length===1&&CONS.includes(v)&&!d.us.includes(v))letra(v)}
  else if(q==='r'){if(m.a==='dice')dice(v);else if(m.a==='voz'&&!sinArb())voz();else if(m.a==='deja'&&d.car)falla(`${nom(p.id)} se lo ha pensado mejor`);else if(m.a==='deja'&&!d.vol){d.vol=1;pas('a',10,1)}}}
 /* quien llega a media ronda entra en su equipo, en el bando con menos gente o por su cuenta */
 function suma(p){
  const d=G.d,e=porEquipos()?d.ba.find(b=>b.e===p.e):d.ba[0]&&d.ba[0].m?d.ba.slice().sort((a,b)=>a.ids.length-b.ids.length)[0]:null;
  if(e)e.ids.push(p.id);else d.ba.push({...reparteBandos([p],1)[0]})}
 /* el reloj de todos los pasos. Si la tele ha estado cerrada, el paso a medias tiene otra oportunidad */
 function tic(){
  if(!mia()||eligiendo)return;const d=G.d,L=G.let,t=Date.now(),q=que();
  dentro().forEach(p=>{if(bandoDe(p.id)<0)suma(p)});
  if('alr'.includes(q)&&!vivos([d.tu]).length){/* se ha ido quien tenía el turno */
   if(d.car){carrera('');return}
   const l=vivos((d.ba[d.b]||{ids:[]}).ids),v=d.val,ti=d.ti;if(!l.length){siguiente();return}toca(d.b);d.ti=ti;if(q==='l'){d.val=v;pas('l',14,1)}else ve();return}
  if(q==='v'){if(!G.j[d.tu]){carrera('');return}if(d.jz&&!vivos([d.jz]).length){d.jz=juez();ve()}}
  if(t<L.t)return;
  if(t-L.t>4000&&L.re!==d.paso){L.lim+=t-L.t;L.t=G.hasta>t?G.hasta:t+(G.hasta?8000:q==='v'?VERED*1000:1500);L.re=d.paso;if(G.hasta){G.hasta=L.t;ve()}return}
  if(q==='g')cae();else if(q==='p')L.tras==='car'?carrera(''):siguiente();
  else if(q==='a'||q==='l'){G.hasta=0;buzz();pausa(`${nom(d.tu)} se queda sin tiempo`,1.6)}else if(q==='r')falla('');else if(q==='j')juzga(false);
  else if(q==='v'){if(d.tarde)falla('');else{d.tarde=1;G.hasta=0;L.t=t+VERED*1000;buzz();ve()}}
  else if(q==='c'){if(OPT&&OPT.n===d.paso)return;const l=tapadas();if(!l.length){fin(-1,'');return}destapa([l[Math.floor(Math.random()*l.length)]]);tick();L.t=t+x(l.length>1?L.iv:3.5);ve()}}
 setInterval(tic,200);
 const vence=()=>{if(!mia())return false;tic();return true};
 /* quien administra: pasar el turno de alguien que se ha dormido, y el panel de pasar */
 const seguir=()=>!G||G.juego!=='letras'||G.desem?null:G.fase==='jugar'&&G.d.paso?('al'.includes(que())?'Pasar el turno':''):G.fase==='reveal'&&Rondas.otra()&&!ultima(G.ronda+1)?'Siguiente frase':null;
 const pasar=()=>!mia()?null:{a:'Pasar el turno',l:'Pasar el turno',r:'Darla por fallada',j:'No era esa',v:'No la ha acertado',c:'Destapar la frase entera'}[que()]||'Seguir';
 function pronto(){if(!mia())return false;if('al'.includes(que()))siguiente();return true}
 function cierra(){if(!mia())return false;const q=que();if('al'.includes(q))siguiente();else if(q==='r')falla('');else if(q==='j'||q==='v')juzga(false);else if(q==='c')fin(-1,'');else{G.let.t=Date.now();tic()}return true}
 function quita(id){if(!mia())return;const d=G.d;d.ba.forEach(b=>b.ids=b.ids.filter(i=>i!==id));if(d.jz===id)d.jz='';tic()}
 function cambiaId(v,n){const d=G.d;if(G.juego!=='letras'||!d.ba)return;[d.fu,d.mir||[],...d.ba.map(b=>b.ids)].forEach(l=>l.forEach((i,k)=>{if(i===v)l[k]=n}));['tu','jz','gan'].forEach(c=>{if(d[c]===v)d[c]=n});if(G.let&&G.let.ult===v)G.let.ult=n}

 /* ---- la frase, solo para quien juzga y solo si la pide: cifrada para su móvil, que por el canal de la sala pasa todo ----
    Quien la mira ya no puede pulsar en esa frase */
 const CURVA={name:'ECDH',namedCurve:'P-256'},B=b=>btoa(String.fromCharCode(...new Uint8Array(b))),deB=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 let par=null;const llave=()=>par||(par=crypto.subtle.generateKey(CURVA,false,['deriveKey'])),comun=async pub=>crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',deB(pub),CURVA,false,[])},(await llave()).privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),publica=async()=>B(await crypto.subtle.exportKey('raw',(await llave()).publicKey));
 async function ensena(p,m){
  const d=G.d,n=d.paso;if(typeof m.pub!=='string'||m.pub.length>120)return;
  try{const k=await comun(m.pub),iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(G.let.f.padEnd(80)));if(!mia()||G.d.paso!==n)return;
   if(!d.mir.includes(p.id)){d.mir.push(p.id);if(!d.fu.includes(p.id))d.fu.push(p.id);emitir()}
   red.decir({t:'lets',id:p.id,n,k:G.k,pub:await publica(),iv:B(iv),c:B(c)})}catch(e){}}

 /* ---- pantallas de la tele ---- */
 let ani='',aniG='';/* cada letra y cada giro se mueven una sola vez, aunque se repinte */
 const panel=(pan,nu)=>`<div class="ltpan">${filas(pan,COLS).map(l=>`<div>${l.map(([c,i])=>c===' '?'<i></i>':`<b class="ltc ${c==='_'?'tapa':''} ${nu.includes(i)?'nu':''}" ${nu.includes(i)?`style="--i:${(nu.indexOf(i)*Math.min(1,14/nu.length)).toFixed(1)}"`:''}>${c==='_'?'':c}</b>`).join('')}</div>`).join('')}</div>`;
 const casilla=v=>`<b class="ltr ${isNaN(v)?v:'n'+v}">${ROT[v]||v}</b>`;
 /* una tira con casillas y un puntero: nada que ver con la rueda que elige juego */
 function rodillo(){
  const d=G.d,n=ROD.length,gira=que()==='g',a=gira&&aniG!==d.paso;aniG=gira?d.paso:'';
  return `<div class="ltro ${gira?'':'quieto'}"><div class="lttira ${a?'corre':''}" style="--de:${n+d.ant};--a:${n*(a?3:1)+d.ro}">${Array.from({length:a?5:3},()=>ROD.map(casilla).join('')).join('')}</div><i></i></div>`}
 function cuerpo(){
  const d=G.d,q=que(),p=G.j[d.tu],b=d.ba[d.b]||{},nu=ani===d.paso+d.pan?[]:d.nu;ani=d.paso+d.pan;
  const cobra=d.pul?`${d.vale} ${Isla.va()?'puntos':'turrones'}`:'';
  const tit=q==='v'?d.tarde?`¡Tiempo! ¿La ha dicho ${esc(nom(d.tu))}?`:`¡${esc(nom(d.tu))}, dila en voz alta!`:q==='j'?`¿Ha dicho esto ${esc(nom(d.tu))}?`:q==='c'?'¡Quien la sepa, que pulse!':q==='r'?`${esc(nom(d.tu))} va a resolver…`:q==='p'?esc(d.msg):q==='g'?'¡Allá va!':q==='l'?`${d.val==='x2'?'Dobla su bote':'Por '+d.val}: elige una consonante`:`Le toca a ${esc(nom(d.tu))}`;
  const sub=q==='j'?'':q==='c'?d.pul?`Ahora vale <b>${cobra}</b>`:d.msg?esc(d.msg):d.fu.length?'Quien ha fallado ya no puede pulsar':'Las letras salen solas':q==='a'?d.msg?esc(d.msg):d.ti?'¿Gira, compra vocal o resuelve?':'Que gire, compre una vocal o resuelva':q==='r'?sinArb()?'La está escribiendo en su móvil':'Lo escribe en el móvil o lo dice en voz alta':'';
  const fall=d.pul?d.ba.filter(o=>o.ids.length&&o.ids.every(i=>d.fu.includes(i))):[];
  const chapas=d.pul?`<div class="ltba ltfu ${fall.length>4?'muchos':''}">${fall.length?`<em>Ya no pulsan:</em>${fall.slice(0,8).map(o=>`<span style="--c:${o.c}">${esc(o.n)}</span>`).join('')}${fall.length>8?`<em>y ${fall.length-8} más</em>`:''}`:''}</div>`:d.rap?'':`<div class="ltba ${d.ba.filter(o=>o.ids.length).length>4?'muchos':''}">${d.ba.map((o,i)=>o.ids.length?`<span class="${i===d.b&&d.tu?'va':''}" style="--c:${o.c}">${esc(o.n)} <b>${o.din}</b></span>`:'').join('')}</div>`;
  return `<p class="ltpi">${esc(d.q)}</p>${panel(d.pan,nu)}<div class="ltab"><div class="ltq" style="--c:${b.c||'var(--ink)'}">${p&&q!=='c'?caraDe(p):''}<div><p class="lema">${tit}</p>${q==='v'?`<p class="note">Por <b>${cobra}</b>. Quien administra dice si es esa.</p>`:''}${q==='j'||q==='v'?`<p class="row"><button class="btn sm red" data-lt="si">Sí, es esa</button><button class="btn sm ghost" data-lt="no">No era esa</button></p>`:`<p class="note">${sub||'&nbsp;'}</p>`}</div></div>${d.car?'':rodillo()}</div>${chapas}`}
 const tele=()=>{if(T3())pon3();return `<section class="hoja juego lt ${T3()?'t3':''}">${cab(juego('letras').name)}<div class="centro"><div class="ltw">${T3()?`<div class="lt3" id="lt3"><p class="lt3q">${esc(G.d.q)}</p></div>`:''}<div class="ltz" id="ltz">${cuerpo()}</div></div></div><div id="ltre" class="${G.hasta?'':'sin'}">${reloj()}</div></section>`};
 /* se cambia solo lo de dentro: repintar toda la hoja reiniciaría animaciones y movería al cuñado */
 function ve(){
  const e=$('ltz');if(!mia())return;if(e){e.innerHTML=cuerpo();$('ltre').className=G.hasta?'':'sin';const n=$('tnum');n.textContent=quedan();n.classList.toggle('low',!!G.hasta&&quedan()<=5);$('tbar').style.width='100%';encaja();fichas();pasarPinta()}emitir()}
 function resultado(){
  const d=G.d,b=d.ba[d.vb],nu=ani==='fin'+G.k?[]:d.nu;ani='fin'+G.k;
  const l=d.ba.filter(o=>o.ids.some(i=>G.j[i])).map(o=>({o,n:(d.pts||{})[o.ids.find(i=>G.j[i])]||0})).filter(e=>e.n);
  if(T3())pon3();return `<div class="ltz ${T3()?'t3':''}"><p class="ltpi">${esc(d.q)}</p>${T3()?`<div class="lt3" id="lt3"><p class="lt3q">${esc(d.q)}</p></div>`:''}${panel(d.pan,nu)}<p class="lema">${b?`${esc(b.m||b.e!==undefined?(nom(d.gan)?nom(d.gan)+' resuelve para '+b.n:b.n):b.n+' resuelve')}`:'No la ha resuelto nadie'}</p><div class="ltba">${l.map(({o,n})=>`<span class="${o===b?'va':''}" style="--c:${o.c}">${esc(o.n)}${o.din?` (${o.din})`:''} <b>+${n}</b></span>`).join('')}</div></div>`}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-lt]');if(!b||!mia()||eligiendo||!'jv'.includes(que()))return;A();juzga(b.dataset.lt==='si')});

 /* ---- el panel en 3D, solo en la tele: las casillas giran al salir su letra, y delante, cada uno tras su pulsador ----
    Solo pinta: lee G.d (el panel con «_», nunca la frase) cada cuadro. Si no hay 3D, el panel de siempre (.ltpan) sigue ahí debajo */
 const T3=()=>typeof Escena3D!=='undefined'&&Escena3D.puede(),TOPE3=8,AN=1.02,AL=1.28;
 let m3=null;
 function pon3(){cancelAnimationFrame(pon3.f);pon3.f=requestAnimationFrame(()=>{const d=$('lt3');if(!d||!G||G.juego!=='letras'||!T3())return;
  Escena3D.siFalla(()=>{m3=null;if(G&&G.juego==='letras')pintar()});Escena3D.carga().then(()=>{if(!d.isConnected||G.juego!=='letras')return;
   const l=lista().length<=TOPE3?orden3():[],m=m3=Fiesta.levanta('letras'+G.k+Fiesta.firma(l),()=>crea3(l));Escena3D.pon(d,m.e,m.cam,(t,dt)=>{if(d.isConnected&&G.juego==='letras')cuadro3(m,d,t,dt)})}).catch(()=>{})})}
 const orden3=()=>{const l=lista();if(porEquipos())l.sort((a,b)=>a.e-b.e);return l.map(p=>p.id)};
 const letraT={};/* una textura por letra, con la letra de los títulos */
 function textura(c){if(letraT[c])return letraT[c];const T=Escena3D.T,k=document.createElement('canvas');k.width=128;k.height=160;const g=k.getContext('2d');g.fillStyle='#f7efd9';g.fillRect(0,0,128,160);
  g.fillStyle='#1b120c';g.textAlign='center';g.textBaseline='middle';g.font=`118px ${getComputedStyle(document.body).getPropertyValue('--tit')||'sans-serif'}`;g.fillText(c,64,90);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.fija=1;/* sirve para todas las frases: que no la tire libera() */return letraT[c]=t}
 function crea3(l){
  const A=Fiesta.escena({cielo:0x43305c,suelo:0x6a4630,cerca:60,lejos:140,luz:12,ang:30}),{e,T}=A,C=Cosas3D,q=C.G3(),F=filas(G.d.pan,COLS),nf=F.length,BY=(l.length?1.75:0)+nf*AL/2+.55;/* solo las filas que lleva la frase: casillas más grandes */
  /* el marco del panel, con su fila de bombillas, y el escenario */
  C.pz(q,C.caja(COLS*AN+1.1,nf*AL+1.1,.5),0xc2701f,0,BY,-.35,.05);C.pz(q,C.caja(COLS*AN+.3,nf*AL+.3,.1),0x1b120c,0,BY,-.06,0);
  C.pz(q,C.caja(40,.5,7),0x5a3a26,0,-.25,1.5,.03);C.pz(q,C.caja(40,.12,.3),0xf0b428,0,.04,4.9,0);
  /* las casillas sin letra: verdes y quietas, como en la tele de siempre */
  const cas=[];
  for(let r=0;r<nf;r++){const fi=F[r],x0=fi?Math.floor((COLS-fi.length)/2):0;for(let c=0;c<COLS;c++){const x=(c-(COLS-1)/2)*AN,y=BY+((nf-1)/2-r)*AL,v=fi&&fi[c-x0];
   if(v&&v[1]>=0)cas.push({i:v[1],x,y});else C.pz(q,C.caja(AN*.9,AL*.9,.12),0x4fae62,x,y,.02,0)}}
  e.add(Escena3D.funde(q));
  const tapa=Escena3D.mat(0x38a9b8),canto=Escena3D.mat(0x237984),geo=C.caja(AN*.9,AL*.9,.26);
  cas.forEach(o=>{const m=new T.Mesh(geo,[canto,canto,canto,canto,tapa,new T.MeshBasicMaterial({color:0xffffff})]);m.position.set(o.x,o.y,.1);m.castShadow=true;e.add(m);Object.assign(o,{m,a:0,va:0,en:0,brillo:0})});
  const bom=Array.from({length:34},(_,k)=>{const b=new T.Mesh(C.bola(.13,8),new T.MeshBasicMaterial({color:0xffe08a}));const w=COLS*AN+1.1,h=nf*AL+1.1,p=k/34*2*(w+h);let x,y;if(p<w){x=-w/2+p;y=h/2}else if(p<w+h){x=w/2;y=h/2-(p-w)}else if(p<2*w+h){x=w/2-(p-w-h);y=-h/2}else{x=-w/2;y=-h/2+(p-2*w-h)}b.position.set(x,BY+y,-.05);e.add(b);return b});
  /* cada uno tras su atril, con el pulsador encima */
  const gen=l.map((id,j)=>{const g=Fiesta.gente(id,.7),c=Fiesta.color(G.j[id].c),o=new T.Group(),at=C.G3();C.pz(at,C.caja(1.2,.7,.6),c,0,.35,.55,.04);C.pz(at,C.caja(1.3,.08,.7),0xfff6dc,0,.72,.55,.02);
   const pu=new T.Mesh(new T.SphereGeometry(.22,14,8,0,Math.PI*2,0,Math.PI/2),new T.MeshBasicMaterial({color:0x8a2a1e}));pu.position.set(0,.76,.55);o.add(g.g,Escena3D.funde(at),pu);o.position.set(0,0,1.6);e.add(o);
   const nodos=[];g.g.traverse(x=>nodos.push(x));return{id,q:g.q,o,pu,j,x:null,ges:'quieto'}});
  A.cam.fov=30;return{...A,cas,bom,gen,vis:'',sal:0,nf,BY}}
 function cuadro3(m,d,t0,dt){
  const D=G.d,q=quieto(),t=q?0:t0,w=d.clientWidth||1,h=d.clientHeight||1,cam=m.cam,pan=D.pan||'',gente=m.gen.length>0;
  /* encuadre: el panel entero y, si están, los de delante */
  const ancho=COLS*AN+2.2,arriba=m.BY+m.nf*AL/2+1.05,abajo=gente?-.25:m.BY-m.nf*AL/2-.7,alto=arriba-abajo,cy=(arriba+abajo)/2,tf=Math.tan(cam.fov*Math.PI/360),dist=Math.max(alto/2/tf,ancho/2/(tf*w/h))+.4;
  cam.aspect=w/h;cam.position.set(0,cy+.6,dist+2.4);cam.lookAt(0,cy,0);cam.updateProjectionMatrix();
  /* las que acaban de salir giran una detrás de otra */
  let n=0,nuevas=0;m.cas.forEach(o=>{const v=pan[o.i];if(v&&v!=='_'&&!o.va){o.va=1;o.m.material[5].map=textura(v);o.m.material[5].needsUpdate=true;o.en=t0+(m.ya?n++*.09:0);o.brillo=m.ya?1:0;nuevas++}});if(!m.ya)m.ya=1;if(nuevas)m.sal=t0;
  m.cas.forEach(o=>{const k=o.va?Math.max(0,Math.min(1,(t0-o.en)/.45)):0,e=q?o.va:k<1?1-Math.pow(1-k,3)*Math.cos(k*5):1;o.m.rotation.y=Math.PI*e;o.m.position.z=.1+Math.sin(Math.PI*k)*.5;
   if(o.brillo>0&&k>=1){o.brillo=Math.max(0,o.brillo-dt*.8);}o.m.material[5].color.setRGB(1,1-o.brillo*.18,1-o.brillo*.75)});
  /* las bombillas corren mientras salen letras y se vuelven locas al acabar */
  const fin=G.fase==='reveal',vivo=fin||t0-m.sal<1.2;m.bom.forEach((b,k)=>{const on=q?k%2:vivo?(Math.floor(t*(fin?14:9))+k)%3===0:(Math.floor(t*1.5)+k)%2;b.material.color.setHex(on?0xfff0a8:0x8a5a28)});
  if(!gente)return;
  const fi=[...document.querySelectorAll('#fichas>.fi')],r=d.getBoundingClientRect(),ids=orden3(),N=m.gen.length,anchoV=2*(dist+.8)*tf*w/h,paso=Math.min(2,anchoV/Math.max(1,N)),pts=D.pts||{},mx=Math.max(0,...Object.values(pts));
  m.gen.forEach((g,i)=>{const k=ids.indexOf(g.id),e=N<=6&&fi[k]?fi[k].getBoundingClientRect():null,x=e?((e.left+e.width/2-r.left)/w-.5)*anchoV:(i-(N-1)/2)*paso;g.x=g.x===null||q?x:g.x+(x-g.x)*Math.min(1,dt*8);g.o.position.x=g.x;g.o.scale.setScalar(Math.min(.86,paso/1.6));g.o.visible=!!G.j[g.id]&&k>=0;
   const tu=D.tu===g.id&&'vrj'.includes((D.paso||'')[0]),fu=(D.fu||[]).includes(g.id),ges=fin?(!pts[g.id]?'triste':pts[g.id]===mx?'salta':'quieto'):tu?'salta':fu?'triste':'quieto';g.q.vive(t,ges);
   g.pu.material.color.setHex(tu?(Math.sin(t0*14)>0||q?0xff3a24:0xffb02a):fu?0x3a3030:0x8a2a1e)})}
 /* ================= MÓVIL ================= */
 let Q=null,visto='',cuando=0;/* Q: lo último que se ha tocado y la tele aún no ha contestado */
 const manda1=()=>{Q.t=Date.now();redM.decir({t:'let',id:M.id,k:Q.k,n:Q.n,a:Q.a,v:Q.v,ms:Q.ms})};
 const espero=()=>!!Q&&!!E&&Q.k===E.k&&Q.n===E.d.paso;
 function toco(a,v){if(!E||E.juego!=='letras'||espero())return;if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}Q={k:E.k,n:E.d.paso,a,v,ini:Date.now(),...(a==='pulsa'?{ms:Date.now()-cuando}:{})};vibra(30);manda1();monta()}
 setInterval(()=>{if(!Q||!M||!E)return;if(!espero()||E.fase!=='jugar'){Q=null;return}const t=Date.now();if(t-Q.ini>9000){Q=null;monta();return}if(t-Q.t>1200&&redM&&redM.vivo())manda1()},300);
 const mio=()=>E.d.ba.find(b=>b.ids.includes(M.id)),nm=i=>(E.js.find(p=>p.id===i)||{}).n||'';
 const mini=()=>filas(E.d.pan,COLS).map(l=>`<div>${l.map(([c])=>c===' '?'<i></i>':`<b class="${c==='_'?'tapa':''}">${c==='_'?'':c}</b>`).join('')}</div>`).join('');
 const bote=()=>{const d=E.d,b=mio();return !b||d.rap?'':`${b.m||b.e!==undefined?`Vas con ${esc(b.n)}. Bote`:'Tu bote'}: <b>${b.din}</b>`};
 const cab1=t=>`<div class="pm"><h2>${t}</h2>${tiempo()}</div><p class="ltmq">${esc(E.d.q)}</p><div class="ltmp" id="ltmp">${mini()}</div>`;
 /* con pulsador, en el móvil no hay panel: se mira la tele */
 const cab2=t=>E.d.pul?`<div class="pm"><h2>${t}</h2>${tiempo()}</div><p class="ltmq">${esc(E.d.q)}</p>`:cab1(t);
 /* lo que ve quien juzga. V: la frase descifrada, de qué paso es y si está tapada; pide: cuándo se pidió */
 let V=null,pide=null;const deEste=()=>V&&V.k===E.k&&V.n===E.d.paso;
 async function mira(){if(!redM||!E)return;const n=E.d.paso,k=E.k;pide={k,n,t:Date.now()};try{const pub=await publica();if(redM&&E&&E.k===k&&E.d.paso===n)redM.decir({t:'let',id:M.id,k,n,a:'mira',pub})}catch(e){}}
 async function llega(m){
  if(!M||m.id!==M.id||!E||m.k!==E.k||m.n!==(E.d||{}).paso||!pide||pide.n!==m.n)return;
  try{const x=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:deB(m.iv)},await comun(m.pub),deB(m.c))).trim();pide=null;V={k:m.k,n:m.n,x,ve:1};monta()}catch(e){}}
 function tapa(){if(deEste()){V.ve=!V.ve;monta()}else if(!pide||pide.n!==E.d.paso){if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}mira();monta()}}
 setInterval(()=>{if(pide&&(!E||pide.n!==(E.d||{}).paso||pide.k!==E.k))pide=null;else if(pide&&Date.now()-pide.t>1500)mira()},400);
 /* el panel se pone al día sin repintar: ni se cierra el teclado ni se mueve el botón debajo del dedo */
 function monta(){
  if(!M||!E||E.juego!=='letras'||E.fase!=='jugar')return;if(visto!==E.k+E.d.paso){visto=E.k+E.d.paso;cuando=Date.now()}
  const o=$('ltsol');if(o){const v=deEste()&&V.ve,b=o.querySelector('b'),t=v?V.x:pide?'Un momento…':'Toca para verla';if(b.textContent!==t)b.textContent=t;o.classList.toggle('tapado',!v)}
  monta1()}
 function monta1(){
  const e=$('ltmp');if(!e&&!E.d.pul)return;const h=e?mini():'';if(e&&e.h!==h){e.h=h;e.innerHTML=h}
  const s=espero();document.querySelectorAll('[data-m^=lt]').forEach(b=>b.disabled=s||b.dataset.no==='1'||b.dataset.m==='ltpulsa'&&!E.d.pan.includes('_'));const n=$('ltes');if(n)n.textContent=s?'Enviando…':'';
  const z=$('ltvoz');if(z){const t=M.ltv===E.k+E.d.paso?'Sí, la digo: a todo o nada':'Prefiero decirla en voz alta';if(z.textContent!==t)z.textContent=t}}
 function movil(){
  const d=E.d,q=(d.paso||'p')[0],yo0=d.tu===M.id,b=mio()||{din:0},fir=E.k+d.paso,bt=(m,t,c,no)=>`<button class="btn ${c||'ghost'}" data-m="${m}" data-no="${no?1:0}" ${no?'disabled':''}>${t}</button>`,env1='<p class="yendo" id="ltes" role="status"></p>';
  if(q==='a'&&yo0){
   const max=d.ba.filter(o=>o.ids.length).length>2?2:3,no=!d.qc||d.ti>=max;
   return[`${cab1('¡Te toca!')}<p class="ltmb">${d.msg?esc(d.msg)+'<br>':''}${bote()}</p>${no?`<p class="note">${d.qc?'Ya has girado '+max+' veces. ':'No quedan consonantes. '}¿La sabes?</p>`:bt('ltgira',d.ti?'Girar otra vez':'¡Girar!','big red')}${bt('ltsolve','Resolver',no?'big red':'')}<div class="ltvo"><span>Vocal, ${VOCAL}:</span>${[...VOC].map(v=>`<button data-m="ltvocal" data-id="${v}" data-no="${d.us.includes(v)||b.din<VOCAL?1:0}" ${d.us.includes(v)||b.din<VOCAL?'disabled':''}>${v}</button>`).join('')}</div>${bt('ltpasa','Pasar el turno')}${env1}`,'ltaa'+fir]}
  if(q==='l'&&yo0)return[`${cab1(d.val==='x2'?'Doble: una consonante':'Por '+d.val+', una consonante')}<div class="ltco">${[...CONS].map(v=>`<button data-m="ltletra" data-id="${v}" data-no="${d.us.includes(v)?1:0}" ${d.us.includes(v)?'disabled':''}>${v}</button>`).join('')}</div>${env1}`,'ltll'+fir];
  if(q==='r'&&yo0){
   if(bor.lp!==d.paso){bor.lp=d.paso;bor.v=''}
   return[`${cab1('¿Qué pone?')}<input id="txt" class="tin" maxlength="80" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="La frase entera" placeholder="La frase entera" value="${esc(bor.v||'')}"><p class="fallo" id="mverr" role="alert"></p><button class="btn big red" id="envia" data-m="ltdice" data-no="0">¡Es esto!</button>${E.sa?'<p class="note">Dan igual las tildes, las mayúsculas y alguna errata.</p>':'<button class="btn ghost" id="ltvoz" data-m="ltvoz" data-no="0">Prefiero decirla en voz alta</button><p class="note">Dan igual las tildes. En voz alta sale la frase: si no era, se acaba la ronda.</p>'}${d.car?bt('ltdeja','No la sé'):d.vol?'':bt('ltdeja','Volver')}${env1}`,'ltrr'+fir]}
  if(q==='j'){
   if(d.jz===M.id)return[`${cab1('¿Ha dicho esto?')}<p>${esc(nm(d.tu))} acaba de decirla en voz alta.</p>${bt('ltsi','Sí, es esa','big red')}${bt('ltno','No era esa')}${env1}`,'ltjj'+fir];
   return[`${cab1(yo0?'¡Dila bien alto!':'¿La ha dicho bien?')}<p>${d.jz?esc(nm(d.jz))+' lo confirma en su móvil.':'Marcadlo en la tele.'}</p>`,'ltjw'+fir]}
  if(q==='v'){
   const n=esc(nm(d.tu));
   if(d.jz===M.id)return[`${cab2(d.tarde?'¡Tiempo!':`La dice ${n}`)}<p>¿Ha dicho la frase?</p>${bt('ltsi','Sí, es esa','big red')}${bt('ltno','No es esa','big')}<button class="secreto tapado ltsol" id="ltsol" data-m="ltver"><span>La frase. Que nadie mire</span><b>Toca para verla</b></button><p class="note">${d.mir.includes(M.id)?'Ya la has visto: en esta frase no pulsas.':d.fu.includes(M.id)?'Solo la ves tú.':'Si la miras, ya no puedes pulsar en esta frase.'}</p>${env1}`,'ltvj'+fir+(d.tarde||0)+d.mir.length];
   return[`${cab2(yo0?d.tarde?'¡Tiempo!':'¡Dila en voz alta!':d.tarde?'¡Tiempo!':`La dice ${n}`)}<p>${yo0?d.tarde?'A ver qué dicen.':'Tienes 5 segundos.':'Si falla, hay rebote.'}</p><p class="note">${d.jz?esc(nm(d.jz))+' dice si es esa.':'Marcadlo en la tele.'}</p>`,'ltvw'+fir+(d.tarde||0)]}
  if(q==='c'){
   if(d.fu.includes(M.id))return[`${cab2((d.mir||[]).includes(M.id)?'Has visto la frase':'Ya lo has intentado'.replace(/^Ya lo has/,d.pul&&b.ids&&b.ids.length>1?'Ya lo habéis':'Ya lo has'))}${espera('','Ahora, a ver si la sacan los demás.',4)}`,'ltcf'+fir];
   if(d.pul)return[`${cab2('¿La sabes?')}<button class="ltsz" data-m="ltpulsa" data-no="0">¡La sé!</button><p class="note">${E.sa?'Pulsa y escríbela.':'Pulsa y dila en voz alta: 5 segundos.'} Si fallas, ya no pulsas en esta frase.</p>${env1}`,'ltcc'+fir];
   return[`${cab1('¿La sabes?')}<button class="ltsz" data-m="ltpulsa" data-no="0">¡La sé!</button><p class="note">Solo hay un intento por frase.</p>${env1}`,'ltcc'+fir]}
  const t=q==='p'?esc(d.msg):q==='g'?yo0?'¡Girando!':`Gira ${esc(nm(d.tu))}`:q==='r'?`${esc(nm(d.tu))} va a resolver`:`Le toca a ${esc(nm(d.tu))}`,nuestro=!yo0&&d.tu&&b.ids&&b.ids.length>1&&b.ids.includes(d.tu);
  if(d.pul)return[`${cab2(t)}<p>Mira la tele.</p>`,'ltww'+fir];
  return[`${cab1(t)}<p class="ltmb">${bote()}</p><p>${nuestro?'Es de los tuyos: ¡échale una mano!':q==='g'?'Mira la tele.':'Ve pensando la frase.'}</p>`,'ltww'+fir]}
 const ya=(f,ms)=>b=>{if(Date.now()-cuando>(ms||450))f(b)};/* la pantalla acaba de cambiar: ese toque era para la anterior */
 Object.assign(ACM,{ltpulsa:()=>toco('pulsa'),ltgira:ya(()=>toco('gira')),ltsolve:ya(()=>toco('resuelve')),ltpasa:ya(()=>toco('pasa')),ltvocal:ya(b=>toco('vocal',b.dataset.id)),ltletra:ya(b=>toco('letra',b.dataset.id)),
  ltdice:ya(()=>{const v=$('txt').value.trim();if(!v){mvFalla('Escribe la frase.',$('txt'));return}toco('dice',v)}),ltdeja:ya(()=>toco('deja')),
  ltvoz:ya(()=>{if(M.ltv===E.k+E.d.paso)toco('voz');else{M.ltv=E.k+E.d.paso;monta()}}),ltsi:ya(()=>toco('si'),800),ltno:ya(()=>toco('no'),800),ltver:ya(tapa,800)});
 /* a la carrera cuenta el momento de apoyar el dedo, no el de levantarlo */
 document.addEventListener('pointerdown',e=>{const b=M&&e.target.closest&&e.target.closest('[data-m=ltpulsa]');if(b&&!b.disabled)toco('pulsa')});

 const PASOS=q=>[`Quien tenga el turno gira el rodillo en su móvil y elige una consonante. ${q}`,'Las letras que salgan suman al bote. Cada vocal cuesta 50. El carbón lo deja a cero.','Resolver da de 3 a 7 turrones: 3, y uno más por cada 150 del bote. Con bote y sin resolver, 1.','Las rondas pares van a la carrera: las letras salen solas y resuelve quien pulse antes. De 3 a 7: más cuantas menos se vean.'];
 const PASOSP=q=>['Hay una frase tapada. Las letras salen solas, poco a poco.',sinArb()?'¿La sabes? Pulsa en tu móvil y escríbela. Dan igual las tildes y alguna errata: corrige la tele.':'¿La sabes? Pulsa en tu móvil y dila en voz alta: tienes 5 segundos. Quien administra dice si es esa.',`Si no era, rebote: ${q} y siguen saliendo letras.`,'Acertar da de 3 a 7 turrones: más cuantas menos letras se vean.'];
 JUEGOS.push({id:'letras',min:2,seg:100,mas:15,name:'El panel de letras',wl:['El panel','de letras'],color:'#1f6f78',grupo:'movil',que:'Las letras salen solas: pulsa y di la frase',tono:['risa'],
  rondas:()=>conRodillo()?Isla.va()?1:2:3,
  get pasos(){return typeof G!=='undefined'&&conRodillo()?PASOS('Si sois 5 o más, vais por bandos y cobráis todos.'):PASOSP('ya no pulsas en esa frase')},get eqp(){return conRodillo()?PASOS('Cobra todo el equipo.'):PASOSP('vuestro equipo ya no pulsa en esa frase')}});
 DIB.letras=()=>{const c=(x,y,l,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-23" y="-28" width="46" height="56" rx="5" fill="${l?'#f9f1dc':'#1f6f78'}"/>${l?`<text y="16" text-anchor="middle" font-size="44" font-family="Chango,sans-serif" fill="#c8281c" stroke="none">${l}</text>`:'<path d="M-9-8 9 10M9-8-9 10" stroke="#f0b428" stroke-width="6"/>'}</g>`;return dibu(`<path d="M12 40h176v128H12Z" fill="#8f4a12"/>${c(46,74,'P',-4)}${c(100,72,'',2)}${c(154,75,'V',5)}${c(46,134,'',3)}${c(100,136,'Ñ',-3)}${c(154,133,'',-2)}<path d="M40 168v20M160 168v20" stroke-width="8"/>`)};
 /* lo que admite el mando de la tele (mando.js) */
 JUEGOS.at(-1).mando={contestan:()=>[],bandos:()=>G.d.ba&&G.d.ba.filter(b=>b.ids.length).map(b=>({n:(b.m?'los ':'')+b.n,c:b.c,ids:b.ids})),
  turno:()=>mia()?[{k:'tu',t:'Le toca a',va:que()==='c'?'':G.d.tu,l:G.d.ba.flatMap(b=>b.ids).filter(i=>G.j[i]).map(i=>[i,nom(i)])}]:[],
  /* si ya van a la carrera, tener el turno es poder resolver */
  pon:(k,i)=>{const d=G.d,b=bandoDe(i);if(b<0)return false;d.msg='';d.nu=[];if(d.car){d.b=b;d.tu=i;responde()}else toca(b,i)},
  mas:()=>{const d=G.d,q=que(),n=d&&d.tu&&nom(d.tu);if(!mia()||!n||q==='c'||q==='g')return[];
   return[...(q==='a'||q==='l'?[{t:`Que ${n} resuelva ya`,f:resuelve}]:[]),{t:`Lo ha acertado ${n}`,f:()=>{d.gan=d.tu;fin(d.b,'Resuelve')}},...(q==='r'||q==='j'||q==='v'?[{t:'No era esa',f:()=>q!=='r'?juzga(false):falla('')}]:[])]}};
 return{respuesta:()=>mia()&&tapadas().length?{r:G.let.f,o:''}:null,FRASES:MAZO,llana,frase,vale,premio,premioR,ROD,plantea,oye,vence,seguir,pasar,pronto,cierra,quita,cambiaId,tele,resultado,movil,monta,llega}})();
