/* node pruebas/trampa.cjs · Las preguntas con trampa: el formato, que quepan, que no se repitan y que nada delate la buena */
const fs=require('fs'),path=require('path'),A=require('assert');
const lee=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),src=lee('trampa.js');
let caja={};const mem={getItem:k=>caja[k]??null,setItem:(k,v)=>{caja[k]=v}};
const carga=(ls=mem)=>new Function('localStorage',src+';return Trampa')(ls);
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9,. ]/g,'').replace(/\s+/g,' ').trim();
/* topes: lo que cabe a 360×640 en el móvil y a 1280×720 en la tele */
const MAX={q:145,op:30,n:90};
let T=carga();const B=T.BANCO,N=B.length;A(N>=150,'solo hay '+N);
const vistas=new Set(),tipos={};let larga=0;
for(const x of B){const op=[x.b,...x.f];
 A(x.t&&x.q&&x.n&&x.f.length===3&&op.every(o=>o&&o===o.trim()),'mal formada: '+x.q);
 A.equal(new Set(op.map(o=>/^[A-ZÁÉÍÓÚÑ]/.test(o)||/\d/.test(o)?o:llano(o))).size,4,'opciones iguales: '+x.q);
 A(x.q.length<=MAX.q,'pregunta larga: '+x.q);op.forEach(o=>A(o.length<=MAX.op,'opción larga: '+o));A(x.n.length<=MAX.n,'explicación larga: '+x.n);
 A(/[?…]$/.test(x.q)||/^Suma /.test(x.q),'sin preguntar: '+x.q);A(!/undefined|[*~|`]|\s\s/.test(x.q+op.join('')+x.n),x.q);
 const k=x.q+x.b;A(!vistas.has(k),'repetida: '+x.q);vistas.add(k);tipos[x.t]=(tipos[x.t]||0)+1;
 if(op.slice(1).every(o=>o.length<x.b.length))larga++}
A(Object.values(tipos).every(n=>n<N/2),'un tipo ocupa medio banco');
A(larga/N<.33,'la buena es la más larga demasiadas veces: '+larga);
/* nada repetido con los otros juegos */
const otras=new Set([...['datos.js','todo.js','cuela.js','porc.js'].map(lee).join('\n').matchAll(/¿[^?|\n]+\?/g)].map(m=>llano(m[0])));
for(const x of B)A(!otras.has(llano(x.q)),'ya está en otro juego: '+x.q);
/* treinta vueltas enteras recargando a menudo: ninguna repetida en la vuelta, nunca dos seguidas del mismo tipo, y la buena sigue siendo la buena */
const de=new Map(B.map(x=>[x.q+x.b,x])),pos=[0,0,0,0];let ant='',orden=[];
for(let i=0;i<30*N;i++){if(i%7===3)T=carga();const p=T.saca();A.equal(p.op.length,4);A(Number.isInteger(p.a)&&p.a>=0&&p.a<4);
 const x=de.get(p.q+p.op[p.a]);A(x,'la buena no es la buena: '+p.q);A.deepEqual([...p.op].sort(),[x.b,...x.f].sort());A.equal(p.n,x.n);
 A.notEqual(x.t,ant,'dos seguidas del tipo '+x.t);ant=x.t;pos[p.a]++;orden.push(x.h)}
A.equal(new Set(orden.slice(0,N)).size,N,'se repite antes de agotarse');
for(let i=0;i<orden.length;i++)A(!orden.slice(Math.max(0,i-25),i).includes(orden[i]),'vuelve enseguida');
pos.forEach(n=>A(Math.abs(n/(30*N)-.25)<.03,'la buena cae siempre en el mismo sitio: '+pos));
/* memoria estropeada, llena o sin permiso */
for(const m of ['null','[]','{"v":7}','{"v":[1,null],"t":3}','no es json','"a"']){caja={'calo-trampa':m};A(carga().saca().q)}
const roto={getItem(){throw Error()},setItem(){throw Error()}};T=carga(roto);const s=new Set();for(let i=0;i<N;i++){const p=T.saca();s.add(p.q+p.op[p.a])}A.equal(s.size,N);
console.log(`${N} preguntas: ${JSON.stringify(tipos)}. La buena es la más larga en ${Math.round(100*larga/N)} de cada 100. Todo bien`);
