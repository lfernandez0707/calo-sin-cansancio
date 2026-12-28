/* La Maldición: se gastan puntos en que otro haga una tontería (docs/viaje.md). Se llama «maldito» por dentro: los apuntes admiten ocho letras.
   Una maldición que el maldito ya ha visto no desaparece al recontar: si llegan dos a la vez, la segunda espera su turno, y si a quien la echó
   le faltan puntos, paga lo que tenga. Cada carta le toca a una sola persona cada día, así que dos móviles sin cobertura no pueden echar la misma. */
(()=>{
 const G=Viaje.GENTE,CUESTA=[4,8,12],GANA=[3,6,9],PAGA=[6,12,18],NIVEL=['Suave','Con guasa','De las gordas'],ESCUDO=4,ECHA=2,RECIBE=2,REBOTA=3,HORA=36e5,POR=14;
 /* [qué hay que hacer, hasta cuándo]. Catorce de cada precio, en orden. El número se guarda en los móviles: no cambiar el orden */
 const CARTAS=[
  /* 4 puntos */
  ['Habla con acento maño, «co» incluido.','Diez minutos'],
  ['Camina el último de la fila, con mucha dignidad.','Hasta el próximo semáforo'],
  ['Cada vez que alguien diga tu nombre, levanta la mano y contesta «¡presente!».','Veinte minutos'],
  ['Cuela tres veces «en mis tiempos esto no pasaba». Tiene que venir a cuento.','Tienes una hora'],
  ['Anuncia al oído, como si fuera un secreto de Estado, cada cosa que vayas a hacer.','Diez minutos'],
  ['Da las gracias siempre con una reverencia.','Las próximas cinco veces'],
  ['Pasea con las manos a la espalda y opina de todo como un jubilado mirando una obra.','Diez minutos'],
  ['Ponte la bufanda, el gorro o la chaqueta del revés y no des explicaciones.','Un cuarto de hora'],
  ['Mira al cielo y da el parte del tiempo como en la tele, señalando el mapa.','Un minuto'],
  ['Prohibido decir «sí» y «no». Si se te escapa, el tiempo empieza otra vez.','Diez minutos'],
  ['Choca los cinco con toda la familia, de uno en uno y muy en serio, como al final de un partido.','Una ronda completa'],
  ['Eres un monumento nuevo: posa en una acera o en un rincón hasta que te hagan la foto.','Una foto'],
  ['Acaba todas las frases con «…y punto».','Diez minutos'],
  ['Bebe con el meñique levantado y comenta el agua como si fuera un gran vino.','Un vaso entero'],
  /* 8 puntos */
  ['Pide perdón a una estatua. Con motivo, con detalles y con arrepentimiento.','La próxima estatua que veáis'],
  ['Haz de guía: señala una fachada cualquiera y cuenta su historia, inventada de arriba abajo.','Dos minutos'],
  ['Habla de ti en tercera persona, como los futbolistas.','Veinte minutos'],
  ['Retransmite lo que hace la familia como si fuera la final del Mundial.','Tres minutos'],
  ['Tienes un título nobiliario: invéntatelo y no contestes si no te llaman por él.','Media hora'],
  ['Contesta a todo con otra pregunta.','Diez minutos'],
  ['Cuenta un chiste. Si no se ríe nadie, cuenta otro.','Tres chistes como mucho'],
  ['Haz la próxima foto del grupo como un fotógrafo de moda: «¡dame drama!, ¡más cierzo!».','Una foto'],
  ['Echa un piropo a cada uno de la familia. Todos distintos y ninguno sobre la ropa.','Seis piropos'],
  ['Coge lo primero que te señalen y véndelo como en la teletienda.','Un minuto'],
  ['Eres el eco: repite la última palabra de todo lo que te digan, palabra, palabra…','Cinco minutos'],
  ['Lee un cartel o una carta de restaurante como si fuera el poema más triste del mundo.','Cinco líneas'],
  ['Ríete como el malo de una película cada vez que algo te haga gracia.','Veinte minutos'],
  ['Cuenta una película famosa explicándola fatal, hasta que adivinen cuál es.','Una película'],
  /* 12 puntos */
  ['No puedes hablar: todo lo que quieras decir, cantando.','Cinco minutos'],
  ['Baila una jota sin música, en la acera o en una plaza. Con brazos.','Veinte segundos'],
  ['Eres el mayordomo de quien te ha maldecido: ábrele las puertas y dale siempre la razón.','Media hora'],
  ['Recita un poema sobre este viaje, inventado y con rima. No vale rimar en «-ado».','Ocho versos'],
  ['Ni una palabra: todo con gestos.','Un cuarto de hora'],
  ['Cambia tu gorro, bufanda o abrigo con la persona que diga el grupo.','Media hora'],
  ['Eres el nuevo rey de Aragón: da tu discurso de Navidad y promete tres cosas a tu pueblo.','Dos minutos'],
  ['Camina a cámara lenta mientras te cantas tú la música de fondo.','Veinte pasos por la acera'],
  ['Eres el muñeco de un ventrílocuo: solo dices lo que te sople al oído quien te ha maldecido.','Cinco minutos'],
  ['Dirige a la familia como una orquesta: cada uno hace un ruido y tú mandas.','Un concierto de un minuto'],
  ['Presenta a la familia como las estrellas de un circo, de uno en uno y con redoble.','Seis artistas'],
  ['Defiende muy en serio que la Tierra es una croqueta y contesta a las preguntas del público.','Dos minutos'],
  ['Con cada palmada de quien te ha maldecido te quedas quieto como una estatua, hasta la siguiente. Nunca al cruzar.','Tres veces'],
  ['Desfila con lo que llevas puesto mientras otro comenta el modelito.','Ida y vuelta'],
 ];
 const E=x=>typeof U==='object'?U.esc(x):String(x),nm=p=>typeof U==='object'?U.nom(p):'#'+p,HEX=/^[0-9a-f]{12}$/,nivel=k=>Math.floor(k/POR),puntos=n=>`${n} ${n===1?'punto':'puntos'}`,esId=x=>typeof x==='string'&&HEX.test(x);
 /* tres cartas al día, una de cada precio. En dos días salen todas; el tercero vuelven las que no se hayan usado */
 function mano(s,c,p){const i=G.indexOf(p);return[0,1,2].map(n=>{const b=Viaje.mezcla(c.cod+'/maldito/'+n,POR).map(k=>k+n*POR),l=c.d<2?[b[i+7*c.d]]:[b[(i+3)%7],b[(i+3)%7+7]];
   return l.find(k=>!s.usadas[k]||s.usadas[k].de0===p&&s.usadas[k].d===c.d)}).filter(k=>k!==undefined)}
 const vivas=(s,p)=>Object.values(s.M).filter(m=>m.fin===''&&(p===undefined||m.a===p)),hoy=(o,p)=>o[p]||0,paga=(s,c,p,n,q)=>{const v=c.suma(p,n,q),N=s.neto[c.d]=s.neto[c.d]||{};N[p]=(N[p]||0)+v;return v};
 const acaba=(s,c,m,fin,quien)=>{m.fin=fin;m.quien=quien;
  if(fin==='hecha')paga(s,c,m.a,GANA[m.n],'Maldición cumplida');
  /* quien la echó recupera lo suyo de lo que paga el otro: nunca más de lo que se ha cobrado de verdad */
  if(fin==='negada'){m.cobro=-paga(s,c,m.a,-PAGA[m.n],'Maldición sin cumplir');paga(s,c,m.de,Math.min(m.pag,m.cobro),'Maldición sin cumplir');s.cobarde[m.a]=1}
  if(fin==='nada')paga(s,c,m.de,m.pag,'Maldición devuelta')};
 /* de quién es la maldición x, si sigue viva y es de hoy */
 const una=(s,c,x)=>{const m=s.M[x];return m&&m.d===c.d&&m.fin===''?m:null};

 Viaje.juego({id:'maldito',nombre:'La Maldición',orden:4,CARTAS,
  /* M: maldiciones por apunte. echadas, recibidas, escudo y cobarde son del día */
  nuevo:()=>({M:{},usadas:{},neto:[],escudos:[],echadas:{},recibidas:{},par:{},escudo:{},cobarde:{}}),
  tipos:{
   echa:{vale:x=>!!x&&typeof x==='object'&&Number.isInteger(x.c)&&x.c>=0&&x.c<CARTAS.length&&G.includes(x.a),
    pasa(s,e,c){const{c:k,a}=e.x,p=e.p,n=nivel(k);if(a===p||!c.gente.includes(a)||s.usadas[k]||s.cobarde[p]||hoy(s.echadas,p)>=ECHA||hoy(s.recibidas,a)>=RECIBE||s.par[p+'/'+a]||!c.pts[p])return;
     s.usadas[k]={de0:p,d:c.d};s.echadas[p]=hoy(s.echadas,p)+1;s.par[p+'/'+a]=1;const pag=-paga(s,c,p,-CUESTA[n],'Maldición'),m={i:e.i,k,n,de:p,a,pag,t:e.t,d:c.d,fin:'',lista:false,rebote:false,cobro:0},que=`<b>«${CARTAS[k][0]}»</b>`;
     if(s.escudo[a]===1){s.escudo[a]=2;const r=Viaje.sorteo(c.cod+e.i,REBOTA)===0;s.escudos.push({de:p,a,k,rebote:r,d:c.d});
      if(!r)return c.noticia(e,`ha querido maldecir a ${nm(a)}, pero llevaba escudo`);
      /* rebota: ahora el maldito es quien la echó. No recupera nada si no la hace */
      m.a=p;m.de=a;m.pag=0;m.rebote=true;s.M[e.i]=m;return c.noticia(e,`ha querido maldecir a ${nm(a)} y le ha rebotado: ${que}`)}
     s.recibidas[a]=hoy(s.recibidas,a)+1;s.M[e.i]=m;c.noticia(e,`ha maldecido a ${nm(a)}: ${que}`)}},
   escudo:{vale:x=>x===0,pasa(s,e,c){if(s.escudo[e.p]||c.pts[e.p]<ESCUDO)return;s.escudo[e.p]=1;paga(s,c,e.p,-ESCUDO,'Escudo')}},
   /* el maldito dice que ya está; falta un testigo */
   lista:{vale:esId,duda:true,dice:()=>'dice que ya ha cumplido su maldición',pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a!==e.p||m.lista)return;m.lista=true;c.noticia(e,this.dice())}},
   hecha:{vale:esId,duda:true,dice(e,c){const m=c.est.maldito.M[e.x];return`da por cumplida la maldición${m?' de '+nm(m.a):''}`},pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a===e.p)return;acaba(s,c,m,'hecha',e.p);c.noticia(e,this.dice(e,c))}},
   niega:{vale:esId,pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a!==e.p)return;acaba(s,c,m,'negada',e.p);c.noticia(e,`se ha negado a cumplir su maldición${m.cobro?` y paga ${puntos(m.cobro)}`:''}`,{pts:0})}},
   /* quien la echó la perdona: no recupera nada */
   perdona:{vale:esId,pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.de!==e.p)return;acaba(s,c,m,'perdon',e.p);c.noticia(e,`perdona a ${nm(m.a)}`)}},
  },
  abre(s){s.echadas={};s.recibidas={};s.par={};s.escudo={};s.cobarde={}},
  /* lo pendiente: si el maldito dijo que ya está, vale; si acababa de caerle, se deshace; si tuvo una hora y nada, es que se ha negado */
  cierra(s,c,d,t){for(const m of vivas(s))acaba(s,c,m,m.lista?'hecha':t-m.t<HORA?'nada':'negada',null)},
  escenas(s,c,d){
   const L=Object.values(s.M).filter(m=>m.d===d),mejor=l=>l.sort((a,b)=>b.n-a.n||a.t-b.t)[0],out=[],q=k=>`<p><b>«${E(CARTAS[k][0])}»</b></p>`;
   const v={};L.filter(m=>m.fin==='hecha').forEach(m=>v[m.a]=(v[m.a]||0)+1);
   const r=mejor(L.filter(m=>m.rebote)),x=s.escudos.find(x=>x.d===d&&!x.rebote),no=mejor(L.filter(m=>m.fin==='negada'&&m!==r)),si=mejor(L.filter(m=>m.fin==='hecha'&&m!==r));
   if(x&&!r)out.push({t:'El escudo del día',html:`<p><b>${nm(x.a)}</b> llevaba escudo y <b>${nm(x.de)}</b> se quedó sin puntos y sin risas.</p>`,pts:[]});
   if(no)out.push({t:'Me niego',html:`<p><b>${nm(no.a)}</b> prefirió pagar antes que esto:</p>${q(no.k)}`,pts:no.cobro?[[no.a,-no.cobro]]:[]});
   if(r)out.push({t:'¡Rebote!',html:`<p><b>${nm(r.a)}</b> quiso maldecir a <b>${nm(r.de)}</b> y le tocó a su propia cara:</p>${q(r.k)}`,pts:r.fin==='hecha'?[[r.a,GANA[r.n]]]:[]});
   if(si)out.push({t:'La maldición del día',html:`<p>Obra de <b>${nm(si.de)}</b>. La cumplió <b>${nm(si.a)}</b>:</p>${q(si.k)}${v[si.a]>1?`<p>Y no fue la única: cumplió ${v[si.a]}.</p>`:''}`,pts:[[si.a,GANA[si.n]]]});
   return out.slice(-2)},/* como mucho dos: la Gala no puede hacerse larga */
  tarjeta(s,c,yo){const m=vivas(s,yo),o=vivas(s).filter(m=>m.a!==yo),l=o.filter(m=>m.lista);if(!c.fin&&m.length)avisa(m[0]);
   return{t:m.length?'¡Te han maldecido!':'La Maldición',x:c.fin?'Ya no quedan maldiciones':m.length?m[0].lista?'Falta que alguien diga que te ha visto':'Entra y mira qué te toca':l.length?`¿Has visto a ${nm(l[0].a)} cumplir la suya?`:o.length?`${junta([...new Set(o.map(m=>nm(m.a)))])} ${new Set(o.map(m=>m.a)).size>1?'tienen':'tiene'} una pendiente`:'Haz que otro haga el ridículo por ti',toca:!c.fin&&(m.length>0||l.length>0)}},
  pantalla(s,c,yo){
   const m=vivas(s,yo),o=vivas(s).filter(m=>m.a!==yo),hechas=hoy(s.echadas,yo),pt=c.pts[yo],L=c.fin?[]:mano(s,c,yo),no=c.fin?'El viaje se ha acabado.':s.cobarde[yo]?'Te has negado a cumplir una: hoy ya no puedes maldecir.':hechas>=ECHA?'Ya has echado dos. Mañana, más.':'';
   const fin=Object.values(s.M).filter(m=>m.fin&&(m.d===c.d||c.fin)).reverse();vista_(m[0]);
   return`${m.length?grande(m[0],m.length):''}
    ${o.length?`<section class="caja"><h2>En marcha</h2>${o.map(m=>`<div class="ma-una"><p>${U.cara(m.a)}<span><b>${U.nom(m.a)}</b>${m.lista?' dice que ya está':m.rebote?', por el rebote':`, por culpa de ${m.de===yo?'ti':U.nom(m.de)}`}</span></p><p class="ma-que">${CARTAS[m.k][0]}</p><p class="nota">${CARTAS[m.k][1]}</p><button class="bt ${m.lista?'rojo':''}" data-a="maldito.hecha" data-x="${m.i}">La he visto cumplir</button>${m.de===yo?`<button class="min" data-a="maldito.perdona" data-x="${m.i}">Perdonar</button>`:''}</div>`).join('')}</section>`:''}
    <section class="caja"><h2>La Maldición</h2><p>Paga una carta y elige a quién le cae.</p>${no?`<p class="cuenta">${no}</p>`:''}
     <div class="ma-mano">${L.map(k=>{const n=nivel(k),us=!!s.usadas[k];return`<div class="ma-carta n${n} ${us?'us':''}"><p class="ma-pr"><span>${NIVEL[n]}</span><strong>${CUESTA[n]}</strong></p><p class="ma-que">${CARTAS[k][0]}</p><p class="nota">${CARTAS[k][1]}</p>${no&&!us?'':us?'<p class="cuenta">Ya la has echado</p>':`<button class="bt ${pt<CUESTA[n]?'':'rojo'}" data-a="maldito.elige" data-x="${k}" ${pt<CUESTA[n]?'disabled':''}>${pt<CUESTA[n]?`Te faltan ${puntos(CUESTA[n]-pt)}`:'Maldecir a…'}</button>`}</div>`}).join('')}</div>
     ${U.reglas('maldito',{pasos:['Elige una de tus tres cartas y <b>paga lo que cuesta</b>.','Elige a quién le cae y díselo a la cara.','O <b>la cumple</b> y gana puntos, o <b>se niega</b> y paga más que tú.'],puntos:GANA.map((n,i)=>['+'+n,`cumplir la de ${CUESTA[i]}`]).concat(PAGA.map((n,i)=>['−'+n,`negarse a la de ${CUESTA[i]}`])),ojo:['Dos al día como mucho, a personas distintas. Nadie recibe más de dos.','Quien se niega ya no puede maldecir ese día.','Si llega la Gala y ha pasado una hora sin cumplirla, es que te has negado.','¿Es imposible? Quien la echó puede perdonarla.','Nunca conduciendo ni al cruzar la calle.']})}</section>
    ${c.fin?'':`<section class="caja ma-esc"><h2>El escudo</h2>${s.escudo[yo]===1?U.tapa('ma-esc','<p>Llevas el escudo puesto. Para la próxima maldición de hoy y no se lo digas a nadie.</p>','Tu escudo'):s.escudo[yo]?'<p>Tu escudo ya ha parado una maldición. Mañana podrás comprar otro.</p>':`<p>Para la próxima maldición de hoy. Una de cada tres veces, rebota contra quien la echó.</p><button class="bt" data-a="maldito.escudo" ${pt<ESCUDO?'disabled':''}>${pt<ESCUDO?`Cuesta ${ESCUDO} puntos`:`Comprar por ${ESCUDO} puntos`}</button>`}</section>`}
    ${fin.length?`<section class="caja"><h2>${c.fin?'Las del viaje':'Las de hoy'}</h2><ul class="ma-fin">${fin.map(m=>`<li>${U.cara(m.a)}<div><p>${CARTAS[m.k][0]}</p><small>${U.nom(m.a)}: ${{hecha:'cumplida',negada:'no quiso',perdon:'le perdonaron',nada:'no dio tiempo'}[m.fin]}</small></div></li>`).join('')}</ul></section>`:''}`},
  haz:{
   elige(x,s,c,yo){const k=+x,n=nivel(k),l=G.filter(p=>puede(s,c,yo,p));if(no_(s,c,yo,k))return;
    if(!l.length)return U.hoja(`<h2>No queda nadie libre</h2><p>${c.gente.length<2?'Todavía no ha entrado nadie más en el viaje.':'Todos tienen ya una maldición encima, han tenido bastante por hoy o se la has echado tú antes.'}</p><button class="bt" data-a="cierra">Vale</button>`);
    U.elige('¿A quién?',`«${CARTAS[k][0]}» Te cuesta ${CUESTA[n]} puntos.`,l,p=>U.pregunta(`¿Maldecir a ${U.nom(p)}?`,`Pagas ${CUESTA[n]} puntos. Solo se maldice a quien pueda hacerlo sin peligro: nunca a quien esté conduciendo.`,'¡Maldecir!',()=>this.lanza(k,p,yo)))},
   lanza(k,p,yo){const antes=C;if(no_(antes.est.maldito,antes,yo,k)||!puede(antes.est.maldito,antes,yo,p))return U.toast(`${NOMBRES[p]} ya no está libre`);
    U.apunta('maldito.echa',{c:k,a:p});const s=C.est.maldito,m=Object.values(s.M).filter(m=>m.k===k).pop();if(m&&m.rebote)return;
    U.hoja(m?`<h2>¡Maldición echada!</h2><p>Su móvil no le avisa: <b>díselo a la cara</b> y no te pierdas el espectáculo.</p><button class="bt rojo" data-a="cierra">Allá voy</button>`:`<h2>¡Llevaba escudo!</h2><p>${U.nom(p)} se libra y tú te quedas sin puntos. Esta vez no ha rebotado.</p><button class="bt" data-a="cierra">Qué rabia</button>`)},
   escudo(x,s,c,yo){if(s.escudo[yo]||c.pts[yo]<ESCUDO)return;U.pregunta('¿Comprar el escudo?',`Cuesta ${ESCUDO} puntos y dura hasta la Gala. Nadie sabrá que lo llevas.`,'Comprar',()=>{U.apunta('maldito.escudo',0);U.toast('Escudo puesto. Disimula')})},
   hecha(x,s,c){const m=s.M[x];if(!m||m.fin)return;U.pregunta('¿La ha cumplido entera?',`${U.nom(m.a)} gana ${puntos(GANA[m.n])}.`,'Sí, doy fe',()=>U.apunta('maldito.hecha',x))},
   lista(x){U.cierra();U.apunta('maldito.lista',x);U.toast('Ahora, que alguien dé fe')},
   niega(x,s,c,yo){const m=s.M[x];if(!m||m.fin)return;U.pregunta('¿Seguro que te niegas?',`${c.pts[yo]?`Pagas ${puntos(Math.min(c.pts[yo],PAGA[m.n]))}`:'No tienes puntos que pagar'} y hoy ya no podrás maldecir a nadie.`,'Me niego',()=>U.apunta('maldito.niega',x))},
   perdona(x,s){const m=s.M[x];if(!m||m.fin)return;U.pregunta(`¿Perdonar a ${U.nom(m.a)}?`,m.pag?'No recuperas lo que pagaste.':'Se libra sin pagar nada.','Perdonar',()=>U.apunta('maldito.perdona',x))},
   voy(){U.cierra();U.ve('maldito')},
  }});

 /* ---- pantalla ---- */
 const junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' y '+l[l.length-1];
 const puede=(s,c,yo,p)=>p!==yo&&c.gente.includes(p)&&!vivas(s,p).length&&hoy(s.recibidas,p)<RECIBE&&!s.par[yo+'/'+p];
 const no_=(s,c,yo,k)=>!!(c.fin||s.usadas[k]||s.cobarde[yo]||hoy(s.echadas,yo)>=ECHA||c.pts[yo]<CUESTA[nivel(k)]);
 const texto=m=>`<p class="ma-de">${m.rebote?`${U.nom(m.de)} llevaba escudo. ¡Te ha rebotado!`:`${U.nom(m.de)} te ha echado esto`}</p><p class="ma-grande">${CARTAS[m.k][0]}</p><p class="ma-hasta">${CARTAS[m.k][1]}</p>`;
 const grande=(m,n)=>`<section class="caja ma-yo"><h2>¡Te han maldecido!</h2><div class="ma-dib">${U.dib('maldicion')}</div>${texto(m)}${m.lista?'<p class="cuenta">Falta que alguien diga que te ha visto.</p>':`<button class="bt rojo" data-a="maldito.lista" data-x="${m.i}">Ya la he cumplido</button>`}<p class="nota">Si la cumples ganas ${GANA[m.n]}. Si te niegas pagas ${PAGA[m.n]}.</p>${m.lista?'':`<button class="min" data-a="maldito.niega" data-x="${m.i}">Me niego</button>`}${n>1?'<p class="nota">Y hay otra esperando detrás de esta.</p>':''}</section>`;
 /* al abrir la app o volver a ella, la maldición sale encima de todo. La base no tiene un aviso para esto: se hace al pintar la tarjeta y al volver */
 const vistas=new Set(),vista_=m=>{if(m)vistas.add(m.i)};
 function avisa(m){if(typeof document==='undefined'||m.lista||vistas.has(m.i))return;
  setTimeout(()=>{const h=document.getElementById('hoja');if(vistas.has(m.i)||h.open||document.hidden)return;const s=C&&C.est.maldito.M[m.i];if(!s||s.fin)return;vistas.add(m.i);U.hoja(`<div class="ma-yo ma-aviso"><h2>¡Te han maldecido!</h2><div class="ma-dib">${U.dib('maldicion')}</div>${texto(m)}<button class="bt rojo" data-a="maldito.voy">Acepto mi destino</button></div>`)},400)}
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden){vistas.clear();return}if(!V||!('yo'in V)||!C||C.fin||vista==='maldito')return;const m=vivas(C.est.maldito,V.yo)[0];if(m)avisa(m)});
})();
