/* Capturas de «El cronómetro ciego» y «La bomba» sin red, con nombres inventados: la tele a 1280×720 y el móvil a 360×640.
   node pruebas/crono-bomba.mjs <carpeta> [filtro]     dice también si algo se sale */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),dir=process.argv[2],filtro=new RegExp(process.argv[3]||'.');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(){return{decir(o){window.__e=o},vivo:()=>true,renovar(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const NOM=['Ana','Bartolomé Luis','Concepción Mar','Wenceslao Gómz','Iñaki','Eugenia','Fermín','Maximiliana MM','Úrsula','Julián','Kiko','Leonor','Montserrat','Nicolás','Óscar','Purificación'];
const MESA=`S.muted=true;window.mesa=(n,eq,m)=>{document.body.className='entele';limpiar();G.cfg.eq=eq||0;G.j={};G.orden=[];const N=${JSON.stringify(NOM)};let u=0;for(let i=0;i<n;i++){const id='j'+i;G.j[id]={id,n:eq===1?'Equipo '+(i+1):N[i],c:COLORES[i%12],f:'@'+(i+1),s:i*2,e:eq>1?i%eq:0,visto:Date.now()+9e8,ses:'x'};if(eq===1){G.j[id].m=Array.from({length:m||3},()=>{const k=u++%16;return{i:'@'+(k+1),n:N[k],f:'@'+(k+1)}});G.j[id].listo=true;G.j[id].cp=G.j[id].m[0].i}G.orden.push(id)}G.cap='j0'};
 window.juega=(g,r)=>{G.juego=g;G.ronda=(r||1)-1;G.hechos=['time',g];ronda();G.hasta=0};
 window.comoMovil=(id,antes)=>{emitir();document.body.className='enmovil';if(!window.tapa){window.tapa=document.createElement('style');tapa.textContent='.enmovil :is(#actor,#iris,#pasar,#fichas,.timeup,#fx,#llena){display:none!important}';document.head.append(tapa)}M={codigo:'ABCD',id,dentro:true,n:G.j[id].n,ses:'x',red:true,ini:Date.now()};env=pend=null;fin=0;ultT=Date.now()+9e8;mvTipo='';E=window.__e;if(antes)antes();pintarM();mvMira=()=>{}};0`;
const FUERA=`(()=>{const l=[],f=document.getElementById('fichas'),mov=document.body.classList.contains('enmovil'),tope=mov?1e9:f&&!f.hidden?f.getBoundingClientRect().top:innerHeight;document.querySelectorAll('#app :is(button,b,p,h2,h3,li,.ans,.fl,svg)').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('svg')!==e&&e.closest('svg'))return;if(r.right>innerWidth+1||r.left<-1||r.bottom>tope+2||r.top<-1)l.push('fuera '+e.tagName+' «'+e.textContent.slice(0,25)+'»')});if(mov&&document.documentElement.scrollWidth>innerWidth)l.push('se desplaza de lado');return[...new Set(l)]})()`;
const T=[/* nombre, móvil, qué se prepara, espera */
 ['crono-cartel',0,`mesa(8);G.juego='crono';G.fase='cartel';pintar()`,1500],
 ['crono-juega',0,`mesa(8);juega('crono',1)`],
 ['crono-suspense',0,`mesa(8);juega('crono',1);[9870,10430,8120,9990,12010,7000].forEach((x,i)=>G.resp['j'+i]={ms:x});G.resp.j6={x:1};cerrar()`,6600],
 ['crono-final',0,`mesa(8);juega('crono',1);[9870,10430,8120,9990,12010,7000].forEach((x,i)=>G.resp['j'+i]={ms:x});G.resp.j6={x:1};cerrar();revelar()`,2500],
 ['crono-final16',0,`mesa(16);juega('crono',1);G.orden.forEach((i,k)=>G.resp[i]={ms:7000+k*230});cerrar();revelar()`,2500],
 ['crono-pasados',0,`mesa(6,2);juega('crono',2);G.orden.forEach((i,k)=>G.resp[i]={ms:7200+k*230});cerrar();revelar()`,2500],
 ['crono-m-listo',1,`mesa(5);juega('crono',1);comoMovil('j1')`],
 ['crono-m-mando',1,`mesa(5);juega('crono',1);comoMovil('j0')`],
 ['crono-m-corre',1,`mesa(5);juega('crono',1);comoMovil('j0');document.querySelector('[data-crono]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}))`,1200],
 ['crono-m-ciego',1,`0`,3000],
 ['crono-m-parado',1,`document.querySelector('[data-crono]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}))`],
 ['crono-m-cortado',1,`mesa(5);juega('crono',1);comoMovil('j1',()=>memo('crono',JSON.stringify({k:E.k,n:0,corre:1})))`],
 ['crono-m-final',1,`mesa(5);juega('crono',1);G.orden.forEach((i,k)=>G.resp[i]={ms:9000+k*400});cerrar();revelar();comoMovil('j3')`],
 ['bomba-cartel',0,`mesa(8);G.juego='bomba';G.fase='cartel';pintar()`,1500],
 ['bomba-lista',0,`mesa(8);juega('bomba',1)`],['bomba-arde',0,`mesa(8);juega('bomba',1);G.d.q='Comidas típicas de un pueblo o una ciudad';G.d.paso='arde';pintar()`],
 ['bomba-sinred',0,`mesa(8);juega('bomba',1);G.d.paso='arde';G.j[G.d.lleva].visto=0;pintar()`],
 ['bomba-quien',0,`mesa(5);juega('bomba',1);G.d.paso='boom';pintar()`],['bomba-quien16',0,`mesa(16);juega('bomba',1);G.d.paso='boom';pintar()`],
 ['bomba-final',0,`mesa(16);juega('bomba',1);Bomba.explota();Bomba.cobra('j4')`,2500],['bomba-equipos',0,`mesa(3,1,3);juega('bomba',1);Bomba.explota();Bomba.cobra('@5')`,2500],
 ['bomba-dosequipos',0,`mesa(6,2);juega('bomba',1);Bomba.explota();Bomba.cobra('j0');if(JSON.stringify(G.d.pts)!=='{"j1":3,"j3":3,"j5":3}')throw Error('reparto por equipos: '+JSON.stringify(G.d.pts))`,2500],
 ['bomba-m-lista',1,`mesa(5);juega('bomba',1);comoMovil(G.d.lleva)`],['bomba-m-arde',1,`Mecha.dura=()=>9e5;ACM.bbarde()`],['bomba-m-parar',1,`ACM.bbpara()`],
 ['bomba-m-quien',1,`mesa(8);juega('bomba',1);G.d.paso='boom';comoMovil(G.d.lleva)`],['bomba-m-quien16',1,`mesa(16);juega('bomba',1);G.d.paso='boom';comoMovil(G.d.lleva)`],
 ['bomba-m-otro',1,`mesa(5);juega('bomba',1);G.d.paso='arde';comoMovil('j'+[0,1].find(i=>'j'+i!==G.d.lleva))`]
];
try{
 fs.mkdirSync(dir,{recursive:true});let era=-1;
 for(const[n,mov,prep,ms]of T){if(!filtro.test(n))continue;
  if(era!==mov||!mov){await pg.di('Emulation.setDeviceMetricsOverride',mov?{width:360,height:640,deviceScaleFactor:2,mobile:true}:{width:1280,height:720,deviceScaleFactor:1,mobile:false});
   if(era!==mov){if(era>=0){await pg.js('Storage.prototype.setItem=()=>{};localStorage.clear();sessionStorage.clear();0')}await pg.ve(s.url+'index.html?'+n+'#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);await pg.js(MESA)}era=mov}
  await pg.js(prep+';0');await pausa(ms||900);const l=await pg.js(FUERA);nota(!l.length,`${n}: ${l.length?l.slice(0,5).join(' | '):'cabe'}`);const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))}
 nota(!pg.consola.length,'Sin errores en la consola'+(pg.consola.length?': '+pg.consola.slice(0,3).join(' | '):''));
}catch(e){nota(false,e.message)}
await br.cerrar();s.cerrar();console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
