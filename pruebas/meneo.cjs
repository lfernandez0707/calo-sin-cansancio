/* El móvil como mando, sin móvil: se gira y se agita un móvil inventado, con su física, y se mira qué gesto sale.
   node pruebas/meneo.cjs */
const M=require('../meneo.js'),GR=Math.PI/180;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const por=(A,B)=>A.map((f,i)=>f.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),tras=(R,v)=>[0,1,2].map(j=>R[0][j]*v[0]+R[1][j]*v[1]+R[2][j]*v[2]);
const eje=(u,a)=>{const l=Math.hypot(...u),[x,y,z]=u.map(q=>q/l),c=Math.cos(a),s=Math.sin(a),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
/* mundo: x a la derecha del que juega, y hacia la tele, z hacia arriba. R lleva del móvil al mundo */
const POSE={'de pie':eje([1,0,0],90*GR),'tumbado':eje([1,0,0],0),'a 45':eje([1,0,0],45*GR),'apaisado':por(eje([0,1,0],-90*GR),eje([1,0,0],0)).length&&por(eje([1,0,0],90*GR),eje([0,0,1],90*GR)),'como pala':por(eje([1,0,0],60*GR),eje([0,1,0],80*GR)),'boca abajo':eje([1,0,0],-60*GR)};
const azar=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^s>>>7)>>>0)(77),ruido=n=>(azar()/2**32-.5)*2*n;
/* w(t): grados por segundo en ejes del mundo; a(t): aceleración en el mundo; en `del` van en ejes del móvil */
function mueve({pose,w=()=>[0,0,0],a=()=>[0,0,0],ms=1000,hz=60,ios=0,del=0,m=M.crea(),antes=600}){let R=POSE[pose];const g=[],paso=1000/hz;
 for(let t=-antes;t<ms;t+=paso){let o=t<0?[0,0,0]:w(t);const l=Math.hypot(...o);if(l){const Q=eje(o,l*GR*paso/1000);R=del?por(R,Q):por(Q,R)}const up=tras(R,[0,0,1]);
  /* los ángulos que daría el navegador */m.arriba(Math.asin(Math.max(-1,Math.min(1,up[1])))/GR,Math.atan2(-up[0],up[2])/GR);
  const giro=(del?o:tras(R,o)).map(x=>x+ruido(4)),q=t<0?[0,0,0]:a(t),ac=tras(R,[q[0],q[1],q[2]+9.81]).map(x=>(x+ruido(.4))*(ios?-1:1));if(t<=-antes+paso){m.centra();m.agarra()}
  m.mide(t+5000,giro,ac).forEach(x=>g.push({t,...x}))}return{g,m}}
const onda=(t,a,b,p)=>t<a||t>b?0:p*Math.sin((t-a)/(b-a)*Math.PI);
for(const ios of[0,1])for(const hz of[60,100])for(const pose in POSE){const n=(ios?'iPhone':'Android')+' '+hz+' Hz, '+pose+': ',q=[];
 {const{g}=mueve({pose,ios,hz,ms:3000});if(g.length)q.push('quieto y sale '+JSON.stringify(g))}
 for(const[s,l]of[[1,1],[-1,0]]){const p=(v,f)=>mueve({pose,ios,hz,w:v}).g.filter(x=>'pala'in x).map(x=>x.pala)+''===f+''||q.push('raquetazo '+l+f+JSON.stringify(mueve({pose,ios,hz,w:v}).g));
  p(t=>[0,0,s*onda(t,100,350,500)],[l]);/* flojito */p(t=>[0,0,s*onda(t,100,500,290)],[l]);
  /* cargar el brazo antes y dejarlo volver después: el golpe bueno tiene que estar entre los que salen */
  const c=mueve({pose,ios,hz,ms:1600,w:t=>[0,0,s*(onda(t,100,300,-420)+onda(t,320,560,700)+onda(t,700,1000,-300))]}).g.filter(x=>x.pala===l);if(c.length!==1||c[0].t<320||c[0].t>450)q.push('con el brazo cargado '+l+' '+JSON.stringify(c))}
 {const g=mueve({pose,ios,hz,w:t=>[-onda(t,100,350,650),0,0]}).g.filter(x=>'pala'in x);if(g.length!==1||g[0].pala!==null)q.push('de arriba abajo '+JSON.stringify(g))}
 /* inclinar solo se usa con la pantalla a la vista: en trineos y vasos */const ve=pose!=='como pala'&&pose!=='boca abajo';
 if(ve)for(const s of[1,-1]){const g=mueve({pose,ios,hz,ms:900,w:t=>t<250?[0,s*110,0]:[0,0,0]}).g.filter(x=>'gira'in x);if(!g.length||g.some(x=>x.gira!==(s>0?1:0))||g[0].t>250)q.push('inclinar '+s+JSON.stringify(g));
  const z=mueve({pose,ios,hz,ms:900,w:t=>t<250?[0,s*110,0]:t<500?[0,-s*110,0]:[0,0,0]}).g.filter(x=>'gira'in x);if(z.length!==1)q.push('inclinar y volver '+z.length)}
 {const g=mueve({pose,ios,hz,ms:900,a:t=>[0,0,onda(t,100,220,14)-onda(t,220,360,12)]}).g;if(g.filter(x=>x.salta).length!==1||g.some(x=>'gira'in x))q.push('tirón '+JSON.stringify(g))}
 {const g=mueve({pose,ios,hz,ms:3000,w:t=>[25*Math.sin(t/300),20*Math.sin(t/210),30*Math.sin(t/260)],a:t=>[Math.sin(t/90),Math.sin(t/70),2*Math.sin(t/80)]}).g.filter(x=>'pala'in x||x.salta);if(g.length)q.push('temblar '+JSON.stringify(g))}
 if(ve)for(const[u,i,s]of[[[0,1,0],0,1],[[0,1,0],0,-1],[[-1,0,0],1,1],[[-1,0,0],1,-1]]){const r=mueve({pose,ios,hz,ms:300,w:()=>u.map(x=>x*s*80)}).m.inclina();if(r[i]*s<.3||Math.abs(r[1-i])>.12)q.push('bandeja '+u+' '+s+': '+r)}
 nota(!q.length,n+(q.join(' | ')||'raquetazos, giros, saltos y bandeja'))}
/* el pádel: la fuerza y si ha sido de arriba abajo, 120 ms después del disparo */
{const q=[],golpe=(pose,ios,w)=>{const m=M.crea(),l=[];let ult=null;const g=mueve({pose,ios,m,ms:260,w}).g.filter(x=>'pala'in x)[0];return g?m.raquetazo(g.t+5000,g.pala):null};
 for(const ios of[0,1])for(const pose in POSE){const f=[290,450,800].map(p=>golpe(pose,ios,t=>[0,0,onda(t,60,260,p)])),a=golpe(pose,ios,t=>[-onda(t,60,260,750),0,onda(t,60,260,240)]);if(f.some(x=>!x||x.g!==1)||!(f[0].f<340&&f[1].f>380&&f[1].f<560&&f[2].f>640)||!a||a.g!==null||a.f<640)q.push(pose+' '+JSON.stringify([f,a]))}
 nota(!q.length,'pádel: flojo, normal, fuerte y remate, en todas las posturas '+q.join(' | '))}
/* el globo del pádel: la punta sube durante el golpe. Se mide como en el móvil, 75 ms después del disparo, y decide PadelMotor.GLOBO, igual en el móvil y en la tele.
   Si salen dos gestos (cargar y golpear), el pádel se queda con el más fuerte: aquí también */
{const P=require('../padel-motor.js'),q=[],sube=o=>{const a=mueve({...o,ms:900}).g.filter(x=>'pala'in x);if(!a.length)return null;let mejor=null;for(const e0 of a){const m=M.crea(),l=mueve({...o,m,ms:e0.t+80}).g.filter(x=>'pala'in x),e=l[l.length-1];if(!e)continue;const r=m.raquetazo(e.t+5000,e.pala);if(!mejor||r.f>mejor.f)mejor=r}return mejor&&mejor.p};
 /* [es globo, desde qué agarres: 1 todos, 0 solo con la punta mirando a la tele, 2 todos menos con la punta ya baja, que al bajarla más pasaría por debajo] */
 const G={'derecha':[0,1,t=>[0,0,onda(t,60,260,450)]],'revés fuerte':[0,1,t=>[0,0,-onda(t,60,260,800)]],'derecha que sube':[0,1,t=>{const k=onda(t,60,260,500);return[k*Math.sin(25*GR),0,k*Math.cos(25*GR)]}],'derecha que sube de otro modo':[0,1,t=>{const k=onda(t,60,260,600);return[0,k*Math.sin(30*GR),k*Math.cos(30*GR)]}],
  'remate':[0,1,t=>[-onda(t,60,260,750),0,onda(t,60,260,240)]],'remate cargando antes':[0,1,t=>[onda(t,0,200,300)-onda(t,250,450,750),0,0]],'subir el brazo con ganas y rematar':[0,1,t=>[onda(t,0,200,500)-onda(t,230,430,800),0,0]],
  'bajar el brazo con ganas y dar el globo':[1,2,t=>[-onda(t,0,250,500)+onda(t,260,510,600),0,0]],'bajar el brazo y dar el globo':[1,1,t=>[-onda(t,0,200,350)+onda(t,260,510,600),0,0]],
  'globo flojo':[1,0,t=>[onda(t,60,310,420),0,0]],'globo fuerte':[1,0,t=>[onda(t,60,310,750),0,0]],'globo cruzado':[1,0,t=>{const k=onda(t,60,310,650);return[k*.8,0,k*.6]}]};
 /* la punta mirando a la tele: más baja, recta o algo alta, y la pantalla hacia arriba, a un lado o hacia abajo; y además los agarres de antes */
 const po=['como pala','a 45','tumbado'];for(const e of[-40,-10,15])for(const r of[0,90,-90,180]){const n='punta '+e+'/'+r;POSE[n]=por(eje([1,0,0],e*GR),eje([0,1,0],r*GR));po.push(n)}
 for(const pose of po)for(const k in G){const d=G[k][1];if(!d&&!pose.startsWith('punta')||d===2&&pose.startsWith('punta -40'))continue;for(const[hz,ios]of[[60,0],[100,1]]){const p=sube({pose,w:G[k][2],hz,ios});if(p===null||(p>=P.GLOBO)!==!!G[k][0])q.push(pose+' '+k+' '+hz+'Hz: '+p)}}
 nota(!q.length,'pádel: el globo (dar de abajo arriba) sale con la punta baja o cargando antes, y nunca en derechas, reveses o remates, aunque se cargue el brazo '+q.slice(0,6).join(' | '))}
/* bolos y minigolf: péndulo con el brazo */
const brazo=(pico,o={})=>{const m=M.crea();mueve({pose:'como pala',m,ms:700,w:t=>[onda(t,0,300,-pico*.5)+onda(t,300,700,pico),0,(o.gira||0)*onda(t,300,700,1)],...o.x});return m.tiro(5000+(o.en||560),5000)};
{const l=[150,250,400,600,900].map(p=>M.bolos(brazo(p))),f=l.map(x=>x&&x.f);nota(l.every(Boolean)&&f.every((x,i)=>!i||x>=f[i-1])&&f[0]<.15&&f[4]===1&&l.every(x=>Math.abs(x.a)<.02&&x.e===0),'bolos: más brazo, más fuerza, y derecha y sin efecto '+JSON.stringify(f.map(x=>+x.toFixed(2))));
 const a=M.bolos(brazo(400,{gira:160})),b=M.bolos(brazo(400,{gira:-160}));nota(a.a<-.02&&b.a>.02,'bolos: cruzar el brazo la desvía hacia ese lado '+[a.a.toFixed(3),b.a.toFixed(3)]);
 const r=s=>{const m=M.crea();mueve({pose:'de pie',m,del:1,ms:700,w:t=>[-onda(t,300,700,300),s*onda(t,350,650,320),0]});return M.bolos(m.tiro(5600,5000)).e};nota(r(1)>.2&&r(-1)<-.2,'bolos: girar la muñeca da efecto '+[r(1).toFixed(2),r(-1).toFixed(2)]);
 {const q=[];for(const p of[250,400,700]){const j=M.bolos(brazo(p,{x:{ms:1500},gira:160})),b=[0,1,2].map(i=>M.bolos(brazo(p,{en:[560,900,1300][i],x:{ms:1500},gira:160}))),z=[560,900,1300].map(en=>M.golf(brazo(p,{en,x:{ms:1500}})));if(b.some(x=>!x||Math.abs(x.f-j.f)>.08||x.a>-.015)||z.some(x=>!x||Math.abs(x-z[0])>.08))q.push(p+JSON.stringify([b,z]))}nota(!q.length,'bolos y minigolf: soltar tarde, hasta seis décimas después, da el mismo tiro '+q.join(' | '))}
 nota(M.bolos(brazo(0))===null&&M.golf(brazo(0))===null,'sin mover el brazo no se tira');
 /* tiro hacia atrás: soltar con la mano yendo hacia atrás. Delante es hacia donde no mira la pantalla al agarrar; boca abajo no se prueba, porque quien pulsa el botón está mirando la pantalla */
 {const q=[],ok=[];const tiro=(pose,s,p,en,gira=0)=>{const m=M.crea();mueve({pose,m,ms:1400,w:t=>[s*(onda(t,0,300,-p*.5)+onda(t,300,700,p)),0,gira*onda(t,300,700,1)]});return M.bolos(m.tiro(5000+en,5000))};
  for(const pose of['de pie','a 45','apaisado','como pala','tumbado'])for(const p of[200,400,800])for(const en of[480,560,640,900,1300])for(const g of[0,160,-160]){const b=tiro(pose,1,p,en,g);if(b&&b.atras)q.push(pose+' '+p+' '+en+' '+g)}
  for(const pose of['de pie','a 45','apaisado'])for(const p of[300,600])ok.push(!!(tiro(pose,-1,p,560)||{}).atras);
  nota(!q.length&&ok.every(Boolean),'bolos: soltar yendo hacia atrás es tiro hacia atrás, y un tiro normal nunca lo es '+q.slice(0,4).join(' | ')+' '+ok.join(','))}
 const g=[40,80,160,300,500,700].map(p=>M.golf(brazo(p)));nota(g.every(Boolean)&&g.every((x,i)=>!i||x>=g[i-1])&&g[0]<.1&&g[5]===1,'minigolf: del toquecito al golpe fuerte '+JSON.stringify(g.map(x=>+x.toFixed(2))))}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
