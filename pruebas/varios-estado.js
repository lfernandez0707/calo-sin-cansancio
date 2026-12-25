/* Varios móviles por equipo, sin móviles ni red. Lo lanza  node pruebas/ejecutar.mjs varios-estado . Devuelve [bien, texto] */
(()=>{
 const o=[],ok=(c,t)=>o.push([!!c,t]);S.muted=true;red.fin();let ult=null;red={vivo:()=>true,decir(m){if(m.t==='e')ult=JSON.parse(JSON.stringify(m))}};confetti=()=>{};
 const N=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo','Inés'],ID=i=>(''+i).repeat(16),manda=(i,v)=>oir({t:'r',id:ID(i),k:G.k,v});
 const nueva=(va,gr=[[0,1,2],[3,4,5]])=>{Equipos.olvida();G=nuevaPartida();FAM={};G.cfg.eq=0;G.cfg.va=va;gr.flat().forEach(i=>oir({t:'hola',id:ID(i),n:N[i],f:'@'+(i+1),ses:'s'+i}));gr.forEach(g=>g.length>1&&Equipos.junta([ID(g[0]),...g.slice(1).map(ID)],[],ID(g[0])))};
 const juega1=g=>{G.fase='cartel';G.juego=g;G.hechos=[g];G.ronda=0;lista().forEach(p=>p.s=0);ronda();if(g==='cerca')G.it={q:'¿Cuántos?',a:1000,nv:1};if(g==='porc')G.it={a:50};if(g==='precio'){G.it={a:10,pr:[10]};G.d={...G.d,m:'precio',u:'€'}}G.final=false};
 const eq=i=>lista().find(p=>p.g?p.g.some(m=>m.n===N[i]):p.n===N[i]),fin=()=>{clearTimeout(tPaso);if(G.fase==='suspense')revelar();clearTimeout(tPaso)},acaba=()=>{clearTimeout(cierre);cierre=0;cerrar();fin()},apaga=i=>{(G.j[ID(i)]||G.con[ID(i)]).visto=0};
 const VAL={cerca:k=>1000+k*10,porc:k=>50-k,precio:k=>10-k,linea:k=>k?'0123':G.lin.o,crono:k=>({ms:G.d.obj*10-100*(k+1)}),time:k=>({lat:G.it.lat+k*3,lon:G.it.lon,y:G.it.a-k})};
 try{
  /* uno por equipo: ni rastro */
  nueva(0);juega1('cerca');ok(!G.va&&!('va' in ult)&&!document.querySelector('.vafa'),'con «uno por equipo» no hay nada nuevo en la partida ni en lo que se manda');manda(1,5);ok(!Object.keys(G.resp).length,'y el móvil que acompaña no contesta');manda(0,990);manda(3,900);acaba();ok(G.d.pts[ID(0)]===Reglas.cerca([{id:'a',v:990},{id:'b',v:900}],1000,2,'x',true).a&&!G.d.pts[ID(3)],'los puntos, como siempre: '+JSON.stringify(G.d.pts));
  nueva(1,[[0,1,2],[3]]);juega1('cerca');ok(!G.va&&!('va' in ult),'si un equipo tiene un solo móvil, contesta uno por equipo');
  nueva(1);G.cfg.va=1;juega1('dibujo');ok(!G.va,'en los demás juegos, uno por equipo');
  for(const g of['cerca','porc','precio','linea','crono','time']){
   nueva(1);juega1(g);ok(G.va&&G.va.x===3&&G.va.q.length===6&&ult.va.x===3,g+': contestan tres por equipo');
   manda(0,VAL[g](0));manda(1,VAL[g](1));ok(G.resp[ID(0)]===undefined,g+': no se cierra con dos de tres');manda(2,VAL[g](2));ok(G.resp[ID(0)]!==undefined&&G.resp[ID(3)]===undefined,g+': el equipo entero ya está');
   [3,4,5].forEach((i,k)=>manda(i,VAL[g](k+3)));const k=G.k;acaba();const m=[0,1].map(e=>Math.round([0,1,2].reduce((a,n)=>a+(G.va.p['v'+(e*3+n)]||0),0)/3)*1);
   ok(G.fase==='reveal'&&G.k===k&&(G.d.pts[ID(0)]||0)===m[0]&&(G.d.pts[ID(3)]||0)===m[1]&&Object.keys(G.d.pts).every(i=>G.j[i]),g+': cada equipo cobra la media '+JSON.stringify([G.va.p,G.d.pts]));
   ok(lista().every(p=>p.s===(G.d.pts[p.id]||0)),g+': y es lo que se apunta');ok(document.querySelectorAll('.vame span').length===2&&/Media de 3/.test(document.querySelector('.vame').textContent),g+': la tele enseña la media');
   ok(G.cfg.eq===1&&Object.keys(G.j).length===2&&G.orden.length===2,g+': la partida queda como estaba')}
  /* pesa: tres parejas */
  nueva(1);juega1('pesa');for(let n=0;n<3;n++){const b=G.it.g[n];[0,1,2,3,4,5].forEach(i=>manda(i,i<3?b:1-b));clearTimeout(cierre);cierre=0;cerrar();ok(G.d.paso==='ver'&&G.d.ac.v0===n+1&&!G.d.ac.v3,'pesa: pareja '+(n+1)+' contada por persona');Pesa.vence();fin()}
  ok(G.fase==='reveal'&&G.d.pts[ID(0)]===Math.round((G.va.p.v0+G.va.p.v1+G.va.p.v2)/3)&&G.d.res.v0===3,'pesa: cobra la media al final '+JSON.stringify([G.va.p,G.d.pts]));
  /* se va un móvil */
  nueva(1);juega1('cerca');manda(0,1000);manda(1,1000);apaga(2);Varios.late();ok(G.resp[ID(0)]!==undefined,'a quien se le apaga el móvil no se le espera');[3,4,5].forEach(i=>manda(i,900));acaba();ok(Math.round((G.va.p.v0+G.va.p.v1)/2)===G.d.pts[ID(0)],'y no cuenta como un cero');
  nueva(1);juega1('cerca');manda(0,1000);[3,4,5].forEach(i=>manda(i,900));acaba();ok(G.d.pts[ID(0)]===Math.round(G.va.p.v0/3),'quien está y no contesta sí cuenta');
  /* se apaga el que lleva el equipo: otro lo releva a media pregunta */
  nueva(1);juega1('cerca');manda(0,1000);Object.values(G.con).forEach(c=>c.des=0);oir({t:'lleva',id:ID(1)});manda(1,990);manda(2,980);ok(G.resp[ID(1)]!==undefined&&Object.keys(G.va.r).length===3,'el relevo a media pregunta no pierde ni repite respuestas');[3,4,5].forEach(i=>manda(i,900));acaba();ok(G.d.pts[ID(1)]>0&&!G.d.pts[ID(0)],'y cobra el equipo');
  /* un equipo dormido al plantear que vuelve a media pregunta */
  for(const [q,gr] of [['un equipo de un móvil',[[0,1],[2,3],[4,5]]],['alguien suelto',[[0,1],[2,3],[4]]]]){nueva(1,gr);if(gr[2].length>1)apaga(5);apaga(4);juega1('cerca');const x=G.va&&G.va.q.length;[0,1,2,3].forEach(i=>manda(i,900));G.j[ID(4)].visto=Date.now();Varios.late();emitir();
   ok(x===4&&ult.va.q.some(s=>s.t===ID(4))&&G.resp[ID(4)]===undefined&&juegan().some(p=>G.resp[p.id]===undefined),q+' que vuelve a media pregunta: se le espera y sabe que le toca');manda(4,1000);ok(juegan().every(p=>G.resp[p.id]!==undefined),q+': al contestar, se cierra sin agotar el tiempo');acaba();ok(G.d.pts[ID(4)]>=5,q+': y cobra '+JSON.stringify(G.d.pts))}
  /* turnos */
  nueva(1,[[0,1,2,6],[3,4]]);const v={};for(let n=0;n<4;n++){juega1('cerca');G.va.q.forEach(s=>v[s.n]=(v[s.n]||0)+1)}ok(['Ana','Berto','Carla','Gema'].every(n=>v[n]===2)&&v.Dani===4,'si sobran móviles se turnan: '+JSON.stringify(v));
  /* recarga de la tele a media pregunta */
  nueva(1);juega1('cerca');manda(0,1000);manda(1,990);G={...nuevaPartida(),...JSON.parse(JSON.stringify(G))};manda(2,980);[3,4,5].forEach(i=>manda(i,900));ok(Object.keys(G.resp).length===2,'tras recargar la tele siguen las respuestas');acaba();ok(G.d.pts[ID(0)]>0,'y se cobra');
  /* mando: anular y dar por válida */
  {const p0=JSON.stringify(G.d.pts),s0=G.j[ID(0)].s;Mando.abre('resp');Mando.haz.anu(ID(0));ok(!G.d.pts[ID(0)]&&G.j[ID(0)].s===0&&G.d.pts[ID(3)]>0,'anular quita las respuestas del equipo entero y rehace la cuenta '+JSON.stringify(G.d.pts));Mando.haz.anu(ID(0));ok(JSON.stringify(G.d.pts)===p0&&G.j[ID(0)].s===s0,'no anular la deja como estaba '+JSON.stringify(G.d.pts)+p0);Mando.haz.val(ID(3));ok(G.d.pts[ID(3)]>=3&&G.j[ID(3)].s===G.d.pts[ID(3)],'dar por válida cobra el equipo');Mando.sigue();ok(G.cfg.eq===1&&Object.keys(G.j).length===2,'y la partida queda como estaba')}
  for(const g of Object.keys(VAL)){nueva(1);juega1(g);[0,1,2,3,4,5].forEach(i=>manda(i,VAL[g](i)));acaba();const p0=JSON.stringify(G.d.pts);Mando.abre('resp');Mando.haz.anu(ID(0));const q=G.d.pts[ID(0)];Mando.haz.anu(ID(0));ok(!q&&JSON.stringify(G.d.pts)===p0&&lista().every(p=>p.s===(G.d.pts[p.id]||0)),g+': anular y volver atrás desde el mando');Mando.sigue()}
  nueva(1);juega1('pesa');for(let n=0;n<3;n++){const b=G.it.g[n];[0,1,2,3,4,5].forEach(i=>manda(i,i<4?b:1-b));clearTimeout(cierre);cierre=0;cerrar();Pesa.vence();fin()}{const p0=JSON.stringify(G.d.pts);Mando.abre('resp');Mando.haz.anu(ID(0));const q=G.d.pts[ID(0)],w=G.d.pts[ID(3)];Mando.haz.anu(ID(0));ok(!q&&w>0&&JSON.stringify(G.d.pts)===p0,'pesa: anular y volver atrás '+[q,w,p0]);Mando.sigue()}
  nueva(1);juega1('cerca');manda(0,1000);manda(1,1000);manda(2,1000);Mando.abre('resp');Mando.haz.anu(ID(0));Mando.sigue();[3,4,5].forEach(i=>manda(i,900));acaba();ok(!G.d.pts[ID(0)]&&G.d.pts[ID(3)]>0,'anular antes de cerrar '+JSON.stringify(G.d.pts));
 }catch(e){ok(0,'se corta: '+e.stack)}
 return o})()
