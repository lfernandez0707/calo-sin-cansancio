/* ================= HILO DIRECTO: del móvil a la tele sin pasar por internet =================
   Los mensajes de siempre van y vienen por los servidores de red.js, y tardan entre una y cinco décimas. Para el pádel es demasiado: aquí se abre además un canal WebRTC
   entre cada móvil y la tele, que en el mismo wifi tarda unas milésimas. El apretón de manos va por red.js, ya cifrado. Es un atajo y nada depende de él: todo se manda
   también por el camino de siempre, y si el wifi no deja, se juega igual con algo más de retraso.
   Por el canal solo entran raquetazos y la postura del móvil ('pad') y toques de los trineos y el sumo ('fie') hacia la tele y el estado ('e') hacia el móvil. */
const Directo=(()=>{
 const puede=typeof RTCPeerConnection!=='undefined',CFG={iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]},TOPE=60000;
 let hilos={},yo=null,pide=0,veces=0;
 /* la propuesta sale cuando ya se sabe por qué caminos se llega, o al segundo y medio con lo que haya */
 const lista=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,1500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
 const cierra=h=>{if(!h)return;h.fin=1;try{h.pc.close()}catch(e){}},abierto=h=>!!h&&!!h.dc&&h.dc.readyState==='open';
 const lee=(s,f)=>{if(typeof s!=='string'||s.length>TOPE)return;try{f(JSON.parse(s))}catch(e){}};
 /* ---- móvil: propone el canal, y otra vez si se cae ---- */
 async function movil(){
  if(!puede||!M||!M.dentro||!redM||!redM.vivo()||abierto(yo)||Date.now()<pide)return;pide=Date.now()+Math.min(60000,8000*1.6**veces++);cierra(yo);const pc=new RTCPeerConnection(CFG),h=yo={pc,n:azar(4),dc:pc.createDataChannel('p',{ordered:false,maxRetransmits:0})};
  h.dc.onopen=()=>{veces=0};h.dc.onmessage=e=>lee(e.data,m=>{if(m.t==='e')oirM(m)});h.dc.onclose=()=>{if(yo===h&&!h.fin)pide=Date.now()+1500};
  try{await pc.setLocalDescription(await pc.createOffer());await lista(pc);if(yo===h&&redM)redM.decir({t:'rtc',id:M.id,n:h.n,s:pc.localDescription.sdp})}catch(e){cierra(h)}}
 async function responde(m){if(!yo||m.id!==(M&&M.id)||m.n!==yo.n||yo.pc.signalingState!=='have-local-offer')return;try{await yo.pc.setRemoteDescription({type:'answer',sdp:m.s})}catch(e){}}
 /* ---- tele: contesta a quien esté en la sala ---- */
 async function propone(m){
  if(!puede||!G.j[m.id]||typeof m.s!=='string'||m.s.length>TOPE||typeof m.n!=='string'||hilos[m.id]&&hilos[m.id].n===m.n)return;cierra(hilos[m.id]);const pc=new RTCPeerConnection(CFG),id=m.id,h=hilos[id]={pc,n:m.n};
  pc.ondatachannel=e=>{h.dc=e.channel;h.dc.onmessage=e=>lee(e.data,x=>{if(x.id!==id||!G.j[id])return;if(x.t==='pad')Padel.oye(x);else if(x.t==='fie'){const f=Fiesta.de(G.juego);if(f&&f.oye)f.oye(x)}})};
  try{await pc.setRemoteDescription({type:'offer',sdp:m.s});await pc.setLocalDescription(await pc.createAnswer());await lista(pc);if(hilos[id]===h&&red)red.decir({t:'rtcr',id,n:h.n,s:pc.localDescription.sdp})}catch(e){cierra(h);delete hilos[id]}}
 const manda=(h,o)=>{if(!abierto(h))return false;try{h.dc.send(JSON.stringify(o));return true}catch(e){return false}};
 if(typeof document!=='undefined')setInterval(()=>{if(typeof M!=='undefined'&&M&&M.dentro&&!M.echado)movil()},1000);
 return{propone,responde,alTele:o=>manda(yo,o),/* lo que puede perderse (la postura del pádel): solo si el canal está vacío, para no hacer esperar a un golpe */suelto:o=>!!yo&&abierto(yo)&&!yo.dc.bufferedAmount&&manda(yo,o),alMovil:o=>Object.values(hilos).forEach(h=>manda(h,o)),cuantos:()=>Object.values(hilos).filter(abierto).length,va:()=>abierto(yo),con:id=>abierto(hilos[id])}
})();
