/* ================= PERSONAJES: la galería para formar equipos =================
   Único sitio que hay que tocar cuando lleguen las imágenes: a cada personaje se le añade
   img:'img/gente/1.webp' (busto, proporción 184×244). Mientras no la tenga, sale su caricatura.
   El id no se cambia: es lo que viaja entre los móviles y la tele. Los nombres los escribe cada equipo
   y se quedan en su móvil: aquí no va ninguno, que el repositorio es público. */
const Personajes=(()=>{
 const LISTA=Retrato.HECHOS.map((f,i)=>({id:'@'+(i+1),f}));
 const de=id=>LISTA.find(p=>p.id===id),vale=id=>typeof id==='string'&&!!de(id);
 const svg=(id,c)=>{const p=de(id)||LISTA[0];return p.img?`<svg class="cara" viewBox="-92 -112 184 244" aria-hidden="true"><image href="${p.img}" x="-92" y="-112" width="184" height="244" preserveAspectRatio="xMidYMid slice"/></svg>`:Retrato.svg(p.f,c)};
 return{LISTA,vale,svg};
})();
