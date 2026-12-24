/* ================= CORTO: el cuñado animado y el iris de cine (solo en la tele) ================= */
const Corto=(()=>{
 const DIR='img/corto/',POSES={saluda:1,habla:2,senala:3,piensa:4,risa:5,susto:6,baila:7,uy:8};
 const FRASES={ruleta:['La ruleta y yo nos entendemos.','Esta tirada la tenía calculada.','Yo le daría con más muñeca.'],cartel:['Atentos, que esto lo domino.','Os lo explico yo, que sé.','En mi casa jugábamos mejor.'],
  tabla:['Ya lo decía yo.','Eso está amañado.','A mí me falta un turrón.'],reveal:['¡Lo sabía!','Lo tenía en la punta de la lengua.','Eso lo leí yo en un sitio.','Casi, casi. Como yo.']};
 let pose='',reloj=0,cita=0;const caja=()=>document.getElementById('actor'),uno=a=>a[Math.floor(Math.random()*a.length)];
 /* dónde hay algo que leer o tocar: el cuñado nunca se pone encima */
 const ocupado=()=>{const l=[],app=document.getElementById('app'),mete=r=>{if(r.width>2&&r.height>2)l.push(r)},w=document.createTreeWalker(app,NodeFilter.SHOW_TEXT),g=document.createRange();
  while(w.nextNode())if(w.currentNode.data.trim()){g.selectNodeContents(w.currentNode);for(const r of g.getClientRects())mete(r)}
  app.querySelectorAll('img,svg,canvas,button,.trc,.cul div,input,textarea,.map,.fl,.fi,.barra,.silla,.blk,.timer,.codigo b').forEach(e=>mete(e.getBoundingClientRect()));
  /* el número de cada regla se dibuja con CSS y no sale como texto */app.querySelectorAll('.pasos li').forEach(e=>{const r=e.getBoundingClientRect();g.selectNodeContents(e);mete(new DOMRect(r.left,r.top,g.getBoundingClientRect().left-r.left,r.height))});const f=document.getElementById('llena');if(f&&!f.hidden)mete(f.getBoundingClientRect());return l};
 const libre=(l,x,y,w,h)=>x>=0&&y>=0&&x+w<=innerWidth&&!l.some(r=>r.left<x+w&&r.right>x&&r.top<y+h&&r.bottom>y);
 function sitio(){const c=caja();if(!c||c.hidden)return false;
  /* mientras las reglas estén entrando no se sabe qué hueco queda: en una tele lenta pueden tardar */
  if([...document.querySelectorAll('.pasos li')].some(e=>e.getAnimations&&e.getAnimations().some(a=>a.playState!=='finished'))){c.classList.add('fuera');busca();return false}
  const s=document.querySelector('#app .hoja,#app .podium,#app section');if(!s)return false;
  const R=s.getBoundingClientRect(),l=ocupado(),B=Math.min(R.bottom,innerHeight)-innerHeight*.022,q=c.querySelector('q');
  for(const al of [.46,.38,.31,.25]){const h=innerHeight*al,w=h*(c.dataset.p==='senala'||c.dataset.p==='susto'||c.dataset.p==='baila'?.98:.78),paso=innerWidth*.02;
   for(let x=R.right-w-innerWidth*.018;x>=R.left+innerWidth*.015;x-=paso)if(libre(l,x,B-h,w,h)){
    c.style.cssText=`left:${x}px;top:${B-h}px;width:${w}px;height:${h}px`;q.hidden=!q.textContent;q.style.left='';
    if(!q.hidden){const b=q.offsetWidth,a=q.offsetHeight+22,xx=Math.max(R.left+20,Math.min(x+w/2-b/2,R.right-b-24));if(libre(l,xx,B-h-a+6,b,a-6)){q.style.left=xx-x+'px';q.style.setProperty('--pico',x+w/2-xx+'px')}else q.hidden=true}
    c.classList.remove('fuera');return true}}
  c.classList.add('fuera');return false}
 const busca=()=>{clearTimeout(cita);cita=setTimeout(sitio,document.querySelector('.nueva .pasos')?1650:620)};/* las reglas del cartel tardan en entrar */addEventListener('resize',()=>caja()&&busca());
 const poner=(p,frase)=>{const c=caja();if(!c)return;c.hidden=false;if(p!==pose){pose=p;c.dataset.p=p;c.querySelector('img').src=DIR+'pose'+POSES[p]+'.webp';c.classList.remove('salto');void c.offsetWidth;c.classList.add('salto');clearTimeout(reloj);reloj=setTimeout(()=>c.classList.remove('salto'),430)}
  const q=c.querySelector('q');q.remove();const n=document.createElement('q');n.textContent=frase||'';n.hidden=true;c.append(n)};
 const POR={sala:()=>['saluda',''],ruleta:()=>['senala',uno(FRASES.ruleta)],gira:()=>['baila',''],cartel:()=>['habla',uno(FRASES.cartel)],elegir:()=>['piensa',''],jugar:()=>['piensa',''],votar:()=>['piensa',''],juicio:()=>['uy',''],
  suspense:()=>['susto',''],reveal:G=>[Object.keys(G.d.pts||{}).length?uno(['risa','baila','habla']):'uy',uno(FRASES.reveal)],tabla:()=>['habla',uno(FRASES.tabla)],podio:G=>[G.paso<3?'susto':'baila','']};
 function fase(f,nueva,G){
  if(!caja()){const d=document.createElement('div');d.id='actor';d.innerHTML='<div class="cuerpo"><img alt=""></div><q></q>';d.setAttribute('aria-hidden','true');document.body.append(d)}
  if(nueva&&['ruleta','cartel','tabla','podio'].includes(f))iris();
  if(nueva&&caja())caja().classList.add('fuera');busca();if(fase.k===f+G.k+G.paso)return;fase.k=f+G.k+G.paso;const x=(POR[f]||POR.jugar)(G);poner(x[0],x[1])}
 /* si algo aparece donde estaba (el podio va saliendo por pasos), se cambia de sitio o se va */
 setInterval(()=>{const c=caja();if(!c||typeof G==='undefined'||!G)return;if(fase.k!==G.fase+G.k+G.paso)return fase(G.fase,false,G);
  if(c.classList.contains('fuera'))return;const r=c.getBoundingClientRect();if(!libre(ocupado(),r.left,r.top,r.width,r.height))sitio()},700);
 function iris(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const v=document.getElementById('iris');if(v)v.remove();const d=document.createElement('div');d.id='iris';d.innerHTML='<i></i>';document.body.append(d);setTimeout(()=>d.remove(),850)}
 return{fase,iris,poner,sitio}
})();
/* ilustraciones nuevas en el sitio de los dibujos anteriores */
['time','cerca','amigo','reto','bicho','quien'].forEach(k=>DIB[k]=()=>`<img class="cj" src="img/corto/${k}.webp" alt="" width="400" height="400">`);
/* las caras llevan ?c=2 para que ningún móvil enseñe las antiguas que tenga guardadas: súbelo aquí, en amigo.js y en clave.js si cambian.
   la familia: cada retrato ya hecho tiene su busto; los inventados en el taller siguen con su caricatura */
(()=>{const n=Object.fromEntries(Retrato.HECHOS.map((h,i)=>[h,i+1])),antes=Retrato.svg,CARA='.webp?c=2',busto=r=>`<svg class="cara" viewBox="-92 -112 184 244" aria-hidden="true"><image href="img/corto/${r}${r[0]==='g'?CARA:'.webp'}" x="-92" y="-112" width="184" height="244" preserveAspectRatio="xMidYMax ${r[0]==='g'?'slice':'meet'}"/></svg>`;
 Retrato.svg=(f,c)=>n[f]?busto('g'+n[f]):antes(f,c);
 Personajes.LISTA.forEach((p,i)=>p.img='img/corto/g'+(i+1)+CARA);window.bustoDe=busto})();
/* los dibujos se bajan de antemano, poco a poco, para que ninguno falte a mitad de la partida; si uno falla, se reintenta */
addEventListener('load',()=>setTimeout(()=>{const l=[7,8,2,1,4,6,3,5].map(n=>'pose'+n).concat(['time','cerca','amigo','reto','bicho','quien'],[1,2,3,4,5,6,7,8].map(n=>'p'+n),Array.from({length:16},(_,i)=>'g'+(i+1)));let fallos=0;
 const baja=()=>{const n=l.shift();if(!n)return;const i=new Image();i.onload=baja;i.onerror=()=>{if(++fallos<20){l.push(n);setTimeout(baja,2500)}};i.src='img/corto/'+n+(/^g/.test(n)?'.webp?c=2':'.webp')};baja();baja()},1500));
