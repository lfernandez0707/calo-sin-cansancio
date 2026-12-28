/* La isla en 3D, sin red y con nombres inventados. node pruebas/isla3d.mjs <carpeta> [a|b|m|cambia|escenas]   capturas de cada isla y paso de 3D a dibujo */
import fs from 'fs';import path from 'path';
const src=fs.readFileSync(new URL('./golf.mjs',import.meta.url),'utf8'),i=src.indexOf('import fs'),f=src.indexOf('const saca=');
fs.writeFileSync(new URL('./.isla3d-tmp-'+process.pid+'.mjs',import.meta.url),src.slice(i,f)+String.raw`
const saca=async n=>{const{data}=await pg.di('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(data,'base64'))};fs.mkdirSync(dir,{recursive:true});
const listo=async(ms=1800)=>{await pg.hasta("!!document.querySelector('.is3d canvas')&&!!Isla3D.mundo()",60000);await pausa(ms)};
try{
 await pg.di('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await pg.ve(s.url+'index.html?3d=si#tele');await pg.hasta("typeof G!=='undefined'&&G&&red&&document.querySelector('.sala')");await pg.js(MESA);
 const monta=(dur,pos)=>pg.js("mesa(4,1);G.fase='sala';G.cfg.isla=1;G.cfg.dur='"+dur+"';seguir();Isla.prisa(.001);G.isla.guia=0;G.isla.f.forEach((f,i)=>{f.pos="+JSON.stringify(pos)+"[i];f.ok=[39,79].filter(p=>p<f.pos)});G.isla.num++;Isla.pinta();0");
 const turno="(()=>{const s=G.isla;IslaMotor.ordena(s,{j0:4,j1:3,j2:2,j3:1},Math.random);s.paso='turno';s.num++;Isla.tras();IslaFx.quita();document.querySelectorAll('.timeup').forEach(e=>e.remove())})();0";
 for(const[k,dur,pos]of[['a','larga',[7,15,15,28]],['b','normal',[5,14,22,33]],['m','corta',[4,13,22,34]]])if(filtro.test(k)&&!/cambia|escenas/.test(process.argv[3])){
  await monta(dur,pos);await listo(2500);await saca('isla-'+k+'-lejos');await pg.js(turno);await pausa(2600);await saca('isla-'+k+'-turno');
  const ms=await pg.js("(async()=>{const t=[];let a=await new Promise(requestAnimationFrame);for(let i=0;i<40;i++){const b=await new Promise(requestAnimationFrame);t.push(b-a);a=b}t.sort((x,y)=>x-y);return t[20]})()");console.log('   cuadro, en este PC sin pantalla: '+ms.toFixed(1)+' ms');
  console.log('   '+await pg.js("(()=>{const m=Isla3D.mundo();let d=0,t=0;m.e.traverse(o=>{if(!o.isMesh||!o.visible)return;d++;const g=o.geometry;t+=(g.index?g.index.count:g.attributes.position.count)/3});return d+' mallas, '+Math.round(t/1000)+' mil triángulos, montada en '+Math.round(m.ms)+' ms, sin sitio: '+(m.sinSitio||0)})()"));
  await pg.js("(()=>{const s=G.isla;s.paso='anda';s.anda=[{id:s.orden[0].id,q:2}];s.ef=0;s.num++;Isla.prisa(.05);Isla.avanza()})();0");await pausa(260);await saca('isla-'+k+'-anda');await pg.js('Isla.prisa(.001);0');
  if(k==='m'){await pg.js("(()=>{const s=G.isla;s.f[0].pos=s.n;s.gana=s.f[0].id;s.paso='cima';s.num++;Isla.pinta()})();0");await pausa(2500);await saca('isla-m-cima')}}
 /* la escena de cada casilla, a tres momentos: sale hoja a hoja en esc-<casilla>-<n>.png */
 if(process.argv[3]==='escenas'){await monta('normal',[7,60,60,60]);await pg.js(turno);await listo(2600);const[a,b]=(process.argv[4]||'0/1').split('/').map(Number),l=(await pg.js('Casillas3D.tipos()')).filter((_,i)=>i%b===a);
  for(const t of l){await pg.js("(()=>{const m=Isla3D.mundo(),s=G.isla;window.__d={...m.d,escena:{t:'"+t+"',n:Math.random(),id:s.orden[0].id,i:m.d.fichas.find(f=>f.id===s.orden[0].id).i}};Isla3D.pon(document.querySelector('.is3d'),__d,()=>{})})();0");for(const n of[0,1,2]){await pausa(n?330:380);await saca('esc-'+t+'-'+n)}await pausa(700);nota(await pg.js('!Isla3D.mundo().esc'),'escena de «'+t+'», y se recoge')}}
 if(!process.argv[3]||process.argv[3]==='cambia'){await monta('corta',[4,13,22,34]);await listo(500);
  nota(await pg.js("(()=>{Isla3D.pone(0);Isla.pinta();return!!document.querySelector('.isfon')&&!document.querySelector('.is3d')&&document.querySelectorAll('.isf').length===4})()"),'al apagarla vuelve el dibujo, con sus fichas');
  nota(await pg.js("(()=>{Isla3D.pone(1);Isla.pinta();return!!document.querySelector('.is3d')&&!document.querySelector('.isfon')})()"),'y al encenderla, el 3D');await listo(300);
  await pg.js("document.querySelector('.lienzo3d').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();0");await pausa(900);nota(await pg.js("!!document.querySelector('.isfon')"),'si el 3D se rompe a media partida, sale el dibujo y se sigue')}
 nota(!pg.consola.filter(x=>!/Sin 3D|CONTEXT_LOST|Context Lost/i.test(x)).length,'Sin errores en la consola'+(pg.consola.length?': '+[...new Set(pg.consola)].slice(0,4).join(' | '):''));
}catch(e){nota(false,e.stack);console.log([...new Set(pg.consola)].slice(0,6).join('\n'));await saca('fallo')}
console.log(mal?mal+' FALLOS':'Todo bien');await br.cerrar();s.cerrar();process.exit(mal?1:0);
`);
process.on('exit',()=>{try{fs.unlinkSync(new URL('./.isla3d-tmp-'+process.pid+'.mjs',import.meta.url))}catch(e){}});await import('./.isla3d-tmp-'+process.pid+'.mjs');
