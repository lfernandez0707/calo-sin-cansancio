/* El viaje, de móvil a móvil y sin tele. Cada persona tiene un buzón en los dos servidores de red.js; el buzón guarda su último
   mensaje, cifrado con el código del viaje, así que quien llega tarde lo encuentra. Los servidores son públicos y pueden vaciarse:
   por eso cada móvil guarda el viaje entero y repone lo que falte. Todo se junta sumando apuntes, nunca se pisa. */
function redViaje(cod,{todo,yo=()=>undefined,llega,estado}){
 const te=new TextEncoder(),td=new TextDecoder(),URLS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],hex=(b,n)=>Array.from(new Uint8Array(b)).slice(0,n).map(x=>x.toString(16).padStart(2,'0')).join('');
 let clave,tema,fin=false;const cs=[];
 const lista=(async()=>{const b=await crypto.subtle.importKey('raw',te.encode(cod),'PBKDF2',false,['deriveBits']),bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:te.encode('calo-viaje-1'),iterations:150000,hash:'SHA-256'},b,512);
  clave=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);tema='calosc/v1/'+hex(bits.slice(32),14)})();
 const cifra=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},clave,te.encode(JSON.stringify(o)))),p=new Uint8Array(12+d.length);p.set(iv);p.set(d,12);return mqtt.Buffer?mqtt.Buffer.from(p):p};
 const abre=async b=>{const u=new Uint8Array(b);return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},clave,u.slice(12))))};
 const vivo=()=>cs.some(s=>s.sub),avisa=()=>estado&&estado(vivo());
 /* manda el buzón de p a un servidor si allí falta algo de lo que sabe este móvil */
 async function repone(s,p){const m=todo()[p];if(!m||fin||!s.sub||!s.c.connected)return;const l=Object.values(m),ya=s.hay[p];if(ya&&l.every(e=>ya.has(e.i)))return;
  const b=await cifra({p:+p,e:l});if(!s.sub||!s.c.connected)return;s.c.publish(tema+'/'+p,b,{qos:1,retain:true},err=>{if(!err){const x=s.hay[p]=s.hay[p]||new Set;l.forEach(e=>x.add(e.i))}})}
 /* si ya hay un repaso pendiente, se deja: aplazarlo con cada mensaje que llega haría que no saliera nunca */
 const revisa=(s,ms)=>{if(s.r)return;s.r=setTimeout(()=>{s.r=0;Object.keys(todo()).forEach(p=>repone(s,p))},ms)};
 lista.then(()=>{if(fin)return;URLS.forEach(url=>{const s={sub:false,hay:{}};cs.push(s);
  const c=s.c=mqtt.connect(url,{clientId:'calov'+hex(crypto.getRandomValues(new Uint8Array(8)),8),clean:true,reconnectPeriod:5000,connectTimeout:30000,keepalive:30});
  /* al entrar, primero se escucha lo que hay y después se repone; con azar, para que no lo hagan todos a la vez */
  c.on('connect',()=>{s.hay={};c.subscribe(tema+'/+',{qos:1},(e,g)=>{if(e||g&&g[0]&&g[0].qos>2)return;s.sub=true;avisa();setTimeout(()=>{if(yo()!==undefined)repone(s,yo())},400);revisa(s,2500+Math.random()*3000)})});
  c.on('close',()=>{s.sub=false;avisa()});c.on('error',()=>{});
  c.on('message',async(t,b)=>{if(fin||b.length>4e5)return;try{const m=await abre(b);if(!Number.isInteger(m.p)||!Array.isArray(m.e)||t!==tema+'/'+m.p)return;s.hay[m.p]=new Set(m.e.map(e=>e&&e.i));llega(m.p,m.e);revisa(s,1500+Math.random()*5000)}catch(e){}})})});
 return{vivo,manda:p=>cs.forEach(s=>repone(s,p)),despierta:()=>cs.forEach(s=>{if(!s.c.connected)s.c.reconnect()}),fin(){fin=true;cs.forEach(s=>{clearTimeout(s.r);s.c.end(true)})}}}
