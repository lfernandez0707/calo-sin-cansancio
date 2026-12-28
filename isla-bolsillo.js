/* ================= LA ISLA: el bolsillo =================
   Lo que se ve del pronóstico, los comodines y la racha, en la tele y en el móvil. Solo pinta: las reglas están en isla-motor.js
   (st.pro, st.pr, f.co, st.ra y st.cor), y los pasos y los mensajes, en isla.js. Todo empieza por ib para no chocar. */
const Bolsillo=(()=>{
 const I=IslaMotor;
 const NOM={gemelo:'Dado gemelo',trucado:'Dado trucado',bola:'Bola de nieve',escudo:'Escudo'};
 const LEY={gemelo:'Un dado normal más en una tirada',trucado:'Tu dado normal solo saca 4, 5 o 6',bola:`Elige a alguien: ${I.BOLA} casillas atrás`,escudo:'Se gasta solo: te libra de ir hacia atrás una vez'};
 const DIB={
  gemelo:'<g stroke="#1b120c" stroke-width="5" stroke-linejoin="round" fill="#fffaf0"><rect x="10" y="12" width="46" height="46" rx="11"/><rect x="42" y="42" width="46" height="46" rx="11"/></g><g fill="#1b120c"><circle cx="33" cy="35" r="6"/><circle cx="56" cy="56" r="5"/><circle cx="74" cy="74" r="5"/></g>',
  trucado:'<rect x="16" y="16" width="68" height="68" rx="16" fill="#e2574a" stroke="#1b120c" stroke-width="6"/><g fill="#fff6dc"><circle cx="35" cy="33" r="6.500"/><circle cx="65" cy="33" r="6.500"/><circle cx="35" cy="50" r="6.500"/><circle cx="65" cy="50" r="6.500"/><circle cx="35" cy="67" r="6.500"/><circle cx="65" cy="67" r="6.500"/></g>',
  bola:'<circle cx="54" cy="52" r="33" fill="#f4fbff" stroke="#1b120c" stroke-width="6"/><path d="M34 64a26 26 0 0 0 34 8" fill="none" stroke="#9cc6d8" stroke-width="7" stroke-linecap="round"/><path d="M4 36h12M2 54h12M8 72h12" stroke="#1b120c" stroke-width="6" stroke-linecap="round"/>',
  escudo:'<path d="M50 8 86 20V48C86 70 70 86 50 94 30 86 14 70 14 48V20Z" fill="#2b5fa8" stroke="#1b120c" stroke-width="6" stroke-linejoin="round"/><path d="M50 26 57 43 75 44 61 55 66 73 50 63 34 73 39 55 25 44 43 43Z" fill="#f0b428" stroke="#1b120c" stroke-width="3" stroke-linejoin="round"/>'};
 const icono=(k,cl='')=>DIB[k]?`<svg class="ibi ${cl}" viewBox="0 0 100 100" role="img" aria-label="${NOM[k]}">${DIB[k]}</svg>`:'';
 const FUEGO='<svg class="ibi" viewBox="0 0 100 100" aria-hidden="true"><path d="M52 6C58 28 82 36 80 64 78 84 64 94 49 94 32 94 19 82 20 64 21 50 30 44 32 30 40 36 44 42 44 50 54 40 56 24 52 6Z" fill="#f0791c" stroke="#1b120c" stroke-width="6" stroke-linejoin="round"/><path d="M50 56C56 66 63 68 62 78 61 86 56 89 49 89 42 89 37 84 38 77 39 69 47 67 50 56Z" fill="#ffd75e"/></svg>';
 const y=l=>l.join(', ').replace(/, ([^,]*)$/,' y $1');

 /* ---- tele. x: {quien, redonda, puede(id): tiene algún móvil encendido} ---- */
 const racha=(s,quien)=>s.ra&&s.ra.n>=I.RACHA&&I.de(s,s.ra.id)?`<p class="ibra">${FUEGO}<span><b>${esc(quien(s.ra.id).n)}</b> lleva ${s.ra.n} minijuegos seguidos. Quien le gane se lleva un comodín.</span></p>`:'';
 const corte=(s,quien)=>s.cor?`<p class="ibra">${FUEGO}<span><b>${esc(quien(s.cor.a).n)}</b> corta la racha de ${esc(quien(s.cor.de).n)}${s.cor.co?` y se lleva: ${NOM[s.cor.co].toLowerCase()}`:''}</span>${s.cor.co?icono(s.cor.co):''}</p>`:'';
 const hay=(s,puede)=>s.f.length>1&&s.f.some(f=>puede(f.id));
 const orden=(s,x)=>(corte(s,x.quien)||racha(s,x.quien))+(hay(s,x.puede)?'<div class="ibq"><b>¿Quién sacará la tirada más alta?</b><span>Decidlo en el móvil. Acertar da un comodín.</span></div><div id="ibpro"></div>':'');
 /* a quién ha señalado cada ficha: el hueco está desde el principio, así el cartel no cambia de tamaño */
 const pro=(s,x)=>s.f.filter(f=>x.puede(f.id)||(s.pro||{})[f.id]).map(f=>`<span class="ibpa ${(s.pro||{})[f.id]?'ya':''}">${x.redonda(f.id)}<i>→</i>${(s.pro||{})[f.id]?x.redonda((s.pro||{})[f.id]):'<u>?</u>'}</span>`).join('');
 const pronos=(s,x)=>{const p=s.pr;return `<div class="iscar ancho ibpn"><h2>¡Pronóstico acertado!</h2><p>La tirada más alta: <b>${y(p.win.filter(i=>I.de(s,i)).map(i=>esc(x.quien(i).n)))}</b>, con ${p.m}.</p><div class="ibgs">${p.si.map((i,k)=>`<div style="--c:${x.quien(i).c};--i:${k}">${x.redonda(i)}<strong>${esc(x.quien(i).n)}</strong>${p.da[i]?`${icono(p.da[i],'gr')}<b>${NOM[p.da[i]]}</b><small>${LEY[p.da[i]]}</small>`:'<small>Ya llevaba un comodín</small>'}</div>`).join('')}</div></div>`};
 const aviso=(k,a,b)=>({gemelo:'¡Dado gemelo!',trucado:'¡Dado trucado!',bola:`¡Bola de nieve a ${b}!`,escudo:`¡Escudo! ${a} no se mueve`})[k];

 /* ---- móvil. s: E.isla ---- */
 const fi=(s,id)=>s.fs.find(f=>f.id===id)||{n:'',c:'#574a37'};
 const mio=(s,f)=>f&&f.co?`<div class="ibco">${icono(f.co)}<p><b>${NOM[f.co]}</b><span>${LEY[f.co]}</span></p></div>`:'';
 const pide=(s,yo1)=>!!yo1&&s.fs.length>1&&!!s.pro&&!s.pro[yo1];
 function movilOrden(s,yo1,env1){
  if(s.fs.length<2||!s.pro||!yo1)return'';const y1=s.pro[yo1],c=s.cor&&s.cor.a===yo1&&s.cor.co?`<p class="ibya">Cortáis la racha de ${esc(fi(s,s.cor.de).n)}: comodín para vosotros.</p>`:'';
  if(y1)return c+`<p class="ibya">Vuestro pronóstico: <b>${esc(fi(s,y1).n)}</b></p>`;if(env1)return c+'<p class="ibya">Enviado</p>';
  return c+`<h3 class="ibh">¿Quién sacará la tirada más alta?</h3><p class="ibs">${fi(s,yo1).co?'Ya lleváis un comodín: gastadlo para poder ganar otro.':'Acertar da un comodín.'}</p><div class="isap ibop">${s.dados.map(([id,d],i)=>`<button class="btn" style="background:${esc(fi(s,id).c)}" data-m="isla" data-a="p${i}"><span>${esc(fi(s,id).n)}</span><span class="isds">${d.map(c=>Retos.dadito(c,I.METAL[c]||'')).join('')}</span></button>`).join('')}</div>`}
 /* debajo del dado, a quien le toca tirar */
 function movilTurno(s){
  const u=s.us;if(!u)return'';
  if(u.k!=='bola')return `<button class="btn ibus" data-m="isla" data-a="usa">${icono(u.k)}<span><b>Usar ${NOM[u.k].toLowerCase()}</b><small>${LEY[u.k]}</small></span></button>`;
  return `<div class="ibbo"><p>${icono('bola')}<span><b>Tirar la bola de nieve</b><small>${I.BOLA} casillas atrás, y después tiráis</small></span></p>${u.ob.map((id,i)=>`<button class="btn" style="background:${esc(fi(s,id).c)}" data-m="isla" data-a="b${i}">${esc(fi(s,id).n)}</button>`).join('')}</div>`}
 function movilPronos(s,yo1){const p=s.pn,si=p.si.includes(yo1),k=p.da[yo1];return si?`<div class="espera"><h2>¡Pronóstico acertado!</h2>${k?`${icono(k,'gr')}<p>Os lleváis: <b>${NOM[k].toLowerCase()}</b></p>`:'<p>Ya llevabais un comodín.</p>'}</div>`:espera('La tirada más alta',y(p.win.map(i=>esc(fi(s,i).n))),8)}
 const paraMovil=s=>({...(s.paso==='orden'?{pro:s.pro||{},ok:Object.keys(s.pro||{}),...(s.cor?{cor:s.cor}:{})}:{}),...(s.paso==='turno'&&I.puedeUsar(s)?{us:{k:I.puedeUsar(s),ob:I.objetivos(s)}}:{}),...(s.paso==='pronos'?{pn:s.pr}:{})});
 const ayuda=()=>`<li>Al ver el orden de tirada, cada equipo dice en el móvil quién sacará la tirada más alta. Acertar da un comodín. Se lleva uno como mucho y se usa antes de tirar.<div class="ibay">${I.COMODINES.map(k=>`<p>${icono(k)}<b>${NOM[k]}</b><small>${LEY[k]}</small></p>`).join('')}</div></li><li>Quien gane a un equipo que lleva ${I.RACHA} minijuegos seguidos o más se lleva también un comodín.</li>`;
 return{NOM,LEY,icono,racha,hay,orden,pro,pronos,aviso,mio,pide,movilOrden,movilTurno,movilPronos,paraMovil,ayuda}
})();
