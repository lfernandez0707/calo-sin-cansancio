/* ================= VARIOS MÓVILES POR EQUIPO: contestan a la vez y cuenta la media =================
   Solo con G.cfg.va===1 y en los juegos de JU. Con «uno por equipo» G.va no existe y nada de esto entra.
   G.va={j:juego, x:cuántos por equipo, q:[{id:'v0',i:persona,t:móvil,n,f}], k y r:respuestas de la pregunta G.k, cer, viv, cu, p}
   Para puntuar, cada casilla «v0, v1…» hace de jugador suelto: mundo() cambia G.j, G.orden y G.resp mientras corre el recuento del juego,
   y al salir reparte a cada equipo la media. En G.resp del equipo solo hay algo cuando ya han contestado todos los suyos. */
const Varios=(()=>{
 const JU=['cerca','precio','porc','pesa','linea','crono','time'],TOPE=4;let dentroM=false;
 const movil=t=>G.j[t]||G.con[t],vive=t=>{const x=t&&movil(t);return !!x&&vivo(x)};
 const suya=p=>Equipos.gente(p),deEq=s=>lista().find(p=>suya(p).some(m=>m.i===s.i))||lista().find(p=>suya(p).some(m=>m.t===s.t)),quien=s=>{const p=deEq(s),l=p?suya(p):[];return l.find(m=>m.i===s.i)||l.find(m=>m.t===s.t)};
 const viva=s=>{const m=quien(s);return !!m&&vive(m.t)},suyas=p=>G.va.q.filter(s=>deEq(s)===p);
 const act=()=>!!G&&!!G.va&&G.va.j===G.juego&&!G.desem&&unMovil()&&['jugar','suspense','reveal'].includes(G.fase);
 const resp=()=>G.va.k===G.k?G.va.r:{};
 /* cuántos contestarían ahora por equipo: 0 si se juega como siempre */
 function cuantos(g){
  if(!G||!G.cfg.va||!JU.includes(g)||!unMovil())return 0;const l=dentro();if(l.length<2)return 0;
  const n=Math.min(TOPE,...l.map(p=>p.g?p.g.filter(m=>vive(m.t)).length:1));return n>1?n:0}
 /* antes de plantear: quiénes contestan. Van turnándose los que menos veces lo han hecho */
 function prepara(){
  const x=cuantos(G.juego);if(!x){if(G.va)delete G.va;return}
  const c=G.rot=G.rot||{},q=[];
  dentro().forEach(p=>p.g.filter(m=>vive(m.t)).map((m,k)=>({m,k,c:c[m.i]||0})).sort((a,b)=>a.c-b.c||a.k-b.k).slice(0,x).sort((a,b)=>a.k-b.k).forEach(({m})=>{c[m.i]=(c[m.i]||0)+1;q.push({id:'v'+q.length,i:m.i,t:m.t,n:m.n,f:m.f})}));
  G.va={j:G.juego,x,q,k:'',r:{}}}
 function lee(s,v){
  const g=G.juego,p={id:s.id};
  if(g==='time')return !v||!isFinite(v.lat)||!isFinite(v.lon)||!isFinite(v.y)?undefined:{lat:Math.max(-85,Math.min(85,+v.lat)),lon:+v.lon,y:Math.round(+v.y)};
  if(g==='cerca')return v===null||!isFinite(+v)?undefined:+v;
  if(g==='crono')return resp()[s.id]!==undefined?undefined:Crono.recibe(p,v)||undefined;
  if(g==='linea')return Linea.recibe(v)||undefined;
  return g==='porc'?Porc.recibe(v):g==='pesa'?Pesa.recibe(v):Precio.recibe(p,v)}
 const abierta=()=>act()&&G.fase==='jugar'&&G.va.cer!==G.k;
 /* true: era una respuesta de las de aquí */
 function oye(m){
  if(m.t!=='r'||!act()||eligiendo)return false;const x=movil(m.id);if(!x)return false;x.visto=Date.now();if(!abierta()||m.k!==G.k)return true;sinc();
  const s=G.va.q.find(s=>(quien(s)||{}).t===m.id);if(!s)return true;const r=lee(s,m.v);if(r===undefined)return true;
  if(G.va.k!==G.k){G.va.k=G.k;G.va.r={}}const nuevo=G.va.r[s.id]===undefined;G.va.r[s.id]=r;if(nuevo&&!Crono.callada())tick();sinc();emitir();fichas();comprobar();return true}
 /* un equipo ha contestado cuando no falta ninguno de los suyos con el móvil encendido */
 function sinc(){
  const r=resp();lista().forEach(p=>{let l=suyas(p);
   /* tenía los móviles dormidos al plantear, o acaba de entrar: contesta con los que tenga, hasta los que tocan */
   if(!l.length){suya(p).filter(m=>vive(m.t)).slice(0,G.va.x).forEach(m=>G.va.q.push({id:'v'+G.va.q.length,i:m.i,t:m.t,n:m.n,f:m.f}));l=suyas(p);if(!l.length)return}
   let h=l.filter(s=>r[s.id]!==undefined);const f=l.filter(s=>r[s.id]===undefined&&viva(s));
   /* se han apagado todos los que contestaban: sigue quien quede */
   if(!h.length&&!f.length){const m=suya(p).find(m=>vive(m.t));if(m)Object.assign(l[0],{i:m.i,t:m.t,n:m.n,f:m.f});return}
   if(h.length&&!f.length)G.resp[p.id]=r[h[0].id];else delete G.resp[p.id]})}
 function late(){if(abierta())sinc()}
 /* se acaba el tiempo: vale lo que haya. Quien tenía el móvil apagado y no contestó no cuenta */
 function llena(){
  if(!abierta())return;const r=resp();G.va.cer=G.k;G.va.viv=G.va.q.filter(viva).map(s=>s.id);
  lista().forEach(p=>{const h=suyas(p).find(s=>r[s.id]!==undefined);if(h)G.resp[p.id]=r[h.id];else if(suyas(p).length)delete G.resp[p.id]})}
 const gente=()=>Object.fromEntries(G.va.q.map(s=>{const p=deEq(s);return p&&[s.id,{id:s.id,n:s.n,f:s.f,c:p.c,s:p.s,e:p.e,visto:Date.now()}]}).filter(Boolean));
 function mundo(f){
  if(dentroM)return f();const J=G.j,O=G.orden,R=G.resp,N=G.n,k=G.k,F=fase,P=repartir,r=resp(),v=gente(),rs={};let ff='',pts=null,o;
  G.va.q.forEach(s=>{const p=deEq(s);if(p&&R[p.id]!==undefined&&r[s.id]!==undefined)rs[s.id]=r[s.id]});
  dentroM=true;G.j=v;G.orden=Object.keys(v);G.resp=rs;G.n=G.orden.length;G.cfg.eq=0;fase=x=>{ff=x};repartir=x=>{pts=x};
  try{o=f()}finally{dentroM=false;G.j=J;G.orden=O;G.resp=G.k===k?R:{};G.n=N;G.cfg.eq=1;fase=F;repartir=P}
  if(pts)repartir(media(pts,R));else if(ff)fase(ff);return o}
 function media(pts,R){
  const r=resp(),v=G.va,out={},pe=v.j==='pesa',ha=s=>pe?(G.d.ac||{})[s.id]!==undefined:r[s.id]!==undefined;v.p=pts;v.cu=[];
  lista().forEach(p=>{if(!pe&&R[p.id]===undefined)return;const l=suyas(p).filter(s=>ha(s)||(v.viv||[]).includes(s.id));if(!l.length||!l.some(ha))return;v.cu.push(...l.map(s=>s.id));
   const n=Math.round(l.reduce((a,s)=>a+(pts[s.id]||0),0)/l.length);if(n)out[p.id]=n});return out}
 const cuenta=p=>suyas(p).filter(s=>(G.va.cu||[]).includes(s.id)).length;

 /* ---- enganches: todos devuelven lo de siempre si no toca ---- */
 plantear=(f=>()=>{prepara();f()})(plantear);
 cerrar=(f=>()=>act()?mundo(f):f())(cerrar);
 Pesa.cierra=(f=>()=>act()?mundo(f):f())(Pesa.cierra);
 Pesa.vence=(f=>()=>{if(!act())return f();if(!Pesa.espera())return false;Pesa.cierra();return true})(Pesa.vence);
 {const m=juego('pesa').mando,f=m.recalcula;m.recalcula=(R,s,q,r)=>{if(!act())return f(R,s,q,r);const de=l=>G.va.q.filter(x=>l.includes((deEq(x)||{}).id)).map(x=>x.id);const a=de(s),c=de(q);return mundo(()=>f(R,a,c,r))}}
 pintar=(f=>()=>{
  if(!act()||G.d.man||dentroM)return f();const J=G.j,p=G.d.pts,x=G.final?2:1;G.j={...J,...gente()};
  if(p&&G.fase==='reveal')G.d.pts={...p,...Object.fromEntries(Object.entries(G.va.p||{}).map(([i,n])=>[i,n*x]))};
  try{f()}finally{G.j=J;if(p)G.d.pts=p}
  if(G.fase==='reveal'&&p){const l=lista().filter(cuenta),c=document.querySelector('.centro .card .filas'),h=document.createElement('div');h.className='vame'+(l.length>3?' vam4':'');h.style.setProperty('--n',l.length>4?Math.ceil(l.length/2):l.length);
   h.innerHTML=l.sort((a,b)=>(p[b.id]||0)-(p[a.id]||0)).map(e=>`<span style="--c:${e.c}"><b>${esc(e.n)}</b><i>${cuenta(e)>1?'Media de '+cuenta(e):'Una respuesta'}</i><strong>+${p[e.id]||0}</strong></span>`).join('');
   if(c)c.before(h);else{const k=document.querySelector('.centro .revt>div')||document.querySelector('.centro .card');if(k)k.append(h)}encaja()}})(pintar);
 const falta=p=>{if(!abierta()||Pesa.espera())return '';const r=resp(),l=suyas(p).filter(s=>r[s.id]===undefined&&viva(s)).length;return l?`<em class="vafa">${l===1?'Falta 1':'Faltan '+l}</em>`:''};
 const para=()=>act()?{x:G.va.x,q:G.va.q.map(s=>{const p=deEq(s),m=quien(s);return p&&{id:s.id,t:m.t,n:s.n,e:p.id,ok:resp()[s.id]!==undefined?1:0,m:cuenta(p)}}).filter(Boolean)}:undefined;
 const pasos=g=>{const n=cuantos(g.id);return n?[...g.pasos,`Contestan ${n} móviles por equipo y el equipo se lleva la media.`]:null};
 const boton=()=>`<button class="btn sm ghost" data-aj="va:${G.cfg.va?0:1}" aria-pressed="${!!G.cfg.va}">Contesta: ${G.cfg.va?'varios':'uno por equipo'}</button>`;
 const enSala=()=>unMovil()&&lista().some(p=>p.g&&p.g.filter(m=>m.t).length>1)?boton():'';

 /* ================= MÓVIL ================= */
 /* a quien le toca contestar, el estado le llega como si llevara el equipo */
 function llega(m){
  if(!m.va)return;const s=m.va.q.find(s=>s.t===M.id);if(!s){/* lleva el equipo y esta vez no le toca: nada que contestar */const p=m.js.find(p=>p.id===M.id);if(p)p.ok=true;return}const d=m.d||{};
  ['res','por','v','ac','ra','mr'].forEach(c=>{const o=d[c];if(o&&o[s.id]!==undefined)o[M.id]=o[s.id]});if(d.pts&&s.e!==M.id)d.pts[M.id]=d.pts[s.e]||0;
  const k=m.js.findIndex(p=>p.id===s.e);if(k<0)return;
  if(s.e===M.id)m.js[k].ok=!!s.ok;else{const c=(m.otros||{})[M.id];if(!c)return;m.js[k]={...m.js[k],id:M.id,ses:c.ses,ok:!!s.ok};delete m.otros[M.id];M.acompana=0}}
 const yoVa=()=>E.va&&E.va.q.find(s=>s.t===M.id),quienes=e=>Juntos.y(E.va.q.filter(s=>s.e===e).map(s=>s.n));
 const turno=e=>`<div class="espera"><h2>Ahora ${E.va.q.filter(s=>s.e===e).length>1?'contestan':'contesta'} ${esc(quienes(e))}</h2><p>Os vais turnando en cada ronda. Cuenta la media.</p></div>`;
 function pinta(h,clave){
  if(!E.va)return null;const s=yoVa();
  if(E.fase==='jugar'){if(!s)return[turno(M.id),'vano'+E.k];const n=E.va.q.filter(x=>x.e===s.e).length;return[(n>1?`<p class="vam">Contestáis ${n} de tu equipo: cuenta la media</p>`:'')+h,'va'+n+(clave||h)]}
  if(E.fase==='reveal'&&s&&s.m>1&&!E.d.man)return[h+`<p class="vam">Es la media de ${s.m} respuestas de tu equipo.</p>`,clave&&clave+'va'];return null}
 /* el que acompaña y no contesta esta vez */
 const otro=p=>E.va&&E.fase==='jugar'?turno(p.id):'';
 return{JU,act,oye,late,llena,falta,para,pasos,boton,enSala,llega,pinta,otro,cuantos}
})();
