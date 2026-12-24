/* ================= SORTEO DE «CARA A CARA» =================
   Solo cuentas, sin pantalla: se usa en cara.html y en pruebas/sorteo-cara.cjs.
   Regla dura: juega antes quien menos ha jugado. Regla blanda: no repetir compañeros ni rivales.
   Nada se cuenta hasta que se apunta el resultado: volver a sortear, cambiar o pasar no gasta turno. */
const Sorteo=(()=>{
 /* azar uniforme: se descartan los números que harían más probables a los primeros */
 const saco=new Uint32Array(1024);let sig=1024;
 function azar(n){const tope=2**32-2**32%n;let v;do{if(sig>1023){crypto.getRandomValues(saco);sig=0}v=saco[sig++]}while(v>=tope);return v%n}
 const baraja=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=azar(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
 const par=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 const FORMATOS={
  '1c1':{n:'1 contra 1',min:2,eq:()=>[1,1]},
  '2c2':{n:'2 contra 2',min:4,eq:()=>[2,2]},
  '3c3':{n:'3 contra 3',min:6,eq:()=>[3,3]},
  mitades:{n:'Dos mitades',min:4,eq:n=>[n>>1,n>>1]},
  trio:{n:'Tres contra el público',min:5,eq:()=>[3]},
  todos:{n:'Todos juntos',min:3,eq:n=>[n]}};
 /* formatos de un juego que caben con n personas. En el juego, un formato puede llevar tope: ['mitades',4,12] = de 4 a 12 personas.
    Dos mitades de 1, 2 o 3 ya son los otros formatos: con esas personas no sale repetido */
 function caben(j,n){const l=j.formatos.map(f=>Array.isArray(f)?f:[f]);
  return l.filter(([f,min=0,max=99])=>n>=Math.max(min,FORMATOS[f].min)&&n<=max&&!(f==='mitades'&&l.some(([g])=>g===(n>>1)+'c'+(n>>1)))).map(([f])=>f)}
 /* lo que ha pasado hasta ahora, contado siempre desde las partidas apuntadas */
 function cuentas(hist,base){
  const jug={...base},comp={},riv={},juez={},fuera={},formatos=[],mas=(o,k)=>o[k]=(o[k]||0)+1;
  for(const p of hist){formatos.push(p.f);
   if(p.f!=='todos')p.eq.forEach((e,i)=>e.forEach((a,x)=>{mas(jug,a);e.slice(x+1).forEach(b=>mas(comp,par(a,b)));p.eq.slice(i+1).forEach(o=>o.forEach(b=>mas(riv,par(a,b))))}));
   p.eq.flat().forEach(x=>fuera[x]=0);(p.resto||[]).forEach(r=>{mas(fuera,r.id);if(r.juez)mas(juez,r.id)})}
  return{jug,comp,riv,juez,fuera,formatos}}
 /* rondas seguidas mirando de quien más lleva */
 const espera=(estan,c)=>Math.max(0,...estan.map(x=>c.fuera[x]||0));
 /* con mucha gente pesan más los formatos grandes: que no haya siempre catorce mirando. Repetir formato pesa menos */
 const grupo=(f,n)=>FORMATOS[f].eq(n).reduce((a,b)=>a+b,0);
 function formato(j,n,c,lleva=0,mezcla=false){
  const l=caben(j,n);if(!l.length)return null;
  const u=c.formatos.slice(-2),p=l.map(f=>{const k=grupo(f,n)/n;return Math.max(1,Math.round(100*Math.max(.12,k>.99&&f!=='todos'?.7:k)*(lleva>2?k*k:1)*(mezcla&&f==='2c2'?.4:1)*(u[u.length-1]===f?.35:1)*(u.length>1&&u[0]===f?.6:1)))});
  let x=azar(p.reduce((a,b)=>a+b,0));return l[p.findIndex(v=>(x-=v)<0)]}
 const firma=eq=>eq.map(e=>[...e].sort().join()).sort().join('/');
 /* estan: ids presentes; c: cuentas(); o: {edad:{id:'p'|'m'}, mezcla, evita: equipos que se acaban de rechazar} */
 function reparte(f,estan,c,o={}){
  const tam=FORMATOS[f].eq(estan.length),k=tam.reduce((a,b)=>a+b,0),jug=x=>c.jug[x]||0,edad=o.edad||{},no=o.evita?firma(o.evita):'';
  if(f==='todos')return{eq:[baraja(estan)],resto:[],mezcla:true};
  const cabe=o.mezcla&&tam.length>1&&tam[0]>1,hay=t=>estan.filter(x=>edad[x]===t),mezclable=cabe&&hay('p').length>=2&&hay('m').length>=2;
  const falta=eq=>eq.reduce((s,e)=>s+(e.some(x=>edad[x]==='p')?0:1)+(e.some(x=>edad[x]==='m')?0:1),0);
  let mejor=null,coste=Infinity;
  for(let v=0;v<260;v++){if(v===200&&coste<1e6)break;
   /* al volver a sortear se permite una partida de diferencia; si ni así cambia, algo más */
   const peso={};estan.forEach(x=>peso[x]=jug(x)+(!no?0:v>=200?azar(4):v%2?azar(2):0));
   const cola=baraja(estan).sort((a,b)=>peso[a]-peso[b]);let van=cola.slice(0,k);
   if(mezclable&&v%4){ /* dos peques y dos mayores, los que menos hayan jugado, y el resto por orden */
    const fijos=[...cola.filter(x=>edad[x]==='p').slice(0,2),...cola.filter(x=>edad[x]==='m').slice(0,2)],otros=cola.filter(x=>!fijos.includes(x)),l=[...fijos,...otros].slice(0,k);
    /* solo si nadie se queda atrás: como mucho, dos partidas de diferencia */
    const t=estan.map(x=>jug(x)+(l.includes(x)?1:0));if(Math.max(...t)-Math.min(...t)<=2)van=l}
   van=baraja(van);
   let eq;
   if(cabe){const P=van.filter(x=>edad[x]==='p'),M=van.filter(x=>edad[x]==='m'),N=van.filter(x=>edad[x]!=='p'&&edad[x]!=='m');eq=[[],[]];let i=azar(2);
    for(const g of[P,M,N])for(const x of g){if(eq[i].length>=tam[i])i=1-i;eq[i].push(x);i=1-i}}
   else{let i=0;eq=tam.map(t=>van.slice(i,i+=t))}
   let s=0;eq.forEach((e,i)=>e.forEach((a,x)=>{e.slice(x+1).forEach(b=>s+=3*(c.comp[par(a,b)]||0)**2);eq.slice(i+1).forEach(q=>q.forEach(b=>s+=2*(c.riv[par(a,b)]||0)**2))}));
   if(cabe)s+=60*falta(eq);if(no&&firma(eq)===no)s+=1e6;
   if(s<coste){coste=s;mejor=eq;if(!s)break}}
  const dentro=new Set(mejor.flat());
  return{eq:mejor.map(baraja),resto:reparteResto(estan.filter(x=>!dentro.has(x)),c),mezcla:!cabe||!falta(mejor)}}
 /* quien no juega siempre tiene algo que hacer. Tres jueces si hay para tres; juzga antes quien menos ha juzgado */
 const PAPELES=['Presenta el juego','Canta los cinco últimos segundos','Dirige los aplausos','Vigila las trampas','Pone la música con la boca','Comenta la jugada como en la radio'];
 function reparteResto(l,c){const o=baraja(l).sort((a,b)=>(c.juez[a]||0)-(c.juez[b]||0)),n=o.length>=3?3:o.length?1:0,p=baraja(PAPELES);
  return o.map((id,i)=>i<n?{id,juez:1,rol:'Jurado'}:{id,rol:i-n<p.length?p[i-n]:'Anima desde la grada'})}
 /* el juego que menos ha salido; de los empatados, al azar. fuera = juegos pasados, que van al final de la cola */
 function juego(lista,n,hist,pasados,ultimo,lleva=0){
  let v=lista.filter(j=>caben(j,n).length);if(!v.length)return null;
  /* si alguien lleva tres rondas mirando, toca un juego en el que quepa al menos un tercio de la gente */
  if(lleva>2){const g=v.filter(j=>j.id!==ultimo&&caben(j,n).some(f=>grupo(f,n)>=Math.min(n/3,6)));if(g.length)v=g}
  const veces=j=>hist.filter(p=>p.j===j.id).length+pasados.filter(x=>x===j.id).length,l=v.length>1?v.filter(j=>j.id!==ultimo):v,m=Math.min(...l.map(veces)),t=l.filter(j=>veces(j)===m);
  return t[azar(t.length)]}
 /* quien llega o vuelve empieza donde va el que menos ha jugado: ni juega todo seguido ni se queda fuera */
 function entra(id,estan,hist,base){const c=cuentas(hist,base).jug,o=estan.filter(x=>x!==id);if(!o.length)return base;const m=Math.min(...o.map(x=>c[x]||0)),y=c[id]||0;return y<m?{...base,[id]:(base[id]||0)+m-y}:base}
 return{azar,baraja,espera,FORMATOS,caben,cuentas,formato,reparte,reparteResto,juego,entra,firma,par};
})();
if(typeof module!=='undefined')module.exports=Sorteo;
