/* ================= EL SUMO EN EL HIELO: todos salen disparados a la vez, y quien se cae queda fuera =================
   Hasta seis turnos, cada uno con su G.k (Fiesta.otro). El móvil manda {a: ángulo, f: fuerza}, como en el minigolf; la tele calcula los choques al cerrar (fiesta-motor.js) y los
   repite en pantalla. Al acabar cada turno se rompe el borde: quien se queda fuera del corro nuevo cae también. G.d.g es quién sigue y dónde; solo cambia en `sigue`. */
const Sumo=(()=>{
 const S=FiestaMotor.Sumo,ID='sumo',es=()=>Fiesta.es(ID),OTRO=.8,ROMPE=.7;
 const radio=(d,t)=>S.radio(d.n,t),enPie=d=>d.g.map(p=>p.id);
 function plantea(){const l=dentro().map(p=>p.id).sort(()=>Math.random()-.5),R=S.R0(l.length);return{q:'Que no quede nadie más',n:l.length,t:1,g:S.corro(l),cae:{},emp:{},tur:null,res:{},w:[1,2].map(()=>{const a=Math.random()*7,r=Math.random()*R*.3;return[+(Math.cos(a)*r).toFixed(2),+(Math.sin(a)*r).toFixed(2)]})}}
 const recibe=(p,v)=>!G.d.g.some(q=>q.id===p.id)||!v||!Number.isFinite(v.a)||!Number.isFinite(v.f)||Math.abs(v.a)>Math.PI+.01?null:{a:+v.a.toFixed(4),f:+Math.max(0,Math.min(1,v.f)).toFixed(3)};
 /* cómo acaba el turno: [{id,x,y,r,m, cae: en qué momento, de: quién le ha empujado, rota: se le ha roto el hielo}] */
 function acaba(d,ti){const r=S.empuja(d.g,ti,radio(d,d.t),d.tur),R=d.t<S.TURNOS?radio(d,d.t+1):1e9;r.g.forEach(p=>{if(!p.cae&&Math.hypot(p.x,p.y)>R){p.cae=+(r.t+ROMPE).toFixed(3);p.rota=1}});return r}
 function cierra(){
  const d=G.d;if(!d.fin||!d.ti){d.ti={};d.g.forEach(p=>{const v=G.resp[p.id];if(v&&v.f>0)d.ti[p.id]={a:v.a,f:v.f}})}const r=acaba(d,d.ti);d.dur=r.t;d.come=r.come||'';d.res=Object.fromEntries(r.g.map(p=>[p.id,p]));
  const viven=r.g.filter(p=>!p.cae);if(viven.length>1&&d.t<S.TURNOS){d.mas=1;suelta();return}
  d.mas=0;d.fin=1;const c=caidos(d),e=empujes(d),x={};Object.keys(c).forEach(i=>x[i]=c[i]);viven.forEach(p=>x[p.id]=1e4-Math.hypot(p.x,p.y));Object.keys(x).forEach(i=>{if(!G.j[i])delete x[i]});
  const g=Object.keys(x).sort((a,b)=>x[b]-x[a])[0];d.emf=e;d.caf=c;d.sol=!g?'Nadie':viven.length>1?G.j[g].n+', en el centro':'¡'+G.j[g].n+' gana!';
  Fiesta.reparte(d,x,Object.fromEntries(Object.keys(x).map(i=>[i,[Math.min(2,e[i]||0),e[i]===1?'Un rival al agua':(e[i]||0)+' rivales al agua']])))}
 /* cuándo cayó cada uno: cuanto más tarde, más alto; de los que caen al romperse el borde, primero el que estaba más lejos */
 const caidos=d=>{const o={...d.cae};Object.values(d.res).forEach(p=>{if(p.cae)o[p.id]=+(d.t*100+(p.rota?60-Math.hypot(p.x,p.y):Math.min(50,p.cae))).toFixed(3)});return o};
 const empujes=d=>{const o={...d.emp};Object.values(d.res).forEach(p=>{if(p.cae&&p.de&&p.de!==p.id)o[p.de]=(o[p.de]||0)+1});return o};
 function sigue(){
  const d=G.d;if(!es()||!d.mas)return false;d.emp=empujes(d);d.cae=caidos(d);d.g=Object.values(d.res).filter(p=>!p.cae).map(p=>({id:p.id,x:p.x,y:p.y,r:p.r,m:p.m}));d.mas=0;d.res={};d.ti=null;d.t++;
  /* el turrón gordo sale en el segundo turno, y si nadie lo coge, sigue ahí; en el cuarto sale otro */
  if(d.t===2)d.tur=d.w[0];else if(d.t===4)d.tur=d.w[1].map(v=>v*.5);else if(d.come)d.tur=null;
  return Fiesta.otro(ID,OTRO,Object.keys(d.cae))}
 const suelta=()=>Fiesta.echa(ID,G.d.dur+ROMPE+1.1,900);

 /* ================= TELE ================= */
 let vk='',sim=null;
 function mueve(){const t=Fiesta.reloj(),d=G.d,k=G.k+(G.fase==='jugar'?'j':'r');if(vk!==k){vk=k;sim=null}if(G.fase==='jugar'||!d.res||!Object.keys(d.res).length)return t;if(!sim){sim=S.sale(d.g,d.ti||{},radio(d,d.t),d.tur);sim.d=d.t}
  let n=0,o=0;while(!sim.fin&&sim.t<t&&n++<1200){S.pasito(sim);o=Math.max(o,sim.suena)}if(o>.8&&t<90)hit(0,Math.min(.6,o*.06),.09,o>2.9?300:700);
  if(sim.fin&&!sim.rota&&t>=sim.t+ROMPE){sim.rota=1;if(d.t<S.TURNOS){if(t<90)hit(0,.5,.4,900);sim.g.forEach(p=>{if((d.res[p.id]||{}).rota){p.cae=d.res[p.id].cae;p.rota=1}})}}return t}
 /* dónde está cada uno ahora: los que siguen, los que se mueven y los que se caen */
 const ahora=()=>sim?sim.g:G.d.g;
 const Rya=()=>{const d=G.d;return d.t<S.TURNOS&&sim&&sim.rota?radio(d,d.t+1):radio(d,d.t)};
 function monta(l,n){
  const A=Fiesta.escena({cielo:0x8fc4dd,suelo:0x7a93a8,cerca:34,lejos:85,luz:S.R0(n)+4,ang:40}),{e,T}=A,C=Cosas3D,R0=S.R0(n),d=C.G3();A.llano(180,180,0x2f7fa6,0,-1.15,0,'revoco',.3);
  /* la bahía: témpanos, el público de siempre y las montañas */
  for(let i=0;i<20;i++){const a=i*2.4,r=R0+3.6+(i%5)*2.3,x=Math.cos(a)*r*1.35,z=Math.sin(a)*r-1;if(z>R0*.55)continue;const q=C.pz(d,C.tx('nieve',C.cil(1+(i%3)*.4,1.15+(i%3)*.4,.5,7+i%3)),0xf4f9fc,x,-1,z,.05);q.rotation.y=i;if(i%2){const h=[()=>C.muneco(),()=>C.abeto(1,1,i),()=>C.abeto(1,0,i),()=>C.roca(i,1)][(i>>1)%4]();h.position.set(x,-.78,z);h.scale.setScalar(.95);h.rotation.y=Math.atan2(-x,-z)*.4;d.add(h)}}
  for(let i=0;i<9;i++){const h=5+(i*37%5),m=C.pz(d,C.cono(5+(i%3)*1.4,h,7),0x7ba3bd,-34+i*8.5,h/2-1.4,-27-(i%3)*3,.05);m.rotation.y=i;const c=C.pz(d,C.cono((5+(i%3)*1.4)*.42,h*.42,7),0xffffff,-34+i*8.5,h*.79-1.36,-27-(i%3)*3,0);c.rotation.y=i;c.scale.set(1.04,1.03,1.04)}e.add(Escena3D.funde(d));
  /* la placa, de radio 1 para encogerla, con su corro pintado; y la raya de lo que se va a romper */
  const pl=new T.Group(),q=C.G3();C.pz(q,C.cil(1,.96,.55,48),0xbfe4f2,0,-.28,0,.006);C.pz(q,C.cil(.985,.985,.02,48),0xe6f6fb,0,.005,0,0);const f=Escena3D.funde(q);pl.add(f);e.add(pl);
  const aro=(c,g)=>{const m=new T.Mesh(new T.TorusGeometry(1,g,6,64),new T.MeshBasicMaterial({color:c}));m.rotation.x=Math.PI/2;m.position.y=.03;e.add(m);return m},raya=aro(0xe0402f,.008),cen=aro(0x7fbfd8,.02);cen.scale.setScalar(1.1);
  const trozos=Array.from({length:22},(_,i)=>{const o=Escena3D.pieza(new T.CylinderGeometry(.75,.7,.5,5),0xcdeaf5,.04);o.visible=false;o.w=i/22*Math.PI*2;e.add(o);return o}),got=Array.from({length:60},()=>{const m=new T.Mesh(C.bola(.13,6),new T.MeshBasicMaterial({color:0xeaf8ff}));m.visible=false;m.v=[0,0,0];e.add(m);return m});
  /* el turrón gordo */const tu=new T.Group(),tq=C.G3();C.pz(tq,C.caja(1.15,.42,.7),0xc98a4a,0,.3,0,.04);C.pz(tq,C.caja(.6,.46,.74),0xc8281c,0,.3,0,.03);C.pz(tq,C.caja(.3,.02,.5),0xffd94a,0,.545,0,0);for(let i=0;i<6;i++)C.pz(tq,C.bola(.08,7),0xf4dcae,i%2?.45:-.45,.5,-.22+(i>>1)*.22,.01);tu.add(Escena3D.funde(tq));e.add(tu);
  const gen=l.map((id,j)=>{const q=Fiesta.gente(id,.86),c=Fiesta.color(G.j[id].c),o=new T.Group(),fl=C.G3();/* su flotador, a rayas */for(let i=0;i<8;i++){const s=C.pz(fl,C.toro(.5,.17,Math.PI/4+.01,6),i%2?0xfffaf0:c,0,0,0,.03);s.rotation.set(Math.PI/2,0,i*Math.PI/4)}const F=Escena3D.funde(fl);F.position.y=.46;o.add(q.g,F);e.add(o);return{id,q:q.q,o,j,ag:0,k:1,cho:0}});
  return{...A,gen,pl,raya,cen,trozos,got,tu,R:R0,Rv:R0,ng:0,R0,tt:9}}
 const gotas=(m,x,z)=>{for(let i=0;i<14;i++){const g=m.got[m.ng++%m.got.length];g.visible=true;g.position.set(x,-1,z);g.v=[(Math.random()-.5)*4,3+Math.random()*4,(Math.random()-.5)*4]}};
 function tres(d){
  const D=G.d,l=Fiesta.quienes().filter(i=>D.g.some(p=>p.id===i)||D.cae[i]!==undefined),m=Fiesta.levanta('sumo'+D.n+Fiesta.firma(l),()=>monta(l,D.n));
  Fiesta.pon(d,ID,m,(t0,dt)=>{
   const D=G.d,t=mueve(),fin=G.fase==='reveal',L=ahora(),R=Rya();rotula();
   if(R<m.R-.01){/* se rompe el borde */m.tt=0;m.trozos.forEach((o,i)=>{o.visible=true;o.r=(m.R+R)/2;o.gi=Math.random()*3;o.scale.setScalar(Math.max(.5,(m.R-R)*.9))})}m.R=R;m.Rv+=(R-m.Rv)*Math.min(1,dt*(R<m.Rv?14:20));m.pl.scale.set(m.Rv,1,m.Rv);m.tt+=dt;m.trozos.forEach(o=>{if(!o.visible)return;const w=m.tt,r=o.r+w*1.5;o.position.set(Math.cos(o.w)*r,-.28-Math.min(.75,w*w*1.6)+Math.sin(t0*2+o.w*3)*.05,Math.sin(o.w)*r);o.rotation.set(Math.sin(w*2+o.gi)*.22,o.gi+w*.4,Math.cos(w*2)*.18);if(w>4)o.visible=false});
   const sig=D.t<S.TURNOS&&!fin&&!(sim&&sim.rota)?radio(D,D.t+1):0;m.raya.visible=!!sig;if(sig){m.raya.scale.set(sig,sig,1);m.raya.material.color.setHex(Math.sin(t0*6)>0?0xe0402f:0xff8a6a)}
   const tur=sim?sim.tu:D.tur;m.tu.visible=!!tur;if(tur){m.tu.position.set(tur[0],.04+Math.abs(Math.sin(t0*2.4))*.16,-tur[1]);m.tu.rotation.y=t0*.9}
   const pr=fin?Fiesta.primero(D)[0]:'';
   m.gen.forEach(g=>{const p=L.find(p=>p.id===g.id);if(!p){g.o.visible=false;return}
    const v=p.vx!==undefined&&t<90?Math.hypot(p.vx,p.vy):0,cae=p.cae&&t>=p.cae?Math.min(9,Math.min(t,90)>89?9:t-p.cae):0;let x=p.x,y=0,z=-p.y;if(cae){const e=Math.hypot(p.x,p.y)||1,u=Math.min(cae,.8);x+=(p.rota?p.x/e*.5:p.vx*.8+p.x/e)*u;z-=(p.rota?p.y/e*.5:p.vy*.8+p.y/e)*u;y=cae<.62?1.2*cae-4.6*cae*cae:-1.25+Math.sin(t0*3+g.j)*.06;if(!g.ag&&cae>.5&&cae<2){g.ag=1;gotas(m,x,z);hit(0,.4,.35,600)}if(cae>1.9&&!fin||fin){g.o.visible=false;return}}else g.ag=0;
    g.o.visible=true;const q=G.fase==='jugar'?Math.min(1,dt*8):1;if(!sim&&g.o.position.lengthSq()===0||q===1)g.o.position.set(x,y,z);else g.o.position.set(g.o.position.x+(x-g.o.position.x)*q,y,g.o.position.z+(z-g.o.position.z)*q);
    g.k+=(p.r/.62-g.k)*Math.min(1,dt*5);g.o.scale.setScalar(g.k);g.o.rotation.set(cae?0:Math.max(-.4,Math.min(.4,-(p.vy||0)*.045)),0,cae?Math.sin(cae*7)*.35:Math.max(-.4,Math.min(.4,-(p.vx||0)*.045)));if(v>1&&!cae)g.o.position.y+=Math.abs(Math.sin(t0*16+g.j))*.06;
    g.q.vive(t0+g.j,cae?'triste':pr===g.id?'salta':v>2?'anda':'quieto')});
   m.got.forEach(o=>{if(!o.visible)return;o.v[1]-=dt*11;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;if(o.position.y<-1.3)o.visible=false});
   const g=pr&&L.find(p=>p.id===pr),w=quieto()?0:Math.sin(t0*.22),ap=Math.max(1,1.6/m.cam.aspect),q=(G.fase==='jugar'?m.R0*.3+m.R*.75:m.R0*.2+m.R*.88)*ap;
   if(fin&&g&&!g.cae)Fiesta.acerca(m.cam,m,g.x+w*1.5,3.1*g.r/.62,-g.y+7.2*g.r/.62,g.x,1.25*g.r/.62,-g.y,dt*3);else Fiesta.acerca(m.cam,m,w*q*.35,q*1.02+1.2,q*1.5+1.6,0,.1,q*.04,dt*2.5)})}
 function plano(g,w,a){
  const D=G.d,t=mueve(),R=Rya(),k=Math.min(w,a)*.46/S.R0(D.n),X=x=>w/2+x*k,Y=y=>a/2-y*k;rotula();g.fillStyle='#2f7fa6';g.fillRect(0,0,w,a);g.beginPath();g.arc(w/2,a/2,R*k,0,7);g.fillStyle='#e6f6fb';g.fill();g.lineWidth=6;g.strokeStyle='#1b120c';g.stroke();
  if(D.t<S.TURNOS&&!(sim&&sim.rota)&&G.fase!=='reveal'){g.setLineDash([10,9]);g.beginPath();g.arc(w/2,a/2,radio(D,D.t+1)*k,0,7);g.lineWidth=3;g.strokeStyle='#e0402f';g.stroke();g.setLineDash([])}
  const tu=sim?sim.tu:D.tur;if(tu){g.fillStyle='#c98a4a';g.fillRect(X(tu[0])-k*.5,Y(tu[1])-k*.3,k,k*.6);g.lineWidth=3;g.strokeRect(X(tu[0])-k*.5,Y(tu[1])-k*.3,k,k*.6)}
  ahora().forEach(p=>{if(!G.j[p.id]||p.cae&&t>p.cae+.7)return;cara1(g,X(p.x),Y(p.y),p.r*k*(p.cae&&t>p.cae?.6:1),G.j[p.id])})}
 const cara1=(g,x,y,r,p,yo1)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=p.c;g.fill();g.lineWidth=yo1?5:3;g.strokeStyle=yo1?'#ffd94a':'#1b120c';g.stroke();if(yo1){g.beginPath();g.arc(x,y,r+3.5,0,7);g.lineWidth=2.5;g.strokeStyle='#1b120c';g.stroke()}g.fillStyle='#fff6dc';g.font=`800 ${r*1.05}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText([...p.n.replace(/^Equipo /,'')][0]||'',x,y+1)};
 /* al caer, se apaga su nombre */
 function rotula(){if(G.fase!=='suspense'||!sim)return;const t=Fiesta.reloj();sim.g.forEach(p=>{if(!p.cae||t<p.cae||p.dicho)return;p.dicho=1;const e=document.querySelector(`[data-su="${CSS.escape(p.id)}"]`);if(e){e.classList.add('ya','agua');e.lastElementChild.textContent='Al agua'}})}
 const cab1=()=>`<h2>${G.d.t===S.TURNOS?'Último turno':'Turno '+G.d.t}</h2>`,gente=(D,tx)=>{const l=[...enPie(D),...Object.keys(D.cae).sort((a,b)=>D.cae[b]-D.cae[a])].filter(i=>G.j[i]);return Fiesta.lista1(l,i=>`<div data-su="${esc(i)}" class="${D.cae[i]!==undefined?'agua':''}" style="--c:${G.j[i].c}"><b>${esc(G.j[i].n)}</b>${D.emp[i]?`<i class="gfo" title="Rivales al agua">${D.emp[i]}</i>`:''}<span>${D.cae[i]!==undefined?'Al agua':tx}</span></div>`)};
 function tele(){const D=G.d;return Fiesta.pantalla(ID,`${cab1()}${gente(D,'En pie')}${D.n>6?'':`<p class="gfg">${D.tur?'Quien coja el turrón gordo se hace enorme.':D.t<S.TURNOS?'Ojo: al acabar el turno se rompe el hielo por la raya roja.':'Si quedan varios, gana quien esté más cerca del centro.'}</p>`}`)}
 function fin(tap){const D=G.d;if(tap)return Fiesta.pantalla(ID,cab1()+gente(D,'En pie'));return Fiesta.pantalla(ID,Fiesta.final(D,i=>D.ord[i]>5e3?'En pie':'Turno '+Math.floor(D.ord[i]/100)))}

 /* ================= MÓVIL ================= */
 const mira={k:'',a:0,f:0};let de0=null,cuS=0;const memoria=()=>{if(mira.k!==E.k){mira.k=E.k;mira.a=0;mira.f=0}},soy=()=>E.d.g.find(p=>p.id===M.id);
 function dibuja(){
  const c=$('suc');if(!c||!E||E.juego!==ID)return;const W=c.clientWidth,A=c.clientHeight,x=Math.min(2,devicePixelRatio||1),D=E.d,yo1=soy();if(!W||!yo1)return;c.width=W*x;c.height=A*x;const g=c.getContext('2d');g.scale(x,x);g.lineCap=g.lineJoin='round';const R=radio(D,D.t),k=Math.min(W,A)*.485/R,X=v=>W/2+v*k,Y=v=>A/2-v*k;
  g.fillStyle='#2f7fa6';g.fillRect(0,0,W,A);g.beginPath();g.arc(W/2,A/2,R*k,0,7);g.fillStyle='#e6f6fb';g.fill();g.lineWidth=5;g.strokeStyle='#1b120c';g.stroke();g.beginPath();g.arc(W/2,A/2,k*.9,0,7);g.lineWidth=3;g.strokeStyle='#a9d6e6';g.stroke();
  if(D.t<S.TURNOS){const r=radio(D,D.t+1)*k;g.beginPath();g.arc(W/2,A/2,R*k-2,0,7);g.arc(W/2,A/2,r,0,7,true);g.fillStyle='#e0402f22';g.fill();g.setLineDash([8,8]);g.beginPath();g.arc(W/2,A/2,r,0,7);g.lineWidth=3;g.strokeStyle='#e0402f';g.stroke();g.setLineDash([])}
  if(D.tur){const[a,b]=D.tur;g.fillStyle='#c98a4a';g.lineWidth=3;g.strokeStyle='#1b120c';g.beginPath();g.rect(X(a)-k*.5,Y(b)-k*.32,k,k*.64);g.fill();g.stroke();g.fillStyle='#c8281c';g.fillRect(X(a)-k*.2,Y(b)-k*.3,k*.4,k*.6)}
  if(mira.f){/* hasta dónde llegaría si no hubiera nadie */const l=Math.max(.9,(mira.f*S.VM)**2/(2*S.FR)*.98),a=X(yo1.x),b=Y(yo1.y),u=Math.min(l*k,Math.hypot(W,A)),p=a+Math.sin(mira.a)*u,q=b-Math.cos(mira.a)*u;g.beginPath();g.moveTo(a,b);g.lineTo(p,q);g.lineWidth=11;g.strokeStyle='#1b120c';g.stroke();g.lineWidth=6;g.strokeStyle='#ffd94a';g.stroke();g.save();g.translate(p,q);g.rotate(mira.a);g.beginPath();g.moveTo(0,-13);g.lineTo(11,8);g.lineTo(-11,8);g.closePath();g.fillStyle='#ffd94a';g.fill();g.lineWidth=3.5;g.strokeStyle='#1b120c';g.stroke();g.restore()}
  D.g.forEach(p=>{const j=E.js.find(j=>j.id===p.id);if(j)cara1(g,X(p.x),Y(p.y),p.r*k,j,p===yo1)});const b=$('sub');if(b)b.disabled=!mira.f;const n=$('sun');if(n)n.textContent=mira.f?'Fuerza: '+Math.round(mira.f*100)+' %':Meneo.va()?'Inclina el móvil hacia donde quieras salir':'Arrastra hacia atrás para apuntar, como un tirachinas'}
 /* la bandeja: hacia dónde se inclina el móvil y cuánto */
 function inclina(x,y){memoria();const l=Math.hypot(x,y);mira.a=l>.02?Math.atan2(x,y):mira.a;mira.f=l<.07?0:Math.min(1,(l-.05)/.45);if(!cuS)cuS=requestAnimationFrame(()=>{cuS=0;dibuja()})}
 function movil(p){
  const D=E.d;if(!soy())return[espera(D.cae[M.id]!==undefined?'¡Al agua!':'Mira la tele','A ver quién aguanta.',8),'suF'+E.k];if(env||p.ok)return[espera('¡Preparados!','Mira la tele: salís todos a la vez.'+(pend?'</p><p class="yendo">Enviando…':''),7),'suZ'+!!pend+E.k];memoria();Meneo.empieza();setTimeout(dibuja,0);
  return[`<div class="gfx"><p class="gfv"><b>${D.t===S.TURNOS?'Último turno':'Turno '+D.t}</b> · quedáis ${D.g.length}</p><canvas id="suc" role="img" aria-label="La placa de hielo, desde arriba. Arrastra para apuntar"></canvas><p class="note" id="sun" role="status"></p><div class="gfa${Meneo.va()?' mn1':''}">${Meneo.va()?'':'<button class="btn" data-m="sumoa" data-v="-1" aria-label="Girar a la izquierda">◀</button>'}<button class="btn big red" id="sub" data-m="sumo">¡A por ellos!</button>${Meneo.va()?'':'<button class="btn" data-m="sumoa" data-v="1" aria-label="Girar a la derecha">▶</button>'}</div>${Meneo.va()?'<div class="mn2"><button class="btn ghost" data-m="meneoc">Así es plano</button><button class="btn ghost" data-m="sumoq">No moverme</button></div>':'<button class="btn ghost" data-m="sumoq">Quedarme quieto</button>'}</div>`,'suJ'+E.k+Meneo.n()]}
 document.addEventListener('pointerdown',e=>{if(e.target.id!=='suc'||e.isPrimary===false)return;e.preventDefault();de0=[e.clientX,e.clientY];try{e.target.setPointerCapture(e.pointerId)}catch(x){}});
 document.addEventListener('pointermove',e=>{if(!de0||e.target.id!=='suc'||Meneo.va())return;const x=de0[0]-e.clientX,y=e.clientY-de0[1],l=Math.hypot(x,y);if(l<12)return;mira.a=Math.atan2(x,y);const v=Math.max(.05,Math.min(1,(l-8)/Math.min(150,innerHeight*.24)));if(Math.floor(v*10)!==Math.floor(mira.f*10))vibra(6);mira.f=v;dibuja()});
 ['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{de0=null}));addEventListener('resize',()=>dibuja());
 Object.assign(ACM,{sumoa:b=>{memoria();if(!mira.f){const p=soy();mira.f=.5;mira.a=Math.atan2(-p.x,-p.y)}mira.a+=(+b.dataset.v)*Math.PI/36;mira.a=Math.atan2(Math.sin(mira.a),Math.cos(mira.a));dibuja()},sumo:()=>{if(!mira.f||env||yo().ok)return;manda({a:+mira.a.toFixed(4),f:+mira.f.toFixed(3)});vibra([30,20,70])},sumoq:()=>{if(env||yo().ok)return;manda({a:0,f:0})}});
 const pie=()=>{const i=(yo()||{}).id,n=(E.d.emf||{})[i];return n?`<p>${E.uno?'Tirasteis':'Tiraste'} al agua a ${n===1?'un rival':n+' rivales'}.</p>`:''};

 const PASOS=['Estáis todos en una placa de hielo, cada uno con su flotador. Quien se cae al agua queda fuera.','En el móvil, arrastrad hacia atrás para apuntar y dar fuerza, o inclinadlo como una bandeja. Salís todos disparados a la vez.','Al acabar cada turno se rompe el borde, por la raya roja. Quien coja el turrón gordo se hace enorme.'];
 JUEGOS.push({id:ID,min:2,seg:20,mas:8,grupo:'movil',moviles:'equipo',rondas:[2,1],isla:'todos',musica:'rapido',que:'Empujones en una placa de hielo que se rompe',tono:['rapido','risa'],name:'El sumo en el hielo',wl:['El sumo','en el hielo'],color:'#1f6f8f',
  pasos:[...PASOS,'Más turrones cuanto más aguantéis. Cada rival que tires al agua da 1 más, hasta 2.'],eqp:[...PASOS,'Cobra el último equipo en pie: 5 turrones. Cada rival al agua da 1 más, hasta 2.']});
 JUEGOS.at(-1).mando={recalcula:'cerrar'};CON_SUSPENSE.push(ID);
 DIB.sumo=()=>dibu('<ellipse cx="100" cy="150" rx="88" ry="32" fill="#bfe4f2" stroke-width="6"/><g stroke-width="6"><circle cx="62" cy="66" r="26" fill="#f2c9a0"/><circle cx="138" cy="66" r="26" fill="#f2c9a0"/><ellipse cx="60" cy="118" rx="42" ry="28" fill="#c8281c"/><ellipse cx="140" cy="118" rx="42" ry="28" fill="#1f6f78"/><path d="M44 96q-6 24 0 46M76 94q6 24 0 48M124 94q-6 24 0 48M156 96q6 24 0 46" stroke="#fffaf0" stroke-width="9"/></g><path d="M100 60V36M86 66 72 40M114 66l14-26" stroke="#f0b428" stroke-width="8"/>');
 const J={inclina,plantea,recibe,cierra,sigue,suelta,tele,fin,movil,pie,tres,plano,mira,dibuja,acaba};Fiesta.reg(ID,J);return J
})();
