/* node pruebas/bancos.cjs · el formato de los bancos de preguntas: campos, niveles, largos y repetidas. No comprueba los datos */
const fs=require('fs'),path=require('path'),vm=require('vm'),A=require('assert'),lee=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const nada=()=>{},ctx={localStorage:{getItem:()=>null,setItem:nada,removeItem:nada},document:{},console,setTimeout:nada,setInterval:nada};vm.createContext(ctx);
const km=/const km=.*|function km\(.*/.exec(lee('comun.js'));
vm.runInContext([lee('mundo.js'),lee('datos.js'),km?km[0]:'',lee('preguntas.js'),'this.BANK=BANK;this.P=Preguntas'].join('\n'),ctx);
const {BANK,P}=ctx,N=BANK.nuevo,plano=o=>Object.values(o).flat();
/* el texto de una plantilla del código: cada juego guarda su banco en una */
const filas=(f,abre)=>{const s=lee(f),i=s.indexOf(abre);A(i>=0,f);return s.slice(i+abre.length,s.indexOf('`',i+abre.length)).split(/\r?\n/).filter(l=>l.trim()).map(l=>l.trim().split('|'))};
const llana=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const unicas=(l,que)=>{const ya=new Set();l.forEach(t=>{const k=llana(t);A(k,que+': vacía');A(!ya.has(k),que+', repetida: '+t);ya.add(k)})};
/* con «|», comillas invertidas o ${ se rompería el banco */
const limpio=(t,max,que)=>{A(t===t.trim()&&!/  |[`|]|\$\{/.test(t),que+': '+t);A(t.length<=max,`${que}, larga (${t.length}): ${t}`)};
const pregunta=(q,que)=>A(/^(¿|.*¿).*\?$/.test(q),que+', sin signos: '+q);
const res=[];

/* ---- el que más se acerque ---- */
{const l=plano(N.cerca),nv=k=>l.filter(x=>x.nv===k).length;
 l.forEach(x=>{limpio(x.q,115,'cerca');pregunta(x.q,'cerca');A(Number.isFinite(x.a)&&x.a>=0,x.q);A([1,2,3].includes(x.nv),x.q);if(x.n)limpio(x.n,90,'cerca, nota')});
 A(l.length>=150);[1,2,3].forEach(k=>A(nv(k)>=30,'cerca, pocas del nivel '+k));Object.entries(N.cerca).forEach(([t,x])=>A(x.length>=5,'cerca, pocas de '+t));
 const anyo=l.filter(x=>/en qué año/i.test(x.q));A(anyo.length<l.length*.25,'cerca, demasiadas de año');anyo.forEach(x=>A(Number.isInteger(x.a)&&x.a<2027,x.q));
 [BANK.cerca,BANK.facil,BANK.navidad.cerca].forEach(b=>{A(b.length>0);b.forEach(x=>{pregunta(x.q,'reserva');A(Number.isFinite(x.a),x.q)})});
 unicas([...l,...BANK.cerca,...BANK.facil,...BANK.navidad.cerca].map(x=>x.q),'cerca');res.push(`cerca ${l.length} (${[1,2,3].map(nv).join('/')})`)}
/* ---- todo a una ---- */
{const l=filas('todo.js','PREGUNTAS=`');
 l.forEach(x=>{A.equal(x.length,6,x.join('|'));const[n,q,...o]=x;A('123'.includes(n)&&n.length===1,q);limpio(q,110,'todo');pregunta(q,'todo');o.forEach(t=>limpio(t,46,'todo, opción'));A.equal(new Set(o.map(llana)).size,4,'todo, opciones iguales: '+q);A(!/[^\s«»¿?]{19}/.test(q),'todo, una palabra no cabe en el móvil: '+q)});
 [1,2,3].forEach(k=>A(l.filter(x=>+x[0]===k).length>=28,'todo, pocas del nivel '+k));unicas(l.map(x=>x[1]),'todo');res.push(`todo ${l.length}`)}
/* ---- qué pesa más ---- */
{const l=filas('pesa.js','const P=`'),T={};
 l.forEach(x=>{A.equal(x.length,5,x.join('|'));x.forEach(t=>A(t.trim(),x.join('|')));T[x[0]]=(T[x[0]]||0)+1;[x[1],x[3]].forEach(t=>limpio(t,64,'pesa'));[x[2],x[4]].forEach(t=>limpio(t,40,'pesa, cifra'));A.notEqual(llana(x[1]),llana(x[3]))});
 A(l.length>=100);Object.entries(T).forEach(([t,n])=>{A('peso dura alto largo grande rapido viejo hay'.split(' ').includes(t),t);A(n>=5,'pesa, pocas de '+t)});
 unicas(l.map(x=>[x[0],...[x[1],x[3]].map(llana).sort()].join(' ')),'pesa');res.push(`pesa ${l.length}`)}
/* ---- el porcentaje ---- */
{const l=filas('porc.js','const P=`');
 l.forEach(x=>{A.equal(x.length,6,x.join('|'));limpio(x[1],115,'porc');pregunta(x[1],'porc');A(/^\d{1,2}$/.test(x[2])&&+x[2]>0,x[1]);A(x[3].trim()&&x[4].trim(),x[1]);A(/^20\d\d$/.test(x[5]),x[1])});
 A(l.length>=50);const q=l.map(x=>+x[2]),medio=q.filter(v=>v>40&&v<60).length;A(medio<l.length*.4,'porc: casi todas por la mitad');unicas(l.map(x=>x[1]),'porc');res.push(`porc ${l.length}`)}
/* ---- la línea del tiempo (el resto, en linea.cjs) y el precio ---- */
{const l=filas('linea.js','const RONDAS=`');l.forEach(x=>{A.equal(x.length,4,x.join('|'));A.equal(x[3].split(';').length,4,x[3])});res.push(`línea ${l.length}`)}
{const l=filas('precio.js','const P=`');l.forEach(x=>{A(x.length===4||x.length===5,x.join('|'));A(Number(String(x[3]).replace(',','.'))>0,x.join('|'))});res.push(`precio ${l.length}`)}
/* ---- el rosco: la solución empieza por su letra (o la contiene, con *) y no se escapa en la definición ---- */
{const sl=t=>llana(String(t).replace(/ñ/gi,'n')),C={},l=filas('rosco.js','const BANCO=`').map(x=>x.join('|'));
 l.forEach(x=>{const m=/^(\S) ([fn]) (\*?)(.+)=(.+)$/.exec(x);A(m,x);const[,le,n,est,def,sol]=m,k=le+n;C[k]=(C[k]||0)+1;A(def.length<=90,'rosco, larga: '+def);
  sol.split('|').forEach(v=>{A(est||le==='Ñ'?v.toUpperCase().normalize('NFC').includes(le):sl(v)[0]===sl(le),'rosco, no va con la letra: '+x);A(!(' '+sl(def)+' ').includes(' '+sl(v)+' ')||n==='f','rosco, la solución sale en la definición: '+x)})});
 Object.entries(C).forEach(([k,n])=>A(n>=('KÑWXY'.includes(k[0])?4:8),'rosco, pocas de '+k));
 unicas(l.map(x=>x.split('=')[0].slice(4)),'rosco');res.push(`rosco ${l.length}`)}
/* ---- reto, quién y dibujo ---- */
{const l=plano(N.reto);l.forEach(t=>{limpio(t,75,'reto');A(!/[.?!]$/.test(t),t)});A(l.length>=110);unicas(l,'reto');res.push(`reto ${l.length}`)}
{const l=plano(N.quien);l.forEach(x=>{pregunta(x.q,'quién');A(x.m,x.q)});A(l.length>=100);unicas(l.map(x=>x.q),'quién');res.push(`quién ${l.length}`)}
{const m=/const IDEAS=\[([^\]]*)\]/.exec(lee('dibujo.js'));A(m);const l=vm.runInNewContext('['+m[1]+']');l.forEach(t=>limpio(t,60,'dibujo'));A(l.length>=80);unicas(l,'dibujo');res.push(`dibujo ${l.length}`)}
/* toda cosa de «¿Qué pesa más?» y «El precio justo» tiene su foto: existe, mide 720×480, pesa poco y lleva autor, licencia libre y enlace; las dos de una pareja son distintas, y no sobra ninguna */
{const l=filas('foto-objeto.js','LISTA=`'),dir=path.join(__dirname,'..','img/fotos'),cr=new Map(lee('img/fotos/CREDITOS.md').split(/\r?\n/).filter(x=>x.startsWith('- `')).map(x=>[x.slice(3,x.indexOf('.webp`')),x])),pares=filas('pesa.js','const P=`').map(x=>[x[1],x[3]]),hay=new Set([...filas('precio.js','const P=`').map(x=>x[1]),...pares.flat()]),de=new Map();let kb=0;
 const mide=b=>{const t=b.toString('latin1',12,16);return t==='VP8 '?[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]:t==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:t==='VP8L'?[(b.readUInt32LE(21)&16383)+1,(b.readUInt32LE(21)>>14&16383)+1]:[]};
 l.forEach(([f,...n])=>{const b=fs.readFileSync(path.join(dir,f+'.webp'));kb+=b.length/1024;A(b.length<=45*1024,'foto grande: '+f);A.equal(mide(b).join('×'),'720×480','medida de '+f);
  A(cr.has(f),'foto sin créditos: '+f);A(/\]\(https:\/\/\S+\), .*\S, .*(public domain|dominio público|\bPD\b|CC0|CC BY(-SA)? \d|no restrictions)/i.test(cr.get(f))&&!/BY-N[CD]|-N[CD]\b/.test(cr.get(f)),'créditos o licencia de '+f+': '+cr.get(f));
  A(n.length,f);n.forEach(x=>{A(hay.has(x),'foto de algo que no está: '+x);A(!de.has(x),'dos fotos: '+x);de.set(x,f)})});
 const sin=[...hay].filter(x=>!de.has(x));A(!sin.length,'sin foto: '+sin.join(' | '));pares.forEach(([a,b])=>A(de.get(a)!==de.get(b),'la misma foto en los dos lados: '+a+' / '+b));
 fs.readdirSync(dir).filter(f=>f.endsWith('.webp')).forEach(f=>A(l.some(x=>x[0]+'.webp'===f),'foto sin usar: '+f));[...cr.keys()].forEach(f=>A(l.some(x=>x[0]===f),'créditos de una foto que no está: '+f));res.push(`fotos ${l.length} para ${hay.size} cosas, ${Math.round(kb/l.length)} KB de media`)}
/* ---- sacar de verdad: con el historial vacío, cien seguidas y ninguna repetida ---- */
{const ya=new Set();for(let i=0;i<100;i++){const x=P.cerca(1+i%3);A(!ya.has(x.q),'sale dos veces: '+x.q);ya.add(x.q)}}
console.log(res.join(' · ')+'. Todo bien');
