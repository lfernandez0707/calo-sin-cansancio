/* los iconos en cada pantalla donde salen, sin red:  node pruebas/iconos.mjs <carpeta> [1|2|3] [respaldo]
   1: portada, catálogo y panel. 2: carteles, sorteo de la isla y móvil. 3: cara.html. Sin número, las tres (minuto y medio).
   Con «respaldo», las imágenes de img/iconos no se sirven: tiene que salir el dibujo de antes. Deja fotos en la carpeta. */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,src.indexOf('const notas=[]'))+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const dir=process.argv[2],sin=process.argv.includes('respaldo'),parte=process.argv.slice(3).find(x=>/^[123]$/.test(x)),va=n=>!parte||parte===String(n);if(!dir)throw Error('Falta la carpeta');fs.mkdirSync(dir,{recursive:true});
let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const s=await servir(),b=await navegador(),pg=await b.pagina(),mv=await b.pagina();
s.cambia=(p,t)=>p==='/red.js'?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){if(m.t==="e")window.ULT=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):t;
if(sin)for(const p of[pg,mv])await p.di('Network.setBlockedURLs',{urls:['*img/iconos/*']});
const tam=(p,w,h,m=false)=>p.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m});
const foto=async(p,n)=>{const r=await p.di('Page.captureScreenshot',{format:'jpeg',quality:85});fs.writeFileSync(path.join(dir,n+'.jpg'),Buffer.from(r.data,'base64'))};
/* cuántos iconos hay dentro de q, cuántos rotos, cuántos sin dibujo y si alguno se sale de su caja */
const MIRA=(q,caja)=>`(()=>{const l=[...document.querySelectorAll(${JSON.stringify(q)})],v=l.filter(e=>e.offsetWidth),im=v.flatMap(e=>[...e.querySelectorAll('img')]);
 return{n:v.length,ico:im.filter(i=>i.dataset.ico).length,rotos:im.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),vacios:v.filter(e=>!e.querySelector('img,svg,.dib')).map(e=>e.textContent.slice(0,30)),
 fuera:v.filter(e=>{const d=e.querySelector('img,svg,.dib'),r=d&&d.getBoundingClientRect(),c=e.getBoundingClientRect(),m=4;return r&&(r.width<20||r.left<c.left-m||r.right>c.right+m||r.top<c.top-m||r.bottom>c.bottom+m)}).map(e=>{const f=x=>{x=x.getBoundingClientRect();return[x.left,x.top,x.width,x.height].map(Math.round)+''};return(e.textContent.slice(0,20)||e.className)+' '+f(e)+' / '+f(e.querySelector('img,svg,.dib'))})}})()`;
const TAM=[[1920,1080],[1366,768],[1280,720]];
async function mira(p,donde,q,min,conDibujo=true){await p.hasta(`[...document.images].every(i=>i.complete)`);/* sin el balanceo, para medir */await p.js(`document.getElementById('quieto')||document.head.insertAdjacentHTML('beforeend','<style id=quieto>#iris{display:none!important}.cj,.pose{animation:none!important}</style>')`);await pausa(250);const r=await p.js(MIRA(q)),ok=r.n>=min&&!r.rotos.length&&(sin&&/isla/.test(donde)/* las poses de respaldo, más altas que anchas, ya se recortaban ahí */||!r.fuera.length)&&(sin?!r.ico:r.ico>=min)&&(sin||!conDibujo||!r.vacios.length);
 nota(ok,`${donde}: ${r.n} tarjetas, ${r.ico} iconos`+(ok?'':' '+JSON.stringify(r)))}
try{
 if(va(1)){await tam(pg,1280,720);await pg.ve(s.url);await pg.hasta(`document.querySelector('.portal')&&typeof Iconos!=='undefined'`);
 for(const[w,h]of TAM){await tam(pg,w,h);await mira(pg,'portada '+w,'.pj:last-child',1);await foto(pg,'portada-'+w);
  await pg.js(`$('mini').click()`);await mira(pg,'catálogo '+w,'#catal .cj1',38);await foto(pg,'catalogo-'+w);await pg.js(`document.querySelector('.cats').scrollTop=99999`);await pausa(150);await foto(pg,'catalogo-'+w+'-fin');await pg.js(`$('catal').close()`)}}
 if(va(1)||va(2)){await tam(pg,1280,720);await pg.ve(s.url+'index.html?a=1#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);
 await pg.js(`S.muted=true;['Ana','Luis','Eva','Paco','Marta','Hugo'].forEach((n,i)=>oir({t:'hola',id:'b'+i,n,f:'@'+(i+1),ses:'s'+i}));abrirPanel('juegos');0`);
 if(va(1))for(const[w,h]of TAM){await tam(pg,w,h);await mira(pg,'panel Juegos '+w,'#pand .jgs>*',41);await foto(pg,'panel-'+w);await pg.js(`document.querySelector('.jgs.aparte').scrollIntoView()`);await pausa(150);await foto(pg,'panel-'+w+'-fin')}
 if(va(2)){await pg.js(`$('pand').close()`);const ids=await pg.js(`JUEGOS.map(j=>j.id)`);
 for(const[i,id]of ids.entries()){const[w,h]=TAM[i%3];await tam(pg,w,h);await pg.js(`G.juego='${id}';G.hechos=['${id}'];G.ronda=1;G.k=azar(4);G.resp={};G.d={};G.n=6;G.fase='cartel';pintar();emitir();clearTimeout(tPaso);0`);await mira(pg,`cartel ${id} ${w}`,'.cartel .ill',1);if(i%7<3){await pausa(800);/* que acabe de entrar */await foto(pg,`cartel-${id}-${w}`)}}
 /* el sorteo de la isla: se para la animación en tres momentos y se mira cada uno */
 await tam(pg,1280,720);await pausa(1500);await pg.js(`G.cfg.isla=1;IslaFx.sorteo(JUEGOS,JUEGOS.find(j=>j.id==='rosco'),'Sale…');window.para=x=>document.getAnimations().forEach(a=>{if(a.effect.target&&a.effect.target.closest('#isfx')){a.pause();a.currentTime=x}});para(700)`);const n=await pg.js(`document.querySelectorAll('.fxc').length`);
 if(n){await mira(pg,'sorteo de la isla','.fxc>div',10);for(const x of[700,3500,6400]){await pg.js(`IslaFx.hay()||IslaFx.sorteo(JUEGOS,JUEGOS.find(j=>j.id==='rosco'),'Sale…');para(${x})`);await pausa(150);await foto(pg,'isla-sorteo-'+x)}}else nota(false,'el sorteo de la isla no sale');
 /* el móvil */
 await mv.ve(s.url+'#ABCD');await mv.hasta(`typeof M!=='undefined'&&M&&!!redM`);await mv.js(`clearInterval(window.hola);0`);
 for(const[w,h]of[[390,844],[360,640]])for(const id of['bomba','linea','c_mimica','busca']){await tam(mv,w,h,true);await pg.js(`G.cfg.isla=0;G.juego='${id}';G.k=azar(4);G.fase='cartel';pintar();emitir();0`);await pausa(200);const e=await pg.js('JSON.stringify(ULT)');
  await mv.js(`(()=>{const m=${e};m.v=Date.now()+Math.random();ultV=0;m.js.forEach(p=>p.on=true);M.id='b0';M.dentro=true;M.echado=false;M.mio=true;M.red=true;M.ses=(m.js.find(p=>p.id==='b0')||{}).ses;M.paso='';oirM(m)})()`);await mira(mv,`móvil ${id} ${w}`,'.dm',1);if(id==='busca')nota(await mv.js(`(()=>{const d=document.querySelector('.dm>*').getBoundingClientRect().height;return !!document.querySelector('[data-m=bsit]')&&d<=Math.min(innerHeight*.26,230)+2})()`),'  con los botones de juez y el dibujo a su altura');await foto(mv,`movil-${id}-${w}`)}}}
 /* Cara a cara: las reglas de cada juego */
 if(va(3)){for(const[w,h]of[[390,844],[360,640]]){await tam(mv,w,h,true);await mv.ve(s.url+'?c='+w);await mv.hasta(`location.search==='?c=${w}'&&document.querySelector('.portal')`);await mv.js(`$('mini').click();document.querySelectorAll('#catal details').forEach(d=>d.open=true)`);await mira(mv,'catálogo del móvil '+w,'#catal .cj1',38);await foto(mv,'catalogo-movil-'+w);await mv.js(`document.querySelector('.cats').scrollTop=99999`);await pausa(150);await foto(mv,'catalogo-movil-'+w+'-fin')}
 await pg.ve(s.url+'cara.html');await pg.hasta(`document.querySelector('.quienes')`);const nc=await pg.js(`JuegosCara.length`);
 for(let i=0;i<nc;i++){const[w,h]=TAM[i%3];await tam(pg,w,h);const id=await pg.js(`(()=>{const j=JuegosCara[${i}];localStorage.setItem('calo-cara',JSON.stringify({estan:['@1','@2','@3','@4','@5','@6'],pant:'ronda',ronda:{j:j.id,f:Sorteo.caben(j,6)[0],eq:[['@1','@2'],['@3','@4']],resto:[],fase:'reglas',turno:0,ti:0,resta:0,tarj:[]}}));return j.id})()`);await pg.ve(s.url+'cara.html?r='+i);await pg.hasta(`location.search==='?r=${i}'&&document.querySelector('.reglas')`);await mira(pg,`cara.html ${id} ${w}`,'.reglas .cuerpo',1);if(i%4===0)await foto(pg,`cara-${id}-${w}`)}}
 const err=[...pg.consola,...mv.consola].filter(x=>!(sin&&/iconos|ERR_BLOCKED/.test(x))&&!/fonts\.g/.test(x));nota(!err.length,'sin errores en consola'+(err.length?': '+[...new Set(err)].slice(0,5).join(' | '):''));
}catch(e){nota(false,e.stack)}
await b.cerrar();s.cerrar&&s.cerrar();process.exit(mal?1:0);
