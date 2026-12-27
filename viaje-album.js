/* Los cromos de Zaragoza. Es también el ejemplo de cómo se hace un juego (docs/viaje.md) */
(()=>{
 /* [nombre, pista]. El número se guarda en los móviles: añadir solo por el final */
 const CROMOS=[['Basílica del Pilar','La de las cúpulas de colores'],['La Seo','La otra catedral, con un muro que parece un mosaico'],['La Aljafería','Un palacio con foso'],['Puente de Piedra','El más antiguo sobre el Ebro'],['León del puente','Hay cuatro, muy serios'],['César Augusto','El romano que dio nombre a la ciudad'],
 ['El caballito','De bronce, cerca de la Lonja'],['Fuente de la Hispanidad','Una cascada en la plaza del Pilar'],['Goya','Una estatua, un cuadro o un cartel suyo'],['Tapa en el Tubo','Las calles estrechas de las tapas'],['Adoquín','El caramelo gigante'],['El cierzo','Alguien despeinado por el viento']];
 const VE=6,PRIMERO=3;
 Viaje.juego({id:'album',nombre:'Álbum',orden:6,CROMOS,
  nuevo:()=>({de:{},primero:{}}),
  tipos:{cromo:{vale:x=>Number.isInteger(x)&&x>=0&&x<CROMOS.length,duda:true,quita:true,
   dice:e=>`dice que ha visto <b>${CROMOS[e.x][0]}</b>`,
   pasa(s,e,c){const m=s.de[e.p]=s.de[e.p]||{};if(e.x in m)return;m[e.x]=e.i;const pri=!(e.x in s.primero);if(pri)s.primero[e.x]=e.p;c.suma(e.p,VE+(pri?PRIMERO:0),'Álbum');c.noticia(e,`ha visto <b>${CROMOS[e.x][0]}</b>${pri?' antes que nadie':''}`)}}},
  /* lo que sale en la pestaña «Juegos»: título, una línea y si le toca hacer algo */
  tarjeta(s,c,yo){const n=Object.keys(s.de[yo]||{}).length;return{t:'El álbum',x:n===CROMOS.length?'¡Completo!':`Tienes ${n} de ${CROMOS.length} cromos`,toca:false}},
  pantalla(s,c,yo){const m=s.de[yo]||{};return`<section class="caja"><h2>El álbum</h2><p>Toca un cromo cuando lo veas <b>de verdad</b>.</p>${U.fichas([['+'+VE,'por cromo'],['+'+PRIMERO,'más si eres el primero']])}
   <div class="album">${CROMOS.map(([t,p],i)=>{const si=i in m,f=s.primero[i];return`<button class="cromo ${si?'si':''}" data-a="album.toca" data-x="${i}" aria-pressed="${si}"><span class="dib"><em>${i+1}</em>${U.dib('c'+i)}</span><b>${t}</b><small>${si?'¡Lo tienes!':p}</small>${f!==undefined?`<span class="pri">${U.cara(f)}</span>`:''}</button>`}).join('')}</div></section>`},
  haz:{toca(x,s,c,yo){const i=+x,m=s.de[yo]||{},[t,p]=CROMOS[i];if(i in m)return U.pregunta(t,'Ya lo tienes en el álbum. ¿Quitarlo?','Quitarlo',()=>U.deshaz(m[i]));
   U.pregunta(t,`${p}. ¿Lo has visto de verdad?`,'¡Visto!',()=>{const n=U.apunta('album.cromo',i);if(n)U.toast(`+${n} puntos`)})}},
 });
})();
