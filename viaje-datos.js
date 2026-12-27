/* El viaje: lo que hay para conseguir. El número de cada cosa se guarda en los móviles: añadir siempre por el final, nunca reordenar */
const VIAJE={
dibujos:false,/* true cuando estén en img/viaje: c0…c23 los cromos y r0…r11 la maleta */
/* [nombre, pista] */
cromos:[
['Basílica del Pilar','La de las cúpulas de colores'],['La Seo','La otra catedral, con un muro que parece un mosaico'],['La Aljafería','Un palacio con foso'],['Puente de Piedra','El más antiguo sobre el Ebro'],
['León del puente','Hay cuatro, muy serios'],['César Augusto','El romano que dio nombre a la ciudad'],['El tranvía','Vale verlo pasar'],['Torre del Agua','Con forma de gota'],
['Goya','Una estatua, un cuadro o un cartel suyo'],['El caballito','De bronce, cerca de la Lonja'],['Murallas romanas','Junto al mercado'],['Fuente de la Hispanidad','Una cascada en la plaza del Pilar'],
['Tapa en el Tubo','Las calles estrechas de las tapas'],['Adoquín','El caramelo gigante'],['Frutas de Aragón','Con chocolate por fuera'],['Ternasco','En el plato o en una carta'],
['Borraja','Una verdura con pelillos'],['Cachirulo','El pañuelo de cuadros'],['Una jota','Oída, cantada o bailada'],['El cierzo','Alguien despeinado por el viento'],
['Cinta de la Virgen','En una muñeca, un coche o una tienda'],['Belén o árbol','De los grandes, en la calle'],['Migas','Con uvas, mejor'],['Un maño auténtico','Alguien que te diga «maño», «maña» o «-ico»']],
/* al llegar a tantos puntos */
maleta:[[20,'Postal arrugada'],[45,'Imán de nevera'],[75,'Llavero del león'],[110,'Castañuelas'],[150,'Taza del cuñado'],[200,'Bola con cierzo'],[250,'Abanico'],[310,'Botijo'],[380,'Bandurria'],[450,'Chistera de Goya'],[530,'León de bronce'],[620,'Corona del cierzo']],
bingo:['Un camión rojo','Un rebaño','Molinos de viento','Un castillo','Un tren','Una caravana','Un perro en un coche','Un tractor','Un puente','Un túnel','Un coche amarillo','Una gasolinera','Un río','Una moto','Un toro de Osborne','Un campanario','Una grúa','Un autobús','Un cartel de «Zaragoza»','Una matrícula de otro país','Una señal de animales','Un coche con esquís o bici','Alguien dormido','Una nube con forma de algo','Un avión','Placas solares','Un pájaro enorme','Un coche de policía','Una ambulancia','Un camión de comida','Un pueblo en un cerro','Un campo de fútbol','Una rotonda con escultura','Alguien cantando','Un gorro de Papá Noel','Niebla o nieve','Una furgoneta blanca','Una matrícula con dos números iguales','Un hotel','Alguien que pide parar'],
misiones:['Consigue que alguien diga «¡qué frío!» tres veces.','Convence a alguien de que haga una foto a una farola.','Consigue que tres personas saluden a un desconocido.','Haz que alguien te compre o te dé algo de comer.','Consigue que dos personas canten la misma canción.','Cuela la palabra «adoquín» en tres conversaciones distintas.','Consigue que alguien pose como una estatua.','Haz que alguien cuente una anécdota de otro viaje.','Consigue que alguien imite el viento.','Inventa un dato falso de Zaragoza y que alguien se lo crea. Luego confiesa.','Consigue que alguien baile en la calle.','Haz que tres personas te choquen la mano.','Consigue que alguien pregunte «¿falta mucho?».','Di «esto lo hacía yo mejor» cinco veces sin que nadie se ría.','Consigue salir en la foto de otra persona haciendo el tonto.','Haz que alguien te lleve la mochila o la chaqueta un rato.','Consigue que todos miren al cielo a la vez.','Consigue que alguien diga «maño» o «maña».','Haz una foto de grupo en la que nadie mire a la cámara.','Consigue que alguien pida perdón a una estatua.','Haz que dos personas discutan por dónde se va.','Consigue que alguien te enseñe una foto suya de pequeño.','Habla un minuto entero con acento maño.','Consigue que alguien cuente los escalones en voz alta.','Regala un piropo a cuatro personas distintas.','Consigue que alguien haga de guía turístico un minuto.','Haz que alguien pruebe algo que nunca ha comido.','Consigue que alguien diga «eso en mi pueblo es más barato».','Ponle nombre a una paloma y preséntasela a alguien.','Consigue que tres personas anden en fila detrás de ti.','Haz que alguien se ponga tu gorro, tu bufanda o tus gafas.','Consigue que alguien te cuente un chiste malo.','Termina tres frases de otra persona.','Consigue que alguien ruja como un león del puente.','Haz que alguien te dé las gracias tres veces.','Consigue un selfi con cuatro personas del viaje.'],
/* la primera respuesta es la buena; en pantalla salen mezcladas */
preguntas:[
['¿Qué río pasa junto a la Basílica del Pilar?','El Ebro','El Tajo','El Duero'],['¿Cómo llamaban los romanos a Zaragoza?','Caesaraugusta','Tarraco','Valentia'],['¿Cómo se llama el viento famoso de Zaragoza?','Cierzo','Levante','Siroco'],['¿Qué es un adoquín de los que se comen?','Un caramelo','Un queso','Un pan'],['¿Dónde nació Goya?','En Fuendetodos','En Teruel','En Huesca'],
['¿Qué se baila en Aragón?','La jota','La sardana','La muñeira'],['¿Qué animales vigilan el Puente de Piedra?','Leones','Toros','Águilas'],['¿Qué emperador dio nombre a la ciudad?','Augusto','Trajano','Nerón'],['¿Qué hay colgado en una pared de la Basílica del Pilar?','Dos bombas','Dos barcos','Dos cañones'],['¿Qué es un cachirulo?','Un pañuelo','Un pastel','Un sombrero de copa'],
['¿En qué año fue la Expo de Zaragoza?','2008','1992','2015'],['¿De qué trataba la Expo de Zaragoza?','Del agua','Del espacio','De los coches'],['¿Quién es el patrón de Zaragoza?','San Valero','San Fermín','San Isidro'],['¿Qué se come por San Valero?','Roscón','Torrijas','Gazpacho'],['¿Qué es el ternasco?','Cordero joven','Un pez del Ebro','Un tipo de queso'],
['¿Cuántas provincias tiene Aragón?','Tres','Dos','Cinco'],['¿En qué mes son las Fiestas del Pilar?','Octubre','Julio','Marzo'],['¿Por qué es famosa Agustina de Aragón?','Por disparar un cañón','Por escribir jotas','Por construir el Pilar'],['¿Contra quién luchó Zaragoza en los Sitios?','Contra las tropas de Napoleón','Contra los romanos','Contra los vikingos'],['¿Cómo se llama la zona de tapas más famosa?','El Tubo','El Embudo','La Tubería'],
['¿Qué cuadro es de Goya?','La maja vestida','Las meninas','El Guernica'],['¿Qué le pasó a Goya de mayor?','Se quedó sordo','Se quedó calvo de un susto','Se hizo marinero'],['¿Qué hay hoy en la Aljafería?','Las Cortes de Aragón','Un hotel','Una estación'],['¿Qué era la Aljafería al principio?','Un palacio musulmán','Un teatro romano','Una fábrica'],['¿Cuántas catedrales tiene Zaragoza?','Dos','Una','Cuatro'],
['¿Contra qué equipo marcó Nayim su golazo?','El Arsenal','El Milan','El Chelsea'],['¿Qué título ganó el Zaragoza con el gol de Nayim?','La Recopa','La Champions','El Mundial'],['¿En qué ciudad fue la final del gol de Nayim?','París','Londres','Roma'],['¿Qué es la borraja?','Una verdura','Un baile','Una nube baja'],['¿Cómo dicen «bonito» en Aragón?','Bonico','Bonitiño','Bonitet'],
['¿Dónde está subida la Virgen del Pilar?','En una columna','En un caballo','En una barca'],['¿Qué le cambian casi todos los días a la Virgen del Pilar?','El manto','La silla','El nombre'],['¿Qué llevan por fuera las frutas de Aragón?','Chocolate','Sal','Queso'],['¿A qué mar llega el Ebro?','Al Mediterráneo','Al Cantábrico','Al mar Rojo'],['¿Qué dos ríos se juntan con el Ebro en Zaragoza?','El Gállego y el Huerva','El Sil y el Miño','El Turia y el Júcar'],
['¿Qué ciudad aragonesa es famosa por sus Amantes?','Teruel','Huesca','Jaca'],['¿De qué colores suele ser el cachirulo?','Rojo y negro','Verde y blanco','Azul y rosa'],['¿Qué forma tiene la Torre del Agua vista desde arriba?','Una gota','Una estrella','Un pez'],['¿Qué suele llevar escrito el papel de un adoquín?','Una jota','Un chiste','Una receta'],['¿Qué día es el Pilar?','El 12 de octubre','El 7 de julio','El 19 de marzo']],
palabras:['frío','foto','comer','móvil','bonito','hotel','coche','baño','cansado','Pilar','bocadillo','mapa'],
};
/* ---- las reglas, sin pantalla: se prueban en pruebas/viaje-reglas.cjs ----
   Una persona es su número de NOMBRES. Todo lo que pasa es un apunte {i,k,x,t,d} y solo se añade; así dos móviles
   que han estado sin cobertura se juntan sin perder nada. k: cr cromo · bi casilla · mi misión cumplida · mf misión pillada (x, por quién)
   · pr pregunta · pa ha dicho la palabra (x, quién) · no «¡mentira!» (x, qué apunte) · un deshacer (x, qué apunte) */
const Reglas=(()=>{
 const P={cromo:10,primero:5,casilla:2,linea:5,lleno:10,mision:15,pilla:5,pregunta:4,palabra:3,dicha:-2},LIN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],POR=5,TOPE=5,TOPEQUIEN=2;
 /* el día cambia a las cinco de la mañana, hora del móvil */
 const dia=(t=Date.now())=>{const f=new Date(t-5*36e5);return Math.floor(Date.UTC(f.getFullYear(),f.getMonth(),f.getDate())/864e5)};
 const mezcla=(s,n)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);const l=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=Math.imul(h^h>>>15,2246822507)+i|0;const j=(h>>>0)%(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
 const mision=(p,d)=>(p+d*11)%VIAJE.misiones.length;
 const delDia=d=>{const n=VIAJE.preguntas.length/POR;return[...Array(POR).keys()].map(i=>d%n*POR+i)};
 const palabra=d=>VIAJE.palabras[d%VIAJE.palabras.length];
 const carton=(cod,p,c)=>mezcla(cod+'-'+p+'-'+c,VIAJE.bingo.length).slice(0,9);
 const K={cr:x=>x>=0&&x<VIAJE.cromos.length,bi:x=>/^\d{1,2}-[0-8]$/.test(x),mi:x=>x===0,mf:x=>x>=0&&x<99,pr:x=>/^\d{1,2}-[012]$/.test(x)&&+x.split('-')[0]<VIAJE.preguntas.length,pa:x=>x>=0&&x<99,no:x=>/^[0-9a-f]{12}$/.test(x),un:x=>/^[0-9a-f]{12}$/.test(x)};
 const vale=e=>!!e&&/^[0-9a-f]{12}$/.test(e.i)&&Object.hasOwn(K,e.k)&&(typeof e.x==='number'?Number.isInteger(e.x)&&!'bi pr no un'.includes(e.k):typeof e.x==='string'&&'bi pr no un'.includes(e.k))&&K[e.k](e.x)&&Number.isFinite(e.t)&&Number.isInteger(e.d);
 /* todo = {persona:{id:apunte}} → puntos y lo que tiene cada uno */
 function cuenta(todo){
  const g={},ap=[],quita=new Set(),dudas={};
  for(const p in todo){g[p]={p:+p,pts:0,cr:{},bi:{},mi:{},pr:{},buenas:0,pilla:0,dicha:0};const suyos=todo[p];
   for(const e of Object.values(suyos)){if(e.k==='un'){if(suyos[e.x])quita.add(e.x)}else if(e.k==='no'){if(!suyos[e.x]&&!Object.values(suyos).some(u=>u.k==='un'&&u.x===e.i))(dudas[e.x]=dudas[e.x]||new Set).add(+p)}else ap.push({...e,p:+p})}}
  /* se retira con dos que digan «¡mentira!»; si solo son dos en el viaje, con uno */
  const hacen=Math.max(1,Math.min(2,Object.keys(todo).length-1));
  ap.sort((a,b)=>a.t-b.t||(a.i<b.i?-1:1));const primero={},tope={},noticias=[];
  for(const e of ap){
   if(quita.has(e.i))continue;const y=g[e.p],n=dudas[e.i]?[...dudas[e.i]]:[],fuera=n.length>=hacen&&'cr mi pa'.includes(e.k);let pts=0,cuentaNoticia=true;
   if(e.k==='cr'){if(e.x in y.cr)continue;if(!fuera){y.cr[e.x]=e.i;pts=P.cromo;if(!(e.x in primero)){primero[e.x]=e.p;pts+=P.primero;e.pri=true}}}
   else if(e.k==='bi'){const[c,k]=e.x.split('-').map(Number);if(c>9)continue;const s=y.bi[c]=y.bi[c]||{};if(k in s)continue;const an=LIN.filter(l=>l.every(q=>q in s)).length;s[k]=e.i;const li=LIN.filter(l=>l.every(q=>q in s)).length-an,ll=Object.keys(s).length===9;pts=P.casilla+li*P.linea+(ll?P.lleno:0);e.li=li;e.ll=ll;cuentaNoticia=li>0||ll}
   else if(e.k==='mi'||e.k==='mf'){if(e.d in y.mi)continue;if(!fuera){y.mi[e.d]=e;if(e.k==='mi')pts=P.mision;else if(e.x!==e.p&&g[e.x])g[e.x].pts+=P.pilla}}
   else if(e.k==='pr'){const[q,r]=e.x.split('-').map(Number);if(q in y.pr)continue;y.pr[q]=r;if(r===0){pts=P.pregunta;y.buenas++}cuentaNoticia=false}
   else if(e.k==='pa'){if(e.x===e.p||!g[e.x])continue;if(!fuera){const a=e.p+'/'+e.d,b=a+'/'+e.x;if((tope[a]||0)>=TOPE||(tope[b]||0)>=TOPEQUIEN)continue;tope[a]=(tope[a]||0)+1;tope[b]=(tope[b]||0)+1;pts=P.palabra;y.pilla++;g[e.x].pts+=P.dicha;g[e.x].dicha++}}
   y.pts+=pts;if(cuentaNoticia)noticias.push({...e,pts,no:n,fuera});
  }
  for(const p in g){g[p].pts=Math.max(0,g[p].pts);g[p].ma=VIAJE.maleta.filter(m=>m[0]<=g[p].pts).length}
  const orden=Object.values(g).sort((a,b)=>b.pts-a.pts||a.p-b.p);orden.forEach((y,i)=>y.pos=i&&orden[i-1].pts===y.pts?orden[i-1].pos:i+1);
  return{g,orden,primero,noticias:noticias.reverse(),hacen}}
 return{P,LIN,TOPE,TOPEQUIEN,dia,mezcla,mision,delDia,palabra,carton,vale,cuenta}})();
if(typeof module!=='undefined')module.exports={VIAJE,Reglas};
