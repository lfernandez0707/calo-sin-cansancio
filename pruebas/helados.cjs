/* La torre de helado: que se pueda, que cueste, que quien juega bien gane y que quien se cae pronto siga jugando.   node pruebas/helados.cjs */
const H=require('../helados.js');let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)},med=l=>l.slice().sort((a,b)=>a-b)[l.length>>1];
/* inclina al contrario de como se vence. re: lo que tarda en reaccionar; pulso: cuánto tiembla; p y d: cuánto corrige por lo vencida que está y por lo deprisa que va; ve: desde cuándo lo nota */
/* aposta: tira la torre en cuanto llega a tantas bolas; antes: deja caer la primera en ese segundo */
const juega=(sem,m)=>{const g=H.guion(sem),A=H.azar(sem*7+m.k),s=H.crea();let mano=0,tr=0,buf=[],caidas=0;while(s.t<H.TOTAL){if(s.m-s.b>=m.aposta||s.t<m.antes&&!s.f){H.pasito(s,g,Math.sign(s.a||1));continue}const no=Math.abs(s.a)<m.ve&&Math.abs(s.va)<m.ve*2;buf.push(no?0:-(m.p*s.a+m.d*s.va));const v=buf.length>m.re*60?buf.shift():0;mano+=(Math.max(-1,Math.min(1,v))-mano)*.22;tr+=(A()-.5)*m.pulso-tr*.08;if(H.pasito(s,g,m.quieto?tr:mano+tr).cae)caidas++}return{p:H.puntos(s),f:s.f||H.TOTAL,g:!s.f,caidas,s}};
const T={bien:{k:1,re:.2,pulso:.05,p:2.6,d:1.7,ve:.02},normal:{k:2,re:.3,pulso:.12,p:2.4,d:1.3,ve:.05},torpe:{k:3,re:.38,pulso:.22,p:2.6,d:.9,ve:.08},quieto:{k:4,re:.1,pulso:.02,quieto:1}},r={};
for(const q in T){const l=Array.from({length:200},(_,i)=>juega(i+1,T[q]));r[q]={bolas:med(l.map(x=>x.p)),seg:+med(l.map(x=>x.f)).toFixed(1),min:Math.min(...l.map(x=>x.p)),max:Math.max(...l.map(x=>x.p)),enteros:l.filter(x=>x.g).length/200};console.log('   '+q+': '+JSON.stringify(r[q]))}
nota(r.bien.bolas>r.normal.bolas&&r.normal.bolas>r.torpe.bolas&&r.torpe.bolas>r.quieto.bolas,'cuanto mejor se juega, más alta');
nota(r.quieto.bolas>=3&&r.quieto.seg<20&&r.torpe.bolas>=8&&r.normal.enteros<.5&&r.bien.enteros>.1&&r.bien.enteros<.8,'quien no hace nada dura poco, a quien le cuesta también le dura, y llegar a la guinda tiene mérito');
nota(Array.from({length:300},(_,i)=>H.guion(i)).every(g=>g.c.at(-1)[2]==='g'&&g.c.length>24&&g.c.length<46&&g.c.every((c,i)=>Math.abs(c[4])<=.3&&(!i||c[0]>g.c[i-1][0]))&&H.torre(g,99).every(b=>Math.abs(b.x)<1)),'todos los guiones: en orden, la torre no se va a un lado y con la guinda al final');
nota(Array.from({length:300},(_,i)=>H.guion(i).v).every(v=>v.length>=3&&v.length<=6&&v.every((w,i)=>w[1]>w[0]&&w[1]<46&&Math.abs(w[2])>=.6&&Math.abs(w[2])<=1.4&&(!i||w[0]-v[i-1][1]>=2.3))),'de tres a seis ráfagas separadas');
/* quien se cae pronto sigue jugando: otra torre al momento, y cuenta la mejor */
{const pr=Array.from({length:200},(_,i)=>juega(i+1,{...T.normal,antes:9})),ap=Array.from({length:200},(_,i)=>juega(i+1,{...T.bien,aposta:10})),pb=med(pr.map(x=>x.p)),pa=med(ap.map(x=>x.p));
 console.log('   se le cae a los 9 s y sigue: '+pb+' bolas; tira la suya aposta a las 10: '+pa+'; caídas de quien juega torpe: '+med(Array.from({length:200},(_,i)=>juega(i+1,T.torpe).caidas)));
 nota(pr.every(x=>x.f<9.5)&&pb>=r.torpe.bolas&&pb<=r.normal.bolas&&pb>r.quieto.bolas*2,'si se le cae pronto, la torre nueva aún puede ser de las buenas, pero no mejor que no caerse');
 nota(pa<r.bien.bolas&&pa<=11,'tirarla aposta para empezar otra no compensa');
 nota(pr.every(x=>x.s.f<9.5&&x.s.b>0&&H.puntos(x.s)>=x.s.x&&x.s.x>=0)&&ap.every(x=>x.s.x<=10),'la primera caída queda apuntada y cuenta la torre más alta')}
nota(Array.from({length:120},(_,i)=>H.guion(i*7+1)).every(g=>g.c.every((_,b)=>H.torre(g,99,b).every((q,j)=>Math.abs(q.x)<1&&(j||q.x===0)))),'empiece donde empiece, la torre nueva no se va a un lado y su primera bola va centrada');
{const g=H.guion(4),hay=b=>H.torre(g,99,b).some(q=>q.k==='g');nota(hay(0)&&!hay(5),'la guinda solo se ve en la torre que no se ha caído nunca')}
nota(JSON.stringify(juega(5,T.bien))===JSON.stringify(juega(5,T.bien)),'lo mismo da siempre lo mismo');
{const g=H.guion(3),cae=q=>{const s=H.crea();s.t=20;while(s.m<9)s.m++;const c=g.c.slice(0,9),h={c,v:[]};let i=0,o={};while(!o.cae&&i++<900)o=H.pasito(s,h,q);return o.lado};nota(cae(1)===1&&cae(-1)===-1,'se cae hacia donde se inclina')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exitCode=mal?1:0;
