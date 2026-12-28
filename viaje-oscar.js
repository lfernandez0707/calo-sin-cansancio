/* Los Óscar del viaje. Desde el 28 se vota en secreto, y se puede cambiar hasta la Gran Final, que es donde se cuentan.
   voto: [premio, persona, por qué]. Manda el último. No vale votarse. Nada de esto sale antes en ningún sitio: ni en el Diario ni en los puntos. */
(()=>{
 const PREMIOS=[{e:'🧦',n:'El despiste del viaje',x:'Se lo ha dejado todo por ahí'},{e:'😂',n:'La risa del viaje',x:'Quien más os ha hecho reír'},{e:'🍤',n:'El estómago sin fondo',x:'Siempre hay hueco para otra tapa'},
  {e:'💬',n:'La frase del viaje',x:'Quien ha soltado la mejor burrada'},{e:'🎓',n:'El Cuñado de Honor',x:'Lecciones que nadie había pedido'},{e:'🧳',n:'El compañero ideal',x:'Con quien repetirías mañana mismo'}],GANA=2,ACIERTA=1,LARGO=70;
 const ent=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,nom=p=>typeof U==='undefined'?'P'+p:U.nom(p),lista=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0],lim=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
 const de=(s,p)=>s.v[p]||{};
 /* {gana:[personas], n: votos que ha sacado}. Hacen falta dos votos para que haya premio */
 const cuenta=(s,k)=>{const n={};for(const p in s.v){const v=s.v[p][k];if(v)n[v.q]=(n[v.q]||0)+1}const m=Math.max(0,...Object.values(n));return{n:m,gana:m>1?Object.keys(n).map(Number).filter(p=>n[p]===m):[]}};
 let voy=null;
 Viaje.juego({id:'oscar',nombre:'Los Óscar',orden:8.3,PREMIOS,GANA,ACIERTA,cuenta,nuevo:()=>({v:{},g:null}),
  tipos:{voto:{vale:x=>Array.isArray(x)&&x.length===3&&ent(x[0],0,PREMIOS.length-1)&&Viaje.GENTE.includes(x[1])&&typeof x[2]==='string'&&x[2].length<=LARGO,
   pasa(s,e,c){const[k,q,t]=e.x;if(c.d<1||q===e.p)return;(s.v[e.p]=s.v[e.p]||{})[k]={q,t:t.trim()}}}},
  cierra(s,c,d){if(d<2)return;s.g={};const da=(p,n)=>{s.g[p]=(s.g[p]||0)+c.suma(p,n,'Óscar')};
   PREMIOS.forEach((_,k)=>{const r=cuenta(s,k);r.gana.forEach(p=>da(p,GANA));for(const p of c.gente){const v=de(s,p)[k];if(v&&r.gana.includes(v.q))da(p,ACIERTA)}})},
  /* seis premios en dos escenas; los puntos, con la última */
  escenas(s,c,d){if(d<2)return[];const l=PREMIOS.map((z,k)=>{const r=cuenta(s,k);if(!r.gana.length)return null;const t=Object.values(s.v).map(v=>v[k]).filter(v=>v&&v.t&&r.gana.includes(v.q)).map(v=>v.t),f=t.length?t[Viaje.sorteo([c.cod,'oscar',k].join('/'),t.length)]:'';
     return`<p class="gran">${z.e} ${z.n}: <b>${lista(r.gana.map(nom))}</b>, con ${r.n} votos.</p>${f?`<p>Por algo será: «${lim(f)}»</p>`:''}`}).filter(Boolean);if(!l.length)return[];
   const pts=Object.keys(s.g||{}).map(Number).filter(p=>s.g[p]).sort((a,b)=>s.g[b]-s.g[a]||a-b).map(p=>[p,s.g[p]]),m=l.length>3?3:l.length;
   return l.length>3?[{t:'Los Óscar del viaje',html:l.slice(0,m).join(''),pts:[],sus:1},{t:'Y los tres grandes',html:l.slice(m).join(''),pts}]:[{t:'Los Óscar del viaje',html:l.join(''),pts,sus:1}]},
  tarjeta(s,c,yo){const t='Los Óscar';if(c.fin)return{t,x:'Ya están entregados',toca:false};if(c.d<1)return{t,x:'Empieza el lunes 28',toca:false};const f=PREMIOS.length-Object.keys(de(s,yo)).length;
   return{t,x:f?f===PREMIOS.length?'Seis premios por votar':`Te ${f>1?'quedan':'queda'} ${f} por votar`:'Todo votado',toca:!!f&&c.d>1}},
  pantalla(s,c,yo){
   if(c.d<1)return'<section class="caja"><h2>Los Óscar</h2><p class="gran">Empieza el lunes 28.</p></section>';
   if(c.fin)return`<section class="caja os"><h2>Los premiados</h2>${PREMIOS.map((z,k)=>{const r=cuenta(s,k);return`<div class="osp"><i aria-hidden="true">${z.e}</i><span><b>${z.n}</b><small>${r.gana.length?`${lista(r.gana.map(nom))}, con ${r.n} votos`:'Desierto'}</small></span>${r.gana.length?U.cara(r.gana[0]):''}</div>`}).join('')}</section>`;
   const m=de(s,yo),n=Object.keys(m).length;
   return`<section class="caja os"><h2>${n===PREMIOS.length?'Todo votado':'Vota en secreto'}</h2><p>${n===PREMIOS.length?'Puedes cambiarlos hasta la Gran Final.':'Se destapa en la Gran Final del 29.'}</p>${PREMIOS.map((z,k)=>`<button class="osp ${m[k]?'ya':''}" data-a="oscar.vota" data-x="${k}"><i aria-hidden="true">${z.e}</i><span><b>${z.n}</b><small>${m[k]?'Votado. Toca para cambiarlo':z.x}</small></span><strong>${m[k]?'✓':'Votar'}</strong></button>`).join('')}
    ${n?U.tapa('oscar',`<ul class="osv">${PREMIOS.map((z,k)=>m[k]?`<li>${z.e} ${z.n}: <b>${nom(m[k].q)}</b>${m[k].t?`<small>«${U.esc(m[k].t)}»</small>`:''}</li>`:'').join('')}</ul>`,'Ver mis votos'):''}
    ${U.reglas('oscar',{pasos:['Elige a alguien para cada premio. <b>No vale votarte.</b>','Si quieres, di por qué: se leerá en la Gala <b>sin decir quién lo escribió</b>.','En la <b>Gran Final</b> se abren los sobres.'],puntos:[['+'+GANA,'por cada Óscar que ganes'],['+'+ACIERTA,'por votar a quien lo gana']],ojo:['Nadie ve lo que votas, ni siquiera que has votado.','Hacen falta al menos dos votos para ganar un premio.','El 29 todo vale doble. Los Óscar, también.']})}</section>`},
  haz:{
   vota(x,s,c,yo){const k=+x,z=PREMIOS[k];U.elige(`${z.e} ${z.n}`,z.x+'.',c.gente.filter(p=>p!==yo),q=>{voy=[k,q];const a=de(s,yo)[k];
     U.hoja(`<h2>${U.nom(q)}</h2><p>${z.n}</p><form id="os-f" class="osf" novalidate><label for="os-t">¿Por qué? <small>Si quieres</small></label><textarea id="os-t" rows="2" maxlength="${LARGO}" placeholder="Se dejó el gorro en tres bares">${a&&a.q===q?U.esc(a.t):''}</textarea><button class="bt rojo">Meter en el sobre</button></form>`);
     document.getElementById('os-f').onsubmit=e=>{e.preventDefault();const t=document.getElementById('os-t').value.replace(/\s+/g,' ').trim().slice(0,LARGO);U.cierra();U.apunta('oscar.voto',[...voy,t]);U.toast('Voto guardado en el sobre')}})}}});
})();
