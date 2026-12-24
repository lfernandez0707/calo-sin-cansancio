/* Juega partidas completas con la tele y los móviles reales en marcos. Uso: partida.html?caso=doce
   El resultado queda en window.RESULTADO (lo lee ejecutar.mjs). */
const NOMBRES=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo','Inés','Jon','Kira','Leo','Mara','Nico','Olga'];
const TODOS=['time','cerca','amigo','reto','bicho','quien','dibujo','subasta'];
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
  if(this.op.antes)lee(this.tele,this.op.antes);
  if(this.op.juegos)lee(this.tele,`G.hechos=${JSON.stringify(TODOS.filter(j=>!this.op.juegos.includes(j)))}`);
  for(let i=0;i<this.n;i++){this.entra(NOMBRES[i]);await pausa(this.n>6?250:500)}
  this.reloj=setInterval(()=>this.vigila(),100);
  return !!await hasta(()=>this.G.orden.length===this.n,60000,this.n+' jugadores en '+this.id)}
 entra(nombre){const r=new Robot(this,nombre,marco(this.id+'·'+nombre,'movil','#'+this.codigo,this.div));this.robots.push(r);return r}
 vigila(){
  this.robots.forEach(r=>r.mueve());const G=this.G;if(!G)return;const c=G.fase+G.k,ahora=Date.now(),u=this.fases.at(-1);
  if(!u||u.c!==c){this.fases.push({c,fase:G.fase,juego:G.juego,ronda:G.ronda,t:ahora,vistos:new Set()});
   if(G.fase==='jugar')apunta(`${this.id}: ${G.juego} ${G.ronda}/3`);
   if(G.fase==='reveal'){const x=G.d.res||G.d.votos||{};this.rondas.push({juego:G.juego,ronda:G.ronda,resp:Object.keys(G.resp).length,presentes:G.desem?G.desem.ids.length:this.n-this.ausentes.size,suma:G.desem?0:Object.values(G.d.pts||{}).reduce((a,b)=>a+b,0)})}/* el turrón de oro del desempate va aparte */
   if(G.fase==='podio')apunta(this.id+': podio');if(this.op.lupa)this.lupa(G,c);return}
  for(const r of this.robots)if(!u.vistos.has(r)){const E=r.E;if(E&&E.fase===G.fase&&E.k===G.k){u.vistos.add(r);if(!r.quieto)this.retrasos.push(ahora-u.t)}}
  const lim=u.fase==='jugar'||u.juego==='subasta'?130000:35000;if(ahora-u.t>lim&&!u.mal){u.mal=1;comprueba(false,`${this.id}: atascada en ${u.fase} (${u.juego})`)}}
 fin(){return hasta(()=>this.G.fase==='podio'||this.fases.at(-1).mal,this.op.lupa?400000:330000,this.id+' llega al podio')}
 async cambia(r,fuera){ /* un móvil se va (página cerrada) o vuelve (misma memoria, página nueva) */
  if(fuera){r.quieto=true;this.ausentes.add(r);r.src=r.marco.src;r.marco.src='about:blank';apunta(`${this.id}: se va ${r.nombre}`)}
  else{r.marco.src=r.src;r.quieto=false;r.clave='';this.ausentes.delete(r);apunta(`${this.id}: vuelve ${r.nombre}`)}}
 async recargaTele(){const g=JSON.parse(JSON.stringify(this.G));apunta(`${this.id}: recarga la tele en ${g.fase} (${g.juego||'—'})`);const w=this.tele.contentWindow;w.__vieja=1;w.location.reload();
  await hasta(()=>!this.tele.contentWindow.__vieja&&lee(this.tele,'red&&red.vivo()'),20000,'la tele vuelve');lee(this.tele,'S.muted=true');return g}
 async revisa(){
  const G=this.G;if(!G)return;const esperados=this.op.juegos||(this.n>2?TODOS:TODOS.filter(j=>!['bicho','quien','dibujo'].includes(j)));
  comprueba(G.fase==='podio',this.id+': llega al podio');
  const por={};this.rondas.forEach(r=>por[r.juego]=Math.max(por[r.juego]||0,r.ronda));
  comprueba(esperados.every(j=>por[j]===3),`${this.id}: ${esperados.length} juegos con sus 3 rondas (${Object.keys(por).join(', ')})`);
  const cojas=this.rondas.filter(r=>r.resp<Math.min(r.presentes,this.op.minimo||99));
  if(!this.op.irregular)comprueba(!cojas.length,`${this.id}: todas las respuestas llegan a la tele${cojas.length?' — faltan en '+cojas.map(r=>`${r.juego} ${r.ronda} (${r.resp}/${r.presentes})`).join(', '):''}`);
  comprueba(G.orden.length===this.n,`${this.id}: ${G.orden.length} jugadores, sin duplicados ni intrusos`);
  if(!this.op.uno){const c=Object.values(G.j).map(p=>p.f).filter(f=>typeof f==='string');comprueba(new Set(c).size===c.length&&c.length===Math.ceil(this.n/2),this.id+': cada personaje de la familia lo lleva uno ('+c.join(' ')+')')}
  if(this.op.uno){const m=Object.values(G.j).flatMap(p=>p.m);comprueba(Object.values(G.j).every(p=>p.listo&&p.m.length)&&new Set(m.map(x=>x.i)).size===m.length,this.id+': cada equipo con su gente y nadie repetido ('+m.length+' personas)');comprueba(this.fases.filter(f=>f.fase==='elegir').length===(this.n>2?6:3),this.id+': se elige representante antes de cada ronda que lo pide')}
  const total=this.rondas.reduce((a,r)=>a+r.suma,0),marcador=Object.values(G.j).reduce((a,p)=>a+p.s,0);
  comprueba(total===marcador,`${this.id}: el marcador (${marcador}) es la suma de las rondas (${total})`);
  if(this.op.lupa){await pausa(9000);await this.lupa(this.G,this.G.fase+this.G.k);apunta('  pantallas miradas: '+JSON.stringify(this.miradas));comprueba(!this.vistas,this.id+': nada sale antes de tiempo y todo cuadra al revelarlo')}
  const igual=r=>r.E&&r.E.fase==='podio'&&r.yo&&(this.op.eqs?r.yo.si:r.yo.s)===G.j[r.M.id].s+(G.oro===r.M.id?1:0)/* turrón de oro del desempate */&&r.q('.puesto');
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
   if(['time','cerca','amigo','reto'].includes(J)){const l=Object.keys(R).filter(i=>i!==G.d.prota);
    const sin=l.filter(i=>!fl.some(t=>t.startsWith(n(i))));if(sin.length)this.falla(`${donde}: en la tele faltan las respuestas de ${sin.map(n).join(', ')}`)}
   const a=(d.querySelector('#app .ans')||{}).textContent;
   if(J==='time'&&a!==String(it.a))this.falla(`${donde}: sale ${a} y era ${it.a}`);if(J==='cerca'&&a!==G.d.sol)this.falla(`${donde}: sale ${a} y era ${G.d.sol}`);
   if((J==='quien'||J==='bicho')&&(a!==G.d.sol||Object.values(G.d.votos).reduce((x,y)=>x+y,0)!==Object.keys(R).length))this.falla(donde+': los votos no cuadran');
   for(const r of this.robots){const id=r.M&&r.M.id,di=(r.dicho||{})[G.k]||[],v=R[id];if(v===undefined)continue;
    const mismo=x=>J==='time'?x.y===v.y:JSON.stringify(x)===JSON.stringify(v);if(J!=='subasta'&&!di.some(mismo))this.falla(`${donde}: a la tele le llega otra cosa de ${r.nombre}: ${JSON.stringify(v)} / ${JSON.stringify(di)}`);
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
 completa:{t:'3 jugadores, seis juegos, servidores reales',red:{red:'real'},n:3},
 dos:{t:'2 jugadores',n:2},
 equipos:{t:'3 equipos con un móvil cada uno, ocho juegos',n:3,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1}},
 'equipos-real':{t:'3 equipos con un móvil cada uno, servidores reales',red:{red:'real'},n:3,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1,juegos:['amigo','bicho']}},
 equipos2:{t:'2 equipos con un móvil cada uno',n:2,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1,juegos:['time','cerca','amigo','reto','quien','subasta']}},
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
 doce:{t:'12 jugadores, ocho juegos',n:12},
 quince:{t:'15 jugadores: qué se ve en la tele y en los móviles en cada momento',n:15,op:{lupa:true},tope:420},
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
 'caido-real':{t:'Un servidor real y otro caído',red:{red:'real',caidos:[0]},n:3,op:{juegos:['cerca','reto']}},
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
