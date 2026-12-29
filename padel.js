/* ================= EL PÁDEL: un partido, dos contra dos, con el móvil de raqueta =================
   Las cuentas (a quién le toca, cómo sale la bola, el marcador) están en padel-motor.js. El partido entero es G.d y lo lleva la tele: un reloj propio llama al motor,
   no el dibujo, para que siga igual sin 3D, en pausa o al recargar. Usa Compas (quieto.js), así que G.d.dura y G.hasta no se tocan a medias.
   El móvil no decide: por cada raquetazo manda {t:'pad',id,k,ms,f} con la hora de su reloj, tres veces por si se pierde, y a la vez por el hilo directo (directo.js), que es el que suele llegar antes.
   Para que el golpe se note en la mano al momento, el móvil hace la misma cuenta que la tele (PadelMotor.juzga) y suena, vibra y lo dice sin esperar.
   El brazo vivo: el móvil manda además su postura por el hilo directo, unas 20 veces por segundo y solo si el canal está vacío ({t:'pad',po:[arriba x,y,z, giro lateral],n}).
   La tele la guarda aparte (pos, nunca en G.d) y el muñeco lleva la pala igual, suavizada; al golpear hace el gesto del lado que ha dado el móvil. Si no llega, la animación de siempre.
   La tele va partida: a la izquierda, la pista vista desde el campo del bando 0; a la derecha, desde el del 1. Así cada uno mira su mitad, juega desde su sitio y ve a los rivales
   de cara. Izquierda y derecha son las de cada jugador en su mitad: en el mundo, las del bando 1 van al revés (sd). Sin 3D se pinta lo mismo desde arriba. */
const Padel=(()=>{
 const Q=PadelMotor,NOM=['Se te ha escapado','Por los pelos','¡Bien!','¡Perfecto!'],BANDO=[{n:'Los del turrón',c:'#c8281c'},{n:'Los del mazapán',c:'#1f6f9f'}];
 const es=()=>typeof G!=='undefined'&&!!G&&G.juego==='padel',va=()=>Compas.va()&&es();
 function plantea(){
  const l=dentro().map(p=>p.id),e=porEquipos()?equipos():[],dos=e.length===2,eq=dos?Object.fromEntries(e.flatMap((x,k)=>x.js.map(p=>[p.id,k]))):null,isla=Isla.va();
  gs=[];mov={};pos={};return{q:'El partido de pádel',bn:dos?e.map(x=>({n:x.n,c:x.c})):BANDO,...Q.crea(l,{eq,mf:Object.fromEntries(l.filter(i=>mfs[i]).map(i=>[i,mfs[i]])),co:Object.fromEntries(l.filter(i=>corr[i]).map(i=>[i,corr[i]])),...(isla?{meta:1,lim:75000,dura:150000}:{})})}}
 const recibe=()=>null,nom=i=>i&&G.j[i]?G.j[i].n:'El cuñado',viva=i=>!!G.j[i]&&vivo(G.j[i]);

 /* ================= TELE: el reloj del partido ================= */
 let gs=[],mov={},pos={},corr={},mfs={},rel=0;/* mov: el último raquetazo de cada uno, y pos, la postura de su móvil: solo para dibujarlos */
 function oye(m){
  if(!va()||m.k!==G.k||!G.j[m.id])return;if(m.po){postura1(m);return}if(m.ini){mov[m.id]={t:performance.now(),g:m.g===0||m.g===1?m.g:null};return}if(!Number.isFinite(m.ms)||!Number.isFinite(m.f))return;const t=Compas.tele();if(Math.abs(m.ms-t)>3000||gs.some(x=>x.id===m.id&&x.ms===m.ms))return;
  gs=gs.filter(x=>x.ms>t-6000);gs.push({id:m.id,ms:m.ms,f:Math.max(0,Math.min(2500,m.f)),p:Number.isFinite(m.p)?Math.max(-180,Math.min(180,m.p)):0});Q.llega(G.d,m.id,t-m.ms);if(!mov[m.id]||performance.now()-mov[m.id].t>400)mov[m.id]={t:performance.now(),...(m.g===0||m.g===1||m.g===null?{g:m.g}:{})};late()}
 function late(){
  if(!va()||!G.d.pj){clearInterval(rel);rel=0;return}if(G.pausa||!G.hasta)return;const t=Compas.tele(),e=Q.tic(G.d,t,gs,{viva});if(!e)return;
  suena(e);if(e==='cierra'){cerrar();return}const u=G.d.ul;if(u&&!u.id&&/golpe|remate|saca/.test(e))mov[u.a]={t:performance.now()};corr={...corr,...G.d.co};mfs={...mfs,...G.d.mf};marca();emitir()}
 const arranca=()=>{if(!rel)rel=setInterval(late,40)};
 /* la postura: solo se guarda. Lo viejo (el canal no va en orden) no vale; c cuenta las seguidas, para no encender y apagar el brazo */
 function postura1(m){const p=m.po;if(!Array.isArray(p)||p.length!==4||!p.every(Number.isFinite)||!Number.isFinite(m.n))return;const v=pos[m.id],a=performance.now();if(v&&m.n<=v.n&&v.n-m.n<2000)return;const l=Math.hypot(p[0],p[1],p[2]);if(l<.5||l>1.5)return;
  pos[m.id]={u:[p[0]/l,p[1]/l,p[2]/l],h:Math.max(-150,Math.min(150,p[3])),n:m.n,t:a,c:v&&a-v.t<600?Math.min(9,v.c+1):1}}
 const conPostura=id=>{const v=pos[id];return v&&performance.now()-v.t<600&&v.c>=2?v:null};
 function suena(e){
  if(S.muted)return;const d=G.d;if(e==='prueba'){tone(784,.12,'triangle',.14);return}if(e==='saque'){tone(523,.1,'triangle',.12);tone(659,.12,'triangle',.12,.1)}
  else if(e==='saca'||/golpe/.test(e)){const f=d.bo&&(d.bo.k==='b'||d.bo.k==='f');hit(0,f?.55:.34,.06,f?520:1100);if(d.bo&&d.bo.al){tone(523,.12,'sine',.1);tone(784,.22,'sine',.1,.1)}if(d.ul&&d.ul.q===3)tone(988,.1,'triangle',.09);if(d.bo&&'fci'.includes(d.bo.k))drumroll(.5)}
  else if(e==='remate'){hit(0,.8,.12,380);fanfare()}else if(e==='fuera'){tone(330,.16,'square',.06);tone(247,.26,'square',.06,.14)}else if(e==='fin'){fanfare();papelillos(200)}}
 /* el resultado sale entero de G.d: cerrar dos veces da lo mismo */
 function cierra(){
  clearInterval(rel);rel=0;const d=G.d,g=d.gana!==undefined?d.gana:Q.delante(d),l=d.b.flat().filter(i=>G.j[i]),de=i=>d.es[i]||{g:0,p:0,w:0},val=i=>de(i).w*4+de(i).p*2+de(i).g,han=l.some(i=>de(i).g);d.gn=g;
  d.res=Object.fromEntries(l.map(i=>[i,{...de(i)}]));const en=i=>d.b[0].includes(i)?0:1,pts=han?Reglas.cercania(l.map(i=>({id:i,x:g<0||en(i)===g?1:0})),Math.max(G.n||0,l.length),deEquipos()):{};
  d.por={};const mx=Math.max(0,...l.map(val)),me=l.filter(i=>val(i)===mx);d.me='';/* los puntos son de la pareja: da igual quién haya hecho cada uno. La mejor pala es solo un título */if(han&&l.length>2&&me.length===1)d.me=me[0];
  d.ord=Object.fromEntries(l.map(i=>[i,g<0||en(i)===g?1:0]));/* el puesto en la isla: también de la pareja */d.sol=!han?'Nadie ha jugado':g<0?'¡Empate!':'¡Ganan '+minus(d.bn[g].n)+'!';repartir(pts)}
 const minus=s=>/^Los? /.test(s)?s[0].toLowerCase()+s.slice(1):s;
 const cambiaId=(v,n)=>{if(es()&&G.d.pj)G.d=Q.cambia(G.d,v,n);if(pos[v]){pos[n]=pos[v];delete pos[v]}};

 /* ---- dónde está la bola. m.de: de dónde salía cuando la tele se enteró ---- */
 const ALTO={n:2.1,g:5.6,b:.75,d:2.3,f:1,c:1.9,i:2},QUEDA=260,jug=()=>G.d.b?G.d.b.flat().filter(i=>G.j[i]):[],sitio=Q.casa,sd=(b,l)=>(l?1:-1)*(b?-1:1),toque=b=>[b.x,b.k==='g'&&!b.al?2.5:1.1,b.z];
 function bola(b,t,de){
  let[x1,y1,z1]=toque(b);const k=(t-b.s)/(b.tb-b.s),h=b.a[0]?-1:1;
  if(b.k==='w'){const q=Math.min(1.3,k*1.15),z=(b.a[0]?1:-1)*19;return[de[0]+(b.l?5:-5)*q,Math.max(.2,de[1]+Math.sin(Math.min(1,q)*Math.PI*.8)*7),de[2]+(z-de[2])*q]}
  if(k<=1){const B=.74,x=de[0]+(x1-de[0])*k+(b.k==='c'?Math.sin(k*Math.PI*2)*2.6*(1-k*.4):0),z=de[2]+(z1-de[2])*k;if(b.k==='g'&&!b.al)return[x,de[1]+(y1-de[1])*k+Math.sin(k*Math.PI)*ALTO.g,z];
   return[x,k<B?de[1]+(.18-de[1])*k/B+Math.sin(k/B*Math.PI)*(b.al?7.5:ALTO[b.k]):.18+(y1-.18)*Math.sin((k-B)/(1-B)*Math.PI/2),z]}
  /* al llegar se queda un instante a tiro: lo que tarda en saberse si le han dado */const qu=t-b.tb;if(qu<QUEDA)return[x1,y1-qu/QUEDA*.12,z1+h*.45*qu/QUEDA];
  /* se pasa: bota en el cristal del fondo y vuelve, cada vez más baja */z1+=h*.45;const w=(qu-QUEDA)/1000,f=h*8.7,v=w<.38?z1+(f-z1)*w/.38:f-h*Math.min(4.5,(w-.38)*4.2);return[x1,Math.max(.18,w<.38?y1+Math.sin(w/.38*Math.PI)*.5:.18+Math.abs(Math.cos((w-.38)*4.6))*y1*Math.max(0,1-(w-.38)*.75)),v]}
 const quien=(d,i)=>{for(const b of[0,1])for(const s of[0,1])if((d.pj[b]||[])[s]===i&&i)return[b,s];return null};
 /* hacia dónde va cada puesto: quien recibe, a la bola; su pareja cubre; los demás, a su sitio */
 function meta(d,b,s,t){const B=d.bo,[x,z]=sitio(b,s);if(d.f==='saque'&&d.sq[0]===b&&d.sq[1]===s)return[x,b?-7.6:7.6];if(!B||d.f!=='bola')return[x,z];if(B.a[0]===b&&B.a[1]===s)return[B.x-sd(b,B.l)*.8,B.z+(b?-.35:.35)];return Q.donde(d,b,s,t)}

 /* la bola del saque: sube y baja; de 0 a 1 */
 const toss=(d,t)=>t<d.t0?0:Math.sin(((t-d.t0)%Q.BOTE)/Q.BOTE*Math.PI);
 let mundo=null,cua=0;const suelta=()=>{if(mundo){Escena3D.libera(mundo.e);mundo=null}},hx=c=>new Escena3D.T.Color(c).getHex();
 function letrero(tx,c){const T=Escena3D.T,k=document.createElement('canvas'),g=k.getContext('2d'),F='800 44px "Baloo 2",system-ui,sans-serif';g.font=F;const w=Math.min(420,g.measureText(tx).width+46);k.width=w;k.height=66;g.font=F;g.beginPath();g.roundRect(4,4,w-8,58,22);g.fillStyle=c;g.fill();g.lineWidth=7;g.strokeStyle='#1b120c';g.stroke();g.fillStyle='#fffaf0';g.textAlign='center';g.textBaseline='middle';g.fillText(tx,w/2,35,w-30);
  const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:x,depthTest:false,transparent:true}));s.scale.set(w/66*.62,.62,1);s.renderOrder=8;return s}
 /* las cabezas de la familia son una lámina: por detrás se les pone su misma silueta, del color de su pelo */
 const NUCAS={};
 function nuca(g){const T=Escena3D.T;let lam=null;g.traverse(o=>{if(!o.isMesh||!o.material.map||o.material.alphaTest!==.5||o.nuca)return;o.material.side=T.FrontSide;const mp=o.material.map,b=new T.Mesh(o.geometry.clone(),new T.MeshBasicMaterial({alphaTest:.5,side:T.BackSide,visible:false}));b.nuca=1;lam=o.parent;setTimeout(()=>o.add(b),0);
  let veces=0;const pon=()=>{const im=mp.image;if(!im||!im.width){if(veces++<60)setTimeout(pon,150);return}const id=mp.uuid;if(!NUCAS[id]){const n=256,k=document.createElement('canvas');k.width=k.height=n;const c=k.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,n,n);let px;try{px=c.getImageData(0,0,n,n).data}catch(e){return}let y0=n,y1=0;for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=4)if(px[(y*n+x)*4+3]>200){y0=Math.min(y0,y);y1=Math.max(y1,y)}
    /* el pelo, de la franja de arriba; la piel, de donde está la nariz */const me=(a,b,x0,x1)=>{const l=[];for(let y=Math.round(a);y<b;y+=2)for(let x=x0;x<x1;x+=2){const i=(y*n+x)*4;if(px[i+3]>200&&px[i]+px[i+1]+px[i+2]>70)l.push([px[i],px[i+1],px[i+2]])}l.sort((p,q)=>p[0]+p[1]+p[2]-q[0]-q[1]-q[2]);return l[l.length>>1]||[90,60,40]},H=y1-y0,Hc=Math.min(H,n*.66-y0)/* hasta la barbilla, sin contar la melena */,pe=me(y0+Hc*.05,y0+Hc*.16,n*.36|0,n*.64|0),pi=me(y0+Hc*.5,y0+Hc*.62,n*.42|0,n*.58|0);
    const rgb=(p,k=1)=>`rgb(${p.map(v=>Math.min(255,v*k)|0)})`;c.globalCompositeOperation='source-atop';c.fillStyle=rgb(pe);c.fillRect(0,0,n,n);c.lineWidth=3;c.lineCap='round';for(let i=0;i<46;i++){const x=n*(.12+.76*((i*37%46)/46)),y=y0+H*(.05+.6*((i*17%46)/46));c.strokeStyle=rgb(pe,i%2?.72:1.28);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(x-n/2)*.12,y+H*.09,x+(x-n/2)*.1,y+H*.19);c.stroke()}
    /* con melena larga no se ve el cuello */const la=y1>n*.7;if(!la){c.fillStyle=rgb(pi,.93);c.beginPath();c.ellipse(n/2,y1+H*.02,n*.2,H*.15,0,0,7);c.fill()}const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;x.fija=1;c.globalCompositeOperation='destination-over';c.fillStyle=la?rgb(pe,.94):rgb(pi,.86);c.beginPath();la?c.roundRect(n*.33,n*.4,n*.34,y1-n*.43,n*.08):c.roundRect(n*.42,y1-H*.2,n*.16,H*.25,n*.05);c.fill();x.needsUpdate=true;NUCAS[id]=x}b.material.map=NUCAS[id];b.material.visible=true;b.material.needsUpdate=true};pon()});return lam}
 function levanta(l){
  const D=G.d,cl=l.map(i=>i+G.j[i].c+G.j[i].f).join()+(G.ronda%3)+JSON.stringify(D.bn);if(mundo&&mundo.cl===cl)return mundo;suelta();Golf.sueltaMundo();Fiesta.suelta();Maquina.suelta();
  const T=Escena3D.T,C=Cosas3D,e=new T.Scene(),TE=[{c:0x7cc6dc,s:0xe9cf95,t:'revoco',p:0x2a6fb5},{c:0x9cc9e6,s:0xe9f3f9,t:'nieve',p:0x2f7a6a},{c:0x1d2f52,s:0x82759a,t:'nieve',p:0x3b5fb0,n:1}][(G.ronda+2)%3],fondo=new T.Group(),co=new T.Color(TE.c);e.background=co;e.fog=new T.Fog(co,42,95);
  e.add(new T.HemisphereLight(TE.n?0xcfdcff:0xffffff,0x7b6a58,1.45));const sol=new T.DirectionalLight(0xffeccb,2);sol.position.set(-9,17,9);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:50});sol.shadow.bias=-.0012;sol.shadow.normalBias=.03;e.add(sol);
  const llano=(w,a,c,x,y,z,tx)=>{const g=new T.PlaneGeometry(w,a);if(tx){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*.5,u.getY(i)*a*.5)}const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,...(tx?{map:C.tex(tx)}:{})}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;e.add(m);return m};
  llano(170,170,TE.s,0,-.06,0,TE.t);llano(11.6,18.6,TE.p,0,0,0,'revoco');[-6,6].forEach(z=>llano(11,.1,0xffffff,0,.012,z));llano(.1,12,0xffffff,0,.012,0);
  const d=new T.Group(),neg=0x2b2a35;/* la red */[-5.7,5.7].forEach(x=>C.pz(d,C.cil(.08,.1,1.15,12),neg,x,.57,0,.03));C.pz(d,C.caja(11.4,.12,.05),0xffffff,0,1,0,.02);for(let i=0;i<24;i++)C.pz(d,C.caja(.022,.95,.022),neg,-5.6+i*.487,.5,0,0);for(let i=0;i<4;i++)C.pz(d,C.caja(11.3,.022,.022),neg,0,.15+i*.23,0,0);
  /* cristal al fondo y malla a los lados; el de cerca, bajito, para que no tape */for(let i=0;i<=4;i++)C.pz(d,C.caja(.12,3.2,.12),neg,-5.8+i*2.9,1.6,-9.3,.03);C.pz(d,C.caja(11.8,.13,.14),neg,0,3.2,-9.3,.03);C.pz(d,C.caja(11.8,.1,.1),neg,0,.05,9.3,.02);
  [-5.85,5.85].forEach(x=>{for(let i=0;i<=5;i++){const a=i<2?3.2:1.3;C.pz(d,C.caja(.11,a,.11),neg,x,a/2,-9.3+i*3.72,.03)}C.pz(d,C.caja(.09,.09,18.6),neg,x,1.3,0,.02);for(let i=0;i<37;i++)C.pz(d,C.caja(.018,1.3,.018),0x5a5f6b,x,.65,-9.1+i*.5,0)});
  /* los banquillos y lo de alrededor */[-8.1,8.1].forEach(x=>[-4.4,4.4].forEach(z=>{C.pz(d,C.caja(.9,.12,6.4),0xb9793f,x,.42,z,.03);[-2.6,2.6].forEach(q=>C.pz(d,C.caja(.7,.4,.14),neg,x,.2,z+q,.02))}));
  const cosas=TE.n?[C.abeto,C.farola,C.abeto,C.muneco]:TE.t==='nieve'?[C.abeto,C.cabana,C.abeto,C.muneco,C.casa]:[C.palmera,C.sombrilla,C.palmera,C.puesto,C.casa],pon=(f,x,z,k,a)=>{const g=f(a,1);g.position.set(x,-.05,z);g.scale.setScalar(k);d.add(g)};
  for(let i=0;i<11;i++)pon(cosas[i%cosas.length],-19+i*3.8,-13.2-(i%3)*2.1,1.15,i);for(let i=0;i<5;i++)[-1,1].forEach(s=>pon(cosas[(i+(s>0?2:0))%cosas.length],s*(11.6+(i%2)*1.8),-9+i*4,1.05,i));/* todo esto se da la vuelta para la otra mitad de la pantalla */fondo.add(Escena3D.funde(d));e.add(fondo);
  const cr=new T.Mesh(new T.PlaneGeometry(11.6,3.1),new T.MeshBasicMaterial({color:0xd8f2ff,transparent:true,opacity:.17,depthWrite:false}));cr.position.set(0,1.6,-9.25);fondo.add(cr);
  const aro=(r,a,c)=>{const m=new T.Mesh(new T.TorusGeometry(r,a,8,36),new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;e.add(m);return m};
  const pala=c=>{const pa=new T.Group(),a=C.pz(pa,C.cil(.36,.36,.08,20),c,0,.48,0,.035);a.rotation.set(Math.PI/2,0,0);C.pz(pa,C.cil(.05,.05,.36,8),0x1b120c,0,.04,0,.015);for(let i=0;i<5;i++)[.05,-.05].forEach(z=>{const o=C.pz(pa,C.bola(.035,6),0x1b120c,[0,.13,-.13,.13,-.13][i],.48+[0,.13,.13,-.13,-.13][i],z,0);o.scale.z=.4});pa.scale.setScalar(1.2);return pa};
  const alguien=(id,b)=>{const g=new T.Group(),p=G.j[id],c=D.bn[b].c;let q=null,lam=null,cu=new T.Group();if(id){q=C.persona(p.g&&p.g[0]?p.g[0].f:p.f,p.c,'');cu.add(q.g);lam=nuca(q.g)}else{const x=new T.TextureLoader().load('img/corto/pose6.webp');x.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:x,transparent:true}));s.scale.set(2.5,2.5,1);s.position.y=1.25;cu.add(s)}
   const pa=pala(hx(c)),le=letrero(id?p.n:'El cuñado',c),pi=new T.Mesh(new T.CircleGeometry(.72,28),new T.MeshBasicMaterial({color:hx(c),transparent:true,opacity:.55,depthWrite:false}));pi.rotation.x=-Math.PI/2;pi.position.y=.02;le.position.y=id?(q.alto||2.4)+.55:2.85;g.add(cu,pa,le,pi);g.visible=false;e.add(g);return{id,b,q,lam,cu,pa,le,pi,g,giro:0,lado:1,x:0,z:0,nuevo:1}};
  const gente=l.map(id=>alguien(id,D.b[0].includes(id)?0:1)),cunados=[0,1].map(b=>[0,1].map(()=>alguien('',b)));
  const bo=Escena3D.pieza(new T.SphereGeometry(.2,16,12),0xd8e83a,.045);bo.visible=false;e.add(bo);const cola=Array.from({length:12},(_,i)=>{const m=new T.Mesh(new T.SphereGeometry(.17*(1-i/14),8,6),new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.5*(1-i/12),depthWrite:false}));m.visible=false;e.add(m);return m});
  return mundo={cl,e,l,fondo,cams:[0,1].map(()=>new T.PerspectiveCamera(37,1.2,.1,170)),gente,cunados,bo,cola,rastro:[],ficha:aro(.55,.09,0xffffff),cierra:aro(1,.07,0xffd94a),foco:aro(.95,.1,0xffd94a),golpe:aro(.4,.07,0xffffff),gt:9,cam:new T.PerspectiveCamera(37,1.6,.1,170),nb:-1,de:[0,1.2,0],p:[0,1.2,0],vu:0}}
 /* el brazo vivo: la pala en la mano derecha, como el móvil. En ejes del muñeco: x a su izquierda, y arriba, z hacia la red.
    La punta sube lo que sube la del móvil (el, grados), gira sobre sí misma como él (ro) y va hacia los lados con el giro lateral (h). El brazo acompaña, más recogido.
    Al golpear, el gesto (derecha, revés, o de abajo arriba) sigue al del móvil y después vuelve a la postura; todo se suaviza, así que no hay saltos */
 const GRA=Math.PI/180,giro=(a,b)=>((b-a+540)%360)-180;
 function mano(p,v,B,mo,w,dt){
  const T=Escena3D.T,ar=p.q.brazo[0],u=v.u,hz=Math.hypot(u[0],u[2]);let el=Math.asin(Math.max(-1,Math.min(1,u[1])))/GRA,h=-40+v.h,ro=hz>.25?Math.atan2(u[0],u[2])/GRA:p.br?p.br.ro:0,k=1-Math.exp(-dt*14);
  if(mo&&w<.34){const e=(1-Math.cos(w/.34*Math.PI))/2,g=mo.g!==undefined?mo.g:B?B.l:1;k=1-Math.exp(-dt*30);if(g===null){if(B&&B.k==='g'&&!B.al){el=85-110*e;h=-15}else{el=-40+120*e;h=-15}}else{h=g?-110+190*e:95-190*e;el=5+20*e}}
  if(!p.br)p.br={el,h,ro};const q=p.br;q.el+=(el-q.el)*k;q.h+=(h-q.h)*k;q.ro+=giro(q.ro,ro)*k;
  const ea=Math.max(-70,Math.min(65,q.el*.6-25))*GRA,ha=Math.max(-120,Math.min(120,q.h*.8))*GRA,V=(x,y,z)=>new T.Vector3(x,y,z),Qa=(e,a)=>new T.Quaternion().setFromAxisAngle(e,a);
  /* devuelve adónde van el brazo y la pala (en la mano); quien llama los pone, de golpe o suavizando */const aq=new T.Quaternion().setFromUnitVectors(V(0,-1,0),V(Math.sin(ha)*Math.cos(ea),Math.sin(ea),Math.cos(ha)*Math.cos(ea)));
  return[aq,V(0,-.56,0),aq.clone().invert().multiply(Qa(V(0,1,0),q.h*GRA)).multiply(Qa(V(1,0,0),(90-q.el)*GRA)).multiply(Qa(V(0,1,0),q.ro*GRA))]}
 const COL=[0xe0402f,0xb9c2cc,0x5fe07a,0xffd94a],TONO={n:0xd8e83a,g:0xd8e83a,b:0xff7a3a,d:0x9fe8ff,f:0xff4a1c,w:0xffc21a,c:0xc77dff,i:0xeef6ff};
 function enTres(d){
  const m=levanta(jug());m.nb=-1;let partida=true;
  const pinta=(ahora,dt)=>{
   const D=G.d;if(!es()||!d.isConnected||!D.pj)return;const jugando=G.fase==='jugar',t=jugando?Math.min(Compas.tele(),D.dura):1e9,B=jugando&&['bola','punto'].includes(D.f)?D.bo:null,gana=jugando?D.f==='fin'||D.f==='punto'?D.f==='fin'?D.gana:D.gp:-1:D.gn===undefined?-1:D.gn,fin=!jugando||D.f==='fin',pn=performance.now();cuenta(t);
   const usa=new Set(),ban=[0,0],sit=(p,x,z,b,s)=>{p.g.visible=true;usa.add(p);if(p.nuevo){p.nuevo=0;p.x=x;p.z=z}const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz),v=Math.min(l,dt*(s<0?5:9.5));if(l>.02){p.x+=dx/l*v;p.z+=dz/l*v}p.g.position.set(p.x,s<0?.05:0,p.z);return l>.18};
   const da=(p,b,s)=>{const[x,z]=fin&&gana>=0&&p.b===gana?[(s?1.5:-1.5),2.8]:fin?[(s?3.6:-3.6),-3.4]:meta(D,b,s,t),corre=sit(p,x,z,b,s),suya=B&&D.f==='bola'&&B.a[0]===b&&B.a[1]===s,saca=D.f==='saque'&&jugando&&D.sq[0]===b&&D.sq[1]===s,mo=mov[p.id||[b,s]],w=mo?(pn-mo.t)/1000:9;
    if(suya)p.lado=B.l;const ce=gana===b&&(fin||D.f==='punto'),tr=gana>=0&&!ce,al=fin||b?0:Math.PI;p.giro+=(al-p.giro)*Math.min(1,dt*7);p.banco=0;
    /* con postura, la pala va en la mano; si no, como siempre. Al cambiar de una a otra (cada punto, o si deja de llegar) la pala cambia de padre sin moverse y va llegando a su sitio */
    const v=p.q&&jugando&&/lista|saque|bola/.test(D.f)&&conPostura(p.id),ar=p.q&&p.q.brazo[0],E3=Escena3D.T;if(ar&&!!v!==!!p.modo){if(p.aq)ar.quaternion.copy(p.aq);(v?ar:p.g).attach(p.pa);p.mz=pn+320;p.br=null}p.modo=!!v;
    if(p.q){p.q.vive(ahora,ce?'salta':tr?'triste':corre?'anda':'quieto');}else p.cu.position.y=ce?Math.abs(Math.sin(ahora*5))*.4:corre?Math.abs(Math.sin(ahora*14))*.12:0;
    const sv=ar&&pn<p.mz&&p.aq,k=1-Math.exp(-dt*16);let pp,pq;
    if(v){const r=mano(p,v,suya?B:null,mo,w,dt);ar.quaternion.copy(sv?p.aq.clone().slerp(r[0],k):r[0]);pp=r[1];pq=r[2]}
    else{if(ar){ar.rotation.y=0;if(sv){const q=ar.quaternion.clone();ar.quaternion.copy(p.aq).slerp(q,k)}}
     const sg=sd(fin?0:b,p.lado),gi=w<.34?Math.sin(w/.34*Math.PI):0,pre=suya?Math.max(0,1-Math.abs(B.tb-t)/600):0,arr=suya&&B.k==='g'&&!B.al,fr=b?1:-1;pp=new E3.Vector3(sg*(.78-gi*.3),ce?1.9:arr?1.75+pre*.4-gi*.7:.8+pre*.2+gi*.4,fr*(.3+gi*.55-pre*.2));pq=new E3.Quaternion().setFromEuler(new E3.Euler(arr?fr*(gi*1.7-pre*.5):fr*gi*.9,fr*sg*gi*.9,sg*(-.55-pre*.5+gi*1.5)))}
    if(sv){p.pa.position.lerp(pp,k);p.pa.quaternion.slerp(pq,k)}else{p.pa.position.copy(pp);p.pa.quaternion.copy(pq)}if(ar)p.aq=(p.aq||new E3.Quaternion()).copy(ar.quaternion);
    p.le.visible=true;p.le.material.opacity=1;p.pi.visible=true;p.g.scale.setScalar(1.12);if(suya||saca){m.foco.visible=true;m.foco.position.set(p.x,.03,p.z);m.foco.scale.setScalar(1+Math.sin(ahora*9)*.08)}};
   m.foco.visible=false;D.pj.forEach((q,b)=>q.forEach((id,s)=>{const p=id?m.gente.find(p=>p.id===id):m.cunados[b][s];if(p)da(p,b,s)}));
   /* los demás, en el banquillo, mirando */m.gente.forEach(p=>{if(usa.has(p))return;if(p.pa.parent!==p.g){p.g.attach(p.pa);p.q.brazo[0].rotation.y=0;p.br=null;p.modo=false}const n=ban[p.b]++,la=n%2?1:-1,k=n>>1;sit(p,la*8.1,(p.b?-1:1)*(2.2+k*1.7),p.b,-1);p.g.scale.setScalar(.92);p.banco=la;p.q.vive(ahora,gana===p.b?'salta':gana>=0?'triste':'quieto');p.pa.position.set(.7,.55,.2);p.pa.rotation.set(0,0,-2.6);p.pi.visible=false;p.le.visible=ban[p.b]<5});
   [...m.gente,...m.cunados.flat()].forEach(p=>{if(!usa.has(p)&&!p.id){p.g.visible=false;p.nuevo=1}});
   /* la bola */const u=D.ul;if(B&&B.n!==m.nb){if(m.nb<0&&t-B.s>400){const o=sitio(B.de[0],B.de[1]);m.de=[o[0],1.2,o[1]]}else m.de=m.p.slice();if(u&&u.q){m.gt=0;m.gc=COL[u.q];m.gg=.6+u.q*.35;m.golpe.position.set(m.p[0],m.p[1],m.p[2]);if(u.q===3&&(B.k==='b'||B.k==='f'||B.k==='w'))m.vu=.28}m.nb=B.n;m.rastro=[]}
   let v=!!B,cs=null;if(B){m.p=bola(B,t,m.de);if(D.f==='punto'&&t-B.tb>3200)v=false;if(B.k==='i'&&D.f==='bola'){const k=(t-B.s)/(B.tb-B.s);if(k>.22&&k<.8)v=false}}else if(jugando&&D.f==='saque'){const p=[...m.gente,...m.cunados.flat()].find(p=>usa.has(p)&&p.id===D.pj[D.sq[0]][D.sq[1]]&&p.b===D.sq[0]);if(p){v=true;p.lado=1;m.p=[p.x+sd(p.b,1)*.7,1.1+toss(D,t)*2.1,p.z+(p.b?.4:-.4)];m.nb=D.nb||0;cs=p}}
   m.bo.visible=v;const caliente=B&&(B.k==='f'||B.k==='b'||B.k==='w'||B.o);if(v){m.bo.position.set(...m.p);m.bo.scale.setScalar(B&&B.o?1.6:1.25);m.bo.material.color.setHex(B?B.o?0xffc21a:TONO[B.k]:TONO.n);m.rastro.unshift(m.p.slice());m.rastro.length=Math.min(m.rastro.length,26)}
   m.cola.forEach((c,i)=>{const p=v&&B&&m.rastro[(i+1)*2];c.visible=!!p;if(p){c.position.set(...p);c.scale.setScalar(caliente?1.7:1);c.material.color.setHex(B.k==='f'?i%2?0xffc21a:0xff4a1c:B.o||B.k==='w'?0xffd94a:B.k==='b'?0xffa04a:0xf4f7b0)}});
   /* dónde y cuándo hay que darle: el aro grande se cierra sobre el pequeño */const cu=B&&D.f==='bola'&&t<B.tb+150;m.ficha.visible=m.cierra.visible=!!cu||!!cs;if(cs){const k=Math.min(1,Math.abs(Q.cima(D,t))/Q.ALTO);[m.ficha,m.cierra].forEach(a=>a.position.set(cs.x,.06,cs.z));m.cierra.scale.setScalar(.55+k*1.6);m.cierra.material.color.setHex(k<.15?0x5fe07a:0xffd94a);m.cierra.material.opacity=1}if(cu){const[x,,z]=toque(B),k=Math.max(0,(B.tb-t)/(B.tb-B.s));m.ficha.position.set(x,.05,z);m.cierra.position.set(x,.06,z);m.cierra.scale.setScalar(.55+k*2.3);m.cierra.material.color.setHex(k<.12?0x5fe07a:0xffd94a);m.cierra.material.opacity=1-k*.5}
   m.gt+=dt*2.4;m.golpe.visible=m.gt<1;if(m.golpe.visible){m.golpe.material.color.setHex(m.gc);m.golpe.material.opacity=1-m.gt;m.golpe.scale.setScalar((.5+m.gt*2)*m.gg);m.golpe.rotation.x=0}
   m.vu=Math.max(0,m.vu-dt);const q=quieto()?0:1,sa=m.vu*q*.5,a=Math.max(0,1.62-m.cam.aspect)*10,sx=q*(B?m.p[0]*.09:Math.sin(ahora*.25)*.5);if(fin&&gana>=0){m.cam.position.lerp(new Escena3D.T.Vector3(0,3.6+a*.2,13+a),Math.min(1,dt*2.5));m.cam.lookAt(0,1.4,0)}else{m.cam.position.set(0,5,17);const A=Math.max(0,1.5-m.cams[0].aspect)*9;m.cams.forEach((c,k)=>{const s=k?-1:1;c.position.set(sx+Math.sin(ahora*70)*sa,10.6+A*.45+Math.cos(ahora*83)*sa,s*(18.4+A));c.lookAt(sx*.6,1,-.6*s)})}partida=!(fin&&gana>=0);if(!partida)antes(0)},
  /* cada mitad tiene su fondo, y las cabezas, que son láminas, se inclinan hacia quien mira */
  antes=k=>{m.fondo.rotation.y=k?Math.PI:0;[...m.gente,...m.cunados.flat()].forEach(p=>{if(!p.g.visible)return;p.cu.rotation.y=p.banco?(k?Math.PI+p.banco*.75:-p.banco*.75):p.giro;if(p.lam){const f=Math.cos(p.cu.rotation.y)*(k?-1:1)>0;p.lam.parent.rotation.x=f?-.3:.3;p.lam.position.z=f?.12:-.36}})};
  const p=d.querySelector('canvas.gfp');if(p)p.remove();Escena3D.pon(d,m.e,m.cam,pinta,{va:()=>partida,cams:m.cams,antes})}
 /* la misma pista, desde arriba */
 function enPlano(d){
  let c=d.querySelector('canvas.gfp');if(!c){c=document.createElement('canvas');c.className='gfp';d.prepend(c)}let nb=-1,de=[0,1,0],p=[0,1,0];
  const f=()=>{if(!c.isConnected||!es())return;const w=d.clientWidth,a=d.clientHeight,D=G.d;if(c.width!==w||c.height!==a){c.width=w;c.height=a}const g=c.getContext('2d'),t=G.fase==='jugar'?Math.min(Compas.tele(),D.dura):1e9,k=Math.min(w/26,a/20),B=G.fase==='jugar'&&['bola','punto'].includes(D.f)?D.bo:null;cuenta(t);
   if(B){if(B.n!==nb){if(nb<0){const o=sitio(B.de[0],B.de[1]);de=[o[0],1.2,o[1]]}else de=p.slice();nb=B.n}p=bola(B,t,de)}else{nb=D.nb||0;const o=D.sq&&D.f==='saque'?meta(D,D.sq[0],D.sq[1],t):[0,0];p=[o[0]+.8,1,o[1]]}
   g.fillStyle='#7cc6dc';g.fillRect(0,0,w,a);for(const v of[0,1]){const q0=v?-1:1,X=x=>w*(v?.75:.25)+x*k*q0,Y=z=>a/2+z*k*q0;g.fillStyle='#2a6fb5';g.fillRect(X(-5.8*q0),Y(-9.3*q0),11.6*k,18.6*k);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(X(-5.8*q0),Y(-9.3*q0),11.6*k,18.6*k);g.beginPath();[-6,6].forEach(z=>{g.moveTo(X(-5.8),Y(z));g.lineTo(X(5.8),Y(z))});g.moveTo(X(0),Y(-6));g.lineTo(X(0),Y(6));g.stroke();g.lineWidth=6;g.strokeStyle='#1b120c';g.beginPath();g.moveTo(X(-5.8),Y(0));g.lineTo(X(5.8),Y(0));g.stroke();
   if(B&&D.f==='bola'){const[x,,z]=toque(B),q=Math.max(0,(B.tb-t)/(B.tb-B.s));g.lineWidth=4;g.strokeStyle='#fff';g.beginPath();g.arc(X(x),Y(z),k*.5,0,7);g.stroke();g.strokeStyle=q<.12?'#5fe07a':'#ffd94a';g.beginPath();g.arc(X(x),Y(z),k*(.5+q*2),0,7);g.stroke()}
   (D.pj||[]).forEach((l,b)=>l.forEach((i,s)=>{const[x,z]=meta(D,b,s,t),r=k*.85,mo=mov[i||[b,s]],on=B&&D.f==='bola'&&B.a[0]===b&&B.a[1]===s||D.f==='saque'&&D.sq[0]===b&&D.sq[1]===s;g.beginPath();g.arc(X(x),Y(z),r,0,7);g.fillStyle=D.bn[b].c;g.fill();g.lineWidth=mo&&performance.now()-mo.t<300?9:4;g.strokeStyle=on?'#ffd94a':'#1b120c';g.stroke();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6dc';g.font=`800 ${r*.95}px sans-serif`;g.fillText([...nom(i)][0],X(x),Y(z));g.font=`800 ${r*.6}px sans-serif`;g.lineWidth=4;g.strokeStyle='#1b120c';g.strokeText(nom(i),X(x),Y(z)+r*1.45);g.fillText(nom(i),X(x),Y(z)+r*1.45)}));
   if(B&&!(B.k==='i'&&(t-B.s)/(B.tb-B.s)>.22&&(t-B.s)/(B.tb-B.s)<.8)){g.beginPath();g.arc(X(p[0]),Y(p[2]),k*(.2+p[1]*.07),0,7);g.fillStyle=B.o?'#ffc21a':'#'+TONO[B.k].toString(16).padStart(6,'0');g.fill();g.lineWidth=3;g.strokeStyle='#1b120c';g.stroke()}}
   cua=requestAnimationFrame(f)};f()}
 /* la cuenta atrás de la presentación */let ct='';
 function cuenta(t){const e=$('pdn');if(!e)return;const s=G.d.f==='lista'&&t>G.d.t0-3000&&t<G.d.t0&&!G.pausa?String(Math.ceil((G.d.t0-t)/1000)):'';if(e.textContent!==s){e.textContent=s;e.hidden=!s}if(s&&ct!==G.k+s){ct=G.k+s;tone(392,.12,'triangle',.18)}}
 function anda(){cancelAnimationFrame(cua);cua=requestAnimationFrame(async()=>{const d0=$('pdm');if(!d0||!es())return;Escena3D.siFalla(()=>{mundo=null;if(es()&&$('pdm'))anda()});if(Escena3D.puede())try{await Escena3D.carga();const d=$('pdm');if(!d||!es())return;enTres(d);return}catch(e){console.warn(e)}const d=$('pdm');if(d)enPlano(d)})}

 /* ---- marcador y rótulos: se rehacen solo si cambian ---- */
 const punto=(d,b)=>d.pt[0]===3&&d.pt[1]===3?'40':Q.PT[d.pt[b]];
 const marcador=d=>`<table class="pds" aria-label="Marcador">${[0,1].map(b=>`<tr style="--c:${d.bn[b].c}"><th>${d.sa===b&&d.f!=='fin'?'<i title="Sacan"></i>':'<i class="no"></i>'}${esc(d.bn[b].n)}<span class="pde" title="Turbo">${[0,1,2,3].map(i=>`<u${d.ra[b]>i?' class="va"':''}></u>`).join('')}</span></th><td>${d.ju[b]}</td><td class="pt">${punto(d,b)}</td></tr>`).join('')}</table>`;
 function rotulo(d){
  if(G.fase!=='jugar')return'';const u=d.ul;if(d.f==='lista'){const l=d.b.flat().filter(i=>G.j[i]&&!d.ca[i]);return l.length?`<b>¡Probad la pala!</b><small>Dad un raquetazo. ${l.length>4?`Faltan ${l.length}`:'Falta'+(l.length>1?'n':'')+' '+l.map(i=>esc(nom(i))).join(', ')}</small>`:`<b>¡Todos listos!</b><small>${d.meta>1?'Gana quien haga '+d.meta+' juegos':'A un solo juego'}</small>`}
  if(d.f==='saque')return`${Q.oro(d)?'<b class="oro">¡Punto de oro!</b>':''}<small>Saca <strong>${esc(nom(d.pj[d.sq[0]][d.sq[1]]))}</strong>: dale con la bola arriba</small>`;
  if(d.f==='fin')return`<b class="oro">¡Ganan ${esc(minus(d.bn[d.gana].n))}!</b>`;
  if(d.f==='punto')return`<b>${d.tx?esc(d.tx.a):u&&!u.id?'Se le escapa al cuñado':'Se le escapa a '+esc(nom(u&&u.id))}</b><small>${d.cj?'Juego para ':'Punto para '}${esc(minus(d.bn[d.gp].n))}</small>`;
  return d.tx&&d.tx.n===d.bo.n-1?`<b class="va">${esc(d.tx.a)}</b>`:''}
 function marca(){const d=G.d,p=(i,h)=>{const e=$(i);if(e&&e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}};if(!d.pj)return;p('pdk',marcador(d));p('pdr',rotulo(d));const m=$('pdm');if(m)m.classList.toggle('uno',d.f==='fin')}
 const pista=lado=>{anda();return `<div class="gfz ${lado?'':'pd2'}"><div class="gfm ${lado?'uno':''}" id="pdm">${lado?'':`${G.d.bn.map((b,k)=>`<h3 class="pdh h${k}" style="--c:${b.c}">${esc(b.n)}</h3>`).join('')}<i class="pdx"></i><div class="pdo"><div id="pdk"></div><div id="pdr" class="pdr" role="status"></div></div>`}<b class="pdn" id="pdn" hidden></b></div>${lado?`<div class="gfl"><div id="pdk"></div>${lado}</div>`:''}</div>`};
 function tele(){arranca();setTimeout(marca,0);return pista('')}
 function fin(){const d=G.d,l=Object.keys(d.res||{}).filter(i=>G.j[i]).sort((a,b)=>d.ord[b]-d.ord[a]).slice(0,12);setTimeout(marca,0);return pista(`<h2>${esc(d.sol||'')}</h2><div class="filas gff ${l.length>3?'muchos':''} ${l.length>6?'mil':''}">${l.map((i,k)=>{const r=d.res[i];return fila(i,i===d.me?'La mejor pala':r.w?r.w+(r.w>1?' puntazos':' puntazo'):r.g+(r.g===1?' golpe':' golpes'),0,k)}).join('')||'<p class="note">Nadie ha jugado</p>'}</div>`)}

 /* ================= MÓVIL ================= */
 let cuM=0,ulv='',dicho='';const tocando=()=>!Meneo.puede()||Meneo.falla();
 const jugando1=()=>Compas.mio('padel')&&!E.pau&&!!E.d.pj&&(E.d.f==='lista'||!!quien(E.d,M.id));
 /* en cuanto se mueve el brazo: que el muñeco se mueva a la vez. Solo por el hilo directo */
 const empieza=g=>{pend=performance.now()+150;if(jugando1())Directo.alTele({t:'pad',ini:1,id:M.id,k:E.k,g})};
 /* la postura, para el brazo vivo: m.s.up y el giro lateral (lo que se ha girado alrededor de la vertical, que vuelve solo a cero). Unas 20 veces por segundo,
    solo por el hilo directo, solo si está vacío y nunca entre que empieza un raquetazo y sale su mensaje: el golpe nunca espera */
 let pend=0,pt=0,pgi=0,pz=0,pn=0;
 function postura(m){const l=m.s.l,x=l[l.length-1],u=m.s.up;if(!x||!u)return;if(x[0]!==pt){const dt=pt?Math.min(.05,Math.max(0,(x[0]-pt)/1000)):0;pt=x[0];pgi=Math.max(-150,Math.min(150,pgi*Math.exp(-dt/.9)+x[4]*dt))}
  const a=performance.now();if(a-pz<50||a<pend||!Directo.va()||!jugando1())return;pz=a;Directo.suelto({t:'pad',id:M.id,k:E.k,po:[...u.map(v=>Math.round(v*100)/100),Math.round(pgi)],n:++pn})}
 /* el raquetazo: {f: fuerza, hace: cuántos ms hace que empezó} */
 function menea(x){
  if(!jugando1())return;const d=E.d,m={t:'pad',id:M.id,k:E.k,ms:Math.round(Compas.movil()-(x.hace||0)),f:Math.round(x.f),...(Number.isFinite(x.p)?{p:Math.round(x.p),g:x.g}:{})};Directo.alTele(m);pend=0;[0,170,430].forEach(q=>setTimeout(()=>{if(redM&&E&&E.k===m.k)redM.decir(m)},q));
  const e=$('pdz');if(e){e.classList.remove('da');void e.offsetWidth;e.classList.add('da')}
  /* lo que se nota en la mano: silbido al aire y, si le ha dado, golpe */const r=d.f==='bola'?Q.juzga(d,m):null;
  if(r&&(Q.firme(d,r)||r.e>0)){poc(r.q);dicho=E.k+d.bo.n;if(r.gl&&r.q>1&&!(d.bo.k==='g'&&!d.bo.al)){tone(523,.1,'sine',.12);tone(784,.18,'sine',.12,.08);dice('¡Globo!',r.q)}else dice(NOM[r.q],r.q)}else if(d.f==='saque'&&d.sq[0]===(quien(d,M.id)||[])[0]&&d.pj[d.sq[0]][d.sq[1]]===M.id)poc(2);else{hit(0,.12,.12,700);vibra(15)}}
 const poc=q=>{hit(0,.7,.05,[600,800,1200,1500][q]);if(q===3)tone(988,.14,'triangle',.16);vibra(q===3?[45,25,70]:45)};
 const dice=(t,q)=>{const e=$('pdt');if(!e)return;e.textContent=t;e.className='pdt q'+q;void e.offsetWidth;e.classList.add('va')};
 /* sin sensores, un toque vale por un raquetazo normal */
 const golpea=()=>menea({f:520,hace:0});
 function estado(){
  const d=E.d,q=quien(d,M.id),mb=d.b[0].includes(M.id)?0:1,B=d.bo,t=Compas.movil();if(E.pau)return['','Partido en pausa',''];if(d.f==='lista')return d.ca[M.id]?['bien','¡Te veo!','Tu campo es el de la '+(mb?'derecha':'izquierda')]:['tuya','¡Prueba la pala!',tocando()?'Toca la pista':'Da un raquetazo'];if(d.f==='fin')return d.gana===mb?['bien','¡Habéis ganado!','']:['mal','Habéis perdido',''];
  if(d.f==='punto')return d.gp===mb?['bien',d.cj?'¡Juego vuestro!':'¡Punto vuestro!','']:['mal',d.cj?'Juego para ellos':'Punto para ellos',''];if(!q)return['','Al banquillo','Sales en el próximo cambio'];
  if(d.f==='saque')return d.sq[0]===q[0]&&d.sq[1]===q[1]?['tuya','¡Sacas tú!','Dale cuando la bola esté arriba']:['','Espera…',d.sq[0]===q[0]?'Saca tu pareja':'Sacan ellos'];
  if(B&&d.f==='bola'&&B.a[0]===q[0]&&B.a[1]===q[1]&&t<B.tb+1200)return['tuya'+('bfci'.includes(B.k)?' fue':B.k==='g'&&!B.al?' glo':''),B.k==='g'&&!B.al?'¡Remata!':'¡Tuya!',B.al?'Globo alto: devuélvela':{b:'¡Cañonazo!',f:'¡Bola de fuego!',c:'¡Lleva efecto!',i:'¡Es fantasma!',g:'Dale fuerte',d:'¡Dejada!'}[B.k]||'Pronto, a la izquierda. Tarde, a la derecha'];return['','Espera…',B&&B.a[0]===q[0]?'Va para tu pareja':'La tienen ellos']}
 function corre(){
  cancelAnimationFrame(cuM);const f=()=>{
   if(!Compas.mio('padel'))return;const c=$('pdz');if(!c||!E.d.pj)return;const[cl,a,b]=estado(),d=E.d,h=cl+a+b;if(c.dataset.h!==h){const antes=c.dataset.h||'';c.dataset.h=h;c.className='pdz '+cl;c.querySelector('b').textContent=a;c.querySelector('small').textContent=b;if(cl.startsWith('tuya')&&!antes.startsWith('tuya'))vibra([35,40,35])}
   const yo1=d.b[0].includes(M.id)?0:1,s=`<b>${punto(d,yo1)} – ${punto(d,1-yo1)}</b> Juegos: ${d.ju[yo1]} – ${d.ju[1-yo1]}`,m=$('pdq');if(m&&m.dataset.h!==s){m.dataset.h=s;m.innerHTML=s}
   /* lo que dice la tele: el golpe especial, o lo que el móvil no haya dicho ya */
   const u=d.ul,k=u?E.k+u.n+u.q+u.t:'';if(u&&u.n&&u.id===M.id&&k!==ulv){ulv=k;if(Compas.movil()-u.t<2500){const ya=dicho===E.k+u.n,es=d.tx&&d.tx.n===u.n?d.tx.a:'';if(es||!ya||!u.q)dice(es||NOM[u.q],u.q);if(!ya)vibra(u.q?30:[140])}}
   cuM=requestAnimationFrame(f)};cuM=requestAnimationFrame(f)}
 function movil(){
  if(!E.d.pj||!E.d.b.flat().includes(M.id))return[espera('Mira el partido','Has llegado con el partido empezado. Juegas en el siguiente.',8),'pdN'+E.k];
  Meneo.solo();setTimeout(corre,0);
  if(!Meneo.va()&&!tocando())return[`<div class="pdc1"><h2>Coge la pala</h2><p>Al pádel se juega moviendo el móvil. Agárralo fuerte, como una pala.</p><button class="btn big red" data-m="meneosi">Activar el movimiento</button></div>`,'pdA'+E.k];
  const T=!Meneo.va();return[`<p class="pdq" id="pdq"></p><div class="pdw"><div class="pdz" id="pdz"><b></b><small></small>${T?'<button type="button" data-pdl="1" aria-label="Golpear"></button>':''}</div><b class="pdt" id="pdt" role="status"></b></div><p class="note pdp">Mira tu mitad de la tele y ${T?'toca':'dale'} cuando se cierre el aro</p>${T&&Meneo.puede()?'<button class="btn ghost" data-m="meneosi">Probar otra vez con el movimiento</button>':''}`,'pdJ'+E.k+Meneo.n()]}
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-pdl]');if(!b||e.button>0)return;e.preventDefault();golpea()});
 document.addEventListener('keydown',e=>{if(e.repeat||!document.querySelector('[data-pdl]'))return;const l={ArrowLeft:0,ArrowRight:1}[e.key];if(l!==undefined){e.preventDefault();golpea()}else if((e.key==='Enter'||e.key===' ')&&e.target.dataset&&e.target.dataset.pdl){e.preventDefault();golpea()}});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-pdl]'))e.preventDefault()});
 const pie=()=>{const r=(E.d.res||{})[(yo()||{}).id];return!r||!r.g?'':`<p>${r.g} ${r.g===1?'golpe':'golpes'}, ${r.p} ${r.p===1?'perfecto':'perfectos'}${E.d.me===M.id?'. ¡La mejor pala del partido!':'.'}</p>`};

 const PASOS=['Un partido, dos contra dos. La tele se parte en dos: cada pareja mira su mitad. Si sois más, entráis por turnos; si faltáis, juega el cuñado.','El móvil es la pala y los muñecos corren solos. Da el raquetazo cuando el aro se cierre: pronto va a la izquierda, tarde a la derecha.','Fuerte es cañonazo y flojo, dejada. De abajo arriba, con la punta al techo, globo: bien dado te salva, mal dado te lo rematan. Cuatro perfectos llenan el turbo: bola especial.'];
 JUEGOS.push({id:'padel',min:2,seg:150,mas:10,grupo:'movil',moviles:'equipo',rondas:1,isla:'todos',musica:'rapido',que:'Un partido dos contra dos, con el móvil de raqueta',tono:['rapido','mueve'],name:'El pádel',wl:['El','pádel'],color:'#2a6fb5',
  pasos:[...PASOS,'Los puntos son de la pareja: los dos cobráis lo mismo, haga quien haga cada punto. Cobra más la que gana.'],eqp:[...PASOS,'Cobra el equipo que gana, y todos lo mismo.']});
 JUEGOS.at(-1).mando={contestan:()=>[]};
 DIB.padel=()=>dibu('<g transform="rotate(32 100 100)"><ellipse cx="100" cy="74" rx="52" ry="58" fill="#2a6fb5" stroke-width="7"/><path d="M88 130h24v52H88Z" fill="#1b120c" stroke-width="6"/><g fill="#fff6dc" stroke="none"><circle cx="100" cy="74" r="7"/><circle cx="78" cy="56" r="7"/><circle cx="122" cy="56" r="7"/><circle cx="78" cy="94" r="7"/><circle cx="122" cy="94" r="7"/></g></g><circle cx="42" cy="42" r="23" fill="#d8e83a" stroke-width="6"/><path d="M24 34q16 10 10 28" stroke="#fffaf0" stroke-width="5"/>');
 return{va,es,plantea,recibe,oye,late,cierra,tele,fin,movil,pie,golpea,menea,empieza,postura,posturas:()=>Object.keys(pos).length,/* para las pruebas */mundo:()=>mundo,suelta,cambiaId,quien}
})();
