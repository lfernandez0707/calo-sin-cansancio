/* El hoyo del día: el minigolf del juego, en el móvil. Un hoyo al día, el mismo para todos, y un solo intento de GOLPES golpes. Cómo se hace un juego: docs/viaje.md
   Cómo rueda la bola y los mapas, en golf-motor.js (el mismo archivo que usa la isla). Aquí solo se juega visto desde arriba.
   Cada golpe se apunta en cuanto sale, ya con dónde acaba: recargar no da otro intento, y las cuentas usan ese resultado y no vuelven a rodar la bola,
   porque los senos y cosenos pueden variar un pelo entre un iPhone y un Android. */
(()=>{
 const H=typeof GolfMotor!=='undefined'?GolfMotor:require('./golf-motor.js'),GOLPES=5,DA=[0,12,10,8,6,4],NADA=2,MEJOR=5;
 const nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),B=p=>`<b>${nom(p)}</b>`,num=(x,m)=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=m,NOMH=Object.fromEntries(H.HOYOS.map(h=>[h.id,h.n]));
 /* el hoyo de cada día sale del código del viaje. Lista fija: si golf-motor.js gana mapas, los de este viaje no cambian. La cadena, con cinco golpes, es demasiado difícil: solo para practicar */
 const LISTA=['muelle','islote','cadena','reloj','descenso','lago'],DIA=LISTA.filter(x=>x!=='cadena'),hoyoDe=(cod,d)=>DIA[Viaje.mezcla(cod+'/golf',DIA.length)[d]];
 const metros=d=>d<1?Math.max(1,Math.round(d*100))+' cm':d.toFixed(1).replace('.',',')+' m',golpes=n=>n===1?'un golpe':n+' golpes';
 /* cómo va una tirada: {n: golpes dados, ent, x,y, d: lo que falta, m: monedas, fin} */
 const como=l=>{const u=l[l.length-1];return u?{n:l.length,ent:u.e===1,x:u.x,y:u.y,d:u.r,m:u.m,fin:u.e===1||l.length>=GOLPES}:{n:0,ent:false,d:Infinity,m:[],fin:false}},puntos=t=>t.ent?DA[t.n]+t.m.length:t.fin?NADA:0;
 /* de mejor a peor: menos golpes, más monedas y, si no entró, más cerca */
 const mejor=(a,b)=>a.ent!==b.ent?(a.ent?-1:1):a.ent?a.n-b.n||b.m.length-a.m.length:a.d-b.d;
 const tabla=l=>Object.keys(l).map(Number).map(p=>[p,como(l[p])]).filter(x=>x[1].fin).sort((a,b)=>mejor(a[1],b[1])||a[0]-b[0]),dice=t=>(t.ent?t.n===1?'¡Hoyo en uno!':`Dentro en ${golpes(t.n)}`:`Se quedó a ${metros(t.d)}`)+(t.m.length?` · ${t.m.length} ${t.m.length===1?'moneda':'monedas'}`:'');
 Viaje.juego({id:'golf',nombre:'El hoyo del día',orden:7,GOLPES,como,puntos,hoyoDe,quita:()=>quita(),
  nuevo:()=>({l:{},dia:[]}),
  tipos:{
   /* un golpe: d día, n cuál, a ángulo y f fuerza (para volver a verlo), y el resultado: e 1 dentro, x,y dónde queda, r lo que falta, m monedas */
   tiro:{vale:x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Number.isInteger(x.d)&&x.d>=0&&x.d<3&&Number.isInteger(x.n)&&x.n>=1&&x.n<=GOLPES&&num(x.a,3.2)&&num(x.f,1)&&x.f>0&&(x.e===0||x.e===1)&&num(x.x,60)&&num(x.y,60)&&num(x.r,500)&&x.r>=0&&Array.isArray(x.m)&&x.m.length<=5&&new Set(x.m).size===x.m.length&&x.m.every(i=>Number.isInteger(i)&&i>=0&&i<5),
    pasa(s,e,c){const x=e.x,l=s.l[e.p]=s.l[e.p]||[];if(x.d!==c.d||como(l).fin||x.n!==l.length+1)return;l.push(x);const t=como(l);if(!t.fin)return;c.suma(e.p,puntos(t),'El hoyo del día');
     c.noticia(e,t.ent?t.n===1?`ha hecho <b>hoyo en uno</b> en ${NOMH[hoyoDe(c.cod,c.d)]}`:`ha metido la bola en ${golpes(t.n)}`:`se ha quedado a ${metros(t.d)} del hoyo`)}}},
  abre(s){s.l={}},
  /* premio al mejor si han jugado al menos dos. El que empata cobra igual */
  cierra(s,c,d){const l=tabla(s.l),g=l.length>1&&l[0][1].ent?l.filter(x=>!mejor(x[1],l[0][1])).map(x=>x[0]):[];s.dia[d]={l,tiros:s.l,gana:g,premio:g.map(p=>[p,c.suma(p,MEJOR,'El mejor del hoyo')])}},
  escenas(s,c,d){const r=s.dia[d];return r.l.length?[{t:'El hoyo del día',html:`<p>${NOMH[hoyoDe(c.cod,d)]}</p>`+[...r.l].reverse().map(([p,t])=>`<p>${B(p)}: ${dice(t).toLowerCase()}.</p>`).join(''),pts:r.premio}]:[]},
  tarjeta(s,c,yo){const t='El hoyo del día',m=como(s.l[yo]||[]),q=tabla(s.l);return c.fin?{t,x:'El campo ha cerrado',toca:false}:m.fin?{t,x:dice(m)+(q.length>1?`. Vas ${q.findIndex(x=>x[0]===yo)+1}.º de ${q.length}`:''),toca:false}:{t,x:m.n?`Te ${GOLPES-m.n===1?'queda un golpe':`quedan ${GOLPES-m.n} golpes`}`:`Minigolf: ${NOMH[hoyoDe(c.cod,c.d)]}. Un solo intento`,toca:true}},
  pantalla(s,c,yo){const m=como(s.l[yo]||[]),q=tabla(s.l),h=hoyoDe(c.cod,c.d);
   const boton=c.fin?'<p class="gran">El campo ha cerrado.</p>':m.fin?`<p class="gran">${dice(m)}</p><p>Mañana, otro hoyo.</p>`:`<p class="gran">${NOMH[h]}</p><button class="bt rojo" data-a="golf.juega">${m.n?`Seguir: golpe ${m.n+1} de ${GOLPES}`:'Jugar mi intento'}</button>`;
   return`<section class="caja"><h2>El hoyo del día</h2>${boton}
    ${U.reglas('golf',{pasos:['<b>Arrastra hacia atrás</b>, como un tirachinas, y suelta.',`Tienes <b>${GOLPES} golpes</b> para meterla.`,'Pasa por encima de las monedas para llevártelas.'],puntos:[...DA.slice(1).map((n,i)=>['+'+n,i?`en ${i+1} golpes`:'hoyo en uno']),['+1','por moneda, si la metes'],['+'+NADA,'si no entra'],['+'+MEJOR,'al mejor del día, en la Gala']],ojo:['Un hoyo al día, el mismo para los siete, y un solo intento.','Lo que se mueve en el campo arranca cuando golpeas.']})}</section>
    ${q.length?`<section class="caja"><h2>Hoy</h2><ul class="noti">${q.map(([p,t])=>`<li>${U.cara(p)}<div><p><b>${U.nom(p)}</b></p><small>${dice(t)}</small></div>${m.fin||c.fin?`<button class="min" data-a="golf.mira" data-x="${p}">Ver</button>`:''}</li>`).join('')}</ul>${m.fin?'':'<p class="nota">Cuando acabes tu intento podrás ver los de los demás.</p>'}</section>`:''}
    <section class="caja"><h2>Campo de prácticas</h2><p>Para los ratos muertos: todos los hoyos menos el de hoy, sin puntos y las veces que quieras.</p><div class="ops">${LISTA.filter(x=>c.fin||m.fin||x!==h).map(x=>`<button class="bt" data-a="golf.practica" data-x="${x}">${NOMH[x]}${marca(x)}</button>`).join('')}</div></section>`},
  haz:{
   juega(x,s,c,yo){if(c.fin)return;const m=como(s.l[yo]||[]);m.n?campo({h:hoyoDe(c.cod,c.d),dia:c.d}):U.pregunta('¿Preparado?',`Es tu único intento de hoy: ${GOLPES} golpes. Si te sales a mitad, puedes seguir luego.`,'A jugar',()=>campo({h:hoyoDe(c.cod,c.d),dia:c.d}))},
   practica(x){campo({h:x,libre:[]})},
   mira(x,s,c){campo({h:hoyoDe(c.cod,c.d),mira:s.l[+x],de:+x})},
   cierra(){sal()},
   otra(){const o=F&&F.o;if(o&&o.libre)campo({h:o.h,libre:[]})}}});
 /* la mejor marca en cada hoyo de prácticas, solo en este móvil */
 const MARCAS='calo-viaje-golf',marcas=()=>{try{return JSON.parse(localStorage.getItem(MARCAS))||{}}catch(e){return{}}},marca=x=>{const n=marcas()[x];return n?` · récord: ${n}`:''};

 /* ================= EL CAMPO, a pantalla completa ================= */
 let F=null;
 const tiros=()=>F.o.libre||F.o.mira&&F.o.mira.slice(0,F.va)||(C.d===F.o.dia?C.est.golf.l[V.yo]||[]:[]);
 /* cierra el campo sin repintar; devuelve las cuentas de antes de jugar, si queda algo por celebrar. También al cambiar de pantalla o al bajar el telón */
 function quita(){if(!F)return null;cancelAnimationFrame(F.raf);clearTimeout(F.reloj);document.getElementById('campo').remove();const v=F.vieja||null;F=null;return v}
 function sal(){const v=quita();U.pinta();if(v)U.celebra(v)}
 function campo(o){
  quita();
  const d=document.createElement('div');d.id='campo';d.innerHTML='<div class="gfc"><b id="gft"></b><button class="min" data-a="golf.cierra">Salir</button></div><canvas id="gfv" aria-label="El hoyo, visto desde arriba. Arrastra hacia atrás y suelta"></canvas><div class="gfp" id="gfp"></div>';document.body.append(d);
  const c=d.querySelector('canvas');F={o,h:H.de(o.h),c,va:0,raf:0,apunta:null,bola:null,rastro:[],mon:[]};
  c.onpointerdown=e=>{if(F.bola||F.o.mira||como(tiros()).fin)return;try{c.setPointerCapture(e.pointerId)}catch(x){}F.apunta={x:e.clientX,y:e.clientY,a:0,f:0}};
  c.onpointermove=e=>{const p=F&&F.apunta;if(!p)return;const x=e.clientX-p.x,y=e.clientY-p.y,l=Math.hypot(x,y);p.a=Math.atan2(-x,y);p.f=l<14?0:Math.min(1,(l-8)/Math.min(190,innerHeight*.3));pinta()};
  c.onpointerup=()=>{const p=F&&F.apunta;if(!p)return;F.apunta=null;p.f>.03?golpea(+p.a.toFixed(4),+Math.max(.04,p.f).toFixed(3)):pinta()};c.onpointercancel=()=>{if(F){F.apunta=null;pinta()}};
  pie();pinta();if(o.mira)F.reloj=setTimeout(repite,700)}
 function pie(x){const t=como(tiros()),o=F.o;document.getElementById('gft').textContent=o.mira?`${NOMBRES[o.de]}, golpe ${Math.min(F.va+1,o.mira.length)} de ${o.mira.length}`:`${NOMH[o.h]}${t.fin?'':` · golpe ${t.n+1} de ${GOLPES}`}`;
  document.getElementById('gfp').innerHTML=x||(o.mira?'<p>Así lo hizo.</p>':t.fin?`<p class="gran">${dice(t)}</p>`+(o.libre?'<div class="dos"><button class="bt rojo" data-a="golf.otra">Otra vez</button><button class="bt" data-a="golf.cierra">Salir</button></div>':`<button class="bt rojo" data-a="golf.cierra">+${puntos(t)} puntos</button>`):`<p>${t.n?`A ${metros(t.d)} del hoyo. `:''}Arrastra hacia atrás y suelta.</p>`)}
 function pinta(t=0){
  const c=F.c,q=Math.min(3,devicePixelRatio||1),w=c.clientWidth*q|0,a=c.clientHeight*q|0;if(c.width!==w||c.height!==a){c.width=w;c.height=a}const m=como(tiros()),p=F.apunta,b=F.bola,yo=m.n&&!m.ent?[m.x,m.y]:F.h.ini,o=F.o.mira?F.o.de:V.yo,col=['#fffaf0','#ff8a7a','#8fd0ff','#ffe27a','#b7f0a0','#e5b3ff','#ffc58a'][Viaje.GENTE.indexOf(o)]||'#fffaf0';
  plano(c,F.h,{t,ya:b?b.mon:m.m,yo,a:p&&p.a,f:p&&p.f,rastro:F.rastro,bolas:m.ent&&!b?[]:[{x:b?b.x:yo[0],y:b?b.y:yo[1],z:b?b.z:0,c:col}]})}
 function golpea(a,f){
  const o=F.o,l=tiros(),m=como(l);if(!o.libre&&C.d!==o.dia){U.toast('La Gala ha cerrado el hoyo de hoy');return sal()}
  const de0=m.n?[m.x,m.y]:null,r=H.simula(F.h,a,f,de0,m.m),x={d:o.libre?0:o.dia,n:m.n+1,a,f,e:r.est==='dentro'?1:0,x:r.x,y:r.y,r:r.d,m:r.m};
  /* primero se apunta y luego se ve rodar. Los puntos se celebran al salir */
  rueda(a,f,de0,m.m,r.est,()=>{if(o.libre&&x.e){const k=marcas();if(!k[o.h]||x.n<k[o.h]){k[o.h]=x.n;try{localStorage.setItem(MARCAS,JSON.stringify(k))}catch(e){}}}});
  if(o.libre)l.push(x);else{const v=C;U.apunta('golf.tiro',x,true);F.vieja=F.vieja||v}}
 function rueda(a,f,de0,ya,est,fin){
  const h=F.h,M=H.muros(h),b=F.bola=H.sale(h,a,f,de0,ya),yo=F,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;let t0=0,son=0;F.rastro=[];hit(0,.25+f*.5,.06,1400);document.getElementById('gfp').innerHTML='<p>&nbsp;</p>';
  const paso=ts=>{if(F!==yo)return;t0=t0||ts;const t=quieto?99:(ts-t0)/1000;let n=0;while(!b.est&&b.t<t&&n++<4000){H.pasito(h,b,M);if(b.coge){b.coge=0;tone(1319,.12,'triangle',.18);tone(1760,.25,'triangle',.16,.07)}if(b.toca&&b.t-son>.05){son=b.t;hit(0,Math.min(.5,.08+b.toca*.04),.05,b.toca>2.9?700:2200)}}
   F.rastro.push([b.x,b.y]);if(F.rastro.length>26)F.rastro.shift();pinta(b.t);
   if(!b.est){F.raf=requestAnimationFrame(paso);return}
   if(est==='dentro'){confetti(160);fanfare();if(navigator.vibrate)navigator.vibrate([40,40,120])}else if(est==='agua'){hit(0,.6,.5,500);U.toast('¡Al agua! Vuelve a donde estaba')}
   F.reloj=setTimeout(()=>{if(F!==yo)return;F.bola=null;F.rastro=[];if(fin)fin();if(F.o.mira){F.va++;pinta();if(F.va<F.o.mira.length){pie();F.reloj=setTimeout(repite,600)}else pie(`<p class="gran">${dice(como(F.o.mira))}</p><button class="bt" data-a="golf.cierra">Cerrar</button>`)}else{pie();pinta()}},est==='dentro'?700:250)};F.raf=requestAnimationFrame(paso)}
 function repite(){const l=F.o.mira,x=l[F.va],m=como(l.slice(0,F.va));rueda(x.a,x.f,m.n?[m.x,m.y]:null,m.m,x.e?'dentro':'')}
 if(typeof addEventListener==='function')addEventListener('resize',()=>{if(F&&!F.bola)pinta()});

 /* ================= EL HOYO DESDE ARRIBA, en un lienzo: igual que en golf.js, más el rastro de la bola ================= */
 const limites=h=>{const x=h.s.map(p=>p[0]),y=h.s.map(p=>p[1]);return{x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)}};
 /* o: {a,f} la puntería; t: segundos, para las aspas; bolas: [{x,y,c,i}]; tumba: el hoyo, de izquierda a derecha */
 function plano(c,h,o={}){
  const g=c.getContext('2d'),L=limites(h),W=c.width,A=c.height,an=L.x1-L.x0+1,al=L.y1-L.y0+1,k=o.vista?W/o.vista.an:o.tumba?Math.min(W/al,A/an):Math.min(W/an,A/al),mx=o.vista?o.vista.x:(L.x0+L.x1)/2,my=o.vista?o.vista.y:(L.y0+L.y1)/2;
  const P=o.tumba?(x,y)=>[W/2+(y-my)*k,A/2+(x-mx)*k]:(x,y)=>[W/2+(x-mx)*k,A/2-(y-my)*k],TI='#1b120c';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,A);g.lineJoin=g.lineCap='round';
  const camino=l=>{g.beginPath();l.forEach((p,i)=>i?g.lineTo(...P(...p)):g.moveTo(...P(...p)))},redondo=(x,y,r)=>{g.beginPath();g.arc(...P(x,y),r*k,0,7)},contorno=()=>{camino(h.s);g.closePath()};
  contorno();g.strokeStyle=TI;g.lineWidth=k*.62;g.stroke();g.strokeStyle='#c8281c';g.lineWidth=k*.42;g.stroke();g.save();g.setLineDash([k*.5,k*.5]);g.lineCap='butt';g.strokeStyle='#fff6dc';g.stroke();g.restore();
  g.save();contorno();g.clip();g.fillStyle='#4f9a4a';g.fillRect(0,0,W,A);g.fillStyle='#5cab55';for(let y=Math.floor(L.y0);y<L.y1;y+=2){const a=P(L.x0,y),b=P(L.x1,y+1);g.fillRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))}
  (h.a||[]).forEach(([x,y,r])=>{redondo(x,y,r);g.fillStyle='#ecd08a';g.fill();g.strokeStyle='#b98f45';g.lineWidth=k*.08;g.stroke()});
  (h.g||[]).forEach(([x,y,w,t])=>{const a=P(x,y),b=P(x+w,y+t),X=Math.min(a[0],b[0]),Y=Math.min(a[1],b[1]),w1=Math.abs(b[0]-a[0]),h1=Math.abs(b[1]-a[1]);g.fillStyle='#3f93b5';g.fillRect(X,Y,w1,h1);g.strokeStyle=TI;g.lineWidth=k*.09;g.strokeRect(X,Y,w1,h1);g.strokeStyle='#cfeaf2';for(let i=0;i<3;i++){g.beginPath();g.moveTo(X+w1*(.2+i*.2),Y+h1*(.25+i*.25));g.lineTo(X+w1*(.4+i*.2),Y+h1*(.25+i*.25));g.stroke()}});
  const caja=([x,y,w,t])=>{const a=P(x,y),b=P(x+w,y+t);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])]};
  (h.i||[]).forEach(q=>{const[X,Y,w,t]=caja(q);g.fillStyle='#cdeefa';g.fillRect(X,Y,w,t);g.strokeStyle='#ffffff';g.lineWidth=k*.1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(X+w*(.08+i*.18),Y+t*(.3+i%2*.35));g.lineTo(X+w*(.16+i*.18),Y+t*(.18+i%2*.35));g.stroke()}});
  (h.v||[]).forEach(q=>{const[X,Y,w,t]=caja(q);g.fillStyle='#e0701a';g.fillRect(X,Y,w,t);g.strokeStyle=TI;g.lineWidth=k*.07;g.strokeRect(X,Y,w,t);const a=Math.atan2(q[4],q[5]),cx=q[0]+q[2]/2,cy=q[1]+q[3]/2;g.strokeStyle='#ffe27a';g.lineWidth=k*.15;[-.4,.05,.5].forEach(d=>{const p=(u,v)=>[cx+Math.sin(a)*v+Math.cos(a)*u,cy+Math.cos(a)*v-Math.sin(a)*u];camino([p(-.45,d-.35),p(0,d),p(.45,d-.35)]);g.stroke()})});
  (h.p||[]).forEach(([a,b,c,d])=>{camino([[a,b],[c,d]]);g.setLineDash([k*.2,k*.25]);g.strokeStyle='#ffffffaa';g.lineWidth=k*.1;g.stroke();g.setLineDash([]);[[a,b,'#120c08'],[c,d,'#8be08f']].forEach(([x,y,f])=>{redondo(x,y,H.RT);g.fillStyle=f;g.fill();g.strokeStyle='#2f8a3e';g.lineWidth=k*.2;g.stroke()})});
  /* rampas: tablas con flechas */
  (h.j||[]).forEach(q=>{const[X,Y,w,t]=caja(q);g.fillStyle='#b98046';g.fillRect(X,Y,w,t);g.strokeStyle=TI;g.lineWidth=k*.12;g.strokeRect(X,Y,w,t);const a=q[4],cx=q[0]+q[2]/2,cy=q[1]+q[3]/2;g.strokeStyle='#fff6dc';g.lineWidth=k*.18;[-.3,.3].forEach(d=>{const p=(u,v)=>[cx+Math.sin(a)*v+Math.cos(a)*u,cy+Math.cos(a)*v-Math.sin(a)*u];camino([p(-.6,d-.35),p(0,d+.1),p(.6,d-.35)]);g.stroke()})});
  /* las lomas, con curvas de nivel; las flechas dicen hacia dónde empujan */
  (h.l||[]).forEach(([x,y,r,z])=>{[1,.72,.44].forEach((q,i)=>{redondo(x,y,r*q);g.fillStyle=z>0?`rgba(255,246,170,${.13+i*.05})`:`rgba(20,40,15,${.12+i*.05})`;g.fill();g.strokeStyle='#1b120c55';g.lineWidth=k*.05;g.stroke()});
   g.strokeStyle='#1b120c99';g.lineWidth=k*.08;for(let i=0;i<6;i++){const w=i*Math.PI/3+.5,[a,b]=z>0?[.58,.86]:[.9,.62],u=[x+Math.cos(w)*r*a,y+Math.sin(w)*r*a],v=[x+Math.cos(w)*r*b,y+Math.sin(w)*r*b],q=Math.atan2(v[1]-u[1],v[0]-u[0]);camino([u,v]);g.stroke();camino([[v[0]+Math.cos(q+2.6)*.22,v[1]+Math.sin(q+2.6)*.22],v,[v[0]+Math.cos(q-2.6)*.22,v[1]+Math.sin(q-2.6)*.22]]);g.stroke()}});
  g.restore();
  (h.m||[]).forEach(m=>{camino([[m[0],m[1]],[m[2],m[3]]]);g.strokeStyle=TI;g.lineWidth=k*.36;g.stroke();g.strokeStyle='#8a5a2b';g.lineWidth=k*.2;g.stroke()});
  (h.b||[]).forEach(([x,y,r])=>{redondo(x,y,r);g.fillStyle='#f0b428';g.fill();g.strokeStyle=TI;g.lineWidth=k*.1;g.stroke();redondo(x,y,r*.45);g.fillStyle='#c8281c';g.fill()});
  (h.e||[]).forEach(e=>{const ce=H.cerrada(e,o.t||0);camino([[e[0],e[1]],[e[2],e[3]]]);g.strokeStyle=TI;g.lineWidth=k*.4;g.globalAlpha=ce?1:.35;g.stroke();g.strokeStyle='#c8281c';g.lineWidth=k*.24;g.stroke();g.save();g.setLineDash([k*.35,k*.35]);g.lineCap='butt';g.strokeStyle='#fff6dc';g.stroke();g.restore();g.globalAlpha=1});
  (h.k||[]).forEach(c=>{camino([[c[0],c[1]],[c[2],c[3]]]);g.setLineDash([k*.2,k*.3]);g.strokeStyle='#1b120c88';g.lineWidth=k*.12;g.stroke();g.setLineDash([]);const[x,y]=H.cruza(c,o.t||0);redondo(x,y,c[4]);g.fillStyle='#7a3b6b';g.fill();g.strokeStyle=TI;g.lineWidth=k*.1;g.stroke();[-.25,.25].forEach(d=>{redondo(x+d,y+.1,.13);g.fillStyle='#fff';g.fill()})});
  (h.o||[]).forEach(([x,y],i)=>{if(o.ya&&o.ya.includes(i))return;redondo(x,y,.42);g.fillStyle='#ffd94a';g.fill();g.strokeStyle=TI;g.lineWidth=k*.1;g.stroke();redondo(x,y,.2);g.strokeStyle='#b97c10';g.stroke()});
  redondo(...h.fin,H.RH);g.fillStyle=TI;g.fill();const[fx,fy]=P(...h.fin);g.strokeStyle=TI;g.lineWidth=k*.1;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-k*1.5);g.stroke();g.beginPath();g.moveTo(fx,fy-k*1.5);g.lineTo(fx+k*.9,fy-k*1.15);g.lineTo(fx,fy-k*.8);g.closePath();g.fillStyle='#c8281c';g.fill();g.stroke();
  (h.w||[]).forEach(w=>{const q=H.aspa(w,o.t||0);camino([[q[0],q[1]],[q[2],q[3]]]);g.strokeStyle=TI;g.lineWidth=k*.38;g.stroke();g.strokeStyle='#f0b428';g.lineWidth=k*.2;g.stroke();redondo(w[0],w[1],.26);g.fillStyle='#c8281c';g.fill();g.strokeStyle=TI;g.lineWidth=k*.08;g.stroke()});
  if(o.f){const[x,y]=o.yo||h.ini,n=1.2+o.f*4.2,X=x+Math.sin(o.a)*n,Y=y+Math.cos(o.a)*n;camino([[x,y],[X,Y]]);g.setLineDash([k*.28,k*.3]);g.strokeStyle=TI;g.lineWidth=k*.26;g.stroke();g.strokeStyle='#fff6dc';g.lineWidth=k*.13;g.stroke();g.setLineDash([]);
   const p=q=>[X+Math.sin(o.a+q)*.42,Y+Math.cos(o.a+q)*.42];camino([p(0),p(2.4),p(-2.4)]);g.closePath();g.fillStyle='#fff6dc';g.fill();g.strokeStyle=TI;g.lineWidth=k*.09;g.stroke()}
  /* si el hoyo no se ve, una banderita en el borde dice hacia dónde queda */
  if(o.vista){const m=16*(W/c.clientWidth||1),X=Math.max(m,Math.min(W-m,fx)),Y=Math.max(m,Math.min(A-m,fy));if(X!==fx||Y!==fy){const w=Math.atan2(fy-Y,fx-X);g.save();g.translate(X,Y);g.beginPath();g.arc(0,0,m*.85,0,7);g.fillStyle='#c8281c';g.fill();g.strokeStyle=TI;g.lineWidth=m*.16;g.stroke();g.rotate(w);g.beginPath();g.moveTo(m*.5,0);g.lineTo(-m*.3,m*.42);g.lineTo(-m*.3,-m*.42);g.closePath();g.fillStyle='#fff6dc';g.fill();g.restore()}}
  (o.rastro||[]).forEach(([x,y],i,l)=>{redondo(x,y,.3*(i+1)/l.length);g.fillStyle=`rgba(255,246,220,${.5*(i+1)/l.length})`;g.fill()});
  (o.bolas||[{x:h.ini[0],y:h.ini[1],c:'#fffaf0'}]).forEach(b=>{if(b.oculta)return;redondo(b.x,b.y,Math.max((b.r||.36)*(1+(b.z||0)*.6),5/k));g.fillStyle=b.c;g.fill();g.strokeStyle=TI;g.lineWidth=k*.09;g.stroke()})}
})();
