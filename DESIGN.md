---
name: Santiago Enciso
description: Portafolio de dirección creativa de Santiago Enciso — la sala oscura donde solo la imagen emite luz.
colors:
  taupe-profundo: "#211B18"
  arena-lectura: "#EDE7E4"
  hueso-titular: "#F6F4F3"
  pizarra-senal: "#788F98"
  pizarra-texto: "#93A9B2"
  pizarra-foco: "#6A818B"
  arena-apagada: "#C9C0BA"
  gris-lectura: "#B1A6A0"
  gris-nota: "#9A8B82"
  gris-campo: "#857870"
  tinta-lectura: "#3F3530"
  tinta-suave: "#5E524C"
  tinta-quieta: "#6A5D56"
  hueco-foto: "#2A231F"
  hairline-clara: "rgba(237, 231, 228, 0.16)"
  hairline-oscura: "#3A312C"
  hairline-tinta: "rgba(33, 27, 24, 0.22)"
  blanco-apertura: "#FFFFFF"
  tinta-apertura: "#111114"
typography:
  display:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(2.6rem, min(15vw, 53vh - 12.5rem), 14rem)"
    fontWeight: 800
    lineHeight: 0.82
    letterSpacing: "-0.04em"
  contacto:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(3.4rem, min(11vw, 17.5vh), 10.5rem)"
    fontWeight: 800
    lineHeight: 0.88
    letterSpacing: "-0.05em"
  cta:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(3rem, 11vw, 10rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  pagina:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(2rem, min(4.5vw, 8vh), 4.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
  title:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(1.6rem, 3.8vw, 3.4rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  subtitle:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(1.25rem, 1.65vw, 1.6rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "clamp(1.15rem, 1.4vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.42
    letterSpacing: "normal"
  body:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
  note:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
  label:
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.03em"
rounded:
  none: "0"
  md: "4px"
  full: "50%"
spacing:
  margen: "clamp(1.4rem, 3vw, 2.6rem)"
  aire: "clamp(3.5rem, 9vh, 6rem)"
  barra: "3.5rem"
components:
  menu-bar:
    backgroundColor: "{colors.taupe-profundo}"
    textColor: "{colors.arena-lectura}"
    typography: "{typography.label}"
    height: "{spacing.barra}"
  menu-panel:
    backgroundColor: "{colors.taupe-profundo}"
    width: "min(420px, 92vw)"
    padding: "clamp(5rem, 12vh, 7rem) clamp(1.6rem, 4vw, 2.4rem) clamp(2rem, 6vh, 3rem)"
  menu-link:
    textColor: "{colors.arena-lectura}"
    padding: "clamp(0.9rem, 2.4vh, 1.3rem) 0"
  menu-link-hover:
    textColor: "{colors.hueso-titular}"
  row-contact:
    textColor: "{colors.arena-lectura}"
    typography: "{typography.title}"
    padding: "1.5rem {spacing.margen}"
  row-contact-hover:
    backgroundColor: "{colors.arena-lectura}"
    textColor: "{colors.taupe-profundo}"
  cta-cierre:
    backgroundColor: "transparent"
    textColor: "{colors.arena-lectura}"
    typography: "{typography.cta}"
    padding: "0.3em {spacing.margen} 0.34em"
  cta-cierre-hover:
    backgroundColor: "{colors.arena-lectura}"
    textColor: "{colors.taupe-profundo}"
  button-primary:
    backgroundColor: "{colors.arena-lectura}"
    textColor: "{colors.taupe-profundo}"
    rounded: "{rounded.md}"
    padding: "0.95em 1.5em"
  button-primary-hover:
    backgroundColor: "{colors.pizarra-senal}"
    textColor: "{colors.taupe-profundo}"
  field:
    backgroundColor: "transparent"
    textColor: "{colors.arena-lectura}"
    rounded: "{rounded.none}"
    padding: "0.42em 0"
---

# Design System: Santiago Enciso

## Overview

**Creative North Star: "La sala oscura"**

El sitio es un cuarto de revelado. Lo que no es imagen se apaga en un taupe casi negro (#211B18, sombra de
PANTONE 2474 C) para que la luz la ponga el trabajo. Cuando la sala se prende, pasa a arena (#EDE7E4): positivo y
negativo de la misma foto. Lo que separa los dos es **una línea**, y encima de las líneas vive Knox. El acento
(#788F98, PANTONE 3526 C puro) es una luz fría y escasa: el hilo y el hover; un paso más oscura, el foco del teclado.

La densidad es baja a propósito. Todo arranca en el mismo margen y las líneas de las listas cortan la ventana de
lado a lado. No hay tarjetas, cajas ni íconos decorativos: la unidad de construcción es la **fila separada por una
hairline**. El tipo es una sola familia (Helvetica Neue): 700 y 800 con tracking negativo para titulares, 400 para leer.

El único blanco puro está en la apertura: la pantalla del conejo existe para apagarse. Después, el blanco máximo
del sitio es la tinta clara de PANTONE 2474 C, nunca #FFF. Ese paso de la sala iluminada a la sala oscura es la
entrada a la marca, no un preloader.

**La home cambia de color con el scroll** (2026-09-22, referencia russellnumo.nl). Solo dos colores, marrón y blanco:
taupe en la portada y el hilo, arena en los proyectos, taupe en la frase de *Dune* y el cierre. Ver "La regla de los
capítulos".

**Key Characteristics:**

- Taupe y arena de la misma tinta (PANTONE 2474 C); gris azulado (PANTONE 3526 C) por debajo del 10%.
- Una sola familia tipográfica, de 400 a 800.
- Un solo margen lateral para todo el sitio.
- Hairlines en vez de bordes; filas en vez de tarjetas.
- Lo que cruza una línea o el borde de una foto se invierte: tinta afuera, arena adentro.
- Knox es torpe, expresivo y chistoso. Es la única mascota y el único adorno.

**Anti-referencias confirmadas (nunca).** Estética SaaS/startup, plantilla de portafolio
(Wix/Squarespace/Framer de fábrica), brutalismo ruidoso y agencia corporativa. Las cuatro
son rechazos duros del sistema, no preferencias.

## Colors

**Rebranding Pantone (2026-08).** Fondo y lectura son la sombra y la tinta clara del **mismo matiz** (PANTONE 2474 C,
hue ~22°). El gris azulado (PANTONE 3526 C) entra tal cual como único acento. El índigo (3524 C) ya no se usa.

### Primary

- **Pizarra Señal** (#788F98 — PANTONE 3526 C puro): el único acento. Vive en el hilo, el hover de los botones, el
  `::selection`. Nunca como fondo de un área grande.
- **Pizarra de Texto** (#93A9B2): el mismo acento, un punto más claro, para cuando el acento es letra sobre taupe
  (7:1). El puro no alcanza el contraste.
- **Pizarra de Foco** (#6A818B): el mismo acento, un paso más oscuro, solo para el contorno del teclado. Pasa de 3:1
  sobre arena y sobre taupe; el puro se queda en 2,8:1 sobre arena.

### Neutral

- **Taupe Profundo** (#211B18): el fondo dominante y el `theme-color`. Sobre arena, es la tinta.
- **Arena de Lectura** (#EDE7E4): la letra sobre taupe y el fondo cuando la sala se prende.
- **Hueso Titular** (#F6F4F3): el blanco máximo del sitio. Titulares de las páginas internas y estados activos.
- **Arena Apagada** (#C9C0BA): títulos que esperan su turno (los capítulos del video) y el tipo de cada proyecto.
- **Gris Lectura** (#B1A6A0): texto secundario sobre taupe.
- **Gris Nota** (#9A8B82): lo de menos peso sobre taupe.
- **Gris de Campo** (#857870): solo el ejemplo adentro de un campo vacío, en letra grande.
- **Tintas sobre arena** (#3F3530, #5E524C, #6A5D56): texto, texto secundario y lo que no se está leyendo.
- **Hueco de foto** (#2A231F): la casilla de una foto que falta, con "Próximamente". Plana, sin trama.
- **Hairlines**: rgba(237, 231, 228, 0.16) sobre taupe, rgba(33, 27, 24, 0.22) sobre arena y #3A312C en las internas.
- **Blanco Apertura** (#FFFFFF) y **Tinta de Apertura** (#111114): solo en la bienvenida del conejo.

### Named Rules

**La regla del 10%.** Pizarra Señal nunca ocupa más del 10% de una pantalla. Su escasez es
la razón por la que funciona. Test: si en una captura de pantalla el acento se lee como
"un color del sitio" y no como "un detalle que resalta", se rompió la regla.

**La regla del blanco único.** #FFFFFF solo existe en la pantalla del conejo. En el resto del sitio el blanco es Hueso
Titular o Arena de Lectura. No cuentan las apps de muestra, que son de otro mundo.

**La regla de la línea clara.** Las hairlines no son grises neutros: son el color del
texto bajado en opacidad. Al agregar una línea nueva, derivarla de la tinta de esa sección, no de
un gris inventado.

**La regla del matiz único.** Fondo, lectura y grises salen todos del matiz de PANTONE 2474 C (~22°), solo variando
luminancia. El acento es la única vez que el sistema cambia de matiz.

**La regla de los capítulos (solo la home).** Cada sección de `index.html` declara su fondo con `data-color` (solo
`taupe` o `arena`: el autor pidió marrón y blanco, nada más) y el script "COLOR POR SECCION" funde el fondo del
`<body>` de un capítulo al siguiente, amarrado al scroll. Las secciones no llevan fondo propio. La tinta sale de la
luminancia real del fondo en cada momento (`data-tema` en `#home`), así el texto nunca queda del tono del fondo a mitad
de un cambio. Pizarra Señal y el blanco puro nunca son un capítulo.

**La regla del velo.** Una letra sobre una foto lleva un velo de taupe detrás, y se mide en los píxeles: hasta el 5% más
claro de lo que queda debajo del nombre pasa 3:1 (4.5:1 si la letra es chica). En el dial, cada proyecto trae el suyo
(`sombra` en `proyectos.js`).

**La regla de los dos colores.** Todo va en taupe y arena; los demás colores los ponen las imágenes. Un proyecto no trae
paleta propia: su color es su foto (antes cada ficha tenía la suya y eran demasiados). Lo único con colores propios son
las dos apps de muestra de Business. "Balcón" los saca de la foto de Cartagena; la otra es fea a propósito, porque es el
ejemplo de lo que no.

## Typography

**Familia:** 'Helvetica Neue', Helvetica, Arial, sans-serif — una sola para todo el sitio, también en la intro.

**Character:** un tamaño por nivel. Lo grande va en 700–800, apretado y con interlineado cerca de 1; lo demás, en 400 y
al mismo tamaño. Cuando un titular vive en una escena de pantalla completa, su tamaño depende también del alto (`vh`).

### Hierarchy

De mayor a menor:

- **Display** (800, clamp(2.6rem, min(9.4vw, 53vh - 12.5rem), 14rem), mayúsculas): "SANTIAGO ENCISO", en un renglón (dos en pantallas verticales, a 17vw), en Personal y en Business, en
  el mismo punto exacto de la pantalla.
- **Contacto** (800, clamp(3.4rem, min(11vw, 17.5vh), 10.5rem)): "Cuéntale a Santiago". Un solo uso.
- **CTA** (800, clamp(3rem, 11vw, 10rem)): "Me interesa", el cierre de la home. Un solo uso.
- **Página** (700, clamp(2.6rem, 7vw, 6rem)): "Proyectos" y "Contacto".
- **Headline** (700, clamp(2rem, min(4.5vw, 8vh), 4.5rem)): títulos de sección. Las frases que se leen con el scroll (la de
  ser neurodivergente y la de *Dune*) llegan a 4.2rem.
- **Title** (700, clamp(1.6rem, 3.8vw, 3.4rem)): nombres de proyecto, servicios y datos de contacto.
- **Subtitle** (700, clamp(1.25rem, 1.65vw, 1.6rem)): h3, capítulos y pasos.
- **Lead** (400, clamp(1.15rem, 1.4vw, 1.3rem), máx. 44ch): la entrada de una sección.
- **Body** (400, 1.1rem): todo lo que se lee, incluidos datos, tipos y fechas, también en celular. En las fichas, que
  llevan más texto, baja a 1rem y las filas a 0.95rem.
- **Note** (400, 0.9rem): pies de imagen, notas y el índice de las fichas.
- **Label** (600, 0.8rem, mayúsculas, 0.03em): solo el menú de arriba.

### Named Rules

**La regla sin serif.** Nunca una tipografía serif, en ningún rol: ni display, ni cita, ni
acento, ni firma. Es una regla del autor, no una preferencia estilística.

**La regla de la cursiva con sentido.** La cursiva no decora: marca la palabra que carga el argumento, o el título de
una obra (*Dune*). Nunca poner en cursiva una frase entera ni usarla por ritmo.

**La regla de un tamaño por nivel.** Antes de inventar un tamaño, usar uno de la lista. Dos cosas del mismo nivel miden
lo mismo en todas las páginas.

**La regla del metadato callado.** Tipo, fecha y ciudad van en gris y al tamaño del texto, sin mayúsculas espaciadas ni
etiquetas encima de los títulos. Las mayúsculas son del nombre, la línea que lo acompaña y el menú.

## Layout

**Un solo margen** (`--m`, clamp(1.4rem, 3vw, 2.6rem)) para todo: menú, títulos, textos y fotos arrancan en la misma
vertical. Las letras gigantes compensan su margen interno (-0.066em) para arrancar ahí de verdad. Entre secciones va
`--aire` (clamp(3.5rem, 9vh, 6rem)). El menú mide 3.5rem y ninguna escena pone nada debajo.

**Escenas clavadas.** Portada, hilo, proyectos y frase ocupan una pantalla con `position: sticky` y avanzan con el
scroll. Se miden con el alto además del ancho: una pantalla bajita achica, no corta.

**La portada** mide 460svh. Knox va en gigante sobre un `<canvas>`; al bajar, la cámara entra por su ojo, pasan las fotos
en profundidad y queda la frase.

**El contacto de Business** cabe entero en una pantalla desde 900px de ancho: título, frase, botón y datos.

**Breakpoints reales:** 1100px (los capítulos del video pasan debajo), 900px (el menú pasa a panel, las rejillas a una
columna), 720px (la portada de Business crece con su contenido) y 650px (listas y fichas apiladas). Las escenas
también cambian a su versión vertical si la pantalla es más alta que ancha.

### Named Rules

**La regla de sangrar.** Las listas (proyectos, contacto, cierre) cortan la ventana entera, de borde a borde; el texto se
queda en el margen. Adentro de una sección, las líneas van de margen a margen.

**La regla del sticky nativo.** Lo que se quede pegado al hacer scroll usa
`position: sticky` (o `fixed`) puro. Está prohibido reimplementarlo con scroll + JS: cualquier imitación va un frame detrás del
scroll real y produce el temblor que ya se corrigió una vez.

## Elevation & Depth

El sistema es plano. La profundidad sale de tres recursos: las **hairlines**, que separan sin encerrar; el paso de
**taupe a arena**, que parte la pantalla en dos; y el **parallax** de las fotos adentro del ojo de Knox. Hoy no hay sombras.

**Decisión del autor:** el sistema queda **abierto a más profundidad**. Si una superficie necesita despegarse del fondo,
puede recibir una sombra suave.

### Named Rules

**La regla de la sombra sin borde.** Toda sombra es difusa (blur ≥ 16px), negra pura y de
baja opacidad. Nunca una sombra corta y dura que dibuje un contorno, y nunca una sombra
con tinte de color. Si la sombra se lee como un borde, está mal hecha.

## Shapes

El lenguaje es recto. Radio 0 en filas, bloques y campos; 4px en botones y video; círculo solo en los puntos del hilo y
en los ojos de Knox. El **cuadrito** es la marca de "aquí estás": en el menú y en la regla de los proyectos.

Los bordes son hairlines de 1px, nunca gruesos, y las divisiones son líneas y no contenedores cerrados. La única forma
orgánica es el **hilo**: un trazo de grosor parejo que se enreda y se vuelve dibujo.

## Components

### Knox (componente firma)

- **Un solo dibujo** (`knox.js`), en dos tintas: `--tinta` es el cuerpo y `--hueco`, los ojos. Sobre una línea se parte en
  positivo y negativo.
- **Dónde vive:** en las portadas, Personal y Business. En Proyectos, Contacto y las fichas no está.
- **Cómo es:** torpe, expresivo y chistoso. Camina por las líneas, se resbala, se queda colgado, se marea y hace pataleta.
  Reacciona a lo que pasa: con la frase de *Dune* se asusta, se esconde y sale bravo.
- **Siempre se ve uno solo.** Nunca tapa letras. Con movimiento reducido aparece sentado.

### La línea (componente firma)

Separa arena de taupe en la portada de Business, y es donde se para Knox. Se dobla cuando la mueven, sube al servicio que
señalas y vuelve a quedar recta. El **hilo** es la misma línea enredada: en Personal se vuelve dibujo y en Business cose
los pasos de una idea.

### Fila

- **Carácter:** la unidad base del sitio. Antes de construir una tarjeta, preguntar si puede ser una fila.
- **Forma:** sin radio ni fondo, una hairline arriba y otra abajo.
- **Proyectos** (`.fila`): nombre y tipo. La que señalas se voltea (taupe con letra arena) y su foto llena la pared. En
  celular cada una lleva su foto encima.
- **Contacto** (`.contactos`): qué es, en gris, y el dato en grande. Al señalarla se llena de arena.
- **Cierre** (`.cierre__cta`): la misma fila en escala CTA. Dice "Me interesa" y lleva a Business.

### Dial de proyectos

En la home, los proyectos pasan uno por uno (referencia: quynh.moe). Número a la izquierda, nombre sobre la foto y año a
la derecha, todo en una misma fila que se invierte donde cruza la foto. A la izquierda, una regla marca en cuál vas. En
celular la foto va vertical y número y año quedan debajo. Salen los cuatro primeros; si hay más, arriba a la derecha dice
"Ver los 7" y lleva a Proyectos. Con movimiento reducido van uno debajo del otro. Al señalarla,
la foto se acerca; no se aclara, porque se perdería el nombre.

### Navigation

- **Barra:** igual en todas las páginas. A la izquierda Personal, Business, Proyectos y Contacto, con el cuadrito en la
  actual; a la derecha, el correo y el idioma. Toma el color de lo que tenga debajo.
- **Por debajo de 900px** quedan Personal, Business, el idioma y el botón del menú. En Proyectos y sus fichas queda "Proyectos", que
  devuelve a la lista, y al lado en cuál vas ("2/4").
- **Panel lateral:** entra desde la derecha, siempre taupe. Los enlaces son filas grandes. Cierra con ✕, Escape o clic
  fuera, y mientras está abierto no se llega a lo de atrás.
- **Contacto:** los datos van en un solo sitio por página.

### Buttons

- **Primario:** un bloque sólido, arena sobre taupe o taupe sobre arena, radio 4px, 700. Al señalarlo pasa al acento.
- **Enlace:** 700 con una línea debajo. Es la acción secundaria ("Prefiero por correo", "Ver el proyecto").
- **Focus:** contorno de 2px en Pizarra de Foco, a 3px.

### Inputs / Fields

Solo en Business (`#formulario`). Es una frase que se llena: "Tengo una app / Sirve para… / Me llamo…". Hairline inferior,
sin caja; la opción elegida va subrayada y el foco prende la línea. El mensaje sale por WhatsApp o por correo y no se
guarda nada. Si falta algo, el error va debajo de su renglón y Knox se pone bravo.

### Muestras de app

El teléfono compara dos versiones de la misma app inventada. Adentro todo se mide por su ancho (`cqi`). No lleva nota que
lo explique: se entiende solo. La fea es la que sale cuando nadie la dirige. La buena es **Balcón**:

- **Una cosa manda.** La hora va en el cielo de la foto, metida detrás de los techos. Es la misma foto dos veces, y la de
  adelante solo deja ver los techos (`imagenes/ojo/balcones-techos.png`).
- **Dos colores,** sacados de la foto: vinotinto `#4B0A14` y crema `#FFF5E6`.
- **Una acción por pantalla.** "Cómo llegar" abre la ruta en la misma hoja, que crece hacia arriba. "Avísame para salir"
  contesta en el mismo botón.
- **Se usa de verdad** cuando la prueba termina. La línea se arrastra desde cualquier parte; un toque sin mover es para la app.

### Video por capítulos

PretorIA va en un solo video con cuatro capítulos al lado. El que suena tiene la barra que avanza; los demás esperan en
Arena Apagada. Tocar uno salta ahí. Siempre hay botón de pausa, y con movimiento reducido no arranca solo. Se muestra en
formato de computador, también en celular.

### El marco de Proyectos (componente firma)

La lista y las fichas son una sola pantalla que nunca cambia de forma. Arriba, el menú del sitio. A la izquierda (5/14),
la **hoja** en arena, con lo que se lee. A la derecha (9/14), la **pared** en taupe, con lo que se ve, pegada al borde. De
un proyecto a otro solo cambia el contenido. Todo sale de `proyectos.js` y lo mueve `ficha.js`.

- **La lista.** Los nombres en la hoja y, en la pared, la foto del que se señala. Con más de seis proyectos las filas se
  aprietan y sale un filtro por tipo que dice cuántos hay de cada uno; al volver de una ficha sigue como estaba.
- **La ficha.** Va por capítulos. El texto se queda quieto mientras pasan sus imágenes, y si la lista tiene una fila por
  foto se enciende la de la foto que se está viendo. Solo el nombre y los títulos de capítulo van en negrita. El cursor
  es una etiqueta: "Ampliar" sobre una foto y "Cerrar" cuando está grande.
- **La tira.** Abajo en la hoja, siempre en el mismo sitio: los capítulos y los dos vecinos, con su nombre y nunca solo
  con una flecha. En celular quedan los vecinos. También sirven ← y →, y Esc vuelve a la lista.
- **El paso.** Los nombres viajan de su puesto viejo al nuevo y la pared cambia detrás. Los nombres se mueven con
  `animate()` y no con `view-transition-name`: Safari los escondía a mitad de camino.
- **La puerta.** El final de una ficha ya es el comienzo de la otra: su nombre y su foto, volteados. Al tocarla, la foto
  sube a su lugar.

### 3D Live Visualizer en Business (`#lugar`)

El plano escoge el ambiente y la tira debajo de la foto, los renders: mañana, tarde o noche. El plano está a escala, en
metros, y cada ambiente es un botón que se voltea. La tira es igual a la barra de la app y queda en su mismo puesto: al
entrar, la foto se vuelve 3D con el mismo ambiente y la misma luz. Desde ahí el plano lleva a cada ambiente y muestra
dónde está la persona y hacia dónde mira.

### La app (`recorrido/`)

- **Nada tapa la vista.** Todo vive en una sola barra abajo, con palabras y no con íconos: a dónde ir, con qué luz y qué
  más ver. En celular son dos filas.
- **Lo escogido se voltea,** igual que en el resto del sitio.
- **Las medidas se pintan en el piso,** donde son. El plano sale de la barra, encima de su botón.
- **Un aro** muestra a dónde se va a caminar antes de hacer clic, y se queda ahí hasta llegar.
- **Una luz nueva** se trae la primera vez que se pide: su botón se va llenando y la vista cambia fundida. Después es
  inmediata.
- **La app no sabe nada del inmueble.** Lo que cambia de uno a otro está en `recorrido/inmueble/`.

## Do's and Don'ts

### Do:

- **Do** construir con filas separadas por hairline antes que con cualquier contenedor cerrado.
- **Do** arrancar todo en el margen `--m`.
- **Do** usar un tamaño de la lista antes de inventar otro.
- **Do** mantener el acento por debajo del 10% de cualquier pantalla.
- **Do** medir con el alto además del ancho lo que viva en una escena de pantalla completa.
- **Do** respetar `prefers-reduced-motion` en cada animación nueva: la escena queda quieta, completa y en orden.
- **Do** declarar el vacío ("Próximamente") cuando falta una foto, en vez de rellenar con un adorno.
- **Do** decir que los datos de PretorIA son inventados: se ven reales. Lo que se entiende solo no lleva nota.

### Don't:

- **Don't** introducir una tipografía serif en ningún rol. Sin excepciones.
- **Don't** usar #FFFFFF fuera de la pantalla de apertura del conejo.
- **Don't** poner cursiva por ritmo o decoración.
- **Don't** agregar sombras duras, cortas o con tinte de color.
- **Don't** poner etiquetas en mayúsculas encima de los títulos.
- **Don't** alinear a la izquierda la frase de adentro del ojo: va centrada.
- **Don't** escribir en primera persona, salvo la frase sobre ser neurodivergente.
- **Don't** reimplementar un sticky con scroll + JS.
- **Don't** usar ScrollTrigger: solo está el core de GSAP.
- **Don't** mostrar PretorIA en un celular: no se usa ahí.
- **Don't** derivar hacia estética SaaS/startup, plantilla de portafolio, brutalismo
  ruidoso o agencia corporativa. Son las cuatro anti-referencias confirmadas del proyecto.
- **Don't** inventar logos de clientes, testimonios, métricas o casos de estudio para
  llenar una composición.
