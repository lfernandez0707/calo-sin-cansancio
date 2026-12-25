/* ================= PROBAR: una ronda de prueba desde el cartel de reglas, como la práctica de Wii Party =================
   Vale para todos los juegos sin que hagan nada: es una ronda normal, pero antes se copia la partida (G.prueba) y al volver
   al cartel se deja como estaba. No cuenta como ronda, no gasta papeles y anotar() no suma nada, así que quien entra a media
   prueba lo hace con los turrones de verdad. Las preguntas que salen quedan vistas (cada juego las apunta fuera de G).
   G.prueba se guarda con G: si se recarga la tele, sigue siendo prueba.
   Todo sale por fin(): el resultado, «Dejar la prueba», saltar la ronda o quedarse sin gente. Por eso va cargado el último,
   envolviendo las funciones de tele.js y pasar.js: lo que otro modo (La isla) cambie por dentro se mira después. */
const Probar=(()=>{
 /* prt: precios ya vistos; rf: a quién le toca el rosco fácil */const SIGUE=['codigo','j','orden','fuera','con','deja','meq','cfg','cap','v','isla','prueba','vez','prt','rf','md','pausa'],MARCA=['s','racha','mx','gan','sub','ya'];
 const va=()=>typeof G!=='undefined'&&!!G&&!!G.prueba,sello0=()=>G.hechos.length+G.juego;
 const puede=()=>G.fase==='cartel'&&!G.prueba,texto=()=>G.probado===sello0()?'Probar otra vez':'Probar';
 const gente=()=>[...Object.values(G.j),...Object.values(G.fuera).map(x=>x.p)];
 function empieza(){
  if(!puede())return;if(faltan()){toast('Para «'+juego(G.juego).name+'» hacen falta '+minDe(juego(G.juego))+'.');return}
  const g={},j={};Object.keys(G).forEach(c=>{if(!SIGUE.includes(c))g[c]=G[c]});gente().forEach(p=>{j[p.id]={};MARCA.forEach(c=>j[p.id][c]=p[c])});
  G.prueba=JSON.parse(JSON.stringify({g,j}));G.ronda=0;sello('¡De prueba!');ronda()}
 function fin(){
  const z=G.prueba;if(!z)return;repite=[];clearTimeout(cierre);cierre=0;clearTimeout(tPaso);
  Object.keys(G).forEach(c=>{if(!SIGUE.includes(c))delete G[c]});delete G.vez;Object.assign(G,z.g);G.prueba=null;
  gente().forEach(p=>{const x=z.j[p.id];if(x)MARCA.forEach(c=>{if(x[c]===undefined)delete p[c];else p[c]=x[c]})});
  lista().filter(p=>!z.j[p.id]).forEach(p=>nivelar(p.id));/* quien ha entrado mientras tanto */
  G.probado=sello0();G.resp={};G.d={};G.hasta=0;G.k=azar(4);music('ambiente');fase('cartel')}
 /* ---- la partida: lo único que se desvía mientras dura la prueba ---- */
 const antes=(f,x)=>function(...a){return va()?x(f,...a):f(...a)};
 fase=antes(fase,(f,x)=>['ruleta','tabla','podio'].includes(x)?fin():f(x));
 irTabla=antes(irTabla,fin);podio=antes(podio,fin);
 ronda=antes(ronda,f=>G.ronda||faltan()?fin():f());/* otra() la repite: deja G.ronda a 0 */
 seguir=antes(seguir,f=>G.fase==='reveal'?fin():f());
 saltar=antes(saltar,(f,q)=>{fin();if(q==='juego')f(q)});
 textoSeguir=antes(textoSeguir,f=>G.fase==='reveal'?'Volver a las reglas':f());
 anotar=antes(anotar,()=>{if(G.juego==='todo')Todo.asienta();G.nota='Era una prueba: estos turrones no cuentan.'});
 limpiar=(f=>()=>{G.prueba=null;G.probado='';f()})(limpiar);
 /* quien cambia de móvil a media prueba, también en la copia; las parejas ya jugadas llevan los dos identificadores juntos */
 cambiarId=antes(cambiarId,(f,v,n)=>{f(v,n);const c=/^[0-9a-f]{12,}$/.test(v)?[v,n]:[JSON.stringify(v),JSON.stringify(n)];G.prueba=JSON.parse(JSON.stringify(G.prueba).split(c[0]).join(c[1]))});
 oir=(f=>m=>{
  if(!m||m.t!=='prueba'){f(m);return}const p=!eligiendo&&G.j[m.id];if(!p)return;p.visto=Date.now();
  if(m.id!==capitan()||m.k!==G.k)return;if(m.a==='va'&&puede()){A();empieza()}if(m.a==='deja'&&G.prueba){A();fin()}})(oir);
 /* ---- la tele: el botón del cartel, y el sello con su salida en la esquina ---- */
 const boton=()=>`<button class="btn big probar" data-pr="va">${texto()}</button>`;
 pasarPinta=(f=>()=>{f();const si=!!G.prueba;document.body.classList.toggle('enprueba',si);let e=$('prueba');
  if(!e){if(!si)return;e=document.createElement('div');e.id='prueba';e.innerHTML='<b>Prueba</b><button class="btn sm" data-pr="deja">Dejar la prueba</button>';document.body.appendChild(e)}e.hidden=!si})(pasarPinta);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-pr]');if(!b||!G||eligiendo)return;A();if(b.dataset.pr==='va')empieza();else fin()});
 /* ---- el móvil. En E.prueba: 1, es una prueba; 2, se puede probar; 3, probar otra vez ---- */
 const paraMovil=()=>G.prueba?1:G.fase!=='cartel'?0:texto()==='Probar'?2:3;
 const cinta=()=>E.prueba===1?`<p class="mvprueba"><b>Prueba</b> ${E.fase==='reveal'?'No cuentan':'Sin turrones'}</p>`:'';
 function mando0(f){
  const x=E.prueba;if(!x||E.cap!==M.id)return f();const sal=E.sal;if(x===1)E.sal=[];const h=f();E.sal=sal;/* dejar la prueba ya es saltársela */
  const b=x===1?'<button class="btn ghost" data-m="prueba" data-a="deja">Dejar la prueba</button>':`<button class="btn" data-m="prueba" data-a="va">${x===2?'Probar':'Probar otra vez'}</button>`;
  const i=h.indexOf('<button class="btn ghost" data-m="salta"');if(i>0)return h.slice(0,i)+b+h.slice(i);/* junto a «¡A jugar!» */
  return h?h.replace(/<\/div>$/,b+'</div>'):`<div class="mandom">${b}</div>`}
 ACM.prueba=b=>{if(!mvDice({t:'prueba',a:b.dataset.a,id:M.id,k:E.k}))return;b.disabled=true;setTimeout(()=>b.disabled=false,2500);vibra(30)};
 return{va,empieza,fin,boton,paraMovil,cinta,mando:mando0}
})();
