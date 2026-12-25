/* Los equipos sin móviles ni red: entrar, salir, quién contesta, turrones, azar, deshacer, gente sin móvil y nombres.
   Lo lanza  node pruebas/ejecutar.mjs juntos-estado . Se evalúa en la página de la tele y devuelve [bien, texto]. */
(()=>{
 const o=[],ok=(c,t)=>o.push([!!c,t]);S.muted=true;red.fin();let ult=null;red={vivo:()=>true,decir(m){if(m.t==='e')ult=m}};
 const N=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo','Inés','Jon','Kira','Leo','Mara','Nico','Olga','Pepa','Quim','Rosa','Saúl','Tere','Uxía','Vera','Wanda','Xavi'];
 const hola=(i,x={})=>oir({t:'hola',id:'b'+i,n:N[i],f:'@'+(i+1),ses:'s'+i,...x});
 const nueva=(n,eq=0,f='ruleta')=>{Equipos.olvida();G=nuevaPartida();FAM={};G.cfg.eq=eq;for(let i=0;i<n;i++)hola(i);G.fase=f;emitir()};
 const J=i=>G.j['b'+i],caras=()=>lista().flatMap(p=>[p.f].flat()),sano=()=>{const c=caras().filter(f=>typeof f==='string'),n=lista().flatMap(p=>p.g?p.g.map(m=>m.n):[p.n]);
  return new Set(c).size===c.length&&new Set(n).size===n.length&&G.cfg.eq===(G.cfg.eq>1?G.cfg.eq:lista().some(p=>p.g)?1:0)&&lista().every(p=>G.cfg.eq!==1?!p.m:p.listo&&p.m.map(m=>m.i).join()===Equipos.gente(p).map(m=>m.i).join()&&p.m.some(m=>m.i===p.cp))&&lista().every(p=>p.id&&G.j[p.id]===p&&(!p.g||p.g.length>0&&(!p.mote||p.n===p.mote)&&p.g.filter(m=>m.t===p.id).length===(Equipos.sinMovil(p)?0:1)&&(!Equipos.sinMovil(p)||p.g.every(m=>!m.t))&&p.g.every(m=>!m.t||m.t===p.id||G.con[m.t]&&G.con[m.t].a===p.id)))&&Object.keys(G.con).every(i=>!G.j[i])&&new Set(G.orden).size===G.orden.length};
 const junta=(ids,nu=[],rep)=>Juntos.junta(ids.map(i=>'b'+i),nu,'b'+(rep===undefined?ids[0]:rep)),va=(i,a,n)=>oir({t:'va',id:'b'+i,a,n}),i1=i=>'@'+(i+1),nb=p=>Juntos.y(p.g.map(m=>m.n));
 try{
 /* nombres */
 const nom=(...l)=>Juntos.nombre(l.map(n=>({n})));
 ok(nom('Elena','Diego')==='Elena y Diego'&&nom('Elena','Inés')==='Elena e Inés'&&nom('Ana','Leo','Eva')==='Ana, Leo y Eva','nombres de dos y de tres');
 ok(/^Maximiliano, .*\+\d$|^Maximiliano \+3$/.test(nom('Maximiliano','Bartolomé','Clementina','Eva')),'con muchos, los que caben: '+nom('Maximiliano','Bartolomé','Clementina','Eva'));
 /* desde el móvil: crear, entrar, ir solo */
 nueva(4);J(0).s=10;J(1).s=5;ok(G.cfg.eq===0&&sano(),'sin equipos, cada uno por su cuenta');va(0,'nuevo');
 ok(J(0).g.length===1&&J(0).mote&&J(0).n.length<=14&&G.cfg.eq===1&&J(0).s===10&&sano(),'crear equipo: tiene nombre desde el principio («'+J(0).n+'»)');const n0=J(0).n;va(0,'nuevo');ok(J(0).n===n0&&lista().length===4,'repetir el mensaje no cambia nada');
 va(1,'b0',n0);ok(lista().length===3&&J(0).s===10&&J(0).n===n0&&J(0).f.join()==='@1,@2'&&sano(),'entrar en un equipo no toca sus turrones: '+J(0).s);
 ok(ult.otros.b1&&ult.otros.b1.a==='b0'&&ult.js.length===3&&ult.uno===1,'el otro móvil sabe con quién va');va(1,'b0',n0);ok(lista().length===3&&J(0).g.length===2,'repetir entrar tampoco');
 hola(1);ok(lista().length===3&&!J(1)&&sano(),'el saludo del otro móvil no crea otro jugador');
 G.fase='jugar';G.juego='cerca';G.it={a:5,nv:1};G.k='x';G.d={q:'q'};G.resp={};oir({t:'r',id:'b1',k:'x',v:3});oir({t:'r',id:'b0',k:'x',v:4});ok(G.resp.b0===4&&!('b1' in G.resp),'solo contesta un móvil por equipo');
 va(2,'b0',n0);ok(lista().length===3,'en plena ronda no se entra');va(1,'solo');ok(lista().length===3&&J(0).g.length===2,'ni se sale');ok(ult.jun===0,'y los móviles lo saben');
 oir({t:'lleva',id:'b1'});ok(J(1)&&!J(0)&&G.resp.b1===4&&J(1).s===10&&J(1).g.length===2&&J(1).cp==='@2'&&G.con.b0.a==='b1'&&sano(),'«Contestar desde este móvil» a media ronda: pasa con turrones y respuesta');
 J(1).visto=0;hola(0);Juntos.late();ok(J(0)&&G.con.b1&&G.resp.b0===4&&sano(),'si se apaga el que contesta, sigue el otro');
 va(2,'b1',n0);G.fase='ruleta';va(2,'b1',n0);ok(J(0).g.length===3&&sano(),'si el equipo ha cambiado de móvil, se le encuentra por el nombre');
 J(0).s=11;va(1,'solo');ok(lista().length===3&&J(0).s===11&&J(1).s===11&&J(1).n==='Berto'&&J(1).f==='@2'&&!J(1).g&&sano(),'quien sale se lleva los turrones del equipo');
 va(0,'solo');ok(J(0)&&!J(0).g&&J(0).n==='Ana'&&J(2).g.length===1&&J(2).n===n0&&J(2).s===11&&sano(),'si sale el que contesta, el equipo sigue con los demás');va(2,'solo');ok(!J(2).g&&J(2).n==='Carla'&&G.cfg.eq===0&&lista().length===4&&sano(),'y al deshacerse el último, no hay equipos');
 /* gente sin móvil */
 nueva(3);const tito=Retrato.azar();J(0).s=6;junta([0],[{i:'xa1',n:'Tito',f:tito},{i:'@9',n:'Rita',f:'@9'},{i:'@2',n:'Falsa',f:'@2'},{i:'@10',n:'Berto',f:'@10'},{i:'zz',n:'M',f:'@11'},{i:'@12',n:'',f:'@12'}]);
 ok(J(0).g.length===3&&J(0).s===6&&!G.sin.length&&sano(),'gente sin móvil: entra quien es válido, sin personajes ocupados ni nombres repetidos ('+nb(J(0))+')');
 oir({t:'hola',id:'z',n:'Rita',f:'@9',ses:'q'});ok(!G.j.z&&G.con.z&&G.con.z.a==='b0'&&sano(),'si luego abre su móvil, entra en su equipo');
 oir({t:'va',id:'z',a:'solo'});ok(G.j.z&&G.j.z.n==='Rita'&&G.j.z.s===6&&J(0).g.length===2&&sano(),'y puede salir ella sola');
 Equipos.mover(['xa1'],'solo');ok(G.sin.length===1&&G.sin[0].n==='Tito'&&sano(),'sin móvil y fuera del equipo, queda «Sin equipo»');oir({t:'hola',id:'w',n:'Tito',ses:'w'});ok(G.j.w&&G.j.w.f===tito&&!G.sin.length&&sano(),'y si entra con su móvil, conserva su cara');
 /* equipos sin móvil */
 nueva(3,0,'sala');Equipos.apunta([{i:'@7',n:'Gema',f:'@7'},{i:'@8',n:'Hugo',f:'@8'}]);Equipos.mover(['@7','@8'],'nuevo');const E1=lista().find(p=>p.g);ok(E1&&E1.g.length===2&&Equipos.sinMovil(E1)&&!vivo(E1)&&sano(),'un equipo se puede montar antes de tener móvil');
 empezar();ok(G.fase==='sala'&&/falta un móvil/.test($('toast').textContent)&&!textoSeguir(),'pero así no se empieza: '+$('toast').textContent);if($('equip'))$('equip').close();
 hola(7);ok(J(7)&&J(7)===E1&&J(7).g.length===2&&J(7).cp==='@8'&&!Equipos.sinMovil(J(7))&&sano(),'cuando entra uno de ellos, contesta su móvil');
 Equipos.mover(['@8'],'b0');ok(Equipos.sinMovil(E1)&&E1.g.length===1&&J(0).g.length===2&&G.con.b7.a==='b0'&&sano(),'al llevarse a quien tenía el móvil, el equipo avisa de que le falta');Equipos.mover([i1(1)],E1.id);ok(J(1)===E1&&!G.con.b1&&E1.g.length===2&&sano(),'y quien entra con móvil contesta');
 nueva(2,0,'sala');Equipos.apunta([{i:'@7',n:'Gema',f:'@7'}]);oir({t:'hola',id:'g',n:'Otro nombre',f:'@7',ses:'g'});ok(G.j.g&&G.j.g.f==='@7'&&!G.sin.length&&sano(),'quien toca su cara es esa persona, aunque escriba otro nombre');
 /* muchos y límites */
 nueva(5);ok(junta([0,1,2,3,4])&&lista().length===5&&sano(),'a media partida no se pueden juntar todos');junta([3,0,1,2]);ok(lista().length===2&&J(3).g.length===4&&G.orden[0]==='b3'&&sano(),'cuatro en uno, y conserva el primer puesto de la fila');
 ok(junta([4,3])&&lista().length===2,'dos últimos no se juntan');
 nueva(5,0,'sala');junta([0,1,2,3,4]);ok(lista().length===1&&J(0).g.length===5&&dentro().length===1,'en la sala sí caben todos, y hace falta alguien más para empezar');
 nueva(6);junta([0,1]);junta([2,3]);junta([0,2]);ok(lista().length===3&&J(0).g.length===4&&G.con.b3.a==='b0'&&sano(),'dos equipos se unen en uno, sin equipos dentro de equipos');
 /* la noche de ayer: 15 personas y 3 móviles */
 const gente15=()=>{nueva(3,0,'sala');Equipos.apunta(N.slice(3,15).map((n,k)=>({i:'@'+(k+4),n,f:'@'+(k+4)})))};gente15();ok(G.sin.length===12&&/sin móvil y sin equipo/.test(Equipos.aviso()),'doce apuntados sin móvil: '+Equipos.aviso());
 ok(/hacen falta 4 móviles/.test(Equipos.azar(4))&&lista().length===3&&G.sin.length===12&&sano(),'con 3 móviles no salen 4 equipos, y nada cambia');Equipos.azar(3);ok(lista().length===3&&lista().every(p=>p.g.length===5&&p.g.filter(m=>m.t).length===1)&&!G.sin.length&&sano(),'al azar en 3: cinco en cada uno, y un móvil por equipo');
 const reparto1=lista().map(p=>nb(p)).join('|');Equipos.deshaz();ok(G.sin.length===12&&lista().every(p=>!p.g)&&sano(),'deshacer');Equipos.azar(3);ok(lista().map(p=>nb(p)).join('|')!==reparto1,'y al repetir sale otro reparto');
 empezar();ok(G.fase==='ruleta'&&presentes()===3&&elegibles(3).length>10,'empieza, con '+elegibles(3).length+' juegos');G.fase='tabla';lista().forEach((p,k)=>p.s=10+k*5);const [P,Q]=lista(),quien0=P.g.find(m=>!m.t),sq=Q.s;Equipos.mover([quien0.i],Q.id);ok(P.g.length===4&&Q.g.length===6&&P.s===10&&Q.s===sq&&sano(),'cambiar de equipo entre juegos no toca los turrones');
 Equipos.deshaz();ok(lista()[0].g.length===5&&lista()[1].g.length===5&&sano(),'y se deshace');Equipos.mover([quien0.i],lista()[1].id);G.fase='jugar';ok(!Equipos.hayVuelta()&&Equipos.mover([quien0.i],'nuevo')!=='','en plena ronda, ni mover ni deshacer');
 G.fase='tabla';Equipos.azar(3);ok(lista().every(p=>p.s>=10&&p.s<=20)&&sano(),'al azar a media partida: la media de su gente ('+lista().map(p=>p.s).join()+')');
 /* 12 móviles en 4 equipos */
 nueva(12,0,'sala');Equipos.azar(4);ok(lista().length===4&&lista().every(p=>p.g.length===3&&p.g.filter(m=>m.t).length===3)&&Object.keys(G.con).length===8&&dentro().length===4&&sano(),'12 móviles en 4 equipos: tres en cada uno, y contesta uno');
 {const a=J(0)||G.j[G.con.b0.a];oir({t:'hola',id:'tarde',n:'Zoe',ses:'t'});ok(lista().length===5&&!G.j.tarde.g&&G.j.tarde.m.length===1&&sano(),'quien llega tarde entra por su cuenta');oir({t:'va',id:'tarde',a:a.id,n:a.n});ok(lista().length===4&&a.g.length===4&&sano(),'y elige equipo desde su móvil');
  Equipos.deshaz();ok(lista().length===5&&sano(),'deshacer lo saca');hola(3);oir({t:'hola',id:'ult',n:'Yago',ses:'u'});Equipos.solos();ok(G.cfg.eq===0&&lista().length===14&&sano(),'cada uno por su cuenta');oir({t:'hola',id:'fin',n:'Wen',ses:'v'});Equipos.deshaz();ok(G.j.fin&&lista().length===7&&sano(),'deshacer no echa a quien acaba de entrar')}
 /* entrar, irse, quitar */
 nueva(4);junta([0,1]);oir({t:'hola',id:'otro',n:'Berto',f:'@2',ses:'k'});ok(lista().length===4&&G.j.otro&&G.j.otro.n!=='Berto'&&G.j.otro.f!=='@2'&&sano(),'nadie coge el personaje ni el nombre de alguien de un equipo');
 nueva(4);junta([0,1]);J(0).visto=0;G.con.b1.visto=0;oir({t:'hola',id:'cel',n:'Ana',f:'@1',ses:'k'});ok(G.j.cel&&!J(0)&&G.j.cel.g.length===2&&G.con.b1.a==='cel'&&sano(),'el que contesta vuelve desde otro navegador');
 nueva(4,0,'sala');junta([0,1]);oir({t:'adios',id:'b0'});ok(lista().length===3&&J(1)&&J(1).g.length===1&&sano(),'si sale de la sala el que contesta, sigue el otro');
 nueva(4,0,'sala');junta([0,1,2]);oir({t:'adios',id:'b1'});ok(J(0).g.length===2&&!G.con.b1&&sano(),'si sale otro, siguen los demás');
 nueva(4);junta([0,1]);quitar('b0');hola(1);hola(0);ok(lista().length===2,'quitar al equipo deja fuera a los dos móviles');G.fuera.b0.veto=false;hola(1);ok(lista().length===3&&J(1)&&J(1).g.length===2&&sano(),'y al readmitirlo vuelve entero');
 nueva(4);junta([0,1]);oir({t:'cara',id:'b0',f:'@8'});ok(J(0).f.join()==='@8,@2'&&sano(),'cambiar de personaje dentro del equipo');oir({t:'cara',id:'b2',f:'@2'});ok(J(2).f==='@3','y nadie coge uno del equipo');oir({t:'cara',id:'b2',f:'@12'});ok(J(2).f==='@12'&&sano(),'quien va solo también puede cambiar');
 nueva(3);junta([0,1]);G=JSON.parse(JSON.stringify(G));hola(0);hola(1);ok(lista().length===2&&sano(),'sobrevive a guardar y recargar la tele');
 /* la tele se queda sin red: al volver, el primero que saluda es el de reserva */
 nueva(4);junta([0,1]);J(0).visto=0;G.con.b1.visto=0;hola(1);Juntos.late();ok(J(0)&&!J(1),'tras un corte de la tele no se le quita el móvil a quien contesta');hola(0);Juntos.late();ok(J(0)&&!J(1),'y sigue siendo suyo');
 J(0).visto=0;G.con.b1.des-=7000;Juntos.late();ok(J(1)&&!J(0)&&J(1).cp==='@2'&&sano(),'si de verdad no vuelve, pasa al otro');
 /* un juego que no conoce cambiarId */
 {const A='a'.repeat(16),B='b'.repeat(16);nueva(2);[[A,'Eva','@7'],[B,'Fede','@8']].forEach(([id,n,f])=>oir({t:'hola',id,n,f,ses:id}));Juntos.junta([A,B],[],A);G.d={lleva:A,cola:['b0',A],nota:{[A]:3}};G.nuevo={t:{[A]:{de:A}},n:0};oir({t:'lleva',id:B});
  ok(G.j[B]&&!G.j[A]&&G.d.lleva===B&&G.d.cola[1]===B&&G.d.nota[B]===3&&G.nuevo.t[B].de===B&&!JSON.stringify([G.d,G.nuevo]).includes(A)&&G.con[A].a===B&&sano(),'el relevo llega a lo que guarde cualquier juego nuevo');delete G.nuevo}
 /* mínimos y turnos */
 nueva(4);G.cfg.juegos=['cerca','maletin','quien'];const antes=disponibles().map(j=>j.id).join();junta([0,1]);junta([2,3]);ok(presentes()===2&&disponibles().every(j=>minDe(j)<=2),'los mínimos cuentan equipos: '+antes+' → '+disponibles().map(j=>j.id).join());
 nueva(4);junta([0,1]);G.juego='quien';ok(votable('@1').n==='Ana'&&votable('@2').n==='Berto'&&votable('@3').n==='Carla'&&!votable('b1'),'en ¿Quién de nosotros? se vota a cada persona');
 {const v=new Set();G.juego='dibujo';for(let i=0;i<12;i++)v.add(Dibujo.plantea(lista()).q.split(' ')[2]);ok(['Ana','Berto','Carla','Dani'].every(n=>v.has(n))&&v.size===4,'en El retrato robot se dibuja a cada persona ('+[...v].join(', ')+')')}
 G.juego='bicho';{const d=Impostor.plantea(lista());ok(d.orden.length===3&&d.orden.includes('b0'),'en El impostor el equipo es un jugador')}
 nueva(8);junta([0,1]);ok(!deEquipos(),'con una pareja entre mucha gente suelta cobran todos por orden');Equipos.azar(4);ok(deEquipos(),'con todos en equipos, cobra el que más se acerca');
 /* a media ronda se va el único equipo: las reglas del juego no cambian hasta que acaba */
 nueva(5);junta([0,1]);G.fase='jugar';G.juego='cerca';G.d={q:'q'};G.it={a:1};quitar('b0');ok(G.cfg.eq===1&&G.eqp===1,'a media ronda espera');G.fase='tabla';Equipos.late();ok(G.cfg.eq===0&&sano(),'y al acabar se pone al día');
 /* la isla */
 nueva(6,0,'sala');G.cfg.isla=1;empezar();ok(G.fase==='sala'&&/cuatro equipos/.test($('toast').textContent),'en la isla, con seis sueltos, pide repartirse');if($('equip'))$('equip').close();Equipos.azar(4);empezar();G.isla.guia=0;ok(G.fase==='isla'&&G.isla.f.length===4&&G.isla.f.every(f=>G.j[f.id]),'cuatro equipos, cuatro fichas');
 G.isla.f.forEach((f,k)=>f.pos=5+k);{const T=lista().find(p=>p.g.length===2),U=lista().find(p=>p!==T),po=x=>(G.isla.f.find(f=>f.id===x.id)||{}).pos,a=po(T),b=po(U),m=T.g.find(m=>m.t===T.id);Equipos.mover([m.i],U.id);Isla.late();ok(po(T)===a&&po(U)===b&&G.isla.f.length===4&&sano(),'cambiar a quien contesta de equipo deja las fichas en su casilla');
  ok(/cuatro equipos/.test(Equipos.mover([m.i],'solo'))&&lista().length===4&&sano(),'y no sale una quinta');oir({t:'hola',id:'tarde',n:'Zoe',ses:'t'});Isla.late();Equipos.late();ok(lista().length===4&&G.con.tarde&&G.isla.f.length===4&&sano(),'quien llega tarde a la isla entra en un equipo')}
 G.isla=null;G.cfg.isla=0;if($('equip'))$('equip').close();
 /* motes de los grupos */
 const mote=(i,n,x={})=>oir({t:'mote',id:'b'+i,n,...x}),avisa=()=>$('toast').textContent;
 ok(Juntos.SORPRESA.every(x=>Juntos.corta(x,14)===x)&&new Set(Juntos.SORPRESA).size===Juntos.SORPRESA.length,'los motes sorpresa caben enteros y no se repiten: '+Juntos.SORPRESA.length);
 {const c=Juntos.corta,fam='👨‍👩‍👧‍👦';ok(c('W'.repeat(40))==='W'.repeat(16)&&c(fam.repeat(20))===fam.repeat(5)&&c('🎅'.repeat(20))==='🎅'.repeat(8)&&c('Los Reyes 👑👑👑👑')==='Los Reyes 👑👑👑'&&c('🇪🇸🇪🇸')==='🇪🇸🇪🇸','se corta por letras y emojis enteros');
  ok(c('  a \n\t b  ')==='a b'&&c('\u200b\u202e \u3164')===''&&c('👍'.slice(0,1)+'x')==='x'&&c('z'+'\u0335'.repeat(50)).length<5&&c(null)===''&&c('<b>x</b>')==='‹b›x‹/b›'&&c(c('Los Reyes 👑👑👑👑'))===c('Los Reyes 👑👑👑👑'),'sin caracteres invisibles, vueltas del texto ni etiquetas')}
 nueva(6);junta([0,1]);mote(0,'Los Reyes');ok(J(0).n==='Los Reyes'&&ult.js[0].mo==='Los Reyes'&&ult.js[0].g.length===2&&J(0).f.length===2&&nb(J(0))==='Ana y Berto'&&sano(),'con nombre: el nombre, sus caras y quiénes son');
 junta([2,3]);const nn=J(2).n;mote(2,'los  RÉYES');ok(J(2).n===nn&&/ya está cogido/.test(avisa()),'dos equipos no llevan el mismo, tampoco con tildes o mayúsculas');mote(2,'Elsa');ok(J(2).n===nn,'ni el nombre de un jugador');mote(2,'Sucesos');ok(J(2).n===nn,'ni uno reservado');mote(2,'');ok(J(2).n==='Carla y Dani','sin mote, los nombres');junta([2,5]);ok(J(2).g.length===3&&!J(2).mote,'y se respeta aunque entre alguien: '+J(2).n);
 G.fase='jugar';G.juego='cerca';G.it={q:'x',a:1,nv:1};G.d={q:'x',nom:['Los Reyes','z']};mote(1,'Dúo 🎄');ok(J(0).n==='Dúo 🎄'&&G.d.nom[0]==='Dúo 🎄','a media ronda, y también desde el móvil de reserva');G.fase='ruleta';G.d={};
 G=JSON.parse(JSON.stringify(G));emitir();ok(J(0).n==='Dúo 🎄'&&J(0).mote,'se conserva al recargar la tele');oir({t:'lleva',id:'b1'});ok(J(1).n==='Dúo 🎄','y al cambiar de móvil');
 junta([1,4]);ok(J(1).n==='Dúo 🎄'&&J(1).g.length===3,'si se suma alguien, siguen con su nombre');va(4,'solo');ok(J(1).n==='Dúo 🎄'&&J(4).n==='Elsa','si sale uno, los demás también');Juntos.separa(J(1));ok(J(0).n==='Ana'&&J(1).n==='Berto'&&!J(0).mote&&!J(1).mote&&sano(),'al separarse, cada uno recupera su nombre');
 mote(0,'Solo');ok(J(0).n==='Ana','quien juega solo no se pone mote');
 nueva(4);junta([0,1]);mote(0,'Trío');J(0).visto=0;hola(9,{n:'Trío'});ok(J(0)&&J(0).g&&J(9)&&J(9).n!=='Trío','llamarse como el equipo no da su sitio');
 nueva(5);junta([0,1]);mote(0,'Pavos');quitar('b0');junta([2,3]);mote(2,'Pavos');G.fuera.b0.veto=false;hola(0);ok(J(2).n==='Pavos'&&J(0)&&J(0).n==='Ana y Berto','si al volver su nombre ya lo lleva otro equipo, vuelve con los nombres');
 nueva(3);junta([0,1]);mote(0,'<img src=x onerror=alert(1)>');ok(!/[<>]/.test(J(0).n)&&!document.querySelector('#app img[src=x]'),'una etiqueta no llega a serlo');for(const n of[5,null,{},undefined])mote(0,n);ok(sano(),'mensajes raros');
 /* motes de los equipos */
 nueva(6,2,'sala');G.orden.forEach((i,k)=>G.j[i].e=k%2);const c0=G.orden.map(i=>G.j[i].e).join();mote(0,'Los "A" & B',{eq:1});ok(EQUIPOS[0].n==='Los "A" & B'&&ult.eq[0].n==='Los "A" & B'&&ult.mq.join()==='0'&&/Los &quot;A&quot; &amp; B/.test($('app').innerHTML.replace(/"A"/g,'&quot;A&quot;')),'un equipo cambia su nombre por un mote');
 mote(1,'los "a" & b',{eq:1});ok(EQUIPOS[1].n==='Sucesos','y otro no lo repite');mote(1,'Portada',{eq:1});mote(1,'Ana',{eq:1});ok(EQUIPOS[1].n==='Sucesos'||EQUIPOS[1].n==='Portada','ni el nombre de un jugador');
 G.fase='tabla';pintar();ok($('app').textContent.includes('Los "A" & B'),'sale en la clasificación');G=JSON.parse(JSON.stringify(G));ok(EQUIPOS[0].n==='Los "A" & B','se conserva al recargar');mote(2,'',{eq:1});ok(EQUIPOS[0].n==='Portada','y se puede quitar');
 /* basura */
 nueva(4);{Juntos.junta(['b0','b1'],[],'b0');const f=JSON.stringify(G.j.b0.g);ok(Juntos.oye({t:'cara',id:'b0',k:G.k,a:'g0'})===false&&JSON.stringify(G.j.b0.g)===f,'marcar quién gana en Cara a cara desde el móvil de un equipo no se confunde con cambiar de cara')}
 nueva(8);{const F=()=>lista().filter(p=>p.g).map(p=>p.fe),bien=()=>{const l=F();return l.every(FotoEq.vale)&&new Set(l).size===l.length&&lista().every(p=>p.g||p.fe===undefined)};
  Equipos.azar(4);ok(bien()&&F().length===4,'cada equipo recibe su foto, y ninguna se repite: '+F());const p=lista()[0],q=lista()[1],a=p.fe,li=[1,2,3,4,5,6].find(n=>!F().includes(n)),m=p.g.find(m=>m.t!==p.id).t;
  oir({t:'foto',id:m,f:q.fe});ok(p.fe===a,'la de otro equipo no se puede coger');oir({t:'foto',id:m,f:li});ok(p.fe===li&&bien(),'la cambia cualquiera de sus móviles');for(const f of[0,FotoEq.LISTA.length+1,1.5,'2',null,{},NaN])oir({t:'foto',id:m,f});ok(p.fe===li,'y no acepta números raros');
  const e=JSON.parse(JSON.stringify(G));G={...nuevaPartida(),...e};ok(lista()[0].fe===li&&bien(),'se guarda con la partida');delete lista()[1].fe;Equipos.late();ok(bien(),'una partida guardada sin fotos las recibe');
  Equipos.mover([lista()[1].g[0].i],lista()[0].id);ok(lista()[0].fe===li&&bien(),'al sumarse alguien, el equipo sigue con la suya');Equipos.solos();ok(bien()&&!F().length,'quien va solo no lleva foto');Equipos.deshaz();ok(lista().find(x=>x.fe===li)&&bien(),'y «Deshacer» la devuelve')}
 nueva(8);{Equipos.junta(['b0','b1','b2'],[],'b0');Equipos.junta(['b3','b4'],[],'b3');const x=JSON.stringify(G.j.b0.g);
  oir({t:'va',id:'b5',a:'azar',r:'z1'});oir({t:'va',id:'b5',a:'azar',r:'z1'});ok(G.j.b3.g.length===3&&G.j.b0.g.length===3&&JSON.stringify(G.j.b0.g)===x&&sano(),'«Al azar» desde el móvil: al equipo con menos gente, una sola vez');
  oir({t:'va',id:'b6',a:'azar',r:'z2'});oir({t:'va',id:'b7',a:'azar',r:'z3'});ok(lista().length===2&&lista().every(p=>p.g.length===4)&&sano(),'dos a la vez no descuadran los equipos');
  Equipos.deshaz();Equipos.deshaz();const y=JSON.stringify([G.j.b0.g,G.j.b3.g]);Equipos.apunta([{i:'@11',n:'Rosa',f:'@11'}]);ok(!Equipos.suerte()&&lista().length===2&&!G.sin.length&&lista().reduce((a,p)=>a+p.g.length,0)===9&&JSON.stringify([G.j.b0.g.slice(0,3),G.j.b3.g.slice(0,3)])===y&&sano(),'la tele reparte solo a quien no tiene equipo');
  nueva(3);oir({t:'va',id:'b0',a:'azar'});ok(lista().length===3&&!G.j.b0.g,'sin equipos, «Al azar» no hace nada raro')}
 nueva(4);{const m={t:'va',id:'b0',a:'nuevo',r:'aa'};oir(m);const p=G.j.b0;va(1,'b0',p.n);oir(m);ok(p.g.length===2&&lista().length===3&&G.j.b0===p&&sano(),'una orden repetida por la red solo vale una vez');oir({...m,r:'bb'});ok(p.g.length===1&&lista().length===4&&sano(),'y otra nueva, sí')}
 nueva(3);for(const m of[{t:'va',id:'b0'},{t:'va',id:'b0',a:5},{t:'va',id:'b0',a:{}},{t:'va',id:'b0',a:'b1'},{t:'va',id:'b0',a:'nadie',n:null},{t:'va',id:'nadie',a:'nuevo'},{t:'equipo',id:'b0',n:'x',m:[1]},{t:'junta',id:'b0',ids:['b1']},{t:'lleva',id:'b0'},{t:'lleva',id:'nadie'},{t:'separa',id:'b0'}])oir(m);ok(lista().length===3&&sano()&&!J(0).g,'los mensajes raros no hacen nada');
 /* azar: muchas órdenes seguidas y siempre queda todo en su sitio */
 let mal='';for(let v=0;v<150&&!mal;v++){nueva(8,0,v%2?'sala':'ruleta');Equipos.apunta([0,1,2,3].map(k=>({i:'@'+(k+12),n:'S'+k,f:'@'+(k+12)})));Equipos.olvida();const h=[],R=n=>Math.floor(Math.random()*n),todos=()=>[...lista().flatMap(p=>Equipos.gente(p).map(m=>m.i)),...G.sin.map(m=>m.i)];
  for(let k=0;k<40&&!mal;k++){const c=R(11),a=R(8),l=todos(),i=l[R(l.length)],q=lista()[R(lista().length)];h.push(c+':'+i+'>'+(q&&q.id));
   if(c<3)Equipos.mover([i,l[R(l.length)]],q.id);else if(c===3)Equipos.mover([i],'nuevo');else if(c===4)Equipos.mover([i],'solo');else if(c===5)oir({t:'lleva',id:'b'+a});else if(c===6)hola(a);else if(c===7)Equipos.azar(2+R(4));else if(c===8)Equipos.deshaz();else if(c===9)va(a,q.id,q.n);else if(q&&!Equipos.sinMovil(q)){q.visto=0;Juntos.late();q.visto=Date.now()}
   const t=todos(),tel=lista().flatMap(p=>Equipos.gente(p)).filter(m=>m.t).map(m=>m.t);emitir();const fs=lista().filter(p=>p.g).map(p=>p.fe);if(!sano()||fs.some(n=>!FotoEq.vale(n))||new Set(fs).size!==fs.length||t.length!==12||new Set(t).size!==12||tel.length!==8||new Set(tel).size!==8)mal=h.join(' ')+' → '+t.length+' personas, '+tel.length+' móviles, eq '+G.cfg.eq}}ok(!mal,'6000 órdenes al azar sin perder ni repetir a nadie, con y sin móvil '+mal);
 /* un móvil, en esta misma página, al que los estados le llegan en un orden dado */
 {const llega=()=>{emitir();oirM({...JSON.parse(JSON.stringify(ult)),v:ultV+1})},abierta=()=>!!M.jt&&!!document.querySelector('[data-m="qva"]');nueva(4);Equipos.junta(['b0','b3'],[],'b0');
  M={codigo:G.codigo,id:'b1',n:N[1],quien:'',dentro:true,ses:'s1',ini:Date.now(),redT:Date.now(),red:true,renueva:0,cada:12000};redM={vivo:()=>true,decir(){}};ultV=0;
  llega();ok(abierta(),'a quien va suelto le sale sola «¿En qué equipo vas?»');
  Equipos.mover([Equipos.gente(J(1))[0].i],'b0');llega();ok(!G.j.b1&&G.con.b1&&!abierta(),'si la tele lo mete en un equipo y queda de reserva, se cierra');
  ACM.qabre();ok(abierta(),'y si la abre después a propósito');llega();ok(abierta(),'no se le cierra con el siguiente estado');
  M=E=redM=null;pintar()}
 }catch(e){ok(0,'se corta tras lo anterior: '+e.message+' · aviso «'+$('toast').textContent+'» · '+JSON.stringify(lista().map(p=>[p.id,p.n,p.s])))}
 return o})()
