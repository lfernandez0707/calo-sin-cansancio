/* La Porra: apuestas con puntos de juego sobre lo que va a pasar en el viaje (docs/viaje.md).
   Lo apostado se quita al apostar. Vale el resultado en el que coincidan dos personas; con el primero que alguien diga ya no se apuesta más.
   Todo va por la hora de cada apunte: una apuesta hecha sin cobertura cuenta si se hizo antes de saberse el resultado, llegue cuando llegue. */
(()=>{
 const G=Viaje.GENTE,PONE=[3,5,10],MIN=PONE[0],AYUDA=3,AYUDA_SUYA=1,TOPE=25,VEN=6,HACE=[0,30,120],SN=['Sí','No'];
 /* Solo cosas que nadie pueda hacer a posta para ganar: sin querer, de gente de fuera o pura suerte. El 27 se llega por la tarde.
    [día, se apuesta hasta (hora de Zaragoza), pregunta, qué cuenta, opciones: 'g' la gente, 's' sí o no, o la lista].
    El número se guarda en los móviles: no cambiar el orden, añadir solo por el final. Se enseñan seis: cuando a una se le pasa la hora sin apuestas, entra la siguiente */
 const PORRAS=[
  [0,20,'¿Qué temperatura marcará el primer termómetro que veamos en la calle?','Vale el de una farmacia, una plaza o una parada.',['3 grados o menos','De 4 a 6','De 7 a 9','10 o más']],
  [0,22.5,'¿Quién estornudará primero?','Tiene que oírlo otra persona.','g'],
  [0,20,'¿Oiremos un villancico por la calle antes de cenar?','De un altavoz, una tienda o gente cantando. Los nuestros no cuentan.','s'],
  [0,22.5,'¿Quién llamará primero a otro por un nombre que no es?','Cuenta aunque se corrija a mitad.','g'],
  [0,22.5,'¿A quién le pondrán primero su plato en la cena?','Lo decide el camarero. Los platos para compartir no cuentan.','g'],
  [0,22.5,'¿Nos dirán en la cena que algo de la carta se ha acabado?','Tiene que decirlo el camarero cuando lo pidamos.','s'],
  [0,23,'¿La cuenta de la cena acabará en par o en impar?','Se miran los euros, sin los céntimos.',['Par','Impar']],
  [0,22.5,'¿A quién se le caerá algo al suelo primero?','Un cubierto, una servilleta, el móvil… lo que sea.','g'],
  [0,22,'¿De qué color irá vestido quien nos atienda en la cena?','La parte de arriba del primero que venga a la mesa.',['De negro','De blanco','De otro color']],
  [0,22.5,'¿Cuánto tardará en llegar la comida desde que pidamos la cena?','Desde que se va el camarero hasta el primer plato. El pan no cuenta.',['Menos de 10 minutos','De 10 a 15','De 15 a 25','Más de 25']],
  [0,22.5,'¿Cómo nos llamará el camarero la primera vez?','La primera palabra que use para todos nosotros.',['Chicos','Familia','Señores','De otra forma']],
  [1,9.5,'¿Quién bostezará primero en el desayuno?','Desde que se siente el primero. Taparse la boca no libra.','g'],
  [1,14,'¿Cuántos Papá Noel trepando por un balcón veremos hoy?','Hasta la cena. Los que cuelgan a medias también cuentan.',['Ninguno','Uno o dos','De tres a cinco','Más de cinco']],
  [1,14,'¿A quién llamarán primero por teléfono?','Una llamada de alguien que no está en el viaje.','g'],
  [1,17,'¿Nos pedirá un desconocido que le hagamos una foto?','Antes de la cena y sin ofrecernos nosotros.','s'],
  [1,14,'¿Quién saldrá primero con los ojos cerrados en una foto de los siete?','Si salen varios a la vez, se mira la siguiente foto.','g'],
  [1,17,'¿Se nos volará algo por culpa del viento?','Un gorro, un papel, una servilleta… Tiene que salir volando.','s'],
  [1,14,'¿Cuántos perros con abrigo veremos antes de comer?','Lleva la cuenta uno y los demás vigilan.',['Dos o menos','De tres a cinco','De seis a nueve','Diez o más']],
  [1,17,'¿Quién buscará primero algo que lleva encima?','Las gafas en la cabeza, el móvil en la mano…','g'],
  [1,17,'¿Quién dará el primer tropezón?','Un traspié sin caerse. Tienen que verlo dos.','g'],
  [1,17,'¿Veremos a alguien con algo del Real Zaragoza puesto?','Camiseta, bufanda o gorro. En un escaparate no cuenta.','s'],
  [2,8,'¿Habrá niebla cuando abramos la cortina?','Sí, si no se ve bien el final de la calle.','s'],
  [2,10.5,'¿Cuánto sumará la matrícula del primer coche rojo que veamos?','Al salir a la calle. Se suman sus cuatro números.',['Menos de 15','De 15 a 21','Más de 21']],
  [2,11,'¿Qué nos deseará primero un desconocido?','Un camarero, un dependiente, alguien del hotel…',['Felices fiestas','Feliz año','Feliz Navidad','Solo buenos días']],
  [2,14,'¿A quién le sonarán primero las tripas?','Tiene que oírlo otra persona.','g'],
  [2,20,'¿Quién se dormirá primero en el viaje de vuelta?','Ojos cerrados tres minutos y dos testigos. Hacerse el dormido no vale.','g'],
  [2,13,'¿Veremos una cigüeña antes de irnos?','Volando o en su nido. Un nido vacío no cuenta.','s'],
  [2,13,'¿En qué idioma estará la primera canción que oigamos en un bar?','La que esté sonando al entrar.',['Español','Inglés','Otro','No habrá música']],
  [2,14,'¿Quién se equivocará primero de día de la semana?','Decir que hoy es otro día.','g'],
 ];
 /* las cuentas también se hacen sin pantalla (pruebas): entonces no hay U */
 const E=x=>typeof U==='object'?U.esc(x):String(x).replace(/[&<>"']/g,h=>`&#${h.charCodeAt(0)};`),nm=p=>typeof U==='object'?U.nom(p):'#'+p,junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' y '+l[l.length-1];
 const HEX=/^[0-9a-f]{12}$/,obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),esQ=q=>Number.isInteger(q)&&q>=0&&q<PORRAS.length||typeof q==='string'&&HEX.test(q),esO=o=>Number.isInteger(o)&&o>=0&&o<G.length;
 const frase=(t,a,b)=>typeof t==='string'&&t===t.trim()&&t.length>=a&&t.length<=b&&!/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/.test(t);
 const tope=(d,h)=>Date.UTC(2026,11,27+d,h-1,h%1*60),porra=(q,d,hasta,t,m,o,de)=>({q,d,hasta,t,m,o,de,ap:{},tarde:{},v:{},res:null,aire:false});
 const nOps=P=>P.o==='g'?G.length:P.o==='s'?2:P.o.length,op=(P,o)=>P.o==='g'?nm(G[o]):P.o==='s'?SN[o]:E(P.o[o]);
 const hay=P=>Object.keys(P.ap).length,votos=P=>Object.keys(P.v).map(Number),abierta=(P,t)=>!P.res&&!P.aire&&!votos(P).length&&t<P.hasta;
 const PQ=P=>`«${E(P.t)}»`,puntos=n=>`${n} ${Math.abs(n)===1?'punto':'puntos'}`;

 function reparte(P,c,o,quien){
  const v=quien.map(p=>P.v[p]).sort((a,b)=>a.t-b.t)[0],sabe=v.t-v.h*6e4,neto={},dentro=[];
  /* las que se hicieron con el resultado ya sabido se devuelven */
  for(const p of Object.keys(P.ap).map(Number)){const a=P.ap[p];if(a.t>sabe){c.suma(p,a.pag,'Porra devuelta');delete P.ap[p];P.tarde[p]=1}else dentro.push(p)}
  const gana=dentro.filter(p=>P.ap[p].o===o),suma=l=>l.reduce((s,p)=>s+P.ap[p].n,0),bien=suma(gana),mal=suma(dentro)-bien;
  for(const p of dentro){const a=P.ap[p];
   if(!gana.length){c.suma(p,a.pag,'Porra devuelta');neto[p]=0}
   else if(a.o===o){const n=Math.min(TOPE,Math.floor(mal*a.n/bien)+(P.de===undefined?AYUDA:AYUDA_SUYA));c.suma(p,a.pag+n,'La Porra');neto[p]=n}
   else neto[p]=-a.pag}
  P.res={o,quien,gana,neto}}

 Viaje.juego({id:'porra',nombre:'La Porra',orden:3,PORRAS,
  nuevo:()=>({L:{}}),
  tipos:{
   apuesta:{vale:x=>obj(x)&&esQ(x.q)&&esO(x.o)&&PONE.includes(x.n),
    pasa(s,e,c){const P=s.L[e.x.q],{o,n}=e.x;if(!P||P.d!==c.d||P.ap[e.p]||o>=nOps(P)||P.o==='g'&&G[o]===e.p)return;if(!abierta(P,e.t)){P.tarde[e.p]=1;return}
     /* la apuesta más pequeña la fía la banca. Si al recontar faltan puntos, se queda en lo que había */
     delete P.tarde[e.p];const pag=-c.suma(e.p,-n,'La Porra');P.ap[e.p]={o,pag,n:Math.max(MIN,pag),t:e.t}}},
   sale:{vale:x=>obj(x)&&esQ(x.q)&&esO(x.o)&&HACE.includes(x.h),duda:true,
    dice(e,c){const P=c.est.porra.L[e.x.q];return P&&e.x.o<nOps(P)?`dice que ha salido <b>${op(P,e.x.o)}</b> en ${PQ(P)}`:'ha dado el resultado de una porra'},
    pasa(s,e,c){const P=s.L[e.x.q],{o,h}=e.x;if(!P||P.d!==c.d||P.res||o>=nOps(P)||P.v[e.p]&&P.v[e.p].o===o)return;P.v[e.p]={o,h,t:e.t};
     const quien=votos(P).filter(p=>P.v[p].o===o);if(quien.length<2)return c.noticia(e,this.dice(e,c));
     reparte(P,c,o,quien);const g=P.res.gana;c.noticia(e,`confirma que ha salido <b>${op(P,o)}</b> en ${PQ(P)}. ${g.length?`${g.length>1?'Aciertan':'Acierta'} ${junta(g.map(nm))}`:hay(P)?'No acierta nadie':'Nadie había apostado'}`)}},
   nueva:{vale:x=>obj(x)&&frase(x.t,8,90)&&(x.o==='g'||x.o==='s'||Array.isArray(x.o)&&x.o.length>1&&x.o.length<5&&x.o.every(o=>frase(o,1,24))&&new Set(x.o.map(o=>o.toLowerCase())).size===x.o.length),duda:true,
    dice:e=>`ha abierto una porra: «${E(e.x.t)}»`,
    pasa(s,e,c){if(Object.values(s.L).some(P=>P.de===e.p&&P.d===c.d))return;s.L[e.i]=porra(e.i,c.d,Infinity,e.x.t,'',e.x.o,e.p);c.noticia(e,this.dice(e))}},
   /* quien la escribió puede quitarla mientras no haya apostado nadie */
   borra:{vale:x=>typeof x==='string'&&HEX.test(x),pasa(s,e,c){const P=s.L[e.x];if(!P||P.de!==e.p||P.d!==c.d||hay(P)||votos(P).length)return;delete s.L[e.x];const i=c.noticias.findIndex(n=>n.i===e.x);if(i>=0)c.noticias.splice(i,1)}},
  },
  abre(s,c,d){PORRAS.forEach(([dia,h,t,m,o],q)=>{if(dia===d)s.L[q]=porra(q,d,tope(d,h),t,m,o)})},
  cierra(s,c,d){for(const P of Object.values(s.L))if(P.d===d&&!P.res){P.aire=true;for(const p in P.ap)c.suma(+p,P.ap[p].pag,'Porra devuelta')}},
  escenas(s,c,d){
   const L=Object.values(s.L).filter(P=>P.d===d&&hay(P)),R=L.filter(P=>P.res),mueve=P=>Object.values(P.res.neto).reduce((a,n)=>a+Math.abs(n),0),out=[],ac={},aire=L.filter(P=>P.aire).length;
   /* las tres que más puntos han movido, de menos a más */
   R.filter(mueve).sort((a,b)=>mueve(b)-mueve(a)||(String(a.q)<String(b.q)?-1:1)).slice(0,3).reverse().forEach((P,i,l)=>{const g=P.res.gana;out.push({t:i===l.length-1&&i?'La porra del día':'La Porra',
    html:`<p>${E(P.t)}</p><p>Ha salido <b>${op(P,P.res.o)}</b>. ${g.length===hay(P)?'Lo sabíais todos.':g.length===1?`Solo lo vio venir <b>${nm(g[0])}</b>.`:`Lo vieron venir <b>${junta(g.map(nm))}</b>.`}</p>`,pts:Object.entries(P.res.neto).map(([p,n])=>[+p,n]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])})});
   for(const P of R)for(const p of P.res.gana)ac[p]=(ac[p]||0)+1;const m=Math.max(0,...Object.values(ac)),l=Object.keys(ac).filter(p=>ac[p]===m).map(Number);
   if(m>1&&l.length<4)out.push({t:l.length>1?'Los adivinos del día':'El ojo del día',html:`<p><b>${junta(l.map(nm))}</b>: ${m} porras acertadas${l.length>1?' cada uno':''}.</p>`,pts:[]});
   if(aire&&out.length)out[out.length-1].html+=`<p>${aire>1?`${aire} porras se han quedado`:'Una porra se ha quedado'} sin resultado: apuestas devueltas.</p>`;
   return out},
  tarjeta(s,c,yo){const t=Date.now(),L=lista(s,c,t),a=L.filter(P=>abierta(P,t)&&!P.ap[yo]).length,v=L.filter(P=>!P.res&&votos(P).length&&!P.v[yo]).length;
   return{t:'La Porra',x:c.fin?'Se acabaron las apuestas':v?v>1?`${v} resultados por confirmar`:'Hay un resultado por confirmar':a?a>1?`Tienes ${a} porras sin apostar`:'Tienes una porra sin apostar':'Todo apostado. Ahora, a esperar',toca:!c.fin&&(v>0||a>0)}},
  pantalla(s,c,yo){
   const t=Date.now(),L=c.fin?[]:lista(s,c,t),peso=P=>P.res?4:votos(P).length?P.v[yo]?2:0:abierta(P,t)?P.ap[yo]?2:1:3,mia=Object.values(s.L).find(P=>P.de===yo&&P.d===c.d);
   const antes=Object.values(s.L).filter(P=>P.d<c.d+(c.fin?1:0)&&P.res&&hay(P)).reverse();
   return`<section class="caja"><h2>La Porra${c.fin?'':` del ${['27','28','29'][c.d]}`}</h2><p>Apuesta a lo que va a pasar. Quien acierta recupera lo suyo, se reparte lo que pierden los demás y gana ${AYUDA} de regalo. Vale el resultado en el que coincidan dos.</p>
    <details class="pr-mas"><summary>Letra pequeña</summary><p>Tiene que pasar sin querer: si se nota que es a posta, no vale. Una apuesta por porra, sin cambios. A ti mismo no te puedes apostar. Como mucho se ganan ${TOPE} puntos en cada una. Si no acierta nadie, o llega la Gala sin resultado, cada uno recupera lo suyo. Si un resultado está mal, dos «¡Mentira!» en el Diario lo tumban.</p></details></section>
    ${L.sort((a,b)=>peso(a)-peso(b)).map(P=>caja(P,c,yo,t)).join('')}
    ${c.fin||mia?'':`<section class="caja"><h2>Inventa una</h2><p>Una por persona y día. En estas la banca regala ${AYUDA_SUYA}.</p><button class="bt" data-a="porra.escribe">Escribir mi porra</button></section>`}
    ${antes.length?`<section class="caja"><details class="pr-mas"><summary>Porras de otros días</summary>${antes.map(P=>`<div class="pr-vieja"><p>${E(P.t)}</p><p><b>${op(P,P.res.o)}</b></p>${reparto(P)}</div>`).join('')}</details></section>`:''}`},
  haz:{
   apuesta(x,s,c,yo){const P=s.L[x];if(!lista_(P,yo))return;U.hoja(`<p class="gran">${E(P.t)}</p>${P.m?`<p class="nota">${P.m}</p>`:''}${opciones(P,'cuanto','',yo)}<button class="bt" data-a="cierra">Cancelar</button>`)},
   cuanto(x,s,c,yo){const[q,o]=x.split('|'),P=s.L[q],hay=c.pts[yo];if(!lista_(P,yo))return;
    U.hoja(`<p class="nota">${E(P.t)}</p><p class="gran">${op(P,+o)}</p><p>¿Cuánto apuestas? Luego no se puede cambiar.</p><div class="pr-pone">${PONE.map(n=>`<button class="bt ${n===MIN?'rojo':''}" data-a="porra.pon" data-x="${q}|${o}|${n}" ${n>MIN&&hay<n?'disabled':''}>${n}</button>`).join('')}</div>${hay<MIN?`<p class="nota">Tienes ${puntos(hay)}: lo que falta hasta ${MIN} lo pone la banca.</p>`:`<p class="nota">Tienes ${puntos(hay)}.</p>`}<button class="bt" data-a="porra.apuesta" data-x="${q}">Elegir otra cosa</button>`)},
   pon(x,s,c,yo){const[q,o,n]=x.split('|');if(!lista_(s.L[q],yo))return;U.cierra();U.apunta('porra.apuesta',{q:llave(q),o:+o,n:+n});U.toast('Apuesta hecha')},
   sale(x,s,c,yo){const P=s.L[x];if(!viva(P))return;U.hoja(`<p class="nota">${E(P.t)}</p><h2>¿Qué ha salido?</h2>${opciones(P,'cuando')}<button class="bt" data-a="cierra">Cancelar</button>`)},
   cuando(x,s){const[q,o]=x.split('|'),P=s.L[q];if(!viva(P))return;if(!hay(P))return this.di(x+'|0',s);
    U.hoja(`<p class="gran">${op(P,+o)}</p><h2>¿Desde cuándo se sabe?</h2><p>Lo apostado después se devuelve. Otra persona tiene que confirmarlo.</p><div class="ops">${['Ahora mismo','Desde hace media hora','Desde hace dos horas'].map((t,i)=>`<button class="bt" data-a="porra.di" data-x="${x}|${HACE[i]}">${t}</button>`).join('')}</div><button class="bt" data-a="cierra">Cancelar</button>`)},
   di(x,s){const[q,o,h]=x.split('|');U.cierra();if(!viva(s.L[q]))return;const n=U.apunta('porra.sale',{q:llave(q),o:+o,h:+h});U.toast(n>0?`Te llevas ${puntos(n)}`:'Apuntado')},
   escribe(){U.hoja(`<h2>Tu porra</h2><form class="pr-form" id="pr-form" novalidate><label for="pr-t">¿Qué va a pasar?</label><textarea id="pr-t" maxlength="90" rows="3" placeholder="¿Quién tendrá hipo primero?"></textarea>
     <fieldset><legend>Se responde con</legend><label><input type="radio" name="pr-o" value="s" checked>Sí o no</label><label><input type="radio" name="pr-o" value="g">Uno de los siete</label><label><input type="radio" name="pr-o" value="l">Mis opciones</label></fieldset>
     <div class="pr-l">${[1,2,3,4].map(i=>`<input class="pr-op" maxlength="24" aria-label="Opción ${i}" placeholder="Opción ${i}${i>2?' (si quieres)':''}">`).join('')}</div>
     <p class="fallo" id="pr-f" role="alert"></p><button type="button" class="bt rojo" data-a="porra.crea">Abrir la porra</button><button type="button" class="bt" data-a="cierra">Cancelar</button></form>`);
    document.getElementById('pr-form').onsubmit=e=>{e.preventDefault();this.crea()}},
   crea(){const f=document.getElementById('pr-form'),li=x=>x.replace(/\s+/g,' ').trim(),t=li(f.querySelector('textarea').value),r=f.querySelector('[name=pr-o]:checked').value,l=[...f.querySelectorAll('.pr-op')].map(i=>li(i.value)).filter(Boolean),mal=x=>{f.querySelector('.fallo').textContent=x};
    if(t.length<8)return mal('Escribe la pregunta un poco más larga.');if(r==='l'&&l.length<2)return mal('Pon al menos dos opciones.');if(r==='l'&&new Set(l.map(o=>o.toLowerCase())).size<l.length)return mal('Hay dos opciones iguales.');
    const x={t,o:r==='l'?l:r};if(!Viaje.vale({i:'0'.repeat(12),k:'porra.nueva',x,t:1}))return mal('Hay algún símbolo raro. Escríbelo solo con letras.');U.cierra();U.apunta('porra.nueva',x);U.toast('Porra abierta. Avisa a los demás')},
   borra(x,s){U.pregunta('¿Quitar tu porra?','Todavía no ha apostado nadie.','Quitarla',()=>U.apunta('porra.borra',x))},
  }});

 /* ---- pantalla ---- */
 const llave=q=>/^\d{1,3}$/.test(q)?+q:q;
 const viva=P=>{if(P&&!P.res&&!P.aire)return true;U.cierra();U.toast('Esta porra ya está cerrada');return false};
 const lista_=(P,yo)=>{if(P&&abierta(P,Date.now())&&!P.ap[yo])return true;U.cierra();U.toast('Aquí ya no se puede apostar');return false};
 /* las del día: todas las que tienen apuestas y, hasta seis, las que aún se pueden apostar. Las inventadas, siempre */
 function lista(s,c,t){const L=Object.values(s.L).filter(P=>P.d===c.d),fijas=L.filter(P=>P.de===undefined).sort((a,b)=>a.q-b.q);let n=VEN-fijas.filter(hay).length;
  return[...fijas.filter(P=>hay(P)||abierta(P,t)&&n-->0),...L.filter(P=>P.de!==undefined&&(hay(P)||!votos(P).length))]}
 const opciones=(P,a,mas='',yo)=>P.o==='g'?`<div class="caras">${G.map((p,o)=>p===yo?'':`<button data-a="porra.${a}" data-x="${P.q}|${o}${mas}">${U.cara(p)}<b>${U.nom(p)}</b></button>`).join('')}</div>`
  :`<div class="ops">${[...Array(nOps(P)).keys()].map(o=>`<button class="bt" data-a="porra.${a}" data-x="${P.q}|${o}${mas}">${op(P,o)}</button>`).join('')}</div>`;
 const caras=l=>`<span class="pr-caras">${l.map(p=>U.cara(p)).join('')}</span>`;
 /* quién ha puesto qué: solo cuando ya no se puede apostar */
 function reparto(P){const g=Object.keys(P.ap).map(Number);return`<ul class="pr-rep">${[...Array(nOps(P)).keys()].filter(o=>g.some(p=>P.ap[p].o===o)).sort((a,b)=>P.res?(b===P.res.o)-(a===P.res.o):0).map(o=>`<li class="${P.res&&P.res.o===o?'si':''}"><b>${op(P,o)}</b>${g.filter(p=>P.ap[p].o===o).map(p=>{const n=P.res?P.res.neto[p]:P.ap[p].n;return`<span>${U.cara(p)}${U.nom(p)} <em>${P.res&&n>0?'+':''}${String(n).replace('-','−')}</em></span>`}).join('')}</li>`).join('')}</ul>`}
 function caja(P,c,yo,t){
  const a=P.ap[yo],g=Object.keys(P.ap).map(Number),v=votos(P),ab=abierta(P,t),q=P.q,h=new Date(P.hasta),cab=`${P.de!==undefined?`<p class="nota">${U.cara(P.de)} Porra de ${U.nom(P.de)}</p>`:''}<p class="gran">${E(P.t)}</p>${P.m&&!P.res?`<p class="nota">${P.m}</p>`:''}`;
  const tarde=P.tarde[yo]&&!a?'<p class="nota">Tu apuesta llegó cuando ya se sabía el resultado: no cuenta y no has perdido nada.</p>':'';
  if(P.res)return`<section class="caja pr res">${cab}<p class="pr-sale">${op(P,P.res.o)}</p>${g.length?P.res.gana.length?'':'<p>No ha acertado nadie. Cada uno recupera lo suyo.</p>':''}${reparto(P)}${tarde}<p class="nota">Lo dicen ${junta(P.res.quien.map(nm))}.</p></section>`;
  const mia=a?`<p class="pr-mia">Has puesto <b>${a.n}</b> a <b>${op(P,a.o)}</b></p>`:'',quien=g.length?`<p class="pr-quien">${caras(g)}<span>${g.length===1?'Ha apostado una persona':`Han apostado ${g.length}`}</span></p>`:'<p class="nota">Todavía no ha apostado nadie.</p>',visto=t>=P.hasta?reparto(P):quien;
  if(v.length){const os=[...new Set(v.map(p=>P.v[p].o))];
   return`<section class="caja pr duda">${cab}${mia}${visto}${tarde}${os.map(o=>{const l=v.filter(p=>P.v[p].o===o),h=P.v[l[0]].h;return`<div class="pr-voto">${caras(l)}<p>${junta(l.map(nm))} ${l.includes(yo)&&l.length===1?'(tú) ':''}dice que ha salido <b>${op(P,o)}</b>${h?` y que ya se sabía ${h===30?'hace media hora':'hace dos horas'}`:''}.</p>${l.includes(yo)?'':`<button class="bt rojo" data-a="porra.di" data-x="${q}|${o}|${h}">Es verdad</button>`}</div>`}).join('')}${os.length>1?'<p>No os ponéis de acuerdo. Decide el siguiente que lo haya visto.</p>':P.v[yo]?'<p>Falta que otra persona lo confirme.</p>':''}
    <button class="min" data-a="porra.sale" data-x="${q}">${P.v[yo]?'Me he equivocado':'Ha salido otra cosa'}</button></section>`}
  return`<section class="caja pr">${cab}${mia}${visto}${tarde}${ab&&!a?`<button class="bt rojo" data-a="porra.apuesta" data-x="${q}">Apostar</button>`:''}<div class="pr-pie">${ab?P.hasta<Infinity?`<span class="nota">Hasta las ${h.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'})}</span>`:'<span></span>':'<span class="nota">Apuestas cerradas</span>'}${P.de===yo&&!g.length?`<button class="min" data-a="porra.borra" data-x="${q}">Quitarla</button>`:`<button class="min" data-a="porra.sale" data-x="${q}">Ya se sabe</button>`}</div></section>`}
})();
