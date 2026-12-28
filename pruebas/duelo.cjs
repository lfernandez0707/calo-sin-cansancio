/* El duelo sin móvil: un móvil inventado (el de pruebas/meneo.cjs) que se enfunda, se balancea y se desenfunda, y las cuentas del guion y los puntos.
   node pruebas/duelo.cjs */
const M=require('../meneo.js'),D=require('../duelo.js'),GR=Math.PI/180;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const por=(A,B)=>A.map((f,i)=>f.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),tras=(R,v)=>[0,1,2].map(j=>R[0][j]*v[0]+R[1][j]*v[1]+R[2][j]*v[2]);
const eje=(u,a)=>{const l=Math.hypot(...u),[x,y,z]=u.map(q=>q/l),c=Math.cos(a),s=Math.sin(a),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
const azar=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^s>>>7)>>>0)(77),ruido=n=>(azar()/2**32-.5)*2*n;
/* mundo: x a la derecha, y hacia la tele, z arriba. En la cartuchera, el borde de arriba del móvil apunta al suelo; la pantalla, hacia la pierna, hacia delante o hacia atrás */
const FUNDA={'pantalla a la pierna':por(eje([1,0,0],-90*GR),eje([0,1,0],90*GR)),'pantalla delante':eje([1,0,0],-90*GR),'pantalla atrás':por(eje([1,0,0],-90*GR),eje([0,1,0],180*GR)),'algo torcido':por(eje([0,1,0],20*GR),eje([1,0,0],-80*GR))};
/* w(t): giro en el mundo, en grados por segundo. Devuelve lo que dice la cartuchera */
function mueve({pose,w=()=>[0,0,0],ms=1500,hz=60,antes=600}){let R=FUNDA[pose];const m=M.crea(),f=D.funda(),ev=[],paso=1000/hz;
 for(let t=-antes;t<ms;t+=paso){const o=t<0?[0,0,0]:w(t),l=Math.hypot(...o);if(l)R=por(eje(o,l*GR*paso/1000),R);const up=tras(R,[0,0,1]);
  m.arriba(Math.asin(Math.max(-1,Math.min(1,up[1])))/GR+ruido(.6),Math.atan2(-up[0],up[2])/GR+ruido(.6));const x=D.paso(f,t,m.s.up[1]);if(x)ev.push(x)}return ev}
const onda=(t,a,b,p)=>t<a||t>b?0:p*Math.sin((t-a)/(b-a)*Math.PI);
/* subir 90° hacia la tele en dur ms, empezando en a */
const sube=(a,dur,g=90)=>t=>[t<a||t>a+dur?0:g/dur*1000*Math.PI/2*Math.sin((t-a)/dur*Math.PI),0,0];
for(const hz of[60,100])for(const pose in FUNDA){const q=[],n=hz+' Hz, '+pose+': ';
 {const e=mueve({pose,hz});if(e.length!==1||!e[0].arma)q.push('quieto en la funda '+JSON.stringify(e))}
 for(const dur of[180,350,900]){const e=mueve({pose,hz,w:sube(300,dur)}),s=e.find(x=>x.sale!==undefined);/* el cruce, a unos 65° de 90: con la subida en seno, hacia el 60 % del gesto */if(!s||s.sale<300+dur*.45||s.sale>300+dur*.8)q.push('subida en '+dur+' ms '+JSON.stringify(e))}
 {const e=mueve({pose,hz,ms:4000,w:t=>[300*Math.cos(t/1000*2*Math.PI*1.4),15*Math.sin(t/170),12*Math.sin(t/230)]});if(e.some(x=>x.sale!==undefined))q.push('brazo que se balancea 35° '+JSON.stringify(e))}
 {const e=mueve({pose,hz,ms:3000,w:t=>[30*Math.sin(t/90),25*Math.sin(t/110),35*Math.sin(t/70)]});if(e.some(x=>x.sale!==undefined))q.push('andar y temblar')}
 {const e=mueve({pose,hz,ms:2000,antes:0,w:sube(0,300)});if(e.some(x=>x.sale!==undefined))q.push('sin haber estado en la funda no dispara')}
 {const e=mueve({pose,hz,ms:2600,w:t=>sube(300,300)(t).map((v,i)=>v-sube(1000,300)(t)[i]+sube(1800,300)(t)[i])}),s=e.filter(x=>x.sale!==undefined);if(s.length!==2)q.push('subir, bajar y volver a subir: dos disparos '+JSON.stringify(e))}
 nota(!q.length,n+(q.join(' | ')||'quieto, rápido, lento, balanceo, temblor, sin funda y dos veces'))}

/* ---- el guion ---- */
{const q=[];for(let r=1;r<=4;r++)for(let v=0;v<60;v++){const s=(x=>()=>(x=x*1664525+1013904223|0,(x>>>0)/4294967296))(r*1000+v),g=D.guion(r,s),du=g.du;
  if(du.length!==4||du[0].v!=='ya'||du[3].v!=='final'||du[3].x!==2||du.slice(0,3).some(d=>d.x!==1))q.push('forma '+du.map(d=>d.v));
  if(g.dura<33000||g.dura>50000)q.push('dura '+g.dura);
  du.forEach((d,i)=>{if(d.q-d.t0!==D.ENF||d.s<d.q+600||d.fin<d.s+D.RES||(i&&d.t0!==du[i-1].fin))q.push('tiempos '+i);d.a.forEach(x=>{if(x[0]<d.q||x[2]>d.s-90)q.push('amago fuera del silencio '+JSON.stringify(d))});if((d.v==='campanas')!==(d.a.filter(x=>x[1]==='campana').length===2))q.push('campanas');if(d.v==='sheriff'&&!d.a.some(x=>x[1]==='sheriff'))q.push('sin sheriff');if(d.v==='lado'&&![0,1].includes(d.l))q.push('lado')});
  const a=JSON.stringify(D.guion(r,(x=>()=>(x=x*1664525+1013904223|0,(x>>>0)/4294967296))(r*1000+v)));if(a!==JSON.stringify(g))q.push('lo mismo no da lo mismo')}
 nota(!q.length,'el guion: cuatro duelos, el final doble, amagos en el silencio, entre 33 y 50 s, y repetible '+[...new Set(q)].slice(0,5).join(' | '));
 const g=D.guion(1,()=>.5),d=g.du[0];nota(D.ve(g.du,0).f==='intro'&&D.ve(g.du,d.t0+10).f==='enfunda'&&D.ve(g.du,d.q+10).f==='quieto'&&D.ve(g.du,d.s+10).f==='ya'&&D.ve(g.du,d.s+D.U.LENTO+10).f==='res'&&D.ve(g.du,g.du[3].fin+5).f==='fin','qué toca en cada momento');
 const s=new Set();for(let r=1;r<=3;r++)D.guion(r).du.forEach(x=>s.add(x.v));nota(s.size===5,'en tres rondas salen las cinco variantes: '+[...s])}
/* ---- un disparo ---- */
{const d={v:'ya',t0:0,q:2000,s:5000,a:[[3000,'gallo',3800]],x:1,fin:9000},j=(tr,ms,ok)=>JSON.stringify(D.juzga(d,tr,ms,ok));
 nota(j(1500,null)==='null'&&j(3200,null)==='{"f":"gallo"}'&&j(4200,null)==='{"f":"p"}'&&j(5050,60)==='{"f":"p"}'&&j(5300,312.4)==='{"ms":312}'&&j(5300,300,false)==='{"f":"l"}'&&j(7000,1700)==='null','antes del silencio no cuenta; en un amago te mojas con él; antes de hora, mojado; a tiempo, el tiempo; al otro lado, no vale')}
/* ---- el lado: el rumbo respecto a los disparos rectos ---- */
{const ok=D.lado(0,10,40)&&!D.lado(1,10,40)&&D.lado(1,350,320)&&!D.lado(0,350,330)&&!D.lado(0,0,10)&&D.lado(0,null,0)&&D.lado(1,5,null)&&D.lado(0,350,20)&&D.rumbo(30,170)===210;nota(ok,'izquierda y derecha, también al pasar por el norte; sin brújula, vale cualquiera')}
/* ---- los puntos ---- */
{const du=[{x:1},{x:1},{x:2}],res={a:[{ms:300},{f:'p'},{ms:400}],b:[{ms:350},{ms:500},{ms:390}],c:[{f:'n'},{ms:450},{f:'gallo'}],e:[{ms:300},{f:'l'},{ms:600}]},P=D.puntos(du,res);
 nota(JSON.stringify(P.x)==='{"a":6,"b":9,"c":3,"e":4}'&&P.g.a===1&&P.g.e===1&&P.g.b===1&&P.g.c===1&&P.m.b===350&&P.m.c===450,'puntos: uno por rival más lento o que falla, el final doble, y un empate en cabeza gana para los dos '+JSON.stringify(P));
 const z=D.puntos(du,{a:[{f:'p'},{f:'p'},{f:'p'}],b:[{f:'n'},{f:'n'},{f:'n'}]});nota(z.x.a===0&&z.x.b===0&&z.m.a===undefined,'todos mojados: nadie suma');
 nota(D.orden(0,res).join()==='a,e,b,c'||D.orden(0,res).join()==='e,a,b,c','el orden de un duelo, por tiempo');
 nota(JSON.stringify([D.limpia({ms:-1}),D.limpia({ms:2000}),D.limpia({f:'x'}),D.limpia({ms:'3'}),D.limpia({ms:321.6}),D.limpia({f:'sheriff'})])==='[null,null,null,null,{"ms":322},{"f":"sheriff"}]','lo que no tiene sentido no entra')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
