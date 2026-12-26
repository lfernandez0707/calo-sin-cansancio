/* Puntuar el menú: 15 móviles y la tele, de principio a fin.   node pruebas/menu.mjs [carpeta de capturas] [nadalet]   (sin nada, la carta de la Iaia Mari) */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8'),dir=process.argv[2],NAD=process.argv[3]==='nadalet',HASH=NAD?'#nadalet':'#tele',PL=NAD?11:16,POCO=PL-1,NADA=PL-3+(NAD?1:0);
const a=src.indexOf('async function navegador'),navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,src.indexOf('const notas=[]'))+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
if(dir)fs.mkdirSync(dir,{recursive:true});
const s=await servir();
/* red de mentira entre pestañas: pierde uno de cada cinco mensajes */
s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from(`const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");
async function conectar(c,tele,oye,vivo){const b=new BroadcastChannel(c);b.onmessage=e=>{if(e.data.a===(tele?'t':'m')&&Math.random()>.2){window.ULT=e.data.o;oye(JSON.parse(e.data.o))}};setTimeout(()=>vivo(true),50);return{decir(o){b.postMessage({a:tele?'m':'t',o:JSON.stringify(o)})},vivo:()=>true,renovar(){},fin(){}}}`):b;
let mal=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
const b=await navegador();process.on('uncaughtException',async e=>{console.log('✗ '+e.stack);await b.cerrar();process.exit(1)});
const tam=(p,w,h,mo)=>p.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:mo});
const foto=async(p,n)=>{if(!dir)return;await p.di('Page.bringToFront');await pausa(700);const r=await p.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(r.data,'base64'))};
const cabe=async(p,n)=>{const x=await p.js("(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('se sale a lo ancho');if(document.body.classList.contains('entele'))document.querySelectorAll('#app button,#app h1,#app h2,#app b,#app strong,#app .nota,#app li').forEach(e=>{const r=e.getBoundingClientRect(),c=(e.closest('li')&&e.tagName!=='LI'?e.closest('li'):e.closest('.papel')).getBoundingClientRect();if(r.width&&(r.bottom>c.bottom+2||r.right>c.right+2||r.top<c.top-2||r.left<c.left-2))o.push(e.tagName+' '+e.textContent.slice(0,25))});return o.slice(0,6).join(' | ')})()");nota(!x,n+' cabe'+(x?': '+x:''))};
const t=await b.pagina();await tam(t,1366,768,false);await t.ve(s.url+'menu.html'+HASH);await t.hasta("typeof G!=='undefined'&&G&&!!red");await t.js('S.muted=true;0');const cod=await t.js('G.codigo');await foto(t,'t1-vacia');await cabe(t,'tele vacía');
/* notas de cada persona, con medias y con platos sin comer; el 15 (Bombón) solo lo prueban dos, con un 5 */
const N=15,CARAS=[0,1,2,3,4,5,6,10,11,16,17,18,19,20,21],voto=(k,i)=>i===POCO?k<2?5:0:i===NADA?0:(k*7+i*3)%11===0?0:Math.max(1,Math.min(5,(i===11?4:i===5?4:2+i%4)+((k*i)%3-1)));
const ms=[];for(let k=0;k<N;k++){const m=await b.pagina();await tam(m,k%2?360:390,k%2?640:844,true);ms.push(m)}
await Promise.all(ms.map(m=>m.ve(s.url+'menu.html?m='+Math.random()+'#'+cod)));
/* cada móvil con su memoria: todos comparten navegador */
for(const[k,m]of ms.entries()){await m.hasta('M&&!!E');await m.js("limpia();S.muted=true;pintaM();0")}
nota(await ms[0].js('NP')===PL&&await ms[0].js('CARTA')===(NAD?'nadalet':'iaia'),'el móvil enseña la carta que dice la tele');await foto(ms[0],'m1-quien');await cabe(ms[1],'móvil: quién eres');
const toca=(m,q)=>m.js(`(()=>{const b=document.querySelector(${JSON.stringify(q)});if(!b)return false;b.click();return true})()`);
const vota=async(m,k,hasta=PL)=>{for(let i=0;i<hasta;i++){const v=voto(k,i);if(!v)await toca(m,`[data-m=no][data-i="${i}"]`);else{const q=`[data-m=pon][data-i="${i}"][data-s="${Math.ceil(v)}"]`;await toca(m,q)}}};
await toca(ms[0],'[data-f="@9"]');await pausa(300);nota(await toca(ms[0],'[data-m=nosoy]'),'«No soy yo» devuelve a la lista');
for(const[k,m]of ms.entries())await toca(m,`[data-f="@${CARAS[k]+1}"]`);
await vota(ms[0],0,3);await foto(ms[0],'m2-votando');await cabe(ms[1],'móvil: votando');await toca(ms[0],'[data-m=envia]');nota(await ms[0].js('!M.fin'),'sin acabar no se envía');
/* tocar otra vez «No lo he comido» lo quita: se empieza de cero */await ms[0].js('M.v=vacio();pintaM();0');
await Promise.all(ms.slice(0,14).map((m,k)=>vota(m,k)));await vota(ms[14],14,6);
for(const m of ms.slice(0,14))await toca(m,'[data-m=envia]');
await t.hasta('lista().filter(p=>p.fin).length===14&&lista().length===15',20000);nota(true,'14 acaban y uno va a medias, con mensajes perdidos');
await ms[0].hasta("document.body.textContent.includes('¡Notas enviadas!')",15000);await foto(ms[0],'m3-enviado');await foto(t,'t2-casi');await cabe(t,'tele con 15');
nota(!/"v":\[/.test(await ms[3].js('ULT')),'a los móviles no les llegan las notas de nadie');
/* se cambia una nota después de enviar */await toca(ms[0],'[data-m=edita]');await ms[0].hasta("!!document.querySelector('[data-m=pon]')");await toca(ms[0],'[data-m=envia]');
await toca(t,'[data-h=ver]');nota(await t.js("G.fase==='votar'"),'con gente a medias, pide confirmar');
await vota({js:x=>ms[14].js(x)},14,0);for(let i=6;i<PL;i++){const v=voto(14,i);if(!v)await toca(ms[14],`[data-m=no][data-i="${i}"]`);else{const q=`[data-m=pon][data-i="${i}"][data-s="${Math.ceil(v)}"]`;await toca(ms[14],q)}}await toca(ms[14],'[data-m=envia]');
await t.hasta('lista().every(p=>p.fin)',20000);
/* recargar la tele no pierde nada */await t.ve('about:blank');await t.ve(s.url+'menu.html'+HASH);await t.hasta("typeof G!=='undefined'&&G&&!!red");await t.js('S.muted=true;0');nota(await t.js(`G.codigo===${JSON.stringify(cod)}&&lista().length===15&&lista().every(p=>p.fin)`),'al recargar la tele siguen las 15 papeletas');
const debe=JSON.stringify(Array.from({length:N},(_,k)=>Array.from({length:PL},(_,i)=>voto(k,i))));nota(await t.js('JSON.stringify('+JSON.stringify(CARAS)+'.map(c=>G.j["@"+(c+1)].v))')===debe,'cada nota ha llegado tal como se puso');
await toca(t,'[data-h=ver]');nota(await t.js("G.fase==='res'"),'con todos, los resultados salen a la primera');await foto(t,'t3-antes');await cabe(t,'antes del podio');
for(const p of[1,2,3]){await toca(t,'[data-h=sigue]');nota(await t.js('G.paso')===p,'podio, paso '+p);await pausa(600);await cabe(t,'podio '+p);if(p>1)await foto(t,'t4-podio'+p)}
await toca(t,'[data-h=sigue]');await pausa(300);await foto(t,'t5-lista');await cabe(t,'la lista');for(const[w,h]of[[1920,1080],[1280,600]]){await tam(t,w,h,false);await pausa(200);await cabe(t,'la lista a '+w+'×'+h)}
/* la media, contada aparte */
const V=JSON.parse(debe),R=JSON.parse(await t.js('JSON.stringify(cuentas(lista().map(p=>p.v)))'));let bien=true;for(const p of[...R.si,...R.no]){const x=V.map(v=>v[p.i]).filter(Boolean);if(Math.abs(p.m-x.reduce((a,b)=>a+b,0)/x.length)>1e-9||p.c!==x.length)bien=false}
nota(bien,'las medias cuadran y «No lo he comido» no cuenta');nota(R.no.map(p=>p.i).join()===''+POCO,'un plato con dos votos no gana: va aparte');nota(R.nada.map(p=>p.i).join()===''+NADA,'un plato que nadie ha probado sale sin nota');nota(R.si.every((p,i)=>!i||R.si[i-1].m>=p.m),'van de más a menos');
await ms[2].hasta("document.body.textContent.includes('¡A mirar la tele!')",15000);nota(true,'los móviles avisan de los resultados');
/* cada carta guarda lo suyo */const otra=await t.js(`(()=>{const c=CARTA;carta(c==='iaia'?'nadalet':'iaia');const x=!!leer(GUARDA());carta(c);return x})()`);nota(!otra,'la otra carta sigue sin tocar');
const er=[t,...ms].flatMap(p=>p.consola||[]);nota(!er.length,'sin errores en la consola '+er.slice(0,3).join(' | '));
console.log(mal?mal+' FALLOS':'Todo bien');await b.cerrar();process.exit(mal?1:0);
