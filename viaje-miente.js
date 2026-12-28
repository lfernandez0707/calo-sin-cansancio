/* El que no se ha enterado: ha pasado algo en Zaragoza y lo saben todos menos uno, que disimula. Cada uno suelta una frase, hace hasta dos
   preguntas y, a la de tres, todos señalan. A veces no lo sabe nadie: es la ronda trampa.
   Sustituye a El Cuñado Miente y sigue en «miente» para no perder los puntos que ya se ganaron con él (al final del archivo).
   De dónde sale cada situación que pasó de verdad: docs/viaje-situaciones.md */
(()=>{
 /* frases que sirven para cualquier situación de su clase */
 const CLASES={
  comida:['Con el hambre que llevaba yo.','Eso en casa de mi madre no pasaba.','Yo desde entonces salgo ya cenado.','Eso con un poco de pan se arregla.','Al final, todos callados y mirando el plato.','Yo repetiría, pero de otra manera.'],
  bicho:['A mí me miran así y me voy.','Yo conocí uno parecido y acabó igual.','Con algo de comer lo arreglas enseguida.','Listo era, eso no se lo quita nadie.','Yo no lo tocaría, por si acaso.','Eso no se enseña, eso sale solo.'],
  cosa:['Eso hay que atarlo bien.','Yo lo habría apuntado en algún lado.','Cuando lo buscas, no aparece.','Y todos diciendo que ellos no han sido.','En mi pueblo eso aparece el mismo día.','Yo con menos he puesto una reclamación.'],
  viaje:['Yo habría salido antes.','Eso en coche es un momento.','Mira que estaba bien explicado.','Yo siempre digo que hay que preguntar.','Lo importante es volver.','Con un mapa eso no pasa.'],
  gente:['Había más gente que en las rebajas.','Todos mirando y nadie ayudando.','Eso hoy sale en todos los móviles.','Yo estaba en primera fila.','Si lo sé, me pongo guapo.','Se habló de eso una semana entera.']};
 /* [lo que ha pasado, clase, ¿pasó de verdad? 1 sí, 0 no, 2 leyenda, lo que se cuenta al final, detalle para quien lo sabe, pista para quien no, cuatro frases vagas].
    El número se guarda en los móviles: añadir solo por el final */
 const SITUACIONES=[
 ['Pides una tapa en el Tubo y te traen doce','comida',0,'Inventado, pero nadie se ha quejado nunca de esto.','Las doce, iguales. Y el camarero te las trae orgulloso.','Llega mucho más de lo que esperaban.',['Yo ahí ceno para tres días.','Y a ver quién dice que no, con lo simpático que era.','Eso pasa por no hablar claro.','Yo lo que quería era una cosa sencilla.']],
 ['Te comes las frutas de Aragón de la mesa de al lado','comida',0,'Inventado. O eso decimos todos.','Te das cuenta cuando ya solo queda el papel.','Alguien ha metido la pata con un dulce.',['Lo peor es que estaba buenísimo.','Yo ahí disimulo y miro al techo.','Si nadie dice nada, no ha pasado nada.','Luego hay que ver con qué cara te levantas.']],
 ['Se te cae el bocadillo de calamares al Ebro','comida',0,'Inventado. Un minuto de silencio, por si acaso.','Fue desde el puente, y solo le habías dado un mordisco.','Alguien se queda sin algo muy rico.',['Yo es que lloro, no te digo más.','Ahí la regla de los cinco segundos no sirve.','Ya nada te sabe igual en toda la tarde.','Alguno se pondría contento.']],
 ['Tu suegra te llena la maleta de borrajas','comida',0,'Inventado, pero abrid las maletas antes de volver.','No cabe ni un calcetín, y quedan tres horas de coche.','Un regalo que nadie había pedido.',['Das las gracias, pero por dentro lloras.','Y te dice que es poco, que quería poner más.','Luego abres aquello y huele todo.','A esa persona no se le puede decir que no.']],
 ['Pagas la cuenta de otra mesa sin darte cuenta','comida',0,'Inventado. Mirad bien el tique esta noche.','Eran ocho y pidieron marisco. Cuando lo ves, ya se han ido.','A alguien le sale muy caro un despiste.',['Ya decía yo que era mucho.','Y encima te dan las gracias.','Eso pasa por hacerse el generoso.','Yo no vuelvo, por vergüenza.']],
 ['La ciudad tiene un león vivo, con cuidador a sueldo','bicho',1,'Pasó de verdad. En el siglo XVI hubo un león en la parroquia de San Andrés, y pagaban a un hombre para cuidarlo.','El Ayuntamiento paga al cuidador, y también lo que come el león.','Alguien tiene un trabajo rarísimo.',['Vacaciones no tendría, el pobre hombre.','Pues alguien tendrá que pagarlo, digo yo.','Yo ese trabajo no lo quiero ni con paga doble.','En mi comunidad se vota y sale que no.']],
 ['Una paloma del Pilar te roba el bocadillo','bicho',0,'Inventado, pero no las perdáis de vista.','Se lleva medio, y vienen otras veinte a por el resto.','Un robo a plena luz del día.',['Y encima se te queda mirando.','Eso estaba organizado, te lo digo yo.','Yo ya no saco nada en la calle.','Me despisté un segundo, un segundo.']],
 ['Un gato se cuela en misa y nadie se atreve a echarlo','bicho',0,'Inventado. El gato no ha querido hacer declaraciones.','Se sienta en el primer banco y se queda hasta el final.','Ha entrado alguien que no pintaba nada allí.',['Y todos haciendo como que no lo veían.','El más tranquilo de todos era él.','Se puso en el mejor sitio, que no es tonto.','A mí me entró la risa en el peor momento.']],
 ['Una oveja viaja en el tranvía, y lleva billete','bicho',0,'Inventado. Pero si la veis, dejadle el asiento.','Va de pie, no molesta y se baja en su parada.','Un viajero de lo más raro.',['Iba mejor que muchos, todo hay que decirlo.','Y encima en regla, que eso ya no se ve.','Yo le habría dejado el sitio.','El de al lado ni levantó la vista del móvil.']],
 ['Confunden a tu perro con uno famoso y os invitan a todo','bicho',0,'Inventado. Se admiten perros para intentarlo.','Os dan mesa, comida y un cojín, y tú no dices nada.','Hay un malentendido, y a alguien le viene muy bien.',['Yo no dije ni que sí ni que no.','Mientras siga la racha, yo no aclaro nada.','Él fue el primero en creérselo.','Al final hasta fotos nos hicieron.']],
 ['El cierzo te quita la peluca en la plaza del Pilar','cosa',0,'Inventado, pero sujetaos bien lo que tengáis.','Sale volando y se para a los pies de unos turistas.','Alguien pasa muchísima vergüenza.',['Tú haces como que no es tuyo.','Lo malo es correr detrás.','O lo llevas bien puesto o no lo sacas de casa.','A la vuelta ya vas con otra cara.']],
 ['Guardan tan bien la pizarra de Einstein que la pierden','cosa',1,'Pasó de verdad. Einstein vino en 1923, el rector pidió guardar su pizarra y hoy nadie sabe dónde está.','La usó para dar una charla, y el rector quiso conservarla.','Algo muy valioso que no aparece.',['Eso pasa por querer hacerlo demasiado bien.','Eso lo ha tirado alguien limpiando.','Y ahora valdría un dineral.','Seguro que está detrás de un armario.']],
 ['Derriban una torre y te llevas un ladrillo de recuerdo','cosa',1,'Pasó de verdad. Tiraron la Torre Nueva en 1892 y los ladrillos se vendieron.','La torre estaba torcida, y los ladrillos los vendían.','Un trozo de algo muy grande.',['Eso luego se lo enseñas a las visitas.','Y en casa: ¿y eso dónde lo ponemos?','Pesa más de lo que parece.','Ahora me dicen que haber cogido dos.']],
 ['Un señor compra un patio entero y se lo lleva a París','cosa',1,'Pasó de verdad. Es el Patio de la Infanta: se lo llevó un anticuario y volvió en 1957.','Con sus columnas y todo. Tardó medio siglo en volver.','Algo enorme que se va muy lejos.',['La mudanza tuvo que ser de aúpa.','Allí quedaría bien, no digo que no.','Si lo hago yo, me paran en la puerta.','Menos mal que alguien dijo: eso, para casa.']],
 ['Estrenas paraguas y el cierzo te lo rompe en tres segundos','cosa',0,'Inventado solo en parte: preguntad a cualquiera de Zaragoza.','Te costó veinte euros, y lo abriste en el Puente de Piedra.','Algo nuevo que dura poquísimo.',['Me duró menos que las vacaciones.','Los hay buenos y los hay de tres euros.','Acabas peor que si no llevas nada.','A la papelera y a otra cosa.']],
 ['Un autobús choca de madrugada con un monumento','viaje',1,'Pasó de verdad. Fue en 1997, contra la Puerta del Carmen, que había aguantado a Napoleón.','No había nadie en la calle, y el monumento llevaba ahí siglos.','Alguien no vio algo muy grande.',['Con lo ancho que era aquello.','Toda la vida ahí puesto y no lo vio.','A esas horas no se ve bien, tampoco hay que cebarse.','Y a ver cómo se lo cuentas al jefe.']],
 ['Preparan el aeropuerto por si aterriza una nave espacial','viaje',1,'Pasó de verdad. Zaragoza fue pista de emergencia de la NASA hasta 2011.','En cada lanzamiento, un equipo espera aquí. Y nunca viene.','Esperan una visita muy especial.',['Mucho lío, y luego, nada.','Yo habría ido con la silla y la tortilla.','Sitio había de sobra, eso sí.','Y el de guardia, sin poder ni cenar.']],
 ['Te equivocas de tranvía y acabas en la boda de un desconocido','viaje',0,'Inventado. Aun así, llevad siempre una camisa planchada.','Te sientan con los primos y te ponen de comer.','Alguien está en una fiesta que no es la suya.',['Una vez allí, te quedas al postre.','Yo me puse a saludar y ya está.','Me trataron mejor que los míos.','Salí en todas las fotos.']],
 ['Te duermes en el autobús y apareces en la otra punta','viaje',0,'Inventado, aunque alguno de la mesa se ha puesto rojo.','Te despierta el conductor, y ya no pasan más autobuses.','Alguien acaba muy lejos de donde iba.',['Fue un minuto, de verdad.','La vuelta se te hace muy larga.','Nadie te avisa, eso es lo que me duele.','Aquello ya no sabía yo ni lo que era.']],
 ['A un pueblo le llega una campana flotando por el río','viaje',2,'Es una leyenda de Velilla de Ebro. Dicen que además tocaba sola.','Nadie sabe de dónde viene. Y dicen que toca sola.','Aparece algo que nadie ha pedido.',['Venía solo, sin que lo trajera nadie.','Si aparece en tu puerta, te lo quedas.','El primero que lo vio se frotaría los ojos.','Eso, por lógica, no puede ser.']],
 ['Se casan dos cabezudos y no invitan al que los hizo','gente',1,'Pasó de verdad. El Forano y la Forana se casaron en 1916.','Con desfile, padrinos y gente de otras ciudades.','A alguien no le han avisado.',['Al pobre hombre, ni una llamada.','Buena pareja hacían, las cosas como son.','Las caras eran un poema.','Alguno se enfadaría, y con razón.']],
 ['Hacen la mili y acaban de guerreros en una película','gente',1,'Pasó de verdad. Fue en Valdespartera, en 1958, en «Salomón y la reina de Saba».','Es una película americana. Les dan una lanza, y a correr.','A unos chicos les cambian el plan.',['A mí me ponen eso y me da la risa.','Ellos pensaban que iban a otra cosa.','Y a casa: mamá, que salgo yo.','Cobrar, cobrarían poco.']],
 ['Goya va a un concurso de pintura y no le vota nadie','gente',1,'Pasó de verdad. Fue en 1763, en Madrid, y tampoco ganó la segunda vez.','Ni un voto del jurado. Y luego fue el más famoso de todos.','Alguien se lleva un chasco muy grande.',['Y luego, mira, quién se acuerda de los otros.','Alguno se arrepentiría después.','Ni la familia, oye.','Yo habría pedido que lo contaran otra vez.']],
 ['Un cabezudo te persigue a ti, que ya tienes una edad','gente',0,'Inventado. De momento.','Te sigue dos calles, y los niños se ríen de ti.','Alguien tiene que salir corriendo.',['Yo ya no estoy para correr.','Los pequeños, tan tranquilos, y yo, sufriendo.','Lo tenía en la nuca, te lo juro.','Había mil personas y vino a por mí.']],
 ['Te sacan a cantar una jota y no te sabes la letra','gente',0,'Inventado. Pero id ensayando una, por si acaso.','En una plaza llena, con micrófono y tu familia delante.','Alguien sale del apuro como puede.',['Yo movía la boca y ya está.','Al final me vine arriba, eso sí.','Se notó. Se notó mucho.','Con seguridad cuela casi todo.']],
 ['Se hiela el Ebro y la gente baja a patinar','gente',1,'Pasó de verdad. Lo contaron los periódicos en el invierno de 1891.','El hielo mide un palmo, y bajan todos junto al puente.','Hace muchísimo frío.',['Yo espero a que pase otro primero.','Hoy lo vallan y te multan.','Alguno acabaría de culo.','Eso era antes, ahora ya no pasa.']],
 ['Sale una voz de la cocina y allí no hay nadie','gente',1,'Pasó de verdad, en 1934. Lo llamaron el duende de Zaragoza, y dijeron que la voz era de alguien de la casa.','Contesta cuando le hablan, y la calle se llena de curiosos.','Algo que da un poco de miedo.',['Yo cojo la chaqueta y no vuelvo.','Eso son las tuberías, de toda la vida.','Hasta la policía fue.','El vecino de arriba, seguro.']],
 ['Un albañil pone una teja al revés para ganar una apuesta','cosa',0,'Inventado. No busquéis la teja en el Pilar, que no está.','Se la gana a su cuñado, y en cada obra la vuelven a dejar igual.','Alguien se ha salido con la suya.',['Por no dar la razón, lo que haga falta.','Y el otro, callado y pagando.','Lo ves una vez y ya no ves otra cosa.','Por mucho que lo arreglen, seguirá igual.']],
 ['Contratan a un gato para vigilar los tapices de la Seo','bicho',0,'Inventado. Los tapices no: hay más de sesenta, y son de los mejores del mundo.','Es por los ratones. Le pagan en pescado, y consta en las cuentas.','Han encontrado al empleado ideal.',['Faltar, no ha faltado ni un día.','Y siestas, las que quiera.','Ese trabaja más que mi jefe.','Con lo que cobra, yo tampoco me quejaría.']],
 ['Los soldados plantan melones en el foso de la Aljafería','comida',0,'Inventado. Pero cuartel sí que fue, y cárcel también.','Abajo no da el cierzo, y con lo que venden pagan la fiesta.','Un negocio montado en un sitio rarísimo.',['Mejor eso que hacer guardia.','Con lo que sacaban, menuda fiesta.','El sitio era bueno, estaba resguardado.','Y el jefe, mirando para otro lado.']],
 ['Para cruzar el puente con un carro hay que dejar una piedra','viaje',0,'Inventado. Los leones del puente sí están, pero son de 1991.','Son para las obras. Al final ya no saben dónde ponerlas.','Hay que pagar, pero no con dinero.',['Al principio muy bien, pero luego, ¿dónde lo metes?','Yo iría siempre con una de sobra.','Siempre hay uno que protesta.','Más barato que el aparcamiento, sí que es.']],
 ['Prohíben abrir el paraguas en las calles del Tubo','cosa',0,'Inventado. Estrechas sí que son, eso ya lo veréis.','Son tan estrechas que un chico te lo guarda a la entrada.','Una norma de lo más rara.',['Ponen la norma y luego apáñate tú.','Y al salir, a ver cuál es el tuyo.','Te dan un número, y a confiar.','Algún ojo se habrá salvado.']],
 ['Una familia cuelga los jamones en la muralla romana','comida',0,'Inventado. La muralla sí era enorme: llegó a tener unos ciento veinte torreones.','Vivían pegados a un torreón, y allí hacía fresco todo el año.','Han encontrado el sitio perfecto para guardar algo.',['Fresco hacía, eso no lo discute nadie.','Eso hoy te cuesta una multa.','Yo habría hecho lo mismo, te lo digo de verdad.','Por el olor lo encontraba cualquiera.']],
 ['Si no pagas en la Lonja, te cuelgan un zapato en la puerta','cosa',0,'Inventado. La Lonja sí se hizo para los mercaderes, que cerraban sus tratos en las iglesias.','Es el tuyo, y hasta que no pagas vuelves a casa cojeando.','Un castigo que da mucha vergüenza.',['Con eso espabilas, vaya si espabilas.','Y la vuelta a casa, un espectáculo.','Yo conozco a más de uno que se lo merece.','Al día siguiente ya tenías el dinero.']],
 ['Traen góndolas de Venecia y el cierzo se las lleva','viaje',0,'Inventado. Pero en 2008 sí hicieron una presa para pasear en barco por el Ebro.','Duran un día. Aparecen río abajo, a treinta kilómetros.','Un negocio que dura muy poco.',['Quien lo pensó no había venido nunca aquí.','En la foto quedaba precioso.','El que se lo encontró se frotaría las manos.','Eso allí funciona, pero aquí no.']],
 ['Se cae la fruta en la olla del chocolate y se vende todo','comida',0,'Inventado. Nadie sabe quién hizo las primeras frutas de Aragón.','Fue un aprendiz. El jefe no quiso tirarla, y voló en una mañana.','Un despiste que acaba muy bien.',['Y luego el jefe diría que fue idea suya.','Yo la lío y a mí me echan.','A veces lo bueno sale sin querer.','Vaya cara se les quedaría.']],
 ['Te toca el haba del roscón y tienes que hablar en verso','comida',0,'Inventado. Pero el roscón de San Valero, el 29 de enero, es sagrado.','Todo el día. Y si se te escapa una frase normal, pagas el próximo.','A alguien le toca hacer el ridículo un buen rato.',['A mí me pasa eso y no abro la boca.','Hay gente que lo habría bordado.','Media hora tiene gracia, luego ya cansa.','Yo lo escondía debajo de la servilleta.']],
 ['Te examinan de cabezudo con un saco de harina en la cabeza','gente',0,'Inventado. Lo de correr detrás de los niños sí que va en serio.','Dos vueltas a la plaza. Si se te cae, hasta el año que viene.','Una prueba bastante difícil.',['Eso es todo equilibrio, te lo digo yo.','Había uno que ensayaba por el pasillo.','A la segunda vuelta ya no ves nada.','Si suspendes, lo sabe todo el barrio.']],
 ['Un señor caza con una red los sombreros que vuelan','cosa',0,'Inventado. El cierzo no: en el aeropuerto han medido 135 kilómetros por hora.','Le paga el Ayuntamiento, y para recogerlo te da un resguardo.','Alguien se pasa el día corriendo de aquí para allá.',['Los días buenos no daba abasto.','Alguno se lo quedaría, que nos conocemos.','Puntería hace falta, y buenas piernas.','Luego, a ver quién reclama qué.']],
 ['A Goya le pagan un letrero con chocolate para el invierno','comida',0,'Inventado. Lo que sí pintó fue una cúpula del Pilar.','El dueño de la tienda no tenía dinero, y él aún no era famoso.','Alguien cobra de una forma muy rara.',['Yo firmo eso ahora mismo.','En primavera ya estaría harto.','A mí me hacen eso y no ahorro nada.','Si llegan a saber lo que valdría luego.']],
 ['Engañan a los franceses con calabazas con sombrero','cosa',0,'Inventado. Agustina de Aragón sí existió, y había nacido en Barcelona.','De noche, en un muro. Les disparan hasta que se hace de día.','Alguien se lo cree todo.',['De lejos daban el pego.','El que lo descubrió no diría nada.','Toda la noche así, menudo ridículo.','A la mañana siguiente, a ver quién lo contaba.']],
 ['La mula del tranvía no arranca si no le dan su churro','bicho',0,'Inventado. Pero en 1885 los tranvías de aquí sí iban con animales.','Se para cada día en la misma churrería, y los viajeros esperan.','Alguien es muy cabezota.',['Hasta que no se sale con la suya, nada.','Y los demás, a tener paciencia.','Yo los lunes hago lo mismo.','Le cogió el gusto y ya está.']],
 ['Llevan al cierzo a juicio y no se presenta','gente',0,'Inventado. Aunque Catón, un romano, ya contaba que tiraba a un hombre armado.','Había tirado un molino. Le condenan a soplar solo de día.','Alguien tiene que dar explicaciones y no aparece.',['Y encima se iría de rositas.','Le llamarían tres veces, por lo menos.','La culpa era suya, pero a ver quién se lo dice.','Si ganas, ¿a quién le cobras?']],
 ['Un panadero deja su casa si le compran el pan de por vida','comida',0,'Inventado. La calle Alfonso sí se abrió tirando casas, hacia 1868.','Iban a abrir la calle Alfonso, y él no se quería ir.','Alguien ha hecho un trato buenísimo.',['Tonto no era, eso está claro.','Yo habría pedido algo más.','Firmado lo tendría, espero.','A la larga, les saldría por un pico.']],
 ['Cortan las patas de las mesas para ver recta la torre','cosa',0,'Inventado. La torre torcida sí existió: era la Torre Nueva.','Fue en una taberna, y lo que parecía torcido era el suelo.','Una solución muy poco normal.',['Dos vinos y ni lo notas.','Más fácil eso que lo otro, desde luego.','Te levantabas y te ibas para un lado.','Al que se le ocurrió, un premio.']],
 ['Los músicos se cosen las partituras en la espalda','gente',0,'Inventado. El quiosco del parque sí ha viajado: lo han cambiado de sitio varias veces.','Por el cierzo. Cada uno lee en el de delante, y el primero, nada.','Hace mucho aire y se han tenido que apañar.',['El peor puesto era el primero.','Como se mueva uno, se lían todos.','Eso es trabajar en equipo.','Y la chaqueta, para tirarla.']],
 ['Cobran el doble al que ronca en el barco del Canal','viaje',0,'Inventado. El barco de viajeros sí existió, y tiraban de él animales.','Un vigilante pasa de noche con un farol y apunta los nombres.','A alguien le sale caro algo que no puede evitar.',['A mi cuñado lo arruinan.','Todos dirían que ellos no.','Eso lo ponen hoy y yo lo firmo.','Sale más a cuenta quedarse en casa.']],
 ['Una campana suena cada noche para los que se han perdido','viaje',1,'Pasó de verdad, y sigue pasando: es la de San Miguel, un poco después de las diez.','Son treinta y tres toques, para encontrar el camino a casa.','Alguien necesita ayuda para volver.',['A más de uno le ha sacado de un apuro.','Ahora con el móvil ya no hace falta.','Los de al lado estarían encantados, sí.','Tú sigues aquello y llegas.']]];
 /* para salir del paso cuando te preguntan: valen para todo */
 const SALIDAS=['Eso depende del día.','¿Y tú por qué preguntas tanto?','Más de lo que la gente cree.','Eso mejor no lo digo aquí.','Como a todo el mundo, supongo.','Yo diría que sí, pero no lo firmo.','Eso lo sabe cualquiera.','Por la tarde, sobre todo.','A mí me lo contaron de otra manera.','Barato no era.','Dos veces, y no quiero una tercera.','Que conteste otro, que lo vio mejor.','Ni mucho ni poco.','Con buen tiempo, sí.'];

 /* SENALA: a quien señala bien, si le pillan. LIBRE: a quien no se entera y no le pillan. BALA: si le pillan pero adivina lo que ha pasado */
 const SENALA=5,LIBRE=10,BALA=5,PREGUNTAS=2,RONDAS=5,MINIMO=4,TRAMPA=6,MOT='El que no se ha enterado',ID=/^[0-9a-f]{12}$/;
 const persona=p=>Viaje.GENTE.includes(p),obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),deR=x=>obj(x)&&typeof x.i==='string'&&ID.test(x.i)&&(x.p===undefined||persona(x.p));
 const juntos=l=>{const n=l.map(p=>U.nom(p));return n.length<2?n[0]||'':n.slice(0,-1).join(', ')+' y '+n[n.length-1]},pt=n=>n===1?'1 punto':n+' puntos';

 /* ---- cuentas ---- */
 const lista=s=>s.or.map(i=>s.ro[i]),abierta=s=>lista(s).find(r=>!r.fin),jugadas=s=>lista(s).filter(r=>r.fin&&r.fin!=='nada'),deHoy=(s,d)=>jugadas(s).filter(r=>r.d===d&&r.cuenta).length;
 const fase=(s,r)=>r.fin?'fin':r.bala?'bala':s.se[r.i]?'senala':'habla',dedos=(s,r)=>Object.fromEntries(Object.entries(s.de[r.i]||{}).filter(([p,x])=>r.g.includes(+p)&&(x.a===0||r.g.includes(x.a)&&x.a!==+p)).map(([p,x])=>[p,x.a]));
 const quien=(e,r)=>{const p=e.x.p===undefined?e.p:e.x.p;return r&&!r.g.includes(p)?null:p};
 /* el más señalado; con empate, nadie */
 const senalado=v=>{const n={};v.forEach(([,a])=>n[a]=(n[a]||0)+1);const m=Math.max(0,...Object.values(n)),l=Object.keys(n).filter(a=>n[a]===m);return l.length===1?+l[0]:null};
 const bien=r=>r.v.filter(([p,a])=>p!==r.q&&a===r.q).map(([p])=>p);
 function acaba(s,r,c,e,fin){
  r.cuenta=deHoy(s,r.d)<RONDAS;r.fin=fin;r.tf=e.t;r.pts={};const da=(p,n)=>{if(r.cuenta)r.pts[p]=c.suma(p,n,MOT)},b=bien(r),q=r.q;
  if(fin==='libre')da(q,LIBRE);else{if(fin==='adivina')da(q,BALA);b.forEach(p=>da(p,SENALA))}
  const x='«'+SITUACIONES[r.s][0]+'»',de=fin==='libre'||fin==='adivina'?q:b[0]??e.p,otros=b.length-1;
  c.noticia({...e,p:de},fin==='libre'?'no se había enterado de nada y ha colado: '+x:fin==='adivina'?'no se había enterado, le han pillado y aun así ha adivinado: '+x:fin==='trampa'?(b.length?(otros?'y '+(otros>1?otros+' más han':'otra persona han'):'ha')+' descubierto que nadie sabía de qué se hablaba':'y los demás han opinado de algo que no sabía nadie'):(otros?'y '+(otros>1?otros+' más han':'otra persona han'):'ha')+' pillado a <b>'+U.nom(q)+'</b>, que no se había enterado');
  r.noti=c.noticias[c.noticias.length-1];r.noti.pts=r.pts[de]||0}
 const suelta=(s,r,c,e)=>{if(r.bala)acaba(s,r,c,e,'pillado');else r.fin='nada'};

 /* ---- lo que recibe cada uno: lo saca igual cualquier móvil ---- */
 function apoyo(r,p){const S=SITUACIONES[r.s],k=r.g.indexOf(p),m=t=>'miente/'+r.i+'/'+t;
  return[Viaje.mezcla(m('f'),[...S[6],...Viaje.mezcla(m('c'),CLASES[S[1]]).slice(0,3)])[k],Viaje.mezcla(m('s'),SALIDAS)[k]]}
 const empieza=r=>r.g[Viaje.sorteo('miente/'+r.i+'/e',r.g.length)];
 /* seis para adivinar: la buena y cinco que no hayan salido, casi todas de la misma clase */
 function balas(s,r){const ya=new Set(lista(s).map(x=>x.s)),l=Viaje.mezcla('miente/'+r.i+'/b',SITUACIONES.length).filter(i=>i!==r.s&&!ya.has(i)),c=SITUACIONES[r.s][1],a=l.filter(i=>SITUACIONES[i][1]===c).slice(0,3),b=l.filter(i=>!a.includes(i)).slice(0,5-a.length);return Viaje.mezcla('miente/'+r.i+'/o',[r.s,...a,...b])}
 /* solo en el móvil de quien reparte: aquí sí hay azar */
 function reparte(s,g){
  const js=jugadas(s),n=js.length,ya=lista(s).map(r=>r.s),veces=SITUACIONES.map((x,i)=>ya.filter(k=>k===i).length),m=Math.min(...veces),lib=veces.map((v,i)=>v===m?i:-1).filter(i=>i>=0),tr=n>=2&&js[n-1].q!==0&&Math.random()<1/TRAMPA;
  /* a quien ya le ha tocado, le toca menos, pero nunca es imposible */
  const pe=g.map(p=>1/(1+js.filter(r=>r.q===p).length));let a=Math.random()*pe.reduce((x,y)=>x+y,0),k=0;while(k<g.length-1&&(a-=pe[k])>0)k++;
  const u=lista(s).slice(-1)[0];return{g,s:lib[Math.floor(Math.random()*lib.length)],q:tr?0:g[k],f:u?u.i:''}}

 /* ---- pantalla ---- */
 let fuera=new Set(),como=null,cambia=false,ult='';const vistas=new Set(),primera=k=>{if(vistas.has(k))return'';vistas.add(k);return' nueva'};
 const soy=(r,yo)=>como!==null&&r&&!r.fin&&r.g.includes(como)?como:yo;
 /* la mesa: las caras en corro, con quien mira abajo. o.cara(p) → {c:clase, a:acción, x:dato, b:lo que va debajo, t:para lectores de pantalla} */
 function mesa(g,yo,centro,cara,flechas=[]){
  const k=Math.max(0,g.indexOf(yo)),l=[...g.slice(k),...g.slice(0,k)],xy=Object.fromEntries(l.map((p,i)=>{const a=Math.PI/2+i*2*Math.PI/l.length;return[p,[50+39*Math.cos(a),48+39*Math.sin(a)]]}));
  const fl=flechas.map(([p,a],i)=>{const[x,y]=xy[p],[u,w]=a?xy[a]:[50,48],d=Math.hypot(u-x,w-y)||1,f=10/d,h=(a?12:17)/d;return'<path style="--i:'+i+'" d="M'+[x+(u-x)*f,y+(w-y)*f].map(n=>n.toFixed(1))+'L'+[u-(u-x)*h,w-(w-y)*h].map(n=>n.toFixed(1))+'" marker-end="url(#mi-p)" pathLength="1"/>'}).join('');
  return'<div class="mi-mesa n'+l.length+'"><i class="mi-tabla"></i>'+(fl?'<svg viewBox="0 0 100 100" aria-hidden="true"><marker id="mi-p" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>'+fl+'</svg>':'')
   +l.map(p=>{const o=cara(p),h=U.cara(p)+'<b>'+U.nom(p)+'</b>'+(o.b||''),s='style="left:'+xy[p][0].toFixed(1)+'%;top:'+xy[p][1].toFixed(1)+'%"';return o.a?'<button class="mi-p '+(o.c||'')+'" '+s+' data-a="miente.'+o.a+'" data-x="'+o.x+'" aria-pressed="'+!!o.si+'"'+(o.t?' aria-label="'+o.t+'"':'')+'>'+h+'</button>':'<span class="mi-p '+(o.c||'')+'" '+s+'>'+h+'</span>'}).join('')+'<div class="mi-centro">'+centro+'</div></div>'}
 const fichas=n=>'<i class="mi-fi" aria-label="'+(PREGUNTAS-n)+' preguntas por hacer">'+[...Array(PREGUNTAS).keys()].map(k=>'<u class="'+(k<PREGUNTAS-n?'':'mi-ya')+'">?</u>').join('')+'</i>';
 const carta=(r,p)=>{const S=SITUACIONES[r.s],no=r.q===0||r.q===p,[f,x]=apoyo(r,p);
  return'<div class="mi-carta"><div class="mi-nube"><small>Lo que ha pasado</small><h2>'+(no?'No tienes ni idea':S[0])+'</h2><p>'+(no?'Una pista: '+S[5][0].toLowerCase()+S[5].slice(1)+' Disimula.':S[4])+'</p></div><i></i><i></i>'+U.cara(p)+'<div class="mi-ayuda"><p><small>Si no sabes qué decir</small>«'+f+'»</p><p><small>Si te preguntan</small>«'+x+'»</p></div></div><button class="bt rojo" data-a="cierra">Ya está. Esconder</button>'};
 const presta=(r,yo)=>como===null?'<button class="min" data-a="miente.presta">Alguien está sin conexión</button>':'';
 const banda=(r,yo)=>como!==null&&soy(r,yo)===como?'<section class="caja mi-presta"><p class="gran">Ahora este móvil es de '+U.nom(como)+'.</p><button class="bt" data-a="miente.devuelve">Devolver a '+U.nom(yo)+'</button></section>':'';

 function habla(s,r,p){
  const vi=s.vi[r.i]||{},pr=s.pr[r.i]||{},falta=r.g.filter(q=>!vi[q]),mias=PREGUNTAS-(pr[p]||0),em=empieza(r);
  return'<section class="caja mi-ronda"><button class="mi-sobre'+(vi[p]?' mi-ya':'')+'" data-a="miente.mira"><span>'+U.dib('secreto')+'</span><b>'+(vi[p]?'Verlo otra vez':'Mira lo que ha pasado')+'</b><small>Que no lo vea nadie</small></button>'
   +mesa(r.g,p,falta.length?'<b>Mirad todos el móvil</b><small>'+(falta.length===1?'Falta '+U.nom(falta[0]):'Faltan '+falta.length)+'</small>':'<b>Empieza '+U.nom(em)+'</b><small>Luego, quien quiera</small>',q=>({c:(vi[q]?'':'gris')+(!falta.length&&q===em?' foco':''),b:fichas(pr[q]||0)}))
   +(mias?'<button class="bt mi-pre" data-a="miente.pregunta"><u>?</u><span>Gastar una pregunta<small>'+(mias===1?'Te queda una':'Tienes '+mias)+'. Hazla en voz alta a quien quieras</small></span></button>':'<p class="cuenta">Ya no te quedan preguntas. Ahora, a aguantar las de los demás.</p>')
   +'<button class="bt rojo" data-a="miente.senala">¡A señalar!</button>'+presta(r)+'</section>'}

 function senala(s,r,p){
  const v=dedos(s,r),mio=v[p],falta=r.g.filter(q=>!(q in v)),y=mio===undefined;
  return'<section class="caja mi-ronda"><h2>¿Quién es el impostor?</h2>'
   +mesa(r.g,p,y?'<b>Toca una cara</b>':falta.length?'<b>'+(falta.length===1?'Falta '+U.nom(falta[0]):'Faltan '+falta.length)+'</b><small>Puedes cambiar</small>':'<b>Ya estáis todos</b>',q=>q===p?{c:y?'':'hecho'}:{a:'dedo',x:q,si:mio===q,c:(mio===q?'elegida ':'')+(q in v?'hecho':''),t:'Señalar a '+U.nom(q)},y?[]:[[p,mio]])
   +'<button class="bt mi-nadie'+(mio===0?' sel':'')+'" data-a="miente.dedo" data-x="0" aria-pressed="'+(mio===0)+'">Aquí nadie sabe nada</button>'
   +'<button class="bt'+(falta.length?'':' rojo')+'" data-a="miente.abre" '+(Object.keys(v).length?'':'disabled')+'>Destapar</button>'+presta(r)+'</section>'}

 function mesaFin(r,yo){return mesa(r.g,yo,r.v.some(([,a])=>!a)?'<b>Nadie</b>':'',q=>({c:(r.q===q?'era ':'')+(r.fin&&r.pts[q]?'gana':''),b:r.fin&&r.pts[q]?'<em>+'+r.pts[q]+'</em>':''}),r.v)}
 function bala(s,r,p){const suyo=p===r.q;
  return'<section class="caja mi-ronda mi-final'+primera(r.i+'b'+p)+'"><h2>'+(suyo?'¡Te han pillado!':'¡Era '+U.nom(r.q)+'!')+'</h2>'+(suyo?'<p class="gran">Te queda una bala. ¿Qué ha pasado?</p><div class="ops mi-balas">'+balas(s,r).map(i=>'<button class="bt" data-a="miente.bala" data-x="'+i+'">'+SITUACIONES[i][0]+'</button>').join('')+'</div>'
   :mesaFin(r,p)+'<p class="gran">Le queda una bala: si adivina lo que ha pasado, se lleva '+BALA+' puntos.</p><p>No le deis pistas.</p>'+presta(r))+'</section>'}
 function fin(s,r,yo){const S=SITUACIONES[r.s],b=bien(r),q=r.q,t={libre:'¡Ha colado!',adivina:'¡Lo ha adivinado!',pillado:'¡Pillada total!',trampa:'¡No lo sabía nadie!'}[r.fin];
  const x=r.fin==='libre'?'<b>'+U.nom(q)+'</b> hacía de impostor, y '+(b.length?'solo '+(b.length>1?'le señalaron ':'le señaló ')+juntos(b):'no le señaló nadie')+'.':r.fin==='adivina'?'<b>'+U.nom(q)+'</b> hacía de impostor. Le pillasteis, pero adivinó lo que había pasado.':r.fin==='pillado'?'<b>'+U.nom(q)+'</b> hacía de impostor, y se le ha notado.':'Era la ronda trampa: los '+(['','','','','cuatro','cinco','seis','siete'][r.g.length])+' habéis opinado sin tener ni idea. '+(b.length?(b.length>1?'Lo vieron ':'Lo vio ')+juntos(b)+'.':'Y nadie se dio cuenta.');
  return'<section class="caja mi-ronda mi-final '+r.fin+primera(r.i+'f')+'"><h2>'+t+'</h2><p class="gran">'+x+'</p>'+mesaFin(r,yo)
   +'<div class="mi-verdad"><small>Lo que '+(q?'había':'habría')+' pasado</small><p class="gran">'+S[0]+'</p><p>'+S[3]+'</p></div>'+(r.cuenta?'':'<p class="nota">Esta ronda ha sido de propina, sin puntos.</p>')+'</section>'}

 const COMO='<details class="mi-como"><summary>Cómo se juega</summary><ol><li>Mirad todos el móvil. A uno le saldrá que no tiene ni idea.</li><li>La mesa dice quién empieza. Después habla quien quiera: soltad una frase sin decir lo que ha pasado, y haced hasta '+PREGUNTAS+' preguntas cada uno.</li><li>Cuando acabéis, pulsad «¡A señalar!». A la de tres, señalad al impostor.</li><li>Si le pilláis, le queda una bala: adivinar lo que ha pasado.</li></ol><p>Si el impostor cuela, gana '+LIBRE+' puntos. Si le pilláis, '+SENALA+' para cada uno que le señaló, y '+BALA+' para el impostor si acierta con la bala.</p><p><b>Ojo:</b> a veces no lo sabe nadie. Si os lo oléis, pulsad «Aquí nadie sabe nada»: también son '+SENALA+' puntos.</p></details>';
 function monta(s,c,yo){if(c.fin)return'<section class="caja"><h2>Se acabó disimular</h2><p>El viaje ha terminado.</p></section>';
  const g=c.gente.filter(p=>p===yo||!fuera.has(p)),q=RONDAS-deHoy(s,c.d),ya=jugadas(s).length;
  const quedan='<p class="cuenta">'+(q>0?(q===1?'Hoy queda 1 ronda':'Hoy quedan '+q+' rondas')+' con puntos.':'Hoy ya no hay más puntos, pero podéis seguir jugando.')+'</p>';
  if(ya&&!cambia&&g.length>=MINIMO)return'<section class="caja mi-ronda"><button class="bt rojo" data-a="miente.reparte">Otra ronda</button>'+quedan+'<button class="min" data-a="miente.cambia">Cambiar quién juega</button>'+COMO+'</section>';
  return'<section class="caja mi-ronda">'+(ya?'<h2>¿Quién juega?</h2>':'<h2>El que no se ha enterado</h2><p class="gran">Ha pasado algo en Zaragoza. Lo sabéis todos menos el impostor, que va a disimular.</p>')
   +mesa(c.gente,yo,'<button class="bt rojo" data-a="miente.reparte" '+(g.length<MINIMO?'disabled':'')+'>Repartir</button>',p=>p===yo?{}:{a:'silla',x:p,si:!fuera.has(p),c:fuera.has(p)?'gris':'',b:fuera.has(p)?'<small>No está</small>':'',t:U.nom(p)+(fuera.has(p)?' no está en la mesa':' está en la mesa')})
   +(g.length<MINIMO?'<p class="cuenta">Hacen falta al menos '+MINIMO+' personas en la mesa.</p>':'<p>Si alguien no está, toca su cara.</p>')
   +quedan+COMO+'</section>'}
 const mirando=(s,r,yo)=>'<section class="caja mi-ronda"><h2>Hay una ronda en marcha</h2>'+mesa(r.g,yo,'<b>Sin ti</b><small>Pide sitio en la siguiente</small>',()=>({}))+'<button class="min" data-a="miente.reparte" data-x="corta">Dejarla y empezar otra</button></section>';

 /* la cuenta atrás: sale a la vez en todos los móviles, una vez */
 function efectos(s,r,f,c){if(typeof document==='undefined')return;const d=document.getElementById('hoja');if(d&&d.open&&d.querySelector('.mi-carta')&&f!=='habla')d.close();
  if(f==='senala'&&!vistas.has(r.i+'3')){vistas.add(r.i+'3');if(Math.abs(Date.now()-s.se[r.i])<15e3&&U.efecto){U.efecto('mi-tres','<b>3</b><b>2</b><b>1</b><b>¡Señalad!</b>',3300);if(navigator.vibrate)navigator.vibrate([60,740,60,740,60,740,300])}}}

 /* ================= El Cuñado Miente, el juego de antes =================
    Ya no se juega, pero sus apuntes siguen contando igual. Aquí queda solo lo que hace falta para las cuentas */
 const LUGAR='El aeropuerto|Iglesia de San Miguel|Murallas romanas|La Lonja|Patio de la Infanta|El Paraninfo|Canal Imperial|La Gran Vía|Los Sitios|Fiestas del Pilar|Zaragoza de cine|El Tubo|El Ebro|Leyendas|Goya|Plaza de San Felipe|Puente de Piedra|La Seo|Barrio de San Pablo|Los cabezudos|El Pilar|Leyendas|El Pilar|La Seo|La Aljafería|Puente de Piedra|El Tubo|Murallas romanas|Teatro romano|La Lonja|El Ebro|Dulces de aquí|Mercado Central|San Valero|Los cabezudos|Plaza del Pilar|Goya|Los Sitios|El tranvía|Leyendas|Calle Alfonso|Plaza de San Felipe|El Parque Grande|Canal Imperial'.split('|'),REAL=h=>h<22?1:0,V_PUNTOS=2,V_TURNOS=2,ESPERA=5*6e4,V_MOT='El Cuñado Miente';
 let mazos={},de='';
 function mazo(cod,p){if(de!==cod){mazos={};de=cod;const[si,no]=[1,0].map(v=>Viaje.mezcla(cod+'/miente/'+v,LUGAR.map((h,i)=>i).filter(i=>REAL(i)===v)));
   Viaje.GENTE.forEach((q,k)=>mazos[q]=Viaje.mezcla(cod+'/miente/p'+q,[...si.slice(k*3,k*3+3),...no.slice(k*3,k*3+3)]))}return mazos[p]||[]}
 const rondas=s=>s.orden.map(i=>s.r[i]),uno=v=>v===0||v===1,votos=(s,r)=>{const v={...s.mano[r.i],...s.voto[r.i]};delete v[r.p];return v};
 function opciones(s,cod,p){if(p in s.pend)return[s.pend[p]];const l=mazo(cod,p).filter(h=>!rondas(s).some(r=>r.h===h)),a=l[0],b=l.find(h=>h!==a&&LUGAR[h]!==LUGAR[a])??l[1];return[a,b].filter(h=>h!==undefined)}
 const frase=r=>{const n=r.mal.length;return'contó una de <b>'+LUGAR[r.h]+'</b>. Era '+(REAL(r.h)?'verdad':'trola')+', y '+(n?(n===1?'se equivocó una persona':'se equivocaron '+n):'no engañó a nadie')};
 function salda(r,p,v,c){if(v===REAL(r.h)){r.bien.push(p);c.suma(p,V_PUNTOS,V_MOT)}else{r.mal.push(p);r.gana+=c.suma(r.p,V_PUNTOS,V_MOT)}if(r.noti)r.noti.html=frase(r)}
 function destapa(s,r,c,e,lista){const v=votos(s,r);r.fin=true;r.lista=lista;for(const p of Viaje.GENTE)if(p in v)salda(r,p,v[p],c);c.noticia({...e,p:r.p},frase(r));r.noti=c.noticias[c.noticias.length-1];if(e.p!==r.p)r.noti.pts=r.gana}
 const guarda=(s,r)=>{delete s.r[r.i];s.orden=s.orden.filter(i=>i!==r.i);s.pend[r.p]=r.h},viejoNuevo=()=>({r:{},orden:[],voto:{},mano:{},pend:{}});
 const VIEJOS={
  cuenta:{vale:x=>Number.isInteger(x)&&x>=0&&x<LUGAR.length,pasa(s,e,c){const l=rondas(s).filter(r=>r.p===e.p);if(l.some(r=>!r.fin)||l.filter(r=>r.d===c.d).length>=V_TURNOS||!opciones(s,c.cod,e.p).includes(e.x))return;delete s.pend[e.p];s.r[e.i]={i:e.i,p:e.p,h:e.x,t:e.t,d:c.d,fin:false,bien:[],mal:[],gana:0,lista:[]};s.orden.push(e.i)}},
  voto:{vale:x=>deR(x)&&uno(x.v),pasa(s,e,c){const r=s.r[e.x.i],m=s.voto[e.x.i]=s.voto[e.x.i]||{};if(r&&r.p===e.p)return;
   if(r&&r.fin){if(r.lista.includes(e.p)&&!(e.p in m)&&!r.bien.includes(e.p)&&!r.mal.includes(e.p)){m[e.p]=e.x.v;salda(r,e.p,e.x.v,c)}return}m[e.p]=e.x.v}},
  mano:{vale:x=>deR(x)&&uno(x.v)&&persona(x.p),pasa(s,e){const r=s.r[e.x.i];if(!r||r.fin||r.p!==e.p||e.x.p===e.p)return;(s.mano[r.i]=s.mano[r.i]||{})[e.x.p]=e.x.v}},
  abre:{vale:x=>deR(x)&&Array.isArray(x.v)&&x.v.length<=7&&x.v.every(persona),pasa(s,e,c){const r=s.r[e.x.i];if(!r||r.fin)return;const v=votos(s,r);if(r.p!==e.p&&(!(e.p in v)||e.t-r.t<ESPERA))return;const l=e.x.v.filter(p=>p!==r.p);if(Object.keys(v).length||l.length)destapa(s,r,c,e,l)}},
  deja:{vale:x=>typeof x==='string'&&ID.test(x),pasa(s,e){const r=s.r[e.x];if(r&&!r.fin&&r.p===e.p&&!Object.keys(votos(s,r)).length)guarda(s,r)}}};
 function viejoCierra(s,c,d,t){for(const r of rondas(s).filter(r=>!r.fin))Object.keys(votos(s,r)).length?destapa(s,r,c,{i:r.i,k:'miente.abre',p:r.p,t},[]):guarda(s,r)}
 function escenas(s,c,d){
  const l=jugadas(s).filter(r=>r.d===d),vi=rondas(s).filter(r=>r.d===d&&r.fin),f={},m=(p,n)=>{if(n)f[p]=(f[p]||0)+n};if(!l.length&&!vi.length)return[];
  l.forEach(r=>Object.entries(r.pts).forEach(([p,n])=>m(p,n)));vi.forEach(r=>{m(r.p,r.gana);r.bien.forEach(p=>m(p,V_PUNTOS))});
  const pts=Object.keys(f).map(p=>[+p,f[p]]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);if(!l.length)return[{t:'Las historias del día',html:'<p>'+(vi.length>1?'Se contaron '+vi.length+' historias':'Se contó una historia')+' de Zaragoza. Esto ganó cada uno:</p>',pts}];
  const nota=r=>({libre:300,trampa:200,adivina:100,pillado:0})[r.fin]-bien(r).length*10,r=[...l].sort((a,b)=>nota(b)-nota(a)||a.tf-b.tf)[0],b=bien(r),x=SITUACIONES[r.s][0],q='<b>'+U.nom(r.q)+'</b>';
  const[t,h]=r.fin==='libre'?['El mejor disimulo','<p>Todos hablaban de esto:</p><blockquote>'+x+'</blockquote><p>'+q+' no tenía ni idea y opinó igual. '+(b.length?(b.length>1?'Solo le señalaron ':'Solo le señaló ')+juntos(b):'No le señaló nadie')+'.</p>']
   :r.fin==='trampa'?['Hoy no sabía nadie nada','<p>En una ronda hablasteis '+r.g.length+' personas de algo que no sabía nadie.</p><p>'+(b.length?(b.length>1?'Se dieron cuenta ':'Se dio cuenta ')+juntos(b)+'.':'Y no se dio cuenta nadie.')+'</p>']
   :r.fin==='adivina'?['La bala del día','<p>A '+q+' le pillasteis, pero adivinó lo que había pasado:</p><blockquote>'+x+'</blockquote>']:['Hoy no ha colado nadie','<p>Todos hablaban de esto:</p><blockquote>'+x+'</blockquote><p>'+q+' no tenía ni idea, y se le notó.</p>'];
  return[{t,html:h+'<p><b>'+(pts.length?'Lo que ha ganado hoy cada uno disimulando:':'Y hoy nadie ha ganado puntos con esto.')+'</b></p>',pts}]}

 const con=x=>como===null?x:{...x,p:como};
 Viaje.juego({id:'miente',nombre:MOT,orden:5,SITUACIONES,CLASES,SALIDAS,SENALA,LIBRE,BALA,PREGUNTAS,RONDAS,MINIMO,apoyo,balas,reparte,empieza,carta,fase,opciones,
  nuevo:()=>({ro:{},or:[],vi:{},pr:{},se:{},de:{},...viejoNuevo()}),
  tipos:{
   /* g: quién juega; s: situación; q: quién no se entera (0, nadie); f: la última ronda que había visto quien reparte. Si dos reparten a la vez, vale la primera */
   mesa:{vale:x=>obj(x)&&Array.isArray(x.g)&&x.g.length>=MINIMO&&x.g.length<=7&&x.g.every(persona)&&new Set(x.g).size===x.g.length&&Number.isInteger(x.s)&&x.s>=0&&x.s<SITUACIONES.length&&(x.q===0||x.g.includes(x.q))&&typeof x.f==='string'&&(x.f===''||ID.test(x.f)),
    pasa(s,e,c){const a=abierta(s);if(!e.x.g.includes(e.p)||a&&a.i!==e.x.f)return;if(a)suelta(s,a,c,e);s.ro[e.i]={i:e.i,p:e.p,t:e.t,d:c.d,g:[...e.x.g].sort((x,y)=>x-y),s:e.x.s,q:e.x.q,v:[],fin:'',bala:false,pts:{},cuenta:false};s.or.push(e.i)}},
   /* lo que sigue se guarda aunque la ronda aún no exista: con los relojes desajustados puede parecer anterior. p: en nombre de quién, si se presta el móvil */
   visto:{vale:deR,pasa(s,e){const p=quien(e,s.ro[e.x.i]);if(p)(s.vi[e.x.i]=s.vi[e.x.i]||{})[p]=1}},
   pregunta:{vale:deR,pasa(s,e){const p=quien(e,s.ro[e.x.i]),m=s.pr[e.x.i]=s.pr[e.x.i]||{};if(p)m[p]=Math.min(PREGUNTAS,(m[p]||0)+1)}},
   senala:{vale:deR,pasa(s,e){if(quien(e,s.ro[e.x.i])&&!s.se[e.x.i])s.se[e.x.i]=e.t}},
   /* a: a quién; 0, «aquí nadie sabe nada». El propio manda sobre el puesto por otro */
   dedo:{vale:x=>deR(x)&&(x.a===0||persona(x.a)),pasa(s,e){const p=quien(e,s.ro[e.x.i]),m=s.de[e.x.i]=s.de[e.x.i]||{},su=p===e.p;if(p&&p!==e.x.a&&(su||!(m[p]&&m[p].su)))m[p]={a:e.x.a,su}}},
   /* v: los dedos que había en el móvil que destapa. Valen esos y no otros, y así da igual qué hora tenga cada uno */
   destapa:{vale:x=>deR(x)&&Array.isArray(x.v)&&x.v.length>0&&x.v.length<=7&&x.v.every(y=>Array.isArray(y)&&y.length===2&&persona(y[0])&&(y[1]===0||persona(y[1]))&&y[0]!==y[1])&&new Set(x.v.map(y=>y[0])).size===x.v.length,
    pasa(s,e,c){const r=s.ro[e.x.i];if(!r||r.bala||r.fin&&r.fin!=='nada'||!quien(e,r)||!r.g.includes(e.p)||!e.x.v.every(([p,a])=>r.g.includes(p)&&(a===0||r.g.includes(a))))return;
     const tarde=r.fin==='nada';r.v=e.x.v;r.fin='';if(r.q===0)acaba(s,r,c,e,'trampa');else if(senalado(r.v)===r.q){if(tarde)acaba(s,r,c,e,'pillado');else r.bala=true}else acaba(s,r,c,e,'libre')}},
   bala:{vale:x=>deR(x)&&Number.isInteger(x.o)&&x.o>=0&&x.o<SITUACIONES.length,pasa(s,e,c){const r=s.ro[e.x.i];if(r&&r.bala&&!r.fin&&quien(e,r)===r.q)acaba(s,r,c,e,e.x.o===r.s?'adivina':'pillado')}},
   ...VIEJOS},
  /* al acabar el día, la ronda a medias se deja sin puntos; si ya le habían pillado, se queda sin bala */
  cierra(s,c,d,t){const r=abierta(s);if(r)suelta(s,r,c,{i:r.i,k:'miente.destapa',p:r.p,t});viejoCierra(s,c,d,t)},
  escenas,
  tarjeta(s,c,yo){const r=abierta(s),t=MOT;if(r&&!c.fin){if(!r.g.includes(yo))return{t,x:'Hay una ronda en marcha',toca:false};const f=fase(s,r);
    return f==='habla'?{t,x:(s.vi[r.i]||{})[yo]?'Estáis en plena ronda. Disimula':'Ya han repartido. Mira lo que ha pasado',toca:true}:f==='senala'?{t,x:yo in dedos(s,r)?'Has señalado. Esperando a los demás':'¡Señala al impostor!',toca:!(yo in dedos(s,r))}:{t,x:r.q===yo?'¡Te queda una bala!':'A '+U.nom(r.q)+' le queda una bala',toca:r.q===yo}}
   const q=RONDAS-deHoy(s,c.d);return{t,x:c.fin?'Se acabó disimular':q>0?'Para cuando estéis juntos. Hoy '+(q===1?'queda 1 ronda':'quedan '+q+' rondas')+' con puntos':'Hoy ya no hay más puntos, pero se puede jugar',toca:false}},
  pantalla(s,c,yo){const l=s.or[s.or.length-1];if(l&&l!==ult){ult=l;cambia=false;fuera=new Set(c.gente.filter(p=>!s.ro[l].g.includes(p)))}
   const r=c.fin?null:abierta(s),u=jugadas(s).sort((a,b)=>b.tf-a.tf)[0];
   if(!r){como=null;return(u?fin(s,u,yo):'')+monta(s,c,yo)}
   const p=soy(r,yo),f=fase(s,r);efectos(s,r,f,c);if(!r.g.includes(p))return mirando(s,r,yo);
   return banda(r,yo)+(f==='habla'?habla(s,r,p):f==='senala'?senala(s,r,p):bala(s,r,p)+(p===r.q?'':'<button class="bt" data-a="miente.reparte" data-x="corta">Seguir sin su bala</button>'))},
  haz:{
   silla(x){const p=+x;fuera.has(p)?fuera.delete(p):fuera.add(p);U.pinta()},
   reparte(x,s,c,yo){const g=c.gente.filter(p=>p===yo||!fuera.has(p)),a=abierta(s),ya=()=>{const b=abierta(C_().est.miente);if((b&&b.i)!==(a&&a.i))return U.toast('Ya han repartido otra ronda');U.apunta('miente.mesa',reparte(C_().est.miente,g));scrollTo(0,0)};if(g.length<MINIMO)return U.toast('Hacen falta al menos '+MINIMO+' personas');
    a?U.pregunta(a.bala?'¿Seguir sin su bala?':'¿Dejar esta ronda?',a.bala?U.nom(a.q)+' pierde la bala y se reparte otra ronda.':'Se queda a medias, sin puntos para nadie, y se reparte otra.','Repartir otra',ya):ya()},
   mira(x,s,c,yo){const r=abierta(s);if(!r)return;const p=soy(r,yo);if(!(s.vi[r.i]||{})[p])U.apunta('miente.visto',con({i:r.i}));U.hoja(carta(r,p));document.getElementById('hoja').scrollTop=0},
   pregunta(x,s,c,yo){const r=abierta(s);if(!r)return;U.apunta('miente.pregunta',con({i:r.i}));U.toast('Pregunta en voz alta a quien quieras')},
   senala(x,s,c,yo){const r=abierta(s);if(!r)return;const pr=s.pr[r.i]||{},n=r.g.reduce((a,p)=>a+PREGUNTAS-(pr[p]||0),0),ya=()=>{const b=abierta(C_().est.miente);if(b&&b.i===r.i&&!C_().est.miente.se[r.i])U.apunta('miente.senala',con({i:r.i}))};
    n?U.pregunta('¿A señalar ya?',(n===1?'Queda una pregunta':'Quedan '+n+' preguntas')+' por hacer. Empezará la cuenta atrás en todos los móviles.','¡A señalar!',ya):ya()},
   dedo(x,s,c,yo){const r=abierta(s);if(r)U.apunta('miente.dedo',con({i:r.i,a:+x}))},
   abre(x,s,c,yo){const r=abierta(s);if(!r)return;const falta=r.g.filter(p=>!(p in dedos(s,r))),ya=()=>{const t=C_().est.miente,b=abierta(t);if(b&&b.i===r.i&&!b.bala){como=null;U.apunta('miente.destapa',{i:r.i,v:Object.entries(dedos(t,b)).map(([p,a])=>[+p,a])});scrollTo(0,0)}};
    falta.length?U.pregunta('¿Destapar ya?',(falta.length>1?'Faltan':'Falta')+' por señalar: '+juntos(falta)+'.','Destapar',ya):ya()},
   bala(x,s,c,yo){const r=abierta(s);if(!r)return;U.pregunta('¿Seguro?','Solo tienes una bala: «'+SITUACIONES[+x][0]+'».','Disparar',()=>{const k=con({i:r.i,o:+x});como=null;U.apunta('miente.bala',k);scrollTo(0,0)})},
   presta(x,s,c,yo){const r=abierta(s);if(!r)return;U.elige('¿A quién le dejas el móvil?','Jugará en el tuyo, a escondidas. Luego te lo devuelve.',r.g.filter(p=>p!==yo),p=>{como=p;U.pinta();scrollTo(0,0)})},
   cambia(){cambia=true;U.pinta()},
   devuelve(){como=null;U.pinta();scrollTo(0,0)}},
 });
 /* las cuentas al día: entre que se abre una pregunta y se contesta pueden llegar cosas */
 function C_(){return C}
})();
