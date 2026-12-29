/* Misión secreta: hacer algo con un desconocido sin que los demás sepan que es una misión. Una al día. Cómo se hace un juego: docs/viaje.md
   El 27 la elegía el móvil entre las 50 primeras. Desde el 28 salen de las 28 últimas, todas igual de difíciles y posibles en cualquier sitio:
   cada persona tiene la suya y una de repuesto, y no se repite ninguna.
   El 29, a petición de la familia, son entre los que juegan (las 14 últimas) y no con desconocidos. */
(()=>{
 /* su número se guarda en los móviles: añadir solo por el final. Con educación, sin gastar, sin mentir sobre uno mismo y sin pedir datos */
 const MISIONES=['Que alguien te recomiende su tapa favorita','Que alguien te enseñe una palabra que solo se use en Aragón','Que te hagan una foto y te digan cómo ponerte','Hazle una foto a una pareja o a un grupo con su móvil','Adivina de dónde viene un turista y que te diga si aciertas',
 'Que un camarero te confiese qué pediría','Que alguien te desee feliz año sin que tú lo digas antes','Desea feliz año a cinco personas y que te contesten las cinco','Que alguien te cuente un chiste','Haz reír a alguien con un chiste tuyo',
 'Que alguien te explique cómo llegar a un sitio que ya estás viendo','Que alguien te cuente algo del Pilar que no sabías','Que alguien se queje contigo del cierzo','Entérate de cómo se llama un perro que pase','Que alguien decida si vas mejor con gorro o sin gorro',
 'Que alguien calcule a ojo cuánto mides','Que alguien intente adivinar tu edad','Que alguien intente acertar de dónde eres','Que alguien te choque los cinco','Piropea la ropa de alguien y que te lo agradezca',
 'Juega a piedra, papel o tijera con alguien','Que alguien te diga un trabalenguas','Que alguien te cante un trozo de jota o de villancico','Que alguien te salude desde un autobús, un tranvía o un balcón','Que alguien te salude a través de un escaparate',
 'Que alguien diga “adoquín” sin que tú lo digas','Que alguien te cuente qué cena en Nochevieja','Que alguien te diga su propósito de Año Nuevo','Que alguien te dé su truco para no atragantarse con las uvas','Que alguien decida: tortilla con cebolla o sin cebolla',
 'Que alguien te enseñe otra forma de ponerte la bufanda','Sujeta la puerta a tres personas seguidas','Ayuda a alguien antes de que te lo pida','Que alguien te enseñe a decir “feliz año” en otro idioma','Que alguien elija el león más guapo del puente de Piedra',
 'Que un músico de la calle te diga cómo se llama la canción','Que alguien te cuente cómo era antes esa calle','Que alguien te recomiende una serie o una película','Haz una reverencia y que alguien te ponga nota del 1 al 10','Que alguien te diga dónde están los mejores churros',
 'Que en el hotel te cuenten lo más raro que se ha olvidado alguien','Que alguien te diga qué haría si le tocara el Gordo','Que alguien te explique quién era Goya en una sola frase','Que en una tienda te digan qué es lo que más se vende','Que alguien intente deletrear “Caesaraugusta”',
 'Que alguien brinde contigo desde otra mesa','Que alguien diga a quién de tu familia te pareces más','Que alguien se una a una foto de familia','Que alguien te enseñe un paso de baile','Que alguien te diga qué le falta a Zaragoza para tener playa',
 /* desde aquí, las del 28 y el 29: valen en la calle, un bar o el hotel, y siempre hay que convencer a alguien de hacer algo contigo */
 'Que alguien te cante un trozo de una canción y tú la sigas','Que alguien te enseñe un paso de baile y lo hagáis a la vez','Que alguien te cuente un chiste y tú le cuentes otro','Que alguien te diga un trabalenguas y lo repitas sin fallar','Que alguien juegue contigo al mejor de cinco a piedra, papel o tijera',
 'Que alguien acierte una adivinanza tuya','Que alguien decida en qué postura de estatua te pones y te haga la foto','Que alguien salga contigo en una foto poniendo la misma cara rara','Que alguien te ponga un mote y te explique por qué','Que alguien diga tres cosas de ti sin conocerte y acierte una',
 'Que alguien te enseñe tres palabras de otro idioma y te corrija al decirlas','Que alguien te cuente lo más vergonzoso que le ha pasado en Navidad','Que alguien se invente un refrán sobre el cierzo','Que alguien te cuente una trastada de cuando era pequeño','Que alguien adivine a qué animal imitas, sin decírselo',
 'Que alguien adivine una película que le haces con gestos','Que alguien te recite cuatro versos o frases de memoria','Que dos personas discutan delante de ti: tortilla con cebolla o sin cebolla','Que alguien te haga un retrato, aunque sea con cuatro rayas','Que alguien te enseñe algo raro que sepa hacer',
 'Que alguien grite contigo, a la vez: “¡Feliz año, cuñado!”','Que alguien te dé un consejo para la vida y te diga quién se lo dio','Que alguien aprenda contigo un saludo secreto de tres pasos','Que alguien te cuente algo de Zaragoza que no salga en las guías','Que alguien aguante diez segundos mirándote sin reírse',
 'Que alguien termine un cuento que empiezas tú','Que alguien oiga tres chistes tuyos y elija el peor','Que alguien haga contigo la cuenta atrás de diez a cero, en voz alta',
 /* desde aquí, las del 29: con la familia, sin que se note que es una misión. Siete y siete de repuesto */
 'Que tres de la familia bostecen después de bostezar tú','Que alguien de la familia te dé la razón en algo que es mentira','Que alguien de la familia cante contigo sin que se lo pidas','Que alguien de la familia diga “murciélago” sin que tú lo digas','Que dos de la familia discutan un minuto por una tontería que sueltes tú',
 'Que alguien de la familia te lleve algo tuyo durante diez minutos','Que cuatro de la familia te choquen los cinco sin preguntar por qué','Que alguien de la familia te copie un gesto raro sin darse cuenta','Que alguien de la familia te cuente algo que nunca le habías oído','Que alguien de la familia te haga un favor y encima te dé las gracias',
 'Que toda la familia mire hacia arriba a la vez por tu culpa','Que alguien de la familia use en serio una palabra que te has inventado','Que dos de la familia te echen un piropo sin que se lo pidas','Que alguien de la familia te diga “¿qué?” tres veces seguidas'];
 const HECHA=10,VIEJAS=50,FAMILIA=78,LINEAS=8,q=m=>`«${MISIONES[m]}»`,nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),B=p=>`<b>${nom(p)}</b>`;
 /* el 27: la menos usada entre todos, sin repetir las mías */
 const antigua=(s,c,yo)=>{const mias=s.sobres.filter(o=>o.p===yo).map(o=>o.m),l=Viaje.mezcla([c.cod,'mision',yo,mias.length].join('/'),FAMILIA),sin=l.filter(m=>!mias.includes(m)),n=m=>s.sobres.filter(o=>o.m===m).length;return(sin.length?sin:l).reduce((a,b)=>n(b)<n(a)?b:a)};
 const cumplida=(s,c,yo)=>s.hechas.find(z=>z.d===c.d&&z.p===yo);
 /* un sobre de los antiguos cogido el 28 con la app sin actualizar (o el 29, uno de desconocidos): si ya la ha cumplido vale, pero si no, se le da una de las nuevas */
 const mia=(s,c,yo)=>{const o=s.mi[yo];return o&&(!c.d||o.m>=(c.d===2?FAMILIA:VIEJAS))?o:null};
 /* desde el 28: la del día y, si ya la tiene, la de repuesto. Sale igual en todos los móviles */
 const otra=(s,c,yo)=>{if(!c.d)return antigua(s,c,yo);const n=c.GENTE.length,i=(mia(s,c,yo)?n:0)+c.GENTE.indexOf(yo);return c.d===2?FAMILIA+Viaje.mezcla(c.cod+'/familia',2*n)[i]:VIEJAS+Viaje.mezcla([c.cod,'misiones'].join('/'),FAMILIA-VIEJAS)[i]};
 Viaje.juego({id:'mision',nombre:'Misión secreta',orden:3,MISIONES,VIEJAS,FAMILIA,otra,
  nuevo:()=>({mi:{},sobres:[],hechas:[],cambio:{},dia:[]}),
  tipos:{
   /* [misión, 1 si es un cambio]. Uno nuevo sustituye al que hubiera: pasa cuando anulan una hecha y ya se había cogido otro */
   sobre:{vale:x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<MISIONES.length&&(x[1]===0||x[1]===1),
    pasa(s,e,c){const[m,ch]=e.x;if(c.d&&cumplida(s,c,e.p))return;if(ch){if(!s.mi[e.p]||s.cambio[e.p])return;s.cambio[e.p]=1}s.sobres.push(s.mi[e.p]={i:e.i,p:e.p,m})}},
   /* x: el sobre cumplido */
   hecha:{vale:x=>typeof x==='string'&&/^[0-9a-f]{12}$/.test(x),duda:true,quita:true,
    dice(e,c){const o=c.est.mision.sobres.find(o=>o.i===e.x);return`dice que ha cumplido su misión${o?': '+q(o.m):''}`},
    pasa(s,e,c){const o=s.mi[e.p];if(!o||o.i!==e.x)return;s.mi[e.p]=null;const n=cumplida(s,c,e.p)?0:c.suma(e.p,HECHA,'Misión secreta');s.hechas.push({d:c.d,p:e.p,m:o.m,n});c.noticia(e,`ha cumplido su misión: ${q(o.m)}`)}}},
  abre(s){s.cambio={}},
  cierra(s,c,d){s.dia[d]=Object.values(s.mi).filter(Boolean);s.mi={}},
  /* una sola: las cumplidas y, si caben, qué les tocaba a los demás. Todas las cumplidas están en el Diario */
  escenas(s,c,d){const h=s.hechas.filter(z=>z.d===d),no=s.dia[d],linea=z=>`<p>${B(z.p)}: ${q(z.m)}</p>`,mas=h.length-LINEAS,caben=Math.max(0,5-h.length),resto=no.slice(caben);if(!h.length&&!no.length)return[];
   return[{t:h.length?'Misiones cumplidas':'Ninguna misión cumplida',html:h.slice(0,LINEAS).map(linea).join('')+(mas>0?`<p>Y ${mas} más, en el Diario.</p>`:'')+(h.length?'<p class="gran">Ahora, que lo cuenten.</p>':'')
    +(no.length?`<p>${h.length?'Y se':'Se'} quedaron a medias:</p>${no.slice(0,caben).map(linea).join('')}${resto.length?`<p>${caben?'También ':''}${resto.map(o=>B(o.p)).join(', ')}.</p>`:''}`:''),
    pts:c.GENTE.map(p=>[p,h.filter(z=>z.p===p).reduce((a,z)=>a+z.n,0)]).filter(x=>x[1])}]},
  tarjeta(s,c,yo){const t='Misión secreta';return c.fin?{t,x:'Los desconocidos ya descansan',toca:false}:cumplida(s,c,yo)?{t,x:'La de hoy, cumplida',toca:false}:mia(s,c,yo)?{t,x:'Tienes una en marcha',toca:false}:{t,x:c.d===2?'Un sobre, y hoy va de la familia':'Tienes un sobre esperando',toca:true}},
  pantalla(s,c,yo){const o=mia(s,c,yo),ya=cumplida(s,c,yo),n=s.hechas.filter(z=>z.p===yo).length;if(c.fin)return`<section class="caja"><h2>Misión secreta</h2><p>El viaje ha terminado. ${n===1?'Cumpliste 1 misión':`Cumpliste ${n} misiones`}.</p></section>`;
   const dentro=o?`<p class="gran">${MISIONES[o.m]}</p><button class="bt rojo" data-a="mision.hecha">¡Conseguido!</button>${s.cambio[yo]?'<p class="nota">Hoy ya has cambiado de misión.</p>':'<button class="min" data-a="mision.cambia">Es imposible: otra misión</button>'}`:'';
   return`<section class="caja"><h2>Misión secreta</h2>
    ${ya?`<p class="gran">Misión cumplida.</p><p>${MISIONES[ya.m]}</p>${c.d<2?'<p class="nota">Mañana tendrás otra.</p>':''}`:o?U.tapa('mis'+o.i,dentro,'Ver mi misión'):'<button class="bt rojo" data-a="mision.sobre">Coger un sobre</button>'}
    ${U.reglas('mision',{pasos:['Coge un sobre y lee tu misión <b>en secreto</b>.',c.d===2?'Hoy se consigue <b>con la familia</b>: con los que jugáis.':'Consíguela con alguien a quien <b>no conozcas de nada</b>.','Pulsa «¡Conseguido!» y verán lo que has hecho.'],puntos:[['+'+HECHA,'si la cumples']],ojo:['Una misión al día, distinta para cada uno.',...c.d===2?['Que nadie note que es una misión: si te preguntan, disimula.','No vale pedirlo a las claras ni decir que es del juego.']:['No le digas a tu familia que es una misión.','Con educación. Si no quiere, das las gracias y buscas a otra persona.','Sin alejarte del grupo.']]})}</section>`},
  haz:{
   sobre(x,s,c,yo){if(!mia(s,c,yo)&&!cumplida(s,c,yo)&&!c.fin)U.apunta('mision.sobre',[otra(s,c,yo),0])},
   cambia(x,s,c,yo){if(mia(s,c,yo))U.pregunta('¿Otra misión?','Solo puedes cambiarla una vez al día.','Cambiar',()=>U.apunta('mision.sobre',[otra(s,c,yo),1]))},
   hecha(x,s,c,yo){const o=mia(s,c,yo);if(o)U.pregunta('¿Conseguido?',`${MISIONES[o.m]}. Ahora la verán todos. Si dos personas dicen «¡Mentira!», no cuenta y pierdes 1 punto.`,'¡Sí!',()=>{const n=U.apunta('mision.hecha',o.i);if(n>0)U.toast(`¡Misión cumplida! +${n} puntos`)})}}});
})();
