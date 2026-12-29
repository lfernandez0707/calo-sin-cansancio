/* La Maldición: toda la familia conoce una norma secreta menos el maldito, que tiene una hora para pillarla. Si no puede, castigo.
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
  ['Cambia tu gorro, bufanda o abrigo con quien te ha maldecido.','Media hora'],
  ['Eres el nuevo rey de Aragón: da tu discurso de Navidad y promete tres cosas a tu pueblo.','Dos minutos'],
  ['Camina a cámara lenta mientras te cantas tú la música de fondo.','Veinte pasos por la acera'],
  ['Eres el muñeco de un ventrílocuo: solo dices lo que te sople al oído quien te ha maldecido.','Cinco minutos'],
  ['Dirige a la familia como una orquesta: cada uno hace un ruido y tú mandas.','Un concierto de un minuto'],
  ['Presenta a la familia como las estrellas de un circo, de uno en uno y con redoble.','Seis artistas'],
  ['Defiende muy en serio que la Tierra es una croqueta y contesta a las preguntas del público.','Dos minutos'],
  ['Con cada palmada de quien te ha maldecido te quedas quieto como una estatua, hasta la siguiente. Nunca al cruzar.','Tres veces'],
  ['Desfila con lo que llevas puesto mientras quien te ha maldecido comenta el modelito.','Ida y vuelta'],
 ];
 /* ---- las normas ---- */
 /* solo hay una clase de maldición, la fuerte. ECHAN: las que echa cada uno al día. FUERTE: el nivel de las cartas de su castigo */
 /* precios de la tienda: subidos el 28 a las 12, pedido por la familia. Lo comprado antes sigue a su precio */
 const SUBE=Date.UTC(2026,11,28,11),NUEVO=Date.UTC(2026,11,28,15,20),/* el escudo, a 15 */BAJA=Date.UTC(2026,11,28,15,23),precio=t=>t>=BAJA?{norma:30,escudo:15,lengua:15}:t>=SUBE?{norma:30,escudo:20,lengua:15}:{norma:10,escudo:ESCUDO,lengua:10};
 /* desde NUEVO, lo que gana quien la echa le duele a la víctima: si no la pilla, pierde. Si la pilla, quien la echó recupera ALGO. Lo echado antes, con las cuentas de antes */
 const PILLA=10,ALGO=10,PIERDE=20,GANA2=20,CUMPLE2=10,NIEGA2=15,CAE2=3,nueva=m=>m.t>=NUEVO,premio=m=>nueva(m)?PILLA:PREMIO,suyo=m=>nueva(m)?GANA2:PREMIO,cada=l=>nueva(l)?CAE2:CAE;
 const PREMIO=10,CUMPLE=8,NIEGA=15,ECHAN=1,FUERTE=2,/* desde REPITE, quien ya ha echado una puede echar más el mismo día; la víctima sigue recibiendo una como mucho */REPITE=Date.UTC(2026,11,28,16,55),/* desde SEGUIDA, a la misma persona le pueden caer las que sean, pero no dos seguidas; ult: a quién le cayó la última */SEGUIDA=Date.UTC(2026,11,28,17,40),libre=(s,a,t)=>t>=SEGUIDA?s.ult!==a:!s.recN[a],echan=t=>t>=REPITE?99:ECHAN,INTENTOS=3,CHIVA=6,CHIVO=Date.UTC(2026,11,28,17,56),PASALA=10,CAE=2,CAEN=10;
 /* [cómo se llama, lo que lee el maldito, la frase que tiene que usar] */
 const JUEGO={
  caja:['La caja','Pregunta a quien quieras. Unas cosas caben y otras no. ¿De qué depende?','«¿Cabe un zapato en la caja?»'],
  maleta:['La maleta','Di qué te llevas y te dirán si puedes venir. ¿Qué hay que hacer para que te dejen?','«Me voy de viaje y me llevo…»'],
  bar:['El bar','Pide a quien quieras. A veces te lo ponen y a veces «no queda». ¿De qué depende?','«Ponme un café»'],
  mal:['El mal raro','Todos han cogido el mismo mal. Hazles preguntas fáciles sobre su vida y descubre qué les pasa.','«¿Tú llevas gafas?»'],
  raro:['Algo haces','Haces algo sin darte cuenta y a los demás les pasa algo raro. ¿Qué es lo que lo provoca?','«¿Es cuando yo…?»'],
  /* en las que pasa algo alrededor no hay que preguntar nada. propia: la que escribe quien la echa */
  pum:['¡Pum!','Pide que disparen. Señalarán a alguien con el dedo, pero casi nunca muere el señalado. ¿Cómo se sabe quién?','«¿Quién ha muerto?»'],
  magia:['Magia negra','Uno se aleja y tú eliges un objeto. Al volver, siempre lo adivina. ¿Cómo lo hace?','«Ya puedes volver»'],
  ladron:['El ladrón','Han robado una cartera. Pregunta quién ha sido: cada vez será otro. ¿Cómo lo saben?','«¿Quién ha robado la cartera?»'],
  corona:['La corona','Alguien lleva una corona invisible que cambia de cabeza. ¿Cómo saben quién la lleva?','«¿Quién lleva la corona?»'],
  anillo:['El anillo','Alguien esconde un anillo. Pregunta quién: todos dirán el mismo nombre. ¿Cómo lo saben?','«¿Quién tiene el anillo?»'],
  fantasma:['El fantasma','Hay un fantasma detrás de alguien. Todos lo ven menos tú. ¿Cómo saben dónde está?','«¿Dónde está el fantasma?»'],
  bomba:['La bomba','Pide que la enciendan. Contarán tres, dos, uno… y explotará alguien. ¿A quién le toca?','«Enciende la bomba»'],
  mente:['Leer la mente','Uno se aleja y tú eliges a una persona. Al volver, siempre sabe quién es. ¿Cómo lo hace?','«Ya puedes volver»'],
  numero:['El número','Alguien coloca unos palillos: forman un número del 0 al 10. ¿Cómo se lee?','«¿Qué número es?»'],
  estatua:['Las estatuas','De repente, todos se quedan congelados unos segundos. ¿Qué lo provoca?','Haz vida normal, con los ojos bien abiertos'],
  eco:['El eco','Hay eco en las respuestas. ¿Qué se repite, y quién lo hace?','Haz vida normal, con los ojos bien abiertos'],
  viajero:['El objeto viajero','Hay un objeto que va cambiando de manos. ¿Cuál es, y qué hace que se mueva?','Haz vida normal, con los ojos bien abiertos'],
  publico:['El público','De vez en cuando, todos aplauden. ¿Qué lo provoca?','Haz vida normal, con los ojos bien abiertos'],
  usted:['De usted','Unas veces te hablan de tú y otras de usted. ¿De qué depende?','Haz vida normal, con los ojos bien abiertos'],
  abece:['La cadena','Todas las frases que te dicen siguen un orden. ¿Cuál?','Haz vida normal, con los ojos bien abiertos'],
  secreto:['Los cuchicheos','De pronto, dos se ponen a cuchichear. ¿Qué lo provoca?','Haz vida normal, con los ojos bien abiertos'],
  espejo:['El espejo','Alguien te imita, y no siempre es la misma persona. ¿A quién le toca?','Haz vida normal, con los ojos bien abiertos'],
  musical:['El musical','Algunas respuestas te llegan cantadas. ¿De qué depende?','Haz vida normal, con los ojos bien abiertos'],
  techo:['El techo','De golpe, todos miran al techo. ¿Qué lo provoca?','Haz vida normal, con los ojos bien abiertos'],
  brindis:['El brindis','Brindan por las cosas más absurdas. ¿Qué lo provoca?','Haz vida normal, con los ojos bien abiertos'],
  verdad:['Verdad o mentira','Haz preguntas de sí o no a unos y a otros. Unos dicen la verdad y otros mienten. ¿De qué depende?','«¿Hoy es lunes?»'],
  tesoro:['El tesoro','Alguien esconde un tesoro. Pregunta quién a unos y a otros: el nombre irá cambiando. ¿Cómo lo saben?','«¿Quién tiene el tesoro?»'],
  voz:['Solo contesta uno','Preguntes lo que preguntes, solo te contesta una persona. ¿Cómo saben a quién le toca?','«¿Alguien me escucha?»'],
  precio:['¿Cuánto cuesta?','Señala cualquier cosa y pregunta el precio a unos y a otros. ¿De dónde sale el número?','«¿Cuánto cuesta esto?»'],
  tiempo:['El tiempo','Pregunta a unos y a otros qué tiempo hace. Para unos hace sol y para otros llueve. ¿De qué depende?','«¿Qué tiempo hace?»'],
  novios:['Los novios','Hay dos enamorados en secreto, y la pareja va cambiando. ¿Cómo saben quiénes son?','«¿Quiénes son los novios?»'],
  animal:['El zoo','Pregunta a cualquiera qué animal es. A la misma persona le puede cambiar. ¿De qué depende?','«¿Qué animal eres?»'],
  color:['El color','Pregunta a cualquiera de qué color es hoy. Le puede cambiar. ¿De dónde lo saca?','«¿De qué color eres hoy?»'],
  propia:['Obra de autor','Pasa algo raro a tu alrededor. ¿Qué lo provoca?','Haz vida normal, con los ojos bien abiertos'],
 };
 /* [juego, la norma, cómo se hace bien]. El número se guarda en los móviles: no cambiar el orden */
 const NORMAS=[
  ['caja','Una vez cabe y la siguiente no, diga lo que diga.','Da igual quién conteste: acordaos de lo último que se dijo.'],
  ['caja','Cabe si le pregunta a alguien que tiene a su izquierda. A su derecha, no.','Cuenta la izquierda de él, no la vuestra. De frente, no cabe.'],
  ['maleta','La cosa tiene que empezar por la última letra de la cosa anterior.','Quien juegue sigue la cadena: zapato, oso, orquesta… La primera siempre vale.'],
  ['bar','Se lo ponéis si pide con cuatro palabras o más.','«Ponme un café», no queda. «Ponme un café solo», ahora mismo.'],
  ['pum','Muere la persona a la que apuntan los pies de quien dispara.','Con el dedo se señala a otra, para despistar. Los pies se colocan antes de disparar.'],
  ['numero','Es el número de letras de la primera palabra que diga al preguntar.','«¿Qué número es?», el 3. «Venga, ¿cuál es?», el 5.'],
  ['magia','El bueno es el único que se señala con «¿y este?». Los demás, con «¿es este?».','Quien se aleja lo sabe. Otro pregunta por varias cosas, y el bueno nunca va el primero.'],
  ['mal','Decís la verdad si os llama por vuestro nombre. Si no, mentís siempre.','«Elena, ¿tienes hermanos?», verdad. «¿Y tú?», mentira.'],
  ['raro','Si cruza los brazos o las piernas, vosotros los descruzáis. Y al revés.','Despacio y sin mirarle, uno detrás de otro.'],
  ['raro','Cuando diga «no», el siguiente que hable mete un animal en la frase.','«No, por ahí no.» «Pues yo vi una cabra por allí.»'],
  ['pum','Muere la primera persona que habla después del disparo.','Quien dispara se calla y espera. En cuanto alguien hable, esa ha muerto. Aunque sea @.'],
  ['pum','Muere la última persona que habló antes del disparo.','El dedo señala a cualquiera. Esperad a que hable alguien y disparad.'],
  ['ladron','El ladrón es quien tiene una mano en la cara o en el pelo.','Que haya una sola persona rascándose, y os vais turnando.'],
  ['corona','La lleva quien está a la derecha del que contesta.','Cuenta la derecha del que contesta, no la de @. Que conteste cada vez uno distinto.'],
  ['anillo','Lo tiene quien está de brazos cruzados.','Que solo los cruce uno cada vez, y os vais turnando.'],
  ['fantasma','Está detrás de la última persona que se ha reído.','Si hace rato que no se ríe nadie, que se ría uno de vosotros.'],
  ['bomba','Explota quien está más cerca del que cuenta.','Quien cuenta se cambia de sitio antes, con disimulo.'],
  ['mente','Quien pregunta «¿quién es?» se pone en la misma postura que la persona elegida.','Uno se aleja y @ elige a alguien. Al volver, compara brazos, piernas y manos.'],
  ['magia','El objeto elegido es el que se señala justo después de algo negro.','Uno se aleja y @ elige un objeto. Otro va señalando varios: «¿es este?».'],
  ['numero','Es el número de dedos que deja a la vista quien coloca los palillos.','Los palillos dan igual. La mano, en la mesa o en la pierna, como si nada.'],
  ['estatua','Cuando @ se toca la cara o el pelo, os congeláis tres segundos.','A media frase o con la comida en el aire. Luego seguís como si nada.'],
  ['eco','Quien contesta a @ empieza repitiendo la última palabra que ha oído.','«¿Vamos al hotel?» «Hotel, sí, buena idea.» Sin reírse.'],
  ['viajero','Cada vez que @ se ríe, un objeto cambia de manos.','Elegid una servilleta, un mechero o un gorro. Pasadlo a la vista de todos, sin decir nada.'],
  ['publico','Cuando @ dice un número, todos aplaudís.','Vale una hora, un precio o «dos cafés». Un aplauso corto y seguís hablando.'],
  ['usted','Si @ te mira a los ojos, le hablas de usted. Si no, de tú.','«¿Quiere usted pan?» «Toma, pan.» Con toda la educación del mundo.'],
  ['abece','Cada frase que le decís a @ empieza por la letra siguiente: A, B, C…','«Ahora voy.» «Bueno, vale.» «Claro.» Entre todos. Si os perdéis, volved a la A.'],
  ['secreto','Cuando @ mira el móvil, dos de vosotros os ponéis a cuchichear.','Tapaos la boca, como si fuera algo gordo. Paráis en cuanto lo suelte.'],
  ['espejo','Imita a @ quien está a su izquierda.','La postura, las manos, todo. Si alguien se cambia de sitio, cambia quien imita.'],
  ['musical','Si @ dice «no», le contestáis cantando.','Una frase corta, con cualquier canción. Si no lo dice, habláis normal.'],
  ['techo','Cuando alguien dice el nombre de @, todos miráis al techo.','Decidlo de vez en cuando. Dos segundos mirando arriba y ya está.'],
  ['brindis','Cuando @ deja algo en la mesa, alguien propone un brindis absurdo.','«¡Por los calcetines!» Vale un vaso, el móvil o el tenedor. Sin vasos, chocad las manos.'],
  ['verdad','Dice la verdad quien está sentado. Miente quien está de pie.','Levantaos y sentaos de vez en cuando, con alguna excusa.'],
  ['verdad','Dice la verdad quien tiene algo en la mano. Con las manos vacías, miente.','Un vaso, el móvil, una servilleta: vale cualquier cosa.'],
  ['verdad','Dice la verdad quien lleva gafas. Miente quien no las lleva.','Id pasándoos unas gafas, para que vaya cambiando.'],
  ['verdad','Dice la verdad quien tiene las piernas cruzadas. Los demás mienten.','Cambiad de postura entre pregunta y pregunta.'],
  ['verdad','Dice la verdad quien está a la derecha de @. A su izquierda, mienten.','Si alguien está justo enfrente, que conteste otro.'],
  ['verdad','Miente quien mira a @ a los ojos. Dice la verdad quien mira a otro lado.','Justo al revés de lo que parece. No lo exageréis.'],
  ['tesoro','Lo tiene quien está enfrente del que contesta.','Cada uno dice a quien tiene delante, así que cambia según a quién pregunte @.'],
  ['tesoro','Lo tiene quien está más lejos de @.','Moveos de vez en cuando para que cambie. Puede ser el mismo que contesta.'],
  ['tesoro','Lo tiene la última persona que ha bebido.','Atentos a los vasos. Si nadie bebe, que beba uno de vosotros.'],
  ['tesoro','Lo tiene quien está con el móvil en la mano.','Que solo lo tenga una persona cada vez, y os vais turnando.'],
  ['tesoro','Lo tiene quien está más cerca de la puerta.','Si vais por la calle, quien va primero.'],
  ['tesoro','Lo tiene la última persona que se ha levantado de la silla.','De uno en uno: a por agua, al baño, a estirar las piernas.'],
  ['voz','Solo contesta quien está más cerca de @.','Los demás, como si no oyerais. Cuando @ se mueve, cambia quien contesta.'],
  ['voz','Contestáis por turnos, siempre hacia la derecha.','Después de uno, la persona que tiene a su derecha. Los demás, como si no oyerais.'],
  ['voz','Solo contesta quien no está mirando a @.','Si estáis mirando todos, silencio, hasta que uno aparta la vista y contesta.'],
  ['voz','Contestáis por edad: del más joven al mayor, y vuelta a empezar.','Cada vez uno. Los demás, como si no oyerais.'],
  ['voz','Solo contesta quien tiene las dos manos a la vista.','Los demás, en los bolsillos o debajo de la mesa. Que solo las enseñe uno.'],
  ['precio','Cuesta tantos euros como letras tiene el nombre del que contesta.','Joel, 4. Elena, 5. Carmen, 6. Gerardo, 7. Que conteste cada vez uno distinto.'],
  ['precio','Cuesta tantos euros como vasos y botellas tiene cerca el que contesta.','Si no tiene ninguno, es gratis. Moved los vasos de vez en cuando.'],
  ['precio','Cuesta tantos euros como personas hay de pie.','Si estáis todos sentados, es gratis. Levantaos y sentaos.'],
  ['tiempo','Sol si el que contesta tiene las manos a la vista. Si las esconde, lluvia.','Debajo de la mesa, en los bolsillos o detrás: todo eso es lluvia.'],
  ['tiempo','Llueve para quien lleva puesto el abrigo o la chaqueta. Para los demás, sol.','Poneos y quitaos algo de vez en cuando.'],
  ['tiempo','Sol para quien está tocando a otra persona. Para los demás, lluvia.','Basta un codo, un hombro o un pie. Con disimulo.'],
  ['novios','Son las dos personas que están a los lados del que contesta.','Cambia según a quién le pregunte. Uno de los dos puede ser @.'],
  ['novios','Son las dos personas que están en la misma postura.','Copiaos de dos en dos: brazos cruzados, mano en la barbilla, piernas estiradas…'],
  ['novios','Son las dos últimas personas que han hablado, sin contar a quien contesta.','Dejad que hable la gente antes de contestar. Puede ser @.'],
  ['animal','De pie, jirafa. Sentado, rana. Apoyado en algo, gato.','Cambiad de postura para que cambie el animal.'],
  ['animal','Con el móvil en la mano, mono. Con comida o bebida, camello. Con nada, pez.','Coged y soltad cosas entre pregunta y pregunta.'],
  ['color','Es el color de la ropa de quien está a la derecha del que contesta.','Cuenta la parte de arriba. Si cambiáis de sitio, cambia el color.'],
  ['color','Es el color de lo último que ha tocado el que contesta.','Tocad algo con disimulo antes de contestar.'],
  ['estatua','Cuando suena un móvil, os congeláis tres segundos.','El de cualquiera. Si no suena ninguno, que uno haga sonar el suyo.'],
  ['techo','Cuando alguien se levanta o se sienta, todos miráis al techo.','Dos segundos mirando arriba y seguís hablando.'],
  ['publico','Cuando pasa un desconocido por vuestro lado, todos aplaudís.','Un camarero, un vecino, quien sea. Aplauso corto y seguís hablando.'],
  ['brindis','Cuando bebe alguien que no es @, otro propone un brindis absurdo.','«¡Por los semáforos!» Si bebe @, no pasa nada.'],
  ['musical','Contesta cantando quien tiene algo en la mano. Los demás, hablando.','Una frase corta, con cualquier canción.'],
  ['usted','Quien está de pie le habla a @ de usted. Quien está sentado, de tú.','«Siéntese usted, por favor.» Levantaos de vez en cuando.'],
  ['eco','Quien está a la derecha de @ repite la última palabra que ha dicho @.','Bajito, como un eco. Los demás habláis normal.'],
  ['secreto','Cuando alguien coge comida, otros dos se ponen a cuchichear.','Mirando de reojo a @. Paráis cuando se la coma.'],
  ['viajero','Cada vez que alguien dice «vale», un objeto cambia de manos.','Elegid una servilleta, un mechero o un gorro. Pasadlo a la vista de todos.'],
  ['espejo','Imita a @ la última persona que ha hablado.','La postura y las manos. En cuanto habla otro, le toca a ese.'],
  ['ladron','El ladrón es quien tiene los pies cruzados.','Que haya una sola persona cada vez, y os vais turnando.'],
  ['corona','La lleva quien tiene la cabeza más alta en ese momento.','Si estáis sentados, basta con que uno se levante o se estire.'],
  ['bomba','Explota quien está a la izquierda del que cuenta.','Que cada vez cuente uno distinto. Puede tocarle a @.'],
  ['fantasma','Está detrás de la última persona que ha tocado su móvil.','Miradlo por turnos, como quien ve la hora.'],
  ['anillo','Lo tiene quien tiene las manos juntas.','Que solo las junte uno cada vez, y os vais turnando.'],
  ['mente','Es la primera persona que habla cuando vuelve quien se había ido.','Uno se aleja y @ elige a alguien. Al volver, la persona elegida suelta cualquier cosa.'],
  ['pum','Muere quien está a la derecha del que dispara.','El dedo señala a otro. Que dispare cada vez uno distinto. Puede tocarle a @.'],
 ];
 /* las que se ofrecen: primero las que dependen de quien contesta, de dónde está cada uno o de lo que pasa alrededor; las de LUEGO, que miran lo que dice la víctima, cuando se acaben. Las de adivinar si vale o no vale se quitaron el 28 */
 const LUEGO=[4,11,18,19,21,23,25,28],SALEN=[...NORMAS.keys()].filter(k=>k>9&&!LUEGO.includes(k));
 const PALABRAS=['vale','bueno','pues','frío','no','yo','mira','luego','claro','ahora','comer','foto','móvil','hotel','venga','espera','gracias','perdón','verdad','nada','calle','aquí','hambre','qué'];
 const E=x=>typeof U==='object'?U.esc(x):String(x),nm=p=>typeof U==='object'?U.nom(p):'#'+p,HEX=/^[0-9a-f]{12}$/,nivel=k=>Math.floor(k/POR),puntos=n=>`${n} ${n===1?'punto':'puntos'}`,esId=x=>typeof x==='string'&&HEX.test(x);
 /* el castigo que es con otra persona es siempre con quien echó la maldición, y sale su nombre. Si se lo han pasado justo a quien la echó, con quien se lo pasó */
 const CON='quien te ha maldecido',amo=m=>m.de===m.a&&m.pasado?m.pasado:m.de,dosEn=m=>CARTAS[m.k][0].includes(CON),carta=(m,k=m.k)=>CARTAS[k][0].replace(CON,nm(amo(m)));
 const vivas=(s,p)=>Object.values(s.M).filter(m=>m.fin===''&&(p===undefined||m.a===p)),hoy=(o,p)=>o[p]||0,
  /* la norma de una maldición: [juego, norma, cómo se hace]. En los textos, @ es la víctima. k -1: escrita por quien la echó, con su pista si la puso */
  lim=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';'),nor=m=>m.k<0?['propia',lim(m.x),m.y?`La pista que lee ${nm(m.a)}: «${lim(m.y)}»`:`${nm(m.a)} no tiene pista.`]:NORMAS[m.k].map((t,i)=>i?t.replace(/@/g,nm(m.a)):t),/* a quién más se le oculta la norma, aparte de la víctima: lo decide quien la echa. Siempre queda al menos un cómplice */oculto=(m,p)=>!!m.o&&m.o.includes(p),ocultos=m=>new Intl.ListFormat('es').format(m.o.map(nm)),jue=m=>{const j=JUEGO[nor(m)[0]];return m.k<0&&m.y?[j[0],lim(m.y),j[2]]:j},cabe=(t,a,b)=>typeof t==='string'&&t.trim().length>=a&&t.length<=b,
  paga=(s,c,p,n,q)=>{const v=c.suma(p,n,q),N=s.neto[c.d]=s.neto[c.d]||{};N[p]=(N[p]||0)+v;return v};
 /* las cartas echadas con la primera versión siguen a su precio de entonces */
 const gana=m=>m.castigo?m.nu?CUMPLE2:CUMPLE:GANA[m.n],multa=m=>m.castigo?m.nu?NIEGA2:NIEGA:PAGA[m.n];
 const acaba=(s,c,m,fin,quien)=>{m.fin=fin;m.quien=quien;
  if(fin==='hecha')paga(s,c,m.a,gana(m),'Maldición cumplida');
  /* quien la echó recupera lo suyo de lo que paga el otro: nunca más de lo que se ha cobrado de verdad */
  if(fin==='negada'){m.cobro=-paga(s,c,m.a,-multa(m),'Maldición sin cumplir');paga(s,c,m.de,Math.min(m.pag,m.cobro),'Maldición sin cumplir');s.cobarde[m.a]=1}
  if(fin==='nada')paga(s,c,m.de,m.pag,'Maldición devuelta')};
 /* la que le echaron a Elena el 28 hacia las seis y media se quitó a petición de quien la echó: como si no se hubiera echado. La norma no vuelve a salir, porque ya la saben */
 const QUITA=[Date.UTC(2026,11,28,17,11),Date.UTC(2026,11,28,17,44)];
 /* ---- las cuentas de las normas ---- */
 const viva=s=>Object.values(s.N).find(m=>m.fin===''),/* pau: desde cuándo está en pausa. Al seguir, m.t se mueve lo que haya durado; en pausa no se acaba la hora */pasada=(m,t)=>!m.pau&&t>=m.t+HORA,queda=m=>m.t+HORA-m.pau,normaTxt=m=>`<b>${nor(m)[1]}</b>`;
 /* el castigo: una de las cartas de su nivel que no haya salido. Sale del apunte, para que no cambie al recontar */
 /* desde ELIGE, quien la echó escoge el castigo entre tres al azar de los 42 y tiene diez minutos; si no lo hace, se queda el primero */
 const ELIGE=Date.UTC(2026,11,28,16),PIENSA=6e5,eligiendo=(m,t)=>!!m.ops&&!m.elegida&&m.fin===''&&t<m.te+PIENSA;
 const castiga=(s,c,m,a,de,t,rebote)=>{const nuevo=t>=ELIGE,ops=nuevo?Viaje.mezcla(c.cod+'/castigos/'+m.i,CARTAS.length).sort((a,b)=>!!s.usadas[a]-!!s.usadas[b]).slice(0,3):null;const z=Viaje.sorteo(c.cod+'/castigo/'+m.i,POR),l=[...Array(POR).keys()].map(i=>(z+i)%POR+m.n*POR),k=nuevo?ops[0]:l.find(k=>!s.usadas[k])??l[0];s.usadas[k]=s.usadas[k]||{de0:de,d:c.d};s.M[m.i]={i:m.i,k,n:m.n,de,a,pag:0,t,d:c.d,fin:'',lista:false,rebote,cobro:0,castigo:true,nu:nueva(m),hasta:m.t+HORA,...ops?{ops,te:t}:{}}};
 /* solo una persona maldita a la vez: desde que se la echan hasta que la pilla, cumple el castigo o pasa la hora. {a, hasta} o nada */
 const ocupa=(s,t)=>{const v=viva(s),m=v&&!pasada(v,t)?{a:v.a,hasta:v.t+HORA,pau:v.pau?queda(v):0}:Object.values(s.M).find(m=>m.nu&&m.fin===''&&t<m.hasta);return m&&{a:m.a,hasta:m.hasta,pau:m.pau||0}};
 const cierraN=(s,c,m,fin,t,sinCastigo)=>{m.fin=fin;m.tf=t;
  if(fin==='pillada'){paga(s,c,m.a,premio(m),'Norma pillada');if(nueva(m))paga(s,c,m.de,Math.min(ALGO,m.pag),'Maldición pillada')};
  if(fin==='perdida'){paga(s,c,m.de,m.pag,'Maldición devuelta');paga(s,c,m.de,suyo(m),'Maldición sin pillar');if(nueva(m))m.pierde=-paga(s,c,m.a,-PIERDE,'Norma sin pillar');if(!sinCastigo)castiga(s,c,m,m.a,m.de,t,false)}
  if(fin==='nada'||fin==='chivada')paga(s,c,m.de,m.pag,'Maldición devuelta')};
 const valeN=x=>Number.isInteger(x.k)&&x.k>=0&&x.k<NORMAS.length||x.k===-1&&cabe(x.x,8,140)&&(x.y===undefined||cabe(x.y,0,100));
 const normaDe=(s,c,x)=>{const m=s.N[x];return m&&m.d===c.d&&m.fin===''?m:null};
 /* de quién es la maldición x, si sigue viva y es de hoy */
 const una=(s,c,x)=>{const m=s.M[x];return m&&m.d===c.d&&m.fin===''?m:null};

 Viaje.juego({id:'maldito',nombre:'La Maldición',orden:4,aparte:true,CARTAS,
  /* M: maldiciones por apunte. echadas, recibidas, escudo y cobarde son del día */
  nuevo:()=>({N:{},ult:0,normas:{},echaN:{},recN:{},L:{},ataN:{},recL:{},M:{},usadas:{},neto:[],escudos:[],echadas:{},recibidas:{},par:{},escudo:{},cobarde:{}}),
  tipos:{
   echa:{vale:x=>!!x&&typeof x==='object'&&Number.isInteger(x.c)&&x.c>=0&&x.c<CARTAS.length&&G.includes(x.a),
    pasa(s,e,c){const{c:k,a}=e.x,p=e.p,n=nivel(k);if(a===p||!c.gente.includes(a)||s.usadas[k]||s.cobarde[p]||hoy(s.echadas,p)>=ECHA||hoy(s.recibidas,a)>=RECIBE||s.par[p+'/'+a]||!c.pts[p])return;
     s.usadas[k]={de0:p,d:c.d};s.echadas[p]=hoy(s.echadas,p)+1;s.par[p+'/'+a]=1;const pag=-paga(s,c,p,-CUESTA[n],'Maldición'),m={i:e.i,k,n,de:p,a,pag,t:e.t,d:c.d,fin:'',lista:false,rebote:false,cobro:0},que=`<b>«${CARTAS[k][0]}»</b>`;
     if(s.escudo[a]===1){s.escudo[a]=2;const r=Viaje.sorteo(c.cod+e.i,REBOTA)===0;s.escudos.push({de:p,a,k,rebote:r,d:c.d});
      if(!r)return c.noticia(e,`ha querido maldecir a ${nm(a)}, pero llevaba escudo`);
      /* rebota: ahora el maldito es quien la echó. No recupera nada si no la hace */
      m.a=p;m.de=a;m.pag=0;m.rebote=true;s.M[e.i]=m;return c.noticia(e,`ha querido maldecir a ${nm(a)} y le ha rebotado: ${que}`)}
     s.recibidas[a]=hoy(s.recibidas,a)+1;s.M[e.i]=m;c.noticia(e,`ha maldecido a ${nm(a)}: ${que}`)}},
   escudo:{vale:x=>x===0,pasa(s,e,c){const v=precio(e.t).escudo;if(s.escudo[e.p]||c.pts[e.p]<v)return;s.escudo[e.p]=1;paga(s,c,e.p,-v,'Escudo')}},
   /* el maldito dice que ya está; falta un testigo */
   lista:{vale:esId,duda:true,dice:()=>'dice que ya ha cumplido su maldición',pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a!==e.p||m.lista)return;m.lista=true;c.noticia(e,this.dice())}},
   hecha:{vale:esId,duda:true,dice(e,c){const m=c.est.maldito.M[e.x];return`da por cumplida la maldición${m?' de '+nm(m.a):''}`},pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a===e.p)return;acaba(s,c,m,'hecha',e.p);c.noticia(e,this.dice(e,c))}},
   niega:{vale:esId,pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.a!==e.p)return;acaba(s,c,m,'negada',e.p);c.noticia(e,`se ha negado a cumplir su maldición${m.cobro?` y paga ${puntos(m.cobro)}`:''}`,{pts:0})}},
   /* ---- normas ---- */
   lanza:{vale:x=>!!x&&typeof x==='object'&&valeN(x)&&(x.o===undefined||Array.isArray(x.o)&&x.o.length<=G.length&&x.o.every(p=>G.includes(p)))&&G.includes(x.a),
    pasa(s,e,c){const{k,a}=e.x,p=e.p,n=FUERTE,v=viva(s);if(a===6&&e.t>=QUITA[0]&&e.t<QUITA[1]){s.normas[k]=1;return}if(a===p||c.gente.length<3||!c.gente.includes(a)||s.normas[k]||s.cobarde[p]||hoy(s.echaN,p)>=echan(e.t)||!libre(s,a,e.t)||!c.pts[p]||v&&!pasada(v,e.t)||e.t>=NUEVO&&ocupa(s,e.t))return;
     if(v)cierraN(s,c,v,'perdida',e.t);
     s.echaN[p]=hoy(s.echaN,p)+1;s.recN[a]=1;s.ult=a;const m={i:e.i,k,n,de:p,a,pag:-paga(s,c,p,-precio(e.t).norma,'Maldición'),t:e.t,d:c.d,fin:'',fallos:0,uf:0,visto:{[p]:1},o:(e.x.o||[]).filter((q,i,l)=>q!==a&&q!==p&&c.gente.includes(q)&&l.indexOf(q)===i).slice(0,c.gente.length-3),...k<0?{x:e.x.x.trim(),y:(e.x.y||'').trim()}:{}};
     if(s.escudo[a]===1){s.escudo[a]=2;const r=Viaje.sorteo(c.cod+e.i,REBOTA)===0;s.escudos.push({de:p,a,k:0,rebote:r,d:c.d});
      if(!r)return c.noticia(e,`ha querido maldecir a ${nm(a)}, pero llevaba escudo`);
      castiga(s,c,m,p,a,e.t,true);return c.noticia(e,`ha querido maldecir a ${nm(a)} y le ha rebotado: se lleva un castigo`)}
     if(k>=0)s.normas[k]=1;s.N[e.i]=m;c.noticia(e,`ha maldecido a ${nm(a)} con <b>${jue(m)[0]}</b>`)}},
   /* quien la echó la cambia por otra, sin pagar: la víctima tiene la hora entera y los cómplices tienen que volver a mirar. cam: cuántas veces ha cambiado */
   cambia:{vale:x=>!!x&&typeof x==='object'&&esId(x.i)&&valeN(x),pasa(s,e,c){const m=normaDe(s,c,e.x.i),k=e.x.k;if(!m||m.de!==e.p||pasada(m,e.t)||s.normas[k])return;
     if(k>=0)s.normas[k]=1;m.k=k;m.x=k<0?e.x.x.trim():undefined;m.y=k<0?(e.x.y||'').trim():undefined;m.t=e.t;if(m.pau)m.pau=e.t;m.cam=(m.cam||0)+1;m.visto={[e.p]:1};m.fallos=0;m.uf=0;c.noticia(e,`cambia la maldición de ${nm(m.a)} por <b>${jue(m)[0]}</b>, con la hora entera`)}},
   /* para comer, por ejemplo. La para cualquiera menos la víctima y la sigue cualquiera */
   pausa:{vale:esId,pasa(s,e,c){const m=normaDe(s,c,e.x);if(!m||m.a===e.p||m.pau||pasada(m,e.t))return;m.pau=e.t;c.noticia(e,`pone en pausa la maldición de ${nm(m.a)}`)}},
   sigue:{vale:esId,pasa(s,e,c){const m=normaDe(s,c,e.x);if(!m||!m.pau)return;m.t+=e.t-m.pau;m.pau=0;c.noticia(e,`reanuda la maldición de ${nm(m.a)}`)}},
   visto:{vale:esId,pasa(s,e,c){const m=s.N[e.x];if(m&&m.a!==e.p)m.visto[e.p]=1}},
   /* dos cómplices apuntan el mismo fallo: con menos de 45 segundos entre los dos, es uno */
   falla:{vale:esId,pasa(s,e,c){const m=normaDe(s,c,e.x);/* en las nuevas, los intentos que quiera */if(!m||nueva(m)||m.a===e.p||pasada(m,e.t)||m.uf&&e.t-m.uf<45e3)return;m.uf=e.t;if(++m.fallos<INTENTOS)return;cierraN(s,c,m,'perdida',e.t);c.noticia(e,`cuenta el tercer fallo de ${nm(m.a)}. La norma era: ${normaTxt(m)}`)}},
   pilla:{vale:esId,duda:true,dice(e,c){const m=c.est.maldito.N[e.x];return m?`dice que ${nm(m.a)} ha pillado la norma`:'dice que han pillado la norma'},pasa(s,e,c){const m=normaDe(s,c,e.x);if(!m||m.a===e.p||!m.pau&&e.t>m.t+HORA+6e5)return;cierraN(s,c,m,'pillada',e.t);c.noticia(e,`${this.dice(e,c)}: ${normaTxt(m)}`)}},
   rinde:{vale:esId,pasa(s,e,c){const m=normaDe(s,c,e.x);if(!m||m.a!==e.p&&!pasada(m,e.t))return;cierraN(s,c,m,'perdida',e.t);c.noticia(e,`${m.a===e.p?'se rinde':`avisa de que a ${nm(m.a)} se le ha acabado la hora`}. La norma era: ${normaTxt(m)}`)}},
   chiva:{vale:x=>!!x&&typeof x==='object'&&esId(x.i)&&G.includes(x.p),pasa(s,e,c){const m=normaDe(s,c,e.x.i),p=e.x.p;if(!m||m.de!==e.p||p===m.a||p===m.de||!c.gente.includes(p))return;
     /* desde CHIVO, se le quita a la víctima y le cae a quien se chivó, con otra norma y la hora entera. Lo que pagó quien la echó pasa a la nueva */
     const k=e.t>=CHIVO?[...Viaje.mezcla(c.cod+'/chivo/'+e.i,SALEN),...LUEGO].find(k=>!s.normas[k]):undefined;if(k!==undefined){m.fin='chivada';m.tf=e.t;s.normas[k]=1;s.ult=p;s.recN[p]=1;s.N[e.i]={i:e.i,k,n:FUERTE,de:m.de,a:p,pag:m.pag,t:e.t,d:c.d,fin:'',fallos:0,uf:0,visto:{},chivo:m.a,o:m.o.filter(q=>q!==p)};return c.noticia(e,`pilla a ${nm(p)} chivándose: ${nm(m.a)} se libra y la maldición le cae a ${nm(p)}, con otra norma`)}
     cierraN(s,c,m,'chivada',e.t);paga(s,c,p,-CHIVA,'Chivato');c.noticia(e,`acusa a ${nm(p)} de chivarse: la maldición de ${nm(m.a)} se deshace`)}},
   /* el castigo se le pasa a otro, una vez */
   pasala:{vale:x=>!!x&&typeof x==='object'&&esId(x.i)&&G.includes(x.a),pasa(s,e,c){const m=una(s,c,e.x.i),a=e.x.a;if(!m||m.a!==e.p||!m.castigo||m.pasado||m.lista||a===e.p||!c.gente.includes(a)||vivas(s,a).length||c.pts[e.p]<PASALA)return;paga(s,c,e.p,-PASALA,'Pásala');m.pasado=e.p;m.a=a;m.t=e.t;c.noticia(e,`le pasa su castigo a ${nm(a)}`)}},
   ata:{vale:x=>!!x&&typeof x==='object'&&G.includes(x.a)&&Number.isInteger(x.w)&&x.w>=0&&x.w<PALABRAS.length,pasa(s,e,c){const{a,w}=e.x,p=e.p;if(a===p||!c.gente.includes(a)||s.ataN[p]||s.recL[a]||c.pts[p]<precio(e.t).lengua)return;s.ataN[p]=1;s.recL[a]=1;paga(s,c,p,-precio(e.t).lengua,'Lengua atada');s.L[e.i]={i:e.i,de:p,a,w,t:e.t,d:c.d,n:0,gana:0,u:0};c.noticia(e,`le ata la lengua a ${nm(a)}: una hora sin decir <b>«${PALABRAS[w]}»</b>`)}},
   cae:{vale:esId,pasa(s,e,c){const l=s.L[e.x];if(!l||l.d!==c.d||e.p===l.a||e.t>l.t+HORA||l.n>=CAEN||l.u&&e.t-l.u<8e3)return;l.u=e.t;l.n++;const v=-paga(s,c,l.a,-cada(l),'Lengua atada');l.gana+=v;paga(s,c,l.de,v,'Lengua atada')}},
   /* quien la echó la perdona: no recupera nada */
   /* {i: castigo, k: el que escoge} */
   pena:{vale:x=>!!x&&typeof x==='object'&&esId(x.i)&&Number.isInteger(x.k)&&x.k>=0&&x.k<CARTAS.length,pasa(s,e,c){const m=una(s,c,e.x.i);if(!m||m.de!==e.p||m.lista||!eligiendo(m,e.t))return;if(e.x.k!==m.k)delete s.usadas[m.k];m.k=e.x.k;m.elegida=true;s.usadas[m.k]=s.usadas[m.k]||{de0:m.de,d:c.d}}},
   perdona:{vale:esId,pasa(s,e,c){const m=una(s,c,e.x);if(!m||m.de!==e.p)return;acaba(s,c,m,'perdon',e.p);c.noticia(e,`perdona a ${nm(m.a)}`)}},
  },
  /* el escudo sin gastar del 28 vale el 29 */
  abre(s,c,d){s.echaN={};s.recN={};s.ataN={};s.recL={};s.echadas={};s.recibidas={};s.par={};s.escudo=d===2?Object.fromEntries(Object.entries(s.escudo).filter(x=>x[1]===1)):{};s.cobarde={}},
  /* lo pendiente: si el maldito dijo que ya está, vale; si acababa de caerle, se deshace; si tuvo una hora y nada, es que se ha negado */
  cierra(s,c,d,t){for(const m of vivas(s))acaba(s,c,m,m.lista?'hecha':t-m.t<HORA?'nada':'negada',null);
   /* la norma que siga en marcha: si se le acabó la hora, no la pilló, y ya sin castigo; si no, se deshace */
   const v=viva(s);if(v)cierraN(s,c,v,pasada(v,t)?'perdida':'nada',t,true)},
  escenas(s,c,d){
   const L=Object.values(s.M).filter(m=>m.d===d),mejor=l=>l.sort((a,b)=>b.n-a.n||a.t-b.t)[0],out=[],q=m=>`<p><b>«${carta(m)}»</b></p>`;
   const v={};L.filter(m=>m.fin==='hecha').forEach(m=>v[m.a]=(v[m.a]||0)+1);
   const r=mejor(L.filter(m=>m.rebote)),x=s.escudos.find(x=>x.d===d&&!x.rebote),no=mejor(L.filter(m=>m.fin==='negada'&&m!==r)),si=mejor(L.filter(m=>m.fin==='hecha'&&m!==r));
   if(x&&!r)out.push({t:'El escudo del día',html:`<p><b>${nm(x.a)}</b> llevaba escudo y <b>${nm(x.de)}</b> se quedó sin puntos y sin risas.</p>`,pts:[]});
   if(no)out.push({t:'Me niego',html:`<p><b>${nm(no.a)}</b> prefirió pagar antes que esto:</p>${q(no)}`,pts:no.cobro?[[no.a,-no.cobro]]:[]});
   if(r)out.push({t:'¡Rebote!',html:`<p><b>${nm(r.a)}</b> quiso maldecir a <b>${nm(r.de)}</b> y le tocó a su propia cara:</p>${q(r)}`,pts:r.fin==='hecha'?[[r.a,gana(r)]]:[]});
   if(si)out.push({t:'La maldición del día',html:`<p>Obra de <b>${nm(si.de)}</b>. La cumplió <b>${nm(si.a)}</b>:</p>${q(si)}${v[si.a]>1?`<p>Y no fue la única: cumplió ${v[si.a]}.</p>`:''}`,pts:[[si.a,gana(si)]]});
   /* y la mejor norma, con el secreto a la vista: como mucho dos en total, que la Gala no puede hacerse larga */
   const L2=Object.values(s.L).filter(l=>l.d===d&&l.n>1).sort((a,b)=>b.n-a.n)[0],j=Object.values(s.N).filter(m=>m.d===d&&(m.fin==='perdida'||m.fin==='pillada')).sort((a,b)=>b.n-a.n||(a.fin==='perdida'?-1:1)||a.t-b.t)[0];
   if(L2&&!out.length)out.push({t:'Lengua atada',html:`<p><b>${nm(L2.a)}</b> no podía decir <b>«${PALABRAS[L2.w]}»</b>. Lo dijo ${L2.n} veces.</p>`,pts:L2.gana?[[L2.de,L2.gana],[L2.a,-L2.gana]]:[]});
   if(!j)return out.slice(-2);
   const f=j.fin==='perdida';return[...out.slice(-1),{t:f?j.o.length?'Lo sabíais casi todos':'Lo sabíais todos menos uno':'Pillada al vuelo',html:`<p>${f?`<b>${nm(j.a)}</b> no lo vio venir`:`<b>${nm(j.a)}</b> lo descubrió`}. La norma de <b>${jue(j)[0]}</b> era:</p><p>${normaTxt(j)}</p>`,pts:f?[[j.de,suyo(j)],...j.pierde?[[j.a,-j.pierde]]:[]]:[[j.a,premio(j)]]}]},
  tarjeta(s,c,yo){const m=vivas(s,yo),o=vivas(s).filter(m=>m.a!==yo),l=o.filter(m=>m.lista),v=c.fin?null:viva(s),mia=v&&v.a===yo,le=atadas(s,c,Date.now()).find(l=>l.a===yo),el=c.fin?null:o.find(m=>m.de===yo&&eligiendo(m,Date.now()));avisa(s,c,yo);
   const x=c.fin?'Ya no quedan maldiciones':v&&v.pau?mia?'Tu maldición está en pausa':`La maldición de ${nm(v.a)} está en pausa`:mia?v.o.length?'Casi todos saben por qué, y tú no':'Todos saben por qué menos tú':m.length?m[0].lista?'Falta que alguien diga que te ha visto':eligiendo(m[0],Date.now())?`${nm(m[0].de)} está eligiendo tu castigo`:'Te toca castigo':el?`Elige el castigo de ${nm(el.a)}`:v?oculto(v,yo)?`A ti tampoco te cuentan la de ${nm(v.a)}`:v.visto[yo]?`${nm(v.a)} todavía no sabe nada`:`Eres cómplice contra ${nm(v.a)}`:l.length?`¿Has visto a ${nm(l[0].a)} cumplir su castigo?`:le?`No digas «${PALABRAS[le.w]}»`:o.length?`${nm(o[0].a)} tiene un castigo pendiente`:'Que uno no sepa lo que saben todos';
   return{t:mia?'¡Te han maldecido!':m.length&&!c.fin?'¡Castigo!':'La Maldición',x,toca:!c.fin&&!!(mia||m.length||l.length||el||v&&!v.visto[yo]&&!oculto(v,yo))}},
  pantalla(s,c,yo){avisa(s,c,yo);
   const t=Date.now(),cas=c.fin?[]:vivas(s,yo),otros=c.fin?[]:vivas(s).filter(m=>m.a!==yo),v=c.fin?null:viva(s),le=c.fin?[]:atadas(s,c,t),pt=c.pts[yo],val=precio(c.ahora),oc=c.fin?null:ocupa(s,t);
   const no=s.cobarde[yo]?'Te negaste a un castigo: hoy ya no puedes maldecir.':hoy(s.echaN,yo)>=echan(Date.now())?'Hoy ya has echado la tuya. Mañana, otra.':c.gente.every(p=>p===yo||!libre(s,p,Date.now()))?'Hoy ya han recibido todos la suya. Mañana, más.':c.gente.length<3?'Hacen falta al menos tres personas en el viaje.':'';
   const fin=[...Object.values(s.N).filter(m=>m.fin&&(m.d===c.d||c.fin)).map(m=>({a:m.a,t:m.tf,x:`${jue(m)[0]}: ${nor(m)[1]}`,q:{pillada:'la pilló',perdida:'no la pilló',nada:'no dio tiempo',chivada:'hubo un chivato'}[m.fin]})),...Object.values(s.M).filter(m=>m.fin&&(m.d===c.d||c.fin)).map(m=>({a:m.a,t:m.t,x:carta(m),q:{hecha:'cumplió el castigo',negada:'no quiso',perdon:'le perdonaron',nada:'no dio tiempo'}[m.fin]}))].sort((a,b)=>b.t-a.t);
   return`${c.fin?'':crono(oc,yo)}${cas.length?castigo(cas[0],cas.length,c,s):''}${v?v.a===yo?victima(v,t):oculto(v,yo)?aOscuras(v,t):complice(v,c,yo,t):''}
    ${le.map(l=>lengua(l,yo)).join('')}
    ${otros.map(m=>eligiendo(m,t)?escoge(m,yo):`<section class="caja ma-otro"><p class="ma-quien">${U.cara(m.a)}<span><b>${U.nom(m.a)}</b> tiene castigo${m.lista?' y dice que ya está':''}</span></p><p class="ma-que">${carta(m)}</p>${dosEn(m)&&amo(m)===yo?'<p class="cuenta">Este castigo es contigo: te toca a ti.</p>':''}<p class="nota">${CARTAS[m.k][1]}</p><button class="bt ${m.lista?'rojo':''}" data-a="maldito.hecha" data-x="${m.i}">Lo ha cumplido</button>${m.de===yo?`<button class="min" data-a="maldito.perdona" data-x="${m.i}">Perdonar</button>`:''}</section>`).join('')}
    ${c.fin?'':v?'':`<section class="caja ma-mesa"><h2>¿A quién vas a volver loco?</h2><p>Todos sabrán una norma secreta menos esa persona.</p>${no?`<p class="cuenta">${no}</p>`:''}${no?'':`<button class="bt rojo" data-a="maldito.carta" ${oc||pt<val.norma?'disabled':''}>Echar una maldición: −${val.norma}</button>${pt<val.norma?`<p class="nota">Te faltan ${puntos(val.norma-pt)}.</p>`:''}`}</section>`}
    ${c.fin?'':`<section class="caja"><h2>La tienda</h2><button class="ma-cosa" data-a="maldito.escudo" ${s.escudo[yo]||pt<val.escudo?'disabled':''}><span>${U.dib('escudo')}</span><span><b>Escudo</b><small>${s.escudo[yo]===1?'Lo llevas puesto. Que no se note':s.escudo[yo]?'Ya lo has gastado hoy':c.ahora>=NUEVO?`Si te maldicen, la para y el otro pierde ${val.norma}. Una de cada tres rebota`:'Para la próxima maldición. Una de cada tres rebota'}</small></span><strong>${val.escudo}</strong></button>
     <button class="ma-cosa" data-a="maldito.lengua" ${s.ataN[yo]||pt<val.lengua?'disabled':''}><span>${ico('lengua')}</span><span><b>Lengua atada</b><small>${s.ataN[yo]?'Hoy ya le has atado la lengua a alguien':`Prohíbele una palabra a alguien y gana ${CAE2} cada vez que se le escape`}</small></span><strong>${val.lengua}</strong></button></section>`}
    <section class="caja">${U.reglas('maldito',{pasos:[`Pagas ${val.norma}, ves tres maldiciones enteras y <b>eliges una</b>, o escribes la tuya, y eliges víctima. A los demás les sale <b>la norma secreta</b>, menos a quien tú se la ocultes.`,'La víctima tiene <b>una hora</b> para adivinarla en voz alta, con todos los intentos que quiera.',`<b>Si la pilla</b>, gana ${PILLA} y tú solo recuperas ${ALGO}.`,`<b>Si llevaba escudo</b>, no pasa nada y tú pierdes los ${val.norma}.`,`<b>Si no la pilla</b>, pierde ${PIERDE} y le cae un castigo, que eliges tú entre tres. Tú recuperas lo pagado y ganas ${GANA2}.`],puntos:[['+'+GANA2,'si tu víctima no la pilla'],['−'+PIERDE,'si eres la víctima y no la pillas'],['+'+PILLA,'si la pillas'],['+'+CUMPLE2,'cumplir el castigo'],['−'+NIEGA2,'negarse al castigo'],['⚡','chivarse: la maldición te cae a ti']],ojo:['Si la norma no se puede hacer donde estáis, quien la echó <b>la cambia</b> por otra sin pagar, y la hora empieza de nuevo.','Para comer, cualquiera menos la víctima <b>la pone en pausa</b>. El reloj se para y la sigue quien quiera.','Si alguien se chiva o le regala la respuesta, quien la echó lo señala: la víctima se libra y <b>la maldición le cae al chivato</b>, con otra norma.','Quien se niega al castigo ya no maldice ese día.','Por '+PASALA+' puntos, el castigo se le pasa a otro.','Solo puede haber una persona maldita a la vez: el reloj dice cuándo se queda libre.','El escudo que no se gasta el 28 vale el 29.','Puedes echar las que quieras, y a quien quieras, pero <b>nunca dos seguidas a la misma persona</b>.','Si le ocultas la norma a alguien más, tampoco se lo contéis: esa persona no gana ni pierde nada. Siempre tiene que quedar al menos un cómplice.','Si la escribes tú, que se pueda descubrir y que no moleste a nadie.','Nunca a quien conduce, ni al cruzar la calle.']})}</section>
    ${fin.length?`<section class="caja"><h2>${c.fin?'Las del viaje':'Las de hoy'}</h2><ul class="ma-fin">${fin.map(m=>`<li>${U.cara(m.a)}<div><p>${m.x}</p><small>${U.nom(m.a)}: ${m.q}</small></div></li>`).join('')}</ul></section>`:''}`},
  haz:{
   /* x: la maldición que se cambia; vacío, si se echa una nueva. Se ven enteras, para saber si se puede hacer ahora */
   carta(x,s,c,yo){muda=x||'';if(!puedeE(s,c,yo,-1))return muda&&U.toast('Ya no se puede cambiar');const l=ofrece(s,c,yo),a=muda?nm(s.N[muda].a):'la víctima';
    U.hoja(`<div class="ma-elige n2"><h2>${muda?'Cambiar la maldición':'Elige maldición'}</h2><p>Aquí sale la norma secreta: que no mire nadie.</p></div><div class="ma-ops ma-tres">${l.map(k=>{const[t,q]=JUEGO[NORMAS[k][0]],[,n,h]=NORMAS[k].map(z=>z.replace(/@/g,a));return`<button class="ma-ent" data-a="maldito.para" data-x="${k}">${ico(NORMAS[k][0])}<b>${t}</b><span><strong>${n}</strong><small>${h}</small><small><b>${a[0].toUpperCase()+a.slice(1)} leerá:</b> ${q}</small></span></button>`}).join('')}<button class="ma-mia" data-a="maldito.escribe">${ico('propia')}<span><b>Escribir la mía</b><small>Invéntate la norma y la pista.</small></span></button></div><button class="bt" data-a="maldito.otras">Ver otras tres</button><button class="min" data-a="cierra">Mejor no</button>`)},
   otras(x,s,c,yo){tanda++;this.carta(muda,s,c,yo);const h=document.getElementById('hoja');if(h)h.scrollTop=0},
   escribe(x,s,c,yo){if(!puedeE(s,c,yo,-1))return;
    U.hoja(`<h2>Tu maldición</h2><form id="ma-f" class="ma-form" novalidate><label for="ma-x">La norma secreta</label><textarea id="ma-x" rows="3" maxlength="140" placeholder="Cuando alguien se rasca, el de al lado estornuda">${U.esc(borr.x)}</textarea><small>La verán todos menos la víctima. Que se pueda descubrir mirando y escuchando.</small><label for="ma-y">La pista para la víctima</label><textarea id="ma-y" rows="2" maxlength="100" placeholder="Hay mucho resfriado. ¿Quién estornuda, y cuándo?">${U.esc(borr.y)}</textarea><small>Si la dejas vacía, solo sabrá que pasa algo raro.</small><p class="fallo" id="ma-e" role="alert"></p><button class="bt rojo">${muda?'Cambiarla':'Elegir víctima'}</button><button type="button" class="min" data-a="maldito.carta" data-x="${muda}">Volver a las tres</button></form>`);
    const f=document.getElementById('ma-f'),v=i=>document.getElementById(i).value;f.oninput=()=>{borr={x:v('ma-x'),y:v('ma-y')}};f.onsubmit=e=>{e.preventDefault();f.oninput();if(borr.x.trim().length<8)return document.getElementById('ma-e').textContent='Escribe la norma: qué pasa y cuándo.';this.para(-1,C.est.maldito,C,yo)}},
   para(x,s,c,yo){const k=+x;if(k!==-1&&!NORMAS[k]||!puedeE(s,c,yo,k))return U.toast(muda?'Ya no se puede cambiar':'Se te han adelantado');if(muda){const i=muda;return U.pregunta('¿Cambiar la maldición?',`${U.nom(s.N[i].a)} tendrá la hora entera otra vez. No pagas nada.`,'Cambiarla',()=>this.muda(i,k,yo))}const l=c.gente.filter(p=>p!==yo&&libre(s,p,Date.now()));
    U.hoja(`<div class="ma-elige n2">${ico(k<0?'propia':NORMAS[k][0])}<h2>${k<0?JUEGO.propia[0]:JUEGO[NORMAS[k][0]][0]}</h2></div><p class="gran">¿Quién va a ser la víctima?</p><div class="caras">${l.map(p=>`<button data-a="maldito.a" data-x="${k}|${p}">${U.cara(p)}<b>${U.nom(p)}</b></button>`).join('')}</div>${s.ult&&s.ult!==yo&&!l.includes(s.ult)&&c.gente.includes(s.ult)?`<p>A ${U.nom(s.ult)} no: la última ya le cayó, y no valen dos seguidas.</p>`:''}<button class="bt" data-a="maldito.carta">Elegir otra</button>`)},
   a(x,s,c,yo){const[k,p]=x.split('|').map(Number),l=c.gente.filter(q=>q!==yo&&q!==p),t=`¿Maldecir a ${U.nom(p)}?`,q=`Te cuesta ${precio(c.ahora).norma} puntos. Si no la pilla, los recuperas y ganas ${GANA2} más, y pierde ${PIERDE}. Si la pilla, solo recuperas ${ALGO}. Nunca a quien esté conduciendo.`;tapados=new Set;
    if(l.length<2)return U.pregunta(t,q,'¡Maldecir!',()=>this.lanza(k,p,yo));
    U.hoja(`<h2>${t}</h2><p>${q}</p><h3 class="ma-aq">¿Ocultar la norma a alguien más?</h3><p class="nota">Toca a quien no deba saberla. Si no tocas a nadie, la sabrán todos menos ${U.nom(p)}.</p><div class="caras ma-ocu">${l.map(q=>`<button data-a="maldito.calla" data-x="${q}" aria-pressed="false">${U.cara(q)}<b>${U.nom(q)}</b><small>La sabrá</small></button>`).join('')}</div><div class="dos"><button class="bt rojo" id="hsi">¡Maldecir!</button><button class="bt" data-a="cierra">No</button></div>`);
    document.getElementById('hsi').onclick=()=>{U.cierra();this.lanza(k,p,yo)}},
   muda(i,k,yo){if(!enLinea)return U.toast('Hace falta cobertura: los cómplices tienen que enterarse');muda=i;if(!puedeE(C.est.maldito,C,yo,k))return U.toast('Ya no se puede cambiar');
    U.apunta('maldito.cambia',{i,k,...k<0?{x:borr.x.trim(),y:borr.y.trim()}:{}});muda='';tanda=0;if(k<0)borr={x:'',y:''};const m=C.est.maldito.N[i];vistas.add(clave(m));
    U.hoja(`<p class="ma-ceja">Dilo en voz alta</p><p class="ma-grito">¡Maldición cambiada! Todos al móvil</p>${normaCarta(m)}${m.o.length?`<p class="cuenta">Que no la vea ${ocultos(m)}.</p>`:''}<button class="bt rojo" data-a="cierra">Que empiece</button>`)},
   pausa(x,s){const m=s.N[x];if(!m||m.fin||m.pau)return;if(!enLinea)return U.toast('Hace falta cobertura para que se pare en todos los móviles');U.pregunta('¿Poner la maldición en pausa?','El reloj se para en todos los móviles hasta que alguien pulse «Seguir». Mientras, no se puede maldecir a nadie más.','Pausar',()=>U.apunta('maldito.pausa',x))},
   sigue(x,s){const m=s.N[x];if(!m||m.fin||!m.pau)return;if(!enLinea)return U.toast('Hace falta cobertura para que siga en todos los móviles');U.apunta('maldito.sigue',x)},
   calla(x){const p=+x,l=[...document.querySelectorAll('.ma-ocu button')];if(!tapados.delete(p)){if(tapados.size>=l.length-1)return U.toast('Tiene que quedar al menos un cómplice');tapados.add(p)}
    for(const b of l){const o=tapados.has(+b.dataset.x);b.setAttribute('aria-pressed',o);b.querySelector('small').textContent=o?'No la sabrá':'La sabrá'}},
   lanza(k,p,yo){if(!enLinea)return U.toast('Hace falta cobertura: los cómplices tienen que enterarse');const s0=C.est.maldito;if(!puedeN(s0,C,yo,k)||!libre(s0,p,Date.now()))return U.toast('Se te han adelantado');
    U.apunta('maldito.lanza',{k,a:p,...k<0?{x:borr.x.trim(),y:borr.y.trim()}:{},...tapados.size?{o:[...tapados]}:{}});tapados=new Set;tanda=0;if(k<0)borr={x:'',y:''};const s=C.est.maldito,m=Object.values(s.N).find(m=>m.k===k&&m.fin===''),luego=U.efecto&&!matchMedia('(prefers-reduced-motion:reduce)').matches;if(m)vistas.add(clave(m));
    /* primero el rayo a pantalla completa; las ventanas lo taparían */
    if(luego)U.efecto('ma-rayo','<b>¡Maldición!</b>',1500);setTimeout(()=>{if(C&&C.est.maldito)this.echada(m,p,yo)},luego?1250:0)},
   echada(m,p,yo){const s=C.est.maldito;
    if(m)return U.hoja(`<p class="ma-ceja">Dilo en voz alta</p><p class="ma-grito">¡Maldición! Todos al móvil</p>${normaCarta(m)}${m.o.length?`<p class="cuenta">Que no la vea ${ocultos(m)}.</p>`:''}<button class="bt rojo" data-a="cierra">Que empiece</button>`);
    if(vivas(s,yo).some(m=>m.rebote&&m.de===p))return;U.hoja(`<div class="ma-dib">${U.dib('escudo')}</div><h2>¡Llevaba escudo!</h2><p>${U.nom(p)} se libra y tú te quedas sin los puntos.</p><button class="bt" data-a="cierra">Qué rabia</button>`)},
   mira(x,s,c,yo){const m=s.N[x];if(!m||m.a===yo||oculto(m,yo)&&!m.fin)return;U.cierra();vistas.add(clave(m));if(vista!=='maldito')U.ve('maldito');if(!m.visto[yo])U.apunta('maldito.visto',x);HAZ.destapa('ma-'+x+(m.cam||''))},
   falla(x,s){const m=s.N[x];if(!m||m.fin)return;const q=INTENTOS-m.fallos;U.pregunta('¿Ha dicho otra cosa?',q>1?`Le quedará${q>2?'n':''} ${q-1} ${q>2?'intentos':'intento'}.`:'Era el último: le cae el castigo.','Ha fallado',()=>U.apunta('maldito.falla',x))},
   pilla(x,s,c,yo){const m=s.N[x];if(!m||m.fin||oculto(m,yo))return;U.pregunta('¿Ha pillado la norma?',`Tiene que haber dicho esto, con sus palabras: ${normaTxt(m)}`,'¡La ha pillado!',()=>U.apunta('maldito.pilla',x))},
   rinde(x,s,c,yo){const m=s.N[x];if(!m||m.fin)return;if(m.a!==yo)return U.apunta('maldito.rinde',x);U.pregunta('¿Te rindes?',`Sabrás la norma ahora mismo, pero ${nueva(m)?`pierdes ${PIERDE} puntos y `:''}te cae un castigo.`,'Me rindo',()=>U.apunta('maldito.rinde',x))},
   chiva(x,s,c,yo){const m=s.N[x];if(!m||m.fin)return;const l=c.gente.filter(p=>p!==yo&&p!==m.a);U.elige('¿Quién ha sido?',`${U.nom(m.a)} se libra, y la maldición le cae a quien se lo dijo, con otra norma y otra hora.`,l,p=>U.apunta('maldito.chiva',{i:x,p}))},
   escudo(x,s,c,yo){if(s.escudo[yo]||c.pts[yo]<precio(c.ahora).escudo)return;U.pregunta('¿Comprar el escudo?',`Cuesta ${precio(c.ahora).escudo} puntos y dura hasta que te maldigan. Nadie sabrá que lo llevas.`,'Comprar',()=>{U.apunta('maldito.escudo',0);U.toast('Escudo puesto. Disimula')})},
   lengua(x,s,c,yo){if(s.ataN[yo]||c.pts[yo]<precio(c.ahora).lengua)return;const l=Viaje.mezcla([c.cod,'lengua',c.d,yo].join('/'),PALABRAS.length).slice(0,6);U.hoja(`<div class="ma-elige">${ico('lengua')}<h2>Lengua atada</h2></div><p class="gran">¿Qué palabra no podrá decir?</p><div class="ma-pal">${l.map(w=>`<button data-a="maldito.palabra" data-x="${w}">${PALABRAS[w]}</button>`).join('')}</div><button class="bt" data-a="cierra">Mejor no</button>`)},
   palabra(x,s,c,yo){const w=+x,l=c.gente.filter(p=>p!==yo&&!s.recL[p]);if(!l.length){U.cierra();return U.toast('Hoy ya no queda nadie libre')}U.elige(`¿Quién no podrá decir «${PALABRAS[w]}»?`,`Una hora. Pagas ${precio(c.ahora).lengua} y te da ${CAE2} cada vez, hasta ${CAE2*CAEN}.`,l,p=>{U.apunta('maldito.ata',{a:p,w});U.hoja(`<h2>Díselo a la cara</h2><p class="ma-grito">${U.nom(p)}, prohibido decir «${PALABRAS[w]}»</p><p>Cualquiera puede apuntar cuando se le escape.</p><button class="bt rojo" data-a="cierra">A escuchar</button>`)})},
   cae(x){U.apunta('maldito.cae',x)},
   pasala(x,s,c,yo){const m=s.M[x];if(!m||m.fin||c.pts[yo]<PASALA)return;const l=c.gente.filter(p=>p!==yo&&!vivas(s,p).length);if(!l.length)return U.toast('No queda nadie libre');U.elige('¿A quién se lo pasas?',`Pagas ${PASALA} puntos y el castigo es suyo. No podrá volver a pasarlo.`,l,p=>U.apunta('maldito.pasala',{i:x,a:p}))},
   hecha(x,s,c){const m=s.M[x];if(!m||m.fin)return;U.pregunta('¿Lo ha cumplido entero?',`${U.nom(m.a)} gana ${puntos(gana(m))}.`,'Sí, doy fe',()=>U.apunta('maldito.hecha',x))},
   lista(x){U.cierra();U.apunta('maldito.lista',x);U.toast('Ahora, que alguien dé fe')},
   niega(x,s,c,yo){const m=s.M[x];if(!m||m.fin)return;U.pregunta('¿Seguro que te niegas?',`${c.pts[yo]?`Pagas ${puntos(Math.min(c.pts[yo],multa(m)))}`:'No tienes puntos que pagar'} y hoy ya no podrás maldecir a nadie.`,'Me niego',()=>U.apunta('maldito.niega',x))},
   pena(x,s,c,yo){const[i,k]=x.split('|'),m=s.M[i];U.cierra();if(!m||m.de!==yo||!eligiendo(m,Date.now()))return U.toast('Ya no se puede cambiar');U.apunta('maldito.pena',{i,k:+k});U.toast(`Elegido. Que se prepare ${NOMBRES[m.a]}`)},
   perdona(x,s){const m=s.M[x];if(!m||m.fin)return;U.pregunta(`¿Perdonar a ${U.nom(m.a)}?`,'Se libra sin pagar nada.','Perdonar',()=>U.apunta('maldito.perdona',x))},
   voy(){U.cierra();if(vista!=='maldito')U.ve('maldito')},
  }});

 /* ---- pantalla ---- */
 const atadas=(s,c,t)=>Object.values(s.L).filter(l=>l.d===c.d&&t<=l.t+HORA&&l.n<CAEN),reloj=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'});
 /* la siguiente maldición: la misma para todos. La norma no sale hasta echarla: la próxima víctima podría estar mirando */
 /* tres para elegir, de juegos distintos. Salen del viaje, de quién la echa y de cuántas lleva: cerrar y volver a abrir no da otras */
 /* tanda: cuántas veces ha pedido otras tres; al acabarse, vuelve a la primera */
 const ofrece=(s,c,yo)=>{const n=Object.values(s.N).filter(m=>m.de===yo).length,z=[c.cod,'ofrece',yo,n].join('/'),l=[...Viaje.mezcla(z,SALEN),...Viaje.mezcla(z,LUEGO)].filter(k=>!s.normas[k]),T=[];while(l.length){const o=[];for(const k of l)if(o.length<3&&!o.some(q=>NORMAS[q][0]===NORMAS[k][0]))o.push(k);if(T.length&&o.length<3)break;T.push(o);for(const k of o)l.splice(l.indexOf(k),1)}return T.length?T[tanda%T.length]:[]};
 const puedeN=(s,c,yo,k)=>!c.fin&&(!viva(s)||pasada(viva(s),Date.now()))&&!ocupa(s,Date.now())&&!s.normas[k]&&!s.cobarde[yo]&&hoy(s.echaN,yo)<echan(Date.now())&&c.gente.length>2&&c.pts[yo]>=precio(c.ahora).norma;
 /* lo mismo, para echar una nueva o para cambiar la que hay */
 const puedeE=(s,c,yo,k)=>{if(!muda)return puedeN(s,c,yo,k);const m=s.N[muda];return!c.fin&&!!m&&m.fin===''&&m.d===c.d&&m.de===yo&&!pasada(m,Date.now())&&!s.normas[k]},clave=m=>'n'+m.i+(m.cam||'');
 const TRAZO={caja:'<path d="M8 20 24 27 40 20 24 13ZM8 20V36L24 43V27M40 20V36L24 43"/><path d="M8 20 3 13 19 6 24 13 29 6 45 13 40 20"/>',maleta:'<rect x="6" y="15" width="36" height="26" rx="5"/><path d="M17 15V8h14v7M15 15v26M33 15v26"/>',bar:'<path d="M10 12h22v20a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7ZM32 17h5a5 5 0 0 1 0 12h-5M15 6v2M21 4v4M27 6v2M7 44h28"/>',tijeras:'<circle cx="13" cy="37" r="6"/><circle cx="35" cy="37" r="6"/><path d="M17 32 34 5M31 32 14 5"/>',pum:'<path d="M4 20h25a4 4 0 0 1 0 8H20v6a7 7 0 0 1-7 7H4M38 24h7M36 15l6-5M36 33l6 5"/>',mal:'<circle cx="24" cy="24" r="18"/><path d="m14 17 6 4-6 4M34 17l-6 4 6 4M15 35q3-5 6 0t6 0 6 0"/>',copia:'<path d="M31 6a18 18 0 1 0 11 27A19 19 0 0 1 31 6ZM35 14h9M39 9v10"/>',numero:'<path d="M10 5v12a5 5 0 0 0 10 0V5M15 5v38M35 43V5q-8 6-7 21h7"/>',magia:'<path d="M14 34 18 7h15l3 27M5 36q19 9 38 0-3-4-8-3M16 24q9 4 18 0"/>',ladron:'<path d="M6 20q18-9 36 0-2 12-10 12-5 0-8-6-3 6-8 6-8 0-10-12ZM15 23h4M29 23h4"/>',corona:'<path d="M7 38 4 14l11 9 9-15 9 15 11-9-3 24ZM9 31h30"/>',anillo:'<circle cx="24" cy="30" r="13"/><path d="m16 5h16l4 6-12 9-12-9Z"/>',fantasma:'<path d="M9 43V21a15 15 0 0 1 30 0v22l-5-5-5 5-5-5-5 5-5-5ZM19 21v3M29 21v3"/>',bomba:'<circle cx="20" cy="30" r="14"/><path d="m29 19 5-5q4-4 7 0M41 5v3M45 9h-2"/>',mente:'<path d="M15 43v-8Q6 30 7 19 9 6 24 6t17 15q0 10-8 14v8M18 20q0-6 6-6t6 6q0 4-6 6v3M24 34v1"/>',raro:'<path d="M3 24q21-28 42 0-21 28-42 0Z"/><circle cx="24" cy="24" r="7"/>',lengua:'<path d="M5 18q9-9 19-4 10-5 19 4-5 15-19 15T5 18ZM8 42 40 5"/>'};
 const ico=j=>`<svg class="ma-ico" viewBox="0 0 48 48" aria-hidden="true">${TRAZO[j]||`<text x="24" y="37" font-size="36" text-anchor="middle" style="fill:#17120e;stroke:none;font-family:sans-serif">${EMO[j]||'⚡'}</text>`}</svg>`,EMO={estatua:'🗿',eco:'📣',viajero:'🧤',publico:'👏',usted:'🎩',abece:'🔤',secreto:'🤫',espejo:'👯',musical:'🎤',techo:'👆',brindis:'🥂',verdad:'⚖️',tesoro:'💰',voz:'🙋',precio:'🏷️',tiempo:'🌦️',novios:'💘',animal:'🦒',color:'🎨',propia:'✍️'},/* una vela por intento; en las nuevas no hay límite y se apaga una cada veinte minutos */gasta=m=>nueva(m)?Math.max(0,Math.min(3,Math.floor(((m.pau||Date.now())-m.t)/12e5))):m.fallos,velas=m=>`<div class="ma-velas" role="img" aria-label="Velas encendidas: ${3-gasta(m)} de 3">${[0,1,2].map(i=>`<i class="${i<3-gasta(m)?'':'no'}"></i>`).join('')}</div>`;
 const normaCarta=m=>{const[j,x,y]=nor(m);return`<div class="ma-norma"><small>${JUEGO[j][0]}</small><p>${x}</p><p>${y}</p></div>`};
 /* el reloj de todos: cuánto le queda a la persona maldita, que es lo que falta para poder maldecir a otra */
 const falta=h=>dura(h-Date.now()),dura=d=>{const q=Math.max(0,Math.ceil(d/1000));return`${Math.floor(q/60)}:${String(q%60).padStart(2,'0')}`};
 const crono=(o,yo)=>o&&o.pau?`<section class="ma-crono pau">${U.cara(o.a)}<p><b>Maldición en pausa</b><small>El reloj está parado hasta que alguien le dé a seguir</small></p><strong>${dura(o.pau)}</strong></section>`:o?`<section class="ma-crono" data-hasta="${o.hasta}" data-v="${Math.floor((o.hasta-Date.now())/12e5)}">${U.cara(o.a)}<p><b>${o.a===yo?'La maldición es tuya':`${U.nom(o.a)} lleva la maldición`}</b><small>Hasta las ${reloj(o.hasta)} no se puede maldecir a nadie más</small></p><strong role="timer">${falta(o.hasta)}</strong></section>`:`<section class="ma-crono libre"><p><b>Vía libre</b><small>Nadie está maldito: se puede maldecir ahora</small></p></section>`;
 let cerrada='';
 if(typeof document!=='undefined')setInterval(()=>{
  const e=document.querySelector('.ma-crono[data-hasta]');if(e&&!document.hidden){const h=+e.dataset.hasta;e.querySelector('strong').textContent=falta(h);if((Date.now()>=h||e.dataset.v!==String(Math.floor((h-Date.now())/12e5)))&&!document.querySelector('dialog[open]')){delete e.dataset.hasta;U.pinta()}}
  const w=document.querySelector('.ma-espera[data-hasta]');if(w&&!document.hidden&&Date.now()>=+w.dataset.hasta&&!document.querySelector('dialog[open]')){delete w.dataset.hasta;U.pinta()}
  /* pasada la hora y los diez minutos para apuntar que la pilló, se cierra sola: si no, bastaría con callarse para no perder nada */
  if(typeof V==='undefined'||!V||!C||C.fin||!('yo'in V)||document.hidden||document.querySelector('dialog[open]')||document.body.classList.contains('telon')||Gala.puesta())return;const m=viva(C.est.maldito);if(m&&!m.pau&&nueva(m)&&m.d===C.d&&Date.now()>m.t+HORA+6e5&&cerrada!==m.i){cerrada=m.i;U.apunta('maldito.rinde',m.i)}},1000);
 const parada=m=>`<p class="ma-queda"><b>En pausa.</b> ${dura(queda(m)).replace(/:.*/,'')} minutos por delante al seguir</p><button class="bt rojo" data-a="maldito.sigue" data-x="${m.i}">Seguir con la maldición</button>`;
 function victima(m,t){const[ti,que,fr]=jue(m),q=INTENTOS-m.fallos,ya=pasada(m,t);
  return`<section class="caja ma-noche"><p class="ma-ceja">${m.chivo?`Por chivarte a ${U.nom(m.chivo)}`:'Te han maldecido'}</p><h2>${ti}</h2><div class="ma-escena">${ico(nor(m)[0])}</div><p class="ma-frase">${fr}</p><p>${que}</p>${m.o.length?`<p class="cuenta">Tampoco ${m.o.length>1?'saben':'sabe'} la norma: ${ocultos(m)}.</p>`:''}${velas(m)}${m.pau?parada(m):`<p class="ma-queda">${ya?'Se acabó la hora':nueva(m)?`Prueba <b>las veces que quieras</b> hasta las ${reloj(m.t+HORA)}`:`${q===1?'Te queda <b>un intento</b>':`Te quedan <b>${q} intentos</b>`}, hasta las ${reloj(m.t+HORA)}`}</p>`}${ya?`<button class="bt rojo" data-a="maldito.rinde" data-x="${m.i}">Saber la norma</button>`:`<p class="nota">Cuando creas saberlo, dilo en voz alta: «es porque…».</p><button class="min" data-a="maldito.rinde" data-x="${m.i}">Me rindo</button>`}</section>`}
 /* a quien se la ocultan le sale lo mismo que lee la víctima, sin la norma y sin poder dar por pillada */
 function aOscuras(m,t){const[ti,que]=jue(m),ya=pasada(m,t);
  return`<section class="caja ma-noche"><p class="ma-ceja">Maldición para ${U.nom(m.a)}</p><h2>A ti tampoco te lo cuentan</h2><div class="ma-escena">${ico(nor(m)[0])}</div><p>${U.nom(m.de)} ha decidido que no sepas la norma. Esto es lo que lee ${U.nom(m.a)}:</p><p><b>${ti}.</b> ${que}</p>${velas(m)}${m.pau?parada(m):ya?`<button class="bt rojo" data-a="maldito.rinde" data-x="${m.i}">Se acabó la hora: ¡castigo!</button>`:`<p class="nota">Hasta las ${reloj(m.t+HORA)}. Si la descubres, no se la digas a ${U.nom(m.a)}. No ganas ni pierdes puntos.</p>`}</section>`}
 function complice(m,c,yo,t){const mio=m.de===yo,ya=pasada(m,t),k='ma-'+m.i+(m.cam||''),ab=U.tapa(k,'§')[0]==='§',faltan=c.gente.filter(p=>p!==m.a&&!m.visto[p]&&!oculto(m,p));
  return`<section class="caja ma-trama"><p class="ma-ceja">${mio?'Obra tuya':'Eres cómplice'}</p><div class="ma-diana">${U.cara(m.a)}<h2>${U.nom(m.a)} no sabe nada</h2></div>
   ${ab?`${normaCarta(m)}<button class="min" data-a="oculta" data-x="${k}">Esconder</button>`:`<button class="ma-sello" data-a="maldito.mira" data-x="${m.i}">${ico(nor(m)[0])}<b>Ver la norma</b><small>Que no mire ${U.nom(m.a)}</small></button>`}${m.o.length?`<p class="cuenta">Tampoco la ${m.o.length>1?'saben':'sabe'} ${ocultos(m)}: ni una palabra.</p>`:''}
   ${velas(m)}${m.pau?parada(m):ya?`<button class="bt rojo" data-a="maldito.rinde" data-x="${m.i}">Se acabó la hora: ¡castigo!</button>`:`${nueva(m)?'':`<button class="bt" data-a="maldito.falla" data-x="${m.i}">Ha fallado</button>`}<button class="bt rojo" data-a="maldito.pilla" data-x="${m.i}">¡La ha pillado!</button><p class="nota">${nueva(m)?'Puede probar las veces que quiera hasta':'Hasta'} las ${reloj(m.t+HORA)}. Si os pregunta por la norma, ni una palabra.</p><button class="min" data-a="maldito.pausa" data-x="${m.i}">Pausar</button>`}
   ${mio?`${faltan.length?`<p class="ma-faltan"><span>${faltan.map(p=>U.cara(p)).join('')}</span>${faltan.length===1?'Falta por enterarse':'Faltan por enterarse'}</p>`:`<p class="cuenta">${m.o.length?'Ya la saben todos los cómplices.':'Ya lo saben todos.'}</p>`}${ya?'':`<button class="min" data-a="maldito.carta" data-x="${m.i}">Cambiarla por otra</button>`}<button class="min" data-a="maldito.chiva" data-x="${m.i}">Alguien se ha chivado o se la ha regalado</button>`:''}</section>`}
 /* mientras se escoge: los tres para quien la echó; para los demás, a esperar */
 const escoge=(m,yo)=>{const h=m.te+PIENSA;return m.de===yo?`<section class="caja ma-otro ma-espera" data-hasta="${h}"><p class="ma-quien">${U.cara(m.a)}<span>Elige el castigo de <b>${U.nom(m.a)}</b></span></p>${opciones(m)}<p class="nota">Tienes hasta las ${reloj(h)}. Si no eliges, le toca el primero.</p></section>`
  :`<section class="caja ma-otro ma-espera" data-hasta="${h}"><p class="ma-quien">${U.cara(m.de)}<span><b>${U.nom(m.de)}</b> está eligiendo ${m.a===yo?'tu castigo':`el castigo de ${U.nom(m.a)}`}</span></p><p class="nota">Tiene hasta las ${reloj(h)}. Si no elige, sale uno solo.</p></section>`};
 const opciones=m=>`<div class="ma-ops">${m.ops.map(k=>`<button data-a="maldito.pena" data-x="${m.i}|${k}"><b>${carta(m,k)}</b><small>${CARTAS[k][1]}</small></button>`).join('')}</div>`;
 const castigo=(m,n,c,s)=>eligiendo(m,Date.now())?escoge(m,m.a):`<section class="caja ma-yo"><p class="ma-ceja">${m.rebote?`${U.nom(m.de)} llevaba escudo: te ha rebotado`:m.pasado?`Te lo pasa ${U.nom(m.pasado)}`:m.castigo?'No la has pillado':`De parte de ${U.nom(m.de)}`}</p><h2>¡Castigo!</h2><p class="ma-grande">${carta(m)}</p><p class="ma-hasta">${CARTAS[m.k][1]}</p>${m.lista?'<p class="cuenta">Falta que alguien diga que te ha visto.</p>':`<button class="bt rojo" data-a="maldito.lista" data-x="${m.i}">Ya lo he cumplido: +${gana(m)}</button>${m.castigo&&!m.pasado?`<button class="bt" data-a="maldito.pasala" data-x="${m.i}" ${c.pts[m.a]<PASALA?'disabled':''}>Pasárselo a otro: −${PASALA}</button>`:''}<button class="min" data-a="maldito.niega" data-x="${m.i}">Me niego y pago ${multa(m)}</button>`}${n>1?'<p class="nota">Y hay otro esperando detrás.</p>':''}</section>`;
 const lengua=(l,yo)=>{const mia=l.a===yo;return`<section class="caja ma-leng ${mia?'mia':''}"><p class="ma-ceja">${mia?'Lengua atada':`${U.nom(l.a)} no puede decir`}</p><p class="ma-prohi"><span>${PALABRAS[l.w]}</span></p><p>${mia?`Cada vez que se te escape, ${cada(l)} puntos para ${U.nom(l.de)}.`:l.n?`Se le ha escapado ${l.n===1?'una vez':l.n+' veces'}.`:'Todavía no ha caído.'} Hasta las ${reloj(l.t+HORA)}.</p>${mia?'':`<button class="bt rojo" data-a="maldito.cae" data-x="${l.i}">¡La ha dicho!</button>`}</section>`};
 /* lo que sale encima de todo al abrir la app, al volver a ella o al llegar. La base no tiene un aviso para esto: se hace al pintar la tarjeta y al volver */
 const vistas=new Set();
 function aviso(s,c,yo){const t=Date.now(),en=vista==='maldito',N=Object.values(s.N).filter(m=>m.d===c.d),v=viva(s),L=[];
  /* cómo ha acabado: primero, porque explica el castigo */
  for(const m of N)if((m.fin==='pillada'||m.fin==='perdida')&&t-m.tf<18e5&&(m.a===yo||m.de===yo)){const mio=m.a===yo,b=m.fin==='pillada';L.push(['f'+m.i,`<div class="ma-final ${b===mio?'bien':'mal'}"><p class="ma-ceja">${b?mio?'¡La has pillado!':`${U.nom(m.a)} la ha pillado`:mio?'La norma era…':`${U.nom(m.a)} no la ha pillado`}</p>${normaCarta(m)}<p class="ma-mas-n">${b===mio?`+${b?premio(m):suyo(m)}`:mio?`${m.pierde?`−${m.pierde} y te cae`:'Te cae'} un castigo`:`Pierdes ${m.pag-(b&&nueva(m)?Math.min(ALGO,m.pag):0)}`}</p><button class="bt rojo" data-a="maldito.voy">${b===mio?'¡Toma ya!':mio?'A ver el castigo':'Otra vez será'}</button></div>`])}
  if(v&&!en&&!pasada(v,t)){const[ti,,fr]=jue(v);
   if(v.a===yo)L.push([clave(v),`<div class="ma-aviso"><div class="ma-dib">${U.dib('maldicion')}</div><h2>${v.cam?'Tu maldición ha cambiado':v.chivo?'¡Por chivato!':'Te han maldecido'}</h2><p>${v.cam?'Ahora es otra norma, y tienes la hora entera.':v.chivo?`${U.nom(v.chivo)} se libra y la maldición es tuya, con otra norma.`:`${v.o.length?'Casi todos':'Todos'} saben por qué. <b>Tú no.</b>`}</p><button class="bt rojo" data-a="maldito.voy">Averiguarlo</button></div>`]);
   else if(oculto(v,yo))L.push(['fo'+clave(v),`<div class="ma-aviso"><div class="ma-cara">${U.cara(v.a)}</div><h2>Maldición para ${U.nom(v.a)}</h2><p>Pero ${U.nom(v.de)} no quiere que sepas la norma.</p><button class="bt rojo" data-a="maldito.voy">Qué misterio</button></div>`]);
   else if(!v.visto[yo])L.push([clave(v),`<div class="ma-aviso"><p class="ma-ceja">${v.cam?'La norma ha cambiado':'Eres cómplice'}</p><div class="ma-cara">${U.cara(v.a)}</div><h2>Maldición para ${U.nom(v.a)}</h2><p>Tapa el móvil: vas a ver la norma secreta.</p><button class="bt rojo" data-a="maldito.mira" data-x="${v.i}">Ver la norma</button></div>`])}
  if(!en){const el=vivas(s).find(m=>m.de===yo&&m.a!==yo&&eligiendo(m,t));if(el)L.push(['e'+el.i,`<h2>Elige el castigo de ${U.nom(el.a)}</h2>${opciones(el)}<button class="min" data-a="maldito.voy">Lo pienso un poco</button>`]);
   const m=vivas(s,yo).find(m=>!m.lista&&!eligiendo(m,t));if(m)L.push(['c'+m.i+m.a,`<div class="ma-aviso"><p class="ma-ceja">${m.rebote?'¡Rebote!':m.pasado?`Te lo pasa ${U.nom(m.pasado)}`:'Te toca'}</p><h2>¡Castigo!</h2><p class="ma-grande">${carta(m)}</p><p class="ma-hasta">${CARTAS[m.k][1]}</p><button class="bt rojo" data-a="maldito.voy">Acepto mi destino</button></div>`]);
   const l=atadas(s,c,t).find(l=>l.a===yo);if(l)L.push(['l'+l.i,`<div class="ma-aviso"><p class="ma-ceja">${U.nom(l.de)} te ha atado la lengua</p><p class="ma-prohi"><span>${PALABRAS[l.w]}</span></p><p>Una hora sin decirla. Cada vez que se te escape, pierdes ${cada(l)}.</p><button class="bt rojo" data-a="cierra">Ni una palabra</button></div>`])}
  return L.find(x=>!vistas.has(x[0]))}
 let cita=0,borr={x:'',y:''},tapados=new Set,/* la maldición que se está cambiando */muda='',tanda=0;
 function avisa(s,c,yo){if(typeof document==='undefined'||c.fin||cita||!aviso(s,c,yo))return;
  cita=setTimeout(()=>{cita=0;const h=document.getElementById('hoja');if(!V||!C||C.fin||V.yo===undefined||document.hidden||typeof Gala==='object'&&Gala.puesta&&Gala.puesta())return;const a=aviso(C.est.maldito,C,V.yo);if(!a)return;
   /* si hay otra ventana abierta, espera a que se cierre */
   if(h.open){cita=setTimeout(()=>{cita=0;if(C)avisa(C.est.maldito,C,V.yo)},1500);return}
   vistas.add(a[0]);U.hoja(a[1])},500)}
 if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k of vistas)if(k[0]!=='f')vistas.delete(k);return}if(V&&'yo'in V&&C)avisa(C.est.maldito,C,V.yo)});
  /* con la ventana cerrada sale la siguiente, si la hay */
  document.getElementById('hoja').addEventListener('close',()=>{if(V&&'yo'in V&&C)avisa(C.est.maldito,C,V.yo)})}
})();
