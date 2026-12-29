/* ¡Visto y no visto!, sin pantalla: el guion (dura lo que tiene que durar, sin repetir, lo mismo da lo mismo), el registro (trozos, repetidos, basura) y,
   sobre todo, que cada gesto cumpla su prueba y ninguna otra: un móvil inventado, con su física, hace cada gesto delante de cada prueba, a 60 y 100 Hz,
   con ruido, con el signo del iPhone y del Android y desde varias posturas de salida. Lo mismo con el dedo.
   node pruebas/micro.cjs [matriz|dedo|guion|registro|robots|cadena]; para mirar un caso con el dedo, node pruebas/micro.cjs dbgd <prueba> <gesto> */
const P=require('../micro.js'),GR=Math.PI/180,solo=process.argv[2]||'';let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const por=(A,B)=>A.map((f,i)=>f.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),tras=(R,v)=>[0,1,2].map(j=>R[0][j]*v[0]+R[1][j]*v[1]+R[2][j]*v[2]),ap=(R,v)=>[0,1,2].map(i=>R[i][0]*v[0]+R[i][1]*v[1]+R[i][2]*v[2]);
const eje=(u,a)=>{const l=Math.hypot(...u),[x,y,z]=u.map(q=>q/l),c=Math.cos(a),s=Math.sin(a),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
const T_=R=>R[0].map((_,j)=>R.map(f=>f[j]));
/* R lleva del móvil al mundo (x a la derecha, y hacia la tele, z arriba). Posturas de salida y de llegada */
const RX=d=>eje([1,0,0],d*GR),RY=d=>eje([0,1,0],d*GR),RZ=d=>eje([0,0,1],d*GR);
const SALIDA={'en la mano a 45':RX(45),'mirándolo':RX(62),'casi tumbado':RX(14),'muy de pie':RX(74),'apaisado a 45':por(RX(45),RZ(90))};
/* el teléfono, en la oreja de verdad: se gira hacia el lado (sobre la vertical) y queda inclinado hacia la boca; de canto, como un martillo */
const META={plano:RX(0),boca:RY(180),reves:RX(-90),tel:por(RZ(70),por(RX(88),RZ(40))),teli:por(RZ(-70),por(RX(88),RZ(-40))),foto:por(RX(88),RZ(90)),canto:RY(-90)};
let semilla=77;const azar=()=>((semilla=Math.imul(semilla^semilla>>>15,1|semilla))^semilla>>>7)>>>0,ruido=n=>(azar()/2**32-.5)*2*n;
/* del giro relativo Q (en ejes del móvil) a eje y ángulo */
function ejeDe(Q){const c=Math.max(-1,Math.min(1,(Q[0][0]+Q[1][1]+Q[2][2]-1)/2)),a=Math.acos(c);if(a<1e-6)return[[1,0,0],0];let v=[Q[2][1]-Q[1][2],Q[0][2]-Q[2][0],Q[1][0]-Q[0][1]];const l=Math.hypot(...v);if(l<1e-6){/* media vuelta */const d=[Q[0][0],Q[1][1],Q[2][2]].map(x=>Math.sqrt(Math.max(0,(x+1)/2)));v=d;if(Q[0][1]<0)v[1]=-v[1];if(Q[0][2]<0)v[2]=-v[2];return[v,a]}return[v.map(x=>x/l),a]}
/* un móvil: R, y los pasos del gesto. paso(t) devuelve el giro en ejes del móvil (grados por segundo) y la aceleración en el mundo */
function movil(R0){return{R:R0.map(f=>f.slice()),va:null}}
/* ir a una postura en ms milisegundos, a velocidad constante y con un temblor de mano */
const hacia=(mv,meta,t0,ms)=>{let w=null;return t=>{if(t<t0||t>t0+ms)return null;if(!w){const[v,a]=ejeDe(por(T_(mv.R),meta));w=v.map(x=>x*a/GR/(ms/1000))}return w}};
/* un gesto es una lista de trozos: cada uno, f(t)→{w (ejes del móvil), a (mundo)} o null. tr: la mano tiembla */
function corre(gesto,{salida,hz=60,ios=0,p,cierra=true,mano=1,ctl}){
 const mv=movil(SALIDA[salida]),s=P.nace(p),paso=1000/hz,trozos=gesto(mv,p,s);let lt=0;
 for(let t=0;t<p.c+40;t+=paso){let w=[0,0,0],a=[0,0,0];for(const f of trozos){const r=f(t,s,mv);if(!r)continue;if(r.w)w=w.map((x,i)=>x+r.w[i]);if(r.a)a=a.map((x,i)=>x+r.a[i]);if(r.wp)w=w.map((x,i)=>x+r.wp[i])}
  if(mano){w=w.map((x,i)=>x+8*Math.sin(t/(150+i*37))+ruido(3));a=a.map((x,i)=>x+.25*Math.sin(t/(120+i*29)))}
  const l=Math.hypot(...w);if(l)mv.R=por(mv.R,eje(w,l*GR*paso/1000));const up=tras(mv.R,[0,0,1]),al=tras(mv.R,a).map(x=>(x+ruido(.3))*(ios?-1:1));
  P.mide(p,s,{t,g:w.map(x=>x+ruido(3)),up,a:al});P.pasa(p,s,t)}
 return cierra?P.cierra(p,s):s}
/* la prueba de cada tipo, con los tiempos de un nivel intermedio */
const prueba=(id,d=3200)=>{const o=0,v=1000,c=v+d,p={i:0,id,n:1,o,a:P.U.ESCUCHA,v,c};if(id==='martillo'){const e=Math.round((d-650)/4);p.b=[0,1,2,3].map(k=>v+350+k*e);p.ve=Math.round(e*P.U.COMPAS)}if(id==='mosca'){p.tl=v+900;p.tv=Math.min(c,p.tl+P.U.MOSCA)}if(id==='bandeja'){p.w=1.9;p.tc=v+1600;p.td=c-p.tc>1400?p.tc+800:c+1}return p};
const sen=(t,a,b,p)=>t<a||t>b?0:p*Math.sin((t-a)/(b-a)*Math.PI);
/* golpe: la punta del móvil baja deprisa y se para. Primero hay que llevarla arriba (eso no cuenta) */
const golpe=(mv,t0)=>{let ax=null,l=1;return t=>{if(t<t0-300||t>t0+200)return null;if(!ax){const up=tras(mv.R,[0,0,1]);ax=[up[2],0,-up[0]];l=Math.hypot(ax[0],ax[2])||1}const k=t<t0-60?sen(t,t0-300,t0-60,390):sen(t,t0-60,t0+140,-470);return{w:[ax[0]/l*k,0,ax[2]/l*k],a:[0,0,t>t0+60&&t<t0+120?-20:0]}}};
/* el gesto de cada prueba, hecho como lo haría alguien en el sofá. Empieza a moverse 450 ms después de salir la orden */
const R0=450;
const GESTOS={
 nada:()=>[],
 agita:()=>[t=>t<R0||t>R0+2000?null:{a:[0,22*Math.sin(t/1000*2*Math.PI*5),6*Math.sin(t/1000*2*Math.PI*5+1)],w:[40*Math.sin(t/31),30*Math.sin(t/23),20*Math.sin(t/41)]}],
 tortilla:mv=>[hacia2(mv,META.plano,R0,350),t=>{const a=R0+450;if(t<a||t>a+700)return null;return{w:[t<a+350?520:-520,0,0],a:[0,0,sen(t,a,a+120,14)]}}],
 bocaabajo:mv=>[hacia2(mv,META.boca,R0,700)],
 salero:mv=>[hacia2(mv,META.reves,R0,650)],
 telefono:mv=>[hacia2(mv,META.tel,R0,600),t=>t>R0+600?{w:[12*Math.sin(t/200),10*Math.sin(t/170),0]}:{a:[0,-3*sen(t,R0,R0+600,1),7*sen(t,R0,R0+300,1)-7*sen(t,R0+300,R0+600,1)]}],
 foto:mv=>[hacia2(mv,META.foto,R0,700),t=>t<R0+500?{a:[0,4*sen(t,R0,R0+500,1),7*sen(t,R0,R0+250,1)-7*sen(t,R0+250,R0+500,1)]}:null],
 caja:()=>[t=>t>=R0&&t<R0+700?{w:[0,0,130]}:t>=R0+900&&t<R0+1600?{w:[0,0,-130]}:null],
 /* la bandeja con los ojos puestos en la bola: inclina al contrario de adonde va, como lo haría quien juega bien */
 bandeja:mv=>[(t,s)=>{if(t<R0)return null;const up=tras(mv.R,[0,0,1]),tl=-up[0],obj=Math.max(-.45,Math.min(.45,-(.9*s.x+.55*s.v)-(s.w&&t>=s.v0?(t<s.tc||t>=s.td?1:-1)*s.w*(1+.35*Math.sin((t-s.v0)/650*Math.PI*2))/(P.U.BANDEJA*9.8/4):0)));/* inclina a los lados: tumbado, sobre el largo del móvil; de pie, sobre la pantalla */const e=(obj-tl)*700/Math.max(.4,up[1]*up[1]+up[2]*up[2]),cl=x=>Math.max(-160,Math.min(160,x));return{w:[0,cl(e*up[2]),cl(-e*up[1])]}}],
 martillo:(mv,p)=>(p.b||[1350,1950,2550,3150]).map(b=>golpe(mv,b-20)),
 mosca:(mv,p)=>[golpe(mv,(p.tl||1900)+260)],
 cava:()=>[t=>t<R0||t>R0+2600?null:{a:[0,22*Math.sin(t/1000*2*Math.PI*5),6*Math.sin(t/1000*2*Math.PI*5+1)],w:[40*Math.sin(t/31),30*Math.sin(t/23),20*Math.sin(t/41)]}],
 /* lo que no es ninguna orden: agitar sin parar, el móvil sobre la mesa y la mano que se mueve sin querer */
 'agita siempre':()=>[t=>({a:[0,22*Math.sin(t/1000*2*Math.PI*4.5),8*Math.sin(t/1000*2*Math.PI*4.5+1)],w:[60*Math.sin(t/31),50*Math.sin(t/23),40*Math.sin(t/41)]})],
 /* otras maneras de hacer lo mismo, que en casa saldrán seguro */
 'telefono izquierda':mv=>[hacia2(mv,META.teli,R0,700)],
 'martillo de canto':(mv,p)=>[hacia2(mv,META.canto,R0-100,450),...(p.b||[1350,1950,2550,3150]).map(b=>golpe(mv,b-20))],
 'caja como llave':()=>[t=>t>=R0&&t<R0+700?{w:[0,130,0]}:t>=R0+900&&t<R0+1600?{w:[0,-130,0]}:null],
 'bandeja tumbada':mv=>[hacia2(mv,META.plano,R0-150,300),...GESTOS.bandeja(mv)],
 'salero despacio':mv=>[hacia2(mv,META.reves,R0-150,1500)],
 'boca abajo despacio':mv=>[hacia2(mv,META.boca,R0-150,1700)],
 'mano nerviosa':()=>[t=>({w:[45*Math.sin(t/260),35*Math.sin(t/190),40*Math.sin(t/330)],a:[2*Math.sin(t/120),2*Math.sin(t/90),3*Math.sin(t/100)]})]};
function hacia2(mv,meta,t0,ms){let w=null;return t=>{if(t<t0||t>t0+ms)return null;if(!w){const[v,a]=ejeDe(por(T_(mv.R),meta));w=v.map(x=>x*a/GR/(ms/1000))}return{w}}}
GESTOS.sopa=mv=>[hacia2(mv,META.plano,R0,500)];
/* lo que se permite: el cava empieza agitando, y el móvil tumbado y quieto es, de verdad, la sopa */
const VALE={agita:['cava','agita siempre'],cava:['agita'],telefono:['telefono izquierda'],martillo:['martillo de canto'],caja:['caja como llave'],bandeja:['bandeja tumbada'],salero:['salero despacio'],bocaabajo:['boca abajo despacio']},SALIDAS_TUMBADAS=['casi tumbado'];
if(!solo||solo==='matriz'){
 const tipos=Object.keys(P.TIPOS),filas=Object.keys(GESTOS);let n=0;const q=[];
 for(const d of[2400,3200,3600])for(const salida in SALIDA)for(const hz of[60,100])for(const ios of[0,1])for(const g of filas)for(const id of tipos){if(d!==3200&&(hz===100||ios))continue;
  /* desde el apaisado, la foto ya está hecha; desde casi tumbado, la sopa */
  const p=prueba(id,id==='cava'?6200:d),r=corre(GESTOS[g],{salida,hz,ios,p}),debe=g===id||(VALE[id]||[]).includes(g),/* el martillo de canto, entre golpe y golpe, es el móvil apaisado y quieto: la foto de verdad */puede=id==='foto'&&g==='martillo de canto'||id==='sopa'&&g==='nada'&&SALIDAS_TUMBADAS.includes(salida)||id==='foto'&&g==='nada'&&salida==='apaisado a 45'||id==='agita'&&g==='cava';n++;
  if(debe&&!r[1]&&!(id==='agita'&&g==='agita siempre'))q.push(`${g} no cumple ${id} (${salida}, ${hz} Hz${ios?', iPhone':''}, ${d} ms)`);
  if(!debe&&!puede&&r[1])q.push(`${g} cumple ${id} sin querer (${salida}, ${hz} Hz${ios?', iPhone':''}, ${d} ms)`)}
 const u=[...new Set(q)];nota(!u.length,`matriz de gestos con los sensores: ${n} casos`+(u.length?'\n   '+u.slice(0,40).join('\n   ')+(u.length>40?`\n   … y ${u.length-40} más`:''):''))}

/* ---- con el dedo: eventos en anchos de pantalla desde el centro ---- */
const D={
 nada:()=>[],
 toque:()=>[[1500,'d',0,0,1],[1580,'u',0,0,1]],
 agita:()=>{const l=[[R0,'d',-.2,0,1]];for(let i=0;i<60;i++){const t=R0+20+i*30;l.push([t,'m',-.2+.4*Math.abs(((i%10)/5)-1),.02*Math.sin(i),1])}l.push([R0+1700,'u',0,0,1]);return l},
 sopa:()=>[[R0,'d',0,.1,1]],
 tortilla:()=>[[R0,'d',0,.3,1],[R0+150,'u',0,0,1],[R0+500,'d',0,.3,1],[R0+650,'u',0,0,1]],
 bocaabajo:()=>[[R0,'d',-.2,0,1],[R0+40,'d',.2,0,2],[R0+900,'u',.2,0,2],[R0+900,'u',-.2,0,1]],
 salero:()=>[0,1,2,3,4,5,6].flatMap(i=>[[R0+i*170,'d',0,0,1],[R0+i*170+60,'u',0,0,1]]),
 telefono:()=>[[R0,'d',-.32,0,1],[R0+100,'m',-.1,0,1],[R0+200,'m',.25,.02,1],[R0+260,'u',.25,.02,1]],
 foto:()=>[[R0,'d',0,-.3,1],[R0+100,'m',.02,-.05,1],[R0+200,'m',.03,.25,1],[R0+260,'u',.03,.25,1]],
 caja:()=>{const l=[[R0,'d',.3,0,1]];for(let i=1;i<=20;i++){const a=i/20*Math.PI*.6;l.push([R0+i*40,'m',.3*Math.cos(a),.3*Math.sin(a),1])}for(let i=1;i<=20;i++){const a=Math.PI*.6-i/20*Math.PI*.6;l.push([R0+900+i*40,'m',.3*Math.cos(a),.3*Math.sin(a),1])}return l},
 martillo:(p)=>(p.b||[1350,1950,2550,3150]).flatMap(b=>[[b,'d',0,0,1],[b+70,'u',0,0,1]]),
 mosca:(p)=>[[(p.tl||1900)+280,'d',0,0,1],[(p.tl||1900)+340,'u',0,0,1]],
 cava:()=>{const l=[[R0,'d',-.2,0,1]];for(let i=0;i<84;i++){const t=R0+20+i*28;l.push([t,'m',-.2+.4*Math.abs(((i%10)/5)-1),0,1])}l.push([R0+2480,'u',0,0,1],[R0+2600,'d',0,0,1]);return l},
 'frota siempre':()=>{const l=[[0,'d',-.2,0,1]];for(let i=0;i<150;i++)l.push([20+i*30,'m',-.2+.4*Math.abs(((i%10)/5)-1),0,1]);return l}};
function correD(fila,p,ctl){const s=P.nace(p),ev=(D[fila]?D[fila](p):[]).map(x=>({t:x[0],q:x[1],x:x[2],y:x[3],id:x[4]})).sort((a,b)=>a.t-b.t);let k=0;
 for(let t=0;t<p.c+40;t+=16){while(k<ev.length&&ev[k].t<=t)P.toca(p,s,ev[k++]);if(ctl)ctl(t,s,p);P.pasa(p,s,t)}return P.cierra(p,s)}
if(solo==='dbgd'){const p=prueba(process.argv[3]);const s=P.nace(p),ev=D[process.argv[4]](p).map(x=>({t:x[0],q:x[1],x:x[2],y:x[3],id:x[4]}));let k=0;for(let t=0;t<p.c+40;t+=16){while(k<ev.length&&ev[k].t<=t)P.toca(p,s,ev[k++]);P.pasa(p,s,t);if(t%320<16)console.log(t,JSON.stringify(s,(k,v)=>typeof v==='number'?Math.round(v*100)/100:v).slice(0,200))}}
if(!solo||solo==='dedo'){
 const tipos=Object.keys(P.TIPOS),q=[];let n=0;
 for(const f of Object.keys(D))for(const id of tipos){const p=prueba(id),r=correD(f,p),debe=f===id||id==='agita'&&f==='frota siempre'||id==='agita'&&f==='cava';n++;if(debe&&!r[1])q.push(f+' no cumple '+id);if(!debe&&r[1])q.push(f+' cumple '+id+' sin querer')}
 /* la bandeja con el dedo: arrastrar al contrario de adonde va la bola */
 {const p=prueba('bandeja');let d=0;const r=correD('nada',p,(t,s)=>{if(t<R0)return;if(!d){P.toca(p,s,{t,q:'d',x:0,y:0,id:1});d=1}const ob=Math.max(-.45,Math.min(.45,-(.9*s.x+.55*s.v)-(t>=s.v0?(t<s.tc||t>=s.td?1:-1)*s.w*(1+.35*Math.sin((t-s.v0)/650*Math.PI*2))/(P.U.BANDEJA*9.8/4):0)));P.toca(p,s,{t,q:'m',x:ob/.45*P.U.DEDO_BANDEJA,y:0,id:1})});n++;if(!r[1])q.push('la bandeja con el dedo, jugando bien, se cae')}
 {const p=prueba('bandeja'),r=correD('nada',p);if(r[1])q.push('la bandeja sin tocar no se cae')}
 const u=[...new Set(q)];nota(!u.length,`matriz con el dedo: ${n} casos`+(u.length?'\n   '+u.join('\n   '):''))}

/* ---- el guion ---- */
if(!solo||solo==='guion'){const q=[],dur=[],ids={};
 for(let s=1;s<3000;s++){const g=P.guion(s*7919),l=g.p.map(p=>p.id),d=g.dura/1000;dur.push(d);l.forEach(i=>ids[i]=(ids[i]||0)+1);
  if(JSON.stringify(g)!==JSON.stringify(P.guion(s*7919)))q.push('no da lo mismo '+s);if(new Set(l).size!==l.length)q.push('repite '+l);if(l.some((x,i)=>i&&i<l.length-1&&P.parecida(l[i-1],x)))q.push('seguidas parecidas '+l);
  if(l.at(-1)!=='cava'||l.length!==P.N)q.push('sin final '+l);if(g.an.length!==4)q.push('anuncios '+g.an.length);
  g.p.forEach((p,i)=>{if(!(p.o<p.a&&p.a<p.v&&p.v<p.c)||i&&p.o<g.p[i-1].c)q.push('tiempos '+s+' '+i);if(p.id==='martillo'&&(p.b.some((b,k)=>b+p.ve>p.c||k&&b-p.b[k-1]<380)))q.push('compás '+s);if(p.id==='mosca'&&(p.tl<p.v||p.tv>p.c||p.tv-p.tl<500))q.push('mosca '+s);if(p.id==='bandeja'&&(p.tc-p.v<1500||p.td<p.c&&(p.td>=p.c-400||p.td-p.tc<500)))q.push('bandeja '+s)});
  for(let t=0;t<g.dura;t+=97){const v=P.ve(g,t);if(!v.q)q.push('ve '+t);/* el anuncio, solo en su rato */if(v.q==='anuncio'&&!g.an.some(x=>t>=x[0]&&t<x[0]+(x[1]===4?1800:1300)))q.push('anuncio fuera de su rato '+t);if(v.q==='prueba'&&!(t>=v.p.v&&t<v.p.c)||v.q==='orden'&&!(t>=v.p.o&&t<v.p.v))q.push('fase '+v.q+' '+t)}}
 const mn=Math.min(...dur),mx=Math.max(...dur);
 nota(!q.length&&mn>=50&&mx<=64,`guion: 3000 semillas, de ${mn.toFixed(1)} a ${mx.toFixed(1)} s, sin repetir, sin dos parecidas seguidas y con la final al final `+[...new Set(q)].slice(0,5).join(' | '));
 nota(Object.keys(ids).length===P.NORMALES.length+1&&Object.values(ids).every(v=>v>600),'salen todas las pruebas: '+JSON.stringify(ids));
 {const a=P.guion(1).p.map(p=>p.id).join(),b=P.guion(2).p.map(p=>p.id).join();nota(a!==b,'cada semilla, otro orden')}}

/* ---- el registro ---- */
if(!solo||solo==='registro'){const q=[],g=P.guion(12345),to=g.p.map(p=>[p.i,p.i%3?1:0,p.i%3?1200+p.i*30:0]);
 const L=P.limpia;if(L('x')||L([[0,1]])||L([[0,2,5]])||L([[99,1,5]])||L([[0,1,-3]])||L([[0,1,5.5]])||L(Array(40).fill([0,1,1])))q.push('entra basura');
 if(JSON.stringify(L([[3,1,500],[1,0,0],[3,0,0]]))!=='[[1,0,0],[3,1,500]]')q.push('ordenar y repetidos '+JSON.stringify(L([[3,1,500],[1,0,0],[3,0,0]])));
 /* a trozos, desordenado, con repetidos y con un móvil que se recarga sin memoria: siempre lo mismo */
 for(let v=0;v<200;v++){let m=[];const R=P.azar(v+1);for(let k=0;k<30;k++){const a=Math.floor(R()*to.length),b=a+Math.floor(R()*4);m=P.une(m,to.slice(a,b))}m=P.une(m,to);if(JSON.stringify(m)!==JSON.stringify(to))q.push('une '+v)}
 const a=P.puntos(g,to),b=P.puntos(g,[]),c=P.puntos(g,g.p.map(p=>[p.i,1,P.ORDEN+100]));
 if(b.pts!==0||!(a.pts>0)||c.pts<=a.pts||c.mx!==P.N)q.push('puntos '+JSON.stringify([a,b,c]));
 nota(!q.length,'registro: basura fuera, une por número aunque llegue a trozos, desordenado o repetido, y los puntos '+q.join(' | '));
 console.log('   puntos: todo perfecto '+c.pts+'; dos de cada tres '+a.pts)}

/* ---- robots: una ronda entera con los sensores. Quien no hace nada o agita sin parar queda muy por debajo de quien juega ---- */
if(!solo||solo==='robots'){const q=[],res={};
 for(const[nom,f]of[['juega',p=>GESTOS[p.id]],['nada',()=>GESTOS.nada],['agita siempre',()=>GESTOS['agita siempre']],['mano nerviosa',()=>GESTOS['mano nerviosa']]])for(let s=1;s<=12;s++){const g=P.guion(s*31337),to=[];
  for(const p0 of g.p){const p={...p0,o:0,a:p0.a-p0.o,v:p0.v-p0.o,c:p0.c-p0.o,...(p0.b?{b:p0.b.map(b=>b-p0.o)}:{}),...(p0.tl?{tl:p0.tl-p0.o,tv:p0.tv-p0.o}:{}),...(p0.tc?{tc:p0.tc-p0.o,td:p0.td-p0.o}:{})};to.push([p0.i,...corre(f(p),{salida:'en la mano a 45',p}).slice(1)])}
  const r=P.puntos(g,to);(res[nom]=res[nom]||[]).push(r.pts)}
 const m=k=>res[k].reduce((a,b)=>a+b,0)/res[k].length;console.log('   media de puntos: '+Object.keys(res).map(k=>k+' '+m(k).toFixed(0)).join(', '));
 nota(m('juega')>150&&m('nada')<m('juega')*.25&&m('agita siempre')<m('juega')*.3&&m('mano nerviosa')<m('juega')*.25,'robots: jugar bien gana de largo a no hacer nada, agitar sin parar o mover la mano sin querer')}
/* ---- rondas enteras con el mismo móvil, sin volver a empezar entre prueba y prueba: de cada postura se vuelve a la mano, y esa vuelta no puede contar para la siguiente ---- */
if(!solo||solo==='cadena'){const res={},q=[],OTRO={telefono:['telefono','telefono izquierda'],martillo:['martillo','martillo de canto'],caja:['caja','caja como llave'],bandeja:['bandeja','bandeja tumbada'],salero:['salero','salero despacio'],bocaabajo:['bocaabajo','boca abajo despacio']};
 for(const[nom,elige]of[['juega',(p,R)=>{const l=OTRO[p.id]||[p.id];return l[Math.floor(R()*l.length)]}],['nada',()=>'nada'],['agita siempre',()=>'agita siempre']])for(let sd=1;sd<=16;sd++)for(const hz of[60,100]){
  const g=P.guion(sd*4099),R=P.azar(sd),mv=movil(SALIDA['en la mano a 45']),paso=1000/hz,to=[];
  g.p.forEach((p,k)=>{const s=P.nace(p),fin=(g.p[k+1]?g.p[k+1].o:p.c+P.HUECO+600)-250,G=elige(p,R),rel={...p,o:0,a:p.a-p.o,v:p.v-p.o,c:p.c-p.o,...(p.b?{b:p.b.map(b=>b-p.o)}:{}),...(p.tl?{tl:p.tl-p.o,tv:p.tv-p.o}:{}),...(p.tc?{tc:p.tc-p.o,td:p.td-p.o}:{})};
   const vuelta=hacia2(mv,SALIDA['en la mano a 45'],-250,550),tr=GESTOS[G](mv,rel,s);
   for(let t=p.o-250;t<fin;t+=paso){const u=t-p.o;let w=[0,0,0],a=[0,0,0];for(const f of[vuelta,...tr]){const r=f(u,s,mv);if(!r)continue;if(r.w)w=w.map((x,i)=>x+r.w[i]);if(r.a)a=a.map((x,i)=>x+r.a[i])}
    w=w.map((x,i)=>x+8*Math.sin(t/(150+i*37))+ruido(3));const l=Math.hypot(...w);if(l)mv.R=por(mv.R,eje(w,l*GR*paso/1000));const up=tras(mv.R,[0,0,1]),al=tras(mv.R,a).map(x=>x+ruido(.3));P.mide(p,s,{t,g:w.map(x=>x+ruido(3)),up,a:al});P.pasa(p,s,t)}
   const r=P.cierra(p,s);to.push(r);if(nom==='juega'&&!r[1])q.push(G+(s.mal?' ('+s.mal+')':''))});
  (res[nom]=res[nom]||[]).push(P.puntos(g,to).pts)}
 const m=k=>res[k].reduce((a,b)=>a+b,0)/res[k].length,fa={};q.forEach(x=>fa[x]=(fa[x]||0)+1);console.log('   media: '+Object.keys(res).map(k=>k+' '+m(k).toFixed(0)).join(', ')+(q.length?'; fallos de quien juega bien: '+JSON.stringify(fa):''));
 nota(m('juega')>160&&q.length<=res.juega.length*.3&&m('nada')<15&&m('agita siempre')<45,'rondas encadenadas con el mismo móvil: jugando bien casi todo sale, y la vuelta de una postura no cuenta en la siguiente')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
