/* Reglas de El hoyo del día, sin navegador.   node pruebas/viaje-golf.cjs */
const V=require('../viaje-nucleo.js'),H=require('../golf-motor.js');require('../viaje-golf.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;const J=V.deJuego('golf'),G=V.GENTE,f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m),T=(d,k,e=0,r=9,m=[])=>({d,n:k,a:.1,f:.5,e,x:1,y:2,r:e?0:r,m});
const arma=(...l)=>{const o=Object.fromEntries(G.map(p=>[p,{}]));for(const[p,k,x,t]of l){const e={i:(++n).toString(16).padStart(12,'0'),k,x,t};if(!V.vale(e))throw Error('malo '+k);o[p][e.i]=e}return o},cu=(o,t=f(27,17))=>V.cuenta(o,'ABCDEF',t),ti=(p,x,m,d=27)=>[p,'golf.tiro',x,f(d,12,m)];
{const c=cu(arma(ti(2,T(0,1),1),ti(2,T(0,2,1,0,[0,2]),2)));nota(c.pts[2]-V.SALIDA===12&&c.publicas.length===1,'dentro en dos golpes con dos monedas: 10 + 2')}
nota(cu(arma(ti(2,T(0,1,1),1))).pts[2]-V.SALIDA===12,'hoyo en uno: 12');nota(cu(arma(ti(2,T(0,1),1),ti(2,T(0,2),2))).pts[2]-V.SALIDA===0,'a medias no cobra');
nota(cu(arma(...[1,2,3,4,5].map(k=>ti(2,T(0,k),k)))).pts[2]-V.SALIDA===2,'cinco golpes sin meterla: 2');
nota(cu(arma(ti(2,T(0,1),1),ti(2,T(0,1,1),2))).pts[2]-V.SALIDA===0,'no se puede repetir un golpe');nota(cu(arma(ti(2,T(0,1,1),1),ti(2,T(0,2,1),2))).pts[2]-V.SALIDA===12,'ni seguir después de meterla');
nota(cu(arma(ti(2,T(1,1,1),1))).pts[2]-V.SALIDA===0,'el hoyo de otro día no vale');
{const c=cu(arma(ti(2,T(0,1,1),1),ti(3,T(0,1,1),2),ti(4,T(0,1),3),ti(4,T(0,2,1),4),[5,'n.gala',0,f(27,20)]),f(27,21));nota(c.pts[2]-V.SALIDA===12+5+10&&c.pts[3]-V.SALIDA===27&&c.pts[4]-V.SALIDA===10,'el premio de la Gala, a los dos empatados');nota(c.d===1&&!c.est.golf.l[2]&&c.resumen[0].escenas.some(e=>e.j==='golf'),'al día siguiente se empieza de cero y sale en la Gala')}
nota(cu(arma(ti(2,T(0,1,1),1),[5,'n.gala',0,f(27,20)]),f(27,21)).pts[2]-V.SALIDA===22,'jugando uno solo no hay premio al mejor');
{const v=x=>V.vale({i:'0'.repeat(12),k:'golf.tiro',x,t:1});nota(![null,[],{},T(0,6),T(3,1),{...T(0,1),m:[1,1]},{...T(0,1),m:'x'},{...T(0,1),f:2},{...T(0,1),x:NaN},{...T(0,1),e:2}].some(v),'los datos malos se rechazan')}
nota(new Set([0,1,2].map(d=>J.hoyoDe('ABCDEF',d))).size===3,'tres días, tres hoyos distintos');
/* que se pueda meter: buscando a ojo, golpe a golpe, el que más acerca */
{const r=V.semilla('robot');for(const h of['muelle','islote','reloj','descenso','lago']){const L=H.de(h);let p=null,q=0,d=99;for(;q<J.GOLPES&&d;q++){let b=null;for(let i=0;i<220;i++){const z=H.simula(L,(r()*2-1)*Math.PI,.1+r()*.9,p,[]);if(!b||z.d<b.d)b=z}p=[b.x,b.y];d=b.d}nota(!d,`${h}: se mete en ${q}`)}}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
