/* Juega partidas completas con la tele y los móviles reales en marcos. Uso: partida.html?caso=doce
   El resultado queda en window.RESULTADO (lo lee ejecutar.mjs). */
const NOMBRES=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo','Inés','Jon','Kira','Leo','Mara','Nico','Olga'];
const TODOS=['time','cerca','amigo','reto','bicho','quien','dibujo','maletin'];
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
   if(G.fase==='reveal'){const x=G.d.res||G.d.votos||{};this.rondas.push({juego:G.juego,ronda:G.ronda,resp:Object.keys(G.resp).length,presentes:G.desem?G.desem.ids.length:this.n-this.ausentes.size/* en el desempate solo contestan los empatados */,suma:G.desem?0:Object.values(G.d.pts||{}).reduce((a,b)=>a+b,0)})}/* el turrón de oro del desempate va aparte */
   if(G.fase==='podio')apunta(this.id+': podio');if(this.op.lupa)this.lupa(G,c);return}
  for(const r of this.robots)if(!u.vistos.has(r)){const E=r.E;if(E&&E.fase===G.fase&&E.k===G.k){u.vistos.add(r);if(!r.quieto)this.retrasos.push(ahora-u.t)}}
  const lim=u.fase==='jugar'?130000:35000;if(ahora-u.t>lim&&!u.mal){u.mal=1;comprueba(false,`${this.id}: atascada en ${u.fase} (${u.juego})`)}}
 fin(){return hasta(()=>this.G.fase==='podio'||this.fases.at(-1).mal,this.op.lupa?400000:230000,this.id+' llega al podio')}
 async cambia(r,fuera){ /* un móvil se va (página cerrada) o vuelve (misma memoria, página nueva) */
  if(fuera){r.quieto=true;this.ausentes.add(r);r.src=r.marco.src;r.marco.src='about:blank';apunta(`${this.id}: se va ${r.nombre}`)}
  else{r.marco.src=r.src;r.quieto=false;r.clave='';this.ausentes.delete(r);apunta(`${this.id}: vuelve ${r.nombre}`)}}
 async recargaTele(){const g=JSON.parse(JSON.stringify(this.G));apunta(`${this.id}: recarga la tele en ${g.fase} (${g.juego||'—'})`);const w=this.tele.contentWindow;w.__vieja=1;w.location.reload();
  await hasta(()=>!this.tele.contentWindow.__vieja&&lee(this.tele,'red&&red.vivo()'),20000,'la tele vuelve');lee(this.tele,'S.muted=true');return g}
 async revisa(){
  const G=this.G;if(!G)return;const esperados=this.op.juegos||(this.n>2?TODOS:TODOS.slice(0,4));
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
  const igual=r=>r.E&&r.E.fase==='podio'&&r.yo&&r.yo.s===G.j[r.M.id].s+(G.oro===r.M.id?1:0)/* turrón de oro del desempate */&&r.q('.puesto');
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
    const mismo=x=>J==='maletin'?true:J==='time'?x.y===v.y:JSON.stringify(x)===JSON.stringify(v);if(!di.some(mismo))this.falla(`${donde}: a la tele le llega otra cosa de ${r.nombre}: ${JSON.stringify(v)} / ${JSON.stringify(di)}`);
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
 equipos2:{t:'2 equipos con un móvil cada uno',n:2,op:{antes:'G.cfg.eq=1;pintar();emitir()',uno:1,juegos:['time','cerca','amigo','reto','quien']}},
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
  await pausa(500);/* que el recuento vea la ronda */lee(s.tele,'seguir()');await enFase(s,'jugar');G=s.G;a=de(G.d.mira);b=de(G.d.decide);salidas.push(...par(G));const c2=lee(s.tele,'G.mal.con');comprueba(G.d.oro===1&&G.d.pr===10,'la segunda ronda es el maletín de oro: 10');
  await s.cambia(a,true);lee(s.tele,'G.hasta=Date.now()+16000;emitir()');await pausa(15000);comprueba(s.G.fase==='jugar'&&!lee(s.tele,`vivo(G.j[${J(a.M?a.M.id:G.d.mira)}])`),'quien mira se ha ido y la ronda sigue');await enFase(s,'reveal');comprueba(s.G.d.gana===c2&&!s.G.d.cambia,'sin decisión no hay cambio, y la ronda acaba');await s.cambia(a,false);a.quieto=true;await hasta(()=>a.yo&&a.yo.on,15000,'vuelve quien miraba');
  /* ronda 3: elige, no cierra y se va: vale lo elegido */
  await pausa(500);/* que el recuento vea la ronda */lee(s.tele,'seguir()');await enFase(s,'jugar');G=s.G;a=de(G.d.mira);b=de(G.d.decide);salidas.push(...par(G));const c3=lee(s.tele,'G.mal.con');comprueba(new Set(salidas).size===6,'en tres rondas han salido los seis, sin repetir');
  await ve(b,'[data-m=mlo]');b.toca('[data-m=mlo][data-v=cambio]');await hasta(()=>s.G.resp[G.d.decide],8000,'llega la decisión');await s.cambia(b,true);lee(s.tele,'G.hasta=Date.now()+6000;emitir()');await enFase(s,'reveal');comprueba(s.G.d.cambia===1&&s.G.d.gana!==c3&&s.G.d.pts[s.G.d[s.G.d.gana]]===10,'se va quien decide: vale lo que había elegido, y la última ronda dobla');
  await s.cambia(b,false);comprueba(await hasta(()=>b.yo&&b.yo.on,15000),'vuelve quien decidía');
  /* basura, equipos y quitar a uno de los dos */
  for(const v of[null,5,'mira2',{t:'zz',m:1},{o:'otro'},{t:'00000000',m:2},['mira']])if(lee(s.tele,`[G.d.mira,G.d.decide,'x'].some(i=>Maletin.recibe({id:i},${J(v)}))`))comprueba(false,'la tele acepta basura: '+J(v));
  comprueba(lee(s.tele,`(()=>{for(let t=0;t<300;t++){const C={},V={};let u=[];const js=Array.from({length:8},(_,i)=>({id:'p'+i,e:i%2}));for(let r=0;r<4;r++){const q=Maletin.pareja(js,C,V,u,true);if(js.find(p=>p.id===q[0]).e===js.find(p=>p.id===q[1]).e)return false;q.forEach(i=>C[i]=(C[i]||0)+1);V[q[0]]=(V[q[0]]||0)+1;u=q}if(Object.keys(C).length!==8)return false}return Maletin.pareja([{id:'a',e:0},{id:'b',e:0}],{},{},[],true).length===2})()`),'por equipos, la pareja es siempre de equipos distintos y salen todos antes de repetir');
  calla(false);s.pausada=false}},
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
 const seg=Math.round((Date.now()-inicio)/1000);comprueba(seg<(c.tope||240),`dura ${seg} s`);apunta('  red: '+JSON.stringify(red.cuenta));
 const mal=notas.filter(x=>!x.ok);est.textContent=mal.length?mal.length+' fallos':'Todo bien';est.className=mal.length?'mal':'bien';
 return window.RESULTADO={caso:nombre,ok:!mal.length,seg,fallos:mal.map(x=>x.t),errores,red:red.cuenta};
}
const sel=document.getElementById('caso');sel.innerHTML=Object.entries(CASOS).map(([k,c])=>`<option value="${k}">${k}: ${c.t}</option>`).join('');
const pedido=new URLSearchParams(location.search).get('caso');
document.getElementById('va').onclick=async e=>{e.target.disabled=true;await corre(sel.value);e.target.disabled=false};
if(CASOS[pedido]){sel.value=pedido;document.getElementById('va').click()}
