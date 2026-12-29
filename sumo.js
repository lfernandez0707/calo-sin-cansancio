/* ================= EL SUMO EN EL HIELO: en directo. Quien cae al agua pronto vuelve nadando; desde la mitad, queda fuera =================
   El móvil son las dos piernas: un botón para la izquierda y otro para la derecha. Alternando se corre recto; repitiendo una se gira (FiestaMotor.Sumo, con los ajustes arriba).
   La partida entera es G.d.f y la lleva la tele con un reloj propio (`late`), como en el pádel; el dibujo solo la pinta. El móvil no calcula nada: manda sus pisadas,
   {t:'fie', s: carga de la página, n: cuántas lleva, u: las últimas, '0101…'}, por el hilo directo y también por el camino de siempre. Con la cuenta y las últimas, da igual
   que un mensaje se pierda, se repita o llegue tarde: la tele solo aplica las que le faltan. */
const Sumo=(()=>{
 const S=FiestaMotor.Sumo,ID='sumo',CUENTA=3600,DURA=CUENTA+S.TOPE*1000+9000,ACABA=1900,es=()=>Fiesta.es(ID),va=()=>Compas.va()&&es();
 function plantea(){const l=dentro().map(p=>p.id).sort(()=>Math.random()-.5),R=S.R0(l.length);return{q:'Que no quede nadie más',n:l.length,dura:DURA,f:S.crea(l,[1,2].map(()=>{const a=Math.random()*7,r=Math.random()*R*.3;return[+(Math.cos(a)*r).toFixed(2),+(Math.sin(a)*r).toFixed(2)]}))}}
 const recibe=()=>null;/* aquí no se contesta: se pisa */

 /* ================= TELE ================= */
 let vk='',ul=0,resto=0,cola={},rel=0,fz=0;const mira=()=>{if(vk!==G.k){vk=G.k;ul=0;resto=0;cola={};fz=0}};
 function oye(m){
  if(!va()||m.k!==G.k||!G.j[m.id]||typeof m.u!=='string'||!/^[01]{0,24}$/.test(m.u)||!Number.isInteger(m.n)||m.n<0||typeof m.s!=='string'||m.s.length>16)return;mira();
  const c=cola[m.id]||(cola[m.id]={s:m.s,n:0,q:[],de:[]});if(c.de.includes(m.s))return;if(c.s!==m.s){/* ha recargado la página: cuenta desde cero */c.de.push(c.s);c.s=m.s;c.n=0}
  const mas=Math.min(m.n-c.n,m.u.length);if(mas<=0)return;c.n=m.n;if(Compas.tele()<CUENTA)return;c.q.push(...[...m.u.slice(-mas)].map(Number));/* si llegan muchas de golpe, solo cuentan las últimas */if(c.q.length>5)c.q=c.q.slice(-5);late()}
 function late(){
  if(!va()||!G.d.f){clearInterval(rel);rel=0;return}if(G.pausa||!G.hasta)return;mira();const t=Compas.tele(),f=G.d.f;if(t<CUENTA){ul=t;return}if(!ul)ul=t;/* al recargar la tele se sigue desde donde estaba */
  if(S.acabado(f)){if(!fz)fz=t;if(t-fz>ACABA)cerrar();return}
  resto+=Math.min(1,Math.max(0,(t-ul)/1000));ul=t;let golpe=0,cae=0;const t0=f.t;
  while(resto>=S.DT&&!S.acabado(f)){resto-=S.DT;Object.keys(cola).forEach(i=>{const q=cola[i].q;if(q.length&&S.pisa(f,i,q[0]))q.shift()});const o=S.pasito(f);golpe=Math.max(golpe,o.golpe);if(o.cae.length||o.vuelve.length)cae=1;if(o.vuelve.length)tone(523,.12,'triangle',.16);
   if(o.rompe)hit(0,.5,.4,900);if(o.come){tone(520,.1,'triangle',.2);tone(780,.2,'triangle',.2,.09)}else if(o.sale)tone(660,.15,'triangle',.14)}
  if(golpe>.8&&t-uh>70){uh=t;hit(0,Math.min(.6,golpe*.075),.09,golpe>4?300:700)}/* desde aquí, quien cae se queda fuera */if(t0<S.VUELTA&&f.t>=S.VUELTA&&!S.acabado(f)){sello('¡Ya no se vuelve!');tone(330,.25,'sawtooth',.12);cae=1}if(cae){rotula();emitir()}}
 let uh=0;const arranca=()=>{if(!rel)rel=setInterval(late,40)};
 /* sale entero de G.d.f: cerrar dos veces da lo mismo */
 function cierra(){
  const d=G.d,f=d.f,x=S.orden(f),e=S.empujes(f),viven=S.vivos(f).filter(p=>G.j[p.id]);Object.keys(x).forEach(i=>{if(!G.j[i])delete x[i]});const g=Object.keys(x).sort((a,b)=>x[b]-x[a])[0];
  d.emf=e;d.sol=!g?'Nadie':viven.length>1?G.j[g].n+', en el centro':'¡'+G.j[g].n+' gana!';
  Fiesta.reparte(d,x,Object.fromEntries(Object.keys(x).map(i=>[i,[Math.min(2,e[i]||0),e[i]===1?'Un rival al agua':(e[i]||0)+' rivales al agua']])))}
 /* la cuenta atrás */
 let son='';function sonidos(){if(!va()||G.pausa)return;const t=Compas.tele(),u=t<CUENTA-2790?'':t<CUENTA?String(Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/930)))):'ya',k=G.k+u;if(k===son)return;const antes=son;son=k;const e=$('sun0');if(e){e.textContent=u==='ya'?'':u;e.hidden=!u||u==='ya'}if(!antes.startsWith(G.k)||!u)return;if(u==='ya')tone(784,.35,'triangle',.22);else tone(392,.12,'triangle',.18)}
 const flecha=(T,c)=>{const g=new T.Group(),forma=(k,co,y)=>{const f=new T.Shape();[[0,1.62],[.42,1.02],[-.42,1.02]].forEach(([a,b],i)=>{const u=a*k,w=1.27+(b-1.27)*k;i?f.lineTo(u,w):f.moveTo(u,w)});const m=new T.Mesh(new T.ShapeGeometry(f),new T.MeshBasicMaterial({color:co,side:T.DoubleSide}));m.rotation.x=Math.PI/2;m.position.y=y;const r=new T.Mesh(new T.RingGeometry(k>1?.63:.67,k>1?.86:.82,28),new T.MeshBasicMaterial({color:co,side:T.DoubleSide}));r.rotation.x=Math.PI/2;r.position.y=y;g.add(m,r)};forma(1.32,0x1b120c,.035);forma(1,c,.05);return g};
 function monta(l,n){
  const A=Fiesta.escena({cielo:0x8fc4dd,suelo:0x7a93a8,cerca:34,lejos:85,luz:S.R0(n)+4,ang:40}),{e,T}=A,C=Cosas3D,R0=S.R0(n),d=C.G3();Luz3D.agua(A.llano(180,180,0x1f6f98,0,-1.15,0,'revoco',.3));
  /* la bahía: témpanos, el público de siempre y las montañas */
  for(let i=0;i<20;i++){const a=i*2.4,r=R0+3.6+(i%5)*2.3,x=Math.cos(a)*r*1.35,z=Math.sin(a)*r-1;if(z>R0*.55)continue;const q=C.pz(d,C.tx('nieve',C.cil(1+(i%3)*.4,1.15+(i%3)*.4,.5,7+i%3)),0xf4f9fc,x,-1,z,.05);q.rotation.y=i;if(i%2){const h=[()=>C.muneco(),()=>C.abeto(1,1,i),()=>C.abeto(1,0,i),()=>C.roca(i,1)][(i>>1)%4]();h.position.set(x,-.78,z);h.scale.setScalar(.95);h.rotation.y=Math.atan2(-x,-z)*.4;d.add(h)}}
  for(let i=0;i<9;i++){const h=5+(i*37%5),m=C.pz(d,C.cono(5+(i%3)*1.4,h,7),0x7ba3bd,-34+i*8.5,h/2-1.4,-27-(i%3)*3,.05);m.rotation.y=i;const c=C.pz(d,C.cono((5+(i%3)*1.4)*.42,h*.42,7),0xffffff,-34+i*8.5,h*.79-1.36,-27-(i%3)*3,0);c.rotation.y=i;c.scale.set(1.04,1.03,1.04)}e.add(Escena3D.funde(d));
  /* la placa, de radio 1 para encogerla, con su corro pintado; y la raya de lo que se va a romper */
  const pl=new T.Group(),q=C.G3();C.pz(q,C.cil(1,.96,.55,48),0xbfe4f2,0,-.28,0,.006);C.pz(q,C.cil(.985,.985,.02,48),0xe6f6fb,0,.005,0,0);const f=Escena3D.funde(q);pl.add(f);/* el hielo refleja a quien va encima */const hi=Luz3D.espejo(new T.Mesh(new T.CircleGeometry(.98,64),new T.MeshBasicMaterial({color:0x9ccfe6})),{fuerza:.85,rug:.005,manda:1});hi.rotation.x=-Math.PI/2;hi.position.y=.018;pl.add(hi);e.add(pl);
  const aro=(c,g)=>{const m=new T.Mesh(new T.TorusGeometry(1,g,6,64),new T.MeshBasicMaterial({color:c}));m.rotation.x=Math.PI/2;m.position.y=.03;e.add(m);return m},raya=aro(0xe0402f,.008),cen=aro(0x7fbfd8,.02);cen.scale.setScalar(1.1);
  const trozos=Array.from({length:22},(_,i)=>{const o=Escena3D.pieza(new T.CylinderGeometry(.75,.7,.5,5),0xcdeaf5,.04);o.visible=false;o.w=i/22*Math.PI*2;e.add(o);return o}),got=Array.from({length:60},()=>{const m=new T.Mesh(C.bola(.13,6),new T.MeshBasicMaterial({color:0xeaf8ff}));m.visible=false;m.v=[0,0,0];e.add(m);return m});
  /* el turrón gordo */const tu=new T.Group(),tq=C.G3();C.pz(tq,C.caja(1.15,.42,.7),0xc98a4a,0,.3,0,.04);C.pz(tq,C.caja(.6,.46,.74),0xc8281c,0,.3,0,.03);C.pz(tq,C.caja(.3,.02,.5),0xffd94a,0,.545,0,0);for(let i=0;i<6;i++)C.pz(tq,C.bola(.08,7),0xf4dcae,i%2?.45:-.45,.5,-.22+(i>>1)*.22,.01);tu.add(Escena3D.funde(tq));e.add(tu);
  const gen=l.map((id,j)=>{const q=Fiesta.gente(id,.86),c=Fiesta.color(G.j[id].c),o=new T.Group(),fl=C.G3();/* su flotador, a rayas */for(let i=0;i<8;i++){const s=C.pz(fl,C.toro(.5,.17,Math.PI/4+.01,6),i%2?0xfffaf0:c,0,0,0,.03);s.rotation.set(Math.PI/2,0,i*Math.PI/4)}const F=Escena3D.funde(fl);F.position.y=.46;o.add(q.g,F);e.add(o);const fl1=flecha(T,c);e.add(fl1);return{id,q:q.q,o,fl:fl1,j,ag:0,k:1,fa:0,n:0,h:null,tc:0}});
  return{...A,gen,pl,raya,cen,trozos,got,tu,R:R0,Rv:R0,ng:0,R0,tt:9}}
 const gotas=(m,x,z)=>{for(let i=0;i<14;i++){const g=m.got[m.ng++%m.got.length];g.visible=true;g.position.set(x,-1,z);g.v=[(Math.random()-.5)*4,3+Math.random()*4,(Math.random()-.5)*4]}};
 function tres(d){
  const D=G.d,l=Fiesta.quienes().filter(i=>D.f.g.some(p=>p.id===i)),m=Fiesta.levanta('sumo'+G.k+Fiesta.firma(l),()=>monta(l,D.n));
  Fiesta.pon(d,ID,m,(t0,dt)=>{
   late();sonidos();const D=G.d,f=D.f,fin=G.fase==='reveal',L=f.g,R=S.radio(f.n,f.e),jug=va()&&Compas.tele()>=CUENTA;
   if(R<m.R-.01){/* se rompe el borde */m.tt=0;m.trozos.forEach((o,i)=>{o.visible=true;o.r=(m.R+R)/2;o.gi=Math.random()*3;o.scale.setScalar(Math.max(.5,(m.R-R)*.9))})}m.R=R;m.Rv+=(R-m.Rv)*Math.min(1,dt*(R<m.Rv?14:20));m.pl.scale.set(m.Rv,1,m.Rv);m.tt+=dt;m.trozos.forEach(o=>{if(!o.visible)return;const w=m.tt,r=o.r+w*1.5;o.position.set(Math.cos(o.w)*r,-.28-Math.min(.75,w*w*1.6)+Math.sin(t0*2+o.w*3)*.05,Math.sin(o.w)*r);o.rotation.set(Math.sin(w*2+o.gi)*.22,o.gi+w*.4,Math.cos(w*2)*.18);if(w>4)o.visible=false});
   /* la raya de lo próximo que se rompe parpadea más deprisa cuando falta poco */const sig=f.e<S.CORTES.length&&!fin?S.radio(f.n,f.e+1):0,falta=sig?S.CORTES[f.e]-f.t:9;m.raya.visible=!!sig;if(sig){m.raya.scale.set(sig,sig,1);m.raya.material.color.setHex(Math.sin(t0*(falta<2.5?22:6))>0?0xe0402f:0xff8a6a)}
   const tur=f.tu;m.tu.visible=!!tur;if(tur){m.tu.position.set(tur[0],.04+Math.abs(Math.sin(t0*2.4))*.16,-tur[1]);m.tu.rotation.y=t0*.9}
   const pr=fin?Fiesta.primero(D)[0]:'';
   m.gen.forEach(g=>{const p=L.find(p=>p.id===g.id);if(!p){g.o.visible=g.fl.visible=false;return}
    const vu=!p.cae&&g.tc>0;if(p.cae)g.tc+=dt;else g.tc=0;const c=p.cae?g.tc+.001:0,v=Math.hypot(p.vx,p.vy),q=g.h===null?1:Math.min(1,dt*20);let x=p.x,y=0,z=-p.y;
    if(c){const e=Math.hypot(p.x,p.y)||1,u=Math.min(c,.8);x+=(p.vx*.5+p.x/e)*u;z-=(p.vy*.5+p.y/e)*u;y=c<.62?1.2*c-4.6*c*c:-1.25+Math.sin(t0*3+g.j)*.06;if(!g.ag&&c>.5&&c<2){g.ag=1;gotas(m,x,z);hit(0,.4,.35,600)}/* quien vuelve se queda flotando hasta subir */if(c>1.9&&!p.vu){g.o.visible=g.fl.visible=false;return}}else g.ag=0;
    const giro=Math.PI-p.h;if(g.h===null)g.h=giro;g.h+=Math.atan2(Math.sin(giro-g.h),Math.cos(giro-g.h))*Math.min(1,dt*14);/* al volver aparece en su sitio, sin deslizarse, y parpadea mientras no se le puede empujar */g.o.visible=!(p.in>f.t)||quieto()||Math.sin(t0*26)>-.4;if(vu){g.h=giro;g.fo=0;g.fa=0}g.o.position.set(c||vu?x:g.o.position.x+(x-g.o.position.x)*q,y,c||vu?z:g.o.position.z+(z-g.o.position.z)*q);
    /* las piernas del muñeco van con los botones: cada pisada adelanta la suya */if(p.n!==g.n){g.n=p.n;g.fo=Math.ceil(g.fa/Math.PI-.5+.01);if(((g.fo%2)+2)%2!==(p.u===1?0:1))g.fo++;g.fo=(g.fo+.5)*Math.PI}if(g.fo)g.fa+=(g.fo-g.fa)*Math.min(1,dt*16);
    g.k+=(p.r/.62-g.k)*Math.min(1,dt*5);g.o.scale.setScalar(g.k);const la=p.n&&f.t-p.tp<.3?(p.u===1?1:-1)*.13:0;g.la=(g.la||0)+(la-(g.la||0))*Math.min(1,dt*14);g.o.rotation.set(0,fin&&pr===g.id?0:g.h,c?Math.sin(c*7)*.35:g.la,'YXZ');
    g.fl.visible=!c&&!fin;g.fl.position.set(g.o.position.x,0,g.o.position.z);g.fl.rotation.y=g.h;g.fl.scale.setScalar(g.k*(jug?1:1+Math.abs(Math.sin(t0*5))*.12));
    const anda=!c&&p.n&&f.t-p.tp<.45&&!fin;g.q.vive(anda?g.fa/17:t0+g.j,c?'triste':pr===g.id?'salta':anda?'anda':'quieto',fin&&pr===g.id?0:g.h)});
   m.got.forEach(o=>{if(!o.visible)return;o.v[1]-=dt*11;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;if(o.position.y<-1.3)o.visible=false});
   const g=pr&&L.find(p=>p.id===pr),ap=Math.max(1,1.6/m.cam.aspect),q=(m.R0*.32+Math.max(m.R,2.6)*.8)*ap,w=quieto()?0:Math.sin(t0*.22);
   /* la cámara no se balancea mientras se juega: con el suelo quieto se conduce mejor */
   if(fin&&g&&!g.cae)Fiesta.acerca(m.cam,m,g.x+w*1.5,3.1*g.r/.62,-g.y+7.2*g.r/.62,g.x,1.25*g.r/.62,-g.y,dt*3);else Fiesta.acerca(m.cam,m,0,q*1.12+1.2,q*1.38+2.2,0,.1,q*.16,dt*1.6)})}
 function plano(g,w,a){
  late();sonidos();const D=G.d,f=D.f,R=S.radio(f.n,f.e),k=Math.min(w,a)*.46/S.R0(f.n),X=x=>w/2+x*k,Y=y=>a/2-y*k;g.fillStyle='#2f7fa6';g.fillRect(0,0,w,a);g.beginPath();g.arc(w/2,a/2,R*k,0,7);g.fillStyle='#e6f6fb';g.fill();g.lineWidth=6;g.strokeStyle='#1b120c';g.stroke();
  if(f.e<S.CORTES.length&&G.fase!=='reveal'){g.setLineDash([10,9]);g.beginPath();g.arc(w/2,a/2,S.radio(f.n,f.e+1)*k,0,7);g.lineWidth=3;g.strokeStyle='#e0402f';g.stroke();g.setLineDash([])}
  const tu=f.tu;if(tu){g.fillStyle='#c98a4a';g.fillRect(X(tu[0])-k*.5,Y(tu[1])-k*.3,k,k*.6);g.lineWidth=3;g.strokeRect(X(tu[0])-k*.5,Y(tu[1])-k*.3,k,k*.6)}
  f.g.forEach(p=>{if(!G.j[p.id]||p.cae)return;const r=p.r*k;g.save();g.translate(X(p.x),Y(p.y));g.rotate(p.h);g.beginPath();g.moveTo(0,-r*2);g.lineTo(r*.65,-r*1.15);g.lineTo(-r*.65,-r*1.15);g.closePath();g.fillStyle=G.j[p.id].c;g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke();g.restore();cara1(g,X(p.x),Y(p.y),r,G.j[p.id])})}
 const cara1=(g,x,y,r,p,yo1)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=p.c;g.fill();g.lineWidth=yo1?5:3;g.strokeStyle=yo1?'#ffd94a':'#1b120c';g.stroke();if(yo1){g.beginPath();g.arc(x,y,r+3.5,0,7);g.lineWidth=2.5;g.strokeStyle='#1b120c';g.stroke()}g.fillStyle='#fff6dc';g.font=`800 ${r*1.05}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText([...p.n.replace(/^Equipo /,'')][0]||'',x,y+1)};
 /* al caer, se apaga su nombre */
 function rotula(){const f=G.d.f,e=S.empujes(f);f.g.forEach(p=>{const q=document.querySelector(`[data-su="${CSS.escape(p.id)}"]`);if(!q)return;q.querySelector('.gfo').textContent=e[p.id]||'';const tx=!p.cae?'En pie':p.vu?'Nadando':'Al agua';q.classList.toggle('agua',!!p.cae);q.classList.toggle('ya',!!p.cae&&!p.vu);if(q.lastElementChild.textContent!==tx)q.lastElementChild.textContent=tx})}
 function tele(){arranca();mira();const f=G.d.f,x=S.orden(f),e=S.empujes(f),l=f.g.map(p=>p.id).filter(i=>G.j[i]).sort((a,b)=>x[b]>5e3&&x[a]>5e3?0:x[b]-x[a]);
  return Fiesta.pantalla(ID,`<h2>${rondas()>1?`Combate ${G.ronda} de ${rondas()}`:'¡Al hielo!'}</h2>${Fiesta.lista1(l,i=>{const c=x[i]<5e3;const p=f.g.find(p=>p.id===i),na=p&&p.cae&&p.vu;return`<div data-su="${esc(i)}" class="${c?'agua':''}${c&&!na?' ya':''}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b><i class="gfo" title="Rivales al agua">${e[i]||''}</i><span>${na?'Nadando':c?'Al agua':'En pie'}</span></div>`})}${l.length>4?'':'<p class="gfg">Izquierda, derecha, izquierda… para correr. La misma pierna varias veces, para girar.</p>'}`,'<b class="pdn" id="sun0" hidden></b>')}
 const fin=()=>Fiesta.pantalla(ID,Fiesta.final(G.d,i=>G.d.ord[i]>5e3?'En pie':Math.floor(G.d.ord[i])+' s'));

 /* ================= MÓVIL ================= */
 /* carga: distinta cada vez que se abre la página, para que la tele sepa que la cuenta empieza otra vez */
 const carga=Math.random().toString(36).slice(2,10),yoS={k:'',n:0,u:'',ya:-1,rep:0};let tim=0,cuM=0;const memoria=()=>{if(yoS.k!==E.k)Object.assign(yoS,{k:E.k,n:0,u:'',ya:-1,rep:0})},soy=()=>E.d.f&&E.d.f.g.find(p=>p.id===M.id);
 const dice=()=>({t:'fie',id:M.id,k:yoS.k,s:carga,n:yoS.n,u:yoS.u});
 /* por internet, como mucho siete mensajes por segundo, o dos si va el hilo directo; y al parar, el último repetido por si se pierde */
 function envia(){if(tim)return;const f=()=>{tim=0;if(!E||E.k!==yoS.k||!redM)return;if(yoS.ya===yoS.n){if(yoS.rep++>1)return}else yoS.rep=0;yoS.ya=yoS.n;redM.decir(dice());tim=setTimeout(f,Directo.va()?450:140)};f()}
 function pisa(q){if(!Compas.mio(ID)||E.pau)return false;const s=soy();if(!s||s.cae&&!s.vu)return false;memoria();if(Compas.movil()<CUENTA-60)return false;yoS.n++;yoS.u=(yoS.u+q).slice(-16);Directo.alTele(dice());envia();vibra(14);return true}
 function corre(){cancelAnimationFrame(cuM);const f=()=>{const e=$('suk');if(!e||!Compas.mio(ID))return;const t=Compas.movil(),s=E.pau?'':t<CUENTA-2790?'':t<CUENTA?String(Math.min(3,Math.max(1,Math.ceil((CUENTA-t)/930)))):t<CUENTA+600?'¡Ya!':'';if(e.textContent!==s){e.textContent=s;if(s==='¡Ya!')vibra(60)}cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 const PIE='<svg viewBox="0 0 80 120" aria-hidden="true"><path d="M40 34c17 0 25 15 22 34-2 13-6 18-6 28 0 12-6 19-15 19s-16-7-16-19c0-11-8-19-8-34 0-17 9-28 23-28Z"/><circle cx="27" cy="19" r="9.500"/><circle cx="43" cy="14" r="7"/><circle cx="55" cy="18" r="6"/><circle cx="65" cy="26" r="5"/><circle cx="71" cy="37" r="4.200"/></svg>';
 function movil(){
  const s=soy();if(!s)return[espera('Mira la tele','Entras en el siguiente combate.',8),'suF'+E.k];if(s.cae&&!s.vu)return[espera('¡Al agua!','A ver quién aguanta.',8),'suA'+E.k];memoria();setTimeout(corre,0);const b=(q,t)=>`<button type="button" class="sub1 ${q?'der':'izq'}" data-sup="${q}">${PIE}<b>${t}</b></button>`,na=!!s.cae;
  /* nadando: los mismos botones, y cuanto más deprisa, antes se vuelve al hielo */
  return[`<div class="suz${na?' nada':''}"><p class="note">${na?'¡Al agua! Pulsa sin parar para volver antes.':'Alterna para correr. Repite una para girar.'}</p><div class="sup">${b(0,'Izquierda')}${b(1,'Derecha')}</div><b class="pdc" id="suk"></b></div>`,(na?'suN':'suJ')+E.k]}
 /* sin mirar isPrimary: el segundo pulgar nunca lo es */
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-sup]');if(!b||e.button>0)return;e.preventDefault();b.classList.add('da');b.dataset.p=e.pointerId;pisa(+b.dataset.sup)});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>document.querySelectorAll('[data-sup].da').forEach(b=>{if(b.dataset.p===String(e.pointerId))b.classList.remove('da')})));
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.suz'))e.preventDefault()});
 /* con teclado o lector de pantalla, el botón también vale */
 document.addEventListener('click',e=>{const b=e.detail===0&&e.target.closest&&e.target.closest('[data-sup]');if(b)pisa(+b.dataset.sup)});
 document.addEventListener('keydown',e=>{if(e.repeat||!document.querySelector('.suz'))return;const q={ArrowLeft:0,ArrowRight:1}[e.key];if(q===undefined)return;e.preventDefault();pisa(q)});
 const pie=()=>{const i=(yo()||{}).id,n=(E.d.emf||{})[i];return n?`<p>${E.uno?'Tirasteis':'Tiraste'} al agua a ${n===1?'un rival':n+' rivales'}.</p>`:''};

 const PASOS=['Estáis todos en una placa de hielo, cada uno con su flotador. Echad a los demás al agua a empujones.','El móvil son vuestras piernas: pulsad izquierda, derecha, izquierda… para correr. La misma pierna varias veces, para girar. La flecha del suelo dice hacia dónde vais.','El hielo se va rompiendo por la raya roja. Andando no te caes: solo si te empujan o se rompe el hielo. Quien coja el turrón gordo se hace enorme.','Si caes al agua, nadas y vuelves al hielo. Cuando la tele diga «¡Ya no se vuelve!», quien cae se queda fuera.'];
 JUEGOS.push({id:ID,min:2,seg:36,mas:4,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'rapido',que:'Empujones en una placa de hielo que se rompe',tono:['rapido','risa'],name:'El sumo en el hielo',wl:['El sumo','en el hielo'],color:'#1f6f8f',
  pasos:[...PASOS,'Más turrones cuanto más aguantéis. Cada rival que dejes fuera de un empujón da 1 más, hasta 2.'],eqp:[...PASOS,'Cobra el último equipo en pie: 5 turrones. Cada rival que dejéis fuera de un empujón da 1 más, hasta 2.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};
 DIB.sumo=()=>dibu('<ellipse cx="100" cy="150" rx="88" ry="32" fill="#bfe4f2" stroke-width="6"/><g stroke-width="6"><circle cx="62" cy="66" r="26" fill="#f2c9a0"/><circle cx="138" cy="66" r="26" fill="#f2c9a0"/><ellipse cx="60" cy="118" rx="42" ry="28" fill="#c8281c"/><ellipse cx="140" cy="118" rx="42" ry="28" fill="#1f6f78"/><path d="M44 96q-6 24 0 46M76 94q6 24 0 48M124 94q-6 24 0 48M156 96q6 24 0 46" stroke="#fffaf0" stroke-width="9"/></g><path d="M100 60V36M86 66 72 40M114 66l14-26" stroke="#f0b428" stroke-width="8"/>');
 const J={va,plantea,recibe,oye,late,cierra,tele,fin,movil,pie,tres,plano,pisa,CUENTA};Fiesta.reg(ID,J);return J
})();
