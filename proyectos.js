// ==================================================================
// PROYECTOS -- la informacion de cada proyecto vive AQUI, una sola vez.
// La usan los proyectos de la home (home.js) y la lista y las fichas de Proyectos (ficha.js,
// en trabajos.html y las paginas trabajos-*.html).
//
// >>> PARA AGREGAR FOTOS a un proyecto: suma una linea en su lista
//     "fotos", en el orden en que se deben ver:
//         { src: 'imagenes/mi-foto.jpg', ancho: 2000, alto: 1333, alt: 'descripcion corta' },
//     "ancho" y "alto" son los pixeles reales de la imagen (sirven para
//     reservar su espacio sin que salte al cargar).
// >>> PARA AGREGAR UN PROYECTO: copia uno de los bloques { ... } y
//     cambia los datos. "categoria" decide en que pagina se abre
//     ('grafico', 'estrategia' o 'audiovisual') e "id" es el nombre que
//     sale en la direccion (trabajos-grafico.html#3d-live-visualizer).
//     No hay que tocar nada mas: la home muestra los cuatro primeros y un enlace para ver
//     todos; en Proyectos, cuando son mas de seis, la lista se aprieta y sale un filtro.
// >>> "grupo" es en que filtro sale: 'espacio', 'interfaz' o 'video'. Para uno nuevo se
//     agrega su nombre en GRUPOS (ficha.js).
// >>> Un dato que aun no existe se escribe 'Coming soon' (sale en gris).
// >>> PROYECTO SIN FOTOS TODAVIA: deja  fotos: []  y en su ficha sale
//     una casilla rayada "Coming soon".
// >>> PARA PONER UN VIDEO: agrega  video: 'link de YouTube o Vimeo'
//     (el link normal, como https://youtu.be/abc123XYZ00, o el que sale
//     en src="..." del codigo de "Compartir > Insertar"). Sale primero,
//     arriba de las fotos, al abrir el proyecto. Si es de YouTube puede
//     estar como "No listado", y si el proyecto no tiene fotos, su
//     franja muestra la miniatura del video.
// >>> LOS QUE SE MUESTRAN en todo el sitio: los que tengan  portada, en el orden de
//     su numero (1, 2, 3...). Sin  portada  el proyecto se queda aqui guardado y no
//     sale en ninguna parte (el filtro esta al final de este archivo).
// >>> LOS DOS IDIOMAS: el texto va en ingles y su version en espanol en el mismo
//     campo terminado en Es (tipoEs, descripcionEs, altEs). En la ficha, el
//     espanol es el tercer dato de la fila: ['Tools', 'Photography', 'Fotografía'].
//     Si falta el espanol, sale el ingles.
// >>> EL PROCESO: la lista  proceso  son los capitulos de la ficha, en orden. A la
//     izquierda va el texto y a la derecha lo que ese texto cuenta; mientras pasan
//     las imagenes, el texto se queda quieto. Cada capitulo lleva  titulo, texto  y,
//     si quieres:
//       fotos:   las imagenes de la derecha, una debajo de otra.
//       lista:   [['titulo', 'texto']]. Si tiene tantas filas como fotos, cada fila
//                se enciende cuando pasa su foto.
//       noche:   { de, a }, dos fotos con el mismo encuadre que se comparan arrastrando.
//       pieza:   'galopea', el dibujo en 3D que se arma al bajar (galopea.js). La primera
//                foto del proyecto es su portada.
//       lamina:  un cuadro hecho con texto, para lo que no tiene foto: renglones,
//                tachado, matriz, ciclo o pregunta (ver SIICOR).
//       nota:    letra pequena, para creditos.
//     Una foto de  fotos  que ya sale en un capitulo no se repite al comienzo.
// >>> UN VIDEO CORTO en vez de una foto: agrega  clip: 'imagenes/video.mp4'  a la linea
//     de la foto. La foto queda de portada; el video va sin sonido y se repite solo.
// >>> LA TAPA: la foto que lo muestra en la home y en trabajos.html ( tapa ). Si no
//     tiene, sale la primera de  fotos.  encuadre: que parte se ve ('50% 30%'). sombra:
//     que tan oscura va detras del nombre (0 a 1).
// >>> UN RECORRIDO EN 3D:  recorrido: { enlace, titulo, boton, alt }  (y sus Es). Sale de
//     primero en la ficha, sobre la  tapa  (ver 3D Live Visualizer y la carpeta recorrido/).
//     El año que sale al lado es el de la fila  Date  de la ficha.
// ==================================================================
window.PROYECTOS = [
  // ---------------- GRAPHIC ----------------
  {
    // Las imagenes del proceso salen de la presentacion final del equipo.
    id: 'galopea',
    grupo: 'espacio',
    portada: 1,
    categoria: 'grafico',
    nombre: 'Frontera',
    tapa: 'imagenes/frontera-dia-1.jpg',
    sombra: 0.54,
    tipo: 'Visual identity · Modular space',
    tipoEs: 'Identidad visual · Espacio modular',
    descripcion:
      'Frontera is the gateway to Galopea, an equestrian festival in Bogotá: a modular ' +
      'arch in aluminium profile and acrylic that a group of people puts together. The ' +
      'same system, reordered, builds the rest of the village.',
    descripcionEs:
      'Frontera es la puerta de Galopea, un festival ecuestre en Bogotá: un arco modular ' +
      'de perfil de aluminio y acrílico que se arma entre varios. El mismo sistema, en ' +
      'otro orden, arma el resto de la villa.',
    behance: 'https://www.behance.net/gallery/259614849/DISO-3925-ARQT-3539-FRONTERA',
    ficha: [
      ['Course', 'DISO 3925 · ARQT 3539, Universidad de los Andes'],
      ['Date', 'December 2026', 'Diciembre de 2026'],
      ['Team', 'Santiago Abella, Santiago Enciso, Felipe Gómez, Jacobo Hernández, Jose Miguel Londoño, Manuela Palacio'],
      ['Tools', 'Rhino, Fusion, Blender'],
      ['Materials', '40 × 40 T-slot profile, 5 mm acrylic', 'Perfil T-slot 40 × 40, acrílico de 5 mm'],
    ],
    fotos: [
      { src: 'imagenes/frontera-arco.jpg', ancho: 1400, alto: 1400, clara: true, alt: 'Line drawing of the Frontera arch', altEs: 'Dibujo de línea del arco Frontera' },
      { src: 'imagenes/frontera-dia-2.jpg', ancho: 2000, alto: 1111, alt: 'Render of the village by day, next to the hacienda', altEs: 'Render de la villa de día, junto a la hacienda' },
      { src: 'imagenes/frontera-afiches.jpg', ancho: 1800, alto: 760, alt: 'Three Galopea posters with the horse profile repeated in colour', altEs: 'Tres afiches de Galopea con el perfil del caballo repetido en color' },
      { src: 'imagenes/frontera-panfleto-1.jpg', ancho: 2048, alto: 1323, alt: 'Frontera leaflet: cover, parts and corner', altEs: 'Panfleto de Frontera: portada, piezas y esquina' },
      { src: 'imagenes/frontera-panfleto-2.jpg', ancho: 2048, alto: 1323, alt: 'Frontera leaflet: assembly steps', altEs: 'Panfleto de Frontera: pasos del armado' },
    ],
    // El orden es el de la presentacion final.
    proceso: [
      {
        titulo: 'The opportunity', tituloEs: 'La oportunidad',
        texto: 'Few people know the equestrian world up close, so it is hard to connect with the show. We wanted visitors to get closer before the show even started.',
        textoEs: 'Poca gente conoce de cerca el mundo ecuestre, y así es difícil conectar con el espectáculo. Queríamos que el público se acercara antes de que empezara.',
        lista: [
          ['Curiosity', 'Activities, objects and information to discover each discipline.'],
          ['One system', 'The same modules unify the whole image of Galopea.'],
          ['One route', 'The activities stop being separate events.'],
        ],
        listaEs: [
          ['Curiosidad', 'Actividades, objetos e información para descubrir cada disciplina.'],
          ['Un solo sistema', 'Los mismos módulos unifican toda la imagen de Galopea.'],
          ['Un solo recorrido', 'Las actividades dejan de ser eventos aislados.'],
        ],
        fotos: [
          { src: 'imagenes/frontera-cerca.jpg', ancho: 960, alto: 918, alt: 'Detail of a render: a man and a child at the rail, next to a horse', altEs: 'Detalle de un render: un señor y un niño en la baranda, junto a un caballo' },
        ],
      },
      {
        // >>> PENDIENTE: el credito de estas dos fotos. No son de Rene Burri ni de
        //     Lorenzo Zandri (ya se compararon). Cuando aparezca, va en la nota.
        titulo: 'The reference', tituloEs: 'El referente',
        texto: 'Cuadra San Cristóbal, by Luis Barragán, gave us the atmosphere: walls of colour where the horse and the people share the same courtyard.',
        textoEs: 'La Cuadra San Cristóbal, de Luis Barragán, nos dio el ambiente: muros de color donde el caballo y la gente comparten el mismo patio.',
        nota: 'Reference photos. All rights belong to their authors.',
        notaEs: 'Fotos de referencia. Los derechos son de sus autores.',
        fotos: [
          { src: 'imagenes/frontera-barragan-1.jpg', ancho: 1200, alto: 732, alt: 'Cuadra San Cristóbal: a white horse in front of pink walls', altEs: 'Cuadra San Cristóbal: un caballo blanco frente a muros rosados' },
          { src: 'imagenes/frontera-barragan-2.jpg', ancho: 1200, alto: 738, alt: 'Cuadra San Cristóbal: water falling into the pool beside a red wall', altEs: 'Cuadra San Cristóbal: el agua cae al estanque junto a un muro rojo' },
        ],
      },
      {
        titulo: 'The moodboard', tituloEs: 'El moodboard',
        texto: 'The moodboard looks at what almost nobody sees up close, and turns it into a palette.',
        textoEs: 'El moodboard mira lo que casi nadie ve de cerca y lo convierte en una paleta.',
        lista: [
          ['Touch', 'Hands, skin and shadow. The audience is part of the image.'],
          ['Colour and material', 'Terracotta, wine, olive, green and pink, next to leather and arches.'],
        ],
        listaEs: [
          ['El tacto', 'Manos, piel y sombra. El público hace parte de la imagen.'],
          ['El color y la materia', 'Terracota, vino, oliva, verde y rosado, junto al cuero y los arcos.'],
        ],
        nota: 'Collages made with reference images.',
        notaEs: 'Collages hechos con imágenes de referencia.',
        fotos: [
          { src: 'imagenes/frontera-moodboard.jpg', ancho: 1800, alto: 925, alt: 'Moodboard: hands on a horse, the shadow of a rider and an audience', altEs: 'Moodboard: manos sobre un caballo, la sombra de un jinete y el público' },
          { src: 'imagenes/frontera-look.jpg', ancho: 1800, alto: 1108, alt: 'Look and feel: red arches, leather, horses and the five colours of the palette', altEs: 'Look and feel: arcos rojos, cuero, caballos y los cinco colores de la paleta' },
        ],
      },
      {
        titulo: 'The graphics', tituloEs: 'La gráfica',
        texto: 'Two type families, four colours and a horse in profile. That is all the identity needs.',
        textoEs: 'Dos familias tipográficas, cuatro colores y un caballo de perfil. La identidad no necesita más.',
        lista: [
          ['Typography', 'Old Standard for the name, Noto Serif for reading.'],
          ['Posters', 'The profile of a horse repeats and overlaps in the four colours.'],
        ],
        listaEs: [
          ['Tipografía', 'Old Standard para el nombre y Noto Serif para leer.'],
          ['Afiches', 'El perfil de un caballo se repite y se monta en los cuatro colores.'],
        ],
        fotos: [
          { src: 'imagenes/frontera-tipografia.jpg', ancho: 1800, alto: 966, alt: 'Typefaces Old Standard and Noto Serif, the four colours and a poster', altEs: 'Las tipografías Old Standard y Noto Serif, los cuatro colores y un afiche' },
          { src: 'imagenes/frontera-afiches.jpg', ancho: 1800, alto: 760, alt: 'Three Galopea posters with the horse profile repeated in colour', altEs: 'Tres afiches de Galopea con el perfil del caballo repetido en color' },
        ],
      },
      {
        titulo: 'Modularity', tituloEs: 'Modularidad',
        texto: 'The same module grows from a door to a whole village. Every combination comes out of the same pieces.',
        textoEs: 'El mismo módulo crece de una puerta a una villa entera. Todas las combinaciones salen de las mismas piezas.',
        lista: [
          ['6.6 × 3.3 m', 'Twelve combinations in the smallest footprint.'],
          ['6.6 × 9.6 m', 'Twelve more when the plan gets longer.'],
          ['18.6 × 18.6 m', 'Six combinations at village size.'],
        ],
        listaEs: [
          ['6,6 × 3,3 m', 'Doce combinaciones en la planta más pequeña.'],
          ['6,6 × 9,6 m', 'Doce más cuando la planta se alarga.'],
          ['18,6 × 18,6 m', 'Seis combinaciones a tamaño de villa.'],
        ],
        fotos: [
          { src: 'imagenes/frontera-modulos-1.jpg', ancho: 1800, alto: 745, alt: 'Twelve combinations in 6.6 × 3.3 m', altEs: 'Doce combinaciones en 6,6 × 3,3 m' },
          { src: 'imagenes/frontera-modulos-2.jpg', ancho: 1800, alto: 745, alt: 'Twelve combinations in 6.6 × 9.6 m', altEs: 'Doce combinaciones en 6,6 × 9,6 m' },
          { src: 'imagenes/frontera-modulos-3.jpg', ancho: 1800, alto: 752, alt: 'Six combinations in 18.6 × 18.6 m', altEs: 'Seis combinaciones en 18,6 × 18,6 m' },
        ],
      },
      {
        titulo: 'What we discarded', tituloEs: 'Lo que descartamos',
        texto: 'Two structures fell by the wayside, and they led us to the aluminium profile.',
        textoEs: 'Dos estructuras se quedaron en el camino, y por ellas llegamos al perfil de aluminio.',
        lista: [
          ['Covered ring-lock', 'Too much structure and little control of the form.'],
          ['Individual truss', 'Industrial, generic and far from the concept.'],
        ],
        listaEs: [
          ['Ring-lock forrado', 'Mucha estructura y poco control de la forma.'],
          ['Truss individual', 'Industrial, genérico y lejos del concepto.'],
        ],
        fotos: [
          { src: 'imagenes/frontera-estructura.jpg', ancho: 1800, alto: 707, alt: 'The two discarded structures: ring-lock with covering and individual truss', altEs: 'Las dos estructuras descartadas: ring-lock con recubrimiento y truss individual' },
        ],
      },
      {
        titulo: 'The assembly', tituloEs: 'El armado',
        texto: 'Scroll and the arch builds itself, from the first profile to the whole village. You can also turn it.',
        textoEs: 'Baja y el arco se arma, del primer perfil a la villa entera. También lo puedes girar.',
        pieza: 'galopea',
      },
      {
        titulo: 'Three proposals', tituloEs: 'Tres propuestas',
        texto: 'The same pieces, in three different orders.',
        textoEs: 'Las mismas piezas, en tres órdenes distintos.',
        lista: [
          ['First', 'Two bays of arches, open on every side.'],
          ['Second', 'Large arches on one side and small ones on the other.'],
          ['Third', 'Rooms and courtyards, with whole arches and round openings.'],
        ],
        listaEs: [
          ['Primera', 'Dos naves de arcos, abiertas por todos los lados.'],
          ['Segunda', 'Arcos grandes a un lado y pequeños al otro.'],
          ['Tercera', 'Salas y patios, con arcos enteros y vanos redondos.'],
        ],
        fotos: [
          { src: 'imagenes/frontera-iso-1.jpg', ancho: 1800, alto: 1001, alt: 'Isometric view of the first proposal', altEs: 'Vista isométrica de la primera propuesta' },
          { src: 'imagenes/frontera-iso-2.jpg', ancho: 1800, alto: 1001, alt: 'Isometric view of the second proposal', altEs: 'Vista isométrica de la segunda propuesta' },
          { src: 'imagenes/frontera-iso-3.jpg', ancho: 1800, alto: 942, alt: 'Isometric view of the third proposal', altEs: 'Vista isométrica de la tercera propuesta' },
        ],
      },
      {
        titulo: 'From day to night', tituloEs: 'Del día a la noche',
        texto: 'The light runs along the inside of every arch. Drag the line to see it turn on.',
        textoEs: 'La luz corre por dentro de cada arco. Arrastra la línea y la ves prender.',
        nota: '3D horse: denis_cliofas. Saddle: Nicole Gueli (CC BY 4.0). People: Microsoft Rocketbox (MIT).',
        notaEs: 'Caballo 3D: denis_cliofas. Silla: Nicole Gueli (CC BY 4.0). Personas: Microsoft Rocketbox (MIT).',
        noche: {
          de: { src: 'imagenes/frontera-dia-1.jpg', ancho: 2000, alto: 1111, alt: 'Inside the village by day', altEs: 'La villa por dentro, de día' },
          a: { src: 'imagenes/frontera-noche-1.jpg', ancho: 2000, alto: 1111, alt: 'Inside the village at night, with the arches lit', altEs: 'La villa por dentro, de noche, con los arcos prendidos' },
        },
        fotos: [
          { src: 'imagenes/frontera-noche-2.jpg', ancho: 2000, alto: 1111, alt: 'The village at night, next to the hacienda', altEs: 'La villa de noche, junto a la hacienda' },
          { src: 'imagenes/frontera-dia-3.jpg', ancho: 2000, alto: 1111, alt: 'Aerial view by day', altEs: 'Vista aérea de día' },
          { src: 'imagenes/frontera-noche-3.jpg', ancho: 2000, alto: 1111, alt: 'Aerial view at night', altEs: 'Vista aérea de noche' },
        ],
      },
      {
        titulo: 'The guide', tituloEs: 'La guía',
        texto: 'If several people are going to build it, anyone has to understand it. The leaflet explains the parts and the steps almost without words.',
        textoEs: 'Si se arma entre varios, cualquiera lo tiene que entender. El panfleto explica las piezas y los pasos casi sin palabras.',
        fotos: [
          { src: 'imagenes/frontera-panfleto-1.jpg', ancho: 2048, alto: 1323, alt: 'Frontera leaflet: cover, parts and corner', altEs: 'Panfleto de Frontera: portada, piezas y esquina' },
          { src: 'imagenes/frontera-panfleto-2.jpg', ancho: 2048, alto: 1323, alt: 'Frontera leaflet: assembly steps', altEs: 'Panfleto de Frontera: pasos del armado' },
        ],
      },
    ],
  },

  {
    // Los cuadros del muro son de Hirohiko Araki: el credito va siempre. El 3D esta en recorrido/.
    // El inmueble de la muestra vive en recorrido/inmueble/: la app es la misma para cualquier
    // otro, y se cambia esa carpeta (ver README). Los enlaces viejos (#cuarto, #ni-un-ladrillo)
    // siguen sirviendo (ANTES, en ficha.js).
    id: '3d-live-visualizer',
    portada: 2,
    categoria: 'grafico',
    grupo: 'interfaz',
    nombre: '3D Live Visualizer',
    tapa: 'imagenes/cuarto-ventanal.jpg',
    encuadre: '50% 50%',
    sombra: 0.4,
    tipo: 'App for real estate companies · Interactive 3D',
    tipoEs: 'App para inmobiliarias · 3D interactivo',
    descripcion:
      'An app for real estate companies to show their properties. Buyers walk through the place in ' +
      'the browser, look out of the window and check the measurements, even before it is built. The ' +
      'app and the code are already there: to show another property, only the renders change.',
    descripcionEs:
      'Una app para que las inmobiliarias muestren sus inmuebles. Quien quiere comprar camina el ' +
      'lugar en el navegador, mira por la ventana y revisa las medidas, aunque todavía no esté ' +
      'construido. La app y el código ya están: para mostrar otro inmueble solo cambian los renders.',
    ficha: [
      ['Date', 'December 2026', 'Diciembre de 2026'],
      ['Tools', 'Rhino, Blender, Three.js'],
      ['Sample', '45.66 m²: bedroom 28.25, bathroom 11.33, closet 6.08', '45,66 m²: cuarto 28,25, baño 11,33, closet 6,08'],
      ['Final product', 'Web app and three sets of renders of the same property', 'App web y tres juegos de renders del mismo inmueble'],
    ],
    recorrido: {
      enlace: 'recorrido/',
      titulo: '3D walkthrough of the sample property', tituloEs: 'Recorrido en 3D del inmueble de muestra',
      boton: 'Step in and walk', botonEs: 'Entrar y caminar',
      alt: 'Bedroom with a hammock, a bookcase and a large window over the city', altEs: 'Cuarto con hamaca, estantería y un ventanal hacia la ciudad',
    },
    fotos: [
      { src: 'imagenes/cuarto-ventanal.jpg', ancho: 2000, alto: 1250, alt: 'The bedroom facing the window, with the hammock and the bookcase', altEs: 'El cuarto hacia el ventanal, con la hamaca y la estantería' },
    ],
    proceso: [
      {
        titulo: 'Only the renders change', tituloEs: 'Solo cambian los renders',
        texto: 'The same room at three times of the day. The app does not know: it opens the renders it finds in the property’s folder. Another light, another finish or another property go in the same way.',
        textoEs: 'El mismo cuarto a tres horas del día. La app no se entera: abre los renders que encuentra en la carpeta del inmueble. Otra luz, otros acabados u otro inmueble entran igual.',
        lista: [['Sunset', 'The light it was designed for'], ['Morning', 'Clean light, lamps off'], ['Night', 'Lamps on and the city lit']],
        listaEs: [['Tarde', 'La luz con la que se pensó'], ['Mañana', 'Luz limpia y lámparas apagadas'], ['Noche', 'Lámparas prendidas y la ciudad encendida']],
        fotos: [
          { src: 'imagenes/cuarto-ventanal.jpg', ancho: 2000, alto: 1250, alt: 'The bedroom at sunset', altEs: 'El cuarto al atardecer' },
          { src: 'imagenes/cuarto-ventanal-manana.jpg', ancho: 2000, alto: 1250, alt: 'The same bedroom in the morning', altEs: 'El mismo cuarto en la mañana' },
          { src: 'imagenes/cuarto-ventanal-noche.jpg', ancho: 2000, alto: 1250, alt: 'The same bedroom at night, with the lamps on', altEs: 'El mismo cuarto de noche, con las lámparas prendidas' },
        ],
      },
      {
        titulo: 'The light is already inside', tituloEs: 'La luz ya viene adentro',
        texto: 'Blender calculates how the light bounces around the room and stores it on every surface. That is why you can walk without waiting for each image to render.',
        textoEs: 'Blender calcula cómo rebota la luz en el cuarto y la guarda en cada superficie. Por eso se puede caminar sin esperar a que se calcule cada imagen.',
        nota: 'The three large prints are by Hirohiko Araki (Steel Ball Run).',
        notaEs: 'Los tres cuadros grandes son de Hirohiko Araki (Steel Ball Run).',
        fotos: [
          { src: 'imagenes/cuarto-frente.jpg', ancho: 1666, alto: 2000, alt: 'The bed with the window light falling on the wall', altEs: 'La cama con la luz del ventanal sobre la pared' },
          { src: 'imagenes/cuarto-cuadros.jpg', ancho: 2000, alto: 1250, alt: 'Terracotta wall with three framed prints, a row of books and a plant', altEs: 'Muro terracota con tres cuadros, una fila de libros y una planta' },
        ],
      },
      {
        titulo: 'The sample property', tituloEs: 'El inmueble de muestra',
        texto: 'A bedroom on a high floor, with its bathroom and its closet. It was modelled to size in Rhino and furnished in Blender, so the measurements in the app are the ones on the plan.',
        textoEs: 'Un cuarto en un piso alto, con su baño y su closet. Se modeló a medida en Rhino y se vistió en Blender, así que las medidas de la app son las del plano.',
        fotos: [
          { src: 'imagenes/cuarto-hamaca.jpg', ancho: 2000, alto: 1250, alt: 'Hammock hanging in front of the window over the city', altEs: 'Hamaca colgada frente al ventanal y la ciudad' },
          { src: 'imagenes/cuarto-estanteria.jpg', ancho: 2000, alto: 1250, alt: 'Bookcase between the bathroom and closet doors', altEs: 'Estantería entre las puertas del baño y del closet' },
          { src: 'imagenes/cuarto-bano.jpg', ancho: 2000, alto: 1250, alt: 'Bathroom with a freestanding tub, wood wall and marble', altEs: 'Baño con tina exenta, muro de madera y mármol' },
          { src: 'imagenes/cuarto-closet.jpg', ancho: 2000, alto: 1250, alt: 'Closet with hanging clothes, drawers and a mirror at the end', altEs: 'Closet con ropa colgada, cajones y un espejo al fondo' },
        ],
      },
    ],
  },

  // ---------------- STRATEGY ----------------
  {
    // El buscador de tutelas de la Corte. Las capturas y los videos son del prototipo: los
    // casos, las entidades, las cifras y la usuaria son inventados. Si se cambian, que
    // sigan siendolo. Se hizo en equipo, dentro del mismo curso de SIICOR.
    id: 'pretoria',
    grupo: 'interfaz',
    portada: 3,
    categoria: 'estrategia',
    nombre: 'PretorIA',
    tapa: 'imagenes/pretoria-tapa.jpg',
    sombra: 0,
    encuadre: '86% 50%',
    tipo: 'Interface · Service design',
    tipoEs: 'Interfaz · Diseño de servicios',
    descripcion:
      'PretorIA is the AI search engine for tutelas at the Constitutional Court of Colombia. ' +
      'The redesign turns it into a tool to work a case from start to end: the statistics open, ' +
      'each department shows its tutelas, and the useful ones are kept in folders the whole ' +
      'office can follow. It is meant to speed up processes and ease the load on the judicial system.',
    descripcionEs:
      'PretorIA es el buscador de tutelas con IA de la Corte Constitucional de Colombia. El ' +
      'rediseño lo vuelve una herramienta para trabajar un caso de principio a fin: las ' +
      'estadísticas se abren, cada departamento muestra sus tutelas y las que sirven se guardan ' +
      'en carpetas que todo el despacho puede seguir. Está pensado para agilizar procesos y ' +
      'descongestionar el sistema judicial.',
    ficha: [
      ['Course', 'Design for justice, LabJusticia, Universidad de los Andes', 'Diseño para la justicia, LabJusticia, Universidad de los Andes'],
      ['Date', '2026'],
      ['Team', 'Diana Daza, Federico Toro, Silvia Reyes, Laura Rodríguez, Santiago Enciso'],
      ['Tools', 'GitHub, VS Code, Figma'],
      ['Final product', 'Working prototype', 'Prototipo funcional'],
    ],
    fotos: [
      { src: 'imagenes/pretoria-inicio.jpg', ancho: 1800, alto: 1125, alt: 'PretorIA home: a greeting and a single search field', altEs: 'Inicio de PretorIA: un saludo y un solo campo de búsqueda' },
    ],
    proceso: [
      {
        titulo: 'Respect the habit', tituloEs: 'Respetar la costumbre',
        texto: 'The Court works every day with these tools, so the redesign starts from what people already know by heart. Before drawing a screen, the team went to watch and interview those who use them.',
        textoEs: 'En la Corte se trabaja todos los días con estas herramientas, así que el rediseño parte de lo que la gente ya se sabe de memoria. Antes de dibujar una pantalla, el equipo fue a observar y a entrevistar a quienes las usan.',
        lamina: {
          renglones: [
            ['Muscle memory', 'Those who have used it for years are fond of it. Nothing disruptive.'],
            ['Alerts', 'They want the home page to tell them what is due.'],
            ['Small screens', 'Key sections look bad on them and tire the eyes.'],
            ['Parallel tools', 'For fear of making a mistake, many work first in Word or Excel.'],
          ],
          renglonesEs: [
            ['Memoria muscular', 'Quienes llevan años le tienen cariño. Nada disruptivo.'],
            ['Alertas', 'Quieren que el inicio les diga qué se vence.'],
            ['Pantallas pequeñas', 'Secciones clave se ven mal ahí y cansan la vista.'],
            ['Herramientas paralelas', 'Por miedo al error, muchos trabajan primero en Word o en Excel.'],
          ],
        },
      },
      {
        titulo: 'Statistics that open', tituloEs: 'Estadísticas que se abren',
        texto: 'Every bar, point and slice is a door: tapping it opens exactly the cases it counts. The figure stops being decoration and becomes the shortest way to the file.',
        textoEs: 'Cada barra, cada punto y cada porción es una puerta: al tocarla se abren justo los casos que cuenta. La cifra deja de ser un adorno y se vuelve el camino más corto al expediente.',
        nota: 'It is a prototype: the cases, entities and figures are made up.',
        notaEs: 'Es un prototipo: los casos, las entidades y las cifras son inventados.',
        fotos: [
          { src: 'imagenes/pretoria-graficas.jpg', clip: 'imagenes/pretoria-graficas.mp4', ancho: 1440, alto: 900, alt: 'Video: from the results to the statistics, chart by chart', altEs: 'Video: de los resultados a las estadísticas, gráfica por gráfica' },
        ],
      },
      {
        titulo: 'Each department, its tutelas', tituloEs: 'Cada departamento, sus tutelas',
        texto: 'The map can be tapped too. Choosing a department shows how many cases there are, and one more click lists the tutelas of that place without losing the search.',
        textoEs: 'El mapa también se toca. Al escoger un departamento se ve cuántos casos hay, y con otro clic salen las tutelas de ese lugar sin perder la búsqueda.',
        fotos: [
          { src: 'imagenes/pretoria-mapa.jpg', clip: 'imagenes/pretoria-mapa.mp4', ancho: 1440, alto: 900, alt: 'Video: tapping Antioquia on the map leaves 46 of 480 cases', altEs: 'Video: al tocar Antioquia en el mapa quedan 46 de 480 casos' },
        ],
      },
      {
        titulo: 'One folder per case', tituloEs: 'Una carpeta por caso',
        texto: 'The tutelas that are useful for a case go into its folder, from the list or by dragging them. The same one can be in several, and each folder has the name that person gives it.',
        textoEs: 'Las tutelas que sirven para un caso van a su carpeta, desde la lista o arrastrándolas. La misma puede estar en varias, y cada carpeta lleva el nombre que quiera quien la arma.',
        fotos: [
          { src: 'imagenes/pretoria-carpetas.jpg', clip: 'imagenes/pretoria-carpetas.mp4', ancho: 1440, alto: 900, alt: 'Video: a tutela is saved, put in a folder and dragged to another', altEs: 'Video: una tutela se guarda, se pone en una carpeta y se arrastra a otra' },
        ],
      },
      {
        titulo: 'For the whole office', tituloEs: 'Para todo el despacho',
        texto: 'A folder is exported in one click, ready to share with the office. That way everyone works with the same information, and nobody searches twice for what a colleague already found.',
        textoEs: 'Una carpeta se exporta con un clic, lista para compartirla con el despacho. Así todos trabajan con la misma información y nadie busca dos veces lo que otra persona ya encontró.',
        fotos: [
          { src: 'imagenes/pretoria-exportar.jpg', clip: 'imagenes/pretoria-exportar.mp4', ancho: 1440, alto: 900, alt: 'Video: the folder is opened and exported to Excel', altEs: 'Video: la carpeta se abre y se exporta a Excel' },
          { src: 'imagenes/pretoria-expediente.jpg', ancho: 1800, alto: 1125, alt: 'A ruling open in a side panel, over the list of results', altEs: 'Un fallo abierto en un panel lateral, sobre la lista de resultados' },
        ],
      },
    ],
  },
  {
    // Guardado: no sale en el sitio (sin  portada ). Sus links viejos llevan a PretorIA
    // (ficha.js). Las pantallas son del prototipo, con datos y nombre de ejemplo.
    id: 'siicor',
    grupo: 'interfaz',
    categoria: 'estrategia',
    nombre: 'SIICOR',
    tipo: 'Service design · Visual identity',
    tipoEs: 'Diseño de servicios · Identidad visual',
    descripcion:
      'SIICOR is the platform the Constitutional Court of Colombia works on every day. ' +
      'We researched how people use it and designed a visual identity and a prototype ' +
      'that improve it without breaking the way they already work. We also redesigned ' +
      'PretorIA, its AI search engine for tutelas.',
    descripcionEs:
      'SIICOR es la plataforma con la que trabaja todos los días la Corte Constitucional ' +
      'de Colombia. Investigamos cómo se usa y diseñamos una identidad visual y un ' +
      'prototipo que la mejoran sin romper la forma en que la gente ya trabaja. También ' +
      'rediseñamos PretorIA, su buscador de tutelas con IA.',
    ficha: [
      ['Course', 'Design for justice, LabJusticia, Universidad de los Andes', 'Diseño para la justicia, LabJusticia, Universidad de los Andes'],
      ['Date', '2026'],
      ['Team', 'Diana Daza, Federico Toro, Silvia Reyes, Laura Rodríguez, Santiago Enciso'],
      ['Tools', 'GitHub, VS Code, Figma'],
      ['Final product', 'Working prototypes of SIICOR and PretorIA, and implementation manual', 'Prototipos funcionales de SIICOR y PretorIA, y manual de implementación'],
    ],
    fotos: [
      { src: 'imagenes/siicor-inicio.jpg', ancho: 1800, alto: 1125, alt: 'Prototype home: pending work and quick accesses', altEs: 'Inicio del prototipo: pendientes y accesos rápidos' },
      { src: 'imagenes/siicor-ingreso.jpg', ancho: 1800, alto: 1125, alt: 'Prototype login with the new identity', altEs: 'Ingreso del prototipo con la identidad nueva' },
    ],
    // El orden es el de la presentacion de investigacion. Las laminas la redibujan
    // sin los nombres de la gente entrevistada: no se publican.
    proceso: [
      {
        titulo: 'What we assumed', tituloEs: 'Lo que supusimos',
        texto: 'More than 25 tools live inside SIICOR, and even so people work around it with Word and Excel. We arrived with three ideas about why. The research changed all three.',
        textoEs: 'Dentro de SIICOR conviven más de 25 herramientas, y aun así la gente trabaja por fuera, con Word y Excel. Llegamos con tres ideas de por qué. La investigación cambió las tres.',
        lamina: {
          tachado: [
            ['Unify everything', 'Each role needs its own tools.'],
            ['Fix the interface', 'It is also a communication problem.'],
            ['Start from zero', 'There was already a team, so our work complements theirs.'],
          ],
          tachadoEs: [
            ['Unificar todo', 'Cada rol necesita sus propias herramientas.'],
            ['Arreglar la interfaz', 'También es un problema de comunicación.'],
            ['Empezar de cero', 'Ya había un equipo, y lo nuestro complementa lo suyo.'],
          ],
        },
      },
      {
        titulo: 'In the field', tituloEs: 'En campo',
        texto: 'Only people from the Court can open SIICOR, so we went to see how it is used.',
        textoEs: 'SIICOR solo lo puede abrir la gente de la Corte, así que fuimos a ver cómo se usa.',
        lista: [
          ['Observing', 'We watched someone review cases, without stepping in.'],
          ['Interviewing', '45 minutes per person, in different offices.'],
          ['With their team', 'We designed the interview together with the people who build SIICOR.'],
        ],
        listaEs: [
          ['Observar', 'Miramos a una persona revisar tutelas, sin intervenir.'],
          ['Entrevistar', '45 minutos por persona, en distintas áreas.'],
          ['Con su equipo', 'La entrevista la diseñamos junto a quienes hacen SIICOR.'],
        ],
        lamina: {
          renglones: [
            ['Muscle memory', 'Those who have used it for years are fond of it. Nothing disruptive.'],
            ['Alerts', 'They want the home page to tell them what is due.'],
            ['Notices nobody reads', 'The messages shown at login are almost always skipped.'],
            ['Small screens', 'Key sections look bad on them and tire the eyes.'],
            ['Mistakes that cost time', 'A saved note cannot be edited, so many write it in Word first.'],
          ],
          renglonesEs: [
            ['Memoria muscular', 'Quienes llevan años le tienen cariño. Nada disruptivo.'],
            ['Alertas', 'Quieren que el inicio les diga qué se vence.'],
            ['Avisos que nadie lee', 'Los mensajes que salen al entrar casi siempre se saltan.'],
            ['Pantallas pequeñas', 'Secciones clave se ven mal ahí y cansan la vista.'],
            ['Errores que cuestan tiempo', 'Una anotación guardada no se puede editar, así que primero se escribe en Word.'],
          ],
        },
      },
      {
        titulo: 'Two opposite users', tituloEs: 'Dos usuarios opuestos',
        texto: 'We placed everyone by how much they use SIICOR and how much they like it. Two characters came out of that, and the design had to work for both.',
        textoEs: 'Ubicamos a todos según cuánto usan SIICOR y cuánto lo quieren. De ahí salieron dos personajes, y el diseño tenía que servirles a los dos.',
        lista: [
          ['Siicorlover', 'Loves it even though it is not perfect. Fears losing the shortcuts.'],
          ['Toxiicor', 'Hates it because they know it inside out. Fears the change will be just makeup.'],
        ],
        listaEs: [
          ['Siicorlover', 'Lo ama aunque no sea perfecto. Teme perder sus atajos.'],
          ['Toxiicor', 'Lo odia porque lo conoce todo. Teme que el cambio sea solo maquillaje.'],
        ],
        lamina: {
          matriz: { ejes: ['Loves SIICOR', 'Hates SIICOR', 'Uses it little', 'Uses it a lot'], puntos: [[78, 24, 'Siicorlover'], [78, 76, 'Toxiicor']] },
          matrizEs: { ejes: ['Ama a SIICOR', 'Odia a SIICOR', 'Lo usa poco', 'Lo usa mucho'], puntos: [[78, 24, 'Siicorlover'], [78, 76, 'Toxiicor']] },
        },
      },
      {
        titulo: 'The loop', tituloEs: 'El ciclo',
        texto: 'When we joined the pieces, the problem turned out to feed itself. A note that cannot be corrected causes fear, fear sends people to Word, and the double work brings more mistakes.',
        textoEs: 'Al unir las piezas, el problema resultó alimentarse solo. Una anotación que no se puede corregir da miedo, el miedo manda a la gente a Word, y el doble trabajo trae más errores.',
        lamina: {
          ciclo: ['Notes that cannot be corrected', 'Fear of making a mistake', 'Parallel tools', 'Duplicated tasks', 'More workload', 'Tiredness', 'More annotation mistakes'],
          cicloEs: ['Anotaciones que no se corrigen', 'Miedo al error', 'Herramientas paralelas', 'Tareas duplicadas', 'Más carga laboral', 'Fatiga', 'Más errores de anotación'],
        },
      },
      {
        titulo: 'The counter-brief', tituloEs: 'El contrarreto',
        texto: 'With all that, we rewrote the brief we had been given. This question guided the rest.',
        textoEs: 'Con todo eso reescribimos el reto que nos habían dado. Esta pregunta guio lo demás.',
        lamina: {
          pregunta: 'How might we define, from strategy, a visual identity for SIICOR, applied in prioritised quick wins that respect its users’ muscle memory and the current platform?',
          preguntaEs: '¿Cómo definir, desde la estrategia, una identidad visual para SIICOR que se aplique en quick wins priorizados que respeten la memoria muscular de sus usuarios y la plataforma actual?',
        },
      },
      {
        titulo: 'The brainstorm', tituloEs: 'La lluvia de ideas',
        texto: 'We came up with 27 ideas. These fourteen were grouped into four families.',
        textoEs: 'Sacamos 27 ideas. Estas catorce quedaron en cuatro familias.',
        lamina: {
          renglones: [
            ['Organisation', 'Drag files, cases as cards, custom folders, timeline.'],
            ['Navigation', 'Search with filters, drop-down menu, favourite tools, location indicator.'],
            ['Visual design', 'Intuitive design, colour labels, custom screen, tabs.'],
            ['Viewing', 'Reading mode, document preview.'],
          ],
          renglonesEs: [
            ['Organización', 'Arrastrar archivos, expedientes en tarjetas, carpetas personalizadas, línea de tiempo.'],
            ['Navegación', 'Buscador con filtros, menú desplegable, herramientas favoritas, indicador de ubicación.'],
            ['Diseño visual', 'Diseño intuitivo, etiquetas de colores, pantalla personalizada, pestañas.'],
            ['Visualización', 'Modo lectura, vista previa de documentos.'],
          ],
        },
      },
      {
        titulo: 'The prototype', tituloEs: 'El prototipo',
        texto: 'It is a change that respects habit: the menu keeps the same order and the same names.',
        textoEs: 'Es un cambio que respeta la costumbre: el menú conserva el mismo orden y los mismos nombres.',
        lista: [
          ['Login', 'The new identity shows from the first screen.'],
          ['Notices', 'They are sorted by urgency, so what matters is not skipped.'],
          ['Appearance', 'Each person chooses palette, theme and text size.'],
        ],
        listaEs: [
          ['Ingreso', 'La identidad nueva se ve desde la primera pantalla.'],
          ['Avisos', 'Se ordenan por urgencia, para que lo importante no se salte.'],
          ['Apariencia', 'Cada quien escoge paleta, tema y tamaño de letra.'],
        ],
        nota: 'Screens with sample data.',
        notaEs: 'Pantallas con datos de ejemplo.',
        fotos: [
          { src: 'imagenes/siicor-ingreso.jpg', ancho: 1800, alto: 1125, alt: 'Prototype login with the new identity', altEs: 'Ingreso del prototipo con la identidad nueva' },
          { src: 'imagenes/siicor-avisos.jpg', ancho: 1800, alto: 1125, alt: 'Prototype inbox with notices sorted by urgency', altEs: 'Bandeja del prototipo con los avisos ordenados por urgencia' },
          { src: 'imagenes/siicor-apariencia.jpg', ancho: 1800, alto: 1125, alt: 'Appearance menu: seven palettes, light and dark theme, three text sizes', altEs: 'Menú de apariencia: siete paletas, tema claro y oscuro, tres tamaños de letra' },
        ],
      },
      {
        // Los casos, las entidades y las cifras de estas pantallas son inventados. Si se
        // cambian las capturas, que sigan siendolo.
        titulo: 'PretorIA', tituloEs: 'PretorIA',
        texto: 'It is the Court’s search engine for tutelas, the claims that protect fundamental rights, and it uses AI to classify them. It opens from SIICOR in its own window, so we redesigned it as part of the same family.',
        textoEs: 'Es el buscador de tutelas de la Corte, y usa IA para clasificarlas. Se abre desde SIICOR en su propia ventana, así que lo rediseñamos como parte de la misma familia.',
        lista: [
          ['Search', 'A single field to search the text of the tutelas, with dates, case number and exclusions at hand.'],
          ['Read', 'The ruling opens next to the list, so the search is not lost.'],
          ['Understand', 'The charts can be tapped: each bar opens the cases it counts.'],
          ['Save', 'The useful ones go into folders each person names.'],
        ],
        listaEs: [
          ['Buscar', 'Un solo campo para buscar en el texto de las tutelas, con fechas, número de caso y exclusiones a la mano.'],
          ['Leer', 'El fallo se abre al lado de la lista, sin perder la búsqueda.'],
          ['Entender', 'Las gráficas se tocan: cada barra abre los casos que cuenta.'],
          ['Guardar', 'Las que sirven van a carpetas que cada quien nombra.'],
        ],
        nota: 'It is a prototype: the cases, entities and figures are made up.',
        notaEs: 'Es un prototipo: los casos, las entidades y las cifras son inventados.',
        fotos: [
          { src: 'imagenes/pretoria-buscar.jpg', ancho: 1800, alto: 1125, alt: 'PretorIA home: a greeting and a single search field', altEs: 'Inicio de PretorIA: un saludo y un solo campo de búsqueda' },
          { src: 'imagenes/pretoria-fallo.jpg', ancho: 1800, alto: 1125, alt: 'A ruling open in a side panel, over the list of results', altEs: 'Un fallo abierto en un panel lateral, sobre la lista de resultados' },
          { src: 'imagenes/pretoria-cifras.jpg', ancho: 1800, alto: 1125, alt: 'Statistics with sample figures: instances, dates and people under special protection', altEs: 'Estadísticas con cifras de ejemplo: instancias, fechas y sujetos de especial protección' },
          { src: 'imagenes/pretoria-guardados.jpg', ancho: 1800, alto: 1125, alt: 'Saved tutelas, organised in folders', altEs: 'Tutelas guardadas, organizadas en carpetas' },
        ],
      },
    ],
  },

  // ---------------- AUDIOVISUAL ----------------
  {
    // Guardado desde el 2026-12-28: su puesto lo tomo 3D Live Visualizer. Para volver a mostrarlo,
    // ponle  portada.
    id: 'mordiendo',
    grupo: 'espacio',
    categoria: 'audiovisual',
    nombre: 'Mordiendo el polvo',
    tapa: 'imagenes/mordiendo-3.jpg',
    encuadre: '50% 56%',
    sombra: 0.48,
    tipo: 'Photography · Audiovisual',
    tipoEs: 'Fotografía · Audiovisual',
    descripcion:
      'A small motocross series, shot in one day in May 2025.',
    descripcionEs:
      'Pequeña serie de motocross, hecha en un día de mayo de 2025.',
    ficha: [
      ['Date', 'May 2025', 'Mayo de 2025'],
      ['Tools', 'Photography · Lightroom · Slow shutter', 'Fotografía · Lightroom · Baja obturación'],
      ['Final product', 'A small photo series', 'Una pequeña serie de fotos'],
    ],
    fotos: [
      { src: 'foto-portada.jpg', ancho: 2560, alto: 1707, alt: 'Mordiendo el polvo collection' },
    ],
    proceso: [
      {
        titulo: 'Process',
        tituloEs: 'Proceso',
        texto: 'Slow shutter photography: the camera moves with the bike, and the speed stays in the photo.',
        textoEs: 'Fotografía de slow shutter: la cámara se mueve con la moto y la velocidad queda en la foto.',
        fotos: [
          { src: 'imagenes/mordiendo-1.jpg', ancho: 1800, alto: 2400, alt: 'Rider in mid-air against blurred trees, in black and white', altEs: 'Piloto en el aire frente a árboles barridos, en blanco y negro' },
          { src: 'imagenes/mordiendo-2.jpg', ancho: 1800, alto: 2400, alt: 'Rider landing a jump over the dust, in black and white', altEs: 'Piloto cayendo de un salto sobre el polvo, en blanco y negro' },
          { src: 'imagenes/mordiendo-3.jpg', ancho: 1800, alto: 1800, alt: 'Side view of the bike in the air over a green blur', altEs: 'La moto de lado, en el aire, sobre un barrido verde' },
          { src: 'imagenes/mordiendo-4.jpg', ancho: 1800, alto: 1800, alt: 'Front of the red bike riding on dirt', altEs: 'Frente de la moto roja rodando sobre la tierra' },
        ],
      },
    ],
  },
  {
    id: 'i-dont-like-sand',
    grupo: 'video',
    portada: 4,
    categoria: 'audiovisual',
    nombre: "I Don’t Like Sand",
    tipo: 'Short film',
    tipoEs: 'Corto audiovisual',
    descripcion:
      "A short of about 20 seconds shot in Galaxy’s Edge, at Disney’s Hollywood Studios. " +
      'It invites you back to the nostalgia of watching Star Wars.',
    descripcionEs:
      "Un corto de unos 20 segundos grabado en Galaxy’s Edge, en Disney’s Hollywood Studios. " +
      'Invita a la nostalgia de ver Star Wars.',
    ficha: [
      ['Date', 'Published September 2026', 'Publicado en septiembre de 2026'],
      ['Team', 'Solo project: shooting, editing and color', 'Proyecto individual: grabación, edición y color'],
      ['Tools', 'Sony a6400, DaVinci Resolve'],
      ['Audio', 'Star Wars: Episode II, Attack of the Clones', 'Star Wars: Episodio II, El ataque de los clones'],
    ],
    video: 'https://www.youtube.com/embed/adVgbqGQa_o',
    fotos: [],
  },
];

// Solo salen los que tienen  portada, en su orden.
window.PROYECTOS = window.PROYECTOS
  .filter(function (p) { return p.portada; })
  .sort(function (a, b) { return a.portada - b.portada; });
