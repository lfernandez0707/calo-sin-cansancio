/* ================= TRINEOS, BOLOS Y SUMO: las cuentas =================
   Funciones puras, sin pantalla ni red, como golf-motor.js. Siempre dan lo mismo con lo mismo, así que la tele y los móviles guardan solo lo que hace la gente
   (sus toques o su tiro) y lo vuelven a calcular. Pruebas: node pruebas/fiesta.cjs */
const FiestaMotor=(()=>{
 const azar=s=>{let a=s|0;return()=>{a=a*1664525+1013904223|0;return(a>>>0)/4294967296}},DT=1/60;

 /* ---- TRINEOS ---- tres carriles (0, 1 y 2). Una pista: {l: largo, o: [[dónde, carril, qué]], tr: [[dónde empieza, tramo]]}. r árbol o roca: hay que esquivarlo; v tronco: se salta o se esquiva; t flecha.
    Los toques: [[paso, qué]], con 0 izquierda, 1 derecha y 2 salto. Un paso es 1/60 de segundo.
    La ayuda no mira a los rivales (la tele y el móvil no los ven igual): quien va por detrás de una liebre de ritmo fijo baja con viento a favor, más cuanto más lejos. Así un choque duele,
    pero se puede remontar, y la liebre nunca alcanza a quien no se choca. Tramos: mixto, eslalon (un hueco que va y viene), troncos (a saltar seguido) y flechas (el carril rápido tiene premio y obstáculos) */
 const Trineo={V:17,TOPE:47,SALTO:.68,LARGO:600,LIEBRE:15.2,AYUDA:.25,TURBO:1.55,
  pista(sem,ronda=1){
   const R=azar(sem),o=[],L=this.LARGO,paso=[25,22.5,20.5][Math.min(3,ronda)-1],di=()=>Math.floor(R()*3),tr=[];let y=34,libre=1;
   /* el primero, tranquilo, y el último, de flechas, para que se decida al final; los de en medio cambian con la semilla */
   const med=['eslalon','troncos','mixto'].sort(()=>R()-.5),orden=['mixto',...med.slice(0,ronda>1?3:2),'flechas'],lt=(L-60)/orden.length;
   const hueco=()=>{let h=libre+(R()<.5?-1:1);if(h<0||h>2)h=1;libre=h;return h};
   while(y<L-26){const k=Math.min(orden.length-1,Math.floor((y-34)/lt)),t=orden[k],q=R(),pr=y/L;if(!tr.length||tr.at(-1)[1]!==t)tr.push([+y.toFixed(1),t]);let sig=paso*(1.12-.27*pr)*(.9+R()*.25);
    if(t==='mixto'){
     if(q<.27)[0,1,2].forEach(c=>o.push([y,c,'v']));/* de lado a lado: a saltar */
     else if(q<.62){const h=hueco();[0,1,2].forEach(c=>{if(c!==h)o.push([y,c,R()<.3?'v':'r'])})}
     else if(q<.82){const c=di();o.push([y,c,'r']);if(R()<.55)o.push([y+1,(c+1+Math.floor(R()*2))%3,'t'])}
     else o.push([y,di(),'t'])}
    else if(t==='eslalon'){/* un solo hueco, siempre en otro carril: hay que ir de lado a lado */const h=hueco();[0,1,2].forEach(c=>{if(c!==h)o.push([y,c,'r'])});sig*=.78}
    else if(t==='troncos'){[0,1,2].forEach(c=>o.push([y,c,'v']));sig=Math.max(21,sig*.85)}
    else{/* el carril de las flechas lleva obstáculos de vez en cuando: hay que salir y volver */const c=tr.at(-1).c??(tr.at(-1).c=di());if(q<.3){o.push([y,c,'r']);o.push([y+7,c,'t'])}else{o.push([y,c,'t']);if(q>.7)o.push([y+2,(c+1+Math.floor(R()*2))%3,'r'])}sig*=.8}
    y+=sig}
   return{l:L,tr:tr.map(([a,b])=>[a,b]),o:o.map(([a,b,c])=>[+a.toFixed(1),b,c])}},
  sale:()=>({n:0,s:0,v:0,c:1,x:1,z:0,sa:0,tu:0,no:0,ch:0,fin:0,i:0,k:0,ay:0}),
  /* por dónde va la liebre en el paso n */
  liebre(n){return Math.max(0,this.LIEBRE*(n*DT-1.1))},
  /* avanza `e` hasta el paso n. to: los toques, en orden */
  hasta(p,to,e,n){const D=DT,V=this.V;
   while(e.n<n&&!e.fin){
    while(e.k<to.length&&to[e.k][0]<=e.n){const q=to[e.k++][1];if(q===2){if(!e.sa&&!e.no)e.sa=this.SALTO}else e.c=Math.max(0,Math.min(2,e.c+(q?1:-1)))}
    e.n++;const d=e.c-e.x;e.x+=Math.sign(d)*Math.min(Math.abs(d),D*6.5);if(e.sa)e.sa=Math.max(0,e.sa-D);if(e.tu)e.tu=Math.max(0,e.tu-D);if(e.no)e.no=Math.max(0,e.no-D);e.z=e.sa?Math.sin((1-e.sa/this.SALTO)*Math.PI)*1.5:0;
    const at=this.liebre(e.n)-e.s;e.ay=at>2?+Math.min(this.AYUDA,(at-2)*.025).toFixed(3):0;
    const m=V*(e.tu?this.TURBO:1)*(1+e.ay);e.v+=Math.max(-26*D,Math.min((e.tu?40:13+e.ay*30)*D,m-e.v));const a=e.s;e.s+=e.v*D;
    while(e.i<p.o.length&&p.o[e.i][0]<=a)e.i++;
    for(let j=e.i;j<p.o.length&&p.o[j][0]<=e.s;j++){const[,c,q]=p.o[j];if(Math.abs(e.x-c)>.55)continue;if(q==='t'){if(!e.z||e.z<.5)e.tu=1.5}else if(!e.no&&(q==='r'||e.z<.35)){e.v=V*.1;e.no=1.1;e.tu=0;e.ch++;e.sa=0}}
    if(e.s>=p.l)e.fin=+(e.n*D-(e.s-p.l)/Math.max(1,e.v)).toFixed(3)}
   return e},
  /* cómo acaba quien ha tocado eso: {fin: segundos, o 0; s: hasta dónde; ch: choques} */
  acaba(p,to){const e=this.hasta(p,to,this.sale(),Math.round(this.TOPE/DT));return{fin:e.fin,s:+Math.min(p.l,e.s).toFixed(1),ch:e.ch}},
  /* dónde iba cada uno en el paso n: para la foto de la meta */
  en(p,to,n){return+Math.min(p.l+4,this.hasta(p,to,this.sale(),n).s).toFixed(2)},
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

 /* ---- SUMO ---- en directo: cada luchador anda con dos piernas. La derecha empuja hacia delante y lo gira un poco a la izquierda; la izquierda, al revés. Alternando se va
    recto y deprisa; repitiendo la misma se gira. El hielo se rompe por el borde cada pocos segundos hasta que no caben dos.
    Todo el estado es un objeto {t, e: trozo de hielo, g:[luchadores], tu: turrón}, que vive en G.d.f: así sobrevive a recargar la tele. Rumbo h: 0 es arriba, y crece hacia la derecha.
    Ajustes: GIRO, lo que gira cada paso; PASO, lo que empuja; COJO, lo que empuja repetir pierna; ENTRE, segundos entre pasos para que empujen del todo; ROCE, lo que frena el hielo;
    CHOQUE, lo que sale despedido el otro; AYUDA, cuánto endereza solo hacia el rival que tiene delante; SUELTO, segundos en los que un empujón te puede tirar.
    Quien cae al agua antes de VUELTA nada NADA segundos (pisando, algo menos, hasta NADA_MIN) y vuelve al hielo por el sitio más libre, sin chocar durante INMUNE. Desde VUELTA, caer es quedarse fuera y el hielo se rompe más seguido */
 const Sumo={GIRO:.34,PASO:1.5,COJO:.4,ENTRE:.18,MIN:.07,ROCE:1.75,CHOQUE:1.9,AYUDA:.22,SUELTO:1.1,DT:1/60,CORTES:[8,14,20,23,26,29],FIN:.55,TOPE:34,TURRON:[9,24],VUELTA:20.5,NADA:3,NADA_MIN:1.5,INMUNE:1.2,
  R0:n=>5.2+n*.27,radio(n,e){return e>=6?this.FIN:this.R0(n)*(1-(1-[1,.87,.75,.62,.48,.33][e])*(1+Math.max(0,n-8)*.03))},
  corro(ids){const n=ids.length,R=this.R0(n)*.62;return ids.map((id,i)=>{const a=i/n*Math.PI*2+Math.PI;return{id,x:+(Math.sin(a)*R).toFixed(3),y:+(Math.cos(a)*R).toFixed(3),h:+Math.atan2(-Math.sin(a),-Math.cos(a)).toFixed(3),vx:0,vy:0,r:.62,m:1,u:-1,tp:-9,n:0,cae:0,rota:0,de:'',dt:-9,vu:0,in:0}})},
  /* w: los dos sitios donde saldrá el turrón gordo */
  crea(ids,w=[[0,0],[0,0]]){return{t:0,e:0,n:ids.length,w,tu:null,k:0,come:'',g:this.corro(ids)}},
  vivos:s=>s.g.filter(p=>!p.cae),
  /* en pie o nadando de vuelta */
  siguen:s=>s.g.filter(p=>!p.cae||p.vu),
  /* una pisada: 0 izquierda, 1 derecha. false si aún no puede */
  pisa(s,id,q){
   const p=s.g.find(p=>p.id===id);if(!p)return true;if(p.cae){if(p.vu)p.vu=+Math.max(p.cae+this.NADA_MIN,p.vu-.1).toFixed(4);return true}const d=s.t-p.tp;if(d<this.MIN-1e-6)return false;
   const l=Math.min(1,d/this.ENTRE),f=this.PASO*l*(p.u===q?this.COJO:1),gi=this.GIRO*(.1+.9*l);p.h+=(q?-1:1)*gi;
   /* si tiene un rival delante, el cuerpo se le va un poco hacia él */
   let b=null,bd=.8;for(const o of s.g){if(o===p||o.cae||Math.hypot(o.x-p.x,o.y-p.y)>5)continue;/* se mira desde el rumbo de en medio, no desde el ladeado */const a=Math.atan2(o.x-p.x,o.y-p.y)-(p.h+(q?.5:-.5)*gi),w=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(w)<bd){bd=Math.abs(w);b=w}}
   if(b!==null&&p.u!==q)p.h+=b*this.AYUDA;const me=p.h+(q?.5:-.5)*gi;/* empuja hacia el rumbo de en medio: así, alternando, va recto */
   p.vx+=Math.sin(me)*f;p.vy+=Math.cos(me)*f;p.h=+Math.atan2(Math.sin(p.h),Math.cos(p.h)).toFixed(3);p.u=q;p.tp=s.t;p.n++;return true},
  /* un paso de reloj. Devuelve lo que ha sonado: {golpe: con qué fuerza, cae:[ids], rompe, come, sale} */
  pasito(s){
   const D=this.DT,G=s.g,o={golpe:0,cae:[],vuelve:[]};s.t=+(s.t+D).toFixed(4);const k=Math.exp(-this.ROCE*D);
   if(s.k<2&&s.t>=this.TURRON[s.k]){s.tu=s.w[s.k].map(v=>v*(s.k?.45:1));s.k++;o.sale=1}
   if(s.e<this.CORTES.length&&s.t>=this.CORTES[s.e]){s.e++;o.rompe=1}const R=this.radio(s.n,s.e);
   for(const p of G)if(p.cae&&p.vu&&s.t>=p.vu)this.sube(s,p,R,o);
   for(const p of G){if(p.cae)continue;p.vx*=k;p.vy*=k;p.x+=p.vx*D;p.y+=p.vy*D;if(s.tu&&Math.hypot(p.x-s.tu[0],p.y-s.tu[1])<p.r+.45){s.tu=null;s.come=p.id;p.r=.86;p.m=2;o.come=p.id}}
   for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const p=G[i],q=G[j];if(p.cae||q.cae||p.in>s.t||q.in>s.t)continue;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||.001,r=p.r+q.r;if(d>=r)continue;const nx=dx/d,ny=dy/d,vp=p.vx*nx+p.vy*ny,vq=-(q.vx*nx+q.vy*ny),v=vp+vq,l=r-d,mt=p.m+q.m;p.x-=nx*l*q.m/mt;p.y-=ny*l*q.m/mt;q.x+=nx*l*p.m/mt;q.y+=ny*l*p.m/mt;if(v<=0)continue;
    /* quien va más lanzado empuja más de lo que recibe */const f=v/(1/p.m+1/q.m),fq=f*(vp>=vq?this.CHOQUE:1)*1.35,fp=f*(vq>=vp?this.CHOQUE:1)*1.35;p.vx-=fp/p.m*nx;p.vy-=fp/p.m*ny;q.vx+=fq/q.m*nx;q.vy+=fq/q.m*ny;
    if(v>.5){if(vp>=vq*.8){q.de=p.id;q.dt=s.t}if(vq>=vp*.8){p.de=q.id;p.dt=s.t}o.golpe=Math.max(o.golpe,v)}}
   for(const p of G){if(p.cae)continue;let l=Math.hypot(p.x,p.y);/* andando no se cae nadie: se frena en el borde. Al agua se va por un empujón de hace nada o porque se rompe el hielo */if(l>R-.08&&!o.rompe&&s.t-p.dt>this.SUELTO){const a=p.x/l,b=p.y/l,v=p.vx*a+p.vy*b;if(v>0){p.vx-=a*v;p.vy-=b*v}p.x=a*(R-.08);p.y=b*(R-.08);l=R-.08}if(l>R){p.cae=s.t;p.rota=o.rompe?1:0;p.lj=+l.toFixed(2);if(s.t-p.dt>2.5)p.de='';p.vu=s.t<this.VUELTA?+(s.t+this.NADA).toFixed(4):0;o.cae.push(p.id)}['x','y','vx','vy'].forEach(c=>p[c]=+p[c].toFixed(4))}
   return o},
  /* vuelve al hielo, quieto y mirando al centro, por el sitio más lejos de los que están en pie */
  sube(s,p,R,o){const v=this.vivos(s);let mx=-1,a0=0;for(let i=0;i<16;i++){const a=i/16*Math.PI*2+s.t,x=Math.sin(a)*R*.55,y=Math.cos(a)*R*.55,d=v.reduce((m,q)=>Math.min(m,Math.hypot(q.x-x,q.y-y)),99);if(d>mx){mx=d;a0=a}}
   Object.assign(p,{x:+(Math.sin(a0)*R*.55).toFixed(4),y:+(Math.cos(a0)*R*.55).toFixed(4),vx:0,vy:0,h:+Math.atan2(-Math.sin(a0),-Math.cos(a0)).toFixed(3),cae:0,vu:0,de:'',dt:-9,in:+(s.t+this.INMUNE).toFixed(4)});o.vuelve.push(p.id)},
  /* si el único que sigue está nadando, se le espera: no puede ganar quien ya está fuera */
  acabado(s){const v=this.siguen(s);return v.length<2&&!v.some(p=>p.cae)||s.t>=this.TOPE},
  /* de más a menos: quien sigue en pie, por lo cerca que está del centro; los demás, por lo que han aguantado */
  orden(s){return Object.fromEntries(s.g.map(p=>[p.id,+(p.cae?p.cae-(p.lj||0)*.001:1e4-Math.hypot(p.x,p.y)).toFixed(4)]))},
  /* solo cuenta a quien se queda fuera: quien nada de vuelta no */
  empujes(s){const o={};s.g.forEach(p=>{if(p.cae&&!p.vu&&p.de&&p.de!==p.id)o[p.de]=(o[p.de]||0)+1});return o}};
 /* ---- LOS VASOS ---- v vasos en 1, 2 o 3 filas. s: los pasos; cada uno son una o varias parejas de sitios que se cruzan a la vez.
    am: en cada paso, las parejas que hacen el amago (empiezan a cruzarse y vuelven). mt: lo que dura cada paso. b: en qué vaso empieza cada bola.
    Tiempos en milisegundos: hasta VE se ven las bolas, en BAJA bajan los vasos y en T0 empiezan los cruces. MS y PASOS: lo que dura cada cruce y cuántos hay en cada ronda.
    LEJOS: hasta cuántas columnas salta un cruce; a más ritmo, más cerca, para que se pueda seguir sin saltos (por lo mismo, por debajo de 300 ms no se cruzan filas). */
 const Vasos={VE:3000,BAJA:450,T0:3900,DX:1.5,DY:3,MS:[500,350,250],PASOS:[9,13,18],LEJOS:[2,2,1],
  /* un vaso por jugador y como mínimo 4; en dos filas, par, y en tres, 18 */
  cuantos(n){return n<=4?4:n<=7?n:n<=14?Math.ceil(n/2)*2:18},
  rejilla:v=>{const f=v<=7?1:v<=14?2:3;return[v/f,f]},
  sitio(v,i){const[c,f]=this.rejilla(v);return[(i%c-(c-1)/2)*this.DX,(Math.floor(i/c)-(f-1)/2)*this.DY]},
  /* r: de 1 a 3, cada una más rápida. Para engañar sin hacer trampa, casi siempre se mueve un vaso con bola, y en las dos primeras hay algún amago */
  mezcla(v,r,n,R=Math.random){
   const[c,f]=this.rejilla(v),pasos=this.PASOS[r-1],ms=this.MS[r-1],lejos=Math.min(c-1,this.LEJOS[r-1]),par=Math.min(Math.floor(c/2),(v<=5?1:v<=10?2:3)-(r===1&&v<=10?1:0))||1;let mejor=null;
   for(let k=0;k<80;k++){
    const b=Array.from({length:v},(_,i)=>i).sort(()=>R()-.5).slice(0,n),pos=[...b],s=[],am=[],mt=[];let ult='';
    /* una pareja que no choque con las que ya van en el paso: en columnas distintas, y dos cruces de arriba abajo con una columna libre entre medias */
    const pareja=(l,bola)=>{for(let x=0;x<60;x++){const de0=bola&&R()<.65?pos[Math.floor(R()*pos.length)]:Math.floor(R()*v),col=de0%c,fi=Math.floor(de0/c);let a=fi*c+col,q;if(f>1&&ms>=300&&R()<.38){const g=fi+(R()<.5?1:-1);if(g<0||g>=f)continue;q=g*c+col}else{const d=(1+Math.floor(R()*lejos))*(R()<.5?-1:1);if(col+d>=c||col+d<0)continue;q=a+d}const u=[a,q].sort((x,y)=>x-y),de=Math.min(u[0]%c,u[1]%c),ha=Math.max(u[0]%c,u[1]%c);if(ult.includes('|'+u+'|')||l.some(o=>{const y=Math.min(o[0]%c,o[1]%c),z=Math.max(o[0]%c,o[1]%c);const j=de===ha&&y===z?1:0;return !(ha+j<y||de-j>z)}))continue;return u}return null};
    for(let p=0;p<pasos;p++){const l=[];while(l.length<par){const u=pareja(l,1);if(!u)break;l.push(u)}
     const a=[],na=r===1?R()<.2?1:0:r===2&&R()<.3?1:0;for(let i=0;i<na;i++){const u=pareja([...l,...a],0);if(u)a.push(u)}
     ult='|'+l.join('|')+'|';s.push(l);am.push(a);l.forEach(([x,q])=>pos.forEach((y,i)=>{if(y===x)pos[i]=q;else if(y===q)pos[i]=x}));
     mt.push(ms)}
    /* que se mueva la bola de todos, y más o menos lo mismo */const m=b.map(()=>0),po=[...b];s.forEach(l=>l.forEach(([a,q])=>po.forEach((x,i)=>{if(x===a||x===q){po[i]=x===a?q:a;m[i]++}})));const no=Math.min(...m)*3-Math.max(...m);if(!mejor||no>mejor.no)mejor={no,b,s,am,mt,m}}
   return{b:mejor.b,s:mejor.s,am:mejor.am,mt:mejor.mt,ms,m:mejor.m,fin:this.T0+mejor.mt.reduce((a,x)=>a+x,0)+200}},
  /* en qué sitio acaba el vaso que empieza en cada uno, tras los primeros n pasos */
  acaba(d,n=1e9){const p=Array.from({length:d.v},(_,i)=>i);d.s.slice(0,n).forEach(l=>l.forEach(([a,q])=>p.forEach((x,i)=>{if(x===a)p[i]=q;else if(x===q)p[i]=a})));return p},
  /* en qué paso va en el momento t, y cuánto lleva de él (0 a 1). Sin mt, todos duran ms */
  paso(d,t){let x=t-this.T0;if(x<=0)return{n:0,u:0};const L=d.mt||d.s.map(()=>d.ms);for(let i=0;i<L.length;i++){if(x<L[i])return{n:i,u:x/L[i]};x-=L[i]}return{n:L.length,u:0}},
  /* dónde está cada vaso en el momento t: {x,y,g}. Al cruzarse, uno pasa por delante y el otro por detrás; en un amago se van un trozo y vuelven */
  en(d,t){const{n,u}=this.paso(d,t),p=this.acaba(d,n),l=d.s[n]||[],am=(d.am||[])[n]||[],k0=Math.max(0,Math.min(1,u/.94)),ks=k0*k0*(3-2*k0)*Math.PI,ka=Math.sin(k0*Math.PI)*Math.PI*.3;
   return p.map(i=>{const o=l.find(o=>o.includes(i)),w=o?null:am.find(o=>o.includes(i)),[x,y]=this.sitio(d.v,i),q=o||w;if(!q)return{x,y,g:0};const k=o?ks:ka,[X,Y]=this.sitio(d.v,q[0]===i?q[1]:q[0]),cx=(x+X)/2,cy=(y+Y)/2,hx=x-cx,hy=y-cy,L=Math.hypot(hx,hy),b=L<.8||!hx?.68:1.25,c=Math.cos(k),s=Math.sin(k)*b;return{x:cx+hx*c-hy/L*s,y:cy+hy*c+hx/L*s,g:Math.sin(k)*Math.sign(hx||1)}})}};
 return{azar,DT,Trineo,Bolos,Sumo,Vasos}
})();
if(typeof module!=='undefined')module.exports=FiestaMotor;
