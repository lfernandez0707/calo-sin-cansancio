/* El asesino: un círculo secreto. A cada persona le toca una víctima y un objeto; si la víctima lo coge de su mano, muere, y quien la mata
   hereda su víctima y su objeto. Una ronda por día. Cómo se hace un juego: docs/viaje.md
   Quién mata a quién, y quién ha muerto, es secreto hasta la Gala: por eso los puntos se pagan allí, y antes ninguna pantalla puede contar
   una muerte que no sea la propia (ni cuántos quedan, ni que la ronda ha acabado).
   Antes de la primera muerte, cada uno apuesta en secreto por quién ganará la ronda. */
(()=>{
 /* su número se guarda en los móviles: añadir solo por el final. Nada que no se tenga a mano en un bar, el hotel o la calle */
 const OBJETOS=['una servilleta','una cuchara','un tenedor','un tique de compra','unas llaves','un bolígrafo','un móvil','un pañuelo de papel','una botella de agua','un vaso','un trozo de pan','una moneda','un folleto','un guante','una bufanda','un gorro','unas gafas','un caramelo','una mochila o un bolso','un cargador','un abrigo','una hoja de árbol','una piedrecita','una carta de restaurante','un mapa','un paraguas','una bolsa vacía','un plato','un billete o una entrada','una cartera'];
 const MATA=5,ULTIMO=10,FANTASMA=6,ACIERTA=[5,3,1],MINIMO=3;
 const nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),cara=p=>typeof U==='undefined'?'':U.cara(p),B=p=>`<b>${nom(p)}</b>`,ID=/^[0-9a-f]{12}$/,persona=p=>Number.isInteger(p)&&Viaje.GENTE.includes(p),lista=l=>l.map(nom).join(', ').replace(/, ([^,]*)$/,' y $1');
 const hora=t=>{const d=new Date(t+36e5);return d.getUTCHours()+':'+String(d.getUTCMinutes()).padStart(2,'0')};/* Zaragoza en diciembre: UTC+1 */
 /* s.r: la ronda de hoy, {i,t,l:quienes juegan}. s.l: lo que ha pasado en ella, ya en orden de hora.
    Se recorre entero cada vez porque un «sigo en pie» deshace una muerte, y con ella lo heredado */
 function ronda(s,cod){if(!s.r)return null;const l=Viaje.mezcla([cod,'asesino',s.r.i].join('/'),s.r.l),o=Viaje.mezcla([cod,'objetos',s.r.i].join('/'),OBJETOS.length),mi={},muertes=[],niega={},cambio={},apuesta={},gana={};
  l.forEach((p,k)=>mi[p]={v:l[(k+1)%l.length],o:o[k]});s.l.forEach((e,k)=>{if(e.k==='niega')niega[e.p]=k});const vivo=p=>p in mi&&!muertes.some(m=>m.v===p);
  s.l.forEach((e,k)=>{const v=e.k==='mata'?e.x:e.p;
   if(e.k==='cambia'){if(vivo(e.p)&&!cambio[e.p]){cambio[e.p]=1;mi[e.p]={...mi[e.p],o:e.x}}return}
   /* las apuestas se cierran con la primera muerte; si se deshace, se abren otra vez */
   if(e.k==='gana'){if(!muertes.length&&!(e.p in gana))gana[e.p]=e.x;return}
   /* las antiguas, de fantasma: ya no se hacen, pero las hechas cuentan. Si «sigo en pie» deshace la muerte de quien apostó, aquí ya sale en pie y la apuesta no vale */
   if(e.k==='apuesta'){if(!vivo(e.p)&&!(e.p in apuesta))apuesta[e.p]=e.x;return}
   if(e.k==='niega'||!vivo(v)||k<niega[v])return;const p=l.find(p=>vivo(p)&&mi[p].v===v);if(p===undefined||p===v||e.k==='mata'&&p!==e.p)return;
   muertes.push({p,v,o:mi[p].o,t:e.t});mi[p]={...mi[v]}});
  const vivos=l.filter(vivo);return{i:s.r.i,l,mi,muertes,vivos,vivo,cambio,niega,apuesta,gana,fin:vivos.length===1}}
 const mato=(r,p)=>r.muertes.filter(m=>m.p===p).length;
 /* quién apuntó cada muerte que luego se negó con «sigo en pie»: [[persona, veces]] */
 const falsas=s=>{const n={},l=s.l,ya=new Set;l.forEach((e,k)=>{if(e.k!=='niega')return;for(let j=k-1;j>=0;j--){const z=l[j];if(!ya.has(j)&&(z.k==='mata'&&z.x===e.p||z.k==='muere'&&z.p===e.p)){ya.add(j);n[z.p]=(n[z.p]||0)+1;return}}});return Object.entries(n).map(([p,k])=>[+p,k])};
 /* el podio: {persona:puesto}. Primero, quien quede en pie; si quedan varios, quienes más hayan matado. Detrás, los demás vivos por muertes, y luego
    los caídos, del último al primero. Un empate que no sea en cabeza cuenta como el peor de sus puestos: si no, seis sin matar serían segundos */
 function podio(r){const x={};if(!r.muertes.length)return x;const nota=p=>r.vivo(p)?100+mato(r,p):r.muertes.findIndex(m=>m.v===p),max=Math.max(...r.l.map(nota));
  for(const p of r.l){const n=nota(p);x[p]=n===max?1:r.l.filter(q=>nota(q)>=n).length}return x}
 const abiertas=(r,p)=>!!r&&r.l.includes(p)&&!(p in r.gana)&&!r.muertes.length;
 const mete=(s,e,k,x)=>s.l.push({i:e.i,p:e.p,k,x,t:e.t}),deHoy=(s,e)=>s.r&&e.x[0]===s.r.i;
 /* un cartel de «Se busca», para apostar y para la víctima */
 const cartel=p=>`<span class="as-cartel"><i>Se busca</i>${cara(p)}<b>${nom(p)}</b></span>`,filas=l=>`<ul class="as-fila">${l.map(p=>`<li>${cara(p)}<b>${nom(p)}</b></li>`).join('')}</ul>`;
 Viaje.juego({id:'asesino',nombre:'El asesino',orden:1,OBJETOS,ronda,podio,falsas,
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
    pasa(s,e,c){if(!deHoy(s,e)||!ronda(s,c.cod).vivo(e.p))return;mete(s,e,'muere',0);c.noticia(e,'ha muerto en El asesino',{secreta:true})}},
   niega:{vale:x=>Array.isArray(x)&&x.length===1&&typeof x[0]==='string'&&ID.test(x[0]),
    pasa(s,e,c){if(!deHoy(s,e))return;const r=ronda(s,c.cod);if(!r.l.includes(e.p)||r.vivo(e.p))return;mete(s,e,'niega',0);c.noticia(e,'dice que sigue en pie en El asesino',{secreta:true})}},
   /* [ronda, objeto nuevo] */
   cambia:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<OBJETOS.length,pasa(s,e){if(deHoy(s,e))mete(s,e,'cambia',e.x[1])}},
   /* [ronda, por quién]: quién ganará hoy. Secreta y sin noticia. Una por ronda, nunca por uno mismo y antes de la primera muerte */
   gana:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&persona(x[1]),
    pasa(s,e,c){if(deHoy(s,e)&&e.x[1]!==e.p&&s.r.l.includes(e.x[1])&&abiertas(ronda(s,c.cod),e.p))mete(s,e,'gana',e.x[1])}},
   /* la apuesta antigua, la de los fantasmas. La pantalla ya no la ofrece, pero no se borra: cambiaría puntos ya dados. Si a esa hora la persona ya había caído o la ronda había acabado, no se guarda, y se puede apostar otra vez */
   apuesta:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&persona(x[1]),
    pasa(s,e,c){if(!deHoy(s,e))return;const r=ronda(s,c.cod);if(r.l.includes(e.p)&&!r.vivo(e.p)&&!(e.p in r.apuesta)&&r.vivo(e.x[1])&&!r.fin)mete(s,e,'apuesta',e.x[1])}}},
  /* premio: solo si queda uno en pie. Si quedan varios, `ganan` es quien más haya matado de ellos: encabeza el podio y vale para las apuestas, pero no lo cobra */
  cierra(s,c,d){const r=ronda(s,c.cod);s.dia[d]=null;if(r){const n=p=>mato(r,p),puesto=podio(r),paga=r.l.filter(n).map(p=>[p,c.suma(p,MATA*n(p),'El asesino')]),mal=falsas(s).map(([p,k])=>[p,c.suma(p,-k*Viaje.MIENTE,'Por mentir'),k]),ganan=r.l.filter(p=>puesto[p]===1);
   s.dia[d]={...r,paga,mal,ganan,puesto,premio:r.fin?ganan.map(p=>[p,c.suma(p,ULTIMO,'El último en pie')]):[],quiniela:r.l.filter(p=>p in r.gana).map(p=>{const a=r.gana[p],v=ACIERTA[puesto[a]-1]||0;return{p,a,n:v&&c.suma(p,v,'Buen ojo en El asesino')}}),fantasmas:r.l.filter(p=>p in r.apuesta).map(p=>{const bien=ganan.includes(r.apuesta[p]);return{p,a:r.apuesta[p],bien,n:bien?c.suma(p,FANTASMA,'Fantasma con buen ojo'):0}})}}s.r=null;s.l=[]},
  escenas(s,c,d){const r=s.dia[d];if(!r)return[];const l=[],pend=r.fin?'':`<p>Quedó pendiente:</p><ul class="as-pend">${r.vivos.map(p=>`<li>${B(p)} → ${B(r.mi[p].v)}, ${OBJETOS[r.mi[p].o]}</li>`).join('')}</ul>`;
   l.push({t:'Los crímenes del día',html:(r.muertes.map(m=>`<p>${hora(m.t)} · ${B(m.p)} mató a ${B(m.v)} con ${OBJETOS[m.o]}.</p>`).join('')||'<p>Ni una sola muerte. Qué familia tan formal.</p>')+r.mal.map(([p,,k])=>`<p>${B(p)} apuntó ${k===1?'una muerte que no fue':k+' muertes que no fueron'}: −${k*Viaje.MIENTE}.</p>`).join(''),pts:Object.entries([...r.paga,...r.mal].reduce((o,[p,n])=>(o[p]=(o[p]||0)+n,o),{})).filter(x=>x[1]).map(([p,n])=>[+p,n])});
   /* el podio, con la cara de quien apostó por cada uno debajo de su escalón */
   if(r.ganan.length){const pts={};for(const[p,n]of[...r.premio,...[...r.quiniela,...r.fantasmas].map(z=>[z.p,z.n])])if(n)pts[p]=(pts[p]||0)+n;
    const escalon=k=>{const l=r.l.filter(p=>r.puesto[p]===k),ap=r.quiniela.filter(z=>l.includes(z.a));return`<div class="as-e${k}">${l.map(p=>`<span>${cara(p)}<b>${nom(p)}</b></span>`).join('')}<div class="as-paso"><i>${k}</i>${ap.length?`<small>+${ACIERTA[k-1]} para</small><span class="as-ap">${ap.map(z=>cara(z.p)).join('')}</span><small>${lista(ap.map(z=>z.p))}</small>`:''}</div></div>`};
    l.push({t:r.fin?'Último en pie':r.ganan.length>1?'Los asesinos del día':'El asesino del día',pts:Object.entries(pts).map(([p,n])=>[+p,n]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]),
     html:`<div class="as-podio">${[2,1,3].map(escalon).join('')}</div>${r.quiniela.length&&!r.quiniela.some(z=>z.n)?'<p>Nadie acertó su apuesta. Menudo ojo.</p>':''}${r.fantasmas.filter(z=>z.bien).map(z=>`<p>Y ${B(z.p)} acertó desde el más allá.</p>`).join('')}${pend}`})}
   else l.push({t:'Les faltó tiempo',html:pend,pts:[]});return l},
  tarjeta(s,c,yo){const t='El asesino',r=ronda(s,c.cod);if(c.fin)return{t,x:'Ya puedes coger lo que te den',toca:false};if(!r)return c.gente.length<MINIMO?{t,x:`Hacéis falta ${MINIMO} para empezar`,toca:false}:{t,x:'Falta empezar la ronda de hoy',toca:true};
   if(!r.l.includes(yo))return{t,x:'Entras en la ronda de mañana',toca:false};
   if(abiertas(r,yo))return{t,x:'¿Quién ganará hoy? Apuesta',toca:true};
   /* igual para todos: se ve de reojo */
   return{t,x:'No cojas nada de nadie',toca:false}},
  pantalla(s,c,yo){const r=ronda(s,c.cod),caja=x=>`<section class="caja"><h2>El asesino</h2>${x}</section>`,
    reglas=U.reglas('asesino',{pasos:['Mira en secreto <b>tu víctima</b> y <b>tu objeto</b>.','Dáselo <b>de mano a mano</b>. Si lo coge, muere.','Heredas su víctima y su objeto. ¡A por la siguiente!'],puntos:[['+'+MATA,'por cada muerte'],['+'+ULTIMO,'si eres el único en pie'],...ACIERTA.map((v,k)=>['+'+v,`si tu apuesta acaba ${k+1}.ª`])],ojo:['Los puntos se cobran en la Gala. Hasta entonces, la app no dice quién ha muerto.',`Si a la Gala llegan varios en pie, nadie se lleva los ${ULTIMO}.`,'Dejarlo en la mesa no vale.','Si apuntas una muerte que no es verdad, pierdes 1 punto en la Gala.','Nunca a quien conduce.']});
   if(c.fin)return caja('<p>El viaje ha terminado. Ya puedes coger lo que te den.</p>');
   if(!r){const faltan=c.GENTE.filter(p=>!c.gente.includes(p));return caja('<p class="gran">Alguien va a por ti. Y tú, a por alguien.</p>'+(c.gente.length<MINIMO?`<p class="gran">Hacéis falta ${MINIMO} para empezar.</p>`:`${filas(c.gente)}${faltan.length?`<p class="nota">Aún no ${faltan.length===1?'ha':'han'} entrado: ${lista(faltan)}. Quien llegue después espera a mañana.</p>`:''}<button class="bt rojo" data-a="asesino.empieza">Empezar la ronda</button>`)+reglas)}
   const pie=`<section class="caja"><h2>Juegan hoy</h2>${filas([...r.l].sort((a,b)=>a-b))}<p class="nota">Quién ha caído se sabrá en la Gala.</p></section>`,meHan='<button class="bt" data-a="asesino.muere">Me han matado</button>',
    m=r.mi[yo],n=mato(r,yo),llevas=n===1?'1 muerte':n+' muertes',por=yo in r.gana?`<p class="as-mia">${U.cara(r.gana[yo])}<span>Has apostado por <b>${U.nom(r.gana[yo])}</b></span></p>`:'';
   if(!r.l.includes(yo))return caja('<p class="gran">Has llegado con la ronda empezada. Entras mañana.</p>')+pie;
   /* primero la apuesta: antes de ver a quién te toca, para que nadie juegue con ventaja */
   if(abiertas(r,yo)){const l=r.l.filter(p=>p!==yo).sort((a,b)=>a-b),ya=Object.keys(r.gana).length;return`<section class="caja as-ap1"><h2>¿Quién ganará hoy?</h2><div class="as-premios">${ACIERTA.map((v,k)=>`<span><i>${k+1}.º</i><b>+${v}</b></span>`).join('')}</div><p>Toca una cara. Cobras según cómo acabe.</p>
     <div class="as-carteles">${l.map(p=>`<button data-a="asesino.elige" data-x="${p}">${cartel(p)}</button>`).join('')}</div><p class="nota">Después verás a tu víctima. ${ya?`Ya ${ya===1?'ha apostado 1':`han apostado ${ya}`} de ${r.l.length}. `:''}Se cierra con la primera muerte.</p><button class="min" data-a="asesino.muere">Me han matado</button>${reglas}</section>${pie}`}
   if(!r.vivo(yo))return caja(`<p class="gran">Has muerto.</p><p>No se lo digas a nadie: se sabrá en la Gala.</p>${por}<button class="min" data-a="asesino.niega">No es verdad, sigo en pie</button>${reglas}`)+pie;
   if(r.fin)return caja(`<p class="gran">Has ganado la ronda.</p><p>Llevas ${llevas}. Cobras en la Gala.</p>${por}`)+pie;
   return caja(U.tapa(['ases',m.v,m.o].join('-'),`<div class="as-victima">${cartel(m.v)}<p>Tu arma<b>${OBJETOS[m.o]}</b></p></div><button class="bt rojo" data-a="asesino.mata">¡Lo ha cogido!</button>${r.cambio[yo]?'':'<button class="min" data-a="asesino.cambia">No hay manera: otro objeto</button>'}${n?`<p class="nota">Llevas ${llevas}.</p>`:''}${por}`,'Ver mi víctima')+meHan+reglas)+pie},
  haz:{
   empieza(x,s,c){U.pregunta('¿Empezamos?',`Juegan ${lista(c.gente)}. Solo hay una ronda al día.`,'Empezar',()=>U.apunta('asesino.empieza',c.gente))},
   mata(x,s,c,yo){const r=ronda(s,c.cod),m=r&&r.mi[yo];if(m)U.pregunta(`¿${U.nom(m.v)} lo ha cogido?`,'De tu mano a la suya. Le saldrá en su móvil que ha muerto. Pídele que guarde el secreto.','¡Sí!',()=>{U.apunta('asesino.mata',[s.r.i,m.v]);U.toast('Apuntado. Disimula')})},
   muere(x,s,c,yo){if(s.r)U.pregunta('¿Te han matado?','Nadie más lo verá hasta la Gala. Guarda el secreto.','Sí, he caído',()=>U.apunta('asesino.muere',[s.r.i]))},
   niega(x,s,c,yo){if(s.r)U.pregunta('¿Sigues en pie?','Se borran tu muerte y lo que haya venido detrás.','Sigo en pie',()=>U.apunta('asesino.niega',[s.r.i]))},
   elige(x,s,c,yo){const p=+x;U.hoja(`<h2>¿Todo a ${U.nom(p)}?</h2><div class="as-uno">${cartel(p)}</div><p>Es secreto hasta la Gala y no se puede cambiar.</p><button class="bt rojo" data-a="asesino.apuesta" data-x="${p}">¡Apuesto!</button><button class="min" data-a="cierra">Mejor otra persona</button>`)},
   apuesta(x,s,c,yo){U.cierra();const r=ronda(s,c.cod);if(!abiertas(r,yo))return U.toast('Las apuestas ya están cerradas');U.apunta('asesino.gana',[r.i,+x]);if(U.efecto)U.efecto('as-sello','<b>¡Apostado!</b>',1300)},
   cambia(x,s,c,yo){const r=ronda(s,c.cod);if(!r||!r.mi[yo])return;const usados=Object.values(r.mi).map(m=>m.o),o=Viaje.mezcla([c.cod,'otro',s.r.i,yo].join('/'),OBJETOS.length).find(k=>!usados.includes(k));
    U.pregunta('¿Otro objeto?','Sigues con la misma víctima. Solo puedes cambiarlo una vez en cada ronda.','Cambiar',()=>U.apunta('asesino.cambia',[s.r.i,o]))}}});
})();
