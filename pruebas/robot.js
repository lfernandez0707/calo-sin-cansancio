/* Un jugador que toca los botones del móvil real. Si la pantalla cambia y no encuentra cómo contestar,
   lo anota como aviso y contesta por detrás para que la partida siga. */
const lee=(m,c)=>{try{return m.contentWindow.eval(c)}catch(e){return undefined}};
const uno=a=>a[Math.floor(Math.random()*a.length)];
class Robot{
 constructor(sala,nombre,marco){Object.assign(this,{sala,nombre,marco,clave:'',t0:0,espera:0,intentos:0,quieto:false,respuestas:0,avisos:new Set()})}
 get E(){return lee(this.marco,'E')}
 get M(){return lee(this.marco,'M')}
 get yo(){const E=this.E,M=this.M;return E&&M&&E.js.find(p=>p.id===M.id)}
 q(s){try{return this.marco.contentDocument.querySelector(s)}catch(e){return null}}
 toca(s){const b=typeof s==='string'?this.q(s):s;if(!b||b.disabled)return false;b.click();return true}
 pon(s,v){const i=this.q(s);if(!i)return false;i.value=v;i.dispatchEvent(new i.ownerDocument.defaultView.Event('input',{bubbles:true}));return true}
 mueve(){
  if(this.quieto)return;const M=this.M;if(!M)return;
  if(!M.dentro){if(this.pon('#nom',this.nombre))this.toca('#pnom button');return}
  const E=this.E,yo=this.yo;if(!E||!yo)return;
  const ahora=Date.now(),clave=E.fase+E.k+E.juego+E.ronda;
  if(clave!==this.clave){this.clave=clave;this.t0=ahora;this.espera=100+Math.random()*400;this.intentos=0;return}
  if(ahora-this.t0<this.espera)return;
  const otra=ms=>{this.t0=ahora;this.espera=ms;this.intentos++};
  if(E.fase==='jugar'&&E.juego!=='bicho'||E.fase==='votar'){
   if(yo.ok)return;const v=this.contesta(E,M);
   if(!this.intentos&&!v)this.avisos.add('no encuentra cómo contestar en '+E.juego);
   if(this.intentos>1&&!v)lee(this.marco,`manda(${JSON.stringify(this.valor(E,M))})`);
   this.respuestas++;return otra(3500)}
  if(E.fase==='juicio'&&E.d.juez===M.id){if(!this.intentos)this.toca(uno([...this.marco.contentDocument.querySelectorAll('[data-m=juez],[data-m=tacha]')].filter(b=>!b.disabled)));else this.toca('[data-m=listo]');return otra(this.intentos?3000:700)}
  if(E.cap!==M.id||!this.sala.puedeSeguir(E,this))return;
  if(E.fase==='juicio'&&ahora-this.t0<8000)return;
  if(E.fase==='gira'||this.sala.op.lupa&&['reveal','tabla'].includes(E.fase)&&ahora-this.t0<5000)return;/* como una persona: deja leer */
  if(!this.toca('[data-m=sig]')&&this.intentos===2)this.avisos.add('sin botón de seguir en '+E.fase);
  otra(3000)}
 valor(E,M){const g=E.juego,otros=E.js.filter(p=>p.id!==M.id);
  if(E.fase==='votar')return uno(otros).id;if(g==='quien')return uno(E.js).id;
  if(g==='time')return{lat:Math.random()*100-40,lon:Math.random()*300-150,y:1940+Math.floor(Math.random()*70)};
  if(g==='cerca')return Math.floor(Math.random()*300);if(g==='amigo')return uno(['Pizza','pizzas','El mar']);return['Pera','uvas','Plátano '+this.nombre,'melón']}
 contesta(E,M){
  const v=this.valor(E,M),g=E.juego;((this.dicho=this.dicho||{})[E.k]=this.dicho[E.k]||[]).push(v);
  if(E.fase==='votar'||g==='quien')return this.toca(this.q(`[data-m=vota][data-id="${v}"]`));
  const envia=()=>this.toca(`[data-m=${g}]`);
  if(g==='cerca')return this.pon('#cif',v)&&envia();
  if(g==='amigo')return this.pon('#txt',v)&&envia();
  if(g==='reto'){v.forEach((x,i)=>this.pon('#r'+i,x));return envia()}
  if(g==='time'){const s=this.q('#mvmapa .mvm');if(!s)return false;s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect(),w=s.ownerDocument.defaultView;
   const o={bubbles:true,pointerId:7,clientX:r.left+r.width*(.2+Math.random()*.6),clientY:r.top+r.height*(.3+Math.random()*.4)};
   s.dispatchEvent(new w.PointerEvent('pointerdown',o));s.dispatchEvent(new w.PointerEvent('pointerup',o));
   return this.pon('#ano',v.y)&&envia()}
  return false}
}
