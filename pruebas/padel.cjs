/* El partido de pádel sin pantalla: gente que juega mejor o peor, con retraso, mensajes perdidos, repetidos y desordenados.
   node pruebas/padel.cjs */
const M=require('../padel-motor.js');let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const semilla=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* un partido entero. pulso: cuánto se equivoca cada uno, en ms */
function partido(n,o={}){
 const R=semilla(o.s||1),ids=Array.from({length:n},(_,i)=>'j'+i),d=M.crea(ids,{R,...o.crea}),cola=[],gs=[],hecho={},ev=[],juegan={};let fallos=0,buenos=0,peloteo=[],t=0,x=0;
 const llega=(t,g)=>{const veces=o.veces||3;for(let i=0;i<veces;i++)if(R()>=(o.pierde||0)){const l=(o.lat||150)*(.6+R()*.8);cola.push([t+110+i*170+l,g]);if(R()<(o.dup||0))cola.push([t+110+l*2,g])}};
 for(;t<=d.dura;t+=40){
  while(cola.length){const i=cola.findIndex(c=>c[0]<=t);if(i<0)break;const g=cola.splice(i,1)[0][1];if(!gs.some(q=>q.id===g.id&&q.ms===g.ms)){gs.push(g);M.llega(d,g.id,t-g.ms)}}
  const viva=id=>!(o.seVa&&id===o.seVa&&t>40000);
  if(d.f==='saque'){const id=d.pj[d.sq[0]][d.sq[1]],k='s'+d.np;if(id&&viva(id)&&!hecho[k]&&t>d.t0+700){hecho[k]=1;llega(t,{id,ms:t+(R()-.5)*300,f:400+R()*400})}}
  if(d.f==='lista'&&t>2000)ids.forEach(id=>{if(!hecho['l'+id]&&R()<.05){hecho['l'+id]=1;llega(t,{id,ms:t,f:300+R()*500})}});
  if(d.f==='bola'&&d.bo.id&&viva(d.bo.id)){const b=d.bo;juegan[b.id]=1;if(!hecho[b.n]&&t>=b.tb-600){hecho[b.n]=1;if(R()>=(o.pasa||0)){const e=(R()+R()+R()-1.5)/1.5*(o.pulso||200)+(o.sesgo||0),ms=b.tb+e,g=1;
    const f=300+R()*600,gl=(o.globo||[])[d.b[0].includes(b.id)?0:1],p=gl==='siempre'||gl==='apurado'&&(b.lejos||b.df<.75||'bf'.includes(b.k))?40:0;if(R()<.7)llega(ms-300,{id:b.id,ms:ms-300,f:f*.6});/* carga el brazo */llega(ms,{id:b.id,ms,f,p});if(R()<.5)llega(ms+280,{id:b.id,ms:ms+280,f:f*.55});if(Math.abs(e)<=45&&!o.sesgo)hecho['b'+b.n]=1}}}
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
{const r=Array.from({length:60},(_,s)=>partido(8,{s:s+9,pulso:260,crea:{meta:1,lim:75000,dura:150000}}));nota(r.every(x=>x.ev.at(-1)==='cierra'),'a un juego, en la isla: media '+seg(media(r.map(x=>x.t)))+' s, máximo '+seg(Math.max(...r.map(x=>x.t)))+'; juegan '+Math.min(...r.map(x=>x.juegan)))}
/* cada golpe, uno a uno */
{const pon=(k,x={})=>{const d=M.crea(['a','b','c','e'],{R:semilla(3)});d.pj=[['a','b'],['c','e']];d.f='bola';d.nb=1;d.mf={a:500};d.bo={n:1,de:[1,0],a:[0,0],id:'a',l:1,k,x:0,z:5,s:0,tb:1500,v:2,df:1,...x};return d},da=(d,l,t=1950)=>{const q=M.tic(d,t,l.map(([e,f,p])=>({id:'a',ms:1500+e,f,...(p!==undefined?{p}:{})})),{R:semilla(5)});return[q,d.bo.k,d.f].join()};
 const espera=[['n',0,500,'golpe3,n,bola'],['n',0,700,'golpe3,b,bola'],['n',0,280,'golpe3,d,bola'],['n',200,700,'golpe2,b,bola'],['g',0,500,'remate,w,punto'],['g',200,500,'golpe2,b,bola'],['n',-350,500,'golpe1,g,bola']],l=espera.filter(([k,e,f,v])=>da(pon(k),[[e,f]],e<0?2600:2200)!==v).map(x=>x+' → '+da(pon(x[0]),[[x[1],x[2]]],2200));nota(!l.length,'normal, cañonazo, dejada, remate, por tres y globo '+l.join(' | '));
 const x=(e,b=0)=>{const d=pon('n',{a:[b,0],de:[1-b,0]});d.pj=b?[['c','e'],['a','b']]:d.pj;da(d,[[e,500]]);return d.bo.x};nota(x(-220)<-2&&Math.abs(x(0))<1&&x(220)>2&&x(-220,1)>2&&x(220,1)<-2,'pronto va a su izquierda y tarde a su derecha, en los dos campos: '+[x(-220),x(0),x(220),x(-220,1)]);
 nota(da(pon('n'),[[0,500]],1400)===',n,bola','antes de llegar la bola no pasa nada');nota(da(pon('n'),[[-300,400],[10,500]],1600)==='golpe3,n,bola','cargar el brazo antes no estropea el golpe');nota(da(pon('n'),[[700,500]],2300)==='golpe1,g,bola','tarde, después del cristal: salvada');
 nota(da(pon('n'),[],2600)===',n,bola'&&da(pon('n'),[],3400)==='fuera,n,punto','sin tocarla, punto para el otro bando');nota(M.mejor(pon('n'),[-900,-700,-500,-300,-100,0].map(e=>({id:'a',ms:1500+e,f:400})))===null,'dar palos de ciego no vale');
 const t=pon('n');t.ra=[M.TURBO,0];const q=da(t,[[0,500]]);nota(/golpe3,[fci],bola/.test(q)&&t.ra[0]===0,'con el turbo lleno sale una bola especial '+q);
 const w=[300,900].map(m=>{const d=pon('n');d.mf={a:m};da(d,[[0,m*1.3]]);const e=pon('n');e.mf={a:m};da(e,[[0,m]]);return d.bo.k+e.bo.k});nota(w+''==='bn,bn','fuerte es fuerte para esa persona, tenga el brazo que tenga '+w);
 const g=pon('n');g.po=[[0,1].map(s=>[...M.casa(0,s),0]),[[4.2,-6,1500],[2.5,-6.2,0]]];da(g,[[-240,500]]);const h=pon('n');da(h,[[0,500]]);nota(g.bo.df<h.bo.df,'mandarla al hueco se lo pone más difícil: '+[g.bo.df,h.bo.df]);
 const s=M.crea(['a','b','c','e'],{R:semilla(3)});['a','b','c','e'].forEach(i=>M.tic(s,1000,[{id:i,ms:900,f:450}],{}));nota(s.t0===4200&&s.mf.a===450,'cuando todos han probado la pala, empieza');M.tic(s,4300,[],{});const id=s.pj[s.sq[0]][s.sq[1]];M.tic(s,4300+M.ALTO+500,[{id,ms:4300+M.ALTO+20,f:500}],{});nota(s.f==='bola'&&s.bo.k==='b'&&s.tx.a==='¡Saquazo!','sacar con la bola arriba del todo es un saquazo');
 const p=pon('n');p.pt=[3,3];M.tic(p,3400,[],{});nota(p.ju+''==='0,1'&&p.pt+''==='0,0','a 40 iguales, el punto de oro da el juego');
 const c=M.cambia(p,'a','z9');nota(c.pj[0][0]==='z9'&&c.b.flat().includes('z9'),'quien vuelve con otro móvil sigue en su sitio')}
/* el globo no puede ser la jugada de siempre: el bando 0 juega con su manera, y el 1, normal, con el mismo pulso */
{const ve=gl=>{const r=Array.from({length:160},(_,s)=>partido(4,{s:s+3000,pulso:230,pasa:.04,lat:150,globo:[gl]})),g=r.filter(x=>x.d.gana===0).length/r.length;return[g,media(r.map(x=>x.t))]},[n,a,b]=['nunca','siempre','apurado'].map(ve);
 nota(Math.abs(n[0]-.5)<.1&&a[0]<=n[0]-.05&&b[0]>=n[0]-.04&&a[1]<n[1]*1.25,`el partido es justo, el globo a todas horas pierde y, solo cuando hace falta, no: gana el bando 0 ${[n,a,b].map(x=>Math.round(x[0]*100)+' %').join(', ')} (nunca, siempre, apurado); dura ${[n,a,b].map(x=>seg(x[1])+' s').join(', ')}`)}
/* el globo, golpe a golpe */
{const pon=(k,x={})=>{const d=M.crea(['a','b','c','e'],{R:semilla(3)});d.pj=[['a','b'],['c','e']];d.f='bola';d.nb=1;d.mf={a:500};d.bo={n:1,de:[1,0],a:[0,0],id:'a',l:1,k,x:0,z:5,s:0,tb:1500,v:2,df:1,...x};return d},da=(d,e,p,f=500,t=2200)=>{const q=M.tic(d,t,[{id:'a',ms:1500+e,f,p}],{R:semilla(5)});return[q,d.bo.k,d.bo.al?'alto':'corto'].join()};
 const b=pon('n'),q=da(b,0,40);nota(q==='golpe3,g,alto'&&Math.abs(b.bo.z)>=7&&b.tx.a==='¡Globo!','punta arriba y a tiempo: globo alto, al fondo '+q+' z='+b.bo.z);
 nota(da(pon('n'),0,M.GLOBO-9)==='golpe3,n,corto'&&da(pon('n'),0,M.GLOBO-9,700)==='golpe3,b,corto'&&da(pon('n'),0,M.GLOBO-9,280)==='golpe3,d,corto','si la punta apenas sube, sigue siendo normal, cañonazo o dejada');
 nota(da(pon('n'),0,40,700)==='golpe3,g,alto'&&da(pon('n'),0,40,280)==='golpe3,g,alto','fuerte o flojo, con la punta arriba es globo: no se confunde con cañonazo ni dejada');
 nota(da(pon('n'),-350,40,500,2600)==='golpe1,g,corto','globo mal dado: se queda corto');
 nota(da(pon('g'),0,0)==='remate,w,corto'&&da(pon('g',{al:1}),0,0)==='golpe3,n,corto','el corto se remata; el alto, no');
 const h=x=>pon('b',{df:.6,v:8,...x});const z=(e,p)=>da(h(),e,p,500,3000);nota(z(150,0)==='golpe1,g,corto'&&z(150,40)==='golpe2,g,alto'&&z(300,0).startsWith('fuera')&&z(300,40)==='golpe1,g,alto','apurado (lejos y contra un cañonazo), el globo salva lo que si no se escapa o se remata: '+[z(150,0),z(150,40),z(300,0),z(300,40)]);
 const t=pon('n');t.ra=[M.TURBO,0];da(t,0,40);nota(t.bo.k==='g'&&t.ra[0]===M.TURBO&&t.mf.a===500,'el globo no gasta el turbo ni cambia lo fuerte que da esa persona');
 const v=pon('n',{v:6});da(v,0,40);nota(v.bo.v===3&&v.bo.tb-v.bo.s>pon('n').bo.tb,'el globo alto da tiempo: la siguiente llega más tarde y más lenta '+(v.bo.tb-v.bo.s)+' ms')}
{const l=M.bandos(['a','b','c','e','f'],{a:0,b:1,c:0,e:1,f:0});nota(l[0]+''==='a,c,f'&&l[1]+''==='b,e','si ya hay dos equipos, se respetan')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
