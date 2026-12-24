/* node pruebas/reglas.cjs · comprueba las reglas y las compara con las antiguas */
const R=require('../reglas.js'),A=require('assert');
A.deepEqual(R.duelos([{id:'a',x:3},{id:'b',x:2}],2),{a:5});
A.deepEqual(R.duelos([{id:'a',x:3},{id:'b',x:3}],2),{a:3,b:3});
A.deepEqual(R.duelos([{id:'a',x:9},{id:'b',x:8},{id:'c',x:7},{id:'d',x:1}],4),{a:7,b:4,c:2});
A.deepEqual(R.duelos([{id:'a',x:1}],4),{a:7});A.deepEqual(R.duelos([],4),{});
A.deepEqual(R.cerca([{id:'a',v:1990},{id:'b',v:1991}],1990,2,'¿En qué año…?'),{a:8,b:1});
A.deepEqual(R.cerca([{id:'a',v:1991},{id:'b',v:1995},{id:'c',v:1980}],1990,3,'¿En qué año…?',1),{a:5});A.deepEqual(R.cerca([{id:'a',v:1990},{id:'b',v:1990}],1990,2,'¿En qué año…?',1),{a:5,b:5});
A.deepEqual(R.time([{id:'a',x:9,km:50,dy:1},{id:'b',x:8,km:90,dy:2}],2,1),{a:7});A.deepEqual(R.cerca([],5,3,'',1),{});
A.deepEqual(R.cerca([{id:'a',v:1005},{id:'b',v:2000}],1000,2,'¿Cuántos km?'),{a:8,b:1});
A.deepEqual(R.reto([{id:'a',x:0},{id:'b',x:0}],2),{});
A.deepEqual(R.amigo([{id:'a',si:true},{id:'b',si:false}],'p'),{a:4,p:2});A.deepEqual(R.amigo([],'p'),{});
A.deepEqual(R.quien({a:'b',b:'c',c:'a'}),{});A.deepEqual(R.quien({a:'b',b:'b',c:'a'}),{a:3,b:3});
A.deepEqual(R.bicho({a:'c',b:'c',c:'a'},'c'),{pts:{a:4,b:4},caza:true});A.deepEqual(R.bicho({a:'c',b:'a',c:'b'},'c').pts,{a:1,c:4});
A.deepEqual(R.junta([{s:10,gan:3,racha:4},{s:5}]),{s:8,gan:2,racha:0});A.deepEqual(R.junta([{s:7,gan:1,racha:2}]),{s:7,gan:1,racha:2});A.deepEqual(R.junta([{s:9},{s:0},{s:0}]).s,3);A.deepEqual(R.junta([]),{s:0,gan:0,racha:0});
{const c={};let u;for(let i=0;i<40;i++)u=R.turno(['a','b','c','d'],c,u);A(Math.max(...Object.values(c))-Math.min(...Object.values(c))<=2)}
const premios=l=>{const p={};l.forEach(o=>{const s=l.filter(q=>q.x>o.x).length;if(s<3&&(l.length<2||s<l.length-1))p[o.id]=3-s});return p};
const N=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random()),rnd=n=>Math.floor(Math.random()*n);
function noche(n,hab,nuevo){const T=Array(n).fill(0),ids=T.map((_,i)=>String(i)),add=p=>{for(const i in p)T[i]+=p[i]},ruido=()=>ids.map((id,i)=>({id,x:hab[i]+N()})),cta={},cb={};let pr=0,ba;
 for(let r=0;r<3;r++){
  for(let k=0;k<2;k++){const l=ruido();add(nuevo?R.duelos(l,n):premios(l))}
  {const l=ids.map((id,i)=>({id,x:Math.max(0,Math.min(5,Math.round(2.5+hab[i]+N())))}));if(nuevo)add(R.reto(l,n));else{const p=premios(l);l.forEach(o=>{if(!o.x)delete p[o.id]});add(p)}}
  {const p=nuevo?R.turno(ids,cta):String(pr++%n),l=ids.filter(i=>i!==p).map(id=>({id,si:Math.random()<1/(1+Math.exp(.6-hab[id]))}));if(nuevo)add(R.amigo(l,p));else{l.forEach(o=>{if(o.si)T[o.id]+=2});if(l.some(o=>o.si))T[p]++}}
  if(n>2){const b=nuevo?R.turno(ids,cb,ba):(()=>{const c=ids.filter(i=>i!==ba);return c[rnd(c.length)]})();ba=b;const v={};ids.forEach(i=>{const o=ids.filter(x=>x!==i);v[i]=i!==b&&Math.random()<.45+.12*hab[i]?b:o[rnd(o.length)]});
   const q=R.bicho(v,b);if(nuevo)add(q.pts);else{ids.forEach(i=>{if(i!==b&&v[i]===b)T[i]+=q.caza?2:1});if(!q.caza)T[b]+=3}
   const w={},fav=rnd(n);ids.forEach(i=>w[i]=String(Math.random()<.45+.1*hab[i]?fav:rnd(n)));if(nuevo)add(R.quien(w));else{const c={};Object.values(w).forEach(x=>c[x]=(c[x]||0)+1);const m=Math.max(...Object.values(c));ids.forEach(i=>{if(c[w[i]]===m)T[i]+=2})}}
 }return T}
for(const n of [2,3,4,6,8,12])for(const nuevo of [0,1]){let mej=0,emp=0,tau=0,orden=0,cero=0;const V=2500;
 for(let v=0;v<V;v++){const h=Array.from({length:n},()=>N()*.7),t=noche(n,h,nuevo),mx=Math.max(...t),top=t.map((x,i)=>x===mx?i:-1).filter(i=>i>=0),b=h.indexOf(Math.max(...h));if(top.includes(b))mej+=1/top.length;if(top.length>1)emp++;
  let c=0;for(let i=0;i<n;i++)for(let j=0;j<i;j++)c+=Math.sign(t[i]-t[j])*Math.sign(h[i]-h[j]);tau+=c/(n*(n-1)/2)}
 const S=Array(n).fill(0);for(let v=0;v<V;v++)noche(n,Array(n).fill(0),nuevo).forEach((x,i)=>S[i]+=x/V);const med=S.reduce((a,b)=>a+b)/n;
 console.log(`${String(n).padStart(2)} jug. ${nuevo?'NUEVAS  ':'antiguas'} gana el mejor ${(mej/V*100).toFixed(0)}% · orden acertado ${(tau/V).toFixed(2)} · empate arriba ${(emp/V*100).toFixed(0)}% · ventaja por asiento ${((Math.max(...S)-Math.min(...S))/med*100).toFixed(1)}%`)}
console.log('Reglas correctas');
