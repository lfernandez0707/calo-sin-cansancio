/* El bingo del cuñado. Desde el 28: un cartón de nueve por persona y día, distinto para cada uno.
   oye: [día, frase, quién]. Se marca en silencio y se puede quitar; quién es -1 si no es de la familia.
   linea y pleno: cantar. Son las que dan puntos y las que se pueden discutir; valen si todas sus casillas siguen marcadas. */
(()=>{
 /* entran en el sorteo de los cartones: no cambiar cuántas hay ni su orden durante el viaje */
 const FACIL=['«Yo ya lo sabía»','«Aquí no hay quien aparque»','«Eso te lo hago yo»','«¿Falta mucho?»','«Qué frío hace»','«Tengo hambre»','«Me queda poca batería»','«Haz otra, que he salido mal»','«Una foto y seguimos»','«Esto antes costaba la mitad»','«Por aquí se llega antes»','«Tengo que ir al baño»','«¿Nos sentamos un rato?»','«No me cabe nada más»','«¿Cuál es la clave del wifi?»','«Te lo digo yo»','«¿Dónde está…?»','«Venga, que es tarde»','«A mí ponme lo mismo»','«Esperad, que falta gente»'],
  MEDIO=['«Yo de esto entiendo»','«Eso es para turistas»','«Si lo sé, no vengo»','«La última y nos vamos»','«Invito yo»','«Donde esté una tortilla…»','«En mi época…»','«Yo conduzco mejor»','Repasa la cuenta','Se equivoca de calle','Se queda dormido','Se ríe solo con el móvil','Se deja algo olvidado','Habla con un perro','Canta por la calle','Cuenta otra vez lo mismo'],
  RARO=['Baila la jota','Tropieza','Se mancha comiendo','Le cambia el nombre a alguien','Saluda a quien no conoce','Lleva algo del revés','Da una clase de historia','Regatea un precio','Imita a otro de la familia','Pide algo y le traen otra cosa','Se choca con algo','Habla en inglés sin venir a cuento'];
 const N=[FACIL,MEDIO,RARO],TOCAN=[4,3,2],FRASES=N.flat(),DE=[0,FACIL.length,FACIL.length+MEDIO.length],LINEAS=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],LINEA=2,PRIMERA=2,PLENO=6;
 const ent=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),lista=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0];
 /* las nueve de cada uno: de cada nivel, unas para el 28 y las siguientes para el 29, así no se repiten */
 const carton=(cod,p,d)=>Viaje.mezcla([cod,'bingo',d,p].join('/'),N.flatMap((l,k)=>Viaje.mezcla([cod,'bingos',k,p].join('/'),l.length).slice((d-1)*TOCAN[k],d*TOCAN[k]).map(i=>DE[k]+i)));
 const de=(s,p,d)=>(s.m[d]||{})[p]||{},cant=(s,p,d)=>(s.l[d]||{})[p]||[],hechas=(s,c,p,d)=>{const k=carton(c.cod,p,d),m=de(s,p,d);return LINEAS.map((l,i)=>l.every(x=>k[x]in m)?i:-1).filter(i=>i>=0)};
 const lleno=(s,c,p,d)=>carton(c.cod,p,d).every(f=>f in de(s,p,d)),canta=(s,c,p,d)=>hechas(s,c,p,d).filter(i=>!cant(s,p,d).includes(i)),frases=(c,p,d,i)=>{const k=carton(c.cod,p,d);return lista(LINEAS[i].map(x=>FRASES[k[x]]))};
 const cobra=(s,c,p,n)=>{const v=c.suma(p,n,'Bingo'),q=s.g[c.d]=s.g[c.d]||{};q[p]=(q[p]||0)+v};

 Viaje.juego({id:'bingo',nombre:'El bingo',orden:8.2,FRASES,LINEAS,carton,canta,LINEA,PRIMERA,PLENO,
  nuevo:()=>({m:{},l:{},g:{},pri:{},pl:{}}),
  tipos:{
   oye:{quita:true,vale:x=>Array.isArray(x)&&x.length===3&&ent(x[0],1,2)&&ent(x[1],0,FRASES.length-1)&&(x[2]===-1||Viaje.GENTE.includes(x[2])),
    pasa(s,e,c){const[d,f,q]=e.x;if(d!==c.d||q===e.p||!carton(c.cod,e.p,d).includes(f))return;const m=(s.m[d]=s.m[d]||{}),y=m[e.p]=m[e.p]||{};if(!(f in y))y[f]={q,i:e.i}}},
   linea:{duda:true,vale:x=>Array.isArray(x)&&x.length===2&&ent(x[0],1,2)&&ent(x[1],0,LINEAS.length-1),dice:(e,c)=>`ha cantado línea en el bingo: ${frases(c,e.p,e.x[0],e.x[1])}`,
    pasa(s,e,c){const[d,i]=e.x;if(d!==c.d||!canta(s,c,e.p,d).includes(i))return;const l=(s.l[d]=s.l[d]||{});(l[e.p]=l[e.p]||[]).push(i);const pri=!(d in s.pri);if(pri)s.pri[d]=e.p;cobra(s,c,e.p,LINEA+(pri?PRIMERA:0));
     c.noticia(e,`canta <b>línea</b> en el bingo${pri?', la primera del día':''}: ${frases(c,e.p,d,i)}`)}},
   pleno:{duda:true,vale:x=>ent(x,1,2),dice:()=>'ha cantado bingo',
    pasa(s,e,c){const d=e.x,y=s.pl[d]=s.pl[d]||[];if(d!==c.d||y.includes(e.p)||!lleno(s,c,e.p,d))return;y.push(e.p);cobra(s,c,e.p,PLENO);c.noticia(e,'canta <b>¡BINGO!</b> con el cartón lleno')}}},
  /* a quién se le han oído más cosas ese día, contando a todos */
  escenas(s,c,d){if(d<1)return[];const n={},v={};for(const p of c.gente)for(const f in de(s,p,d)){const q=de(s,p,d)[f].q;if(q>=0&&!((v[q]=v[q]||[]).includes(f))){v[q].push(f);n[q]=(n[q]||0)+1}}
   const g=s.g[d]||{},pts=Object.keys(g).map(Number).filter(p=>g[p]).sort((a,b)=>g[b]-g[a]).map(p=>[p,g[p]]),m=Math.max(0,...Object.values(n)),mas=Object.keys(n).map(Number).filter(p=>n[p]===m);if(!m&&!pts.length)return[];
   /* con empate de muchos no hay nada que contar */
   const f=mas.length===1?v[mas[0]]:[],ej=f.length?FRASES[f[Viaje.sorteo([c.cod,'bingoe',d].join('/'),f.length)]]:'';
   return[{t:'El bingo del cuñado',html:(d in s.pri?`<p>La primera línea la cantó <b>${nom(s.pri[d])}</b>.</p>`:'<p>Hoy nadie ha cantado línea.</p>')+(m>1&&mas.length<4?`<p class="gran">Y a quien más se le ha oído: ${lista(mas.map(nom))}, con ${m} casillas.</p>${ej?`<p>Por ejemplo: ${ej}.</p>`:''}`:''),pts}]},
  tarjeta(s,c,yo){const t='El bingo';if(c.fin)return{t,x:'Se acabaron los cartones',toca:false};if(c.d<1)return{t,x:'Empieza el lunes 28',toca:false};const n=Object.keys(de(s,yo,c.d)).length,k=canta(s,c,yo,c.d).length;
   return k||lleno(s,c,yo,c.d)&&!(s.pl[c.d]||[]).includes(yo)?{t,x:'¡Tienes algo que cantar!',toca:true}:{t,x:n?`Llevas ${n} de 9`:'Tu cartón de hoy está sin estrenar',toca:!n}},
  pantalla(s,c,yo){
   if(c.fin||c.d<1)return`<section class="caja"><h2>El bingo</h2><p class="gran">${c.fin?'Se acabaron los cartones.':'Empieza el lunes 28.'}</p></section>`;
   const d=c.d,k=carton(c.cod,yo,d),m=de(s,yo,d),nl=canta(s,c,yo,d),bi=lleno(s,c,yo,d)&&!(s.pl[d]||[]).includes(yo),en=new Set(cant(s,yo,d).flatMap(i=>LINEAS[i])),n=k.filter(f=>f in m).length;
   const otros=c.gente.filter(p=>p!==yo).map(p=>[p,Object.keys(de(s,p,d)).length,cant(s,p,d).length]).filter(x=>x[1]).sort((a,b)=>b[2]-a[2]||b[1]-a[1]);
   return`<section class="caja bg"><h2>${n===9?'¡Cartón lleno!':'Caza estas frases'}</h2><p>Cuando pase algo de esto, tócalo.</p><div class="bgc">${k.map((f,x)=>`<button class="${f in m?'si':''} ${en.has(x)?'ln':''}" data-a="bingo.toca" data-x="${f}" ${f in m?'aria-pressed="true"':''}><span>${FRASES[f]}</span>${f in m?`<i>${m[f].q>=0?U.cara(m[f].q):'✓'}</i>`:''}</button>`).join('')}</div>
    ${bi&&!nl.length?'<button class="bt rojo" data-a="bingo.pleno">¡BINGO!</button>':nl.length?`<button class="bt rojo" data-a="bingo.canta" data-x="${nl[0]}">¡Cantar línea!</button>`:''}
    ${otros.length?`<h3>Los demás, hoy</h3><ul class="qg">${otros.map(([p,a,b])=>`<li>${U.cara(p)}<b>${U.nom(p)}</b><small>${b?`${b} ${b>1?'líneas':'línea'}`:`${a} de 9`}</small></li>`).join('')}</ul>`:''}
    ${U.reglas('bingo',{pasos:['Tu cartón es <b>solo tuyo</b>. No lo enseñes.','Cuando alguien diga o haga una, <b>tócala</b> y di quién ha sido.','Con tres en raya, canta <b>línea</b>. ¡En voz alta!'],puntos:[['+'+LINEA,'por cada línea'],['+'+PRIMERA,'más por la primera del día'],['+'+PLENO,'por el cartón lleno']],ojo:['No vale que lo hagas tú.','Vale tirar de la lengua, pero no pedir que lo digan.','Si no se lo creen, te pueden decir «¡Mentira!».',...(d<2?['Mañana hay otro cartón, con otras frases.']:[])]})}</section>`},
  haz:{
   toca(x,s,c,yo){const f=+x,y=de(s,yo,c.d)[f];if(y)return cant(s,yo,c.d).some(i=>LINEAS[i].some(k=>carton(c.cod,yo,c.d)[k]===f))?U.toast('Ya has cantado línea con esta'):U.pregunta('¿La quitas?',FRASES[f],'Quitarla',()=>U.deshaz(y.i));
    U.elige('¿Quién ha sido?',FRASES[f],c.gente.filter(p=>p!==yo),q=>pon(c,f,q));const b=document.createElement('button');b.className='bt';b.textContent='Otra persona';b.onclick=()=>{U.cierra();pon(c,f,-1)};document.querySelector('#hoja .caras').after(b)},
   canta(x,s,c){const n=U.apunta('bingo.linea',[c.d,+x]);U.toast(n?'¡Línea! Dilo bien alto':'Esa ya no vale')},
   pleno(x,s,c){U.apunta('bingo.pleno',c.d);U.toast('¡BINGO!')}}});
 const pon=(c,f,q)=>{U.apunta('bingo.oye',[c.d,f,q]);if(navigator.vibrate)navigator.vibrate(30)};
})();
