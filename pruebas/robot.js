/* Un jugador que toca los botones del móvil real. Si la pantalla cambia y no encuentra cómo contestar,
   lo anota como aviso y contesta por detrás para que la partida siga. */
const lee=(m,c)=>{try{return m.contentWindow.eval(c)}catch(e){return undefined}};
const uno=a=>a[Math.floor(Math.random()*a.length)];
/* ¡Visto y no visto! con el dedo: el gesto de cada prueba, hecho dentro del móvil con sus propios relojes (frotar, deslizar, girar la rueda, la bandeja…) */
const MICRO=`window.__mh=window.__mh||(id=>{const z=document.getElementById('mcz');if(!z)return;const r=z.getBoundingClientRect(),W=r.width,cx=r.left+W/2,cy=r.top+r.height/2,P=Micro.ahora().p,ahora=Compas.movil(),
 ev=(q,x,y,n=1)=>z.dispatchEvent(new PointerEvent(q==='d'?'pointerdown':q==='m'?'pointermove':'pointerup',{bubbles:true,cancelable:true,button:0,isPrimary:n===1,pointerId:n,clientX:cx+x*W,clientY:cy+y*W})),at=(t,f)=>setTimeout(f,Math.max(0,t));
 if(id==='agita'||id==='cava'){const n=id==='cava'?40:26;at(0,()=>ev('d',-.2,0));for(let i=0;i<n;i++)at(20+i*30,()=>ev('m',i%2?.2:-.2,0));at(40+n*30,()=>ev('u',0,0));if(id==='cava'){at(120+n*30,()=>ev('d',0,0));at(1500+n*30,()=>ev('u',0,0))}}
 else if(id==='sopa'){ev('d',0,.1);at(P.c-ahora+200,()=>ev('u',0,.1))}
 else if(id==='tortilla')[0,250].forEach(t=>{at(t,()=>ev('d',0,.3));at(t+60,()=>ev('m',0,.1));at(t+120,()=>ev('u',0,.05))});
 else if(id==='bocaabajo'){ev('d',-.2,0,1);ev('d',.2,0,2);at(900,()=>{ev('u',.2,0,2);ev('u',-.2,0,1)})}
 else if(id==='salero')for(let i=0;i<7;i++){at(i*90,()=>ev('d',0,0));at(i*90+40,()=>ev('u',0,0))}
 else if(id==='telefono'){ev('d',-.32,0);at(60,()=>ev('m',-.1,0));at(120,()=>ev('m',.25,0));at(160,()=>ev('u',.25,0))}
 else if(id==='foto'){ev('d',0,-.3);at(60,()=>ev('m',0,-.05));at(120,()=>ev('m',0,.25));at(160,()=>ev('u',0,.25))}
 else if(id==='caja'){ev('d',.3,0);for(let k=1;k<=12;k++){const a=k/12*Math.PI*.6;at(k*40,()=>ev('m',.3*Math.cos(a),.3*Math.sin(a)))}for(let k=11;k>=0;k--){const a=k/12*Math.PI*.6;at(520+(11-k)*40,()=>ev('m',.3*Math.cos(a),.3*Math.sin(a)))}at(1050,()=>ev('u',.3,0))}
 else if(id==='bandeja'){ev('d',0,0);const f=()=>{const s=Micro.yoM.st,t=Compas.movil();if(!s||s.mal||s.lt===undefined||t>=P.c){ev('u',0,0);return}const w=t>=s.v0?(t<s.tc||t>=s.td?1:-1)*s.w/(MicroMotor.U.BANDEJA*9.8/4):0,ob=Math.max(-.45,Math.min(.45,-(.9*s.x+.55*s.v)-w));ev('m',ob/.45*MicroMotor.U.DEDO_BANDEJA,0);setTimeout(f,40)};f()}
 else if(id==='martillo')P.b.forEach(b=>{at(b-ahora+(Math.random()*80-40),()=>ev('d',0,0));at(b-ahora+60,()=>ev('u',0,0))});
 else if(id==='mosca'){at(P.tl-ahora+200+Math.random()*300,()=>ev('d',0,0));at(P.tl-ahora+600,()=>ev('u',0,0))}})`;
class Robot{
 constructor(sala,nombre,marco){Object.assign(this,{sala,nombre,marco,clave:'',t0:0,espera:0,intentos:0,quieto:false,familia:sala.robots.length%2===0,respuestas:0,avisos:new Set()})}
 get E(){return lee(this.marco,'E')}
 get M(){return lee(this.marco,'M')}
 get yo(){const E=this.E,M=this.M;return E&&M&&E.js.find(p=>p.id===M.id)}
 q(s){try{return this.marco.contentDocument.querySelector(s)}catch(e){return null}}
 toca(s){const b=typeof s==='string'?this.q(s):s;if(!b||b.disabled)return false;b.click();return true}
 pon(s,v){const i=this.q(s);if(!i)return false;i.value=v;i.dispatchEvent(new i.ownerDocument.defaultView.Event('input',{bubbles:true}));return true}
 mueve(){
  if(this.quieto)return;const M=this.M;if(!M)return;
  /* la mitad entra tocando un personaje de la familia; la otra, solo con su nombre */
  if(!M.dentro){const E=this.E;if(!E)return;
   if(!M.quien){
    this.toca(this.familia?`[data-m=quien][data-id="@${this.sala.robots.indexOf(this)+1}"]`:'[data-m=quien][data-id=otro]');return}
   if(this.pon('#nom',this.nombre))this.toca('#pnom button');return}
  const E=this.E,yo=this.yo;if(!E||!yo)return;
  if(M.jt&&!this.sala.pausada&&this.toca('[data-m=qva][data-a=solo]'))return;/* sale sola «¿En qué equipo vas?» */
  if(E.uno&&this.equipo(E))return;
  const ahora=Date.now(),clave=E.fase+E.k+E.juego+E.ronda;
  if(clave!==this.clave){this.clave=clave;this.t0=ahora;this.espera=100+Math.random()*400;this.intentos=0;return}
  if(ahora-this.t0<this.espera)return;
  const otra=ms=>{this.t0=ahora;this.espera=ms;this.intentos++};
  /* El impostor: mirar lo suyo, dar la pista cuando toca y, si le pillan, escribir la palabra */
  if(E.fase==='jugar'&&E.juego==='bicho'&&!yo.ok){
   if(E.d.sub==='mira'){this.toca('[data-m=imok]')||this.toca('[data-m=ver]');return otra(500)}
   if(E.d.sub==='pistas'){if(this.q('[data-m=imya]'))this.toca('[data-m=imya]');return otra(350)}
   if(E.d.sub==='ultima'){if(this.pon('#txt',this.adivina||'nada'))this.toca('[data-m=impostor]');return otra(2000)}}
  if(E.fase==='jugar'&&E.juego==='bicho'&&E.d.sub!=='debate')return;
  if(E.juego==='trola'&&(E.fase==='jugar'||E.fase==='votar'&&(E.d.prota===M.id||E.d.paso==='abre'))){/* quien cuenta ve su papel, elige tema y va pasando; los demás escuchan */
   if(E.d.prota===M.id&&(this.toca('[data-m=trve]')||!this.q('[data-m=trte][aria-pressed=true]')&&this.toca('[data-m=trte]')||this.toca('[data-m=trsi]')))this.respuestas++;return otra(600)}
  if(E.fase==='isla'){if(E.isla.paso==='orden'&&this.toca(uno(['[data-a=p0]','[data-a=p1]'])))return otra(700);if(E.isla.paso==='turno'&&this.toca(uno(['[data-a=usa]','[data-a=b0]'])))return otra(700);/* tira, contesta y, si lleva el mando, sigue */
   if(this.q('#iscif')){this.pon('#iscif',Math.floor(Math.random()*300));this.toca('[data-a=cifra]')}else if(!this.toca(uno(this.q('[data-a=a0]')?['[data-a=a0]','[data-a=a1]']:this.q('[data-a=el0]')?['[data-a=el0]','[data-a=el1]']:this.q('[data-a=roba]')?['[data-a=roba]','[data-a=avanza]']:['[data-a=op0]','[data-a=op1]','[data-a=op2]','[data-a=op3]']))&&!this.toca('[data-a=tira]')&&E.cap===M.id&&['mapa','orden'].includes(E.isla.paso)&&this.sala.puedeSeguir(E,this))this.toca('[data-m=sig]');return otra(700)}
  if(E.juego==='encuesta'&&(E.fase==='jugar'||E.fase==='votar')){/* contesta, adivina en su turno (a veces acierta) y roba */
   if(yo.ok||!this.q('[data-m=encuesta]'))return;const n=E.fase==='jugar'?(E.d.qs||[]).length:0,x=this.dice||(this.sala.G.enc.pan?uno([...this.sala.G.enc.pan.P.map(o=>o.tx),'zapatero','cocodrilo azul','tornillo']):'pan');
   if(n)for(let i=0;i<n;i++)this.pon('#r'+i,uno(['Pan','los turrones','agua','Sol','perros','playa','una tele']));else this.pon('#txt',x);
   if(this.toca('[data-m=encuesta]'))this.respuestas++;return otra(1500)}
  if(E.juego==='pesa'&&E.fase==='jugar'&&E.d.paso==='ver')return;
  if(E.juego==='subasta'&&!E.susp&&['jugar','votar','juicio'].includes(E.fase))return this.subasta(E,M,yo,otra);
  if(E.juego==='rosco'&&!E.d.tipo&&!E.susp&&['jugar','juicio'].includes(E.fase))return this.rosco(E,M,yo,otra);
  if(E.juego==='letras'&&E.fase==='jugar')return this.letras(E,M,otra);
  if(E.fase==='juicio'&&E.d.vt){/* sin árbitro: se vota */
   if(this.q('[data-m=vtotra],[data-m=vtuno][aria-pressed=true]'))return otra(900);const b=[...this.marco.contentDocument.querySelectorAll('[data-m=vtuno],[data-m=vtmas]')].filter(b=>!b.disabled);if(b.length&&(!this.intentos||!this.q('[data-m=vtlisto]')))this.toca(uno(b));else this.toca('[data-m=vtlisto]');return otra(700)}
  if(E.sa&&/^c_/.test(E.juego)&&E.fase==='jugar'&&E.cap!==M.id&&Math.random()<.25&&this.q('[data-m=crsig]')){this.toca('[data-m=crsig]');return otra(1200)}
  if(/^c_/.test(E.juego)&&['jugar','juicio'].includes(E.fase)){/* en persona: solo toca algo quien lleva el mando */
   if(E.cap!==M.id||!this.sala.puedeSeguir(E,this))return;const b=[...this.marco.contentDocument.querySelectorAll(E.fase==='juicio'?'[data-m=cara]':'[data-m=sig]')].filter(b=>!b.disabled);if(b.length)this.toca(uno(b));return otra(500)}
  if(E.fase==='jugar'&&(E.juego==='pulsador'||E.juego==='rosco'&&E.d.tipo)){/* pulsa cuando suena; quien administra dice si vale, casi siempre que sí */
   if(this.q('[data-m=puel]')){this.toca(uno([...this.marco.contentDocument.querySelectorAll('[data-m=puel]')]));return otra(900)}
   if(this.q('[data-m=pusi]')){if(E.cap===M.id)this.toca(Math.random()<.7?'[data-m=pusi]':'[data-m=puno]');return otra(900)}
   const b=E.d.paso==='suena'&&this.q('[data-pul].on');if(!b||(E.d.no||[]).includes(M.id))return otra(200);
   b.dispatchEvent(new b.ownerDocument.defaultView.PointerEvent('pointerdown',{bubbles:true,cancelable:true,isPrimary:true}));this.respuestas++;return otra(1500+Math.random()*1500)}
  if(E.fase==='jugar'&&E.juego==='bomba'){/* solo el móvil que hace de bomba: enciende y, al explotar, toca una cara */
   if(E.d.lleva!==M.id)return;lee(this.marco,'Mecha.dura=()=>2500+Math.random()*2500;0');
   if(this.q('[data-m=bbarde]')){this.toca('[data-m=bbarde]');this.respuestas++;return otra(1200)}
   if(this.q('[data-m=bbquien]'))this.toca(uno([...this.marco.contentDocument.querySelectorAll('[data-m=bbquien]')]));return otra(1100)}
  if(E.fase==='jugar'&&E.juego==='crono'){/* empieza y para donde le parece: a veces se pasa */
   if(yo.ok)return;const dedo=q=>{const b=this.q(q);if(b)b.dispatchEvent(new b.ownerDocument.defaultView.PointerEvent('pointerdown',{bubbles:true,cancelable:true,isPrimary:true}));return !!b};
   if(this.q('[data-crono=ya]')){dedo('[data-crono=ya]');this.respuestas++;return otra(this.sala.op.prisa?900+Math.random()*1500:E.d.obj*10-1800+Math.random()*2400)}
   dedo('[data-crono=para]');return otra(1500)}
  if(E.fase==='jugar'&&E.juego==='padel'){/* da el raquetazo a su hora, más o menos, por el camino de verdad; una de cada ocho se le va */
   if(!this.brazo){this.brazo=1;/* y mueve el móvil sin parar, como uno de verdad: la postura va por el hilo directo */lee(this.marco,"setInterval(()=>{const a=performance.now()/1000;if(typeof Padel!=='undefined'&&typeof E!=='undefined'&&E&&E.juego==='padel')Padel.postura({s:{l:[[performance.now(),0,0,0,90*Math.sin(a*4)]],up:[.2*Math.sin(a*2),.5+.4*Math.sin(a*3),.8]}})},16)")}
   const x=lee(this.marco,"(()=>{const d=E.d,q=Padel.quien(d,M.id),b=d.bo;if(E.pau)return 0;if(d.f==='lista')return d.ca[M.id]?0:'l'+Math.floor(Compas.movil()/3000);if(!q)return 0;const s=d.f==='saque'&&d.sq[0]===q[0]&&d.sq[1]===q[1]&&Compas.movil()>d.t0+800;if(s)return's'+d.np;return d.f==='bola'&&b.id===M.id&&Compas.movil()>b.tb-60?'b'+b.n:0})()");if(!x||x===this.dada)return;this.dada=x;
   if(x[0]!=='b'||Math.random()>.12){lee(this.marco,`Padel.menea({f:${280+Math.floor(Math.random()*560)},hace:${Math.floor(Math.random()*160)-60}})`);this.respuestas++}return}
  if(E.fase==='jugar'&&E.juego==='pesca'){/* pesca con el dedo: mantiene y suelta para lanzar, toca al picar y recoge según tire el pez; a veces se equivoca */
   const z=this.q('#psz.tq');if(!z||yo.ok)return otra(300);const f=lee(this.marco,"(e=>e?e.f+(e.f==='lucha'&&e.ri%2||e.f==='glucha'&&PescaMotor.gTira(PescaMotor.gigante(E.d.s),e.n)?'t':''):'')(Pesca.yoP.e)"),W=z.ownerDocument.defaultView,d=t=>{z.dispatchEvent(new W.PointerEvent(t,{bubbles:true,cancelable:true,button:0,isPrimary:true,pointerId:1}));this.dedo=t==='pointerdown'};
   if(f==='lanza'){if(!this.dedo){d('pointerdown');return otra(300+Math.random()*900)}d('pointerup');this.respuestas++;return otra(400)}
   if(f==='pica'||f==='gespera'&&Math.random()<.25){if(!this.dedo)d('pointerdown');return otra(150)}
   if(f==='lucha'||f==='glucha'){if(this.dedo&&Math.random()<.12)d('pointerup');else if(!this.dedo)d('pointerdown');return otra(200)}
   if(this.dedo)d('pointerup');return otra(220)}
  if(E.fase==='jugar'&&E.juego==='micro'){/* en cada prueba hace su gesto con el dedo; una de cada siete se despista */
   if(!this.q('#mcz.tq')||yo.ok)return otra(300);const a=lee(this.marco,"(x=>x&&x.p&&(x.q==='orden'||x.q==='prueba')&&x.t>=x.p.a+120&&x.i===x.p.i?x.p.i+':'+x.p.id:'')(Micro.ahora())");
   if(!a||a===this.mc)return otra(120);this.mc=a;if(Math.random()<1/7)return otra(300);lee(this.marco,MICRO+";__mh('"+a.split(':')[1]+"')");this.respuestas++;return otra(300)}
  if(E.fase==='jugar'&&E.juego==='sumo'){/* pisa con los botones de verdad: casi siempre alterna, y a veces repite para girar */
   const n=this.pies=(this.pies||0)+1,b=this.q(`[data-sup="${Math.random()<.25?1:n%2}"]`);if(b){b.dispatchEvent(new b.ownerDocument.defaultView.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:1+n%2,isPrimary:!(n%2)}));this.respuestas++}return otra(120)}
  if(E.fase==='jugar'&&E.juego==='helados'){/* inclina el cucurucho al contrario de como se vence */
   const c=this.q('#hec');if(!c)return;const q=lee(this.marco,"(()=>{const y=Helados.yoH,s=y.s;return s?Math.max(-1,Math.min(1,-(2.2*s.a+1.5*s.va)))-y.mano:0})()")||0,V=c.ownerDocument.defaultView,r=c.getBoundingClientRect(),x=r.left+r.width/2,o=(t,x)=>c.dispatchEvent(new V.PointerEvent(t,{bubbles:true,cancelable:true,isPrimary:true,pointerId:1,clientX:x,clientY:r.top+90}));
   o('pointerdown',x);o('pointermove',x+q*c.clientWidth*.36);o('pointerup',x);this.respuestas++;return otra(110)}
  if(E.fase==='jugar'&&E.juego==='fantasmas'){/* juega por dentro, como la mano: apunta adonde pita, aprieta al tenerlo, lo trae a la tele y tira al revés */
   if(!lee(this.marco,'!!window.faBot'))lee(this.marco,"(()=>{const F=FantasmasMotor,st={y:0,p:0,ey:0,ep:0,te:0},e=4+Math.random()*6;window.faBot=(s,g)=>{if(s.t>st.te){st.te=s.t+.6;st.ey=(Math.random()-.5)*2*e;st.ep=(Math.random()-.5)*e}let ty=0,tp=0,b=false;const tr=v=>[s.ry-v[0]*F.TIRA*1.15,s.rp-v[1]*F.TIRA*1.15];if(s.f==='busca'||s.f==='co'&&s.cf==='busca'){ty=s.gy+st.ey;tp=s.gp+st.ep;b=F.lejos(st.y,st.p,ty,tp)<5}else if(s.f==='lleva')b=true;else if(s.f==='parte'){[ty,tp]=F.copia(s,g.f[s.i][4]);b=true}else if(s.f==='lucha'){[ty,tp]=tr(F.tira(s,g));b=true}else if(s.f==='co'){const C=F.comun(g,s.t);if(C){[ty,tp]=tr(F.tiraCo(g,C,s.t));b=true}}const l=Math.hypot(ty-st.y,tp-st.p),m=Math.min(l,100*F.DT);if(l>1e-6){st.y+=(ty-st.y)/l*m;st.p+=(tp-st.p)/l*m}return{y:st.y,p:st.p,b}}})()");
   this.respuestas++;return otra(1500)}
  if(E.fase==='jugar'&&E.juego==='quieto'){/* espera al cuñado y pulsa; de vez en cuando pica */
   if(yo.ok)return;const e=this.q('.qtb .qte'),s=e&&e.dataset.s;if(e&&s!=='cuenta'&&(s==='cunado'||s&&Math.random()<.03)){const b=this.q('[data-quieto]');b.dispatchEvent(new b.ownerDocument.defaultView.PointerEvent('pointerdown',{bubbles:true,cancelable:true,isPrimary:true}));this.respuestas++}return otra(180+Math.random()*250)}
  if(E.fase==='jugar'&&E.juego==='duelo'){/* sin sensores: apoya el dedo en la cartuchera y, al «¡YA!», desliza hacia arriba; a veces se adelanta */
   if(yo.ok)return;const z=this.q('#dlz.toca');if(!z)return otra(200);const s=z.dataset.s,W=this.marco.contentWindow,ev=(t,y)=>{const r=z.getBoundingClientRect();z.dispatchEvent(new W.PointerEvent(t,{bubbles:true,cancelable:true,button:0,pointerId:5,isPrimary:true,clientX:r.left+r.width/2,clientY:r.top+r.height*y}))};
   if(s==='enfunda'){ev('pointerdown',.85);return otra(150)}if(s==='ya'||s==='quieto'&&Math.random()<.02){ev('pointermove',.5);ev('pointermove',.2);this.respuestas++;return otra(400)}return otra(60)}
  if(E.fase==='jugar'&&E.juego==='ninja'){/* sin sensores: desliza el dedo cuando toca cortar, de lado o de arriba abajo; a veces corta la bota */
   if(yo.ok)return;const z=this.q('#njz.toca');if(!z)return otra(200);const s=z.dataset.s;if(s==='corta'||s==='gig'||s==='mala'&&Math.random()<.1){const W=this.marco.contentWindow,r=z.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,d=Math.random()<.5,o=(t,a,b)=>z.dispatchEvent(new W.PointerEvent(t,{bubbles:true,cancelable:true,button:0,pointerId:6,isPrimary:true,clientX:a,clientY:b}));o('pointerdown',x,y);o('pointermove',d?x+80:x,d?y:y+80);o('pointerup',d?x+80:x,d?y:y+80);this.respuestas++;return otra(s==='gig'?180:450)}return otra(60)}
  if(E.fase==='jugar'&&E.juego==='suena'){/* prueba el sonido (si el navegador no lo deja sin un toque de verdad, se finge); cuando suena, a veces coge su móvil tocando la pantalla y dice que es alguien al azar */
   const st=lee(this.marco,'Suena.estado()'),W=this.marco.contentWindow,b=q=>{const x=this.q(q);if(x){const o={bubbles:true,cancelable:true,button:0,pointerId:9,isPrimary:true};x.dispatchEvent(new W.PointerEvent('pointerdown',o));x.dispatchEvent(new W.PointerEvent('pointerup',o));x.click()}return !!x};
   if(st==='son'){if(lee(this.marco,"typeof ac!=='undefined'&&ac&&ac.state!=='running'")&&this.q('[data-su=si]'))lee(this.marco,"Object.defineProperty(ac,'state',{get:()=>'running'})");if(!b('[data-su=si]'))b('[data-su=prueba]');return otra(500)}
   if(st==='suena'&&Math.random()<.2){const z=this.q('#suz');z.dispatchEvent(new W.PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0,pointerId:9,isPrimary:true}));return otra(700)}
   if(st==='quien'){const l=[...this.marco.contentDocument.querySelectorAll('[data-suq]:not([disabled])')];if(l.length&&Math.random()<.9){const x=uno(l);b('[data-suq="'+x.dataset.suq+'"]');this.respuestas++}return otra(800)}
   return otra(300)}
  if(E.juego==='cuela'&&E.fase==='jugar'&&E.d.esc&&!E.d.esc.includes(M.id))return;
  if(E.fase==='jugar'&&E.juego!=='bicho'||E.fase==='votar'){
   if(yo.ok||E.juego==='busca'&&!(E.d.sale||[]).includes(M.id))return;if(E.juego==='vasos'&&lee(this.marco,'Compas.movil()<E.d.fin'))return otra(500);const v=this.contesta(E,M);
   if(!this.intentos&&!v)this.avisos.add('no encuentra cómo contestar en '+E.juego);
   if(this.intentos>1&&!v)lee(this.marco,`manda(${JSON.stringify(this.valor(E,M))})`);
   this.respuestas++;return otra(3500)}
  if(E.fase==='juicio'&&E.d.juez===M.id){if(!this.intentos)this.toca(uno([...this.marco.contentDocument.querySelectorAll('[data-m=juez],[data-m=tacha]')].filter(b=>!b.disabled)));else this.toca('[data-m=listo]');return otra(this.intentos?3000:700)}
  if(E.cap!==M.id||!this.sala.puedeSeguir(E,this))return;
  if(E.fase==='juicio'&&ahora-this.t0<8000)return;
  if(E.fase==='gira'||this.sala.op.lupa&&['reveal','tabla'].includes(E.fase)&&ahora-this.t0<5000)return;/* como una persona: deja leer */
  if(this.sala.op.prueba&&E.prueba===2&&this.toca('[data-m=prueba][data-a=va]'))return otra(3000);/* antes de cada juego, una ronda de prueba */
  if(!this.toca('[data-m=sig]')&&this.intentos===2)this.avisos.add('sin botón de seguir en '+E.fase);
  otra(3000)}
 /* en equipos: elige representante y destapa la palabra */
 equipo(E){
  const t=Date.now();if(t<(this.te||0))return true;const w=ms=>{this.te=t+ms;return true};
  if(E.fase==='elegir'&&this.q('[data-m=repre]')){this.toca(uno([...this.marco.contentDocument.querySelectorAll('[data-m=repre]')].filter(b=>!b.disabled)));return w(400)}
  if(this.q('[data-m=ver]')){this.toca('[data-m=ver]');return w(400)}
  return E.fase==='elegir'}
 /* el rosco: apuesta y, si es el juez, marca. Con sala.mudo no hace nada por su cuenta. Solo pasa de letra una vez */
 rosco(E,M,yo,otra){
  if(this.sala.mudo)return otra(300);const d=E.d;
  if(E.fase==='jugar'){if(!yo.ok&&this.q('[data-m=vota]'))this.toca(`[data-m=vota][data-id="${Math.random()<.5?0:1}"]`);return otra(500)}
  if(d.juez!==M.id)return otra(200);
  if(d.est==='listos')this.toca('[data-m=roya]');
  else if(d.est==='fin')this.toca('[data-m=ropaga]');
  else if(d.est==='va'){const x=Math.random();this.toca(x<.12&&d.b[d.tu].r[d.i]==='.'?'[data-m=ropasa]':x<.25?'[data-m=rono]':'[data-m=rosi]')}
  otra(700)}
 /* la subasta: puja o se planta, apuesta y, si es el juez, lleva la cuenta. Con sala.mudo no hace nada por su cuenta */
 subasta(E,M,yo,otra){
  const m=this.sala.mudo,R=Math.random,t=s=>{if(!this.toca(s)&&this.intentos===2&&!this.quieto)this.avisos.add('no encuentra '+s)};
  if(E.fase==='jugar'){if(m||yo.ok)return;if(E.d.pu.length&&R()<.45)t('[data-m=sbpaso]');else{for(let i=0;i<Math.floor(R()*3);i++)this.toca('[data-m=sbsube]');this.toca('[data-m=sbpuja]')}return otra(500+R()*500)}
  if(E.fase==='votar'){if(m&&m!=='apuestas'||yo.ok)return;t('[data-m=vota][data-id='+uno(['si','no'])+']');return otra(1500)}
  if(m||E.d.juez!==M.id)return;const e=E.d.est;
  if(e==='listos'){this.falla=R()<.35;t('[data-m=sbya]');return otra(400)}
  if(e==='fin'){t('[data-m=sbpaga]');return otra(500)}
  if(this.falla)t(E.d.rt.t==='c'?'[data-m=sbpara]':'[data-m=sbno]');else if(E.d.rt.t==='c')t('[data-m=sbmas]');else if(E.d.rt.t==='v')t('[data-m=sbsi]');else t('[data-m=sbno]');
  return otra(150)}
 /* el panel de letras: gira, pide y, enseguida, resuelve: la solución la mira en la tele */
 letras(E,M,otra){
  if(this.sala.mudo)return;const R=Math.random,d=E.d,q=d.paso[0],l=s=>[...this.marco.contentDocument.querySelectorAll(s)].filter(b=>!b.disabled),alguna=s=>{const b=l(s);return b.length&&this.toca(uno(b))};
  if(q==='c'){if(R()<.2)this.toca('[data-m=ltpulsa]')}else if(q==='v'){if(d.jz===M.id)this.toca(R()<.7?'[data-m=ltsi]':'[data-m=ltno]')}else if(q==='j')this.toca('[data-m=ltsi]');
  else if(d.tu===M.id){
   if(q==='a'){if(R()<.35||!(this.toca('[data-m=ltgira]')))this.toca('[data-m=ltsolve]')}
   else if(q==='l')alguna('[data-m=ltletra]');
   else if(q==='r'&&this.pon('#txt',R()<.75?(lee(this.sala.tele,'G.let.f')||'').toLowerCase():'ni idea'))this.toca('[data-m=ltdice]')}
  return otra(700+R()*500)}
 /* garabatos con el dedo: un óvalo, dos ojos y un par de rayas */
 dibuja(sin){
  const s=this.q('#dbl');if(!s)return false;s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect(),w=s.ownerDocument.defaultView,R=Math.random;
  const traza=l=>{const ev=(t,[x,y])=>s.dispatchEvent(new w.PointerEvent(t,{bubbles:true,cancelable:true,pointerId:5,clientX:r.left+r.width*x,clientY:r.top+r.height*y}));ev('pointerdown',l[0]);l.slice(1).forEach(p=>ev('pointermove',p));if(!sin)ev('pointerup',l[l.length-1])};
  const a=.2+R()*.12,b=.24+R()*.12,color=()=>this.toca(`[data-m=dbc][data-i="${Math.floor(R()*7)}"]`);
  color();traza(Array.from({length:60},(_,i)=>[.5+a*Math.cos(i/59*6.3),.5+b*Math.sin(i/59*6.3)]));if(sin)return true;
  color();traza([[.42,.42]]);traza([[.58,.42]]);traza(Array.from({length:20},(_,i)=>[.38+i*.0125,.6+.07*Math.sin(i/19*3.14)]));
  color();for(let k=0;k<3;k++)traza(Array.from({length:12},()=>[.2+R()*.6,R()*.25]));return true}
 valor(E,M){const g=E.juego,otros=E.js.filter(p=>p.id!==M.id);
  if(g==='precio')return E.d.m==='duelo'?uno([0,1]):E.d.u==='€'?Math.floor(Math.random()*40)+uno([0,.25,.5,.95]):Math.floor(Math.random()*400);
  if(g==='trola')return uno(['verdad','trola']);
  if(g==='busca')return 1;
  if(g==='crono')return{x:1};
  if(g==='quieto')return{f:''};
  if(g==='golf')return{a:+(Math.random()*.6-.3).toFixed(4),f:+(.4+Math.random()*.5).toFixed(3)};
  if(g==='duelo')return{r:E.d.du.map(()=>({f:'n'}))};
  if(g==='ninja')return{q:E.d.o.map(()=>0),g:0};
  if(g==='maquina')return{q:Array.from({length:14},()=>Math.floor(Math.random()*4))};
  if(g==='trineo')return{to:Array.from({length:12},(_,i)=>[60+i*150+Math.floor(Math.random()*90),Math.floor(Math.random()*3)])};
  if(g==='bolos')return{x:+(Math.random()*.6-.3).toFixed(3),a:+(Math.random()*.03-.015).toFixed(4),f:+(.4+Math.random()*.5).toFixed(3),e:0};

  if(g==='vasos')return{i:Math.random()<.75?lee(this.sala.tele,`Vasos.donde(G.d,${JSON.stringify(M.id)})`):Math.floor(Math.random()*E.d.v),ms:Math.floor(Math.random()*5000)};
  if(g==='asoma')return{i:Math.random()<.7?lee(this.sala.tele,'G.it.a'):Math.floor(Math.random()*4),ms:5000};
  if(g==='linea')return lee(this.marco,'Linea.desordena(Linea.RONDAS[0]).o');
  if(g==='todo')return E.d.ops.map((_,i)=>i?0:5);
  if(g==='pesa')return uno([0,1]);
  if(g==='porc')return Math.floor(Math.random()*101);
  if(g==='maletin')return M.id===E.d.mira?{t:'0a1b2c3d',m:1}:M.id===E.d.decide?{o:uno(['mio','cambio']),ya:1}:uno(['mira','decide']);
  if(g==='cuela'){if(E.fase==='jugar')return{t:uno(['un pato','dos','una tele','el vecino','siete'])+' '+uno(['con botas','de goma','azul','que canta'])+' '+this.nombre,i:'r'+this.nombre+this.intentos};const l=this.marco.contentDocument.querySelectorAll('.cuv [data-m=vota]:not(:disabled)');return l.length?uno([...l]).dataset.id:uno(E.d.ops)[0]}
  if(g==='dibujo')return E.fase==='votar'?uno(E.d.lam.filter(s=>s!==lee(this.marco,'Dibujo.clave(M.id,E.k)'))):'01AAAAEEEE';
  if(E.fase==='votar'&&this.vota)return this.vota();
  if(E.fase==='votar')return uno(otros).id;if(g==='quien')return E.uno?uno(E.js.flatMap(p=>p.m)).i:(x=>x.i||x.id)(uno(E.js.flatMap(p=>p.g||[p])));
  if(g==='time')return{lat:Math.random()*100-40,lon:Math.random()*300-150,y:1940+Math.floor(Math.random()*70)};
  if(g==='cerca')return Math.floor(Math.random()*300);return['Pera','uvas','Plátano '+this.nombre,'melón']}
 contesta(E,M){
  const v=this.valor(E,M),g=E.juego;((this.dicho=this.dicho||{})[E.k]=this.dicho[E.k]||[]).push(v);
  if(g==='todo'){/* a una, a veces a dos si puede ser, y el resto repartido */
   const n=E.d.ops.length,i=Math.floor(Math.random()*n),j=(i+1)%n,mas=(o,d)=>this.toca(`[data-m=tdmas][data-i="${o}"][data-d="${d}"]`);if(!mas(i,5))return false;if(n>2&&Math.random()<.6)mas(j,5);this.toca('[data-m=tdresto]');
   this.dicho[E.k].push([...lee(this.marco,'bor.td')]);return this.toca('[data-m=todo]')}
  if(g==='maletin'&&M.id===E.d.mira)return this.toca('[data-m=mlmira]');
  if(g==='maletin'&&M.id===E.d.decide)return this.toca(`[data-m=mlo][data-v=${v.o}]`)&&this.toca('[data-m=mltrato]');
  if(E.fase==='votar'||g==='quien'||g==='maletin')return this.toca(this.q(`[data-m=vota][data-id="${v}"]`));
  if(g==='pesa')return this.toca(`[data-m=petoca][data-i="${v}"]`);
  if(g==='golf'){const w=this.marco.contentWindow,z=lee(this.marco,'Golf.mira');z.a=v.a;z.f=v.f;lee(this.marco,'Golf.dibuja()');return this.toca('[data-m=golf]')}
  if(g==='maquina'||g==='trineo'||g==='bolos'||g==='vasos'){lee(this.marco,`manda(${JSON.stringify(v)})`);return true}
  if(g==='asoma')return this.toca(`[data-m=asoma][data-i="${v.i}"]`);
  const envia=()=>this.toca(`[data-m=${g}]`);
  if(g==='busca')return this.toca('[data-m=tengo]');
  if(g==='precio'){if(E.d.m==='duelo')return this.toca(`[data-m=prtoca][data-i="${v}"]`);const c=Math.round(v*100)%100;return this.pon('#pre',Math.floor(v))&&(E.d.u!=='€'||this.pon('#prc',String(c).padStart(2,'0')))&&envia()}
  if(g==='cerca')return this.pon('#cif',v)&&envia();
  if(g==='porc')return this.pon('#por',v)&&envia();
  if(g==='reto'){v.forEach((x,i)=>this.pon('#r'+i,x));return envia()}
  if(g==='dibujo')return this.dibuja()&&envia();
  if(g==='linea'){for(let a=0;a<4;a++)for(let k=0;k<4&&lee(this.marco,`Linea.orden().indexOf('${v[a]}')`)>a;k++)this.toca(`[data-m=lnm][data-i="${v[a]}"][data-d="-1"]`);return lee(this.marco,'Linea.orden()')===v&&envia()}
  if(g==='cuela')return this.pon('#txt',v.t)&&envia();
  if(g==='time'){const s=this.q('#mvmapa .mvm');if(!s)return false;s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect(),w=s.ownerDocument.defaultView;
   const o={bubbles:true,pointerId:7,clientX:r.left+r.width*(.2+Math.random()*.6),clientY:r.top+r.height*(.3+Math.random()*.4)};
   s.dispatchEvent(new w.PointerEvent('pointerdown',o));s.dispatchEvent(new w.PointerEvent('pointerup',o));
   return this.pon('#ano',v.y)&&envia()}
  return false}
}
