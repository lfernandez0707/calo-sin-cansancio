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

 /* ---- el barco: el mar, las olas, el velero y la isla de destino son recortes de los fondos ilustrados. Se piden al empezar la partida ---- */
 const pic=(n,c)=>`<img class="${c}" src="img/corto/isla-${n}.webp" alt="">`;
 const prepara=l=>{['arbol',...(l.length>1?['mar','olas','velero',...l.slice(1).map(x=>x+'-lejos')]:[])].forEach(n=>new Image().src=`img/corto/isla-${n}.webp`)};
 function barco(x,destino,larga,toca,id){
  if(!escena('fxbar'+(larga?'':' corto'),`${pic('mar','fxmar')}${pic('olas','fxol o1')}${pic(id+'-lejos','fxlej')}<div class="fxna"><div>${pic('velero','')}${x.cara}</div></div>${pic('olas','fxol o2')}<div class="fxma"><b>${esc(destino)}</b></div>`,larga?3000:1000,toca))return false;
  if(larga){[523,659,784].forEach((f,i)=>tone(f,.35,'triangle',.16,.3+i*.16));hit(1.7/vel,.35,.9,500)}else hit(0,.3,.5,600);return true}

 /* ---- la cima. p(x,y): de % del dibujo a píxeles de la pantalla ----
    Se hace de noche, el árbol se enciende en su sitio de abajo arriba, viene al centro y delante sale el equipo entre fuegos */
 /* bolas del árbol, en % de su recorte, y su color */
 const BOLAS=[[35,85,1],[25,80,3],[64,84,1],[76,80,0],[17,76,1],[85,75,0],[39,74,0],[55,73,2],[28,65,1],[70,64,0],[75,58,1],[40,57,0],[51,58,2],[64,49,0],[45,42,2],[69,42,2],[51,38,1],[59,35,0],[47,23,1],[54,23,1]],LUZ=['#ff5a3c','#ffd75e','#6fb4ff','#e8fbff'];
 /* un fuego: chispas en abanico (se abren) y su cola, vencida hacia abajo (caen) */
 const rayos=(c,d)=>{let h='';for(let i=0;i<30;i++){const a=(i+(d?.5:0))/30*Math.PI*2,R=[94,62,80][i%3],X=Math.cos(a),Y=Math.sin(a),q=v=>v.toFixed(1),x=X*R,y=Y*R+(d?34:0);h+=`<path d="M${q(X*R*.42)} ${q(Y*R*.42)}Q${q(X*R*.8)} ${q(Y*R*.8)} ${q(x)} ${q(y)}" stroke="${c[i%2]}" stroke-width="${d?2:2.8}" ${d?'stroke-dasharray="1 7"':''}/><circle cx="${q(x)}" cy="${q(y)}" r="${d?2:3.2}" fill="${d?c[i%2]:'#fffbe8'}"/>`}return`<svg viewBox="-110 -110 220 230" fill="none" stroke-linecap="round">${h}</svg>`};
 const COL=[['#ffd75e','#ff8a3c'],['#ff6a5a','#ffd0c0'],['#8fe3ff','#fff6dc'],['#9bea7c','#ffe98a'],['#ffd75e','#fff6dc'],['#ff9ad0','#ffd75e']];
 /* el árbol encendido, para quien lo necesite */
 const arbol=()=>pic('arbol','')+BOLAS.map(([l,t,k],i)=>`<i class="fxbo" style="left:${l}%;top:${t}%;--i:${i};--k:${LUZ[k]}"></i>`).join('')+'<i class="fxbo es" style="left:50%;top:11%;--i:22;--k:#ffe98a"></i>';
 function victoria(x,p,toca){
  const alto=innerHeight*.52,ancho=alto*495/652,X=(innerWidth-ancho)/2,[a,b]=p(43.125,3.333),[c]=p(56.875,3.333);
  if(!escena('fxvic',`<i class="fxno"></i>${COL.map((k,i)=>`<div class="fxfu" style="left:${[17,83,30,71,12,88][i]}%;top:${[30,24,15,13,17,40][i]}%;--i:${i}"><div>${rayos(k,0)}${rayos(k,1)}</div></div>`).join('')}<div class="fxar" style="left:${X.toFixed(0)}px;top:0;width:${ancho.toFixed(0)}px;height:${alto.toFixed(0)}px;--x:${(a-X).toFixed(0)}px;--y:${b.toFixed(0)}px;--z:${((c-a)/ancho).toFixed(4)}"><svg class="fxra" viewBox="-100 -100 200 200">${veces(12,i=>`<path d="M0 0-9-100H9Z" transform="rotate(${i*30})"/>`)}</svg>${arbol()}</div>${veces(12,i=>`<svg class="fxtu" style="left:${2+i*8.4}%;--i:${i%6};--g:${az(200,520).toFixed(0)}deg" viewBox="0 0 60 34"><path d="M4 8h52v20H4Z" fill="#e2b062" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/><g fill="#fff3d3"><ellipse cx="18" cy="16" rx="6" ry="4"/><ellipse cx="38" cy="20" rx="6" ry="4"/></g></svg>`)}<div class="fxeq n${x.gente.length>8?'c':x.gente.length>4?'b':x.gente.length>1?'a':'s'}" style="--c:${x.c};--m:${Math.ceil(x.gente.length/2)}"><h2>¡${esc(x.n)}!</h2><div>${x.gente.map(([c,n],i)=>`<span style="--i:${i}">${c}<b>${esc(n)}</b></span>`).join('')}</div><p>${x.gente.length>1?'¡Habéis llegado a la cima!':'¡Ha llegado a la cima!'}</p></div>`,6400,toca))return false;
  [0,.45,.9,1.4,1.9,2.4].forEach((s,i)=>luego(2100+s*1000,()=>hit(0,.45,.5,1800+i*300)));luego(2500,fanfare);return true}
 return{dib,arbol,prepara,sorteo,duelo,turno,zona,barco,victoria,cubo,suenaDado,quita,velocidad:v=>vel=Math.max(1,v),hay:()=>!!document.getElementById('isfx')}
})();
