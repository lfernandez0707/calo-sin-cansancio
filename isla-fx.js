/* Los efectos de La isla: el dado, el sorteo, el cartel de cada zona, el barco y la victoria.
   Solo pintan. Ninguno guarda nada ni manda sobre la partida: si se recarga a mitad o se toca para saltarlo, la partida sigue desde lo guardado.
   Todo son transform y opacity, y con «reducir movimiento» no sale nada.

   EL DADO. IslaFx.cubo(v, dado, tipo, i, tarda) devuelve el HTML de un dado que cae rodando y acaba con v arriba. Solo lo enseña: v ya viene sorteado.
     dado   cuántas caras (6, de 1 a 6), sus cifras en un texto ('1234' solo saca del 1 al 4) o {color, caras:[…]}:
              color  '' o 'normal' (hueso), 'oro', 'plata', 'bronce' o un '#rrggbb', que sirve para el color de un equipo
              caras  de una a seis, en cualquier mezcla. Si son menos de seis se repiten hasta llenar el dado. Cada una es
                       un número     del 1 al 6 con puntos; los demás, escritos
                       un texto      corto, escrito: '+2'
                       un dibujo     {id, cara, c}: cara es lo que da caraSVG(f,c) o la dirección de una imagen, y c el color del fondo
     v      lo que ha salido: el mismo número o texto de la lista, o el id del dibujo
     tipo   solo si dado no lleva color: 'oro', 'plata' o 'bronce'
     i      qué dado es de los que caen juntos (0, 1, 2…): cada uno sale un poco después · tarda  ms de espera antes de caer
     Ejemplos: cubo(4,6) · cubo(5,{color:'oro',caras:[4,5,6]},'',1) · cubo('e2',{caras:[{id:'e1',cara:caraSVG(f,c),c:'#c8281c'},{id:'e2',…}]})
     El tamaño es el font-size de .fxd (o de quien lo lleve). Tarda DADO_MS+110*i en pararse; IslaFx.suenaDado() pone el ruido a la vez.
   IslaFx.plano(dado, v) es el mismo dado quieto y de frente, para carteles y listas: sin v pone lo que puede salir («4–6»). Es un <svg class="isd">. */
const IslaFx=(()=>{
 const calla=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 let t=0,vel=1,al=null;
 let cola=[];/* lo que la escena tiene pendiente: al quitarla o poner otra, no suena ni se mueve nada de la vieja */
 function quita(){clearTimeout(t);cola.forEach(clearTimeout);cola=[];al=null;const e=document.getElementById('isfx');if(e)e.remove()}
 /* pone una escena durante ms. toca: qué hacer si se salta. paso: no tapa los toques */
 function escena(cl,html,ms,toca,paso){
  if(calla())return false;quita();const e=document.createElement('div');e.id='isfx';e.className=cl+(paso?' paso':'');e.style.setProperty('--t',ms/vel+'ms');e.setAttribute('aria-hidden','true');e.innerHTML=html;document.body.append(e);al=toca||null;
  t=setTimeout(quita,ms/vel);return true}
 document.addEventListener('click',e=>{if(!e.target.closest('#isfx'))return;e.stopPropagation();const f=al;quita();if(f)f()},true);
 const luego=(ms,f)=>{const i=setTimeout(f,ms/vel);cola.push(i);return i},az=(a,b)=>a+Math.random()*(b-a),veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

 /* ---- el dado: un cubo dibujado punto a punto en un lienzo, sin 3D del navegador (hay teles que lo aplanan y salían dos papeles).
    El número ya está sorteado: aquí solo se elige en qué postura acaba, con esa cara arriba ---- */
 const PUN={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},RAD=Math.PI/180,TINTA='#1b120c',DT=1750;
 const TONO={'':[255,250,240],normal:[255,250,240],oro:[247,191,47],plata:[207,214,220],bronce:[222,146,82],truc:[226,87,74]};
 const mul=(A,B)=>A.map(f=>[0,1,2].map(j=>f[0]*B[0][j]+f[1]*B[1][j]+f[2]*B[2][j])),ap=(A,p)=>A.map(f=>f[0]*p[0]+f[1]*p[1]+f[2]*p[2]);
 const gira=(x,y,z,g)=>{const c=Math.cos(g*RAD),s=Math.sin(g*RAD),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
 /* cada cara: hacia dónde mira y sus dos lados */
 const CARAS={1:[[0,1,0],[1,0,0],[0,0,1]],6:[[0,-1,0],[1,0,0],[0,0,1]],2:[[0,0,1],[1,0,0],[0,1,0]],5:[[0,0,-1],[1,0,0],[0,1,0]],3:[[1,0,0],[0,0,1],[0,1,0]],4:[[-1,0,0],[0,0,1],[0,1,0]]};
 const ARRIBA={1:gira(1,0,0,0),6:gira(1,0,0,180),2:gira(1,0,0,-90),5:gira(1,0,0,90),3:gira(0,0,1,90),4:gira(0,0,1,-90)},VISTA=gira(1,0,0,46);
 const ESQ=[-.5,.5].flatMap(x=>[-.5,.5].flatMap(y=>[-.5,.5].map(z=>[x,y,z])));
 /* hacia dónde queda «a la derecha» y «hacia abajo» en cada cara cuando está arriba: así los dibujos y los textos salen derechos */
 const DER={},ABA={};Object.keys(ARRIBA).forEach(k=>{const A=ARRIBA[k];DER[k]=[A[0][0],A[0][1],A[0][2]];ABA[k]=[A[2][0],A[2][1],A[2][2]]});
 const tono=t=>TONO[t]||(/^#[0-9a-f]{6}$/i.test(t||'')?[1,3,5].map(i=>parseInt(t.slice(i,i+2),16)):TONO['']),claro=c=>c[0]*.3+c[1]*.59+c[2]*.11>115;
 /* qué va en cada una de las seis caras. x: {n} número o texto, {s,c} dibujo. Devuelve los seis huecos y en cuál está lo que ha salido */
 const llave=x=>x&&typeof x==='object'?'d:'+(x.id??x.cara):'n:'+x;
 function seis(l,v){
  const u=[...new Map(l.map(x=>[llave(x),x])).values()],n=u.length,cu=u.map(x=>l.filter(y=>llave(y)===llave(x)).length),h={},es=x=>x&&typeof x==='object'?x.id===v||x===v||llave(x)===llave(v):String(x)===String(v);
  if(l.length===6&&cu.some(c=>c!==cu[0]))l.forEach((x,k)=>h[k+1]=x);/* seis caras puestas a propósito */
  else for(let k=1;k<7;k++)h[k]=u[n>2&&n<6?[[0,1,2,2,1,0],[0,1,2,3,1,0],[0,1,3,4,2,0]][n-3][k-1]:n===2?+(k>3):(k-1)%n];/* las repetidas, en caras opuestas: así no se ven dos iguales juntas */
  let q=[1,2,3,4,5,6].find(k=>es(h[k]));if(!q){q=1;h[1]=u.find(es)??v}return[h,q]}
 /* un dibujo del lienzo: la imagen que lleva dentro el SVG de una caricatura, o el propio SVG si está dibujada a trazos */
 const IMG={},fuente=c=>{const s=String(c||''),m=/<image[^>]*href="([^"]+)"/.exec(s);if(m)return m[1];if(!/^\s*<svg/.test(s))return s;return'data:image/svg+xml,'+encodeURIComponent(s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="368" height="488" '))};
 function trae(s){let i=IMG[s];if(!i){i=IMG[s]=new Image();i.onload=()=>{i.ok=1;document.querySelectorAll('canvas.fxcv[data-on]').forEach(c=>{if(c.dd)c.dd.ya=false});if(!dando){dando=true;requestAnimationFrame(cuadro)}};i.src=s}return i}
 /* h: los seis huecos */
 function pintaDado(g,W,R,h,tipo){
  const a=W*.44,cx=W/2,gy=W*.69,baja=-Math.min(...ESQ.map(p=>ap(R,p)[1])),q=p=>{const w=ap(R,p);w[1]+=baja;const o=ap(VISTA,w),k=1/(1-o[2]*.1);return[cx+o[0]*k*a,gy-o[1]*k*a]};
  const col=tono(tipo),punto=claro(col)?TINTA:'#fff6dc',rgb=s=>`rgb(${col.map(c=>Math.round(Math.min(255,c*s))).join()})`;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);g.lineJoin='round';
  /* el contorno entero, de tinta y redondeado */
  const P=ESQ.map(q).sort((m,n)=>m[0]-n[0]||m[1]-n[1]),cz=(o,m,n)=>(m[0]-o[0])*(n[1]-o[1])-(m[1]-o[1])*(n[0]-o[0]),media=l=>{const h=[];l.forEach(p=>{while(h.length>1&&cz(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)});h.pop();return h},H=[...media(P),...media([...P].reverse())];
  g.beginPath();H.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.strokeStyle=TINTA;g.lineWidth=a*.17;g.stroke();g.strokeStyle=g.fillStyle=rgb(.8);g.lineWidth=a*.05;g.fill();g.stroke();
  Object.keys(CARAS).forEach(k=>{const x0=h[k],dibu=x0&&typeof x0==='object',letra=!dibu&&!PUN[x0],n=CARAS[k][0],[u,w]=dibu||letra?[DER[k],ABA[k]]:CARAS[k].slice(1),en=(x,y,z=.5)=>q([0,1,2].map(i=>n[i]*z+u[i]*x+w[i]*y)),o=ap(VISTA,ap(R,n));
   /* solo las que miran hacia aquí, contando la perspectiva */
   const [A,B,C]=[en(0,0),en(.4,0),en(0,.4)],D=q([0,0,0]),fuera=(A[0]-D[0])*0+o[2];if(fuera<.07)return;
   const m=ap(R,n),luz=.7+.34*Math.max(0,m[0]*-.32+m[1]*.86+m[2]*.4),e=.475,r=.3;
   g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],i,l)=>{const s=l[(i+3)%4],t=l[(i+1)%4],d=e-r,p1=en(x*(s[0]===x?e:d),y*(s[1]===y?e:d)),p2=en(x*(t[0]===x?e:d),y*(t[1]===y?e:d));i?g.lineTo(...p1):g.moveTo(...p1);g.quadraticCurveTo(...en(x*e,y*e),...p2)});g.closePath();
   g.fillStyle=rgb(luz);g.fill();g.strokeStyle=TINTA;g.lineWidth=a*.035;g.stroke();
   if(dibu||letra){
    /* pegado a la cara: se recorta con ella y se estira en su misma dirección */
    g.save();g.clip();const X=en(.5,0),Y=en(0,.5),O=en(0,0);g.setTransform((X[0]-O[0])/50,(X[1]-O[1])/50,(Y[0]-O[0])/50,(Y[1]-O[1])/50,O[0],O[1]);
    if(dibu){g.fillStyle=x0.c||rgb(luz);g.fillRect(-60,-60,120,120);const b=g.createRadialGradient(0,0,8,0,0,56);b.addColorStop(0,'#ffffff80');b.addColorStop(1,'#ffffff00');g.fillStyle=b;g.fillRect(-60,-60,120,120);const i=trae(x0.s);if(i.ok){const w=i.naturalWidth||184,q=i.naturalHeight||244,z=Math.max(86/w,92/q);g.imageSmoothingQuality='high';g.drawImage(i,-w*z/2,50-q*z*.97,w*z,q*z)}
     g.fillStyle=`rgba(27,18,12,${Math.max(0,.98-luz).toFixed(3)})`;g.fillRect(-60,-60,120,120)}
    else{const t=String(x0);g.font=`400 ${t.length>2?34:t.length>1?46:64}px Chango,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=punto;g.fillText(t,0,4)}
    g.restore();g.stroke();return}
   const c=+x0,R1=c===1?.15:.1;PUN[c].forEach(i=>{const x=(i%3-1)*.26,y=(Math.floor(i/3)-1)*.26;g.beginPath();for(let j=0;j<18;j++){const f=j/18*Math.PI*2,p=en(x+Math.cos(f)*R1,y+Math.sin(f)*R1);j?g.lineTo(...p):g.moveTo(...p)}g.closePath();g.fillStyle=c===1&&(!tipo||tipo==='normal')?'#c8281c':punto;g.fill()})})}
 /* el vuelo: cae, rebota tres veces cada vez menos y se queda. TOCA: cuándo pega en la mesa */
 const TOCA=[0,.3,.58,.78,.9,1],ALTO=[0,1.35,.5,.16,.04];
 function vuelo(p){let i=0;while(i<4&&p>=TOCA[i+1])i++;const u=Math.min(1,(p-TOCA[i])/(TOCA[i+1]-TOCA[i]));return{h:p>=1?0:i?4*ALTO[i]*u*(1-u):4.4*(1-u*u),x:-3*(1-Math.min(1,p))**1.9,g:-980*(1-Math.min(1,p))**2.1,s:p>=1||!i?0:Math.max(0,1-u*4)*[0,.17,.1,.05,0][i]}}
 let dando=false;
 function lanzaDados(){
  document.querySelectorAll('canvas.fxcv:not([data-on])').forEach(c=>{c.dataset.on=1;const W=Math.round(c.clientWidth*Math.min(2,devicePixelRatio||1))||300;c.width=c.height=W;const{h,q,t,i,z}=JSON.parse(c.dataset.d),liso=typeof h[q]==='number'&&PUN[h[q]];c.dd={h,t,i,W,t0:performance.now()+i*110+z,g:c.getContext('2d'),fin:mul(gira(0,1,0,(i%2?-27:24)*(liso?1:.6)),ARRIBA[q])}});
  if(!dando){dando=true;requestAnimationFrame(cuadro)}}
 function cuadro(ahora){
  let quedan=false;document.querySelectorAll('canvas.fxcv[data-on]').forEach(c=>{const d=c.dd;if(!d||d.ya)return;const p=calla()?1:Math.max(0,(ahora-d.t0)/DT),f=vuelo(p),e=1/Math.hypot(.3,.2,1);
   pintaDado(d.g,d.W,mul(gira(.3*e,.2*e*(d.i%2?-1:1),-e,f.g*(1+d.i*.13)),d.fin),d.h,d.t);
   c.style.transform=`translate(${(f.x/2.2*100).toFixed(2)}%,${(-f.h/2.2*100).toFixed(2)}%) scale(${(1+f.s).toFixed(3)},${(1-f.s).toFixed(3)})`;
   const s=c.previousElementSibling;if(s){s.style.transform=`translateX(${(f.x/1.3*100).toFixed(1)}%) scale(${(1/(1+f.h*.5)).toFixed(3)})`;s.style.opacity=(1/(1+f.h*.9)).toFixed(3)}
   if(p>=1)d.ya=true;else quedan=true});
  if(quedan)requestAnimationFrame(cuadro);else dando=false}
 const deCaras=(d,tipo)=>d&&typeof d==='object'?{t:d.color||'',l:d.caras&&d.caras.length?d.caras:[1,2,3,4,5,6]}:typeof d==='string'&&/^[1-9]+$/.test(d)?{t:tipo||'',l:[...d].map(Number)}:{t:tipo||'',l:Array.from({length:Math.max(1,+d||6)},(_,i)=>i+1)};
 const cubo=(v,dado=6,tipo='',i=0,tarda=0)=>{
  const{t,l}=deCaras(dado,tipo),[h,q]=seis(l,v);Object.keys(h).forEach(k=>{const x=h[k];if(x&&typeof x==='object')h[k]={s:fuente(x.cara),c:x.c||''}});Object.values(h).forEach(x=>{if(x&&x.s)trae(x.s)});
  setTimeout(lanzaDados,0);setTimeout(lanzaDados,80);return `<div class="fxd ${TONO[t]?t:''}" style="--i:${i}"><i class="so"></i><canvas class="fxcv" data-d="${esc(JSON.stringify({h,q,t,i:+i,z:+tarda}))}"></canvas>${veces(6,k=>`<u style="--x:${(k-2.5)*1.1}em;--y:${-.3-(k%3)*.45}em"></u>`)}</div>`};
 /* el dado de frente y quieto. Sin v: lo que puede salir */
 function plano(dado=6,v,tipo=''){
  const{t,l}=deCaras(dado,tipo),c=tono(t),pu=claro(c)?TINTA:'#fff6dc',n=l.filter(x=>typeof x==='number').sort((a,b)=>a-b),d=v===undefined?null:l.find(x=>x&&typeof x==='object'&&x.id===v);
  const tx=v!==undefined?String(v):n.length===l.length?n[0]===n.at(-1)?''+n[0]:n[0]+'–'+n.at(-1):'?',z=PUN[tx];
  return `<svg class="isd ${TONO[t]?t:''}" viewBox="0 0 100 100" aria-hidden="true"><rect x="7" y="11" width="86" height="86" rx="20" fill="#1b120c"/><rect x="7" y="5" width="86" height="86" rx="20" fill="${d&&d.c?esc(d.c):`rgb(${c.join()})`}" stroke="#1b120c" stroke-width="6"/>${d?`<svg x="17" y="9" width="66" height="79" viewBox="0 0 184 244" preserveAspectRatio="xMidYMax slice"><image href="${esc(fuente(d.cara))}" width="184" height="244"/></svg>`
   :z?z.map(i=>`<circle cx="${26+i%3*24}" cy="${24+Math.floor(i/3)*24}" r="${tx==='1'?13:9.5}" style="fill:${pu}"/>`).join(''):`<text x="50" y="${tx.length>2?58:65}" style="font-size:${tx.length>2?28:50}px;fill:${pu}">${esc(tx)}</text>`}</svg>`}
 function suenaDado(){if(!Sonidos.toques([1,2,3,4].map(k=>TOCA[k]*DT/1000/vel)))[1,2,3,4].forEach(k=>hit(TOCA[k]*DT/1000/vel,.55-.13*(k-1),.1,600+k*230));luego(DT+60,ding)}

 /* ---- el sorteo: las tarjetas pasan deprisa, frenan y la elegida salta al frente ---- */
 const dib=id=>{try{return DIB[id]?DIB[id]():''}catch(e){return''}},carta=j=>`<div class="fxc"><div>${dib(j.id)}</div><b>${esc(j.name)}</b></div>`;
 /* a qué velocidad pasan: la misma curva que la hoja de estilos, para que cada tarjeta suene al pasar */
 const curva=x=>{let a=0,b=1;for(let i=0;i<24;i++){const s=(a+b)/2,X=3*(1-s)**2*s*.14+3*(1-s)*s*s*.24+s**3;X<x?a=s:b=s}const s=(a+b)/2;return 3*(1-s)**2*s*.5+3*(1-s)*s*s+s**3};
 /* la tira que pasa: n tarjetas antes de la elegida (n >= l.length) y dos detrás. Se hace hacia atrás desde la elegida, con barajadas enteras de todos los
    posibles, ella incluida: así pasan todos, y uno repetido no vuelve hasta que han pasado por lo menos otros k */
 function tira(l,j,n){
  const k=Math.max(1,Math.min(4,(l.length-1)>>1)),f=[j],lejos=(x,v)=>!v.some(y=>y.id===x.id);
  while(f.length<n+1){const b=l.slice();do for(let i=b.length-1;i>0;i--){const z=Math.floor(Math.random()*(i+1));[b[i],b[z]]=[b[z],b[i]]}while(!b.slice(0,k).every((x,i)=>lejos(x,f.slice(i-k))));f.push(...b)}
  f.length=n+1;f.reverse();for(let i=0;i<2;i++){const v=l.filter(x=>lejos(x,f.slice(-k)));f.push(v[Math.floor(Math.random()*v.length)])}
  return f}
 /* l: todos los que podían salir; j: el que ha salido, ya sorteado. Las tarjetas pasan deprisa, se van frenando, dudan entre dos y la elegida cae al centro.
    Con dos posibles, la luz salta de una a otra; con uno solo no hay ruleta. Se puede llamar otra vez en el mismo turno: lo anterior se corta entero */
 function sorteo(l,j,titulo,corto){
  l=[...new Map([...l,j].map(x=>[x.id,x])).values()];const cab=`<h2>${esc(titulo)}</h2>`,fin=`<i class="fxfl"></i><strong>${esc(j.name)}</strong>`,golpe=T=>{encoge('h2');encoge('strong');luego(T*.79,()=>hit(0,.35,.12,500));luego(T*.82,()=>{hit(0,.7,.2,900);fanfare()})};
  if(l.length<3){
   const T=l.length>1?3900:2300;if(Math.random()<.5)l.reverse();const e=l.findIndex(x=>x.id===j.id);
   if(!escena('fxsor fxpoc'+(l.length>1?'':' solo'),`${cab}<div class="fxven">${l.map((x,i)=>carta(x).replace('fxc','fxc '+(i===e?'ele':'fxotr'))).join('')}</div>${fin}`,T))return false;
   if(l.length>1){const c=[...document.querySelectorAll('#isfx .fxc')],N=9;for(let i=0;i<N;i++)luego(250+(T*.74-250)*(i/(N-1))**1.7,()=>{c.forEach((x,k)=>x.classList.toggle('fxluz',(N-1-i)%2?k!==e:k===e));hit(0,.2+i*.02,.05,1500-i*70)})}
   golpe(T);return true}
  /* tarda siempre lo mismo; pasan por lo menos todos */
  const N=Math.max(corto?18:28,l.length+4),T=corto?4300:6900,fila=tira(l,j,N);
  if(!escena('fxsor',`${cab}<div class="fxven"><div class="fxrod" style="--n:${N}">${fila.map((x,i)=>i===N?carta(x).replace('fxc','fxc ele'):carta(x)).join('')}</div><b class="fxpu"></b></div>${fin}`,T))return false;
  const rueda=T*.7,van=N-.47+1.5;for(let i=1,p=0;i<van;i++){while(p<1&&curva(p)*van<i)p+=.002;const q=p;luego(q*rueda,()=>hit(0,.16+.16*q,.04,1700-700*q))}
  golpe(T);return true}

 /* ajusta(donde, cuales): cada texto más ancho que su caja se encoge hasta caber, con un 8 % de aire para cuando la animación lo agranda.
    Mide la letra de verdad, así que vale con cualquier nombre. Lo usan también isla.js, tele.js y desempate.js */
 function ajusta(donde,cuales='h2,strong,.q'){if(donde)donde.querySelectorAll(cuales).forEach(e=>{
  const c=e.getBoundingClientRect(),g=document.createRange();if(!c.width||!e.offsetWidth)return;g.selectNodeContents(e);const s=getComputedStyle(e),hay=(e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight))*.92,es=g.getBoundingClientRect().width/c.width*e.offsetWidth;
  if(es>hay*1.01&&es>hay)e.style.fontSize=parseFloat(s.fontSize)*hay/es+'px'})}
 /* un nombre muy largo se encoge hasta caber en una línea */
 function encoge(q){const b=document.querySelector('#isfx '+q),f=parseFloat(getComputedStyle(b).fontSize),c=b.cloneNode(true);c.style.cssText='position:absolute;visibility:hidden;width:max-content;left:0;right:auto;animation:none';b.after(c);const z=innerWidth*.91/c.offsetWidth;c.remove();if(z<1)b.style.fontSize=f*z+'px'}

 /* ---- las dos caras del duelo, y a quién le toca ---- */
 const lado=(x,c)=>`<div class="fxla ${c}" style="--c:${x.c}">${x.cara}<b>${esc(x.n)}</b></div>`;
 /* otros: las caras que pasan antes de que salga la rival */
 function duelo(a,b,otros){
  const tira=otros.length?[...otros,...otros,...otros,b].slice(-6):[b];
  if(!escena('fxdue',`${lado(a,'iz')}<div class="fxla de" style="--c:${b.c}"><div class="fxca"><div style="--n:${tira.length-1}">${tira.map(x=>x.cara).join('')}</div></div><b>${esc(b.n)}</b></div><em>contra</em>`,2300))return false;
  luego(620,()=>hit(0,.9,.5,2600));return true}
 /* a quién le toca: la banda de su color entra de lado, su gente asoma por detrás y al acabar se recoge hacia el panel, donde se queda puesto.
    x: {n, c, gente:[caraSVG…], tira: quién tira, dados: el HTML de sus dados}. No tapa los toques. TURNO_MS: lo que dura */
 const TURNO_MS=3600;
 function turno(x){
  const g=(x.gente&&x.gente.length?x.gente:[x.cara]).slice(0,8);
  if(!escena('fxtur',`<i class="fxve"></i><div class="fxtu1" style="--c:${x.c}"><div class="${x.foto?'fxfo':''}">${x.foto||''}<div class="fxge g${g.length}" style="--g:${g.length}">${g.map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('')}</div></div><div class="fxba"><em>Le toca a</em><b>${esc(x.n)}</b></div>${x.dados||x.tira?`<div class="fxpi">${x.tira&&x.tira!==x.n?`<span>Tira <b>${esc(x.tira)}</b></span>`:''}${x.dados?`<span class="fxda">${x.dados}</span>`:''}</div>`:''}</div>${x.antes?`<p class="fxan">${x.antes}</p>`:''}`,TURNO_MS,null,true))return false;
  encoge('.fxba b');
  hit(.05/vel,.5,.25,700);[523,659,784].forEach((f,i)=>luego(330+i*110,()=>tone(f,.22,'triangle',.16)));return true}

 /* ---- el cartel de madera de cada zona, con su detalle ---- */
 const DET={
  gaviotas:()=>veces(5,i=>`<svg class="fxga" style="--i:${i};top:${8+i*9}%" viewBox="0 0 60 24"><path d="M2 14Q15-2 30 14 45-2 58 14" fill="none" stroke="#1b120c" stroke-width="9" stroke-linecap="round"/><path d="M2 14Q15-2 30 14 45-2 58 14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`),
  regalos:()=>`<div class="fxre">${veces(9,i=>`<i style="--k:${i};--c:${['#c8281c','#f0b428','#1f6f78'][i%3]};--l:${['#f0b428','#c8281c','#fff6dc'][i%3]};--h:${2.6+i*7%4*.45}em"></i>`)}</div>`,
  engranes:()=>veces(5,i=>`<svg class="fxen" style="--i:${i};left:${[-3,13,42,60,75][i]}%;top:${[4,30,-7,24,-4][i]}%;width:${[11,6,8,6.5,10][i]}em" viewBox="-50 -50 100 100"><g stroke="#1b120c" stroke-width="4" stroke-linejoin="round" fill="${i%2?'#c98d3a':'#f0b428'}">${veces(10,k=>`<path d="M-7-46H7L9-34H-9Z" transform="rotate(${k*36})"/>`)}<circle r="36"/><circle r="24" fill="#5a3a2a"/><path d="M-4-30H4V30H-4ZM-30-4V4H30V-4Z"/><circle r="9"/></g></svg>`),
  copos:()=>veces(16,i=>`<i class="fxco" style="left:${3+i*6.1}%;--i:${i%5};--s:${.5+i%4*.22}em"></i>`),
  luces:()=>`<div class="fxlu">${veces(16,i=>`<i style="--i:${i};--h:${Math.sin(i/15*Math.PI*3)**2*2.2}em;background:${['#ff5a3c','#f0b428','#8fd0c8','#7fc25a'][i%4]}"></i>`)}</div>`};
 const zona=(n,d,toca)=>escena('fxzon'+(n.length>11?' largo':''),`${(DET[d]||DET.luces)()}<div class="fxma"><b>${esc(n)}</b></div>`,1500,toca);

 /* ---- el barco: el mar, las olas, el velero y la isla de destino son recortes de los fondos ilustrados. Se piden al empezar la partida ---- */
 const pic=(n,c)=>`<img class="${c}" src="img/corto/isla-${n}.webp" alt="">`;
 const prepara=l=>{['arbol',...(l.length>1?['mar','olas','velero',...l.slice(1).map(x=>x+'-lejos')]:[])].forEach(n=>new Image().src=`img/corto/isla-${n}.webp`)};
 function barco(x,destino,larga,toca,id){
  if(!escena('fxbar'+(larga?'':' corto')+(id==='b'?' noche':'')+(destino.length>14?' largo':''),`${pic('mar','fxmar')}${pic('olas','fxol o1')}${pic(id+'-lejos','fxlej')}<div class="fxna"><div>${pic('velero','')}${x.cara}</div></div>${pic('olas','fxol o2')}<div class="fxma"><b>${esc(destino)}</b></div>`,larga?3000:1000,toca))return false;
  if(larga){[523,659,784].forEach((f,i)=>tone(f,.35,'triangle',.16,.3+i*.16));hit(1.7/vel,.35,.9,500)}else hit(0,.3,.5,600);return true}

 /* ---- la cima. p(x,y): de % del dibujo a píxeles de la pantalla ----
    Se hace de noche, el árbol se enciende en su sitio de abajo arriba, viene al centro y delante sale el equipo entre fuegos */
 /* bolas del árbol, en % de su recorte, y su color */
 const BOLAS=[[35,85,1],[25,80,3],[64,84,1],[76,80,0],[17,76,1],[85,75,0],[39,74,0],[55,73,2],[28,65,1],[70,64,0],[75,58,1],[40,57,0],[51,58,2],[64,49,0],[45,42,2],[69,42,2],[51,38,1],[59,35,0],[47,23,1],[54,23,1]],LUZ=['#ff5a3c','#ffd75e','#6fb4ff','#e8fbff'];
 /* un fuego: chispas en abanico (se abren) y su cola, vencida hacia abajo (caen) */
 const rayos=(c,d)=>{let h='';for(let i=0;i<30;i++){const a=(i+(d?.5:0))/30*Math.PI*2,R=[94,62,80][i%3],X=Math.cos(a),Y=Math.sin(a),q=v=>v.toFixed(1),x=X*R,y=Y*R+(d?34:0);h+=`<path d="M${q(X*R*.42)} ${q(Y*R*.42)}Q${q(X*R*.8)} ${q(Y*R*.8)} ${q(x)} ${q(y)}" stroke="${c[i%2]}" stroke-width="${d?2:2.8}" ${d?'stroke-dasharray="1 7"':''}/><circle cx="${q(x)}" cy="${q(y)}" r="${d?2:3.2}" fill="${d?c[i%2]:'#fffbe8'}"/>`}return`<svg viewBox="-110 -110 220 230" fill="none" stroke-linecap="round">${h}</svg>`};
 const COL=[['#ffd75e','#ff8a3c'],['#ff6a5a','#ffd0c0'],['#8fe3ff','#fff6dc'],['#9bea7c','#ffe98a'],['#ffd75e','#fff6dc'],['#ff9ad0','#ffd75e']];
 /* el árbol encendido, para quien lo necesite */
 const arbol=()=>pic('arbol','')+BOLAS.map(([l,t,k],i)=>`<i class="fxbo" style="left:${l}%;top:${t}%;--i:${i};--k:${LUZ[k]}"></i>`).join('')+'<i class="fxbo es" style="left:50%;top:11%;--i:22;--k:#ffe98a"></i>';
 function victoria(x,p,toca){
  const alto=innerHeight*.52,ancho=alto*495/652,X=(innerWidth-ancho)/2,[a,b]=p(43.125,3.333),[c]=p(56.875,3.333);
  if(!escena('fxvic',`<i class="fxno"></i>${COL.map((k,i)=>`<div class="fxfu" style="left:${[17,83,30,71,12,88][i]}%;top:${[30,24,15,13,17,40][i]}%;--i:${i}"><div>${rayos(k,0)}${rayos(k,1)}</div></div>`).join('')}<div class="fxar" style="left:${X.toFixed(0)}px;top:0;width:${ancho.toFixed(0)}px;height:${alto.toFixed(0)}px;--x:${(a-X).toFixed(0)}px;--y:${b.toFixed(0)}px;--z:${((c-a)/ancho).toFixed(4)}"><svg class="fxra" viewBox="-100 -100 200 200">${veces(12,i=>`<path d="M0 0-9-100H9Z" transform="rotate(${i*30})"/>`)}</svg>${arbol()}</div>${veces(12,i=>`<svg class="fxtu" style="left:${2+i*8.4}%;--i:${i%6};--g:${az(200,520).toFixed(0)}deg" viewBox="0 0 60 34"><path d="M4 8h52v20H4Z" fill="#e2b062" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/><g fill="#fff3d3"><ellipse cx="18" cy="16" rx="6" ry="4"/><ellipse cx="38" cy="20" rx="6" ry="4"/></g></svg>`)}<div class="fxeq n${x.gente.length>8?'c':x.gente.length>4?'b':x.gente.length>1?'a':'s'}" style="--c:${x.c};--m:${Math.ceil(x.gente.length/2)}"><h2>¡${esc(x.n)}!</h2><div>${x.gente.map(([c,n],i)=>`<span style="--i:${i}">${c}<b>${esc(n)}</b></span>`).join('')}</div><p>${x.gente.length>1?'¡Habéis llegado a la cima!':'¡Ha llegado a la cima!'}</p></div>`,6400,toca))return false;
  document.querySelectorAll('.fxeq span b').forEach(b=>b.style.maxWidth=b.offsetWidth+'px');ajusta(document.querySelector('.fxeq'),'h2,span b');
  [0,.45,.9,1.4,1.9,2.4].forEach((s,i)=>luego(2100+s*1000,()=>hit(0,.45,.5,1800+i*300)));luego(2500,fanfare);return true}
 return{dib,arbol,prepara,sorteo,duelo,turno,zona,barco,victoria,ajusta,cubo,plano,DADO_MS:DT,TURNO_MS,tira,suenaDado,quita,velocidad:v=>vel=Math.max(1,v),hay:()=>!!document.getElementById('isfx')}
})();
