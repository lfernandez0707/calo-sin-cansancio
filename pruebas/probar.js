/* Una ronda de prueba de cada juego, sin móviles: la partida queda igual que antes, se salga como se salga.
   Se ejecuta dentro de la tele (node pruebas/ejecutar.mjs pruebas) y devuelve [[bien, texto]…] */
(async()=>{
 const l=[],di=(ok,t)=>l.push([!!ok,t]),pausa=ms=>new Promise(r=>setTimeout(r,ms));S.muted=true;red.fin();window.DICE=[];red={vivo:()=>true,decir(o){DICE.push(JSON.parse(JSON.stringify(o)));if(DICE.length>40)DICE.shift()}};
 const ID=i=>'abcdef012345678'+i.toString(16);['Ana','Berto','Carla','Dani','Elsa','Fran'].forEach((n,i)=>oir({t:'hola',id:ID(i),n}));
 const vivos=()=>lista().forEach(p=>p.visto=Date.now()+6e5),cap=()=>capitan();
 /* sin lo que cambia siempre, y con las claves en orden */
 const orden=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(orden):Object.fromEntries(Object.keys(x).sort().map(k=>[k,orden(x[k])])):x;
 const foto=()=>{const g=JSON.parse(JSON.stringify(G));['v','k','probado','vez','prt','rf'].forEach(k=>delete g[k]);if(!g.prueba)delete g.prueba;Object.values(g.j).forEach(p=>delete p.visto);return JSON.stringify(orden(g))};
 const cartel=(id,hechos)=>{vivos();G.juego=id;G.hechos=hechos||['time','cerca',id];G.ronda=0;G.cambios=0;G.d={};G.resp={};G.it=null;G.k=azar(4);G.hasta=0;fase('cartel')};
 /* una partida a medias: turrones, rachas y papeles ya repartidos */
 const prepara=()=>{limpiar();lista().forEach((p,i)=>{p.s=7+i*3;p.racha=i%3;p.mx=2+i%3;p.gan=i%2;p.sub=1});['bicho','prota','juez','rosco'].forEach((r,k)=>lista().forEach((p,i)=>G.rep[r][p.id]=(i+k)%2+1));G.ult={prota:ID(1),juez:ID(2)};G.ant=Object.fromEntries(lista().map((p,i)=>[p.id,{s:p.s,i,p:i+1}]))};
 /* avanza sin móviles hasta la solución, con una respuesta cualquiera de cada uno cuando se puede */
 const RES={time:i=>({lat:i*9,lon:i*9,y:1950+i}),cerca:i=>i*30,reto:i=>['a'+i,'b'],quien:i=>ID(i%2),amigo:i=>'x'+i%2,porc:i=>i*10,linea:()=>'0123',trola:i=>i%2?'verdad':'trola'};
 async function juega(id){for(let n=0;n<160&&G.prueba&&G.fase!=='reveal';n++){vivos();
   if(RES[id]&&['jugar','votar'].includes(G.fase))lista().forEach((p,i)=>responder(p,RES[id](i)));if(id==='todo'&&G.fase==='jugar')lista().forEach(p=>responder(p,G.d.ops.map((_,i)=>i?0:5)));
   const d=G.d,di0=(M,i,o)=>{if(G.j[i])M.oye(G.j[i],{k:G.k,...o})};
   if(id==='bomba'){di0(Bomba,d.lleva,{v:d.v,a:'boom'});di0(Bomba,d.lleva,{v:G.d.v,a:'quien',q:d.lleva});if(unMovil())Bomba.avanza(true)}
   else if(id==='rosco'&&G.fase==='juicio')di0(Rosco,d.juez,{n:d.n,a:d.est==='listos'?'ya':d.est==='fin'?'paga':'o'});
   else if(id==='letras'){if(G.d.pul){const q=G.d.ba.flatMap(b=>b.ids).find(i=>G.j[i]&&!G.d.fu.includes(i));if(G.d.paso[0]==='c'&&q)Letras.oye(G.j[q],{k:G.k,n:G.d.paso,a:'pulsa'});if(G.d.paso[0]==='v')Letras.oye(G.j[G.d.jz]||{},{k:G.k,n:G.d.paso,a:'si'})}else{di0(Letras,d.tu,{n:d.paso,a:'resuelve'});di0(Letras,d.tu,{n:G.d.paso,a:'dice',v:G.let.f})}}
   else pasarYa();if(id==='trola'&&G.d.paso==='abre')Trola.oye(G.j[G.d.prota],{a:'fin',v:'verdad'});await pausa(60)}
  return G.fase}
 const salidas={'dejarla':()=>Probar.fin(),'desde el móvil':()=>oir({t:'prueba',a:'deja',id:cap(),k:G.k}),'saltar la ronda':()=>saltar('ronda'),'hasta el final':async id=>{const f=await juega(id);if(f!=='reveal')return'no llega a la solución: '+f+' '+(G.d.paso||G.d.est||'');
   if(!lista().every((p,i)=>p.s===7+i*3))return'ha sumado turrones';if(textoSeguir()!=='Volver a las reglas')return'el botón dice '+textoSeguir();seguir()}};
 const equipos0=[0,2,1];
 for(const eq of equipos0){G.fase='sala';if(eq!==1){Equipos.solos();G.sin=[]}ajustar('eq',eq);if(eq===1){/* cada móvil con alguien más */vivos();lista().map(p=>p.id).forEach((id,i)=>{const x='@'+(i+1);Equipos.apunta([{i:x,n:'P'+i,f:x}]);Equipos.mover([x],id)});di(G.cfg.eq===1&&lista().every(p=>p.g.length===2&&p.m.length===2),'equipos de dos con un móvil')}
  const mal=[];let n=0;
  for(const j of JUEGOS)for(const [t,sale] of Object.entries(salidas)){
   if(eq&&t!=='hasta el final')continue;prepara();cartel(j.id);if(faltan())continue;n++;const a=foto();Probar.empieza();
   if(!G.prueba||G.fase==='cartel'){mal.push(j.id+' no empieza');continue}if(G.final)mal.push(j.id+' con turrones dobles');
   let e='';try{e=await sale(j.id)||''}catch(x){e=x.message}const b=foto();if(e||G.fase!=='cartel'||a!==b||G.prueba){let i=0;while(a[i]===b[i]&&i<a.length)i++;mal.push(`${j.id} (${t}) ${e||G.fase} ${a===b?'':a.slice(i-30,i+50)+' ≠ '+b.slice(i-30,i+50)}`);if(G.prueba)Probar.fin()}}
  di(!mal.length&&n>15,`${['cada uno con su móvil','en equipos','equipos de varios jugadores (forma antigua)'][eq]}: ${n} pruebas dejan la partida como estaba${mal.length?'\n     '+mal.join('\n     '):''}`)}
 G.fase='sala';ajustar('eq',0);Equipos.solos();G.sin=[];
 /* botones, y lo que viaja al móvil */
 prepara();cartel('cerca');const u=()=>DICE.at(-1);di(u().prueba===2&&document.querySelector('[data-pr=va]').textContent==='Probar','el cartel ofrece «Probar» en la tele y en el móvil');
 oir({t:'prueba',a:'va',id:ID(3),k:G.k});di(!G.prueba,'solo quien lleva el mando puede empezarla');
 oir({t:'prueba',a:'va',id:cap(),k:G.k});di(G.prueba&&u().prueba===1&&!JSON.stringify(u()).includes('"g":')&&$('prueba')&&!$('prueba').hidden,'desde el móvil empieza, con su sello, y la copia no viaja');
 const q0=G.d.q;$('prueba').querySelector('button').click();di(G.fase==='cartel'&&u().prueba===3&&document.querySelector('[data-pr=va]').textContent==='Probar otra vez'&&$('prueba').hidden,'al dejarla sale «Probar otra vez» y se quita el sello');
 seguir();di(G.fase==='jugar'&&G.ronda===1&&!G.prueba&&G.d.q!==q0,'«¡A jugar!» empieza la primera ronda de verdad, con otra pregunta');
 prepara();cartel('cerca',['cerca']);di(document.querySelector('[data-pr=va]').textContent==='Probar','en otra partida vuelve a decir «Probar»');
 /* la última ronda de la noche, y saltar el juego entero */
 prepara();G.cfg.juegos=['time','cerca'];cartel('cerca',['time','cerca']);Probar.empieza();di(!G.final,'probar el último juego no anuncia turrones dobles');Probar.fin();G.cfg.juegos=JUEGOS.map(j=>j.id);
 prepara();cartel('cerca');Probar.empieza();saltar('juego');di(G.fase==='ruleta'&&!G.prueba,'saltar el juego entero desde la prueba lo salta de verdad');
 /* gente que entra, sale y cambia de móvil a media prueba */
 prepara();cartel('bicho');Probar.empieza();const n0=G.orden.length;oir({t:'hola',id:ID(9),n:'Gema'});vivos();const v=ID(4);G.j[v].visto=0;oir({t:'hola',id:ID(10),n:'Elsa'});quitar(ID(5));vivos();const s4=7+4*3,r4=G.prueba.g.rep.bicho[ID(10)];Probar.fin();
 di(G.orden.length===n0&&G.j[ID(9)]&&G.j[ID(9)].s===7&&!G.j[ID(5)],'quien entra se queda, con los turrones del último, y quien sale no vuelve');di(!G.j[v]&&G.j[ID(10)].s===s4&&G.j[ID(10)].racha===1&&r4===G.rep.bicho[ID(10)]&&!JSON.stringify(G.rep).includes(v)&&!JSON.stringify(G.ant).includes(v),'quien cambia de móvil conserva turrones, racha y papeles');
 di(G.rep.bicho[ID(9)]>=1,'quien entra no debe turnos atrasados');
 return l})()
