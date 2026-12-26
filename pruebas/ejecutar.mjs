/* Lanza las pruebas sin ventana, con Chrome o Edge y sin instalar nada (Node 22 o más nuevo).
   node pruebas/ejecutar.mjs                 todos los casos simulados
   node pruebas/ejecutar.mjs doce recarga    solo esos
   node pruebas/ejecutar.mjs real            completa y caido-real, por los servidores MQTT públicos
   node pruebas/ejecutar.mjs version         sin conexión y cambio de versión (sw.js)
   node pruebas/ejecutar.mjs consumo         carga inicial y fluidez (a solas: mide tiempos)
   node pruebas/ejecutar.mjs turnos          ¿Verdad o trola?: rondas, turnos, equipos y sorteo, sin móviles
   node pruebas/ejecutar.mjs encuestas       La encuesta: banco, agrupar, bandos, robo y secretos, sin móviles
   node pruebas/ejecutar.mjs cuelas          Cuela la trola: banco, votos, turrones y equipos, sin móviles
   node pruebas/ejecutar.mjs pruebas         botón «Probar»: todos los juegos, sin móviles; la partida queda como estaba
   node pruebas/ejecutar.mjs mandos          el mando de la tele en todos los juegos, sin móviles; por trozos, mandos 0|2|1 [1|2]. Y mandos-isla, mandos-recarga, mandos-corrige [1|2] (lo que se corrige con el resultado en pantalla), y mandos-turnos y mandos-fases 0, 2 y 1 (equipos), que se pueden lanzar a la vez
   node pruebas/ejecutar.mjs memoria         memoria de la tele en 120 rondas
   node pruebas/ejecutar.mjs fallos          fallos conocidos del juego: ¿siguen ahí? */
import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import zlib from 'node:zlib';
import{spawn}from'node:child_process';import{fileURLToPath}from'node:url';
const RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),pausa=ms=>new Promise(r=>setTimeout(r,ms));
const TIPOS={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};

/* servidor como GitHub Pages: gzip, ETag y diez minutos de caché. "cambia" altera lo publicado sin tocar los archivos */
async function servir(){
 const s={cambia:null,caido:false,colgado:false,presas:[],pedidos:[]};
 const h=http.createServer((q,r)=>{
  if(s.caido){q.socket.destroy();return}
  let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(RAIZ,p);
  if(!f.startsWith(RAIZ+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);r.end();return}
  let b=fs.readFileSync(f);if(s.cambia)b=Buffer.from(s.cambia(p,b));if(s.caido){q.socket.destroy();return}if(s.colgado){s.presas.push(q.socket);return}
  const t=TIPOS[path.extname(f)]||'application/octet-stream',c={'Content-Type':t,'Cache-Control':'max-age=600',ETag:'"'+zlib.crc32(b)+'"'};
  if(q.headers['if-none-match']===c.ETag){s.pedidos.push({p:q.url,n:0});r.writeHead(304,c);r.end();return}
  if(/text|javascript|json/.test(t)){b=zlib.gzipSync(b);c['Content-Encoding']='gzip'}
  s.pedidos.push({p:q.url,n:b.length});r.writeHead(200,c);r.end(b)});
 await new Promise(ok=>h.listen(0,'127.0.0.1',ok));s.url='http://127.0.0.1:'+h.address().port+'/';s.cerrar=()=>{h.closeAllConnections();h.close()};return s}

async function navegador(marca=''){
 const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(x=>x&&fs.existsSync(x));
 if(!exe)throw Error('No encuentro Chrome: pon su ruta en la variable CHROME');
 const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'calo-prueba-'));
 const p=spawn(exe,['--headless=new','--remote-debugging-port=0','--user-data-dir='+perfil,'--no-first-run','--mute-audio','--window-size=1280,900','--disable-background-timer-throttling','--disable-renderer-backgrounding','about:blank'],{stdio:'ignore'});
 const f=path.join(perfil,'DevToolsActivePort');for(let i=0;i<150&&!fs.existsSync(f);i++)await pausa(100);await pausa(200);
 const [puerto,ruta]=fs.readFileSync(f,'utf8').trim().split('\n'),ws=new WebSocket(`ws://127.0.0.1:${puerto}${ruta.trim()}`);
 await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
 let n=0;const esp=new Map(),oyen=new Set();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const x=esp.get(m.id);esp.delete(m.id);m.error?x.no(Error(m.error.message)):x.ok(m.result)}else oyen.forEach(f=>f(m))};
 const di=(method,params={},sessionId)=>new Promise((ok,no)=>{const id=++n;esp.set(id,{ok,no});ws.send(JSON.stringify({id,method,params,sessionId}))});
 return{di,
  async pagina(){
   const{targetId}=await di('Target.createTarget',{url:'about:blank'}),{sessionId}=await di('Target.attachToTarget',{targetId,flatten:true});
   const pg={consola:[],di:(m,p)=>di(m,p,sessionId),
    async ve(url){await pg.di('Page.navigate',{url})},
    async js(expression){const r=await pg.di('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value},
    async hasta(x,ms=20000){const t=Date.now();for(;;){try{const v=await pg.js(x);if(v)return v}catch(e){}if(Date.now()-t>ms)throw Error('No llega: '+x);await pausa(150)}},
    cerrar:()=>di('Target.closeTarget',{targetId})};
   oyen.add(m=>{if(m.sessionId!==sessionId)return;
    if(m.method==='Runtime.consoleAPICalled'){const t=m.params.args.map(a=>a.value??a.description??'').join(' ');if(t.startsWith('[prueba]'))console.log((marca&&marca.padEnd(12))+t.slice(8));else if(m.params.type==='error')pg.consola.push(t)}
    if(m.method==='Runtime.exceptionThrown')pg.consola.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
    if(m.method==='Log.entryAdded'&&m.params.entry.level==='error'&&!/^https:\/\/audio-ssl\.itunes\.apple\.com\//.test(m.params.entry.url||'')/* una canción a medio bajar al cambiar de juego: es la red, no la web */)pg.consola.push(m.params.entry.text+' '+(m.params.entry.url||''))});
   for(const d of['Page','Runtime','Log','Network'])await pg.di(d+'.enable');return pg},
  async cerrar(){try{await di('Browser.close')}catch(e){}await Promise.race([new Promise(r=>p.once('exit',r)),pausa(5000)]);if(p.exitCode===null)p.kill();await pausa(300);try{fs.rmSync(perfil,{recursive:true,force:true,maxRetries:5})}catch(e){}}}}

const notas=[];const nota=(ok,t)=>{notas.push(ok);console.log((ok?'✓ ':'✗ ')+t)};

/* cada caso en su propio navegador, varios a la vez */
async function casos(s,lista){
 const cola=[...lista],uno=async()=>{for(let c;c=cola.shift();){const b=await navegador(lista.length>1?c:'');
  const pg=await b.pagina();await pg.ve(s.url+'pruebas/partida.html?caso='+c);
  let r;try{r=await pg.hasta('window.RESULTADO',570000)}catch(e){r={ok:false,fallos:[e.message]}}
  /* con un servidor caído el navegador siempre anota el intento fallido */
  const raros=pg.consola.filter(t=>!(c==='caido-real'&&t.includes('ws://127.0.0.1:9')));if(raros.length)console.log(c+' · consola del navegador:\n   '+[...new Set(raros)].slice(0,8).join('\n   '));
  /* la descarga cortada de una canción es de fuera: se enseña, pero no suspende */const graves=raros.filter(t=>!(t.includes('ERR_CONTENT_LENGTH_MISMATCH')&&t.includes('https://audio-ssl.itunes.apple.com/')));nota(r.ok&&!graves.length,`CASO ${c} (${r.seg} s)${r.ok?'':' — '+(r.fallos||[]).join(' | ')}`);await b.cerrar()}};
 await Promise.all(Array.from({length:Math.max(1,Math.min(5,os.cpus().length>>1))},uno));
}

async function version(b,s){
 /* misma web publicada como versión A y luego B: cambia ?v= y el contenido de un script y una hoja */
 const publica=(v,x='')=>s.cambia=(p,t)=>p==='/index.html'?String(t).replace(/\?v=\d+/g,'?v='+v):p==='/comun.js'?t+`\n;window.VERSION='${v}${x}';`:p==='/sala.css'?t+`\n:root{--version:${v}}`:t;
 const pg=await b.pagina(),abre=async q=>{await pg.ve('about:blank');await pg.ve(s.url+(q||''))};
 const ve=()=>pg.js(`({js:window.VERSION,css:getComputedStyle(document.documentElement).getPropertyValue('--version').trim(),ok:!!document.querySelector('#crea'),mapa:!!window.MAPA,sw:!!navigator.serviceWorker.controller,letras:document.fonts.size})`);
 const guarda=v=>pg.hasta(`(async()=>{const c=await caches.open('calo:/:web-1'),i=await c.match('${s.url}index.html');return !!i&&(await i.text()).includes('comun.js?v=${v}')&&!!(await c.match('${s.url}comun.js?v=${v}'))&&!!(await c.match('${s.url}lib/mapa.js'))})()`,30000);
 publica(101);await abre('?sw=si');await guarda(101);await pausa(2500);let v=await ve();
 nota(v.js==='101'&&v.ok,'primera visita: carga la versión 101 y la guarda');
 const tras=n=>s.pedidos.slice(n).reduce((a,x)=>a+x.n,0);
 let n=s.pedidos.length;await abre();await pg.hasta('window.MAPA&&document.querySelector("#crea")');await pausa(800);v=await ve();
 nota(v.sw&&tras(n)<3000,`segunda visita: desde la copia, baja ${tras(n)} bytes del sitio`);
 s.caido=true;await pg.di('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});pg.consola.length=0;
 let t=Date.now();await abre();await pg.hasta('document.querySelector("#crea")&&window.MAPA');v=await ve();
 nota(v.js==='101'&&v.css==='101'&&v.letras>0,`sin conexión: abre completa en ${Date.now()-t} ms, con sus letras`);
 s.caido=false;await pg.di('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 publica(102);await abre();await pg.hasta('document.querySelector("#crea")');v=await ve();
 nota(v.js==='102'&&v.css==='102','versión nueva: sale en la siguiente apertura');await guarda(102);await pausa(500);
 nota(!(await pg.js(`caches.open('calo:/:web-1').then(c=>c.keys()).then(k=>k.some(x=>x.url.includes('v=101')))`)),'la versión vieja se borra de la copia');
 /* se publica la 103 y la red muere a media descarga: sin red debe salir la 102 entera, nunca una mezcla */
 publica(103);const c103=s.cambia;s.cambia=(p,b)=>{if(p==='/tele.js')s.caido=true;return c103(p,b)};
 await abre();await pausa(2500);s.caido=true;await abre();await pg.hasta('document.querySelector("#crea")');v=await ve();
 nota(v.js==='102'&&v.css==='102','descarga cortada a medias: sin red sigue saliendo entera la anterior ('+v.js+'/'+v.css+')');
 s.caido=false;publica(103);await abre();await pg.hasta('document.querySelector("#crea")');v=await ve();nota(v.js==='103','al volver la red entra la 103');
 /* red que se queda colgada: a los 6 s sale la copia */
 await guarda(103);s.colgado=true;t=Date.now();await abre();await pg.hasta('document.querySelector("#crea")',15000);const col=Date.now()-t;s.colgado=false;s.presas.splice(0).forEach(x=>x.destroy());/* la red vuelve: las conexiones muertas se cierran */nota(col>5000&&col<9000,`red colgada: sale la copia a los ${(col/1000).toFixed(1)} s`);
 const claves=await pg.js(`caches.keys().then(async k=>{const o=[];for(const n of k)for(const q of await(await caches.open(n)).keys())o.push(q.url);return o})`);
 nota(!claves.some(u=>/\.bin/.test(u)),'la música cifrada no se guarda ('+claves.length+' archivos en la copia)');
 pg.consola.splice(0);await abre('?sw=no');await pausa(5000);
 nota(await pg.js(`(async()=>!(await navigator.serviceWorker.getRegistrations()).length&&!(await caches.keys()).length)()`),'?sw=no lo apaga y borra las copias');
 await abre('?sw=si');await guarda(103);const base=s.cambia;s.cambia=(p,b)=>p==='/sw.js'?String(b).replace('ACTIVO=true','ACTIVO=false'):base(p,b);
 await abre();await pg.hasta(`(async()=>!(await caches.keys()).length)()`,15000);nota(true,'publicar ACTIVO=false lo apaga en todos');
 nota(!pg.consola.length,'sin errores en consola'+(pg.consola.length?': '+pg.consola.join(' | '):''));s.cambia=null;await pg.cerrar();
}

/* tele de verdad con ocho jugadores de mentira y sin red; ronda1(juego) juega una ronda de golpe */
async function teleSola(b,s){
 const pg=await b.pagina();await pg.ve(s.url+'#tele');await pg.hasta('typeof G!=="undefined"&&G&&red');
 await pg.js(`S.muted=false;red.fin();red={vivo:()=>true,decir(){}};
  const nn=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo'];nn.forEach((n,i)=>oir({t:'hola',id:'b'+i,n}));A();
  window.cuadros=()=>new Promise(ok=>{const d=[];let u=performance.now(),t0=u;requestAnimationFrame(function f(t){d.push(t-u);u=t;t-t0<2500?requestAnimationFrame(f):ok(d.slice(1))})});
  window.ronda1=g=>{lista().forEach(p=>p.visto=Date.now());if(G.juego!==g||G.ronda>=3){G.juego=g;G.ronda=0}ronda();
   if(g==='trola'){G.d.visto=1;cerrar();cerrar();cerrar();lista().forEach((p,i)=>responder(p,i%2?'verdad':'trola'));cerrar();Trola.oye(G.j[G.d.prota],{a:'fin',v:'verdad'});return}
   lista().forEach((p,i)=>{if(g!=='bicho')responder(p,{time:{lat:i*9-30,lon:i*30-100,y:1950+i*5},cerca:i*30,reto:['a'+i,'b'],quien:'b'+(i%3)}[g])});cerrar();while(g==='bicho'&&G.fase==='jugar')cerrar();if(G.fase==='votar'){lista().forEach((p,i)=>responder(p,'b'+((i+1)%8)));cerrar()}if(g==='bicho'&&G.fase==='jugar')cerrar();if(G.fase==='juicio')seguir()};1`);
 return pg;
}

async function consumo(b,s){
 for(const [quien,hash]of[['tele','#tele'],['móvil','#ZZZZ']]){
  const pg=await b.pagina();let bytes=0,n=0;const g={};const url={};
  await pg.di('Network.setCacheDisabled',{cacheDisabled:true});
  /* 4G floja y procesador de móvil o tele barata */
  await pg.di('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6e6/8*1,uploadThroughput:750e3/8});await pg.di('Emulation.setCPUThrottlingRate',{rate:4});
  s.pedidos.length=0;const t=Date.now();await pg.ve(s.url+hash);await pg.hasta(quien==='tele'?'document.querySelector("#qr canvas,#qr img")':'document.querySelector("#nom")',60000);const listo=Date.now()-t;
  await pg.hasta('window.MAPA',60000);const todo=Date.now()-t;await pausa(1500);
  for(const p of s.pedidos){bytes+=p.n;g[p.p.split('?')[0]]=p.n;n++}
  const fcp=await pg.js(`(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime|0`);
  console.log(`\n${quien}: ${n} archivos propios, ${(bytes/1024).toFixed(0)} KB comprimidos. A 1,6 Mb/s y procesador 4× más lento: primer dibujo ${fcp} ms, usable ${listo} ms, mapa ${todo} ms`);
  console.log('  más pesados: '+Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+(v/1024).toFixed(0)+' KB').join(', '));await pg.cerrar()}
 const pg=await teleSola(b,s);await pg.di('Emulation.setCPUThrottlingRate',{rate:4});
 /* sin ventana el navegador fija su propio ritmo de imágenes: lo que se compara es cuánto trabaja el hilo principal */
 await pg.di('Performance.enable');const met=async()=>Object.fromEntries((await pg.di('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 console.log('\nTrabajo de la tele con procesador 4× más lento y 8 jugadores (% del hilo principal ocupado; a partir de 60 % se nota):');
 const esc={'sala quieta':'fase("sala")','ruleta girando':'(G.hechos=[],fase("ruleta"),girar())','pregunta':'(G.juego="cerca",G.ronda=0,ronda())','solución con mapa':'ronda1("time")','tabla':'fase("tabla")','podio con confeti':'podio()'};
 for(const[k,x]of Object.entries(esc)){await pg.js(`${x};1`);await pausa(k.startsWith('podio')?1000:300);const a=await met();const d=(await pg.js('cuadros()')).sort((p,q)=>p-q);const z=await met(),t=z.Timestamp-a.Timestamp,pc=n=>Math.round((z[n]-a[n])/t*100);
  console.log(`  ${k.padEnd(18)} ${String(pc('TaskDuration')).padStart(3)} % (código ${pc('ScriptDuration')}, estilos ${pc('RecalcStyleDuration')}, colocación ${pc('LayoutDuration')}); imagen más lenta ${d.at(-1).toFixed(0)} ms`);if(k.startsWith('ruleta'))await pausa(4000)}
 console.log('  coste por llamada (ms): '+await pg.js(`(()=>{const m=(f,n=20)=>{const t=performance.now();for(let i=0;i<n;i++){f();document.body.offsetHeight}return +((performance.now()-t)/n).toFixed(1)};fase('sala');const o={};o['pintar sala con QR']=m(pintar);G.juego='cerca';G.ronda=0;ronda();o['pintar pregunta']=m(pintar);o['fichas (en cada respuesta y cada 3 s)']=m(fichas);o['emitir']=m(emitir);ronda1('time');o['pintar solución con mapa']=m(pintar,8);return JSON.stringify(o)})()`));
 if(pg.consola.length)console.log('  consola: '+[...new Set(pg.consola)].join('\n   '));await pg.cerrar();
}

/* 120 rondas aceleradas en una sola tele, sin móviles: unas seis partidas enteras */
async function memoria(b,s){
 const pg=await teleSola(b,s);
 const mide=async()=>{await pg.di('HeapProfiler.collectGarbage');await pg.di('HeapProfiler.collectGarbage');const m=await pg.di('Runtime.getHeapUsage'),d=await pg.di('Memory.getDOMCounters');return{MB:+(m.usedSize/1048576).toFixed(1),nodos:d.nodes,oyentes:d.jsEventListeners}};
 await pg.js('fase("tabla")');await pausa(4000);
 console.log('\nMemoria de la tele:');console.log('  al empezar '+JSON.stringify(await mide()));
 for(let v=1;v<=4;v++){await pg.js(`(async()=>{for(let i=0;i<30;i++){ronda1(['time','cerca','trola','reto','bicho','quien'][Math.floor(i/3)%6]);await new Promise(r=>setTimeout(r,350))}fase('tabla')})()`);await pausa(4000);console.log(`  tras ${v*30} rondas `+JSON.stringify(await mide()))}
 const est=await pg.js('JSON.stringify(G).length');console.log('  estado guardado: '+est+' bytes');
 if(pg.consola.length)console.log('  consola: '+[...new Set(pg.consola)].join('\n   '));await pg.cerrar();
}

/* Fallos conocidos del juego: dice si siguen ahí. No cuentan como prueba fallida */
async function fallos(b,s){
 const pg=await b.pagina(),di=(sigue,t)=>console.log((sigue?'SIGUE      ':'ARREGLADO  ')+t);
 await pg.ve(s.url+'#tele');await pg.hasta('typeof G!=="undefined"&&G&&red');await pg.js(`S.muted=true;red.fin();window.ENV=[];red={vivo:()=>true,decir(o){ENV.push(JSON.parse(JSON.stringify(o)))}};oir({t:'hola',id:'a',n:'Ana'});oir({t:'hola',id:'b',n:'Berto'});seguir();1`);
 let r=await pg.js(`(()=>{const antes=$('wheel').querySelectorAll('text').length;oir({t:'hola',id:'c',n:'Carla'});return[antes,$('wheel').querySelectorAll('text').length,disponibles().length]})()`);
 di(r[1]!==r[2],`ruleta: entra el tercero y hay ${r[1]} sectores pintados para ${r[2]} juegos posibles`);
 r=await pg.js(`(()=>{G.j.c.visto=0;return disponibles().filter(j=>j.min>2).map(j=>j.id)})()`);di(r.length,'con 2 presentes y 1 ausente la ruleta aún ofrece: '+(r.join(', ')||'nada'));
 r=await pg.js(`(()=>{G.j.a.s=7;G.j.a.visto=0;oir({t:'hola',id:'a2',n:'Ana'});return lista().filter(p=>/^Ana/.test(p.n)).map(p=>p.n+':'+p.s)})()`);di(r.length>1,'jugador que vuelve sin memoria (otro navegador): '+r.join(' y '));
 r=await pg.js(`(()=>{lista().forEach(p=>p.visto=Date.now());G.juego='bicho';G.ronda=0;ENV.length=0;ronda();const e=ENV.at(-1);return !!(e.d.pal&&e.d.bicho)})()`);di(r,'la palabra y quién es el bicho raro viajan a todos los móviles');
 r=await pg.js(`(()=>{for(let i=0;i<20;i++)oir({t:'hola',id:'x'+i,n:'N'+i});const n=ENV.length;oir({t:'hola',id:'y',n:'Yolanda',ya:1});return[G.orden.length,ENV.length-n]})()`);di(!r[1],`sala llena (${r[0]}): al siguiente no se le contesta nada`);
 const c=await pg.js('G.codigo');await pg.cerrar();const p2=await b.pagina();await p2.ve(s.url+'#tele');await p2.hasta('typeof G!=="undefined"&&G&&red');di(await p2.js('G.codigo')!==c,'cerrar la pestaña de la tele y abrir otra pierde la partida');await p2.cerrar();
}

async function juntos(b,s){
 const pg=await b.pagina();await pg.ve(s.url+'#tele');await pg.hasta("typeof Juntos!=='undefined'&&typeof G!=='undefined'&&G&&G.fase==='sala'&&!!red");
 (await pg.js(fs.readFileSync(path.join(RAIZ,'pruebas/juntos-estado.js'),'utf8'))).forEach(([ok,t])=>nota(ok,t));nota(!pg.consola.length,'sin errores en consola'+(pg.consola.length?': '+pg.consola.join(' | '):''));await pg.cerrar()}
async function varios(b,s){
 const pg=await b.pagina();await pg.ve(s.url+'#tele');await pg.hasta("typeof Juntos!=='undefined'&&typeof G!=='undefined'&&G&&G.fase==='sala'&&!!red");
 (await pg.js(fs.readFileSync(path.join(RAIZ,'pruebas/varios-estado.js'),'utf8'))).forEach(([ok,t])=>nota(ok,t));nota(!pg.consola.length,'sin errores en consola'+(pg.consola.length?': '+pg.consola.join(' | '):''));await pg.cerrar()}
async function turnos(b,s,f='trola-turnos.js',antes=''){
 const pg=await b.pagina();await pg.ve(s.url+'#tele');await pg.hasta('typeof G!=="undefined"&&G&&red');if(antes)await pg.js(antes);
 (await pg.js(fs.readFileSync(path.join(RAIZ,'pruebas/'+f),'utf8'))).forEach(([ok,t])=>nota(ok,t));nota(!pg.consola.length,'sin errores en consola'+(pg.consola.length?': '+pg.consola.join(' | '):''));await pg.cerrar()}

const encuestas=(b,s)=>turnos(b,s,'encuesta-reglas.js');

const cuelas=(b,s)=>turnos(b,s,'cuela-reglas.js');
const pruebas=(b,s)=>turnos(b,s,'probar.js'),mandos=(b,s)=>turnos(b,s,'mando.js',arg[1]?`window.MODOS=[${+arg[1]}];window.PARTE=${+(arg[2]||0)}`:''),mandosIsla=(b,s)=>turnos(b,s,'mando-isla.js'),mandosTurnos=(b,s)=>turnos(b,s,'mando-turnos.js',`window.MODO1=${+(process.argv[3]||0)};window.PARTE=${+(process.argv[4]||0)};window.FASES=${arg[0]==='mandos-fases'?1:0}`);
/* recargar la tele con el panel abierto, y con la partida parada y el panel cerrado */
async function mandosRecarga(b,s){
 const pg=await b.pagina(),carga=async()=>{await pg.ve('about:blank');await pg.ve(s.url+'#tele');await pg.hasta('typeof G!=="undefined"&&G&&red&&enMarcha')};await carga();
 await pg.js(`(()=>{S.muted=true;['Ana','Berto','Carla'].forEach((n,i)=>oir({t:'hola',id:'abcdef012345678'+i,n}));lista().forEach(p=>p.visto=Date.now()+6e5);limpiar();G.juego='cerca';G.hechos=['cerca'];ronda();responder(lista()[0],5);Mando.abre('resp')})()`);
 const q=await pg.js('quedan()');await pausa(1500);await carga();await pausa(1500);
 nota(await pg.js(`quedan()===${q}&&!!G.pausa&&eligiendo&&Mando.abierto()&&document.querySelector('#mando [aria-selected=true]').dataset.md==='ap:resp'`),'al recargar con el panel abierto sigue parada, con el mismo tiempo y en el mismo apartado');
 await pg.js('Mando.sigue()');nota(await pg.js(`!G.pausa&&!eligiendo&&Math.abs(quedan()-${q})<2&&Object.keys(G.resp).length===1`),'y al seguir no se ha perdido ni tiempo ni respuestas');
 await pg.js(`Mando.abre();Mando.haz.t('15');Mando.haz.para()`);await carga();await pausa(500);nota(await pg.js(`!!G.pausa&&!Mando.abierto()&&!$('parada').hidden&&Mando.pila().length===1`),'parada con el panel cerrado: vuelve el cartel, y se puede deshacer');
 await pg.js(`Mando.sigue();lista().forEach((p,i)=>responder(p,i*9));clearTimeout(cierre);cerrar();Mando.abre()`);nota(await pg.js(`G.fase`)==='suspense','parada en pleno suspense');await carga();await pausa(6500);nota(await pg.js(`G.fase`)==='suspense','tras recargar no destapa nada mientras está parada');
 await pg.js('lista().forEach(p=>p.visto=Date.now()+6e5);Mando.sigue()');await pg.hasta(`G.fase==='reveal'`,9000);nota(true,'al seguir, el suspense acaba');
 nota(!pg.consola.length,'sin errores en consola'+(pg.consola.length?': '+pg.consola.join(' | '):''));await pg.cerrar()}
const SIM=['doce','probar','mando','dibujo','linea','trola','encuesta','cuela','cuelaeq','busca','buscaeq','maletin','todo','pesa','porc','subasta','subastaeq','rosco','roscoeq','roscodos','roscopul','sinarb','votos','votoseq','secreta','secretauno','votosuno','letras','letraseq','letrasp','letraspeq','letraspuno','impostor','crono','bomba','bombaeq','pulsador','pulsadoreq','precio','cara','caraeq','carauno','dos','recarga','ida','desorden','caido','dossalas','dieciseis'],arg=process.argv.slice(2);
const s=await servir();
try{
 if(['version','consumo','memoria','fallos','turnos','encuestas','cuelas','juntos-estado','varios-estado','pruebas','mandos','mandos-isla','mandos-turnos','mandos-fases','mandos-corrige','mandos-recarga'].includes(arg[0])){const b=await navegador();try{await({version,consumo,memoria,fallos,turnos,encuestas,cuelas,'juntos-estado':juntos,'varios-estado':varios,pruebas,mandos,'mandos-isla':mandosIsla,'mandos-turnos':mandosTurnos,'mandos-fases':mandosTurnos,'mandos-corrige':(b,s)=>turnos(b,s,'mando-corrige.js',`window.PARTE=${+(arg[1]||0)}`),'mandos-recarga':mandosRecarga})[arg[0]](b,s)}finally{await b.cerrar()}}
 else await casos(s,arg[0]==='real'?['completa','caido-real']:arg.length?arg:SIM);
}catch(e){nota(false,e.stack)}
s.cerrar();
console.log(notas.length?`${notas.filter(Boolean).length} de ${notas.length} bien`:'');process.exit(notas.every(Boolean)?0:1);
