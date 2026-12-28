/* La reliquia: un objeto de verdad que pasa de bolsillo en bolsillo sin que se note. Cómo se hace un juego: docs/viaje.md
   Dos miradas distintas, y no hay que mezclarlas:
   - camino(): dónde está de verdad, juntando los apuntes de todos. Solo se usa al cerrar el día, en la Gala.
   - sabe(): lo que sabe una persona por lo que ha apuntado ella y lo que es público. La pantalla solo usa esta: así nadie nota que la lleva. */
(()=>{
 /* su número se guarda en los móviles: añadir solo por el final */
 const COSAS=['Un adoquín de caramelo','Una nuez','Un tapón de botella','Un sobre de azúcar'],RATOS=[[0,'Ahora mismo'],[30,'Hace media hora'],[60,'Hace una hora'],[120,'Hace dos horas']];
 const CUELA=10,TOPE=3,PAGA=6,PILLA=6,PILLAS=2,COME=5,MARGEN=10*6e4,LINEAS=8,H=36e5;
 const nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),B=p=>`<b>${nom(p)}</b>`,persona=p=>Number.isInteger(p)&&Viaje.GENTE.includes(p);
 const hora=t=>{const d=new Date(t+H);return d.getUTCHours()+':'+String(d.getUTCMinutes()).padStart(2,'0')};/* Zaragoza en diciembre: UTC+1 */
 const lista=o=>Object.entries(o).map(([p,n])=>[+p,n]);/* {persona:puntos} → pts de una escena */
 const orden=s=>[...s.l].sort((a,b)=>a.t-b.t||(a.i<b.i?-1:1));
 /* s.l, lo de hoy: {i,t,p,k,x}. s.ini: quién amanece con ella (se dijo en la Gala). s.desde: cuándo empezó el día */
 function camino(s){let q=s.ini,cu=null;const pos=[{t:s.desde,q}],colas=[],pillas=[],debe=[],pon=(t,p)=>{q=p;pos.push({t,q})};
  for(const e of orden(s)){const{t,p,k,x}=e;
   if(k==='empieza'){if(q===null){cu=null;pon(t,p)}}
   else if(k==='fin'){cu=null;pon(t,null)}
   else if(k==='cuela'){const j=debe.findIndex(d=>d.de===p&&d.a===x);
    /* ya la habían encontrado y quien la coló lo apunta después: cuenta, pero no la mueve */
    if(j>=0){colas.push({de:p,a:x,t:debe[j].t,tarde:true});debe.splice(j,1);continue}
    /* si no la tenía según los apuntes, algo falta o alguien se equivoca: manda el último */
    if(q===null)continue;colas.push(cu={de:p,a:x,t});pon(t,x)}
   else if(k==='halla'){if(q===null)continue;if(q===p){if(cu&&cu.a===p&&!cu.vista)cu.vista=t}else{debe.push({de:q,a:p,t});pon(t,p)}cu=cu&&cu.a===p?cu:null}
   else if(k==='pilla'){const rec=cu&&cu.de===x&&cu.a===p&&q===p&&t-cu.t<MARGEN;if(rec){cu.no=true;cu=null;pon(t,x)}pillas.push({p,x,t,bien:rec||q===x&&!(cu&&cu.a===x&&!cu.vista)})}}
  return{q,pos,colas,pillas,en:t=>{let r=null;for(const z of pos)if(z.t<=t)r=z;return r?r.q:null}}}
 const buena=z=>!z.no&&(z.tarde||!z.vista||z.vista-z.t>=MARGEN);
 /* {q:'tengo'|'di'|'nada', a, t, i}: solo con lo propio y lo público (inicio del día, empieza, fin, pilla) */
 function sabe(s,yo){let r=s.ini===yo?{q:'tengo',t:s.desde}:{q:'nada'},viva=s.ini!==null;
  for(const e of orden(s)){const{t,p,k,x,i}=e;
   if(k==='empieza'){if(!viva){viva=true;r=p===yo?{q:'tengo',t}:{q:'nada'}}}
   else if(k==='fin'){viva=false;r={q:'nada'}}
   else if(k==='pilla'){if(p===yo)r={q:'nada'};else if(x===yo&&r.q==='di'&&r.a===p&&t-r.t<MARGEN)r={q:'tengo',t}}
   else if(p===yo&&viva)r=k==='halla'?{q:'tengo',t,i}:{q:'di',a:x,t,i}}
  return r}
 const viva=s=>orden(s).reduce((v,e)=>e.k==='empieza'||e.k!=='fin'&&v,s.ini!==null);
 /* a quién le toca conseguirla: el primero de una lista barajada que ya haya entrado */
 const primero=(s,c)=>Viaje.mezcla([c.cod,'reliquia',c.d].join('/'),c.GENTE).find(p=>c.gente.includes(p));
 /* horas malditas: una en cada trozo del rato jugado. De día y desde que alguien la tiene, para que no toque durmiendo */
 function horas(s,c,d,t){const p=camino(s).pos.find(z=>z.q!==null);if(!p)return[];const dia=Viaje.finDe(0)+(d-1)*24*H;/* las 5 */
  let a=Math.max(p.t,dia+4*H),b=Math.min(t,dia+19*H);if(b-a<6e4){a=p.t;b=t}if(b<=a)return[];
  const n=b-a<H?1:b-a<3*H?2:3;return[...Array(n).keys()].map(i=>a+Math.floor((b-a)*(i+Viaje.sorteo([c.cod,'maldita',d,i].join('/'),1000)/1000)/n))}
 const mete=(s,e,k,x,t=e.t)=>s.l.push({i:e.i,p:e.p,k,x,t});
 Viaje.juego({id:'reliquia',nombre:'La reliquia',orden:2,COSAS,camino,sabe,horas,primero,
  nuevo:()=>({l:[],ini:null,desde:0,cosa:0,dia:[]}),
  tipos:{
   empieza:{vale:x=>Number.isInteger(x)&&x>=0&&x<COSAS.length,
    pasa(s,e,c){if(viva(s))return;s.cosa=e.x;mete(s,e,'empieza',e.x);c.noticia(e,`tiene la reliquia: <b>${COSAS[e.x].toLowerCase()}</b>. Vigila tus bolsillos`)}},
   /* [a quién, minutos que hace]. Nunca antes de haberla tenido */
   cuela:{vale:x=>Array.isArray(x)&&x.length===2&&persona(x[0])&&RATOS.some(r=>r[0]===x[1]),
    pasa(s,e,c){const r=sabe(s,e.p);if(e.x[0]===e.p||r.q!=='tengo')return;mete(s,e,'cuela',e.x[0],Math.max(r.t+1,e.t-e.x[1]*6e4));c.noticia(e,`le coló la reliquia a ${B(e.x[0])}`,{secreta:true})}},
   halla:{vale:x=>x===0,pasa(s,e,c){if(!viva(s)||sabe(s,e.p).q==='tengo')return;mete(s,e,'halla',0);c.noticia(e,'se encontró la reliquia encima',{secreta:true})}},
   /* quitar un apunte secreto propio de hoy. No se usa `quita`, que lo permitiría también después de la Gala */
   borra:{vale:x=>typeof x==='string'&&/^[0-9a-f]{12}$/.test(x),pasa(s,e,c){const i=s.l.findIndex(z=>z.i===e.x&&z.p===e.p&&(z.k==='cuela'||z.k==='halla'));if(i<0)return;s.l.splice(i,1);const n=c.noticias.findIndex(z=>z.i===e.x);if(n>=0)c.noticias.splice(n,1)}},
   /* se paga en la Gala, y solo si era verdad: decirlo antes descubriría quién la tiene */
   pilla:{vale:persona,duda:true,quita:true,dice:e=>`dice que ha pillado a ${B(e.x)} colando la reliquia`,pasa(s,e,c){if(e.x===e.p||!viva(s))return;mete(s,e,'pilla',e.x);c.noticia(e,`dice que ha pillado a ${B(e.x)} colando la reliquia`)}},
   fin:{vale:x=>x===0||x===1,duda:true,quita:true,dice:e=>e.x?'dice que se ha comido la reliquia':'dice que la reliquia se ha perdido',
    pasa(s,e,c){if(!viva(s))return;mete(s,e,'fin',e.x);if(e.x)c.suma(e.p,-COME,'Se comió la reliquia');c.noticia(e,e.x?'se ha comido la reliquia':'dice que la reliquia se ha perdido')}}},
  cierra(s,c,d,t){const m=camino(s),van={},r=s.dia[d]={hubo:m.pos.some(z=>z.q!==null),colas:[],pillas:[],horas:[],q:m.q};
   for(const z of m.colas){const ok=buena(z),n=ok&&(van[z.de]=(van[z.de]||0)+1)<=TOPE?c.suma(z.de,CUELA,'Coló la reliquia'):0;r.colas.push({...z,ok,n})}
   const pi={};for(const z of m.pillas)if(z.bien&&(pi[z.p]=(pi[z.p]||0)+1)<=PILLAS)r.pillas.push({...z,n:c.suma(z.p,PILLA,'Pilló a quien colaba')});
   for(const h of horas(s,c,d,t)){const p=m.en(h);r.horas.push({t:h,p,n:p===null?0:c.suma(p,-PAGA,'Hora maldita'),sin:m.colas.some(z=>!z.no&&!z.tarde&&z.a===p&&z.t<=h&&(!z.vista||z.vista>h))&&p!==null})}
   s.l=[];s.ini=m.q;s.desde=t},
  escenas(s,c,d){const r=s.dia[d],l=[];if(!r.hubo)return l;
   const pts={};for(const z of[...r.colas.map(z=>[z.de,z.n]),...r.pillas.map(z=>[z.p,z.n])])if(z[1])pts[z[0]]=(pts[z[0]]||0)+z[1];
   const pasos=[...r.colas.filter(z=>!z.no).map(z=>({t:z.t,h:`${B(z.de)} se la coló a ${B(z.a)}${z.ok?'':', que se dio cuenta enseguida'}`})),...r.pillas.map(z=>({t:z.t,h:`${B(z.p)} pilló a ${B(z.x)} con las manos en la masa`}))].sort((a,b)=>a.t-b.t),mas=pasos.length-LINEAS;
   l.push({t:'El viaje de la reliquia',html:(pasos.slice(0,LINEAS).map(z=>`<p>${hora(z.t)} · ${z.h}.</p>`).join('')||'<p>Hoy no la ha colado nadie. Vaya panda.</p>')+(mas>0?`<p>Y ${mas===1?'una vez':mas+' veces'} más.</p>`:''),pts:lista(pts)});
   const paga={};for(const h of r.horas)if(h.n)paga[h.p]=(paga[h.p]||0)+h.n;
   l.push({t:r.horas.length>1?'Las horas malditas':r.horas.length?'La hora maldita':'¿Quién la tiene ahora?',html:r.horas.map(h=>`<p>${hora(h.t)} · ${h.p===null?'No la tenía nadie.':`La tenía ${B(h.p)}${h.sin?', ¡y no lo sabía!':'.'}`}</p>`).join('')+`<p class="gran">${r.q===null?'Ahora no la tiene nadie. Hay que buscar otra.':`Ahora la tiene ${nom(r.q)}. Mira en tus bolsillos.`}</p>`,pts:lista(paga)});return l},
  /* la clave de tapa solo cambia con un apunte propio: al colarla o encontrarla se vuelve a tapar sola */
  /* igual para todo el mundo en cuanto hay reliquia: se ve de reojo */
  tarjeta(s,c,yo){const t='La reliquia';if(c.fin)return{t,x:'Ya descansa en paz',toca:false};if(viva(s))return{t,x:'Alguien la lleva encima. ¿Y si eres tú?',toca:false};const p=primero(s,c);return p===yo?{t,x:'Te toca conseguirla',toca:true}:{t,x:`${U.nom(p)} tiene que conseguirla`,toca:false}},
  pantalla(s,c,yo){
   if(c.fin)return`<section class="caja"><h2>La reliquia</h2><p>El viaje ha terminado.${s.ini===null?'':` Se la queda <b>${U.nom(s.ini)}</b>, para siempre.`}</p></section>`;
   const reglas=U.reglas('reliquia',{pasos:['Si la tienes, <b>cuélasela</b> a alguien en el bolsillo, la capucha o la mochila.','Apúntalo aquí. Nadie se entera.','Si te la encuentras encima, <b>calla</b>, apúntalo y cuélasela a otro.'],puntos:[['+'+CUELA,'por colarla'],['+'+PILLA,'por pillar a alguien colándola'],['−'+PAGA,'si la llevas en una hora maldita']],ojo:['Las horas malditas son secretas: salen en la Gala.',`Colarla cuenta si tardan ${MARGEN/6e4} minutos o más en encontrarla.`]});
   if(!viva(s)){const p=primero(s,c),mia=p===yo;return`<section class="caja"><h2>La reliquia</h2><p class="gran">${mia?'Te toca conseguirla':`Le toca conseguirla a ${U.nom(p)}`}</p>
     <p>Lo mejor, un adoquín de caramelo, con su papel. ¿No hay? Una nuez, un tapón o un sobre de azúcar. Enséñasela a todos y empieza.</p>
     <button class="bt ${mia?'rojo':''}" data-a="reliquia.empieza">${mia?'Ya la tengo':'La he conseguido yo'}</button>${reglas}</section>`}
   const r=sabe(s,yo),dentro=r.q==='tengo'?`<p class="gran">La tienes tú.</p><p>Cuélasela a alguien. Si te pilla, te la quedas y pruebas otra vez.</p><button class="bt rojo" data-a="reliquia.cuela">¡Colada!</button>${r.i?'<button class="min" data-a="reliquia.borra">No la tengo, me he equivocado</button>':''}`
    :`<p class="gran">${r.q==='di'?`Se la colaste a ${U.nom(r.a)} a las ${hora(r.t)}.`:'No sabes quién la tiene.'}</p><p>${r.q==='di'?'Desde entonces, a saber.':'Mírate bien los bolsillos.'}</p><button class="bt rojo" data-a="reliquia.halla">¡La llevo encima!</button>${r.q==='di'?'<button class="min" data-a="reliquia.borra">Quitar este apunte</button>':''}`;
   return`<section class="caja"><h2>La reliquia</h2><p class="cuenta">Hoy es: ${COSAS[s.cosa].toLowerCase()}</p>${U.tapa('rel'+r.q+(r.i||''),dentro,'¿Dónde está?')}
    ${reglas}</section>
   <section class="caja"><h2>¿Ha pasado algo?</h2><button class="bt" data-a="reliquia.pilla">He pillado a alguien colándola</button><button class="bt" data-a="reliquia.fin">Ya no hay reliquia</button></section>`},
  haz:{
   empieza(x,s,c,yo){U.hoja(`<h2>¿Qué es?</h2><div class="ops">${COSAS.map((t,i)=>`<button class="bt" data-a="reliquia.cosa" data-x="${i}">${t}</button>`).join('')}<button class="min" data-a="cierra">Aún no la tengo</button></div>`)},
   cosa(x){U.cierra();U.apunta('reliquia.empieza',+x);U.toast('Que la vean todos. ¡Y a colarla!')},
   cuela(x,s,c,yo){U.elige('¿A quién se la has colado?','Nadie lo sabrá hasta la Gala.',c.gente.filter(p=>p!==yo),p=>U.hoja(`<h2>¿Cuándo?</h2><div class="ops">${RATOS.map(([m,t])=>`<button class="bt" data-a="reliquia.cuando" data-x="${p}-${m}">${t}</button>`).join('')}<button class="min" data-a="cierra">Cancelar</button></div>`))},
   cuando(x){U.cierra();U.apunta('reliquia.cuela',x.split('-').map(Number));U.toast('Apuntado. Disimula')},
   halla(){U.pregunta('¿La llevas encima?','No digas nada. Quien te la coló no se enterará.','Sí, la tengo',()=>U.apunta('reliquia.halla',0))},
   borra(x,s,c,yo){const r=sabe(s,yo);if(r.i)U.pregunta('¿Quitar tu último apunte?','Será como si no lo hubieras apuntado.','Quitar',()=>U.apunta('reliquia.borra',r.i))},
   pilla(x,s,c,yo){U.elige('¿A quién has pillado?',`Tiene que ser en el acto. +${PILLA} en la Gala si es verdad.`,c.gente.filter(p=>p!==yo),p=>{U.apunta('reliquia.pilla',p);U.toast('Apuntado. Se la queda')})},
   fin(){U.hoja(`<h2>¿Qué ha pasado?</h2><p>Hará falta otra para seguir jugando.</p><div class="ops"><button class="bt" data-a="reliquia.acaba" data-x="0">Se ha perdido</button><button class="bt" data-a="reliquia.acaba" data-x="1">Me la he comido (−${COME})</button><button class="min" data-a="cierra">Cancelar</button></div>`)},
   acaba(x){U.cierra();U.apunta('reliquia.fin',+x)}}});
})();
