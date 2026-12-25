/* ================= LA ISLA DEL TURRÓN: lo que pasa en el camino =================
   Los dados de premio con sus caras, el dado de equipos del cambio, los retos de los barcos y de la cima, y la cueva del Gruñón de la Navidad.
   Solo pinta, como isla-fx.js: todo sale ya decidido de isla-motor.js y llega aquí desde isla.js. Las escenas van dentro de #iscar, así que aguantan una recarga.
   En isla-retos.css el estado sin animación es el final de cada escena: con «reducir movimiento» se ve cómo acaba. */
const Retos=(()=>{
 const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),pic=(n,c='')=>`<img class="${c}" src="img/corto/isla-${n}.webp" alt="">`;
 /* 4, 5 o 6 */
 const enumera=l=>l.length<2?'siempre '+l[0]:l.slice(0,-1).join(', ')+' o '+l.at(-1);

 /* ---- los dados quietos: un cubo con tres caras de las que de verdad tiene ---- */
 const PUN={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},VE={6:[1,2,3],456:[6,4,5],23:[3,2,3],1:[1,1,1]};
 const cara=(v,m,c)=>`<g transform="matrix(${m})"><rect width="1" height="1" class="${c}"/>${PUN[v].map(i=>`<circle cx="${.23+i%3*.27}" cy="${.23+Math.floor(i/3)*.27}" r="${v===1?.15:.11}"/>`).join('')}</g>`;
 const dadito=(d,metal='')=>{const[a,b,c]=VE[d]||VE[6];return `<svg class="isd rtd ${metal}" viewBox="0 0 100 100" aria-hidden="true"><path class="bo" d="M50 5 89 26V73L50 95 11 73V26Z"/>${cara(a,'39 -21 39 21 11 26','ca')}${cara(b,'39 21 0 47 11 26','ca c2')}${cara(c,'39 -21 0 47 50 47','ca c3')}<path class="ar" d="M11 26 50 47 89 26M50 47V94"/></svg>`};
 const plano=(v,metal='')=>`<svg class="isd ${metal}" viewBox="0 0 100 100" aria-hidden="true"><rect x="7" y="11" width="86" height="86" rx="20" class="so"/><rect x="7" y="5" width="86" height="86" rx="20" class="ca"/>${PUN[v].map(i=>`<circle cx="${26+i%3*24}" cy="${24+Math.floor(i/3)*24}" r="9.500"/>`).join('')}</svg>`;
 /* dobles: los dos que han salido y el que se tira de más */
 const dobles=(s,metal)=>`<div class="rtdo" aria-live="polite"><h2>¡Dobles! Un dado más</h2><div class="isti"><span class="rtpa">${s.sale.map((v,i)=>plano(v,metal(s.dados[i]))).join('')}</span><b>+</b>${IslaFx.cubo(s.dob,6,'',0)}<b class="tot fxt">${IslaMotor.total(s)}</b></div></div>`;
 return{enum:enumera,dadito,dobles}
})();
