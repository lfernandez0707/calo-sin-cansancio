/* El objetivo: cada persona persigue en secreto a otra para que haga algo sin sospechar. Cómo se hace un juego: docs/viaje.md
   Quién le toca a quién NO sale de las cuentas: lo decide el móvil del cazador al coger el sobre y queda escrito en su apunte.
   Así no le cambia la víctima a media trampa porque llegue tarde el apunte de otro o entre alguien nuevo. */
(()=>{
 const TEMAS=['Que digas algo','Que cojas o des algo','Que hagas un gesto','Que mires o busques algo','Que te muevas de sitio'];
 /* [tema, trampa]. Su número se guarda en los móviles: añadir solo por el final */
 const TRAMPAS=[
 [0,'Que te diga la hora dos veces en un minuto'],[0,'Que use una palabra que te acabas de inventar'],[0,'Que diga “¿qué?” tres veces seguidas'],[0,'Que te dé la razón en una barbaridad'],[0,'Que deletree una palabra en voz alta'],
 [0,'Que haga una suma o una resta en voz alta'],[0,'Que te cuente un chiste'],[0,'Que cante o tararee un trozo de canción'],[0,'Que te dé las gracias por algo que no has hecho'],[0,'Que te pida perdón sin tener la culpa de nada'],
 [0,'Que te explique algo que sabes de sobra'],[0,'Que conteste a algo que le preguntabas a otra persona'],[0,'Que imite la voz de alguien de la familia'],[0,'Que lea un cartel en voz alta, entero'],[0,'Que intente decir un trabalenguas'],[0,'Que te diga lo que cenó anteayer'],
 [1,'Que te sujete el abrigo mientras buscas algo'],[1,'Que te abra una botella o un bote que ya estaba abierto'],[1,'Que te dé un pañuelo de papel'],[1,'Que te dé algo de su plato sin que se lo pidas'],[1,'Que lleve tu bolsa o tu mochila más de un minuto'],
 [1,'Que se guarde en el bolsillo un tique o un papelito tuyo'],[1,'Que pruebe tu comida para decirte si está sosa'],[1,'Que te quite de la ropa una pelusa que no existe'],[1,'Que te deje su gorro, su bufanda o sus guantes'],[1,'Que acabe con una cosa tuya en cada mano'],
 [1,'Que te acerque algo que tú tenías más cerca'],[1,'Que te coloque bien el cuello, el gorro o la bufanda'],[1,'Que recoja del suelo algo que se te ha caído dos veces'],[1,'Que te parta un trozo de pan'],[1,'Que te doble o te desdoble un mapa, un folleto o una servilleta'],
 [2,'Que bostece justo después de ti'],[2,'Que salude con la mano a alguien que no conoce de nada'],[2,'Que se limpie la cara sin tener nada'],[2,'Que te enseñe un paso de baile'],[2,'Que se ponga espalda con espalda contigo para medirse'],
 [2,'Que te choque los cinco sin saber qué celebráis'],[2,'Que juegue contigo a piedra, papel o tijera'],[2,'Que aplauda sin que haya ningún espectáculo'],[2,'Que mida algo a palmos'],[2,'Que pose para una foto que nunca llegas a hacer'],
 [2,'Que saque la lengua'],[2,'Que cierre los ojos cinco segundos'],[2,'Que haga el ruido de un animal, con gesto y todo'],[2,'Que se quede a la pata coja'],[2,'Que brinde contigo por una tontería'],[2,'Que huela algo que no huele a nada'],
 [3,'Que mire hacia arriba solo porque tú miras'],[3,'Que busque en el móvil algo que te has inventado'],[3,'Que mire debajo de la mesa o de una silla'],[3,'Que se revise los bolsillos'],[3,'Que te enseñe una foto de hace más de un año'],
 [3,'Que se mire la suela del zapato'],[3,'Que mire qué tiempo hará mañana'],[3,'Que se gire para ver a alguien que “es igualito que el vecino”'],[3,'Que te mire la etiqueta de la ropa para decirte la talla'],[3,'Que te ayude a buscar algo que llevas puesto'],
 [3,'Que lea la letra pequeña de un sobre de azúcar, una etiqueta o un billete'],[3,'Que compare dos cosas idénticas y elija la mejor'],[3,'Que se mire en un espejo, en un cristal o en la cámara del móvil'],[3,'Que busque en el mapa un sitio que tenéis delante'],[3,'Que cuente escalones, farolas o sillas porque tú dudas de cuántos hay'],
 [4,'Que te cambie el asiento, con todo parado'],[4,'Que se levante a por algo que tú ya tenías'],[4,'Que te acompañe a un sitio y os volváis nada más llegar'],[4,'Que dé una vuelta entera sobre sí'],[4,'Que salga por una puerta y vuelva a entrar enseguida'],
 [4,'Que te ceda el paso tres veces en un rato'],[4,'Que vuelva unos pasos atrás para ver algo que “se ha perdido”'],[4,'Que se agache a mirar algo que no tiene ningún interés'],[4,'Que se junte a ti para una foto con algo feísimo'],[4,'Que pregunte por ti algo a un camarero o en una tienda'],
 [4,'Que se ponga de puntillas'],[4,'Que se aparte para dejar pasar a nadie'],[4,'Que se siente y se levante dos veces en un minuto'],[4,'Que te siga dando la vuelta completa a una farola, una mesa o una columna'],[4,'Que llame a una puerta donde no hay nadie']];
 const CAZA=12,MAS=5,BUENAS=2,PIERDE=4,GOLPES=2,ACUSA=8,VECES=2,LIBRE=5,MINIMO=3;
 const nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),B=p=>`<b>${nom(p)}</b>`,q=m=>`«${TRAMPAS[m][1]}»`,ID=/^[0-9a-f]{12}$/;
 const persona=p=>Number.isInteger(p)&&Viaje.GENTE.includes(p),trampa=m=>Number.isInteger(m)&&m>=0&&m<TRAMPAS.length;
 const hoy=(s,c,f)=>s.cazas.filter(z=>z.d===c.d&&f(z)).length,quedan=(s,p)=>VECES-(s.acusa[p]||0);
 const menor=(l,f)=>l.reduce((a,b)=>f(b)<f(a)?b:a);
 /* víctima: la menos perseguida ahora y, a igualdad, la que menos me ha tocado. Nunca yo ni la última. Trampa: la menos usada */
 const nuevaTrampa=(s,c,yo)=>{const mias=s.sobres.filter(o=>o.p===yo),u=mias[mias.length-1],l=Viaje.mezcla([c.cod,'trampa',yo,mias.length].join('/'),TRAMPAS.length),sin=l.filter(m=>!mias.some(o=>o.m===m));
  return menor(sin.length?sin:l,m=>s.sobres.filter(o=>o.m===m).length*2+(u&&TRAMPAS[u.m][0]===TRAMPAS[m][0]?1:0))};
 const reparte=(s,c,yo)=>{const mias=s.sobres.filter(o=>o.p===yo&&!o.ch),u=mias[mias.length-1],otros=c.gente.filter(p=>p!==yo),l=otros.filter(p=>!u||p!==u.v);if(!otros.length)return null;
  return[menor(Viaje.mezcla([c.cod,'victima',yo,mias.length].join('/'),l.length?l:otros),p=>Object.entries(s.mi).filter(([h,o])=>o&&+h!==yo&&o.v===p).length*10+mias.filter(o=>o.v===p).length*3),nuevaTrampa(s,c,yo),0]};
 Viaje.juego({id:'objetivo',nombre:'El objetivo',orden:1,TRAMPAS,TEMAS,reparte,nuevaTrampa,
  /* mi: sobre abierto de cada cazador · sobres: todos · acusa, cambio: lo gastado hoy · aviso: quién me ha descubierto · dia: lo de cada Gala */
  nuevo:()=>({mi:{},sobres:[],cazas:[],pilladas:[],acusa:{},cambio:{},aviso:{},dia:[]}),
  tipos:{
   /* [víctima, trampa, 1 si solo cambia la trampa]. Uno nuevo sustituye al que hubiera: pasa cuando anulan una caza y ya se había cogido otro */
   sobre:{vale:x=>Array.isArray(x)&&x.length===3&&persona(x[0])&&trampa(x[1])&&(x[2]===0||x[2]===1),
    pasa(s,e,c){const[v,m,ch]=e.x,o=s.mi[e.p];if(v===e.p)return;if(ch){if(!o||o.v!==v||s.cambio[e.p])return;s.cambio[e.p]=1}s.sobres.push(s.mi[e.p]={i:e.i,p:e.p,v,m,ch,t:e.t});delete s.aviso[e.p]}},
   /* x: el sobre cumplido */
   caza:{vale:x=>typeof x==='string'&&ID.test(x),duda:true,quita:true,
    dice(e,c){const o=c.est.objetivo.sobres.find(o=>o.i===e.x);return o?`dice que ha cazado a ${B(o.v)}: ${q(o.m)}`:'dice que ha cazado a alguien'},
    pasa(s,e,c){const o=s.mi[e.p];if(!o||o.i!==e.x)return;s.mi[e.p]=null;
     const n=c.suma(e.p,hoy(s,c,z=>z.p===e.p)<BUENAS?CAZA:MAS,'Objetivo'),l=hoy(s,c,z=>z.v===o.v)<GOLPES?c.suma(o.v,-PIERDE,'Ha picado'):0;
     s.cazas.push({d:c.d,p:e.p,v:o.v,m:o.m,n,l});c.noticia(e,`ha cazado a ${B(o.v)}. La trampa: ${q(o.m)}`)}},
   /* [cazador, tema]. Se juzga con lo que había a esa hora */
   acusa:{vale:x=>Array.isArray(x)&&x.length===2&&persona(x[0])&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<TEMAS.length,
    pasa(s,e,c){const[h,k]=e.x,o=s.mi[h];if(h===e.p||quedan(s,e.p)<1)return;s.acusa[e.p]=(s.acusa[e.p]||0)+1;
     if(!o||o.v!==e.p||TRAMPAS[o.m][0]!==k)return c.noticia(e,`ha acusado a ${B(h)} de perseguirle, y ha fallado`);
     s.mi[h]=null;s.aviso[h]=e.p;const n=c.suma(e.p,ACUSA,'Buen ojo');s.pilladas.push({d:c.d,p:e.p,h,m:o.m,n});c.noticia(e,`ha descubierto a ${B(h)}, que buscaba esto: ${q(o.m)}`)}}},
  abre(s){s.acusa={};s.cambio={};s.aviso={}},
  /* en la Gala se destapan los sobres sin cumplir, y mañana, otros. Quien no ha picado en todo el día se lleva algo, si ha jugado y ha habido cazas */
  cierra(s,c,d){const cz=s.cazas.filter(z=>z.d===d),vivos=Object.values(s.mi).filter(Boolean),jugo=p=>s.mi[p]||cz.some(z=>z.p===p)||s.pilladas.some(z=>z.d===d&&(z.p===p||z.h===p));
   const libres=cz.length?c.gente.filter(p=>jugo(p)&&!cz.some(z=>z.v===p)).map(p=>[p,c.suma(p,LIBRE,'No ha picado')]):[];s.dia[d]={vivos,libres};s.mi={}},
  escenas(s,c,d){const l=[],cz=s.cazas.filter(z=>z.d===d),pi=s.pilladas.filter(z=>z.d===d),{vivos,libres}=s.dia[d],de=p=>cz.filter(z=>z.p===p);
   for(const p of c.GENTE.filter(p=>de(p).length).sort((a,b)=>de(a).length-de(b).length)){const pts={};for(const z of de(p)){pts[p]=(pts[p]||0)+z.n;if(z.l)pts[z.v]=(pts[z.v]||0)+z.l}
    l.push({t:`${nom(p)} ha cazado`,html:de(p).map(z=>`<p>A ${B(z.v)}: ${q(z.m)}</p>`).join(''),pts:Object.entries(pts).map(([a,n])=>[+a,n])})}
   if(pi.length)l.push({t:'Buen ojo',html:pi.map(z=>`<p>${B(z.p)} descubrió a ${B(z.h)}, que buscaba esto: ${q(z.m)}</p>`).join(''),pts:c.GENTE.map(p=>[p,pi.filter(z=>z.p===p).reduce((a,z)=>a+z.n,0)]).filter(x=>x[1])});
   if(vivos.length)l.push({t:'Se quedaron con las ganas',html:vivos.map(o=>`<p>${B(o.p)} iba a por ${B(o.v)}: ${q(o.m)}</p>`).join(''),pts:[]});
   if(libres.length)l.push({t:'Hoy no han picado',html:`<p>${libres.map(x=>B(x[0])).join(', ')}</p>`,pts:libres});return l},
  tarjeta(s,c,yo){const t='El objetivo';if(c.fin)return{t,x:'Se acabó la caza',toca:false};if(c.gente.length<MINIMO)return{t,x:`Hacéis falta ${MINIMO} para empezar`,toca:false};
   return s.mi[yo]?{t,x:'Tienes una trampa en marcha. Y alguien, quizá, otra para ti',toca:false}:{t,x:s.aviso[yo]?'¡Te han descubierto! Coge otro sobre':'Tienes un sobre esperando',toca:true}},
  pantalla(s,c,yo){const o=s.mi[yo],n=quedan(s,yo),marca=c.gente.map(p=>({p,a:s.cazas.filter(z=>z.p===p).length,b:s.cazas.filter(z=>z.v===p).length})).filter(x=>x.a||x.b).sort((a,b)=>b.a-a.a||a.b-b.b||a.p-b.p);
   const marcador=marca.length?`<section class="caja"><h2>Marcador de caza</h2><ul class="noti">${marca.map(x=>`<li>${U.cara(x.p)}<p><b>${U.nom(x.p)}</b><br>${x.a===1?'1 caza':x.a+' cazas'} · ha picado ${x.b===1?'1 vez':x.b+' veces'}</p></li>`).join('')}</ul></section>`:'';
   if(c.fin)return`<section class="caja"><h2>El objetivo</h2><p>El viaje ha terminado. Ya puedes sujetar abrigos sin miedo.</p></section>${marcador}`;
   if(c.gente.length<MINIMO)return`<section class="caja"><h2>El objetivo</h2><p>Consigue en secreto que otra persona haga algo sin sospechar.</p><p class="gran">Hacéis falta ${MINIMO} para empezar.</p></section>`;
   const dentro=o?`<p>Tu víctima es <b>${U.nom(o.v)}</b></p><p class="gran">${TRAMPAS[o.m][1]}</p><p class="nota">Si te acusa, acierta con: «${TEMAS[TRAMPAS[o.m][0]]}».</p><button class="bt rojo" data-a="objetivo.caza">¡Ha picado!</button>${s.cambio[yo]?'<p class="nota">Hoy ya has cambiado de trampa.</p>':'<button class="min" data-a="objetivo.cambia">Es imposible: otra trampa</button>'}`:'';
   return`<section class="caja"><h2>Tu objetivo</h2>${s.aviso[yo]!==undefined?`<p class="gran">${U.nom(s.aviso[yo])} te ha descubierto.</p>`:''}
    <p>Consigue que tu víctima haga lo que dice el sobre sin sospechar. Cuando pique, díselo a la cara y apúntalo: +${CAZA} para ti y −${PIERDE} para ella.</p>
    ${o?U.tapa('obj'+o.i,dentro,'Ver mi trampa'):'<button class="bt rojo" data-a="objetivo.sobre">Coger un sobre</button>'}
    <p class="nota">No vale decir que es para el juego ni molestar a quien conduce. Desde la tercera caza del día, +${MAS}.</p></section>
   <section class="caja"><h2>¿Te están cazando?</h2><p>Di quién y qué tipo de trampa es. Si aciertas, +${ACUSA} y tendrá que buscarse otra víctima.</p>
    ${n>0?`<button class="bt" data-a="objetivo.sospecha">Acusar a alguien</button><p class="cuenta">Hoy te ${n===1?'queda 1 acusación':`quedan ${n} acusaciones`}</p>`:'<p class="cuenta">Hoy ya no puedes acusar más.</p>'}</section>${marcador}`},
  haz:{
   sobre(x,s,c,yo){if(s.mi[yo]||c.fin)return;const r=reparte(s,c,yo);if(r)U.apunta('objetivo.sobre',r)},
   cambia(x,s,c,yo){const o=s.mi[yo];if(o)U.pregunta('¿Otra trampa?','Sigues con la misma víctima. Solo puedes cambiar una vez al día.','Cambiar',()=>U.apunta('objetivo.sobre',[o.v,nuevaTrampa(s,c,yo),1]))},
   caza(x,s,c,yo){const o=s.mi[yo];if(o)U.pregunta(`¿Ha picado ${U.nom(o.v)}?`,`${TRAMPAS[o.m][1]}. Si dos personas dicen «¡Mentira!», no cuenta.`,'¡Ha picado!',()=>{const n=U.apunta('objetivo.caza',o.i);if(n>0)U.toast(`¡Cazado! +${n} puntos`)})},
   sospecha(x,s,c,yo){U.elige('¿Quién va a por ti?','Gastas una acusación al elegir la trampa.',c.gente.filter(p=>p!==yo),h=>U.hoja(`<h2>¿Qué quiere ${U.nom(h)}?</h2><div class="ops">${TEMAS.map((t,k)=>`<button class="bt" data-a="objetivo.acusa" data-x="${h}-${k}">${t}</button>`).join('')}<button class="min" data-a="cierra">Mejor no</button></div>`))},
   acusa(x,s,c,yo){U.cierra();if(quedan(s,yo)<1)return;const n=U.apunta('objetivo.acusa',x.split('-').map(Number));U.toast(n>0?`¡Era eso! +${n} puntos`:'No era eso. Sigue con cuidado')}}});
})();
