/* Busca lo que no se ve entero: botones o textos fuera de la ventana, recortados, tapados o que no caben en su sitio.
   node pruebas/cortes.mjs [carpeta] [partes] [--tam 1280x720,…] [--n 22] [--fotos carpeta] [--sin-tapar] [--textos] [--todo] [--json archivo]
     carpeta      la web que se mira; si no se dice, esta misma. Vale cualquier copia: node pruebas/cortes.mjs ../union
     partes       separadas por comas, con el principio basta: portada, sala, carteles, juegos, moviles, cara, amigo, clave, mision, isla. Sin decir nada, todas
     --n          cuánta gente en las mesas llenas (por defecto, tantas como personajes haya: 16 a 22)
     --fotos      guarda además una captura de cada pantalla. Las preguntas salen borrosas, salvo con --sin-tapar
     --todo       enseña también los avisos leves (letra muy pequeña, botón principal bajo el pliegue, dibujos recortados)
   Cada parte abre la web de verdad, sin red y con el azar fijo, y en cada pantalla mide todos los tamaños. Dos navegadores a la vez, con varias pestañas: todo, en un minuto largo.
   Sale con código 1 si hay fallos. Las pantallas salen de JUEGOS, JuegosCara y APARTE: un juego nuevo entra solo. */
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';import zlib from 'node:zlib';
import{spawn}from'node:child_process';import{fileURLToPath}from'node:url';
const AQUI=path.dirname(fileURLToPath(import.meta.url)),arg=process.argv.slice(2),pausa=ms=>new Promise(r=>setTimeout(r,ms));
const op=(k,si)=>{const i=arg.indexOf('--'+k);if(i<0)return si?null:false;return arg.splice(i,si?2:1)[si?1:0]};
const TAM=op('tam',1),NQ=+op('n',1)||0,FOTOS=op('fotos',1),SIN=op('sin-tapar'),TEXTOS=op('textos'),TODO=op('todo'),JSONF=op('json',1);
const esCarpeta=x=>x&&fs.existsSync(path.join(x,'index.html')),RAIZ=path.resolve(esCarpeta(arg[0])?arg.shift():path.join(AQUI,'..')),pide=(arg[0]||'').split(',').filter(Boolean);
const src=fs.readFileSync(path.join(AQUI,'ejecutar.mjs'),'utf8'),a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]');
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b).replace("await di('Target.createTarget',{url:'about:blank'})","await di('Target.createTarget',{url:'about:blank',browserContextId:(await di('Target.createBrowserContext')).browserContextId})")+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const tam=l=>l.split(',').map(t=>t.split('x').map(Number));
/* 1536×864, 1280×720… son también 1920×1080 con el zoom de Windows; las cuatro últimas, 1366×768 y 1280×720 al 125 y al 150 % */
const TELE=tam(TAM||'1920x1080,1536x864,1366x768,1280x720,1280x600,1093x614,1024x576,911x512,853x480'),MOVIL=tam(TAM||'390x844,360x640,844x390,640x360').map(t=>[...t,1]);
/* nombres inventados, de hasta 14 letras */
const NOM=['Ana','Bartolomé Luis','Concepción Mar','Wenceslao Gómz','Iñaki','Eugenia','Fermín','Maximiliana MM','Úrsula','Julián','Kiko','Leonor','Montserrat','Nicolás','Óscar','Purificación','Hermenegildo','Abuela Remedi','Encarnación','Teo','Guadalupe Mª','Sigismundo'];

/* ---------- antes de cargar la página: azar fijo, temporizadores que se pueden parar y nada en marcha ---------- */
const ANTES=`(()=>{let x=20261225;const az=()=>{x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};Math.random=az;
 const gr=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{gr(a);const v=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let i=0;i<v.length;i++)v[i]=az()*256;return a};
 const st=setTimeout.bind(window),ct=clearTimeout.bind(window),si=setInterval.bind(window),ids=new Map();window.ESPERA=ms=>new Promise(r=>st(r,ms));
 window.setTimeout=(f,ms,...a)=>{let k;const g=()=>{if(window.PARA){ids.set(k,st(g,90));return}ids.delete(k);if(typeof f==='function')f(...a)};k=st(g,ms);return k};
 window.clearTimeout=k=>{if(ids.has(k)){ct(ids.get(k));ids.delete(k)}ct(k)};
 window.setInterval=(f,ms,...a)=>si(()=>{if(!window.PARA&&typeof f==='function')f(...a)},ms);
 try{Object.defineProperty(navigator,'vibrate',{value:()=>true})}catch(e){}HTMLMediaElement.prototype.play=()=>Promise.resolve();
 addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}#fx,#iris,.timeup,#toast{display:none!important}.enmovil :is(#actor,#pasar,#salir,#prueba,#fichas,#llena){display:none!important}'+(window.TAPA?'.CLASE :is(.centro>*,.tarj strong,.mecha strong,#mvcuerpo,.tablero,.rej,.telegrama,.papel#papel){filter:blur(11px)}'.replace('.CLASE','.fototapa'):'');document.head.append(s)})})();`;
const RED='async function conectar(c,tele,oye,vivo){window.OYE=oye;setTimeout(()=>{try{vivo&&vivo(true)}catch(e){}},20);return{decir(o){if(o&&o.t==="e"||!window.DICHO||o.t==="a")window.DICHO=JSON.parse(JSON.stringify(o))},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");';

/* ---------- lo que se mide en cada pantalla ---------- */
const MIDE=`window.MIDE=TEX=>{
 const W=innerWidth,H=innerHeight,l=[],raiz=document.documentElement,D=[...document.querySelectorAll('dialog[open],[aria-modal=true]:not([hidden]),#tuto:not([hidden]),#desd,.mvw.grande')].pop(),cu=document.body,app=document.getElementById('app');
 const ES=new Map(),cs=e=>{let s=ES.get(e);if(!s)ES.set(e,s=getComputedStyle(e));return s},num=x=>parseFloat(x)||0;
 const ve=e=>{if(e.checkVisibility&&!e.checkVisibility())return false;for(let p=e;p&&p!==raiz;p=p.parentElement){const s=cs(p);if(s.display==='none'||s.visibility==='hidden'&&p===e||+s.opacity<.05)return false}return cs(e).visibility!=='hidden'};
 const clase=e=>e.closest('.anon')?'rótulo':e.tagName.toLowerCase()+(e.id?'#'+e.id:typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\\s+/).slice(0,2).join('.'):''),
  donde=e=>{let p=e.parentElement;while(p&&!p.id&&!(typeof p.className==='string'&&p.className))p=p.parentElement;return(p&&p!==cu&&p.id!=='app'?clase(p)+' ':'')+clase(e)};
 const dice=(t,e,n,x)=>{const b=e.closest('button,a,h1,h2,summary,label'),tx=TEX||b?(b||e).textContent.trim().replace(/\\s+/g,' ').slice(0,32):'';l.push({t,q:donde(e),e:tx,n:Math.round(n),x:x||''})};
 /* la página baja: el documento, o la caja con barra más cercana */
 const baja=e=>['auto','scroll'].includes(cs(e).overflowY)&&e.scrollHeight>e.clientHeight+1,lado=e=>['auto','scroll'].includes(cs(e).overflowX)&&e.scrollWidth>e.clientWidth+1;
 const pagina=!D&&!['hidden','clip'].includes(cs(cu).overflowY)&&!['hidden','clip'].includes(cs(raiz).overflowY)&&raiz.scrollHeight>H+1;
 if(!D&&raiz.scrollWidth>W+1&&!['hidden','clip'].includes(cs(cu).overflowX))l.push({t:'se desplaza de lado',q:'la página',n:raiz.scrollWidth-W,x:''});
 const barra=e=>{for(let p=e.parentElement;p&&p!==raiz;p=p.parentElement){if(baja(p))return p;if(cs(p).position==='fixed')break}return pagina&&!fijo(e)?raiz:null};
 const fijo=e=>{for(let p=e;p&&p!==cu;p=p.parentElement)if(cs(p).position==='fixed')return p;return null};
 /* hasta dónde se ve de un trozo: lo que dejan sus antepasados con overflow */
 const corta=(e,r)=>{let q=null,n=0,sal=cs(e).position==='absolute'?e.offsetParent:null,busca=!!sal;
  for(let p=e.parentElement;p&&p!==raiz;p=p.parentElement){if(busca){if(p===sal)busca=false;else continue}const s=cs(p);
   if(p!==cu){const o=p.getBoundingClientRect(),iz=o.left+num(s.borderLeftWidth),de=o.right-num(s.borderRightWidth),ar=o.top+num(s.borderTopWidth),ab=o.bottom-num(s.borderBottomWidth);
    const x=s.overflowX!=='visible'&&!lado(p)?Math.max(iz-r.left,r.right-de):0,y=s.overflowY!=='visible'&&!baja(p)?Math.max(ar-r.top,r.bottom-ab):0;if(Math.max(x,y)>n){n=Math.max(x,y);q=p}}
   if(s.position==='fixed')break;if(s.position==='absolute'){sal=p.offsetParent;busca=!!sal&&sal!==p.parentElement}}
  return q?{q,n}:null};
 const pinta=e=>{if(!ve(e))return null;for(let p=e;p&&p!==cu;p=p.parentElement){const s=cs(p);if(/^(IMG|CANVAS|INPUT|SELECT)$/.test(p.tagName)||s.backgroundImage!=='none'||num((s.backgroundColor.match(/[\\d.]+\\)$/)||['1'])[0])>.2&&s.backgroundColor!=='rgba(0, 0, 0, 0)'||num(s.borderTopWidth)>1)return p;if(p.id)break}return null};
 const tapa=(e,pts)=>{let n=0,q=null;for(const[x,y]of pts){if(x<0||y<0||x>=W||y>=H)continue;const h=document.elementFromPoint(x,y);if(!h||h===e||e.contains(h)||h.contains(e)||h===raiz||h.matches('.fi>i')||h.matches('.edad')&&e.matches('.quita'))continue;
   /* un dibujo o un hueco transparente de otra caja no tapan nada */
   let com=h;while(com&&!com.contains(e))com=com.parentElement;const p=pinta(h);if(!p||p===com||p.contains(e)||e.closest('button,a')&&p.closest('button,a')===e.closest('button,a'))continue;n++;q=p}
  return n?{n,q}:null};
 const base=D||cu,bot=[...base.querySelectorAll('button,a[href],input:not([type=hidden]):not([type=checkbox]),select,summary')].filter(e=>e.offsetWidth&&ve(e)&&!e.closest('#toast'));
 const tex=[],w=document.createTreeWalker(base,NodeFilter.SHOW_TEXT),g=document.createRange();
 while(w.nextNode()){const e=w.currentNode.parentElement;if(!w.currentNode.data.trim()||!e||e.closest('script,style,#toast,#mvoz,option,title,noscript')||e.closest('svg')&&!e.closest('.wheel,.wheelbox svg'))continue;if(e.closest('.hist>*')&&e.closest('.hist>*').offsetTop>=e.closest('.hist').offsetTop+e.closest('.hist').offsetHeight-2)continue;if(e.closest('.wheel,.lttira')||!ve(e))continue;
  g.selectNodeContents(w.currentNode);const rs=[...g.getClientRects()].filter(r=>r.width>1&&r.height>2);if(!rs.length)continue;const f=num(cs(e).fontSize);
  /* la caja de la letra es más alta que la tinta */tex.push({e,f,rs:rs.map(r=>{const k=Math.max(0,(r.height-f*.8)/2);return new DOMRect(r.left+1,r.top+k,Math.max(1,r.width-2),Math.max(2,r.height-2*k))})})}
 const s0=[scrollX,scrollY],mira=(e,rects,que,tope,otra)=>{
  const b=barra(e);let rs=rects();
  if(b){const r=rs[0],v=b===raiz?{top:0,bottom:H}:b.getBoundingClientRect();if(r.top<v.top+2||rs[rs.length-1].bottom>v.bottom-2){e.scrollIntoView({block:'center',behavior:'instant'});rs=rects()}}
  let sal=0,lat='';for(const r of rs)for(const[k,n]of[['izquierda',-r.left],['derecha',r.right-W],['arriba',-r.top],['abajo',r.bottom-H]])if(n>sal){sal=n;lat=k}
  if(sal>tope){dice(que+' fuera de la ventana',e,sal,'por '+lat);return}
  let c=null;for(const r of rs){const x=corta(e,r);if(x&&(!c||x.n>c.n))c=x}
  if(c&&c.n>tope){const el=cs(e).textOverflow==='ellipsis'||cs(e.parentElement).textOverflow==='ellipsis';dice(el?'nombre con puntos suspensivos':que+' recortado',e,c.n,'por '+clase(c.q));return}
  if(cs(e).pointerEvents==='none')return;const pts=[];for(const r of rs.slice(0,4)){const m=Math.min(4,r.width/4),y=r.top+r.height/2;pts.push([r.left+m,y],[r.left+r.width/2,y],[r.right-m,y]);if(que==='botón')pts.push([r.left+r.width/2,r.top+4],[r.left+r.width/2,r.bottom-4])}
  let t=tapa(e,pts);
  /* bajo una barra pegajosa: vale si al bajar se destapa */
  if(t&&b&&!otra){e.scrollIntoView({block:'center',behavior:'instant'});return mira(e,rects,que,tope,1)}
  if(t)dice(que+' tapado',e,t.n,'por '+clase(t.q))};
 for(const e of bot)mira(e,()=>[e.getBoundingClientRect()],'botón',2);
 for(const o of tex){const e=o.e;mira(e,()=>{g.selectNodeContents(e);const n=[...e.childNodes].filter(n=>n.nodeType===3&&n.data.trim());return n.flatMap(n=>{g.selectNodeContents(n);return[...g.getClientRects()].filter(r=>r.width>1).map(r=>{const k=Math.max(0,(r.height-o.f*.8)/2);return new DOMRect(r.left+1,r.top+k,Math.max(1,r.width-2),Math.max(2,r.height-2*k))})})},'texto',3)}
 scrollTo(...s0);
 /* el texto, dentro de su botón o de su caja con borde */
 for(const o of tex){let p=o.e;while(p&&p!==base&&!(p.matches('button,a.btn,.hoja,.card,.papel')||num(cs(p).borderTopWidth)>1&&num(cs(p).borderLeftWidth)>1))p=p.parentElement;if(!p||p===base||cs(p).display==='inline')continue;
  g.selectNodeContents(o.e);const R=p.getBoundingClientRect(),n=[...o.e.childNodes].filter(n=>n.nodeType===3&&n.data.trim()),rs=n.flatMap(n=>{g.selectNodeContents(n);return[...g.getClientRects()]}).filter(r=>r.width>1);let m=0;
  for(const r of rs){const k=Math.max(0,(r.height-o.f*.74)/2);m=Math.max(m,R.left-r.left,r.right-R.right,p===o.e||p.contains(o.e)?Math.max(R.top-r.top-k,r.bottom-k-R.bottom):0)}
  if(m>3)dice('texto que no cabe en su caja',o.e,m,clase(p))}
 /* el cuñado no lleva puntero: se compara aparte */
 const ac=document.getElementById('actor');if(ac&&!D&&!ac.hidden&&!ac.classList.contains('fuera')&&cs(ac).display!=='none'){const r=ac.getBoundingClientRect();for(const o of[...bot.map(e=>({e,rs:[e.getBoundingClientRect()]})),...tex]){const q=o.rs.find(q=>q.left<r.right-8&&q.right>r.left+8&&q.top<r.bottom-8&&q.bottom>r.top+8);if(q&&!ac.contains(o.e)&&!fijo(o.e)){dice('texto tapado',o.e,1,'por el cuñado');break}}}
 /* leves */
 const pr=[...base.querySelectorAll('.btn.big,[data-prin],[data-h=arranca],.bt.gran')].filter(e=>e.offsetWidth&&ve(e))[0];if(pr&&(pagina||barra(pr))){const r=pr.getBoundingClientRect();if(r.bottom>H+2)dice('~ hay que bajar para ver el botón',pr,r.bottom-H)}
 const min=W<900&&cu.classList.contains('enmovil')?12:Math.max(11.5,H*.0165);for(const o of tex)if(o.f<min-.1&&!o.e.closest('.cred,.trc'))dice('~ letra muy pequeña',o.e,o.f*10,'décimas de píxel');
 /* letra de fuera de la casa y contraste; el papel y las tarjetas se pintan en ::before, y lo que va sobre la foto del comedor o lleva reborde de tinta no se juzga */
 const rgb=c=>(c.match(/[\\d.]+/g)||[0,0,0,0]).map(Number),luz=c=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},mez=(a,b,k)=>a.slice(0,3).map((v,i)=>v*k+b[i]*(1-k));
 for(const o of tex){const s=cs(o.e),fam=s.fontFamily.split(',')[0].replace(/["']/g,'').trim();if(!/^(Chango|Vollkorn|Oleo Script Swash Caps|Oswald|Segoe UI Emoji)$/.test(fam))dice('~ letra de fuera',o.e,0,fam);
  if(num(s.webkitTextStrokeWidth)>o.f*.06||o.e.closest(':disabled,[aria-disabled=true]'))continue;let b=null,k=1,capas=[];
  for(let p=o.e;p;p=p.parentElement){const q=cs(p),c=rgb(q.backgroundColor),a=c.length>3?c[3]:1;if(!b&&a>0){if(a>.95)b=c;else capas.push([c,a])}if(!b&&p.matches('.hoja,.card,.papel,.home'))b=[246,232,197];if(!b&&q.backgroundImage.startsWith('url'))break;k*=+q.opacity;if(p===base)break}
  if(!b)continue;for(const[c,a]of capas.reverse())b=mez(c,b,a);const t=rgb(s.color),T=mez(t,b,k*(t.length>3?t[3]:1)),x=luz(T),y=luz(b),r=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(r<(o.f>=24?3:4.5)-.05)dice('~ contraste flojo',o.e,r*10,'décimas de contraste')}
 const z=document.querySelector('.centro');if(z&&+z.style.getPropertyValue('--z')<=.46)l.push({t:'~ la letra ha tocado fondo',q:clase(z),n:0,x:''});
 for(const e of base.querySelectorAll('img,.cara,.cj')){if(!e.getClientRects().length||!ve(e)||e.closest('.map,.mvm,.wheel,#actor,#qr,.qrbox'))continue;const r=e.getBoundingClientRect(),c=barra(e)?null:corta(e,r),f=barra(e)?0:Math.max(-r.top,r.bottom-H,-r.left,r.right-W);if(c&&c.n>Math.max(8,r.height*.12)||f>8)dice('~ dibujo recortado',e,c?Math.max(c.n,f):f,c?'por '+clase(c.q):'por la ventana')}
 const v=new Set();return l.filter(o=>{const k=o.t+o.q+o.x;return!v.has(k)&&v.add(k)})};0`;

/* ---------- gente de mentira y una partida que avanza sola ---------- */
const MESA=`S.muted=true;window.NOMS=${JSON.stringify(NOM)};window.TOPE=${NQ}||Math.max(16,Math.min(22,Personajes.LISTA.length));
 window.mesa=(n,eq,m)=>{if(M){M=null;E=null;mvTipo=''}document.body.classList.remove('enmovil');document.body.classList.add('entele');const d=document.querySelector('dialog[open]');if(d)d.close();limpiar();delete G.cara;G.desem=null;G.fin=0;G.oro='';G.prueba=null;G.cfg.isla=0;G.cfg.eq=eq||0;G.cfg.juegos=JUEGOS.map(j=>j.id);G.j={};G.orden=[];let u=0;const P=Personajes.LISTA.length;
  for(let i=0;i<n;i++){const id=('abcdef0123456'+(100+i));G.j[id]={id,n:eq===1?['Los Polvorones','Equipo '+(i+1),'Los Sin Siesta'][i%3]+(i>2?i:''):NOMS[i%NOMS.length],c:COLORES[i%COLORES.length],f:i<P?'@'+(i+1):i%8,s:37-i,racha:i%4,mx:3,gan:i%3,sub:2,e:eq>1?i%eq:0,visto:Date.now()+9e8,ses:'x'};
   if(eq===1){G.j[id].m=Array.from({length:m||3},()=>{const k=u++%P;return{i:'@'+(k+1),n:NOMS[k%NOMS.length],f:'@'+(k+1)}});G.j[id].listo=true;G.j[id].cp=G.j[id].m[0].i}G.orden.push(id)}
  G.cap=G.orden[0];G.nota='';G.fase='sala'};
 window.cartel=id=>{G.juego=id;G.hechos=['time',id];G.ronda=0;G.cambios=0;G.d={};G.resp={};G.it=null;G.k=azar(4);G.hasta=0;fase('cartel')};
 window.R0=a=>a[Math.floor(Math.random()*a.length)];
 window.valor=(p,i)=>{const g=G.juego,d=G.d;if(g==='time')return{lat:i*7-40,lon:i*15-100,y:1930+i*4};if(g==='cerca')return i*1230+7;if(g==='reto')return['La respuesta larga','otra '+i,'pera','tercera cosa '+i,'x'+i];if(g==='quien')return R0(personas()).id;if(g==='porc')return i*4;if(g==='precio')return d.m==='duelo'?i%2:i*13.5;if(g==='linea')return R0(['0123','3210','1023']);if(g==='todo')return d.ops.map((_,k)=>k?0:5);if(g==='pesa')return i%2;if(g==='crono')return{ms:d.obj*10-2000+i*230};if(g==='busca')return 1;
  if(g==='dibujo')return G.fase==='votar'?R0(d.lam):'01AAAAEEEE';if(g==='maletin')return p.id===d.mira?{t:'0a1b2c3d',m:1}:p.id===d.decide?{o:'cambio',ya:1}:R0(['mira','decide']);if(g==='trola')return i%2?'verdad':'trola';if(g==='bicho')return G.fase==='votar'?G.orden.find(x=>x!==p.id):'visto';if(g==='subasta')return G.fase==='votar'?R0(['si','no']):undefined;if(g==='rosco')return i%2?'1':'0';
  if(g==='encuesta')return d.paso==='escribe'?d.qs.map(()=>R0(['pan','los turrones','agua','sol'])):'pan';if(g==='cuela')return G.fase==='votar'?R0(d.ops)[0]:{t:'un pato con botas de goma número '+i,i:'r'+i}};
 window.contesta=()=>{if(['jugar','votar'].includes(G.fase))lista().forEach((p,i)=>{if(G.resp[p.id]!==undefined)return;try{const v=valor(p,i);if(v!==undefined)responder(p,v)}catch(e){}})};
 window.clave=()=>{const d=G.d||{},q=x=>typeof x==='string'?x.replace(/\\d+$/,''):'';return[G.fase,q(d.paso),q(d.est),q(d.sub)].filter(Boolean).join('-')};
 /* un paso, con las respuestas que haga falta */
 window.paso=()=>{const d=G.d,id=G.juego,di0=(X,i,o)=>{if(G.j[i])X.oye(G.j[i],{k:G.k,...o})};
  if(id==='bomba'&&G.fase==='jugar'){if(d.paso==='lista')di0(Bomba,d.lleva,{v:d.v,a:'arde'});else if(d.paso==='arde')di0(Bomba,d.lleva,{v:d.v,a:'boom'});else Bomba.cobra(unMovil()?lista()[1].m[0].i:G.orden[2])}
  else if(id==='rosco'&&G.fase==='juicio')di0(Rosco,d.juez,{n:d.n,a:d.est==='listos'?'ya':d.est==='fin'?'paga':'o'});
  else if(id==='letras'&&G.fase==='jugar'){const p=d.paso;if(d.pul){const q=d.ba.flatMap(b=>b.ids).find(i=>G.j[i]&&!d.fu.includes(i));if(p[0]==='c'&&q)Letras.oye(G.j[q],{k:G.k,n:p,a:'pulsa'});else if(p[0]==='v'&&!window.REBOTE){window.REBOTE=1;Letras.oye(G.j[d.jz]||{},{k:G.k,n:p,a:'no'})}else if(p[0]==='v')Letras.oye(G.j[d.jz]||{},{k:G.k,n:p,a:'si'})}else if(p[0]==='a'&&!window.GIRADO){window.GIRADO=1;di0(Letras,d.tu,{n:p,a:'gira'})}else{di0(Letras,d.tu,{n:p,a:'resuelve'});if(G.d.paso[0]==='r'&&G.d.paso!==p)return;di0(Letras,d.tu,{n:G.d.paso,a:'dice',v:G.let.f})}if(G.d.paso===p&&G.fase==='jugar')pasarYa()}
  else{contesta();pasarYa()}if(id==='trola'&&G.d.paso==='abre'&&window.ABIERTA)Trola.oye(G.j[G.d.prota],{a:'fin',v:'verdad'});window.ABIERTA=G.d.paso==='abre'};
 window.comoMovil=(id,fuera)=>{emitir();const e=JSON.parse(JSON.stringify(window.DICHO));document.body.className='enmovil';M={codigo:'ABCD',id,dentro:!fuera,mio:true,n:(G.j[id]||{n:''}).n,ses:'x',red:true,ini:Date.now(),redT:Date.now(),f:'@1'};bor={};env=pend=null;edita=false;fin=e.seg?Date.now()+e.seg*1000:0;ultT=Date.now()+9e8;mvTipo='';E=e;
  if(e.juego==='bicho'&&e.d&&e.d.s)M.sec={s:e.d.s,w:'BUÑUELO DE VIENTO',p:'BUÑUELO DE VIENTO',c:'Cosas de comer'};if(e.uno&&G.j[id])M.eq={n:G.j[id].n,m:G.j[id].m||[],cp:G.j[id].cp||'',listo:true};pintarM();try{mvMira()}catch(x){}scrollTo(0,0)};
 window.comoTele=()=>{M=null;E=null;mvTipo='';document.body.className='entele';pintar()};0`;

const MARCO=`<!DOCTYPE html><style>body{margin:0;overflow:hidden}iframe{display:block;border:0}</style><body><iframe></iframe><script>const FR=document.querySelector('iframe'),F=FR.contentWindow;
 function TAM(w,h,movil){FR.style.width=w+'px';FR.style.height=h+'px';const d=F.document;if(d.documentElement)d.documentElement.style.scrollbarWidth=movil?'none':'';if(F.innerWidth&&d.body){d.body.offsetHeight;F.dispatchEvent(new F.Event('resize'))}}</script>`;
/* ---------- recorrido ---------- */
const total={},faltaron=[];let medidas=0;
class Mirador{
 constructor(br,url,parte){Object.assign(this,{br,url,parte})}
 async abre(ruta,{tams=TELE,antes='',hasta='1',guion=''}={}){
  if(!this.pg){const pg=this.pag=await this.br.pagina();await pg.di('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await pg.di('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
   /* la web va dentro de un marco: cambiarlo de tamaño es inmediato, y ventana, vh y consultas de ancho son los suyos */
   await pg.ve(this.url+'pruebas/marco.html');await pg.hasta(`document.querySelector('iframe')`);const js=pg.js;this.pg={js:x=>js('F.eval('+JSON.stringify(x)+')'),hasta:x=>pg.hasta('F.eval('+JSON.stringify(x)+')',25000)}}
  if(this.id)await this.pag.di('Page.removeScriptToEvaluateOnNewDocument',{identifier:this.id});
  this.id=(await this.pag.di('Page.addScriptToEvaluateOnNewDocument',{source:`if(top!==window){window.TAPA=${FOTOS&&!SIN?1:0};`+ANTES+`try{if(!window.name){localStorage.clear();sessionStorage.clear();localStorage.setItem('calo-familia',JSON.stringify({fijo:1,...Object.fromEntries(${JSON.stringify(NOM)}.map((n,i)=>['@'+(i+1),n]))}));${antes}}}catch(e){}}`})).identifier;
  await this.va(ruta,hasta,tams[0]);
  await this.pg.js(`Promise.race([Promise.all(['20px Chango','800 20px Vollkorn','600 20px Vollkorn','700 20px "Oleo Script Swash Caps"','600 20px Oswald'].map(f=>document.fonts.load(f,'Aáñ¿'))),ESPERA(5000)]).then(()=>document.fonts.check('20px Chango'))`).then(ok=>{if(!ok)this.sinLetra=true});
  await this.pg.js(MIDE);if(guion)await this.pg.js(guion)}
 async va(ruta,hasta,t){await this.pag.js(`TAM(${t[0]},${t[1]},${t[2]||0});F.VIEJA=1;document.querySelector('iframe').src='/${ruta.replace(/(#|$)/,(ruta.includes('?')?'&':'?')+'z='+Math.random()+'$1')}';0`);
  await this.pg.hasta(`!window.VIEJA&&location.href!=='about:blank'&&document.readyState==='complete'&&document.body&&(${hasta})`);await pausa(60)}
 pon(t){return this.pag.js(`TAM(${t[0]},${t[1]},${t[2]||0});0`)}
 async mide(nombre,tams=TELE){
  for(const g of FOTOS?tams.map(t=>[t]):[tams]){
   const todo=await this.pag.js(`(async()=>{const o=[];for(const t of ${JSON.stringify(g)}){TAM(...t);const f=F.document.images;if([...f].some(i=>!i.complete)){await Promise.race([Promise.all([...f].map(i=>i.complete||new Promise(k=>{i.addEventListener('load',k);i.addEventListener('error',k)}))),F.ESPERA(1500)])}
     if(t[2])await new Promise(k=>F.requestAnimationFrame(()=>k()));o.push(F.eval('try{Corto.sitio()}catch(e){}MIDE(${TEXTOS?1:0})'))}return o})()`);
   todo.forEach((r,i)=>{medidas++;for(const o of r){const k=o.t+' · '+o.q+(o.x?' · '+o.x:''),p=this.parte+' › '+nombre;const x=total[k]=total[k]||{t:o.t,q:o.q,x:o.x,e:o.e||'',n:0,d:{}};x.n=Math.max(x.n,o.n);(x.d[p]=x.d[p]||new Set()).add(g[i].slice(0,2).join('×'))}});
   if(FOTOS)await this.foto(nombre,g[0])}}
 async foto(nombre,t){fs.mkdirSync(FOTOS,{recursive:true});await this.pg.js(`document.body.classList.add('fototapa');0`);const{data}=await this.pag.di('Page.captureScreenshot',{format:'jpeg',quality:80,clip:{x:0,y:0,width:t[0],height:t[1],scale:1}});await this.pg.js(`document.body.classList.remove('fototapa');0`);
  fs.writeFileSync(path.join(FOTOS,(this.parte.split(' ')[0]+'_'+nombre+'_'+t.slice(0,2).join('x')).replace(/[^\wáéíóúñ-]+/gi,'-')+'.jpg'),Buffer.from(data,'base64'))}
 js(x){return this.pg.js(x+';0')}
 async intenta(n,f){try{await f()}catch(e){faltaron.push(this.parte+' › '+n+': '+e.message.split('\n')[0])}}
}
const abreTele=(m,x={})=>m.abre('index.html#tele',{hasta:`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`,guion:`window.PARA=1;`+MESA,...x});
const trozo=(n,m,l)=>l.filter((_,i)=>i%m===n);

const PARTES={
 async portada(m){
  for(const[n,ls]of[['portada',''],['portada con misión',`localStorage.setItem('calo-mision-yo',JSON.stringify({c:'ABCD',m:[0,1],p:'@1',j:1,v:1,s:1,nom:{}}))`]]){
   await m.abre('index.html',{antes:ls,hasta:`document.querySelector('.portal')`,guion:'window.PARA=1'});await m.mide(n,[...TELE,...MOVIL]);
   if(!ls){await m.js(`document.querySelector('#une').onsubmit(new Event('submit',{cancelable:true}))`);await m.mide('portada con aviso',[...TELE,...MOVIL]);
    await m.pon(TELE[0]);await m.js(`document.getElementById('llena').hidden=true`);await m.mide('portada a pantalla completa');await m.pon(TELE[0]);await m.js(`catalogo()`);await m.mide('catálogo');await m.js(`document.querySelector('#catal').close()`);
    await m.pon(MOVIL[0]);await m.js(`catalogo()`);await m.mide('catálogo plegado',MOVIL);await m.js(`document.querySelectorAll('#catal details').forEach(d=>d.open=true)`);await m.mide('catálogo abierto',MOVIL)}}},
 async sala(m){
  await abreTele(m);const N=await m.pg.js('TOPE');
  for(const[n,p]of[['sala vacía','mesa(0)'],['sala con 4','mesa(4)'],['sala con 8','mesa(8)'],['sala con '+N,`mesa(${N})`],['sala en 2 equipos',`mesa(${N},2)`],['sala en 4 equipos',`mesa(${N},4)`],['sala, 3 móviles de equipo','mesa(3,1,4)'],['sala, 7 móviles de equipo','mesa(7,1,3)'],['sala de la isla',`mesa(${N});G.cfg.isla=1`],['ruleta',`mesa(${N});G.fase='ruleta';G.hechos=[]`],['ruleta con 4',`mesa(4);G.fase='ruleta';G.hechos=[]`],
   ['tabla con '+N,`mesa(${N});irTabla()`],['tabla con 8',`mesa(8);irTabla()`],['tabla con 3',`mesa(3);irTabla()`],['tabla de 4 equipos',`mesa(${N},4);irTabla()`],['tabla de 6 móviles de equipo',`mesa(6,1,3);irTabla()`],
   ['podio con '+N,`mesa(${N});G.fin=1;G.fase='podio';G.paso=3`],['podio con 2',`mesa(2);G.fin=1;G.fase='podio';G.paso=3`],['podio de equipos',`mesa(6,1,3);G.fin=1;G.fase='podio';G.paso=3`],['podio con empate',`mesa(${N});lista().forEach((p,i)=>p.s=i<4?20:5);G.fin=1;G.fase='podio';G.paso=3`]])
   await m.intenta(n,async()=>{await m.js(p+';pintar()');await m.mide(n)});
  await m.js(`mesa(${N});pintar();abrirPanel('ajustes')`);await m.mide('panel de juegos');await m.js(`$('pand').close();abrirPanel('gente')`);await m.mide('panel de jugadores');await m.js(`$('pand').close();cartel('cerca');ronda();Mando.abre()`);await m.mide('ventana de pasar');
  await m.js(`document.querySelector('dialog[open]')?.close()`);await pausa(300);await m.js('aModos()');await m.mide('ventana de salir');await m.js(`document.querySelector('dialog[open]')?.close();mesa(${N});ofrecer({t:Date.now()-6e5})`);await m.mide('ventana de seguir la partida');
  /* sellos en su golpe más grande (1.28) y avisos largos: que quepan enteros en la ventana */
  await m.js(`document.querySelector('dialog[open]')?.close();mesa(4);pintar()`);
  for(const t of TELE){await m.pon(t);const mal=await m.pg.js(`(()=>{const o=[],W=innerWidth,H=innerHeight,cabe=(e,k,t)=>{const g=document.createRange();g.selectNodeContents(e);const r=[...g.getClientRects()],a=Math.min(...r.map(x=>x.left)),b=Math.max(...r.map(x=>x.right)),c=Math.min(...r.map(x=>x.top)),d=Math.max(...r.map(x=>x.bottom));if((b-a)*k>W||(d-c)*k>H||k===1&&(a<0||b>W||c<0||d>H))o.push('«'+t+'» '+Math.round((b-a)*k-W))};
   for(const t of ['¡Turrones dobles!','¡BUM!','¡Último intento!','¡Robo!','¡A debatir!','¡A votar!','¡Pillados!','¡Pillado!','¡A la carrera!','¡Trato hecho!','¡De prueba!','¡Rosco entero!','¡Tiempo!','¡A por el rosco!','¡Adjudicado!','¡Conseguido!','¡Oooh!','¡A suertes!','¡Últimos 5 segundos!','¡Última!','¡Maletín de oro!','¡Desempate!']){sello(t);const d=[...document.querySelectorAll('.timeup')].pop(),b=d.querySelector('b');b.style.setProperty('animation','none','important');b.style.transform='none';cabe(b,1.28,t);d.remove()}
   for(const t of ['La sala está llena: Maximiliana MM no cabe. Son 43 como mucho.','Para «El mentiroso entre tres» hacen falta 3 jugadores. Otra tirada.']){toast(t);cabe(document.getElementById('toast'),1,t)}return o.join(', ')})()`);
   if(mal)faltaron.push(m.parte+' › sellos y avisos fuera a '+t.slice(0,2).join('×')+': '+mal)}},
 async carteles(m,n,de){
  await abreTele(m);const l=trozo(n,de,await m.pg.js('JUEGOS.map(j=>j.id)')),N=await m.pg.js('TOPE');
  for(const id of l)for(const[q,p]of[[N,`mesa(${N})`],[4,'mesa(4)'],['5 móviles de equipo','mesa(5,1,3)']])await m.intenta('cartel de '+id,async()=>{await m.js(`${p};cartel('${id}')`);await m.mide(`cartel de ${id} con ${q}`)});},
 async juegos(m,n,de){
  await abreTele(m);const l=trozo(n,de,await m.pg.js('JUEGOS.map(j=>j.id)')),N=await m.pg.js('TOPE');
  for(const id of l)for(const[q,p]of[[N,`mesa(${N})`],[4,'mesa(4)'],['5 móviles de equipo','mesa(5,1,3)']])await m.intenta(id+' con '+q,async()=>{
   await m.js(`${p};cartel('${id}');window.GIRADO=0;window.ABIERTA=0`);if(await m.pg.js('faltan()'))return;await m.js(`Probar.empieza();document.body.classList.contains('enprueba')||0`);if(q===N)await m.mide(`${id} con ${q}, ronda de prueba`,TELE.filter((_,i)=>i%3===0));await m.js(`Probar.fin();ronda()`);
   const ya=new Set();for(let i=0;i<70;i++){const k=await m.pg.js('clave()');if(!ya.has(k)){ya.add(k);await m.mide(`${id} con ${q}, ${k}`)}if(/^(reveal|tabla|podio|ruleta)/.test(k)&&!(id==='todo'&&k==='reveal'&&!ya.size))break;await m.js('paso()')}
   if(![...ya].some(k=>k.startsWith('reveal')))faltaron.push(`${id} con ${q}: no llega al resultado (${[...ya].join(', ')})`)})},
 async moviles(m,n,de){
  await abreTele(m,{tams:MOVIL});const l=trozo(n,de,await m.pg.js('JUEGOS.map(j=>j.id)')),N=await m.pg.js('TOPE');
  if(!n)for(const[t,p,f]of[['puerta',`mesa(4);pintar();comoMovil('x',1)`],['puerta con nombre',`mesa(4);pintar();comoMovil('x',1);M.quien='@9';mvTipo='';pintarM()`],['sala, con mando',`mesa(${N});pintar();comoMovil(G.orden[0])`],['sala',`mesa(${N});pintar();comoMovil(G.orden[2])`],['sala, equipo',`mesa(4,1,3);pintar();comoMovil(G.orden[1])`],['ruleta',`mesa(${N});G.fase='ruleta';pintar();comoMovil(G.orden[0])`],['tabla',`mesa(${N});irTabla();comoMovil(G.orden[0])`],['tabla, sin mando',`mesa(${N});irTabla();comoMovil(G.orden[7])`],['podio',`mesa(${N});G.fin=1;G.fase='podio';G.paso=3;pintar();comoMovil(G.orden[0])`],['podio, último',`mesa(${N});G.fin=1;G.fase='podio';G.paso=3;pintar();comoMovil(G.orden[${N-1}])`],['sala, con la pestaña «Mi misión»',`localStorage.setItem('calo-mision-yo','{"m":[1],"c":"ABCD"}');miMision();mesa(4);pintar();comoMovil(G.orden[1])`]])
   await m.intenta(t,async()=>{await m.js(p);await m.mide('móvil: '+t,MOVIL)});
  for(const id of l)for(const[q,p]of[[N,`mesa(${N})`],['4 móviles de equipo','mesa(4,1,4)']])await m.intenta(id+' en el móvil',async()=>{
   await m.js(`${p};cartel('${id}');window.GIRADO=0;window.ABIERTA=0`);if(await m.pg.js('faltan()'))return;await m.js(`comoMovil(G.cap)`);if(q===N)await m.mide(`móvil: ${id}, cartel con mando`,MOVIL);await m.js('comoTele();ronda()');
   const ya=new Set();for(let i=0;i<70;i++){const k=await m.pg.js('clave()');if(!ya.has(k)){ya.add(k);
     const ids=await m.pg.js(`(()=>{const d=G.d,l=[G.cap,d.juez,d.prota,d.mira,d.decide,d.lleva,d.tu,d.va,...(d.elige||[]).slice(0,1),...(d.sale||[]).slice(0,1),G.orden[3]].filter(i=>G.j[i]);return[...new Set(l)].slice(0,4).map(i=>[i,Object.keys(d).filter(c=>d[c]===i).join('/')||(i===G.cap?'mando':'otro')])})()`);
     for(const[x,r]of q===N?ids:ids.slice(-1)){await m.js(`comoMovil('${x}')`);await m.mide(`móvil: ${id} (${q}), ${k}, ${r}`,MOVIL)}await m.js('comoTele()')}
    if(/^(reveal|tabla|podio|ruleta)/.test(k))break;await m.js('paso()')}})},
 async cara(m,n,de){
  const abre=(q='',ls='')=>m.abre('cara.html'+q,{antes:ls,hasta:`document.querySelector('#app .hoja,#app .podioc')`,guion:'window.PARA=1;S.muted=true'});
  const pulsa=q=>m.js(`(()=>{const e=document.querySelector(${JSON.stringify(q)});if(!e)throw Error('sin botón ${q.replace(/'/g,'')}');e.click()})()`);
  await abre('');const l=trozo(n,de,await m.pg.js('JuegosCara.map(j=>j.id)')),T=await m.pg.js('document.querySelectorAll(".quita").length'),IDS=Array.from({length:T},(_,i)=>'@'+(i+1));
  if(!n){await m.mide('quién juega');await pulsa('#losj');await m.mide('qué juegos');await m.js(`document.querySelector('dialog[open]').close()`);await pulsa('#nombres');await m.mide('nombres');
   const H=(eq,pts,txt,gana)=>({j:'objeto',f:'3c3',eq,resto:[],pts,txt,gana}),h=[H([IDS],Object.fromEntries(IDS.map((x,i)=>[x,1+i%7])),'¡Gana Maximiliana MM!',['@8','@2','@3'])];
   for(const[t,o]of[['marcador',{pant:'marca',hist:h}],['podio',{pant:'podio',hist:h}],['podio con empate',{pant:'podio',hist:[H([IDS],Object.fromEntries(IDS.slice(4).map(x=>[x,2])),'x',[])]}]]){await abre('',`localStorage.setItem('calo-cara',${JSON.stringify(JSON.stringify({estan:IDS,edad:{'@1':'p','@9':'m'},off:[],ronda:null,...o}))})`);await m.mide(t)}}
  for(const id of l)await m.intenta(id,async()=>{
   await abre('#juego='+id,`localStorage.setItem('calo-cara',${JSON.stringify(JSON.stringify({pant:'quien',estan:IDS,hist:[{j:'torre',f:'1c1',eq:[['@1'],['@2']],resto:[],pts:{'@1':2},txt:'x',gana:['@1']}],edad:{'@1':'p','@9':'m'},off:[],ronda:null}))})`);
   const fmt=()=>m.pg.js(`JSON.parse(localStorage.getItem('calo-cara')).ronda.f`),f0=await fmt(),fs=[f0];while(fs.length<9&&await m.pg.js(`!!document.querySelector('#form')`)){await pulsa('#form');const f=await fmt();if(fs.includes(f))break;fs.push(f)}
   const gr=['mitades','todos','3c3','2c2','trio','1c1'],lista=[fs.slice().sort((x,y)=>gr.indexOf(x)-gr.indexOf(y))[0],fs[0]].filter((x,i,a)=>a.indexOf(x)===i);
   for(const f of lista){while(await m.pg.js(`!!document.querySelector('#form')`)&&await fmt()!==f)await pulsa('#form');await m.mide(`${id} ${f}, sorteo`);await pulsa('#vale');await m.mide(`${id} ${f}, reglas`);await pulsa('#vale');await m.mide(`${id} ${f}, juego`);
    if(await m.pg.js(`!!document.querySelector('#ensena')`)){await pulsa('#ensena');await m.mide(`${id} ${f}, tarjeta vista`)}await pulsa('#va');await m.mide(`${id} ${f}, en marcha`);await m.js(`(()=>{const g=JSON.parse(localStorage.getItem('calo-cara'));g.ronda.fase='gana';g.ronda.corre=false;localStorage.setItem('calo-cara',JSON.stringify(g));window.name='x'})()`);
    await m.va('cara.html',`document.querySelector('.gana')`,TELE[0]);await m.pg.js(MIDE);await m.js(`window.PARA=1;S.muted=true;window.name=''`);await m.mide(`${id} ${f}, quién gana`);
    if(f!==lista[lista.length-1]){await pulsa('#atras');await pulsa('#reglas');await pulsa('#atras')}}})},
 async amigo(m){
  const T='orden,sala,votar,quien,rev,tabla,previa,mejor,sus,fin,podio';await m.abre('amigo.html',{hasta:`document.querySelector('#app section,#app form')`,guion:'window.PARA=1;S.muted=true;'});
  await m.js(`window.arma=(o,n=TOTAL)=>{const l=vivos();if(typeof red==='undefined'||!red)red={decir(){},vivo:()=>true,renovar(){}};const s={};l.forEach((p,i)=>{s[p]=String(i).padStart(16,'0');visto[p]=Date.now()+9e8});const q=[...l.slice(n-2,n),...l.slice(0,n-2)];Object.assign(est,{sal:q.slice(0,n),va:null,codigo:'ABCD',sit:s,voto:null,hechas:q.slice(0,n).map((x,i)=>({x,k:i+1,real:l[(l.indexOf(x)+3)%l.length],votos:Object.fromEntries(l.map((p,j)=>[p,l[(j+i)%l.length]]))})),mejor:null,fin:0,pant:''},o);pinta()};window.voto=x=>({x,k:50,votos:Object.fromEntries(vivos().slice(0,5).map(p=>[p,{a:'-',s:1}]))})`);
  await m.mide('primera pantalla');const L='vivos()';
  for(const[t,p]of[['ruleta con uno fuera',`arma({codigo:'',sit:{},hechas:[]},2)`],['ruleta a medias',`arma({codigo:'',sit:{},hechas:[]},9)`],['ruleta casi vacía con móviles',`arma({},TOTAL-3)`],['orden final',`arma({codigo:'',sit:{},hechas:[]})`],['sala',`arma({pant:'sala'},5)`],['votar',`arma({voto:{...voto(${L}[7]),fase:'votar'}},6)`],['quién era',`arma({voto:{...voto(${L}[7]),fase:'quien'}},6)`],['era de',`arma({pant:'rev'},6)`],['tabla',`arma({pant:'tabla'},6)`],['previa',`arma({})`],['mejor regalo',`arma({mejor:{...voto(''),fase:'votar',paso:0}})`],['suspense',`arma({mejor:{k:60,fase:'sus',paso:3,votos:Object.fromEntries(vivos().map((p,i)=>[p,{a:vivos()[(i%3)*4+1],s:1}]))}})`],['premios',`arma({mejor:{k:60,fase:'fin',paso:3,votos:Object.fromEntries(vivos().map((p,i)=>[p,{a:vivos()[(i%3)*4+1],s:1}]))}})`],['podio',`arma({pant:'podio',mejor:{k:60,fase:'fin',paso:3,votos:{}}})`],['anuncio',`arma({},4);anuncia(vivos()[7])`],['nombres',`$('carta').hidden=true;abierta=0;arma({},4);escribe()`],['corregir autores',`editando=false;arma({});corregir()`]])
   await m.intenta(t,async()=>{await m.js(p);await m.mide(t)});
  await m.js(`const d0=document.querySelector('dialog[open]');if(d0)d0.close()`);const paq={};for(const[t,p]of[['espera',`arma({},5)`],['votar',`arma({voto:{...voto(${L}[7]),fase:'votar'}},6)`],['rev',`arma({pant:'rev'},6)`],['mejor',`arma({mejor:{...voto(''),fase:'votar',paso:0}})`],['fin',`arma({mejor:{k:60,fase:'fin',paso:3,votos:Object.fromEntries(vivos().map((p,i)=>[p,{a:vivos()[(i%3)*4+1],s:1}]))}})`]])await m.intenta('móvil '+t,async()=>{await m.js(p);paq[t]=await m.pg.js('JSON.stringify(paquete())')});
  await m.abre('amigo.html#ABCD',{tams:MOVIL,hasta:'window.OYE',guion:'window.PARA=1'});await m.mide('móvil: conectando',MOVIL);
  for(const t in paq)for(const quien of t==='espera'?['nadie','@3']:['@3'])await m.js(`(()=>{const e=${paq[t]};e.v=Date.now()+${Object.keys(paq).indexOf(t)*1e6}+${quien==='nadie'?0:5e5};D='${quien==='nadie'?'f'.repeat(16):'0'.repeat(15)+'2'}';oirM(e)})()`).then(()=>m.mide(`móvil: ${t}, ${quien==='nadie'?'sin cara':'con cara'}`,MOVIL))},
 async clave(m){
  await m.abre('clave.html',{hasta:`document.querySelector('.portada')`,guion:'window.PARA=1'});await m.mide('portada',[...TELE,...MOVIL]);
  await m.abre('clave.html#tele',{hasta:`document.querySelector('.sala')`,guion:'window.PARA=1;S.muted=true'});await m.mide('sala vacía');
  const T=await m.pg.js(`(typeof TOTAL==='number'&&TOTAL)||16`);
  await m.js(`window.pueblo=n=>{G.j={};G.orden=[];G.fase='sala';G.p=null;G.jefes=[null,null];for(let i=0;i<n;i++){const id='p'+i;G.j[id]={id,f:'@'+(i+1),n:${JSON.stringify(NOM)}[i],e:i%2,pub:'',visto:Date.now()+9e8};G.orden.push(id)}repasa();pintar()};const cs0=cerrarSobre;cerrarSobre=async()=>({e:'',i:'',c:''})`);
  for(const[t,p]of[[`sala con ${T}`,`pueblo(${T})`],['sala con 3','pueblo(3)'],['juego, pista',`pueblo(${T});empezar()`],['juego, a tocar',`G.p.sabe=[...G.p.jefes];darPista('ELECTROENCEFALO',4)`],['juego, propuesta',`G.p.prop={i:7,id:'p3'};todo()`],['juego, a medias',`G.p.log=[0,1,0,1,0,1].map(e=>({e,p:'EXTRAORDINARIO',n:3,t:'AB'}));for(let i=0;i<12;i++)G.p.des[i]=G.p.cla[i];pintar()`],['acabar','cierraPide=1;pintar()'],['final','cierraPide=0;acaba(0,"todas");todo()']])await m.intenta(t,async()=>{await m.js(p);await m.mide(t)});
  const paq={};for(const[t,p]of[['sala',`pueblo(${T})`],['pista',`empezar()`],['tocar',`darPista('ELECTROENCEFALO',4)`],['propuesta',`G.p.prop={i:7,id:'p3'};todo()`],['final',`acaba(0,'todas');todo()`]]){await m.js(p);paq[t]=await m.pg.js(`emitir();JSON.stringify({e:window.DICHO,cla:G.p&&G.p.cla,jefe:G.jefes[0],otro:G.orden.find(i=>G.p?G.j[i].e===G.p.turno&&!G.p.jefes.includes(i):1),j1:G.p&&G.p.jefes[G.p.turno]})`)}
  await m.abre('clave.html#ABCD',{tams:MOVIL,hasta:'window.OYE&&M&&M.id',guion:'window.PARA=1'});await m.mide('móvil: buscando',MOVIL);await m.js(`E=${paq.sala}.e;M.dentro=false;pintaM()`);await m.mide('móvil: quién eres',MOVIL);await m.js(`M.pide='@9';pintaM()`);await m.mide('móvil: nombre',MOVIL);
  for(const t in paq)for(const r of['otro','j1'])await m.intenta('móvil '+t,async()=>{if(t==='sala'&&r==='j1')return;await m.js(`(()=>{const x=${paq[t]};E=x.e;M.pide='';M.dentro=true;M.id=x.${r};M.cla='${r}'==='j1'?x.cla:null;E.mando=M.id;pintaM()})()`);await m.mide(`móvil: ${t}, ${r==='j1'?'jefe':'equipo'}`,MOVIL)})},
 async mision(m){
  await m.abre('mision.html',{hasta:`document.querySelector('#app section,#app form')`,guion:'window.PARA=1;S.muted=true'});await m.mide('sala vacía');
  await m.js(`window.arma=o=>{const l=vivos();est.gente=Object.fromEntries(l.map((p,i)=>[p,{d:String(i).padStart(16,'0'),niv:'n',m:[i,i+20],cam:0,est:i%3?'si':'pi',por:i%3?'':l[(i+1)%l.length],s:5}]));l.forEach(p=>visto[p]=Date.now()+9e8);est.codigo='ABCD';est.orden=l.slice();est.i=1;est.paso=0;est.ver={};Object.assign(est,o);pinta()}`);
  const V=`Object.fromEntries(vivos().map((p,i)=>[p,i%4?{r:'si'}:{r:'pi',por:vivos()[(i+1)%5]}]))`;
  for(const[t,p]of[['sala llena',`arma({fase:'cena'});refresca()`],['ficha',`ficha('@3')`],['sobre',`$('seguro').close();arma({fase:'reve'})`],['misión abierta',`arma({fase:'reve',paso:1})`],['pillado',`arma({fase:'reve',paso:1,i:3})`],['quién fue',`arma({fase:'reve',paso:2,i:3})`],['resuelta',`arma({fase:'reve',paso:1,ver:${V}})`],['final',`arma({fase:'fin',ver:${V}})`],['lista',`arma({fase:'lista',ver:${V}})`],['nombres','escribe()']])await m.intenta(t,async()=>{await m.js(p);await m.mide(t)});
  const paq={};for(const[t,p]of[['cena',`arma({fase:'cena'})`],['recuento',`arma({fase:'reve'})`],['resuelta',`arma({fase:'reve',ver:${V}})`],['final',`arma({fase:'fin',ver:${V}})`]])await m.intenta('móvil '+t,async()=>{await m.js(p);paq[t]=await m.pg.js('JSON.stringify(paquete())')});
  await m.abre('mision.html#ABCD',{tams:MOVIL,hasta:'window.OYE',guion:'window.PARA=1'});await m.mide('móvil: conectando',MOVIL);let v=0;const da=t=>`E={...${paq[t]},v:Date.now()+${++v}e6}`;
  await m.js(`${da('cena')};E.sit={};pintaM()`);await m.mide('móvil: quién eres',MOVIL);await m.js(`elige='@3';pintaM()`);await m.mide('móvil: nivel',MOVIL);
  const yo=(e,x='')=>`elige='';coge=null;pilla=false;D='${'0'.repeat(15)}2';yo={c:'ABCD',j:E.j,v:1,p:'@3',niv:'n',m:[3,23],cam:0,est:'${e}',por:'${e==='pi'?'@4':''}',s:5,nom:E.nom};${x}ultT=mirado=Date.now();pintaM()`;
  for(const[t,p]of[['misión',`${da('cena')};${yo('')}`],['quién te pilló',yo('','pilla=true;')],['cumplida',yo('si')],['pillado',yo('pi')],['recuento',`${da('recuento')};${yo('')}`],['resuelta',`${da('resuelta')};${yo('si')}`],['final',`${da('final')};${yo('si')}`]])await m.intenta('móvil '+t,async()=>{await m.js(p);await m.mide('móvil: '+t,MOVIL)})},
 /* la isla usa los empujones de su propia prueba, la de la carpeta que se mira */
 async isla(m){
  const f=[RAIZ,path.join(AQUI,'..')].map(r=>path.join(r,'pruebas/isla.mjs')).find(x=>fs.existsSync(x)),t=fs.readFileSync(f,'utf8'),i=t.indexOf('const MESA=`'),guion=new Function('NOM',t.slice(i,t.indexOf('0`;',i)+3)+';return MESA')(NOM.slice(0,16));
  await abreTele(m,{guion:'window.PARA=1;'+guion});await m.js(`window.pasoI=()=>(G.fase==='isla'?'isla-'+G.isla.paso:G.fase)`);
  for(const[q,p]of[['16','mesa(16,0)'],['3','mesa(3,0)'],['4 equipos','mesa(16,4)'],['5 móviles de equipo','mesa(5,1,[3])']])await m.intenta('isla con '+q,async()=>{await m.js(`${p};seguir()`);const ya=new Set();
   for(let n=0;n<260&&ya.size<16;n++){const k=await m.pg.js('pasoI()');if(k.startsWith('isla')&&!ya.has(k)){ya.add(k);await m.mide(`con ${q}, ${k.slice(5)}`)}if(k==='podio'){await m.js('pasoPodio(3)');await m.mide(`con ${q}, podio`);break}await m.js(`empuja()`);if(k.startsWith('isla'))await m.js(`try{IslaFx.quita()}catch(e){}`)}
   if(q==='16'){await m.js(`const b0=$('isq');if(b0)b0.click()`);if(await m.pg.js(`!!document.querySelector('dialog[open]')`)){await m.mide('hoja de reglas');await m.js(`document.querySelector('dialog[open]').close()`)}}})}
};
const LISTA=['isla','sala','portada',...[0,1,2,3].map(i=>`carteles ${i} 4`),...Array.from({length:12},(_,i)=>`juegos ${i} 12`),...[0,1,2,3,4,5].map(i=>`moviles ${i} 6`),...[0,1,2].map(i=>`cara ${i} 3`),'amigo','clave','mision'];
const cola=LISTA.filter(p=>!pide.length||pide.some(q=>p===q.replace(/:/g,' ').trim()||p.split(' ')[0]===q||!/ /.test(q)&&p.startsWith(q))),s=await servir();
s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from(RED):p.endsWith('/pruebas/marco.html')?Buffer.from(MARCO):b;
/* dos navegadores y varias pestañas en cada uno, sin llenar el ordenador */
const PEST=+process.env.PEST||Math.max(1,Math.min(3,os.cpus().length>>3));
const pestana=async br=>{for(let p;p=cola.shift();){const t=Date.now(),[q,i,de]=p.split(' '),m=new Mirador(br,s.url,p);try{await PARTES[q](m,+i,+de)}catch(e){faltaron.push(p+': '+e.message.split('\n')[0])}
  if(m.sinLetra)faltaron.push(p+': sin las letras de Google Fonts, las medidas no valen');if(m.pag){const c=[...new Set(m.pag.consola)].filter(x=>!/favicon|ERR_|sw\.js/.test(x));if(c.length)faltaron.push(p+', consola: '+c.slice(0,2).join(' | ').slice(0,300));await m.pag.cerrar()}console.error(`  ${p}: ${((Date.now()-t)/1000).toFixed(0)} s`)}};
const uno=async()=>{const br=await navegador('');try{await Promise.all(Array.from({length:PEST},()=>pestana(br)))}finally{await br.cerrar()}};
await Promise.all(Array.from({length:Math.min(2,cola.length)},uno));s.cerrar();
/* ---------- resumen: lo mismo en varias pantallas sale una vez ---------- */
const l=Object.values(total),graves=l.filter(o=>o.t[0]!=='~'),leves=l.filter(o=>o.t[0]==='~'),cuenta=o=>Object.values(o.d).reduce((a,x)=>a+x.size,0);
const saca=q=>q.sort((x,y)=>cuenta(y)-cuenta(x)).forEach(o=>{const d=Object.entries(o.d);console.log(`${o.t[0]==='~'?'':'✗ '}${o.t}: ${o.q}${o.e?' «'+o.e+'»':''}${o.x?' ('+o.x+')':''}, hasta ${o.n} · ${cuenta(o)} veces\n     ${d.slice(0,4).map(([p,t])=>p+' ['+[...t].slice(0,5).join(' ')+(t.size>5?' …':'')+']').join('\n     ')}${d.length>4?'\n     y '+(d.length-4)+' pantallas más':''}`)});
saca(graves);if(TODO)saca(leves);if(faltaron.length)console.log('\nSin mirar o con errores:\n  '+[...new Set(faltaron)].join('\n  '));
if(JSONF)fs.writeFileSync(JSONF,JSON.stringify(l.map(o=>({...o,d:Object.fromEntries(Object.entries(o.d).map(([k,v])=>[k,[...v]]))})),null,1));
console.log(`\n${medidas} medidas · ${graves.length} fallos distintos · ${leves.length} avisos leves${TODO?'':' (con --todo se ven)'}`);process.exit(graves.length||faltaron.length?1:0);
