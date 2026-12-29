// ====== KNOX, EL ACOMPAÑANTE ======
// Un solo conejo vivo que va contigo por la portada y por Business. El dibujo es de
// knox.js; aqui esta como se mueve y que se le ocurre.
//  - Se para en las lineas del diseno (REPISAS) y salta a otra cuando bajas o
//    subes. Si en un sitio taparia un texto, se lo salta: lo revisa solo.
//  - Es torpe: se resbala, se cuelga de las orejas, se cae, se estrella, estornuda
//    y le dan pataletas (RUTINAS).
//  - Lee la cita de Dune contigo y le da miedo.
//  - Tocarlo lo hace saltar; mucho, lo pone bravo. Con el mouse se agarra y se lanza.
//  - Si cambias de pagina, el salto sigue en la otra (ver barra.js).
//  - En la portada, en el hilo y en la linea de Business le entrega el puesto al Knox
//    de esa escena ("relevo"), asi que siempre se ve uno solo.
// Con movimiento reducido no salta ni se cae: aparece sentado en cada sitio.
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var caja = document.querySelector('.companero'), D = window.Knox;
  if (!caja || !D) return;
  var limitar = D.limitar, suave = D.suave;

  // >>> Como se mueve. G: peso. K: que tan tensa es la linea. C: bajalo para que
  // rebote mas. VMAX: golpe maximo al caer (px/s).
  var G = 3000, K = 1500, C = 17, VMAX = 1150;

  // >>> DONDE SE PARA. en: el elemento. borde: arriba (si no dice), abajo o medio.
  // lado: der (si no dice), izq o centro. tam: tamaño, 1 = --knox; celu: el de celular.
  // raya: el borde del CSS que se dobla con el. canto: lo mismo, entre dos
  // colores planos [arriba, abajo]. mira: hacia donde mira. solo: 'ancho' o
  // 'celu'. fija: la seccion que lo deja clavado en pantalla. relevo: quien tiene
  // su propio Knox. letras: se para encima de esas palabras. viva: el sitio se mueve
  // solo, hay que medirlo siempre. cuando: solo si eso se cumple. llama: salta alla
  // apenas suba a esa altura de la pantalla (0.6 = 60%). hasta: apenas se vea esa otra,
  // se pasa para alla. gesto: la cara que pone al llegar. torpe: lo que le pasa la
  // primera vez que llega (una de RUTINAS). lee: se queda leyendo la cita.
  var TAUPE = '#211B18', ARENA = '#EDE7E4';
  function adentro() { return !window.portada || window.portada.adentro(); }
  function afuera() { return !adentro(); }
  var REPISAS = [
    // Personal
    { en: '.portada__knox', relevo: '.portada__knox', gigante: true, fija: '#hero', cuando: afuera },
    { en: '.intro__title', letras: true, fija: '#hero', cuando: adentro, tam: 0.85, torpe: 'plasta' },
    { en: '.mente__knox', relevo: '.mente__knox', escena: '#mente' },
    { en: '.dial__foto', viva: true, fija: '#obra', cuando: function (l) { return l.el.closest('li').classList.contains('is-on'); }, dentro: 26, tam: 0.85, torpe: 'resbala' },
    { en: '.cita__piso', canto: [TAUPE, ARENA], fija: '.cita', tam: 1.6, celu: 1.25, lee: true },
    { en: '.cierre__cta', raya: 'Top', gesto: 'feliz' },
    // Business
    { en: '#tirador', relevo: '#linea' },
    { en: '.telefono', lado: 'centro', tam: 0.85 },
    { en: '.cine__marco', dentro: 26, tam: 0.85, mira: [-13, 12], torpe: 'plasta' },
    { en: '.lugar .paseo', dentro: 26, tam: 0.85, gesto: 'curioso', solo: 'ancho', torpe: 'resbala' },
    { en: '.plano', dentro: 10, tam: 0.85, gesto: 'curioso', solo: 'celu', torpe: 'resbala' },
    { en: '.hilo', borde: 'medio', canto: [ARENA, TAUPE], solo: 'ancho', torpe: 'resbala' },
    { en: '.hilo li.ia', canto: [ARENA, TAUPE], solo: 'celu' },
    { en: '.enviar', dentro: 18, tam: 0.85, gesto: 'feliz' }
  ];
  // Donde el fondo es arena fijo (Business y el dogma). El resto es taupe, menos
  // la home, que cambia de color con el scroll (data-tema).
  var CLARAS = '.claro, .respuesta';
  // Lo que se mueve solo y tiene su propio color: sobre esto usa esa tinta.
  var VIVAS = [['.dial li.is-on .dial__foto', 'clara'], ['.cita__piso', 'oscura'], ['.enviar', 'oscura']];

  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var home = document.getElementById('home');
  var RAZON = 483 / 489; // alto / ancho del dibujo

  // ---- El cuerpo: dos copias, una por tinta. La linea que lo cruza decide que
  // parte se ve de cada una (positivo y negativo, como en Business). ----
  function hacer(tinta) {
    var copia = document.createElement('div'), cuerpo = document.createElement('div'), svg = window.knox();
    copia.className = 'companero__copia';
    copia.dataset.tinta = tinta;
    cuerpo.className = 'companero__cuerpo';
    cuerpo.appendChild(svg);
    copia.appendChild(cuerpo);
    caja.appendChild(copia);
    return { copia: copia, cuerpo: cuerpo, svg: svg };
  }
  var clara = hacer('clara'), oscura = hacer('oscura');
  var regla = document.createElement('i'); // mide --knox y --m en px
  regla.className = 'companero__regla';
  caja.appendChild(regla);

  // ---- Estado. (rx, ry) es donde van los pies medidos desde la repisa meta: si
  // la repisa se mueve (scroll, una foto que crece), el va con ella. ----
  var fase = 'fuera'; // fuera, posa (en la intro), quieto, agacha, vuela, toca, cava, rutina, agarrado, libre, relevo
  var meta = null, quiere = null;
  var x = 0, y = 0, rx = 0, ry = 0, vx = 0, vy = 0, w = 0, h = 0;
  var t = 0, T = 1, giro = 0, inclina = 0, ang = 0, ang0 = 0, esc = 1, esc0 = 1, sy = 1, hundido = 0;
  var big = 0, vBig = 0, animo = 0;   // bigotes, y hacia donde los lleva el gesto
  var lado = 0, ladea = 0;            // se inclina, con los pies en la linea
  var orejas = new D.Orejas(), pose = 'normal', tCara = 0, tiembla = 0, vistas = '';
  var esconde = 0, vEsconde = 0, escondeA = 0; // cuanto se mete detras de la linea (0 a 1)
  var rutina = null, plan = null, hechas = {}; // la torpeza que esta haciendo, la que viene al caer y las que ya hizo
  var pirueta = false, marea = false, bravo = false; // lo que va a celebrar o a sufrir al caer
  var tapa = false, suelto = false, esperando = false, salto = null;
  var tintaAhora = '', cambio = null, partido = false, telon = null;
  var W = 0, H = 0, barra = 0, m = 0, knox = 0, alto = 0;
  var repisas = [], textos = [], zonas = [], fichas = [];
  var dir = 1, corre = false, antes = 0;

  function tramo(v, a, b) { return limitar((v - a) / (b - a), 0, 1); }
  function sale(p) { return 1 - Math.pow(1 - p, 3); }

  // ---- Medidas ----
  function ultimo(l) { return l.gigante && window.portada ? window.portada.caja() : l.el.getBoundingClientRect(); }
  // Donde van los pies en una repisa, en la ventana y ahora mismo.
  function puesto(l) {
    if (l.piso) return { x: 0, y: H };
    var r = ultimo(l);
    if (l.relevo) return { x: r.left + r.width / 2, y: r.bottom };
    if (l.letras) return { x: r.left + l.cx, y: r.top + l.cy };
    var lado = l.lado === 'centro' ? r.left + r.width / 2
      : l.lado === 'izq' ? Math.max(r.left, m) + l.w / 2 : Math.min(r.right - (l.dentro || 0), W - m) - l.w / 2;
    return { x: lado, y: l.borde === 'abajo' ? r.bottom - (l.raya ? 1 : 0) : l.borde === 'medio' ? r.top + r.height / 2 : r.top };
  }
  function clavada(sel) {
    var el = document.querySelector(sel);
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.top <= 1 && r.bottom > H + 1;
  }
  function choca(a, b, c, d, l) { // hay texto en ese recuadro (en coordenadas de la pagina)?
    return textos.some(function (r) { return r.left < b && r.right > a && r.top < d && r.bottom > c && !(l && l.letras && l.el.contains(r.en)); });
  }
  function libre(l) { return !choca(l.x - l.w / 2 + 3, l.x + l.w / 2 - 3, l.y - l.w * RAZON + 3, l.y - 3, l); }
  function sirve(l) { return l.sirve && (!l.cuando || l.cuando(l)); }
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
      if (!nodo.data.trim() || nodo.parentNode.closest('script, style, noscript, .barra, .menu-overlay, .hero__sticky, .mente__escena, .dial, .cita__escena, .linea, .telefono, #launch, .companero')) continue;
      rango.selectNodeContents(nodo);
      Array.prototype.forEach.call(rango.getClientRects(), function (r) {
        if (r.width) textos.push({ en: nodo.parentNode, left: r.left, right: r.right, top: r.top + s, bottom: r.bottom + s });
      });
    }

    zonas = [];
    function zona(l, a, r, b, tinta) { zonas.push({ l: l, t: a + s, r: r, b: b + s, tinta: tinta }); }
    document.querySelectorAll(CLARAS).forEach(function (el) {
      if (el.closest('.linea')) return;
      var r = el.getBoundingClientRect();
      if (r.width) zona(r.left, r.top, r.right, r.bottom, 'oscura');
    });
    document.querySelectorAll('.hilo').forEach(function (el) { // la mitad de abajo; en celular, el ultimo paso
      var r = (celu ? el.querySelector('.ia') : el).getBoundingClientRect();
      zona(r.left, celu ? r.top : r.top + r.height / 2, r.right, r.bottom, 'clara');
    });

    repisas = [];
    REPISAS.forEach(function (def, i) {
      if (def.solo && def.solo !== (celu ? 'celu' : 'ancho')) return;
      document.querySelectorAll(def.en).forEach(function (el) {
        if (!el.getClientRects().length) return;
        var l = fichas.find(function (f) { return f.i === i && f.el === el; });
        if (!l) { l = Object.assign({ i: i, el: el }, def); fichas.push(l); }
        l.w = l.gigante ? ultimo(l).width : knox * (celu && def.celu || def.tam || 1);
        if (def.dentro) l.dentro = celu ? 8 : def.dentro;
        if (l.letras) { // la mitad del primer renglon
          rango.selectNodeContents(el);
          var suyas = Array.prototype.filter.call(rango.getClientRects(), function (r) { return r.width; }), r0 = el.getBoundingClientRect();
          var cima = Math.min.apply(0, suyas.map(function (r) { return r.top; })), a = Infinity, z = -Infinity;
          suyas.forEach(function (r) { if (r.top < cima + 6) { a = Math.min(a, r.left); z = Math.max(z, r.right); } });
          l.cx = (a + z) / 2 - r0.left;
          l.cy = parseFloat(getComputedStyle(el).fontSize) * 0.2;
        }
        var p = puesto(l);
        l.x = p.x;
        l.y = p.y + s;
        l.sirve = !!(l.fija || l.relevo || l.viva) || libre(l);
        repisas.push(l);
      });
    });
    repisas.sort(function (a, b) { return a.y - b.y; });
  }

  // ---- A cual repisa ir ----
  function movil(l) { return l.fija || l.relevo || l.viva; }
  function cabe(l) {
    if (!sirve(l)) return false;
    var hh = l.w * RAZON, py = movil(l) ? puesto(l).y : l.y - scrollY;
    if (l.gigante) return py > H * 0.3;
    return py - hh > barra - hh * 0.08 && py <= H + 1;
  }
  // Salta cuando la punta de las orejas ya va detras de la barra o medio cuerpo
  // sale por abajo.
  function sigue(l) {
    if (l.piso || !sirve(l)) return false;
    if (l.escena && clavada(l.escena)) return true;
    var hh = l.w * RAZON, py = puesto(l).y;
    if (l.gigante) return py > H * 0.3;
    return py - hh * 0.85 > barra && py - hh * 0.5 < H;
  }
  // Lo que tienes elegido manda: la fila bajo el cursor.
  var senalada = null;
  function elegir() {
    var caben = repisas.filter(cabe);
    if (!caben.length) caben = repisas.filter(sigue); // aunque sea asomado
    if (scrollY + H >= alto - 6 && caben.length) return caben[caben.length - 1]; // el final
    if (scrollY < H * 0.3 && caben[0] && caben[0] === repisas.find(sirve)) return caben[0];
    var llama = caben.find(function (l) { return l.llama && l.y - scrollY < H * l.llama; });
    var pasa = meta && meta.hasta && caben.find(function (l) { return l.en === meta.hasta; });
    if (llama || pasa) return llama || pasa;
    if (meta && sigue(meta)) return meta;
    var ideal = H * (dir > 0 ? 0.8 : 0.45), mejor = null, menos = Infinity;
    caben.forEach(function (l) {
      var py = movil(l) ? puesto(l).y : l.y - scrollY;
      var d = Math.abs(py - ideal) - (l.relevo || l.viva ? 1000 : 0) + Math.random() * 60;
      if (d < menos) { menos = d; mejor = l; }
    });
    return mejor;
  }
  function decidir() {
    if (/fuera|posa|agarrado|libre/.test(fase) || suelto || esperando) return;
    var l = elegir();
    if (!l) { if (meta && meta.cuando && !sirve(meta) && /quieto|rutina|cava/.test(fase)) irseVolando(); return; }
    if (l === meta && !salto) { quiere = l; return; }
    if (l !== quiere || fase === 'quieto' || fase === 'relevo' || !sigue(meta)) ir(l);
  }
  function ir(l) {
    quiere = l;
    if (quieto) { if (l !== meta) aparecer(l); return; }
    if (fase === 'rutina' && !sigue(meta)) cortar();
    if (fase === 'cava') { tapa = false; fase = 'quieto'; }
    if (l.gigante && fase !== 'relevo') { irseVolando(); return; } // el gigante ya esta ahi: el chiquito se va
    if (fase === 'relevo' && meta.gigante) { // sale del ojo: cae del cielo, chiquito
      tomar(true);
      x = puesto(l).x; y = -40;
      ponerAncho(l.w, 1);
      despegar(true);
      return;
    }
    if (fase === 'quieto' || fase === 'relevo') {
      tomar();
      var p = ventana();
      if (p.y < barra + 8 || p.y - h > H) despegar(); // se quedo atras
      else agachar();
    } else if (fase === 'vuela' && meta && !sigue(meta)) despegar(); // cambia de rumbo en el aire
    // Si no, al caer usa el rebote para seguir (ver 'toca').
  }
  // Se va de un salto por arriba y espera afuera a que haya donde pararse.
  function irseVolando() {
    var p = ventana();
    cortar();
    x = p.x; y = p.y;
    meta = null;
    fase = 'libre'; suelto = false; yendose = true;
    vx = (Math.random() < 0.5 ? -1 : 1) * 260; vy = -Math.sqrt(2 * G * Math.max(120, y + h * 0.4));
    gesto('sorpresa');
    arrancar();
  }
  var yendose = false;

  // ---- Relevos ----
  var trajesRelevo = [];
  function relevos(quien) {
    REPISAS.forEach(function (d) {
      var el = d.relevo && document.querySelector(d.relevo);
      if (!el) return;
      if (d.gigante) { if (window.portada) window.portada.mostrar(quien !== 'nadie'); }
      else el.classList.toggle('sin-knox', d.relevo !== quien);
    });
  }
  function relevar() {
    fase = 'relevo';
    relevos(meta.relevo);
    caja.classList.remove('vivo');
    trajesRelevo = meta.gigante ? [] : Array.prototype.slice.call(document.querySelectorAll(meta.relevo + ' .knox'));
    vistas = '';
    pintar();
  }
  function tomar(delOjo) { // vuelve a ser el acompanante, en el mismo sitio
    if (fase !== 'relevo') return;
    fase = 'quieto';
    rx = ry = 0;
    ponerAncho(meta.gigante ? ultimo(meta).width : meta.w, 1);
    if (!meta.gigante) {
      var ojos = getComputedStyle(meta.el);
      mirarA(parseFloat(ojos.getPropertyValue('--mx')) || 0, parseFloat(ojos.getPropertyValue('--my')) || 0);
    }
    relevos(meta.gigante && !delOjo ? 'nadie' : null); // si sale el gigante, que no queden dos
    vistas = '';
    caja.classList.add('vivo');
    pintar();
  }

  // ---- Las caras ----
  // Se hacen con los ojos (data-gesto, en sitio.css), las orejas (POSES, en knox.js),
  // los bigotes y la postura.
  // >>> Para cambiar cuando pone cada cara, busca gesto('...'). El numero es lo
  // que dura en milisegundos; sin numero, se queda hasta el proximo. Lo tercero
  // es la cara que sigue.
  var BIGOTES = { feliz: -10, guino: -6, sorpresa: -12, platos: -20, asustado: -24, asoma: -20, enojado: 14, preocupado: 10, dormido: 12, apretado: 18 };
  var relojGesto, cara = '';
  function gesto(cual, ms, luego) {
    clearTimeout(relojGesto);
    if ((cual || '') !== cara) tCara = 0;
    cara = cual || '';
    // Tambien a los Knox de las escenas: asi el relevo no le cambia la cara.
    [caja, document.querySelector('.mente__knox'), document.getElementById('linea')].forEach(function (el) {
      if (!el) return;
      if (cual) el.dataset.gesto = cual; else delete el.dataset.gesto;
    });
    pose = cual || 'normal';
    if (quieto) { orejas.poner(pose); vistas = ''; if (/quieto|relevo/.test(fase)) pintar(); }
    animo = !quieto && BIGOTES[cual] || 0;
    ladea = !quieto && cual === 'curioso' ? (parseFloat(caja.style.getPropertyValue('--mx')) > 0 ? -7 : 7) : 0;
    if (ms) relojGesto = setTimeout(function () { gesto(luego, luego && 1300); }, ms);
    if (/quieto|relevo/.test(fase) && !quieto) arrancar();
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
      ruta += 'Z';
    }
    trazo.style.fill = color;
    if (l.raya) trazo.style.stroke = 'color-mix(in srgb, ' + (tintaAhora === 'oscura' ? TAUPE : ARENA) + ' ' + Math.min(60, Math.abs(d) * 5).toFixed(0) + '%, ' + cuerda.color + ')';
    trazo.setAttribute('d', ruta);
    lienzo.style.display = 'block';
    lienzo.style.transform = 'translateY(' + (l.raya ? py + 0.5 : py).toFixed(2) + 'px)';
  }
  function golpear(fuerza) { // un golpe en donde este parado (0 a 1)
    if (cuerda.l) { cuerda.x = ventana().x; cuerda.v += 900 * fuerza; }
    if (meta && meta.relevo === '#linea' && window.lineaViva) window.lineaViva.golpe(fuerza);
    if (meta && meta.gigante && window.portada) window.portada.golpe(fuerza);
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
    escondeA = 0; tapa = false; tiembla = 0;
    tensar(meta);
    arrancar();
  }
  // En la linea de Business no se para encima: flota, medio cuerpo a cada lado.
  function calado() {
    return meta.relevo === '#linea' && window.lineaViva ? Math.max(0, puesto(meta).y - window.lineaViva.y()) : 0;
  }
  function despegar(cielo) {
    var p = cielo ? { x: x, y: y } : ventana(), aire = fase === 'vuela', mismo = quiere === meta, ancho = w * esc;
    if (cuerda.l) cuerda.v = -260;
    meta = quiere;
    ponerAncho(meta.w, ancho ? ancho / meta.w : 1);
    escondeA = esconde = vEsconde = 0; tapa = false; tiembla = 0;
    var a = puesto(meta), cae = !!cielo;
    if (cielo) { p.y = Math.min(p.y, 0); }
    else if (p.y < barra + 8) { cae = true; p.y = barra * 0.6; p.x = a.x + limitar(p.x - a.x, -w, w); } // entra por arriba
    else if (p.y - h > H) { p.y = H + h; p.x = a.x + limitar(p.x - a.x, -2 * w, 2 * w); }                // o por abajo
    rx = p.x - a.x;
    ry = p.y - a.y;
    hundido = calado();

    var s = salto || {}, tope = Math.min(p.y, a.y) - barra - h * 0.7;
    var sube = s.alto || w * (0.6 + Math.random() * 0.35) + Math.abs(rx) * 0.1;
    if (!s.alto || !mismo) sube = Math.max(p.y - h * 0.8 < barra ? 6 : 26, Math.min(sube, tope));
    var baja = -(ry + hundido);
    trayecto(cae ? 0 : aire && baja > 40 ? vy : -Math.sqrt(2 * G * (Math.max(0, -baja) + sube)));
    var hacia = Math.abs(rx) > 4 ? (rx < 0 ? 1 : -1) : Math.random() < 0.5 ? 1 : -1;
    // La primera vez que llega a algunos sitios le sale mal.
    plan = null;
    if (!mismo && meta.torpe && !hechas[meta.i]) plan = meta.torpe;
    if (bravo) plan = 'plasta';
    giro = s.vuelta || (!mismo && T > 0.78 && plan !== 'plasta') ? 360 * hacia : 0;
    if (giro) pirueta = true;
    if (!mismo && /curioso|asustado|asoma|tapado|preocupado/.test(caja.dataset.gesto)) gesto();
    if (plan === 'plasta') { gesto('platos'); giro = 0; }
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
    orejas.golpe(vy * 0.22, vy * 0.3, -vy / 420);
    tensar(meta);
    if (meta.relevo === '#linea' && window.lineaViva) window.lineaViva.golpe(vy / VMAX);
    if (meta.gigante && window.portada) window.portada.golpe(vy / VMAX);
    if (plan === 'plasta' && !hundido) { hechas[meta.i] = true; plan = null; empezar('plasta'); }
  }
  function sentar() {
    fase = 'quieto';
    ry = vx = vy = ang = 0;
    if (suelto) { // lo lanzaron: se queda un momento, le da rabia y vuelve a su puesto
      if (marea) { marea = false; bravo = true; empezar('reclama'); return; }
      gesto('harto');
      relojVuelve = setTimeout(regresar, 620);
      return;
    }
    rx = 0;
    if (quiere && quiere !== meta) { ir(quiere); return; }
    if (plan) { var que = plan; plan = null; hechas[meta.i] = true; if (puede(que)) { empezar(que); return; } }
    ponerCara();
    if (meta.relevo) relevar();
    if (meta.lee) leer();
    descansar();
  }
  function regresar() {
    suelto = false; pirueta = true; bravo = false;
    gesto();
    medir();
    var l = elegir() || meta;
    if (!l || l.piso) return;
    if (l.gigante) { irseVolando(); return; }
    if (meta.piso) { quiere = l; despegar(); } else ir(l);
  }
  function ponerCara() { // al llegar: para donde mira y que cara hace
    if (meta.lee && !quieto) { pirueta = marea = false; nivel = ''; return; } // la cara se la pone la cita (leer)
    if (meta.mira) mirarA(meta.mira[0], meta.mira[1]);
    else if (quieto || !raton) mirarA(-11, 6);
    var cual = marea ? 'mareado' : meta.gesto || (pirueta && 'feliz');
    if (cual) gesto(cual, marea ? 1700 : 1300, cual === 'curioso' && 'feliz');
    else if (cara && !meta.lee) gesto();
    pirueta = marea = false;
  }
  var relojVuelve;

  // ---- LAS RUTINAS: las torpezas ----
  // Cada una mueve (rx, ry, ang) desde su puesto, segundo a segundo, y devuelve true
  // cuando acaba. forma: que tan estirado (1 = normal). r.d: hacia que lado.
  var forma = 1;
  function cadaVez(r, cuando, que) { // una sola vez, al llegar a ese segundo
    if (r.t >= cuando && !r[cuando]) { r[cuando] = true; que(); }
  }
  var RUTINAS = {
    // Pisa y se le va la linea: patina, hace equilibrio y te mira con pena.
    resbala: function (r) {
      var q = r.t;
      cadaVez(r, 0.01, function () { gesto('platos'); mirarA(r.d * 12, 8); vBig -= 500; });
      rx = r.d * r.lejos * sale(tramo(q, 0.04, 0.85));
      if (q < 0.85) ang = -r.d * 27 * Math.sin(Math.PI / 2 * tramo(q, 0, 0.22)) * (1 - 0.3 * tramo(q, 0.5, 0.85));
      else ang = -r.d * 19 * Math.cos((q - 0.85) * 9.5) * (1 - tramo(q, 0.85, 2.05));
      forma = q < 0.12 ? 0.9 : q > 1.95 && q < 2.08 ? 0.84 : 1;
      cadaVez(r, 0.95, function () { gesto('asustado'); mirarA(0, 14); });
      cadaVez(r, 2.05, function () { gesto('harto'); mirarA(0, 0); });
      return q > 3;
    },
    // Se va por la linea, queda colgado de las orejas y se le sueltan de a una.
    cuelga: function (r, dt) {
      var q = r.t, g;
      cadaVez(r, 0.01, function () { gesto('platos'); mirarA(0, 14); });
      if (q < 0.42) { rx = r.d * w * 0.45 * sale(q / 0.42); ang = -r.d * 20 * Math.sin(Math.PI * q / 0.42); return false; }
      cadaVez(r, 0.42, function () { r.x = rx; r.rapido = 0; r.th = 0; r.vth = r.d * 1.5; pose = 'colgado'; tapa = false; });
      if (q < 3.35) {
        var hasta = h * (q < 0.6 ? tramo(q, 0.42, 0.6) * tramo(q, 0.42, 0.6) * 1.02 : 0.96 + 0.05 * Math.exp(-(q - 0.6) * 5) * Math.cos((q - 0.6) * 24));
        g = q > 2.6 ? r.d * 0.2 : 0; // con una sola oreja queda ladeado
        r.vth += (-22 * (r.th - g) - 0.9 * r.vth) * dt; r.th += r.vth * dt;
        ang = r.th / Math.PI * 180;
        rx = r.x - Math.sin(r.th) * h / 2 + (q > 2.6 ? r.d * w * 0.1 * tramo(q, 2.6, 2.8) : 0);
        ry = hasta - (1 - Math.cos(r.th)) * h / 2;
        cadaVez(r, 0.62, function () { gesto('asustado'); pose = 'colgado'; golpear(0.5); });
        cadaVez(r, 1.35, function () { mirarA(0, -14); });
        cadaVez(r, 1.95, function () { mirarA(0, 0); });
        cadaVez(r, 2.6, function () { pose = r.d > 0 ? 'cuelgaIzq' : 'cuelgaDer'; mirarA(-r.d * 12, -14); r.vth += r.d * 1.2; golpear(-0.3); });
        return false;
      }
      cadaVez(r, 3.35, function () { gesto('platos'); golpear(-0.6); mirarA(0, 14); });
      r.rapido += G * 0.8 * dt; ry += r.rapido * dt; ang *= 0.97; vy = r.rapido;
      if (puesto(meta).y + ry - h < H + 30) return false;
      if (!r.espera) r.espera = q;
      if (q < r.espera + 0.7) return false;
      quiere = meta; plan = 'plasta'; x = puesto(meta).x; y = -20; bravo = true; // vuelve a caer, del cielo
      gesto('platos'); rutina = null; despegar(true); bravo = false;
      return false;
    },
    // Cae y queda como una arepa. Se despega, ve conejitos y se sacude.
    plasta: function (r) {
      var q = r.t;
      cadaVez(r, 0.001, function () { gesto('apretado'); pose = 'plano'; golpear(1.1); ang = 0; });
      forma = q < 0.62 ? 0.13 : q < 0.76 ? 0.09 : q < 1.02 ? 1.3 : 1;
      ry = q < 0.76 ? 0 : -h * 0.42 * Math.sin(Math.PI * tramo(q, 0.8, 1.16));
      cadaVez(r, 0.78, function () { gesto('sorpresa'); sy = 0.5; orejas.golpe(-300, -300, 5); });
      cadaVez(r, 1.16, function () { gesto('mareado'); golpear(0.35); orejas.golpe(160, 220, -1.4); });
      ang = q < 1.16 ? 0 : q < 2.55 ? 8 * Math.sin((q - 1.16) * 5.4) : q < 2.95 ? 13 * Math.sin((q - 2.55) * 47) * (1 - tramo(q, 2.8, 2.95)) : 0;
      cadaVez(r, 2.55, function () { gesto('apretado'); });
      cadaVez(r, 2.95, function () { gesto('harto'); mirarA(0, 0); });
      if (bravo && q > 3.4) { bravo = false; rutina = null; empezar('pataleta'); return false; }
      return q > 3.7;
    },
    // Bravo: le echa humo la cabeza y patea la linea.
    pataleta: function (r) {
      var q = r.t, n = 5, uno = 0.27, k = Math.floor((q - 0.35) / uno), p = (q - 0.35) / uno - k;
      cadaVez(r, 0.01, function () { gesto('enojado'); mirarA(0, 2); });
      if (q > 0.35 && k < n) {
        ry = -h * 0.2 * Math.sin(Math.PI * p);
        ang = (k % 2 ? 1 : -1) * 7 * Math.sin(Math.PI * p);
        forma = p < 0.18 && k > 0 ? 0.8 : 1.05;
        if (r.k !== k) { r.k = k; if (k > 0) { golpear(0.55); vBig += 260; orejas.golpe(70, 90, -0.8); } }
      } else if (k >= n) { ry = 0; ang = 0; if (!r.fin) { r.fin = true; golpear(0.7); } }
      return q > 0.35 + n * uno + 1.1;
    },
    // Lo lanzaron: queda viendo conejitos y despues reclama.
    reclama: function (r) {
      var q = r.t;
      cadaVez(r, 0.01, function () { gesto('mareado'); });
      ang = q < 1.4 ? 8 * Math.sin(q * 5.6) : 0;
      if (q < 1.5) return false;
      rutina = null; empezar('pataleta');
      return false;
    },
    estornuda: function (r) {
      var q = r.t;
      cadaVez(r, 0.01, function () { gesto('curioso'); mirarA(0, -8); });
      cadaVez(r, 0.5, function () { gesto('harto'); mirarA(0, -12); });
      forma = q < 0.45 ? 1 + 0.06 * Math.sin(Math.PI * q / 0.45) : q < 1.12 ? 1 + 0.15 * sale(tramo(q, 0.5, 1.05)) : q < 1.3 ? 0.66 : 1;
      ang = q < 0.5 ? 0 : q < 1.12 ? -r.d * 11 * sale(tramo(q, 0.5, 1.05)) : r.d * 24 * (1 - tramo(q, 1.12, 1.6));
      cadaVez(r, 1.12, function () { gesto('apretado'); vBig -= 1500; golpear(0.8); orejas.golpe(-420, -520, 3); if (meta.gigante) golpear(1); });
      rx = -r.d * w * 0.34 * (q < 1.12 ? 0 : q < 2.2 ? sale(tramo(q, 1.12, 1.4)) : 1 - suave(tramo(q, 2.2, 2.6)));
      cadaVez(r, 1.6, function () { gesto('platos'); mirarA(-12, 0); });
      cadaVez(r, 2, function () { mirarA(12, 0); });
      return q > 2.7;
    },
    // Se le cae una oreja en la cara. La sopla, se le vuelve a caer y se sacude.
    oreja: function (r) {
      var q = r.t;
      cadaVez(r, 0.01, function () { gesto(); pose = 'oreja'; mirarA(11, -10); });
      cadaVez(r, 0.75, function () { gesto('curioso'); pose = 'oreja'; });
      cadaVez(r, 1.25, function () { gesto(); pose = 'sorpresa'; });
      forma = q > 1.12 && q < 1.3 ? 0.88 : 1;
      cadaVez(r, 1.85, function () { gesto('harto'); pose = 'oreja'; mirarA(0, 0); });
      cadaVez(r, 2.95, function () { gesto('apretado'); });
      ang = q > 2.95 && q < 3.45 ? 14 * Math.sin((q - 2.95) * 44) : 0;
      cadaVez(r, 3.45, function () { gesto('feliz'); });
      return q > 4.2;
    }
  };
  D.POSES.plano = { i: [-88, 0, 0, 1.15], d: [88, 0, 0, 1.15] };
  D.POSES.colgado = { i: [4, 0, -152, 1.16, 0.74], d: [-4, 0, 152, 1.16, 0.74] };
  D.POSES.cuelgaIzq = { i: [4, 0, -152, 1.22, 0.74], d: [64, 70, 0, 1] };
  D.POSES.cuelgaDer = { i: [-64, -70, 0, 1], d: [-4, 0, 152, 1.22, 0.74] };
  D.POSES.oreja = { i: [-2, 0, 0, 1.02], d: [-3, 0, -176, 1.42, 0.14] };

  // Cuanto se puede correr por la linea sin pisar un texto ni salirse.
  function trecho(d) {
    if (meta.piso || meta.letras) return 0;
    var p = puesto(meta), r = meta.el.getBoundingClientRect(), paso = w * 0.2, q = 0;
    var a = Math.max(r.left, m) + w * 0.4, b = Math.min(r.right, W - m) - w * 0.4;
    while (q < w * 2.6) {
      var nx = p.x + d * (q + paso);
      if (nx < a || nx > b || (!movil(meta) && choca(nx - w * 0.75, nx + w * 0.75, p.y + scrollY - h, p.y + scrollY - 3))) break;
      q += paso;
    }
    return q;
  }
  function puede(cual) {
    if (quieto || !meta || meta.piso) return false;
    if (cual === 'resbala') return Math.max(trecho(-1), trecho(1)) > w * 0.7;
    if (cual === 'cuelga') { // que haya aire debajo
      var p = puesto(meta);
      return !movil(meta) && !!(meta.raya || meta.canto) && !meta.lee && p.y + h * 1.15 < H && !choca(p.x - w * 1.2, p.x + w * 1.2, p.y + scrollY + 4, p.y + scrollY + h * 1.2);
    }
    return true;
  }
  function empezar(cual) {
    var iz = trecho(-1), de = trecho(1);
    rutina = { cual: cual, t: 0, d: de > iz ? 1 : -1, lejos: Math.max(iz, de) };
    if (cual === 'cuelga' && !rutina.lejos) rutina.d = -1;
    fase = 'rutina';
    clearTimeout(relojJuego);
    if (cual !== 'plasta') tensar(meta);
    arrancar();
  }
  function cortar() { // se acabo la rutina, por las buenas o por las malas
    rutina = null;
    if (fase === 'rutina') fase = 'quieto';
    forma = 1; tiembla = 0;
    if (/plano|colgado|cuelga|oreja/.test(pose)) pose = cara || 'normal';
  }
  function terminar() {
    cortar();
    ang = 0; ry = 0;
    if (suelto) { regresar(); return; }
    if (quiere && quiere !== meta && sigue(quiere)) { ir(quiere); return; }
    if (Math.abs(rx) > 3) { quiere = meta; salto = { alto: h * 0.42 }; gesto(); agachar(); return; }
    rx = 0;
    ponerCara();
    if (meta.relevo) relevar();
    if (meta.lee) leer();
    descansar();
  }

  function paso(dt) {
    var k, antesX = rx, antesY = ry;
    if (fase !== 'rutina') forma = 1;
    t += dt;
    tCara += dt;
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
          else if (vy > -75 && Math.abs(vx) < 60 || meta.gigante && vy > -260) sentar();
          else botar();
        }
      }
    } else if (fase === 'rutina') {
      rutina.t += dt;
      if (RUTINAS[rutina.cual](rutina, dt)) terminar();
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
    else if (fase === 'quieto' && (escondeA || esconde > 0.002)) { // se mete detras de la linea y se asoma
      vEsconde += (210 * (escondeA - esconde) - 21 * vEsconde) * dt;
      esconde = Math.max(0, esconde + vEsconde * dt);
      if (!escondeA && esconde < 0.003) { esconde = vEsconde = 0; }
      tapa = esconde > 0;
      ry = esconde * h;
    }

    // Las orejas se quedan atras de lo que haga el cuerpo.
    var ovx = /vuela|libre|agarrado/.test(fase) ? vx : fase === 'rutina' ? (rx - antesX) / dt : 0;
    var ovy = /vuela|libre|agarrado/.test(fase) ? vy : fase === 'rutina' ? limitar((ry - antesY) / dt, -900, 900) : 0;
    var s = Math.sin, e = null;
    if (cara === 'mareado') e = { i: [15 * s(tCara * 7), 22 * s(tCara * 7 - 1), 0, 0], d: [15 * s(tCara * 7 + 0.6), 22 * s(tCara * 7 - 0.4), 0, 0] };
    else if (/asustado|asoma|tapado/.test(cara)) e = { i: [2.6 * s(tCara * 74), 3 * s(tCara * 61), 0, 0], d: [2.6 * s(tCara * 68), 3 * s(tCara * 79), 0, 0] };
    else if (cara === 'dormido') e = { i: [-4 * s(tCara * 2.1), 0, 0, 0], d: [4 * s(tCara * 2.1), 0, 0, 0] };
    else if (cara === 'enojado') e = { i: [2 * s(tCara * 50), 0, 0, 0], d: [2 * s(tCara * 47), 0, 0, 0] };
    orejas.mover(dt, pose, ovx, ovy, e);

    if (cuerda.l) {
      if (cuerda.l === meta && (fase === 'toca' || fase === 'agacha')) { cuerda.d = ry; cuerda.v = vy; }
      else {
        cuerda.v += (-2800 * cuerda.d - 9 * cuerda.v) * dt;
        cuerda.d += cuerda.v * dt;
        if (Math.abs(cuerda.d) < 0.25 && Math.abs(cuerda.v) < 14 && fase !== 'rutina') cuerda.l._fin = true;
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
    if (yendose) { // se fue de la pantalla
      if (y < -10 || y - h > H) {
        yendose = false; ang = 0; vx = vy = 0; gesto();
        var l0 = repisas.find(function (r) { return r.gigante && cabe(r); });
        if (l0) { meta = quiere = l0; relevar(); descansar(); }
        else { fase = 'fuera'; entra = true; caja.classList.remove('vivo'); setTimeout(function () { if (fase === 'fuera') llegar(); }, 400); }
      }
      return;
    }
    if (x < w / 2 || x > W - w / 2) { x = limitar(x, w / 2, W - w / 2); vx *= -0.72; vBig += vx; orejas.golpe(vx / 6, 0, 0); }
    if (y - h < barra) { y = barra + h; vy = Math.abs(vy) * 0.45; }
    if (vy <= 0) return;
    var l = repisas.find(function (r) {
      var py = r.y - scrollY, c = r.el.getBoundingClientRect();
      return !movil(r) && !r.solo && y0 <= py && y >= py && x > c.left && x < c.right;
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
  var vivas = [];
  function mirarVivas() {
    vivas = [];
    VIVAS.forEach(function (v) {
      document.querySelectorAll(v[0]).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width && r.bottom > 0 && r.top < H) vivas.push({ l: r.left, r: r.right, a: r.top, b: r.bottom, tinta: v[1] });
      });
    });
  }
  function tintaEn(px, py) {
    var c = window.cortina; // la transicion entre paginas: del lado viejo, la tinta vieja
    if (c && !c.nueva(px, py)) return c.linea === null ? c.tinta || 'clara' : py < c.linea ? 'oscura' : 'clara';
    var l = window.lineaViva, fin = l && l.fin();
    if (l && py < fin) return py < l.y() ? 'oscura' : 'clara';
    var tinta = base(), d = py + scrollY;
    zonas.forEach(function (z) { if (px >= z.l && px < z.r && d >= z.t && d < z.b) tinta = z.tinta; });
    vivas.forEach(function (z) { if (px >= z.l && px < z.r && py >= z.a && py < z.b) tinta = z.tinta; });
    return tinta;
  }
  function frontera(px, a, b) { // la linea que lo cruza entre a y b
    var cortes = [];
    zonas.forEach(function (z) { cortes.push(z.t - scrollY, z.b - scrollY); });
    vivas.forEach(function (z) { cortes.push(z.a, z.b); });
    if (window.lineaViva) cortes.push(window.lineaViva.y(), window.lineaViva.fin());
    if (window.cortina && window.cortina.linea !== null) cortes.push(window.cortina.linea);
    return cortes.find(function (c) { return c > a && c < b && tintaEn(px, c - 1) !== tintaEn(px, c + 1); });
  }
  function ver(c, desde, hasta) { // la parte del cuerpo que se ve de esa copia
    var lados = (-140 * Math.max(1, esc)).toFixed(0) + '% '; // cuando viene del gigante, el cuerpo se sale mas de su caja
    c.copia.style.visibility = desde === null ? 'hidden' : '';
    if (desde !== null) c.copia.style.clipPath = 'inset(' + desde.toFixed(2) + 'px ' + lados + hasta.toFixed(2) + 'px ' + lados + ')';
  }
  function vestirse() {
    var quienes = fase === 'relevo' ? trajesRelevo : [clara.svg, oscura.svg];
    if (!quienes.length) return;
    var F = D.forma(orejas), clave = F.cuerpo + big.toFixed(1);
    if (clave !== vistas) { vistas = clave; quienes.forEach(function (s) { D.vestir(s, F, big); }); }
    if (!quieto) quienes.forEach(function (s) { D.marcas(s, cara, tCara); });
  }
  function pintar() {
    vestirse();
    if (fase === 'relevo') { pintarCuerda(); return; }
    var p = ventana();
    x = p.x;
    y = p.y;
    mirarVivas();
    var nervios = tiembla && !quieto ? Math.sin(tCara * 71) * tiembla * w : 0;
    // Sentado viaja con la pagina (absolute): el scroll no lo despega de la linea.
    var pega = fase === 'quieto' && meta && !meta.piso && !meta.viva && !(meta.fija && clavada(meta.fija));
    caja.style.position = pega ? 'absolute' : 'fixed';
    caja.style.transform = 'translate(' + (x - w / 2 + nervios).toFixed(2) + 'px,' + (y - h + (pega ? scrollY : 0)).toFixed(2) + 'px)';
    var c = h * esc / 2, sx = 1 + (1 - sy) * 0.75;
    var como = 'translateY(' + -c + 'px) rotate(' + ang.toFixed(2) + 'deg) translateY(' + c + 'px) skewX(' + lado.toFixed(2) + 'deg) scale(' + (sx * esc).toFixed(4) + ',' + (sy * esc).toFixed(4) + ')';
    clara.cuerpo.style.transform = oscura.cuerpo.style.transform = como;

    var tam = h * esc * sy, cima = y - tam, arriba, abajo, corte;
    if (telon !== null) { arriba = 'oscura'; abajo = 'clara'; corte = telon; }
    else if (/vuela|agarrado|libre|toca|rutina/.test(fase) || (meta && meta.relevo === '#linea')) {
      arriba = tintaEn(x, cima + 1);
      abajo = tintaEn(x, y - 1);
      corte = arriba === abajo ? undefined : frontera(x, cima, y);
      if (corte === undefined) abajo = arriba;
    } else arriba = abajo = tintaEn(x, y - ry - 4);
    if (arriba === abajo) {
      if (window.cortina || partido) cambio = null; // la linea ya lo pinto al cruzarlo
      else if (tintaAhora && tintaAhora !== arriba && !quieto) cambio = { de: tintaAhora, p: 0 };
      partido = false;
      tintaAhora = arriba;
      if (cambio) { arriba = cambio.de; corte = y - tam * suave(cambio.p) * 1.02; if (!corre) arrancar(); }
    } else { tintaAhora = abajo; cambio = null; partido = true; }
    var lejos = 300 * Math.max(1, esc), fondo = tapa ? Math.max(0, ry) : -lejos;
    var A = arriba === 'clara' ? clara : oscura, B = A === clara ? oscura : clara;
    if (arriba === abajo) { ver(A, -lejos, fondo); ver(B, null); }
    else {
      var local = limitar(corte - (y - h), -lejos, h + lejos);
      ver(A, -lejos, Math.max(fondo, h - local));
      ver(B, local, fondo);
    }
    pintarCuerda();
  }

  // ---- El motor: solo corre mientras algo se mueve ----
  function cuadro(ahora) {
    var dt = Math.min(0.034, antes ? (ahora - antes) / 1000 : 0.016), n = Math.max(1, Math.ceil(dt / 0.004)), i;
    antes = ahora;
    for (i = 0; i < n; i++) paso(dt / n);
    pintar();
    if (cuerda.l && cuerda.l._fin) { cuerda.l._fin = false; destensar(); }
    var gira = fase === 'relevo' && !trajesRelevo.length ? false : D.conMarcas[cara] || tiembla || /asoma|tapado/.test(cara) || orejas.movio > 2 || Math.abs(big - animo) > 0.2 || Math.abs(vBig) > 4;
    if (/agacha|vuela|toca|cava|rutina|agarrado|libre/.test(fase) || cuerda.l || cambio || gira || Math.abs(sy - 1) > 0.003 || Math.abs(esconde - escondeA) > 0.002 || (fase === 'quieto' && Math.abs(lado - ladea) > 0.05)) requestAnimationFrame(cuadro);
    else { corre = false; antes = 0; }
  }
  function arrancar() {
    if (!corre && !quieto) { corre = true; antes = 0; requestAnimationFrame(cuadro); }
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
    if (l.lee) gesto('asustado');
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
  function mirarPunto(px, py) {
    var p = ventana(), dx = px - p.x, dy = py - (p.y - h * 0.2);
    var d = Math.hypot(dx, dy) || 1, cuanto = Math.min(16, d / 12);
    mirarA(dx / d * cuanto, dy / d * cuanto);
  }
  addEventListener('pointermove', function (e) {
    despertar();
    if (!raton || quieto || fase !== 'quieto' || meta.mira || meta.lee) return;
    mirarPunto(e.clientX, e.clientY);
  }, { passive: true });

  // ---- Lee la cita contigo ----
  // La cita se prende palabra por palabra (sitio.js avisa con el evento 'lectura'). El va
  // leyendo con los ojos cada vez mas abiertos; cuando entiende lo que dice, se asusta, se
  // mete detras de la linea y solo sale cuando llega la respuesta. Si va por el aire, lee
  // igual, con la misma cara.
  var lectura = { p: 0, x: 0, y: 0 }, nivel = '';
  document.addEventListener('lectura', function (e) {
    lectura = e.detail;
    if (fase === 'quieto' && meta && meta.lee) leer();
    else if (!quieto && /vuela|toca/.test(fase) && (quiere || meta || {}).lee && lectura.p > 0.02 && lectura.p < 1) {
      var susto = lectura.p < 0.7 ? 'platos' : 'asustado';
      if (cara !== susto) gesto(susto);
      mirarPunto(lectura.x, lectura.y);
    }
  });
  function leer() {
    if (quieto) return;
    var p = lectura.p, n = p < 0.42 ? 'lee' : p < 0.7 ? 'duda' : p < 0.9 ? 'miedo' : p < 1.12 ? 'panico' : p < 1.3 ? 'asoma' : 'valiente';
    if (p < 1) mirarPunto(lectura.x, lectura.y);
    if (n === nivel) return;
    var venia = nivel;
    nivel = n;
    tiembla = n === 'miedo' ? 0.012 : n === 'panico' ? 0.02 : n === 'asoma' ? 0.012 : 0;
    escondeA = n === 'panico' ? 0.42 : n === 'asoma' ? 0.3 : 0;
    if (n === 'lee') gesto('sorpresa');
    if (n === 'duda') gesto('platos');
    if (n === 'miedo') { gesto('asustado'); orejas.golpe(0, 0, 4); }
    if (n === 'panico') { gesto('tapado'); mirarA(0, 0); }
    if (n === 'asoma') { gesto('asoma'); mirarA(-6, 12); }
    if (n === 'valiente') {
      if (/panico|asoma|miedo/.test(venia)) { // se arma de valor
        esconde = 0; tapa = false; ry = 0;
        empezar('pataleta');
      } else gesto('feliz', 1300);
    }
    arrancar();
  }

  // ---- Jugar solo: cada rato se le ocurre algo y, si nadie se mueve, se duerme ----
  var relojJuego, gracias = 0, duerme = false;
  // >>> Las que hace estando quieto. El orden cambia en cada visita.
  var OCURRENCIAS = ['estornuda', 'oreja', 'resbala', 'cuelga', 'cava', 'guino', 'paseo', 'vuelta'].map(function (g) { return [Math.random(), g]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (a) { return a[1]; });
  function descansar() {
    clearTimeout(relojJuego);
    if (quieto || (meta && meta.gigante)) return;
    relojJuego = setTimeout(jugar, 3600 + Math.random() * 3200);
  }
  function jugar() {
    if (!/quieto|relevo/.test(fase) || suelto || (meta && (meta.lee || meta.gigante))) return;
    if (document.hidden || document.querySelector('.menu-overlay:not([hidden])')) { descansar(); return; }
    var p = ventana();
    if (p.y < barra || p.y - h > H) return; // no se ve
    if (gracias > 5) { duerme = fase === 'quieto'; if (duerme) { gesto('dormido'); mirarA(0, 4); } return; }
    if (fase === 'relevo') tomar();
    medir();
    var cual;
    for (var i = 0; i < OCURRENCIAS.length; i++) { // la primera que se pueda aqui, y pasa al final de la fila
      cual = OCURRENCIAS.shift();
      OCURRENCIAS.push(cual);
      if (cual === 'cava' ? !movil(meta) : cual === 'paseo' ? otras().length : puede(cual)) break;
    }
    gracias++;
    if (RUTINAS[cual]) { empezar(cual); return; }
    if (cual === 'cava') { fase = 'cava'; t = 0; tapa = true; arrancar(); return; }
    var opciones = cual === 'paseo' ? otras() : [], otra = opciones[Math.floor(Math.random() * opciones.length)] || null;
    salto = cual === 'guino' ? { alto: h * 0.5 } : { alto: h * 1.4, vuelta: true };
    if (cual === 'guino') gesto('guino', 1100);
    quiere = otra || meta;
    agachar();
  }
  function otras() { return repisas.filter(function (l) { return l !== meta && !movil(l) && !l.lee && cabe(l); }); }
  function despertar() {
    gracias = 0;
    if (!duerme) return;
    duerme = false;
    gesto('platos', 900);
    if (fase === 'quieto') { salto = { alto: h * 0.6 }; quiere = meta; agachar(); }
  }

  // ---- Tocarlo, agarrarlo y lanzarlo ----
  var agarre = null, racha = 0, ultimoToque = 0;
  function saltito() { // cada toque seguido lo manda mas alto; al quinto se pone bravo
    var ahora = performance.now();
    racha = ahora - ultimoToque < 1400 ? racha + 1 : 1;
    ultimoToque = ahora;
    if (fase === 'relevo') tomar();
    if (racha >= 5) {
      racha = 0;
      if (fase === 'quieto' && !suelto) { empezar('pataleta'); return; }
    }
    if (fase === 'rutina') { if (/plasta|cuelga/.test(rutina.cual)) return; cortar(); }
    gesto(racha > 2 ? 'sorpresa' : 'feliz', 1400);
    escondeA = 0;
    salto = { alto: Math.min(h * (0.7 + Math.min(4, racha) * 0.45), Math.max(h * 0.35, ventana().y - barra - h * 1.05)), vuelta: racha > 1 };
    if (fase === 'quieto' && !suelto) { quiere = meta; agachar(); }
    else if (/cava|vuela|toca/.test(fase) && !suelto) { salto.vuelta = salto.vuelta || fase === 'vuela'; brincar(); }
    else salto = null;
  }
  caja.addEventListener('pointerdown', function (e) {
    if (e.button || quieto || yendose) return;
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
      cortar();
      fase = 'agarrado';
      x = p.x; y = p.y; vx = vy = giro = 0; tapa = suelto = false; salto = null; esc = esc0 = 1; escondeA = esconde = 0; plan = null;
      caja.classList.add('agarrado');
      gesto('platos');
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
    marea = Math.hypot(vx, vy) > 1100;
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
    if (fase === 'libre' && !yendose) y -= d;
    if (fase === 'vuela' && Math.abs(d) > H / 2) { // la pagina salto (una recarga, por ejemplo): el sigue donde iba
      var a = puesto(meta);
      rx = x - a.x; ry = y - a.y;
      trayecto(vy);
    }
    despertar();
    if (fase === 'quieto' && meta && (meta.fija || meta.viva)) pintar();
    if (!rapido) decidir();
    clearTimeout(relojScroll);
    relojScroll = setTimeout(function () { medir(); decidir(); if (fase === 'quieto') pintar(); if (/quieto|relevo/.test(fase)) descansar(); }, 120);
  }, { passive: true });

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || !e.target.closest) return;
    var cta = e.target.closest('.cierre__cta, .enviar');
    if (cta && !cta.contains(e.relatedTarget)) {
      gesto('feliz', 1600);
      if (fase === 'quieto' && meta.el === cta && !quieto) { salto = { alto: h * 0.6 }; quiere = meta; agachar(); }
    }
    // Le pasas el cursor por encima y te sonrie.
    if (/quieto|relevo/.test(fase) && e.target.closest('.companero, .mente__knox, #tirador') && !caja.dataset.gesto) gesto('feliz', 1300);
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
  document.addEventListener('idioma', function () { if (fase !== 'fuera' && !(meta && meta.lee)) gesto('guino', 1100); reacomodar(); });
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
    if (enElOjo()) return; // la camara ya se le metio por el ojo: ese no salta
    if (fase === 'relevo') tomar();
    if (fase === 'rutina') cortar();
    if (fase !== 'quieto' || suelto) return;
    esperando = true;
    agachar();
    setTimeout(function () { esperando = false; if (window.portada && !(meta && meta.gigante)) window.portada.mostrar(true); }, 1500);
  });
  function enElOjo() { return fase === 'relevo' && meta && meta.gigante && window.portada && !window.portada.arriba(); }
  function irse() {
    if (fase === 'fuera') return;
    if (enElOjo()) { try { sessionStorage.removeItem('knox'); } catch (e) {} return; }
    tomar();
    if (meta && meta.gigante && window.portada) window.portada.irse();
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
    if (fase !== 'fuera') { cortar(); llegar(rastro()); }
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
    // A la portada llega creciendo: el gigante no aparece hasta que el cae.
    relevos(l.gigante ? 'nadie' : null);
    var p = puesto(l);
    meta = null;
    quiere = l;
    fase = 'quieto';
    x = desde ? desde.x : p.x;
    y = desde ? desde.y : 0;
    ponerAncho(desde ? desde.w : l.gigante ? knox : l.w, 1);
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
      relevos('nadie');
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
    mirar: function (px, py) { if (fase === 'quieto') mirarPunto(px, py); },
    hacer: function (cual) { if (fase === 'relevo') tomar(); if (fase === 'quieto' && !suelto && puede(cual)) empezar(cual); },
    celebrar: function () { if (fase === 'quieto' && !suelto && !quieto) { salto = { alto: h * 1.3, vuelta: true }; quiere = meta; agachar(); } },
    revisar: function () { if (!/fuera|posa/.test(fase)) decidir(); }, // cambio algo sin que hubiera scroll
    // Lo agarraron en la linea de Business antes de que se sentara.
    aqui: function () { if (meta && meta.relevo === '#linea' && fase !== 'relevo') { cortar(); quiere = meta; suelto = false; sentar(); } },
    estado: function () { return { fase: fase, en: meta && meta.en, rutina: rutina && rutina.cual, cara: cara, x: x, y: y, w: w, h: h, tinta: tintaAhora }; }
  };

  relevos(quieto ? '#linea' : 'nadie');
  var intro = document.getElementById('launch');
  if (intro && getComputedStyle(intro).display !== 'none') return; // lo llama la intro
  var previo = rastro();
  if (previo) llegar(previo);
  else setTimeout(llegar, quieto ? 0 : 350);
});
