/* Conexión tele-móviles. Los mensajes van cifrados con una clave que sale del código de la sala
   y pasan por dos servidores MQTT públicos a la vez: si uno cae, sigue el otro. */
const SERVIDORES=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
async function conectar(codigo,esTele,alRecibir,alCambiar){
 const te=new TextEncoder(),td=new TextDecoder(),h=s=>crypto.subtle.digest('SHA-256',te.encode(s));
 const clave=await crypto.subtle.importKey('raw',await h('calo-clave-'+codigo),'AES-GCM',false,['encrypt','decrypt']);
 const tema='calosc/'+Array.from(new Uint8Array(await h('calo-tema-'+codigo)).slice(0,12),b=>b.toString(16).padStart(2,'0')).join('');
 const oigo=tema+(esTele?'/m':'/t'),digo=tema+(esTele?'/t':'/m'),vistos=new Set();
 let acabado=false;const cs=[];
 const vivo=()=>cs.some(x=>x.c.connected),avisa=()=>{if(!acabado&&alCambiar)alCambiar(vivo())};
 /* cada hueco guarda su cliente; si se cambia por otro, los avisos del viejo ya no cuentan */
 const abrir=i=>{
  const c=mqtt.connect(SERVIDORES[i],{clientId:'calo'+azar(8),clean:true,reconnectPeriod:2500,connectTimeout:9000,keepalive:20});
  const s=cs[i]={c,oido:Date.now(),nace:Date.now()},mio=()=>cs[i]===s&&!acabado;
  c.on('connect',()=>c.subscribe(oigo,()=>{if(mio()){s.oido=Date.now();if(alCambiar)alCambiar(true)}}));
  c.on('close',()=>{if(mio())avisa()});
  c.on('error',()=>{});
  c.on('message',async(_,b)=>{if(!mio())return;s.oido=Date.now();try{const u8=new Uint8Array(b),m=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8.slice(0,12)},clave,u8.slice(12))));
   if(vistos.has(m._))return;vistos.add(m._);if(vistos.size>800)vistos.delete(vistos.values().next().value);alRecibir(m)}catch(e){if(!(e instanceof DOMException))console.error(e)}});
 };
 SERVIDORES.forEach((_,i)=>abrir(i));
 /* Al desbloquear el móvil o cambiar de red, un enlace puede parecer vivo y estar muerto:
    se rehacen los caídos y los que llevan `ms` sin oír nada. */
 const renovar=ms=>{if(acabado)return;const t=Date.now();cs.forEach((s,i)=>{if(t-s.nace<4000||s.c.connected&&t-s.oido<ms)return;abrir(i);try{s.c.end(true)}catch(e){}});avisa()};
 const alVolver=()=>renovar(10000);addEventListener('online',alVolver);
 return{vivo,renovar,fin:()=>{acabado=true;removeEventListener('online',alVolver);cs.forEach(s=>s.c.end(true))},
  async decir(o){const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},clave,te.encode(JSON.stringify({...o,_:azar(6)})))),p=new Uint8Array(12+d.length);p.set(iv);p.set(d,12);
   let va=false;cs.forEach(({c})=>{if(c.connected){va=true;c.publish(digo,mqtt.Buffer?mqtt.Buffer.from(p):p)}});return va}};
}
