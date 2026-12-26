/* El mando de quien administra (mando.js): sus acciones en todos los juegos y en la isla, sin móviles.
   Se ejecuta dentro de la tele (node pruebas/ejecutar.mjs mandos) y devuelve [[bien, texto]…] */
(async()=>{
 const l=[],di=(ok,t)=>l.push([!!ok,t]),pausa=ms=>new Promise(r=>setTimeout(r,ms));S.muted=true;red.fin();window.DICE=[];red={vivo:()=>true,decir(o){DICE.push(JSON.parse(JSON.stringify(o)));if(DICE.length>40)DICE.shift()}};
 const errores=[];addEventListener('error',e=>errores.push(e.message));
 const ID=i=>'abcdef012345678'+i.toString(16),N=['Ana','Berto','Carla','Dani','Elsa','Fran'];N.forEach((n,i)=>oir({t:'hola',id:ID(i),n}));
 const vivos=()=>lista().forEach(p=>p.visto=Date.now()+6e5),u=()=>DICE.at(-1),M=(k,...r)=>{if(!Mando.abierto())Mando.abre();Mando.haz[k](...r)};
 const cartel=(id,hechos)=>{vivos();G.juego=id;G.hechos=hechos||['time','cerca',id].filter((x,i,a)=>a.indexOf(x)===i);if(G.hechos.at(-1)!==id)G.hechos=['time',id];G.ronda=0;G.cambios=0;G.d={};G.resp={};G.it=null;G.k=azar(4);G.hasta=0;fase('cartel')};
 const prepara=()=>{if(G.pausa)Mando.sigue();G.isla=null;G.cfg.isla=0;limpiar();lista().forEach((p,i)=>{p.s=7+i*3;p.racha=i%3;p.mx=2+i%3;p.gan=i%2;p.sub=1})};
 const S0=()=>lista().map(p=>[p.s,p.racha||0,p.mx||0,p.gan||0].join()).join(' ');
 const boton=k=>document.querySelector(`#mando [data-md="${k}"]`);
 G.cfg.dur='normal';G.cfg.juegos=JUEGOS.map(j=>j.id);
 /* ---- parar y seguir ---- */
 prepara();cartel('cerca');seguir();const q0=quedan(),h0=G.hasta;$('pasar').click();
 di(Mando.abierto()&&G.pausa&&eligiendo&&u().pau===1,'el botón abre el mando, para la partida y lo dice a los móviles');
 await pausa(2300);di(quedan()===q0,'con el mando abierto el tiempo no corre');
 oir({t:'r',id:ID(0),k:G.k,v:5});di(G.resp[ID(0)]===undefined,'lo que llega de un móvil con la partida parada espera');
 Mando.haz.t('30');di(quedan()===q0+30&&G.tot>=quedan(),'+30 s');Mando.haz.t0();di(Math.abs(quedan()-q0)<2,'reloj desde el principio');Mando.haz.deshace();di(quedan()>=q0+29,'deshacer devuelve el reloj');Mando.haz.deshace();
 dispatchEvent(new KeyboardEvent('keydown',{key:'m'}));document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'m',bubbles:true}));if(Mando.abierto())Mando.sigue();di(!G.pausa&&!eligiendo&&G.hasta-h0>2000&&u().pau===0,'al seguir, el plazo se corre lo que ha durado la parada');
 document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'m',bubbles:true}));di(Mando.abierto(),'la tecla M lo abre');Mando.haz.para();di(!Mando.abierto()&&G.pausa&&!$('parada').hidden,'«Dejar parada» cierra el panel y deja el cartel');$('parada').querySelector('button').click();di(!G.pausa&&$('parada').hidden,'«Seguir» la reanuda');
 /* ---- todos los juegos, en los tres modos ---- */
 const LJ=JUEGOS.filter((_,i)=>!window.PARTE||i%2===PARTE-1);/* MODOS y PARTE: solo un modo y la mitad de los juegos */
 for(const eq of window.MODOS||[0,2,1]){if(G.pausa)Mando.sigue();G.isla=null;G.fase='sala';ajustar('eq',eq);if(eq===1){/* como al juntarse en la sala: dos personas por móvil */lista().forEach((p,i)=>{p.n='Eq'+i;p.g=[1,2].map(k=>({i:'@'+(2*i+k),n:'P'+i+k,f:'@'+(2*i+k),...(k===1?{t:p.id}:{})}))});Equipos.asienta()}
  const mal=[];let n=0;
  for(const j of LJ){const no=(t,e)=>mal.push(`${j.id}: ${t}${e?' '+(e.stack||e).toString().slice(0,200):''}`);
   try{
    prepara();cartel(j.id);if(faltan())continue;n++;
    /* antes de empezar */
    M('j','porc'===j.id?'cerca':'porc');if(G.fase!=='cartel'||G.juego===j.id||G.hechos.length!==(['time','cerca'].includes(j.id)?2:3)&&G.hechos.length!==2)no('no cambia desde el cartel');Mando.haz.abre();Mando.haz.deshace();Mando.sigue();if(G.juego!==j.id||G.fase!=='cartel')no('deshacer no vuelve al cartel '+G.juego+G.fase);
    /* a medias */
    const a=S0(),r0=JSON.stringify(G.rep),h=G.hechos.length;ronda();if(G.fase==='elegir')sortear(),plantear();const rr=G.ronda;Mando.abre();
    for(const ap of['partida','juego','turnos','resp','fin']){Mando.haz.ap(ap);if(!document.querySelector('.mdc').children.length)no('apartado vacío '+ap)}
    Mando.haz.repite();if(G.ronda!==rr)no('repetir cambia la ronda a '+G.ronda);
    M('j',j.id==='porc'?'cerca':'porc');if(G.fase!=='cartel'||G.hechos.length!==h||S0()!==a||G.ronda)no('cambiar a medias: '+G.fase+G.hechos.length+(S0()!==a?' turrones':''));
    if(j.id!=='trola'&&JSON.stringify(G.rep)!==r0)no('se gasta el papel '+r0+' → '+JSON.stringify(G.rep));
    /* quién gana */
    prepara();cartel(j.id);const b=S0();ronda();if(G.fase==='elegir')sortear(),plantear();Mando.abre();let c=Mando.candidatos();if(c.length<2)no('no hay entre quién elegir');Mando.haz.gana(c[1].id);
    if(G.fase!=='reveal'||!c[1].js.every(p=>G.d.pts[p.id]===5)||!document.querySelector('.mdfin'))no('gana: '+G.fase+JSON.stringify(G.d.pts));if(!textoSeguir())no('sin botón para seguir');
    c=Mando.candidatos();M('gana',c[0].id);const s1=lista().reduce((x,p)=>x+p.s,0);M('gana','');if(!lista().every((p,i)=>p.s===7+i*3+3))no('corregir el ganador cobra dos veces '+S0());
    Mando.haz.abre();Mando.haz.deshace();Mando.haz.deshace();Mando.haz.deshace();if(S0()!==b)no('deshacer no deja los turrones');Mando.sigue();
    if(G.fase!==('jugar')&&G.fase!=='juicio'&&G.fase!=='votar')no('deshacer no vuelve a la ronda: '+G.fase);
    M('gana','');seguir();if(!['jugar','elegir','tabla','juicio'].includes(G.fase))no('no sigue tras decir quién gana: '+G.fase);
   }catch(e){no('falla',e)}if($('mando')&&$('mando').open&&!G.pausa)no('panel abierto sin parar')}
  di(!mal.length&&n>(window.PARTE?8:15),`${['cada uno con su móvil','un móvil por equipo','por equipos'][eq]}: cambiar, repetir, quién gana y deshacer en ${n} juegos${mal.length?'\n     '+mal.join('\n     '):''}`)}
 if(G.pausa)Mando.sigue();G.fase='sala';ajustar('eq',0);
 di(!errores.length,'sin errores sueltos '+errores.slice(0,4).join(' | '));
 return l})()
