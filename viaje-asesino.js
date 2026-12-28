/* El asesino: un círculo secreto. A cada persona le toca una víctima y un objeto; si la víctima lo coge de su mano, muere, y quien la mata
   hereda su víctima y su objeto. Una ronda por día. Cómo se hace un juego: docs/viaje.md
   Quién mata a quién, y quién ha muerto, no se publica nunca, tampoco en la Gala ni en el Diario: solo lo saben la víctima y quien la mata.
   Los puntos se pagan en la Gala, y antes ninguna pantalla puede contar una muerte que no sea la propia (ni cuántos quedan, ni que la ronda ha acabado).
   Antes de la primera muerte, cada uno apuesta en secreto por quién ganará la ronda. */
(()=>{
 /* siempre 30, y su número se guarda en los móviles: no mover ninguno. Todos de dificultad media: cosas de uso personal que se llevan encima, están en el hotel o se compran al lado,
    y que otra persona solo coge si le das un motivo. Nada de comida ni de lo que se coge sin pensar (monedas, tiques, cubiertos, vasos) ni cosas raras. Cambiada el 28, pedido por la familia */
 const OBJETOS=['una libreta','un guante','una bufanda','un gorro','unas gafas de sol','un cargador','una camiseta','una baraja de cartas','un mapa','un paraguas','una mochila o un bolso','la tarjeta de la habitación','un bolígrafo','una cartera o un monedero','un libro o una revista','un reloj','una pulsera o un collar','un neceser','una postal','un imán de recuerdo','unos auriculares','una batería externa','una chaqueta','un bote de crema','una bolsa de tela','unas gafas o su funda','un adorno de Navidad','una goma del pelo','un pintalabios o un cacao','unas llaves'];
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
 /* la ronda del 28 empezada antes de las 12:30 se reinicia, pedido por la familia: mismas personas, otro número de ronda y, con él, otro círculo y otros objetos. Lo apuntado
    en la de antes (muertes y apuestas) lleva el número viejo y ya no cuenta. A nadie le vuelve a tocar la víctima que tenía */
 const REINICIA=[Date.UTC(2026,11,28,4),Date.UTC(2026,11,28,11,30)],otraVez=(i,l,cod)=>{const de=i=>ronda({r:{i,l},l:[]},cod).mi,a=de(i);let n;for(let k=0;k<200;k++){const z=Viaje.semilla([cod,'reinicia',i,k].join('/'));n=Array.from({length:12},()=>Math.floor(z()*16).toString(16)).join('');const b=de(n);if(l.every(p=>b[p].v!==a[p].v))break}return n};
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
 /* el crimen, en dibujos: el objeto de verdad acaba con la víctima. Lo ven ella y quien la mata, cada cual en su móvil, sin sonido para que nadie lo note.
    Un dibujo y una forma de morir por objeto, en el orden de OBJETOS: cae encima, sale disparado o se enrosca */
 const ARMAS=['📓c','🧤e','🧣e','🧢e','🕶️d','🔌e','👕e','🃏d','🗺️e','☂️d','🎒c','💳d','🖊️d','👛c','📖c','⌚d','📿e','👝c','✉️d','🧲d','🎧e','🔋c','🧥e','🧴c','🛍️c','👓d','🎄c','🎀e','💄d','🔑d'],MODO={c:['cae','¡PUM!'],d:['vuela','¡ZAS!'],e:['ata','¡CRAC!']};
 function crimen(v,o,fin){const a=ARMAS[o]||'🎁c',[modo,ruido]=MODO[a.slice(-1)],d=document.createElement('div');let ya=false;const acaba=()=>{if(ya)return;ya=true;d.remove();fin()};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fin();
  d.className='as-crimen as-'+modo;d.setAttribute('aria-hidden','true');d.innerHTML=`<i class="as-foco"></i><div class="as-pobre">${cara(v)}<u>✕</u><u>✕</u></div><span class="as-arma">${a.slice(0,-1)}</span><b class="as-ruido">${ruido}</b><span class="as-alma">👻</span><p class="as-rotulo"><b>¡Fiambre!</b><small>${nom(v)}, con ${OBJETOS[o]}</small></p>`;
  document.body.append(d);d.onclick=acaba;setTimeout(()=>{if(!ya&&navigator.vibrate)navigator.vibrate([90,60,200])},1350);setTimeout(acaba,4200)}
 Viaje.juego({id:'asesino',nombre:'El asesino',orden:1,OBJETOS,ronda,podio,falsas,crimen,ARMAS,
  nuevo:()=>({r:null,l:[],dia:[]}),
  tipos:{
   /* quienes juegan van en el apunte: así el círculo no cambia si entra alguien después */
   empieza:{vale:x=>Array.isArray(x)&&x.length>=MINIMO&&x.length<=Viaje.GENTE.length&&x.every(persona)&&new Set(x).size===x.length,
    pasa(s,e,c){if(s.r)return;const l=[...e.x].sort((a,b)=>a-b),re=e.t>=REINICIA[0]&&e.t<REINICIA[1];s.r={i:re?otraVez(e.i,l,c.cod):e.i,t:e.t,l};c.noticia(e,`ha empezado la ronda de El asesino${re?', y se ha reiniciado con otras víctimas y otros objetos':''}: juegan ${lista(l)}. No cojas nada de nadie`)}},
   /* [ronda, víctima]. Lo apunta quien mata. Secreto */
   mata:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&persona(x[1]),
    pasa(s,e,c){if(!deHoy(s,e))return;const n=ronda(s,c.cod).muertes.length;mete(s,e,'mata',e.x[1]);if(ronda(s,c.cod).muertes.length<=n)s.l.pop()}},
   /* lo apunta quien muere. No dice quién ha sido, pero basta: solo una persona podía matarle */
   muere:{vale:x=>Array.isArray(x)&&x.length===1&&typeof x[0]==='string'&&ID.test(x[0]),
    pasa(s,e,c){if(!deHoy(s,e)||!ronda(s,c.cod).vivo(e.p))return;mete(s,e,'muere',0)}},
   niega:{vale:x=>Array.isArray(x)&&x.length===1&&typeof x[0]==='string'&&ID.test(x[0]),
    pasa(s,e,c){if(!deHoy(s,e))return;const r=ronda(s,c.cod);if(!r.l.includes(e.p)||r.vivo(e.p))return;mete(s,e,'niega',0)}},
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
  /* una sola escena, y sin muertes: quién gana y quién acertó su apuesta */
  escenas(s,c,d){const r=s.dia[d];if(!r)return[];const pts={};for(const[p,n]of[...r.premio,...[...r.quiniela,...r.fantasmas].map(z=>[z.p,z.n])])if(n)pts[p]=(pts[p]||0)+n;
   const ojo=[...r.quiniela.filter(z=>z.n),...r.fantasmas.filter(z=>z.bien)].map(z=>z.p);
   return[{t:'El asesino',pts:Object.entries(pts).map(([p,n])=>[+p,n]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]),
    html:r.ganan.length?`<div class="as-gana">${r.ganan.map(p=>`<span>${cara(p)}<b>${nom(p)}</b></span>`).join('')}</div><p>${r.ganan.length>1?'Ganan':'Gana'} la ronda de hoy. Cómo ha sido, no se cuenta.</p>${ojo.length?`<p>${lista(ojo)} ${ojo.length>1?'acertaron su apuesta':'acertó su apuesta'}.</p>`:''}`:'<p>Hoy no gana nadie. Lo que haya pasado, no se cuenta.</p>'}]},
  tarjeta(s,c,yo){const t='El asesino',r=ronda(s,c.cod);if(c.fin)return{t,x:'Ya puedes coger lo que te den',toca:false};if(!r)return c.gente.length<MINIMO?{t,x:`Hacéis falta ${MINIMO} para empezar`,toca:false}:{t,x:'Falta empezar la ronda de hoy',toca:true};
   if(!r.l.includes(yo))return{t,x:'Entras en la ronda de mañana',toca:false};
   if(abiertas(r,yo))return{t,x:'¿Quién ganará hoy? Apuesta',toca:true};
   /* igual para todos: se ve de reojo */
   return{t,x:'No cojas nada de nadie',toca:false}},
  pantalla(s,c,yo){const r=ronda(s,c.cod),caja=x=>`<section class="caja"><h2>El asesino</h2>${x}</section>`,
    reglas=U.reglas('asesino',{pasos:['Mira en secreto <b>tu víctima</b> y <b>tu objeto</b>.','Dáselo <b>de mano a mano</b>. Si lo coge, muere.','Heredas su víctima y su objeto. ¡A por la siguiente!'],puntos:[['+'+MATA,'por cada muerte'],['+'+ULTIMO,'si eres el único en pie'],...ACIERTA.map((v,k)=>['+'+v,`si tu apuesta acaba ${k+1}.ª`])],ojo:['Los puntos se cobran en la Gala. La app no dice nunca quién ha muerto ni quién ha sido.',`Si a la Gala llegan varios en pie, nadie se lleva los ${ULTIMO}.`,'Dejarlo en la mesa no vale.','Si apuntas una muerte que no es verdad, pierdes 1 punto en la Gala.','Nunca a quien conduce.']});
   if(c.fin)return caja('<p>El viaje ha terminado. Ya puedes coger lo que te den.</p>');
   if(!r){const faltan=c.GENTE.filter(p=>!c.gente.includes(p));return caja('<p class="gran">Alguien va a por ti. Y tú, a por alguien.</p>'+(c.gente.length<MINIMO?`<p class="gran">Hacéis falta ${MINIMO} para empezar.</p>`:`${filas(c.gente)}${faltan.length?`<p class="nota">Aún no ${faltan.length===1?'ha':'han'} entrado: ${lista(faltan)}. Quien llegue después espera a mañana.</p>`:''}<button class="bt rojo" data-a="asesino.empieza">Empezar la ronda</button>`)+reglas)}
   const pie=`<section class="caja"><h2>Juegan hoy</h2>${filas([...r.l].sort((a,b)=>a-b))}<p class="nota">Quién ha caído, y quién ha sido, no se publica nunca.</p></section>`,meHan='<button class="bt" data-a="asesino.muere">Me han matado</button>',
    m=r.mi[yo],n=mato(r,yo),llevas=n===1?'1 muerte':n+' muertes',por=yo in r.gana?`<p class="as-mia">${U.cara(r.gana[yo])}<span>Has apostado por <b>${U.nom(r.gana[yo])}</b></span></p>`:'';
   if(!r.l.includes(yo))return caja('<p class="gran">Has llegado con la ronda empezada. Entras mañana.</p>')+pie;
   /* primero la apuesta: antes de ver a quién te toca, para que nadie juegue con ventaja */
   if(abiertas(r,yo)){const l=r.l.filter(p=>p!==yo).sort((a,b)=>a-b),ya=Object.keys(r.gana).length;return`<section class="caja as-ap1"><h2>¿Quién ganará hoy?</h2><div class="as-premios">${ACIERTA.map((v,k)=>`<span><i>${k+1}.º</i><b>+${v}</b></span>`).join('')}</div><p>Toca una cara. Cobras según cómo acabe.</p>
     <div class="as-carteles">${l.map(p=>`<button data-a="asesino.elige" data-x="${p}">${cartel(p)}</button>`).join('')}</div><p class="nota">Después verás a tu víctima. ${ya?`Ya ${ya===1?'ha apostado 1':`han apostado ${ya}`} de ${r.l.length}. `:''}Se cierra con la primera muerte.</p><button class="min" data-a="asesino.muere">Me han matado</button>${reglas}</section>${pie}`}
   if(!r.vivo(yo))return caja(`<p class="gran">Has muerto.</p><p>No se lo digas a nadie.</p>${por}<button class="min" data-a="asesino.niega">No es verdad, sigo en pie</button>${reglas}`)+pie;
   if(r.fin)return caja(`<p class="gran">Has ganado la ronda.</p><p>Llevas ${llevas}. Cobras en la Gala.</p>${por}`)+pie;
   return caja(U.tapa(['ases',m.v,m.o].join('-'),`<div class="as-victima">${cartel(m.v)}<p>Tu arma<i class="as-ico" aria-hidden="true">${ARMAS[m.o].slice(0,-1)}</i><b>${OBJETOS[m.o]}</b></p></div><button class="bt rojo" data-a="asesino.mata">¡Lo ha cogido!</button>${r.cambio[yo]?'':'<button class="min" data-a="asesino.cambia">No hay manera: otro objeto</button>'}${n?`<p class="nota">Llevas ${llevas}.</p>`:''}${por}`,'Ver mi víctima')+meHan+reglas)+pie},
  haz:{
   empieza(x,s,c){U.pregunta('¿Empezamos?',`Juegan ${lista(c.gente)}. Solo hay una ronda al día.`,'Empezar',()=>U.apunta('asesino.empieza',c.gente))},
   mata(x,s,c,yo){const r=ronda(s,c.cod),m=r&&r.mi[yo];if(m)U.pregunta(`¿${U.nom(m.v)} lo ha cogido?`,'De tu mano a la suya. Le saldrá en su móvil que ha muerto. Pídele que guarde el secreto.','¡Sí!',()=>{U.apunta('asesino.mata',[s.r.i,m.v]);crimen(m.v,m.o,()=>U.toast('Apuntado. Disimula'))})},
   muere(x,s,c,yo){if(s.r)U.pregunta('¿Te han matado?','Nadie más lo verá. Guarda el secreto.','Sí, he caído',()=>U.apunta('asesino.muere',[s.r.i]))},
   niega(x,s,c,yo){if(s.r)U.pregunta('¿Sigues en pie?','Se borran tu muerte y lo que haya venido detrás.','Sigo en pie',()=>U.apunta('asesino.niega',[s.r.i]))},
   elige(x,s,c,yo){const p=+x;U.hoja(`<h2>¿Todo a ${U.nom(p)}?</h2><div class="as-uno">${cartel(p)}</div><p>Es secreto hasta la Gala y no se puede cambiar.</p><button class="bt rojo" data-a="asesino.apuesta" data-x="${p}">¡Apuesto!</button><button class="min" data-a="cierra">Mejor otra persona</button>`)},
   apuesta(x,s,c,yo){U.cierra();const r=ronda(s,c.cod);if(!abiertas(r,yo))return U.toast('Las apuestas ya están cerradas');U.apunta('asesino.gana',[r.i,+x]);if(U.efecto)U.efecto('as-sello','<b>¡Apostado!</b>',1300)},
   cambia(x,s,c,yo){const r=ronda(s,c.cod);if(!r||!r.mi[yo])return;const usados=Object.values(r.mi).map(m=>m.o),o=Viaje.mezcla([c.cod,'otro',s.r.i,yo].join('/'),OBJETOS.length).find(k=>!usados.includes(k));
    U.pregunta('¿Otro objeto?','Sigues con la misma víctima. Solo puedes cambiarlo una vez en cada ronda.','Cambiar',()=>U.apunta('asesino.cambia',[s.r.i,o]))}}});
})();
