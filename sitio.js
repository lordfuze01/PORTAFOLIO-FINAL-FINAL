// ====== LO QUE COMPARTEN TODAS LAS PAGINAS ======
// 1. Menu  2. Idioma  3. Knox (el dibujo)  4. Proyectos en franjas
// 5. Knox, el acompanante. Va despues de proyectos.js.

// ====== MENU LATERAL: boton hamburguesa + panel deslizante ======
// Compartido por las 4 paginas del sitio.
(function () {
  var toggle = document.getElementById('menuToggle');
  var overlay = document.getElementById('menuOverlay');
  var panel = document.getElementById('menuPanel');
  if (!toggle || !overlay || !panel || typeof gsap === 'undefined') return;

  var lineas = panel.querySelectorAll('.menu-panel__item .line > span');
  var primerLink = panel.querySelector('.menu-panel__link');
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var abierto = false;

  // Mueve el foco a `el` sin que el navegador dibuje el anillo azul de
  // :focus-visible cuando el foco lo dispara un clic de mouse (el anillo
  // solo tiene sentido si la interaccion fue por teclado). Ver nota en
  // abrirMenu().
  function enfocarSegunOrigen(el, porTeclado) {
    if (porTeclado) {
      el.focus();
      return;
    }
    el.classList.add('sin-anillo-foco');
    el.addEventListener('blur', function alPerderFoco() {
      el.classList.remove('sin-anillo-foco');
      el.removeEventListener('blur', alPerderFoco);
    });
    el.focus();
  }

  // Compensa el ancho de la scrollbar al quitarla (evita el salto del
  // contenido cuando el body pasa a overflow:hidden con el menu abierto).
  function bloquearScroll() {
    var anchoScrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (anchoScrollbar > 0) document.body.style.paddingRight = anchoScrollbar + 'px';
    document.body.style.overflow = 'hidden';
  }
  function desbloquearScroll() {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }

  function abrirMenu(porTeclado) {
    if (abierto) return;
    abierto = true;
    overlay.hidden = false;
    bloquearScroll();
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');

    if (menosMovimiento) {
      gsap.set(overlay, { opacity: 1 });
      gsap.set(panel, { xPercent: 0 });
      gsap.set(lineas, { yPercent: 0 });
    } else {
      gsap.set(lineas, { yPercent: 110 });
      gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
      gsap.fromTo(
        panel,
        { xPercent: 100 },
        {
          xPercent: 0,
          duration: 0.55,
          ease: 'power3.out',
          onComplete: function () {
            gsap.to(lineas, { yPercent: 0, duration: 0.7, ease: 'power4.out', stagger: 0.06 });
          },
        }
      );
    }

    // El foco al primer link es necesario para accesibilidad (que el teclado
    // caiga dentro del panel), pero si el menu se abrio con clic de mouse el
    // navegador a veces igual dibuja el anillo azul de :focus-visible ahi
    // (heuristica inconsistente entre navegadores). Ese anillo solo tiene
    // sentido cuando la apertura fue por teclado; si fue por mouse lo
    // suprimimos hasta que el link pierda el foco.
    if (primerLink) enfocarSegunOrigen(primerLink, porTeclado);
  }

  function cerrarMenu(porTeclado) {
    if (!abierto) return;
    abierto = false;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');

    function alTerminar() {
      overlay.hidden = true;
      desbloquearScroll();
      // Mismo caso que al abrir: cerrar con clic (en el boton o en el fondo
      // oscuro) no debe dejar el anillo azul en el boton hamburguesa.
      enfocarSegunOrigen(toggle, porTeclado);
    }
    if (menosMovimiento) {
      alTerminar();
      return;
    }
    gsap.to(overlay, { opacity: 0, duration: 0.35, ease: 'power2.in' });
    gsap.to(panel, { xPercent: 100, duration: 0.45, ease: 'power3.in', onComplete: alTerminar });
  }

  toggle.addEventListener('click', function (e) {
    // MouseEvent.detail es 0 cuando el click lo dispara el teclado
    // (Enter/Espacio sobre el boton) y >=1 cuando lo dispara el mouse.
    var porTeclado = e.detail === 0;
    if (abierto) cerrarMenu(porTeclado); else abrirMenu(porTeclado);
  });
  overlay.addEventListener('click', function (e) {
    // Clic en el fondo oscuro: siempre es mouse (no hay equivalente de
    // teclado para "clic fuera").
    if (e.target === overlay) cerrarMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cerrarMenu(true);
  });
})();

// Idioma de todo el sitio. Cada pagina trae su texto base en el HTML (el de
// <html lang>) y el otro idioma en data-es / data-en del mismo elemento, que
// solo puede tener texto adentro. La eleccion se guarda y vale para todas las
// paginas; si no hay, manda el idioma del navegador.
// Avisa con el evento 'idioma' a los scripts que arman texto por su cuenta.
(function () {
  var html = document.documentElement;
  var base = html.lang === 'en' ? 'en' : 'es';
  var otro = base === 'en' ? 'es' : 'en';
  var boton = document.getElementById('idioma');

  function poner(l) {
    document.querySelectorAll('[data-' + otro + ']').forEach(function (el) {
      if (el.dataset[base] === undefined) el.dataset[base] = el.textContent;
      el.textContent = el.dataset[l];
    });
    html.lang = l;
    if (boton) {
      boton.textContent = l === 'es' ? 'EN' : 'ES';
      boton.lang = l === 'es' ? 'en' : 'es';
      boton.setAttribute('aria-label', l === 'es' ? 'Switch to English' : 'Cambiar a español');
    }
    document.dispatchEvent(new CustomEvent('idioma', { detail: l }));
  }

  var l;
  try { l = localStorage.getItem('knox-idioma'); } catch (e) {}
  if (l !== 'es' && l !== 'en') l = /^es/i.test(navigator.language || '') ? 'es' : 'en';
  poner(l);

  if (boton) boton.addEventListener('click', function () {
    var nuevo = html.lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('knox-idioma', nuevo); } catch (e) {}
    poner(nuevo);
  });
})();

// Knox: el conejo del logo (sale de conejo.json) como SVG, una sola vez para
// todas las paginas. Estilos en sitio.css: --tinta es el cuerpo, --hueco los
// ojos y las orejas, y --mx / --my mueven la mirada.
// Los gestos salen solo de los ojos: data-gesto="feliz" en cualquier caja que lo
// contenga (la lista completa esta en sitio.css).
window.knox = function () {
  // El ojo es el circulo del logo. El cachete y el parpado son del color del
  // cuerpo: no se ven hasta que suben o bajan a taparlo.
  function ojo(x) {
    return '<g class="knox__ojo"><circle cx="' + x + '" cy="473" r="28.6"/>' +
      '<path class="knox__espiral" d="M' + x + ' 473a7 7 0 0 1 14 0a14 14 0 0 1-28 0a21 21 0 0 1 42 0a28 28 0 0 1-56 0"/>' +
      '<ellipse class="knox__cachete" cx="' + x + '" cy="498" rx="42" ry="34"/>' +
      '<ellipse class="knox__parpado" cx="' + x + '" cy="448" rx="42" ry="34"/></g>';
  }
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'knox');
  svg.setAttribute('viewBox', '155 82 489 483');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<g class="knox__cuerpo"><path d="M545 101.2C535.1 91.2 521.4 85.1 506.3 85.1C476 85.1 451.4 109.7 451.4 139.9C451.4 139.9 451.4 294.4 451.4 294.4C435.6 290.1 418.8 287.8 401.6 287.8C389.3 287.8 377.3 288.9 365.7 291.2C359.5 292.4 353.4 293.9 347.4 295.7C347.4 295.7 347.4 139.9 347.4 139.9C347.4 124.8 341.3 111.1 331.4 101.2C321.5 91.2 307.8 85.1 292.6 85.1C262.4 85.1 237.8 109.7 237.8 139.9C237.8 139.9 237.8 538 237.8 538.0C237.8 551.5 248.8 562.5 262.3 562.5C262.3 562.5 536.6 562.5 536.6 562.5C550.1 562.5 561.1 551.5 561.1 538.0C561.1 538 561.1 139.9 561.1 139.9C561.1 124.8 554.9 111.1 545 101.2Z"/><path d="M629.5 566.3C626.6 566.3 623.8 565.2 621.6 563.0C621.6 563 576.1 517.6 576.1 517.6C571.8 513.2 571.8 506.2 576.1 501.9C580.5 497.6 587.5 497.6 591.8 501.9C591.8 501.9 637.3 547.4 637.3 547.4C641.6 551.7 641.6 558.7 637.3 563.0C635.1 565.2 632.3 566.3 629.5 566.3Z"/><path d="M584 481.4C581.1 481.4 578.3 480.3 576.1 478.1C571.8 473.8 571.8 466.8 576.1 462.5C576.1 462.5 621.6 417 621.6 417.0C626 412.7 633 412.7 637.3 417.0C641.6 421.3 641.6 428.3 637.3 432.6C637.3 432.6 591.8 478.1 591.8 478.1C589.6 480.3 586.8 481.4 584 481.4Z"/><path d="M169.4 566.3C166.6 566.3 163.8 565.2 161.6 563.0C157.3 558.7 157.3 551.7 161.6 547.4C161.6 547.4 207.1 501.9 207.1 501.9C211.4 497.6 218.4 497.6 222.8 501.9C227.1 506.2 227.1 513.2 222.8 517.6C222.8 517.6 177.3 563 177.3 563.0C175.1 565.2 172.3 566.3 169.4 566.3Z"/><path d="M214.9 481.4C212.1 481.4 209.3 480.3 207.1 478.1C207.1 478.1 161.6 432.6 161.6 432.6C157.3 428.3 157.3 421.3 161.6 417.0C165.9 412.7 173 412.7 177.3 417.0C177.3 417 222.8 462.5 222.8 462.5C227.1 466.8 227.1 473.8 222.8 478.1C220.6 480.3 217.8 481.4 214.9 481.4Z"/></g><g class="knox__hueco"><path d="M319.6 141.8C319.6 141.8 319.6 301.7 319.6 301.7C300 309.6 281.8 320.5 265.6 333.7C265.6 333.7 265.6 141.8 265.6 141.8C265.6 126.9 277.7 114.8 292.6 114.8C307.6 114.8 319.6 126.9 319.6 141.8Z"/><path d="M533.3 141.8C533.3 141.8 533.3 333.7 533.3 333.7C517.1 320.5 498.9 309.6 479.3 301.7C479.3 301.7 479.3 141.8 479.3 141.8C479.3 126.9 491.3 114.8 506.3 114.8C521.2 114.8 533.3 126.9 533.3 141.8Z"/></g><g class="knox__ojos">' + ojo(311.9) + ojo(492.3) + '</g>';
  return svg;
};
// Donde el HTML diga data-knox, aparece solo.
document.querySelectorAll('[data-knox]').forEach(function (el) { el.appendChild(window.knox()); });

// Proyectos en franjas: llena cada <ul class="franjas"> desde proyectos.js.
// La foto aparece al pasar el cursor; en tactil, en la franja que queda al
// centro de la pantalla.
(function () {
  var CATEGORIA = {
    en: { grafico: 'Graphic', estrategia: 'Strategy', audiovisual: 'Audiovisual' },
    es: { grafico: 'Gráfico', estrategia: 'Estrategia', audiovisual: 'Audiovisual' }
  };
  function imagen(p) {
    if (p.fotos && p.fotos[0]) return p.fotos[0].src;
    var yt = p.video && p.video.match(/(?:embed\/|youtu\.be\/|v=)([\w-]{11})/);
    return yt ? 'https://i.ytimg.com/vi/' + yt[1] + '/hqdefault.jpg' : '';
  }
  function tipo(p, l) {
    if (/^coming soon/i.test(p.tipo)) return CATEGORIA[l][p.categoria];
    return l === 'es' && p.tipoEs ? p.tipoEs : p.tipo;
  }
  function idioma() { return document.documentElement.lang === 'es' ? 'es' : 'en'; }

  var rotulos = [];

  document.querySelectorAll('.franjas').forEach(function (lista) {
    (window.PROYECTOS || []).forEach(function (p) {
      var foto = imagen(p);
      var li = document.createElement('li');
      var a = document.createElement('a');
      var clara = foto && p.fotos[0] && p.fotos[0].clara;
      a.className = 'franja' + (clara ? ' franja--clara' : foto ? ' franja--foto' : '');
      a.href = 'trabajos-' + p.categoria + '.html#' + p.id;
      var fondo = document.createElement('span');
      fondo.className = 'franja__foto';
      fondo.setAttribute('aria-hidden', 'true');
      if (foto) fondo.style.backgroundImage = 'url("' + foto + '")';
      if (/ytimg/.test(foto)) fondo.classList.add('franja__foto--yt');
      var nombre = document.createElement('span');
      nombre.className = 'franja__nombre';
      nombre.textContent = p.nombre;
      var rotulo = document.createElement('span');
      rotulo.className = 'franja__tipo';
      rotulo.textContent = tipo(p, idioma());
      rotulos.push([rotulo, p]);
      a.append(fondo, nombre, rotulo);
      li.appendChild(a);
      lista.appendChild(li);
    });
  });
  document.addEventListener('idioma', function () {
    rotulos.forEach(function (r) { r[0].textContent = tipo(r[1], idioma()); });
  });

  if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
    var mirar = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-on', e.isIntersecting); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.franjas li').forEach(function (f) { mirar.observe(f); });
  }
})();

// Knox, el acompanante: un solo conejo vivo que va contigo por toda la pagina.
//  - Se para en las lineas del diseno (REPISAS) y salta a otra cuando bajas o
//    subes. Si en un sitio taparia un texto, se lo salta: lo revisa solo.
//  - Rebota como en un trampolin y la linea se hunde con el.
//  - Tocarlo lo hace saltar. Con el mouse se agarra y se lanza: rebota en las
//    lineas de verdad y vuelve solo a su puesto.
//  - Si cambias de pagina, el salto sigue en la otra (ver barra.js).
//  - En el hilo de Personal y en la linea de Business le entrega el puesto al
//    Knox de esa escena ("relevo"), asi que siempre se ve uno solo.
// Con movimiento reducido no salta: aparece sentado en cada sitio.
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var caja = document.querySelector('.companero');
  if (!caja || !window.knox) return;

  // >>> Como se mueve. G: peso. K: que tan tensa es la linea. C: bajalo para que
  // rebote mas. VMAX: golpe maximo al caer (px/s).
  var G = 3000, K = 1500, C = 17, VMAX = 1150;

  // >>> DONDE SE PARA. en: el elemento. borde: arriba (si no dice), abajo o medio.
  // lado: der (si no dice) o izq. tam: tamaño, 1 = --knox; celu: el de celular.
  // raya: el borde del CSS que se dobla con el. canto: lo mismo, entre dos
  // colores planos [arriba, abajo]. mira: hacia donde mira. solo: 'ancho' o
  // 'celu'. fija: la seccion que lo deja clavado en pantalla. relevo: quien tiene
  // su propio Knox. letras: se para encima de esas palabras. llama:
  // salta alla apenas suba a esa altura de la pantalla (0.6 = 60%). hasta: apenas
  // se vea esa otra, se pasa para alla. gesto: la cara que pone al llegar.
  // suplente: solo si no hay otra a la vista.
  var TAUPE = '#211B18', ARENA = '#EDE7E4';
  var REPISAS = [
    // Personal
    { en: '#cover', fija: '#hero', canto: ['fondo'] },
    { en: '.hero__sticky', borde: 'abajo', lado: 'izq', fija: '#hero' },
    { en: '.intro__title', letras: true, llama: 0.62, tam: 0.75 },
    { en: '#tituloMente', letras: true, fija: '#mente', hasta: '.mente__knox', tam: 0.75 },
    { en: '.mente__knox', relevo: '.mente__knox', escena: '#mente' },
    { en: '.franjas', raya: 'Top', tam: 0.75 },
    { en: '.franjas li', borde: 'abajo', raya: 'Bottom', tam: 0.75 },
    { en: '.dogma__abajo', canto: [TAUPE, ARENA], tam: 1.6, celu: 1.3, mira: [-14, -9] },
    { en: '.item-img', dentro: 14, tam: 0.75 },
    { en: '.cierre', raya: 'Top', tam: 0.75 },
    { en: '.cierre__cta', raya: 'Top', gesto: 'feliz' },
    // Business
    { en: '#tirador', relevo: '#linea' },
    { en: '.escena', canto: [TAUPE, ARENA], dentro: 14, solo: 'celu', tam: 0.75 },
    { en: '.escena', canto: [TAUPE, ARENA], dentro: 14, solo: 'ancho', suplente: true, tam: 0.75 },
    { en: '.auto__lista', raya: 'Top', tam: 0.75 },
    { en: '.auto__lista button', borde: 'abajo', raya: 'Bottom', tam: 0.75, gesto: 'curioso' },
    { en: '.demo-pagar .eventos', raya: 'Top', solo: 'celu', tam: 0.75 },
    { en: '.escena', borde: 'abajo', canto: [ARENA, TAUPE], dentro: 14, solo: 'celu', tam: 0.75 },
    { en: '.lamina__prueba', raya: 'Top', tam: 0.75 },
    { en: '.pieza__cuadro', dentro: 14, tam: 0.75 },
    { en: '.pieza--foto .pieza__cuadro', borde: 'abajo', dentro: 14, tam: 0.75 },
    { en: '.adelante__hago', raya: 'Top', tam: 0.75 },
    { en: '.hilo', borde: 'medio', canto: [ARENA, TAUPE], solo: 'ancho' },
    { en: '.hilo', solo: 'celu', tam: 0.75 },
    { en: '.hilo h3', solo: 'celu', letras: true, tam: 0.75 },
    { en: '.contacto__cta', raya: 'Top', gesto: 'feliz' },
    // Proyectos y Contacto
    { en: '.contact-row', raya: 'Top', tam: 0.75 },
    { en: '.contact-row:last-child', borde: 'abajo', raya: 'Bottom', tam: 0.75 },
    { en: '.site-footer', raya: 'Top', tam: 0.75 }
  ];
  // Donde el fondo es arena fijo (Business y el dogma). El resto es taupe, menos
  // la home, que cambia de color con el scroll (data-tema).
  var CLARAS = '.claro, .dogma__abajo';
  // Sobre estas fotos usa la tinta que mas se lea.
  var FOTOS = '#cover img, .item-img, .pieza--foto img';

  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var home = document.getElementById('home');
  var RAZON = 483 / 489; // alto / ancho del dibujo

  // ---- El cuerpo: dos copias, una por tinta. La linea que lo cruza decide que
  // parte se ve de cada una (positivo y negativo, como en Business). ----
  function hacer(tinta) {
    var copia = document.createElement('div'), cuerpo = document.createElement('div');
    copia.className = 'companero__copia';
    copia.dataset.tinta = tinta;
    cuerpo.className = 'companero__cuerpo';
    cuerpo.appendChild(window.knox());
    copia.appendChild(cuerpo);
    caja.appendChild(copia);
    var p = cuerpo.querySelectorAll('.knox__cuerpo path'); // cuerpo y 4 bigotes
    return { copia: copia, cuerpo: cuerpo, der: [p[1], p[2]], izq: [p[3], p[4]] };
  }
  var clara = hacer('clara'), oscura = hacer('oscura');
  var regla = document.createElement('i'); // mide --knox y --m en px
  regla.className = 'companero__regla';
  caja.appendChild(regla);

  // ---- Estado. (rx, ry) es donde van los pies medidos desde la repisa meta: si
  // la repisa se mueve (scroll, una franja que se abre), el va con ella. ----
  var fase = 'fuera'; // fuera, posa (en la intro), quieto, agacha, vuela, toca, cava, agarrado, libre, relevo
  var meta = null, quiere = null;
  var x = 0, y = 0, rx = 0, ry = 0, vx = 0, vy = 0, w = 0, h = 0;
  var t = 0, T = 1, giro = 0, inclina = 0, ang = 0, ang0 = 0, esc = 1, esc0 = 1, sy = 1, hundido = 0;
  var big = 0, vBig = 0, animo = 0;   // bigotes, y hacia donde los lleva el gesto
  var lado = 0, ladea = 0;            // se inclina, con los pies en la linea
  var pirueta = false, marea = false; // lo que va a celebrar o a sufrir al caer
  var tapa = false, suelto = false, esperando = false, salto = null;
  var tintaAhora = '', cambio = null, partido = false, telon = null;
  var W = 0, H = 0, barra = 0, m = 0, knox = 0, alto = 0;
  var repisas = [], textos = [], zonas = [], fotos = [], fichas = [];
  var dir = 1, corre = false, antes = 0;

  function limitar(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function suave(p) { return p * p * (3 - 2 * p); }

  // ---- Medidas ----
  // Donde van los pies en una repisa, en la ventana y ahora mismo.
  function puesto(l) {
    if (l.piso) return { x: 0, y: H };
    var r = l.el.getBoundingClientRect();
    if (l.relevo) return { x: r.left + r.width / 2, y: r.bottom };
    if (l.letras) return { x: r.left + l.cx, y: r.top + parseFloat(getComputedStyle(l.el).fontSize) * 0.2 };
    var lado = l.lado === 'izq' ? Math.max(r.left, m) + l.w / 2 : Math.min(r.right - (l.dentro || 0), W - m) - l.w / 2;
    return { x: lado, y: l.borde === 'abajo' ? r.bottom - (l.raya ? 1 : 0) : l.borde === 'medio' ? r.top + r.height / 2 : r.top };
  }
  function clavada(sel) {
    var r = document.querySelector(sel).getBoundingClientRect();
    return r.top <= 1 && r.bottom > H + 1;
  }
  function libre(l) {
    var a = l.x - l.w / 2 + 3, b = l.x + l.w / 2 - 3, c = l.y - l.w * RAZON + 3, d = l.y - 3;
    return !textos.some(function (r) { return r.left < b && r.right > a && r.top < d && r.bottom > c && !(l.letras && l.el.contains(r.en)); });
  }
  function medir() {
    W = document.documentElement.clientWidth;
    H = innerHeight;
    alto = document.documentElement.scrollHeight;
    knox = regla.offsetWidth;
    m = regla.offsetHeight;
    var b = document.querySelector('.barra'), s = scrollY, celu = W <= 900;
    barra = b ? b.offsetHeight : 0;

    textos = [];
    var c = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rango = document.createRange(), nodo;
    while ((nodo = c.nextNode())) {
      if (!nodo.data.trim() || nodo.parentNode.closest('script, style, .barra, .idioma, .menu-overlay, .lightbox, .hero__sticky, .mente__palabras, .mente__pasos, .linea, #launch, .companero')) continue;
      rango.selectNodeContents(nodo);
      Array.prototype.forEach.call(rango.getClientRects(), function (r) {
        textos.push({ en: nodo.parentNode, left: r.left, right: r.right, top: r.top + s, bottom: r.bottom + s });
      });
    }

    zonas = [];
    function zona(l, a, r, b, tinta) { zonas.push({ l: l, t: a + s, r: r, b: b + s, tinta: tinta }); }
    document.querySelectorAll(CLARAS).forEach(function (el) {
      if (el.closest('.linea')) return;
      var r = el.getBoundingClientRect();
      if (r.width) zona(r.left, r.top, r.right, r.bottom, 'oscura');
    });
    document.querySelectorAll('.hilo').forEach(function (el) { // mitad y mitad
      var r = el.getBoundingClientRect();
      if (celu) zona(r.left + r.width / 2, r.top, r.right, r.bottom, 'clara');
      else zona(r.left, r.top + r.height / 2, r.right, r.bottom, 'clara');
    });

    fotos = [];
    document.querySelectorAll(FOTOS).forEach(function (el) {
      var r = el.getBoundingClientRect(), css = getComputedStyle(el), es = el.tagName === 'IMG';
      var src = es ? el.currentSrc || el.src : (css.backgroundImage.match(/url\("?(.+?)"?\)/) || [])[1];
      if (!r.width || !src) return;
      var q = (es ? css.objectPosition : css.backgroundPosition).split(' ').map(function (n) { return parseFloat(n) / 100; });
      fotos.push({ el: el, src: src, viva: !!el.closest('.hero__sticky'), l: r.left, t: r.top + s, w: r.width, h: r.height, qx: q[0], qy: q[1] });
      leerLuz(src, es ? el : null);
    });

    repisas = [];
    REPISAS.forEach(function (def, i) {
      if (def.solo && def.solo !== (celu ? 'celu' : 'ancho')) return;
      document.querySelectorAll(def.en).forEach(function (el) {
        if (!el.getClientRects().length) return;
        var l = fichas.find(function (f) { return f.i === i && f.el === el; });
        if (!l) { l = Object.assign({ i: i, el: el }, def); fichas.push(l); }
        l.w = knox * (celu && def.celu || def.tam || 1);
        if (def.dentro) l.dentro = celu ? 6 : def.dentro;
        if (l.letras) { // la mitad del primer renglon
          var suyas = textos.filter(function (r) { return el.contains(r.en); }), cima = Math.min.apply(0, suyas.map(function (r) { return r.top; })), a = Infinity, z = -Infinity;
          suyas.forEach(function (r) { if (r.top < cima + 4) { a = Math.min(a, r.left); z = Math.max(z, r.right); } });
          l.cx = (a + z) / 2 - el.getBoundingClientRect().left;
        }
        var p = puesto(l);
        l.x = p.x;
        l.y = p.y + s;
        l.sirve = !!(l.fija || l.relevo) || libre(l);
        repisas.push(l);
      });
    });
    repisas.sort(function (a, b) { return a.y - b.y; });
  }

  // ---- A cual repisa ir ----
  function cabe(l) {
    var hh = l.w * RAZON, py = l.fija || l.relevo ? puesto(l).y : l.y - scrollY;
    return l.sirve && py - hh > barra - hh * 0.08 && py <= H + 1;
  }
  // Salta cuando la punta de las orejas ya va detras de la barra o medio cuerpo
  // sale por abajo.
  function sigue(l) {
    if (l.piso || !l.sirve) return false;
    if (l.escena && clavada(l.escena)) return true;
    var hh = l.w * RAZON, py = puesto(l).y;
    return py - hh * 0.85 > barra && py - hh * 0.5 < H;
  }
  // Lo que tienes elegido manda: la franja bajo el cursor (o la prendida, en
  // tactil) y la pestaña abierta en "Lo que tu cliente no ve". Se para en su linea.
  var senalada = null;
  function elegida() {
    var li = senalada || document.querySelector('.franjas li.is-on');
    var el = li ? li.previousElementSibling || li.parentNode : document.querySelector('.auto__lista [aria-selected="true"]');
    var l = el && repisas.find(function (r) { return r.el === el && r.raya && r.sirve; });
    return l && puesto(l).y - l.w * RAZON > barra - 8 && puesto(l).y < H ? l : null;
  }
  function elegir() {
    var esa = elegida();
    if (esa) return esa;
    var caben = repisas.filter(function (l) { return !l.suplente && cabe(l); });
    if (!caben.length) caben = repisas.filter(cabe);
    if (!caben.length) caben = repisas.filter(sigue); // aunque sea asomado
    if (scrollY + H >= alto - 6 && caben.length) return caben[caben.length - 1]; // el final
    if (scrollY < H * 0.3 && caben[0] && caben[0] === repisas.find(function (l) { return l.sirve; })) return caben[0];
    var llama = caben.find(function (l) { return l.llama && l.y - scrollY < H * l.llama; });
    var pasa = meta && meta.hasta && caben.find(function (l) { return l.en === meta.hasta; });
    if (llama || pasa) return llama || pasa;
    if (meta && sigue(meta)) return meta;
    var ideal = H * (dir > 0 ? 0.8 : 0.45), mejor = null, menos = Infinity;
    caben.forEach(function (l) {
      var py = l.fija || l.relevo ? puesto(l).y : l.y - scrollY;
      var d = Math.abs(py - ideal) - (l.relevo ? 1000 : 0) + Math.random() * 60;
      if (d < menos) { menos = d; mejor = l; }
    });
    return mejor;
  }
  function decidir() {
    if (/fuera|posa|agarrado|libre/.test(fase) || suelto || esperando) return;
    var l = elegir();
    if (!l) return;
    if (l === meta && !salto) { quiere = l; return; }
    if (l !== quiere || fase === 'quieto' || fase === 'relevo' || !sigue(meta)) ir(l);
  }
  function ir(l) {
    quiere = l;
    if (quieto) { if (l !== meta) aparecer(l); return; }
    if (fase === 'cava') { tapa = false; fase = 'quieto'; }
    if (fase === 'quieto' || fase === 'relevo') {
      tomar();
      var p = ventana();
      if (p.y < barra + 8 || p.y - h > H) despegar(); // se quedo atras
      else agachar();
    } else if (fase === 'vuela' && meta && !sigue(meta)) despegar(); // cambia de rumbo en el aire
    // Si no, al caer usa el rebote para seguir (ver 'toca').
  }

  // ---- Relevos ----
  function relevos(quien) {
    REPISAS.forEach(function (d) {
      var el = d.relevo && document.querySelector(d.relevo);
      if (el) el.classList.toggle('sin-knox', d.relevo !== quien);
    });
  }
  function relevar() {
    fase = 'relevo';
    relevos(meta.relevo);
    caja.classList.remove('vivo');
  }
  function tomar() { // vuelve a ser el acompanante, en el mismo sitio
    if (fase !== 'relevo') return;
    fase = 'quieto';
    rx = ry = 0;
    ponerAncho(meta.w, 1);
    var ojos = getComputedStyle(meta.el);
    mirarA(parseFloat(ojos.getPropertyValue('--mx')) || 0, parseFloat(ojos.getPropertyValue('--my')) || 0);
    relevos(null);
    caja.classList.add('vivo');
    pintar();
  }

  // ---- Los gestos ----
  // Se hacen con los ojos (data-gesto, en sitio.css), los bigotes y la postura.
  // >>> Para cambiar cuando pone cada cara, busca gesto('...'). El numero es lo
  // que dura en milisegundos; sin numero, se queda hasta el proximo. Lo tercero
  // es la cara que sigue.
  var BIGOTES = { feliz: -10, guino: -6, sorpresa: -12, preocupado: 10, dormido: 12 };
  var relojGesto;
  function gesto(cual, ms, luego) {
    clearTimeout(relojGesto);
    // Tambien a los Knox de las escenas: asi el relevo no le cambia la cara.
    [caja, document.querySelector('.mente__knox'), document.getElementById('linea')].forEach(function (el) {
      if (!el) return;
      if (cual) el.dataset.gesto = cual; else delete el.dataset.gesto;
    });
    animo = !quieto && BIGOTES[cual] || 0;
    ladea = !quieto && cual === 'curioso' ? (parseFloat(caja.style.getPropertyValue('--mx')) > 0 ? -7 : 7) : 0;
    if (ms) relojGesto = setTimeout(function () { gesto(luego, luego && 1300); }, ms);
    if (/quieto/.test(fase) && !quieto) arrancar();
  }

  // ---- La linea se hunde con el y queda vibrando ----
  var NS = 'http://www.w3.org/2000/svg';
  var lienzo = document.createElementNS(NS, 'svg'), trazo = document.createElementNS(NS, 'path');
  lienzo.setAttribute('class', 'cuerda');
  lienzo.setAttribute('aria-hidden', 'true');
  lienzo.appendChild(trazo);
  document.body.appendChild(lienzo);
  var cuerda = { l: null, d: 0, v: 0, x: 0 };
  function tensar(l) {
    cuerda.x = ventana().x;
    if (cuerda.l === l) return;
    destensar();
    if (!l.raya && !l.canto && !l.escena) return;
    cuerda.l = l;
    cuerda.d = cuerda.v = 0;
    if (l.raya) {
      cuerda.color = trazo.style.stroke = getComputedStyle(l.el)['border' + l.raya + 'Color'];
      l.el.style.transition = 'none';
      l.el.style['border' + l.raya + 'Color'] = 'transparent';
    } else trazo.style.stroke = 'none';
  }
  function destensar() {
    var l = cuerda.l;
    if (!l) return;
    if (l.raya) {
      l.el.style['border' + l.raya + 'Color'] = '';
      void l.el.offsetWidth; // que el borde vuelva de una, sin transicion
      l.el.style.transition = '';
    }
    if (l.escena && window.hiloVivo) window.hiloVivo.hundir(0);
    lienzo.style.display = 'none';
    cuerda.l = null;
  }
  function pintarCuerda() {
    var l = cuerda.l, d = cuerda.d;
    if (!l) return;
    if (l.escena) { if (window.hiloVivo) window.hiloVivo.hundir(d); return; }
    var r = l.el.getBoundingClientRect(), py = puesto(l).y, c = limitar(cuerda.x, r.left + 1, r.right - 1);
    var pie = w * 0.33, lejos = w * 5.5, a = Math.max(r.left, c - lejos), b = Math.min(r.right, c + lejos);
    var p1 = Math.max(a, c - pie), p2 = Math.min(b, c + pie), f = function (n) { return n.toFixed(1); };
    var ruta = 'M' + f(r.left) + ' 0H' + f(a) + 'C' + f(a + (p1 - a) * 0.55) + ' 0 ' + f(p1 - (p1 - a) * 0.22) + ' ' + f(d) + ' ' + f(p1) + ' ' + f(d) +
      'H' + f(p2) + 'C' + f(p2 + (b - p2) * 0.22) + ' ' + f(d) + ' ' + f(b - (b - p2) * 0.55) + ' 0 ' + f(b) + ' 0H' + f(r.right);
    var color = 'none';
    if (l.canto) {
      color = d > 0 ? l.canto[0] : l.canto[1] || 'none';
      if (color === 'fondo') color = getComputedStyle(document.body).backgroundColor;
      ruta += 'Z';
    }
    trazo.style.fill = color;
    if (l.raya) trazo.style.stroke = 'color-mix(in srgb, ' + (tintaAhora === 'oscura' ? TAUPE : ARENA) + ' ' + Math.min(60, Math.abs(d) * 5).toFixed(0) + '%, ' + cuerda.color + ')';
    trazo.setAttribute('d', ruta);
    lienzo.style.display = 'block';
    lienzo.style.transform = 'translateY(' + (l.raya ? py + 0.5 : py).toFixed(2) + 'px)';
  }

  // ---- El salto ----
  function ventana() { // los pies, ahora
    if (!meta || fase === 'agarrado' || fase === 'libre') return { x: x, y: y };
    var p = puesto(meta);
    return { x: p.x + rx, y: p.y + ry };
  }
  function ponerAncho(n, e) {
    w = n;
    h = n * RAZON;
    esc = esc0 = e;
    caja.style.width = n + 'px';
  }
  function agachar() {
    fase = 'agacha';
    t = 0;
    tensar(meta);
    arrancar();
  }
  // En la linea de Business no se para encima: flota, medio cuerpo a cada lado.
  function calado() {
    return meta.relevo === '#linea' && window.lineaViva ? Math.max(0, puesto(meta).y - window.lineaViva.y()) : 0;
  }
  function despegar() {
    var p = ventana(), aire = fase === 'vuela', mismo = quiere === meta, ancho = w * esc;
    if (cuerda.l) cuerda.v = -260;
    meta = quiere;
    ponerAncho(meta.w, ancho ? ancho / meta.w : 1);
    var a = puesto(meta), cae = false;
    if (p.y < barra + 8) { cae = true; p.y = barra * 0.6; p.x = a.x + limitar(p.x - a.x, -w, w); } // entra por arriba
    else if (p.y - h > H) { p.y = H + h; p.x = a.x + limitar(p.x - a.x, -2 * w, 2 * w); }           // o por abajo
    rx = p.x - a.x;
    ry = p.y - a.y;
    hundido = calado();

    var s = salto || {}, tope = Math.min(p.y, a.y) - barra - h * 0.7;
    var sube = s.alto || w * (0.6 + Math.random() * 0.35) + Math.abs(rx) * 0.1;
    if (!s.alto || !mismo) sube = Math.max(p.y - h * 0.8 < barra ? 6 : 26, Math.min(sube, tope));
    var baja = -(ry + hundido);
    trayecto(cae ? 0 : aire && baja > 40 ? vy : -Math.sqrt(2 * G * (Math.max(0, -baja) + sube)));
    var hacia = Math.abs(rx) > 4 ? (rx < 0 ? 1 : -1) : Math.random() < 0.5 ? 1 : -1;
    giro = s.vuelta || (!mismo && T > 0.78) ? 360 * hacia : 0;
    if (giro) pirueta = true;
    if (!mismo && caja.dataset.gesto === 'curioso') gesto();
    inclina = 11 * hacia * Math.min(1, Math.abs(rx) / 60 + 0.4);
    mirarA(rx < 0 ? 12 : rx > 0 ? -12 : 0, baja > 0 ? 9 : -9);
    salto = null;
    suelto = false;
    fase = 'vuela';
    arrancar();
  }
  // Sale con esa velocidad y cae justo en la repisa.
  function trayecto(sale) {
    vy = sale;
    T = Math.max(0.05, (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * (ry + hundido)))) / G);
    vx = -rx / T;
    t = 0;
    ang0 = ang % 360;
  }
  function tocar() {
    fase = 'toca';
    t = 0;
    vy = Math.min(vy, VMAX);
    ang -= 360 * Math.round(ang / 360); // si cayo de lado, se endereza mientras rebota
    giro = 0;
    esc = esc0 = 1;
    tapa = false;
    if (!suelto) rx = vx = 0;
    if (hundido <= 5) { hundido = 0; ry = 0; }
    vBig += vy * 0.5;
    tensar(meta);
    if (meta.relevo === '#linea' && window.lineaViva) window.lineaViva.golpe(vy / VMAX);
  }
  function sentar() {
    fase = 'quieto';
    ry = vx = vy = ang = 0;
    if (suelto) { // lo lanzaron: se queda un momento y vuelve a su puesto
      gesto(marea ? 'mareado' : null);
      relojVuelve = setTimeout(function () { suelto = false; pirueta = true; gesto(); medir(); var l = elegir() || meta; meta.piso ? (quiere = l, despegar()) : ir(l); }, marea ? 1500 : 520);
      marea = false;
      return;
    }
    rx = 0;
    if (quiere && quiere !== meta) { ir(quiere); return; }
    ponerCara();
    if (meta.relevo) relevar();
    descansar();
  }
  function ponerCara() { // al llegar: para donde mira y que gesto hace
    if (meta.mira) mirarA(meta.mira[0], meta.mira[1]);
    else if (meta.el.getAttribute('role') === 'tab') mirarA(W > 900 ? 14 : -4, W > 900 ? 2 : 14); // al ejemplo que se abrio
    else if (quieto || !raton) mirarA(-11, 6);
    var cual = marea ? 'mareado' : meta.gesto || (pirueta && 'feliz');
    if (cual) gesto(cual, marea ? 1700 : 1300, cual === 'curioso' && 'feliz'); // mira, y le gusta
    pirueta = marea = false;
  }
  var relojVuelve;

  function paso(dt) {
    var forma = 1, k;
    t += dt;
    if (fase === 'agacha') {
      ry = Math.min(1, t / 0.1) * w * 0.09;
      forma = 0.8;
      if (t >= 0.13 && !esperando) despegar();
    } else if (fase === 'vuela') {
      vy += G * dt;
      rx += vx * dt;
      ry += vy * dt;
      k = Math.min(1, t / T);
      ang = ang0 + (giro - ang0) * suave(k) + (giro ? 0 : inclina * Math.sin(Math.PI * k));
      esc = esc0 + (1 - esc0) * k;
      forma = 1 + Math.min(0.14, Math.abs(vy) / 8000);
      if (vy > 0 && ry >= -hundido) tocar();
    } else if (fase === 'toca') {
      ang *= Math.exp(-dt * 20);
      if (hundido) { // flota en la linea
        vy += (-90 * ry - 6.5 * vy) * dt;
        ry += vy * dt;
        forma = 1 - limitar(vy / 7000, -0.1, 0.14);
        if (ry < -hundido && vy < 0) botar();
        else if (Math.abs(ry) < 0.4 && Math.abs(vy) < 7) sentar();
      } else {
        vy += (-K * ry - C * vy) * dt;
        ry += vy * dt;
        rx += vx * dt;
        forma = 1 - Math.min(0.32, ry / h * 1.5);
        if (ry <= 0 && vy < 0) {
          ry = 0;
          if (!suelto && quiere && quiere !== meta) despegar(); // sigue de largo con el rebote
          else if (vy > -75 && Math.abs(vx) < 60) sentar();
          else botar();
        }
      }
    } else if (fase === 'cava') { // se esconde detras de la linea, saca las orejas, luego los ojos y sale
      k = t < 0.24 ? 1.04 * Math.pow(t / 0.24, 2) : t < 0.8 ? 1.04 : t < 1 ? 1.04 - 0.44 * suave((t - 0.8) / 0.2)
        : t < 1.35 ? 0.6 : t < 1.5 ? 0.6 - 0.5 * suave((t - 1.35) / 0.15) : 0.1;
      ry = k * h;
      if (t > 1.3) mirarA(t < 1.95 ? -16 : t < 2.35 ? 16 : 0, 0);
      if (t > 2.6) { salto = { alto: h * 0.9 }; quiere = meta; pirueta = true; gesto('feliz', 1400); brincar(); }
    } else if (fase === 'agarrado') {
      vx += ((mano.x - x) * 340 - vx * 26) * dt;
      vy += ((mano.y - y) * 340 - vy * 26) * dt;
      x += vx * dt;
      y += vy * dt;
      ang += (limitar(vx / 32, -30, 30) - ang) * Math.min(1, dt * 14);
      forma = 1.07;
    } else if (fase === 'libre') volar(dt);

    if (cuerda.l) {
      if (cuerda.l === meta && (fase === 'toca' || fase === 'agacha')) { cuerda.d = ry; cuerda.v = vy; }
      else {
        cuerda.v += (-2800 * cuerda.d - 9 * cuerda.v) * dt;
        cuerda.d += cuerda.v * dt;
        if (Math.abs(cuerda.d) < 0.25 && Math.abs(cuerda.v) < 14) cuerda.l._fin = true;
      }
    }
    sy += (forma - sy) * (1 - Math.exp(-dt * 40));
    vBig += (-620 * (big - animo + limitar(vy / 70, -15, 15)) - 20 * vBig) * dt;
    big += vBig * dt;
    lado += ((fase === 'quieto' ? ladea : 0) - lado) * (1 - Math.exp(-dt * 11));
    if (cambio) { cambio.p += dt / 0.24; if (cambio.p >= 1) cambio = null; }
  }
  function botar() { // despega con lo que le quedo del rebote
    if (suelto) { var p = ventana(); x = p.x; y = p.y; fase = 'libre'; return; }
    fase = 'vuela';
    trayecto(vy);
    inclina = (inclina > 0 ? -1 : 1) * Math.min(7, -vy / 60);
  }
  function brincar() { // sale desde donde este, sin agacharse
    trayecto(-Math.sqrt(2 * G * (Math.max(0, ry + hundido) + salto.alto)));
    giro = salto.vuelta ? (ang0 < 0 ? -360 : 360) : 0;
    if (giro) pirueta = true;
    inclina = Math.random() < 0.5 ? 8 : -8;
    esc0 = esc;
    salto = null;
    fase = 'vuela';
    arrancar();
  }

  // ---- Lanzado: vuela libre y rebota en lo que encuentre ----
  var mano = { x: 0, y: 0 };
  function volar(dt) {
    var y0 = y;
    vy += G * dt;
    x += vx * dt;
    y += vy * dt;
    ang += vx * dt * 0.35;
    if (x < w / 2 || x > W - w / 2) { x = limitar(x, w / 2, W - w / 2); vx *= -0.72; vBig += vx; }
    if (y - h < barra) { y = barra + h; vy = Math.abs(vy) * 0.45; }
    if (vy <= 0) return;
    var l = repisas.find(function (r) {
      var py = r.y - scrollY, c = r.el.getBoundingClientRect();
      return !r.fija && !r.relevo && !r.solo && y0 <= py && y >= py && x > c.left && x < c.right;
    }) || (y >= H ? { piso: true, w: w } : null);
    if (!l) return;
    meta = l;
    rx = x - puesto(l).x;
    ry = 0;
    hundido = 0;
    vx *= 0.72;
    if (Math.abs(vx) < 60) vx = 0;
    tocar();
  }

  // ---- Pintar ----
  function base() { return home && home.dataset.tema === 'claro' ? 'oscura' : 'clara'; }
  // La franja prendida va al reves de la pagina, o con su foto oscurecida.
  var prendida = null;
  function mirarPrendida() {
    var li = document.querySelector('.franjas li.is-on') || senalada, r = li && li.getBoundingClientRect();
    prendida = li && { a: r.top, b: r.bottom, tinta: li.querySelector('.franja--foto') || base() === 'oscura' ? 'clara' : 'oscura' };
  }
  function tintaEn(px, py) {
    var c = window.cortina; // la transicion entre paginas: del lado viejo, la tinta vieja
    if (c && !c.nueva(px, py)) return c.linea === null ? c.tinta || 'clara' : py < c.linea ? 'oscura' : 'clara';
    var l = window.lineaViva, fin = l && l.fin();
    if (l && py < fin) return py < l.y() ? 'oscura' : 'clara';
    var tinta = base(), d = py + scrollY;
    zonas.forEach(function (z) { if (px >= z.l && px < z.r && d >= z.t && d < z.b) tinta = z.tinta; });
    if (prendida && py >= prendida.a && py < prendida.b) tinta = prendida.tinta;
    return tinta;
  }
  function frontera(px, a, b) { // la linea que lo cruza entre a y b
    var cortes = [];
    zonas.forEach(function (z) { cortes.push(z.t - scrollY, z.b - scrollY); });
    if (window.lineaViva) cortes.push(window.lineaViva.y(), window.lineaViva.fin());
    if (prendida) cortes.push(prendida.a, prendida.b);
    if (window.cortina && window.cortina.linea !== null) cortes.push(window.cortina.linea);
    return cortes.find(function (c) { return c > a && c < b && tintaEn(px, c - 1) !== tintaEn(px, c + 1); });
  }
  function ver(c, desde, hasta) { // la parte del cuerpo que se ve de esa copia
    c.copia.style.visibility = desde === null ? 'hidden' : '';
    if (desde !== null) c.copia.style.clipPath = 'inset(' + desde.toFixed(2) + 'px -70% ' + hasta.toFixed(2) + 'px -70%)';
  }
  function pintar() {
    var p = ventana();
    x = p.x;
    y = p.y;
    mirarPrendida();
    // Sentado viaja con la pagina (absolute): el scroll no lo despega de la linea.
    var pega = fase === 'quieto' && meta && !meta.piso && !(meta.fija && clavada(meta.fija));
    caja.style.position = pega ? 'absolute' : 'fixed';
    caja.style.transform = 'translate(' + (x - w / 2).toFixed(2) + 'px,' + (y - h + (pega ? scrollY : 0)).toFixed(2) + 'px)';
    var c = h * esc / 2, sx = 1 + (1 - sy) * 0.75;
    var forma = 'translateY(' + -c + 'px) rotate(' + ang.toFixed(2) + 'deg) translateY(' + c + 'px) skewX(' + lado.toFixed(2) + 'deg) scale(' + (sx * esc).toFixed(4) + ',' + (sy * esc).toFixed(4) + ')';
    [clara, oscura].forEach(function (k) {
      k.cuerpo.style.transform = forma;
      k.der.forEach(function (b) { b.setAttribute('transform', 'rotate(' + big.toFixed(1) + ' 582 490)'); });
      k.izq.forEach(function (b) { b.setAttribute('transform', 'rotate(' + (-big).toFixed(1) + ' 216 490)'); });
    });

    var tam = h * esc * sy, cima = y - tam, arriba, abajo, corte, enFoto = telon === null && !window.cortina && tintaFoto(x, y - tam / 2);
    if (telon !== null) { arriba = 'oscura'; abajo = 'clara'; corte = telon; }
    else if (enFoto) arriba = abajo = enFoto;
    else if (/vuela|agarrado|libre|toca/.test(fase) && (hundido || prendida || fase !== 'toca') || (meta && meta.relevo === '#linea')) {
      arriba = tintaEn(x, cima + 1);
      abajo = tintaEn(x, y - 1);
      corte = arriba === abajo ? undefined : frontera(x, cima, y);
      if (corte === undefined) abajo = arriba;
    } else arriba = abajo = tintaEn(x, y - ry - 4);
    if (arriba === abajo) {
      if (window.cortina || partido) cambio = null; // la linea ya lo pinto al cruzarlo
      else if (tintaAhora && tintaAhora !== arriba) cambio = { de: tintaAhora, p: 0 };
      partido = false;
      tintaAhora = arriba;
      if (cambio) { arriba = cambio.de; corte = y - tam * suave(cambio.p) * 1.02; if (!corre) arrancar(); }
    } else { tintaAhora = abajo; cambio = null; partido = true; }
    var fondo = tapa ? Math.max(0, ry) : -200;
    var A = arriba === 'clara' ? clara : oscura, B = A === clara ? oscura : clara;
    if (arriba === abajo) { ver(A, -200, fondo); ver(B, null); }
    else {
      var local = limitar(corte - (y - h), -200, h + 200);
      ver(A, -200, Math.max(fondo, h - local));
      ver(B, local, fondo);
    }
    pintarCuerda();
  }

  // De cada foto se guardan 48 x 32 puntos de luz, una sola vez y sin afan: asi no
  // hay que leer la imagen mientras vuela.
  var luces = {}, LA = 48, LB = 32;
  function leerLuz(src, img) {
    if (luces[src]) return;
    luces[src] = {};
    if (!img) { img = new Image(); img.src = src; }
    function leer(intento) {
      setTimeout(function () {
        try {
          var c = document.createElement('canvas'), p = c.getContext('2d');
          c.width = LA; c.height = LB;
          p.drawImage(img, 0, 0, LA, LB);
          var d = p.getImageData(0, 0, LA, LB).data, mapa = [];
          if (!d[3]) { if (intento < 8) leer(intento + 1); return; } // cargada, pero todavia sin descomprimir
          for (var i = 0; i < d.length; i += 4) mapa.push(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11);
          luces[src] = { mapa: mapa, w: img.naturalWidth, h: img.naturalHeight };
          if (fase === 'quieto') pintar();
        } catch (e) { /* foto de otro sitio: se queda con la tinta de la pagina */ }
      }, 200 * intento);
    }
    if (img.complete && img.naturalWidth) leer(1); else img.addEventListener('load', function () { leer(1); }, { once: true });
  }
  function tintaFoto(px, py) { // null si ahi no hay foto
    for (var i = 0; i < fotos.length; i++) {
      var f = fotos[i], g = luces[f.src], r = f.viva ? f.el.getBoundingClientRect() : { left: f.l, top: f.t - scrollY, width: f.w, height: f.h };
      if (px < r.left || px > r.left + r.width || py < r.top || py > r.top + r.height || !g.mapa) continue;
      var k = Math.max(r.width / g.w, r.height / g.h), ox = (r.width - g.w * k) * f.qx, oy = (r.height - g.h * k) * f.qy, luz = [];
      for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) {
        var cx = limitar(Math.floor((px + a * w * 0.2 - r.left - ox) / k / g.w * LA), 0, LA - 1), cy = limitar(Math.floor((py + b * w * 0.2 - r.top - oy) / k / g.h * LB), 0, LB - 1);
        luz.push(g.mapa[cy * LA + cx]);
      }
      // Gana la tinta que mejor se lea en su peor parte: la oscura sobre lo mas
      // oscuro de lo que tiene detras, la clara sobre lo mas claro.
      var brillo = f.viva ? parseFloat((f.el.style.filter.match(/brightness\(([\d.]+)/) || [0, 1])[1]) : 1;
      luz = luz.map(function (v) { return Math.pow(v * brillo / 255, 2.2) + 0.05; }).sort(function (a, b) { return a - b; });
      function media(lista) { return lista.reduce(function (a, b) { return a + b; }) / lista.length; }
      var oscura = media(luz.slice(0, 7)) / 0.061, clara = 0.85 / media(luz.slice(-7));
      return oscura * (tintaAhora === 'oscura' ? 1.2 : 1) > clara * (tintaAhora === 'clara' ? 1.2 : 1) ? 'oscura' : 'clara'; // el 1.2 es para que no parpadee
    }
    return null;
  }

  // ---- El motor: solo corre mientras algo se mueve ----
  function cuadro(ahora) {
    var dt = Math.min(0.034, antes ? (ahora - antes) / 1000 : 0.016), n = Math.max(1, Math.ceil(dt / 0.004)), i;
    antes = ahora;
    for (i = 0; i < n; i++) paso(dt / n);
    pintar();
    if (cuerda.l && cuerda.l._fin) { cuerda.l._fin = false; destensar(); }
    if (/agacha|vuela|toca|cava|agarrado|libre/.test(fase) || cuerda.l || cambio || Math.abs(sy - 1) > 0.003 || Math.abs(big - animo) > 0.2 || Math.abs(vBig) > 4 || (fase === 'quieto' && Math.abs(lado - ladea) > 0.05)) requestAnimationFrame(cuadro);
    else { corre = false; antes = 0; }
  }
  function arrancar() {
    if (!corre) { corre = true; antes = 0; requestAnimationFrame(cuadro); }
  }

  // ---- Movimiento reducido: aparece sentado ----
  function aparecer(l) {
    meta = quiere = l;
    rx = ry = 0;
    if (l.relevo) { relevar(); return; }
    relevos(null);
    fase = 'quieto';
    ponerAncho(l.w, 1);
    ponerCara();
    tintaAhora = '';
    caja.classList.remove('vivo');
    pintar();
    void caja.offsetWidth;
    caja.classList.add('vivo');
  }

  // ---- Los ojos ----
  var raton = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function mirarA(mx, my) {
    caja.style.setProperty('--mx', mx.toFixed(1) + 'px');
    caja.style.setProperty('--my', my.toFixed(1) + 'px');
  }
  addEventListener('pointermove', function (e) {
    despertar();
    if (!raton || quieto || fase !== 'quieto' || meta.mira) return;
    var p = ventana(), dx = e.clientX - p.x, dy = e.clientY - (p.y - h * 0.2);
    var d = Math.hypot(dx, dy) || 1, cuanto = Math.min(16, d / 12);
    mirarA(dx / d * cuanto, dy / d * cuanto);
  }, { passive: true });

  // ---- Jugar solo: pica el ojo, se esconde, se pasea, da una vuelta y, si nadie
  // se mueve, se duerme ----
  var relojJuego, gracias = 0, duerme = false;
  function descansar() {
    clearTimeout(relojJuego);
    if (quieto) return;
    relojJuego = setTimeout(jugar, 4500 + Math.random() * 3500);
  }
  function jugar() {
    if (!/quieto|relevo/.test(fase) || suelto) return;
    if (document.hidden || document.body.classList.contains('lightbox-open') || document.querySelector('.menu-overlay:not([hidden])')) { descansar(); return; }
    var p = ventana();
    if (p.y < barra || p.y - h > H) return; // no se ve
    var cual = gracias++, otra = null;
    if (cual > 3) { duerme = fase === 'quieto'; if (duerme) gesto('dormido'); return; }
    if (fase === 'relevo') tomar();
    else if (cual === 1 && !meta.fija) { fase = 'cava'; t = 0; tapa = true; arrancar(); return; }
    else if (cual === 2) { // se pasea a otra linea que se vea
      var otras = repisas.filter(function (l) { return l !== meta && !l.relevo && cabe(l); });
      otra = otras[Math.floor(Math.random() * otras.length)];
    }
    salto = otra ? { vuelta: true } : cual === 3 ? { alto: h * 1.5, vuelta: true } : { alto: h * 0.6 };
    if (!cual) gesto('guino', 1100);
    quiere = otra || meta;
    agachar();
  }
  function despertar() {
    gracias = 0;
    if (!duerme) return;
    duerme = false;
    gesto('sorpresa', 700);
    if (fase === 'quieto') { salto = { alto: h * 0.4 }; quiere = meta; agachar(); }
  }

  // ---- Tocarlo, agarrarlo y lanzarlo ----
  var agarre = null, racha = 0, ultimoToque = 0;
  function saltito() { // cada toque seguido lo manda mas alto, sin salirse de la pantalla
    var ahora = performance.now();
    racha = ahora - ultimoToque < 1400 ? Math.min(4, racha + 1) : 1;
    ultimoToque = ahora;
    marea = racha > 3; // tantas vueltas seguidas marean
    gesto('feliz', 1400);
    if (fase === 'relevo') tomar();
    salto = { alto: Math.min(h * (0.7 + racha * 0.45), Math.max(h * 0.35, ventana().y - barra - h * 1.05)), vuelta: racha > 1 };
    if (fase === 'quieto' && !suelto) { quiere = meta; agachar(); }
    else if (/cava|vuela|toca/.test(fase) && !suelto) { salto.vuelta = salto.vuelta || fase === 'vuela'; brincar(); }
    else salto = null;
  }
  caja.addEventListener('pointerdown', function (e) {
    if (e.button || quieto) return;
    if (e.pointerType === 'mouse') e.preventDefault();
    var p = ventana();
    agarre = { x: e.clientX, y: e.clientY, dx: p.x - e.clientX, dy: p.y - e.clientY, movio: false, rastro: [] };
    caja.setPointerCapture(e.pointerId);
  });
  caja.addEventListener('pointermove', function (e) {
    if (!agarre) return;
    if (!agarre.movio && Math.hypot(e.clientX - agarre.x, e.clientY - agarre.y) < 6) return;
    if (!agarre.movio) {
      var p = ventana();
      agarre.movio = true;
      clearTimeout(relojVuelve);
      if (cuerda.l) cuerda.v = -200;
      fase = 'agarrado';
      x = p.x; y = p.y; vx = vy = giro = 0; tapa = suelto = false; salto = null; esc = esc0 = 1;
      caja.classList.add('agarrado');
      gesto('sorpresa');
      document.documentElement.classList.add('con-knox');
      arrancar();
    }
    mano.x = e.clientX + agarre.dx;
    mano.y = e.clientY + agarre.dy;
    agarre.rastro.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (agarre.rastro.length > 6) agarre.rastro.shift();
  });
  function soltar(e) {
    if (!agarre) return;
    var a = agarre, r = a.rastro, uno = r[0], fin = r[r.length - 1];
    agarre = null;
    if (!a.movio) { if (e.type === 'pointerup') saltito(); return; }
    caja.classList.remove('agarrado');
    document.documentElement.classList.remove('con-knox');
    var dt = fin && uno ? fin.t - uno.t : 0, fresco = fin && e.timeStamp - fin.t < 90 && dt > 0;
    vx = fresco ? limitar((fin.x - uno.x) / dt * 1000, -2200, 2200) : 0;
    vy = fresco ? limitar((fin.y - uno.y) / dt * 1000, -2000, 1600) : 0;
    ang = ang % 360;
    marea = Math.hypot(vx, vy) > 1500;
    medir();
    suelto = true;
    fase = 'libre';
    arrancar();
  }
  caja.addEventListener('pointerup', soltar);
  caja.addEventListener('pointercancel', soltar);

  // ---- Lo que pasa en la pagina ----
  var sAntes = scrollY, tAntes = 0, relojScroll, relojMedir;
  addEventListener('scroll', function () {
    var s = scrollY, ahora = performance.now(), d = s - sAntes, rapido = Math.abs(d) / Math.max(8, ahora - tAntes) > 2.5;
    if (!d) return;
    dir = d > 0 ? 1 : -1;
    sAntes = s;
    tAntes = ahora;
    if (fase === 'fuera') {
      clearTimeout(relojScroll);
      if (entra) relojScroll = setTimeout(llegar, 160);
      return;
    }
    if (fase === 'libre') y -= d;
    if (fase === 'vuela' && Math.abs(d) > H / 2) { // la pagina salto (una recarga, por ejemplo): el sigue donde iba
      var a = puesto(meta);
      rx = x - a.x; ry = y - a.y;
      trayecto(vy);
    }
    despertar();
    if (fase === 'quieto' && meta && meta.fija) pintar();
    if (!rapido) decidir();
    clearTimeout(relojScroll);
    relojScroll = setTimeout(function () { medir(); decidir(); if (fase === 'quieto') pintar(); if (/quieto|relevo/.test(fase)) descansar(); }, 120);
  }, { passive: true });

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || !e.target.closest) return;
    var li = e.target.closest('.franjas li'), cta = e.target.closest('.cierre__cta, .contacto__cta');
    if (li !== senalada && !e.target.closest('.companero')) { senalada = li; if (li) decidir(); }
    if (cta && !cta.contains(e.relatedTarget)) {
      gesto('feliz', 1600);
      if (fase === 'quieto' && meta.el === cta && !quieto) { salto = { alto: h * 0.6 }; quiere = meta; agachar(); }
    }
    // Le pasas el cursor por encima y te sonrie.
    if (/quieto|relevo/.test(fase) && e.target.closest('.companero, .mente__knox, #tirador') && !caja.dataset.gesto) gesto('feliz', 1300);
  });
  document.addEventListener('focusin', function (e) {
    if (!e.target.matches(':focus-visible')) return;
    senalada = e.target.closest('.franjas li');
    if (senalada) decidir();
  });

  function reacomodar() {
    if (fase === 'fuera') { if (entra) llegar(); return; }
    if (fase === 'quieto') pintar();
    clearTimeout(relojMedir);
    relojMedir = setTimeout(function () {
      medir();
      if (fase === 'quieto' && !suelto && meta && !meta.piso) { ponerAncho(meta.w, 1); pintar(); }
      decidir();
    }, 140);
  }
  if ('ResizeObserver' in window) new ResizeObserver(reacomodar).observe(document.body);
  addEventListener('resize', reacomodar);
  document.addEventListener('idioma', function () { if (fase !== 'fuera') gesto('guino', 1100); reacomodar(); });
  // Cambiaste de pestaña en "Lo que tu cliente no ve": baja o sube con ella.
  var pestanas = document.querySelector('.auto__lista');
  if (pestanas && 'MutationObserver' in window) {
    new MutationObserver(function () { despertar(); medir(); decidir(); }).observe(pestanas, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    pestanas.addEventListener('transitionend', reacomodar); // las lineas ya quedaron en su sitio
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reacomodar);
  if (home && 'MutationObserver' in window) {
    new MutationObserver(function () { if (fase === 'quieto') pintar(); }).observe(home, { attributes: true, attributeFilter: ['data-tema'] });
  }
  document.addEventListener('pointerdown', function (e) { // el Knox del hilo tambien salta si lo tocas
    if (!quieto && fase === 'relevo' && meta.escena && e.target.closest('.mente__knox')) saltito();
  });

  // ---- Cambiar de pagina ----
  // Al hacer clic se agacha; al salir deja escrito donde iba y la otra pagina
  // sigue el salto desde ahi.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (quieto || !a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    if (a.origin !== location.origin || a.pathname === location.pathname) return;
    if (fase === 'relevo') tomar();
    if (fase !== 'quieto' || suelto) return;
    esperando = true;
    agachar();
    setTimeout(function () { esperando = false; }, 1500);
  });
  function irse() {
    if (fase === 'fuera') return;
    tomar();
    var p = ventana(), va = p.y > barra && p.y - h < H, l = window.lineaViva;
    try {
      if (va) sessionStorage.setItem('knox', JSON.stringify({ x: p.x, y: p.y, w: w * esc, tinta: tintaAhora, linea: l && l.fin() > barra ? l.y() : null, t: Date.now() }));
      else sessionStorage.removeItem('knox');
    } catch (e) {}
  }
  function rastro() { // de donde viene, si acaba de salir de otra pagina
    var p = null;
    try { p = JSON.parse(sessionStorage.getItem('knox')); } catch (e) {}
    return p && Date.now() - p.t < 6000 ? p : null;
  }
  addEventListener('pageswap', irse);
  addEventListener('pagehide', irse);
  // Volvio con atras o adelante. El scroll vuelve a su sitio un instante despues de
  // 'pageshow': por eso salta en 'pagereveal' (o en el primer cuadro, si no hay).
  var vuelve = false;
  function volver() {
    if (!vuelve) return;
    vuelve = esperando = suelto = false;
    if (fase !== 'fuera') llegar(rastro());
  }
  addEventListener('pagereveal', volver);
  addEventListener('pageshow', function (e) {
    if (e.persisted) { vuelve = true; requestAnimationFrame(volver); }
  });

  // ---- Llegar ----
  var entra = false;
  function llegar(desde, alSalto) {
    medir();
    var l = quieto ? elegir() : (scrollY < 8 && repisas.find(cabe)) || elegir();
    entra = !l; // donde cargo la pagina no hay linea a la vista: espera al scroll
    if (!l) return;
    document.documentElement.classList.add('knox-vivo');
    if (quieto) { aparecer(l); return; }
    relevos(null);
    var p = puesto(l);
    meta = null;
    quiere = l;
    fase = 'quieto';
    x = desde ? desde.x : p.x;
    y = desde ? desde.y : 0;
    ponerAncho(desde ? desde.w : l.w, 1);
    if (desde) { sy = 0.8; tintaAhora = desde.tinta || ''; salto = alSalto || { alto: Math.max(90, Math.min(260, Math.min(y, p.y) - barra - l.w * 1.05)), vuelta: true }; }
    caja.classList.add('vivo');
    despegar();
    pintar();
  }
  window.companero = {
    // La intro (index.html): aparece quieto donde quedo el conejo del logo. telon
    // es la altura de la linea que sube; cuando lo toca, salta a la pagina.
    esperar: function (p) {
      x = p.x; y = p.y; meta = null; fase = 'posa';
      ponerAncho(p.w, 1);
      telon = innerHeight;
      caja.classList.add('vivo', 'al-frente');
      mirarA(0, 0);
      pintar();
    },
    telon: function (alturaY) {
      telon = alturaY;
      if (fase === 'posa' && alturaY <= y) { llegar({ x: x, y: y, w: w }, { alto: Math.max(110, H * 0.16), vuelta: true }); }
      else if (!corre) pintar();
      if (alturaY <= 0) { telon = null; tintaAhora = ''; caja.classList.remove('al-frente'); }
    },
    llegar: llegar,
    gesto: gesto, // para que cualquier parte de la pagina le cambie la cara
    // business.js: agarraron la linea antes de que terminara de caer.
    aqui: function () { if (meta && meta.relevo === '#linea' && fase !== 'relevo') { quiere = meta; suelto = false; sentar(); } },
    estado: function () { return { fase: fase, en: meta && meta.en, borde: meta && meta.borde, x: x, y: y, w: w, ry: ry, tinta: tintaAhora, duerme: duerme, gesto: caja.dataset.gesto || '', repisas: repisas }; }
  };

  relevos(quieto ? '#linea' : null);
  var intro = document.getElementById('launch');
  if (intro && getComputedStyle(intro).display !== 'none') return; // lo llama la intro
  var previo = rastro();
  if (previo) llegar(previo);
  else setTimeout(llegar, quieto ? 0 : 350);
});
