/* Sorteo de «Cara a cara», sin navegador:  node pruebas/sorteo-cara.cjs [noches por tamaño] [3-22]
   De 3 a 22 personas: equipos iguales, nadie repetido, reparto justo, y compañeros repetidos frente a un sorteo a ciegas. */
if(!globalThis.crypto)globalThis.crypto=require('crypto').webcrypto;
const S=require('../cara-sorteo.js'),J=require('../cara-juegos.js'),N=+process.argv[2]||40,RONDAS=30,[DE,A]=(process.argv[3]||'3-22').split('-').map(Number);
let mal=0,sorteos=0;const ok=(c,t)=>{if(!c){mal++;if(mal<20)console.log('✗ '+t)}},ids=n=>Array.from({length:n},(_,i)=>'@'+(i+1));
function valida(r,f,estan,t){sorteos++;const e=r.eq.flat(),todos=[...e,...r.resto.map(x=>x.id)];
 ok(new Set(todos).size===todos.length,t+': alguien sale dos veces');ok(todos.length===estan.length&&todos.every(x=>estan.includes(x)),t+': falta o sobra alguien');
 if(f!=='trio'&&f!=='todos')ok(r.eq.length===2&&r.eq[0].length===r.eq[1].length&&r.eq[0].length>0,t+': equipos desiguales');
 ok(r.resto.every(x=>x.rol),t+': alguien sin papel');const j=r.resto.filter(x=>x.juez).length;ok(j===(r.resto.length>=3?3:r.resto.length?1:0),t+': jurado raro')}
for(const j of J){const m=j.mazo;if(m)ok(m.length>=40&&new Set(m.map(x=>x.toLowerCase())).size===m.length,j.id+': mazo corto o repetido ('+m.length+')');ok(j.pasos.length===3&&j.sentado,j.id+': faltan pasos o variante sentada')}
ok(J.length===18,'no son dieciocho');console.log('Tarjetas: '+J.filter(j=>j.mazo).map(j=>j.id+' '+j.mazo.length).join(', '));
const media=l=>l.reduce((a,b)=>a+b,0)/l.length,repes=o=>Object.values(o).reduce((a,v)=>a+v*(v-1)/2,0);
console.log('n  juegos  dif.máx  espera.máx  compañeros rep. (a ciegas)  rivales rep. (a ciegas)  jurado dif.  1c1');
for(let n=DE;n<=A;n++){
 const est=ids(n);let dif=0,esp=0,difJ=0,uno=0,tot=0;const cr=[],cc=[],rr=[],rc=[];
 for(let k=0;k<N;k++){const h=[],hc=[],fuera={},sal=new Set();let ult='';
  for(let q=0;q<RONDAS;q++){const c=S.cuentas(h,{}),lleva=S.espera(est,c),jj=S.juego(J,n,h,[],ult,lleva);ok(jj,'sin juego con '+n);ok(n<4||jj.id!==ult,'juego repetido seguido con '+n);ult=jj.id;sal.add(ult);
   const f=S.formato(jj,n,c,lleva),r=S.reparte(f,est,c);valida(r,f,est,n+' '+jj.id+' '+f);h.push({j:jj.id,f,...r});tot++;if(f==='1c1')uno++;
   const b=S.baraja(est);let i=0;hc.push({j:jj.id,f,eq:S.FORMATOS[f].eq(n).map(t=>b.slice(i,i+=t)),resto:[]});
   const d=new Set(r.eq.flat());est.forEach(x=>{fuera[x]=d.has(x)?0:(fuera[x]||0)+1;esp=Math.max(esp,fuera[x])});
   const v=S.cuentas(h,{}),g=est.map(x=>v.jug[x]||0);dif=Math.max(dif,Math.max(...g)-Math.min(...g));const z=est.map(x=>v.juez[x]||0);difJ=Math.max(difJ,Math.max(...z)-Math.min(...z))}
  const v=S.cuentas(h,{}),w=S.cuentas(hc,{});cr.push(repes(v.comp));cc.push(repes(w.comp));rr.push(repes(v.riv));rc.push(repes(w.riv));
  ok(sal.size===J.filter(j=>S.caben(j,n).length).length,n+': no han salido todos los juegos')}
 ok(dif<=1,n+': diferencia de partidas '+dif);ok(esp<=(n>16?8:6),n+': alguien espera '+esp+' rondas seguidas');
 console.log(String(n).padEnd(3)+String(J.filter(j=>S.caben(j,n).length).length).padEnd(8)+String(dif).padEnd(9)+String(esp).padEnd(12)+(media(cr).toFixed(1)+' ('+media(cc).toFixed(1)+')').padEnd(28)+(media(rr).toFixed(1)+' ('+media(rc).toFixed(1)+')').padEnd(25)+String(difJ).padEnd(13)+Math.round(100*uno/tot)+' %')}
/* azar: con todo a cero, todos salen por igual */
{const n=16,c={},V=4000;for(let i=0;i<V;i++)S.reparte('1c1',ids(n),S.cuentas([],{})).eq.flat().forEach(x=>c[x]=(c[x]||0)+1);const e=V*2/n,x2=ids(n).reduce((a,x)=>a+((c[x]||0)-e)**2/e,0);console.log('Primer sorteo con 16, 4.000 veces: entre '+Math.min(...Object.values(c))+' y '+Math.max(...Object.values(c))+' por persona, esperado '+e+' (χ² '+x2.toFixed(1)+', límite 37,7)');ok(x2<37.7,'el primer sorteo no es uniforme')}
/* gente que entra y sale, volver a sortear, y peque y mayor por equipo */
{let difM=0,mezclas=0,con=0,iguales=0,resort=0;
 for(let k=0;k<N*4;k++){let est=S.baraja(ids(16)).slice(0,5+S.azar(9)),base={};const h=[],edad={};ids(16).forEach((x,i)=>edad[x]=i<4?'p':i<8?'m':'');let ult='',mezcla=k%2===0;
  for(let q=0;q<RONDAS;q++){
   if(q%4===3){const f=ids(16).filter(x=>!est.includes(x));if(f.length&&S.azar(2)){const x=f[S.azar(f.length)];est=[...est,x];base=S.entra(x,est,h,base)}else if(est.length>4)est=est.filter((_,i,l)=>i!==q%l.length)}
   const c=S.cuentas(h,base),n=est.length,lleva=S.espera(est,c),jj=S.juego(J,n,h,[],ult,lleva);ult=jj.id;const f=S.formato(jj,n,c,lleva,mezcla);let r=S.reparte(f,est,c,{edad,mezcla});valida(r,f,est,'mixto '+n+' '+f);
   if(S.azar(3)===0&&f!=='todos'){const r2=S.reparte(f,est,c,{edad,mezcla,evita:r.eq});valida(r2,f,est,'otra vez '+n+' '+f);resort++;if(S.firma(r2.eq)===S.firma(r.eq))iguales++;r=r2}
   if(mezcla&&f!=='1c1'&&f!=='todos'&&f!=='trio'&&est.filter(x=>edad[x]==='p').length>1&&est.filter(x=>edad[x]==='m').length>1){con++;if(r.mezcla)mezclas++}
   h.push({j:jj.id,f,...r});const cj=S.cuentas(h,base).jug,g=est.map(x=>cj[x]||0);difM=Math.max(difM,Math.max(...g)-Math.min(...g))}}
 console.log(`Con gente que entra y sale: diferencia máxima ${difM}. Volver a sortear: ${iguales} de ${resort} salen iguales. Peque y mayor en los dos equipos: ${mezclas} de ${con}`);ok(difM<=3,'alguien se queda atrás');ok(iguales===0,'volver a sortear repite')}
console.log(`${sorteos} sorteos. ${mal?mal+' FALLOS':'Todo bien'}`);process.exit(mal?1:0);
