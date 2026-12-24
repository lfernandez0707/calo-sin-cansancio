/* Conexión tele-móviles. Los mensajes van cifrados con una clave que sale del código de la sala
   y pasan por dos servidores MQTT públicos a la vez: si uno cae, sigue el otro.
   Un servidor puede aceptar la conexión y no entregar nada: EMQX son dos nodos que a ratos no se pasan los
   mensajes (medido el 24/12/2026), y quien cae en el nodo donde no está la tele se queda mudo. Por eso cada
   enlace lleva su latido: el móvil dice «estoy aquí», la tele contesta con la lista de los que oye por ese
   mismo camino, y el enlace que no sale en la lista se rehace solo. La tele no se mueve; se mueven los móviles. */
/* varios nombres del mismo servidor: al rehacer se cambia de nombre para que el navegador no repita la IP que ya tenía */
const SERVIDORES=[['wss://broker.emqx.io:8084/mqtt','wss://broker-cn.emqx.io:8084/mqtt'],['wss://broker.hivemq.com:8884/mqtt']];
const LATIDO=4000,NUEVO=5000,MUDO=12000,MUDO_TELE=45000,INTENTO=30000;/* HiveMQ ha tardado hasta 28 s en aceptar: un intento no se corta antes */
const azar=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
async function conectar(codigo,esTele,alRecibir,alCambiar){
 const te=new TextEncoder(),td=new TextDecoder(),h=s=>crypto.subtle.digest('SHA-256',te.encode(s));
 const clave=await crypto.subtle.importKey('raw',await h('calo-clave-'+codigo),'AES-GCM',false,['encrypt','decrypt']);
 const tema='calosc/'+Array.from(new Uint8Array(await h('calo-tema-'+codigo)).slice(0,12),b=>b.toString(16).padStart(2,'0')).join('');
 const oigo=tema+(esTele?'/m':'/t'),digo=tema+(esTele?'/t':'/m'),vistos=new Set();
 const casi=ms=>ms*(.75+Math.random()*.5);/* con azar, para que 16 móviles no vuelvan todos a la vez */
 let acabado=false,contesta=0,conLatido=false,ultimo=Date.now(),despierto=0,conTele=Date.now();/* conTele: última vez que algún enlace iba y volvía */
 /* un hueco por servidor. s.sub: desde cuándo está suscrito; s.viejo: el enlace anterior, que sigue sirviendo hasta que entra el nuevo */
 const cs=SERVIDORES.map(()=>null),nombre=SERVIDORES.map(()=>0),caidas=SERVIDORES.map(()=>0),mudas=SERVIDORES.map(()=>0),piden=SERVIDORES.map(()=>0);
 const enlaces=()=>cs.flatMap(s=>s?s.viejo?[s,s.viejo]:[s]:[]);
 const vivo=()=>enlaces().some(s=>s.sub&&s.c.connected&&(cs.includes(s)||Date.now()-s.oido<6000)),avisa=()=>{if(!acabado&&alCambiar)alCambiar(vivo())};
 const mata=s=>{if(!s||s.muerto)return;s.muerto=true;s.sub=0;try{s.c.end(true)}catch(e){}};
 const cifra=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},clave,te.encode(JSON.stringify({...o,_:azar(6)})))),p=new Uint8Array(12+d.length);p.set(iv);p.set(d,12);return mqtt.Buffer?mqtt.Buffer.from(p):p};
 const late=async s=>{if(!s.sub)return;const t=Date.now();if(esTele)s.oye.forEach((x,k)=>{if(t-x>MUDO)s.oye.delete(k)});
  const p=await cifra(esTele?{_l:1,o:[...s.oye.keys()]}:{_l:1,d:s.id,e:cs.flatMap((x,i)=>x.sub?[i]:[])});if(!s.muerto&&s.c.connected)s.c.publish(digo,p)};
 const cae=s=>{if(s.muerto)return;const i=cs.indexOf(s);mata(s);if(i<0){cs.forEach(x=>{if(x.viejo===s)x.viejo=null})}else s.vuelve=Date.now()+casi(Math.min(8000,1200*1.7**caidas[i]++));avisa()};
 const abrir=i=>{
  const v=cs[i],t=Date.now(),l=SERVIDORES[i],s={id:azar(4),sub:0,nace:t,oido:t,bien:0,vuelve:0,muerto:false,oye:new Map(),viejo:null};
  if(v){if(v.sub){s.viejo=v;mata(v.viejo);v.viejo=null}else{s.viejo=v.viejo;v.viejo=null;mata(v)}}
  cs[i]=s;const c=s.c=mqtt.connect(l[nombre[i]++%l.length],{clientId:'calo'+azar(8),clean:true,reconnectPeriod:0,connectTimeout:INTENTO,keepalive:20});
  c.on('connect',()=>c.subscribe(oigo,(e,g)=>{if(s.muerto||acabado)return;if(e||g&&g[0]&&g[0].qos>2)return cae(s);
   s.sub=s.oido=Date.now();caidas[i]=0;mata(s.viejo);s.viejo=null;late(s);if(alCambiar)alCambiar(true)}));
  c.on('close',()=>{if(!acabado)cae(s)});
  c.on('error',()=>{});
  c.on('message',async(_,b)=>{if(s.muerto||acabado)return;try{const u8=new Uint8Array(b),m=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8.slice(0,12)},clave,u8.slice(12))));
   if(acabado)return;const t=s.oido=Date.now();
   if(m._l){
    if(esTele){const nuevo=!s.oye.has(m.d);if(typeof m.d==='string'&&m.d.length<20&&(s.oye.size<80||!nuevo))s.oye.set(m.d,t);if(Array.isArray(m.e))m.e.forEach(x=>{if(x in piden)piden[x]=t});
     /* al que llega se le contesta enseguida */if(nuevo&&!contesta)contesta=setTimeout(()=>{contesta=0;enlaces().forEach(late)},250)}
    else{conLatido=true;if(Array.isArray(m.o)&&m.o.includes(s.id)){s.bien=conTele=t;mudas[i]=0}}
    return}
   if(!conLatido)s.bien=conTele=t;/* tele con la versión anterior, sin latido */
   if(vistos.has(m._))return;vistos.add(m._);if(vistos.size>800)vistos.delete(vistos.values().next().value);alRecibir(m)}catch(e){if(!(e instanceof DOMException))console.error(e)}});
 };
 cs.forEach((_,i)=>abrir(i));
 const vigila=()=>{
  if(acabado)return;const t=Date.now();if(t-ultimo>5000)despierto=t;/* el móvil estaba dormido: se le da tiempo a oír antes de juzgar */ultimo=t;const solo=!vivo();
  /* sin ningún enlace bueno y con la tele oída hace poco, se busca deprisa: cada 4 s los primeros 45 s y cada 8 s
     hasta los 2 minutos. Después, la tele estará cerrada y se vuelve a la espera larga */
  const falta=t-conTele,prisa=cs.some(x=>x.sub&&t-x.bien<MUDO)||falta>120000?0:falta<45000?4000:8000;
  cs.forEach((s,i)=>{
   if(s.muerto){if(solo&&s.vuelve-t>2500)s.vuelve=t+casi(1500);else if(t>=s.vuelve)abrir(i);return}
   if(!s.sub){if(t-s.nace>INTENTO+3000)cae(s);return}
   if(esTele){if(t-Math.max(s.sub,s.oido,despierto)>MUDO_TELE*1.5**Math.min(3,mudas[i])&&t-piden[i]<MUDO&&cs.some(x=>x!==s&&x.sub&&t-x.oido<MUDO)){mudas[i]++;abrir(i)}else if(t-s.oido<MUDO)mudas[i]=0;return}
   /* a un enlace nuevo la tele le contesta enseguida: si no, mal nodo. Cada fallo seguido alarga la espera (puede que la tele esté cerrada) */
   if(t-Math.max(s.sub,s.bien,despierto)>(s.azar=s.azar||casi(1))*(prisa?s.bien?MUDO:prisa:Math.min(60000,(s.bien?MUDO:NUEVO)*1.5**mudas[i]))){mudas[i]++;abrir(i)}});
 };
 const reloj=setInterval(vigila,500),pulso=setInterval(()=>enlaces().forEach(late),LATIDO);
 /* Al desbloquear el móvil un enlace puede parecer vivo y estar muerto: se rehacen los que llevan `ms` sin oír nada.
    Los intentos en curso se dejan acabar, y la tele no cambia de nodo por esto: si lo hiciera, los móviles la perseguirían. */
 const renovar=ms=>{if(acabado)return;const t=Date.now();cs.forEach((s,i)=>{if(s.muerto?1:!esTele&&s.sub&&t-s.oido>=ms&&t-s.nace>8000)abrir(i)})};
 /* ha vuelto internet: lo que hubiera a medias ya no vale */
 const alVolver=()=>{const t=Date.now();cs.forEach((s,i)=>{if(s.muerto||t-s.nace>3000&&(!s.sub||t-s.oido>LATIDO*2))abrir(i)})};addEventListener('online',alVolver);
 return{vivo,renovar,
  /* por servidor: si está suscrito, si la ida y la vuelta con la tele funcionan (en la tele, a cuántos oye) y cuántas veces se ha abierto */
  estado:()=>cs.map((s,i)=>({sub:!!s.sub,bien:esTele?s.oye.size:!!s.sub&&Date.now()-s.bien<MUDO,abiertos:nombre[i]})),
  fin:()=>{acabado=true;clearInterval(reloj);clearInterval(pulso);clearTimeout(contesta);removeEventListener('online',alVolver);enlaces().forEach(mata)},
  async decir(o){const p=await cifra(o);let va=false;enlaces().forEach(s=>{if(!s.muerto&&s.c.connected){va=true;s.c.publish(digo,p)}});return va}};
}
