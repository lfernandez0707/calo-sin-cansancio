/* El juzgado. Desde el 28: se denuncia una injusticia y se piden puntos; votan todos menos los implicados y se cumple con más de la mitad del jurado a favor.
   pide: {t, a, n, m}. t: 0, que me sumen; 1, que le quiten; 2, las dos cosas. a: los otros implicados (pierden n cada uno si t no es 0). n: puntos. m: qué ha pasado.
   voto: [denuncia, 1 o 0], cambia hasta que se decide. dice: [denuncia, defensa] de un implicado. retira: denuncia.
   El voto es secreto: se dice cuántos van, no quién. */
(()=>{
 const ID=/^[0-9a-f]{12}$/,PUNTOS=[5,10,15,20],AL_DIA=2,JURADO=2,LARGO=140,ent=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,txt=(t,a)=>typeof t==='string'&&t.trim().length>=a&&t.length<=LARGO;
 const nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),lista=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0],lim=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
 const jurado=(c,z)=>c.gente.filter(p=>p!==z.p&&!z.a.includes(p)),cada=z=>z.a.length>1?' a cada uno':'';
 const pide=z=>z.t===0?`que le den ${z.n} puntos`:z.t===1?`que le quiten ${z.n} puntos${z.a.length>1?' a cada uno':` a ${nom(z.a[0])}`}`:`${z.n} puntos para sí y ${z.n} menos para ${lista(z.a.map(nom))}`;
 const cuenta=(s,c,z)=>{const j=jurado(c,z),v=s.v[z.i]||{},si=j.filter(p=>v[p]===1).length,no=j.filter(p=>v[p]===0).length;return{j,si,no,faltan:j.filter(p=>!(p in v))}};
 const abiertas=s=>Object.values(s.D).filter(z=>!z.fin);
 const mias=(s,c,p)=>Object.values(s.D).filter(z=>z.p===p&&z.d===c.d&&z.fin!=='retirada').length;
 /* más de la mitad del jurado a favor, se cumple; en cuanto ya no se puede llegar, se archiva */
 const decide=(s,c,z,e)=>{if(z.fin)return;const{j,si,no}=cuenta(s,c,z);if(si*2<=j.length&&(j.length-no)*2>j.length)return;z.fin=si*2>j.length?'si':'no';z.df=c.d;z.si=si;z.no=no;z.pts={};
  if(z.fin==='si'){if(z.t!==1)z.pts[z.p]=c.suma(z.p,z.n,'Juicio');if(z.t)for(const a of z.a)z.pts[a]=c.suma(a,-z.n,'Juicio')}
  c.noticia(e,z.fin==='si'?`<b>gana el juicio</b>, ${si} a ${no}: ${pide(z)}`:`pierde el juicio, ${si} a ${no}. Todo se queda como estaba`,{p:z.p,pts:z.pts[z.p]||0})};

 Viaje.juego({id:'juicio',nombre:'El juzgado',orden:.5,PUNTOS,cuenta,abiertas,jurado,
  nuevo:()=>({D:{},v:{}}),
  tipos:{
   pide:{vale:x=>!!x&&typeof x==='object'&&ent(x.t,0,2)&&PUNTOS.includes(x.n)&&txt(x.m,5)&&Array.isArray(x.a)&&x.a.length<=4&&x.a.every(p=>Viaje.GENTE.includes(p))&&new Set(x.a).size===x.a.length&&(x.t===0||x.a.length>0),
    pasa(s,e,c){const{t,a,n,m}=e.x,z={i:e.i,p:e.p,t,a:[...a],n,m:m.trim(),d:c.d,h:e.t,fin:'',def:{}};if(c.d<1||a.includes(e.p)||a.some(p=>!c.gente.includes(p))||mias(s,c,e.p)>=AL_DIA||jurado(c,z).length<JURADO)return;
     s.D[e.i]=z;c.noticia(e,`${a.length?`denuncia a <b>${lista(a.map(nom))}</b>`:'pide justicia'}: <q>${lim(z.m)}</q> Pide ${pide(z)}`);decide(s,c,z,e)}},
   voto:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&(x[1]===0||x[1]===1),
    /* un reloj adelantado puede traer el voto antes que la denuncia: se guarda, y se mira al llegar */
    pasa(s,e,c){const z=s.D[e.x[0]];if(z&&(z.fin||!jurado(c,z).includes(e.p)))return;(s.v[e.x[0]]=s.v[e.x[0]]||{})[e.p]=e.x[1];if(z)decide(s,c,z,e)}},
   dice:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&txt(x[1],2),
    pasa(s,e,c){const z=s.D[e.x[0]];if(!z||z.fin||!z.a.includes(e.p)||e.p in z.def)return;z.def[e.p]=e.x[1].trim();c.noticia(e,`se defiende: <q>${lim(z.def[e.p])}</q>`)}},
   retira:{vale:x=>typeof x==='string'&&ID.test(x),pasa(s,e,c){const z=s.D[e.x];if(!z||z.fin||z.p!==e.p)return;z.fin='retirada';z.df=c.d;c.noticia(e,'retira su denuncia')}}},
  /* lo que siga sin decidir al acabar el viaje, se archiva */
  cierra(s,c,d){if(d===2)for(const z of abiertas(s)){z.fin='nada';z.df=d}},
  escenas(s,c,d){const l=Object.values(s.D).filter(z=>z.df===d&&(z.fin==='si'||z.fin==='no'));if(!l.length)return[];const n={};l.forEach(z=>Object.keys(z.pts).forEach(p=>n[p]=(n[p]||0)+z.pts[p]));
   /* las tres más votadas: la Gala no puede alargarse */
   const v=[...l].sort((a,b)=>(b.si+b.no)-(a.si+a.no)||b.n-a.n||a.h-b.h).slice(0,3);
   return[{t:'El juzgado',html:v.map(z=>`<p><b>${nom(z.p)}</b>${z.a.length?` contra <b>${lista(z.a.map(nom))}</b>`:''}: «${lim(z.m)}» <b>${z.fin==='si'?'Gana':'Pierde'}, ${z.si} a ${z.no}.</b></p>`).join(''),pts:Object.keys(n).map(Number).filter(p=>n[p]).sort((a,b)=>n[b]-n[a]).map(p=>[p,n[p]])}]},
  porVotar:(s,c,yo)=>c.fin?[]:abiertas(s).filter(z=>jurado(c,z).includes(yo)&&!(yo in(s.v[z.i]||{}))),
  tarjeta(s,c,yo){const t='El juzgado';if(c.fin)return{t,x:'Caso cerrado',toca:false};if(c.d<1)return{t,x:'Abre el lunes 28',toca:false};const v=this.porVotar(s,c,yo).length,mal=abiertas(s).filter(z=>z.a.includes(yo)&&!(yo in z.def)).length,n=abiertas(s).length;
   return v?{t,x:v>1?`${v} juicios esperan tu voto`:'Un juicio espera tu voto',toca:true}:mal?{t,x:'¡Te han denunciado! Defiéndete',toca:true}:{t,x:n?`${n} ${n>1?'juicios':'juicio'} en marcha`:'¿Una injusticia? Denúnciala',toca:false}},
  pantalla(s,c,yo){
   if(c.d<1)return'<section class="caja"><h2>El juzgado</h2><p class="gran">Abre el lunes 28.</p></section>';
   const ab=c.fin?[]:abiertas(s).sort((a,b)=>jurado(c,b).includes(yo)-jurado(c,a).includes(yo)||a.h-b.h),ya=Object.values(s.D).filter(z=>z.fin).reverse(),q=AL_DIA-mias(s,c,yo);
   return`${ab.map(z=>caso(s,c,z,yo)).join('')}
    ${c.fin?'':`<section class="caja"><h2>¿Una injusticia?</h2><p>Cuéntala, pide puntos y que decidan los demás.</p>${q>0?`<button class="bt ${ab.length?'':'rojo'}" data-a="juicio.nueva" ${c.gente.length<3?'disabled':''}>Poner una denuncia</button><p class="nota">${q>1?`Hoy te quedan ${q}.`:'Hoy te queda una.'}</p>`:'<p class="cuenta">Hoy ya has puesto tus dos denuncias.</p>'}
    ${U.reglas('juicio',{pasos:['Cuenta qué ha pasado y <b>señala a los implicados</b>.','Pide que <b>te sumen</b>, que <b>les quiten</b> o las dos cosas.','Votan todos <b>menos los implicados</b>. Con más de la mitad a favor, se cumple.'],ojo:['El voto es secreto: se ve cuántos van, no de quién son.','Los denunciados pueden defenderse por escrito.','Cada persona puede poner dos denuncias al día.']})}</section>`}
    ${ya.length?`<section class="caja"><h2>Casos cerrados</h2>${ya.map(z=>`<div class="ju-ya"><p class="qa">${U.cara(z.p)}<span>${lim(z.m)}</span></p><small>${{si:`Gana, ${z.si} a ${z.no}: ${pide(z)}.`,no:`Pierde, ${z.si} a ${z.no}.`,retirada:'La retiró.',nada:'Se quedó sin votos suficientes.'}[z.fin]}</small></div>`).join('')}</section>`:''}`},
  haz:{
   nueva(x,s,c,yo){if(mias(s,c,yo)>=AL_DIA)return;const g=c.gente.filter(p=>p!==yo);borr.a=borr.a.filter(p=>g.includes(p));
    U.hoja(`<h2>Tu denuncia</h2><form id="ju-f" class="juf" novalidate><label for="ju-m">¿Qué ha pasado?</label><textarea id="ju-m" rows="3" maxlength="${LARGO}" placeholder="Se comió mi última croqueta sin preguntar">${U.esc(borr.m)}</textarea>
     <fieldset><legend>¿Quién está implicado?</legend><p>No podrán votar.</p><div class="juc">${g.map(p=>`<label><input type="checkbox" name="ju-a" value="${p}" ${borr.a.includes(p)?'checked':''}>${U.cara(p)}<b>${U.nom(p)}</b></label>`).join('')}</div></fieldset>
     <fieldset><legend>¿Qué pides?</legend><div class="juq">${['Que me sumen','Que le quiten','Las dos cosas'].map((t,k)=>`<label><input type="radio" name="ju-t" value="${k}" ${borr.t===k?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>
     <fieldset><legend>¿Cuántos puntos?</legend><div class="juq cua">${PUNTOS.map(n=>`<label><input type="radio" name="ju-n" value="${n}" ${borr.n===n?'checked':''}><span>${n}</span></label>`).join('')}</div></fieldset>
     <p class="fallo" id="ju-e" role="alert"></p><button class="bt rojo">Llevarlo a juicio</button><button type="button" class="min" data-a="cierra">Mejor no</button></form>`);
    const f=document.getElementById('ju-f'),mal=t=>document.getElementById('ju-e').textContent=t;f.oninput=()=>{borr={m:f.elements['ju-m'].value,a:[...f.querySelectorAll('[name=ju-a]:checked')].map(i=>+i.value),t:+f.elements['ju-t'].value,n:+f.elements['ju-n'].value}};
    f.onsubmit=e=>{e.preventDefault();f.oninput();const z={t:borr.t,a:borr.a,n:borr.n,m:borr.m.replace(/\s+/g,' ').trim()},j=c.gente.length-1-z.a.length;if(z.m.length<5)return mal('Cuenta qué ha pasado.');if(z.t&&!z.a.length)return mal('Falta decir a quién se le quitan.');if(z.a.length>4||j<JURADO)return mal('Tienen que quedar al menos dos personas para votar.');
     borr={m:'',a:[],t:2,n:10};U.cierra();U.apunta('juicio.pide',z);U.toast('Denuncia puesta. Que vote el jurado');scrollTo(0,0)}},
   si(x){U.apunta('juicio.voto',[x,1]);U.toast('Voto guardado: a favor')},
   no(x){U.apunta('juicio.voto',[x,0]);U.toast('Voto guardado: en contra')},
   defensa(x,s,c,yo){const z=s.D[x];if(!z||z.fin||!z.a.includes(yo)||yo in z.def)return;U.hoja(`<h2>Tu defensa</h2><p>${lim(z.m)}</p><form id="ju-d" class="juf" novalidate><label for="ju-t">¿Qué tienes que decir?</label><textarea id="ju-t" rows="3" maxlength="${LARGO}" placeholder="Llevaba diez minutos sola en el plato"></textarea><button class="bt rojo">Declarar</button><button type="button" class="min" data-a="cierra">Luego</button></form>`);
    document.getElementById('ju-d').onsubmit=e=>{e.preventDefault();const t=document.getElementById('ju-t').value.replace(/\s+/g,' ').trim();if(t.length<2)return U.toast('Escribe algo');U.cierra();U.apunta('juicio.dice',[x,t])}},
   retira(x,s,c,yo){const z=s.D[x];if(!z||z.fin||z.p!==yo)return;U.pregunta('¿Retirar la denuncia?','Se acaba el juicio y nadie gana ni pierde nada.','Retirarla',()=>U.apunta('juicio.retira',x))}}});
 let borr={m:'',a:[],t:2,n:10};
 function caso(s,c,z,yo){const{j,si,no,faltan}=cuenta(s,c,z),v=(s.v[z.i]||{})[yo],voto=j.includes(yo),nec=Math.floor(j.length/2)+1;
  return`<section class="caja ju"><p class="cuenta">${z.p===yo?'Tu denuncia':z.a.includes(yo)?'¡Te han denunciado!':voto&&v===undefined?'Te toca votar':'En juicio'}</p>
   <div class="juv"><span>${U.cara(z.p)}<b>${U.nom(z.p)}</b></span>${z.a.length?`<i>contra</i><span class="jua">${z.a.map(p=>`<span>${U.cara(p)}<b>${U.nom(p)}</b></span>`).join('')}</span>`:''}</div>
   <p class="jum">«${lim(z.m)}»</p>${Object.keys(z.def).map(p=>`<p class="jud"><b>${U.nom(+p)}:</b> «${lim(z.def[p])}»</p>`).join('')}
   <p>Pide <b>${pide(z)}</b>.</p>
   ${voto?`<div class="dos"><button class="bt ${v===undefined||v===1?'rojo':''}" data-a="juicio.si" data-x="${z.i}" ${v===1?'aria-pressed="true"':''}>${v===1?'✓ ':''}A favor</button><button class="bt ${v===0?'rojo':''}" data-a="juicio.no" data-x="${z.i}" ${v===0?'aria-pressed="true"':''}>${v===0?'✓ ':''}En contra</button></div>`:''}
   <div class="jub" role="img" aria-label="${si} a favor y ${no} en contra, de ${j.length}">${j.map((_,k)=>`<i class="${k<si?'si':k>=j.length-no?'no':''}"></i>`).join('')}</div><p class="nota">${si} a favor, ${no} en contra. Hacen falta ${nec} de ${j.length}.${faltan.length?` ${faltan.length>1?'Faltan':'Falta'} ${lista(faltan.map(p=>p===yo?'tú':U.nom(p)))}.`:''}</p>
   ${z.a.includes(yo)&&!(yo in z.def)?`<button class="bt rojo" data-a="juicio.defensa" data-x="${z.i}">Defenderme</button>`:''}${z.p===yo?`<button class="min" data-a="juicio.retira" data-x="${z.i}">Retirar la denuncia</button>`:''}</section>`}
})();
