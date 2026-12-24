/* Los efectos de La isla: el dado, el sorteo, el cartel de cada zona, el barco y la victoria.
   Solo pintan. Ninguno guarda nada ni manda sobre la partida: si se recarga a mitad o se toca para saltarlo, la partida sigue desde lo guardado.
   Todo son transform y opacity, y con «reducir movimiento» no sale nada. */
const IslaFx=(()=>{
 const calla=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 let t=0,vel=1,al=null;
 function quita(){clearTimeout(t);al=null;const e=document.getElementById('isfx');if(e)e.remove()}
 /* pone una escena durante ms. toca: qué hacer si se salta. paso: no tapa los toques */
 function escena(cl,html,ms,toca,paso){
  if(calla())return false;quita();const e=document.createElement('div');e.id='isfx';e.className=cl+(paso?' paso':'');e.style.setProperty('--t',ms/vel+'ms');e.setAttribute('aria-hidden','true');e.innerHTML=html;document.body.append(e);al=toca||null;
  t=setTimeout(quita,ms/vel);return true}
 document.addEventListener('click',e=>{if(!e.target.closest('#isfx'))return;e.stopPropagation();const f=al;quita();if(f)f()},true);
 const luego=(ms,f)=>setTimeout(f,ms/vel),az=(a,b)=>a+Math.random()*(b-a),veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

 /* ---- el dado: un cubo de verdad, de seis caras. El número ya está sorteado: aquí solo se elige en qué postura acaba ---- */
 const PUN={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},POS={1:[0,0],6:[0,180],2:[-90,0],5:[90,0],3:[0,-90],4:[0,90]};
 const cara=(v,k)=>`<svg class="f${k}" viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96" rx="15"/>${PUN[v].map(i=>`<circle cx="${25+i%3*25}" cy="${25+Math.floor(i/3)*25}" r="${v===1?13:9.5}"/>`).join('')}</svg>`;
 const cubo=(v,lados=6,tipo='',i=0)=>`<div class="fxd ${tipo}" style="--rx:${POS[v][0]}deg;--ry:${POS[v][1]}deg;--i:${i}"><i class="so"></i><div class="cae"><div class="vis"><div class="cub">${[1,2,3,4,5,6].map(k=>cara(k===v?v:(k-1)%lados+1,k+(k===v?' val':''))).join('')}</div></div></div>${veces(6,k=>`<u style="--x:${(k-2.5)*1.1}em;--y:${-.3-(k%3)*.45}em"></u>`)}</div>`;
 function suenaDado(){[.42,.74,.98].forEach((s,i)=>hit(s/vel,.55-.14*i,.1,600+i*250));luego(1350,ding)}

 /* ---- el sorteo: las tarjetas pasan deprisa, frenan y la elegida salta al frente ---- */
 const dib=id=>{try{return DIB[id]?DIB[id]():''}catch(e){return''}},carta=j=>`<div class="fxc"><div>${dib(j.id)}</div><b>${esc(j.name)}</b></div>`;
 function sorteo(l,j,titulo){
  const o=l.filter(x=>x.id!==j.id),N=16,fila=Array.from({length:N+3},(_,i)=>i===N?j:o.length?o[(i*7+3)%o.length]:j);
  if(!escena('fxsor',`<h2>${esc(titulo)}</h2><div class="fxven"><div class="fxrod" style="--n:${N}">${fila.map((x,i)=>i===N?carta(x).replace('fxc','fxc ele'):carta(x)).join('')}</div></div><i class="fxfl"></i><strong>${esc(j.name)}</strong>`,2600))return false;
  for(let i=1;i<15;i++)hit(1.5*(i/15)**2.3/vel,.22,.04,1500);luego(1520,()=>{hit(0,.7,.2,900);fanfare()});return true}

 /* ---- las dos caras del duelo, y a quién le toca ---- */
 const lado=(x,c)=>`<div class="fxla ${c}" style="--c:${x.c}">${x.cara}<b>${esc(x.n)}</b></div>`;
 /* otros: las caras que pasan antes de que salga la rival */
 function duelo(a,b,otros){
  const tira=otros.length?[...otros,...otros,...otros,b].slice(-6):[b];
  if(!escena('fxdue',`${lado(a,'iz')}<div class="fxla de" style="--c:${b.c}"><div class="fxca"><div style="--n:${tira.length-1}">${tira.map(x=>x.cara).join('')}</div></div><b>${esc(b.n)}</b></div><em>contra</em>`,2300))return false;
  luego(620,()=>hit(0,.9,.5,2600));return true}
 const turno=x=>escena('fxtur',`<div style="--c:${x.c}">${x.cara}<b>${esc(x.n)}</b></div>`,1150,null,true);

 /* ---- el cartel de madera de cada zona, con su detalle ---- */
 const DET={
  gaviotas:()=>veces(5,i=>`<svg class="fxga" style="--i:${i};top:${8+i*9}%" viewBox="0 0 60 24"><path d="M2 14Q15-2 30 14 45-2 58 14" fill="none" stroke="#1b120c" stroke-width="9" stroke-linecap="round"/><path d="M2 14Q15-2 30 14 45-2 58 14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`),
  copos:()=>veces(16,i=>`<i class="fxco" style="left:${3+i*6.1}%;--i:${i%5};--s:${.5+i%4*.22}em"></i>`),
  luces:()=>`<div class="fxlu">${veces(16,i=>`<i style="--i:${i};--h:${Math.sin(i/15*Math.PI*3)**2*2.2}em;background:${['#ff5a3c','#f0b428','#8fd0c8','#7fc25a'][i%4]}"></i>`)}</div>`};
 const zona=(n,d,toca)=>escena('fxzon'+(n.length>11?' largo':''),`${(DET[d]||DET.luces)()}<div class="fxma"><b>${esc(n)}</b></div>`,1500,toca);

 /* ---- el barco ---- */
 const nave='<svg viewBox="-120 -190 240 250"><g stroke="#1b120c" stroke-width="7" stroke-linejoin="round"><path d="M10-20V-180" stroke-width="10"/><path d="M20-172 96-46H20Z" fill="#fff6dc"/><path d="M0-160-52-52H0Z" fill="#f0b428"/><path d="M10-182l34 9-34 12Z" fill="#c8281c"/><path d="M-112-24H112L82 40H-76Z" fill="#a9692f"/><path d="M-106-12H105" stroke="#fff6dc" stroke-width="8"/></g></svg>';
 const ola=(c,k)=>`<svg class="fxol o${k}" viewBox="0 0 2400 300" preserveAspectRatio="none"><path d="M0 60${veces(12,()=>'q50-70 100 0t100 0')}V300H0Z" fill="${c}" stroke="#1b120c" stroke-width="7"/></svg>`;
 function barco(x,destino,larga,toca){
  if(!escena('fxbar'+(larga?'':' corto'),`<div class="fxma"><b>${esc(destino)}</b></div>${ola('#8fd0c8',1)}<div class="fxna"><div>${x.cara}${nave}</div><s></s><s></s><s></s></div>${ola('#3b98a0',2)}${ola('#1f6f78',3)}<div class="fxte">${ola('#8fd0c8',4)}<i></i></div>`,larga?3000:1000,toca))return false;
  if(larga){[523,659,784].forEach((f,i)=>tone(f,.35,'triangle',.16,.3+i*.16));hit(1.7/vel,.35,.9,500)}else hit(0,.3,.5,600);return true}

 /* ---- la cima. p(x,y): de % del dibujo a píxeles de la pantalla ---- */
 const LUCES=[[27,68],[31,69],[86,71],[41,52],[33,49],[27,44],[60,48],[67,44],[80,40],[74,34],[26,28.5],[31,27.5],[51,23],[47,21],[53.500,19.500],[48.500,17],[51.500,14.500],[49.300,12],[50.500,9.500]];
 function victoria(x,p,toca){
  const at=([a,b])=>{const[q,r]=p(a,b);return`left:${q.toFixed(0)}px;top:${r.toFixed(0)}px`},col=['#ff5a3c','#f0b428','#8fd0c8','#fff6dc','#7fc25a'];
  if(!escena('fxvic',`${LUCES.map((l,i)=>`<i class="fxbo" style="${at(l)};--i:${i};--k:${col[i%5]}"></i>`).join('')}<i class="fxes" style="${at([50,6])}"></i>${veces(5,k=>`<div class="fxfu" style="left:${[16,82,30,70,50][k]}%;top:${[26,20,14,34,12][k]}%;--i:${k}">${veces(10,i=>`<i style="--a:${i*36}deg;background:${col[(k+i%2)%5]}"></i>`)}</div>`)}${veces(16,i=>`<svg class="fxtu" style="left:${2+i*6.2}%;--i:${i%6};--g:${az(200,520).toFixed(0)}deg" viewBox="0 0 60 34"><path d="M4 8h52v20H4Z" fill="#e2b062" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/><g fill="#fff3d3"><ellipse cx="18" cy="16" rx="6" ry="4"/><ellipse cx="38" cy="20" rx="6" ry="4"/></g></svg>`)}<div class="fxeq ${x.gente.length>5?'muchas':''}" style="--c:${x.c}"><h2>¡${esc(x.n)}!</h2><div>${x.gente.map(([c,n])=>`<span>${c}<b>${esc(n)}</b></span>`).join('')}</div><p>${x.gente.length>1?'¡Habéis llegado a la cima!':'¡Ha llegado a la cima!'}</p></div>`,6400,toca))return false;
  [0,.7,1.3,2.1,3].forEach((s,i)=>luego(1500+s*1000,()=>hit(0,.45,.5,1800+i*300)));luego(2300,fanfare);return true}
 return{sorteo,duelo,turno,zona,barco,victoria,cubo,suenaDado,quita,velocidad:v=>vel=Math.max(1,v),hay:()=>!!document.getElementById('isfx')}
})();
