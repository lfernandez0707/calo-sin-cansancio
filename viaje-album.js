/* Los cromos de Zaragoza: se consiguen con una foto hecha en el momento. Es también el ejemplo de cómo se hace un juego (docs/viaje.md) */
(()=>{
 /* [nombre, pista, puntos]: 1 fácil, 2 media, 3 difícil. El cuarto dato es su emoji, para los que no tienen dibujo. El número de cada uno se guarda en los móviles: añadir solo por el final */
 const CROMOS=[['Basílica del Pilar','La de las cúpulas de colores',1],['La Seo','La otra catedral, con un muro que parece un mosaico',1],['La Aljafería','Un palacio con foso, en la calle de los Diputados. Lunes a sábado, de 10:00 a 17:15',3],['Puente de Piedra','El más antiguo sobre el Ebro',2],['León del puente','Hay cuatro, muy serios',2],['César Augusto','El romano que dio nombre a la ciudad',2],
 ['El caballito','De bronce, cerca de la Lonja',2],['Fuente de la Hispanidad','Una cascada en la plaza del Pilar',1],['Goya','Una estatua, un cuadro o un cartel suyo',2],['Tapa en el Tubo','Las calles estrechas de las tapas',2],['Adoquín','El caramelo gigante',2],['El cierzo','Alguien despeinado por el viento',3],
 ['Murallas romanas','Piedras muy viejas al lado del Mercado Central',1],['Torreón de la Zuda','Una torre cuadrada junto a las murallas',2],['Mercado Central','Un edificio lleno de puestos de comida',1],['Teatro romano','Unas gradas romanas que se ven desde la calle San Jorge. El museo, en el 12: martes, de 10:00 a 14:00 y de 17:00 a 21:00',2],['La Bola del Mundo','El planeta entero, en una punta de la plaza del Pilar',1],['El belén gigante','Figuras de tamaño real en la plaza del Pilar. Cierra de 14 a 16 h',1],
 ['Pista de hielo','Gente patinando en la plaza del Pilar',1],['Monumento a los Sitios','Piedra y bronce, muy alto, en la plaza de los Sitios',3],['Puerta del Carmen','Una puerta sin muralla, con marcas de cañonazos',3],['Torre de la Magdalena','Ladrillo con cerámica verde y blanca, en la plaza de la Magdalena',3],['Frutas de Aragón','Fruta con chocolate, envuelta en papel de colores',2],['El tranvía','Para al lado de las murallas',1],
  ['Pasaje del Ciclón','Galería comercial antigua. Plaza del Pilar, 14-16',2,'🏬'],['Arco del Deán','Detrás de La Seo, al salir de la catedral',1,'🚪'],['Pasaje de los Giles','En el Tubo, entre El Cuartelillo y Almau',3,'🚶'],
  ['Plaza de San Felipe','Donde estaba la Torre Nueva',1,'📐'],['Torre mirador del Pilar','Lunes a jueves, 10:30 a 14 y 15 a 19:30',2,'🔭'],['Patio de la Infanta','San Ignacio de Loyola, 16. Lunes a sábado, 10 a 14 y 17 a 20',3,'🏺'],
  ['Museo Goya','Calle Santiago, 28. Martes, 10 a 20. Lunes, cerrado',2,'🖌️'],['La Estrella','Luces en el Botánico del Parque Grande, 18 a 22:30. 5 €',3,'✨'],
  ['La Lonja','Junto al Pilar, con caras de colores en lo alto',1,'🏛️'],['Dos gigantes con garrote','Guardan la puerta de la Audiencia, en el Coso',2,'🗿'],['El niño que mira al cielo','Sentado en la plaza de San Felipe',1,'🧒'],['Hojas de bronce','En el suelo, cerca del niño que mira al cielo',3,'🍁'],
  ['La torre pintada','En una pared de la plaza de San Felipe',2,'🖼️'],['La bomba que no explotó','Una señal en el suelo, delante del Pilar',3,'💣'],['Niños con peces','Dos fuentes iguales, delante del Pilar',1,'🐟'],['La torre torcida','San Juan de los Panetes, junto a las murallas',2,'🗼'],
  ['Peces de piedra','En la fachada del Mercado Central',3,'🎣'],['Un mural enorme','Hay varios en el barrio de San Pablo',2,'🎨'],['El león de la ciudad','En una bandera, un cartel o un edificio',1,'🦁'],['El Pilar al fondo','La cúpula, desde la calle Alfonso',1,'📸'],
  ['Una calle con héroe','Placa de Palafox, Agustina de Aragón o Casta Álvarez',2,'🪧'],['El Pilar del revés','Reflejado en el Ebro, una fuente o un charco',3,'💧'],['Puente de Hierro','El siguiente al de Piedra, río abajo',2,'🌉'],['El Batallador','Un rey gigante en lo alto del Parque Grande',2,'👑'],
  ['El quiosco de la música','De hierro y lleno de curvas, en el Parque Grande',2,'🎶'],['El Alma del Ebro','Gigante de letras junto al río, en la Expo',3,'🔤'],['Cardo con almendras','El plato de la Navidad aragonesa',3,'🥬'],['Ternasco','Cordero joven de Aragón, asado o como sea',2,'🍖'],
  ['Migas','Pan desmigado y frito, con lo que le echen',2,'🍳'],['Borraja','Una verdura que fuera de aquí casi nadie conoce',3,'🌿'],['Champis del Tubo','Con una gamba arriba, en la calle Libertad',2,'🍄'],['Guirlache','Almendras pegadas con caramelo',2,'🍯'],
  ['Una Ambar','La cerveza de aquí. Vale el cartel',1,'🍺'],['Vino de la tierra','De Cariñena, Borja o Calatayud',2,'🍷'],['Un cachirulo','El pañuelo de cuadros. Puesto o en una tienda',2,'🧣'],['Cinta de la Virgen','En una tienda, una muñeca o un coche',2,'🎀'],
  ['La Virgen en pequeño','Una figura o un imán de un escaparate',1,'🧲'],['Real Zaragoza','Una camiseta, una bufanda o su escudo',2,'⚽'],['Se dice así','Un cartel con «maño» o algo en «-ico»',3,'💬'],['Una jota','Alguien que la baile, o en un cartel',2,'💃']];
 const pts=n=>n===1?'1 punto':n+' puntos';
 const NIVEL={1:'Fácil',2:'Media',3:'Difícil'},PAGINAS={1:'Fáciles',2:'Medias',3:'Difíciles'},PRIMERO=1;
 /* `cromo` es el apunte de antes de las fotos: solo los 12 primeros. Ya nadie lo hace. Valía 6 y 3 más; desde el 28 vale lo mismo que una foto. Los de ahora son `foto` */
 const VIEJOS=12,CESAR=5,REPITE=1;/* REPITE: lo que vale de menos un sitio que se quitó y se vuelve a poner *//* César Augusto solo cuenta con foto: lo marcado sin ella no da puntos ni puesto (pedido por la familia el 28) */
 const gana=(s,e,c,n,mas,frase)=>{const m=s.de[e.p]=s.de[e.p]||{};if(e.x in m)return;m[e.x]=e.i;const pri=!(e.x in s.primero);if(pri)s.primero[e.x]=e.p;c.suma(e.p,Math.max(0,n+(pri?mas:0)-((s.antes[e.p]||{})[e.x]?REPITE:0)),'Álbum');c.noticia(e,`${frase} <b>${CROMOS[e.x][0]}</b>${pri?' antes que nadie':''}`)};
 const num=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;

 /* ---- las fotos: solo en este móvil (IndexedDB), por viaje, persona y cromo ---- */
 const Fotos=(()=>{
  let bd=null,de='',n=0;const urls=new Map(),clave=i=>de+i;
  const abre=()=>bd=bd||new Promise((ok,no)=>{const r=indexedDB.open('calo-album',1);r.onupgradeneeded=()=>r.result.createObjectStore('fotos');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('ocupada'))}).catch(e=>{bd=null;throw e});
  const hace=async(modo,f)=>{const b=await abre();return new Promise((ok,no)=>{const t=b.transaction('fotos',modo),r=f(t.objectStore('fotos'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error||r.error)})};
  const pon=(i,b)=>{if(urls.has(i))URL.revokeObjectURL(urls.get(i));urls.set(i,URL.createObjectURL(b))};
  const fuera=i=>{if(!urls.has(i))return;URL.revokeObjectURL(urls.get(i));urls.delete(i);hace('readwrite',t=>t.delete(clave(i))).catch(()=>{})};
  return{url:i=>urls.get(i),fuera,
   /* las de esta persona; al acabar se repinta */
   async carga(cod,yo){const q=cod+'/'+yo+'/';if(q===de)return;de=q;const v=++n;urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();
    try{const rango=IDBKeyRange.bound(q,q+'~'),k=await hace('readonly',t=>t.getAllKeys(rango)),l=await hace('readonly',t=>t.getAll(rango));if(v!==n)return;
     k.forEach((x,j)=>{const i=+x.slice(q.length);if(!urls.has(i))pon(i,new Blob([l[j]],{type:'image/jpeg'}))});if(l.length&&vista==='album')U.pinta();
     /* quien ya lo tenía marcado y le hizo la foto: la foto estaba en su móvil, pero sin apuntar */if(urls.has(CESAR)&&!C.fin&&V&&V.cod+'/'+V.yo+'/'===q&&!(CESAR in(C.est.album.de[yo]||{}))&&!apuntes(yo,CESAR).some(e=>e.k==='album.foto'))U.apunta('album.foto',CESAR)}catch(e){}},
   /* false: no ha cabido. Se ve hasta cerrar la página */
   async guarda(i,b){const k=clave(i);let ok=true;try{const a=await b.arrayBuffer();await hace('readwrite',t=>t.put(a,k));if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){ok=false}if(k===clave(i))pon(i,b);return ok},
   /* si el cromo se ha quitado (también desde el Diario), su foto se borra. Con «¡Mentira!» no: se pueden arrepentir */
   barre(){if(!urls.size||!V||!V.todo[V.yo]||de!==V.cod+'/'+V.yo+'/')return;const hay=new Set(apuntes(V.yo).map(e=>e.x));[...urls.keys()].forEach(i=>{if(!hay.has(i))fuera(i)})}}})();
 /* los apuntes de cromo de una persona que siguen en pie */
 const apuntes=(yo,i)=>{const l=Object.values(V.todo[yo]||{}),un=new Set(l.filter(e=>e.k==='n.un').map(e=>e.x));return l.filter(e=>(e.k==='album.foto'||e.k==='album.cromo')&&!un.has(e.i)&&(i===undefined||e.x===i))};

 /* ---- la cámara, dentro de la página: así no se puede elegir una foto de la galería ---- */
 const FALLOS={
  permiso:['El móvil no deja usar la cámara','<p>Hay que darle permiso a esta página:</p><p><b>Android:</b> toca el icono que hay a la izquierda de la dirección, entra en «Permisos» y activa «Cámara».</p><p><b>iPhone:</b> abre Ajustes, Apps, Safari, Cámara y elige «Permitir».</p><p>Después vuelve aquí y toca «Reintentar».</p>'],
  falta:['No encuentro la cámara','<p>Abre el viaje en Chrome o en Safari. Si lo has abierto desde otra aplicación, puede que no deje usar la cámara.</p>'],
  ocupada:['La cámara no arranca','<p>Quizá la está usando otra aplicación. Ciérrala y toca «Reintentar».</p>']};
 const svg=x=>`<svg viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`,ICO={lupa:svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>'),x:svg('<path d="M5 5l14 14M19 5L5 19"/>'),gira:svg('<path d="M4 11a8 8 0 0 1 14-4.5L20 9M20 13a8 8 0 0 1-14 4.5L4 15M20 4v5h-5M4 20v-5h5"/>'),cam:svg('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.4"/>')};
 /* ---- la foto a toda pantalla: se amplía con dos dedos, con dos toques o con la rueda, y se mueve con uno ---- */
 const Lupa=(()=>{
  const MAX=6;let d=null,im=null,z=1,x=0,y=0,ded=new Map,ult=0,mov=0,ini=null;
  const pon=()=>{/* la foto no se puede perder de vista: solo se mueve lo que sobra de pantalla */
   const mx=Math.max(0,(im.offsetWidth*z-d.clientWidth)/2),my=Math.max(0,(im.offsetHeight*z-d.clientHeight)/2);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));im.style.transform=`translate(${x}px,${y}px) scale(${z})`;d.classList.toggle('cerca',z>1)};
  /* amplía dejando quieto el punto (px,py) de la pantalla */
  const acerca=(n,px,py)=>{n=Math.max(1,Math.min(MAX,n));const a=px-innerWidth/2,b=py-innerHeight/2;x=a-(a-x)*n/z;y=b-(b-y)*n/z;z=n;pon()};
  const pinza=()=>{const[a,b]=[...ded.values()];return{l:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  const doble=(px,py)=>{im.classList.add('suave');acerca(z>1?1:2.8,px,py)};
  function monta(){d=document.createElement('dialog');d.id='al-lupa';d.innerHTML=`<img alt="" draggable="false"><p>Amplía con dos dedos o con dos toques</p><button aria-label="Cerrar la foto">${ICO.x}</button>`;document.body.append(d);im=d.querySelector('img');
   d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>{ded.clear();im.removeAttribute('src')});
   d.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;im.classList.remove('suave');ded.set(e.pointerId,{x:e.clientX,y:e.clientY});try{d.setPointerCapture(e.pointerId)}catch(x){}if(ded.size===1)mov=0;else mov=99;ini=ded.size===2?pinza():null});
   d.addEventListener('pointermove',e=>{const p=ded.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;mov+=Math.abs(dx)+Math.abs(dy);
    if(ded.size===2&&ini){const n=pinza();x+=n.x-ini.x;y+=n.y-ini.y;acerca(z*n.l/ini.l,n.x,n.y);ini=n}else if(ded.size===1){x+=dx;y+=dy;pon()}});
   const fin=e=>{if(!ded.delete(e.pointerId))return;ini=ded.size===2?pinza():null;if(e.type!=='pointerup'||ded.size||mov>12)return;if(e.timeStamp-ult<330){ult=0;doble(e.clientX,e.clientY)}else ult=e.timeStamp};
   d.addEventListener('pointerup',fin);d.addEventListener('pointercancel',fin);
   d.addEventListener('wheel',e=>{e.preventDefault();im.classList.remove('suave');acerca(z*Math.exp(-e.deltaY/300),e.clientX,e.clientY)},{passive:false});
   addEventListener('resize',()=>{if(d.open)pon()})}
  return(u,t)=>{if(!d)monta();if(d.open)return;z=1;x=y=0;ded.clear();ult=0;im.classList.remove('suave');im.src=u;im.alt='Tu foto: '+t;im.style.transform='';d.classList.remove('cerca');d.showModal()}})();
 const Camara=(()=>{
  let d=null,luz=null,turno=0,lado='environment',foto=null,url='',cual=0,alUsar=null,zm=1,vista0='';const q=x=>d.querySelector(x),fase=f=>{d.dataset.f=f};
  /* el zoom es de la imagen, no de la página: así el botón de la foto no se mueve de su sitio. Se recorta al disparar */
  const ZMAX=5,acerca=n=>{zm=Math.max(1,Math.min(ZMAX,n));q('video').style.scale=zm;q('.al-zoom').textContent=String(Math.round(zm*10)/10).replace('.',',')+'×'};
  /* si la página ya estaba ampliada, vuelve a su tamaño mientras dura la cámara */
  const fija=si=>{const m=document.querySelector('meta[name=viewport]');if(si){vista0=vista0||m.content;m.content=vista0+',minimum-scale=1,maximum-scale=1'}else if(vista0){m.content=vista0;vista0=''}};
  const apaga=()=>{turno++;if(luz)luz.getTracks().forEach(t=>{t.onended=null;t.stop()});luz=null;if(d)q('video').srcObject=null};
  const suelta=()=>{foto=null;if(url)URL.revokeObjectURL(url);url='';if(d)q('.al-hecha').removeAttribute('src')};
  const falla=k=>{apaga();q('.al-mal').innerHTML=`<h2>${FALLOS[k][0]}</h2>${FALLOS[k][1]}`;fase('mal')};
  async function enciende(otra){
   apaga();suelta();fase('espera');const v=q('video'),yo=turno;let s;
   const pide=video=>navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:1920},height:{ideal:1080},...video}});
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return falla('falta');
   try{s=await pide({facingMode:{ideal:lado}});
    const mira=async()=>(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='videoinput'),id=()=>s.getVideoTracks()[0].getSettings().deviceId,l=await mira().catch(()=>[]);
    if(yo!==turno){s.getTracks().forEach(t=>t.stop());return}
    /* si al cambiar sale la misma, se pide la otra por su nombre */
    if(otra&&otra===id()){const x=l.find(x=>x.deviceId&&x.deviceId!==otra);if(x){s.getTracks().forEach(t=>t.stop());s=await pide({deviceId:{exact:x.deviceId}})}}
    if(yo!==turno){s.getTracks().forEach(t=>t.stop());return}
    luz=s;const t=s.getVideoTracks()[0];t.onended=()=>falla('ocupada');q('[data-c=gira]').hidden=l.length<2;v.classList.toggle('al-espejo',t.getSettings().facingMode==='user');
    v.srcObject=s;await v.play();if(yo===turno)fase('viva')}
   catch(e){if(s&&s!==luz)s.getTracks().forEach(t=>t.stop());if(yo!==turno)return;falla(e.name==='NotAllowedError'||e.name==='SecurityError'?'permiso':e.name==='NotFoundError'||e.name==='OverconstrainedError'?'falta':'ocupada')}}
  function dispara(){
   const v=q('video'),w=v.videoWidth,h=v.videoHeight;if(d.dataset.f!=='viva'||!w)return;const r=v.clientWidth/v.clientHeight||1,cw=Math.min(w,h*r)/zm,ch=Math.min(h,w/r)/zm;/* sale justo lo que se ve en el marco */
   fase('flash');if(navigator.vibrate)navigator.vibrate(25);const k=Math.min(1,1000/Math.max(cw,ch)),c=document.createElement('canvas'),yo=turno;c.width=Math.round(cw*k);c.height=Math.round(ch*k);c.getContext('2d').drawImage(v,(w-cw)/2,(h-ch)/2,cw,ch,0,0,c.width,c.height);
   c.toBlob(b=>{if(yo!==turno||!d.open)return;if(!b)return fase('viva');suelta();foto=b;q('.al-hecha').src=url=URL.createObjectURL(b);fase('hecha');q('[data-c=usa]').focus()},'image/jpeg',.82)}
  const cierra=()=>{if(d.open)d.close();apaga();suelta()};
  const HACE={dispara,cierra,zoom:()=>acerca(zm<1.95?2:zm<3.95?4:1),otra:()=>enciende(),
   gira(){const x=luz&&luz.getVideoTracks()[0].getSettings().deviceId;lado=lado==='user'?'environment':'user';acerca(1);enciende(x)},
   repite(){suelta();luz?fase('viva'):enciende()},
   usa(){if(!foto||d.dataset.f!=='hecha')return;const b=foto,f=alUsar;fase('espera');cierra();f(b)}};
  function monta(){
   d=document.createElement('dialog');d.id='al-cam';d.setAttribute('aria-labelledby','al-t');document.body.append(d);
   /* un cromo grande: la imagen en el marco y debajo su nombre y la pista. Los mandos, como los de una cámara */
   d.innerHTML=`<section class="al-carta"><p class="al-ficha"></p><div class="al-ve"><video playsinline muted autoplay></video><i class="al-mira"></i><img class="al-hecha" alt="La foto que acabas de hacer"><div class="al-luz" role="status"></div><div class="al-mal" role="alert"></div><i class="al-flash"></i><button class="al-zoom" data-c="zoom" aria-label="Cambiar el zoom">1×</button></div><header><h2 id="al-t"></h2><p id="al-p"></p></header></section>
    <footer><div class="al-1"><button data-c="cierra">${ICO.x}<span>Cancelar</span></button><button class="al-disp" data-c="dispara" aria-label="Hacer foto"><i></i></button><button data-c="gira">${ICO.gira}<span>Girar</span></button></div><div class="dos al-2"><button class="bt" data-c="repite">Repetir</button><button class="bt rojo" data-c="usa">Usar esta</button></div><div class="dos al-3"><button class="bt" data-c="cierra">Cerrar</button><button class="bt rojo" data-c="otra">Reintentar</button></div><p class="al-pie">La foto se queda en este móvil</p></footer>`;
   q('video').muted=true;
   d.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)HACE[b.dataset.c]()});
   /* pellizco en cualquier parte de la cámara */
   const ded=new Map,lejos=()=>{const[a,b]=[...ded.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))};let l0=0,z0=1;
   d.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(e.isPrimary)ded.clear();ded.set(e.pointerId,[e.clientX,e.clientY]);if(ded.size===2){l0=lejos();z0=zm}});
   d.addEventListener('pointermove',e=>{if(!ded.has(e.pointerId))return;ded.set(e.pointerId,[e.clientX,e.clientY]);if(ded.size===2&&d.dataset.f==='viva')acerca(z0*lejos()/l0)});
   for(const t of['pointerup','pointercancel'])d.addEventListener(t,e=>ded.delete(e.pointerId));
   d.addEventListener('wheel',e=>{if(d.dataset.f==='viva'){e.preventDefault();acerca(zm*Math.exp(-e.deltaY/300))}},{passive:false});d.addEventListener('gesturestart',e=>e.preventDefault());
   /* este aviso llega con retraso: si ya se ha abierto para otro cromo, no se le toca */d.addEventListener('close',()=>{if(!d.open){apaga();suelta();fija(false)}});
   /* al esconderse la página se apaga; al volver se enciende, salvo si ya hay foto hecha */
   document.addEventListener('visibilitychange',()=>{if(!d.open)return;if(document.hidden)apaga();else if(!foto&&d.dataset.f!=='mal')enciende()});addEventListener('pagehide',apaga);
   new MutationObserver(()=>{if(d.open&&!document.body.classList.contains('en-album'))cierra()}).observe(document.body,{attributeFilter:['class']})}
  return{abre(i,f){if(!d)monta();if(d.open)return;cual=i;alUsar=f;lado='environment';const[t,p,v]=CROMOS[cual];q('#al-t').textContent=t;q('#al-p').textContent=p;q('.al-ficha').innerHTML=`<b>${i+1}</b>${NIVEL[v]} · ${v}<span> ${v===1?'punto':'puntos'}</span>`;q('.al-ficha').className='al-ficha al-n'+v;q('.al-luz').innerHTML=(U.dib('c'+i)||`<b class="al-e">${CROMOS[i][3]||''}</b>`)+'<span>Encendiendo la cámara…</span>';acerca(1);fija(true);d.showModal();enciende()}}})();

 /* el que se acaba de pegar: se anima al pintarlo */
 let recien=-1,cuando=0,hechas=false;/* hechas: cuál de las dos listas se ve */
 const hazFoto=(i,yo)=>Camara.abre(i,async b=>{const cod=V.cod,cabe=await Fotos.guarda(i,b);if(!V||V.cod!==cod||V.yo!==yo)return;
  /* si ya lo tiene (de antes o de otro móvil), la foto es de recuerdo; si se lo anularon, con la nueva se apunta otra vez */
  recien=i;cuando=Date.now();/* se ve pegada en su sitio y luego pasa a «Hechas» */setTimeout(()=>{if(typeof vista!=='undefined'&&vista==='album'&&!document.querySelector('dialog[open]'))U.pinta()},2300);const n=i in(C.est.album.de[yo]||{})?0:U.apunta('album.foto',i);U.pinta();const el=document.querySelector(`.cromo[data-x="${i}"]`);if(el)el.scrollIntoView({block:'center'});U.toast((n?`+${n} ${n===1?'punto':'puntos'}. ${C.est.album.primero[i]===yo?'¡Antes que nadie!':'Alguien llegó antes que tú'}`:'Foto guardada')+(cabe?'':'. No cabe en el móvil: se verá hasta que cierres la página'))});

 Viaje.juego({id:'album',nombre:'Álbum',orden:6,CROMOS,NIVEL,
  nuevo:()=>({de:{},primero:{},antes:{}}),
  quitado(s,e){(s.antes[e.p]=s.antes[e.p]||{})[e.x]=1},
  tipos:{cromo:{vale:x=>num(x,VIEJOS),duda:true,quita:true,
   dice:e=>`dice que ha visto <b>${CROMOS[e.x][0]}</b>`,
   pasa(s,e,c){if(e.x!==CESAR)gana(s,e,c,CROMOS[e.x][2],PRIMERO,'ha visto')}},
   foto:{vale:x=>num(x,CROMOS.length),duda:true,quita:true,
   dice:e=>`dice que tiene la foto de <b>${CROMOS[e.x][0]}</b>`,
   pasa:(s,e,c)=>gana(s,e,c,CROMOS[e.x][2],PRIMERO,'tiene la foto de')}},
  /* lo que sale en la pestaña «Juegos»: título, una línea y si le toca hacer algo */
  tarjeta(s,c,yo){const n=Object.keys(s.de[yo]||{}).length;return{t:'El álbum',x:n===CROMOS.length?'¡Completo!':`Tienes ${n} de ${CROMOS.length} cromos`,toca:false}},
  /* dos listas, «Por hacer» y «Hechas», cada una de fácil a difícil: lo que se tiene es una foto pegada; lo que falta, un hueco con su cámara */
  pantalla(s,c,yo){Fotos.carga(c.cod,yo);const m=s.de[yo]||{},n=Object.keys(m).length,T=CROMOS.length,nuevo=Date.now()-cuando<1600?recien:-1;
   const cromo=i=>{const[t,p]=CROMOS[i],si=i in m,u=si&&Fotos.url(i);return`<button class="cromo ${si?'si':''} ${u?'con':''} ${i===nuevo?'al-pega':''}" data-a="album.toca" data-x="${i}"><span class="dib">${CROMOS[i][3]?`<em class="al-e">${CROMOS[i][3]}</em>`:`<em>${i+1}</em>`}${u?`<img class="al-foto" src="${u}" alt="" decoding="async">`:U.dib('c'+i)}</span>${u?'':`<span class="al-cam">${ICO.cam}</span>`}<b>${t}</b><small>${si?s.primero[i]===yo?'¡Lo tienes, y antes que nadie!':'¡Lo tienes! Alguien llegó antes':p}</small></button>`};
   return`<section class="caja al-tapa"><div class="al-cab"><h2>El álbum</h2><strong>${n}<small>de ${T}</small></strong></div><div class="al-tira" aria-hidden="true">${[1,2,3].map(v=>{const l=CROMOS.map((k,i)=>i).filter(i=>CROMOS[i][2]===v);return`<i style="flex:${l.length}"><u style="width:${100*l.filter(i=>i in m).length/l.length}%"></u></i>`}).join('')}</div>
    <p class="gran">${n===T?'¡Completo! No se te ha escapado nada.':n?'¿Lo tienes delante? Tócalo y hazle la foto.':'Busca, toca el cromo y hazle la foto.'}</p>${n===T?'':`<p class="al-mas"><b>+${PRIMERO}</b>si eres el primero en conseguirlo</p>`}</section>
    <div class="al-listas" role="group" aria-label="Qué fotos ver"><button data-a="album.ver" data-x="no" aria-pressed="${!hechas}">Por hacer <b>${T-n}</b></button><button data-a="album.ver" data-x="si" aria-pressed="${hechas}">Hechas <b>${n}</b></button></div>
    ${hechas&&Object.keys(m).some(i=>Fotos.url(+i))?'<button class="bt al-mural" data-a="album.mural">Hacer un mural con mis fotos</button>':''}
    ${hechas&&!n?'<section class="caja"><p class="gran">Aún no tienes ninguna.</p><p>Cuando hagas una foto, la verás aquí.</p></section>':!hechas&&n===T?'<section class="caja"><p class="gran">No te queda ninguna.</p></section>':''}
    ${[1,2,3].map(v=>{const l=CROMOS.map((k,i)=>i).filter(i=>CROMOS[i][2]===v),y=l.filter(i=>i in m).length,ve=l.filter(i=>hechas?i in m:!(i in m)||i===nuevo);return!ve.length?'':`<section class="caja al-pag al-n${v}"><header><h3>${PAGINAS[v]}</h3><b>${pts(v)}</b><span>${y===l.length?'¡Todas!':`${y} de ${l.length}`}</span></header><div class="album">${ve.map(cromo).join('')}</div></section>`}).join('')}<p class="al-pie al-fin">Tus fotos se quedan en este móvil. Los demás ven que has encontrado un sitio, pero no cuál.</p>`},
  haz:{
   ver(x){hechas=x==='si';U.pinta()},
   toca(x,s,c,yo){const i=+x;if(!(i in(s.de[yo]||{})))return hazFoto(i,yo);const u=Fotos.url(i),d=u?'':U.dib('c'+i);
    U.hoja(`<h2>${CROMOS[i][0]}</h2>${u?`<button class="al-amplia" data-a="album.amplia" data-x="${i}" aria-label="Ampliar la foto"><img class="al-gran" src="${u}" alt="Tu foto"><span>${ICO.lupa}Ampliar</span></button>`:d?`<div class="dib grande">${d}</div>`:''}${u?'':'<p>Lo tienes, pero su foto no está en este móvil.</p>'}<div class="dos">${u?'':`<button class="bt" data-a="album.otra" data-x="${i}">Hacerle una foto</button>`}<button class="bt rojo" data-a="cierra">Cerrar</button></div><button class="min" data-a="album.quita" data-x="${i}">Quitar del álbum</button>`)},
   mural(x,s,c,yo){const m=s.de[yo]||{};Mural.abre(CROMOS.map((k,i)=>({u:i in m&&Fotos.url(i),t:k[0]})).filter(f=>f.u),NOMBRES[yo])},pasa:()=>Mural.comparte(),
   amplia(x){const u=Fotos.url(+x);if(u)Lupa(u,CROMOS[+x][0])},
   otra(x,s,c,yo){U.cierra();hazFoto(+x,yo)},
   quita(x,s,c,yo){const i=+x;U.pregunta('¿Quitarlo del álbum?','Se restan sus puntos y se borra su foto. Si lo vuelves a poner, valdrá 1 punto menos.','Quitar',()=>{apuntes(yo,i).forEach(e=>U.deshaz(e.i));Fotos.fuera(i);U.pinta()})}},
 });
 if(typeof document!=='undefined')document.addEventListener('click',()=>setTimeout(Fotos.barre,60));
})();
