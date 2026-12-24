/* ============ LA BANDA: jazz fusion en directo ============
   Batería, bajo slap, Rhodes, metales y un solista que improvisa: cada vuelta suena distinta.
   Cada nota se calcula una sola vez, se guarda y se reutiliza: tocar cuesta poco.
   Orden del archivo: sonidos, armonía, partituras, solista, mesa de mezclas y director. */
const MUS={cur:null,iv:0};
const Banda=(()=>{
 let R=Math.random;
 const hz=n=>440*2**((n-69)/12),elige=a=>a[Math.floor(R()*a.length)],TAU=2*Math.PI,mod=n=>((n%12)+12)%12;

 /* ---------- equipo modesto: menos detalle ---------- */
 const nav=typeof navigator==='undefined'?{}:navigator;
 let ligero=(nav.hardwareConcurrency||8)<=4||(nav.deviceMemory||8)<=3;

 /* ---------- sonidos: cada función devuelve las muestras de una nota ---------- */
 let SR=0;
 const hueco=s=>new Float32Array(Math.ceil(SR*s)),ruido=()=>Math.random()*2-1;
 const SENO=(()=>{const t=new Float32Array(8192);for(let i=0;i<8192;i++)t[i]=Math.sin(TAU*i/8192);return t})();
 const deriva=()=>{let v=0,o=0;return k=>{if(Math.random()<k)o=ruido();v+=(o-v)*k;return v}}; // temblor lento e irregular, como el de una mano o unos labios
 function filtro(d,f,tipo,q){ // biquad sobre todo el tramo
  const w=TAU*Math.min(f,SR*.45)/SR,c=Math.cos(w),al=Math.sin(w)/(2*q),a0=1+al,alto=tipo==='alto',bajo=tipo==='bajo';
  const b0=alto?(1+c)/2:bajo?(1-c)/2:al,b1=alto?-(1+c):bajo?1-c:0,b2=alto?(1+c)/2:bajo?(1-c)/2:-al;let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<d.length;i++){const x=d[i],y=(b0*x+b1*x1+b2*x2+2*c*y1-(1-al)*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;d[i]=y}return d}
 function nivel(d,p){ // pico conocido y final sin chasquido
  let m=1e-9;for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]));const n=d.length,c=Math.min(n,Math.floor(SR*.02));
  for(let i=0;i<n;i++)d[i]*=p/m*(i>n-c?(n-i)/c:1);return d}
 function soplo(n,s,o){ // metal: suma de armónicos; los agudos llegan más tarde y solo cuando se sopla fuerte
  const d=hueco(s),f=hz(n),K=Math.max(3,Math.min(ligero?10:16,Math.floor(Math.min(6500,SR*.4)/f))),B=32,fase=[],peso=[],va=new Float32Array(K),des=new Float32Array(K),tono=deriva(),aire=deriva(),z=filtro(filtro(hueco(s).map(ruido),o.color*1.3,'banda',.6),500,'alto',.7);let p=0;
  for(let k=1;k<=K;k++){fase.push(Math.random()*8192|0);const h=k*f/o.color;peso.push((k===1?.8:1)/Math.pow(k,.35)/(1+h*h*h))}
  for(let i=0;i<d.length;i+=B){const t=i/SR,at=1-Math.exp(-t/o.at),pr=at*(o.sos+(1-o.sos)*Math.exp(-t/.2))*(1+.07*aire(.02)),vib=o.vib*Math.min(1,Math.max(0,(t-.3)/.4))*Math.sin(TAU*o.hz*t),dp=f*(1+vib+.0022*tono(.015)-o.sube*Math.exp(-t/.022))/SR,m=Math.min(B,d.length-i);
   for(let k=0;k<K;k++)des[k]=(peso[k]*Math.pow(pr,1+o.lento*k)-va[k])/B;
   for(let j=0;j<m;j++){let x=0;for(let k=0;k<K;k++){va[k]+=des[k];x+=va[k]*SENO[((p*(k+1)*8192)+fase[k])&8191]}p+=dp;if(p>=1)p-=1;d[i+j]=x+z[i+j]*o.aire*pr*(1+2*Math.exp(-t/.03))}}
  return nivel(d,1)}
 function cuerda(n,s,o){ // cuerda pulsada: una línea de retardo que se va apagando
  const d=hueco(s),f=hz(n),per=SR/f-.5,N=Math.floor(per-.2),fr=per-N,C=(1-fr)/(1+fr),L=new Float32Array(N),rho=10**(-3/(f*o.dura));let m=0,y=0;
  for(let i=0;i<N;i++){L[i]=(i<N*o.pua?1:0)+ruido()*o.roce}
  for(let v=0;v<2;v++)for(let i=0;i<N;i++){y+=o.brillo*(L[i]-y);L[i]=y}
  for(let i=0;i<N;i++)m+=L[i]/N;for(let i=0;i<N;i++)L[i]-=m;
  let p=0,ant=0,ax=0,ay=0;
  for(let i=0;i<d.length;i++){const x=L[p],z=rho*.5*(x+ant);ant=x;const a=C*z+ax-C*ay;ax=z;ay=a;L[p]=a;p=p+1<N?p+1:0;d[i]=x}
  nivel(d,1);const ch=o.chasca?filtro(hueco(.03).map((_,i)=>ruido()*Math.exp(-i/SR/.005)),2600,'banda',.8):null;
  for(let i=0;i<d.length;i++)d[i]=Math.tanh((d[i]+(ch&&i<ch.length?ch[i]*o.chasca:0))*o.sat);
  if(o.tapa){filtro(filtro(d,o.tapa,'bajo',.6),o.tapa*1.25,'bajo',.7);const c=filtro(d.slice(),o.caja,'banda',.8);for(let i=0;i<d.length;i++)d[i]+=.7*c[i]}
  return nivel(d,1)}
 function rhodes(n,fuerte){ // lámina y diapasón, con más mordiente al tocar fuerte
  const s=ligero?1.3:1.7,d=hueco(s),f=hz(n),agudo=(n-48)/40,cae=1.6-.9*agudo,I=(fuerte?1.25:.6)*(1-.5*agudo),va=deriva(),gol=filtro(hueco(.05).map((_,i)=>ruido()*Math.exp(-i/SR/.008)),650,'bajo',.7);let p=0;
  for(let i=0;i<d.length;i++){const t=i/SR;if(!(i&31))p+=va(.02)*.0004;const x=TAU*f*t+p,l=Math.sin(x+(I*Math.exp(-t/.35)+.16)*Math.sin(x)),y=l*Math.exp(-t/cae)+(f*7.1<SR*.4?Math.sin(7.1*x)*(fuerte?.05:.025)*Math.exp(-t/.03):0);
   d[i]=(y+.18*(y*y-.5*Math.exp(-2*t/cae))+(i<gol.length?gol[i]*.5:0))*Math.min(1,t/.004)}
  return nivel(filtro(d,4800,'bajo',.6),1)}
 function modos(s,N,f0,f1,cae,o){ // plato: muchas resonancias sin relación entre sí; las agudas mueren antes
  const d=hueco(s);N=ligero?N>>1:N;for(let j=0;j<N;j++){const f=f0*(f1/f0)**((j+Math.random())/N);if(f>SR*.45)continue;const g=(f<o.centro?f/o.centro:o.centro/f)**.7*(.4+Math.random()),c=Math.exp(-1/(SR*cae*(.5+Math.random())*Math.sqrt(f0/f*3))),dp=f/SR*8192;let a=g,p=Math.random()*8192,n=0;
   for(let i=0;i<d.length&&a>.0008;i++){d[i]+=a*SENO[p&8191];p+=dp;if(p>=8192)p-=8192;a*=c}}
  nivel(d,1);const z=filtro(filtro(hueco(s).map((_,i)=>ruido()*Math.exp(-i/SR/(cae*o.zc))),o.zf,'banda',.5),o.zf*.5,'alto',.7);nivel(z,1);
  for(let i=0;i<d.length;i++){const t=i/SR;d[i]=(d[i]+z[i]*o.z)*Math.min(1,t/(o.at||.0008))}
  return nivel(filtro(d,o.tapa||9500,'bajo',.6),1)}
 function parche(s,f0,f1,baja,cae,o){ // tambor: golpe que baja de tono, modos del parche y maza de fieltro
  const d=hueco(s),mz=filtro(hueco(.04).map((_,i)=>ruido()*Math.exp(-i/SR/.006)),o.maza,'bajo',.7),q=1+ruido()*.012;nivel(mz,1);let p=0;
  for(let i=0;i<d.length;i++){const t=i/SR,f=q*(f1+(f0-f1)*Math.exp(-t/baja));p+=f/SR;d[i]=Math.tanh(1.2*(Math.sin(TAU*p)*Math.exp(-t/cae)+.32*Math.sin(TAU*p*1.59)*Math.exp(-t/cae*2.4)+.2*Math.sin(TAU*p*2.14+1)*Math.exp(-t/cae*3.4)+.1*Math.sin(TAU*p*2.65+2)*Math.exp(-t/cae*5)+(i<mz.length?mz[i]*o.gol:0)))*Math.min(1,t/.0012)}
  return nivel(d,1)}
 function caja(s,cuerpo,bord,cae){ // parche afinado más bordonera, que suena un instante después y se apaga sola
  const d=hueco(s),q=1+ruido()*.015,z=filtro(filtro(hueco(s).map((_,i)=>ruido()*Math.min(1,i/SR/.003)*(Math.exp(-i/SR/cae)+.25*Math.exp(-i/SR/(cae*2.4)))),900,'alto',.6),7000,'bajo',.55),pa=filtro(hueco(.012).map((_,i)=>ruido()*Math.exp(-i/SR/.0025)),2400,'banda',.6);nivel(z,1);nivel(pa,1);
  const M=[[192,1,.075],[283,.55,.055],[351,.25,.04],[422,.3,.035],[566,.22,.028],[748,.14,.02]];
  for(let i=0;i<d.length;i++){const t=i/SR;let x=0;for(const [f,a,c] of M)x+=a*Math.exp(-t/c)*Math.sin(TAU*q*f*(t+.0016*(1-Math.exp(-t/.01))));d[i]=Math.tanh(cuerpo*x+z[i]*bord+(i<pa.length?pa[i]*.25:0))}
  return nivel(d,1)}
 const VARIANTES={cascabel:3,caja:3,roce:3,char:3,ride:2,bombo:2}; // golpes parecidos pero nunca iguales
 const SON={
  bombo:()=>parche(.32,118,54,.022,.1,{maza:2300,gol:.32}),
  caja:()=>caja(.3,.62,.5,.07),roce:()=>caja(.14,.42,.4,.03),
  aro:()=>{const d=hueco(.1);for(let i=0;i<d.length;i++){const t=i/SR;d[i]=Math.sin(TAU*415*t)*Math.exp(-t/.02)+.6*Math.sin(TAU*1130*t)*Math.exp(-t/.011)+.3*Math.sin(TAU*1980*t)*Math.exp(-t/.006)}return nivel(d,1)},
  char:()=>modos(.11,26,1900,11000,.03,{centro:5200,z:.7,zc:.7,zf:6200,tapa:11500}),charA:()=>modos(.42,34,1500,11000,.16,{centro:4800,z:.7,zc:.8,zf:5600,tapa:11500}),
  ride:()=>modos(ligero?.6:.95,36,420,9500,.4,{centro:3000,z:.22,zc:.12,zf:4800,tapa:10500}),plato:()=>modos(ligero?1:1.8,44,380,10000,.75,{centro:2900,z:.75,zc:.55,zf:4200,tapa:9500,at:.004}),
  tomA:()=>parche(.38,232,176,.03,.13,{maza:2600,gol:.22}),tomM:()=>parche(.42,176,130,.035,.15,{maza:2300,gol:.22}),tomG:()=>parche(.52,126,90,.04,.19,{maza:2000,gol:.22}),
  huevo:()=>{const d=hueco(.09);for(let i=0;i<d.length;i++){const t=i/SR;d[i]=ruido()*(t<.03?t/.03:Math.exp(-(t-.03)/.014))}return nivel(filtro(d,5000,'banda',.7),1)},
  cascabel:()=>modos(.2,30,3600,9800,.05,{centro:6000,z:.3,zc:.8,zf:6500,tapa:9500,at:.006}),
  mudo:()=>{const d=hueco(.05);for(let i=0;i<d.length;i++){const t=i/SR;d[i]=ruido()*Math.exp(-t/.009)+Math.sin(TAU*95*t)*Math.exp(-t/.015)}return nivel(filtro(d,900,'banda',.5),1)},
  dedo:n=>cuerda(n,1.2,{pua:.31,brillo:.11,roce:.01,dura:2.8,sat:1.25,tapa:2100,caja:600}),
  slap:n=>cuerda(n,1.1,{pua:.21,brillo:.32,roce:.03,dura:3,sat:1.35,chasca:.14,tapa:3800,caja:750}),
  pop:n=>cuerda(n,.7,{pua:.14,brillo:.45,roce:.04,dura:1.9,sat:1.3,chasca:.22,tapa:4200,caja:800}),
  rho:n=>rhodes(n,0),rhoF:n=>rhodes(n,1),
  guit:n=>cuerda(n,1.9,{pua:.27,brillo:.3,roce:.025,dura:4.5,sat:1.9,chasca:.05,tapa:3900,caja:700}),
  flis:n=>soplo(n,1.9,{at:.032,sos:.82,lento:.32,color:1350,aire:.035,vib:.006,hz:4.9,sube:.018}),
  metal:n=>soplo(n,1.3,{at:.018,sos:.75,lento:.2,color:1850,aire:.03,vib:.003,hz:5.1,sube:.028})
 };
 const PASO=()=>ligero?4:3; // se calcula una nota de cada tres o cuatro; las vecinas la reproducen algo más rápida o lenta
 const RANGO={dedo:[27,54],slap:[27,54],pop:[39,66],rho:[48,90],rhoF:[48,90],guit:[60,90],flis:[57,90],metal:[54,90]};
 const banco=new Map();let gasto=0,hecho=0;
 function memoria(d){let b;try{b=new AudioBuffer({length:d.length,sampleRate:SR,numberOfChannels:1})}catch(e){b=A().createBuffer(1,d.length,SR)}b.copyToChannel(d,0);return b} // los Safari antiguos solo lo crean desde el contexto
 const turnos={};
 function sonido(k,n,w){
  if(!SR)SR=ligero?24000:44100;
  const p=PASO(),b=n===undefined?(w===undefined?(turnos[k]=((turnos[k]||0)+1)%(VARIANTES[k]||1)):w):Math.round(n/p)*p,c=k+b;let x=banco.get(c);
  if(!x){const t=performance.now(),d=SON[k](b);x=memoria(d);banco.set(c,x);
   gasto+=performance.now()-t;hecho+=d.length/SR;if(!ligero&&hecho>8&&gasto/hecho>45)aligera()} // tarda demasiado: equipo modesto
  return[x,n===undefined?1:2**((n-b)/12)]}
 let cola=null;
 function prepara(){ // deja las notas listas poco a poco, sin parar la pantalla
  if(cola)return;cola=[];for(const k in SON){const r=RANGO[k],p=PASO();if(!r)for(let w=0;w<(VARIANTES[k]||1);w++)cola.push([k,undefined,w]);else if(!(ligero&&k==='rhoF'))for(let n=Math.round(r[0]/p)*p;n<=r[1];n+=p)cola.push([k,n])}
  const f=()=>{const x=cola.shift();if(!x)return;sonido(...x);setTimeout(f,25)};setTimeout(f,300)}

 /* ---------- instrumentos ---------- */
 function peldano(m,bus,v){ // los golpes no llevan nodo propio: comparten ganancias fijas, en escalones de 1,5 dB
  const e=Math.max(-26,Math.round(Math.log10(Math.max(v,1e-4))*20/1.5)),k=bus+e;let g=m.pel[k];if(!g){g=m.pel[k]=m.a.createGain();g.gain.value=10**(e*1.5/20);g.connect(m[bus])}return g}
 function suena(m,bus,k,n,t,v,dur,rel,op){
  const a=m.a,[b,r]=sonido(k,n),s=a.createBufferSource();let fin=t+b.duration/r;s.buffer=b;s.playbackRate.value=r*(op&&op.az||1);
  if(op&&op.de){s.playbackRate.setValueAtTime(r*2**(op.de/12),t);s.playbackRate.exponentialRampToValueAtTime(r,t+.05)}
  if(op&&op.vib)s.playbackRate.setValueAtTime(r,t+.12);if(op&&op.vib)for(let u=.2,j=0;u<Math.min(dur,1.2);u+=.09,j++)s.playbackRate.linearRampToValueAtTime(r*(j%2?1:1+.0045*Math.min(1,u*1.6)),t+u); // vibrato de la mano izquierda
  if(op&&op.cae){s.playbackRate.setValueAtTime(r,t+dur*.5);s.playbackRate.exponentialRampToValueAtTime(r*.7,t+dur+rel)}
  s.start(t);if(!dur){s.connect(peldano(m,bus,v));m.vivas.push([fin+.1,s]);return}
  const g=a.createGain();g.gain.value=v;if(t+dur<fin){g.gain.setTargetAtTime(0,t+dur,rel/3);fin=Math.min(fin,t+dur+rel*2);s.stop(fin)}
  s.connect(g);g.connect(m[bus]);m.vivas.push([fin+.1,s,g])}
 const az=()=>({az:.97+R()*.06});
 const I={
  bombo:(m,t,v)=>suena(m,'bat','bombo',undefined,t,v*.39),
  caja:(m,t,v)=>suena(m,'bat',v<.3?'roce':'caja',undefined,t,v<.3?v*.7:v*.52,0,0,az()),
  aro:(m,t,v)=>suena(m,'bat','aro',undefined,t,v*.24),
  char:(m,t,v)=>suena(m,'pla','char',undefined,t,v*.4,0,0,az()),
  abierto:(m,t,v)=>suena(m,'pla','charA',undefined,t,v*.32,.16,.06),
  ride:(m,t,v)=>suena(m,'pla2','ride',undefined,t,v*.34,0,0,az()),
  plato:(m,t,v)=>suena(m,'pla2','plato',undefined,t,v*.34),
  huevo:(m,t,v)=>suena(m,'pla2','huevo',undefined,t,v*.3,0,0,az()),
  cascabel:(m,t,v)=>suena(m,'pla2','cascabel',undefined,t,v*.17,0,0,az()),
  tom:(m,t,v,k)=>suena(m,'bat','tom'+k,undefined,t,v*.4),
  bajo:(m,t,n,d,v,k)=>k==='mudo'?suena(m,'baj','mudo',undefined,t,v*.2,0,0,az()):suena(m,'baj',k,n,t,v*(k==='pop'?.23:k==='slap'?.27:.29),d,.05),
  rhodes:(m,t,ns,d,v)=>ns.forEach((n,i)=>suena(m,'rho',v>.75&&!ligero?'rhoF':'rho',n,t+i*.005,v*.18,d,.2)),
  metal:(m,t,ns,d,v,cae)=>ns.forEach((n,i)=>suena(m,i%2?'met':'met2','metal',n,t+R()*.012,v*.17,d,cae?.22:.07,cae?{cae}:null)),
  colchon:(m,t,ns,d,v)=>ns.forEach((n,i)=>suena(m,i%2?'met':'met2','flis',n,t+R()*.03,v*.085,d,.4)),
  solo:(m,t,n,d,v,k,de)=>suena(m,'lea',k==='rhodes'?(ligero?'rho':'rhoF'):k,n,t+R()*.008,v*({guit:.36,flis:.34,rhodes:.36}[k]),d,.12,{de,vib:k==='guit'&&d>.32})
 };

 /* ---------- armonía: v = voces, e = escala, q = quinta, s = séptima, t = tercera (o cuarta) ---------- */
 const TIPO={
  'm9':{v:[3,7,10,2],e:[0,2,3,5,7,9,10],q:7,s:10,t:3},'m11':{v:[5,10,3,7],e:[0,2,3,5,7,9,10],q:7,s:10,t:3},
  '^9':{v:[4,7,11,2],e:[0,2,4,6,7,9,11],q:7,s:11,t:4},'^#':{v:[4,11,2,6],e:[0,2,4,6,7,9,11],q:7,s:11,t:4},
  '13':{v:[4,10,2,9],e:[0,2,4,5,7,9,10],q:7,s:10,t:4},'13s':{v:[5,10,2,9],e:[0,2,4,5,7,9,10],q:7,s:10,t:5},
  'alt':{v:[4,8,10,3],e:[0,1,3,4,6,8,10],q:8,s:10,t:4},'m7b5':{v:[3,6,10,0],e:[0,2,3,5,6,8,10],q:6,s:10,t:3}};
 const NOTA={C:0,Db:1,D:2,Eb:3,E:4,F:5,Gb:6,'F#':6,G:7,Ab:8,A:9,Bb:10,B:11};
 function acordes(txt){ // "Dm9|Em7b5 A7alt": un acorde por compás o dos, con las voces enlazadas por el camino más corto
  let pr=[56,60,64,67];return txt.split('|').map(c=>c.trim().split(' ').map(x=>{
   const [,no,ti]=x.match(/^([A-G][b#]?)(.+)$/),r=NOTA[no],T=TIPO[ti==='7alt'?'alt':ti];let me=null,mc=1e9;
   const pcs=T.v.map(y=>mod(y+r)).sort((a,b)=>a-b);
   for(let o=3;o<6;o++)for(let k=0;k<4;k++){const w=pcs.map((p,i)=>p+12*(o+(i<k?1:0))+12).sort((a,b)=>a-b);if(w[0]<51||w[3]>72)continue;
    const c=w.reduce((s,y,i)=>s+Math.abs(y-pr[i]),0)+(w[3]-w[2]<2?16:0)+(w[1]-w[0]<2||w[2]-w[1]<2?7:0)+Math.abs(w[0]-56)*.4;if(c<mc){mc=c;me=w}}
   pr=me;const e=T.e.map(y=>mod(y+r)),tn=me.map(mod);
   return{n:x,r,b:r+(r<7?36:24),v:me,e,tn,firmes:e.filter(p=>!tn.includes(mod(p-1))),q:T.q,s:T.s,t:T.t}}))}
 const vecina=(n,ps)=>{for(let d=0;d<7;d++){if(ps.includes(mod(n+d)))return n+d;if(ps.includes(mod(n-d)))return n-d}return n};
 const debajo=(n,ps,k)=>{const o=[];for(let x=n-3;o.length<k&&x>n-20;x--)if(ps.includes(mod(x))&&(!o.length||o[o.length-1]-x>2))o.push(x);return o};

 /* ---------- partituras ----------
    c: acordes · m: melodía ("paso nota duración", dieciséis pasos por compás)
    bat, bajo, rho: patrón de cada músico · met: papel de los metales · solo: quién improvisa
    entra: compás en que se suma cada uno · din: fuerza */
 const P_A='Dm9|G13|Bb^#|C13s|Dm9|G13|Eb^#|A7alt';
 const P_M='0 a4 2,3 c5 1,6 d5 4,11 f5 1,12 e5 2,14 c5 2|0 d5 3,4 b4 1,6 g4 4|0 a4 2,3 c5 1,6 d5 4,11 f5 1,12 e5 2,14 d5 2|0 d5 3,4 c5 1,6 g5 6|0 a4 2,3 c5 1,6 d5 4,11 f5 1,12 a5 2,14 g5 2|0 e5 3,4 g5 1,6 d5 2,8 b4 4|0 d5 2,3 f5 1,6 g5 4,11 a5 1,12 f5 2,14 g5 2|0 a5 2,3 g5 1,6 f5 6';
 const P_N='F^9|G13s|Em11|A7alt|Dm9|Bb^#|Gm9|C13s';
 const P_O='2 c5 2,4 e5 5,10 d5 1,11 c5 1,12 a4 4|0 d5 3,4 c5 1,6 a4 2,8 d5 6|2 b4 2,4 d5 5,10 e5 1,11 d5 1,12 b4 4|0 c5 3,4 bb4 1,6 g4 2,8 eb5 2,10 f5 4|0 e5 6,6 d5 1,7 c5 1,8 a4 4,12 c5 2,14 d5 2|0 e5 3,4 d5 1,6 a5 6|0 g5 3,4 f5 1,6 d5 4,12 a4 2,14 d5 2|0 c5 3,4 d5 1,6 g4 8';
 const P_T='Em11|Em11|F^#|Em11|Gm9|Bb^#|F#m7b5|B7alt';
 const P_U='4 b4 1,6 d5 1,7 e5 4|4 b4 1,6 d5 1,7 g5 2,10 e5 3|4 b4 1,6 e5 1,7 g5 4|0 e5 1,3 d5 1,6 b4 4|4 d5 1,6 f5 1,7 a5 4|4 d5 1,6 e5 1,7 a5 2,10 g5 3|4 c5 1,6 e5 1,7 a5 4|0 g5 1,3 a5 1,6 g5 1,8 d5 6';
 const T={
  intro:{bpm:118,sw:.05,vol:.76,vuelve:1,f:[
   {n:'Introducción',c:'Dm9|Dm9|Bb^#|C13s',bat:'funk',bajo:'portada',rho:'funk',met:'golpes',entra:{bat:1,rho:2,met:2},din:.9,fill:1},
   {n:'Tema',c:P_A,m:P_M,voz:'guit',bat:'funk',bajo:'portada',rho:'funk',met:'contesta',din:.95,fill:1},
   /* guiños de Navidad: melodías antiguas de dominio público con acordes de la banda */
   {n:'Guiño: Jingle Bells (1857)',c:'Dm9|Bb^#|Dm11|C13s',m:'0 a5 3,4 a5 3,8 a5 6|0 a5 3,4 a5 3,8 a5 6|0 a5 3,4 c6 3,8 f5 5,14 g5 2|0 a5 8',voz:'guit',bat:'funk',bajo:'portada',rho:'funk',met:'bloque',din:.95,fill:1},
   {n:'Puente',c:'Bb^#|Am11|Gm9|C13|F^#|Db^#|Eb^#|Em7b5 A7alt',m:'0 a5 6,6 g5 2,8 d5 6,14 c5 2|0 e5 10,12 g5 2,14 a5 2|0 a5 6,6 g5 2,8 f5 6,14 d5 2|0 e5 8,10 g5 2,12 a5 4|0 g5 6,6 a5 2,8 b5 6,14 a5 2|0 g5 6,6 f5 2,8 eb5 6,14 f5 2|0 g5 6,6 a5 2,8 d6 6|0 d6 3,4 bb5 3,8 c6 3,12 f5 4',voz:'flis',bat:'medio',bajo:'largo',rho:'largo',met:'colchon',din:.85,fill:1},
   {n:'Corte del solista',c:'Gm9|A7alt',bat:'parada',bajo:'parada',rho:'parada',solo:'guit',din:1,fill:2},
   {n:'Solo',c:P_A,solo:'guit',bat:'ride',bajo:'anda',rho:'funk',din:.95,fill:1},
   {n:'Solo con metales',c:P_A,solo:'guit',bat:'ride',bajo:'portada',rho:'funk',met:'golpes',din:1,fill:1,sube:1},
   {n:'Unísono',c:'Dm9|A7alt',m:'0 d5 1,1 f5 1,2 g5 1,3 a5 1,6 c6 1,7 a5 1,10 g5 1,11 f5 1,14 d5 1|0 c6 1,3 bb5 1,6 g5 1,8 f5 3',voz:'guit',bat:'unisono',bajo:'unisono',met:'bloque',din:1,fill:2},
   {n:'Guiño: Adeste fideles (s. XVIII)',c:'Bb^9|C13s|Dm11 Gm11|F^9',m:'0 f5 7,8 c5 3,12 f5 4|0 g5 7,8 c5 6|0 a5 3,4 g5 3,8 a5 3,12 bb5 4|0 a5 7,8 g5 6',voz:'flis',bat:'medio',bajo:'largo',rho:'suave',met:'bloque',din:.95,fill:1},
   {n:'Vuelta al tema',c:P_A,m:P_M,voz:'guit',bat:'funk',bajo:'portada',rho:'funk',met:'bloque',din:1,fill:1},
   {n:'Vampiro',c:'Dm9|G13|Dm9|A7alt',solo:'rhodes',bat:'funk',bajo:'portada',rho:'poco',met:'golpes',din:.85,fill:1}]},
  ambiente:{bpm:96,sw:.13,vol:.63,vuelve:1,f:[
   {n:'Introducción',c:'F^9|G13s|F^9|C13s',bat:'suave',bajo:'nube',rho:'suave',entra:{bat:1,bajo:1},din:.8},
   {n:'Tema',c:P_N,m:P_O,voz:'flis',bat:'suave',bajo:'nube',rho:'suave',din:.85,fill:1},
   {n:'Guiño: Noche de paz (1818)',c:'F^9|Dm9|C13|Bb^9',m:'0 c5 6,6 d5 2,8 c5 3,12 a4 4|0 c5 6,6 d5 2,8 c5 3,12 a4 4|0 g5 7,8 g5 3,12 e5 4|0 f5 7,8 f5 3,12 c5 4',voz:'flis',bat:'suave',bajo:'largo',rho:'suave',met:'colchon',din:.85,fill:1},
   {n:'Solo de Rhodes',c:P_N,solo:'rhodes',bat:'suave',bajo:'nube',rho:'poco',met:'colchon',din:.85,fill:1},
   {n:'Puente',c:'Db^#|Ab^9|Gb^#|F13s|Bbm9|Eb13|Ab^9|Gm7b5 C7alt',m:'0 c5 4,4 eb5 4,8 g5 6,14 f5 2|0 eb5 10,12 c5 2,14 bb4 2|0 f5 4,4 ab5 4,8 c6 6,14 bb5 2|0 g5 8,8 f5 2,10 c5 2,12 d5 4|0 c5 4,4 f5 4,8 ab5 6,14 g5 2|0 g5 8,8 f5 2,10 eb5 2,12 c5 4|0 eb5 4,4 g5 4,8 bb5 8|0 bb5 3,4 f5 3,8 eb5 4,12 ab4 4',voz:'flis',bat:'medio',bajo:'largo',rho:'largo',met:'colchon',din:.85,fill:1},
   {n:'Vuelta al tema',c:P_N,m:P_O,voz:'flis',bat:'suave',bajo:'nube',rho:'suave',met:'contesta',din:.9,fill:1},
   {n:'Corte del solista',c:'Dm9|C13s',bat:'parada',bajo:'parada',rho:'parada',solo:'flis',din:.85,fill:2},
   {n:'Solo de fliscorno',c:P_N,solo:'flis',bat:'ride',bajo:'anda',rho:'suave',din:.85,fill:1}]},
  tension:{bpm:108,sw:.03,vol:.84,vuelve:1,f:[
   {n:'Introducción',c:'Em11|Em11',bat:'sigilo',bajo:'acecho',rho:'pulso',entra:{rho:1},din:.75},
   {n:'Tema',c:P_T,m:P_U,voz:'flis',bat:'sigilo',bajo:'acecho',rho:'pulso',din:.8,fill:1},
   {n:'Puente',c:'Em9|Eb^#|Dm9|Db^#|C^#|Bm11|Am9|B7alt',m:'0 f#5 6,8 b4 6|0 f5 6,8 a4 6|0 e5 6,8 a4 6|0 eb5 6,8 g4 6|0 d5 6,8 f#5 6|0 e5 6,8 a5 6|0 g5 6,8 b5 6|0 a5 4,4 g5 4,8 d5 6',voz:'flis',bat:'marcha',bajo:'acecho',rho:'pulso',met:'colchon',din:.85,fill:1},
   {n:'Solo',c:P_T,solo:'rhodes',bat:'marcha',bajo:'acecho',rho:'poco',met:'golpes',din:.85,fill:1},
   {n:'Unísono',c:'Em11|B7alt',m:'0 e5 1,1 g5 1,3 a5 1,4 b5 1,7 d6 1,8 b5 1,11 a5 1,12 g5 1,14 e5 1|0 g5 1,3 a5 1,6 g5 1,8 d5 4',voz:'guit',bat:'unisono',bajo:'unisono',met:'bloque',din:.9,fill:2},
   {n:'Vuelta al tema',c:P_T,m:P_U,voz:'guit',bat:'marcha',bajo:'acecho',rho:'pulso',met:'contesta',din:.9,fill:1}]}
 };
 /* batería, dos compases: X acento, x normal, g suave, o abierto */
 const BAT={
  funk:{k:'X..x...x..x.....|X..x..x...x..x..',s:'....X..g.g..X..g|....X..g.g.g.Xg.',h:'xgxgxgxgxgxgxgog|xgxgxgxgxgxgxgxg',j:'x.g.x.g.x.g.x.g.|x.g.x.g.x.g.x.gg'},
  ride:{k:'X......x..x.....|X..x......x...x.',s:'....X..g.g..X...|....X..g.g..X.g.',r:'X.xgX.xgX.xgX.xg|X.xgX.xgX.xgX.xg',j:'....x.......x...|....x.......x...'},
  medio:{k:'X......x..x.....|X.....x...x..x..',s:'...g....X.....g.|...g....X....g..',r:'X.x.x.x.X.x.x.x.|X.x.x.x.X.x.x.x.'},
  suave:{k:'X.....x...x.....|X.....x....x....',a:'....X.......X...|....X.......X..g',e:'xgxgxgxgxgxgxgxg|xgxgxgxgxgxgxgxg',h:'..x...x...x...x.|..x...x...x...o.',j:'x...x...x...x...|x...x...x...x.g.'},
  sigilo:{k:'X......x........|X......x..x.....',a:'...x..x.....x...|...x..x.....x..g',h:'x.g.x.g.x.g.x.g.|x.g.x.g.x.g.x.g.'},
  marcha:{k:'X..x...x..x.....|X..x...x..x...x.',s:'....X..g....X..g|....X..g.g..X...',h:'xgxgxgxgxgxgxgxg|xgxgxgxgxgxgxgog'},
  parada:{k:'X...............|X...............',s:'................|................',h:'....g...g...g...|....g...g.......'}};
 const REDOBLE=['........ssssmmgg','........s.shh.mg','..........ssshmg','........k.sk.sks','....s..ss.hhmmgg','........sgsgsshg'];
 /* bajo: R raíz, O octava, Q quinta, S séptima, T tercera, A paso al acorde siguiente, x nota muda. Con * va en pop */
 const BAJO={
  portada:'0R2 2x1 3O1* 5x1 6S1 7R2 10R1 11O1* 13S1 14Q2|0R2 3O1* 4x1 6T1 7Q2 10S1* 11x1 12R1 14A2',
  anda:'0R3 3Q1 4O2 6S1* 8R2 10x1 11Q1 12S2 14A2|0R2 2x1 3R1 4T2 7Q1 8O2* 11S1 12Q2 14A2',
  nube:'0R5 6Q1 7O3 11x1 12S2 14Q2|0R4 6R1 7Q3 10O2* 13x1 14A2',
  acecho:'0R2 3R1 6S1* 7R1 10Q2 14S1|0R2 3R1 6S1* 7R1 10T2 13x1 14A2',
  largo:'0R7 7Q1 8R4 14Q2|0R7 8O4 14A2',parada:'0R2|0R2'};
 const RHO={funk:'0 2,3 1,6 2,11 2|2 2,7 1,10 3',suave:'0 5,6 1,11 4|2 4,7 2,10 5',poco:'3 1,10 2|6 3',pulso:'3 1,6 1,14 1|3 1,10 2',largo:'0 13|0 7,8 6',parada:'0 1|0 1'};
 const lee=s=>s.split('|').map(c=>c.split(',').map(x=>x.trim().split(' ')).map(([i,n,d])=>d===undefined?[+i,+n]:[+i,NOTA[n[0].toUpperCase()+n.slice(1,-1)]+12*(+n.slice(-1)+1),+d]));
 const leeB=s=>s.split('|').map(c=>c.split(' ').map(x=>{const y=x.match(/^(\d+)([ROQSTAx])(\d+)(\*?)$/);return[+y[1],y[2],+y[3],y[4]]}));
 for(const k in BAT)for(const j in BAT[k])BAT[k][j]=BAT[k][j].split('|');
 for(const k in BAJO)BAJO[k]=leeB(BAJO[k]);for(const k in RHO)RHO[k]=lee(RHO[k]);
 for(const k in T)T[k].f.forEach(s=>{s.ac=acordes(s.c);s.mel=s.m?lee(s.m):null});
 const en=(s,b,i)=>{const c=s.ac[b%s.ac.length];return c[i>=8&&c[1]?1:0]};

 /* ---------- solista: frases de dos compases que nacen de un motivo, respiran y acaban en nota del acorde ---------- */
 const CEL=[[0,2,3],[0,3,4],[0,1,2,4],[0,2,4,5],[0,3,4,6],[0,2,3,6]],RAP=[[0,1,2,3,4],[0,1,2,3,5,6],[0,2,3,4,5,6]];
 const DIR=[[1,1,-1],[1,-2,1],[2,-1,-1],[-1,2,1],[-1,-1,2],[1,2,-1]];
 function improvisa(s){
  const n=s.ac.length,sal=Array.from({length:n},()=>[]),cel=elige(CEL),dir=elige(DIR),baja=s.solo==='rhodes'?-1:0;let nota=72+elige([0,2,4]),ini=elige([0,2,4]);
  const escala=(ac,x,p)=>{let y=x;const d=p<0?-1:1;for(let k=0;k<Math.abs(p);){y+=d;if(ac.e.includes(mod(y)))k++}return y};
  for(let f=0;f*2<n;f++){
   const lar=Math.min(2,n-f*2),tot=lar*16,arco=n<=2?1:f/(n/2-1||1),alto=(arco<.4?0:arco<.8?5:2)+baja+(s.sube?1:0),fuerte=arco>.4&&arco<.9;
   const cent=73+alto,trozos=fuerte?3:elige([2,2,3]),pon=[];let p=f%2?elige([ini,ini+2]):ini;
   for(let k=0;k<trozos;k++){
    const cl=k===2||(fuerte&&R()<.5)?elige(RAP):cel,vuelta=k%2&&R()<.35?-1:1;
    cl.forEach((q,j)=>{if(p+q<tot-9&&(!pon.length||p+q>pon[pon.length-1][0]))pon.push([p+q,j?dir[(j-1)%dir.length]*vuelta:k?elige([1,-1,2]):0])});p+=elige([6,8,8])}
   const ult=pon.length?pon[pon.length-1][0]:0,cierre=Math.min(ult+elige([2,2,3]),tot-7);
   pon.forEach(([i,m],k)=>{const ac=en(s,f*2+(i>>4),i&15);if(!k)nota=vecina(Math.round((nota+cent)/2),ac.tn);else nota=escala(ac,nota,m||1);
    if(nota>cent+7)nota=escala(ac,nota,-4);if(nota<cent-9)nota=escala(ac,nota,4);
    if(i%4===0)nota=vecina(nota,ac.tn);else if(i%2===0)nota=vecina(nota,ac.firmes);
    pon[k].push(nota)});
   if(cierre>ult){const ac=en(s,f*2+(cierre>>4),cierre&15);nota=vecina(nota+elige([-1,1,2]),ac.tn);pon.push([cierre,0,nota]);
    const u=pon[pon.length-2];if(u&&cierre-u[0]<=2&&u[0]%2&&R()<.4)u[2]=nota+elige([-1,1])} // aproximación cromática, siempre en parte débil
   pon.forEach(([i,,x],k)=>{const sig=pon[k+1],fin=!sig;let d=fin?Math.min(elige([4,5,6]),16-(i&15)):Math.min(sig[0]-i,4,16-(i&15));const cam=en(s,f*2+(i>>4),i&15)!==en(s,f*2+(i>>4),Math.min(15,(i&15)+d-1));if(cam)d=Math.max(1,8-(i&15));
    sal[f*2+(i>>4)].push([i&15,x,d,!k||fin?(R()<.45?elige([-2,-1]):0):0,fin||i%4===0?1:.82+R()*.12])})}
  return sal}

 /* ---------- mesa de mezclas: se monta una vez y se reutiliza ---------- */
 const pan=(a,x)=>{if(!a.createStereoPanner)return a.createGain();const p=a.createStereoPanner();p.pan.value=x;return p};
 function fondo(a,dest){ // compresor y sala, comunes
  const e=a.createGain(),c=a.createDynamicsCompressor(),s=a.createGain();const ag=a.createBiquadFilter();ag.type='highshelf';ag.frequency.value=5500;ag.gain.value=-1;
  c.threshold.value=-14;c.ratio.value=2;c.knee.value=14;c.attack.value=.025;c.release.value=.22;e.connect(ag);ag.connect(c);c.connect(dest);s.gain.value=.8;
  const r={a,e,sala:s,conv:null};if(!ligero){const n=Math.floor(a.sampleRate*.6),b=a.createBuffer(1,n,a.sampleRate),v=a.createConvolver(),d=b.getChannelData(0),j=a.createChannelMerger(2),dl=a.createDelay(.05);let y=0;
   for(let i=0;i<n;i++){const u=i/n;y+=(.5-.38*u)*((Math.random()*2-1)-y);d[i]=y*Math.exp(-5.2*u)*(1-u)*Math.min(1,Math.max(0,i/a.sampleRate-.009)/.012)}
   for(let j=0;j<7;j++)d[Math.floor(a.sampleRate*(.007+.006*j+Math.random()*.004))]+=(j%2?-1:1)*(.5-.05*j); // primeros rebotes de la sala
   v.channelCount=1;v.channelCountMode='explicit';v.buffer=b;dl.delayTime.value=.017;s.connect(v);v.connect(j,0,0);v.connect(dl);dl.connect(j,0,1);j.connect(e);r.conv=v}
  return r}
 function mesa(a,fo){
  const m={a,fo,vivas:[],pel:{},libre:0,o:a.createGain(),fx:a.createGain(),eco:a.createDelay(1)},fb=a.createGain(),fe=a.createBiquadFilter(),ge=a.createGain();
  fe.type='lowpass';fe.frequency.value=1800;fb.gain.value=.25;ge.gain.value=.3;m.fx.connect(m.eco);m.eco.connect(fe);fe.connect(fb);fb.connect(m.eco);fe.connect(ge);ge.connect(m.o);
  if(fo.conv)m.fx.connect(m.sa=a.createGain()),m.sa.connect(fo.sala);
  /* cada músico tiene su sitio y su parte de sala: la sala común los junta. La ecualización va ya en cada nota */
  const bus=(k,p,env)=>{const g=m[k]=a.createGain();let s=g;if(p){s=pan(a,p);g.connect(s)}s.connect(m.o);if(env){const w=a.createGain();w.gain.value=env;s.connect(w);w.connect(m.fx)}return s};
  bus('bat',0,.16);bus('pla',.42,.1);bus('pla2',-.42,.12);bus('baj');bus('met',-.5,.4);bus('met2',.5,.4);bus('lea',.08,.34);const r=bus('rho',.001,.24);
  if(!ligero&&r.pan){const l=a.createOscillator(),g=a.createGain();l.frequency.value=4.6;g.gain.value=.55;if(r.pan.automationRate)r.pan.automationRate='k-rate';l.connect(g);g.connect(r.pan);l.start();m.lfo=g} // trémolo estéreo del Rhodes
  m.o.gain.value=0;return m}
 function limpia(m){const t=m.a.currentTime;m.vivas=m.vivas.filter(([f,s,g])=>{if(f>t)return true;s.disconnect();if(g)g.disconnect();return false})}

 /* ---------- director: escribe cada compás y lo lanza poco antes de que suene ---------- */
 const lugar=(x,i)=>x.t0+(i+(i%2?x.p.sw*2:0))*x.s;
 function compas(x){
  const p=x.p,sec=p.f[x.f],n=sec.ac.length,b=x.b,par=b%2,ev=[],din=sec.din||1,h=()=>.88+R()*.24,ent=k=>!sec.entra||b>=(sec.entra[k]||0),pon=(i,f)=>ev.push([i,f]),ult=b===n-1;
  if(!b){x.solo=sec.solo?improvisa(sec):null;x.golpes=elige([['6 1,7 2','10 1,13 2'],['0 1,3 1,6 2','10 1,12 2'],['3 1,4 2','11 1,14 1']])}
  const red=sec.fill&&ult?elige(REDOBLE):sec.fill===1&&n>4&&b===n/2-1&&R()<.5?'.............shg':null,cor=red?red.search(/[^.]/):16;
  [0,8].forEach(i=>{const ac=en(sec,b,i);if(!i||ac!==en(sec,b,0))pon(i,t=>{x.ac.push([t,ac]);if(x.ac.length>8)x.ac.shift()})});
  const mel=sec.mel?sec.mel[b]:null;
  /* batería */
  if(!b&&x.vueltas&&sec.bat!=='parada')pon(0,(t,m)=>I.plato(m,t,din));
  if(ent('bat')){
   if(sec.bat==='unisono')mel.forEach(([i],k)=>i<cor&&pon(i,(t,m)=>{I.bombo(m,t,.85*din);if(k%2)I.caja(m,t,.55*din);if(!(k%3))I.abierto(m,t,din)}));
   else{const g=BAT[sec.bat],f={X:1,x:.75,g:.28,o:1};for(const v in g)[...g[v][par]].forEach((c,i)=>{if(c==='.'||(i>=cor&&v!=='h'))return;const q=f[c]*din*(v==='s'&&c==='g'?.8:1);
     if(ligero&&c==='g'&&v!=='s')return;if(c==='g'&&R()<.12)return;
     pon(i,(t,m)=>v==='k'?I.bombo(m,t,q*h()):v==='s'?I.caja(m,t,q*h()):v==='a'?I.aro(m,t,q*h()):v==='r'?I.ride(m,t,q*h()):v==='e'?I.huevo(m,t,q*h()):v==='j'?I.cascabel(m,t,q*h()):c==='o'?I.abierto(m,t,q):I.char(m,t,q*h()))})}
   if(red)[...red].forEach((c,i)=>c!=='.'&&pon(i,(t,m)=>{const v=(.45+.45*(i-cor)/(16-cor||1))*din;c==='s'?I.caja(m,t,v*h()):c==='k'?I.bombo(m,t,v):I.tom(m,t,v,{h:'A',m:'M',g:'G'}[c])}))}
  /* bajo */
  if(ent('bajo')){
   if(sec.bajo==='unisono')mel.forEach(([i,y,d])=>pon(i,(t,m)=>{let z=y-24;while(z>50)z-=12;I.bajo(m,t,z,d*x.s*.8,din,'slap')}));
   else{const l=BAJO[sec.bajo][par],a0=en(sec,b,0),a1=en(sec,b,8),sigS=ult?p.f[x.f+1<p.f.length?x.f+1:p.vuelve]:sec,sig=en(sigS,ult?0:b+1,0);let nuevo=a1!==a0;
    if(nuevo&&!l.some(y=>y[0]===8))pon(8,(t,m)=>I.bajo(m,t,a1.b,2*x.s,din,'slap'));
    l.forEach(([i,g,d,pop])=>{const ac=i<8?a0:a1;if(g==='x'){if(!ligero)pon(i,(t,m)=>I.bajo(m,t,0,0,din*h(),'mudo'));return}
     let y=ac.b;if(nuevo&&i===8)g='R';if(g==='O')y+=12;if(g==='Q')y+=ac.q;if(g==='S')y+=ac.s-(ac.b>38&&!pop?12:0);if(g==='T')y+=ac.t;if(g==='A')y=sig.b+(ac.b>sig.b||mod(sig.r-1)===mod(ac.r)?1:-1);if(y<28)y+=12;
     const k=pop?'pop':['nube','largo','acecho'].includes(sec.bajo)?'dedo':'slap';pon(i,(t,m)=>I.bajo(m,t,y,d*x.s*.88,din*h(),k))})}}
  /* Rhodes */
  if(sec.rho&&ent('rho'))RHO[sec.rho][par].forEach(([i,d])=>{if(sec.rho==='funk'&&R()<.12)return;const ac=en(sec,b,i),dd=ac===en(sec,b,Math.min(15,i+d-1))?d:8-i,q=din*(.62+R()*.3)*(sec.rho==='largo'?.9:1);pon(i,(t,m)=>I.rhodes(m,t,ac.v,Math.min(1.5,dd*x.s*.92),q))});
  /* melodía y solo */
  if(mel)mel.forEach(([i,y,d])=>pon(i,(t,m)=>I.solo(m,t,y,d*x.s*.92,din,sec.voz,d>3&&R()<.5?-1:0)));
  if(x.solo)x.solo[b].forEach(([i,y,d,de,v])=>pon(i,(t,m)=>I.solo(m,t,y,d*x.s*.92,din*v,sec.solo,de)));
  /* metales: contestan en los huecos, doblan en bloque, apoyan o sostienen */
  const voz=ac=>ac.v.slice(1).map(y=>y<59?y+12:y);
  if(sec.met&&ent('met')){
   if(sec.met==='contesta'){const fin=mel?Math.max(...mel.map(y=>y[0]+y[2])):0;(fin<=10?[[10,1],[12,1],[14,2,1]]:fin<=12?[[12,1],[14,2]]:[]).forEach(([i,d,c])=>pon(i,(t,m)=>I.metal(m,t,voz(en(sec,b,i)),d*x.s*.8,din*(.8+.04*(i-10)),c)))}
   if(sec.met==='golpes'&&(par||sec.sube||b===n-1))x.golpes[par].split(',').forEach(g=>{const [i,d]=g.split(' ').map(Number);if(ult&&i>=cor)return;pon(i,(t,m)=>I.metal(m,t,voz(en(sec,b,i)),d*x.s*.75,din*.72,d>1&&ult))});
   if(sec.met==='bloque')mel.forEach(([i,y,d])=>{const ac=en(sec,b,i);pon(i,(t,m)=>I.metal(m,t,[y-12,...debajo(y,ac.tn,ligero?1:2)],d*x.s*.85,din*.7))});
   if(sec.met==='colchon'){const dos=en(sec,b,0)!==en(sec,b,8);[0,...dos?[8]:[]].forEach(i=>pon(i,(t,m)=>I.colchon(m,t,voz(en(sec,b,i)),(dos?7:14)*x.s,din)))}}
  /* cuenta atrás: la banda aprieta en los últimos segundos */
  if(x.id==='tension')for(let i=0;i<16;i+=2)pon(i,(t,m)=>aprieta(x,m,t,i,en(sec,b,i)));
  ev.sort((u,v)=>u[0]-v[0]);return ev}
 function restan(x,t){if(x.fin!==undefined)return x.fin-t;try{return G&&G.hasta&&G.fase==='jugar'?(G.hasta-Date.now())/1000-(t-x.m.a.currentTime):0}catch(e){return 0}}
 function aprieta(x,m,t,i,ac){
  const q=restan(x,t);if(q<=0||q>12)return;const k=1-q/12,s=x.s; // k crece de 0 a 1
  if(!(i%4)){I.tom(m,t,.35+.5*k,'G');if(q<8)I.tom(m,t+s*1.5,.25+.4*k,'G')}
  const sube=[];for(let y=67;y<89;y++)if(ac.tn.includes(mod(y)))sube.push(y);
  I.solo(m,t,sube[Math.min(sube.length-1,Math.floor(k*sube.length))],s*1.2,.3+.4*k,'rhodes');
  if(q<8)for(let j=0;j<2;j++)I.char(m,t+j*s,.5+.5*k);
  if(q<4.5){for(let j=0;j<2;j++)I.caja(m,t+j*s,.3+.45*(1-q/4.5));if(!(i%4))I.metal(m,t,ac.v.slice(1).map(y=>y+12),s*1.5,.35+.4*(1-q/4.5))}}
 function nueva(a,m,id,t0,f){const p=T[id];return{a,m,id,p,s:60/p.bpm/4,t0,f:f||0,b:0,ev:null,j:0,ac:[],vueltas:0}}
 function avanza(x,hasta){ // lanza todo lo que suena antes de «hasta»
  for(;;){
   if(!x.ev){x.ev=compas(x);x.j=0}
   while(x.j<x.ev.length){const [i,f]=x.ev[x.j],t=lugar(x,i);if(t>=hasta)return;x.j++;f(Math.max(t+(i?R()*.005:0),x.a.currentTime),x.m)}
   if(x.t0+16*x.s>=hasta)return;
   x.t0+=16*x.s;x.ev=null;x.vueltas++;if(++x.b>=x.p.f[x.f].ac.length){x.b=0;if(++x.f>=x.p.f.length)x.f=x.p.vuelve}}}
 function ajusta(m,id,t,g){m.eco.delayTime.setValueAtTime(60/T[id].bpm*.75,t);[m.o,m.sa].forEach(n=>{if(!n)return;n.gain.cancelScheduledValues(t);n.gain.setValueAtTime(g,t)})}

 let E=null,base=null,mesas=[],donde={},tarde=0,ultimo=0;
 function aligera(){if(ligero)return;ligero=true;if(base&&base.conv){base.sala.disconnect();base.conv.disconnect();base.conv=null}mesas.forEach(m=>{if(m.lfo){m.lfo.disconnect();m.lfo=null}})}
 function coge(a){ // una mesa libre; si no queda, la que antes se retiró
  if(!base||base.a!==a){base=fondo(a,a.musica||a.destination);mesas=[]}
  const t=a.currentTime;let m=mesas.find(y=>y.libre<=t&&(!E||E.m!==y));if(!m&&mesas.length<3)mesas.push(m=mesa(a,base));
  if(!m)m=mesas.filter(y=>!E||E.m!==y).sort((u,v)=>u.libre-v.libre)[0];
  m.vivas.forEach(([,s,g])=>{try{s.stop()}catch(e){}s.disconnect();if(g)g.disconnect()});m.vivas=[];clearTimeout(m.quita);m.o.connect(base.e);return m}
 function para(sigue){ // se despide al llegar el siguiente pulso, sin cortar la nota
  if(!E)return 0;const x=E;E=null;clearInterval(x.iv);const a=x.a,m=x.m,t=a.currentTime,neg=x.s*4;donde[x.id]=x.b>1||x.f?x.f+1:x.f;
  let p=x.t0;if(sigue===true&&a.state==='running'){while(p<t+.06)p+=neg;while(p-neg>=t+.06)p-=neg}else p=t;
  [m.o,m.sa].forEach(n=>{if(n){n.gain.cancelScheduledValues(p);n.gain.setTargetAtTime(0,p,.09)}});m.libre=p+.7;
  m.vivas.forEach(v=>{if(v[0]>p+.65){v[0]=p+.65;try{v[1].stop(p+.65)}catch(e){}}});
  m.quita=setTimeout(()=>{m.o.disconnect();limpia(m)},(p-t+1.5)*1000);return p}
 function toca(id,otra,desde){
  const p=para(true),a=A();if(!a||!T[id])return;const m=coge(a),t=Math.max(p,a.currentTime+.08);ajusta(m,id,t,T[id].vol);
  let f=otra?0:donde[id]||0;if(f>=T[id].f.length)f=T[id].vuelve;if(['parada','unisono'].includes(T[id].f[f].bat))f++;if(desde!==undefined)f=desde; // cada vez que vuelve, sigue por la sección siguiente
  const x=E=nueva(a,m,id,t,f);
  const paso=()=>{if(a.state!=='running')return;const now=a.currentTime,le=!x.ev?x.t0:x.j<x.ev.length?lugar(x,x.ev[x.j][0]):x.t0+16*x.s;
   if(le<now-.05){x.t0+=now-le+.05;if(!document.hidden){if(now-ultimo>60)tarde=0;ultimo=now;if(++tarde>5)aligera()}} // el aparato se atasca: espera al pulso y aligera
   avanza(x,now+(document.hidden?2.5:.45));limpia(m)};
  paso();x.iv=setInterval(paso,110)}

 /* ---------- afinación para los efectos del juego ---------- */
 function acorde(at){if(!E||E.a.state!=='running')return null;const t=E.a.currentTime+(at||0);let r=null;for(const [u,ac] of E.ac)if(u<=t+.02||!r)r=ac;return r}
 function afina(f,at){const ac=acorde(at);if(!ac||f<200)return f;return hz(vecina(Math.round(69+12*Math.log2(f/440)),ac.tn))}
 const raiz=()=>{const ac=acorde();return ac?hz(ac.b+12):0};

 /* calcula un tema sin reproducirlo. op: {fin: segundo en que acaba la cuenta atrás, desde: sección, semilla, solo: bus que se escucha} */
 async function prueba(id,seg,op){
  op=op||{};const a=new OfflineAudioContext(2,44100*seg,44100),ma=maestro(a),fo=fondo(a,ma.musica),m=mesa(a,fo),x=nueva(a,m,id,.05,op.desde);let azar=R;
  if(op.semilla){let s=op.semilla;azar=()=>{s=s*16807%2147483647;return s/2147483647}}
  m.o.connect(fo.e);ma.musica.gain.value=op.volumen||1;ajusta(m,id,0,T[id].vol);if(op.solo)['bat','pla','pla2','baj','met','met2','lea','rho'].forEach(k=>{if(!op.solo.split(',').includes(k))m[k].gain.value=0});
  if(op.fin)x.fin=op.fin;
  const echa=h=>{const g=R;R=azar;try{avanza(x,h)}finally{R=g}};echa(1);
  if(a.suspend&&!op.junto)for(let t=.4;t<seg-.1;t+=.4)a.suspend(t).then(()=>{echa(Math.min(seg,t+.9));limpia(m);a.resume()});else echa(seg); // como en la partida: se programa poco antes de sonar
  return a.startRendering()}
 return{toca,para,I,T,prueba,prepara,afina,raiz,acorde,improvisa,aligera,TIPO,sonido,
  estado:()=>({ligero,notas:banco.size,megas:+([...banco.values()].reduce((s,b)=>s+b.length*4,0)/1048576).toFixed(1),msCalculo:Math.round(gasto),mesas:mesas.length,vivas:mesas.reduce((s,m)=>s+m.vivas.length,0),tarde,seccion:E&&E.p.f[E.f].n,compas:E&&E.b})}
})();

function music(id,otra){if(id&&!Banda.T[id])return;if(id&&id===MUS.cur&&!otra)return;MUS.cur=id||null;if(id&&!S.muted)Banda.toca(id,otra);else Banda.para()}
