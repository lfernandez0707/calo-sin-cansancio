/* node pruebas/linea.cjs · «La línea del tiempo»: las rondas, los puntos y que no se repitan */
const fs=require('fs'),path=require('path'),A=require('assert'),alm={};
const localStorage={getItem:k=>alm[k]??null,setItem:(k,v)=>alm[k]=v};
const L=new Function('JUEGOS','CON_SUSPENSE','DIB','ACM','setInterval','localStorage',fs.readFileSync(path.join(__dirname,'../linea.js'),'utf8')+';return Linea')([],[],{},{},()=>{},localStorage);
const R=L.RONDAS,ya=new Set();
A(R.length>=60);
for(const r of R){A(L.TEMAS[r.t],r.t);A('inm'.includes(r.q));A([1,2,3].includes(r.n));A.equal(r.c.length,4);
 r.c.forEach(([t,a],i)=>{A(t&&t.length<=42,t);A(!ya.has(t),'repetida: '+t);ya.add(t);A(a>1400&&a<2027,t);if(i)A(a-r.c[i-1][1]>=(r.n===1?5:3),'muy juntas: '+t)})}
A.equal(L.parejas('0123','0123'),6);A.equal(L.parejas('3210','0123'),0);A.equal(L.parejas('1023','0123'),5);
A.deepEqual([0,1,2,3,4,5,6].map(L.turrones),[0,0,1,2,3,4,7]);
for(const r of R)for(let i=0;i<20;i++){const x=L.desordena(r);A.equal(L.parejas('0123',x.o),3);[...x.o].forEach((c,k)=>A.equal(x.c[c],r.c[k][0]))}
/* partidas de 5 rondas: la primera, fácil; nada se repite ni en la partida ni en la siguiente, tampoco al dar la vuelta */
let antes=[],minimo=999,seguidas=0;const visto={};let n=0;
for(let p=0;p<400;p++){const l=[1,2,3,4,5].map(k=>L.sortea(k));A(l[0].n===1||p>10);A.equal(new Set([...antes,...l]).size,antes.length+5,'se repite');
 for(let i=1;i<5;i++)if(l[i].t===l[i-1].t)seguidas++;l.forEach(r=>{const k=r.c[0][0];n++;if(visto[k])minimo=Math.min(minimo,n-visto[k]);visto[k]=n});antes=l}
A.equal(Object.keys(visto).length,R.length);A(minimo>=20);A(seguidas<40,'el mismo tema seguido: '+seguidas);
const c={};R.forEach(r=>{c[r.t]=(c[r.t]||0)+1});console.log(`${R.length} rondas y ${ya.size} fichas, ${R.filter(r=>r.n===1).length} fáciles. ${JSON.stringify(c)}. Una ronda no vuelve antes de ${minimo}. Todo bien`);
