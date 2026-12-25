/* Los textos de las animaciones de la isla, el desempate y los sellos: enteros dentro de la pantalla y de su recuadro en todos los fotogramas, con nombres largos.
   node pruebas/isla-textos.mjs [carpeta] [1920x1080 …]   con carpeta, capturas de cada una en su peor momento */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),lee=f=>fs.readFileSync(path.join(RAIZ,'pruebas',f),'utf8'),src=lee('ejecutar.mjs'),isla=lee('isla.mjs');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),dir=process.argv[2]&&!/^\d+x\d+$/.test(process.argv[2])?process.argv[2]:'',TALLAS=process.argv.slice(2).filter(x=>/^\d+x\d+$/.test(x));
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
/* la mesa y el empujón son los de isla.mjs */
const NOM=JSON.parse(/const NOM=(\[.*?\]);/.exec(isla)[1].replace(/'/g,'"')),MESA=new Function('NOM',isla.slice(isla.indexOf('const MESA=`'),isla.indexOf('const abre='))+';return MESA')(NOM);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo(true),50);return{decir(m){window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const talla=(w,h)=>pg.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
const foto=async n=>{const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))};
const abre=async()=>{await pg.ve('about:blank');await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala,.isla')`);await pg.js(MESA)};
/* mide cada texto en cada fotograma: para las animaciones y las adelanta de 80 en 80 ms */
const MIDE=`const PASO=80;window.mide=(raiz,T,entra=[])=>{const mal={},W=innerWidth,H=innerHeight,op=e=>{let o=1;for(;e&&e!==document.documentElement;e=e.parentElement){const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none')return 0;o*=+c.opacity}return o};
  const R=[...document.querySelectorAll(raiz)],an=document.getAnimations().filter(a=>a.effect&&a.effect.target&&R.some(r=>r.contains(a.effect.target)||a.effect.target.contains(r)));an.forEach(a=>a.pause());
  const tx=[];R.forEach(r=>{const w=document.createTreeWalker(r,4);while(w.nextNode())if(w.currentNode.textContent.trim()&&!w.currentNode.parentElement.closest('.fxca,svg.isd'))tx.push(w.currentNode)});let peor=0,cuando=0;
  for(let t=0;t<=T;t+=PASO){an.forEach(a=>{try{a.currentTime=t}catch(e){}});
   for(const n of tx){const p=n.parentElement;if(p.closest('.fxc')&&!p.closest('.ele'))continue;const g=document.createRange();g.selectNodeContents(n);const l=[...g.getClientRects()];if(!l.length)continue;const b={l:Math.min(...l.map(r=>r.left)),r:Math.max(...l.map(r=>r.right)),t:Math.min(...l.map(r=>r.top)),b:Math.max(...l.map(r=>r.bottom))},cs=getComputedStyle(p),fs=parseFloat(cs.fontSize),k=(b.b-b.t)/l.length?Math.min(2,(l[0].height)/(p.getClientRects()[0]||l[0]).height||1):1,tr=parseFloat(cs.webkitTextStrokeWidth)/2||0;b.l-=tr;b.r+=tr;
     /* el alto de la caja lleva hueco de sobra: cuenta la letra */const hu=Math.max(0,((b.b-b.t)/l.length-fs*1)/2);b.t+=hu;b.b-=hu;
     const entrando=entra.some(q=>p.closest(q)),cajas=[[{left:0,top:0,right:W,bottom:H},'la ventana']];const m=p.closest('.ismar');if(m)cajas.push([m.getBoundingClientRect(),'el tablero']);const c=p.closest('.iscar,.rtti,.rtec b,.fxma b,.fxpi,button,figure b,.fxla');if(c&&c!==p||c&&c.matches('.fxma b,.rtec b,figure b'))cajas.push([c.getBoundingClientRect(),'su recuadro']);
     if(op(p)<.15)continue;
     for(const[r,q]of cajas){const x=Math.max(r.left-b.l,b.r-r.right,r.top-b.t,b.b-r.bottom);if(x>1.5){const ancho=(b.r-b.l)>(r.right-r.left)+1;if(entrando&&q!=='su recuadro'&&!ancho)continue;const key=n.textContent.trim().slice(0,34)+' > '+q;const y=mal[key]||(mal[key]={x:0,d:t,h:t});y.h=t;if(x>y.x){y.x=Math.round(x);y.t=t}if(x>peor){peor=x;cuando=t}}}}}
  an.forEach(a=>{try{a.currentTime=cuando||Math.min(T,1500)}catch(e){}});return Object.entries(mal).map(([k,v])=>k+' '+v.x+'px a los '+v.t+' ('+v.d+'-'+v.h+')')};0`;
const L=['Wenceslao Gómz','Maximiliana MM','MMMMMMMMMMMMMM','Concepción Mar'];
for(const t of TALLAS.length?TALLAS:['1920x1080','1536x864','1366x768','1280x720']){try{
 const[w,h]=t.split('x').map(Number);await talla(w,h);await abre();await pg.js(MIDE);const peores=[];
 await pg.js(`mesa(4,0);${JSON.stringify(L)}.forEach((n,i)=>G.j['j'+i].n=n);G.cfg.dur='larga';seguir();G.isla.guia=0;Isla.prisa(.0001);IslaFx.quita();G.isla.f.forEach((f,i)=>f.pos=[17,9,4,26][i]);G.isla.orden=G.isla.f.map(f=>({id:f.id,dados:[6,'123456']}));G.isla.i=0;G.isla.num++;Isla.pinta();
  window.X=i=>({...Isla.quien(G.isla.f[i].id),id:G.isla.f[i].id,cara:'<span class="isro" style="--c:'+Isla.quien(G.isla.f[i].id).c+'">'+caraSVG('@'+(i+1),'#a00')+'</span>'});
  window.EN=h=>{IslaFx.quita();const c=$('iscar');c.className='';c.k='';c.innerHTML=h;IslaFx.ajusta(c)};window.ST=(p,x)=>{IslaFx.quita();const s=G.isla;Object.assign(s,{c:null,ctl:null,preg:null,tres:null},x,{paso:p});s.num++;Isla.pinta()};0`);await pg.js('document.fonts.ready.then(()=>1)');await pausa(300);
 const ve=async(n,pon,raiz,T,entra)=>{await pg.js(`document.querySelectorAll('.timeup,#iris').forEach(e=>e.remove());(()=>{${pon}})();0`);await pausa(40);const l=await pg.js(`mide(${JSON.stringify(raiz)},${T},${JSON.stringify(entra||[])})`);if(l.length){peores.push(n);console.log('  '+t+' '+n+': '+l.join(' | '))}if(dir&&(l.length||w===1366))await foto('t-'+n+'-'+w)};
 await ve('turno',`ST('turno',{tir:{id:'j2',n:'MMMMMMMMMMMMMM'},i:2})||(IslaFx.turno({...X(2),gente:['@1','@2','@3'].map(f=>caraSVG(f,'#a00')),tira:'Maximiliana MM',dados:IslaFx.plano(6)+IslaFx.plano('123456',undefined,'oro')}))`,'#isfx',3000,['.fxtu1']);
 await ve('rueda',`ST('rueda',{dados:[6,'123456'],sale:[6,6],ds:[6]})`,'#iscar',2600);
 await ve('dobles',`ST('dobles',{dados:[6,'123456'],sale:[6,6],dob:6})`,'#iscar',2600);
 for(const k of['muralla','bola','cima'])for(const[p,x]of[['turno','pide:9'],['rueda','pide:9,dados:IslaFx.cubo(6,6)+IslaFx.cubo(6,"123456","oro",1)+\'<b class="tot fxt">12</b>\''],['dobles','pide:9,dados:Retos.dobles({sale:[6,6],dados:[6,"123456"],dob:6,f:[]},()=>"")'],['control','ok:1,tot:18,pide:9'],['control','ok:0,tot:3,pide:9,cuesta:4']])await ve('control-'+k+'-'+p+(x[3]==='1'&&p==='control'?'-si':''),`EN(Retos.control('${p}','${k}',{yo:X(0),con:[X(1),X(2),X(3)],...{${x}}}))`,'#iscar',3500);
 await ve('pozo',`EN(Retos.pozo(X(2)))`,'#iscar',2600);await ve('echa',`EN(Retos.echa())`,'#iscar',800);
 for(const i of[1,2,3])await ve('rifa-'+i,`EN(Retos.rifa(X(2===${i}?0:2),[0,1,2,3].filter(k=>k!==(2===${i}?0:2)).map(X),X(${i}).id));Retos.gira([X(${i})],X(${i}).id,9999)`,'#iscar',1000);
 await ve('cambio',`ST('cambio',{i:2,c:{t:'cambio',con:G.isla.f[0].id}})`,'#iscar',800);
 for(const[c,x]of[['duelo','con:G.isla.f[2].id,nueva:1'],['cambio','con:G.isla.f[2].id,nueva:1'],['contra','nueva:1'],['reto','nueva:1'],['pozo','nueva:1'],['cvoro','nueva:1'],['cvsaco','nueva:1'],['cvgru','nueva:1'],['sorpresa','k:"brindis",nueva:1'],['control','k:"muralla",nueva:1'],['control','k:"cima",nueva:1']])await ve('casilla-'+c,`ST('casilla',{i:0,c:{t:'${c}',${x}}})`,'#iscar',1200);
 await ve('premio',`ST('premio',{i:2,c:{t:'duelo',con:G.isla.f[0].id,gana:G.isla.f[2].id,ap:{[G.isla.f[1].id]:G.isla.f[2].id,[G.isla.f[3].id]:G.isla.f[2].id}},pre:{id:'j2',n:'MMMMMMMMMMMMMM'}})`,'#iscar',800);
 await ve('contrafin',`ST('contrafin',{i:2,c:{t:'contra',ella:1}})`,'#iscar',800);await ve('orden',`ST('orden',{})`,'#iscar',2000);
 await ve('elige',`ST('mapa',{tres:{id:G.isla.f[2].id,ops:['crono','time','quien']}})`,'#iscar',1200);
 await ve('cima',`ST('cima',{gana:G.isla.f[2].id});IslaFx.quita()`,'#iscar',800);
 await ve('duelo',`ST('mapa',{});IslaFx.duelo(X(0),X(2),[X(1),X(3)])`,'#isfx',2300,['.fxla']);
 for(const j of['cerca','crono','quien','linea','letras'])await ve('sorteo-'+j,`IslaFx.sorteo(Isla.juegos(),juego('${j}'),'El minijuego de la ronda')`,'#isfx',6900,['.fxrod']);
 await ve('sorteo-duelo',`IslaFx.sorteo(JUEGOS.slice(0,18),JUEGOS.filter(j=>Cara.es(j.id)).sort((a,b)=>b.name.length-a.name.length)[0],'Wenceslao Gómz contra MMMMMMMMMMMMMM',true)`,'#isfx',4300,['.fxrod']);
 for(const z of['El pueblo de turrón','El bosque nevado','El mercadillo','La montaña'])await ve('zona-'+z.length,`IslaFx.zona('${z}','luces')`,'#isfx',1500,['.fxma']);
 for(const z of['La montaña','La feria'])await ve('barco-'+z.length,`IslaFx.barco(X(2),'${z}',true,null,'m')`,'#isfx',3000,['.fxma']);
 for(const n of[1,2,6,12])await ve('victoria-'+n,`IslaFx.victoria({...X(2),gente:Array.from({length:${n}},(_,i)=>[X(i%4).cara,${JSON.stringify(L)}[i%4]])},(x,y)=>[x*8,y*6])`,'#isfx',6400);
 for(const z of['¡Todos a la isla!','¡Últimos 5 segundos!','¡Turrones dobles!','¡Maletín de oro!','¡Desempate!','¡Adjudicado!','¡A por el rosco!','¡Conseguido!','¡Último intento!','¡A votar!','¡A suertes!','¡Pillados!','¡Tiempo!','¡BUM!','¡Pillado!','¡Última!'])await ve('sello-'+z.length,`sello('${z}');`,'.timeup',1400);
 for(const n of[2,4]){await ve('empate-'+n,`ST('mapa',{});Desempate.lanza(lista().slice(0,${n}).map(p=>p.id),{titulo:'¡Empate en el minijuego!'})`,'#desd',600);await pausa(1000);await ve('empate-tira-'+n,'','#desd',2400);await pg.hasta(`!document.querySelector('#desd')||/Decidido/.test(document.querySelector('#desd').textContent)`,14000);if(await pg.js(`!!document.querySelector('#desd')`))await ve('empate-fin-'+n,'','#desd',800);await pg.js('Desempate.salta();0')}
 nota(!peores.length,t+(peores.length?'\n   '+peores.join('\n   '):': todos los textos, enteros en todos los fotogramas'))}catch(e){nota(false,t+' se para: '+(e.stack||e).toString().slice(0,500))}}
nota(!pg.consola.length,'sin errores en la consola '+[...new Set(pg.consola)].slice(0,3).join(' | '));
await br.cerrar();s.cerrar();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
