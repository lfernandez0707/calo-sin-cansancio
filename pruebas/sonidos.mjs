/* Los sonidos grabados con la tele de verdad, sin red ni móviles. Un minuto.
   node pruebas/sonidos.mjs [carpeta para la captura de la página de escucha] */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8'),a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process),servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a)+';return servir')(http,fs,path,zlib,RAIZ);
let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
/* archivos: están todos, ninguno sobra, y caben */
const js=fs.readFileSync(path.join(RAIZ,'sonidos.js'),'utf8'),cre=fs.readFileSync(path.join(RAIZ,'sonidos/CREDITOS.md'),'utf8'),hay=d=>fs.readdirSync(path.join(RAIZ,'sonidos',d)).map(f=>f.replace('.mp3',''));
const ef=hay('efectos'),mu=hay('musica'),peso=['efectos','musica'].flatMap(d=>hay(d).map(f=>fs.statSync(path.join(RAIZ,'sonidos',d,f+'.mp3')).size)).reduce((x,y)=>x+y,0);
nota(peso<25e6,`${ef.length} efectos y ${mu.length} temas, ${(peso/1e6).toFixed(1)} MB`);nota([...ef,...mu].every(n=>js.includes(`'${n}'`)&&cre.includes('`'+n+'`')),'cada archivo se usa y está en los créditos '+[...ef,...mu].filter(n=>!js.includes(`'${n}'`)||!cre.includes('`'+n+'`')));
const s=await servir();let sin='',lento=0;s.cambia=(p,b)=>{if(lento&&p.includes('/musica/')){const t=Date.now();while(Date.now()-t<lento);}return sin&&p.includes(sin)?Buffer.from('nada'):p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(){},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>"abcdefghjkmnpqrstuvwxyz23456789"[x%31]).join("");'+b.toString().split(/\r?\n/).filter(l=>/^(const|function) (?!azar|conectar)/.test(l)).join('\n')):b};
const br=await navegador(''),pg=await br.pagina(),T=x=>pg.hasta(`Sonidos.ahora().tema==='${x}'&&Sonidos.TEMAS['${x}'].f.includes(Sonidos.ahora().suena)&&Sonidos.ahora().suena`,7000).catch(async()=>'NO: '+JSON.stringify(await pg.js('Sonidos.ahora()')));
const abre=async()=>{await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);await pg.js(`A();0`)};
try{
 await abre();const pide=s.pedidos.filter(p=>p.p.includes('/sonidos/'));
 await pg.hasta(`Sonidos.ahora().listos>40`,15000);nota(!s.pedidos.some(p=>/musica\/libres/.test(p.p)),'las grabaciones de reserva no se descargan');
 const faltan=await pg.js(`(()=>{const l=Object.values(Sonidos.EFECTOS).flatMap(e=>e.f);return l.filter(n=>!Sonidos.dispara(n,{vol:0}))})()`);nota(!faltan.length,'todos los efectos se descomprimen en el navegador '+faltan);
 let v=await T('sala');nota(v==='sala','en la sala suena «'+v+'»');
 /* los momentos de una partida: la situación se pone a mano, sin que la tele la mande ni la guarde */
 await pg.js(`emitir=()=>{};Isla.late=()=>{};0`);
 const paso=async(js,t,q)=>{await pg.js(js+';0');const v=await T(t);nota(!String(v).startsWith('NO'),`${q}: ${t} (${v})`)};
 await paso(`G.isla=null;music('intro');G.fase='ruleta'`,'navidad','ruleta');
 await paso(`G.juego='cerca';G.hasta=Date.now()+60000;music('tension');G.fase='jugar'`,'tranquilo','juego de pensar');
 await paso(`G.hasta=Date.now()+9000`,'ultimos','quedan nueve segundos');
 await paso(`G.hasta=0;music('ambiente');G.fase='reveal'`,'resultados','resultados');
 await paso(`G.juego='pesa';G.hasta=Date.now()+60000;music('tension');G.fase='jugar'`,'rapido','juego de correr');
 await paso(`G.desem={ids:[]}`,'duelo','desempate');
 await paso(`G.desem=null;G.hasta=0;G.fase='isla';G.isla={paso:'orden',f:[{id:'a',pos:3}],ctrl:[],orden:[{id:'a'}],i:0,n:40,c:{}};music('ambiente')`,'montana','tablero, isla única');
 for(const[p,t]of[[3,'isla'],[45,'feria'],[100,'montana']])await paso(`G.isla.n=120;G.isla.f[0].pos=${p}`,t,'isla de la casilla '+p);
 await paso(`G.isla.paso='turno'`,'turno','te toca');
 await paso(`G.isla.ctrl=[{pos:100}]`,'reto','le toca un reto');await pg.js('G.isla.ctrl=[];0');
 await paso(`G.isla.paso='casilla';G.isla.c={t:'cvoro'}`,'cueva','la cueva');
 await paso(`G.isla.paso='turno';G.isla.c={};music('tension')`,'cima','cerca de la cima');
 nota(await pg.js(`Sonidos.isla('cima',{f:[],c:{}})===false&&Sonidos.isla('turno',{f:[],c:{}})===true`),'la cima sigue soltando el confeti de isla.js');
 await paso(`G.isla=null;G.fase='tabla';music('ambiente')`,'tabla','clasificación');
 /* cada juego, con su carácter: que exista, y que no sean todos iguales */
 const car=await pg.js(`JSON.stringify(JUEGOS.map(j=>[j.id,Sonidos.caracter(j.id)]))`).then(JSON.parse);nota(new Set(car.map(c=>c[1])).size>=8,'los juegos se reparten '+new Set(car.map(c=>c[1])).size+' temas');
 await paso(`G.juego='maletin';G.hasta=Date.now()+60000;music('tension');G.fase='jugar'`,'intriga','el maletín');await paso(`G.juego='busca'`,'mover','busca y trae');
 await pg.js(`G.juego='c_cancion';0`);await pausa(700);nota(await pg.js('Sonidos.ahora().nivel<.01'),'al cantar, callada');await pg.js(`G.juego='rosco';0`);await pausa(700);nota(await pg.js('Sonidos.ahora().nivel===.4'),'en el rosco, más baja');
 await paso(`G.isla=null;G.fase='podio';music('intro',true)`,'victoria','podio');
 await paso(`music('cueva')`,'cueva','pedir un tema por su nombre');nota(await pg.js(`MUS.cur==='ambiente'`),'por debajo sigue siendo uno de los tres de siempre');
 /* bajada con un efecto, silencio y volumen */
 await pg.js(`Sonidos.pon('pena');0`);await pausa(150);const n1=await pg.js('Sonidos.ahora().nivel');nota(n1<.5,'la música baja con un efecto ('+n1+')');await pausa(5200);nota(await pg.js('Sonidos.ahora().nivel===1'),'y vuelve');
 await pg.js(`Sonidos.pon('aplauso');silencio(true);0`);nota(await pg.js(`(()=>{const a=Sonidos.ahora();fanfare();drumroll(1);Sonidos.pon('victoria');return !a.suena&&!a.efectos&&!Sonidos.ahora().efectos})()`),'sin sonido no suena nada');
 await pg.js('silencio(false);0');v=await T('cueva');nota(v==='cueva','al volver a ponerlo sigue la música');await pg.js('music(null);0');await pausa(200);nota(await pg.js('!Sonidos.ahora().suena'),'music(null) la para');
 nota(await pg.js(`Sonidos.revela({a:3},false,3)&&Sonidos.pon('redoble',{seg:1})&&Sonidos.toques([0,.1])&&!Sonidos.pon('no existe')`),'los efectos por su nombre');
 await pg.js(`G.juego='crono';G.fase='jugar';G.desem=null;Sonidos.corta();fanfare();0`);nota(await pg.js('!Sonidos.ahora().efectos'),'el cronómetro ciego, callado');
 nota(!pg.consola.length,'sin errores '+pg.consola.slice(0,3));
 /* si no bajan las grabaciones */
 pg.consola.length=0;sin='/sonidos/';await pg.di('Network.clearBrowserCache');await pg.js('sessionStorage.clear();localStorage.clear();0');await pg.ve('about:blank');await abre();await pausa(2500);
 nota(await pg.js(`(()=>{let n=0;const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){n++;return o.call(this)};for(const k of ['victoria','pena','acierto','fallo','empate','redoble','tictac','dado','avanza','retrocede','cambio','pozo','turno','aplauso'])if(!Sonidos.pon(k))return false;return n>20})()`),'sin grabaciones, los efectos generados');
 await pg.hasta(`canal&&!canal.a.paused`,9000).then(()=>nota(1,'sin grabaciones, la música de reserva'),()=>nota(0,'sin grabaciones no hay música'));sin='';
 /* la página de escucha */
 pg.consola.length=0;await pg.di('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});await pg.di('Network.clearBrowserCache');await pg.ve(s.url+'pruebas/sonidos.html');await pg.hasta(`document.querySelectorAll('.fila').length>40`);
 await pg.js(`document.querySelector('[data-u="isla"]').click();0`);await pg.hasta(`Sonidos.ahora().suena==='isla'`,8000);await pausa(5000);const q=await pg.js('Sonidos.ahora().seg');nota(q<3,'escuchar la unión: da la vuelta ('+q.toFixed(1)+' s)');
 if(process.argv[2]){const r=await pg.di('Page.captureScreenshot',{format:'png'});fs.mkdirSync(process.argv[2],{recursive:true});fs.writeFileSync(path.join(process.argv[2],'escucha.png'),Buffer.from(r.data,'base64'))}
 await pg.js(`document.querySelector('[data-no="turno"]').click();document.querySelector('[data-e="pena-1"]').click();0`);await pausa(1200);nota(await pg.js(`Sonidos.fuera().join()==='turno'&&sale.value.includes('turno')&&ahora.textContent==='Suena: el tablero de la isla'&&Sonidos.ahora().efectos===1&&document.documentElement.scrollWidth<=innerWidth`),'descartar, y cabe en el móvil');nota(!pg.consola.length,'la página, sin errores '+pg.consola.slice(0,3));
 /* red lenta: el segundo tema tarda dos segundos y no puede volver el primero. Y se oye uno descartado */
 lento=2000;await pg.js(`document.querySelector('[data-m="turno"]').click();0`);await pausa(1500);await pg.hasta(`Sonidos.ahora().suena==='turno'`,6000).then(()=>nota(1,'con la red lenta suena el pedido, aunque esté descartado'),()=>nota(0,'con la red lenta suena otro'));await pausa(1300);nota(await pg.js(`Sonidos.ahora().suena==='turno'`),'y no salta a otro');lento=0;
 /* la portada en grande y en móvil, y las páginas aparte */
 await pg.di('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await pg.ve(s.url+'index.html');await pg.hasta(`document.querySelector('.portal')`);await pg.js(`document.querySelector('.portal h1').click();0`);await pausa(1200);nota(await pg.js('!Sonidos.ahora().tema'),'en el móvil no hay música');
 await pg.di('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await pg.ve('about:blank');await pg.ve(s.url+'index.html');await pg.hasta(`document.querySelector('.portal')`);await pg.js(`document.querySelector('.portal h1').click();0`);v=await T('sala');nota(v==='sala','portada en la tele: '+v);
 for(const[p,t]of[['amigo','regalos'],['cara','sala'],['clave','sala'],['mision','mision']]){pg.consola.length=0;await pg.ve('about:blank');await pg.ve(s.url+p+'.html'+(p==='clave'?'#tele':''));await pg.hasta(`document.querySelector('#app').children.length&&window.Sonidos`);await pausa(400);await pg.js(`document.body.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));0`);v=await T(t);nota(v===t,p+'.html: '+v);
  if(p!=='cara'){await pg.js('sonidoya.click();0');await pausa(600);nota(await pg.js('!Sonidos.ahora().suena'),p+': se quita con su botón');await pg.js('sonidoya.click();0')}const q=pg.consola.filter(x=>!/404|WebSocket|mqtt/i.test(x));nota(!q.length,p+': sin errores '+q.slice(0,2));
  if(process.argv[2]){const r=await pg.di('Page.captureScreenshot',{format:'png'});fs.mkdirSync(process.argv[2],{recursive:true});fs.writeFileSync(path.join(process.argv[2],p+'.png'),Buffer.from(r.data,'base64'))}}
}catch(e){nota(0,e.stack)}finally{await br.cerrar();s.cerrar()}
console.log(mal?`\n${mal} mal`:'\nTodo bien');process.exit(mal?1:0);
