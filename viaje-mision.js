/* Misión secreta: hacer algo con un desconocido sin que los demás sepan que es una misión. Cómo se hace un juego: docs/viaje.md
   La misión la elige el móvil de quien coge el sobre y queda escrita en su apunte: así no cambia aunque llegue tarde el de otro. */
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
 'Que alguien brinde contigo desde otra mesa','Que alguien diga a quién de tu familia te pareces más','Que alguien se una a una foto de familia','Que alguien te enseñe un paso de baile','Que alguien te diga qué le falta a Zaragoza para tener playa'];
 const HECHA=10,MAS=4,BUENAS=2,LINEAS=8,q=m=>`«${MISIONES[m]}»`,nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),B=p=>`<b>${nom(p)}</b>`;
 /* la menos usada entre todos, sin repetir las mías */
 const otra=(s,c,yo)=>{const mias=s.sobres.filter(o=>o.p===yo).map(o=>o.m),l=Viaje.mezcla([c.cod,'mision',yo,mias.length].join('/'),MISIONES.length),sin=l.filter(m=>!mias.includes(m)),n=m=>s.sobres.filter(o=>o.m===m).length;return(sin.length?sin:l).reduce((a,b)=>n(b)<n(a)?b:a)};
 Viaje.juego({id:'mision',nombre:'Misión secreta',orden:3,MISIONES,otra,
  nuevo:()=>({mi:{},sobres:[],hechas:[],cambio:{},dia:[]}),
  tipos:{
   /* [misión, 1 si es un cambio]. Uno nuevo sustituye al que hubiera: pasa cuando anulan una hecha y ya se había cogido otro */
   sobre:{vale:x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<MISIONES.length&&(x[1]===0||x[1]===1),
    pasa(s,e){const[m,ch]=e.x;if(ch){if(!s.mi[e.p]||s.cambio[e.p])return;s.cambio[e.p]=1}s.sobres.push(s.mi[e.p]={i:e.i,p:e.p,m})}},
   /* x: el sobre cumplido */
   hecha:{vale:x=>typeof x==='string'&&/^[0-9a-f]{12}$/.test(x),duda:true,quita:true,
    dice(e,c){const o=c.est.mision.sobres.find(o=>o.i===e.x);return`dice que ha cumplido su misión${o?': '+q(o.m):''}`},
    pasa(s,e,c){const o=s.mi[e.p];if(!o||o.i!==e.x)return;s.mi[e.p]=null;const n=c.suma(e.p,s.hechas.filter(z=>z.d===c.d&&z.p===e.p).length<BUENAS?HECHA:MAS,'Misión secreta');s.hechas.push({d:c.d,p:e.p,m:o.m,n});c.noticia(e,`ha cumplido su misión: ${q(o.m)}`)}}},
  abre(s){s.cambio={}},
  cierra(s,c,d){s.dia[d]=Object.values(s.mi).filter(Boolean);s.mi={}},
  /* una sola: las cumplidas y, si caben, qué les tocaba a los demás. Todas las cumplidas están en el Diario */
  escenas(s,c,d){const h=s.hechas.filter(z=>z.d===d),no=s.dia[d],linea=z=>`<p>${B(z.p)}: ${q(z.m)}</p>`,mas=h.length-LINEAS,caben=Math.max(0,5-h.length),resto=no.slice(caben);if(!h.length&&!no.length)return[];
   return[{t:h.length?'Misiones cumplidas':'Ninguna misión cumplida',html:h.slice(0,LINEAS).map(linea).join('')+(mas>0?`<p>Y ${mas} más, en el Diario.</p>`:'')+(h.length?'<p class="gran">Ahora, que lo cuenten.</p>':'')
    +(no.length?`<p>${h.length?'Y se':'Se'} quedaron a medias:</p>${no.slice(0,caben).map(linea).join('')}${resto.length?`<p>${caben?'También ':''}${resto.map(o=>B(o.p)).join(', ')}.</p>`:''}`:''),
    pts:c.GENTE.map(p=>[p,h.filter(z=>z.p===p).reduce((a,z)=>a+z.n,0)]).filter(x=>x[1])}]},
  tarjeta(s,c,yo){const t='Misión secreta';return c.fin?{t,x:'Los desconocidos ya descansan',toca:false}:s.mi[yo]?{t,x:'Tienes una en marcha',toca:false}:{t,x:'Tienes un sobre esperando',toca:true}},
  pantalla(s,c,yo){const o=s.mi[yo],n=s.hechas.filter(z=>z.p===yo).length;if(c.fin)return`<section class="caja"><h2>Misión secreta</h2><p>El viaje ha terminado. ${n===1?'Cumpliste 1 misión':`Cumpliste ${n} misiones`}.</p></section>`;
   const dentro=o?`<p class="gran">${MISIONES[o.m]}</p><button class="bt rojo" data-a="mision.hecha">¡Conseguido!</button>${s.cambio[yo]?'<p class="nota">Hoy ya has cambiado de misión.</p>':'<button class="min" data-a="mision.cambia">Es imposible: otra misión</button>'}`:'';
   return`<section class="caja"><h2>Misión secreta</h2>
    ${o?U.tapa('mis'+o.i,dentro,'Ver mi misión'):'<button class="bt rojo" data-a="mision.sobre">Coger un sobre</button>'}
    ${U.reglas('mision',{pasos:['Coge un sobre y lee tu misión <b>en secreto</b>.','Consíguela con alguien a quien <b>no conozcas de nada</b>.','Pulsa «¡Conseguido!» y verán lo que has hecho.'],puntos:[['+'+HECHA,'las dos primeras del día'],['+'+MAS,'desde la tercera']],ojo:['No le digas a tu familia que es una misión.','Con educación. Si no quiere, das las gracias y buscas a otra persona.','Sin alejarte del grupo.']})}</section>`},
  haz:{
   sobre(x,s,c,yo){if(!s.mi[yo]&&!c.fin)U.apunta('mision.sobre',[otra(s,c,yo),0])},
   cambia(x,s,c,yo){if(s.mi[yo])U.pregunta('¿Otra misión?','Solo puedes cambiarla una vez al día.','Cambiar',()=>U.apunta('mision.sobre',[otra(s,c,yo),1]))},
   hecha(x,s,c,yo){const o=s.mi[yo];if(o)U.pregunta('¿Conseguido?',`${MISIONES[o.m]}. Ahora la verán todos. Si dos personas dicen «¡Mentira!», no cuenta.`,'¡Sí!',()=>{const n=U.apunta('mision.hecha',o.i);if(n>0)U.toast(`¡Misión cumplida! +${n} puntos`)})}}});
})();
