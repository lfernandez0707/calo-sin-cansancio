/* La pantalla de La isla: el dado, la ruleta de minijuegos y el cartel de turno. Con jugadores inventados y sin red.
   node pruebas/isla-pantalla.mjs                         las comprobaciones
   node pruebas/isla-pantalla.mjs fotos <carpeta> [1920x1080 …]   las pantallas de la tele, y si algo se sale */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(RAIZ,'pruebas',f),'utf8'),src=lee('ejecutar.mjs'),isla=lee('isla.mjs');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),que=process.argv[2]||'todo',dir=process.argv[3];
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
/* la mesa y el empujón son los de isla.mjs */
const NOM=JSON.parse(/const NOM=(\[.*?\]);/.exec(isla)[1].replace(/'/g,'"')),MESA=new Function('NOM',isla.slice(isla.indexOf('const MESA=`'),isla.indexOf('const abre='))+';return MESA')(NOM);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const talla=(w,h)=>pg.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
const foto=async n=>{const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))};
const abre=async()=>{await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala,.isla')`);await pg.js(MESA)};
/* n personas en eq equipos, ya en la isla y sin tutorial, con el turno de la primera ficha */
const isla1=(n,eq,ex='',m='[2]')=>pg.js(`mesa(${n},${eq},${m});seguir();G.isla.guia=0;IslaFx.quita();(()=>{const s=G.isla;s.f.forEach((f,i)=>f.pos=[17,9,4,26][i]);${ex}})();0`);
const dados=`(l=>{document.body.insertAdjacentHTML('beforeend','<div id="mesa1" style="position:fixed;inset:0;z-index:99;background:#5fa3a3;display:grid;grid-template-columns:repeat(6,1fr);place-items:center;padding:30px 0">'+l.map(x=>IslaFx.cubo(...x)).join('')+'</div>')})`;
try{
 await talla(1280,720);await abre();
 if(que==='todo'||que==='dados'){
  /* cada dado acaba con lo que ha salido arriba, y solo lleva las caras de su lista */
  const r=await pg.js(`(()=>{const mal=[],T=[[4,6],[2,2,'bronce'],[5,{color:'oro',caras:[4,5,6]}],[3,{color:'plata',caras:[2,3]}],[1,{color:'bronce',caras:[1]}],[6,{color:'normal',caras:[1,2,3,4,5,6]}],['+2',{caras:['+2','+4']}],[8,{caras:[7,8,9,10]}],['e1',{caras:[0,1,2,3].map(i=>({id:'e'+i,cara:caraSVG('@'+(i+1),'#123456'),c:'#c8281c'}))}],[6,{caras:[1,1,1,6,6,1]}]];
   T.forEach(x=>{const e=document.createElement('div');e.innerHTML=IslaFx.cubo(...x);const d=JSON.parse(e.querySelector('canvas').dataset.d),l=typeof x[1]==='object'?x[1].caras:Array.from({length:x[1]},(_,i)=>i+1),v=d.h[d.q],h=Object.values(d.h);
    if(h.length!==6)mal.push('no son seis: '+x[0]);if(typeof v==='object'?!v.s.includes('g2.webp'):v!==x[0])mal.push('arriba sale '+JSON.stringify(v)+' y no '+x[0]);if(typeof x[0]==='number'&&!h.every(y=>l.includes(y)))mal.push('caras de más: '+h);if(new Set(h.map(y=>JSON.stringify(y))).size!==Math.min(6,new Set(l.map(y=>y.id||y)).size))mal.push('faltan caras de '+x[0])});return mal})()`);
  nota(!r.length,'el dado admite listas de caras, textos y dibujos, y sale lo sorteado '+r.join(' | '))}
 if(dir&&(que==='fotos'||que==='dados')){
  await pg.js(dados+`([[4,6],[5,{color:'oro',caras:[4,5,6]},'',1],[3,{color:'plata',caras:[2,3]}],[1,{color:'bronce',caras:[1]},'',1],['+2',{caras:['+2','+4','+6']}],[8,{caras:[7,8,9,10]},'',1],...['e0','e1','e2','e3'].map((v,i)=>[v,{caras:[0,1,2,3].map(i=>({id:'e'+i,cara:caraSVG('@'+(i+1),COLORES[i]),c:COLORES[i]}))},'',i%2]),[6,{color:'#1d4a8a',caras:[1,2,3,4,5,6]}],['r',{caras:[{id:'r',cara:Retrato.svg('00000000000','#c8281c'),c:'#2f8a3e'}]}]]);0`);
  await pausa(3200);await foto('dados');await pg.js(`document.getElementById('mesa1').innerHTML='<div style="font-size:8vw;display:flex;grid-column:1/-1">'+[IslaFx.plano(6),IslaFx.plano({color:'oro',caras:[4,5,6]}),IslaFx.plano({color:'plata',caras:[2,3]}),IslaFx.plano({color:'bronce',caras:[1]}),IslaFx.plano(6,5),IslaFx.plano({caras:[{id:'a',cara:caraSVG('@3','#c8281c')}]},'a')].map(x=>x.replace('<svg ','<svg style="width:12vw" ')).join('')+'</div>';0`);await pausa(400);await foto('dados-planos');await pg.js(`document.getElementById('mesa1').remove();0`)}
}catch(e){nota(false,'se para: '+(e.stack||e))}
nota(!pg.consola.length,'sin errores en la consola '+[...new Set(pg.consola)].slice(0,4).join(' | '));
await br.cerrar();s.cerrar();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
