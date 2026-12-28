/* ================= EL VIAJE: las cuentas =================
   Zaragoza, del 27 al 29 de diciembre de 2026, siete personas y un móvil cada una. Sin pantalla: se prueba con node.
   Todo lo que pasa es un apunte {i,k,x,t} dentro del buzón de quien lo hace; solo se añade, nunca se cambia, y así dos móviles
   que han estado sin cobertura se juntan sin perder nada. Con los mismos apuntes, todos los móviles sacan las mismas cuentas:
   por eso aquí no hay azar de verdad (se usa mezcla/sorteo, con semilla) ni se mira la hora (llega en `ahora`).
   Cada juego va en su archivo y se apunta con Viaje.juego({...}). Cómo se hace uno: docs/viaje.md; el ejemplo, viaje-album.js */
const Viaje=(()=>{
 /* números de NOMBRES (comun.js): Liam, Joel, Aileen, Gerardo, Elena, Carmen, Blanca */
 const GENTE=[2,3,4,5,6,22,23],DIAS=['2026-12-27','2026-12-28','2026-12-29'],JUEGOS=[],MALETA=[[25,'Postal arrugada'],[50,'Imán de nevera'],[80,'Llavero del león'],[115,'Castañuelas'],[155,'Taza del cuñado'],[200,'Bola con cierzo'],[250,'Abanico'],[310,'Botijo'],[380,'Chistera de Goya'],[460,'Corona del cierzo']];
 const DUDAN=2,GALA=10,SALIDA=10,MIENTE=1;/* MIENTE: lo que pierde quien apunta algo que no es verdad *//* SALIDA: con lo que empieza cada uno, para poder maldecir desde el primer día */
 /* el día cambia a las cinco de la mañana, hora de Zaragoza. Día 0, el 27. Antes del 27 también es 0 y después del 29 es 2 */
 const CERO=Date.UTC(2026,11,27,4),dia=t=>Math.max(0,Math.min(DIAS.length-1,Math.floor((t-CERO)/864e5))),finDe=d=>d>=DIAS.length-1?Infinity:CERO+(d+1)*864e5;
 const semilla=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507)+0x6d2b79f5|0;let x=h^h>>>13;x=Math.imul(x,3266489909);return((x^x>>>16)>>>0)/4294967296}};
 const sorteo=(s,n)=>Math.floor(semilla(s)()*n);
 const mezcla=(s,l)=>{const r=semilla(s);l=typeof l==='number'?[...Array(l).keys()]:[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const ID=/^[0-9a-f]{12}$/,NUCLEO={hola:x=>x===0,no:x=>ID.test(x),un:x=>ID.test(x),gala:x=>Number.isInteger(x)&&x>=0&&x<DIAS.length};
 const juego=j=>{if(JUEGOS.some(o=>o.id===j.id))throw Error('juego repetido: '+j.id);JUEGOS.push(j);JUEGOS.sort((a,b)=>(a.orden||9)-(b.orden||9))};
 const parte=k=>{const n=k.indexOf('.');return[k.slice(0,n),k.slice(n+1)]},deJuego=id=>JUEGOS.find(j=>j.id===id);
 /* ¿es un apunte bien hecho? Los que llegan de fuera se miran antes de guardarlos. Los de un juego que aquí no existe se guardan sin contarlos */
 function vale(e){try{
  if(!e||!ID.test(e.i)||typeof e.k!=='string'||!/^[a-z]{1,8}\.[a-z]{1,8}$/.test(e.k)||!Number.isFinite(e.t)||JSON.stringify(e.x).length>600)return false;
  const[g,k]=parte(e.k);if(g==='n')return Object.hasOwn(NUCLEO,k)&&NUCLEO[k](e.x);const j=deJuego(g);return !j||Object.hasOwn(j.tipos,k)&&!!j.tipos[k].vale(e.x)}catch(x){return false}}

 /* todo = {persona:{id:apunte}} */
 function cuenta(todo,cod,ahora){
  const ap=[],quita=new Set(),dudas={},gente=GENTE.filter(p=>todo[p]);
  for(const p of gente){const suyos=todo[p],l=Object.values(suyos);
   for(const e of l)if(e.k==='n.un'&&suyos[e.x])quita.add(e.x);
   for(const e of l){if(e.k==='n.no'){if(!suyos[e.x]&&!quita.has(e.i))(dudas[e.x]=dudas[e.x]||new Set).add(p)}else if(e.k!=='n.un'&&vale(e))ap.push({...e,p})}}
  ap.sort((a,b)=>a.t-b.t||(a.i<b.i?-1:1));
  const c={cod,ahora,gente,GENTE,pts:{},hoy:{},total:{},est:{},noticias:[],galas:{},d:0,cerrados:0,resumen:[],
   /* suma puntos (o los resta). Nadie baja de cero: devuelve lo que de verdad ha cambiado. `que` sale en la Gala */
   suma(p,n,que=''){if(!(p in c.pts))return 0;const v=Math.max(-c.pts[p],Math.round(n));c.pts[p]+=v;c.hoy[p]+=v;if(v)c.movs.push({p,n:v,que,j:c.jugando});return v},
   movs:[],jugando:'',
   /* e: apunte. html ya escapado. secreta: no sale hasta la Gala de ese día */
   noticia(e,html,mas={}){c.noticias.push({i:e.i,p:e.p,t:e.t,k:e.k,html,d:c.d,pts:0,no:[],duda:false,...mas})}};
  for(const p of GENTE){c.pts[p]=yo.SALIDA;c.hoy[p]=0;c.total[p]=0}
  for(const j of JUEGOS)c.est[j.id]=j.nuevo?j.nuevo(c):{};
  const cada=(f,...a)=>JUEGOS.map(j=>{c.jugando=j.id;const r=j[f]?j[f](c.est[j.id],c,...a):undefined;c.jugando='';return r});
  const abre=d=>{c.d=d;c.movs=[];for(const p of GENTE)c.hoy[p]=0;cada('abre',d)};
  /* cierra el día: cada juego salda lo suyo y se corona al Cuñado del Día. Pasa en la Gala o, si no la hacen, a las cinco */
  const cierra=(t,quien)=>{const d=c.d;cada('cierra',d,t);const m=Math.max(0,...gente.map(p=>c.hoy[p])),reyes=m>0?gente.filter(p=>c.hoy[p]===m):[],doble={};
   const antes={...c.hoy};
   /* el último día vale doble: lo ganado hoy se vuelve a sumar aquí. No se dobla cada apunte porque así tampoco se doblan los pagos ni lo que se devuelve */
   if(d===DIAS.length-1)for(const p of gente)if(antes[p]>0)doble[p]=c.suma(p,antes[p],'Último día');
   reyes.forEach(p=>c.suma(p,GALA,'Cuñado del Día'));c.resumen[d]={d,t,quien,reyes,hoy:antes,doble,pts:{...c.pts},movs:c.movs,escenas:cada('escenas',d).flatMap((l,i)=>(l||[]).map(s=>({...s,j:JUEGOS[i].id})))};c.cerrados=d+1};
  const avanza=t=>{while(c.cerrados<DIAS.length&&t>=finDe(c.d)){if(c.cerrados===c.d)cierra(finDe(c.d),null);abre(c.d+1)}};
  abre(0);
  for(const e of ap){
   avanza(e.t);const[g,k]=parte(e.k);if(quita.has(e.i)&&(g!=='n'&&(deJuego(g)?.tipos[k]||{}).quita)){const j=deJuego(g);/* el juego puede recordar lo que se quitó */if(j.quitado&&c.cerrados<DIAS.length)j.quitado(c.est[g],e);continue}
   if(g==='n'){if(k==='gala'&&e.x===c.d&&c.cerrados===c.d&&gente.length>1){cierra(e.t,e.p);if(c.d<DIAS.length-1)abre(c.d+1)}continue}
   const j=deJuego(g);if(!j||c.cerrados>=DIAS.length)continue;const T=j.tipos[k],no=[...dudas[e.i]||[]],fuera=!!T.duda&&no.length>=DUDAN,n=c.noticias.length;
   /* anulado por «¡Mentira!»: no llega al juego, solo sale tachado */
   c.jugando=g;const antes=c.pts[e.p];if(!fuera)T.pasa(c.est[g],e,c);else{if(T.dice)c.noticia(e,T.dice(e,c));c.suma(e.p,-yo.MIENTE,'Por mentir')}c.jugando='';
   for(const x of c.noticias.slice(n)){x.no=no;x.duda=!!T.duda;x.quita=!!T.quita;x.fuera=fuera;x.pts=x.pts||c.pts[e.p]-antes}}
  avanza(ahora);
  /* foto de cómo está todo ahora, para pintar */
  const orden=gente.map(p=>({p,pts:c.pts[p],ma:MALETA.filter(m=>m[0]<=c.pts[p]).length})).sort((a,b)=>b.pts-a.pts||a.p-b.p);orden.forEach((y,i)=>y.pos=i&&orden[i-1].pts===y.pts?orden[i-1].pos:i+1);
  c.orden=orden;c.fin=c.cerrados>=DIAS.length;
  c.publicas=c.noticias.filter(x=>!x.secreta||x.d<c.cerrados).reverse();return c}
 const yo={GENTE,DIAS,JUEGOS,MALETA,DUDAN,GALA,SALIDA,MIENTE,dia,finDe,semilla,sorteo,mezcla,juego,vale,cuenta,deJuego};return yo})();
if(typeof module!=='undefined'){module.exports=Viaje;globalThis.Viaje=Viaje}
