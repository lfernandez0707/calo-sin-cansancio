/* ================= LOS VASOS: cada uno tiene su bola debajo de un vaso, los vasos se mezclan y hay que encontrarla =================
   Va por rondas, como los bolos (Fiesta.otro, Fiesta.echa), y con el reloj compartido de Compas: la tele reparte los cruces (G.d.s) y dice en qué momento se paran
   (G.d.fin); hasta entonces el móvil no deja elegir. El móvil manda {i: qué sitio, ms: cuánto ha tardado}. Las cuentas están en fiesta-motor.js. */
const Vasos=(()=>{
 const V=FiestaMotor.Vasos,ID='vasos',es=()=>Fiesta.es(ID),ELIGE=9000,SUBE=.13;
 const total=()=>typeof Isla!=='undefined'&&Isla.va()?2:3;
 /* los cruces de una ronda. En la isla son dos, y se salta la fácil */
 function ronda1(r,n){const l=dentro().map(p=>p.id).slice(0,16),v=V.cuantos(l.length),x=V.mezcla(v,r+(n===2?1:0),l.length),si=x.b;return{v,b:Object.fromEntries(l.map((i,k)=>[i,si[k]])),s:x.s,ms:x.ms,fin:x.fin,dura:x.fin+ELIGE}}
 const plantea=()=>{const n=total();return{q:'No pierdas de vista tu bola',n,r:1,tab:{},res:{},...ronda1(1,n)}};
 const recibe=(p,v)=>G.d.b[p.id]===undefined||!v||!Number.isInteger(v.i)||v.i<0||v.i>=G.d.v||!Number.isFinite(v.ms)?null:{i:v.i,ms:Math.round(Math.max(0,Math.min(ELIGE,v.ms)))};
 const donde=(d,i)=>V.acaba(d)[d.b[i]];/* en qué sitio ha acabado la bola de alguien */
 /* tab: {id:[lo que tardó en cada ronda, o -1 si falló]} */
 const conRonda=d=>{const t=JSON.parse(JSON.stringify(d.tab));Object.keys(d.b).forEach(i=>{const l=t[i]=t[i]||[],r=d.res[i];while(l.length<d.r-1)l.push(-1);l[d.r-1]=r&&r.ok?r.ms:-1});return t},cuenta=l=>(l||[]).filter(x=>x>=0).length;
 function cierra(){
  const d=G.d;d.res={};Object.keys(d.b).forEach(i=>{const v=G.resp[i];if(v&&v.i!==undefined&&G.j[i])d.res[i]={i:v.i,ms:v.ms,ok:v.i===donde(d,i)?1:0}});
  if(!d.ult&&d.r<d.n){d.mas=1;suelta();return}
  d.mas=0;d.ult=1;d.tabf=conRonda(d);const l=Object.keys(d.tabf).filter(i=>G.j[i]),x={};
  /* cuentan las veces que la encuentra; a igualdad, quién ha tardado menos */l.forEach(i=>{const t=d.tabf[i],n=cuenta(t);if(n)x[i]=+(n+t.filter(m=>m>=0).reduce((a,m)=>a+1-m/ELIGE,0)/10).toFixed(4)});
  const g=l.filter(i=>x[i]).sort((a,b)=>x[b]-x[a])[0];d.sol=g?G.j[g].n+', '+cuenta(d.tabf[g])+' de '+d.n:'Nadie ha encontrado la suya';
  Fiesta.reparte(d,x,Object.fromEntries(l.map(i=>[i,[cuenta(d.tabf[i])===d.n?2:0,'Sin perderla nunca']])))}
 function sigue(){const d=G.d;if(!es()||!d.mas)return false;d.tab=conRonda(d);d.mas=0;d.res={};d.r++;Object.assign(d,ronda1(d.r,d.n));return Fiesta.otro(ID,1,[],d.dura/1000)}
 const suelta=()=>Fiesta.echa(ID,.9+G.d.v*SUBE,900);

 /* ================= TELE ================= */
 const quien=()=>Fiesta.quienes().filter(i=>G.d.b[i]!==undefined),suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 /* cuánto está levantado (0 a 1) el vaso que ocupa el sitio s */
 function alza(s){const d=G.d;if(G.fase==='jugar'){const t=Compas.tele();return suave((t-250-s*50)/350)*(1-suave((t-V.VE)/V.BAJA))}if(G.fase==='reveal')return 1;return suave((Fiesta.reloj()-s*SUBE)/.35)}
 const ahora=()=>V.en(G.d,G.fase==='jugar'?Compas.tele():1e9);
 let son='';
 function sonidos(){
  const d=G.d;if(G.fase==='jugar'&&!G.pausa){const t=Compas.tele(),n=t<V.T0?-1:t<d.fin?Math.floor((t-V.T0)/d.ms):99,k=G.k+n;if(k===son)return;const antes=son;son=k;if(!antes.startsWith(G.k))return;if(n===99){tone(660,.12,'triangle',.2);tone(990,.25,'triangle',.2,.12);rotulo('¿Dónde está?')}else if(n<d.s.length)hit(0,.22,.09,500+n%3*140)}
  else if(G.fase==='suspense'){const t=Fiesta.reloj();if(t<0||t>90)return;const n=Math.min(d.v,Math.floor(t/SUBE)),k=G.k+'r'+n;if(k===son)return;son=k;if(n<d.v)hit(0,.16,.05,900+n*60);
   Object.entries(d.res).forEach(([i,r])=>{if(r.i>=n)return;const e=document.querySelector(`[data-va="${CSS.escape(i)}"]`);if(!e||e.classList.contains('ya'))return;e.classList.add('ya');e.lastElementChild.textContent=r.ok?'¡Sí!':'No';if(r.ok){tone(880,.1,'triangle',.16);tone(1320,.22,'triangle',.16,.09)}else tone(196,.2,'sawtooth',.06)})}}
 const rotulo=t=>{const e=document.querySelector('#fim .gft');if(e)e.textContent=t};
 /* los números van pintados en la mesa: son los mismos que los de los botones del móvil */
 function numero(T,n){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.beginPath();g.arc(48,48,42,0,7);g.fillStyle='#fff6dc';g.fill();g.lineWidth=7;g.strokeStyle='#1b120c';g.stroke();g.fillStyle='#1b120c';g.font='800 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,48,52);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2+.35;return m}
 function monta(l){
  const v=G.d.v,[co,fi]=V.rejilla(v),W=co*V.DX+1.6,D=(fi-1)*V.DY+3.1,A=Fiesta.escena({cielo:0x3b2440,suelo:0x9a7a5a,cerca:34,lejos:80,luz:Math.max(9,W),ang:38}),{e,T}=A,C=Cosas3D,q=C.G3(),zg=-D/2-1,an=Math.max(W+9,l.length*1.5+8),nt=Math.ceil(an/1.3),SU=-1.62;
  A.llano(90,80,0x6b4630,0,SU,0,'tabla',.35);
  /* la mesa, con su faldón de rayas, y detrás la carpa */
  C.pz(q,C.tx('tela',C.caja(W,.3,D)),0x1f6f78,0,-.15,0,.05);C.pz(q,C.caja(W-.1,.95,.1),0xc8281c,0,-.75,D/2-.12,.03);for(let i=0;i<co*2+1;i++)C.pz(q,C.caja(.28,.93,.02),0xfff6dc,-W/2+.45+i*(W-.9)/(co*2),-.75,D/2-.055,0);C.pz(q,C.caja(W+.06,.1,.08),0xf0b428,0,-.15,D/2+.05,.02);[-1,1].forEach(s=>[-1,1].forEach(z=>C.pz(q,C.cil(.11,.11,1.32,10),0x4a2f1c,s*(W/2-.35),-.96,z*(D/2-.4),.03)));
  /* la tarima desde donde miran */C.pz(q,C.tx('tabla',C.caja(an-3,.62,1.7)),0x9a6a3a,0,SU+.31,zg-.1,.04);
  for(let i=0;i<nt;i++){const x=-an/2+(i+.5)*an/nt;C.pz(q,C.caja(an/nt+.01,9,.1),i%2?0x8a2a3a:0xe9d3a6,x,2.8,zg-1.9,0);C.pz(q,C.bola(.12,8),i%2?0xffe27a:0xff9a5a,x,3.6-Math.sin((i+.5)/nt*Math.PI)*.7,zg-1.65,.02)}
  [-1,1].forEach(s=>[[C.regalo(0x2f8a3e,1.3),1.7,.6],[C.abeto(0,1,2),2.9,-1.1],[C.regalo(0xe08a1e,1),2.7,1.2]].forEach(([h,x,z])=>{h.position.set(s*(W/2+x),SU,z);q.add(h)}));e.add(Escena3D.funde(q));
  for(let i=0;i<v;i++){const[x,y]=V.sitio(v,i),m=numero(T,i+1);m.position.set(x,.13,y+1.02);e.add(m)}
  /* un vaso: boca abajo, con su borde y sus dos rayas */
  const perfil=[[.5,0],[.52,.05],[.48,.1],[.37,1.02],[.33,1.08],[0,1.08]],vaso=()=>{const g=C.G3(),o=new T.Group();C.pz(g,C.lat(perfil,24),0xe0402f,0,0,0,.025);[[.47,.24],[.415,.72]].forEach(([r,y])=>C.pz(g,C.cil(r-.012,r+.012,.1,24),0xfff6dc,0,y,0,0));o.add(Escena3D.funde(g));e.add(o);return o};
  const vasos=Array.from({length:v},vaso),bolas=l.map(id=>{const b=Escena3D.pieza(new T.SphereGeometry(.3,20,16),Fiesta.color(G.j[id].c),.03);e.add(b);return{id,b}});
  /* una flecha del color de cada uno encima del vaso que ha elegido */
  const flechas=l.map(id=>{const g=C.G3(),o=new T.Group();const p=C.pz(g,C.cono(.17,.4,14),Fiesta.color(G.j[id].c),0,.2,0,.03);p.rotation.x=Math.PI;o.add(Escena3D.funde(g));o.visible=false;e.add(o);return{id,o}});
  const n=l.length,gen=l.map((id,j)=>{const p=Fiesta.gente(id,n>8?.86:1);p.g.position.set((j-(n-1)/2)*Math.min(1.9,(an-5)/n),SU+.62,zg);e.add(p.g);return p});
  return{...A,W,D,zg,vasos,bolas,flechas,gen,cu:[]}}
 function tres(d){
  const l=quien(),m=Fiesta.levanta('vasos'+G.d.v+Fiesta.firma(l),()=>monta(l));
  Fiesta.pon(d,ID,m,(t0,dt)=>{
   const D=G.d,P=ahora(),fin=G.fase==='reveal',jug=G.fase==='jugar',R=D.res||{},f=V.acaba(D),tj=jug?Compas.tele():0;sonidos();
   m.vasos.forEach((o,i)=>{const p=P[i];if(!p){o.visible=false;return}const s=jug&&tj<V.T0?i:f[i],a=alza(s);/* se levanta y se echa hacia atrás, para que se vea la bola */o.position.set(p.x,a*.8,p.y-a*.5);o.rotation.set(-a*.75,0,p.g*.09);p.a=a});
   m.bolas.forEach(({id,b})=>{const p=P[D.b[id]];b.visible=!!p&&p.a>.03;if(p)b.position.set(p.x,.3,p.y)});
   const en={};m.flechas.forEach(({id,o})=>{const r=R[id];o.visible=!jug&&!!r;if(!r)return;const k=en[r.i]=(en[r.i]||0)+1,[x,y]=V.sitio(D.v,r.i),h=l.filter(i=>R[i]&&R[i].i===r.i).length;o.position.set(x+(k-(h+1)/2)*.4,1.35+alza(r.i)*.75+Math.abs(Math.sin(t0*4+k))*.12,y-alza(r.i)*.6)});
   m.gen.forEach((p,j)=>{const r=R[p.id],ya=!jug&&(!r||alza(r.i)>.9);p.q.vive(t0+j,jug||!ya?'quieto':r&&r.ok?'salta':'triste')});
   const w=quieto()?0:Math.sin(t0*.22),ta=Math.tan(m.cam.fov*Math.PI/360),q=Math.max((m.W/2+.5)/(ta*m.cam.aspect)+m.D*.3,(m.D/2+2.1)/ta*.7);
   /* con varias filas se mira más desde arriba: si no, los vasos levantados tapan las bolas de atrás */if(m.D>4)Fiesta.acerca(m.cam,m,w*.5,q*.98,q*.66,0,0,m.zg*.2,dt*2.5);else if(fin)Fiesta.acerca(m.cam,m,w,q*.42+1.2,q*.86,0,.5,m.zg*.45,dt*2);else Fiesta.acerca(m.cam,m,w*.5,q*.66,q*.8,0,.2,m.zg*.16,dt*2.5)})}
 function plano(g,w,a){
  const D=G.d,[co,fi]=V.rejilla(D.v),k=Math.min(w/(co*V.DX+1.2),(a-50)/(fi*V.DY+.2)),X=x=>w/2+x*k,Y=y=>a/2+30+y*k,P=ahora(),f=V.acaba(D),jug=G.fase==='jugar',pre=jug&&Compas.tele()<V.T0;sonidos();
  g.fillStyle='#1f6f78';g.fillRect(0,0,w,a);g.textAlign='center';g.textBaseline='middle';const disco=(x,y,r,c,b=4)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.lineWidth=b;g.strokeStyle='#1b120c';g.stroke()};
  for(let i=0;i<D.v;i++){const[x,y]=V.sitio(D.v,i);disco(X(x),Y(y+1),k*.25,'#fff6dc',3);g.fillStyle='#1b120c';g.font=`800 ${k*.32}px sans-serif`;g.fillText(i+1,X(x),Y(y+1)+1)}
  P.forEach((p,i)=>{const al=alza(pre?i:f[i]),id=Object.keys(D.b).find(q=>D.b[q]===i);if(al>.03&&id&&G.j[id])disco(X(p.x),Y(p.y),k*.3,G.j[id].c);const y=p.y-al*.95;disco(X(p.x),Y(y),k*.5,'#e0402f',5);g.beginPath();g.arc(X(p.x),Y(y),k*.36,0,7);g.lineWidth=k*.07;g.strokeStyle='#fff6dc';g.stroke()});
  if(!jug){const en={};Object.entries(D.res||{}).forEach(([i,r])=>{if(!G.j[i])return;const n=en[r.i]=(en[r.i]||0)+1,[x,y]=V.sitio(D.v,r.i);disco(X(x-.5+n*.3),Y(y+.5),k*.15,G.j[i].c,3)})}}
 const puntos=(l,n)=>`<span class="vapu">${Array.from({length:n},(_,k)=>{const x=(l||[])[k];return `<i class="${x===undefined?'':x>=0?'va-si':'va-no'}"></i>`}).join('')}</span>`,cab1=()=>`<h2>Ronda ${G.d.r} de ${G.d.n}</h2>`;
 const lista=tx=>Fiesta.lista1(quien(),i=>`<div data-va="${esc(i)}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b>${puntos(G.d.tab[i],G.d.n)}${tx}</div>`);
 function tele(){return Fiesta.pantalla(ID,cab1()+lista('')+(quien().length>6?'':'<p class="gfg">Cada uno, a su bola. Cuando paren, elegid el vaso en el móvil.</p>'),'',Compas.tele()<G.d.fin?'¡No la pierdas de vista!':'¿Dónde está?')}
 function fin(tap){const d=G.d;return Fiesta.pantalla(ID,tap?cab1()+lista('<span>…</span>'):Fiesta.final(d,i=>cuenta((d.tabf||{})[i])+' de '+d.n))}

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
  return[`<div class="gfx"><p class="gfv"><b>Ronda ${D.r} de ${D.n}</b></p><h2 id="vat" role="status"></h2><div class="vavs va-ve" style="--c:${p.c};--n:${co}">${Array.from({length:D.v},(_,i)=>`<button type="button" data-m="vaso" data-i="${i}" class="${i===b?'va-mia':''}" aria-label="Vaso ${i+1}" disabled><svg viewBox="0 0 60 66" aria-hidden="true"><circle cx="30" cy="52" r="11"/><path d="M17 6q0-3 3-3h20q3 0 3 3l9 52q0 4-4 4H12q-4 0-4-4Z"/><path class="r" d="M14.5 21h31M10.5 45h39"/></svg><b>${i+1}</b></button>`).join('')}</div><p class="note" id="van"></p></div>`,'vaJ'+E.k+Meneo.n()]}
 Object.assign(ACM,{vaso:b=>{memoria();mio.s=+b.dataset.i;elige(mio.s)}});
 const pie=()=>{const t=(E.d.tabf||{})[(yo()||{}).id];return t?`<p>${E.uno?'Encontrasteis':'Encontraste'} la bola ${cuenta(t)} de ${E.d.n} veces.</p>`:''};

 const PASOS=['Cada uno tiene una bola de su color debajo de un vaso. Fijaos bien en cuál.','Los vasos se cruzan en la tele, cada ronda más deprisa. Hay vasos vacíos.','Cuando paren, elegid en el móvil el vaso donde esté vuestra bola: tocándolo, o inclinando el móvil y dando un tirón hacia arriba.'];
 JUEGOS.push({id:ID,min:2,seg:20,mas:8,grupo:'movil',moviles:'equipo',rondas:1,isla:'todos',musica:'rapido',que:'Encuentra tu bola después de mezclar los vasos',tono:['rapido','risa'],name:'Los vasos',wl:['Los','vasos'],color:'#1f6f78',
  pasos:[...PASOS,'Más turrones cuantas más veces la encontréis; si hay empate, gana quien tarde menos. Sin fallar ninguna, 2 más.'],eqp:[...PASOS,'Cobra el equipo que más veces la encuentre: 5 turrones. Si hay empate, el que tarde menos. Sin fallar ninguna, 2 más.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};CON_SUSPENSE.push(ID);
 DIB.vasos=()=>dibu('<path d="M10 164h180" stroke-width="7"/><g stroke-width="6"><circle cx="100" cy="142" r="19" fill="#ffd94a"/><path d="M28 92h32l14 70H14Z" fill="#c8281c"/><path d="M140 92h32l14 70h-60Z" fill="#c8281c"/><path d="M80 24h34l22 64-60 8Z" fill="#c8281c"/><path d="M24 112h40M136 112h40M80 46h42M18 144h52M130 144h52M78 76l53-6" stroke="#fff6dc" stroke-width="7"/></g>');
 const J={plantea,recibe,cierra,sigue,suelta,tele,fin,movil,pie,tres,plano,donde,gira,levanta,elige,mio,ELIGE};Fiesta.reg(ID,J);return J
})();
