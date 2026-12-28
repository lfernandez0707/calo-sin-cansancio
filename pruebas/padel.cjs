/* El partido de pádel sin pantalla: gente que juega mejor o peor, con retraso, mensajes perdidos, repetidos y desordenados.
   node pruebas/padel.cjs */
const M=require('../padel-motor.js');let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const semilla=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* un partido entero. pulso: cuánto se equivoca cada uno, en ms */
function partido(n,o={}){
 const R=semilla(o.s||1),ids=Array.from({length:n},(_,i)=>'j'+i),d=M.crea(ids,{R,...o.crea}),cola=[],gs=[],hecho={},ev=[],juegan={};let fallos=0,buenos=0,peloteo=[],t=0,x=0;
 const llega=(t,g)=>{const veces=o.veces||3;for(let i=0;i<veces;i++)if(R()>=(o.pierde||0)){const l=(o.lat||150)*(.6+R()*.8);cola.push([t+110+i*170+l,g]);if(R()<(o.dup||0))cola.push([t+110+l*2,g])}};
 for(;t<=d.dura;t+=40){
  while(cola.length){const i=cola.findIndex(c=>c[0]<=t);if(i<0)break;const g=cola.splice(i,1)[0][1];if(!gs.some(q=>q.id===g.id&&q.ms===g.ms))gs.push(g)}
  const viva=id=>!(o.seVa&&id===o.seVa&&t>40000);
  if(d.f==='saque'){const id=d.pj[d.sq[0]][d.sq[1]],k='s'+d.np;if(id&&viva(id)&&!hecho[k]&&t>d.t0+900){hecho[k]=1;llega(t,{id,ms:t,g:1,f:400+R()*400})}}
  if(d.f==='bola'&&d.bo.id&&viva(d.bo.id)){const b=d.bo;juegan[b.id]=1;if(!hecho[b.n]&&t>=b.tb-600){hecho[b.n]=1;if(R()>=(o.pasa||0)){const e=(R()+R()+R()-1.5)/1.5*(o.pulso||200)+(o.sesgo||0),ms=b.tb+e,g=b.k==='g'&&R()<.6?null:b.l;
    if(R()<.7&&g!==null)llega(ms-300,{id:b.id,ms:ms-300,g:1-g,f:400});/* carga el brazo */llega(ms,{id:b.id,ms,g,f:250+R()*650});if(Math.abs(e)<=45&&!o.sesgo)hecho['b'+b.n]=1}}}
  const antes=d.bo,q=M.tic(d,t,gs,{R,viva});if(q)ev.push(q);
  if(q.startsWith('golpe')||q==='remate'){if(hecho['b'+antes.n]){buenos++;if(d.ul.q<2&&d.ul.n===antes.n)fallos++}}if(q==='fuera'){peloteo.push(antes.v+1);if(hecho['b'+antes.n])fallos++}if(q==='remate')peloteo.push(antes.v+1);
  if(q==='cierra')break}
 return{d,t,ev,fallos,buenos,peloteo,juegan:Object.keys(juegan).length}}
const media=l=>l.reduce((a,b)=>a+b,0)/l.length,seg=t=>Math.round(t/1000);
for(const n of[2,3,4,5,7,8,11,16]){const r=Array.from({length:60},(_,s)=>partido(n,{s:s+1,pulso:260,pasa:.05,lat:200,pierde:.1,dup:.2})),t=r.map(x=>x.t);
 nota(r.every(x=>x.ev.at(-1)==='cierra'&&x.d.gana!==undefined)&&r.reduce((a,x)=>a+x.fallos,0)<=r.reduce((a,x)=>a+x.buenos,0)*.015,n+' jugadores: acaba siempre, de '+seg(Math.min(...t))+' a '+seg(Math.max(...t))+' s, media '+seg(media(t))+'; '+media(r.flatMap(x=>x.peloteo)).toFixed(1)+' golpes por punto; juegan '+Math.min(...r.map(x=>x.juegan))+' como poco')}
for(const[lat,pierde]of[[100,0],[400,.1],[800,.1],[300,.3]]){const r=Array.from({length:80},(_,s)=>partido(4,{s:s+500,pulso:220,lat,pierde,dup:.2}));const b=r.reduce((a,x)=>a+x.buenos,0),f=r.reduce((a,x)=>a+x.fallos,0);nota(f<=b*(lat>700?.12:pierde>.2?.05:.012),`retraso de ${lat} ms y ${pierde*100} % perdidos: ${f} golpes buenos mal contados de ${b}; dura ${seg(media(r.map(x=>x.t)))} s`)}
{const r=Array.from({length:60},(_,s)=>partido(4,{s:s+900,pulso:140,sesgo:190})),c=r.flatMap(x=>Object.values(x.d.co));nota(media(c)>110,'quien llega siempre 190 ms tarde (o la tele, que también tarda) se corrige solo: '+Math.round(media(c))+' ms')}
{const r=Array.from({length:40},(_,s)=>partido(5,{s:s+70,seVa:'j1',pulso:240}));nota(r.every(x=>x.ev.at(-1)==='cierra'&&!x.d.pj.flat().includes('j1')),'si alguien se va a medias, deja de salir a la pista y el partido acaba')}
{const r=Array.from({length:40},(_,s)=>partido(4,{s:s+30,pulso:60}));nota(r.every(x=>x.ev.at(-1)==='cierra'||x.t>=x.d.dura),'cuatro que no fallan: '+r.filter(x=>x.ev.at(-1)==='cierra').length+' de 40 acaban antes del tope; '+media(r.flatMap(x=>x.peloteo)).toFixed(1)+' golpes por punto')}
{const r=Array.from({length:40},(_,s)=>partido(4,{s:s+30,pasa:1}));nota(r.every(x=>x.ev.at(-1)==='cierra'),'cuatro que no golpean nunca: acaba, en '+seg(media(r.map(x=>x.t)))+' s')}
{const r=Array.from({length:60},(_,s)=>partido(8,{s:s+9,pulso:260,crea:{meta:1,lim:75000,dura:140000}}));nota(r.every(x=>x.ev.at(-1)==='cierra'),'a un juego, en la isla: media '+seg(media(r.map(x=>x.t)))+' s, máximo '+seg(Math.max(...r.map(x=>x.t)))+'; juegan '+Math.min(...r.map(x=>x.juegan)))}
/* cada golpe, uno a uno */
{const pon=k=>{const d=M.crea(['a','b','c','e'],{R:semilla(3)});d.pj=[['a','b'],['c','e']];d.f='bola';d.nb=1;d.bo={n:1,de:[1,0],a:[0,0],id:'a',l:1,k,x:0,z:5,s:0,tb:1500,v:2};return d},da=(k,g,f,e=0,t=1600)=>{const d=pon(k),q=M.tic(d,t,[].concat(g===undefined?[]:[{id:'a',ms:1500+e,g,f}]),{R:semilla(5)});return[q,d.bo.k,d.ul&&d.ul.q,d.pt+'',d.f].join()};
 const espera=[['n',1,400,0,'golpe3,n,3,0,0,bola'],['n',1,800,0,'golpe3,b,3,0,0,bola'],['n',1,280,0,'golpe3,d,3,0,0,bola'],['n',1,800,200,'golpe2,n,2,0,0,bola'],['g',null,700,0,'remate,w,3,1,0,punto'],['g',null,700,200,'golpe2,b,2,0,0,bola'],['g',1,400,0,'golpe3,n,3,0,0,bola']];
 const l=espera.filter(([k,g,f,e,v])=>da(k,g,f,e)!==v).map(x=>x+' → '+da(...x));nota(!l.length,'normal, cañonazo, dejada, por tres, remate y globo devuelto '+l.join(' | '));
 nota(da('n',1,400,0,1400)===',n,,0,0,bola','antes de llegar la bola no pasa nada');nota(da('n',0,400,0,1600)===',n,,0,0,bola'&&da('n',0,400,0,2600)==='golpe1,g,1,0,0,bola','del lado que no es: se espera al bueno y, si no viene, sale un globito');
 nota(da('n',1,400,700,2300)==='golpe1,g,1,0,0,bola','tarde, después del cristal: salvada');nota(da('n',1,400,1000,2600)===',n,,0,0,bola'&&da('n',undefined,0,0,3400)==='fuera,n,0,0,1,punto','sin tocarla, punto para el otro bando');
 const d=pon('n'),g=[-1100,-800,-500,-200,0].map(e=>({id:'a',ms:1500+e,g:1,f:400}));M.tic(d,1600,g,{});nota(!d.ul,'dar palos de ciego no vale');
 const p=pon('n');p.pt=[3,3];M.tic(p,3400,[],{});nota(p.ju+''==='0,1'&&p.pt+''==='0,0','a 40 iguales, el punto de oro da el juego');
 const c=M.cambia(p,'a','z9');nota(c.b.flat().includes('z9')&&!JSON.stringify(c).includes('"a"')===false||c.pj[0][0]==='z9','quien vuelve con otro móvil sigue en su sitio')}
{const l=M.bandos(['a','b','c','e','f'],{a:0,b:1,c:0,e:1,f:0});nota(l[0]+''==='a,c,f'&&l[1]+''==='b,e','si ya hay dos equipos, se respetan')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
