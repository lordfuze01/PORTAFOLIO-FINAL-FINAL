// ====== GALOPEA: EL ARMADO DE FRONTERA ======
// La pieza viva de la ficha de Galopea. La abre mosaico.js cuando el proyecto
// trae  pieza: 'galopea'  en proyectos.js. Dibuja en 3D, con linea de plano, el
// sistema de Frontera desde un perfil de aluminio hasta la villa completa. La
// geometria es la del modelo real (al final de este archivo); nada esta redibujado.
//
//   Bajar arma el arco. Arrastrar gira la pieza. En los usos, las mismas piezas
//   se reordenan. Al final se dibuja una linea y los arcos la siguen.
//
// Medidas en milimetros: x a lo ancho del arco, y hacia el fondo, z hacia arriba.
(function () {
  'use strict';

  // ------------------------------------------------------------------
  // TEXTOS. Cada paso: titulo y una frase. Los usos: nombre y para que es.
  // ------------------------------------------------------------------
  var TEXTOS = {
    es: {
      pasos: [
        ['Todo empieza con una línea.', ''],
        ['La línea es un perfil de aluminio.', '40 × 40 milímetros, con una ranura en cada cara.'],
        ['Tres perfiles hacen una esquina.', 'Cada uno entra en un brazo del conector. En las ranuras van los bloques que después sostienen la piel.'],
        ['Las esquinas hacen un módulo.', 'El arco tiene cuatro: dos patas y dos esquinas.'],
        ['Cuatro módulos hacen un arco.', 'Se arma acostado. Los módulos se deslizan hasta que la herradura cierra.'],
        ['El arco se levanta entre todos.', 'Cuatro personas jalan de dos cuerdas y otras cuatro lo frenan.'],
        ['La piel llega de última.', 'Láminas de acrílico atornilladas al marco, en cuatro colores.'],
      ],
      usos: 'El mismo sistema, en otro orden, hace una villa.',
      dibujo: ['Ahora dibuja tu línea.', 'Arrastra sobre el piso y los arcos siguen tu recorrido.'],
      lugares: {
        entrada: ['Entrada', 'El arco Frontera como puerta.'],
        museo: ['Museo', 'Cultura ecuestre en cuatro salas.'],
        pasarela: ['Pasarela', 'Desfile de caballos en S.'],
        tienda: ['Tienda', 'Mercado ecuestre alrededor del patio.'],
        plaza: ['Plaza', 'Comida y descanso.'],
        pesebreras: ['Pesebreras', 'Alistamiento de los caballos.'],
      },
      pieles: ['Leche', 'Vino', 'Verde', 'Terracota'],
      partes: ['Perfil', 'Conector', 'Bloque'],
      piel: 'Color de la piel', uso: 'Usos de la villa', pasosNav: 'Pasos del armado',
      borrar: 'Borrar', arcos: ['arco', 'arcos'], gira: 'Gira', dibuja: 'Dibuja', tuLinea: 'Tu línea',
      lienzo: 'Dibujo en 3D del armado de Frontera. Con las flechas arriba y abajo se cambia de paso; con izquierda y derecha se gira.',
    },
    en: {
      pasos: [
        ['It all starts with a line.', ''],
        ['The line is an aluminium profile.', '40 × 40 millimetres, with a slot on every side.'],
        ['Three profiles make a corner.', 'Each one slides onto an arm of the connector. The slots hold the blocks that will carry the skin.'],
        ['Corners make a module.', 'The arch has four: two legs and two corners.'],
        ['Four modules make an arch.', 'It is built lying down. The modules slide until the horseshoe closes.'],
        ['Everyone lifts the arch.', 'Four people pull on two ropes while another four hold it back.'],
        ['The skin goes on last.', 'Acrylic sheets bolted to the frame, in four colours.'],
      ],
      usos: 'The same system, reordered, makes a village.',
      dibujo: ['Now draw your own line.', 'Drag across the floor and the arches follow your route.'],
      lugares: {
        entrada: ['Entrance', 'The Frontera arch as the front door.'],
        museo: ['Museum', 'Equestrian culture in four rooms.'],
        pasarela: ['Runway', 'Horses parade in an S.'],
        tienda: ['Shop', 'An equestrian market around the courtyard.'],
        plaza: ['Plaza', 'Food and rest.'],
        pesebreras: ['Stables', 'Where the horses get ready.'],
      },
      pieles: ['Milk', 'Wine', 'Green', 'Terracotta'],
      partes: ['Profile', 'Connector', 'Block'],
      piel: 'Skin colour', uso: 'Uses of the village', pasosNav: 'Assembly steps',
      borrar: 'Clear', arcos: ['arch', 'arches'], gira: 'Rotate', dibuja: 'Draw', tuLinea: 'Your line',
      lienzo: '3D drawing of how Frontera is assembled. Up and down arrows change the step; left and right rotate it.',
    },
  };
  var LUGARES = ['entrada', 'museo', 'pasarela', 'tienda', 'plaza', 'pesebreras'];
  var ARMADO = 7;                          // pasos del armado (0 a 6)
  var ULTIMO = ARMADO + LUGARES.length;    // el paso de dibujar
  var PIELES = [[0.953, 0.937, 0.894, 0.4], [0.4, 0.11, 0.196, 0.9], [0.157, 0.278, 0.294, 0.9], [0.769, 0.314, 0.145, 0.9]];

  // ------------------------------------------------------------------
  // CUENTAS
  // ------------------------------------------------------------------
  var RAD = Math.PI / 180;
  function lim(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mez(a, b, t) { return a + (b - a) * t; }
  function tramo(x, a, b) { return lim((x - a) / (b - a), 0, 1); }
  function suave(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  function sale(t) { return 1 - Math.pow(1 - t, 3); }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function punto(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  // ------------------------------------------------------------------
  // FORMAS: de la geometria empacada a triangulos y aristas.
  // Una arista viva se dibuja siempre; una suave solo cuando es el contorno.
  // ------------------------------------------------------------------
  var LISTAS = null;
  function formas() {
    if (LISTAS) return LISTAS;
    var G = window.GALOPEA, s = atob(G.bin), n = s.length, b = new Uint8Array(n);
    for (var i = 0; i < n; i++) b[i] = s.charCodeAt(i);
    var dv = new DataView(b.buffer);
    LISTAS = { porNombre: {}, lista: [] };
    G.formas.forEach(function (m) {
      var v = new Float32Array(m[2] * 3), f = new Uint16Array(m[4] * 3), k;
      for (k = 0; k < v.length; k++) v[k] = dv.getInt16(m[1] + k * 2, true) * m[5];
      for (k = 0; k < f.length; k++) f[k] = dv.getUint16(m[3] + k * 2, true);
      var x = forma(m[0], v, f, m[6]);
      LISTAS.porNombre[m[0]] = x;
      LISTAS.lista.push(x);
    });
    // El arco: 12 bytes por pieza.
    LISTAS.arco = [];
    for (i = 0; i < G.arco[1]; i++) {
      var o = G.arco[0] + i * 12;
      LISTAS.arco.push({
        forma: LISTAS.lista[b[o]], mod: b[o + 1], op: b[o + 2], extra: b[o + 3],
        c: [dv.getUint16(o + 4, true) / 10, dv.getUint16(o + 6, true) / 10, dv.getUint16(o + 8, true) / 10],
        largo: dv.getUint16(o + 10, true) / 10,
      });
    }
    return LISTAS;
  }

  function forma(nombre, v, f, lineas) {
    var nf = f.length / 3, N = [], porVertice = {}, aristas = {}, i, k;
    function V(q) { return [v[q * 3], v[q * 3 + 1], v[q * 3 + 2]]; }
    for (i = 0; i < nf; i++) {
      var a = V(f[i * 3]), b = V(f[i * 3 + 1]), c = V(f[i * 3 + 2]);
      var n = cruz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
      var l = Math.hypot(n[0], n[1], n[2]) || 1;
      N.push([n[0] / l, n[1] / l, n[2] / l]);
      for (k = 0; k < 3; k++) {
        var p = f[i * 3 + k], q = f[i * 3 + (k + 1) % 3], id = p < q ? p * 65536 + q : q * 65536 + p;
        (porVertice[p] = porVertice[p] || []).push(i);
        (aristas[id] = aristas[id] || []).push(i);
      }
    }
    // En el perfil y los conectores, lo que queda dentro de la ranura va en gris.
    function hondo(cara) {
      if (nombre !== 'tubo' || Math.abs(N[cara][2]) > 0.5) return 0;
      var x = 0, y = 0;
      for (var j = 0; j < 3; j++) { x += v[f[cara * 3 + j] * 3] / 3; y += v[f[cara * 3 + j] * 3 + 1] / 3; }
      return Math.max(Math.abs(x), Math.abs(y)) < 19.7 && Math.hypot(x, y) < 24 ? 1 : 0;
    }
    var R = new Float32Array(nf * 3 * 7), r = 0;
    for (i = 0; i < nf; i++) {
      var h = hondo(i);
      for (k = 0; k < 3; k++) {
        var vi = f[i * 3 + k], nx = 0, ny = 0, nz = 0;
        porVertice[vi].forEach(function (c2) {
          if (punto(N[i], N[c2]) > 0.8) { nx += N[c2][0]; ny += N[c2][1]; nz += N[c2][2]; }
        });
        var nl = Math.hypot(nx, ny, nz) || 1;
        R.set([v[vi * 3], v[vi * 3 + 1], v[vi * 3 + 2], nx / nl, ny / nl, nz / nl, h], r);
        r += 7;
      }
    }
    // fina: de lejos, 1 deja solo el contorno, 2 se apaga del todo y 3 baja el contorno.
    var A = [];
    // liso: esa punta sigue en otra linea, asi que no lleva remate de esquina.
    function linea(a, b, n1, n2, tipo, fina, lisoA, lisoB) {
      [lisoA ? -2 : -1, lisoB ? 2 : 1].forEach(function (e) {
        for (var lado = -1; lado < 2; lado += 2) {
          A.push(a[0], a[1], a[2], b[0], b[1], b[2], e, lado, n1[0], n1[1], n1[2], n2[0], n2[1], n2[2], tipo, fina);
        }
      });
    }
    function esFina(a, b) {
      if (nombre === 'tubo') { // de lejos el perfil queda en su silueta: las cuatro esquinas redondas
        var x = Math.abs(a[0]), y = Math.abs(a[1]), orilla = Math.min(x, y) > 14.5 && Math.max(x, y) > 18.6 && Math.hypot(x, y) > 24.8;
        if (Math.abs(a[2] - b[2]) > 0.5) return orilla ? 1 : 2;
        return Math.max(x, y) > 18.6 && Math.max(Math.abs(b[0]), Math.abs(b[1])) > 18.6 ? 0 : 2;
      }
      return /^(bloque|tornillo|inserto)/.test(nombre) ? 2 : /^(con|placa)/.test(nombre) ? 3 : 0;
    }
    var E = [], enV = {};
    Object.keys(aristas).forEach(function (id) {
      var c = aristas[id], p = Math.floor(id / 65536), q = id % 65536;
      var d = c.length > 1 ? punto(N[c[0]], N[c[1]]) : -1;
      if (d > 0.9995) return;
      var e = { a: p, b: q, n1: N[c[0]], n2: N[c[c.length > 1 ? 1 : 0]], tipo: d < 0.87 ? 1 : 0, fina: esFina(V(p), V(q)) };
      E.push(e);
      (enV[p] = enV[p] || []).push(e);
      (enV[q] = enV[q] || []).push(e);
    });
    function rumbo(e, v) {
      var a = V(v), b = V(e.a === v ? e.b : e.a), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l];
    }
    function mismas(e, g) {
      return punto(e.n1, g.n1) > 0.9995 && punto(e.n2, g.n2) > 0.9995 || punto(e.n1, g.n2) > 0.9995 && punto(e.n2, g.n1) > 0.9995;
    }
    Object.keys(enV).forEach(function (v) {
      v = +v;
      for (var i1 = 0; i1 < enV[v].length; i1++) for (var i2 = i1 + 1; i2 < enV[v].length; i2++) {
        var e = enV[v][i1], g = enV[v][i2];
        if (e.tipo !== g.tipo || e.fina !== g.fina || punto(rumbo(e, v), rumbo(g, v)) > -0.99999 || !mismas(e, g)) continue;
        var otra = g.a === v ? g.b : g.a;
        if (e.a === v) e.a = otra; else e.b = otra;
        g.fuera = true;
        enV[otra] = enV[otra].map(function (x) { return x === g ? e : x; });
        enV[v] = enV[v].filter(function (x) { return x !== e && x !== g; });
        i1 = -1;
        break;
      }
    });
    E.forEach(function (e) {
      if (e.fuera) return;
      var liso = [e.a, e.b].map(function (v) {
        return enV[v].some(function (g) { return g !== e && punto(rumbo(e, v), rumbo(g, v)) < -0.88; });
      });
      linea(V(e.a), V(e.b), e.n1, e.n2, e.tipo, e.fina, liso[0], liso[1]);
    });
    (lineas || []).forEach(function (L) { // circulos dibujados sobre una cara
      var P = L[0], m = P.length / 3;
      for (var j = 0; j < m; j++) {
        var g = (j + 1) % m, a = [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]], b = [P[g * 3], P[g * 3 + 1], P[g * 3 + 2]], n = L[1];
        if (!n) { var w = Math.hypot(a[0] + b[0], a[1] + b[1]); n = [(a[0] + b[0]) / w, (a[1] + b[1]) / w, 0]; }
        linea(a, b, n, n, 2, 2, true, true);
      }
    });
    var nl2 = A.length / 64, I = new Uint32Array(nl2 * 6);
    for (i = 0; i < nl2; i++) I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    return { nombre: nombre, grueso: /^(tubo|con|bloque|placa|inserto|tornillo)/.test(nombre) ? 40 : 500, relleno: R, caras: nf * 3, lineas: new Float32Array(A), indices: I };
  }

  // Las 48 orientaciones de una pieza, igual que al empacarlas.
  var EJES = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function orienta(op) {
    var p = EJES[op >> 3], m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (var r = 0; r < 3; r++) m[r * 3 + p[r]] = op & (1 << r) ? -1 : 1;
    return m;
  }

  // ------------------------------------------------------------------
  // WEBGL
  // ------------------------------------------------------------------
  var CAMARA =
    'uniform vec3 uR,uU,uD,uC;uniform vec4 uV;' + // uV: escala x, escala y, corrimiento x, y (en NDC)
    'uniform float uF;' +                          // medio fondo de la escena
    'vec4 pantalla(vec3 p){vec3 q=p-uC;return vec4(dot(q,uR)*uV.x+uV.z,dot(q,uU)*uV.y+uV.w,-dot(q,uD)/uF,1.);}';
  var PIEZA =
    'layout(location=8) in vec4 aM0;layout(location=9) in vec4 aM1;layout(location=10) in vec4 aM2;' +
    'layout(location=11) in vec4 aColor;layout(location=12) in vec2 aModo;' +
    'vec3 sitio(vec3 p){return vec3(dot(aM0.xyz,p)+aM0.w,dot(aM1.xyz,p)+aM1.w,dot(aM2.xyz,p)+aM2.w);}' +
    // la normal con piezas estiradas o en espejo
    'vec3 gira(vec3 n){vec3 a=vec3(aM0.x,aM1.x,aM2.x),b=vec3(aM0.y,aM1.y,aM2.y),c=vec3(aM0.z,aM1.z,aM2.z);' +
    'vec3 x=cross(b,c),y=cross(c,a),z=cross(a,b);return normalize((x*n.x+y*n.y+z*n.z)*sign(dot(a,x)));}';
  var VS_RELLENO = '#version 300 es\nprecision highp float;' + CAMARA + PIEZA +
    'layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aH;' +
    'uniform vec4 uSombra;uniform vec2 uLuz;out vec3 vN;out vec4 vC;out float vH;out vec2 vS;' +
    'void main(){vec3 p=sitio(aP);vN=gira(aN);vC=aColor;vH=aH;' +
    'if(uSombra.w>0.){p.xy-=uLuz*max(p.z-uSombra.x,0.);p.z=uSombra.x;}vS=p.xy;gl_Position=pantalla(p);}';
  var FS_RELLENO = '#version 300 es\nprecision highp float;in vec3 vN;in vec4 vC;in float vH;in vec2 vS;' +
    'uniform vec4 uSombra;uniform vec4 uTinte;uniform vec4 uCaja;uniform vec3 uL;out vec4 o;' +
    'void main(){if(uSombra.w>0.){if(uSombra.w>1.5&&(vS.x<uCaja.x||vS.y<uCaja.y||vS.x>uCaja.z||vS.y>uCaja.w))discard;o=uTinte;return;}' +
    'vec3 n=normalize(vN);float t=clamp(dot(n,uL)*.62+.38,0.,1.);' +
    'vec3 c=vC.rgb*mix(.8,1.,smoothstep(0.,.62,t));c=mix(c,vec3(1.),smoothstep(.7,.98,n.z)*.42*vC.a);' +
    'c=mix(c,c*vec3(.79,.765,.745),vH);o=vec4(c,vC.a);}';
  var VS_LINEA = '#version 300 es\nprecision highp float;' + CAMARA + PIEZA +
    'layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;layout(location=2) in vec2 aE;' +
    'layout(location=3) in vec3 aN1;layout(location=4) in vec3 aN2;layout(location=5) in vec2 aT;' +
    'uniform vec2 uPx;uniform vec3 uG;uniform float uCerca;out float vD;out float vW;out vec4 vC;' +
    'void main(){vec3 a=sitio(aA),b=sitio(aB);float s1=dot(gira(aN1),uD),s2=dot(gira(aN2),uD);' +
    'bool contorno=(s1>1e-4)!=(s2>1e-4);' +
    'bool ver=aT.x<.5?contorno:aT.x<1.5?max(s1,s2)>-1e-3:s1>.05;' +
    'float fina=aT.y>2.5?mix(contorno?.5:0.,1.,uCerca):aT.y>1.5?uCerca:contorno&&aT.x<1.5?1.:mix(1.,uCerca,aT.y);' +
    'if(!ver||fina*aModo.x<.01){gl_Position=vec4(2.,2.,2.,1.);vD=0.;vW=1.;vC=vec4(0.);return;}' +
    'float w=contorno&&aT.y<1.5?uG.x:contorno?mix(uG.y,uG.x,.35):uG.y;vec4 p=pantalla(a),q=pantalla(b);vec2 d=(q.xy-p.xy)*uPx;float l=length(d);' +
    'd=l>1e-4?d/l:vec2(1.,0.);vec2 m=vec2(-d.y,d.x);float r=w*.5+.75;vec4 g=aE.x<0.?p:q;' +
    'g.xy+=(m*aE.y*r+d*sign(aE.x)*(abs(aE.x)>1.5?.25:min(w*.45,l)))/uPx;g.z-=uG.z;gl_Position=g;vD=aE.y*r;vW=w*.5;' +
    // en las pieles oscuras la linea va clara
    'float lum=dot(aColor.rgb,vec3(.3,.59,.11));vec3 t=mix(mix(aColor.rgb,vec3(1.),.62),vec3(.129,.106,.094),smoothstep(.27,.36,lum));' +
    'vC=vec4(t,fina*aModo.x);}';
  var FS_LINEA = '#version 300 es\nprecision highp float;in float vD;in float vW;in vec4 vC;out vec4 o;' +
    'void main(){float a=1.-smoothstep(vW-.5,vW+.6,abs(vD));o=vec4(vC.rgb,vC.a*a);}';
  // El trazo: la linea que recorre el piso, las cuerdas y la cuadricula.
  var VS_TRAZO = '#version 300 es\nprecision highp float;' + CAMARA +
    'layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;layout(location=2) in vec4 aE;layout(location=3) in vec4 aColor;' +
    'uniform vec2 uPx;uniform float uZ;out vec2 vD;out float vL;out float vW;out vec4 vC;' +
    'void main(){vec4 p=pantalla(aA),q=pantalla(aB);vec2 d=(q.xy-p.xy)*uPx;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);' +
    'vec2 m=vec2(-d.y,d.x);float r=aE.z*.5+.8;vec4 g=aE.x<.5?p:q;g.xy+=(m*aE.y+d*(aE.x<.5?-1.:1.))*r/uPx;g.z-=uZ;' +
    'gl_Position=g;vD=vec2(aE.x<.5?-r:l+r,aE.y*r);vL=l;vW=aE.z*.5;vC=aColor;}';
  var FS_TRAZO = '#version 300 es\nprecision highp float;in vec2 vD;in float vL;in float vW;in vec4 vC;out vec4 o;' +
    'void main(){float x=vD.x<0.?-vD.x:max(vD.x-vL,0.);float a=1.-smoothstep(vW-.5,vW+.6,length(vec2(x,vD.y)));if(a<.01)discard;o=vec4(vC.rgb,vC.a*a);}';

  var POR_PIEZA = 18; // matriz y sitio (12), color (4), tinta de la linea y libre (2)

  function Motor(lienzo) {
    var gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    function programa(vs, fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
        var s = gl.createShader(x[0]);
        gl.shaderSource(s, x[1]);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('galopea: ' + gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('galopea: ' + gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
      return { p: p, u: u };
    }
    var relleno = programa(VS_RELLENO, FS_RELLENO), linea = programa(VS_LINEA, FS_LINEA), trazo = programa(VS_TRAZO, FS_TRAZO);
    function campos(lista, paso) {
      var o = 0;
      lista.forEach(function (c) {
        gl.enableVertexAttribArray(c[0]);
        gl.vertexAttribPointer(c[0], c[1], gl.FLOAT, false, paso * 4, o * 4);
        if (c[2]) gl.vertexAttribDivisor(c[0], 1);
        o += c[1];
      });
    }
    function subir(tipo, datos) {
      var b = gl.createBuffer();
      gl.bindBuffer(tipo, b);
      gl.bufferData(tipo, datos, gl.STATIC_DRAW);
      return b;
    }
    // Una bolsa: todas las piezas de una misma forma, que se dibujan juntas.
    function bolsa(f, cupo) {
      var B = { f: f, datos: new Float32Array(cupo * POR_PIEZA), n: 0, cupo: cupo };
      B.pieza = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, B.pieza);
      gl.bufferData(gl.ARRAY_BUFFER, B.datos.byteLength, gl.DYNAMIC_DRAW);
      var porPieza = [[8, 4, 1], [9, 4, 1], [10, 4, 1], [11, 4, 1], [12, 2, 1]];
      B.vaoR = gl.createVertexArray();
      gl.bindVertexArray(B.vaoR);
      subir(gl.ARRAY_BUFFER, f.relleno);
      campos([[0, 3], [1, 3], [2, 1]], 7);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.pieza);
      campos(porPieza, POR_PIEZA);
      B.vaoL = gl.createVertexArray();
      gl.bindVertexArray(B.vaoL);
      subir(gl.ARRAY_BUFFER, f.lineas);
      campos([[0, 3], [1, 3], [2, 2], [3, 3], [4, 3], [5, 2]], 16);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.pieza);
      campos(porPieza, POR_PIEZA);
      subir(gl.ELEMENT_ARRAY_BUFFER, f.indices);
      gl.bindVertexArray(null);
      return B;
    }
    var trazos = { datos: new Float32Array(1200 * 4 * 14), n: 0 };
    trazos.vao = gl.createVertexArray();
    gl.bindVertexArray(trazos.vao);
    trazos.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, trazos.buf);
    gl.bufferData(gl.ARRAY_BUFFER, trazos.datos.byteLength, gl.DYNAMIC_DRAW);
    campos([[0, 3], [1, 3], [2, 4], [3, 4]], 14);
    var ind = new Uint16Array(1200 * 6);
    for (var i = 0; i < 1200; i++) ind.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    subir(gl.ELEMENT_ARRAY_BUFFER, ind);
    gl.bindVertexArray(null);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    function mira(P, c) {
      gl.useProgram(P.p);
      gl.uniform3fv(P.u.uR, c.R);
      gl.uniform3fv(P.u.uU, c.U);
      gl.uniform3fv(P.u.uD, c.D);
      gl.uniform3fv(P.u.uC, c.c);
      gl.uniform4f(P.u.uV, c.zoom * 2 / c.w, c.zoom * 2 / c.h, c.sx * 2 / c.w, -c.sy * 2 / c.h);
      gl.uniform1f(P.u.uF, c.fondo);
      if (P.u.uPx) gl.uniform2f(P.u.uPx, c.w / 2, c.h / 2);
    }
    return {
      gl: gl, bolsa: bolsa, trazos: trazos,
      tamano: function (w, h) { lienzo.width = w; lienzo.height = h; },
      subirBolsa: function (B) {
        if (!B.n) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, B.pieza);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.datos, 0, B.n * POR_PIEZA);
      },
      // Un segmento 3D de grosor fijo en pantalla.
      trazo: function (a, b, grosor, color) {
        if (trazos.n >= 1200) return;
        var o = trazos.n++ * 56, d = trazos.datos;
        for (var e = 0; e < 2; e++) for (var l = -1; l < 2; l += 2) {
          d[o] = a[0]; d[o + 1] = a[1]; d[o + 2] = a[2]; d[o + 3] = b[0]; d[o + 4] = b[1]; d[o + 5] = b[2];
          d[o + 6] = e; d[o + 7] = l; d[o + 8] = grosor; d[o + 9] = 0;
          d[o + 10] = color[0]; d[o + 11] = color[1]; d[o + 12] = color[2]; d[o + 13] = color[3];
          o += 14;
        }
      },
      // piso: [altura, x0, y0, x1, y1] de la losa, o null.
      pintar: function (c, solidos, claras, piso, losa) {
        var k = lienzo.width / c.w;
        gl.viewport(0, 0, lienzo.width, lienzo.height);
        gl.clearColor(0.945, 0.902, 0.816, 1);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        var todas = solidos.concat(claras);
        function rellenar(L, sombra, tinte) {
          mira(relleno, c);
          gl.uniform3fv(relleno.u.uL, c.luz);
          gl.uniform2f(relleno.u.uLuz, c.luz[0] / c.luz[2], c.luz[1] / c.luz[2]);
          gl.uniform4f(relleno.u.uSombra, sombra ? sombra[0] : 0, 0, 0, sombra ? sombra[1] : 0);
          if (tinte) gl.uniform4fv(relleno.u.uTinte, tinte);
          if (piso) gl.uniform4f(relleno.u.uCaja, piso[1], piso[2], piso[3], piso[4]);
          L.forEach(function (B) {
            if (!B.n) return;
            gl.bindVertexArray(B.vaoR);
            gl.drawArraysInstanced(gl.TRIANGLES, 0, B.f.caras, B.n);
          });
        }
        function delinear(L, empuje) {
          mira(linea, c);
          gl.uniform1f(linea.u.uCerca, c.cerca);
          gl.enable(gl.BLEND);
          gl.depthMask(false);
          L.forEach(function (B) {
            if (!B.n) return;
            var tope = c.plena ? 9 : Math.max(0.6, B.f.grueso * c.zoom * 0.26); // una pieza flaca no se llena de tinta
            gl.uniform3f(linea.u.uG, Math.min(c.contorno, tope), Math.min(c.arista, tope), (empuje || 2.4) / c.zoom / c.fondo);
            gl.bindVertexArray(B.vaoL);
            gl.drawElementsInstanced(gl.TRIANGLES, B.f.indices.length, gl.UNSIGNED_INT, 0, B.n);
          });
          gl.depthMask(true);
          gl.disable(gl.BLEND);
        }
        // La sombra se aplana en el piso con un solo tono: no se oscurece donde se cruza.
        gl.disable(gl.DEPTH_TEST);
        rellenar(losa && losa.n ? todas.concat(losa) : todas, [c.suelo, 1], [mez(0.945, 0.871, c.sombra), mez(0.902, 0.808, c.sombra), mez(0.816, 0.702, c.sombra), 1]);
        gl.enable(gl.DEPTH_TEST);
        if (losa && losa.n) {
          gl.enable(gl.POLYGON_OFFSET_FILL);
          gl.polygonOffset(1, 1);
          rellenar([losa]);
          gl.disable(gl.POLYGON_OFFSET_FILL);
          rellenar(todas, [piso[0] + 1, 2], [0.812, 0.765, 0.729, 1]);
          delinear([losa]);
          gl.clear(gl.DEPTH_BUFFER_BIT);
        }
        if (trazos.n) {
          mira(trazo, c);
          gl.uniform1f(trazo.u.uZ, 0.5 / c.zoom / c.fondo);
          gl.bindVertexArray(trazos.vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, trazos.buf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, trazos.datos, 0, trazos.n * 56);
          gl.enable(gl.BLEND);
          gl.depthMask(!piso); // en el piso no estorban a nadie; las cuerdas si pasan por delante
          gl.drawElements(gl.TRIANGLES, trazos.n * 6, gl.UNSIGNED_SHORT, 0);
          gl.depthMask(true);
          gl.disable(gl.BLEND);
        }
        rellenar(solidos);
        delinear(solidos);
        if (claras.length) {
          gl.enable(gl.BLEND);
          gl.depthMask(false);
          rellenar(claras);
          gl.depthMask(true);
          delinear(claras, 0.15);
        }
        gl.bindVertexArray(null);
        return k;
      },
      soltar: function () {
        var x = gl.getExtension('WEBGL_lose_context');
        if (x) x.loseContext();
      },
    };
  }

  // ------------------------------------------------------------------
  // EL ARCO: cada pieza sabe su sitio, hacia donde se separa y cuando llega.
  // ------------------------------------------------------------------
  var ANCHO = 3577.3, FONDO = 617.3, ALTO = 3566.7, MEDIO = 1788.65;
  var CENTRO = 15942.9 / 2;
  var LOSA = [MEDIO - CENTRO, FONDO / 2 - 13842.9];  // esquina del lote: el arco queda de puerta
  var BLANCO = [0.992, 0.988, 0.984], GRIS = [0.851, 0.816, 0.796], CLARO = [0.929, 0.906, 0.894], TINTA = [0.129, 0.106, 0.094];

  function niveles(x, a, b) { // de coordenada a -1..1, por tramos
    for (var i = 1; i < a.length; i++) if (x <= a[i] || i === a.length - 1) return mez(b[i - 1], b[i], lim((x - a[i - 1]) / (a[i] - a[i - 1]), 0, 1));
    return b[0];
  }
  function prepararArco(arco) {
    var paneles = [], heroe = null;
    arco.forEach(function (p) {
      var n = p.forma.nombre, c = p.c, m = orienta(p.op), i;
      p.nombre = n;
      if (n === 'tubo') { m = m.slice(); for (i = 2; i < 9; i += 3) m[i] *= p.largo; }
      if (n === 'lamina') m = [[5, 0, 0, 0, 610, 0, 0, 0, p.largo], [610, 0, 0, 0, 5, 0, 0, 0, p.largo], [p.largo, 0, 0, 0, 610, 0, 0, 0, 5]][p.op];
      p.m = m;
      var der = p.mod === 1 || p.mod === 3, esq = p.mod > 1;
      p.lejos = [
        esq ? (der ? niveles(c[0], [1789, 3005, 3532], [-1, 0, 1]) : niveles(c[0], [45, 572, 1789], [-1, 0, 1])) :
          (der ? niveles(c[0], [3005, 3532], [-1, 1]) : niveles(c[0], [45, 572], [-1, 1])),
        niveles(c[1], [45, 572], [-1, 1]),
        esq ? niveles(c[2], [1780, 2996, 3523], [-1, 0, 1]) : niveles(c[2], [20, 1780], [-1, 1]),
      ];
      p.aparte = [der ? 1 : -1, 0, esq ? 1 : -1];
      if (n === 'lamina' || n === 'tapa' || n === 'curva') {
        p.panel = p.extra;
        paneles[p.panel] = p;
        if (n === 'curva') { var q = [c[0] - 1789, c[2] - 1780], l = Math.hypot(q[0], q[1]); p.viene = [-q[0] / l, 0, -q[1] / l]; }
        else if (n === 'tapa') p.viene = [0, c[1] > 300 ? 1 : -1, 0];
        else if (p.op === 0) p.viene = [Math.abs(c[0] - 611) < 5 ? 1 : Math.abs(c[0] - 2966) < 5 ? -1 : c[0] < MEDIO ? -1 : 1, 0, 0];
        else p.viene = p.op === 1 ? [0, c[1] > 300 ? 1 : -1, 0] : [0, 0, 1];
      }
      if (n === 'tornillo') {
        p.panel = p.extra & 31;
        p.viene = [0, 0, 0];
        p.viene[(p.extra >> 5) & 3] = p.extra & 128 ? 1 : -1;
      }
      if (n === 'tubo' && p.mod === 0 && p.largo > 1500 && c[0] < 100 && c[1] > 500) heroe = p;
    });
    crecer(arco);
    // Las laminas llegan de abajo hacia arriba.
    paneles.slice().sort(function (a, b) { return a.c[2] - b.c[2] || a.c[0] - b.c[0]; }).forEach(function (p, i, t) { p.turno = i / (t.length - 1); });
    arco.forEach(function (p) { if (p.nombre === 'tornillo') p.turno = paneles[p.panel] ? paneles[p.panel].turno : 1; });
    return heroe;
  }

  // Cada modulo se dibuja desde una esquina: la linea sale de ahi, llega al
  // siguiente conector y sigue. nace es el momento (0 a 1) en que aparece cada pieza.
  var RAICES = [[54, 564, 45], [3524, 564, 45], [54, 564, 3515], [3524, 564, 3515]];
  function crecer(arco) {
    var nudos = arco.filter(function (p) { return /^con/.test(p.nombre); }).map(function (p) { return p.c; });
    function nudo(q) {
      for (var i = 0; i < nudos.length; i++) if (Math.hypot(nudos[i][0] - q[0], nudos[i][1] - q[1], nudos[i][2] - q[2]) < 75) return i;
      return nudos.push(q) - 1;
    }
    RAICES.forEach(function (raiz, mod) {
      var mias = arco.filter(function (p) { return p.mod === mod; }), T = {}, tubos = mias.filter(function (p) { return p.nombre === 'tubo'; }), tope = 0, sigue = true;
      tubos.forEach(function (p) {
        var e = [p.m[2], p.m[5], p.m[8]].map(function (x) { return x / 2; });
        p.eje = e;
        p.a = nudo([p.c[0] - e[0], p.c[1] - e[1], p.c[2] - e[2]]);
        p.b = nudo([p.c[0] + e[0], p.c[1] + e[1], p.c[2] + e[2]]);
      });
      T[nudo(raiz)] = 0;
      while (sigue) { // el camino mas corto a cada nudo
        sigue = false;
        tubos.forEach(function (p) {
          [[p.a, p.b], [p.b, p.a]].forEach(function (q) {
            if (T[q[0]] !== undefined && !(T[q[1]] <= T[q[0]] + p.largo + 1)) { T[q[1]] = T[q[0]] + p.largo; sigue = true; }
          });
        });
        if (sigue) continue;
        // La esquina derecha tiene perfiles que no tocan su raiz: arrancan por el nudo mas cercano.
        var lejos = 1e9, otro = -1;
        tubos.forEach(function (p) {
          [p.a, p.b].forEach(function (k) {
            var d = Math.hypot(nudos[k][0] - raiz[0], nudos[k][1] - raiz[1], nudos[k][2] - raiz[2]);
            if (T[k] === undefined && d < lejos) { lejos = d; otro = k; }
          });
        });
        if (otro >= 0) { T[otro] = lejos; sigue = true; }
      }
      tubos.forEach(function (p) {
        p.desde = T[p.a] <= T[p.b] ? -1 : 1; // la punta de la que sale
        p.nace = Math.min(T[p.a], T[p.b]);
        p.llega = p.nace + p.largo;
        tope = Math.max(tope, p.llega);
      });
      mias.forEach(function (p) {
        if (p.nombre === 'tubo') return;
        var d = 1e9;
        tubos.forEach(function (t) {
          var l2 = 4 * punto(t.eje, t.eje), q = [p.c[0] - t.c[0], p.c[1] - t.c[1], p.c[2] - t.c[2]], u = lim(2 * punto(q, t.eje) / l2 + 0.5, 0, 1);
          var x = (u * 2 - 1), h = Math.hypot(q[0] - t.eje[0] * x, q[1] - t.eje[1] * x, q[2] - t.eje[2] * x);
          if (h < d) { d = h; p.nace = t.nace + t.largo * (t.desde < 0 ? u : 1 - u); }
        });
        p.llega = p.nace + 90;
      });
      var cerca = nudo(raiz);
      mias.forEach(function (p) {
        p.raiz = p.nombre === 'tubo' ? p.a === cerca || p.b === cerca : Math.hypot(p.c[0] - raiz[0], p.c[1] - raiz[1], p.c[2] - raiz[2]) < 170;
        p.nace /= tope + 90;
        p.llega /= tope + 90;
      });
    });
  }

  // ------------------------------------------------------------------
  // LAS PROPUESTAS: de nudos a piezas del kit.
  // ------------------------------------------------------------------
  var CLASES = { 1: 'brazo1', 5: 'brazo2r', 3: 'brazo2l', 7: 'brazo3', 15: 'brazo4' };
  var CLASE_DE = {};
  Object.keys(CLASES).forEach(function (m) {
    for (var k = 0; k < 4; k++) {
      var r = ((m << k) | (m >> (4 - k))) & 15;
      if (!CLASE_DE[r]) CLASE_DE[r] = [CLASES[m], k];
    }
  });
  // x, y en centimetros del lote; abajo y arriba: 0 columna, -1 nada, 1 a 15 los brazos.
  function piezasDe(nudos) {
    var P = [];
    nudos.forEach(function (n) {
      var x = n[0] * 10 + LOSA[0], y = n[1] * 10 + LOSA[1];
      if (n[2] === 0) P.push({ cl: 'columna', x: x, y: y, z: 1800, g: 0 });
      else if (n[2] > 0) P.push({ cl: CLASE_DE[n[2]][0] + '-', x: x, y: y, z: 1800, g: CLASE_DE[n[2]][1] });
      if (n[3] === 0) P.push({ cl: 'columna', x: x, y: y, z: 3600, g: 0 });
      else if (n[3] > 0) P.push({ cl: CLASE_DE[n[3]][0], x: x, y: y, z: 1800, g: CLASE_DE[n[3]][1] });
    });
    return P;
  }
  // Por donde se camina en cada uso, en metros del lote.
  var RUTAS = {
    entrada: [[7.97, 17.3], [7.97, 9.3]],
    museo: [[11.05, 17.4], [11.05, 4.9], [4.9, 4.9], [4.9, 11.05], [7.97, 11.05], [7.97, 7.97], [14.14, 7.97], [14.14, 17.4]],
    pasarela: [[1.8, 18], [1.8, 1.8], [7.97, 1.8], [7.97, 14.14], [14.14, 14.14], [14.14, -2.4]],
    tienda: [[18, 7.6], [11, 7.6], [11, 4.8], [4.9, 4.8], [4.9, 10.95], [11, 10.95], [11, 8.6], [18, 8.6]],
    plaza: [[-0.5, 18.4], [4.5, 16.9], [4.5, 5], [10.6, 5], [10.6, 16.9], [-0.5, 19.6]],
    pesebreras: [[1.5, 18], [1.5, -2.4]],
  };
  function redondear(pts, radio) {
    var S = [pts[0]];
    for (var i = 1; i < pts.length - 1; i++) {
      var a = pts[i - 1], b = pts[i], c = pts[i + 1];
      var u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      var r = Math.min(radio, lu / 2, lv / 2), p = [b[0] + u[0] / lu * r, b[1] + u[1] / lu * r], q = [b[0] + v[0] / lv * r, b[1] + v[1] / lv * r];
      for (var k = 0; k <= 8; k++) {
        var t = k / 8;
        S.push([(1 - t) * (1 - t) * p[0] + 2 * t * (1 - t) * b[0] + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * t * (1 - t) * b[1] + t * t * q[1]]);
      }
    }
    S.push(pts[pts.length - 1]);
    return S;
  }

  // ------------------------------------------------------------------
  // LA PIEZA
  // ------------------------------------------------------------------
  // caja: .armado, el tramo alto que da el recorrido. op: rueda (lo que baja),
  // idioma, quieto (menos movimiento), texto (donde va lo que dice cada paso; si no
  // da nada, va sobre la hoja).
  function abrir(caja, op) {
    var es = op.idioma === 'es' ? TEXTOS.es : TEXTOS.en, quieto = !!op.quieto;
    var F, M, hoja = caja.querySelector('.armado__hoja'), lienzo = document.createElement('canvas');
    try {
      F = formas();
      M = Motor(lienzo);
    } catch (e) { if (window.console) console.warn(e); }
    if (!M) return null;

    // ---- Bolsas: cuantas piezas de cada forma caben
    var cupos = {}, usos = {};
    F.arco.forEach(function (p) { cupos[p.forma.nombre] = (cupos[p.forma.nombre] || 0) + 1; });
    var heroe = prepararArco(F.arco), kit = {};
    // Las tres piezas que llevan etiqueta en el paso de la esquina.
    var conector = F.arco.filter(function (p) { return p.mod === 0 && p.raiz && p.nombre === 'con3'; })[0];
    var bloque = F.arco.filter(function (p) { return p.mod === 0 && p.raiz && p.nombre === 'bloque'; }).sort(function (a, b) { return a.c[0] - b.c[0] || a.c[2] - b.c[2]; })[0];
    [heroe, conector, bloque].forEach(function (p) { p.nota = true; });
    LUGARES.forEach(function (l) {
      usos[l] = window.GALOPEA.usos[l] ? piezasDe(window.GALOPEA.usos[l]) : [];
      var n = {};
      usos[l].forEach(function (p) { n[p.cl] = (n[p.cl] || 0) + 1; });
      Object.keys(n).forEach(function (c) { kit[c] = Math.max(kit[c] || 0, n[c]); });
    });
    ['columna', 'brazo1', 'brazo2r', 'brazo2l', 'brazo3', 'brazo4'].forEach(function (c) { cupos[c] = (kit[c] || 0) + (kit[c + '-'] || 0) + 80; });
    var bolsas = {};
    Object.keys(cupos).forEach(function (n) { bolsas[n] = M.bolsa(F.porNombre[n], cupos[n]); });
    var losa = M.bolsa(F.porNombre.lamina, 1);
    var SOLIDAS = ['tubo', 'con3', 'con4', 'bloque', 'placa', 'inserto', 'tornillo', 'columna', 'brazo1', 'brazo2r', 'brazo2l', 'brazo3', 'brazo4'].map(function (n) { return bolsas[n]; });
    var CLARAS = ['lamina', 'curva', 'tapa'].map(function (n) { return bolsas[n]; });

    function poner(B, m, x, y, z, c, a, tinta) {
      if (B.n >= B.cupo) return;
      var o = B.n++ * POR_PIEZA, d = B.datos;
      d[o] = m[0]; d[o + 1] = m[1]; d[o + 2] = m[2]; d[o + 3] = x;
      d[o + 4] = m[3]; d[o + 5] = m[4]; d[o + 6] = m[5]; d[o + 7] = y;
      d[o + 8] = m[6]; d[o + 9] = m[7]; d[o + 10] = m[8]; d[o + 11] = z;
      d[o + 12] = c[0]; d[o + 13] = c[1]; d[o + 14] = c[2]; d[o + 15] = a;
      d[o + 16] = tinta; d[o + 17] = 0;
    }

    // ---- Estado
    var W = 0, H = 0, poses = [], retrato = null, arrastra = null;
    var crudo = 0;              // donde va la rueda, en pasos
    var s = quieto ? 0 : 6;     // lo que se ve: entra armado y se devuelve hasta la linea
    var entrada = quieto ? 1 : 0;
    var lugar = -1;             // -1 armando; 0 a 5 un uso; 6 dibujar
    var piel = 0, color = PIELES[0].slice(), colorDe = null, tColor = 0;
    var gira = [0, 0], suelta = [0, 0];
    var cam = null, vivo = true, visto = true, pidiendo = 0, antes = 0, ahora = 0;
    var ruta = null, rutaT = 0;
    var arcoFuera = 0;          // 0 en su puesto; 1 lejos del lote

    // ---- Vuelos: cada pieza del kit va de donde este a su nuevo sitio
    var volantes = [];
    function afuera(x, y, lejos) {
      var cx = LOSA[0] + CENTRO, cy = LOSA[1] + CENTRO, a = Math.atan2(y - cy, x - cx), r = lejos || 26000;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }
    Object.keys(kit).forEach(function (cl, k) {
      for (var i = 0; i < kit[cl]; i++) {
        var a = (i * 2.399 + k) % 6.283, p = afuera(LOSA[0] + CENTRO + Math.cos(a), LOSA[1] + CENTRO + Math.sin(a));
        volantes.push({ cl: cl, forma: cl.replace('-', ''), esp: /-$/.test(cl) ? -1 : 1, x: p[0], y: p[1], z: 4200, g: 0, en: false, t: 1 });
      }
    });
    function repartir(lista) {
      var libres = {}, cx = LOSA[0] + CENTRO, cy = LOSA[1] + CENTRO;
      volantes.forEach(function (v) { (libres[v.cl] = libres[v.cl] || []).push(v); v.a = null; });
      var pares = [];
      lista.forEach(function (p) {
        (libres[p.cl] || []).forEach(function (v) {
          pares.push([Math.hypot(v.x - p.x, v.y - p.y) + (v.g % 4 === p.g ? 0 : 900) + (Math.abs(v.z - p.z) > 10 ? 400 : 0), v, p]);
        });
      });
      pares.sort(function (a, b) { return a[0] - b[0]; });
      var puesta = new Set();
      pares.forEach(function (q) {
        if (q[1].a || puesta.has(q[2])) return;
        q[1].a = q[2];
        puesta.add(q[2]);
      });
      volantes.forEach(function (v) {
        var p = v.a, q = p ? [p.x, p.y] : afuera(v.x, v.y);
        if (!p && !v.en) return;
        var giro = p ? p.g + Math.round((v.g - p.g) / 4) * 4 : v.g;
        if (p && v.en && Math.hypot(v.x - p.x, v.y - p.y) < 1 && Math.abs(v.g - giro) < 0.01 && Math.abs(v.z - p.z) < 1) return;
        var orden = p ? Math.hypot(p.x - cx, p.y - cy) / 11500 : 1 - Math.hypot(v.x - cx, v.y - cy) / 11500;
        v.de = [v.x, v.y, v.z, v.g];
        v.para = [q[0], q[1], p ? p.z : 4200, giro];
        v.alto = Math.max(v.z, p ? p.z : 0) + (v.forma === 'columna' ? 1700 : 2300);
        v.espera = (p ? 0.16 : 0) + lim(orden, 0, 1) * 0.42 + (v.forma === 'columna' ? 0 : 0.12);
        v.dura = quieto ? 0.001 : 1.15;
        if (quieto) v.espera = 0;
        v.t = 0;
        v.en = true;
        v.sale = !p;
      });
    }
    function mover(dt) {
      var quedan = false;
      volantes.forEach(function (v) {
        if (v.t >= 1) return;
        v.t = Math.min(1, v.t + (v.espera > 0 ? 0 : dt / v.dura));
        if (v.espera > 0) { v.espera -= dt; quedan = true; return; }
        var t = v.t, h = suave(tramo(t, 0.1, 0.84)), sube = suave(tramo(t, 0, 0.4)), baja = Math.pow(tramo(t, 0.6, 1), 2) * (3 - 2 * tramo(t, 0.6, 1));
        v.x = mez(v.de[0], v.para[0], h);
        v.y = mez(v.de[1], v.para[1], h);
        v.g = mez(v.de[3], v.para[3], h);
        v.z = mez(mez(v.de[2], v.alto, sube), v.para[2], v.sale ? 0 : baja);
        if (t >= 1) { if (v.sale) v.en = false; } else quedan = true;
      });
      return quedan;
    }

    // ---- Tu linea: celdas por donde pasa y arcos que cruza
    var NODO = [0, 1, 2, 3, 4, 5].map(function (i) { return 257.1 + i * 3085.7; });
    var camino = [], propias = {}, dibujando = false, demo = 0, demoT = 0, propio = false;
    var DEMO = [[0, 3], [1, 3], [1, 4], [2, 4], [2, 3], [2, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2]];
    function celda(i, j) { return [(NODO[i] + NODO[i + 1]) / 2, (NODO[j] + NODO[j + 1]) / 2]; }
    function bordes() { // las puertas del camino: por donde entra y por donde sale
      if (!camino.length) return [];
      var B = [], n = camino.length, f = camino[0], u = camino[n - 1];
      function puerta(c, d) {
        if (d[0] === 1 && c[0] === 4 || d[0] === -1 && c[0] === 0 || d[1] === 1 && c[1] === 4 || d[1] === -1 && c[1] === 0) B.push([c, d]);
      }
      if (n > 1) {
        puerta(f, [f[0] - camino[1][0], f[1] - camino[1][1]]);
        puerta(u, [u[0] - camino[n - 2][0], u[1] - camino[n - 2][1]]);
      }
      return B;
    }
    function cruces() {
      var C = {};
      function uno(c, d) {
        if (d[0]) { var i = c[0] + (d[0] > 0 ? 1 : 0); C['x' + i + c[1]] = [[i, c[1], 2], [i, c[1] + 1, 8]]; }
        else { var j = c[1] + (d[1] > 0 ? 1 : 0); C['y' + c[0] + j] = [[c[0], j, 1], [c[0] + 1, j, 4]]; }
      }
      for (var k = 1; k < camino.length; k++) uno(camino[k - 1], [camino[k][0] - camino[k - 1][0], camino[k][1] - camino[k - 1][1]]);
      bordes().forEach(function (b) { uno(b[0], b[1]); });
      return C;
    }
    function acomodar() {
      var C = cruces(), mascara = {}, k;
      for (k in C) C[k].forEach(function (n) { var q = n[0] + '_' + n[1]; mascara[q] = (mascara[q] || 0) | n[2]; });
      for (k in propias) if (!mascara[k] && !propias[k].sale) { propias[k].sale = true; propias[k].t = 0; }
      for (k in mascara) {
        var a = propias[k];
        if (!a || a.sale) propias[k] = { m: mascara[k], t: quieto ? 1 : 0, i: +k[0], j: +k[2] };
        else if (a.m !== mascara[k]) { a.m = mascara[k]; a.salto = quieto ? 1 : 0; }
      }
      cuenta(Object.keys(C).length);
    }
    function cuenta(n) {
      if (contador) contador.textContent = n ? n + ' ' + es.arcos[n === 1 ? 0 : 1] : '';
      if (borrar) borrar.hidden = !(propio && n);
    }
    function pasarPor(c) {
      var n = camino.length, u = camino[n - 1];
      if (u && u[0] === c[0] && u[1] === c[1]) return;
      if (n > 1 && camino[n - 2][0] === c[0] && camino[n - 2][1] === c[1]) camino.pop(); // devolverse borra
      else if (!u) camino.push(c);
      else { // si el dedo va rapido, se llena paso a paso
        var g = 0;
        while ((u[0] !== c[0] || u[1] !== c[1]) && g++ < 12) {
          var dx = c[0] - u[0], dy = c[1] - u[1];
          u = Math.abs(dx) >= Math.abs(dy) ? [u[0] + Math.sign(dx), u[1]] : [u[0], u[1] + Math.sign(dy)];
          camino.push(u);
        }
      }
      if (camino.length > 40) camino.shift();
      acomodar();
      pedir();
    }
    function limpiar() { camino = []; demo = -1; acomodar(); pedir(); }

    // ---- Texto y controles
    hoja.insertAdjacentHTML('beforeend',
      '<svg class="armado__notas" aria-hidden="true"></svg>' +
      '<div class="armado__texto"><h3 class="armado__titulo"></h3><p class="armado__frase"></p></div>' +
      '<div class="armado__pie">' +
        '<div class="armado__usos" role="group"></div>' +
        '<div class="armado__pieles" role="group"></div>' +
        '<p class="armado__cuenta"><span></span><button type="button" hidden></button></p>' +
      '</div>' +
      '<div class="armado__linea" role="group"><span class="armado__avance"></span></div>');
    lienzo.className = 'armado__lienzo';
    lienzo.tabIndex = 0;
    lienzo.setAttribute('role', 'img');
    lienzo.setAttribute('aria-label', es.lienzo);
    hoja.insertBefore(lienzo, hoja.querySelector('.armado__notas'));
    var titulo = hoja.querySelector('.armado__titulo'), frase = hoja.querySelector('.armado__frase'), cajaTexto = hoja.querySelector('.armado__texto');
    var notas = hoja.querySelector('.armado__notas'), cajaUsos = hoja.querySelector('.armado__usos'), cajaPieles = hoja.querySelector('.armado__pieles');
    var cajaPie = hoja.querySelector('.armado__pie'), cajaLinea = hoja.querySelector('.armado__linea'), avance = hoja.querySelector('.armado__avance');
    var contador = hoja.querySelector('.armado__cuenta span'), borrar = hoja.querySelector('.armado__cuenta button');
    borrar.textContent = es.borrar;
    borrar.addEventListener('click', function () { propio = true; limpiar(); });
    cajaUsos.setAttribute('aria-label', es.uso);
    cajaPieles.setAttribute('aria-label', es.piel);
    cajaLinea.setAttribute('aria-label', es.pasosNav);
    function boton(donde, clase, texto, alHacer) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = clase;
      if (texto) b.textContent = texto;
      b.addEventListener('click', alHacer);
      donde.appendChild(b);
      return b;
    }
    var bUsos = LUGARES.concat('dibujo').map(function (l, i) {
      return boton(cajaUsos, 'armado__uso', l === 'dibujo' ? es.tuLinea : es.lugares[l][0], function () { ir(ARMADO + i); });
    });
    var bPieles = PIELES.map(function (p, i) {
      var b = boton(cajaPieles, 'armado__piel', '', function () { vestir(i); });
      b.style.setProperty('--piel', 'rgb(' + p.slice(0, 3).map(function (x) { return Math.round(x * 255); }).join() + ')');
      b.setAttribute('aria-label', es.pieles[i]);
      b.title = es.pieles[i];
      return b;
    });
    var bPasos = [];
    for (var ip = 0; ip <= ULTIMO; ip++) (function (i) {
      var nombre = i < ARMADO ? es.pasos[i][0] : i < ULTIMO ? es.lugares[LUGARES[i - ARMADO]][0] : es.tuLinea;
      var b = boton(cajaLinea, 'armado__paso', '', function () { ir(i); });
      b.style.left = i / ULTIMO * 100 + '%';
      b.setAttribute('aria-label', nombre);
      bPasos.push(b);
    })(ip);
    function vestir(i) {
      colorDe = color.slice();
      piel = i;
      tColor = quieto ? 1 : 0;
      if (quieto) color = PIELES[i].slice();
      bPieles.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
      pedir();
    }
    var etiquetas = es.partes.map(function (n) {
      var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = '<line/><circle r="4.5"/><text>' + n + '</text>';
      notas.appendChild(g);
      return g;
    });

    var pasoTexto = -1;
    function ponerTexto(i) {
      var l = i >= ARMADO && i < ULTIMO ? es.lugares[LUGARES[i - ARMADO]] : null;
      titulo.textContent = l ? es.usos : i === ULTIMO ? es.dibujo[0] : es.pasos[i][0];
      frase.textContent = '';
      if (l) { var b = document.createElement('b'); b.textContent = l[0] + '. '; frase.append(b, l[1]); }
      else frase.textContent = i === ULTIMO ? es.dibujo[1] : es.pasos[i][1];
    }
    function escribir(i) {
      if (i === pasoTexto) return;
      pasoTexto = i;
      var antesT = titulo.textContent;
      ponerTexto(i);
      [titulo.textContent !== antesT && titulo, frase].forEach(function (el) {
        if (!el || quieto) return;
        el.classList.remove('entra');
        void el.offsetWidth;
        el.classList.add('entra');
      });
      hoja.classList.toggle('con-piel', i >= 6);
      hoja.classList.toggle('con-usos', i >= ARMADO);
      hoja.classList.toggle('con-dibujo', i === ULTIMO);
      bUsos.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i - ARMADO); });
      bPasos.forEach(function (b, k) { b.toggleAttribute('aria-current', k === i); b.classList.toggle('is-hecho', k <= i); });
      rotular();
    }
    // Lo que dice el cursor sobre el dibujo (lo muestra mosaico.js).
    function rotular() {
      lienzo.setAttribute('data-cursor', arrastra ? '' : pasoTexto === ULTIMO ? es.dibuja : es.gira);
      hoja.classList.toggle('is-arrastra', !!arrastra);
      if (op.alCambiar) op.alCambiar();
    }

    // ---- Recorrido
    function medirRueda() {
      var a = caja.getBoundingClientRect(), b = hoja.getBoundingClientRect(), total = a.height - b.height;
      crudo = total > 0 ? lim((b.top - a.top) / total, 0, 1) * ULTIMO : 0;
    }
    function ir(i) {
      var a = caja.getBoundingClientRect(), b = hoja.getBoundingClientRect(), total = a.height - b.height;
      var ya = lim((b.top - a.top) / total, 0, 1) * total;
      op.rueda().scrollTop += (i / ULTIMO) * total - ya + (i ? 1 : 0);
      medirRueda();
      pedir();
    }

    // ---- Camara
    function base(yaw, cab) {
      var sa = Math.sin(yaw * RAD), ca = Math.cos(yaw * RAD), se = Math.sin(cab * RAD), ce = Math.cos(cab * RAD);
      return { R: [ca, sa, 0], U: [-se * sa, se * ca, ce], D: [ce * sa, -ce * ca, se] };
    }
    // La vista que mete esos puntos en el area A de la hoja.
    function encuadra(pts, yaw, cab, A, llena) {
      var b = base(yaw, cab), m = [0, 0, 0], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      pts.forEach(function (p) { for (var k = 0; k < 3; k++) m[k] += p[k] / pts.length; });
      pts.forEach(function (p) {
        var q = [p[0] - m[0], p[1] - m[1], p[2] - m[2]], x = punto(q, b.R), y = punto(q, b.U);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      });
      var z = Math.min(A.w / (x1 - x0), A.h / (y1 - y0)) * (llena || 1), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      return { yaw: yaw, cab: cab, zoom: z, sx: A.x + A.w / 2 - W / 2, sy: A.y + A.h / 2 - H / 2,
        c: [0, 1, 2].map(function (k) { return m[k] + b.R[k] * cx + b.U[k] * cy; }) };
    }
    function caja3(x0, y0, z0, x1, y1, z1) {
      var P = [];
      [x0, x1].forEach(function (x) { [y0, y1].forEach(function (y) { [z0, z1].forEach(function (z) { P.push([x, y, z]); }); }); });
      return P;
    }
    var SEPARA = [260, 0, 330];   // cuanto se apartan los modulos antes de juntarse
    // La punta del primer perfil, acostado y aparte: ahi arranca todo.
    var FIN = [heroe.c[0] - SEPARA[0], SEPARA[2] - heroe.c[2] + heroe.largo / 2, heroe.c[1]];
    function encuadrar() {
      var chico = W < 560, m = chico ? 18 : 34, alto = [], i;
      for (i = 0; i <= ULTIMO; i++) { ponerTexto(i); alto.push(cajaTexto.offsetHeight); }
      ponerTexto(Math.max(0, pasoTexto));
      function area(a, b) { // el espacio libre entre los pasos a y b: debajo del texto y encima de los controles
        var y = cajaTexto.parentNode === hoja ? cajaTexto.offsetTop + Math.max.apply(null, alto.slice(a, b + 1)) + (chico ? 14 : 22) : m;
        var abajo = a < 6 ? 46 : chico ? H - cajaPie.offsetTop + 10 : a < 7 ? 102 : 64; // el 6 solo tiene los colores
        return { x: m, y: y, w: W - 2 * m, h: Math.max(140, H - y - abajo) };
      }
      // El lote no pisa la lista de usos: se corre a la derecha hasta librarla.
      function librar(puntos, yaw, cab, A) {
        var B = base(yaw, cab), v, choca, vueltas = 0;
        do {
          v = encuadra(puntos, yaw, cab, A);
          var q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (e) {
            var p = [LOSA[0] + 2 * CENTRO * e[0] - v.c[0], LOSA[1] + 2 * CENTRO * e[1] - v.c[1], -200 - v.c[2]];
            return [W / 2 + v.sx + punto(p, B.R) * v.zoom, H / 2 + v.sy - punto(p, B.U) * v.zoom];
          });
          choca = !chico && bUsos.some(function (b) {
            var x = cajaPie.offsetLeft + b.offsetLeft + b.offsetWidth + 14, y = cajaPie.offsetTop + b.offsetTop - 2, mas = 0, menos = 0;
            q.forEach(function (a, i) {
              var c = q[(i + 1) % 4];
              if ((c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0]) > 0) mas++; else menos++;
            });
            return !mas || !menos;
          });
          A = { x: A.x + 10, y: A.y, w: A.w - 10, h: A.h };
        } while (choca && ++vueltas < 24);
        return v;
      }
      var P = area(1, 1), lado = Math.min(P.w, P.h), arco = caja3(0, 0, 0, ANCHO, FONDO, ALTO);
      var lote = [LOSA[0] + 2 * CENTRO, LOSA[1] + 2 * CENTRO], U = area(ARMADO, ULTIMO - 1), entradaA = area(ARMADO, ARMADO);
      if (!chico) entradaA.h -= entradaA.h * 0.1;
      var linea = { yaw: 270, cab: 0, zoom: 1.7 / 40, sx: 0, sy: 0, c: [FIN[0], FIN[1] - (W * 0.5 + 80) / (1.7 / 40), FIN[2]] };
      var perfil = encuadra([FIN, [FIN[0] + 1, FIN[1], FIN[2]]], 225, 33, P);
      perfil.zoom = lado * 0.3 / 40;
      var b1 = base(225, 33), corre = lado * 0.1 / perfil.zoom; // el perfil se va hacia arriba a la derecha
      perfil.c = [0, 1, 2].map(function (k) { return FIN[k] + b1.R[k] * corre + b1.U[k] * corre * 0.5; });
      poses = [
        linea,
        perfil,
        encuadra(caja3(FIN[0] - 60, FIN[1] - 330, FIN[2] - 330, FIN[0] + 330, FIN[1] + 130, FIN[2] + 40), 225, 33, area(2, 2)),
        encuadra(caja3(-300, -ALTO - 330, 0, ANCHO + 300, 370, FONDO), 222, 42, area(3, 3)),
        encuadra(caja3(0, -ALTO, 0, ANCHO, 0, FONDO), 220, 40, area(4, 4), 0.98),
        encuadra(caja3(-150, 0, 0, ANCHO + 150, FONDO, ALTO), 214, 16, area(5, 5), 0.86),
        encuadra(arco, 210, 14, area(6, 6), 0.94),
        encuadra(caja3(MEDIO - 3300, FONDO / 2 - 3300, -200, MEDIO + 3300, FONDO / 2 + 2100, 0).concat(arco), 219, 24, entradaA, 0.96),
        librar([[LOSA[0], LOSA[1], -200], [lote[0], LOSA[1], -200], [LOSA[0], lote[1], -200], [lote[0], lote[1], -200], [LOSA[0], LOSA[1], 3600], [lote[0], LOSA[1], 3600]], 225, 35, U),
        librar(caja3(LOSA[0], LOSA[1], -200, lote[0], lote[1], 1200), 225, 50, area(ULTIMO, ULTIMO)),
      ];
      // El arco tal como esta en la portada: de ahi arranca al abrir la ficha.
      var M0 = chico ? Math.min(W, H) : Math.max(W, H);
      retrato = encuadra(arco, 210, 14, { x: W / 2 - M0 * 0.36, y: H / 2 - M0 * 0.36, w: M0 * 0.72, h: M0 * 0.72 });
    }
    function camara() {
      var i = Math.min(poses.length - 2, Math.floor(s)), t = suave(tramo(s - i, 0.06, 0.94)), a = poses[i], b = poses[i + 1];
      function entre(a, b, t) {
        var z = Math.exp(mez(Math.log(a.zoom), Math.log(b.zoom), t));
        var k = Math.abs(b.zoom / a.zoom - 1) > 0.04 ? (1 / z - 1 / a.zoom) / (1 / b.zoom - 1 / a.zoom) : t;
        return { yaw: mez(a.yaw, b.yaw, t), cab: mez(a.cab, b.cab, t), zoom: z, sx: mez(a.sx, b.sx, t), sy: mez(a.sy, b.sy, t),
          c: [0, 1, 2].map(function (j) { return mez(a.c[j], b.c[j], k); }) };
      }
      var v = entre(a, b, t);
      if (entrada < 1) v = entre(retrato, v, suave(tramo(entrada, 0.08, 0.4)));
      var g = base(v.yaw + gira[0], lim(v.cab + gira[1], s < 0.5 ? -4 : 4, 80)), z = v.zoom;
      g.zoom = z; g.c = v.c; g.sx = v.sx; g.sy = v.sy;
      g.w = W; g.h = H;
      g.fondo = 90000;
      var l = [0.12, 0.62, 0.86], n = Math.hypot(l[0], l[1], l[2]);
      g.luz = [l[0] / n, l[1] / n, l[2] / n];
      var lejos = tramo(Math.log(z), Math.log(0.12), Math.log(0.03));
      g.contorno = mez(1.9, 1.15, lejos);
      g.arista = mez(1.05, 0.75, lejos);
      g.cerca = tramo(z, 0.28, 0.7);
      g.suelo = s > 6.3 ? -200 : 0;
      g.sombra = tramo(s, 2.2, 2.7);
      g.plena = s < 1.5; // la linea del comienzo si: es el perfil visto de lejos
      return g;
    }
    function aPantalla(p) {
      var q = [p[0] - cam.c[0], p[1] - cam.c[1], p[2] - cam.c[2]];
      return [W / 2 + cam.sx + punto(q, cam.R) * cam.zoom, H / 2 + cam.sy - punto(q, cam.U) * cam.zoom];
    }
    function alPiso(x, y) { // del dedo al piso de la losa (z = 0)
      var a = (x - W / 2 - cam.sx) / cam.zoom, b = -(y - H / 2 - cam.sy) / cam.zoom;
      var p = [0, 1, 2].map(function (k) { return cam.c[k] + cam.R[k] * a + cam.U[k] * b; }), t = -p[2] / cam.D[2];
      return [p[0] + cam.D[0] * t - LOSA[0], p[1] + cam.D[1] * t - LOSA[1]];
    }

    // ---- Las piezas en su sitio, segun s
    var piso = null;
    function componer() {
      var k;
      piso = null;
      for (k in bolsas) bolsas[k].n = 0;
      M.trazos.n = 0;
      losa.n = 0;
      var enVilla = s > 6.02;
      if (arcoFuera < 1) ponerArco();
      if (enVilla) {
        // El piso sale en dos tiempos: primero la base del arco y despues el lote completo.
        var g = suave(tramo(s, 6.2, 6.8)), l = suave(tramo(s, 7.12, 7.85));
        var x0 = mez(MEDIO - 3300 * g, LOSA[0], l), x1 = mez(MEDIO + 3300 * g, LOSA[0] + 2 * CENTRO, l);
        var y0 = mez(FONDO / 2 - 3300 * g, LOSA[1], l), y1 = mez(FONDO / 2, LOSA[1] + 2 * CENTRO, g);
        piso = [0, x0, y0, x1, y1];
        poner(losa, [x1 - x0, 0, 0, 0, y1 - y0, 0, 0, 0, 200], (x0 + x1) / 2, (y0 + y1) / 2, -100, [0.91, 0.882, 0.862], 1, 1);
        ponerKit();
        ponerRuta();
      }
      for (k in bolsas) M.subirBolsa(bolsas[k]);
      M.subirBolsa(losa);
    }
    function ponerArco() {
      var th = suave(tramo(s, 4.2, 4.92)) * Math.PI / 2, sn = Math.sin(th), cs = Math.cos(th);
      var junta = 1 - suave(tramo(s, 3.08, 3.72)), cierra = 1 - suave(tramo(s, 3.4, 3.94)); // primero bajan las esquinas, luego se cierran
      var fuera = suave(arcoFuera), dy = fuera * 24000, dz = Math.sin(fuera * Math.PI) * 1500 + (fuera > 0 && fuera < 1 ? 600 * Math.min(1, fuera * 6) : 0);
      var abre = s < 2 ? mez(900, 112, suave(tramo(s, 1.06, 1.92))) : 112 * (1 - suave(tramo(s, 2.05, 2.34)));
      var crece = [tramo(s, 2.26, 2.8), tramo(s, 2.44, 2.92), tramo(s, 2.36, 2.88), tramo(s, 2.5, 2.96)].map(function (x) { return x * (2 - x); });
      var c4 = color, aP = c4[3];
      F.arco.forEach(function (p) {
        var n = p.nombre, a = 1, off = [0, 0, 0], e = 0, c = BLANCO, m = p.m;
        if (s < 1.02 && p !== heroe) return;
        var largo = 1, pop = 1, g = crece[p.mod];
        if (n === 'lamina' || n === 'tapa' || n === 'curva') {
          e = tramo(s, 5.1 + p.turno * 0.5, 5.36 + p.turno * 0.5);
          if (e <= 0) return;
          var d = 900 * (1 - sale(e));
          off = [p.viene[0] * d, p.viene[1] * d, p.viene[2] * d];
          a = aP * tramo(e, 0, 0.45);
          c = c4;
        } else if (n === 'tornillo') {
          e = tramo(s, 5.34 + p.turno * 0.5, 5.46 + p.turno * 0.5);
          if (e <= 0) return;
          var r = 190 * (1 - sale(e));
          off = [p.viene[0] * r, p.viene[1] * r, p.viene[2] * r];
          c = TINTA;
        } else {
          c = n === 'tubo' ? BLANCO : n === 'bloque' ? CLARO : GRIS;
          if (p.mod === 0 && p.raiz) {
            var h = heroe.lejos;
            off = [(p.lejos[0] - h[0]) * abre, (p.lejos[1] - h[1]) * abre, (p.lejos[2] - h[2]) * abre];
          } else if (s < 3) {
            if (g <= p.nace) return;
            if (n === 'tubo') {
              largo = tramo(g, p.nace, p.llega);
              off = [0, 1, 2].map(function (k) { return p.eje[k] * p.desde * (1 - largo); });
            } else pop = sale(tramo(g, p.nace, p.llega));
          }
        }
        if (s < 4) { off[0] += p.aparte[0] * SEPARA[0] * cierra; off[2] += p.aparte[2] * SEPARA[2] * junta; }
        var j;
        if (p === heroe && s < 1.2) { // la linea: el mismo perfil, larguisimo
          var est = mez(26, 1, tramo(s, 0.75, 1.1));
          m = m.slice();
          for (j = 2; j < 9; j += 3) m[j] *= est;
          off = [off[0], off[1], off[2] + p.largo * (est - 1) / 2];
        }
        if (largo < 1) { m = m.slice(); for (j = 2; j < 9; j += 3) m[j] *= largo; }
        if (pop < 1) m = m.map(function (v) { return v * pop; });
        var x = p.c[0] + off[0], y = p.c[1] + off[1], z = p.c[2] + off[2];
        if (p.nota) p.donde = [x, y * sn - z * cs, y * cs + z * sn];
        poner(bolsas[p.forma.nombre], [m[0], m[1], m[2], sn * m[3] - cs * m[6], sn * m[4] - cs * m[7], sn * m[5] - cs * m[8], cs * m[3] + sn * m[6], cs * m[4] + sn * m[7], cs * m[5] + sn * m[8]],
          x, y * sn - z * cs + dy, y * cs + z * sn + dz, c, a, 1);
      });
      // Las cuerdas: dos jalan y dos frenan.
      var tira = tramo(s, 4.02, 4.2) * (1 - tramo(s, 5.02, 5.16));
      if (tira > 0) [[1550, 8000, 1], [1750, 6200, -1]].forEach(function (cu) {
        var ky = cu[0] * sn + FONDO * cs, kz = cu[0] * cs - FONDO * sn, largo = Math.sqrt(Math.max(cu[1] * cu[1] - (ky - 1150) * (ky - 1150), 1)), sigueY = 2.6;
        [305, 3272].forEach(function (x) {
          var a = [x, -kz, ky], b = [x, -kz + cu[2] * largo * sigueY, ky + (1150 - ky) * sigueY];
          M.trazo(a, [mez(a[0], b[0], tira), mez(a[1], b[1], tira), mez(a[2], b[2], tira)], 2.4, TINTA.concat(1));
        });
      });
    }
    function girada(g, esp, e) {
      var a = g * Math.PI / 2, c = Math.cos(a) * e, d = Math.sin(a) * e;
      return [c, -d, 0, d, c, 0, 0, 0, esp * e];
    }
    function ponerKit() {
      volantes.forEach(function (v) {
        if (v.en) poner(bolsas[v.forma], girada(v.g, v.esp, 1), v.x, v.y, v.z, color, 1, 1);
      });
      for (var k in propias) {
        var p = propias[k], x = NODO[p.i] + LOSA[0], y = NODO[p.j] + LOSA[1], e = 1, z = 0, zc = 0;
        if (p.sale) e = 1 - sale(p.t);
        else { zc = 2600 * Math.pow(1 - tramo(p.t, 0, 0.7), 2); z = 3400 * Math.pow(1 - tramo(p.t, 0.12, 1), 2); }
        if (p.salto !== undefined && p.salto < 1) z += 420 * Math.sin(p.salto * Math.PI);
        if (e < 0.02) continue;
        var cl = CLASE_DE[p.m];
        poner(bolsas.columna, girada(0, 1, e), x, y, 1800 * e + zc, color, 1, 1);
        poner(bolsas[cl[0]], girada(cl[1], 1, e), x, y, 1800 * e + z, color, 1, 1);
      }
    }
    function trazar(pts, t, grosor, col) { // dibuja pts (metros del lote) hasta la fraccion t
      var L = 0, i, P = pts.map(function (p) { return [p[0] * 1000 + LOSA[0], p[1] * 1000 + LOSA[1], 4]; });
      for (i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      var queda = L * t;
      for (i = 1; i < P.length && queda > 0; i++) {
        var a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(1, queda / (l || 1));
        M.trazo(a, [mez(a[0], b[0], f), mez(a[1], b[1], f), 4], grosor, col);
        queda -= l;
      }
    }
    var GROSOR = 3;
    function ponerRuta() {
      if (lugar < 6 && ruta && rutaT > 0) trazar(ruta, sale(rutaT), GROSOR, TINTA.concat(1));
      if (lugar !== 6) return;
      // La planta: donde puede ir cada columna.
      var g = [0.36, 0.322, 0.298, 0.7];
      NODO.forEach(function (x) { NODO.forEach(function (y) {
        var a = x + LOSA[0], b = y + LOSA[1], r = 257;
        [[-r, -r, r, -r], [r, -r, r, r], [r, r, -r, r], [-r, r, -r, -r]].forEach(function (q) { M.trazo([a + q[0], b + q[1], 2], [a + q[2], b + q[3], 2], 0.9, g); });
      }); });
      if (!camino.length) return;
      var pts = camino.map(function (c) { var q = celda(c[0], c[1]); return [q[0] / 1000, q[1] / 1000]; });
      bordes().forEach(function (b) {
        var q = celda(b[0][0], b[0][1]), f = [(q[0] + b[1][0] * 4600) / 1000, (q[1] + b[1][1] * 4600) / 1000];
        if (b[0] === camino[0]) pts.unshift(f); else pts.push(f);
      });
      if (pts.length === 1) pts.push([pts[0][0] + 0.01, pts[0][1]]);
      trazar(pts.length > 2 ? redondear(pts, 1.1) : pts, 1, GROSOR, TINTA.concat(1));
    }

    // ---- Las tres etiquetas de la esquina
    function anotar() {
      var v = quieto ? (Math.round(s) === 2 ? 1 : 0) : tramo(s, 1.72, 1.92) * (1 - tramo(s, 2.04, 2.16));
      notas.style.opacity = v;
      notas.style.visibility = v ? '' : 'hidden';
      if (!v) return;
      var chico = W < 560, k = chico ? 0.62 : 1;
      var alConector = chico ? [-88, 118] : [-150, 70];
      var P = [[heroe.donde, [-34, -104], 1, 330], [conector.donde, alConector, 1, 0], [bloque.donde, [120, 78], 0, 0]].map(function (q) {
        return [aPantalla([q[0][0], q[0][1] + (q[3] ? heroe.largo / 2 - q[3] : 0), q[0][2]]), [q[1][0] * k, q[1][1] * k], q[2] ? 'end' : 'start'];
      });
      etiquetas.forEach(function (g, i) {
        var a = P[i][0], d = P[i][1], b = [a[0] + d[0], a[1] + d[1]], l = g.firstChild, c = g.childNodes[1], t = g.lastChild;
        var ancho = g.ancho || (g.ancho = t.getComputedTextLength() + 20); // la etiqueta nunca se sale de la hoja
        b[0] = P[i][2] === 'end' ? Math.max(b[0], ancho) : Math.min(b[0], W - ancho);
        l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]);
        c.setAttribute('cx', a[0]); c.setAttribute('cy', a[1]);
        t.setAttribute('x', b[0] + (P[i][2] === 'end' ? -8 : 8)); t.setAttribute('y', b[1] + 5); t.setAttribute('text-anchor', P[i][2]);
      });
    }

    // La camara: una vista por paso hasta la villa, quieta en los usos, y arriba para dibujar.
    function guion(x) { return x <= ARMADO + 1 ? x : ARMADO + 1 + Math.max(0, x - ULTIMO + 1); }

    // ---- Cuadro a cuadro
    var cambioDe = -2, cambioT = 0;
    function cuadro(t) {
      pidiendo = 0;
      if (!vivo || !visto || !W) return;
      var dt = Math.min(0.05, antes ? (t - antes) / 1000 : 0.016), sigue = false;
      antes = t;
      ahora += dt;
      medirRueda();
      var meta = guion(crudo);
      if (quieto) { s = Math.round(meta); }
      else if (entrada < 1) { // entra armado y se devuelve hasta la linea
        entrada = Math.min(1, entrada + dt / 2.6);
        s = mez(6, meta, suave(tramo(entrada, 0.16, 1)));
        sigue = true;
      } else {
        var d = meta - s, v = d * (1 - Math.exp(-dt * 7)), tope = dt * 3.4;
        s += lim(v, -tope, tope);
        if (Math.abs(meta - s) < 0.0006) s = meta; else sigue = true;
      }
      var paso = entrada < 1 ? 0 : crudo > ARMADO - 0.5 && s > ARMADO - 0.7 ? Math.max(ARMADO, Math.round(crudo)) : Math.min(ARMADO - 1, Math.round(s));
      if (paso !== cambioDe) { cambioDe = paso; cambioT = 0; }
      cambioT += dt;
      escribir(paso);
      // El uso cambia cuando la rueda se queda en el, no cada vez que pasa.
      var quiere = s > 6.9 ? paso - ARMADO : -1;
      if (quiere !== lugar) {
        if (cambioT > 0.14 || quieto || quiere < 0) {
          if (quiere !== 6 && lugar === 6) { camino = []; acomodar(); }
          lugar = quiere;
          repartir(lugar > 0 && lugar < 6 ? usos[LUGARES[lugar]] : []);
          ruta = lugar >= 0 && lugar < 6 ? redondear(RUTAS[LUGARES[lugar]], 1.3) : null;
          rutaT = quieto ? 1 : lugar === 0 ? -0.1 : -0.75;
          propio = false;
          if (lugar === 6) { demo = 0; demoT = quieto ? 9 : -0.7; if (quieto) { camino = DEMO.slice(); demo = DEMO.length; acomodar(); } }
        } else sigue = true;
      }
      if (mover(dt)) sigue = true;
      if (ruta && rutaT < 1) { rutaT = Math.min(1, rutaT + dt / 1.7); sigue = true; }
      var af = lugar > 0 ? 1 : 0;
      if (arcoFuera !== af) { arcoFuera = quieto ? af : lim(arcoFuera + (af ? 1 : -1) * dt / 1.2, 0, 1); sigue = true; }
      if (lugar === 6 && !propio && demo >= 0 && demo < DEMO.length) {
        demoT += dt;
        if (demoT > 0.13) { demoT = 0; pasarPor(DEMO[demo++]); }
        sigue = true;
      }
      for (var k in propias) {
        var p = propias[k];
        if (p.t < 1) { p.t = Math.min(1, p.t + dt / (p.sale ? 0.22 : 0.5)); sigue = true; } else if (p.sale) delete propias[k];
        if (p.salto !== undefined && p.salto < 1) { p.salto = Math.min(1, p.salto + dt / 0.26); sigue = true; }
      }
      if (tColor < 1 && colorDe) {
        tColor = Math.min(1, tColor + dt / 0.45);
        for (k = 0; k < 4; k++) color[k] = mez(colorDe[k], PIELES[piel][k], suave(tColor));
        sigue = true;
      }
      // Al cambiar de paso, el giro que dio la mano se devuelve.
      if (!arrastra && (gira[0] || gira[1]) && Math.abs(crudo - suelta[0]) > 0.35) {
        gira[0] *= Math.exp(-dt * 6); gira[1] *= Math.exp(-dt * 6);
        if (Math.abs(gira[0]) + Math.abs(gira[1]) < 0.05) gira = [0, 0];
        sigue = true;
      }
      cam = camara();
      componer();
      M.pintar(cam, SOLIDAS, CLARAS, piso, losa);
      anotar();
      avance.style.transform = 'scaleX(' + (entrada < 1 ? s / ULTIMO : crudo / ULTIMO) + ')';
      if (!listo) { listo = true; hoja.classList.add('is-vivo'); if (op.alListo) op.alListo(); }
      if (sigue) pedir(); else antes = 0;
    }
    var listo = false;
    function pedir() { if (!pidiendo && vivo) pidiendo = requestAnimationFrame(cuadro); }

    // ---- Medidas
    function medir() {
      var w = hoja.clientWidth, h = hoja.clientHeight, k = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      W = w; H = h;
      var aparte = (op.texto && op.texto()) || hoja;
      if (cajaTexto.parentNode !== aparte) aparte.appendChild(cajaTexto);
      M.tamano(Math.round(w * k), Math.round(h * k));
      var chico = w < 560;
      GROSOR = chico ? 2.4 : 3;
      encuadrar();
      pedir();
    }
    var RO = window.ResizeObserver ? new ResizeObserver(medir) : null;
    if (RO) RO.observe(hoja);
    window.addEventListener('resize', medir);
    var IO = window.IntersectionObserver ? new IntersectionObserver(function (e) { visto = e[0].isIntersecting; if (visto) { antes = 0; pedir(); } }) : null;
    if (IO) IO.observe(hoja);
    function alRodar() { pedir(); }
    document.addEventListener('scroll', alRodar, true);

    // ---- La mano: girar, o dibujar la linea en el ultimo paso
    function dedo(e) { var r = lienzo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function celdaDe(p, margen) {
      var q = alPiso(p[0], p[1]), i = Math.floor((q[0] - 257.1) / 3085.7), j = Math.floor((q[1] - 257.1) / 3085.7);
      if (margen) { i = lim(i, 0, 4); j = lim(j, 0, 4); }
      return i < 0 || j < 0 || i > 4 || j > 4 ? null : [i, j];
    }
    lienzo.addEventListener('pointerdown', function (e) {
      if (e.button || !cam || entrada < 1) return;
      var p = dedo(e), c = lugar === 6 ? celdaDe(p) : null;
      arrastra = { x: p[0], y: p[1], g: gira.slice(), pinta: !!c };
      rotular();
      if (c) { propio = true; camino = []; pasarPor(c); }
      try { lienzo.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya suelto */ }
    });
    lienzo.addEventListener('pointermove', function (e) {
      if (!arrastra) return;
      var p = dedo(e);
      if (arrastra.pinta) { var c = celdaDe(p, true); if (c) pasarPor(c); return; }
      gira = [arrastra.g[0] - (p[0] - arrastra.x) * 0.28, lim(arrastra.g[1] + (p[1] - arrastra.y) * 0.18, -30, 45)];
      suelta[0] = crudo;
      pedir();
    });
    function soltar() { if (arrastra) { arrastra = null; rotular(); pedir(); } }
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);
    // En tactil, dibujar sobre el piso no baja la pagina; alrededor si.
    lienzo.addEventListener('touchstart', function (e) {
      if (lugar === 6 && e.touches.length === 1 && cam && celdaDe(dedo(e.touches[0]))) e.preventDefault();
    }, { passive: false });
    lienzo.addEventListener('keydown', function (e) {
      var k = e.key, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
      if (!d) return;
      e.preventDefault();
      if (lugar === 6 && e.shiftKey) { // con Shift, las flechas alargan la linea
        if (!propio) { propio = true; camino = []; }
        var u = camino[camino.length - 1], n = u ? [u[0] + (k === 'ArrowLeft' ? 1 : k === 'ArrowRight' ? -1 : 0), u[1] + (k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0)] : [2, 4];
        if (n[0] >= 0 && n[1] >= 0 && n[0] < 5 && n[1] < 5) pasarPor(n);
      } else if (d[0]) { gira[0] += d[0] * 12; suelta[0] = crudo; pedir(); }
      else ir(lim(Math.round(crudo) + d[1], 0, ULTIMO));
    });
    // El telefono puede quitarle la grafica a una pagina de fondo: queda la
    // portada y, cuando la devuelve, el dibujo se monta otra vez.
    lienzo.addEventListener('webglcontextlost', function (e) {
      if (cerrado) return;
      e.preventDefault();
      hoja.className = 'armado__hoja';
      vivo = false;
    });
    lienzo.addEventListener('webglcontextrestored', function () {
      if (cerrado) return;
      yo.cerrar();
      var otra = abrir(caja, op);
      if (otra) yo.cerrar = otra.cerrar;
    });

    vestir(0);
    medir();
    var cerrado = false, yo = {
      cerrar: function () {
        cerrado = true;
        vivo = false;
        cancelAnimationFrame(pidiendo);
        if (RO) RO.disconnect();
        if (IO) IO.disconnect();
        window.removeEventListener('resize', medir);
        document.removeEventListener('scroll', alRodar, true);
        M.soltar();
        hoja.className = 'armado__hoja';
        cajaTexto.remove();
        Array.prototype.slice.call(hoja.children).forEach(function (h) { if (!h.classList.contains('armado__portada')) h.remove(); });
      },
    };
    return yo;
  }

  window.PIEZAS = window.PIEZAS || {};
  window.PIEZAS.galopea = abrir;
})();

// Geometria de Frontera sacada del modelo (5 PROPUESTAS ESPACIALES.3dm): las
// formas, las 414 piezas del arco y las cinco propuestas. La usa galopea.js.
// No se edita a mano.
window.GALOPEA = {"formas":[["tubo",0,272,1632,560,0.00061037019],["con3",4992,290,6732,576,0.0013734704],["con4",10188,480,13068,956,0.0021364052],["placa",18804,140,19644,276,0.0013734704],["inserto",21300,44,21564,84,0.00074773473],["tapa",22068,99,22664,194,0.027161779],["curva",23828,186,24944,368,0.018006836],["lamina",27152,8,27200,12,0.000015259255],["bloque",27272,24,27416,44,0.00068056276,[[[7.4,-7.3,-15.2,7,-5,-15.2,6,-3,-15.2,4.3,-1.3,-15.2,2.3,-0.3,-15.2,0,0.1,-15.2,-2.3,-0.3,-15.2,-4.3,-1.3,-15.2,-6,-3,-15.2,-7,-5,-15.2,-7.4,-7.3,-15.2,-7,-9.6,-15.2,-6,-11.6,-15.2,-4.3,-13.3,-15.2,-2.3,-14.3,-15.2,0,-14.7,-15.2,2.3,-14.3,-15.2,4.3,-13.3,-15.2,6,-11.6,-15.2,7,-9.6,-15.2],[0,0,-1]],[[4.7,-7.3,-15.2,4.3,-5.5,-15.2,3.3,-4,-15.2,1.8,-3,-15.2,0,-2.6,-15.2,-1.8,-3,-15.2,-3.3,-4,-15.2,-4.3,-5.5,-15.2,-4.7,-7.3,-15.2,-4.3,-9.1,-15.2,-3.3,-10.6,-15.2,-1.8,-11.6,-15.2,0,-12,-15.2,1.8,-11.6,-15.2,3.3,-10.6,-15.2,4.3,-9.1,-15.2],[0,0,-1]]]],["tornillo",27680,44,27944,80,0.00052491836,[[[7.6,0,-17.2,7.1,2.6,-17.2,5.8,4.9,-17.2,3.8,6.6,-17.2,1.3,7.5,-17.2,-1.3,7.5,-17.2,-3.8,6.6,-17.2,-5.8,4.9,-17.2,-7.1,2.6,-17.2,-7.6,0,-17.2,-7.1,-2.6,-17.2,-5.8,-4.9,-17.2,-3.8,-6.6,-17.2,-1.3,-7.5,-17.2,1.3,-7.5,-17.2,3.8,-6.6,-17.2,5.8,-4.9,-17.2,7.1,-2.6,-17.2],[0,0,-1]],[[5,0,-7,4.6,1.9,-7,3.5,3.5,-7,1.9,4.6,-7,0,5,-7,-1.9,4.6,-7,-3.5,3.5,-7,-4.6,1.9,-7,-5,0,-7,-4.6,-1.9,-7,-3.5,-3.5,-7,-1.9,-4.6,-7,0,-5,-7,1.9,-4.6,-7,3.5,-3.5,-7,4.6,-1.9,-7],0],[[5,0,-4,4.6,1.9,-4,3.5,3.5,-4,1.9,4.6,-4,0,5,-4,-1.9,4.6,-4,-3.5,3.5,-4,-4.6,1.9,-4,-5,0,-4,-4.6,-1.9,-4,-3.5,-3.5,-4,-1.9,-4.6,-4,0,-5,-4,1.9,-4.6,-4,3.5,-3.5,-4,4.6,-1.9,-4],0],[[5,0,-1,4.6,1.9,-1,3.5,3.5,-1,1.9,4.6,-1,0,5,-1,-1.9,4.6,-1,-3.5,3.5,-1,-4.6,1.9,-1,-5,0,-1,-4.6,-1.9,-1,-3.5,-3.5,-1,-1.9,-4.6,-1,0,-5,-1,1.9,-4.6,-1,3.5,-3.5,-1,4.6,-1.9,-1],0],[[5,0,2,4.6,1.9,2,3.5,3.5,2,1.9,4.6,2,0,5,2,-1.9,4.6,2,-3.5,3.5,2,-4.6,1.9,2,-5,0,2,-4.6,-1.9,2,-3.5,-3.5,2,-1.9,-4.6,2,0,-5,2,1.9,-4.6,2,3.5,-3.5,2,4.6,-1.9,2],0],[[5,0,5,4.6,1.9,5,3.5,3.5,5,1.9,4.6,5,0,5,5,-1.9,4.6,5,-3.5,3.5,5,-4.6,1.9,5,-5,0,5,-4.6,-1.9,5,-3.5,-3.5,5,-1.9,-4.6,5,0,-5,5,1.9,-4.6,5,3.5,-3.5,5,4.6,-1.9,5],0],[[5,0,8,4.6,1.9,8,3.5,3.5,8,1.9,4.6,8,0,5,8,-1.9,4.6,8,-3.5,3.5,8,-4.6,1.9,8,-5,0,8,-4.6,-1.9,8,-3.5,-3.5,8,-1.9,-4.6,8,0,-5,8,1.9,-4.6,8,3.5,-3.5,8,4.6,-1.9,8],0],[[5,0,11,4.6,1.9,11,3.5,3.5,11,1.9,4.6,11,0,5,11,-1.9,4.6,11,-3.5,3.5,11,-4.6,1.9,11,-5,0,11,-4.6,-1.9,11,-3.5,-3.5,11,-1.9,-4.6,11,0,-5,11,1.9,-4.6,11,3.5,-3.5,11,4.6,-1.9,11],0],[[5,0,14,4.6,1.9,14,3.5,3.5,14,1.9,4.6,14,0,5,14,-1.9,4.6,14,-3.5,3.5,14,-4.6,1.9,14,-5,0,14,-4.6,-1.9,14,-3.5,-3.5,14,-1.9,-4.6,14,0,-5,14,1.9,-4.6,14,3.5,-3.5,14,4.6,-1.9,14],0]]],["brazo3",28424,73,28864,142,0.054933317],["brazo2r",29716,59,30072,114,0.054933317],["brazo2l",30756,54,31080,104,0.054933317],["brazo1",31704,34,31908,64,0.054933317],["brazo4",32292,144,33156,284,0.054933317],["columna",34860,8,34908,12,0.054933317]],"arco":[34980,414],"usos":{"museo":[[334,26,0,2],[1260,26,0,2],[26,334,0,1],[334,334,0,13],[643,334,0,4],[952,334,0,1],[1260,334,0,13],[1569,334,6,6],[26,643,0,3],[334,643,0,5],[643,643,0,4],[951,643,0,2],[1260,643,0,2],[1569,643,10,10],[26,951,0,8],[334,951,0,0],[643,951,0,0],[951,951,0,11],[1260,951,0,15],[1569,951,0,14],[26,1260,0,2],[334,1260,0,0],[643,1260,0,0],[951,1260,10,10],[1260,1260,0,8],[1569,1260,10,10],[26,1569,0,9],[334,1569,0,5],[643,1569,0,5],[951,1569,12,12],[1569,1569,8,8]],"pasarela":[[26,26,0,3],[334,26,0,5],[643,26,0,5],[951,26,0,6],[1260,26,0,2],[1569,26,0,2],[26,334,0,10],[334,334,0,3],[643,334,0,6],[951,334,0,10],[1260,334,0,10],[1569,334,0,10],[26,643,0,10],[334,643,0,10],[643,643,0,10],[951,643,0,10],[1260,643,0,10],[1569,643,0,10],[26,951,0,10],[334,951,0,10],[643,951,0,10],[951,951,0,10],[1260,951,0,10],[1569,951,0,10],[26,1260,0,10],[334,1260,0,10],[643,1260,0,10],[951,1260,0,9],[1260,1260,0,12],[1569,1260,0,10],[26,1569,0,8],[334,1569,0,8],[643,1569,0,9],[951,1569,0,5],[1260,1569,0,5],[1569,1569,0,12]],"tienda":[[26,26,0,3],[334,26,6,5],[643,26,7,7],[951,26,7,7],[1260,26,6,5],[1569,26,0,6],[26,334,0,10],[334,334,0,3],[643,334,13,13],[951,334,13,13],[1260,334,12,6],[1569,334,0,10],[26,643,0,11],[334,643,0,14],[643,643,0,-1],[951,643,0,-1],[1260,643,0,11],[1569,643,0,14],[26,951,0,10],[334,951,10,10],[643,951,0,-1],[951,951,0,-1],[1260,951,0,11],[1569,951,0,14],[26,1260,0,11],[334,1260,0,13],[643,1260,7,7],[951,1260,7,7],[1260,1260,3,13],[1569,1260,0,14],[26,1569,9,9],[334,1569,0,5],[643,1569,13,13],[951,1569,13,13],[1260,1569,0,5],[1569,1569,0,12]],"plaza":[[26,26,0,0],[334,26,0,0],[630,26,0,1],[939,26,0,6],[1260,26,0,1],[1569,26,0,6],[630,334,0,1],[939,334,0,12],[1569,334,0,8],[26,643,0,3],[334,643,0,6],[630,643,0,2],[932,643,0,2],[1260,643,0,2],[1569,643,0,2],[26,951,0,8],[334,951,0,8],[630,951,0,8],[932,951,0,8],[1260,951,0,9],[1569,951,0,12],[630,1260,0,3],[939,1260,0,4],[1569,1260,0,2],[26,1569,0,0],[334,1569,0,0],[630,1569,0,9],[939,1569,0,4],[1260,1569,0,1],[1569,1569,0,12]],"pesebreras":[[334,26,0,-1],[643,26,0,-1],[951,26,0,3],[1260,26,0,5],[1569,26,0,4],[334,334,0,2],[643,334,0,-1],[951,334,0,9],[1260,334,0,6],[1569,334,0,-1],[334,643,0,8],[951,643,0,7],[1260,643,0,12],[1569,643,0,-1],[334,951,0,-1],[643,951,0,-1],[951,951,0,10],[1569,951,0,-1],[334,1260,0,3],[643,1260,0,7],[951,1260,0,13],[1260,1260,0,7],[1569,1260,0,6],[334,1569,0,8],[1569,1569,0,8]]}};
window.GALOPEA.bin = 'CuczI838Fb4oTM38Fb4yc838Utgyc838UtgyY838H+UyY838H+WZec38ud6Zec38ud7/f838zpz/f838yJHOfc38cIiQd838MoI4bs38AYAyY838AYBHIc38Z4ZHIc38Z4bhGs38zpzhGs38zpyuJ838zoyuJ838zozrQc382LPrQc38zdz2GM38zdwK58382LMVvs38zowVvs38zoxS2M38zpxS2M38zpwf5c38Z4Yf5c38Z4a53s38AYC53s38AYDOnM38MoLIkc38cIhwiM38yJEygs38zpwBgM38ud4BgM38ud5nhs38H+Vnhs38H+XOnM38UtjOnM38UtjOjM38Fb7OjM38Fb7Ys838CufN3M389hjN3M3860HYs83860HOjM38rifOjM38rifOnM384RrOnM384Rpnhs38RyFnhs38RyEBgM38MmMBgM38OG4ygs38kHdwiM38zn3Ikc38/3/OnM38/3+53s38mXm53s38mXkf5c38MmMf5c38MmNS2M38MnNS2M38MnMVvs38KEwVvs38MyMK5838MyP2GM38KEzrQc38MnPrQc38MnOuJ838MmOuJ838MmPhGs38mXnhGs38mXlHIc38/39HIc38/38yY838zn04bs38kHeQd838OG7Ofc38MmP/f838RyH/f838RyGZec384RqZec384RoyY838ricyY838ricyc83860Eyc83860EoTM389hgzI838PUqtd838MmOtd838rnGucc38rXcyY838rXc9Ss38cE09Ss38PUpwTc38rXfDtc38rXfOnM38rnFSjs38MmNTiM38PUpTiM38PUqQss38cE3Dtc38w7VTiM38zpxTiM38Uo5Sjs38U4jOnM38U4jDtc38kLLDtc38w7WQss38U4g9Ss38U4gyY838Uo6ucc38zpytd838w7Wtd838w7VwTc38kLI9Ss38GhSs9838Yw+d8M38VAjm6838AAA+6s38rPfm6838nfCd8M385uus9838PuoAAM385utUCM38nfBjD838rPcaFM38AADCFc38VAgaFM38Yw9jD838GhRUCM38whUAAM38CuczIzMDFb4oTDMDFb4yczMDUtgyczMDUtgyYzMDH+UyYzMDH+WZeTMDud6ZeTMDud7/fzMDzpz/fzMDyJHOfTMDcIiQdzMDMoI4bjMDAYAyYzMDAYBHITMDZ4ZHITMDZ4bhGjMDzpzhGjMDzpyuJzMDzoyuJzMDzozrQTMD2LPrQTMDzdz2GDMDzdwK5zMD2LMVvjMDzowVvjMDzoxS2DMDzpxS2DMDzpwf5TMDZ4Yf5TMDZ4a53jMDAYC53jMDAYDOnDMDMoLIkTMDcIhwiDMDyJEygjMDzpwBgDMDud4BgDMDud5nhjMDH+VnhjMDH+XOnDMDUtjOnDMDUtjOjDMDFb7OjDMDFb7YszMDCufN3DMD9hjN3DMD60HYszMD60HOjDMDrifOjDMDrifOnDMD4RrOnDMD4RpnhjMDRyFnhjMDRyEBgDMDMmMBgDMDOG4ygjMDkHdwiDMDzn3IkTMD/3/OnDMD/3+53jMDmXm53jMDmXkf5TMDMmMf5TMDMmNS2DMDMnNS2DMDMnMVvjMDKEwVvjMDMyMK5zMDMyP2GDMDKEzrQTMDMnPrQTMDMnOuJzMDMmOuJzMDMmPhGjMDmXnhGjMDmXlHITMD/39HITMD/38yYzMDzn04bjMDkHeQdzMDOG7OfTMDMmP/fzMDRyH/fzMDRyGZeTMD4RqZeTMD4RoyYzMDricyYzMDricyczMD60EyczMD60EoTDMD9hgzIzMDPUqtdzMDMmOtdzMDrnGucTMDrXcyYzMDrXc9SjMDcE09SjMDPUpwTTMDrXfDtTMDrXfOnDMDrnFSjjMDMmNTiDMDPUpTiDMDPUqQsjMDcE3DtTMDw7VTiDMDzpxTiDMDUo5SjjMDU4jOnDMDU4jDtTMDkLLDtTMDw7WQsjMDU4g9SjMDU4gyYzMDUo6ucTMDzpytdzMDw7WtdzMDw7VwTTMDkLI9SjMDGhSs9zMDYw+d8DMDVAjm6zMDAAA+6jMDrPfm6zMDnfCd8DMD5uus9zMDPuoAADMD5utUCDMDnfBjDzMDrPcaFDMDAADCFTMDVAgaFDMDYw9jDzMDGhRUCDMDwhUAADMDAwAFAAQAiwCMAI0AAwAGAAUAiwCNAI4AAgAGAAMAigCLAI4AAgAHAAYAigCOAI8AAgAIAAcAigCPAJAACAAKAAkAkACRAJIACAALAAoAkACSAJMACwANAAwAkwCUAJUACwByAA0AkwCVAPoACwBzAHIAkwD6APsACwB0AHMAkwD7APwACAB0AAsAkACTAPwACAB1AHQAkAD8AP0AAgB1AAgAigCQAP0AAQB1AAIAiQCKAP0AAQB2AHUAiQD9AP4AAAB2AAEAiACJAP4AAAB3AHYAiAD+AP8AcQANAHIA+QD6AJUAcQAOAA0A+QCVAJYAcQAPAA4A+QCWAJcAcQAQAA8A+QCXAJgAEAASABEAmACZAJoAEAATABIAmACaAJsAcQATABAA+QCYAJsAcQAUABMA+QCbAJwAdwAUAHEA/wD5AJwAdwAVABQA/wCcAJ0AAAAVAHcAiAD/AJ0AAAAWABUAiACdAJ4AWwAWAAAA4wCIAJ4AGgAcABsAogCjAKQAGgAdABwAogCkAKUAGQAdABoAoQCiAKUAGQAeAB0AoQClAKYAGQAfAB4AoQCmAKcAHwAhACAApwCoAKkAHwAiACEApwCpAKoAIgAkACMAqgCrAKwAIgBrACQAqgCsAPMAIgBsAGsAqgDzAPQAIgBtAGwAqgD0APUAHwBtACIApwCqAPUAHwBuAG0ApwD1APYAGQBuAB8AoQCnAPYAGABuABkAoAChAPYAGABvAG4AoAD2APcAFwBvABgAnwCgAPcAFwBwAG8AnwD3APgAagAkAGsA8gDzAKwAagAlACQA8gCsAK0AagAmACUA8gCtAK4AagAnACYA8gCuAK8AJwApACgArwCwALEAJwAqACkArwCxALIAagAqACcA8gCvALIAagArACoA8gCyALMAcAArAGoA+ADyALMAcAAsACsA+ACzALQAFwAsAHAAnwD4ALQAFwAtACwAnwC0ALUAFgAtABcAngCfALUALgB6AHkAtgABAQIBLQB6AC4AtQC2AAIBLQB7AHoAtQACAQMBLQB8AHsAtQADAQQBLQB9AHwAtQAEAQUBLQB+AH0AtQAFAQYBFgB+AC0AngC1AAYBFgB/AH4AngAGAQcBFgCAAH8AngAHAQgBFgCBAIAAngAIAQkBFgCCAIEAngAJAQoBWwCCABYA4wCeAAoBWwCDAIIA4wAKAQsBWwCEAIMA4wALAQwBWwCFAIQA4wAMAQ0BWwCGAIUA4wANAQ4BWwCHAIYA4wAOAQ8BeAAuAHkAAAEBAbYAhwAuAHgADwEAAbYAWwAuAIcA4wAPAbYAMQAzADIAuQC6ALsAMQA0ADMAuQC7ALwAMAA0ADEAuAC5ALwAMAA1ADQAuAC8AL0AMAA2ADUAuAC9AL4ANgA4ADcAvgC/AMAANgA5ADgAvgDAAMEAOQA7ADoAwQDCAMMAOQBkADsAwQDDAOwAOQBlAGQAwQDsAO0AOQBmAGUAwQDtAO4ANgBmADkAvgDBAO4ANgBnAGYAvgDuAO8AMABnADYAuAC+AO8ALwBnADAAtwC4AO8ALwBoAGcAtwDvAPAALgBoAC8AtgC3APAALgBpAGgAtgDwAPEAYwA7AGQA6wDsAMMAYwA8ADsA6wDDAMQAYwA9ADwA6wDEAMUAYwA+AD0A6wDFAMYAPgBAAD8AxgDHAMgAPgBBAEAAxgDIAMkAYwBBAD4A6wDGAMkAYwBCAEEA6wDJAMoAaQBCAGMA8QDrAMoAaQBDAEIA8QDKAMsALgBDAGkAtgDxAMsALgBEAEMAtgDLAMwAWwBEAC4A4wC2AMwAWwBFAEQA4wDMAM0AWwBGAEUA4wDNAM4ASABKAEkA0ADRANIASABLAEoA0ADSANMARwBLAEgAzwDQANMARwBMAEsAzwDTANQARwBNAEwAzwDUANUATQBPAE4A1QDWANcATQBQAE8A1QDXANgAUABSAFEA2ADZANoAUABdAFIA2ADaAOUAUABeAF0A2ADlAOYAUABfAF4A2ADmAOcATQBfAFAA1QDYAOcATQBgAF8A1QDnAOgARwBgAE0AzwDVAOgARgBgAEcAzgDPAOgARgBhAGAAzgDoAOkAWwBhAEYA4wDOAOkAWwBiAGEA4wDpAOoAXABSAF0A5ADlANoAXABTAFIA5ADaANsAXABUAFMA5ADbANwAXABVAFQA5ADcAN0AVQBXAFYA3QDeAN8AVQBYAFcA3QDfAOAAXABYAFUA5ADdAOAAXABZAFgA5ADgAOEAYgBZAFwA6gDkAOEAYgBaAFkA6gDhAOIAYgBbAFoA6gDiAOMAAAABAIkAAACJAIgAAQACAIoAAQCKAIkAAgADAIsAAgCLAIoAAwAEAIwAAwCMAIsABAAFAI0ABACNAIwABQAGAI4ABQCOAI0ABgAHAI8ABgCPAI4ABwAIAJAABwCQAI8ACAAJAJEACACRAJAACQAKAJIACQCSAJEACgALAJMACgCTAJIACwAMAJQACwCUAJMADAANAJUADACVAJQADQAOAJYADQCWAJUADgAPAJcADgCXAJYADwAQAJgADwCYAJcAEAARAJkAEACZAJgAEQASAJoAEQCaAJkAEgATAJsAEgCbAJoAEwAUAJwAEwCcAJsAFAAVAJ0AFACdAJwAFQAWAJ4AFQCeAJ0AFgAXAJ8AFgCfAJ4AFwAYAKAAFwCgAJ8AGAAZAKEAGAChAKAAGQAaAKIAGQCiAKEAGgAbAKMAGgCjAKIAGwAcAKQAGwCkAKMAHAAdAKUAHAClAKQAHQAeAKYAHQCmAKUAHgAfAKcAHgCnAKYAHwAgAKgAHwCoAKcAIAAhAKkAIACpAKgAIQAiAKoAIQCqAKkAIgAjAKsAIgCrAKoAIwAkAKwAIwCsAKsAJAAlAK0AJACtAKwAJQAmAK4AJQCuAK0AJgAnAK8AJgCvAK4AJwAoALAAJwCwAK8AKAApALEAKACxALAAKQAqALIAKQCyALEAKgArALMAKgCzALIAKwAsALQAKwC0ALMALAAtALUALAC1ALQALQAuALYALQC2ALUALgAvALcALgC3ALYALwAwALgALwC4ALcAMAAxALkAMAC5ALgAMQAyALoAMQC6ALkAMgAzALsAMgC7ALoAMwA0ALwAMwC8ALsANAA1AL0ANAC9ALwANQA2AL4ANQC+AL0ANgA3AL8ANgC/AL4ANwA4AMAANwDAAL8AOAA5AMEAOADBAMAAOQA6AMIAOQDCAMEAOgA7AMMAOgDDAMIAOwA8AMQAOwDEAMMAPAA9AMUAPADFAMQAPQA+AMYAPQDGAMUAPgA/AMcAPgDHAMYAPwBAAMgAPwDIAMcAQABBAMkAQADJAMgAQQBCAMoAQQDKAMkAQgBDAMsAQgDLAMoAQwBEAMwAQwDMAMsARABFAM0ARADNAMwARQBGAM4ARQDOAM0ARgBHAM8ARgDPAM4ARwBIANAARwDQAM8ASABJANEASADRANAASQBKANIASQDSANEASgBLANMASgDTANIASwBMANQASwDUANMATABNANUATADVANQATQBOANYATQDWANUATgBPANcATgDXANYATwBQANgATwDYANcAUABRANkAUADZANgAUQBSANoAUQDaANkAUgBTANsAUgDbANoAUwBUANwAUwDcANsAVABVAN0AVADdANwAVQBWAN4AVQDeAN0AVgBXAN8AVgDfAN4AVwBYAOAAVwDgAN8AWABZAOEAWADhAOAAWQBaAOIAWQDiAOEAWgBbAOMAWgDjAOIAWwAAAIgAWwCIAOMAXABdAOUAXADlAOQAXQBeAOYAXQDmAOUAXgBfAOcAXgDnAOYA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XQBLAFwAXABLAEwAXABMAFsAWwBMAE0AWwBNAFoAWgBNAE4AWgBOAFkAWQBOAE8AWQBPAFgAWABPAFAAWABQAFcAVwBQAFEAVwBRAFIAUwBUAFIAUgBUABMAUgATAFYAVgATABIAVgASAFUAVgBXAFIAYgBjAAEAAQBjAGQAAQBkACwALABkAGUALABlAGYAZgBnACwALABnAC0ALQBnAGgAbwABAG4AbgABAAAAbgAAAG0AbQAAAGwAbAAAAGsAawAAAGkAawBpAGoAcQByAHAAcAByAHgAcAB4AHkAcgBzAHgAeABzAHcAdwBzAHUAdwB1AHYAcwB0AHUABAB6AAUABQB6AHsABQB7AAYABgB7AHwABgB8AAcABwB8AH0AmQB+AAMAAwB+AH8AAwB/AAAAAAB/AIAAAACAAIEAgQCCAAAAAACCAGkAaQCCAIMAKgA2AAMAAwA2ADUAAwA1AEEAKQCFACoAKgCFADgAKgA4ADcAKQCEAIUANwA2ACoAQQBAAAMAAwBAAD8AAwA/AJcAlwA/AJYAlgA/AD4AlgA+AJUAlQA+AHQAlQB0AJQAlAB0AHMAlABzAJMAkwBzAHIAkwByAJIAkgByAHEAkgBxAJEAkQBxAIYAkQCGAJAAkACGAIcAkACHAI8AjwCHAIgAjwCIAI4AjgCIAIkAjgCJAI0AjQCJAIoAjQCKABMAEwCKABQAFACKAIsAEwBUAI0AjQBUAIwAlwCYAAMAAwCYAJkAiQCIAJoAmgCIAJ4AmgCeAJ8AiACHAJ4AngCHAJ0AnQCHAJsAnQCbAJwAhwCGAJsACAB9AKAAoAB9AKEAoAChAKIACAAHAH0ABAAzAHoAegAzAKMAegCjAKQApwClAKYApgClAAwApgAMAAsAqACpADkAOQCpADwAOQA8ADoAOgA8ADsAqgCrAKkAqQCrAKwAqQCsAEUARQCsAHYAdgCsAHkAdgB5AHgArQCfAKwArACfAJwArACcAHkAnwCeAJwAnACeAJ0AeAB3AHYARABDAEUARQBDAEIARQBCAKkAqQBCADwAogCuAKAAoACuAAkAoAAJAAgACQCuAAoACgCuAK8ACgCvAKYApgCvAKcApgALAAoAMACwADEAMQCwALEAMQCxADIAMgCxALIAMgCyADMAMwCyAKMAMAAvALAAsAAvALMAagBpALQAtABpALUAtgBJALkAuQBJAEgAuQBIALgAuABIAEcAuABHAEYARgC3ALgAPABCADQANABCAEEANABBADUApAC6AHoAegC6AHsAewC6AHwAfAC6ALsAfAC7AH0AfQC7AKEAvQClALwAvAClAMIAvADCAMMAvQC+AKUApQCnAMIAwgCnAKIAwgCiAKEApwCvAKIAogCvAK4AuwC6AKEAoQC6AKQAoQCkAL8AvwCkAKMAvwCjALAAsACjALEAsQCjALIAsACzAL8AwADBAL8AvwDBAMIAvwDCAKEALgC/AC8ALwC/ALMAgwDEAGkAaQDEAMUAgQCAAMkAyQCAAMgAyACAAMcAxwCAAH8AxwB/AMYAxgB/AH4AygBrALQAtABrAGoAywAtAMwAzAAtAGgAzQBKALYAtgBKAEkAtwBGAM4AzgBGAG8ARQB1AD0APQB1AHQAPQB0AD4ARQB2AHUALgAtAL8AvwAtAMAADAClAA0ADQClAL4ADQC+AA4ADgC+AL0ADgC9AM8AzwC9ALwAzwAPAA4AqgCpACkAKQCpAIQAgwCCAMQAxACCANAAVABpANEA0QBpAMUAgQDJAIIAggDJANAAfgCZAMYAxgCZANIAbABrANMA0wBrAMoAtQBpANQA1ABpAFQAaABnAMwAzABnANUAEgAtANYA1gAtAMsATQBMANcA1wBMANkA2QBMANgA2ABMAEsA2ABLAM0AzQBLAEoAzgBvANsA2wBvAG4A2wBuANoA2gBuAG0A2gBtANMA0wBtAGwAeQCbAHAAcACbAIYAcACGAHEAeQCcAJsAqAA5AIUAhQA5ADgAKADcACkAKQDcAN0AEgDBAC0ALQDBAMAADwDPABAAEADPAMMAwwDPALwAqACFAKkAqQCFAIQAVADRAIwAjADRAN4A0gCZAOEA4QCZAJgA4QCYAOAA4ACYAJcA4ACXAN8A3wCXAJYAygC0ANMA0wC0AM4A0wDOANoA2gDOANsAtQDUALQAtADUAOIAtADiAM0AzQDiANcAzQDXANkA4wDkAOIA4gDkAOcA4gDnANcA5ADlAOcA5wDlAOYA2QDYAM0AzQC2ALQAtAC2ALcAtAC3AM4AuQC4ALYAtgC4ALcA1QBnAOgA6ABnAGYA6QBVANYA1gBVABIA5wBOANcA1wBOAE0AnwCtAJoAmgCtAIoAmgCKAIkA6wDsAOoA6gDsACQA6gAkACMA7ADtACQAJADtACUAJQDtAO4AJQDuACYAKAAnANwA3AAnAO8AEgARAMEAwQARAMIAEADDABEAEQDDAMIA8QDpAPAA8ADpAP0A8AD9AP8A/wD9AP4A1gDMAOkA6QDMAPkA6QD5APwA/AD5APsA+wD5APoA1gDLAMwA1QDoAMwAzADoAPQAzAD0APUA6ADyAPQA9ADyAPMAzAD1APgA+AD1APYA+AD2APcA+AD5AMwA/AD9AOkAqgApAKsAqwApABQAAQHeAAABAAHeAAYBAAEGAQgBCAEGAQcB0QDFAN4A3gDFAMQA3gDEAN8A3wDEANIA3wDSAOEA0ADJAMQAxADJAMYAxADGANIAyQDIAMYAxgDIAMcA4QDgAN8A3wACAd4A3gACAQUB3gAFAQYBAwEEAQIBAgEEAQUBjQCMAAEBAQGMAN4AlgCVAN8A3wCVAAIB6ABmAPIA8gBmAGUA8gBlAGQA8gBkAPMA8wBkAGMA8wBjAPQAVgBVAPEA8QBVAOkA5ABRAOUA5QBRAFAA5QBQAE8A5QBPAOYA5gBPAE4A5gBOAOcArACrAIsAiwCrABQACgELAQkBCQELARABEAELAQ8BDwELAQwBDwEMAQ4BDgEMAQ0B7QDrAO4A7gDrANwA7gDcAO8A7QDsAOsA6wARAdwA3AARARQB3AAUAQ0BEQESARQBFAESARMBDAELAQ0BDQELAQoBDQEKARoBGgEKARUBGgEVARgBGAEVARcBFwEVARYBGAEZARoBDQEaAdwA3AAaARsB3AAbAd0AWwBaAPwA/ABaAP0AkgCRAAUBBQGRAAYB9QBiAPYA9gBiAGEA9gBhAPcA9wBhAGAA9wBgAPgA+ABgAF8ABgGRAAcBBwGRAJAABwGQAI8ABwGPAAgBCAGPAI4ACAGOAAAB4gBTAOMA4wBTAFIAGwAaAAkBCQEaABwBCQEcAQoBCgEcARUBFgAVABkBGQEVABoBrACLAK0ArQCLAIoAFAETAR0BHQETASAAHQEgAB8AIAATASEAIQATARIBIQASAR4BHgESAREBHgEiACEAJgDuACcAJwDuAO8AFAApABsBGwEpAN0A/QBaAP4A/gBaAFkA/gBZAP8A/wBZAFgA/wBYAPAA8ABYAFcAjQABAY4AjgABAQABlQCUAAIBAgGUAAMBAwGUAAQBBAGUAJMABAGTAAUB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SwBMAEoASgBMAF0ASgBdAF8AXwBdAF4ATQBPAEwATABPAFkATABZAFwAXABZAFsAWwBZAFoATQBOAE8AUABRAE8ATwBRAFQATwBUAFUAUQBSAFQAVABSAFMATwBVAFgAWABVAFYAWABWAFcAWABZAE8AXABdAEwAXQBcAGEAYQBcAGAAWQBYAGMAYwBYAGIAZQBwAGQAZABwAHEAZABxAI0AjQBxAHIAjQByAIwAjAByAHMAjABzAIsAiwBzAHQAiwB0AIoAigB0AHUAigB1AIkAiQB1AHYAiQB2AIgAiAB2AAEAiAABAIcAhwABAIYAhgABAIUAhQABAIQAhAABAAAAhAAAAIMAgwAAAIIAggAAAIEAgQAAAH8AgQB/AIAAcABlAG8AbwBlAGYAbwBmAG4AbgBmAG0AbQBmAGcAbQBnAGgAaQBqAGgAaABqACgAaAAoAGwAbAAoACcAbAAnAGsAbABtAGgAdgB3AAEAAQB3AHgAAQB4AHkAeQB6AAEAAQB6ABEAEQB6AHsAEQB7AHwAfAB9ABEAEQB9ABIAEgB9AH4AVQBUAI8AjwBUAI4ABQAEAJAAkAAEAJEAkACRAJMAkwCRAJIAywCUAAMAAwCUAJUAAwCVAJYAAwCWAMQAxACWAJcAxACXAMMAwwCXAJgAwwCYAMIAwgCYAMEAwQCYAJkAwQCZAMAAwACZAJoAwACaAL8AvwCaAJsAvwCbAJwAvwCcAGMAYwCcAJ0AYwCdAK0ArQCdAKwArACdAJ4ArACeAGAAYACeAJ8AYACfAGEAYQCfAKAAYQCgAKsAqwCgAKEAqwChAKoAqgChAKIAqgCiAKkAqQCiAKMAqQCjAKQApQCmAKQApACmAD8ApAA/AKgAqAA/AD4AqAA+AKcAqACpAKQAYwBiAL8AvwBiAL4AvgBiAL0AvQBiAK4AvQCuAK8AvQCvALwAvACvAI8AvACPALsAuwCPAI4AuwCOALoAugCOALAAugCwALkAuQCwALEAuQCxALgAuACxALIAuACyALcAtwCyALYAtgCyALMAtgCzACgAKACzACkAKQCzALQAKABqALYAtgBqALUAAwDEAAAAAADEAMUAAADFAMYAxgDHAAAAAADHAH8AfwDHAMgAAwDJAMsAywDJAMoAqQBKAKoAqgBKAF8AqgBfAKsAqwBfAF4AqwBeAF0AXQBhAKsAUACzAFEAUQCzALIAkwDMAJAAkADMAAYAkAAGAAUABgDMAAcABwDMAM0ABwDNAM8AzwDNAM4AzwAIAAcARwDQAEgASADQANEASADRAEkASQDRANIASQDSAAQABADSAJEARwBGANAA0ABGANMA0ADTANUA1QDTANQA1wDoANYA1gDoAOkA1gDpAP0A/QDpAOoA/QDqAPwA/ADqAOsA/ADrAAIAAgDrAOwAAgDsAO0A6ADXAOcA5wDXANgA5wDYAOYA5gDYANkA5gDZAOUA5QDZANoA5QDaAOQA5ADaANsA5ADbAOMA4wDbANwA4wDcAOIA4gDcAN0A4gDdAOEA4QDdAN4A4QDeAD8APwDeAEAAQADeAN8APwCmAOEA4QCmAOAA7QDuAAIAAgDuAO8AAgDvAAMAAwDvAPAAAwDwAPEA8QDyAAMAAwDyAMkAyQDyAPMAEAD4AAIAAgD4APkAAgD5APoADwD1ABAAEAD1APYAEAD2APcADwD0APUA9wD4ABAA+gD7AAIAAgD7APwAYABcAKwArABcAFsArABbAK0ArQBbAFoArQBaAFkAWQBjAK0AUABPALMAswBPALQASgCpAEsASwCpAKgACQAIAP4A/gAIAM8A/gDPAP8A/wDPAM4A1QAAAdAA0AAAAdEA0QAAAdIA0gAAAQEB0gABAZEAkQABAZIAAgEDAUMAQwADAUQARAADAUUARQADAQQBRQAEAUYARgAEAdMAQwBCAAIBAgFCAAUBAgEFAQYBBwGAAAgBCAGAAH8ACQFnAAwBDAFnAGYADAFmAGUADAFlAAsBCwFlAGQACwFkAAoBYgBYAK4ArgBYAFcArgBXAK8ArwBXAFYArwBWAFUAVQCPAK8ATgApAE8ATwApALQATABLAKcApwBLAKgADgEPAQ0BDQEPATkADQE5ADgAOQAPAToAOgAPARABOgAQARIBEgEQAREBEgE7ADoA/wATAf4A/gATAQoA/gAKAAkACgATAQsACwATARQBCwAUARYBFgEUARUBFgEMAAsABgEXAQIBAgEXAQMBAwEXAQQBBAEXARgBBAEYAdMA0wAYAdQAQgBBAAUBBQFBABkBygDJABoBGgHJABsBfwDIAB0BHQHIABwBHgGXACEBIQGXAJYAIQGWACABIAGWAJUAIAGVAB8BHwGVAJQAgQCAACIBIgGAAAcBEgB+ACMBIwF+ACQBJQFoAAkBCQFoAGcAZACNAAoBCgGNACYBTgBNACkAKQBNAD4ATACnAE0ATQCnAD4AKAEpAScBJwEpATUAJwE1ADQANQApATYANgApASoBNgAqASwBLAEqASsBLAE3ADYAEgAtARMAEwAtAS4BDgAvAQ8ADwAvATABDAAWAQ0ADQAWATEBMQEWARUBFAH/ABUBFQH/AC8BFQEvATEBFAETAf8A/wDOAC8BLwHOAJMALwGTAJIAzgDNAJMAkwDNAMwAAQEAAZIAkgAAAdUAkgDVABkBGQHVANQAGQHUAAYBBgHUABcBFwHUABgBBgEFARkBkgAZAS8BLwEZATIBLwEyATABQAAyAUEAQQAyARkB8wAzAckAyQAzATQB2QDYADUBNQHYADkBNQE5AToB2ADXADkBOQHXADgBOAHXADYBOAE2ATcB1wDWADYBOwHLABoBGgHLAMoAxwA8AcgAyAA8ARwBfwAdAWoAagAdAT0BPgGYAB4BHgGYAJcAlADLAB8BHwHLADsBPwGCACIBIgGCAIEAfwBqAAgBCAFqAEABJAF+AEEBQQF+AH0AQgEnACMBIwEnABIAaQBoAEMBQwFoACUBjQCMACYBJgGMAEYBRgGMAIsARgGLAEUBRQGLAIoARQGKAEQBSAFJAUcBRwFJAU4BTgFJAU0BTQFJAUoBTQFKAUwBTAFKAUsBTwFQAQ8ADwBQAfQAFAATAFEBUQETAC4BEgAnAC0BLQEnAFIBDgANAC8BLwENADEBsgCxAFEAUQCxAFIAUgCxAFMAUwCxALAAUwCwAFQAVACwAI4AQAAPADIBMgEPADAB8wDyADMBMwHyAFMBpgDJAFQBVAHJADQBOgFWATUBNQFWAdoANQHaANkAOgFVAVYB1gD9ADYBNgH9AFcBNgFXATcBWAHdAFoBWgHdANwAWgHcANsA2gBWAdsA2wBWAVkB2wBZAVoBVgFVAVkBGwHJAFsBWwHJAKYAxwDGADwBPAHGAFwBtQBqAF0BXQFqAD0BXgGbAGABYAGbAJoAYAGaAF8BXwGaAJkAXwGZAD4BPgGZAJgAYQGFAGMBYwGFAIQAYwGEAGIBYgGEAIMAYgGDAD8BPwGDAIIA+QD4AGQBZAH4AGgBZAFoAWkBaAH4AGcBZwH4APcAZwH3AGUBZQH3APYAZQFmAWcBIgEHAT8BPwEHAWEBPwFhAWIBYgFhAWMBCAFDAQcBBwFDAWoBBwFqAW0BbQFqAWwBbAFqAWsBCAFAAUMBJQEJAUMBQwEJAQoBQwEKASYBCQEMAQoBCgEMAQsBQwEmAUQBRAEmAUYBRAFGAUUBRAFqAUMBbQFhAQcBfQB8AEEBQQF8AG4BawAnAG8BbwEnAEIBQAFqAEMBQwFqAGkAigCJAEQBRAGJAGoBcQFyAXABcAFyAXcBdwFyAXYBdgFyAXMBdgFzAXUBdQFzAXQBeAH1AFABUAH1APQAFQAUAHkBeQEUAFEBeQFRAXoBJgB7AScAJwB7AVIBfwHlAH4BfgHlAOQAfgHkAOMAfgHjAH0BfQHjAOIAfQHiAHwB8QCAAfIA8gCAAVMBpgBUAeAA4ABUAYEBWAGCAd0A3QCCAd4AVwH9AIUBhQH9APwAhQH8AIQBhAH8APsAhAH7AIMBgwH7APoAeAFQAWYBZgFQAWkBZgFpAWcBZwFpAWgBTwGGAVABUAGGAYcBUAGHAVcBVwGHATcBNwGHAToBNwE6ATkBggFYAYcBhwFYAVUBhwFVAToBWAFaAVUBVQFaAVkBOQE4ATcBhQGEAVcBVwGEAYMBVwGDAVABUAGDAWkBOwEaAR8BHwEaAR4BHwEeASABIAEeASEBGwFbARoBGgFbAYgBGgGIAV4BXgGIAZEBkQGIAY4BkQGOAY8BiQGKAYgBiAGKAY0BiAGNAY4BigGLAY0BjQGLAYwBjwGQAZEBYAFfAV4BXgFfAT4BXgE+ARoBGgE+AR4BXAHGAJQBlAHGAMUAlAHFAJMBkwHFAMQAkwHEAJIBkgHEAMMAlgFdAZUBlQFdAZ8BlQGfAaEBoQGfAaABPQEdAV0BXQEdARwBXQEcAZsBmwEcAZoBmgEcAZcBmgGXAZgBPAFcARwBHAFcAZIBHAGSAZcBXAGUAZIBkgGUAZMBmAGZAZoBnAGdAZsBmwGdAZ4BmwGeAV0BXQGeAZ8BtQBdAbYAtgBdAZYBkQGcAF4BXgGcAJsAhgCFAG0BbQGFAGEBfAB7AG4BbgF7AKQBpAF7AKMBowF7AHoAowF6AKIBogF6AHkApgFvAaUBpQFvAa8BpQGvAbEBsQGvAbABQgEjAW8BbwEjASQBbwEkAasBqwEkAaoBqgEkAacBqgGnAagBQQFuASQBJAFuAaIBJAGiAacBbgGkAaIBogGkAaMBqAGpAaoBrAGtAasBqwGtAa4BqwGuAW8BbwGuAa8BpgFsAG8BbwFsAGsAagGJAGsBawGJAIgAawGIAGwBbAGIAIcAbAGHAG0BbQGHAIYAEAEOAREBEQEOAbYBEQG2AbcBEAEPAQ4BDgErAbYBtgErASgBtgEoAUsBKwEqASgBKAEqASkBSgFJAUsBSwFJAUgBSwFIAbMBswFIAXQBswF0AXEBcQF0AXIBcgF0AXMBcQGyAbMBtAG1AbMBswG1AbYBswG2AUsBZgFlAXgBeAFlAfUA9QBlAfYATwEPAIYBhgEPAEAAFQB5ARYAFgB5AbgBFgC4ARcAFwC4AbkBFwC5ARgAGAC5AboBvAG+AbsBuwG+AXsBuwF7AcoBvAG9Ab4BvgG/AXsBewG/AcIBewHCAS4BLgHCAcMBLgHDAcYBxgHDAcUBxQHDAcQBvwHAAcIBwgHAAcEBxgHHAS4BLgHHAXoBLgF6AVEByAHJAccBxwHJAXoBLQFSAS4BLgFSAXsBJgAlAHsBewElAMoB5gDlAMsBywHlAH8B8QDwAIABgAHwAM4BzgHwAM0BzQHwAO8AzQHvAMwBzAHvAO4AzwGBAXwBfAGBAX8BfAF/AX0BfQF/AX4BVAE0AYEBgQE0ATMBgQEzAdMB0wEzAdAB0wHQAdEBUwGAATMBMwGAAcwBMwHMAdABgAHOAcwBzAHOAc0B0QHSAdMB0wHUAYEBgQHUAcsBgQHLAX8B1QHWAdQB1AHWAcsB4QDgAM8BzwHgAIEBhwHfAIIBggHfAN4AaQGDAWQBZAGDAfoAZAH6APkAwgCXAcMAwwCXAZIBtwC2AJUBlQG2AJYBnwCeAI4BjgGeAI8BjwGeAJ0AjwGdAJABkAGdAJwAkAGcAJEBogF5AKcBpwF5AHgAcABvAK8BrwFvALABsAFvALEBsQFvAG4AsQFuAKUBpQFuAG0AbQBsAKUBpQFsAKYBPgC1ASkAKQC1AbQBMABHATEAMQBHAU4BMQBOATIAMgBOAU0BMgBNATMAMwBNAUwBOAAsAQ0BDQEsASsBDQErAQ4BOAA3ACwBGQAYANcB1wEYALoB1wG6AcYBxgG6AccBvwG+AdgB2AG+ASEA2AEhACAAHQDZAR4AHgDZAdoBHgDaAR8AHwDaAdsBHwDbASAAIADbAdgBJADcASUAJQDcAcoBygHcAbsB6QDoANQB1AHoANUB1QHoANYB1gHoAOcA1gHnAMsBywHnAOYA7gDtAMwBzAHtANAB4QDPAeIA4gDPAXwBhwGGAd8A3wCGAUAApgClAFsBWwGlAIgBlwHCAJgBmAHCAMEAmAHBAJkBmQHBAMAAmQHAAL8AvwCaAZkBjQGgAI4BjgGgAJ8AeAB3AKcBpwF3AKgBqAF3AKkBqQF3AHYAqQF2AKoBqgF2AHUArgFxAK8BrwFxAHAAnwG6AKABoAG6ALkAoAG5AKEBoQG5ALgAoQG4ALcAtwCVAaEBPgA9ALUBtQE9ALYBLABwAS0ALQBwAXcBLQB3AS4ALgB3AXYBLgB2AS8ALwB2AXUBNABMAScBJwFMAUsBJwFLASgBNAAzAEwBGQDXARoAGgDXAd0BGgDdARsAGwDdAd4BGwDeARwAHADeAd8BHQAcANkB2QEcAN8B2QHfAcIBwgHfAcMBegHJAXkBeQHJAbgBuAHJAbkBuQHJAcgBuQHIAboBugHIAccB6gDpANMB0wHpANQB7QDsANAB0AHsANEB0QHsANIB0gHsAOsA0gHrANMB0wHrAOoAvgCbAb8AvwCbAZoBigGjAIsBiwGjAKIAiwGiAKEAiwGhAIwBjAGhAKAAjAGgAI0BqgF1AKsBqwF1AHQAdABzAKsBqwFzAKwBrAFzAK0BrQFzAHIArQFyAK4BrgFyAHEAugCfAbsAuwCfAZ4BKgApALMBswEpALQBPAC3AT0APQC3AbYBMAB1AUcBRwF1AXQBRwF0AUgBMAAvAHUBOwASATwAPAASAbcBtwESAREBIQC+ASIAIgC+Ab0BIgC9ASMAIwC9AbwBIwC8AdwB3AG8AbsB3AEkACMAiAGlAIkBiQGlAKQAvgC9AJsBmwG9AJwBnAG9AJ0BnQG9ALwAnQG8AJ4BngG8ALsApACjAIkBiQGjAIoBLAArAHABcAErALIBcAGyAXEBxgHFAdcB1wHFAd0B3QHFAd4B3gHFAcQB3gHEAd8B3wHEAcMBwgHBAdkB2QHBAdoB2gHBAcAB2gHAAdsB2wHAAdgB2AHAAb8BKgCzASsAKwCzAbIBBICM3awqBIAQ3r4qBICK3vAqBIDz3kIrNw7z3kIrNw6K3vAqNw4Q3r4qNw6M3awqBID17kY7BIBH77A7BIB67ys8BICL7688Nw6L7688Nw567ys8Nw5H77A7Nw717kY7BICL74BRBIB67wNSBIBH735SBID17uhSNw717uhSNw5H735SNw567wNSNw6L74BRBIDz3uxiBICK3j1jBIAQ3m9jBICM3YFjNw6M3YFjNw4Q3m9jNw6K3j1jNw7z3uxiBIDG1KwqBIDG1B88BIAfxx88BIAfxw9SBIDG1A9SBIDG1IFjNw7G1KwqhGOM3QGAcmMQ3gGAQGOK3gGA72Lz3gGA72Lz3jUOQGOK3jUOcmMQ3jUOhGOM3TUONw7G1IFjNw7G1A9SNw4fxw9SNw4fx/l/Nw7iOPl/Nw7iODUONw4fxzUONw4fxx88Nw7G1B8861L17gGAgVJH7wGAB1J67wGAg1GL7wGAg1GL7zUOB1J67zUOgVJH7zUO61L17jUO+3/iOPl/+3/iODUOsjyL7wGALjx67wGAtDtH7wGASTv17gGASTv17jUOtDtH7zUOLjx67zUOsjyL7zUO+38fx/l/RSvz3gGA9CqK3gGAwCoQ3gGAryqM3QGAryqM3TUOwCoQ3jUO9CqK3jUORSvz3jUOryrG1DUOIjzG1DUOIjwfxzUO+3/3CjUOVnL3CjUOVnJqHDUOjmlqHDUOC2lZHDUOkGgnHDUOJmjVGzUOJljRCzUO1VdoCzUOoFfsCjUOj1doCjUOj1eX9TUOoFcV9TUO1VeZ9DUOJlgw9DUOJmgs5DUOkGjb4zUOC2mo4zUOjmmV4zUOVnKV4zUOVnIJ9TUO+38J9TUO+38fxzUOElIfxzUOElLG1DUOhGPG1DUOIjwfxwGAElIfxwGA+38J9QGA+3/3CgGAhGPG1AGAElLG1AGAIjzG1AGAryrG1AGAjmmV4wGAC2mo4wGAkGjb4wGAJmgs5AGAJlgw9AGA1VeZ9AGAoFcV9QGAj1eX9QGAj1doCgGAoFfsCgGA1VdoCwGAJljRCwGAJmjVGwGAkGgnHAGAC2lZHAGAjmlqHAGAVnJqHAGAVnL3CgGAVnIJ9QGAVnKV4wGAAAABAAcABwABAAYABgABAAUABQABAAIABQACAAQABAACAAMADwAIAA4ADgAIAAkADgAJAA0ADQAJAAoADQAKAAwADAAKAAsAFwAQABYAFgAQABEAFgARABIAFgASABUAFQASABMAFQATABQAHwAYAB4AHgAYABkAHgAZAB0AHQAZABoAHQAaABwAHAAaABsAEwAYABQAFAAYAB8ACwAQAAwADAAQABcAIAAhAAAAAAAhAAMAAAADAAEAAQADAAIAIgAjACEAIQAjACQAIQAkABAAEAAkABMAEAATABIAJQAbACQAJAAbABgAJAAYABMAGwAaABgAGAAaABkAEgARABAAEAALACEAIQALAAgAIQAIAAMACgAJAAsACwAJAAgAAwAIAAQABAAIAA8AAAAHACAAIAAHACYAJwAoAC4ALgAoAC0ALQAoACkALQApACwALAApACsAKwApACoABQAEADQANAAEAA8ANAAPAA4ADgANADQANAANAAwANAAMADMAMwAMABcAMwAXABYAFgAVADMAMwAVABQAMwAUAB8AHwAeADMAMwAeADIAMgAeAB0AMgAdABwAHAAvADIAMgAvADEAMQAvADAANAA1AAUABQA1AAYABgA1AAcABwA1ACYAJgA1ADYAJgA2ADcAIQAgADcANwAgACYAPwA4AD4APgA4ADkAPgA5ADoAPgA6AD0APQA6ADsAPQA7ADwANAAzAEEAQQAzAEAAIQA3ACIAIgA3ADYASQBCAEgASABCAEMASABDAEcARwBDAEQARwBEAEYARgBEAEUAJQAvABsAGwAvABwAQAAzAEoASgAzADIAIwAxACQAJAAxADAAUgBLAFEAUQBLAEwAUQBMAFAAUABMAE0AUABNAE4ATgBPAFAAPwBlACsAKwBlAGYAKwBmACwALABmAGcALABnAC0ALQBnAGgALQBoAC4ALgBoAG8AbwBoAGkAbwBpAGwAbABpAGsAawBpAGoAPgBjAD8APwBjAGQAPwBkAGUAPgA9AGMAYwA9AGIAYgA9ADwAYgA8AGEAYQA8AGAAYAA8AEkAYABJAEgARwA0AEgASAA0AF8ASABfAGAARwBGADQANABGAFIANABSAFEANABRADUANQBRAFAANQBQAE8ATwBTADUANQBTAFUAVQBTAFQAQQBbADQANABbAFwANABcAF0AVgBYAEEAQQBYAFkAQQBZAFoAVgBXAFgAWgBbAEEAXQBeADQANABeAF8AbABtAG8AbwBtAG4AJQAkAC8ALwAkADAAcQBtAHAAcABtAFUAVQBtADEAVQAxADYANgAxACIAIgAxACMAbABKAG0AbQBKADEASgAyADEANgA1AFUASwBSAEUARQBSAEYAcgBzAGsAawBzAFYAawBWAEoASgBWAEAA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kbYAAPcgbL4AADEeM8YAAP0a3s0AAFwXZdUAAE0TwNwAANMO5uMAAPAJz+oAAKgEc/EAAP/+y/cAAPv40P0AAKLyfQMAAPrrzAgAAArluA0AANvdPhIAAHTWXBYAAN7ODxoAACHHVh0AAEe/MiAAAFe3oiIAAFqvSSYAAFmfhCcAAGSXXigAAH+P2igAALKHAYBcAP5//39cAP5//39cAAGAAAAAAAEAHwAfAAEAHgAeAAEAHQAdAAEAHAAcAAEAGwAbAAEAGgAaAAEAGQAZAAEAGAAYAAEAAgAYAAIAFwAXAAIAFgAWAAIAFQAVAAIAFAAUAAIAEwATAAIAEgASAAIAEQARAAIAEAAQAAIADwAPAAIADgAOAAIADQANAAIADAAMAAIAAwAMAAMACwALAAMACgAKAAMACQAJAAMACAAIAAMABwAHAAMABgAGAAMABQAFAAMABAAFAAQARABEAAQAIABEACAAIQBEACEAQwBDACEAIgBDACIARQBFACIAIwBFACMARgBGACMAJABGACQAQQBBACQAJQBBACUARwBHACUAJgBHACYASABIACYAJwBIACcASQBJACcAKABJACgASgBKACgAKQBKACkASwBLACkAKgBLACoATABMACoAKwBMACsATQBNACsALABNACwATgBOACwALQBOAC0ATwBPAC0ALgBPAC4AUABQAC4ALwBQAC8AUQBRAC8AMABRADAAUgBSADAAMQBSADEAUwBTADEAMgBTADIAMwBTADMAVABUADMANABUADQAVQBVADQANQBVADUAVgBWADUANgBWADYAVwBXADYANwBXADcAWABYADcAOABYADgAWQBZADgAOQBZADkAWgBaADkAOgBaADoAWwBbADoAOwBbADsAQgBCADsAPABCADwAXABcADwAPQBcAD0AXQBdAD0APgBdAD4AXgBeAD4APwBeAD8AXwBfAD8AQABfAEAAAAAAAB8AXwBfAB8AXgAfAB4AXgBeAB4AXQAeAB0AXQBdAB0AXAAdABwAXABcABwAQgAcABsAQgBCABsAWwBbABsAWgBaABsAGgBaABoAWQBZABoAGQBZABkAWABYABkAGABYABgAVwBXABgAFwBXABcAVgBWABcAFgBWABYAVQBVABYAFQBVABUAVABUABUAFABUABQAUwBTABQAEwBTABMAUgBSABMAEgBSABIAUQBRABIAUAASABEAUABQABEATwARABAATwBPABAATgAQAA8ATgBOAA8ATQAPAA4ATQBNAA4ATAAOAA0ATABMAA0ASwANAAwASwBLAAwASgAMAAsASgBKAAsASQALAAoASQBJAAoASAAKAAkASABIAAkARwBHAAkAQQBBAAkACABBAAgARgBGAAgABwBGAAcARQBFAAcABgBFAAYAQwBDAAYABQBDAAUARABgACAAAwADACAABABhAGAAAgACAGAAAwABAGIAAgACAGIAYQAAAEAAAQABAEAAYgBAAD8AYgBiAD8APgBiAD4APQA9ADwAYgBiADwAOwBiADsAOgA6ADkAYgBiADkAOABiADgANwBiADcAYQBhADcANgBhADYANQA1ADQAYQBhADQAMwBhADMAMgAyADEAYQBhADEAMABhADAALwAvAC4AYQBhAC4ALQBhAC0ALAAsACsAYQBhACsAKgBhACoAKQBhACkAYABgACkAKABgACgAJwAnACYAYABgACYAJQBgACUAJAAkACMAYABgACMAIgBgACIAIQAhACAAYAADgBRB5n4DgOy+5n4DgOy+/H8DgBRB/H+cjOy+x38tmey+836vpey+f30dsuy+a3tsvuy+uniSyuy+bXWK1uy+h3FP4uy+CG3X7ey+9GcU+ey+UWIDBOy+JFydDuy+blXfGOy+NE7EIuy+eUZGLOy+QD5hNey+jTUKPuy+aSw6Ruy+3yLsTey+8xgeVey+qg7MW+y+CQT0Yey+FvmTZ+y+1e2lbOy+TOIkcey+htYPdey+jspieOy+aL4ee+y+GrI/fey+raXFfuy+LJmvf+y+m4z9f+y+AYD9fxRBAYCWfxRBeo5hfhRB5pxgfBRBOKuSeRRBZrn8dRRBZMegcRRBJtWBbBRBouKkZhRBze8MYBRBnfzBWBRBBgnHUBRB/xQkSBRBfiDhPhRBeisENRRB6jWVKhRBxj+dHxRBBkkkFBRBolEzCBRBlFnV+xRB1GAT7xRBXmf44RRBK22O1BRBOHLfxhRBgHb5uBRBAHrkqhRBtHysnBRBm35djhRBs3+BugAAp3k4eQAA8boDlwAAI39siwAA03+/ogAA5X2XrgAAEnxxxgAAn3Zf0gAA9nI83gAAqm796QAAummU9QAAJmT2AAAA710WDAAAGVfmFgAAqE9bIQAAoEdpKwAACT8ENQAA6jUjPgAATiy9RgAAPSLKTgAAwxdDVgAA6wwjXQAAwwFkYwAAVvYFaQAAseoEbgAA4t5hcgAA9NIcdgAA9ca3ewAA8q6ffQAABKP0fgAAMpe8fwAAg4vofuy+AYDofhRBAYCafuy+joyxfey+EZksfOy+haUNeuy+5LFVd+y+JL4FdOy+PcofcOy+Kdaka+y+4eGYZuy+Xu3/YOy+k/jeWuy+ewM3VOy+EA4NTey+TRhjRey+LyI8Pey+ryudNOy+yTSMK+y+cz0UIuy+o0U6GOy+VU0DDuy+iFR0A+y+NluR+Oy+XWFg7ey++Wbl4ey+B2wt1uy+gXBByuy+ZHQpvuy+rXfnsey+W3qGpey+bHwSmey+332PjOy+sn5OjhRBnn6NnBRBh321qhRBonu7uBRB8XiTxhRBdXUy1BRBMnGO4RRBK2yb7hRBZGZP+xRB4V+fBxRBqViDExRBwFDwHhRBLUjcKRRB9z5ANBRBJjUSPhRBwSpLRxRB0R/kTxRBXhTWVxRBcggZXxRBFvypZRRBVe+BaxRBOOKacBRBy9TxdBRBF8eEeBRBKLlOexRBCatNfRRBxpyBfhRBa44peAAAsbpCugAAmXjgfQAAGZenfgAAd4uMfAAA36KmegAAv64RdQAAqcZacQAAm9ICbQAAe94JaAAAPupuYgAA1vUzXAAANwFbVQAAVAzqTQAAHxfmRQAAjiFVPQAAlCtANAAAJjWvKgAAOz6sIAAAyEZCFgAAx05+CwAAMVZrAAAAAF0V9QAAL2OK6QAAvWjW3QAAqG0F0gAA73EmxgAAlHVlrgAAAXuZogAA0nzqlgAADn5giwAAvn4AAAEAAwADAAEAAgA/AAMAQwBDAAMAAgBDAAIABABDAAQAQgBCAAQABQBCAAUARABEAAUABgBEAAYARQBFAAYABwBFAAcAQABAAAcACABAAAgARgBGAAgACQBGAAkARwBHAAkACgBHAAoASABIAAoACwBIAAsASQBJAAsADABJAAwASgBKAAwADQBKAA0ASwBLAA0ADgBLAA4ATABMAA4ADwBMAA8ATQBNAA8AEABNABAATgBOABAAEQBOABEATwBPABEAEgBPABIAUABQABIAEwBQABMAUQBRABMAFABRABQAFQBRABUAUgBSABUAFgBSABYAUwBTABYAFwBTABcAVABUABcAGABUABgAVQBVABgAGQBVABkAVgBWABkAGgBWABoAVwBXABoAGwBXABsAWABYABsAHABYABwAWQBZABwAHQBZAB0AWgBaAB0AHgBaAB4AQQBBAB4AHwBBAB8AWwBbAB8AIABbACAAXABcACAAIQBcACEAXQBdACEAIgBdACIAXgBeACIAIwBeACMAJAAkACUAXgBeACUAXQAlACYAXQBdACYAXAAmACcAXABcACcAWwAnACgAWwBbACgAQQAoACkAQQBBACkAWgBaACkAWQBZACkAKgBZACoAWABYACoAKwBYACsAVwBXACsALABXACwAVgBWACwALQBWAC0AVQBVAC0ALgBVAC4AVABUAC4ALwBUAC8AUwBTAC8AMABTADAAUgBSADAAMQBSADEAUQBRADEAMgBRADIAUABQADIATwAyADMATwBPADMATgAzADQATgBOADQATQA0ADUATQBNADUATAA1ADYATABMADYASwA2ADcASwBLADcASgA3ADgASgBKADgASQA4ADkASQBJADkASAA5ADoASABIADoARwA6ADsARwBHADsARgBGADsAQABAADsAPABAADwARQBFADwAPQBFAD0ARABEAD0APgBEAD4AQgBCAD4APwBCAD8AQwAkACMAYABgACMAXwCaAGAAngCeAGAAXwCeAF8AYQCeAGEAnQCdAGEAYgCdAGIAnwCfAGIAYwCfAGMAoACgAGMAZACgAGQAmwCbAGQAZQCbAGUAoQChAGUAZgChAGYAogCiAGYAZwCiAGcAowCjAGcAaACjAGgApACkAGgAaQCkAGkApQClAGkAagClAGoApgCmAGoAawCmAGsApwCnAGsAbACnAGwAqACoAGwAbQCoAG0AqQCpAG0AbgCpAG4AqgCqAG4AbwCqAG8AcACqAHAAqwCrAHAAcQCrAHEArACsAHEAcgCsAHIArQCtAHIAcwCtAHMArgCuAHMAdACuAHQArwCvAHQAdQCvAHUAsACwAHUAdgCwAHYAsQCxAHYAdwCxAHcAsgCyAHcAeACyAHgAswCzAHgAeQCzAHkAtAC0AHkAegC0AHoAtQC1AHoAewC1AHsAnACcAHsAfACcAHwAtgC2AHwAfQC2AH0AtwC3AH0AfgC3AH4AuAC4AH4AfwC4AH8AuQC5AH8AAQC5AAEAAAAAAIAAuQC5AIAAuACAAIEAuAC4AIEAtwCBAIIAtwC3AIIAtgCCAIMAtgC2AIMAnACDAIQAnACcAIQAtQC1AIQAtAC0AIQAhQC0AIUAswCzAIUAhgCzAIYAsgCyAIYAhwCyAIcAsQCxAIcAiACxAIgAsACwAIgAiQCwAIkArwCvAIkAigCvAIoArgCuAIoAiwCuAIsArQCtAIsAjACtAIwArACsAIwAjQCsAI0AqwCrAI0AqgCNAI4AqgCqAI4AqQCOAI8AqQCpAI8AqACPAJAAqACoAJAApwCQAJEApwCnAJEApgCRAJIApgCmAJIApQCSAJMApQClAJMApACTAJQApACkAJQAowCUAJUAowCjAJUAogCVAJYAogCiAJYAoQChAJYAmwCbAJYAlwCbAJcAoACgAJcAmACgAJgAnwCfAJgAmQCfAJkAnQCdAJkAmgCdAJoAngAAAAMAgACAAAMAPwCAAD8AgQCBAD8APgCBAD4AggCCAD4APQCCAD0AgwCDAD0APACDADwAhACEADwAOwCEADsAhQCFADsAOgCFADoAhgCGADoAOQCGADkAhwCHADkAOACHADgAiACIADgANwCIADcAiQCJADcANgCJADYAigCKADYANQCKADUAiwCLADUANACLADQAjACMADQAMwCMADMAjQCNADMAMgCNADIAMQCNADEAjgCOADEAMACOADAAjwCPADAALwCPAC8AkACQAC8ALgCQAC4AkQCRAC4ALQCRAC0AkgCSAC0ALACSACwAkwCTACwAKwCTACsAlACUACsAKgCUACoAlQCVACoAKQCVACkAlgCWACkAKACWACgAlwCXACgAJwCXACcAmACYACcAJgCYACYAmQCZACYAJQCZACUAmgCaACUAJACaACQAYAABAH8AAgACAH8ABAAEAH8AfgAEAH4ABQAFAH4AfQAFAH0ABgAGAH0AfAAGAHwABwAHAHwAewAHAHsACAAIAHsAegAIAHoACQAJAHoAeQAJAHkACgAKAHkAeAAKAHgACwALAHgAdwALAHcADAAMAHcAdgAMAHYADQANAHYAdQANAHUADgAOAHUAdAAOAHQADwAPAHQAEAAQAHQAcwAQAHMAEQARAHMAcgARAHIAEgASAHIAcQASAHEAEwATAHEAcAATAHAAFAAUAHAAbwAUAG8AFQAVAG8AbgAVAG4AFgAWAG4AbQAWAG0AFwAXAG0AbAAXAGwAGAAYAGwAawAYAGsAGQAZAGsAagAZAGoAGgAaAGoAaQAaAGkAGwAbAGkAaAAbAGgAHAAcAGgAZwAcAGcAHQAdAGcAZgAdAGYAHgAeAGYAZQAeAGUAHwAfAGUAZAAfAGQAIAAgAGQAYwAgAGMAIQAhAGMAYgAhAGIAIgAiAGIAYQAiAGEAIwAjAGEAXwABgAGAAYD/fwGAAYD/f/9/AYABgP9/AYABgAGA/3//fwGA/3//f/9//38BgP9//38DAAEAAAAHAAQABQABAAMAAgAFAAYABwAAAAEABQAAAAUABAABAAIABgABAAYABQACAAMABwACAAcABgADAAAABAADAAQABwDnqQGAwqjnqTIswqjnqTIsdgfnqXhJdgfnqXhJc+TnqSJemeXnqf9/dgfnqf9/qDPnqSJehlXnqXhJrFbnqXhJqDPnqQGAqDMZVgGAwqgZVjIswqgZVjIsdgcZVnhJdgcZVnhJc+QZViJemeUZVv9/dgcZVv9/qDMZViJehlUZVnhJrFYZVnhJqDMZVgGAqDMLAAEAAAAXAAwADQALAAIAAQAXAA0ADgALAAMAAgAXAA4ADwADAAUABAAPABAAEQADAAYABQAPABEAEgALAAYAAwAXAA8AEgAGAAgABwASABMAFAAGAAkACAASABQAFQAGAAoACQASABUAFgAGAAsACgASABYAFwAAAAEADQAAAA0ADAABAAIADgABAA4ADQACAAMADwACAA8ADgADAAQAEAADABAADwAEAAUAEQAEABEAEAAFAAYAEgAFABIAEQAGAAcAEwAGABMAEgAHAAgAFAAHABQAEwAIAAkAFQAIABUAFAAJAAoAFgAJABYAFQAKAAsAFwAKABcAFgALAAAADAALAAwAFwAvSAAAAYAYJIM+AYDo24M+AYDRtwAAAYDo233BAYAYJH3BAYAvSAAA464YJIM+467o24M+467RtwAA467o233B464YJH3B4641JQAA465gIj0O465PGk8a4649DmAi464AADUl467D8WAi466x5U8a466g3T0O467L2gAA466g3cPx466x5bHl467D8aDd464AAMva4649DqDd465PGrHl465gIsPx4641JQAA/39gIj0O/39PGk8a/389DmAi/38AADUl/3/D8WAi/3+x5U8a/3+g3T0O/3/L2gAA/3+g3cPx/3+x5bHl/3/D8aDd/38AAMva/389DqDd/39PGrHl/39gIsPx/38FAAEAAAALAAYABwAFAAIAAQALAAcACAAFAAMAAgALAAgACQADAAUABAAJAAoACwAAAAEABwAAAAcABgABAAIACAABAAgABwACAAMACQACAAkACAADAAQACgADAAoACQAEAAUACwAEAAsACgAFAAAABgAFAAYACwAbAA0ADAArABwAHQAbAA4ADQArAB0AHgAbAA8ADgArAB4AHwAbABAADwArAB8AIAAbABEAEAArACAAIQAbABIAEQArACEAIgAbABMAEgArACIAIwAbABQAEwArACMAJAAbABUAFAArACQAJQAbABYAFQArACUAJgAbABcAFgArACYAJwAbABgAFwArACcAKAAbABkAGAArACgAKQAZABsAGgApACoAKwAMAA0AHQAMAB0AHAANAA4AHgANAB4AHQAOAA8AHwAOAB8AHgAPABAAIAAPACAAHwAQABEAIQAQACEAIAARABIAIgARACIAIQASABMAIwASACMAIgATABQAJAATACQAIwAUABUAJQAUACUAJAAVABYAJgAVACYAJQAWABcAJwAWACcAJgAXABgAKAAXACgAJwAYABkAKQAYACkAKAAZABoAKgAZACoAKQAaABsAKwAaACsAKgAbAAwAHAAbABwAKwC67UYSAAC67brtAAAF7EYSfhEF7LrtfhHU5kYSxiLU5rrtxiIn3kYS/DIn3rrt/DJH0kYSWUFH0rrtWUGzw0YS8Uyzw7rt8Ux9s0YSMFV9s7rtMFW0okYS9Fm0orrt9FlHkkYScltHkrrtcltHkkYS/39Hkrrt/39HkkYSuW1HkgAA/39HkrrtuW1GEkYSAABGErrtAAAAALrtAAC67blt/39GErlt/3+67bltcltGErltclsAALlt/3+67bltuW1GErltuW267TpcvVlGEjpcvVm67fNKjFRGEvNKjFS67bw64EtGErw64Eu67V8sAEBGEl8sAEC67cggbDFGEsggbDG67YgYNSFGEogYNSG67cUTbRBGEsUTbRC67UYS/3+67UYSAEBGEkYSAEBGEkYS/3/7E0YSfhH7E7rtfhEsGUYSxiIsGbrtxiLZIUYS/DLZIbrt/DK5LUYSWUG5LbrtWUFNPEYS8UxNPLrt8UyDTEYSMFWDTLrtMFVMXUYS9FlMXbrt9Fm5bUYSclu5bbrtclu5bUYS/3+5bbrt/3+5bUYSuW25bQAA/3+5bbrtuW0AALrt/38AAAIAAAABAAYABAAFAAQAAgADAAgABgAHAAwACgALABAADgAPAA4ADAANAAoACAAJABEAFgAUABQAFgAVABUAFgATABIAFAAVABkAFwAYAAEAAAAZABcAGQAAAB8AGgAeACAAHgAbABwAHwAgAB4AIAAfACEAHAAdACUAIwAkACMAIQAiACcAJQAmACsAKQAqAAAALQAuAC0AKwAsACkAJwAoADAAAgAEADAAAAACAAgALwAwAAQABgAwAAYACAAwAC8ADAASAAoADAAvABQADgAQAA4AFAASAAwADgASAAgACgAvADIAJAAbABsAJAAiACIAHQAgACIAIAAbADIAJgAkADEAFwAuADEALgAsADEAKgAoACgAMgAxADEALAAqACYAMgAoADMANAAYADcAOAA2ADUANgA0ADkAOgA4AD0APgA8AEEAQgBAAD8AQAA+ADsAPAA6AEIAQQBFAEcARQBGAEYARABHADEANQAzADEAMwAXADkAMQAyADUAMQA3ADcAMQA5ADIAQwA9ADsAMgA9AEUAQQA/AD8AQwBFAD0AQwA/ADkAMgA7AC8AGgAjABoAIQAjACEAHwAcACEAGgAfAC8AIwAlADAALQAAADAAKwAtADAAJwApACcAMAAvADAAKQArACUAJwAvADYAOAAHAAcAOAA6ABkAGAA0AAUANAA2ADQAAwAZAEAAQgBHAEcARABIAD4ARwBIAEcAPgBAAD4ASAA8AEgAOgA8AAUANgAHAAMANAAFAEgACwAJADoASAAJAAcAOgAJAA0ASAAWAAsASAANAA8ADQAWAA8AFgARAEgAEwAWAAEAGQADADIALwBIABUALwASABMASAAVAC8AFQBIAB4AGgAvADIAGwAeAC8AMgAeADIARgBDAEYASABEADIASABGAAIAAQADAAYABQAHAAQAAwAFAAgABwAJAAwACwANABAADwARAA4ADQAPAAoACQALABEAFAAQABwAIAAdACEAHQAiACUAJAAmACMAIgAkACcAJgAoACsAKgAsAAAALgAXAC0ALAAuACkAKAAqADMAGAAXADcANgA1ADUANAAzADkAOAA3AD0APAA7AEEAQAA/AD8APgA9ADsAOgA5AEIARQBHAEUAQwBGAEYSuu0AAEYSRhIAAPsTuu1+EfsTRhJ+ERoZuu3GIhoZRhLGItkhuu38MtkhRhL8Mrktuu1ZQbktRhJZQTs8uu3xTDs8RhLxTHFMuu0wVXFMRhIwVUxduu30WUxdRhL0Wbltuu1yW7ltRhJyW7ltuu3/f7ltRhL/f7ltuu25bbltAAD/f7ltRhK5bbrtuu0AALrtRhIAAAAAuu0AAAAARhIAAAXsRhJ+EQXsuu1+EdTmRhLGItTmuu3GIifeRhL8Mifeuu38MkfSRhJZQUfSuu1ZQbPDRhLxTLPDuu3xTH2zRhIwVX2zuu0wVbSiRhL0WbSiuu30WUeSRhJyW0eSuu1yW0eSRhL/f0eSuu3/f0eSRhK5bUeSAAD/f0eSuu25bQAAuu3/fwAAAAD/fwAAGgn/f9M2AAD/f9M2Ggn/fwAA1Pb/f9M21Pb/fxvJAAD/fxvJ1Pb/fxvJGgn/fwAARhL/fwAAAgAAAAEABgAEAAUABAACAAMACAAGAAcADAAKAAsAEAAOAA8ADgAMAA0ACgAIAAkAEQAWABQAFAAWABUAFQAWABMAEgAUABUAGAAaABkAAAAZABoAGwAYABcAHwAdAB4AHQAbABwAIQAfACAAJQAjACQAKQAnACgAJwAlACYAIwAhACIAKgAvAC0ALwAuAC0ALgAvACwAOQA3ADEAMgAxADMAMQA1ADYANwA4ADUAFQAzADYAMAASADYANgA1ADAAOAAwADUANAAVABMAFQA0ADMAOgAyADQALgA4ADcAOAAuACwALAAwADgAOQAuADcAOQAyADoAOgArADkALgA5ACsAHgAEACAABgAiACAAGQAcABcABAAeABwAHAAZAAIAKAAvACoALwAwACwAJgAwAC8ALwAoACYAJgAkADAAMAAkACIABAAGACAAAgAEABwAMAAIAAoAIgAIADAABgAIACIADAAUADAACgAMADAADgAUAAwADgAQABQAMAAUABIAAAACABkAHQAfAAUABwAfACEAGgAYABsABQAbAB0AGwADABoAJwApAC0ALQArADoAJQAtADoALQAlACcAJQA6ACMAOgAhACMABQAfAAcAAwAbAAUAOgALAAkAIQA6AAkABwAhAAkADQA6ABYACwA6AA0ADwANABYADwAWABEAOgATABYAAQAaAAMAAgABAAMABgAFAAcABAADAAUACAAHAAkADAALAA0AEAAPABEADgANAA8ACgAJAAsAEQAUABAAGAAZABcAAAAaAAEAGwAXABwAHwAeACAAHQAcAB4AIQAgACIAJQAkACYAKQAoACoAJwAmACgAIwAiACQAKgAtACkALgArAC0AOQAxADIAMgAzADQAMQA2ADMANwA1ADEAFQA2ABIAOgA0ABMARhJGEgAAuu1GEgAARhL7E34Ruu37E34RRhIaGcYiuu0aGcYiRhLZIfwyuu3ZIfwyRhK5LVlBuu25LVlBRhI7PPFMuu07PPFMRhJxTDBVuu1xTDBVRhJMXfRZuu1MXfRZRhK5bXJbuu25bXJbRhK5bf9/uu25bf9/RhK5bbltAAC5bf9/uu25bbltRhK67QAAuu267QAAAAC67QAAuu0AAAAAuW1GEv9/uW267f9/uW1GEnJbuW267XJbuW0AAP9/uW1GErltuW267bltOlxGEr1ZOly67b1Z80pGEoxU80q67YxUqjpGEuBLqjq67eBLXyxGEgBAXyy67QBAyCBGEmwxyCC67WwxiBhGEjUhiBi67TUhxRNGEm0QxRO67W0QRhJGEv9/RhJGEgBAuu267f9/uu267QBAuu1GEv9/uS267f9/AgAAAAEABgAEAAUABAACAAMACAAGAAcADAAKAAsAEAAOAA8ADgAMAA0ACgAIAAkAEQAWABQAFgAVABQAFQAWABMAAAAXABkAGgAZABgAAQAAABoAGQAaAAAAIAAbAB8AIQAfABwAHQAgACEAHwAhACAAIgAdAB4AJgAkACUAJAAiACMAKAAmACcALAAqACsAAAAuAC8ALgAsAC0AKgAoACkAMAAbACQAGwAiACQAIgAgAB0AIgAbACAAMAAkACYAMQAuAAAAMQAsAC4AMQAoACoAKAAxADAAMQAqACwAJgAoADAAMQACAAQAMQAAAAIACAAwADEABAAGADEABgAIADEAMAAMABIACgAMADAAFAAOABAADgAUABIADAAOABIACAAKADAAAwAaABgAGgADAAEAMwADABgANAAzADIABQAzAAcANAAJADMABQADADMAMwAJAAcANAATAA0ACwA0AA0AFgARAA8ADwATABYADQATAA8ACQA0AAsANQAlACMANQApACcANQAnACUAIQAjAB4AIwAhABwAIwAcADUANQAyACkAGQAXAC8ALwAYABkAMwAYAC8AMwAtACsAMwApADIAMwAvAC0AKwApADMANAAVABMAEgAVADAAMAAVADQAMAA1ABsANQAcAB8ANAAyADAAMgA1ADAAHwAbADUAAgABAAMABgAFAAcABAADAAUACAAHAAkADAALAA0AEAAPABEADgANAA8ACgAJAAsAEQAUABAAFQASABQAHQAhAB4AIgAeACMAJgAlACcAJAAjACUAKAAnACkALAArAC0AAAAvABcALgAtAC8AKgApACsARhJGEgAARhK67QAA+xNGEn4R+xO67X4RGhlGEsYiGhm67cYi2SFGEvwy2SG67fwyuS1GEllBuS267VlBOzxGEvFMOzy67fFMcUxGEjBVcUy67TBVTF1GEvRZTF267fRZuW1GEnJbuW267XJbuW1GEv9/uW267f9/uW1GErltuW0AAP9/uW267bltuu1GEv9/uu267f9/uS1GEv9/uS267f9/uu1GEgAAuu267QAAuu1GEgBAuu0AAAAAuu267QBAAABGEgAAAAC67QAAAgADAAEABgAHAAUABAAFAAMACAAJAAcADAANAAsAEAARAA8ADgAPAA0ACgALAAkAEQAQABQAFAAVABYAFQATABYAEgAVABQAGQAVABIAGgATABUAGQAXABgAFQAZABoAGAAXAB0AHQAeAB8AHgAcAB8AGwAeAB0AIAAeABsAIQAcAB4AAAABACEAHgAgACEAAgAgABsAIAACAAAAHQACABsAHQAXAAgAHQAGAAQABAACAB0ABgAdAAgAGQAKAAgAGQAOAAwAGQAMAAoADgASABQAEAAOABQADgAZABIAFwAZAAgAAwAcACEAIQABAAMAHwAcAAMAHwAJABgAHwAFAAcABQAfAAMABwAJAB8AGgAJAAsAGgANAA8AGgALAA0ADwAWABMAEQAWAA8ADwATABoAGAAJABoAAgABAAAABgAFAAQABAADAAIACAAHAAYADAALAAoAEAAPAA4ADgANAAwACgAJAAgAEQAUABYAGQAYABoAGAAdAB8AAAAhACAAuu1GEgAARhJGEgAAuu20EkAIRhK0EkAIuu3XE6QQRhLXE6QQuu3VFSwZRhLVFSwZuu2/GKIhRhK/GKIhuu2EHAYqRhKEHAYquu01IRAyRhI1IRAyuu3BJpk5RhLBJpk5uu0VLaNARhIVLaNAuu0fNPdGRhIfNPdGuu27O4NMRhK7O4NMuu3EQzVRRhLEQzVRuu0WTPpURhIWTPpUuu2MVORXRhKMVORXuu0VXeJZRhIVXeJZuu2LZRdbRhKLZRdbuu25bXJbRhK5bXJbuu25bf9/RhK5bf9/uu267QAARhK67QAAR5JGEv9/R5K67f9/R5JGEnJbR5K67XJbh5pGEhdbh5q67Rdb66JGEuJZ66K67eJZdKtGEuRXdKu67eRX6rNGEvpU6rO67fpUTrxGEjVRTry67TVRV8RGEoNMV8S67YNM88tGEvdG88u67fdG69JGEqNA69K67aNAP9lGEpk5P9m67Zk5y95GEhAyy9667RAyfONGEgYqfOO67QYqU+dGEqIhU+e67aIhK+pGEiwZK+q67SwZKexGEqQQKey67aQQX+1GEkAIX+267UAIuu267f9/uu1f7UAIRhJf7UAIuu077KQQRhI77KQQuu0+6iwZRhI+6iwZuu1T56IhRhJT56Ihuu2O4wYqRhKO4wYquu3d3hAyRhLd3hAyuu1R2Zk5RhJR2Zk5uu390qNARhL90qNAuu3zy/dGRhLzy/dGuu1XxINMRhJXxINMuu1OvDVRRhJOvDVRuu38s/pURhL8s/pUuu10q+RXRhJ0q+RXuu3rouJZRhLrouJZuu2HmhdbRhKHmhdbuu1HknJbRhJHknJbuu1Hkv9/RhJHkv9/uu1GEv9/RhK67f9/uW1GEv9/uW267f9/uW1GEnJbuW267XJbeWVGEhdbeWW67RdbFV1GEuJZFV267eJZjFRGEuRXjFS67eRXFkxGEvpUFky67fpUskNGEjVRskO67TVRqTtGEoNMqTu67YNMHzRGEvdGHzS67fdGFS1GEqNAFS267aNAwSZGEpk5wSa67Zk5NSFGEhAyNSG67RAyhBxGEgYqhBy67QYqrRhGEqIhrRi67aIh1RVGEiwZ1RW67SwZ1xNGEqQQ1xO67aQQoRJGEkAIoRK67UAIRhJGEv9/AgADAAEABgAHAAUABAAFAAMACgALAAkADgAPAA0ADAANAAsACAAJAAcAEAARAA8AFAAVABMAGAAZABcAFgAXABUAHAAdABsAIAAhAB8AHgAfAB0AGgAbABkAEgATABEAIQAgACIAJQAkAAAAJwAmACgAKgArACkALgAvAC0ALAAtACsAMgAzADEANgA3ADUANAA1ADMAMAAxAC8AOAA5ADcAPAA9ADsAQABBAD8APgA/AD0ARABFAEMAAAAkAEcARgBHAEUAQgBDAEEAOgA7ADkASAAnADEANQBIADMAMwBIADEAKwAnACkAJwAtAC8AJwArAC0AMQAnAC8ASAA1ADcASABBAEMASABHACQASABFAEcASABDAEUASAA5ADsASAA9AD8AQQBIAD8AOwA9AEgANwA5AEgASQAkACUATQBLAEwASwBJAEoAUQBPAFAAVQBTAFQAUwBRAFIATwBNAE4AVwBVAFYAWwBZAFoAXwBdAF4AXQBbAFwAYwBhAGIAZwBlAGYAZQBjAGQAYQBfAGAAWQBXAFgAaABqAGkAawAwACYANAAyAGsAMgAwAGsAKgAoACYAJgAuACwAJgAsACoAMAAuACYAawA2ADQAawBCAEAAawAAAEYAawBGAEQAawBEAEIAawA6ADgAawA+ADwAQAA+AGsAOgBrADwANgBrADgAbABqAGAAXABsAF4AXgBsAGAAZgBqAGgAagBkAGIAagBmAGQAYABqAGIAbABcAFoAbABQAE4AbABKACUAbABMAEoAbABOAEwAbABYAFYAbABUAFIAUABsAFIAVgBUAGwAWgBYAGwAbgBwAG8AcQBvAHAAdQBzAHQAcwBxAHIAeQB3AHgAfQB7AHwAewB5AHoAdwB1AHYAfwB9AH4AgwCBAIIAhwCFAIYAhQCDAIQAiwCJAIoAAQCNAI4AjQCLAIwAiQCHAIgAgQB/AIAAbAB4AG4AfAB6AGwAegB4AGwAcgBwAG4AbgB2AHQAbgB0AHIAeAB2AG4AbAB+AHwAbACKAIgAbAAlAI4AbACOAIwAbACMAIoAbACCAIAAbACGAIQAiACGAGwAggBsAIQAfgBsAIAAjwBtAHcAewCPAHkAeQCPAHcAcQBtAG8AbQBzAHUAbQBxAHMAdwBtAHUAjwB7AH0AjwCHAIkAjwCNAAEAjwCLAI0AjwCJAIsAjwB/AIEAjwCDAIUAhwCPAIUAgQCDAI8AfQB/AI8ASABfAGkAWwBdAEgAXQBfAEgAZQBnAGkAaQBhAGMAaQBjAGUAXwBhAGkASABZAFsASABNAE8ASAAkAEkASABJAEsASABLAE0ASABVAFcASABRAFMATwBRAEgAVQBIAFMAWQBIAFcAjwABAAMAjwAFAAcAjwADAAUACwCPAAkABwAJAI8AjwANAA8AjwALAA0AEQCPAA8AEwAVAI8AjwAZACMAFwAZAI8AFQAXAI8AIwAbAB0AIwAfACEAHQAfACMAGQAbACMAEQATAI8AawACAAAAawAGAAQAawAEAAIACgAIAGsABgBrAAgAawAOAAwAawAMAAoAEAAOAGsAEgBrABQAawAiABgAFgBrABgAFABrABYAIgAcABoAIgAgAB4AHAAiAB4AGAAiABoAEABrABIAbACPAGsAIwAiAGsAawCPACMAjwBuAG0AJgBIAGsAbABIAGkAJgAnAEgAaQBqAGwAjwBsAG4AawBIAGwAAgABAAAABgAFAAQABAADAAIACgAJAAgADgANAAwADAALAAoACAAHAAYAEAAPAA4AFAATABIAGAAXABYAFgAVABQAHAAbABoAIAAfAB4AHgAdABwAGgAZABgAEgARABAAIQAiACMAJQAAAAEAJwAoACkAKgApACgALgAtACwALAArACoAMgAxADAANgA1ADQANAAzADIAMAAvAC4AOAA3ADYAPAA7ADoAQAA/AD4APgA9ADwARABDAEIAAABHAEYARgBFAEQAQgBBAEAAOgA5ADgASQAlAEoATQBMAE4ASwBKAEwAUQBQAFIAVQBUAFYAUwBSAFQATwBOAFAAVwBWAFgAWwBaAFwAXwBeAGAAXQBcAF4AYwBiAGQAZwBmAGgAZQBkAGYAYQBgAGIAWQBYAFoAaABpAGcAbgBvAG0AcQBwAHIAdQB0AHYAcwByAHQAeQB4AHoAfQB8AH4AewB6AHwAdwB2AHgAfwB+AIAAgwCCAIQAhwCGAIgAhQCEAIYAiwCKAIwAAQCOACUAjQCMAI4AiQCIAIoAgQCAAIIAuu267QGARhK67QGARhJGEgGAuu1GEgGAuu267QAARhK67QAARhJGEgAAuu1GEgAAAwABAAAABwAEAAUAAQADAAIABQAGAAcAAAABAAUAAAAFAAQAAQACAAYAAQAGAAUAAgADAAcAAgAHAAYAAwAAAAQAAwAEAAcAAAEI/5+KDwzIAFAUAAEI/790DwzIAFAUAAEo/69/HwHIAFAUAAEo/69//xbIAFAUAAAI//8WDwzIAFAUAAAI/x8BDwzIAFAUAAAo/w8MHwHIAFAUAAAo/w8M/xbIAFAUAAEA/790HwEoIzBDAAEA/790/xYoIzBDAAAA//8WHwEoIzBDAAAA//8W/xYoIzBDAAEA/5+KHwEoIzBDAAEA/5+K/xYoIzBDAAAA/x8BHwEoIzBDAAAA/x8B/xYoIzBDAAMA/5+KHwHoZzBDAAMA/5+K/xboZzBDAAMo/z9o/xZIijBDAAMo/z9oHwFIijBDAAMI/5+KDwxIilAUAAMo/09dHwFodFAtAAMo/09d/xZodFAtAAMA/790/xb4XFAtAAEo/69//xaIRVAUAAEo/69/HwGIRVAUAAEI/5+KDwyIRVAUAAEI/790DwyIRVAUAAMA/790HwH4XFAtAAIA/x8BHwHoZzBDAAIA/x8B/xboZzBDAAIo/38j/xZIijBDAAIo/38jHwFIijBDAAII/x8BDwxIilAUAAII/99FDwxIilAUAAIA/99FHwFYf1AUAAIA/99F/xZYf1AUAAII/99FDwxodFAUAAIo/28uHwFodFAtAAIo/28u/xZodFAtAAIA//8W/xb4XFAtAAAo/w8M/xaIRVAUAAAo/w8MHwGIRVAUAAAI/x8BDwyIRVAUAAAI//8WDwyIRVAUAAIA//8WHwH4XFAtAQAA/xkCBRbCAQAAAQAC/xkCGQLCAQAAAQAD/wUWGQLCAQAAAQAB/wUWBRbCAQAAAQEB/6WJBRbCAQAAAQED/6WJGQLCAQAAAQEC/7l1GQLCAQAAAQEA/7l1BRbCAQAAAQMv/6WJGQJOiQAAAQMt/6WJBRZOiQAAAQIu/xkCGQJOiQAAAQIs/xkCBRZOiQAAAgEA/7l1BRaIRQAAAgEC/7l1GQKIRQAAAgEB/6WJBRaIRQAAAgED/6WJGQKIRQAAAgAB/wUWBRaIRQAAAgAD/wUWGQKIRQAAAgAA/xkCBRaIRQAAAgAC/xkCGQKIRQAAAgIv/99FGQJOiQAAAgIt/99FBRZOiQAAAgIp/99FBRZidQAAAgIr/99FGQJidQAACAMAQDFJ5hU0dAAACAMRQPdGrRM0dAAACAMDQDFJNwI0dAAACAMRQPdGcQQ0dAAACAIAQY1C5hU0dAAACAISQcZErRM0dAAACAIDQY1CNwI0dAAACAISQcZEcQQ0dAAACAIMMVEa6wCAdQAACAIPr1EaMheAdQAACAIUw8ZErRNnigAACAIFw41C5hVnigAACAIUw8ZEcQRnigAACAIGw41CNwJnigAACAIXwzcCrRNnigAACAIFw3EE5hVnigAACAIXwzcCcQRnigAACAIGw3EENwJnigAACAIMMY1C6wCAdQAACAIPr41CMheAdQAACAIer8ZEMhe6dwAACAIYMcZE6wC6dwAACAIJMY1C6wAwiQAACAIKr41CMhcwiQAACAIer8ZEMhf2hgAACAIYMcZE6wD2hgAACAIJMXEE6wAwiQAACAIKr3EEMhcwiQAACAIgBesAcQQwiQAACAIgBesArRMwiQAACAIsBesA5hX2hgAACAIqBesANwL2hgAACAIbrzcCMhf2hgAACAIdMTcC6wD2hgAACAIer+YVMhcWcQAACAIYMeYV6wAWcQAACAIsBesA5hXaSAAACAIqBesANwLaSAAACAIpgTIX5hXaSAAACAIvgTIXNwLaSAAACAIer+YVMhfaSAAACAIbrzcCMhfaSAAACAIYMeYV6wDaSAAACAIMMXEE6wCJRgAACAIMMa0T6wCJRgAACAIPr3EEMheJRgAACAIPr60TMheJRgAACAImBesArROJRgAACAImBesAcQSJRgAACAIlgTIXrROJRgAACAIlgTIXcQSJRgAACAAgB+sAcQRwRAAACAAgB+sArRNwRAAACAAjiDIXcQRwRAAACAAjiDIXrRNwRAAACAAKpnEEMhdwRAAACAAKpq0TMhdwRAAACAAJKXEE6wBwRAAACAAJKa0T6wBwRAAACAApiDIX5hU2QgAACAAviDIXNwI2QgAACAAsB+sA5hUaBAAACAAsB+sA5hU2QgAACAAqB+sANwIaBAAACAAqB+sANwI2QgAACAApiDIX5hUaBAAACAAviDIXNwIaBAAACAAepuYVMhc2QgAACAAepuYVMhcaBAAACAAbpjcCMhc2QgAACAAbpjcCMhcaBAAACAAYKeYV6wA2QgAACAAYKeYV6wAaBAAACAIdMTcC6wDaSAAACAAdKTcC6wA2QgAACAAdKTcC6wAaBAAACAAliDIXcQTgAQAACAAliDIXrRPgAQAACAAmB+sAcQTgAQAACAAmB+sArRPgAQAACAAPpq0TMhfgAQAACAAPpnEEMhfgAQAACAAMKa0T6wDgAQAACAAMKXEE6wDgAQAACAMMMG1x6wCAdQAACAMPrm1xMheAdQAACAMXwvdGrRNnigAACAMFwjFJ5hVnigAACAMXwvdGcQRnigAACAMGwjFJNwJnigAACAMUwoaJrRNnigAACAMFwk2H5hVnigAACAMUwoaJcQRnigAACAMGwk2HNwJnigAACAMMMDFJ6wCAdQAACAMPrjFJMheAdQAACAMbrvdGMhe6dwAACAMdMPdG6wC6dwAACAMJMDFJ6wAwiQAACAMKrjFJMhcwiQAACAMbrvdGMhf2hgAACAMdMPdG6wD2hgAACAMJME2H6wAwiQAACAMKrk2HMhcwiQAACAMjhNKKcQQwiQAACAMjhNKKrRMwiQAACAMphNKK5hX2hgAACAMvhNKKNwL2hgAACAMeroaJMhf2hgAACAMYMIaJ6wD2hgAACAMbrtd1MhcWcQAACAMdMNd16wAWcQAACAMphNKK5hXaSAAACAMvhNKKNwLaSAAACAMsAIt05hXaSAAACAMqAIt0NwLaSAAACAMbrtd1MhfaSAAACAMeroaJMhfaSAAACAMdMNd16wDaSAAACAMMME2H6wCJRgAACAMMMBF46wCJRgAACAMPrk2HMheJRgAACAMPrhF4MheJRgAACAMlhNKKrROJRgAACAMlhNKKcQSJRgAACAMmAIt0rROJRgAACAMmAIt0cQSJRgAACAEji9KKcQRwRAAACAEji9KKrRNwRAAACAEgDIt0cQRwRAAACAEgDIt0rRNwRAAACAEKqk2HMhdwRAAACAEKqhF4MhdwRAAACAEJLU2H6wBwRAAACAEJLRF46wBwRAAACAEsDIt05hU2QgAACAEqDIt0NwI2QgAACAEpi9KK5hUaBAAACAEpi9KK5hU2QgAACAEvi9KKNwIaBAAACAEvi9KKNwI2QgAACAEsDIt05hUaBAAACAEqDIt0NwIaBAAACAEbqtd1Mhc2QgAACAEbqtd1MhcaBAAACAEeqoaJMhc2QgAACAEeqoaJMhcaBAAACAEdLdd16wA2QgAACAEdLdd16wAaBAAACAMYMIaJ6wDaSAAACAEYLYaJ6wA2QgAACAEYLYaJ6wAaBAAACAEmDIt0cQTgAQAACAEmDIt0rRPgAQAACAEli9KKcQTgAQAACAEli9KKrRPgAQAACAEPqhF4MhfgAQAACAEPqk2HMhfgAQAACAEMLRF46wDgAQAACAEMLU2H6wDgAQAAAwMA/8Vz/xZucwAAAwMC/8VzHwFucwAAAwIB//kX/xZucwAAAwID//kXHwFucwAABAMA//hy/xbpdAAABAIA/8YY/xbpdAAABgMAAOtcDwyUXAAABgIBAdMuDwyUXAAABwMCAqNoDwwpi4hFBwICAxsjDwwpi4hFBwMABICLDwxMaIhFBwIABT4ADwxMaIhFBwABBg8M4BfEIohFBwAABz4ADwzEIohFBwAACOAXDwzEIohFBwABCQ8MPgDEIohFBwEBCq9/4BfEIohFBwEAC4CLDwzEIohFBwEADN5zDwzEIohFBwEBDa9/PgDEIohFBQMADqNo4BdMaAAABQIBDxsj4BdMaAAABQMCEKNoPgBMaAAABQIDERsjPgBMaAAACQMAQDVJmBX1cwAACQMRQEVHsRP1cwAACQMAQDVJhQL1cwAACQMSQEVHbAT1cwAACQIDQYhCmBX1cwAACQIRQXhEsRP1cwAACQIDQYhChQL1cwAACQISQXhEbAT1cwAACQIJMUwarADPdQAACQIPr0wacRfPdQAACQIUw3hEsROnigAACQIFw4hCmBWnigAACQIXw3hEbASnigAACQIFw4hChQKnigAACQIUw4UCsROnigAACQIGw3UEmBWnigAACQIXw4UCbASnigAACQIGw3UEhQKnigAACQIJMYhCrADPdQAACQIPr4hCcRfPdQAACQIer3hEcRe2dwAACQIdMXhErAC2dwAACQIMMZFCrADhiAAACQIKr5FCcRfhiAAACQIer3hEcRfyhgAACQIdMXhErADyhgAACQIJMWwErADhiAAACQIPr2wEcRfhiAAACQIgBawAdQThiAAACQImBawAqBPhiAAACQIsBawAmBXyhgAACQIsBawAhQLyhgAACQIer4UCcRfyhgAACQIdMYUCrADyhgAACQIer5gVcRcScQAACQIdMZgVrAAScQAACQIsBawAmBXWSAAACQIsBawAhQLWSAAACQIvgXEXmBXWSAAACQIvgXEXhQLWSAAACQIer5gVcRfWSAAACQIer4UCcRfWSAAACQIdMZgVrADWSAAACQIMMXUErADXRgAACQIJMagTrADXRgAACQIKr3UEcRfXRgAACQIPr6gTcRfXRgAACQImBawAqBPXRgAACQIgBawAdQTXRgAACQIjgXEXqBPXRgAACQIlgXEXdQTXRgAACQAgB6wAdQQhRAAACQAmB6wAqBMhRAAACQAliHEXdQQhRAAACQAjiHEXqBMhRAAACQAKpnUEcRchRAAACQAPpqgTcRchRAAACQAMKXUErAAhRAAACQAJKagTrAAhRAAACQAviHEXmBUyQgAACQAviHEXhQIyQgAACQAsB6wAmBUWBAAACQAsB6wAmBUyQgAACQAsB6wAhQIWBAAACQAsB6wAhQIyQgAACQAviHEXmBUWBAAACQAviHEXhQIWBAAACQAeppgVcRcyQgAACQAeppgVcRcWBAAACQAepoUCcRcyQgAACQAepoUCcRcWBAAACQAdKZgVrAAyQgAACQAdKZgVrAAWBAAACQIdMYUCrADWSAAACQAdKYUCrAAyQgAACQAdKYUCrAAWBAAACQAliHEXdQQvAgAACQAjiHEXqBMvAgAACQAgB6wAdQQvAgAACQAmB6wAqBMvAgAACQAPpqgTcRcvAgAACQAKpnUEcRcvAgAACQAJKagTrAAvAgAACQAMKXUErAAvAgAACQMMMHFxrADPdQAACQMKrnFxcRfPdQAACQMUwkVHsROnigAACQMGwjVJmBWnigAACQMXwkVHbASnigAACQMGwjVJhQKnigAACQMUwjiJsROnigAACQMFwkiHmBWnigAACQMXwjiJbASnigAACQMFwkiHhQKnigAACQMMMDVJrADPdQAACQMKrjVJcRfPdQAACQMerkVHcRe2dwAACQMdMEVHrAC2dwAACQMJMCxJrADhiAAACQMPrixJcRfhiAAACQMerkVHcRfyhgAACQMdMEVHrADyhgAACQMMMFGHrADhiAAACQMKrlGHcRfhiAAACQMlhBGLdQThiAAACQMjhBGLqBPhiAAACQMvhBGLmBXyhgAACQMvhBGLhQLyhgAACQMerjiJcRfyhgAACQMdMDiJrADyhgAACQMeriV2cRcScQAACQMdMCV2rAAScQAACQMvhBGLmBXWSAAACQMvhBGLhQLWSAAACQMsAEx0mBXWSAAACQMsAEx0hQLWSAAACQMeriV2cRfWSAAACQMerjiJcRfWSAAACQMdMCV2rADWSAAACQMJMEiHrADXRgAACQMMMBV4rADXRgAACQMPrkiHcRfXRgAACQMKrhV4cRfXRgAACQMjhBGLqBPXRgAACQMlhBGLdQTXRgAACQMmAEx0qBPXRgAACQMgAEx0dQTXRgAACQElixGLdQQhRAAACQEjixGLqBMhRAAACQEgDEx0dQQhRAAACQEmDEx0qBMhRAAACQEPqkiHcRchRAAACQEKqhV4cRchRAAACQEJLUiHrAAhRAAACQEMLRV4rAAhRAAACQEsDEx0mBUyQgAACQEsDEx0hQIyQgAACQEvixGLmBUWBAAACQEvixGLmBUyQgAACQEvixGLhQIWBAAACQEvixGLhQIyQgAACQEsDEx0mBUWBAAACQEsDEx0hQIWBAAACQEeqiV2cRcyQgAACQEeqiV2cRcWBAAACQEeqjiJcRcyQgAACQEeqjiJcRcWBAAACQEdLSV2rAAyQgAACQEdLSV2rAAWBAAACQMdMDiJrADWSAAACQEdLTiJrAAyQgAACQEdLTiJrAAWBAAACQEgDEx0dQQvAgAACQEmDEx0qBMvAgAACQElixGLdQQvAgAACQEjixGLqBMvAgAACQEKqhV4cRcvAgAACQEPqkiHcRcvAgAACQEMLRV4rAAvAgAACQEJLUiHrAAvAgAA';
