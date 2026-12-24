/* La isla del turrón con la tele de verdad, jugadores inventados y sin red.
   node pruebas/isla.mjs juego            partidas enteras en todos los modos, con recargas, saltos, bajas, mensajes repetidos y ajustes a mano
   node pruebas/isla.mjs fotos <carpeta>  las pantallas de la tele a 1280×720 y las del móvil a 360×640, y si algo se sale */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),que=process.argv[2]||'juego',dir=process.argv[3];
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const NOM=['Ana','Bartolomé Luis','Concepción Mar','Wenceslao Gómz','Iñaki','Eugenia','Fermín','Maximiliana MM','Úrsula','Julián','Kiko','Leonor','Montserrat','Nicolás','Óscar','Purificación'];
const MESA=`S.muted=true;window.mesa=(n,eq,m=[2])=>{limpiar();G.cfg.isla=1;G.cfg.dur='corta';G.cfg.eq=eq;G.cfg.juegos=JUEGOS.map(j=>j.id);G.j={};G.orden=[];const N=${JSON.stringify(NOM)};let u=0;for(let i=0;i<n;i++){const id='j'+i;G.j[id]={id,n:eq===1?'Equipo '+(i+1):N[i],c:COLORES[i%12],f:'@'+(i+1),s:0,e:eq>1?i%eq:0,visto:Date.now()+9e8,ses:'x'};if(eq===1){G.j[id].m=Array.from({length:m[i%m.length]},()=>{const k=u++%16;return{i:'@'+(k+1),n:N[k],f:'@'+(k+1)}});G.j[id].listo=true;G.j[id].cp=G.j[id].m[0].i}G.orden.push(id)}G.cap='j0';fase('sala')};
 const R=a=>a[Math.floor(Math.random()*a.length)];
 /* contesta lo que toque en el minijuego, como lo haría un móvil */
 window.contesta=()=>{const g=G.juego;if(!['jugar','votar'].includes(G.fase))return;for(const p of juegan()){if(G.resp[p.id]!==undefined)continue;let v;if(g==='time')v={lat:Math.random()*80-30,lon:Math.random()*200-100,y:1900+Math.floor(Math.random()*110)};if(g==='cerca')v=Math.floor(Math.random()*400);if(g==='reto')v=['a'+Math.random(),'pera'];if(g==='quien')v=unMovil()?R(R(lista()).m).i:R(G.orden);if(g==='dibujo')v=G.fase==='votar'?R(G.d.lam):'01AAAAEEEE';if(g==='maletin'){v=p.id===G.d.mira?{t:'0a1b2c3d',m:1}:p.id===G.d.decide?{o:R(['mio','cambio']),ya:1}:R(['mira','decide'])}if(v!==undefined)responder(p,v)}};
 /* un empujón a la partida: lo que haría la gente en cada fase */
 window.empuja=()=>{const f=G.fase;if(f==='isla'){const q=G.isla,t=q.tir,p0=q.paso;if(q.paso==='turno'&&t)oir({t:'isla',id:t.id,n:q.num,a:'tira'});else if(q.paso==='reto'&&t)oir({t:'isla',id:t.id,n:q.num,a:R(['mas','menos'])});else if(q.paso==='duelo')Object.values(q.duo).forEach(d=>d&&oir({t:'isla',id:d.id,n:q.num,a:'cifra',v:Math.round(Math.random()*300)}));else if(!['rueda','anda','cae','cambio'].includes(p0))seguir();if(['rueda','anda','cae','cambio','duelo'].includes(p0)&&G.isla&&G.isla.paso===p0)Isla.avanza()}else if(f==='jugar'||f==='votar'){contesta();if(['jugar','votar'].includes(G.fase))pasarYa()}else if(f==='suspense')revelar();else if(f==='juicio'&&Cara.va()){Cara.acaba(R(Cara.salidas()).k,[G.d.eq[0][0]])}else if(f==='juicio'&&G.juego==='busca'){G.d.op.forEach(o=>o.si=Math.random()<.7);seguir()}else if(f==='elegir')sortear();else seguir()};0`;
const abre=async()=>{await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala,.isla')`);await pg.js(MESA)};
try{
 await pg.di('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});if(que==='juego')await pg.di('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await abre();
 if(que==='juego'){
  for(const[n,eq,m]of[[2,0],[3,0],[4,0],[4,2],[8,2],[9,3],[16,4],[2,1,[1,3]],[4,1,[4]]]){
   const r=await pg.js(`(async()=>{mesa(${n},${eq},${JSON.stringify(m||[2])});const mal=[],juegos=new Set(),pasos=new Set();let g=0,rondas=0;G.cfg.dur='larga';seguir();if(G.fase!=='isla')return{mal:['no empieza: '+G.fase]};const nf=G.isla.f.length;
    while(G.fase!=='podio'&&g++<4000){const f=G.fase+(G.fase==='isla'?G.isla.paso:G.juego);pasos.add(f);if(G.juego)juegos.add(G.juego);if(G.final)mal.push('turrones dobles');if(G.desem)mal.push('desempate');if(['ruleta','tabla'].includes(G.fase))mal.push('sale '+G.fase);if(!document.querySelector('#app section'))mal.push('pantalla vacía en '+f);if(JSON.stringify(window.dicho).includes('"a":'+JSON.stringify((G.isla.preg||{}).a)+',"n"'))mal.push('la respuesta viaja');rondas=G.isla.r;empuja();if(g%25===0)await new Promise(f=>setTimeout(f,0))}
    const c=clasif();if(G.fase!=='podio')mal.push('no acaba: '+G.fase+' '+(G.isla||{}).paso);else if(c[0].s!==G.isla.n)mal.push('gana sin llegar');if(nf!==(${eq}>1?${eq}:${n}))mal.push('fichas '+nf);pasoPodio(3);const t=document.querySelector('.podium');if(!/La cima/.test(t.textContent)||/sabelotodo oficial/.test(t.textContent))mal.push('podio: '+t.textContent.slice(0,80));
    return{mal:[...new Set(mal)],g,rondas,juegos:[...juegos]}})()`);
   nota(!r.mal.length,`${n} ${eq===1?'equipos con un móvil':eq?'personas en '+eq+' equipos':'sueltos'}: ${r.rondas} rondas, ${r.g} pasos, ${(r.juegos||[]).join(' ')} ${r.mal.join(' | ')}`)}
  /* repetidos y de fuera */
  nota(await pg.js(`(()=>{mesa(4,0);seguir();while(G.isla.paso!=='turno')empuja();const q=G.isla,n=q.num,t=q.tir.id,otro=G.orden.find(i=>i!==t);oir({t:'isla',id:otro,n,a:'tira'});if(q.paso!=='turno')return 0;oir({t:'isla',id:t,n,a:'tira'});const x=JSON.stringify(G.isla.sale),p=G.isla.num;oir({t:'isla',id:t,n,a:'tira'});oir({t:'sig',id:'j0',k:G.k,fase:'isla',p:''+n});return G.isla.num===p&&JSON.stringify(G.isla.sale)===x&&G.isla.paso==='rueda'})()`),'solo tira a quien le toca, y un mensaje repetido no hace nada');
  /* recarga en cada paso */
  await pg.js(`mesa(5,3);seguir();0`);const vistos=new Set();let malR='';
  for(let i=0;i<900&&vistos.size<16;i++){
   const p=await pg.js(`(()=>{if(G.fase==='podio'){mesa(5,3);seguir()}const p=G.fase==='isla'?G.isla.paso:G.fase;return p})()`);
   if(!vistos.has(p)&&p!=='cima'&&p!=='suspense'){vistos.add(p);
    const X=`JSON.stringify([G.fase,G.isla.paso,G.isla.f,G.isla.i,G.isla.r,G.isla.sale||0,G.isla.c||0,G.isla.tir||0,G.isla.preg||0])`,A=await pg.js(`emitir();clearTimeout(cierre);window.__x=${X}`);await pg.js('window.vieja=1');await pg.di('Page.reload');await pg.hasta(`!window.vieja&&typeof G!=='undefined'&&G&&red&&enMarcha`);const B=await pg.js(X);if(A!==B&&!['anda','cae','rueda'].includes(p))malR+=p+' ';if(!(await pg.js(`!!document.querySelector('#app section')`)))malR+=p+' vacía ';await pg.js(MESA+`;lista().forEach(p=>p.visto=Date.now()+9e8);0`)}
   await pg.js('empuja();0')}
  nota(!malR,'recargar la tele en '+[...vistos].join(', ')+' conserva la partida '+malR);
  /* bajas, llegadas, saltos y ajustes */
  const r=await pg.js(`(async()=>{const mal=[];const hasta=(p,n=600)=>{while(!(G.fase==='isla'&&G.isla.paso===p)&&n--){if(G.fase==='podio'){return false}empuja()}return n>0};
   for(const p of['mapa','orden','turno','casilla','reto','duelo'])for(let k=0;k<3;k++){mesa(4,0);seguir();for(let z=0;z<9&&!hasta(p);z++){mesa(4,0);seguir()}if(G.fase!=='isla'||G.isla.paso!==p){mal.push('no sale '+p);continue}const v=p==='duelo'&&k?G.isla.c.con:(G.isla.tir||{id:'j1'}).id;quitar(v);if(G.isla.f.some(f=>f.id===v)||G.isla.f.length!==3)mal.push('sigue la ficha quitada en '+p);let g=0;while(G.fase!=='podio'&&g++<3000)empuja();if(G.fase!=='podio')mal.push('se atasca tras quitar en '+p+': '+G.fase+(G.isla||{}).paso)}
   /* se queda sin móvil quien tira: tira otra persona del equipo, y si no hay nadie, la tele */
   mesa(4,2);seguir();hasta('turno');const t=G.isla.tir.id,e=G.j[t].e;G.j[t].visto=0;latido();if(!G.isla.tir||G.isla.tir.id===t||G.j[G.isla.tir.id].e!==e)mal.push('no pasa a otra persona del equipo');lista().filter(p=>p.e===e).forEach(p=>p.visto=0);latido();if(G.isla.tir)mal.push('sin nadie, no tira la tele');Isla.prisa(1);await new Promise(f=>setTimeout(f,2900));if(G.isla.paso==='turno')mal.push('la tele no tira sola');
   /* rota */
   mesa(6,2);seguir();const sale={};let g=0;while(G.fase!=='podio'&&g++<3000){if(G.fase==='isla'&&G.isla.paso==='turno'&&!G.isla.otra){const k=G.isla.tir.id;sale[k]=(sale[k]||0)+1}empuja()}if(Object.keys(sale).length<5)mal.push('no rota: '+JSON.stringify(sale));
   /* llega gente */
   mesa(3,0);seguir();oir({t:'hola',id:'nuevo',n:'Tardón',ses:'q'});G.j.nuevo.visto+=9e8;latido();if(G.isla.f.length!==4)mal.push('quien llega no tiene ficha');oir({t:'hola',id:'nuevo2',n:'Tardona',ses:'q'});G.j.nuevo2.visto+=9e8;latido();if(G.isla.f.length!==4||!G.isla.con.nuevo2)mal.push('la quinta persona no acompaña a nadie');g=0;while(G.fase!=='podio'&&g++<3000)empuja();if(G.fase!=='podio')mal.push('se atasca con gente nueva');
   /* cambia de móvil */
   mesa(4,0);seguir();hasta('turno');const q=G.isla.tir.id,np=G.isla.f.length;cambiarId(q,'otroid');if(G.isla.tir.id!=='otroid'||!G.isla.f.some(f=>f.id==='otroid')||JSON.stringify(G.isla).includes('"'+q+'"'))mal.push('cambiar de móvil pierde la ficha');
   /* saltar */
   for(const[f,c]of[['cartel','juego'],['jugar','ronda'],['jugar','juego'],['reveal','juego']]){mesa(4,0);seguir();g=0;while(G.fase!==f&&g++<50)empuja();saltar(c);if(G.fase!=='isla'||G.isla.paso!=='orden')mal.push('saltar '+c+' en '+f+': '+G.fase);else if(f!=='reveal'&&G.isla.orden.some(o=>o.dados.length>1))mal.push('saltado y con premio')}
   /* repetir, mover, pasar, acabar */
   mesa(8,2);seguir();hasta('turno');const quienT=G.isla.tir.id;empuja();while(!['turno','mapa','casilla'].includes(G.isla.paso))empuja();document.querySelector('[data-is=adm]').click();document.querySelector('#isadm [data-is=repite]').click();if(G.isla.tir.id!==quienT)mal.push('al repetir tira otra persona');
   mesa(4,0);seguir();hasta('turno');const z=JSON.stringify(G.isla.f),i=G.isla.i;empuja();hasta('turno');document.querySelector('[data-is=adm]').click();const B=k=>document.querySelector('#isadm [data-is="'+k+'"]');B('repite').click();if(JSON.stringify(G.isla.f)!==z||G.isla.i!==i||G.isla.paso!=='turno')mal.push('repetir no devuelve la tirada');
   document.querySelector('[data-is=adm]').click();const f0=G.isla.f[0],w=f0.pos;B('m1:'+f0.id).click();B('m1:'+f0.id).click();B('m-1:'+f0.id).click();if(f0.pos!==w+1)mal.push('mover a mano');B('pasa').click();if(G.isla.i!==i+1&&G.isla.paso!=='mapa')mal.push('pasar turno');G.isla.f[2].pos=30;document.querySelector('[data-is=adm]').click();B('fin').click();if(G.fase!=='podio'||clasif()[0].id!==G.isla.f[2].id)mal.push('acabar antes: no gana quien va más arriba');
   pasoPodio(3);await new Promise(f=>setTimeout(f,50));seguir();if(G.fase!=='isla'||G.isla.f.some(f=>f.pos))mal.push('jugar otra vez no empieza de cero');
   /* más de cuatro */
   mesa(9,0);seguir();if(G.fase!=='sala'||G.cfg.eq!==4)mal.push('nueve sueltos no pasan a equipos');seguir();if(G.fase!=='isla'||G.isla.f.length!==4)mal.push('y luego no empieza');mesa(5,1,[2]);seguir();if(G.fase!=='sala')mal.push('cinco equipos de un móvil no caben');
   /* la partida de siempre, igual */
   mesa(4,0);G.cfg.isla=0;seguir();if(G.fase!=='ruleta'||G.isla)mal.push('la ruleta ya no sale');return mal})()`);
  nota(!r.length,'bajas en cada paso, móviles apagados, turnos que rotan, llegadas, saltos, ajustes a mano y vuelta a la ruleta'+(r.length?':\n   '+[...new Set(r)].join('\n   '):''));
 }else{
  fs.mkdirSync(dir,{recursive:true});const saca=async(p,n)=>{const{data}=await p.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))};
  const FUERA=`(()=>{const l=[];document.querySelectorAll('#app :is(button,h2,h3,p,li,.isd,.iscar,.isor>div,.isdu>div,.tira)').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.right>innerWidth+1||r.left<-1||r.top<-1||(!document.body.classList.contains('enmovil')&&r.bottom>innerHeight+1))l.push('fuera '+e.tagName+'.'+e.className+' «'+e.textContent.slice(0,24)+'»')});
   const a=document.getElementById('islad');if(a&&a.scrollHeight>a.clientHeight+2)l.push('no cabe el lado: '+a.scrollHeight+'>'+a.clientHeight);const q=document.querySelector('.isle');if(q&&q.scrollHeight>q.clientHeight+2)l.push('no cabe la leyenda: '+q.scrollHeight+'>'+q.clientHeight);if(document.documentElement.scrollWidth>innerWidth+1)l.push('se desplaza a lo ancho');return l})()`;
  const mv=await br.pagina();await mv.di('Emulation.setDeviceMetricsOverride',{width:360,height:640,deviceScaleFactor:2,mobile:true});
  await mv.ve(s.url+'index.html?m=1#ABCD');await mv.hasta('typeof M!=="undefined"&&M&&redM');
  const movil=async(quien,n)=>{const e=await pg.js(`emitir();JSON.stringify(window.dicho)`);await mv.js(`M.dentro=true;M.id='${quien}';M.mio=true;M.nuevo=false;(()=>{const e=${e};e.v=ultV+1;e.js.forEach(p=>{if(p.id===M.id)p.ses=M.ses});oirM(e)})();0`);await pausa(450);const l=await mv.js(FUERA);nota(!l.length,`móvil ${n}: ${l.length?l.join(' | '):'cabe'}`);await saca(mv,'movil-'+n)};
  const tele=async(n,ms=900)=>{await pausa(ms);const l=await pg.js(FUERA);nota(!l.length,`tele ${n}: ${l.length?l.join(' | '):'cabe'}`);await saca(pg,'tele-'+n)};
  const pre=`G.isla.f.forEach((f,i)=>f.pos=[17,26,9,31][i]);`,para=`Isla.prisa(.001);`;
  await pg.js(`mesa(16,4);pintar();0`);await tele('01-sala');
  await pg.js(para+`seguir();0`);await tele('02-mapa',1900);await movil('j1','02-mapa');
  await pg.js(pre+`G.isla.r=4;lanza0=0;Isla.avanza();0`);await tele('03-cartel',2200);
  await pg.js(`G.d.pts={j0:7,j4:5,j1:3,j2:1};G.d.res=undefined;fase('tabla');0`);await tele('04-orden',2400);await movil('j0','04-orden');
  await pg.js(`Isla.avanza();0`);await tele('05-turno');await movil(await pg.js('G.isla.tir.id'),'05-tira');await movil(await pg.js('lista().find(p=>p.id!==G.isla.tir.id).id'),'05-espera');
  await pg.js(`Isla.avanza();G.isla.sale=[5,3];0`);await pausa(300);await pg.js(`Isla.prisa(.2);G.isla.num++;Isla.pinta();0`);await tele('06-dado',8000);
  for(const[t,x]of[['avanza','q:3'],['retrocede','q:-2'],['duelo','con:"e3"'],['cambio','con:"e1"'],['reto','z:0'],['sorpresa','k:"trineo"']]){await pg.js(para+`G.isla.paso='casilla';G.isla.c={t:'${t}',${x}};G.isla.num++;Isla.pinta();0`);await tele('07-'+t);if(t==='duelo')await movil('j0','07-duelo')}
  await pg.js(`G.isla.paso='casilla';G.isla.c={t:'reto'};Isla.avanza();0`);await tele('08-reto');await movil(await pg.js('G.isla.tir.id'),'08-reto');
  await pg.js(`oir({t:'isla',id:G.isla.tir.id,n:G.isla.num,a:G.isla.preg.a>G.isla.preg.v?'mas':'menos'});0`);await tele('09-retofin');
  await pg.js(`G.isla.paso='casilla';G.isla.c={t:'duelo',con:'e3'};Isla.avanza();0`);await tele('10-duelo');await movil(await pg.js('G.isla.duo[Object.keys(G.isla.duo)[1]].id'),'10-duelo');
  /* quien tarda más no pierde lo escrito cuando contesta el rival ni si la tele cambia de paso */
  {const lento=await pg.js('G.isla.duo[Object.keys(G.isla.duo)[1]].id');await mv.js(`(()=>{const i=$('iscif');i.focus();i.value='12';i.dispatchEvent(new Event('input',{bubbles:true}))})();0`);const da=async()=>{const e=await pg.js('emitir();JSON.stringify(window.dicho)');await mv.js(`(()=>{const e=${e};e.v=ultV+1;e.js.forEach(p=>{if(p.id===M.id)p.ses=M.ses});oirM(e)})();0`);return mv.js(`document.activeElement.id+$('iscif').value`)};
   await pg.js(`(()=>{const k=Object.keys(G.isla.duo)[0];oir({t:'isla',id:G.isla.duo[k].id,n:G.isla.num,a:'cifra',v:5})})();0`);const a1=await da();await pg.js('G.isla.num++;Isla.pinta();0');const a2=await da();nota(a1==='iscif12'&&a2==='iscif12','en el duelo, quien tarda conserva lo escrito y el foco: '+a1+' '+a2);await pg.js('G.isla.resp={};0')}
  await pg.js(`Object.values(G.isla.duo).forEach((d,i)=>oir({t:'isla',id:d.id,n:G.isla.num,a:'cifra',v:G.isla.preg.a+i*7}));0`);await tele('11-duelofin',1500);
  await pg.js(`document.querySelector('[data-is=adm]').click();0`);await tele('12-ajustar');await pg.js(`document.getElementById('isadm').close();G.isla.f[1].pos=G.isla.n;G.isla.gana='e1';G.isla.paso='cima';G.isla.num++;Isla.pinta();0`);await tele('13-cima');
  await pg.js(`podio();pasoPodio(3);0`);await tele('14-podio',3000);await movil('j1','14-podio');
  await pg.js(`mesa(4,0);G.cfg.dur='larga';seguir();G.isla.f.forEach((f,i)=>f.pos=[40,40,41,60][i]);G.isla.num++;Isla.pinta();0`);await tele('15-larga-sueltos',1900);
 }
 nota(!pg.consola.length,'Sin errores en la consola'+(pg.consola.length?': '+[...new Set(pg.consola)].slice(0,4).join(' | '):''));
}catch(e){nota(false,e.stack);console.log([...new Set(pg.consola)].slice(0,4).join('\n'))}
await br.cerrar();s.cerrar();console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
