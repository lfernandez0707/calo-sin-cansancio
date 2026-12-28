/* El ninja sin móvil: el móvil inventado de pruebas/meneo.cjs da tajos (cargando el brazo antes y dejándolo volver después) y se mira qué corta el juez.
   node pruebas/ninja.cjs */
const M=require('../meneo.js'),N=require('../ninja.js'),GR=Math.PI/180;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const por=(A,B)=>A.map((f,i)=>f.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),tras=(R,v)=>[0,1,2].map(j=>R[0][j]*v[0]+R[1][j]*v[1]+R[2][j]*v[2]);
const eje=(u,a)=>{const l=Math.hypot(...u),[x,y,z]=u.map(q=>q/l),c=Math.cos(a),s=Math.sin(a),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
/* mundo: x a la derecha, y hacia la tele, z arriba. Como se agarra una espada: de pie, de canto, como una pala, tumbado */
const POSE={'de pie':eje([1,0,0],90*GR),'de canto':por(eje([1,0,0],90*GR),eje([0,1,0],90*GR)),'como pala':por(eje([1,0,0],60*GR),eje([0,1,0],80*GR)),'tumbado':eje([1,0,0],0),'inclinado':por(eje([0,0,1],30*GR),eje([1,0,0],60*GR))};
const azar=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^s>>>7)>>>0)(91),ruido=n=>(azar()/2**32-.5)*2*n;
/* juega una ronda inventada: o, el guion; w(t), el giro en el mundo. Como en el móvil: el tajo se mira 75 ms después con raquetazo, y el tiempo va pasando */
function juega({pose,o,w,ms=3000,hz=60,ios=0}){let R=POSE[pose];const m=M.crea(),J=N.juez(),paso=1000/hz,cola=[],ev=[];
 for(let t=-500;t<ms;t+=paso){const g=t<0?[0,0,0]:w(t),l=Math.hypot(...g);if(l)R=por(eje(g,l*GR*paso/1000),R);const up=tras(R,[0,0,1]);m.arriba(Math.asin(Math.max(-1,Math.min(1,up[1])))/GR,Math.atan2(-up[0],up[2])/GR);if(t<=-500+paso)m.centra();
  m.mide(t,tras(R,g).map(x=>x+ruido(4)),tras(R,[0,0,9.81]).map(x=>(x+ruido(.4))*(ios?-1:1))).forEach(x=>{if('pala'in x)cola.push([t,x.pala])});
  while(cola.length&&t>=cola[0][0]+75){const[t0,p]=cola.shift(),r=m.raquetazo(t0,p),x=N.tajo(J,o,t0,r.f,r.g===null?'v':'h',t0);ev.push({t:t0,...x,f:r.f})}
  N.pasa(J,o,t,m.s.l).forEach(x=>ev.push({t,...x}))}return{J,ev}}
const onda=(t,a,b,p)=>t<a||t>b?0:p*Math.sin((t-a)/(b-a)*Math.PI);
/* un tajo con su carga y su vuelta: el bueno, con el pico en p; eje 2 (z del mundo) de lado, eje 0 (x) de arriba abajo */
const tajo=(p,e,s=1,c=420,f=700,v=300)=>t=>{const q=[0,0,0];q[e]=s*(onda(t,p-420,p-200,-c)+onda(t,p-120,p+120,f)+onda(t,p+240,p+540,-v));return q};
for(const hz of[60,100])for(const ios of[0,1])for(const pose in POSE){const q=[],n=(ios?'iPhone':'Android')+' '+hz+' Hz, '+pose+': ';
 for(const[d,e]of[['h',2],['v',0]])for(const s of[1,-1]){
  const a=juega({pose,ios,hz,o:[[1000,'sandia','',1,400]],w:tajo(1000,e,s)});if(a.J.q[0]!==2)q.push(d+s+' limpio '+JSON.stringify(a.ev));
  const b=juega({pose,ios,hz,o:[[1000,'sandia',d,1,400]],w:tajo(1000,e,s)});if(b.J.q[0]!==2)q.push(d+s+' en su dirección '+JSON.stringify(b.ev));
  const c=juega({pose,ios,hz,o:[[1000,'sandia',d==='h'?'v':'h',1,400]],w:tajo(1000,e,s)});if(c.J.q[0]!==-1)q.push(d+s+' al revés '+JSON.stringify(c.ev));
  /* cargar fuerte: sigue siendo un solo corte, en su dirección */const f=juega({pose,ios,hz,o:[[1000,'sandia',d,1,400]],w:tajo(1000,e,s,650,800)});if(!(f.J.q[0]>0)||f.ev.filter(x=>x.corte).length!==1)q.push(d+s+' carga fuerte '+JSON.stringify(f.ev));
  /* la vuelta del brazo no corta la bota que viene después */const g=juega({pose,ios,hz,o:[[1000,'naranja','',1,400],[2250,'bota','',2,250]],w:tajo(1000,e,s)});if(g.J.q[0]!==2||g.J.q[1]!==0)q.push(d+s+' bota detrás '+JSON.stringify(g.J.q));
  /* ni la carga del siguiente: la bota antes de una fruta */const h=juega({pose,ios,hz,o:[[1000,'bota','',1,250],[2250,'naranja','',2,400]],w:tajo(2250,e,s)});if(h.J.q[0]!==0||h.J.q[1]!==2)q.push(d+s+' bota delante '+JSON.stringify(h.J.q));
  /* tarde, con el brazo ya volviendo: un corte, no limpio */const k=juega({pose,ios,hz,o:[[1000,'coco','',1,400]],w:tajo(1300,e,s)});if(k.J.q[0]!==1)q.push(d+s+' tarde '+JSON.stringify(k.ev))}
 {const a=juega({pose,ios,hz,ms:3000,o:[[1000,'sandia','',1,400],[2000,'bota','',2,250]],w:t=>[25*Math.sin(t/300),20*Math.sin(t/210),30*Math.sin(t/260)]});if(a.J.q[0]!==0||a.J.q[1]!==0)q.push('temblar '+JSON.stringify(a.J.q))}
 {const a=juega({pose,ios,hz,ms:2600,o:[[500,'gigante','',1,1800]],w:t=>[0,0,t<500||t>2300?0:700*Math.sin((t-500)/300*Math.PI)]});if(a.J.g<4)q.push('gigante '+a.J.g)}
 {const r=[1000,1470,1940].map((p,i)=>[p,'limon','',i+1,230]),a=juega({pose,ios,hz,ms:2600,o:r,w:t=>[0,0,[1000,1470,1940].reduce((s,p,i)=>s+(i%2?-1:1)*onda(t,p-120,p+120,700),0)]});if(a.J.q.join()!=='2,2,2')q.push('ráfaga '+a.J.q)}
 nota(!q.length,n+(q.join(' | ')||'tajos con carga y vuelta, dirección, al revés, bota, tarde, temblor, gigante y ráfaga'))}
/* ---- el guion y los puntos ---- */
{const q=[];for(let r=1;r<=3;r++)for(let v=0;v<40;v++){const s=(x=>()=>(x=x*1664525+1013904223|0,(x>>>0)/4294967296))(r*100+v),g=N.guion(r,s),o=g.o;
  if(g.dura<26000||g.dura>40000)q.push('dura '+g.dura);if(!N.gig(o.at(-1)[1]))q.push('sin gigante al final');
  o.forEach((x,i)=>{if(N.mala(x[1])&&o.some((y,k)=>k!==i&&Math.abs(y[0]-x[0])<1000))q.push('bota sin hueco');if(i&&x[0]-o[i-1][0]<x[4]+o[i-1][4]&&x[3]!==o[i-1][3]&&!N.gig(x[1]))q.push('ventanas solapadas '+i)});
  if(JSON.stringify(N.guion(r,(x=>()=>(x=x*1664525+1013904223|0,(x>>>0)/4294967296))(r*100+v)))!==JSON.stringify(g))q.push('repetible')}
 nota(!q.length,'el guion: de 26 a 40 s, la gigante al final, la bota con hueco, sin ventanas solapadas y repetible '+[...new Set(q)].slice(0,4).join(' | '))}
{const o=[[1,'a','',1,400],[2,'b','',2,400],[3,'c','',3,400],[4,'d','',4,400],[5,'e','',5,400],[6,'f','',6,400],[7,'g','',7,400],[7,'h','',7,400],[8,'bota','',8,250],[9,'z','',9,400],[10,'gigante','',10,4000]];
 const a=N.nota(o,[2,1,1,1,2,1,1,1,0,2],5),b=N.nota(o,[2,1,1,1,2,1,1,1,-1,2],99),c=N.nota(o,[0,0,0,0,0,0,0,0,-1,0],0);
 /* 2+1+1+1+(2+1)+(1+1)+(1+1+2 la doble) +2 tras la bota no cortada (racha 8: +1) + 5 golpes */
 nota(a.p===2+1+1+1+3+2+4+3+5&&a.c===8&&b.p===2+1+1+1+3+2+4-3+2+15&&c.p===0,'puntos: limpio 2, corte 1, racha de 5, doble, bota y gigante con tope '+JSON.stringify([a,b,c]));
 nota(JSON.stringify(N.limpia([2,'x',3,-1],5))==='[2,0,0,-1,0]'&&N.golpes(-1)===0&&N.golpes(2.5)===0&&N.golpes(500)===60,'lo que no tiene sentido no entra')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
