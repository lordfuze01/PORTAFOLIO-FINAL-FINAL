// ====== LA FICHA DE UN PROYECTO ======
// La comparten trabajos-grafico.html, trabajos-estrategia.html y
// trabajos-audiovisual.html. La direccion dice cual abrir (#id-del-proyecto) y el
// contenido sale de proyectos.js. Sin #id no hay ficha: se va a trabajos.html.
//  1. Va por capitulos: el texto a la izquierda y lo que ese texto cuenta a la
//     derecha. Mientras pasan las imagenes de un capitulo, su texto se queda quieto
//     (position: sticky). Abajo a la izquierda, el indice.
//  2. Clic en una foto (el cursor dice "Ampliar"): se enfoca sola al centro; clic o Esc
//     la devuelve. Si el proyecto trae "video" (YouTube o Vimeo), va de primero. Los
//     "clip" son videos cortos que se repiten; clic los pausa.
//  3. La PIEZA VIVA: el capitulo que trae "pieza" es un dibujo en 3D que se carga al
//     acercarse (Frontera: galopea.js; estilos al final de pagina.css).
//  4. El CANTO, a la derecha: una pestaña por proyecto, con su nombre y su color, como el
//     indice cortado en el borde de una agenda. Al final, la puerta del que sigue, con su
//     foto. Se pasa de uno a otro sin volver a cargar la pagina, con eso o con las flechas
//     del teclado, y la hoja que llega se abre desde donde la tocaste.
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

  // "Volver" regresa a donde estabas (la home, Proyectos o Business), en el mismo punto,
  // aunque hayas pasado por varios proyectos (pasos). Con un link compartido va a Proyectos.
  var origen = document.referrer.split(/[?#]/)[0];
  var regresa = origen.indexOf(location.origin + '/') === 0 && !/\/trabajos-/.test(origen);
  var pasos = (history.state && history.state.pasos) || 0;

  var hayGsap = typeof gsap !== 'undefined';
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var escritorio = window.matchMedia('(min-width: 650px)');

  var es = document.documentElement.lang === 'es';
  var T = es
    ? { pronto: 'Próximamente', masPronto: 'Próximamente: más sobre este proyecto.', volver: 'Volver', proyectos: 'Proyectos', sigue: 'Siguiente proyecto', ampliar: 'Ampliar', cerrar: 'Cerrar', noche: 'Pasar del día a la noche', indice: 'Capítulos', pausar: 'Pausar', seguir: 'Seguir' }
    : { pronto: 'Coming soon', masPronto: 'Coming soon: more about this project.', volver: 'Back', proyectos: 'Projects', sigue: 'Next project', ampliar: 'Zoom', cerrar: 'Close', noche: 'Go from day to night', indice: 'Chapters', pausar: 'Pause', seguir: 'Play' };
  // Los datos de la ficha, en espanol.
  var DATOS = { Date: 'Fecha', Tools: 'Herramientas', Process: 'Proceso', 'Final product': 'Producto final', Course: 'Curso', Area: 'Área', Materials: 'Materiales', Team: 'Equipo', '3D credits': 'Créditos 3D' };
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

  // ------------------------------------------------------------------
  // EL CANTO: una pestaña por proyecto, de su color y con su nombre. Con el cursor se abre
  // y muestra la foto. En celular queda solo la del que sigue, abajo.
  // ------------------------------------------------------------------
  var pestanas = document.createElement('nav');
  pestanas.className = 'pestanas';
  pestanas.setAttribute('aria-label', T.proyectos);
  var FLECHA = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 50H90M54 14L90 50L54 86" /></svg>';
  function encuadre(p) { return p.encuadre ? ' style="object-position: ' + esc(p.encuadre) + '"' : ''; }
  pestanas.innerHTML = proyectos.map(function (p) {
    var f = window.fichaCorta(p);
    return '<a class="pestana" data-ficha="' + p.id + '" href="' + esc(f.enlace) + '"><span class="pestana__nombre">' + esc(p.nombre) + '</span>' + FLECHA +
      '<span class="pestana__solapa" aria-hidden="true"><img data-src="' + esc(f.foto) + '" alt=""' + encuadre(p) + ' /><b>' + esc(p.nombre) + '</b>' + esc(f.tipo) + '</span></a>';
  }).join('');
  vista.before(pestanas);
  // Las fotos se piden cuando alguien se acerca, no antes.
  function pedirSolapas() {
    Array.prototype.forEach.call(pestanas.querySelectorAll('img[data-src]'), function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); });
  }
  if (conMouse) { pestanas.addEventListener('pointerenter', pedirSolapas); pestanas.addEventListener('focusin', pedirSolapas); }
  // La rueda sobre el canto tambien baja la ficha.
  pestanas.addEventListener('wheel', function (e) { vista.scrollTop += e.deltaY * (e.deltaMode ? 16 : 1); }, { passive: true });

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

  function construirVista(p) {
    var proceso = p.proceso || [];
    var sigue = proyectos[(proyectos.indexOf(p) + 1) % proyectos.length];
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
    var paseo = p.recorrido
      ? '<a class="paseo" href="' + esc(p.recorrido.enlace) + '" data-paseo="' + esc(p.recorrido.tituloEs) + '" data-paseo-en="' + esc(p.recorrido.titulo) + '">' +
        '<img src="' + esc(p.tapa) + '" alt="' + esc(dato(p.recorrido, 'alt')) + '" /><span class="paseo__ir">' + esc(dato(p.recorrido, 'boton')) +
        FLECHA + '</span></a>'
      : '';
    var ficha = (p.ficha || []).map(function (fila) {
      var pronto = esPendiente(fila[1]);
      return '<div><dt>' + esc((es && DATOS[fila[0]]) || fila[0]) + '</dt><dd' + (pronto ? ' class="is-pendiente">' + T.pronto : '>' + esc((es && fila[2]) || fila[1])) + '</dd></div>';
    }).join('');
    [vista, menu].forEach(function (el) { if (el) el.setAttribute('data-ficha', p.id); });   // su paleta: pagina.css
    vista.innerHTML =
      '<div class="vista__velo"></div><div class="vista__pared"></div><div class="vista__panel"></div>' +
      '<div class="vista__barra">' +
        '<a class="vista__volver" href="trabajos.html">' + T.volver + '</a>' +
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
        '<div class="paso__media">' + paseo + video + fotos.map(function (f) { return foto(f, p, true); }).join('') + '</div>' +
      '</section>' +
      proceso.map(function (c, k) { return capitulo(c, k, p); }).join('') +
      '<a class="vista__sigue" data-ficha="' + sigue.id + '" href="trabajos-' + sigue.categoria + '.html#' + sigue.id + '">' +
        '<span class="vista__sigue-texto"><span>' + T.sigue + '</span><span><strong>' + esc(sigue.nombre) + '</strong>' + esc(dato(sigue, 'tipo')) + '</span></span>' +
        '<span class="vista__sigue-foto"><img src="' + esc(window.fichaCorta(sigue).foto) + '" alt="" loading="lazy" decoding="async"' + encuadre(sigue) + ' /></span></a>';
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

  // ---- Por donde va la lectura: el indice y las filas que siguen a su foto.
  var pasoActual = -1;
  function leer() {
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
    if (!escritorio.matches) return;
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
    new IntersectionObserver(function (e) { pestanas.classList.toggle('is-final', e[e.length - 1].isIntersecting); }, { root: vista, threshold: 0.12 }).observe(vista.querySelector('.vista__sigue'));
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
    if (fig && escritorio.matches && !fig.matches('.vista__foto--hueco, .vista__foto--clip')) enfocar(fig);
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

  function abrir(p) {
    if (viva) viva.cerrar();
    viva = null;
    quitarFoco();
    actual = p;
    document.title = p.nombre + ' · KNOX';
    var cual = proyectos.indexOf(p);
    pestanas.classList.remove('is-final');
    Array.prototype.forEach.call(pestanas.children, function (a, i) {
      if (i === cual) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      a.classList.toggle('is-sigue', i === (cual + 1) % proyectos.length);
    });
    construirVista(p);
    vista.scrollTop = 0;
    conectarVista();
    acomodarTextos();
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
  // LA DIRECCION (#proyecto)
  // ------------------------------------------------------------------
  function volver(e) {
    if (!regresa || e.metaKey || e.ctrlKey || e.shiftKey) return; // el link va a Proyectos
    e.preventDefault();
    history.go(-1 - pasos);
  }
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (menu && menu.getAttribute('aria-expanded') === 'true')) return;
    if (e.key === 'Escape') {
      if (estado === 'foco') desenfocar();
      else if (estado === 'abierta') vista.querySelector('.vista__volver').click();
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && estado === 'abierta' && !e.target.closest('input, video, canvas')) {
      var d = e.key === 'ArrowRight' ? 1 : -1, n = proyectos.length;
      e.preventDefault();
      ir(proyectos[(proyectos.indexOf(rumbo || actual) + d + n) % n], d);
    }
  });

  // DE UN PROYECTO A OTRO. Las tres paginas trabajos-* son iguales: cambia la direccion y
  // la ficha se arma aqui mismo. Desde el canto, la hoja que llega se abre desde su
  // pestaña. La puerta del final ya es el comienzo de la otra ficha: sube entera, y la foto
  // viaja hasta su sitio (pagina.css: tapa).
  var paso = null, rumbo = null; // rumbo: a cual va, aunque la hoja todavia no abra
  function recorte(el, sentido) {
    var r = el && el.getBoundingClientRect();
    if (!r || !r.width) return sentido > 0 ? 'inset(0px 0px 0px 100%)' : 'inset(0px 100% 0px 0px)'; // sin pestaña a la vista, por el lado
    return 'inset(' + [r.top, window.innerWidth - r.right, window.innerHeight - r.bottom, r.left].map(function (n) { return Math.max(0, n).toFixed(1) + 'px'; }).join(' ') + ')';
  }
  function pasar(p, sentido, desde) {
    if (p === (rumbo || actual)) return;
    rumbo = p;
    var raiz = document.documentElement, puerta = desde && desde.matches('.vista__sigue') ? desde.getBoundingClientRect() : null, viajan = [];
    function cambiar() { abrir(p); document.getElementById('vistaTitulo').focus({ preventScroll: true }); }
    if (!document.startViewTransition || menosMovimiento || !sentido) { cambiar(); return; }
    function viaja(el) { el.style.viewTransitionName = 'tapa'; viajan.push(el); }
    var de = recorte(desde || pestanas.querySelector('[data-ficha="' + p.id + '"]'), sentido);
    if (puerta) viaja(desde.querySelector('img'));
    raiz.setAttribute('data-pasa', puerta ? 'puerta' : 'canto');
    var este = paso = document.startViewTransition(function () {
      cambiar();
      var primera = puerta && vista.querySelector('.paso__media img');
      if (primera && primera.getAttribute('src') === window.fichaCorta(p).foto) viaja(primera);
    });
    function fin() {
      viajan.forEach(function (el) { el.style.viewTransitionName = ''; });
      if (paso === este) raiz.removeAttribute('data-pasa');
    }
    este.ready.then(function () {
      function mover(que, ms, curva) { raiz.animate(que, { duration: ms, easing: curva, fill: 'both', pseudoElement: '::view-transition-new(root)' }); }
      var curva = 'cubic-bezier(0.77, 0, 0.18, 1)';
      if (!puerta) { mover({ clipPath: [de, 'inset(0px 0px 0px 0px)'] }, 800, curva); return; }
      var borde = 'inset(0px ' + (window.innerWidth - puerta.right).toFixed(1) + 'px 0px 0px)'; // el canto se queda quieto
      mover({ transform: ['translateY(' + Math.max(0, puerta.top).toFixed(1) + 'px)', 'translateY(0px)'], clipPath: [borde, borde] }, 800, curva);
      mover({ opacity: [0, 1] }, 160, 'linear');
    }).catch(function () {}); // si el navegador la salta, igual abre
    este.finished.then(fin, fin);
  }
  function ir(p, sentido, desde) {
    pasos++;
    history.pushState({ pasos: pasos }, '', window.fichaCorta(p).enlace);
    pasar(p, sentido, desde);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.pestana, .vista__sigue');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var p = buscar(a.getAttribute('data-ficha')), de = rumbo || actual;
    e.preventDefault();
    if (p !== de) ir(p, a.matches('.vista__sigue') || proyectos.indexOf(p) > proyectos.indexOf(de) ? 1 : -1, a);
  });
  // Atras y adelante del navegador, o una direccion escrita a mano.
  function porDireccion(e) {
    var p = delHash(), antes = pasos;
    if (!p) { location.replace('trabajos.html'); return; }
    pasos = (history.state && history.state.pasos) || 0;
    pasar(p, e.hasUAVisualTransition ? 0 : pasos < antes ? -1 : 1);
  }
  window.addEventListener('popstate', porDireccion);
  window.addEventListener('hashchange', porDireccion);
  // Proyectos que cambiaron de nombre: los links viejos siguen sirviendo.
  var ANTES = { siicor: 'pretoria', cuarto: 'ni-un-ladrillo' };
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
      if (!siguiendo) {
        siguiendo = true;
        requestAnimationFrame(seguir);
      }
    });
  }

  // Si cambian el idioma en el menu, la ficha se arma otra vez.
  document.addEventListener('idioma', function () { location.reload(); });

  var inicial = delHash();
  if (inicial) abrir(inicial); else location.replace('trabajos.html');
})();
