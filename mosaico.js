// ====== TRABAJOS: MOSAICO + VISTA DE PROYECTO (estilo gilhuybrecht.com) ======
// Compartido por trabajos-grafico.html, trabajos-estrategia.html y
// trabajos-audiovisual.html. Lee los proyectos de proyectos.js (los de
// la categoria de <body data-categoria="...">) y arma:
//  1. El MOSAICO: todas las fotos de esos proyectos, cada proyecto
//     numerado 1, 2, 3... con su nombre sobre la primera foto. Al pasar
//     el cursor por un proyecto, los demas se apagan.
//  2. La VISTA del proyecto al hacer clic, contada por capitulos: el texto a la
//     izquierda y lo que ese texto cuenta a la derecha. Mientras pasan las
//     imagenes de un capitulo, su texto se queda quieto (position: sticky). Al
//     abrir, las fotos "vuelan" del mosaico a su sitio. "Volver" o Esc la cierran.
//     Abajo a la izquierda, el indice de los capitulos.
//     Clic en una foto (el cursor dice "Ampliar"): se enfoca sola al centro;
//     clic o Esc la devuelve. Si el proyecto trae "video" (link de YouTube o
//     Vimeo), va de primero.
//  4. Las AREAS de la cabecera (Graphic / Strategy / Audiovisual): una
//     hairline se desliza bajo el area que tenga el cursor.
//  3. La DIRECCION cambia a #id-del-proyecto: el link se puede compartir
//     y el boton "atras" del navegador cierra el proyecto.
//  5. La PIEZA VIVA: el capitulo que trae "pieza" es un dibujo en 3D que se carga
//     al acercarse (Frontera: galopea.js; estilos al final de pagina.css).
// El idioma es el del resto del sitio (sitio.js corre antes que este).
// Sin GSAP, con "menos movimiento" o en pantallas de menos de 650px todo
// funciona igual, solo que sin los vuelos.
(function () {
  'use strict';

  var cuerpo = document.body;
  var categoria = cuerpo.getAttribute('data-categoria');
  var proyectos = (window.PROYECTOS || []).filter(function (p) {
    return p.categoria === categoria;
  });
  var mosaico = document.getElementById('mosaico');
  // Llegando desde las franjas (trabajos.html o la home), el mosaico no se
  // asoma detras y al cerrar se vuelve a ellas.
  var origen = document.referrer.split(/[?#]/)[0];
  var desdeFranjas = origen.indexOf(location.origin + '/') === 0 && /\/((trabajos|index)(\.html)?)?$/.test(origen);
  if (location.hash && desdeFranjas) mosaico.style.visibility = 'hidden';
  var vista = document.getElementById('vista');
  if (!mosaico || !vista) return;

  var cabecera = document.getElementById('mosaicoCabecera');
  var menu = document.getElementById('menuToggle');
  var areas = document.getElementById('mosaicoAreas');
  var cursorEl = document.getElementById('mosaicoCursor');
  var cargador = document.getElementById('mosaicoCargador');
  var indice = document.getElementById('mosaicoIndice');

  var hayGsap = typeof gsap !== 'undefined';
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var escritorio = window.matchMedia('(min-width: 650px)');

  // Los vuelos solo tienen sentido con la vista dividida (>=650px).
  var es = document.documentElement.lang === 'es';
  var T = es
    ? { pronto: 'Próximamente', masPronto: 'Próximamente: más sobre este proyecto.', volver: 'Volver', ampliar: 'Ampliar', cerrar: 'Cerrar', abrir: 'Abrir ', imagen: ', imagen ', vacio: 'Pronto hay proyectos nuevos.', noche: 'Pasar del día a la noche', indice: 'Capítulos' }
    : { pronto: 'Coming soon', masPronto: 'Coming soon: more about this project.', volver: 'Back', ampliar: 'Zoom', cerrar: 'Close', abrir: 'Open ', imagen: ', image ', vacio: 'New projects coming soon.', noche: 'Go from day to night', indice: 'Chapters' };
  // Los datos de la ficha, en espanol.
  var DATOS = { Date: 'Fecha', Tools: 'Herramientas', Process: 'Proceso', 'Final product': 'Producto final', Course: 'Curso', Materials: 'Materiales', Team: 'Equipo', '3D credits': 'Créditos 3D' };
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
  // Proyecto sin fotos todavia: una sola casilla "Coming soon" en el
  // mosaico, para que igual se pueda abrir y leer.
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
    for (var k = 0; k < proyectos.length; k++) if (proyectos[k].id === id) return proyectos[k];
    return null;
  }
  function ponerRect(el, r) {
    el.style.left = r.left + 'px';
    el.style.top = r.top + 'px';
    el.style.width = r.width + 'px';
    el.style.height = r.height + 'px';
  }

  // ------------------------------------------------------------------
  // 1. MOSAICO
  // ------------------------------------------------------------------
  var items = [];
  if (!proyectos.length) {
    mosaico.innerHTML = '<p class="mosaico__vacio">' + T.vacio + '</p>';
  }
  proyectos.forEach(function (p) {
    var fotos = fotosDe(p);
    fotos.forEach(function (f, i) {
      var a = document.createElement('a');
      a.className = 'mosaico__item' +
        (i === 0 ? ' mosaico__item--primero' : '') +
        (i >= 2 ? ' mosaico__item--extra' : '');
      a.href = '#' + p.id;
      a.setAttribute('data-proyecto', p.id);
      a.setAttribute('aria-label', T.abrir + p.nombre + (fotos.length > 1 ? T.imagen + (i + 1) : ''));
      a.innerHTML =
        '<span class="mosaico__rotulo" aria-hidden="true">' +
          '<span class="mosaico__nombre">' + (i === 0 ? esc(p.nombre) : '') + '</span>' +
          '<span class="mosaico__num">' + (i + 1) + '</span>' +
        '</span>' +
        '<span class="mosaico__marco" style="aspect-ratio: ' + f.ancho + ' / ' + f.alto + '">' +
          imagen(f, { alt: '', lazy: items.length >= 14 }) +
        '</span>';
      mosaico.appendChild(a);
      items.push({ el: a, marco: a.querySelector('.mosaico__marco'), p: p, i: i });
    });
  });

  // Lista de proyectos de la cabecera (la columna "Recognition" de la
  // referencia): pasar el cursor resalta el proyecto, clic lo abre.
  if (indice) {
    var lista = indice.querySelector('ul');
    lista.innerHTML = proyectos.length
      ? proyectos.map(function (p) {
          return '<li><a href="#' + p.id + '" data-proyecto="' + p.id + '"><span class="mz-sube">' +
            esc(p.nombre) + '</span></a></li>';
        }).join('')
      : '<li><span class="mz-sube">' + T.pronto + '</span></li>';
  }

  // Resaltado: el proyecto bajo el cursor queda entero, los demas al 20%.
  var resaltado = null;
  function resaltar(id) {
    if (id === resaltado) return;
    resaltado = id;
    items.forEach(function (it) {
      it.el.classList.toggle('is-apagado', !!id && it.p.id !== id);
    });
  }
  if (conMouse) {
    // En los huecos entre fotos se mantiene el ultimo resaltado (si se
    // apagara y prendiera al cruzar cada hueco, parpadearia).
    mosaico.addEventListener('mouseover', function (e) {
      if (estado !== 'mosaico') return;
      var a = e.target.closest('.mosaico__item');
      if (a) resaltar(a.getAttribute('data-proyecto'));
    });
    mosaico.addEventListener('mouseleave', function () { resaltar(null); });
    if (indice) {
      indice.addEventListener('mouseover', function (e) {
        var a = e.target.closest('a[data-proyecto]');
        if (a && estado === 'mosaico') resaltar(a.getAttribute('data-proyecto'));
      });
      indice.addEventListener('mouseleave', function () { resaltar(null); });
    }
  }

  // ------------------------------------------------------------------
  // 2. VISTA DEL PROYECTO
  // ------------------------------------------------------------------
  var estado = 'mosaico'; // abriendo | abierta | foco | cerrando
  var actual = null;
  var origenFoco = null;
  var empujado = false;       // la entrada #id del historial la pusimos nosotros
  var cerrarAlAbrir = false;  // "atras" llego mientras se estaba abriendo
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
    return '<figure class="vista__foto' + (f.hueco ? ' vista__foto--hueco' : '') + '" data-src="' + esc(f.src || '') + '">' +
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
        (c.pieza ? '<div class="armado"><div class="armado__hoja" data-src="' + esc(p.fotos[0].src) + '">' +
          '<img class="armado__portada" src="' + esc(p.fotos[0].src) + '" alt="' + esc((es && p.fotos[0].altEs) || p.fotos[0].alt) + '" /></div></div>' : '') +
        (c.lamina ? lamina(c.lamina) : '') +
        (c.noche ? '<div class="noche">' + [c.noche.de, c.noche.a].map(function (f) { return imagen(f, { alt: (es && f.altEs) || f.alt, lazy: true }); }).join('') +
          '<input type="range" min="0" max="100" value="50" aria-label="' + T.noche + '" /></div>' : '') +
        fotos.map(function (f) { return foto(f, p); }).join('') +
      '</div></section>';
  }

  function construirVista(p) {
    var proceso = p.proceso || [];
    var embed = videoEmbed(p.video);
    // Al comienzo van las fotos que ningun capitulo muestra despues.
    var contadas = {};
    proceso.forEach(function (c) {
      if (c.pieza) contadas[p.fotos[0].src] = true;
      (c.fotos || []).forEach(function (f) { contadas[f.src] = true; });
    });
    var fotos = fotosDe(p).filter(function (f) { return !contadas[f.src] && !((f.hueco || f.miniatura) && embed); });
    // referrerpolicy: YouTube exige saber desde que sitio se incrusta; sin
    // eso sale "Error 153 / video player configuration error".
    var video = embed
      ? '<div class="vista__video"><iframe src="' + esc(embed) + '" title="' + esc(p.nombre) + '"' +
        ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"' +
        ' referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'
      : '';
    var ficha = (p.ficha || []).map(function (fila) {
      var pronto = esPendiente(fila[1]);
      return '<div><dt>' + esc((es && DATOS[fila[0]]) || fila[0]) + '</dt><dd' + (pronto ? ' class="is-pendiente">' + T.pronto : '>' + esc((es && fila[2]) || fila[1])) + '</dd></div>';
    }).join('');
    [vista, menu].forEach(function (el) { if (el) el.setAttribute('data-ficha', p.id); });   // su paleta: pagina.css
    vista.innerHTML =
      '<div class="vista__velo"></div><div class="vista__pared"></div><div class="vista__panel"></div>' +
      '<div class="vista__barra">' +
        '<button type="button" class="vista__volver">' + T.volver + '</button>' +
        '<a href="' + esc(p.behance || 'https://www.behance.net/santiagenciso1') + '" target="_blank" rel="noopener">Behance ↗</a>' +
      '</div>' +
      (proceso.length ? '<nav class="vista__indice" aria-label="' + T.indice + '"><ol style="--filas: ' + Math.ceil((proceso.length + 1) / 2) + '">' + [{ titulo: p.nombre }].concat(proceso).map(function (c, k) {
        return '<li><button type="button" data-paso="' + k + '">' + esc(dato(c, 'titulo')) + '</button></li>';
      }).join('') + '</ol></nav>' : '') +
      '<section class="paso paso--inicio" id="paso-0">' +
        '<div class="paso__texto">' +
          '<h1 id="vistaTitulo" tabindex="-1">' + esc(p.nombre) + '</h1>' +
          (p.tipo ? '<p class="vista__tipo">' + esc(dato(p, 'tipo')) + '</p>' : '') +
          '<p class="vista__desc">' + esc(dato(p, 'descripcion')) + '</p>' +
          '<dl class="vista__ficha">' + ficha + '</dl>' +
        '</div>' +
        '<div class="paso__media">' + video + fotos.map(function (f) { return foto(f, p, true); }).join('') + '</div>' +
      '</section>' +
      proceso.map(function (c, k) { return capitulo(c, k, p); }).join('');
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
      if (actual !== p || estado === 'cerrando' || !document.contains(caja)) return;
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

  // Donde aterriza una foto del mosaico al abrir (y de donde sale al cerrar): su
  // misma foto en la ficha, o el video si no tiene fotos. Solo si esta a la vista.
  function lugarDe(it) {
    var f = fotosDe(it.p)[it.i];
    var el = Array.prototype.filter.call(vista.querySelectorAll('[data-src]'), function (x) { return x.getAttribute('data-src') === (f.src || ''); })[0] || vista.querySelector('.vista__video');
    var r = el && el.getBoundingClientRect();
    return r && r.width && r.bottom > 0 && r.top < window.innerHeight ? el : null;
  }
  function propiosDe(p) {
    return items.filter(function (it) { return it.p.id === p.id; });
  }

  // ---- Por donde va la lectura: el indice y las filas que siguen a su foto.
  var pasoActual = -1;
  function leer() {
    if (vista.hidden) return;
    var alto = window.innerHeight, ahora = 0;
    var pasos = vista.querySelectorAll('.paso');
    Array.prototype.forEach.call(pasos, function (s, k) { if (s.getBoundingClientRect().top <= alto * 0.4) ahora = k; });
    if (ahora !== pasoActual) {
      pasoActual = ahora;
      Array.prototype.forEach.call(vista.querySelectorAll('[data-paso]'), function (b, k) {
        if (k === ahora) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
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
    if (vista.hidden || !escritorio.matches) return;
    var indiceV = vista.querySelector('.vista__indice');
    var cabe = window.innerHeight - (indiceV ? indiceV.offsetHeight : 0) - 16;
    Array.prototype.forEach.call(vista.querySelectorAll('.paso__texto'), function (t) {
      t.style.top = Math.min(0, cabe - t.offsetHeight) + 'px';
    });
    leer();
  }
  vista.addEventListener('scroll', leer, { passive: true });
  window.addEventListener('resize', acomodarTextos);

  function conectarVista() {
    var velo = vista.querySelector('.vista__velo');
    pasoActual = -1;
    vista.querySelector('.vista__volver').addEventListener('click', volver);
    vista.addEventListener('click', alClic);
    Array.prototype.forEach.call(vista.querySelectorAll('[data-paso]'), function (b, k) {
      b.addEventListener('click', function () {
        var s = document.getElementById('paso-' + k);
        vista.scrollTo({ top: s.offsetTop, behavior: menosMovimiento ? 'auto' : 'smooth' });
        s.querySelector('h1, h2').focus({ preventScroll: true });
      });
    });
    velo.addEventListener('click', desenfocar);
    // loading="lazy" no se adelanta dentro de una caja con scroll propio: las fotos se
    // piden aqui, una pantalla antes de verse.
    var pedir = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.loading = 'eager'; pedir.unobserve(e.target); } });
    }, { root: vista, rootMargin: '100% 0px' });
    Array.prototype.forEach.call(vista.querySelectorAll('img[loading="lazy"]'), function (i) { pedir.observe(i); });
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
  function alClic(e) {
    var fig = e.target.closest('.vista__foto');
    if (fig && escritorio.matches && !fig.classList.contains('vista__foto--hueco')) enfocar(fig);
  }

  function bloquearScroll() {
    var barraScroll = window.innerWidth - document.documentElement.clientWidth;
    if (barraScroll > 0) cuerpo.style.paddingRight = barraScroll + 'px';
    document.documentElement.style.overflow = 'hidden';
  }
  function desbloquearScroll() {
    document.documentElement.style.overflow = '';
    cuerpo.style.paddingRight = '';
  }

  function atenuarFondo(valor) {
    mosaico.style.opacity = valor;
    [cabecera].forEach(function (el) {
      if (el) el.style.visibility = valor < 1 ? 'hidden' : '';
    });
  }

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

  function abrir(id, opciones) {
    opciones = opciones || {};
    var p = buscar(id);
    if (!p || estado !== 'mosaico') return;
    estado = 'abriendo';
    actual = p;
    origenFoco = document.activeElement;
    resaltar(null);
    construirVista(p);
    bloquearScroll();
    vista.hidden = false;
    vista.scrollTop = 0;
    conectarVista();
    acomodarTextos();

    function listo() {
      estado = 'abierta';
      var titulo = document.getElementById('vistaTitulo');
      if (titulo) titulo.focus({ preventScroll: true });
      actualizarEtiqueta();
      if (cerrarAlAbrir) {
        cerrarAlAbrir = false;
        cerrar();
      }
    }

    if (!conVuelos() || opciones.directo) {
      atenuarFondo(0);
      if (hayGsap && !menosMovimiento) {
        gsap.fromTo(vista, { autoAlpha: 0, y: escritorio.matches ? 0 : 24 },
          { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform', onComplete: listo });
      } else {
        listo();
      }
      return;
    }

    var textos = vista.querySelectorAll('.paso--inicio .paso__texto > *');
    var media = vista.querySelectorAll('.paso__media');
    var vuelos = [];
    propiosDe(p).forEach(function (it) {
      var lugar = lugarDe(it);
      if (!lugar) return;   // se apaga con el resto del mosaico
      vuelos.push({ c: vuelo(it.marco.firstElementChild, it.marco.getBoundingClientRect()), destino: lugar.getBoundingClientRect() });
      it.el.style.visibility = 'hidden';
    });
    gsap.set(media, { opacity: 0 });

    var tl = gsap.timeline({
      onComplete: function () {
        gsap.set(media, { clearProps: 'opacity' });
        vuelos.forEach(function (v) { v.c.remove(); });
        listo();
      },
    });
    tl.to(mosaico, { opacity: 0, duration: 0.6, ease: 'power2.out' }, 0)
      .to(cabecera, { autoAlpha: 0, duration: 0.35, ease: 'power2.out' }, 0);
    vuelos.forEach(function (v, k) {
      volar(tl, v.c, v.destino, k * 0.06, 1.05, -24, 12);
    });
    // La hoja entra entera: la barra y el indice van pegados a ella.
    tl.from(vista.querySelectorAll('.vista__panel, .vista__barra, .vista__indice'), { xPercent: -101, duration: 0.9, ease: 'expo.out', clearProps: 'transform' }, 0.1)
      .from(vista.querySelector('.vista__pared'), { xPercent: 101, duration: 0.9, ease: 'expo.out', clearProps: 'transform' }, 0.1)
      .to(media, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0.8);
    tl.from(textos, { opacity: 0, y: 26, duration: 0.8, ease: 'expo.out', stagger: 0.06, clearProps: 'opacity,transform' }, 0.45);
  }

  function cerrar() {
    if (estado === 'abriendo') { cerrarAlAbrir = true; return; }
    if (estado === 'foco') { quitarFoco(); }
    if (estado !== 'abierta') return;
    estado = 'cerrando';
    if (menu) menu.removeAttribute('data-ficha');
    ponerEtiqueta('');
    var propios = propiosDe(actual);

    function terminar() {
      propios.forEach(function (it) { it.el.style.visibility = ''; });
      vista.hidden = true;
      if (viva) viva.cerrar();
      viva = null;
      vista.removeEventListener('click', alClic);
      vista.innerHTML = '';
      if (hayGsap) gsap.set([vista, mosaico, cabecera], { clearProps: 'opacity,visibility,transform' });
      atenuarFondo(1);
      mosaico.style.opacity = '';
      desbloquearScroll();
      estado = 'mosaico';
      actual = null;
      ponerEtiqueta('');
      if (origenFoco && document.contains(origenFoco) && origenFoco.focus) {
        origenFoco.focus({ preventScroll: true });
      }
    }

    if (!conVuelos()) {
      if (hayGsap && !menosMovimiento) {
        gsap.to(vista, { autoAlpha: 0, duration: 0.3, ease: 'power2.in', onComplete: terminar });
      } else {
        terminar();
      }
      return;
    }

    var vuelos = [];
    propios.forEach(function (it) {
      var fig = lugarDe(it);
      if (!fig) { it.el.style.visibility = ''; return; }   // fuera de pantalla: no vuela
      it.el.style.visibility = 'hidden';
      var copia = vuelo(it.marco.firstElementChild, fig.getBoundingClientRect());
      vuelos.push({ c: copia, destino: it.marco.getBoundingClientRect() });
      // El dibujo puede ir en cualquier paso: se funde con su portada mientras sale.
      if (fig.classList.contains('armado__hoja')) gsap.from(copia, { opacity: 0, duration: 0.25 });
      else fig.style.opacity = 0;
    });

    var tl = gsap.timeline({
      onComplete: function () {
        vuelos.forEach(function (v) { v.c.remove(); });
        terminar();
      },
    });
    tl.to(vista, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
      .to(mosaico, { opacity: 1, duration: 0.7, ease: 'power2.inOut' }, 0.3)
      .to(cabecera, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0.55);
    vuelos.forEach(function (v, k) {
      volar(tl, v.c, v.destino, 0.1 + k * 0.05, 0.95, 20, -10);
    });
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
        estado = 'foco';
        quitarFoco();
        actualizarEtiqueta();
      },
    });
    tl.to(velo, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 0.2);
    volar(tl, e.c, destino, 0, 0.9, 16, -8);
  }

  // ------------------------------------------------------------------
  // 3. DIRECCION (#proyecto) E HISTORIAL
  // ------------------------------------------------------------------
  function idDelHash() {
    var id = decodeURIComponent(location.hash.replace(/^#/, ''));
    return buscar(id) ? id : null;
  }
  function pedirAbrir(id) {
    if (estado !== 'mosaico' || !buscar(id)) return;
    history.pushState({ proyecto: id }, '', '#' + id);
    empujado = true;
    abrir(id);
  }
  // Volver desde la vista (boton o Esc).
  function volver() {
    if (estado === 'foco') { desenfocar(); return; }
    if (estado !== 'abierta' && estado !== 'abriendo') return;
    if (empujado) {
      history.back(); // popstate cierra
    } else if (desdeFranjas) {
      history.back(); // vuelve a las franjas
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      cerrar();
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"][data-proyecto]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    pedirAbrir(a.getAttribute('data-proyecto'));
  });
  window.addEventListener('popstate', function () {
    var id = idDelHash();
    if (id) {
      if (estado === 'mosaico') {
        empujado = true;
        abrir(id);
      }
    } else if (estado !== 'mosaico') {
      empujado = false;
      cerrar();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && estado !== 'mosaico') {
      volver();
      return;
    }
    // Con la vista abierta, el tabulador no se escapa al mosaico de atras.
    if (e.key === 'Tab' && estado === 'abierta') {
      var enfocables = Array.prototype.filter.call(vista.querySelectorAll('a[href], button, input, iframe, canvas[tabindex="0"]'), function (x) { return x.offsetWidth; });
      if (!enfocables.length) return;
      var primero = enfocables[0];
      var ultimo = enfocables[enfocables.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
    }
  });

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
      if (!siguiendo) {
        siguiendo = true;
        requestAnimationFrame(seguir);
      }
    });
  }

  // ------------------------------------------------------------------
  // ENTRADA: cargador 0% -> 100% (la primera vez por sesion) y el
  // mosaico subiendo en ola desde abajo, como la referencia.
  // ------------------------------------------------------------------
  function quitarCargador() {
    document.documentElement.classList.remove('mz-cargando');
  }

  function entrada() {
    var textos = cabecera ? Array.prototype.slice.call(cabecera.querySelectorAll('.mz-sube')) : [];
    var fotos = items.map(function (it) { return it.el; });
    // El script del <head> ya decidio si toca cargador (primera vez en la
    // sesion); desde aqui la sesion queda marcada como vista.
    var conCargador = !!cargador && document.documentElement.classList.contains('mz-cargando');
    try { sessionStorage.setItem('knox-mosaico', '1'); } catch (e) { /* sin sessionStorage */ }

    if (!hayGsap || menosMovimiento) {
      quitarCargador();
      return;
    }
    gsap.set(textos, { yPercent: 110 });
    gsap.set(fotos, { y: function () { return window.innerHeight * 0.8; } });
    if (areas) gsap.set(areas, { autoAlpha: 0 });

    function mostrar() {
      gsap.to(textos, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.02 });
      gsap.to(fotos, { y: 0, duration: 1.5, ease: 'expo.out', stagger: 0.05, delay: 0.1, clearProps: 'transform' });
      if (areas) gsap.to(areas, { autoAlpha: 1, duration: 0.8, delay: 0.2, ease: 'power2.out' });
    }

    if (!conCargador) {
      quitarCargador();
      mostrar();
      return;
    }

    var imgs = items.slice(0, 14).map(function (it) { return it.el.querySelector('img'); }).filter(Boolean);
    var total = imgs.length || 1;
    var cargadas = imgs.length ? 0 : 1;
    imgs.forEach(function (img) {
      if (img.complete) { cargadas++; return; }
      var una = function () { cargadas++; };
      img.addEventListener('load', una, { once: true });
      img.addEventListener('error', una, { once: true });
    });
    var inicio = performance.now();
    var mostrado = 0;
    (function contar() {
      var porTiempo = Math.min(100, ((performance.now() - inicio) / 1000) * 100);
      var porCarga = Math.min(100, (cargadas / total) * 100);
      var objetivo = performance.now() - inicio > 6000 ? 100 : Math.min(porTiempo, porCarga);
      mostrado += (objetivo - mostrado) * 0.25;
      if (objetivo >= 100 && mostrado > 99.4) {
        cargador.textContent = '100%';
        gsap.to(cargador, { autoAlpha: 0, duration: 0.5, delay: 0.15, onComplete: function () {
          quitarCargador();
          gsap.set(cargador, { clearProps: 'opacity,visibility' });
        } });
        gsap.delayedCall(0.25, mostrar);
        return;
      }
      cargador.textContent = Math.round(mostrado) + '%';
      requestAnimationFrame(contar);
    })();
  }

  // ------------------------------------------------------------------
  // 4. AREAS: la hairline se desliza al area bajo el cursor
  //    (o con foco de teclado) y vuelve a la actual al salir.
  // ------------------------------------------------------------------
  if (areas) {
    // El texto que entra rodando es el mismo, ya en su idioma.
    areas.querySelectorAll('[data-t]').forEach(function (t) { t.setAttribute('data-t', t.textContent); });
    var lente = areas.querySelector('.mc-areas__linea');
    var enlaces = Array.prototype.slice.call(areas.querySelectorAll('a'));
    var actualArea = areas.querySelector('a[aria-current="page"]') || enlaces[0];
    var ponerLente = function (a) {
      if (!lente || !a) return;
      lente.style.width = a.offsetWidth + 'px';
      lente.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      enlaces.forEach(function (x) { x.classList.toggle('is-lente', x === a); });
    };
    // Primera posicion sin animar (que no entre deslizandose desde 0).
    if (lente) lente.style.transition = 'none';
    ponerLente(actualArea);
    areas.classList.add('is-listo');
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (lente) lente.style.transition = ''; }); });
    enlaces.forEach(function (a) {
      a.addEventListener('mouseenter', function () { ponerLente(a); });
      a.addEventListener('focus', function () { ponerLente(a); });
      a.addEventListener('blur', function () { ponerLente(actualArea); });
    });
    areas.addEventListener('mouseleave', function () { ponerLente(actualArea); });
    window.addEventListener('resize', function () { ponerLente(actualArea); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ponerLente(actualArea); });
  }

  // Llegar con #proyecto en la direccion (link compartido, o volver con
  // "adelante"): se abre directo, sin cargador ni vuelo.
  var inicial = idDelHash();
  if (inicial) {
    quitarCargador();
    try { sessionStorage.setItem('knox-mosaico', '1'); } catch (e) { /* sin sessionStorage */ }
    abrir(inicial, { directo: true });
  } else {
    entrada();
  }
})();
