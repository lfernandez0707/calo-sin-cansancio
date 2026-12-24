/* ================= REGLAS: puntos justos con 2 o con 16 jugadores =================
   Funciones puras, sin pantalla ni red. Cada una devuelve {id: turrones}.
   `n` es cuánta gente hay en la mesa: quien no contesta cuenta como rival superado. */
const Reglas=(()=>{
 const MAX=5;
 /* Cada rival superado suma; un empate vale la mitad.
    Con cuatro o más, quedar primero en solitario da 2 extra y segundo, 1. l:[{id,x}], mayor x es mejor */
 function duelos(l,n){const pts={},m=Math.max(n||0,l.length)-1;if(m<1)return pts;
  l.forEach(o=>{let w=m+1-l.length;l.forEach(q=>{if(q!==o)w+=q.x<o.x?1:q.x===o.x?.5:0});const d=l.filter(q=>q.x>o.x).length,solo=l.filter(q=>q.x===o.x).length===1,p=Math.round(MAX*w/m)+(m>2&&solo&&d<2?2-d:0);if(p)pts[o.id]=p});return pts}
 const mas=(pts,id,k)=>{pts[id]=(pts[id]||0)+k};
 /* acercarse (cerca y time). Cada uno por su cuenta: cobran todos los que contestan, por orden de cercanía, 1 más de lo que dan los duelos.
    Por equipos (eq): solo cobra quien más se acerca; si empatan varios, 3 cada uno */
 function cercania(l,n,eq){if(!eq){const p=duelos(l,n);l.forEach(o=>mas(p,o.id,1));return p}
  const p={},mx=Math.max(...l.map(o=>o.x)),g=l.filter(o=>o.x===mx);g.forEach(o=>p[o.id]=g.length>1?3:MAX);return p}
 /* l:[{id,x,km,dy}] · +2 por foto casi perfecta: a menos de 100 km y 2 años */
 function time(l,n,eq){const p=cercania(l,n,eq);l.forEach(o=>{if(p[o.id]&&o.km<=100&&o.dy<=2)mas(p,o.id,2)});return p}
 /* l:[{id,v}] · +2 por clavarlo: exacto en años y cifras pequeñas, un 1 % en las grandes */
 function cerca(l,a,n,q,eq){const p=cercania(l.map(o=>({id:o.id,x:-Math.abs(o.v-a)})),n,eq),margen=/\baño\b/i.test(q||'')||Math.abs(a)<100?0:Math.abs(a)*.01;
  l.forEach(o=>{if(p[o.id]&&Math.abs(o.v-a)<=margen)mas(p,o.id,2)});return p}
 /* l:[{id,x}] x = respuestas válidas · sin ninguna válida no se puntúa · +1 por las cinco */
 function reto(l,n){const p=duelos(l,n);l.forEach(o=>{if(!o.x)delete p[o.id];else if(o.x>=5)mas(p,o.id,1)});return p}
 /* l:[{id,si}] sin el protagonista, que cobra la media de los demás: ni gana ni pierde por serlo */
 function amigo(l,prota){const p={};l.forEach(o=>{if(o.si)p[o.id]=4});const s=Object.keys(p).length*4,m=l.length?Math.round(s/l.length):0;if(m)p[prota]=m;return p}
 /* votos:{votante:votado} · hace falta coincidir al menos dos; si hay empate arriba, se cobra menos */
 function quien(votos){const c={},p={};Object.values(votos).forEach(v=>c[v]=(c[v]||0)+1);const mx=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(i=>c[i]===mx);
  if(mx>1)Object.keys(votos).forEach(i=>{if(top.includes(votos[i]))p[i]=top.length>1?1:3});return p}
 function bicho(votos,b){const c={},p={};Object.values(votos).forEach(v=>c[v]=(c[v]||0)+1);const mx=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(i=>c[i]===mx),caza=top.length===1&&top[0]===b;
  Object.keys(votos).forEach(i=>{if(i!==b&&votos[i]===b)p[i]=caza?4:1});if(!caza)p[b]=4;return{pts:p,caza}}
 /* Reparte papeles (bicho, protagonista, jurado): siempre a quien menos veces lo ha sido.
    cuenta: objeto {id:veces} que guarda quien llama; no:id que se evita si se puede */
 function turno(ids,cuenta,no){let l=ids.filter(i=>i!==no);if(!l.length)l=ids;const m=Math.min(...l.map(i=>cuenta[i]||0));l=l.filter(i=>(cuenta[i]||0)===m);const id=l[Math.floor(Math.random()*l.length)];cuenta[id]=m+1;return id}
 /* varias personas pasan a ser un solo jugador: la media de lo que llevaban. l:[{s,gan,racha}] */
 function junta(l){const m=c=>l.length?Math.round(l.reduce((a,p)=>a+(p[c]||0),0)/l.length):0;return{s:m('s'),gan:m('gan'),racha:l.length?Math.min(...l.map(p=>p.racha||0)):0}}
 return{MAX,duelos,cercania,time,cerca,reto,amigo,quien,bicho,turno,junta};
})();
if(typeof module!=='undefined')module.exports=Reglas;
