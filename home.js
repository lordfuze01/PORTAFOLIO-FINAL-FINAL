// ====== LA HOME, DESPUES DE LA PORTADA ======
// 1. La cabeza: el hilo que se enreda y termina dibujando a Knox (#mente)
// 2. Los proyectos: uno al centro, los vecinos chiquitos arriba y abajo (#obra)
// 3. La cita de Dune, que se prende a medida que la lees (#dogma)
// Estilos en sitio.css. Con movimiento reducido todo queda quieto y en orden.
(function () {
  'use strict';
  var K = window.Knox;
  if (!K || !document.getElementById('home')) return;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var limitar = K.limitar, suave = K.suave;
  function tramo(v, a, b) { return limitar((v - a) / (b - a), 0, 1); }
  // Cuanto se ha recorrido de una seccion con escena clavada (0 a 1).
  function recorrido(el) {
    var r = el.getBoundingClientRect(), total = r.height - innerHeight;
    return total <= 0 ? 0 : limitar(-r.top / total, 0, 1);
  }
  // Un valor que persigue al scroll sin saltos. pintar(v) solo corre mientras cambia.
  function seguir(el, meta, pintar) {
    var v = null, corre = false, antes = 0;
    function cuadro(ahora) {
      var dt = Math.min(0.05, antes ? (ahora - antes) / 1000 : 0.016), m = meta();
      antes = ahora;
      v += (m - v) * (1 - Math.exp(-dt * 12));
      if (Math.abs(m - v) < 0.0004) v = m;
      pintar(v, dt);
      if (v !== m) requestAnimationFrame(cuadro); else { corre = false; antes = 0; }
    }
    function mirar() {
      var r = el.getBoundingClientRect();
      if (!r.width) return;
      if (v === null || r.bottom < -innerHeight || r.top > innerHeight * 2) { v = meta(); pintar(v, 0.016); return; }
      if (!corre) { corre = true; requestAnimationFrame(cuadro); }
    }
    addEventListener('scroll', mirar, { passive: true });
    return { mirar: mirar, ya: function () { v = meta(); pintar(v, 0.016); } };
  }

  // ==================== 1. LA CABEZA ====================
  (function () {
    var mente = document.getElementById('mente');
    if (!mente) return;
    var escena = mente.querySelector('.mente__escena'), trazo = mente.querySelector('.mente__lienzo path');
    var uno = mente.querySelector('.mente__uno'), dos = mente.querySelector('.mente__dos'), palabras = [];
    // >>> LOS TIEMPOS (0 a 1 del recorrido): cuando se enreda y cuando se arma el dibujo.
    var ENREDA = [0, 0.46], ARMA = [0.5, 0.84];
    var N = 760, COLA = 50, A = [], B = [], W = 0, H = 0, kw = 0, hundido = 0, t = 0, cara = '';
    var caja = document.createElement('div');
    caja.className = 'mente__knox';
    caja.setAttribute('aria-hidden', 'true');
    caja.appendChild(K.crear());
    escena.appendChild(caja);

    // Curva suave por unos puntos, y n puntos repartidos parejo sobre ella.
    function curva(P) {
      var s = [];
      for (var i = 0; i < P.length - 1; i++) {
        var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
        for (var q = 0; q < 1; q += 0.1) {
          var q2 = q * q, q3 = q2 * q;
          s.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * q + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * q3); }));
        }
      }
      s.push(P[P.length - 1]);
      return s;
    }
    function parejo(s, n) {
      var L = [0], i, k = 0, r = [];
      for (i = 1; i < s.length; i++) L.push(L[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
      for (i = 0; i < n; i++) {
        var d = L[L.length - 1] * i / (n - 1);
        while (k < L.length - 2 && L[k + 1] < d) k++;
        var q = limitar((d - L[k]) / (L[k + 1] - L[k] || 1), 0, 1);
        r.push([s[k][0] + (s[k + 1][0] - s[k][0]) * q, s[k][1] + (s[k + 1][1] - s[k][1]) * q]);
      }
      return r;
    }
    // Knox de una sola linea, en las medidas del logo (knox.js).
    function retrato(x, y) {
      var s = [], i;
      function arco(cx, cy, r, a, b) { var n = Math.max(6, Math.ceil(Math.abs(b - a) / 8)); for (var j = 0; j <= n; j++) { var g = (a + (b - a) * j / n) * Math.PI / 180; s.push([cx + r * Math.cos(g), cy + r * Math.sin(g)]); } }
      function recta(x1, y1, x2, y2) { for (var j = 0; j <= 8; j++) s.push([x1 + (x2 - x1) * j / 8, y1 + (y2 - y1) * j / 8]); }
      recta(205, 565, 214, 565); arco(209, 536, 29, 90, 0);                // llega por el piso y sube
      recta(237.8, 520, 237.8, 150); arco(292.6, 140, 54.8, 180, 360);     // oreja
      recta(347.4, 150, 347.4, 292);
      arco(399.5, 460, 176, -107, -73);                                    // la coronilla
      recta(451.5, 292, 451.5, 150); arco(506.3, 140, 54.8, 180, 360);     // la otra oreja
      recta(561.1, 150, 561.1, 533); arco(529, 533, 32, 0, 90);
      recta(520, 565, 285, 565); arco(280, 536, 29, 90, 178);              // el piso, de vuelta
      for (i = 0; i <= 10; i++) { var q = i / 10; s.push([251 + 32 * q * q, 532 - 59 * q]); }
      arco(311.9, 473, 28.6, 180, 540);                                    // un ojo
      recta(284, 474, 284, 474);
      arco(311.9, 473, 28.6, 180, 360);
      for (i = 1; i < 10; i++) s.push([340.5 + 123.2 * i / 10, 473 + 15 * Math.sin(Math.PI * i / 10)]);
      arco(492.3, 473, 28.6, 180, 540);                                    // el otro
      arco(492.3, 473, 28.6, 180, 360);
      recta(526, 473, 600, 473);
      return s.map(function (p) { return [x(p[0]), y(p[1])]; });
    }
    function armar() {
      W = escena.clientWidth; H = escena.clientHeight; kw = caja.offsetWidth;
      if (!W) return false;
      var ancho = W >= 900 && W / H > 1.05, piso = H * (ancho ? 0.85 : 0.88);
      var alto = ancho ? Math.min(H * 0.64, W * 0.42) : Math.min(H * 0.44, W * 0.8), u = alto / 480, cx = W * (ancho ? 0.72 : 0.44);
      function x(v) { return cx + (v - 399.5) * u; }
      function y(v) { return piso + (v - 565) * u; }
      var donde = Math.min(W - kw * 0.62, x(561) + kw * 0.95);
      var b = [[-30, piso], [x(120), piso]].concat(retrato(x, y));
      b.push([donde, y(473)]);
      B = parejo(b, N);
      for (var i = 1; i <= COLA; i++) B.push([donde + (W + 40 - donde) * i / COLA, y(473)]);
      // El enredo: vueltas que cambian de tamaño y de centro.
      var R = alto * (ancho ? 0.5 : 0.46), cy = piso - alto * 0.5, P = [[-30, piso]];
      if (ancho) P.push([W * 0.1, piso], [cx - R * 1.7, piso + 2], [cx - R * 1.05, piso - R * 0.1]);
      else P.push([W * 0.1, piso], [W * 0.18, piso - R * 0.02]);
      for (i = 0; i <= 150; i++) {
        var q = i / 150, g = 0.5 * Math.PI - 2 * Math.PI * (9.5 * q + 0.12 * Math.sin(17 * q)), r = R * (0.34 + 0.64 * Math.abs(Math.sin(7.1 * q + 1.25)));
        P.push([cx + R * 0.22 * Math.sin(8.3 * q) + r * 1.12 * Math.cos(g), cy + R * 0.2 * Math.cos(6.1 * q + 0.8) + r * 0.94 * Math.sin(g)]);
      }
      A = parejo(curva(P), N);
      for (i = 0; i < COLA; i++) A.push(A[N - 1]);
      return true;
    }

    // Mientras se arma, el hilo no hace esquinas: cada punto es el promedio de sus vecinos.
    function alisar(pts, r) {
      if (r < 1) return pts;
      var sx = [0], sy = [0], n = pts.length, i;
      for (i = 0; i < n; i++) { sx.push(sx[i] + pts[i][0]); sy.push(sy[i] + pts[i][1]); }
      return pts.map(function (p, i) { var m = Math.min(r, i, n - 1 - i), c = 2 * m + 1; return [(sx[i + m + 1] - sx[i - m]) / c, (sy[i + m + 1] - sy[i - m]) / c]; });
    }

    function pintar(v) {
      t = v;
      if (!A.length && !armar()) return;
      // Antes de clavarse, Knox ya va sentado en la parte recta.
      var va = tramo(t, ENREDA[0], ENREDA[1]), arma = tramo(t, ARMA[0], ARMA[1]), recta = (W * 0.1 + 30) / largo();
      var hasta = Math.max(2, Math.round((recta + (1 - recta) * (0.35 * va + 0.65 * va * va)) * (N - 1))), n = arma > 0 ? N + COLA : hasta + 1, d = '', i, q, x, y;
      var pts = [];
      for (i = 0; i < n; i++) {
        if (arma > 0) { q = suave(limitar(arma * 1.55 - 0.55 * Math.min(1, i / N), 0, 1)); x = A[i][0] + (B[i][0] - A[i][0]) * q; y = A[i][1] + (B[i][1] - A[i][1]) * q; }
        else { x = A[i][0]; y = A[i][1]; }
        pts.push([x, y]);
      }
      if (arma > 0 && arma < 1) pts = alisar(pts, Math.round(16 * Math.sin(Math.PI * arma)));
      var k = Math.min(n - 1, N - 1), kx = pts[k][0], ky = pts[k][1];
      if (hundido) for (i = 0; i < n; i++) pts[i][1] += hundido * Math.exp(-Math.pow((pts[i][0] - kx) / (kw * 1.1), 2)) * (Math.abs(i - k) < 90 ? 1 : 0);
      for (i = 0; i < n; i++) d += (i ? 'L' : 'M') + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
      trazo.setAttribute('d', d);
      // Va montado como en una montaña rusa: los pies siempre en el hilo.
      var j = Math.max(0, k - 7), giro = Math.atan2(ky - pts[j][1], kx - pts[j][0]) * 180 / Math.PI;
      giro *= 1 - suave(limitar(arma * 1.6, 0, 1));
      if (va <= 0) giro = 0;
      caja.style.transform = 'translate(' + (kx - kw / 2).toFixed(1) + 'px,' + (ky - kw * 0.9877 + hundido).toFixed(1) + 'px) rotate(' + giro.toFixed(1) + 'deg)';

      var sale = tramo(t, 0.47, 0.53);
      uno.style.opacity = (1 - sale).toFixed(3);
      uno.style.transform = 'translateY(' + (-sale * 2.4).toFixed(2) + 'rem)';
      var prende = tramo(t, 0.53, 0.82), total = palabras.length;
      palabras.forEach(function (el, m) {
        var o = suave(limitar((prende * (total + 4) - m) / 4, 0, 1)).toFixed(2);
        if (el._o !== o) { el._o = o; el.style.opacity = o; el.style.transform = o < 1 ? 'translateY(' + ((1 - o) * 0.25).toFixed(3) + 'em)' : ''; }
      });

      var como = va < 0.12 ? '' : va < 0.5 ? 'platos' : arma < 0.12 ? 'mareado' : arma < 0.9 ? 'sorpresa' : 'feliz';
      if (como !== cara) { cara = como; if (window.companero && visible()) window.companero.gesto(como, como === 'feliz' ? 1800 : 0); }
    }
    var total = 0;
    function largo() { if (!total) for (var i = 1; i < N; i++) total += Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]); return total; }
    function visible() { var r = mente.getBoundingClientRect(); return r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.6; }

    function preparar() { palabras = quieto ? [] : window.enPalabras(dos); }
    var va = seguir(mente, function () { return quieto ? 1 : recorrido(mente); }, pintar);
    function rehacer() { total = 0; if (armar()) va.ya(); }
    window.hiloVivo = { hundir: function (d) { if (d === hundido) return; hundido = d; if (A.length) pintar(t); } };
    if (!quieto) mente.classList.add('viva');
    preparar();
    new ResizeObserver(rehacer).observe(escena);
    document.addEventListener('idioma', function () { preparar(); va.ya(); });
  })();

  // ==================== 2. LOS PROYECTOS ====================
  (function () {
    var obra = document.getElementById('obra'), lista = document.getElementById('dial');
    if (!obra || !lista || !window.PROYECTOS) return;
    // Aqui van los primeros cuatro, para que el recorrido no crezca con cada proyecto nuevo.
    // Si hay mas, sale el enlace a la lista completa.
    var todos = window.PROYECTOS.length, TOPE = 4, enlace = document.getElementById('dialTodos');
    function contar() { enlace.textContent = (document.documentElement.lang === 'es' ? 'Ver los ' : 'See all ') + todos; }
    if (enlace && todos > TOPE) { enlace.hidden = false; contar(); document.addEventListener('idioma', contar); }
    var items = window.PROYECTOS.slice(0, TOPE).map(function (p, i) {
      var f = window.fichaCorta(p), li = document.createElement('li'), a = document.createElement('a'), foto = document.createElement('span'), img = new Image();
      a.className = 'dial__item';
      a.href = f.enlace;
      function fila(clase) {
        var s = document.createElement('span');
        s.className = 'dial__fila' + clase;
        [['numero', ('0' + (i + 1)).slice(-2)], ['nombre', f.nombre], ['tipo', f.tipo], ['anio', f.anio]].forEach(function (c) {
          var e = document.createElement('span');
          e.className = 'dial__' + c[0];
          e.textContent = c[1];
          s.appendChild(e);
        });
        return s;
      }
      foto.className = 'dial__foto';
      img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
      img.src = f.foto;
      if (p.encuadre) img.style.objectPosition = p.encuadre;
      foto.appendChild(img);
      // La fila va dos veces: en tinta debajo de la foto y en arena encima de ella,
      // recortada a su borde. Donde cruza, se invierte.
      var encima = document.createElement('span');
      encima.className = 'dial__encima';
      encima.setAttribute('aria-hidden', 'true');
      encima.appendChild(fila(''));
      if (p.sombra !== undefined) foto.style.setProperty('--sombra', p.sombra); // que tan oscura va detras del texto
      a.append(fila(''), foto, encima);
      li.appendChild(a);
      lista.appendChild(li);
      return { li: li, a: a, img: img, p: p };
    });
    document.addEventListener('idioma', function () {
      items.forEach(function (it) { it.li.querySelectorAll('.dial__tipo').forEach(function (e) { e.textContent = window.fichaCorta(it.p).tipo; }); });
    });
    if (quieto) return;

    obra.classList.add('viva');
    var escena = obra.querySelector('.dial'), regla = obra.querySelector('.dial__regla'), n = items.length, H = 0, centro = 0, lejos = 0, paso = 0, angosto = false, ultimo = -1;
    obra.style.setProperty('--paradas', n);
    function medir() {
      H = escena.clientHeight;
      var alto = items[0].a.querySelector('.dial__foto').offsetHeight;
      centro = parseFloat(getComputedStyle(escena).getPropertyValue('--centro')) / 100 * H;
      lejos = Math.min(centro - 56 - alto * 0.1 - 14, H * 0.44);
      angosto = matchMedia('(max-width: 899px), (max-aspect-ratio: 21/20)').matches;
      // Las rayas de la regla: una larga por proyecto y nueve cortas entre uno y otro.
      paso = lejos;
      regla.style.backgroundSize = '100% ' + paso + 'px, 50% ' + paso / 10 + 'px';
    }
    // Se queda quieto un rato en cada proyecto y pasa rapido al otro.
    function parada(u) { var e = Math.floor(u), q = u - e; return e + suave(tramo(q, 0.24, 0.8)); }
    function meta() { return Math.min(n - 1, recorrido(obra) * (n - 1 + 0.35)); }
    function pintar(v) {
      if (!H) medir();
      var pos = limitar(parada(v), 0, n - 1), cerca = Math.round(pos);
      items.forEach(function (it, i) {
        var d = i - pos, q = Math.abs(d), s = 0.2 + 0.8 * Math.pow(Math.max(0, 1 - q), 1.7);
        if (q > 1) s = Math.max(0.02, 0.2 * (1 - (q - 1) * 0.6));
        var y = (d < 0 ? -1 : 1) * (q <= 1 ? lejos * (1 - Math.pow(1 - q, 1.6)) : lejos + (q - 1) * H * 0.3);
        it.li.style.transform = 'translateY(' + y.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
        // En el celular, el de arriba se apaga antes: ahi va el titulo.
        it.li.style.opacity = angosto && d < 0 ? limitar(1.7 - q * 2.6, 0, 1) : q <= 0.5 ? 1 : q >= 1.5 ? 0 : q <= 1 ? 1 - (q - 0.5) * 0.7 : 0.65 * (1 - (q - 1) * 2);
        it.li.style.zIndex = 10 - Math.round(q * 4);
        it.img.style.transform = 'translateY(' + (d * -9).toFixed(2) + '%) scale(1.2)';
      });
      var baja = (centro - pos * paso).toFixed(1) + 'px';
      regla.style.backgroundPositionY = baja + ', ' + baja;
      if (cerca !== ultimo) {
        ultimo = cerca;
        items.forEach(function (it, i) { it.li.classList.toggle('is-on', i === cerca); });
        if (window.companero) window.companero.revisar();
      }
    }
    var va = seguir(obra, meta, pintar);
    new ResizeObserver(function () { medir(); va.ya(); }).observe(escena);
    // Con el teclado, el foco trae el proyecto al centro. Tocar un vecino, tambien.
    function traer(i) {
      var r = obra.getBoundingClientRect(), total = r.height - innerHeight;
      scrollTo({ top: scrollY + r.top + total * (i / (n - 1 + 0.35)) + 2, behavior: 'smooth' });
    }
    items.forEach(function (it, i) {
      it.a.addEventListener('focus', function () { if (it.a.matches(':focus-visible') && i !== ultimo) traer(i); });
      it.a.addEventListener('click', function (e) { if (i !== ultimo && !e.metaKey && !e.ctrlKey && e.detail) { e.preventDefault(); e.stopPropagation(); traer(i); } });
    });
  })();
})();
