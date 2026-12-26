/* ================= JUEGOS: el apartado de la sala para elegir qué entra en la ruleta =================
   Sale de JUEGOS: un juego nuevo aparece solo. En su JUEGOS.push puede llevar estos campos, todos opcionales:
   grupo:'movil' o 'persona' · que:'una línea de qué va' · tono:['rapido','risa','mueve'], para las mezclas.
   Los que tienen página propia se apuntan en APARTE. La elección se recuerda en este navegador (calo-juegos). */
const Juegos=(()=>{
 const FICHA={time:{que:'Dónde y en qué año se hizo la foto',tono:['rapido']},cerca:{que:'Una cifra difícil: gana quien más se acerque',tono:['rapido']},
  trola:{que:'Una anécdota: ¿es verdad o se la inventa?',tono:['risa']},reto:{que:'Cinco cosas de una categoría, a contrarreloj',tono:['rapido']},
  bicho:{que:'Todos saben la palabra menos uno: descubridlo',tono:['risa']},quien:{que:'Votad a quién de la familia le pega más',tono:['rapido','risa']},
  dibujo:{que:'Dibujad a alguien con el dedo y votad el mejor',tono:['risa']},busca:{que:'Encontrad en casa lo que pide la tele',tono:['mueve','risa']},
  maletin:{que:'Uno mira y convence; el otro decide si cambia',tono:['risa']},subasta:{que:'Pujad por lo que haríais y cumplidlo en voz alta',tono:['risa']}};
 const GRUPOS=[['movil','Con el móvil'],['persona','En persona']];
 const APARTE=[['clave.html','El soplo','Palabras por equipos con una sola pista','4 o más; con 2 o 3, todos juntos','clave'],['amigo.html','Amigo invisible','La ruleta del orden y quién ha hecho cada regalo','2 o más','amigo-invisible'],['mision.html','Misión secreta','Un encargo por persona para toda la cena; el recuento, a los postres','2 o más','mision'],['cara.html','Cara a cara','Juegos en persona con parejas y equipos al azar, sin móviles','3 o más','cara']];
 const dibDe=i=>{try{return DIB[i]?DIB[i]():''}catch(e){return ''}};
 const GUARDA='calo-juegos',CUANTOS=5;
 const que=j=>j.que||(FICHA[j.id]||{}).que||(j.pasos||[''])[0],tono=j=>j.tono||(FICHA[j.id]||{}).tono||[],grupo=j=>GRUPOS.some(g=>g[0]===j.grupo)?j.grupo:'movil';
 /* se guarda lo que se quitó, no lo que se eligió: así un juego nuevo entra solo */
 function recordados(){let q=[];try{q=JSON.parse(localStorage.getItem(GUARDA))}catch(e){}if(!Array.isArray(q))q=[];return JUEGOS.map(j=>j.id).filter(i=>!q.includes(i))}
 const recuerda=()=>{if(G.cfg.solo)return;/* un juego suelto no toca la elección de la ruleta */try{localStorage.setItem(GUARDA,JSON.stringify(JUEGOS.map(j=>j.id).filter(i=>!G.cfg.juegos.includes(i))))}catch(e){}};
 /* por qué no se puede jugar ahora; con la sala aún vacía no se apaga nada */
 const motivo=j=>{const n=lista().length,m=minDe(j);return n>1&&n<m?`Hacen falta ${m} ${gentes()} y sois ${n}`:''};
 /* ---- aforo: moviles y minMoviles los pone rondas.js o el propio juego ----
    cabe(j): tiene sentido con los móviles que hay ahora. entra(j): cabe, o quien administra lo ha puesto igualmente (cfg.fuerza, solo esta sala) */
 const AFORO={equipo:'Un móvil por equipo',todos:'Mejor con muchos móviles',ninguno:'Sin móviles'};
 const nMov=()=>typeof G!=='undefined'&&G?lista().length:0;
 const cabe=j=>nMov()<2||presentes()>=(j.minMoviles||0),forzado=j=>(G.cfg.fuerza||[]).includes(j.id),entra=j=>cabe(j)||!!G.cfg.solo||forzado(j);
 const pega=j=>cabe(j)?'':`Sois ${presentes()} móviles y pide ${j.minMoviles}`;
 /* la etiqueta; con aviso, además por qué se queda corto */
 const aforo=(j,avisa)=>`<span class="afo ${j.moviles}">${AFORO[j.moviles]||AFORO.equipo}</span>${avisa&&pega(j)?`<p class="note">${pega(j)}: puede quedarse corto.</p>`:''}`;
 const puede=j=>!motivo(j),marcado=j=>G.cfg.juegos.includes(j.id)&&entra(j),baraja=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const conTono=t=>JUEGOS.filter(j=>puede(j)&&cabe(j)&&(tono(j).includes(t)||t==='mueve'&&grupo(j)==='persona'));
 /* variada: antes de repetir grupo y tono, uno de cada */
 function sorpresa(){const l=baraja(JUEGOS.filter(j=>puede(j)&&cabe(j))),sale=[],vistos=new Set();
  for(const j of l){const k=grupo(j)+(tono(j)[0]||'');if(!vistos.has(k)&&sale.length<CUANTOS){vistos.add(k);sale.push(j)}}
  for(const j of l)if(sale.length<CUANTOS&&!sale.includes(j))sale.push(j);return sale}
 const MEZCLAS={todos:()=>JUEGOS,ninguno:()=>[],sorpresa,rapida:()=>conTono('rapido'),risa:()=>conTono('risa'),
  mueve:()=>{const l=conTono('mueve');return l.length?[...l,...baraja(conTono('risa').filter(j=>!l.includes(j))).slice(0,Math.max(0,4-l.length))]:[]}};
 function mezcla(k){if(!MEZCLAS[k])return;G.cfg.fuerza=[];const l=MEZCLAS[k]();if(!l.length&&k!=='ninguno')return;G.cfg.juegos=l.map(j=>j.id);if(k==='rapida')G.cfg.dur='corta';recuerda()}
 function cambia(id){const c=G.cfg,j=JUEGOS.find(j=>j.id===id);
  if(j&&c.juegos.includes(id)&&!cabe(j)){c.fuerza=forzado(j)?c.fuerza.filter(i=>i!==id):[...(c.fuerza||[]),id];return}/* con pocos móviles no salía: tocarlo es ponerlo igualmente */
  if(j&&!cabe(j))c.fuerza=[...(c.fuerza||[]).filter(i=>i!==id),id];
  c.juegos=c.juegos.includes(id)?c.juegos.filter(j=>j!==id):[...c.juegos,id];recuerda()}
 const boton=(k,t,no)=>`<button class="btn sm ghost" data-aj="mezcla:${k}" ${no?`disabled title="${no}"`:''}>${t}</button>`;
 const tarjeta=j=>{const si=marcado(j),no=motivo(j),m=minDe(j);return `<button data-aj="juego:${j.id}" class="${si&&!no?'on':''} ${no?'no':''}" role="checkbox" aria-checked="${si}" ${no?'disabled':''}><i class="ck" aria-hidden="true">${si?'✓':''}</i>${DIB[j.id]?DIB[j.id]():''}<b>${esc(j.name)}</b><span>${esc(que(j))}</span><small class="af ${no||cabe(j)?'':'corto'}">${no||(cabe(j)?`${AFORO[j.moviles]} · desde ${m}`:`${pega(j)}. ${si?'Lo habéis puesto igualmente':'Tocad para ponerlo igualmente'}`)}</small></button>`};
 function panel(){
  const l=JUEGOS.filter(j=>marcado(j)&&puede(j)),puedo=G.fase==='sala'&&!!textoSeguir()&&l.length;
  return `<h2>Juegos</h2><p>Marcad los que entran en la ruleta.</p><div class="mzs">${boton('todos','Todos')}${boton('ninguno','Ninguno')}${boton('sorpresa','Sorpresa')}<span>Mezclas:</span>${boton('rapida','Rápida')}${boton('risa','Para reírse')}${boton('mueve','Con movimiento',conTono('mueve').length?'':'Todavía no hay juegos de moverse para vosotros')}</div>
  ${GRUPOS.map(([g,n])=>{const x=JUEGOS.filter(j=>grupo(j)===g);return x.length?`<h3>${n}</h3><div class="jgs">${x.map(tarjeta).join('')}</div>`:''}).join('')}
  <h3>Toda la noche y aparte</h3><div class="jgs aparte">${APARTE.map(([u,n,q,m,i])=>`<a href="${u}">${dibDe(i)}<b>${n}</b><span>${q}</span><small>${m} · Se abre en su página</small></a>`).join('')}</div>
  <div class="dosc"><div><h3>Quién corrige</h3>${opciones('arb',[[0,'La tele: jugáis todos'],[1,'Quien administra']],G.cfg.arb||0)}</div><div><h3>Tiempo para responder</h3>${opciones('ritmo',Object.entries(RITMO).map(([i,o])=>[i,o.t]),G.cfg.ritmo)}</div><div><h3>Duración</h3>${opciones('dur',Object.entries(DURACION).map(([i,o])=>[i,o.t]),G.cfg.dur)}</div>${G.cfg.juegos.includes('bicho')?`<div><h3>Impostores</h3>${opciones('imp',[[0,'Auto'],[1,'Uno'],[2,'Dos']],G.cfg.imp||0)}</div>`:''}${G.cfg.arb&&G.cfg.juegos.includes('rosco')?`<div><h3>El rosco</h3>${opciones('rosco',[[0,'Con pulsador'],[2,'Dos bandos, corto'],[1,'Dos bandos, entero']],G.cfg.rosco||0)}</div>`:''}${G.cfg.juegos.includes('letras')?`<div><h3>El panel de letras</h3>${opciones('panel',[[0,'Con pulsador'],[1,'Con rodillo']],G.cfg.panel||0)}</div>`:''}</div>
  <div class="row fijo"><span class="note" role="status">${l.length?`En la ruleta, ${l.length}. Partida: ${resumen()}.`:'Marcad al menos un juego.'}</span><button class="btn ghost" data-h="fin">Volver</button>${G.fase==='sala'?`<button class="btn red" data-h="arranca" ${puedo?'':'disabled'}>¡A la ruleta!</button>`:''}</div>`}
 /* para la portada, sin sala abierta: todo lo de JUEGOS, lo de «Cara a cara» que no esté en la ruleta y lo que tiene página */
 function catalogo(){
  const minimo=j=>{let m=2;try{m=+j.min||2}catch(e){}return m},desde=m=>`Desde ${m} jugadores`,dib=j=>{try{return DIB[j.id]?DIB[j.id]():''}catch(e){return ''}};
  const cc=typeof JuegosCara==='undefined'?[]:JuegosCara,suya=j=>cc.some(c=>(c.mecha?'':'c_')+c.id===j.id)?{u:'cara.html#juego='+j.id.replace(/^c_/,'')}:{id:j.id};/* los que están en «Cara a cara» se juegan allí; el resto, en la sala */
  const l=g=>JUEGOS.filter(j=>grupo(j)===g).map(j=>({n:j.name,q:que(j),m:desde(suya(j).u?Math.max(3,minimo(j)):minimo(j))+' · '+(AFORO[suya(j).u?'ninguno':j.moviles]||''),d:dib(j),...suya(j)})),per=l('persona'),ya=new Set(per.map(x=>x.n));
  cc.forEach(j=>{if(!ya.has(j.nombre))per.push({n:j.nombre,q:j.pasos[0],m:desde(3),d:dibDe((j.mecha?'':'c_')+j.id)+' · '+AFORO.ninguno,u:'cara.html#juego='+j.id})});
  return[{t:'Con el móvil',x:'En la tele, y cada uno responde con el suyo',js:l('movil')},{t:'En persona',x:'Sin móviles, delante de la tele',js:per},{t:'Para otros momentos',x:'Cada uno en su página',js:APARTE.map(([u,n,q,m,i])=>({u,n,q,m,d:dibDe(i)}))}].filter(g=>g.js.length)}
 return{cabe,entra,aforo,AFORO,panel,catalogo,mezcla,cambia,recordados,recuerda,motivo,GRUPOS,APARTE}
})();
