/* node pruebas/golf.cjs [0/3]: que cada hoyo se pueda acabar en los golpes que hay, ni regalado ni imposible, y que la bola no se salga ni se quede encerrada. Con 0/3, un tercio de los hoyos */
const M=require('../golf-motor.js');let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
let sm=7;const az=()=>{sm=sm*1664525+1013904223|0;return(sm>>>0)/4294967296},gau=()=>(az()+az()+az()+az()-2)*1.22;
const[PA,DE]=(process.argv[2]||'0/1').split('/').map(Number),N=+process.argv[3]||24;
for(const h of M.HOYOS.filter((_,i)=>i%DE===PA)){
 let fuera=0,tm=0,agua=0,n=0,uno=0;const golpe=(p,a,f,m)=>{const r=M.simula(h,a,f,p,m);n++;tm=Math.max(tm,r.t);if(r.est==='agua')agua++;if(r.est!=='dentro'&&!M.dentro(h.s,r.x,r.y))fuera++;return r};
 /* desde la salida, por todas partes: cuántos entran a la primera */
 let k0=0;for(let a=-180;a<180;a+=4)for(let f=.3;f<=1.001;f+=.07){k0++;if(golpe(null,a*Math.PI/180,f).est==='dentro')uno++}
 /* gente: cada cual piensa «ojos» golpes, elige el que mejor pinta y lo da con mal pulso */
 const juega=(ojos,pulso)=>{let p=null,m=[],d=0;for(let g=1;g<=M.GOLPES;g++){let mj=null;const t0=p||h.ini,ag=n,aw=agua;for(let i=0;i<ojos;i++){const a=az()*2*Math.PI,f=.12+az()*.88,r=golpe(p,a,f,m);if(!mj||r.d<mj.d)mj={d:r.d,a,f}}
   const r=golpe(p,mj.a+gau()*pulso,Math.min(1,Math.max(.05,mj.f*(1+gau()*pulso))),m);if(r.est==='dentro')return{g,m:r.m,d:0};p=[r.x,r.y];m=r.m;d=r.d}return{g:9,m,d}};
 const l=(o,p)=>Array.from({length:N},()=>juega(o,p)),bien=l(70,.02),norm=l(25,.09),en=(l,g)=>Math.round(l.filter(x=>x.g<=g).length/N*100),mon=l=>(l.reduce((a,x)=>a+x.m.length,0)/N).toFixed(1),dm=norm.map(x=>x.d).sort((a,b)=>a-b)[N>>1];
 nota(!fuera&&tm<=M.TOPE+.1&&uno/k0<.03&&en(bien,4)>=60&&en(norm,4)>=8&&en(norm,2)<=60,`${h.n}: a la primera ${(uno/k0*100).toFixed(1)} %; con ojo entran en 2, 3 y 4 golpes ${en(bien,2)}, ${en(bien,3)} y ${en(bien,4)} %; la gente, ${en(norm,2)}, ${en(norm,3)} y ${en(norm,4)} % (mitad a ${dm}); monedas ${mon(norm)}; agua ${Math.round(agua/n*100)} %; faltan ${M.lejos(h,...h.ini).toFixed(0)}; hasta ${tm} s${fuera?' · SE SALE '+fuera:''}`)
 /* al revés tiene que ser lo mismo, en espejo */
 const e=M.de(h.id,1);let ig=0;for(let i=0;i<20;i++){const a=az()*6,f=.3+az()*.7,x=M.simula(h,a,f),y=M.simula(e,-a,f);if(x.est===y.est&&Math.abs(x.x+y.x)<.02&&Math.abs(x.y-y.y)<.02)ig++}nota(ig>=19,'   al revés, igual ('+ig+' de 20)')}
/* en cuanto alguien la mete, a los demás les queda un golpe: quien ha entrado no espera más de uno, y quien juega mejor sigue ganando igual */
{const corro=(h,ul0)=>{const P=[[70,.02],[70,.02],[25,.09],[25,.09]].map(([o,q])=>({o,q,p:null,m:[],d:M.lejos(h,...h.ini),ent:0})),fin={};let ul=0,esp=0;
  for(let g=1;g<=(ul||M.GOLPES);g++){let entra=0;P.forEach(j=>{if(j.ent)return;let mj=null;for(let i=0;i<j.o;i++){const a=az()*2*Math.PI,f=.12+az()*.88,r=M.simula(h,a,f,j.p,j.m);if(!mj||r.d<mj.d)mj={d:r.d,a,f}}
    const r=M.simula(h,mj.a+gau()*j.q,Math.min(1,Math.max(.05,mj.f*(1+gau()*j.q))),j.p,j.m);if(r.est==='dentro'){j.ent=g;entra=1}else{j.p=[r.x,r.y];j.m=r.m;j.d=r.d}});
   P.forEach(j=>{if(j.ent&&j.ent<g)esp++});if(ul0)ul=M.ultimo(g,ul,entra);if(P.every(j=>j.ent))break}
  const x=P.map(j=>j.ent?100-j.ent:-j.d),gana=x.indexOf(Math.max(...x));return{bien:gana<2,esp:Math.max(0,...P.map(j=>j.ent?(ul||M.GOLPES)-j.ent:0))}};
 const r={con:{b:0,e:0},sin:{b:0,e:0}};let n=0;for(const h of M.HOYOS.filter((_,i)=>i%DE===PA).slice(0,4))for(let k=0;k<20;k++){n++;const a=corro(h,1),b=corro(h,0);r.con.b+=a.bien;r.sin.b+=b.bien;r.con.e=Math.max(r.con.e,a.esp);r.sin.e=Math.max(r.sin.e,b.esp)}
 nota(r.con.e<=1&&r.con.b>=r.sin.b*.8&&M.ultimo(2,0,1)===3&&M.ultimo(4,0,1)===0&&M.ultimo(3,2,0)===2,`último golpe al entrar alguien: quien ha entrado espera como mucho ${r.con.e} golpe (antes ${r.sin.e}); gana uno de los buenos ${r.con.b} de ${n} (antes ${r.sin.b})`)}
const h=M.HOYOS[0],x=JSON.stringify(M.simula(h,.1,.7));nota([...Array(20)].every(()=>JSON.stringify(M.simula(h,.1,.7))===x),'el mismo golpe da siempre lo mismo');
console.log(mal?mal+' FALLOS':'Todo bien');process.exitCode=mal?1:0;
