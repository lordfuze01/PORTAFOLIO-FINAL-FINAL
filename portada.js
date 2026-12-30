// ====== LA PORTADA ======
// Knox en gigante, al lado del nombre. Donde se cruzan se invierten, como en todo el
// sitio. Te sigue con los ojos, las orejas se mueven si les pasas el cursor y tocarlo
// lo hace apretar los ojos. Al bajar, la camara se le mete por un ojo: adentro estan
// las cosas que mira y la frase.
// Todo se dibuja en un <canvas>, para que se vea nitido por mas que se acerque. El
// h1 sigue en el HTML (buscadores y lectores de pantalla), pero sin color.
(function () {
  'use strict';
  var hero = document.getElementById('hero'), K = window.Knox;
  if (!hero || !K) return;

  // >>> LAS FOTOS DE ADENTRO DEL OJO. x, y: hacia donde quedan desde el centro (-1 a
  // 1). ancho: parte de la pantalla. z: en que orden pasan (la de menos z, primero).
  // cx, cy: lo mismo, para pantallas verticales.
  var FOTOS = [
    { src: 'imagenes/ojo/balcones.jpg', x: 0.66, y: -0.22, ancho: 0.27, z: 1.05, cx: 0.52, cy: -0.5 },
    { src: 'imagenes/ojo/capilla.jpg', x: -0.72, y: 0.2, ancho: 0.24, z: 1.45, cx: -0.55, cy: 0.52 },
    { src: 'imagenes/ojo/modulos.jpg', x: 0.4, y: 0.98, ancho: 0.24, z: 1.85, cx: 0.55, cy: 0.8 },
    { src: 'imagenes/ojo/ciudad.jpg', x: -0.46, y: -0.98, ancho: 0.38, z: 2.2, cx: -0.4, cy: -0.84 },
    { src: 'imagenes/ojo/karts.jpg', x: 1, y: -0.56, ancho: 0.21, z: 2.6, cx: 0.62, cy: -0.8 },
    { src: 'imagenes/ojo/arco.jpg', x: -0.98, y: 0.66, ancho: 0.22, z: 2.95, cx: -0.62, cy: 0.86 }
  ];
  // >>> En que parte del scroll entra al ojo, y desde donde se lee la frase.
  var ENTRA = [0.03, 0.46], ADENTRO = [0.38, 1], LEE = [0.52, 0.86];

  var ARENA = '#EDE7E4';
  var pegada = hero.querySelector('.hero__sticky'), lienzo = document.getElementById('portada'), c = lienzo.getContext('2d');
  var palabra = hero.querySelector('.home__word'), quien = hero.querySelector('.home__quien'), sitio = hero.querySelector('.portada__knox');
  var titulo = hero.querySelector('.intro__title'), pista = document.getElementById('scrollHint');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var limitar = K.limitar, suave = K.suave;
  function tramo(v, a, b) { return limitar((v - a) / (b - a), 0, 1); }
  function mezcla(a, b, q) { return a + (b - a) * q; }

  var W = 0, H = 0, dpr = 1, letras = [], fuente = '', U = 1, caja = { x: 0, y: 0, w: 1, h: 1 }, parado = false;
  var p = 0, pMeta = 0, visible = false, listoOjo = false;
  var orejas = new K.Orejas(), pose = 'normal', bigotes = 0, vBig = 0;
  var sy = 1, vsy = 0, ang = 0, vang = 0, corre = false, antes = 0, reloj = 0;
  var raton = { x: 0, y: 0, vx: 0, si: false }, mira = { x: 0, y: 0, mx: -6, my: 4 }, fondo = { x: 0, y: 0 };
  var parpado = 1, tParpado = -1, proximo = 2.5, proximaOreja = 4;

  // ---- Las caras del gigante: las mismas de sitio.css, en numeros ----
  var CARAS = {
    normal:   { r: 1, cachete: 0, ceno: -34, rota: 0, blanco: 0, aprieta: 0 },
    feliz:    { r: 1.24, cachete: 1, ceno: -34, rota: 0, blanco: 0, aprieta: 0 },
    platos:   { r: 1.75, cachete: 0, ceno: -34, rota: 0, blanco: 1, aprieta: 0 },
    sorpresa: { r: 1.35, cachete: 0, ceno: -34, rota: 0, blanco: 0, aprieta: 0 },
    apretado: { r: 0, cachete: 0, ceno: -34, rota: 0, blanco: 0, aprieta: 1 },
    enojado:  { r: 1.3, cachete: 0, ceno: 20, rota: 21, blanco: 0, aprieta: 0 },
    harto:    { r: 1.16, cachete: 0, ceno: 31, rota: 0, blanco: 0, aprieta: 0 }
  };
  var cara = 'normal', ojo = Object.assign({}, CARAS.normal), relojCara;
  function gesto(cual, ms) {
    clearTimeout(relojCara);
    cara = cual || 'normal';
    pose = K.POSES[cara] ? cara : 'normal';
    if (ms) relojCara = setTimeout(function () { gesto(); arrancar(); }, ms);
    arrancar();
  }

  // ---- Medidas ----
  function medir() {
    W = pegada.clientWidth; H = quieto ? innerHeight : Math.min(pegada.clientHeight, innerHeight * 1.2);
    if (!W) return false; // la home sigue oculta detras del conejo de la intro
    dpr = Math.min(2, devicePixelRatio || 1);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    lienzo.style.height = H + 'px';
    var css = getComputedStyle(palabra), nodo = palabra.firstChild, r0 = pegada.getBoundingClientRect(), rango = document.createRange(), marca = document.createElement('i');
    marca.style.cssText = 'display:inline-block;width:0;height:0';
    palabra.appendChild(marca);
    var pie = marca.getBoundingClientRect().bottom - r0.top; // la linea de base
    palabra.removeChild(marca);
    fuente = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily;
    var viejas = letras;
    letras = [];
    for (var i = 0; i < nodo.data.length; i++) {
      if (nodo.data[i] === ' ') continue;
      rango.setStart(nodo, i); rango.setEnd(nodo, i + 1);
      var r = rango.getBoundingClientRect(), v = viejas[letras.length] || { dx: 0, dy: 0, g: 0, vx: 0, vy: 0, vg: 0, sale: 1 };
      letras.push({ l: nodo.data[i].toUpperCase(), x: r.left - r0.left, y: r.bottom, w: r.width, dx: v.dx, dy: v.dy, g: v.g, vx: v.vx, vy: v.vy, vg: v.vg, sale: v.sale, entra: v.entra });
    }
    var cuerpo = parseFloat(css.fontSize), ultima = letras[letras.length - 1], abajo = ultima.y;
    letras.forEach(function (l) { l.y += pie - abajo; }); // cada letra en la linea de base de su renglon
    var debajo = quien.getBoundingClientRect().bottom - r0.top;
    parado = W < 820 || H / W > 1.05;
    // En el computador, las orejas se cruzan con el apellido; en el celular cabe entero, abajo.
    var alto = parado ? Math.min(W * 1.04 * 483 / 489, H - debajo - 14) : Math.min(H - (pie - cuerpo * 0.34), W * 0.62);
    caja.h = alto; caja.w = alto * 489 / 483;
    caja.x = parado ? (W - caja.w) / 2 : Math.min(ultima.x + ultima.w * 0.52 - caja.w * 0.2814, W - caja.w * 0.97);
    caja.y = H - alto + alto * 0.006; // el dibujo trae un aire abajo: asi pisa el borde
    U = caja.w / 489;
    sitio.style.cssText = 'left:' + caja.x.toFixed(1) + 'px;width:' + caja.w.toFixed(1) + 'px;height:' + alto.toFixed(1) + 'px;top:' + caja.y.toFixed(1) + 'px';
    leer();
    return true;
  }
  function leer() {
    var total = hero.offsetHeight - pegada.offsetHeight;
    pMeta = quieto || total <= 0 ? 0 : limitar(-hero.getBoundingClientRect().top / total, 0, 1);
  }

  // ---- Las fotos se piden cuando la pagina ya cargo ----
  function traer() {
    FOTOS.forEach(function (f) { if (!f.img) { f.img = new Image(); f.img.decoding = 'async'; f.img.onload = arrancar; f.img.src = f.src; } });
  }
  if (!quieto) { if (document.readyState === 'complete') traer(); else addEventListener('load', traer); }

  // ---- El dibujo ----
  function matriz(E0, E, z, roll) { // acerca la camara al punto E0 y lo lleva a E
    return new DOMMatrix().translate(E.x, E.y).rotate(roll).scale(z).translate(-E0.x, -E0.y);
  }
  function usar(M) { c.setTransform(M.a * dpr, M.b * dpr, M.c * dpr, M.d * dpr, M.e * dpr, M.f * dpr); }
  function pintar() {
    if (!W) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, lienzo.width, lienzo.height);
    var a = quieto ? 0 : tramo(p, ENTRA[0], ENTRA[1]), q = a * 0.45 + suave(a) * 0.55;
    var dentro = tramo(p, ADENTRO[0], ADENTRO[1]);
    // El cuerpo en su sitio: se aplasta contra el piso y se ladea.
    var sx = 1 + (1 - sy) * 0.6, cx = caja.x + caja.w / 2 + fondo.x * 10, B = new DOMMatrix().translate(cx, caja.y + caja.h).rotate(ang).scale(U * sx, U * sy).translate(-399.5, -565);
    var OX = K.OJOS.i[0] + mira.x, OY = K.OJOS.i[1] + mira.y, E0 = B.transformPoint(new DOMPoint(OX, OY));
    var radio = 28.6 * ojo.r * (1 + 0.3 * suave(a * 3)), cubre = Math.hypot(W, H) * 0.53, zMax = cubre / (radio * U);
    var z = Math.exp(Math.log(zMax) * q), ve = suave(a * 1.5), E = { x: mezcla(E0.x, W / 2, ve), y: mezcla(E0.y, H / 2, ve) }, roll = -7 * Math.sin(Math.PI * a);
    var grande = radio * U * z;

    if (q < 0.999) {
      // Las letras: van mas atras que Knox, asi que se acercan mas despacio.
      c.fillStyle = ARENA;
      c.textBaseline = 'alphabetic';
      var Ml = matriz(E0, E, Math.pow(z, 0.82), roll);
      letras.forEach(function (l) {
        if (l.sale <= 0.001) return;
        var m = Ml.translate(l.x + l.w / 2 + l.dx - fondo.x * 7, l.y + l.dy - fondo.y * 4 + (1 - l.sale) * 60).rotate(l.g);
        usar(m);
        c.globalAlpha = limitar(l.sale * 1.4, 0, 1);
        c.font = fuente;
        c.fillText(l.l, -l.w / 2, 0);
      });
      c.globalAlpha = 1;
      if (visible) {
        var F = K.forma(orejas, 20), M = matriz(E0, E, z, roll).multiply(B);
        usar(M);
        c.globalCompositeOperation = 'xor'; // donde se cruzan con las letras, se invierte
        c.fillStyle = ARENA;
        c.fill(new Path2D(F.cuerpo));
        F.hueco.forEach(function (d) { if (d) c.fill(new Path2D(d)); });
        c.globalCompositeOperation = 'source-over';
        K.BIGOTES.forEach(function (d, j) {
          var lado = j < 2 ? 582 : 216;
          usar(M.translate(lado, 490).rotate(j < 2 ? bigotes : -bigotes).translate(-lado, -490));
          c.fill(new Path2D(d));
        });
        usar(M);
        F.frente.forEach(function (d) {
          if (!d) return;
          var P = new Path2D(d);
          c.fillStyle = ARENA; c.fill(P);
          c.globalCompositeOperation = 'destination-out'; c.lineWidth = 9; c.stroke(P); c.globalCompositeOperation = 'source-over';
        });
        ojos(M, radio);
      }
    }
    // Adentro del ojo.
    if (a > 0.12 && visible) mundo(E, grande, cubre, dentro, q >= 0.999);
    c.setTransform(1, 0, 0, 1, 0, 0);

    // Lo que va en HTML encima del lienzo.
    var fuera = tramo(p, 0, 0.13);
    quien.style.opacity = quien._entro === false ? 0 : (1 - fuera).toFixed(3);
    quien.style.transform = 'translate(' + (-fuera * 90).toFixed(1) + 'px,' + (-fuera * 46).toFixed(1) + 'px)';
    if (pista) pista.style.opacity = (pista._entro === false ? 0 : 1 - tramo(p, 0, 0.05)).toFixed(3);
    sitio.style.visibility = p > 0.04 ? 'hidden' : '';
    encender();
  }
  function ojos(M, radio) {
    ['i', 'd'].forEach(function (k) {
      var x = K.OJOS[k][0], y = 473, lado = k === 'i' ? 1 : -1;
      usar(M.translate(mira.x, mira.y));
      c.globalCompositeOperation = 'destination-out';
      if (radio > 0.5) { c.beginPath(); c.ellipse(x, y - 3 * ojo.cachete, radio, Math.max(1.5, radio * parpado), 0, 0, 7); c.fill(); }
      if (ojo.aprieta > 0.02) {
        c.lineWidth = 15; c.lineCap = c.lineJoin = 'round';
        var e = ojo.aprieta;
        c.beginPath(); c.moveTo(x - 24 * lado * e, y - 26 * e); c.lineTo(x + 22 * lado * e, y); c.lineTo(x - 24 * lado * e, y + 26 * e); c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = ARENA;
      if (ojo.blanco > 0.02) {
        c.beginPath(); c.arc(x, y, 41 * ojo.blanco * radio / 50, 0, 7); c.fill();
        c.globalCompositeOperation = 'destination-out';
        c.beginPath(); c.arc(x + mira.x * 0.8, y + mira.y * 0.8, 10 * ojo.blanco, 0, 7); c.fill();
        c.globalCompositeOperation = 'source-over';
      }
      if (ojo.cachete > 0.02) { c.beginPath(); c.ellipse(x, 498 + 34 * (1 - ojo.cachete), 42, 34, 0, 0, 7); c.fill(); }
      if (ojo.ceno > -32) { usar(M.translate(mira.x + x, mira.y + 421 + ojo.ceno).rotate(ojo.rota * lado)); c.fillRect(-50, -21, 100, 42); }
    });
  }
  function mundo(E, grande, cubre, dentro, lleno) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.save();
    if (!lleno) { c.beginPath(); c.arc(E.x, E.y, grande, 0, 7); c.clip(); }
    var puerta = Math.pow(limitar(grande / cubre, 0, 1), 0.85), camara = mezcla(-0.1, 3.35, dentro), lado = parado ? W * 1.7 : W;
    var lejos = mezcla(3.1, 1.75, tramo(p, LEE[0] - 0.05, LEE[0] + 0.06)); // cuando empieza la frase, el centro queda limpio
    FOTOS.slice().sort(function (a, b) { return b.z - a.z; }).forEach(function (f) {
      var d = f.z - camara;
      if (d < 0.16 || !f.img || !f.img.naturalWidth) return;
      var s = puerta / d, w = f.ancho * lado * s, h = w * f.img.naturalHeight / f.img.naturalWidth;
      var x = E.x + (parado ? f.cx : f.x) * W * 0.5 * s * 1.05 - fondo.x * 26 * s, y = E.y + (parado ? f.cy : f.y) * H * 0.5 * s * 1.05 - fondo.y * 18 * s;
      if (x + w / 2 < 0 || x - w / 2 > W || y + h / 2 < 0 || y - h / 2 > H) return;
      c.globalAlpha = limitar((lejos - d) / (lejos * 0.42), 0, 1) * limitar((d - 0.16) / 0.16, 0, 1);
      c.drawImage(f.img, x - w / 2, y - h / 2, w, h);
    });
    c.globalAlpha = 1;
    c.restore();
  }

  // ---- La frase se prende palabra por palabra ----
  var palabras = [];
  function preparar() { palabras = window.enPalabras ? window.enPalabras(titulo) : []; }
  function encender() {
    if (quieto) return;
    var q = tramo(p, LEE[0], LEE[1]), n = palabras.length;
    titulo.style.visibility = q > 0 ? '' : 'hidden';
    palabras.forEach(function (el, i) {
      var t = suave((q * (n + 3) - i) / 3), o = t.toFixed(2);
      if (el._o !== o) { el._o = o; el.style.opacity = o; el.style.transform = t < 1 ? 'translateY(' + ((1 - t) * 0.28).toFixed(3) + 'em)' : ''; }
    });
  }
  preparar();
  document.addEventListener('idioma', function () { preparar(); arrancar(); });

  // ---- El movimiento ----
  function paso(dt) {
    reloj += dt;
    p += (pMeta - p) * (1 - Math.exp(-dt * 11));
    if (Math.abs(pMeta - p) < 0.0002) p = pMeta;
    // Mira al cursor; si no hay, mira la pista. Entrando al ojo, te mira a ti.
    var cx = caja.x + caja.w / 2, cy = caja.y + caja.h * 0.8, mx = mira.mx, my = mira.my;
    if (raton.si) {
      var dx = raton.x - cx, dy = raton.y - cy, d = Math.hypot(dx, dy) || 1, cuanto = Math.min(17, d / 18);
      mx = dx / d * cuanto; my = dy / d * cuanto;
    }
    var entrando = suave(p / 0.12);
    mx *= 1 - entrando; my *= 1 - entrando;
    mira.x += (mx - mira.x) * (1 - Math.exp(-dt * 12)); mira.y += (my - mira.y) * (1 - Math.exp(-dt * 12));
    fondo.x += ((raton.si ? raton.x / W - 0.5 : 0) * 2 - fondo.x) * (1 - Math.exp(-dt * 5));
    fondo.y += ((raton.si ? raton.y / H - 0.5 : 0) * 2 - fondo.y) * (1 - Math.exp(-dt * 5));

    if (tParpado >= 0) { tParpado += dt; parpado = tParpado < 0.07 ? 1 - 0.93 * tParpado / 0.07 : 0.07 + 0.93 * tramo(tParpado, 0.09, 0.2); if (tParpado > 0.2) { tParpado = -1; parpado = 1; } }
    var N = CARAS[cara] || CARAS.normal;
    for (var k in ojo) ojo[k] += (N[k] - ojo[k]) * (1 - Math.exp(-dt * 26));

    if (rutina) rutina.t += dt;
    var R = rutina && RUTINAS[rutina.cual](rutina) || { sy: 1, ang: 0 };
    vsy += (320 * (R.sy - sy) - 13 * vsy) * dt; sy += vsy * dt;
    vang += (260 * (R.ang - ang) - 17 * vang) * dt; ang += vang * dt;
    orejas.mover(dt, pose, vang * 5, (vsy < 0 ? 1 : 1.4) * vsy * -120);
    vBig += (-620 * (bigotes - (cara === 'feliz' ? -8 : cara === 'apretado' ? 14 : 0)) - 18 * vBig) * dt; bigotes += vBig * dt;
    letras.forEach(function (l) {
      l.vx += (-150 * l.dx - 9 * l.vx) * dt; l.dx += l.vx * dt;
      l.vy += (-190 * l.dy - 9 * l.vy) * dt; l.dy += l.vy * dt;
      l.vg += (-170 * l.g - 9 * l.vg) * dt; l.g += l.vg * dt;
      if (l.entra !== undefined && l.sale < 1) { l.entra += dt; l.sale = l.entra < 0 ? 0 : 1 - Math.pow(1 - tramo(l.entra, 0, 0.8), 4); }
    });
  }
  function sigueVivo() {
    if (rutina || p !== pMeta || tParpado >= 0 || orejas.movio > 1.5) return true;
    if (Math.abs(vsy) > 0.01 || Math.abs(sy - 1) > 0.001 || Math.abs(vang) > 0.2 || Math.abs(vBig) > 2) return true;
    if (raton.si && Math.abs((raton.x / W - 0.5) * 2 - fondo.x) > 0.002) return true;
    var N = CARAS[cara] || CARAS.normal;
    for (var k in ojo) if (Math.abs(N[k] - ojo[k]) > 0.01) return true;
    return letras.some(function (l) { return l.sale < 1 && l.entra !== undefined || Math.abs(l.vy) + Math.abs(l.vx) + Math.abs(l.vg) > 0.6 || Math.abs(l.dy) + Math.abs(l.dx) > 0.1; });
  }
  function cuadro(ahora) {
    var dt = Math.min(0.034, antes ? (ahora - antes) / 1000 : 0.016), n = Math.max(1, Math.ceil(dt / 0.005));
    antes = ahora;
    for (var i = 0; i < n; i++) paso(dt / n);
    pintar();
    if (sigueVivo()) requestAnimationFrame(cuadro); else { corre = false; antes = 0; }
  }
  function arrancar() {
    if (quieto) { pintar(); return; }
    if (!corre && W && hero.getBoundingClientRect().bottom > 0) { corre = true; antes = 0; requestAnimationFrame(cuadro); }
  }

  // ---- Lo que hace quieto: parpadea, mueve una oreja, se le cae, estornuda ----
  var rutina = null, sinTocar = 0, turno = 0;
  function una(r, cuando, que) { if (r.t >= cuando && !r[cuando]) { r[cuando] = true; que(); } }
  function soplar(fuerza) { // las letras salen volando y vuelven
    letras.forEach(function (l) {
      var lejos = 1 / (1 + Math.abs(l.x + l.w / 2 - caja.x - caja.w * 0.28) / (W * 0.35));
      l.vx -= fuerza * (380 + Math.random() * 500) * lejos; l.vy -= fuerza * (300 + Math.random() * 700) * lejos; l.vg -= fuerza * (90 + Math.random() * 190) * lejos;
    });
  }
  var RUTINAS = {
    estornuda: function (r) {
      var t = r.t;
      una(r, 0.01, function () { gesto('sorpresa'); mira.mx = 0; mira.my = -10; });
      una(r, 0.55, function () { gesto('harto'); });
      una(r, 1.3, function () { gesto('apretado'); orejas.golpe(-520, -620, 3.4); vBig -= 1400; soplar(1); });
      una(r, 1.9, function () { gesto('platos'); mira.mx = -14; mira.my = 0; });
      una(r, 2.5, function () { mira.mx = 14; });
      una(r, 3.1, function () { gesto(); mira.mx = -6; mira.my = 4; });
      if (t > 3.3) rutina = null;
      return { sy: t < 0.5 ? 1 + 0.03 * Math.sin(Math.PI * t / 0.5) : t < 1.3 ? 1 + 0.07 * tramo(t, 0.6, 1.2) : t < 1.5 ? 0.8 : 1, ang: t < 0.55 ? 0 : t < 1.3 ? 4 * tramo(t, 0.6, 1.2) : t < 1.55 ? -9 : 0 };
    },
    oreja: function (r) {
      var t = r.t;
      una(r, 0.01, function () { pose = 'oreja'; mira.mx = 12; mira.my = -10; });
      una(r, 0.9, function () { pose = 'sorpresa'; orejas.golpe(0, 60, 2); });
      una(r, 1.5, function () { gesto('harto'); pose = 'oreja'; mira.mx = mira.my = 0; });
      una(r, 2.7, function () { gesto('apretado'); });
      una(r, 3.1, function () { gesto('feliz', 900); mira.mx = -6; mira.my = 4; });
      if (t > 3.3) rutina = null;
      return { sy: t > 0.8 && t < 0.95 ? 0.94 : 1, ang: t > 2.7 && t < 3.1 ? 6 * Math.sin((t - 2.7) * 46) : 0 };
    },
    toque: function (r) { // le picaste un ojo
      una(r, 0.01, function () { gesto('apretado'); orejas.golpe(200, 260, -2.4); vBig += 600; mover(0.45); });
      una(r, 0.7, function () { gesto(r.veces > 3 ? 'enojado' : 'platos'); });
      if (r.t > (r.veces > 3 ? 2.6 : 1.5)) { gesto(); rutina = null; }
      return { sy: r.t < 0.12 ? 0.82 : 1, ang: r.veces > 3 && r.t > 0.8 && r.t < 1.6 ? 2.5 * Math.sin(r.t * 40) : 0 };
    }
  };
  function mover(fuerza) { // el piso tiembla: las letras saltan, mas las de cerca
    letras.forEach(function (l, i) {
      var lejos = 1 / (1 + Math.abs(l.x + l.w / 2 - caja.x - caja.w / 2) / (W * 0.45));
      l.vy -= fuerza * (520 + 420 * Math.random()) * lejos;
      l.vg += fuerza * (i % 2 ? 1 : -1) * (50 + 90 * Math.random()) * lejos;
    });
    arrancar();
  }
  function rato() { // cada tanto
    if (quieto || !visible || document.hidden || pMeta > 0.03 || !W) return;
    sinTocar += 0.4;
    if (rutina) return;
    if ((proximo -= 0.4) < 0) { proximo = 2 + Math.random() * 3.5; tParpado = 0; arrancar(); }
    if ((proximaOreja -= 0.4) < 0) { proximaOreja = 3 + Math.random() * 4; var o = orejas[Math.random() < 0.5 ? 'i' : 'd']; o.vc += (Math.random() < 0.5 ? -1 : 1) * 260; arrancar(); }
    if (sinTocar > 7) { sinTocar = -4; rutina = { cual: turno++ % 2 ? 'oreja' : 'estornuda', t: 0 }; arrancar(); }
  }
  setInterval(rato, 400);

  // ---- El cursor y el dedo ----
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || quieto || pMeta > 0.9) return;
    var t = e.timeStamp, dt = Math.max(8, t - (raton.t || t)) / 1000, x0 = raton.x;
    raton.x = e.clientX; raton.y = e.clientY; raton.si = true;
    raton.vx = raton.t && dt < 0.12 ? limitar((e.clientX - x0) / dt, -2600, 2600) : 0; raton.t = t;
    if (sinTocar > 0) sinTocar = 0;
    if (pMeta < 0.03) ['i', 'd'].forEach(function (k) { // las orejas, como matas: el cursor las lleva y vuelven
      var ex = caja.x + ((k === 'i' ? 292.6 : 506.3) - 155) * U, arriba = caja.y - 0.1 * caja.h, base = caja.y + caja.h * 0.52, f = tramo(e.clientY, base, arriba);
      if (!f || Math.abs(e.clientX - ex) > 82 * U) return;
      orejas[k].va += raton.vx * 0.05 * f; orejas[k].vc += raton.vx * 0.13 * f;
    });
    arrancar();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { raton.si = false; arrancar(); });
  var veces = 0, ultimo = 0;
  sitio.addEventListener('click', function () {
    if (quieto || !visible) return;
    var t = performance.now();
    veces = t - ultimo < 1800 ? veces + 1 : 1; ultimo = t; sinTocar = 0;
    rutina = { cual: 'toque', t: 0, veces: veces };
    if (veces > 3) veces = 0;
    arrancar();
  });

  addEventListener('scroll', function () { if (!W && !medir()) return; leer(); if (rutina && pMeta > 0.02) { rutina = null; gesto(); } arrancar(); }, { passive: true });
  new ResizeObserver(function () { if (medir()) { if (!corre) { if (quieto) p = 0; pintar(); } } }).observe(pegada);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (medir()) pintar(); });
  hero.classList.add('con-lienzo');
  addEventListener('pageshow', function (e) { if (e.persisted) hero.classList.remove('sin-lienzo'); });

  window.portada = {
    adentro: function () { return pMeta > 0.6; },
    arriba: function () { return pMeta < 0.04; },
    caja: function () { var r = pegada.getBoundingClientRect(); return new DOMRect(r.left + caja.x, r.top + caja.y, caja.w, caja.h); },
    // El acompanante (acompanante.js) llega saltando y crece: hasta que cae, el gigante no se ve.
    mostrar: function (si) {
      if (visible === si) return;
      visible = si;
      if (si) { gesto('feliz', 1100); sinTocar = 0; }
      if (medir()) { pintar(); arrancar(); }
    },
    // La pagina se va y el que viaja es el acompanante. El lienzo no alcanza a repintarse
    // para la foto de la transicion; el texto de verdad si.
    irse: function () { hero.classList.add('sin-lienzo'); },
    golpe: function (f) { mover(f); if (visible) vsy -= f * 3; },
    // Las letras suben de a una (la llama la intro).
    entrar: function (espera) {
      if (!medir()) return;
      if (quieto) { pintar(); return; }
      letras.forEach(function (l, i) { l.sale = 0; l.entra = -(espera || 0) - i * 0.055; });
      quien._entro = false; if (pista) pista._entro = false;
      quien.classList.remove('entro');
      setTimeout(function () { quien._entro = true; quien.classList.add('entro'); arrancar(); }, ((espera || 0) + 0.75) * 1000);
      setTimeout(function () { if (pista) pista._entro = true; arrancar(); }, ((espera || 0) + 1.7) * 1000);
      pintar(); arrancar();
    },
    revisar: function () { if (medir()) { p = pMeta; pintar(); arrancar(); } }
  };
})();
