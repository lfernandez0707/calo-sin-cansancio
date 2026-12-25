/* La voz del presentador (voz.js), con las frases de verdad y el sonido del navegador apagado. Sin red y con jugadores inventados.
   node pruebas/voz.mjs estados   solo qué diría en cada momento, sin las partidas (10 s)
   node pruebas/voz.mjs      tres partidas cortas a la vez, en un solo navegador: sin voz, con voz y con una voz que nunca arranca. Un minuto y medio */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(RAIZ,'pruebas',f),'utf8'),src=lee('ejecutar.mjs'),isla=lee('isla.mjs');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
/* se hace como si faltaran el archivo de la primera de «gana-rojo» y todos los de «nadie» */
const CUANTAS=new Function(lee('../voz/frases.js')+';return VOCES')();
const voz=f=>{const m=/^voz.([\w-]+\.\w+)$/.exec(path.relative(RAIZ,f));return m&&m[1]},falta=v=>v==='gana-rojo-1.mp3'||/^nadie/.test(v);
const fsV={existsSync:f=>!falta(voz(f))&&fs.existsSync(f),statSync:f=>fs.statSync(f),readFileSync:f=>fs.readFileSync(f)};
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.mp3':'audio/mpeg','.png':")+';return servir')(http,fsV,path,zlib,RAIZ);
const NOM=JSON.parse(/const NOM=(\[.*?\]);/.exec(isla)[1].replace(/'/g,'"')),MESA=new Function('NOM',isla.slice(isla.indexOf('const MESA=`'),isla.indexOf('const abre='))+';return MESA')(NOM);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};

const br=await navegador('');
async function abre(muda,si){const pg=await br.pagina();await pg.di('Page.addScriptToEvaluateOnNewDocument',{source:`performance.setResourceTimingBufferSize(2000);try{localStorage.${si?"removeItem('calo-voz')":"setItem('calo-voz','no')"}}catch(e){};${muda?'HTMLMediaElement.prototype.play=function(){return new Promise(()=>{})};':''}`});
 await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala,.isla')`);await pg.hasta('typeof VOCES==="object"');await pg.js(`performance.getEntriesByType('resource').some(e=>/voz.*mp3/.test(e.name))`)&&(mal++,console.log('✗ baja frases antes del primer toque'));await pg.js(`dispatchEvent(new Event('pointerdown'));0`);if(si)await pg.hasta(`performance.getEntriesByType('resource').filter(e=>/voz.*mp3/.test(e.name)).length>=${Object.values(CUANTAS).reduce((a,b)=>a+b)-1}`);await pausa(300);
 await pg.js(`S.muted=false;window.BAJA=[];window.DICHO=[];{const h=Sonidos.habla;Sonidos.habla=v=>{BAJA.push(v);h(v)};let a=null;setInterval(()=>{const f=Voz.habla();if(f!==a){const h=Math.round(performance.now());if(a&&DICHO.length)DICHO.at(-1).d=h-DICHO.at(-1).d;a=f;if(f)DICHO.push({c:f.slice(4,-6),n:f,f:G.fase,p:G.paso,j:G.juego,d:h})}},20)};0`);return pg}
const SOLO=process.argv[2]==='estados';
/* una partida de dos juegos: quien está delante tarda siempre lo mismo; lo que va solo se mide */
const PARTIDA=`(async()=>{const e=n=>new Promise(r=>setTimeout(r,n)),L=window.LOG=[],t0=performance.now();['Ana','Berto','Carla','Dani'].forEach((n,i)=>oir({t:'hola',id:'b'+i,n}));
 const vivos=setInterval(()=>lista().forEach(p=>p.visto=Date.now()),500);G.cfg.isla=0;dadosPodio=()=>false;/* el dado del empate dura lo suyo y no siempre sale */G.cfg.dur='corta';G.cfg.juegos=['cerca','porc'];
 let k='';const mira=setInterval(()=>{const q=[G.fase,G.fase==='podio'||G.fase==='suspense'?G.paso:'',G.juego,G.ronda].join(' ');if(q!==k){k=q;L.push([q,Math.round(performance.now()-t0)])}},20);
 seguir();for(;;){const f=G.fase;if(f==='podio'){while(G.paso!==3)await e(50);await e(6800);break}if(performance.now()-t0>115000)break;
  if(f==='ruleta'){await e(2600);if(G.fase===f)seguir()}else if(f==='cartel'){await e(2200);if(G.fase===f)seguir()}
  else if(f==='jugar'){await e(1000);lista().forEach((p,i)=>responder(p,i*20+5));while(G.fase===f)await e(20)}
  else if(f==='reveal'){await e(3300);if(G.fase===f)seguir()}else if(f==='tabla'){await e(900);if(G.fase===f)seguir()}else await e(20)}
 clearInterval(vivos);clearInterval(mira);await e(300);return{log:L,fin:G.fase+G.paso,dicho:DICHO,baja:BAJA,nivel:Sonidos.ahora().nivel}})()`;
try{
 const pgs=[];for(const[m,si]of SOLO?[[0,1],[0,1]]:[[0,0],[0,1],[1,1]])pgs.push(await abre(m,si));
 /* localStorage es común a las tres: cada una ya ha leído lo suyo al cargar */
 if(!SOLO){const r=await Promise.all(pgs.map(p=>p.js(PARTIDA))),[no,sí,muda]=r,pasos=x=>x.log.map(l=>l[0].replace(/ (cerca|porc) /,' '));
 const van=x=>{const o={};x.log.forEach((l,i)=>{const f=l[0].split(' ')[0]+(/^(podio|suspense)/.test(l[0])?l[0].split(' ')[1]:'');if(x.log[i+1])(o[f]=o[f]||[]).push(x.log[i+1][1]-l[1])});return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Math.round(v.reduce((a,b)=>a+b)/v.length)]))};
 r.forEach((x,i)=>nota(x.fin==='podio3',['sin voz','con voz','voz que no arranca'][i]+': llega al podio en '+(x.log.at(-1)[1]/1000).toFixed(1)+' s'+(x.fin==='podio3'?'':' ('+x.fin+')')));
 nota(pasos(no).join()===pasos(sí).join()&&pasos(no).join()===pasos(muda).join(),'las tres pasan por las mismas '+no.log.length+' pantallas');
 const v=r.map(van),dif=Object.keys(v[0]).map(k=>[k,...v.map(o=>o[k])]);console.log('  ms por pantalla (sin / con / no arranca): '+dif.map(d=>d[0]+' '+d.slice(1).join('/')).join(', '));
 nota(dif.every(d=>Math.max(...d.slice(1))-Math.min(...d.slice(1))<200),'cada pantalla dura lo mismo (menos de 0,2 s de diferencia)');
 nota(!no.dicho.length&&!no.baja.length,'con «no» ni habla ni toca la música');
 console.log('  dice: '+sí.dicho.map(d=>d.f+' '+d.c+' ('+d.d+' ms)').join(', '));
 const cl=sí.dicho.map(d=>d.c);nota(['hola','final'].every(c=>cl.includes(c))&&cl.filter(c=>/^(cartel|juego-)/.test(c)).length===2&&/^podios?$/.test(cl.at(-1))&&sí.dicho.at(-1).f==='podio'&&sí.dicho.filter(d=>d.f==='reveal').length===sí.log.filter(l=>l[0].startsWith('reveal')).length,'habla al empezar, en los carteles, en la última ronda, en cada solución y en el podio');
 nota(Object.keys(CUANTAS).every(c=>{const l=sí.dicho.filter(d=>d.c===c).map(d=>d.n);return l.every((n,i)=>i%CUANTAS[c]===0||!l.slice(i-i%CUANTAS[c],i).includes(n))}),'no repite hasta gastar la lista');
 nota(sí.baja.includes(.3)&&sí.baja.at(-1)===1,'baja la música al hablar y la deja como estaba');nota(muda.dicho.length>3&&!muda.baja.length&&muda.dicho.every(d=>d.d<1200),'si no arranca, se deja al segundo y la música ni se toca ('+muda.dicho.length+' intentos)');
 }/* lo que no sale en esa partida */
 await pgs[1].di('Page.bringToFront');/* detrás, el navegador frena los relojes */const q=await pgs[1].js(`(async()=>{const e=n=>new Promise(r=>setTimeout(r,n)),o={};${MESA};S.muted=false;/* la mesa pone el silencio */
  /* qué diría en cada estado, sin pintarlo */
  const ve=(j,f,d={},x={})=>{Object.assign(G,{juego:j,fase:f,d,desem:null,final:false,resp:{},hasta:Date.now()+30000,tot:35},x);const m=Voz.toca(),q=m&&(typeof m[2]==='function'?m[2]():m[2]);return q?q.join('>'):''};
  mesa(4,0);G.isla=null;const id=lista().map(p=>p.id),guarda=JSON.stringify(G);
  o.callados=['pulsador','letras','crono','c_telepatia','c_doblaje','rosco','bomba','amigo','bicho','reto','trola','subasta','encuesta','todo'].filter(j=>ve(j,'jugar',{},{final:true})||ve(j,'jugar',{},{hasta:Date.now()+9000}));
  o.otras=['votar','juicio','elegir','suspense','sala'].filter(f=>ve('cerca',f));
  o.final=ve('cerca','jugar',{},{final:true});o.normal=ve('cerca','jugar');{const M=Math.random,N=G.isla;Math.random=()=>.1;const tarde={hasta:Date.now()+9000};o.tarda=[ve('cerca','jugar',{},tarde),ve('cerca','jugar',{},{...tarde,resp:Object.fromEntries(id.map(i=>[i,1]))})];o.gira=ve('','gira',{},{hechos:['x']});const is=(paso,c)=>ve('','isla',{},{isla:{num:900,i:0,orden:[],hechos:['x'],paso,c}});o.isla=[is('rueda'),is('retofin',{ok:1}),is('retofin',{ok:0}),is('casilla',{t:'pozo'}),is('cima')].join();o.juego=ve('cerca','cartel');Math.random=()=>.9;o.mitad=[is('rueda'),is('retofin',{ok:1}),is('retofin',{ok:0}),ve('cerca','jugar',{},tarde)].join('');Math.random=M;G.isla=N;o.nohay=Voz.saca(['no-existe']);id.forEach((i,k)=>G.j[i].s=9-k);o.ultimo=ve('cerca','tabla')}
  o.sin=ve('bicho','reveal',{pts:{[id[0]]:3}});
  o.gana=ve('cerca','reveal',{pts:{[id[0]]:3}});o.empate=ve('cerca','reveal',{pts:{[id[0]]:3,[id[1]]:3}});o.nadie=ve('cerca','reveal',{pts:{}});o.musica=ve('pulsador','reveal',{pts:{[id[0]]:3}});o.todo=ve('todo','reveal',{pts:{[id[0]]:3}});o.otro=ve('c_torre','cartel');
  G=JSON.parse(guarda);
  mesa(4,4);const S1=G.isla;G.isla=null;o.eq=[0,1,2,3].map(i=>{const p=lista().find(p=>p.e===i);return ve('cerca','reveal',{pts:{[p.id]:3}})}).join();{const p=lista()[0];G.cfg.eq=1;p.g='x';o.tinta=[4,5,6].map(i=>{p.c=COLORES[i];return ve('cerca','reveal',{pts:{[p.id]:3}})}).join();delete p.g;G.cfg.eq=4}G.isla=S1;
  panelMusica();const b=()=>document.querySelector('[data-x="voz"]');o.b=[b().textContent];b().click();o.b.push(b().textContent+localStorage.getItem('calo-voz'));const V0={...VOCES};Object.keys(VOCES).forEach(k=>delete VOCES[k]);panelMusica();o.b.push(!b());Object.assign(VOCES,V0);panelMusica();b().click();o.b.push(b().textContent+localStorage.getItem('calo-voz'));document.getElementById('musd').close();
  o.falta=[1,2,3].map(()=>Voz.saca(['gana-rojo'])).join();o.nada=Voz.saca(['nadie','no-existe']);
  /* la isla de verdad: el turno, tirar, y cortar al cambiar */
  mesa(4,2);seguir();G.isla.guia=0;IslaFx.quita();const s=G.isla;s.orden=s.f.map(f=>({id:f.id,dados:[6]}));s.i=1;s.paso='turno';s.num++;Voz.corta();DICHO.length=0;BAJA.length=0;Isla.tras();await e(1300);o.turno=DICHO.map(d=>d.c).join();o.baja=BAJA.join();
  s.paso='mapa';s.num++;await e(260);o.sigue=!!Voz.habla();G.fase='juicio';await e(260);o.cortada=Voz.habla()===null&&BAJA.join()==='0.3,1';G.fase='isla';s.paso='turno';
  await e(500);S.muted=true;s.num++;await e(1100);o.mudo=Voz.habla();S.muted=false;return o})()`);
 console.log('  '+JSON.stringify(q));
 nota(!q.callados.length&&!q.otras.length&&q.final==='final'&&!q.normal,'mientras se juega solo habla en la última ronda de los de mirar y tocar');
 nota(q.tarda.join()==='espera,'&&q.isla==='tirar,acierto,fallo,casilla-pozo,cima'&&q.gira==='ruleta'&&q.juego==='juego-cerca>cartel'&&!q.mitad&&q.ultimo==='ultimo'&&q.nohay===null,'si tardan, al tirar, acierto, fallo y el último de la tabla; las cuatro primeras, solo a veces, y sin grabación se calla');
 nota(q.sin==='sinNombre'&&q.gana==='gana'&&q.empate==='empate'&&q.nadie==='nadie'&&!q.musica&&!q.todo&&q.otro==='duelo>cartel','la solución: quién gana, empate o nadie; callada en la de música');
 nota(q.eq==='gana-rojo>gana,gana-azul>gana,gana-verde>gana,gana-marron>gana'&&q.tinta==='gana-morado>gana,gana-turquesa>gana,gana','los equipos, por su color');
 nota(q.b.join()==='Voz: sí,Voz: nono,true,Voz: sísi','el botón está, cambia, se recuerda y no sale si no hay frases');
 nota(!q.falta.includes('gana-rojo-1')&&q.falta.includes('gana-rojo-2')&&q.nada===null,'si falta un archivo usa los demás, y si faltan todos se calla');
 nota(/^turno-(rojo|azul)$/.test(q.turno)&&q.baja==='0.3'&&q.sigue&&q.cortada,'en la isla nombra al equipo; la frase acaba sobre el paso siguiente, y se corta donde habla la mesa');nota(!q.mudo,'con el silencio general, callada');
 pgs.forEach((p,i)=>{const c=p.consola.filter(x=>!/404/.test(x));nota(!c.length,'sin errores en la consola '+[...new Set(c)].slice(0,3).join(' | '))})
}catch(e){nota(false,String(e.stack||e))}
await br.cerrar();s.cerrar();console.log(mal?mal+' MAL':'TODO BIEN');process.exit(mal?1:0);
