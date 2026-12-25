# Iconos de los juegos: cómo se hacen

Un icono por juego en `img/iconos/<id>.webp` (512×512, transparente, 60 KB como mucho). Los usa `iconos.js`.
Los cinco primeros (`time`, `cerca`, `reto`, `bicho`, `quien`) salen de `img/corto/` y son la referencia de estilo.

## Pasos para un juego nuevo
1. Haz una imagen de referencia con cuatro de los buenos sobre fondo magenta (nunca fotos ni caras de personas).
2. Desde una carpeta vacía: `codex exec --skip-git-repo-check -s read-only -i ref.png -` y, por la entrada estándar, la instrucción de abajo con su línea `SUBJECT`. Va con la cuenta iniciada, sin clave de API. La imagen queda en `~/.codex/generated_images/<id de la sesión>/`.
3. `python pruebas/recortar-iconos.py img/iconos <id>=dibujo.png` (necesita Pillow y numpy).
4. Añade el id a `LISTA` en `iconos.js` y, si es de «Cara a cara», también a `DIBUJOS` en `sw-cara.js`.
5. `node pruebas/iconos.cjs`, y mira el icono a 45 y a 90 píxeles.

## Instrucción (igual para todos)
```text
Use ONLY your built-in image generation tool. Make exactly ONE image. No scripts, no API keys, no other tools, no web. If the built-in image tool is unavailable or a usage limit is reached, reply LIMIT and stop. After generating, reply only DONE.

The attached image is a STYLE REFERENCE only: match its drawing style exactly (ink line, shading, colours, gloves, shoes, eyes). Do not copy its characters.

STYLE: single icon in an original early-1930s rubber-hose cartoon style. ONE simple object turned into a character: the object is the body, with a face on it. Thick, slightly irregular black-brown ink outline (heavier on the silhouette, thinner inside), round pie-cut eyes, expressive eyebrows, noodle arms and legs in black, white four-finger gloves, dark navy shoes with a cream sole and cuff. Flat warm colours, slightly faded: tomato red #c8281c, mustard #f0b428, petrol teal #1f6f78, cream #fff6dc, wood brown #8a5a2b. Two-tone cel shading, a little pen hatching, very fine print grain. Few details, big shapes, exaggerated pose: the silhouette must read at 45 pixels.
The body has ONE dominant saturated colour (not cream, not white), because the icon is shown on cream cards. Only one or two props.
COMPOSITION: whole figure visible, front or three-quarter view, centred, filling about 85% of its space, nothing cropped, compact (roughly as wide as tall). Background: perfectly flat solid pure magenta #FF00FF, no gradient, no floor, no shadow on the ground, no frame. Never use pink, purple or magenta inside the drawing.
FORBIDDEN: any text, letters, digits, logos or signatures; real people; any existing cartoon, film, TV-show or video-game character; cups, mugs, glasses or dice with a face.
```

## La frase que cambia (`SUBJECT`)
Un solo objeto que explique el juego, una acción clara y una emoción. Sin texto: las fichas, etiquetas y esferas, siempre «blank».

- `maletin` · El maletín: a battered brown leather briefcase with mustard metal corners, its lid slightly open with a warm golden glow escaping; it holds its own lid shut with both gloved hands and gives a sly sideways look, one eyebrow up.
- `letras` · El panel de letras: a chunky wooden game board standing upright, holding a grid of 3 by 2 big BLANK cream tiles (completely empty, no marks); it peels one blank tile away from itself with a gloved hand and peeks surprised at what is behind. The face is on the top wooden border.
- `c_telepatia` · Telepatía: a round petrol-teal cartoon brain (strong saturated teal) with simple big folds, wearing a mustard-yellow radio headband with two springy antennas emitting two small zigzag waves; eyes shut tight in concentration, gloved fingertips pressed to its temples, short legs.
- `dibujo` · El retrato robot: a wooden painter's easel holding a mustard-framed canvas; the canvas is its face, with a red beret on top; one hand holds a big paintbrush dripping red paint, the other a palette; tongue out in concentration.
- `trola` · ¿Verdad o trola?: a plump teal comic speech balloon (blank, with its little tail), telling a tall tale with an over-innocent smile, a crooked golden halo held above it by a visible wire, one hand on its chest and the other hand behind showing crossed fingers.
- `busca` · Busca y trae: a wicker shopping basket running at full speed, overflowing with a checked slipper, a wooden spoon and a red ball, mouth open in excitement.
- `subasta` · La subasta: a wooden auction gavel standing on its handle, big barrel-shaped head with mustard metal bands and the face on it, winking and raising one gloved hand high to bid, other fist on hip.
- `crono` · El cronómetro ciego: a round mustard-gold pocket stopwatch with a big push button on top; its dial is teal and completely blank with one single red hand; it wears a red blindfold knotted at the side covering its eyes and walks groping with both arms stretched forward, nervous grin.
- `bomba` · La bomba: a round dark navy bomb with a broad red band around its middle and a mustard cap, with a long curly rope fuse that is lit and sparking; it looks up terrified at the spark, biting its gloved fingers, knees knocking.
- `linea` · La línea del tiempo: a tear-off wall calendar block with a thick red header and two metal rings, all pages completely BLANK; pages fly off behind it as it strides forward, holding an old brass oil lamp in one hand and an electric light bulb in the other.
- `todo` · Todo o nada: a tomato-red ceramic piggy bank standing on two legs, hugging a big heap of plain blank gold coins against its belly, sweating and looking down in fear at a coin that is falling.
- `encuesta` · La encuesta: a teal clipboard with a mustard metal clip and a cream sheet with three plain empty square boxes and no writing; a pencil tucked behind the clip; it leans forward and offers a vintage microphone to the viewer, curious face.
- `rosco` · El rosco: a big ring-shaped sweet bread bun with a clearly visible hole in the middle, golden brown, decorated with a few red and green candied fruits and sugar; the face is on the lower half of the ring; it rolls and dances with arms open wide, joyful.
- `pesa` · ¿Qué pesa más?: an antique mustard brass balance scale: the central column is the body with the face, the beam is tilted; the low pan holds a tiny iron weight and the high pan holds a big fluffy feather; it looks puzzled at the feather, one hand scratching its head.
- `porc` · El porcentaje: a round pie seen from the front like a pie chart, tomato red filling with golden crust, one clean wedge pulled out; it holds its own wedge in one gloved hand and studies it with a doubtful look, other hand on chin.
- `cuela` · Cuela la trola: a chubby teal fountain pen with a mustard nib pointing up as a hat, wearing an obviously fake black moustache and thick round spectacles as a disguise, tiptoeing slyly with one finger on its lips.
- `precio` · El precio justo: a big mustard cardboard price tag with a hole and string on top, completely BLANK, holding one large plain blank gold coin in each hand as if weighing them, eyes going wide in shock at the coin.
- `c_maletines` · Los dos maletines: TWO small suitcases side by side, one tomato red and one teal, leaning against each other back to back with arms crossed, eyeing each other with suspicion; a golden star peeks out of the red one.
- `c_robar` · Repartir o robar: a brown burlap money sack tied with a red rope, wearing a black burglar eye mask; one hand kindly offers a plain gold coin to the viewer while the other hides another coin behind its back, sly smile.
- `c_mentiroso` · El mentiroso entre tres: THREE wooden skittles (ninepins) shoulder to shoulder, red, mustard and teal; the two outer ones point accusingly at the middle one, who whistles innocently looking up.
- `c_mimica` · Mímica en cadena: a jointed wooden artist's mannequin with an egg-shaped wooden head, a strip of cream cloth tape crossed over its mouth, wearing a red scarf, balancing on one leg and flapping its arms like a bird, eyes begging to be understood.
- `c_anuncio` · El anuncio: an old tomato-red loudspeaker horn (megaphone) wearing a bow tie, the wide mouth of the horn is its shouting mouth, proudly presenting a shiny mandarin orange on its raised open palm like a miracle product.
- `c_doblaje` · Doblaje: a film clapperboard, teal slate completely blank, with black and cream striped clapper open wide as its mouth shouting dramatically into a vintage microphone it holds, other hand on its chest.
- `c_sinreir` · Sin reírse: a tomato-red party balloon with hugely puffed cheeks, lips squeezed shut, tears in its eyes, both gloved hands pressed on its cheeks, about to burst from holding in its laughter.
- `c_palabra` · Palabra a palabra: a caterpillar made of four round blank speech bubbles in a row, red, mustard, teal and green, each with small shoes; the front bubble has the face, talking cheerfully and raising one finger.
- `c_espejo` · El espejo: an oval standing dressing mirror with a carved red wooden frame and pale blue glass; the face is on the glass; it holds one arm up and the other down in a frozen funny dancing pose, as if copying someone, surprised eyes looking sideways.
- `c_cancion` · Sigue la canción: a big vintage chrome-and-mustard ribbon microphone with a red base, singing with its heart, eyes closed, mouth wide open, one arm stretched out, two simple music notes beside it.
- `c_objeto` · El objeto imposible: an absurd impossible invention: a teal teapot whose lid is a small open red umbrella, whose spout is a brass horn, with one bicycle wheel instead of the left leg; proud and bewildered face, arms open presenting itself.
- `c_torre` · La torre: a wobbling leaning tower of five chunky wooden toy blocks in red, mustard and teal, plain without any marks; the top block has the panicked face and its arms stick out sideways to keep balance.
- `c_suena` · ¿A qué suena?: a copper saucepan with its lid as a cap, banging itself with a wooden spoon in one hand, the other gloved hand cupped behind a big ear, intrigued look, small vibration lines.
- `c_labios` · Lee mis labios: a huge pair of tomato-red lips as the body, open in an exaggerated silent shout showing teeth, two round eyes on top, both index fingers pointing at the mouth, urgent look.
- `c_quiensoy` · ¿Quién soy?: a plump mustard-yellow pear with a completely BLANK cream card tied to its forehead with a red ribbon; it rolls its eyes up trying to see the card, one finger on its chin, puzzled.
- `c_cinco` · Cinco segundos: a giant hand-shaped tomato-red woollen glove as the body, its five fingers spread upwards, the face on the palm, in a great hurry, running, with sweat drops; mustard cuff at the bottom.
- `clave` · El soplo: a big ornate golden key, the round bow is its head with the face, whispering a secret with one gloved hand cupped beside its mouth and a small puff of breath coming out, eyes looking sideways, wearing a small red scarf.
- `amigo-invisible` · Amigo invisible: a tomato-red gift box with a mustard ribbon and bow, happy face; around it, a floating bowler hat and a pair of floating white gloves with no arms at all holding the box, as if carried by an invisible person; the box has small legs.
- `mision` · Misión secreta: a mustard-coloured sealed envelope with a big red wax seal (plain), wearing a teal detective fedora and a raised coat collar, sneaking on tiptoe and looking through a magnifying glass that enlarges one eye.
- `cara` · Cara a cara: TWO boxing gloves, one tomato red and one teal, standing nose to nose, staring at each other with fierce comic frowns, fists clenched, foreheads touching.
- `isla` · La isla del turrón: a tiny round golden sand island with a single palm tree growing from its head like hair, a ring of teal water around its waist, happy face, hugging a big bar of almond nougat.
