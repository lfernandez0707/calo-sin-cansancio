/* La pesca, sin pantalla: el motor (lo mismo da lo mismo, por trozos, siempre acaba, el gigante) y los gestos con móviles inventados.
   node pruebas/pesca.cjs */
const P=require('../pesca.js'),M=require('../meneo.js'),GR=Math.PI/180;let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const por=(A,B)=>A.map((f,i)=>f.map((_,j)=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),tras=(R,v)=>[0,1,2].map(j=>R[0][j]*v[0]+R[1][j]*v[1]+R[2][j]*v[2]);
const eje=(u,a)=>{const l=Math.hypot(...u),[x,y,z]=u.map(q=>q/l),c=Math.cos(a),s=Math.sin(a),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
/* mundo: x a la derecha del que juega, y hacia la tele, z hacia arriba. R lleva del móvil al mundo */
const POSE={'de pie':eje([1,0,0],90*GR),'tumbado':eje([1,0,0],0),'a 45':eje([1,0,0],45*GR),'apaisado':por(eje([0,1,0],-90*GR),eje([1,0,0],0)).length&&por(eje([1,0,0],90*GR),eje([0,0,1],90*GR)),'como pala':por(eje([1,0,0],60*GR),eje([0,1,0],80*GR)),'boca abajo':eje([1,0,0],-60*GR)};
const azar=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^s>>>7)>>>0)(77),ruido=n=>(azar()/2**32-.5)*2*n;
/* w(t): grados por segundo en ejes del mundo; a(t): aceleración en el mundo; en `del` van en ejes del móvil */
function mueve({pose,w=()=>[0,0,0],a=()=>[0,0,0],ms=1000,hz=60,ios=0,del=0,m=M.crea(),antes=600}){let R=POSE[pose];const g=[],paso=1000/hz;
 for(let t=-antes;t<ms;t+=paso){let o=t<0?[0,0,0]:w(t);const l=Math.hypot(...o);if(l){const Q=eje(o,l*GR*paso/1000);R=del?por(R,Q):por(Q,R)}const up=tras(R,[0,0,1]);
  /* los ángulos que daría el navegador */m.arriba(Math.asin(Math.max(-1,Math.min(1,up[1])))/GR,Math.atan2(-up[0],up[2])/GR);
  const giro=(del?o:tras(R,o)).map(x=>x+ruido(4)),q=t<0?[0,0,0]:a(t),ac=tras(R,[q[0],q[1],q[2]+9.81]).map(x=>(x+ruido(.4))*(ios?-1:1));if(t<=-antes+paso)m.centra();
  m.mide(t+5000,giro,ac).forEach(x=>g.push({t,...x}))}return{g,m}}
const onda=(t,a,b,p)=>t<a||t>b?0:p*Math.sin((t-a)/(b-a)*Math.PI);
/* ---- el motor ---- un robot como los de la prueba de la tele: lanza, clava tarde o pronto y recoge según el pez */
function robot(s,i,o={}){const R=P.azar(i*99+7),to=[],e=P.sale();let plan=0,u=-99;for(let n=0;n<=P.PFIN;n++){P.hasta(s,to,e,n);const pon=(q,v)=>to.push([n,q,v]);
  if(e.f==='lanza'){if(!plan)plan=n+25+Math.floor(R()*40);if(n>=plan){pon('l',o.f!==undefined?o.f:Math.floor(25+R()*75));plan=0}}
  if(e.f==='espera'&&o.pronto&&n-e.t0===40)pon('c',0);if(e.f==='pica'&&!o.nunca&&n-e.t0===(o.tarde?70:12))pon('c',0);
  if(e.f==='gespera'&&!o.nunca&&n>=P.gigante(s).pica+(o.lento||12)&&n>=e.gl)pon('c',0);
  if((e.f==='lucha'||e.f==='glucha')&&n-u>=(o.reac||12)){u=n;const ti=e.f==='lucha'?e.ri%2===1:P.gTira(P.gigante(s),n),F=e.f==='lucha'?e.pz.F:1,w=o.bruto?2:ti?(F>.85?0:F>.45?1:2):2;if(w!==e.c)pon('r',w)}}return to}
{const q=[];for(let s=1;s<60;s++){const to=robot(s*7919,s),a=P.acaba(s*7919,to),b=P.acaba(s*7919,JSON.parse(JSON.stringify(to)));if(JSON.stringify(a)!==JSON.stringify(b))q.push('repite '+s);
  /* por trozos y con mensajes que llegan tarde: volver a correr desde el principio da lo mismo */
  const e=P.sale();let k=0;for(const f of[.2,.5,.4,.9,1]){const l=to.slice(0,Math.floor(to.length*f));if(l.length>k){if(l[k]&&l[k][0]<e.n)Object.assign(e,P.sale());k=l.length}P.hasta(s*7919,to.slice(0,k),e,Math.min(P.PFIN+1,to[Math.max(0,k-1)]?to[Math.max(0,k-1)][0]:0))}P.hasta(s*7919,to,e,P.PFIN+1);if(e.cap.length!==a.cap.length||Math.abs(e.gp-a.gp)>.001)q.push('trozos '+s);
  if(!P.hasta(s*7919,to,P.sale(),P.PFIN+5).fin)q.push('no acaba '+s);if(!P.hasta(s*7919,[],P.sale(),P.PFIN+5).fin)q.push('sin tocar no acaba')}
 nota(!q.length,'motor: lo mismo da lo mismo, por trozos también, y siempre acaba '+q.join(' | '))}
{const tot=(o,N=120)=>{let p=0,n=0,g=0;for(let s=1;s<=N;s++){const a=P.acaba(s*31,robot(s*31,s,o));p+=a.pts;n+=a.cap.length;g+=a.gp}return{p:+(p/N).toFixed(1),n:+(n/N).toFixed(2),g:+(g/N).toFixed(2)}};
 const bien=tot({}),pr=tot({pronto:1}),ta=tot({tarde:1}),br=tot({bruto:1}),na=tot({nunca:1}),le=tot({f:100}),ce=tot({f:5});console.log('   bien '+JSON.stringify(bien)+' · pronto '+JSON.stringify(pr)+' · tarde '+JSON.stringify(ta)+' · bruto '+JSON.stringify(br)+' · lejos '+JSON.stringify(le)+' · cerca '+JSON.stringify(ce));
 nota(bien.n>=3&&bien.n<=7,'quien pesca bien saca varios peces en la ronda: '+bien.n);nota(pr.p===0&&ta.p===0&&na.p===0,'clavar antes de hora o tarde no saca nada');nota(br.p<bien.p*.75,'tirar siempre, sin aflojar, rompe el hilo con los grandes: '+br.p+' frente a '+bien.p);nota(le.p>ce.p*1.4&&ce.n>le.n,'lejos pican menos, pero más grandes: '+le.p+' puntos frente a '+ce.p);
 nota(bien.g>tot({lento:200}).g&&bien.g>br.g,'el gigante, para quien clava antes y afloja cuando tira')}
{/* el gigante da la vuelta: quien va último en peces puede ganar la ronda si tira mejor del gigante */let v=0,N=80;for(let s=1;s<=N;s++){const res={a:P.acaba(s,robot(s,1,{f:10})),b:P.acaba(s,robot(s,2,{f:90,lento:150,reac:40}))};const{x}=P.reparte(res);if(res.a.pts<res.b.pts&&res.a.gp>res.b.gp&&x.a>x.b)v++}
 nota(v>0,'el gigante puede dar la vuelta al marcador: '+v+' de '+N);const r=P.reparte({a:{pts:40,gp:.5},b:{pts:10,gp:1.2},c:{pts:30,gp:0}});nota(r.g==='b'&&r.x.b===10+P.AJ.GPTS&&r.x.c===30&&r.x.a===42,'el gigante, a quien más tira; propina a quien ayuda '+JSON.stringify(r))}
{const L=P.limpia;nota(L([[1,'l',50],[3,'c',0],[3,'r',2]])&&!L([[1,'l',500]])&&!L([[3,'c',0],[1,'l',5]])&&!L([[1,'x',1]])&&!L('a')&&!L([[1.5,'c',0]])&&!L(Array.from({length:1501},(_,i)=>[i,'c',0])),'el registro: lo que no tiene sentido no entra')}
{/* el tope del registro no se alcanza jugando: cambiar de nivel sin parar durante toda la ronda, con lo que deja la mano */let n=0;for(let t=0;t<P.PFIN/60*1000;t+=P.GESTO.ENTRE)n++;nota(n<1400,'aunque se cambie de nivel sin parar, el registro no llega al tope: '+n)}
/* ---- los gestos ---- p: punta. Con la pantalla a la vista el eje de la punta es x del móvil; tumbado, también; de canto, z */
const POSES={'a 45':POSE['a 45'],'tumbado':POSE['tumbado'],'de pie, casi':POSE['a 45']&&eje([1,0,0],75*GR),'de canto':por(eje([1,0,0],45*GR),eje([0,1,0],90*GR))};
function gesto({pose,w,ms=1200,hz=60,ios=0,quiere='l',s=P.mano(),antes=600}){let R=POSES[pose];const o=[],paso=1000/hz;
 for(let t=-antes;t<ms;t+=paso){const wd=t<0?[0,0,0]:w(t),l=Math.hypot(...wd);if(l){const Q=eje(wd,l*GR*paso/1000);R=por(R,Q)}const up=tras(R,[0,0,1]),g=wd.map(x=>x+ruido(4));
  P.siente(s,t+5000,g,up,typeof quiere==='function'?quiere(t):quiere).forEach(x=>o.push({...x,t}))}return o}
/* la punta hacia arriba es el giro sobre el eje x del móvil cuando se le ve la pantalla: positivo. De canto, sobre z */
const PUNTA={'a 45':[1,0,0],'tumbado':[1,0,0],'de pie, casi':[1,0,0],'de canto':[0,0,1]};
for(const hz of[60,100])for(const pose in POSES){const q=[],p=PUNTA[pose],w=(k,a,b,v)=>t=>p.map(x=>x*(k(t,a,b,v)));
 /* cargar atrás y lanzar: un lance, con más fuerza cuanto más rápido */const f=[400,650,950].map(v=>{const g=gesto({pose,hz,w:t=>p.map(x=>x*(onda(t,100,300,260)+onda(t,320,520,-v)+onda(t,540,700,200)))});return g.filter(x=>x.q==='l')});if(f.some(l=>l.length!==1)||!(f[0][0].v<f[1][0].v&&f[1][0].v<f[2][0].v))q.push('lance '+JSON.stringify(f));
 /* lanzar y que la mano vuelva arriba sola: no es clavar */const v=gesto({pose,hz,quiere:t=>t<560?'l':'c',w:t=>p.map(x=>x*(onda(t,100,300,-700)+onda(t,320,600,420)))});if(v.filter(x=>x.q==='l').length!==1||v.some(x=>x.q==='c'))q.push('vuelta '+JSON.stringify(v));
 /* clavar: tirón hacia arriba, fechado al empezar */const c=gesto({pose,hz,quiere:'c',w:t=>p.map(x=>x*onda(t,200,380,520))});if(c.length!==1||c[0].t>300)q.push('clavar '+JSON.stringify(c));
 /* temblar, o inclinar despacio: nada */const tb=gesto({pose,hz,quiere:'c',ms:2500,w:t=>[30*Math.sin(t/200),25*Math.sin(t/170),30*Math.sin(t/230)]}),de=gesto({pose,hz,quiere:'c',ms:2000,w:t=>p.map(x=>x*35*Math.sin(t/400))});if(tb.length||de.length)q.push('tiembla '+JSON.stringify([tb,de]));
 /* recoger: subir la caña tira, bajarla afloja, y en medio, lo de siempre */const s=P.mano();gesto({pose,hz,quiere:'c',s,ms:1500,w:()=>[0,0,0]});const sube=gesto({pose,hz,quiere:'r',s,ms:900,antes:0,w:t=>t<300?p.map(x=>x*60):[0,0,0]}),baja=gesto({pose,hz,quiere:'r',s,ms:1200,antes:0,w:t=>t<600?p.map(x=>x*-60):[0,0,0]});
 if(sube.map(x=>x.v)+''!=='2'||!baja.length||baja.at(-1).v!==0)q.push('recoger '+JSON.stringify([sube,baja]));
 nota(!q.length,hz+' Hz, '+pose+': lance, vuelta sin clavar, clavar, temblor y recoger '+q.join(' | '))}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
