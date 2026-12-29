# El viaje: cómo está hecho y cómo se añade un juego

Zaragoza, del 27 al 29 de diciembre de 2026. Siete personas, cada una con su móvil: Liam, Joel, Aileen, Gerardo, Elena, Carmen y Blanca. Sin tele y a ratos sin cobertura.

- `viaje-nucleo.js`: las cuentas (`Viaje`). Se ejecuta en node. - `viaje-red.js`: los buzones. - `viaje.js`: la pantalla y las utilidades `U`. - `viaje.css`: el aspecto común.
- Un juego = `viaje-ID.js` + `viaje-ID.css` (si hace falta) + `pruebas/viaje-ID.cjs` (reglas) . `viaje-album.js` es el ejemplo.

## Apuntes
Todo es una lista de apuntes que solo crece. `Viaje.cuenta(todo,cod,ahora)` los recorre por orden de hora y reparte puntos. Debe dar lo mismo en todos los móviles: nada de `Math.random` ni `Date.now()` dentro de las cuentas; para sortear, `Viaje.sorteo(semilla,n)` y `Viaje.mezcla(semilla,lista)` con `c.cod` en la semilla. Un apunte puede llegar horas tarde y entrar en medio: no des nada por definitivo.

## Un juego
    Viaje.juego({id, nombre, orden,
     nuevo(c)            → estado inicial
     tipos:{ TIPO:{ vale(x) → ¿el dato es correcto? (llega de fuera: comprobar todo, incluido el tipo)
                    pasa(s,e,c)   e={i,k,x,t,p}: aplica las reglas; si no toca, no hace nada
                    duda:true     los demás pueden decir «¡Mentira!»; con dos se anula y no llega a pasa(). Entonces dice(e,c) da el texto
                    quita:true    quien lo apuntó puede quitarlo } }
     abre(s,c,d)         empieza el día d (0, 1, 2)
     cierra(s,c,d,t)     acaba el día d: en la Gala o, si no la hacen, a las cinco. Aquí se salda lo pendiente. Una vez por día
     escenas(s,c,d)      justo después de cierra: [{t:'título', html, pts:[[persona,n]]}] para la Gala, una por revelación
     tarjeta(s,c,yo)     → {t,x,toca} en la pestaña «Juegos». Que no cuente secretos: se ve de reojo
     pantalla(s,c,yo)    → html de su pantalla
     haz:{ACCION(x,s,c,yo)}   lo que hace <button data-a="ID.ACCION" data-x="…"> })
En los apuntes el tipo es `ID.TIPO` (minúsculas, 8 letras como mucho cada parte).

`c`: `c.d` día en juego, `c.pts[p]`, `c.hoy[p]`, `c.gente` (los que ya han entrado; pueden faltar), `c.cod`, `c.ahora`, `c.fin`, `c.cerrados`, `c.suma(p,n,'motivo')` (no baja de cero y devuelve lo cobrado), `c.noticia(e,html,{secreta:true})` (la secreta sale tras la Gala). Al hacer la Gala del día 0 empieza en el acto el día 1.
`U` (solo en pantalla): `U.apunta(k,x)` (devuelve los puntos ganados), `U.deshaz(id)`, `U.pregunta(titulo,texto,si,fn)`, `U.elige(titulo,texto,[personas],fn)`, `U.hoja(html)`, `U.cierra()`, `U.toast(t)`, `U.cara(p)`, `U.nom(p)` (ya escapado), `U.dib(nombre)` (dibujo `img/viaje/nombre.webp`, nada si no existe), `U.tapa(clave,html,'texto')` (tapado hasta que se toca; se vuelve a tapar al salir), `U.pinta()`, `U.esc`.
Clases: `.caja .bt .bt.rojo .min .dos .gran .cuenta .nota .prohi .caras .dib`.

## Mentir
Con dos «¡Mentira!» lo apuntado no cuenta y quien lo apuntó pierde `Viaje.MIENTE` (1). En El asesino, si la víctima dice «sigo en pie», lo pierde quien apuntó esa muerte, en la Gala. Cambiado el 28, también para el 27.
Al apuntar una muerte, a la víctima le salta un aviso (`caes()`, en `viaje.js`) una vez; a nadie más se le nota. Ni el Diario ni la Gala cuentan quién ha muerto ni quién ha sido: solo quién gana la ronda. Antes sale `crimen()` (`viaje-asesino.js`), también a quien mata: 4,2 s, sin sonido, se salta tocando. Cada objeto tiene su dibujo y su forma de morir en `ARMAS`, en el orden de `OBJETOS`. La ronda del 28 empezada antes de las 12:30 se reinició (`REINICIA`): mismo apunte, otro número de ronda, y lo apuntado con el viejo no cuenta.

## El álbum
Quien quita un sitio y lo vuelve a poner cobra 1 menos (`REPITE`); el núcleo avisa al juego de lo quitado con `quitado(s,e)`.
César Augusto (5) solo cuenta con foto: los `album.cromo` de ese sitio no dan puntos ni puesto.
Qué sitio ha encontrado cada uno no lo ven los demás hasta que acaba el viaje (se tapa en `saca()`, en `viaje.js`), y por eso esos apuntes no llevan «¡Mentira!». Al conseguirlo se dice si alguien llegó antes, sin decir quién.
Cada cromo se consigue con una foto hecha en el momento: 1 punto los fáciles, 2 los medios, 3 los difíciles, y 1 más a quien lo tenga primero (cambiado el 28 por la familia, también para el 27). Los 64 (18 fáciles, 30 medios y 16 difíciles) suman 126 puntos, o 190 si eres siempre el primero.
- Dos listas, «Por hacer» y «Hechas» (`album.ver`), cada una con sus tres niveles. Una foto recién hecha se ve pegada en su sitio y a los dos segundos pasa a «Hechas».
- Todos van en la página de su nivel. Van seguidos en la misma cuadrícula; del 24 en adelante, con un emoji en vez de dibujo. Pistas cortas: son tres columnas.
- `album.foto` es el apunte de ahora. `album.cromo` es el de antes de las fotos: solo los 12 primeros, a 6 y 3 más; se conserva para que lo ganado así no cambie. Un móvil sin actualizar rechaza `album.foto` y verá menos puntos hasta que se actualice.
- La cámara va dentro de la página (`getUserMedia`), en su propia ventana `#al-cam`; no se usa `<input type="file">` porque deja elegir de la galería. Se apaga al cerrar, al cambiar de pantalla y al esconderse la página.
- La foto (1000 px como mucho, JPEG) se guarda solo en ese móvil: IndexedDB `calo-album`, clave `viaje/persona/cromo`. Quitar el cromo la borra, también desde el Diario. Si no cabe, el cromo cuenta y la foto se ve hasta cerrar la página.
- Zoom al hacer la foto: dos dedos o el botón «1×» (1, 2, 4; hasta 5). Es digital: se escala el vídeo y se recorta al disparar. La página no se amplía mientras la cámara está abierta.
- «Hacer un mural con mis fotos» (`viaje-mural.js`, en «Hechas»): una imagen con las fotos que hay en ese móvil, para compartirla. No la manda sola.
- La foto se amplía a toda pantalla (`Lupa`): dos dedos, dos toques o la rueda; con un dedo se mueve. Los gestos son eventos de puntero, con `touch-action:none`.
- Cromos nuevos, solo por el final de `CROMOS`. Mientras no tengan dibujo (`img/viaje/cN.webp` y su nombre en `DIBUJOS`) sale su emoji, el cuarto dato.

## El quiz
Desde el 28. `PREG`: diez preguntas de Zaragoza el 28 y otras diez el 29; la buena es siempre la 0 y cada persona las ve en otro orden (preguntas y respuestas). 1 punto por acierto, 20 segundos. Las del día se pierden al hacer la Gala.
- Cinco rondas al día: la 0 es la de Zaragoza (`PREG`) y las otras cuatro van por temas (`viaje-quiz-temas.js`, `quiz.t` = [día, ronda, pregunta, respuesta]), con 1 punto cada dos aciertos. En total, 100 preguntas y hasta 30 puntos al día sin contar las de la familia.
- `quiz.r` = [día, pregunta, respuesta], -1 si se acabó el tiempo. Vale la primera. La pregunta abierta y su hora se guardan en `calo-quiz`: recargar no da más tiempo.
- `quiz.pon` = una pregunta propia por persona y día, con tres respuestas; `quiz.di` = contestarla. 2 puntos a quien acierta y 1 a quien la puso por cada fallo, 3 como mucho. No caducan hasta el final. No se pueden quitar.
- Es un juego con `id` nuevo: un móvil sin actualizar guarda los apuntes y no los cuenta.

## El bingo del cuñado
Desde el 28. Un cartón de 3×3 por persona y día, sorteado de 48 frases (cuatro fáciles, tres medias y dos raras; las del 29 no repiten las del 28). `FACIL`, `MEDIO` y `RARO` entran en el sorteo: no se tocan con el viaje empezado.
- `bingo.oye` = [día, frase, quién] marca una casilla, sin salir en el Diario; se puede quitar. `bingo.linea` = [día, línea] y `bingo.pleno` = día son las que puntúan y admiten «¡Mentira!». Si después se quita una casilla, la línea deja de valer.
- 2 por línea, 2 más la primera del día y 6 el cartón entero: 24 como mucho. En la Gala, quién cantó primero y a quién más se le ha oído.

## Los Óscar del viaje
Seis premios con voto secreto (`oscar.voto` = [premio, persona, por qué]); manda el último y no vale votarse. Nada sale antes de la Gran Final, donde se reparte en `cierra`: 2 por premio ganado y 1 por votar a quien gana, con dos votos como mínimo. El porqué se lee sin decir quién lo escribió.
- Los dos son juegos con `id` nuevo: un móvil sin actualizar guarda los apuntes y no los cuenta. Pruebas: `node pruebas/viaje-bingo.cjs` y `node pruebas/viaje-bingo.mjs [carpeta]`.
- En el diploma, los premios de `MEJOR` se juntan solos si hay más de siete.

## El juzgado
Desde el 28. `juicio.pide` = {t, a, n, m}: t es 0 (que me sumen), 1 (que les quiten) o 2 (las dos cosas); a, los otros implicados; n, 5, 10, 15 o 20 puntos; m, qué ha pasado. `juicio.voto` = [denuncia, 1 o 0], secreto y cambiable hasta que se decide; `juicio.dice`, la defensa; `juicio.retira`. No votan ni quien denuncia ni los implicados, y tienen que quedar dos personas de jurado. Se cumple con más de la mitad del jurado (no de los votos) a favor, y se archiva en cuanto ya no se puede llegar. Lo que no se decide sigue al día siguiente. Dos denuncias por persona y día. Va el primero en la lista para que se vea que toca votar. Pruebas: `viaje-juicio.cjs` y `viaje-juicio.mjs`.

## Las cuentas de La maldición desde `NUEVO`
Pedidas el 28 por la familia; lo echado antes sigue con las de antes. Mismos precios (30, 20 y 15); el escudo bajó a 15 poco después (`BAJA`). Si la víctima no la pilla, pierde 20 y quien la echó recupera los 30 y gana 20; si la pilla, gana 10 y quien la echó recupera 10 (pierde 20). Castigo: +10 cumplirlo, −15 negarse. El escudo que para una se gasta sin dar puntos, y quien la echó pierde los 30; el que sobra del 28 vale el 29. Lengua atada: 3 por palabra.
Sin límite de intentos durante la hora: las tres velas se apagan una cada veinte minutos. Solo salen las normas de `SALEN`, en las que hay que descubrir una señal; las de adivinar si vale o no vale se quitaron.
Desde `ELIGE`, quien la echó escoge el castigo entre tres al azar de los 42 (`maldito.pena`) y tiene diez minutos; si no, se queda el primero. Mientras tanto a los demás les sale que está eligiendo.
En los castigos, «quien te ha maldecido» se cambia por el nombre de quien echó la maldición (`carta`, `amo`).
Solo una persona maldita a la vez (`ocupa`): hasta que la pilla, cumple el castigo o pasa una hora desde que se la echaron. Un reloj arriba lo cuenta hacia atrás para todos. Pasada la hora y diez minutos más, el primer móvil que esté abierto la da por perdida.

Al echarla se elige entre tres (`ofrece`: de juegos distintos, no cambian al cerrar y volver) o se escribe una (`k:-1`, con `x`, la norma, e `y`, la pista). Se ofrecen las de `SALEN`, que dependen de quien contesta, de dónde está cada uno o de lo que pasa alrededor; las de `LUEGO`, cuando se acaben. En los textos de `NORMAS`, `@` es la víctima: se leen siempre con `nor(m)` y `jue(m)`. Desde `CHIVO`, a quien se chiva le cae la maldición con otra norma. Quien la echa puede ocultarle la norma a más gente (`o`, lista de personas en `maldito.lanza`; siempre queda al menos un cómplice): les sale la pista de la víctima y no pueden darla por pillada. No cambia los puntos. Un móvil sin actualizar no hace caso de `o` y enseña la norma. Prueba: `viaje-maldicion-oculta.mjs`. Un móvil sin actualizar rechaza las normas nuevas. `QUITA`: la maldición que le cayó a Elena el 28 hacia las seis y media se anuló, a petición de quien la echó.

Al elegir se ve entera cada una (norma, cómo se hace y pista) y hay «Ver otras tres» (`tanda`). `cambia {i,k,x,y}`: quien la echó pone otra norma sin pagar; la hora empieza de nuevo, `visto` se vacía y sube `cam`, que entra en la clave de los avisos (`clave`) y de lo destapado. `pausa` (todos menos la víctima) y `sigue` (cualquiera): `m.pau` es desde cuándo está parada, y al seguir `m.t` se mueve lo que haya durado. Todo lo que mire la hora tiene que pasar por `pasada` o tener en cuenta `pau`.

Las misiones del 29 son con la familia: de `FAMILIA` en adelante. Un sobre de desconocidos cogido ese día sin cumplir se cambia por uno de familia.

## Los precios de La maldición
Desde `SUBE` (28 de diciembre, a las 12) echar una maldición cuesta 30, la lengua atada 15 y el escudo 20. La Maldición lleva `aparte:true`: sale en la barra de abajo y no en la pila ni en la fila de juegos. Su punto avisa cuando `tarjeta` dice `toca`.
Lo comprado antes sigue a 10, 10 y 4: si no, a quien no le llegaran los puntos se le borraría la compra.

## Los puntos
Cada uno sale con `Viaje.SALIDA` (10), que no cuentan como ganados. Lo ganado el último día se suma otra vez al cerrar la Gran Final (`resumen[2].doble`). Como mucho dos escenas por juego y día en la Gala.
Un día normal deja unos 60–90 puntos entre todos los juegos: que ninguno pese más de un tercio.

## Pruebas
`node pruebas/viaje-reglas.cjs` y `node pruebas/viaje.mjs [carpeta] [ID]` (siete móviles; con ID fotografía solo ese juego). `node pruebas/viaje-album.mjs [carpeta]` prueba la cámara del álbum con la de mentira de Chrome. Los móviles van de 320 a 390 de ancho.

## Cambiar algo con el viaje empezado
`cuenta` lo recalcula todo desde el principio, así que un cambio de reglas cambia el pasado. No se tocan los puntos (única excepción, pedida por la familia el 28: El asesino, 5 y 10; Misión secreta, 10 y una al día; La reliquia, 5 por colarla; El que no se ha enterado, 3 y 6; los cromos sin foto, como los de foto; todo también para el 27. Las maldiciones de norma son todas fuertes, a 10, y una por persona al día (desde el 28 a las 17:55, cada uno echa las que quiera y recibe una al día; desde las 18:40, `SEGUIDA`, recibe las que sean, pero no dos seguidas); las cartas del 27 siguen a su precio), el orden de los juegos ni la longitud de `OBJETOS`, `HISTORIAS` y `CARTAS` (entran en los sorteos). Un tipo de apunte nuevo dentro de un juego que ya existe lo rechaza un móvil sin actualizar; un juego con `id` nuevo, no: lo guarda sin contarlo. Mientras alguien no actualice verá otros puntos; al actualizar coinciden.
`node pruebas/viaje-compat.cjs <carpeta con los viaje-*.js publicados>` compara las cuentas de las dos versiones con partidas al azar.

## Lo que se ve
- Inicio: la Gala, «Te toca» (tarjetas con `toca`), lo que ha pasado desde la última vez (`V.leido`) y «Cuando quieras».
- `celebra(antes, mio)`: el cartel de puntos y adelantamientos. Se calla al cerrarse el día, que lo cuenta la Gala. `U.apunta(k,x,true)` no celebra: lo hace luego el juego con `U.celebra(cuentas de antes)`.
- `U.reglas(id,{pasos,puntos,ojo})`: las reglas en pasos numerados, puntos en fichas y avisos; abiertas la primera vez y luego plegadas. Sueltos, `U.pasos` y `U.fichas`. Primero va lo que hay que hacer.
- `oculto:true` en un juego: no sale en la lista (`viaje-risa.js`, las reacciones del diario).
- Cada Gala se abre a su hora (`ABRE`, en `viaje-gala.js`): la segunda y la tercera, a las once de la noche. Si no se hace la segunda antes de las cinco de la mañana, el día se cierra solo.
- La Gala sale por pasos; lo que devuelve `intriga` se tapa hasta «¡Destápalo!». Mientras uno presenta, los demás móviles tienen el telón bajado (20 minutos como mucho).
- Al volver a la app se mira si hay versión nueva (compara los `?v=` de `viaje.html`) y se ofrece recargar.
- `viaje-golf.js`: el hoyo del día. El apunte lleva el resultado de cada golpe; las cuentas nunca vuelven a simularlo.
