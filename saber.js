/* ================= LO PROPIO DE «EL QUE MÁS SE ACERQUE», TIMEGUESSER Y «RETO RELÁMPAGO» =================
   Las reglas y las fases siguen en tele.js y reglas.js; aquí van sus pantallas del destape, para no tocar más tele.js. Las respuestas no cambian de forma:
   un número en cerca, {lat,lon,y} en time y una lista en reto. Nada de esto va a los móviles. */
const Saber=(()=>{
 const ini=n=>[...String(n||'?').trim()][0]||'?';
 /* la recta: cada uno en su cifra. En el destape la escala sale solo de lo dicho (no delata la buena); al revelar entra la buena, se reajusta y cada uno
    traza su distancia. Si las cifras van de lo pequeño a lo enorme, la escala es logarítmica: un disparate no aplasta al resto */
 function escala(l){let lo=Math.min(...l),hi=Math.max(...l);if(lo===hi){lo-=Math.max(1,Math.abs(lo)*.1);hi+=Math.max(1,Math.abs(hi)*.1)}const lg=lo>0&&hi/lo>12,f=v=>lg?Math.log10(v):v,A=f(lo),B=f(hi);return v=>+(5+90*(f(Math.max(lo,Math.min(hi,v)))-A)/(B-A)).toFixed(2)}
 function recta(r,a,tap,cifra=fmt){
  if(!r.length)return '';const vs=r.map(x=>x[1]),p0=escala(vs),p1=tap?p0:escala([...vs,a]),pos=r.map(([i,v])=>({i,v,x:p1(v),de:p0(v)})).sort((x,y)=>x.x-y.x),pisos=[];
  pos.forEach(o=>{let k=0;while(pisos[k]!==undefined&&o.x-pisos[k]<6)k++;o.y=Math.min(k,3);pisos[o.y]=o.x});
  const ax=tap?0:p1(a),mk=o=>{const p=G.j[o.i];return p?`<b class="rm" style="--c:${p.c};--x:${o.x}%;--de:${o.de}%;--y:${o.y}">${esc(ini(p.n))}</b>`:''};
  return `<div class="recta ${tap?'':'abre'}" aria-hidden="true"><i class="rl"></i>${tap?'':pos.map(o=>`<s class="rd" style="--c:${(G.j[o.i]||{}).c};--l:${Math.min(o.x,ax)}%;--w:${Math.abs(o.x-ax)}%;--y:${o.y};--k:${Math.abs(o.x-ax)}"></s>`).join('')}${pos.map(mk).join('')}${tap?'':`<b class="ra" style="--x:${ax}%"><u>${esc(cifra(a))}</u></b>`}</div>`}
 /* ---- El que más se acerque ---- */
 function cerca(tap){const d=G.d,a=G.it.a,r=Object.entries(d.res||{}).filter(([i])=>G.j[i]).sort((x,y)=>tap?x[1]-y[1]:Math.abs(x[1]-a)-Math.abs(y[1]-a));
  return `<div class="card cer"><div class="q2">${esc(d.q)}</div><div class="ans" ${tap?'':'id="cuenta"'}>${tap?'¿?':d.sol}</div>${recta(r,a,tap)}${!tap&&G.it.n?`<p class="note">${esc(G.it.n)}</p>`:''}<div class="filas">${r.slice(0,AFORO).map(([i,v],k)=>fila(i,fmt(v),tap,tap?k:r.length-1-k))/* al revelar, el cartel del más cercano sale el último */.join('')}</div></div>`}
 /* lo que lleva cada pantalla desde que salió: si la tele se repinta a medias, la animación sigue por donde iba (las esperas, en calc(… - var(--t))) */
 let vk='',v0=0;const va=()=>{const k=G.k+G.fase;if(k!==vk){vk=k;v0=performance.now()}return quieto()?99:((performance.now()-v0)/1000).toFixed(2)};
 /* ---- TimeGuesser: primero dónde (el mapa) y luego cuándo (el año); la foto da puntos por las dos cosas y la suma decide quién cobra ---- */
 const LUGAR=r=>Math.round(5000*Math.exp(-r.km/1500)),miles=n=>fmt(n);
 function mapa(it,res,tap){
  const real=proj(it.lon,it.lat),l=Object.entries(res).filter(([i,o])=>o.lat!=null&&G.j[i]),ps=(tap?[]:[real]).concat(l.map(([,o])=>proj(o.lon,o.lat)));if(!ps.length)ps.push(real);/* en el destape el encuadre sale solo de lo marcado: no delata la foto */
  const xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=Math.max(60,(x1-x0)*1.35),h=Math.max(w*.56,(y1-y0)*1.35);w=Math.max(w,h/.56);h=w*.56;
  const vb=[(x0+x1)/2-w/2,(y0+y1)/2-h/2,w,h],u=w/600;let mk='';
  l.forEach(([i,o],k)=>{const[X,Y]=proj(o.lon,o.lat);if(!tap)mk+=`<line class="tln" pathLength="1" x1="${real[0]}" y1="${real[1]}" x2="${X}" y2="${Y}" stroke="${o.col}" stroke-width="${2.6*u}" style="--k:${k}"/>`;mk+=`<g class="mk2">${pinSVG(X,Y,u*1.3,o.col)}</g>`});
  if(!tap)mk+=`<g class="treal"><circle cx="${real[0]}" cy="${real[1]}" r="${11*u}" fill="#f0b428" stroke="#141413" stroke-width="${2.6*u}"/><circle cx="${real[0]}" cy="${real[1]}" r="${4*u}" fill="#141413"/></g>`;
  mundoDefs();return `<div class="mapw revmap"><svg class="map" viewBox="${vb.map(v=>v.toFixed(3)).join(' ')}"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#b7c3b8"/><use href="#mundo"/><g>${labelsSVG(vb,600,'',true)}</g>${mk}</svg></div>`}
 /* la cuenta de cada foto, en su fila: lugar + año = puntos. Así se ve por qué cobra antes quien más suma, aunque otro esté más cerca en kilómetros */
 /* con 7 u 8 el cartel es estrecho: el año arriba y los kilómetros junto a la barra, en vez de los puntos, que ya dice la barra */
 const cuenta=(h,o,km)=>{const a=LUGAR(o),b=o.x-a;return h.replace(/<\/div>$/,`<ins class="tgb" title="Lugar ${miles(a)} + año ${miles(b)}"><kbd><u class="tl" style="width:${a/100}%"></u><u class="ta" style="width:${b/100}%"></u></kbd><small>${km?fmt(o.km)+'\u00a0km':miles(o.x)}</small></ins></div>`)};
 function time(tap){const d=G.d,it=G.it,r=Object.entries(d.res||{}).filter(([i])=>G.j[i]);if(!tap)r.sort((a,b)=>b[1].x-a[1].x);
  return `<div class="revt tg2 ${tap?'tapado':'abre'}" style="--t:${va()}s"><div><div class="tgw"><img src="${esc(d.img)}" alt=""></div><div class="ans" ${tap?'':'id="cuenta"'}>${tap?'¿?':it.a}</div><p class="q2" ${tap?'id="intriga"':''}>${tap?intriga():esc(it.q)}</p>${tap?'':`<p class="cred">Foto: ${esc(it.c)} · Wikimedia Commons</p>`}</div><div class="${r.length>5?'muchas':''}">${mapa(it,d.res||{},tap)}${tap||!r.length?'':`<p class="tgl"><b class="tl">Lugar</b> + <b class="ta">año</b> = puntos de la foto${/* con más de 6, las filas solo llevan los extras: la regla general, aquí */apretado()&&!Varios.act()?deEquipos()?'. Cobra el equipo que más suma':'. Cobran todos: más puntos, más turrones':''}</p>`}<div class="filas">${r.slice(0,AFORO).map(([i,o],k)=>{const km=r.length>6&&Plato.es(),h=fila(i,tap||km?o.y:`${o.y} · ${fmt(o.km)}\u00a0km`,tap,tap?k:r.length-1-k);return tap?h:cuenta(h,o,km)}).join('')}</div></div></div>`}
 /* ---- Reto relámpago: todas las palabras sobre la mesa. Las que valen, del color de quien las dijo; las repetidas o tachadas por el jurado, tachadas y con los colores de todos los que las dijeron ---- */
 function reto(){const d=G.d,op=(d.op||[]).filter(o=>G.j[o.id]),m=new Map();
  op.forEach(o=>o.items.forEach(x=>{const w=limpio(x.tx)||x.tx;let e=m.get(w);if(!e)m.set(w,e={tx:x.tx,ids:[],mal:false});if(!e.ids.includes(o.id))e.ids.push(o.id);if(x.rep||x.no)e.mal=true}));
  const l=[...m.values()].sort((a,b)=>a.mal-b.mal||op.findIndex(o=>o.id===a.ids[0])-op.findIndex(o=>o.id===b.ids[0])),bien=l.filter(e=>!e.mal).length;
  const r=op.slice().sort((a,b)=>validas(b)-validas(a));
  return `<div class="card ret" style="--t:${va()}s"><div class="q2">${esc(d.q)}</div><div class="nube ${l.length>24?'mucha':''}">${l.map((e,k)=>`<span class="ch ${e.mal?'mal':''}" style="--c:${G.j[e.ids[0]].c};--k:${k}">${esc(e.tx)}${e.mal?`<i>${e.ids.map(i=>`<b style="--c:${G.j[i].c}">${esc(ini(G.j[i].n))}</b>`).join('')}</i>`:''}</span>`).join('')||'<p class="note">Nadie ha escrito nada</p>'}</div><p class="note">${bien===1?'1 vale':bien+' valen'}${l.length>bien?`, ${l.length-bien===1?'1 se tacha':l.length-bien+' se tachan'}: repetidas o fuera`:''}</p><div class="filas">${r.slice(0,AFORO).map((o,k)=>fila(o.id,validas(o)===1?'1 válida':validas(o)+' válidas',0,r.length-1-k)).join('')}</div></div>`}
 /* ================= MÓVIL ================= */
 /* la cifra, con un teclado propio y grande: sin el del sistema tapando media pantalla. El campo #cif sigue ahí (lo leen el envío y las pruebas) */
 /* con coma, que hay cifras con decimales (una portería mide 7,32 m); el «000» no cabía y casi nunca hace falta */
 const TECLAS=['1','2','3','4','5','6','7','8','9','0',',','⌫'];
 const formCerca=d=>pregunta(d.q)+`<div class="uno tecl"><input id="cif" class="tin" inputmode="none" autocomplete="off" enterkeyhint="send" aria-label="Tu cifra" aria-describedby="cifv" placeholder="Tu cifra" value="${esc(bor.v||'')}"><p class="note" id="cifv">${mvCifra(bor.v)||(bor.v?'':'Toca las teclas')}</p><div class="teclas">${TECLAS.map(k=>`<button data-m="tecla" data-k="${k}" ${k==='⌫'?'aria-label="Borrar"':''}>${k}</button>`).join('')}</div></div>${mvEnviar('cerca')}`;
 if(typeof ACM!=='undefined')ACM.tecla=b=>{const i=$('cif');if(!i)return;const k=b.dataset.k;let v=String(i.value||'').replace(/[^\d,]/g,'');if(k===','&&v.includes(','))return;v=k==='⌫'?v.slice(0,-1):k===','?(v||'0')+k:(v==='0'?'':v)+k;if(v.length>13)return;i.value=v;bor.v=v;$('cifv').textContent=mvCifra(v)||(v?'':'Toca las teclas');const f=$('mverr');if(f)f.textContent='';vibra(k==='⌫'?6:10);mvGuarda()};
 /* mientras la tele destapa: lo que contestaste, para no quedarse mirando un «mira la tele» */
 const SUSP=['time','cerca','porc','precio','linea'];let ult=null;
 /* en la línea se guardan los nombres: en el destape a los móviles ya no les llegan */
 const guarda=v=>{ult={k:E.k,v,tx:E.juego==='linea'&&v!=null?[...String(v)].map(i=>(E.d.c||[])[+i]):null}};
 const susp=g=>E.susp&&SUSP.includes(g)&&ult&&ult.k===E.k?(ult.tx?espera('¡Se destapa!','Mira la tele: van saliendo los años.',6)+`<ol class="lnr">${ult.tx.map(t=>`<li>${esc(t||'')}</li>`).join('')}</ol>`:espera('¡Se destapa!','Mira la tele: ahora se ve quién se acerca más.',6)+`<p class="tuya"><span>${E.uno?'Dijisteis':'Dijiste'}</span><b>${esc(mvResumen(ult.v))}</b></p>`):'';
 return{recta,escala,cerca,time,reto,va,formCerca,guarda,susp}})();
