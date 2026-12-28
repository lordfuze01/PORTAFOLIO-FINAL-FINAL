// Transicion Personal <-> Business (View Transitions entre paginas).
// Va en el <head>, sin defer: 'pagereveal' ocurre antes del primer pintado.
// Donde no hay soporte, se navega normal.
// Cada pagina deja dicho cual era al irse: con atras y adelante el referrer no sirve.
window.addEventListener('pagehide', function () {
  try { sessionStorage.setItem('zona', JSON.stringify({ ruta: location.pathname, t: Date.now() })); } catch (x) {}
});
window.addEventListener('pagereveal', function (e) {
  var vt = e.viewTransition;
  if (!vt) return;

  // Knox viene saltando de la otra pagina: queda donde iba hasta que
  // acompanante.js lo tome.
  var k = document.querySelector('.companero'), previo = null;
  try { previo = JSON.parse(sessionStorage.getItem('knox')); } catch (x) {}
  if (previo && Date.now() - previo.t > 6000) previo = null;
  if (k && previo && !window.companero) {
    k.style.width = previo.w + 'px';
    k.style.transform = 'translate(' + (previo.x - previo.w / 2) + 'px,' + (previo.y - previo.w * 0.9877) + 'px)';
  }

  var de = null;
  try { de = JSON.parse(sessionStorage.getItem('zona')); } catch (x) {}
  de = de && Date.now() - de.t < 4000 ? de.ruta : document.referrer && new URL(document.referrer).pathname;
  if (!vt.types || !de) return;
  var esNegocio = function (ruta) { return /\/business(\.html)?$/.test(ruta); };
  var antes = esNegocio(de);
  var ahora = esNegocio(location.pathname);
  if (antes === ahora) return;
  vt.types.add(ahora ? 'a-business' : 'a-personal');

  // El mismo recorrido de la cortina (keyframes en sitio.css), para que Knox
  // sepa sobre cual de las dos paginas va y se vea en las dos. La hora la da la
  // animacion misma: si la pagina arranca cargada, el reloj de JS llega tarde.
  var inicio = 0, anima = null;
  function hora() {
    anima = anima || (document.getAnimations && document.getAnimations().find(function (a) { return /^cortina-(derecha|izquierda)$/.test(a.animationName); }));
    return anima && anima.currentTime !== null ? anima.currentTime : performance.now() - inicio;
  }
  function curva(q) { // cubic-bezier(0.77, 0, 0.18, 1)
    var a = 0, b = 1, s = q;
    for (var i = 0; i < 14; i++) {
      s = (a + b) / 2;
      if (3 * (1 - s) * (1 - s) * s * 0.77 + 3 * (1 - s) * s * s * 0.18 + s * s * s < q) a = s; else b = s;
    }
    return 3 * (1 - s) * s * s + s * s * s;
  }
  window.cortina = {
    tinta: null, linea: null, // como se veia en la pagina vieja
    nueva: function (x, y) {
      if (!inicio) return false;
      var p = 130 * curva(Math.min(1, hora() / 950)), q = 15 * y / innerHeight, donde = x / innerWidth * 100;
      return ahora ? donde > 115 - q - p : donde < q + p - 15;
    }
  };
  if (previo) { window.cortina.tinta = previo.tinta; window.cortina.linea = previo.linea; }
  var listo = function () { window.cortina = null; };
  vt.ready.then(function () { inicio = performance.now(); }, listo);
  vt.finished.then(listo, listo);
});
