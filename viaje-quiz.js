/* El quiz: diez preguntas de Zaragoza al día (28 y 29), las mismas para todos y en otro orden, y una pregunta que pone cada uno.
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
 const cl=(d,q)=>d+'/'+q,nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),es=(x,a,b)=>typeof x==='string'&&x.trim().length>=a&&x.length<=b,ent=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 const orden=(cod,p,d)=>Viaje.mezcla([cod,'quiz',d,p].join('/'),PREG[d-1].length),ops=(cod,p,d,q)=>Viaje.mezcla([cod,'quizo',d,q,p].join('/'),4);
 const mias=(s,p,d)=>s.r[p]&&s.r[p][d]||{},bien=(s,p,d)=>Object.values(mias(s,p,d)).filter(o=>o===0).length;
 const cobra=(c,z,p,o)=>{if(o===z.b)c.suma(p,DE_LA_FAMILIA,'Quiz');else if(z.caen<TOPE){z.caen++;c.suma(z.p,CAE,'Quiz')}};

 /* ---- lo que pasa en este móvil: qué pregunta está abierta y desde cuándo. Se guarda, para que recargar no dé más tiempo ---- */
 const G='calo-quiz';let aqui=null,ver=null,reloj=0,borr={q:'',o:['','',''],b:0};
 const lee=()=>{if(!aqui)try{aqui=JSON.parse(localStorage.getItem(G))}catch(e){}return aqui},pone=x=>{aqui=x;try{x?localStorage.setItem(G,JSON.stringify(x)):localStorage.removeItem(G)}catch(e){}};
 const abierta=(s,c,yo)=>{const a=lee();return a&&a.k===c.cod+'/'+yo+'/'+c.d&&!(a.q in mias(s,yo,c.d))?a:null};
 const siguiente=(s,c,yo)=>orden(c.cod,yo,c.d).find(q=>!(q in mias(s,yo,c.d)));
 const queda=a=>SEG*1000-(Date.now()-a.t);
 const contesta=(c,q,o)=>{clearTimeout(reloj);ver={d:c.d,q,o};pone(null);U.apunta('quiz.r',[c.d,q,o])};
 /* al acabarse el tiempo se apunta en blanco, esté en la pantalla que esté */
 const vigila=(a,d)=>{clearTimeout(reloj);reloj=setTimeout(()=>{const c=C,s=c&&c.est.quiz;if(!V||!('yo'in V)||!s||c.d!==d)return;const b=abierta(s,c,V.yo);if(b&&b.q===a.q)contesta(c,b.q,-1)},Math.max(0,queda(a))+150)};
 const buenas=n=>n===1?'1 acierto':n+' aciertos';

 const J={id:'quiz',nombre:'El quiz',orden:8,PREG,orden_:orden,ops,bien,SEG,
  nuevo:()=>({r:{},pon:{},di:{}}),
  tipos:{
   /* [día, pregunta, respuesta]. La buena es siempre la 0; -1, se acabó el tiempo */
   r:{vale:x=>Array.isArray(x)&&x.length===3&&ent(x[0],1,PREG.length)&&ent(x[1],0,PREG[x[0]-1].length-1)&&ent(x[2],-1,3),
    pasa(s,e,c){const[d,q,o]=e.x;if(d!==c.d)return;const m=(s.r[e.p]=s.r[e.p]||{}),h=m[d]=m[d]||{};if(q in h)return;h[q]=o;if(o===0)c.suma(e.p,1,'Quiz');
     if(Object.keys(h).length===PREG[d-1].length){const n=bien(s,e.p,d);c.noticia(e,`ha terminado el quiz de hoy: <b>${n} de ${PREG[d-1].length}</b>`,{pts:n})}}},
   /* {q: pregunta, o: tres respuestas, b: la buena}. Una por persona y día */
   pon:{vale:x=>!!x&&typeof x==='object'&&es(x.q,5,120)&&Array.isArray(x.o)&&x.o.length===3&&x.o.every(t=>es(t,1,40))&&ent(x.b,0,2),
    pasa(s,e,c){if(c.d<1||Object.values(s.pon).some(z=>z.p===e.p&&z.d===c.d))return;const z=s.pon[e.i]={i:e.i,p:e.p,d:c.d,q:e.x.q.trim(),o:e.x.o.map(t=>t.trim()),b:e.x.b,caen:0};
     c.noticia(e,`pregunta en el quiz: <q>${esc_(z.q)}</q>`);
     /* respuestas de un reloj adelantado, que se han leído antes que la pregunta */
     const m=s.di[e.i]||{};delete m[e.p];for(const p in m)cobra(c,z,+p,m[p])}},
   di:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&ent(x[1],0,2),
    pasa(s,e,c){const[i,o]=e.x,z=s.pon[i],m=s.di[i]=s.di[i]||{};if(e.p in m||z&&z.p===e.p)return;m[e.p]=o;if(z)cobra(c,z,e.p,o)}}},
  escenas(s,c,d){if(d<1)return[];const l=c.gente.filter(p=>Object.keys(mias(s,p,d)).length).map(p=>[p,bien(s,p,d)]).sort((a,b)=>b[1]-a[1]);if(!l.length)return[];
   const m=l[0][1],g=l.filter(x=>x[1]===m).map(x=>nom(x[0]));return[{t:'El quiz de hoy',html:m?`<p class="gran">${g.length>1?g.slice(0,-1).join(', ')+' y '+g.at(-1):g[0]}: ${buenas(m)} de ${PREG[d-1].length}.</p>`:'<p class="gran">No ha acertado nadie. Impresionante.</p>',pts:l.filter(x=>x[1])}]},
  pend:(s,p)=>Object.values(s.pon).filter(z=>z.p!==p&&!(p in(s.di[z.i]||{}))),
  tarjeta(s,c,yo){const t='El quiz';if(c.fin)return{t,x:'Ya no quedan preguntas',toca:false};if(c.d<1)return{t,x:'Empieza el lunes 28',toca:false};
   const n=PREG[c.d-1].length-Object.keys(mias(s,yo,c.d)).length,f=J.pend(s,yo).length;
   return n?{t,x:n<PREG[c.d-1].length?`Te quedan ${n}`:'Diez preguntas de Zaragoza',toca:true}:f?{t,x:f>1?`${f} preguntas de la familia`:'Una pregunta de la familia',toca:true}:{t,x:`Hoy, ${buenas(bien(s,yo,c.d))}`,toca:false}},
  pantalla(s,c,yo){
   if(c.fin||c.d<1)return`<section class="caja"><h2>El quiz</h2><p class="gran">${c.fin?'Se acabaron las preguntas.':'Empieza el lunes 28.'}</p></section>${c.fin?deTodos(s,c,yo):''}`;
   const d=c.d,P=PREG[d-1],m=mias(s,yo,d),n=Object.keys(m).length,a=abierta(s,c,yo);
   if(a){if(queda(a)<=0)setTimeout(()=>{const b=C&&abierta(C.est.quiz,C,V.yo);if(b)contesta(C,b.q,-1)},0);else vigila(a,d);
    return`<section class="caja qz"><p class="cuenta">Pregunta ${n+1} de ${P.length}</p><div class="qt"><i style="animation-duration:${SEG}s;animation-delay:-${((Date.now()-a.t)/1000).toFixed(2)}s"></i></div><p class="gran">${P[a.q][0]}</p><div class="ops">${ops(c.cod,yo,d,a.q).map(o=>`<button class="bt" data-a="quiz.toca" data-x="${a.q}:${o}">${P[a.q][o+1]}</button>`).join('')}</div></section>`}
   if(ver&&ver.d===d&&ver.q in m){const p=P[ver.q],o=m[ver.q];return`<section class="caja qz"><p class="cuenta">Llevas ${buenas(bien(s,yo,d))}</p><p class="gran">${o===0?'¡Bien!':o<0?'¡Tiempo!':'Pues no.'}</p><p>${p[0]}</p><div class="qs"><b>${p[1]}</b><span>${p[5]}</span></div><button class="bt rojo" data-a="${n<P.length?'quiz.sigue':'quiz.fin'}">${n<P.length?'Siguiente pregunta':'Ver cómo he quedado'}</button></section>`}
   const reglas=U.reglas('quiz',{pasos:[`Contesta diez preguntas. Tienes <b>${SEG} segundos</b> para cada una.`,'Luego <b>pon tú una</b> sobre el viaje, y contesta las de los demás.'],puntos:[['+1','por cada acierto'],['+'+DE_LA_FAMILIA,'por acertar una de la familia'],['+'+CAE,`por cada uno que falle la tuya, hasta ${TOPE}`]],ojo:['No se puede repetir: vale lo primero que toques.','Las preguntas son iguales para todos. ¡No las digas en alto!','Mañana hay otras diez. Las que dejes hoy se pierden al hacer la Gala.'].slice(0,d<2?3:2)});
   return`<section class="caja"><h2>El quiz</h2>${n<P.length?`<p class="gran">${n?`Te quedan ${P.length-n} preguntas`:'¿Cuánto sabes de Zaragoza?'}</p><button class="bt rojo" data-a="quiz.sigue">${n?'Seguir':'Empezar'}</button>`:`<p class="gran">Has acertado ${bien(s,yo,d)} de ${P.length}</p>${tabla(s,c,d)}`}${reglas}</section>${deTodos(s,c,yo)}`},
  haz:{
   sigue(x,s,c,yo){ver=null;const q=siguiente(s,c,yo);if(q===undefined||abierta(s,c,yo))return U.pinta();pone({k:c.cod+'/'+yo+'/'+c.d,q,t:Date.now()});U.pinta();scrollTo(0,0)},
   fin(){ver=null;U.pinta();scrollTo(0,0)},
   toca(x,s,c,yo){const[q,o]=x.split(':').map(Number),a=abierta(s,c,yo);if(!a||a.q!==q)return;contesta(c,q,queda(a)>0?o:-1);scrollTo(0,0)},
   di(x,s,c,yo){const[i,o]=x.split(':'),z=s.pon[i];if(!z||yo in(s.di[i]||{}))return;U.apunta('quiz.di',[i,+o]);const ok=+o===z.b;U.hoja(`<h2>${ok?'¡Bien!':'Pues no'}</h2><p>${U.esc(z.q)}</p><p class="gran">${U.esc(z.o[z.b])}</p><button class="bt rojo" data-a="cierra">${ok?'¡Toma!':'Vale'}</button>`)},
   nueva(){U.hoja(`<h2>Tu pregunta</h2><form id="qz-f" class="qf" novalidate><label for="qz-q">Pregunta algo del viaje</label><textarea id="qz-q" rows="2" maxlength="120" placeholder="¿Quién se perdió en La Seo?">${U.esc(borr.q)}</textarea><fieldset><legend>Tres respuestas. Marca la buena</legend>${borr.o.map((t,k)=>`<div class="qr"><input type="radio" name="qz-b" value="${k}" ${borr.b===k?'checked':''} aria-label="La respuesta ${k+1} es la buena"><input type="text" id="qz-${k}" maxlength="40" autocomplete="off" value="${U.esc(t)}" aria-label="Respuesta ${k+1}"></div>`).join('')}</fieldset><p class="fallo" id="qz-e" role="alert"></p><button class="bt rojo">Ponerla</button><button type="button" class="min" data-a="cierra">Luego</button></form>`);
    const f=document.getElementById('qz-f'),v=k=>document.getElementById('qz-'+k).value;f.oninput=()=>{borr={q:v('q'),o:[v(0),v(1),v(2)],b:+f.elements['qz-b'].value}};
    f.onsubmit=e=>{e.preventDefault();f.oninput();const x={q:borr.q.trim(),o:borr.o.map(t=>t.trim()),b:borr.b},mal=t=>document.getElementById('qz-e').textContent=t;if(x.q.length<5)return mal('Escribe la pregunta.');if(x.o.some(t=>!t))return mal('Faltan respuestas: son tres.');if(new Set(x.o.map(t=>t.toLowerCase())).size<3)return mal('Hay dos respuestas iguales.');
     U.pregunta('¿La pones?',`«${U.esc(x.q)}» La buena: <b>${U.esc(x.o[x.b])}</b>. Después no se puede cambiar.`,'Ponerla',()=>{borr={q:'',o:['','',''],b:0};U.apunta('quiz.pon',x);U.toast('Puesta. A ver quién cae')})}}}};
 const esc_=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
 const tabla=(s,c,d)=>{const l=c.gente.filter(p=>Object.keys(mias(s,p,d)).length===PREG[d-1].length).sort((a,b)=>bien(s,b,d)-bien(s,a,d));return`<ul class="qg">${l.map(p=>`<li>${U.cara(p)}<b>${U.nom(p)}</b><strong>${bien(s,p,d)}</strong></li>`).join('')}</ul>`};
 function deTodos(s,c,yo){const l=J.pend(s,yo),ya=Object.values(s.pon).filter(z=>c.fin||!l.includes(z)).reverse(),mia=Object.values(s.pon).some(z=>z.p===yo&&z.d===c.d);
  return`<section class="caja"><h2>Las de la familia</h2>${c.fin?'':l.map(z=>`<div class="qp"><p class="qa">${U.cara(z.p)}<span>${U.nom(z.p)} pregunta</span></p><p class="gran">${U.esc(z.q)}</p><div class="ops">${z.o.map((t,k)=>`<button class="bt" data-a="quiz.di" data-x="${z.i}:${k}">${U.esc(t)}</button>`).join('')}</div></div>`).join('')}
   ${mia||c.fin?'':`<p>¿Qué ha pasado hoy que no todos sepan? Pregúntalo.</p><button class="bt ${l.length?'':'rojo'}" data-a="quiz.nueva">Poner mi pregunta</button>`}
   ${ya.map(z=>{const m=s.di[z.i]||{},q=ok=>Object.keys(m).map(Number).filter(p=>(m[p]===z.b)===ok).map(U.nom).join(', ');return`<div class="qp ya"><p class="qa">${U.cara(z.p)}<span>${U.esc(z.q)}</span></p><p><b>${U.esc(z.o[z.b])}</b></p><small>${q(true)?`Aciertan: ${q(true)}. `:''}${q(false)?`Fallan: ${q(false)}.`:''}${Object.keys(m).length?'':'Aún no ha contestado nadie.'}</small></div>`}).join('')}${!ya.length&&c.fin?'<p>No hubo ninguna.</p>':''}</section>`}
 Viaje.juego(J);
})();
