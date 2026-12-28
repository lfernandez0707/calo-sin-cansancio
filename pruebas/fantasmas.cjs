/* Los fantasmas: que se pueda, que cueste, que quien juega bien gane, que siempre acabe y que girar el móvil a la derecha lleve a la derecha.   node pruebas/fantasmas.cjs */
const F=require('../fantasmas.js'),MM=require('../meneo.js'),GR=Math.PI/180;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)},med=l=>l.slice().sort((a,b)=>a-b)[l.length>>1];
/* quien juega: se entera más o menos de dónde está el fantasma (err, por los pitidos), tarda en reaccionar (re), mueve el móvil a una velocidad (vel) y a veces suelta sin querer (suelta) */
const P={bien:{k:1,err:3,re:.22,vel:140,suelta:0,ojo:.9},normal:{k:2,err:6,re:.4,vel:90,suelta:.06,ojo:.6},torpe:{k:3,err:10,re:.7,vel:55,suelta:.25,ojo:.34},quieto:{k:4,quieto:1}};
function robot(sem,q,lado=1,j=0){const g=F.guion(sem),s=F.crea(lado),A=F.azar(sem*7+q.k*13+j*101);return{g,s,A,q,y:0,p:0,ey:0,ep:0,te:0,buf:[],b:false,su:0,
 paso(ok){const s=this.s,q=this.q,A=this.A;let ty=this.y,tp=this.p,b=false;
  if(q.quieto){b=A()<.2;F.paso(s,this.g,{y:0,p:0,b},ok);return}
  if(s.t>this.te){this.te=s.t+.6;this.ey=(A()-.5)*2*q.err;this.ep=(A()-.5)*2*q.err*.6}
  const tr=v=>[s.ry-v[0]*F.TIRA*1.15,s.rp-v[1]*F.TIRA*1.15];
  if(s.f==='busca'||s.f==='co'&&s.cf==='busca'){ty=s.gy+this.ey;tp=s.gp+this.ep;b=F.lejos(this.y,this.p,ty,tp)<5}
  else if(s.f==='lleva'){ty=this.ey*.5;tp=this.ep*.5;b=true}
  else if(s.f==='parte'){const j=A()<q.ojo?this.g.f[s.i][4]:this.cj??(this.cj=Math.floor(A()*3));[ty,tp]=F.copia(s,j);b=true}
  else if(s.f==='lucha'){[ty,tp]=tr(F.tira(s,this.g));b=true}
  else if(s.f==='co'){[ty,tp]=tr(F.tiraCo(this.g,F.comun(this.g,s.t),s.t));b=true}
  if(s.f!=='parte')this.cj=undefined;
  /* reacciona tarde y no se mueve de golpe */this.buf.push([ty,tp]);const[dy,dp]=this.buf.length>q.re*60?this.buf.shift():this.buf[0],l=Math.hypot(dy-this.y,dp-this.p),m=Math.min(l,q.vel*F.DT);if(l>1e-6){this.y+=(dy-this.y)/l*m;this.p+=(dp-this.p)/l*m}
  if(b&&q.suelta&&(this.su>0||A()<q.suelta*F.DT)){this.su=this.su>0?this.su-F.DT:.4;b=this.su<=0}
  const o=F.paso(s,this.g,{y:this.y,p:this.p,b},ok);if(o.centra){this.y=0;this.p=0}return o}}}
/* una partida: n robots a la vez y la tele, que decide los grandes como en el juego */
function partida(sem,l){const R=l.map((q,i)=>robot(sem,q,i%2?-1:1,i)),ok={},pr=[0,0],n=R.length;let c={trasto:0,escapa:0,copia:0,huye:0};
 while(R[0].s.t<F.TOTAL){R.forEach(r=>{const o=r.paso(ok)||{};for(const x in c)if(o[x])c[x]++});const C=F.comun(R[0].g,R[0].s.t);if(C&&!ok[C.i]){const h=R.filter(r=>r.s.f==='co'&&r.s.cf==='tira').map(r=>r.s.ch);pr[C.i]=Math.max(0,pr[C.i]+F.juntos(h,n,C.i,C.ve)*F.DT);if(pr[C.i]>=1)ok[C.i]=R.map((r,i)=>r.s.r[C.i]>=.6?'j'+i:'').filter(Boolean)}}
 return{R,ok,c,p:R.map((r,i)=>F.puntos(r.s.z,ok,'j'+i)),z:R.map(r=>r.s.z)}}
const r={};for(const q of['bien','normal','torpe','quieto']){const l=Array.from({length:120},(_,i)=>partida(i+1,[P[q]]));r[q]={p:med(l.map(x=>x.p[0])),z:med(l.map(x=>x.z[0].length)),max:Math.max(...l.map(x=>x.z[0].length)),tr:+(l.reduce((a,x)=>a+x.c.trasto,0)/120).toFixed(1),es:+(l.reduce((a,x)=>a+x.c.escapa,0)/120).toFixed(1),cero:l.filter(x=>!x.z[0].length).length};console.log('   '+q+': '+JSON.stringify(r[q]))}
nota(r.bien.p>r.normal.p&&r.normal.p>r.torpe.p&&r.torpe.p>r.quieto.p,'cuanto mejor se juega, más puntos');
nota(r.torpe.z>=2&&r.torpe.cero<=20,'quien juega mal también caza alguno (y casi nadie se queda a cero: '+r.torpe.cero+' de 120)');
nota(r.bien.z>=5&&r.bien.z<=13&&r.normal.es>=.2&&r.torpe.es>r.bien.es,'quien juega bien caza muchos, pero no todos; a casi todos se les escapa alguno');
nota(r.quieto.p<=15,'sin moverse apenas se caza: '+r.quieto.p);
/* los grandes: entre varios sí, de uno en uno no */
{const g=Array.from({length:60},(_,i)=>partida(i+1,[P.bien,P.normal,P.normal,P.torpe,P.normal])),go=g.filter(x=>x.ok[0]).length,re=g.filter(x=>x.ok[1]).length,so=Array.from({length:30},(_,i)=>partida(i+1,[P.bien,P.quieto])).filter(x=>x.ok[0]||x.ok[1]).length;
 console.log('   cinco: gordo '+go+'/60, rey '+re+'/60; puntos de uno '+JSON.stringify(g[0].p));nota(go>=42&&re>=20&&re<=57,'con cinco, el gordo cae casi siempre y el rey cuesta más');nota(!so,'quien tira solo no puede con los grandes ('+so+')');
 const dos=Array.from({length:40},(_,i)=>partida(i+1,[P.normal,P.normal])),d0=dos.filter(x=>x.ok[0]).length;nota(d0>=20,'con dos que se entienden, el gordo cae a menudo: '+d0+'/40');
 const q=Array.from({length:6},(_,i)=>partida(i+1,Array.from({length:14},(_,j)=>[P.bien,P.normal,P.torpe][j%3])));nota(q.every(x=>x.R.every(r=>r.s.t>=F.TOTAL))&&q.every(x=>x.ok[0]),'con catorce acaba y caen los grandes');
 const x=g[3];nota(x.ok[0]?x.ok[0].every(id=>x.R[+id.slice(1)].s.r[0]>=.6):true,'cobran el grande solo quienes han tirado')}
{/* con gente mezclada, de 2 a 8: el gordo cae casi siempre y el rey, a veces */const mix=[P.bien,P.normal,P.normal,P.torpe,P.normal],l=[2,3,4,8].map(n=>{const g=Array.from({length:30},(_,i)=>partida(i+1,Array.from({length:n},(_,j)=>mix[j%5])));return[n,g.filter(x=>x.ok[0]).length,g.filter(x=>x.ok[1]).length]});
 console.log('   de 30: '+l.map(([n,a,b])=>n+' personas, gordo '+a+' y rey '+b).join('; '));nota(l.every(([,a,b])=>a>=20&&b>=5),'de 2 a 8 personas, el gordo cae casi siempre y el rey, a veces')}
nota(JSON.stringify(partida(9,[P.normal,P.bien]).z)===JSON.stringify(partida(9,[P.normal,P.bien]).z)&&JSON.stringify(F.guion(5))===JSON.stringify(F.guion(5)),'lo mismo da siempre lo mismo');
nota(Array.from({length:300},(_,i)=>F.guion(i)).every(g=>g.f.length===40&&g.f.every(([k,y,p,,b])=>(k==='t'?Math.abs(y)<6:Math.abs(y)>=20&&Math.abs(y)<=100)&&p>=-8&&p<=24&&b>=0&&b<3)&&g.f.slice(0,2).every(f=>f[0]==='n'&&Math.abs(f[1])<=52)&&g.re.every(([y])=>Math.abs(y)>=20&&Math.abs(y)<=82)),'todos los guiones: fantasmas entre 20 y 100 grados, sin dar la vuelta, y los primeros, cerca y normales');
{const l=[];for(let q=0;q<40;q++){let a=F.tiron(q,0);for(let n=1;n<20;n++){const b=F.tiron(q,n);if(b===a)l.push(q+':'+n);a=b}}nota(!l.length,'el tirón cambia siempre de dirección')}
nota(F.lee({z:'nngpl',r:[1.2,0]})&&!F.lee({z:'nnx',r:[0,0]})&&!F.lee({z:'n',r:[0]})&&!F.lee({z:'n'.repeat(31),r:[0,0]})&&!F.lee({z:'n',r:[NaN,0]}),'lo que se manda se lee bien, y lo raro no entra');
nota(F.puntos('nngt',{0:['j1','j2'],1:['j2']},'j2')===10+10+15+5+30+50&&F.puntos('',{},'j0')===0,'los puntos: cada tipo lo suyo, y los grandes a quienes tiraron');
/* sin moverse, el rayo engancha un trasto y no un fantasma; y al soltar a medio camino se escapa */
{const g=F.guion(3),s=F.crea(1);let o,c=0;while(s.t<5)F.paso(s,g,{y:0,p:0,b:false});for(let i=0;i<60;i++){o=F.paso(s,g,{y:-150,p:0,b:true});if(o.trasto)c++}nota(c===1&&s.f==='trasto','apretar sin fantasma engancha un trasto: '+s.tq);
 const s2=F.crea(1);while(s2.t<5)F.paso(s2,g,{y:0,p:0,b:false});const[y,p]=[s2.gy,s2.gp];F.paso(s2,g,{y,p,b:true});nota(s2.f==='lleva','apuntar y apretar lo engancha');for(let i=0;i<30;i++)F.paso(s2,g,{y:y*.7,p,b:true});let e=0;for(let i=0;i<30;i++)e+=F.paso(s2,g,{y:y*.7,p,b:false}).escapa||0;nota(e===1&&s2.f==='busca'&&Math.abs(s2.oy)>=Math.abs(y),'si se suelta por el camino, se escapa hacia fuera')}
/* ---- los sensores, con el móvil inventado de meneo.cjs ---- */
const por=(A,B)=>A.map((f,i)=>f.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),tras=(R,v)=>[0,1,2].map(j=>R[0][j]*v[0]+R[1][j]*v[1]+R[2][j]*v[2]);
const eje=(u,a)=>{const l=Math.hypot(...u),[x,y,z]=u.map(q=>q/l),c=Math.cos(a),s=Math.sin(a),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
/* mundo: x a la derecha, y hacia la tele, z arriba. de pie: la pantalla mira a quien juega y se apunta con la espalda; tumbado: se apunta con el borde de arriba, como un mando */
const POSE={'de pie':eje([1,0,0],90*GR),'tumbado':eje([1,0,0],0),'a 45':eje([1,0,0],45*GR),'de pie y torcido':por(eje([1,0,0],90*GR),eje([0,1,0],25*GR))};
const azar=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^s>>>7)>>>0)(77),ruido=n=>(azar()/2**32-.5)*2*n;
/* w(t): giro en el mundo, en grados por segundo. sesgo: lo que marca el giróscopo de más, en ejes del móvil */
function mueve({pose,w,ms,hz=60,sesgo=[0,0,0]}){let R=POSE[pose];const m=MM.crea(),q={},paso=1000/hz,y=[],p=[];let p0=null;
 for(let t=-600;t<ms;t+=paso){const o=t<0?[0,0,0]:w(t),l=Math.hypot(...o);if(l)R=por(eje(o,l*GR*paso/1000),R);const up=tras(R,[0,0,1]);m.arriba(Math.asin(Math.max(-1,Math.min(1,up[1])))/GR,Math.atan2(-up[0],up[2])/GR);
  const giro=tras(R,o).map((x,i)=>x+ruido(3)+sesgo[i]);m.mide(t+5000,giro,null);const e=m.s.l.at(-1);F.guina(q,e[0],e[4],Math.hypot(e[1],e[2],e[3]));const c=F.cabeceo(m.s.up);if(p0===null)p0=c;let d=c-p0;if(d>180)d-=360;if(d<-180)d+=360;y.push([t,q.y]);p.push([t,d])}
 return{y:t=>y.find(x=>x[0]>=t)[1],p:t=>p.find(x=>x[0]>=t)[1]}}
{const q=[];for(const hz of[60,100])for(const pose in POSE)for(const ses of[[0,0,0],[1.2,-.8,1]]){const n=hz+' Hz '+pose+(ses[0]?' con sesgo':'')+': ';
  /* quieto dos segundos, gira a la derecha 60 grados en un segundo y medio, se para, vuelve a la tele y apunta arriba */
  const a=mueve({pose,hz,sesgo:ses,ms:9000,w:t=>t>2000&&t<3500?[0,0,-40]:t>5000&&t<6500?[0,0,40]:t>7000&&t<7600?[50,0,0]:[0,0,0]});
  const y1=a.y(4500),y2=a.y(6900),p1=a.p(8500),p0=a.p(6900);if(!(y1>52&&y1<68))q.push(n+'derecha '+y1.toFixed(1));if(Math.abs(y2)>7)q.push(n+'vuelta '+y2.toFixed(1));if(!(p1-p0>24&&p1-p0<36))q.push(n+'arriba '+(p1-p0).toFixed(1));
  const b=mueve({pose,hz,sesgo:ses,ms:6000,w:t=>t>1000&&t<2000?[0,0,30]:[0,0,0]});if(!(b.y(5000)<-24&&b.y(5000)>-36))q.push(n+'izquierda '+b.y(5000).toFixed(1));
  const c=mueve({pose,hz,sesgo:ses,ms:72000,w:()=>[0,0,0]});if(Math.abs(c.y(71000))>10)q.push(n+'deriva en una ronda '+c.y(71000).toFixed(1))}
 nota(!q.length,'girar a la derecha lleva a la derecha, a la izquierda a la izquierda, arriba es arriba, y casi no se desvía en 72 s (de pie, tumbado, a 45 y torcido; 60 y 100 Hz; con ruido y sesgo) '+q.slice(0,8).join(' | '))}
console.log(mal?mal+' FALLOS':'Todo bien');process.exitCode=mal?1:0;
