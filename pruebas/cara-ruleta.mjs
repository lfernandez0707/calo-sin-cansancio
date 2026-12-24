/* Los juegos de Cara a cara dentro de la partida, sin móviles: la tele de verdad con jugadores inventados y sin red.
   node pruebas/cara-ruleta.mjs juego [parte] [de cuántas]   (en partes, a la vez: 0 5, 1 5…) los 17 juegos en todos los modos, de 2 a 16 personas: reparto, pasos y turrones
   node pruebas/cara-ruleta.mjs fotos <carpeta>  las pantallas a 1280×720 y 1920×1080, y si algo se sale */
import fs from 'fs';import os from 'os';import path from 'path';import{spawn}from 'child_process';import http from 'http';import zlib from 'zlib';import{fileURLToPath}from 'url';
const pausa=ms=>new Promise(r=>setTimeout(r,ms)),RAIZ=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),src=fs.readFileSync(path.join(RAIZ,'pruebas/ejecutar.mjs'),'utf8');
const a=src.indexOf('async function navegador'),b=src.indexOf('const notas=[]'),que=process.argv[2]||'juego',dir=process.argv[3];
const navegador=new Function('fs','os','path','spawn','pausa','process',src.slice(a,b)+';return navegador')(fs,os,path,spawn,pausa,process);
const servir=new Function('http','fs','path','zlib','RAIZ',src.slice(src.indexOf('const TIPOS='),a).replace("'.png':","'.webp':'image/webp','.png':")+';return servir')(http,fs,path,zlib,RAIZ);
const s=await servir();s.cambia=(p,b)=>p.endsWith('/red.js')?Buffer.from('async function conectar(){return{decir(){},vivo:()=>true,renovar(){}}};const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");'):b;
const br=await navegador(''),pg=await br.pagina();let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const NOM=['Ana','Bartolomé Luis','Concepción Mar','Wenceslao Gómz','Iñaki','Eugenia','Fermín','Maximiliana MM','Úrsula','Julián','Kiko','Leonor','Montserrat','Nicolás','Óscar','Purificación'];
const MESA=`window.mesa=(n,eq,m)=>{limpiar();delete G.cara;G.cfg.eq=eq;G.j={};G.orden=[];const N=${JSON.stringify(NOM)};let u=0;for(let i=0;i<n;i++){const id='j'+i;G.j[id]={id,n:eq===1?'Equipo '+(i+1):N[i],c:COLORES[i%12],f:'@'+(i+1),s:0,e:eq>1?i%eq:0,visto:Date.now()+9e8,ses:'x'};if(eq===1){G.j[id].m=Array.from({length:m[i%m.length]},()=>{const k=u++%16;return{i:'@'+(k+1),n:N[k],f:'@'+(k+1)}});G.j[id].listo=true;G.j[id].cp=G.j[id].m[0].i}G.orden.push(id)}G.cap='j0'};0`;
try{
 await pg.di('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await pg.di('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:que==='juego'?'reduce':''}]});
 await pg.ve(s.url+'index.html#tele');await pg.hasta(`typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')`);await pg.js(MESA);
 if(que==='juego'){
  const r=await pg.js(`(()=>{S.muted=true;const mal=[],cuenta={rondas:0,juegos:{},formatos:{}},falla=t=>{if(mal.length<12)mal.push(t)};let dif=0;
   const modos=[...Array.from({length:15},(_,i)=>[i+2,0]),[4,2],[6,2],[7,3],[9,3],[16,4],[2,1,[1,1]],[2,1,[2,3]],[3,1,[1,2,4]],[4,1,[4]],[8,1,[2]]];
   for(const[n,eq,m]of modos.filter((_,i)=>i%${+(process.argv[4]||1)}===${+(process.argv[3]||0)})){mesa(n,eq,m);const pers=eq===1?lista().flatMap(p=>p.m.map(x=>x.i)):[...G.orden],juegos=JuegosCara.filter(j=>!j.mecha).map(j=>'c_'+j.id).filter(g=>presentes()>=minDe(juego(g)));cuenta.juegos[n+'/'+eq+(m?'/'+m:'')]=juegos.length;const sal={};
    for(const g of juegos)for(let v=0;v<3;v++){const T=n+'/'+eq+' '+g+': ';try{
     G.juego=g;G.ronda=v===2?rondas()-1:v;G.hechos=[g];G.final=false;ronda();const d=G.d;if(G.fase!=='jugar'){falla(T+'no empieza: '+G.fase);continue}
     cuenta.formatos[d.f]=(cuenta.formatos[d.f]||0)+1;const van=d.eq.flat(),todos=[...van,...d.resto.map(x=>x.id)];
     if(new Set(todos).size!==todos.length||todos.length!==pers.length)falla(T+'reparto con repetidos o sin alguien');if(d.eq.length>1&&d.eq[0].length!==d.eq[1].length)falla(T+'equipos desiguales');
     if(eq>1&&['1c1','2c2','3c3'].includes(d.f)&&d.nom[0]!=='Equipo rojo'&&(d.eq.some(e=>new Set(e.map(i=>G.j[i].e)).size>1)||G.j[d.eq[0][0]].e===G.j[d.eq[1][0]].e))falla(T+'mezcla equipos de la partida');
     if(JSON.stringify(d).includes('tarj'))falla(T+'la tarjeta viaja a los móviles');
     let k=0,puls=[];while(G.fase==='jugar'&&k++<60){const t=textoSeguir();puls.push(t);if(!t)break;if(/Parar/.test(t)&&k%2){G.hasta=Date.now()-1;latido()}else seguir();if(document.querySelector('#app section')===null)falla(T+'pantalla vacía')}
     if(G.fase!=='juicio'){falla(T+'no llega a quién gana: '+puls.join(' > '));continue}
     const ops=Cara.salidas(),o=ops[Math.floor(Math.random()*ops.length)],antes=Object.fromEntries(lista().map(p=>[p.id,p.s])),fin=G.final;
     if(v===1){Cara.oye(G.j.j0,{k:G.k,a:o.k})}else{const b=document.querySelector(o.p?'[data-c=u][data-id="'+o.p+'"]':'[data-c="'+o.k+'"]');if(!b){falla(T+'sin botón '+o.k);continue}b.click();if(o.p)document.querySelector('[data-c=uf]').click()}
     if(G.fase!=='reveal'){falla(T+'no se cobra: '+G.fase+' '+o.k);continue}cuenta.rondas++;
     const pts=G.d.pts,mx=Math.max(0,...Object.values(pts))/(fin?2:1);if(mx>5||Object.values(pts).some(x=>x<0||!Number.isInteger(x)))falla(T+'turrones raros '+JSON.stringify(pts));if(Object.keys(pts).some(i=>!G.j[i]))falla(T+'cobra quien no está');
     if(lista().some(p=>p.s-antes[p.id]!==(pts[p.id]||0)))falla(T+'el marcador no cuadra');if(d.f!=='todos')van.forEach(i=>sal[i]=(sal[i]||0)+1);
    }catch(e){falla(T+e.message+' '+(e.stack||'').split('\\n')[1])}}
    if(!eq){const x=pers.map(i=>sal[i]||0),q=Math.max(...x)-Math.min(...x);dif=Math.max(dif,q)}}
   /* pasar y saltar en cada paso */
   mesa(6,0);for(const q of['ronda','juego'])for(let p=0;p<6;p++){G.juego='c_quiensoy';G.ronda=0;G.hechos=['c_quiensoy'];ronda();for(let i=0;i<p;i++)seguir();const h=lista().map(x=>x.s).join();saltar(q);if(G.fase===(q==='juego'?'jugar':'juicio')||lista().map(x=>x.s).join()!==h)falla('saltar '+q+' en el paso '+p+': '+G.fase)}
   G.juego='c_torre';G.ronda=0;ronda();for(let i=0;i<9&&G.fase!=='reveal';i++)pasarYa();if(G.fase!=='reveal'||Object.keys(G.d.pts).length)falla('pasar sin elegir ganador: '+G.fase);
   return{mal,cuenta,dif}})()`);
  nota(!r.mal.length,`${r.cuenta.rondas} rondas de los juegos en todos los modos${r.mal.length?':\n   '+r.mal.join('\n   '):''}`);nota(r.dif<=1,'Con la misma gente, nadie sale más de '+r.dif+' vez más que otra persona');console.log('  juegos que caben (gente/modo): '+JSON.stringify(r.cuenta.juegos)+'\n  formatos: '+JSON.stringify(r.cuenta.formatos));
 }else{
  fs.mkdirSync(dir,{recursive:true});
  const FUERA=`(()=>{const l=[],H=innerHeight,W=innerWidth,f=document.getElementById('fichas'),tope=f&&!f.hidden?f.getBoundingClientRect().top:H;document.querySelectorAll('.hoja :is(button,b,p,h2,h3,li,.cara,.cj,.ans,small)').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.right>W+1||r.left<-1||r.bottom>tope+2||r.top<-1)l.push('fuera '+e.tagName+' «'+e.textContent.slice(0,25)+'»')});
   const c=document.querySelector('.centro>.card');if(c){const R=c.getBoundingClientRect(),h=document.querySelector('.centro').getBoundingClientRect();if(R.height>h.height+2)l.push('la tarjeta no cabe '+R.height+'>'+h.height);[...c.children].forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom>R.bottom+2)l.push('se sale de la tarjeta '+e.className)})}
   document.querySelectorAll('.crb h3,.crb figure b,.cro b,.cru b').forEach(e=>{if(e.scrollWidth>e.clientWidth+3)l.push('se corta «'+e.textContent+'»')});const z=document.querySelector('.centro');if(z&&+z.style.getPropertyValue('--z')<.5)l.push('muy pequeño: '+z.style.getPropertyValue('--z'));return[...new Set(l)]})()`;
  const foto=async(n,prep)=>{for(const w of[1280,1920]){await pg.di('Emulation.setDeviceMetricsOverride',{width:w,height:w*9/16,deviceScaleFactor:1,mobile:false});await pg.js(prep+';pintar();0');await pausa(900);const l=await pg.js(FUERA);nota(!l.length,`${n} a ${w}: ${l.length?l.slice(0,5).join(' | '):'cabe'}`);const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,'r-'+n+'-'+w+'.png'),Buffer.from(data,'base64'))}};
  const pone=(n,g,f,pasos,mas='')=>`S.muted=true;mesa(${n},0);G.juego='${g}';G.hechos=['time','${g}'];G.ronda=0;for(let i=0;i<300;i++){G.ronda=0;ronda();if(G.d.f==='${f}')break}for(let i=0;i<${pasos}&&G.fase==='jugar';i++)seguir();${mas}`;
  await foto('ruleta',`S.muted=true;mesa(16,0);G.cfg.juegos=JUEGOS.map(j=>j.id);G.juego='';G.hechos=[];G.fase='ruleta'`);
  await foto('cartel',`mesa(16,0);G.juego='c_suena';G.fase='cartel'`);await foto('equipos',pone(16,'c_suena','1c1',0));await foto('equipos8',pone(16,'c_cancion','mitades',0));await foto('todos',pone(16,'c_sinreir','todos',0));
  await foto('tapada',pone(10,'c_labios','3c3',1));await foto('reloj',pone(10,'c_cinco','3c3',2));await foto('reloj8',pone(16,'c_cancion','mitades',2));await foto('gana',pone(10,'c_objeto','3c3',99));await foto('gana-robar',pone(4,'c_robar','1c1',99));await foto('gana-todos',pone(16,'c_sinreir','todos',99));
  await foto('cobro',pone(16,'c_anuncio','2c2',99,"Cara.acaba('g0')"));await foto('cobro-todos',pone(16,'c_sinreir','todos',99,"Cara.acaba('u',[G.d.eq[0][0]])"));
  await foto('eq',`mesa(9,3);G.juego='c_quiensoy';G.ronda=0;ronda()`);await foto('uno',`mesa(3,1,[3,4,3]);G.juego='c_mentiroso';G.ronda=0;ronda()`);
  await foto('panel',`mesa(8,0);G.juego='';G.fase='sala';pintar();if(!document.querySelector('dialog[open]'))abrirPanel('ajustes')`);
 }
 nota(!pg.consola.length,'Sin errores en la consola'+(pg.consola.length?': '+pg.consola.slice(0,3).join(' | '):''));
}catch(e){nota(false,e.message)}
await br.cerrar();s.cerrar();console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
