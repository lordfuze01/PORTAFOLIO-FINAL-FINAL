// La escena del hilo (seccion #mente de index.html). Un solo hilo cuenta el
// proceso y Knox va en la punta. Segun el scroll:
//   sale la idea -> primeros acercamientos (vueltas que crecen) ->
//   brainstorming (el enredo, con palabras) -> me distraigo (se va a una
//   esquina y vuelve) -> se conecta (el hilo se tensa y las palabras quedan
//   en fila: la misma linea recta de Business).
(function () {
  var sec = document.getElementById('mente');
  if (!sec || !window.knox) return;
  var esc = sec.querySelector('.mente__escena');
  var trazo = sec.querySelector('.mente__lienzo path');
  var cabeza = sec.querySelector('.mente__cabeza');
  var aire = sec.querySelector('.mente__aire');
  var lista = sec.querySelector('.mente__pasos');
  var pasos = Array.prototype.slice.call(lista.querySelectorAll('li'));
  var nodos = Array.prototype.slice.call(sec.querySelectorAll('.nodo'));
  var caja = document.createElement('div');
  caja.className = 'mente__knox';
  caja.appendChild(window.knox());
  esc.appendChild(caja);

  var viva = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (viva) sec.classList.add('viva');

  // >>> Donde empieza cada paso, en fraccion del recorrido de scroll. El
  // ultimo (se conecta) termina en TENSO y de ahi en adelante descansa.
  var PASOS = [0, 0.13, 0.32, 0.6, 0.76];
  var TENSO = 0.93;

  var W = 0, H = 0, y0 = 0, xs = [], ys = [], cortes = [], arriba = 0, recorrido = 1, tamKnox = 0, margen = 0, recta;

  function suave(a, b, v) { var t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * t * (t * (t * 6 - 15) + 10); }

  function construir() {
    W = esc.clientWidth; H = viva ? esc.clientHeight : aire.offsetHeight / 0.66;
    if (!W) return false; // la home sigue oculta detras del conejo
    var movil = W <= 900, lado = Math.min(W, H), T = Math.PI * 2, i, u, k;
    // Quieta, el dibujo entero cabe en el hueco .mente__aire.
    var techo = viva ? 0 : aire.offsetTop - H * 0.12;
    tamKnox = caja.offsetWidth;
    // El espacio de verdad: Knox pasa por debajo del texto y las palabras por
    // encima de los pasos. Si no cabe, la recta baja y las vueltas se encogen.
    var tope = viva ? cabeza.offsetTop + cabeza.offsetHeight + tamKnox + 10 : -1e4;
    var piso = viva ? lista.offsetTop - 42 : 1e4;
    var sube = lado * 0.132; // lo que suben los primeros acercamientos
    y0 = Math.min(Math.max(techo + H * (movil ? 0.53 : 0.6), tope + sube), piso);
    sube = Math.min(1, Math.max(0.3, (y0 - tope) / sube));
    margen = parseFloat(getComputedStyle(esc).paddingRight);
    xs = []; ys = [];
    function p(x, y) { xs.push(x); ys.push(y); }

    // Sale la idea: recto.
    var x = -10, xA = W * (movil ? 0.08 : 0.1);
    for (i = 0; i < 40; i++) p(x + (xA - x) * i / 40, y0);
    cortes = [24, xs.length];
    // Primeros acercamientos: tres intentos, cada uno mas grande.
    x = xA;
    [0.03, 0.046, 0.066].forEach(function (f) {
      var r = lado * f * sube, avance = W * (movil ? 0.1 : 0.075);
      for (i = 0; i < 70; i++) { u = i / 70; p(x + avance * u + r * Math.sin(T * u), y0 - r * (1 - Math.cos(T * u))); }
      x += avance;
    });
    cortes.push(xs.length);
    // Brainstorming: el enredo. Vueltas redondas alrededor de un centro que
    // se pasea; sale de la recta y vuelve a ella.
    var xB = x, xE = W * (movil ? 0.8 : 0.78), VUELTAS = 15;
    var cx = W * (movil ? 0.5 : 0.57), cy = techo + H * (movil ? 0.47 : 0.45);
    var rx = W * (movil ? 0.24 : 0.12), ry = H * (movil ? 0.07 : 0.13), giro = movil ? W * 0.15 : H * 0.17;
    if (movil) { // en el computador el enredo queda al lado del texto; aqui, debajo
      k = Math.min(1, Math.max(50, (piso - tope) / 2) / (ry + giro));
      ry *= k; giro *= k;
      cy = Math.min(Math.max(cy, tope + ry + giro), piso - ry - giro);
    } else if (viva) { // al lado de verdad: en ventanas angostas se corre y se encoge
      var fin = 0, orilla = esc.getBoundingClientRect().left;
      cabeza.querySelectorAll('h2, p').forEach(function (el) {
        var r = document.createRange();
        r.selectNodeContents(el);
        fin = Math.max(fin, r.getBoundingClientRect().right - orilla);
      });
      fin += tamKnox * 0.62 + 12;
      cx = Math.max(cx, Math.min(W * 0.63, fin + rx + giro));
      k = Math.min(1, Math.max(0.5, (cx - fin) / (rx + giro)));
      rx *= k; giro *= k;
    }
    for (i = 0; i < 1300; i++) {
      u = i / 1300;
      k = suave(0, 0.09, u) * (1 - suave(0.91, 1, u));
      var r = giro * (0.72 + 0.28 * Math.sin(T * 3.3 * u + 1)), g = T * VUELTAS * u;
      p((xB + (xE - xB) * u) * (1 - k) + k * (cx + rx * Math.sin(T * 1.7 * u - 1.4) + r * Math.sin(g)),
        y0 * (1 - k) + k * (cy + ry * Math.sin(T * 2.6 * u + 0.6) - r * Math.cos(g)));
    }
    cortes.push(xs.length);
    // Me distraigo: algo brilla en la esquina.
    var dx = W * (movil ? 0.8 : 0.9), dy = techo + H * (movil ? 0.38 : 0.34), dr = lado * (movil ? 0.07 : 0.055);
    if (movil) dy = Math.max(dy, tope + dr);
    for (i = 0; i <= 300; i++) {
      u = i / 300;
      k = suave(0, 0.45, u) * (1 - suave(0.55, 1, u));
      p((xE + (W + 10 - xE) * u) * (1 - k) + k * (dx + dr * Math.sin(T * 4 * u)), y0 * (1 - k) + k * (dy - dr * Math.cos(T * 4 * u)));
    }
    cortes.push(xs.length - 1);

    // Las palabras van repartidas por el enredo.
    var visibles = nodos.filter(function (n) { return getComputedStyle(n).display !== 'none'; });
    // Cada una en su tramo del hilo, en el punto que mas lejos quede de las
    // anteriores. Rotulos arriba y abajo por turnos; en celular, ninguna
    // debajo de donde Knox se queda distraido.
    var puestas = [], tramo = (cortes[3] - cortes[2]) * 0.86 / (visibles.length - 1);
    visibles.forEach(function (n, j) {
      var ideal = cortes[2] + (cortes[3] - cortes[2]) * 0.07 + tramo * j, lado = j % 2 ? 22 : -22, mejor = -Infinity;
      var alcance = j && j < visibles.length - 1 ? tramo * 0.4 : tramo * 0.2;
      for (var c = -alcance; c <= alcance; c += 3) {
        var q = Math.round(ideal + c), libre = 1.4;
        puestas.forEach(function (o) {
          var dx = Math.abs(xs[q] - xs[o.k]), dy = Math.abs(ys[q] - ys[o.k]);
          libre = Math.min(libre, Math.max(dx / 92, Math.abs(ys[q] + lado - ys[o.k] - o.lado) / 34), Math.max(dx / 50, dy / 36));
        });
        if (movil) libre = Math.min(libre, (W - margen - tamKnox * 1.45 - xs[q]) / 20, (xs[q] - margen - 24) / 10);
        libre -= Math.abs(c) / tramo * 0.2;
        if (libre > mejor) { mejor = libre; n._k = q; }
      }
      puestas.push({ k: n._k, lado: lado });
    });
    // Ya tenso, las palabras quedan a distancias iguales, desde el margen
    // hasta donde se sienta Knox. ks: puntos del hilo; en: su x en la recta.
    var desde = margen + 30, hasta = W - margen - tamKnox * (movil ? 1.45 : 1.6);
    var ks = [0], en = [-10];
    visibles.forEach(function (n, j) { ks.push(n._k); en.push(desde + (hasta - desde) * j / (visibles.length - 1)); });
    ks.push(xs.length - 1); en.push(W + 10);
    recta = function (q) {
      var t = 1;
      while (t < ks.length - 1 && q > ks[t]) t++;
      return en[t - 1] + (en[t] - en[t - 1]) * (q - ks[t - 1]) / (ks[t] - ks[t - 1]);
    };

    arriba = sec.getBoundingClientRect().top + scrollY;
    recorrido = Math.max(1, sec.offsetHeight - H);
    return true;
  }

  // Cuando el acompanante (sitio.js) cae en la punta, el hilo se hunde con el.
  var hundido = 0, hueco = 1, caraAhora = '';
  window.hiloVivo = { hundir: function (d) { hundido = d; if (viva) dibujar(actual); } };

  function dibujar(pr) {
    if (!W) return;
    // Hasta que punto del hilo va Knox.
    var n = cortes[4], i, paso = 0;
    for (i = 0; i < 4; i++) {
      if (pr < PASOS[i + 1]) { n = cortes[i] + (cortes[i + 1] - cortes[i]) * (pr - PASOS[i]) / (PASOS[i + 1] - PASOS[i]); break; }
    }
    PASOS.forEach(function (d, j) { if (pr >= d) paso = j; });
    var e = suave(PASOS[4], TENSO, pr);
    function X(k) { return xs[k] + (recta(k) - xs[k]) * e; }
    function Y(k) { return ys[k] + (y0 - ys[k]) * e; }

    var ult = Math.floor(n), px = Math.min(X(ult), W - margen - tamKnox / 2), py = Y(ult);
    hueco = 2 * Math.pow(tamKnox * 0.8, 2);
    function Z(k) { // la altura del hilo con el peso de Knox encima
      var b = Y(k);
      return hundido ? b + hundido * Math.exp(-(Math.pow(X(k) - px, 2) + Math.pow(b - py, 2)) / hueco) : b;
    }
    var d = 'M' + X(0).toFixed(1) + ' ' + Z(0).toFixed(1);
    if (e === 1 && !hundido) d += 'H' + (W + 10);
    else for (i = 1; i <= ult; i++) d += 'L' + X(i).toFixed(1) + ' ' + Z(i).toFixed(1);
    trazo.setAttribute('d', d);

    caja.style.transform = 'translate(' + Math.max(margen, px - tamKnox / 2).toFixed(1) + 'px,' + (py - caja.offsetHeight).toFixed(1) + 'px)';
    var antes = Math.max(0, ult - 6), mx = X(ult) - X(antes), my = Y(ult) - Y(antes), m = Math.hypot(mx, my) || 1;
    caja.style.setProperty('--mx', (e === 1 ? 0 : mx / m * 12).toFixed(1) + 'px');
    caja.style.setProperty('--my', (e === 1 ? 0 : my / m * 12).toFixed(1) + 'px');

    nodos.forEach(function (nodo) {
      if (nodo._k === undefined) return;
      nodo.classList.toggle('is-on', ult >= nodo._k);
      nodo.style.transform = 'translate(' + X(nodo._k).toFixed(1) + 'px,' + Y(nodo._k).toFixed(1) + 'px)';
    });
    sec.classList.toggle('tenso', e > 0.9);
    pasos.forEach(function (li, j) { li.classList.toggle('is-on', j === paso); });
    // La cara va con el paso: algo le llama la atencion, y al final todo conecta.
    var cara = e > 0.9 ? 'feliz' : paso === 3 ? 'curioso' : '';
    if (cara !== caraAhora) {
      caraAhora = cara;
      if (window.companero && pr > 0) window.companero.gesto(cara, cara === 'feliz' ? 1800 : 0);
    }
  }

  // El dibujo persigue al scroll con un poco de inercia.
  var actual = 0, corre = false;
  function meta() { return Math.min(1, Math.max(0, (scrollY - arriba) / recorrido)); }
  function cuadro() {
    var dif = meta() - actual;
    if (Math.abs(dif) < 0.0004) { actual += dif; corre = false; }
    else { actual += dif * 0.14; requestAnimationFrame(cuadro); }
    dibujar(actual);
  }
  function mover() { if (viva && !corre && W) { corre = true; requestAnimationFrame(cuadro); } }
  function rehacer() {
    if (!construir()) return;
    if (viva) { actual = meta(); dibujar(actual); } else dibujar(PASOS[4]); // el enredo completo
  }

  if (viva) addEventListener('scroll', mover, { passive: true });
  new ResizeObserver(rehacer).observe(esc);
  // Si algo de mas arriba cambia de alto, la seccion se corre.
  new ResizeObserver(function () { if (W) { arriba = sec.getBoundingClientRect().top + scrollY; mover(); } }).observe(document.body);
  rehacer();
})();
