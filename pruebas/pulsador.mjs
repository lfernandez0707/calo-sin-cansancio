/* «El pulsador» sin red, con nombres inventados: comprueba las reglas y saca capturas de la tele y del móvil.
   node pruebas/pulsador.mjs <carpeta> [filtro]     dice también si algo se sale */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),dir=process.argv[2],filtro=new RegExp(process.argv[3]||'.');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(){return{decir(o){window.__e=o},vivo:()=>true,renovar(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();let mal=0;const[TW,TH,MW,MH]=(process.argv[4]||'1280,720,360,640').split(',').map(Number);const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const NOM=['Ana','Bartolomé Luis','Concepción Mar','Wenceslao Gómz','Iñaki','Eugenia','Fermín','Maximiliana MM','Úrsula','Julián','Kiko','Leonor','Montserrat','Nicolás','Óscar','Purificación'];
const MESA=`S.muted=true;window.mesa=(n,eq,m)=>{document.body.className='entele';limpiar();G.cfg.eq=eq||0;G.j={};G.orden=[];const N=${JSON.stringify(NOM)};let u=0;for(let i=0;i<n;i++){const id='j'+i;G.j[id]={id,n:eq===1?'Equipo '+(i+1):N[i],c:COLORES[i%12],f:'@'+(i+1),s:i*2,e:eq>1?i%eq:0,visto:Date.now()+9e8,ses:'x'};if(eq===1){G.j[id].m=Array.from({length:m||3},()=>{const k=u++%16;return{i:'@'+(k+1),n:N[k],f:'@'+(k+1)}});G.j[id].listo=true;G.j[id].cp=G.j[id].m[0].i}G.orden.push(id)}G.cap='j0'};
 window.juega=(g,r)=>{G.juego=g;G.ronda=(r||1)-1;G.hechos=['time',g];ronda();G.hasta=0};
 window.comoMovil=(id,antes)=>{emitir();document.body.className='enmovil';if(!window.tapa){window.tapa=document.createElement('style');tapa.textContent='.enmovil :is(#actor,#iris,#pasar,#fichas,.timeup,#fx,#llena){display:none!important}';document.head.append(tapa)}M={codigo:'ABCD',id,dentro:true,n:G.j[id].n,ses:'x',red:true,ini:Date.now()};env=pend=null;fin=0;ultT=Date.now()+9e8;mvTipo='';E=window.__e;if(antes)antes();pintarM();mvMira=()=>{}};0`;
const FUERA=`(()=>{const l=[],f=document.getElementById('fichas'),mov=document.body.classList.contains('enmovil'),tope=mov?1e9:f&&!f.hidden?f.getBoundingClientRect().top:innerHeight;document.querySelectorAll('#app :is(button,b,p,h2,h3,li,.ans,.fl,svg)').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('svg')!==e&&e.closest('svg'))return;if(r.right>innerWidth+1||r.left<-1||r.bottom>tope+2||r.top<-1)l.push('fuera '+e.tagName+' «'+e.textContent.slice(0,25)+'»')});if(mov&&document.documentElement.scrollWidth>innerWidth)l.push('se desplaza de lado');return[...new Set(l)]})()`;
const J=`mesa(5);juega('pulsador',1);Pulsador.avanza();`,JE=`mesa(8,3);juega('pulsador',1);Pulsador.avanza();`,PON=(t,q)=>`G.d.tipo='${t}';G.d.oye=0;G.d.tit='¿Qué película es?';G.d.q=${JSON.stringify(q)};pintar();`;
const LARGA='Un ogro solo quiere recuperar la tranquilidad de su ciénaga y acaba rescatando a una princesa con un burro que no calla.';
const T=[
 ['cartel',0,`mesa(8);G.juego='pulsador';G.fase='cartel';pintar()`,1500],['listo',0,`mesa(8);juega('pulsador',1)`,700],['suena',0,J],
 ['suena16',0,`mesa(16);juega('pulsador',1);Pulsador.avanza()`],['peli',0,`mesa(16);juega('pulsador',1);Pulsador.avanza();${PON('peli',LARGA)}`],
 ['pistas',0,`mesa(8);juega('pulsador',1);Pulsador.avanza();G.d.oye=0;G.d.pis=PULSA.quien[17].q;pintar()`],
 ['pulsado',0,JE+`Pulsador.oye({t:'pul',a:'pulsa',id:'j1',k:G.k,v:G.d.v,ms:300})`,700],['sabido',0,JE+`Pulsador.oye({t:'pul',a:'pulsa',id:'j1',k:G.k,v:G.d.v,ms:300});setTimeout(()=>Pulsador.acierta(),400)`,2600],
 ['sabido-largo',0,`mesa(16);juega('pulsador',1);G.pul.x=PULSA.cancion.find(x=>/marcha nupcial/.test(x.r));Pulsador.avanza();Pulsador.avanza()`],['final-largo',0,`mesa(16);juega('pulsador',1);G.pul.l=['cancion','cancion','suena','cancion'].map((t,i)=>PULSA[t].slice().sort((a,b)=>b.r.length-a.r.length)[i%3]);G.pul.x=G.pul.l[0];for(let n=0;n<4;n++){Pulsador.avanza();JUEGOS.find(j=>j.id==='pulsador').mando.pon('tu','j'+[7,3,2,7][n]);Pulsador.acierta();Pulsador.avanza()}`,2500],
 ['ruleta',0,`mesa(8);G.hechos=[];G.cfg.juegos=['pulsador','cerca','bomba','time'];G.fase='ruleta';pintar()`,1200],
 ['m-reserva',1,`mesa(4);juega('pulsador',1);Pulsador.avanza();G.j.j1.g=[{i:'@2',n:'Ana',f:'@2',t:'j1'},{i:'@3',n:'Luis',f:'@3',t:'r9'}];G.con={r9:{a:'j1',ses:'x',visto:Date.now()+9e8}};comoMovil('j1',()=>{M.id='r9'})`],
 ['final',0,`mesa(16);juega('pulsador',1);for(let n=0;n<4;n++){Pulsador.avanza();G.pul.c={};JUEGOS.find(j=>j.id==='pulsador').mando.pon('tu','j'+n%3);Pulsador.acierta();Pulsador.avanza()}`,2500],
 ['m-espera',1,`mesa(5);juega('pulsador',1);comoMovil('j1')`,500],['m-suena',1,J+`comoMovil('j1')`],['m-mando',1,J+`comoMovil('j0')`],
 ['m-tu',1,JE+`JUEGOS.find(j=>j.id==='pulsador').mando.pon('tu','e1');comoMovil('j1')`],['m-juez',1,JE+`JUEGOS.find(j=>j.id==='pulsador').mando.pon('tu','e1');comoMovil('j0')`],
 ['m-no',1,J+`JUEGOS.find(j=>j.id==='pulsador').mando.pon('tu','j1');Pulsador.falla();Pulsador.avanza();comoMovil('j1')`],['m-sabido',1,J+`Pulsador.avanza();comoMovil('j1')`]
];
/* el sonido: suena, se para al pulsar, sigue donde iba y no queda nada al acabar. Mide la salida de la tele */
const SONIDO=`(async()=>{const l=[],di=(ok,t)=>l.push([!!ok,t]),pausa=ms=>new Promise(r=>setTimeout(r,ms));S.muted=false;A();await pausa(200);const an=ac.createAnalyser();an.fftSize=32768;ac.tope.connect(an);const d=new Float32Array(an.fftSize),oye=()=>{an.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((a,x)=>a+x*x,0)/d.length)},cresta=()=>Math.max(...d.map(Math.abs));
 const pon=x=>{G.pul.x=x;G.pul.pos=0;G.d.no=[];G.d.oye=1};mesa(3);juega('pulsador',1);pon(PULSA.cancion.find(x=>/Danubio/.test(x.r)));Pulsador.avanza();await pausa(1900);const a=oye(),c=cresta();di(a>.02&&c<.95,'la canción suena: '+a.toFixed(3)+', pico '+c.toFixed(2));
 oir({t:'pul',a:'pulsa',id:'j1',k:G.k,v:G.d.v,ms:900});di(G.pul.pos>1.2&&G.pul.pos<2.6,'se para al pulsar, en el segundo '+G.pul.pos.toFixed(1));await pausa(2600);const b=oye();di(b<a/2,'silencio para contestar: '+b.toFixed(4));Pulsador.falla();const p0=G.pul.pos;await pausa(3600);di(G.d.paso==='suena'&&oye()>.02,'tras el rebote vuelve a sonar');
 S.muted=true;await pausa(300);S.muted=false;await pausa(1200);di(oye()>.01,'al quitar el silencio, sigue');Mando.abre();await pausa(1500);di(oye()<a/6,'con la partida parada, callada');Mando.sigue();await pausa(1300);di(oye()>.02,'al seguir, suena');Pulsador.avanza();await pausa(200);
 const fallan=[];for(const x of PULSA.suena)for(const e of new Set(x.e)){const r=await fetch('sonidos/efectos/'+e+'.mp3');if(!r.ok)fallan.push(e)}di(!fallan.length,'están las grabaciones '+fallan);
 const w=()=>{const n=8000*6,b=new DataView(new ArrayBuffer(44+n));'RIFF'.split('').forEach((c,i)=>b.setUint8(i,c.charCodeAt()));b.setUint32(4,36+n,1);'WAVEfmt '.split('').forEach((c,i)=>b.setUint8(8+i,c.charCodeAt()));b.setUint32(16,16,1);b.setUint16(20,1,1);b.setUint16(22,1,1);b.setUint32(24,8000,1);b.setUint32(28,8000,1);b.setUint16(32,1,1);b.setUint16(34,8,1);'data'.split('').forEach((c,i)=>b.setUint8(36+i,c.charCodeAt()));b.setUint32(40,n,1);for(let i=0;i<n;i++)b.setUint8(44+i,128+60*Math.sin(i/6));return new Blob([b],{type:'audio/wav'})};
 montar('ambiente',{b:w(),n:'Una de prueba.mp3'});montar('tension',{b:w(),n:'tension.mp3'});juega('pulsador',1);G.pult=null;Pulsador.plantea();const x=G.pul.l.find(o=>o.au);di(x&&x.r==='Una de prueba','la canción guardada en la tele entra en la tanda');pon(x);Pulsador.avanza();await pausa(900);di(!AU.ambiente.a.paused&&AU.ambiente.a.volume>.3,'y suena');oir({t:'pul',a:'pulsa',id:'j1',k:G.k,v:G.d.v,ms:900});di(AU.ambiente.a.paused,'y se para al pulsar');
 saltar('juego');await pausa(400);di(AU.ambiente.a.paused||MUS.cur==='ambiente','al saltar el juego no se queda sonando');return l})()`;
/* las reglas, dentro de la tele */
const REGLAS=`(async()=>{const l=[],di=(ok,t)=>l.push([!!ok,t]),pausa=ms=>new Promise(r=>setTimeout(r,ms)),M1=()=>JUEGOS.find(j=>j.id==='pulsador').mando,pu=(id,ms,v)=>oir({t:'pul',a:'pulsa',id,k:G.k,v:v===undefined?G.d.v:v,ms});
 const cuenta=Object.values(PULSA).reduce((a,x)=>a+x.length,0);di(cuenta>=80&&Object.values(PULSA).flat().every(x=>x.r&&(x.m||x.q||x.e)),'hay '+cuenta+' cosas que adivinar');
 di(PULSA.cancion.every(x=>{const n=Pulsador.notas(x.m);return n.length>=8&&n.every(o=>!o.n||o.n>44&&o.n<92)}),'las melodías se leen enteras y ninguna se va de tono');
 const R=Object.values(PULSA).flat().map(x=>x.r);di(new Set(R).size===R.length,'ninguna respuesta repetida');
 const limpiaG=()=>{mesa(4);juega('pulsador',1)};limpiaG();
 di(G.d.paso==='listo'&&G.fase==='jugar','empieza en «atentos»');const r=G.pul.x.r,viaja=()=>{emitir();return JSON.stringify(window.__e)};
 di(!viaja().includes(JSON.stringify(r).slice(1,-1)),'la respuesta no viaja en «atentos»');pu('j1',10);await pausa(350);di(G.d.paso==='listo','pulsar antes no da el turno');
 Pulsador.avanza();di(G.d.paso==='suena'&&!viaja().includes(r)&&!document.body.innerText.includes(r),'suena y la respuesta no está ni en la tele ni en los móviles');
 await pausa(700);pu('j1',650);await pausa(100);pu('j2',500);di(G.d.paso==='suena','espera un poco antes de decidir');await pausa(300);di(G.d.paso==='pulsado'&&G.d.tu==='j2','gana quien pulsó antes aunque llegue después: '+G.d.tu);
 di(quedan()<=5&&quedan()>=4,'cinco segundos para decirlo');Pulsador.oye({t:'pul',a:'si',id:'j3',k:G.k,v:G.d.v});di(G.d.paso==='pulsado','solo decide quien administra');
 oir({t:'pul',a:'no',id:'j0',k:G.k,v:G.d.v});di(G.d.paso==='listo'&&G.d.no[0]==='j2','rebote');await pausa(1200);di(G.d.paso==='suena','sigue sonando');pu('j2',5);await pausa(400);di(G.d.paso==='suena','quien ha fallado no puede');
 await pausa(1500);pu('j3',0);await pausa(60);pu('j1',Date.now()-G.pul.t-1000);await pausa(400);di(G.d.tu==='j3','el tope al retardo: '+G.d.tu);
 oir({t:'pul',a:'si',id:'j0',k:G.k,v:G.d.v});di(G.d.paso==='sabido'&&G.d.sol===r&&G.d.ac.j3===1&&document.body.innerText.toLowerCase().includes(r.toLowerCase().slice(0,8)),'acierta y sale la respuesta');
 M1().pon('ac','j1');di(G.d.ac.j1===1&&!G.d.ac.j3,'el mando corrige quién acertó');M1().pon('ac','j3');
 const v0=G.d.v;Pulsador.avanza();di(G.d.n===1&&G.d.paso==='listo','pasa a la siguiente');Pulsador.avanza();pu('j1',5,v0);await pausa(350);di(G.d.paso==='suena','un toque de antes no vale');
 pu('j1',50);await pausa(400);G.hasta=Date.now()-1;Pulsador.vence();di(G.d.paso==='pulsado'&&G.d.tarde,'al acabar los cinco segundos deja decir si vale');await pausa(3400);di(G.d.paso==='listo'&&G.d.no.includes('j1'),'y si nadie dice nada, rebota solo');
 await pausa(1100);for(const i of['j0','j2','j3']){for(let k=0;k<30&&G.d.paso!=='suena';k++)await pausa(100);pu(i,60);await pausa(400);Pulsador.falla()}di(G.d.paso==='sabido'&&!G.d.gana,'si fallan todos, sale la respuesta');
 Pulsador.avanza();Pulsador.avanza();const t0=G.hasta;para1();function para1(){Mando.abre()}const p0=G.d.paso;await pausa(1200);di(G.pausa&&G.d.paso===p0,'el mando para la partida');Mando.sigue();await pausa(200);di(G.hasta-t0>900,'y el reloj no corre');
 pu('j1',60);await pausa(400);Pulsador.acierta();Pulsador.avanza();Pulsador.avanza();pu('j3',60);await pausa(400);Pulsador.acierta();const s0=lista().map(p=>p.s);Pulsador.avanza();
 di(G.fase==='reveal'&&G.d.pts.j3===4&&G.d.pts.j1===2&&!G.d.pts.j0,'reparto por aciertos: '+JSON.stringify(G.d.pts));M1().pon('ac','j1');await pausa(50);di(G.fase==='reveal'&&G.d.pts.j1===4&&G.d.pts.j3===2,'corregir con los turrones dados: '+JSON.stringify(G.d.pts)+' '+lista().map((p,i)=>p.s-s0[i]));
 mesa(6,2);juega('pulsador',2);Pulsador.avanza();pu('j3',60);await pausa(400);di(G.d.tu==='e1','por equipos, el turno es del equipo');oir({t:'pul',a:'no',id:'j0',k:G.k,v:G.d.v});await pausa(1300);pu('j1',5);await pausa(350);di(G.d.paso==='suena','todo el equipo que falla espera');
 G.con={r9:{a:'j2',ses:'y',visto:0}};pu('r9',80);await pausa(400);di(G.d.tu==='e0','el móvil de reserva también pulsa');Pulsador.acierta();
 Pulsador.avanza();Pulsador.avanza();quitar('j5');di(G.fase==='jugar'&&G.d.paso==='suena','se va alguien y sigue');document.querySelector('[data-pu=toca]').click();await pausa(400);di(G.d.paso==='pulsado','sin móvil, se toca el nombre en la tele');
 document.querySelector('[data-pu=ver]').click();di(document.body.innerText.toLowerCase().includes(G.pul.x.r.toLowerCase().slice(0,6)),'enseñar la respuesta para decidir');Pulsador.falla();di(G.d.paso==='sabido','y entonces ya no hay rebote');
 for(let k=0;k<20&&G.fase!=='reveal';k++)cerrar();di(G.fase==='reveal','cerrando siempre se llega al final');
 juega('pulsador',1);cambiar();function cambiar(){otra(true)}di(G.fase==='jugar'&&G.d.paso==='listo'&&G.d.n===0,'cambiar pone otra tanda');saltar('ronda');di(G.juego!=='pulsador'||G.d.n===0||G.fase!=='jugar','se puede saltar la ronda');
 return l})()`;
try{
 fs.mkdirSync(dir,{recursive:true});let era=-1;
 if(filtro.test('reglas')){await pg.ve(s.url+'index.html?reglas#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);await pg.js(MESA);for(const[ok,t]of await pg.js(REGLAS))nota(ok,t);await pg.js('localStorage.clear();sessionStorage.clear();0')}
 if(filtro.test('sonido')){await pg.ve(s.url+'index.html?sonido#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);await pg.js(MESA);for(const[ok,t]of await pg.js(SONIDO))nota(ok,t);await pg.js('Storage.prototype.setItem=()=>{};localStorage.clear();sessionStorage.clear();0')}
 for(const[n,mov,prep,ms]of T){if(!filtro.test(n))continue;
  if(era!==mov||!mov){await pg.di('Emulation.setDeviceMetricsOverride',mov?{width:MW,height:MH,deviceScaleFactor:2,mobile:true}:{width:TW,height:TH,deviceScaleFactor:1,mobile:false});
   if(era!==mov){if(era>=0){await pg.js('Storage.prototype.setItem=()=>{};localStorage.clear();sessionStorage.clear();0')}await pg.ve(s.url+'index.html?'+n+'#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);await pg.js(MESA)}era=mov}
  await pg.js(prep+';0');await pausa(ms||900);const l=await pg.js(FUERA);nota(!l.length,`${n}: ${l.length?l.slice(0,5).join(' | '):'cabe'}`);const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))}
 nota(!pg.consola.length,'Sin errores en la consola'+(pg.consola.length?': '+pg.consola.slice(0,3).join(' | '):''));
}catch(e){nota(false,e.message)}
await br.cerrar();s.cerrar();console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
