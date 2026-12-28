/* El quiz: cinco rondas de diez preguntas al día (28 y 29), las mismas para todos y en otro orden, y una pregunta que pone cada uno.
   La ronda 0 es la de Zaragoza (PREG); las otras cuatro van por temas (viaje-quiz-temas.js) y dan un punto cada dos aciertos.
   Lo que se contesta no se puede cambiar: vale lo primero. Las cuentas no dependen de si llega antes la pregunta o la respuesta */
(()=>{
 const SEG=20,DE_LA_FAMILIA=2,CAE=1,TOPE=3,ID=/^[0-9a-f]{12}$/;
 /* [pregunta, buena, mala, mala, mala, el dato]. El número se guarda en los móviles: no cambiar el orden ni quitar ninguna */
 const PREG=[[
  ['¿Qué había en el sitio de La Seo antes de ser catedral?','Una mezquita','Un circo romano','Un mercado de ganado','Un castillo','La Seo se levantó sobre la mezquita mayor de la ciudad.'],
  ['¿De qué está hecho el retablo mayor de La Seo?','De alabastro','De madera de olivo','De plata','De mármol negro','Es gótico, del siglo XV, tallado en alabastro.'],
  ['¿Qué guarda el museo que hay dentro de La Seo?','Tapices','Armaduras','Relojes','Trajes de torero','Es una de las grandes colecciones de tapices flamencos.'],
  ['«El Caza en la Mayor» se llama así porque está en…','La calle Mayor','La plaza Mayor','La torre mayor','La casa del hermano mayor','Está en la calle Mayor, a un paso de La Seo.'],
  ['¿Cómo se llamaba Zaragoza en tiempos de los romanos?','Caesaraugusta','Tarraco','Emerita Augusta','Valentia','Del emperador César Augusto. Con los siglos acabó en «Zaragoza».'],
  ['¿Qué pasó con las bombas que cayeron sobre el Pilar en 1936?','Ninguna explotó','Tiraron una torre','Rompieron el órgano','Cayeron todas al río','Dos se pueden ver dentro de la basílica.'],
  ['¿Cómo se llama el viento que te despeina en Zaragoza?','Cierzo','Levante','Tramontana','Siroco','Baja frío y seco por el valle del Ebro.'],
  ['¿Qué pintor famoso pintó una cúpula del Pilar?','Goya','Velázquez','Picasso','Sorolla','La cúpula se llama «Regina Martyrum».'],
  ['¿Cuántos leones de bronce guardan el Puente de Piedra?','Cuatro','Uno','Ocho','Doce','Dos en cada punta.'],
  ['¿Qué trae escrito el papel de un adoquín de caramelo?','Una jota','Un chiste','Tu horóscopo','Una receta','Por dentro lleva la letra de una jota.']],[
  ['¿Quién regaló a Zaragoza la estatua de César Augusto?','Mussolini','El Papa','Napoleón','Un torero','Llegó de Italia en 1940. Es copia de una de los Museos Vaticanos.'],
  ['¿Qué forma tiene la Fuente de la Hispanidad?','El mapa de Hispanoamérica','Un barco','Una guitarra','Una corona','El agua cae y dibuja el mapa.'],
  ['¿De qué iba la Expo de 2008?','Del agua','Del vino','Del espacio','De los trenes','El lema era «Agua y desarrollo sostenible».'],
  ['¿Qué era Fluvi, la mascota de la Expo?','Una gota de agua','Un león','Una rana','Un pez','Su nombre viene del latín «flumen vitae», río de la vida.'],
  ['¿Qué forma tiene la Torre del Agua, vista desde arriba?','Una gota','Una estrella','Un pez','Una ola','Mide 76 metros.'],
  ['¿Quién manda hoy en el palacio de la Aljafería?','Las Cortes de Aragón','La Universidad','El Real Zaragoza','Un hotel de lujo','Lo levantaron los reyes musulmanes en el siglo XI.'],
  ['¿Qué día es la fiesta grande de la Virgen del Pilar?','El 12 de octubre','El 15 de agosto','El 8 de diciembre','El 7 de julio','Ese día la plaza se llena con la Ofrenda de Flores.'],
  ['San Valero, patrón de Zaragoza, es «rosconero y…»','Ventolero','Tempranero','Bandolero','Fiestero','Es el 29 de enero: roscón y viento.'],
  ['¿Por qué es famosa Agustina de Aragón?','Por disparar un cañón','Por inventar la jota','Por pintar el Pilar','Por cruzar el Ebro a nado','Fue contra los franceses, en los Sitios de Zaragoza.'],
  ['¿En qué pueblo de Zaragoza nació Goya?','Fuendetodos','Calatayud','Tarazona','Belchite','Allí se puede visitar su casa.']]];
 const TEMAS=globalThis.QUIZ_TEMAS,RON=d=>[{n:'Zaragoza',e:'🦁',P:PREG[d-1]},...TEMAS[d-1]],prg=(d,r)=>RON(d)[r].P,nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),es=(x,a,b)=>typeof x==='string'&&x.trim().length>=a&&x.length<=b,ent=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 const orden=(cod,p,d,r=0)=>Viaje.mezcla([cod,'quiz',d,p,...r?[r]:[]].join('/'),prg(d,r).length),ops=(cod,p,d,q,r=0)=>Viaje.mezcla([cod,'quizo',d,q,p,...r?[r]:[]].join('/'),4);
 const cl=(d,r)=>r?d+'/'+r:d,mias=(s,p,d,r=0)=>s.r[p]&&s.r[p][cl(d,r)]||{},bien=(s,p,d,r=0)=>Object.values(mias(s,p,d,r)).filter(o=>o===0).length;
 const van=(s,p,d,r=0)=>Object.keys(mias(s,p,d,r)).length,hecha=(s,p,d,r)=>van(s,p,d,r)===prg(d,r).length,todo=(f,d)=>RON(d).reduce((a,_,r)=>a+f(r),0),aciertos=(s,p,d)=>todo(r=>bien(s,p,d,r),d),puntos=(s,p,d)=>todo(r=>r?bien(s,p,d,r)>>1:bien(s,p,d),d),total=d=>todo(r=>prg(d,r).length,d);
 /* una respuesta: vale la primera. Al acabar la de Zaragoza, y al acabar las cinco, sale en el Diario */
 const mete=(s,e,c,d,r,q,o)=>{if(d!==c.d)return;const m=(s.r[e.p]=s.r[e.p]||{}),h=m[cl(d,r)]=m[cl(d,r)]||{};if(q in h)return;h[q]=o;if(o===0&&(!r||bien(s,e.p,d,r)%2===0))c.suma(e.p,1,'Quiz');
  if(!hecha(s,e.p,d,r))return;if(RON(d).every((_,k)=>hecha(s,e.p,d,k)))c.noticia(e,`ha terminado las cinco rondas del quiz: <b>${aciertos(s,e.p,d)} de ${total(d)}</b>`,{pts:puntos(s,e.p,d)});else if(!r){const n=bien(s,e.p,d);c.noticia(e,`ha terminado el quiz de Zaragoza: <b>${n} de ${prg(d,0).length}</b>`,{pts:n})}};
 const cobra=(c,z,p,o)=>{if(o===z.b)c.suma(p,DE_LA_FAMILIA,'Quiz');else if(z.caen<TOPE){z.caen++;c.suma(z.p,CAE,'Quiz')}};

 /* ---- lo que pasa en este móvil: qué pregunta está abierta y desde cuándo. Se guarda, para que recargar no dé más tiempo ---- */
 const G='calo-quiz';let aqui=null,ver=null,reloj=0,borr={q:'',o:['','',''],b:0};
 const lee=()=>{if(!aqui)try{aqui=JSON.parse(localStorage.getItem(G))}catch(e){}return aqui},pone=x=>{aqui=x;try{x?localStorage.setItem(G,JSON.stringify(x)):localStorage.removeItem(G)}catch(e){}};
 const abierta=(s,c,yo)=>{const a=lee();return a&&a.k===c.cod+'/'+yo+'/'+c.d&&!(a.q in mias(s,yo,c.d,a.r||0))?a:null};
 const siguiente=(s,c,yo,r)=>orden(c.cod,yo,c.d,r).find(q=>!(q in mias(s,yo,c.d,r)));
 const queda=a=>SEG*1000-(Date.now()-a.t);
 const contesta=(c,a,o)=>{const r=a.r||0;clearTimeout(reloj);ver={d:c.d,r,q:a.q};pone(null);r?U.apunta('quiz.t',[c.d,r,a.q,o]):U.apunta('quiz.r',[c.d,a.q,o])};
 /* al acabarse el tiempo se apunta en blanco, esté en la pantalla que esté */
 const vigila=(a,d)=>{clearTimeout(reloj);reloj=setTimeout(()=>{const c=C,s=c&&c.est.quiz;if(!V||!('yo'in V)||!s||c.d!==d)return;const b=abierta(s,c,V.yo);if(b&&b.t===a.t)contesta(c,b,-1)},Math.max(0,queda(a))+150)};
 const buenas=n=>n===1?'1 acierto':n+' aciertos';

 const J={id:'quiz',nombre:'El quiz',orden:8,PREG,TEMAS,RON,orden_:orden,puntos,aciertos,ops,bien,SEG,
  nuevo:()=>({r:{},pon:{},di:{}}),
  tipos:{
   /* [día, pregunta, respuesta]. La buena es siempre la 0; -1, se acabó el tiempo */
   r:{vale:x=>Array.isArray(x)&&x.length===3&&ent(x[0],1,PREG.length)&&ent(x[1],0,PREG[x[0]-1].length-1)&&ent(x[2],-1,3),
    pasa(s,e,c){const[d,q,o]=e.x;mete(s,e,c,d,0,q,o)}},
   /* lo mismo en las rondas por temas: [día, ronda, pregunta, respuesta] */
   t:{vale:x=>Array.isArray(x)&&x.length===4&&ent(x[0],1,TEMAS.length)&&ent(x[1],1,TEMAS[x[0]-1].length)&&ent(x[2],0,prg(x[0],x[1]).length-1)&&ent(x[3],-1,3),
    pasa(s,e,c){const[d,r,q,o]=e.x;mete(s,e,c,d,r,q,o)}},
   /* {q: pregunta, o: tres respuestas, b: la buena}. Una por persona y día */
   pon:{vale:x=>!!x&&typeof x==='object'&&es(x.q,5,120)&&Array.isArray(x.o)&&x.o.length===3&&x.o.every(t=>es(t,1,40))&&ent(x.b,0,2),
    pasa(s,e,c){if(c.d<1||Object.values(s.pon).some(z=>z.p===e.p&&z.d===c.d))return;const z=s.pon[e.i]={i:e.i,p:e.p,d:c.d,q:e.x.q.trim(),o:e.x.o.map(t=>t.trim()),b:e.x.b,caen:0};
     c.noticia(e,`pregunta en el quiz: <q>${esc_(z.q)}</q>`);
     /* respuestas de un reloj adelantado, que se han leído antes que la pregunta */
     const m=s.di[e.i]||{};delete m[e.p];for(const p in m)cobra(c,z,+p,m[p])}},
   di:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&ent(x[1],0,2),
    pasa(s,e,c){const[i,o]=e.x,z=s.pon[i],m=s.di[i]=s.di[i]||{};if(e.p in m||z&&z.p===e.p)return;m[e.p]=o;if(z)cobra(c,z,e.p,o)}}},
  escenas(s,c,d){if(d<1)return[];const l=c.gente.filter(p=>todo(r=>van(s,p,d,r),d)).map(p=>[p,aciertos(s,p,d)]).sort((a,b)=>b[1]-a[1]);if(!l.length)return[];
   const m=l[0][1],g=l.filter(x=>x[1]===m).map(x=>nom(x[0]));return[{t:'El quiz de hoy',html:m?`<p class="gran">${g.length>1?g.slice(0,-1).join(', ')+' y '+g.at(-1):g[0]}: ${buenas(m)} de ${total(d)}.</p>`:'<p class="gran">No ha acertado nadie. Impresionante.</p>',pts:l.map(x=>[x[0],puntos(s,x[0],d)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])}]},
  pend:(s,p)=>Object.values(s.pon).filter(z=>z.p!==p&&!(p in(s.di[z.i]||{}))),
  tarjeta(s,c,yo){const t='El quiz';if(c.fin)return{t,x:'Ya no quedan preguntas',toca:false};if(c.d<1)return{t,x:'Empieza el lunes 28',toca:false};
   const n=PREG[c.d-1].length-van(s,yo,c.d),f=J.pend(s,yo).length,k=RON(c.d).filter((_,r)=>!hecha(s,yo,c.d,r)).length;
   return n?{t,x:n<PREG[c.d-1].length?`Te quedan ${n}`:'Cinco rondas de preguntas',toca:true}:f?{t,x:f>1?`${f} preguntas de la familia`:'Una pregunta de la familia',toca:true}:{t,x:k?`Te ${k>1?'quedan':'queda'} ${k} ${k>1?'rondas':'ronda'}`:`Hoy, ${buenas(aciertos(s,yo,c.d))}`,toca:false}},
  pantalla(s,c,yo){
   if(c.fin||c.d<1)return`<section class="caja"><h2>El quiz</h2><p class="gran">${c.fin?'Se acabaron las preguntas.':'Empieza el lunes 28.'}</p></section>${c.fin?deTodos(s,c,yo):''}`;
   const d=c.d,a=abierta(s,c,yo);
   if(a){if(queda(a)<=0)setTimeout(()=>{const b=C&&abierta(C.est.quiz,C,V.yo);if(b)contesta(C,b,-1)},0);else vigila(a,d);const r=a.r||0,P=prg(d,r),n=van(s,yo,d,r);
    return`<section class="caja qz"><p class="cuenta">${RON(d)[r].n} · ${n+1} de ${P.length}</p><div class="qt"><i style="animation-duration:${SEG}s;animation-delay:-${((Date.now()-a.t)/1000).toFixed(2)}s"></i></div><p class="gran">${P[a.q][0]}</p><div class="ops">${ops(c.cod,yo,d,a.q,r).map(o=>`<button class="bt" data-a="quiz.toca" data-x="${a.q}:${o}">${P[a.q][o+1]}</button>`).join('')}</div></section>`}
   if(ver&&ver.d===d&&ver.q in mias(s,yo,d,ver.r)){const r=ver.r,P=prg(d,r),n=van(s,yo,d,r),p=P[ver.q],o=mias(s,yo,d,r)[ver.q];return`<section class="caja qz"><p class="cuenta">${RON(d)[r].n}: llevas ${buenas(bien(s,yo,d,r))}</p><p class="gran">${o===0?'¡Bien!':o<0?'¡Tiempo!':'Pues no.'}</p><p>${p[0]}</p><div class="qs"><b>${p[1]}</b><span>${p[5]}</span></div><button class="bt rojo" data-a="${n<P.length?'quiz.sigue':'quiz.fin'}" data-x="${r}">${n<P.length?`Siguiente (${n+1} de ${P.length})`:'Acabar la ronda'}</button></section>`}
   const reglas=U.reglas('quiz',{pasos:[`Elige una ronda: son diez preguntas, con <b>${SEG} segundos</b> para cada una.`,'Luego <b>pon tú una</b> sobre el viaje, y contesta las de los demás.'],puntos:[['+1','por cada acierto en la de Zaragoza'],['+1','por cada dos aciertos en las demás'],['+'+DE_LA_FAMILIA,'por acertar una de la familia'],['+'+CAE,`por cada uno que falle la tuya, hasta ${TOPE}`]],ojo:['No se puede repetir: vale lo primero que toques.','Las preguntas son iguales para todos. ¡No las digas en alto!','Mañana hay otras cinco rondas. Lo que dejes hoy se pierde al hacer la Gala.'].slice(0,d<2?3:2)});
   return`<section class="caja"><h2>El quiz</h2><p class="gran">${RON(d).every((_,r)=>hecha(s,yo,d,r))?`¡Todas hechas! ${aciertos(s,yo,d)} de ${total(d)}`:RON(d).some((_,r)=>van(s,yo,d,r))?'Elige otra ronda':'¿Por cuál empiezas?'}</p>
    <div class="qk">${RON(d).map((z,r)=>{const n=van(s,yo,d,r),l=z.P.length,ya=n===l;return`<button class="${ya?'ya':''}" data-a="quiz.sigue" data-x="${r}" ${ya?'disabled':''}><i aria-hidden="true">${z.e}</i><span><b>${z.n}</b><small>${ya?`${r?bien(s,yo,d,r)>>1:bien(s,yo,d)} puntos`.replace(/^1 puntos/,'1 punto'):n?`Te quedan ${l-n}`:r?'1 punto cada 2 aciertos':'1 punto por acierto'}</small></span><strong>${ya?`${bien(s,yo,d,r)}/${l}`:n?'Seguir':'Jugar'}</strong></button>`}).join('')}</div>${tabla(s,c,d)}${reglas}</section>${deTodos(s,c,yo)}`},
  haz:{
   sigue(x,s,c,yo){ver=null;const r=+x||0,q=siguiente(s,c,yo,r);if(q===undefined||abierta(s,c,yo))return U.pinta();pone({k:c.cod+'/'+yo+'/'+c.d,r,q,t:Date.now()});U.pinta();scrollTo(0,0)},
   fin(){ver=null;U.pinta();scrollTo(0,0)},
   toca(x,s,c,yo){const[q,o]=x.split(':').map(Number),a=abierta(s,c,yo);if(!a||a.q!==q)return;contesta(c,a,queda(a)>0?o:-1);scrollTo(0,0)},
   di(x,s,c,yo){const[i,o]=x.split(':'),z=s.pon[i];if(!z||yo in(s.di[i]||{}))return;U.apunta('quiz.di',[i,+o]);const ok=+o===z.b;U.hoja(`<h2>${ok?'¡Bien!':'Pues no'}</h2><p>${U.esc(z.q)}</p><p class="gran">${U.esc(z.o[z.b])}</p><button class="bt rojo" data-a="cierra">${ok?'¡Toma!':'Vale'}</button>`)},
   nueva(){U.hoja(`<h2>Tu pregunta</h2><form id="qz-f" class="qf" novalidate><label for="qz-q">Pregunta algo del viaje</label><textarea id="qz-q" rows="2" maxlength="120" placeholder="¿Quién se perdió en La Seo?">${U.esc(borr.q)}</textarea><fieldset><legend>Tres respuestas. Marca la buena</legend>${borr.o.map((t,k)=>`<div class="qr"><input type="radio" name="qz-b" value="${k}" ${borr.b===k?'checked':''} aria-label="La respuesta ${k+1} es la buena"><input type="text" id="qz-${k}" maxlength="40" autocomplete="off" value="${U.esc(t)}" aria-label="Respuesta ${k+1}"></div>`).join('')}</fieldset><p class="fallo" id="qz-e" role="alert"></p><button class="bt rojo">Ponerla</button><button type="button" class="min" data-a="cierra">Luego</button></form>`);
    const f=document.getElementById('qz-f'),v=k=>document.getElementById('qz-'+k).value;f.oninput=()=>{borr={q:v('q'),o:[v(0),v(1),v(2)],b:+f.elements['qz-b'].value}};
    f.onsubmit=e=>{e.preventDefault();f.oninput();const x={q:borr.q.trim(),o:borr.o.map(t=>t.trim()),b:borr.b},mal=t=>document.getElementById('qz-e').textContent=t;if(x.q.length<5)return mal('Escribe la pregunta.');if(x.o.some(t=>!t))return mal('Faltan respuestas: son tres.');if(new Set(x.o.map(t=>t.toLowerCase())).size<3)return mal('Hay dos respuestas iguales.');
     U.pregunta('¿La pones?',`«${U.esc(x.q)}» La buena: <b>${U.esc(x.o[x.b])}</b>. Después no se puede cambiar.`,'Ponerla',()=>{borr={q:'',o:['','',''],b:0};U.apunta('quiz.pon',x);U.toast('Puesta. A ver quién cae')})}}}};
 const esc_=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
 const tabla=(s,c,d)=>{const l=c.gente.filter(p=>RON(d).some((_,r)=>hecha(s,p,d,r))).sort((a,b)=>aciertos(s,b,d)-aciertos(s,a,d));return!l.length?'':`<h3>Aciertos de hoy</h3><ul class="qg">${l.map(p=>`<li>${U.cara(p)}<b>${U.nom(p)}</b><strong>${aciertos(s,p,d)}</strong></li>`).join('')}</ul>`};
 function deTodos(s,c,yo){const l=J.pend(s,yo),ya=Object.values(s.pon).filter(z=>c.fin||!l.includes(z)).reverse(),mia=Object.values(s.pon).some(z=>z.p===yo&&z.d===c.d);
  return`<section class="caja"><h2>Las de la familia</h2>${c.fin?'':l.map(z=>`<div class="qp"><p class="qa">${U.cara(z.p)}<span>${U.nom(z.p)} pregunta</span></p><p class="gran">${U.esc(z.q)}</p><div class="ops">${z.o.map((t,k)=>`<button class="bt" data-a="quiz.di" data-x="${z.i}:${k}">${U.esc(t)}</button>`).join('')}</div></div>`).join('')}
   ${mia||c.fin?'':`<p>¿Qué ha pasado hoy que no todos sepan? Pregúntalo.</p><button class="bt ${l.length?'':'rojo'}" data-a="quiz.nueva">Poner mi pregunta</button>`}
   ${ya.map(z=>{const m=s.di[z.i]||{},q=ok=>Object.keys(m).map(Number).filter(p=>(m[p]===z.b)===ok).map(U.nom).join(', ');return`<div class="qp ya"><p class="qa">${U.cara(z.p)}<span>${U.esc(z.q)}</span></p><p><b>${U.esc(z.o[z.b])}</b></p><small>${q(true)?`Aciertan: ${q(true)}. `:''}${q(false)?`Fallan: ${q(false)}.`:''}${Object.keys(m).length?'':'Aún no ha contestado nadie.'}</small></div>`}).join('')}${!ya.length&&c.fin?'<p>No hubo ninguna.</p>':''}</section>`}
 Viaje.juego(J);
})();
