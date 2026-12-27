// Landing de negocios: la linea, las demos y los proyectos.
(function () {
  // ---- La linea ----
  // pos: 0 = arriba (se ve todo lo de atras), 1 = abajo (todo lo de adelante).
  // Al soltarla se acomoda en uno de tres puntos, para que nunca quede un
  // texto partido.
  var linea = document.getElementById('linea');
  var tirador = document.getElementById('tirador');
  linea.querySelectorAll('.capa').forEach(function (c) { c.appendChild(window.knox()); });

  var DICE = {
    es: { atras: 'Se ve todo lo de atrás', medio: 'Mitad y mitad', frente: 'Se ve todo lo de adelante' },
    en: { atras: 'Showing everything behind', medio: 'Half and half', frente: 'Showing everything up front' }
  };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var atras = linea.querySelector('.capa--atras');
  var pos = 0.5;   // a donde va la linea
  function mover(p) {
    pos = Math.min(1, Math.max(0, p));
    var estado = pos < 0.25 ? 'atras' : pos > 0.75 ? 'frente' : 'medio';
    linea.dataset.estado = estado;
    tirador.setAttribute('aria-valuenow', Math.round((1 - pos) * 100)); // cuanto se ve de atras
    tirador.setAttribute('aria-valuetext', DICE[document.documentElement.lang === 'en' ? 'en' : 'es'][estado]);
    arrancar();
  }

  // La linea es un hilo: Knox va en una punta (vis) y la otra lo sigue tarde y
  // rebota (cola). Mientras se mueve se recorta con una curva; quieta, vuelve al
  // corte recto del CSS.
  // >>> Para que rebote mas, baja FRENO; para que siga mas rapido, sube TIRON.
  var TIRON = 110, FRENO = 8.5;
  var vis = 0.5, vVis = 0, cola = 0.5, vCola = 0, corre = false, antes = 0;
  function pintar() {
    linea.style.setProperty('--pos', vis);
    if (Math.abs(cola - vis) < 0.0006) { atras.style.clipPath = ''; return; }
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    var W = linea.offsetWidth, H = linea.offsetHeight, y = function (p) { return (3.5 * rem + (H - 4.75 * rem) * p).toFixed(1); };
    var x = W - (W - tirador.offsetLeft) - 12; // la curva termina antes de Knox: el siempre va sobre recto
    atras.style.clipPath = 'path("M0 ' + y(cola) + 'C' + (x * 0.4).toFixed(1) + ' ' + y(cola) + ' ' + (x * 0.62).toFixed(1) + ' ' + y(vis) + ' ' + x + ' ' + y(vis) + 'H' + W + 'V' + H + 'H0Z")';
  }
  function cuadro(t) {
    var dt = Math.min(0.032, (t - antes) / 1000 || 0.016), n = 4, h = dt / n;
    antes = t;
    for (var i = 0; i < n; i++) {
      if (agarre && agarre.movio) { vis = pos; vVis = 0; }
      else {
        vVis += ((pos - vis) * 150 - vVis * 21) * h; vis += vVis * h;
        if (vis < 0 || vis > 1) { vis = vis < 0 ? 0 : 1; vVis = 0; }
      }
      vCola += ((vis - cola) * TIRON - vCola * FRENO) * h; cola += vCola * h;
    }
    if (Math.abs(pos - vis) + Math.abs(vis - cola) < 0.0005 && Math.abs(vVis) + Math.abs(vCola) < 0.004) {
      vis = cola = pos; vVis = vCola = 0; corre = false;
    } else requestAnimationFrame(cuadro);
    pintar();
  }
  function arrancar() {
    if (quieto) { vis = cola = pos; pintar(); return; }
    if (!corre) { corre = true; antes = 0; requestAnimationFrame(cuadro); }
  }

  // Knox llega saltando (sitio.js): necesita saber por donde va la linea y le
  // pasa el golpe cuando cae en ella (fuerza: 0 a 1).
  window.lineaViva = {
    y: function () {
      var rem = parseFloat(getComputedStyle(document.documentElement).fontSize), r = linea.getBoundingClientRect();
      return r.top + 3.5 * rem + (r.height - 4.75 * rem) * vis;
    },
    fin: function () { return linea.getBoundingClientRect().bottom; },
    golpe: function (fuerza) {
      if (quieto) return;
      vVis += 1.1 * fuerza;
      vCola -= 0.9 * fuerza;
      arrancar();
    }
  };

  function gesto(cual, ms) { if (window.companero) window.companero.gesto(cual, ms); }
  var agarre = null;
  function agarrar(e) {
    if (e.button) return;
    if (window.companero) window.companero.aqui();
    agarre = { y: e.clientY, pos: pos, ultimoY: e.clientY, t: e.timeStamp, v: 0, movio: false, knox: e.currentTarget === tirador };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function arrastrar(e) {
    if (!agarre) return;
    var recorrido = linea.offsetHeight - 76; // lo que descuenta --y en el CSS (4.75rem)
    if (!agarre.movio && Math.abs(e.clientY - agarre.y) < 4) return;
    if (!agarre.movio) gesto('sorpresa');
    agarre.movio = true;
    linea.classList.add('arrastra');
    var dt = e.timeStamp - agarre.t;
    if (dt > 0) agarre.v = (e.clientY - agarre.ultimoY) / dt / recorrido;
    agarre.ultimoY = e.clientY;
    agarre.t = e.timeStamp;
    mover(agarre.pos + (e.clientY - agarre.y) / recorrido);
  }
  function soltar(e) {
    if (!agarre) return;
    var a = agarre;
    agarre = null;
    linea.classList.remove('arrastra');
    if (a.movio) {
      var impulso = e.timeStamp - a.t < 80 ? a.v * 180 : 0;
      mover(Math.round((pos + impulso) * 2) / 2);
      gesto('feliz', 1300);
    } else if (a.knox && e.type === 'pointerup') {
      mover(pos === 0.5 ? 0 : pos === 0 ? 1 : 0.5); // un toque: arriba, abajo, mitad
    } else if (e.type === 'pointerup' && !quieto) {
      vCola = 1.6; // tocar la linea lejos de Knox la hace vibrar
      arrancar();
    }
  }
  [tirador, linea.querySelector('.linea__borde')].forEach(function (el) {
    el.addEventListener('pointerdown', agarrar);
    el.addEventListener('pointermove', arrastrar);
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
  });
  tirador.addEventListener('keydown', function (e) {
    var k = e.key;
    var a = k === 'ArrowUp' || k === 'ArrowRight' ? pos - 0.5 : k === 'ArrowDown' || k === 'ArrowLeft' ? pos + 0.5
      : k === 'Home' ? 1 : k === 'End' ? 0 : null;
    if (a === null) return;
    e.preventDefault();
    mover(a);
  });
  // Si el foco llega a un enlace que la capa de adelante esta tapando, se destapa.
  linea.querySelector('.tesis').addEventListener('focusin', function () { if (pos > 0.5) mover(0.5); });

  if (!quieto) {
    // Knox sigue el puntero con los ojos.
    addEventListener('pointermove', function (e) {
      if (scrollY > linea.offsetHeight) return;
      var r = tirador.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.8);
      var d = Math.hypot(dx, dy) || 1, alcance = Math.min(16, d / 12);
      linea.style.setProperty('--mx', (dx / d * alcance).toFixed(1) + 'px');
      linea.style.setProperty('--my', (dy / d * alcance).toFixed(1) + 'px');
    }, { passive: true });
  }

  // ---- El hilo de "como trabajo" se cose al llegar ----
  var hilo = document.getElementById('hilo');
  if ('IntersectionObserver' in window && !quieto) {
    hilo.classList.add('espera');
    new IntersectionObserver(function (entradas, obs) {
      if (!entradas[0].isIntersecting) return;
      hilo.classList.remove('espera');
      obs.disconnect();
    }, { threshold: 0.3 }).observe(hilo);
  }

  // ---- Demos: se animan cuando entran en pantalla y al elegirlas ----
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var escena = document.querySelector('.escena');
  var vista = false;

  function panelDe(t) { return document.getElementById(t.getAttribute('aria-controls')); }
  function jugar(panel) {
    panel.classList.remove('juega');
    void panel.offsetWidth; // reinicia las animaciones
    panel.classList.add('juega');
  }
  function elegir(tab) {
    tabs.forEach(function (t) {
      var si = t === tab;
      t.setAttribute('aria-selected', String(si));
      t.tabIndex = si ? 0 : -1;
      panelDe(t).hidden = !si;
    });
    jugar(panelDe(tab));
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () {
      elegir(t);
      // En celular la escena va debajo de la lista: se acerca al elegir.
      if (innerWidth <= 900) escena.scrollIntoView({ block: 'nearest' });
    });
    t.addEventListener('keydown', function (e) {
      var paso = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!paso) return;
      e.preventDefault();
      var otro = tabs[(i + paso + tabs.length) % tabs.length];
      otro.focus();
      elegir(otro);
    });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      if (!vista && entradas[0].isIntersecting) {
        vista = true;
        jugar(escena.querySelector('.escena__panel:not([hidden])'));
      }
    }, { threshold: 0.35 }).observe(escena);
  }

  // ---- La corazonada: Knox con marca y sin marca ----
  var lamina = document.getElementById('lamina');
  document.getElementById('quitarMarca').addEventListener('click', function () { gesto(lamina.classList.toggle('sin-marca') ? 'preocupado' : 'feliz', 2200); });

  // ---- Proyectos, desde proyectos.js ----
  var lista = document.getElementById('proyectosNegocio');
  (window.PROYECTOS || []).forEach(function (p) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = 'trabajos-' + p.categoria + '.html#' + p.id;
    a.textContent = p.nombre;
    li.appendChild(a);
    lista.appendChild(li);
  });

  // ---- Idioma (sitio.js): lo que no es texto de un elemento ----
  var wa = document.getElementById('whatsapp');
  var fijos = { es: { linea: tirador.getAttribute('aria-label'), wa: wa.href }, en: { linea: tirador.dataset.labelEn, wa: wa.dataset.hrefEn } };
  function alIdioma() {
    var l = document.documentElement.lang === 'en' ? 'en' : 'es';
    tirador.setAttribute('aria-label', fijos[l].linea);
    wa.href = fijos[l].wa;
    mover(pos);
  }
  document.addEventListener('idioma', alIdioma);
  alIdioma();
})();
