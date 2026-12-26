/* Animar: los gestos del móvil y las caras que asoman en la tele.
   node pruebas/animar.mjs [carpeta]   con carpeta, capturas de la tele a 1366×768 y del móvil a 390×844 */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(RAIZ,'pruebas',f),'utf8'),src=lee('ejecutar.mjs'),isla=lee('isla.mjs');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),dir=process.argv[2]&&!/^\d+x\d+$/.test(process.argv[2])?process.argv[2]:'';
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
/* la mesa y el empujón son los de isla.mjs */
const NOM=JSON.parse(/const NOM=(\[.*?\]);/.exec(isla)[1].replace(/'/g,'"')),MESA=new Function('NOM',isla.slice(isla.indexOf('const MESA=`'),isla.indexOf('const abre='))+';return MESA')(NOM);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const talla=(w,h)=>pg.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
const foto=async n=>{const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))};
const mov=await br.pagina(),mide=(p,w,h,m)=>p.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m}),retrato=async n=>{if(!dir)return;const{data}=await mov.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))};
if(dir)fs.mkdirSync(dir,{recursive:true});await talla(1366,768);await mide(mov,390,844,true);
await pg.ve(s.url+'index.html#tele');await mov.ve(s.url+'index.html#ABCD');
await pg.hasta("typeof G!=='undefined'&&G&&red&&document.querySelector('.sala,.isla')");await mov.hasta("typeof Animar!=='undefined'&&M&&!!redM");
await pg.js(MESA);await pg.js(`mesa(6,0);[[0,1],[2,3],[4,5]].forEach(l=>Juntos.junta(l.map(i=>'j'+i),[],'j'+l[0]));lista().forEach(p=>p.visto=Date.now()+9e6);Object.values(G.con).forEach(c=>{c.visto=Date.now()+9e6});0`);
nota(await pg.js("lista().length===3&&Object.keys(G.con).length===3"),'tres equipos, cada uno con un móvil que contesta y otro de reserva');
await pg.js("G.cfg.dur='larga';seguir();G.isla.guia=0;Isla.prisa(.0001);IslaFx.quita();G.isla.f.forEach((f,i)=>f.pos=[17,9,4][i]);G.isla.orden=G.isla.f.map(f=>({id:f.id,dados:[6]}));window.SON=[];Object.entries(Animar.GE).forEach(([k,g])=>g[2]=()=>SON.push([k,Date.now()]));window.PON=(paso,x)=>{IslaFx.quita();const s=G.isla;Object.assign(s,{i:0,guia:0,c:null,ctl:null,preg:null,tres:null,tir:{id:s.f[0].id,n:'Ana'}},x,{paso});G.fase='isla';s.num++;Isla.pinta();emitir()};0");
await mov.js("redM.decir=m=>{if(m.t==='anima')(window.AN=window.AN||[]).push(m)};window.AN=[];0");
/* lo que ve cada móvil con lo que manda la tele */
const ve=async id=>{const e=await pg.js('JSON.stringify(window.dicho)');await mov.js(`(()=>{const m=${e};m.v=Date.now()+Math.random();ultV=0;M.id='${id}';M.dentro=true;M.echado=false;M.mio=true;M.red=true;M.ses=(m.otros['${id}']||m.js.find(p=>p.id==='${id}')||{}).ses;M.jt=null;M.paso='';oirM(m);$('toast').classList.remove('on')})()`);await pausa(250);return mov.js("({n:document.querySelectorAll('#animar button').length,tira:!!document.querySelector('[data-a=tira]'),ancho:document.documentElement.scrollWidth<=innerWidth,abajo:Math.round(Math.max(0,...[...document.querySelectorAll('#animar button')].map(b=>b.getBoundingClientRect().bottom))),corta:[...document.querySelectorAll('#animar button')].some(b=>b.scrollWidth>b.clientWidth+1)})")};
await pg.js("PON('turno',{num:G.isla.num});0");const F=await pg.js("G.isla.f.map(f=>f.id)"),tira=await pg.js('G.isla.tir.id'),otro=await pg.js(`lista().find(p=>p.id!==G.isla.tir.id).id`),res=await pg.js("Object.keys(G.con)[0]");
let v=await ve(tira);nota(v.tira&&v.n===0,'a quien tira le sale el dado y no los gestos');await retrato('m-tira');
v=await ve(otro);nota(v.n===6&&!v.tira&&v.ancho&&!v.corta&&v.abajo<844,'a quien espera, los seis gestos, enteros y sin bajar la página: '+JSON.stringify(v));await retrato('m-espera');
await mov.js("for(let i=0;i<9;i++)document.querySelectorAll('#animar button')[i%6].click();0");nota(await mov.js('AN.length')===1,'nueve toques seguidos mandan uno');await pausa(700);await retrato('m-lleno');await pausa(1500);await mov.js("document.querySelectorAll('#animar button')[2].click();0");nota(await mov.js('AN.length')===2,'a los dos segundos, otro');
v=await ve(tira);nota(v.n===0&&v.tira,'al tocarle tirar, los gestos se quitan solos');
v=await ve(res);nota(v.n===6&&v.ancho&&!v.corta&&v.abajo<844,'en el de reserva, los seis: '+JSON.stringify(v));await retrato('m-reserva');
/* la tele. Todos a la vez, y mirando que ninguna cara pise un texto o un botón */
const TODOS="[...lista().map(p=>p.id),...Object.keys(G.con)]",GES="Object.keys(Animar.GE)";
const MIRA=`(()=>{const bt=[...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(r=>r.width),c=[...document.querySelectorAll('#animv>i')].map(e=>({l:e.offsetLeft,r:e.offsetLeft+e.offsetWidth,t:innerHeight-e.offsetHeight*1.03})),o=[];const w=document.createTreeWalker(document.body,4),g=document.createRange();while(w.nextNode()){const n=w.currentNode;if(!n.data.trim()||n.parentElement.closest('script,style,#animv'))continue;g.selectNodeContents(n);for(const r of g.getClientRects())if(r.width&&c.some(x=>x.l<r.right&&x.r>r.left&&x.t<r.bottom&&r.top<innerHeight))o.push(n.data.trim().slice(0,20))}c.sort((a,b)=>a.l-b.l).forEach((x,i)=>{if(i&&c[i-1].r>x.l+1)o.push('otra cara')});c.forEach(x=>{if(bt.some(r=>x.l<r.right&&x.r>r.left&&x.t<r.bottom&&r.top<innerHeight))o.push('un botón')});return{n:c.length,o:[...new Set(o)],y:Math.round(Math.min(innerHeight,...c.map(x=>x.t)))}})()`;
const lanza=async(q,foto1)=>{await pg.di('Page.bringToFront');/* detrás no se pinta y los botones se miden donde no están */await pg.js("document.querySelectorAll('#animv>i').forEach(e=>e.remove());0");await pausa(1900);await pg.js(`SON.length=0;${TODOS}.forEach((id,i)=>oir({t:'anima',id,g:${GES}[i%6]}));0`);await pausa(250);await pg.js("document.getAnimations().forEach(a=>{if(a.effect.target.closest('#animv')){a.pause();a.currentTime=800}});0");const m=await pg.js(MIRA),so=await pg.js('SON.length');if(dir&&foto1)await foto(foto1);return{...m,so,q}};
const antes=await pg.js("PON('turno',{});JSON.stringify([G.isla,G.resp,G.d,G.k,G.j])");let r=await lanza('turno','t-turno');
nota(r.n===6&&!r.o.length,'isla, esperando la tirada: asoman las seis sin tapar textos '+JSON.stringify(r));nota(r.so===1,'y un solo sonido');
nota(await pg.js("JSON.stringify([G.isla,G.resp,G.d,G.k,G.j])")===antes,'la partida no cambia en nada');
await pg.js(`for(let k=0;k<200;k++)${TODOS}.forEach(id=>oir({t:'anima',id,g:'risa'}));0`);nota(await pg.js("document.querySelectorAll('#animv>i').length")<=6,'1200 mensajes de golpe: nunca más de seis');
await pausa(2100);nota(await pg.js("document.querySelectorAll('#animv>i').length")===0,'a los dos segundos no queda ninguna');
await pg.js("[{t:'anima'},{t:'anima',id:'j0',g:'constructor'},{t:'anima',id:'nadie',g:'risa'},{t:'anima',id:'j0',g:{}},{t:'anima',id:7,g:'risa'}].forEach(oir);0");nota(await pg.js("document.querySelectorAll('#animv>i').length")===0,'los mensajes mal hechos no hacen nada');
for(const[w,h]of[[1920,1080],[1366,768],[1280,720]]){await talla(w,h);await pg.js("PON('casilla',{c:{t:'avanza',q:2,nueva:1}});0");r=await lanza('casilla',w===1366?'t-casilla':'');nota(r.n>=3&&!r.o.length,w+' en una casilla: '+JSON.stringify(r))}
await talla(1366,768);
/* minijuegos: solo los de reserva, y callados mientras se pregunta y en la solución */
await pg.js("G.isla.mini='';G.juego='cerca';G.hechos=['cerca'];G.ronda=1;G.k=azar(4);G.resp={};G.tot=40;G.hasta=Date.now()+60000;G.it={q:'¿Cuántos kilómetros hay de Madrid a Lisboa?',a:503,nv:1};G.d={q:G.it.q};G.fase='jugar';pintar();emitir();0");
r=await lanza('jugar','t-jugar');nota(r.n>0&&r.n<=3&&!r.o.length&&r.so===0,'con una pregunta: solo los de reserva que quepan, sin sonido ni tapar '+JSON.stringify(r));
v=await ve(otro);nota(v.n===0,'quien contesta no tiene gestos en el minijuego');v=await ve(res);nota(v.n===6,'el de reserva sí');
await pg.js("lista().forEach((p,k)=>G.resp[p.id]=400+k*60);cerrar();clearTimeout(tPaso);revelar();clearTimeout(tPaso);0");r=await lanza('reveal','t-solucion');nota(!r.o.length&&r.so===0,'en la solución, sin sonido ni tapar '+JSON.stringify(r));
/* el mando lo apaga */
await pg.js("PON('turno',{});Animar.cambia();emitir();0");r=await lanza('apagado');nota(r.n===0&&r.so===0,'apagado en el mando: no sale nada');v=await ve(otro);nota(v.n===0,'y los botones se van del móvil');await pg.js("Animar.cambia();emitir();0");v=await ve(otro);nota(v.n===6,'y vuelven al encenderlo');
await pg.js("Mando.abre('ajustes');0").catch(()=>{});await pausa(300);nota(await pg.js("!!document.querySelector('#mando [data-ax=\"ani:0\"]')"),'el botón está en los ajustes');if(dir)await foto('t-mando');
await pg.js("document.querySelector('#mando [data-ax=\"ani:0\"]').click();0");nota(await pg.js('G.cfg.ani===0'),'y al tocarlo lo apaga');
nota(!pg.consola.length&&!mov.consola.length,'sin errores en la consola '+pg.consola.concat(mov.consola).join(' | ').slice(0,400));
await br.cerrar();s.cerrar();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
