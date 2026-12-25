/* node pruebas/iconos.cjs: cada juego y cada página tiene su icono, con su tamaño, su peso y transparencia, y los sitios que los listan cuadran */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.resolve(__dirname,'..'),lee=f=>fs.readFileSync(path.join(R,f),'utf8');
let mal=0;const nota=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
const lista=new Function(lee('iconos.js').match(/const LISTA=(\[[\s\S]*?\]);/)[0]+'return LISTA')();
const ruleta=fs.readdirSync(R).filter(f=>f.endsWith('.js')).flatMap(f=>[...lee(f).matchAll(/JUEGOS\.push\(\{id:'([\w-]+)'/g)].map(m=>m[1]));
const base=(lee('tele.js').match(/const JUEGOS=\[[\s\S]*?\n\];/)||[''])[0],suyos=[...base.matchAll(/\{id:'([\w-]+)'/g)].map(m=>m[1]);
const cara=vm.runInNewContext('const Mecha={CATS:[]};'+lee('cara-juegos.js').replace(/^const JuegosCara/m,'var JuegosCara')+';JuegosCara').map(j=>(j.mecha?'':'c_')+j.id);
const aparte=[...lee('juegos.js').matchAll(/\['\w+\.html',(?:'[^']*',){3}'([\w-]+)'\]/g)].map(m=>m[1]);
nota(suyos.length>4&&ruleta.length>14&&cara.length>16&&aparte.length>3,`Leídos ${suyos.length} + ${ruleta.length} de la ruleta, ${cara.length} de Cara a cara y ${aparte.length} páginas`);
const falta=[...new Set([...suyos,...ruleta,...cara,...aparte])].filter(i=>!lista.includes(i));nota(!falta.length,'Todos los juegos tienen icono'+(falta.length?': faltan '+falta:''));
const feos=lista.map(i=>{const f=path.join(R,'img/iconos',i+'.webp');if(!fs.existsSync(f))return i+' no existe';const b=fs.readFileSync(f);
 if(b.toString('latin1',12,16)!=='VP8X')return i+' sin transparencia';const w=1+b.readUIntLE(24,3),h=1+b.readUIntLE(27,3);
 return w!==512||h!==512?`${i} mide ${w}×${h}`:!(b[20]&16)?i+' sin transparencia':b.length>61440?`${i} pesa ${b.length>>10} KB`:''}).filter(Boolean);nota(!feos.length,`${lista.length} imágenes de 512×512, transparentes y de 60 KB como mucho`+(feos.length?': '+feos:''));
const sw=lee('sw-cara.js'),no=cara.filter(i=>!new RegExp(`['" ]${i}['" ]`).test(sw));nota(!no.length,'sw-cara.js guarda los de Cara a cara'+(no.length?': faltan '+no:''));
process.exit(mal?1:0);
