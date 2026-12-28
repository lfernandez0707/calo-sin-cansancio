/* los juegos de saber con el plató (plato.js), sin red:  node pruebas/saber.mjs <carpeta> <time|cerca|reto|porc|precio> [jugadores: 4,5] [3d: si|no] [movil|msusp]
   Monta la mesa como fiesta.mjs, contesta por cada uno y saca la tele al jugar (la mitad ha contestado), en el destape y al revelar; dice cuadros por segundo,
   la tarjeta del renderizador y el tamaño de letra (--z). Con «movil», el formulario del móvil a 360×640; con «msusp», el móvil durante el destape.
   ALTA=1 apunta el juego al plató como lo haría otro archivo (PlatoAlta); R=2 empieza en la segunda ronda (en el precio, el duelo); SEED cambia la pregunta; W y H, el tamaño de la tele. */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),pausa=ms=>new Promise(r=>setTimeout(r,ms)),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),dir=process.argv[2],J=process.argv[3],NS=(process.argv[4]||'4,5').split(',').map(Number),Q=process.argv[5]||'si',MOV=process.argv[6]==='movil',MS=process.argv[6]==='msusp';
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(){return{decir(o){window.__e=o},vivo:()=>true,renovar(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();
const NOM=['Ana','Bartolomé','Concha','Wenceslao','Iñaki','Eugenia','Fermín','Maxi','Úrsula','Julián','Kiko','Leonor','Montse','Nico','Óscar','Puri'];
const MESA=`S.muted=true;window.mesa=(n)=>{document.body.className='entele';limpiar();G.cfg.eq=0;G.j={};G.orden=[];const N=${JSON.stringify(NOM)};for(let i=0;i<n;i++){const id='j'+i;G.j[id]={id,n:N[i],c:COLORES[i%12],f:'@'+(i+1),s:i*2,e:0,visto:Date.now()+9e8,ses:'x'};G.orden.push(id)}G.cap='j0'};
 window.juega=(g,r)=>{G.juego=g;G.ronda=(r||1)-1;G.hechos=['time',g];ronda();G.hasta=Date.now()+60000;pintar()};
 window.comoMovil=(id,antes)=>{emitir();document.body.className='enmovil';if(!window.tapa){window.tapa=document.createElement('style');tapa.textContent='.enmovil :is(#actor,#iris,#pasar,#fichas,.timeup,#fx,#llena){display:none!important}';document.head.append(tapa)}M={codigo:'ABCD',id,dentro:true,n:G.j[id].n,ses:'x',red:true,ini:Date.now()};env=pend=null;fin=0;ultT=Date.now()+9e8;mvTipo='';E=window.__e;if(antes)antes();pintarM();mvMira=()=>{}};
 window.contesta=(k)=>{const g=G.juego,ids=G.orden.slice(0,k);ids.forEach((id,i)=>{const p=G.j[id];let v;
  if(g==='cerca')v=Math.round(G.it.a*[.5,.92,1.3,3,1.08,.7,2,.98][i%8]);
  if(g==='porc')v=Math.max(0,Math.min(100,Math.round(G.it.a+[-12,3,20,-30,8,-2,40,1][i%8])));
  if(g==='precio')v=G.d.m==='duelo'?i%2:+(G.it.a*[.6,.95,1.2,.8,1.05,.4,2,.99][i%8]).toFixed(2);
  if(g==='time')v={lat:G.it.lat+[2,-15,30,5,0.5,-40,10,1][i%8],lon:G.it.lon+[3,20,-60,8,0.5,90,-5,1][i%8],y:G.it.a+[3,-10,25,1,0,-40,8,2][i%8]};
  if(g==='reto')v=[['pera','uvas','melón','kiwi','mango'],['pera','fresa','limón'],['uvas','sandía','coco','piña','lima'],['pera','kiwi','higo','nuez']][i%4];
  if(v!==undefined)responder(p,v)})};0`;
const saca=async n=>{const{data}=await pg.di('Page.captureScreenshot',{format:'jpeg',quality:82});fs.writeFileSync(path.join(dir,n+'.jpg'),Buffer.from(data,'base64'));console.log(n)};
const fps=()=>pg.js(`new Promise(ok=>{let n=0,l=[],a=performance.now(),t0=a;const f=t=>{n++;l.push(t-a);a=t;if(t-t0<2500)requestAnimationFrame(f);else{l.sort((x,y)=>x-y);ok((1000*n/(t-t0)).toFixed(0)+' c/s, p95 '+l[Math.floor(l.length*.95)].toFixed(1)+' ms, nivel '+(typeof Escena3D!=='undefined'?Escena3D.nivel():'-')+', gl '+(()=>{try{const g=document.querySelector('canvas.lienzo3d').getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL).slice(0,60):'?'}catch(e){return 'sin lienzo'}})())}};requestAnimationFrame(f)})`);
const movil=async(id,nom,antes='')=>{await pg.js(`window.__v=JSON.stringify(G);0`);await pg.di('Emulation.setDeviceMetricsOverride',{width:360,height:640,deviceScaleFactor:1,mobile:true});await pg.js(`comoMovil('${id}',()=>{${antes}});0`);await pausa(500);await saca(nom);await pg.di('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})};
const fz=async()=>pg.js(`(()=>{const c=document.querySelector('.centro');return c?getComputedStyle(c).getPropertyValue('--z'):'-'})()`);
fs.mkdirSync(dir,{recursive:true});let teles=0;
for(const n of NS){
 if(teles++){await pg.js('window.onbeforeunload=null;localStorage.clear();sessionStorage.clear();0');await pg.ve('about:blank')}
 await pg.di('Emulation.setDeviceMetricsOverride',{width:+(process.env.W||1280),height:+(process.env.H||720),deviceScaleFactor:1,mobile:false});
 await pg.ve(s.url+'index.html?3d='+Q+'#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);await pg.js(MESA);await pg.js(`(()=>{let s=${+(process.env.SEED||7)};Math.random=()=>(s=(s*1664525+1013904223)>>>0)/4294967296})()`);
 if(process.env.ALTA)await pg.js(`self.PlatoAlta={'${J}':{tema:[0x402020,0x603030,0xffe0c0,0xffd060],cartel:true}};0`);await pg.js(`mesa(${n});juega('${J}',${+(process.env.R||1)});0`);await pausa(2500);
 console.log(n,'jugar --z',await fz());if(MOV){await movil('j0',`${J}${n}-m1form`);if(J==='cerca'){/* el teclado: 7 , , 3 2 ⌫ 2 da 7,32 */await pg.js(`comoMovil('j0');['7',',',',','3','2','⌫','2'].forEach(k=>document.querySelector('[data-k="'+k+'"]').click());0`);console.log('teclado',await pg.js(`$('cif').value+' = '+num($('cif').value)`));/* el peor caso: la pregunta más larga en un móvil de 320×568 */await pg.di('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:true});await pg.js(`E.d.q=BANK.cerca.map(x=>String(x.q||x[0]||x).split('|')[0]).reduce((a,b)=>b.length>a.length?b:a,'');mvFir={};mvTipo='';pintarM();0`);await pausa(400);await saca(`${J}${n}-m1larga`)}break}
 await pg.js(`contesta(${Math.ceil(n/2)});0`);await pausa(400);await saca(`${J}${n}-1jugar`);
 if(MOV){/* el móvil de j1 */}
 console.log(n,'jugar',await fps());
 await pg.js(`contesta(${n});clearTimeout(cierre);cerrar();0`);await pausa(700);if(MS){await movil('j0',`${J}${n}-m2susp`,'Saber.guarda(G.resp.j0)');break}await saca(`${J}${n}-2susp`);await pausa(1800);await saca(`${J}${n}-3susp`);
 if(await pg.js(`G.fase==='juicio'`)){await pausa(800);await saca(`${J}${n}-2juicio`);await pg.js('puntuarJuicio();0')}await pg.hasta(`G.fase==='reveal'`,15000);await pausa(500);await saca(`${J}${n}-4rev`);console.log(n,'reveal',await fps(),'--z',await fz());console.log(await pg.js(`[...document.querySelector('#app>section').children].map(e=>e.className.split(' ')[0]+':'+Math.round(e.getBoundingClientRect().height)).join(' ')+' | hoja '+Math.round(document.querySelector('#app>section').getBoundingClientRect().height)+' fichas '+Math.round(document.getElementById('fichas').getBoundingClientRect().height)`));await pausa(1500);await saca(`${J}${n}-5rev`);console.log(n,await pg.js(`(()=>{const p=document.querySelector('.plato');if(!p)return 'sin plató';const r=p.getBoundingClientRect(),l=[...p.querySelectorAll('.fl')],m=l.filter(e=>{const q=e.getBoundingClientRect();return q.left<r.left-1||q.right>r.right+1||q.top<r.top-12});return (m.length?'✗ '+m.length+' de ':'✓ caben los ')+l.length+' carteles'})()`));
}
console.log([...new Set(pg.consola)].slice(0,8).join('\n'));await br.cerrar();s.cerrar();
