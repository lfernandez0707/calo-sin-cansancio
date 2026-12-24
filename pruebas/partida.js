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

class Sala{
 constructor(id,n,op={}){Object.assign(this,{id,n,op,robots:[],fases:[],retrasos:[],rondas:[],pausada:false,ausentes:new Set()});this.div=document.createElement('div');this.div.className='sala';document.getElementById('salas').append(this.div)}
 get G(){return lee(this.tele,'G')}
 puedeSeguir(E){return !this.pausada&&(E.fase!=='sala'||E.js.length>=this.n)&&E.fase!=='podio'}
 async abrir(){
  this.tele=marco(this.id+'·tele','tele','#tele',this.div);
  if(!await hasta(()=>this.G&&lee(this.tele,'red&&red.vivo()'),20000,'la tele de '+this.id+' se conecta'))return false;
  lee(this.tele,'S.muted=true');this.codigo=this.G.codigo;apunta(this.id+': tele lista, sala '+this.codigo);
  if(!(this.op.juegos||[]).some(j=>/^c_/.test(j)))lee(this.tele,"G.cfg.juegos=G.cfg.juegos.filter(j=>!/^c_/.test(j))");/* los de Cara a cara tienen sus casos */
  if(this.op.antes)lee(this.tele,this.op.antes);
  if(this.op.juegos)lee(this.tele,`G.cfg.juegos=${JSON.stringify(this.op.juegos)}`);
  for(let i=0;i<this.n;i++){this.entra(NOMBRES[i]);await pausa(this.n>6?250:500)}
  this.reloj=setInterval(()=>this.vigila(),100);
  return !!await hasta(()=>this.G.orden.length===this.n,60000,this.n+' jugadores en '+this.id)}
 entra(nombre){const r=new Robot(this,nombre,marco(this.id+'·'+nombre,'movil','#'+this.codigo,this.div));this.robots.push(r);return r}
 vigila(){
  this.robots.forEach(r=>r.mueve());const G=this.G;if(!G)return;const c=G.fase+G.k,ahora=Date.now(),u=this.fases.at(-1);
  if(!u||u.c!==c){this.fases.push({c,fase:G.fase,juego:G.juego,ronda:G.ronda,t:ahora,vistos:new Set()});
   if(G.fase==='jugar')apunta(`${this.id}: ${G.juego} ${G.ronda}/3`);
   if(G.fase==='reveal'){const x=G.d.res||G.d.votos||{};this.rondas.push({des:!!G.desem,juego:G.juego,ronda:G.ronda,resp:Object.keys(G.resp).length,presentes:G.desem?G.desem.ids.length:G.juego==='busca'?G.d.sale.length:this.n-this.ausentes.size/* en el desempate solo contestan los empatados */,suma:G.desem?0:Object.values(G.d.pts||{}).reduce((a,b)=>a+b,0)})}/* el turrón de oro del desempate va aparte */
   if(G.fase==='podio')apunta(this.id+': podio');if(this.op.lupa)this.lupa(G,c);return}
  for(const r of this.robots)if(!u.vistos.has(r)){const E=r.E;if(E&&E.fase===G.fase&&E.k===G.k){u.vistos.add(r);if(!r.quieto)this.retrasos.push(ahora-u.t)}}
  const lim=u.fase==='jugar'||u.juego==='subasta'?130000:35000;if(ahora-u.t>lim&&!u.mal){u.mal=1;comprueba(false,`${this.id}: atascada en ${u.fase} (${u.juego})`)}}
 fin(){return hasta(()=>this.G.fase==='podio'||this.fases.at(-1).mal,this.op.lupa?540000:420000,this.id+' llega al podio')}
 async cambia(r,fuera){ /* un móvil se va (página cerrada) o vuelve (misma memoria, página nueva) */
  if(fuera){r.quieto=true;this.ausentes.add(r);r.src=r.marco.src;r.marco.src='about:blank';apunta(`${this.id}: se va ${r.nombre}`)}
  else{r.marco.src=r.src;r.quieto=false;r.clave='';this.ausentes.delete(r);apunta(`${this.id}: vuelve ${r.nombre}`)}}
 async recargaTele(){const g=JSON.parse(JSON.stringify(this.G));apunta(`${this.id}: recarga la tele en ${g.fase} (${g.juego||'—'})`);const w=this.tele.contentWindow;w.__vieja=1;w.location.reload();
  await hasta(()=>!this.tele.contentWindow.__vieja&&lee(this.tele,'red&&red.vivo()'),20000,'la tele vuelve');lee(this.tele,'S.muted=true');return g}
 async revisa(){
  const G=this.G;if(!G)return;const esperados=this.op.juegos||JSON.parse(lee(this.tele,`JSON.stringify(JUEGOS.filter(j=>minDe(j)<=${this.n}&&j.id.slice(0,2)!=='c_').map(j=>j.id))`)),salen=Math.min(esperados.length,lee(this.tele,'DURACION[G.cfg.dur].j'));/* si hay más juegos que los que caben en la partida, salen los que caben */
  comprueba(G.fase==='podio',this.id+': llega al podio');
  const por={};this.rondas.filter(r=>!r.des).forEach(r=>por[r.juego]=Math.max(por[r.juego]||0,r.ronda));
  const rt=lee(this.tele,'G.rt'),jug=Object.keys(por);comprueba(jug.length===salen&&jug.every(j=>esperados.includes(j)&&por[j]===(j==='trola'?rt:3)),`${this.id}: ${salen} de ${esperados.length} juegos con sus 3 rondas${esperados.includes('trola')?' ('+rt+' de trola)':''} (${Object.keys(por).join(', ')})`);
  const cojas=this.rondas.filter(r=>r.resp<Math.min(r.presentes-(r.juego==='trola'?1:0),this.op.minimo||99));
  if(!this.op.irregular)comprueba(!cojas.length,`${this.id}: todas las respuestas llegan a la tele${cojas.length?' — faltan en '+cojas.map(r=>`${r.juego} ${r.ronda} (${r.resp}/${r.presentes})`).join(', '):''}`);
  comprueba(G.orden.length===this.n,`${this.id}: ${G.orden.length} jugadores, sin duplicados ni intrusos`);
  if(!this.op.uno&&!this.op.juntos){const c=Object.values(G.j).map(p=>p.f).filter(f=>typeof f==='string');comprueba(new Set(c).size===c.length&&c.length===Math.ceil(this.n/2),this.id+': cada personaje de la familia lo lleva uno ('+c.join(' ')+')')}
  if(this.op.uno){const m=Object.values(G.j).flatMap(p=>p.m);comprueba(Object.values(G.j).every(p=>p.listo&&p.m.length)&&new Set(m.map(x=>x.i)).size===m.length,this.id+': cada equipo con su gente y nadie repetido ('+m.length+' personas)');comprueba(this.fases.filter(f=>f.fase==='elegir').length===((this.op.juegos||[]).some(j=>/^c_/.test(j))?0:this.op.eleg||(this.n>2?3:0)+rt),this.id+': se elige representante antes de cada ronda que lo pide')}
  const total=this.rondas.reduce((a,r)=>a+r.suma,0),marcador=Object.values(G.j).reduce((a,p)=>a+p.s,0);
  if(!this.op.juntos)comprueba(total===marcador,`${this.id}: el marcador (${marcador}) es la suma de las rondas (${total})`);
  if(this.op.lupa){await pausa(9000);await this.lupa(this.G,this.G.fase+this.G.k);apunta('  pantallas miradas: '+JSON.stringify(this.miradas));comprueba(!this.vistas,this.id+': nada sale antes de tiempo y todo cuadra al revelarlo')}
  const igual=r=>r.E&&r.E.fase==='podio'&&r.yo&&(this.op.porEq||this.op.eqs?r.yo.si:r.yo.s)===G.j[r.M.id].s+(!this.op.porEq&&G.oro===r.M.id?1:0)/* turrón de oro del desempate */&&r.q('.puesto');
  await hasta(()=>this.robots.every(igual),12000);const mal=this.robots.filter(r=>!igual(r));
  comprueba(!mal.length,`${this.id}: los móviles muestran el podio y los mismos turrones${mal.length?' — fallan '+mal.map(r=>`${r.nombre} (${r.E?r.E.fase+' '+(r.yo?r.yo.s:'sin sitio')+'/'+(G.j[r.M.id]||{}).s:'sin estado'}${r.q('.puesto')?'':', sin puesto'})`):''}`);
  const v=this.retrasos.sort((a,b)=>a-b);if(v.length)apunta(`  retraso tele→móvil: mediana ${v[v.length>>1]} ms, peor 5 % ${v[Math.floor(v.length*.95)]} ms, máximo ${v.at(-1)} ms`);
  this.robots.forEach(r=>r.avisos.forEach(a=>apunta('  aviso: '+r.nombre+' '+a)))}
 /* mira la pantalla como un espectador: nada antes de tiempo y, al revelar, todo y de todos */
 falla(t){if(!this.vistas)this.vistas=new Set();if(!this.vistas.has(t)){this.vistas.add(t);comprueba(false,this.id+': '+t)}}
 async lupa(G,c){
  const d=this.tele.contentDocument,w=this.tele.contentWindow,sigue=()=>this.G&&this.G.fase+this.G.k===c,q=s=>[...d.querySelectorAll(s)],J=G.juego,donde=J+' '+G.ronda+' '+G.fase;
  this.miradas=this.miradas||{};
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
   for(const r of this.robots){const id=r.M&&r.M.id,di=(r.dicho||{})[G.k]||[],v=R[id];if(v===undefined)continue;
    const mismo=x=>J==='maletin'?true:J==='time'?x.y===v.y:JSON.stringify(x)===JSON.stringify(v);if(J!=='subasta'&&!di.some(mismo))this.falla(`${donde}: a la tele le llega otra cosa de ${r.nombre}: ${JSON.stringify(v)} / ${JSON.stringify(di)}`);
    if(J==='cerca'&&!fl.some(t=>t.startsWith(r.nombre)&&t.replace(/\D/g,'').includes(String(v))))this.falla(`${donde}: la cifra de ${r.nombre} no sale bien`);
    const E=r.E;if(E&&E.k===G.k&&E.fase==='reveal'&&(((E.d.pts||{})[id]||0)!==(pts[id]||0)||r.yo.si!==G.j[id].s))this.falla(`${donde}: ${r.nombre} ve otros puntos en su móvil`)}
   const fi=q('#fichas .fi');if(fi.length!==this.n)this.falla(`${donde}: el marcador enseña ${fi.length} de ${this.n}`);
   for(const i in pts)if(pts[i]&&!fi.some(e=>e.querySelector('span').textContent===n(i)&&(e.querySelector('i')||{}).textContent==='+'+pts[i]))this.falla(`${donde}: el marcador no enseña los +${pts[i]} de ${n(i)}`);
   cabe();this.miradas.reveal=(this.miradas.reveal||0)+1}
  if(G.fase==='tabla'){await pausa(1500);if(!sigue())return;const t=q('.tf').map(e=>+e.lastElementChild.textContent);if(t.length!==this.n||t.some((x,i)=>i&&x>t[i-1]))this.falla('clasificación incompleta o desordenada: '+t);cabe();this.miradas.tabla=(this.miradas.tabla||0)+1}
  if(G.fase==='podio'&&G.paso>2){await pausa(1500);const s=q('.col').length+q('.resto span').length;if(s!==this.n)this.falla(`en el podio salen ${s} de ${this.n}`);cabe();this.miradas.podio=1}}
 cierra(){clearInterval(this.reloj)}
}
const enFase=(s,f,mas=()=>true)=>hasta(()=>s.G.fase===f&&mas(s.G),160000,'fase '+f);
const CASOS={
 motes:{t:'Motes de los equipos desde el móvil',n:4,tope:240,op:{porEq:1,antes:"G.cfg.eq=2;barajar();pintar();emitir()",juegos:['cerca']},async eventos(s){
  s.pausada=true;const G=()=>s.G,d=()=>s.tele.contentDocument,vm=r=>r.marco.contentDocument.querySelector('dialog.mote'),pon=(v,n)=>{v.querySelector('input').value=n;v.querySelector('[data-mo=pon]').click()},[a,b]=s.robots;await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');
  s.pausada=false;await enFase(s,'ruleta');s.pausada=true;const e=G().j[a.M.id].e,nom=()=>s.tele.contentWindow.eval('EQUIPOS['+e+'].n'),antes=nom();
  await hasta(()=>a.toca('[data-m=jmoteq]'),8000,'botón del mote del equipo');pon(vm(a),'Los Pavos 🦃');comprueba(await hasta(()=>nom()==='Los Pavos 🦃',8000),'un móvil le pone mote a su equipo');
  await s.recargaTele();comprueba(await hasta(()=>s.robots.every(r=>r.E&&r.E.eq.some(x=>x.n==='Los Pavos 🦃')),12000)&&nom()==='Los Pavos 🦃','se conserva al recargar la tele y lo ven todos los móviles');
  await hasta(()=>a.toca('[data-m=jmoteq]'),8000,'botón');vm(a).querySelector('[data-mo=quita]').click();comprueba(await hasta(()=>nom()===antes,8000),'y se quita');s.pausada=false}},
 'motes-uno':{t:'Motes con un móvil por equipo',n:2,tope:240,op:{antes:"G.cfg.eq=1;pintar();emitir()",juegos:['trola'],uno:1},async eventos(s){
  s.pausada=true;const G=()=>s.G,d=()=>s.tele.contentDocument,vm=r=>r.marco.contentDocument.querySelector('dialog.mote'),pon=(v,n)=>{v.querySelector('input').value=n;v.querySelector('[data-mo=pon]').click()},[a,b]=s.robots;await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');
  const n=r=>G().j[r.M.id].n;await hasta(()=>s.robots.every(r=>G().j[r.M.id].listo),15000,'equipos formados');
  s.tele.contentWindow.eval("Juntos.mote(G.j['"+a.M.id+"'],'Los Pavos')");await pausa(5000);comprueba(n(a)==='Los Pavos'&&a.M.eq.n==='Los Pavos','el nombre puesto en la tele no lo deshace el móvil');
  await hasta(()=>b.toca('[data-m=jmote]'),8000,'botón del nombre');pon(vm(b),'Los Renos 🦌');comprueba(await hasta(()=>n(b)==='Los Renos 🦌',8000),'el móvil cambia el nombre de su equipo');await pausa(3000);comprueba(n(b)==='Los Renos 🦌'&&b.yo.n==='Los Renos 🦌','y se queda');s.pausada=false}},
 juntos:{t:'Jugar juntos: juntar desde el móvil y la tele, jugar, recargar todo, cambiar de móvil, apagarlo y separar',n:5,tope:420,op:{juntos:1,irregular:true,antes:"G.cfg.juegos=['cerca','quien','dibujo'];emitir()",juegos:['cerca','quien','dibujo']},async eventos(s){
  s.pausada=true;const [ana,berto,carla,dani,elsa]=s.robots,G=()=>s.G,d=()=>s.tele.contentDocument,id=r=>r.M.id,tele=q=>{const b=d().querySelector(q);if(b)b.click();return !!b},p=r=>G().j[id(r)],lleva=(r,q)=>hasta(()=>r.toca(q),8000,q+' en '+r.nombre),recarga=async r=>{r.marco.contentWindow.__vieja=1;r.marco.contentWindow.location.reload();await hasta(()=>!r.marco.contentWindow.__vieja&&r.M&&r.E,20000,r.nombre+' recarga')};
  await hasta(()=>s.robots.every(r=>r.yo),10000,'todos en la sala');
  /* desde el móvil: alguien sin móvil y alguien que ya había entrado */
  await lleva(ana,'[data-m=jabre]');await lleva(ana,'[data-m=jtoca][data-id="@9"]');ana.toca(`[data-m=jtoca][data-id="${id(berto)}"]`);ana.toca('[data-m=jsigue]');await hasta(()=>ana.q('#jn0'),3000,'pide el nombre de quien no tiene móvil');
  comprueba(ana.marco.contentDocument.querySelectorAll('[data-m=jrep]').length===2,'deja elegir entre los dos móviles');ana.toca('[data-m=jlisto]');comprueba(/Falta/.test(ana.q('#mverr').textContent),'sin nombre no sigue');ana.pon('#jn0','Yaya');ana.toca('[data-m=jlisto]');s.n=4;
  comprueba(await hasta(()=>G().orden.length===4&&p(ana).g.length===3,8000),'tres personas en un jugador: '+(p(ana)||{}).n);
  comprueba(await hasta(()=>berto.q('[data-m=jlleva]')&&/Juegas con Ana y Yaya/.test(berto.q('h2').textContent),6000),'el otro móvil dice con quién juega');
  const silla=[...d().querySelectorAll('.silla')].find(e=>/Yaya/.test(e.textContent));comprueba(silla&&['Ana','Berto','Yaya'].every(n=>silla.textContent.includes(n))&&silla.querySelectorAll('.varias image').length===3,'en la tele, las tres caras y los tres nombres');const mo=q=>ana.marco.contentDocument.querySelector('dialog.mote '+q),
   pide=await hasta(()=>mo('[data-mo=azar]'),6000);comprueba(pide&&!berto.marco.contentDocument.querySelector('dialog.mote'),'pregunta por el mote solo en el móvil que representa');mo('[data-mo=azar]').click();const mote=mo('input').value;mo('[data-mo=pon]').click();
  comprueba(await hasta(()=>p(ana).n===mote&&ana.yo.mo===mote&&!mo('input'),8000)&&[...d().querySelectorAll('.silla')].some(e=>e.textContent.includes(mote)&&e.textContent.includes('Yaya')),'mote sorpresa «'+mote+'» en la tele, con los nombres debajo');
  /* desde la tele, con el móvil del segundo */
  tele('[data-t=gente]');comprueba(tele('[data-j=abre]'),'la tele tiene «Jugar juntos»');tele(`[data-j=marca][data-id="${id(carla)}"]`);tele(`[data-j=marca][data-id="${id(dani)}"]`);tele('[data-j=sigue]');tele(`[data-j=rep][data-id="${id(dani)}"]`);s.n=3;
  comprueba(p(dani)&&p(dani).g.length===2&&!p(carla)&&await hasta(()=>carla.q('[data-m=jlleva]'),6000),'juntados desde la tele, y representa el móvil elegido');const tm=()=>d().querySelector('dialog.mote');comprueba(tm()&&await hasta(()=>dani.marco.contentDocument.querySelector('dialog.mote'),6000),'al juntar en la tele, pregunta en la tele y en el móvil');tm().querySelector('input').value='Los Pavos';tm().querySelector('[data-mo=pon]').click();comprueba(p(dani).n==='Los Pavos'&&await hasta(()=>!dani.marco.contentDocument.querySelector('dialog.mote'),6000),'se contesta en la tele y se cierra en el móvil');tele('[data-h=fin]');
  s.pausada=false;await enFase(s,'jugar');s.pausada=true;s.robots.forEach(r=>r.quieto=true);
  const k=G().k,q=G().juego;await recarga(berto);await recarga(ana);await s.recargaTele();comprueba(G().k===k&&G().orden.length===3&&p(ana).g.length===3&&p(ana).n===mote,'al recargar la tele y los dos móviles a media ronda ('+q+') sigue el grupo');
  comprueba(await hasta(()=>berto.q('[data-m=jlleva]')&&ana.yo,10000),'cada móvil vuelve a lo suyo');
  const antes=p(ana).s;await lleva(berto,'[data-m=jlleva]');comprueba(await hasta(()=>p(berto)&&!p(ana)&&berto.yo&&ana.q('[data-m=jlleva]'),10000)&&p(berto).s===antes,'«Llevar yo el móvil» a media ronda');
  berto.quieto=false;comprueba(await hasta(()=>G().k!==k||G().resp[id(berto)]!==undefined,12000),'y contesta desde el nuevo móvil');
  await s.cambia(berto,true);comprueba(await hasta(()=>p(ana)&&p(ana).g.length===3&&ana.yo,30000)&&p(ana).s>=antes,'si se apaga, sigue el otro móvil con los turrones');await s.cambia(berto,false);
  comprueba(await hasta(()=>berto.q('[data-m=jlleva]'),20000),'y el que vuelve acompaña');s.robots.forEach(r=>r.quieto=false);s.pausada=false;
  /* separar entre juegos: uno desde su móvil, los otros desde la tele */
  await enFase(s,'tabla');s.pausada=true;await pausa(500);const t=p(ana).s;await lleva(berto,'[data-m=jsepara]');s.n=4;comprueba(await hasta(()=>p(berto)&&berto.yo&&p(ana).g.length===2,10000)&&p(berto).s===t&&p(ana).s===t,'uno sale del grupo y los dos se quedan con '+t);
  const t2=p(dani).s;tele('#app [data-t=gente]');tele(`[data-j=separa][data-id="${id(dani)}"]`);s.n=5;comprueba(p(carla)&&p(carla).s===t2&&p(dani).s===t2&&!p(dani).g,'la tele separa a los otros dos');comprueba(p(carla).n==='Carla'&&p(dani).n==='Dani','y cada uno recupera su nombre');tele('[data-h=fin]');
  await hasta(()=>carla.yo&&dani.yo,8000);s.pausada=false}},
 completa:{t:'3 jugadores, seis juegos, servidores reales',red:{red:'real'},n:3},
 dos:{t:'2 jugadores',n:2},
 equipos:{t:'3 equipos con un móvil cada uno, todos los juegos',n:3,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1}},
 'equipos-real':{t:'3 equipos con un móvil cada uno, servidores reales',red:{red:'real'},n:3,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1,juegos:['trola','bicho']}},
 equipos2:{t:'2 equipos con un móvil cada uno',n:2,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1,juegos:['time','cerca','trola','reto','quien','busca','subasta']}},
 equipos8:{t:'8 equipos con un móvil cada uno',n:8,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1}},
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
 busca:{t:'Busca y trae: un móvil que se va, una ronda sin nada, pasar, juez fijo, juez que se va y recargar la tele',n:6,op:{irregular:true,antes:"G.cfg.juegos=['busca'];emitir()",juegos:['busca']},async eventos(s){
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
 buscaeq:{t:'Busca y trae por equipos de varios móviles: salen personas distintas y se puede cambiar quién sale',n:6,op:{irregular:true,porEq:1,antes:"G.cfg.eq=2;G.cfg.juegos=['busca'];emitir()",juegos:['busca']},async eventos(s){
  const G=()=>s.G,de=id=>s.robots.find(r=>r.M&&r.M.id===id),han=[];
  for(let n=1;n<4;n++){await enFase(s,'jugar',G=>G.ronda===n);s.robots.forEach(r=>r.quieto=true);const g=G();comprueba(g.d.sale.length===2&&new Set(g.d.sale.map(i=>g.j[i].e)).size===2&&!g.d.sale.includes(g.d.juez),`ronda ${n}: sale uno de cada equipo y juzga otro`);
   if(n===1){const x=g.d.sale[0],r=de(x);await hasta(()=>r.q('[data-m=bpaso]'),5000);r.toca('[data-m=bpaso]');comprueba(await hasta(()=>!G().d.sale.includes(x)&&G().d.sale.length===2&&G().j[G().d.sale[0]].e===g.j[x].e,5000),'quien no quiere salir deja su sitio a un compañero');await pausa(400)}
   han.push(...G().d.sale);s.robots.forEach(r=>r.quieto=false);
   await enFase(s,'reveal',G=>G.ronda===n);const f=G(),t=f.final?2:1;comprueba(f.d.op.every(o=>{const y=(f.d.pts[o.id]||0)/t;return f.orden.filter(i=>i!==o.id&&f.j[i].e===f.j[o.id].e).every(i=>(f.d.pts[i]||0)/t===Math.round(y/2))}),`ronda ${n}: los compañeros cobran la mitad`)}
  comprueba(new Set(han).size===6,'en tres rondas han salido los seis ('+new Set(han).size+')')}},
 maletin:{t:'El maletín: secreto, trato, sin decidir, recargas, y se van quien mira y quien decide',n:6,op:{irregular:true,antes:"G.cfg.juegos=['maletin'];emitir()",juegos:['maletin']},async eventos(s){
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
  s.mudo=1;await enFase(s,'jugar');const q0=s.G.d.q;T("document.querySelector('.otra').click()");comprueba(s.G.d.q!==q0&&s.G.ronda===1,'el botón de la tele cambia el reto sin gastar ronda');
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
 'subasta-real':{t:'La subasta por los servidores reales',red:{red:'real'},n:3,op:{antes:"G.cfg.juegos=['subasta'];emitir()",juegos:['subasta']}},
 subastaeq:{t:'La subasta con dos equipos y un móvil por persona',n:4,op:{antes:"G.cfg.eq=2;G.cfg.juegos=['subasta'];emitir()",juegos:['subasta'],irregular:true,eqs:1},async eventos(s){
  const T=c=>lee(s.tele,c),eq=i=>s.G.j[i].e;let des=[];
  for(let r=1;r<4;r++){await enFase(s,'votar',G=>G.ronda===r);const G=s.G,act=[...G.d.act];
   comprueba(act.length===2&&eq(act[0])===eq(act[1])&&!act.some(i=>des.includes(i)),`ronda ${r}: actúa un equipo entero y no el que descansa`);
   await enFase(s,'juicio',G=>G.ronda===r);comprueba(!act.includes(s.G.d.juez)&&!Object.keys(s.G.d.res).some(i=>act.includes(i)),'el juez y las apuestas son del otro equipo');
   await enFase(s,'reveal',G=>G.ronda===r);comprueba((s.G.d.pts[act[0]]||0)===(s.G.d.pts[act[1]]||0),'el equipo cobra por igual');des=act}}},
 impostor:{t:'El impostor: secreto solo en su móvil, recargas, última oportunidad y alguien que se va',n:4,op:{antes:"G.cfg.juegos=['bicho'];emitir()",juegos:['bicho'],irregular:true},async eventos(s){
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
 impostor8:{t:'El impostor con 8: dos impostores',n:8,op:{antes:"G.cfg.juegos=['bicho'];emitir()",juegos:['bicho']},async eventos(s){
  await hasta(()=>s.G.fase==='jugar'&&s.G.d.sub==='pistas',60000,'pistas');const I=s.G.imp;comprueba(I.malos.length===2&&new Set(I.malos).size===2&&s.G.d.ni===2,'hay dos impostores distintos');
  comprueba(s.robots.filter(x=>x.M.sec&&x.M.sec.m).length===2&&s.robots.every(x=>!JSON.stringify(x.E.d).includes('malos')),'cada impostor sabe solo lo suyo');
  s.robots.forEach(r=>r.vota=()=>I.malos.find(i=>i!==r.M.id));await hasta(()=>s.G.fase==='votar',60000,'votar');await hasta(()=>s.G.fase==='reveal',60000,'reveal');comprueba(s.G.d.malos.length===2&&s.G.d.sol.length>5,'se revelan los dos: '+s.G.d.sol);s.robots.forEach(r=>r.vota=null)}},
 'impostor-eq':{t:'El impostor con 3 equipos y un móvil cada uno',n:3,op:{antes:"G.cfg.eq=1;G.cfg.juegos=['bicho'];pintar();emitir()",uno:1,juegos:['bicho'],eleg:3}},
 doce:{t:'12 jugadores, todos los juegos',n:12,tope:480},
 quince:{t:'15 jugadores: qué se ve en la tele y en los móviles en cada momento',n:15,op:{lupa:true},tope:560},
 recarga:{t:'Recargar la tele en cuatro momentos',n:3,async eventos(s){
  const igual=(a,t)=>{const b=s.G;comprueba(b.codigo===a.codigo&&b.orden.join()===a.orden.join()&&a.orden.every(i=>b.j[i].s===a.j[i].s),`tras recargar en ${t}: misma sala, jugadores y turrones`)};
  /* la ruleta decide el orden de los juegos: cada recarga se hace la primera vez que aparece su fase */
  const faltan={jugar:G=>G.juego!=='bicho'&&Object.keys(G.resp).length>0,gira:G=>G.hechos.length>0,votar:()=>true,reveal:()=>true};
  while(Object.keys(faltan).length){const toca=()=>Object.keys(faltan).find(f=>s.G.fase===f&&faltan[f](s.G));
   if(!await hasta(toca,160000,'fases '+Object.keys(faltan)))return;const f=toca();if(!f)continue;delete faltan[f];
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
 cara:{t:'Cara a cara en la ruleta: el mando lleva el reloj y marca quién gana; recargar la tele y quien juega se va',n:6,op:{irregular:true,antes:"G.cfg.juegos=['c_suena','c_cinco'];emitir()",juegos:['c_suena','c_cinco']},async eventos(s){
  const G=()=>s.G,tele=q=>s.tele.contentDocument.querySelector(q),de=id=>s.robots.find(r=>r.M&&r.M.id===id);
  await enFase(s,'jugar');s.pausada=true;comprueba(await hasta(()=>s.robots.every(r=>/Mirad a la tele/.test((r.q('#mvcuerpo')||{}).textContent)),6000),'los móviles dicen «Mirad a la tele»');
  comprueba(s.robots.every(r=>r.E.d.eq&&!r.E.d.tarj&&!r.E.hasta),'a los móviles no les llegan tarjetas');
  while(G().d.paso[0]!=='c'){tele('[data-t=sig]').click();await pausa(150)}await pausa(700);const g=await s.recargaTele(),q=G();
  comprueba(q.d.paso===g.d.paso&&JSON.stringify(q.d.eq)===JSON.stringify(g.d.eq)&&Math.abs(q.hasta-g.hasta)<5,'al recargar la tele con el reloj en marcha siguen los mismos equipos y el mismo reloj');
  const x=de(G().d.eq[0][0]),id=x.M.id;x.quieto=true;lee(s.tele,`quitar('${id}')`);await pausa(300);comprueba(G().fase==='jugar'&&!JSON.stringify([G().d.eq,G().d.resto]).includes(id),'si se quita a quien jugaba, se sortea otra vez sin esa persona');
  lee(s.tele,`G.fuera['${id}'].veto=false`);await hasta(()=>G().j[id],15000,'vuelve quien se había ido');x.quieto=false;s.pausada=false}},
 caraeq:{t:'Cara a cara por equipos de varios móviles',n:6,op:{irregular:true,porEq:1,antes:"G.cfg.eq=2;G.cfg.juegos=['c_telepatia','c_robar'];emitir()",juegos:['c_telepatia','c_robar']}},
 carauno:{t:'Cara a cara con un móvil por equipo',n:3,op:{irregular:true,uno:1,antes:"G.cfg.eq=1;G.cfg.juegos=['c_labios','c_mentiroso'];pintar();emitir()",juegos:['c_labios','c_mentiroso']}},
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
 const seg=Math.round((Date.now()-inicio)/1000);comprueba(seg<(c.tope||340),`dura ${seg} s`);apunta('  red: '+JSON.stringify(red.cuenta));
 const mal=notas.filter(x=>!x.ok);est.textContent=mal.length?mal.length+' fallos':'Todo bien';est.className=mal.length?'mal':'bien';
 return window.RESULTADO={caso:nombre,ok:!mal.length,seg,fallos:mal.map(x=>x.t),errores,red:red.cuenta};
}
const sel=document.getElementById('caso');sel.innerHTML=Object.entries(CASOS).map(([k,c])=>`<option value="${k}">${k}: ${c.t}</option>`).join('');
const pedido=new URLSearchParams(location.search).get('caso');
document.getElementById('va').onclick=async e=>{e.target.disabled=true;await corre(sel.value);e.target.disabled=false};
if(CASOS[pedido]){sel.value=pedido;document.getElementById('va').click()}
