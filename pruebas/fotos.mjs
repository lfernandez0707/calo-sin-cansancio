/* juega una partida simulada y saca una foto de la tele y de un móvil en cada pantalla:  node pruebas/fotos.mjs quince ../fotos
   Vale con casos de tres jugadores o más. La carpeta de destino se vacía al empezar. */
import fs from 'fs';import os from 'os';import path from 'path';import {spawn} from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const trozo=src.slice(src.indexOf('const TIPOS='),a),servir=new Function('http','fs','path','zlib','RAIZ',trozo+';return servir')(http,fs,path,zlib,RAIZ);
const caso=process.argv[2]||'quince',dir=process.argv[3];if(!dir)throw Error('Falta la carpeta de destino');if(fs.existsSync(dir)&&fs.readdirSync(dir).some(f=>!/^\d\d-.*\.jpg$/.test(f)))throw Error('Esa carpeta tiene otras cosas: elige una nueva');fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const s=await servir();const br=await navegador('');process.on('uncaughtException',async e=>{console.error(e.message);await br.cerrar();process.exit(1)});const pg=await br.pagina();
await pg.di('Emulation.setDeviceMetricsOverride',{width:1680,height:780,deviceScaleFactor:1,mobile:false});await pg.di('Network.setCacheDisabled',{cacheDisabled:true});
await pg.ve(s.url+'pruebas/partida.html?caso='+caso);
await pg.hasta(`document.querySelectorAll('.movil').length>2`,30000);
await pg.js(`(()=>{const s=document.createElement('style');s.textContent='body{overflow:hidden}.sala:not(:first-child),header{visibility:hidden}.sala:first-child .tele{position:fixed;left:0;top:0;width:1280px;height:720px;z-index:99;border-radius:0}.sala:first-child .tele iframe{transform:none}.sala:first-child .movil:nth-child(3){position:fixed;left:1290px;top:0;width:390px;height:780px;z-index:99}.sala:first-child .movil:nth-child(3) iframe{width:390px;height:780px;transform:none}';document.head.append(s)})()`);
const EST=`(()=>{const f=document.querySelector('.tele iframe').contentWindow,G=f.eval('G');return {k:G.fase+'-'+(G.juego||''),p:G.fase==='podio'?G.paso:0,fin:!!window.RESULTADO,act:(()=>{const c=f.document.getElementById('actor');return c?(c.classList.contains('fuera')?'fuera':'sí'):'-'})()}})()`;
const vistos=new Set();let n=0;
for(const t=Date.now();Date.now()-t<460000;){let e;try{e=await pg.js(EST)}catch(x){await pausa(300);continue}if(e.fin)break;
 const c=e.k+(e.p>=3?'-final':'');if(!vistos.has(c)&&!(e.k==='sala-'&&!(await pg.js(`document.querySelector('.tele iframe').contentWindow.eval('G').orden.length`)>12))){
  await pausa(e.p>=3?3500:1500);const e2=await pg.js(EST);if(e2.k!==e.k)continue;vistos.add(c);const r=await pg.di('Page.captureScreenshot',{format:'jpeg',quality:82});fs.writeFileSync(path.join(dir,String(++n).padStart(2,'0')+'-'+c+'.jpg'),Buffer.from(r.data,'base64'));console.log(c,e2.act)}
 await pausa(200)}
const r=await pg.js('JSON.stringify(window.RESULTADO||0)');console.log(r.slice(0,900));console.log([...new Set(pg.consola)].slice(0,6).join('\n'));await br.cerrar();s.cerrar();
