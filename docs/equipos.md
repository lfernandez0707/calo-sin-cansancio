# Equipos: una sola manera de juntarse

**Un equipo es gente y uno o varios móviles. Quien va solo es un equipo de uno.** No hay grupos dentro de equipos ni «modos».

## En la tele
Una pantalla, «¿Quién juega con quién?», que se abre desde la sala y desde «Jugadores» entre juego y juego.
- Una tarjeta por equipo (nombre, color, caras y qué móvil contesta) y una bandeja «Sin equipo».
- Mover: tocar a una o varias personas y luego el equipo, o arrastrar.
- «Apuntar a gente sin móvil»: se tocan las caras de la familia o se escribe un nombre.
- «Al azar en 2, 3, 4…», «Equipo nuevo», «Cada uno por su cuenta» y «Deshacer».

## En el móvil
Eliges quién eres y ves los equipos: «Entrar en este», «Crear equipo» o «Voy solo». Entre juegos, un botón «Equipos» vuelve a enseñarlo.

## Reglas
- **Un equipo, una respuesta.** Contesta un móvil; los demás del equipo lo dicen en su pantalla y pueden coger el relevo. Si se apaga el que contesta, sigue otro solo.
- **Los turrones son del equipo.** Entrar no los cambia; quien sale se lleva los mismos que tenía el equipo. Al repartir al azar a media partida, cada equipo nuevo empieza con la media de su gente.
- Se cambia en la sala y entre juegos, nunca a media ronda. En la isla, también al empezar un turno, y caben cuatro equipos.
- Un equipo sin móvil se puede montar, pero no se empieza hasta que entre uno. La gente sin móvil que se quede «Sin equipo» no juega.
- Quien abre su móvil más tarde, si ya estaba apuntado, entra en su equipo con su nombre.

## La foto del equipo
Cada equipo recibe al nacer un muñeco al azar que no tenga otro. Se cambia tocándolo en «¿Quién juega con quién?», en «Jugadores» o desde cualquier móvil del equipo; los que ya tiene otro equipo salen apagados. Las caras de la gente van siempre al lado. Quien va solo sigue con su cara.
Está en `foto-equipo.js`; los dibujos, en `img/equipos/<n>.webp`. En `p.fe`, en la partida guardada y por la red va solo el número, así que la lista no se reordena: los nuevos, al final. Capturas: `node pruebas/fotos-foto.mjs <carpeta> [1920|1366]`.

## Varios móviles por equipo a la vez
Interruptor «Contesta: uno por equipo / varios», en la sala (si algún equipo tiene más de un móvil) y en el mando. De serie, uno. Con «varios», en cerca, precio, porc, pesa, linea, crono y time contestan X móviles por equipo: los que tenga encendidos el equipo que menos tiene, cuatro como mucho. Si alguno tiene uno solo, se juega como siempre. Si sobran móviles se turnan por rondas.
Cada respuesta puntúa como la de un jugador suelto y el equipo cobra la media, redondeada. Quien está y no contesta cuenta como cero; a quien se le apaga el móvil no se le espera ni cuenta.
Está en `varios.js`, con lo que guarda en `G.va` explicado arriba. Pruebas: `node pruebas/ejecutar.mjs varios-estado`, los casos `varios`, `varios2` y `varios-isla`, y `node pruebas/fotos-varios.mjs <carpeta>`.

## Por dentro
- Un equipo es una entrada de `G.j` con `p.g` (su gente: `{i,n,f,t}`, `t` es su móvil). Quien va solo no tiene `p.g`. Los otros móviles, en `G.con`. Quien está apuntado sin móvil ni equipo, en `G.sin`.
- `Equipos.asienta()` saca de ahí lo que leen los juegos: `G.cfg.eq` (0 si no hay equipos, 1 si hay alguno), `p.m`, `p.cp`, `p.listo`, `p.n` y `p.f`. No se escriben en otro sitio.
- `G.cfg.eq` de 2 a 4 (equipos de varios jugadores) ya no se puede elegir. Su código sigue para las pruebas de cada juego.

## Al azar

«Al azar» mete a una persona en el equipo con menos gente (a suertes si hay empate) sin mover a nadie más. Lo pide su móvil o se hace en la tele con alguien elegido; «Repartir al azar» lo hace con todos los que están sin equipo. Siempre decide la tele. Si aún no hay equipos, el móvil espera a que la tele reparta.
