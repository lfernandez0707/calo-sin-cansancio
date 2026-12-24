/* Comprueba las frases de «El panel de letras»: node pruebas/letras.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../letras.js'),'utf8'),c=src.slice(src.indexOf('const FRASES'),src.indexOf(' /*SIGUE*/'));
const {MAZO,COLS,FILAS,vale,llana,junta,filas}=vm.runInNewContext('(()=>{'+c+';return{MAZO,COLS,FILAS,vale,llana,junta,filas}})()');
let mal=0;const di=(ok,t)=>{if(!ok)mal++;console.log((ok?'✓ ':'✗ ')+t)};
di(MAZO.length>=90,MAZO.length+' frases');di(new Set(MAZO.map(x=>junta(x.f))).size===MAZO.length,'ninguna repetida');
const raras=MAZO.filter(x=>!/^[A-ZÑ]+( [A-ZÑ]+)*$/.test(llana(x.f)));di(!raras.length,'solo letras y espacios sueltos '+raras.map(x=>x.f));
const largas=MAZO.filter(x=>x.f.split(' ').some(w=>w.length>12)||filas(llana(x.f),COLS).length>FILAS);di(!largas.length,'caben sin partir palabras: '+largas.map(x=>x.f).join(' | '));
const cortas=MAZO.filter(x=>junta(x.f).length<9);di(!cortas.length,'ninguna demasiado corta '+cortas.map(x=>x.f));
di(filas(llana('Más vale tarde'),14).flat().filter(x=>x[1]>=0).every(([l,i])=>'MAS VALE TARDE'[i]===l),'las posiciones cuadran');
di(vale('  mas VALE tarde, que nunca!','Más vale tarde que nunca')&&vale('Cocido madrileno','Cocido madrileño')&&vale('mas vale tarde que nunc','Más vale tarde que nunca')&&vale('mas bale tarde que nunca','Más vale tarde que nunca'),'acepta sin tildes, con signos y con una letra mal');
di(!vale('','Noche de paz')&&!vale('mas vale','Más vale tarde que nunca')&&!vale('mas bale tarde que nunka','Más vale tarde que nunca')&&!vale('Sopa de fideo','Tomar el pelo'),'rechaza lo que no es');
const n={};MAZO.forEach(x=>n[x.p]=(n[x.p]||0)+1);console.log(n,'la más larga:',MAZO.map(x=>x.f).sort((a,b)=>b.length-a.length)[0]);process.exit(mal?1:0);
