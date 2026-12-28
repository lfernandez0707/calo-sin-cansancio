/* El asesino: un círculo secreto. A cada persona le toca una víctima y un objeto; si la víctima lo coge de su mano, muere, y quien la mata
   hereda su víctima y su objeto. Una ronda por día. Cómo se hace un juego: docs/viaje.md
   Quién mata a quién es secreto hasta la Gala: por eso los puntos se pagan allí, y antes solo se ve quién sigue en pie.
   Quien muere apuesta, también en secreto, por quién se llevará el premio de la ronda. */
(()=>{
 /* su número se guarda en los móviles: añadir solo por el final. Nada que no se tenga a mano en un bar, el hotel o la calle */
 const OBJETOS=['una servilleta','una cuchara','un tenedor','un tique de compra','unas llaves','un bolígrafo','un móvil','un pañuelo de papel','una botella de agua','un vaso','un trozo de pan','una moneda','un folleto','un guante','una bufanda','un gorro','unas gafas','un caramelo','una mochila o un bolso','un cargador','un abrigo','una hoja de árbol','una piedrecita','una carta de restaurante','un mapa','un paraguas','una bolsa vacía','un plato','un billete o una entrada','una cartera'];
 const MATA=10,ULTIMO=15,FANTASMA=6,MINIMO=3;
 const nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),B=p=>`<b>${nom(p)}</b>`,ID=/^[0-9a-f]{12}$/,persona=p=>Number.isInteger(p)&&Viaje.GENTE.includes(p),lista=l=>l.map(nom).join(', ').replace(/, ([^,]*)$/,' y $1');
 const hora=t=>{const d=new Date(t+36e5);return d.getUTCHours()+':'+String(d.getUTCMinutes()).padStart(2,'0')};/* Zaragoza en diciembre: UTC+1 */
 /* s.r: la ronda de hoy, {i,t,l:quienes juegan}. s.l: lo que ha pasado en ella, ya en orden de hora.
    Se recorre entero cada vez porque un «sigo en pie» deshace una muerte, y con ella lo heredado */
 function ronda(s,cod){if(!s.r)return null;const l=Viaje.mezcla([cod,'asesino',s.r.i].join('/'),s.r.l),o=Viaje.mezcla([cod,'objetos',s.r.i].join('/'),OBJETOS.length),mi={},muertes=[],niega={},cambio={},apuesta={};
  l.forEach((p,k)=>mi[p]={v:l[(k+1)%l.length],o:o[k]});s.l.forEach((e,k)=>{if(e.k==='niega')niega[e.p]=k});const vivo=p=>p in mi&&!muertes.some(m=>m.v===p);
  s.l.forEach((e,k)=>{const v=e.k==='mata'?e.x:e.p;
   if(e.k==='cambia'){if(vivo(e.p)&&!cambio[e.p]){cambio[e.p]=1;mi[e.p]={...mi[e.p],o:e.x}}return}
   /* si «sigo en pie» deshace la muerte de quien apostó, aquí ya sale en pie y la apuesta no vale */
   if(e.k==='apuesta'){if(!vivo(e.p)&&!(e.p in apuesta))apuesta[e.p]=e.x;return}
   if(e.k==='niega'||!vivo(v)||k<niega[v])return;const p=l.find(p=>vivo(p)&&mi[p].v===v);if(p===undefined||p===v||e.k==='mata'&&p!==e.p)return;
   muertes.push({p,v,o:mi[p].o,t:e.t});mi[p]={...mi[v]}});
  const vivos=l.filter(vivo);return{i:s.r.i,l,mi,muertes,vivos,vivo,cambio,niega,apuesta,fin:vivos.length===1}}
 const mete=(s,e,k,x)=>s.l.push({i:e.i,p:e.p,k,x,t:e.t}),deHoy=(s,e)=>s.r&&e.x[0]===s.r.i;
 Viaje.juego({id:'asesino',nombre:'El asesino',orden:1,OBJETOS,ronda,
  nuevo:()=>({r:null,l:[],dia:[]}),
  tipos:{
   /* quienes juegan van en el apunte: así el círculo no cambia si entra alguien después */
   empieza:{vale:x=>Array.isArray(x)&&x.length>=MINIMO&&x.length<=Viaje.GENTE.length&&x.every(persona)&&new Set(x).size===x.length,
    pasa(s,e,c){if(s.r)return;s.r={i:e.i,t:e.t,l:[...e.x].sort((a,b)=>a-b)};c.noticia(e,`ha empezado la ronda de El asesino: juegan ${lista(s.r.l)}. No cojas nada de nadie`)}},
   /* [ronda, víctima]. Lo apunta quien mata. Secreto */
   mata:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&persona(x[1]),
    pasa(s,e,c){if(!deHoy(s,e))return;const n=ronda(s,c.cod).muertes.length;mete(s,e,'mata',e.x[1]);const m=ronda(s,c.cod).muertes;if(m.length>n)c.noticia(e,`mató a ${B(e.x[1])} con ${OBJETOS[m[n].o]}`,{secreta:true});else s.l.pop()}},
   /* lo apunta quien muere. No dice quién ha sido, pero basta: solo una persona podía matarle */
   muere:{vale:x=>Array.isArray(x)&&x.length===1&&typeof x[0]==='string'&&ID.test(x[0]),
    pasa(s,e,c){if(!deHoy(s,e)||!ronda(s,c.cod).vivo(e.p))return;mete(s,e,'muere',0);c.noticia(e,'ha muerto en El asesino. Se llevará el secreto hasta la Gala')}},
   niega:{vale:x=>Array.isArray(x)&&x.length===1&&typeof x[0]==='string'&&ID.test(x[0]),
    pasa(s,e,c){if(!deHoy(s,e))return;const r=ronda(s,c.cod);if(!r.l.includes(e.p)||r.vivo(e.p))return;mete(s,e,'niega',0);c.noticia(e,'dice que sigue en pie en El asesino')}},
   /* [ronda, objeto nuevo] */
   cambia:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<OBJETOS.length,pasa(s,e){if(deHoy(s,e))mete(s,e,'cambia',e.x[1])}},
   /* [ronda, por quién]. Secreta y sin noticia. Si a esa hora la persona ya había caído o la ronda había acabado, no se guarda, y se puede apostar otra vez */
   apuesta:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&persona(x[1]),
    pasa(s,e,c){if(!deHoy(s,e))return;const r=ronda(s,c.cod);if(r.l.includes(e.p)&&!r.vivo(e.p)&&!(e.p in r.apuesta)&&r.vivo(e.x[1])&&!r.fin)mete(s,e,'apuesta',e.x[1])}}},
  /* premio: el último en pie; si quedan varios, quien más haya matado de ellos (los empatados cobran todos) */
  cierra(s,c,d){const r=ronda(s,c.cod);s.dia[d]=null;if(r){const n=p=>r.muertes.filter(m=>m.p===p).length,paga=r.l.filter(n).map(p=>[p,c.suma(p,MATA*n(p),'El asesino')]),max=Math.max(...r.vivos.map(n)),gana=max>0?r.vivos.filter(p=>n(p)===max):[];
   s.dia[d]={...r,paga,gana,premio:gana.map(p=>[p,c.suma(p,ULTIMO,r.fin?'El último en pie':'El asesino del día')]),fantasmas:r.l.filter(p=>p in r.apuesta).map(p=>{const bien=gana.includes(r.apuesta[p]);return{p,a:r.apuesta[p],bien,n:bien?c.suma(p,FANTASMA,'Fantasma con buen ojo'):0}})}}s.r=null;s.l=[]},
  escenas(s,c,d){const r=s.dia[d];if(!r)return[];const l=[];
   l.push({t:'Los crímenes del día',html:r.muertes.map(m=>`<p>${hora(m.t)} · ${B(m.p)} mató a ${B(m.v)} con ${OBJETOS[m.o]}.</p>`).join('')||'<p>Ni una sola muerte. Qué familia tan formal.</p>',pts:r.paga});
   /* como mucho, una línea por persona: quien sigue en pie iba a por alguien; quien cayó, apostó */
   l.push({t:!r.gana.length?'Les faltó tiempo':r.fin?'Último en pie':r.gana.length>1?'Los asesinos del día':'El asesino del día',pts:[...r.premio,...r.fantasmas.filter(z=>z.n).map(z=>[z.p,z.n])],
    html:(r.gana.length?`<p class="gran">${lista(r.gana)}</p>`:'')+(r.fantasmas.length?'<p>Desde el más allá:</p>':'')+r.fantasmas.map(z=>`<p>${B(z.p)} apostó por ${B(z.a)}${z.bien?' y acertó':''}.</p>`).join('')+(r.fin?'':`<p>Y esto quedó pendiente:</p>${r.vivos.map(p=>`<p>${B(p)} → ${B(r.mi[p].v)}, ${OBJETOS[r.mi[p].o]}</p>`).join('')}`)});return l},
  tarjeta(s,c,yo){const t='El asesino',r=ronda(s,c.cod);if(c.fin)return{t,x:'Ya puedes coger lo que te den',toca:false};if(!r)return c.gente.length<MINIMO?{t,x:`Hacéis falta ${MINIMO} para empezar`,toca:false}:{t,x:'Falta empezar la ronda de hoy',toca:true};
   if(!r.l.includes(yo))return{t,x:'Entras en la ronda de mañana',toca:false};if(r.fin)return{t,x:`Solo queda en pie ${U.nom(r.vivos[0])}`,toca:false};
   if(!r.vivo(yo)&&!(yo in r.apuesta))return{t,x:'Has muerto, pero aún puedes apostar',toca:true};
   return{t,x:r.vivo(yo)?`Quedan ${r.vivos.length} en pie. No cojas nada`:`Has muerto. Quedan ${r.vivos.length} en pie`,toca:false}},
  pantalla(s,c,yo){const r=ronda(s,c.cod),reglas=U.reglas('asesino',{pasos:['Mira en secreto <b>tu víctima</b> y <b>tu objeto</b>.','Dáselo <b>de mano a mano</b>. Si lo coge, muere.','Heredas su víctima y su objeto. ¡A por la siguiente!'],puntos:[['+'+MATA,'por cada muerte'],['+'+ULTIMO,'para quien quede en pie']],ojo:['Los puntos se cobran en la Gala.','Dejarlo en la mesa no vale.','Nunca a quien conduce.']}),caja=x=>`<section class="caja"><h2>El asesino</h2>${x}</section>`;
   if(c.fin)return caja('<p>El viaje ha terminado. Ya puedes coger lo que te den.</p>');
   if(!r){const faltan=c.GENTE.filter(p=>!c.gente.includes(p));return caja((c.gente.length<MINIMO?`<p class="gran">Hacéis falta ${MINIMO} para empezar.</p>`:`<p class="gran">Hoy jugáis ${c.gente.length}</p>${faltan.length?`<p>Aún no ${faltan.length===1?'ha':'han'} entrado: ${lista(faltan)}. Quien llegue después espera a mañana.</p>`:''}<button class="bt rojo" data-a="asesino.empieza">Empezar la ronda de hoy</button>`)+reglas)}
   const m=r.mi[yo],mias=r.muertes.filter(x=>x.p===yo).length;let x='';
   if(!r.l.includes(yo))x='<p class="gran">Has llegado con la ronda empezada. Entras mañana.</p>';
   else if(!r.vivo(yo))x='<p class="gran">Has muerto.</p><p>No digas quién ha sido. Mañana, otra ronda.</p>'+(yo in r.apuesta?U.tapa('fantasma',`<p>Has apostado por</p><p class="gran">${U.nom(r.apuesta[yo])}</p><p>Si se lleva el premio, ganas ${FANTASMA} en la Gala.</p>`,'Ver mi apuesta'):r.fin?'':`<p>Pero los fantasmas apuestan: ¿quién se llevará el premio? Si aciertas, +${FANTASMA} en la Gala.</p><button class="bt rojo" data-a="asesino.apuesta">Apostar</button>`)+'<button class="min" data-a="asesino.niega">No es verdad, sigo en pie</button>';
   else if(r.fin)x=`<p class="gran">Has ganado la ronda.</p><p>Llevas ${mias===1?'1 muerte':mias+' muertes'}. Cobras en la Gala.</p>`;
   else x=U.tapa(['ases',m.v,m.o].join('-'),`<p>Tu víctima es</p><p class="gran">${U.nom(m.v)}</p><p>Tu arma es</p><p class="gran">${OBJETOS[m.o]}</p><p class="nota">Llevas ${mias===1?'1 muerte':mias+' muertes'}.</p><button class="bt rojo" data-a="asesino.mata">¡Lo ha cogido!</button>${r.cambio[yo]?'':'<button class="min" data-a="asesino.cambia">No hay manera: otro objeto</button>'}`,'Ver mi víctima')+'<button class="bt" data-a="asesino.muere">Me han matado</button>';
   return caja(x+reglas)+
    `<section class="caja"><h2>${r.fin?'Ronda terminada':`Quedan ${r.vivos.length} en pie`}</h2><ul class="noti">${[...r.l].sort((a,b)=>r.vivo(b)-r.vivo(a)||a-b).map(p=>`<li class="${r.vivo(p)?'':'fuera'}">${U.cara(p)}<p><b>${U.nom(p)}</b></p><small>${r.vivo(p)?'En pie':'Fuera'}</small></li>`).join('')}</ul></section>`},
  haz:{
   empieza(x,s,c){U.pregunta('¿Empezamos?',`Juegan ${lista(c.gente)}. Solo hay una ronda al día.`,'Empezar',()=>U.apunta('asesino.empieza',c.gente))},
   mata(x,s,c,yo){const r=ronda(s,c.cod),m=r&&r.mi[yo];if(m)U.pregunta(`¿${U.nom(m.v)} lo ha cogido?`,'De tu mano a la suya. Pídele que guarde el secreto.','¡Sí!',()=>{U.apunta('asesino.mata',[s.r.i,m.v]);U.toast('Apuntado. Disimula')})},
   muere(x,s,c,yo){if(s.r)U.pregunta('¿Te han matado?','Los demás verán que has muerto, pero no quién ha sido.','Sí, he caído',()=>U.apunta('asesino.muere',[s.r.i]))},
   niega(x,s,c,yo){if(s.r)U.pregunta('¿Sigues en pie?','Se borran tu muerte, tu apuesta y lo que haya venido detrás.','Sigo en pie',()=>U.apunta('asesino.niega',[s.r.i]))},
   apuesta(x,s,c,yo){const r=ronda(s,c.cod);if(r&&!r.fin)U.elige('¿Quién se llevará el premio?','Es secreto y no se puede cambiar.',r.vivos.slice().sort((a,b)=>a-b),p=>{U.apunta('asesino.apuesta',[r.i,p]);U.toast('Apostado. Ni una palabra')})},
   cambia(x,s,c,yo){const r=ronda(s,c.cod);if(!r||!r.mi[yo])return;const usados=Object.values(r.mi).map(m=>m.o),o=Viaje.mezcla([c.cod,'otro',s.r.i,yo].join('/'),OBJETOS.length).find(k=>!usados.includes(k));
    U.pregunta('¿Otro objeto?','Sigues con la misma víctima. Solo puedes cambiarlo una vez en cada ronda.','Cambiar',()=>U.apunta('asesino.cambia',[s.r.i,o]))}}});
})();
