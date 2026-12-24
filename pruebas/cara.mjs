/* «Cara a cara» en Chrome sin ventana, con nombres inventados:  node pruebas/cara.mjs noche|recarga|sinred|copia|bomba|fotos [carpeta]
   noche: 16 rondas pulsando botones, con gente que entra y sale. recarga: en cada pantalla. sinred: servidor caído tras cargar.
   copia: con sw-cara.js, abrir y recargar con el servidor caído. fotos: cada pantalla a 1280×720 y 1920×1080, y si algo se sale. */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),que=process.argv[2]||'noche',dir=process.argv[3];
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const NOM=['Ana','Bartolomé Luis','Concepción Mar','Wenceslao Gómz','Iñaki','Eugenia','Fermín','Maximiliana MM','Úrsula','Julián','Kiko','Leonor','Montserrat','Nicolás','Óscar','Purificación'];
const s=await servir(),br=await navegador(''),pg=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const tam=(w,h)=>pg.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
const E=()=>pg.js(`JSON.parse(localStorage.getItem('calo-cara'))`),pulsa=q=>pg.js(`(()=>{const e=document.querySelector(${JSON.stringify(q)});if(!e)throw Error('no está '+${JSON.stringify(q)}+' en '+document.body.dataset.p);e.click();return 1})()`),hay=q=>pg.js(`!!document.querySelector(${JSON.stringify(q)})`);
const enlace='#familia='+Buffer.from(NOM.join(',')).toString('base64').replace(/\+/g,'-').replace(/\//g,'_');
const abre=async(q='')=>{await pg.ve(s.url+'cara.html'+q+enlace);await pg.hasta(`document.querySelector('.quienes')`)};
const quieta=()=>pg.hasta(`!document.querySelector('.girando')`);
/* se sale algo: botones, textos o caras fuera de la pantalla o de su caja */
const FUERA=`(()=>{const W=innerWidth,H=innerHeight,l=[];if(document.documentElement.scrollHeight>H+1||document.documentElement.scrollWidth>W+1)l.push('la página se desplaza '+document.documentElement.scrollHeight+'>'+H);
 const h=document.querySelector('.hoja'),R=h&&h.getBoundingClientRect();
 document.querySelectorAll('#app :is(button,a,h1,h2,p,li,span,small,strong,img,figcaption)').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!e.textContent&&e.tagName!=='IMG')return;const n=e.tagName+'.'+e.className+' «'+e.textContent.slice(0,30)+'»';if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1)l.push('fuera: '+n);else if(h&&h.contains(e)&&(r.bottom>R.bottom-6||r.top<R.top+4))l.push('pisa el marco: '+n)});
 const c=[...document.querySelectorAll('.bando,.tarj,.op,.quita,.resto li,.tabla li,.pie,.gale,.ops,.bandos,.tabla,.avisos,.resto')];c.forEach(e=>{if(e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3)l.push('no cabe: '+e.className+' '+e.scrollWidth+'x'+e.scrollHeight+' en '+e.clientWidth+'x'+e.clientHeight)});
 const s=h&&[...h.children].filter(e=>e.offsetHeight);if(s)for(let i=1;i<s.length;i++){const a=s[i-1].getBoundingClientRect(),b=s[i].getBoundingClientRect();if(b.top<a.bottom-2)l.push('se pisan: '+s[i-1].className+' y '+s[i].className)}
 document.querySelectorAll('#app img').forEach(e=>{if(e.offsetWidth&&(!e.complete||!e.naturalWidth))l.push('sin dibujo '+e.src);else if(e.offsetWidth&&e.offsetHeight<26)l.push('dibujo enano '+e.offsetHeight)});return [...new Set(l)]})()`;
async function ronda(corta){ /* del sorteo al marcador, con los botones de verdad */
 await quieta();let e=await E();const r=e.ronda,vistos={j:r.j,f:r.f};
 const ids=[...r.eq.flat(),...r.resto.map(x=>x.id)];if(new Set(ids).size!==e.estan.length||ids.some(x=>!e.estan.includes(x)))nota(false,'reparto mal en '+r.j);
 await pulsa('#vale');await pulsa('#vale');
 if(await hay('#mecha')){e=await E();vistos.tarj=e.ronda.tarj.map(i=>r.j+i);await pg.js('Mecha.dura=()=>700;0');await pulsa('#va');await pg.hasta(`document.querySelector('.gana')`)}
 else{for(let k=0;k<7;k++){if(await hay('#ensena')){await pulsa('#ensena');if(!await pg.js(`!document.querySelector('.tapada')`))nota(false,'la tarjeta no se destapa')}
  if(!corta){await pulsa('#va');await pausa(250);await pulsa('#va')}if(await hay('#sigue'))await pulsa('#sigue');else break}
 e=await E();vistos.tarj=e.ronda.tarj.map(i=>r.j+i);await pulsa('#gana')}
 const ops=await pg.js(`[...document.querySelectorAll('.op')].map(e=>e.id)`);if(ops.length)await pulsa('#'+ops[Math.floor(Math.random()*ops.length)]);else{await pulsa('[data-g]');await pulsa('[data-prin]')}
 const f=await E();if(f.hist.length!==e.hist.length+1||f.pant!=='marca')nota(false,'no se apunta '+r.j);return vistos}
try{
 await tam(1280,720);
 if(que==='noche'){ /* sin animaciones, para ir rápido: la del sorteo se prueba en las demás */
  await pg.di('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await pg.di('Network.setCacheDisabled',{cacheDisabled:true});await abre();  nota(await pg.js(`!location.hash&&document.body.innerText.includes('Montserrat')`),'Los nombres salen y se van de la dirección');
  await pulsa('#juega');const tj=[],js={},fo={};
  for(let i=0;i<30;i++){const v=await ronda(i%5>0);tj.push(...v.tarj);js[v.j]=(js[v.j]||0)+1;fo[v.f]=(fo[v.f]||0)+1;
   if(i===5||i===9||i===13){await pulsa('#gente');for(const x of i===5?['@3','@7','@8','@12','@15']:i===9?['@1','@2','@4','@5','@6','@9']:['@3','@7','@1'])await pulsa(`[data-x="${x}"]`);await pulsa('#juega')}
   else if(i===7){const antes=(await E()).hist.length;await pulsa('#desh');nota((await E()).hist.length===antes-1&&await hay('.ops'),'Corregir el resultado lo quita y vuelve a preguntar');await pulsa((await hay('.op'))?'.op':'[data-prin]');nota((await E()).hist.length===antes,'y se apunta de nuevo');await pulsa('#mas')}
   else if(i<29)await pulsa('#mas')}
  nota(new Set(tj).size===tj.length,`Treinta juegos con ${tj.length} tarjetas, ninguna repetida`);nota(Object.keys(js).length===18,'Han salido los dieciocho: '+JSON.stringify(js));console.log('  Formatos: '+JSON.stringify(fo));
  const e=await E(),tot=Object.values(e.hist.reduce((t,p)=>{for(const k in p.pts)t[k]=(t[k]||0)+p.pts[k];return t},{})).reduce((x,y)=>x+y,0);
  nota(tot===await pg.js(`[...document.querySelectorAll('.tabla i')].reduce((a,e)=>a+ +e.textContent,0)`),`El marcador suma lo apuntado (${tot} puntos)`);
  await pulsa('#tabla');nota(await hay('.podioa .p1 figure'),'Podio con alguien en lo alto');await pulsa('#vuelve');await quieta();
  /* botones del sorteo */
  await pulsa('#gente');await pulsa('#mez');for(const x of['@10','@11'])await pulsa(`[data-e="${x}"]`);for(const x of['@13','@14'])for(let i=0;i<2;i++)await pulsa(`[data-e="${x}"]`);const ed=(await E()).edad;nota(ed['@10']==='p'&&ed['@13']==='m','Edades marcadas');
  await pulsa('#losj');await pg.js(`document.querySelectorAll('.lisj input').forEach(i=>{if(!['maletines','objeto'].includes(i.value))i.click()});document.getElementById('listo').click()`);await pausa(200);nota((await E()).off.length===16,'Desmarcados dieciséis juegos');
  await pulsa('#juega');await quieta();if(await hay('#pasa'))await pulsa('#pasa');await quieta();let x=await E();nota(['maletines','objeto'].includes(x.ronda.j),'Solo salen los marcados');const j1=x.ronda.j;await pulsa('#pasa');await quieta();nota((await E()).ronda.j!==j1,'Pasar juego trae el otro');
  let igual=0;for(let i=0;i<6;i++){x=await E();await pulsa('#otra');await quieta();const y=await E();const fi=r=>r.eq.map(q=>[...q].sort().join()).sort().join('/');if(fi(x.ronda)===fi(y.ronda))igual++}nota(!igual,'Volver a sortear seis veces: siempre distinto');
  x=await E();const dentro=x.ronda.eq[0][0],fuera=x.ronda.resto[0].id;await pulsa('#camb');await pulsa(`.bandos [data-f="${dentro}"]`);await pulsa(`.resto [data-f="${fuera}"]`);const y=await E();nota(y.ronda.eq[0].includes(fuera)&&y.ronda.resto.some(o=>o.id===dentro),'Cambiar a una persona');
  await pulsa('#gente');await pulsa(`[data-x="${fuera}"]`);await pulsa('#juega');const z=await E();nota(z.ronda&&!JSON.stringify(z.ronda).includes('"'+fuera+'"'),'Si se va alguien que jugaba, entra otra persona');
 }
 if(que==='bomba'){
  await abre();const sola=async()=>{await pg.js(`(()=>{const g=JSON.parse(localStorage.getItem('calo-cara'));g.off=JuegosCara.map(j=>j.id).filter(x=>x!=='bomba');g.ronda=null;g.pant='quien';localStorage.setItem('calo-cara',JSON.stringify(g))})()`);await pg.ve(s.url+'cara.html?b='+Math.random());await pg.hasta(`document.querySelector('#juega')`)};
  for(const x of['@1','@2','@3','@4','@5','@6','@7','@8','@9','@10'])await pulsa(`[data-x="${x}"]`);await sola();await pulsa('#juega');await quieta();await pulsa('#vale');nota(/blando/.test(await pg.js('document.body.innerText')),'Las reglas piden algo blando');await pulsa('#vale');
  const c1=await pg.js(`document.querySelector('.mecha strong').textContent`);await pulsa('#otrat');nota(await pg.js(`document.querySelector('.mecha strong').textContent`)!==c1,'«Otra categoría» la cambia');
  await pg.js(`window.tics=[];const t=Mecha.tic;Mecha.dura=()=>9000;Mecha.prisa=()=>8;Mecha.tic=()=>{tics.push(performance.now());t()};0`);await pulsa('#va');await pausa(1500);nota(await hay('.mch.arde')&&!await hay('[data-prin]'),'Encendida no hay botón grande que la pare sin querer');
  await pulsa('#apaga');const n1=await pg.js('tics.length');await pausa(1300);nota(n1>1&&await pg.js('tics.length')===n1&&await hay('#va'),'Parar y repetir la apaga');
  await pg.js('tics=[];0');await pulsa('#va');await pg.hasta(`document.querySelector('.gana')`,15000);const v=await pg.js(`(()=>{const d=tics.slice(1).map((x,i)=>x-tics[i]);return[d[0],d[d.length-1],d.length]})()`);nota(v[0]>v[1]*2,`El tictac se acelera (${v.map(Math.round).join(', ')})`);
  nota(await hay('#tiempo:not([hidden])')&&/tenía/.test(await pg.js(`document.querySelector('.gana h2').textContent`)),'Explota y pregunta quién la tenía');
  await pulsa('[data-g="@13"]');await pulsa('[data-g="@12"]');nota(await pg.js(`document.querySelectorAll('[data-g][aria-pressed=true]').length`)===1,'Solo le explota a una persona');await pulsa('#cae');const u=(await E()).hist.at(-1);nota(!u.pts['@12']&&Object.keys(u.pts).length===5&&Object.values(u.pts).every(x=>x===1),'1 punto para los demás');
  await pulsa('#mas');await quieta();await pulsa('#vale');await pulsa('#vale');await pulsa('#va');await pausa(600);await pg.ve(s.url+'cara.html?b=z');await pg.hasta(`document.querySelector('#mecha')`);nota(await hay('#va')&&!await hay('.mch.arde'),'Al recargar se queda apagada, con la misma categoría');
 }
 if(que==='recarga'){
  await abre();await pg.js(`(()=>{const g=JSON.parse(localStorage.getItem('calo-cara')||'{}');g.off=['bomba'];localStorage.setItem('calo-cara',JSON.stringify(g))})()`);await pg.ve(s.url+'cara.html');await pg.hasta(`document.querySelector('.quienes')`);const rec=async t=>{const a=await E(),p=await pg.js('document.body.dataset.p');await pg.ve(s.url+'cara.html?r='+Math.random());await pg.hasta(`document.body.dataset.p`);const b=await E();const l=o=>{o=JSON.parse(JSON.stringify(o));if(o.ronda){delete o.ronda.corre;o.ronda.resta=0}return JSON.stringify(o)};nota(l(a)===l(b)&&await pg.js('document.body.dataset.p')===p,'Recarga en '+t+' ('+p+')');return b};
  await pulsa('[data-x="@4"]');await pulsa('[data-e="@5"]');await rec('quién juega');await pulsa('#juega');await rec('plena animación del sorteo');await pulsa('#vale');await rec('las reglas');await pulsa('#vale');await pulsa('#va');await pausa(2300);
  const t=await rec('pleno cronómetro');const tot=await pg.js(`+document.querySelector('#reloj b').textContent`);nota(tot>0&&await hay('#va'),'Queda en pausa con '+tot+' segundos');
  while(await hay('#sigue'))await pulsa('#sigue');await pulsa('#gana');await rec('quién gana');await pulsa((await hay('.op'))?'.op':'[data-prin]');await rec('el marcador');await pulsa('#tabla');await rec('el podio');
  /* el tiempo se agota solo, y la tarjeta se vuelve a tapar */
  await pg.js(`(()=>{const g=JSON.parse(localStorage.getItem('calo-cara'));g.off=JuegosCara.map(j=>j.id).filter(x=>x!=='mimica');g.ronda=null;g.pant='quien';window.onbeforeunload=null;localStorage.setItem('calo-cara',JSON.stringify(g))})()`);await pg.ve(s.url+'cara.html?m');await pg.hasta(`document.querySelector('#juega')`);await pulsa('#juega');await quieta();await pulsa('#vale');await pulsa('#vale');nota(await hay('.tapada'),'Mímica: la tarjeta sale tapada');await pulsa('#ensena');await pausa(500);nota(!await hay('.tapada'),'se enseña');await pausa(8000);nota(await hay('.tapada'),'y a los 8 segundos se tapa sola');
  await pg.js(`(()=>{const g=JSON.parse(localStorage.getItem('calo-cara'));g.ronda.resta=3000;localStorage.setItem('calo-cara',JSON.stringify(g))})()`);await pg.ve(s.url+'cara.html?n');await pg.hasta(`document.querySelector('#va')`);const ms=await pg.js(`new Promise(ok=>{const e=document.querySelector('#tiempo'),t=performance.now();new MutationObserver(()=>{if(!e.hidden)ok(Math.round(performance.now()-t))}).observe(e,{attributes:true});document.querySelector('#va').click()})`);nota(Math.abs(ms-3000)<350,`Tres segundos de reloj duran ${ms} ms y sale «¡Tiempo!»`);
 }
 if(que==='sinred'){ /* sin copia: solo lo que la página ya tiene en memoria */
  await pg.di('Network.setCacheDisabled',{cacheDisabled:true});await abre();await pausa(2500);s.caido=true;await pg.di('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await pulsa('#juega');let rotas=0;for(let i=0;i<14;i++){await quieta();rotas+=(await pg.js(FUERA)).filter(x=>x.startsWith('sin dibujo')).length;await ronda(true);await pausa(60);rotas+=(await pg.js(FUERA)).filter(x=>x.startsWith('sin dibujo')).length;await pulsa('#mas')}
  nota(!rotas,'Catorce juegos con la red cortada; dibujos sin cargar: '+rotas);nota(await pg.js(`document.fonts.check('20px Chango')&&document.fonts.check('800 20px Vollkorn')`),'Las letras siguen');
 }
 if(que==='copia'){
  await abre('?sw=si');await pg.hasta(`navigator.serviceWorker.controller&&caches.keys().then(async k=>{for(const n of k)if(n.startsWith('cara:')){const l=await(await caches.open(n)).keys();return l.some(x=>x.url.endsWith('/cara.html'))}})`,30000);
  const l=await pg.js(`caches.keys().then(async k=>(await(await caches.open(k.find(n=>n.startsWith('cara:')))).keys()).map(x=>x.url))`);nota(l.filter(x=>/g\d+\.webp/.test(x)).length===16,`Copia guardada: ${l.length} archivos, ${l.filter(x=>x.includes('gstatic')).length} de letras`);
  await pg.ve(s.url+'index.html?sw=si');await pausa(5000);await pg.ve(s.url+'cara.html');await pg.hasta(`document.querySelector('#juega')`);await pulsa('#juega');await quieta();const antes=await E();
  s.caido=true;await pg.di('Network.clearBrowserCache');await pg.di('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await pg.ve(s.url+'cara.html');await pg.hasta(`document.querySelector('.sorteo')`,15000);nota(JSON.stringify((await E()).ronda.eq)===JSON.stringify(antes.ronda.eq),'Tras pasar por el juego y con el servidor caído, recarga y sigue el mismo sorteo');
  await pausa(600);nota(!(await pg.js(FUERA)).some(x=>x.startsWith('sin dibujo')),'con todos los dibujos');nota(await pg.js(`document.fonts.load('20px Chango').then(l=>l.length>0)`),'y con las letras');await ronda(true);await pulsa('#mas');await quieta();nota(true,'y se juega una ronda entera');
 }
 if(que==='fotos'){
  fs.mkdirSync(dir,{recursive:true});await abre();
  const foto=async(n,w)=>{await tam(w,w*9/16);await pausa(350);const l=await pg.js(FUERA);nota(!l.length,`${n} a ${w}: ${l.length?l.slice(0,6).join(' | '):'cabe'}`);const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'-'+w+'.png'),Buffer.from(data,'base64'))};
  const dos=async n=>{for(const w of[1280,1920])await foto(n,w)};
  const pone=async o=>{await pg.js(`(()=>{const g=JSON.parse(localStorage.getItem('calo-cara'))||{};localStorage.setItem('calo-cara',JSON.stringify({...g,...${JSON.stringify(o)}}))})()`);await pg.ve(s.url+'cara.html?f='+Math.random());await pg.hasta(`document.body.dataset.p`);await pausa(300)};
  const T=NOM.map((_,i)=>'@'+(i+1)),solo=process.argv[4],va=n=>!solo||new RegExp(solo).test(n),caso=async(n,o)=>{if(va(n)){await pone(o);await dos(n)}};
  const ro=(j,f,eq,fase,x={})=>({pant:'ronda',estan:T,hist:[],ronda:{j,f,eq,resto:T.filter(y=>!eq.flat().includes(y)).map((id,i)=>({id,juez:i<3?1:undefined,rol:i<3?'Jurado':['Presenta el juego','Canta los cinco últimos segundos','Dirige los aplausos','Vigila las trampas','Pone la música con la boca','Comenta la jugada como en la radio'][i-3]||'Anima desde la grada'})),mezcla:true,fase,turno:0,ti:0,resta:30000,tarj:[13,2].filter(i=>(TAM[j]||0)>i),corre:false,...x}});
  const TAM=await pg.js(`Object.fromEntries(JuegosCara.map(j=>[j.id,(j.mazo||[]).length]))`),tres=[['@2','@3','@4'],['@8','@13','@16']],uno=[['@4'],['@8']],och=[T.slice(0,8),T.slice(8)];
  await caso('quien',{pant:'quien',estan:T.filter(x=>x!=='@6'),edad:{'@1':'p','@5':'p','@9':'m','@16':'m'}});
  await caso('sorteo-1c1',ro('maletines','1c1',uno,'sorteo'));await caso('sorteo-3c3',ro('anuncio','3c3',tres,'sorteo'));await caso('sorteo-8c8',ro('cancion','mitades',och,'sorteo'));await caso('sorteo-todos',ro('sinreir','todos',[T],'sorteo'));await caso('sorteo-trio',ro('mentiroso','trio',[tres[0]],'sorteo'));
  for(const j of['maletines','mimica','doblaje','torre','robar','mentiroso','palabra','anuncio','espejo','cancion','objeto','sinreir','suena','labios','quiensoy','cinco','telepatia','bomba'])await caso('reglas-'+j,ro(j,'3c3',tres,'reglas'));
  await caso('juego-maletines',ro('maletines','1c1',uno,'juego',{resta:45000}));await caso('juego-doblaje',ro('doblaje','2c2',[['@2','@3'],['@4','@8']],'juego',{tarj:[38,2]}));await caso('juego-mimica8',ro('mimica','mitades',och,'juego'));await caso('juego-objeto',ro('objeto','3c3',tres,'juego',{resta:7000}));await caso('juego-palabra16',ro('palabra','todos',[T],'juego'));await caso('juego-fin',ro('torre','3c3',tres,'juego',{resta:0}));await caso('juego-mentiroso',ro('mentiroso','trio',[tres[0]],'juego'));
  await caso('juego-suena',ro('suena','1c1',uno,'juego',{ti:1,resta:90000}));await caso('juego-labios',ro('labios','2c2',[['@2','@3'],['@4','@8']],'juego'));await caso('juego-cinco',ro('cinco','3c3',tres,'juego',{turno:3,resta:4000,tarj:[1,2,3,58,5,6]}));await caso('juego-quiensoy',ro('quiensoy','1c1',uno,'juego'));await caso('juego-telepatia',ro('telepatia','2c2',[['@2','@3'],['@4','@8']],'juego',{tarj:[41,2]}));
  await caso('juego-bomba',ro('bomba','todos',[T],'juego',{tarj:[133]}));if(va('juego-bomba-arde')){await pone(ro('bomba','todos',[T],'juego',{tarj:[0]}));await pg.js('Mecha.dura=()=>9e6;0');await pulsa('#va');await dos('juego-bomba-arde')}await caso('gana-bomba',ro('bomba','todos',[T],'gana'));
  await caso('gana-equipos',ro('objeto','3c3',tres,'gana'));await caso('gana-robar',ro('robar','1c1',uno,'gana'));await caso('gana-uno',ro('sinreir','todos',[T],'gana'));await caso('gana-8',ro('cancion','mitades',och,'gana'));await caso('gana-trio',ro('mentiroso','trio',[tres[0]],'gana'));
  const H=(eq,pts,txt,gana)=>({j:'objeto',f:'3c3',eq,resto:[],pts,txt,gana}),h=[H(tres,{'@2':2,'@3':2,'@4':2},'x',[]),H(och,Object.fromEntries(T.slice(4).map((x,i)=>[x,1+i%5])),'x',[]),H([['@13','@8'],['@1','@2']],{'@13':9,'@8':6},'¡Gana el equipo azul!',['@13','@8','@16'])];
  await caso('marca',{pant:'marca',estan:T,hist:h,ronda:null});await caso('marca-1',{pant:'marca',estan:T,hist:[H(uno,{'@8':2},'¡Gana Maximiliana MM!',['@8'])],ronda:null});await caso('podio',{pant:'podio',estan:T,hist:h,ronda:null});await caso('podio-empate',{pant:'podio',estan:T,hist:[H(och,Object.fromEntries(T.slice(8).map(x=>[x,2])),'x',[])],ronda:null});
  if(va('juegos')){await pone({pant:'quien'});await pulsa('#losj');await dos('juegos');await pg.js(`document.getElementById('listo').click()`)}if(va('portada')){await pg.ve(s.url+'index.html');await pg.hasta(`document.querySelector('a[href="cara.html"]')`);await tam(1280,720);await pg.js(`document.querySelector('a[href="cara.html"]').scrollIntoView({block:'center'})`);await pausa(900);const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,'portada-1280.png'),Buffer.from(data,'base64'));await pulsa('a[href="cara.html"]');await pg.hasta(`location.pathname.endsWith('/cara.html')&&document.querySelector('.hoja')`);nota(true,'El enlace de la portada abre la página')}if(va('nombres')){await pone({pant:'quien'});await pulsa('#nombres');await dos('nombres')}
 }
 const c=pg.consola.filter(x=>!(que==='sinred'||que==='copia')||!/Failed to load|net::ERR|fetch/i.test(x));nota(!c.length,'Sin errores en la consola'+(c.length?': '+c.slice(0,3).join(' | '):''));
}catch(e){nota(false,e.message);console.log('  pantalla: '+await pg.js('document.body.dataset.p+" "+localStorage.getItem("calo-cara")').catch(()=>'')) }
await br.cerrar();s.cerrar();console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
