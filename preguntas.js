/* ============ PREGUNTAS SIN FIN ============
   Cada tipo se reparte en familias y cada familia sabe enumerar todas sus preguntas,
   así que nunca se repite una mientras quede otra sin salir. Lo que ya ha salido se
   recuerda en este aparato. Los textos están en datos.js y las cifras en mundo.js. */
const Preguntas=(()=>{
 const R=n=>Math.floor(Math.random()*n),uno=a=>a[R(a.length)];
 const hash=s=>{let h=5381,g=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=h*33^c;g=g*31^c}return((h>>>0).toString(36)+((g>>>0)%46656).toString(36))};
 /* ---- Historial ---- */
 const TOPE=15000;
 const lee=(k,def)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:def}catch(e){return def}};
 const vistas=(v=>Array.isArray(v)?{}:Object.fromEntries(Object.entries(v).filter(([,l])=>Array.isArray(l)).map(([k,l])=>[k,l.filter(x=>typeof x==='string')])))(lee('calo-vistas',{}));
 const conj={},visto=k=>conj[k]||(conj[k]=new Set(vistas[k]||[]));
 const pon=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
 /* Si no cabe, primero sobran las fotos en reserva y después lo más antiguo; en memoria sigue todo */
 function guarda(){for(const k in conj)vistas[k]=[...conj[k]].slice(-TOPE);
  if(pon('calo-vistas',vistas))return true;try{localStorage.removeItem('calo-fotos-3')}catch(e){return false}
  for(let p=1;p>.02;p*=.6)if(pon('calo-vistas',Object.fromEntries(Object.entries(vistas).map(([k,l])=>[k,l.slice(-Math.ceil(l.length*p))]))))return true;return false}
 const usada=(k,s)=>visto(k).has(hash(s));
 const marca=(k,s)=>{visto(k).add(hash(s));guarda()};
 /* ---- Reparto ----
    familia: {id, g: grupo que no puede salir dos veces seguidas, p: peso, n: cuántas, q: i → pregunta o null, r: i → ¿es rebuscada?,
    res: 1 si es de reserva y solo sale cuando se acaba lo demás}
    ultima[tipo]: [grupo, familia, grupo anterior, ¿era de año?, ¿y la anterior?] */
 const clave=q=>q.k||q.q||q,agotada={},ultima=lee('calo-ultimas',{}),deAnyo=q=>/en qué año/i.test(q.q||'')?1:0;
 function busca(k,f,ok){const ini=R(f.n);
  for(const vuelta of f.r?[0,1]:[1])for(let j=0;j<f.n;j++){const i=(ini+j)%f.n;if(!vuelta&&f.r(i)&&Math.random()<.85)continue;const q=f.q(i);if(q&&(!ok||ok(q))&&!usada(k,clave(q)))return q}
  return null}
 /* gustos: condiciones de más a menos exigentes; si ninguna se puede cumplir, vale cualquiera */
 function sacar(k,fams,gustos=[]){
  for(let olvido=0;olvido<3;olvido++){
   for(const ok of [...gustos,null]){
    const no=ok?new Set():agotada[k]||(agotada[k]=new Set());
    for(;;){let l=fams.filter(f=>!f.res&&!no.has(f.id));if(!l.length&&!ok)l=fams.filter(f=>!no.has(f.id));if(!l.length)break;
     const u=Array.isArray(ultima[k])?ultima[k]:[],lejos=l.filter(f=>f.g!==u[0]&&f.g!==u[2]),otras=l.filter(f=>f.g!==u[0]);
     if(lejos.length)l=lejos;else if(otras.length)l=otras;else if(l.length>1)l=l.filter(f=>f.id!==u[1]);
     let x=Math.random()*l.reduce((s,f)=>s+f.p,0),f=l[0];for(f of l)if((x-=f.p)<0)break;
     const q=busca(k,f,ok);if(!q){no.add(f.id);continue}
     ultima[k]=[f.g,f.id,u[0]||'',deAnyo(q),u[3]||0];pon('calo-ultimas',ultima);marca(k,clave(q));return q}}
   /* Ha salido todo: se olvida la mitad más antigua y vuelta a empezar */
   const a=[...visto(k)];conj[k]=new Set(olvido?[]:a.slice(a.length>>1));if(agotada[k])agotada[k].clear()}
  return fams[0].q(0)}
 const fam=(id,p,l,f=x=>x,g=id)=>({id,g,p,n:l.length,q:i=>f(l[i]),r:l.some(x=>Array.isArray(x)&&x[x.length-1]===true)?i=>l[i][l[i].length-1]===true:0});
 /* parejas sin orden de una lista: la número i */
 const parejas=n=>n*(n-1)/2,pareja=i=>{const b=Math.floor((1+Math.sqrt(1+8*i))/2),a=i-b*(b-1)/2;return[a,b]};
 const cruce=(id,p,a,b,f,g=id)=>({id,g,p,n:a.length*b.length,q:i=>f(a[Math.floor(i/b.length)],b[i%b.length])});

 /* el banco escrito a mano sale primero; las plantillas y listas de antes quedan de reserva */
 /* del 15 de diciembre al 6 de enero mandan las de Navidad y salen algo más los temas nuevos */
 const FIESTAS=(d=>d.getMonth()===11?d.getDate()>14:!d.getMonth()&&d.getDate()<7)(new Date());
 const PESOS=FIESTAS?{Navidad:5,'¿en serio?':2,'a pensar':2,'a debate':1.5,'si pasara':1.5,'dos veces buenas':2,'con guasa':1.5}:{Navidad:2};
 const temas=k=>Object.entries(BANK.nuevo[k]).map(([t,l])=>fam('*'+t,PESOS[t]||1,l)),deReserva=l=>l.map(f=>({...f,res:1}));
 const conReserva=(k,l)=>temas(k).concat(deReserva(l));

 /* ---- El que más se acerque ---- */
 const M=MUNDO,AP='Aproximado';
 /* «Título», la de fulano: la aclaración va fuera de las comillas */
 const COLA=/, (?=(?:la|el|los) (?:de|del|original|española|primera|primero|muda|alemana|serie|comedia|máquina|primer)\b|del? (?:[A-ZÁÉÍÓÚÑ¿\d]|a-ha|los |las |la )|en (?:su|Japón|Windows|inglés)\b|versión |abierto )/;
 const tit=s=>{const i=s.search(COLA);return i<0?`«${s}»`:`«${s.slice(0,i)}»${s.slice(i)}`};
 const anyo=(id,p,f,n,g)=>fam(id,p,M[id],x=>({q:`¿En qué año ${f(x[0])}?`,a:x[1],...(n?{n}:{})}),g);
 const cifra=(id,p,f,n=AP,g='mapa')=>fam(id,p,M[id],x=>({q:f(x[0]),a:x[1],n}),g);
 const lejos=(a,b,min)=>{const d=km(a[1],a[2],b[1],b[2]);return d<min?null:{q:`¿Cuántos kilómetros hay en línea recta de ${a[0]} a ${b[0]}?`,a:d<1000?Math.round(d/5)*5:Math.round(d/10)*10,n:'Aproximado, entre los centros de las dos ciudades'}};
 const EE=BANK.espana,ciu=CIUDADES.map(c=>[c[0]+(c[0]==='Santiago'?' de Chile':''),c[3],c[4],c[1]]),AQUI=ciu.filter(c=>c[3]==='España'),FUERA=ciu.filter(c=>c[3]!=='España');
 /* Lo que conoce quien va al colegio, y lo navideño */
 const PEQUES=/^(Harry Potter|Parque Jur|Vengadores: End|Spider-Man|Alicia en|Barbie$|E\.T\.|El mago de Oz|Charlie y|Aladd|El rey le|La bella|Los Pitufos|Sonic|Alvin|Una película de Mine|Bob Esponja|Babe|Mary Poppins|Paddington|Wicked|Titanic|Solo en casa|Blancanieves|Pinocho|Bambi|La Cenicienta|Peter Pan|La dama y|101|El libro de la selva|Los aristogatos|La sirenita|Pocahontas|Hércules|Mulán|Tarzán|Toy Story|Monstruos|Buscando a|Los Incre|Cars|Ratatouille|WALL|Up$|Frozen|Del revés|Coco$|Encanto$|Shrek|Ice Age|Madagascar|Kung Fu|Gru|Los Minions|Zootr|Vaiana|Enredados|Rompe|Cómo entrenar|Lilo|Super Mario|Mi vecino|Los Simpson|Pokémon|Dragon Ball|Heidi|Shin Chan|Doraemon|Peppa|La Patrulla|Bluey|Los Picapiedra|Scooby|Barrio S|Los Teletubbies|Miércoles|Minecraft|Fortnite|Among|Pac-Man|Tetris|Mario Kart|Animal Crossing|Angry|Just Dance)/;
 const NAVI=/^(Solo en casa|Gremlins|El Grinch|Pesadilla antes|¡Qué bello|Klaus|Polar Express|Elf$|Un padre en apuros|Los fantasmas atacan)/;
 const filtra=(id,g,p,re,k,f)=>fam(id,p,M[k].filter(x=>re.test(x[0])),x=>({q:`¿En qué año ${f(tit(x[0]))}?`,a:x[1]}),g);
 const hasta=(id,donde,lat,lon,p)=>fam(id,p,EE,a=>({q:`¿Cuántos kilómetros hay en línea recta de ${a[0]} ${donde}?`,a:Math.round(km(a[1],a[2],lat,lon)/10)*10,n:AP}),'navidad');
 const CERCA=[
  fam('navidad',16,BANK.navidad.cerca),
  hasta('laponia','a Rovaniemi, el pueblo de Papá Noel en Laponia',66.5,25.73,4),
  hasta('belen','a Belén, donde está el portal',31.7,35.2,4),
  hasta('polo','al Polo Norte',90,0,2),
  filtra('navicine','navidad',3,NAVI,'cine',t=>'se estrenó la película '+t),
  filtra('pequecine','cine',7,PEQUES,'cine',t=>'se estrenó la película '+t),
  filtra('pequeserie','serie',3,PEQUES,'serie',t=>'empezó la serie '+t),
  filtra('pequejuego','juego',2,PEQUES,'juego',t=>'salió el videojuego '+t),
  fam('facil',15,BANK.facil),
  fam('dato',12,BANK.cerca),
  anyo('hecho',8,x=>x),
  anyo('cine',7,x=>'se estrenó la película '+tit(x)),
  anyo('cancion',4,x=>'salió la canción '+tit(x),0,'musica'),
  anyo('serie',4,x=>'empezó la serie '+tit(x)),
  anyo('nacer',5,x=>'nació '+x),
  anyo('empresa',2,x=>'se fundó '+x),
  anyo('juego',2,x=>'salió el videojuego '+tit(x)),
  anyo('disco',.7,x=>'salió el disco '+tit(x),0,'musica'),
  anyo('libro',1.2,x=>'se publicó '+(/^El primer /.test(x)?x.replace('El','el'):tit(x))),
  anyo('cuadro',.5,x=>'se terminó el cuadro '+tit(x),'Año aproximado'),
  anyo('club',.7,x=>'se fundó '+x),
  fam('area',.5,M.pais,x=>({q:`¿Cuántos kilómetros cuadrados ${/^los /.test(x[0])?'tienen':'tiene'} ${x[0]}?`,a:x[2],n:'Aproximado. España tiene unos 506.000'}),'mapa'),
  cifra('alto',2.5,x=>`¿Cuántos metros ${/^las /.test(x)?'miden':'mide'} ${x}?`,AP,'alturas'),
  cifra('monte',1,x=>`¿Cuántos metros de altitud tiene ${x}?`,AP,'alturas'),
  cifra('rio',1,x=>`¿Cuántos kilómetros de largo tiene ${x}?`),
  cifra('isla',.3,x=>`¿Cuántos kilómetros cuadrados tiene ${x}?`,'Aproximado. Mallorca tiene unos 3.600'),
  cifra('elem',.1,x=>`En la tabla periódica, ¿qué número tiene ${x}?`,undefined,'elem'),
  {id:'cerquita',g:'distancia',p:4,n:parejas(EE.length),q:i=>{const[a,b]=pareja(i);return lejos(EE[a],EE[b],60)}},
  cruce('viaje',3,AQUI,FUERA,(a,b)=>lejos(a,b,150),'distancia'),
  {id:'lejos',g:'distancia',p:.4,n:parejas(FUERA.length),q:i=>{const[a,b]=pareja(i);return lejos(FUERA[a],FUERA[b],150)}}];
 CERCA.forEach(f=>{if(f.id==='elem'||f.id==='isla'){const q=f.q;f.q=i=>{const x=q(i);if(f.id==='elem'||/Mallorca\?/.test(x.q))delete x.n;return x}}});
 const CERCAS=conReserva('cerca',CERCA);
 /* nivel (opcional): 1 para calentar, 2 y 3 para valientes. De cada tres, como mucho una de «¿En qué año…?» */
 const cerca=nivel=>{const u=ultima.cerca||[],otra=q=>!(deAnyo(q)&&(u[3]||u[4]));
  const{q,a,n,nv}=sacar('cerca',CERCAS,nivel?[x=>x.nv===nivel&&otra(x),x=>x.nv===nivel,otra]:[otra]);return{q,a,...(n?{n}:{}),...(nv?{nv}:{})}};

 /* ---- ¿Cuánto me conoces? ---- */
 const LEMA=['¿Qué elige @:','¿Qué elige @:','¿Qué elige @:','¿Qué llevaría peor @:','¿Adónde se iría antes @:','¿Qué se llevaría a casa @:','¿Qué plan prefiere @:','¿Qué se compraría antes @:','¿Qué le fastidia más a @:','¿Con quién cenaría antes @:','¿Qué preferiría @:'];
 const o=(a,b)=>`${a} ${/^h?o/i.test(b)?'u':'o'} ${b}`;
 const AMIGO=[...BANK.elige.map((l,g)=>({id:'elige'+g,g:'elige',p:4,n:parejas(l.length),q:i=>{const[a,b]=pareja(i),c=[l[a],l[b]];return{k:'elige '+c.join('/'),t:`${LEMA[g]} ${Math.random()<.5?o(c[0],c[1]):o(c[1],c[0])}?`}}})),
  fam('si',16,BANK.si),fam('cual',22,BANK.cual),fam('nota',12,BANK.nota),fam('fav',8,BANK.fav),fam('cuanto',7,BANK.cuanto)];
 const NV=BANK.navidad,enNavidad=(l,normales,parte)=>{const t=normales.reduce((s,f)=>s+f.p,0)*parte/(1-parte),u=l.reduce((s,f)=>s+f.p,0);return normales.concat(l.map(f=>({...f,g:'navidad',p:f.p*t/u})))};
 const AMIGOS=conReserva('amigo',enNavidad([...NV.elige.map(([lema,l],g)=>({id:'nelige'+g,p:g===4?1:3,n:parejas(l.length),q:i=>{const[a,b]=pareja(i),c=[l[a],l[b]];return{k:'nelige'+g+c.join('/'),t:`${lema} ${Math.random()<.5?o(c[0],c[1]):o(c[1],c[0])}?`}}})),
  fam('nsi',9,NV.si),fam('ncual',10,NV.cual),fam('nnota',6,NV.nota),fam('nfav',4,NV.fav),fam('ncuanto',4,NV.cuanto)],AMIGO,.5));
 const amigo=()=>{const q=sacar('amigo',AMIGOS);return q.t||q};

 /* ---- Reto relámpago ---- */
 const T=BANK.reto,LETRAS=T.letra.flatMap(([c,l])=>[...l].map(x=>`${c} que empiezan por la ${x}`));
 const RETO=[fam('cat',46,T.cat),fam('letra',16,LETRAS),fam('sitio',9,T.sitio,x=>'cosas que hay en '+x,'lugar'),
  {id:'dos',g:'lugar',p:6,n:parejas(T.dos.length),q:i=>{const[a,b]=pareja(i);return`cosas que hay tanto en ${T.dos[a]} como en ${T.dos[b]}`}},
  {id:'solo',g:'lugar',p:6.5,n:T.solo.length*T.dos.length,q:i=>{const a=T.solo[Math.floor(i/T.dos.length)],b=T.dos[i%T.dos.length];return a===b||T.igual.test(a+' '+b)?null:`cosas que hay en ${a} pero no en ${b}`}},
  fam('excusa',6,T.excusa),fam('llevar',5,T.llevar),fam('nunca',5,T.nunca),fam('hacer',5,T.hacer),fam('rima',4,T.rima,x=>x,'palabras'),fam('silaba',5,T.silaba,x=>x,'palabras')];
 const NL=[];for(let i=0;i<NV.letra.length;i+=2)for(const x of NV.letra[i])NL.push(NV.letra[i+1]+' que empiezan por la '+x);
 const RETOS=conReserva('reto',enNavidad([fam('ncat',14,NV.reto),fam('nexcusa',4,NV.excusa),fam('nlugar',3,NV.lugar),fam('nletra',2,NL)],RETO,.5));
 const reto=()=>sacar('reto',RETOS);

 /* ---- ¿Quién de nosotros? ---- */
 const Q=BANK.quien;
 const QUIEN=[fam('solas',34,Q.solas,x=>`¿Quién ${x}?`),fam('llamar',12,Q.llamar),
  cruce('cargo',12,['pondrías','no pondrías jamás'],Q.cargo,(a,b)=>`¿A quién ${a} a cargo de ${b}?`.replace(' de el ',' del ')),
  cruce('aguanta',12,['más','menos'],Q.aguanta,(a,b)=>`¿Quién aguantaría ${a} ${b}?`),
  cruce('peli',9,Q.peli,Q.papel,(a,b)=>`Si hiciéramos una película ${a}, ¿a quién le tocaría ${b}?`),
  cruce('negocio',10,Q.negocio,Q.puesto,(a,b)=>`Si montáramos ${a}, ¿quién ${b}?`),
  cruce('viaje',10,Q.viaje,Q.viajero,(a,b)=>`Si nos fuéramos juntos ${a}, ¿quién ${b}?`),
  ...[0,1,2].map(t=>cruce('escena'+t,7.5,Q.hace.filter((x,i)=>i%3===t),Q.donde,(a,b)=>Q.no[a]&&Q.no[a].test(b)?null:`¿Quién ${a} ${b}?`,'escena'))];
 const QUIENES=conReserva('quien',enNavidad([fam('nsolas',15,NV.quien,x=>`¿Quién ${x}?`),cruce('nescena',7,NV.hace,NV.cuando,(a,b)=>`¿Quién ${a} ${b}?`),
  fam('nbelen',3,NV.belen,x=>`Si montáramos un belén viviente, ¿a quién le tocaría ser ${x}?`),
  cruce('ncargo',4,['pondrías','no pondrías jamás'],NV.encargo,(a,b)=>`¿A quién ${a} a cargo de ${b}?`.replace(' de el ',' del ')),
  cruce('naguanta',3,['más','menos'],NV.aguanta,(a,b)=>`¿Quién aguantaría ${a} ${b}?`)],QUIEN,.5));
 const quien=()=>sacar('quien',QUIENES);

 /* ---- El bicho raro ---- */
 const B=BANK.bicho,PESO={sitios:12,comida:12,animales:10,objetos:12,oficios:12,planes:12,vehiculos:8,cosas:12},pega=(a,b)=>{const s=a+' '+b;return B.no.some(r=>r.test(s))?null:s};
 const BICHO=[...Object.keys(B.temas).map(k=>fam(k,PESO[k],B.temas[k])),cruce('evento',9,B.evento,B.sitio,pega),cruce('personaje',9,B.quien,B.sitio,pega)];
 const NOPEGA=/(camello|oveja|pastor) en (un belén|la cabalgata)|(paje|camello) en (una carroza|la cabalgata)|bebé en un belén|elfo en una juguetería|reno en un trineo|(cuñado|abuela|tía abuela) en (la cena|la foto|una partida)|pavo en la cena|pingüino en una pista|bebé en la foto/;
 const BICHOS=conReserva('bicho',enNavidad([fam('npalabra',3,NV.bicho),cruce('nraro',1,NV.raro,NV.sitio,(a,b)=>NOPEGA.test(a+' '+b)?null:a+' '+b)],BICHO,.5));
 const bicho=()=>sacar('bicho',BICHOS);

 /* ---- Fotos ----
    El álbum está elegido a ojo: gente haciendo algo, fiestas, rótulos, coches o monumentos, para que
    siempre haya de dónde tirar. Cada pareja de fotos lleva una en color y otra en blanco y negro.
    Solo cuando se acaba el álbum se piden fotos nuevas a Wikimedia, y solo de sitios muy conocidos. */
 const NO=/paint|drawing|engrav|lithograph|\bmaps?\b|\bplans?\b|poster|stamp|coin|document|portrait|logo|\bbook|letter|manuscript|scale model|artwork|diagram|newspaper|magazine|ticket|postcard|exhibit|museum|nude|naked|massacre|\bdead\b|corpse|execut|bomb|victim|funeral|killed|accident|nazi|hitler|disaster|attack|riot|cemeter|grave|\bwar\b|interior|inside|indoor|close-?up|detail|aerial|luftbild|view from|views from|seen from|\bfog|constructi|demolit|plaque|\bpress\b|conference|meeting|politician|president|minister|ship|submarine|aircraft|airplane|peep|erotic|adult|\bsex/i;
 const vale=(t,cs,de='')=>!NO.test(t.replace(/\.\w+$/,'').replace(/_/g,' ')+' · '+cs.join(' · ')+' · '+de);
 const limpia=s=>{const d=document.createElement('div');d.innerHTML=String(s||'').replace(/<(img|script|style|iframe)/gi,'<x');return d.textContent.replace(/\s+/g,' ').trim()};
 async function nuevas(){
  const s=uno(SITIOS),dec=[1950,1960,1970,1980,1990,2000];
  const u='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',origin:'*',maxlag:'5',generator:'search',gsrnamespace:6,gsrlimit:30,gsrsort:'random',gsrsearch:`incategory:"${dec.map(d=>`${s[0]} in the ${d}s`).join('|')}" filetype:bitmap filew:>1000`,prop:'imageinfo|categories',cllimit:500,iiprop:'extmetadata|size|url|mime',iiextmetadatafilter:'Artist|LicenseShortName|ImageDescription|DateTimeOriginal',iiurlwidth:1280});
  const res=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined});if(!res.ok)throw Error('Wikimedia '+res.status);
  const j=await res.json(),sal=[],series={};if(j.error)throw Error(j.error.code);
  for(const p of Object.values(j.query&&j.query.pages||{})){const i=p.imageinfo&&p.imageinfo[0],cs=(p.categories||[]).map(x=>x.title.slice(9)),d=cs.map(x=>/ in the (\d{4})s$/.exec(x)).find(Boolean);
   if(!i||!d||i.mime!=='image/jpeg'||i.width/i.height<.95||i.width/i.height>2.1)continue;
   /* el año sale de la ficha y tiene que cuadrar con la década de la categoría */
   const m=i.extmetadata||{},v=k=>limpia(m[k]&&m[k].value),y=/\b(19|20)\d\d\b/.exec(v('DateTimeOriginal')),l=v('LicenseShortName'),au=v('Artist').slice(0,60);
   if(!y||Math.floor(y[0]/10)*10!==+d[1]||!l||!vale(p.title.slice(5),cs,v('ImageDescription').slice(0,300)))continue;
   const t=au+y[0];if((series[t]=(series[t]||0)+1)>2)continue;
   sal.push({id:'w'+p.pageid,img:i.thumburl.split('?')[0],a:+y[0],lat:s[2],lon:s[3],q:s[1],c:(au||'Autor desconocido')+' · '+l})}
  return sal}
 const PROPIAS=TG.map(x=>({...x,id:x.img,img:'img/'+x.img,col:x.a===1958?0:1}));
 const FOTOS=PROPIAS.concat(ALBUM.map(x=>({id:'w'+x[0],q:x[1],lat:x[2],lon:x[3],a:x[4],col:x[5],img:x[6].replace('~','https://thumb.wikimedia.org/wikipedia/commons/thumb/'),c:x[7]})));
 const pais=f=>(/\(([^)]*)\)$/.exec(f.q)||[,f.q])[1];
 const cola=[];let sitioAnt='',tocan=[];
 /* colores por parejas, en orden al azar: la mitad justa sin que se note el turno */
 const tocaCol=()=>{if(!tocan.length)tocan=R(2)?[0,1]:[1,0];return tocan[0]};
 const elige=(l,justo)=>{const libres=l.filter(f=>!usada('foto',f.id)&&!cola.some(x=>x.id===f.id));if(!libres.length)return null;
  const c=tocaCol(),t=libres.filter(f=>f.col===c);if(justo&&!t.length)return null;const q=t.length?t:libres,ant=cola.length?pais(cola[cola.length-1]):sitioAnt,o=q.filter(f=>pais(f)!==ant);
  /* primero país y luego foto: así un país con muchas no se come el álbum */
  const g={};for(const f of o.length?o:q)(g[pais(f)]=g[pais(f)]||[]).push(f);const k=Object.keys(g).flatMap(p=>Array(Math.min(4,g[p].length)).fill(p));return uno(g[uno(k)])};
 const gasta=f=>{const i=tocan.indexOf(f.col);tocan.splice(i<0?0:i,1)};
 const quedan=()=>FOTOS.filter(f=>!usada('foto',f.id)).length;
 for(const k of ['calo-fotos','calo-fotos-2'])try{localStorage.removeItem(k)}catch(e){}
 let reserva=[];const mala=x=>!(x&&x.id&&x.img&&x.a&&x.c&&x.col!=null);
 {const r=lee('calo-fotos-3',[]);if(Array.isArray(r))reserva=r.filter(x=>!mala(x))}
 let proxima=0; // como mucho una consulta por minuto; si Wikimedia pide calma, diez minutos
 async function reponer(){if(quedan()>12||Date.now()<proxima||reserva.length>200)return;proxima=Date.now()+60000;
  try{const ya=new Set(reserva.concat(FOTOS).map(x=>x.id));reserva.push(...(await nuevas()).filter(x=>!ya.has(x.id)&&!usada('foto',x.id)).map(x=>({...x,col:1})));pon('calo-fotos-3',reserva)}catch(e){proxima=Date.now()+600000}}
 /* en color si los tonos varían; en blanco y negro o sepia son todos iguales */
 const esColor=i=>{const c=document.createElement('canvas');c.width=40;c.height=30;const g=c.getContext('2d');g.drawImage(i,0,0,40,30);const p=g.getImageData(0,0,40,30).data,s=[];for(let k=0;k<p.length;k+=4)s.push(p[k]-p[k+2]);const m=s.reduce((a,b)=>a+b)/s.length;return Math.sqrt(s.reduce((a,b)=>a+(b-m)**2,0)/s.length)>9?1:0};
 let ocupada=false;
 const precarga=(f,mira)=>new Promise((ok,no)=>{const i=new Image(),t=setTimeout(()=>no(),12000);if(mira)i.crossOrigin='anonymous';i.onload=()=>{clearTimeout(t);if(mira)try{f.col=esColor(i)}catch(e){}ok(f)};i.onerror=()=>{clearTimeout(t);no()};i.src=f.img});
 async function preparar(){if(ocupada)return;ocupada=true;let fallos=0;
  while(cola.length<3&&fallos<5){try{let f=elige(FOTOS),mira=false;if(!f){f=elige(reserva);mira=true}if(!f){fallos++;await reponer();continue}await precarga(f,mira);gasta(f);cola.push(f)}catch(e){fallos++}}
  ocupada=false;reponer()}
 function foto(){let f=cola.shift();if(!f){f=elige(PROPIAS,true)||elige(FOTOS)||elige(reserva)||uno(FOTOS);gasta(f)}
  sitioAnt=pais(f);marca('foto',f.id);setTimeout(preparar,1500);return f}

 /* cuántas distintas hay de cada tipo, contadas de verdad */
 const cuantas=()=>Object.fromEntries(Object.entries({cerca:CERCAS,amigo:AMIGOS,reto:RETOS,quien:QUIENES,bicho:BICHOS}).map(([k,l])=>{const s=new Set(),d={};let r=0;for(const f of l){const a=s.size;for(let i=0;i<f.n;i++){const q=f.q(i);if(q)s.add(clave(q))}d[f.id]=s.size-a;if(f.res)r+=s.size-a}return[k,{total:s.size,mano:s.size-r,...d}]}));
 return{cerca,amigo,reto,quien,bicho,foto,preparar,cola,nuevas,vale,fotos:()=>FOTOS,cuantas,ultima:k=>ultima[k],reserva:()=>reserva,generadores:CERCA.map(f=>[f.p,()=>f.q(R(f.n))]),vistas:()=>Object.fromEntries(Object.keys(vistas).map(k=>[k,vistas[k].length]))};
})();
