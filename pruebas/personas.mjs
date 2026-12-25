/* Toda la familia y el buscador, sin red:  node pruebas/personas.mjs <carpeta> [juego|paginas|tele] [1920|1366|1280]   (por tamaños, para lanzar dos a la vez)
   juego: entrar desde el móvil, equipo, jugar juntos y taller, a 390×844 y 360×640; el buscador no pierde ni la casilla ni lo escrito.
   paginas: amigo invisible, El soplo, Misión secreta y Cara a cara; enlaces y guardados de cuando eran 16. tele: la sala llena en tres tamaños. */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,src.indexOf('const notas=[]'))+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const dir=process.argv[2],parte=process.argv[3],solo=+process.argv[4]||0,TELES=[[1920,1080],[1366,768],[1280,720]].filter(x=>!solo||x[0]===solo);if(!dir)throw Error('Falta la carpeta');fs.mkdirSync(dir,{recursive:true});
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from("async function conectar(c,tele,oye,vivo){setTimeout(()=>vivo&&vivo(true),50);return{decir(m){(window.dichos=window.dichos||[]).push(m);window.dicho=m},vivo:()=>true,renovar(){},fin(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');"):b;
const b=await navegador();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const tam=(p,w,h,m)=>p.di('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:!!m});
const foto=async(p,n)=>{await pausa(500);if(/-(1920|1366|1280)-/.test(n)){const d=await p.js('document.documentElement.scrollHeight-innerHeight');if(d>1)nota(false,n+': sobran '+d+' px de alto')}const r=await p.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(r.data,'base64'))};
const escribe=(p,t)=>p.di('Input.insertText',{text:t}),tecla=async(p,key,code,text)=>{for(const type of['keyDown','keyUp'])await p.di('Input.dispatchKeyEvent',{type,key,code:key===' '?'Space':key,windowsVirtualKeyCode:code,...(type==='keyDown'&&text?{text}:{})})};
/* los nombres que se ven en la lista de debajo del buscador */
const ven=p=>p.js(`[...document.querySelector('.filtro:not([hidden])').nextElementSibling.children].filter(e=>e.offsetWidth).map(e=>([...e.querySelectorAll('span,b')].map(x=>x.textContent.trim()).find(x=>x&&x!=='+')||'')).join('|')`);
const foco=p=>p.js(`document.querySelector('.filtro:not([hidden]) input').focus();0`),FUE=`!!window.CAS&&window.CAS.isConnected&&document.activeElement===window.CAS`;
const enlace=l=>'#familia='+Buffer.from(l.join(',')).toString('base64').replace(/\+/g,'-').replace(/\//g,'_');
const D16=['Ana','Berto','Carla','Dani','Elsa','Fran','Gema','Hugo','Inés','Jon','Kira','Leo','Mara','Nico','Olga','Pepa'];
/* el buscador, igual en todas las páginas; repinta: lo que llega de la tele mientras se escribe */
async function prueba(p,que,repinta,mas=true){
 const todos=(await ven(p)).split('|').length;await foco(p);await p.js(`window.CAS=document.activeElement;0`);await escribe(p,'GERÁR');
 nota((await ven(p))==='Gerardo|Iaio Gerardo'+(mas?'|Otra persona':''),que+': «GERÁR» deja a los dos Gerardos: '+await ven(p));
 if(repinta){const h=await p.js(`document.querySelector('.filtro').nextElementSibling.innerHTML`);await p.js(repinta+';0');nota(await p.js(`document.querySelector('.filtro').nextElementSibling.innerHTML`)!==h&&await p.js((repinta.includes('.edad')?'CAS.isConnected':FUE)+`&&CAS.value==='GERÁR'`)&&(await ven(p)).startsWith('Gerardo|Iaio Gerardo'),que+': al repintar siguen la misma casilla, el foco y lo escrito')}
 await p.js(`CAS.select();0`);await escribe(p,'nacho');nota((await ven(p)).startsWith('Nacho')&&!/Ignacio/.test(await ven(p)),que+': Nacho no es Ignacio');
 await p.js(`CAS.select();0`);await escribe(p,'zzz');nota((await ven(p))===(mas?'Otra persona':'')&&/No hay nadie/.test(await p.js(`document.querySelector('.filtro:not([hidden]) p').textContent`)),que+': si no hay nadie, lo dice');
 await foto(p,que.replace(/\W+/g,'-')+'-nadie');await tecla(p,'Escape',27);nota((await ven(p)).split('|').length===todos,que+': Escape la vacía y vuelven los '+todos);return todos}
const ancho=(p,t)=>p.js(`document.documentElement.scrollWidth<=innerWidth&&!document.querySelector('#app *:not(svg *)')?.closest('nada')`).then(x=>nota(x,t+': no se sale de ancho'));
try{
if(!parte||parte==='juego'){
 const tele=await b.pagina(),mov=await b.pagina();await tam(tele,1280,720);await tele.ve(s.url+'#tele');await tele.hasta("typeof Juntos!=='undefined'&&G&&!!red&&!!document.querySelector('#qr')");
 await tele.js("S.muted=true;red={vivo:()=>true,decir(m){if(m.t==='e')ULT=m}};window.entra=(i,n)=>oir({t:'hola',id:'0123456789abcd'+(10+i),n,f:'@'+i,ses:'s'+i});window.AH=n=>{for(let i=1;i<=n;i++)entra(i,NOMBRES[i-1])};0");
 const estado=async()=>JSON.stringify(await tele.js("emitir();JSON.stringify(ULT)")),llega=async()=>`(()=>{const m=JSON.parse(${await estado()});m.v=Date.now()+Math.random();ultV=0;oirM(m)})()`;
 for(const[w,h]of[[390,844],[360,640]]){const t=w+'×'+h+' ';
  await tele.js("G=nuevaPartida();AH(3);0");await tam(mov,w,h,true);await mov.ve('about:blank');await mov.ve(s.url+'#ABCD');await mov.hasta("typeof Juntos!=='undefined'&&M&&!!redM");await mov.js('localStorage.clear();0');await mov.js(await llega());
  await foto(mov,w+'-1-quien');await tele.js("entra(5,NOMBRES[4]);0");const r=await llega();
  nota(await prueba(mov,t+'¿Quién eres?',r)===25,t+'están los 24 y «Otra persona»');await ancho(mov,t);
  await escribe(mov,'iaio g');await foto(mov,w+'-2-busca');await tecla(mov,'Enter',13);nota(await mov.js("M.quien==='@18'&&$('nom').value==='Iaio Gerardo'"),t+'con uno solo, Intro lo elige');await foto(mov,w+'-3-soy');
  await mov.js("document.querySelector('[data-m=quien]').click();0");nota(await mov.js("document.querySelector('.filtro input').value===''"),t+'al volver, la casilla está vacía');
  /* un móvil por equipo */
  await tele.js("G=nuevaPartida();G.cfg.eq=1;oir({t:'hola',id:'0123456789abcd99',n:'Reyes',ses:'a'});oir({t:'hola',id:'0123456789abcd98',n:'Renos',ses:'b'});0");
  await mov.js("M.id='0123456789abcd99';M.dentro=true;M.ses='a';M.mio=true;0");await mov.js(await llega());await foto(mov,w+'-4-equipo');
  await tele.js("oir({t:'equipo',id:'0123456789abcd98',n:'Renos',m:[{i:'@1',n:'Uno',f:'@1'}],cp:'@1',listo:0});0");await prueba(mov,t+'Equipo',await llega());
  for(let i=2;i<=14;i++)await mov.js(`document.querySelector('[data-m=pj][data-id="@${i}"]').click();0`);nota(await mov.js("M.eq.m.length===12&&/Caben 12/.test($('mverr').textContent)"),t+'caben 12 por equipo');
  await foco(mov);await escribe(mov,'ares');await mov.js("document.querySelector('[data-m=pj][data-id=\"@2\"]').click();0");await pausa(50);nota(await mov.js("M.eq.m.length===11&&document.querySelector('.filtro input').value===''"),t+'al tocar a alguien se vacía la casilla');
  await mov.js("ACM.nombres();const i=$('pn10');i.value='Undécimo';i.dispatchEvent(new Event('input',{bubbles:true}));0");nota(await mov.js("M.eq.m[10].n==='Undécimo'&&M.eq.m[1].n!=='Undécimo'"),t+'el nombre del undécimo es el suyo');await foto(mov,w+'-5-nombres');
  /* jugar juntos y taller */
  await tele.js("G=nuevaPartida();AH(2);0");await mov.js("M.id='0123456789abcd11';M.ses='s1';M.eq=null;0");await mov.js(await llega());await mov.js("ACM.jabre();0");await tele.js("entra(4,NOMBRES[3]);0");
  await prueba(mov,t+'Juntos',await llega());await foto(mov,w+'-6-juntos');await mov.js("ACM.jcierra();document.querySelector('button[data-m=cara]').click();0");await prueba(mov,t+'Taller','',false).catch(e=>nota(false,t+'taller '+e.message));await foto(mov,w+'-7-taller');
  await mov.js("document.querySelector('[data-k=ropa]').click();0");nota(await mov.js("document.querySelector('#taller .filtro').hidden&&document.querySelectorAll('.tlo button:not([hidden])').length===11"),t+'taller: en los rasgos no hay buscador');await foto(mov,w+'-8-taller-ropa');await mov.js("Taller.cierra();0")}
 /* aforo */
 await tele.js("G=nuevaPartida();AH(24);oir({t:'hola',id:'otro',n:'Zoe',ses:'z'});0");nota(await tele.js('lista().length===24&&new Set(lista().map(p=>p.f)).size===24'),'entran los 24, cada uno con su cara, y nadie más');
 await mov.js("M.id='0123456789abcdff';M.dentro=true;M.mio=false;0");await mov.js(await llega());nota(/Caben 24/.test(await mov.js("document.body.textContent")),'al 25.º se lo dice el móvil');
 nota(!tele.consola.length&&!mov.consola.length,'sin errores en consola '+[...tele.consola,...mov.consola].slice(0,3).join(' | '))}
if(!parte||parte==='tele'){
 const tele=await b.pagina();await tam(tele,1920,1080);await tele.ve(s.url+'#tele');await tele.hasta("typeof Juntos!=='undefined'&&G&&!!red&&!!document.querySelector('#qr')");await tele.js("S.muted=true;confetti=()=>{};window.mesa=(n,eq)=>{G=nuevaPartida();G.cfg.eq=eq;for(let i=1;i<=n;i++){oir({t:'hola',id:'b'+i,n:NOMBRES[i-1],f:'@'+i,ses:'s'+i})}lista().forEach((p,i)=>{p.s=44-i;p.e=eq>1?i%eq:0;p.visto=Date.now()+9e6});$('toast').classList.remove('on')};window.juega=(id,x)=>{G.juego=id;G.hechos=[id];G.ronda=2;G.k=azar(4);G.resp={};G.n=24;G.tot=40;G.hasta=Date.now()+3e4;x&&x()};0");
 const CORTA="(()=>{const o=[];document.querySelectorAll('.silla,.eq button,.fl,.tf,#fichas .fi,.col,.resto span,.jug button,.eqs .gen>div,.bbg button').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+2||r.left<-2||!e.closest('#pand')&&(r.bottom>innerHeight+2||r.top<-2)))o.push(e.className+': '+e.textContent.slice(0,20))});return o.slice(0,6).join(' | ')})()";
 const cerca="juega('cerca',()=>{G.it={q:'¿Cuántos kilómetros hay de Madrid a Lisboa?',a:503,nv:1};G.d={q:G.it.q};lista().forEach((p,k)=>G.resp[p.id]=400+k*37)});fase('jugar')";
 const PAN={sala:"mesa(24,0);pintar()",'sala-2-equipos':"mesa(24,2);pintar()",'sala-4-equipos':"mesa(24,4);pintar()",'sala-un-movil':"G=nuevaPartida();G.cfg.eq=1;[0,1].forEach(k=>{oir({t:'hola',id:'e'+k,n:'Equipo '+k,ses:'q'});G.j['e'+k].visto=Date.now()+9e6;oir({t:'equipo',id:'e'+k,n:'Equipo '+k,m:NOMBRES.slice(k*12,k*12+12).map((n,i)=>({i:'@'+(k*12+i+1),n,f:'@'+(k*12+i+1)})),cp:'',listo:1})});pintar()",
  ruleta:"mesa(24,0);G.fase='ruleta';pintar()",respuestas:"mesa(24,0);"+cerca,resultado:"mesa(24,0);"+cerca+";cerrar();clearTimeout(tPaso);revelar();clearTimeout(tPaso)",
  'bomba-quien':"mesa(24,0);G.juego='bomba';G.ronda=1;ronda();G.d.paso='boom';pintar()",tabla:"mesa(24,0);"+cerca+";cerrar();clearTimeout(tPaso);revelar();clearTimeout(tPaso);irTabla()",'podio-15':"mesa(15,0);G.fin=1;G.paso=3;fase('podio')",podio:"mesa(24,0);G.fin=1;G.paso=3;fase('podio')",
  juntar:"mesa(24,0);pintar();abrirPanel('gente');document.querySelector('[data-j=abre]').click()"};
 for(const[w,h]of TELES){await tam(tele,w,h);for(const[n,x]of Object.entries(PAN)){try{await tele.js(`$('pand')&&$('pand').open&&$('pand').close();${x};$('toast').classList.remove('on');0`)}catch(e){nota(false,n+': '+e.message.slice(0,200));continue}await pausa(700);await foto(tele,`tele-${w}-${n}`);const m=await tele.js(CORTA);nota(!m,`${n} a ${w}: ${m||'cabe'}`)}
  if(w===1280){await prueba(tele,'Tele, juntar',"G.j.b9.n='Otro';panel()",false);await escribe(tele,'iaia ');await tecla(tele,' ',32,' ');nota(await tele.js("G.fase==='sala'"),'escribir un espacio no empieza la partida')}}
 nota(!tele.consola.length,'sin errores en consola '+tele.consola.slice(0,3).join(' | '))}
if(!parte||parte==='paginas'){
 const p=await b.pagina(),abre=async(u,ls={},x)=>{await p.ve('about:blank');await p.ve(s.url+'pruebas/probar.js');await p.hasta("location.pathname.endsWith('probar.js')&&document.readyState==='complete'");await p.js(`localStorage.clear();sessionStorage.clear();for(const[k,v]of Object.entries(${JSON.stringify(ls)}))localStorage.setItem(k,JSON.stringify(v));0`);await p.ve(s.url+u);await p.hasta(x)};
 const F16=Object.assign({fijo:1},...D16.map((n,i)=>({['@'+(i+1)]:n}))),leeF="JSON.stringify(leeFamilia())";
 await tam(p,1280,720);
 /* enlace y guardado de cuando eran 16 */
 for(const[u,x]of[['amigo.html','document.querySelector("#app .hoja")'],['cara.html','document.querySelector(".quienes")'],['mision.html','document.querySelector("#app .hoja")']]){
  await abre(u+enlace(D16),{},x);let f=JSON.parse(await p.js(leeF));nota(f['@1']==='Ana'&&f['@16']==='Pepa'&&f['@17']==='Iaia Mari'&&f['@22']==='Nacho'&&f['@24']==='Blanca',u+': un enlace antiguo de 16 vale, y los ocho nuevos llevan su nombre');
  await abre(u+enlace([...D16,'','','','','','Tito']),{},x);f=JSON.parse(await p.js(leeF));nota(f['@22']==='Tito'&&!f['@17'],u+': uno de 22 manda en todos, con sus huecos')}
 const G16={...F16};delete G16['@3'];await abre('amigo.html',{'calo-familia':G16},'document.querySelector("#app .hoja")');nota(await p.js("vivos().length===23&&!nombre('@3')&&nombre('@19')==='Ignacio'"),'guardado de 16 con un hueco: el hueco sigue y entran los nuevos');
 await abre('amigo.html',{'calo-familia':{...F16,'@7':'Nacho'}},'document.querySelector("#app .hoja")');nota(await p.js("!nombre('@22')&&nombre('@7')==='Nacho'"),'si ya había alguien con ese nombre, no se repite');
 /* amigo invisible */
 const sal=D16.map((_,i)=>'@'+(i+1));await abre('amigo.html',{'calo-familia':F16,'calo-amigo':{sal,va:null}},'document.querySelector(".final")');nota(await p.js("vivos().length===16&&acabado()"),'amigo: una ruleta de 16 ya acabada sigue acabada');await foto(p,'amigo-antigua');
 await abre('amigo.html',{'calo-familia':F16,'calo-amigo':{sal:sal.slice(0,5),va:null}},'document.querySelector("#gira,#yaextra")');nota(await p.js("quedan().length===11"),'amigo: una de 16 a medias sigue con los suyos');
 for(const[w,h]of TELES){await tam(p,w,h);await abre('amigo.html',{},'document.querySelector("#yaextra,#gira")');await p.js("if($('yaextra'))$('yaextra').click();0");await foto(p,`amigo-${w}-ruleta`);
  await p.js("est.sal=IDS.slice(0,21);apunta();pinta();0");await foto(p,`amigo-${w}-lista`);await p.js("est.sal=IDS.slice(0,24);apunta();pinta();0");await foto(p,`amigo-${w}-final`);await p.js("escribe();0");await foto(p,`amigo-${w}-nombres`);
  await p.js("est.sal=[];est.codigo='ABCD';IDS.forEach((q,i)=>{est.sit[q]='d'+i;visto[q]=Date.now()+9e6});est.hechas=IDS.slice(0,20).map((x,i)=>({x,k:i,real:IDS[(i+1)%24],votos:Object.fromEntries(IDS.map((q,j)=>[q,IDS[(i+1+(j%3?1:0))%24]]))}));est.sal=IDS.slice(0,20);est.pant='tabla';pinta();0");await foto(p,`amigo-${w}-tabla`);
  await p.js("est.voto={x:'@21',k:30,fase:'votar',votos:{}};pinta();0");await foto(p,`amigo-${w}-vota`);await p.js("est.voto.fase='quien';pinta();0");await foto(p,`amigo-${w}-autor`);await p.js("est.voto=null;est.pant='sala';pinta();0");await foto(p,`amigo-${w}-sala`)}
 const enM=async(u,x)=>{await abre(u+'#ABCD',{},x)};
 const nom=`Object.fromEntries(NOMBRES.map((n,i)=>['@'+(i+1),n]))`;
 for(const[w,h]of solo&&solo!==1280?[]:[[390,844],[360,640]]){const t=w+'×'+h+' ';await tam(p,w,h,true);
  await enM('amigo.html','document.querySelector(".mov")&&!!red');await p.js(`window.EM=(sit,v)=>oirM({t:'a',v,nom:${nom},sit,fase:'espera',k:0,x:'',ok:{},gas:[],pt:{},reg:[]});EM({},Date.now());0`);nota(await prueba(p,t+'Amigo invisible',"EM({'@2':['zz',1]},Date.now()+1)",false)===24,t+'amigo: los 24');await escribe(p,'estela');await foto(p,w+'-amigo');await tecla(p,'Enter',13);nota(await p.js("coge==='@21'&&dicho.coge==='@21'"),t+'amigo: se entra buscando');
  await enM('mision.html','document.querySelector(".mov")&&!!red');await p.js(`window.EM=(sit,v)=>oirM({t:'a',v,j:1,nom:${nom},sit,fase:'cena',x:'',ver:{},pt:null});EM({},Date.now());0`);nota(await prueba(p,t+'Misión secreta',"EM({'@2':['zz',0,1]},Date.now()+1)",false)===24,t+'misión: los 24');await escribe(p,'estela');await foto(p,w+'-mision');await tecla(p,'Enter',13);nota(await p.js("elige==='@21'"),t+'misión: se entra buscando');
  await enM('clave.html','!!document.querySelector(".papel")&&!!M&&!!M.r');await p.js(`window.EM=(js,v)=>oirM({t:'e',v,fase:'sala',fam:${nom},fuera:[],mando:'',jefes:[null,null],marc:[0,0],juntos:1,falta:'',js,p:null,sec:{}});EM([],Date.now());0`);await p.hasta('document.querySelector(".gente")');nota(await prueba(p,t+'El soplo',"EM([{id:'q',f:'@2',n:'Dos',e:0,on:1}],Date.now()+1)",false)===24,t+'soplo: los 24');await escribe(p,'estela');await foto(p,w+'-soplo');await tecla(p,'Enter',13);nota(await p.js("M.f==='@21'&&M.n==='Estela'"),t+'soplo: se entra buscando')}
 for(const[w,h]of TELES){await tam(p,w,h);await abre('cara.html',{},'document.querySelector(".quienes")');await foto(p,`cara-${w}-quien`);
  if(w===1280){await prueba(p,'Cara a cara',"document.querySelector('.edad').click()",false);await escribe(p,'iaio');await tecla(p,' ',32,' ');await escribe(p,'g');nota((await ven(p))==='Iaio Gerardo'&&await p.js(`document.body.dataset.p==='quien'`),'cara a cara: el espacio se escribe y no empieza el juego');await foto(p,'cara-busca');await p.js("document.querySelector('[data-x=\"@18\"]').click();0");await pausa(50);nota(await p.js(`JSON.parse(localStorage.getItem('calo-cara')).estan.length===23&&document.querySelector('.filtro input').value===''`),'cara a cara: se quita a alguien buscándolo')}
  await p.js("document.querySelector('#nombres').click();0");await foto(p,`cara-${w}-nombres`);
  const est={estan:Array.from({length:24},(_,i)=>'@'+(i+1)),pant:'podio',hist:[{j:'objeto',f:'mitades',eq:[Array.from({length:12},(_,i)=>'@'+(i+1)),Array.from({length:12},(_,i)=>'@'+(i+13))],resto:[],pts:Object.fromEntries(Array.from({length:24},(_,i)=>['@'+(i+1),i%7])),txt:'¡Gana el equipo rojo!',gana:['@1']}]};
  for(const pant of['podio','marca']){await abre('cara.html',{'calo-cara':{...est,pant}},'document.querySelector(".tabla")');await foto(p,`cara-${w}-${pant}`)}
  for(const f of['mitades','todos']){const j=await p.js(`(JuegosCara.find(j=>JSON.stringify(j.formatos).includes('${f}'))||{}).id`);await abre('cara.html',{'calo-cara':{...est,hist:[],pant:'ronda',ronda:{j,f,eq:f==='todos'?[est.estan]:est.hist[0].eq,resto:[],fase:'sorteo',turno:0,ti:0,resta:0,tarj:[]}}},'document.querySelector(".bandos")');await foto(p,`cara-${w}-${f}`)}
  await abre('mision.html',{},'document.querySelector(".msala,.escribe")');await foto(p,`mision-${w}-sala`);await p.js("escribe();0");await foto(p,`mision-${w}-nombres`);
  await p.js("IDS.forEach((q,i)=>est.gente[q]={d:'d'+i,m:[i,i+30],cam:0,est:'',por:'',s:0,niv:'n'});est.orden=[...IDS];est.fase='fin';IDS.forEach((q,i)=>est.ver[q]={r:i%3?'si':'no',por:''});pinta();0");await foto(p,`mision-${w}-fin`);await p.js("est.fase='lista';pinta();0");await foto(p,`mision-${w}-lista`)}
 const raros=p.consola.filter(x=>!x.includes('favicon'));nota(!raros.length,'sin errores en consola '+[...new Set(raros)].slice(0,3).join(' | '))}
}catch(e){nota(false,e.stack)}
await b.cerrar();s.cerrar();console.log(mal?mal+' fallos':'todo bien');process.exit(mal?1:0);
