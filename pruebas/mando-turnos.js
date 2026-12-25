/* El mando: turnos, respuestas y turrones, en todos los juegos. MODO1: 0, sueltos; 2, por equipos; 1, un móvil por equipo.
   Se ejecuta dentro de la tele (node pruebas/ejecutar.mjs mandos-turnos 0) y devuelve [[bien, texto]…] */
(async()=>{
 const l=[],di=(ok,t)=>l.push([!!ok,t]),pausa=ms=>new Promise(r=>setTimeout(r,ms)),eq=window.MODO1||0;S.muted=true;red.fin();red={vivo:()=>true,decir(){}};
 const errores=[],ce=console.error;console.error=(...a)=>{errores.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,300))};addEventListener('error',e=>errores.push(e.message));
 const ID=i=>'abcdef012345678'+i.toString(16);['Ana','Berto','Carla','Dani','Elsa','Fran'].forEach((n,i)=>oir({t:'hola',id:ID(i),n}));
 const vivos=()=>lista().forEach(p=>p.visto=Date.now()+6e5),M=(k,...r)=>{if(!Mando.abierto())Mando.abre();Mando.haz[k](...r)};
 G.cfg.juegos=JUEGOS.map(j=>j.id);ajustar('eq',eq);if(eq===1)lista().forEach((p,i)=>oir({t:'equipo',id:p.id,n:'Eq'+i,listo:1,cp:'@'+(2*i+1),m:[1,2].map(k=>({i:'@'+(2*i+k),n:'P'+i+k,f:'@'+(2*i+k)}))}));
 const cartel=(id,ult)=>{if(G.pausa)Mando.sigue();limpiar();lista().forEach((p,i)=>{p.s=7+i*3;p.racha=i%3;p.mx=2+i%3;p.gan=i%2});vivos();G.juego=id;G.hechos=ult?[...Array(DURACION[G.cfg.dur].j-1).fill('time'),id]:['time',id];G.k=azar(4);fase('cartel')};
 const RES={time:i=>({lat:i*9,lon:i*9,y:1950+i}),cerca:i=>i*30,reto:i=>['a'+i,'b'+i%2,'c'].slice(0,1+i%3),quien:i=>ID(i%2),porc:i=>i*10,linea:i=>['0123','1023','3210'][i%3],trola:i=>i%2?'verdad':'trola',pesa:i=>i%2,crono:i=>({ms:9000+i*150}),cuela:i=>({t:'una trola numero '+i,i:'a'+i}),precio:i=>i*10};
 const responde=()=>{const d=G.d,g=G.juego;if(!['jugar','votar'].includes(G.fase))return;lista().forEach((p,i)=>{try{
   if(g==='todo')responder(p,d.ops.map((_,n)=>n?(n===1&&i%2?20:0):i===2?0:50));else if(g==='dibujo'&&G.fase==='votar')G.resp[p.id]=d.lam[(i+1)%d.lam.length];else if(g==='dibujo')G.resp[p.id]={x:1};else if(g==='cuela'&&G.fase==='votar')responder(p,G.cue.ops[(i+2)%G.cue.ops.length].k);
   else if(g==='bicho'&&G.fase==='votar')responder(p,d.orden[(d.orden.indexOf(p.id)+1)%d.orden.length]);else if(g==='maletin'&&p.id!==d.mira&&p.id!==d.decide)responder(p,i%2?'mira':'decide');else if(g==='maletin')G.resp[d.decide]={o:i%2?'mio':'cambio',ya:0};
   else if(g==='rosco'&&G.fase==='jugar')responder(p,''+i%2);else if(g==='subasta')responder(p,G.fase==='votar'?i%2?'si':'no':i===1?{p:d.rt.mn}:'paso');
   else if(g==='busca')Busca.recibe&&responder(p,1);else if(RES[g])responder(p,RES[g](i))}catch(e){}})};
 /* PARTE: 1 o 2, la mitad de los juegos; 0, todos */const LJ=JUEGOS.filter((_,i)=>!window.PARTE||i%2===PARTE-1),t00=Date.now();
 const mal=[],no=(j,t)=>{if(mal.length<25)mal.push(j+': '+t)},base=(p,i)=>7+i*3;let nT=0,nR=0,con=new Set();
 const firma=()=>JSON.stringify(Mando.turnos().map(x=>[x.k,x.va]));
 /* ---- turnos: en cada momento de la ronda se da el turno a cada una de las opciones ---- */
 const turnos1=async j=>{cartel(j.id);if(faltan())return;ronda();if(G.fase==='elegir')sortear(),plantear();const vistas=new Set();
  for(let n=0;n<40&&G.fase!=='reveal'&&!['tabla','podio','suspense'].includes(G.fase);n++){vivos();const T=Mando.turnos(),f=G.fase+(G.d.paso||'').toString().slice(0,1)+(G.d.sub||'')+(G.d.est||'');
   if(!vistas.has(f))for(const x of T)for(const [i] of x.l.slice(0,3)){if(i===x.va)continue;vistas.add(f);const s0=firma();M('tu',x.k+':'+i);nT++;con.add(j.id);if(G.pausa){no(j.id,`${f}: no deja dar ${x.k}`);Mando.sigue();continue}
     const y=Mando.turnos().find(y=>y.k===x.k);if(G.fase!=='elegir'&&(!y||y.va!==i))no(j.id,`${f}: ${x.k} no pasa a ${i}: ${y&&y.va}`);if(G.hasta&&quedan()<1)no(j.id,f+': sin tiempo al dar el turno');
     Mando.abre();Mando.haz.deshace();Mando.sigue();if(firma()!==s0)no(j.id,`${f}: deshacer no devuelve ${x.k}: ${s0} → ${firma()}`)}
   for(const [i,x] of Mando.extras().entries()){const g=JSON.stringify(G.d);M('mas',''+i);if(G.pausa){no(j.id,f+': falla '+x.t);Mando.sigue()}Mando.abre();Mando.haz.deshace();Mando.sigue()}
   const a=firma();responde();clearTimeout(cierre);cierre=0;if(G.fase!=='elegir'&&['letras','encuesta','rosco'].includes(j.id)){const x=Mando.turnos()[0];if(x&&x.l.length>1&&!vistas.has('ant')){vistas.add('ant');latido();const v0=firma();M('sig',x.k);latido();if(firma()===v0)no(j.id,'el siguiente no cambia');else{M('atras');if(G.pausa||firma()!==v0)no(j.id,'volver al turno anterior: '+v0+' → '+firma());if(G.pausa)Mando.sigue()}}}
   if(G.fase==='elegir'){sortear();plantear();continue}pasarYa();if(j.id==='trola'&&G.d.paso==='abre'&&G.fase==='votar')Trola.oye(G.j[G.d.prota],{a:'fin',v:'verdad'});await pausa(15)}};
 /* ---- respuestas: anular, dar por válida, y volver atrás; en cada caso el marcador es exactamente lo de antes más lo que dice la ronda ---- */
 const resp1=async(j,ult)=>{cartel(j.id,ult);if(faltan())return;if(ult)G.ronda=rondas()-1;ronda();if(G.fase==='elegir')sortear(),plantear();if(ult&&!G.final)no(j.id,'no es la última');
  for(let n=0;n<160&&G.fase!=='reveal';n++){vivos();responde();clearTimeout(cierre);cierre=0;if(j.id==='bomba'){Bomba.cobra(eq===1?'@1':ID(0));}else if(j.id==='letras'){Letras.oye(G.j[G.d.tu]||{},{n:G.d.paso,a:'resuelve'});Letras.oye(G.j[G.d.tu]||{},{n:G.d.paso,a:'dice',v:G.let.f})}else if(j.id==='rosco'&&G.fase==='juicio'){const d=G.d;if(d.est==='listos')Rosco.avanza();Rosco.oye(G.j[d.juez],{k:G.k,n:G.d.n,a:d.est==='fin'?'paga':d.i%3?'o':'x'})}
   else if(j.id.startsWith('c_')&&G.fase==='juicio'){const o=G.d.ops[0].k;o.startsWith('u:')?JUEGOS&&Cara.acaba('u',[o.slice(2)]):Cara.acaba(o)}
   else pasarYa();if(j.id==='trola'&&G.d.paso==='abre'&&G.fase==='votar')Trola.oye(G.j[G.d.prota],{a:'fin',v:'verdad'});await pausa(15)}
  if(G.fase!=='reveal'){no(j.id,'no llega al resultado '+G.fase);return}clearTimeout(tPaso);
  const cuadra=t=>{const x=lista().map((p,i)=>[p.n,p.s-base(p,i),G.d.pts[p.id]||0]).filter(a=>a[1]!==a[2]);if(x.length&&!(j.id==='todo'&&!G.d.fin))no(j.id,(ult?'última, ':'')+t+': marcador '+JSON.stringify(x));lista().forEach((p,i)=>{if((p.gan||0)>i%2+1)no(j.id,t+': gana dos veces')})};
  cuadra('al cobrar');const p0=JSON.stringify(lista().map(p=>G.d.pts[p.id]||0)),q0=j.id==='todo'?JSON.stringify(G.todo.mon):'',h0=j.id==='todo'?G.todo.hechas:0;nR++;Mando.abre('resp');
  for(const p of lista().slice(0,4)){
   Mando.haz.anu(p.id);cuadra('anular a '+p.n);if(G.d.pts[p.id]&&!['busca','subasta','rosco','bicho','trola','cuela'].includes(j.id))no(j.id,'anulada y cobra '+G.d.pts[p.id]);Mando.haz.anu(p.id);cuadra('no anular');
   if(JSON.stringify(lista().map(p=>G.d.pts[p.id]||0))!==p0)no(j.id,(ult?'última, ':'')+'quitar la anulación no vuelve a lo de antes: '+p0+' → '+JSON.stringify(lista().map(p=>G.d.pts[p.id]||0)));
   Mando.haz.val(p.id);cuadra('dar por válida');Mando.haz.val(p.id);if(JSON.stringify(lista().map(p=>G.d.pts[p.id]||0))!==p0)no(j.id,'quitar la validez no vuelve a lo de antes')}
  Mando.haz.pt('1:'+lista()[1].id);Mando.haz.anu(lista()[0].id);Mando.haz.anu(lista()[0].id);if(lista()[1].s-(G.d.pts[lista()[1].id]||0)-base(0,1)!==1)no(j.id,'el turrón dado a mano se pierde al recalcular');Mando.haz.deshace();Mando.haz.deshace();Mando.haz.deshace();cuadra('deshacer todo');
  if(q0&&(JSON.stringify(G.todo.mon)!==q0||G.todo.hechas!==h0))no(j.id,'las monedas no vuelven '+q0+JSON.stringify(G.todo.mon));Mando.sigue()};
 for(const j of LJ)try{await turnos1(j)}catch(e){no(j.id,'turnos: '+(e.stack||e).toString().slice(0,250))}
 di(!mal.length,`turnos y papeles: ${nT} cambios en ${con.size} juegos (${[...con].join(' ')})${mal.length?'\n     '+mal.join('\n     '):''}`);mal.length=0;
 for(const j of LJ)for(const u of[0,1])try{await resp1(j,u)}catch(e){no(j.id,'respuestas: '+(e.stack||e).toString().slice(0,250))}
 di(!mal.length&&nR>(window.PARTE?15:30),`respuestas y turrones: ${nR} resultados corregidos sin cobrar dos veces${mal.length?'\n     '+mal.join('\n     '):''}`);
 /* anular mientras se contesta: se quita al cerrar, aunque el móvil vuelva a mandarla */
 cartel('cerca');ronda();responde();clearTimeout(cierre);cierre=0;Mando.abre('resp');Mando.haz.anu(ID(1));const dentro1=G.resp[ID(1)]!==undefined;Mando.sigue();responder(G.j[ID(1)],G.it.a);clearTimeout(cierre);cierre=0;cerrar();clearTimeout(tPaso);di(dentro1&&!(ID(1) in G.d.res)&&!(G.d.pts[ID(1)]),'anulada a media ronda: no puntúa aunque el móvil insista');
 revelar();Mando.abre('resp');di(document.querySelector(`#mando [data-md="anu:${ID(1)}"]`).textContent==='No anular','y al ver el resultado sale como anulada');Mando.haz.anu(ID(1));di(ID(1) in G.d.res&&G.d.pts[ID(1)]>0,'se puede recuperar');Mando.sigue();
 if(G.pausa)Mando.sigue();G.fase='sala';di(!errores.length,'sin errores sueltos '+errores.slice(0,5).join(' | '));console.error=ce;
 return l})()
