/* ================= CARA A CARA EN LA RULETA: los juegos en persona, como casillas de la partida normal =================
   Los juegos salen de cara-juegos.js y el reparto de cara-sorteo.js, los mismos de cara.html: un juego nuevo allí entra aquí
   solo (en CASILLA se le pone rótulo y color). tele.js, movil.js y pasar.js solo llaman a Cara en unas pocas líneas.
   No hay fases nuevas: se juega en «jugar», quien administra marca quién gana en «juicio» y se cobra en «reveal».
   Dentro de «jugar» manda G.d.paso, una letra y el tramo del reloj: s = equipos, a = preparados, c = reloj en marcha, f = parado.
   Las tarjetas se quedan en la tele (G.it.tarj). Las que alguien no puede ver (SECRETA) no salen en ella hasta que acaba el turno:
   van cifradas al móvil de quien toca (G.d.tc dice quién, nunca qué). El reloj no arranca solo. */
const Cara=(()=>{
 const PRE='c_',GANA=5,EMPATE=3,PIERDE=1,ROJO='#c8281c',AZUL='#1f6f78',CARTAS='calo-cartas';
 const CASILLA={
  maletines:[['Los dos','vasos'],'#8f4a12','Uno esconde el premio y el otro intenta pillarlo'],
  robar:[['Repartir','o robar'],'#2f6b3a','Prometed lo que queráis: ¿mano abierta o puño?'],
  mentiroso:[['Entre tres','mienten dos'],'#7a3b6b','Tres cuentan la misma historia. ¿De quién es?'],
  mimica:[['Mímica','en cadena'],'#1f6f78','Con gestos, de uno en uno, hasta el final de la fila'],
  anuncio:[['El anuncio'],'#c2571a','Vended en 30 segundos un objeto de la mesa'],
  doblaje:[['Doblaje'],'#2b5fa8','Dos actúan sin voz y otros dos ponen las voces'],
  sinreir:[['Sin','reírse'],'#e09a1c','Cara a cara: quien se ría, pierde'],
  palabra:[['Palabra','a palabra'],'#5c1f2a','Una historia entre todos, a palabra por persona'],
  espejo:[['El espejo'],'#44407a','Moverse a la vez, como delante de un espejo'],
  cancion:[['Sigue la','canción'],'#c8281c','Cuando se levante la mano, sigue el otro equipo'],
  objeto:[['El objeto','imposible'],'#50612f','Inventad para qué sirve algo que no existe'],
  torre:[['La torre'],'#8a1f5a','La torre más alta en un minuto'],
  suena:[['¿A qué','suena?'],'#1f635c','Adivinad de espaldas qué objeto hace ese ruido'],
  labios:[['Lee mis','labios'],'#c2571a','Adivinad la frase sin oírla'],
  quiensoy:[['¿Quién','soy?'],'#2b5fa8','Todos lo saben menos tú: pregunta de sí o no'],
  cinco:[['Cinco','segundos'],'#c8281c','Tres cosas de una categoría en cinco segundos'],
  telepatia:[['Telepatía'],'#7a3b6b','Decid los dos la misma palabra a la vez']};
 /* en la partida la tarjeta secreta va al móvil: cambian las reglas de estos tres. En cara.html, sin móviles, siguen como estaban */
 const SECRETA={
  mimica:{pasos:['El equipo se pone en fila. La primera persona ve la tarjeta en su móvil; las demás, de espaldas a ella.','Toca el hombro a la siguiente y se lo cuenta con gestos, sin hablar. Y así hasta el final de la fila.','La última persona dice en voz alta qué era. Luego le toca al otro equipo, con otra tarjeta.'],
   pasosTodos:['Todos en fila. La primera persona ve la tarjeta en su móvil; las demás, de espaldas a ella.','Toca el hombro a la siguiente y se lo cuenta con gestos, sin hablar. Y así hasta el final.','La última persona dice en voz alta qué era. Si acierta, punto para todos.']},
  labios:{pasos:['A una persona del equipo le sale la frase en el móvil. El resto se pone enfrente, mirándola a la cara.','Dice la frase sin voz, solo moviendo los labios. Puede repetirla, pero no hacer gestos.','El equipo la va diciendo en alto. Un minuto por equipo: gana quien la saque más completa.'],
   pasosUno:['Poneos cara a cara. Primero adivina uno; al otro le sale la frase en el móvil.','Dice la frase sin voz, solo moviendo los labios. Puede repetirla, pero no hacer gestos.','Quien adivina la dice en alto. Un minuto y al revés: gana quien la saque más completa.']},
  quiensoy:{pasos:['Una persona del equipo adivina. A los demás os sale en el móvil quién es: que no lo vea.','Va haciendo preguntas de sí o no: «¿soy de verdad?», «¿salgo en películas?». Contestáis todos.','Un minuto por equipo, cada uno con su personaje. Gana quien acierte en menos tiempo.'],
   pasosUno:['Uno adivina. A los demás os sale en el móvil quién es: que no lo vea.','Va haciendo preguntas de sí o no: «¿soy de verdad?», «¿salgo en películas?». Contestáis todos.','Un minuto y al revés, con otro personaje. Gana quien acierte en menos tiempo.'],sentado:'Se juega sentado, con los móviles bien tapados.'}};
 const LISTA=JuegosCara.map(j=>SECRETA[j.id]?{...j,...SECRETA[j.id]}:j),de=id=>LISTA.find(j=>PRE+j.id===id&&!j.mecha),es=id=>typeof id==='string'&&id.startsWith(PRE)&&!!de(id);
 const va=()=>!!G&&!G.desem&&es(G.juego),jugando=()=>va()&&G.fase==='jugar',J=()=>de(G.juego);

 /* ---- quién hay: con un móvil por equipo juegan las personas y cobra el equipo ---- */
 const gente=()=>{const l=dentro().length?dentro():lista();return unMovil()?l.flatMap(p=>(p.m||[]).map(m=>({id:m.i,e:p.id}))):l.map(p=>({id:p.id,e:porEquipos()?'e'+p.e:p.id}))};
 const ficha=i=>(unMovil()?persona(i):G.j[i])||{n:'Se ha ido',f:0,c:'#574a37'};
 const cobra=i=>unMovil()?(lista().find(p=>(p.m||[]).some(m=>m.i===i))||{}).id:G.j[i]&&i;
 /* sin árbitro, donde se vota lo que más gusta tiene que quedar público: si no, cada uno se votaría a sí mismo */
 const conPublico=(j,n)=>!sinArb()||!Votos.gusto(j.id)?j:{...j,formatos:j.formatos.filter(f=>{const x=Array.isArray(f)?f[0]:f;return x==='todos'||x!=='mitades'&&parseInt(x,10)*2<n})};
 const minimo=j=>{let n=2;while(n<16&&!Sorteo.caben(G?conPublico(j,n):j,n).length)n++;return n};
 /* lo que se vota por gusto pide un tercer equipo que haga de público: con dos, cada uno votaría a los suyos */
 function min(j){const n=minimo(j),gu=!!G&&sinArb()&&Votos.gusto(j.id);if(gu&&porEquipos()&&new Set(lista().map(p=>p.e)).size<3)return lista().length+1;if(!G||!unMovil())return n;if(gu&&lista().length<3)return 3;const t=lista().reduce((a,p)=>a+(p.m||[]).length,0);return !t||t>=n?2:lista().length+1}

 /* ---- sorteo: el de la página suelta. Lo jugado va en G.rep, que ya sabe tratar a quien llega tarde ---- */
 const memoria=()=>G.cara||(G.cara={comp:{},riv:{},juez:{},fuera:{},formatos:[]}),cuentas=()=>({...memoria(),jug:G.rep.cara||(G.rep.cara={})});
 /* por equipos, los rivales son dos equipos de la partida: los que menos han salido, y de cada uno quien menos ha jugado */
 function deBandos(j,l,c){
  const g={};l.forEach(p=>(g[p.e]=g[p.e]||[]).push(p.id));const E=Object.keys(g),jug=i=>c.jug[i]||0,hay=k=>E.filter(e=>g[e].length>=k);
  const f=['1c1','2c2','3c3'].filter(f=>j.formatos.includes(f)&&hay(+f[0]).length>1);if(!f.length)return null;
  const pesos=f.flatMap(x=>Array(+x[0]).fill(x)),q=pesos[Sorteo.azar(pesos.length)],k=+q[0],media=e=>g[e].reduce((a,i)=>a+jug(i),0)/g[e].length;
  const dos=Sorteo.baraja(hay(k)).sort((a,b)=>media(a)-media(b)).slice(0,2),eq=dos.map(e=>Sorteo.baraja(g[e]).sort((a,b)=>jug(a)-jug(b)).slice(0,k)),van=eq.flat();
  const t=e=>unMovil()?G.j[e]:EQUIPOS[+e.slice(1)];
  return{f:q,eq,resto:Sorteo.reparteResto(l.map(p=>p.id).filter(i=>!van.includes(i)),c),nom:dos.map(e=>t(e).n),col:dos.map(e=>t(e).c)}}
 function reparte(j,evita){
  const is=Isla.bandos(j,cuentas());if(is!==undefined)return is;
  const l=gente(),ids=l.map(p=>p.id),c=cuentas(),b=deEquipos()&&deBandos(j,l,c);if(b)return b;
  const lleva=Sorteo.espera(ids,c),f=Sorteo.formato(conPublico(j,ids.length),ids.length,c,lleva);if(!f)return null;
  const r=Sorteo.reparte(f,ids,c,{evita:evita&&evita.length===Sorteo.FORMATOS[f].eq(ids.length).length?evita:undefined}),n=r.eq.length;
  return{f,eq:r.eq,resto:r.resto,col:[ROJO,AZUL].slice(0,n),nom:f==='1c1'?r.eq.map(e=>ficha(e[0]).n):n<2?[f==='trio'?'Los tres':'Todos']:['Equipo rojo','Equipo azul']}}
 /* tarjetas sin repetir en esta tele, contando también las que ya han salido en cara.html */
 function carta(j){
  const lee=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}},m=lee(CARTAS),otra=(lee('calo-cara').usadas||{})[j.id];
  let u=(Array.isArray(m[j.id])?m[j.id]:[]).filter(i=>i<j.mazo.length);const todas=j.mazo.map((_,i)=>i),fuera=[...u,...(Array.isArray(otra)?otra:[])];
  let l=todas.filter(i=>!fuera.includes(i));if(!l.length){l=todas.filter(i=>!u.includes(i));if(!l.length){u=u.slice(-Math.min(8,u.length-1));l=todas.filter(i=>!u.includes(i))}}
  const x=l[Sorteo.azar(l.length)];m[j.id]=[...u,x];try{localStorage.setItem(CARTAS,JSON.stringify(m))}catch(e){}return x}

 /* ---- pasos ---- */
 const tramos=()=>Reglamento.tramos(J(),G.d.f,G.d.eq.length),letra=()=>(G.d.paso||'s')[0],tramo=()=>parseInt((G.d.paso||'s0').slice(1),10)||0;
 const visto=()=>{const v=(G.it||{}).ve||0;return v===-1||v>Date.now()};/* -1 = se queda a la vista; si no, hasta qué hora */
 const secreta=()=>va()&&!!SECRETA[J().id];
 const tapada=()=>secreta()?letra()!=='f'&&!visto():Reglamento.oculta(J(),visto(),letra()==='a');
 const falta=()=>!secreta()&&letra()==='a'&&J().tapada&&J().tapada!=='reloj'&&!G.it.ve;/* todavía no se ha enseñado */
 /* quién ve la tarjeta de este turno (v) y quién la adivina (a); con un móvil por equipo son personas, no móviles */
 function reparteT(){
  const d=G.d,T=tramos()[tramo()],e=!T||T.e<0?0:T.e,m=d.eq[e],id=J().id;
  if(id==='quiensoy')return{v:gente().map(p=>p.id).filter(i=>i!==m[0]),a:m[0]};
  return id==='labios'&&d.f==='1c1'?{v:[d.eq[1-e][0]],a:m[0]}:{v:[m[0]],a:''}}
 function prepT(){
  if(!secreta()||letra()==='s'||letra()==='f'){delete G.d.tc;return}
  const x=G.it.tarj[Math.min(tramo(),G.it.tarj.length-1)],c=tramo()+' '+x;if(G.d.tc&&G.it.tcx===c)return;
  G.it.tcx=c;G.it.vis={};G.d.tc={n:azar(6),...reparteT()};const n=G.d.tc.n;setTimeout(()=>{if(jugando()&&G.d.tc&&G.d.tc.n===n&&sinNadie())pintar()},ESPERA+50);G.it.tct=Date.now()}
 const ESPERA=6000,sinNadie=()=>!Object.keys(G.it.vis||{}).some(i=>G.j[i]&&vivo(G.j[i]));/* ningún móvil la ha pedido */
 const suyas=p=>unMovil()?(p.m||[]).map(m=>m.i):[p.id];
 const B64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),CURVA={name:'ECDH',namedCurve:'P-256'};
 const comun=async(priv,pub,uso)=>crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',de64(pub),CURVA,false,[])},priv,{name:'AES-GCM',length:256},false,[uso]);
 async function manda(p,m){
  const t=G.d.tc;if(!jugando()||!secreta()||!t||m.n!==t.n||typeof m.pub!=='string'||m.pub.length>120||!suyas(p).some(i=>t.v.includes(i)))return;
  const x=J().mazo[Reglamento.carta(G.it.tarj,tramo())],k=G.k;
  try{const yo=await crypto.subtle.generateKey(CURVA,false,['deriveKey']),iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},await comun(yo.privateKey,m.pub,'encrypt'),new TextEncoder().encode(x.padEnd(90))),pub=B64(await crypto.subtle.exportKey('raw',yo.publicKey));
   if(!G||!G.d.tc||G.d.tc.n!==t.n)return;red.decir({t:'crv',id:p.id,k,n:t.n,pub,iv:B64(iv),c:B64(c)});if(!G.it.vis[p.id]){G.it.vis[p.id]=1;if(jugando())pintar()}}catch(e){}}
 function pon(p){G.d.paso=p;prepT();G.d.va=(tramos()[tramo()]||{e:-1}).e;pintar();emitir()}
 function plantea(evita){
  const j=J(),r=reparte(j,evita);if(!r){toast('No hay gente para «'+j.nombre+'»');irTabla();return}
  G.it={tarj:Array.from({length:Reglamento.cartas(j,r.f)},()=>carta(j)),ve:0};G.d={q:j.nombre,...r,paso:'s0',va:-1,op:[]};G.hasta=0;G.tot=0;G.resp={};
  music('ambiente');fase('jugar');ding();if(G.final){sello('¡Turrones dobles!');fanfare()}}
 function ensena(){const queda=J().tapada==='queda';G.it.ve=queda?-1:Date.now()+8000;clearTimeout(tapa);if(!queda)tapa=setTimeout(()=>{if(jugando())pintar()},8050);pon('a'+tramo()+'v')}
 let tapa=0;
 /* el botón grande, el mando del móvil, el fin del reloj y «pasar» hacen lo mismo: lo que toca */
 function avanza(){
  if(!jugando())return;const i=tramo(),T=tramos();
  if(letra()==='s')pon('a0');
  else if(letra()==='a'){if(falta()){ensena();return}G.tot=T[i].s;G.hasta=Date.now()+T[i].s*1000;music('tension');pon('c'+i)}
  else if(letra()==='c'){G.hasta=0;music('ambiente');pon('f'+i)}
  else if(i<T.length-1)otroTramo(i+1);else juzga()}
 function otroTramo(i){G.hasta=0;G.it.ve=0;music('ambiente');pon('a'+i)}
 const turno=i=>{const t=tramos()[i];return t.e<0?t.t:'Turno de '+G.d.nom[t.e]+(t.v?` (${t.v} de ${J().vueltas})`:'')};
 function seguir(){
  if(!va())return null;if(G.fase==='juicio')return 'Sin ganador';if(G.fase!=='jugar')return null;const i=tramo();
  return{s:'¡Listos!',a:falta()?'Enseñar la tarjeta':'Arrancar el reloj',c:'Parar el reloj',f:i<tramos().length-1?turno(i+1):'¿Quién ha ganado?'}[letra()]}
 function juzga(){delete G.d.tc;G.hasta=0;music('ambiente');G.d.ops=salidas().map(({k,t,i})=>({k,t,i}));G.d.mar=[];if(!Votos.abre())G.d.juez=capitan();fase('juicio')}
 function otra(){plantea(G.d.eq)}
 /* «Cambiar por otra»: otra tarjeta para el mismo turno y la misma gente. Sin tarjetas, o antes de verlas, se sortea de nuevo */
 function cambia(){
  const n=G.it.tarj.length;G.k=azar(4);if(!n||letra()==='s'&&G.fase==='jugar'){otra();return}
  const i=G.fase==='juicio'?0:tramo();G.resp={};delete G.d.ops;delete G.d.mar;delete G.d.juez;delete G.d.vt;
  if(G.fase==='juicio')G.it.tarj=G.it.tarj.map(()=>carta(J()));else G.it.tarj[Math.min(i,n-1)]=carta(J());
  G.fase='jugar';otroTramo(i);fase('jugar')}

 /* ---- quién gana ---- */
 function salidas(){
  const d=G.d,j=J(),n=d.nom,res=d.f==='todos'&&j.todos||j.res;
  if(res==='equipos')return[{k:'g0',t:'Gana '+n[0],i:0},{k:'e',t:'Empate',s:`${EMPATE} turrones cada uno`},{k:'g1',t:'Gana '+n[1],i:1}];
  if(res==='repartir')return[{k:'r0',t:'Roba '+n[0],i:0},{k:'rr',t:'Reparten los dos',s:'4 turrones cada uno'},{k:'rn',t:'Roban los dos',s:'Nadie se lleva nada'},{k:'r1',t:'Roba '+n[1],i:1}];
  if(res==='trio')return[{k:'ts',t:'¡Ha colado!',s:'El público no acierta: 5 para cada uno de los tres',i:0},{k:'tn',t:'Los han pillado',s:'4 para cada persona del público'}];
  if(res==='coop')return[{k:'cs',t:'¡Conseguido!',s:'4 turrones para todos'},{k:'cn',t:'No ha salido',s:'Sin turrones'}];
  return d.eq[0].map(i=>({k:'u:'+i,t:ficha(i).n,p:i}))}
 const media=l=>l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length):0;
 /* puntos de cada persona que juega; quien mira cobra la media, así que no pierde por no salir. Se dobla solo en la última ronda */
 function acaba(k,quienes){
  if(!va()||G.fase!=='juicio')return;const d=G.d,P={},da=(l,x)=>l.forEach(i=>P[i]=x),[a,b]=d.eq,pub=d.resto.map(r=>r.id),n=d.nom;let sol='Sin ganador',mira=null;
  if(k==='g0'||k==='g1'){const i=+k[1];da(d.eq[i],GANA);da(d.eq[1-i],PIERDE);sol='¡Gana '+n[i]+'!'}
  else if(k==='e'){da([...a,...b],EMPATE);sol='¡Empate!'}
  else if(k==='r0'||k==='r1'){const i=+k[1];da(d.eq[i],GANA);da(d.eq[1-i],0);sol='¡Roba '+n[i]+'!'}
  else if(k==='rr'){da([...a,...b],4);sol='¡Reparten los dos!'}
  else if(k==='rn'){da([...a,...b],0);sol='Roban los dos: nadie se lleva nada'}
  else if(k==='ts'){da(a,GANA);mira=PIERDE;sol='¡Han engañado al público!'}
  else if(k==='tn'){da(a,PIERDE);mira=4;sol='¡El público los ha pillado!'}
  else if(k==='cs'){da(a,4);sol='¡Conseguido entre todos!'}
  else if(k==='cn')sol='Esta vez no ha salido';
  else if(k==='u'){const l=(quienes||[]).filter(i=>a.includes(i));if(l.length){da(a,PIERDE);da(l,GANA);sol='¡Gana '+l.map(i=>ficha(i).n).join(', ').replace(/, ([^,]*)$/,' y $1')+'!'}else sol='No ha aguantado nadie'}
  const pts={},junta={},gana=Object.keys(P).filter(i=>P[i]===Math.max(...Object.values(P)));Object.keys(P).forEach(i=>{const p=cobra(i);if(p)(junta[p]=junta[p]||[]).push(P[i])});
  Object.keys(junta).forEach(p=>pts[p]=media(junta[p]));const m=mira===null?media(Object.values(P)):mira,propio={...pts};
  lista().forEach(p=>{if(pts[p.id]!==undefined)return;const c=porEquipos()&&deBandosAhora()?lista().filter(q=>q.e===p.e&&propio[q.id]!==undefined):[];pts[p.id]=c.length?Math.round(media(c.map(q=>propio[q.id]))/2):m});
  Object.keys(pts).forEach(p=>{if(!pts[p])delete pts[p]});
  d.jug=Object.keys(junta);d.sol=sol;d.gan=gana;['ops','vt','hv','solo','rv'].forEach(c=>delete d[c]);
  if(k!=='nada'&&!G.it.cta){G.it.cta=1;/* una vez por ronda, aunque se corrija quién ha ganado */const c=memoria(),h=Sorteo.cuentas([{j:J().id,f:d.f,eq:d.eq,resto:d.resto}],{}),mas=(o,q)=>Object.keys(q).forEach(x=>o[x]=(o[x]||0)+q[x]);
   mas(G.rep.cara||(G.rep.cara={}),h.jug);mas(c.comp,h.comp);mas(c.riv,h.riv);mas(c.juez,h.juez);d.eq.flat().forEach(i=>c.fuera[i]=0);pub.forEach(i=>c.fuera[i]=(c.fuera[i]||0)+1);c.formatos=[...c.formatos,d.f].slice(-2)}
  repartir(pts)}
 const deBandosAhora=()=>!!G.d.nom&&G.d.nom.some(n=>EQUIPOS.some(e=>e.n===n));

 /* ---- quien se va o vuelve con otro móvil ---- */
 function quita(){
  if(!va()||!['jugar','juicio'].includes(G.fase)||!G.d.eq)return false;if(faltan()){irTabla();return true}
  if(G.d.eq.flat().some(i=>!cobra(i))){toast('Jugaba esta ronda: nuevo sorteo');plantea();return true}
  G.d.resto=G.d.resto.filter(r=>cobra(r.id));if(G.d.tc)G.d.tc.v=G.d.tc.v.filter(cobra);return false}
 function cambiaId(v,n){if(!G.d.eq)return;const t=x=>x===v?n:x;G.d.eq=G.d.eq.map(e=>e.map(t));(G.d.resto||[]).forEach(r=>r.id=t(r.id));['mar','jug','gan'].forEach(c=>{if(G.d[c])G.d[c]=G.d[c].map(t)});if(G.d.tc){G.d.tc.v=G.d.tc.v.map(t);G.d.tc.a=t(G.d.tc.a)}(G.d.ops||[]).forEach(o=>{if(o.k==='u:'+v)o.k='u:'+n})}
 function oye(p,m){if(m.a==='ver'){manda(p,m);return}if(m.a==='sig'){if(jugando()&&sinArb()&&m.k===G.k&&m.p===G.d.paso){A();avanza()}return}if(!va()||G.fase!=='juicio'||p.id!==capitan()||m.k!==G.k||typeof m.a!=='string'||!(G.d.ops||[]).some(o=>o.k===m.a))return;A();m.a.startsWith('u:')?acaba('u',[m.a.slice(2)]):acaba(m.a)}

 /* ================= TELE ================= */
 const cara1=i=>{const p=ficha(i);return `<figure>${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b>${Juntos.quienes(G.j[i])}</figure>`};
 const tam=n=>n<4?n:n<5?4:n<9?8:16;
 function bandos(juega){const d=G.d,p=J().papeles,cambia=J().turnos&&p,t=tramo();
  return `<div class="crb u${d.eq.length}">${d.eq.map((e,i)=>`<div class="n${tam(e.length)} ${juega&&!p&&d.va>=0&&d.va!==i?'esp':''}" style="--c:${d.col[i]}">${d.f==='1c1'&&!p?'':`<h3>${d.f==='1c1'&&!deEquipos()?p[i]:esc(d.nom[i])+(p&&d.f!=='todos'?': '+p[cambia?(i+t)%2:i].toLowerCase():'')}</h3>`}<div>${e.map(cara1).join('')}</div></div>`).join('<i>contra</i>')}</div>`}
 const boton=(k,t)=>`<button class="btn sm ghost" data-c="${k}">${t}</button>`;
 function publico(){const l=G.d.resto;if(!l.length)return '';const jz=l.filter(r=>r.juez).map(r=>esc(ficha(r.id).n)),o=l.filter(r=>!r.juez);return `<p class="crp"><b>Jurado:</b> ${jz.join(', ')}${o.length?`. <b>Público:</b> ${o.slice(0,6).map(r=>`${esc(ficha(r.id).n)} <i>${r.rol.toLowerCase()}</i>`).join(', ')}${o.length>6?` y ${o.length-6} más`:''}`:''}</p>`}
 function tele(){
  const d=G.d,j=J(),s=letra(),i=tramo(),T=tramos()[i],pie1=x=>pie(`<span class="crx">${x}</span>`);
  if(G.fase==='juicio')return teleJuicio();
  if(s==='s'){const otras=Reglamento.pasos(j,d.f)!==j.pasos;
   return `<section class="hoja juego crj">${cab(j.nombre)}<div class="centro"><div class="card crs"><p class="note">${Sorteo.FORMATOS[d.f].n}</p>${bandos()}${publico()}${otras?`<p class="crr">${Reglamento.pasos(j,d.f).map((t,n)=>`<b>${n+1}</b> ${t}`).join(' ')}</p>`:''}${j.material?`<p class="crp"><b>Hace falta:</b> ${j.material}.</p>`:''}</div></div>${pie1(boton('sorteo','Volver a sortear'))}</section>`}
  /* la secreta: quién la tiene. Al parar el reloj ya la ven todos, para juzgar */
  const tc=d.tc,nm=i=>esc(ficha(i).n),se=tc&&tapada()?(j.id==='quiensoy'?`<p class="note">Adivina</p><div class="ans m">${nm(tc.a)}</div><p class="q2">Los demás lo veis en el móvil. ¡Que no lo mire!</p>`:`<p class="note">${j.tarjeta}</p><div class="ans m">En el móvil de ${nm(tc.v[0])}</div><p class="q2">${tc.a?'Adivina '+nm(tc.a)+'.':j.id==='labios'?'El resto del equipo, a mirarle la cara.':'Va primero en la fila; los demás, de espaldas.'}</p>`)+(sinNadie()?Date.now()-G.it.tct>=ESPERA?'<p class="note">Ningún móvil la ha recibido todavía.</p>':'':'<p class="note">✓ Ya está en el móvil</p>'):'';
  const tp=tapada(),x=se||j.mazo?se||`<p class="note">${j.tarjeta}</p>${tp?`<div class="ans m">Tarjeta tapada</div><p class="q2">${j.tapada==='reloj'?'Sale en cuanto arranque el reloj.':falta()?j.avisoTapa||Reglamento.AVISO:'Ya la ha visto quien tenía que verla.'}</p>`:`<div class="ans m">${j.mazo[Reglamento.carta(G.it.tarj,i)]}</div>`}`:`<p class="q2">${d.resto.length?j.juez:'Decidís entre todos quién gana.'}</p>`;
  return `<section class="hoja juego crj">${cab(j.nombre)}<div class="centro"><div class="card crt ${tp?'crtp':''}"><p class="lema">${T.e<0?T.t:turno(i)}</p>${x}${bandos(1)}</div></div>${G.hasta?reloj():`<p class="crq">${s==='f'?'Reloj parado':T.s+' segundos'}</p>`}${pie1((j.mazo?boton('carta','Cambiar por otra'):'')+(se&&s==='a'&&sinNadie()&&Date.now()-G.it.tct>=ESPERA?boton('ver','Enseñarla en la tele'):'')+(!secreta()&&j.tapada&&j.tapada!=='reloj'&&tp&&!falta()?boton('ver','Volver a enseñarla'):'')+(s==='f'?boton('repite','Repetir el tiempo'):'')+(s!=='f'||i<tramos().length-1?boton('fin','Ya hay ganador'):'')+boton('sentado','¿Y sentados?'))}</section>`}
 function teleJuicio(){
  const j=J(),l=salidas(),d=G.d,uno=l[0]&&l[0].p;
  return `<section class="hoja juego crj">${cab(j.nombre)}<div class="centro"><div class="card"><p class="q2">${uno?'¿Quién ha aguantado hasta el final?':j.res==='trio'?'¿Han engañado al público?':d.f==='todos'?'¿Ha salido bien?':j.res==='repartir'?'¿Qué han hecho?':'¿Quién ha ganado?'}</p><div class="${uno?'cru':'cro'}">${l.map(o=>uno?`<button data-c="u" data-id="${esc(o.p)}" aria-pressed="${(d.mar||[]).includes(o.p)}">${caraSVG(ficha(o.p).f,ficha(o.p).c)}<b>${esc(o.t)}</b></button>`:`<button data-c="${o.k}" class="${o.i===undefined?'':'eq'}" ${o.i===undefined?'':`style="--c:${d.col[o.i]}"`}>${o.i===undefined?'':`<span>${d.eq[o.i].slice(0,8).map(i=>caraSVG(ficha(i).f,ficha(i).c)).join('')}</span>`}<b>${esc(o.t)}</b><small>${o.s||GANA+' turrones cada uno'}</small></button>`).join('')}</div></div></div>
  ${d.vt?reloj():''}<div class="pie">${d.vt?Votos.nota():''}<span class="note">${d.vt?'':G.j[capitan()]?`Lo marca <b>${esc(G.j[capitan()].n)}</b> en su móvil, o tocad aquí.`:'Tocad quién ha ganado.'}</span>${boton('vuelve','Volver al juego')}${uno?`<button class="btn big red" data-c="uf">${(d.mar||[]).length?'Dar los turrones':'No ha aguantado nadie'}</button>`:''}</div></section>`}
 function fin(){
  const d=G.d,pts=d.pts||{},v=(a,b)=>(pts[b]||0)-(pts[a]||0),jug=(d.jug||[]).filter(i=>G.j[i]).sort(v),mira=lista().filter(p=>!jug.includes(p.id)&&pts[p.id]),g={};mira.forEach(p=>(g[pts[p.id]]=g[pts[p.id]]||[]).push(esc(p.n)));
  return `<div class="card"><div class="q2">${esc(d.q)}</div><div class="ans m">${esc(d.sol||'')}</div>${(d.gan||[]).length&&d.gan.length<7?`<div class="crg">${d.gan.map(i=>caraSVG(ficha(i).f,ficha(i).c)).join('')}</div>`:''}<div class="filas ${jug.length>8?'densas':''}">${jug.map((i,k)=>fila(i,'',0,k)).join('')}</div>${mira.length?`<div class="cobros">${Object.keys(g).sort((a,b)=>b-a).map(n=>`<p><b>+${n}</b> ${J().res==='trio'?'Público':porEquipos()?'Sin salir':'Quien mira, la media'}: ${g[n].join(', ')}</p>`).join('')}</div>`:''}</div>`}
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-c]');if(!b||!G||eligiendo||!va())return;A();const c=b.dataset.c,d=G.d;
  if(jugando()){
   if(c==='sorteo')otra();
   if(c==='carta'){const i=Math.min(tramo(),G.it.tarj.length-1);G.it.tarj[i]=carta(J());G.hasta=0;otroTramo(tramo())}
   if(c==='ver')ensena();if(c==='repite'){const v=G.it.ve;otroTramo(tramo());G.it.ve=v;pon(G.d.paso)}
   if(c==='fin')juzga();if(c==='sentado')toast(J().sentado)}
  else if(G.fase==='juicio'){
   if(c==='u'){const i=b.dataset.id;d.mar=(d.mar||[]).includes(i)?d.mar.filter(x=>x!==i):[...(d.mar||[]),i];tick();pintar();return}
   if(c==='uf')acaba('u',d.mar);else if(c==='vuelve'){delete d.ops;delete d.vt;G.hasta=0;fase('jugar')}else acaba(c)}});

 /* ================= MÓVIL ================= */
 function movil(p){
  const d=E.d,mios=E.uno?(p.m||[]).map(m=>m.i):[M.id],eq=(d.eq||[]).findIndex(e=>e.some(i=>mios.includes(i))),papel=(d.resto||[]).find(r=>mios.includes(r.id)),clave='cara'+E.k+E.fase+eq+(papel?papel.rol:'');
  if(E.fase==='juicio'&&E.cap===M.id&&d.ops)return[`<h2>¿Quién ha ganado?</h2>${d.ops.map(o=>`<button class="btn crm" data-m="cara" data-a="${esc(o.k)}" ${o.i===undefined?'':`style="background:${esc(d.col[o.i])}"`}>${esc(o.t)}</button>`).join('')}${d.ops[0]&&d.ops[0].k[1]===':'?'<p class="note">Si han sido varios, marcadlo en la tele.</p>':''}`,clave+d.ops.length];
  const t=E.uno?eq>=0?'Juega alguien de vuestro equipo.':'Esta ronda la miráis.':eq>=0?d.f==='todos'?'Jugáis todos.':d.f==='1c1'?'¡Te toca jugar!':d.f==='trio'?'¡Te toca! Sois tres contra el público.':'¡Te toca! Vas con '+esc(d.nom[eq])+'.':papel?papel.juez?'Eres del jurado: decidís quién gana.':'Eres público: '+esc(papel.rol.toLowerCase())+'.':'';
  const tc=E.fase==='jugar'&&d.tc,vm=tc&&mios.filter(i=>tc.v.includes(i)),bt=E.sa&&E.sig&&E.cap!==M.id?`<button class="btn big red" data-m="crsig" data-p="${esc(d.paso)}">${esc(E.sig)}</button>`:'';
  if(vm&&vm.length){
   const s=S&&S.n===tc.n?S:null,q=E.juego.slice(PRE.length),yo=q==='quiensoy',mira=E.uno?yo?mios.includes(tc.a)?'Que no lo mire '+nom1(tc.a)+'.':'':'Que lo mire solo '+nom1(vm[0])+'.':'';
   const tx=yo?nom1(tc.a)+' es…':q==='labios'?'Dila sin voz, solo con los labios':'Cuéntaselo con gestos a quien te sigue';
   return[`<div class="crvm"><p>${tx}</p><b>${!s||!s.x?'Un segundo…':s.ve?esc(s.x):'Tapada'}</b>${mira?`<p>${mira}</p>`:''}${yo?'<small>Contestad solo sí, no o a medias.</small>':''}</div>${s&&s.x?`<button class="btn ghost" data-m="crve">${s.ve?'Tapar':'Ver la tarjeta'}</button>`:''}${bt}`,clave+d.paso+tc.n+(s&&s.x?s.ve?2:1:0)]}
  if(tc)return[espera(mios.includes(tc.a)?'¡Adivinas tú!':'La tarjeta es secreta',mios.includes(tc.a)?E.juego===PRE+'quiensoy'?'Pregunta cosas de sí o no. No mires los otros móviles.':'Mira los labios de '+nom1(tc.v[0])+'.':'La tiene '+nom1(tc.v[0])+' en su móvil. '+t,eq>=0?7:1)+bt,clave+d.paso+tc.n];
  /* sin árbitro, el reloj lo lleva cualquiera; quien tiene el mando ya tiene ese botón abajo */
  if(E.sa&&E.fase==='jugar'&&E.sig&&E.cap!==M.id)return[espera('Mirad a la tele',t+' El botón lo puede tocar cualquiera.',eq>=0?7:1)+`<button class="btn big red" data-m="crsig" data-p="${esc(d.paso)}">${esc(E.sig)}</button>`,clave+d.paso];
  return[espera('Mirad a la tele',t+(E.sa?'':' El móvil no hace falta.'),eq>=0?7:1),clave]}
 /* la tarjeta en este móvil: la pide él, con una llave suya, hasta que le llega. Con un móvil por equipo sale tapada */
 let par=null,S=null,pt=0;/* S: {n: de qué tarjeta, x: el texto, ve: a la vista} */
 const nom1=i=>{const l=E.uno?E.js.flatMap(p=>(p.m||[]).map(m=>({id:m.i,n:m.n}))):E.js;return esc((l.find(x=>x.id===i)||{}).n||'otra persona')};
 const mePide=()=>{const p=E.js.find(x=>x.id===M.id),t=E.d.tc;return!!t&&!!p&&(E.uno?(p.m||[]).map(m=>m.i):[M.id]).some(i=>t.v.includes(i))};
 setInterval(async()=>{
  if(typeof M==='undefined'||!M||!E||!E.d||!redM||!redM.vivo()||E.fase!=='jugar'||!es(E.juego)||!mePide()||S&&S.n===E.d.tc.n&&S.x||Date.now()-pt<1500)return;pt=Date.now();
  try{const n=E.d.tc.n;if(!par)par=await crypto.subtle.generateKey(CURVA,false,['deriveKey']);redM.decir({t:'cara',id:M.id,k:E.k,a:'ver',n,pub:B64(await crypto.subtle.exportKey('raw',par.publicKey))})}catch(e){}},300);
 async function llega(m){
  if(!M||m.id!==M.id||!par||!E||!E.d.tc||m.n!==E.d.tc.n||S&&S.n===m.n&&S.x)return;
  try{const x=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(m.iv)},await comun(par.privateKey,m.pub,'decrypt'),de64(m.c))).trim();S={n:m.n,x,ve:!E.uno};vibra(40);pintarM()}catch(e){}}
 ACM.crve=()=>{if(S){S.ve=!S.ve;pintarM()}};
 let crT=0,crP='';setInterval(()=>{if(typeof M!=='undefined'&&M&&E&&E.d&&crP!==E.k+E.d.paso){crP=E.k+E.d.paso;crT=Date.now()}},150);
 ACM.crsig=b=>{if(Date.now()-crT<900||!mvDice({t:'cara',id:M.id,k:E.k,a:'sig',p:b.dataset.p}))return;vibra(30);b.disabled=true;setTimeout(()=>{b.disabled=false},2000)};
 const personaje=ACM.cara;/* en la sala, el mismo botón cambia de personaje (movil.js) */
 ACM.cara=b=>{if(!b.dataset.a)return personaje(b);if(!mvDice({t:'cara',id:M.id,k:E.k,a:b.dataset.a}))return;vibra(30);document.querySelectorAll('[data-m=cara]').forEach(x=>x.disabled=true);setTimeout(()=>document.querySelectorAll('[data-m=cara]').forEach(x=>x.disabled=false),2500)};

 LISTA.forEach((j,i)=>{
  if(j.mecha)return;/* La bomba ya está en la ruleta, con un móvil: bomba.js */
  const c=CASILLA[j.id]||[[j.nombre],COLORES[i%COLORES.length],j.pasos[0]],t=Reglamento.tramos(j,'2c2',2).reduce((a,x)=>a+x.s,0);
  JUEGOS.push({id:PRE+j.id,grupo:'persona',que:c[2],tono:['risa'],name:j.nombre,wl:c[0],color:c[1],seg:t+45,get min(){return min(j)},pasos:[...j.pasos,`${j.material?'Hace falta: '+j.material[0].toLowerCase()+j.material.slice(1)+'. ':''}Ganar da ${GANA} turrones. Quien mira cobra la media.`]});
  DIB[PRE+j.id]=()=>`<img class="cj" src="img/corto/pose${i%8+1}.webp" alt="" width="400" height="400">`});
 /* lo que admite el mando de la tele (mando.js) */
 /* con el resultado en pantalla: se quita lo cobrado y se vuelve a decir. Si puede ganar más de una persona, se marcan otra vez en la tele */
 const otraVez=k=>{Mando.descobra();const d=G.d;G.fase='juicio';['pts','por'].forEach(c=>delete d[c]);if(k){acaba(k);return}d.mar=(d.gan||[]).slice();d.ops=salidas().map(({k,t,i})=>({k,t,i}));d.juez=capitan();fase('juicio')};
 const corrige=()=>{if(!G.d.eq||G.d.man||!G.d.pts)return[];const l=salidas();return l[0]&&l[0].p?[{t:'Volver a decir quién ha ganado',f:()=>otraVez()}]:l.map(o=>({t:o.t,f:()=>otraVez(o.k)}))};
 JUEGOS.filter(j=>es(j.id)).forEach(j=>j.mando={contestan:()=>[],
  bandos:()=>{const d=G.d,u=l=>l.map(cobra).filter(Boolean);if(!d.eq)return[];return d.eq.length===2?d.eq.map((e,i)=>({n:d.nom[i].replace(/^Equipo /,'el equipo '),c:d.col[i],ids:u(e)})):d.f==='trio'?[{n:'los tres',c:d.col[0],ids:u(d.eq[0])},{n:'el público',ids:u(d.resto.map(r=>r.id))}]:[]},
  turno:()=>{if(!va()||!['jugar','juicio'].includes(G.fase)||letra()==='s'&&G.fase==='jugar')return[];const T=tramos();return T.length>1?[{k:'t',t:'Va el turno',va:G.fase==='juicio'?'':''+tramo(),l:T.map((t,i)=>[''+i,turno(i)])}]:[]},
  pon:(k,i)=>{if(G.fase==='juicio'){G.fase='jugar';G.k=azar(4);['ops','mar','juez','vt'].forEach(c=>delete G.d[c])}otroTramo(+i);fase('jugar')},
  mas:()=>!va()?[]:G.fase==='reveal'?corrige():G.fase==='jugar'?[...(letra()==='s'?[{t:'Volver a sortear',f:otra}]:[]),{t:'Pasar a quién ha ganado',f:juzga}]:G.fase==='juicio'?salidas().filter(o=>!o.p).map(o=>({t:o.t,f:()=>acaba(o.k)})):[]});
 const respuesta=()=>jugando()&&J().mazo&&J().tapada&&letra()!=='s'?{r:J().mazo[Reglamento.carta(G.it.tarj,tramo())],o:'',t:J().tarjeta}:null;
 return{llega,respuesta,es,va,seguir,avanza,plantea,otra,cambia,puntua:()=>acaba('nada'),quita,cambiaId,oye,tele,fin,movil,reparte,acaba,salidas}
})();
