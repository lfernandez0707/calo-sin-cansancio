/* ================= EL PARTIDO DE PÁDEL, EN CUENTAS =================
   Sin pantalla ni red (pruebas/padel.cjs). `d` es el partido entero y es lo que la tele guarda y manda: si se recarga, sigue por donde iba.
   La tele llama a tic(d, t, gs, o) muchas veces por segundo; t es la hora del partido en milisegundos. gs son los raquetazos que han ido llegando:
   {id, ms: cuándo lo dio según su móvil, f: grados por segundo en el pico, p: grados que subió la punta}. Se juega como en Wii Sports: los muñecos corren solos y vale cualquier raquetazo, sin mirar
   el lado. CUÁNDO se da decide adónde va la bola (pronto, a la izquierda de quien golpea; tarde, a la derecha; en su punto, recta y con más fuerza) y CÓMO DE FUERTE decide el golpe.
   Un golpe se juzga por la hora que marca el móvil y no por cuándo llega el mensaje, con la misma función (juzga) en la tele y en el móvil, que así responde al instante.
   De los raquetazos de cada bola vale el mejor: cargar el brazo hacia atrás no estropea el golpe.
   El globo: dar de abajo arriba, acabando con la punta hacia el techo (p >= GLOBO). Bien dado (o salvando una bola difícil) va alto y al fondo, da tiempo y no se puede rematar;
   mal dado se queda corto y el otro lo remata.
   El campo: x de -5 a 5, z de 9 (el fondo del bando 0) a -9 (el fondo del bando 1). La red, en 0. */
const PadelMotor=(()=>{
 const VENT=[110,250,420],TARDE=900,CORRE=5.2,/* unidades por segundo */
  FUERZA=520,TURBO=4,LARGO=10,VUELO={n:1650,g:2300,b:1250,d:1750,f:1200,c:1700,i:1700},MINIMO=1100,INTRO=16000,SAQUE=9000,PAUSA=2600,FINAL=4200,PT=['0','15','30','40'],BOTE=1700,ALTO=850,PODER=['f','c','i'],GLOBO=25/* grados: en pruebas/meneo.cjs, derechas, reveses y remates no pasan de 16, aunque suban un poco o se cargue el brazo, y los globos pasan de 35 */;
 const otro=b=>1-b,aju=(v,a,b)=>Math.max(a,Math.min(b,v));
 /* reparte a la gente en dos bandos. eq: {id: bando} si ya vienen hechos */
 function bandos(ids,eq,R=Math.random){
  if(eq){const b=[0,1].map(k=>ids.filter(i=>eq[i]===k));if(b[0].length&&b[1].length)return b}
  const l=ids.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[l[i],l[j]]=[l[j],l[i]]}const m=Math.ceil(l.length/2);return[l.slice(0,m),l.slice(m)]}
 /* meta: juegos para ganar. lim: a partir de aquí, el próximo punto que deje a alguien por delante acaba el partido. dura: el tope */
 function crea(ids,o={}){const b=bandos(ids,o.eq,o.R),d={b,meta:o.meta||2,lim:o.lim||150000,dura:o.dura||230000,ju:[0,0],pt:[0,0],np:0,sa:0,ra:[0,0],es:{},co:{...(o.co||{})},mf:{...(o.mf||{})},ca:{},f:'lista',t0:INTRO,pj:[],po:null,bo:null,ul:null,tx:null};d.pj=[pareja(b[0],0,()=>true),pareja(b[1],0,()=>true)];return d}
 /* quién juega el punto n: van pasando de dos en dos. '' es el cuñado, que completa la pareja */
 function pareja(l,n,viva){const v=l.filter(viva),k=v.length;if(!k)return['',''];if(k===1)return[v[0],''];const c=Math.floor(n/(k>4?1:2))*2;return[v[c%k],v[(c+1)%k]]}
 const oro=d=>d.pt[0]===3&&d.pt[1]===3,es=(d,id)=>d.es[id]=d.es[id]||{g:0,p:0,w:0},casa=(b,s)=>[s?2.5:-2.5,b?-6.2:6.2];
 /* dónde está cada puesto: desde donde golpeó por última vez vuelve a su sitio, y no llega de golpe */
 function donde(d,b,s,t){const[x,z]=casa(b,s),p=d.po&&d.po[b][s];if(!p)return[x,z];const l=Math.hypot(x-p[0],z-p[1]),k=l?Math.min(1,Math.max(0,(t-p[2]-250)/1000*CORRE*.8)/l):1;return[p[0]+(x-p[0])*k,p[1]+(z-p[1])*k]}
 /* cuanto más largo el peloteo y más lejos le caiga la bola, más hay que afinar */
 const aprieta=b=>Math.max(.42,(1-.05*Math.max(0,b.v-3))*(b.df||1)),ventana=(b,gl)=>VENT.map(v=>v*(gl&&apurado(b)?Math.max(.85,aprieta(b)):aprieta(b))),
  /* lejos, con poco tiempo o contra un cañonazo: ahí el globo salva, porque perdona más y sale bueno aunque vaya justo */apurado=b=>!!(b.lejos||b.df<.75||'bf'.includes(b.k)),tope=(b,gl)=>Math.max(ventana(b,gl)[2],TARDE*(b.v<3?1:b.v<7?.75:.3));
 function punto(d,t,o){d.pj=[0,1].map(b=>pareja(d.b[b],d.np,o.viva));/* a cuál de los dos bandos le llega antes la bola larga, a suertes: si no, el que resta la tendría siempre */d.lg=LARGO+(o.R()<.5?1:0);const s=d.np%2,l=d.pj[d.sa];d.f='saque';d.t0=t;d.bo=null;d.sq=[d.sa,l[s]?s:l[1-s]?1-s:s];d.po=[0,1].map(b=>[0,1].map(s=>[...casa(b,s),0]))}
 /* sale una bola hacia el otro lado. de: [bando, puesto]. tx: adónde apunta, a la derecha de quien golpea */
 function lanza(d,t,de,k,o,v=0,tx=0){
  const R=o.R,a=otro(de[0]),l=d.pj[a],al=k==='g'&&!!o.al/* globo bueno: alto y al fondo */,V=Math.max(MINIMO,Math.round(VUELO[k]*Math.max(.68,1-.035*v)*(al?1.15:1))),x=aju(tx*(de[0]?-1:1)+(R()-.5)*.7,-4.3,4.3),z=(k==='d'?2.4:al?7+R()*.5:k==='g'?4.8:5.6+R()*1.3)*(a?-1:1);
  /* la coge quien esté más cerca; el cuñado deja las dudosas a su pareja */
  const D=[0,1].map(s=>{const p=donde(d,a,s,t);return Math.hypot(x-p[0],(z-p[1])*.7)}),cu=!!l[0]!==!!l[1]?l[0]?1:0:-1,s=cu<0?(D[0]<=D[1]?0:1):D[cu]+2.4<D[1-cu]?cu:1-cu,r=D[s]/(V/1000*CORRE);
  if(d.po)d.po[de[0]][de[1]]=[...(d.bo?[d.bo.x,d.bo.z]:[casa(...de)[0],de[0]?-7.4:7.4]),t];
  const p=donde(d,a,s,t);d.bo={n:(d.nb=(d.nb||0)+1),de,a:[a,s],id:l[s],l:(x-p[0])*(a?-1:1)>=0?1:0,k,x:+x.toFixed(2),z:+z.toFixed(2),s:Math.round(t),tb:Math.round(t+V),v,df:+aju(1.2-r*.75,.5,1).toFixed(2),...(r>.75?{lejos:1}:{}),...(oro(d)?{o:1}:{}),...(al?{al:1}:{})};d.f='bola';
  if(!l[s]){/* el cuñado ya sabe lo que va a hacer: falla más cuanto más rápida */const q=R()<({b:.22,f:.34,c:.28,i:.3,g:.05}[k]||.1)+v*.012+(r>.75?.15:0)?0:R()<.25?3:R()<.65?2:1;d.bo.bot=[q,(R()-.5)*2,360+Math.round(R()*330)]}}
 function gana(d,t,b,como,quien){d.pt[b]++;if(quien&&como==='w')es(d,quien).w++;d.np++;d.f='punto';d.t0=t;const j=d.pt[b]>3;
  if(j){d.ju[b]++;d.pt=[0,0];d.sa=otro(d.sa)}d.gp=b;d.cj=j?1:0;
  if(d.ju[b]>=d.meta||t>d.lim&&delante(d)>=0){const w=d.ju[b]>=d.meta?b:delante(d);d.gana=w}}
 /* quién va por delante: por juegos y, si no, por puntos. -1, empate */
 const delante=d=>{const x=d.ju[0]-d.ju[1]||d.pt[0]-d.pt[1];return x>0?0:x<0?1:-1};
 /* un raquetazo contra la bola que está en el aire: {q: 0 a 3, e: lo que se ha ido, u: adónde va, de -1 a 1}. null si no la toca */
 function juzga(d,x){const b=d.bo;if(!b||x.id!==b.id||x.ms<b.s-100)return null;const gl=(x.p||0)>=GLOBO,e=x.ms-b.tb-(d.co[b.id]||0),a=Math.abs(e),V=ventana(b,gl);if(e<-V[2]||e>tope(b,gl))return null;const tarde=e>V[2],q=tarde?1:a<=V[0]?b.lejos?2:3:a<=V[1]?2:1;return{q,e,f:x.f,tarde,u:tarde?.4:aju(e/V[1],-1,1),...(gl?{gl:1}:{})}}
 /* de un mismo movimiento (cargar, golpear y volver) solo cuenta lo más fuerte */
 const limpia=(gs,id)=>gs.filter(x=>x.id===id&&!gs.some(y=>y!==x&&y.id===id&&Math.abs(y.ms-x.ms)<480&&(y.f>x.f*1.1||y.f>=x.f&&y.ms<x.ms)));
 /* cuánto tardan los mensajes de cada uno: por el wifi, nada; por internet, lo que sea */
 const llega=(d,id,ms)=>{d.la=d.la||{};d.la[id]=Math.round(d.la[id]===undefined?ms:Math.max(ms,d.la[id]*.8+ms*.2))},red=(d,id,k,mas)=>aju(((d.la||{})[id]??500)*k+mas,200,1000);
 /* ya se puede dar por bueno sin esperar a ver si viene otro más fuerte. Lo usan la tele y el móvil: cargar el brazo no suena como un golpe */
 const firme=(d,m)=>m.tarde||m.q>1&&(m.e>=0||m.f>=(d.mf[d.bo.id]||FUERZA)*.75);
 function mejor(d,gs){
  let m=null,n=0;gs.forEach(x=>{if(x.id===d.bo.id&&x.ms>d.bo.tb-1000&&x.ms<d.bo.tb+300)n++});limpia(gs,d.bo.id).forEach(x=>{const r=juzga(d,x);if(r&&(!m||r.q*1e4-Math.abs(r.e)>m.q*1e4-Math.abs(m.e)))m=r});
  if(m&&n>4)m={...m,q:Math.min(m.q,1)};/* dar palos de ciego sin parar no vale */return m}
 /* cada brazo y cada móvil dan otra medida: fuerte y flojo son respecto a lo que suele dar esa persona */
 const fuerza=(d,id,f)=>{const m=d.mf[id]||FUERZA;return f>=Math.max(360,m*1.2)?1:f<m*.62?-1:0},aprende=(d,id,f)=>{d.mf[id]=Math.round((d.mf[id]||FUERZA)*.8+aju(f,240,1400)*.2)};
 /* lo que sale de un golpe: [clase de bola, o 'w' si es punto directo; el rótulo] */
 function sale(d,q,fu,tarde,o,gl){
  const b=d.bo,yo=b.a[0];
  if(b.k==='g'&&!b.al&&q>1)return q===3?['w','¡Por tres!']:['b','¡Remate!'];
  if(q===3&&b.v>=(d.lg||LARGO))return['w','¡Imposible de coger!'];/* un peloteo largo lo acaba quien la clave */
  /* el globo: bien dado, o salvando una bola difícil, va alto y al fondo. Mal dado se queda corto y se remata. No gasta el turbo */
  if(gl&&!tarde&&(q>1||apurado(b))){if(q===3)d.ra[yo]=Math.min(TURBO,d.ra[yo]+1);return['a','¡Globo!']}
  if(tarde)return['g','¡Del cristal!'];if(q===1)return['g','¡Globito!'];
  if(d.ra[yo]>=TURBO){d.ra[yo]=0;const k=PODER[Math.floor(o.R()*PODER.length)];return[k,{f:'¡Bola de fuego!',c:'¡Bola con efecto!',i:'¡Bola fantasma!'}[k]]}
  if(q===3)d.ra[yo]=Math.min(TURBO,d.ra[yo]+1);
  if(fu>0)return['b','¡Cañonazo!'];if(fu<0&&b.v>0)return['d','¡Dejada!'];return['n',q===3?'¡Perfecta!':'']}
 function golpea(d,t,m,o){
  const b=d.bo,yo=b.a[0];let fu=b.bot?m.f>620?1:0:0;if(b.id){fu=fuerza(d,b.id,m.f);/* un globo no cuenta para saber cómo de fuerte da esa persona */if(!m.gl)aprende(d,b.id,m.f);const s=es(d,b.id);s.g++;if(m.q===3)s.p++;if(!m.tarde)d.co[b.id]=Math.round(aju((d.co[b.id]||0)+m.e*(s.g<5?.35:.12),-260,260))}
  let[k,tx]=sale(d,m.q,fu,m.tarde,o,m.gl);const al=k==='a';if(al)k='g';d.ul={n:b.n,id:b.id,a:b.a,q:m.q,t:Math.round(t),k,x:b.x,z:b.z,l:b.l};d.tx=tx?{n:b.n,a:tx,b:yo}:null;
  if(k==='w'){d.bo={...b,n:++d.nb,de:b.a,k:'w',s:Math.round(t),tb:Math.round(t+1500)};gana(d,t,yo,'w',b.id);return'remate'}
  /* el globo bueno descansa el peloteo: la siguiente llega más lenta */lanza(d,t,b.a,k,al?{...o,al}:o,al?Math.max(0,b.v-3):b.v+1,m.u*(m.q===1||al?2.2:4.2));return'golpe'+m.q}
 /* el saque: la bola sube y baja sola, y arriba del todo es el momento */
 const cima=(d,ms)=>{const n=Math.max(0,Math.round((ms-d.t0-ALTO)/BOTE));return ms-(d.t0+n*BOTE+ALTO)};
 /* un paso. Devuelve lo que ha pasado, para el sonido y para avisar a los móviles; '' si nada */
 function tic(d,t,gs,o){
  o={R:Math.random,viva:()=>true,...o};
  if(d.f==='lista'){/* se prueba la pala: en cuanto han probado todos, empieza */
   const l=d.b.flat(),x=gs.find(x=>l.includes(x.id)&&!d.ca[x.id]);if(x){d.ca[x.id]=1;d.mf[x.id]=Math.round(aju(x.f,300,900));if(l.every(i=>d.ca[i]||!o.viva(i)))d.t0=Math.min(d.t0,t+3200);return'prueba'}
   if(t<d.t0)return'';punto(d,t,o);return'saque'}
  if(d.f==='saque'){const id=d.pj[d.sq[0]][d.sq[1]],l=id?gs.filter(x=>x.id===id&&x.ms>=d.t0+250):[],g=l.length&&t>l[0].ms+320?l.reduce((a,x)=>Math.abs(cima(d,x.ms)-(d.co[id]||0))<Math.abs(cima(d,a.ms)-(d.co[id]||0))?x:a):null;if(!g&&t<d.t0+(id?SAQUE:1500))return'';
   const e=g?cima(d,g.ms)-(d.co[id]||0):0,cl=g&&Math.abs(e)<130;d.tx=cl?{n:d.nb||0,a:'¡Saquazo!',b:d.sq[0]}:null;lanza(d,t,d.sq,cl?'b':'n',o,0,g?aju(e/300,-1,1)*3.4:(o.R()-.5)*5);d.ul={n:0,id,a:d.sq,q:cl?3:2,t:Math.round(t),k:cl?'b':'n'};return'saca'}
  if(d.f==='bola'){const b=d.bo;if(t<b.tb)return'';
   if(b.bot){if(b.bot[0])return golpea(d,t,{q:b.bot[0],u:b.bot[1],f:b.bot[2],e:0},o);if(t<b.tb+TARDE)return''}
   else{const m=mejor(d,gs),V=ventana(b),c=d.co[b.id]||0;if(m&&(firme(d,m)||t>b.tb+c+V[1]+red(d,b.id,1.3,60)))return golpea(d,t,m,o);if(t<b.tb+c+tope(b,1)+red(d,b.id,1.6,120))return''}
   d.ul={n:b.n,id:b.id,a:b.a,q:0,t:Math.round(t),k:''};d.tx=null;gana(d,t,b.de[0],'x',d.pj[b.de[0]][b.de[1]]);return'fuera'}
  if(d.f==='punto'){if(t<d.t0+PAUSA+(d.cj?900:0))return'';d.tx=null;if(d.gana!==undefined){d.f='fin';d.t0=t;return'fin'}punto(d,t,o);return'saque'}
  if(d.f==='fin'&&t>=d.t0+FINAL&&!d.ya){d.ya=1;return'cierra'}return''}
 /* si alguien vuelve con otro identificador */
 const cambia=(d,v,n)=>JSON.parse(JSON.stringify(d).split(JSON.stringify(v)).join(JSON.stringify(n)));
 return{VENT,TARDE,GLOBO,llega,VUELO,INTRO,PT,TURBO,BOTE,ALTO,crea,bandos,pareja,casa,donde,juzga,firme,ventana,tic,mejor,delante,oro,cima,cambia}})();
if(typeof module!=='undefined')module.exports=PadelMotor;
