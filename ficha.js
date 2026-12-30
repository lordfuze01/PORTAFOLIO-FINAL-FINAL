// ====== PROYECTOS: LA LISTA Y LA FICHA DE CADA UNO ======
// La usan trabajos.html y trabajos-{grafico,estrategia,audiovisual}.html, que son iguales.
// Sin #id en la direccion sale la lista; con #id-del-proyecto, ese proyecto. Todo el
// contenido viene de proyectos.js, y de una cosa a otra se pasa sin volver a cargar.
//  1. EL MARCO no cambia nunca: arriba el menu del sitio, a la izquierda la HOJA (arena,
//     con lo que se lee) y a la derecha la PARED (taupe, con lo que se ve). Los unicos
//     colores que cambian son los de las imagenes.
//  2. LA LISTA: los nombres en la hoja y, en la pared, la foto del que se señala. Con mas
//     de seis proyectos las filas se aprietan y sale un filtro por tipo.
//  3. LA FICHA: va por capitulos. El texto se queda quieto (position: sticky) mientras pasan
//     las imagenes de las que habla. Abajo en la hoja, siempre en el mismo sitio, los
//     capitulos y los dos vecinos: el proyecto anterior y el que sigue. Tambien se pasa con
//     las flechas del teclado, y Esc vuelve a la lista.
//  4. Al pasar de uno a otro los nombres viajan a su nuevo puesto y la pared cambia detras.
//     Al final de cada ficha esta la puerta del que sigue, con su foto.
//  5. Clic en una foto (el cursor dice "Ampliar"): se enfoca sola al centro; clic o Esc
//     la devuelve. Si el proyecto trae "video" (YouTube o Vimeo), va de primero. Los
//     "clip" son videos cortos que se repiten; clic los pausa.
//  6. La PIEZA VIVA: el capitulo que trae "pieza" es un dibujo en 3D que se carga al
//     acercarse (Frontera: galopea.js; estilos al final de pagina.css).
// El idioma es el del resto del sitio (sitio.js corre antes que este). Sin GSAP, con
// "menos movimiento" o en pantallas de menos de 650px todo funciona igual, sin vuelos.
(function () {
  'use strict';

  var cuerpo = document.body;
  var proyectos = window.PROYECTOS || [];
  var vista = document.getElementById('vista');
  if (!vista) return;
  var menu = document.getElementById('menuToggle');
  var cursorEl = document.getElementById('fichaCursor');

  var hayGsap = typeof gsap !== 'undefined';
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var escritorio = window.matchMedia('(min-width: 650px)');

  var es, T;
  function leerIdioma() {
    es = document.documentElement.lang === 'es';
    T = es
      ? { pronto: 'Próximamente', masPronto: 'Próximamente: más sobre este proyecto.', proyectos: 'Proyectos', lema: 'Cosas distintas, la misma cabeza.', todos: 'Todos', filtro: 'Filtrar por tipo', mas: 'Más en Behance', verlo: 'Ver el proyecto', vecinos: 'Otros proyectos', antes: 'Proyecto anterior', sigue: 'Siguiente proyecto', ampliar: 'Ampliar', cerrar: 'Cerrar', noche: 'Pasar del día a la noche', capitulos: 'capítulos', capitulo: 'Capítulo', de: 'de', pausar: 'Pausar', seguir: 'Seguir' }
      : { pronto: 'Coming soon', masPronto: 'Coming soon: more about this project.', proyectos: 'Work', lema: 'Different things, same head.', todos: 'All', filtro: 'Filter by type', mas: 'More on Behance', verlo: 'See the project', vecinos: 'Other projects', antes: 'Previous project', sigue: 'Next project', ampliar: 'Zoom', cerrar: 'Close', noche: 'Go from day to night', capitulos: 'chapters', capitulo: 'Chapter', de: 'of', pausar: 'Pause', seguir: 'Play' };
  }
  leerIdioma();
  // Los tipos del filtro (proyectos.js -> grupo): en ingles y en espanol.
  var GRUPOS = { espacio: ['Space', 'Espacio'], interfaz: ['Interface', 'Interfaz'], video: ['Video', 'Video'] };
  var MUCHOS = 6; // desde cuantos proyectos la lista se aprieta y sale el filtro
  // Los datos de la ficha, en espanol.
  var DATOS = { Date: 'Fecha', Tools: 'Herramientas', Process: 'Proceso', 'Final product': 'Producto final', Course: 'Curso', Area: 'Área', Materials: 'Materiales', Team: 'Equipo', '3D credits': 'Créditos 3D', Sample: 'La muestra' };
  // Un campo de proyectos.js en el idioma de la pagina ("campoEs" si existe).
  function dato(p, campo) {
    var v = (es && p[campo + 'Es']) || p[campo] || '';
    return esPendiente(v) ? (campo === 'descripcion' ? T.masPronto : T.pronto) : v;
  }

  function conVuelos() {
    return hayGsap && !menosMovimiento && escritorio.matches;
  }

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function esPendiente(valor) {
    return /^(coming soon|pr[oó]ximamente)/i.test(String(valor).trim());
  }
  // Proyecto sin fotos todavia: una sola casilla "Coming soon", para que igual se
  // pueda abrir y leer.
  var HUECO = { hueco: true, ancho: 4, alto: 3 };
  // Si no tiene fotos pero si video de YouTube, la casilla es la
  // miniatura del video (16:9; hqdefault siempre existe y sus franjas
  // negras quedan fuera con object-fit: cover).
  function fotosDe(p) {
    if (p.fotos && p.fotos.length) return p.fotos;
    var id = youtubeId(p.video);
    if (id) return [{ miniatura: true, src: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg', ancho: 16, alto: 9 }];
    return [HUECO];
  }
  function imagen(f, extra) {
    if (f.clip) return '<video src="' + esc(f.clip) + '" poster="' + esc(f.src) + '" width="' + f.ancho + '" height="' + f.alto +
      '" aria-label="' + esc(extra.alt) + '" muted loop playsinline preload="none"' + (menosMovimiento ? ' controls' : '') + '></video>';
    if (f.hueco) return '<span class="mz-hueco"><span>' + T.pronto + '</span></span>';
    return '<img src="' + esc(f.src) + '" alt="' + esc(extra.alt) + '" width="' + f.ancho + '" height="' +
      f.alto + '" decoding="async"' + (extra.lazy ? ' loading="lazy"' : '') + ' />';
  }
  // Link de YouTube (normal, corto o el src del iframe de "Insertar") ->
  // el id de 11 caracteres del video (o null).
  function youtubeId(url) {
    var m = url && String(url).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/);
    return m ? m[1] : null;
  }
  // Link de YouTube o Vimeo -> direccion para incrustarlo (o null).
  function videoEmbed(url) {
    if (!url) return null;
    var id = youtubeId(url);
    if (id) return 'https://www.youtube.com/embed/' + id + '?rel=0';
    var m = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return 'https://player.vimeo.com/video/' + m[1] + '?dnt=1';
    return null;
  }
  function buscar(id) {
    return proyectos.filter(function (p) { return p.id === id; })[0] || null;
  }
  function ponerRect(el, r) {
    el.style.left = r.left + 'px';
    el.style.top = r.top + 'px';
    el.style.width = r.width + 'px';
    el.style.height = r.height + 'px';
  }
  var FLECHA = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 50H90M54 14L90 50L54 86" /></svg>';
  var AFUERA = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 86L86 14M28 14H86V72" /></svg>';
  function encuadre(p) { return p.encuadre ? ' style="object-position: ' + esc(p.encuadre) + '"' : ''; }
  // El nombre de un proyecto, donde sea que salga: ficha.js lo lleva de un puesto a otro.
  function nombre(p, etiqueta, extra) { return '<' + etiqueta + ' data-nombre="' + p.id + '"' + (extra || '') + '>' + esc(p.nombre) + '</' + etiqueta + '>'; }
  function cada(donde, sel, f) { Array.prototype.forEach.call(donde.querySelectorAll(sel), f); }
  function traerFoto(img) { if (img && img.hasAttribute('data-src')) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); } }

  // ------------------------------------------------------------------
  // LA LISTA
  // ------------------------------------------------------------------
  var apuntado = 0, capa = 1, filtro = '';
  function grupoDe(p) { return GRUPOS[p.grupo] ? GRUPOS[p.grupo][es ? 1 : 0] : ''; }
  function construirLista() {
    var larga = proyectos.length > MUCHOS;
    var tipos = larga ? Object.keys(GRUPOS).filter(function (g) { return proyectos.some(function (p) { return p.grupo === g; }); }) : [];
    function boton(g, texto, n) { return '<button type="button" data-grupo="' + g + '" aria-pressed="' + (g === filtro) + '">' + texto + ' <span>' + n + '</span></button>'; }
    vista.innerHTML = '<div class="vista__pared"></div><div class="vista__panel"></div>' +
      '<section class="lista' + (larga ? ' lista--larga' : '') + '">' +
        '<h1 id="vistaTitulo" tabindex="-1">' + T.proyectos + '</h1><p>' + T.lema + '</p>' +
        (tipos.length > 1 ? '<div class="lista__filtro" role="group" aria-label="' + T.filtro + '">' + boton('', T.todos, proyectos.length) + tipos.map(function (g) {
          return boton(g, GRUPOS[g][es ? 1 : 0], proyectos.filter(function (p) { return p.grupo === g; }).length);
        }).join('') + '</div>' : '') +
        '<ol class="lista__filas">' + proyectos.map(function (p) {
          var f = window.fichaCorta(p);
          return '<li data-grupo="' + (p.grupo || '') + '"><a class="fila" data-ficha="' + p.id + '" href="' + esc(f.enlace) + '">' +
            '<span class="fila__foto"><img data-src="' + esc(f.foto) + '" alt="" decoding="async"' + encuadre(p) + ' /></span>' +
            nombre(p, 'b') + '<span class="fila__tipo">' + esc(larga ? grupoDe(p) || f.tipo : f.tipo) + '</span></a></li>';
        }).join('') + '</ol>' +
        '<a class="lista__mas" href="https://www.behance.net/santiagenciso1" target="_blank" rel="noopener">' + T.mas + AFUERA + '</a>' +
      '</section>';
  }
  // Señalar una fila: se voltea (tinta por papel) y su foto entra a la pared desde el lado
  // de donde viene el cursor.
  function apuntar(i, sinPasar) {
    var filas = vista.querySelectorAll('.fila'), fila = filas[i], antes = vista.querySelector('.fila.is-on');
    if (!fila || fila === antes) return;
    var img = fila.querySelector('img'), foto = img.parentNode, desde = i > apuntado ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)';
    if (antes) antes.classList.remove('is-on');
    fila.classList.add('is-on');
    apuntado = i;
    traerFoto(img);
    function subir() {
      if (apuntado !== i) return;
      foto.style.zIndex = ++capa;
      if (antes && !sinPasar && !menosMovimiento && escritorio.matches && foto.animate) foto.animate({ clipPath: [desde, 'inset(0 0 0 0)'] }, { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    }
    if (img.complete) subir(); else if (img.decode) img.decode().then(subir, subir); else img.onload = subir;
  }
  function conectarLista() {
    var filas = vista.querySelectorAll('.fila');
    Array.prototype.forEach.call(filas, function (f, i) {
      f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') apuntar(i); });
      f.addEventListener('focus', function () { apuntar(i); });
    });
    cada(vista, '.lista__filtro button', function (b) {
      b.addEventListener('click', function () { filtrar(b.getAttribute('data-grupo')); });
    });
    filtrar(filtro);
    apuntar(apuntado, true);
    // Las demas fotos: en el celular al acercarse; en la pared, cuando el navegador descanse.
    if (escritorio.matches) (window.requestIdleCallback || setTimeout)(function () { cada(vista, '.fila img[data-src]', function (i, k) { if (k < 8) traerFoto(i); }); });
    else {
      var cerca = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { traerFoto(x.target); cerca.unobserve(x.target); } }); }, { root: vista, rootMargin: '80% 0px' });
      cada(vista, '.fila img', function (i) { cerca.observe(i); });
    }
  }
  function filtrar(g) {
    filtro = g;
    var primera = -1;
    cada(vista, '.lista__filtro button', function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-grupo') === g); });
    cada(vista, '.lista__filas li', function (li, i) {
      li.hidden = !!g && li.getAttribute('data-grupo') !== g;
      if (!li.hidden && (primera < 0 || i === apuntado)) primera = i;
    });
    apuntar(primera);
  }

  // ------------------------------------------------------------------
  // LA FICHA
  // ------------------------------------------------------------------
  var estado = 'abierta'; // abierta | foco | cerrando (la foto vuelve a su puesto)
  var actual = null;
  var enfoque = null;

  // LAS LAMINAS: cuadros hechos con texto, para lo que no tiene foto.
  var LAMINAS = {
    renglones: function (filas) {
      return '<dl>' + filas.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>';
    },
    tachado: function (filas) {
      return '<ul>' + filas.map(function (f) { return '<li><s>' + esc(f[0]) + '</s><p>' + esc(f[1]) + '</p></li>'; }).join('') + '</ul>';
    },
    matriz: function (m) {
      return m.ejes.map(function (e, i) { return '<span class="eje eje--' + i + '">' + esc(e) + '</span>'; }).join('') +
        m.puntos.map(function (q) { return '<b style="left:' + q[0] + '%;top:' + q[1] + '%">' + esc(q[2]) + '</b>'; }).join('');
    },
    // Las causas en ronda, y entre una y otra un tramo de linea con su punta.
    ciclo: function (nodos) {
      var n = nodos.length, tramos = '', textos = '';
      function en(t) { var a = t / n * 2 * Math.PI - Math.PI / 2; return [50 + 36 * Math.cos(a), 50 + 37 * Math.sin(a), a]; }
      nodos.forEach(function (texto, i) {
        var p = en(i), d = en(i + 0.36), h = en(i + 0.64), g = h[2] + Math.PI / 2 + 0.12;
        function ala(s) { return (h[0] - 2.2 * Math.cos(g + s)).toFixed(1) + ' ' + (h[1] - 2.2 * Math.sin(g + s)).toFixed(1); }
        textos += '<li style="left:' + p[0].toFixed(1) + '%;top:' + p[1].toFixed(1) + '%">' + esc(texto) + '</li>';
        tramos += '<path d="M' + d[0].toFixed(1) + ' ' + d[1].toFixed(1) + 'A36 37 0 0 1 ' + h[0].toFixed(1) + ' ' + h[1].toFixed(1) +
          'M' + ala(0.6) + 'L' + h[0].toFixed(1) + ' ' + h[1].toFixed(1) + 'L' + ala(-0.6) + '"/>';
      });
      return '<svg viewBox="0 0 100 100" aria-hidden="true">' + tramos + '</svg><ol>' + textos + '</ol>';
    },
    pregunta: function (texto) { return '<p>' + esc(texto) + '</p>'; },
  };
  function lamina(l) {
    var tipo = Object.keys(LAMINAS).filter(function (k) { return l[k]; })[0];
    return '<div class="lamina lamina--' + tipo + '"><div class="lamina__cara">' + LAMINAS[tipo]((es && l[tipo + 'Es']) || l[tipo]) + '</div></div>';
  }

  function foto(f, p, ya) {
    return '<figure class="vista__foto' + (f.hueco ? ' vista__foto--hueco' : f.clip ? ' vista__foto--clip' : '') + '">' +
      imagen(f, { alt: (es && f.altEs) || f.alt || p.nombre, lazy: !ya }) + '</figure>';
  }
  function filas(lista) {
    return lista.map(function (l) { return '<div><dt>' + esc(l[0]) + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('');
  }
  // Un capitulo: el texto a la izquierda, lo que cuenta a la derecha.
  function capitulo(c, k, p) {
    var lista = (es && c.listaEs) || c.lista;
    var fotos = c.fotos || [];
    var sigue = lista && fotos.length > 1 && lista.length === fotos.length;
    return '<section class="paso" id="paso-' + (k + 1) + '">' +
      '<div class="paso__texto">' +
        '<h2 tabindex="-1">' + esc(dato(c, 'titulo')) + '</h2>' +
        '<p>' + esc(dato(c, 'texto')) + '</p>' +
        (lista ? '<dl class="paso__lista' + (sigue ? ' paso__lista--sigue' : '') + '">' + filas(lista) + '</dl>' : '') +
        (c.pieza ? '<div class="paso__vivo"></div>' : '') +
        (c.nota ? '<p class="paso__nota">' + esc(dato(c, 'nota')) + '</p>' : '') +
      '</div>' +
      '<div class="paso__media">' +
        (c.pieza ? '<div class="armado"><div class="armado__hoja">' +
          '<img class="armado__portada" src="' + esc(p.fotos[0].src) + '" alt="' + esc((es && p.fotos[0].altEs) || p.fotos[0].alt) + '" /></div></div>' : '') +
        (c.lamina ? lamina(c.lamina) : '') +
        (c.noche ? '<div class="noche">' + [c.noche.de, c.noche.a].map(function (f) { return imagen(f, { alt: (es && f.altEs) || f.alt, lazy: true }); }).join('') +
          '<input type="range" min="0" max="100" value="50" aria-label="' + T.noche + '" /></div>' : '') +
        fotos.map(function (f) { return foto(f, p); }).join('') +
      '</div></section>';
  }

  // Un vecino: el proyecto anterior o el que sigue, abajo en la hoja. Al señalarlo se voltea
  // y asoma su foto en la pared.
  function vecino(p, cual) {
    var f = window.fichaCorta(p);
    return '<a class="vecino vecino--' + cual + '" data-ficha="' + p.id + '" href="' + esc(f.enlace) + '" aria-label="' + T[cual] + ': ' + esc(p.nombre) + '">' +
      FLECHA + nombre(p, 'span') + '<i class="vecino__foto" aria-hidden="true"><img data-src="' + esc(f.foto) + '" alt=""' + encuadre(p) + ' /></i></a>';
  }
  function junto(p, d) { var n = proyectos.length; return proyectos[(proyectos.indexOf(p) + d + n) % n]; }

  // Las fotos del comienzo: las que ningun capitulo muestra despues.
  function alComienzo(p) {
    var contadas = {};
    (p.proceso || []).forEach(function (c) {
      if (c.pieza) contadas[p.fotos[0].src] = true;
      (c.fotos || []).forEach(function (f) { contadas[f.src] = true; });
    });
    return fotosDe(p).filter(function (f) { return !contadas[f.src] && !((f.hueco || f.miniatura) && videoEmbed(p.video)); });
  }

  function construirVista(p) {
    var proceso = p.proceso || [];
    var sigue = junto(p, 1), antes = junto(p, -1);
    var embed = videoEmbed(p.video);
    // referrerpolicy: YouTube exige saber desde que sitio se incrusta; sin
    // eso sale "Error 153 / video player configuration error".
    var video = embed
      ? '<div class="vista__video"><iframe src="' + esc(embed) + '" title="' + esc(p.nombre) + '"' +
        ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"' +
        ' referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'
      : '';
    var paseo = p.recorrido
      ? '<a class="paseo" href="' + esc(p.recorrido.enlace) + '" data-paseo="' + esc(p.recorrido.tituloEs) + '" data-paseo-en="' + esc(p.recorrido.titulo) + '">' +
        '<img src="' + esc(p.tapa) + '" alt="' + esc(dato(p.recorrido, 'alt')) + '" /><span class="paseo__ir">' + esc(dato(p.recorrido, 'boton')) +
        FLECHA + '</span></a>'
      : '';
    var ficha = (p.ficha || []).map(function (fila) {
      var pronto = esPendiente(fila[1]);
      return '<div><dt>' + esc((es && DATOS[fila[0]]) || fila[0]) + '</dt><dd' + (pronto ? ' class="is-pendiente">' + T.pronto : '>' + esc((es && fila[2]) || fila[1])) + '</dd></div>';
    }).join('') + (p.behance ? '<div><dt>Behance</dt><dd><a href="' + esc(p.behance) + '" target="_blank" rel="noopener">' + T.verlo + AFUERA + '</a></dd></div>' : '');
    vista.innerHTML =
      '<div class="vista__velo"></div><div class="vista__pared"></div><div class="vista__panel"></div>' +
      '<div class="tira">' +
        (proceso.length > 1 ? '<div class="tira__capitulos"><button type="button" class="tira__cuenta" aria-expanded="false" aria-controls="capitulos"><span></span>' +
          '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 68L50 32L86 68" /></svg></button><ol id="capitulos" hidden>' +
          [{ titulo: p.nombre }].concat(proceso).map(function (c, k) {
            return '<li><button type="button" data-paso="' + k + '">' + esc(dato(c, 'titulo')) + '</button></li>';
          }).join('') + '</ol></div>' : '') +
        (sigue === p ? '' : '<nav class="tira__vecinos" aria-label="' + T.vecinos + '">' + (antes === sigue ? '' : vecino(antes, 'antes')) + vecino(sigue, 'sigue') + '</nav>') +
      '</div>' +
      '<section class="paso paso--inicio" id="paso-0">' +
        '<div class="paso__texto">' +
          nombre(p, 'h1', ' id="vistaTitulo" tabindex="-1"') +
          (p.tipo ? '<p class="vista__tipo">' + esc(dato(p, 'tipo')) + '</p>' : '') +
          '<p class="vista__desc">' + esc(dato(p, 'descripcion')) + '</p>' +
          '<dl class="vista__ficha">' + ficha + '</dl>' +
        '</div>' +
        '<div class="paso__media">' + paseo + video + alComienzo(p).map(function (f) { return foto(f, p, true); }).join('') + '</div>' +
      '</section>' +
      proceso.map(function (c, k) { return capitulo(c, k, p); }).join('') +
      (sigue === p ? '' : '<a class="vista__sigue" data-ficha="' + sigue.id + '" href="' + esc(window.fichaCorta(sigue).enlace) + '">' +
        '<span class="vista__sigue-texto"><span>' + T.sigue + '</span>' + nombre(sigue, 'strong') + '<span>' + esc(dato(sigue, 'tipo')) + '</span></span>' +
        '<span class="vista__sigue-foto"><img src="' + esc(window.fichaCorta(sigue).foto) + '" alt="" loading="lazy" decoding="async"' + encuadre(sigue) + ' /></span></a>');
  }

  // La pieza viva: su archivo se pide una sola vez, al abrir su ficha.
  var viva = null;
  var pedidas = {};
  function traerPieza(nombre) {
    function archivo(src) {
      return new Promise(function (listo, fallo) {
        var s = document.createElement('script');
        s.src = src;
        s.onload = listo;
        s.onerror = fallo;
        document.head.appendChild(s);
      });
    }
    return pedidas[nombre] || (pedidas[nombre] = archivo('./' + nombre + '.js'));
  }
  function montarPieza(nombre, caja) {
    var p = actual;
    traerPieza(nombre).then(function () {
      if (actual !== p || !document.contains(caja)) return;
      viva = window.PIEZAS[nombre](caja, {
        rueda: function () { return vista; },
        // En escritorio, lo que dice cada paso va con el texto, a la izquierda.
        texto: function () { return escritorio.matches ? vista.querySelector('.paso__vivo') : null; },
        idioma: es ? 'es' : 'en',
        quieto: menosMovimiento,
        alCambiar: actualizarEtiqueta,
      });
      if (!viva) caja.classList.add('is-foto');
    }, function () { caja.classList.add('is-foto'); });
  }

  // ---- Por donde va la lectura: los capitulos y las filas que siguen a su foto.
  var pasoActual = -1;
  function leer() {
    if (!actual) return;
    var alto = window.innerHeight, ahora = 0;
    var pasos = vista.querySelectorAll('.paso');
    Array.prototype.forEach.call(pasos, function (s, k) { if (s.getBoundingClientRect().top <= alto * 0.4) ahora = k; });
    if (ahora !== pasoActual) {
      pasoActual = ahora;
      cada(vista, '[data-paso]', function (b, k) {
        if (k === ahora) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      cada(vista, '.tira__cuenta span', function (s) {
        var n = pasos.length - 1;
        s.textContent = ahora ? T.capitulo + ' ' + ahora + ' ' + T.de + ' ' + n : n + ' ' + T.capitulos;
      });
    }
    var lista = pasos[ahora].querySelector('.paso__lista--sigue');
    if (!lista) return;
    var cual = 0, cerca = Infinity;
    Array.prototype.forEach.call(pasos[ahora].querySelectorAll('.vista__foto'), function (f, k) {
      var r = f.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - alto * 0.45);
      if (d < cerca) { cerca = d; cual = k; }
    });
    Array.prototype.forEach.call(lista.children, function (fila, k) { fila.classList.toggle('is-on', k === cual); });
  }
  // Un texto mas alto que la pantalla sube con ella hasta que se lee completo, y ahi
  // se queda quieto.
  function acomodarTextos() {
    if (!actual) return;
    if (escritorio.matches) {
      var cabe = vista.clientHeight - vista.querySelector('.tira').offsetHeight - 16;
      cada(vista, '.paso__texto', function (t) { t.style.top = Math.min(0, cabe - t.offsetHeight) + 'px'; });
    }
    leer();
  }
  vista.addEventListener('scroll', leer, { passive: true });
  window.addEventListener('resize', acomodarTextos);

  // Los capitulos se abren hacia arriba, desde su renglon. Clic afuera o Esc los cierra.
  function verCapitulos(si) {
    var b = vista.querySelector('.tira__cuenta');
    if (!b || (b.getAttribute('aria-expanded') === 'true') === si) return false;
    b.setAttribute('aria-expanded', si);
    document.getElementById('capitulos').hidden = !si;
    return true;
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('.tira__cuenta')) verCapitulos(e.target.closest('.tira__cuenta').getAttribute('aria-expanded') !== 'true');
    else if (!e.target.closest('#capitulos')) verCapitulos(false);
  });

  function conectarVista() {
    var velo = vista.querySelector('.vista__velo');
    pasoActual = -1;
    cada(vista, '[data-paso]', function (b, k) {
      b.addEventListener('click', function () {
        var s = document.getElementById('paso-' + k);
        verCapitulos(false);
        vista.scrollTo({ top: s.offsetTop, behavior: menosMovimiento ? 'auto' : 'smooth' });
        s.querySelector('h1, h2').focus({ preventScroll: true });
      });
    });
    cada(vista, '.vecino', function (a) {
      ['pointerenter', 'focus'].forEach(function (cuando) { a.addEventListener(cuando, function () { if (conMouse) traerFoto(a.querySelector('img')); }); });
    });
    velo.addEventListener('click', desenfocar);
    // loading="lazy" no se adelanta dentro de una caja con scroll propio: las fotos se
    // piden aqui, una pantalla antes de verse.
    var pedir = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.loading = 'eager'; pedir.unobserve(e.target); } });
    }, { root: vista, rootMargin: '100% 0px' });
    Array.prototype.forEach.call(vista.querySelectorAll('img[loading="lazy"]'), function (i) { pedir.observe(i); });
    // Los clips solo corren mientras se ven. Un clic los para y los sigue.
    var clips = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !v._parado && !menosMovimiento) v.play().catch(function (e) { if (e.name === 'NotAllowedError') v.controls = true; }); else v.pause();
      });
    }, { root: vista, threshold: 0.35 });
    Array.prototype.forEach.call(vista.querySelectorAll('video'), function (v) {
      clips.observe(v);
      if (menosMovimiento) return;
      v.tabIndex = 0;
      function alternar() { v._parado = !v.paused; if (v.paused) v.play(); else v.pause(); actualizarEtiqueta(); }
      v.addEventListener('click', alternar);
      v.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); alternar(); } });
    });
    // Con la puerta del que sigue a la vista, su boton de abajo (celular) sobra.
    var puerta = vista.querySelector('.vista__sigue');
    vista.classList.remove('is-final');
    if (puerta) new IntersectionObserver(function (e) { vista.classList.toggle('is-final', e[e.length - 1].isIntersecting); }, { root: vista, threshold: 0.12 }).observe(puerta);
    // La pieza se carga cuando falta poco para llegar a ella.
    var caja = vista.querySelector('.armado');
    if (caja) {
      var nombre = actual.proceso.filter(function (c) { return c.pieza; })[0].pieza;
      var mirar = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        mirar.disconnect();
        montarPieza(nombre, caja);
      }, { root: vista, rootMargin: '150% 0px' });
      mirar.observe(caja);
    }
    // Del dia a la noche: la linea va donde este el dedo o el cursor.
    Array.prototype.forEach.call(vista.querySelectorAll('.noche'), function (n) {
      var linea = n.querySelector('input');
      function poner() { n.style.setProperty('--corte', linea.value + '%'); }
      function seguir(e) {
        if (e.type === 'pointermove' && !e.buttons) return;
        var r = n.getBoundingClientRect();
        linea.value = (e.clientX - r.left) / r.width * 100;
        poner();
      }
      linea.addEventListener('input', poner);
      n.addEventListener('pointerdown', seguir);
      n.addEventListener('pointermove', seguir);
    });

  }
  vista.addEventListener('click', function (e) {
    var fig = e.target.closest('.vista__foto');
    if (fig && escritorio.matches && !fig.matches('.vista__foto--hueco, .vista__foto--clip')) enfocar(fig);
  });

  function vuelo(img, rect) {
    var c = img.cloneNode();
    c.removeAttribute('loading');
    c.removeAttribute('id');
    c.className = 'mz-vuelo';
    c.alt = '';
    ponerRect(c, rect);
    document.body.appendChild(c);
    return c;
  }
  // Recorrido con giro 3D: se inclina a mitad de camino y llega derecha.
  function volar(tl, c, destino, inicio, duracion, giroY, giroX) {
    tl.to(c, { left: destino.left, top: destino.top, width: destino.width, height: destino.height,
               duration: duracion, ease: 'expo.inOut' }, inicio)
      .to(c, { rotationY: giroY, rotationX: giroX, transformPerspective: 1100,
               duration: duracion / 2, ease: 'sine.in' }, inicio)
      .to(c, { rotationY: 0, rotationX: 0, duration: duracion / 2, ease: 'sine.out' }, inicio + duracion / 2);
  }

  // Pone un proyecto en el marco, o la lista si p es null.
  var enlaceLista = document.querySelector('.barra nav a[href^="trabajos"]'), cuenta = document.querySelector('.barra__cuenta');
  function mostrar(p) {
    if (viva) viva.cerrar();
    viva = null;
    quitarFoco();
    actual = p;
    var cual = proyectos.indexOf(p);
    document.title = (p ? p.nombre : T.proyectos) + ' · Santiago Enciso';
    if (enlaceLista) enlaceLista.setAttribute('aria-current', p ? 'true' : 'page');
    if (cuenta) cuenta.textContent = p ? cual + 1 + '/' + proyectos.length : '';
    if (p) { apuntado = cual; construirVista(p); } else construirLista();
    vista.scrollTop = 0;
    if (p) { conectarVista(); acomodarTextos(); } else conectarLista();
    actualizarEtiqueta();
  }

  // Enfoque: una foto sola, grande, al centro de la pantalla.
  function enfocar(fig) {
    if (estado !== 'abierta') return;
    var img = fig.querySelector('img');
    var desde = fig.getBoundingClientRect();
    var proporcion = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : desde.width / desde.height;
    var ancho = Math.min(window.innerWidth * 0.86, window.innerHeight * 0.86 * proporcion);
    var alto = ancho / proporcion;
    var destino = { left: (window.innerWidth - ancho) / 2, top: (window.innerHeight - alto) / 2, width: ancho, height: alto };
    var velo = vista.querySelector('.vista__velo');
    estado = 'foco';
    vista.classList.add('is-foco');
    var c = vuelo(img, desde);
    fig.style.opacity = 0;
    enfoque = { fig: fig, c: c };
    actualizarEtiqueta();
    if (!conVuelos()) {
      ponerRect(c, destino);
      velo.style.opacity = 1;
      return;
    }
    var tl = gsap.timeline();
    tl.to(velo, { opacity: 1, duration: 0.55, ease: 'power2.out' }, 0);
    volar(tl, c, destino, 0, 0.95, -16, 8);
  }

  function quitarFoco() {
    if (!enfoque) return;
    if (hayGsap) gsap.killTweensOf([enfoque.c, vista.querySelector('.vista__velo')]);
    enfoque.fig.style.opacity = '';
    enfoque.c.remove();
    var velo = vista.querySelector('.vista__velo');
    if (velo) velo.style.opacity = 0;
    vista.classList.remove('is-foco');
    enfoque = null;
    estado = 'abierta';
  }

  function desenfocar() {
    if (estado !== 'foco' || !enfoque) return;
    if (!conVuelos()) { quitarFoco(); actualizarEtiqueta(); return; }
    estado = 'cerrando';
    var e = enfoque;
    var destino = e.fig.getBoundingClientRect();
    var velo = vista.querySelector('.vista__velo');
    var tl = gsap.timeline({
      onComplete: function () {
        if (enfoque !== e) return;   // ya se paso a otro proyecto
        estado = 'foco';
        quitarFoco();
        actualizarEtiqueta();
      },
    });
    tl.to(velo, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 0.2);
    volar(tl, e.c, destino, 0, 0.9, 16, -8);
  }

  // ------------------------------------------------------------------
  // LA DIRECCION, Y EL PASO DE UNO A OTRO
  // ------------------------------------------------------------------
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !actual || (menu && menu.getAttribute('aria-expanded') === 'true')) return;
    if (e.key === 'Escape') {
      if (verCapitulos(false)) vista.querySelector('.tira__cuenta').focus();
      else if (estado === 'foco') desenfocar();
      else if (estado === 'abierta') ir(null, -1);
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && estado === 'abierta' && !e.target.closest('input, video, canvas')) {
      var d = e.key === 'ArrowRight' ? 1 : -1;
      e.preventDefault();
      if (rumbo) ir(junto(rumbo, d), d);
    }
  });

  // Las cuatro paginas trabajos* son iguales: cambia la direccion y todo se arma aqui mismo.
  // La hoja cambia de una vez y los nombres (el del proyecto y los de sus vecinos) viajan a su
  // nuevo puesto; los mueve este archivo, porque Safari esconde lo que lleva su propio
  // view-transition-name. La pared entra desde abajo hacia adelante, y desde arriba hacia atras. La
  // puerta del final ya es el comienzo de la otra ficha: sube entera.
  var paso = null, rumbo = null; // rumbo: a cual va (null es la lista), aunque todavia no abra
  function pasar(p, sentido, puerta) {
    if (p === rumbo) return;
    var de = rumbo, raiz = document.documentElement;
    rumbo = p;
    function cambiar() {
      mostrar(p);
      (p ? document.getElementById('vistaTitulo') : vista.querySelector('.fila.is-on')).focus({ preventScroll: true });
    }
    if (menosMovimiento || !sentido || !vista.animate) { cambiar(); return; }
    var curva = 'cubic-bezier(0.77, 0, 0.18, 1)', antes = puestos(), viajes = [];
    function viajar() { viajes.forEach(function (v) { v.play(); }); vista.classList.add('anda'); }
    function cambiarConViaje() {
      cambiar();
      vista.classList.remove('anda');
      vista.classList.add('entra', 'sin-asomo'); // el cursor quedo encima: la foto del vecino espera a que se mueva
      var ahora = puestos();
      Object.keys(ahora).forEach(function (id) {
        var d = antes[id], h = ahora[id], k = d && d.cuerpo / h.cuerpo;
        var v = d
          ? h.el.animate({ transform: ['translate(' + (d.x - h.x).toFixed(1) + 'px, ' + (d.y - h.y + (1 - k) * h.alto / 2).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')', 'none'],
              color: h.el.closest('.fila.is-on') ? ['#211B18', '#211B18', '#EDE7E4'] : [] }, { duration: 700, easing: curva, fill: 'backwards' })
          : p ? h.el.animate({ opacity: [0, 1] }, { duration: 350, delay: 350, fill: 'backwards' }) : null;
        if (v) { v.pause(); viajes.push(v); }
      });
    }
    function llegar() { vista.classList.remove('entra', 'anda'); }
    if (!document.startViewTransition) { cambiarConViaje(); viajar(); setTimeout(llegar, 1200); return; }

    // La foto viaja si es la misma que abre el otro lado.
    function primera(q) { return q.recorrido ? q.tapa : videoEmbed(q.video) ? '' : (alComienzo(q)[0] || {}).src; }
    function fotoEn(q) { return vista.querySelector(q ? '.paso--inicio .paso__media img' : '.fila.is-on img'); }
    var sale = puerta ? puerta.querySelector('img') : fotoEn(de), llega = p ? primera(p) : window.fichaCorta(de).foto, tapas = [];
    var r = sale && sale.getBoundingClientRect();
    function tapa(el) { if (el) { el.style.viewTransitionName = 'tapa'; tapas.push(el); } }
    function sinTapa() { tapas.forEach(function (el) { el.style.viewTransitionName = ''; }); tapas = []; }
    var misma = r && r.width && r.bottom > 0 && r.top < window.innerHeight && llega && sale.getAttribute('src') === llega;

    var ancho = window.innerWidth, alto = window.innerHeight, arriba = vista.getBoundingClientRect().top;
    var hoja = puerta || !escritorio.matches ? 0 : vista.querySelector('.vista__panel').offsetWidth;
    var desde = puerta ? Math.max(arriba, puerta.getBoundingClientRect().top) : alto;
    raiz.setAttribute('data-pasa', '');
    if (misma) tapa(sale);
    var este = paso = document.startViewTransition(function () {
      sinTapa();
      cambiarConViaje();
      if (misma) tapa(fotoEn(p));
    });
    function fin() {
      if (paso !== este) return;
      sinTapa();
      raiz.removeAttribute('data-pasa');
      llegar();
    }
    este.ready.then(function () {
      viajar();
      // Lo que ya se ve de la pagina nueva: el menu, la hoja y la pared hasta y.
      function forma(y) {
        return 'polygon(' + (sentido > 0
          ? [[0, 0], [ancho, 0], [ancho, arriba], [hoja, arriba], [hoja, y], [ancho, y], [ancho, alto], [0, alto]]
          : [[0, 0], [ancho, 0], [ancho, y], [hoja, y], [hoja, alto], [0, alto]]).map(function (q) { return q[0] + 'px ' + q[1].toFixed(1) + 'px'; }).join(', ') + ')';
      }
      raiz.animate({ clipPath: sentido > 0 ? [forma(desde), forma(arriba)] : [forma(arriba), forma(alto)] },
        { duration: 800, easing: curva, fill: 'both', pseudoElement: '::view-transition-new(root)' });
    }).catch(viajar); // si el navegador la salta, igual abre
    este.finished.then(fin, fin);
  }
  // Donde esta cada nombre y de que tamaño. Si la puerta del final ya tapa la tira, los de la
  // tira no estan a la vista.
  function puestos() {
    var hay = {}, final = vista.querySelector('.vista__sigue'), tira = vista.querySelector('.tira');
    var tapada = final && escritorio.matches && final.getBoundingClientRect().top < window.innerHeight - tira.offsetHeight;
    cada(vista, '[data-nombre]', function (el) {
      var id = el.getAttribute('data-nombre'), r = el.getBoundingClientRect(), estilo = getComputedStyle(el);
      if (hay[id] || !r.width || r.bottom <= 0 || r.top >= window.innerHeight || (tapada && tira.contains(el))) return;
      hay[id] = { el: el, x: r.left, y: r.top, cuerpo: parseFloat(estilo.fontSize), alto: parseFloat(estilo.lineHeight) };
      hay[id].y += (hay[id].alto - hay[id].cuerpo) / 2; // el renglon de cada sitio tiene otro alto: cuenta desde la letra
      hay[id].alto = hay[id].cuerpo;
    });
    return hay;
  }
  function ir(p, sentido, puerta) {
    history.pushState(null, '', p ? window.fichaCorta(p).enlace : 'trabajos.html');
    pasar(p, sentido, puerta);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.fila, .vecino, .vista__sigue, .barra nav a[href^="trabajos"]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var p = buscar(a.getAttribute('data-ficha'));
    e.preventDefault();
    if (p === rumbo) { vista.scrollTo({ top: 0, behavior: menosMovimiento ? 'auto' : 'smooth' }); return; }
    if (a.matches('.fila')) apuntar(proyectos.indexOf(p), true);
    ir(p, p && !a.matches('.vecino--antes') ? 1 : -1, a.matches('.vista__sigue') ? a : null);
  });
  // Atras y adelante del navegador, o una direccion escrita a mano.
  function porDireccion(e) {
    var p = delHash();
    pasar(p, e.hasUAVisualTransition ? 0 : proyectos.indexOf(p) > proyectos.indexOf(rumbo) ? 1 : -1);
  }
  window.addEventListener('popstate', porDireccion);
  window.addEventListener('hashchange', porDireccion);
  // Proyectos que cambiaron de nombre: los links viejos siguen sirviendo.
  var ANTES = { siicor: 'pretoria', cuarto: '3d-live-visualizer', 'ni-un-ladrillo': '3d-live-visualizer' };
  function delHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    return buscar(ANTES[id] || id);
  }

  // ------------------------------------------------------------------
  // CURSOR CON ETIQUETA (Ampliar / Cerrar), solo con mouse
  // ------------------------------------------------------------------
  var etiqueta = '';
  var mouseX = -200;
  var mouseY = -200;
  function ponerEtiqueta(t) {
    if (!cursorEl || t === etiqueta) return;
    etiqueta = t;
    if (t) cursorEl.textContent = t;
    cursorEl.classList.toggle('is-visible', !!t);
  }
  function etiquetaPara(t) {
    if (estado === 'foco') return T.cerrar;
    if (estado !== 'abierta' || !t || !t.closest || !escritorio.matches) return '';
    if (t.closest('.vista__foto--hueco, .vista__video, .noche, .lamina')) return '';
    if (t.closest('.vista__foto--clip')) return t.paused ? T.seguir : T.pausar;
    if (t.closest('.vista__foto')) return T.ampliar;
    if (t.closest('a, button')) return '';
    if (t.closest('[data-cursor]')) return t.closest('[data-cursor]').getAttribute('data-cursor');
    return '';
  }
  function actualizarEtiqueta() {
    if (!conMouse) return;
    ponerEtiqueta(etiquetaPara(document.elementFromPoint(mouseX, mouseY)));
  }
  if (conMouse && cursorEl) {
    cuerpo.classList.add('con-cursor');
    var cursorX = mouseX;
    var cursorY = mouseY;
    var siguiendo = false;
    var seguir = function () {
      cursorX += (mouseX - cursorX) * 0.3;
      cursorY += (mouseY - cursorY) * 0.3;
      cursorEl.style.transform = 'translate3d(' + cursorX + 'px, ' + cursorY + 'px, 0) translate(-50%, -50%)';
      if (Math.abs(mouseX - cursorX) > 0.2 || Math.abs(mouseY - cursorY) > 0.2) requestAnimationFrame(seguir);
      else siguiendo = false;
    };
    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      ponerEtiqueta(etiquetaPara(e.target));
      if (!e.target.closest || !e.target.closest('.tira')) vista.classList.remove('sin-asomo');
      if (!siguiendo) {
        siguiendo = true;
        requestAnimationFrame(seguir);
      }
    });
  }

  // Si cambian el idioma en el menu, se arma otra vez en el mismo punto.
  document.addEventListener('idioma', function () {
    var y = vista.scrollTop;
    leerIdioma();
    mostrar(actual);
    vista.scrollTop = y;
  });

  rumbo = delHash();
  mostrar(rumbo);
})();
