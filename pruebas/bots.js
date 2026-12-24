window.bots=async(cod,noms)=>{window.B=[];for(const n of noms){const b={id:'bot'+n,n,k:'',log:[]};
 b.r=await conectar(cod,false,m=>{if(m.t!=='e'||m.v<=(b.v||0))return;b.v=m.v;b.e=m;const me=m.js.find(p=>p.id===b.id);if(!me){b.r.decir({t:'hola',id:b.id,n});return}
  const key=m.k+m.fase;if(b.k===key||me.ok)return;let v;const g=m.juego,ot=m.js.filter(p=>p.id!==b.id),z=a=>a[Math.floor(Math.random()*a.length)];
  if(m.fase==='jugar'){if(g==='time')v={lat:Math.random()*100-40,lon:Math.random()*300-150,y:1940+Math.floor(Math.random()*70)};if(g==='cerca')v=Math.floor(Math.random()*300);if(g==='reto')v=['Pera','uvas','Plátano '+n,'melón'];if(g==='quien')v=z(m.js).id}
  if(m.fase==='votar')v=g==='trola'?m.d.prota===b.id?undefined:z(['verdad','trola']):z(ot).id;
  if(v!==undefined){b.k=key;setTimeout(()=>b.r.decir({t:'r',id:b.id,k:m.k,v}),1500+Math.random()*1500)}
  if(m.fase==='juicio'&&m.d.juez===b.id){b.k=key;setTimeout(()=>b.r.decir({t:'listo',id:b.id,k:m.k}),2500)}
 });B.push(b);setInterval(()=>b.r.decir({t:'hola',id:b.id,n}),2500);b.r.decir({t:'hola',id:b.id,n,ya:1})}return B.length};
