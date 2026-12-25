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
  const r=await pg.js(`(()=>{const mal=[],T=[[4,6],[5,'123456','oro'],[1,'12','bronce'],[2,2,'bronce'],[5,{color:'oro',caras:[4,5,6]}],[3,{color:'plata',caras:[2,3]}],[1,{color:'bronce',caras:[1]}],[6,{color:'normal',caras:[1,2,3,4,5,6]}],['+2',{caras:['+2','+4']}],[8,{caras:[7,8,9,10]}],['e1',{caras:[0,1,2,3].map(i=>({id:'e'+i,cara:caraSVG('@'+(i+1),'#123456'),c:'#c8281c'}))}],[6,{caras:[1,1,1,6,6,1]}]];
   T.forEach(x=>{const e=document.createElement('div');e.innerHTML=IslaFx.cubo(...x);const d=JSON.parse(e.querySelector('canvas').dataset.d),l=typeof x[1]==='object'?x[1].caras:typeof x[1]==='string'?[...x[1]].map(Number):Array.from({length:x[1]},(_,i)=>i+1),v=d.h[d.q],h=Object.values(d.h);
    if(h.length!==6)mal.push('no son seis: '+x[0]);if(typeof v==='object'?!v.s.includes('g2.webp'):v!==x[0])mal.push('arriba sale '+JSON.stringify(v)+' y no '+x[0]);if(typeof x[0]==='number'&&!h.every(y=>l.includes(y)))mal.push('caras de más: '+h);if(new Set(h.map(y=>JSON.stringify(y))).size!==Math.min(6,new Set(l.map(y=>y.id||y)).size))mal.push('faltan caras de '+x[0])});return mal})()`);
  nota(!r.length,'el dado admite listas de caras, textos y dibujos, y sale lo sorteado '+r.join(' | '))}
 if(que==='todo'||que==='ruleta'){
  /* el camino de verdad: seguir() desde el mapa. Se leen las cartas que hay en pantalla; pasan por el centro las que van antes de la elegida */
  const r=await pg.js(`(()=>{const mal=[],o={};for(const[n,eq]of[[8,4],[4,0]]){mesa(n,eq);seguir();const s=G.isla;s.guia=0;let menos=99;
    for(let k=0;k<40;k++){G.fase='isla';s.paso='mapa';s.hechos=[];seguir();const l=Isla.juegos().map(j=>j.name),c=[...document.querySelectorAll('#isfx .fxc')],e=c.findIndex(x=>x.classList.contains('ele')),t=c.map(x=>x.querySelector('b').textContent),pasan=t.slice(0,e),j=juego(G.juego).name;
     if(t[e]!==j)mal.push('cae otra');menos=Math.min(menos,new Set(pasan).size);if(l.some(x=>!pasan.includes(x)))mal.push('no pasan todos');if(!pasan.includes(j))mal.push('el que cae no se había visto');if(t.some((x,i)=>i&&x===t[i-1]))mal.push('dos iguales seguidos');o.l=l.length}
    o[n+'/'+eq]='de '+o.l+' posibles pasan como poco '+menos}delete o.l;return{o,mal:[...new Set(mal)]}})()`);
  nota(!r.mal.length,'la ruleta enseña todos los minijuegos '+JSON.stringify(r.o)+' '+r.mal.join(' | '))}
 if(que==='todo'||que==='tira'){
  /* la tira sola, muchas veces y con cualquier número de juegos */
  const r=await pg.js(`(()=>{const mal=new Set(),v={};for(const n of[3,4,5,7,8,14,15,16,22,30]){const l=Array.from({length:n},(_,i)=>({id:'j'+i,name:'J'+i})),N=Math.max(18,n+4),ordenes=new Set(),cu={};
    for(let k=0;k<400;k++){const j=l[k%n],f=IslaFx.tira(l,j,N),p=f.slice(0,N).map(x=>x.id);if(f.length!==N+3)mal.add(n+' largo '+f.length);if(f[N]!==j)mal.add(n+' cae otra');if(new Set(p).size!==n)mal.add(n+' faltan');if(f.some((x,i)=>i&&x.id===f[i-1].id))mal.add(n+' dos iguales seguidas');ordenes.add(p.join());p.forEach(i=>cu[i]=(cu[i]||0)+1)}
    const k=Math.max(1,Math.min(4,(n-1)>>1));if(IslaFx.tira(l,l[0],N).some((x,i,f)=>f.slice(Math.max(0,i-k),i).includes(x)))mal.add(n+' vuelve demasiado pronto');if(ordenes.size<(n>4?380:60))mal.add(n+' se repite el orden: '+ordenes.size);const c=Object.values(cu);if(Math.max(...c)>1.35*Math.min(...c))mal.add(n+' unas salen más: '+Math.min(...c)+'-'+Math.max(...c));v[n]=Math.min(...c)+'-'+Math.max(...c)}return{v,mal:[...mal]}})()`);
  nota(!r.mal.length,'4000 tiras: pasan todos, barajados y sin repetir seguido. Veces que pasa cada uno: '+JSON.stringify(r.v)+' '+r.mal.join(' | '));
  /* uno y dos posibles, y girar otra vez a mitad: solo queda la segunda y solo suena una fanfarria */
  const q=await pg.js(`(async()=>{const mal=[],e=n=>new Promise(r=>setTimeout(r,n)),l=JUEGOS.slice(0,15),de=()=>[...document.querySelectorAll('#isfx .fxc')].length;let f=0;const F=fanfare;fanfare=()=>{f++};
   IslaFx.velocidad(5);IslaFx.sorteo(l.slice(0,1),l[0],'x');if(de()!==1||document.querySelector('.fxrod'))mal.push('con uno finge ruleta');IslaFx.sorteo(l.slice(0,2),l[1],'x');if(de()!==2||document.querySelector('.fxrod'))mal.push('con dos finge ruleta');await e(700);const luz=[...document.querySelectorAll('.fxc.fxluz')];if(luz.length!==1||!luz[0].classList.contains('ele'))mal.push('la luz no acaba en la que sale');
   f=0;IslaFx.sorteo(l,l[2],'x');await e(700);IslaFx.sorteo(l,l[5],'x');if(document.querySelectorAll('#isfx').length!==1)mal.push('dos escenas');if(document.querySelector('#isfx strong').textContent!==l[5].name)mal.push('queda la vieja');await e(1250);if(f!==1)mal.push('fanfarrias: '+f);await e(400);if(IslaFx.hay())mal.push('no se quita');
   f=0;IslaFx.sorteo(l,l[2],'x');await e(200);document.querySelector('#isfx').click();await e(1400);if(f)mal.push('tras saltarla suena');IslaFx.velocidad(1);fanfare=F;return mal})()`);
  nota(!q.length,'con uno o dos no hay tira, y girar otra vez corta lo anterior '+q.join(' | '))}
 if(que==='todo'||que==='turno'){
  const mide=`(()=>{const b=document.querySelector('.fxtur .fxba b'),g=[...document.querySelectorAll('.fxtur .fxge span')],r=e=>e.getBoundingClientRect(),W=innerWidth,H=innerHeight,m=[];document.getAnimations().forEach(a=>{if(a.effect.target&&a.effect.target.closest&&a.effect.target.closest('.fxtur')){a.pause();a.currentTime=1500}});
    [b,document.querySelector('.fxpi'),...g].forEach(e=>{const x=r(e);if(x.left<0||x.right>W||x.top<0||x.bottom>H)m.push('se sale '+(e.className||e.tagName)+' '+[x.left,x.right,x.top,x.bottom].map(Math.round))});const c=e=>{const x=r(e);return(x.left+x.right)/2};if(Math.abs(c(b)-W/2)>2)m.push('nombre descentrado');if(Math.abs((r(g[0]).left+r(g.at(-1)).right)/2-W/2)>2)m.push('gente descentrada');return{m,g:g.length,l:r(b).height}})()`;
  for(const[w,h]of[[1920,1080],[1366,768],[1280,720]]){await talla(w,h);const mal=[];
   for(const[n,eq,m]of[[2,2],[16,2],[12,2],[4,0],[2,1,'[8]']]){await isla1(n,eq,`Isla.prisa(.001);s.orden=s.f.map(f=>({id:f.id,dados:[6,4]}));s.i=0;s.paso='turno';s.num++;${eq===1?"G.j.j0.n='Wenceslao Gómez y su cuadrilla'":eq?'':"G.j.j0.n='MMMMMMMMMMMMMM'"};Isla.tras()`,m);const r=await pg.js(mide);r.m.forEach(x=>mal.push(n+'/'+eq+' '+x));const van=eq===1?8:eq?Math.min(8,n/eq):1;if(r.g!==van)mal.push(n+'/'+eq+' caras '+r.g)}
   nota(!mal.length,`el cartel de turno cabe y está centrado a ${w}×${h} ${mal.join(' | ')}`)}
  await talla(1280,720);await isla1(4,0,`Isla.prisa(1);s.orden=s.f.map(f=>({id:f.id,dados:[6]}));s.i=0;s.paso='turno';s.num++;Isla.tras()`);const t0=Date.now();await pg.hasta('!document.querySelector(".fxtur")');const ms=Date.now()-t0;nota(ms>2500&&ms<3500,'dura '+ms+' ms y después queda el panel: '+await pg.js(`document.querySelector('.istu h3').textContent===Isla.quien(G.isla.orden[0].id).n`))}
 if(dir&&(que==='fotos'||que==='dados')){
  await pg.js(dados+`([[4,6],[5,{color:'oro',caras:[4,5,6]},'',1],[3,{color:'plata',caras:[2,3]}],[1,{color:'bronce',caras:[1]},'',1],['+2',{caras:['+2','+4','+6']}],[8,{caras:[7,8,9,10]},'',1],...['e0','e1','e2','e3'].map((v,i)=>[v,{caras:[0,1,2,3].map(i=>({id:'e'+i,cara:caraSVG('@'+(i+1),COLORES[i]),c:COLORES[i]}))},'',i%2]),[6,{color:'#1d4a8a',caras:[1,2,3,4,5,6]}],['r',{caras:[{id:'r',cara:Retrato.svg('00000000000','#c8281c'),c:'#2f8a3e'}]}]]);0`);
  await pausa(3200);await foto('dados');await pg.js(`document.getElementById('mesa1').innerHTML='<div style="font-size:8vw;display:flex;grid-column:1/-1">'+[IslaFx.plano(6),IslaFx.plano({color:'oro',caras:[4,5,6]}),IslaFx.plano({color:'plata',caras:[2,3]}),IslaFx.plano({color:'bronce',caras:[1]}),IslaFx.plano(6,5),IslaFx.plano({caras:[{id:'a',cara:caraSVG('@3','#c8281c')}]},'a')].map(x=>x.replace('<svg ','<svg style="width:12vw" ')).join('')+'</div>';0`);await pausa(400);await foto('dados-planos');await pg.js(`document.getElementById('mesa1').remove();0`)}
 if(que==='fotos')for(const t of process.argv.length>4?process.argv.slice(4):['1280x720']){
  const[w,h]=t.split('x').map(Number);await talla(w,h);
  /* pausa: para las animaciones en ese instante */
  const saca=async(n,ms=0,para=0)=>{await pausa(ms);await pg.js(`document.querySelectorAll('.sello,#iris').forEach(e=>e.remove());document.getAnimations().forEach(a=>{const e=a.effect.target,f=e&&e.closest&&e.closest('#isfx');if(${para}&&f){a.pause();a.currentTime=${para}}else if(!f&&a.effect.getComputedTiming().iterations!==Infinity)a.finish()});0`);await pausa(120);
   const l=await pg.js(`(()=>{const l=[];document.querySelectorAll('#app :is(button,h2,h3,p,li,.isd,.iscar,.isor>div,.isdu>div)').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+1||r.left<-1||r.top<-1||r.bottom>innerHeight+1))l.push('fuera '+e.tagName+'.'+e.className)});const a=$('islad');if(a&&a.scrollHeight>a.clientHeight+2)l.push('no cabe el lado: '+a.scrollHeight+'>'+a.clientHeight);const c=document.querySelector('.iscar'),m=document.querySelector('.ismar');if(c&&c.offsetHeight>m.clientHeight-8)l.push('el cartel no cabe en el mapa');return l})()`);nota(!l.length,t+' '+n+' '+l.join(' | '));await foto(n+'-'+w)};
  const Q=`s.preg={q:'Aquí va una pregunta de ejemplo, de largo parecido al de las de verdad, para ver cómo queda',a:1240,v:900,n:'Y aquí, su explicación.'};`,D=`s.orden=s.f.map((f,i)=>({id:f.id,dados:i<3?[6,[4,3,2][i]]:[6]}));s.i=0;s.r=4;`,P=(ex,...m)=>isla1(m[0]||12,m[1]??4,`Isla.prisa(.001);${D}${ex};s.num++;Isla.pinta()`,m[2]);
  await P(`s.paso='mapa'`);await saca('01-mapa',700);await P(`s.paso='orden'`);await saca('02-orden',300);
  await isla1(8,4);await pg.js(`seguir();0`);await saca('03-ruleta',0,900);await saca('04-ruleta-cae',0,6400);
  for(const[k,n,eq,m]of[['uno',4,0],['ocho',16,2],['tres',12,4],['un-movil',3,1,'[6,2,1]']]){await isla1(n,eq,`Isla.prisa(.001);${D}s.paso='turno';s.num++;Isla.tras()`,m);await saca('05-turno-'+k,0,1500);await pg.js('IslaFx.quita();0');await saca('06-fijo-'+k)}
  await P(`s.paso='rueda';s.dados=[6,4];s.sale=[5,3]`);await saca('07-dados',2600);
  for(const[t,x]of[['avanza','q:3'],['duelo','con:s.f[3].id'],['sorpresa','k:"trineo"']]){await P(`s.paso='casilla';s.c={t:'${t}',nueva:1,${x}}`);await saca('08-'+t)}
  await P(`s.paso='reto';${Q}s.c={t:'reto'};s.tir={id:'j0',n:'Ana',f:'@1',c:'#c8281c'}`);await saca('09-reto');await P(`s.paso='retofin';${Q}s.c={t:'reto',ok:1};s.resp={reto:'mas'}`);await saca('10-retofin');
  await P(`s.paso='apuesta';s.c={t:'duelo',con:s.f[3].id};s.apu={[s.f[1].id]:{id:'j1',n:'Bartolomé Luis'},[s.f[2].id]:{id:'j2',n:'Concepción Mar'}};s.resp={}`);await saca('11-apuesta');
  await P(`s.paso='duelo';${Q}s.c={t:'duelo',con:s.f[3].id};s.duo={[s.f[0].id]:{id:'j0',n:'Ana',f:'@1',c:'#c8281c'},[s.f[3].id]:{id:'j3',n:'Wenceslao Gómz',f:'@4',c:'#1d4a8a'}};s.resp={}`);await saca('12-duelo');
  await P(`s.paso='premio';s.c={t:'duelo',con:s.f[3].id,gana:s.f[0].id,ap:{[s.f[1].id]:s.f[0].id}};s.pre={id:'j0',n:'Ana'};s.preg=null`);await saca('13-premio');
  await P(`s.n=40;s.cas=s.cas.slice(0,40).concat('cima');s.f.forEach((f,i)=>f.pos=[5,5,5,5][i]);s.paso='turno'`);await saca('14-juntas');
  await isla1(4,0,`Isla.prisa(.001);${D}s.paso='casilla';s.c={t:'duelo',con:s.f[2].id};IslaFx.duelo(...[0,2].map(i=>({...Isla.quien(s.f[i].id),cara:document.querySelectorAll('.ispu .isro')[i].outerHTML})),[]);0`);await saca('15-duelo-caras',0,1500);
  /* nombres largos: el panel fijo con todos los botones, y un duelo de verdad con su ruleta */
  const L=['Wenceslao Gómz','Maximiliana MM','Concepción Mar','MMMMMMMMMMMMMM'];
  for(const eq of[0,1]){const pon=ex=>isla1(4,eq,`Isla.prisa(.001);${JSON.stringify(eq?['Los de la mesa del fondo',...L.slice(1)]:L)}.forEach((n,i)=>G.j['j'+i].n=n);${D}s.tir={id:'j0',n:'Wenceslao Gómz',f:'@1',c:'#c8281c'};${ex};s.num++;Isla.pinta()`,'[4]');
   await pon(`s.paso='turno'`);await saca('16-largo-turno-'+(eq?'movil':'sueltos'));await pon(`s.paso='reto';${Q}s.c={t:'reto'}`);await saca('17-largo-reto-'+(eq?'movil':'sueltos'))}
  await isla1(4,0,`Isla.prisa(.001);${JSON.stringify(L)}.forEach((n,i)=>G.j['j'+i].n=n);${D}s.paso='cae';s.cas[17]='duelo';Isla.avanza()`);await saca('18-duelo-pasan',0,500);await saca('19-duelo-sale',0,1700);
  await pg.js(`IslaFx.quita();while(G.fase==='isla')Isla.avanza();0`);const cu=await pg.js(`document.querySelectorAll('#isfx .fxrod .fxc').length`);nota(cu>18,t+' la ruleta del duelo, con '+cu+' tarjetas');await saca('20-ruleta-duelo',0,900);await saca('21-ruleta-duelo-cae',0,3900);
  for(const k of[1,2]){await pg.js(`IslaFx.quita();IslaFx.sorteo(JUEGOS.slice(0,${k}),JUEGOS[0],'El minijuego de la ronda');0`);if(k===2)await saca('22-dos',1500);await pausa(k===1?1500:1750);await saca(k===1?'23-uno-cae':'24-dos-cae',0,k===1?2050:3500)}}
}catch(e){nota(false,'se para: '+(e.stack||e))}
nota(!pg.consola.length,'sin errores en la consola '+[...new Set(pg.consola)].slice(0,4).join(' | '));
await br.cerrar();s.cerrar();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
