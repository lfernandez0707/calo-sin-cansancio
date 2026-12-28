/* La partida empezada con otra versión no cambia al actualizar.   node pruebas/viaje-compat.cjs <carpeta con los viaje-*.js de antes>
   Con los mismos apuntes al azar (un móvil sin actualizar y otro al día), mismas cuentas, víctimas, historias, cartas y Galas */
const path=require('path'),vm=require('vm'),fs=require('fs'),L=['nucleo','album','asesino','reliquia','mision','maldicion','miente'];
const carga=(d,l)=>{const m={exports:{}},x=vm.createContext({module:m,GolfMotor:require('../golf-motor.js'),console,U:{nom:p=>'P'+p,cara:()=>'',dib:()=>'',tapa:(k,h)=>h,esc:x=>x,reglas:()=>'',fichas:()=>'',pasos:()=>''}});for(const f of l)vm.runInContext(fs.readFileSync(path.join(d,'viaje-'+f+'.js'),'utf8'),x);return m.exports};
const A=carga(process.argv[2],L),extra=['golf','risa'].filter(f=>fs.existsSync(path.join(__dirname,'../viaje-'+f+'.js'))),N=carga(path.join(__dirname,'..'),[...L,...extra]),G=A.GENTE;
let mal=0,total=0,nx=0;const r=N.semilla('compat'),al=l=>l[Math.floor(r()*l.length)],n=k=>Math.floor(r()*k);
const foto=(V,c)=>{const J=id=>V.deJuego(id),e=c.est,j=e.asesino,m=J('asesino').ronda(j,c.cod);/* La Maldición y El que no se ha enterado cambiaron a propósito el 28: de ellos se comparan los puntos y lo que ya había */const R=c.resumen.map(r=>({...r,escenas:r.escenas.filter(x=>!['maldito','miente'].includes(x.j)&&x.t!=='Les faltó tiempo').map(({t,pts,j})=>[t,pts,j])})),solo=(o,l)=>l.map(k=>o[k]);return JSON.stringify([c.pts,c.hoy,c.orden,c.cerrados,c.d,c.publicas.map(({no,html,...x})=>x),c.movs,R,m&&[m.mi,m.muertes,m.vivos],G.map(p=>[J('mision').otra(e.mision,c,p),J('reliquia').sabe(e.reliquia,p)]),['album','reliquia','mision'].map(i=>e[i]),solo(e.maldito,['M','usadas','escudo','cobarde']),Object.values(e.miente.r).map(x=>solo(x,['i','p','h','d','bien','mal','gana']))])};
for(let k=0;k<60;k++){const cod=Array.from({length:6},()=>al([...'ABCDEFGHJKLMNPQRSTUVWXYZ'])).join(''),todo=Object.fromEntries(G.map(p=>[p,{}]));let t=Date.UTC(2026,11,27,8);
 const pon=(p,q,x)=>{const e={i:(++nx).toString(16).padStart(12,'0'),k:q,x,t};if(!N.vale(e))throw Error('malo '+q+JSON.stringify(x));todo[p][e.i]=e;return e.i};G.forEach(p=>pon(p,'n.hola',0));
 const fines=n(3);
 for(let z=0;z<160;z++){t+=n(fines?25:4)*6e4;const c=A.cuenta(todo,cod,t),p=al(G),o=al(G.filter(q=>q!==p)),s=c.est,ro=s.asesino.r&&A.deJuego('asesino').ronda(s.asesino,cod),M=Object.keys(s.maldito.M||{}),R=Object.keys(s.miente.r),op=A.deJuego('miente').opciones(s.miente,cod,p);
  [()=>pon(p,'album.cromo',n(12)),()=>ro?ro.vivo(p)&&pon(p,'asesino.mata',[s.asesino.r.i,ro.mi[p].v]):pon(p,'asesino.empieza',G),()=>s.reliquia.l.length||s.reliquia.ini!==null?pon(p,'reliquia.cuela',[o,al([0,30,60])]):pon(p,'reliquia.empieza',n(4)),()=>pon(p,'reliquia.halla',0),()=>pon(p,'reliquia.pilla',o),
   ()=>s.mision.mi[p]?pon(p,'mision.hecha',s.mision.mi[p].i):pon(p,'mision.sobre',[A.deJuego('mision').otra(s.mision,c,p),0]),()=>pon(p,'maldito.echa',{c:n(42),a:o}),()=>pon(p,'maldito.escudo',0),()=>M.length&&pon(p,al(['maldito.hecha','maldito.lista','maldito.niega']),al(M)),
   ()=>op.length&&pon(p,'miente.cuenta',op[0]),()=>R.length&&pon(p,'miente.voto',{i:R[R.length-1],v:n(2)}),()=>R.length&&pon(p,'miente.voto',{i:R[R.length-1],v:n(2)}),()=>{const i=R[R.length-1];i&&pon(s.miente.r[i].p,'miente.abre',{i,v:[]})},
   ()=>{const l=Object.values(todo[o]);l.length&&pon(p,'n.no',al(l).i)},()=>n(12)===0&&pon(p,'n.gala',c.d),
   /* lo nuevo, que la versión de antes guarda sin entender */
   ()=>N.deJuego('golf')&&N.vale({i:'0'.repeat(12),k:'golf.tiro',t,x:{d:c.d,n:1,a:0,f:.5,e:0,x:1,y:1,r:9,m:[]}})&&0,
   ()=>{const l=Object.values(todo[o]);pon(p,'risa.da',[al(l).i,n(5)])}][n(17)]()}
 for(const p of G)for(const e of Object.values(todo[p]))if(!A.vale(e)){mal++;console.log('✗ el de antes rechaza',e.k)}
 total++;if(foto(A,A.cuenta(todo,cod,t))!==foto(N,N.cuenta(todo,cod,t))){mal++;console.log('✗ viaje',k,'no coincide')}}
console.log(mal?mal+' FALLOS':`✓ ${total} viajes a medias, iguales con la versión de antes y con esta`);process.exit(mal?1:0);
