/* La isla: quien va último elige el minijuego entre tres. Con la tele y un móvil de verdad, jugadores inventados y sin red.
   node pruebas/isla-elige.mjs [carpeta]   con carpeta, además, capturas de la tele y del móvil */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(RAIZ,'pruebas',f),'utf8'),src=lee('ejecutar.mjs'),isla=lee('isla.mjs'),dir=process.argv[2];
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const NOM=JSON.parse(/const NOM=(\[.*?\]);/.exec(isla)[1].replace(/'/g,'"')),MESA=new Function('NOM',isla.slice(isla.indexOf('const MESA=`'),isla.indexOf('const abre='))+';return MESA')(NOM);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina(),mv=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const talla=(p,w,h,m)=>p.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:!!m}),saca=async(p,n)=>{if(!dir)return;const{data}=await p.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))};
/* la última es la ficha 2 y la primera pasa de la mitad */
const arma=(n=8,eq=4,ex='',m='[2]')=>pg.js(`mesa(${n},${eq},${m});seguir();G.isla.guia=0;Isla.prisa(.001);G.isla.f.forEach((f,i)=>f.pos=[9,26,4,12][i]);G.isla.r=5;${ex};0`),T=()=>pg.js('JSON.parse(JSON.stringify(G.isla.tres||null))');
try{
 await talla(pg,1280,720);await talla(mv,390,844,1);await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala,.isla')`);await pg.js(MESA);
 await mv.ve(s.url+'index.html?m=1#ABCD');await mv.hasta('typeof M!=="undefined"&&M&&redM');
 const alMovil=async id=>{const e=await pg.js('emitir();JSON.stringify(window.dicho)');await mv.js(`M.dentro=true;M.id='${id}';M.mio=true;M.nuevo=false;(()=>{const e=${e};e.v=ultV+1;e.js.forEach(p=>{if(p.id===M.id)p.ses=M.ses});oirM(e)})();0`);await pausa(350)};
 /* las reglas, sin pantalla de por medio */
 const r=await pg.js(`(()=>{const mal=[],J=n=>JUEGOS.slice(0,n),S=(p,x={})=>({n:40,r:5,hechos:[],f:p.map((q,i)=>({id:'f'+i,pos:q})),...x}),E=IslaElige;
  if(E.toca(S([20,3])))mal.push('sale en la mitad justa');if(!E.toca(S([21,3])))mal.push('no sale pasada la mitad');if(E.toca(S([21,3],{elr:4})))mal.push('dos rondas seguidas');if(!E.toca(S([21,3],{elr:3})))mal.push('no alterna');
  const v=new Set();for(let i=0;i<200;i++)v.add(E.saca(S([21,3,3]),J(9),Math.random).id);if([...v].sort().join()!=='f1,f2')mal.push('el empate no va a suertes: '+[...v]);
  for(let n=0;n<16;n++)for(let i=0;i<60;i++){const x=E.saca(S([30,1]),J(n),Math.random);if(n<2?x:!x||x.ops.length!==Math.min(3,n)||new Set(x.ops).size!==x.ops.length)mal.push('con '+n+': '+JSON.stringify(x))}
  const ya=J(10).map(j=>j.id);for(let i=0;i<200;i++){const o=E.saca(S([30,1],{hechos:ya}),J(15),Math.random).ops;if(o.some(x=>ya.includes(x)))mal.push('repite uno ya jugado')}
  for(let i=0;i<200;i++){const o=E.saca(S([30,1],{hechos:ya}),J(11),Math.random).ops;if(o.includes(ya[9])||o.includes(ya[8]))mal.push('repite el último jugado')}return[...new Set(mal)]})()`);
 nota(!r.length,'cuándo sale, quién elige, y tres distintos y sin repetir los últimos '+r.join(' | '));
 /* elige desde el móvil */
 await arma();await pg.js('seguir();0');let t=await T();nota(t&&t.id==='e2'&&t.ops.length===3&&!t.ya&&await pg.js(`G.fase==='isla'&&document.querySelectorAll('.isel3 button').length===3`),'pasada la mitad, la última ficha elige entre tres');
 nota(await pg.js(`JSON.parse(sessionStorage.getItem(CLAVE)).isla.tres.ops.join()===G.isla.tres.ops.join()`),'los tres están guardados');
 const de=e=>pg.js(`lista().find(p=>p.e===${e}).id`),mia=await de(2),otra=await de(0);
 await alMovil(otra);nota(await mv.js(`!document.querySelector('.iselm')&&/Elige/.test(document.body.textContent)`),'los demás móviles solo esperan');await saca(mv,'30-movil-otro');
 const num=await pg.js('G.isla.num');await pg.js(`oir({t:'isla',id:'${otra}',n:${num},a:'e0'});0`);nota(!(await T()).ya,'otro equipo no puede elegir');await pg.js(`oir({t:'isla',id:'${mia}',n:${num-1},a:'e0'});0`);nota(!(await T()).ya,'un mensaje viejo no cuenta');
 await alMovil(mia);await saca(mv,'31-movil-elige');nota(await mv.js(`(()=>{const l=[...document.querySelectorAll('.iselm button')];return l.length===3&&l.every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1})})()`),'el móvil del equipo tiene los tres');
 await mv.js(`document.querySelectorAll('.iselm button')[1].click();0`);const m=await mv.js('window.dicho');nota(m&&m.a==='e1','al tocar se envía');await pg.js(`oir(${JSON.stringify(m)});0`);t=await T();nota(t.ya===t.ops[1],'sale el que ha tocado');
 await pg.js(`oir(${JSON.stringify({...m,a:'e0'})});oir({t:'isla',id:'${mia}',n:G.isla.num,a:'e0'});0`);nota((await T()).ya===t.ops[1],'y ya no se cambia');await alMovil(mia);await saca(mv,'32-movil-elegido');
 await pg.js('seguir();0');nota(await pg.js(`G.fase==='cartel'&&G.juego==='${t.ops[1]}'&&!G.isla.tres&&!IslaFx.hay()&&G.isla.hechos.at(-1)==='${t.ops[1]}'`),'y se juega ese, sin ruleta');
 /* la ronda siguiente, ruleta; la otra, otra vez a elegir */
 await pg.js(`G.d.pts={};fase('tabla');G.isla.paso='mapa';G.isla.r=6;G.isla.num++;seguir();0`);nota(await pg.js(`G.fase==='cartel'&&!G.isla.tres`),'en la ronda siguiente, la ruleta de siempre');
 await pg.js(`G.d.pts={};fase('tabla');G.isla.paso='mapa';G.isla.r=7;G.isla.num++;seguir();0`);nota(!!(await T()),'y en la otra se vuelve a elegir');
 /* quien administra, en la tele */
 t=await T();await pg.js(`document.querySelectorAll('.isel3 button')[2].click();0`);nota((await T()).ya===t.ops[2],'tocando la carta en la tele también se elige');
 /* no contesta: el reloj, de verdad pero acelerado */
 await arma();await pg.js('Isla.prisa(8);seguir();0');t=await T();const t0=Date.now();await pg.hasta('G.isla.tres&&G.isla.tres.ya');const ms=(Date.now()-t0)*8;const y=await T();nota(y.az===1&&t.ops.includes(y.ya)&&ms>18000&&ms<25000,'sin respuesta, a los '+Math.round(ms/1000)+' s sale uno de los tres a suertes');await pg.hasta(`G.fase==='cartel'`);nota(await pg.js(`G.juego`)===y.ya,'y arranca solo');
 await arma(8,4,`lista().filter(p=>p.e===2).forEach(p=>p.visto=0);Isla.prisa(8)`);await pg.js('seguir();0');const t1=Date.now();await pg.hasta('G.isla.tres&&G.isla.tres.ya');nota((Date.now()-t1)*8<11000,'sin ningún móvil encendido se espera menos');
 /* recargas: antes de elegir y con uno elegido */
 const recarga=async()=>{await pg.js('window.vieja=1;0');await pg.di('Page.reload');await pg.hasta(`!window.vieja&&typeof G!=='undefined'&&G&&G.isla&&red&&enMarcha`);await pg.js(MESA+`;Isla.prisa(.001);lista().forEach(p=>p.visto=Date.now()+9e8);0`)};
 await arma();await pg.js('seguir();0');t=await T();await recarga();let q=await T();nota(q&&q.ops.join()===t.ops.join()&&q.id===t.id&&await pg.js(`document.querySelectorAll('.isel3 button').length===3`),'al recargar siguen los mismos tres');
 await pg.js(`oir({t:'isla',id:lista().find(p=>p.e===2).id,n:G.isla.num,a:'e2'});0`);await recarga();q=await T();nota(q.ya===t.ops[2],'y el elegido, también');await pg.js('seguir();0');nota(await pg.js('G.juego')===t.ops[2],'y es el que se juega');
 /* se va la ficha que elige */
 await arma(4,0);await pg.js(`seguir();echa1=lista()[2].id;delete G.j[echa1];G.orden=G.orden.filter(i=>i!==echa1);latido();0`).catch(e=>nota(false,e.message));q=await T();nota(q&&await pg.js(`G.isla.f.some(f=>f.id===G.isla.tres.id)`),'si se va quien elige, elige la siguiente por abajo');
 /* capturas y medidas: nombre largo y a los tres tamaños */
 for(const[w,h]of[[1920,1080],[1366,768],[1280,720]]){await talla(pg,w,h);await arma(4,0,`G.j.j2.n='Wenceslao Gómz'`);await pg.js('seguir();0');await pausa(1300);await pg.js(`document.querySelectorAll('.sello').forEach(e=>e.remove());0`);
  /* todos los juegos posibles, de tres en tres */
  const f=await pg.js(`(()=>{const l=[],T=Isla.juegos().map(j=>j.id),t0=G.isla.tres.ops;for(let i=0;i<=T.length;i+=3){G.isla.tres.ops=i<T.length?[0,1,2].map(k=>T[(i+k)%T.length]):t0;G.isla.num++;Isla.pinta();document.getAnimations().forEach(a=>{if(a.effect.getComputedTiming().iterations!==Infinity)a.finish()});const m=document.querySelector('.ismar').getBoundingClientRect();document.querySelectorAll('.isel button').forEach(b=>{const[x,y]=['b','small'].map(q=>b.querySelector(q).getBoundingClientRect());if(x.bottom>y.top+1||y.bottom>b.getBoundingClientRect().bottom)l.push('se pisa '+b.querySelector('b').textContent);const n=document.createRange();n.selectNodeContents(b.querySelector('b'));if(n.getClientRects().length>new Set(b.querySelector('b').textContent.split(' ')).size)l.push('palabra partida '+b.querySelector('b').textContent)});document.querySelectorAll('.isel,.isel button,.isel h2,.isel p').forEach(e=>{const r=e.getBoundingClientRect();if(r.left<m.left||r.right>m.right||r.top<m.top||r.bottom>m.bottom)l.push(e.tagName+' se sale');if(e.scrollWidth>e.clientWidth+2)l.push(e.tagName+' desborda '+e.textContent.slice(0,30))})}return[...new Set(l)]})()`);nota(!f.length,`cabe a ${w}×${h} ${f.join(' | ')}`);await saca(pg,'33-elige-'+w);if(w===1280){await pg.js('seguir();0');await pausa(500);await saca(pg,'34-elegido-'+w)}}
 await talla(pg,1280,720);await talla(mv,360,640,1);await alMovil('j2');await arma(4,0);await pg.js('seguir();0');await alMovil('j2');await saca(mv,'35-movil-360');nota(await mv.js('document.documentElement.scrollWidth<=innerWidth'),'cabe en un móvil de 360');
 const e=[...new Set([...pg.consola,...mv.consola])];nota(!e.length,'sin errores en la consola '+e.slice(0,4).join(' | '));
}catch(e){nota(false,'se para: '+(e.stack||e)+' '+pg.consola.slice(0,3).join(' | '))}
await br.cerrar();s.cerrar();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
