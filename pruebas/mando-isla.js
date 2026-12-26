/* El mando en la isla (mando.js y Isla.mando): sustituir el minijuego en la ronda, en el duelo y en uno contra todos, y los ajustes del tablero.
   Se ejecuta dentro de la tele (node pruebas/ejecutar.mjs mandos-isla) y devuelve [[bien, texto]…] */
(async()=>{
 const l=[],di=(ok,t)=>l.push([!!ok,t]),pausa=ms=>new Promise(r=>setTimeout(r,ms));S.muted=true;red.fin();window.DICE=[];red={vivo:()=>true,decir(o){DICE.push(JSON.parse(JSON.stringify(o)));if(DICE.length>40)DICE.shift()}};
 const errores=[];addEventListener('error',e=>errores.push(e.message));
 const ID=i=>'abcdef012345678'+i.toString(16);['Ana','Berto','Carla','Dani'].forEach((n,i)=>oir({t:'hola',id:ID(i),n}));
 const vivos=()=>lista().forEach(p=>p.visto=Date.now()+6e5),M=(k,...r)=>{if(!Mando.abierto())Mando.abre('isla');Mando.haz[k](...r)},s=()=>G.isla;
 const nueva=()=>{if(G.pausa)Mando.sigue();vivos();G.fase='sala';G.cfg.isla=1;G.cfg.juegos=JUEGOS.map(j=>j.id);limpiar();fase('ruleta');s().guia=0};
 /* deja la isla en una casilla especial, con la primera ficha de turno */
 const casilla=(paso,con=1)=>{nueva();IslaMotor.ordena(s(),{[ID(0)]:9,[ID(1)]:3,[ID(2)]:2,[ID(3)]:1},Math.random);s().paso=paso;s().num++;s().c={t:paso,con:ID(con),ap:{}};G.fase='isla';Isla.tras()};
 /* juega lo que quede del minijuego, tenga las rondas que tenga: f(n) se llama con cada ronda en marcha y con=1 deja la última en su resultado */
 const acaba=(f,con)=>{for(let n=0;n<30;n++){if(G.fase==='isla')return true;if(G.fase==='reveal'){clearTimeout(tPaso);if(con&&!(typeof Rondas!=='undefined'?Rondas.otra():0))return true;seguir();continue}if(G.fase==='cartel'){seguir();continue}if(G.fase==='elegir'){sortear();if(G.fase==='elegir')plantear();continue}f(n);clearTimeout(cierre);cierre=0}return false};
 const cerca=o=>()=>{lista().forEach((p,i)=>responder(p,G.it.a+o[i]));clearTimeout(cierre);cierre=0;if(G.fase==='jugar')cerrar();if(G.fase!=='reveal')revelar()};
 /* ---- la ronda ---- */
 nueva();Isla.avanza();IslaFx.quita();const j0=G.juego;di(G.fase==='cartel'&&s().paso==='juego','empieza un minijuego');
 M('j',j0==='porc'?'cerca':'porc');di(G.fase==='cartel'&&G.juego!==j0&&s().paso==='juego'&&!s().mini,'antes de empezar: se elige otro y sigue siendo el de la ronda');
 seguir();M('j','cerca'===G.juego?'linea':'cerca');di(G.fase==='cartel'&&s().paso==='juego'&&['cerca','linea'].includes(G.juego),'a medias: se cambia y vuelve a su cartel');
 let ya=G.juego,mal=0;for(let i=0;i<12;i++){M('gira');IslaFx.quita();if(G.juego===ya||s().paso!=='juego'||G.fase!=='cartel')mal++;ya=G.juego}di(!mal,'a suertes sale siempre otro distinto');
 seguir();if(G.fase==='elegir')sortear();M('gana',ID(2));di(G.fase==='reveal'&&G.d.man,'se dice quién ha ganado la ronda');acaba(()=>M('gana',ID(2)));
 di(G.fase==='isla'&&s().paso==='orden'&&s().orden[0].id===ID(2)&&s().orden[0].dados.length===2,'el sustituto cuenta igual: quien gana saca el dado de oro');
 
 nueva();Isla.avanza();IslaFx.quita();M('j','cerca');IslaFx.quita();acaba(cerca([21,14,7,0]));di(s().paso==='orden'&&s().orden[0].id===ID(3)&&s().orden.map(o=>o.dados.length).join('')==='2221','jugado de verdad, el sustituto reparte los dados según el resultado');
 nueva();Isla.avanza();IslaFx.quita();M('j','cerca');IslaFx.quita();acaba(()=>{cerca([21,14,7,0])();Mando.abre('resp');Mando.haz.anu(ID(3));Mando.sigue()});di(s().orden[0].id===ID(2)&&s().orden[3].id===ID(3),'lo que se corrige al ver el resultado cambia los dados: '+s().orden.map(o=>G.j[o.id].n).join(' '));
 nueva();Isla.avanza();IslaFx.quita();M('j','cerca');IslaFx.quita();acaba(()=>{cerca([21,14,7,0])();M('gana',ID(1))});di(s().orden[0].id===ID(1),'y también decir quién gana cuando ya había resultado');
 nueva();Isla.avanza();IslaFx.quita();M('j','todo');IslaFx.quita();acaba(()=>M('gana',ID(1)));di(s().paso==='orden'&&s().orden[0].id===ID(1),'en Todo o nada, quien dice el mando gana el juego');
 /* ---- el duelo ---- */
 casilla('duelo');IslaFx.quita();const d0=G.juego;di(G.fase==='cartel'&&s().mini===d0&&s().paso==='duelo','casilla de duelo con su juego: '+d0);
 const otro=Mando.posibles().find(j=>j.id!==d0&&j.id!=='maletin');M('j',otro.id);di(G.juego===otro.id&&s().mini===otro.id&&s().paso==='duelo','antes de empezar: el duelo se juega a '+otro.id);
 seguir();const ot2=Mando.posibles()[0];M('j',ot2.id);di(G.juego===ot2.id&&s().mini===ot2.id&&s().paso==='duelo'&&G.fase==='cartel','a medias: sigue siendo el duelo, con '+ot2.id);
 seguir();if(G.fase==='elegir')sortear();let c=Mando.candidatos().map(x=>x.id);di(c.join()===[ID(0),ID(1)].join(),'solo se puede dar por ganadora a una de las dos fichas');
 M('gana',ID(1));seguir();di(G.fase==='isla'&&s().paso==='duelofin'&&s().c.gana===ID(1),'gana el duelo quien dice el mando');
 casilla('duelo');IslaFx.quita();seguir();if(G.fase==='elegir')sortear();M('gana','');seguir();di(s().paso==='duelofin'&&(typeof Desempate!=='undefined'?[ID(0),ID(1)].includes(s().c.gana):!s().c.gana),'duelo en empate: nadie avanza, o decide el dado si está desempate.js');
 /* a una cifra, y de ahí a un juego */
 G.cfg.juegos=['cerca'];nueva();G.cfg.juegos=['cerca'];casillaCifra();function casillaCifra(){IslaMotor.ordena(s(),{[ID(0)]:9,[ID(1)]:3},Math.random);s().paso='duelo';s().num++;s().c={t:'duelo',con:ID(1),ap:{}};G.fase='isla';Isla.tras()}
 di(s().paso==='duelo'&&!!s().preg&&G.fase==='isla','sin juegos de duelo marcados, va a una cifra');M('gana',ID(0));di(s().paso==='duelofin'&&s().c.gana===ID(0),'también se decide el duelo a una cifra');
 casillaCifra();M('j','rosco');di(G.fase==='cartel'&&G.juego==='rosco'&&s().mini==='rosco'&&!s().preg,'del duelo a una cifra se pasa a un juego');
 /* ---- uno contra todos ---- */
 G.cfg.juegos=JUEGOS.map(j=>j.id);/* solo si algún juego entra en «uno contra todos» (TABLA de isla.js); ahora, ninguno */if(JUEGOS.some(j=>j.isla==='contra')){casilla('contra');IslaFx.quita();di(G.juego==='trola'&&s().mini==='trola','casilla de uno contra todos');
 M('gira');IslaFx.quita();di(G.juego!=='trola'&&s().mini===G.juego&&s().paso==='contra'&&G.fase==='cartel','antes de empezar: sale otro, '+G.juego);
 M('j','cerca');seguir();M('gana',ID(0));seguir();di(s().paso==='contrafin'&&s().c.ella===1,'gana quien ha caído: cobra ella');
 casilla('contra');IslaFx.quita();seguir();M('j','cerca');di(G.juego==='cerca'&&s().paso==='contra','a medias de la trola se cambia');IslaFx.quita();seguir();lista().forEach((p,i)=>responder(p,G.it.a+[20,5,40,10][i]));clearTimeout(cierre);cerrar();revelar();seguir();
 di(s().paso==='contrafin'&&!s().c.ella&&s().c.caza.slice().sort().join()===[ID(1),ID(3)].join(),'con un juego de los de siempre cobran quienes la superan');}
 /* ---- el tablero ---- */
 nueva();IslaMotor.ordena(s(),{[ID(0)]:9,[ID(1)]:3,[ID(2)]:2,[ID(3)]:1},Math.random);G.fase='isla';Isla.tras();IslaMotor.sigue(s(),Math.random);Isla.tras();di(s().paso==='turno','turno de tirar');
 Mando.abre('isla');di(document.querySelectorAll('#mando .isl li').length===4,'el apartado de la isla enseña las cuatro fichas');Mando.haz.is('1:'+ID(2));Mando.haz.is('1:'+ID(2));di(s().f.find(f=>f.id===ID(2)).pos===2,'mover una ficha dos casillas');Mando.haz.deshace();di(s().f.find(f=>f.id===ID(2)).pos===1,'deshacer mueve una atrás');
 const n0=s().num;Mando.haz.ist(ID(2));di(IslaMotor.actual(s())===ID(2)&&s().paso==='turno'&&s().num>n0&&s().orden[s().i].dados.length===2,'le toca a quien se elige, con sus dados');
 Isla.avanza();for(let i=0;i<60&&!['casilla','turno'].includes(s().paso);i++)Isla.avanza();if(IslaMotor.puedeRepetir(s())){M('isrep');di(s().paso==='turno'&&IslaMotor.actual(s())===ID(2),'repetir la tirada')}
 const v0=IslaMotor.actual(s());M('ispasa');di(IslaMotor.actual(s())!==v0||s().paso==='mapa','pasar el turno');
 if(IslaMotor.puedeAntes){const v1=IslaMotor.actual(s());Mando.abre('isla');const b=document.querySelector('#mando [data-md=isant]');di(!!b&&!b.disabled,'se ofrece volver al turno anterior');Mando.haz.isant();if(G.pausa)Mando.sigue();di(IslaMotor.actual(s())===v0&&s().paso==='turno'&&G.fase==='isla','y vuelve a tirar quien tiró: '+[v0,v1,IslaMotor.actual(s()),s().paso].join());M('deshace');Mando.sigue();di(IslaMotor.actual(s())===v1,'y se deshace')}
 /* ---- el reto ---- */
 const reto=()=>{nueva();IslaMotor.ordena(s(),{[ID(0)]:9},Math.random);s().paso='reto';s().num++;s().c={t:'reto'};G.fase='isla';Isla.tras()};
 reto();M('isreto','1');di(s().paso==='retofin'&&s().c.ok===1,'reto por superado');M('isreto','');di(s().paso==='retofin'&&s().c.ok===0,'y corregido a fallado');
 reto();Mando.abre('isla');const t0=Mando.resta();await pausa(1500);di(t0>1&&Math.abs(Mando.resta()-t0)<.01,'en la isla el tiempo también se para');Mando.haz.t('30');di(Math.abs(Mando.resta()-t0-30)<.1,'+30 s en la isla');Mando.sigue();
 /* lo del motor que aún puede no estar */
 if(!IslaMotor.turnoAntes)di(true,'sin IslaMotor.turnoAntes no se ofrece volver al turno anterior');
 G.isla=null;G.cfg.isla=0;G.fase='sala';di(!errores.length,'sin errores sueltos '+errores.slice(0,4).join(' | '));
 return l})()
