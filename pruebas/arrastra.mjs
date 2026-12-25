/* arrastrar a la gente en «¿Quién juega con quién?», con el ratón y con el dedo de verdad:  node pruebas/arrastra.mjs */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,src.indexOf('const notas=[]'))+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a)+';return servir')(http,fs,path,zlib,RAIZ);
const s=await servir(),b=await navegador(),p=await b.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
await p.di('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});await p.ve(s.url+'#tele');await p.hasta("typeof Equipos!=='undefined'&&G&&!!red");
const T=Array.from({length:8},(_,i)=>'@'+(i+1));
const monta=()=>p.js(`(()=>{S.muted=true;red.fin();red={vivo:()=>true,decir(){}};const d=$('equip');if(d&&d.open)d.close();Equipos.olvida();G=nuevaPartida();${JSON.stringify(T)}.forEach((f,i)=>oir({t:'hola',id:'b'+i,n:'N'+i,f,ses:'s'+i}));Equipos.junta(['b0','b1'],[],'b0');Equipos.junta(['b2','b3'],[],'b2');lista().concat(Object.values(G.con)).forEach(x=>x.visto=Date.now()+9e6);Equipos.abre()})()`);
const sitio=q=>p.js(`(()=>{const r=document.querySelector(${JSON.stringify(q)}).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);
const donde=i=>p.js(`(Equipos.busca('${i}').p||{}).id+':'+Equipos.gente(Equipos.busca('${i}').p).length`);
const PASOS=8,lleva={raton:async(A,B)=>{const e=(type,x,y,mas={})=>p.di('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1,...mas});await e('mousePressed',...A);for(let k=1;k<=PASOS;k++)await e('mouseMoved',A[0]+(B[0]-A[0])*k/PASOS,A[1]+(B[1]-A[1])*k/PASOS);const v=await p.js("[!!document.querySelector('.qvuela'),(document.querySelector('.sobre')||{dataset:{}}).dataset.eq]");await e('mouseReleased',...B);return v},
 dedo:async(A,B)=>{const e=(type,x,y)=>p.di('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await e('touchStart',...A);for(let k=1;k<=PASOS;k++){await e('touchMove',A[0]+(B[0]-A[0])*k/PASOS,A[1]+(B[1]-A[1])*k/PASOS);await pausa(16)}const v=await p.js("[!!document.querySelector('.qvuela'),(document.querySelector('.sobre')||{dataset:{}}).dataset.eq]");await e('touchEnd');return v}};
for(const[n,f]of Object.entries(lleva)){
 if(n==='dedo')await p.di('Emulation.setTouchEmulationEnabled',{enabled:true});await monta();await pausa(200);const c=i=>sitio(`#equip [data-i="${i}"]`),eq=i=>sitio(`#equip [data-eq="${i}"]`);
 let v=await f(await c('@5'),await eq('b0'));await pausa(120);nota(v[0]&&v[1]==='b0','con el '+n+', la ficha sigue la mano y el equipo se marca');nota(await donde('@5')==='b0:3','  suelta en un equipo: entra');
 await f(await c('@4'),await eq('b0'));await pausa(120);nota(await donde('@4')==='b0:4','  de un equipo a otro');
 await f(await c('@4'),await eq('solo'));await pausa(120);nota(await donde('@4')==='b3:1','  a «Sin equipo»: va por su cuenta');
 await p.js("document.querySelector('.qf [data-q=nuevo]').click()");await f(await c('@6'),await eq('nuevo'));await pausa(120);nota(await p.js("!!G.j.b5.g&&G.j.b5.g.length===1"),'  a «Equipo nuevo»: lo estrena');
 const g=await p.js('JSON.stringify(G.j)');await f(await c('@7'),[683,30]);await pausa(120);nota(await p.js('JSON.stringify(G.j)')===g&&!await p.js("!!document.querySelector('.qvuela')"),'  suelta fuera: no pasa nada');
 await p.js("document.querySelector('#equip [data-i=\"@7\"]').click();document.querySelector('#equip [data-i=\"@8\"]').click()");await f(await c('@7'),await eq('b0'));await pausa(120);nota(await donde('@7')==='b0:5'&&await donde('@8')==='b0:5','  con dos elegidos, van los dos');
 const[x,y]=await c('@1');if(n==='raton'){await p.di('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await p.di('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})}else{await p.di('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await p.di('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 await pausa(400);nota(await p.js("document.querySelector('#equip [data-i=\"@1\"]').matches('.el')"),'  y tocar sin mover, elige')}
nota(!p.consola.length,'sin errores en consola '+p.consola.join(' | '));await b.cerrar();s.cerrar();process.exit(mal?1:0);
