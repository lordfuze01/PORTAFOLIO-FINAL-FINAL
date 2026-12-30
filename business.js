// Business: la linea de los servicios, la prueba de cinco segundos, el video de PretorIA
// y el formulario.
(function () {
  'use strict';
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lengua() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }
  function gesto(cual, ms, luego) { if (window.companero) window.companero.gesto(cual, ms, luego); }
  function limitar(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ==================== LA LINEA ====================
  // Va parada encima del servicio que señalas (cual). Es un hilo: Knox va en una punta
  // (vis) y la otra lo sigue tarde y rebota (cola). Mientras se mueve, el corte es una
  // curva; quieta, vuelve al corte recto del CSS.
  // >>> Para que rebote mas, baja FRENO; para que siga mas rapido, sube TIRON.
  var TIRON = 110, FRENO = 8.5;
  var linea = document.getElementById('linea'), tirador = document.getElementById('tirador');
  var frente = linea.querySelector('.capa--frente'), atras = document.createElement('div');
  var filas = Array.prototype.slice.call(frente.querySelectorAll('.servicios li'));
  var cual = 0, meta = 0, vis = 0, vVis = 0, cola = 0, vCola = 0, corre = false, antes = 0, agarre = null;
  atras.className = 'capa capa--atras';
  atras.setAttribute('aria-hidden', 'true');
  atras.inert = true;
  linea.insertBefore(atras, linea.querySelector('.linea__borde'));
  var trajes = [window.knox(), window.knox()];
  frente.appendChild(trajes[0]);
  function copiar() { // la capa de atras es la misma de adelante, en negativo
    trajes[0].remove();
    atras.innerHTML = frente.innerHTML;
    atras.querySelectorAll('[data-en]').forEach(function (e) { e.removeAttribute('data-en'); });
    frente.appendChild(trajes[0]);
    atras.appendChild(trajes[1]);
    marcar();
  }
  function marcar() {
    [frente, atras].forEach(function (c) {
      c.querySelectorAll('.servicios li').forEach(function (li, i) { li.classList.toggle('is-on', i === cual); });
    });
  }
  function altura(i) { return filas[i].getBoundingClientRect().top - linea.getBoundingClientRect().top; }
  function ir(i) { // al servicio i
    cual = i;
    meta = altura(i);
    marcar();
    arrancar();
  }
  function pintar() {
    linea.style.setProperty('--y', vis.toFixed(2) + 'px');
    if (Math.abs(cola - vis) < 0.4) { atras.style.clipPath = ''; return; }
    var W = linea.offsetWidth, H = linea.offsetHeight, x = tirador.offsetLeft - 12; // antes de Knox: el va sobre recto
    atras.style.clipPath = 'path("M0 ' + cola.toFixed(1) + 'C' + (x * 0.4).toFixed(1) + ' ' + cola.toFixed(1) + ' ' + (x * 0.62).toFixed(1) + ' ' + vis.toFixed(1) + ' ' + x + ' ' + vis.toFixed(1) + 'H' + W + 'V' + H + 'H0Z")';
  }
  function cuadro(t) {
    var dt = Math.min(0.032, (t - antes) / 1000 || 0.016), n = 4, h = dt / n;
    antes = t;
    for (var i = 0; i < n; i++) {
      if (agarre && agarre.movio) { vis = meta; vVis = 0; }
      else { vVis += ((meta - vis) * 150 - vVis * 19) * h; vis += vVis * h; }
      vCola += ((vis - cola) * TIRON - vCola * FRENO) * h; cola += vCola * h;
    }
    if (Math.abs(meta - vis) + Math.abs(vis - cola) < 0.4 && Math.abs(vVis) + Math.abs(vCola) < 3) {
      vis = cola = meta; vVis = vCola = 0; corre = false;
    } else requestAnimationFrame(cuadro);
    pintar();
  }
  function arrancar() {
    if (quieto) { vis = cola = meta; pintar(); return; }
    if (!corre) { corre = true; antes = 0; requestAnimationFrame(cuadro); }
  }
  function acomodar() { if (agarre) return; meta = vis = cola = altura(cual); vVis = vCola = 0; pintar(); }

  // Knox llega saltando (acompanante.js): necesita saber por donde va la linea y le pasa
  // el golpe cuando cae en ella (fuerza: 0 a 1).
  window.lineaViva = {
    y: function () { return linea.getBoundingClientRect().top + vis; },
    fin: function () { return linea.getBoundingClientRect().bottom; },
    golpe: function (f) { if (quieto) return; vVis += 640 * f; vCola -= 520 * f; arrancar(); }
  };
  copiar();
  acomodar();
  new ResizeObserver(acomodar).observe(linea);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(acomodar);

  filas.forEach(function (li, i) {
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && i !== cual && !agarre) { ir(i); gesto('sorpresa', 420); } });
    li.addEventListener('focusin', function () { if (i !== cual) ir(i); });
  });
  function agarrar(e) {
    if (e.button) return;
    if (window.companero) window.companero.aqui();
    agarre = { y: e.clientY, desde: vis, movio: false, knox: e.currentTarget === tirador };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function arrastrar(e) {
    if (!agarre || !agarre.movio && Math.abs(e.clientY - agarre.y) < 4) return;
    if (!agarre.movio) gesto('platos');
    agarre.movio = true;
    linea.classList.add('arrastra');
    meta = limitar(agarre.desde + e.clientY - agarre.y, 70, linea.offsetHeight - 20);
    arrancar();
  }
  function soltar(e) {
    if (!agarre) return;
    var a = agarre, mejor = 0;
    agarre = null;
    linea.classList.remove('arrastra');
    if (a.movio) {
      filas.forEach(function (li, i) { if (Math.abs(altura(i) - vis) < Math.abs(altura(mejor) - vis)) mejor = i; });
      ir(mejor);
      gesto('feliz', 1300);
    } else if (a.knox && e.type === 'pointerup') { ir((cual + 1) % filas.length); gesto('feliz', 900); } // un toque: el que sigue
    else if (e.type === 'pointerup' && !quieto) { vCola = 900; arrancar(); } // tocar la linea lejos de Knox la hace vibrar
  }
  [tirador, linea.querySelector('.linea__borde')].forEach(function (el) {
    el.addEventListener('pointerdown', agarrar);
    el.addEventListener('pointermove', arrastrar);
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
  });
  if (!quieto) addEventListener('pointermove', function (e) { // Knox sigue el puntero con los ojos
    if (scrollY > linea.offsetHeight) return;
    var r = tirador.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.8);
    var d = Math.hypot(dx, dy) || 1, alcance = Math.min(16, d / 12);
    linea.style.setProperty('--mx', (dx / d * alcance).toFixed(1) + 'px');
    linea.style.setProperty('--my', (dy / d * alcance).toFixed(1) + 'px');
  }, { passive: true });

  // ==================== LA PRUEBA DE CINCO SEGUNDOS ====================
  // inicio -> mirar (5 s la pantalla de la IA) -> pregunta -> resultado, donde la linea
  // pasa a la otra pantalla y se puede arrastrar para compararlas.
  var DICE = {
    es: { bien: 'Sí, a las 4:30. ¿Cuánto te tocó buscar?', mal: 'No, era a las 4:30.', nada: 'Era a las 4:30.' },
    en: { bien: 'Yes, 4:30. How long did you have to look?', mal: 'No, it was 4:30.', nada: 'It was 4:30.' }
  };
  var cinco = document.getElementById('cinco'), pantalla = cinco.querySelector('.telefono__pantalla'), mando = pantalla.querySelector('input');
  var panel = cinco.querySelector('.prueba__panel'), cuenta5 = cinco.querySelector('.prueba__cuenta'), veredicto = document.getElementById('cincoVeredicto'), respuesta = null, reloj, barrido;
  cinco.querySelectorAll('[data-dia]').forEach(function (t) { // "hoy" es hoy de verdad
    var d = new Date();
    d.setDate(d.getDate() + +t.dataset.dia);
    t.textContent = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  });
  // Balcon, la buena, es una app chiquita de verdad: abre la ruta, la cierra y avisa.
  var balcon = document.getElementById('balcon'), ir = document.getElementById('balconIr'), cerrar = document.getElementById('balconCerrar'), aviso = document.getElementById('balconAviso');
  function ver(v, foco) {
    balcon.dataset.vista = v;
    balcon.querySelectorAll('[data-hoja]').forEach(function (h) { h.inert = h.dataset.hoja !== v; });
    if (foco) foco.focus({ preventScroll: true });
  }
  function avisar(si) { aviso.children[0].hidden = si; aviso.children[1].hidden = !si; aviso.classList.toggle('is-listo', si); }
  ir.addEventListener('click', function () { ver('ruta', cerrar); });
  cerrar.addEventListener('click', function () { ver('hoy', ir); });
  aviso.addEventListener('click', function () { avisar(!aviso.children[0].hidden); if (aviso.children[0].hidden) gesto('feliz', 1600); });
  function cortar(v) { mando.value = v; pantalla.style.setProperty('--corte', v + '%'); }
  function paso(que, foco) {
    cinco.dataset.paso = que;
    cinco.querySelectorAll('[data-ver]').forEach(function (d) { d.hidden = d.dataset.ver !== que; });
    mando.disabled = que !== 'resultado';
    balcon.inert = que !== 'resultado';
    if (que === 'mirar') { ver('hoy'); avisar(false); }
    if (foco) foco.focus({ preventScroll: true });
    if (window.companero) window.companero.revisar();
    if (que !== 'inicio') encuadrar(que === 'mirar');
  }
  function encuadrar(primero) { // que se vea entero lo que toca mirar: el telefono, o lo que hay que leer
    var r = (primero ? pantalla : panel).getBoundingClientRect(), menu = 64;
    if (r.top >= menu && r.bottom <= innerHeight - 12) return;
    var dy = primero ? r.top - menu - Math.max(0, Math.min(innerWidth > 720 ? 100 : 70, innerHeight - menu - r.height - 90)) : Math.min(r.bottom + 16 - innerHeight, r.top - menu);
    scrollBy({ top: dy, behavior: quieto ? 'auto' : 'smooth' });
  }
  function empezar() {
    cancelAnimationFrame(barrido);
    cortar(100);
    paso('mirar', document.getElementById('cincoMira'));
    gesto('platos');
    var quedan = 5;
    cuenta5.textContent = quedan;
    clearInterval(reloj);
    reloj = setInterval(function () {
      quedan--;
      cuenta5.textContent = quedan;
      if (quedan === 2) gesto('asustado');
      if (quedan > 0) return;
      clearInterval(reloj);
      paso('pregunta', document.getElementById('cincoPregunta'));
      gesto('curioso', 2200);
    }, 1000);
  }
  document.getElementById('cincoEmpezar').addEventListener('click', empezar);
  document.getElementById('cincoOtra').addEventListener('click', empezar);
  cinco.querySelector('.opciones').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    respuesta = b.dataset.r;
    veredicto.textContent = DICE[lengua()][respuesta];
    paso('resultado', veredicto);
    gesto(respuesta === 'bien' ? 'feliz' : respuesta === 'mal' ? 'harto' : 'sorpresa', 2200, 'feliz');
    if (quieto) { cortar(0); return; }
    // Se queda un momento en la primera, pasa a la segunda y al final se asoma otra vez, para
    // que se note que la linea se mueve. La buena queda entera, para poder usarla.
    var t0 = performance.now(), suave = function (q) { return q < 0 ? 0 : q > 1 ? 1 : q * q * (3 - 2 * q); };
    (function barrer(t) {
      var s = (t - t0) / 1000;
      cortar(100 * (1 - suave((s - 0.8) / 1.1)) + 16 * (suave((s - 2.8) / 0.45) - suave((s - 3.35) / 0.6)));
      if (s < 4.1) barrido = requestAnimationFrame(barrer);
    })(t0);
  });
  mando.addEventListener('input', function () { cancelAnimationFrame(barrido); cortar(+mando.value); });
  // La linea se arrastra desde cualquier parte de la pantalla; un toque sin mover es para la app.
  var agarre = null;
  pantalla.addEventListener('pointerdown', function (e) {
    agarre = cinco.dataset.paso === 'resultado' && !e.button ? { x: e.clientX, id: e.pointerId, mueve: false } : null;
  });
  pantalla.addEventListener('pointermove', function (e) {
    if (!agarre || agarre.id !== e.pointerId) return;
    if (!agarre.mueve) {
      if (Math.abs(e.clientX - agarre.x) < 6) return;
      agarre.mueve = true;
      cancelAnimationFrame(barrido);
      pantalla.setPointerCapture(e.pointerId); // y asi el boton de abajo no se entera
    }
    var r = pantalla.getBoundingClientRect();
    cortar(limitar((e.clientX - r.left) / r.width * 100, 0, 100));
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { pantalla.addEventListener(t, function () { agarre = null; }); });
  document.getElementById('tapa').addEventListener('click', function () { if (cinco.dataset.paso === 'inicio') empezar(); });

  // ==================== EL VIDEO DE PRETORIA ====================
  // Corre solo mientras se ve. La raya de cada capitulo se llena con el video, y tocar uno
  // lo lleva a su parte.
  var cine = document.getElementById('cine'), pausa = document.getElementById('cinePausa'), parado = quieto;
  var partes = Array.prototype.slice.call(document.querySelectorAll('.cine__partes li')), visto = false;
  var desde = partes.map(function (li) { return +li.dataset.desde; });
  function rotularPausa() {
    pausa.textContent = cine.paused ? { es: 'Ver', en: 'Play' }[lengua()] : { es: 'Pausar', en: 'Pause' }[lengua()];
  }
  function avanzar() {
    var t = cine.currentTime, fin = cine.duration || 28.55;
    partes.forEach(function (li, i) {
      var a = desde[i], b = i + 1 < desde.length ? desde[i + 1] : fin, q = limitar((t - a) / (b - a), 0, 1);
      li.style.setProperty('--va', q.toFixed(3));
      li.classList.toggle('is-on', t >= a && t < b);
    });
    if (!cine.paused) requestAnimationFrame(avanzar);
  }
  function tocar() { // si el navegador no deja que arranque solo, queda el boton; si solo se corto por pasar rapido, vuelve a intentarlo
    cine.play().catch(function (e) { if (e.name === 'NotAllowedError') parado = true; rotularPausa(); });
  }
  cine.addEventListener('play', function () { rotularPausa(); avanzar(); });
  cine.addEventListener('pause', rotularPausa);
  cine.addEventListener('seeked', avanzar);
  function alternar() { parado = !cine.paused; if (cine.paused) tocar(); else cine.pause(); }
  pausa.addEventListener('click', alternar);
  cine.addEventListener('click', alternar);
  partes.forEach(function (li, i) {
    li.querySelector('button').addEventListener('click', function () {
      var r = cine.getBoundingClientRect(); // en el celular los capitulos van debajo: que el video se vea
      if (r.top < 60 || r.bottom > innerHeight) scrollBy({ top: r.top - 72, behavior: quieto ? 'auto' : 'smooth' });
      function saltar() { cine.currentTime = desde[i] + 0.02; }
      if (cine.readyState) saltar(); else cine.addEventListener('loadedmetadata', saltar, { once: true });
      parado = false;
      tocar();
    });
  });
  new IntersectionObserver(function (e) {
    visto = e[e.length - 1].intersectionRatio >= 0.3;
    if (visto && !parado) tocar(); else if (!visto) cine.pause();
  }, { threshold: 0.3 }).observe(cine);
  avanzar();

  // ==================== 3D LIVE VISUALIZER: el plano y los renders ====================
  // El plano escoge el ambiente y la tira de abajo, los renders: entre los dos dicen que foto
  // va, y con que luz y en que sitio se abre el recorrido. Cuando ya esta abierto (sitio.js
  // avisa con 'paseo') la tira se va, porque la app trae la suya, y el plano lo lleva
  // caminando y dice donde estas y hacia donde miras.
  var plano = document.getElementById('plano'), salas = Array.prototype.slice.call(plano.querySelectorAll('button'));
  var luces = document.getElementById('luces'), enlace = document.querySelector('.lugar a.paseo');
  var yo = plano.querySelector('.plano__yo'), marco = null, pedida = '', luz = 'tarde';
  // >>> Las fotos: imagenes/cuarto-<foto>[-<luz>][-m].jpg. La de la tarde no lleva la luz en el nombre.
  var FOTOS = {
    cuarto: ['ventanal', 'Cuarto con hamaca, estantería y un ventanal hacia la ciudad', 'Bedroom with a hammock, a bookcase and a large window over the city'],
    bano: ['bano', 'Baño con tina, muro de madera y mármol', 'Bathroom with a tub, a wood wall and marble'],
    closet: ['closet', 'Closet con ropa colgada, cajones y un espejo al fondo', 'Closet with hanging clothes, drawers and a mirror at the end']
  };
  var CUANDO = { manana: ['en la mañana', 'in the morning'], tarde: ['al atardecer', 'at sunset'], noche: ['de noche', 'at night'] };
  function foto(k, l) {
    var i = new Image(), cual = './imagenes/cuarto-' + FOTOS[k][0] + (l === 'tarde' ? '' : '-' + l);
    i.sizes = '(max-width: 899px) 100vw, 65vw';
    i.srcset = cual + '-m.jpg 1100w, ' + cual + '.jpg 2000w';
    i.src = cual + '.jpg';
    return i;
  }
  function contar() { // lo que se ve, para quien no la ve
    var en = lengua() === 'en' ? 1 : 0, k = plano.dataset.sala, i = enlace.querySelector('img:last-of-type');
    i.alt = FOTOS[k][1 + en] + ', ' + CUANDO[luz][en];
  }
  function cambiarFoto() {
    var k = plano.dataset.sala, l = luz, nueva = foto(k, l);
    enlace.href = 'recorrido/' + (l === 'tarde' ? '' : '?luz=' + l) + (k === 'cuarto' ? '' : '#' + k);
    function poner() {
      if (k !== plano.dataset.sala || l !== luz || !nueva.naturalWidth) return; // ya escogieron otra
      var viejas = enlace.querySelectorAll('img');
      enlace.insertBefore(nueva, enlace.querySelector('.paseo__ir'));
      contar();
      nueva.getBoundingClientRect();
      nueva.classList.add('is-on'); // entra encima de la que estaba
      setTimeout(function () { viejas.forEach(function (v) { v.remove(); }); }, 650);
    }
    nueva.decode().then(poner, poner);
  }
  // Las que siguen se piden cuando alguien se acerca, para que cambien de una.
  ['pointerenter', 'focusin', 'touchstart'].forEach(function (e) {
    plano.addEventListener(e, function () { if (!marco) Object.keys(FOTOS).forEach(function (k) { foto(k, luz); }); }, { passive: true });
    luces.addEventListener(e, function () { Object.keys(CUANDO).forEach(function (l) { foto(plano.dataset.sala, l); }); }, { passive: true });
  });
  function prender(k) {
    if (plano.dataset.sala === k) return false;
    plano.dataset.sala = k;
    salas.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sala === k); });
    return true;
  }
  plano.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    pedida = b.dataset.sala;
    if (marco) { prender(pedida); if (mundo()) mundo().irSala(pedida); } else if (prender(pedida)) cambiarFoto();
  });
  luces.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.dataset.luz === luz) return;
    luz = b.dataset.luz;
    luces.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
    cambiarFoto();
  });
  function mundo() { try { return marco.contentWindow.recorrido; } catch (e) { return null; } }
  document.addEventListener('paseo', function (e) {
    if (!e.detail.closest('.lugar')) return;
    marco = e.detail;
    var desde = pedida = plano.dataset.sala, antes = '';
    (function mirar() {
      requestAnimationFrame(mirar);
      var r = mundo();
      if (!r) return;
      if (!plano.classList.contains('is-vivo')) { plano.classList.add('is-vivo'); if (pedida !== desde) r.irSala(pedida); }
      var p = 'translate(' + r.yo.x.toFixed(3) + ' ' + (6 - r.yo.y).toFixed(3) + ') rotate(' + (-r.yo.g * 180 / Math.PI).toFixed(1) + ')';
      if (p !== antes) yo.setAttribute('transform', antes = p);
      if (!r.ruta) prender(r.sala); // mientras va en camino queda prendido el destino
    })();
  });
  if (!quieto) {
    plano.classList.add('espera');
    new IntersectionObserver(function (entradas, obs) {
      if (!entradas[entradas.length - 1].isIntersecting) return;
      plano.classList.remove('espera');
      obs.disconnect();
    }, { threshold: 0.35 }).observe(plano);
  }

  // ==================== EL HILO se cose al llegar ====================
  var hilo = document.getElementById('hilo');
  if (!quieto) {
    hilo.classList.add('espera');
    new IntersectionObserver(function (entradas, obs) {
      if (!entradas[0].isIntersecting) return;
      hilo.classList.remove('espera');
      obs.disconnect();
    }, { threshold: 0.3 }).observe(hilo);
  }

  // ==================== EL FORMULARIO ====================
  // Arma el mensaje y lo abre en WhatsApp o en el correo.
  // >>> Los textos que cambian con lo que se escoge, y los del mensaje, estan aqui.
  var CARTA = {
    es: {
      app: { sigue: 'Sirve para', ejemplo: 'vender empanadas sin perder pedidos', abre: 'Tengo una app.' },
      espacio: { sigue: 'Es', ejemplo: 'un café que todavía es un lote', abre: 'Tengo un lugar.' },
      idea: { sigue: 'Se trata de', ejemplo: 'una silla que se vuelve mesa', abre: 'Tengo una idea.' },
      hola: 'Hola, Santiago.', soy: 'Me llamo', falta: 'Falta contar de qué se trata. Con una línea basta.', asunto: 'Hola, Santiago'
    },
    en: {
      app: { sigue: 'It’s for', ejemplo: 'selling empanadas without losing orders', abre: 'I have an app.' },
      espacio: { sigue: 'It’s', ejemplo: 'a café that is still an empty lot', abre: 'I have a place.' },
      idea: { sigue: 'It’s about', ejemplo: 'a chair that turns into a table', abre: 'I have an idea.' },
      hola: 'Hi, Santiago.', soy: 'My name is', falta: 'It still needs what this is about. One line is enough.', asunto: 'Hi, Santiago'
    }
  };
  var form = document.getElementById('formulario'), cuenta = document.getElementById('fCuenta'), nombre = document.getElementById('fNombre');
  var error = document.getElementById('eCuenta'), rotulo = document.getElementById('rCuenta');
  function crecer() { cuenta.style.height = 'auto'; cuenta.style.height = cuenta.scrollHeight + 'px'; }
  function preguntar() {
    var t = CARTA[lengua()][form.elements.tengo.value];
    rotulo.textContent = t.sigue;
    cuenta.placeholder = t.ejemplo;
    crecer();
  }
  function punto(s) { return /[.!?…]$/.test(s) ? s : s + '.'; }
  function carta() { // el mensaje, o '' si falta lo unico que hace falta
    var T = CARTA[lengua()], t = T[form.elements.tengo.value], que = cuenta.value.trim(), quien = nombre.value.trim();
    if (que) return [T.hola + ' ' + t.abre, t.sigue + ' ' + punto(que), quien && T.soy + ' ' + punto(quien)].filter(Boolean).join('\n');
    error.textContent = T.falta;
    cuenta.setAttribute('aria-invalid', 'true');
    cuenta.focus();
    if (window.companero) { gesto('enojado', 1800); window.companero.hacer('pataleta'); }
    return '';
  }
  form.addEventListener('input', function (e) {
    if (e.target.name === 'tengo') preguntar();
    if (cuenta.value.trim()) { error.textContent = ''; cuenta.removeAttribute('aria-invalid'); }
    crecer();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = carta();
    if (!m) return;
    if (window.companero) window.companero.celebrar();
    window.open('https://wa.me/573162801718?text=' + encodeURIComponent(m), '_blank', 'noopener');
  });
  document.getElementById('porCorreo').addEventListener('click', function () {
    var m = carta();
    if (m) location.href = 'mailto:sencisoballesta@gmail.com?subject=' + encodeURIComponent(CARTA[lengua()].asunto) + '&body=' + encodeURIComponent(m.replace(/\n/g, '\r\n'));
  });
  // Cada servicio llega al formulario con lo suyo ya elegido.
  document.querySelectorAll('[data-pide]').forEach(function (a) {
    a.addEventListener('click', function () { form.elements.tengo.value = a.dataset.pide; preguntar(); });
  });
  addEventListener('resize', crecer);

  // ==================== IDIOMA: lo que no es texto de un elemento ====================
  var rotulos = [];
  document.querySelectorAll('[data-label-en]').forEach(function (e) { rotulos.push([e, 'aria-label', e.dataset.labelEn, e.getAttribute('aria-label')]); });
  document.querySelectorAll('[data-alt-en]').forEach(function (e) { rotulos.push([e, 'alt', e.dataset.altEn, e.alt]); });
  function alIdioma() {
    var en = lengua() === 'en';
    rotulos.forEach(function (r) { r[0].setAttribute(r[1], en ? r[2] : r[3]); });
    if (respuesta) veredicto.textContent = DICE[lengua()][respuesta];
    error.textContent = '';
    copiar();
    contar();
    acomodar();
    preguntar();
    rotularPausa();
  }
  document.addEventListener('idioma', alIdioma);
  alIdioma();
})();
