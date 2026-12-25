/* ================= DESEMPATE: un dado por cada empatado, y el que más saca queda por delante =================
   Si dos vuelven a empatar, tiran otra vez solo ellos. Todas las tiradas se sortean y se guardan en G.dado ANTES de enseñarse,
   y quien llama aplica el orden en ese momento: la animación va encima y no manda sobre nada. Si se recarga la tele, el resultado es el mismo.
     Desempate.sortea(ids, rnd)        función pura: {orden:[ids], tir:[{id:cara}, …]}, una entrada por tirada
     Desempate.decide(grupos, op)      grupos: [{p:puesto, ids}] que se tiran a la vez. Guarda y devuelve [orden de cada grupo]
     Desempate.muestra()               enseña lo guardado → Promise que acaba al terminar o al tocar la pantalla
     Desempate.lanza(fichas, {titulo}) las dos cosas de golpe → Promise<orden>. fichas: ids, o {id,n,c,cara}. Repetida con los
                                       mismos y el mismo título en el mismo momento (G.k), devuelve lo ya sorteado
   op: titulo, clave, y n (el paso de la isla al que pertenece: se enseña al llegar a él). El dado es el de isla-fx.js (IslaFx.cubo). */
const Desempate=(()=>{
 const TIRA=3000,ENTRA=900,FIN=2300,ORDI=['','primer','segundo','tercer','cuarto'];
 const azar1=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
 function sortea(ids,rnd=azar1){
  let b=[ids.slice()];const tir=[];
  for(let v=0;b.some(g=>g.length>1)&&v<40;v++){
   const t={},sig=[];b.forEach(g=>{if(g.length<2){sig.push(g);return}
    /* a la cuarta ya no se puede repetir cara: que no se eternice */
    const c6=[1,2,3,4,5,6];g.forEach(i=>t[i]=v>2&&g.length<7?c6.splice(Math.floor(rnd()*c6.length),1)[0]:1+Math.floor(rnd()*6));for(let c=6;c;c--){const q=g.filter(i=>t[i]===c);if(q.length)sig.push(q)}});
   b=sig;tir.push(t)}
  return{orden:b.flat(),tir}}
 const dura=d=>d?(ENTRA+TIRA*Math.max(...d.g.map(g=>g.tir.length))+FIN):0;
 function decide(grupos,op={}){
  const g=grupos.filter(x=>x.ids.length>1).map(x=>({p:x.p||0,ids:x.ids.slice(),...sortea(x.ids)}));if(!g.length)return[];
  G.dado={c:op.clave||'',t:op.titulo||'',n:op.n||0,k:G.k,g,...(op.x?{x:op.x}:{})};guardar();return g.map(x=>x.orden)}
 /* grupos empatados de una lista ya ordenada de mejor a peor. nota(x) es lo que se compara */
 function empates(l,nota){const g=[];l.forEach((x,i)=>{const a=g.at(-1);if(a&&a.v===nota(x))a.ids.push(x.id);else g.push({p:i+1,v:nota(x),ids:[x.id]})});return g.filter(x=>x.ids.length>1).map(({p,ids})=>({p,ids}))}
 function lanza(fichas,op={}){
  const l=fichas.map(f=>typeof f==='string'?{id:f}:f),ids=l.map(f=>f.id),c=[op.titulo||'',G.k,...ids.slice().sort()].join('|');
  if(ids.length<2)return Promise.resolve(ids);
  if(!G.dado||G.dado.c!==c)decide([{ids}],{...op,clave:c,x:Object.fromEntries(l.filter(f=>f.n).map(f=>[f.id,{n:f.n,c:f.c,cara:f.cara||''}]))});
  const o=G.dado.g[0].orden.slice();return muestra().then(()=>o)}

 /* ---- lo que se ve ---- */
 let tm=0,acaba=null;
 const hay=()=>!!acaba,puestoT=(p,fin)=>fin?'por no quedar en último lugar':p?`por el ${ORDI[p]||p+'.º'} puesto`:'';
 const mira=(id,cl)=>{const d=G.dado||{},y=(d.x||{})[id],x=cl.find(q=>q.id===id);
  return y?{n:y.n,c:y.c||'#574a37',cs:y.cara||''}:x?{n:x.n,c:x.c,cs:carasDe(x,3)}:{n:(G.j[id]||{}).n||'',c:(G.j[id]||{}).c||'#574a37',cs:G.j[id]?caraDe(G.j[id]):''}};
 /* t: la tirada que se ve; -1, antes de la primera; el total, cuando ya están todas */
 function pinta(t){
  const d=G.dado,cl=clasif(),n=cl.length,mx=Math.max(...d.g.map(g=>g.ids.length)),tot=d.g.reduce((a,g)=>a+g.ids.length,0);
  const e=$('desd');if(!e)return;const fi=tot>16?3:tot>8?2:1;e.style.setProperty('--m',fi>1?Math.min(mx,Math.ceil(tot/fi)):tot);e.style.setProperty('--f',fi);
  /* los nombres, todos del mismo tamaño: manda la palabra más larga */
  const no=d.g.flatMap(g=>g.ids.map(i=>mira(i,cl).n));e.style.setProperty('--l',Math.max(5,...no.map(x=>x.length>10?Math.max(...x.split(' ').map(p=>p.length)):x.length)));e.style.setProperty('--r',no.some(x=>x.length>10&&x.includes(' '))?2:1);e.classList.toggle('varios',d.g.length>1);
  const rep=t>0&&d.g.some(g=>g.tir[t]);let k=0;
  e.innerHTML=`<div class="dse"><h2>${esc(d.g.every(g=>t>=g.tir.length)?'¡Decidido!':rep?'¡Otra vez empate!':d.t||'¡Empate!')}</h2><div class="dsg">${d.g.map(g=>{
   const ya=t>=g.tir.length,orden=ya?g.orden:g.ids;
   return `<section style="--n:${g.ids.length}">${g.p?`<h3>${puestoT(g.p,g.p>1&&g.p+g.ids.length-1===n)}</h3>`:''}<div>${orden.map((id,i)=>{const x=mira(id,cl),tira=!ya&&t>=0&&g.tir[t][id],v=g.tir.slice(0,Math.max(0,ya?g.tir.length:t+1)).reduce((a,q)=>q[id]||a,0);
    return `<figure class="${ya&&!i?'gana':''} ${!ya&&t>0&&!tira?'fuera':''}" style="--c:${x.c};--i:${i};--k:${Math.max(1,(x.cs.match(/<(svg|img)/g)||[]).length)}"><span class="cs">${x.cs}</span><b>${esc(x.n)}</b><div class="dsd">${tira?IslaFx.cubo(tira,6,'',k++):v?cara6(v):'<i>?</i>'}</div><strong>${ya?g.p?g.p+i+'.º':i?'':'¡Gana!':''}&nbsp;</strong></figure>`}).join('')}</div></section>`}).join('')}</div>${t<0?'<p>Un dado por cabeza: quien más saque queda por delante.</p>':''}</div>`;
  IslaFx.ajusta(e,'h2,h3,figure b');
  /* si con muchos empatados no cupiera, se encoge entero */
  const c=e.firstElementChild,z=Math.min(1,innerHeight*.96/c.offsetHeight,innerWidth*.98/c.offsetWidth);if(z<1)c.style.transform=`scale(${z})`}
 const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 const cara6=v=>`<svg viewBox="0 0 100 100" role="img" aria-label="${v}"><rect x="6" y="6" width="88" height="88" rx="20" fill="#fffaf0" stroke="#1b120c" stroke-width="7"/>${PIP[v].map(i=>`<circle cx="${26+i%3*24}" cy="${26+Math.floor(i/3)*24}" r="9.500" fill="${v===1?'#c8281c':'#1b120c'}"/>`).join('')}</svg>`;
 function muestra(){
  salta();const d=G.dado;if(!d)return Promise.resolve();
  const e=document.createElement('div');e.id='desd';e.setAttribute('role','status');document.body.append(e);e.addEventListener('click',x=>{x.stopPropagation();salta()});
  const N=Math.max(...d.g.map(g=>g.tir.length));let t=-1;drumroll(.7);
  const paso=()=>{if(G.dado!==d&&(!G.dado||G.dado.c!==d.c||G.dado.k!==d.k)){salta();return}
   t++;pinta(t);if(t<N){if(quieto())ding();else IslaFx.suenaDado();tm=setTimeout(paso,TIRA)}else{fanfare();tm=setTimeout(salta,FIN)}};
  pinta(-1);tm=setTimeout(paso,ENTRA);
  return new Promise(ok=>acaba=ok)}
 /* se acaba, o se corta tocando: el resultado ya estaba puesto */
 function salta(){clearTimeout(tm);const e=$('desd'),f=acaba;acaba=null;if(e)e.remove();if(G&&G.dado&&f)G.dado.v=1;if(f){guardar();f()}}

 /* ---- la isla: el dado pertenece a un paso (n) y se enseña al entrar en él. Lo que falta por enseñar se suma al reloj del paso ---- */
 const toca=n=>!!(G.dado&&G.dado.n&&G.dado.n===n&&!G.dado.v),espera=n=>toca(n)?dura(G.dado):0;
 return{sortea,decide,empates,muestra,lanza,salta,hay,toca,espera,dura}
})();
if(typeof module!=='undefined')module.exports=Desempate;
