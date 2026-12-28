/* ================= EL PARTIDO DE PÁDEL, EN CUENTAS =================
   Sin pantalla ni red (pruebas/padel.cjs). `d` es el partido entero y es lo que la tele guarda y manda: si se recarga, sigue por donde iba.
   La tele llama a tic(d, t, gs, o) muchas veces por segundo; t es la hora del partido en milisegundos. gs son los raquetazos que han ido llegando:
   {id, ms: cuándo lo dio según su móvil, g: 1 desde la derecha, 0 desde la izquierda, null de arriba abajo, f: grados por segundo en el pico}.
   Un golpe se juzga por la hora que marca el móvil y no por cuándo llega el mensaje, y la bola siguiente sale cuando la tele se entera: así el retraso de la red no
   le quita tiempo a nadie. De los raquetazos de cada bola vale el mejor: cargar el brazo hacia atrás no estropea el golpe.
   El campo: x de -5 a 5 (izquierda y derecha de la pantalla), z de 9 (el fondo de cerca, bando 0) a -9 (el fondo de lejos, bando 1). La red, en 0. */
const PadelMotor=(()=>{
 const VENT=[130,250,400],TARDE=900,RED=850,/* lo que se espera un mensaje */ESPERA=[330,800],/* con un golpe regular, o del lado que no es, por si detrás viene el bueno */
  FUERTE=620,FLOJO=340,REMATE=640,RACHA=4,LARGO=9,VUELO={n:1650,g:2300,b:1250,d:1750,f:1250},MINIMO=1150,INTRO=5200,SAQUE=7000,PAUSA=2700,FINAL=4200,PT=['0','15','30','40'];
 const otro=b=>1-b,elige=(l,R)=>l[Math.floor(R()*l.length)];
 /* reparte a la gente en dos bandos. eq: {id: bando} si ya vienen hechos */
 function bandos(ids,eq,R=Math.random){
  if(eq){const b=[0,1].map(k=>ids.filter(i=>eq[i]===k));if(b[0].length&&b[1].length)return b}
  const l=ids.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}const m=Math.ceil(l.length/2);return[l.slice(0,m),l.slice(m)]}
 /* meta: juegos para ganar. lim: a partir de aquí, el próximo punto que deje a alguien por delante acaba el partido. dura: el tope */
 function crea(ids,o={}){const b=bandos(ids,o.eq,o.R),d={b,meta:o.meta||2,lim:o.lim||150000,dura:o.dura||220000,ju:[0,0],pt:[0,0],np:0,sa:0,ra:[0,0],es:{},co:{...(o.co||{})},f:'lista',t0:INTRO,pj:[],bo:null,ul:null,tx:null};d.pj=[pareja(b[0],0,()=>true),pareja(b[1],0,()=>true)];return d}
 /* quién juega el punto n: van pasando de dos en dos. '' es el cuñado, que completa la pareja */
 function pareja(l,n,viva){const v=l.filter(viva),k=v.length;if(!k)return['',''];if(k===1)return[v[0],''];const c=Math.floor(n/(k>4?1:2))*2;return[v[c%k],v[(c+1)%k]]}
 const oro=d=>d.pt[0]===3&&d.pt[1]===3,es=(d,id)=>d.es[id]=d.es[id]||{g:0,p:0,w:0};
 /* cuanto más largo el peloteo, más hay que afinar: si no, no acabaría nunca */
 const aprieta=b=>Math.max(.42,1-.055*Math.max(0,b.v-2))*(b.k==='f'?.85:1),ventana=b=>VENT.map(v=>v*aprieta(b)),tope=b=>Math.max(VENT[2]*aprieta(b),TARDE*(b.v<3?1:b.v<7?.75:.3));
 function punto(d,t,o){d.pj=[0,1].map(b=>pareja(d.b[b],d.np,o.viva));const s=d.np%2,l=d.pj[d.sa];d.f='saque';d.t0=t;d.bo=null;d.sq=[d.sa,l[s]?s:l[1-s]?1-s:s];d.ra=[0,0]}
 /* sale una bola hacia el otro lado. de: [bando, puesto] */
 function lanza(d,t,de,k,o,v=0){
  const R=o.R,a=otro(de[0]),l=d.pj[a],an=d.bo,rep=an&&an.v>0&&an.ant&&an.ant[0]===a?an.ant[1]:-1;let s;
  if(!!l[0]!==!!l[1])s=(l[0]?0:1)^(R()<.3?1:0);else s=rep>=0&&R()<.62?1-rep:R()<.5?0:1;
  const V=Math.max(MINIMO,Math.round(VUELO[k]*Math.max(.64,1-.04*v))),lado=R()<.5?0:1,z=(k==='d'?2.2:k==='g'?4.6:6+R()*1.2)*(a?-1:1),x=(s?2.5:-2.5)+(R()-.5)*2.2;
  d.bo={n:(d.nb=(d.nb||0)+1),de,a:[a,s],ant:de,id:l[s],l:lado,k,x:+x.toFixed(2),z:+z.toFixed(2),s:Math.round(t),tb:Math.round(t+V),v,...(oro(d)?{o:1}:{})};d.f='bola';
  if(!l[s]){/* el cuñado ya sabe lo que va a hacer: falla más cuanto más rápida */const q=R()<({b:.24,f:.4,g:.05}[k]||.12)+v*.012?0:R()<.3?3:R()<.6?2:1;d.bo.bot=[q,k==='g'&&R()<.3?null:lado,300+Math.round(R()*330)]}}
 function gana(d,t,b,como,quien){d.pt[b]++;if(quien&&como==='w')es(d,quien).w++;d.np++;d.f='punto';d.t0=t;const j=d.pt[b]>3;
  if(j){d.ju[b]++;d.pt=[0,0];d.sa=otro(d.sa)}d.gp=b;d.cj=j?1:0;
  if(d.ju[b]>=d.meta||t>d.lim&&delante(d)>=0){const w=d.ju[b]>=d.meta?b:delante(d);d.gana=w}}
 /* quién va por delante: por juegos y, si no, por puntos. -1, empate */
 const delante=d=>{const x=d.ju[0]-d.ju[1]||d.pt[0]-d.pt[1];return x>0?0:x<0?1:-1};
 /* el mejor raquetazo para la bola que está en el aire: {q, g, f, ms, tarde} */
 function mejor(d,gs){
  const b=d.bo,co=d.co[b.id]||0,V=ventana(b),fin=tope(b);let m=null,n=0;
  gs.forEach(x=>{if(x.id!==b.id||x.ms<b.s-100)return;const e=x.ms-b.tb-co,a=Math.abs(e),bien=x.g===null||x.g===undefined||x.g===b.l;if(bien)n++;if(e<-V[2]||e>fin)return;
   const tarde=e>V[2],q=tarde?1:!bien?1:a<=V[0]?3:a<=V[1]?2:1,p=q*1e4+(bien?5e3:0)-a;if(!m||p>m.p)m={q,g:x.g,f:x.f,e,p,bien,tarde}});
  if(m&&n>3)m.q=Math.min(m.q,1);/* dar palos de ciego sin parar no vale */return m}
 /* lo que sale de un golpe: [clase de bola, o 'w' si es punto directo; el rótulo] */
 function sale(d,q,g,f,tarde){
  const b=d.bo,yo=b.a[0];if(q===3)d.ra[yo]++;else if(q<2)d.ra[yo]=0;
  if(b.k==='g'&&q>1&&(g===null||f>=REMATE))return q===3?['w','¡Por tres!']:['b','¡Remate!'];
  if(q===3&&b.v>=LARGO)return['w','¡Imposible de coger!'];/* un peloteo largo lo acaba quien la clave */
  if(tarde)return['g','¡Del cristal!'];if(q===1)return['g','¡Globito!'];
  if(q===3&&d.ra[yo]>=RACHA){d.ra[yo]=0;return['f','¡Bola de fuego!']}
  if(f>=FUERTE&&q===3)return['b','¡Cañonazo!'];if(f<FLOJO&&q===3&&b.v>1)return['d','¡Dejada!'];return['n',q===3?'¡Perfecta!':'']}
 function golpea(d,t,m,o){
  const b=d.bo,yo=b.a[0];if(b.id){const s=es(d,b.id);s.g++;if(m.q===3)s.p++;if(m.e!==undefined&&m.bien&&!m.tarde)d.co[b.id]=Math.round(Math.max(-220,Math.min(220,(d.co[b.id]||0)+m.e*.22)))}
  const[k,tx]=sale(d,m.q,m.g,m.f,m.tarde);d.ul={n:b.n,id:b.id,a:b.a,q:m.q,t:Math.round(t),k,x:b.x,z:b.z,l:b.l};d.tx=tx?{n:b.n,a:tx,b:yo}:null;
  if(k==='w'){d.bo={...b,n:++d.nb,de:b.a,k:'w',s:Math.round(t),tb:Math.round(t+1500)};gana(d,t,yo,'w',b.id);return'remate'}
  lanza(d,t,b.a,k,o,b.v+1);return'golpe'+m.q}
 /* un paso. Devuelve lo que ha pasado, para el sonido y para avisar a los móviles; '' si nada */
 function tic(d,t,gs,o){
  o={R:Math.random,viva:()=>true,...o};
  if(d.f==='lista'){if(t<d.t0)return'';punto(d,t,o);return'saque'}
  if(d.f==='saque'){const id=d.pj[d.sq[0]][d.sq[1]],g=id&&gs.find(x=>x.id===id&&x.ms>=d.t0+350);if(!g&&t<d.t0+(id?SAQUE:1500))return'';d.tx=null;lanza(d,t,d.sq,g&&g.f>=FUERTE?'b':'n',o);d.ul={n:0,id,a:d.sq,q:2,t:Math.round(t),k:'n'};return'saca'}
  if(d.f==='bola'){const b=d.bo;if(t<b.tb)return'';
   if(b.bot){if(b.bot[0])return golpea(d,t,{q:b.bot[0],g:b.bot[1],f:b.bot[2]},o);if(t<b.tb+TARDE)return''}
   else{const m=mejor(d,gs),V=ventana(b);if(m&&(m.q>1||m.tarde||t>b.tb+(d.co[b.id]||0)+V[1]+ESPERA[m.bien?0:1]))return golpea(d,t,m,o);if(t<b.tb+(d.co[b.id]||0)+tope(b)+RED)return''}
   d.ul={n:b.n,id:b.id,a:b.a,q:0,t:Math.round(t),k:''};d.tx=null;gana(d,t,b.de[0],'x',d.pj[b.de[0]][b.de[1]]);return'fuera'}
  if(d.f==='punto'){if(t<d.t0+PAUSA+(d.cj?900:0))return'';d.tx=null;if(d.gana!==undefined){d.f='fin';d.t0=t;return'fin'}punto(d,t,o);return'saque'}
  if(d.f==='fin'&&t>=d.t0+FINAL&&!d.ya){d.ya=1;return'cierra'}return''}
 /* si alguien vuelve con otro identificador */
 const cambia=(d,v,n)=>JSON.parse(JSON.stringify(d).split(JSON.stringify(v)).join(JSON.stringify(n)));
 return{VENT,TARDE,RED,FUERTE,FLOJO,REMATE,VUELO,INTRO,PT,crea,bandos,pareja,tic,mejor,delante,oro,cambia}})();
if(typeof module!=='undefined')module.exports=PadelMotor;
