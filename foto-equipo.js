/* ================= LA FOTO DEL EQUIPO: un muñeco por equipo =================
   img/equipos/<n>.webp, de 320×320 y transparente. Son los 43 muñecos de img/iconos, recortados, con los más navideños delante. En el equipo, en la partida
   guardada y por la red va solo su número: p.fe. El orden de LISTA no se cambia: para añadir uno, su imagen y su nombre al final.
   Cada equipo recibe una al azar que no esté cogida (asigna()) y se cambia con el nombre, desde la tele o desde un móvil del equipo.
   Quien va solo no tiene. Las caras de la gente salen al lado, nunca en su lugar. */
const FotoEq=(()=>{
 const LISTA=['El regalo','El guante','El saco','El roscón','La pera','La cesta','La hucha','La bola','La olla','La isla del turrón','La tarta','El micrófono','El altavoz','La tetera','El lobo disfrazado','El globo','El despertador','La cartera','El calendario','El sobre detective','El espejo','La llave','El cuadro','El tintero','Las maletas','Los bolos','El muñeco de madera','Los bocadillos','Los labios','El cerebro','La torre','Los guantes de boxeo','La diana','El cronómetro','La claqueta','La encuesta','El panel','La balanza','La etiqueta','La urna','El mazo','La cámara','El angelito'];
 const vale=n=>Number.isInteger(n)&&n>0&&n<=LISTA.length,url=n=>`img/equipos/${n}.webp`,falla=new Set();
 /* ---- tele ---- */
 const cogida=(n,yo)=>lista().some(p=>p.g&&p.id!==yo&&p.fe===n);
 /* a cada equipo la suya: el que no tiene, o la tiene repetida al juntar o al volver, recibe otra libre */
 function asigna(){
  const usadas=new Set();lista().forEach(p=>{if(!p.g){delete p.fe;return}if(vale(p.fe)&&!usadas.has(p.fe))usadas.add(p.fe);else p.fe=0});
  lista().forEach(p=>{if(!p.g||p.fe)return;const l=LISTA.map((_,i)=>i+1).filter(n=>!usadas.has(n));p.fe=l.length?l[Math.floor(Math.random()*l.length)]:1+Math.floor(Math.random()*LISTA.length);usadas.add(p.fe)})}
 function cambia(p,n){
  if(!p||!p.g||!vale(n)||p.fe===n)return '';if(cogida(n,p.id))return 'Esa foto ya la tiene otro equipo';
  p.fe=n;toast('«'+p.n+'» estrena foto');if(G.fase==='gira'||G.fase==='podio'&&G.paso<3)fichas();else pintar();panel();emitir();Equipos.pinta();return ''}
 /* ---- pintar: sirve en la tele y en el móvil ---- */
 const de=p=>p&&p.g&&vale(p.fe)&&!falla.has(p.fe)?p.fe:0;
 const img=(p,clase='')=>de(p)?`<img class="fe ${clase}" data-fe="${p.fe}" src="${url(p.fe)}" alt="">`:'';
 document.addEventListener('error',e=>{const n=e.target&&e.target.dataset&&+e.target.dataset.fe;if(!n)return;falla.add(n);e.target.remove()},true);
 addEventListener('online',()=>falla.clear());
 /* dentro del dibujo de la ficha de la isla: si no está bajada todavía, sale la cara */
 const lista0=new Map(),lista1=n=>{const i=lista0.get(n);if(i)return i.complete&&i.naturalWidth>0;const x=new Image();x.src=url(n);lista0.set(n,x);return false};
 const lista2=p=>de(p)&&lista1(p.fe)?p.fe:0;
 const enSvg=(p,l)=>`<image href="${url(p.fe)}" x="${-l/2}" y="${-l/2}" width="${l}" height="${l}"/>`;
 /* la rejilla. o: {ahora(), cogida(n), pon(n)} */
 let reja=null;
 function abre(o){
  cierra();const d=reja=document.createElement('dialog');d.className='fotos';d.setAttribute('aria-labelledby','fott');
  d.innerHTML=`<h2 id="fott">La foto del equipo</h2><div class="fot">${LISTA.map((n,i)=>`<button data-fo="${i+1}" aria-label="${n}"><img src="${url(i+1)}" alt=""></button>`).join('')}</div><button class="btn ghost" data-fo="0">Volver</button>`;
  const mira=()=>d.querySelectorAll('.fot button').forEach(b=>{const n=+b.dataset.fo,c=o.cogida(n);b.disabled=c;b.title=c?'Ya la tiene otro equipo':'';b.classList.toggle('el',o.ahora()===n);b.setAttribute('aria-pressed',o.ahora()===n)});
  mira();const t=setInterval(mira,500);
  const fin=()=>{clearInterval(t);if(reja===d)reja=null;d.remove()};
  d.addEventListener('click',e=>{const b=e.target.closest('[data-fo]');if(!b)return;A();const n=+b.dataset.fo;d.close();fin();if(n&&n!==o.ahora())o.pon(n)});
  d.addEventListener('keydown',e=>e.stopPropagation());d.addEventListener('close',()=>fin());document.body.append(d);d.showModal();const b=d.querySelector('.fot .el');if(b)b.focus()}
 function cierra(){if(reja)reja.close()}
 const abreTele=id=>{const p=()=>G.j[id];if(p()&&p().g){const x=p();/* el equipo puede cambiar de móvil con la rejilla abierta */const y=()=>lista().find(q=>q===x)||p();abre({ahora:()=>(y()||{}).fe,cogida:n=>cogida(n,(y()||{}).id),pon:n=>{const t=cambia(y(),n);if(t)toast(t)}})}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-foto]');if(b&&G&&!eligiendo){A();abreTele(b.dataset.foto)}});
 /* ---- móvil ---- */
 const otra=n=>{const g=Juntos.miGrupo();return E.js.some(p=>p!==g&&p.g&&p.fe===n)};
 const boton=(p,ya)=>p.g&&vale(p.fe)?`<button class="btn ghost bfe" data-m="jfoto" ${ya||''}>${img(p)}Cambiar la foto del equipo</button>`:'';
 ACM.jfoto=()=>{const g=Juntos.miGrupo();if(!g||!g.g||Juntos.quieto())return;A();abre({ahora:()=>(Juntos.miGrupo()||{}).fe,cogida:otra,pon:n=>{Juntos.pide({t:'foto',f:n},()=>{const x=Juntos.miGrupo();return !x||!x.g||x.fe===n||otra(n)});pintarM()}})};
 return{LISTA,vale,asigna,cambia,cogida,de,img,lista:lista2,enSvg,abreTele,boton,cierra}
})();
