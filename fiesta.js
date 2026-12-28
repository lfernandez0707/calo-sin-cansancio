/* ================= LO COMÚN DE LOS TRINEOS, LOS BOLOS Y EL SUMO =================
   Cada juego se apunta con Fiesta.reg(id,{plantea,recibe,cierra,tele,fin,movil,pie, y si hacen falta oye, sigue, suelta, suelto}); tele.js y movil.js solo preguntan
   por Fiesta.de(G.juego). Las cuentas están en fiesta-motor.js. Los de varios pasos (bolos y vasos) van como el minigolf: cada tiro lleva su G.k, y es
   jugar → suspense (se ve lo que pasa) → jugar… y al último, reveal. Lo que ha pasado no se guarda en su sitio hasta `sigue`: así, si la tele se recarga a medias, se repite igual. */
const Fiesta=(()=>{
 const J={},reg=(id,o)=>{J[id]=o},de=id=>J[id]||null,/* directo:1, los que se juegan en tiempo real: llevan reloj propio (Compas), la tele se lo cuenta a los móviles por el hilo directo y nadie puede cerrarlos con un roce */directo=id=>!!(J[id]&&J[id].directo),es=id=>typeof G!=='undefined'&&!!G&&G.juego===id;
 let mundo=null,cua=0,T0=0,DUR=0;
 const suelta=()=>{if(mundo){Escena3D.libera(mundo.e);mundo=null}};
 /* el mundo de un juego se levanta una vez y dura mientras no cambie su clave */
 function levanta(cl,f){if(mundo&&mundo.cl===cl)return mundo;suelta();Golf.sueltaMundo();Padel.suelta();if(typeof Maquina!=="undefined")Maquina.suelta();mundo=f();mundo.cl=cl;return mundo}
 const pantalla=(id,lado,x='',tit='')=>{anda(id);return `<div class="gfz"><div class="gfm" id="fim">${tit?`<p class="gft">${tit}</p>`:''}${x}</div><div class="gfl">${lado}</div></div>`};
 /* tres(donde) monta el 3D; plano(ctx,ancho,alto,segundos) pinta el mismo juego sin él, cuadro a cuadro */
 function anda(id){
  cancelAnimationFrame(cua);cua=requestAnimationFrame(async()=>{
   if(!$('fim')||!es(id))return;Escena3D.siFalla(()=>{mundo=null;if(es(id)&&$('fim'))anda(id)});
   if(Escena3D.puede())try{await Escena3D.carga();const d=$('fim');if(!d||!es(id))return;const p=d.querySelector('canvas.gfp');if(p)p.remove();J[id].tres(d);return}catch(e){console.warn(e)}
   const d=$('fim');if(!d||!es(id))return;let c=d.querySelector('canvas.gfp');if(!c){c=document.createElement('canvas');c.className='gfp';d.prepend(c)}
   const f=()=>{if(!c.isConnected||!es(id))return;const w=d.clientWidth,a=d.clientHeight;if(c.width!==w||c.height!==a){c.width=w;c.height=a}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.lineJoin=g.lineCap='round';J[id].plano(g,w,a,performance.now()/1000);cua=requestAnimationFrame(f)};f()})}
 /* pon(d,mundo,f): f(t,dt) solo mientras siga siendo su pantalla */
 const pon=(d,id,m,f)=>Escena3D.pon(d,m.e,m.cam,(t,dt)=>{if(es(id)&&d.isConnected)f(t,dt)});

 /* ---- la escena: luz, cielo y un grupo donde ir dejando lo quieto ---- */
 function escena(o){
  const T=Escena3D.T,e=new T.Scene(),co=new T.Color(o.cielo),L=o.luz||15;e.background=co;e.fog=new T.Fog(co,o.cerca||34,o.lejos||90);e.add(new T.HemisphereLight(o.noche?0xcfdcff:0xffffff,o.suelo||0x7b6a58,o.noche?1.6:1.45));
  const sol=new T.DirectionalLight(0xffeccb,2);sol.position.set(-9,17,9);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-L,right:L,top:L,bottom:-L,near:1,far:60});sol.shadow.bias=-.0012;sol.shadow.normalBias=.03;e.add(sol,sol.target);
  const llano=(w,a,c,x,y,z,tx,k=.5)=>{const g=new T.PlaneGeometry(w,a);if(tx){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*k,u.getY(i)*a*k)}const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,...(tx?{map:Cosas3D.tex(tx)}:{})}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;e.add(m);return m};
  return{e,T,sol,llano,cam:new T.PerspectiveCamera(o.ang||42,1.6,.1,220)}}
 /* una persona de la partida, con su cabeza y del color del equipo */
 const gente=(id,k=1)=>{const p=G.j[id],q=Cosas3D.persona(p.g&&p.g[0]?p.g[0].f:p.f,p.c,''),g=new Escena3D.T.Group();q.g.scale.setScalar(q.g.scale.x*k);g.add(q.g);return{id,q,g,k}};
 const firma=l=>l.map(i=>i+G.j[i].c+G.j[i].f).join(),color=c=>new Escena3D.T.Color(c).getHex();
 const quienes=()=>(G.orden||[]).filter(i=>G.j[i]).slice(0,16);
 const acerca=(cam,m,x,y,z,a,b,c,k)=>{if(!m.mira)m.mira=[a,b,c],k=1;const p=cam.position;p.set(p.x+(x-p.x)*k,p.y+(y-p.y)*k,p.z+(z-p.z)*k);m.mira=m.mira.map((v,i)=>v+([a,b,c][i]-v)*k);cam.lookAt(...m.mira)};

 /* ---- los pasos de los bolos y los vasos ---- */
 /* echa a andar lo que ha pasado; al acabar llama a revelar(), que pasa al siguiente */
 function echa(id,dur,antes=900){const q=quieto();G.paso=1;DUR=dur;T0=performance.now()+(q?0:antes);clearTimeout(tPaso);fase('suspense');if(!q&&antes)drumroll(antes/1000);tPaso=setTimeout(revelar,q?1500:antes+dur*1000+1300)}
 /* segundos desde que empezó a moverse: menos de 0, aún no; 99, ya está todo quieto */
 const reloj=()=>G.fase==='suspense'?quieto()?99:(performance.now()-T0)/1000:G.fase==='jugar'?-1:99,dura=()=>DUR;
 /* otro tiro. ya: a quién no le toca tirar */
 function otro(id,k,ya,seg){G.k=azar(4);G.paso=0;G.resp={};ya.forEach(i=>{if(G.j[i])G.resp[i]={x:1}});G.tot=seg||Math.max(10,Math.round(segDe(id)*k));G.hasta=Date.now()+G.tot*1000;music('rapido');fase('jugar');return true}
 /* reparte por x, de más a menos, y suma la propina: {id:[turrones, por qué]} */
 function reparte(d,x,prop={}){const l=Object.keys(x).filter(i=>G.j[i]);d.ord=Object.fromEntries(l.map(i=>[i,x[i]]));const pts=l.length?Reglas.cercania(l.map(i=>({id:i,x:x[i]})),Math.max(G.n||0,l.length),deEquipos()):{};d.por={};l.forEach(i=>{const p=prop[i];if(p&&p[0]){pts[i]=(pts[i]||0)+p[0];d.por[i]=p[1]+': +'+p[0]}});repartir(pts)}
 const primero=d=>Object.keys(d.ord||{}).filter(i=>G.j[i]).sort((a,b)=>d.ord[b]-d.ord[a]);
 const lista1=(l,f,cl='')=>`<div class="gfs ${l.length>6?'muchos':''} ${l.length>12?'mil':''} ${cl}">${l.map(f).join('')}</div>`;
 const final=(d,tx)=>{const l=primero(d);return `<h2>${esc(d.sol||'')}</h2><div class="filas gff ${l.length>3?'muchos':''} ${l.length>6?'mil':''}">${l.map((i,k)=>fila(i,tx(i),0,k)).join('')||'<p class="note">Nadie ha jugado</p>'}</div>`};
 return{reg,de,directo,es,levanta,suelta,pantalla,pon,escena,gente,firma,color,quienes,acerca,echa,reloj,dura,otro,reparte,primero,lista1,final}
})();
