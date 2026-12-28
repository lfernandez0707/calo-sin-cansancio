/* Cuela la trola, sin móviles ni red: banco, «casi igual», turrones, equipos y quitar. Lo lanza  node pruebas/ejecutar.mjs cuelas */
(()=>{
 const o=[],ok=(c,t)=>o.push([!!c,t]),D=Cuela.DATOS;S.muted=true;red.fin();let U=null;red={vivo:()=>true,decir(x){U=JSON.parse(JSON.stringify(x))}};
 /* el banco: nunca se escribe aquí un dato entero, solo su número */
 const mal=(f)=>D.map((x,i)=>f(x)?i+1:0).filter(Boolean);let m;
 ok(D.length>=80&&D.filter(x=>x.nav).length*3>=D.length,`${D.length} datos, ${D.filter(x=>x.nav).length} de Navidad`);
 ok(new Set(D.map(x=>x.q)).size===D.length,'ninguno repetido');
 m=mal(x=>x.q.split('___').length!==2||x.t.length!==4||x.t.some(t=>!t)||!x.x||[x.v,...x.t].some(t=>t.length>36||t.split(' ').length>5||Cuela.lima(t)!==t));ok(!m.length,'un hueco, cuatro trolas, remate y respuestas cortas en minúsculas '+m);
 m=mal(x=>x.t.some((t,i)=>Cuela.acierta(x,t)||x.t.some((u,j)=>j>i&&Cuela.igual(t,u))));ok(!m.length,'ninguna trola de la casa es la verdad ni se parece a otra '+m);
 m=mal(x=>!x.si.every(s=>Cuela.acierta(x,s.toUpperCase()+'.')));ok(!m.length,'toda forma de decir la verdad se reconoce '+m);
 const ig=Cuela.igual;ok(ig('El Unicornio','unicornios')&&ig('un unicornió','UNICORNO')&&!ig('pato','gato')&&!ig('platos','patos')&&!ig('7 olas','8 olas')&&!ig('','x'),'casi igual: erratas, plurales y artículos sí; palabras cortas y cifras no');
 ok(Cuela.lima('  «HOLA,  Mundo!!» 😀 ')==='hola, mundo'&&Cuela.lima('x'.repeat(90)).length===36&&Cuela.lima('<IMG src=x onerror=alert(1)>').includes('<img'),'todas con la misma pinta y con tope');
 ok(JSON.stringify(Cuela.puntos([{k:'v',si:1,de:[]},{k:'t',de:['a','b']},{k:'u',de:['c']},{k:'z',de:[],casa:1}],{a:'v',c:'t',d:'t',e:'t',f:'t',g:'t',h:'z',b:'u'}))==='{"a":8,"b":4,"c":1}','4 por la verdad, 1 por cada uno que pica y hasta 4');
 const nueva=(n,eq)=>{G=nuevaPartida();G.cfg.eq=eq;for(let i=0;i<n;i++){oir({t:'hola',id:'b'+i,n:'N'+i});G.j['b'+i].e=eq>1?i%eq:0}G.hechos=['cuela'];G.juego='cuela';G.ronda=0;ronda()};
 const dice=(i,t,x)=>oir({t:'r',id:'b'+i,k:G.k,v:{t,i:x||'z'+i}}),vota=(i,k)=>oir({t:'r',id:'b'+i,k:G.k,v:k}),para=()=>{clearTimeout(cierre);cierre=0},cola=()=>{cerrar();clearTimeout(tPaso)};
 for(const n of[3,4,9,16]){nueva(n,0);const v=D.find(x=>x.q===G.d.q);for(let i=0;i<n;i++)dice(i,'cosa rara '+'abcdefghijklmnop'[i].repeat(5));para();cerrar();const l=G.cue.ops;
  ok(G.fase==='votar'&&l.length===Math.max(4,n+1)&&l.filter(x=>x.si).length===1&&l.some(x=>x.t===Cuela.lima(v.v)),`${n} jugadores: ${l.length} opciones y una es la verdad`)}
 nueva(4,0);cerrar();ok(G.fase==='votar'&&G.cue.ops.length===4,'si nadie escribe, se vota con las trolas de la casa');cola();ok(G.fase==='suspense','y si nadie vota, sigue');revelar();ok(G.fase==='reveal'&&!Object.keys(G.d.pts).length,'y acaba sin turrones');
 /* la verdad, repetidas, la propia y una quitada */
 nueva(4,0);const v=D.find(x=>x.q===G.d.q);dice(0,v.v,'uno');ok(!G.resp.b0&&G.d.buena.b0==='uno'&&!JSON.stringify(U).toLowerCase().includes('"'+v.v+'"'),'quien escribe la verdad recibe el aviso, sin repetirla');
 dice(0,'un calamar gigante','dos');dice(1,'Un calamar gigante!');dice(2,'<b onclick=x>hola</b>');for(const b of[null,5,'x',{t:5},{t:''},{t:'   '},{t:'…'},{t:'x'.repeat(900)},['a']])oir({t:'r',id:'b3',k:G.k,v:b});ok(!G.resp.b3,'la tele no acepta basura');para();
 oir({t:'cuela',id:'b3',k:G.k,a:'idea'});ok(v.t.includes(G.d.ideas.b3),'«Dame una idea» da una trola de la casa');dice(3,G.d.ideas.b3);para();cerrar();
 const ca=G.cue.ops.find(x=>x.t==='un calamar gigante'),ve=G.cue.ops.find(x=>x.si),hi=G.cue.ops.find(x=>x.t.includes('hola'));ok(ca.de.join()==='b0,b1','las trolas iguales se juntan');
 ok(!document.querySelector('.cuo b b')&&document.querySelector('.cuo').textContent.includes('<b onclick'),'el HTML sale como texto');
 ok(U.d.ops.every(x=>x.length===2)&&!('de' in U.d)&&!JSON.stringify(U.d).includes('"casa"')&&U.d.ops.length===4,'a los móviles solo van clave y texto');
 vota(0,ca.k);ok(!G.resp.b0&&G.d.suya.b0===ca.k,'la propia no se puede votar');vota(0,ve.k);vota(1,hi.k);vota(2,ca.k);vota(3,ca.k);para();
 Cuela.borra(hi.k);ok(!G.cue.ops.some(x=>x.k===hi.k)&&!G.resp.b1&&G.resp.b2&&G.cue.ops.length>=4,'al quitar una respuesta se borran sus votos y quedan al menos cuatro');vota(1,ve.k);para();
 cambiarId('b0','q0');cola();ok(JSON.stringify(G.d.pts)===JSON.stringify({q0:6,b1:6})||G.d.pts.q0===6&&G.d.pts.b1===6&&Object.keys(G.d.pts).length===2,'cobran los dos autores y quien acierta, también tras cambiar de identificador');clearTimeout(tPaso);revelar();
 nueva(4,0);cerrar();const q=G.d.q;Cuela.borra(G.cue.ops.find(x=>x.si).k);ok(G.fase==='jugar'&&G.ronda===1&&G.d.q!==q,'quitar la verdad cambia de dato sin decirlo');
 /* por equipos */
 nueva(6,2);ok(/por turnos/.test(pasosDe(juego('cuela'))[0]),'el cartel por equipos explica quién escribe');G.cfg.eq=1;ok(/Cada equipo/.test(pasosDe(juego('cuela'))[0]),'y el de un móvil por equipo, lo suyo');G.cfg.eq=2;ok(G.d.esc.length===2&&G.j[G.d.esc[0]].e!==G.j[G.d.esc[1]].e&&juegan().length===2,'por equipos escribe uno de cada equipo');
 const [e0,e1]=G.d.esc;oir({t:'r',id:lista().find(p=>!G.d.esc.includes(p.id)).id,k:G.k,v:{t:'no vale',i:'a'}});ok(!Object.keys(G.resp).length,'los demás del equipo no escriben');
 quitar(e0);ok(G.d.esc.length===2&&!G.d.esc.includes(e0)&&G.d.esc.every(i=>G.j[i]),'si se va quien escribe, sigue otra persona');
 const a=G.d.esc[0];oir({t:'r',id:a,k:G.k,v:{t:'un tractor verde',i:'a'}});para();cerrar();const c=lista().find(p=>p.e===G.j[a].e&&p.id!==a),x=G.cue.ops.find(z=>z.de.includes(a));oir({t:'r',id:c.id,k:G.k,v:x.k});ok(!G.resp[c.id]&&juegan().length===5,'nadie vota la trola de su equipo');para();
 /* sin repetir hasta gastar el banco */
 const antes=localStorage.getItem('calo-cuela');localStorage.removeItem('calo-cuela');const l=[];G.ronda=2;for(let i=0;i<D.length;i++)l.push(Cuela.plantea().q);ok(new Set(l).size===D.length,'no se repite ninguno hasta gastar los '+D.length);if(antes)localStorage.setItem('calo-cuela',antes);else localStorage.removeItem('calo-cuela');
 /* última ronda */
 nueva(3,0);dice(0,'un sofá volador');para();cerrar();G.final=true;vota(1,G.cue.ops.find(z=>z.de.includes('b0')).k);vota(2,G.cue.ops.find(z=>z.si).k);para();cola();ok(G.d.pts.b0===2&&G.d.pts.b2===8,'en la última ronda, el doble');clearTimeout(tPaso);
 return o})()
