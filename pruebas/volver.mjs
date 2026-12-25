/* Volver a la partida sin escanear: pestañas congeladas, recargadas, cerradas y con otra memoria. Un Chrome; cada aparato, su memoria.
   node pruebas/volver.mjs [minutos congelado: 1, o 5,20 para uno cada rato] [carpeta del juego]
   node pruebas/volver.mjs equipo                                        el móvil de reserva
   Por los servidores MQTT públicos. */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),MINS=(process.argv[2]||'1').split(',').map(Number),RAIZ=path.resolve(process.argv[3]||path.join(path.dirname(fileURLToPath(import.meta.url)),'..')),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),trozo=src.slice(a,src.indexOf('const notas=[]')).replace('async pagina(){','async pagina(ctx){').replace("{url:'about:blank'}","{url:'about:blank',browserContextId:ctx}");
const navegador=new Function('fs','os','path','spawn','pausa','process',trozo+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const s=await servir(),b=await navegador();let mal=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
process.on('uncaughtException',async e=>{console.log('✗ '+e.stack);await b.cerrar();process.exit(1)});
const memoria=async()=>(await b.di('Target.createBrowserContext')).browserContextId;
/* cuenta los permisos de pantalla encendida que siguen en pie */
const ESPIA=`window.LUZ=0;if(navigator.wakeLock)navigator.wakeLock.request=async()=>{const s=new EventTarget();s.released=false;LUZ++;s.release=async()=>{if(!s.released){s.released=true;LUZ--;s.dispatchEvent(new Event('release'))}};document.addEventListener('visibilitychange',()=>document.hidden&&s.release());return s}`;
const abre=async(ctx,url,tele)=>{const p=await b.pagina(ctx);await p.di('Emulation.setDeviceMetricsOverride',tele?{width:1366,height:768,deviceScaleFactor:1,mobile:false}:{width:390,height:800,deviceScaleFactor:1,mobile:true});await p.di('Page.addScriptToEvaluateOnNewDocument',{source:ESPIA});await p.ve(s.url+url);return p};
const toca=(p,q)=>p.js(`(()=>{const b=document.querySelector(${JSON.stringify(q)});if(!b)return false;b.click();return true})()`);
const foto=async(p,n)=>{if(!process.env.FOTOS)return;await pausa(500);const r=await p.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(process.env.FOTOS,n+'.png'),Buffer.from(r.data,'base64'))};
const t=await abre(await memoria(),'#tele',true);await t.hasta("typeof G!=='undefined'&&G&&red&&red.vivo()",30000);await t.js('S.muted=true;0');const cod=await t.js('G.codigo');
const entra=async(p,cara)=>{await p.hasta(`E&&document.querySelector('[data-m=quien][data-id="${cara}"]')`,30000);await toca(p,`[data-m=quien][data-id="${cara}"]`);await p.js("(()=>{const n=$('nom');if(!n.value)n.value='Prueba'+M.quien.slice(1);document.querySelector('#pnom .btn.red').click()})()");await p.hasta('yo()',20000)};
if(process.argv[2]==='equipo'){
 /* un equipo con dos móviles: se duerme el que contesta, sigue el de reserva; vuelve y sigue en su equipo. Y su cara, desde otra memoria */
 const c=[await memoria(),await memoria(),await memoria()],q=[];for(let i=0;i<3;i++){q.push(await abre(c[i],'#'+cod));await entra(q[i],'@'+(i+1))}
 await q[0].js("redM.decir({t:'va',id:M.id,a:'nuevo'});0");await t.hasta('lista().some(p=>p.g)');const n=await t.js('lista().find(p=>p.g).n'),i0=await q[0].js('M.id'),i1=await q[1].js('M.id');
 await q[1].js(`redM.decir({t:'va',id:M.id,a:${JSON.stringify(i0)},n:${JSON.stringify(n)}});0`);await t.hasta('lista().length===2&&lista().some(p=>p.g&&p.g.length===2)');
 await t.js("lista().find(p=>p.g).s=20;emitir();0");await q[0].di('Page.setWebLifecycleState',{state:'frozen'});
 await t.hasta(`!!G.j[${JSON.stringify(i1)}]`,40000);nota(await t.js(`G.j[${JSON.stringify(i1)}].s===20&&G.j[${JSON.stringify(i1)}].g.length===2`),'se duerme el que contesta: sigue el de reserva, con los turrones del equipo');
 let t0=Date.now();await q[0].di('Page.setWebLifecycleState',{state:'active'});await q[0].js("document.dispatchEvent(new Event('visibilitychange'));0");
 await t.hasta(`G.con[${JSON.stringify(i0)}]&&vivo(G.con[${JSON.stringify(i0)}])`,10000);nota(await q[0].js('!M.echado&&!!Juntos.miGrupo()'),'al volver sigue en su equipo, '+(Date.now()-t0)+' ms');
 await q[0].cerrar();await pausa(16000);const p=await abre(await memoria(),'#'+cod);await p.hasta(`document.querySelector('[data-m=quien][data-id="@1"]')`,30000);await toca(p,'[data-m=quien][data-id="@1"]');await pausa(300);await toca(p,'#pnom .btn.red');
 try{await p.hasta('M.dentro&&!!Juntos.miGrupo()',10000);nota(await t.js('lista().length===2&&lista().find(p=>p.g).g.length===2&&lista().find(p=>p.g).s===20'),'desde otra memoria, su cara: en su equipo y sin repetirse')}catch(e){nota(false,'desde otra memoria no entra en su equipo: '+await p.js("document.body.innerText.replace(/\\s+/g,' ').slice(0,200)"))}
 await b.cerrar();s.cerrar();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0)}
const N=5,ctx=[],m=[];for(let i=0;i<N;i++){ctx.push(await memoria());m.push(await abre(ctx[i],'#'+cod));await entra(m[i],'@'+(i+1))}
const ids=await Promise.all(m.map(x=>x.js('M.id')));nota(await t.js('lista().length')===N,'entran cinco');
await t.js("G.cfg.juegos=['cerca'];pintar();emitir();0");
const sitio=async(i,x)=>{await t.hasta(`vivo(G.j[${JSON.stringify(ids[i])}]||{visto:0})`,5000).catch(()=>{});const r=JSON.parse(await t.js(`JSON.stringify([lista().length,(G.j[${JSON.stringify(ids[i])}]||{}).s,vivo(G.j[${JSON.stringify(ids[i])}]||{visto:0})])`));nota(r[0]===N&&r[1]>=10+i&&r[2],x+': su sitio y sus turrones ('+r+')')};
const vuelve=async(p,x,tope=3000,t0=Date.now())=>{try{await p.hasta('M&&M.dentro&&E&&yo()&&Date.now()-ultT<2500&&!M.echado&&!M.vuelta||M&&M.dentro&&yo()&&ultT>(M.vuelta||0)&&Date.now()-ultT<2500',25000);const d=Date.now()-t0;nota(d<tope,`${x}: dentro a los ${d} ms`)}catch(e){nota(false,x+': no vuelve solo. '+await p.js("document.body.innerText.replace(/\\s+/g,' ').slice(0,140)"))}};
nota(await m[0].js('LUZ')>0,'pantalla encendida tras entrar');
/* 1. congelados: el sistema para la página. Entretanto la tele empieza y cambia de fase */
for(const i of[0,1])await m[i].di('Page.setWebLifecycleState',{state:'frozen'});const tc=Date.now();
await t.js('seguir();0');await pausa(1000);await t.js("G.juego='cerca';G.hechos=['cerca'];G.ronda=0;lista().forEach((p,i)=>p.s=10+i);ronda();0");await pausa(2000);
/* 2. el navegador descarta la pestaña y la recarga, con una respuesta a medias */
await m[2].hasta("E.fase==='jugar'");await m[2].js("(()=>{const i=document.querySelector('#mvcuerpo input');if(i){i.value='123';i.dispatchEvent(new Event('input',{bubbles:true}))}})()");
await m[2].ve('about:blank');let t0=Date.now();await m[2].ve(s.url+'#'+cod);await vuelve(m[2],'pestaña descartada y recargada',4000,t0);await sitio(2,'  recargada');
nota((await m[2].js("(document.querySelector('#mvcuerpo input')||{}).value||''")).replace(/\D/g,'')==='123','  la respuesta a medias sigue escrita');nota(await m[2].js('LUZ')>0,'  pantalla encendida tras recargar');
/* 3. cierra la pestaña y abre la portada */
await m[3].cerrar();await pausa(16000);nota(await t.js(`!vivo(G.j[${JSON.stringify(ids[3])}])&&!!G.j[${JSON.stringify(ids[3])}]`),'la tele lo da por dormido, sin quitarlo');await foto(t,'tele-dormido');
let p=await abre(ctx[3],'index.html');await p.hasta("document.querySelector('.portal')");await foto(p,'portada-volver');nota(await p.js("!!document.querySelector('.volver')"),'la portada ofrece volver a la partida');
t0=Date.now();if(await toca(p,'.volver'))await vuelve(p,'desde la portada, un toque',4000,t0);else{await p.ve('about:blank');await p.ve(s.url+'#'+cod);await vuelve(p,'(sin botón) con el enlace')}await sitio(3,'  desde la portada');
await p.cerrar();t0=Date.now();p=await abre(ctx[3],'#'+cod);await vuelve(p,'escaneando otra vez, mismo navegador',4000,t0);await sitio(3,'  escaneando');
/* 4. navegador de la cámara o de WhatsApp: otra memoria */
await m[4].cerrar();await pausa(15500);p=await abre(await memoria(),'#'+cod);await p.hasta(`document.querySelector('[data-m=quien][data-id="@5"]')`,30000);await foto(p,'otra-memoria');
await toca(p,'[data-m=quien][data-id="@5"]');await pausa(400);await foto(p,'otra-memoria-cara');await toca(p,'#pnom .btn.red');t0=Date.now();try{await p.hasta('M.dentro&&yo()',6000);nota(true,'otra memoria: dos toques, su cara y «Soy yo», y dentro');}catch(e){nota(false,'otra memoria: su cara y el botón no bastan: '+await p.js("($('nomerr')||{}).textContent"))}
if(await p.js('!!(M.dentro&&yo())'))await sitio(4,'  otra memoria');
/* 5. despiertan los congelados */
for(const i of[0,1]){const MIN=MINS[i]||MINS[0];await pausa(Math.max(0,MIN*60000-(Date.now()-tc)));nota(await t.js(`!!G.j[${JSON.stringify(ids[i])}]`),`congelado ${i}: la tele le guarda el sitio`);t0=Date.now();await m[i].di('Page.setWebLifecycleState',{state:'active'});
 /* al desbloquear, el navegador avisa de que la página vuelve a verse */
 await m[i].js("document.dispatchEvent(new Event('visibilitychange'));0");await vuelve(m[i],`congelado ${MIN} min`,3000,t0);await sitio(i,'  congelado')}
nota(await m[0].js('E.fase')===await t.js('faseMovil()'),'y está en la fase de la tele');
const raros=[t,m[0],m[1],m[2]].flatMap(x=>x.consola).filter(x=>!/WebSocket|ERR_/.test(x));nota(!raros.length,'consola limpia '+[...new Set(raros)].join(' | ').slice(0,300));
await b.cerrar();s.cerrar();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
