/* ================= EL TUTORIAL DE LA ISLA: un corto de dibujos en once escenas =================
   Solo pinta. La escena por la que va la lleva Isla en G.isla.guia (1, 2…; 0 = no hay), y su reloj es el de los pasos de la isla: aquí no se guarda nada.
   Desde el «?» se ve suelto (repaso): entonces la escena y el reloj son de aquí, y la partida espera.
   En isla-tuto.css el estado normal de cada cosa es el final de su animación: con «reducir movimiento» se quitan las animaciones y la escena queda entera. */
const Tuto=(()=>{
 const pic=n=>`<img src="img/corto/${n}.webp" alt="">`,veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 /* id: [pose del cuñado, segundos, frase, decorado] */
 const ESC={
  titulo:[1,9,()=>'¡Llegad al <b>árbol</b> antes que nadie!','mar'],
  juego:[2,7,()=>'Cada ronda, un <b>minijuego</b>. ¡Jugáis todos!','rojo'],
  podio:[5,7,()=>'¡Más <b>puntos</b>, mejor <b>dado</b>! Y luego, a cero.','oro'],
  dado:[3,8,()=>'Toca el <b>dado</b> en tu móvil… ¡y a saltar!','verde'],
  casillas:[6,10,()=>'Donde caes, <b>¡pasa algo!</b>','oro'],
  especiales:[4,10,()=>'Y estas son las <b>especiales</b>.','rojo'],
  nuevas:[2,10.5,()=>'En estas, <b>¡decides tú!</b>','oro'],
  camino:[8,10,()=>'Y en el camino, <b>¡peligros!</b>','verde'],
  fabrica:[3,7,()=>'Y en la <b>fábrica</b>, dos más.','rojo'],
  barco:[1,6.5,()=>'De isla en isla se va <b>en barco</b>.','mar'],
  final:[7,7,()=>'Gana quien llega <b>antes</b>. <b>¡A jugar!</b>','noche']};
 const lista=x=>Object.keys(ESC).filter(k=>!['barco','fabrica'].includes(k)||x.islas.length>1&&(k==='barco'||Casillas.hay.fab));
 const ms=(i,x)=>1000*(ESC[lista(x)[i-1]]||[0,7])[1];
 const caras=(x,n)=>Array.from({length:n},(_,i)=>x.caras[i%x.caras.length]);

 /* ---- cada escena devuelve lo que hay en el escenario. x: lo que cuenta la isla (caras, islas, juegos, cifras) ---- */
 const vin=(t,i,cuerpo,x)=>`<div class="tuv" style="--d:${.9+i*1.9}s"><div class="tua tv-${t}">${cuerpo}</div><p>${x.insignia(t)}<span><b>${x.tit[t]}</b><small>${x.ley[t]}</small></span></p></div>`;
 const losa=(n,f)=>`<div class="tul">${veces(n,i=>`<u>${f?f(i):''}</u>`)}</div>`;
 const HAZ={
  titulo:x=>`<div class="tui n${x.islas.length}">${x.islas.map((k,i)=>`<div style="--d:${3+i*.5}s">${pic('isla-'+k+'-lejos')}</div>`).join('')}</div><div class="tuf">${caras(x,x.caras.length).map((c,i)=>`<div style="--i:${i}">${c}</div>`).join('')}</div>`,
  juego:x=>{const l=x.juegos,N=14,e=l[N%l.length];return`<div class="tutir"><div style="--n:${N}">${veces(N+2,i=>`<div class="${i===N?'ele':''}">${x.dibujo(i===N?e:l[i%l.length])}</div>`)}</div></div><div class="tuf bajo">${caras(x,x.caras.length).map((c,i)=>`<div style="--i:${i}">${c}</div>`).join('')}</div>`},
  podio:x=>`<div class="tup">${[1,0,2,3].filter(i=>i<x.caras.length).map(i=>`<div class="p${i+1}" style="--d:${.7+[.0,.9,1.8,2.7][i]}s"><div class="di">${x.dados(i)}</div>${x.caras[i]}<b>${i+1}º</b></div>`).join('')}</div>`,
  dado:x=>`<div class="tum"><div>${x.dado(5)}<b>¡Tirar!</b></div></div><div class="tud">${IslaFx.cubo(5,6,'',0,1650)}</div><div class="tuc">${losa(6,i=>i||'')}<div class="tfi"><div>${x.caras[0]}</div></div></div>`,
  casillas:x=>vin('avanza',0,losa(4)+`<div class="tfi">${x.caras[0]}</div>${veces(3,i=>`<s style="--i:${i}"></s>`)}`,x)+vin('retrocede',1,losa(4)+`<div class="tfi">${x.caras[1%x.caras.length]}</div>`,x)
   +vin('otra',2,`<div class="d1">${x.dado(3)}</div><div class="d2">${x.dado(6)}</div>`,x)+vin('cambio',3,losa(4)+`<div class="tfi">${x.caras[0]}</div><div class="tfj">${x.caras[1%x.caras.length]}</div>`,x),
  especiales:x=>vin('duelo',0,`<div class="tfi">${x.caras[0]}</div><div class="tfj">${x.caras[1%x.caras.length]}</div><em>¡contra!</em><i class="ap">¿Quién gana? Acertar da ${x.apuesta}</i>`,x)
   +vin('reto',1,`<svg class="mo" viewBox="0 0 200 100"><path d="M0 100 70 22 104 62 128 40 200 100Z" fill="#1f6f78" stroke="#1b120c" stroke-width="5" stroke-linejoin="round"/><path d="M52 42 70 22 86 41 74 48 66 40Z" fill="#fff" stroke="#1b120c" stroke-width="4" stroke-linejoin="round"/></svg><div class="tfi">${x.caras[2%x.caras.length]}</div><q>¡Sí!</q>`,x)
   +vin('sorpresa',2,`<svg class="re" viewBox="-60 -70 120 130"><g stroke="#1b120c" stroke-width="5" stroke-linejoin="round"><path d="M-42-8h84v62h-84Z" fill="#c8281c"/><path d="M-9-8H9v62H-9Z" fill="#f0b428"/><g class="ta"><path d="M-50-30h100v24H-50Z" fill="#e0402c"/><path d="M-9-30H9v24H-9Z" fill="#f0b428"/><path d="M0-30C-34-66-46-34 0-30 46-34 34-66 0-30Z" fill="#f0b428"/></g></g></svg><b class="bi">+</b><b class="bu">−</b>`,x)
   +(x.contra?vin('contra',3,`<div class="tfi">${x.caras[0]}</div><q>¡Es verdad!</q><div class="co">${[1,2,3].map(i=>`<div style="--i:${i}">${x.caras[i%x.caras.length]}</div>`).join('')}</div>`,x):''),
  nuevas:x=>['juntos','doble','trueque','nevada'].map((t,i)=>vin(t,i,Casillas.tuto[t](x),x)).join(''),
  fabrica:x=>['cinta','maquina'].map((t,i)=>vin(t,i,Casillas.tuto[t](x),x)).join(''),
  camino:x=>vin('control',0,`${pic('isla-verja')}<div class="tfi">${x.caras[0]}</div><i class="ap">¡Hay que sumar!</i>`,x)+vin('pozo',1,`${pic('isla-cueva')}${pic('isla-grunon')}<div class="tfi">${x.caras[1%x.caras.length]}</div>`,x)+vin('cepo',2,Casillas.tuto.cepo(x),x),
  barco:x=>`<div class="tub"><div class="is">${pic('isla-'+x.islas[1]+'-lejos')}</div><div class="ba"><div>${pic('isla-velero')}${x.caras[0]}</div></div><div class="ol">${pic('isla-olas')}</div></div>`,
  final:x=>`<div class="tug">${IslaFx.arbol()}</div>${caras(x,x.caras.length).slice(0,4).map((c,i)=>`<div class="tuh h${i}" style="--i:${i}">${c}</div>`).join('')}`};
 const SON={
  titulo:t=>{[392,494,587,784,587,784].forEach((f,i)=>t(.25+i*.17,()=>tone(f,.2,'triangle',.2)));t(3,()=>ding())},
  juego:t=>{for(let i=1;i<14;i++)t(.8+2.4*(i/14)**1.8,()=>hit(0,.22,.04,1500));t(3.4,fanfare)},
  podio:t=>[2,1,0,3].forEach((_,i)=>t(1.1+i*.9,()=>{hit(0,.6,.12,500);tone(330+i*110,.2,'triangle',.18)})),
  dado:t=>{t(1.3,()=>tone(660,.1,'square',.08));t(1.65,()=>IslaFx.suenaDado());for(let i=0;i<5;i++)t(3.75+i*.5,()=>tone(392+i*66,.12,'triangle',.2))},
  casillas:t=>{t(1.9,ding);t(3.8,()=>{tone(330,.2,'triangle',.2);tone(247,.35,'triangle',.2,.15)});t(5.7,ding);t(7.6,()=>{tone(523,.15,'triangle',.18);tone(784,.15,'triangle',.18,.12)})},
  especiales:t=>{t(1.7,()=>hit(0,.8,.25,900));t(3.8,ding);t(5.7,()=>[659,784,988,1319].forEach((f,i)=>tone(f,.16,'triangle',.16,i*.09)));t(7.4,()=>tone(294,.3,'triangle',.2))},
  camino:t=>{t(1.8,()=>hit(0,.8,.3,2200));t(3.8,()=>{for(let i=0;i<6;i++)tone(880*2**(-i/5),.14,'triangle',.14,i*.12)});t(5.8,()=>hit(0,.8,.12,2600))},
  nuevas:t=>{t(1.7,()=>[784,988,784,988].forEach((f,i)=>tone(f,.09,'square',.05,i*.11)));t(3.4,()=>IslaFx.suenaDado());t(5.6,ding);t(7.4,()=>[1568,1319,1175].forEach((f,i)=>tone(f,.4,'sine',.12,i*.2)))},
  fabrica:t=>{t(1.6,()=>{for(let i=0;i<8;i++)hit(i*.1,.25,.05,700+i*160)});t(3.6,ding)},
  barco:t=>{t(.4,()=>hit(0,.3,.9,500));[523,659,784].forEach((f,i)=>t(1+i*.16,()=>tone(f,.35,'triangle',.16)))},
  final:t=>{t(1.9,fanfare)}};

 let ver='',x0=null,mandos=null,relojes=[],pausado=false,repaso=null;
 const el=()=>document.getElementById('tuto');
 function calla(){relojes.forEach(clearTimeout);relojes=[]}
 function grano(){/* una sola vez: un puñado de ruido que luego solo se mueve */
  if(grano.u)return grano.u;const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),d=g.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=Math.random()*60}g.putImageData(d,0,0);return grano.u=c.toDataURL()}
 /* i: escena, desde 1. m: {sig,atras,pausa,salta,fin}: qué hace cada botón y qué pone el último */
 function pon(i,x,m,sello){
  mandos=m;x0=x;const clave=sello+'·'+i;if(ver===clave&&el())return;ver=clave;pausado=false;calla();
  const l=lista(x);i=Math.min(i,l.length);const k=l[i-1],[pose,seg,frase,fondo]=ESC[k];let e=el();if(!e){e=document.createElement('div');e.id='tuto';document.body.append(e)}
  e.className='tu-'+k+' f-'+fondo;e.innerHTML=`<div class="tuw">${fondo==='mar'?pic('isla-mar'):`<svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice"><g>${veces(12,n=>`<path d="M0 0-20-150H20Z" transform="rotate(${n*30})"/>`)}</g></svg>`}</div>
   <div class="tus">${HAZ[k](x)}</div><div class="tuq">${pic('pose'+pose)}</div><div class="tug0"><p>${frase()}</p></div>
   ${k==='titulo'?'<div class="tuk"><div><small>El cuñado sabelotodo presenta</small><h1>La isla<br>del turrón</h1><small>Corto de dibujos, en una sola bobina</small></div></div>':''}
   <div class="tuz"><i style="background-image:url(${grano()})"></i><b></b><s></s></div><div class="tuo"><i></i></div>
   <div class="tun"><button class="btn sm ghost" data-tu="atras" ${i<2?'disabled':''}>Atrás</button><button class="btn sm ghost" data-tu="pausa" ${i===l.length?'hidden':''}>Pausa</button><span>${l.map((_,n)=>`<i class="${n===i-1?'ya':''}"></i>`).join('')}</span><button class="btn sm ghost" data-tu="salta">Saltar</button><button class="btn red" data-tu="sig">${i<l.length?'Siguiente':esc(m.fin)}</button></div>`;
  if(SON[k]&&!matchMedia('(prefers-reduced-motion:reduce)').matches)SON[k]((s,f)=>relojes.push(setTimeout(()=>{if(!pausado&&el())f()},s*1000)))}
 function quita(){if(!ver&&!el())return;ver='';calla();const e=el();if(e)e.remove()}
 function pausa(si){pausado=si;const e=el();if(!e)return;e.classList.toggle('quieto',si);const b=e.querySelector('[data-tu=pausa]');if(b)b.textContent=si?'Seguir':'Pausa'}

 /* ---- el repaso, desde el «?» ---- */
 function repasa(x,alCerrar){repaso={i:1,x,t:0,fin:0,resto:0,alCerrar};paso(1)}
 function paso(i){const r=repaso,n=lista(r.x).length;clearTimeout(r.t);if(i>n){cierra();return}r.i=Math.max(1,i);
  pon(r.i,r.x,{fin:'Volver al juego',sig:()=>paso(r.i+1),atras:()=>paso(r.i-1),salta:cierra,pausa:()=>{if(pausado){pausa(false);r.fin=Date.now()+r.resto;r.t=setTimeout(()=>paso(r.i+1),r.resto)}else{clearTimeout(r.t);r.resto=Math.max(600,r.fin-Date.now());pausa(true)}}},'repaso');
  if(r.i<n){r.fin=Date.now()+ms(r.i,r.x);r.t=setTimeout(()=>paso(r.i+1),ms(r.i,r.x))}}
 function cierra(){const r=repaso;if(!r)return;clearTimeout(r.t);repaso=null;quita();r.alCerrar()}
 if(typeof document!=='undefined'){
  document.addEventListener('click',e=>{const b=e.target.closest('[data-tu]');if(!b||!mandos)return;e.stopPropagation();A();tick();mandos[b.dataset.tu]()},true);
  /* en el repaso, las teclas son del corto y no de la partida */
  document.addEventListener('keydown',e=>{if(!repaso)return;const b=e.target.tagName==='BUTTON'&&[' ','Enter'].includes(e.key);if(b){e.stopPropagation();return}const f={ArrowRight:'sig',Enter:'sig',' ':'pausa',ArrowLeft:'atras',Escape:'salta'}[e.key];if(!f)return;e.preventDefault();e.stopImmediatePropagation();mandos[f]()},true)}
 return{pon,quita,pausa,parado:()=>pausado,cuantas:x=>lista(x).length,ms,repasa,cierra,repasando:()=>!!repaso}
})();
