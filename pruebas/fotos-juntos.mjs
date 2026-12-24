/* capturas de «Jugar juntos» con la partida ya montada, sin red:  node pruebas/fotos-juntos.mjs ../muestra/juntos  */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,src.indexOf('const notas=[]'))+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a)+';return servir')(http,fs,path,zlib,RAIZ);
const dir=process.argv[2];if(!dir)throw Error('Falta la carpeta');fs.mkdirSync(dir,{recursive:true});
const s=await servir(),b=await navegador(),tele=await b.pagina(),mov=await b.pagina();let mal=0;
const tam=(p,w,h,m)=>p.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m});await tam(tele,1280,720,false);await tam(mov,390,844,true);
await tele.ve(s.url+'#tele');await mov.ve(s.url+'#ABCD');await tele.hasta("typeof Juntos!=='undefined'&&G&&!!red&&!!document.querySelector('#qr')");await mov.hasta("typeof Juntos!=='undefined'&&M&&!!redM");
await tele.js("S.muted=true;confetti=()=>{};red.fin();window.ULT=null;red={vivo:()=>true,decir(m){if(m.t==='e')ULT=m}};0");await mov.js("redM.fin();redM={vivo:()=>true,decir(){},renovar(){}};hola=0;0").catch(()=>{});
/* lo que se sale de la pantalla o de su caja */
const MIRA="(()=>{const o=[];document.querySelectorAll('.silla,.fl,.tf,#fichas .fi,.ans,.col,.prota,.resto span,#pand li,.jug button,.mlq,.trc span,.crb figure').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('#pand')&&!e.matches('.jug button,#pand li'))return;if(r.right>innerWidth+2||r.left<-2||!e.closest('#pand')&&(r.bottom>innerHeight+2||r.top<-2))o.push('fuera '+e.className+': '+e.textContent.slice(0,40));const v=e.querySelector('.varias');if(v&&!e.matches('.prota')){const q=v.getBoundingClientRect();if(q.width&&(q.right>r.right+4||q.left<r.left-4||q.width<14))o.push('cara '+e.className+' '+Math.round(q.width)+'px: '+e.textContent.slice(0,40))}});return o.join(' | ')})()";
const foto=async(p,n)=>{await pausa(p===tele?1100:350);const m=await p.js(MIRA);if(m){mal++;console.log('✗ '+n+': '+m)}const r=await p.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(r.data,'base64'))};
const N="['Elena','Diego','Carla','Dani','Marcos','Inés','Gema','Hugo','Irene','Jon','Kira','Leo','Mara','Nico','Olga','Pepa']";
const monta=(n,g,eq=0)=>tele.js(`(()=>{G=nuevaPartida();FAM={};G.cfg.eq=${eq};const N=${N};for(let i=0;i<${n};i++)oir({t:'hola',id:'b'+i,n:N[i],f:'@'+(i+1),ses:'s'+i});G.orden.forEach((i,k)=>G.j[i].e=${eq}?k%${eq||1}:0);${JSON.stringify(g)}.forEach(l=>Juntos.junta(l.map(i=>'b'+i),[],'b'+l[0]));lista().forEach((p,i)=>{p.s=31-i*2;p.visto=Date.now()+9e6});Object.values(G.con).forEach(c=>c.visto=Date.now()+9e6);G.fase='sala';$('toast').classList.remove('on');pintar();emitir()})()`);
const pon=x=>tele.js(`(()=>{const l=lista(),L=l.map(p=>p.id);${x};$('toast').classList.remove('on');emitir()})()`);
const juega=(id,x)=>pon(`G.juego='${id}';G.hechos=['${id}'];G.ronda=2;G.final=false;G.k=azar(4);G.resp={};G.n=l.length;G.tot=40;G.hasta=Date.now()+30000;G.it=null;${x}`);
const recoge=async(id,n,mas='')=>{const e=await tele.js('JSON.stringify(ULT)');await mov.js(`(()=>{const m=${e};m.v=Date.now()+Math.random();ultV=0;M.id='${id}';M.dentro=true;M.echado=false;M.mio=true;M.red=true;M.ses=(m.otros['${id}']||m.js.find(p=>p.id==='${id}')||{}).ses;M.jt=null;M.paso='';oirM(m);${mas};$('toast').classList.remove('on')})()`);await foto(mov,n)};
const cerca="G.it={q:'¿Cuántos kilómetros hay de Madrid a Lisboa?',a:503,nv:1};G.d={q:G.it.q};L.forEach((i,k)=>G.resp[i]=400+k*37)",cierra="cerrar();clearTimeout(tPaso);revelar();clearTimeout(tPaso)";
/* se puede pedir solo una parte (1, 2, 3 o 4) */
const parte=process.argv[3],va=n=>!parte||parte===String(n);
/* 1 · pocos: una pareja y un trío */
if(va(1)){
await monta(7,[[0,1],[4,5,6]]);await foto(tele,'01-sala');await recoge('b0','m1-representa');await recoge('b1','m2-acompana');await recoge('b2','m3-con-quien',"ACM.jabre();M.jt.sel=['@4','@9'];pintarM()");await recoge('b2','m4-nombres-y-movil',"ACM.jabre();M.jt.sel=['b3','@4','@9'];ACM.jsigue()");
await tele.js("abrirPanel('gente')");await foto(tele,'02-jugadores');await tele.js("document.querySelector('[data-j=abre]').click();document.querySelector('[data-j=marca][data-id=b2]').click();document.querySelector('[data-j=marca][data-id=b3]').click()");await foto(tele,'03-juntar');await tele.js("document.querySelector('[data-j=sigue]').click()");await foto(tele,'04-que-movil');await tele.js("$('pand').close()");
await pon("G.fase='ruleta';pintar()");await foto(tele,'05-ruleta');
await juega('cerca',cerca+";fase('jugar')");await foto(tele,'06-respuestas');await pon(cierra);await foto(tele,'07-resultado');
await juega('quien',"G.d={q:'¿Quién se queda dormido viendo una película?',m:''};G.fase='jugar';fase('jugar')");await recoge('b2','m5-votar-a-cada-uno');await pon("['b0','b2','b3','b4'].forEach((i,k)=>G.resp[i]=k<3?'@2':'@5');"+cierra);await foto(tele,'08-votado-uno-del-grupo');
await juega('trola',"G.d={prota:'b0',us:[],tema:'una aventura en el campo',visto:1,paso:'cuenta'};fase('jugar')");await foto(tele,'09-trola');
await juega('maletin',"G.d=Maletin.plantea(l);G.d.mira='b0';G.d.decide='b4';fase('jugar')");await foto(tele,'10-maletin');
await juega('dibujo',"G.rep.dib=Object.fromEntries(personas().map(p=>[p.id,p.id==='@2'?0:1]));G.d=Dibujo.plantea(l);fase('jugar')");await foto(tele,'11-dibujar-a-uno');
await juega('bicho',"G.d=Impostor.plantea(l);G.d.sub='pistas';G.d.orden=['b4',...L.filter(i=>i!=='b4')];G.d.t=0;fase('jugar')");await foto(tele,'12-impostor');
await juega('c_robar',"Cara.plantea();clearTimeout(tPaso)");await foto(tele,'13-en-persona');
await pon("irTabla()");await foto(tele,'14-clasificacion');await pon("G.fin=1;G.paso=3;fase('podio')");await foto(tele,'15-podio');await recoge('b1','m6-podio-acompana');
}
/* 2 · dieciséis personas: con grupos de dos, tres y cinco, y con una sola pareja */
if(va(2)){
await monta(16,[[0,1],[2,3,4],[5,6,7,8,9]]);await foto(tele,'16p-01-sala');await tele.js("abrirPanel('gente')");await foto(tele,'16p-02-jugadores');await tele.js("$('pand').close()");
await juega('cerca',cerca+";fase('jugar')");await foto(tele,'16p-03-respuestas');await pon(cierra);await foto(tele,'16p-04-resultado');await pon("irTabla()");await foto(tele,'16p-05-clasificacion');await pon("G.fin=1;G.paso=3;fase('podio')");await foto(tele,'16p-06-podio');
await monta(16,[[14,15]]);await foto(tele,'15j-01-sala');await juega('cerca',cerca+";fase('jugar')");await pon(cierra);await foto(tele,'15j-02-resultado');await pon("irTabla()");await foto(tele,'15j-03-clasificacion');
}
/* 3 · por equipos */
if(va(3)){
await monta(9,[[0,3],[1,4,7]],2);await foto(tele,'eq-01-sala');await pon("G.fase='ruleta';irTabla()");await foto(tele,'eq-02-clasificacion');
}
/* 4 · motes largos y con emojis, en la tele a 1280x720 y en un móvil de 360x640 */
if(va(4)){
await tam(mov,360,640,true);const motes=l=>tele.js(`(()=>{${JSON.stringify(l)}.forEach(([i,n,e])=>e?Juntos.moteEq(i,n):Juntos.mote(G.j[i],n));$('toast').classList.remove('on');pintar();emitir()})()`),W='WWWWWWWWWWWWWWWW',E8='🎅🎄👨‍👩‍👧‍👦🐫🎁👑🧦🥳';
await monta(9,[[0,1],[2,3,4],[5,6]]);await recoge('b0','mote-m1-pregunta');await mov.js("document.querySelector('dialog.mote [data-mo=azar]').click()");await foto(mov,'mote-m2-sorpresa');await mov.js("document.querySelector('dialog.mote input').value='Dani';document.querySelector('dialog.mote [data-mo=pon]').click()");await foto(mov,'mote-m3-cogido');await mov.js("document.querySelector('dialog.mote').o.hecho=1;document.querySelector('dialog.mote').close()");
await motes([['b0',W],['b2',E8],['b5','Los Reyes 👑👑👑']]);await foto(tele,'mote-01-sala');await recoge('b0','mote-m4-sala');await recoge('b1','mote-m5-acompana');await recoge('b2','mote-m6-emojis');
await tele.js("abrirPanel('gente')");await foto(tele,'mote-02-jugadores');await tele.js("document.querySelector('[data-j=mote]').click()");await foto(tele,'mote-03-ventana');await tele.js("document.querySelector('dialog.mote').o.hecho=1;document.querySelector('dialog.mote').close();$('pand').close()");
await juega('cerca',cerca+";fase('jugar')");await pon(cierra);await foto(tele,'mote-04-resultado');
await juega('maletin',"G.d=Maletin.plantea(l);G.d.mira='b0';G.d.decide='b2';fase('jugar')");await foto(tele,'mote-05-maletin');await recoge('b7','mote-m7-maletin');
await juega('bicho',"G.d=Impostor.plantea(l);G.d.sub='pistas';G.d.orden=['b2',...L.filter(i=>i!=='b2')];G.d.t=0;fase('jugar')");await foto(tele,'mote-06-impostor');
await juega('trola',"G.d={prota:'b0',us:[],tema:'una aventura en el campo',visto:1,paso:'cuenta'};fase('jugar')");await foto(tele,'mote-07-trola');
await juega('c_robar',"G.rep.cara={b7:9,b8:9};Cara.plantea();clearTimeout(tPaso)");await foto(tele,'mote-08-en-persona');
await pon("irTabla()");await foto(tele,'mote-09-clasificacion');await pon("G.fin=1;G.paso=3;fase('podio')");await foto(tele,'mote-10-podio');
await monta(16,[[0,1],[2,3,4],[5,6,7,8,9]]);await motes([['b0',W],['b2',E8],['b5','Los Reyes 👑👑👑']]);await foto(tele,'mote-11-sala16');await juega('cerca',cerca+";fase('jugar')");await pon(cierra);await foto(tele,'mote-12-resultado16');await pon("irTabla()");await foto(tele,'mote-13-clasificacion16');
await monta(16,[[0,4]],4);await motes([[0,'WWWWWWWWWWWWWW',1],[1,'🎅🎄👨‍👩‍👧‍👦🐫🎁👑🧦',1],[2,'Los "A" & <b>',1]]);await foto(tele,'mote-14-equipos-sala');await tele.js("abrirPanel('gente')");await foto(tele,'mote-15-equipos-panel');await tele.js("$('pand').close()");
await juega('cerca',cerca+";fase('jugar')");await pon(cierra);await foto(tele,'mote-16-equipos-resultado');await pon("irTabla()");await foto(tele,'mote-17-equipos-clasificacion');await recoge('b0','mote-m8-equipo');await pon("G.fin=1;G.paso=3;fase('podio')");await foto(tele,'mote-18-equipos-podio');
await monta(7,[[0,1],[2,3,4]]);await tele.js("(()=>{ajustar('eq',1);emitir()})()");await motes([['b0','WWWWWWWWWWWWWW'],['b2','🎅🎄👨‍👩‍👧‍👦🐫🎁👑🧦']]);await foto(tele,'mote-19-unmovil-sala');await recoge('b0','mote-m9-unmovil')}
console.log(mal?mal+' capturas con algo que se sale':'Todo cabe');for(const p of[tele,mov])if(p.consola.length)console.log('consola: '+[...new Set(p.consola)].slice(0,5).join(' | '));await b.cerrar();s.cerrar();process.exit(0);
