// ====== KNOX, EL DIBUJO ======
// El conejo del logo (sale de conejo.json), una sola vez para todo el sitio. El
// cuerpo, los ojos y los bigotes son los del logo; las orejas, quietas, tambien,
// pero son resortes: se doblan, se estiran y se quedan atras cuando se mueve.
// Quien lo mueve por la pagina es acompanante.js; el gigante de la portada,
// portada.js. Los estilos (y las caras) estan en sitio.css.
window.Knox = (function () {
  'use strict';
  var RAD = Math.PI / 180, R = 54.8, LARGO = 194.1, BASE = 334;
  var CX = { i: 292.6, d: 506.3 };
  var CUERPO = 'M237.8 538V332C237.8 312 262 297 300 297C320 297 336 298.6 347.4 295.7C353.4 293.9 359.5 292.4 365.7 291.2C377.3 288.9 389.3 287.8 401.6 287.8C418.8 287.8 435.6 290.1 451.4 294.4C463 298 480 297 499 297C537 297 561.1 312 561.1 332V538C561.1 551.5 550.1 562.5 536.6 562.5H262.3C248.8 562.5 237.8 551.5 237.8 538Z';
  var BIGOTES = [
    'M629.5 566.3C626.6 566.3 623.8 565.2 621.6 563L576.1 517.6C571.8 513.2 571.8 506.2 576.1 501.9C580.5 497.6 587.5 497.6 591.8 501.9L637.3 547.4C641.6 551.7 641.6 558.7 637.3 563C635.1 565.2 632.3 566.3 629.5 566.3Z',
    'M584 481.4C581.1 481.4 578.3 480.3 576.1 478.1C571.8 473.8 571.8 466.8 576.1 462.5L621.6 417C626 412.7 633 412.7 637.3 417C641.6 421.3 641.6 428.3 637.3 432.6L591.8 478.1C589.6 480.3 586.8 481.4 584 481.4Z',
    'M169.4 566.3C166.6 566.3 163.8 565.2 161.6 563C157.3 558.7 157.3 551.7 161.6 547.4L207.1 501.9C211.4 497.6 218.4 497.6 222.8 501.9C227.1 506.2 227.1 513.2 222.8 517.6L177.3 563C175.1 565.2 172.3 566.3 169.4 566.3Z',
    'M214.9 481.4C212.1 481.4 209.3 480.3 207.1 478.1L161.6 432.6C157.3 428.3 157.3 421.3 161.6 417C165.9 412.7 173 412.7 177.3 417L222.8 462.5C227.1 466.8 227.1 473.8 222.8 478.1C220.6 480.3 217.8 481.4 214.9 481.4Z'
  ];

  function limitar(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function suave(p) { p = limitar(p, 0, 1); return p * p * (3 - 2 * p); }
  function n1(n) { return n.toFixed(1); }

  // ---- Una oreja: una tira que sale de la cabeza. En grados: a la ladea, c la
  // curva y d la dobla en q (0 es la base, 1 la punta). l es el largo. ----
  function espina(cx, o, n) {
    var P = [], x = cx, y = BASE, paso = LARGO * o.l / n;
    function angulo(s) { return (o.a + o.c * s + o.d * suave((s - o.q) / 0.2)) * RAD; }
    for (var i = 0; i <= n; i++) {
      P.push({ x: x, y: y, t: angulo(i / n) });
      var t = angulo((i + 0.5) / n);
      x += Math.sin(t) * paso;
      y -= Math.cos(t) * paso;
    }
    return P;
  }
  function punto(P, s, r) { // a la distancia r del centro (negativa: a la izquierda)
    var k = limitar(s, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), q = k - i, A = P[i], B = P[i + 1];
    var t = A.t + (B.t - A.t) * q;
    return [A.x + (B.x - A.x) * q + Math.cos(t) * r, A.y + (B.y - A.y) * q + Math.sin(t) * r];
  }
  function curva(pts, mueve) { // pasa suave por los puntos
    var s = (mueve ? 'M' : 'L') + n1(pts[0][0]) + ' ' + n1(pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      s += 'Q' + n1(pts[i][0]) + ' ' + n1(pts[i][1]) + ' ' + n1((pts[i][0] + pts[i + 1][0]) / 2) + ' ' + n1((pts[i][1] + pts[i + 1][1]) / 2);
    }
    return s + 'L' + n1(pts[i][0]) + ' ' + n1(pts[i][1]);
  }
  function tira(P, r, izq, der, hasta) { // sube por la izquierda, da la vuelta en la punta y baja
    var n = P.length, A = [], B = [];
    for (var k = 0; k <= n; k++) {
      A.push(punto(P, izq + (hasta - izq) * k / n, -r));
      B.push(punto(P, hasta + (der - hasta) * k / n, r));
    }
    return curva(A, true) + 'A' + n1(r) + ' ' + n1(r) + ' 0 0 1 ' + n1(B[0][0]) + ' ' + n1(B[0][1]) + curva(B, false).replace(/^L[^QL]*/, '');
  }
  // Los trazos de una pose. fino: cuantos tramos lleva cada oreja.
  function forma(orejas, fino) {
    var n = fino || 12, sale = { cuerpo: CUERPO, hueco: [], frente: [] };
    ['i', 'd'].forEach(function (k) {
      var o = orejas[k], P = espina(CX[k], o, n), doblada = suave((Math.abs(o.d) - 90) / 50);
      sale.cuerpo += 'M' + n1(CX[k] - R) + ' ' + BASE + 'a' + R + ' ' + R + ' 0 1 1 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 1 ' + -2 * R + ' 0Z' + tira(P, R, 0, 0, 1) + 'Z';
      // Lo oscuro de la oreja. Doblada hacia adelante se le ve el reves: solo queda lo de abajo.
      var tope = 0.99 - doblada * (0.99 - o.q), a = k === 'i' ? 0 : 0.166, b = k === 'i' ? 0.166 : 0, A = punto(P, a, -27), B = punto(P, b, 27);
      sale.hueco.push(tope < 0.2 ? '' : tira(P, 27, a, b, tope) + 'C' + n1(B[0] + (A[0] - B[0]) * 0.36) + ' ' + n1(B[1] + (A[1] - B[1]) * 0.25) + ' ' + n1(B[0] + (A[0] - B[0]) * 0.7) + ' ' + n1(B[1] + (A[1] - B[1]) * 0.59) + ' ' + n1(A[0]) + ' ' + n1(A[1]) + 'Z');
      sale.frente.push(doblada > 0.5 ? tira(P, R, o.q + 0.19, o.q + 0.19, 1) : ''); // abierta: el borde no pinta el doblez
    });
    return sale;
  }

  // ---- Las poses de las orejas, una por gesto: [a, c, d, l, q] izquierda y derecha ----
  // >>> Para cambiar como pone las orejas en cada cara, es aqui.
  var POSES = {
    normal:     { i: [0, 0, 0, 1], d: [0, 0, 0, 1] },
    feliz:      { i: [-6, -12, 0, 1.03], d: [6, 12, 0, 1.03] },
    guino:      { i: [-2, 0, 0, 1], d: [5, 0, 78, 1, 0.5] },
    sorpresa:   { i: [-3, 0, 0, 1.18], d: [3, 0, 0, 1.18] },
    platos:     { i: [-9, -4, 0, 1.24], d: [9, 4, 0, 1.24] },
    curioso:    { i: [-3, 0, 0, 1.05], d: [12, 8, 86, 1, 0.42] },
    preocupado: { i: [-20, -38, 0, 0.96], d: [20, 38, 0, 0.96] },
    dormido:    { i: [-52, -78, 0, 1], d: [52, 78, 0, 1] },
    mareado:    { i: [-22, -34, 0, 1], d: [22, 34, 0, 1] },
    asustado:   { i: [6, -3, 0, 1.2], d: [-6, 3, 0, 1.2] },
    enojado:    { i: [-56, 40, 0, 0.92], d: [56, -40, 0, 0.92] },
    harto:      { i: [-5, -8, 0, 0.98], d: [16, 14, 104, 0.98, 0.36] },
    apretado:   { i: [-34, -34, 0, 0.9], d: [34, 34, 0, 0.9] },
    tapado:     { i: [3, 0, 176, 1.42, 0.14], d: [-3, 0, -176, 1.42, 0.14] },
    asoma:      { i: [3, 0, 176, 1.42, 0.14], d: [9, 10, 0, 1.12, 0.2] }
  };

  // Las dos orejas como resortes. mover(): hacia que pose van y que las empuja
  // (la velocidad del cuerpo, en px/s: se quedan atras).
  function Orejas() {
    var yo = this;
    ['i', 'd'].forEach(function (k) { yo[k] = { a: 0, c: 0, d: 0, l: 1, q: 0.42, va: 0, vc: 0, vd: 0, vl: 0 }; });
    this.movio = 0;
  }
  Orejas.prototype.mover = function (dt, pose, vx, vy, extra) {
    var yo = this, viento = limitar(-(vx || 0) / 24, -46, 46), sube = limitar((vy || 0) / 30, -46, 20);
    pose = POSES[pose] || POSES.normal;
    this.movio = 0;
    ['i', 'd'].forEach(function (k) {
      var o = yo[k], P = pose[k], afuera = k === 'i' ? 1 : -1, e = extra && extra[k] || [0, 0, 0, 0];
      if (P[4] !== undefined) o.q += (P[4] - o.q) * Math.min(1, dt * 12);
      var va = [P[0] + viento * 0.7 + e[0], P[1] + viento * 0.8 + sube * afuera + e[1], P[2] + e[2], P[3] + limitar((vy || 0) / 9000, -0.06, 0.16) + e[3]];
      ['a', 'c', 'd', 'l'].forEach(function (m, j) {
        var K = m === 'l' ? 460 : 260, C = m === 'l' ? 17 : 12.5, v = 'v' + m;
        o[v] += (K * (va[j] - o[m]) - C * o[v]) * dt;
        o[m] += o[v] * dt;
        yo.movio = Math.max(yo.movio, m === 'l' ? Math.abs(o[v]) * 60 : Math.abs(o[v]), Math.abs(va[j] - o[m]) * (m === 'l' ? 400 : 4));
      });
      o.l = limitar(o.l, 0.35, 1.8);
    });
    return this.movio;
  };
  Orejas.prototype.golpe = function (a, c, l) { // un empujon: hacia afuera, curvarse, encogerse
    this.i.va -= a; this.d.va += a;
    this.i.vc -= c; this.d.vc += c;
    this.i.vl += l; this.d.vl += l;
  };
  Orejas.prototype.poner = function (pose) { // de una, sin resorte
    var yo = this;
    pose = POSES[pose] || POSES.normal;
    ['i', 'd'].forEach(function (k) {
      var P = pose[k], o = yo[k];
      o.a = P[0]; o.c = P[1]; o.d = P[2]; o.l = P[3]; o.q = P[4] === undefined ? 0.42 : P[4];
      o.va = o.vc = o.vd = o.vl = 0;
    });
  };

  // ---- El SVG ----
  // El ojo es el circulo del logo. El cachete, el parpado y el ceno son del color del
  // cuerpo: no se ven hasta que lo tapan.
  function ojo(x, cierra) {
    return '<g class="knox__ojo"><circle class="knox__globo" cx="' + x + '" cy="473" r="28.6"/>' +
      '<circle class="knox__blanco" cx="' + x + '" cy="473" r="41"/><circle class="knox__pupila" cx="' + x + '" cy="473" r="10"/>' +
      '<path class="knox__espiral" d="M' + x + ' 473a7 7 0 0 1 14 0a14 14 0 0 1-28 0a21 21 0 0 1 42 0a28 28 0 0 1-56 0"/>' +
      '<path class="knox__aprieta" d="M' + (x - 24 * cierra) + ' 447L' + (x + 22 * cierra) + ' 473L' + (x - 24 * cierra) + ' 499"/>' +
      '<ellipse class="knox__cachete" cx="' + x + '" cy="498" rx="42" ry="34"/>' +
      '<ellipse class="knox__parpado" cx="' + x + '" cy="448" rx="42" ry="34"/>' +
      '<path class="knox__ceno" d="M' + (x - 50) + ' 400h100v42h-100z"/></g>';
  }
  var GOTA = 'M0-21C7-9 14-1 14 8A14 14 0 0 1-14 8C-14-1-7-9 0-21Z';
  var MINI = 'M-14 15V-27a5 5 0 0 1 10 0V-5H4V-27a5 5 0 0 1 10 0V15a5 5 0 0 1-5 5H-9a5 5 0 0 1-5-5ZM-9.6 8a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0ZM4.4 8a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0Z';
  var NUBE = 'M-20 9a11 11 0 0 1 2-20A14 14 0 0 1 9-14A12 12 0 0 1 20 8a9 9 0 0 1-8 5H-13a10 10 0 0 1-7-4Z';
  function varias(n, d, clase) { var s = ''; while (n--) s += '<path class="' + clase + '" d="' + d + '"/>'; return s; }

  function crear() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), F = forma(new Orejas());
    svg.setAttribute('class', 'knox');
    svg.setAttribute('viewBox', '155 82 489 483');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<g class="knox__cuerpo"><path d="' + F.cuerpo + '"/>' + BIGOTES.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>' +
      '<g class="knox__hueco"><path d="' + F.hueco[0] + '"/><path d="' + F.hueco[1] + '"/></g>' +
      '<g class="knox__ojos">' + ojo(311.9, 1) + ojo(492.3, -1) + '</g>' +
      '<g class="knox__frente"><path/><path/></g>' +
      '<g class="knox__marcas">' + varias(4, GOTA, 'm-gota') + varias(3, MINI, 'm-mini') + varias(4, NUBE, 'm-nube') + varias(3, 'M-13-13H13L-13 13H13', 'm-zeta') + '</g>';
    svg._partes = {
      cuerpo: svg.querySelector('.knox__cuerpo path'), bigotes: svg.querySelectorAll('.knox__cuerpo path:not(:first-child)'),
      hueco: svg.querySelectorAll('.knox__hueco path'), frente: svg.querySelectorAll('.knox__frente path'),
      gotas: svg.querySelectorAll('.m-gota'), minis: svg.querySelectorAll('.m-mini'), nubes: svg.querySelectorAll('.m-nube'), zetas: svg.querySelectorAll('.m-zeta')
    };
    return svg;
  }
  // Le pone a un SVG las orejas (una forma ya calculada) y los bigotes (grados).
  function vestir(svg, F, bigotes) {
    var p = svg._partes;
    p.cuerpo.setAttribute('d', F.cuerpo);
    p.hueco.forEach(function (el, j) { el.setAttribute('d', F.hueco[j]); });
    p.frente.forEach(function (el, j) { el.setAttribute('d', F.frente[j]); });
    p.bigotes.forEach(function (el, j) { el.setAttribute('transform', 'rotate(' + n1(j < 2 ? bigotes : -bigotes) + (j < 2 ? ' 582 490)' : ' 216 490)')); });
  }

  // ---- Lo que le sale de la cabeza segun la cara: gotas de susto, conejitos de
  // mareo, humo de rabia y zetas. t: segundos desde que puso la cara. ----
  var CON_MARCAS = { asustado: 1, mareado: 1, enojado: 1, dormido: 1 };
  function marcas(svg, gesto, t) {
    var p = svg._partes;
    if (!CON_MARCAS[gesto]) {
      if (svg._con) { svg._con = false; svg.querySelector('.knox__marcas').style.display = 'none'; }
      return;
    }
    if (!svg._con) { svg._con = true; svg.querySelector('.knox__marcas').style.display = 'block'; }
    function poner(el, x, y, giro, e, o) {
      el.setAttribute('transform', 'translate(' + n1(x) + ' ' + n1(y) + ') rotate(' + n1(giro) + ') scale(' + Math.max(0, e).toFixed(2) + ')');
      el.style.opacity = limitar(o, 0, 1).toFixed(2);
    }
    function apagar(lista) { lista.forEach(function (el) { el.style.opacity = 0; }); }
    if (gesto === 'asustado') p.gotas.forEach(function (el, j) {
      var lado = j % 2 ? 1 : -1, q = (t * 1.5 + j * 0.27) % 1, lejos = 40 + 75 * q;
      poner(el, 399.5 + lado * (178 + lejos * 0.8), 372 - j * 24 - lejos * 0.55 + 90 * q * q, lado * (52 + 40 * q), 0.6 + 0.55 * Math.sin(Math.PI * q), Math.sin(Math.PI * q) * 1.6);
    }); else apagar(p.gotas);
    if (gesto === 'mareado') p.minis.forEach(function (el, j) {
      var g = t * 4.4 + j * Math.PI * 2 / 3, cerca = Math.sin(g);
      poner(el, 399.5 + Math.cos(g) * 205, 252 + cerca * 40, Math.cos(g) * 16, 2.1 + 0.6 * cerca, Math.min(t * 5, 1) * limitar(1.1 + cerca * 0.9, 0.25, 1));
    }); else apagar(p.minis);
    if (gesto === 'enojado') p.nubes.forEach(function (el, j) {
      var q = (t * 1.25 + j / 4) % 1; // sale en chorro, como de una olla
      poner(el, 399.5 + (j % 2 ? 1 : -1) * (6 + 34 * q), 262 - 200 * q, (j % 2 ? 1 : -1) * 20 * q, 0.55 + 1.5 * q, (1 - q) * 1.7);
    }); else apagar(p.nubes);
    if (gesto === 'dormido') p.zetas.forEach(function (el, j) {
      var q = (t * 0.32 + j / 3) % 1;
      poner(el, 560 + 62 * q + 12 * Math.sin(q * 9), 250 - 168 * q, 10 * Math.sin(q * 7), 0.7 + 1.1 * q, Math.sin(Math.PI * q) * 1.5 * Math.min(1, t));
    }); else apagar(p.zetas);
  }

  return { forma: forma, Orejas: Orejas, POSES: POSES, BIGOTES: BIGOTES, crear: crear, vestir: vestir, marcas: marcas, conMarcas: CON_MARCAS, OJOS: { i: [311.9, 473], d: [492.3, 473] }, limitar: limitar, suave: suave };
})();
window.knox = window.Knox.crear;
// Donde el HTML diga data-knox, aparece solo.
document.querySelectorAll('[data-knox]').forEach(function (el) { el.appendChild(window.knox()); });
