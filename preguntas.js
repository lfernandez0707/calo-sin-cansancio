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
  if(pon('calo-vistas',vistas))return true;try{localStorage.removeItem('calo-fotos-2')}catch(e){return false}
  for(let p=1;p>.02;p*=.6)if(pon('calo-vistas',Object.fromEntries(Object.entries(vistas).map(([k,l])=>[k,l.slice(-Math.ceil(l.length*p))]))))return true;return false}
 const usada=(k,s)=>visto(k).has(hash(s));
 const marca=(k,s)=>{visto(k).add(hash(s));guarda()};
 /* ---- Reparto ----
    familia: {id, g: grupo que no puede salir dos veces seguidas, p: peso, n: cuántas, q: i → pregunta o null, r: i → ¿es rebuscada?} */
 const clave=q=>q.k||q.q||q,agotada={},ultima=lee('calo-familia',{});
 function busca(k,f){const ini=R(f.n);
  for(const vuelta of f.r?[0,1]:[1])for(let j=0;j<f.n;j++){const i=(ini+j)%f.n;if(!vuelta&&f.r(i)&&Math.random()<.85)continue;const q=f.q(i);if(q&&!usada(k,clave(q)))return q}
  return null}
 function sacar(k,fams){
  for(let olvido=0;olvido<3;olvido++){
   const no=agotada[k]||(agotada[k]=new Set());
   for(;;){let l=fams.filter(f=>!no.has(f.id));if(!l.length)break;
    const u=ultima[k]||[],otras=l.filter(f=>f.g!==u[0]);if(otras.length)l=otras;else if(l.length>1)l=l.filter(f=>f.id!==u[1]);
    let x=Math.random()*l.reduce((s,f)=>s+f.p,0),f=l[0];for(f of l)if((x-=f.p)<0)break;
    const q=busca(k,f);if(!q){no.add(f.id);continue}
    ultima[k]=[f.g,f.id];pon('calo-familia',ultima);marca(k,clave(q));return q}
   /* Ha salido todo: se olvida la mitad más antigua y vuelta a empezar */
   const a=[...visto(k)];conj[k]=new Set(olvido?[]:a.slice(a.length>>1));no.clear()}
  return fams[0].q(0)}
 const fam=(id,p,l,f=x=>x,g=id)=>({id,g,p,n:l.length,q:i=>f(l[i]),r:l.some(x=>Array.isArray(x)&&x[x.length-1]===true)?i=>l[i][l[i].length-1]===true:0});
 /* parejas sin orden de una lista: la número i */
 const parejas=n=>n*(n-1)/2,pareja=i=>{const b=Math.floor((1+Math.sqrt(1+8*i))/2),a=i-b*(b-1)/2;return[a,b]};
 const cruce=(id,p,a,b,f,g=id)=>({id,g,p,n:a.length*b.length,q:i=>f(a[Math.floor(i/b.length)],b[i%b.length])});

 /* ---- El que más se acerque ---- */
 const M=MUNDO,AP='Aproximado';
 /* «Título», la de fulano: la aclaración va fuera de las comillas */
 const COLA=/, (?=(?:la|el|los) (?:de|del|original|española|primera|primero|muda|alemana|serie|comedia|máquina|primer)\b|de (?:[A-ZÁÉÍÓÚÑ¿\d]|a-ha|los |las |la )|en (?:su|Japón|Windows|inglés)\b|versión |abierto )/;
 const tit=s=>{const i=s.search(COLA);return i<0?`«${s}»`:`«${s.slice(0,i)}»${s.slice(i)}`};
 const anyo=(id,p,f,n,g)=>fam(id,p,M[id],x=>({q:`¿En qué año ${f(x[0])}?`,a:x[1],...(n?{n}:{})}),g);
 const cifra=(id,p,f,n=AP,g='mapa')=>fam(id,p,M[id],x=>({q:f(x[0]),a:x[1],n}),g);
 const lejos=(a,b,min)=>{const d=km(a[1],a[2],b[1],b[2]);return d<min?null:{q:`¿Cuántos kilómetros hay en línea recta de ${a[0]} a ${b[0]}?`,a:d<1000?Math.round(d/5)*5:Math.round(d/10)*10,n:'Aproximado, entre los centros de las dos ciudades'}};
 const EE=BANK.espana,ciu=CIUDADES.map(c=>[c[0]+(c[0]==='Santiago'?' de Chile':''),c[3],c[4],c[1]]),AQUI=ciu.filter(c=>c[3]==='España'),FUERA=ciu.filter(c=>c[3]!=='España');
 /* Gente que todo el mundo sitúa, para cruzarla con los momentos de «hecho» */
 const VIVOS=/^(Julio Iglesias|Raphael|Joan Manuel Serrat|Joaquín Sabina|Pedro Almodóvar|Antonio Banderas|Javier Bardem|Penélope Cruz|Santiago Segura|Shakira|Madonna|Steven Spielberg|Al Pacino|Robert De Niro|Sylvester Stallone|Arnold Schwarzenegger|Tom Cruise|Brad Pitt|Johnny Depp|Leonardo DiCaprio|Keanu Reeves|George Clooney|Tom Hanks|Jackie Chan|Stephen King|Paul McCartney|Ana Obregón|Isabel Pantoja|Karlos Arguiñano|Jordi Hurtado|Mariano Rajoy|José María Aznar|Felipe González|Pedro Sánchez|el rey Felipe VI|el rey Juan Carlos I|la reina Letizia|Rafa Nadal|Fernando Alonso|Miguel Induráin|Pau Gasol|Michael Jordan|David Beckham|Iker Casillas|Andrés Iniesta|Pep Guardiola|Leo Messi|Cristiano Ronaldo|David Bisbal|Alejandro Sanz|Bill Gates|Donald Trump|Barack Obama|Will Smith|Jennifer Lopez|Britney Spears|Pablo Motos|Ricky Martin|Julia Roberts|Nicole Kidman|Enrique Iglesias)$/;
 const vivos=M.nacer.filter(x=>VIVOS.test(x[0]));
 const calculo={id:'calculo',g:'calculo',p:.15,n:300,q:i=>{const t=i%3,j=(i-t)/3;
  if(t===0){const a=13+j*7%83,b=17+j*11%79;return{q:`A ojo y sin calculadora: ¿cuánto es ${a} × ${b}?`,a:a*b}}
  if(t===1)return{q:`¿Cuántos segundos hay en ${j+2} días?`,a:(j+2)*86400};
  return j>88?null:{q:`¿Cuántos días ha vivido alguien el día que cumple ${j+6} años?`,a:Math.round((j+6)*365.25),n:'Contando los años bisiestos, aproximado'}}};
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
  cifra('ciudad',1.5,x=>`¿Cuántas personas viven en ${x}?`,'Aproximado, solo el municipio'),
  cifra('pais',3,x=>`¿Cuántos millones de personas viven en ${x}?`),
  fam('area',.5,M.pais,x=>({q:`¿Cuántos kilómetros cuadrados ${/^los /.test(x[0])?'tienen':'tiene'} ${x[0]}?`,a:x[2],n:'Aproximado. España tiene unos 506.000'}),'mapa'),
  cifra('alto',2.5,x=>`¿Cuántos metros ${/^las /.test(x)?'miden':'mide'} ${x}?`,AP,'alturas'),
  cifra('monte',1,x=>`¿Cuántos metros de altitud tiene ${x}?`,AP,'alturas'),
  cifra('rio',1,x=>`¿Cuántos kilómetros de largo tiene ${x}?`),
  cifra('isla',.3,x=>`¿Cuántos kilómetros cuadrados tiene ${x}?`,'Aproximado. Mallorca tiene unos 3.600'),
  cifra('elem',.1,x=>`En la tabla periódica, ¿qué número tiene ${x}?`,undefined,'elem'),
  {id:'cerquita',g:'distancia',p:4,n:parejas(EE.length),q:i=>{const[a,b]=pareja(i);return lejos(EE[a],EE[b],60)}},
  cruce('viaje',3,AQUI,FUERA,(a,b)=>lejos(a,b,150),'distancia'),
  {id:'lejos',g:'distancia',p:.4,n:parejas(FUERA.length),q:i=>{const[a,b]=pareja(i);return lejos(FUERA[a],FUERA[b],150)}},
  cruce('edad',.05,vivos,M.hecho,(v,h)=>h[1]-v[1]<4?null:{q:`¿Cuántos años cumplió ${v[0]} el año en que ${h[0]}?`,a:h[1]-v[1]}),
  calculo];
 CERCA.forEach(f=>{if(f.id==='elem'||f.id==='isla'){const q=f.q;f.q=i=>{const x=q(i);if(f.id==='elem'||/Mallorca\?/.test(x.q))delete x.n;return x}}});
 const cerca=()=>{const{q,a,n}=sacar('cerca',CERCA);return n?{q,a,n}:{q,a}};

 /* ---- ¿Cuánto me conoces? ---- */
 const LEMA=['¿Qué elige @:','¿Qué elige @:','¿Qué elige @:','¿Qué llevaría peor @:','¿Adónde se iría antes @:','¿Qué se llevaría a casa @:','¿Qué plan prefiere @:','¿Qué se compraría antes @:','¿Qué le fastidia más a @:','¿Con quién cenaría antes @:','¿Qué preferiría @:'];
 const o=(a,b)=>`${a} ${/^h?o/i.test(b)?'u':'o'} ${b}`;
 const AMIGO=[...BANK.elige.map((l,g)=>({id:'elige'+g,g:'elige',p:4,n:parejas(l.length),q:i=>{const[a,b]=pareja(i),c=[l[a],l[b]];return{k:'elige '+c.join('/'),t:`${LEMA[g]} ${Math.random()<.5?o(c[0],c[1]):o(c[1],c[0])}?`}}})),
  fam('si',16,BANK.si),fam('cual',22,BANK.cual),fam('nota',12,BANK.nota),fam('fav',8,BANK.fav),fam('cuanto',7,BANK.cuanto)];
 const NV=BANK.navidad,enNavidad=(l,normales,parte)=>{const t=normales.reduce((s,f)=>s+f.p,0)*parte/(1-parte),u=l.reduce((s,f)=>s+f.p,0);return normales.concat(l.map(f=>({...f,g:'navidad',p:f.p*t/u})))};
 const AMIGOS=enNavidad([...NV.elige.map(([lema,l],g)=>({id:'nelige'+g,p:g===4?1:3,n:parejas(l.length),q:i=>{const[a,b]=pareja(i),c=[l[a],l[b]];return{k:'nelige'+g+c.join('/'),t:`${lema} ${Math.random()<.5?o(c[0],c[1]):o(c[1],c[0])}?`}}})),
  fam('nsi',9,NV.si),fam('ncual',10,NV.cual),fam('nnota',6,NV.nota),fam('nfav',4,NV.fav),fam('ncuanto',4,NV.cuanto)],AMIGO,.5);
 const amigo=()=>{const q=sacar('amigo',AMIGOS);return q.t||q};

 /* ---- Reto relámpago ---- */
 const T=BANK.reto,LETRAS=T.letra.flatMap(([c,l])=>[...l].map(x=>`${c} que empiezan por la ${x}`));
 const RETO=[fam('cat',46,T.cat),fam('letra',16,LETRAS),fam('sitio',9,T.sitio,x=>'cosas que hay en '+x,'lugar'),
  {id:'dos',g:'lugar',p:6,n:parejas(T.dos.length),q:i=>{const[a,b]=pareja(i);return`cosas que hay tanto en ${T.dos[a]} como en ${T.dos[b]}`}},
  {id:'solo',g:'lugar',p:6.5,n:T.solo.length*T.dos.length,q:i=>{const a=T.solo[Math.floor(i/T.dos.length)],b=T.dos[i%T.dos.length];return a===b||T.igual.test(a+' '+b)?null:`cosas que hay en ${a} pero no en ${b}`}},
  fam('excusa',6,T.excusa),fam('llevar',5,T.llevar),fam('nunca',5,T.nunca),fam('hacer',5,T.hacer),fam('rima',4,T.rima,x=>x,'palabras'),fam('silaba',5,T.silaba,x=>x,'palabras')];
 const NL=[];for(let i=0;i<NV.letra.length;i+=2)for(const x of NV.letra[i])NL.push(NV.letra[i+1]+' que empiezan por la '+x);
 const RETOS=enNavidad([fam('ncat',14,NV.reto),fam('nexcusa',4,NV.excusa),fam('nlugar',3,NV.lugar),fam('nletra',2,NL)],RETO,.5);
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
 const QUIENES=enNavidad([fam('nsolas',15,NV.quien,x=>`¿Quién ${x}?`),cruce('nescena',7,NV.hace,NV.cuando,(a,b)=>`¿Quién ${a} ${b}?`),
  fam('nbelen',3,NV.belen,x=>`Si montáramos un belén viviente, ¿a quién le tocaría ser ${x}?`),
  cruce('ncargo',4,['pondrías','no pondrías jamás'],NV.encargo,(a,b)=>`¿A quién ${a} a cargo de ${b}?`.replace(' de el ',' del ')),
  cruce('naguanta',3,['más','menos'],NV.aguanta,(a,b)=>`¿Quién aguantaría ${a} ${b}?`)],QUIEN,.5);
 const quien=()=>sacar('quien',QUIENES);

 /* ---- El bicho raro ---- */
 const B=BANK.bicho,PESO={sitios:12,comida:12,animales:10,objetos:12,oficios:12,planes:12,vehiculos:8,cosas:12},pega=(a,b)=>{const s=a+' '+b;return B.no.some(r=>r.test(s))?null:s};
 const BICHO=[...Object.keys(B.temas).map(k=>fam(k,PESO[k],B.temas[k])),cruce('evento',9,B.evento,B.sitio,pega),cruce('personaje',9,B.quien,B.sitio,pega)];
 const NOPEGA=/(camello|oveja|pastor) en (un belén|la cabalgata)|(paje|camello) en una carroza|reno en un trineo|(cuñado|abuela|tía abuela) en (la cena|la foto|una partida)|pavo en la cena|pingüino en una pista|bebé en la foto/;
 const BICHOS=enNavidad([fam('npalabra',3,NV.bicho),cruce('nraro',1,NV.raro,NV.sitio,(a,b)=>NOPEGA.test(a+' '+b)?null:a+' '+b)],BICHO,.5);
 const bicho=()=>sacar('bicho',BICHOS);

 /* ---- Fotos: álbum propio y fotos nuevas de Wikimedia Commons ----
    Buscamos calles con vida: gente, coches, tiendas, fachadas. Fuera lo que no deja deducir
    lugar ni época (primeros planos, interiores, trenes, vistas aéreas) y lo que canta la respuesta. */
 const NO=new RegExp([
  /paint|drawing|engrav|lithograph|\bmaps?\b|\bplans?\b|poster|advert|stamp|coin|document|portrait|logo|\bbook|letter|manuscript|sculptur|statue|scale model|artwork|graffiti|mural|cover|screenshot|diagram|newspaper|magazine|ticket|postcard|exhibit|museum/,
  /nude|naked|massacre|\bdead\b|corpse|execut|bomb|victim|funeral|killed|accident|nazi|hitler|disaster|attack|riot|cemeter|grave|damaged|ruins|\bfires?\b|\bwar\b/,
  /interior|inside|indoor|\brooms?\b|kitchen|office|lobby|restaurant tables|close-?up|detail|furniture|\bobjects?\b|\bfood\b|flowers?\b|animals?|\bdogs?\b|\bcats?\b|birds?\b|aquarium|\bzoo\b|fossil|\bplants?\b|machine|engine/,
  /\btrains?\b|locomotiv|railway|railroad|\brail transport|rolling stock|multiple unit|\bmetro\b|subway|underground|u-bahn|s-bahn|platforms?\b|\bdepots?\b|\bbahnhof|metró|estación|gare de|stazione|driver'?s cab|\baircraft|airplane|\bships?\b|\bboats?\b|\bdocks?\b|harbou?r/,
  /aerial|luchtopname|luftbild|légi|satellite|night|nacht|\bfog|constructi|building site|demolit|excavat|tunnel/,
  /plaque|gedenktafel|\bsigns?\b|signage|name ?plate|inscription|\bflags?\b|banner|street name/,
  /politician|president|minister|\bpress\b|\bpers\b|conference|meeting|ceremon|coronation|visit of|football|soccer|olympic|match|\bteams?\b|players?\b|concert|festival|actors?\b|singer|people by name|\bmen of\b|\bwomen of\b|award|congress|fashion|composers?\b|writers?\b|shark|tibur[oó]n|troepenschip|stadi(on|um)|manifesta|foundation stone|children playing|panoramio|plattegrond|urin(oir|al)|\bstation\b|eating|odgruzow|smiling|backyard|rakennusty|klini|sorsia|garden|forest|\btrees?\b|\bnature\b|wetland|topolow|\blas kabacki|świadectw|\bschools?\b|pupils|\bworkers\b/
 ].map(r=>r.source).join('|'),'i');
 const SI=/street|\bstr\b|stra(ß|ss)e|straat|gasse|platz|plein|square|avenue|boulevard|\broad\b|\brue\b|\bplace\b|plaza|calle|avenida|\bvia\b|piazza|corso|\brua\b|praça|utca|\bút\b|\btér\b|körút|katu\b|tori\b|gatan|torget|gade\b|ulica|ulitsa|prospekt|market|marché|mercado|markt|traffic|shops?\b|downtown|cityscape|skyline|panorama|view|\bcars?\b|automobiles|bicycl|crossing|chinatown|promenade|улиц|площад|проспект|通り|商店街|交差点/i;
 const FT='(street OR square OR avenue OR boulevard OR plaza OR market OR traffic OR shops OR skyline)';
 /* las categorías de licencia, archivo y origen no dicen nada de la foto */
 const RUIDO=/^(CC-|CC |PD|GFDL|Files |Images |Media |Photographs by|Uploaded|Pages |Self-published|License|Scanned|Taken with|Artworks|Information field|Flickr|Collections? |\d{4} photographs by|Admin reviewed)/i;
 const vale=(t,cs,de='')=>{const c=cs.filter(x=>!RUIDO.test(x)).join(' · '),x=t.replace(/\.\w+$/,'').replace(/_/g,' ')+' · '+c;return SI.test(x)&&!NO.test(x+' · '+de)};
 const limpia=s=>{const d=document.createElement('div');d.innerHTML=String(s||'').replace(/<(img|script|style|iframe)/gi,'<x');return d.textContent.replace(/\s+/g,' ').trim()};
 const donde=c=>c[0]===c[1]?c[0]:c[0]+' ('+c[1]+')';
 const FAMOSA=/^(París|Londres|Nueva York|Tokio|Madrid|Barcelona|Sevilla|Valencia|Bilbao|Roma|Venecia|Berlín|Ámsterdam|Atenas|Estambul|Lisboa|Moscú|San Francisco|La Habana|Río de Janeiro|El Cairo|Pekín|Hong Kong|Sídney|Washington)$/,FAMOSAS=CIUDADES.filter(c=>FAMOSA.test(c[0]));
 async function nuevas(){
  const c=uno(Math.random()<.75?FAMOSAS:CIUDADES),d=1945+uno([0,1,2,2,3,3,3])*17,ys=[...new Set(Array.from({length:8},()=>d+R(17)))];
  const u='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',origin:'*',maxlag:'5',generator:'search',gsrnamespace:6,gsrlimit:30,gsrsort:'random',gsrsearch:`incategory:"${ys.map(y=>`${y} in ${c[2]}`).join('|')}" filetype:bitmap ${FT}`,prop:'imageinfo|categories',cllimit:500,iiprop:'extmetadata|size|url|mime',iiextmetadatafilter:'Artist|LicenseShortName|ImageDescription',iiurlwidth:1280});
  const res=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined});if(!res.ok)throw Error('Wikimedia '+res.status);
  const j=await res.json(),sal=[],series={};if(j.error)throw Error(j.error.code);
  for(const p of Object.values(j.query&&j.query.pages||{})){const i=p.imageinfo&&p.imageinfo[0],cs=(p.categories||[]).map(x=>x.title.slice(9)),y=cs.map(x=>/^(\d{4}) in (.+)$/.exec(x)).find(x=>x&&x[2]===c[2]);
   if(!i||!y||i.mime!=='image/jpeg'||i.width<900||i.width/i.height<.9||i.width/i.height>2.3)continue;
   const m=i.extmetadata||{},l=limpia(m.LicenseShortName&&m.LicenseShortName.value),au=limpia(m.Artist&&m.Artist.value).slice(0,60);
   if(!l||!vale(p.title.slice(5),cs,limpia(m.ImageDescription&&m.ImageDescription.value).slice(0,300)))continue;
   /* de una misma tanda del mismo autor y año, dos como mucho */
   const s=au+y[1];if((series[s]=(series[s]||0)+1)>2)continue;
   sal.push({id:'w'+p.pageid,img:i.thumburl.split('?')[0],a:+y[1],lat:c[3],lon:c[4],q:donde(c),c:(au||'Autor desconocido')+' · '+l})}
  return sal}
 const PORCIUDAD=Object.values(ALBUM.reduce((m,x)=>((m[x[1]]=m[x[1]]||[]).push(x),m),{}));
 let sitioAnt='';
 /* primero se elige ciudad y luego foto: así una ciudad con muchas no se come el álbum */
 const delAlbum=()=>{const l=PORCIUDAD.map(g=>g.filter(x=>!usada('foto','w'+x[0])&&!cola.some(f=>f.id==='w'+x[0]))).filter(g=>g.length),nom=g=>donde(CIUDADES[g[0][1]]),ant=cola.length?cola[cola.length-1].q:sitioAnt,otras=l.filter(g=>nom(g)!==ant);
  if(!l.length)return null;const q=otras.length?otras:l,fa=q.filter(g=>FAMOSA.test(CIUDADES[g[0][1]][0])),x=uno(uno(fa.length&&Math.random()<.7?fa:q)),c=CIUDADES[x[1]];return{id:'w'+x[0],img:x[3].replace('~','https://thumb.wikimedia.org/wikipedia/commons/thumb/'),a:x[2],lat:c[3],lon:c[4],q:donde(c),c:x[4]}};
 /* la reserva antigua («calo-fotos») venía sin este filtro: se tira */
 try{localStorage.removeItem('calo-fotos')}catch(e){}
 let reserva=lee('calo-fotos-2',[]);reserva=Array.isArray(reserva)?reserva.filter(x=>x&&x.id&&x.img&&x.a&&x.c):[];
 let proxima=0; // como mucho una consulta por minuto; si Wikimedia pide calma, diez minutos
 async function reponer(){if(Date.now()<proxima||reserva.length>400)return;proxima=Date.now()+60000;
  try{const ya=new Set(reserva.map(x=>x.id));reserva.push(...(await nuevas()).filter(x=>!ya.has(x.id)&&!usada('foto',x.id)));pon('calo-fotos-2',reserva)}catch(e){proxima=Date.now()+600000}}
 const deReserva=()=>{reserva=reserva.filter(x=>!usada('foto',x.id));const l=reserva.filter(x=>!cola.some(y=>y.id===x.id)),ant=cola.length?cola[cola.length-1].q:sitioAnt,o=l.filter(x=>x.q!==ant);return l.length?uno(o.length?o:l):null};
 const cola=[];let ocupada=false;
 const precarga=f=>new Promise((ok,no)=>{const i=new Image(),t=setTimeout(()=>no(),12000);i.onload=()=>{clearTimeout(t);ok(f)};i.onerror=()=>{clearTimeout(t);no()};i.src=f.img});
 async function preparar(){if(ocupada)return;ocupada=true;let fallos=0;
  while(cola.length<3&&fallos<5){try{const f=(Math.random()<.7&&deReserva())||delAlbum()||deReserva();if(!f){fallos++;await reponer();continue}cola.push(await precarga(f))}catch(e){fallos++}}
  ocupada=false;reponer()}
 function foto(){let f=cola.shift();if(!f){const l=TG.map(x=>({...x,id:x.img,img:'img/'+x.img})).filter(x=>!usada('foto',x.id));f=l.length?uno(l):delAlbum()||{...uno(TG)};if(!/\//.test(f.img))f.img='img/'+f.img}sitioAnt=f.q;marca('foto',f.id||f.img);setTimeout(preparar,1500);return f}

 /* cuántas distintas hay de cada tipo, contadas de verdad */
 const cuantas=()=>Object.fromEntries(Object.entries({cerca:CERCA,amigo:AMIGOS,reto:RETOS,quien:QUIENES,bicho:BICHOS}).map(([k,l])=>{const s=new Set(),d={};for(const f of l){const a=s.size;for(let i=0;i<f.n;i++){const q=f.q(i);if(q)s.add(clave(q))}d[f.id]=s.size-a}return[k,{total:s.size,...d}]}));
 return{cerca,amigo,reto,quien,bicho,foto,preparar,cola,nuevas,vale,cuantas,ultima:k=>ultima[k],reserva:()=>reserva,generadores:CERCA.map(f=>[f.p,()=>f.q(R(f.n))]),vistas:()=>Object.fromEntries(Object.keys(vistas).map(k=>[k,vistas[k].length]))};
})();
