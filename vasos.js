/* ================= LOS VASOS: cada uno tiene su bola debajo de un vaso, los vasos se mezclan y hay que encontrarla =================
   Va por rondas, como los bolos (Fiesta.otro, Fiesta.echa), y con el reloj compartido de Compas: la tele reparte los cruces (G.vas, que no va a los móviles) y dice en qué momento se paran
   (G.d.fin); hasta entonces el móvil no deja elegir. El móvil manda {i: qué sitio, ms: cuánto ha tardado}. Las cuentas están en fiesta-motor.js. */
const Vasos=(()=>{
 const V=FiestaMotor.Vasos,ID='vasos',es=()=>Fiesta.es(ID),ELIGE=9000;
 const total=()=>typeof Isla!=='undefined'&&Isla.va()?2:3;
 /* los cruces de una ronda. En la isla son dos, y se salta la fácil */
 /* los cruces y los amagos se quedan en la tele (G.vas): con ellos y G.d.b, un móvil podría calcular dónde acaba cada bola */
 function ronda1(r,n){const l=dentro().map(p=>p.id).slice(0,16),v=V.cuantos(l.length),x=V.mezcla(v,r+(n===2?1:0),l.length),si=x.b;G.vas={s:x.s,am:x.am};return{v,b:Object.fromEntries(l.map((i,k)=>[i,si[k]])),mt:x.mt,ms:x.ms,fin:x.fin,dura:x.fin+ELIGE}}
 const todo=d=>({...d,s:(G.vas||{}).s||d.s||[],am:(G.vas||{}).am||d.am||[]});
 const plantea=()=>{const n=total();return{q:'No pierdas de vista tu bola',n,r:1,tab:{},res:{},...ronda1(1,n)}};
 const recibe=(p,v)=>G.d.b[p.id]===undefined||!v||!Number.isInteger(v.i)||v.i<0||v.i>=G.d.v||!Number.isFinite(v.ms)?null:{i:v.i,ms:Math.round(Math.max(0,Math.min(ELIGE,v.ms)))};
 const donde=(d,i)=>V.acaba(todo(d))[d.b[i]];/* en qué sitio ha acabado la bola de alguien */
 /* tab: {id:[lo que tardó en cada ronda, o -1 si falló]} */
 /* acertar vale 1, 2 y 3 según la ronda; en la isla, que se salta la primera, 2 y 3 */
 const vale=(d,r)=>r+(d.n===2?1:0),suma=(d,l)=>(l||[]).reduce((a,x,k)=>a+(x>=0?vale(d,k+1):0),0),pts=x=>x===1?'1 punto':x+' puntos';
 const conRonda=d=>{const t=JSON.parse(JSON.stringify(d.tab));Object.keys(d.b).forEach(i=>{const l=t[i]=t[i]||[],r=d.res[i];while(l.length<d.r-1)l.push(-1);l[d.r-1]=r&&r.ok?r.ms:-1});return t},cuenta=l=>(l||[]).filter(x=>x>=0).length;
 function cierra(){
  const d=G.d;d.res={};Object.keys(d.b).forEach(i=>{const v=G.resp[i];if(v&&v.i!==undefined&&G.j[i])d.res[i]={i:v.i,ms:v.ms,ok:v.i===donde(d,i)?1:0}});
  if(!d.ult&&d.r<d.n){d.mas=1;suelta();return}
  d.mas=0;d.ult=1;d.tabf=conRonda(d);const l=Object.keys(d.tabf).filter(i=>G.j[i]),x={};
  /* cuentan los puntos; a igualdad, quién ha tardado menos de media (nunca vale más que un punto) */l.forEach(i=>{const t=d.tabf[i],n=suma(d,t);if(n)x[i]=+(n+t.filter(m=>m>=0).reduce((a,m)=>a+1-m/ELIGE,0)/cuenta(t)/10).toFixed(4)});
  const g=l.filter(i=>x[i]).sort((a,b)=>x[b]-x[a])[0];d.sol=g?G.j[g].n+', '+pts(suma(d,d.tabf[g])):'Nadie ha encontrado la suya';
  Fiesta.reparte(d,x,Object.fromEntries(l.map(i=>[i,[cuenta(d.tabf[i])===d.n?2:0,'Sin perderla nunca']])))}
 function sigue(){const d=G.d;if(!es()||!d.mas)return false;d.tab=conRonda(d);d.mas=0;d.res={};d.r++;Object.assign(d,ronda1(d.r,d.n));return Fiesta.otro(ID,1,[],d.dura/1000)}
 const suelta=()=>Fiesta.echa(ID,orden().dur+.3,900);

 /* ================= TELE ================= */
 const quien=()=>Fiesta.quienes().filter(i=>G.d.b[i]!==undefined),suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 /* el destape, por orden: primero los vasos que alguien ha elegido, de menos a más elegidos y con una pausa antes del último; después, todos los demás a la vez.
    Nunca tarda más que el destape de antes, todos de golpe (.9 + v × .13 s con el respiro final, con los vasos que había entonces: antes()).
    Sale solo de G.d, así que tras recargar se repite igual. ts: segundos desde que empieza el destape en que sube cada sitio */
 const antes=n=>.9+(n<=3?5:n<=5?n+2:n<=12?Math.ceil((n+2)/2)*2:18)*.13;
 let ordK='',ordV=null;
 function orden(){const d=G.d,k=G.k+JSON.stringify(d.res||{});if(k===ordK)return ordV;const cu={};Object.values(d.res||{}).forEach(r=>{cu[r.i]=(cu[r.i]||0)+1});const el=Object.keys(cu).map(Number).sort((a,b)=>cu[a]-cu[b]||a-b),
  pa=Math.min(.45,(antes(Object.keys(d.b).length)-1.1)/Math.max(1,el.length)),ts={};el.forEach((s,j)=>{ts[s]=(j+(j&&j===el.length-1?1:0))*pa});const resto=el.length?ts[el.at(-1)]+.2:0;for(let s=0;s<d.v;s++)if(ts[s]===undefined)ts[s]=resto;ordK=k;return ordV={ts,el,resto,dur:resto+.6}}
 /* cuánto está levantado (0 a 1) el vaso que ocupa el sitio s */
 function alza(s){const d=G.d;if(G.fase==='jugar'){const t=Compas.tele();return suave((t-250-s*50)/350)*(1-suave((t-V.VE)/V.BAJA))}if(G.fase==='reveal')return 1;return suave((Fiesta.reloj()-orden().ts[s])/.35)}
 const ahora=()=>V.en(todo(G.d),G.fase==='jugar'?Compas.tele():1e9);
 /* lo que va diciendo el trilero mientras mezcla */
 const frase=(d,n,l)=>n===0?d.r>1?'¡Más rápido!':'¡Vamos allá!':n===Math.floor(d.s.length/3)?'¡Esta sí, esta no!':n===Math.floor(d.s.length*.7)?'¿La sigues?':'';
 let son='',hechos={};
 function sonidos(){
  const d=G.d,D=todo(d);if(G.fase==='jugar'&&!G.pausa){const t=Compas.tele(),{n,u}=V.paso(D,t),e=t<V.T0?-1:t<d.fin?n:99,k=G.k+e;if(k===son)return;const antes=son;son=k;if(!antes.startsWith(G.k))return;
   if(e===99){tone(660,.12,'triangle',.2);tone(990,.25,'triangle',.2,.12);rotulo('¿Dónde está?')}else if(e>=0){const l=D.s[e]||[],a=D.am[e]||[];if(l.length)hit(0,.22,.09,500+e%3*140);if(a.length)tone(300+e%4*40,.12,'sine',.08,.08);const f=frase(D,e,l);if(f)rotulo(f)}}
  else if(G.fase==='suspense'){const t=Fiesta.reloj();if(t<0||t>90)return;const o=orden();if(hechos.k!==G.k)hechos={k:G.k};
   o.el.forEach((s,j)=>{if(t<o.ts[s]||hechos[s])return;hechos[s]=1;const ok=Object.values(d.res).some(r=>r.i===s&&r.ok);hit(0,.18,.06,900+j*70);if(ok){tone(880,.1,'triangle',.16,.15);tone(1320,.22,'triangle',.16,.24)}else tone(196,.22,'sawtooth',.06,.15)});
   if(t>=o.resto&&!hechos.resto){hechos.resto=1;hit(0,.14,.25,700)}
   Object.entries(d.res).forEach(([i,r])=>{if(t<o.ts[r.i]+.35)return;const e=document.querySelector(`[data-va="${CSS.escape(i)}"]`);if(!e||e.classList.contains('ya'))return;e.classList.add('ya');e.lastElementChild.textContent=r.ok?'¡Sí!':'No'})}}
 const rotulo=t=>{const e=document.querySelector('#fim .gft');if(e)e.textContent=t};
 /* los números van pintados en la mesa: son los mismos que los de los botones del móvil */
 function numero(T,n){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.beginPath();g.arc(48,48,42,0,7);g.fillStyle='#fff6dc';g.fill();g.lineWidth=7;g.strokeStyle='#1b120c';g.stroke();g.fillStyle='#1b120c';g.font='800 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,48,52);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2+.35;m.position.y=.13;return m}
 /* un guante blanco de dibujos, con su puño rojo: los del trilero, que agarran los vasos que se cruzan */
 function guante(C,T,e){const g=C.G3(),o=new T.Group(),p=C.pz(g,C.bola(.2,14),0xfffaf0,0,0,0,.025);p.scale.set(1,.7,1.1);[-.13,-.045,.045,.13].forEach((x,i)=>{const d=C.pz(g,C.cil(.05,.055,.3,8),0xfffaf0,x,-.12,.2-Math.abs(i-1.5)*.03,.02);d.rotation.x=1.2});{const d=C.pz(g,C.cil(.05,.055,.22,8),0xfffaf0,-.22,-.02,.05,.02);d.rotation.z=1.1}C.pz(g,C.cil(.17,.19,.16,14),0xf0b428,0,.14,-.06,.025);[-1,1].forEach(k=>C.pz(g,C.caja(.03,.12,.12),0x1b120c,k*.05,.07,.16,0));o.add(Escena3D.funde(g));o.scale.setScalar(.001);o.k=0;e.add(o);return o}
 function monta(l){
  const v=G.d.v,[co,fi]=V.rejilla(v),W=co*V.DX+1.6,D=(fi-1)*V.DY+3.1,A=Fiesta.escena({cielo:0x3b2440,suelo:0x9a7a5a,cerca:34,lejos:80,luz:Math.max(9,W),ang:38}),{e,T}=A,C=Cosas3D,q=C.G3(),zg=-D/2-1,an=Math.max(W+9,l.length*1.5+8),nt=Math.ceil(an/1.3),SU=-1.62;
  A.llano(90,80,0x6b4630,0,SU,0,'tabla',.35);
  /* la mesa, con su faldón de rayas, y detrás la carpa de feria */
  C.pz(q,C.tx('tela',C.caja(W,.3,D)),0x1f6f78,0,-.15,0,.05);C.pz(q,C.caja(W-.1,.95,.1),0xc8281c,0,-.75,D/2-.12,.03);for(let i=0;i<co*2+1;i++)C.pz(q,C.caja(.28,.93,.02),0xfff6dc,-W/2+.45+i*(W-.9)/(co*2),-.75,D/2-.055,0);C.pz(q,C.caja(W+.06,.1,.08),0xf0b428,0,-.15,D/2+.05,.02);[-1,1].forEach(s=>[-1,1].forEach(z=>C.pz(q,C.cil(.11,.11,1.32,10),0x4a2f1c,s*(W/2-.35),-.96,z*(D/2-.4),.03)));
  /* la tarima desde donde miran */C.pz(q,C.tx('tabla',C.caja(an-3,.62,1.7)),0x9a6a3a,0,SU+.31,zg-.1,.04);
  for(let i=0;i<nt;i++){const x=-an/2+(i+.5)*an/nt;C.pz(q,C.caja(an/nt+.01,9,.1),i%2?0x8a2a3a:0xe9d3a6,x,2.8,zg-1.9,0);C.pz(q,C.bola(.12,8),i%2?0xffe27a:0xff9a5a,x,3.6-Math.sin((i+.5)/nt*Math.PI)*.7,zg-1.65,.02)}
  /* a los lados, cosas de feria: un puesto, cajas de premios con peluches y una sombrilla */
  const premios=k=>{const g=C.G3();C.pz(g,C.tx('tabla',C.caja(1.3,1,.9)),0xb9804a,0,.5,0,.03);[[-.32,0xe0407a],[.05,0xf0b428],[.38,0x4fa0e0]].forEach(([x,c],i)=>{C.pz(g,C.bola(.2,10),c,x,1.18,0,.025);C.pz(g,C.bola(.13,10),c,x,1.48,0,.02);[-1,1].forEach(s=>C.pz(g,C.bola(.06,6),c,x+s*.1,1.6,0,.01))});return g};
  [-1,1].forEach(s=>[[C.puesto(s>0?3:1),2.2,-.6,.8],[premios(s),1.6,.9,1],[C.sombrilla(s>0?2:0),3.4,1.4,.85]].forEach(([h,x,z,k])=>{h.position.set(s*(W/2+x),SU,z);h.scale.setScalar(k);h.rotation.y=-s*.5;q.add(h)}));e.add(Escena3D.funde(q));
  for(let i=0;i<v;i++){const[x,y]=V.sitio(v,i),m=numero(T,i+1);m.position.set(x,.13,y+1.02);e.add(m)}
  /* un vaso: boca abajo, con su borde y sus dos rayas */
  const perfil=[[.5,0],[.52,.05],[.48,.1],[.37,1.02],[.33,1.08],[0,1.08]],vaso=()=>{const g=C.G3(),o=new T.Group();C.pz(g,C.lat(perfil,24),0xe0402f,0,0,0,.025);[[.47,.24],[.415,.72]].forEach(([r,y])=>C.pz(g,C.cil(r-.012,r+.012,.1,24),0xfff6dc,0,y,0,0));o.add(Escena3D.funde(g));e.add(o);return o};
  const vasos=Array.from({length:v},vaso),bolas=l.map(id=>{const b=Escena3D.pieza(new T.SphereGeometry(.3,20,16),Fiesta.color(G.j[id].c),.03);e.add(b);return{id,b}});
  /* la cara de cada uno, encima del vaso que ha elegido */
  const caras=l.map(id=>{const p=G.j[id],o=Escena3D.cara(p.fe&&typeof FotoEq!=='undefined'&&FotoEq.lista(p)?FotoEq.img(p):caraSVG(p.f,p.c),p.c,l.length>8?.62:.9);o.visible=false;e.add(o);return{id,o}});
  const guantes=Array.from({length:10},()=>guante(C,T,e));
  const n=l.length,gen=l.map((id,j)=>{const p=Fiesta.gente(id,n>8?.86:1);p.g.position.set((j-(n-1)/2)*Math.min(1.9,(an-5)/n),SU+.62,zg);e.add(p.g);return p});
  return{...A,W,D,zg,vasos,bolas,caras,guantes,gen,asig:{}}}
 function tres(d){
  const l=quien(),m=Fiesta.levanta('vasos'+G.d.v+Fiesta.firma(l),()=>monta(l));
  Fiesta.pon(d,ID,m,(t0,dt)=>{
   const D=G.d,DD=todo(D),P=ahora(),fin=G.fase==='reveal',jug=G.fase==='jugar',R=D.res||{},f=V.acaba(DD),tj=jug?Compas.tele():0;sonidos();
   m.vasos.forEach((o,i)=>{const p=P[i];if(!p){o.visible=false;return}const s=jug&&tj<V.T0?i:f[i],a=alza(s);/* se levanta y se echa hacia atrás, para que se vea la bola */o.position.set(p.x,a*.8,p.y-a*.5);o.rotation.set(-a*.75,0,p.g*.09);p.a=a});
   m.bolas.forEach(({id,b})=>{const p=P[D.b[id]];b.visible=!!p&&p.a>.03;if(p)b.position.set(p.x,.3,p.y)});
   /* las dos manos del trilero, siempre a la vista: llevan la primera pareja que se cruza (izquierda y derecha) y, si no hay cruce, esperan a los lados de la mesa.
      Si en un paso se cruzan más parejas, salen más guantes y se van al acabar. Por pares: los impares son la mano derecha, en espejo */
   const st=jug&&tj>=V.T0&&tj<D.fin?V.paso(DD,tj):null,pa=st?[...(DD.s[st.n]||[]),...(DD.am[st.n]||[])].flat():[],p0=st?V.acaba(DD,st.n):[],mv0=pa.map(s=>p0.indexOf(s)),kp=st?G.k+'.'+D.r+'.'+st.n:'';
   /* cada pareja, a las dos manos de su par que estén más cerca al empezar el paso, y así se queda todo el paso: ninguna cruza la mesa detrás de un vaso ya en marcha */
   if(m.asig.k!==kp){const mv=mv0;for(let j=0;j+1<mv.length;j+=2){const g0=m.guantes[j],g1=m.guantes[j+1],a=P[mv[j]],b=P[mv[j+1]];if(!g0||!g1||!a||!b)continue;const d=(g,p)=>Math.hypot(g.position.x-p.x,g.position.z-p.y);if(d(g0,b)+d(g1,a)<d(g0,a)+d(g1,b)){const t=mv[j];mv[j]=mv[j+1];mv[j+1]=t}}m.asig={k:kp,mv}}const mv=m.asig.mv;
   m.guantes.forEach((g,j)=>{const i=mv[j],on=i!==undefined&&i>=0,fijo=j<2&&jug;g.k+=((on||fijo?1:0)-g.k)*Math.min(1,dt*(on||fijo?14:6));const k=Math.max(.001,g.k*2.3);g.scale.set(j%2?-k:k,k,k);g.visible=g.k>.02;
    const p=on?P[i]:{x:(j%2?1:-1)*(m.W/2-.75),y:m.D/2+.3,g:0},q=on&&g.i===i?1:Math.min(1,dt*(on?30:8));/* va hacia el vaso nuevo y, al llegar, se queda pegado a él */if(Math.hypot(p.x-g.position.x,p.y-.05-g.position.z)<.15)g.i=on?i:-1;else if(g.i!==i)g.i=-1;g.position.set(g.position.x+(p.x-g.position.x)*q,on?1.42+Math.abs(p.g)*.15:.75,g.position.z+(p.y-.05-g.position.z)*q);g.rotation.set(.35,0,on?p.g*.4:(j%2?-.5:.5))});
   const en={};m.caras.forEach(({id,o})=>{const r=R[id];o.visible=!jug&&!!r;if(!r)return;const k=en[r.i]=(en[r.i]||0)+1,[x,y]=V.sitio(D.v,r.i),h=l.filter(i=>R[i]&&R[i].i===r.i).length,a=alza(r.i);o.position.set(x+(k-(h+1)/2)*(l.length>8?.55:.72),1.7+a*.85+Math.abs(Math.sin(t0*3+k))*.06,y-a*.5)});
   m.gen.forEach((p,j)=>{const r=R[p.id],ya=!jug&&(!r||alza(r.i)>.9);p.q.vive(t0+j,jug||!ya?'quieto':r&&r.ok?'salta':'triste')});
   const w=quieto()?0:Math.sin(t0*.22),ta=Math.tan(m.cam.fov*Math.PI/360),q=Math.max((m.W/2+.5)/(ta*m.cam.aspect)+m.D*.3,(m.D/2+2.1)/ta*.7);
   /* con varias filas se mira más desde arriba: si no, los vasos levantados tapan las bolas de atrás. En el destape, la cámara se acerca un poco */if(m.D>4)Fiesta.acerca(m.cam,m,w*.5,q*.98,q*.66,0,0,m.zg*.2,dt*2.5);else if(fin)Fiesta.acerca(m.cam,m,w,q*.42+1.2,q*.86,0,.5,m.zg*.45,dt*2);else if(G.fase==='suspense')Fiesta.acerca(m.cam,m,w*.3,q*.6,q*.7,0,.3,m.zg*.16,dt*1.2);else Fiesta.acerca(m.cam,m,w*.5,q*.66,q*.8,0,.2,m.zg*.16,dt*2.5)})}
 function plano(g,w,a){
  const D=G.d,[co,fi]=V.rejilla(D.v),k=Math.min(w/(co*V.DX+1.2),(a-50)/(fi*V.DY+.2)),X=x=>w/2+x*k,Y=y=>a/2+30+y*k,P=ahora(),f=V.acaba(todo(D)),jug=G.fase==='jugar',pre=jug&&Compas.tele()<V.T0;sonidos();
  g.fillStyle='#1f6f78';g.fillRect(0,0,w,a);g.textAlign='center';g.textBaseline='middle';const disco=(x,y,r,c,b=4)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.lineWidth=b;g.strokeStyle='#1b120c';g.stroke()};
  for(let i=0;i<D.v;i++){const[x,y]=V.sitio(D.v,i);disco(X(x),Y(y+1),k*.25,'#fff6dc',3);g.fillStyle='#1b120c';g.font=`800 ${k*.32}px sans-serif`;g.fillText(i+1,X(x),Y(y+1)+1)}
  P.forEach((p,i)=>{const al=alza(pre?i:f[i]),id=Object.keys(D.b).find(q=>D.b[q]===i);if(al>.03&&id&&G.j[id])disco(X(p.x),Y(p.y),k*.3,G.j[id].c);const y=p.y-al*.95;disco(X(p.x),Y(y),k*.5,'#e0402f',5);g.beginPath();g.arc(X(p.x),Y(y),k*.36,0,7);g.lineWidth=k*.07;g.strokeStyle='#fff6dc';g.stroke()});
  if(!jug){const en={};Object.entries(D.res||{}).forEach(([i,r])=>{if(!G.j[i])return;const n=en[r.i]=(en[r.i]||0)+1,[x,y]=V.sitio(D.v,r.i);disco(X(x-.5+n*.3),Y(y+.5),k*.15,G.j[i].c,3)})}}
 const puntos=(l,n)=>`<span class="vapu">${Array.from({length:n},(_,k)=>{const x=(l||[])[k];return `<i class="${x===undefined?'':x>=0?'va-si':'va-no'}"></i>`}).join('')}</span>`,cab1=()=>`<h2>Ronda ${G.d.r} de ${G.d.n}</h2>`;
 /* en el destape no van los puntitos: así caben el nombre y el «¡Sí!» */
 const lista=(tx,sin)=>Fiesta.lista1(quien(),i=>`<div data-va="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b>${sin?'':puntos(G.d.tab[i],G.d.n)}${tx}</div>`);
 function tele(){return Fiesta.pantalla(ID,cab1()+lista('')+'<p class="gfg">Acertar vale '+pts(vale(G.d,G.d.r))+(quien().length>6?'.':'. Cuando paren, elegid el vaso en el móvil.')+'</p>','',Compas.tele()<G.d.fin?'¡No la pierdas de vista!':'¿Dónde está?')}
 function fin(tap){const d=G.d;return Fiesta.pantalla(ID,tap?cab1()+lista('<span>…</span>',1):Fiesta.final(d,i=>pts(suma(d,(d.tabf||{})[i]))))}

 /* ================= MÓVIL ================= */
 const mio={k:'',s:null};let cuM=0;const memoria=()=>{if(mio.k!==E.k){mio.k=E.k;mio.s=null}},puede=()=>Compas.mio(ID)&&!env&&!yo().ok&&!E.pau&&E.d.b[M.id]!==undefined&&Compas.movil()>=E.d.fin;
 function elige(i){if(!puede()||!(i>=0&&i<E.d.v))return;manda({i,ms:Math.round(Compas.movil()-E.d.fin)});vibra([20,20,50])}
 /* con el móvil de mando: inclinarlo pasa de un vaso a otro, y el tirón hacia arriba lo levanta */
 function gira(q){if(!puede())return;memoria();const n=E.d.v;mio.s=mio.s===null?q?Math.floor(n/2):Math.floor((n-1)/2):Math.max(0,Math.min(n-1,mio.s+(q?1:-1)));vibra(12);marca()}
 function levanta(){if(!puede())return;memoria();if(mio.s!==null)elige(mio.s)}
 const marca=()=>document.querySelectorAll('.vavs button').forEach((b,i)=>b.classList.toggle('da',mio.s===i));
 function corre(){cancelAnimationFrame(cuM);let era='';const f=()=>{const c=document.querySelector('.vavs');if(!c||!Compas.mio(ID)||env)return;const t=Compas.movil(),e=t<V.VE?'ve':t<E.d.fin?'mueve':'elige';if(e!==era){era=e;c.className='vavs va-'+e;c.querySelectorAll('button').forEach(b=>b.disabled=e!=='elige');$('vat').textContent=e==='ve'?'Tu bola está en el vaso '+(E.d.b[M.id]+1):e==='mueve'?'Mira la tele y no la pierdas de vista':'¿Dónde está tu bola?';$('van').textContent=e!=='elige'?'':Meneo.va()?'Inclina el móvil para elegir vaso y da un tirón hacia arriba. También puedes tocarlo.':'Toca el vaso. Si hay empate, gana quien menos tarde.';if(e==='elige')vibra([40,40,40])}cuM=requestAnimationFrame(f)};f()}
 function movil(p){
  const D=E.d,[co]=V.rejilla(D.v),b=D.b[p.id];if(b===undefined)return[espera('Mira la tele','Entras en la ronda que viene.',8),'vaF'+E.k];if(env||p.ok)return[espera('¡Vaso '+((env?env.v.i:mio.s)+1||'elegido')+'!','A ver si es el tuyo.'+(pend?'</p><p class="yendo">Enviando…':''),7),'vaZ'+!!pend+E.k];
  memoria();Meneo.empieza();setTimeout(()=>{corre();marca()},0);
  return[`<div class="gfx"><p class="gfv"><b>Ronda ${D.r} de ${D.n}</b> · vale ${pts(vale(D,D.r))}</p><h2 id="vat" role="status"></h2><div class="vavs va-ve" style="--c:${p.c};--n:${co}">${Array.from({length:D.v},(_,i)=>`<button type="button" data-m="vaso" data-i="${i}" class="${i===b?'va-mia':''}" aria-label="Vaso ${i+1}" disabled><svg viewBox="0 0 60 66" aria-hidden="true"><circle cx="30" cy="52" r="11"/><path d="M17 6q0-3 3-3h20q3 0 3 3l9 52q0 4-4 4H12q-4 0-4-4Z"/><path class="r" d="M14.5 21h31M10.5 45h39"/></svg><b>${i+1}</b></button>`).join('')}</div><p class="note" id="van"></p></div>`,'vaJ'+E.k+Meneo.n()]}
 Object.assign(ACM,{vaso:b=>{memoria();mio.s=+b.dataset.i;elige(mio.s)}});
 const pie=()=>{const t=(E.d.tabf||{})[(yo()||{}).id];return t?`<p>${E.uno?'Encontrasteis':'Encontraste'} la bola ${cuenta(t)} de ${E.d.n} veces: ${pts(suma(E.d,t))}.</p>`:''};

 const PASOS=['Cada uno tiene una bola de su color debajo de un vaso. Fijaos bien en cuál.','Dos manos mezclan los vasos en la tele, cada ronda más deprisa. Seguid el vuestro con la vista.','Cuando paren, elegid en el móvil el vaso donde esté vuestra bola: tocándolo, o inclinando el móvil y dando un tirón hacia arriba.'];
 JUEGOS.push({id:ID,min:2,seg:20,mas:8,grupo:'movil',moviles:'equipo',rondas:1,isla:'todos',musica:'rapido',que:'Encuentra tu bola después de mezclar los vasos',tono:['rapido','risa'],name:'Los vasos',wl:['Los','vasos'],color:'#1f6f78',
  pasos:[...PASOS,'Cada ronda vale un punto más que la anterior. Más turrones cuantos más puntos; si hay empate, gana quien tarde menos. Sin fallar ninguna, 2 más.'],eqp:[...PASOS,'Cada ronda vale un punto más que la anterior. Cobra el equipo con más puntos: 5 turrones; si hay empate, el que tarde menos. Sin fallar ninguna, 2 más.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};CON_SUSPENSE.push(ID);
 DIB.vasos=()=>dibu('<path d="M10 164h180" stroke-width="7"/><g stroke-width="6"><circle cx="100" cy="142" r="19" fill="#ffd94a"/><path d="M28 92h32l14 70H14Z" fill="#c8281c"/><path d="M140 92h32l14 70h-60Z" fill="#c8281c"/><path d="M80 24h34l22 64-60 8Z" fill="#c8281c"/><path d="M24 112h40M136 112h40M80 46h42M18 144h52M130 144h52M78 76l53-6" stroke="#fff6dc" stroke-width="7"/></g>');
 const J={plantea,recibe,cierra,sigue,suelta,tele,fin,movil,pie,tres,plano,donde,orden,antes,gira,levanta,elige,mio,ELIGE};Fiesta.reg(ID,J);return J
})();
