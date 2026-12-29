// ====== LO QUE COMPARTEN TODAS LAS PAGINAS ======
// 1. Menu  2. Idioma  3. Ayudas para los textos y los proyectos  4. El color del menu
// 5. La cita de Dune  6. La lista de trabajos.html. Va despues de proyectos.js. Knox vive en knox.js (el
// dibujo) y acompanante.js (como se mueve).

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
  function rotular() {
    var es = document.documentElement.lang === 'es';
    toggle.setAttribute('aria-label', abierto ? (es ? 'Cerrar el menú' : 'Close menu') : (es ? 'Abrir el menú' : 'Open menu'));
  }
  document.addEventListener('idioma', rotular);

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

  // Con el menu abierto, a lo de atras no se llega ni con Tab ni con lector de pantalla.
  function apartar(si) {
    for (var n = overlay; n !== document.body; n = n.parentElement) {
      Array.prototype.forEach.call(n.parentElement.children, function (el) {
        if (el !== n && /^(HEADER|MAIN|SECTION|FOOTER|NAV|DIV|ARTICLE|P|A|UL|OL)$/.test(el.tagName)) dejar(el, si);
      });
    }
  }
  function dejar(el, si) {
    if (el.contains(toggle)) { // en la home el boton vive adentro: se aparta lo demas
      Array.prototype.forEach.call(el.children, function (h) { if (h !== toggle) dejar(h, si); });
    } else if (si && !el.inert) { el.inert = true; el.dataset.aparte = ''; }
    else if (!si && 'aparte' in el.dataset) { el.inert = false; delete el.dataset.aparte; }
  }

  function abrirMenu(porTeclado) {
    if (abierto) return;
    abierto = true;
    overlay.hidden = false;
    apartar(true);
    bloquearScroll();
    toggle.setAttribute('aria-expanded', 'true');
    rotular();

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
    rotular();

    apartar(false);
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
    if (e.key === 'Escape' && abierto) { e.preventDefault(); cerrarMenu(true); } // y que no cierre tambien la ficha (ficha.js)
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
      boton.setAttribute('aria-label', l === 'es' ? 'EN, switch to English' : 'ES, cambiar a español');
    }
    var secciones = document.querySelector('nav[aria-label="Main navigation"], nav[aria-label="Menú principal"]');
    if (secciones) secciones.setAttribute('aria-label', l === 'es' ? 'Menú principal' : 'Main navigation');
    var arriba = document.querySelector('.barra nav');
    if (arriba) arriba.setAttribute('aria-label', l === 'es' ? 'Páginas' : 'Pages');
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

// Parte un texto en palabras (<span class="palabra">) para prenderlas de a una. Entra
// tambien a los <em>. Al cambiar de idioma hay que volver a llamarla.
window.enPalabras = function (el) {
  (function envolver(nodo) {
    Array.prototype.slice.call(nodo.childNodes).forEach(function (hijo) {
      if (hijo.nodeType === 1) { if (hijo.className !== 'palabra') envolver(hijo); return; }
      if (hijo.nodeType !== 3 || !hijo.textContent.trim()) return;
      var trozo = document.createDocumentFragment();
      hijo.textContent.split(/(\s+)/).forEach(function (parte) {
        if (!parte) return;
        if (/^\s+$/.test(parte)) { trozo.appendChild(document.createTextNode(' ')); return; }
        var span = document.createElement('span');
        span.className = 'palabra';
        span.textContent = parte;
        trozo.appendChild(span);
      });
      nodo.replaceChild(trozo, hijo);
    });
  })(el);
  return Array.prototype.slice.call(el.querySelectorAll('.palabra'));
};

// Los datos de un proyecto que se muestran en las listas.
window.fichaCorta = function (p) {
  var es = document.documentElement.lang === 'es', yt = p.video && p.video.match(/(?:embed\/|youtu\.be\/|v=)([\w-]{11})/);
  return {
    nombre: p.nombre,
    tipo: es && p.tipoEs ? p.tipoEs : p.tipo,
    anio: (String((p.ficha || []).filter(function (r) { return r[0] === 'Date'; })[0]).match(/20\d\d/) || [''])[0],
    foto: p.tapa || (p.fotos && p.fotos[0] ? p.fotos[0].src : yt ? 'https://i.ytimg.com/vi/' + yt[1] + '/maxresdefault.jpg' : ''),
    enlace: 'trabajos-' + p.categoria + '.html#' + p.id
  };
};

// El menu toma el color de lo que tiene debajo (ver .barra en sitio.css). Las secciones
// con data-libre lo dejan sin fondo mientras estan clavadas en la pantalla.
(function () {
  var barra = document.querySelector('.barra'), home = document.getElementById('home'), raiz = document.documentElement;
  if (!barra) return;
  var linea = document.getElementById('linea'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, pendiente = false, antes = '';
  function alguno(sel, prueba) {
    return Array.prototype.some.call(document.querySelectorAll(sel), function (el) { var r = el.getBoundingClientRect(); return r.width && prueba(r, el); });
  }
  function mirar() {
    pendiente = false;
    // Con movimiento reducido las escenas bajan como cualquier texto: ahi el menu si lleva fondo.
    var como = alguno('[data-libre]', function (r) { return r.top <= 2 && r.bottom >= innerHeight - 2 && (!quieto || r.height < innerHeight * 1.3); }) ? 'libre'
      : alguno('.claro, .respuesta, .cita__piso', function (r, el) {
        var ia = el.querySelector('.ia'); // en el hilo, lo de la maquina va en taupe
        return r.top <= 28 && r.bottom > 28 && !(ia && ia.getBoundingClientRect().top <= 28);
      }) ||
        linea && window.lineaViva && linea.getBoundingClientRect().top <= 28 && window.lineaViva.y() > 28 ? 'bloque'
      : home && home.dataset.tema === 'claro' ? 'claro' : 'oscuro';
    if (como !== antes) { antes = como; raiz.dataset.sobre = como; }
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(mirar); } }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  if (home) new MutationObserver(pedir).observe(home, { attributes: true, attributeFilter: ['data-tema', 'style'] });
  mirar();
})();

// La cita de Dune (.cita, en la home y en Business): se queda clavada y se prende palabra
// por palabra. Avisa por donde va con el evento 'lectura', y Knox reacciona
// (acompanante.js): p va de 0 a 1 mientras se lee y pasa de 1 cuando llega la respuesta.
(function () {
  var zona = document.querySelector('.cita');
  if (!zona || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cita = zona.querySelector('blockquote'), autor = zona.querySelector('figcaption'), palabras = [], pendiente = false;
  zona.classList.add('viva');
  function limitar(v) { return Math.max(0, Math.min(1, v)); }
  function mirar() {
    pendiente = false;
    var r = zona.getBoundingClientRect(), h = innerHeight;
    if (!r.width || r.top > h || r.bottom < -h) return;
    // Empieza a prenderse un poco antes de clavarse, y deja un respiro al final.
    var p = limitar((h * 0.18 - r.top) / ((r.height - h) * 0.84 + h * 0.18)), n = palabras.length;
    palabras.forEach(function (el, i) {
      var o = (0.2 + 0.8 * limitar((p * (n + 5) - i) / 5)).toFixed(2);
      if (el._o !== o) { el._o = o; el.style.opacity = o; }
    });
    autor.style.opacity = limitar((p - 0.9) * 10).toFixed(2);
    var e = palabras[Math.min(n - 1, Math.floor(p * n))].getBoundingClientRect(), pasa = limitar((h - r.bottom) / (h * 0.62));
    document.dispatchEvent(new CustomEvent('lectura', { detail: { p: p + pasa * 0.5, x: e.left + e.width / 2, y: e.top + e.height / 2 } }));
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(mirar); } }
  function preparar() { palabras = window.enPalabras(cita); mirar(); }
  preparar();
  document.addEventListener('idioma', preparar);
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
})();

// La lista de trabajos.html: cada <ul class="franjas"> se llena desde proyectos.js, con
// numero, nombre, tipo y año. La foto aparece al pasar el cursor; en tactil, en la fila
// que queda al centro de la pantalla.
(function () {
  var filas = [];
  document.querySelectorAll('.franjas').forEach(function (lista) {
    (window.PROYECTOS || []).forEach(function (p, i) {
      var f = window.fichaCorta(p), li = document.createElement('li'), a = document.createElement('a');
      a.className = 'franja';
      a.href = f.enlace;
      var fondo = document.createElement('span');
      fondo.className = 'franja__foto';
      fondo.setAttribute('aria-hidden', 'true');
      if (f.foto) fondo.style.backgroundImage = 'url("' + f.foto + '")';
      function campo(clase, texto) { var s = document.createElement('span'); s.className = clase; s.textContent = texto; return s; }
      var tipo = campo('franja__tipo', f.tipo);
      filas.push([tipo, p]);
      a.append(fondo, campo('franja__numero', ('0' + (i + 1)).slice(-2)), campo('franja__nombre', f.nombre), tipo, campo('franja__anio', f.anio));
      li.appendChild(a);
      lista.appendChild(li);
    });
  });
  document.addEventListener('idioma', function () {
    filas.forEach(function (r) { r[0].textContent = window.fichaCorta(r[1]).tipo; });
  });
  if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
    var mirar = new IntersectionObserver(function (es) {
      es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {   // las que salen juntas, en cascada
        e.target.style.setProperty('--i', i);
        e.target.classList.add('is-on');
        mirar.unobserve(e.target);
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('.franjas li').forEach(function (f) { mirar.observe(f); });
  }
})();

// El recorrido de "Ni un ladrillo" (a.paseo, en Business y en su ficha). Con mouse y pantalla grande
// se abre en el mismo sitio de la foto; en celular el enlace lleva a su pagina, donde cabe.
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a.paseo');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  if (!matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches || location.protocol === 'file:') return;
  e.preventDefault();
  var caja = document.createElement('div'), marco = document.createElement('iframe');
  caja.className = 'paseo';
  marco.title = document.documentElement.lang === 'en' ? a.dataset.paseoEn : a.dataset.paseo;
  marco.allow = 'fullscreen';
  marco.addEventListener('load', function () { marco.focus({ preventScroll: true }); });
  // En Business el plano de la pagina hace de plano del recorrido (business.js).
  marco.src = a.closest('.lugar') ? a.getAttribute('href').replace('recorrido/', 'recorrido/?plano=afuera') : a.getAttribute('href');
  caja.appendChild(marco);
  a.replaceWith(caja);
  caja.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); // entero, debajo del menu
  if (window.companero) window.companero.revisar();
  document.dispatchEvent(new CustomEvent('paseo', { detail: marco }));
});
