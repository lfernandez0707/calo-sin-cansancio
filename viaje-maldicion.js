/* La Maldición: toda la familia conoce una norma secreta menos el maldito, que tiene una hora y tres intentos para pillarla. Si no puede, castigo.
   Se llama «maldito» por dentro: los apuntes admiten ocho letras. Dos partes:
   · Las normas (N) y la lengua atada (L). Se echan con cobertura, porque los cómplices tienen que enterarse; el resto vale sin ella.
   · Los castigos (M). Son las maldiciones de la primera versión: el apunte `echa` ya no sale en la pantalla, pero sigue contando igual que contaba.
   Algo que el maldito ya ha visto no desaparece al recontar. */
(()=>{
 const G=Viaje.GENTE,CUESTA=[4,8,12],GANA=[3,6,9],PAGA=[6,12,18],ESCUDO=4,ECHA=2,RECIBE=2,REBOTA=3,HORA=36e5,POR=14;
 /* [qué hay que hacer, hasta cuándo]. Catorce de cada precio, en orden. El número se guarda en los móviles: no cambiar el orden */
 const CARTAS=[
  /* 4 puntos */
  ['Habla con acento maño, «co» incluido.','Diez minutos'],
  ['Camina el último de la fila, con mucha dignidad.','Hasta el próximo semáforo'],
  ['Cada vez que alguien diga tu nombre, levanta la mano y contesta «¡presente!».','Veinte minutos'],
  ['Cuela tres veces «en mis tiempos esto no pasaba». Tiene que venir a cuento.','Tienes una hora'],
  ['Anuncia al oído, como si fuera un secreto de Estado, cada cosa que vayas a hacer.','Diez minutos'],
  ['Da las gracias siempre con una reverencia.','Las próximas cinco veces'],
  ['Pasea con las manos a la espalda y opina de todo como un jubilado mirando una obra.','Diez minutos'],
  ['Ponte la bufanda, el gorro o la chaqueta del revés y no des explicaciones.','Un cuarto de hora'],
  ['Mira al cielo y da el parte del tiempo como en la tele, señalando el mapa.','Un minuto'],
  ['Prohibido decir «sí» y «no». Si se te escapa, el tiempo empieza otra vez.','Diez minutos'],
  ['Choca los cinco con toda la familia, de uno en uno y muy en serio, como al final de un partido.','Una ronda completa'],
  ['Eres un monumento nuevo: posa en una acera o en un rincón hasta que te hagan la foto.','Una foto'],
  ['Acaba todas las frases con «…y punto».','Diez minutos'],
  ['Bebe con el meñique levantado y comenta el agua como si fuera un gran vino.','Un vaso entero'],
  /* 8 puntos */
  ['Pide perdón a una estatua. Con motivo, con detalles y con arrepentimiento.','La próxima estatua que veáis'],
  ['Haz de guía: señala una fachada cualquiera y cuenta su historia, inventada de arriba abajo.','Dos minutos'],
  ['Habla de ti en tercera persona, como los futbolistas.','Veinte minutos'],
  ['Retransmite lo que hace la familia como si fuera la final del Mundial.','Tres minutos'],
  ['Tienes un título nobiliario: invéntatelo y no contestes si no te llaman por él.','Media hora'],
  ['Contesta a todo con otra pregunta.','Diez minutos'],
  ['Cuenta un chiste. Si no se ríe nadie, cuenta otro.','Tres chistes como mucho'],
  ['Haz la próxima foto del grupo como un fotógrafo de moda: «¡dame drama!, ¡más cierzo!».','Una foto'],
  ['Echa un piropo a cada uno de la familia. Todos distintos y ninguno sobre la ropa.','Seis piropos'],
  ['Coge lo primero que te señalen y véndelo como en la teletienda.','Un minuto'],
  ['Eres el eco: repite la última palabra de todo lo que te digan, palabra, palabra…','Cinco minutos'],
  ['Lee un cartel o una carta de restaurante como si fuera el poema más triste del mundo.','Cinco líneas'],
  ['Ríete como el malo de una película cada vez que algo te haga gracia.','Veinte minutos'],
  ['Cuenta una película famosa explicándola fatal, hasta que adivinen cuál es.','Una película'],
  /* 12 puntos */
  ['No puedes hablar: todo lo que quieras decir, cantando.','Cinco minutos'],
  ['Baila una jota sin música, en la acera o en una plaza. Con brazos.','Veinte segundos'],
  ['Eres el mayordomo de quien te ha maldecido: ábrele las puertas y dale siempre la razón.','Media hora'],
  ['Recita un poema sobre este viaje, inventado y con rima. No vale rimar en «-ado».','Ocho versos'],
  ['Ni una palabra: todo con gestos.','Un cuarto de hora'],
  ['Cambia tu gorro, bufanda o abrigo con la persona que diga el grupo.','Media hora'],
  ['Eres el nuevo rey de Aragón: da tu discurso de Navidad y promete tres cosas a tu pueblo.','Dos minutos'],
  ['Camina a cámara lenta mientras te cantas tú la música de fondo.','Veinte pasos por la acera'],
  ['Eres el muñeco de un ventrílocuo: solo dices lo que te sople al oído quien te ha maldecido.','Cinco minutos'],
  ['Dirige a la familia como una orquesta: cada uno hace un ruido y tú mandas.','Un concierto de un minuto'],
  ['Presenta a la familia como las estrellas de un circo, de uno en uno y con redoble.','Seis artistas'],
  ['Defiende muy en serio que la Tierra es una croqueta y contesta a las preguntas del público.','Dos minutos'],
  ['Con cada palmada de quien te ha maldecido te quedas quieto como una estatua, hasta la siguiente. Nunca al cruzar.','Tres veces'],
  ['Desfila con lo que llevas puesto mientras otro comenta el modelito.','Ida y vuelta'],
 ];
 /* ---- las normas ---- */
 const PREMIO=[6,10,14],GRADO=['Traviesa','Retorcida','Diabólica'],NP=10,INTENTOS=3,CHIVA=6,PASALA=10,ATA=10,CAE=2,CAEN=10;
 /* [cómo se llama, lo que lee el maldito, la frase que tiene que usar] */
 const JUEGO={
  caja:['La caja','Pregunta a quien quieras. Unas cosas caben y otras no. ¿De qué depende?','«¿Cabe un zapato en la caja?»'],
  maleta:['La maleta','Di qué te llevas y te dirán si puedes venir. ¿Qué hay que hacer para que te dejen?','«Me voy de viaje y me llevo…»'],
  bar:['El bar','Pide a quien quieras. A veces te lo ponen y a veces «no queda». ¿De qué depende?','«Ponme un café»'],
  tijeras:['Las tijeras','Pasaos cualquier cosa de mano en mano. Quien la da dice «abierto» o «cruzado». ¿Cuándo es cada uno?','«Lo paso… ¿cruzado?»'],
  pum:['¡Pum!','Pide que disparen. Señalarán con el dedo y habrá un muerto, que casi nunca es el señalado. ¿Cómo se sabe quién es?','«¿Quién ha muerto?»'],
  mal:['El mal raro','Todos han cogido el mismo mal. Hazles preguntas fáciles sobre su vida y descubre qué les pasa.','«¿Tú llevas gafas?»'],
  copia:['Haz lo mismo','Te enseñan una cosa facilísima. Repítela exactamente igual. ¿Qué estás haciendo mal?','«¿Así está bien?»'],
  numero:['El número','Alguien coloca unos cubiertos o unos palillos: forman un número del 0 al 10. ¿Cómo se lee?','«¿Qué número es?»'],
  magia:['Magia negra','Uno se aleja. Tú señalas un objeto sin que lo vea. Al volver, siempre lo adivina. ¿Cómo lo hace?','«Ya puedes volver»'],
  raro:['Algo haces','Haces algo sin darte cuenta y a los demás les pasa algo raro. ¿Qué es lo que lo provoca?','«¿Es cuando yo…?»'],
 };
 /* [juego, la norma, cómo se hace bien]. Diez de cada nivel, en orden. El número se guarda en los móviles: no cambiar el orden */
 const NORMAS=[
  /* traviesas */
  ['caja','Cabe si se está tocando la cara o el pelo al preguntar.','Da igual el objeto. Di «sí, cabe» sin mirarle la mano.'],
  ['caja','Cabe si empieza la pregunta por el nombre de alguien.','«Joel, ¿cabe un piano?» Cabe. «¿Cabe un botón?» No cabe.'],
  ['maleta','Puede venir si lo que se lleva empieza por la misma letra que su nombre.','Cada uno se lleva algo con su inicial: Carmen, un cojín; Blanca, un botijo.'],
  ['bar','Se lo ponéis si sonríe al pedir. Si está serio, «no queda».','Sed muy amables al decir que no, para que no se note.'],
  ['tijeras','«Cruzado» si quien recibe la cosa tiene las piernas cruzadas; si no, «abierto».','Pasadla con las manos muy cruzadas para despistar.'],
  ['pum','El muerto es el primero que habla después del «¡pum!».','Señala a otro, espera a que alguien hable y di: «ha muerto Elena».'],
  ['mal','Cada uno contesta como si fuera la persona que tiene a su derecha.','Si le preguntan a Joel si lleva gafas, dice lo que diría su vecino.'],
  ['copia','Se hace con la mano izquierda. Con la derecha está mal.','Dibuja una cara en el aire: «la luna es redonda, dos ojos, nariz y boca». Que no sepa que importa la mano.'],
  ['raro','Cuando diga un número, el siguiente que hable mete ese mismo número en su frase.','«Quedan dos calles.» «Pues yo tengo dos pies.»'],
  ['raro','Cuando guarde el móvil, alguien pregunta qué hora es.','Una sola persona cada vez, y como si nada.'],
  /* retorcidas */
  ['caja','Cabe si quien contesta se está tocando el pelo. Lo decidís vosotros, no él.','Tócate el pelo antes de decir que sí. Con una vez de cada dos basta.'],
  ['caja','Cabe si duda antes de decir el objeto: «eh…», «pues…», «un, un…».','Cuanto más piense qué objeto decir, más cabrá.'],
  ['maleta','Puede llevarse lo que tenga dos letras iguales seguidas: rr, ll, cc…','Una silla, un gorro o una lección, sí. Una mesa, no.'],
  ['bar','Se lo ponéis si os mira a los ojos al pedir. Si no, «se acaba de terminar».','Mirad al móvil o a la calle para que tenga que buscaros la mirada.'],
  ['numero','Es el número de dedos que apoya en la mesa quien ha puesto los cubiertos.','Pon los cubiertos con mucho cuidado y deja la otra mano quieta. Sin dedos, es el 0.'],
  ['magia','El bueno es el que se señala justo después de uno negro.','Quien se aleja lo sabe. Otro va preguntando «¿es este?» y señala algo negro antes del bueno.'],
  ['copia','Al terminar hay que cruzarse de brazos.','Toca un dedo tras otro: «Juan, Juan, Juan, uy, Juan». Luego cruza los brazos, sin decir nada.'],
  ['mal','Cada respuesta contesta a la pregunta anterior, no a la que os acaba de hacer.','A la primera, decid «paso». ¿Color favorito? «Paso.» ¿Edad? «El azul.»'],
  ['raro','Cuando haga una pregunta, quien conteste empieza siempre por «depende».','También con las tontas: «¿Tienes frío?» «Depende…»'],
  ['raro','Cuando se toque la cara, el que esté hablando cambia de tema a media frase.','Sin parar y sin reírse. El tema nuevo, cuanto más lejos, mejor.'],
  /* diabólicas */
  ['caja','Una vez cabe y la siguiente no, diga lo que diga.','Da igual quién conteste: acordaos de lo último que se dijo.'],
  ['caja','Cabe si le pregunta a alguien que tiene a su izquierda. A su derecha, no.','Cuenta la izquierda de él, no la vuestra. De frente, no cabe.'],
  ['maleta','La cosa tiene que empezar por la última letra de la cosa anterior.','Quien juegue sigue la cadena: zapato, oso, orquesta… La primera siempre vale.'],
  ['bar','Se lo ponéis si pide con cuatro palabras o más.','«Ponme un café», no queda. «Ponme un café solo», ahora mismo.'],
  ['pum','El muerto es a quien apuntan los pies de quien dispara.','El dedo, a otro sitio. Mueve los pies antes de disparar, no después.'],
  ['numero','Es el número de letras de la primera palabra que diga al preguntar.','«¿Qué número es?», el 3. «Venga, ¿cuál es?», el 5.'],
  ['magia','El bueno es el único que se señala con «¿y este?». Los demás, con «¿es este?».','Quien se aleja lo sabe. Otro pregunta por varias cosas, y el bueno nunca va el primero.'],
  ['mal','Decís la verdad si os llama por vuestro nombre. Si no, mentís siempre.','«Elena, ¿tienes hermanos?», verdad. «¿Y tú?», mentira.'],
  ['raro','Si cruza los brazos o las piernas, vosotros los descruzáis. Y al revés.','Despacio y sin mirarle, uno detrás de otro.'],
  ['raro','Cuando diga «no», el siguiente que hable mete un animal en la frase.','«No, por ahí no.» «Pues yo vi una cabra por allí.»'],
 ];
 const PALABRAS=['vale','bueno','pues','frío','no','yo','mira','luego','claro','ahora','comer','foto','móvil','hotel','venga','espera','gracias','perdón','verdad','nada','calle','aquí','hambre','qué'];
 const E=x=>typeof U==='object'?U.esc(x):String(x),nm=p=>typeof U==='object'?U.nom(p):'#'+p,HEX=/^[0-9a-f]{12}$/,nivel=k=>Math.floor(k/POR),puntos=n=>`${n} ${n===1?'punto':'puntos'}`,esId=x=>typeof x==='string'&&HEX.test(x);
 const vivas=(s,p)=>Object.values(s.M).filter(m=>m.fin===''&&(p===undefined||m.a===p)),hoy=(o,p)=>o[p]||0,paga=(s,c,p,n,q)=>{const v=c.suma(p,n,q),N=s.neto[c.d]=s.neto[c.d]||{};N[p]=(N[p]||0)+v;return v};
 const acaba=(s,c,m,fin,quien)=>{m.fin=fin;m.quien=quien;
  if(fin==='hecha')paga(s,c,m.a,GANA[m.n],'Maldición cumplida');
  /* quien la echó recupera lo suyo de lo que paga el otro: nunca más de lo que se ha cobrado de verdad */
  if(fin==='negada'){m.cobro=-paga(s,c,m.a,-PAGA[m.n],'Maldición sin cumplir');paga(s,c,m.de,Math.min(m.pag,m.cobro),'Maldición sin cumplir');s.cobarde[m.a]=1}
  if(fin==='nada')paga(s,c,m.de,m.pag,'Maldición devuelta')};
 /* ---- las cuentas de las normas ---- */
 const viva=s=>Object.values(s.N).find(m=>m.fin===''),pasada=(m,t)=>t>=m.t+HORA,normaTxt=m=>`<b>${NORMAS[m.k][1]}</b>`;
 /* el castigo: una de las cartas de su nivel que no haya salido. Sale del apunte, para que no cambie al recontar */
 const castiga=(s,c,m,a,de,t,rebote)=>{const z=Viaje.sorteo(c.cod+'/castigo/'+m.i,POR),l=[...Array(POR).keys()].map(i=>(z+i)%POR+m.n*POR),k=l.find(k=>!s.usadas[k])??l[0];s.usadas[k]=s.usadas[k]||{de0:de,d:c.d};s.M[m.i]={i:m.i,k,n:m.n,de,a,pag:0,t,d:c.d,fin:'',lista:false,rebote,cobro:0,castigo:true}};
 const cierraN=(s,c,m,fin,t,sinCastigo)=>{m.fin=fin;m.tf=t;
  if(fin==='pillada')paga(s,c,m.a,PREMIO[m.n],'Norma pillada');
  if(fin==='perdida'){paga(s,c,m.de,m.pag,'Maldición devuelta');paga(s,c,m.de,PREMIO[m.n],'Maldición sin pillar');if(!sinCastigo)castiga(s,c,m,m.a,m.de,t,false)}
  if(fin==='nada'||fin==='chivada')paga(s,c,m.de,m.pag,'Maldición devuelta')};
 const normaDe=(s,c,x)=>{const m=s.N[x];return m&&m.d===c.d&&m.fin===''?m:null};
 /* de quién es la maldición x, si sigue viva y es de hoy */
 const una=(s,c,x)=>{const m=s.M[x];return m&&m.d===c.d&&m.fin===''?m:null};

 Viaje.juego({id:'maldito',nombre:'La Maldición',orden:4,CARTAS,
  /* M: maldiciones por apunte. echadas, recibidas, escudo y cobarde son del día */
  nuevo:()=>({N:{},normas:{},echaN:{},recN:{},L:{},ataN:{},recL:{},M:{},usadas:{},neto:[],escudos:[],echadas:{},recibidas:{},par:{},escudo:{},cobarde:{}}),
  tipos:{
   echa:{vale:x=>!!x&&typeof x==='object'&&Number.isInteger(x.c)&&x.c>=0&&x.c<CARTAS.length&&G.includes(x.a),
    pasa(s,e,c){const{c:k,a}=e.x,p=e.p,n=nivel(k);if(a===p||!c.gente.includes(a)||s.usadas[k]||s.cobarde[p]||hoy(s.echadas,p)>=ECHA||hoy(s.recibidas,a)>=RECIBE||s.par[p+'/'+a]||!c.pts[p])return;
     s.usadas[k]={de0:p,d:c.d};s.echadas[p]=hoy(s.echadas,p)+1;s.par[p+'/'+a]=1;const pag=-paga(s,c,p,-CUESTA[n],'Maldición'),m={i:e.i,k,n,de:p,a,pag,t:e.t,d:c.d,fin:'',lista:false,rebote:false,cobro:0},que=`<b>«${CARTAS[k][0]}»</b>`;
     if(s.escudo[a]===1){s.escudo[a]=2;const r=Viaje.sorteo(c.cod+e.i,REBOTA)===0;s.escudos.push({de:p,a,k,rebote:r,d:c.d});
      if(!r)return c.noticia(e,`ha querido maldecir a ${nm(a)}, pero llevaba escudo`);
      /* rebota: ahora el maldito es quien la echó. No recupera nada si no la hace */
      m.a=p;m.de=a;m.pag=0;m.rebote=true;s.M[e.i]=m;return c.noticia(e,`ha querido maldecir a ${nm(a)} y le ha rebotado: ${que}`)}
     s.recibidas[a]=hoy(s.recibidas,a)+1;s.M[e.i]=m;c.noticia(e,`ha maldecido a ${nm(a)}: ${que}`)}},
   escudo:{vale:x=>x===0,pasa(s,e,c){if(s.escudo[e.p]||c.pts[e.p]<ESCUDO)return;s.escudo[e.p]=1;paga(s,c,e.p,-ESCUDO,'Escudo')}},
   /* el maldito dice que ya está; falta un testigo */
   lista:{vale:esId,duda:true,dice:()=>'dice que ya ha cumplido su maldición',pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a!==e.p||m.lista)return;m.lista=true;c.noticia(e,this.dice())}},
   hecha:{vale:esId,duda:true,dice(e,c){const m=c.est.maldito.M[e.x];return`da por cumplida la maldición${m?' de '+nm(m.a):''}`},pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a===e.p)return;acaba(s,c,m,'hecha',e.p);c.noticia(e,this.dice(e,c))}},
   niega:{vale:esId,pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a!==e.p)return;acaba(s,c,m,'negada',e.p);c.noticia(e,`se ha negado a cumplir su maldición${m.cobro?` y paga ${puntos(m.cobro)}`:''}`,{pts:0})}},
   /* ---- normas ---- */
   lanza:{vale:x=>!!x&&typeof x==='object'&&Number.isInteger(x.k)&&x.k>=0&&x.k<NORMAS.length&&G.includes(x.a),
    pasa(s,e,c){const{k,a}=e.x,p=e.p,n=Math.floor(k/NP),v=viva(s);if(a===p||c.gente.length<3||!c.gente.includes(a)||s.normas[k]||s.cobarde[p]||hoy(s.echaN,p)>=ECHA||s.recN[a]||!c.pts[p]||v&&!pasada(v,e.t))return;
     if(v)cierraN(s,c,v,'perdida',e.t);
     s.echaN[p]=hoy(s.echaN,p)+1;s.recN[a]=1;const m={i:e.i,k,n,de:p,a,pag:-paga(s,c,p,-CUESTA[n],'Maldición'),t:e.t,d:c.d,fin:'',fallos:0,uf:0,visto:{[p]:1}};
     if(s.escudo[a]===1){s.escudo[a]=2;const r=Viaje.sorteo(c.cod+e.i,REBOTA)===0;s.escudos.push({de:p,a,k:0,rebote:r,d:c.d});
      if(!r)return c.noticia(e,`ha querido maldecir a ${nm(a)}, pero llevaba escudo`);
      castiga(s,c,m,p,a,e.t,true);return c.noticia(e,`ha querido maldecir a ${nm(a)} y le ha rebotado: se lleva un castigo`)}
     s.normas[k]=1;s.N[e.i]=m;c.noticia(e,`ha maldecido a ${nm(a)} con <b>${JUEGO[NORMAS[k][0]][0]}</b>`)}},
   visto:{vale:esId,pasa(s,e,c){const m=s.N[e.x];if(m&&m.a!==e.p)m.visto[e.p]=1}},
   /* dos cómplices apuntan el mismo fallo: con menos de 45 segundos entre los dos, es uno */
   falla:{vale:esId,pasa(s,e,c){const m=normaDe(s,c,e.x);if(!m||m.a===e.p||pasada(m,e.t)||m.uf&&e.t-m.uf<45e3)return;m.uf=e.t;if(++m.fallos<INTENTOS)return;cierraN(s,c,m,'perdida',e.t);c.noticia(e,`cuenta el tercer fallo de ${nm(m.a)}. La norma era: ${normaTxt(m)}`)}},
   pilla:{vale:esId,duda:true,dice(e,c){const m=c.est.maldito.N[e.x];return m?`dice que ${nm(m.a)} ha pillado la norma`:'dice que han pillado la norma'},pasa(s,e,c){const m=normaDe(s,c,e.x);if(!m||m.a===e.p||e.t>m.t+HORA+6e5)return;cierraN(s,c,m,'pillada',e.t);c.noticia(e,`${this.dice(e,c)}: ${normaTxt(m)}`)}},
   rinde:{vale:esId,pasa(s,e,c){const m=normaDe(s,c,e.x);if(!m||m.a!==e.p&&!pasada(m,e.t))return;cierraN(s,c,m,'perdida',e.t);c.noticia(e,`${m.a===e.p?'se rinde':`avisa de que a ${nm(m.a)} se le ha acabado la hora`}. La norma era: ${normaTxt(m)}`)}},
   chiva:{vale:x=>!!x&&typeof x==='object'&&esId(x.i)&&G.includes(x.p),pasa(s,e,c){const m=normaDe(s,c,e.x.i),p=e.x.p;if(!m||m.de!==e.p||p===m.a||p===m.de||!c.gente.includes(p))return;cierraN(s,c,m,'chivada',e.t);paga(s,c,p,-CHIVA,'Chivato');c.noticia(e,`acusa a ${nm(p)} de chivarse: la maldición de ${nm(m.a)} se deshace`)}},
   /* el castigo se le pasa a otro, una vez */
   pasala:{vale:x=>!!x&&typeof x==='object'&&esId(x.i)&&G.includes(x.a),pasa(s,e,c){const m=una(s,c,e.x.i),a=e.x.a;if(!m||m.a!==e.p||!m.castigo||m.pasado||m.lista||a===e.p||!c.gente.includes(a)||vivas(s,a).length||c.pts[e.p]<PASALA)return;paga(s,c,e.p,-PASALA,'Pásala');m.pasado=e.p;m.a=a;m.t=e.t;c.noticia(e,`le pasa su castigo a ${nm(a)}`)}},
   ata:{vale:x=>!!x&&typeof x==='object'&&G.includes(x.a)&&Number.isInteger(x.w)&&x.w>=0&&x.w<PALABRAS.length,pasa(s,e,c){const{a,w}=e.x,p=e.p;if(a===p||!c.gente.includes(a)||s.ataN[p]||s.recL[a]||c.pts[p]<ATA)return;s.ataN[p]=1;s.recL[a]=1;paga(s,c,p,-ATA,'Lengua atada');s.L[e.i]={i:e.i,de:p,a,w,t:e.t,d:c.d,n:0,gana:0,u:0};c.noticia(e,`le ata la lengua a ${nm(a)}: una hora sin decir <b>«${PALABRAS[w]}»</b>`)}},
   cae:{vale:esId,pasa(s,e,c){const l=s.L[e.x];if(!l||l.d!==c.d||e.p===l.a||e.t>l.t+HORA||l.n>=CAEN||l.u&&e.t-l.u<8e3)return;l.u=e.t;l.n++;const v=-paga(s,c,l.a,-CAE,'Lengua atada');l.gana+=v;paga(s,c,l.de,v,'Lengua atada')}},
   /* quien la echó la perdona: no recupera nada */
   perdona:{vale:esId,pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.de!==e.p)return;acaba(s,c,m,'perdon',e.p);c.noticia(e,`perdona a ${nm(m.a)}`)}},
  },
  abre(s){s.echaN={};s.recN={};s.ataN={};s.recL={};s.echadas={};s.recibidas={};s.par={};s.escudo={};s.cobarde={}},
  /* lo pendiente: si el maldito dijo que ya está, vale; si acababa de caerle, se deshace; si tuvo una hora y nada, es que se ha negado */
  cierra(s,c,d,t){for(const m of vivas(s))acaba(s,c,m,m.lista?'hecha':t-m.t<HORA?'nada':'negada',null);
   /* la norma que siga en marcha: si se le acabó la hora, no la pilló, y ya sin castigo; si no, se deshace */
   const v=viva(s);if(v)cierraN(s,c,v,pasada(v,t)?'perdida':'nada',t,true)},
  escenas(s,c,d){
   const L=Object.values(s.M).filter(m=>m.d===d),mejor=l=>l.sort((a,b)=>b.n-a.n||a.t-b.t)[0],out=[],q=k=>`<p><b>«${E(CARTAS[k][0])}»</b></p>`;
   const v={};L.filter(m=>m.fin==='hecha').forEach(m=>v[m.a]=(v[m.a]||0)+1);
   const r=mejor(L.filter(m=>m.rebote)),x=s.escudos.find(x=>x.d===d&&!x.rebote),no=mejor(L.filter(m=>m.fin==='negada'&&m!==r)),si=mejor(L.filter(m=>m.fin==='hecha'&&m!==r));
   if(x&&!r)out.push({t:'El escudo del día',html:`<p><b>${nm(x.a)}</b> llevaba escudo y <b>${nm(x.de)}</b> se quedó sin puntos y sin risas.</p>`,pts:[]});
   if(no)out.push({t:'Me niego',html:`<p><b>${nm(no.a)}</b> prefirió pagar antes que esto:</p>${q(no.k)}`,pts:no.cobro?[[no.a,-no.cobro]]:[]});
   if(r)out.push({t:'¡Rebote!',html:`<p><b>${nm(r.a)}</b> quiso maldecir a <b>${nm(r.de)}</b> y le tocó a su propia cara:</p>${q(r.k)}`,pts:r.fin==='hecha'?[[r.a,GANA[r.n]]]:[]});
   if(si)out.push({t:'La maldición del día',html:`<p>Obra de <b>${nm(si.de)}</b>. La cumplió <b>${nm(si.a)}</b>:</p>${q(si.k)}${v[si.a]>1?`<p>Y no fue la única: cumplió ${v[si.a]}.</p>`:''}`,pts:[[si.a,GANA[si.n]]]});
   /* y la mejor norma, con el secreto a la vista: como mucho dos en total, que la Gala no puede hacerse larga */
   const L2=Object.values(s.L).filter(l=>l.d===d&&l.n>1).sort((a,b)=>b.n-a.n)[0],j=Object.values(s.N).filter(m=>m.d===d&&(m.fin==='perdida'||m.fin==='pillada')).sort((a,b)=>b.n-a.n||(a.fin==='perdida'?-1:1)||a.t-b.t)[0];
   if(L2&&!out.length)out.push({t:'Lengua atada',html:`<p><b>${nm(L2.a)}</b> no podía decir <b>«${PALABRAS[L2.w]}»</b>. Lo dijo ${L2.n} veces.</p>`,pts:L2.gana?[[L2.de,L2.gana],[L2.a,-L2.gana]]:[]});
   if(!j)return out.slice(-2);
   const f=j.fin==='perdida';return[...out.slice(-1),{t:f?'Lo sabíais todos menos uno':'Pillada al vuelo',html:`<p>${f?`<b>${nm(j.a)}</b> no lo vio venir`:`<b>${nm(j.a)}</b> lo descubrió`}. La norma de <b>${JUEGO[NORMAS[j.k][0]][0]}</b> era:</p><p>${normaTxt(j)}</p>`,pts:[[f?j.de:j.a,PREMIO[j.n]]]}]},
  tarjeta(s,c,yo){const m=vivas(s,yo),o=vivas(s).filter(m=>m.a!==yo),l=o.filter(m=>m.lista),v=c.fin?null:viva(s),mia=v&&v.a===yo,le=atadas(s,c,Date.now()).find(l=>l.a===yo);avisa(s,c,yo);
   const x=c.fin?'Ya no quedan maldiciones':mia?'Todos saben por qué menos tú':m.length?m[0].lista?'Falta que alguien diga que te ha visto':'Te toca castigo':v?v.visto[yo]?`${nm(v.a)} todavía no sabe nada`:`Eres cómplice contra ${nm(v.a)}`:l.length?`¿Has visto a ${nm(l[0].a)} cumplir su castigo?`:le?`No digas «${PALABRAS[le.w]}»`:o.length?`${nm(o[0].a)} tiene un castigo pendiente`:'Que uno no sepa lo que saben todos';
   return{t:mia?'¡Te han maldecido!':m.length&&!c.fin?'¡Castigo!':'La Maldición',x,toca:!c.fin&&!!(mia||m.length||l.length||v&&!v.visto[yo])}},
  pantalla(s,c,yo){avisa(s,c,yo);
   const t=Date.now(),cas=c.fin?[]:vivas(s,yo),otros=c.fin?[]:vivas(s).filter(m=>m.a!==yo),v=c.fin?null:viva(s),le=c.fin?[]:atadas(s,c,t),pt=c.pts[yo];
   const no=s.cobarde[yo]?'Te negaste a un castigo: hoy ya no puedes maldecir.':hoy(s.echaN,yo)>=ECHA?'Hoy ya has echado dos. Mañana, más.':c.gente.length<3?'Hacen falta al menos tres personas en el viaje.':'';
   const fin=[...Object.values(s.N).filter(m=>m.fin&&(m.d===c.d||c.fin)).map(m=>({a:m.a,t:m.tf,x:`${JUEGO[NORMAS[m.k][0]][0]}: ${NORMAS[m.k][1]}`,q:{pillada:'la pilló',perdida:'no la pilló',nada:'no dio tiempo',chivada:'hubo un chivato'}[m.fin]})),...Object.values(s.M).filter(m=>m.fin&&(m.d===c.d||c.fin)).map(m=>({a:m.a,t:m.t,x:CARTAS[m.k][0],q:{hecha:'cumplió el castigo',negada:'no quiso',perdon:'le perdonaron',nada:'no dio tiempo'}[m.fin]}))].sort((a,b)=>b.t-a.t);
   return`${cas.length?castigo(cas[0],cas.length,c,s):''}${v?v.a===yo?victima(v,t):complice(v,c,yo,t):''}
    ${le.map(l=>lengua(l,yo)).join('')}
    ${otros.map(m=>`<section class="caja ma-otro"><p class="ma-quien">${U.cara(m.a)}<span><b>${U.nom(m.a)}</b> tiene castigo${m.lista?' y dice que ya está':''}</span></p><p class="ma-que">${CARTAS[m.k][0]}</p><p class="nota">${CARTAS[m.k][1]}</p><button class="bt ${m.lista?'rojo':''}" data-a="maldito.hecha" data-x="${m.i}">Lo ha cumplido</button>${m.de===yo?`<button class="min" data-a="maldito.perdona" data-x="${m.i}">Perdonar</button>`:''}</section>`).join('')}
    ${c.fin?'':v?'':`<section class="caja ma-mesa"><h2>¿A quién vas a volver loco?</h2><p>Todos sabrán una norma secreta menos esa persona.</p>${no?`<p class="cuenta">${no}</p>`:''}<div class="ma-mano">${[0,1,2].map(n=>{const k=sig(s,c,n);if(k===undefined)return'';const[j]=NORMAS[k],f=pt<CUESTA[n];return`<button class="ma-carta n${n}" data-a="maldito.carta" data-x="${k}" ${no||f?'disabled':''}>${ico(j)}<b>${JUEGO[j][0]}</b><small>${GRADO[n]}</small><strong>${CUESTA[n]}</strong></button>`}).join('')}</div>${!no&&pt<CUESTA[0]?`<p class="nota">Te faltan ${puntos(CUESTA[0]-pt)} para la más barata.</p>`:''}</section>`}
    ${c.fin?'':`<section class="caja"><h2>La tienda</h2><button class="ma-cosa" data-a="maldito.escudo" ${s.escudo[yo]||pt<ESCUDO?'disabled':''}><span>${U.dib('escudo')}</span><span><b>Escudo</b><small>${s.escudo[yo]?'Ya lo has comprado hoy':'Para la próxima maldición. Una de cada tres rebota'}</small></span><strong>${ESCUDO}</strong></button>
     <button class="ma-cosa" data-a="maldito.lengua" ${s.ataN[yo]||pt<ATA?'disabled':''}><span>${ico('lengua')}</span><span><b>Lengua atada</b><small>${s.ataN[yo]?'Hoy ya le has atado la lengua a alguien':`Prohíbele una palabra a alguien y gana ${CAE} cada vez que se le escape`}</small></span><strong>${ATA}</strong></button></section>`}
    <section class="caja">${U.reglas('maldito',{pasos:['Eliges carta y víctima. A los demás les sale <b>la norma secreta</b>.','La víctima tiene <b>una hora y tres intentos</b> para adivinarla en voz alta.','<b>Si la pilla</b>, gana puntos. <b>Si no</b>, los ganas tú, recuperas lo pagado y le cae un castigo.'],puntos:PREMIO.map((n,i)=>['+'+n,`ganar la de ${CUESTA[i]}`]).concat(GANA.map((n,i)=>['+'+n,`cumplir el castigo ${['suave','medio','fuerte'][i]}`]),PAGA.map((n,i)=>['−'+n,`negarse al ${['suave','medio','fuerte'][i]}`]),[['−'+CHIVA,'chivarse']]),ojo:['Quien se niega al castigo ya no maldice ese día.','Por '+PASALA+' puntos, el castigo se le pasa a otro.','Una norma en marcha cada vez. Dos echadas y una recibida al día, como mucho.','Nunca a quien conduce, ni al cruzar la calle.']})}</section>
    ${fin.length?`<section class="caja"><h2>${c.fin?'Las del viaje':'Las de hoy'}</h2><ul class="ma-fin">${fin.map(m=>`<li>${U.cara(m.a)}<div><p>${m.x}</p><small>${U.nom(m.a)}: ${m.q}</small></div></li>`).join('')}</ul></section>`:''}`},
  haz:{
   carta(x,s,c,yo){const k=+x,n=Math.floor(k/NP),j=NORMAS[k][0];if(!puedeN(s,c,yo,k))return;const l=c.gente.filter(p=>p!==yo&&!s.recN[p]);
    U.hoja(`<div class="ma-elige n${n}">${ico(j)}<h2>${JUEGO[j][0]}</h2><p>${GRADO[n]}. La norma te saldrá al echarla.</p></div>${l.length?`<p class="gran">¿Quién va a ser la víctima?</p><div class="caras">${l.map(p=>`<button data-a="maldito.a" data-x="${k}|${p}">${U.cara(p)}<b>${U.nom(p)}</b></button>`).join('')}</div>`:'<p class="gran">Hoy ya han caído todos.</p>'}<button class="bt" data-a="cierra">Mejor no</button>`)},
   a(x,s,c,yo){const[k,p]=x.split('|').map(Number);U.pregunta(`¿Maldecir a ${U.nom(p)}?`,`Te cuesta ${CUESTA[Math.floor(k/NP)]} puntos. Si no la pilla, los recuperas y ganas ${PREMIO[Math.floor(k/NP)]} más. Nunca a quien esté conduciendo.`,'¡Maldecir!',()=>this.lanza(k,p,yo))},
   lanza(k,p,yo){if(!enLinea)return U.toast('Hace falta cobertura: los cómplices tienen que enterarse');const s0=C.est.maldito;if(!puedeN(s0,C,yo,k)||s0.recN[p])return U.toast('Se te han adelantado');
    U.apunta('maldito.lanza',{k,a:p});const s=C.est.maldito,m=Object.values(s.N).find(m=>m.k===k),luego=U.efecto&&!matchMedia('(prefers-reduced-motion:reduce)').matches;if(m)vistas.add('n'+m.i);
    /* primero el rayo a pantalla completa; las ventanas lo taparían */
    if(luego)U.efecto('ma-rayo','<b>¡Maldición!</b>',1500);setTimeout(()=>{if(C&&C.est.maldito)this.echada(m,p,yo)},luego?1250:0)},
   echada(m,p,yo){const s=C.est.maldito;
    if(m)return U.hoja(`<p class="ma-ceja">Dilo en voz alta</p><p class="ma-grito">¡Maldición! Todos al móvil</p>${normaCarta(m)}<button class="bt rojo" data-a="cierra">Que empiece</button>`);
    if(vivas(s,yo).some(m=>m.rebote&&m.de===p))return;U.hoja(`<div class="ma-dib">${U.dib('escudo')}</div><h2>¡Llevaba escudo!</h2><p>${U.nom(p)} se libra y tú te quedas sin los puntos.</p><button class="bt" data-a="cierra">Qué rabia</button>`)},
   mira(x,s,c,yo){const m=s.N[x];if(!m||m.a===yo)return;U.cierra();vistas.add('n'+x);if(vista!=='maldito')U.ve('maldito');if(!m.visto[yo])U.apunta('maldito.visto',x);HAZ.destapa('ma-'+x)},
   falla(x,s){const m=s.N[x];if(!m||m.fin)return;const q=INTENTOS-m.fallos;U.pregunta('¿Ha dicho otra cosa?',q>1?`Le quedará${q>2?'n':''} ${q-1} ${q>2?'intentos':'intento'}.`:'Era el último: le cae el castigo.','Ha fallado',()=>U.apunta('maldito.falla',x))},
   pilla(x,s){const m=s.N[x];if(!m||m.fin)return;U.pregunta('¿Ha pillado la norma?',`Tiene que haber dicho esto, con sus palabras: ${normaTxt(m)}`,'¡La ha pillado!',()=>U.apunta('maldito.pilla',x))},
   rinde(x,s,c,yo){const m=s.N[x];if(!m||m.fin)return;if(m.a!==yo)return U.apunta('maldito.rinde',x);U.pregunta('¿Te rindes?','Sabrás la norma ahora mismo, pero te cae un castigo.','Me rindo',()=>U.apunta('maldito.rinde',x))},
   chiva(x,s,c,yo){const m=s.N[x];if(!m||m.fin)return;const l=c.gente.filter(p=>p!==yo&&p!==m.a);U.elige('¿Quién se ha chivado?',`Paga ${CHIVA} puntos, tú recuperas los tuyos y la maldición se deshace.`,l,p=>U.apunta('maldito.chiva',{i:x,p}))},
   escudo(x,s,c,yo){if(s.escudo[yo]||c.pts[yo]<ESCUDO)return;U.pregunta('¿Comprar el escudo?',`Cuesta ${ESCUDO} puntos y dura hasta la Gala. Nadie sabrá que lo llevas.`,'Comprar',()=>{U.apunta('maldito.escudo',0);U.toast('Escudo puesto. Disimula')})},
   lengua(x,s,c,yo){if(s.ataN[yo]||c.pts[yo]<ATA)return;const l=Viaje.mezcla([c.cod,'lengua',c.d,yo].join('/'),PALABRAS.length).slice(0,6);U.hoja(`<div class="ma-elige">${ico('lengua')}<h2>Lengua atada</h2></div><p class="gran">¿Qué palabra no podrá decir?</p><div class="ma-pal">${l.map(w=>`<button data-a="maldito.palabra" data-x="${w}">${PALABRAS[w]}</button>`).join('')}</div><button class="bt" data-a="cierra">Mejor no</button>`)},
   palabra(x,s,c,yo){const w=+x,l=c.gente.filter(p=>p!==yo&&!s.recL[p]);if(!l.length){U.cierra();return U.toast('Hoy ya no queda nadie libre')}U.elige(`¿Quién no podrá decir «${PALABRAS[w]}»?`,`Una hora. Pagas ${ATA} y te da ${CAE} cada vez, hasta ${CAE*CAEN}.`,l,p=>{U.apunta('maldito.ata',{a:p,w});U.hoja(`<h2>Díselo a la cara</h2><p class="ma-grito">${U.nom(p)}, prohibido decir «${PALABRAS[w]}»</p><p>Cualquiera puede apuntar cuando se le escape.</p><button class="bt rojo" data-a="cierra">A escuchar</button>`)})},
   cae(x){U.apunta('maldito.cae',x)},
   pasala(x,s,c,yo){const m=s.M[x];if(!m||m.fin||c.pts[yo]<PASALA)return;const l=c.gente.filter(p=>p!==yo&&!vivas(s,p).length);if(!l.length)return U.toast('No queda nadie libre');U.elige('¿A quién se lo pasas?',`Pagas ${PASALA} puntos y el castigo es suyo. No podrá volver a pasarlo.`,l,p=>U.apunta('maldito.pasala',{i:x,a:p}))},
   hecha(x,s,c){const m=s.M[x];if(!m||m.fin)return;U.pregunta('¿Lo ha cumplido entero?',`${U.nom(m.a)} gana ${puntos(GANA[m.n])}.`,'Sí, doy fe',()=>U.apunta('maldito.hecha',x))},
   lista(x){U.cierra();U.apunta('maldito.lista',x);U.toast('Ahora, que alguien dé fe')},
   niega(x,s,c,yo){const m=s.M[x];if(!m||m.fin)return;U.pregunta('¿Seguro que te niegas?',`${c.pts[yo]?`Pagas ${puntos(Math.min(c.pts[yo],PAGA[m.n]))}`:'No tienes puntos que pagar'} y hoy ya no podrás maldecir a nadie.`,'Me niego',()=>U.apunta('maldito.niega',x))},
   perdona(x,s){const m=s.M[x];if(!m||m.fin)return;U.pregunta(`¿Perdonar a ${U.nom(m.a)}?`,'Se libra sin pagar nada.','Perdonar',()=>U.apunta('maldito.perdona',x))},
   voy(){U.cierra();if(vista!=='maldito')U.ve('maldito')},
  }});

 /* ---- pantalla ---- */
 const atadas=(s,c,t)=>Object.values(s.L).filter(l=>l.d===c.d&&t<=l.t+HORA&&l.n<CAEN),reloj=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'});
 /* la carta de cada nivel: la misma para todos, y solo se ve cómo se llama. La norma no sale hasta echarla: la próxima víctima podría estar mirando */
 const sig=(s,c,n)=>Viaje.mezcla(c.cod+'/norma/'+n,NP).map(k=>k+n*NP).find(k=>!s.normas[k]);
 const puedeN=(s,c,yo,k)=>!c.fin&&!viva(s)&&!s.normas[k]&&!s.cobarde[yo]&&hoy(s.echaN,yo)<ECHA&&c.gente.length>2&&c.pts[yo]>=CUESTA[Math.floor(k/NP)];
 const TRAZO={caja:'<path d="M8 20 24 27 40 20 24 13ZM8 20V36L24 43V27M40 20V36L24 43"/><path d="M8 20 3 13 19 6 24 13 29 6 45 13 40 20"/>',maleta:'<rect x="6" y="15" width="36" height="26" rx="5"/><path d="M17 15V8h14v7M15 15v26M33 15v26"/>',bar:'<path d="M10 12h22v20a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7ZM32 17h5a5 5 0 0 1 0 12h-5M15 6v2M21 4v4M27 6v2M7 44h28"/>',tijeras:'<circle cx="13" cy="37" r="6"/><circle cx="35" cy="37" r="6"/><path d="M17 32 34 5M31 32 14 5"/>',pum:'<path d="M4 20h25a4 4 0 0 1 0 8H20v6a7 7 0 0 1-7 7H4M38 24h7M36 15l6-5M36 33l6 5"/>',mal:'<circle cx="24" cy="24" r="18"/><path d="m14 17 6 4-6 4M34 17l-6 4 6 4M15 35q3-5 6 0t6 0 6 0"/>',copia:'<path d="M31 6a18 18 0 1 0 11 27A19 19 0 0 1 31 6ZM35 14h9M39 9v10"/>',numero:'<path d="M10 5v12a5 5 0 0 0 10 0V5M15 5v38M35 43V5q-8 6-7 21h7"/>',magia:'<path d="M14 34 18 7h15l3 27M5 36q19 9 38 0-3-4-8-3M16 24q9 4 18 0"/>',raro:'<path d="M3 24q21-28 42 0-21 28-42 0Z"/><circle cx="24" cy="24" r="7"/>',lengua:'<path d="M5 18q9-9 19-4 10-5 19 4-5 15-19 15T5 18ZM8 42 40 5"/>'};
 const ico=j=>`<svg class="ma-ico" viewBox="0 0 48 48" aria-hidden="true">${TRAZO[j]}</svg>`,velas=m=>`<div class="ma-velas" role="img" aria-label="Quedan ${INTENTOS-m.fallos} intentos">${[0,1,2].map(i=>`<i class="${i<INTENTOS-m.fallos?'':'no'}"></i>`).join('')}</div>`;
 const normaCarta=m=>{const[j,x,y]=NORMAS[m.k];return`<div class="ma-norma"><small>${JUEGO[j][0]} · ${GRADO[m.n]}</small><p>${x}</p><p>${y}</p></div>`};
 function victima(m,t){const[ti,que,fr]=JUEGO[NORMAS[m.k][0]],q=INTENTOS-m.fallos,ya=pasada(m,t);
  return`<section class="caja ma-noche"><p class="ma-ceja">Te han maldecido</p><h2>${ti}</h2><div class="ma-escena">${ico(NORMAS[m.k][0])}</div><p class="ma-frase">${fr}</p><p>${que}</p>${velas(m)}<p class="ma-queda">${ya?'Se acabó la hora':`${q===1?'Te queda <b>un intento</b>':`Te quedan <b>${q} intentos</b>`}, hasta las ${reloj(m.t+HORA)}`}</p>${ya?`<button class="bt rojo" data-a="maldito.rinde" data-x="${m.i}">Saber la norma</button>`:`<p class="nota">Cuando creas saberlo, dilo en voz alta: «es porque…».</p><button class="min" data-a="maldito.rinde" data-x="${m.i}">Me rindo</button>`}</section>`}
 function complice(m,c,yo,t){const mio=m.de===yo,ya=pasada(m,t),k='ma-'+m.i,ab=U.tapa(k,'§')[0]==='§',faltan=c.gente.filter(p=>p!==m.a&&!m.visto[p]);
  return`<section class="caja ma-trama"><p class="ma-ceja">${mio?'Obra tuya':'Eres cómplice'}</p><div class="ma-diana">${U.cara(m.a)}<h2>${U.nom(m.a)} no sabe nada</h2></div>
   ${ab?`${normaCarta(m)}<button class="min" data-a="oculta" data-x="${k}">Esconder</button>`:`<button class="ma-sello" data-a="maldito.mira" data-x="${m.i}">${ico(NORMAS[m.k][0])}<b>Ver la norma</b><small>Que no mire ${U.nom(m.a)}</small></button>`}
   ${velas(m)}${ya?`<button class="bt rojo" data-a="maldito.rinde" data-x="${m.i}">Se acabó la hora: ¡castigo!</button>`:`<div class="dos"><button class="bt" data-a="maldito.falla" data-x="${m.i}">Ha fallado</button><button class="bt rojo" data-a="maldito.pilla" data-x="${m.i}">¡La ha pillado!</button></div><p class="nota">Hasta las ${reloj(m.t+HORA)}. Si os pregunta por la norma, ni una palabra.</p>`}
   ${mio?`${faltan.length?`<p class="ma-faltan"><span>${faltan.map(p=>U.cara(p)).join('')}</span>${faltan.length===1?'Falta por enterarse':'Faltan por enterarse'}</p>`:'<p class="cuenta">Ya lo saben todos.</p>'}<button class="min" data-a="maldito.chiva" data-x="${m.i}">Alguien se ha chivado</button>`:''}</section>`}
 const castigo=(m,n,c,s)=>`<section class="caja ma-yo"><p class="ma-ceja">${m.rebote?`${U.nom(m.de)} llevaba escudo: te ha rebotado`:m.pasado?`Te lo pasa ${U.nom(m.pasado)}`:m.castigo?'No la has pillado':`De parte de ${U.nom(m.de)}`}</p><h2>¡Castigo!</h2><p class="ma-grande">${CARTAS[m.k][0]}</p><p class="ma-hasta">${CARTAS[m.k][1]}</p>${m.lista?'<p class="cuenta">Falta que alguien diga que te ha visto.</p>':`<button class="bt rojo" data-a="maldito.lista" data-x="${m.i}">Ya lo he cumplido: +${GANA[m.n]}</button>${m.castigo&&!m.pasado?`<button class="bt" data-a="maldito.pasala" data-x="${m.i}" ${c.pts[m.a]<PASALA?'disabled':''}>Pasárselo a otro: −${PASALA}</button>`:''}<button class="min" data-a="maldito.niega" data-x="${m.i}">Me niego y pago ${PAGA[m.n]}</button>`}${n>1?'<p class="nota">Y hay otro esperando detrás.</p>':''}</section>`;
 const lengua=(l,yo)=>{const mia=l.a===yo;return`<section class="caja ma-leng ${mia?'mia':''}"><p class="ma-ceja">${mia?'Lengua atada':`${U.nom(l.a)} no puede decir`}</p><p class="ma-prohi"><span>${PALABRAS[l.w]}</span></p><p>${mia?`Cada vez que se te escape, ${CAE} puntos para ${U.nom(l.de)}.`:l.n?`Se le ha escapado ${l.n===1?'una vez':l.n+' veces'}.`:'Todavía no ha caído.'} Hasta las ${reloj(l.t+HORA)}.</p>${mia?'':`<button class="bt rojo" data-a="maldito.cae" data-x="${l.i}">¡La ha dicho!</button>`}</section>`};
 /* lo que sale encima de todo al abrir la app, al volver a ella o al llegar. La base no tiene un aviso para esto: se hace al pintar la tarjeta y al volver */
 const vistas=new Set();
 function aviso(s,c,yo){const t=Date.now(),en=vista==='maldito',N=Object.values(s.N).filter(m=>m.d===c.d),v=viva(s),L=[];
  /* cómo ha acabado: primero, porque explica el castigo */
  for(const m of N)if((m.fin==='pillada'||m.fin==='perdida')&&t-m.tf<18e5&&(m.a===yo||m.de===yo)){const mio=m.a===yo,b=m.fin==='pillada';L.push(['f'+m.i,`<div class="ma-final ${b===mio?'bien':'mal'}"><p class="ma-ceja">${b?mio?'¡La has pillado!':`${U.nom(m.a)} la ha pillado`:mio?'La norma era…':`${U.nom(m.a)} no la ha pillado`}</p>${normaCarta(m)}<p class="ma-mas-n">${b===mio?`+${PREMIO[m.n]}`:mio?'Te cae un castigo':`Pierdes ${m.pag}`}</p><button class="bt rojo" data-a="maldito.voy">${b===mio?'¡Toma ya!':mio?'A ver el castigo':'Otra vez será'}</button></div>`])}
  if(v&&!en&&!pasada(v,t)){const[ti,,fr]=JUEGO[NORMAS[v.k][0]];
   if(v.a===yo)L.push(['n'+v.i,`<div class="ma-aviso"><div class="ma-dib">${U.dib('maldicion')}</div><h2>Te han maldecido</h2><p>Todos saben por qué. <b>Tú no.</b></p><button class="bt rojo" data-a="maldito.voy">Averiguarlo</button></div>`]);
   else if(!v.visto[yo])L.push(['n'+v.i,`<div class="ma-aviso"><p class="ma-ceja">Eres cómplice</p><div class="ma-cara">${U.cara(v.a)}</div><h2>Maldición para ${U.nom(v.a)}</h2><p>Tapa el móvil: vas a ver la norma secreta.</p><button class="bt rojo" data-a="maldito.mira" data-x="${v.i}">Ver la norma</button></div>`])}
  if(!en){const m=vivas(s,yo).find(m=>!m.lista);if(m)L.push(['c'+m.i+m.a,`<div class="ma-aviso"><p class="ma-ceja">${m.rebote?'¡Rebote!':m.pasado?`Te lo pasa ${U.nom(m.pasado)}`:'Te toca'}</p><h2>¡Castigo!</h2><p class="ma-grande">${CARTAS[m.k][0]}</p><p class="ma-hasta">${CARTAS[m.k][1]}</p><button class="bt rojo" data-a="maldito.voy">Acepto mi destino</button></div>`]);
   const l=atadas(s,c,t).find(l=>l.a===yo);if(l)L.push(['l'+l.i,`<div class="ma-aviso"><p class="ma-ceja">${U.nom(l.de)} te ha atado la lengua</p><p class="ma-prohi"><span>${PALABRAS[l.w]}</span></p><p>Una hora sin decirla. Cada vez que se te escape, pierdes ${CAE}.</p><button class="bt rojo" data-a="cierra">Ni una palabra</button></div>`])}
  return L.find(x=>!vistas.has(x[0]))}
 let cita=0;
 function avisa(s,c,yo){if(typeof document==='undefined'||c.fin||cita||!aviso(s,c,yo))return;
  cita=setTimeout(()=>{cita=0;const h=document.getElementById('hoja');if(!V||!C||C.fin||V.yo===undefined||document.hidden||typeof Gala==='object'&&Gala.puesta&&Gala.puesta())return;const a=aviso(C.est.maldito,C,V.yo);if(!a)return;
   /* si hay otra ventana abierta, espera a que se cierre */
   if(h.open){cita=setTimeout(()=>{cita=0;if(C)avisa(C.est.maldito,C,V.yo)},1500);return}
   vistas.add(a[0]);U.hoja(a[1])},500)}
 if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k of vistas)if(k[0]!=='f')vistas.delete(k);return}if(V&&'yo'in V&&C)avisa(C.est.maldito,C,V.yo)});
  /* con la ventana cerrada sale la siguiente, si la hay */
  document.getElementById('hoja').addEventListener('close',()=>{if(V&&'yo'in V&&C)avisa(C.est.maldito,C,V.yo)})}
})();
