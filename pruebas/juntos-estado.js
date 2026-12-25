/* «Jugar juntos» sin móviles ni red: juntar, separar, representante, puntos, entrada y modos.
   Lo lanza  node pruebas/ejecutar.mjs juntos-estado . Se evalúa en la página de la tele y devuelve [bien, texto]. */
(()=>{
 const o=[],ok=(c,t)=>o.push([!!c,t]);S.muted=true;red.fin();let ult=null;red={vivo:()=>true,decir(m){if(m.t==='e')ult=m}};
 const N=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo','Inés','Jon','Kira','Leo','Mara','Nico','Olga','Pepa','Quim','Rosa','Saúl','Tere','Uxía','Vera','Wanda','Xavi'];
 const hola=(i,x={})=>oir({t:'hola',id:'b'+i,n:N[i],f:'@'+(i+1),ses:'s'+i,...x});
 const nueva=(n,eq=0,f='ruleta')=>{G=nuevaPartida();FAM={};G.cfg.eq=eq;for(let i=0;i<n;i++)hola(i);G.fase=f;emitir()};
 const J=i=>G.j['b'+i],caras=()=>lista().flatMap(p=>[p.f].flat()),sano=()=>{const c=caras().filter(f=>typeof f==='string'),n=lista().flatMap(p=>p.g?p.g.map(m=>m.n):[p.n]);
  return new Set(c).size===c.length&&new Set(n).size===n.length&&lista().every(p=>p.id&&G.j[p.id]===p&&(!p.g||p.g.length>1&&p.g.filter(m=>m.t===p.id).length===1&&p.g.every(m=>!m.t||m.t===p.id||G.con[m.t]&&G.con[m.t].a===p.id)))&&Object.keys(G.con).every(i=>!G.j[i])&&new Set(G.orden).size===G.orden.length};
 const junta=(ids,nu=[],rep)=>oir({t:'junta',id:'b'+ids[0],ids:ids.map(i=>'b'+i),nu,rep:rep===undefined?'b'+ids[0]:'b'+rep});
 try{
 /* nombres */
 const nom=(...l)=>Juntos.nombre(l.map(n=>({n})));
 ok(nom('Elena','Diego')==='Elena y Diego'&&nom('Elena','Inés')==='Elena e Inés'&&nom('Ana','Leo','Eva')==='Ana, Leo y Eva','nombres de dos y de tres');
 ok(/^Maximiliano, .*\+\d$|^Maximiliano \+3$/.test(nom('Maximiliano','Bartolomé','Clementina','Eva')),'con muchos, los que caben: '+nom('Maximiliano','Bartolomé','Clementina','Eva'));
 /* juntar y puntos */
 nueva(4);J(0).s=10;J(1).s=5;J(2).s=7;junta([0,1]);
 ok(lista().length===3&&J(0).s===8&&J(0).n==='Ana y Berto'&&J(0).f.join()==='@1,@2'&&sano(),'dos pasan a ser uno, con las dos caras y la media: '+J(0).s);
 ok(ult.otros.b1&&ult.otros.b1.a==='b0'&&ult.js.length===3,'el otro móvil sabe con quién va');
 junta([0,1]);ok(lista().length===3&&J(0).g.length===2,'repetir el mensaje no cambia nada');
 hola(1);ok(lista().length===3&&!J(1)&&sano(),'el saludo del otro móvil no crea otro jugador');
 G.fase='jugar';G.juego='cerca';G.it={a:5,nv:1};G.k='x';G.d={q:'q'};G.resp={};oir({t:'r',id:'b1',k:'x',v:3});oir({t:'r',id:'b0',k:'x',v:4});ok(G.resp.b0===4&&!('b1' in G.resp),'solo contesta el móvil que representa');
 junta([2,3]);ok(lista().length===3,'en plena ronda no se junta');oir({t:'separa',id:'b1'});ok(lista().length===3,'ni se separa');
 oir({t:'lleva',id:'b1'});ok(J(1)&&!J(0)&&G.resp.b1===4&&J(1).s===8&&J(1).g.length===2&&G.con.b0.a==='b1'&&sano(),'«Llevar yo el móvil» a media ronda: pasa con turrones y respuesta');
 J(1).visto=0;hola(0);Juntos.late();ok(J(0)&&G.con.b1&&G.resp.b0===4&&sano(),'si se apaga el que representa, coge el mando el otro');
 G.fase='ruleta';J(0).s=11;oir({t:'separa',id:'b1'});ok(lista().length===4&&J(0).s===11&&J(1).s===11&&J(0).n==='Ana'&&J(1).f==='@2'&&!J(0).g&&sano(),'al separar, cada uno con los del grupo');
 /* gente sin móvil */
 nueva(3);const tito=Retrato.azar();J(0).s=6;oir({t:'junta',id:'b0',ids:['b0'],nu:[{i:'xa1',n:'Tito',f:tito},{i:'@9',n:'Rita',f:'@9'},{i:'@2',n:'Falsa',f:'@2'},{i:'@10',n:'Berto',f:'@10'},{i:'zz',n:'M',f:'@11'},{i:'@12',n:'',f:'@12'}],rep:'b0'});
 ok(J(0).g.length===3&&J(0).s===6&&sano(),'gente sin móvil: entra quien es válido, sin personajes ocupados ni nombres repetidos ('+J(0).n+')');
 oir({t:'hola',id:'z',n:'Rita',f:'@9',ses:'q'});ok(!G.j.z&&G.con.z&&G.con.z.a==='b0'&&sano(),'si luego abre su móvil, entra en su grupo');
 oir({t:'separa',id:'z'});ok(G.j.z&&G.j.z.n==='Rita'&&G.j.z.s===6&&J(0).g.length===2&&sano(),'y puede salir ella sola del grupo');
 oir({t:'separa',id:'b0'});ok(!J(0).g&&lista().length===4,'el que representa los separa');J(0).s=9;oir({t:'hola',id:'w',n:'Tito',f:tito,ses:'w'});ok(G.j.w&&G.j.w.s===6&&G.j.w.f===tito,'quien iba sin móvil entra luego con los turrones que tenía el grupo');
 /* muchos y límites */
 nueva(5);junta([0,1,2,3,4]);ok(lista().length===5,'a media partida no se pueden juntar todos');junta([3,0,1,2]);ok(lista().length===2&&J(3).g.length===4&&G.orden[0]==='b3'&&sano(),'cuatro en uno, y conserva el primer puesto de la fila');
 junta([4,3]);ok(lista().length===2,'dos últimos jugadores no se juntan');
 nueva(5,0,'sala');junta([0,1,2,3,4]);ok(lista().length===1&&J(0).g.length===5&&dentro().length===1,'en la sala sí caben todos, y hace falta alguien más para empezar');
 nueva(AFORO);junta([0,1]);oir({t:'hola',id:'nuevo',n:'Zoe',ses:'z'});ok(lista().length===AFORO,'al juntarse queda un sitio');oir({t:'separa',id:'b0'});ok(lista().length===AFORO&&J(0).g,'sin sitio para separarse, siguen juntos');
 nueva(6);junta([0,1]);junta([2,3]);junta([0,2]);ok(lista().length===3&&J(0).g.length===4&&G.con.b3.a==='b0'&&sano(),'dos grupos se unen en uno');
 /* entrar, irse, quitar */
 nueva(4);junta([0,1]);oir({t:'hola',id:'otro',n:'Berto',f:'@2',ses:'k'});ok(lista().length===4&&G.j.otro&&G.j.otro.n!=='Berto'&&G.j.otro.f!=='@2'&&sano(),'nadie coge el personaje ni el nombre de alguien del grupo');
 nueva(4);junta([0,1]);J(0).visto=0;G.con.b1.visto=0;oir({t:'hola',id:'cel',n:'Ana',f:'@1',ses:'k'});ok(G.j.cel&&!J(0)&&G.j.cel.g.length===2&&G.con.b1.a==='cel'&&sano(),'el que representa vuelve desde otro navegador');
 nueva(4,0,'sala');junta([0,1]);oir({t:'adios',id:'b0'});ok(lista().length===3&&J(1)&&!J(1).g&&J(1).n==='Berto'&&sano(),'si sale el que representa, sigue el otro');
 nueva(4,0,'sala');junta([0,1,2]);oir({t:'adios',id:'b1'});ok(J(0).g.length===2&&!G.con.b1&&sano(),'si sale otro, siguen los demás');
 nueva(4);junta([0,1]);quitar('b0');hola(1);hola(0);ok(lista().length===2,'quitar al grupo deja fuera a los dos móviles');G.fuera.b0.veto=false;hola(1);ok(lista().length===3&&J(1)&&J(1).g.length===2&&sano(),'y al readmitirlo vuelve entero');
 nueva(4);junta([0,1]);oir({t:'cara',id:'b0',f:'@8'});ok(J(0).f.join()==='@8,@2'&&sano(),'cambiar de personaje dentro del grupo');oir({t:'cara',id:'b2',f:'@2'});ok(J(2).f==='@3','y nadie coge uno del grupo');
 nueva(3);junta([0,1]);G=JSON.parse(JSON.stringify(G));hola(0);hola(1);ok(lista().length===2&&sano(),'sobrevive a guardar y recargar la tele');
 /* la tele se queda sin red: al volver, el primero que saluda es el acompañante */
 nueva(4);junta([0,1]);J(0).visto=0;G.con.b1.visto=0;hola(1);Juntos.late();ok(J(0)&&!J(1),'tras un corte de la tele no se le quita el móvil a quien lo lleva');hola(0);Juntos.late();ok(J(0)&&!J(1),'y sigue siendo suyo');
 J(0).visto=0;G.con.b1.des-=7000;Juntos.late();ok(J(1)&&!J(0)&&sano(),'si de verdad no vuelve, pasa al otro');
 /* un juego que no conoce cambiarId */
 {const A='a'.repeat(16),B='b'.repeat(16);nueva(2);[[A,'Eva','@7'],[B,'Fede','@8']].forEach(([id,n,f])=>oir({t:'hola',id,n,f,ses:id}));oir({t:'junta',id:A,ids:[B],nu:[],rep:A});G.d={lleva:A,cola:['b0',A],nota:{[A]:3}};G.nuevo={t:{[A]:{de:A}},n:0};oir({t:'lleva',id:B});
  ok(G.j[B]&&!G.j[A]&&G.d.lleva===B&&G.d.cola[1]===B&&G.d.nota[B]===3&&G.nuevo.t[B].de===B&&!JSON.stringify([G.d,G.nuevo]).includes(A)&&G.con[A].a===B&&sano(),'el relevo llega a lo que guarde cualquier juego nuevo');delete G.nuevo}
 /* mínimos y turnos */
 nueva(4);G.cfg.juegos=['cerca','maletin','quien'];const antes=disponibles().map(j=>j.id).join();junta([0,1]);junta([2,3]);ok(presentes()===2&&disponibles().every(j=>j.min<=2)&&antes!==disponibles().map(j=>j.id).join(),'los mínimos cuentan grupos: '+antes+' → '+disponibles().map(j=>j.id).join());
 nueva(4);junta([0,1]);G.juego='quien';ok(votable('@1').n==='Ana'&&votable('@2').n==='Berto'&&votable('b2').n==='Carla'&&!votable('b1'),'en ¿Quién de nosotros? se vota a cada persona');
 {const v=new Set();G.juego='dibujo';for(let i=0;i<12;i++)v.add(Dibujo.plantea(lista()).q.split(' ')[2]);ok(['Ana','Berto','Carla','Dani'].every(n=>v.has(n))&&v.size===4,'en El retrato robot se dibuja a cada persona ('+[...v].join(', ')+')')}
 G.juego='bicho';{const d=Impostor.plantea(lista());ok(d.orden.length===3&&d.orden.includes('b0'),'en El impostor el grupo es un jugador')}
 /* equipos */
 nueva(6,2);G.orden.forEach((i,k)=>G.j[i].e=k%2);const e=J(0).e;junta([0,1]);ok(J(0).e===e&&equipos().length===2,'por equipos, van al del que representa');G.fase='ruleta';oir({t:'separa',id:'b0'});ok(J(1).e===e,'y al separarse siguen en él');
 /* un móvil por equipo, ida y vuelta */
 nueva(4,0,'sala');junta([0,1]);ajustar('eq',1);ok(J(0).listo&&J(0).m.length===2&&J(0).n.length<=14&&!Array.isArray(J(0).f),'un móvil por equipo: el grupo ya es un equipo ('+J(0).n+')');
 junta([2,3]);ok(lista().length===3,'ahí no se junta: se forma equipo');oir({t:'lleva',id:'b1'});ok(J(1)&&J(1).m.length===2,'pero se puede cambiar de móvil');oir({t:'separa',id:'b0'});ok(J(0)&&!J(0).listo&&J(1).m.length===1&&lista().length===4,'y separarse: cada persona en un solo sitio');
 ajustar('eq',0);ok(sano()&&J(0).n==='Ana'&&J(1).n==='Berto','al volver, cada uno es quien era');
 nueva(4,0,'sala');junta([0,1]);ajustar('eq',1);ajustar('eq',0);ok(J(0).n==='Ana y Berto'&&J(0).f.length===2&&sano(),'ida y vuelta sin tocar nada: siguen juntos');
 /* motes de los grupos */
 const mote=(i,n,x={})=>oir({t:'mote',id:'b'+i,n,...x}),avisa=()=>$('toast').textContent;
 ok(Juntos.SORPRESA.every(x=>Juntos.corta(x,14)===x)&&new Set(Juntos.SORPRESA).size===Juntos.SORPRESA.length,'los motes sorpresa caben enteros y no se repiten: '+Juntos.SORPRESA.length);
 {const c=Juntos.corta,fam='👨‍👩‍👧‍👦';ok(c('W'.repeat(40))==='W'.repeat(16)&&c(fam.repeat(20))===fam.repeat(5)&&c('🎅'.repeat(20))==='🎅'.repeat(8)&&c('Los Reyes 👑👑👑👑')==='Los Reyes 👑👑👑'&&c('🇪🇸🇪🇸')==='🇪🇸🇪🇸','se corta por letras y emojis enteros');
  ok(c('  a \n\t b  ')==='a b'&&c('\u200b\u202e \u3164')===''&&c('👍'.slice(0,1)+'x')==='x'&&c('z'+'\u0335'.repeat(50)).length<5&&c(null)===''&&c('<b>x</b>')==='‹b›x‹/b›'&&c(c('Los Reyes 👑👑👑👑'))===c('Los Reyes 👑👑👑👑'),'sin caracteres invisibles, vueltas del texto ni etiquetas')}
 nueva(6);junta([0,1]);ok(J(0).pm===1&&ult.js[0].pm===1,'recién juntados, se pregunta por el mote');mote(0,'Los Reyes');ok(J(0).n==='Los Reyes'&&!J(0).pm&&ult.js[0].mo==='Los Reyes'&&ult.js[0].g.length===2&&J(0).f.length===2&&Juntos.quienes(J(0)).includes('Ana y Berto')&&sano(),'con mote: el mote, sus caras y quiénes son');
 junta([2,3]);mote(2,'los  RÉYES');ok(J(2).n==='Carla y Dani'&&/ya está cogido/.test(avisa())&&J(2).pm===1,'dos grupos no llevan el mismo, tampoco con tildes o mayúsculas');mote(2,'Elsa');ok(!J(2).mote,'ni el nombre de un jugador');mote(2,'Sucesos');ok(!J(2).mote,'ni el de un equipo');mote(2,'');ok(!J(2).pm&&J(2).n==='Carla y Dani','sin mote, los nombres');
 G.fase='jugar';G.juego='cerca';G.it={q:'x',a:1,nv:1};G.d={q:'x',nom:['Los Reyes','z']};mote(1,'Dúo 🎄');ok(J(0).n==='Dúo 🎄'&&G.d.nom[0]==='Dúo 🎄','a media ronda, y también desde el móvil que acompaña');G.fase='ruleta';G.d={};
 G=JSON.parse(JSON.stringify(G));emitir();ok(J(0).n==='Dúo 🎄'&&J(0).mote,'se conserva al recargar la tele');oir({t:'lleva',id:'b1'});ok(J(1).n==='Dúo 🎄','y al cambiar de móvil');
 junta([1,4]);ok(J(1).n==='Dúo 🎄'&&J(1).g.length===3&&!J(1).pm,'si se suma alguien, siguen con su mote');oir({t:'separa',id:'b4'});ok(J(1).n==='Dúo 🎄'&&J(4).n==='Elsa','si sale uno, los demás también');oir({t:'separa',id:'b1'});ok(J(0).n==='Ana'&&J(1).n==='Berto'&&!J(0).mote&&!J(1).mote&&sano(),'al separarse, cada uno recupera su nombre');
 mote(0,'Solo');ok(J(0).n==='Ana','quien juega solo no se pone mote');
 nueva(4);junta([0,1]);mote(0,'Trío');J(0).visto=0;hola(9,{n:'Trío'});ok(J(0)&&J(0).g&&J(9)&&J(9).n!=='Trío','llamarse como el mote no da el sitio del grupo');
 nueva(5);junta([0,1]);mote(0,'Pavos');quitar('b0');junta([2,3]);mote(2,'Pavos');G.fuera.b0.veto=false;hola(0);ok(J(2).n==='Pavos'&&J(0)&&J(0).n==='Ana y Berto','si al volver su mote ya lo lleva otro grupo, vuelve con los nombres');
 nueva(3);junta([0,1]);mote(0,'<img src=x onerror=alert(1)>');ok(!/[<>]/.test(J(0).n)&&!document.querySelector('#app img[src=x]'),'una etiqueta no llega a serlo');for(const n of[5,null,{},undefined])mote(0,n);ok(sano(),'mensajes raros');
 /* motes de los equipos */
 nueva(6,2,'sala');G.orden.forEach((i,k)=>G.j[i].e=k%2);const c0=G.orden.map(i=>G.j[i].e).join();mote(0,'Los "A" & B',{eq:1});ok(EQUIPOS[0].n==='Los "A" & B'&&ult.eq[0].n==='Los "A" & B'&&ult.mq.join()==='0'&&/Los &quot;A&quot; &amp; B/.test($('app').innerHTML.replace(/"A"/g,'&quot;A&quot;')),'un equipo cambia su nombre por un mote');
 mote(1,'los "a" & b',{eq:1});ok(EQUIPOS[1].n==='Sucesos','y otro no lo repite');mote(1,'Portada',{eq:1});mote(1,'Ana',{eq:1});ok(EQUIPOS[1].n==='Sucesos'||EQUIPOS[1].n==='Portada','ni el nombre de un jugador');
 G.fase='tabla';pintar();ok($('app').textContent.includes('Los "A" & B'),'sale en la clasificación');G=JSON.parse(JSON.stringify(G));ok(EQUIPOS[0].n==='Los "A" & B','se conserva al recargar');mote(2,'',{eq:1});ok(EQUIPOS[0].n==='Portada','y se puede quitar');
 /* un móvil por equipo */
 nueva(4,0,'sala');junta([0,1]);mote(0,'Los Reyes');ajustar('eq',1);ok(J(0).n==='Los Reyes'&&J(0).listo,'al pasar a un móvil por equipo, el mote es el nombre del equipo');mote(0,'Pavos');mote(2,'Los Zorros');ok(J(0).n==='Pavos'&&J(2).n==='Los Zorros','y cualquiera cambia el suyo');mote(2,'pavos');ok(J(2).n==='Los Zorros','sin repetir');
 ajustar('eq',0);ok(J(0).n==='Pavos'&&J(2).n==='Carla'&&J(2).f==='@3'&&sano(),'al volver, el grupo sigue con su mote y cada uno con su nombre');
 nueva(4,0,'ruleta');junta([0,1]);G.fase='gira';Juntos.late();G.fase='cartel';ok(!J(0).pm,'si empieza el juego sin contestar, no se vuelve a preguntar');
 nueva(4,0,'sala');junta([0,1]);mote(0,'Pavos');ajustar('eq',1);ajustar('eq',0);mote(0,'Renos');ajustar('eq',1);ok(J(0).n==='Renos','otra vez a un móvil por equipo: el último mote ('+J(0).n+')');ajustar('eq',0);mote(0,'');ajustar('eq',1);ok(J(0).n==='Ana y Berto','o los nombres, si se quitó ('+J(0).n+')');
 oir({t:'equipo',id:'b0',n:'Zorros',m:J(0).m,cp:J(0).cp,listo:1});ajustar('eq',0);ok(J(0).n==='Zorros','y el nombre puesto al formar el equipo también se conserva ('+J(0).n+')');
 ajustar('eq',1);oir({t:'equipo',id:'b2',n:'ZÓRROS',m:[{i:'@3',n:'Carla',f:'@3'}],cp:'@3',listo:1});ok(J(2).n!=='ZÓRROS','al formar equipo tampoco se repite con tildes');
 /* basura */
 nueva(3);for(const m of[{t:'junta',id:'b0'},{t:'junta',id:'b0',ids:'b1',nu:5},{t:'junta',id:'b0',ids:[null,{}],nu:[null,5,{i:'@9',n:'<b>',f:'<x>'}],rep:7},{t:'junta',id:'nadie',ids:['b0','b1']},{t:'lleva',id:'b0'},{t:'lleva',id:'nadie'},{t:'separa',id:'b0'}])oir(m);ok(lista().length===3&&sano()&&!J(0).g,'los mensajes raros no hacen nada');
 /* azar: muchas órdenes seguidas y siempre queda todo en su sitio */
 let mal='';for(let v=0;v<60&&!mal;v++){nueva(8);const h=[];for(let k=0;k<40&&!mal;k++){const a=Math.floor(Math.random()*8),b=Math.floor(Math.random()*8),c=Math.floor(Math.random()*6);h.push([c,a,b].join(''));if(c<2)junta([a,b]);else if(c===2)oir({t:'separa',id:'b'+a});else if(c===3)oir({t:'lleva',id:'b'+a});else if(c===4)hola(a);else{const p=J(a);if(p){p.visto=0;Juntos.late();p.visto=Date.now()}}
  const gente=lista().reduce((n,p)=>n+(p.g||[1]).length,0);if(!sano()||gente!==8)mal=h.join(' ')+' → '+gente}}ok(!mal,'2400 órdenes al azar sin perder ni repetir a nadie '+mal);
 }catch(e){ok(0,'se corta tras lo anterior: '+e.message+' · aviso «'+$('toast').textContent+'» · '+JSON.stringify(lista().map(p=>[p.id,p.n,p.s])))}
 return o})()
