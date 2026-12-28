/* ================= TRINEOS, BOLOS Y SUMO: las cuentas =================
   Funciones puras, sin pantalla ni red, como golf-motor.js. Siempre dan lo mismo con lo mismo, así que la tele y los móviles guardan solo lo que hace la gente
   (sus toques o su tiro) y lo vuelven a calcular. Pruebas: node pruebas/fiesta.cjs */
const FiestaMotor=(()=>{
 const azar=s=>{let a=s|0;return()=>{a=a*1664525+1013904223|0;return(a>>>0)/4294967296}},DT=1/60;

 /* ---- TRINEOS ---- tres carriles (0, 1 y 2). Una pista: {l: largo, o: [[dónde, carril, qué]]}. r árbol o roca: hay que esquivarlo; v tronco: se salta o se esquiva; t turbo.
    Los toques: [[paso, qué]], con 0 izquierda, 1 derecha y 2 salto. Un paso es 1/60 de segundo */
 const Trineo={V:17,TOPE:47,SALTO:.68,LARGO:600,
  pista(sem,ronda=1){
   const R=azar(sem),o=[];let y=34,libre=1;const paso=[25,22.5,20.5][Math.min(3,ronda)-1],di=()=>Math.floor(R()*3);
   while(y<this.LARGO-26){const q=R(),pr=y/this.LARGO;
    if(q<.27)[0,1,2].forEach(c=>o.push([y,c,'v']));/* de lado a lado: a saltar */
    else if(q<.62){/* un solo hueco, a un carril como mucho del anterior */let h=libre+(R()<.5?-1:1);if(h<0||h>2)h=1;libre=h;[0,1,2].forEach(c=>{if(c!==h)o.push([y,c,R()<.3?'v':'r'])})}
    else if(q<.82){const c=di();o.push([y,c,'r']);if(R()<.55)o.push([y+1,(c+1+Math.floor(R()*2))%3,'t'])}
    else o.push([y,di(),'t']);
    y+=paso*(1.12-.27*pr)*(.9+R()*.25)}
   return{l:this.LARGO,o:o.map(([a,b,c])=>[+a.toFixed(1),b,c])}},
  sale:()=>({n:0,s:0,v:0,c:1,x:1,z:0,sa:0,tu:0,no:0,ch:0,fin:0,i:0,k:0}),
  /* avanza `e` hasta el paso n. to: los toques, en orden */
  hasta(p,to,e,n){const D=DT,V=this.V;
   while(e.n<n&&!e.fin){
    while(e.k<to.length&&to[e.k][0]<=e.n){const q=to[e.k++][1];if(q===2){if(!e.sa&&!e.no)e.sa=this.SALTO}else e.c=Math.max(0,Math.min(2,e.c+(q?1:-1)))}
    e.n++;const d=e.c-e.x;e.x+=Math.sign(d)*Math.min(Math.abs(d),D*6.5);if(e.sa)e.sa=Math.max(0,e.sa-D);if(e.tu)e.tu=Math.max(0,e.tu-D);if(e.no)e.no=Math.max(0,e.no-D);e.z=e.sa?Math.sin((1-e.sa/this.SALTO)*Math.PI)*1.5:0;
    const m=V*(e.tu?1.5:1);e.v+=Math.max(-26*D,Math.min((e.tu?40:13)*D,m-e.v));const a=e.s;e.s+=e.v*D;
    while(e.i<p.o.length&&p.o[e.i][0]<=a)e.i++;
    for(let j=e.i;j<p.o.length&&p.o[j][0]<=e.s;j++){const[,c,q]=p.o[j];if(Math.abs(e.x-c)>.55)continue;if(q==='t'){if(!e.z||e.z<.5)e.tu=1.3}else if(!e.no&&(q==='r'||e.z<.35)){e.v=V*.22;e.no=1;e.tu=0;e.ch++;e.sa=0}}
    if(e.s>=p.l)e.fin=+(e.n*D-(e.s-p.l)/Math.max(1,e.v)).toFixed(3)}
   return e},
  /* cómo acaba quien ha tocado eso: {fin: segundos, o 0; s: hasta dónde; ch: choques} */
  acaba(p,to){const e=this.hasta(p,to,this.sale(),Math.round(this.TOPE/DT));return{fin:e.fin,s:+Math.min(p.l,e.s).toFixed(1),ch:e.ch}},
  limpia:l=>Array.isArray(l)&&l.length<500&&l.every((x,i)=>Array.isArray(x)&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<4e3&&[0,1,2].includes(x[1])&&(!i||x[0]>=l[i-1][0]))?l.map(x=>[x[0],x[1]]):null};

 /* ---- BOLOS ---- la pista mide 2·AN de ancho; se tira desde y=0 y el primer bolo está en Y1. Un tiro: {x: desde dónde (-1 a 1), a: ángulo, f: fuerza (0 a 1), e: efecto (-1 a 1)} */
 const Bolos={AN:.8,Y1:13,RB:.2,RP:.07,FONDO:15.2,
  bolos(){const l=[];for(let f=0;f<4;f++)for(let i=0;i<=f;i++)l.push([(i-f/2)*.42,this.Y1+f*.364]);return l},
  sale(t,pie){const f=6.5+t.f*6.5;return{t:0,b:{x:t.x*(this.AN-this.RB),y:0,vx:Math.sin(t.a)*f,vy:Math.cos(t.a)*f,canal:0,e:t.e},p:this.bolos().map(([x,y],i)=>({x,y,vx:0,vy:0,cae:pie&&!pie[i]?-1:0,x0:x,y0:y})),fin:0,suena:0}},
  pasito(s){
   if(s.fin)return s;const D=1/120,b=s.b,{AN,RB,RP}=this;s.t+=D;s.suena=0;
   if(!b.canal){b.vx+=b.e*2.1*D*Math.min(1,b.y/5);if(Math.abs(b.x)>AN-.04&&b.y<this.Y1+1.4){b.canal=Math.sign(b.x);b.vx=0;b.x=b.canal*(AN+.16)}}
   b.vy=Math.max(2.5,b.vy-.35*D);b.x+=b.vx*D;b.y+=b.vy*D;
   const cho=(p,q,mp,mq,r)=>{const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>=r||!d)return 0;const nx=dx/d,ny=dy/d,v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;const j=r-d;p.x-=nx*j*mq/(mp+mq);p.y-=ny*j*mq/(mp+mq);q.x+=nx*j*mp/(mp+mq);q.y+=ny*j*mp/(mp+mq);if(v<=0)return 0;const i=1.72*v/(1/mp+1/mq);p.vx-=i/mp*nx;p.vy-=i/mp*ny;q.vx+=i/mq*nx;q.vy+=i/mq*ny;return v};
   const P=s.p;P.forEach((p,i)=>{if(p.cae<0)return;if(!b.canal&&b.y<this.FONDO+1){const v=cho(b,p,5,1,RB+RP);if(v>.25){if(!p.cae)p.cae=s.t;s.suena=Math.max(s.suena,v)}}
    for(let j=i+1;j<P.length;j++){const q=P[j];if(q.cae<0||!p.cae&&!q.cae)continue;/* tumbado barre más que de pie */const v=cho(p,q,1,1,RP*(p.cae&&q.cae?2:2.4));if(v>.3){if(!p.cae)p.cae=s.t;if(!q.cae)q.cae=s.t;s.suena=Math.max(s.suena,v*.6)}}});
   P.forEach(p=>{if(p.cae<=0)return;const v=Math.hypot(p.vx,p.vy),k=v?Math.max(0,1-3.2*D/v):0;p.vx*=k;p.vy*=k;p.x+=p.vx*D;p.y+=p.vy*D;if(Math.abs(p.x)>AN+.3){p.x=Math.sign(p.x)*(AN+.3);p.vx*=-.45}if(p.y>this.FONDO){p.y=this.FONDO;p.vy*=-.3}});
   if(b.y>this.FONDO+1&&(P.every(p=>p.cae<=0||Math.hypot(p.vx,p.vy)<.15)||s.t>7))s.fin=1;return s},
  /* lo que queda en pie, 1 o 0 por bolo, y cuánto dura */
  tira(t,pie){const s=this.sale(t,pie);while(!s.fin)this.pasito(s);return{pie:s.p.map(p=>p.cae===0?1:0),t:+s.t.toFixed(2)}},
  limpia:v=>v&&['x','a','f','e'].every(k=>Number.isFinite(v[k]))?{x:+Math.max(-1,Math.min(1,v.x)).toFixed(3),a:+Math.max(-.16,Math.min(.16,v.a)).toFixed(4),f:+Math.max(0,Math.min(1,v.f)).toFixed(3),e:+Math.max(-1,Math.min(1,v.e)).toFixed(3)}:null};

 /* ---- SUMO ---- todos salen disparados a la vez sobre una placa de hielo que encoge en cada turno. g: [{id,x,y,r,m}]. tiros: {id:{a,f}}. t: el turrón gordo, [x,y] o nada */
 const Sumo={TURNOS:6,VM:12.5,FR:3,R0:n=>5.6+n*.28,radio(n,t){return this.R0(n)*(1-(1-[1,.86,.73,.6,.48,.36][Math.min(6,t)-1])*(1+Math.max(0,n-8)*.035))},
  sale(g,tiros,R,turron){return{t:0,R,tu:turron||null,come:'',suena:0,fin:0,g:g.map(p=>{const v=tiros[p.id];return{...p,vx:v?Math.sin(v.a)*v.f*this.VM:0,vy:v?Math.cos(v.a)*v.f*this.VM:0,cae:0,de:'',dt:-9}})}},
  pasito(s){
   if(s.fin)return s;const D=1/120,G=s.g;s.t+=D;s.suena=0;let quieto=true;
   for(const p of G){if(p.cae){continue}const v=Math.hypot(p.vx,p.vy),k=v?Math.max(0,1-this.FR*D/v):0;p.vx*=k;p.vy*=k;p.x+=p.vx*D;p.y+=p.vy*D;if(v>.05)quieto=false;
    if(s.tu&&Math.hypot(p.x-s.tu[0],p.y-s.tu[1])<p.r+.45){s.tu=null;s.come=p.id;p.r=.92;p.m=2.4}}
   for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const p=G[i],q=G[j];if(p.cae||q.cae)continue;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||.001,r=p.r+q.r;if(d>=r)continue;const nx=dx/d,ny=dy/d,v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny,o=r-d,mt=p.m+q.m;p.x-=nx*o*q.m/mt;p.y-=ny*o*q.m/mt;q.x+=nx*o*p.m/mt;q.y+=ny*o*p.m/mt;
    if(v>0){const f=1.95*v/(1/p.m+1/q.m);const ep=Math.hypot(p.vx,p.vy),eq=Math.hypot(q.vx,q.vy);p.vx-=f/p.m*nx;p.vy-=f/p.m*ny;q.vx+=f/q.m*nx;q.vy+=f/q.m*ny;if(v>.6){if(ep>=eq||p.m>q.m){q.de=p.id;q.dt=s.t}if(eq>=ep||q.m>p.m){p.de=q.id;p.dt=s.t}s.suena=Math.max(s.suena,v)}}}
   for(const p of G)if(!p.cae&&Math.hypot(p.x,p.y)>s.R){p.cae=s.t;s.suena=Math.max(s.suena,3)}
   if(quieto||s.t>8)s.fin=1;return s},
  /* {g: cómo quedan, come: quién se come el turrón, t} */
  empuja(g,tiros,R,turron){const s=this.sale(g,tiros,R,turron);while(!s.fin)this.pasito(s);return{t:+s.t.toFixed(2),come:s.come,g:s.g.map(p=>({id:p.id,x:+p.x.toFixed(3),y:+p.y.toFixed(3),r:p.r,m:p.m,cae:+p.cae.toFixed(3),de:p.cae&&s.t&&p.de?p.de:''}))}},
  corro(ids){const n=ids.length,R=this.R0(n)*.62;return ids.map((id,i)=>{const a=i/n*Math.PI*2+Math.PI;return{id,x:+(Math.sin(a)*R).toFixed(3),y:+(Math.cos(a)*R).toFixed(3),r:.62,m:1}})}};
 /* ---- LOS VASOS ---- v vasos en 1, 2 o 3 filas. s: los pasos; cada uno son una o varias parejas de sitios que se cruzan a la vez. b: en qué vaso empieza cada bola.
    Tiempos en milisegundos: hasta VE se ven las bolas, en BAJA bajan los vasos y en T0 empiezan los cruces. */
 const Vasos={VE:3000,BAJA:450,T0:3900,DX:1.5,DY:3,
  cuantos(n){return n<=3?5:n<=5?n+2:n<=12?Math.ceil((n+2)/2)*2:18},
  rejilla:v=>{const f=v<=7?1:v<=14?2:3;return[v/f,f]},
  sitio(v,i){const[c,f]=this.rejilla(v);return[(i%c-(c-1)/2)*this.DX,(Math.floor(i/c)-(f-1)/2)*this.DY]},
  /* r: de 1 a 3, cada una más larga y más rápida */
  mezcla(v,r,n,R=Math.random){
   const[c,f]=this.rejilla(v),pasos=[7,10,13][r-1],ms=[720,540,410][r-1],lejos=Math.min(c-1,r===1?2:3),par=Math.min(Math.floor(c/2),(v<=5?1:v<=10?2:3)-(r===1&&v<=10?1:0))||1;let mejor=null;
   for(let k=0;k<80;k++){
    const b=Array.from({length:v},(_,i)=>i).sort(()=>R()-.5).slice(0,n),s=[];let ult='';
    for(let p=0;p<pasos;p++){/* las parejas de un mismo paso van en columnas distintas, para que no choquen */const l=[];let x=0;while(l.length<par&&x++<60){const col=Math.floor(R()*c),fi=Math.floor(R()*f);let a=fi*c+col,q;if(f>1&&R()<.38){const g=fi+(R()<.5?1:-1);if(g<0||g>=f)continue;q=g*c+col}else{const d=1+Math.floor(R()*lejos);if(col+d>=c)continue;q=a+d}const u=[a,q].sort((x,y)=>x-y),de=Math.min(u[0]%c,u[1]%c),ha=Math.max(u[0]%c,u[1]%c);if(ult.includes('|'+u+'|')||l.some(o=>{const y=Math.min(o[0]%c,o[1]%c),z=Math.max(o[0]%c,o[1]%c);/* dos cruces de arriba abajo necesitan una columna libre entre medias */const j=de===ha&&y===z?1:0;return !(ha+j<y||de-j>z)}))continue;l.push(u)}ult='|'+l.join('|')+'|';s.push(l)}
    /* que se mueva la bola de todos, y más o menos lo mismo */const m=b.map(()=>0),pos=[...b];s.forEach(l=>l.forEach(([a,q])=>pos.forEach((x,i)=>{if(x===a||x===q){pos[i]=x===a?q:a;m[i]++}})));const no=Math.min(...m)*3-Math.max(...m);if(!mejor||no>mejor.no)mejor={no,b,s,m}}
   return{b:mejor.b,s:mejor.s,ms,m:mejor.m,fin:this.T0+pasos*ms+200}},
  /* en qué sitio acaba el vaso que empieza en cada uno, tras los primeros n pasos */
  acaba(d,n=1e9){const p=Array.from({length:d.v},(_,i)=>i);d.s.slice(0,n).forEach(l=>l.forEach(([a,q])=>p.forEach((x,i)=>{if(x===a)p[i]=q;else if(x===q)p[i]=a})));return p},
  /* dónde está cada vaso en el momento t: {x,y,g}. Al cruzarse, uno pasa por delante y el otro por detrás */
  en(d,t){const u=(t-this.T0)/d.ms,n=Math.max(0,Math.min(d.s.length,Math.floor(u))),p=this.acaba(d,n),l=u>0&&d.s[n]||[],k0=Math.max(0,Math.min(1,(u-n)/.94)),k=k0*k0*(3-2*k0)*Math.PI;
   return p.map(i=>{const o=l.find(o=>o.includes(i)),[x,y]=this.sitio(d.v,i);if(!o)return{x,y,g:0};const[X,Y]=this.sitio(d.v,o[0]===i?o[1]:o[0]),cx=(x+X)/2,cy=(y+Y)/2,hx=x-cx,hy=y-cy,L=Math.hypot(hx,hy),b=L<.8||!hx?.68:1.25,c=Math.cos(k),s=Math.sin(k)*b;return{x:cx+hx*c-hy/L*s,y:cy+hy*c+hx/L*s,g:Math.sin(k)*Math.sign(hx||1)}})}};
 return{azar,DT,Trineo,Bolos,Sumo,Vasos}
})();
if(typeof module!=='undefined')module.exports=FiestaMotor;
