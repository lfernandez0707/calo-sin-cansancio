/* ================= ¿QUIÉN HACE MUUU?: los móviles en el centro de la mesa, cada uno con su sonido, y hay que coger el que hace el de la tele =================
   SuenaMotor son las cuentas, sin pantalla (pruebas/suena.cjs): el reparto de sonidos de cada ronda, quién acierta y el sensor que nota que levantan el móvil.
   SuenaVoz son los sonidos, hechos con WebAudio (nada grabado). Suena es el juego: va en directo (Fiesta.reg con directo:1) y usa Compas.
   Manda la tele: cada ronda corta es una máquina de pasos (posar → ver → suena → fin) con horas de Compas en G.d.r. El reparto de la ronda (qué suena en cada
   móvil) es el secreto: vive en G.sue, en la tele, y a cada móvil le llega solo lo suyo, cifrado para él (ECDH, como en el impostor).
   El móvil que habla no es el de quien juega: cada móvil manda con su id (el del aparato) la lista entera de veces que lo han cogido, [ronda, hora, quién],
   y la tele juzga cada una una sola vez. */
const SuenaMotor=(()=>{
 /* ---- los sonidos: id, quién es (para «¡Yo soy una gallina!»), lo que dice y su familia. Los de una familia se parecen: son los de las rondas liadas ---- */
 const SON=[['vaca','una vaca','¡Muuu!',0],['oveja','una oveja','¡Beee!',0],['cabra','una cabra','¡Meee!',0],['burro','un burro','¡Iii-aaa!',0],['cerdo','un cerdo','¡Oinc, oinc!',0],
  ['gallina','una gallina','¡Cococó!',1],['pato','un pato','¡Cuac!',1],['pajaro','un pajarito','¡Pío, pío!',1],['buho','un búho','¡Uh, uuuh!',1],
  ['perro','un perro','¡Guau!',2],['lobo','un lobo','¡Auuu!',2],['gato','un gato','¡Miau!',2],
  ['rana','una rana','¡Croac!',3],['abeja','una abeja','¡Bzzz!',3],['pedorreta','una pedorreta','¡Prrrt!',3],
  ['elefante','un elefante','¡Pruuu!',4],['tren','un tren','¡Chu, chu!',4],['sirena','una ambulancia','¡Nino, nino!',4]];
 const IDS=SON.map(x=>x[0]),de=id=>SON.find(x=>x[0]===id),fam=id=>(de(id)||[])[3];
 /* ---- tiempos, en ms de Compas ----
    POSA: lo menos que se espera a que dejen los móviles; ESPERA: lo más (PRIMERA, en la primera, que hay que probar el sonido). VE: la tele enseña y hace el sonido.
    FIJO y RUEDA: lo más que suena una ronda (con un sonido por móvil, o cambiando, con 2 o 3 móviles). FIN: el resultado. GRACIA: lo que vale aún coger tras cambiar */
 const T={POSA:2600,ESPERA:9000,PRIMERA:30000,VE:2100,FIJO:14000,RUEDA:16000,FIN:3200,NADIE:3600,GRACIA:380,CAMBIA:[4500,7000],HUECO:[1500,2300]};
 /* siete rondas que se van liando; la última vale doble. Con 2 o 3 móviles, en vez de cambiar a mitad, cambian todo el rato */
 const RONDAS=['ver','par','sil','rev','cam','mez','fin'],RONDAS3=['ver','par','sil','rev','ver','mez','fin'];
 const PAR=['par','mez','fin'],SIL=['sil','mez'],CAM=['cam','fin'],X=v=>v==='fin'?2:1;
 const dura=()=>RONDAS.length*(T.ESPERA+T.VE+T.RUEDA+T.NADIE+1500)+T.PRIMERA+20000;
 const azar=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,s=(s^s>>>7)*61|0),((s^s>>>14)>>>0)/4294967296);
 const mezcla=(l,R)=>l.map(x=>[R(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 /* los de cada ronda, sin repetir; en la del revés, la trampa (lo que suena en la tele) es otro de la misma familia si se puede */
 function elige(v,R=Math.random){const l=mezcla(IDS,R),o=[];v.forEach(q=>{const a=l.find(x=>!o.some(y=>y.a===x))||l[0];let tr='';if(q==='rev'){const f=l.filter(x=>x!==a&&fam(x)===fam(a));tr=f[0]||l.find(x=>x!==a)}o.push({a,tr})});return o}
 /* ---- el reparto de una ronda: qué suena en cada móvil y cuándo. Devuelve s: {id: [[desde, hasta, sonido, semilla], …]} y bu: [[id, desde, hasta]], cuándo hace cada uno el bueno.
    fones: los móviles que suenan; cand: los que pueden ser el bueno (vivos, en la mesa y con sonido). Con 3 o menos, el sonido cambia cada poco (rueda) ---- */
 function reparte({fones,cand,obj,v,tr='',R=Math.random,rueda}){
  const n=fones.length,ci=rueda??n<=3,mx=ci?T.RUEDA:T.FIJO,s={},bu=[],c=cand.filter(i=>fones.includes(i)),sd=()=>Math.floor(R()*1e6),uno=l=>l[Math.floor(R()*l.length)];
  const otros=IDS.filter(x=>x!==obj),cerca=mezcla(otros.filter(x=>fam(x)===fam(obj)),R),lejos=mezcla(otros.filter(x=>fam(x)!==fam(obj)),R);
  let pool=PAR.includes(v)?[...cerca,...lejos]:[...lejos,...cerca];if(tr)pool=[tr,...pool.filter(x=>x!==tr)];
  fones.forEach(i=>s[i]=[]);
  if(!ci){const g=c.length?uno(c):null;let k=0;fones.forEach(i=>s[i].push([0,mx,i===g?obj:pool[k++%pool.length],sd()]));if(g)bu.push([g,0,mx]);
   /* el bueno cambia de móvil: el sonido salta a otro y el de ese pasa al primero */
   if(g&&CAM.includes(v)){const q=c.filter(i=>i!==g);if(q.length){const g2=uno(q),tc=Math.round(T.CAMBIA[0]+R()*(T.CAMBIA[1]-T.CAMBIA[0])),sg=s[g2][0][2];s[g][0][1]=tc;s[g].push([tc,mx,sg,sd()]);s[g2][0][1]=tc;s[g2].push([tc,mx,obj,sd()]);bu[0][2]=tc;bu.push([g2,tc,mx])}}}
  else{/* rueda: a ratos el bueno está en un móvil y a ratos en ninguno; nunca en el primero, para que dé tiempo a escuchar */
   let t=0,j=0,ult=-9;const prev={};while(t<mx){const f=Math.min(mx,t+Math.round(T.HUECO[0]+R()*(T.HUECO[1]-T.HUECO[0]))),toca=c.length&&j>=1&&j-ult>=2&&(j-ult>=3||R()<.6),g=toca?uno(c):null;if(toca)ult=j;
    const usa=new Set(g?[obj]:[]),ini=Math.floor(R()*pool.length);fones.forEach(i=>{let x=obj;if(i!==g){x='';for(let k=0;k<pool.length&&!x;k++){const y=pool[(ini+k)%pool.length];if(!usa.has(y)&&y!==prev[i])x=y}x=x||pool[0]}usa.add(x);prev[i]=x;s[i].push([t,f,x,sd()])});
    if(g)bu.push([g,t,f]);t=f;j++}}
  return{s,bu,mx}}
 /* lo que suena en un móvil en t (ms desde que empieza a sonar) */
 const suena=(l,t)=>(l||[]).find(x=>t>=x[0]&&t<x[1])||null;
 /* ¿era el bueno? Vale cogerlo mientras hace el sonido bueno y un poco después de que cambie */
 const juzga=(bu,id,t)=>(bu||[]).some(x=>x[0]===id&&t>=x[1]&&t<x[2]+T.GRACIA);
 /* lo que manda un móvil: las veces que lo han cogido, [ronda, hora desde que empezó a sonar, quién] */
 /* lo que no vale se queda en su sitio como null: la tele cuenta por posición, así que una mala no estropea las siguientes */
 const limpia=c=>Array.isArray(c)&&c.length<=80?c.map(x=>Array.isArray(x)&&x.length===3&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<40&&Number.isFinite(x[1])&&x[1]>=0&&x[1]<=T.RUEDA+T.GRACIA+2000&&typeof x[2]==='string'&&x[2].length>0&&x[2].length<=40?[x[0],Math.round(x[1]),x[2]]:null):null;
 /* puntos: cada ronda ganada, 1; la final, 2. g: rondas ganadas */
 function puntos(r,ids){const x={},g={};ids.forEach(i=>{x[i]=0;g[i]=0});(r||[]).forEach(q=>{if(q.g&&x[q.g]!==undefined){x[q.g]+=X(q.v);g[q.g]++}});return{x,g}}

 /* ---- EL SENSOR: ¿lo han cogido de la mesa? ----
    Solo con un móvil que estaba quieto (arm). Cuenta como cogido, y nunca por un pico suelto:
     · que se incline más de INCLINA grados respecto a como estaba, durante INCLINA_MS;
     · que suba: la aceleración hacia arriba por encima de SUBE_A durante SUBE_MS y una velocidad hacia arriba de SUBE_V (integrada, con fuga);
     · que gire más de GIRA grados seguidos (lo arrastran girándolo, o lo cogen de canto).
    Un golpe en la mesa da picos de unas centésimas que se deshacen solos; el móvil de al lado o su propio altavoz, temblores pequeños.
    Vale con el signo de la aceleración del iPhone (al revés que Android): todo se mide respecto a cómo estaba en reposo. Sin ajustar con móviles de verdad */
 const L={QUIETO_W:14,QUIETO_A:.6,QUIETO_MS:550,INCLINA:14,INCLINA_MS:130,SUBE_A:.7,SUBE_MS:110,SUBE_V:.2,GIRA:26,FUGA:.35,SUAVE:.06};
 const nor=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],GR=180/Math.PI;
 const mano=()=>({r:null,gr:9.81,ls:null,qd:0,ti:0,vz:0,za:0,an:0,tp:0,arm:false,mesa:false,plano:false,inc:0});
 /* una medida: t en ms, a la aceleración con la gravedad (m/s²), w el giro (grados por segundo) o null. Devuelve 'coge', 'mesa' (vuelve a estar quieto) o '' */
 function siente(s,t,a,w){
  if(!a||!a.every(Number.isFinite))return'';const dt=s.tp?Math.max(0,Math.min(.05,(t-s.tp)/1000)):0;s.tp=t;const k=dt?1-Math.exp(-dt/L.SUAVE):1;
  s.ls=s.ls?s.ls.map((v,i)=>v+(a[i]-v)*k):a.slice();const ga=Math.hypot(a[0],a[1],a[2]),gw=w&&w.every(Number.isFinite)?Math.hypot(w[0],w[1],w[2]):0;
  const calma=gw<L.QUIETO_W&&Math.abs(ga-s.gr)<L.QUIETO_A&&(!s.arm||Math.acos(Math.max(-1,Math.min(1,pe(nor(s.ls),s.r))))*GR<6);
  let ev='';if(calma){if(!s.qd)s.qd=t;if(t-s.qd>=L.QUIETO_MS){/* en reposo: se aprende cómo está y cuánto pesa la gravedad aquí */const n=nor(s.ls),q=Math.hypot(...s.ls);s.r=s.r&&s.arm?nor(s.r.map((v,i)=>v+(n[i]-v)*.05)):n;s.gr=s.arm?s.gr+(q-s.gr)*.05:q;s.plano=Math.abs(s.r[2])>.82;if(!s.arm){s.arm=true;s.vz=0;s.an=0;s.za=0;s.ti=0}if(!s.mesa){s.mesa=true;ev='mesa'}}}else s.qd=0;
  if(!s.arm||!s.r)return ev;
  const inc=Math.acos(Math.max(-1,Math.min(1,pe(nor(s.ls),s.r))))*GR;s.inc=inc;if(inc>L.INCLINA){if(!s.ti)s.ti=t}else s.ti=0;
  const av=pe(a,s.r)-s.gr,f=dt?Math.exp(-dt/L.FUGA):1;s.vz=s.vz*f+av*dt;if(av>L.SUBE_A){if(!s.za)s.za=t}else s.za=0;s.an=s.an*f+gw*dt;
  if(s.ti&&t-s.ti>=L.INCLINA_MS||s.za&&t-s.za>=L.SUBE_MS&&s.vz>L.SUBE_V||s.an>L.GIRA){s.arm=false;s.mesa=false;s.qd=0;s.ti=0;s.za=0;s.vz=0;s.an=0;return'coge'}
  return ev}
 return{SON,IDS,de,fam,T,RONDAS,RONDAS3,PAR,SIL,CAM,X,dura,azar,mezcla,elige,reparte,suena,juzga,limpia,puntos,L,mano,siente}})();
if(typeof module!=='undefined')module.exports=SuenaMotor;

/* ================= LOS SONIDOS: todos hechos aquí, con WebAudio =================
   Cada uno es una voz (una onda con su tono, que pasa por formantes, como la boca) y ruido filtrado. Nada por debajo de 300 Hz cuenta: el altavoz de un móvil
   no da graves, así que la vaca vive de sus armónicos. toca(id, ctx, salida, cuándo, {p: tono, r: rapidez, n: veces}) programa uno y dice cuánto dura.
   No usa tone ni hit: esos se afinan con la música, pasan por el filtro de los efectos y sacuden la escena. Nadie los ha escuchado aún en un móvil de verdad */
const SuenaVoz=(()=>{
 let nb=null;const ruidoBuf=a=>{if(!nb||nb.sampleRate!==a.sampleRate){nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb};
 /* la envolvente: sube en at, se queda y baja en re */
 const env=(a,t,d,v,at=.02,re=.08)=>{const e=a.createGain(),g=e.gain;g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+Math.min(at,d*.5));g.setValueAtTime(v,t+Math.max(at,d-re));g.linearRampToValueAtTime(0,t+d);return e};
 const lfo=(a,t,d,hz,dep,dst,w='sine')=>{const l=a.createOscillator(),g=a.createGain();l.type=w;l.frequency.value=hz;g.gain.value=dep;l.connect(g).connect(dst);l.start(t);l.stop(t+d+.05)};
 /* f: [[s, Hz]…]; fo: formantes [[Hz, fuerza, Q]]; fm: [[s, [Hz de cada formante]]]; vib y am: [Hz, cuánto] */
 function voz(a,out,t,o){const d=o.d,s=a.createOscillator(),F=s.frequency;s.type=o.w||'sawtooth';F.setValueAtTime(o.f[0][1],t);o.f.slice(1).forEach(([q,f])=>F.linearRampToValueAtTime(f,t+q));
  if(o.vib)lfo(a,t,d,o.vib[0],o.vib[1],F);let src=s;
  if(o.am){const m=a.createGain();m.gain.value=1-o.am[1]/2;lfo(a,t,d,o.am[0],o.am[1]/2,m.gain,o.am[2]);s.connect(m);src=m}
  const e=env(a,t,d,o.v||.5,o.at,o.re);
  if(o.fo){o.fo.forEach(([f,g,q=6],i)=>{const b=a.createBiquadFilter(),k=a.createGain();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);(o.fm||[]).forEach(([dt,l])=>{if(l[i])b.frequency.linearRampToValueAtTime(l[i],t+dt)});k.gain.value=g*Math.sqrt(q)*1.6;src.connect(b).connect(k).connect(e)});
   if(o.seco){const k=a.createGain();k.gain.value=o.seco;src.connect(k).connect(e)}}else src.connect(e);
  e.connect(out);s.start(t);s.stop(t+d+.05)}
 function ruido(a,out,t,o){const d=o.d,s=a.createBufferSource(),b=a.createBiquadFilter();s.buffer=ruidoBuf(a);s.loop=true;b.type=o.tipo||'bandpass';b.Q.value=o.q||1;b.frequency.setValueAtTime(o.f,t);if(o.f2)b.frequency.linearRampToValueAtTime(o.f2,t+d);
  const e=env(a,t,d,o.v||.4,o.at||.005,o.re||.05);s.connect(b).connect(e).connect(out);s.start(t,Math.random()*.5);s.stop(t+d+.05)}
 const P=(l,p,r)=>l.map(([q,f])=>[q/r,f*p]),FM=(l,r)=>l.map(([q,x])=>[q/r,x]);
 /* cada receta: (ctx, salida, t, p, r, n) → segundos */
 const R={
  vaca(a,o,t,p,r){const d=1.35/r;voz(a,o,t,{d,f:P([[0,118],[.25,128],[1,112],[1.35,96]],p,r),fo:[[300,1,5],[700,.9,6],[2400,.25,8]],fm:FM([[.25,[480,1000]],[.95,[620,1100]],[1.35,[360,800]]],r),vib:[5,2.5],at:.12,re:.28,v:.85,seco:.12});return d},
  oveja(a,o,t,p,r){const d=.85/r;voz(a,o,t,{d,f:P([[0,330],[.1,352],[.85,312]],p,r),am:[24*r,.85],fo:[[600,1,6],[1800,.8,8],[2700,.3,10]],vib:[6,6],at:.03,re:.15,v:.8});return d},
  cabra(a,o,t,p,r){const d=.72/r;voz(a,o,t,{d,f:P([[0,500],[.15,565],[.72,520]],p,r),am:[31*r,.9],fo:[[450,1,6],[2200,.9,9]],fm:FM([[.12,[560,2350]]],r),at:.02,re:.12,v:.75});return d},
  burro(a,o,t,p,r,n=2){let u=0;for(let i=0;i<n;i++){voz(a,o,t+u,{d:.32/r,f:P([[0,820],[.3,1050]],p,r),fo:[[500,.5,4],[2400,1,6]],at:.04,re:.05,v:.6});ruido(a,o,t+u,{d:.3/r,f:3000,q:1,v:.18});
   voz(a,o,t+u+.36/r,{d:.45/r,f:P([[0,300],[.45,240]],p,r),am:[28,.5],fo:[[800,1,5],[1250,.8,6]],at:.02,re:.1,v:.8});u+=.95/r}return u},
  cerdo(a,o,t,p,r,n=2){let u=0;for(let i=0;i<n;i++){voz(a,o,t+u,{d:.2/r,f:P([[0,205],[.2,150]],p,r),am:[48,.95,'square'],fo:[[650,1,5],[1300,.75,6],[2600,.2,8]],at:.01,re:.06,v:.95});ruido(a,o,t+u,{d:.18/r,f:900,q:1.5,v:.25});u+=.3/r}return u},
  gallina(a,o,t,p,r,n=3){let u=0;for(let i=0;i<n;i++){voz(a,o,t+u,{d:.07/r,f:P([[0,450],[.06,400]],p,r),fo:[[900,1,6],[1700,.6,8]],at:.005,re:.03,v:.8});u+=.14/r}
   voz(a,o,t+u,{d:.5/r,f:P([[0,430],[.12,700],[.45,540]],p,r),fo:[[850,1,5],[1600,.7,7]],am:[18,.3],at:.02,re:.12,v:.8});return u+.5/r},
  pato(a,o,t,p,r,n=3){let u=0;for(let i=0;i<n;i++){voz(a,o,t+u,{d:.17/r,f:P([[0,300],[.15,230]],p,r),fo:[[1100,1,10],[1900,.6,10],[600,.4,6]],am:[80,.5],at:.005,re:.05,v:.9});u+=.26/r}return u},
  pajaro(a,o,t,p,r,n=3){let u=0;for(let i=0;i<n;i++){voz(a,o,t+u,{d:.1/r,w:'sine',f:P([[0,2600],[.07,4000],[.1,3200]],p,r),vib:[30,150],at:.01,re:.03,v:.32});u+=.16/r}return u},
  buho(a,o,t,p,r){voz(a,o,t,{d:.22/r,w:'triangle',f:P([[0,440],[.2,400]],p,r),fo:[[450,1,3],[900,.5,4]],at:.03,re:.08,v:1,seco:.3});voz(a,o,t+.45/r,{d:.75/r,w:'triangle',f:P([[0,430],[.25,445],[.7,360]],p,r),fo:[[450,1,3],[900,.5,4]],vib:[6,5],at:.06,re:.25,v:1,seco:.3});return 1.2/r},
  perro(a,o,t,p,r,n=2){let u=0;for(let i=0;i<n;i++){voz(a,o,t+u,{d:.16/r,f:P([[0,560],[.04,620],[.15,320]],p,r),fo:[[700,1,4],[1300,.8,5],[2600,.4,6]],at:.005,re:.06,v:.95});ruido(a,o,t+u,{d:.06,f:1400,q:.8,v:.35});u+=.3/r}return u},
  lobo(a,o,t,p,r){const d=1.6/r;voz(a,o,t,{d,f:P([[0,360],[.45,700],[1.1,690],[1.6,430]],p,r),fo:[[700,1,6],[1100,.45,8]],fm:FM([[.5,[520,900]],[1.6,[380,800]]],r),vib:[5,9],at:.15,re:.3,v:.75});return d},
  gato(a,o,t,p,r){const d=.72/r;voz(a,o,t,{d,f:P([[0,560],[.25,820],[.72,520]],p,r),fo:[[350,1,5],[2300,.7,8]],fm:FM([[.25,[900,1500]],[.72,[450,950]]],r),vib:[7,8],at:.05,re:.15,v:.85});return d},
  rana(a,o,t,p,r){voz(a,o,t,{d:.22/r,f:P([[0,120],[.2,105]],p,r),am:[36,1,'square'],fo:[[900,1,5],[1700,.7,7],[420,.5,4]],at:.01,re:.05,v:1});voz(a,o,t+.3/r,{d:.26/r,f:P([[0,100],[.25,85]],p,r),am:[32,1,'square'],fo:[[850,1,5],[1600,.7,7],[400,.5,4]],at:.01,re:.06,v:1});return .58/r},
  abeja(a,o,t,p,r){const d=1.1/r;voz(a,o,t,{d,f:P([[0,230],[.5,252],[1.1,220]],p,r),vib:[9,14],fo:[[1200,1,4],[2800,.45,5],[520,.6,3]],at:.3,re:.4,v:.6,seco:.08});return d},
  pedorreta(a,o,t,p,r){const d=.72/r;voz(a,o,t,{d,f:P([[0,105],[.35,88],[.72,70]],p,r),vib:[37,22],am:[43,.8,'square'],fo:[[500,1,3],[900,.65,4],[1600,.3,5]],at:.02,re:.1,v:1});ruido(a,o,t,{d:d*.85,f:700,q:1,v:.15});return d},
  elefante(a,o,t,p,r){const d=.95/r;voz(a,o,t,{d,f:P([[0,440],[.2,800],[.9,690]],p,r),vib:[9,28],fo:[[1100,1,4],[2300,.6,6],[600,.5,4]],at:.05,re:.2,v:.85});ruido(a,o,t,{d,f:2200,q:1,v:.2,at:.05,re:.2});return d},
  tren(a,o,t,p,r){for(let i=0;i<4;i++)ruido(a,o,t+i*.2/r,{d:.13/r,f:1800*p,q:.7,v:.75,re:.08});[740,932].forEach(f=>voz(a,o,t+.85/r,{d:.7/r,w:'triangle',f:P([[0,f],[.7,f*.99]],p,r),vib:[6,4],at:.05,re:.15,v:.4}));return 1.55/r},
  sirena(a,o,t,p,r,n=2){let u=0;for(let i=0;i<n*2;i++){voz(a,o,t+u,{d:.4/r,w:'square',f:[[0,(i%2?920:690)*p]],fo:[[1400,1,1.2],[700,.6,2]],at:.01,re:.03,v:.4,seco:.15});u+=.4/r}return u}};
 /* el volumen de cada uno, medido con pruebas/suena.mjs sonidos: todos con el mismo pico */
 const NV={vaca:.6,oveja:1,cabra:.48,burro:.62,cerdo:.58,gallina:.6,pato:.6,pajaro:2.6,buho:.35,perro:.39,lobo:.5,gato:.39,rana:.5,abeja:.87,pedorreta:.49,elefante:.46,tren:1.15,sirena:.85};
 const toca=(id,a,out,t,k={})=>{const f=R[id];if(!f||!a)return 0;try{const g=a.createGain();g.gain.value=(NV[id]||1)*.9;g.connect(out);return f(a,g,t,k.p||1,k.r||1,k.n)}catch(e){return 0}};
 /* la variación de cada vez, de una semilla: tono, rapidez y cuántas veces */
 const varia=(sd,i=0)=>{const R2=SuenaMotor.azar(sd*31+i*7919+1);return{p:.9+R2()*.22,r:.88+R2()*.26,n:2+Math.floor(R2()*2)}};
 /* al acertar, el sonido se viene arriba; al fallar, protesta */
 function gracia(id,a,out,t){let u=0;[1,1.2,1.45].forEach((p,i)=>{u+=toca(id,a,out,t+u,{p,r:1.35,n:1})+.04});[1568,2093,2637].forEach((f,i)=>voz(a,out,t+u+i*.09,{d:.35,w:'triangle',f:[[0,f]],at:.005,re:.25,v:.35}));return u+.6}
 function protesta(id,a,out,t){const u=toca(id,a,out,t,{p:.72,r:.75,n:1});[[0,240],[.22,200]].forEach(([q,f])=>voz(a,out,t+u+.05+q,{d:.2,f:[[0,f],[.2,f*.85]],fo:[[700,1,4],[1200,.6,5]],at:.01,re:.06,v:.7}));return u+.5}
 return{R,toca,varia,gracia,protesta,voz,ruido}})();

/* ================= LOS DIBUJOS: uno por sonido, de frente. Sirven para la tele, el móvil, la tele sin 3D y, en negro, para la silueta ================= */
const SuenaDib=(()=>{
 const o=(x,y,r=8,c='#fff6dc')=>`<circle cx="${x}" cy="${y}" r="${r*1.7}" fill="${c}"/><circle cx="${x+1}" cy="${y+1}" r="${r}" fill="#1b120c" stroke="none"/>`,ojos=(a,b,y,r,c)=>o(a,y,r,c)+o(b,y,r,c);
 const D={
  vaca:`<path d="M62 60q-12-30-36-30 6 20 28 38M138 60q12-30 36-30-6 20-28 38" fill="#f4e9cc"/><ellipse cx="36" cy="84" rx="25" ry="12" fill="#fff6dc" transform="rotate(-18 36 84)"/><ellipse cx="164" cy="84" rx="25" ry="12" fill="#fff6dc" transform="rotate(18 164 84)"/><path d="M54 58q46-22 92 0l6 74q-52 26-104 0Z" fill="#fff6dc"/><path d="M62 64q18-8 24 12-12 12-26 2ZM132 70q12 2 12 16-12 4-16-6Z" fill="#1b120c"/>${ojos(80,120,98,7)}<ellipse cx="100" cy="146" rx="48" ry="30" fill="#f2a7a0"/><ellipse cx="82" cy="146" rx="6" ry="8" fill="#1b120c"/><ellipse cx="118" cy="146" rx="6" ry="8" fill="#1b120c"/>`,
  oveja:`${[[60,62],[100,46],[140,62],[48,100],[152,100],[64,136],[136,136],[100,150]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="30" fill="#fbf7ee"/>`).join('')}<ellipse cx="44" cy="104" rx="22" ry="10" fill="#3a2f2a" transform="rotate(-20 44 104)"/><ellipse cx="156" cy="104" rx="22" ry="10" fill="#3a2f2a" transform="rotate(20 156 104)"/><path d="M70 82q30-14 60 0 4 60-30 76-34-16-30-76Z" fill="#3a2f2a"/>${ojos(86,114,104,6)}<path d="M92 142q8 6 16 0" stroke="#fff6dc"/>`,
  cabra:`<path d="M76 60q-30-34-50-18 22 2 36 30M124 60q30-34 50-18-22 2-36 30" fill="#9a8466"/><ellipse cx="42" cy="88" rx="22" ry="10" fill="#d8c6a2" transform="rotate(-25 42 88)"/><ellipse cx="158" cy="88" rx="22" ry="10" fill="#d8c6a2" transform="rotate(25 158 88)"/><path d="M66 60q34-16 68 0 6 64-14 92H80q-20-28-14-92Z" fill="#d8c6a2"/>${ojos(84,116,96,6,'#f0d36a')}<ellipse cx="100" cy="140" rx="22" ry="14" fill="#c9a98a"/><path d="M88 152q12 34 24 0" fill="#fbf7ee"/>`,
  burro:`<path d="M72 70 52 8q22 4 32 58M128 70l20-62q-22 4-32 58" fill="#8d8a92"/><path d="M60 66q40-22 80 0 10 60-4 90H64q-14-30-4-90Z" fill="#8d8a92"/><path d="M84 52q16 10 32 0" stroke-width="10" stroke="#3a3440"/>${ojos(80,120,96,7)}<ellipse cx="100" cy="148" rx="42" ry="26" fill="#d9d4cc"/><ellipse cx="84" cy="146" rx="5" ry="7" fill="#1b120c"/><ellipse cx="116" cy="146" rx="5" ry="7" fill="#1b120c"/><path d="M90 168h20v10H90Z" fill="#fff"/>`,
  cerdo:`<path d="M52 70 46 30l38 18M148 70l6-40-38 18" fill="#f2a0a8"/><circle cx="100" cy="106" r="62" fill="#f6b8bd"/>${ojos(76,124,92,7)}<ellipse cx="100" cy="128" rx="32" ry="22" fill="#f08c96"/><ellipse cx="88" cy="128" rx="6" ry="9" fill="#1b120c"/><ellipse cx="112" cy="128" rx="6" ry="9" fill="#1b120c"/><path d="M84 160q16 8 32 0"/>`,
  gallina:`<path d="M84 44q-6-24 10-24 4-12 16-4 14-6 14 10 14 4 4 22Z" fill="#e0402f"/><path d="M56 112q0-70 44-70t44 70q0 62-44 62t-44-62Z" fill="#fbf7ee"/>${ojos(82,118,90,6)}<path d="M86 104h28l-14 22Z" fill="#f0b428"/><path d="M94 124q6 26 12 0" fill="#e0402f"/>`,
  pato:`<circle cx="100" cy="96" r="62" fill="#f6d24a"/>${ojos(78,122,82,7)}<path d="M56 116q44-18 88 0 4 22-44 28-48-6-44-28Z" fill="#f08c2a"/><path d="M60 124q40 10 80 0"/><path d="M88 34q8-20 22-12" />`,
  pajaro:`<path d="M140 120q36-10 44-34-24 4-44 14" fill="#2a6fb8"/><circle cx="96" cy="104" r="62" fill="#4aa0e0"/><path d="M60 130q30 30 70 4" fill="#bfe2fa"/>${ojos(80,114,90,6)}<path d="M94 104l14-6v18Z" fill="#f0b428"/><path d="M96 40q0-18 14-22M104 42q6-14 18-14"/>`,
  buho:`<path d="M48 60 40 22l34 22M152 60l8-38-34 22" fill="#8a5a32"/><path d="M42 100q0-62 58-62t58 62q0 74-58 74t-58-74Z" fill="#a8743f"/><path d="M70 150q30 20 60 0" fill="#d9b483"/>${ojos(72,128,92,13,'#f6d24a')}<path d="M92 108h16l-8 18Z" fill="#f0b428"/>`,
  perro:`<path d="M56 54q-34 0-36 54 2 22 20 26 18-30 30-62" fill="#7a4d2a"/><path d="M144 54q34 0 36 54-2 22-20 26-18-30-30-62" fill="#7a4d2a"/><path d="M56 70q44-36 88 0 10 64-44 92-54-28-44-92Z" fill="#c9884a"/>${ojos(80,120,92,7)}<ellipse cx="100" cy="132" rx="30" ry="22" fill="#f1d3a6"/><ellipse cx="100" cy="122" rx="14" ry="10" fill="#1b120c"/><path d="M92 148q8 20 16 0" fill="#e0606a"/>`,
  lobo:`<path d="M60 74 52 20l38 30M140 74l8-54-38 30" fill="#6d7480"/><path d="M50 82q50-46 100 0 6 44-26 62l-24 30-24-30q-32-18-26-62Z" fill="#8d95a2"/><path d="M84 128l16 46 16-46q-16-12-32 0Z" fill="#d9dde3"/>${ojos(78,122,96,6,'#f6d24a')}<ellipse cx="100" cy="172" rx="10" ry="7" fill="#1b120c"/>`,
  gato:`<path d="M54 78 50 22l42 30M146 78l4-56-42 30" fill="#e08a3a"/><circle cx="100" cy="110" r="62" fill="#f0a04a"/><path d="M86 60l6 24M114 60l-6 24M100 56v26" stroke="#b5651d"/>${ojos(76,124,104,7,'#c6e86a')}<path d="M92 126h16l-8 10Z" fill="#e0606a"/><path d="M100 136q-6 12-16 8M100 136q6 12 16 8M60 128l-32-6M60 138l-32 6M140 128l32-6M140 138l32 6"/>`,
  rana:`<circle cx="66" cy="62" r="28" fill="#5cb85a"/><circle cx="134" cy="62" r="28" fill="#5cb85a"/><path d="M30 120q0-56 70-56t70 56q0 46-70 46t-70-46Z" fill="#5cb85a"/>${ojos(66,134,60,10)}<path d="M50 118q50 34 100 0" fill="#e0606a"/><circle cx="86" cy="94" r="3" fill="#1b120c"/><circle cx="114" cy="94" r="3" fill="#1b120c"/>`,
  abeja:`<ellipse cx="72" cy="56" rx="22" ry="34" fill="#dff4ff" transform="rotate(-30 72 56)"/><ellipse cx="128" cy="56" rx="22" ry="34" fill="#dff4ff" transform="rotate(30 128 56)"/><ellipse cx="100" cy="112" rx="56" ry="64" fill="#f6d24a"/><path d="M48 96q52 16 104 0M46 124q54 16 108 0M56 150q44 14 88 0" stroke="#1b120c" stroke-width="12"/><path d="M90 176l10 18 10-18" fill="#1b120c"/>${ojos(82,118,82,6)}<path d="M86 48q-6-24-20-30M114 48q6-24 20-30"/>`,
  pedorreta:`<path d="M28 120q0-60 72-60t72 60q0 44-72 44t-72-44Z" fill="#f08cb4"/><path d="M60 92q40-20 80 0" stroke="#fbd0e2" stroke-width="8"/><path d="M150 140l26 12-6 14-28-8Z" fill="#e0609a"/><path d="M180 128q10-6 12-16M184 150q12 0 14-8M182 168q12 6 12 14" stroke-width="5"/>`,
  elefante:`<path d="M60 70q-50-18-48 34 2 40 44 34" fill="#9aa2b0"/><path d="M140 70q50-18 48 34-2 40-44 34" fill="#9aa2b0"/><circle cx="100" cy="92" r="52" fill="#aeb6c2"/>${ojos(80,120,84,6)}<path d="M88 116q-4 44 8 54 12 10 30-2l-4-10q-10 6-14 0-6-10 4-42Z" fill="#aeb6c2"/><path d="M78 122q-10 14-4 26M122 122q10 14 4 26" fill="#fff6dc"/>`,
  tren:`<path d="M132 36q-4-20 14-24 20 4 18 22" fill="#e6e6e6"/><path d="M128 64V36h28v28" fill="#3a3440"/><path d="M36 72h128v86H36Z" fill="#c8281c"/><path d="M52 86h40v34H52Z" fill="#bfe2fa"/><circle cx="130" cy="108" r="18" fill="#f6d24a"/><path d="M30 158h140v14H30Z" fill="#3a3440"/><circle cx="60" cy="180" r="14" fill="#3a3440"/><circle cx="140" cy="180" r="14" fill="#3a3440"/>`,
  sirena:`<path d="M84 46q0-24 16-24t16 24Z" fill="#4aa0ff"/><path d="M62 24 48 10M138 24l14-14M100 8V0" stroke-width="5"/><path d="M30 60h140q8 0 8 10v86H22V70q0-10 8-10Z" fill="#fbf7ee"/><path d="M92 76h16v14h14v16h-14v14H92v-14H78V90h14Z" fill="#e0402f"/><path d="M22 136h156" stroke="#e0402f" stroke-width="10"/><circle cx="54" cy="166" r="14" fill="#3a3440"/><circle cx="146" cy="166" r="14" fill="#3a3440"/>`};
 const svg=(id,cl='')=>`<svg class="sud ${cl}" viewBox="0 0 200 200" aria-hidden="true" stroke="#1b120c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="none">${D[id]||''}</svg>`;
 return{D,svg}})();

/* los ajustes de sonido de la tele (S de comun.js): dentro del juego, S es el motor */
const SuenaAj=()=>typeof document==='undefined'?{}:S;
const Suena=typeof document==='undefined'?null:(()=>{
 const S=SuenaMotor,V=SuenaVoz,Di=SuenaDib,T=S.T,ID='suena',es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es();
 const B64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),CURVA={name:'ECDH',namedCurve:'P-256'},PAD=900,cifra=!!(self.crypto&&crypto.subtle);
 const quien=id=>(S.de(id)||['','algo'])[1],dice=id=>(S.de(id)||['','',''])[2];
 const QUE={ver:'Coged el móvil que hace este sonido',par:'Sonidos parecidos: ¡afinad el oído!',sil:'Solo se ve la silueta: ¿qué será?',rev:'¡Haced caso al dibujo, no al oído!',cam:'Ojo: a mitad, el sonido salta a otro móvil',mez:'Silueta y sonidos parecidos',fin:'La final: vale doble'};
 const TIT={ver:'Para empezar',par:'Parecidos',sil:'La silueta',rev:'Al revés',cam:'Cambia de móvil',mez:'Silueta y parecidos',fin:'¡La final!'};
 const ahora=()=>performance.now(),VIVO=4500;

 /* ================= TELE ================= */
 /* est: lo que cuenta cada móvil (t: cuándo, son, m: 1 en la mesa, 0 en la mano, 2 sin sensores). Se rehace solo tras recargar la tele, con el latido */
 let vk='',est={},envT={};const mira=()=>{if(vk!==G.k){vk=G.k;est={};envT={}}};
 function plantea(){const n=Fiesta.quienes().length,x=(n<=3?S.RONDAS3:S.RONDAS).slice();G.sue={e:S.elige(x),s:{},bu:{},vv:{},pub:{},ack:{},vis:{},rep:0};return{q:'Coge el móvil que suena como la tele',dura:S.dura(),x,r:[]}}
 const recibe=()=>null;/* aquí no se contesta: se coge */
 const vivo1=i=>!!est[i]&&ahora()-est[i].t<VIVO;
 const acked=(i,j)=>{const a=G.sue.ack[i];return!!a&&a[0]===j&&a[1]===G.sue.vv[j]};
 const buenoEn=(j,tt)=>{const b=(G.sue.bu[j]||[]).find(x=>tt>=x[1]&&tt<x[2]);return b?b[0]:''};
 /* el reparto, solo a la tele; a cada móvil, lo suyo cifrado para él */
 let llave=null;const mia=()=>llave||(llave=crypto.subtle.generateKey(CURVA,false,['deriveKey']));const claves={};
 const clave=(id,pub)=>{const c=claves[id];if(c&&c.pub===pub)return c.k;const k=(async()=>{const yo=await mia();return crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',de64(pub),CURVA,false,[])},yo.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])})();claves[id]={pub,k};k.catch(()=>{delete claves[id]});return k};
 async function envia(id,j){const s=(G.sue.s[j]||{})[id],pub=G.sue.pub[id];if(!s||!red)return;envT[id]=ahora();const x=JSON.stringify({k:G.k,j,v:G.sue.vv[j],s}).padEnd(PAD);
  /* sin cifrado (una página sin https) se manda tal cual: mejor eso que dejar la ronda sin solución */if(!cifra){red.decir({t:'sue',id,k:G.k,j,x});return}if(!pub)return;
  try{const k=await clave(id,pub),yo=await mia(),iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(x));if(G.k!==vk)return;red.decir({t:'sue',id,k:G.k,j,pub:B64(await crypto.subtle.exportKey('raw',yo.publicKey)),iv:B64(iv),c:B64(c)})}catch(e){}}
 function oye(m){
  if(!va()||m.k!==G.k||!G.j[m.id]||!G.sue)return;mira();const e=est[m.id]||(est[m.id]={});e.t=ahora();e.son=m.son?1:0;e.m=[0,1,2].includes(m.m)?m.m:2;e.p=Array.isArray(m.p)&&m.p.length===2&&m.p.every(Number.isFinite)?m.p:null;
  if(typeof m.pub==='string'&&m.pub.length<=120&&m.pub!==G.sue.pub[m.id]){G.sue.pub[m.id]=m.pub;const j=G.d.r.length-1;if(j>=0&&G.d.r[j].f!=='fin')envia(m.id,j)}
  if(Array.isArray(m.ok)&&m.ok.length===2&&Number.isInteger(m.ok[0])&&Number.isInteger(m.ok[1])){G.sue.ack[m.id]=m.ok;if(acked(m.id,G.d.r.length-1))e.noack=0}
  const c=S.limpia(m.c);if(c){const v=G.sue.vis[m.id]||0;for(let n=v;n<c.length;n++)if(c[n])coge(m.id,c[n]);G.sue.vis[m.id]=Math.max(v,c.length)}
  }
 /* alguien ha cogido este móvil (fone) y dice que es q */
 const malos=[];
 function coge(fone,[j,tl,q]){
  const d=G.d,r=d.r[j];if(!r||j!==d.r.length-1||r.f!=='suena'&&r.f!=='ve'||!G.j[q]||tl>r.mx+T.GRACIA||r.o.includes(q))return;
  const t=Compas.tele();if(S.juzga(G.sue.bu[j],fone,tl)){r.cog=fone;acaba(r,t,'gana',q);return}
  const s=(S.suena((G.sue.s[j]||{})[fone],Math.min(tl,r.mx-1))||[])[2]||'';r.o.push(q);r.ml.push([q,fone,s]);malos.push({q,s,t:ahora()});sonT('mal');
  if(Fiesta.quienes().every(i=>r.o.includes(i)))acaba(r,t,'todos');else emitir()}
 function nueva(i,t){G.d.r.push({j:G.d.r.length,i,v:G.d.x[i],f:'posa',t0:t,o:[],ml:[]});music(null);emitir()}
 /* reparte la ronda entre los móviles vivos; el bueno, entre los que están en la mesa y con sonido */
 function reparto(r){const f=Fiesta.quienes().filter(vivo1),c0=f.filter(i=>est[i].son&&est[i].m!==0),c1=c0.filter(i=>!est[i].noack),cand=c1.length?c1:c0,e=G.sue.e[r.i];/* si solo queda el que no contestó, se le da otra oportunidad */if(!f.length||!cand.length)return false;
  const q=S.reparte({fones:f,cand,obj:e.a,v:r.v,tr:e.tr,rueda:f.length<=3});G.sue.s[r.j]=q.s;G.sue.bu[r.j]=q.bu;G.sue.vv[r.j]=(G.sue.vv[r.j]||0)+1;r.ru=f.length<=3?1:0;r.mx=q.mx;f.forEach(i=>envia(i,r.j));emitir();return true}
 function acaba(r,t,z,g){r.f='fin';r.e=t;r.z=z;if(g)r.g=g;const tt=Math.min(t-(r.t1||t),r.mx-1);r.b=z==='gana'?r.cog:buenoEn(r.j,Math.max(0,tt))||((G.sue.bu[r.j]||[]).at(-1)||[])[0]||'';sonT(z);emitir()}
 /* la máquina de pasos: la mueve la tele en cada cuadro */
 function late(){
  if(!va()||G.pausa||!G.d.r||!G.sue||G.d.acabo)return;mira();const t=Compas.tele(),d=G.d,r=d.r.at(-1);
  if(!r){nueva(0,t);return}
  if(r.f==='posa'){
   /* un móvil que llega mientras se posan (o tras recargarse la tele) entra en el reparto: se reparte otra vez */if(G.sue.s[r.j]&&Fiesta.quienes().some(i=>vivo1(i)&&!G.sue.s[r.j][i]))delete G.sue.s[r.j];
   if(!G.sue.s[r.j]&&!reparto(r))return;const s=G.sue.s[r.j],pri=r.j===0,f=Object.keys(s).filter(i=>G.j[i]),g=((G.sue.bu[r.j]||[])[0]||[])[0],dt=t-r.t0,tope=pri?T.PRIMERA:T.ESPERA;
   const listo=i=>!vivo1(i)||acked(i,r.j)&&est[i].m!==0&&(!pri||est[i].son);
   f.forEach(i=>{if(vivo1(i)&&!acked(i,r.j)&&ahora()-(envT[i]||0)>1500)envia(i,r.j)});
   if(dt>=T.POSA&&(f.every(listo)||dt>=tope)){if(g&&vivo1(g)&&acked(g,r.j)&&est[g].son){r.f='ve';const e=G.sue.e[r.i];r.a=e.a;if(r.v==='rev')r.tr=e.tr;r.t1=t+T.VE;emitir();sonT('ve')}
    else if(dt>=tope){/* el bueno no ha contestado: se reparte otra vez sin él */if(g&&est[g])est[g].noack=1;delete G.sue.s[r.j];r.t0=t-T.POSA+1500}}
   return}
  if(r.f==='ve'&&t>=r.t1){r.f='suena';emitir();sonT('ya');return}
  if(r.f==='suena'){const tt=t-r.t1;/* si alguien lo tiene en la mano preguntando quién ha sido, se le espera un poco */const pk=Fiesta.quienes().some(i=>vivo1(i)&&est[i].p&&est[i].p[0]===r.j&&est[i].p[1]<r.mx+T.GRACIA);if(tt>=r.mx+400&&!(pk&&tt<r.mx+7000)){acaba(r,t,'nadie');return}
   /* el bueno se ha callado (sin conexión o sin sonido): esa ronda se repite. Recién recargada la tele aún no sabe de nadie: espera a los latidos */const g=buenoEn(r.j,tt);if(g&&ahora()>VIVO+2000&&(!vivo1(g)||!est[g].son)){acaba(r,t,'calla');return}
   const c=(G.sue.bu[r.j]||[])[1];if(c&&tt>=c[1]&&!r.cv){r.cv=1;sonT('cambia')}return}
  if(r.f==='fin'&&t-r.e>=(r.z==='gana'?T.FIN:T.NADIE)){if(r.z==='calla'&&G.sue.rep<3){G.sue.rep++;nueva(r.i,t)}else if(r.i+1<d.x.length)nueva(r.i+1,t);else{d.acabo=1;cerrar()}}}
 let rel=0;const arranca=()=>{if(!rel)rel=setInterval(()=>{if(!es()){clearInterval(rel);rel=0;return}late()},120)};
 /* sale entero de G.d.r: cerrar dos veces da lo mismo */
 function cierra(){const d=G.d,l=[...new Set([...Fiesta.quienes(),...(d.r||[]).map(r=>r.g).filter(Boolean)])].filter(i=>G.j[i]),P=S.puntos(d.r,l);d.res=Object.fromEntries(l.map(i=>[i,{g:P.g[i]}]));
  const top=l.slice().sort((a,b)=>P.x[b]-P.x[a])[0];d.sol=top&&P.x[top]?G.j[top].n+', '+P.g[top]+(P.g[top]>1?' cazados':' cazado'):'Nadie ha cazado ninguno';Fiesta.reparte(d,P.x,{})}

 /* ---- lo que se oye en la tele ---- */
 let busT=null,busA=null;const salT=()=>{const a=A();if(!a)return null;if(busT&&busA===a)return busT;busA=a;busT=a.createGain();busT.connect(a.tope||a.destination);return busT};
 function sonT(q){const aj=SuenaAj();if(G.pausa||aj.muted)return;const a=A(),o=salT();if(!a||!o)return;o.gain.value=.55*fuerza(aj.ve);const r=G.d.r.at(-1)||{},t=a.currentTime;
  if(q==='ve'){if(!SON_SIL(r))V.toca(r.v==='rev'?r.tr:r.a,a,o,t+.35,{n:2});else V.voz(a,o,t+.2,{d:.5,w:'triangle',f:[[0,520],[.5,880]],vib:[7,20],v:.25})}
  else if(q==='ya')[880,1320].forEach((f,i)=>V.voz(a,o,t+i*.08,{d:.35,w:'triangle',f:[[0,f]],at:.005,re:.2,v:.3}));
  else if(q==='mal')V.voz(a,o,t,{d:.28,f:[[0,330],[.28,250]],fo:[[700,1,4],[1200,.6,5]],at:.01,re:.08,v:.5});
  else if(q==='cambia')V.ruido(a,o,t,{d:.5,f:500,f2:3500,q:2,v:.5,at:.2,re:.2});
  else if(q==='gana'){fanfare()}else if(q==='nadie'||q==='todos'||q==='calla')buzz()}
 const SON_SIL=r=>S.SIL.includes(r.v);

 /* ---- la pantalla: el cartel con el dibujo, los avisos y el marcador ---- */
 const fase=r=>!r?'posa':r.f;
 const mudos=()=>!Fiesta.quienes().some(i=>vivo1(i)&&est[i].son);
 function falta(r){/* los que no están listos, con el porqué */const l=[];Fiesta.quienes().forEach(i=>{const e=est[i],pri=r&&r.j===0||mudos();if(!vivo1(i))l.push([i,'sin conexión']);else if(e.m===0)l.push([i,'en la mano']);else if(pri&&!e.son)l.push([i,'sin probar el sonido']);else if(r&&G.sue.s[r.j]&&!acked(i,r.j))l.push([i,'esperando'])});return l}
 function pinta(){
  if(!es()||!G.d.r)return;const r=G.d.r.at(-1),f=fase(r),t=G.fase==='jugar'?Compas.tele():1e9,p=(id,h)=>{const e=$(id);if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.hidden=!h}};
  const sil=r&&SON_SIL(r)&&f!=='fin',a=r&&r.a;
  p('sut',G.fase!=='jugar'?'':f==='posa'&&Fiesta.quienes().some(vivo1)&&mudos()?'Ningún móvil suena: tocad «Probar el sonido» en los móviles y subid el volumen':f==='posa'?(r&&r.j===0?'Probad el sonido en cada móvil y dejadlos en el centro de la mesa, boca arriba':'Dejad los móviles en el centro de la mesa, boca arriba'):f==='fin'?'':esc(QUE[r.v]+(r.ru?'. Los sonidos van cambiando: cogedlo cuando haga el bueno':'')));
  p('suc',!a||G.fase!=='jugar'?'':`<div class="suk ${sil?'sil':''} ${r.v==='rev'&&f!=='fin'?'rev':''}">${Di.svg(a)}${r.v==='rev'&&f!=='fin'?`<i class="sub2">«${esc(dice(r.tr))}»</i>`:''}</div><b>${f==='fin'?'Era '+esc(quien(a)):sil?'¿Quién será?':r.v==='rev'?'Busca '+esc(quien(a)):esc(dice(a))}</b>`);
  const nm=i=>G.j[i]?esc(G.j[i].n):'',dt=r&&r.t1?t-r.t1:-1e9;
  p('sun',G.fase!=='jugar'||!r?'':f==='ve'?'¡Atentos!':f==='suena'&&dt<900?'¡YA!':f==='fin'?(r.z==='gana'?`¡${nm(r.g)}!`:r.z==='nadie'?'¡Nadie!':r.z==='todos'?'¡Todos fuera!':'Se ha callado un móvil'):'');
  const fl=f==='posa'?falta(r):[];p('suf',G.fase!=='jugar'||f!=='posa'||!fl.length?'':`<b>${fl.length===1?'Falta un móvil':'Faltan '+fl.length+' móviles'}</b>${fl.slice(0,8).map(([i,q])=>`<span style="--c:${G.j[i].c}"><svg viewBox="0 0 20 32" aria-hidden="true"><rect x="2" y="2" width="16" height="28" rx="4"/></svg>${nm(i)}<i>${q}</i></span>`).join('')}`);
  const ml=malos.filter(x=>ahora()-x.t<2600).slice(-2),cam=f==='suena'&&r.cv&&dt-((G.sue.bu[r.j]||[])[1]||[0,0])[1]<1800;
  p('sub',G.fase!=='jugar'||!r?'':f==='fin'&&r.z==='gana'?`<b style="--c:${G.j[r.g]?G.j[r.g].c:'#c98a1e'}">${nm(r.g)} ${r.cog&&r.cog!==r.g&&G.j[r.cog]?'cogió el móvil de '+nm(r.cog):'cogió su propio móvil'}${S.X(r.v)>1?' · ¡doble!':''}</b>`:f==='fin'&&r.z==='nadie'&&r.b&&G.j[r.b]?`<b>Era el móvil de ${nm(r.b)}</b>`:cam?'<b class="cam">¡Se ha cambiado de móvil!</b>':ml.length?ml.map(x=>`<b class="mal">¡${nm(x.q)} ha cogido ${esc(quien(x.s))}!</b>`).join(''):'');
  panel(r,f)}
 function panel(r,f){
  const e=$('sup');if(!e)return;const l=Fiesta.quienes(),P=S.puntos(G.d.r,l),o=l.slice().sort((a,b)=>P.x[b]-P.x[a]),n=G.d.x.length,j=r?r.i:0,
   h=`<h2>${!r?'¿Quién hace muuu?':r.v==='fin'?'¡La final!':`Ronda ${j+1} de ${n}`}</h2>${o.length>8?'':`<p class="gfg">${r?esc(TIT[r.v]):'Probad el sonido'}</p>`}${Fiesta.lista1(o,i=>{const q=est[i],out=r&&r.o.includes(i),gana=r&&r.f==='fin'&&r.g===i,st=!vivo1(i)?'sin':q.m===0?'mano':!q.son?'mudo':'mesa';
    return`<div class="${out?'agua':''} ${gana?'ya':''} su-${st}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><i class="gfo" title="Puntos">${P.x[i]||''}</i><span>${out?'Fuera':gana?'¡Cazado!':f==='posa'?{sin:'Sin conexión',mano:'En la mano',mudo:'Sin sonido',mesa:'En la mesa'}[st]:''}</span></div>`})}`;
  if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
 function tele(){mira();arranca();return Fiesta.pantalla(ID,'<div id="sup"></div>','<p class="gft sut" id="sut" hidden></p><div class="suc" id="suc" hidden></div><b class="sun" id="sun" hidden></b><div class="suf" id="suf" hidden></div><div class="subn" id="sub" hidden></div>')}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>{const x=(G.d.res||{})[i];return!x||!x.g?'Ninguno':x.g+(x.g>1?' cazados':' cazado')}));

 /* ---- el 3D: un comedor, la mesa redonda con los móviles en el centro y la gente alrededor; el animal asoma por en medio ---- */
 /* el animal, con piezas sueltas: cabeza, orejas, hocico, cuernos, pico… En la silueta, todo negro */
 function bicho(C,T,id,negro){
  const g=C.G3(),N=0x15110f,P=(geo,c,x,y,z,b=.03)=>C.pz(g,geo,negro?N:c,x,y,z,negro?.02:b),B=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=P(C.bola(r,16),c,x,y,z);m.scale.set(sx,sy,sz);return m};
  const ojos=(y,z,s=.09,c=0xfff6dc,dx=.18)=>[-1,1].forEach(k=>{B(s,c,k*dx,y,z);B(s*.55,0x1b120c,k*dx,y,z+s*.6)});
  const cono=(r,h,c,x,y,z,rx=0,rz=0,n=10)=>{const m=P(C.cono(r,h,n),c,x,y,z);m.rotation.set(rx,0,rz);return m};
  const H={vaca:()=>{B(.5,0xfbf7ee,0,.6,0,1,1.1,.9);B(.3,0xf2a7a0,0,.36,.36,1.35,.8,.8);B(.12,0x1b120c,.22,.86,.36,1,.8,.4);[-1,1].forEach(k=>{B(.16,0xfbf7ee,k*.56,.78,0,1.6,.6,.6);cono(.06,.3,0xf4e9cc,k*.3,1.12,0,0,-k*.5)});ojos(.72,.38)},
   oveja:()=>{[[0,.95,0],[-.38,.75,-.05],[.38,.75,-.05],[-.3,1.05,-.1],[.3,1.05,-.1],[0,.6,-.25]].forEach(([x,y,z])=>B(.3,0xfbf7ee,x,y,z));B(.3,0x3a2f2a,0,.5,.18,.85,1.1,.8);[-1,1].forEach(k=>B(.13,0x3a2f2a,k*.42,.62,.1,1.6,.55,.6));ojos(.58,.4,.07)},
   cabra:()=>{B(.42,0xd8c6a2,0,.62,0,.9,1.2,.9);[-1,1].forEach(k=>{cono(.06,.5,0x9a8466,k*.18,1.12,-.1,-.6,-k*.2);B(.12,0xd8c6a2,k*.45,.72,0,1.6,.55,.6)});B(.18,0xc9a98a,0,.32,.3,1.2,.8,.8);cono(.08,.28,0xfbf7ee,0,.06,.25,Math.PI);ojos(.75,.33,.08,0xf0d36a)},
   burro:()=>{B(.42,0x8d8a92,0,.62,0,.95,1.25,.9);B(.28,0xd9d4cc,0,.3,.28,1.2,.8,.9);[-1,1].forEach(k=>cono(.1,.6,0x8d8a92,k*.2,1.3,0,0,-k*.15));ojos(.75,.33)},
   cerdo:()=>{B(.52,0xf6b8bd,0,.6,0);const h=P(C.cil(.18,.18,.14,18),0xf08c96,0,.5,.5);h.rotation.x=Math.PI/2;[-1,1].forEach(k=>{B(.04,0x1b120c,k*.07,.5,.58);cono(.15,.26,0xf2a0a8,k*.32,1.08,0,0,-k*.4,4)});ojos(.72,.42)},
   gallina:()=>{B(.45,0xfbf7ee,0,.6,0,1,1.15,1);[-.12,0,.12].forEach((x,i)=>B(.1,0xe0402f,x,1.12+(i===1?.06:0),.05));cono(.09,.22,0xf0b428,0,.6,.48,Math.PI/2);B(.08,0xe0402f,0,.42,.42,1,1.4,1);ojos(.75,.36,.07)},
   pato:()=>{B(.48,0xf6d24a,0,.6,0);B(.22,0xf08c2a,0,.45,.42,1.4,.4,1.1);ojos(.75,.36,.08)},
   pajaro:()=>{B(.42,0x4aa0e0,0,.55,0);[-1,1].forEach(k=>B(.2,0x2a6fb8,k*.4,.5,-.05,.5,1,1.2));cono(.07,.2,0xf0b428,0,.55,.45,Math.PI/2);ojos(.68,.33,.07)},
   buho:()=>{B(.5,0xa8743f,0,.6,0,1,1.15,.9);[-1,1].forEach(k=>{const d=P(C.cil(.17,.17,.06,20),0xf6d24a,k*.2,.72,.4);d.rotation.x=Math.PI/2;B(.08,0x1b120c,k*.2,.72,.45);cono(.08,.25,0x8a5a32,k*.3,1.2,0,0,-k*.3,4)});cono(.06,.15,0xf0b428,0,.55,.45,Math.PI)},
   perro:()=>{B(.46,0xc9884a,0,.62,0);[-1,1].forEach(k=>{const o=B(.2,0x7a4d2a,k*.46,.5,0,.5,1.3,.7);o.rotation.z=k*.2});B(.24,0xf1d3a6,0,.42,.33,1.2,.85,.9);B(.09,0x1b120c,0,.5,.55);B(.08,0xe0606a,0,.26,.45,1,.5,1);ojos(.75,.36)},
   lobo:()=>{B(.44,0x8d95a2,0,.65,0);[-1,1].forEach(k=>cono(.14,.32,0x6d7480,k*.26,1.12,0,0,-k*.25,4));cono(.18,.45,0xd9dde3,0,.45,.45,Math.PI/2);B(.07,0x1b120c,0,.45,.68);ojos(.78,.34,.08,0xf6d24a)},
   gato:()=>{B(.48,0xf0a04a,0,.6,0);[-1,1].forEach(k=>{cono(.15,.3,0xe08a3a,k*.28,1.1,0,0,-k*.25,4);[-.04,.04].forEach(y=>{const b=P(C.cil(.008,.008,.5,4),0x1b120c,k*.3,.5+y,.36,0);b.rotation.z=Math.PI/2+k*y*3})});B(.06,0xe0606a,0,.52,.47);ojos(.72,.38,.09,0xc6e86a)},
   rana:()=>{B(.5,0x5cb85a,0,.45,0,1.3,.75,1);[-1,1].forEach(k=>{B(.17,0x5cb85a,k*.26,.85,.1);B(.12,0xfff6dc,k*.26,.88,.2);B(.06,0x1b120c,k*.26,.88,.3)});const b=P(C.toro(.32,.025,Math.PI,16),0xe0606a,0,.42,.38);b.rotation.set(0,0,Math.PI)},
   abeja:()=>{B(.42,0xf6d24a,0,.6,0,1,1,1.25);[-.15,.1,.35].forEach(z=>{const r=P(C.toro(.4,.06,Math.PI*2,20),0x1b120c,0,.6,z-.05);r.scale.set(1,1,1)});[-1,1].forEach(k=>{const w=B(.25,0xdff4ff,k*.3,1.02,-.1,.6,.2,1);w.rotation.z=k*.5;const an=P(C.cil(.015,.015,.3,4),0x1b120c,k*.12,1.05,.35);an.rotation.z=-k*.4});ojos(.68,.48,.07)},
   pedorreta:()=>{B(.55,0xf08cb4,0,.35,0,1.3,.45,1.1);const b=P(C.cil(.08,.12,.3,12),0xe0609a,0,.25,.65);b.rotation.x=Math.PI/2},
   elefante:()=>{B(.48,0xaeb6c2,0,.65,0);[-1,1].forEach(k=>{const o=B(.4,0x9aa2b0,k*.55,.65,-.08,.25,1.1,1);o.rotation.y=k*.4});[0,1,2].forEach(i=>{const s=P(C.cil(.12-i*.02,.13-i*.02,.24,12),0xaeb6c2,0,.4-i*.2,.42+i*.08);s.rotation.x=.2+i*.3});ojos(.75,.4,.07)},
   tren:()=>{P(C.caja(.8,.6,1.1),0xc8281c,0,.45,0);const c=P(C.cil(.28,.28,.7,16),0x3a3440,0,.55,.55);c.rotation.x=Math.PI/2;P(C.cil(.1,.14,.35,12),0x3a3440,0,1,.6);B(.12,0xf6d24a,0,.55,.92);[-1,1].forEach(k=>[-.3,.3].forEach(z=>{const w=P(C.cil(.18,.18,.08,14),0x1b120c,k*.42,.18,z);w.rotation.z=Math.PI/2}))},
   sirena:()=>{P(C.caja(1.1,.75,.8),0xfbf7ee,0,.5,0);P(C.caja(.42,.12,.04),0xe0402f,0,.55,.41);P(C.caja(.12,.42,.04),0xe0402f,0,.55,.41);P(C.caja(1.12,.08,.82),0xe0402f,0,.25,0);B(.14,0x4aa0ff,0,.95,0)}};
  (H[id]||H.vaca)();return g}
 const radio=n=>Math.max(1.9,Math.min(3,1.1+n*.14)),hoja=(n)=>({R:radio(n),k:n<=5?.95:n<=8?.85:.7});
 function monta(l){
  const n=l.length,{R,k}=hoja(n),A=Fiesta.escena({cielo:0xf1dcb4,suelo:0x7a5a3a,cerca:24,lejos:60,luz:Math.max(9,R*3.4),ang:38}),{e,T}=A,C=Cosas3D,q=C.G3(),MESA=.95;
  /* el comedor: suelo de tablas, pared de revoco con zócalo y un cuadro, ventana con luz */
  A.llano(60,40,0x9a6a3e,0,0,-4,'tabla',.6);C.pz(q,C.tx('revoco',C.caja(40,9,.3)),0xe8d2a6,0,4.5,-R-3.4,.03);C.pz(q,C.tx('tabla',C.caja(40,1.1,.36)),0x7d5a3c,0,.55,-R-3.2,.02);
  C.pz(q,C.caja(2.6,1.7,.12),0x6b4a2e,-3.6,3.3,-R-3.2,.03);C.pz(q,C.caja(2.2,1.3,.14),0x9fd3e6,-3.6,3.3,-R-3.15,.01);C.pz(q,C.caja(.1,1.3,.16),0x6b4a2e,-3.6,3.3,-R-3.1,0);
  C.pz(q,C.caja(1.9,1.4,.1),0xc98a1e,3.4,3.5,-R-3.2,.03);C.pz(q,C.caja(1.5,1,.12),0x4f8a3a,3.4,3.5,-R-3.15,.01);
  /* la mesa redonda con su mantel */
  C.pz(q,C.tx('tabla',C.cil(R,R,.1,40)),0x8a5a32,0,MESA,0,.03);C.pz(q,C.tx('tela',C.cil(R*1.04,R*1.08,.32,40)),0xfbf7ee,0,MESA-.1,0,.025);C.pz(q,C.cil(.18,.3,MESA-.1,14),0x6b4a2e,0,(MESA-.1)/2,0,.02);C.pz(q,C.cil(.7,.7,.06,24),0x6b4a2e,0,.03,0,.02);
  e.add(Escena3D.funde(q));
  /* los móviles en el centro, en corro, cada uno con la pantalla del color de su dueño (no dice nada del sonido) */
  const nm=Math.max(1,n),rm=Math.min(R*.66,.5+nm*.09),fones=l.map((id,j)=>{const a=-Math.PI/2+j/nm*Math.PI*2+(nm%2?0:Math.PI/nm),g=new T.Group(),c=Fiesta.color(G.j[id].c);C.pz(g,C.caja(.38,.05,.68),0x1b1b22,0,0,0,.012);
   const pa=new T.Mesh(new T.PlaneGeometry(.32,.6),new T.MeshBasicMaterial({color:c}));pa.rotation.x=-Math.PI/2;pa.position.y=.028;g.add(pa);const x=Math.cos(a)*rm,z=Math.sin(a)*rm;g.position.set(x,MESA+.07,z);g.rotation.y=-a+Math.PI/2;e.add(g);
   const on=new T.Mesh(new T.RingGeometry(.34,.4,28),new T.MeshBasicMaterial({color:0xfff6dc,transparent:true,opacity:0,depthWrite:false}));on.rotation.x=-Math.PI/2;on.position.set(x,MESA+.08,z);e.add(on);return{id,g,x,z,a,on,y:0,vu:0}});
  /* la gente alrededor, por detrás y a los lados, mirando a la cámara */
  const arco=Math.min(Math.PI*1.2,.85+n*.32),gen=l.map((id,j)=>{const p=Fiesta.gente(id,k),a=-Math.PI/2+(n>1?(j/(n-1)-.5)*arco:0),rr=R+.55*k;p.g.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr);e.add(p.g);
   const al=new T.Mesh(new T.CircleGeometry(.45*k,22),new T.MeshBasicMaterial({color:Fiesta.color(G.j[id].c)}));al.rotation.x=-Math.PI/2;al.position.set(p.g.position.x,.01,p.g.position.z);e.add(al);return{id,q:p.q,g:p.g,j,a,x:p.g.position.x,z:p.g.position.z}});
  const hueco=new T.Group();hueco.position.set(0,MESA,0);e.add(hueco);
  return{...A,gen,fones,hueco,bichos:{},MESA,R,k,n,an:'',vis:0,cam0:null}}
 function tres(dv){
  const l=Fiesta.quienes(),m=Fiesta.levanta('suena'+Fiesta.firma(l),()=>monta(l)),T=Escena3D.T;
  Fiesta.pon(dv,ID,m,(t0,dt)=>{
   late();pinta();const d=G.d,r=(d.r||[]).at(-1),f=fase(r),t=G.fase==='jugar'?Compas.tele():1e9,fin=G.fase==='reveal',q=quieto(),tt=r&&r.t1?t-r.t1:-1e9;
   /* el animal: asoma por en medio de la mesa al enseñarlo, sube del todo al acabar; en la silueta, negro */
   const id=r&&r.a?r.a+(SON_SIL(r)&&f!=='fin'?'n':''):'';if(id!==m.an){m.an=id;m.hueco.children.slice().forEach(c=>m.hueco.remove(c));if(id){const b=m.bichos[id]||(m.bichos[id]=bicho(Cosas3D,T,r.a,id.endsWith('n')));b.scale.setScalar(.55+m.R*.22);m.hueco.add(b)}m.vis=0}
   const ob=!id||f==='posa'?-1.4:f==='fin'?.25:-.05;m.vis+=(ob-m.vis)*Math.min(1,dt*(q?20:5));m.hueco.position.y=m.MESA+m.vis*m.k;m.hueco.visible=m.vis>-1.3;
   m.hueco.rotation.y=q?0:Math.sin(t0*1.4)*.35;m.hueco.rotation.z=q?0:f==='suena'?Math.sin(t0*9)*.06:0;
   /* los móviles: los que están en la mano, levantados y de lado; el del que gana, vuela a su dueño */
   m.fones.forEach(o=>{const e=est[o.id],arriba=f==='posa'&&e&&e.m===0||r&&r.f==='fin'&&r.z==='gana'&&r.cog===o.id,gp=r&&r.z==='gana'&&r.f==='fin'&&m.gen.find(p=>p.id===r.g);
    o.vu+=((arriba?1:0)-o.vu)*Math.min(1,dt*(q?20:6));const u=o.vu,sx=gp&&r.cog===o.id?gp.x:o.x,sz=gp&&r.cog===o.id?gp.z:o.z,sy=gp&&r.cog===o.id?gp.q.alto*m.k+.5:.5;
    o.g.position.set(o.x+(sx-o.x)*u,m.MESA+.07+sy*u,o.z+(sz-o.z)*u);o.g.rotation.z=u*(q?0:Math.sin(t0*6)*.6);o.g.visible=!(e&&!vivo1(o.id)&&f==='posa');
    /* las ondas, iguales en todos: si no, delatarían al bueno */const w=f==='suena'&&!q?((t0*1.3+o.a*.0)%1):0;o.on.material.opacity=f==='suena'?.55*(1-w):0;o.on.scale.setScalar(.6+w*1.6)});
   m.gen.forEach(p=>{const out=r&&r.o.includes(p.id),gana=r&&r.f==='fin'&&r.g===p.id||fin&&Fiesta.primero(G.d)[0]===p.id;p.q.vive(t0+p.j,gana?'salta':out?'triste':f==='suena'?'anda':'quieto',-Math.atan2(p.x,4))});
   /* la cámara: de frente y algo alta; al acabar se acerca a quien ha ganado */
   const ap=m.cam.aspect,dist=Math.max(6.4,(m.R+1.6)/Math.tan(19*Math.PI/180)/Math.max(1,ap)*1.15),gp=r&&r.f==='fin'&&r.z==='gana'&&m.gen.find(p=>p.id===r.g),de=q?0:Math.sin(t0*.4)*.25;
   if(gp&&!fin){const h=gp.q.alto*m.k;/* quien gana sale a la derecha: a la izquierda está el cartel */const L=1.5;Fiesta.acerca(m.cam,m,gp.x*.55-L,h*1.25+1.2,gp.z+5.2,gp.x*.75-L,h*.75,gp.z,Math.min(1,dt*2.5))}else {/* con la carta puesta, todo un poco a la derecha */const L=fin||!r||f==='posa'?0:.75;Fiesta.acerca(m.cam,m,de-L,3.2+dist*.36,dist,-L,m.MESA+.2,-.6,Math.min(1,dt*2))}})}
 /* sin 3D: la mesa desde arriba, con los móviles en el centro y la gente alrededor */
 function plano(g,w,a){
  late();pinta();const l=Fiesta.quienes(),n=l.length,r=(G.d.r||[]).at(-1),f=fase(r),cx=w*.62,cy=a*.66,R=Math.min(w*.2,a*.3);/* a la derecha: a la izquierda va el cartel */g.fillStyle='#e8d2a6';g.fillRect(0,0,w,a);g.fillStyle='#9a6a3e';g.fillRect(0,a*.72,w,a*.28);
  g.beginPath();g.ellipse(cx,cy,R*1.3,R*.62,0,0,7);g.fillStyle='#fbf7ee';g.fill();g.lineWidth=4;g.strokeStyle='#1b120c';g.stroke();
  const t=performance.now()/1000;l.forEach((id,j)=>{const an=Math.PI*1.08+(n>1?j/(n-1):.5)*Math.PI*.84,x=cx+Math.cos(an)*R*1.6,y=cy+Math.sin(an)*R*.85-14,p=G.j[id],out=r&&r.o.includes(id);g.globalAlpha=out?.45:1;g.beginPath();g.arc(x,y,Math.min(26,w/n*.25),0,7);g.fillStyle=p.c;g.fill();g.stroke();
   g.fillStyle='#fff6dc';g.font='800 18px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText([...p.n.replace(/^Equipo /,'')][0]||'',x,y+1);g.globalAlpha=1;
   const fa=Math.PI*2*j/Math.max(1,n),e=est[id],mano=f==='posa'&&e&&e.m===0,fx=cx+Math.cos(fa)*R*.55,fy=cy+Math.sin(fa)*R*.26-(mano?30:0);g.save();g.translate(fx,fy);g.rotate(mano?.5:0);g.fillStyle='#1b1b22';g.fillRect(-9,-15,18,30);g.fillStyle=p.c;g.fillRect(-7,-12,14,24);g.restore();
   if(f==='suena'&&!quieto()){const u=(t*1.3)%1;g.beginPath();g.arc(fx,fy,10+u*22,0,7);g.strokeStyle=`rgba(255,246,220,${.7*(1-u)})`;g.lineWidth=3;g.stroke()}})}

 /* ================= MÓVIL ================= */
 /* El móvil manda con su id (el del aparato) y dice quién lo ha cogido en cada vez. Suena lo suyo a la hora de Compas y no enseña nada que delate su sonido */
 let mioP=null,pubP='';const llaveP=()=>mioP||(mioP=crypto.subtle.generateKey(CURVA,false,['deriveKey']));if(cifra)llaveP().then(async k=>{pubP=B64(await crypto.subtle.exportKey('raw',k.publicKey))}).catch(()=>{});
 const clavesP={},claveP=pub=>clavesP[pub]||(clavesP[pub]=(async()=>{const k=await llaveP();return crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',de64(pub),CURVA,false,[])},k.privateKey,{name:'AES-GCM',length:256},false,['decrypt'])})());
 /* yoS: lo de esta ronda. c: las veces que me han cogido; sch: lo que me toca sonar en cada ronda corta, {j: {v, s}}; ver: lo que dije al elegir cara */
 const yoS={k:'',c:[],sch:{},pick:null,ver:null,sucio:0,mano:S.mano(),sen:0,prob:'',dirty:1,ult:0,ultR:0,cnt:0,prox:0,seg:'',suena:0,fin:'',j:-1};
 /* «se oye» vale para esta sala; en otra, se vuelve a probar */let probado=false,probK='';const prob=()=>{const k=typeof M!=='undefined'&&M&&M.codigo||'';if(k!==probK){probK=k;try{probado=!!k&&localStorage.getItem('calo-suena-son')===k}catch(e){probado=false}}return probado};
 const memoria=()=>{if(yoS.k===E.k)return;Object.assign(yoS,{k:E.k,c:[],sch:{},pick:null,ver:null,sucio:0,dirty:1,fin:'',j:-1});try{const o=JSON.parse(memo('suena'));if(o&&o.k===E.k){yoS.c=S.limpia(o.c)||[];if(o.sch&&typeof o.sch==='object')yoS.sch=o.sch}}catch(e){}};
 const guarda=()=>memo('suena',JSON.stringify({k:yoS.k,c:yoS.c,sch:yoS.sch}));
 async function llega(m){
  if(typeof M==='undefined'||!M||m.id!==M.id||!E||m.k!==E.k||!Number.isInteger(m.j))return;let x=null;
  try{if(typeof m.x==='string'&&!cifra)x=JSON.parse(m.x);else if(typeof m.c==='string'&&typeof m.pub==='string'){const k=await claveP(m.pub),b=await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(m.iv)},k,de64(m.c));x=JSON.parse(new TextDecoder().decode(b))}}catch(e){return}
  if(!x||x.k!==E.k||x.j!==m.j||!Array.isArray(x.s)||!x.s.every(q=>Array.isArray(q)&&q.length===4&&S.de(q[2])))return;memoria();const a=yoS.sch[x.j];if(!a||a.v<x.v){yoS.sch[x.j]={v:x.v,s:x.s};guarda()}yoS.dirty=1;latido(1)}
 const ack=()=>{const j=(E.d.r||[]).length-1,s=yoS.sch[j];return s?[j,s.v]:null};
 const mesa=()=>ahora()-yoS.sen>1500?2:yoS.mano.mesa?1:0;
 const oido=()=>typeof ac!=='undefined'&&!!ac&&ac.state==='running';
 /* el latido: en cada cambio y cada poco, por el hilo directo y por internet (con freno) */
 function latido(ya){const t=ahora();if(!ya&&!yoS.dirty&&t-yoS.ult<1200)return;const m={t:'fie',id:M.id,k:E.k,pub:pubP,son:oido()&&prob()?1:0,m:mesa(),ok:ack(),c:yoS.c,p:yoS.pick?[yoS.pick.j,yoS.pick.tl]:null};Directo.alTele(m);yoS.ult=t;
  if(redM&&(t-yoS.ultR>300||ya)){redM.decir(m);yoS.ultR=t;yoS.dirty=0}}
 /* el sonido: dos salidas, la del bucle (se corta al instante) y la de las gracias; las dos, con un compresor para que se oiga fuerte en un altavoz pequeño */
 let bL=null,bF=null,bA=null,cp=null;const comp=a=>{if(cp&&cp.context===a)return cp;cp=a.createDynamicsCompressor();cp.threshold.value=-20;cp.knee.value=10;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.2;const g=a.createGain();g.gain.value=1.2;cp.connect(g).connect(a.destination);return cp};
 const bus=fx=>{const a=A();if(!a)return null;if(bA!==a){bA=a;bL=bF=null}const mk=()=>{const g=a.createGain();g.connect(comp(a));return g};return fx?bF||(bF=mk()):bL||(bL=mk())};
 const corta=()=>{if(!bL)return;const g=bL,a=bA;bL=null;try{g.gain.setTargetAtTime(0,a.currentTime,.012)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},250)};
 function sonar(r,j,t){
  const sc=yoS.sch[j],fin=r&&(r.e!==undefined?r.e:r.t1+r.mx);
  if(!r||!sc||!r.t1||!oido()||E.pau||ahora()<(yoS.calla||0)||r.f==='posa'||t<r.t1||t>=fin||yoS.pick||yoS.ver&&yoS.ver.j===j&&yoS.ver.ok){if(yoS.suena){corta();yoS.suena=0}return}
  const a=A(),ah=S.suena(sc.s,t-r.t1);if(!a||!ah)return;const k=ah[0]+'/'+ah[2];
  /* al cambiar de sonido se corta el de antes: lo que suena es siempre lo que dice el reparto */if(!yoS.suena||yoS.seg!==k){if(yoS.suena)corta();yoS.suena=1;yoS.seg=k;yoS.prox=t}
  while(yoS.prox<t+220&&yoS.prox<fin){const q=S.suena(sc.s,yoS.prox-r.t1);if(q!==ah)break;const du=V.toca(q[2],a,bus(),a.currentTime+Math.max(0,(yoS.prox-t)/1000),V.varia(q[3],yoS.cnt++));yoS.prox=Math.min(yoS.prox+Math.max(.3,du)*1000+160+(q[3]+yoS.cnt*977)%420,r.t1+q[1])}}
 /* ---- me han cogido ---- */
 const dedos=new Set();
 document.addEventListener('pointerdown',e=>{dedos.add(e.pointerId)},true);['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>dedos.delete(e.pointerId),true));
 const ronda=()=>{const l=(E&&E.d&&E.d.r)||[];return[l.at(-1),l.length-1]};
 function abre(cuando){
  if(!Compas.mio(ID)||E.pau||yoS.pick||yoS.sucio)return;memoria();const[r,j]=ronda(),t=Compas.movil()-(ahora()-cuando);if(!r||!r.t1||r.f==='posa'||r.f==='fin'||t<r.t1||t-r.t1>(r.mx||T.FIJO)+T.GRACIA||yoS.ver&&yoS.ver.j===j&&(yoS.ver.ok||ahora()-yoS.ver.t<2600))return;
  yoS.pick={j,tl:Math.max(0,Math.round(t-r.t1)),t0:ahora()};corta();yoS.suena=0;vibra(40);latido(1);pintaM()}
 function elige(q,tecla){
  const pk=yoS.pick;if(!pk||ahora()-pk.t0<450||!tecla)return;const j=pk.j,r=E.d.r[j];yoS.pick=null;if(!r)return;yoS.c.push([j,pk.tl,q]);guarda();yoS.dirty=1;latido(1);
  const sc=yoS.sch[j],ah=sc&&S.suena(sc.s,Math.min(pk.tl,(r.mx||T.FIJO)-1)),ok=!!sc&&!!r.a&&S.juzga(sc.s.filter(x=>x[2]===r.a).map(x=>[M.id,x[0],x[1]]),M.id,pk.tl);
  yoS.ver={j,ok,q,s:ah?ah[2]:'',t:ahora()};if(!ok)yoS.sucio=ahora();const a=A();if(a&&oido()){const du=(ok?V.gracia:V.protesta)(yoS.ver.s||r.a,a,bus(1),a.currentTime+.05);yoS.calla=ahora()+du*1000+150}vibra(ok?[60,40,60,40,200]:[300]);pintaM()}
 addEventListener('devicemotion',e=>{if(!E||E.juego!==ID||E.fase!=='jugar')return;const a=e.accelerationIncludingGravity,w=e.rotationRate;if(!a||a.x===null||a.x===undefined)return;yoS.sen=ahora();
  const ev=S.siente(yoS.mano,ahora(),[a.x,a.y,a.z],w&&w.alpha!==null&&w.alpha!==undefined?[w.alpha,w.beta,w.gamma]:null);if(ev==='coge')abre(ahora()-100);if(ev)yoS.dirty=1});
 /* tocar la pantalla también vale: sin sensores es la única manera */
 document.addEventListener('pointerdown',e=>{const z=e.target.closest&&e.target.closest('#suz');if(!z||e.button>0||yoS.pick)return;if(z.dataset.s==='suena'){e.preventDefault();abre(ahora())}});
 /* la cara se elige al levantar el mismo dedo que bajó sobre ella, pasado medio segundo: el pulgar que sujeta el móvil por el borde no estorba */
 let cara=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-suq]');cara=b&&!b.disabled&&yoS.pick&&ahora()-yoS.pick.t0>=450?{id:b.dataset.suq,p:e.pointerId}:null});
 document.addEventListener('pointerup',e=>{const c=cara;if(!c||c.p!==e.pointerId)return;cara=null;const b=e.target.closest&&e.target.closest('[data-suq]');if(b&&b.dataset.suq===c.id)elige(c.id,1)});
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-suq],[data-su]');if(!b)return;e.preventDefault();if(b.dataset.suq!==undefined){/* con el teclado no hay dedos: detail 0 */if(!b.disabled&&e.detail===0)elige(b.dataset.suq,1);return}prueba(b.dataset.su)});
 /* probar el sonido: el mismo toque enciende el audio, pide los sensores (iPhone) y deja la pantalla encendida */
 function prueba(q){
  if(q==='prueba'){const a=A();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}try{Vuelta.enciende()}catch(e){}
   for(const C of[typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent,typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent])if(C&&typeof C.requestPermission==='function')C.requestPermission().catch(()=>{});
   const id=S.IDS[Math.floor(Math.random()*S.IDS.length)];yoS.prob=id;if(a)V.toca(id,a,bus(1),a.currentTime+.08,{n:2});vibra(20)}
  else if(q==='si'){prob();probado=true;try{localStorage.setItem('calo-suena-son',probK)}catch(e){}yoS.prob='';yoS.dirty=1;for(const C of[typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent,typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent])if(C&&typeof C.requestPermission==='function')C.requestPermission().catch(()=>{})}
  else if(q==='no'){prob();yoS.prob='no';probado=false;try{localStorage.removeItem('calo-suena-son')}catch(e){}yoS.dirty=1}
  if(E&&E.fase==='cartel')pintarM();else pintaM()}
 const bloqueSon=()=>yoS.prob&&yoS.prob!=='no'?`<div class="suso"><h2>¿Se ha oído?</h2><p>Ha sonado ${esc(quien(yoS.prob))}.</p><div class="sus2"><button class="btn big red" data-su="si">Sí, se oye</button><button class="btn" data-su="no">No se oye</button></div></div>`
  :`<div class="suso"><h2>${yoS.prob==='no'?'Sube el volumen':'Probar el sonido'}</h2><p>${yoS.prob==='no'?'Con los botones de lado. Quita el silencio: en el iPhone, el interruptor de lado. Y que no esté conectado a unos cascos.':'Este juego suena en los móviles: sube el volumen y quita el silencio.'}</p><button class="btn big red" data-su="prueba">${yoS.prob==='no'?'Probar otra vez':'Probar el sonido'}</button></div>`;
 const cartel=()=>`<div class="sucart">${bloqueSon()}<p class="note">Sin tirones y con la mesa despejada de vasos.</p></div>`;
 const nom=i=>{const p=E.js.find(x=>x.id===i);return p?p.n:''};
 function estado(r,j,t){
  if(!oido()||!prob())return'son';if(E.d.acabo)return'fin';if(yoS.pick)return'quien';if(!r)return'posa';
  if(yoS.ver&&yoS.ver.j===j&&(yoS.ver.ok&&r.f!=='fin'||!yoS.ver.ok&&ahora()-yoS.ver.t<2600))return yoS.ver.ok?'bien':'mal';
  if(r.f==='fin')return'fin';if(r.f==='posa')return mesa()===0?'posa':'listo';if(yoS.sucio)return'sucio';if(t<r.t1)return've';return'suena'}
 function pintaM(){
  const z=$('suz');if(!z||!E.d.r)return;const[r,j]=ronda(),t=Compas.movil(),s=estado(r,j,t),yo1=yo()||{};let h='';
  if(s==='son')h=bloqueSon();
  else if(s==='posa'||s==='listo')h=`<b>${s==='listo'?'¡Listo!':'Déjame en la mesa'}</b><small>${s==='listo'?'Boca arriba y sin tocarme':'Boca arriba, en el centro'}</small><p class="suy">Móvil de ${esc(yo1.n||'')}</p>`;
  else if(s==='ve')h='<b>¡Atentos!</b><small>Mira la tele</small>';
  else if(s==='suena')h='<div class="sug" aria-hidden="true"><i></i><i></i><b>?</b></div><small>Si me coges, dime quién eres</small>';
  else if(s==='quien'){const o=r?r.o:[];h=`<h2>¿Quién me ha cogido?</h2><div class="suqs ${E.js.length>9?'mil':E.js.length>4?'muchos':''}">${E.js.map(p=>{const out=o.includes(p.id);return`<button type="button" data-suq="${esc(p.id)}" ${out?'disabled':''} style="--c:${p.c}">${caraSVG(p.f,p.c)}<b>${esc(p.n)}</b>${out?'<i>Ya ha fallado</i>':''}</button>`}).join('')}</div>`}
  else if(s==='bien')h=`${Di.svg(r.a)}<b>¡Bien, ${esc(nom(yoS.ver.q))}!</b><small>${S.X(r.v)>1?'¡Vale doble!':'¡Era yo!'}</small>`;
  else if(s==='mal')h=yoS.ver.ya?`<b>¡Ya habías fallado!</b><small>${esc(nom(yoS.ver.q))}, esta vez ya no puedes</small>`:`${Di.svg(yoS.ver.s)}<b>¡Yo soy ${esc(quien(yoS.ver.s))}!</b><small>${esc(nom(yoS.ver.q))}, esta vez ya no puedes</small>`;
  else if(s==='sucio')h='<b>Déjame en la mesa</b><small>Boca arriba, sin tirones</small>';
  else if(s==='fin'){if(E.d.acabo)h='<b>¡Fin!</b><small>Mira la tele</small>';else if(r.b===M.id&&r.a)h=`${Di.svg(r.a)}<b>¡Era yo!</b><small>${r.z==='gana'?'Me ha cogido '+esc(nom(r.g)):'Hacía de '+esc(quien(r.a))}</small>`;
   else h=`<b>${r.z==='gana'?'¡Lo ha cogido '+esc(nom(r.g))+'!':r.z==='nadie'?'¡Nadie lo ha cogido!':r.z==='todos'?'¡Todos fuera!':'Otra vez'}</b><small>${r.z==='calla'?'Se ha callado un móvil':'Déjame en la mesa'}</small>`}
  if(z.dataset.s!==s)z.dataset.s=s;if(z.dataset.h!==h){z.dataset.h=h;z.innerHTML=h}}
 let cuM=0;function corre(){cancelAnimationFrame(cuM);const f=()=>{
  if(!Compas.mio(ID)||env||!$('suz')){corta();yoS.suena=0;return}memoria();const[r,j]=ronda(),t=Compas.movil();
  if(j!==yoS.j){yoS.j=j;yoS.pick=null;yoS.dirty=1}
  if(yoS.pick&&ahora()-yoS.pick.t0>6000){yoS.pick=null;yoS.sucio=ahora()}
  /* dije que era yo, pero la tele sabe que esa persona ya había fallado: sigo sonando */if(yoS.ver&&yoS.ver.ok&&yoS.ver.j===j&&r&&r.f==='suena'&&r.o.includes(yoS.ver.q)&&ahora()-yoS.ver.t>800){yoS.ver={...yoS.ver,ok:false,ya:1,t:ahora()};yoS.sucio=ahora()}
  /* vuelve a estar en la mesa (o, sin sensores, al rato): ya se puede volver a coger */if(yoS.sucio&&ahora()-yoS.sucio>2600&&(mesa()===1||mesa()===2&&ahora()-yoS.sucio>4500))yoS.sucio=0;
  /* al acabar, el bueno se descubre: hace su gracia */if(r&&r.f==='fin'&&r.b===M.id&&yoS.fin!==yoS.k+j&&r.a){yoS.fin=yoS.k+j;if(!(yoS.ver&&yoS.ver.j===j&&yoS.ver.ok)){const a=A();if(a&&oido())V.gracia(r.a,a,bus(1),a.currentTime+.1)}}
  sonar(r,j,t);latido();pintaM();cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 function movil(){memoria();setTimeout(corre,0);try{Vuelta.enciende()}catch(e){}return[`<div class="suz" id="suz" data-s="" role="status" aria-live="polite"></div>`,'suJ'+E.k]}
 const pie=()=>{const x=(E.d.res||{})[(yo()||{}).id];return!x?'':`<p>${x.g?(E.uno?'Habéis cazado ':'Has cazado ')+x.g+(x.g>1?' sonidos':' sonido'):E.uno?'Esta vez no habéis cazado ninguno':'Esta vez no has cazado ninguno'}.</p>`};

 const PASOS=['Dejad todos los móviles en el centro de la mesa, boca arriba. Sin tirones y con la mesa despejada de vasos.','En la tele sale un animal o una cosa. Todos los móviles suenan a la vez, cada uno a lo suyo, y solo uno hace el sonido de la tele.','¡Cogedlo antes que nadie! Vale el de cualquiera. El móvil pregunta quién lo ha cogido: tocad vuestra cara. Si no era, protesta y esa vez ya no podéis.','Siete rondas que se van liando: sonidos parecidos, siluetas, la tele que engaña y el sonido que salta de móvil.'];
 JUEGOS.push({id:ID,min:2,seg:200,mas:6,grupo:'movil',moviles:'equipo',rondas:[1,1],isla:'todos',musica:'risa',que:'Coger de la mesa el móvil que hace el sonido de la tele',tono:['risa','rapido'],name:'¿Quién hace muuu?',wl:['¿Quién hace','muuu?'],color:'#c98a1e',
  pasos:[...PASOS,'La final vale doble. Más turrones cuantos más sonidos caces.'],eqp:[...PASOS,'La final vale doble. Cobra el equipo que más sonidos cace: 5 turrones.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.suena=()=>dibu('<ellipse cx="100" cy="150" rx="86" ry="30" fill="#fbf7ee" stroke-width="6"/><rect x="40" y="134" width="26" height="16" rx="3" fill="#2b2a35" transform="rotate(-12 53 142)"/><rect x="132" y="136" width="26" height="16" rx="3" fill="#2b2a35" transform="rotate(10 145 144)"/><rect x="86" y="150" width="26" height="16" rx="3" fill="#2b2a35"/><path d="M62 70q38-20 76 0l4 50q-42 22-84 0Z" fill="#fff6dc" stroke-width="6"/><path d="M64 70q-10-22-28-22 4 14 22 28M136 70q10-22 28-22-4 14-22 28" fill="#f4e9cc" stroke-width="5"/><ellipse cx="100" cy="112" rx="34" ry="20" fill="#f2a7a0" stroke-width="5"/><circle cx="86" cy="86" r="5" fill="#221c15"/><circle cx="114" cy="86" r="5" fill="#221c15"/><path d="M150 40q14 10 0 22M160 30q24 20 0 42" stroke-width="5"/>');
 /* la misma persona con otro móvil: lo suyo pasa al id nuevo */
 function cambiaId(v,n){const d=G.d,q=x=>x===v?n:x,k=o=>{if(o&&o[v]!==undefined){o[n]=o[v];delete o[v]}};(d.r||[]).forEach(r=>{['g','cog','b'].forEach(c=>{if(r[c]===v)r[c]=n});r.o=(r.o||[]).map(q);r.ml=(r.ml||[]).map(x=>[q(x[0]),q(x[1]),x[2]])});
  const u=G.sue;if(u){Object.values(u.s).forEach(k);Object.values(u.bu).forEach(l=>l.forEach(x=>{x[0]=q(x[0])}));[u.pub,u.ack,u.vis].forEach(k)}k(est)}
 const J={cambiaId,directo:1,va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,cartel,llega,late,yoS,est:()=>est,estado:()=>{const[r,j]=ronda();return estado(r,j,Compas.movil())},abre,elige};Fiesta.reg(ID,J);return J
})();
