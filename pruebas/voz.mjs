/* La voz del presentador (voz.js), con frases de mentira (los efectos del juego) y el sonido del navegador apagado. Sin red y con jugadores inventados.
   node pruebas/voz.mjs estados   solo qué diría en cada momento, sin las partidas (10 s)
   node pruebas/voz.mjs      tres partidas cortas a la vez, en un solo navegador: sin voz, con voz y con una voz que nunca arranca. Un minuto y medio */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(RAIZ,'pruebas',f),'utf8'),src=lee('ejecutar.mjs'),isla=lee('isla.mjs');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
/* la carpeta voz/ se inventa aquí: dos frases por clave, y falta el archivo de la primera de «gana-rojo» y las dos de «nadie» */
const CLAVES=['bienvenida','turno','tirar','espera','acierto','fallo','ronda','nadie','empate','ultimo','ultimaRonda','podio','juego','juego-cerca','juego-porc',...['rojo','azul','verde','marron'].flatMap(c=>['equipo-'+c,'gana-'+c,'podio-'+c])];
const FRASES=Buffer.from('window.VOZ='+JSON.stringify(Object.fromEntries(CLAVES.map(c=>[c,[1,2].map(n=>({t:c,f:'voz/'+c+'-'+n+'.mp3'}))])))),SON=fs.readFileSync(path.join(RAIZ,'sonidos/efectos/acierto-1.mp3'));
const voz=f=>{const m=/^voz.([\w-]+\.\w+)$/.exec(path.relative(RAIZ,f));return m&&m[1]},falta=v=>v==='gana-rojo-1.mp3'||/^nadie/.test(v);
const fsV={existsSync:f=>voz(f)?!falta(voz(f)):fs.existsSync(f),statSync:f=>voz(f)?{isFile:()=>true}:fs.statSync(f),readFileSync:f=>voz(f)?voz(f)==='frases.js'?FRASES:SON:fs.readFileSync(f)};
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.mp3':'audio/mpeg','.png':")+';return servir')(http,fsV,path,zlib,RAIZ);
const NOM=JSON.parse(/const NOM=(\[.*?\]);/.exec(isla)[1].replace(/'/g,'"')),MESA=new Function('NOM',isla.slice(isla.indexOf('const MESA=`'),isla.indexOf('const abre='))+';return MESA')(NOM);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};

const br=await navegador('');
async function abre(muda,si){const pg=await br.pagina();await pg.di('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.${si?"setItem('calo-voz','si')":"removeItem('calo-voz')"}}catch(e){};${muda?'HTMLMediaElement.prototype.play=function(){return new Promise(()=>{})};':''}`});
 await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala,.isla')`);await pg.hasta('window.VOZ');
 await pg.js(`S.muted=false;window.BAJA=[];window.DICHO=[];{const h=Sonidos.habla;Sonidos.habla=v=>{BAJA.push(v);h(v)};let a=null;setInterval(()=>{const f=Voz.habla();if(f!==a){a=f;if(f)DICHO.push({c:f.slice(4,-6),n:f,f:G.fase,p:G.paso,j:G.juego,d:Math.round(performance.now())});else if(DICHO.length)DICHO.at(-1).d=Math.round(performance.now()-DICHO.at(-1).d)}},20)};0`);return pg}
const SOLO=process.argv[2]==='estados';
/* una partida de dos juegos: quien está delante tarda siempre lo mismo; lo que va solo se mide */
const PARTIDA=`(async()=>{const e=n=>new Promise(r=>setTimeout(r,n)),L=window.LOG=[],t0=performance.now();['Ana','Berto','Carla','Dani'].forEach((n,i)=>oir({t:'hola',id:'b'+i,n}));
 const vivos=setInterval(()=>lista().forEach(p=>p.visto=Date.now()),500);G.cfg.isla=0;dadosPodio=()=>false;/* el dado del empate dura lo suyo y no siempre sale */G.cfg.dur='corta';G.cfg.juegos=['cerca','porc'];
 let k='';const mira=setInterval(()=>{const q=[G.fase,G.fase==='podio'||G.fase==='suspense'?G.paso:'',G.juego,G.ronda].join(' ');if(q!==k){k=q;L.push([q,Math.round(performance.now()-t0)])}},20);
 seguir();for(;;){const f=G.fase;if(f==='podio'){while(G.paso!==3)await e(50);await e(4500);break}if(performance.now()-t0>115000)break;
  if(f==='ruleta'){await e(2600);if(G.fase===f)seguir()}else if(f==='cartel'){await e(2200);if(G.fase===f)seguir()}
  else if(f==='jugar'){await e(1000);lista().forEach((p,i)=>responder(p,i*20+5));while(G.fase===f)await e(20)}
  else if(f==='reveal'){await e(3300);if(G.fase===f)seguir()}else if(f==='tabla'){await e(2300);if(G.fase===f)seguir()}else await e(20)}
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
 const cl=sí.dicho.map(d=>d.c);nota(['bienvenida','juego-cerca','juego-porc','ultimaRonda'].every(c=>cl.includes(c))&&/^(podio|empate)$/.test(cl.at(-1))&&sí.dicho.at(-1).f==='podio'&&sí.dicho.filter(d=>d.f==='reveal').length===sí.log.filter(l=>l[0].startsWith('reveal')).length,'habla al empezar, en los carteles, en la última ronda, en cada solución y en el podio');
 nota(sí.dicho.every((d,i)=>!sí.dicho.slice(0,i).some(x=>x.n===d.n&&sí.dicho.filter(y=>y.c===d.c).length<3)),'no repite hasta gastar la lista');
 nota(sí.baja.includes(.3)&&sí.baja.at(-1)===1,'baja la música al hablar y la deja como estaba');nota(muda.dicho.length>3&&!muda.baja.length&&muda.dicho.every(d=>d.d<1200),'si no arranca, se deja al segundo y la música ni se toca ('+muda.dicho.length+' intentos)');
 }/* lo que no sale en esa partida */
 const q=await pgs[1].js(`(async()=>{const e=n=>new Promise(r=>setTimeout(r,n)),o={};${MESA};S.muted=false;/* la mesa pone el silencio */
  /* qué diría en cada estado, sin pintarlo */
  const ve=(j,f,d={},x={})=>{Object.assign(G,{juego:j,fase:f,d,desem:null,final:false,resp:{},hasta:Date.now()+30000,tot:35},x);const m=Voz.toca(),q=m&&(typeof m[2]==='function'?m[2]():m[2]);return q?q.join('>'):''};
  mesa(4,0);G.isla=null;const id=lista().map(p=>p.id),guarda=JSON.stringify(G);
  o.callados=['pulsador','letras','crono','c_telepatia','c_doblaje','rosco','bomba','amigo','bicho','reto','trola','subasta','encuesta','todo'].filter(j=>ve(j,'jugar',{},{final:true})||ve(j,'jugar',{},{hasta:Date.now()+9000}));
  o.otras=['votar','juicio','elegir','suspense','gira','sala'].filter(f=>ve('cerca',f));
  o.final=ve('cerca','jugar',{},{final:true});o.normal=ve('cerca','jugar');o.tarda=ve('cerca','jugar',{},{hasta:Date.now()+9000});o.todos=ve('cerca','jugar',{},{hasta:Date.now()+9000,resp:Object.fromEntries(id.map(i=>[i,1]))});
  o.gana=ve('cerca','reveal',{pts:{[id[0]]:3}});o.empate=ve('cerca','reveal',{pts:{[id[0]]:3,[id[1]]:3}});o.nadie=ve('cerca','reveal',{pts:{}});o.musica=ve('pulsador','reveal',{pts:{[id[0]]:3}});o.todo=ve('todo','reveal',{pts:{[id[0]]:3}});o.otro=ve('c_torre','cartel');
  G=JSON.parse(guarda);
  mesa(4,4);const S1=G.isla;G.isla=null;o.eq=[0,1,2,3].map(i=>{const p=lista().find(p=>p.e===i);return ve('cerca','reveal',{pts:{[p.id]:3}})}).join();G.isla=S1;
  panelMusica();const b=()=>document.querySelector('[data-x="voz"]');o.b=[b().textContent];b().click();o.b.push(b().textContent+localStorage.getItem('calo-voz'));const V0=VOZ;VOZ={};panelMusica();o.b.push(!b());VOZ=V0;panelMusica();b().click();o.b.push(b().textContent+localStorage.getItem('calo-voz'));document.getElementById('musd').close();
  o.falta=[1,2,3].map(()=>Voz.saca(['gana-rojo']).f).join();o.nada=Voz.saca(['nadie','no-existe']);
  /* la isla de verdad: el turno, tirar, y cortar al cambiar */
  mesa(4,2);seguir();G.isla.guia=0;IslaFx.quita();const s=G.isla;s.orden=s.f.map(f=>({id:f.id,dados:[6]}));s.i=1;s.paso='turno';s.num++;Voz.corta();DICHO.length=0;BAJA.length=0;Isla.tras();await e(1300);o.turno=DICHO.map(d=>d.c).join();o.baja=BAJA.join();
  s.num++;await e(260);o.cortada=Voz.habla()===null&&BAJA.join()==='0.3,1';
  await e(500);S.muted=true;s.num++;await e(1100);o.mudo=Voz.habla();S.muted=false;s.c={ok:1};s.paso='retofin';o.ok=Voz.toca()[2].join();s.c={ok:0};o.mal=Voz.toca()[2].join();return o})()`);
 console.log('  '+JSON.stringify(q));
 nota(!q.callados.length&&!q.otras.length&&q.final==='ultimaRonda'&&!q.normal&&!q.todos&&q.tarda==='espera','mientras se juega solo habla en los de mirar y tocar: última ronda y si tardan');
 nota(q.gana==='ronda'&&q.empate==='empate'&&q.nadie==='nadie'&&!q.musica&&!q.todo&&q.otro==='juego-c_torre>juego','la solución: quién gana, empate o nadie; callada en la de música');
 nota(q.eq==='gana-rojo>ronda,gana-azul>ronda,gana-verde>ronda,gana-marron>ronda','los equipos, por su color');
 nota(q.b.join()==='Voz: sí,Voz: nono,true,Voz: sísi','el botón está, cambia, se recuerda y no sale si no hay frases');
 nota(q.falta==='voz/gana-rojo-2.mp3,voz/gana-rojo-2.mp3,voz/gana-rojo-2.mp3'&&q.nada===null,'si falta un archivo usa los demás, y si faltan todos se calla');
 nota(/^equipo-(rojo|azul)$/.test(q.turno)&&q.baja==='0.3'&&q.cortada,'en la isla nombra al equipo, y al avanzar se corta y sube la música');nota(!q.mudo,'con el silencio general, callada');nota(q.ok==='acierto'&&q.mal==='fallo','acierto y fallo en la pregunta de la isla');
 pgs.forEach((p,i)=>{const c=p.consola.filter(x=>!/404/.test(x));nota(!c.length,'sin errores en la consola '+[...new Set(c)].slice(0,3).join(' | '))})
}catch(e){nota(false,String(e.stack||e))}
await br.cerrar();s.cerrar();console.log(mal?mal+' MAL':'TODO BIEN');process.exit(mal?1:0);
