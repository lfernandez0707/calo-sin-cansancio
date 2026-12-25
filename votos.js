/* ================= VOTOS: sin árbitro, lo que hay que juzgar se decide entre todos en el móvil =================
   Para los juegos con fase «juicio» en los que no hay una respuesta que la tele pueda comprobar: los de en persona (c_*), «Busca y trae»,
   el reto relámpago y el «¿Quién de nosotros?» a mano alzada. Solo sin árbitro (sinArb(), en tele.js); con árbitro no hace nada.
   Un voto es una lista de textos: a quién se elige, lo que se tacha («n:…») o lo más original («o:…»). Los votos viven en G.vot, solo en la
   tele. A los móviles va G.d.vt (el tipo) y G.d.hv, {id: número del último voto recibido}: así cada móvil repite el suyo hasta que llega.
   Se cierra cuando han votado todos los que están o se acaba el tiempo. */
const Votos=(()=>{
 const SEG={cara:30,quien:25,busca:50,reto:45};
 /* donde se juzga quién lo ha hecho mejor vota solo el público, si lo hay: nadie se vota a sí mismo */
 const GUSTO=['anuncio','doblaje','palabra','espejo','objeto','cancion'/* aquí, además, alguien levanta la mano */],gusto=id=>GUSTO.includes(String(id).replace(/^c_/,''));
 const tipo=()=>Cara.va()?'cara':['busca','reto','quien'].includes(G.juego)?G.juego:'';
 const va=()=>typeof G!=='undefined'&&!!G&&G.fase==='juicio'&&!!G.d.vt&&!!G.vot;
 /* quién es público: con un móvil por equipo, los móviles sin nadie jugando; por equipos, antes los de otros equipos que los compañeros */
 function publico(){
  const van=G.d.eq.flat();if(unMovil())return dentro().filter(p=>!(p.m||[]).some(m=>van.includes(m.i))).map(p=>p.id);
  const l=dentro().filter(p=>!van.includes(p.id));if(!porEquipos())return l.map(p=>p.id);
  const e=van.map(i=>(G.j[i]||{}).e),f=l.filter(p=>!e.includes(p.e));return(f.length?f:l).map(p=>p.id)}
 /* justo antes de fase('juicio'): true si se vota */
 function abre(){
  const t=tipo();if(!sinArb()||!t||!dentro().length)return false;
  G.vot={};fin=0;Object.assign(G.d,{vt:t,hv:{},juez:''});if(t==='cara'&&gusto(G.juego)){const l=publico();if(l.length)G.d.solo=l;else delete G.d.solo}else delete G.d.solo;
  G.tot=SEG[t];G.hasta=Date.now()+G.tot*1000;return true}
 const votan=()=>dentro().filter(p=>!G.d.solo||G.d.solo.includes(p.id)),listos=()=>votan().filter(p=>G.vot[p.id]&&G.vot[p.id].f).length;
 let fin=0;
 function oye(p,m){
  if(!va()||m.k!==G.k||!Array.isArray(m.x)||!(m.s>0)||G.d.solo&&!G.d.solo.includes(p.id))return;const ya=G.vot[p.id];if(ya&&ya.s>=m.s){emitir();return}
  G.vot[p.id]={x:m.x.slice(0,120).map(String),f:m.f?1:0,s:m.s};G.d.hv[p.id]=m.s;if(m.f&&!(ya&&ya.f))tick();cuenta();emitir();mira()}
 const mira=()=>{if(!va()||!votan().length||listos()<votan().length){fin=0;return}if(!fin){const k=G.k;fin=setTimeout(()=>{fin=0;if(va()&&G.k===k&&!eligiendo&&votan().length&&listos()>=votan().length)cierra()},1000)}};
 const vence=()=>{if(!va())return false;cierra();return true};
 const suma=l=>{const n={};l.forEach(x=>n[x]=(n[x]||0)+1);return n},arriba=n=>{const mx=Math.max(0,...Object.values(n));return mx?Object.keys(n).filter(x=>n[x]===mx):[]};
 /* ¿lo rechaza más de la mitad de los demás? */
 const cae=(que,dueno)=>{const l=Object.entries(G.vot).filter(([i])=>i!==dueno&&G.j[i]);return l.filter(([,v])=>v.x.includes(que)).length*2>l.length};
 function cierra(){
  const t=G.d.vt,V=Object.values(G.vot);clearTimeout(fin);fin=0;G.hasta=0;
  if(t==='cara'){
   const ops=G.d.ops.map(o=>o.k),top=arriba(suma(V.flatMap(v=>v.x.slice(0,1)).filter(x=>ops.includes(x))));
   if(top.length>1&&ops.includes('rr')&&!G.d.rv){G.d.rv=1;abre();G.k=azar(4);toast('No coincidís: votad otra vez');pintar();emitir();return}
   ['vt','hv','solo','rv'].forEach(c=>delete G.d[c]);
   if(!top.length)Cara.acaba('nada');else if(top[0].startsWith('u:'))Cara.acaba('u',top.map(x=>x.slice(2)));
   else Cara.acaba(top.length===1?top[0]:['e','cs','ts','rr'].find(k=>ops.includes(k))||top[0]);return}
  if(t==='quien'){const top=arriba(suma(V.flatMap(v=>v.x.slice(0,1))));G.d.op.forEach(o=>o.si=top.includes(o.id))}
  if(t==='reto')G.d.op.forEach(o=>o.items.forEach((x,i)=>{x.no=!x.rep&&cae('n:'+o.id+':'+i,o.id)}));
  if(t==='busca'){G.d.op.forEach(o=>o.si=!cae('n:'+o.id,o.id));const n=suma(Object.entries(G.vot).flatMap(([i,v])=>v.x.filter(x=>x.startsWith('o:')&&x!=='o:'+i).slice(0,1))),mx=arriba(n);G.d.ori=(G.d.op.find(o=>o.si&&mx.includes('o:'+o.id))||{}).id||''}
  ['vt','hv'].forEach(c=>delete G.d[c]);puntuarJuicio()}
 /* ---- la tele ---- */
 const texto=()=>{const n=votan().length;return `${listos()} de ${n} ${n===1?'ha votado':'han votado'}`};
 const nota=()=>`<span class="note">${G.d.solo?'Vota el público, en el móvil.':'Votáis todos, en el móvil.'} <b id="vtn">${texto()}</b></span>`;
 const cuenta=()=>{const e=$('vtn');if(e)e.textContent=texto()};
 const late=()=>{if(va()){cuenta();mira()}};

 /* ================= MÓVIL ================= */
 let W=null;/* {k,x,f,s,t}: mi voto */
 const mio=()=>W&&E&&W.k===E.k&&W.vt===E.d.vt?W:null,tengo=x=>!!mio()&&W.x.includes(x),nm=id=>(E.js.find(x=>x.id===id)||{}).n||'';
 const manda1=()=>{W.t=Date.now();redM.decir({t:'voto',id:M.id,k:W.k,x:W.x,f:W.f,s:W.s})};
 function pon(x,f){if(!redM||!redM.vivo()){toast('Sin conexión. Espera un momento.');return}W={k:E.k,vt:E.d.vt,x,f:f?1:0,s:Math.max(Date.now(),(W&&W.s||0)+1),t:0};vibra(25);manda1();pintarM()}
 setInterval(()=>{if(typeof M==='undefined'||!M||typeof E==='undefined'||!E||!E.d||!mio()||E.fase!=='juicio'||!redM||!redM.vivo())return;if((E.d.hv||{})[M.id]!==W.s&&Date.now()-W.t>1200)manda1()},400);
 const LARGO={busca:1,reto:1};
 function movil(p){
  const d=E.d,t=d.vt,v=mio(),clave='vota'+E.k+t+(v?v.s:'')+Object.keys(d.hv||{}).length;
  if(d.solo&&!d.solo.includes(M.id))return[espera('Ahora vota el público','A ver qué dicen.',4),clave];
  if(v&&v.f&&LARGO[t])return[`${espera('Voto enviado','Esperando a los demás.',4)}${tiempo()}<button class="btn ghost" data-m="vtotra">Cambiar mi voto</button>`,clave];
  const pie0=v&&v.f?'<p class="llego">✓ Votado. Puedes cambiarlo hasta que voten todos.</p>':'';
  if(t==='cara')return[`<div class="pm"><h2>${(d.ops[0]||{}).k&&d.ops[0].k[1]===':'?'¿Quién ha aguantado más?':d.ops.some(o=>o.k==='cs')?'¿Ha salido bien?':d.ops.some(o=>o.k==='ts')?'¿Han engañado al público?':d.ops.some(o=>o.k==='rr')?'¿Qué han hecho?':'¿Quién ha ganado?'}</h2>${tiempo()}</div>${d.ops.map(o=>`<button class="btn crm vtb" data-m="vtuno" data-id="${esc(o.k)}" aria-pressed="${tengo(o.k)}" ${o.i===undefined?'':`style="background:${esc(d.col[o.i])}"`}>${esc(o.t)}</button>`).join('')}${pie0}`,clave];
  if(t==='quien')return[`<div class="pm"><h2>¿A quién habéis señalado más?</h2>${tiempo()}</div><p class="qm">${esc(d.q)}</p>${d.op.map(o=>`<button class="juz ${tengo(o.id)?'si':''}" data-m="vtuno" data-id="${esc(o.id)}" aria-pressed="${tengo(o.id)}"><span></span><b>${esc(o.n)}</b><i>${tengo(o.id)?'✓':''}</i></button>`).join('')}${pie0}`,clave];
  const listo='<button class="btn big red" data-m="vtlisto">Votar</button>';
  if(t==='reto')return[`<div class="pm"><h2>¿Algo que no valga?</h2>${tiempo()}</div><p>Categoría: ${esc(d.q)}. Tacha lo que no valga: cae si lo tacha más de la mitad.</p>${d.op.filter(o=>o.id!==M.id&&o.items.length).map(o=>`<div class="tach"><span>${esc(nm(o.id))}</span>${o.items.map((x,i)=>{const c='n:'+o.id+':'+i;return `<button class="${x.rep||tengo(c)?'no':''}" ${x.rep?'disabled':''} data-m="vtmas" data-id="${esc(c)}">${esc(x.tx)}</button>`}).join('')}</div>`).join('')}${listo}`,clave];
  return[`<div class="pm"><h2>¿Vale lo que traen?</h2>${tiempo()}</div><p class="qm">${esc(d.q)}</p>${d.op.filter(o=>o.id!==M.id).map(o=>{const n=esc(((d.rep&&d.rep[o.id]&&(E.js.find(x=>x.id===o.id)||{}).m||[]).find(m=>m.i===d.rep[o.id])||{}).n||nm(o.id)),no=tengo('n:'+o.id),or=tengo('o:'+o.id);return `<div class="buz ${no?'no':''}"><b>${n}</b><button data-m="vtmas" data-id="${esc('n:'+o.id)}" aria-pressed="${!no}">${no?'✗ No vale':'✓ Vale'}</button><button data-m="vtmas" data-id="${esc('o:'+o.id)}" class="${or?'vto':''}" aria-pressed="${or}">★ Original</button></div>`}).join('')||'<p>Solo tú has traído algo: ¡enséñalo!</p>'}<p class="note">Lo tuyo lo votan los demás.</p>${listo}`,clave]}
 Object.assign(ACM,{vtuno:b=>pon([b.dataset.id],1),vtlisto:()=>pon(mio()?W.x:[],1),vtotra:()=>pon(W?W.x:[],0),
  /* la estrella es solo una, y lo que no vale no puede ser lo más original */
  vtmas:b=>{const c=b.dataset.id,l=mio()?W.x:[],si=!l.includes(c);let q=l.filter(x=>x!==c);if(si){if(c[0]==='o'&&E.d.vt==='busca')q=q.filter(x=>x[0]!=='o'&&x!=='n:'+c.slice(2));if(c[0]==='n'&&E.d.vt==='busca')q=q.filter(x=>x!=='o:'+c.slice(2));q.push(c)}pon(q,0)}});
 {const j=juego('reto'),p=j.pasos;Object.defineProperty(j,'pasos',{configurable:true,get:()=>sinArb()?p.map(x=>x.startsWith('El jurado')?'Tacháis entre todos, en el móvil: cae lo que tache más de la mitad.':x):p})}
 return{abre,va,oye,vence,cierra,late,nota,movil,gusto}})();
