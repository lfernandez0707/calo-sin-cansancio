/* El viaje con varios móviles, sin salir a internet.   node pruebas/viaje.mjs [carpeta de capturas] */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8'),dir=process.argv[2];
const a=src.indexOf('async function navegador'),navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,src.indexOf('const notas=[]'))+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
if(dir)fs.mkdirSync(dir,{recursive:true});const s=await servir();
/* servidores de mentira: guardan el último mensaje de cada buzón, como los de verdad; cada ventana con su memoria */
s.cambia=(p,b)=>p.endsWith('/lib/mqtt.min.js')?Buffer.from(`(()=>{const quien=new URLSearchParams(location.search).get('m')||'0',G=Storage.prototype.getItem,P=Storage.prototype.setItem,R=Storage.prototype.removeItem,k=x=>x.startsWith('calo-viaje')?x+'~'+quien:x;
Storage.prototype.getItem=function(x){return G.call(this,k(x))};Storage.prototype.setItem=function(x,v){P.call(this,k(x),v)};Storage.prototype.removeItem=function(x){R.call(this,k(x))};
window.CORTADO=false;const todos=[];window.corta=v=>{CORTADO=v;todos.forEach(c=>c.pon(!v))};
window.mqtt={connect(url){const o={},b=new BroadcastChannel(url),c={connected:false,on(e,f){(o[e]=o[e]||[]).push(f)},em(e,...x){(o[e]||[]).forEach(f=>f(...x))},reconnect(){},end(){b.close();c.connected=false;c.fin=true},pon(v){if(c.fin||v===c.connected)return;c.connected=v;c.em(v?'connect':'close')},
subscribe(t,q,f){c.t=t.slice(0,-1);setTimeout(()=>{f(null,[{qos:1}]);for(let i=0;i<localStorage.length;i++){const n=localStorage.key(i);if(n.startsWith('Q'+url+c.t))c.em('message',n.slice(('Q'+url).length),Uint8Array.from(JSON.parse(G.call(localStorage,n))))}},20)},
publish(t,p,q,f){if(!c.connected)return;P.call(localStorage,'Q'+url+t,JSON.stringify([...p]));b.postMessage([t,[...p]]);setTimeout(()=>{c.em('message',t,p);f&&f(null)},5)}};
b.onmessage=e=>{if(c.connected&&c.t&&e.data[0].startsWith(c.t))c.em('message',e.data[0],Uint8Array.from(e.data[1]))};todos.push(c);setTimeout(()=>c.pon(!CORTADO),30);return c}}})()`):b;
let mal=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
const b=await navegador();process.on('uncaughtException',async e=>{console.log('✗ '+e.stack,ms.flatMap(m=>m.consola||[]).slice(0,5));await b.cerrar();process.exit(1)});
const foto=async(p,n,todo)=>{if(!dir)return;await p.di('Page.bringToFront');await pausa(500);const r=await p.di('Page.captureScreenshot',{format:'png',captureBeyondViewport:!!todo});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(r.data,'base64'))};
const toca=(p,q)=>p.js(`(()=>{const b=document.querySelector(${JSON.stringify(q)});if(!b||b.disabled)return false;b.click();return true})()`);
const cabe=async(p,n)=>{const x=await p.js("(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('se sale a lo ancho');document.querySelectorAll('.bingo button,.bt,.cromo b,.cromo small,.maleta b,#abajo button,.caras b').forEach(e=>{if(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3&&e.tagName==='BUTTON')o.push(e.textContent.slice(0,25))});document.querySelectorAll('button').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.height<43)o.push('bajo: '+e.textContent.slice(0,20))});return o.slice(0,5).join(' | ')})()");nota(!x,n+' cabe'+(x?': '+x:''))};
const N=5,ms=[];for(let k=0;k<N;k++){const m=await b.pagina();await m.di('Emulation.setDeviceMetricsOverride',{width:k%2?360:390,height:k%2?640:844,deviceScaleFactor:1,mobile:true});ms.push(m)}
const url=(k,h='')=>s.url+'viaje.html?m='+k+h,pt=(p,q)=>p.js(`C.g[${q}]?C.g[${q}].pts:-1`);
await ms[0].ve(url(0));await ms[0].hasta("typeof V!=='undefined'&&!!document.getElementById('crea')");await ms[0].js('localStorage.clear();0');await foto(ms[0],'1-entrada');await cabe(ms[0],'entrada');
await toca(ms[0],'#crea');await ms[0].hasta('!!document.querySelector(".caras")');await foto(ms[0],'2-quien');await cabe(ms[0],'quién eres');await toca(ms[0],'[data-a=soy][data-x="2"]');await foto(ms[0],'3-invita');const cod=await ms[0].js('V.cod');nota(/^[A-HJ-NP-Z]{6}$/.test(cod),'crear da seis letras');await toca(ms[0],'#hoja [data-a=cierra]');
/* uno entra escribiendo las letras y los demás con el enlace */
await ms[1].ve(url(1));await ms[1].hasta("!!document.getElementById('cod')");await ms[1].js(`$('cod').value='${cod}';$('une').requestSubmit();0`);await ms[1].hasta('V&&2 in V.todo');nota(true,'con las letras se ve quién hay ya');
for(let k=2;k<N;k++){await ms[k].ve(url(k,'#'+cod));await ms[k].hasta("!!document.getElementById('une')");await ms[k].js("$('une').requestSubmit();0");await ms[k].hasta('!!V&&2 in V.todo')}
for(let k=1;k<N;k++)await toca(ms[k],`[data-a=soy][data-x="${k+5}"]`);for(const m of ms)await m.hasta('C.orden.length===5');nota(true,'los cinco se ven entre ellos');
const cromo=async(m,i)=>{await toca(m,'[data-a=ve][data-x=album]');await toca(m,`[data-a=cromo][data-x="${i}"]`);await toca(m,'#hsi')};
await cromo(ms[0],0);await ms[1].hasta('0 in C.primero');await cromo(ms[1],0);await ms[0].hasta('C.g[6].pts===10');nota(await pt(ms[0],2)===15,'cromo: 15 al primero y 10 al segundo');
/* sin cobertura los dos siguen, y al volver se junta todo */
await ms[2].js('corta(true);0');await ms[3].js('corta(true);0');nota(await ms[2].js("$('red').textContent.includes('Sin conexión')"),'avisa de que no hay conexión');await cromo(ms[2],3);await cromo(ms[3],4);nota(await pt(ms[2],7)===15&&await pt(ms[0],7)===0,'sin conexión se puntúa en el propio móvil');
await ms[2].js('corta(false);0');await ms[3].js('corta(false);0');for(const m of ms)await m.hasta('C.g[7].pts===15&&C.g[8].pts===15',15000);nota(true,'al volver la conexión llega a todos');
/* cerrar y abrir */
await ms[2].ve('about:blank');await ms[2].ve(url(2));await ms[2].hasta("!!V&&V.yo===7&&C.g[7].pts===15");nota(true,'al cerrar y abrir sigue donde estaba');
/* los servidores se vacían: los móviles lo reponen para el que llega nuevo */
await ms[0].js("Object.keys(localStorage).filter(k=>k[0]==='Q').forEach(k=>localStorage.removeItem(k));0");await ms[2].ve('about:blank');await ms[2].ve(url(2));await ms[2].hasta('!!V');await pausa(6500);
const x=await b.pagina();await x.di('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:true});await x.ve(url('nuevo','#'+cod));await x.hasta("!!document.getElementById('une')");await x.js("$('une').requestSubmit();0");await x.hasta('Object.keys(V.todo).length===5&&Reglas.cuenta(V.todo).g[7].pts===15',12000);nota(true,'si se vacía el servidor, los móviles lo reponen');
/* dudas, misión, palabra y preguntas */
const i0=await ms[0].js('C.g[2].cr[0]');for(const m of[ms[1],ms[2]]){await toca(m,'[data-a=ve][data-x=hoy]');await toca(m,`[data-a=mentira][data-x="${i0}"]`)}await ms[0].hasta('C.g[2].pts===0',12000);await ms[1].hasta('C.g[6].pts===15');nota(true,'dos «¡Mentira!» anulan el cromo');
await toca(ms[1],`[data-a=creo][data-x="${i0}"]`);await ms[0].hasta('C.g[2].pts===15',12000);nota(true,'arrepentirse lo devuelve');
await toca(ms[0],'[data-a=ve][data-x=hoy]');await foto(ms[0],'4-hoy',true);await cabe(ms[0],'hoy');nota(!await ms[0].js("document.body.textContent.includes(VIAJE.misiones[Reglas.mision(2,diaDe())])"),'la misión sale tapada');
await toca(ms[0],'[data-a=destapa]');await toca(ms[0],'[data-a=mision]');await toca(ms[0],'#hsi');nota(await pt(ms[0],2)===30,'misión cumplida: +15');nota(await ms[0].js("$('hoja').open&&$('hoja').textContent.includes('Postal')"),'al llegar a 20 sale el recuerdo');await foto(ms[0],'5-premio');await toca(ms[0],'#hoja [data-a=cierra]');
await toca(ms[0],'[data-a=pillo]');await foto(ms[0],'6-pillo');await toca(ms[0],'[data-a=dijo][data-x="6"]');nota(await pt(ms[0],2)===33,'pillar la palabra: +3');await ms[1].hasta('C.g[6].dicha===1');
for(let q=0;q<5;q++){const t=await ms[0].js("Reglas.delDia(diaDe()).find(i=>!(i in C.g[2].pr))");await toca(ms[0],`[data-a=responde][data-x="${t}-${q?0:1}"]`)}nota(await pt(ms[0],2)===49&&await ms[0].js("document.body.textContent.includes('acertado 4 de 5')"),'cinco preguntas, cuatro bien: +16');if(await ms[0].js("$('hoja').open"))await toca(ms[0],'#hoja [data-a=cierra]');
await toca(ms[0],'[data-a=ve][data-x=bingo]');for(const k of[0,1,2,4])await toca(ms[0],`[data-a=casilla][data-x="0-${k}"]`);nota(await pt(ms[0],2)===62,'bingo: cuatro casillas y una línea');await foto(ms[0],'7-bingo');
await toca(ms[0],'[data-a=ve][data-x=album]');await foto(ms[0],'8-album',true);await toca(ms[0],'[data-a=ve][data-x=tabla]');await foto(ms[0],'9-puntos',true);
for(const m of[ms[1],x]){if(m===x){await toca(x,'[data-a=soy][data-x="20"]')}for(const v of['hoy','album','bingo','tabla']){await toca(m,`[data-a=ve][data-x=${v}]`);await cabe(m,v+(m===x?' a 320':' a 360'))}}
for(const m of ms)await m.hasta('C.g[2].pts===62',12000);nota(true,'los cinco acaban con las mismas cuentas');
const er=[...ms,x].flatMap(p=>p.consola||[]);nota(!er.length,'sin errores en la consola '+er.slice(0,3).join(' | '));
console.log(mal?mal+' FALLOS':'Todo bien');await b.cerrar();process.exit(mal?1:0);
