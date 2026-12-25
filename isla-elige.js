/* La isla: quien va último elige el minijuego de la ronda entre tres.
   Desde que una ficha pasa de la mitad del camino, una ronda sí y otra no; las demás, con la ruleta de siempre.
   No es un paso del motor: se está en «mapa» con G.isla.tres = {id: ficha que elige, ops: [ids de los juegos], ya: el elegido, az: 1 si ha sido a suertes}. G.isla.elr es la última ronda
   en que se eligió. Todo se guarda antes de enseñarse, así que aguanta una recarga. Aquí están las reglas y el dibujo; los relojes y los envíos, en isla.js. */
const IslaElige=(()=>{
 const TOPE=20000,SOLO=7000,LUCE=2200;/* ms para elegir, si no hay ningún móvil encendido, y con la elegida ya a la vista */
 const QUE={cerca:'Una cifra difícil: gana quien más se acerque',time:'Dónde y en qué año se hizo la foto',reto:'Cinco cosas de una categoría, a contrarreloj',dibujo:'Dibujad a alguien con el dedo y votad el mejor',quien:'Votad a quién le pega más',busca:'Encontrad en casa lo que pide la tele'};
 const que=j=>j.que||QUE[j.id]||(j.pasos||[''])[0];
 const mezcla=(l,rnd)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const k=Math.floor(rnd()*(i+1));[l[i],l[k]]=[l[k],l[i]]}return l};
 const toca=s=>s.f.length>1&&s.f.some(f=>f.pos>s.n/2)&&s.elr!==s.r-1&&s.elr!==s.r;
 const ultima=(s,rnd)=>{const m=Math.min(...s.f.map(f=>f.pos));return mezcla(s.f.filter(f=>f.pos===m),rnd)[0].id};
 /* l: los juegos que valen ahora. Primero los que no han salido; si no llegan a tres, los que hace más que salieron */
 function saca(s,l,rnd){
  if(!toca(s)||l.length<2)return null;const v=j=>s.hechos.lastIndexOf(j.id);
  return{id:ultima(s,rnd),ops:mezcla(mezcla(l,rnd).sort((a,b)=>v(a)-v(b)).slice(0,3),rnd).map(j=>j.id)}}
 /* las cartas de la tele. x: {n, c} de la ficha; hay: si tiene algún móvil encendido; cuenta: la barra del tiempo */
 const cartas=(t,x,cara,hay,cuenta)=>`<div class="iscar isel ${t.ya?'ya':''}" style="--c:${x.c}"><div class="iseq">${cara}<h2>${t.ya?t.az?'¡Sale a suertes!':'¡Elegido!':`${esc(x.n)} va el último: ¡elige minijuego en su móvil!`}</h2></div><div class="isel3">${t.ops.map((id,i)=>{const j=juego(id);return`<button data-is="tres:${esc(id)}" class="${t.ya===id?'ele':''}" style="--i:${i}" ${t.ya?'disabled':''}><span>${IslaFx.dib(id)}</span><b>${esc(j.name)}</b><small>${esc(que(j))}</small></button>`}).join('')}</div>${t.ya?'':`<p>${hay?'Tocad uno en el móvil.':'Sin móvil encendido: saldrá uno a suertes.'}</p>${cuenta}`}</div>`;
 const paraMovil=t=>({f:t.id,ya:t.ya||'',az:t.az||0,ops:t.ops.map(id=>[id,juego(id).name,que(juego(id))])});
 /* el móvil: los mismos tres para la ficha que elige; los demás esperan */
 function movil(t,mia,n,enviado){
  const o=t.ops.find(x=>x[0]===t.ya);if(o)return espera(esc(o[1]),t.az?'Ha salido a suertes. Mira la tele.':mia?'¡Buena elección! Mira la tele.':'Lo ha elegido '+esc(n)+'.',mia?7:4);
  if(!mia)return espera('Elige '+esc(n),'Va último y escoge el minijuego.',2);if(enviado)return espera('Enviado','Mira la tele.',4);
  return`<h2>¡A elegir minijuego!</h2><div class="iselm">${t.ops.map((x,i)=>`<button class="btn" data-m="isla" data-a="e${i}"><span>${IslaFx.dib(x[0])}</span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></button>`).join('')}</div>`}
 return{toca,ultima,saca,cartas,paraMovil,movil,ms:(t,hay)=>t.ya?LUCE:hay?TOPE:SOLO};
})();
if(typeof module!=='undefined')module.exports=IslaElige;
