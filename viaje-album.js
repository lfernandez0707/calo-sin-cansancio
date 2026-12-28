/* Los cromos de Zaragoza: se consiguen con una foto hecha en el momento. Es también el ejemplo de cómo se hace un juego (docs/viaje.md) */
(()=>{
 /* [nombre, pista, puntos]: 1 fácil, 2 media, 3 difícil. El cuarto dato, si lo hay, es su grupo en GRUPOS, y el quinto, su dibujo. El número de cada uno se guarda en los móviles: añadir solo por el final */
 const CROMOS=[['Basílica del Pilar','La de las cúpulas de colores',1],['La Seo','La otra catedral, con un muro que parece un mosaico',1],['La Aljafería','Un palacio con foso, en la calle de los Diputados. Lunes a sábado, de 10:00 a 17:15',3],['Puente de Piedra','El más antiguo sobre el Ebro',2],['León del puente','Hay cuatro, muy serios',2],['César Augusto','El romano que dio nombre a la ciudad',2],
 ['El caballito','De bronce, cerca de la Lonja',2],['Fuente de la Hispanidad','Una cascada en la plaza del Pilar',1],['Goya','Una estatua, un cuadro o un cartel suyo',2],['Tapa en el Tubo','Las calles estrechas de las tapas',2],['Adoquín','El caramelo gigante',2],['El cierzo','Alguien despeinado por el viento',3],
 ['Murallas romanas','Piedras muy viejas al lado del Mercado Central',1],['Torreón de la Zuda','Una torre cuadrada junto a las murallas',2],['Mercado Central','Un edificio lleno de puestos de comida',1],['Teatro romano','Unas gradas romanas que se ven desde la calle San Jorge. El museo, en el 12: martes, de 10:00 a 14:00 y de 17:00 a 21:00',2],['La Bola del Mundo','El planeta entero, en una punta de la plaza del Pilar',1],['El belén gigante','Figuras de tamaño real en la plaza del Pilar. Cierra de 14 a 16 h',1],
 ['Pista de hielo','Gente patinando en la plaza del Pilar',1],['Monumento a los Sitios','Piedra y bronce, muy alto, en la plaza de los Sitios',3],['Puerta del Carmen','Una puerta sin muralla, con marcas de cañonazos',3],['Torre de la Magdalena','Ladrillo con cerámica verde y blanca, en la plaza de la Magdalena',3],['Frutas de Aragón','Fruta con chocolate, envuelta en papel de colores',2],['El tranvía','Para al lado de las murallas',1],
  ['Pasaje del Ciclón','Plaza del Pilar, 14-16. Galería comercial de 1882-1883 con planta en cruz. Entre el Mercado Central y La Seo',2,0,'🏬'],['Arco del Deán','Detrás de La Seo, al salir de la catedral',1,0,'🚪'],['Pasaje de los Giles','En el Tubo, entre El Cuartelillo y Almau. El pasaje más antiguo de Aragón',3,0,'🚶'],
  ['Plaza de San Felipe','Donde estaba la Torre Nueva, la torre mudéjar inclinada',1,0,'📐'],['Torre mirador del Pilar','Lunes a jueves, de 10:30 a 14:00 y de 15:00 a 19:30',2,0,'🔭'],['Patio de la Infanta','San Ignacio de Loyola, 16. Patio renacentista. Lunes a sábado, de 10:00 a 14:00 y de 17:00 a 20:00',3,0,'🏺'],
  ['Museo Goya','Santiago, 28. Cierra los lunes. Martes, de 10:00 a 20:00',2,0,'🖌️'],['La Estrella','Jardín Botánico del Parque Grande. Luces de Navidad, de 18:00 a 22:30. 5 €',3,0,'✨'],
  ['La Lonja','Un palacio junto al Pilar. Busca las caras de colores de lo alto',1,0,'🏛️'],['Dos gigantes con garrote','Guardan una puerta del Coso, la del palacio de la Audiencia',2,1,'🗿'],['El niño que mira al cielo','Sentado en la plaza de San Felipe. Mira una torre que ya no está',1,1,'🧒'],['Hojas de bronce','Parecen caídas de un árbol. En el suelo, cerca del niño que mira la torre',3,1,'🍁'],
  ['La torre pintada','La Torre Nueva, en una pared de la plaza de San Felipe',2,1,'🖼️'],['La bomba que no explotó','Una señal en el suelo de la plaza recuerda el bombardeo de 1936. Delante de la fachada del Pilar',3,1,'💣'],['Niños con peces','Dos fuentes iguales delante del Pilar. Vale cualquiera',1,1,'🐟'],['La torre torcida','La de San Juan de los Panetes, junto a las murallas. Se inclina de verdad',2,1,'🗼'],
  ['Peces de piedra','Dos, recién pescados, en la fachada principal del Mercado Central',3,1,'🎣'],['Un mural enorme','Una pared entera pintada. En el barrio de San Pablo hay varios',2,1,'🎨'],['El león de la ciudad','El del escudo de Zaragoza: en una bandera, un cartel o un edificio',1,1,'🦁'],['El Pilar al fondo','Desde la calle Alfonso, con la cúpula bien centrada',1,1,'📸'],
  ['Una calle con héroe','La placa de Palafox, de Agustina de Aragón o de Casta Álvarez',2,1,'🪧'],['El Pilar del revés','Las torres reflejadas en el Ebro, en una fuente o en un charco',3,1,'💧'],['Puente de Hierro','El siguiente al de Piedra, río abajo',2,0,'🌉'],['El Batallador','Un rey gigante en lo alto del Parque Grande',2,0,'👑'],
  ['El quiosco de la música','De hierro y lleno de curvas, en el Parque Grande',2,0,'🎶'],['El Alma del Ebro','Una persona gigante hecha de letras. Junto al río, en la zona de la Expo',3,0,'🔤'],['Cardo con almendras','El plato de la Navidad aragonesa',3,2,'🥬'],['Ternasco','Cordero joven de Aragón, asado o como sea',2,2,'🍖'],
  ['Migas','Pan desmigado y frito, con lo que le echen',2,2,'🍳'],['Borraja','Una verdura que fuera de aquí casi nadie conoce',3,2,'🌿'],['Champiñones del Tubo','Unos encima de otros, con una gamba arriba. En la calle Libertad',2,2,'🍄'],['Guirlache','Almendras pegadas con caramelo',2,2,'🍯'],
  ['Una Ambar','La cerveza de Zaragoza. Vale la botella, el vaso o el cartel',1,2,'🍺'],['Vino de la tierra','Que ponga Cariñena, Campo de Borja o Calatayud',2,2,'🍷'],['Un cachirulo','El pañuelo de cuadros de Aragón. Puesto o en una tienda',2,3,'🧣'],['Cinta de la Virgen','De colores: en una tienda, en una muñeca o en un coche',2,3,'🎀'],
  ['La Virgen en pequeño','Una figura o un imán de la Virgen del Pilar en un escaparate',1,3,'🧲'],['Real Zaragoza','Una camiseta, una bufanda o su escudo',2,3,'⚽'],['Se dice así','Un cartel con «maño», «maña» o algo acabado en «-ico»',3,3,'💬'],['Una jota','Alguien que la cante o la baile, o un cuadro, una estatua o un cartel',2,3,'💃']];
 /* dentro de cada nivel, primero los que tienen dibujo y luego estos, en lista y por grupos */
 const GRUPOS=['Sitios','Detalles escondidos','Para comer y beber','Muy de aquí'],pts=n=>n===1?'1 punto':n+' puntos';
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
 const svg=x=>`<svg viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`,ICO={x:svg('<path d="M5 5l14 14M19 5L5 19"/>'),gira:svg('<path d="M4 11a8 8 0 0 1 14-4.5L20 9M20 13a8 8 0 0 1-14 4.5L4 15M20 4v5h-5M4 20v-5h5"/>'),cam:svg('<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.4"/>')};
 const Camara=(()=>{
  let d=null,luz=null,turno=0,lado='environment',foto=null,url='',cual=0,alUsar=null;const q=x=>d.querySelector(x),fase=f=>{d.dataset.f=f};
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
   const v=q('video'),w=v.videoWidth,h=v.videoHeight;if(d.dataset.f!=='viva'||!w)return;const r=v.clientWidth/v.clientHeight||1,cw=Math.min(w,h*r),ch=Math.min(h,w/r);/* sale justo lo que se ve en el marco */
   fase('flash');if(navigator.vibrate)navigator.vibrate(25);const k=Math.min(1,1000/Math.max(cw,ch)),c=document.createElement('canvas'),yo=turno;c.width=Math.round(cw*k);c.height=Math.round(ch*k);c.getContext('2d').drawImage(v,(w-cw)/2,(h-ch)/2,cw,ch,0,0,c.width,c.height);
   c.toBlob(b=>{if(yo!==turno||!d.open)return;if(!b)return fase('viva');suelta();foto=b;q('.al-hecha').src=url=URL.createObjectURL(b);fase('hecha');q('[data-c=usa]').focus()},'image/jpeg',.82)}
  const cierra=()=>{if(d.open)d.close();apaga();suelta()};
  const HACE={dispara,cierra,otra:()=>enciende(),
   gira(){const x=luz&&luz.getVideoTracks()[0].getSettings().deviceId;lado=lado==='user'?'environment':'user';enciende(x)},
   repite(){suelta();luz?fase('viva'):enciende()},
   usa(){if(!foto||d.dataset.f!=='hecha')return;const b=foto,f=alUsar;fase('espera');cierra();f(b)}};
  function monta(){
   d=document.createElement('dialog');d.id='al-cam';d.setAttribute('aria-labelledby','al-t');document.body.append(d);
   /* un cromo grande: la imagen en el marco y debajo su nombre y la pista. Los mandos, como los de una cámara */
   d.innerHTML=`<section class="al-carta"><p class="al-ficha"></p><div class="al-ve"><video playsinline muted autoplay></video><i class="al-mira"></i><img class="al-hecha" alt="La foto que acabas de hacer"><div class="al-luz" role="status"></div><div class="al-mal" role="alert"></div><i class="al-flash"></i></div><header><h2 id="al-t"></h2><p id="al-p"></p></header></section>
    <footer><div class="al-1"><button data-c="cierra">${ICO.x}<span>Cancelar</span></button><button class="al-disp" data-c="dispara" aria-label="Hacer foto"><i></i></button><button data-c="gira">${ICO.gira}<span>Girar</span></button></div><div class="dos al-2"><button class="bt" data-c="repite">Repetir</button><button class="bt rojo" data-c="usa">Usar esta</button></div><div class="dos al-3"><button class="bt" data-c="cierra">Cerrar</button><button class="bt rojo" data-c="otra">Reintentar</button></div><p class="al-pie">La foto se queda en este móvil</p></footer>`;
   q('video').muted=true;
   d.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)HACE[b.dataset.c]()});
   /* este aviso llega con retraso: si ya se ha abierto para otro cromo, no se le toca */d.addEventListener('close',()=>{if(!d.open){apaga();suelta()}});
   /* al esconderse la página se apaga; al volver se enciende, salvo si ya hay foto hecha */
   document.addEventListener('visibilitychange',()=>{if(!d.open)return;if(document.hidden)apaga();else if(!foto&&d.dataset.f!=='mal')enciende()});addEventListener('pagehide',apaga);
   new MutationObserver(()=>{if(d.open&&!document.body.classList.contains('en-album'))cierra()}).observe(document.body,{attributeFilter:['class']})}
  return{abre(i,f){if(!d)monta();if(d.open)return;cual=i;alUsar=f;lado='environment';const[t,p,v]=CROMOS[cual];q('#al-t').textContent=t;q('#al-p').textContent=p;q('.al-ficha').innerHTML=`<b>${i+1}</b>${NIVEL[v]} · ${v}<span> ${v===1?'punto':'puntos'}</span>`;q('.al-ficha').className='al-ficha al-n'+v;q('.al-luz').innerHTML=(U.dib('c'+i)||`<b class="al-e">${CROMOS[i][4]||''}</b>`)+'<span>Encendiendo la cámara…</span>';d.showModal();enciende()}}})();

 /* el que se acaba de pegar: se anima al pintarlo */
 let recien=-1,cuando=0;
 const hazFoto=(i,yo)=>Camara.abre(i,async b=>{const cod=V.cod,cabe=await Fotos.guarda(i,b);if(!V||V.cod!==cod||V.yo!==yo)return;
  /* si ya lo tiene (de antes o de otro móvil), la foto es de recuerdo; si se lo anularon, con la nueva se apunta otra vez */
  recien=i;cuando=Date.now();const n=i in(C.est.album.de[yo]||{})?0:U.apunta('album.foto',i);U.pinta();const el=document.querySelector(`.cromo[data-x="${i}"]`);if(el)el.scrollIntoView({block:'center'});U.toast((n?`+${n} ${n===1?'punto':'puntos'}. ${C.est.album.primero[i]===yo?'¡Antes que nadie!':'Alguien llegó antes que tú'}`:'Foto guardada')+(cabe?'':'. No cabe en el móvil: se verá hasta que cierres la página'))});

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
  /* tres páginas, de fácil a difícil: lo que se tiene es una foto pegada; lo que falta, un hueco con su cámara */
  pantalla(s,c,yo){Fotos.carga(c.cod,yo);const m=s.de[yo]||{},n=Object.keys(m).length,T=CROMOS.length,nuevo=Date.now()-cuando<1600?recien:-1;
   const cromo=i=>{const[t,p]=CROMOS[i],si=i in m,u=si&&Fotos.url(i);return`<button class="cromo ${si?'si':''} ${u?'con':''} ${i===nuevo?'al-pega':''}" data-a="album.toca" data-x="${i}"><span class="dib">${CROMOS[i][4]?`<em class="al-e">${CROMOS[i][4]}</em>`:`<em>${i+1}</em>`}${u?`<img class="al-foto" src="${u}" alt="" decoding="async">`:U.dib('c'+i)}</span>${u?'':`<span class="al-cam">${ICO.cam}</span>`}<b>${t}</b><small>${si?s.primero[i]===yo?'¡Lo tienes, y antes que nadie!':'¡Lo tienes! Alguien llegó antes':p}</small></button>`};
   return`<section class="caja al-tapa"><div class="al-cab"><h2>El álbum</h2><strong>${n}<small>de ${T}</small></strong></div><div class="al-tira" aria-hidden="true">${[1,2,3].map(v=>{const l=CROMOS.map((k,i)=>i).filter(i=>CROMOS[i][2]===v);return`<i style="flex:${l.length}"><u style="width:${100*l.filter(i=>i in m).length/l.length}%"></u></i>`}).join('')}</div>
    <p class="gran">${n===T?'¡Completo! No se te ha escapado nada.':n?'¿Lo tienes delante? Tócalo y hazle la foto.':'Busca, toca el cromo y hazle la foto.'}</p>${n===T?'':`<p class="al-mas"><b>+${PRIMERO}</b>si eres el primero en conseguirlo</p>`}</section>
    ${[1,2,3].map(v=>{const l=CROMOS.map((k,i)=>i).filter(i=>CROMOS[i][2]===v),y=l.filter(i=>i in m).length;return`<section class="caja al-pag al-n${v}"><header><h3>${PAGINAS[v]}</h3><b>${pts(v)}</b><span>${y===l.length?'¡Todas!':`${y} de ${l.length}`}</span></header><div class="album">${l.filter(i=>CROMOS[i].length===3).map(cromo).join('')}</div>${GRUPOS.map((t,g)=>{const x=l.filter(i=>CROMOS[i][3]===g);return x.length?`<h4>${t}</h4><div class="album al-sitios">${x.map(cromo).join('')}</div>`:''}).join('')}</section>`}).join('')}<p class="al-pie al-fin">Tus fotos se quedan en este móvil. Los demás ven que has encontrado un sitio, pero no cuál.</p>`},
  haz:{
   toca(x,s,c,yo){const i=+x;if(!(i in(s.de[yo]||{})))return hazFoto(i,yo);const u=Fotos.url(i),d=u?'':U.dib('c'+i);
    U.hoja(`<h2>${CROMOS[i][0]}</h2>${u?`<img class="al-gran" src="${u}" alt="Tu foto">`:d?`<div class="dib grande">${d}</div>`:''}${u?'':'<p>Lo tienes, pero su foto no está en este móvil.</p>'}<div class="dos">${u?'':`<button class="bt" data-a="album.otra" data-x="${i}">Hacerle una foto</button>`}<button class="bt rojo" data-a="cierra">Cerrar</button></div><button class="min" data-a="album.quita" data-x="${i}">Quitar del álbum</button>`)},
   otra(x,s,c,yo){U.cierra();hazFoto(+x,yo)},
   quita(x,s,c,yo){const i=+x;U.pregunta('¿Quitarlo del álbum?','Se restan sus puntos y se borra su foto. Si lo vuelves a poner, valdrá 1 punto menos.','Quitar',()=>{apuntes(yo,i).forEach(e=>U.deshaz(e.i));Fotos.fuera(i);U.pinta()})}},
 });
 if(typeof document!=='undefined')document.addEventListener('click',()=>setTimeout(Fotos.barre,60));
})();
