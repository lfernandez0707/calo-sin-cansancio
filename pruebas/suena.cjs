/* ¿Quién hace muuu? sin móvil: el reparto de cada ronda (que siempre haya un bueno y solo uno) y el sensor de coger el móvil, con móviles inventados.
   node pruebas/suena.cjs */
const S=require('../suena.js'),T=S.T;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const R0=S.azar(12345),ids=n=>Array.from({length:n},(_,i)=>'m'+i);

/* ---- el reparto ---- */
{const q=[];let rondas=0,veces={};
 for(const n of[2,3,4,5,8,14])for(const v of S.RONDAS)for(let k=0;k<60;k++){const f=ids(n),cand=k%7===0?f.slice(0,1):k%5===0?f.slice(1):f,obj=S.IDS[(k*7+n)%S.IDS.length],tr=v==='rev'?S.IDS.find(x=>x!==obj&&S.fam(x)===S.fam(obj)):'';
  const r=S.reparte({fones:f,cand,obj,v,tr,R:R0}),pre=n+' móviles, '+v+': ';rondas++;
  /* en cada instante, como mucho uno hace el bueno, y nunca uno que no puede */
  for(let t=0;t<r.mx;t+=50){const b=f.filter(i=>(S.suena(r.s[i],t)||[])[2]===obj);if(b.length>1){q.push(pre+'dos buenos a la vez en '+t);break}if(b.length&&!cand.includes(b[0])){q.push(pre+'bueno sin sonido');break}
   if(f.some(i=>!S.suena(r.s[i],t))){q.push(pre+'un móvil se calla en '+t);break}}
  /* lo que dice bu es lo que suena */
  if(r.bu.some(([i,a,b])=>(S.suena(r.s[i],a)||[])[2]!==obj||b>r.mx))q.push(pre+'bu no casa');
  if(!r.bu.length)q.push(pre+'sin bueno');
  if(n>3){const u=f.map(i=>r.s[i][0][2]);if(new Set(u).size!==u.length)q.push(pre+'dos móviles con el mismo sonido');if(v==='rev'&&!u.includes(tr))q.push(pre+'falta la trampa');
   if(S.CAM.includes(v)&&cand.length>1&&r.bu.length!==2)q.push(pre+'el bueno no cambia');if(!S.CAM.includes(v)&&r.bu.length!==1)q.push(pre+'cambia sin tocar')}
  else{if(r.bu.some(x=>x[1]===0))q.push(pre+'bueno en el primer hueco');if(r.bu.length<3)q.push(pre+'pocas veces el bueno: '+r.bu.length);
   for(const i of f){const l=r.s[i];for(let j=1;j<l.length;j++)if(l[j][2]===l[j-1][2]&&l[j][2]!==obj){q.push(pre+'repite sonido seguido');break}}}
  r.bu.forEach(x=>veces[x[0]]=(veces[x[0]]||0)+1)}
 nota(!q.length,rondas+' repartos: un bueno y solo uno, nunca en un móvil sin sonido, nadie callado, sin repetir'+(q.length?': '+[...new Set(q)].slice(0,6).join(' | '):''));
 const v=ids(14).map(i=>veces[i]||0);nota(Math.min(...v.slice(1))>0,'el bueno cae en todos los móviles: '+v.join(' '))}
{/* parecidos: con 5 móviles, los otros cuatro son de su familia si caben */const r=S.reparte({fones:ids(5),cand:ids(5),obj:'vaca',v:'par',R:R0}),u=ids(5).map(i=>r.s[i][0][2]);nota(u.filter(x=>S.fam(x)===0).length===5,'ronda de parecidos con la vaca: '+u.join(', '));
 const r2=S.reparte({fones:ids(5),cand:ids(5),obj:'vaca',v:'ver',R:R0}),u2=ids(5).map(i=>r2.s[i][0][2]);nota(u2.filter(x=>S.fam(x)===0).length===1,'ronda normal: los otros, de otras familias: '+u2.join(', '))}
{/* juzgar: mientras suena el bueno y un poco después del cambio */const bu=[['a',0,5000],['b',5000,14000]];
 nota(S.juzga(bu,'a',100)&&S.juzga(bu,'a',5000+T.GRACIA-1)&&!S.juzga(bu,'a',5000+T.GRACIA+1)&&S.juzga(bu,'b',5001)&&!S.juzga(bu,'b',4990)&&!S.juzga(bu,'c',100),'el bueno vale hasta '+T.GRACIA+' ms después de cambiar')}
{const e=S.elige(S.RONDAS,R0);nota(new Set(e.map(x=>x.a)).size===7&&e[3].tr&&e[3].tr!==e[3].a,'siete animales distintos y la trampa del revés: '+e.map(x=>x.a+(x.tr?'/'+x.tr:'')).join(' '))}
{const l=S.limpia([[0,1200,'j1'],[0,'x','j'],[1,30,'j2'],[0,10,'']]);nota(l&&l.length===4&&l[0][2]==='j1'&&l[1]===null&&l[2][2]==='j2'&&l[3]===null&&!S.limpia('a'),'lo que llega de los móviles se limpia, y lo malo no estropea lo de después')}
{const p=S.puntos([{v:'ver',g:'a'},{v:'par',g:''},{v:'fin',g:'b'},{v:'sil',g:'a'}],['a','b','c']);nota(p.x.a===2&&p.x.b===2&&p.x.c===0&&p.g.a===2,'puntos: una ronda, 1; la final, 2')}

/* ---- el sensor, con móviles inventados ----
   mundo: z arriba. R lleva del móvil al mundo. Lo que mide (Android): Rᵀ(a + g); el iPhone, con el signo al revés. El giro, Rᵀω */
const GR=Math.PI/180,por=(A,B)=>A.map((f,i)=>f.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),tras=(R,v)=>[0,1,2].map(j=>R[0][j]*v[0]+R[1][j]*v[1]+R[2][j]*v[2]);
const eje=(u,a)=>{const l=Math.hypot(...u),[x,y,z]=u.map(q=>q/l),c=Math.cos(a),s=Math.sin(a),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
const az=S.azar(99),ru=n=>(az()-.5)*2*n;
const POSE={'boca arriba':eje([1,0,0],0),'apoyado en algo':eje([1,0,0],15*GR),'de lado sobre la funda':eje([0,1,0],8*GR)};
/* a(t): aceleración en el mundo sin la gravedad; w(t): giro en el mundo (grados por segundo) */
function mueve({pose='boca arriba',hz=60,ms=3000,a=()=>[0,0,0],w=()=>[0,0,0],ios=false,antes=1500}){const m=S.mano(),ev=[],paso=1000/hz;let R=POSE[pose];
 for(let t=-antes;t<ms;t+=paso){const o=t<0?[0,0,0]:w(t),l=Math.hypot(...o);if(l)R=por(eje(o,l*GR*paso/1000),R);const ac=t<0?[0,0,0]:a(t),g=[ac[0],ac[1],ac[2]+9.81];
  let me=tras(R,g).map(x=>x+ru(.06));if(ios)me=me.map(x=>-x);const gi=tras(R,o).map(x=>x+ru(.6)),e=S.siente(m,t+antes+5000,me,gi);if(e)ev.push([Math.round(t),e])}
 return ev}
const coge=e=>e.filter(x=>x[1]==='coge'),onda=(t,a,b,p)=>t<a||t>b?0:p*Math.sin((t-a)/(b-a)*Math.PI);
const golpe=(t0,f,h=0)=>t=>{const u=t-t0;if(u<0||u>220)return[0,0,0];const z=(u<17?f:0)+f*.25*Math.sin(u/1000*2*Math.PI*31)*Math.exp(-u/45);return[h*Math.exp(-u/20),h*.5*Math.exp(-u/25),z]};
const sacude=(t0,w)=>t=>{const u=t-t0;return u<0||u>120?[0,0,0]:[w*Math.sin(u/7)*Math.exp(-u/40),w*.7*Math.cos(u/9)*Math.exp(-u/40),w*.3*Math.sin(u/5)*Math.exp(-u/40)]};
for(const hz of[60,100])for(const pose in POSE)for(const ios of[false,true]){const q=[],n=hz+' Hz, '+pose+(ios?', signo del iPhone':'')+': ';
 {const e=mueve({pose,hz,ios});if(coge(e).length||!e.some(x=>x[1]==='mesa'))q.push('quieto '+JSON.stringify(e))}
 {const e=mueve({pose,hz,ios,a:golpe(800,28,6),w:sacude(800,90)});if(coge(e).length)q.push('golpe fuerte en la mesa '+JSON.stringify(e))}
 {const g=[0,150,300,450,600].map(d=>golpe(700+d,22,4)),s=[0,150,300,450,600].map(d=>sacude(700+d,70));const e=mueve({pose,hz,ios,a:t=>g.reduce((x,f)=>{const v=f(t);return x.map((y,i)=>y+v[i])},[0,0,0]),w:t=>s.reduce((x,f)=>{const v=f(t);return x.map((y,i)=>y+v[i])},[0,0,0])});if(coge(e).length)q.push('cinco golpes seguidos (aporrear la mesa)')}
 {const e=mueve({pose,hz,ios,a:t=>t>500&&t<900?[.4*Math.sin(t/13),.3*Math.cos(t/11),.5*Math.sin(t/9)]:[0,0,0],w:t=>t>500&&t<900?[6*Math.sin(t/8),5*Math.cos(t/10),4*Math.sin(t/6)]:[0,0,0]});if(coge(e).length)q.push('cogen el móvil de al lado')}
 {const e=mueve({pose,hz,ios,ms:2500,w:t=>t>300&&t<1300?[4,0,0]:[0,0,0]});if(coge(e).length)q.push('la mesa se inclina 4°')}
 {const e=mueve({pose,hz,ios,a:t=>[.15*Math.sin(t*1.3),.1*Math.cos(t*1.7),.3*Math.sin(t*2.1)],w:t=>[1.5*Math.sin(t),1.2*Math.cos(t*1.3),1*Math.sin(t*.7)]});if(coge(e).length||!e.some(x=>x[1]==='mesa'))q.push('su propio altavoz')}
 {const e=mueve({pose,hz,ios,a:t=>[onda(t,600,900,2)-onda(t,900,1200,2),0,0]});if(coge(e).length)q.push('lo arrastran por la mesa (no cuenta: hay que cogerlo)')}
 const sube=(nom,o,a0=600,hasta=450)=>{const e=mueve({pose,hz,ios,...o}),c=coge(e);if(!c.length||c[0][0]<a0||c[0][0]>a0+hasta)q.push(nom+' '+JSON.stringify(e))};
 sube('levantarlo plano y deprisa',{a:t=>[0,0,onda(t,600,900,3)-onda(t,900,1200,3)]},600,250);
 sube('levantarlo plano y despacio',{a:t=>[0,0,onda(t,600,1200,1.3)-onda(t,1200,1800,1.3)]},600,450);
 sube('cogerlo de canto (se inclina)',{w:t=>t>600&&t<1000?[150,0,0]:[0,0,0],a:t=>[0,0,onda(t,600,1000,1.2)]},600,300);
 sube('cogerlo girándolo sobre la mesa',{w:t=>t>600&&t<900?[0,0,200]:[0,0,0]},600,250);
 sube('cogerlo despacio, inclinándolo poco a poco',{w:t=>t>600&&t<1600?[40,0,0]:[0,0,0]},600,700);
 {/* cogerlo, mirarlo y dejarlo otra vez: vuelve a estar en la mesa y se puede coger de nuevo */const e=mueve({pose,hz,ios,ms:5000,a:t=>[0,0,onda(t,600,900,3)-onda(t,900,1200,3)-onda(t,2000,2300,3)+onda(t,2300,2600,3)],w:t=>t>1300&&t<1700?[60,0,0]:t>1700&&t<2100?[-60,0,0]:t>3600&&t<3900?[0,0,220]:[0,0,0]}),c=coge(e);if(c.length!==2||!e.some(x=>x[1]==='mesa'&&x[0]>2000&&x[0]<3600))q.push('cogerlo, dejarlo y volver a cogerlo '+JSON.stringify(e))}
 nota(!q.length,n+(q.join(' | ')||'quieto, golpes, vecino, mesa inclinada, altavoz y arrastre no; levantar plano, de canto, girando y despacio, sí'))}
{/* un móvil que nunca ha estado quieto (en la mano desde el principio) no se dispara: no sabe cómo estaba */const m=S.mano();let c=0;for(let t=0;t<3000;t+=16){if(S.siente(m,t,[3*Math.sin(t/90),2*Math.cos(t/70),9.81+2*Math.sin(t/50)],[80*Math.sin(t/60),40,30])==='coge')c++}nota(!c,'en la mano desde el principio, nada')}
process.exit(mal?1:0);
