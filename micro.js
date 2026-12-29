/* ================= ¡VISTO Y NO VISTO!: una ristra de pruebas de pocos segundos con el móvil, todos a la vez y cada vez más deprisa =================
   Entre prueba y prueba sale la orden en grande («¡AGITA!», «¡BOCA ABAJO!»…) en la tele y en el móvil. Hay tres subidas de velocidad y una final que vale doble.
   Quién lleva la cuenta: cada móvil sabe qué toca y cuándo por la semilla G.d.s y su reloj (Compas), y decide él si ha cumplido cada prueba. Lo apunta en un registro
   que solo crece, [[prueba, 1 sí | 0 no, ms desde que salió la orden]], y lo manda entero cada vez: por el hilo directo al momento y por internet cada poco.
   La tele une lo que le llega por número de prueba, así que da igual que un mensaje se pierda, llegue dos veces o tarde, o que el móvil se recargue sin memoria.
   El secreto no existe: lo que toca sale de la semilla, y lo que cuenta lo dice cada móvil. Los puntos salen del registro con una cuenta pura (puntos).
   NADIE LO HA PROBADO CON UN MÓVIL DE VERDAD: los umbrales van juntos aquí abajo, en U, para ajustarlos rápido. */
const MicroMotor=(()=>{
 /* ---- los gestos. Grados por segundo, metros por segundo al cuadrado, senos y milisegundos ---- */
 const U={
  ESCUCHA:300,/* ms tras salir la orden en que empieza a contar: antes sería lo que sobra de la prueba anterior */
  CALMA:55,/* giro por debajo del cual el móvil está quieto */
  SACUDE:12,SACUDIDAS:12,ENTRE_S:70,/* agitar: tirón de aceleración, cuántos vaivenes hacen falta y lo mínimo entre dos */
  PLANO:.95,DERRAMA:.87,BRUSCO:100,/* la sopa: tumbado (18 grados), se derrama a partir de 30 grados o con un giro brusco */
  BOCA:-.8,REVES:-.8,TEL_Y:.55,TEL_Z:.2,FOTO_X:.85,FOTO_Z:.5,/* posturas, por hacia dónde queda el techo visto desde el móvil */
  AGUANTA:700,CALMA_P:150,FOTO_QUIETO:70,GIRO_MIN:40,/* GIRO_MIN: grados que tiene que haber girado desde que sale la orden, despacio o deprisa *//* lo que hay que aguantar una postura y lo quieto que hay que estar (la foto, más: si no, sale movida) */
  LADO:.7,VUELTA:1400,/* la tortilla: pantalla arriba o abajo de verdad, y el tiempo para la vuelta y la vuelta */
  LLAVE:75,LLAVE_RAPIDO:280,MUERTO:12,/* la caja fuerte: grados de cada giro, giro que la atasca y lo que no cuenta */
  GOLPE:260,GOLPE_ENTRE:220,GOLPE_A:18,/* martillazo o manotazo: la punta bajando, rato entre dos, y tirón de aceleración */
  COMPAS:.38,/* el martillo: lo que vale cada golpe a cada lado del compás, en parte del compás */
  MOSCA:900,/* rato para el manotazo desde que se posa la mosca */
  BANDEJA:2.6,ROCE:.8,BANDEJA_Z:.5,CENTRO:.35,/* la bandeja: lo que tira la inclinación, lo que se frena la bola y, de canto, ya no es una bandeja */
  FINAL_S:16,FINAL_QUIETO:1000,/* el cava: vaivenes y quietud para que salte el tapón */
  /* con el dedo, en anchos de pantalla */
  FROTE:.04,FROTES:10,DEDO_QUIETO:.06,DESLIZA:.2,DESLIZA_MS:320,TELEF:.5,TOQUES:6,DOBLE:380,DIAL:90,DIAL_RAPIDO:500,DEDO_BANDEJA:.36};
 /* ---- el reloj de la ronda, en ms desde el «¡Ya!» de la tele ---- */
 const CUENTA=3000,ORDEN=1000,HUECO=300,ANUNCIO=1300,ANUNCIO_F=1800,NIVEL=[3600,3100,2700,2400],CUANTAS=[3,3,2,2],FINAL=6200,COLA=1200;
 const azar=s=>{let a=s|0;return()=>{a=Math.imul(a,1664525)+1013904223|0;return(a>>>0)/4294967296}};
 const mezcla=(...l)=>{let h=0x811c9dc5;for(const v of l){h=Math.imul(h^(v|0),16777619);h^=h>>>13}return h|0};
 const GR=Math.PI/180,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),largo=v=>Math.hypot(v[0],v[1],v[2]),esc3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

 /* ---- las pruebas. Cada una: fam (no salen seguidas dos de la misma), rap (cuenta la rapidez), y sus cuentas:
    nace(p) su estado; mide(s,m) con los sensores, m={t,g:[giro x,y,z],up,a:aceleración sin la gravedad o null}; toca(s,e) con el dedo, e={t,q:'d'|'m'|'u',x,y,id} (x e y, en anchos de pantalla desde el centro);
    pasa(s,t) en cada cuadro; y al cerrar, cierra(s): 1 o 0. En el estado: p (de 0 a 1, lo que lleva), ok (ms en que lo ha logrado), mal (por qué ha fallado ya) ---- */
 const fin=(s,t)=>{if(!s.ok&&!s.mal)s.ok=Math.max(1,t)},falla=(s,q)=>{if(!s.ok&&!s.mal)s.mal=q};
 /* cuánto ha girado el móvil desde la primera medida, con el giro sumado como un cuaternión: cuenta también girar sobre la vertical (llevárselo a la oreja) y no lo que va y vuelve */
 const giro=(s,m)=>{const dt=s.lq?Math.min(80,m.t-s.lq):0;s.lq=m.t;if(!s.q)s.q=[1,0,0,0];const w=largo(m.g);if(!dt||w<1)return;const a=w*dt/1000*GR/2,k=Math.sin(a)/w,b=[Math.cos(a),m.g[0]*k,m.g[1]*k,m.g[2]*k],q=s.q;
  s.q=[q[0]*b[0]-q[1]*b[1]-q[2]*b[2]-q[3]*b[3],q[0]*b[1]+q[1]*b[0]+q[2]*b[3]-q[3]*b[2],q[0]*b[2]-q[1]*b[3]+q[2]*b[0]+q[3]*b[1],q[0]*b[3]+q[1]*b[2]-q[2]*b[1]+q[3]*b[0]];if(2*Math.acos(Math.min(1,Math.abs(s.q[0])))/GR>=U.GIRO_MIN)s.mv=1};
 /* una postura aguantada. Antes tiene que haberse movido: si no, quien ya lo tenía así lo cumpliría sin hacer nada */
 const postura=(fam,f,cal=U.CALMA_P,ag=U.AGUANTA)=>({fam,rap:1,nace:()=>({p:0,t0:0}),
  mide(s,m){giro(s,m);const en=s.mv&&f(m.up)&&largo(m.g)<cal;if(!en){s.t0=0;s.p=Math.min(s.p,.25);return}if(!s.t0)s.t0=m.t;s.p=.3+.7*Math.min(1,(m.t-s.t0)/ag);if(m.t-s.t0>=ag)fin(s,m.t)}});
 /* frotar con el dedo: vaivenes de por lo menos FROTE */
 const frota=(s,e)=>{if(e.q==='d'||e.q==='m'&&s.fx===undefined){s.fx=e.x;s.fy=e.y;s.fd=null;s.fr=0;return 0}if(e.q!=='m')return 0;const dx=e.x-s.fx,dy=e.y-s.fy,l=Math.hypot(dx,dy);if(l<.004)return 0;s.fx=e.x;s.fy=e.y;const d=[dx/l,dy/l];
  if(s.fd&&d[0]*s.fd[0]+d[1]*s.fd[1]<-.5){const ok=s.fr>=U.FROTE;s.fd=d;s.fr=l;return ok?1:0}s.fd=s.fd?[(s.fd[0]+d[0])/2,(s.fd[1]+d[1])/2]:d;s.fr+=l;return 0};
 /* golpes: la punta del móvil bajando deprisa, sobre el eje horizontal que la cruza (como la caña de la pesca). El eje se mira con el móvil en calma y no cambia en pleno golpe,
    así vale cogido de frente o de canto, como un martillo. Levantar el brazo, que va al revés, no cuenta */
 const golpea=(s,m,a)=>{const u=m.up;if(!s.eje)s.eje=[1,0,0];if(largo(m.g)<U.CALMA){const e=[u[2],0,-u[0]],l=Math.hypot(e[0],e[2]);if(l>.35){const q=[e[0]/l,0,e[2]/l];if(q[0]*s.eje[0]+q[2]*s.eje[2]>-.2)s.eje=q}}const fu=m.g[0]*s.eje[0]+m.g[2]*s.eje[2]<-U.GOLPE||a&&m.a&&largo(m.a)>U.GOLPE_A;if(fu&&m.t-(s.ug||-1e9)>U.GOLPE_ENTRE){s.ug=m.t;return 1}return 0};
 const TIPOS={
  agita:{fam:'mueve',rap:1,nace:()=>({p:0,n:0}),
   mide(s,m){if(!m.a)return;const l=largo(m.a);if(l<U.SACUDE)return;const d=m.a.map(x=>x/l);if(!s.dir){s.dir=d;s.u=m.t;return}if(esc3(d,s.dir)<-.3&&m.t-s.u>U.ENTRE_S){s.n++;s.dir=d;s.u=m.t;s.p=s.n/U.SACUDIDAS;if(s.n>=U.SACUDIDAS)fin(s,m.t)}},
   toca(s,e){if(frota(s,e)){s.n++;s.p=s.n/U.FROTES;if(s.n>=U.FROTES)fin(s,e.t)}}},
  /* la sopa: tumbado y quieto. Primero se coloca; después, si se tuerce o da un meneo, se derrama */
  sopa:{fam:'postura',aguanta:1,nace:()=>({p:0,ac:0,lt:0}),
   mide(s,m){const z=m.up[2],w=largo(m.g),dt=s.lt?Math.min(80,m.t-s.lt):0;s.lt=m.t;if(s.ya&&(z<U.DERRAMA||w>U.BRUSCO||m.a&&largo(m.a)>U.SACUDE*.5)){falla(s,'derrama');return}if(z>U.PLANO&&w<U.CALMA){s.ya=1;s.ac+=dt}s.p=Math.min(1,s.ac/s.pide)},
   toca(s,e){if(e.q==='d'&&!s.dd){s.dd=[e.x,e.y];s.lt=e.t;s.ya=1}else if(s.dd&&(e.q==='u'||e.q==='m'&&Math.hypot(e.x-s.dd[0],e.y-s.dd[1])>U.DEDO_QUIETO))falla(s,'derrama')},
   pasa(s,t){if(s.dd&&!s.mal){s.ac+=Math.min(80,t-s.lt);s.lt=t;s.p=Math.min(1,s.ac/s.pide)}},cierra:s=>!s.mal&&s.ac>=s.pide?1:0},
  /* la tortilla: vuelta y vuelta, deprisa. Una sola vuelta es «boca abajo» */
  tortilla:{fam:'giro',rap:1,nace:()=>({p:0,l:0,c:[]}),
   mide(s,m){const z=m.up[2],l=z>U.LADO?1:z<-U.LADO?-1:0;if(!l||l===s.l)return;if(s.l)s.c.push(m.t);s.l=l;s.c=s.c.filter(x=>m.t-x<=U.VUELTA);s.p=s.c.length/2;if(s.c.length>=2)fin(s,m.t)},
   toca(s,e){if(e.q==='d'){s.d0=[e.t,e.y];return}if(e.q==='u'&&s.d0){if(s.d0[1]-e.y>=U.DESLIZA&&e.t-s.d0[0]<=U.DESLIZA_MS){s.c.push(e.t);s.c=s.c.filter(x=>e.t-x<=U.VUELTA+300);s.p=s.c.length/2;if(s.c.length>=2)fin(s,e.t)}s.d0=null}}},
  bocaabajo:{...postura('postura',u=>u[2]<U.BOCA),toca(s,e){s.de=s.de||{};if(e.q==='d')s.de[e.id]=e.t;else if(e.q==='u')delete s.de[e.id];const n=Object.keys(s.de).length;if(n>=2&&!s.t0)s.t0=e.t;if(n<2)s.t0=0},
   pasa(s,t){if(s.de&&s.t0){s.p=.3+.7*Math.min(1,(t-s.t0)/600);if(t-s.t0>=600)fin(s,t)}}},
  salero:{...postura('postura',u=>u[1]<U.REVES),toca(s,e){if(e.q!=='d')return;s.n=(s.n||0)+1;s.p=s.n/U.TOQUES;if(s.n>=U.TOQUES)fin(s,e.t)}},
  telefono:{...postura('postura',u=>u[1]>U.TEL_Y&&Math.abs(u[2])<U.TEL_Z,U.CALMA_P,800),toca(s,e){if(e.q==='d'){s.d0=e.x<-.2?[e.x,e.y]:null;return}else if(s.d0&&e.q!=='d'){const dx=e.x-s.d0[0];s.p=lim(dx/U.TELEF,0,1);if(Math.abs(e.y-s.d0[1])>.25){s.d0=null;s.p=0}else if(dx>=U.TELEF)fin(s,e.t);if(e.q==='u')s.d0=null}}},
  foto:{...postura('postura',u=>Math.abs(u[0])>U.FOTO_X&&Math.abs(u[2])<U.FOTO_Z,U.FOTO_QUIETO,800),toca(s,e){if(e.q==='d'){s.d0=e.y<-.2?[e.x,e.y]:null;return}if(!s.d0)return;const dy=e.y-s.d0[1];s.p=lim(dy/U.TELEF,0,1);if(Math.abs(e.x-s.d0[0])>.25){s.d0=null;s.p=0}else if(dy>=U.TELEF)fin(s,e.t);if(e.q==='u')s.d0=null}},
  /* la caja fuerte: girar despacio, como una llave, hacia un lado y luego hacia el otro. Deprisa se atasca. Solo de ida sería la foto apaisada */
  /* el eje lo fija el primer giro claro: el de la pantalla (z) o el largo del móvil (y), según se coja; los dos son girar una llave */
  caja:{fam:'giro',rap:1,nace:()=>({p:0,f:0,ac:0,lt:0,at:0}),
   gira(s,d,dt,t,tope){if(Math.abs(d)/Math.max(dt,1)*1000>tope){if(Math.abs(s.ac)>8||s.f)s.at=t;s.ac=0;return}if(!s.f){s.ac+=d;if(Math.abs(s.ac)>=U.LLAVE){s.f=Math.sign(s.ac);s.ac=0}}else{s.ac=Math.max(0,s.ac-d*s.f);if(s.ac>=U.LLAVE){s.f=2;fin(s,t)}}s.p=s.f===2?1:(s.f?.5:0)+.5*Math.min(1,Math.abs(s.ac)/U.LLAVE)},
   mide(s,m){const dt=s.lt?Math.min(80,m.t-s.lt):0;s.lt=m.t;if(!dt)return;const gy=m.g[1],gz=m.g[2];if(!s.ej&&Math.max(Math.abs(gy),Math.abs(gz))>U.MUERTO*2)s.ej=Math.abs(gy)>Math.abs(gz)?1:2;const g=s.ej?m.g[s.ej]:0;this.gira(s,Math.abs(g)<U.MUERTO?0:g*dt/1000,dt,m.t,U.LLAVE_RAPIDO)},
   toca(s,e){if(e.q==='d'){s.da=Math.atan2(e.y,e.x);s.lt=e.t;return}if(e.q!=='m'||s.da===undefined||Math.hypot(e.x,e.y)<.06)return;const a=Math.atan2(e.y,e.x);let d=(a-s.da)*180/Math.PI;d=(d+540)%360-180;s.da=a;const dt=Math.max(1,e.t-s.lt);s.lt=e.t;this.gira(s,d*U.LLAVE/U.DIAL,dt,e.t,U.DIAL_RAPIDO*U.LLAVE/U.DIAL)}},
  /* la bandeja: el viento empuja la bola, cambia de lado dos veces, y hay que inclinar al contrario. Quieto, se cae */
  bandeja:{fam:'mueve',aguanta:1,nace:p=>({p:0,x:0,v:0,tl:0,lt:0,w:p.w,tc:p.tc,td:p.td,v0:p.v}),
   /* la inclinación a los lados, tal cual: da igual si está tumbado o a medias. Solo se vuelca si ha estado tumbado y luego se pone de canto */mide(s,m){if(m.up[2]>.8)s.pl=1;else if(s.pl&&m.t>=s.v0&&m.up[2]<U.BANDEJA_Z)falla(s,'vuelca');s.tl=-m.up[0]},
   toca(s,e){if(e.q==='d')s.d0=e.x;else if(e.q==='u'){s.d0=undefined;s.tl=0}else if(s.d0!==undefined)s.tl=lim((e.x-s.d0)/U.DEDO_BANDEJA,-1,1)*.45},
   pasa(s,t){if(!s.lt){s.lt=t;return}while(s.lt<t&&!s.mal){const h=Math.min(1/60,(t-s.lt)/1000);s.lt+=h*1000;if(s.lt<s.v0){s.x=s.v=0;continue}/* el viento va a rachas: una inclinación fija no lo aguanta, hay que ir corrigiendo */const w=(s.lt<s.tc||s.lt>=s.td?1:-1)*s.w*(1+.35*Math.sin((s.lt-s.v0)/650*Math.PI*2));s.v+=(s.tl*U.BANDEJA*9.8/4+w-s.v*U.ROCE)*h;s.x+=s.v*h;if(Math.abs(s.x)<U.CENTRO)s.cen=(s.cen||0)+h*1000;if(Math.abs(s.x)>1)falla(s,'cae')}s.lt=t;s.p=lim((t-s.v0)/(s.fin-s.v0),0,1)},
   /* no vale ir de lado a lado por casualidad: la bola tiene que pasar en el centro la mitad del rato */cierra:s=>!s.mal&&(s.cen||0)>=(s.fin-s.v0)*.55?1:0},
  /* el martillo: cuatro golpes al compás. Los de fuera de compás restan */
  martillo:{fam:'golpe',aguanta:1,tarde:1,nace:p=>({p:0,b:p.b,h:p.b.map(()=>0),x:0,ve:p.ve}),
   golpe(s,t){const k=s.b.findIndex((b,i)=>!s.h[i]&&Math.abs(t-b)<=s.ve);if(k>=0)s.h[k]=1;else s.x++;const n=s.h.reduce((a,b)=>a+b,0);s.p=n/s.b.length;if(s.x>=2)falla(s,'compas');else if(n===s.b.length)fin(s,t)},
   mide(s,m){if(golpea(s,m,0))this.golpe(s,m.t)},toca(s,e){if(e.q==='d')this.golpe(s,e.t)},cierra:s=>!s.mal&&s.h.reduce((a,b)=>a+b,0)>=s.b.length-1&&s.x<=1?1:0},
  /* la mosca: un manotazo cuando se posa. Antes de tiempo se escapa */
  mosca:{fam:'golpe',rap:1,tarde:1,nace:p=>({p:0,tl:p.tl,tv:p.tv}),
   golpe(s,t){if(t<s.tl)falla(s,'escapa');else if(t<=s.tv){s.p=1;fin(s,t)}},
   mide(s,m){if(golpea(s,m,1))this.golpe(s,m.t)},toca(s,e){if(e.q==='d')this.golpe(s,e.t)},pasa(s,t){if(t>s.tv)falla(s,'tarde')}},
  /* la final, el cava: agitar mucho y, después, quieto hasta que salta el tapón */
  cava:{fam:'final',rap:1,nace:()=>({p:0,n:0,f:0,t0:0}),
   mide(s,m){if(!s.f){TIPOS.agita.mide(s,m);s.ok=0;s.p=.7*Math.min(1,s.n/U.FINAL_S);if(s.n>=U.FINAL_S)s.f=1;return}const q=largo(m.g)<U.CALMA&&(!m.a||largo(m.a)<2.5);if(!q){s.t0=0;return}if(!s.t0)s.t0=m.t;s.p=.7+.3*Math.min(1,(m.t-s.t0)/U.FINAL_QUIETO);if(m.t-s.t0>=U.FINAL_QUIETO)fin(s,m.t)},
   toca(s,e){if(!s.f){if(frota(s,e)){s.n++;s.p=.7*Math.min(1,s.n/(U.FROTES+4));if(s.n>=U.FROTES+4){s.f=1;s.t0=0}}return}if(e.q==='d'){s.dd=[e.x,e.y];s.t0=e.t}else if(e.q==='u'||e.q==='m'&&s.dd&&Math.hypot(e.x-s.dd[0],e.y-s.dd[1])>U.DEDO_QUIETO){s.dd=null;s.t0=0}},
   pasa(s,t){if(s.f&&s.dd&&s.t0){s.p=.7+.3*Math.min(1,(t-s.t0)/U.FINAL_QUIETO);if(t-s.t0>=U.FINAL_QUIETO)fin(s,t)}}}};
 const NORMALES=Object.keys(TIPOS).filter(k=>k!=='cava');
 /* una prueba en marcha: el estado y lo que hay que hacer con cada cosa que llega. Nada cuenta antes de a ni después de c */
 function nace(p){const T=TIPOS[p.id],s=T.nace(p);s.pide=Math.round((p.c-p.a)*.55);s.fin=p.c;return s}
 const en=(p,t)=>t>=p.a&&t<p.c;
 /* los de golpes escuchan desde que acaba la orden: si no, volver de la postura anterior contaría como golpe (tarde) */
 function mide(p,s,m){if(!en(p,m.t)||s.ok||s.mal||TIPOS[p.id].tarde&&m.t<p.v)return;TIPOS[p.id].mide(s,m)}
 function toca(p,s,e){if(!en(p,e.t)||s.ok||s.mal||TIPOS[p.id].tarde&&e.t<p.v)return;const T=TIPOS[p.id];if(T.toca)T.toca(s,e)}
 function pasa(p,s,t){if(s.ok||s.mal||t<p.a)return;const T=TIPOS[p.id];if(T.pasa)T.pasa(s,Math.min(t,p.c))}
 /* al cerrar: [prueba, 1|0, ms desde la orden]. Las de aguantar se deciden aquí */
 function cierra(p,s){const T=TIPOS[p.id];if(T.aguanta&&!s.mal){const ok=T.cierra(s);return[p.i,ok,ok?(s.ok?s.ok-p.o:p.c-p.o):0]}return s.ok?[p.i,1,lim(Math.round(s.ok-p.o),0,20000)]:[p.i,0,0]}

 /* ---- el guion de la ronda: qué pruebas, en qué orden y cuándo. Lo mismo da lo mismo ---- */
 const parecida=(a,b)=>TIPOS[a].fam===TIPOS[b].fam||a==='bandeja'&&b==='sopa'||a==='sopa'&&b==='bandeja';
 function guion(sem){
  const R=azar(mezcla(sem,31));let l=null;
  for(let v=0;v<400&&!l;v++){const q=NORMALES.slice();for(let i=q.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[q[i],q[j]]=[q[j],q[i]]}const x=q.slice(0,CUANTAS.reduce((a,b)=>a+b,0));if(x.every((k,i)=>!i||!parecida(x[i-1],k))&&x.at(-1)!=='agita')l=x}
  const p=[],an=[];let t=CUENTA,i=0;
  CUANTAS.forEach((n,nv)=>{if(nv){an.push([t,nv]);t+=ANUNCIO}for(let k=0;k<n;k++){p.push(una(l[i],i,nv,t,NIVEL[nv],R));t=p.at(-1).c+HUECO;i++}});
  an.push([t,4]);t+=ANUNCIO_F;p.push({...una('cava',i,4,t,FINAL,R),f:1});t=p.at(-1).c+HUECO;
  return{p,an,dura:t+COLA}}
 function una(id,i,n,o,d,R){const v=o+ORDEN,c=v+d,p={i,id,n,o,a:o+U.ESCUCHA,v,c};
  if(id==='martillo'){const ent=Math.round((d-650)/4);p.b=[0,1,2,3].map(k=>v+350+k*ent);p.ve=Math.round(ent*U.COMPAS)}
  if(id==='mosca'){p.tl=v+Math.round(d*(.15+.3*R()));p.tv=Math.min(c,p.tl+U.MOSCA)}
  if(id==='bandeja'){p.w=Math.round(((R()<.5?-1:1)*(1.7+.4*R()))*100)/100;/* el primer viento dura lo bastante para tirar la bola de quien no hace nada; el segundo cambio, solo si queda rato */p.tc=v+1550+Math.round(R()*200);p.td=c-p.tc>1400?p.tc+Math.round((c-p.tc)*(.45+.1*R())):c+1}
  return p}
 /* qué pasa en t: {q:'cuenta'|'anuncio'|'orden'|'prueba'|'hueco'|'fin', p: la prueba, nv: el nivel que se anuncia} */
 function ve(g,t){if(t<CUENTA)return{q:'cuenta'};for(const p of g.p){if(t<p.o){const an=g.p[p.i-1],a=g.an.find(x=>t>=x[0]&&x[0]>=(an?an.c:0)&&t<p.o);return a?{q:'anuncio',nv:a[1],p}:{q:'hueco',p:g.p[p.i-1]||p}}if(t<p.v)return{q:'orden',p};if(t<p.c)return{q:'prueba',p}}const u=g.p.at(-1);return t<u.c+HUECO?{q:'hueco',p:u}:{q:'fin',p:u}}

 /* ---- el registro y los puntos ---- */
 const N=CUANTAS.reduce((a,b)=>a+b,0)+1;
 const limpia=l=>Array.isArray(l)&&l.length<=N*2&&l.every(x=>Array.isArray(x)&&x.length===3&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<N&&(x[1]===0||x[1]===1)&&Number.isInteger(x[2])&&x[2]>=0&&x[2]<=20000)?une([],l):null;
 /* une dos registros por número de prueba: lo primero que llegó, manda */
 function une(a,b){const m=new Map();for(const x of a)if(!m.has(x[0]))m.set(x[0],[x[0],x[1],x[2]]);for(const x of b)if(!m.has(x[0]))m.set(x[0],[x[0],x[1],x[2]]);return[...m.values()].sort((x,y)=>x[0]-y[0])}
 /* por cada acierto, 10 y hasta 5 más por rapidez (3 en las de aguantar); desde el tercero seguido, 2 más; la final, doble */
 function puntos(g,to){const r={};to.forEach(x=>{r[x[0]]=x});let pts=0,ok=0,ra=0,mx=0;const po=[];
  g.p.forEach(p=>{const x=r[p.i];if(!x||!x[1]){ra=0;po.push(0);return}ok++;ra++;mx=Math.max(mx,ra);const T=TIPOS[p.id],rap=T.rap?Math.round(5*lim(1-(x[2]-ORDEN)/(p.c-p.v),0,1)):3;let q=10+rap+(ra>=3?2:0);if(p.f)q*=2;pts+=q;po.push(q)});
  return{pts,ok,mx,po}}
 return{U,CUENTA,ORDEN,HUECO,NIVEL,FINAL,N,TIPOS,NORMALES,azar,mezcla,guion,ve,nace,mide,toca,pasa,cierra,en,limpia,une,puntos,parecida}})();
if(typeof module!=='undefined')module.exports=MicroMotor;

if(typeof document!=='undefined')window.Micro=(()=>{
 const P3=MicroMotor,ID='micro',es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es(),N=P3.N;
 /* lo que dice cada prueba: la orden (una o dos palabras), la escena, cómo con el movimiento, cómo con el dedo, y su color */
 const TX={agita:['¡AGITA!','La gaseosa','Agita el móvil','Frota la pantalla','#2f8a3e'],sopa:['¡QUIETO!','La sopa, sin derramar','Túmbalo y no lo muevas','Deja el dedo quieto','#d9731e'],
  tortilla:['¡VOLTEA!','La tortilla, vuelta y vuelta','Dale la vuelta y otra vez','Desliza hacia arriba dos veces','#c9962a'],bocaabajo:['¡BOCA ABAJO!','Que nadie vea tus cartas','La pantalla, al suelo','Pon dos dedos','#c8281c'],
  salero:['¡DEL REVÉS!','El salero','Ponlo cabeza abajo','Toca deprisa','#2f7fa8'],telefono:['¡AL TELÉFONO!','¡Ring, ring!','Pégatelo a la oreja','Desliza el botón verde','#3a9a5a'],
  foto:['¡FOTO!','Apaisada y sin moverse','Ponlo de lado, quieto','Baja la cortinilla','#7a4dbf'],caja:['¡CAJA FUERTE!','Gira la rueda como una llave','Gíralo despacio a un lado, y vuelve','Gira la rueda despacio','#5a5f6b'],
  bandeja:['¡LA BANDEJA!','Que no se caiga la bola','Túmbalo e inclínalo al contrario de la bola','Arrastra al contrario de la bola','#a8743a'],martillo:['¡AL COMPÁS!','Un martillazo en cada «pum»','Un golpe seco en cada «pum»','Toca en cada «pum»','#8a5a2b'],
  mosca:['¡LA MOSCA!','Espera a que se pose','Un golpe seco cuando se pose','Toca cuando se pose','#3d6b3d'],cava:['¡DESCORCHA!','Agita el cava y, luego, quieto','Agita y, luego, quieto','Frota y, luego, deja el dedo quieto','#b8902a']};
 const MAL={derrama:'¡Se ha derramado!',escapa:'¡Se ha escapado!',tarde:'¡Se ha ido!',cae:'¡Se ha caído la bola!',vuelca:'¡Así no es una bandeja!',compas:'¡Fuera de compás!'};
 const plantea=()=>{const s=Math.floor(Math.random()*1e9);return{q:'¡Visto y no visto!',s,dura:P3.guion(s).dura}};
 /* lo que llega se une a lo que ya había: el registro solo crece */
 const recibe=(p,v)=>{const to=v&&P3.limpia(v.to);if(!to)return null;const a=G.resp[p.id]&&G.resp[p.id].to;return{to:a?P3.une(a,to):to}};
 /* ---- sonidos: cada orden tiene el suyo, en la tele y en el móvil ---- */
 function son(id,k=1){if(quieto()&&k<.5)return;const v=.2*k;tone(784,.09,'triangle',v);tone(1175,.14,'triangle',v,.08);const a=.2;
  ({agita:()=>{for(let i=0;i<6;i++)hit(a+i*.07,.3*k,.05,5200)},sopa:()=>hit(a,.18*k,.6,700),tortilla:()=>{hit(a,.25*k,.35,3400);tone(330,.2,'sine',v,a+.1);tone(660,.25,'sine',v,a+.25)},bocaabajo:()=>{hit(a,.4*k,.05,2600);hit(a+.08,.3*k,.05,2200)},
   salero:()=>{for(let i=0;i<5;i++)tone(2400+i*170,.05,'sine',v*.6,a+i*.05)},telefono:()=>{for(let i=0;i<6;i++)tone(i%2?1320:1580,.06,'square',v*.35,a+i*.065)},foto:()=>{hit(a,.5*k,.04,4000);hit(a+.09,.4*k,.06,2500)},
   caja:()=>{for(let i=0;i<3;i++)hit(a+i*.12,.35*k,.03,1600)},bandeja:()=>{tone(523,.12,'sine',v,a);tone(494,.12,'sine',v,a+.12);tone(523,.18,'sine',v,a+.24)},martillo:()=>{hit(a,.5*k,.08,500);hit(a+.25,.5*k,.08,500)},
   mosca:()=>tone(190,.5,'sawtooth',v*.25,a),cava:()=>{hit(a,.6*k,.12,900);tone(1047,.3,'triangle',v,a+.1)}}[id]||(()=>{}))()}
 const bien=()=>{tone(880,.08,'triangle',.18);tone(1319,.16,'triangle',.18,.07)},fallo=()=>{tone(220,.12,'square',.07);tone(165,.22,'square',.07,.1)};

 /* ---- el dibujo de cada prueba, con el lienzo: lo usan el móvil (en grande) y la tele sin 3D (en pequeño). o={p,ok,mal,x,t} ---- */
 const TINTA='#1b120c';
 function dibuja(g,id,x,y,R,o){const t=o.t||0,p=Math.max(0,Math.min(1,o.p||0)),k=R/100,ok=o.ok,mal=o.mal;g.save();g.translate(x,y);g.scale(k,k);g.lineWidth=6;g.lineJoin=g.lineCap='round';g.strokeStyle=TINTA;
  const F=(c)=>{g.fillStyle=c;g.fill();g.stroke()},rr=(a,b,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(a,b,w,h,r):g.rect(a,b,w,h)},ci=(a,b,r)=>{g.beginPath();g.arc(a,b,r,0,7)},ag=ok?0:Math.sin(t*40)*(o.act?1:0);
  if(id==='agita'||id==='cava'){const cv=id==='cava',sh=(o.act&&!ok?Math.sin(t*38)*10:0);g.rotate(sh*.02);rr(-26,-30,52,100,14);F(cv?'#1f4a2a':'#3fa34d');rr(-14,-62,28,36,6);F(cv?'#1f4a2a':'#3fa34d');rr(-17,-72,34,14,5);F(cv?'#e8c24a':'#c8281c');rr(-26,0,52,36,4);F('#fff6dc');
   for(let i=0;i<Math.round(p*9);i++){ci(-14+(i*13)%28,58-(i*17)%60,4+(i%3));g.fillStyle='#ffffffcc';g.fill()}
   if(ok){for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.22;ci(Math.cos(a)*(40+i%3*14),-80+Math.sin(a)*40-(i%2)*14,9+i%3*3);F('#fffaf0')}if(cv){rr(-10,-128,20,22,5);F('#d9b27a')}}}
  else if(id==='sopa'){const in_=mal?.5:0;g.rotate(in_);g.beginPath();g.ellipse(0,0,70,22,0,0,7);F('#fffaf0');g.beginPath();g.moveTo(-70,0);g.quadraticCurveTo(0,90,70,0);F('#fffaf0');g.beginPath();g.ellipse(0,2,58,15,0,0,7);F('#e08a1e');
   for(let i=0;i<4;i++){ci(-30+i*20,2+(i%2)*4,4);g.fillStyle='#fff3';g.fill()}if(mal){for(let i=0;i<6;i++){ci(70+i*9,10+i*12,6);F('#e08a1e')}}g.beginPath();g.moveTo(30,-4);g.lineTo(78,-60);g.lineWidth=9;g.stroke();g.lineWidth=6}
  else if(id==='tortilla'){g.beginPath();g.ellipse(0,30,70,20,0,0,7);F('#3a3a42');rr(64,22,60,14,6);F('#5a3a22');const h=ok?0:Math.sin(p*Math.PI)*80,ro=p*Math.PI*2;g.save();g.translate(0,18-h);g.scale(1,Math.max(.15,Math.abs(Math.cos(ro))));g.beginPath();g.ellipse(0,0,56,16,0,0,7);F(Math.cos(ro)>0?'#f2c94c':'#d9a23a');g.restore()}
  else if(id==='bocaabajo'){const f=ok?1:p>.3?(p-.3)/.7:0,sx=Math.cos(f*Math.PI);g.save();g.scale(Math.max(.05,Math.abs(sx)),1);rr(-46,-64,92,128,12);F(sx>0?'#fffaf0':'#c8281c');if(sx>0){g.beginPath();g.moveTo(0,22);g.bezierCurveTo(-34,-6,-22,-34,0,-16);g.bezierCurveTo(22,-34,34,-6,0,22);g.fillStyle='#c8281c';g.fill()}else{for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(-40,i*24);g.lineTo(40,i*24+20);g.strokeStyle='#ffffff55';g.stroke()}g.strokeStyle=TINTA}g.restore()}
  else if(id==='salero'){const r=ok?Math.PI:p>.2?Math.PI*Math.min(1,(p-.2)/.6):0;g.save();g.translate(0,-10);g.rotate(r);rr(-24,-30,48,70,10);F('#fffaf0');g.beginPath();g.arc(0,-30,24,Math.PI,0);F('#9aa3ad');for(let i=-1;i<=1;i++){ci(i*9,-42,2.5);g.fillStyle=TINTA;g.fill()}g.restore();
   g.beginPath();g.ellipse(0,74,52,16,0,0,7);F('#fffaf0');ci(4,72,12);F('#f2b81e');if(r>2.5)for(let i=0;i<8;i++){const q=((t*3+i*.13)%1);ci(-10+(i*7)%20,40+q*30,3);g.fillStyle='#fffaf0';g.fill()}}
  else if(id==='telefono'){const sa=ok?0:Math.sin(t*50)*.15;g.rotate(sa);g.beginPath();g.moveTo(-60,-30);g.quadraticCurveTo(0,-62,60,-30);g.lineTo(54,-6);g.quadraticCurveTo(0,-30,-54,-6);g.closePath();F('#c8281c');rr(-44,-10,88,64,14);F('#c8281c');ci(0,22,18);F('#fffaf0');
   if(!ok)for(let i=0;i<3;i++){g.beginPath();g.arc(0,-40,70+i*14,-2.4,-2.1);g.stroke();g.beginPath();g.arc(0,-40,70+i*14,-1.04,-.74);g.stroke()}else{rr(-70,-112,140,46,20);F('#fffaf0');g.fillStyle=TINTA;g.font='400 30px '+fuente();g.textAlign='center';g.textBaseline='middle';g.fillText('¿Diga?',0,-89)}}
  else if(id==='foto'){g.rotate(ok?0:-Math.PI/2*(1-p));rr(-66,-40,132,84,14);F('#2a2d38');rr(-30,-54,40,18,5);F('#2a2d38');ci(6,2,30);F('#5a5f6b');ci(6,2,18);F('#7fb8e0');ci(46,-24,7);F('#ffd94a');if(ok){g.globalAlpha=.75;ci(6,2,110);g.fillStyle='#fff';g.fill();g.globalAlpha=1}}
  else if(id==='caja'){rr(-70,-70,140,140,14);F('#6b707c');rr(-58,-58,116,116,10);F(ok?'#2a2d38':'#5a5f6b');if(ok){rr(-50,-20,100,60,6);F('#f2c94c');rr(-58,-58,30,116,6);F('#8a8f9b')}else{g.save();g.rotate(o.ang!==undefined?o.ang:p*Math.PI*1.4);ci(0,0,34);F('#c9ced8');for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.beginPath();g.moveTo(0,-34);g.lineTo(0,-24);g.stroke()}g.beginPath();g.moveTo(0,0);g.lineTo(0,-22);g.lineWidth=9;g.stroke();g.restore()}}
  else if(id==='bandeja'){const b=Math.max(-1.15,Math.min(1.15,o.x||0)),in_=-b*.12;g.rotate(in_);g.beginPath();g.ellipse(0,20,88,14,0,0,7);F('#c9ced8');rr(-88,14,176,10,5);F('#9aa3ad');if(!mal){ci(b*70,0,16);F('#c8281c')}else{ci(b>0?110:-110,60,16);F('#c8281c')}g.rotate(-in_);g.setLineDash([6,8]);g.beginPath();g.moveTo(-31,-30);g.lineTo(-31,40);g.moveTo(31,-30);g.lineTo(31,40);g.strokeStyle='#ffffff66';g.lineWidth=3;g.stroke();g.setLineDash([])}
  else if(id==='martillo'){const n=o.n||0;rr(-60,40,120,40,8);F('#b5803e');rr(-4,40-26*(1-Math.min(1,n/4)),8,26*(1-Math.min(1,n/4))+2,2);F('#9aa3ad');const b=o.bt||0;g.save();g.translate(40,10);g.rotate(-.9+b*.9);rr(-6,-70,12,80,5);F('#8a5a2b');rr(-34,-84,56,26,6);F('#5a5f6b');g.restore()}
  else if(id==='mosca'){const ps=o.ps,fx=ps?0:Math.sin(t*5.3)*60,fy=ps?30:-30+Math.cos(t*7.1)*30;if(!mal){g.beginPath();g.ellipse(0,50,64,12,0,0,7);F('#d9a23a');g.save();g.translate(fx,fy);if(ok)g.scale(1.4,.3);ci(0,0,13);F(TINTA);if(!ok){const al=Math.sin(t*90)*.6;[-1,1].forEach(s=>{g.save();g.rotate(s*(.6+al));g.beginPath();g.ellipse(s*14,-10,12,7,0,0,7);F('#ffffffcc');g.restore()})}g.restore()}else{g.font='400 40px '+fuente();g.fillStyle='#fffaf0';g.textAlign='center';g.fillText('zzz…',40,-50)}}
  g.restore()}
 const fuente=()=>getComputedStyle(document.body).getPropertyValue('--tit')||'sans-serif';

 /* ================= MÓVIL ================= */
 /* El móvil sabe qué toca por la semilla y su reloj, y decide él: vibra y suena al momento. En el iPhone no vibra: por eso siempre hay también sonido y color */
 const yoM={k:'',to:[],g:null,st:null,pi:-1,vis:{},lt:0,ed:0,ult:0,tim:0,lat:0,ek:''};let cuM=0,ACC=null,lento=null,dedos={};
 const memoria=()=>{if(yoM.k===E.k&&yoM.g)return;Object.assign(yoM,{k:E.k,to:[],g:P3.guion(E.d.s),st:null,pi:-1,vis:{},ek:''});try{const o=JSON.parse(memo(ID));const l=o&&o.k===E.k&&P3.limpia(o.to);if(l)yoM.to=l}catch(e){}};
 const tM=()=>Compas.movil(),toca1=()=>Compas.mio(ID)&&!env&&!(yo()||{}).ok&&!E.pau;
 const vivoM=()=>{const s=yoM.st;return s&&yoM.pi>=0?[yoM.pi,Math.round(Math.max(0,Math.min(1,s.p||0))*100),s.mal?2:s.ok?1:0,Math.round(Math.max(-2,Math.min(2,s.x||0))*100)]:null};
 const dice=()=>({t:'fie',id:M.id,k:yoM.k,to:yoM.to,p:vivoM()});
 /* por el hilo directo en cada cosa; por internet, con freno, y un latido para la tele que se haya recargado */
 function envia(ya){if(ya)Directo.alTele(dice());if(yoM.tim)return;const f=()=>{yoM.tim=0;if(!E||E.k!==yoM.k||!redM||!redM.vivo())return;redM.decir(dice());yoM.ult=Date.now()};yoM.tim=setTimeout(f,Math.max(0,(Directo.va()?700:180)-(Date.now()-yoM.ult)))}
 function apunta(x){if(yoM.to.some(y=>y[0]===x[0]))return;yoM.to=P3.une(yoM.to,[x]);memo(ID,JSON.stringify({k:yoM.k,to:yoM.to}));envia(1)}
 /* cuántas lleva seguidas contando la i, que acaba de salir bien: desde la tercera, puntos de más */
 const seguidas=i=>{let n=1;for(let k=i-1;k>=0;k--){const x=yoM.to.find(y=>y[0]===k);if(!x||!x[1])break;n++}return n};
 /* lo que se nota en la mano, una sola vez */
 const una=k=>{if(yoM.vis[k])return false;yoM.vis[k]=1;return true};
 function efectos(p,s,t){
  if(t<p.v&&una('o'+p.i)){son(p.id);vibra(40)}
  if(s.ok&&una('k'+p.i)){vibra([40,40,90]);bien();const n=seguidas(p.i);yoM.dic=n>=3?'¡'+n+' SEGUIDAS!':'¡BIEN!';yoM.dt=performance.now();yoM.dc=n>=3?'#ffd94a':'#5fae4a'}
  if(s.mal&&una('m'+p.i)){vibra(260);fallo();yoM.dic=MAL[s.mal]||'¡Fallo!';yoM.dt=performance.now();yoM.dc='#e0402f'}
  if(p.id==='martillo'){const k=p.b.findIndex(b=>t>=b&&t<b+80);if(k>=0&&una('b'+p.i+k)){hit(0,.45,.07,520);vibra(25)}}
  if(p.id==='mosca'&&t>=p.tl&&una('l'+p.i)){tone(150,.12,'sine',.12);vibra(20)}
  if(p.id==='bandeja'&&(t>=p.tc&&una('w1'+p.i)||t>=p.td&&una('w2'+p.i)))hit(0,.25,.4,900)}
 function corre(){cancelAnimationFrame(cuM);const f=()=>{
  if(!Compas.mio(ID)||env)return;const z=$('mcz');if(!z)return;memoria();const t=tM(),T=performance.now(),g=yoM.g,v=P3.ve(g,t);
  if(!E.pau){
   if(yoM.st&&yoM.pi>=0){const p=g.p[yoM.pi];P3.pasa(p,yoM.st,t);efectos(p,yoM.st,t);if(t>=p.c){const r=P3.cierra(p,yoM.st);if(P3.TIPOS[p.id].aguanta&&una(r[1]?'k'+p.i:'m'+p.i)){if(r[1]){vibra([40,40,90]);bien();const n=seguidas(p.i);yoM.dic=n>=3?'¡'+n+' SEGUIDAS!':'¡BIEN!';yoM.dc=n>=3?'#ffd94a':'#5fae4a'}else{vibra(260);fallo();yoM.dic=MAL[yoM.st.mal]||'¡Fallo!';yoM.dc='#e0402f'}yoM.dt=T}apunta(r);yoM.st=null;yoM.pi=-1}}
   const p=(v.q==='orden'||v.q==='prueba')&&v.p;if(p&&yoM.pi!==p.i&&!yoM.to.some(x=>x[0]===p.i)){yoM.st=P3.nace(p);yoM.pi=p.i;dedos={}}
   if(v.q==='anuncio'&&una('a'+v.nv)){vibra([60,60,60]);if(v.nv===4)drumroll(1.2);else[523,659,784,1047].forEach((f,i)=>tone(f,.12,'triangle',.18,i*.07))}
   if(v.q==='cuenta'){const n=Math.ceil((P3.CUENTA-t)/1000);if(n>0&&n<=3&&una('c'+n))tone(392,.12,'triangle',.16)}
   if(v.q==='fin'){manda({to:yoM.to});return}
   /* la tele, al día: el directo en cuanto cambia algo, y por internet cada poco */
   const q=vivoM(),qk=q?q.join():'';if(qk!==yoM.ek&&T-yoM.ed>90){yoM.ek=qk;yoM.ed=T;Directo.alTele(dice())}if(T-yoM.lat>1500&&t>P3.CUENTA){yoM.lat=T;envia(1)}}
  pintaM(z,g,v,t,T);cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 /* la pantalla: la orden en grande, cómo se hace, el dibujo con lo que lleva, y cómo va la ronda */
 function pintaM(z,g,v,t,T){
  const p=v.p,s=yoM.st&&p&&yoM.pi===p.i?yoM.st:null,x=p&&yoM.to.find(y=>y[0]===p.i),tq=!Meneo.va(),r=P3.puntos(g,yoM.to);
  let a='',b='',f=v.q,col='#2a2350';
  if(f==='cuenta'){a=String(Math.max(1,Math.ceil((P3.CUENTA-t)/1000)));b='¡Atentos a la orden!'}
  else if(f==='anuncio'){a=v.nv===4?'¡PRUEBA FINAL!':'¡MÁS RÁPIDO!';b=v.nv===4?'Vale el doble':'Velocidad '+(v.nv+1)+' de 4';col=v.nv===4?'#b8902a':'#e0402f'}
  else if(f==='orden'||f==='prueba'){a=TX[p.id][0];b=TX[p.id][tq?3:2];col=TX[p.id][4]}
  else if(f==='hueco'){a=x?x[1]?'¡BIEN!':'¡FALLO!':'…';b=x&&!x[1]?'A por la siguiente':'';col=x?x[1]?'#3a8a3a':'#7a2a22':'#2a2350'}
  else{a='¡Tiempo!';b=''}
  const o=$('mct'),h=$('mcp'),n=$('mcn'),cf=z.dataset.f!==f;z.dataset.f=f;z.style.setProperty('--mc',col);z.style.setProperty('--l',Math.max(4,...a.split(' ').map(w=>[...w].length)));if(o.textContent!==a||cf||z.clientWidth!==yoM.zw){yoM.zw=z.clientWidth;o.textContent=a;ajusta(o)}if(h.textContent!==b)h.textContent=b;
  const nn=p&&f!=='cuenta'?'Prueba '+(p.i+1)+' de '+N+' · '+r.pts+' puntos':r.pts+' puntos';if(n.textContent!==nn)n.textContent=nn;
  const c=$('mcc');if(!c)return;const dp=Math.min(2,devicePixelRatio||1),W=c.clientWidth,A=c.clientHeight;if(!W)return;if(c.width!==Math.round(W*dp)||c.height!==Math.round(A*dp)){c.width=Math.round(W*dp);c.height=Math.round(A*dp)}
  const q=c.getContext('2d');q.setTransform(dp,0,0,dp,0,0);q.clearRect(0,0,W,A);if(!p||f!=='prueba'&&!(f==='hueco'&&yoM.dic))return;
  /* abajo puede ir el deslizador o el compás: el dibujo, un poco más arriba */const bajo=p.id==='martillo'||tq&&(p.id==='telefono'),R=Math.min(W,A*(bajo?.7:.8))*.3,cx=W/2,cy=A*(bajo?.42:.5),ok=s?!!s.ok:!!(x&&x[1]),mal=s?!!s.mal:!!(x&&!x[1]);
  /* el aro de lo que lleva y el de lo que queda */
  if(f==='prueba'){const u=Math.max(0,Math.min(1,(p.c-t)/(p.c-p.v)));q.lineCap='round';q.lineWidth=10;q.strokeStyle='#ffffff2a';q.beginPath();q.arc(cx,cy,R*1.32,0,7);q.stroke();q.strokeStyle=u<.3?'#ff8a6a':'#fff6dc';q.beginPath();q.arc(cx,cy,R*1.32,-Math.PI/2,-Math.PI/2+u*Math.PI*2);q.stroke();
   if(s&&!ok&&!mal){q.lineWidth=16;q.strokeStyle='#ffd94a';q.beginPath();q.arc(cx,cy,R*1.16,-Math.PI/2,-Math.PI/2+Math.max(.02,Math.min(1,s.p||0))*Math.PI*2);q.stroke()}}
  const ps=p.id==='mosca'&&t>=p.tl,nh=s&&s.h?s.h.reduce((a,b)=>a+b,0):0,bt=p.id==='martillo'?Math.max(0,1-Math.min(...p.b.map(b=>Math.abs(t-b)))/160):0,ang=s&&p.id==='caja'?(s.f===2?0:(s.f?s.f*Math.PI*.6:0)+(s.ac||0)*(s.f?-s.f:Math.sign(s.ac||1))*Math.PI/180*1.2):undefined;
  dibuja(q,p.id,cx,cy,R,{t:T/1000,p:s?s.p:x&&x[1]?1:0,ok,mal,x:s?s.x:0,act:s&&f==='prueba',ps,n:nh,bt,ang});
  if(p.id==='martillo'&&f==='prueba'){p.b.forEach((b,i)=>{const yb=A-22,xb=cx+(i-1.5)*42,dd=b-t;q.beginPath();q.arc(xb,yb,14,0,7);q.fillStyle=s&&s.h[i]?'#5fae4a':dd<0?'#ffffff33':'#fff6dc';q.fill();q.lineWidth=4;q.strokeStyle=TINTA;q.stroke();if(dd>0&&dd<700){q.beginPath();q.arc(xb,yb,14+dd/700*30,0,7);q.strokeStyle='#ffd94a';q.lineWidth=3;q.stroke()}})}
  if(tq&&f==='prueba'&&p.id==='telefono'){const y=A-30;q.fillStyle='#ffffff33';q.beginPath();(q.roundRect||q.rect).call(q,W*.1,y-24,W*.8,48,24);q.fill();const u=s?Math.max(0,Math.min(1,s.p||0)):0;q.beginPath();q.arc(W*.1+24+u*(W*.8-48),y,20,0,7);q.fillStyle='#3a9a5a';q.fill();q.lineWidth=4;q.strokeStyle=TINTA;q.stroke()}
  if(tq&&f==='prueba'&&p.id==='foto'){const u=s?Math.max(0,Math.min(1,s.p||0)):0;q.fillStyle='#1b120ccc';q.fillRect(0,0,W,24+u*A*.5);q.fillStyle='#fff6dc';q.fillRect(W*.4,18+u*A*.5,W*.2,8)}
  /* el sello: bien o mal */
  const pn=performance.now()-(yoM.dt||0);if(yoM.dic&&pn<1100){q.save();q.translate(cx,A*.18);const e=pn<140?.5+pn/280:1;q.scale(e,e);q.rotate(-.06);q.font='400 '+Math.round(Math.min(W*.13,54))+'px '+fuente();q.textAlign='center';q.textBaseline='middle';q.lineWidth=10;q.lineJoin='round';q.strokeStyle=TINTA;q.strokeText(yoM.dic,0,0);q.fillStyle=yoM.dc||'#fff6dc';q.fillText(yoM.dic,0,0);q.restore()}}
 /* la orden, lo más grande que quepa sin partir ninguna palabra: cada letra de esta fuente es casi tan ancha como alta */
 const ajusta=e=>{e.style.fontSize='';let f=parseFloat(getComputedStyle(e).fontSize)||40;const n=e.textContent.trim().split(/ +/).length;for(let i=0;i<14&&(e.scrollWidth>e.clientWidth+1||Math.round(e.getBoundingClientRect().height/f)>n);i++){f*=.92;e.style.fontSize=f.toFixed(1)+'px'}};
 function movil(p){
  if(env||p.ok){const to=env&&env.v&&env.v.to,r=to&&E.d.s?P3.puntos(P3.guion(E.d.s),to):null;return[espera('¡Tiempo!',r?(E.uno?'Habéis cumplido ':'Has cumplido ')+r.ok+' de '+N+', '+r.pts+' puntos. A ver en la tele.':'A ver en la tele.'+(pend?'</p><p class="yendo">Enviando…':''),7),'mcZ'+!!pend+E.k]}
  memoria();Meneo.solo();Meneo.empieza();setTimeout(corre,0);const toc=!Meneo.puede()||Meneo.falla();
  if(!Meneo.va()&&!toc)return[`<div class="pdc1"><h2>Coge el móvil</h2><p>Se juega moviendo el móvil. Agárralo fuerte, con la mano entera.</p><button class="btn big red" data-m="meneosi">Empezar</button></div>`,'mcA'+E.k];
  const T=!Meneo.va();return[`<div class="mcz ${T?'tq':''}" id="mcz" ${T?'role="button" tabindex="0" aria-label="Zona para jugar con el dedo"':''}><p class="mcn" id="mcn"></p><h2 class="mct" id="mct" role="status"></h2><canvas id="mcc" aria-hidden="true"></canvas><p class="mcp" id="mcp"></p></div>${T&&Meneo.puede()?'<button class="btn ghost" data-m="meneosi">Probar otra vez con el movimiento</button>':''}`,'mcJ'+E.k+Meneo.n()]}
 /* sin sensores: toda la pantalla es para el dedo, en anchos de pantalla desde el centro */
 function dedo(e,q){const z=$('mcz');if(!z||!z.classList.contains('tq')||Meneo.va()||!toca1()||!yoM.st)return;const r=z.getBoundingClientRect(),p=yoM.g.p[yoM.pi];P3.toca(p,yoM.st,{t:tM(),q,x:(e.clientX-r.left-r.width/2)/r.width,y:(e.clientY-r.top-r.height/2)/r.width,id:e.pointerId||1})}
 document.addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('#mcz.tq'))||e.button>0)return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(x){}dedos[e.pointerId]=1;dedo(e,'d')});
 document.addEventListener('pointermove',e=>{if(dedos[e.pointerId]&&e.target.closest&&e.target.closest('#mcz.tq'))dedo(e,'m')});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(!dedos[e.pointerId])return;delete dedos[e.pointerId];dedo(e,'u')}));
 document.addEventListener('keydown',e=>{if(e.repeat||!$('mcz')||![' ','Enter'].includes(e.key))return;const z=$('mcz'),r=z.getBoundingClientRect();e.preventDefault();dedo({clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:9},'d')});
 document.addEventListener('keyup',e=>{if(!$('mcz')||![' ','Enter'].includes(e.key))return;const z=$('mcz'),r=z.getBoundingClientRect();e.preventDefault();dedo({clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:9},'u')});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#mcz'))e.preventDefault()});
 /* con los sensores: la aceleración sin la gravedad, que meneo.js no guarda. Si el móvil no la da, se quita la gravedad con una media lenta */
 addEventListener('devicemotion',e=>{if(!E||E.juego!==ID)return;const a=e.acceleration;if(a&&a.x!==null&&a.x!==undefined){ACC=[a.x,a.y,a.z];return}const b=e.accelerationIncludingGravity;if(!b||b.x===null||b.x===undefined)return;const w=[b.x,b.y,b.z];lento=lento?lento.map((x,i)=>x+(w[i]-x)*.08):w;ACC=w.map((x,i)=>x-lento[i])});
 const postura=u=>!u?'':u[2]>.9?'Tumbado, pantalla arriba':u[2]<-.8?'Boca abajo':u[1]<-.8?'Del revés':Math.abs(u[0])>.85?'De lado':u[1]>.8&&Math.abs(u[2])<.25?'De pie, como un teléfono':'';
 addEventListener('DOMContentLoaded',()=>Meneo.apunta(ID,{t:['Agárralo fuerte, con la mano entera','Sale una orden detrás de otra: agitar, darle la vuelta, ponerlo de lado, un golpe seco… Gestos cortos y sin soltarlo.','Agítalo o dale la vuelta'],siempre:1,g:'agita',b:['Tu móvil es el mando','Coger el mando'],
  sigue(m){if(!toca1()||!yoM.st||!m.s.up)return;const L=m.s.l[m.s.l.length-1];if(!L||L[0]===yoM.lt)return;yoM.lt=L[0];P3.mide(yoM.g.p[yoM.pi],yoM.st,{t:tM(),g:[L[1],L[2],L[3]],up:m.s.up,a:ACC})},
  prueba(l,m){return ACC&&Math.hypot(...ACC)>P3.U.SACUDE?'¡Eso es agitar!':postura(m.s.up)}}));
 const pie=()=>{const r=(E.d.res||{})[(yo()||{}).id];if(!r)return'';return`<p>${(E.uno?'Cumplisteis ':'Cumpliste ')+r.n+' de '+N}${r.mx>=3?'; la mejor racha, '+r.mx+' seguidas':''}.</p>`};

 /* ================= TELE ================= */
 /* por persona: lo que ha llegado de su registro y lo último que ha dicho su prueba en marcha (lp: [prueba, de 0 a 100, 1 bien | 2 mal, la bola de la bandeja]) */
 let vk='',vivo={},gT=null;const mira=()=>{if(vk!==G.k||!gT){vk=G.k;vivo={};gT=P3.guion(G.d.s)}},de=i=>vivo[i]||(vivo[i]={to:[],lp:null,lt:0,pk:'',a:0});
 function oye(m){if(!va()||m.k!==G.k||!G.j[m.id])return;const to=P3.limpia(m.to);if(!to)return;mira();const o=de(m.id);o.to=P3.une(o.to,to);const q=m.p;
  if(Array.isArray(q)&&q.length===4&&q.every(Number.isInteger)&&q[0]>=0&&q[0]<N&&Math.abs(q[3])<=200){const k=q.join();if(k!==o.pk){if(o.lp&&o.lp[0]===q[0]&&q[1]!==o.lp[1])o.lt=performance.now();o.pk=k;o.lp=q}}}
 const reg=i=>{const r=G.resp[i];return r&&r.to?P3.une(r.to,de(i).to):de(i).to};
 const tT=()=>G.fase==='jugar'?Compas.tele():1e9;
 /* cómo le va a alguien en una prueba: 1 bien, -1 mal (el fallo se enseña un poco después de cerrar, por si llega tarde un acierto), 0 aún no se sabe.
    Mientras sale la orden siguiente, se sigue viendo cómo le fue en la anterior */
 const enseña=(v)=>v.q==='orden'&&v.p.i>0?gT.p[v.p.i-1]:v.q==='prueba'||v.q==='hueco'?v.p:null;
 const como=(i,p,t)=>{const x=reg(i).find(y=>y[0]===p.i);return x?x[1]?1:-1:t>=p.c+600?-1:0};
 const vivoDe=(i,p)=>{const o=de(i),q=o.lp&&o.lp[0]===p.i?o.lp:null;return{p:q?q[1]/100:0,x:q?q[3]/100:0,mal:!!(q&&q[2]===2),act:performance.now()-o.lt<500}};
 /* a quien se le haya apagado el móvil a medias le vale lo que llevaba */
 function cierra(ids){mira();const d=G.d,l=[...new Set([...ids,...Object.keys(vivo).filter(i=>G.j[i]&&vivo[i].to.length)])],x={},res={};
  l.forEach(i=>{const to=reg(i);G.resp[i]={to};const r=P3.puntos(gT,to);x[i]=r.pts;res[i]={p:r.pts,n:r.ok,mx:r.mx}});d.res=res;
  const mx=Math.max(0,...l.map(i=>res[i].mx)),rq=mx>=3?l.filter(i=>res[i].mx===mx):[],top=l.slice().sort((a,b)=>x[b]-x[a])[0];
  d.sol=top&&x[top]?G.j[top].n+', '+x[top]+' puntos':'Hoy no ha salido ninguna';Fiesta.reparte(d,x,rq.length===1?{[rq[0]]:[1,'La mejor racha, '+mx+' seguidas']}:{})}

 /* ---- el rótulo de la orden, el reloj de cada prueba, el marcador y los sonidos de la tele ---- */
 let rk='',tM2=0;
 function rotulo(){if(!gT)return;const t=tT(),v=P3.ve(gT,t),o=$('mco');if(!o)return;const p=v.p,cu=v.q==='cuenta'?Math.max(1,Math.ceil((P3.CUENTA-t)/1000)):0,k=G.k+v.q+(p?p.i:'')+(v.nv||'')+cu;
  if(k!==rk){const antes=rk;rk=k;let a='',b='',cl=v.q;
   if(v.q==='cuenta'){a=String(cu);b='¡Atentos a la orden!'}else if(v.q==='anuncio'){a=v.nv===4?'¡PRUEBA FINAL!':'¡MÁS RÁPIDO!';b=v.nv===4?'Vale el doble':'Velocidad '+(v.nv+1)+' de 4'}
   else if(v.q==='orden'||v.q==='prueba'){a=TX[p.id][0];b=TX[p.id][1]}else if(v.q==='hueco'){a='';b=''}else{a='¡Tiempo!';b=''}
   o.className='mco '+cl+(p&&p.f?' final':'');o.style.setProperty('--mc',p&&(v.q==='orden'||v.q==='prueba')?TX[p.id][4]:v.q==='anuncio'?(v.nv===4?'#b8902a':'#e0402f'):'#2a2350');o.firstChild.textContent=a;o.lastChild.textContent=b;o.hidden=!a;
   const r=$('mcr');if(r)r.textContent=p&&v.q!=='cuenta'?'Prueba '+(p.i+1)+' de '+N:'';
   if(antes.startsWith(G.k)&&!G.pausa){if(v.q==='orden')son(p.id,.9);else if(v.q==='anuncio'){if(v.nv===4)drumroll(1.6);else[523,659,784,1047,1319].forEach((f,i)=>tone(f,.14,'triangle',.2,i*.07))}else if(v.q==='cuenta')tone(392,.12,'triangle',.18);else if(v.q==='fin')tone(262,.5,'triangle',.2)}}
  /* el martillo: el «pum» también en la tele, con sonido, por si el móvil está en silencio */if(p&&p.id==='martillo'&&v.q==='prueba'&&!G.pausa){const k=p.b.findIndex(b=>t>=b&&t<b+140),e=$('mcpum');if(k>=0&&e&&e.dataset.k!==G.k+p.i+k){e.dataset.k=G.k+p.i+k;hit(0,.5,.08,520);e.classList.remove('ya');void e.offsetWidth;e.classList.add('ya')}}
  const b=$('mcb');if(b){const u=v.q==='prueba'?Math.max(0,Math.min(1,(p.c-t)/(p.c-p.v))):0;b.style.setProperty('--u',u.toFixed(3));b.classList.toggle('poco',u<.3)}
  const T=performance.now();if(T-tM2<200)return;tM2=T;const l=Fiesta.quienes(),pts={},oks={};l.forEach(i=>{const r=P3.puntos(gT,reg(i));pts[i]=r.pts;oks[i]=r.ok});const ord=l.slice().sort((a,b)=>pts[b]-pts[a]);
  document.querySelectorAll('[data-mc]').forEach(e=>{const i=e.dataset.mc;if(!l.includes(i))return;e.style.order=ord.indexOf(i);const x=String(pts[i]),y=oks[i]?'✓'+oks[i]:'';if(e.lastElementChild.textContent!==x)e.lastElementChild.textContent=x;const z=e.querySelector('.mck');if(z.textContent!==y)z.textContent=y;const c=p&&(v.q==='prueba'||v.q==='hueco')?como(i,p,t):0;e.classList.toggle('bien',c===1);e.classList.toggle('mal',c===-1)})}
 function tele(){mira();const l=Fiesta.quienes();return Fiesta.pantalla(ID,`<p class="mcr" id="mcr"></p><h2>${rondas()>1?`Ronda ${G.ronda} de ${rondas()}`:'¡Visto y no visto!'}</h2>${Fiesta.lista1(l,i=>`<div data-mc="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><i class="mck"></i><span>0</span></div>`)}${l.length>6?'':'<p class="gfg">Gestos cortos y con el móvil bien agarrado.</p>'}`,`<div class="mco" id="mco" hidden><b></b><small></small></div><b class="mcpum" id="mcpum" aria-hidden="true">¡PUM!</b><div class="mcb" id="mcb"><i></i></div>`)}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>{const r=(G.d.res||{})[i]||{};return (G.d.ord[i]||0)+' pts · '+(r.n||0)+' de '+N+(r.mx>=3?' · racha de '+r.mx:'')}));

 /* ---- el plató en 3D: cada uno en su tarima, con lo que pide cada prueba en la mano ---- */
 function sello(T,ok){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.lineWidth=10;g.strokeStyle=TINTA;g.beginPath();g.arc(64,64,54,0,7);g.fillStyle=ok?'#5fae4a':'#e0402f';g.fill();g.stroke();g.strokeStyle='#fffaf0';g.lineWidth=16;g.lineCap='round';g.beginPath();if(ok){g.moveTo(36,66);g.lineTo(56,86);g.lineTo(92,42)}else{g.moveTo(42,42);g.lineTo(86,86);g.moveTo(86,42);g.lineTo(42,86)}g.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 function bocadillo(T,tx){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.lineWidth=8;g.strokeStyle=TINTA;g.fillStyle='#fffaf0';g.beginPath();g.roundRect?g.roundRect(8,8,240,84,30):g.rect(8,8,240,84);g.fill();g.stroke();g.beginPath();g.moveTo(60,90);g.lineTo(44,122);g.lineTo(96,90);g.fill();g.stroke();g.fillStyle=TINTA;g.font='400 50px '+fuente();g.textAlign='center';g.textBaseline='middle';g.fillText(tx,128,52);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 /* lo de cada prueba, hecho con las piezas de Cosas3D. En unidades de persona: la mano está a la altura de la cadera */
 function cosa(id,c,T){const C=Cosas3D,g=new T.Group(),q=C.G3(),o={g};const pz=(geo,col,x,y,z,b=.02)=>C.pz(q,geo,col,x,y,z,b);
  if(id==='agita'||id==='cava'){const cv=id==='cava',v=cv?0x1f4a2a:0x3fa34d;pz(C.cil(.11,.11,.36,14),v,0,.05,0);pz(C.cono(.11,.16,14),v,0,.31,0).rotation.x=0;pz(C.cil(.045,.045,.14,10),v,0,.44,0);pz(C.cil(.1,.1,.14,14),0xfff6dc,0,0,0,.01);
   const ta=C.pz(new T.Group(),C.cil(.055,.05,.08,10),cv?0xd9b27a:0xc8281c,0,0,0,.01);ta.position.y=.54;g.add(ta);o.tapon=ta;const es=new T.Group();for(let i=0;i<9;i++)C.pz(es,C.bola(.07+(i%3)*.03,8),0xfffaf0,Math.cos(i*2.4)*.12,.62+(i%4)*.1,Math.sin(i*2.4)*.12,.01);es.visible=false;g.add(es);o.espuma=es}
  else if(id==='sopa'){pz(C.cil(.3,.18,.16,20),0xfffaf0,0,0,0);const so=pz(C.cil(.27,.27,.02,20),0xe08a1e,0,.07,0,0);o.sopa=so;const cu=pz(C.caja(.04,.04,.42),0xc9ced8,.14,.16,0,.01);cu.rotation.set(.9,0,.3);const ma=new T.Group();for(let i=0;i<5;i++)C.pz(ma,C.bola(.06,8),0xe08a1e,.3+i*.08,-.05-i*.1,0,0);ma.visible=false;g.add(ma);o.mancha=ma}
  else if(id==='tortilla'){pz(C.cil(.28,.24,.06,20),0x3a3a42,0,0,0);pz(C.caja(.4,.05,.07),0x5a3a22,.46,0,0);const to=C.pz(new T.Group(),C.cil(.24,.24,.06,18),0xf2c94c,0,0,0,.015);to.position.y=.06;g.add(to);o.tor=to}
  else if(id==='bocaabajo'){const ca=new T.Group();C.pz(ca,C.caja(.3,.42,.015),0xfffaf0,0,0,0,.012);C.pz(ca,C.caja(.26,.38,.006),0xc8281c,0,0,-.01,0);C.pz(ca,C.bola(.06,10),0xc8281c,0,.02,.012,0).scale.set(1.2,1,.2);g.add(ca);o.carta=ca}
  else if(id==='salero'){const sa=new T.Group();C.pz(sa,C.cil(.08,.09,.2,12),0xfffaf0,0,0,0,.015);C.pz(sa,C.bola(.08,12),0x9aa3ad,0,.1,0,.012).scale.y=.6;g.add(sa);o.sal=sa;const gr=new T.Group();for(let i=0;i<10;i++)C.pz(gr,C.bola(.025,5),0xfffaf0,(i%3-1)*.04,-.2-i*.07,(i%2-.5)*.04,0);gr.visible=false;g.add(gr);o.granos=gr}
  else if(id==='telefono'){pz(C.caja(.08,.36,.08),0xc8281c,0,0,0);pz(C.bola(.08,10),0xc8281c,0,.18,.04);pz(C.bola(.08,10),0xc8281c,0,-.18,.04)}
  else if(id==='foto'){pz(C.caja(.42,.26,.14),0x2a2d38,0,0,0);pz(C.cil(.09,.1,.1,14),0x5a5f6b,0,0,.1).rotation.x=Math.PI/2;pz(C.caja(.12,.06,.1),0x2a2d38,-.1,.16,0)}
  else if(id==='caja'){const cj=new T.Group();C.pz(cj,C.caja(.8,.8,.7),0x6b707c,0,0,0,.03);const pu=new T.Group();pu.position.set(-.34,0,.36);C.pz(pu,C.caja(.68,.68,.06),0x5a5f6b,.34,0,0,.02);const di=C.pz(new T.Group(),C.cil(.12,.12,.06,16),0xc9ced8,0,0,0,.012);di.rotation.x=Math.PI/2;const dw=new T.Group();dw.position.set(.34,.05,.05);dw.add(di);C.pz(dw,C.caja(.03,.11,.04),TINTA_H,0,.06,.04,0);pu.add(dw);cj.add(pu);C.pz(cj,C.caja(.5,.3,.4),0xf2c94c,0,-.15,0,.01);g.add(cj);o.puerta=pu;o.dial=dw}
  else if(id==='bandeja'){pz(C.cil(.42,.42,.03,24),0xc9ced8,0,0,0);pz(C.cil(.44,.44,.02,24),0x9aa3ad,0,-.02,0,0);const bo=C.pz(new T.Group(),C.bola(.09,12),0xc8281c,0,0,0,.012);bo.position.y=.1;g.add(bo);o.bola=bo}
  else if(id==='martillo'){const ma=new T.Group();C.pz(ma,C.cil(.03,.035,.5,8),0x8a5a2b,0,-.1,0,.01);C.pz(ma,C.caja(.26,.1,.1),0x5a5f6b,.06,.16,0,.012);g.add(ma);o.mart=ma;const ta=new T.Group();C.pz(ta,C.caja(.6,.9,.45),0xb5803e,0,0,0,.02);const cl=C.pz(new T.Group(),C.cil(.025,.025,.22,6),0x9aa3ad,0,0,0,0);cl.position.y=.56;ta.add(cl);C.pz(cl,C.cil(.05,.05,.02,8),0x9aa3ad,0,.11,0,0);o.mesa=ta;o.clavo=cl}
  else if(id==='mosca'){const mo=new T.Group();C.pz(mo,C.bola(.15,10),0x1b1b22,0,0,0,.015);[-1,1].forEach(s=>{const a=C.pz(mo,C.bola(.14,8),0xeaf8ff,s*.14,.1,0,.008);a.scale.set(1,.3,.6);a.ala=s});[-1,1].forEach(s=>C.pz(mo,C.bola(.045,6),0xc8281c,s*.06,.05,.12,0));g.add(mo);o.mosca=mo;const ta=new T.Group();C.pz(ta,C.caja(.6,.9,.45),0xd9a23a,0,0,0,.02);o.mesa=ta}
  if(q.children.length)g.add(Escena3D.funde(q));return o}
 const TINTA_H=0x1b120c;
 /* cómo dibujar a n personas: en una fila hasta 7, en dos de ahí en adelante */
 const reparto=n=>{const fil=n>7?2:1,por=Math.ceil(n/fil),S=n<=3?3:n<=5?2.5:n<=7?2.05:Math.max(1.45,11/por),k=n<=5?1.15:n<=7?1:.86;return{fil,por,S,k,W:(por-1)*S+2.4}};
 function monta(l){
  const n=l.length,{fil,por,S,k,W}=reparto(n),A=Fiesta.escena({cielo:0x2b2148,noche:1,suelo:0x4a3a62,cerca:26,lejos:80,luz:Math.max(12,W*.7),ang:36}),{e,T}=A,C=Cosas3D,q=C.G3();
  /* el plató: tablas, telón, bombillas y un arco de feria */
  A.llano(90,40,0xd9b27a,0,0,-3,'tabla',.4);C.pz(q,C.tx('tela',C.caja(W+30,16,.5)),0x9a1f2f,0,7.6,-7.5,.02);
  for(let i=0;i<14;i++){const x=(i-6.5)*(W+6)/13;C.pz(q,C.tx('tela',C.caja((W+6)/13*.5,1.4,.3)),i%2?0xffd23a:0x2f7fa8,x,8.4,-7.1,.02)}
  for(let i=0;i<=24;i++){const a=Math.PI*i/24,x=-Math.cos(a)*(W/2+2.6),y=.6+Math.sin(a)*6.2;C.pz(q,C.bola(.13,8),i%2?0xfff0b0:0xffb0a0,x,y,-6.8,0)}
  /* con dos filas, la de atrás sube a una grada */if(fil>1)C.pz(q,C.tx('tabla',C.caja(W+1.5,.9,1.9)),0x8a5a2b,0,.45,-2.2,.03);
  e.add(Escena3D.funde(q));
  const bien=sello(T,1),mal=sello(T,0),diga=bocadillo(T,'¿Diga?'),V=new T.Vector3();
  const gen=l.map((id,j)=>{const fi=fil===2&&j>=por?1:0,jj=fi?j-por:j,enF=fi?n-por:Math.min(n,por),x=(jj-(enF-1)/2)*S+(fil>1?(fi?.25:-.25)*S:0),z=fi?-2.2:0,y0=fi?1.25:.35,c=Fiesta.color(G.j[id].c);
   /* con dos filas, la de atrás va más alta y entre medias: se le ve la cabeza por encima */const ta=C.G3(),b0=fi?.9:0;C.pz(ta,C.cil(.62*k,.7*k,y0-b0,20),c,0,b0+(y0-b0)/2,0,.03);C.pz(ta,C.cil(.66*k,.66*k,.05,20),0xfffaf0,0,y0,0,.01);const tg=Escena3D.funde(ta);tg.position.set(x,0,z);e.add(tg);
   const p=Fiesta.gente(id,k);p.g.position.set(x,y0,z);e.add(p.g);const br=[];p.q.g.traverse(o=>{if(o.s===1||o.s===-1)br.push(o)});
   const sb=new T.Sprite(new T.SpriteMaterial({map:bien,transparent:true,depthTest:false}));sb.renderOrder=9;sb.visible=false;e.add(sb);
   const bu=new T.Sprite(new T.SpriteMaterial({map:diga,transparent:true,depthTest:false}));bu.renderOrder=9;bu.visible=false;bu.scale.set(1.3*k,.65*k,1);e.add(bu);
   return{id,j,x,z,y0,c,p,q:p.q,g:p.g,der:br.find(b=>b.s===1)||br[0],izq:br.find(b=>b.s===-1)||br[1],sb,bu,co:{},cur:'',ri:0,rt:0,ro:-1}});
  return{...A,gen,bien,mal,V,k,S,W,fil}}
 /* la mano, en las cuentas del muñeco (para colgarle las cosas) */
 const mano=(m,P,b)=>{b.updateMatrixWorld(true);const v=b.localToWorld(m.V.set(0,-.55,.06));return P.q.g.worldToLocal(v)};
 function pon(m,P,id,T){if(P.cur===id)return P.co[id];if(P.cur&&P.co[P.cur])P.co[P.cur].g.visible=false;P.cur=id;if(!id){Object.values(P.co).forEach(x=>{if(x.mesa)x.mesa.visible=false});P.bu.visible=false;return null}if(!P.co[id]){const o=cosa(id,P.c,T);P.co[id]=o;P.q.g.add(o.g);/* en la mano, algo más grandes que de verdad, para que se vean desde el sofá */if(id!=='caja'&&id!=='mosca')o.g.scale.setScalar(1.6);if(o.mesa){o.mesa.position.set(0,.45,.85);P.q.g.add(o.mesa)}}const o=P.co[id];o.g.visible=true;
  Object.values(P.co).forEach(x=>{if(x.mesa)x.mesa.visible=x===o});return o}
 /* el gesto de cada prueba: brazos, la cosa en la mano y lo que pasa al lograrlo o al fallar. r: 1 bien, -1 mal; u: lo que lleva; a: si se está moviendo; tr: segundos desde el resultado */
 function gesto(m,P,p,t,v,r,tr,q){const o=pon(m,P,p.id,m.T),D=P.der,I=P.izq,id=p.id,u=Math.max(0,Math.min(1,r===1?1:v.p)),a=v.act&&!q?1:0,w=Math.sin(t*34)*a;if(!o)return;
  const sD=D.s,ar=(b,x,z)=>{b.rotation.x=x;b.rotation.z=b.s*z};
  ar(D,-1.05,.22);
  if(id==='agita'||id==='cava'){ar(D,-1.0+w*.55,.2);const h=mano(m,P,D);o.g.position.copy(h);o.g.rotation.set(w*.5,0,w*.3);const ok=r===1;o.espuma.visible=ok&&tr<1.6;if(ok){o.espuma.scale.setScalar(Math.min(.9,.3+tr*2));o.espuma.position.y=Math.min(.25,tr*.6)}o.tapon.position.y=id==='cava'&&ok?.54+Math.min(4,tr*7):.54}
  else if(id==='sopa'){ar(D,-1.15,.05);ar(I,-1.15,.05);const h=mano(m,P,D),h2=mano(m,P,I);o.g.position.set((h.x+h2.x)/2,(h.y+h2.y)/2+.05,(h.z+h2.z)/2);o.g.rotation.set(0,0,r===-1?.7:Math.sin(t*3)*.04);o.mancha.visible=r===-1;o.sopa.visible=r!==-1}
  else if(id==='tortilla'){const sal=Math.max(0,Math.sin(Math.min(1,u)*Math.PI*2))*0+(a?Math.abs(Math.sin(t*9)):0);ar(D,-1.0-sal*.4,.2);const h=mano(m,P,D);o.g.position.copy(h);o.g.rotation.set(0,Math.PI/2,0);o.tor.rotation.x+=((r===1?Math.PI*2:u*Math.PI*2)-o.tor.rotation.x)*.12;o.tor.position.y=.06+Math.abs(Math.sin(o.tor.rotation.x/2))*.7}
  else if(id==='bocaabajo'){ar(D,-1.3,.1);const h=mano(m,P,D);o.g.position.copy(h);o.carta.rotation.x+=((r===1?Math.PI:u>.3?Math.PI*(u-.3)/.7:0)-o.carta.rotation.x)*.15;o.carta.position.y=.15}
  else if(id==='salero'){ar(D,-2.6,.15);const h=mano(m,P,D);o.g.position.copy(h);o.g.position.y+=.1;const vu=r===1||u>.3;o.sal.rotation.z+=((vu?Math.PI:0)-o.sal.rotation.z)*.15;o.granos.visible=r===1||(vu&&a);o.granos.children.forEach((g,i)=>{g.position.y=-.2-((t*1.6+i*.1)%1)*1.4})}
  else if(id==='telefono'){const ya=r===1||u>.3;ar(D,ya?-2.55:-1.0+Math.sin(t*40)*.06,ya?-.12:.2);const h=mano(m,P,D);o.g.position.copy(h);o.g.rotation.set(0,0,ya?.4:Math.sin(t*44)*.3);P.bu.visible=r===1&&tr<2.4}
  else if(id==='foto'){ar(D,-1.55,-.05);ar(I,-1.55,-.05);const h=mano(m,P,D),h2=mano(m,P,I);o.g.position.set((h.x+h2.x)/2,(h.y+h2.y)/2+.1,(h.z+h2.z)/2+.05);o.g.rotation.set(0,0,r===1?0:Math.PI/2*(1-u));if(r===1&&tr<.35)P.sb.material.opacity=1}
  else if(id==='caja'){ar(D,-1.25,-.15);o.g.position.set(0,.4,.95);o.dial.rotation.z=-u*Math.PI*1.4+(a?Math.sin(t*3)*.1:0);o.puerta.rotation.y+=((r===1?-1.7:0)-o.puerta.rotation.y)*.1}
  else if(id==='bandeja'){ar(D,-1.5,.0);const h=mano(m,P,D);o.g.position.copy(h);o.g.position.y+=.05;const bx=Math.max(-1.2,Math.min(1.2,v.x));o.g.rotation.set(0,0,-bx*.18);o.bola.position.x+=((r===-1?Math.sign(bx||1)*.6:bx*.34)-o.bola.position.x)*.3;o.bola.position.y=r===-1?Math.max(-1.6,o.bola.position.y-.05):.1}
  else if(id==='martillo'){const bt=a?Math.max(0,...p.b.map(b=>1-Math.abs(v.tt-b)/180)):0;ar(D,-2.2+bt*1.4,.1);const h=mano(m,P,D);o.g.position.copy(h);o.mart.rotation.set(0,0,0);o.g.rotation.set(-1.1+bt*1.2,0,0);const n=Math.round(u*4);o.clavo.position.y=.56-.1*Math.min(4,n)/4}
  else if(id==='mosca'){const ps=v.tt>=p.tl;ar(D,r===1?-1.0:-1.6+(a?.3:0),.15);const mo=o.mosca;if(r===-1&&v.tt>=p.tl){mo.position.set(Math.sin(t*3)*.6+.8,2.2+tr*2,.6);mo.visible=tr<2}else if(r===1){mo.visible=true;mo.position.set(0,.93,.85);mo.scale.set(.9,.18,.9)}else if(ps){mo.position.set(0,1.02,.85);mo.scale.set(.62,.62,.62)}else{mo.position.set(Math.sin(t*5.3)*.7,1.6+Math.cos(t*7.1)*.4,.5+Math.sin(t*3.1)*.3);mo.scale.set(.62,.62,.62)}mo.children.forEach(c=>{if(c.ala)c.rotation.z=c.ala*(.4+Math.sin(t*80)*(ps||r===1?0:.5))})}}
 function tres(d){
  const l=Fiesta.quienes(),m=Fiesta.levanta('micro'+G.d.s+Fiesta.firma(l),()=>monta(l)),T=Escena3D.T;m.T=T;
  Fiesta.pon(d,ID,m,(t,dt)=>{mira();rotulo();const tt=tT(),v=P3.ve(gT,tt),p=v.p,en=p&&(v.q==='prueba'||v.q==='orden'||v.q==='hueco')&&G.fase==='jugar',fin=G.fase==='reveal',q=quieto(),pe=en?enseña(v):null;
   const gana=fin?Fiesta.primero(G.d)[0]:'';
   m.gen.forEach(P=>{const r=pe?como(P.id,pe,tt):0,vv=en?{...vivoDe(P.id,p),tt}:{p:0,x:0,act:0,tt};if(pe&&pe.i!==P.ro){P.ro=pe.i;P.rt=0;P.sb.visible=false;P.bu.visible=false}if(r&&!P.rt)P.rt=t;const tr=P.rt?t-P.rt:0;
    const ge=fin?(gana===P.id?'salta':'quieto'):r===1&&tr<1.4?'salta':r===-1?'triste':v.q==='anuncio'?'anda':'quieto';P.q.vive(t+P.j,ge,0);
    if(en&&v.q!=='orden')gesto(m,P,p,t,vv,r,tr,q);else if(en)gesto(m,P,p,t,{p:0,x:0,act:0,tt},0,0,q);else pon(m,P,'',T);
    /* el sello, a un lado del cuerpo (encima de la cabeza lo taparía el rótulo) */const s=P.sb;if(r&&pe){s.visible=true;s.material.map=r===1?m.bien:m.mal;const e=q?1:Math.min(1,tr*5)*(1+Math.max(0,.3-tr)*1.2);s.scale.set(.9*m.k*e,.9*m.k*e,1);s.position.set(P.x-.78*m.k,P.y0+1.75*m.k+(q?0:Math.sin(t*3+P.j)*.05),P.z+.6)}else s.visible=false;
    if(P.bu.visible){P.q.g.updateMatrixWorld(true);P.bu.position.set(P.x+.9*m.k,P.y0+2.9*m.k,P.z+.3)}});
   /* la cámara, de frente al plató; con dos filas, algo más alta */
   const ap=m.cam.aspect,hf=Math.atan(Math.tan(18*Math.PI/180)*ap),dist=Math.max(9.5,(m.W/2+.3)/Math.tan(hf)),w=q?0:Math.sin(t*.3)*.25,G1=fin&&gana&&m.gen.find(P=>P.id===gana);
   if(G1)Fiesta.acerca(m.cam,m,G1.x*.8+w,G1.y0+2.4*m.k+1.2,G1.z+5.2*m.k+2,G1.x,G1.y0+1.5*m.k,G1.z,q?1:Math.min(1,dt*2));else Fiesta.acerca(m.cam,m,w,2.2+dist*.12+(m.fil>1?1.1:0),dist+.6,0,2+(m.fil>1?.55:0),-.4,q?1:Math.min(1,dt*3))})}
 /* sin 3D: el plató de frente, cada uno con su dibujo de la prueba */
 function plano(g,w,a){
  mira();rotulo();const l=Fiesta.quienes(),n=l.length,tt=tT(),v=P3.ve(gT,tt),p=v.p,en=p&&(v.q==='prueba'||v.q==='hueco')&&G.fase==='jugar',pe=p&&G.fase==='jugar'&&(v.q==='prueba'||v.q==='hueco'||v.q==='orden')?enseña(v):null,t=performance.now()/1000;
  const gr=g.createLinearGradient(0,0,0,a);gr.addColorStop(0,'#2b2148');gr.addColorStop(1,'#4a3a62');g.fillStyle=gr;g.fillRect(0,0,w,a);g.fillStyle='#9a1f2f';g.fillRect(0,0,w,a*.1);g.fillStyle='#d9b27a';g.fillRect(0,a*.8,w,a*.2);g.strokeStyle=TINTA;g.lineWidth=3;g.beginPath();g.moveTo(0,a*.8);g.lineTo(w,a*.8);g.stroke();
  const fil=n>7?2:1,por=Math.ceil(n/fil),cw=w/por,R=Math.min(cw*.36,a*(fil>1?.12:.19));
  l.forEach((i,j)=>{const fi=fil===2&&j>=por?1:0,jj=fi?j-por:j,enF=fi?n-por:Math.min(n,por),x=w/2+(jj-(enF-1)/2)*cw,y=fi?a*.42:a*.72,c=G.j[i].c,r=pe?como(i,pe,tt):0,vv=en?vivoDe(i,p):{p:0,x:0,act:0};
   if(en)dibuja(g,p.id,x,y-R*1.6,R*.9,{t,p:r===1?1:vv.p,ok:r===1&&pe===p,mal:r===-1&&pe===p,x:vv.x,act:vv.act,ps:p.id==='mosca'&&tt>=p.tl,n:Math.round(vv.p*4),bt:0});
   g.beginPath();g.arc(x,y,R*.62,0,7);g.fillStyle=c;g.fill();g.lineWidth=4;g.strokeStyle=TINTA;g.stroke();g.fillStyle='#fff6dc';g.font=`800 ${Math.round(R*.6)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText([...G.j[i].n][0]||'',x,y+1);
   if(r){g.beginPath();g.arc(x+R*.55,y-R*.55,R*.32,0,7);g.fillStyle=r===1?'#5fae4a':'#e0402f';g.fill();g.stroke();g.strokeStyle='#fffaf0';g.lineWidth=5;g.beginPath();const X=x+R*.55,Y=y-R*.55,s=R*.16;if(r===1){g.moveTo(X-s,Y);g.lineTo(X-s*.2,Y+s*.8);g.lineTo(X+s,Y-s*.7)}else{g.moveTo(X-s,Y-s);g.lineTo(X+s,Y+s);g.moveTo(X+s,Y-s);g.lineTo(X-s,Y+s)}g.stroke()}})}

 const PASOS=['Pruebas de pocos segundos con el móvil, una detrás de otra y cada vez más deprisa. Todos a la vez.','Sale la orden en grande, en la tele y en el móvil: «¡AGITA!», «¡BOCA ABAJO!», «¡AL TELÉFONO!»… Hacedlo antes de que se acabe el tiempo.','Gestos cortos y con el móvil bien agarrado, con la mano entera. Nada de lanzarlo ni de saltar. Sin movimiento, cada prueba se hace con el dedo.'];
 JUEGOS.push({id:ID,min:2,seg:61,mas:4,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'rapido',que:'Una orden detrás de otra, cada vez más deprisa',tono:['rapido','mueve','risa'],name:'¡Visto y no visto!',wl:['¡Visto y','no visto!'],color:'#7a4dbf',
  pasos:[...PASOS,'Cada acierto da puntos, más cuanto antes, y desde el tercero seguido, algo más. La final vale doble. Más turrones cuantos más puntos; la mejor racha, 1 más.'],eqp:[...PASOS,'Cada acierto da puntos, más cuanto antes, y las rachas, algo más. La final vale doble. Cobra el equipo con más puntos: 5 turrones. La mejor racha, 1 más.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.micro=()=>dibu('<rect x="58" y="30" width="84" height="146" rx="16" fill="#7a4dbf" stroke-width="6"/><rect x="70" y="48" width="60" height="100" rx="6" fill="#fff6dc" stroke-width="5"/><path d="M84 112l12 14 22-34" stroke="#2f8a3e" stroke-width="9"/><path d="M30 60q-14 20 0 40M18 50q-22 30 0 60M170 60q14 20 0 40M182 50q22 30 0 60" stroke-width="6"/><circle cx="100" cy="162" r="6" fill="#fff6dc"/>');
 const J={directo:1,va,plantea,recibe,oye,cierra,tele,fin,movil,pie,tres,plano,yoM,TX,dibuja,de:i=>(mira(),de(i)),reg,ahora:()=>{const g=yoM.g;if(!g||!E)return null;const t=tM(),v=P3.ve(g,t);return{q:v.q,p:v.p,i:yoM.pi,t}}};Fiesta.reg(ID,J);return J
})();
