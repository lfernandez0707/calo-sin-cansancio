# Cómo seguir con «El cuñado sabelotodo»

Web sin compilación: HTML, CSS y JavaScript sueltos en GitHub Pages. La tele manda, los móviles pintan lo que reciben.

## Ramas
- `main`: lo que está publicado en https://lfernandez0707.github.io/calo-sin-cansancio/ . Subir aquí es publicar.
- `union`: la rama de trabajo, siempre con lo último. Se trabaja aquí.
- `mejora-*`: ramas antiguas, ya incluidas en `union`.

## Poner en marcha
Hace falta Git, Node 22.15 o posterior y Chrome. Python, solo para el servidor de prueba y para recortar dibujos (este último con Pillow).

    git clone -b union https://github.com/lfernandez0707/calo-sin-cansancio.git
    cd calo-sin-cansancio
    python -m http.server 8765

Se abre http://localhost:8765/ . Para probar con móviles de verdad hace falta la web publicada, que va por https.

## Archivos
- `tele.js` la tele y las fases · `movil.js` el móvil · `red.js` la conexión (MQTT cifrado con el código de sala) · `reglas.js` los puntos · `comun.js` lo compartido · `inicio.js` la portada.
- `mando.js` y `mando.css`: el mando de quien administra, en la tele: el botón de la esquina o la tecla M. Reúne parar y dar tiempo, cambiar de minijuego (también en la isla), repetir la ronda, turnos y papeles, anular o dar por válida una respuesta, decir quién gana, corregir turrones, los ajustes de la isla y deshacer. Con el panel abierto la partida está parada: `G.pausa` dice desde cuándo y `eligiendo` frena todo lo demás; al seguir se corren los plazos (`corre()`: si un juego guarda otro instante en `G`, se añade ahí). Todos los juegos lo tienen sin hacer nada; lo propio de cada uno va en `mando:{…}` (campos, en la cabecera del archivo), al final de su archivo. Lo de la isla está en `Isla.mando`. Se prueba con el caso `mando` y, sin móviles, con `node pruebas/ejecutar.mjs mandos`, `mandos-isla`, `mandos-recarga` y `mandos-turnos 0|2|1 [1|2]`.
- `pasar.js`: pasar a lo siguiente, cambiar por otra, saltar ronda y saltar juego (lo usan `mando.js` y el mando del móvil), y el mando que se designa en «Jugadores». Vale para cualquier juego que use las fases de siempre y `cerrar()`. «Cambiar por otra» (`cambiar()`, al final del archivo) no tiene límite: vuelve a como estaba la partida al empezar `plantear()` y plantea otra vez, con los mismos papeles. Un juego nuevo solo tiene que plantear su ronda desde `plantear()`, repartir los papeles con `Reglas.turno` y apuntar lo ya visto fuera de `G`.
- `probar.js` y `probar.css`: el botón «Probar» del cartel de reglas, para todos los juegos. Copia la partida en `G.prueba`, juega una ronda normal y al salir la deja como estaba; `anotar()` no suma nada mientras tanto. Un juego nuevo no hace nada, salvo guardar en `G` (nunca suelto) lo que gaste. Envuelve funciones de `tele.js` y `pasar.js`, así que se carga después de ellos y de los juegos. Se prueba con `node pruebas/ejecutar.mjs pruebas` (todos los juegos, minuto y medio, sin móviles) y con el caso `probar`.
- `dibujo.js` y `dibujo.css`: «El retrato robot» entero (lienzo, galería, votos y consignas); la tele y el móvil solo lo llaman en unas líneas. Los dibujos se quedan en la tele (`G.dib`) y nunca van en `G.d`, que se manda cada tres segundos.
- `juegos.js`: el apartado «Juegos» de la sala, donde se marca qué entra en la ruleta. Sale de `JUEGOS`; un juego nuevo aparece solo y en su `push` puede llevar `grupo` (`movil` o `persona`), `que` (una línea) y `tono` (`rapido`, `risa`, `mueve`, para las mezclas). Las páginas propias se apuntan en `APARTE`. Se recuerda lo desmarcado, en `calo-juegos`. La ruleta reparte (`sale` en `tele.js`): más o menos uno en persona por cada dos con móvil, sin dos en persona seguidos.
- `impostor.js` e `impostor.css`: «El impostor», el antiguo bicho raro; conserva el id `bicho`. Lleva sus palabras, los turnos y los puntos. Los pasos van en `G.d.sub`. Lo secreto queda en `G.imp`, en la tele, y a cada móvil le llega lo suyo cifrado solo para él: nunca lo pongas en `G.d`.
- `clave.html`, `clave.js` y `clave.css`: «El soplo», palabras por equipos, en su propia página y con su propia sala. `amigo.html`, `amigo.js` y `amigo.css`: ruleta del amigo invisible. `mision.*`: «Misión secreta». `cara*.*`: «Cara a cara», juegos en persona sin móviles. Se abren desde la portada y llevan su propio `?v=`: al cambiarlas hay que subirlo también ahí.
- `trola.js` y `trola.css`: «¿Verdad o trola?» entero (temas, arranques, turnos y pantallas). Sustituye a «¿Cuánto me conoces?» (`amigo`), que ya no está en `JUEGOS`; su código en `tele.js`, `movil.js` y `reglas.js` ha quedado sin uso y se puede quitar. El papel lo sortea y lo guarda el móvil de quien cuenta: la tele solo lo recibe con los votos cerrados. No lo pongas nunca en `G`, que va a todos los móviles.
- `busca.js` y `busca.css`: «Busca y trae» entero (encargos, quién sale, juez, puntos y pantallas). Usa las fases `jugar`, `juicio` y `reveal`, sin añadir ninguna.
- `encuesta.js` y `encuesta.css`: «La encuesta» entera (banco de preguntas, agrupar, bandos, robo y pantallas), con el mismo sistema. Lo que falta por destapar está en `G.enc`, nunca en `G.d`, y al agrupar se olvida quién ha escrito qué. Se prueba con `node pruebas/ejecutar.mjs encuestas` (en segundos, sin móviles) y con el caso `encuesta`.
- `cuela.js` y `cuela.css`: «Cuela la trola» entero, con el mismo sistema (los datos, en `DATOS`, una línea cada uno). La verdad, los autores y las trolas de la casa están en `G.cue`, nunca en `G.d`; al votar viajan los textos barajados con una clave al azar. El destape va por pasos en `Cuela.destape()`, que se engancha en `suspense()`. Se prueba con `node pruebas/ejecutar.mjs cuelas` (segundos, sin móviles) y con los casos `cuela` y `cuelaeq`.
- `maletin.js` y `maletin.css`: «El maletín» entero, con el mismo sistema. Quién tiene el premio está en `G.mal`, nunca en `G.d`; a los móviles va un sobre tapado que solo abre el de quien mira.
- `linea.js` y `linea.css`: «La línea del tiempo» entero. Las rondas van en `RONDAS`, una por línea; los años y el orden bueno se quedan en `G.lin` hasta revelar, nunca en `G.d`. Tras añadir rondas, `node pruebas/linea.cjs`.
- `todo.js` y `todo.css`: «Todo o nada» entero (preguntas, reparto, trampillas y pantallas). Cada ronda es una pregunta. Las monedas están en `G.todo`; la respuesta buena, en `G.it`, nunca en `G.d` hasta abrir. Los turrones se pagan en la última ronda, o en `salda()` si se salta el resto. Para añadir una pregunta, una línea en `PREGUNTAS`: nivel, pregunta, buena y tres falsas, de más a menos creíble.
- `letras.js` y `letras.css`: «El panel de letras» entero (frases, rodillo, turnos y carrera). Todo pasa en `jugar`, por pasos en `G.d.paso`; la frase solo está en `G.let.f`, en la tele. Para añadir frases, una línea en `FRASES` y `node pruebas/letras.cjs`, que comprueba que caben.
- `trampa.js`: las preguntas con trampa del reto de la isla. `Trampa.saca()` da `{q, op, a, n}` con las opciones ya barajadas; `a` y `n` no van a los móviles hasta destapar. Recuerda lo visto en `calo-trampa`. Para añadir una, una línea en el banco con el dato comprobado, `node pruebas/trampa.cjs` y `pruebas/trampa.html?movil` o `?tele`, que mide si caben.
- `subasta.js` y `subasta.css`: «La subasta» entera (retos, puja, apuestas y juez). Usa las fases de siempre: `jugar` es la puja, `votar` las apuestas y `juicio` la actuación, por pasos en `G.d.est`. Para añadir un reto, una línea en `RETOS` con su mínimo y su máximo.
- `rosco.js` y `rosco.css`: «El rosco» entero (definiciones, bandos, juez, relojes y pantallas). `jugar` presenta los bandos y recoge las apuestas; `juicio` es el rosco, por pasos en `G.d.est`. La solución se queda en `G.ros`: el móvil del juez la busca en su copia de `BANCO`. Para añadir una definición, una línea en `BANCO`; el caso `rosco` avisa si no empieza por su letra o se repite.
- `pesa.js` y `pesa.css`: «¿Qué pesa más?» entero. Cada ronda son cinco parejas, cada una con su `G.k`, en la fase `jugar` y con dos pasos (`toca` y `ver`). Para añadir una, una línea con la que gana delante y las dos cifras comprobadas.
- `porc.js` y `porc.css`: «El porcentaje» entero, con las fases de siempre. El porcentaje bueno está en `G.it`. Para añadir una pregunta hace falta la encuesta: quién la hizo, el país y el año.
- `juntos.js` y `juntos.css`: «Jugar juntos», varias personas como un solo jugador desde un móvil. El grupo es un jugador normal de `G.j` con `p.g` (sus personas); `p.n` es el nombre compuesto y `p.f` una lista de caras, y solo se escriben en `Juntos.pon`. `G.con` son los otros móviles, que acompañan y pueden relevar al que representa.
- Motes: el de un grupo va en `p.mote` y sale solo en `p.n`; donde quepa, añade `Juntos.quienes(p)` detrás del nombre para decir quiénes son. El de un equipo sale en `EQUIPOS[i].n` (guardado en `G.meq`), así que el nombre de un equipo también es texto de la gente: siempre con `esc()`. `Juntos.corta` limpia y recorta sin partir emojis.
- Al hacer un juego nuevo: pinta con `p.n` y `caraSVG(p.f,p.c)` sin suponer que `p.f` es un texto; para tratar a cada persona por separado usa `personas()` y `persona(id)` en la tele y `mvQuienes()` en el móvil; y guarda lo suyo dentro de `G`, que `cambiarId` ya lo repasa entero cuando el jugador cambia de móvil.
- `precio.js` y `precio.css`: «El precio justo» entero (productos, tipos de ronda, puntos y pantallas). Usa las fases de siempre; en `suspense` manda `Precio.sube`, que hace subir el precio. El precio está en `G.it` y no pasa a `G.d` hasta cerrar. Los productos van uno por línea con su precio leído en una fuente; al cambiarlos, cambia también la fecha de `CUANDO` y, si toca, la tienda de `TIENDA`.
- `cara-ruleta.js` y `cara-ruleta.css`: los juegos de «Cara a cara» como casillas de la ruleta (ids `c_…`). Salen de `cara-juegos.js` y se reparten con `cara-sorteo.js`, los mismos de `cara.html`: un juego nuevo allí entra aquí solo; en `CASILLA` se le pone rótulo y color. En `jugar` manda `G.d.paso` (equipos, tarjeta, reloj y parado) y en `juicio` quien lleva el mando marca quién gana. Pruebas: `node pruebas/cara-ruleta.mjs juego` y `fotos <carpeta>`.
- `isla-motor.js`, `isla.js` e `isla.css`: «La isla del turrón», un modo de la partida (en la sala, «La isla» en vez de «Ruleta»). El motor son funciones puras: reglas, casillas y dados; se prueba y se mide con `node pruebas/isla.cjs`. `isla.js` pinta el tablero y lleva la fase `isla`; todo su estado va en `G.isla` y a los móviles solo les llega `paraMovil()`. `fase('ruleta')` y `fase('tabla')` se desvían ahí. Qué juego vale para la ronda, los duelos o «uno contra todos» lo dice `TABLA` en `isla.js`; un juego nuevo lo dice con el campo `isla` en su `JUEGOS.push`. Pruebas con la tele: `node pruebas/isla.mjs juego` y `fotos <carpeta>`; con móviles, los casos `isla` e `isla-duelos`. Las islas (fondo, camino y zonas) son los datos de `ISLAS`. Los efectos están en `isla-fx.js` e `isla-fx.css`: solo pintan y nunca mandan sobre la partida; se prueban con `node pruebas/isla.mjs efectos`. «Cómo se juega» son cuatro páginas (`G.isla.guia`) en la primera partida de cada sala, y el botón «?» abre la hoja de reglas sin parar la partida. Pruebas en trozos: `node pruebas/isla.mjs juego 1` a `9`, `cruces`, `guia` y `fotos`.
- `isla-retos.js` e `isla-retos.css`: lo que pasa en el camino de la isla: dados de premio con sus caras, dado de equipos del cambio, retos de los barcos y de la cima (`CON`, `HAZ`; lo que piden, en `PIDE` del motor), pozo y cueva del Gruñón (`CAM` son sus casillas sobre `isla-cueva.webp`; qué hay en cada una, en `CUEVA` del motor) y las cuatro respuestas del atajo. Solo pinta: todo llega decidido de `isla-motor.js`. La pregunta del atajo sale de `Trampa.saca()`; si no está, una de cifras. Capturas: `node pruebas/isla-retos.mjs <carpeta> [1280x720] [filtro]`.
- Para el mando: `Isla.turnoAntes()` e `Isla.decide(ok)` hacen lo mismo que las de `IslaMotor` y además dejan la tele en ese paso; `Isla.puedeAntes()` e `Isla.puedeDecidir()` dicen si toca. `node pruebas/isla.cjs 3000 corta` mide solo esa duración, y `reglas`, solo las reglas.
- `isla-tuto.js` e `isla-tuto.css`: el tutorial de la isla, un corto de nueve escenas (ocho si solo hay una isla; `ESC` lleva segundos y frase). Sale solo en la primera partida de cada sala; la escena va en `G.isla.guia` y el reloj es el de los pasos de la isla. «Ver el tutorial», en el «?» de la tele, lo repite sin tocar la partida. El estado sin animación es el final de cada escena: así vale para «reducir movimiento».
- `crono.js` y `crono.css`: «El cronómetro ciego». Mide el móvil con `performance.now` al apoyar el dedo y manda solo el resultado: la red no influye. Mientras se juega no puede haber música, reloj ni nada que se mueva (`Crono.callada()` y la regla `:has(.crnt)`). Objetivos en `OBJ`, en centésimas. Capturas: `node pruebas/crono-bomba.mjs <carpeta> [filtro]`.
- `bomba.js`, `bomba.css` y `mecha.js`: «La bomba». `mecha.js` lleva lo común con «Cara a cara»: categorías (`CATS`, una línea cada una), dibujo, tictac y duración al azar. En la partida, la mecha la lleva un solo móvil (`G.d.lleva`) y la tele no sabe cuándo explota; en `cara.html` hace de bomba la tele y el juego lleva `mecha:true` en `cara-juegos.js`, que lo deja fuera de `cara-ruleta.js`. Pruebas: casos `bomba` y `bombaeq`, y `node pruebas/cara.mjs bomba`.
- `portada.css` y `PORTADA`, en `inicio.js`: las cuatro tarjetas de la portada (equipos, todos contra todos, Minijuegos y amigo invisible) y su manejo con flechas. La tarjeta pasa su modo a la sala en `MODO` (`tele.js`). «Minijuegos» sale de `Juegos.catalogo()`, que lee `JUEGOS`, `JuegosCara` y `APARTE`: un juego nuevo aparece solo. Los de `JUEGOS` abren la sala con solo ese juego (`cfg.solo`, que no toca lo guardado para la ruleta) y los de `JuegosCara` van a `cara.html#juego=<id>`.
- `preguntas.js`, `datos.js`, `mundo.js`: preguntas y fotos.
- Personajes: 24, y ningún archivo debe suponer cuántos son. El número sale de `NOMBRES` en `comun.js`: `AFORO` es también el tope de la sala y `POREQUIPO` el de un equipo con un móvil. Los guardados y los enlaces `#familia=` de cuando eran 16 siguen valiendo (`leeFamilia` y `nombresDeEnlace`). Si cambia un dibujo, sube el `?c=` en `corto.js`, `amigo.js`, `cara.js`, `clave.js`, `mision.js`, `sw-cara.js` y `mision-sw.js`.
- Buscador de personas: `Filtro`, en `comun.js`. `Filtro.caja('clave')` justo antes de la lista y pintar con `Filtro.pon(sitio,html)`: así no se pierde el teclado al repintar. Pruebas: `node pruebas/personas.mjs <carpeta> juego|paginas|tele [1920|1366|1280]`.
- `personajes.js`, `retrato.js`: caricaturas. `banda.js`, `musica.js`: la música.
- `corto.css` y `corto.js`: el estilo de dibujo animado de 1930. `corto.css` se carga el último y manda sobre los demás; los ajustes de aspecto van ahí.
- `img/corto/`: `portada`, `fondo`, `pose1-8` (el presentador), un dibujo por juego, `g1-g24` (caricaturas) y `p1-p9` (caras para el resto).
- `iconos.js` e `img/iconos/`: un dibujo por juego, el mismo en carteles, catálogo, panel, isla, móvil y «Cara a cara». Cambia `DIB[id]` por la imagen y, si no baja, sale el dibujo de antes. Para un juego nuevo, `pruebas/instruccion-iconos.md`. Se comprueba con `node pruebas/iconos.cjs` y `node pruebas/iconos.mjs <carpeta> [1|2|3] [respaldo]`.
- `sw.js` y `arranque.js`: la copia para jugar sin conexión.

## Pruebas
    node --check archivo.js
    node pruebas/reglas.cjs
    node pruebas/ejecutar.mjs dos recarga equipos2
    node pruebas/ejecutar.mjs version
    node pruebas/ejecutar.mjs quince
    node pruebas/fotos.mjs quince ../fotos

- `node pruebas/ejecutar.mjs turnos` comprueba en segundos los turnos y el sorteo de «¿Verdad o trola?».
- `node pruebas/ejecutar.mjs juntos-estado` comprueba en segundos juntar, separar y relevar; el caso `juntos` lo juega con cinco móviles; `node pruebas/fotos-juntos.mjs ../fotos [1|2|3|4]` guarda las pantallas y avisa si algo se sale.
- Casos: juntos, motes, motes-uno, doce, dibujo, linea, trola, busca, buscaeq, maletin, todo, pesa, porc, subasta, subastaeq, crono, bomba, bombaeq, rosco, roscoeq, roscodos, letras, letraseq, cara, caraeq, carauno, impostor, impostor8, impostor-eq, precio, dos, recarga, ida, desorden, caido, dossalas, quince, equipos, equipos2, equipos8, equipos-real (usa los servidores de verdad), version, real.
- Como mucho tres casos a la vez, y `quince` y `doce` con poca compañía: si el ordenador va cargado, fallan por lentitud.
- `fotos.mjs` guarda una foto de la tele y de un móvil en cada pantalla. Es la forma rápida de revisar el aspecto con 15 jugadores.

## Publicar
1. En `union`: subir el número de versión, cambiando todos los `?v=N` de `index.html` por el siguiente. Sin esto, los móviles se quedan con lo viejo.
2. Pasar las pruebas y guardar los cambios.
3. `git fetch` y comprobar que `main` no se ha movido por su cuenta.
4. `git push origin union` y después `git push origin union:main`.
5. A los uno o dos minutos, mirar que la web ya sirve el `?v=` nuevo.

## Normas
- El repositorio es público: los nombres de pila junto a las caricaturas están en `comun.js` (`NOMBRES`) con permiso del usuario; nada de fotos, apellidos ni claves.
- El enlace privado de la música no se guarda aquí.
- Personajes propios: el estilo es de los años 30, sin copiar los de ningún juego.

## Pendiente
- Decidir si se ponen nombres bajo las caricaturas; la web es pública.
- Probar el estilo nuevo en una tele, una tablet y varios móviles de verdad.
- `sonidos.js` y `sonidos/`: los sonidos grabados. `Sonidos.pon('pena')` toca un efecto (los nombres, en `EFECTOS`; con varias tomas no repite la última) y, si la grabación no está, el generado de siempre. `music('ambiente'|'tension'|'intro')` sigue igual en los juegos: qué tema suena lo decide `auto()` según la fase, el juego y el paso de la isla; un juego rápido se apunta en `RAPIDOS`. También se puede pedir uno concreto, `music('duelo')`. Un tema nuevo es un MP3 con 0,1 s de más antes y después del bucle, su largo exacto en `LARGO`, su línea en `TEMAS` y su crédito en `sonidos/CREDITOS.md` y en `CREDITOS`. Se escuchan y se descartan en `pruebas/sonidos.html`; se prueban con `node pruebas/sonidos.mjs`.
