/* ================= ICONOS: un dibujo por juego, todos del mismo estilo =================
   img/iconos/<id>.webp, 512×512 y transparente. Cómo se hacen: pruebas/instruccion-iconos.md.
   Se carga después de todos los juegos y cambia DIB[id] por la imagen. Si la imagen no baja, sale el dibujo de antes.
   Un juego nuevo: su imagen en esa carpeta y su id en LISTA. En cara.html no hay DIB de juegos: se pide con Iconos.de(). */
const Iconos=(()=>{
 const LISTA=['time','cerca','reto','bicho','quien','dibujo','trola','busca','maletin','subasta','crono','bomba','linea','todo','encuesta','rosco','letras','pesa','porc','cuela','precio','golf',
  'c_maletines','c_robar','c_mentiroso','c_mimica','c_anuncio','c_doblaje','c_sinreir','c_palabra','c_espejo','c_cancion','c_objeto','c_torre','c_suena','c_labios','c_quiensoy','c_cinco','c_telepatia',
  'clave','amigo-invisible','mision','cara','isla'];
 const antes={},falla=new Set(),dir=id=>`img/iconos/${id}.webp`;
 const viejo=id=>{try{return antes[id]?antes[id]():''}catch(e){return ''}};
 /* respaldo: función que devuelve lo que se pinta si la imagen no está */
 function de(id,respaldo,clase='cj'){if(respaldo)antes[id]=respaldo;return !LISTA.includes(id)||falla.has(id)?viejo(id):`<img class="${clase}" data-ico="${id}" src="${dir(id)}" alt="" width="400" height="400">`}
 LISTA.forEach(id=>{const a=DIB[id];DIB[id]=()=>de(id);if(a)antes[id]=a});
 /* los errores de imagen no suben: se escuchan al bajar. Se recuerda para no volver a parpadear, hasta que vuelva la red */
 document.addEventListener('error',e=>{const i=e.target,id=i&&i.dataset&&i.dataset.ico;if(!id)return;falla.add(id);const p=i.parentNode;i.outerHTML=viejo(id);if(p&&p.localName==='i'&&!p.childNodes.length)p.remove()},true);
 addEventListener('online',()=>falla.clear());
 /* en la tele se bajan antes de que hagan falta: el sorteo de la isla enseña muchos seguidos */
 let ya=0;const guarda=[];function precarga(l=LISTA){if(ya++)return;l.forEach(id=>{const i=new Image();i.src=dir(id);guarda.push(i)})}
 return{LISTA,de,precarga}
})();
