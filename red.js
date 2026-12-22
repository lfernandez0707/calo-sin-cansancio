/* Conexión tele-móviles. Los mensajes van cifrados con una clave que sale del código de la sala
   y pasan por dos servidores MQTT públicos a la vez: si uno cae, sigue el otro. */
const SERVIDORES=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
async function conectar(codigo,esTele,alRecibir,alCambiar){
 const te=new TextEncoder(),td=new TextDecoder(),h=s=>crypto.subtle.digest('SHA-256',te.encode(s));
 const clave=await crypto.subtle.importKey('raw',await h('calo-clave-'+codigo),'AES-GCM',false,['encrypt','decrypt']);
 const tema='calosc/'+Array.from(new Uint8Array(await h('calo-tema-'+codigo)).slice(0,12),b=>b.toString(16).padStart(2,'0')).join('');
 const oigo=tema+(esTele?'/m':'/t'),digo=tema+(esTele?'/t':'/m'),vistos=new Set();
 const cs=SERVIDORES.map(u=>{
  const c=mqtt.connect(u,{clientId:'calo'+azar(8),clean:true,reconnectPeriod:2500,connectTimeout:9000,keepalive:30});
  c.on('connect',()=>c.subscribe(oigo,()=>alCambiar&&alCambiar(true)));
  c.on('close',()=>alCambiar&&alCambiar(cs.some(x=>x.connected)));
  c.on('error',()=>{});
  c.on('message',async(_,b)=>{try{const u8=new Uint8Array(b),m=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8.slice(0,12)},clave,u8.slice(12))));
   if(vistos.has(m._))return;vistos.add(m._);if(vistos.size>800)vistos.delete(vistos.values().next().value);alRecibir(m)}catch(e){if(!(e instanceof DOMException))console.error(e)}});
  return c});
 return{vivo:()=>cs.some(c=>c.connected),fin:()=>cs.forEach(c=>c.end(true)),
  async decir(o){const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},clave,te.encode(JSON.stringify({...o,_:azar(6)})))),p=new Uint8Array(12+d.length);p.set(iv);p.set(d,12);
   cs.forEach(c=>{if(c.connected)c.publish(digo,mqtt.Buffer?mqtt.Buffer.from(p):p)})}};
}
