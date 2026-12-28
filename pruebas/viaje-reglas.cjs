/* Las cuentas del viaje, sin navegador.   node pruebas/viaje-reglas.cjs */
const V=require('../viaje-nucleo.js');require('../viaje-album.js');let mal=0,n=0;const nota=(ok,x)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+x)};
Viaje.SALIDA=0;/* las cuentas de aquí, desde cero */
const T0=Date.UTC(2026,11,27,10),H=36e5,ev=(k,x,t=T0+(++n)*1000)=>({i:(++n).toString(16).padStart(12,'0'),k,x,t}),rec=(...l)=>Object.fromEntries(l.map(e=>[e.i,e])),cu=(o,t=T0+5*H)=>V.cuenta(o,'ABCDEF',t);
const f=(d,h,m=0)=>Date.UTC(2026,11,d,h-1,m);
nota(V.dia(f(27,23))===0&&V.dia(f(28,4,59))===0&&V.dia(f(28,5))===1&&V.dia(f(29,12))===2&&V.dia(f(26,12))===0&&V.dia(f(31,12))===2,'el día cambia a las cinco');
nota(V.mezcla('a',9).sort().join()==='0,1,2,3,4,5,6,7,8'&&V.mezcla('a',9).join()===V.mezcla('a',9).join()&&V.mezcla('a',9).join()!==V.mezcla('b',9).join(),'barajar es estable y depende de la semilla');
let a=ev('album.cromo',0),b=ev('album.cromo',0),c=cu({2:rec(a),3:rec(b)});nota(c.pts[2]===2&&c.pts[3]===1,'el primero en ver un cromo gana más');
nota(cu({2:rec(a,ev('album.cromo',0))}).pts[2]===2,'un cromo repetido no cuenta');
nota(cu({2:rec(a),3:rec(b,ev('n.no',a.i)),4:rec()}).pts[2]===2,'con un «¡Mentira!» sigue valiendo');
const no2=ev('n.no',a.i);c=cu({2:rec(a),3:rec(b,ev('n.no',a.i)),4:rec(no2)});nota(c.pts[2]===0&&c.pts[3]===2&&c.noticias[0].fuera,'con dos se anula y el primero pasa a ser otro');
nota(cu({2:rec(a),3:rec(b,ev('n.no',a.i)),4:rec(no2,ev('n.un',no2.i))}).pts[2]===2,'si uno se arrepiente, vuelve a valer');
nota(cu({2:rec(a,ev('n.un',a.i)),3:rec(ev('n.un',b.i),b)}).pts[2]===0,'se puede quitar lo propio');nota(cu({2:rec(a),3:rec(ev('n.un',a.i))}).pts[2]===2,'nadie quita lo de otro');
const g0=ev('n.gala',0,f(27,22)),tras=ev('album.cromo',1,f(27,23));c=cu({2:rec(a,tras),3:rec(b,g0)},f(27,23,30));
nota(c.cerrados===1&&c.d===1&&c.resumen[0].reyes.join()==='2'&&c.pts[2]===2+10+2&&c.hoy[2]===2,'la Gala cierra el día, corona y lo que viene después es del siguiente');
nota(cu({2:rec(a),3:rec(b,g0,ev('n.gala',0,f(27,23)))},f(27,23,30)).cerrados===1,'dos Galas del mismo día son una');
c=cu({2:rec(a),3:rec(b)},f(28,12));nota(c.cerrados===1&&c.d===1&&c.resumen[0].quien===null,'sin Gala, el día se cierra solo a las cinco');
c=cu({2:rec(a),3:rec(b)},f(30,12));nota(!c.fin&&c.d===2,'el último día espera a la Gala final');c=cu({2:rec(a),3:rec(b,ev('n.gala',2,f(29,18)))},f(29,19));nota(c.fin&&c.cerrados===3,'la Gala final acaba el viaje');
nota(JSON.stringify(cu({2:rec(a),3:rec(b),4:rec(no2)}).pts)===JSON.stringify(cu({4:rec(no2),3:rec(b),2:rec(a)}).pts),'da igual en qué orden lleguen');
nota(![{},null,{i:'x',k:'album.cromo',x:0,t:1},ev('album.cromo',99),ev('album.cromo','0'),ev('album.toString',0),ev('n.toString',0),ev('n.gala',3),{...a,t:'1'},{...a,k:'<b>'}].some(V.vale)&&[a,g0,no2].every(V.vale),'los apuntes raros no entran');
nota(cu({2:rec(a),0:rec(ev('album.cromo',5))}).gente.join()==='2','solo cuentan los siete');
/* el álbum con foto: 1, 2 o 3 según lo difícil que sea, y 1 más al primero. Los apuntes de antes (album.cromo) valen lo que valían */
{const F=(x,t)=>ev('album.foto',x,t),K=V.deJuego('album').CROMOS,p=(...l)=>cu(Object.fromEntries(l.map((r,i)=>[i+2,rec(...r)]))).pts;
 let q=p([F(0),F(3),F(2)],[F(0),F(3),F(2)]);nota(q[2]===2+3+4&&q[3]===1+2+3,'foto: fácil 1, media 2, difícil 3, y 1 más al primero');
 nota(K.length===64&&K.every((k,i)=>[1,2,3].includes(k[2])&&(i<24?k.length===3:k.length===5&&[0,1,2,3].includes(k[3])))&&K.slice(24,32).map(k=>k[2]).join('')==='21312323'&&new Set(K.map(k=>k[0])).size===64,'64 cromos con su nivel, sin repetir');
 q=p([ev('album.cromo',0),F(0)],[F(0)],[ev('album.cromo',0)]);nota(q[2]===2&&q[3]===1&&q[4]===1,'un cromo de antes vale lo mismo que la foto, y la foto no lo cobra otra vez');
 q=p([F(24),F(31)],[F(24)]);nota(q[2]===3+4&&q[3]===2,'los sitios con dirección puntúan como los demás');
 nota(V.vale(F(23))&&V.vale(F(63))&&![F(64),F(-1),F('0'),F(1.5),F(null),ev('album.cromo',12)].some(V.vale),'sin foto no se apuntan los cromos nuevos');
 const a=F(1),b=F(1);nota(cu({2:rec(a),3:rec(b,ev('n.no',a.i)),4:rec(ev('n.no',a.i))}).pts[3]===2&&cu({2:rec(a,ev('n.un',a.i)),3:rec(b)}).pts[3]===2,'con dos «¡Mentira!», o si lo quita, el primero pasa a ser otro')}
/* César Augusto, solo con foto */
{const a=ev('album.cromo',5,f(27,18)),b=ev('album.foto',5,f(28,10)),d=ev('album.foto',5,f(28,11)),c=cu({2:rec(a,d),3:rec(b),4:rec(ev('album.cromo',5,f(27,19)))},f(28,12)),A=c.est.album;nota(c.hoy[2]===2&&c.hoy[3]===3&&c.pts[4]===0&&A.primero[5]===3&&!(5 in(A.de[4]||{})),'César Augusto: lo de ayer sin foto no cuenta, y el orden es el de las fotos')}
/* quitar y volver a poner */
{const a=ev('album.cromo',3,f(27,18)),b=ev('album.foto',3,f(28,10)),u=ev('n.un',a.i,f(28,9)),h=o=>cu(o,f(28,12)).hoy;nota(h({2:rec(a,u)})[2]===0,'quitar un sitio resta sus puntos');nota(h({2:rec(a,u,b)})[2]===2,'si se vuelve a poner, vale uno menos');nota(h({2:rec(a,u,b),3:rec(ev('album.foto',3,f(28,9)))})[2]===1,'y sin el extra si otra persona llegó antes');nota(h({2:rec(b)})[2]===3,'quien no ha quitado nada cobra entero');const x=ev('album.foto',0,f(28,8));nota(h({2:rec(x,ev('n.un',x.i,f(28,9)),ev('album.foto',0,f(28,10))),3:rec(ev('album.foto',0,f(28,9)))})[2]===0,'y nunca resta')}
/* mentir cuesta uno */
{const a=ev('album.foto',5),d=ev('album.foto',0,f(27,9)),c=cu({2:rec(d,a),3:rec(ev('n.no',a.i)),4:rec(ev('n.no',a.i))});nota(c.pts[2]===2-1&&c.noticias.find(x=>x.i===a.i).pts===-1,'con dos «¡Mentira!» no cuenta y se pierde un punto');nota(cu({2:rec(a),3:rec(ev('n.no',a.i)),4:rec(ev('n.no',a.i))}).pts[2]===0,'sin puntos no se baja de cero');nota(cu({2:rec(d,a,ev('n.un',a.i)),3:rec(ev('n.no',a.i)),4:rec(ev('n.no',a.i))}).pts[2]===2,'si lo quita quien lo apuntó, no pierde nada')}
/* puntos de salida y último día doble */
{const a=ev('album.cromo',0,f(29,10)),g=ev('n.gala',2,f(29,12)),m=ev('album.cromo',1,f(27,12));let c=cu({2:rec(a,g),3:rec(m)},f(29,13)),r=c.resumen[2];nota(r.doble[2]===2&&!(3 in r.doble)&&c.pts[2]===2+2+10&&r.hoy[2]===2,'lo ganado el último día se suma dos veces, y lo de antes no');
 V.SALIDA=10;c=cu({2:rec(ev('n.hola',0)),3:rec(m)});nota(c.pts[2]===10&&c.hoy[2]===0&&c.pts[3]===12&&c.hoy[3]===2,'se sale con diez, que no cuentan como ganados')}
console.log(mal?mal+' FALLOS':'Todo bien');process.exit(mal?1:0);
