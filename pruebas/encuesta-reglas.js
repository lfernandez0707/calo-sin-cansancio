/* La encuesta sin móviles ni red: banco, agrupar, bandos, robo, pasar, quitar y secretos. Lo lanza
   node pruebas/ejecutar.mjs encuestas . Se evalúa dentro de la página de la tele y devuelve una lista de [bien, texto]. */
(()=>{
 const o=[],ok=(c,t)=>o.push([!!c,t]),E=Encuesta,K=E.clave;S.muted=true;red.fin();
 /* todo lo que sale hacia los móviles se mira: nada oculto ni de quién es */
 const fugas=new Set();let miradas=0,marcas=false;
 red={vivo:()=>true,decir(m){const s=JSON.stringify(m);if(m.t!=='e'||m.juego!=='encuesta'||m.fase!=='votar')return;miradas++;
  G.enc.pan.P.filter(x=>!x.vis).forEach(x=>{if(s.includes('"'+x.tx+'"'))fugas.add('sale oculta «'+x.tx+'»')});if(marcas&&/zzz/i.test(s))fugas.add('sale una respuesta suelta antes del final');if('otras' in m.d)fugas.add('otras')}};

 /* ---- banco ---- */
 const B=E.BANCO,mal=[];B.forEach(x=>{const v=new Map();if(x.r.length<8)mal.push(x.q+': solo '+x.r.length);x.r.forEach((a,i)=>a.forEach(t=>{const k=K(t);if(!k||t.trim()!==t||t.length>42)mal.push(x.q+': «'+t+'»');if(v.has(k)&&v.get(k)!==i)mal.push(x.q+': choca «'+t+'»');v.set(k,i)}));
  x.r.forEach((a,i)=>a.forEach(t=>{const j=E.busca(t,x.r.map(r=>({ks:r.map(K)})));if(j!==i)mal.push(x.q+': «'+t+'» cae en «'+x.r[j]+'»')}));if(!/^Di /.test(x.q)||x.q.length>75)mal.push(x.q)});
 ok(B.length>=80&&!mal.length,B.length+' preguntas con 8 respuestas o más y sin choques'+(mal.length?': '+mal.join(' | '):''));ok(new Set(B.map(x=>K(x.q))).size===B.length,'ninguna pregunta repetida');

 /* ---- comparar y agrupar ---- */
 for(const [a,b] of[['El Turrón','turrones'],['las luces','luz'],['dulce','DULCES'],['una noche','noches'],['Pan!','panes'],['pez','peces'],['las llaves','llave'],['cartón de leche','carton leche']])ok(K(a)===K(b),`«${a}» = «${b}»`);
 for(const [a,b] of[['pan','pavo'],['casa','caza'],['gato','pato']])ok(K(a)!==K(b),`«${a}» ≠ «${b}»`);
 const X={q:'Di algo',r:[['gambas','langostinos'],['turrón'],['pan'],['queso'],['jamón'],['vino'],['agua'],['sopa']]};
 let p=E.agrupa(X,['Gambas','los langostinos','turron','Turrones','turron','el pavo','Pavos','Una rareza','—','','langostnos','vino tinto']);
 ok(p.P.length===6&&p.P[0].n===3&&p.P[1].n===3&&p.P.some(x=>x.tx==='Pavo'&&x.n===2)&&p.P.some(x=>x.tx==='Vino'&&x.n===1)&&p.P.filter(x=>!x.n).length===2,'agrupa plurales, tildes, erratas y otras formas, y rellena con la casa: '+p.P.map(x=>x.tx+' '+x.n).join(', '));
 ok(p.otras.length===1&&p.otras[0].tx==='Rareza','lo que solo dice una persona se guarda para el final');
 ok(!JSON.stringify(E.agrupa(X,[])).includes('"n":1')&&E.agrupa(X,[]).P.length===6,'sin respuestas, el panel sale entero de la casa');
 const P=[{ks:[K('arroz con leche')]},{ks:[K('pan')]},{ks:[K('patatas fritas')]}];ok(E.busca('patatas',P)===2&&E.busca('Arroz',P)===0&&E.busca('panel',P)===-1&&E.busca('fuet',P)===-1,'un intento vale si es casi lo mismo, y no si no');

 const L=v=>['pan','arroz','patatas'].map((x,i)=>({ks:[K(x)],vis:v&&!i?1:0}));ok(E.busca('pan patatas arroz',L())===0&&E.busca('pan patatas arroz',L(1))===0&&E.busca('patatas',L(1))===2&&E.busca('un arroz',L(1))===1,'escribir una lista solo vale por su primera palabra');
 ok(E.busca('dar',[{ks:[K('dar las buenas noches')]}])===-1&&E.busca('mirar',[{ks:[K('mirar por la ventana')]}])===-1,'un verbo suelto no destapa nada');

 /* ---- partidas ---- */
 let tres=0;/* las partidas de arriba, con sus rondas (una por bando); lo demás lleva guion de tres */
 const nueva=(n,eq,dur)=>{G=nuevaPartida();G.cfg.eq=eq;G.cfg.dur=dur||'normal';if(tres)G.cfg.rondas=3;
  for(let i=0;i<n;i++)oir({t:'hola',id:'b'+i,n:'N'+i});/* los equipos, después: cada «hola» vuelve a asentarlos */
  G.cfg.eq=eq;for(let i=0;i<n;i++){const p=G.j['b'+i];p.e=eq>1?i%eq:0;if(eq===1){p.m=['p','q'].map((x,j)=>({i:'@'+(i*2+j+1),n:x+i,f:'@1'}));p.listo=true}}
  G.hechos=['encuesta'];G.juego='encuesta';G.ronda=0;G.fase='cartel';emitir()};
 const quieta=()=>{clearTimeout(cierre);cierre=0},escribe=f=>{lista().forEach((p,i)=>responder(p,G.d.qs.map((_,q)=>f?f(i,q):'zzz'+i)));quieta();cerrar()};
 const tapada=()=>G.enc.pan.P.find(x=>!x.vis),di=(v,id,n)=>oir({t:'enc',id:id||G.d.va,k:G.k,n:n===undefined?G.d.turno:n,v}),falla=()=>di('qwxk'+G.d.turno+'bcd'),acaba=()=>{if(G.d.paso==='robo')cerrar();if(G.d.paso==='fin')cerrar()};
 marcas=true;
 for(const [n,eq,dur] of[[3,0,'normal'],[4,0,'corta'],[5,0,'larga'],[7,0,'normal'],[16,0,'normal'],[4,2,'normal'],[9,3,'normal'],[8,4,'larga'],[2,1,'normal'],[3,1,'normal'],[8,1,'normal']]){
  nueva(n,eq,dur);let m=[];const emp={},r=rondas(),qs=new Set();
  for(let i=1;i<=r;i++){ronda();const lote=i===1||i===4;if((G.fase==='jugar')!==lote)m.push('ronda '+i+' en '+G.fase);if(lote){if(G.d.qs.length!==Math.min(3,r-i+1))m.push('preguntas');escribe()}
   if(G.fase!=='votar'||G.d.paso!=='panel'||Object.keys(G.resp).length)m.push('sin panel');qs.add(G.d.q);emp[G.d.bn.id]=(emp[G.d.bn.id]||0)+1;
   if(!eq&&Math.abs(2*G.d.bn.ids.length-n)>1)m.push('bandos '+G.d.bn.ids.length);const van=[],band=G.d.bn.ids.slice();
   for(let t=0;t<30&&G.d.paso==='panel';t++){van.push(G.d.va);if(!band.includes(G.d.va))m.push('turno de otro bando');t%2?falla():di(tapada().tx)}
   if(new Set(van).size<Math.min(band.length,van.length))m.push('repite turno');if(G.d.paso!=='robo'||G.d.f!==3||G.d.ac!==3)m.push('fin de panel '+G.d.paso+G.d.f+G.d.ac);
   const otros=lista().filter(p=>!band.includes(p.id));responder(G.j[band[0]],'pan');if(G.resp[band[0]])m.push('el bando se roba solo');
   otros.forEach((p,i)=>responder(p,i?'qwxk':tapada().tx));quieta();cerrar();if(G.d.paso!=='fin')m.push('no remata');cerrar();
   if(G.fase!=='reveal')m.push('no revela');const x=G.final?2:1;if(band.some(i=>G.d.pts[i]!==3*x)||G.d.pts[otros[0].id]!==3*x||otros.slice(1).some(p=>G.d.pts[p.id]))m.push('turrones '+JSON.stringify(G.d.pts));
   if(!G.d.ab.every(Boolean)||G.d.otras.length!==n)m.push('final '+G.d.otras.length)}
  const v=Object.values(emp),q=eq===1?n:eq||2;if(qs.size!==r||v.length!==Math.min(r,q)||Math.max(...v)-(v.length<q?0:Math.min(...v))>1)m.push('quién empieza '+JSON.stringify(emp));
  ok(!m.length,`${n} jugadores, equipos ${eq}, ${dur}: ${r} rondas, turnos, robo y turrones${m.length?': '+[...new Set(m)].join(' | '):''}`)}
 ok(!fugas.size&&miradas>300,`nada oculto en ${miradas} mensajes a los móviles${fugas.size?': '+[...fugas].join(', '):''}`);marcas=false;

 /* no queda rastro de quién contestó qué */
 nueva(4,0);ronda();escribe(i=>'zzz'+'abcd'[i]);const t=JSON.stringify(G);ok(!lista().some((p,i)=>new RegExp('"'+p.id+'":[^,]*zzz').test(t))&&!Object.keys(G.resp).length,'al cerrar se olvida quién ha escrito qué, también en lo guardado');
 /* panel completo: tope de 5 y sin robo */
 nueva(4,0);ronda();escribe();while(G.d.paso==='panel')di(tapada().tx);ok(G.d.paso==='fin'&&G.d.ac===6,'panel completo: no hay robo');const band=G.d.bn.ids.slice();cerrar();ok(band.every(i=>G.d.pts[i]===5)&&Object.keys(G.d.pts).length===band.length,'y como mucho 5 turrones');
 /* repetida, mensaje de otro turno, de otra persona y dos veces */
 nueva(4,0);ronda();escribe();const a=tapada().tx,v1=G.d.va,n1=G.d.turno;di(a);di(a,v1,n1);ok(G.d.ac===1&&G.d.f===0&&G.d.turno===n1+1,'el mismo intento repetido por la red cuenta una vez');
 const va=G.d.va;di(a);ok(G.d.f===0&&G.d.va===va&&G.d.ult.rep,'lo ya destapado no es un fallo');const fuera=lista().find(p=>!G.d.bn.ids.includes(p.id)).id;di(tapada().tx,fuera);ok(G.d.ac===1,'no vale el intento de quien no tiene el turno');
 falla();const mala=G.d.mal[0];di(mala);ok(G.d.f===1,'repetir un fallo no cuenta otra vez');
 /* dos toques seguidos en «Pasar turno» */
 nueva(4,0);ronda();escribe();seguir();ok(G.d.f===0,'«Pasar turno» no cuenta si el turno acaba de cambiar');G.hasta-=2000;seguir();seguir();ok(G.d.f===1,'y dos toques seguidos son un solo fallo');
 /* pasar en cada paso y no se queda parado nunca */
 tres=1;nueva(4,0);let pasos=[];for(let i=0;i<40&&G.ronda<3||G.fase!=='reveal'&&i<40;i++){pasos.push(G.fase+(G.d.paso||''));if(!loQueSigue())break;pasarYa()}ok(G.ronda===3&&G.fase==='reveal'&&pasos.includes('votarfin'),'pasando siempre se llega al final: '+[...new Set(pasos)].join(', '));
 /* saltar la ronda escribiendo y en el panel */
 nueva(4,0);ronda();saltar('ronda');ok(G.ronda===2&&G.d.paso==='escribe'&&G.d.qs.length===2,'saltar al escribir: se vuelve a preguntar');escribe();const q2=G.d.q;saltar('ronda');ok(G.ronda===3&&G.d.paso==='panel'&&G.d.q!==q2,'saltar en el panel: sale la siguiente pregunta');saltar('juego');ok(G.fase!=='votar','y se puede saltar el juego');
 /* cambiar preguntas, revancha */
 nueva(4,0);ronda();const c1=G.d.qs.join();otra();ok(G.ronda===1&&G.d.paso==='escribe'&&G.d.qs.join()!==c1,'cambiar las preguntas');escribe();G.juego='encuesta';G.ronda=0;G.hechos=['encuesta'];ronda();ok(G.d.paso==='escribe'&&G.d.qs.length===3,'otra partida empieza de cero');
 /* quitar y perder la conexión */
 nueva(6,0);ronda();escribe();let q=G.d.va,f=G.d.f;quitar(q);ok(G.d.paso==='panel'&&G.d.va!==q&&G.d.bn.ids.includes(G.d.va)&&G.d.f===f&&G.ronda===1,'quitar a quien tiene el turno: sigue otra persona de su bando');
 q=G.d.va;G.j[q].visto=0;cerrar();ok(G.d.va!==q&&G.d.f===f,'si se cae su móvil, no cuenta como fallo');G.d.bn.ids.forEach(i=>G.j[i].visto=0);cerrar();ok(G.d.paso==='robo','si se cae el bando entero, hay robo');
 nueva(4,0);ronda();escribe();G.d.bn.ids.forEach(i=>G.j[i].visto=Date.now());lista().filter(p=>!G.d.bn.ids.includes(p.id)).forEach(p=>p.visto=0);for(let i=0;i<3;i++)falla();ok(G.d.paso==='fin','si no queda nadie para robar, se acaba');cerrar();ok(!Object.keys(G.d.pts).length&&G.fase==='reveal','y sin aciertos no hay turrones');
 /* cambio de identificador (otro navegador) */
 nueva(4,0);ronda();escribe();q=G.d.va;cambiarId(q,'otro');ok(G.d.va==='otro'&&G.d.bn.ids.includes('otro')&&!JSON.stringify(G).includes('"'+q+'"'),'quien vuelve desde otro navegador conserva el turno');
 /* juntar a mano */
 nueva(4,0);ronda();escribe((i,q)=>i<2?'zzzuno':'zzzdos'+(i>2?' tres cuatro':''));while(G.d.paso==='panel')falla();acaba();const cap=capitan(),pts=JSON.stringify(G.d.pts),antes=G.d.ab.length,x=G.d.ab[0].tx,y=G.d.otras[0].tx,n0=G.d.ab[0].n;
 oir({t:'enc',a:'junta',id:lista().find(p=>p.id!==cap).id,k:G.k,x,y});ok(G.d.ab[0].n===n0,'solo junta quien lleva el mando');oir({t:'enc',a:'junta',id:cap,k:G.k,x,y});oir({t:'enc',a:'junta',id:cap,k:G.k,x,y});
 ok(G.d.ab[0].n===n0+1&&!G.d.otras.some(o=>o.tx===y)&&G.d.ab.length===antes&&JSON.stringify(G.d.pts)===pts,'juntar suma los votos una sola vez y no cambia los turrones');
 /* un móvil por equipo: una respuesta por persona */
 nueva(2,1);ronda();escribe(()=>'turrones, pan; Turrón');ok(G.fase==='votar'&&!/,|;/.test(G.enc.pan.P.map(x=>x.tx).join('')),'con un móvil por equipo se separan las respuestas por comas');
 /* basura */
 nueva(3,0);ronda();for(const v of[null,5,'x',[],['','','' ],{a:1},[null]])responder(G.j.b0,v);ok(!Object.keys(G.resp).length,'la tele no admite respuestas vacías ni raras');responder(G.j.b0,['<img src=x onerror=alert(1)>','a','b']);quieta();cerrar();while(G.d.paso==='panel')falla();acaba();ok(!document.querySelector('#app .enk img[src=x]'),'lo escrito se enseña como texto');
 G.fase='sala';return o})()
