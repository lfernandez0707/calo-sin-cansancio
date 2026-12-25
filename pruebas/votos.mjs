/* Las votaciones sin árbitro (votos.js), sin red y con nombres inventados: node pruebas/votos.mjs <carpeta>. Usa la mesa de pulsador.mjs */
import fs from 'fs';import path from 'path';import{fileURLToPath,pathToFileURL}from 'url';
const aqui=path.dirname(fileURLToPath(import.meta.url)),t=fs.readFileSync(path.join(aqui,'pulsador.mjs'),'utf8').replace(/\r/g,''),i=t.indexOf('try{\n fs.mkdirSync'),j=t.indexOf('await br.cerrar()');
const PRUEBA=`(async()=>{window.SIN=1;const l=[],di=(ok,t)=>l.push([!!ok,t]),pausa=ms=>new Promise(r=>setTimeout(r,ms));let seq=Date.now();
 const voto=(id,x,f=1)=>oir({t:'voto',id,k:G.k,x,f,s:++seq}),toca=id=>oir({t:'cara',id,k:G.k,a:'sig',p:G.d.paso}),aJuicio=()=>{for(let n=0;n<60&&G.fase==='jugar';n++)toca('j'+(1+n%3))},ya=async()=>{for(let k=0;k<30&&G.fase==='juicio';k++)await pausa(100)};
 const sinPub=[],malos=[];for(const n of[3,4,5,8])for(const g of JUEGOS.filter(x=>Cara.es(x.id))){mesa(n);G.cfg.juegos=[g.id];if(minDe(g)>n)continue;juega(g.id,1);if(G.fase!=='jugar'){malos.push(g.id+n+G.fase);continue}
  aJuicio();if(G.fase!=='juicio'||!G.d.vt||G.d.juez){malos.push(g.id+n+' no vota');continue}if(Votos.gusto(g.id)&&G.d.f!=='todos'&&!G.d.solo)sinPub.push(g.id+n+G.d.f);
  const v=(G.d.solo||G.orden).slice(),k=G.d.ops[0].k;v.forEach(i=>voto(i,[k]));await ya();if(G.fase!=='reveal'||!Object.keys(G.d.pts).length||G.d.vt||!document.querySelector('.rev,.hoja'))malos.push(g.id+n+' acaba en '+G.fase)}
 di(!malos.length,'los juegos en persona se llevan y se votan con los móviles, sin el que administra: '+malos);di(!sinPub.length,'donde se vota lo que más gusta siempre hay público: '+sinPub);
 const cara=(id,n)=>{mesa(n);juega(id,1);aJuicio()};
 cara('c_torre',4);const k0=G.d.ops.map(o=>o.k);voto('j0',['g0']);voto('j1',['g0']);voto('j2',['g1']);await pausa(1300);di(G.fase==='juicio','espera a que voten todos');voto('j2',['g0']);voto('j2',['trampa']);const s0=seq;oir({t:'voto',id:'j3',k:G.k,x:['g1'],f:1,s:++seq});await ya();di(G.fase==='reveal'&&/^¡Gana/.test(G.d.sol),'gana la mayoría: '+G.d.sol);
 cara('c_torre',4);voto('j0',['g0']);voto('j1',['g0']);voto('j2',['g1']);voto('j3',['g1']);await ya();di(G.d.sol==='¡Empate!','a igualdad de votos, empate');
 cara('c_torre',4);voto('j0',['g1']);G.hasta=Date.now()-1;latido();di(G.fase==='reveal'&&/Gana/.test(G.d.sol),'si se acaba el tiempo, vale lo votado');cara('c_torre',4);G.hasta=Date.now()-1;latido();di(G.fase==='reveal','y si no vota nadie, sigue');
 cara('c_robar',4);['r0','r0','rn','rn'].forEach((x,i)=>voto('j'+i,[x]));await pausa(1300);di(G.fase==='juicio'&&G.d.rv===1&&!Object.keys(G.vot).length,'repartir o robar: sin acuerdo se vota otra vez');['r0','r0','rn','rn'].forEach((x,i)=>voto('j'+i,[x]));await ya();di(G.fase==='reveal','y la segunda vez se cierra');
 cara('c_torre',4);const w=G.v;for(let k=0;k<4;k++)latido();di(G.d.juez===''&&G.fase==='juicio','no se busca juez');voto('j0',['g0']);voto('j1',['g0']);voto('j2',['g0']);G.j.j3.visto=0;latido();await ya();di(G.fase==='reveal','si se va quien faltaba, se cierra');
 /* reto */
 mesa(4);juega('reto',1);responder(G.j.j0,['pera','uva','xx']);responder(G.j.j1,['pera','kiwi']);responder(G.j.j2,['higo','yy']);responder(G.j.j3,['coco']);cerrar();di(G.fase==='juicio'&&G.d.vt==='reto','el reto se vota');
 voto('j1',['n:j0:2'],0);voto('j1',['n:j0:2','n:j2:1']);voto('j2',['n:j0:2']);voto('j0',['n:j0:1']);voto('j3',[]);await ya();const op=i=>G.d.op.find(o=>o.id===i).items;di(op('j0')[2].no&&!op('j0')[1].no&&!op('j2')[1].no&&op('j0')[0].rep&&G.fase==='reveal','cae lo que tacha más de la mitad de los demás');
 /* busca */
 mesa(4);juega('busca',1);di(G.d.sale.length===4&&!G.d.juez,'en «Busca y trae» salen los cuatro');di(!/Juzga /.test(document.getElementById('app').innerText),'y no hay juez');['j0','j1','j2','j3'].forEach(i=>responder(G.j[i],1));if(G.fase==='jugar')cerrar();di(G.d.vt==='busca','se vota');
 voto('j0',['n:j1','o:j0']);voto('j1',['o:j2']);voto('j2',['n:j1','o:j3']);voto('j3',['n:j1','o:j2']);await ya();di(G.fase==='reveal'&&!G.d.op.find(o=>o.id==='j1').si&&G.d.ori==='j2'&&!G.d.pts.j1&&G.d.pts.j2===5,'vale, original y turrones: '+JSON.stringify(G.d.pts)+G.d.ori);
 mesa(2);juega('busca',1);di(G.fase==='jugar'&&G.d.sale.length===2,'con dos también se puede');
 /* a mano alzada */
 mesa(4);juega('quien',1);di(G.d.mano===1,'con cuatro, a mano alzada');G.orden.forEach(i=>responder(G.j[i],'j2'));if(G.fase==='jugar')cerrar();di(G.d.vt==='quien','se dice en el móvil quién ha salido');['j2','j2','j1','j2'].forEach((x,i)=>voto('j'+i,[x]));await ya();di(G.d.votos&&G.d.votos.j2&&!G.d.votos.j1&&Object.keys(G.d.pts).length===4,'y cobra quien apostó bien');
 /* por equipos: el público son los demás */
 mesa(6,1,[2]);juega('c_anuncio',1);aJuicio();{const van=G.d.eq.flat(),com=lista().filter(p=>p.m.some(m=>van.includes(m.i))).map(p=>p.id);di(G.d.vt&&G.d.solo&&G.d.solo.length===4&&!G.d.solo.some(i=>com.includes(i)),'un móvil por equipo: votan los que no compiten: '+G.d.solo+' / '+com)}
 mesa(2,1,[2]);di(minDe(juego('c_anuncio'))>2,'con dos móviles de equipo no sale lo que se vota por gusto');mesa(6,2);di(minDe(juego('c_anuncio'))>6&&minDe(juego('c_robar'))<=6,'ni con dos equipos; lo demás sí');
 mesa(9,3);juega('c_anuncio',1);aJuicio();{const e=new Set(G.d.eq.flat().map(i=>G.j[i].e));di(G.d.solo&&G.d.solo.length===3&&G.d.solo.every(i=>!e.has(G.j[i].e)),'con tres equipos vota el que no compite: '+G.d.solo)}
 /* con árbitro, como siempre */
 window.SIN=0;cara('c_torre',4);for(let n=0;n<30&&G.fase==='jugar';n++)Cara.avanza();di(G.fase==='juicio'&&!G.d.vt&&G.d.juez==='j0','con árbitro lo marca quien administra');mesa(4);juega('busca',1);di(G.d.juez&&G.d.sale.length===3,'y en «Busca y trae» hay juez');window.SIN=1;return l})()`;
const CARA=(id,x)=>`window.SIN=1;mesa(4);juega('${id}',1);for(let n=0;n<60&&G.fase==='jugar';n++)Cara.avanza();${x||''}`,BU=`window.SIN=1;mesa(4);juega('busca',1);['j0','j1','j2','j3'].forEach(i=>responder(G.j[i],1));if(G.fase==='jugar')cerrar();`,RE=`window.SIN=1;mesa(4);juega('reto',1);G.orden.forEach((i,k)=>responder(G.j[i],['pera','uva '+k,'melocotón en almíbar','kiwi '+k,'higo chumbo']));if(G.fase==='jugar')cerrar();`,QU=`window.SIN=1;mesa(4);juega('quien',1);G.orden.forEach(i=>responder(G.j[i],'j2'));if(G.fase==='jugar')cerrar();`;
const CAP=[['v-torre',0,CARA('c_torre')],['v-anuncio',0,CARA('c_anuncio')],['v-robar',0,CARA('c_robar')],['v-busca',0,BU],['v-buscando',0,`window.SIN=1;mesa(4);juega('busca',1);`],['v-reto',0,RE],['v-quien',0,QU],
 ['mv-torre',1,CARA('c_torre',"comoMovil('j1');M.dentro=true")],['mv-labios',1,"window.SIN=1;mesa(4);juega('c_labios',1);Cara.avanza();comoMovil('j1')"],['mv-busca',1,BU+"comoMovil('j1')"],['mv-reto',1,RE+"comoMovil('j1')"],['mv-quien',1,QU+"comoMovil('j1')"],['mv-buscando',1,"window.SIN=1;mesa(4);juega('busca',1);comoMovil('j1')"]];
const f=path.join(aqui,'_votos.mjs');
fs.writeFileSync(f,t.slice(0,i)+`
try{fs.mkdirSync(dir,{recursive:true});const abre=async()=>{await pg.ve(s.url+'index.html?v'+Math.random()+'#tele');await pg.hasta("typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')");await pg.js(MESA)},limpio=()=>pg.js('Storage.prototype.setItem=()=>{};localStorage.clear();sessionStorage.clear();0');
 if(!/^m?v-/.test(process.argv[3]||'')){await pg.di('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await abre();for(const[ok,x]of await pg.js(${JSON.stringify(PRUEBA)}))nota(ok,x);await limpio()}
 let era=-1;if(process.argv[3]!=='reglas')for(const[n,mov,prep]of ${JSON.stringify(CAP)}){if(era!==mov){await pg.di('Emulation.setDeviceMetricsOverride',mov?{width:360,height:640,deviceScaleFactor:2,mobile:true}:{width:1280,height:720,deviceScaleFactor:1,mobile:false});if(era>=0)await limpio();await abre();era=mov}
  await pg.js('document.body.className="entele";'+prep+';0');await pausa(1100);const l=await pg.js(FUERA);nota(!l.length,n+': '+(l.length?l.slice(0,5).join(' | '):'cabe'));const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))}
 nota(!pg.consola.length,'Sin errores en la consola'+(pg.consola.length?': '+pg.consola.slice(0,3).join(' | '):''));
}catch(e){nota(false,e.message)}
`+t.slice(j));
process.on('exit',()=>fs.rmSync(f,{force:true}));await import(pathToFileURL(f).href);
