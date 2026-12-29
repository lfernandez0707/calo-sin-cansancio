/* Juega partidas completas con la tele y los móviles reales en marcos. Uso: partida.html?caso=doce
   El resultado queda en window.RESULTADO (lo lee ejecutar.mjs). */
const NOMBRES=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo','Inés','Jon','Kira','Leo','Mara','Nico','Olga','Pau'];
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
let red,errores,notas,salas,inicio;
const almacenes={};
const PRUEBA=window.PRUEBA={
 almacen:k=>almacenes[k]||(almacenes[k]=new Map()),
 error(q,t){const x=q+' · '+t;if(!errores.includes(x)){errores.push(x);apunta('✗ '+x)}},
 rapido:()=>red.op.red!=='real',
 conectar:(...a)=>red.conectar(...a)};
function apunta(t){const s=inicio?((Date.now()-inicio)/1000).toFixed(1).padStart(6):'';const d=document.createElement('div');d.textContent=s+'  '+t;document.getElementById('registro').append(d);console.log('[prueba]'+s+'  '+t)}
function comprueba(ok,t){notas.push({ok:!!ok,t});apunta((ok?'✓ ':'✗ ')+t);return !!ok}
async function hasta(f,ms,que){const t=Date.now();for(;;){let v;try{v=f()}catch(e){}if(v)return v;if(Date.now()-t>ms){if(que)comprueba(false,'No llega: '+que);return null}await pausa(100)}}
function marco(q,clase,hash,padre){const c=document.createElement('div');c.className='caja '+clase;const f=document.createElement('iframe');f.allow='autoplay';f.src='marco.html?q='+encodeURIComponent(q)+hash;c.append(f);const s=document.createElement('small');s.textContent=q;c.append(s);padre.append(c);return f}

/* varios por equipo: en cada ronda, cuántos han contestado de verdad, que se turnen y que el equipo cobre la media */
async function secretas(s){/* en cada turno se mira la tele, los móviles y todo lo que se ha repartido por la sala */
 const texto=e=>e?e.innerText||e.textContent:'',app=()=>texto(s.tele.contentDocument.getElementById('app')),carta=()=>lee(s.tele,"JuegosCara.find(j=>'c_'+j.id===G.juego).mazo[G.it.tarj[Math.min(parseInt(G.d.paso.slice(1)),G.it.tarj.length-1)]]"),vistos=[];
 const mios=r=>s.G.cfg.eq===1?(s.G.j[r.M.id].m||[]).map(m=>m.i):[r.M.id];
 for(let n=0;n<s.op.juegos.length;n++){
  await hasta(()=>s.G.fase==='jugar'&&s.G.d.eq&&!vistos.includes(s.G.juego),60000,'otro juego con tarjeta');vistos.push(s.G.juego);s.pausada=true;
  if(s.G.d.paso==='s0'){lee(s.tele,'Cara.avanza()')}const t='«'+s.G.juego+'»: ',tc=s.G.d.tc,x=carta(),ve=s.robots.filter(r=>mios(r).some(i=>tc.v.includes(i))),no=s.robots.filter(r=>!ve.includes(r));
  comprueba(ve.length>0&&await hasta(()=>ve.every(r=>r.q('.crvm')&&!/Un segundo/.test(texto(r.q('.crvm')))),9000),t+'le llega a quien toca ('+ve.length+' de '+s.robots.length+')');
  if(s.G.cfg.eq===1){comprueba(ve.every(r=>!texto(r.q('.crvm')).includes(x)),t+'con un móvil por equipo sale tapada');ve.forEach(r=>r.toca('[data-m=crve]'));await pausa(300)}
  comprueba(ve.every(r=>texto(r.q('.crvm b')).trim()===x),t+'y la ve bien');
  comprueba(no.every(r=>!r.q('.crvm')&&!r.marco.contentDocument.body.textContent.includes(x)),t+'los demás no la ven');comprueba(!app().includes(x)&&/✓ Ya está/.test(app()),t+'la tele no la enseña y avisa de que ha llegado');
  comprueba(!s.robots.some(r=>JSON.stringify(r.E).includes(x)),t+'ni viaja en lo que reciben todos');
  if(n===0){const r=ve[0];r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();comprueba(await hasta(()=>!r.marco.contentWindow.__vieja&&r.q('.crvm')&&!/Un segundo/.test(texto(r.q('.crvm'))),20000),t+'si recarga su móvil, le vuelve a llegar');
   await s.recargaTele();comprueba(await hasta(()=>s.G.fase==='jugar'&&s.G.d.tc&&!app().includes(x)&&/En el móvil|Adivina/.test(app()),9000),t+'al recargar la tele sigue sin salir')}
  lee(s.tele,'Cara.avanza()');await pausa(300);comprueba(s.G.d.paso[0]==='c'&&!app().includes(x),t+'con el reloj en marcha, tampoco');lee(s.tele,'Cara.avanza()');await pausa(300);comprueba(app().includes(x),t+'al parar el reloj la ven todos, para juzgar');
  s.pausada=false}}
async function varios1(s){
 const G=()=>s.G,vio={},malas=[];let n=0,k='',falta=0;const t=setInterval(()=>{const g=G();if(!g||!g.va)return;if(g.fase==='jugar'&&lee(s.tele,"document.querySelector('.vafa')"))falta=1;
  if(g.fase!=='reveal'||g.k===k)return;k=g.k;n++;g.va.q.forEach(q=>vio[q.n]=(vio[q.n]||0)+1);const p=g.va.p||{},e=lee(s.tele,'lista().map(p=>[p.id,G.va.q.filter(q=>p.g.some(m=>m.i===q.i)).map(q=>q.id)])');
  e.forEach(([i,q])=>{const l=q.filter(x=>(g.va.cu||[]).includes(x)),m=l.length?Math.round(l.reduce((a,x)=>a+(p[x]||0),0)/l.length)*(g.final?2:1):0;if((g.d.pts[i]||0)!==m)malas.push([g.juego,i,g.d.pts[i],m].join(' '))});if(g.va.x!==2)malas.push('x '+g.va.x)},100);
 if(s.op.juegos.includes('cerca')&&!s.op.isla){await enFase(s,'jugar');await pausa(700);await s.recargaTele();comprueba(!!G().va&&G().va.q.length===6,'al recargar la tele a media pregunta siguen contestando los mismos');
  await enFase(s,'reveal');await enFase(s,'jugar');const r=s.robots.find(r=>G().con[r.M.id]);await s.cambia(r,true);await pausa(25000);await s.cambia(r,false)}
 await hasta(()=>G().fase==='podio',400000);clearInterval(t);comprueba(n>3&&!malas.length,n+' rondas con la media bien '+malas.slice(0,5).join(' | '));comprueba(Object.keys(vio).length===8,'han contestado los ocho: '+JSON.stringify(vio));comprueba(falta,'la tele dice cuántos faltan');}
class Sala{
 constructor(id,n,op={}){Object.assign(this,{id,n,op,robots:[],fases:[],retrasos:[],rondas:[],pausada:!!(op.uno||op.azar||op.forma),jn:n,ausentes:new Set()});this.div=document.createElement('div');this.div.className='sala';document.getElementById('salas').append(this.div)}
 get G(){return lee(this.tele,'G')}
 puedeSeguir(E){return !this.pausada&&(E.fase!=='sala'||E.js.length>=this.jn)&&E.fase!=='podio'}
 async abrir(){
  this.tele=marco(this.id+'·tele','tele','#tele',this.div);
  if(!await hasta(()=>this.G&&lee(this.tele,'red&&red.vivo()'),20000,'la tele de '+this.id+' se conecta'))return false;
  lee(this.tele,'S.muted=true');this.codigo=this.G.codigo;apunta(this.id+': tele lista, sala '+this.codigo);
  if(!(this.op.juegos||[]).some(j=>/^c_/.test(j)))lee(this.tele,"G.cfg.juegos=G.cfg.juegos.filter(j=>!/^c_/.test(j))");/* los de Cara a cara tienen sus casos */
  if(this.op.tres)lee(this.tele,'G.cfg.rondas=3');/* casos con guion de tres rondas, aunque el juego tenga menos: las de verdad se miran en rondas.mjs */
  if(this.op.antes)lee(this.tele,this.op.antes);
  if(this.op.juegos)lee(this.tele,`G.cfg.juegos=${JSON.stringify(this.op.juegos)}`);
  for(let i=0;i<this.n;i++){this.entra(NOMBRES[i]);await pausa(this.n>6?250:500)}
  this.reloj=setInterval(()=>this.vigila(),100);
  return !!await hasta(()=>this.G.orden.length===this.n,60000,this.n+' jugadores en '+this.id)&&this.forma()}
 /* los equipos, como en la mesa. uno: cada móvil con más gente sin móvil (op.gente en total, 2 si no se dice). azar: tantos equipos, con el botón de la tele */
 async forma(){
  const op=this.op;if(!op.uno&&!op.azar)return true;await hasta(()=>this.robots.every(r=>r.yo),20000,'todos en la sala');
  if(op.uno){const n=lee(this.tele,`(()=>{lista().map(p=>p.id).forEach((id,i)=>{for(let k=1;k<${op.gente||2};k++){const x='x'+(100+i*10+k);for(let t=0;t<200&&!Equipos.busca(x);t++)Equipos.apunta([{i:x,n:'Más '+i+k,f:Retrato.azar()}]);Equipos.mover([x],id)}});Equipos.olvida();pintar();emitir();return lista().filter(p=>p.g&&p.g.length===${op.gente||2}).length})()`);if(!comprueba(n===this.n,this.id+': '+n+' equipos de '+(op.gente||2)+' con un móvil'))return false}
  if(op.azar){this.tl('#app [data-t=equipos]');this.tl(`[data-q=azar][data-n="${op.azar}"]`);this.tl('[data-q=fin]');this.jn=op.azar;if(!comprueba(this.G.orden.length===op.azar&&Object.keys(this.G.con).length===this.n-op.azar,`${this.id}: ${this.n} móviles en ${op.azar} equipos, con el botón de la tele`))return false}
  this.pausada=false;return true}
 /* toca en la tele */
 tl(q){const b=typeof q==='string'?this.tele.contentDocument.querySelector(q):q;if(b)b.click();return !!b}
 /* el jugador de un móvil, conteste o esté de reserva */
 jug(r){const G=this.G,i=r.M&&r.M.id;return G.j[i]||G.j[(G.con[i]||{}).a]}
 entra(nombre){const r=new Robot(this,nombre,marco(this.id+'·'+nombre,'movil','#'+this.codigo,this.div));this.robots.push(r);return r}
 vigila(){
  this.robots.forEach(r=>r.mueve());const G=this.G;if(!G)return;if(G.fase==='isla'&&G.isla.paso==='rueda'&&this.ti!==G.isla.num){this.ti=G.isla.num;this.tiros=(this.tiros||0)+1}const c=G.fase+G.k,ahora=Date.now(),u=this.fases.at(-1);
  if(!u||u.c!==c){this.fases.push({c,fase:G.fase,juego:G.juego,ronda:G.ronda,t:ahora,vistos:new Set()});
   if(G.fase==='reveal')this.pts={...G.d.pts};if(G.fase==='isla'&&G.isla.paso==='orden')(this.notas=this.notas||[]).push([G.isla.hechos.at(-1),G.isla.orden.map(o=>o.id+':'+o.dados.length).join(' '),this.pts||{}]);
   if(G.fase==='jugar')apunta(`${this.id}: ${G.juego} ${G.ronda}`);
   if(G.fase==='reveal'&&G.juego==='padel'){const n=Object.values(G.d.es).reduce((a,x)=>a+x.g,0);apunta(`${this.id}: pádel, ${n} golpes, ${G.d.ju.join(' a ')}, ${lee(this.tele,'Directo.cuantos()')} móviles por el hilo directo, ${lee(this.tele,'Padel.posturas()')} con postura, retrasos ${JSON.stringify(Object.values(G.d.la||{}))}`);if(n<5)comprueba(false,this.id+': en el pádel llegan los raquetazos')}
   if(G.fase==='reveal'&&!G.prueba){const x=G.d.res||G.d.votos||{};this.rondas.push({des:!!G.desem,juego:G.juego,ronda:G.ronda,resp:Object.keys(G.resp).length,presentes:G.desem?G.desem.ids.length:G.juego==='busca'?G.d.sale.length:this.jn-this.ausentes.size/* en el desempate solo contestan los empatados */,suma:G.desem?0:Object.values(G.d.pts||{}).reduce((a,b)=>a+b,0)})}/* el turrón de oro del desempate va aparte */
   if(G.fase==='podio')apunta(this.id+': podio');if(this.op.lupa)this.lupa(G,c);return}
  for(const r of this.robots)if(!u.vistos.has(r)){const E=r.E;if(E&&E.fase===G.fase&&E.k===G.k){u.vistos.add(r);if(!r.quieto)this.retrasos.push(ahora-u.t)}}
  if(u.fase==='isla'&&u.num!==G.isla.num){u.num=G.isla.num;u.t=ahora}/* cada turno cuenta aparte */
  const lim=u.juego==='rosco'?480000:u.fase==='jugar'||u.juego==='subasta'||u.juego==='encuesta'?u.juego==='letras'||u.juego==='padel'?240000:130000:35000;if(ahora-u.t>lim&&!u.mal){u.mal=1;comprueba(false,`${this.id}: atascada en ${u.fase} (${u.juego})`);const r=this.robots.find(r=>r.M&&r.M.id===(lee(this.tele,'capitan()')));if(r)apunta('  quien lleva el mando ve: '+(r.q('#mvcuerpo')||{textContent:'?'}).textContent.slice(0,200)+' · '+JSON.stringify(G.d).slice(0,400))}}
 fin(){return hasta(()=>this.G.fase==='podio'||this.fases.at(-1).mal,540000,this.id+' llega al podio')}
 async cambia(r,fuera){ /* un móvil se va (página cerrada) o vuelve (misma memoria, página nueva) */
  if(fuera){r.quieto=true;this.ausentes.add(r);r.src=r.marco.src;r.marco.src='about:blank';apunta(`${this.id}: se va ${r.nombre}`)}
  else{r.marco.src=r.src;r.quieto=false;r.clave='';this.ausentes.delete(r);apunta(`${this.id}: vuelve ${r.nombre}`)}}
 async recargaTele(){const g=JSON.parse(JSON.stringify(this.G));apunta(`${this.id}: recarga la tele en ${g.fase} (${g.juego||'—'})`);const w=this.tele.contentWindow;w.__vieja=1;w.location.reload();
  await hasta(()=>!this.tele.contentWindow.__vieja&&lee(this.tele,'red&&red.vivo()'),20000,'la tele vuelve');lee(this.tele,'S.muted=true');return g}
 async revisa(){
  const G=this.G;if(!G)return;if(this.op.isla)return this.revisaIsla(G);const esperados=JSON.parse(lee(this.tele,`JSON.stringify(elegibles(${this.n}).map(j=>j.id))`)),hay=JSON.parse(lee(this.tele,'JSON.stringify(Object.fromEntries(JUEGOS.map(j=>[j.id,Rondas.de(j.id)])))')),salen=Math.min(esperados.length,lee(this.tele,'DURACION[G.cfg.dur].j'));/* si hay más juegos que los que caben en la partida, salen los que caben */
  comprueba(G.fase==='podio',this.id+': llega al podio');
  const por={};this.rondas.filter(r=>!r.des).forEach(r=>por[r.juego]=Math.max(por[r.juego]||0,r.ronda));
  const rt=lee(this.tele,'G.rt'),jug=Object.keys(por);comprueba(jug.length===salen&&jug.every(j=>esperados.includes(j)&&(this.op.juntos?por[j]>=1:por[j]===hay[j])),`${this.id}: ${salen} de ${esperados.length} juegos con sus rondas${esperados.includes('trola')?' ('+rt+' de trola)':''} (${Object.entries(por).join(' · ')})`);
  const cojas=this.rondas.filter(r=>r.juego!=='bomba'&&!['encuesta','pulsador','rosco'].includes(r.juego)/* las olvida: se miran en su caso */&&r.resp<Math.min(r.presentes-(r.juego==='trola'?1:0),this.op.minimo||99));
  if(!this.op.irregular)comprueba(!cojas.length,`${this.id}: todas las respuestas llegan a la tele${cojas.length?' — faltan en '+cojas.map(r=>`${r.juego} ${r.ronda} (${r.resp}/${r.presentes})`).join(', '):''}`);
  comprueba(G.orden.length===this.jn,`${this.id}: ${G.orden.length} jugadores, sin duplicados ni intrusos`);
  if(!this.op.uno&&!this.op.juntos&&!this.op.azar){const c=Object.values(G.j).map(p=>p.f).filter(f=>typeof f==='string');comprueba(new Set(c).size===c.length&&c.length===Math.ceil(this.n/2),this.id+': cada personaje de la familia lo lleva uno ('+c.join(' ')+')')}
  if(this.op.uno){const m=Object.values(G.j).flatMap(p=>p.m);comprueba(Object.values(G.j).every(p=>p.listo&&p.m.length)&&new Set(m.map(x=>x.i)).size===m.length,this.id+': cada equipo con su gente y nadie repetido ('+m.length+' personas)');comprueba(this.fases.filter(f=>f.fase==='elegir').length===((this.op.juegos||[]).some(j=>/^c_/.test(j))?0:this.op.eleg??(por.bicho||0)+(por.trola?rt:0)),this.id+': se elige representante antes de cada ronda que lo pide')}
  const total=this.rondas.reduce((a,r)=>a+r.suma,0),marcador=Object.values(G.j).reduce((a,p)=>a+p.s,0);
  if(!this.op.juntos)comprueba(total===marcador,`${this.id}: el marcador (${marcador}) es la suma de las rondas (${total}: ${this.rondas.map(r=>r.ronda+"="+r.suma).join(" ")})`);
  if(this.op.lupa){await pausa(9000);await this.lupa(this.G,this.G.fase+this.G.k);apunta('  pantallas miradas: '+JSON.stringify(this.miradas));comprueba(!this.vistas,this.id+': nada sale antes de tiempo y todo cuadra al revelarlo')}
  const igual=r=>r.E&&r.E.fase==='podio'&&r.yo&&(this.op.porEq||this.op.eqs?r.yo.si:r.yo.s)===G.j[r.M.id].s+(!this.op.porEq&&G.oro===r.M.id?1:0)/* turrón de oro del desempate */&&r.q('.puesto')
   ||r.E&&r.E.fase==='podio'&&!r.yo&&G.con[r.M.id]&&(x=>x&&x.s===this.jug(r).s+(G.oro===x.id?1:0))(r.E.js.find(x=>x.id===this.jug(r).id))&&/Contesta el móvil/.test(r.q('#mvcuerpo').textContent)/* de reserva */;
  await hasta(()=>this.robots.every(igual),30000)/* con empates, antes ruedan los dados */;const mal=this.robots.filter(r=>!igual(r));
  comprueba(!mal.length,`${this.id}: los móviles muestran el podio y los mismos turrones${mal.length?' — fallan '+mal.map(r=>`${r.nombre} (${r.E?r.E.fase+' '+(r.yo?r.yo.s:'sin sitio')+'/'+(G.j[r.M.id]||{}).s:'sin estado'}${r.q('.puesto')?'':', sin puesto'})`):''}`);
  const v=this.retrasos.sort((a,b)=>a-b);if(v.length)apunta(`  retraso tele→móvil: mediana ${v[v.length>>1]} ms, peor 5 % ${v[Math.floor(v.length*.95)]} ms, máximo ${v.at(-1)} ms`);
  this.robots.forEach(r=>r.avisos.forEach(a=>apunta('  aviso: '+r.nombre+' '+a)))}
 /* mira la pantalla como un espectador: nada antes de tiempo y, al revelar, todo y de todos */
 falla(t){if(!this.vistas)this.vistas=new Set();if(!this.vistas.has(t)){this.vistas.add(t);comprueba(false,this.id+': '+t)}}
 async lupa(G,c){
  const d=this.tele.contentDocument,w=this.tele.contentWindow,sigue=()=>this.G&&this.G.fase+this.G.k===c,q=s=>[...d.querySelectorAll(s)],J=G.juego,donde=J+' '+G.ronda+' '+G.fase;
  this.miradas=this.miradas||{};if(G.fase==='votar')this.kVoto=G.k;/* el impostor abre otro paso después de votar */
  const cabe=()=>{const m=q('.fl,.tf,#fichas .fi,.ans,.col').filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.bottom>w.innerHeight+2||r.right>w.innerWidth+2||r.top<-2||r.left<-2)});if(m.length)this.falla(`${donde}: ${m.length} elementos se salen de la pantalla (${m[0].className}: ${m[0].textContent.slice(0,30)})`)};
  if(['jugar','votar','suspense'].includes(G.fase)){
   await pausa(700);if(!sigue())return;
   if(q('#app .fl').length&&G.fase!=='suspense')this.falla(donde+': la tele enseña respuestas antes de tiempo');
   if(G.fase==='suspense'){if(q('#fichas .fi i').length)this.falla(donde+': enseña los puntos en el suspense');
    const a=d.querySelector('#app .ans');if(['time','cerca'].includes(J)&&a.textContent!=='¿?')this.falla(donde+': enseña la solución en el suspense')}
   for(const r of this.robots){const E=r.E;if(E&&E.k===G.k&&E.fase!=='reveal'&&E.fase!=='tabla')for(const k of['sol','res','votos','verdad','pts','op'])if(E.d&&E.d[k]!==undefined)this.falla(`${donde}: el móvil ya recibe «${k}»`)}
   cabe();this.miradas[G.fase]=(this.miradas[G.fase]||0)+1}
  if(G.fase==='reveal'){
   const pts={...G.d.pts},R={...G.resp},it=G.it||{},n=i=>G.j[i].n;await pausa(2300);if(!sigue()){this.falla(donde+': la solución dura menos de 2,3 s');return}
   const fl=q('#app .fl').map(e=>e.textContent);
   if(['time','cerca','reto'].includes(J)){const l=Object.keys(R).filter(i=>i!==G.d.prota);
    const sin=l.filter(i=>!fl.some(t=>t.startsWith(n(i))));if(sin.length)this.falla(`${donde}: en la tele faltan las respuestas de ${sin.map(n).join(', ')}`)}
   const a=(d.querySelector('#app .ans')||{}).textContent;
   if(J==='time'&&a!==String(it.a))this.falla(`${donde}: sale ${a} y era ${it.a}`);if(J==='cerca'&&a!==G.d.sol)this.falla(`${donde}: sale ${a} y era ${G.d.sol}`);
   if((J==='quien'||J==='bicho')&&(a!==G.d.sol||Object.values(G.d.votos).reduce((x,y)=>x+y,0)!==Object.keys(R).length))this.falla(donde+': los votos no cuadran');
   for(const r of this.robots){const id=r.M&&r.M.id,di=(r.dicho||{})[J==='bicho'?this.kVoto:G.k]||[],v=R[id];if(v===undefined)continue;
    const mismo=x=>J==='maletin'||J==='encuesta'||J==='cuela'?true:J==='time'?x.y===v.y:JSON.stringify(x)===JSON.stringify(v);if(J!=='subasta'&&J!=='crono'&&J!=='quieto'&&J!=='asoma'&&J!=='golf'&&J!=='rosco'&&J!=='letras'&&J!=='duelo'&&J!=='ninja'&&!di.some(mismo))this.falla(`${donde}: a la tele le llega otra cosa de ${r.nombre}: ${JSON.stringify(v)} / ${JSON.stringify(di)}`);
    if(J==='cerca'&&!fl.some(t=>t.startsWith(r.nombre)&&t.replace(/\D/g,'').includes(String(v))))this.falla(`${donde}: la cifra de ${r.nombre} no sale bien`);
    const E=r.E;if(E&&E.k===G.k&&E.fase==='reveal'&&(((E.d.pts||{})[id]||0)!==(pts[id]||0)||r.yo.si!==G.j[id].s))this.falla(`${donde}: ${r.nombre} ve otros puntos en su móvil`)}
   const fi=q('#fichas .fi');if(fi.length!==this.n)this.falla(`${donde}: el marcador enseña ${fi.length} de ${this.n}`);
   for(const i in pts)if(pts[i]&&!fi.some(e=>e.querySelector('span').textContent===n(i)&&(e.querySelector('i')||{}).textContent==='+'+pts[i]))this.falla(`${donde}: el marcador no enseña los +${pts[i]} de ${n(i)}`);
   cabe();this.miradas.reveal=(this.miradas.reveal||0)+1}
  if(G.fase==='tabla'){await pausa(1500);if(!sigue())return;const t=q('.tf').map(e=>+e.lastElementChild.textContent);if(t.length!==this.n||t.some((x,i)=>i&&x>t[i-1]))this.falla('clasificación incompleta o desordenada: '+t);cabe();this.miradas.tabla=(this.miradas.tabla||0)+1}
  if(G.fase==='podio'&&G.paso>2){await pausa(1500);const s=q('.col').length+q('.resto span').length;if(s!==this.n)this.falla(`en el podio salen ${s} de ${this.n}`);cabe();this.miradas.podio=1}}
 async revisaIsla(G){
  const s=G.isla;comprueba(s&&s.gana&&s.f.find(f=>f.id===s.gana).pos===s.n,this.id+': una ficha llega a la cima en '+s.r+' rondas');comprueba(!this.fases.some(f=>['ruleta','gira','tabla'].includes(f.fase)),this.id+': no salen la ruleta ni la tabla');
  if(this.op.vistos)this.notas.forEach(([j,o,p])=>{comprueba(Object.keys(p).length>0,`${this.id}: ${j} da turrones`);apunta('   '+j+' '+JSON.stringify(p)+' → '+o)});
  comprueba(this.tiros>3,this.id+': los móviles tiran el dado ('+this.tiros+' veces)');const cojas=this.rondas.filter(r=>r.resp<r.presentes);if(!this.op.irregular)comprueba(!cojas.length,this.id+': todas las respuestas llegan a la tele'+(cojas.length?' — faltan en '+cojas.map(r=>r.juego+' '+r.resp+'/'+r.presentes):''));
  const igual=r=>r.E&&r.E.fase==='podio'&&(r.q('.ism')||!G.j[r.M.id]&&G.con[r.M.id])/* los de reserva del equipo solo ven con quién van */&&r.E.isla.fs.every(f=>s.f.find(x=>x.id===f.id).pos===f.s);await hasta(()=>this.robots.every(igual),30000)/* con empates, antes ruedan los dados */;comprueba(this.robots.every(igual),this.id+': los móviles acaban en el podio con las mismas casillas');
  this.robots.forEach(r=>r.avisos.forEach(a=>comprueba(false,r.nombre+' '+a)))}
 cierra(){clearInterval(this.reloj)}
}
const enFase=(s,f,mas=()=>true)=>hasta(()=>s.G.fase===f&&mas(s.G),160000,'fase '+f);
const lista0=s=>s.G.orden.map(i=>s.G.j[i]);
async function quince3(s){
  const G=()=>s.G;await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');s.tl('#app [data-t=equipos]');s.tl('[data-q=apunta]');
  for(let k=0;k<12;k++){s.tele.contentDocument.querySelector('#qotra').value='Persona '+(k+4);s.tl('[data-q=otra]')}s.tl('[data-q=vuelve]');comprueba(G().sin.length===12,'doce apuntados sin móvil');
  s.tl('[data-q=azar][data-n="3"]');s.tl('[data-q=fin]');comprueba(G().orden.length===3&&lista0(s).every(p=>p.g.length===5&&p.g.filter(m=>m.t).length===1)&&!G().sin.length,'tres equipos de cinco, cada uno con un móvil');
  comprueba(await hasta(()=>s.robots.every(r=>/Contestáis todos desde este móvil/.test(r.q('#mvcuerpo').textContent)),8000),'cada móvil ve a los suyos');s.pausada=false;
  await enFase(s,'jugar');const g=JSON.stringify(lista0(s).map(p=>[p.id,p.n,p.g]));await s.recargaTele();if(s.op.isla)lee(s.tele,'Isla.prisa(4)');comprueba(JSON.stringify(lista0(s).map(p=>[p.id,p.n,p.g]))===g,'al recargar la tele siguen los mismos equipos')}
/* como en casa: cuatro entran con su móvil, a los otros siete se les apunta tocando su cara, y corrige la tele */
async function once4(s){
  const G=()=>s.G;await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');s.tl('#app [data-t=equipos]');s.tl('[data-q=apunta]');
  const libres=[...s.tele.contentDocument.querySelectorAll('.qfam [data-q=fam]:not(:disabled):not(.el)')].slice(0,7).map(b=>b.dataset.i);libres.forEach(i=>s.tl(`.qfam [data-i="${i}"]`));s.tl('[data-q=vuelve]');comprueba(G().sin.length===7,'siete apuntados sin móvil');
  s.tl('[data-q=azar][data-n="4"]');s.tl('[data-q=fin]');comprueba(G().orden.length===4&&lista0(s).map(p=>p.g.length).sort().join()==='2,3,3,3'&&lista0(s).every(p=>p.g.filter(m=>m.t).length===1)&&!G().sin.length,'cuatro equipos (3, 3, 3 y 2), cada uno con un móvil');
  comprueba(lee(s.tele,'sinArb()'),'corrige la tele');s.pausada=false}
/* el jefe es alguien sin móvil: juzga con el de su equipo, elige el juego y corrige. Se apunta quién ha juzgado cada vez */
async function jefeSala(s){
  const antes=s.pausada;await once4(s);s.pausada=true;const T=c=>lee(s.tele,c),G=()=>s.G;s.tl('#app [data-jf=abre]');
  const i=lista0(s).flatMap(p=>p.g.filter(m=>!m.t))[0].i,de=()=>lista0(s).find(p=>p.g.some(m=>m.i===i)).id;s.tl(`#jfd [data-jf="${i}"]`);
  comprueba(T('Jefe.juez()')===de()&&T('capitan()')===de(),'el jefe es alguien sin móvil y manda con el de su equipo');const r=s.robots.find(r=>r.M.id===de());
  comprueba(await hasta(()=>/jefe de la sala/.test(r.q('#mvmando').textContent)&&!s.robots.some(x=>x!==r&&/jefe de la sala/.test(x.q('#mvmando').textContent)),9000),'solo lo ve ese móvil');
  s.juzga=[];const mira=setInterval(()=>{const g=G();if(g&&g.fase==='juicio')s.juzga.push([g.juego,g.d.juez===de(),!!g.d.vt])},200);
  T('seguir()');await enFase(s,'ruleta');await hasta(()=>r.q('[data-m=jfv]'),9000,'puede elegir el juego');r.toca('[data-m=jfv]');await hasta(()=>r.q('[data-m=jfj]'),4000);
  const b=[...r.marco.contentDocument.querySelectorAll('[data-m=jfj]')].at(-1),j=b.dataset.id;r.toca(b);comprueba(await hasta(()=>G().juego===j&&G().fase==='cartel'&&!G().pausa,6000),'sale el que ha elegido: '+j);
  s.pausada=false;await enFase(s,'reveal',g=>!!g.d.pts&&!g.d.man);s.pausada=true;await hasta(()=>r.q('#mvmando [data-m=jfv]'),9000,'puede corregir');r.toca('#mvmando [data-m=jfv]');
  const x=lista0(s).find(p=>!(G().d.pts[p.id]>0))||lista0(s).at(-1),q=`[data-m=jfc][data-id="${x.id}"]`;await hasta(()=>r.q(q),4000);const mal=G().d.pts[x.id]>0;r.toca(q+`[data-v="${mal?'n':'s'}"]`);
  comprueba(await hasta(()=>mal?!G().d.pts[x.id]:G().d.pts[x.id]>0,6000),'corrige a '+x.n+(mal?': no vale':': vale')+' ('+G().juego+')');comprueba(!G().pausa,'y la partida sigue');
  const k=JSON.stringify(G().cfg.jf);await s.recargaTele();comprueba(JSON.stringify(G().cfg.jf)===k&&T('Jefe.juez()')===de(),'al recargar la tele sigue siendo el jefe');s.pausada=antes&&false;
  await enFase(s,'podio');clearInterval(mira);const ju=[...new Set(s.juzga.map(x=>x[0]))];comprueba(ju.length&&s.juzga.every(x=>x[1]&&!x[2]),'siempre ha juzgado el jefe y no se ha votado: '+ju.join(', '))}
const CASOS={
 jefe:{t:'El jefe de la sala: reto, busca y quién',n:4,tope:400,op:{forma:1,juntos:1,irregular:true,antes:"G.cfg.pe=1;G.cfg.juegos=['reto','busca','quien'];G.cfg.ritmo='rapido';pintar();emitir()",juegos:['reto','busca','quien']},eventos:jefeSala},
 jefe2:{t:'El jefe de la sala: subasta y en persona',n:4,tope:500,op:{forma:1,juntos:1,irregular:true,antes:"G.cfg.pe=1;G.cfg.juegos=['subasta','c_torre','c_anuncio'];G.cfg.ritmo='rapido';pintar();emitir()",juegos:['subasta','c_torre','c_anuncio']},eventos:jefeSala},
 'once-cuatro':{t:'11 personas en 4 equipos, un móvil por equipo, y corrige la tele',n:4,tope:300,op:{forma:1,juntos:1,irregular:true,antes:"G.cfg.pe=1;G.cfg.juegos=['cerca','pesa','precio'];G.cfg.ritmo='rapido';pintar();emitir()",juegos:['cerca','pesa','precio']},eventos:once4},
 'once-cuatro2':{t:'11 personas en 4 equipos, un móvil por equipo, y corrige la tele: los de pulsar',n:4,tope:400,op:{forma:1,juntos:1,irregular:true,antes:"G.cfg.pe=1;G.cfg.juegos=['pulsador','letras','quien'];G.cfg.ritmo='rapido';pintar();emitir()",juegos:['pulsador','letras','quien']},eventos:once4},
 mando:{t:'El mando de la tele con móviles: parada, respuestas que llegan tarde, anular, recargar con el panel abierto, cambiar de minijuego y decir quién gana',n:4,tope:200,op:{antes:"G.cfg.juegos=['cerca','linea'];emitir()",juegos:['cerca','linea'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),M=(k,x='')=>T(`(()=>{if(!Mando.abierto())Mando.abre();Mando.haz[${JSON.stringify(k)}](${JSON.stringify(x)})})()`),G=()=>s.G,todos=q=>s.robots.forEach(r=>r.quieto=q),con=async(f,t)=>comprueba(await hasta(f,9000),t);
  /* 1: parada, con una respuesta que sale del móvil mientras tanto */
  await enFase(s,'jugar',g=>g.juego==='cerca');todos(true);const[a,b]=s.robots,ia=a.M.id;await hasta(()=>s.robots.every(r=>r.q('#txt')),8000);T("G.resp={};clearTimeout(cierre);cierre=0;Mando.abre('resp')");const q0=T('quedan()');
  await con(()=>s.robots.every(r=>r.q('.mvparada')&&!r.marco.contentWindow.eval('fin')),'los móviles dicen que está parada y esconden el reloj');
  a.quieto=false;await hasta(()=>lee(a.marco,'!!env'),6000);await pausa(2500);a.quieto=true;comprueba(G().resp[ia]===undefined&&T('quedan()')===q0,'con la partida parada no entra nada ni corre el tiempo');
  T('Mando.sigue()');await con(()=>G().resp[ia]!==undefined&&a.yo.ok&&!a.q('.mvparada'),'al seguir, la respuesta entra sola desde el móvil');
  /* 2: anulada; el móvil no la cuela otra vez */
  M('anu',ia);T('Mando.sigue()');s.robots.forEach(r=>r.quieto=r===a);await enFase(s,'reveal');todos(true);s.pausada=true;comprueba(G().d.res[ia]===undefined&&Object.keys(G().d.res).length===3&&!G().d.pts[ia],'la anulada no puntúa y las demás sí');
  await hasta(()=>s.rondas.some(r=>r.juego==='cerca'),3000,'la ronda apuntada');const m0=JSON.stringify(Object.values(G().j).map(p=>p.s));M('val',ia);await con(()=>a.E.d.pts[ia]>=3&&a.yo.si===G().j[ia].s,'dada por válida: el móvil ve sus turrones');T('Mando.haz.deshace()');await con(()=>!a.E.d.pts[ia]&&JSON.stringify(Object.values(G().j).map(p=>p.s))===m0,'deshacer lo quita también del móvil');T('Mando.sigue()');
  /* 3: recargar la tele con el panel abierto */
  todos(false);s.pausada=false;await enFase(s,'jugar',g=>g.ronda===2);todos(true);s.pausada=true;T("Mando.abre('fin')");const k=G().k,h=T('quedan()');await s.recargaTele();await con(()=>T("Mando.abierto()&&!!G.pausa&&document.querySelector('#mando [aria-selected=true]').textContent==='Resultado'")&&G().k===k&&T('quedan()')===h,'al recargar la tele sigue el panel abierto, en el mismo sitio y con el mismo tiempo');
  await con(()=>s.robots.every(r=>r.E.pau===1&&r.E.k===k),'y los móviles siguen parados');
  /* 4: otro minijuego a medias, y volver */
  const j0=G().juego,otro=j0==='cerca'?'linea':'cerca',s0=JSON.stringify(Object.values(G().j).map(p=>p.s));M('j',otro);await con(()=>s.robots.every(r=>r.E.fase==='cartel'&&r.E.juego===otro&&!r.E.pau),'cambiar de minijuego: todos los móviles ven el cartel del nuevo');
  M('deshace');T('Mando.sigue()');await con(()=>s.robots.every(r=>r.E.fase==='jugar'&&r.E.juego===j0&&r.E.k===k),'deshacer: vuelven a la ronda que estaban jugando');
  /* 5: decir quién gana */
  M('gana',b.M.id);await con(()=>s.robots.every(r=>r.E.fase==='reveal'&&(r.q('.premio .sello')?r===b:r!==b))&&G().d.pts[b.M.id]===5,'decir quién gana: solo su móvil enseña el premio');
  M('deshace');T('Mando.sigue()');await con(()=>s.robots.every(r=>r.E.fase==='jugar'&&r.E.k===k)&&JSON.stringify(Object.values(G().j).map(p=>p.s))===s0,'y se deshace');
  s.rondas=s.rondas.filter(r=>!(r.juego===j0&&r.ronda===2));s.fases.pop();todos(false);s.pausada=false}},
 motes:{t:'Motes de los equipos desde el móvil',n:4,tope:240,op:{porEq:1,antes:"G.cfg.eq=2;barajar();pintar();emitir()",juegos:['cerca']},async eventos(s){
  s.pausada=true;const G=()=>s.G,d=()=>s.tele.contentDocument,vm=r=>r.marco.contentDocument.querySelector('dialog.mote'),pon=(v,n)=>{v.querySelector('input').value=n;v.querySelector('[data-mo=pon]').click()},[a,b]=s.robots;await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');
  s.pausada=false;await enFase(s,'ruleta');s.pausada=true;const e=G().j[a.M.id].e,nom=()=>s.tele.contentWindow.eval('EQUIPOS['+e+'].n'),antes=nom();
  await hasta(()=>a.toca('[data-m=jmoteq]'),8000,'botón del mote del equipo');pon(vm(a),'Los Pavos 🦃');comprueba(await hasta(()=>nom()==='Los Pavos 🦃',8000),'un móvil le pone mote a su equipo');
  await s.recargaTele();comprueba(await hasta(()=>s.robots.every(r=>r.E&&r.E.eq.some(x=>x.n==='Los Pavos 🦃')),12000)&&nom()==='Los Pavos 🦃','se conserva al recargar la tele y lo ven todos los móviles');
  await hasta(()=>a.toca('[data-m=jmoteq]'),8000,'botón');vm(a).querySelector('[data-mo=quita]').click();comprueba(await hasta(()=>nom()===antes,8000),'y se quita');s.pausada=false}},
 'motes-uno':{t:'Motes con un móvil por equipo',n:2,tope:240,op:{antes:"pintar();emitir()",juegos:['trola'],uno:1},async eventos(s){
  s.pausada=true;const G=()=>s.G,d=()=>s.tele.contentDocument,vm=r=>r.marco.contentDocument.querySelector('dialog.mote'),pon=(v,n)=>{v.querySelector('input').value=n;v.querySelector('[data-mo=pon]').click()},[a,b]=s.robots;await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');
  const n=r=>G().j[r.M.id].n;await hasta(()=>s.robots.every(r=>G().j[r.M.id].listo),15000,'equipos formados');await hasta(()=>a.yo.g,8000);
  s.tele.contentWindow.eval("Juntos.mote(G.j['"+a.M.id+"'],'Los Pavos')");await pausa(5000);comprueba(n(a)==='Los Pavos'&&a.yo.n==='Los Pavos','el nombre puesto en la tele no lo deshace el móvil');
  await hasta(()=>b.toca('[data-m=jmote]'),8000,'botón del nombre');pon(vm(b),'Los Renos 🦌');comprueba(await hasta(()=>n(b)==='Los Renos 🦌',8000),'el móvil cambia el nombre de su equipo');await pausa(3000);comprueba(n(b)==='Los Renos 🦌'&&b.yo.n==='Los Renos 🦌','y se queda');s.pausada=false}},
 juntos:{t:'Equipos: formarlos desde el móvil y la tele, jugar, recargar todo, cambiar de móvil, apagarlo y deshacerlos',n:5,tope:420,op:{juntos:1,forma:1,irregular:true,antes:"G.cfg.juegos=['cerca','quien','dibujo'];emitir()",juegos:['cerca','quien','dibujo']},async eventos(s){
  const [ana,berto,carla,dani,elsa]=s.robots,G=()=>s.G,d=()=>s.tele.contentDocument,id=r=>r.M.id,tele=q=>s.tl(q),p=r=>G().j[id(r)],lleva=(r,q)=>hasta(()=>r.toca(q),8000,q+' en '+r.nombre),recarga=async r=>{r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();await hasta(()=>!r.marco.contentWindow.__vieja&&r.M&&r.E,20000,r.nombre+' recarga')},
   ficha=n=>[...d().querySelectorAll('#equip [data-q=p]')].find(b=>b.querySelector('b').textContent===n);
  await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');
  /* desde el móvil: uno crea el equipo y otro entra */
  await lleva(ana,'[data-m=qabre]');await lleva(ana,'[data-m=qva][data-a=nuevo]');comprueba(await hasta(()=>p(ana).g&&p(ana).mote&&/Vas en/.test(ana.q('#mvcuerpo').textContent),8000),'el móvil crea un equipo, ya con nombre: '+p(ana).n);
  comprueba(await hasta(()=>berto.q(`[data-m=qva][data-a="${id(ana)}"]`),6000),'a los demás les sale solo, para entrar');await lleva(berto,`[data-m=qva][data-a="${id(ana)}"]`);
  comprueba(await hasta(()=>berto.q('[data-m=jlleva]')&&/Contesta el móvil de Ana/.test(berto.q('#mvcuerpo').textContent),8000)&&!p(berto),'quien entra queda de reserva y ve quién contesta');
  /* desde la tele: alguien sin móvil, y dos que ya habían entrado */
  tele('#app [data-t=equipos]');tele('[data-q=apunta]');const cam=()=>d().querySelector('#qotra');cam().value='Ana';tele('[data-q=otra]');comprueba(!G().sin.length,'no deja repetir un nombre');cam().value='Rita';tele('[data-q=otra]');tele('[data-q=vuelve]');
  comprueba(G().sin.length===1&&ficha('Rita'),'Rita, sin móvil, sale en «Sin equipo»');tele(ficha('Rita'));tele(`[data-q=aqui][data-id="${id(ana)}"]`);comprueba(p(ana).g.length===3&&!G().sin.length,'tocando a Rita y el equipo, entra');
  tele(ficha('Carla'));tele(ficha('Dani'));tele('[data-q=aqui][data-id=nuevo]');comprueba(p(carla)&&p(carla).g.length===2&&!p(dani),'dos a la vez a un equipo nuevo');
  tele(ficha('Dani'));tele('[data-q=lleva]');comprueba(p(dani)&&!p(carla)&&await hasta(()=>carla.q('[data-m=jlleva]')&&dani.yo,6000),'en la tele se elige qué móvil contesta');
  tele(`[data-q=mote][data-id="${id(dani)}"]`);const tm=()=>d().querySelector('dialog.mote');tm().querySelector('input').value='Los Pavos';tm().querySelector('[data-mo=pon]').click();comprueba(p(dani).n==='Los Pavos'&&await hasta(()=>dani.yo.n==='Los Pavos',6000),'el nombre del equipo se cambia en la tele');tele('[data-q=fin]');s.jn=3;
  const tar=await hasta(()=>[...d().querySelectorAll('.qme')].find(e=>/Rita/.test(e.textContent)),4000);comprueba(tar&&['Ana','Berto','Rita'].every(n=>tar.textContent.includes(n))&&tar.querySelectorAll('span>svg').length===3,'en la sala, las tres caras y los tres nombres');
  const mo=q=>ana.marco.contentDocument.querySelector('dialog.mote '+q);await lleva(ana,'[data-m=jmote]');mo('[data-mo=azar]').click();const mote=mo('input').value;mo('[data-mo=pon]').click();
  comprueba(await hasta(()=>p(ana).n===mote&&ana.yo.mo===mote&&!mo('input'),8000)&&[...d().querySelectorAll('.qme')].some(e=>e.textContent.includes(mote)&&e.textContent.includes('Rita')),'nombre sorpresa «'+mote+'» desde el móvil, y en la tele');
  s.pausada=false;await enFase(s,'jugar');s.pausada=true;s.robots.forEach(r=>r.quieto=true);
  comprueba(!lee(s.tele,'Equipos.puede()')&&await hasta(()=>!ana.q('[data-m=qabre]')&&!berto.q('[data-m=qabre]'),4000),'a media ronda no se cambian los equipos');
  const k=G().k,q=G().juego;await recarga(berto);await recarga(ana);await s.recargaTele();comprueba(G().k===k&&G().orden.length===3&&p(ana).g.length===3&&p(ana).n===mote,'al recargar la tele y los dos móviles a media ronda ('+q+') sigue el equipo');
  comprueba(await hasta(()=>berto.q('[data-m=jlleva]')&&ana.yo,10000),'cada móvil vuelve a lo suyo');
  const antes=p(ana).s;await lleva(berto,'[data-m=jlleva]');comprueba(await hasta(()=>p(berto)&&!p(ana)&&berto.yo&&ana.q('[data-m=jlleva]'),10000)&&p(berto).s===antes,'«Contestar desde este móvil» a media ronda');
  berto.quieto=false;comprueba(await hasta(()=>G().k!==k||G().resp[id(berto)]!==undefined,12000),'y contesta desde el nuevo móvil');
  await s.cambia(berto,true);comprueba(await hasta(()=>p(ana)&&p(ana).g.length===3&&ana.yo,30000)&&p(ana).s>=antes,'si se apaga, sigue el otro móvil con los turrones');await s.cambia(berto,false);
  comprueba(await hasta(()=>berto.q('[data-m=jlleva]'),20000),'y el que vuelve queda de reserva');s.robots.forEach(r=>r.quieto=false);s.pausada=false;
  /* deshacerlos entre juegos: uno desde su móvil, los otros desde la tele */
  await enFase(s,'tabla');s.pausada=true;await pausa(500);const t=p(ana).s;await lleva(berto,'[data-m=qabre]');await lleva(berto,'[data-m=qva][data-a=solo]');comprueba(await hasta(()=>p(berto)&&berto.yo&&p(ana).g.length===2,10000)&&p(berto).s===t&&p(ana).s===t,'uno sale del equipo y los dos se quedan con '+t);
  const t2=p(dani).s;tele('#app [data-t=equipos]')||lee(s.tele,'Equipos.abre()');tele(ficha('Carla'));tele('[data-q=aqui][data-id=solo]');s.jn=5;comprueba(p(carla)&&p(carla).s===t2&&p(dani).s===t2&&p(dani).g.length===1,'la tele saca a otra persona, con sus turrones');tele('[data-q=deshaz]');comprueba(!p(carla)&&p(dani).g.length===2,'y se puede deshacer');
  tele(ficha('Carla'));tele(ficha('Dani'));tele('[data-q=aqui][data-id=solo]');comprueba(p(carla).n==='Carla'&&p(dani).n==='Dani'&&!p(dani).g&&p(dani).s===t2,'cada uno por su cuenta, con su nombre');tele('[data-q=fin]');
  await hasta(()=>carla.yo&&dani.yo,8000);s.pausada=false}},
 'quince-tres':{t:'15 personas con 3 móviles en 3 equipos, desde la tele, con recarga de la tele',n:3,op:{forma:1,juntos:1,antes:'G.cfg.pe=1;pintar();emitir()',juegos:['cerca','quien','bicho']},eventos:quince3},
 'quince-isla':{t:'15 personas con 3 móviles en 3 equipos, en la isla, con recarga de la tele',n:3,op:{isla:1,irregular:true,forma:1,juntos:1,antes:"G.cfg.pe=1;G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(4);pintar();emitir()",juegos:['cerca','quien','porc','linea']},eventos:quince3},
 cuatro:{t:'4 móviles sueltos: «Voy solo» en cada uno',n:4,op:{antes:'G.cfg.pe=1;pintar();emitir()',juegos:['cerca','reto','porc'],forma:1},async eventos(s){
  comprueba(await hasta(()=>s.robots.every(r=>r.q('[data-m=qva][data-a=solo]')),10000),'a los cuatro les pregunta en qué equipo van');s.pausada=false;comprueba(await hasta(()=>s.robots.every(r=>r.yo&&!r.M.jt),8000)&&s.G.cfg.eq===0,'«Voy solo» y siguen sueltos');
  await enFase(s,'tabla');comprueba(s.robots.every(r=>!r.M.jt),'y no se lo vuelve a preguntar')}},
 varios:{t:'8 móviles en 3 equipos: contestan dos por equipo y cuenta la media. Se turnan, red mala, recarga de la tele y uno que se va',n:8,tope:420,red:{perdida:.15,duplica:.2},op:{azar:3,irregular:true,antes:"G.cfg.va=1;G.cfg.ritmo='rapido';pintar();emitir()",juegos:['cerca','porc','crono','linea']},eventos:varios1},
 varios2:{t:'8 móviles en 3 equipos, varios por equipo: pesa, precio y foto',n:8,tope:420,op:{azar:3,irregular:true,antes:"G.cfg.va=1;G.cfg.ritmo='rapido';pintar();emitir()",juegos:['pesa','precio','time']},eventos:varios1},
 'varios-isla':{t:'8 móviles en 3 equipos, varios por equipo, en la isla',n:8,op:{azar:3,isla:1,irregular:true,antes:"G.cfg.va=1;G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(4);pintar();emitir()",juegos:['cerca','porc','linea','pesa']},eventos:varios1},
 doceen4:{t:'12 móviles en 4 equipos desde el móvil; llega alguien tarde, otro cambia de equipo, se apaga quien contesta y se recarga la tele',n:12,tope:420,op:{forma:1,juntos:1,irregular:true,antes:'G.cfg.pe=1;pintar();emitir()',juegos:['cerca','quien','porc']},async eventos(s){
  const G=()=>s.G,R=s.robots,id=r=>r.M.id,J=r=>s.jug(r),va=async(r,a)=>{if(!r.q('[data-m=qva]'))await hasta(()=>r.toca('[data-m=qabre]'),8000,'abre los equipos '+r.nombre);await hasta(()=>r.toca(`[data-m=qva][data-a="${a}"]`),10000,r.nombre+' elige')};
  await hasta(()=>R.every(r=>r.yo),20000,'todos en la sala');
  for(const r of R.slice(0,4))await va(r,'nuevo');await hasta(()=>R.slice(0,4).every(r=>J(r).g),10000,'cuatro equipos');await Promise.all(R.slice(4).map((r,i)=>va(r,id(R[i%4]))));
  comprueba(await hasta(()=>G().orden.length===4&&lista0(s).every(p=>p.g.length===3),15000),'doce móviles en cuatro equipos de tres');comprueba(await hasta(()=>R.slice(4).every(r=>r.q('[data-m=jlleva]')),8000),'ocho quedan de reserva');s.jn=4;s.pausada=false;
  await enFase(s,'jugar');const a=R[0],id0=id(a),nom=J(a).n;await s.cambia(a,true);comprueba(await hasta(()=>{const p=lista0(s).find(p=>p.n===nom);return p&&p.id!==id0&&p.g.length===3&&G().con[id0]},30000),'se apaga el móvil que contesta y sigue otro del equipo');
  await s.recargaTele();comprueba(G().orden.length===4&&lista0(s).every(p=>p.g.length===3),'al recargar la tele siguen los cuatro: '+lista0(s).map(p=>p.n+' '+(p.g||[]).map(m=>m.n+(m.t===p.id?'*':'')).join('+')).join(' | '));await s.cambia(a,false);comprueba(await hasta(()=>a.q('[data-m=jlleva]'),20000),'el móvil apagado vuelve de reserva');
  await enFase(s,'tabla');s.pausada=true;await pausa(400);const t=s.entra('Quim');comprueba(await hasta(()=>t.yo&&t.q('[data-m=qva]'),20000),'quien llega tarde ve los equipos');await va(t,'azar');comprueba(await hasta(()=>J(t).g&&J(t).g.length===4&&G().orden.length===4,10000),'y entra en uno al azar: '+lista0(s).map(p=>p.n+' '+(p.g||[]).map(m=>m.n+(m.t===p.id?'*':'')).join('+')).join(' | '));
  const c=R[6],s3=J(R[3]).s,n3=J(R[3]).g.length;await va(c,J(R[3]).id);comprueba(await hasta(()=>J(c)===J(R[3])&&J(c).g.length===n3+1,10000)&&J(c).s===s3,'uno cambia de equipo entre juegos, y el equipo sigue con sus turrones');
  const nm=lista0(s).flatMap(p=>p.g.map(m=>m.n));comprueba(nm.length===13&&new Set(nm).size===13,'nadie perdido ni repetido');s.pausada=false}},
 completa:{t:'3 jugadores, seis juegos, servidores reales',red:{red:'real'},n:3},
 dos:{t:'2 jugadores',n:2,tope:480}/* con los juegos largos (rosco, bomba…) pasa de 340 s */,
 equipos:{t:'3 equipos con un móvil cada uno, todos los juegos',n:3,op:{antes:'pintar();emitir()',uno:1}},
 'equipos-real':{t:'3 equipos con un móvil cada uno, servidores reales',red:{red:'real'},n:3,op:{antes:'pintar();emitir()',uno:1,juegos:['trola','bicho']}},
 equipos2:{t:'2 equipos con un móvil cada uno',n:2,op:{antes:'pintar();emitir()',uno:1,juegos:['time','cerca','trola','reto','quien','busca','subasta','crono','bomba','linea','todo','encuesta','rosco','letras','pesa','porc','precio']}},
 'equipos2-sin':{t:'2 equipos con un móvil cada uno, sin ¿Verdad o trola?',n:2,op:{antes:'pintar();emitir()',uno:1,juegos:['linea','precio']}},
 equipos8:{t:'8 equipos con un móvil cada uno',n:8,op:{antes:'pintar();emitir()',uno:1}},
 dibujo:{t:'El retrato robot: recargar un móvil a medio dibujo, no pulsar Enviar y recargar la tele al votar',n:4,op:{antes:"G.cfg.juegos=['dibujo'];emitir()",juegos:['dibujo']},async eventos(s){
  const [r,z,h]=s.robots.filter(x=>x.M.id!==s.G.orden[0]);/* el mando tiene que seguir jugando */r.quieto=z.quieto=true;await enFase(s,'jugar');
  await hasta(()=>r.q('#dbl')&&z.q('#dbl'),8000,'sale el lienzo');
  r.dibuja();await pausa(700);r.dibuja(true);const antes=lee(r.marco,'bor.tr.join(".")'),mitad=JSON.parse(lee(r.marco,'memo("est-"+M.codigo)')).bor.tr.length;
  r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();await hasta(()=>!r.marco.contentWindow.__vieja&&r.q('#dbl path'),20000,'el móvil vuelve al lienzo');
  const luego=lee(r.marco,'bor.tr.join(".")')||'';comprueba(antes&&luego.startsWith(antes)&&lee(r.marco,'bor.tr.length')===mitad&&mitad===antes.split('.').length+1,'al recargar a mitad siguen todos los trazos, también el que estaba a medias ('+mitad+')');
  /* este dibuja una maraña y no pulsa Enviar: se envía solo, y cabe */
  const s2=lee(z.marco,`(()=>{const l=[];for(let i=0;i<60;i++)l.push(Dibujo.escribe({c:i%7,g:i%3,p:Array.from({length:200},()=>[Math.floor(Math.random()*1001),Math.floor(Math.random()*1001)])}));bor.tr=l;return l.join('.').length})()`);
  r.toca('[data-m=dibujo]');lee(s.tele,'G.hasta=Date.now()+9000;emitir()');
  await enFase(s,'votar');const t=lee(s.tele,`(G.dib.find(o=>o.id===${JSON.stringify(z.M.id)})||{}).t`)||'';
  comprueba(t.length>1000&&t.length<=5600&&lee(z.marco,'!!Dibujo.lee('+JSON.stringify(t)+')'),`el dibujo sin enviar llega solo y comprimido (de ${s2} a ${t.length} letras)`);
  await hasta(()=>h.E.fase==='votar',5000);comprueba(s.G.dib.length===4&&!JSON.stringify(h.E).includes(t.slice(0,60)),'los cuatro dibujos están en la tele y no se reenvían a los móviles');
  comprueba(await hasta(()=>r.q('.dbn button:disabled'),5000),'el propio no se puede votar');
  const a=await s.recargaTele(),orden=x=>x.dib.map(o=>o.s+o.id+o.t).join();comprueba(s.G.fase==='votar'&&orden(a)===orden(s.G)&&s.tele.contentDocument.querySelectorAll('.dbg .dbs').length===4,'al recargar la tele siguen los mismos dibujos en el mismo orden');
  for(const v of['<img src=x>','00AAA','90AAAA','00////',5,null,{a:1},['00AAAA'],'00AAAA.'.repeat(500),'00'+'_'.repeat(4)])if(lee(s.tele,'Dibujo.recibe('+JSON.stringify(v)+')')!==null)comprueba(false,'la tele acepta basura: '+String(v).slice(0,20));
  r.quieto=z.quieto=false}},
 linea:{t:'La línea del tiempo: arrastrar, flechas, sin pulsar Listo, sin tocar nada y recargar móvil y tele',n:5,op:{irregular:true,antes:"G.cfg.juegos=['linea'];emitir()",juegos:['linea']},async eventos(s){
  const [r,z,h,q]=s.robots.filter(x=>x.M.id!==s.G.orden[0]),G=()=>s.G;r.quieto=z.quieto=h.quieto=true;
  /* los años y el orden bueno no salen de la tele hasta revelar */
  let miradas=0;const fugas=new Set(),mira=setInterval(()=>{const g=G();if(!g||g.juego!=='linea'||!g.lin||!['jugar','suspense'].includes(g.fase))return;miradas++;
   for(const x of s.robots){const E=x.E;if(E&&E.k===g.k&&E.fase!=='reveal'&&(E.d.fin||E.d.res||E.d.a||E.d.o||g.lin.a.some(a=>JSON.stringify(E.d).includes(a))))fugas.add(x.nombre+' en '+g.fase)}},60);
  await enFase(s,'jugar');await hasta(()=>[r,z,h].every(x=>x.q('#lnl[data-ya]')),8000,'salen las fichas');
  const arrastra=(x,f,pos,sin)=>{const c=x.q(`.lnc[data-f="${f}"]`),l=x.q('#lnl').getBoundingClientRect(),b=c.getBoundingClientRect(),w=c.ownerDocument.defaultView,y0=b.top+b.height/2,y1=l.top+l.height*(pos+.5)/4,
   ev=(t,y)=>c.dispatchEvent(new w.PointerEvent(t,{bubbles:true,cancelable:true,pointerId:9,pointerType:'touch',clientX:b.left+80,clientY:y}));ev('pointerdown',y0);for(let i=1;i<=8;i++)ev('pointermove',y0+(y1-y0)*i/8);if(!sin)ev('pointerup',y1)};
  arrastra(r,'0',3);comprueba(lee(r.marco,'Linea.orden()')==='1230','arrastrar la primera ficha al final la deja la última');
  r.toca('[data-m=lnm][data-i="0"][data-d="-1"]');comprueba(lee(r.marco,'Linea.orden()')==='1203','la flecha la sube un puesto');
  await pausa(300);/* las fichas acaban de moverse */arrastra(r,'1',2,true);const antes=lee(r.marco,'Linea.orden()');r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();
  await hasta(()=>!r.marco.contentWindow.__vieja&&r.q('#lnl[data-ya]'),20000,'el móvil vuelve a las fichas');comprueba(antes==='2013'&&lee(r.marco,'Linea.orden()')===antes,'al recargar a medio arrastrar sigue el orden ('+antes+')');
  /* z mueve y no pulsa Listo; h no toca nada */
  z.toca('[data-m=lnm][data-i="3"][data-d="-1"]');r.toca('[data-m=linea]');await hasta(()=>G().resp[r.M.id],6000,'llega el orden de quien pulsa Listo');comprueba(G().resp[r.M.id]===antes,'a la tele le llega ese orden');
  for(const v of['0012','01234','012','abcd',5,null,{a:1},['0123'],'4012'])if(lee(s.tele,'Linea.recibe('+JSON.stringify(v)+')')!==null)comprueba(false,'la tele acepta basura: '+v);
  const g0=await s.recargaTele();comprueba(G().fase==='jugar'&&G().lin.o===g0.lin.o&&G().resp[r.M.id]===antes,'al recargar la tele sigue la misma ronda');
  lee(s.tele,'G.hasta=Date.now()+9000;emitir()');await enFase(s,'suspense');
  comprueba(G().resp[z.M.id]==='0132','quien ha movido algo y no pulsa Listo manda su orden al acabar');comprueba(G().resp[h.M.id]===undefined,'quien no ha tocado nada no cuenta');
  await hasta(()=>G().paso===2,8000);await s.recargaTele();comprueba(G().fase==='suspense','al recargar la tele a media línea se vuelve a colocar');await enFase(s,'reveal');
  const d=G().d,bien=Object.entries(d.res).every(([i,x])=>{const v=G().resp[i],o=G().lin.o;let n=0;for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)n+=o.indexOf(v[a])<o.indexOf(v[b]);return n===x&&(d.pts[i]||0)===[0,0,1,2,3,4,7][x]*(G().final?2:1)});
  comprueba(bien,'los puntos salen de las parejas bien puestas');comprueba(d.fin.every((x,i)=>!i||x[1]>d.fin[i-1][1])&&s.tele.contentDocument.querySelectorAll('.lns.ya').length===4,'la línea sale entera y en orden');
  await hasta(()=>r.q('.lnr li b'),6000);comprueba(r.q('.lnr li b').textContent===String(d.fin[0][1]),'el móvil enseña el orden bueno con sus años');
  h.quieto=z.quieto=r.quieto=false;s.finLinea=()=>{clearInterval(mira);comprueba(miradas>20&&!fugas.size,'los años no llegan a ningún móvil antes de revelar ('+miradas+' miradas)'+(fugas.size?': '+[...fugas]:''))};
  await enFase(s,'podio');s.finLinea()}},
 encuesta:{t:'La encuesta: agrupar, turnos, robo, recargar la tele y los móviles, y perder a quien tiene el turno',n:5,tope:300,op:{tres:1,irregular:true,antes:"G.cfg.juegos=['encuesta'];emitir()",juegos:['encuesta']},async eventos(s){
  /* lo que falta por destapar no puede estar en ningún móvil */
  let miradas=0;const fugas=new Set(),mira=setInterval(()=>{const G=s.G;if(!G||G.juego!=='encuesta'||G.fase!=='votar'||!G.enc.pan)return;miradas++;for(const r of s.robots){const E=r.E;if(!E||E.k!==G.k||E.fase!=='votar')continue;const t=JSON.stringify(E.d);G.enc.pan.P.filter(x=>!x.vis).forEach(x=>{if(t.includes('"'+x.tx+'"'))fugas.add(r.nombre+': '+x.tx)})}},60);
  const quietos=v=>s.robots.forEach(r=>{if(!s.ausentes.has(r))r.quieto=v}),de=id=>s.robots.find(r=>r.M&&r.M.id===id),paso=(p,mas)=>enFase(s,p==='escribe'?'jugar':'votar',G=>G.d.paso===p&&(!mas||mas(G)));
  const manda=async(r,v)=>{comprueba(await hasta(()=>r.q('#txt')&&r.pon('#txt',v)&&r.toca('[data-m=encuesta]'),8000),r.nombre+' escribe «'+v+'»')},recarga=async(r,sel)=>{r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();return hasta(()=>!r.marco.contentWindow.__vieja&&r.q(sel),20000,r.nombre+' vuelve')};
  /* ronda 1: contestan; uno recarga a medio escribir */
  await paso('escribe');quietos(true);const [a,b,c,d,e]=s.robots;await hasta(()=>s.robots.every(r=>r.q('#r2')),9000,'salen las tres preguntas en todos los móviles');
  a.pon('#r0','El Unicornio');await recarga(a,'#r0');comprueba(a.q('#r0').value==='El Unicornio','al recargar a medias sigue lo escrito');comprueba(!a.toca('.zz')&&b.toca('[data-m=encuesta]')&&/al menos una/.test(b.q('#mverr').textContent),'en blanco no se envía');
  const t=['El Unicornio','unicornios','unicornió','una cosa rarísima','xilófono marciano'];s.robots.forEach((r,i)=>{r.pon('#r0',t[i]);r.toca('[data-m=encuesta]')});await paso('panel');
  const G1=s.G,u=G1.enc.pan.P[0];comprueba(/^Unicorni[oó]$/.test(u.tx)&&u.n===3&&G1.enc.pan.P.length===6&&G1.enc.pan.otras.length===2&&!Object.keys(G1.resp).length,'agrupa «El Unicornio», «unicornios» y «unicornió» con 3 votos y olvida quién lo dijo: '+G1.enc.pan.P.map(x=>x.tx+' '+x.n).join(', '));
  /* turnos: acierto, recarga de quien escribe, recarga de la tele, y se va quien tiene el turno */
  let v=de(s.G.d.va);await hasta(()=>v.q('#txt'),8000);comprueba(s.robots.filter(r=>r.q('[data-m=encuesta]')).length===1,'solo envía quien tiene el turno (el otro bando va escribiendo su robo, sin enviarlo)');await manda(v,'unicornio');await hasta(()=>s.G.d.ac===1,6000);comprueba(s.G.d.ac===1&&s.G.d.ab[0]&&s.G.d.ab[0].n===3,'acierta y se destapa con sus 3 votos');
  await hasta(()=>{v=de(s.G.d.va);return v&&v.q('#txt')},8000);v.pon('#txt','a medio');await recarga(v,'#txt');comprueba(v.q('#txt').value==='a medio','quien tiene el turno recarga y sigue lo escrito');
  const x=await s.recargaTele();comprueba(s.G.fase==='votar'&&s.G.d.paso==='panel'&&s.G.d.va===x.d.va&&s.G.d.ac===1&&JSON.stringify(s.G.enc)===JSON.stringify(x.enc),'al recargar la tele siguen el panel, el turno y los bandos');
  const f0=s.G.d.f,va=s.G.d.va,ban=s.G.d.bn.ids.length;await s.cambia(v,true);const t0=Date.now();await hasta(()=>s.G.d.va!==va||s.G.d.paso!=='panel',30000,'pasa el turno al irse su móvil');comprueba(s.G.d.f===f0,`se va quien tiene el turno: sigue otra persona sin fallo, a los ${((Date.now()-t0)/1000).toFixed(1)} s (bando de ${ban})`);await s.cambia(v,false);
  for(let i=0;i<4&&s.G.d.paso==='panel';i++){const n=s.G.d.turno;await hasta(()=>{v=de(s.G.d.va);return v&&v.E&&v.E.d.turno===n&&v.q('#txt')},15000);await manda(v,'qwx'+'abcd'[i]+'kkk');await hasta(()=>s.G.d.turno!==n||s.G.d.paso!=='panel',8000)}
  comprueba(s.G.d.paso==='robo'&&s.G.d.f===3,'a los tres fallos hay robo');const la=s.robots.filter(r=>!s.G.d.bn.ids.includes(r.M.id)),falta=s.G.enc.pan.P.find(o=>!o.vis).tx;await hasta(()=>la.every(r=>r.q('#txt')),8000,'los demás pueden robar');comprueba(s.robots.filter(r=>r.q('#txt')).length===la.length,'el bando que jugaba no escribe');
  await manda(la[0],falta);for(const r of la.slice(1))await manda(r,'nada de nada');await enFase(s,'reveal');const P=s.G.d.pts;comprueba(P[la[0].M.id]===3&&s.G.d.bn.ids.every(i=>P[i]===1)&&la.slice(1).every(r=>!P[r.M.id]),'turrones: 1 por acierto a todo el bando y 3 al robo '+JSON.stringify(P));
  /* juntar desde el móvil del mando */
  const m=de(lee(s.tele,'capitan()')),[y,z]=s.G.d.otras.map(o=>o.tx);comprueba(await hasta(()=>m.toca('[data-m=enjun]'),8000),'el mando puede juntar');await hasta(()=>m.q('[data-m=enuna]'),4000);m.toca(`[data-m=enuna][data-v="${y}"]`);await pausa(200);m.toca(`[data-m=enuna][data-v="${z}"]`);comprueba(await hasta(()=>s.G.d.otras.length===1&&s.G.d.otras[0].n===2,5000),'junta dos parecidas a mano');
  quietos(false);/* la ronda 2 y la 3 las juegan solos */await enFase(s,'reveal',G=>G.ronda===2);await enFase(s,'reveal',G=>G.ronda===3);clearInterval(mira);comprueba(miradas>50&&!fugas.size,`nada oculto llega a los móviles (${miradas} miradas)${fugas.size?': '+[...fugas].join(', '):''}`)}},
 cuela:{t:'Cuela la trola: la verdad escrita, iguales, HTML, recargar en cada fase, votar la propia, quitar y desconectarse',n:5,tope:300,op:{tres:1,irregular:true,antes:"G.cfg.juegos=['cuela'];emitir()",juegos:['cuela']},async eventos(s){
  const T=c=>lee(s.tele,c),J=JSON.stringify,recarga=async(r,sel)=>{r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();return hasta(()=>!r.marco.contentWindow.__vieja&&r.q(sel),20000,r.nombre+' vuelve')},escribe=(r,t)=>hasta(()=>r.q('#txt')&&r.pon('#txt',t)&&r.toca('[data-m=cuela]'),8000,r.nombre+' escribe');
  /* ningún móvil puede saber cuál es la verdad antes de revelar */
  let miradas=0;const fugas=new Set(),mira=setInterval(()=>{const G=s.G;if(!G||G.juego!=='cuela'||!['jugar','votar','suspense'].includes(G.fase))return;const v=T('Cuela.lima(Cuela.DATOS.find(o=>o.q===G.cue.q).v)');for(const r of s.robots){const E=r.E;if(!E||E.k!==G.k||!['jugar','votar','juicio'].includes(E.fase))continue;miradas++;const d=J(E.d);if(E.fase!=='votar'&&d.includes('"'+v+'"')||/"(si|de|casa|sol|votos|x)"/.test(d))fugas.add(r.nombre+' en '+E.fase)}},80);
  await enFase(s,'jugar');s.robots.forEach(r=>r.quieto=true);const [a,b,c,d,e]=s.robots,v=T('Cuela.DATOS.find(o=>o.q===G.cue.q).v');
  await escribe(a,v);comprueba(await hasta(()=>/Esa es la verdad/.test(a.q('#mvcuerpo').textContent),6000)&&!s.G.resp[a.M.id]&&!s.robots.some(r=>r!==a&&/Esa es la verdad/.test(r.q('#mvcuerpo').textContent)),'a quien escribe la verdad se le dice, solo en su móvil');
  a.pon('#txt','una cosa a medias');await recarga(a,'#txt');comprueba(a.q('#txt').value==='una cosa a medias','al recargar sigue lo que estaba escribiendo');
  await escribe(a,'Un Tractor  Verde.');await escribe(b,'tractor verde');await escribe(c,'<img src=x onerror=alert(1)>');await hasta(()=>d.toca('[data-m=cuidea]'),5000);comprueba(await hasta(()=>d.toca('[data-m=cuusa]'),6000),'«Dame una idea» y usarla');
  const g=await s.recargaTele();comprueba(s.G.fase==='jugar'&&s.G.d.q===g.d.q&&Object.keys(s.G.resp).length>=3,'al recargar la tele siguen el dato y las trolas');
  await hasta(()=>e.q('#txt')&&e.pon('#txt','un botijo con ruedas'),6000);T('G.hasta=Date.now()+8000;emitir()');await enFase(s,'votar');await hasta(()=>s.robots.every(r=>r.E.fase==='votar'&&r.q('.cuv')),8000,'todos pueden votar');
  const O=()=>T('G.cue.ops'),de=t=>O().find(o=>o.t===t);comprueba(de('un tractor verde').de.length===2&&!!de('un botijo con ruedas')&&O().length===5,'junta las iguales y envía sola la que estaba sin enviar ('+O().length+' opciones)');
  comprueba(!s.robots.some(r=>r.q('.cuv img'))&&!s.tele.contentDocument.querySelector('.cuo img')&&/<img/.test(a.q('.cuv').textContent),'el HTML sale como texto en la tele y en los móviles');
  comprueba([a,b,c,d,e].every(r=>r.q('.cuv button:disabled')&&r.marco.contentDocument.querySelectorAll('.cuv button:disabled').length===1),'cada uno tiene apagada la suya');await recarga(b,'.cuv');comprueba(await hasta(()=>b.q('.cuv button:disabled'),5000),'también después de recargar');
  lee(b.marco,`manda(${J(de('un tractor verde').k)})`);comprueba(await hasta(()=>s.G.d.suya[b.M.id]&&b.q('.cuv')&&!lee(b.marco,'pend'),6000)&&!s.G.resp[b.M.id],'si aun así se manda, la tele no la cuenta y el móvil vuelve a la lista');
  const voto=(r,t)=>hasta(()=>r.toca(`[data-m=vota][data-id="${de(t).k}"]`),6000,r.nombre+' vota'),vt=T('Cuela.lima(Cuela.DATOS.find(o=>o.q===G.cue.q).v)'),fea=O().find(o=>o.t.includes('<img')).t;
  await voto(c,'un tractor verde');await voto(d,fea);await hasta(()=>s.G.resp[d.M.id],5000);const m=s.robots.find(r=>r.M.id===r.E.cap);comprueba(await hasta(()=>m.toca('[data-m=cuq]'),5000)&&await hasta(()=>m.toca(`[data-m=cufuera][data-id="${de(fea).k}"]`),5000)&&await hasta(()=>!O().some(o=>o.t===fea)&&!s.G.resp[d.M.id]&&d.q('.cuv'),6000),'el mando quita una respuesta desde el móvil y quien la había votado vota otra vez');
  const x=await s.recargaTele();comprueba(s.G.fase==='votar'&&J(O().map(o=>o.k))===J(x.cue.ops.map(o=>o.k)),'al recargar la tele siguen las opciones en el mismo orden');
  await hasta(()=>[a,b,d].every(r=>r.q('.cuv')),8000);await voto(a,vt);await voto(b,vt);await voto(d,'un tractor verde');await s.cambia(e,true);await enFase(s,'suspense');const y=await s.recargaTele();comprueba(s.G.fase==='suspense'&&J(s.G.d.pts)===J(y.d.pts),'al recargar la tele en pleno destape, sigue');
  await enFase(s,'reveal');const P=s.G.d.pts;comprueba(P[a.M.id]===6&&P[b.M.id]===6&&Object.keys(P).length===2,'turrones: 4 por la verdad y 1 por cada uno que pica '+J(Object.values(P)));comprueba(await hasta(()=>a.E.fase==='reveal'&&a.q('.premio')&&a.q('#mvcuerpo').textContent.includes(vt),5000),'y el móvil enseña la verdad al final');
  await s.cambia(e,false);s.robots.forEach(r=>r.quieto=r===a);await pausa(400);lee(s.tele,'seguir()');await enFase(s,'jugar',G=>G.ronda===2);
  const v2=T('Cuela.DATOS.find(o=>o.q===G.cue.q).v');await escribe(a,v2);await hasta(()=>s.G.d.buena[a.M.id],6000);T('cerrar()');const k2=T('G.cue.ops.find(o=>o.si).k'),bt=()=>a.q(`[data-m=vota][data-id="${k2}"]`);comprueba(await hasta(()=>bt()&&!bt().disabled,8000),'quien escribió la verdad y nada más puede votarla');bt()&&bt().click();await hasta(()=>s.G.resp[a.M.id]===k2,5000);await enFase(s,'reveal',G=>G.ronda===2);comprueba(s.G.d.pts[a.M.id]===4,'y cobra 4');a.quieto=false;
  await enFase(s,'reveal',G=>G.ronda===3);clearInterval(mira);comprueba(miradas>50&&!fugas.size,`la verdad no llega a los móviles antes de tiempo (${miradas} miradas) ${[...fugas].join(', ')}`)}},
 cuelaeq:{t:'Cuela la trola con dos equipos y un móvil por persona; se va quien escribe',n:4,op:{tres:1,antes:"G.cfg.eq=2;G.cfg.juegos=['cuela'];barajar();emitir()",juegos:['cuela'],irregular:true,eqs:1},async eventos(s){
  await enFase(s,'jugar');s.robots.forEach(r=>r.quieto=true);const G=s.G;comprueba(G.d.esc.length===2,'escribe uno de cada equipo');await hasta(()=>s.robots.every(r=>r.E.fase==='jugar'&&(r.q('#txt')||r.q('.espera'))),6000);comprueba(s.robots.filter(r=>r.q('#txt')).length===2,'solo ellos tienen el campo');
  const r=s.robots.find(r=>r.M.id===G.d.esc[0]),c=s.robots.find(x=>x!==r&&x.yo.e===r.yo.e);await s.cambia(r,true);comprueba(await hasta(()=>c.q('#txt'),30000),'si su móvil se va, escribe otra persona del equipo');await s.cambia(r,false);s.robots.forEach(r=>r.quieto=false);
  await enFase(s,'reveal')}},
 trola:{t:'¿Verdad o trola?: el secreto no sale antes de tiempo, recargar, pasar y desconectarse en cada paso',n:4,tope:300,op:{irregular:true,antes:"G.cfg.juegos=['trola'];emitir()",juegos:['trola']},async eventos(s){
  /* se mira todo el rato lo que saben la tele y los móviles: ni el papel ni el arranque antes de cerrar los votos */
  let miradas=0;const fugas=new Set(),limpia=o=>{const {juego,cfg,hechos,nombre,resp,...x}=o;return JSON.stringify(x)};
  const mira=setInterval(()=>{const G=s.G;if(!G||G.juego!=='trola'||!['jugar','votar'].includes(G.fase))return;miradas++;
   const mal=/"(verdad|trola)"|"era"/,c=s.robots.find(r=>r.M&&r.M.id===G.d.prota),a=c&&lee(c.marco,'(JSON.parse(memo("trola")||"{}")).arr');
   for(const [q,o] of [['la tele',G],...s.robots.filter(r=>r!==c&&r.E&&r.E.k===G.k&&['jugar','votar'].includes(r.E.fase)).map(r=>[r.nombre,r.E])]){const t=limpia(o);if(mal.test(t)||a&&t.includes(a.slice(0,30)))fugas.add(q+' en '+G.d.paso)}},60);
  const paso=(p,mas)=>enFase(s,p==='voto'||p==='abre'?'votar':'jugar',G=>G.d.paso===p&&(!mas||mas(G))),cuenta=()=>s.robots.find(r=>r.M&&r.M.id===s.G.d.prota),papel=r=>JSON.parse(lee(r.marco,'memo("trola")')||'{}');
  const quietos=v=>s.robots.forEach(r=>{if(!s.ausentes.has(r))r.quieto=v}),reloj=n=>lee(s.tele,`G.hasta=Date.now()+${n};emitir()`),hanContado=[];
  const lleva=async(r,sel)=>{comprueba(await hasta(()=>r.toca(sel),8000),'aparece '+sel)};
  /* ronda 1: recargar el móvil de quien cuenta, y la tele al votar */
  await paso('piensa');quietos(true);let c=cuenta();await hasta(()=>c.q('[data-m=trve]'),8000);comprueba(!c.q('.trs'),'el papel no se enseña hasta tocar «Ver mi papel»');
  await lleva(c,'[data-m=trve]');await lleva(c,'[data-m=trte]');const p1=papel(c);comprueba(p1.k===s.G.k&&['verdad','trola'].includes(p1.v)&&(p1.v==='trola')===!!p1.arr,'papel sorteado en su móvil; con trola, arranque ('+p1.v+')');
  c.marco.contentWindow.__vieja=1;c.marco.contentWindow.location.reload();await hasta(()=>!c.marco.contentWindow.__vieja&&c.q('.trs'),20000,'el móvil vuelve a su papel');const p2=papel(c);
  comprueba(p2.v===p1.v&&p2.sel===p1.sel&&p2.arr===p1.arr,'al recargar sigue el mismo papel, tema y arranque');
  await lleva(c,'[data-m=trsi]');await paso('cuenta');await hasta(()=>s.G.d.tema,4000,'la tele sabe el tema');await lleva(c,'[data-m=trsi]');await paso('pregunta');await lleva(c,'[data-m=trsi]');await paso('voto');
  const otros=s.robots.filter(r=>r!==c);await hasta(()=>otros.every(r=>r.q('.trz')),6000);comprueba(!c.q('.trz')&&otros.every(r=>r.q('.trz')),'votan todos menos quien cuenta');
  lee(s.tele,`oir({t:'r',id:${JSON.stringify(c.M.id)},k:G.k,v:'verdad'});oir({t:'r',id:${JSON.stringify(otros[0].M.id)},k:G.k,v:'nada'})`);comprueba(!Object.keys(s.G.resp).length,'la tele no admite el voto de quien cuenta ni un voto raro');
  const mal=p1.v==='verdad'?'trola':'verdad';otros[0].toca(`[data-id=${p1.v}]`);await hasta(()=>Object.keys(s.G.resp).length===1,5000);const a=await s.recargaTele();comprueba(s.G.d.paso==='voto'&&Object.keys(s.G.resp).length===1&&s.G.k===a.k,'al recargar la tele siguen el paso y los votos');
  otros[1].toca(`[data-id=${mal}]`);otros[2].toca(`[data-id=${mal}]`);await enFase(s,'reveal');hanContado.push(c.M.id);
  comprueba(s.G.d.era===p1.v&&s.G.d.pts[otros[0].M.id]===4&&!s.G.d.pts[otros[1].M.id]&&s.G.d.pts[c.M.id]===3,'acertar da 4 y engañar a 2 de 3 da 3: '+JSON.stringify(s.G.d.pts));
  await pausa(600);quietos(false);
  /* ronda 2: pasar; después, quien toca se va mientras piensa */
  await paso('piensa',G=>G.ronda===2);quietos(true);const pasa=cuenta();comprueba(!hanContado.includes(pasa.M.id),'nadie repite antes de que cuenten todos');const k=s.G.k;await lleva(pasa,'[data-m=trpa]');
  await hasta(()=>s.G.k!==k,6000,'pasar cambia de persona');const va=cuenta();comprueba(va!==pasa&&s.G.ronda===2,'pasa y cuenta otra persona en la misma ronda');
  const k2=s.G.k;await s.cambia(va,true);await hasta(()=>s.G.k!==k2,30000,'quien se va mientras piensa deja su sitio');const c3=cuenta();comprueba(c3!==va&&c3!==pasa&&s.G.d.paso==='piensa','le toca a otra persona, y no a quien pasó');await s.cambia(va,false);
  /* esa persona ve su papel y se le apaga el móvil mientras cuenta: la partida llega al final y se marca a mano */
  await lleva(c3,'[data-m=trve]');await lleva(c3,'[data-m=trte]');await lleva(c3,'[data-m=trsi]');await paso('cuenta');await s.cambia(c3,true);reloj(1200);await paso('pregunta');reloj(1200);await paso('voto');quietos(false);await paso('abre');
  const d=s.tele.contentDocument;comprueba(await hasta(()=>d.querySelector('[data-tr=trola]'),12000),'si su móvil no contesta, la tele deja marcarlo a mano');d.querySelector('[data-tr=trola]').click();
  await enFase(s,'reveal');comprueba(s.G.d.era==='trola'&&Object.values(s.G.d.pts).length>0,'marcado a mano, reparte turrones');await s.cambia(c3,false);
  /* ronda 3: se apaga y nadie marca nada: tampoco se atasca */
  await paso('piensa',G=>G.ronda===3);const c4=cuenta();await paso('voto');await s.cambia(c4,true);await paso('abre');await pausa(400);reloj(1500);await enFase(s,'reveal',G=>G.ronda===3);comprueba(!Object.keys(s.G.d.pts).length,'sin saber qué era, la ronda acaba sin turrones');await s.cambia(c4,false);
  await enFase(s,'podio');clearInterval(mira);comprueba(!fugas.size&&miradas>100,`el papel no sale del móvil antes de tiempo (${miradas} miradas)${fugas.size?': '+[...fugas].join(', '):''}`);
  /* sorteo, turnos y puntos */
  const q=x=>lee(s.tele,x);comprueba(q("JSON.stringify([Trola.puntos({a:'verdad',b:'trola'},'verdad','p'),Trola.puntos({a:'trola'},'trola','p'),Trola.puntos({a:'verdad'},'trola','p'),Trola.puntos({},'trola','p')])")==='[{"a":4,"p":2},{"a":4},{"p":4},{}]','cuentas de los turrones');
  comprueba(q("JSON.stringify(Trola.migra({cfg:{juegos:['time','amigo','trola']},hechos:['time','amigo'],juego:'amigo',fase:'juicio',d:{prota:'a'},resp:{a:1},hasta:9}).cfg.juegos)")==='["time","trola"]','los ajustes guardados con el juego viejo pasan al nuevo')}},
 busca:{t:'Busca y trae: un móvil que se va, una ronda sin nada, pasar, juez fijo, juez que se va y recargar la tele',n:6,op:{tres:1,irregular:true,antes:"G.cfg.arb=1;G.cfg.juegos=['busca'];emitir()",juegos:['busca']},async eventos(s){
  const G=()=>s.G,de=id=>s.robots.find(r=>r.M&&r.M.id===id),mando=()=>G().orden[0],quietos=v=>s.robots.forEach(r=>{if(!s.ausentes.has(r))r.quieto=v}),tele=q=>s.tele.contentDocument.querySelector(q);
  const nuevos=lee(s.tele,`(()=>{const a=localStorage.getItem('calo-busca'),l=Array.from({length:Busca.ENCARGOS.length},()=>Busca.encargo()),m=Array.from({length:30},()=>Busca.encargo());a?localStorage.setItem('calo-busca',a):localStorage.removeItem('calo-busca');return[l.length,new Set(l).size,m.filter(x=>l.slice(-30).includes(x)).length]})()`);
  comprueba(nuevos[0]>=80&&nuevos[1]===nuevos[0]&&!nuevos[2],`${nuevos[0]} encargos, sin repetir hasta gastarlos y sin repetir los 30 últimos al volver a empezar`);
  const pun=lee(s.tele,`JSON.stringify([Busca.puntos([{id:'a',si:false},{id:'b',si:true},{id:'c',si:true}],'c'),Busca.media({b:4,c:5},4)])`);comprueba(pun==='[{"b":4,"c":5},2]','puntos: 3 por traerlo, 1 al primero que vale y 2 al más original; el juez, la media ('+pun+')');
  /* ronda 1: uno se sienta en el cartel, otro pasa, otro se va a mitad; se recarga la tele con llegadas apuntadas */
  await enFase(s,'cartel');quietos(true);const fijo=s.robots.find(r=>r.M.id!==mando());await hasta(()=>fijo.toca('[data-m=bsit]'),8000,'sale el botón de quedarse sentado');
  comprueba(await hasta(()=>G().j[fijo.M.id].sen===1,4000),'uno se queda sentado desde su móvil');de(mando()).toca('[data-m=sig]');await enFase(s,'jugar');
  const q=[G().d.q];comprueba(G().d.juez===fijo.M.id&&G().d.sale.length===4+1&&!G().d.sale.includes(fijo.M.id),'juzga quien está sentado y buscan los demás');
  const [a,b,c,d,e]=G().d.sale.map(de);await hasta(()=>a.q('[data-m=tengo]')&&b.q('[data-m=bpaso]'),6000,'sale «¡Lo tengo!»');
  b.toca('[data-m=bpaso]');a.toca('[data-m=tengo]');comprueba(await hasta(()=>G().resp[b.M.id]==='paso'&&G().d.van[0]===a.M.id,5000),'uno pasa y otro lo tiene');
  const g=await s.recargaTele();comprueba(G().k===g.k&&G().d.van.join()===g.d.van.join()&&G().d.q===g.d.q&&tele('#bul .ya'),'al recargar la tele sigue el orden de llegada');
  await s.cambia(e,true);c.toca('[data-m=tengo]');await hasta(()=>G().d.van.length===2,5000);tele(`[data-b=tengo][data-id="${d.M.id}"]`).click();comprueba(G().d.van.length===3,'también se apunta desde la tele');
  const t=Date.now();await enFase(s,'juicio');comprueba(Date.now()-t<50000,`con un móvil apagado, la ronda sigue a los ${Math.round((Date.now()-t)/1000)} s`);await s.cambia(e,false);e.quieto=true;
  await hasta(()=>fijo.q('[data-m=bori]'),5000,'el juez decide en su móvil');fijo.toca(`[data-m=bori][data-id="${c.M.id}"]`);fijo.toca(`[data-m=juez][data-id="${a.M.id}"]`);
  await hasta(()=>G().d.ori===c.M.id&&!G().d.op[0].si,5000,'llega el veredicto');fijo.toca('[data-m=listo]');await enFase(s,'reveal');
  const p=G().d.pts;comprueba(!p[a.M.id]&&p[c.M.id]===6&&p[d.M.id]===3&&p[fijo.M.id]===Math.round(9/5)&&!p[b.M.id],'cobran: primero que vale y original 6, otro 3, juez la media '+JSON.stringify(Object.values(p)));
  /* ronda 2: nadie trae nada */
  await pausa(600);de(mando()).toca('[data-m=sig]');await enFase(s,'jugar',G=>G.ronda===2);q.push(G().d.q);comprueba(G().d.juez===fijo.M.id&&G().d.sale.includes(b.M.id),'el juez fijo sigue y quien pasó vuelve a buscar');
  lee(s.tele,'G.hasta=Date.now()+2500;emitir()');await enFase(s,'reveal',G=>G.ronda===2);comprueba(!Object.keys(G().d.pts).length&&/Nadie/.test(tele('.ans').textContent),'si nadie trae nada, se dice y se sigue');
  /* ronda 3: el juez se levanta; el que toca ahora se va a mitad del juicio */
  fijo.toca('[data-m=bsit]');await hasta(()=>!G().j[fijo.M.id].sen,4000,'el juez fijo se levanta');await pausa(500);de(mando()).toca('[data-m=sig]');await enFase(s,'jugar',G=>G.ronda===3);q.push(G().d.q);const j=G().d.juez;
  await hasta(()=>G().d.sale.every(i=>de(i).q('[data-m=tengo]')),6000);G().d.sale.forEach(i=>de(i).toca('[data-m=tengo]'));await enFase(s,'juicio');await s.cambia(de(j),true);
  comprueba(await hasta(()=>G().d.juez&&G().d.juez!==j,25000),'si el juez se va, le toca a otra persona');await s.cambia(de(j)||s.robots.find(r=>s.ausentes.has(r)),false);
  comprueba(new Set(q).size===3,'tres encargos distintos');quietos(false)}},
 buscaeq:{t:'Busca y trae por equipos de varios móviles: salen personas distintas y se puede cambiar quién sale',n:6,op:{tres:1,irregular:true,porEq:1,antes:"G.cfg.arb=1;G.cfg.eq=2;G.cfg.juegos=['busca'];emitir()",juegos:['busca']},async eventos(s){
  const G=()=>s.G,de=id=>s.robots.find(r=>r.M&&r.M.id===id),han=[];
  for(let n=1;n<4;n++){await enFase(s,'jugar',G=>G.ronda===n);s.robots.forEach(r=>r.quieto=true);const g=G();comprueba(g.d.sale.length===2&&new Set(g.d.sale.map(i=>g.j[i].e)).size===2&&!g.d.sale.includes(g.d.juez),`ronda ${n}: sale uno de cada equipo y juzga otro`);
   if(n===1){const x=g.d.sale[0],r=de(x);await hasta(()=>r.q('[data-m=bpaso]'),5000);r.toca('[data-m=bpaso]');comprueba(await hasta(()=>!G().d.sale.includes(x)&&G().d.sale.length===2&&G().j[G().d.sale[0]].e===g.j[x].e,5000),'quien no quiere salir deja su sitio a un compañero');await pausa(400)}
   han.push(...G().d.sale);s.robots.forEach(r=>r.quieto=false);
   await enFase(s,'reveal',G=>G.ronda===n);const f=G(),t=f.final?2:1;comprueba(f.d.op.every(o=>{const y=(f.d.pts[o.id]||0)/t;return f.orden.filter(i=>i!==o.id&&f.j[i].e===f.j[o.id].e).every(i=>(f.d.pts[i]||0)/t===Math.round(y/2))}),`ronda ${n}: los compañeros cobran la mitad`)}
  comprueba(new Set(han).size===6,'en tres rondas han salido los seis ('+new Set(han).size+')')}},
 todo:{t:'Todo o nada: secreto, reparto a medias, un móvil que se va, a cero, cambiar pregunta, recargar la tele y pago final',n:5,op:{irregular:true,antes:"G.cfg.juegos=['todo'];emitir()",juegos:['todo']},async eventos(s){
  const J=o=>JSON.stringify(o),calla=v=>s.robots.forEach(r=>r.quieto=v),mas=(r,i,d)=>r.toca(`[data-m=tdmas][data-i="${i}"][data-d="${d}"]`),todo=(r,i)=>r.toca(`[data-m=tdtodo][data-i="${i}"]`),listos=()=>hasta(()=>s.robots.every(r=>s.ausentes.has(r)||r.E&&r.E.k===s.G.k&&r.q('[data-m=tdtodo]')),9000,'sale el reparto en los móviles'),marca=()=>J(lista().map(p=>p.s)),lista=()=>s.G.orden.map(i=>s.G.j[i]);
  const nuevas=lee(s.tele,`(()=>{const a=localStorage.getItem('calo-todo');localStorage.removeItem('calo-todo');const r=[1,2,3].map(nv=>{const n=Todo.PREGUNTAS.filter(p=>p.nv===nv).length,l=Array.from({length:n},()=>Todo.saca(nv).q),m=Array.from({length:12},()=>Todo.saca(nv).q);return[n,new Set(l).size===n,!m.some(q=>l.slice(-8).includes(q)),new Set(m).size===12]});a?localStorage.setItem('calo-todo',a):localStorage.removeItem('calo-todo');return r})()`);
  comprueba(nuevas.every(x=>x[0]>=30&&x[1]&&x[2]&&x[3]),'ninguna pregunta se repite hasta gastar su nivel, ni justo después ('+nuevas.map(x=>x[0])+')');
  comprueba(lee(s.tele,"Todo.PREGUNTAS.every(p=>[1,2,3].includes(p.nv)&&p.o.length===4&&p.o.every(x=>x)&&new Set(p.o).size===4)"),'todas las preguntas tienen una buena y tres falsas distintas');
  comprueba(J([2,3,5].map(R=>Array.from({length:R},(_,i)=>lee(s.tele,`Todo.cuantas(${i+1},${R})`)).join('')))==='["42","432","44332"]','cuatro respuestas, tres y al final dos');
  /* ronda 1 */
  await enFase(s,'cartel');s.pausada=true;await pausa(500);calla(true);comprueba(/100 monedas valen 20/.test(s.tele.contentDocument.querySelector('.pasos').textContent),'el cartel dice cuánto valen las monedas en la última ronda de la noche');lee(s.tele,'seguir()');await enFase(s,'jugar');await listos();
  let [a,b,c,d,e]=s.robots,k=s.G.it.b,mal=(k+1)%4,otra=(k+2)%4,id=r=>r.M.id;const vale=['q','ops','nv','mon','resc','tope','fin'],secreto=t=>comprueba(s.robots.every(r=>s.ausentes.has(r)||Object.keys(r.E.d).every(x=>vale.includes(x))&&!('it' in r.E)&&!('todo' in r.E)),t);
  secreto('ningún móvil recibe cuál es la buena');comprueba(s.G.d.ops.length===4&&Object.values(s.G.d.mon).every(x=>x===100),'cuatro respuestas y 100 monedas cada uno');
  for(const v of[null,5,'todo',[100],[25,25,25,25],[3,0,0,0],[-5,5,0,0],[105,0,0,0],[50,55,0,0],[0,0,0,0],['50',0,0,0],[1e9,0,0,0],{0:5}])if(lee(s.tele,`Todo.recibe({id:${J(id(a))}},${J(v)})`)!==null)comprueba(false,'la tele acepta basura: '+J(v));
  todo(a,k);a.toca('[data-m=todo]');todo(b,mal);b.toca('[data-m=todo]');
  mas(c,k,25);mas(c,mal,25);mas(c,otra,5);mas(c,[0,1,2,3].find(i=>![k,mal,otra].includes(i)),5);comprueba(J(lee(c.marco,'bor.td').filter(x=>!x))==='[0]','no deja poner monedas en la última respuesta vacía');c.toca(`[data-m=tdno][data-i="${otra}"]`);
  mas(d,k,25);mas(d,k,25);await hasta(()=>s.G.resp[id(a)]&&s.G.resp[id(b)]&&Object.keys(s.G.todo.bor).length>=4,8000,'llegan los repartos, también los que no se han enviado');await pausa(700);
  comprueba(s.G.resp[id(c)]===undefined&&s.G.fase==='jugar','lo que está a medias no cuenta como enviado');await s.cambia(d,true);
  const q1=s.G.d.q;await s.recargaTele();comprueba(s.G.fase==='jugar'&&s.G.d.q===q1&&s.G.it.b===k&&s.G.todo.bor[id(c)].v[k]===25,'al recargar la tele siguen la pregunta y lo que estaba a medias');
  await hasta(()=>lee(c.marco,'redM.vivo()'),8000);c.toca('[data-m=todo]');await pausa(300);comprueba(/50 monedas sin poner/.test((c.q('.tdf')||{}).textContent||''),'antes de enviar avisa de lo que se va a perder');
  const dId=Object.keys(s.G.j).find(i=>s.G.j[i].n===d.nombre);lee(s.tele,'G.hasta=Date.now()+4000;emitir()');await hasta(()=>lee(c.marco,'fin-Date.now()')<900,5000);for(let i=0;i<3;i++){mas(c,k,5);await pausa(60)}await enFase(s,'suspense');await hasta(()=>a.E.susp,4000);comprueba(J(Object.keys(a.E.d))==='["q"]','con las trampillas a punto de abrirse, los móviles aún no saben nada');
  await pausa(3000);await s.recargaTele();comprueba(['suspense','reveal'].includes(s.G.fase),'recargar con las trampillas abriéndose no la rompe');await enFase(s,'reveal');
  const queda=()=>[a,b,c].map(r=>s.G.todo.mon[id(r)]).concat(s.G.todo.mon[dId],s.G.todo.mon[id(e)]);comprueba(J(queda())==='[100,0,40,50,0]','quedan las de la buena, también a quien no envió o se fue: '+queda());
  comprueba(!Object.keys(s.G.d.pts).length&&marca()==='[0,0,0,0,0]','a media partida no hay turrones');await hasta(()=>b.E.fase==='reveal',5000);comprueba(/Te quedas a cero/.test(b.q('#mvcuerpo').textContent)&&/20 para la siguiente/.test(b.q('#mvcuerpo').textContent),'quien se queda a cero sabe que sigue jugando');
  await s.cambia(d,false);d.quieto=true;await hasta(()=>d.yo&&d.yo.on,15000,'vuelve quien se fue');
  /* ronda 2 */
  await pausa(300);lee(s.tele,'seguir()');await enFase(s,'jugar');await listos();comprueba(J(queda())==='[100,20,40,50,20]'&&s.G.d.ops.length===3,'tres respuestas, y la casa deja 20 a quien no tenía nada: '+queda());secreto('la buena sigue sin salir de la tele');
  const q2=s.G.d.q;de0().toca('[data-m=aj]');await hasta(()=>de0().toca('[data-m=otra]'),4000);await hasta(()=>s.G.d.q!==q2,8000,'se cambia la pregunta');function de0(){return s.robots.find(r=>r.M.id===s.G.orden[0])}await listos();comprueba(J(queda())==='[100,20,40,50,20]'&&s.G.ronda===2,'cambiar la pregunta no toca las monedas');
  k=s.G.it.b;mal=(k+1)%3;todo(a,mal);a.toca('[data-m=todo]');await hasta(()=>s.G.resp[id(a)],6000);a.toca('[data-m=corrige]');await pausa(200);todo(a,k);mas(a,mal,5);a.toca('[data-m=todo]');await hasta(()=>s.G.resp[id(a)][k]===100,8000,'se corrige el reparto ya enviado');
  todo(b,k);b.toca('[data-m=todo]');mas(c,k,25);mas(c,mal,5);c.toca('[data-m=tdresto]');comprueba(J(lee(c.marco,'bor.td').slice().sort((x,y)=>x-y))==='[0,10,30]','«Repartir el resto» reparte a partes iguales entre las elegidas');const c2=lee(c.marco,'bor.td')[k];c.toca('[data-m=todo]');todo(d,mal);d.toca('[data-m=todo]');todo(e,mal);e.toca('[data-m=todo]');
  await enFase(s,'reveal');comprueba(J(queda())===J([100,20,c2,0,0]),'con todos listos se cierra solo: '+queda());
  /* ronda 3: dos respuestas y a cobrar */
  await pausa(300);lee(s.tele,'seguir()');await enFase(s,'jugar');await listos();k=s.G.it.b;comprueba(s.G.d.ops.length===2&&s.G.d.fin===1,'al final, dos respuestas');
  s.robots.forEach((r,i)=>{todo(r,i<3?k:1-k);r.toca('[data-m=todo]')});await enFase(s,'reveal');const P=s.G.d.pts;comprueba(P[id(a)]===20&&P[id(b)]===4&&P[id(c)]===c2/5&&!P[id(d)]&&!P[id(e)],'100 monedas son 20 turrones, 20 son 4 y cero, nada: '+J(Object.values(P)));
  comprueba(s.robots.every(r=>s.G.j[id(r)].s===(P[id(r)]||0)),'los turrones entran una sola vez en el marcador');
  comprueba(J(lee(s.tele,`(()=>{const g=JSON.stringify(G),i=G.orden[0];G.final=false;G.hechos=[];G.todo={mon:{[i]:60},bor:{},hechas:2,pagado:0};const s0=G.j[i].s;Todo.salda();const s1=G.j[i].s;Todo.salda();const r=[s1-s0,G.j[i].s-s1];Object.assign(G,JSON.parse(g));return r})()`))===J([lee(s.tele,'G.cfg.juegos.length')>1?6:6,0]),'si se salta el resto, las monedas se pagan en proporción y una vez');
  await pausa(300);calla(false);lee(s.tele,'seguir()');await hasta(()=>s.G.fase==='podio'&&s.G.paso<3&&a.E.susp,5000,'podio a medias');comprueba(s.G.paso<3&&s.robots.every(r=>!/trampillas/i.test(r.q('#mvcuerpo').textContent)),'con el podio a medias los móviles no hablan de trampillas');s.pausada=false}},
 maletin:{t:'El maletín: secreto, trato, sin decidir, recargas, y se van quien mira y quien decide',n:6,op:{tres:1,irregular:true,antes:"G.cfg.juegos=['maletin'];emitir()",juegos:['maletin']},async eventos(s){
  const de=id=>s.robots.find(r=>r.M.id===id),J=o=>JSON.stringify(o),ve=(r,q)=>hasta(()=>r.q(q),8000,q+' en '+r.nombre),calla=v=>s.robots.forEach(r=>r.quieto=v),salidas=[];calla(false);
  const mando=s.G.orden[0],par=G=>[G.d.mira,G.d.decide];
  /* ronda 1: el secreto, la recarga de quien mira y la de la tele, y el trato */
  await enFase(s,'cartel');s.pausada=true;await pausa(600);calla(true);lee(s.tele,'seguir()');await enFase(s,'jugar');
  let G=s.G,a=de(G.d.mira),b=de(G.d.decide),resto=s.robots.filter(r=>r!==a&&r!==b);salidas.push(...par(G));const con=lee(s.tele,'G.mal.con');
  await ve(a,'[data-m=mlmira]');comprueba(!b.q('[data-m=mlmira]')&&resto.every(r=>!r.q('[data-m=mlmira]')),'solo uno puede mirar su maletín');
  a.toca('[data-m=mlmira]');await ve(a,'.mls');const dentro=()=>a.q('.mls')&&(a.q('.mls').classList.contains('si')?'mira':'decide');comprueba(dentro()===con,'quien mira ve lo que hay de verdad');
  await hasta(()=>resto.every(r=>r.E.d.sobre)&&b.E.d.sobre,6000,'el sobre tapado llega a todos');
  const vale=['q','mira','decide','oro','pr','ap','sobre','trato','av'],clave=lee(a.marco,'env.v.t+"|"+env.v.m');
  comprueba([b,...resto].every(r=>Object.keys(r.E.d).every(k=>vale.includes(k))&&!J(r.E).includes('"con"')&&!J(r.E).includes('"m":')),'los demás móviles no reciben ni el premio ni con qué abrir el sobre ('+clave.length+')');
  comprueba(!/premio para|carbón!|\+5 turrones/i.test(s.tele.contentDocument.querySelector('#app').textContent)&&!s.tele.contentDocument.querySelector('.mlx'),'la tele no enseña nada antes de abrir');
  a.marco.contentWindow.__vieja=1;a.marco.contentWindow.location.reload();await hasta(()=>!a.marco.contentWindow.__vieja&&a.q('[data-m=mlver]'),20000,'tras recargar, quien mira puede volver a mirar');a.toca('[data-m=mlver]');await ve(a,'.mls');comprueba(dentro()===con,'y ve lo mismo');
  await s.recargaTele();comprueba(s.G.fase==='jugar'&&lee(s.tele,'G.mal.con')===con,'al recargar la tele el maletín no cambia');await hasta(()=>b.q('[data-m=mlo]')&&lee(b.marco,'redM.vivo()'),8000);
  resto.slice(0,3).forEach((r,i)=>r.toca(`[data-m=vota][data-id=${i%2?'mira':'decide'}]`));b.toca('[data-m=mlo][data-v=mio]');await hasta(()=>s.G.resp[b.M.id],6000);b.toca('[data-m=mlo][data-v=cambio]');await hasta(()=>s.G.resp[b.M.id].o==='cambio',8000,'cambia de idea');
  await pausa(2500);comprueba(s.G.fase==='jugar','no se abre hasta cerrar el trato');b.toca('[data-m=mltrato]');await hasta(()=>s.G.d.trato,8000,'el trato se cierra');comprueba(lee(s.tele,'quedan()')<=5&&s.G.fase==='jugar','a quien no ha apostado le quedan cinco segundos');
  resto[3].toca('[data-m=vota][data-id=mira]');await enFase(s,'suspense');comprueba(resto[0].E.fase!=='reveal','el suspense no llega resuelto a los móviles');await hasta(()=>resto[0].E.susp,4000);comprueba(J(Object.keys(resto[0].E.d))==='["q"]','en el suspense los móviles solo saben que hay que mirar la tele');await enFase(s,'reveal');G=s.G;
  const gana=con==='mira'?'decide':'mira',P=G.d.pts;comprueba(G.d.gana===gana&&P[G.d[gana]]===5&&!P[G.d[gana==='mira'?'decide':'mira']]&&resto.every((r,i)=>(P[r.M.id]||0)===((i===3||i===1?'mira':'decide')===gana?3:0)),'con cambio, el premio pasa al otro: 5 turrones, y 3 a quien acierta ('+J(P)+')');
  /* ronda 2: nadie decide y se va quien mira, sin haber mirado */
  await pausa(300);lee(s.tele,'seguir()');await enFase(s,'jugar');G=s.G;a=de(G.d.mira);b=de(G.d.decide);salidas.push(...par(G));const c2=lee(s.tele,'G.mal.con');comprueba(G.d.oro===1&&G.d.pr===10,'la segunda ronda es el maletín de oro: 10');
  await s.cambia(a,true);lee(s.tele,'G.hasta=Date.now()+16000;emitir()');await pausa(15000);comprueba(s.G.fase==='jugar'&&!lee(s.tele,`vivo(G.j[${J(a.M?a.M.id:G.d.mira)}])`),'quien mira se ha ido y la ronda sigue');await enFase(s,'reveal');comprueba(s.G.d.gana===c2&&!s.G.d.cambia,'sin decisión no hay cambio, y la ronda acaba');await s.cambia(a,false);a.quieto=true;await hasta(()=>a.yo&&a.yo.on,15000,'vuelve quien miraba');
  /* ronda 3: elige, no cierra y se va: vale lo elegido */
  await pausa(300);lee(s.tele,'seguir()');await enFase(s,'jugar');G=s.G;a=de(G.d.mira);b=de(G.d.decide);salidas.push(...par(G));const c3=lee(s.tele,'G.mal.con');comprueba(new Set(salidas).size===6,'en tres rondas han salido los seis, sin repetir');
  await ve(b,'[data-m=mlo]');b.toca('[data-m=mlo][data-v=cambio]');await hasta(()=>s.G.resp[G.d.decide],8000,'llega la decisión');await s.cambia(b,true);lee(s.tele,'G.hasta=Date.now()+6000;emitir()');await enFase(s,'reveal');comprueba(s.G.d.cambia===1&&s.G.d.gana!==c3&&s.G.d.pts[s.G.d[s.G.d.gana]]===10,'se va quien decide: vale lo que había elegido, y la última ronda dobla');
  await s.cambia(b,false);comprueba(await hasta(()=>b.yo&&b.yo.on,15000),'vuelve quien decidía');
  /* basura, equipos y quitar a uno de los dos */
  for(const v of[null,5,'mira2',{t:'zz',m:1},{o:'otro'},{t:'00000000',m:2},['mira']])if(lee(s.tele,`[G.d.mira,G.d.decide,'x'].some(i=>Maletin.recibe({id:i},${J(v)}))`))comprueba(false,'la tele acepta basura: '+J(v));
  comprueba(lee(s.tele,`(()=>{for(let t=0;t<300;t++){const C={},V={};let u=[];const js=Array.from({length:8},(_,i)=>({id:'p'+i,e:i%2}));for(let r=0;r<4;r++){const q=Maletin.pareja(js,C,V,u,true);if(js.find(p=>p.id===q[0]).e===js.find(p=>p.id===q[1]).e)return false;q.forEach(i=>C[i]=(C[i]||0)+1);V[q[0]]=(V[q[0]]||0)+1;u=q}if(Object.keys(C).length!==8)return false}return Maletin.pareja([{id:'a',e:0},{id:'b',e:0}],{},{},[],true).length===2})()`),'por equipos, la pareja es siempre de equipos distintos y salen todos antes de repetir');
  calla(false);s.pausada=false}},
 subasta:{t:'La subasta: nadie puja, dos a la vez, se va quien gana y el juez, recarga de la tele y descanso de quien ganó',n:4,op:{antes:"G.cfg.juegos=['subasta'];emitir()",juegos:['subasta'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),oye=o=>T('oir('+JSON.stringify(o)+')'),corta=()=>T('G.hasta=Date.now()+300;emitir()'),pts=()=>Object.fromEntries(Object.entries(s.G.j).map(([i,p])=>[i,p.s]));
  /* los retos, uno a uno */
  const R=T('Subasta.RETOS');comprueba(R.length>=90&&new Set(R.map(r=>r.x)).size===R.length,R.length+' retos y ninguno repetido');
  const malos=R.filter(r=>!(r.mn>0&&r.mx>r.mn&&(r.mx-r.mn)%r.p===0&&(r.t==='a'||r.s>=20&&r.s<=60)&&r.x.split('#').length===2));comprueba(!malos.length,'todos con mínimo, máximo y tiempo sensatos'+malos.map(r=>' '+r.x));
  comprueba(T(`(()=>{const v=localStorage.getItem('calo-subastas'),l=[],n=Subasta.RETOS.length;for(let i=0;i<n*3;i++)l.push((Subasta.plantea(lista())).rt.x);if(v)localStorage.setItem('calo-subastas',v);else localStorage.removeItem('calo-subastas');return l.every((x,i)=>!l.slice(Math.max(0,i-30),i).includes(x))})()`),'ningún reto vuelve antes de otros 30');
  /* 1: nadie puja */
  s.mudo=1;await enFase(s,'jugar');const q0=s.G.d.q;T("Mando.abre('partida');document.querySelector('#mando [data-md=otra]').click();if(G.pausa)Mando.sigue()");comprueba(s.G.d.q!==q0&&s.G.ronda===1,'el mando de la tele cambia el reto sin gastar ronda');
  await pausa(300);corta();await hasta(()=>s.G.fase==='reveal',5000,'sin pujas, sigue');comprueba(!Object.keys(s.G.d.pts).length&&/desierto/.test(s.G.d.sol),'nadie puja: reto desierto y nadie cobra');
  /* 2: dos a la vez, sube otro, se va quien gana, se va el juez, se recarga la tele */
  await enFase(s,'jugar',G=>G.ronda===2);T('G.k=azar(4);G.d.rt={...Subasta.RETOS[0]};G.d.q=Subasta.frase(G.d.rt);pintar();emitir()');const rt=s.G.d.rt;
  const cap=s.G.orden[0],[a,b]=s.robots.filter(x=>x.M.id!==cap),lis=()=>s.robots.every(x=>x.E&&x.E.k===s.G.k&&x.E.d.rt.x===rt.x&&x.q('#sbcif')&&x.q('#sbcif').textContent===String(rt.mn));
  await hasta(lis,6000,'los móviles enseñan el mínimo');a.toca('[data-m=sbpuja]');b.toca('[data-m=sbpuja]');await hasta(()=>s.G.d.pu.length,4000,'llega una puja');await pausa(1200);
  comprueba(s.G.d.pu.length===1&&s.G.d.pu[0].v===rt.mn,'dos pujas iguales: solo cuenta la primera');
  const g1=s.G.d.prota===a.M.id?a:b,g2=g1===a?b:a;for(const p of[rt.mn,9999,-3,'8',rt.mn+.5,null])oye({t:'r',id:g2.M.id,k:s.G.k,v:{p}});oye({t:'r',id:g1.M.id,k:s.G.k,v:{p:rt.mn+2}});
  comprueba(s.G.d.pu.length===1,'no valen cifras iguales, imposibles ni pujar contra uno mismo');
  await hasta(()=>g2.q('#sbcif').textContent===String(rt.mn+1),4000);g2.toca('[data-m=sbsube]');await pausa(450);g2.toca('[data-m=sbpuja]');
  comprueba(await hasta(()=>s.G.d.prota===g2.M.id&&s.G.d.pu[0].v===rt.mn+2,4000),'quien iba perdiendo sube dos y se pone por delante');
  comprueba(await hasta(()=>/Gana/.test(g1.q('#sbyo').textContent)&&g1.q('#sbcif').textContent===String(rt.mn+3),4000),'el otro móvil lo ve en directo');
  corta();await enFase(s,'votar');oye({t:'r',id:g2.M.id,k:s.G.k,v:'si'});comprueba(s.G.resp[g2.M.id]==='actúa','quien actúa no apuesta');await s.cambia(g2,true);
  s.mudo='apuestas';await enFase(s,'juicio');s.mudo=1;const quien=()=>s.robots.find(x=>x.M&&x.M.id===s.G.d.juez),j1=quien();comprueba(j1&&j1!==g2&&Object.keys(s.G.d.res).length===3,'aunque se vaya quien gana, hay tres apuestas y un juez que no es él');
  await hasta(()=>j1.toca('[data-m=sbya]'),4000);await hasta(()=>s.G.d.est==='va',4000,'el juez arranca el reloj');for(let i=0;i<2;i++){await hasta(()=>j1.toca('[data-m=sbmas]'),3000);await pausa(250)}
  comprueba(await hasta(()=>s.G.d.c===2,3000),'el juez cuenta dos');oye({t:'sub',id:g1.M.id===s.G.d.juez?cap:g1.M.id,k:s.G.k,s:Date.now()+9e6,c:9});oye({t:'sub',id:j1.M.id,k:s.G.k,s:5,c:1});comprueba(s.G.d.c===2,'ni otro móvil ni un mensaje viejo cambian la cuenta');
  const antes=await s.recargaTele();comprueba(s.G.fase==='juicio'&&s.G.d.est==='va'&&s.G.d.c===2&&s.G.d.juez===antes.d.juez&&s.G.d.prota===antes.d.prota,'al recargar la tele a media actuación siguen el juez, la cuenta y quien actúa');
  T("document.querySelector('[data-sb=mas]').click()");comprueba(s.G.d.c===3,'la tele corrige la cuenta a mano');T('G.hasta=Date.now()+60000');
  const jid=j1.M.id;j1.quieto=true;j1.src=j1.marco.src;j1.marco.src='about:blank';await pausa(900);/* que no quede un saludo suyo en camino */T(`G.j[${JSON.stringify(jid)}].visto=0`);await hasta(()=>s.G.d.juez!==jid,4000,'se va el juez y entra otro');comprueba(s.G.d.juez&&!s.G.d.act.includes(s.G.d.juez)&&s.G.d.c===3,'el juez nuevo hereda la cuenta y no es quien actúa');
  j1.marco.src=j1.src;j1.quieto=false;j1.clave='';await s.cambia(g2,false);
  const j2=quien();while(s.G.d.est==='va'){await hasta(()=>j2.toca('[data-m=sbmas]'),3000);await pausa(300)}comprueba(s.G.d.est==='fin'&&s.G.d.c===rt.mn+2,'al llegar a la cifra se para el reloj');
  const ap={...s.G.d.res},act=s.G.d.prota,ps=pts();j2.toca('[data-m=sbpaga]');await pausa(500);comprueba(s.G.fase==='juicio','un toque de más del juez no reparte');await pausa(700);j2.toca('[data-m=sbpaga]');await enFase(s,'reveal',G=>G.ronda===2);
  const sube=i=>s.G.j[i].s-ps[i];comprueba(sube(act)===T(`Subasta.premio(G.d.rt,${rt.mn+2})`)&&Object.entries(ap).every(([i,v])=>sube(i)===(v==='si'?3:0)),'cobran quien cumple y quienes apostaron que sí');
  /* 3: quien ganó descansa */
  await enFase(s,'jugar',G=>G.ronda===3);comprueba(s.G.d.des.join()===act,'quien ganó descansa');oye({t:'r',id:act,k:s.G.k,v:{p:s.G.d.rt.mn}});comprueba(!s.G.d.pu.length,'y la tele no le acepta la puja');
  comprueba(await hasta(()=>/descansas/.test(g2.q('#mvcuerpo').textContent),15000),'su móvil se lo dice');s.mudo=0;await enFase(s,'reveal',G=>G.ronda===3)}},
 letrasp:{t:'El panel con pulsador: secreto, quién pulsa, quién juzga, rebote, mirar la frase, los 5 segundos, recargar la tele y el mando',n:4,op:{antes:"G.cfg.arb=1;G.cfg.juegos=['letras'];emitir()",juegos:['letras'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),oye=o=>T('oir('+JSON.stringify({t:'let',k:s.G.k,n:s.G.d.paso,...o})+')'),de=id=>s.robots.find(r=>r.M&&r.M.id===id),q=()=>s.G.d.paso[0],calma=()=>T('G.let.t=Date.now()+60000;if(G.hasta)G.hasta=G.let.t;emitir()'),toca=(r,x)=>hasta(()=>r.toca(x),5000,x+' en '+r.nombre);
  const llana=f=>T(`Letras.llana(${JSON.stringify(f)})`),sale=(r,f)=>[f,llana(f)].some(x=>JSON.stringify(r.E||{}).includes(x)||(r.marco.contentDocument.body||{textContent:''}).textContent.includes(x)),secreta=()=>!s.robots.some(r=>sale(r,s.G.let.f));
  const pulsa=async r=>{const e=await hasta(()=>r.E&&r.E.k===s.G.k&&r.E.d.paso===s.G.d.paso&&r.q('[data-m=ltpulsa]:not(:disabled)'),9000,'botón de '+r.nombre),w=e.ownerDocument.defaultView;e.dispatchEvent(new w.PointerEvent('pointerdown',{bubbles:true}));await hasta(()=>s.G.d.tu===r.M.id&&q()==='v',4000,'pulsa '+r.nombre)};
  s.mudo=1;await enFase(s,'jugar');const cap=de(T('capitan()')),[x,y,z]=s.robots.filter(r=>r!==cap);
  comprueba(T('rondas()')===3&&s.G.d.pul===1&&q()==='c','tres frases, y todas con pulsador');await hasta(()=>/[A-Z]/.test(s.G.d.pan),7000,'las letras salen solas');
  comprueba(secreta()&&!s.robots.some(r=>r.q('#ltmp')),'la frase no está en ningún móvil, ni el panel a medias');const v0=s.G.d.vale;comprueba(v0<=7&&v0>=6,'con pocas letras vale casi todo: '+v0);
  await pulsa(x);oye({id:y.M.id,a:'pulsa'});comprueba(s.G.d.tu===x.M.id,'quien pulsa después no se lo quita');comprueba(T(`(()=>{const g=JSON.stringify([G.d,G.let,G.hasta,G.tot]);window.JG=g;G.d.paso='c900';G.let.t0=Date.now()-3000;const k=G.k;oir({t:'let',id:${JSON.stringify(y.M.id)},k,n:'c900',a:'pulsa',ms:2990});oir({t:'let',id:${JSON.stringify(z.M.id)},k,n:'c900',a:'pulsa',ms:2700});return G.d.paso})()`)==='c900','con dos a la vez, la tele espera un momento');await hasta(()=>q()==='v',1500);comprueba(s.G.d.tu===z.M.id,'y gana quien pulsó antes, aunque llegue después');T('[G.d,G.let,G.hasta,G.tot]=JSON.parse(JG);G.d.paso="v901";pintar();emitir()');await pausa(400);comprueba(s.G.d.jz===cap.M.id,'juzga quien administra');const pan=s.G.d.pan;calma();await pausa(1500);comprueba(s.G.d.pan===pan,'mientras lo dice no salen letras');
  oye({id:x.M.id,a:'si'});oye({id:y.M.id,a:'si'});oye({id:x.M.id,a:'mira',pub:'x'});await pausa(300);comprueba(q()==='v'&&s.G.fase==='jugar','nadie más puede darla por buena ni ver la frase');
  comprueba(cap.q('#ltsol').classList.contains('tapado')&&secreta(),'a quien administra le sale tapada');const f=s.G.let.f;await pausa(700);await toca(cap,'#ltsol');await hasta(()=>cap.q('#ltsol').textContent.includes(f),5000,'la ve quien administra');
  comprueba(!s.robots.some(r=>r!==cap&&sale(r,f))&&!JSON.stringify(cap.E).includes(f),'y nadie más, ni va en claro');comprueba(s.G.d.fu.includes(cap.M.id),'quien la ha mirado ya no pulsa en esa frase');await toca(cap,'#ltsol');await hasta(()=>!cap.q('#ltsol').textContent.includes(f),3000,'la vuelve a tapar');
  const a=await s.recargaTele();comprueba(q()==='v'&&s.G.d.tu===a.d.tu&&s.G.d.pan===a.d.pan&&s.G.let.f===a.let.f,'al recargar la tele sigue quien había pulsado');await hasta(()=>s.robots.every(r=>lee(r.marco,'redM.vivo()')),9000);calma();
  await toca(cap,'[data-m=ltno]');await hasta(()=>q()==='p'&&/Rebote/.test(s.G.d.msg),4000,'rebote');await hasta(()=>q()==='c',5000);oye({id:x.M.id,a:'pulsa'});oye({id:cap.M.id,a:'pulsa'});comprueba(q()==='c'&&s.G.d.pan===pan,'quien falla y quien la ha visto no vuelven a pulsar, y sigue por donde iba');await hasta(()=>s.G.d.pan!==pan,6000,'siguen saliendo letras');
  await pulsa(y);const van=T('G.hasta-Date.now()');comprueba(van>3000&&van<=5000,'cinco segundos: '+van);await hasta(()=>s.G.d.tarde===1,6500,'se le acaban');comprueba(q()==='v','y espera el veredicto');const vale=s.G.d.vale;await toca(cap,'[data-m=ltsi]');await enFase(s,'reveal');comprueba(JSON.stringify(s.G.d.pts)===JSON.stringify({[y.M.id]:vale})&&vale<=v0,'acierta: cobra lo que valía al pulsar, '+vale);
  /* 2: pulsa quien administra; y el mando */
  s.sigue&&s.sigue();await enFase(s,'jugar',G=>G.ronda===2);comprueba(!s.G.d.fu.length&&!s.G.d.mir.length,'frase nueva: todos pueden');await pulsa(cap);comprueba(s.G.d.jz&&s.G.d.jz!==cap.M.id&&!cap.q('#ltsol'),'si pulsa quien administra, juzga otra persona');calma();
  T("Mando.abre();Mando.haz.tu('tu:"+z.M.id+"')");comprueba(s.G.d.tu===z.M.id&&q()==='v'&&s.G.d.jz===cap.M.id,'el mando le da el turno a otra persona');const f2=s.G.let.f,k2=s.G.k;T("cambiar()");await enFase(s,'jugar',G=>G.k!==k2);comprueba(s.G.ronda===2&&s.G.let.f!==f2&&q()==='c'&&!/[A-Z]/.test(s.G.d.pan),'cambiar: otra frase, la misma ronda');
  await pulsa(z);T("Mando.abre();Mando.haz.repite()");await enFase(s,'jugar',G=>q()==='c');comprueba(s.G.ronda===2&&!s.G.pausa&&!s.G.d.fu.length,'repetir la ronda');
  for(const r of[x,y,z,cap]){await pulsa(r);calma();await pausa(1000);await toca(de(s.G.d.jz),'[data-m=ltno]');await hasta(()=>q()!=='v'||s.G.fase!=='jugar',4000);if(r!==cap)await hasta(()=>q()==='c',6000)}await enFase(s,'reveal',G=>G.ronda===2);comprueba(!Object.keys(s.G.d.pts).length,'fallan todos: la ronda acaba sin turrones');
  /* 3: nadie toca nada */
  await enFase(s,'jugar',G=>G.ronda===3);await hasta(()=>{T('G.let.iv=.3;if(G.let.t>Date.now()+400)G.let.t=Date.now()+200');return s.G.fase!=='jugar'},45000,'nadie pulsa y acaba sola');comprueba(!Object.keys(s.G.d.pts||{}).length,'nadie cobra');s.mudo=0}},
 letraspuno:{t:'El panel con pulsador y un móvil por equipo',n:3,op:{antes:"G.cfg.arb=1;G.cfg.juegos=['letras'];pintar();emitir()",uno:1,juegos:['letras']}},
 letraspeq:{t:'El panel con pulsador y dos equipos: falla uno y queda fuera su equipo; acierta otro y cobra entero',n:4,op:{antes:"G.cfg.arb=1;G.cfg.eq=2;G.cfg.juegos=['letras'];emitir()",juegos:['letras'],irregular:true,eqs:1},async eventos(s){
  const T=c=>lee(s.tele,c),de=id=>s.robots.find(r=>r.M&&r.M.id===id),q=()=>s.G.d.paso[0],eq=r=>s.G.j[r.M.id].e,toca=(r,x)=>hasta(()=>r.toca(x),5000,x+' en '+r.nombre);
  const pulsa=async r=>{await hasta(()=>r.q('[data-m=ltpulsa]:not(:disabled)'),6000);r.toca('[data-m=ltpulsa]');await hasta(()=>s.G.d.tu===r.M.id&&q()==='v',4000,'pulsa '+r.nombre)};
  s.mudo=1;await enFase(s,'jugar');const x=s.robots[0],y=s.robots.find(r=>eq(r)!==eq(x)),x2=s.robots.find(r=>r!==x&&eq(r)===eq(x));await pulsa(x);await pausa(1000);await toca(de(s.G.d.jz),'[data-m=ltno]');await hasta(()=>q()==='c',6000);
  comprueba(s.G.d.fu.length===2&&s.G.d.fu.includes(x2.M.id)&&!x2.q('[data-m=ltpulsa]'),'falla uno y no pulsa nadie de su equipo');await pulsa(y);const v=s.G.d.vale;await pausa(1000);await toca(de(s.G.d.jz),'[data-m=ltsi]');await enFase(s,'reveal');
  const P=s.G.d.pts;comprueba(Object.keys(P).length===2&&Object.keys(P).every(i=>P[i]===v&&s.G.j[i].e===eq(y)),'cobra el equipo entero: '+v);s.mudo=0;await enFase(s,'reveal',G=>G.ronda===3)}},
 letras:{t:'El panel con rodillo: secreto, turnos, mensajes repetidos, se va quien tiene el turno, la carrera, recargar la tele y nadie toca nada',n:5,op:{tres:1,antes:"G.cfg.arb=1;G.cfg.juegos=['letras'];G.cfg.panel=1;emitir()",juegos:['letras'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),oye=o=>T('oir('+JSON.stringify({t:'let',k:s.G.k,n:s.G.d.paso,...o})+')'),de=id=>s.robots.find(r=>r.M&&r.M.id===id),q=()=>s.G.d.paso[0],calma=()=>T('G.let.t=G.hasta=Date.now()+60000;emitir()');
  const pon=f=>T(`G.let.f=${JSON.stringify(f)};G.d.pan=Letras.llana(G.let.f).replace(/[^ ]/g,'_');emitir()`),llana=f=>T(`Letras.llana(${JSON.stringify(f)})`),toca=(r,x)=>hasta(()=>r.toca(x),5000,x+' en '+r.nombre),vaya=async r=>{const id=r.M.id;await s.cambia(r,true);await pausa(900);T(`G.j[${JSON.stringify(id)}].visto=0`)};
  comprueba(T(`(()=>{const v=localStorage.getItem('calo-letras'),g=JSON.stringify([G.d,G.let,G.k,G.hasta,G.tot,G.rep,G.fase,G.juego]),l=[],n=Letras.FRASES.length;localStorage.removeItem('calo-letras');for(let i=0;i<n*3;i++)l.push(Letras.frase().f);if(v)localStorage.setItem('calo-letras',v);else localStorage.removeItem('calo-letras');return l.every((x,i)=>!l.slice(Math.max(0,i-39),i).includes(x))})()`),'ninguna frase vuelve antes de otras 39');
  /* 1: por turnos, en dos bandos */
  s.mudo=1;await enFase(s,'jugar');const F='Quien ríe el último ríe mejor',secreta=()=>{const f=s.G.let.f,l=[f,llana(f)];return l.every(x=>!s.robots.some(r=>r.E&&(JSON.stringify(r.E).includes(x)||(r.marco.contentDocument.body||{innerHTML:''}).innerHTML.includes(x)))&&!s.tele.contentDocument.body.innerHTML.includes(x))};
  await pausa(700);comprueba(secreta()&&s.G.d.sol===undefined&&!/[A-ZÑ]/.test(s.G.d.pan),'la solución no está en los móviles ni en la página de la tele');
  comprueba(s.G.d.ba.length===2&&s.G.d.ba.map(b=>b.ids.length).sort().join()==='2,3'&&s.G.d.ba[s.G.d.b].ids.includes(s.G.d.tu),'cinco jugadores, dos bandos, y el turno es de alguien del bando que juega');
  pon(F);calma();let r=de(s.G.d.tu),otro=s.robots.find(x=>x!==r);await hasta(()=>r.q('[data-m=ltgira]'),6000,'el botón de girar');comprueba(s.robots.every(x=>x===r||!x.q('[data-m=ltgira]')),'solo puede girar quien tiene el turno');
  let p=s.G.d.paso;oye({id:otro.M.id,a:'gira'});oye({id:r.M.id,a:'gira',n:'a0'});oye({id:r.M.id,a:'letra',v:'R'});oye({id:r.M.id,a:'vocal',v:'E'});comprueba(s.G.d.paso===p,'no valen toques de otro, de antes, de otra pantalla ni vocales sin bote');
  await pausa(500);r.toca('[data-m=ltgira]');await hasta(()=>q()==='g',5000,'gira');T('G.d.ro=0');await hasta(()=>q()==='l',6000,'cae en 100');calma();p=s.G.d.paso;
  await pausa(700);await toca(r,'[data-m=ltletra][data-id=R]');await hasta(()=>q()==='a',5000,'acierta la R');oye({id:r.M.id,a:'letra',v:'R',n:p});const din=()=>s.G.d.ba[s.G.d.b].din;comprueba(din()===300&&s.G.d.pan.split('R').length===4,'tres erres a 100: 300 en el bote, aunque el mensaje llegue dos veces');calma();
  await pausa(700);await toca(r,'[data-m=ltvocal][data-id=I]');await hasta(()=>s.G.d.us.includes('I'),5000);comprueba(din()===250&&s.G.d.pan.split('I').length===5,'la vocal cuesta 50 y destapa las cuatro');
  const a=await s.recargaTele();comprueba(s.G.d.pan===a.d.pan&&s.G.let.f===a.let.f&&s.G.d.tu===a.d.tu&&din()===250,'al recargar la tele siguen el panel, el turno y el bote');calma();await hasta(()=>s.robots.every(x=>lee(x.marco,'redM.vivo()')),8000);
  const b=s.G.d.b,ido=r,idoId=r.M.id;await vaya(r);await hasta(()=>s.G.d.tu!==idoId,3000,'se va quien tenía el turno y pasa a otra persona');comprueba(s.G.d.b===b&&s.G.d.ba[b].ids.includes(s.G.d.tu)&&din()===250,'sigue alguien de su bando, con el mismo bote');calma();
  r=de(s.G.d.tu);await pausa(900);await toca(r,'[data-m=ltsolve]');await hasta(()=>q()==='r'&&r.q('[data-m=ltdeja]'),5000,'puede volver');calma();await pausa(600);await toca(r,'[data-m=ltdeja]');await hasta(()=>q()==='a'&&r.q('[data-m=ltsolve]'),5000,'vuelve');calma();await pausa(600);await toca(r,'[data-m=ltsolve]');await hasta(()=>q()==='r'&&r.q('#txt'),5000,'puede escribir');comprueba(!r.q('[data-m=ltdeja]'),'volver, solo una vez por turno');calma();await pausa(700);r.pon('#txt','QUIEN RIE, el ultimo rie mejor');await toca(r,'[data-m=ltdice]');await enFase(s,'reveal');
  let P=s.G.d.pts;comprueba(s.G.d.ba[b].ids.every(i=>P[i]===4)&&Object.keys(P).length===s.G.d.ba[b].ids.length&&s.G.d.sol===F,'sin tildes también vale: cobra todo el bando 3 más 1 ('+JSON.stringify(P)+')');s.cambia(ido,false);
  /* 2: a la carrera */
  await enFase(s,'jugar',G=>G.ronda===2);await hasta(()=>ido.yo&&ido.yo.on,15000,'vuelve quien se fue');pon('La torre inclinada de Pisa');T("G.d.ba.length");comprueba(s.G.d.rap===1&&q()==='c','la segunda ronda va a la carrera');await hasta(()=>/[A-Z]/.test(s.G.d.pan),6000,'las letras salen solas');
  const [x,y,z]=s.robots.filter(k=>k!==ido),pulsa=async k=>{const e=await hasta(()=>k.q('[data-m=ltpulsa]:not(:disabled)'),6000,'botón de '+k.nombre);const w=e.ownerDocument.defaultView;e.dispatchEvent(new w.PointerEvent('pointerdown',{bubbles:true}));e.click()};
  await pulsa(x);await hasta(()=>s.G.d.tu===x.M.id&&q()==='r',4000,'el primero en pulsar resuelve');oye({id:y.M.id,a:'pulsa'});comprueba(s.G.d.tu===x.M.id,'quien pulsa después no se lo quita');const xid=x.M.id,pan=s.G.d.pan;await vaya(x);await hasta(()=>q()==='c',4000,'se va quien había pulsado y la carrera sigue');comprueba(!s.G.d.fu.length&&s.G.d.pan.length===pan.length,'sin castigo');s.cambia(x,false);
  await pulsa(y);await hasta(()=>q()==='r'&&y.q('#txt'),5000,'pulsa otro');calma();await pausa(800);y.pon('#txt','la torre eiffel');await toca(y,'[data-m=ltdice]');await hasta(()=>s.G.d.fu.includes(y.M.id),4000,'falla');await hasta(()=>q()==='c',5000);oye({id:y.M.id,a:'pulsa'});comprueba(q()==='c','quien falla no vuelve a pulsar en esa frase');
  await pulsa(z);await hasta(()=>q()==='r'&&z.q('#txt'),5000,'pulsa el tercero');calma();const tap=s.G.let.tap;await pausa(800);z.pon('#txt','La torre inclinada de piza');await toca(z,'[data-m=ltdice]');await enFase(s,'reveal',G=>G.ronda===2);P=s.G.d.pts;comprueba(Object.keys(P).join()===z.M.id&&P[z.M.id]===3+Math.round(4*tap),'con una letra mal también vale, y cobra solo quien acierta: '+P[z.M.id]);
  comprueba(T(`(()=>{const g=JSON.stringify([G.d,G.let,G.fase,G.hasta,G.tot]),k=G.k;G.fase='jugar';G.d.car=1;G.d.fu=[];G.d.paso='c900';oir({t:'let',id:G.orden[0],k,n:'c900',a:'pulsa'});const q=G.d.paso;[G.d,G.let,G.fase,G.hasta,G.tot]=JSON.parse(g);return q})()`)==='c900','con la frase ya entera a la vista no se puede pulsar');
  /* 3: nadie toca nada */
  await enFase(s,'jugar',G=>G.ronda===3);const vistos=new Set();for(let i=0;i<2;i++){vistos.add(s.G.d.b);await hasta(()=>q()==='a',5000);T('G.let.t=G.hasta=Date.now()+300');const n=s.G.d.b;await hasta(()=>s.G.d.b!==n||q()==='c',6000,'el turno pasa solo')}comprueba(vistos.size===2,'los bandos se turnan aunque nadie toque nada');
  await hasta(()=>q()==='a',5000);T('G.let.lim=0;G.let.t=G.hasta=Date.now()+300');await hasta(()=>q()==='c',6000,'si la ronda se alarga, acaba a la carrera');const fin=Date.now();await hasta(()=>{T('G.let.iv=.3;if(G.let.t>Date.now()+400)G.let.t=Date.now()+200');return s.G.fase!=='jugar'},45000,'la ronda acaba sola');comprueba(s.G.fase==='reveal'&&!Object.keys(s.G.d.pts).length&&/nadie/.test(s.tele.contentDocument.querySelector('#app').textContent),'sin nadie que resuelva ni bote, no cobra nadie');s.mudo=0}},
 letraseq:{t:'El panel con rodillo y dos equipos: en voz alta, con sí y con no, y el fallo de uno bloquea a su equipo',n:4,op:{tres:1,antes:"G.cfg.arb=1;G.cfg.eq=2;G.cfg.juegos=['letras'];G.cfg.panel=1;emitir()",juegos:['letras'],irregular:true,eqs:1},async eventos(s){
  const T=c=>lee(s.tele,c),de=id=>s.robots.find(r=>r.M&&r.M.id===id),q=()=>s.G.d.paso[0],calma=()=>T('G.let.t=G.hasta=Date.now()+60000;emitir()'),toca=(r,x)=>hasta(()=>r.toca(x),5000,x+' en '+r.nombre),eq=i=>s.G.j[i].e;s.mudo=1;
  const voz=async()=>{calma();const r=de(s.G.d.tu);await pausa(700);await toca(r,'[data-m=ltsolve]');await hasta(()=>q()==='r'&&r.q('#ltvoz'),5000);calma();await pausa(700);await toca(r,'#ltvoz');await pausa(300);comprueba(q()==='r','decirla en voz alta pide un segundo toque');await toca(r,'#ltvoz');await hasta(()=>q()==='j',5000,'pasa a juzgarse');comprueba(s.G.d.jz&&s.G.d.jz!==r.M.id&&!r.q('[data-m=ltsi]'),'lo juzga otra persona');await pausa(900);return r};
  await enFase(s,'jugar');comprueba(s.G.d.ba.length===2&&s.G.d.ba.every(b=>b.ids.length===2&&eq(b.ids[0])===eq(b.ids[1])),'los bandos son los equipos');
  await voz();await toca(de(s.G.d.jz),'[data-m=ltno]');await enFase(s,'reveal');comprueba(!Object.keys(s.G.d.pts).length,'si no era, nadie cobra');
  await enFase(s,'jugar',G=>G.ronda===2);const x=s.robots[0];await hasta(()=>x.q('[data-m=ltpulsa]'),6000);x.toca('[data-m=ltpulsa]');await hasta(()=>q()==='r'&&x.q('#txt'),5000,'pulsa');calma();await pausa(700);x.pon('#txt','ni idea');await toca(x,'[data-m=ltdice]');await hasta(()=>q()==='c',7000,'sigue la carrera');
  comprueba(s.G.d.fu.length===2&&s.G.d.fu.every(i=>eq(i)===eq(x.M.id)),'falla uno y queda fuera su equipo');const y=s.robots.find(r=>eq(r.M.id)!==eq(x.M.id));await hasta(()=>y.q('[data-m=ltpulsa]'),6000);y.toca('[data-m=ltpulsa]');await hasta(()=>q()==='r'&&y.q('#txt'),5000,'pulsa el otro equipo');calma();await pausa(700);await toca(y,'[data-m=ltdeja]');await enFase(s,'reveal',G=>G.ronda===2);comprueba(!Object.keys(s.G.d.pts).length,'fuera los dos equipos, la ronda acaba');
  await enFase(s,'jugar',G=>G.ronda===3);const r=await voz();s.tele.contentDocument.querySelector('[data-lt=si]').click();await enFase(s,'reveal',G=>G.ronda===3);const P=s.G.d.pts;comprueba(Object.keys(P).length===2&&Object.keys(P).every(i=>eq(i)===eq(r.M.id)&&P[i]===6),'si era, cobra el equipo entero y la última ronda dobla ('+JSON.stringify(P)+')');s.mudo=0}},
 'subasta-real':{t:'La subasta por los servidores reales',red:{red:'real'},n:3,op:{antes:"G.cfg.juegos=['subasta'];emitir()",juegos:['subasta']}},
 subastaeq:{t:'La subasta con dos equipos y un móvil por persona',n:4,op:{antes:"G.cfg.eq=2;G.cfg.juegos=['subasta'];emitir()",juegos:['subasta'],irregular:true,eqs:1},async eventos(s){
  const T=c=>lee(s.tele,c),eq=i=>s.G.j[i].e;let des=[];
  for(let r=1;r<4;r++){await enFase(s,'votar',G=>G.ronda===r);const G=s.G,act=[...G.d.act];
   comprueba(act.length===2&&eq(act[0])===eq(act[1])&&!act.some(i=>des.includes(i)),`ronda ${r}: actúa un equipo entero y no el que descansa`);
   await enFase(s,'juicio',G=>G.ronda===r);comprueba(!act.includes(s.G.d.juez)&&!Object.keys(s.G.d.res).some(i=>act.includes(i)),'el juez y las apuestas son del otro equipo');
   await enFase(s,'reveal',G=>G.ronda===r);comprueba((s.G.d.pts[act[0]]||0)===(s.G.d.pts[act[1]]||0),'el equipo cobra por igual');des=act}}},
 rosco:{t:'El rosco: secreto, veredictos repetidos, relojes, recargas y se va el juez',n:6,op:{antes:"G.cfg.arb=1;G.cfg.rosco=2;G.cfg.juegos=['rosco'];emitir()",juegos:['rosco'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),oye=o=>T('oir('+JSON.stringify(o)+')'),de=id=>s.robots.find(x=>x.M&&x.M.id===id),d=()=>s.G.d,juez=()=>de(d().juez);
  const mal=T(`(()=>{const n=s=>s.toLowerCase().replace(/ñ/g,'1').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/1/g,'ñ'),B=Rosco.BANCO,m=[],c={};B.forEach(b=>{const l=n(b.l);c[b.l+b.v]=(c[b.l+b.v]||0)+1;b.s.forEach(x=>{if(b.c?!n(x).includes(l):n(x)[0]!==l)m.push(x);if(n(b.q).split(/[^a-zñ]+/).includes(n(x)))m.push('se dice '+x)})});
   [...Rosco.LETRAS].forEach(l=>{const h=(c[l+'f']||0)+(c[l+'n']||0);if(h<('KÑWXY'.includes(l)?8:12)||!c[l+'f']||!c[l+'n'])m.push('pocas en '+l)});if(new Set(B.map(b=>b.q)).size!==B.length||new Set(B.map(b=>b.s[0])).size!==B.length)m.push('repetidas');return m.join(', ')||'bien, '+B.length})()`);comprueba(/^bien/.test(mal),'definiciones, letras y niveles: '+mal);
  s.mudo=1;await enFase(s,'jugar');const G0=s.G,en=G0.d.b.flatMap(b=>b.ids);comprueba(en.length===4&&new Set(en).size===4&&!en.includes(G0.d.juez),'dos bandos de dos y un juez que no juega');
  const ap=G0.orden.find(i=>!en.includes(i)&&i!==G0.d.juez);await hasta(()=>de(ap).toca('[data-m=vota][data-id="1"]'),6000,'quien no juega puede apostar');oye({t:'r',id:en[0],k:s.G.k,v:'1'});
  comprueba(await hasta(()=>s.G.resp[ap]==='1',5000)&&s.G.resp[en[0]]==='juega','la apuesta llega y quien juega no puede apostar');
  await enFase(s,'juicio');comprueba(d().res[ap]==='1','la apuesta queda guardada');
  const jid=d().juez;await hasta(()=>juez().toca('[data-m=roya]')&&0||d().est==='va',6000,'el juez pone el reloj en marcha');
  /* una definición conocida, para buscar la solución por todas partes */
  T(`(()=>{const x=Rosco.BANCO.find(b=>b.s[0]==='helicóptero');G.ros.q[G.d.tu][G.d.i]=x;const l=[...G.d.ls];l[G.d.i]='H';G.d.ls=l.join('');G.d.df=x.q;G.d.co=0;G.d.n++;G.ros.sol=x.s[0];pintar();emitir()})()`);
  await hasta(()=>s.robots.every(r=>r.E&&r.E.d.n===d().n),6000);await pausa(700);const ve=r=>r.marco.contentDocument.body.textContent.includes('helicóptero');
  comprueba(ve(juez())&&s.robots.filter(ve).length===1&&!s.robots.some(r=>JSON.stringify(r.E).includes('helicóptero')),'la solución solo se ve en el móvil del juez y no va en lo que manda la tele');
  comprueba(!s.tele.contentDocument.body.textContent.includes('helicóptero'),'la tele tampoco la enseña');
  const n=d().n,k=s.G.k,b=d().tu,i=d().i,otro=s.G.orden.find(x=>x!==jid);oye({t:'ros',id:otro,k,n,a:'o'});oye({t:'ros',id:jid,k,n:n-1,a:'x'});comprueba(d().n===n,'ni otro móvil ni un veredicto viejo cuentan');
  juez().toca('[data-m=rosi]');await hasta(()=>d().n!==n,5000,'llega el acierto');for(let q=0;q<3;q++)oye({t:'ros',id:jid,k,n,a:'o'});
  comprueba(d().b[b].r[i]==='o'&&[...d().b[b].r].filter(c=>c==='o').length===1&&d().tu===b,'un acierto repetido cuenta una vez y sigue el mismo bando');
  const n2=d().n,sol=s.G.ros.sol;await pausa(1500);await hasta(()=>juez().toca('[data-m=rono]'),4000);await hasta(()=>d().est==='listos',5000,'llega el fallo');const t1=d().b[b].t;
  comprueba(d().tu===1-b&&d().era.includes(sol)&&t1<d().seg&&t1>d().seg-20,'al fallar se dice la solución, se para el reloj y pasa al otro bando ('+t1.toFixed(1)+' s)');
  await hasta(()=>juez().q('[data-m=rocorr]'),4000,'el juez puede corregirse');juez().toca('[data-m=rocorr]');comprueba(await hasta(()=>d().tu===b&&[...d().b[b].r].filter(c=>c==='o').length===2,5000),'si se corrige, el turno vuelve');
  await hasta(()=>{juez().toca('[data-m=roya]');return d().est==='va'},6000);await pausa(800);const p0=d().i;await hasta(()=>juez().toca('[data-m=ropasa]'),4000);await hasta(()=>d().tu===1-b,5000,'pasa');comprueba(d().b[b].r[p0]==='p'&&!d().era,'pasapalabra: la letra queda pendiente y no se dice la solución');
  await hasta(()=>{juez().toca('[data-m=roya]');return d().est==='va'},6000);await pausa(2500);const a=await s.recargaTele();comprueba(await hasta(()=>d().est==='listos',5000)&&d().tu===a.d.tu&&d().b[d().tu].t===a.ros.t0&&JSON.stringify(d().b.map(x=>x.r))===JSON.stringify(a.d.b.map(x=>x.r)),'al recargar la tele se para el reloj, se devuelve el tiempo y siguen las letras');
  await hasta(()=>{juez().toca('[data-m=roya]');return d().est==='va'},14000);const t0=s.G.ros.t0,j1=juez();j1.quieto=true;j1.src=j1.marco.src;j1.marco.src='about:blank';await pausa(1500);T(`G.j[${JSON.stringify(jid)}].visto=0`);
  comprueba(await hasta(()=>d().juez&&d().juez!==jid&&d().est==='listos',5000)&&d().b[d().tu].t===t0&&!d().b[d().tu].ids.includes(d().juez),'se va el juez: entra otro, que no es del bando que juega, y se devuelve el tiempo');
  await hasta(()=>{juez().toca('[data-m=roya]');return d().est==='va'},14000,'el juez nuevo arranca');comprueba(await hasta(()=>juez().q('.ros0')&&juez().q('.ros0').textContent.includes(s.G.ros.sol),5000),'y ve la solución');
  j1.marco.src=j1.src;j1.quieto=false;j1.clave='';
  /* fáciles y fin del tiempo */
  const v=de(d().voz.i);v.toca('[data-m=rofacil]');comprueba(await hasta(()=>d().fc===1&&d().fa.includes(d().voz.i),5000),'quien contesta puede pedirlas fáciles');
  const tu=d().tu;T('G.hasta=Date.now()+300');comprueba(await hasta(()=>d().b[tu].t===0&&d().tu===1-tu,5000),'al acabarse el tiempo sigue el otro bando');s.mudo=0;
  await enFase(s,'reveal');const g=s.G,o=g.d.b.map(x=>[...x.r].filter(c=>c==='o').length);comprueba(g.d.b.every((x,q)=>x.ids.every(z=>(g.d.pts[z]||0)===(g.d.gana===q?5:g.d.gana<0?3:o[q]?2:0)))&&(g.d.pts[ap]||0)===(g.d.juez===ap?2:g.d.gana===1?3:0),'turrones: '+g.d.sol);
  await enFase(s,'jugar',G=>G.ronda===2);const y=s.G.d.b.flatMap(x=>x.ids).concat(s.G.d.juez);comprueba(G0.orden.filter(z=>!en.includes(z)).every(z=>s.G.d.b.some(x=>x.ids.includes(z))),'en el segundo rosco juegan los dos que no habían jugado')}},
 roscoeq:{t:'El rosco con dos equipos y un móvil por persona',n:4,op:{antes:"G.cfg.arb=1;G.cfg.eq=2;G.cfg.rosco=2;G.cfg.juegos=['rosco'];emitir()",juegos:['rosco'],irregular:true,eqs:1},async eventos(s){
  let mal=0,cam=new Set();const mira=setInterval(()=>{const G=s.G;if(!G||G.fase!=='juicio'||!G.d.b)return;const d=G.d;if(d.est==='va'){cam.add(d.voz.i);if(!d.juez||d.b[d.tu].ids.includes(d.juez))mal++}},60);
  for(let r=1;r<3;r++){await enFase(s,'juicio',G=>G.ronda===r);const G=s.G;comprueba(G.d.b.every(b=>b.ids.length===2&&new Set(b.ids.map(i=>G.j[i].e)).size===1),`rosco ${r}: cada bando es un equipo`);await enFase(s,'reveal',G=>G.ronda===r)}
  clearInterval(mira);comprueba(!mal&&cam.size===4,'juzga siempre alguien del otro equipo y han contestado los cuatro')}},
 roscodos:{t:'El rosco con dos jugadores',n:2,op:{antes:"G.cfg.arb=1;G.cfg.rosco=2;G.cfg.juegos=['rosco'];emitir()",juegos:['rosco'],irregular:true}},
 sinarb:{t:'Sin árbitro: pulsador y letras enteros, solo con los móviles',n:4,op:{antes:"G.cfg.juegos=['pulsador','letras'];G.cfg.ritmo='rapido';emitir()",juegos:['pulsador','letras'],irregular:true}},
 roscopul:{t:'El rosco con pulsador: las 27 letras, recargando la tele y un móvil',n:4,tope:520,op:{antes:"G.cfg.juegos=['rosco'];G.cfg.ritmo='rapido';emitir()",juegos:['rosco'],irregular:true},async eventos(s){
  await hasta(()=>s.G.fase==='jugar'&&s.G.d.n>=2,60000,'tercera letra');const n=s.G.d.n,h=JSON.stringify(s.G.d.hist.slice(0,2));await s.recargaTele();comprueba(s.G.d.n>=n&&JSON.stringify(s.G.d.hist.slice(0,2))===h,'la tele se recarga y conserva las letras');
  const r=s.robots[1];r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();comprueba(await hasta(()=>!r.marco.contentWindow.__vieja&&r.q('.pub'),15000),'el móvil recargado vuelve al rosco');
  await hasta(()=>s.G.fase==='reveal',400000,'fase reveal');comprueba(s.G.d.hist.length===27,'han salido las 27 letras')}},
 precio:{t:'El precio justo: el precio no sale antes de tiempo, comas y céntimos, recargas, pasarse todos y alguien que se va',n:4,op:{antes:"G.cfg.juegos=['precio'];emitir()",juegos:['precio'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),id=r=>r.M.id;
  /* los puntos, sueltos */
  const pt=(l,a,n,u,eq)=>JSON.stringify(T(`Precio.reglas(${JSON.stringify(l.map((v,i)=>({id:'j'+i,v})))},${a},${n},'${u||'€'}',${!!eq})`)),es=(x,y,t)=>comprueba(x===JSON.stringify(y),t+': '+x);
  es(pt([3,4.5,4],4.1,3),{j0:4,j2:6},'quien se pasa no cobra, por poco que sea, y cuenta como rival superado');
  es(pt([4.06,1],4.1,2),{j0:8,j1:1},'a 4 céntimos cuenta como clavado');es(pt([4.1,4.11],4.1,2),{j0:8},'pasarse un céntimo es pasarse');
  es(pt([9,5,7],4.1,3),{j1:2},'si se pasan todos, 2 para quien menos');es(pt([3,2,9],4.1,3,'€',1),{j0:5},'por equipos solo cobra el mejor');es(pt([3,3,9],4.1,3,'€',1),{j0:3,j1:3},'por equipos, empate: 3');
  es(pt([64500,60000],65000,2,'pts'),{j0:8,j1:1},'en cifras grandes vale un 1 %');es(pt([0.3,0.1],0.3,2),{j0:8,j1:1},'los decimales no hacen pasarse a quien lo clava');
  /* los productos y su reparto */
  const P=T('Precio.P');comprueba(P.length>=70&&new Set(P.map(p=>p.id)).size===P.length&&P.every(p=>p.a>0&&p.n&&p.d&&T('FotoObj').hay(p.n))&&P.filter(p=>p.an).length>=10&&P.every(p=>p.an?p.s:p.t),`${P.length} productos sin repetir, ${P.filter(p=>p.an).length} de antes`);
  for(const [dur,n] of[['corta',3],['larga',3],['normal',3]]){const jug=T(`(()=>{const g=localStorage.getItem('calo-precios'),o=G,l=[];localStorage.removeItem('calo-precios');try{for(let p=0;p<1500;p++){const x=[];G={...o,cfg:{...o.cfg,dur:'${dur}'},hechos:{length:p+1},prt:null};for(let r=1;r<=${n};r++){G.ronda=r;const d=Precio.plantea();x.push({m:d.m,u:d.u,it:d.it.map(i=>i.n+'|'+(d.u==='pts'?d.s:'')),a:G.it.a,pr:G.it.pr,ok:G.it.ok,mas:d.mas,s:d.s})}l.push(x)}}finally{G=o;if(g)localStorage.setItem('calo-precios',g);else localStorage.removeItem('calo-precios')}return l})()`);
  comprueba(jug.every(x=>x.length===n&&x.every((o,i)=>(o.m==='cesta')===(i===n-1)&&(!i||o.m!==x[i-1].m))),dur+': precio y duelo se alternan, y el escaparate al final');
  comprueba(jug.every((x,i)=>{const de=o=>o.flatMap(r=>r.it),y=de(x),z=i?de(jug[i-1]):[];return new Set(y).size===y.length&&!y.some(k=>z.includes(k))}),dur+', 1.500 partidas seguidas: nada se repite en la partida ni en la siguiente');
  comprueba(jug.flat().every(o=>o.m==='duelo'?o.pr.length===2&&o.pr[o.ok]===(o.mas?Math.max:Math.min)(...o.pr)&&o.pr[0]!==o.pr[1]:Math.abs(o.pr.reduce((a,b)=>a+b,0)-o.a)<.001),'la suma y el ganador de cada pareja están bien');
  comprueba(jug.flat().every(o=>o.u==='pts'?o.m==='precio'&&/\d{4}$/.test(o.s):o.it.every(k=>P.some(p=>!p.an&&p.n+'|'===k&&o.s.includes(p.t)))),'cada ronda dice su tienda, y todo lo que sale es de ella');
  const v=jug.flat().filter(o=>o.m==='precio').map(o=>o.u);comprueba(Math.abs(v.filter(u=>u==='pts').length-v.length/2)<=1,'la mitad de los precios sueltos son de antes')}
  /* ronda 1: se fuerza un precio en euros */
  await enFase(s,'jugar');s.robots.forEach(r=>r.quieto=true);const pone=(d,it)=>T(`G.k=azar(4);G.resp={};G.d=${JSON.stringify(d)};G.it=${JSON.stringify(it)};G.hasta=Date.now()+60000;pintar();emitir()`);
  const cosa={e:'🥜',n:'Turrón de prueba',d:'Caja'},base={t:'El precio',q:'¿Cuánto cuesta?',m:'precio',u:'€',s:'En una tienda',it:[cosa]};pone(base,{a:12.5,pr:[12.5]});
  const [a,b,c,z]=s.robots;await hasta(()=>s.robots.every(r=>r.E.k===s.G.k&&r.q('#pre')),8000,'sale el formulario');
  comprueba(s.robots.every(r=>!/12[.,]5/.test(JSON.stringify(r.E.d))),'el precio no viaja a los móviles');
  a.toca('[data-m=precio]');comprueba(a.q('#mverr').textContent.includes('euros')&&!Object.keys(s.G.resp).length,'en blanco no se envía');
  a.pon('#pre','12,5');comprueba(a.q('#pre').value==='12'&&a.q('#prc').value==='5'&&a.q('#prv').textContent.includes('12,50'),'escribir «12,5» de un tirón vale 12,50');
  a.marco.contentWindow.__vieja=1;a.marco.contentWindow.location.reload();await hasta(()=>!a.marco.contentWindow.__vieja&&a.q('#pre'),20000,'el móvil vuelve');comprueba(a.q('#pre').value==='12'&&a.q('#prc').value==='5','al recargar el móvil sigue lo escrito');a.toca('[data-m=precio]');
  b.pon('#pre','10');b.toca('[data-m=prcent][data-i="95"]');b.toca('[data-m=precio]');c.pon('#pre','13');c.toca('[data-m=precio]');await hasta(()=>Object.keys(s.G.resp).length===3,8000,'llegan tres');
  for(const x of['null','"9"','-3','NaN','{a:1}','1e12'])T(`responder(G.j[${JSON.stringify(id(z))}],${x})`);comprueba(s.G.resp[id(z)]===undefined,'la tele no admite basura');
  const g=await s.recargaTele();comprueba(s.G.fase==='jugar'&&s.G.it.a===12.5&&JSON.stringify(s.G.d)===JSON.stringify(g.d)&&Object.keys(s.G.resp).length===3,'al recargar la tele siguen el producto, el precio y las respuestas');
  await hasta(()=>z.E&&z.q('#pre'),8000);z.pon('#pre','1');z.toca('[data-m=precio]');await enFase(s,'suspense');await pausa(900);comprueba(z.E.fase==='juicio'&&!z.E.d.res&&!z.E.d.sol,'mientras sube el precio, los móviles no lo saben');
  await s.recargaTele();comprueba(['suspense','reveal'].includes(s.G.fase),'recargar con el precio subiendo no rompe nada');await enFase(s,'reveal');
  comprueba(s.G.d.pts[id(a)]===Math.max(...Object.values(s.G.d.pts))&&!s.G.d.pts[id(c)]&&s.G.d.pts[id(b)]>s.G.d.pts[id(z)],'cobran por orden y quien se pasa no: '+JSON.stringify(Object.values(s.G.d.pts)));
  const f=[...s.tele.contentDocument.querySelectorAll('#app .fl')].map(e=>e.textContent);comprueba(f.length===4&&f[3].startsWith(c.nombre)&&f[3].includes('Se pasa 0,50')&&f[0].includes('¡Exacto!'),'la tele ordena: el que lo clava arriba y quien se pasa abajo');
  await hasta(()=>c.E.fase==='reveal',5000);comprueba(c.marco.contentDocument.body.textContent.includes('te pasaste'),'el móvil dice que se ha pasado');s.robots.forEach(r=>r.quieto=false);
  /* ronda 2: un duelo, con alguien que se va */
  await enFase(s,'jugar',G=>G.ronda===2);s.robots.forEach(r=>r.quieto=true);const v2=s.robots.find(r=>id(r)!==s.G.orden[0]);pone({t:'¿Más caro o más barato?',mas:0,q:'¿Cuál es más barato?',m:'duelo',u:'€',s:'En una tienda',it:[cosa,{...cosa,n:'Otra cosa'}]},{a:3,ok:1,pr:[5,3]});
  await s.cambia(v2,true);const q=s.robots.filter(r=>r!==v2);await hasta(()=>q.every(r=>r.q('[data-m=prtoca]')),8000,'salen los dos botones');q[0].toca('[data-m=prtoca][data-i="1"]');q[1].toca('[data-m=prtoca][data-i="0"]');q[2].toca('[data-m=prtoca][data-i="1"]');
  await enFase(s,'reveal',G=>G.ronda===2);comprueba(JSON.stringify(Object.values(s.G.d.pts))==='[3,3]'&&!s.G.d.pts[id(q[1])],'sin quien se fue, la ronda se cierra y acertar da 3');await s.cambia(v2,false);s.robots.forEach(r=>r.quieto=false);
  /* ronda 3: el escaparate, y se pasan todos. Vale doble */
  await enFase(s,'jugar',G=>G.ronda===3);s.robots.forEach(r=>r.quieto=true);comprueba(s.G.d.m==='cesta'&&s.G.d.it.length>=3&&s.G.final,'la última es el escaparate');await hasta(()=>s.robots.every(r=>r.E&&r.E.k===s.G.k&&r.q('#pre')),20000,'todos con el formulario');
  s.robots.forEach((r,i)=>{r.pon('#pre',5000+i);r.toca('[data-m=precio]')});await enFase(s,'reveal',G=>G.ronda===3);comprueba(JSON.stringify(s.G.d.pts)===JSON.stringify({[id(a)]:4}),'si se pasan todos, cobra quien menos (2, doblados)');s.robots.forEach(r=>r.quieto=false)}},
 impostor:{t:'El impostor: secreto solo en su móvil, recargas, última oportunidad y alguien que se va',n:4,op:{tres:1,antes:"G.cfg.juegos=['bicho'];emitir()",juegos:['bicho'],irregular:true},async eventos(s){
  const w=s.tele,en=(sub,r)=>hasta(()=>s.G.juego==='bicho'&&s.G.ronda===r&&s.G.d.sub===sub&&(sub==='votar'?s.G.fase==='votar':s.G.fase==='jugar'),60000,sub+' de la ronda '+r),de=id=>s.robots.find(x=>x.M&&x.M.id===id);
  const vota=v=>s.robots.forEach(r=>r.vota=()=>v===r.M.id?s.G.d.orden.find(i=>i!==v):v);
  const pruebas=lee(w,`(()=>{const i=Impostor.igual,p=Impostor.puntos,j=JSON.stringify,mal=[];[['Árboles','árbol'],['nueces','nuez'],['cafés','café'],['el autobus','autobús'],['autobuses','autobús'],['Muñecos de nieve','muñeco de nieve'],['ping pong','ping-pong'],['bolijrafo','bolígrafo'],['lapices','lápiz']].forEach(x=>i(...x)||mal.push(x[0]));[['','sol'],['gato','perro'],['zapatilla','zapato','zapatilla'],['sal','sol']].forEach(x=>i(...x)&&mal.push('no '+x[0]));
   const e=(a,b)=>j(a)===j(b)||mal.push(j(a));e(p({a:'c',b:'c',c:'a'},['c'],[]),{a:4,b:4});e(p({a:'c',b:'c',c:'a'},['c'],['c']),{a:2,b:2,c:3});e(p({a:'c',b:'a',c:'b'},['c'],[]),{a:1,c:4});e(p({},['c'],[]),{});e(p({a:'x',b:'x',c:'y',d:'y',x:'y',y:'a'},['x','y'],['y']),{a:4,b:4,c:2,d:2,y:3});
   const pal=Impostor.BANCO.flatMap(x=>x.a);if(new Set(pal.map(x=>x.toLowerCase())).size!==pal.length)mal.push('repetidas: '+pal.filter((x,k)=>pal.indexOf(x)!==k));if(pal.length<150)mal.push(pal.length);return mal.join(' | ')||'ok '+pal.length})()`);comprueba(/^ok/.test(pruebas),'palabras, comparación y puntos: '+pruebas);
  /* ronda 1: clásica. Un móvil recarga; nadie más sabe quién es */
  await en('pistas',1);const I=s.G.imp,malo=I.malos[0],bueno=s.G.d.orden.find(i=>i!==malo&&i!==s.G.orden[0]),r=de(bueno);
  comprueba(s.robots.every(x=>{const t=lee(x.marco,'JSON.stringify(M.sec)');return x.M.id===malo?t.includes('"m":1')&&!t.includes(I.pal):t.includes(I.pal)}),'cada móvil recibe lo suyo: la palabra o que es el impostor');
  comprueba(s.robots.every(x=>{const t=JSON.stringify(x.E);return !t.includes('"'+I.pal+'"')&&!t.includes('malos')})&&!s.tele.contentDocument.body.textContent.includes('«'+I.pal),'ni los demás móviles ni la tele reciben o enseñan el secreto');
  r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();comprueba(await hasta(()=>!r.marco.contentWindow.__vieja&&r.M.sec&&r.M.sec.p===I.pal,12000),'al recargar el móvil vuelve a tener su palabra');
  const a=await s.recargaTele();comprueba(s.G.imp.pal===a.imp.pal&&s.G.d.orden.join()===a.d.orden.join()&&s.G.d.t>=a.d.t,'al recargar la tele sigue la misma ronda y el mismo turno');
  vota(malo);de(malo).adivina=I.pal.toUpperCase()+'s';await en('ultima',1);comprueba(s.G.d.caz.join()===malo,'le pillan y tiene una última oportunidad');
  await hasta(()=>s.G.fase==='reveal',15000,'reveal 1');comprueba(s.G.d.pts[malo]===3&&s.G.d.pts[bueno]===2&&s.G.d.adiv[0].si,'adivina en plural y con mayúsculas: 3 para él y 2 para quien le señaló');
  /* ronda 2: palabra parecida. El impostor se desconecta en las pistas */
  await en('mira',2);const J=s.G.imp,m2=J.malos[0],x2=de(m2);vota(m2);await hasta(()=>x2.M.sec&&x2.M.sec.s===J.s,8000,'secreto 2');comprueba(s.G.d.par===1&&x2.M.sec.p===J.pal2&&!x2.M.sec.m,'en la segunda ronda recibe la parecida y nadie le dice que es el impostor');
  await en('pistas',2);await s.cambia(x2,true);const t=Date.now();comprueba(await hasta(()=>s.G.fase==='reveal',75000),`el impostor se desconecta y la ronda acaba sola (${((Date.now()-t)/1000).toFixed(0)} s)`);comprueba(Object.values(s.G.d.pts).includes(4)&&!s.G.d.pts[m2],'le pillan aunque no esté: 4 a quien le señaló');
  await s.cambia(x2,false);
  /* ronda 3: quitar al impostor vuelve a repartir */
  s.robots.forEach(x=>x.vota=null)}},
 impostor8:{t:'El impostor con 8: dos impostores',n:8,op:{tres:1,antes:"G.cfg.juegos=['bicho'];emitir()",juegos:['bicho']},async eventos(s){
  await hasta(()=>s.G.fase==='jugar'&&s.G.d.sub==='pistas',60000,'pistas');const I=s.G.imp;comprueba(I.malos.length===2&&new Set(I.malos).size===2&&s.G.d.ni===2,'hay dos impostores distintos');
  comprueba(s.robots.filter(x=>x.M.sec&&x.M.sec.m).length===2&&s.robots.every(x=>!JSON.stringify(x.E.d).includes('malos')),'cada impostor sabe solo lo suyo');
  s.robots.forEach(r=>r.vota=()=>I.malos.find(i=>i!==r.M.id));await hasta(()=>s.G.fase==='votar',60000,'votar');await hasta(()=>s.G.fase==='reveal',60000,'reveal');comprueba(s.G.d.malos.length===2&&s.G.d.sol.length>5,'se revelan los dos: '+s.G.d.sol);s.robots.forEach(r=>r.vota=null)}},
 'impostor-eq':{t:'El impostor con 3 equipos y un móvil cada uno',n:3,op:{antes:"G.cfg.juegos=['bicho'];pintar();emitir()",uno:1,juegos:['bicho']}},
 doce:{t:'12 jugadores, todos los juegos',n:12,tope:480},
 doceA:{t:'12 jugadores, juegos nuevos (1)',n:12,op:{juegos:['crono','bomba','linea','todo','porc']}},
 doceB:{t:'12 jugadores, juegos nuevos (2)',n:12,op:{juegos:['encuesta','rosco','letras','pesa','cuela']}},
 recargaN:{t:'Recargar la tele con los juegos nuevos',n:3,op:{juegos:['cuela','porc','pesa']},eventos:s=>CASOS.recarga.eventos(s)},
 quince:{t:'15 jugadores: qué se ve en la tele y en los móviles en cada momento',n:15,op:{lupa:true},tope:560},
 recarga:{t:'Recargar la tele en cuatro momentos',n:3,async eventos(s){
  const igual=(a,t)=>{const b=s.G;comprueba(b.codigo===a.codigo&&b.orden.join()===a.orden.join()&&a.orden.every(i=>b.j[i].s===a.j[i].s),`tras recargar en ${t}: misma sala, jugadores y turrones`)};
  /* la ruleta decide el orden de los juegos: cada recarga se hace la primera vez que aparece su fase */
  const faltan={jugar:G=>G.juego!=='bicho'&&Object.keys(G.resp).length>0,gira:G=>G.hechos.length>0,votar:()=>true,reveal:()=>true};
  while(Object.keys(faltan).length){const toca=()=>Object.keys(faltan).find(f=>s.G.fase===f&&faltan[f](s.G));
   if(!await hasta(toca,400000,'fases '+Object.keys(faltan)))return;const f=toca();if(!f)continue;delete faltan[f];
   const a=await s.recargaTele();igual(a,f);if(f==='jugar'&&s.G.k===a.k)comprueba(Object.keys(a.resp).every(i=>i in s.G.resp),'conserva las respuestas ya enviadas')}}},
 ida:{t:'Un móvil se va y vuelve; después, el que lleva el mando',n:4,op:{irregular:true},async eventos(s){
  const r=s.robots[2];await enFase(s,'jugar',G=>G.juego!=='bicho');const id=r.M.id,pts=s.G.j[id].s;await s.cambia(r,true);
  const k=s.G.k,t=Date.now();await hasta(()=>s.G.k!==k,60000,'la partida sigue sin el que se ha ido');apunta(`  la partida sigue a los ${((Date.now()-t)/1000).toFixed(1)} s`);
  await s.cambia(r,false);await hasta(()=>r.yo&&r.yo.on,12000,'vuelve a entrar');comprueba(r.M.id===id&&s.G.j[id].s>=pts&&s.G.orden.length===4,'vuelve con su mismo jugador y sus turrones');
  await enFase(s,'tabla');const c=s.robots.find(x=>x.M.id===x.E.cap);await s.cambia(c,true);const t1=Date.now();
  if(await hasta(()=>s.G.fase!=='tabla',40000,'otro móvil recoge el mando'))comprueba(true,`el mando pasa a otro a los ${((Date.now()-t1)/1000).toFixed(1)} s`);
  await s.cambia(c,false);comprueba(await hasta(()=>c.yo&&c.E.cap===c.M.id,15000),'al volver recupera el mando')}},
 desorden:{t:'Mensajes duplicados, perdidos y fuera de orden',red:{duplica:.3,perdida:.1,desorden:.2},n:4},
 caido:{t:'Cae un servidor, luego el otro, luego los dos',red:{caidos:[0]},n:3,async eventos(s){
  await enFase(s,'tabla');red.servidor(0,true);apunta('vuelve el servidor 1');await pausa(3500);red.servidor(1,false);apunta('cae el servidor 2');
  await enFase(s,'tabla',G=>G.hechos.length>1);await enFase(s,'jugar');red.servidor(0,false);apunta('caen los dos');
  comprueba(await hasta(()=>s.robots.every(r=>/onectando|No llegamos|Sin conexión/.test((r.q('#mvaviso')||{}).textContent)),6000),'los móviles avisan de que no hay conexión');
  await pausa(5000);red.servidor(0,true);red.servidor(1,true);apunta('vuelven los dos');
  comprueba(await hasta(()=>s.robots.every(r=>r.E.k===s.G.k&&r.E.fase===s.G.fase),10000),'todos se ponen al día al volver la red')}},
 dieciseis:{t:'16 móviles; un servidor partido en dos nodos y el otro lento, que además cae a mitad',red:{partido:[0],lento:[1]},n:16,op:{antes:"G.cfg.juegos=['cerca','reto','time'];emitir()",juegos:['cerca','reto','time']},async eventos(s){
  const alDia=()=>s.robots.every(r=>r.E&&r.E.k===s.G.k&&r.E.fase===s.G.fase);
  await enFase(s,'jugar');await pausa(20000);red.servidor(1,false);apunta('cae el servidor 2: solo queda el partido');await pausa(4000);
  comprueba(await hasta(alDia,8000),'sin el servidor 2, los 16 siguen a la tele'+(alDia()?'':' — se quedan atrás '+s.robots.filter(r=>!(r.E&&r.E.k===s.G.k)).length));
  const t=Date.now();let mal=0;while(Date.now()-t<15000){if(!await hasta(alDia,6000))mal++;await pausa(500)}comprueba(!mal,'y no se descuelga ninguno en 15 s');
  red.servidor(1,true);apunta('vuelve el servidor 2')}},
 'caido-real':{t:'Un servidor real y otro caído',red:{red:'real',caidos:[0]},n:3,op:{juegos:['cerca','reto']}},
 isla:{t:'La isla del turrón con móviles: tres equipos, red mala, recarga de la tele y alguien que se va cuando le toca',red:{duplica:.3,perdida:.1,desorden:.1},n:6,op:{isla:1,irregular:true,juegos:['cerca','reto','quien','precio','porc','linea','trola'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(4);emitir()",azar:3},async eventos(s){
  const en=(p,mas=()=>true)=>hasta(()=>s.G.fase==='isla'&&s.G.isla.paso===p&&mas(s.G.isla),120000,'paso '+p);
  await en('turno');const x=s.robots.find(r=>r.M.id===s.G.isla.tir.id);x.quieto=true;const n=s.G.isla.num;comprueba(await hasta(()=>x.q('[data-a=tira]'),6000),'a quien le toca le sale el dado en su móvil');comprueba(s.robots.filter(r=>r.q('[data-a=tira]')).length===1,'y a nadie más');
  if(s.G.isla.num===n){await s.cambia(x,true);await hasta(()=>s.G.isla.num!==n,40000,'sigue sin quien tiraba');const t=s.G.isla.tir;apunta('  tira '+(t?s.G.j[t.id].n:'la tele'))}
  await s.cambia(x,false);await en('casilla');const g=await s.recargaTele();comprueba(s.G.isla&&s.G.isla.n===g.isla.n&&s.G.isla.cas.join()===g.isla.cas.join()&&s.G.isla.r>=g.isla.r,'al recargar la tele sigue la misma isla');lee(s.tele,'Isla.prisa(4)')}},
 'isla-animar':{t:'La isla con seis móviles animando sin parar, tres de reserva, red mala y recargas de la tele y de dos móviles',red:{duplica:.3,perdida:.1,desorden:.1},n:6,op:{isla:1,irregular:true,juegos:['cerca','quien','precio','porc','linea'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(3);emitir()",azar:3},async eventos(s){
  let toques=0,max=0,vistos=0;const cuenta=()=>{const n=lee(s.tele,"document.querySelectorAll('#animv>i').length")||0;max=Math.max(max,n);if(n)vistos++};
  const dedo=setInterval(()=>{s.robots.forEach(r=>{const b=r.marco.contentDocument&&[...r.marco.contentDocument.querySelectorAll('#animar button')];if(b&&b.length){b[Math.floor(Math.random()*b.length)].click();toques++}});cuenta()},150);
  const en=p=>hasta(()=>s.G.fase==='isla'&&s.G.isla.paso===p,120000,'paso '+p);
  await en('turno');const re=()=>s.robots.find(r=>s.G.con[r.M&&r.M.id]);comprueba(await hasta(()=>re()&&re().q('#animar button'),8000),'el móvil de reserva tiene los gestos');comprueba(!s.robots.some(r=>r.q('[data-a=tira]')&&r.q('#animar')),'quien tira no los tiene');
  const r1=re();await s.cambia(r1,true);await pausa(1500);await s.cambia(r1,false);comprueba(await hasta(()=>r1.q('#animar button'),20000),'tras recargar el de reserva, siguen');
  await en('casilla');await s.recargaTele();lee(s.tele,'Isla.prisa(3)');const m0=vistos;comprueba(await hasta(()=>vistos>m0,40000),'tras recargar la tele, siguen asomando');
  await hasta(()=>s.G.fase==='podio',400000);clearInterval(dedo);comprueba(max>0&&max<=6,'nunca más de seis a la vez: '+max+' ('+toques+' toques)')}},
 'isla-duelos':{t:'La isla: dos duelos con apuestas (en persona y El maletín), desde los móviles, con recarga en medio',n:6,op:{isla:1,irregular:true,juegos:['cerca','c_sinreir','maletin','trola'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(4);ajustar('eq','3');emitir()"},async eventos(s){
  const I=()=>s.G.isla,en=(p,ms=120000)=>hasta(()=>s.G.fase==='isla'&&p.includes(I().paso),ms,'paso '+p),cae=c=>lee(s.tele,`(()=>{const s=G.isla,a=s.orden[s.i].id;s.f.forEach((f,i)=>f.pos=20+i*3);s.c=${c};s.paso='casilla';Isla.avanza()})()`),vistos=[];
  for(let k=0;k<2;k++){
   await en(['turno']);cae("{t:'duelo',con:s.f.find(f=>f.id!==a).id}");comprueba(I().paso==='apuesta','duelo '+(k+1)+': primero se apuesta');
   await hasta(()=>I().mini,30000,'empieza el juego del duelo');const ap={...I().c.ap},j=I().mini;vistos.push(j);comprueba(Object.keys(ap).length===1,'  apuesta desde el móvil la ficha que mira');
   await hasta(()=>s.G.fase==='jugar',30000,'se juega');const du=JSON.parse(lee(s.tele,'JSON.stringify(Isla.duelistas())')),eq=i=>'e'+s.G.j[i].e;
   comprueba((s.G.d.eq?s.G.d.eq.flat():[s.G.d.mira,s.G.d.decide]).every(i=>du.includes(eq(i))),'  '+j+': juegan los dos del duelo');
   if(!k){await s.recargaTele();lee(s.tele,'Isla.prisa(4)');comprueba(I().mini===j,'  al recargar la tele, sigue el duelo')}
   comprueba(await hasta(()=>s.G.fase==='isla',180000),'  '+j+' acaba y se vuelve a la isla');const g=I().c&&I().c.gana;comprueba(!I().mini&&(!g||du.includes(g)),'  gana '+(g||'nadie'));
   if(I().paso==='duelofin')await hasta(()=>I().paso!=='duelofin',20000,'sigue');if(I().paso==='premio'){const v=s.robots.find(r=>r.M.id===I().pre.id);comprueba(await hasta(()=>I().paso!=='premio'||v.q('[data-a=roba]'),8000),'  quien gana elige premio en su móvil')}}
  comprueba(new Set(vistos).size===2,'los dos duelos son de juegos distintos: '+vistos);
  /* sin «¿Verdad o trola?» en la isla no hay casilla de uno contra todos */
  comprueba(!lee(s.tele,"G.isla.cas.includes('contra')"),'la isla no trae casillas de uno contra todos')}},
 golf:{t:'El minigolf con un móvil por equipo y mensajes perdidos',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"G.cfg.juegos=['golf'];pintar();emitir()",juegos:['golf']}},
 padel:{t:'El pádel con un móvil por equipo y mensajes perdidos',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"G.cfg.juegos=['padel'];pintar();emitir()",juegos:['padel']}},
 fiesta:{t:'Trineos, bolos y sumo con un móvil por equipo y mensajes perdidos',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"G.cfg.juegos=['trineo','bolos','sumo'];pintar();emitir()",juegos:['trineo','bolos','sumo']}},
 vasos:{t:'Los vasos con un móvil por equipo y mensajes perdidos',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"G.cfg.juegos=['vasos'];pintar();emitir()",juegos:['vasos']}},
 'isla-vasos':{t:'La isla con los vasos',n:4,op:{isla:1,irregular:true,vistos:1,juegos:['vasos'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(5);emitir()"}},
 'isla-fiesta':{t:'La isla con trineos, bolos y sumo',n:4,op:{isla:1,irregular:true,vistos:1,juegos:['trineo','bolos','sumo'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(5);emitir()"}},
 'sumo-lento':{t:'El sumo sin el hilo directo, todo por internet',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"Directo.propone=()=>{};G.cfg.juegos=['sumo'];pintar();emitir()",juegos:['sumo']}},
 helados:{t:'La torre de helado con cinco móviles y mensajes perdidos',n:5,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['helados'];pintar();emitir()",juegos:['helados']}},
 pesca:{t:'La pesca con cinco móviles, por el hilo directo y con mensajes perdidos',n:5,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['pesca'];pintar();emitir()",juegos:['pesca']}},
 micro:{t:'¡Visto y no visto! con cinco móviles, con el dedo, por el hilo directo y con mensajes perdidos',n:5,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['micro'];pintar();emitir()",juegos:['micro']}},
 'micro-lento':{t:'¡Visto y no visto! sin el hilo directo, todo por internet, con un móvil por equipo',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"Directo.propone=()=>{};G.cfg.juegos=['micro'];pintar();emitir()",juegos:['micro']}},
 'pesca-lento':{t:'La pesca sin el hilo directo, todo por internet, con un móvil por equipo',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"Directo.propone=()=>{};G.cfg.juegos=['pesca'];pintar();emitir()",juegos:['pesca']}},
 suena:{t:'¿Quién hace muuu? con cinco móviles que cogen tocando la pantalla, mensajes perdidos y la tele recargada',n:5,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['suena'];pintar();emitir()",juegos:['suena']},eventos:async s=>{
  /* a media ronda corta, la tele se recarga: sigue la misma, con su reparto, y los móviles no pierden lo que ya les han cogido */
  await enFase(s,'jugar',G=>G.juego==='suena'&&G.d.r&&G.d.r.length>=2&&G.d.r.at(-1).f==='suena');const j=s.G.d.r.length-1,bu=JSON.stringify(s.G.sue.bu[j]);await s.recargaTele();
  comprueba(await hasta(()=>s.G.fase==='jugar'&&s.G.d.r.length>j&&JSON.stringify(s.G.sue.bu[j])===bu,9000),'al recargar la tele sigue la misma ronda con el mismo reparto');
  comprueba(await hasta(()=>s.G.d.r.length>j+1||s.G.fase!=='jugar',60000),'y la partida sigue')}},
 'suena-equipos':{t:'¿Quién hace muuu? con un móvil por equipo, sin el hilo directo',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"Directo.propone=()=>{};G.cfg.juegos=['suena'];pintar();emitir()",juegos:['suena']}},
 duelo:{t:'El duelo con cinco móviles que juegan con el dedo y mensajes perdidos',n:5,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['duelo'];pintar();emitir()",juegos:['duelo']}},
 ninja:{t:'El ninja de la fruta con cuatro móviles que cortan con el dedo y mensajes perdidos',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['ninja'];pintar();emitir()",juegos:['ninja']}},
 fantasmas:{t:'Los fantasmas con cinco móviles y mensajes perdidos',n:5,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['fantasmas'];pintar();emitir()",juegos:['fantasmas']}},
 sumo:{t:'El sumo con seis móviles, por el hilo directo',n:6,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,antes:"G.cfg.juegos=['sumo'];pintar();emitir()",juegos:['sumo']}},
 'padel-lento':{t:'El pádel sin el hilo directo, todo por internet',n:4,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"Directo.propone=()=>{};G.cfg.juegos=['padel'];pintar();emitir()",juegos:['padel']}},
 'isla-golf':{t:'La isla con el minigolf y el pádel',n:4,op:{isla:1,irregular:true,vistos:1,juegos:['golf','padel'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(5);emitir()"}},
 'reflejos-eq':{t:'Los juegos de reflejos con un móvil por equipo y mensajes perdidos',n:3,red:{duplica:.2,perdida:.1,desorden:.2},op:{irregular:true,uno:1,antes:"G.cfg.juegos=['quieto','asoma'];pintar();emitir()",juegos:['quieto','asoma']}},
 'isla-reflejos':{t:'La isla con los juegos de reflejos',n:4,op:{isla:1,irregular:true,vistos:1,juegos:['quieto','asoma'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(5);emitir()"}},
 'isla-nuevos1':{t:'La isla con los juegos nuevos, por equipos',n:4,op:{isla:1,irregular:true,vistos:1,juegos:['crono','porc','precio','linea','pesa'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(5);ajustar('eq','2');emitir()"}},
 'isla-nuevos2':{t:'La isla con los juegos nuevos, sueltos',n:4,op:{isla:1,irregular:true,vistos:1,juegos:['todo','bomba','letras','cuela','rosco'],antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(5);emitir()"}},
 'isla-doce':{t:'La isla: doce personas en cuatro equipos, dos islas, con todos los juegos',n:12,tope:480,op:{isla:1,irregular:true,vistos:1,antes:"G.cfg.isla=1;G.cfg.dur='normal';G.cfg.ritmo='rapido';Isla.prisa(5);emitir()",azar:4}},
 'isla-real':{t:'La isla por los servidores reales, una ficha por persona',red:{red:'real'},n:3,op:{isla:1,irregular:true,antes:"G.cfg.isla=1;G.cfg.dur='corta';G.cfg.ritmo='rapido';Isla.prisa(3);pintar();emitir()"}},
 reflejos:{t:'«¡Quieto… ya!» y «¿Quién asoma?»: pulsar, picar, parar, recargar la tele y el móvil a mitad, anular y cambiar',n:4,tope:300,op:{irregular:true,antes:"G.cfg.juegos=['quieto','asoma'];emitir()",juegos:['quieto','asoma']},async eventos(s){
  const G=()=>s.G,toca=(r,q)=>{const b=r.q(q);if(!b)return false;b.dispatchEvent(new b.ownerDocument.defaultView.PointerEvent('pointerdown',{bubbles:true,cancelable:true,isPrimary:true}));return true},T=x=>lee(s.tele,x),ve=r=>(r.q('.qtb .qte')||{dataset:{}}).dataset.s,res=r=>G().resp[r.M.id];
  s.robots.forEach(r=>r.quieto=true);const[a,b,c,d]=s.robots,hechos={};
  T("G.juego='quieto';G.hechos=['quieto'];G.ronda=0;G.k=azar(4);G.d={};G.resp={};fase('cartel')");T('seguir()');await enFase(s,'jugar');
  await hasta(()=>s.robots.every(r=>ve(r)==='cuenta'),4000,'la cuenta atrás sale en los cuatro');toca(a,'[data-quieto]');await pausa(300);comprueba(!res(a),'en la cuenta atrás no se puede picar');
  await hasta(()=>s.robots.every(r=>ve(r)&&ve(r)!=='cuenta'),9000,'el primer amago sale en los cuatro');const q=ve(a);toca(a,'[data-quieto]');await hasta(()=>res(a),3000);comprueba(res(a).f===q&&!!a.q('.qtz.mal'),'pulsar con '+q+' cuenta como picar');
  /* parar y seguir: nadie se adelanta */
  T('Mando.abre()');await pausa(700);const t0=T('Compas.tele()'),s0=ve(b);await pausa(3500);comprueba(Math.abs(T('Compas.tele()')-t0)<60&&ve(b)===s0&&!b.q('.qtb.ya'),'con la partida parada, el regalo también se para');T('Mando.sigue()');
  /* recargar la tele y un móvil a mitad */
  const era=JSON.stringify([G().d.c,G().d.a]);await s.recargaTele();comprueba(G().fase!=='jugar'||JSON.stringify([G().d.c,G().d.a])===era,'al recargar la tele sigue el mismo guion ('+G().fase+')');comprueba(!!res(a),'y no se pierde quién ha picado');
  c.marco.contentWindow.__vieja=1;c.marco.contentWindow.location.reload();await hasta(()=>!c.marco.contentWindow.__vieja&&c.q('.qtb .qte'),9000,'el móvil recargado vuelve al regalo');
  if(await hasta(()=>[b,d].every(r=>ve(r)==='cunado'),16000,'sale el cuñado')){comprueba(!!b.q('.qtb.ya'),'y el móvil dice ¡YA!');await pausa(250);toca(b,'[data-quieto]');await pausa(200);toca(d,'[data-quieto]');toca(c,'[data-quieto]');
   await hasta(()=>res(b)&&res(d),3000);const x=res(b).ms,y=res(d).ms;comprueba(x>=200&&x<700&&y>x+120&&y<1200,'tiempos medidos en el móvil: '+x+' y '+y);
   await enFase(s,'reveal');s.vigila()/* que apunte la ronda antes de anular: si no, puede verla ya corregida */;const p=G().d.pts;comprueba(p[b.M.id]>p[d.M.id]&&!p[a.M.id],'más turrones a quien antes; quien picó, nada '+JSON.stringify(p));
   T("Mando.abre();Mando.haz.anu('"+b.M.id+"')");await pausa(400);const p2=G().d.pts;comprueba(!p2[b.M.id]&&p2[d.M.id]>=p[d.M.id],'anular a la primera respuesta reparte otra vez '+JSON.stringify(p2));T("Mando.haz.anu('"+b.M.id+"')");await pausa(300);comprueba(G().d.pts[b.M.id]===p[b.M.id],'y quitar la anulación lo deja igual');T('Mando.sigue()')}
  /* cambiar por otra: la misma ronda con otro guion */
  await hasta(()=>G().fase==='jugar'&&G().ronda===2,20000,'la segunda ronda llega sola');const g1=JSON.stringify(G().d.a),k1=G().k;T('cambiar()');await pausa(500);comprueba(G().ronda===2&&G().k!==k1&&JSON.stringify(G().d.a)!==g1&&!Object.keys(G().resp).length,'cambiar por otra: misma ronda, otro guion');
  s.robots.forEach(r=>r.quieto=false);await enFase(s,'reveal',g=>g.juego==='quieto'&&g.ronda===3);await pausa(2500);s.robots.forEach(r=>r.quieto=true);
  T("clearTimeout(tPaso);G.juego='asoma';G.hechos=['quieto','asoma'];G.ronda=0;G.k=azar(4);G.d={};G.resp={};fase('cartel')");T('seguir()');await enFase(s,'jugar');
  await hasta(()=>s.robots.every(r=>r.q('[data-m=asoma]')),5000,'¿Quién asoma?: los cuatro nombres en cada móvil');const bien=T('G.it.a'),mal=(bien+1)%4;comprueba(!JSON.stringify(a.E).includes(T('G.it.s')),'los móviles no saben cuál es');
  a.toca(`[data-m=asoma][data-i="${bien}"]`);b.toca(`[data-m=asoma][data-i="${mal}"]`);await pausa(1500);await s.recargaTele();comprueba(res(a)&&res(b)&&T('G.it.a')===bien&&!!s.tele.contentDocument.querySelector('#asc'),'recargar la tele a mitad: mismas respuestas y mismo dibujo');
  await pausa(1200);c.toca(`[data-m=asoma][data-i="${bien}"]`);await hasta(()=>res(c),3000);comprueba(res(a).ms<res(c).ms,'cuenta el segundo en que se toca: '+res(a).ms+' y '+res(c).ms);d.toca(`[data-m=asoma][data-i="${bien}"]`);
  await enFase(s,'reveal');const w=G().d.pts;comprueba(w[a.M.id]>w[c.M.id]&&!w[b.M.id],'más turrones a quien acierta antes; quien falla, nada '+JSON.stringify(w));
  s.robots.forEach(r=>r.quieto=false)}},
 crono:{t:'El cronómetro ciego: mide el móvil, salir a medias, recargar la tele y el móvil, y nada da pistas',n:4,op:{antes:"G.cfg.juegos=['crono'];emitir()",juegos:['crono']},async eventos(s){
  const G=()=>s.G,dedo=(r,q)=>{const b=r.q(q);if(!b)return false;b.dispatchEvent(new b.ownerDocument.defaultView.PointerEvent('pointerdown',{bubbles:true,cancelable:true,isPrimary:true}));return true};
  s.robots.forEach(r=>r.quieto=true);lee(s.tele,'seguir()');await enFase(s,'ruleta');lee(s.tele,'seguir()');await enFase(s,'cartel');lee(s.tele,'seguir()');await enFase(s,'jugar');const [a,b,c,d]=s.robots;
  await hasta(()=>s.robots.every(r=>r.q('[data-crono=ya]')),6000,'los cuatro ven Empezar');
  comprueba(!s.tele.contentDocument.querySelector('#tnum')&&!lee(s.tele,'MUS.cur')&&s.robots.every(r=>!r.q('.mt')),'ni reloj ni música: nada marca el tiempo');
  /* a: la red se retrasa y no influye. b: sale de la aplicación y repite. c: recarga y repite. d: sale dos veces */
  const t=performance.now();dedo(a,'[data-crono=ya]');dedo(b,'[data-crono=ya]');dedo(c,'[data-crono=ya]');dedo(d,'[data-crono=ya]');await pausa(400);dedo(a,'[data-crono=para]');comprueba(!!a.q('[data-crono=para]'),'un doble toque no para el reloj');
  await pausa(1500);const vivas=m=>lee(m,"document.getAnimations().filter(x=>x.playState==='running').map(x=>x.animationName||x.transitionProperty).join()");comprueba(vivas(s.tele)===''&&vivas(a.marco)==='','nada se mueve mientras se cuenta, ni en la tele ni en el móvil ('+vivas(s.tele)+' / '+vivas(a.marco)+')');
  const num=a.q('#crnn').textContent;comprueba(/^[12],\d\d$/.test(num),'antes de 3 s se ven los números ('+num+')');
  const sale=r=>lee(r.marco,"Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))");
  sale(b);sale(d);comprueba(!!b.q('[data-crono=ya]')&&/cort/.test(b.q('.crnm').textContent),'al salir a medias se puede repetir');
  c.marco.contentWindow.__vieja=1;c.marco.contentWindow.location.reload();await hasta(()=>!c.marco.contentWindow.__vieja&&c.q('[data-crono=ya]'),15000);comprueba(/cort/.test(c.q('.crnm').textContent),'al recargar a medias también');
  dedo(d,'[data-crono=ya]');await pausa(900);lee(s.tele,'window.__t=0;window.__tone=tone;tone=()=>{window.__t++};0');sale(d);comprueba(await hasta(()=>G().resp[d.M.id],5000)&&!lee(s.tele,'window.__t')&&!s.tele.contentDocument.querySelector('#fichas .fi.ok')&&G().resp[d.M.id].x===1&&!d.q('[data-crono]'),'a la segunda ya no hay más intentos, y la tele no delata que alguien ha terminado');
  comprueba(a.q('#crnn').textContent==='?,??','a partir de 3 s no se ven');
  /* la tele se recarga con intentos en marcha */
  await s.recargaTele();const viejo=lee(a.marco,'redM.decir');lee(a.marco,'window.__d=redM.decir;redM.decir=o=>setTimeout(()=>window.__d(o),1500);0');
  await pausa(Math.max(0,9300-(performance.now()-t)));dedo(a,'[data-crono=para]');const real=performance.now()-t;
  const vis=a.marco.contentDocument.querySelector('#mvcuerpo').textContent;comprueba(!/\d,\d/.test(vis),'el móvil no dice la marca hasta el final');
  comprueba(await hasta(()=>G().resp[a.M.id],9000)&&Math.abs(G().resp[a.M.id].ms-real)<60,`con 1,5 s de retraso en la red la marca es la del móvil (${(G().resp[a.M.id]||{}).ms} ms, ${Math.round(real)} medidos)`);lee(a.marco,'redM.decir=window.__d;0');
  dedo(b,'[data-crono=ya]');dedo(c,'[data-crono=ya]');await pausa(8000);dedo(b,'[data-crono=para]');await pausa(3300);dedo(c,'[data-crono=para]');
  await enFase(s,'suspense');comprueba(!JSON.stringify(a.E.d).includes('res'),'en el suspense las marcas no llegan a los móviles');
  await enFase(s,'reveal');const p=G().d.pts,q=i=>p[i.M.id]||0;comprueba(q(a)>q(b)&&q(b)>0&&!q(c)&&!q(d),`cobra más quien más se acerca y nada quien se pasa o no tiene marca (${[a,b,c,d].map(q)})`);
  s.robots.forEach(r=>r.quieto=false)}},
 bomba:{t:'La bomba: cambiar categoría, recargar el móvil encendido, sin red al explotar, se va el móvil y repetir',n:4,op:{irregular:true,antes:"G.cfg.juegos=['bomba'];emitir()",juegos:['bomba']},async eventos(s){
  const G=()=>s.G,tele=q=>s.tele.contentDocument.querySelector(q),bomba=()=>s.robots.find(r=>r.M&&r.M.id===G().d.lleva),quietos=v=>s.robots.forEach(r=>{if(!s.ausentes.has(r))r.quieto=v}),sigue=()=>lee(s.tele,'seguir()'),paso=(p,ms=8000)=>hasta(()=>G().fase==='jugar'&&G().d.paso===p,ms,'paso '+p);
  const dura=(r,ms)=>lee(r.marco,`Mecha.dura=()=>${ms};0`),guardada=r=>JSON.parse(lee(r.marco,"memo('bomba')")||'{}');
  quietos(true);sigue();await enFase(s,'ruleta');sigue();await enFase(s,'cartel');sigue();await paso('lista');
  let r=bomba();await hasta(()=>r.q('[data-m=bbarde]'),6000,'el móvil elegido puede encender');const q0=G().d.q;r.toca('[data-m=bbcat]');
  comprueba(await hasta(()=>G().d.q!==q0&&r.E.d.q===G().d.q,5000),'«Otra categoría» la cambia en la tele y en el móvil');
  comprueba(s.robots.every(x=>x===r||!x.q('[data-m=bbarde]')),'solo un móvil puede encenderla');await pausa(300);
  dura(r,9000);r.toca('[data-m=bbarde]');await paso('arde');await hasta(()=>s.robots.every(x=>x===r||/Corre la bomba/.test(x.q('#mvcuerpo').textContent)),4000,'los demás miran');
  comprueba(!/"(fin|ini)"/.test(JSON.stringify([G().d,s.robots.map(x=>x===r?0:x.E.d)])),'nadie más sabe cuánto dura la mecha');
  const f=guardada(r).fin;r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();await hasta(()=>!r.marco.contentWindow.__vieja&&r.q('#bbm'),15000,'el móvil vuelve encendido');
  comprueba(guardada(r).fin===f,'al recargar sigue la misma mecha');await paso('boom',12000);comprueba(Math.abs(Date.now()-f)<1200,'explota a su hora');
  await pausa(1000);const mal=s.robots.find(x=>x!==r);await hasta(()=>r.q('[data-m=bbquien]'),4000);r.toca(`[data-m=bbquien][data-id="${mal.M.id}"]`);await enFase(s,'reveal');
  comprueba(!G().d.pts[mal.M.id]&&s.robots.every(x=>x===mal||G().d.pts[x.M.id]===3),'a quien le explota, nada; los demás, 3');
  /* 2: se queda sin red encendida. Explota igual y se apunta en la tele, que se recarga por medio */
  await pausa(500);sigue();await paso('lista');const antes=r;r=bomba();comprueba(r!==antes,'la bomba cambia de móvil en cada ronda');await hasta(()=>r.q('[data-m=bbarde]'),6000);
  dura(r,4000);r.toca('[data-m=bbarde]');await paso('arde');lee(r.marco,'window.__d=redM.decir;window.__v=redM.vivo;redM.decir=()=>{};redM.vivo=()=>false;0');
  comprueba(await hasta(()=>r.q('[data-m=bbquien]'),7000)&&G().d.paso==='arde','sin red explota igual en el móvil');await s.recargaTele();comprueba(G().d.paso==='arde','la tele se recarga y sigue igual');
  await hasta(()=>tele('[data-b=ya]'),5000);tele('[data-b=ya]').click();await paso('boom');comprueba(await hasta(()=>s.tele.contentDocument.querySelectorAll('[data-b=quien]').length===4,3000),'en la tele salen las cuatro caras');
  tele('[data-b=quien]').click();await enFase(s,'reveal');comprueba(Object.keys(G().d.pts).length===3,'se apunta desde la tele');lee(r.marco,'redM.decir=window.__d;redM.vivo=window.__v;0');
  /* 3: parar y repetir, y quitar de la partida a quien lleva la bomba */
  await pausa(500);sigue();await paso('lista');r=bomba();await hasta(()=>r.q('[data-m=bbarde]'),6000);dura(r,60000);r.toca('[data-m=bbarde]');await paso('arde');await pausa(1000);r.toca('[data-m=bbpara]');await pausa(200);r.toca('[data-m=bbrepite]');
  comprueba(await hasta(()=>G().d.paso==='lista'&&G().d.v===2&&r.q('[data-m=bbarde]'),5000),'«Parar y repetir» la apaga');
  const id=r.M.id;r.quieto=true;lee(s.tele,`quitar('${id}')`);await pausa(400);comprueba(G().d.lleva!==id&&G().d.paso==='lista'&&G().fase==='jugar','si se va el móvil de la bomba, la lleva otro');
  lee(s.tele,`G.fuera['${id}'].veto=false`);await hasta(()=>G().j[id],15000,'vuelve quien se había ido');quietos(false)}},
 pulsador:{t:'El pulsador: la respuesta no viaja, el que administra la pide, gana quien pulsa antes, rebote y recargar la tele y un móvil',n:4,op:{irregular:true,antes:"G.cfg.arb=1;G.cfg.juegos=['pulsador'];emitir()",juegos:['pulsador']},async eventos(s){
  const G=()=>s.G,quietos=v=>s.robots.forEach(r=>{if(!s.ausentes.has(r))r.quieto=v}),sigue=()=>lee(s.tele,'seguir()'),paso=(p,ms=9000)=>hasta(()=>G().fase==='jugar'&&G().d.paso===p,ms,'paso '+p),cap=()=>s.robots.find(r=>r.E&&r.E.cap===r.M.id);
  const dale=r=>{const b=r.q('[data-pul]');b.dispatchEvent(new b.ownerDocument.defaultView.PointerEvent('pointerdown',{bubbles:true,cancelable:true,isPrimary:true}))},todos=f=>hasta(()=>s.robots.every(f),5000);
  quietos(true);sigue();await enFase(s,'ruleta');sigue();await enFase(s,'cartel');sigue();await paso('listo');const c=cap(),[a,b]=s.robots.filter(r=>r!==c);
  await hasta(()=>a.q('[data-pul]'),6000,'sale el pulsador');dale(a);comprueba(await hasta(()=>a.q('[data-pul].mal'),1500),'adelantarse tiene castigo');
  await paso('suena');comprueba(await todos(r=>r===a||r.q('[data-pul].on')),'todos pueden pulsar');const sol=()=>G().pul.x.r;
  comprueba(s.robots.every(r=>!JSON.stringify(r.E).includes(sol())),'la respuesta no llega a los móviles');
  c.toca('[data-m=puver]');comprueba(await hasta(()=>{const x=c.q('.pur b');return x&&x.textContent===sol()},5000),'quien administra la ve si la pide');comprueba(!b.q('.pur'),'y nadie más');
  dale(b);await paso('pulsado');const id=b.M.id;comprueba(G().d.tu===id&&G().hasta-Date.now()<=5000,'pulsa y tiene cinco segundos');await hasta(()=>c.q('[data-m=puno]'),4000);
  await s.recargaTele();comprueba(G().d.tu===id&&G().d.paso==='pulsado','la tele se recarga y sigue el turno');await pausa(500);c.toca('[data-m=puno]');await hasta(()=>G().d.no.includes(id),4000,'fallo apuntado');await paso('suena');
  comprueba(await hasta(()=>!b.q('[data-pul]'),4000),'quien falla no puede');await s.recargaTele();comprueba(G().d.paso==='suena'&&G().pul.x.r&&G().hasta>Date.now(),'recargada mientras suena, sigue');
  a.marco.contentWindow.__vieja=1;a.marco.contentWindow.location.reload();await hasta(()=>!a.marco.contentWindow.__vieja&&a.q('[data-pul].on'),15000,'el móvil recargado vuelve a su pulsador');dale(a);await paso('pulsado');await hasta(()=>c.q('[data-m=pusi]'),4000);c.toca('[data-m=pusi]');await paso('sabido');
  comprueba(G().d.ac[a.M.id]===1&&await todos(r=>r.q('.puz')&&r.q('.puz').textContent.includes(G().d.sol)),'acierta y todos ven la respuesta');quietos(false)}},
 pulsadoreq:{t:'El pulsador por equipos de un móvil',n:3,op:{irregular:true,uno:1,eleg:0,antes:"G.cfg.arb=1;G.cfg.juegos=['pulsador'];pintar();emitir()",juegos:['pulsador']}},
 bombaeq:{t:'La bomba y el cronómetro por equipos de un móvil',n:3,op:{irregular:true,uno:1,eleg:0,antes:"G.cfg.juegos=['bomba','crono'];pintar();emitir()",juegos:['bomba','crono']}},
 cara:{t:'Cara a cara en la ruleta: el mando lleva el reloj y marca quién gana; recargar la tele y quien juega se va',n:6,op:{irregular:true,antes:"G.cfg.arb=1;G.cfg.juegos=['c_suena','c_cinco'];emitir()",juegos:['c_suena','c_cinco']},async eventos(s){
  const G=()=>s.G,tele=q=>s.tele.contentDocument.querySelector(q),de=id=>s.robots.find(r=>r.M&&r.M.id===id);
  await enFase(s,'jugar');s.pausada=true;comprueba(await hasta(()=>s.robots.every(r=>/Mirad a la tele/.test((r.q('#mvcuerpo')||{}).textContent)),6000),'los móviles dicen «Mirad a la tele»');
  comprueba(s.robots.every(r=>r.E.d.eq&&!r.E.d.tarj&&!r.E.hasta),'a los móviles no les llegan tarjetas');
  while(G().d.paso[0]!=='c'){tele('[data-t=sig]').click();await pausa(150)}await pausa(700);const g=await s.recargaTele(),q=G();
  comprueba(q.d.paso===g.d.paso&&JSON.stringify(q.d.eq)===JSON.stringify(g.d.eq)&&Math.abs(q.hasta-g.hasta)<5,'al recargar la tele con el reloj en marcha siguen los mismos equipos y el mismo reloj');
  const x=de(G().d.eq[0][0]),id=x.M.id;x.quieto=true;lee(s.tele,`quitar('${id}')`);await pausa(300);comprueba(G().fase==='jugar'&&!JSON.stringify([G().d.eq,G().d.resto]).includes(id),'si se quita a quien jugaba, se sortea otra vez sin esa persona');
  lee(s.tele,`G.fuera['${id}'].veto=false`);await hasta(()=>G().j[id],15000,'vuelve quien se había ido');x.quieto=false;s.pausada=false}},
 pesa:{t:'¿Qué pesa más?: las cifras no salen antes de tiempo, la racha, recargas a mitad de la cadena y alguien que se va',n:4,op:{antes:"G.cfg.juegos=['pesa'];emitir()",juegos:['pesa'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),ids=new Map(s.robots.map(r=>[r,r.M.id])),id=r=>ids.get(r);/* quien se va no contesta por su nombre */
  /* las parejas y su reparto */
  const P=T('Pesa.P'),TE=T('Pesa.TEMA');comprueba(P.length>=100&&new Set(P.map(p=>p.id)).size===P.length&&P.every(p=>TE[p.t]&&p.l.length===2&&p.l.every(o=>o.n&&o.c&&T('FotoObj').hay(o.n))&&p.l[0].n!==p.l[1].n),P.length+' parejas completas y sin repetir');
  /* donde las dos cifras son números sueltos con la misma unidad, la primera gana de verdad */
  const num=c=>{const m=/^(?:unos |unas |casi |más de |menos de |hasta )?([\d.]+(?:,\d+)?) ?(.*)$/.exec(c);return m&&[+m[1].replace(/\.(?=\d{3})/g,'').replace(',','.'),m[2]]};let vistas=0;
  const mal=P.filter(p=>{const [a,b]=p.l.map(o=>num(o.c));if(!a||!b||a[1]!==b[1])return false;vistas++;return p.t==='viejo'&&!a[1].startsWith('millones')?a[0]>=b[0]:a[0]<=b[0]});comprueba(vistas>70&&!mal.length,`${vistas} parejas con las cifras comparadas${mal.length?': mal '+mal.map(p=>p.id).join(' | '):''}`);
  const jug=T(`(()=>{const g=localStorage.getItem('calo-parejas'),o=G,l=[];localStorage.removeItem('calo-parejas');try{for(let p=0;p<40;p++){const x=[];for(let r=0;r<3;r++){G={...o};Pesa.plantea();x.push(G.it.l.map(i=>({id:Pesa.P[i].id,t:Pesa.P[i].t,n:Pesa.P[i].l.map(q=>q.n)})))}l.push(x)}}finally{G=o;if(g)localStorage.setItem('calo-parejas',g);else localStorage.removeItem('calo-parejas')}return l})()`);
  comprueba(jug.every((x,i)=>{const y=x.flat().map(p=>p.id),z=i?jug[i-1].flat().map(p=>p.id):[];return y.length===9&&new Set(y).size===9&&!y.some(k=>z.includes(k))}),'40 partidas seguidas: ninguna pareja se repite en la partida ni en la siguiente');
  comprueba(jug.flat().every(c=>new Set(c.flatMap(p=>p.n)).size===6),'dentro de una ronda no sale dos veces la misma cosa');apunta('  rondas con tres temas distintos: '+jug.flat().filter(c=>new Set(c.map(p=>p.t)).size===3).length+' de 120');
  comprueba(JSON.stringify(T("Pesa.puntos([{id:'a',a:3,r:3},{id:'b',a:2,r:2},{id:'c',a:2,r:1},{id:'d',a:0,r:0}],4)"))==='{"a":8,"b":4,"c":2}','puntos: las tres +1, la racha desempata y sin aciertos no se cobra');
  /* se mira todo el rato: antes de cerrar cada pareja, ninguna cifra ni cuál gana viaja a los móviles */
  let miradas=0;const fugas=new Set(),ve=setInterval(()=>s.robots.forEach(r=>{const E=r.E;if(!E||E.juego!=='pesa'||E.fase!=='jugar'||E.d.paso!=='toca')return;miradas++;if(E.d.c||E.d.ok!==undefined||E.d.v||E.it||/"c":/.test(JSON.stringify(E.d)))fugas.add(E.d.i)}),50);
  await enFase(s,'jugar');s.robots.forEach(r=>r.quieto=true);const [a,b,c,z]=s.robots,paso=(i,p)=>hasta(()=>s.G.fase==='jugar'&&s.G.d.i===i&&s.G.d.paso===p,30000,`pareja ${i+1}, ${p}`),gana=()=>s.G.it.g[s.G.d.i];
  const toca=async(r,v)=>{const k=s.G.k;await hasta(()=>r.E&&r.E.k===k&&r.E.d.paso==='toca'&&r.toca(`[data-m=petoca][data-i="${v}"]`),8000,r.nombre+' toca');await hasta(()=>s.G.k!==k||s.G.d.paso==='ver'||s.G.resp[id(r)]===v,8000,'llega lo de '+r.nombre)};
  /* 1: todos; dos aciertan */
  await paso(0,'toca');for(const x of ['null','2','"1"','{a:1}','true'])T(`responder(G.j[${JSON.stringify(id(z))}],${x})`);comprueba(!Object.keys(s.G.resp).length,'la tele no admite basura');
  await toca(a,1-gana());await hasta(()=>s.G.resp[id(a)]===1-gana(),5000);await toca(a,gana());await hasta(()=>s.G.resp[id(a)]===gana(),6000,'cambiar de idea llega a la tele');await toca(b,gana());await toca(c,1-gana());
  const g=await s.recargaTele();comprueba(s.G.d.paso==='toca'&&JSON.stringify(s.G.it)===JSON.stringify(g.it)&&Object.keys(s.G.resp).length===3,'al recargar la tele con la pareja abierta siguen la pareja y las respuestas');
  await toca(z,1-gana());await paso(0,'ver');await hasta(()=>[a,c].every(r=>r.E.d.paso==='ver'&&r.q('.pem')),5000);
  comprueba(s.tele.contentDocument.querySelectorAll('.pec strong').length===2&&s.tele.contentDocument.querySelector('.pec.gana .pvs').textContent===a.nombre+b.nombre,'la tele enseña las dos cifras y quién ha acertado');
  comprueba(a.q('.pem.si')&&c.q('.pem')&&!c.q('.pem.si'),'cada móvil dice si ha acertado');T(`responder(G.j[${JSON.stringify(id(c))}],${gana()})`);comprueba(s.G.d.ac[id(c)]===0&&s.G.d.v[id(c)]!==gana(),'con las cifras a la vista ya no se puede cambiar');
  await s.recargaTele();await paso(1,'toca');comprueba(s.G.d.ac[id(a)]===1&&!Object.keys(s.G.resp).length,'recargar con las cifras a la vista: pasa sola a la siguiente y guarda los aciertos');
  /* 2: uno recarga el móvil y otro se va */
  a.marco.contentWindow.__vieja=1;a.marco.contentWindow.location.reload();await hasta(()=>!a.marco.contentWindow.__vieja&&a.q('[data-m=petoca]'),20000,'el móvil vuelve a la pareja');await toca(a,gana());await toca(b,1-gana());await toca(c,gana());await s.cambia(z,true);T('cerrar()');await paso(1,'ver');comprueba(s.G.d.ra[id(a)]===2&&s.G.d.ra[id(b)]===0,'la racha sube al acertar y se corta al fallar');
  T('seguir()');await paso(2,'toca');comprueba(true,'el botón pasa a la siguiente sin esperar');
  for(let i=2;i<3;i++){await paso(i,'toca');await toca(a,gana());await toca(b,gana());await toca(c,1-gana());T('cerrar()');await paso(i,'ver')}
  await enFase(s,'reveal');comprueba(s.G.d.res[id(a)]===3&&s.G.d.res[id(b)]===2&&s.G.d.res[id(c)]===1,'el recuento está bien: '+JSON.stringify(Object.values(s.G.d.res)));
  comprueba(s.G.d.pts[id(a)]===8&&s.G.d.pts[id(a)]>s.G.d.pts[id(b)]&&s.G.d.pts[id(b)]>s.G.d.pts[id(c)]&&!s.G.d.pts[id(z)],'cobran por aciertos: '+JSON.stringify(s.G.d.pts));
  await s.cambia(z,false);s.robots.forEach(r=>r.quieto=false);await enFase(s,'reveal',G=>G.ronda===3);clearInterval(ve);comprueba(miradas>100&&!fugas.size,'ninguna cifra sale antes de tiempo ('+miradas+' miradas)')}},
 porc:{t:'El porcentaje: el dato no sale antes de tiempo, la barra, recargas, pasarse uno y pasarse todos',n:4,op:{antes:"G.cfg.juegos=['porc'];emitir()",juegos:['porc'],irregular:true},async eventos(s){
  const T=c=>lee(s.tele,c),id=r=>r.M.id;
  const es=(l,a,n,eq,q,t)=>{const x=JSON.stringify(T(`Porc.puntos(${JSON.stringify(l.map((v,i)=>({id:'j'+i,v})))},${a},${n},${!!eq})`));comprueba(x===JSON.stringify(q),t+': '+x)};
  es([30,41,35],40,3,0,{j0:4,j2:6},'quien se pasa no cobra y cuenta como rival superado');es([40,1],40,2,0,{j0:8,j1:1},'clavarlo da 2 más');es([90,50,70],40,3,0,{j1:2},'si se pasan todos, 2 para quien menos');
  es([30,20,90],40,3,1,{j0:5},'por equipos solo cobra el mejor');es([30,30,90],40,3,1,{j0:3,j1:3},'por equipos, empate: 3');es([0,0],0,2,0,{j0:6,j1:6},'cero también se puede clavar');
  const P=T('Porc.P');comprueba(P.length>=50&&new Set(P.map(p=>p.q)).size===P.length&&P.every(p=>Number.isInteger(p.a)&&p.a>=0&&p.a<=100&&/.+ · .+, 20\d\d$/.test(p.s)),P.length+' preguntas distintas, todas con quién lo dice, país y año');
  const jug=T(`(()=>{const g=localStorage.getItem('calo-porcentajes'),o=G,l=[];localStorage.removeItem('calo-porcentajes');try{for(let p=0;p<60;p++){const x=[];for(let r=0;r<3;r++){G={...o};x.push(Porc.plantea().q)}l.push(x)}}finally{G=o;if(g)localStorage.setItem('calo-porcentajes',g);else localStorage.removeItem('calo-porcentajes')}return l})()`),tema=q=>P.find(p=>p.q===q).t;
  comprueba(jug.every((x,i)=>new Set(x).size===3&&!(i&&x.some(q=>jug[i-1].includes(q)))),'60 partidas seguidas: nada se repite en la partida ni en la siguiente');comprueba(jug.filter(x=>new Set(x.map(tema)).size===3).length>=54,'casi siempre, tres temas distintos por partida: '+jug.filter(x=>new Set(x.map(tema)).size===3).length+' de 60');
  let miradas=0;const fugas=new Set(),ve=setInterval(()=>s.robots.forEach(r=>{const E=r.E;if(!E||E.juego!=='porc'||!['jugar','juicio'].includes(E.fase))return;miradas++;if(Object.keys(E.d).some(k=>k!=='q'&&k!=='s')||E.it)fugas.add(E.fase+Object.keys(E.d))}),50);
  await enFase(s,'jugar');s.robots.forEach(r=>r.quieto=true);const [a,b,c,z]=s.robots,pone=x=>T(`G.k=azar(4);G.resp={};G.it={a:${x}};G.hasta=Date.now()+60000;pintar();emitir()`),listos=()=>hasta(()=>s.robots.every(r=>r.E&&r.E.k===s.G.k&&r.q('#por')),20000,'todos con la barra'),dice=(r,v)=>{r.pon('#por',v);r.toca('[data-m=porc]')};
  pone(40);await listos();a.toca('[data-m=porc]');comprueba(a.q('#mverr').textContent.includes('barra')&&!Object.keys(s.G.resp).length,'sin mover la barra no se envía');
  a.pon('#por',39);a.toca('[data-m=pomas][data-d="1"]');comprueba(a.q('#pon').textContent==='40 %'&&a.q('#por').value==='40','el botón de más sube uno y la barra le sigue');
  a.marco.contentWindow.__vieja=1;a.marco.contentWindow.location.reload();await hasta(()=>!a.marco.contentWindow.__vieja&&a.q('#por'),20000,'el móvil vuelve');comprueba(a.q('#por').value==='40'&&a.q('#pon').textContent==='40 %','al recargar el móvil sigue lo elegido');a.toca('[data-m=porc]');
  dice(b,30);dice(c,41);await hasta(()=>Object.keys(s.G.resp).length===3,8000,'llegan tres');for(const x of ['null','"9"','-1','101','3.5','NaN','{a:1}'])T(`responder(G.j[${JSON.stringify(id(z))}],${x})`);comprueba(s.G.resp[id(z)]===undefined,'la tele no admite basura');
  const g=await s.recargaTele();comprueba(s.G.fase==='jugar'&&s.G.it.a===40&&s.G.d.q===g.d.q&&Object.keys(s.G.resp).length===3,'al recargar la tele siguen la pregunta, el dato y las respuestas');
  await hasta(()=>z.E&&z.q('#por'),8000);dice(z,5);await enFase(s,'suspense');await s.recargaTele();await enFase(s,'reveal');await hasta(()=>c.E.fase==='reveal',5000);
  const p=s.G.d.pts;comprueba(p[id(a)]===10&&p[id(b)]>p[id(z)]&&p[id(z)]>0&&!p[id(c)],'cobran por orden y quien se pasa no: '+JSON.stringify(p));
  const f=[...s.tele.contentDocument.querySelectorAll('#app .fl')].map(e=>e.textContent);comprueba(f.length===4&&f[0].includes('¡Clavado!')&&f[3].startsWith(c.nombre)&&f[3].includes('Se pasa por 1'),'la tele ordena: clavado arriba, pasado abajo');comprueba(/pasaste/.test(c.marco.contentDocument.body.textContent),'el móvil dice que se ha pasado');
  s.robots.forEach(r=>r.quieto=false);await enFase(s,'jugar',G=>G.ronda===3);s.robots.forEach(r=>r.quieto=true);pone(10);await listos();s.robots.forEach((r,i)=>dice(r,50+i));await enFase(s,'reveal',G=>G.ronda===3);
  comprueba(JSON.stringify(s.G.d.pts)===JSON.stringify({[id(a)]:4}),'si se pasan todos, cobra quien menos (2, doblados)');s.robots.forEach(r=>r.quieto=false);clearInterval(ve);comprueba(miradas>100&&!fugas.size,'el dato no sale antes de tiempo ('+miradas+' miradas)'+[...fugas])}},
 probar:{t:'Probar cada juego antes de jugarlo, con móviles: recargar la tele a media prueba y dejarla desde el móvil',n:4,tope:420,op:{prueba:1,irregular:true,antes:"G.cfg.juegos=['cerca','bicho','todo','pesa'];emitir()",juegos:['cerca','bicho','todo','pesa']},async eventos(s){
  const T=c=>lee(s.tele,c),foto=()=>JSON.stringify([Object.values(s.G.j).map(p=>[p.n,p.s,p.racha,p.mx,p.gan]).sort(),s.G.hechos,s.G.ronda,s.G.rep,s.G.ult,s.G.cambios]),sellos=()=>s.robots.every(r=>r.E&&r.E.prueba===1&&r.q('.mvprueba'))&&!!s.tele.contentDocument.querySelector('#prueba:not([hidden])');
  for(let n=0;n<4;n++){
   await enFase(s,'cartel',G=>G.hechos.length===n+1&&!G.prueba);const a=foto(),j=s.G.juego;await enFase(s,'jugar',G=>!!G.prueba);comprueba(await hasta(sellos,6000),j+': sello de prueba en la tele y en todos los móviles');const q=JSON.stringify([s.G.d.q,s.G.d.cat,s.G.it]);
   if(n===0){await s.recargaTele();comprueba(s.G.prueba&&s.G.fase==='jugar'&&JSON.stringify([s.G.d.q,s.G.d.cat,s.G.it])===q&&await hasta(sellos,8000),'al recargar la tele a media prueba sigue siendo prueba')}
   if(n===1){comprueba(await hasta(()=>s.robots.find(r=>r.toca('[data-m=prueba][data-a=deja]')),8000),j+': se deja a medias desde el móvil')}
   else{await enFase(s,'reveal',G=>!!G.prueba);if(n===2){s.pausada=true;/* que nadie pase de pantalla mientras se recarga */await pausa(300);if(s.G.prueba&&s.G.fase==='reveal'){await s.recargaTele();comprueba(s.G.prueba&&s.G.fase==='reveal','al recargar la tele con el resultado de la prueba delante, sigue siendo prueba ('+s.G.fase+')')}else comprueba(false,'ya habían pasado antes de recargar');s.pausada=false}}
   await enFase(s,'cartel',G=>!G.prueba);const b=foto();comprueba(a===b,j+': turrones, rachas, ronda, papeles y juegos, como antes'+(a===b?'':' — '+a+' / '+b));
   await enFase(s,'jugar',G=>!G.prueba&&G.hechos.length===n+1);comprueba(s.G.ronda===1&&JSON.stringify([s.G.d.q,s.G.d.cat,s.G.it])!==q,j+': la primera de verdad es la ronda 1 y trae otra pregunta')}}},
 caraeq:{t:'Cara a cara por equipos de varios móviles',n:6,op:{irregular:true,porEq:1,antes:"G.cfg.arb=1;G.cfg.eq=2;G.cfg.juegos=['c_telepatia','c_robar'];emitir()",juegos:['c_telepatia','c_robar']}},
 carauno:{t:'Cara a cara con un móvil por equipo',n:3,op:{irregular:true,uno:1,antes:"G.cfg.arb=1;G.cfg.juegos=['c_labios','c_mentiroso'];pintar();emitir()",juegos:['c_labios','c_mentiroso']}},
 secreta:{t:'La tarjeta secreta: solo en el móvil de quien debe verla, nunca en la tele ni suelta por la sala',n:6,tope:200,op:{irregular:true,antes:"G.cfg.juegos=['c_labios','c_mimica','c_quiensoy'];G.cfg.ritmo='rapido';emitir()",juegos:['c_labios','c_mimica','c_quiensoy']},eventos:secretas},
 secretauno:{t:'La tarjeta secreta con un móvil por equipo',n:3,tope:200,op:{irregular:true,uno:1,antes:"G.cfg.juegos=['c_labios','c_quiensoy'];G.cfg.ritmo='rapido';pintar();emitir()",juegos:['c_labios','c_quiensoy']},eventos:secretas},
 votoseq:{t:'Sin árbitro, por equipos de varios móviles',n:6,op:{irregular:true,porEq:1,antes:"G.cfg.eq=2;G.cfg.juegos=['c_telepatia','c_robar','busca','reto'];G.cfg.ritmo='rapido';emitir()",juegos:['c_telepatia','c_robar','busca','reto']}},
 votosuno:{t:'Sin árbitro, con un móvil por equipo',n:3,op:{irregular:true,uno:1,antes:"G.cfg.juegos=['c_labios','c_anuncio','busca'];G.cfg.ritmo='rapido';pintar();emitir()",juegos:['c_labios','c_anuncio','busca']}},
 votos:{t:'Sin árbitro: en persona, buscar y el reto, votando con los móviles',n:4,op:{antes:"G.cfg.juegos=['c_torre','busca','reto','c_anuncio'];G.cfg.ritmo='rapido';emitir()",juegos:['c_torre','busca','reto','c_anuncio'],irregular:true}},
 dossalas:{t:'Dos salas a la vez, con los mismos nombres',n:3,salas:2}
};
async function corre(nombre){
 const c=CASOS[nombre];errores=[];notas=[];salas=[];window.RESULTADO=null;for(const k in almacenes)delete almacenes[k];
 document.getElementById('salas').innerHTML='';document.getElementById('registro').innerHTML='';const est=document.getElementById('estado');est.className='';est.textContent='Jugando…';
 red=crearRed({...c.red});inicio=Date.now();apunta(`${nombre}: ${c.t}`);
 try{
  for(let i=0;i<(c.salas||1);i++)salas.push(new Sala('sala'+(i+1),c.n,c.op));
  const listas=await Promise.all(salas.map(s=>s.abrir()));
  if(listas.every(Boolean)){
   if(salas.length>1)comprueba(new Set(salas.map(s=>s.codigo)).size===salas.length,'cada sala tiene su código');
   const ev=c.eventos?c.eventos(salas[0]).then(()=>apunta('  incidencias terminadas')):null;
   await Promise.all(salas.map(s=>s.fin()));if(ev&&!await Promise.race([ev.then(()=>1),pausa(3000).then(()=>0)]))comprueba(false,'las incidencias previstas no han terminado');
   for(const s of salas)await s.revisa()}
 }catch(e){PRUEBA.error('prueba',e.stack)}
 salas.forEach(s=>s.cierra());
 comprueba(!errores.length,errores.length?errores.length+' errores en consola':'sin errores en consola');
 const seg=Math.round((Date.now()-inicio)/1000);comprueba(seg<(c.tope||560),`dura ${seg} s`);apunta('  red: '+JSON.stringify(red.cuenta));
 const mal=notas.filter(x=>!x.ok);est.textContent=mal.length?mal.length+' fallos':'Todo bien';est.className=mal.length?'mal':'bien';
 return window.RESULTADO={caso:nombre,ok:!mal.length,seg,fallos:mal.map(x=>x.t),errores,red:red.cuenta};
}
const sel=document.getElementById('caso');sel.innerHTML=Object.entries(CASOS).map(([k,c])=>`<option value="${k}">${k}: ${c.t}</option>`).join('');
const pedido=new URLSearchParams(location.search).get('caso');
document.getElementById('va').onclick=async e=>{e.target.disabled=true;await corre(sel.value);e.target.disabled=false};
if(CASOS[pedido]){sel.value=pedido;document.getElementById('va').click()}
