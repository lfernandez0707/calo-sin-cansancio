/* Dos servidores MQTT de mentira dentro de la página, para probar cortes, duplicados y desorden
   sin cargar los servidores públicos. Con red:'real' se usan los de verdad. */
function crearRed(op){
 const servidores=[],cuenta={enviados:0,entregados:0,perdidos:0,duplicados:0,bytes:0};
 const srv=i=>servidores[i]||(servidores[i]={vivo:!(op.caidos||[]).includes(i),clientes:new Set()});
 const azar=(a,b)=>a+Math.random()*(b-a);
 class Cliente{
  constructor(w,s){this.w=w;this.s=s;this.f={};this.temas=new Set();this.connected=false;this.acabado=false;s.clientes.add(this);
   w.addEventListener('pagehide',()=>this.end());setTimeout(()=>this.intenta(),azar(20,120))}
  on(e,f){(this.f[e]=this.f[e]||[]).push(f);return this}
  emite(e,...a){if(this.acabado)return;for(const f of this.f[e]||[])try{f(...a)}catch(x){PRUEBA.error('red',x.stack)}}
  intenta(){if(this.acabado||this.connected)return;if(this.s.vivo){this.connected=true;this.emite('connect')}else{this.emite('error',Error('caído'));this.emite('close');setTimeout(()=>this.intenta(),2500)}}
  corta(){if(!this.connected)return;this.connected=false;this.temas.clear();this.emite('close');setTimeout(()=>this.intenta(),2500)}
  subscribe(t,cb){setTimeout(()=>{if(this.connected){this.temas.add(t);cb&&cb(null,[])}},azar(10,60))}
  publish(t,p){if(!this.connected)return;cuenta.enviados++;cuenta.bytes+=p.length;const b=Uint8Array.from(p);
   for(const c of this.s.clientes){if(!c.temas.has(t))continue;
    if(Math.random()<(op.perdida||0)){cuenta.perdidos++;continue}
    const n=Math.random()<(op.duplica||0)?2:1;if(n>1)cuenta.duplicados++;
    for(let i=0;i<n;i++)setTimeout(()=>{if(c.connected&&!c.acabado){cuenta.entregados++;c.emite('message',t,b)}},azar(15,60)+(Math.random()<(op.desorden||0)?azar(300,4000):0))}}
  end(){this.acabado=true;this.connected=false;this.s.clientes.delete(this)}
 }
 return{cuenta,op,
  servidor(i,vivo){const s=srv(i);s.vivo=vivo;if(!vivo)[...s.clientes].forEach(c=>c.corta())},
  conectar(w,quien,lib,url,o){
   let i=(op.urls=op.urls||[]).indexOf(url);if(i<0)i=op.urls.push(url)-1;
   if(op.red==='real'){const c=lib.connect((op.caidos||[]).includes(i)?'ws://127.0.0.1:9/mqtt':url,o);
    c.on('packetsend',p=>{if(p.cmd==='publish')cuenta.enviados++});c.on('message',()=>cuenta.entregados++);return c}
   return new Cliente(w,srv(i))}};
}
