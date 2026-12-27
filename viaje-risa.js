/* Las reacciones del diario. Va como un juego aparte y oculto, sin puntos: así un móvil sin actualizar guarda estos apuntes sin mirarlos.
   da: [noticia, reacción]. 0 es quitarla; manda la última de cada persona */
(()=>{
 /* su número se guarda en los móviles: añadir solo por el final */
 const CARAS=['','😂','👏','😱','❤️'],ID=/^[0-9a-f]{12}$/;
 Viaje.juego({id:'risa',nombre:'Reacciones',orden:9,oculto:true,CARAS,nuevo:()=>({}),
  tipos:{da:{vale:x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&ID.test(x[0])&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<40,
   pasa(s,e){(s[e.x[0]]=s[e.x[0]]||{})[e.p]=e.x[1]}}},
  tarjeta:()=>({t:'',x:'',toca:false}),pantalla:()=>'',
  /* [[reacción, quiénes]…] de una noticia */
  de:(s,i)=>CARAS.map((_,n)=>[n,Object.keys(s[i]||{}).map(Number).filter(p=>s[i][p]===n)]).filter(([n,l])=>n&&l.length),
  haz:{
   abre(x,s,c,yo){const m=(s[x]||{})[yo]||0;U.hoja(`<h2>¿Qué te parece?</h2><div class="risas">${CARAS.map((t,n)=>n?`<button class="${m===n?'sel':''}" data-a="risa.pon" data-x="${x}:${m===n?0:n}" aria-label="${['','Me río','Aplaudo','Me asusto','Me encanta'][n]}">${t}</button>`:'').join('')}</div><button class="bt" data-a="cierra">Nada</button>`)},
   pon(x){const[i,n]=x.split(':');U.cierra();U.apunta('risa.da',[i,+n])}}});
})();
