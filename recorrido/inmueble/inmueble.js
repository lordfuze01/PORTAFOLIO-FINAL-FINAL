// EL INMUEBLE que muestra 3D Live Visualizer. La app (../recorrido.js y ../estilo.css) no sabe
// nada de este lugar: todo lo que cambia de un inmueble a otro esta en esta carpeta.
//
//   inmueble.js              este archivo: nombres, medidas, plano y luces
//   modelo.glb               el espacio, exportado de Blender
//   caminable.json           por donde se puede caminar
//   color.bin                el revelado: la misma vista de color de los renders
//   tarde/ manana/ noche/    un juego de renders por cada luz, con la foto de la portada
//   pesos.json               cuanto pesa cada archivo (lo escribe scripts/web_pesos.py)
//
// Todo va en metros. En el plano, x crece hacia la derecha; y, hacia el fondo del cuarto. La
// fachada, con los ventanales, esta en y = 0.
export default {
  // >>> LAS LUCES: cada una es una carpeta con los mismos renders a otra hora. Para agregar una
  // se pone la carpeta y una linea aqui. La que dice  abre  es la primera que se ve.
  luces: [
    { id: 'manana', es: 'Mañana', en: 'Morning' },
    { id: 'tarde', es: 'Tarde', en: 'Sunset', abre: true },
    { id: 'noche', es: 'Noche', en: 'Night' }
  ],

  // >>> LOS AMBIENTES.
  //   piso     las esquinas, en orden
  //   entra    donde se para quien toca su nombre, y hacia donde mira:  [x, y, mira x, mira y]
  //   cotas    las medidas que se dibujan en el piso:  [desde, hasta]
  //   alto     la esquina donde se marca el alto
  //   metros   el sitio libre del piso donde van los m²
  //   ventana  su rotulo:  donde es [x, y, a que alto]
  //   grupos   las partes del modelo que son de este ambiente (g_... en Blender)
  //   reflejo  desde donde se hizo su render de reflejos
  salas: {
    cuarto: {
      es: 'Cuarto', en: 'Bedroom', area: 28.25,
      piso: [[0, 0], [4.6, 0], [4.6, 6], [-0.5, 6], [-0.5, 4.7], [0, 4.7]],
      entra: [3.55, 3.05, 1.6, 0.2],
      cotas: [[[0, 0.35], [4.6, 0.35]], [[2.75, 0], [2.75, 6]]],
      alto: [4.55, 0.05],
      metros: [1.7, 1.75],
      ventana: { es: 'Ventanal', en: 'Window', ancho: 4.2, alto: 2.85, donde: [2.3, 0, 2.72] },
      grupos: ['cuarto', 'muebles', 'objetos'],
      reflejo: [2, 2.4]
    },
    bano: {
      es: 'Baño', en: 'Bathroom', area: 11.33,
      piso: [[-5, 0], [-0.2, 0], [-0.2, 2.4], [-5, 2.4]],
      entra: [-1.05, 0.85, -5, 1],
      cotas: [[[-5, 0.3], [-0.2, 0.3]], [[-1.6, 0], [-1.6, 2.4]]],
      alto: [-4.95, 0.05],
      metros: [-2.5, 0.9],
      grupos: ['bano'],
      reflejo: [-2.4, 0.8]
    },
    closet: {
      es: 'Closet', en: 'Closet', area: 6.08,
      piso: [[-3.4, 2.6], [-0.2, 2.6], [-0.2, 4.5], [-3.4, 4.5]],
      entra: [-0.75, 3.72, -3.4, 3.6],
      cotas: [[[-3.4, 3.7], [-0.2, 3.7]], [[-1.8, 2.6], [-1.8, 4.5]]],
      alto: [-3.35, 4.4],
      metros: [-1.5, 3.7],
      grupos: ['closet'],
      reflejo: [-1.7, 3.65]
    }
  },
  alto: 3.1,                          // del piso al techo
  empieza: [3.75, 4.05, 2, 0.45],     // la primera vista:  [x, y, mira x, mira y]

  // >>> LA CIUDAD: foto de 360 grados. Por los ventanales solo se ve una mitad (de 0 a 1, de
  // izquierda a derecha de la foto); la otra no se carga.
  ciudad: { ancho: 6144, alto: 3072, desde: 0.5, hasta: 1 },

  // >>> EL PLANO visto desde arriba. Los pisos salen de  salas ; aqui va el resto, en trazos de
  // SVG donde y = 0 es la pared del fondo y crece hacia la fachada.
  plano: {
    caja: [-5.2, -0.2, 10, 6.4],
    muebles: {
      cuarto: 'M1.44 .62H3.26V2.76H1.44ZM1.6 .75H2.28V1.2H1.6ZM2.42 .75H3.1V1.2H2.42ZM1.44 1.55H3.26M0 2.95H.33V4.65H0M0 3.8H.33M1.65 5.05H4.05M1.95 5.05Q2.85 4.3 3.75 5.05Q2.85 5.8 1.95 5.05',
      bano: 'M-4.863 4.308A.363 .363 0 0 1 -4.137 4.308V5.292A.363 .363 0 0 1 -4.863 5.292ZM-3.95 3.6V4.55H-3.05M-3 3.6V4.55M-1.2 3.6V4.55M-2.9 3.6V4.1H-1.3V3.6M-.85 3.6V3.96A.18 .18 0 0 0 -.49 3.96V3.6',
      closet: 'M-3.4 1.8H-.2M-3.4 2.8H-1.2V3.4M-2.7 1.5V1.8M-1.9 1.5V1.8M-1.1 1.5V1.8M-2.6 2.8V3.4M-1.9 2.8V3.4'
    },
    puertas: 'M-.2 5.7V4.8H0V5.7ZM-.2 2.45V1.65H0V2.45Z',
    vidrios: 'M.2 6.1H4.4M-4.8 6.1H-1.4'
  }
};
