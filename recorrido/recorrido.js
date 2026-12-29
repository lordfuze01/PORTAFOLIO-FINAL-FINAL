// 3D LIVE VISUALIZER: la app. Muestra el inmueble que este en la carpeta inmueble/.
// Aqui no hay ningun dato del inmueble: nombres, medidas, plano y luces salen de
// inmueble/inmueble.js. Para mostrar otro se cambia esa carpeta; este archivo no se toca.
// Coordenadas: (x, y, alto) en metros, como en el plano; en Three.js son (x, alto, -y).
// Direccion:  ?luz=noche  escoge con que luz abre,  #bano  en que ambiente, y  ?plano=afuera
// es para una pagina que ya trae el plano (Business).
import INMUEBLE from './inmueble/inmueble.js';

const $ = (i) => document.getElementById(i), CARPETA = 'inmueble/';
const movil = matchMedia('(pointer: coarse)').matches, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const direccion = new URLSearchParams(location.search);
const { salas: SALAS, luces: LUCES } = INMUEBLE;

// ---------- idioma: el que se escogio en el resto del sitio (sitio.js); si no hay, el del navegador ----------
let idioma = null;
try { idioma = localStorage.getItem('knox-idioma'); } catch { /* sin permiso para guardar */ }
idioma = (idioma ? idioma === 'en' : !/^es/i.test(navigator.language || '')) ? 'en' : 'es';
const T = {
  es: {
    carga: 'Cargando el inmueble', luz: 'Encendiendo la luz', medidas: 'Medidas', plano: 'Plano', completa: 'Pantalla completa', salir: 'Salir', volver: 'Volver',
    ambientes: 'Ambientes', luces: 'Luz', ver: 'Ver', alto: 'm de alto',
    dedo: 'Arrastra para mirar. Toca el piso o usa la palanca para caminar.', mouse: 'Arrastra para mirar. Haz clic en el piso o usa las flechas para caminar.',
    fallo: 'No se pudo cargar el recorrido. Recarga la página.', falloLuz: 'Esa luz no cargó. Tócala otra vez.', caida: 'La imagen se apagó. Recarga la página.',
    vista: 'Vista en 3D del inmueble. Flechas o WASD para caminar, arrastra para mirar.', dibujo: 'Plano con tu posición'
  },
  en: {
    carga: 'Loading the property', luz: 'Turning on the light', medidas: 'Measures', plano: 'Plan', completa: 'Full screen', salir: 'Exit', volver: 'Back',
    ambientes: 'Rooms', luces: 'Light', ver: 'View', alto: 'm high',
    dedo: 'Drag to look. Tap the floor or use the stick to walk.', mouse: 'Drag to look. Click the floor or use the arrows to walk.',
    fallo: 'The walkthrough could not load. Reload the page.', falloLuz: 'That light did not load. Tap it again.', caida: 'The picture went off. Reload the page.',
    vista: '3D view of the property. Arrows or WASD to walk, drag to look.', dibujo: 'Floor plan with your position'
  }
}[idioma];
const numero = (n) => (idioma === 'en' ? n.toFixed(2) : n.toFixed(2).replace('.', ','));

// ---------- la portada y la barra: estan listas antes que el 3D ----------
const porId = (id) => LUCES.find((l) => l.id === id);
let luz = (porId(direccion.get('luz')) || LUCES.find((l) => l.abre) || LUCES[0]).id;
document.documentElement.lang = idioma;
document.documentElement.style.setProperty('--portada', `url(${CARPETA}${luz}/portada.jpg)`);
$('estado').textContent = T.carga;
$('volver').lastElementChild.textContent = T.volver;
$('vista').setAttribute('aria-label', T.vista);
$('salas').innerHTML = Object.entries(SALAS).map(([k, s]) => `<button type="button" data-k="${k}">${s[idioma]}<span> ${numero(s.area)} m²</span></button>`).join('');
$('luces').innerHTML = LUCES.map((l) => `<button type="button" data-k="${l.id}" aria-pressed="${l.id === luz}"><i>${l[idioma]}</i></button>`).join('');
$('luces').hidden = LUCES.length < 2;
$('medidas').textContent = T.medidas;
$('verPlano').textContent = T.plano;
$('completa').lastElementChild.textContent = T.completa;
$('completa').setAttribute('aria-label', T.completa);
for (const i of ['salas', 'luces', 'ver']) $(i).setAttribute('aria-label', T[i === 'salas' ? 'ambientes' : i]);
if (direccion.get('plano') === 'afuera') document.body.classList.add('plano-afuera');
if (self !== top) $('volver').hidden = true; // dentro de otra pagina ya hay como volver
else {
  document.body.classList.add('con-volver');
  $('volver').addEventListener('click', (e) => {
    if (document.referrer.startsWith(location.origin + '/') && history.length > 1) { e.preventDefault(); history.back(); }
  });
}

const [THREE, { GLTFLoader }, { MeshoptDecoder }, { Reflector }] = await Promise.all([
  import('three'), import('./lib/addons/loaders/GLTFLoader.js'), import('./lib/addons/libs/meshopt_decoder.module.js'), import('./lib/addons/objects/Reflector.js')
]);
const V = (x, y, z) => new THREE.Vector3(x, z, -y);

// ---------- los ambientes ----------
const nombres = Object.keys(SALAS), deQuien = {}; // deQuien: cada parte del modelo, de que ambiente es
for (const k of nombres) {
  const s = SALAS[k], xs = s.piso.map((p) => p[0]), ys = s.piso.map((p) => p[1]);
  s.caja = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  for (const g of s.grupos) deQuien[g] = k;
}
function dentro(k, x, y) {
  const p = SALAS[k].piso;
  let si = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) si = !si;
  }
  return si;
}
function salaEn(x, y) { // el ambiente de un punto; si cae en un muro, el mas cercano
  const lejos = (k) => { const [a, b, c, d] = SALAS[k].caja; return Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - y, 0, y - d)); };
  return nombres.find((k) => dentro(k, x, y)) || nombres.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
}

// ---------- materiales: la luz va horneada en los renders. El entorno solo pone los reflejos, corregidos a la caja del ambiente ----------
const C = THREE.ShaderChunk, CON_ENTORNO = C.lights_fragment_maps;
C.lights_fragment_maps = CON_ENTORNO.replace('irradiance += getIBLIrradiance( geometryNormal );', '');
function conCaja(m, s) {
  const [x0, x1, y0, y1] = s.caja, [sx, sy] = s.reflejo;
  m.onBeforeCompile = (h) => {
    Object.assign(h.uniforms, { cMin: { value: new THREE.Vector3(x0, 0, -y1) }, cMax: { value: new THREE.Vector3(x1, INMUEBLE.alto, -y0) }, cSonda: { value: V(sx, sy, 1.5) } });
    h.vertexShader = 'varying vec3 vMundo;\n' + h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvMundo=(modelMatrix*vec4(transformed,1.)).xyz;');
    h.fragmentShader = 'varying vec3 vMundo; uniform vec3 cMin,cMax,cSonda;\n' + h.fragmentShader.replace('#include <envmap_physical_pars_fragment>', C.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec',
      'vec3 pm=clamp(vMundo,cMin+.01,cMax-.01); vec3 rd=reflectVec+vec3(1e-5); vec3 tt=max((cMax-pm)/rd,(cMin-pm)/rd); reflectVec=normalize(pm+rd*min(min(tt.x,tt.y),tt.z)-cSonda);\nvec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec'));
  };
  m.customProgramCacheKey = () => 'caja';
}
// Vidrio fino como en Blender: transparente de frente y con reflejo al mirarlo de costado.
function vidrio(k) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.02, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  conCaja(m, SALAS[k]);
  const caja = m.onBeforeCompile;
  m.onBeforeCompile = (h) => {
    caja(h);
    h.fragmentShader = h.fragmentShader.replace('#include <opaque_fragment>', 'float fz=abs(dot(normalize(vViewPosition),normal));float gg=sqrt(.8225+fz*fz);float ra=(gg-fz)/(gg+fz);float rb=(fz*(gg+fz)-1.)/(fz*(gg-fz)+1.);diffuseColor.a=.35*clamp(.5*ra*ra*(1.+rb*rb),0.,1.)+.015;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'vidrio';
  return m;
}
const CRISTAL = { uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } }, vertexShader: Reflector.ReflectorShader.vertexShader, fragmentShader: 'uniform sampler2D tDiffuse;varying vec4 vUv;void main(){gl_FragColor=vec4(texture2DProj(tDiffuse,vUv).rgb*.93,1.);}' };

// ---------- escena ----------
const lienzo = $('vista'), R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
R.toneMapping = THREE.NoToneMapping; // el color final lo pone la tabla de Blender en revelar()
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, 0.04, 120);
cam.rotation.order = 'YXZ';
let escala = Math.min(devicePixelRatio, movil ? 1.5 : 2), ancho = 1, alto = 1;
const revelador = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, colorSpace: THREE.LinearSRGBColorSpace });
function medir() {
  ancho = lienzo.clientWidth;
  alto = lienzo.clientHeight;
  R.setPixelRatio(escala);
  R.setSize(ancho, alto, false);
  revelador.setSize(Math.round(ancho * escala), Math.round(alto * escala));
  cam.aspect = ancho / alto;
  cam.fov = ancho < alto ? 74 : 62;
  cam.updateProjectionMatrix();
}
medir();
lienzo.addEventListener('webglcontextlost', () => avisar(T.caida));

// Revelado: la misma vista AgX de los renders de Cycles, leida de una tabla exportada desde Blender.
const revelado = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { luz: { value: revelador.texture }, tabla: { value: null } },
  vertexShader: 'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `precision highp sampler3D;in vec2 u;out vec4 o;uniform sampler2D luz;uniform sampler3D tabla;
    void main(){vec3 c=max(texture(luz,u).rgb,vec3(1e-6));vec3 t=clamp((log2(c)+11.)/17.,0.,1.);t=t*(47./48.)+.5/48.;
    float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;o=vec4(texture(tabla,t).rgb+g/255.,1.);}`
});
const hoja = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), revelado), camHoja = new THREE.Camera();
hoja.frustumCulled = false;
function revelar() { R.setRenderTarget(revelador); R.render(escena, cam); R.setRenderTarget(null); R.render(hoja, camHoja); }

// La ciudad. La foto guarda (luz/6)^(1/2.4): asi el sol conserva su brillo real.
const CIUDAD = INMUEBLE.ciudad, foto360 = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, d0: { value: CIUDAD.desde }, d1: { value: CIUDAD.hasta } },
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: 'varying vec3 d;uniform sampler2D t;uniform float d0,d1;void main(){vec3 n=normalize(d);float u=(atan(n.z,n.x)/6.2831853+.5-d0)/(d1-d0);gl_FragColor=vec4(pow(texture2D(t,vec2(u,asin(clamp(n.y,-1.,1.))/3.14159265+.5)).rgb,vec3(2.4))*6.,1.);}'
});
{ const o = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), foto360); o.frustumCulled = false; o.renderOrder = -1; escena.add(o); }

// ---------- cargar ----------
const PESOS = fetch(CARPETA + 'pesos.json').then((r) => r.json());
async function traer(archivo, llego) { // avisa cada pedazo que llega, para que las barras digan la verdad
  const r = await fetch(CARPETA + archivo);
  if (!r.ok) throw Error(archivo + ' ' + r.status);
  const lector = r.body.getReader(), pedazos = [];
  let n = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    pedazos.push(value);
    n += value.length;
    if (llego) llego(value.length);
  }
  const todo = new Uint8Array(n);
  let k = 0;
  for (const p of pedazos) { todo.set(p, k); k += p.length; }
  return todo.buffer;
}
// Los EXR los abren dos ayudantes (luz.js), para que caminar no se trabe.
const esperan = new Map(), ayudantes = [0, 1].map(() => new Worker(new URL('./luz.js', import.meta.url), { type: 'module' }));
let turno = 0;
for (const a of ayudantes) {
  a.onmessage = ({ data }) => { const [ok, no] = esperan.get(data.n); esperan.delete(data.n); if (data.error) no(Error(data.error)); else ok(data); };
  a.onerror = () => { for (const [, no] of esperan.values()) no(Error('luz.js')); esperan.clear(); };
}
async function render(archivo, llego) {
  const crudo = await traer(archivo, llego), n = ++turno;
  const d = await new Promise((ok, no) => { esperan.set(n, [ok, no]); ayudantes[n % 2].postMessage({ n, crudo }, [crudo]); });
  const t = new THREE.DataTexture(d.datos, d.ancho, d.alto, THREE.RGBFormat, THREE.UnsignedInt5999Type);
  t.colorSpace = THREE.LinearSRGBColorSpace;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  t.onUpdate = () => { t.onUpdate = null; t.source.data = { width: d.ancho, height: d.alto, data: null }; }; // ya esta en la tarjeta: se suelta la copia
  return t;
}
const alReves = (t) => { t.repeat.y = -1; t.offset.y = 1; return t; }; // glTF mide la altura al reves que el EXR
async function ciudad(archivo, llego) {
  const foto = new Blob([await traer(archivo, llego)], { type: 'image/jpeg' }), w = CIUDAD.ancho * (CIUDAD.hasta - CIUDAD.desde), k = 2 / 3;
  const img = await createImageBitmap(foto, CIUDAD.ancho * CIUDAD.desde, 0, w, CIUDAD.alto, { imageOrientation: 'flipY', ...(movil ? { resizeWidth: w * k, resizeHeight: CIUDAD.alto * k } : {}) });
  const t = new THREE.Texture(img);
  t.flipY = false;
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  t.onUpdate = () => { t.onUpdate = null; t.source.data = { width: img.width, height: img.height }; img.close(); };
  return t;
}

// ---------- las luces: cada una es un juego de renders que se pone sobre el mismo modelo ----------
const juegos = new Map(), TOPE = movil ? 2 : LUCES.length, visten = []; // visten: todo lo que cambia con la luz
const partes = Object.keys(deQuien), pm = new THREE.PMREMGenerator(R);
const archivos = (id) => ['ciudad.jpg', 'luz_papel.exr', ...partes.map((g) => `luz_${g}${movil ? '_m' : ''}.exr`), ...nombres.map((s) => `entorno_${s}.exr`)].map((f) => id + '/' + f); // en celular, la luz a la mitad de resolucion
const pesan = async (lista) => { const p = await PESOS; return lista.reduce((a, f) => a + (p[f] || 0), 0); };
const respirar = () => new Promise((ok) => setTimeout(ok));
async function traerLuz(id, llego) {
  const [vista, papel, ...resto] = archivos(id), j = { luz: {}, reflejo: {}, sobran: [] };
  const [brillos, foto, lampara, ...t] = await Promise.all([fetch(`${CARPETA}${id}/brillos.json`).then((r) => r.json()), ciudad(vista, llego), render(papel, llego), ...resto.map((f) => render(f, llego))]);
  Object.assign(j, { brillos, ciudad: foto, papel: alReves(lampara) });
  partes.forEach((g, i) => { j.luz[g] = alReves(t[i]); t[i].channel = 1; });
  for (const [i, s] of nombres.entries()) {
    const e = t[partes.length + i];
    e.mapping = THREE.EquirectangularReflectionMapping;
    const listo = pm.fromEquirectangular(e);
    e.dispose();
    j.sobran.push(listo);
    j.reflejo[s] = listo.texture;
    await respirar();
  }
  for (const x of [j.ciudad, j.papel, ...Object.values(j.luz)]) { R.initTexture(x); j.sobran.push(x); await respirar(); } // sube de a una: al cambiar ya esta todo
  juegos.set(id, j);
}
const llegando = new Map(); // si se pide dos veces, se trae una
function pedirLuz(id, llego) {
  if (!llegando.has(id)) llegando.set(id, traerLuz(id, llego).finally(() => llegando.delete(id)));
  return llegando.get(id);
}
function vestir(id) {
  const j = juegos.get(id);
  luz = id;
  juegos.delete(id); // al final de la fila: la primera es la que hace mas tiempo no se usa
  juegos.set(id, j);
  foto360.uniforms.t.value = j.ciudad;
  for (const f of visten) f(j);
  for (const [k, v] of juegos) { if (juegos.size <= TOPE) break; juegos.delete(k); for (const x of v.sobran) x.dispose(); }
  hecho = '';
  lento = 0;
}
const brillar = (m) => (j) => { const b = j.brillos[m.name]; if (b) { m.emissive.setRGB(...b); m.emissiveIntensity = 1; } };

// ---------- armar el modelo ----------
const solidos = []; // pisos y muros: donde se puede tocar para caminar
function porSala(o) { // cada vidrio refleja el ambiente que tiene al lado
  const g = o.geometry, i = g.index, c = new THREE.Vector3(), v = new THREE.Vector3(), listas = {};
  for (let k = 0; k < i.count; k += 3) {
    c.set(0, 0, 0);
    for (let n = 0; n < 3; n++) c.add(v.fromBufferAttribute(g.attributes.position, i.getX(k + n)));
    c.divideScalar(3).applyMatrix4(o.matrixWorld);
    (listas[salaEn(c.x, -c.z)] ??= []).push(i.getX(k), i.getX(k + 1), i.getX(k + 2));
  }
  return Object.entries(listas).map(([k, lista]) => { const h = g.clone(); h.setIndex(lista); return [k, h]; });
}
function espejo(o) { // mira hacia el centro de su ambiente
  const c = new THREE.Box3().setFromObject(o), z = c.getSize(new THREE.Vector3()), q = c.getCenter(new THREE.Vector3());
  const k = salaEn(q.x, -q.z), [x0, x1, y0, y1] = SALAS[k].caja, deLado = z.x < z.z, w = deLado ? z.z : z.x, geo = new THREE.PlaneGeometry(w, z.y);
  let e;
  if (movil) {
    e = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 1, roughness: 0.02 }));
    conCaja(e.material, SALAS[k]);
    visten.push((j) => { e.material.envMap = j.reflejo[k]; });
  } else {
    const px = Math.min(1024, Math.round(w * 520));
    e = new Reflector(geo, { textureWidth: Math.round(px * 1.6), textureHeight: Math.round(px * 1.6 * z.y / w), clipBias: 0.003, shader: CRISTAL, multisample: 4 });
  }
  if (deLado) { const s = Math.sign((x0 + x1) / 2 - q.x); e.rotation.y = s * Math.PI / 2; e.position.set(s > 0 ? c.max.x + 0.002 : c.min.x - 0.002, q.y, q.z); }
  else { const s = Math.sign(-(y0 + y1) / 2 - q.z); e.rotation.y = s > 0 ? 0 : Math.PI; e.position.set(q.x, q.y, s > 0 ? c.max.z + 0.002 : c.min.z - 0.002); }
  return e;
}
function armar(modelo) {
  modelo.updateMatrixWorld(true);
  const quitar = [], hechos = new Map();
  modelo.traverse((o) => {
    if (!o.isMesh) return;
    let raiz = o;
    while (raiz.parent && !/^(g_|libre_|espejo_)/.test(raiz.name)) raiz = raiz.parent;
    const n = raiz.name;
    if (n.startsWith('espejo_')) { escena.add(espejo(o)); quitar.push(o); return; }
    if (n.includes('Vidrio')) {
      for (const [k, geo] of porSala(o)) {
        const v = new THREE.Mesh(geo, vidrio(k));
        v.applyMatrix4(o.matrixWorld);
        v.renderOrder = 5;
        escena.add(v);
        visten.push((j) => { v.material.envMap = j.reflejo[k]; });
      }
      quitar.push(o);
      return;
    }
    if (n.includes('Papel')) { // la lampara de papel trae su luz pintada
      const m = o.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
      visten.push((j) => { m.map = j.papel; });
      return;
    }
    if (!n.startsWith('g_')) { // las bombillas: prendidas brillan solas; apagadas las aclara el cuarto
      const m = o.material = o.material.clone();
      if (m.name.includes('Globo')) {
        const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()), k = salaEn(c.x, -c.z);
        m.color.setRGB(0.86, 0.82, 0.75);
        m.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('#include <lights_fragment_maps>', CON_ENTORNO); };
        m.customProgramCacheKey = () => 'globo';
        visten.push((j) => { m.envMap = j.reflejo[k]; });
      }
      visten.push(brillar(m));
      return;
    }
    const g = n.match(/^g_([a-z]+)/)[1], clave = g + '|' + o.material.uuid, s = deQuien[g];
    let m = hechos.get(clave);
    if (!m) {
      const este = m = o.material.clone(), brilla = brillar(m);
      m.lightMapIntensity = Math.PI;
      for (const t of [m.map, m.normalMap]) if (t) t.anisotropy = movil ? 4 : 8;
      if (m.name.includes('Hoja')) { m.envMapIntensity = 0.7; m.lightMapIntensity *= 3.2; m.alphaTest = 0.5; m.transparent = false; m.side = THREE.DoubleSide; }
      conCaja(m, SALAS[s]);
      hechos.set(clave, m);
      visten.push((j) => { este.lightMap = j.luz[g]; este.envMap = j.reflejo[s]; brilla(j); });
    }
    o.material = m;
    if (nombres.includes(g)) solidos.push(o);
  });
  for (const o of quitar) o.removeFromParent();
  escena.add(modelo);
}

// ---------- caminar ----------
const OJOS = 1.6, PASO = 1.5;
const rumbo = (dx, dy) => Math.atan2(-dx, dy); // giro 0 = mirando hacia el fondo del plano
const corto = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const [ex, ey, emx, emy] = INMUEBLE.empieza;
const yo = { x: ex, y: ey, g: rumbo(emx - ex, emy - ey), i: -0.06, vx: 0, vy: 0 }, teclas = new Set(), pal = { x: 0, y: 0 };
let mapa, ruta = null, sala = '', marcada = '';
const cel = (x, y) => [Math.floor((x - mapa.x0) / mapa.c), Math.floor((y - mapa.y0) / mapa.c)], centro = (i, j) => [mapa.x0 + (i + 0.5) * mapa.c, mapa.y0 + (j + 0.5) * mapa.c];
const libre = (x, y) => { const [i, j] = cel(x, y); return mapa.f[j]?.[i] === '1'; };
function cerca(x, y, max = 1.4) { // el punto libre mas cercano
  let b = null, d = max * max;
  for (let j = 0; j < mapa.ny; j++) for (let i = 0; i < mapa.nx; i++) if (mapa.f[j][i] === '1') { const [a, c] = centro(i, j), e = (a - x) ** 2 + (c - y) ** 2; if (e < d) { d = e; b = [a, c]; } }
  return b;
}
const recto = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.004); for (let k = 0; k <= n; k++) if (!libre(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; };
function camino(a, b) { // el mas corto por lo libre, y despues se endereza
  const N = mapa.nx, id = (p) => { const [i, j] = cel(...p); return j * N + i; }, s = id(a), t = id(b), de = new Int32Array(N * mapa.ny).fill(-1), q = [s];
  de[s] = s;
  for (let k = 0; k < q.length && de[t] < 0; k++) {
    const c = q[k], i = c % N, j = (c - i) / N;
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = (j + v) * N + i + u; if (mapa.f[j + v]?.[i + u] === '1' && de[e] < 0) { de[e] = c; q.push(e); } }
  }
  if (de[t] < 0) return null;
  const r = [b], o = [a];
  for (let c = t; c !== s; c = de[c]) r.push(centro(c % N, Math.floor(c / N)));
  r.push(a);
  r.reverse();
  for (let k = 0; k < r.length - 1;) { let m = r.length - 1; while (m > k + 1 && !recto(r[k], r[m])) m--; o.push(r[m]); k = m; }
  return o.slice(1);
}
function ir(x, y, mira, destino) {
  const d = cerca(x, y);
  if (!d) return;
  const fin = mira ? rumbo(mira[0] - d[0], mira[1] - d[1]) : null;
  if (quieto) { yo.x = d[0]; yo.y = d[1]; if (fin !== null) yo.g = fin; return; }
  const r = camino([yo.x, yo.y], d);
  if (r) ruta = { r, fin, destino, llega: destino ? null : d };
}
function irSala(k) { const [x, y, a, b] = SALAS[k].entra; ir(x, y, [a, b], k); }
function mover(dt) {
  const va = (...k) => k.some((c) => teclas.has(c));
  let ax = pal.x, ay = pal.y;
  if (va('KeyW', 'ArrowUp')) ay += 1;
  if (va('KeyS', 'ArrowDown')) ay -= 1;
  if (va('KeyD')) ax += 1;
  if (va('KeyA')) ax -= 1;
  if (va('ArrowLeft')) yo.g += 1.9 * dt;
  if (va('ArrowRight')) yo.g -= 1.9 * dt;
  const l = Math.hypot(ax, ay);
  if (l > 1) { ax /= l; ay /= l; }
  if (l > 0.05) { ruta = null; yaSabe(); }
  if (ruta) {
    const p = ruta.r[0], ult = ruta.r.length === 1, dx = p[0] - yo.x, dy = p[1] - yo.y, d = Math.hypot(dx, dy), v = Math.min(1.7, ult ? 0.35 + d * 2 : 1.7), k = Math.min(d, v * dt);
    if (ruta.fin !== null) { const meta = ult && d < 1.1 ? ruta.fin : rumbo(dx, dy); yo.g += corto(meta - yo.g) * (1 - Math.exp(-3.2 * dt)); yo.i += (-0.05 - yo.i) * (1 - Math.exp(-2 * dt)); }
    if (d > 1e-4) { yo.x += dx / d * k; yo.y += dy / d * k; }
    if (d < 0.03) { if (ult && (ruta.fin === null || Math.abs(corto(ruta.fin - yo.g)) < 0.01)) ruta = null; else if (!ult) { yo.x = p[0]; yo.y = p[1]; ruta.r.shift(); } }
    yo.vx = yo.vy = 0;
    return;
  }
  const v = PASO * (va('ShiftLeft', 'ShiftRight') ? 1.8 : 1), s = Math.sin(yo.g), c = Math.cos(yo.g), f = 1 - Math.exp(-10 * dt);
  yo.vx += ((ax * c - ay * s) * v - yo.vx) * f;
  yo.vy += ((ax * s + ay * c) * v - yo.vy) * f;
  const nx = yo.x + yo.vx * dt, ny = yo.y + yo.vy * dt;
  if (libre(nx, yo.y)) yo.x = nx; else yo.vx = 0;
  if (libre(yo.x, ny)) yo.y = ny; else yo.vy = 0;
}

// ---------- mirar, tocar el piso, teclas y palanca ----------
const rayo = new THREE.Raycaster(), ayuda = $('ayuda');
let arrastre = null, aviso = 0, mouse = null, apunta = null; // apunta: el punto del piso debajo del mouse
function yaSabe() { if (!aviso) ayuda.classList.add('fuera'); }
function callar() { clearTimeout(aviso); aviso = 0; yaSabe(); }
function avisar(texto) { clearTimeout(aviso); ayuda.textContent = texto; ayuda.classList.remove('fuera'); aviso = setTimeout(callar, 5000); }
function golpe(px, py) {
  rayo.setFromCamera(new THREE.Vector2(px / ancho * 2 - 1, 1 - py / alto * 2), cam);
  return rayo.intersectObjects(solidos, false)[0];
}
function tocar(px, py) {
  const h = golpe(px, py);
  if (!h) return;
  const q = h.point.addScaledVector(rayo.ray.direction, -0.05);
  ir(q.x, -q.z);
  yaSabe();
}
// La marca: un aro en el piso. Con mouse dice donde se puede caminar; con el dedo, a donde vas.
const marca = new THREE.Group();
for (const [a, b, color, k] of [[0.105, 0.135, 0xffffff, 3], [0.135, 0.15, 0x211b18, 1]]) {
  const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 48), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, depthWrite: false }));
  m.material.color.multiplyScalar(k);
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 6;
  marca.add(m);
}
marca.visible = false;
escena.add(marca);
function marcar() {
  if (mouse && !arrastre) {
    const h = golpe(...mouse), p = h && h.point.y < 0.06 ? [h.point.x, -h.point.z] : null;
    apunta = p && (libre(...p) ? p : cerca(...p, 0.9)); // si ahi no se cabe, el punto libre de al lado: a donde lleva el clic
    lienzo.style.cursor = apunta ? 'pointer' : '';
    mouse = null;
  }
  const p = ruta?.llega || apunta;
  marca.visible = !!p;
  if (p) marca.position.copy(V(p[0], p[1], 0.03));
}
lienzo.addEventListener('pointerdown', (e) => {
  if (arrastre) return;
  arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 0 };
  lienzo.setPointerCapture(e.pointerId);
  lienzo.focus({ preventScroll: true });
});
lienzo.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !arrastre) mouse = [e.clientX, e.clientY];
  if (!arrastre || e.pointerId !== arrastre.id) return;
  const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y, k = movil ? 0.0052 : 0.0036;
  arrastre.x = e.clientX;
  arrastre.y = e.clientY;
  arrastre.m += Math.abs(dx) + Math.abs(dy);
  if (arrastre.m < 6) return;
  apunta = null;
  lienzo.style.cursor = '';
  yo.g += dx * k;
  yo.i = Math.max(-1.25, Math.min(1.1, yo.i + dy * k));
  if (ruta) ruta.fin = null;
});
lienzo.addEventListener('pointerleave', () => { mouse = apunta = null; });
function soltar(e) {
  if (!arrastre || e.pointerId !== arrastre.id) return;
  const toque = e.type === 'pointerup' && arrastre.m < 6;
  arrastre = null;
  if (toque) tocar(e.clientX, e.clientY);
}
lienzo.addEventListener('pointerup', soltar);
lienzo.addEventListener('pointercancel', soltar);
addEventListener('keydown', (e) => {
  if (e.target.closest?.('button, a') && !/^(Key|Arrow)/.test(e.code)) return;
  if (/^Arrow/.test(e.code)) e.preventDefault();
  if (!e.metaKey && !e.ctrlKey) teclas.add(e.code);
});
addEventListener('keyup', (e) => teclas.delete(e.code));
addEventListener('blur', () => teclas.clear());
{
  const p = $('palanca'), b = p.firstElementChild;
  let id = null;
  const jalar = (e) => {
    const r = p.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / 40, y = (e.clientY - r.top - r.height / 2) / 40;
    const l = Math.max(1, Math.hypot(x, y));
    x /= l;
    y /= l;
    pal.x = x;
    pal.y = -y;
    b.style.transform = `translate(${x * 33}px,${y * 33}px)`;
  };
  p.addEventListener('pointerdown', (e) => { id = e.pointerId; p.setPointerCapture(id); jalar(e); });
  p.addEventListener('pointermove', (e) => { if (e.pointerId === id) jalar(e); });
  for (const f of ['pointerup', 'pointercancel']) p.addEventListener(f, (e) => { if (e.pointerId === id) { id = null; pal.x = pal.y = 0; b.style.transform = ''; } });
}

// ---------- la barra ----------
$('salas').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { irSala(b.dataset.k); yaSabe(); } });
$('luces').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) cambiarLuz(b.dataset.k); });
let pedida = luz;
async function cambiarLuz(id) {
  const b = $('luces').querySelector(`[data-k="${id}"]`);
  if (!b) return;
  pedida = id;
  if (aviso) callar();
  if (id !== luz && !juegos.has(id)) { // la primera vez hay que traerla: su boton se va llenando
    const total = await pesan(archivos(id));
    let van = 0;
    b.setAttribute('aria-busy', 'true');
    try { await pedirLuz(id, (n) => { van += n; b.style.setProperty('--va', Math.min(1, van / total).toFixed(3)); }); }
    catch (e) { console.error(e); if (pedida === id) { pedida = luz; avisar(T.falloLuz); } }
    b.removeAttribute('aria-busy');
    b.style.removeProperty('--va');
  }
  if (pedida !== id || id === luz) return; // mientras llegaba se pidio otra
  fundir(() => vestir(id));
  for (const x of $('luces').children) x.setAttribute('aria-pressed', x.dataset.k === luz);
}
function fundir(cambio) { // la vista de antes queda encima y se va
  if (quieto) { cambio(); return; }
  const f = $('fundido');
  revelar();
  f.width = lienzo.width;
  f.height = lienzo.height;
  f.getContext('2d').drawImage(lienzo, 0, 0);
  f.classList.add('is-on');
  cambio();
  dibujar();
  requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('is-on')));
  clearTimeout(f.guardar);
  f.guardar = setTimeout(() => { f.width = f.height = 1; }, 1200);
}

// El plano: los pisos salen de las salas; lo demas, de los trazos de inmueble.js.
const fondo = Math.max(...nombres.map((k) => SALAS[k].caja[3])), svg = $('plano').firstElementChild;
svg.setAttribute('viewBox', INMUEBLE.plano.caja.join(' '));
svg.setAttribute('aria-label', T.dibujo);
{
  const trazo = (k) => 'M' + SALAS[k].piso.map(([x, y]) => x + ' ' + (fondo - y)).join('L') + 'Z';
  svg.innerHTML = nombres.map((k) => `<path class="muro" d="${trazo(k)}"/>`).join('') +
    nombres.map((k) => `<g data-k="${k}"><path class="piso" d="${trazo(k)}"/><path class="mueble" d="${INMUEBLE.plano.muebles[k] || ''}"/></g>`).join('') +
    `<path class="puerta" d="${INMUEBLE.plano.puertas}"/><path class="vidrio" d="${INMUEBLE.plano.vidrios}"/><g id="yo"><path d="M0 0L-.75 -1.3A1.5 1.5 0 0 1 .75 -1.3Z"/><circle r=".2"/></g>`;
}
svg.addEventListener('click', (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); ir(p.x, fondo - p.y); yaSabe(); });
function verPlano(si) { $('plano').classList.toggle('is-on', si); $('verPlano').setAttribute('aria-pressed', si); hecho = ''; }
$('verPlano').addEventListener('click', () => verPlano(!$('plano').classList.contains('is-on')));

if (!document.documentElement.requestFullscreen) $('completa').hidden = true;
$('completa').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { const t = document.fullscreenElement ? T.salir : T.completa; $('completa').lastElementChild.textContent = t; $('completa').setAttribute('aria-label', t); });

// ---------- las medidas ----------
let conMedidas = false, lineas = null, letras = [], metros = null;
$('medidas').addEventListener('click', () => { conMedidas = !conMedidas; $('medidas').setAttribute('aria-pressed', conMedidas); document.body.classList.toggle('con-medidas', conMedidas); medidas(); });
const ARENA = [2.0761, 1.611, 1.4195]; // la luz que, ya revelada, da el color arena del sitio
const pintura = new THREE.MeshBasicMaterial({ depthTest: false, transparent: true, toneMapped: false });
pintura.color.setRGB(...ARENA);
const cuarto = (g) => Math.round(g / (Math.PI / 2)) * Math.PI / 2; // al cuarto de vuelta mas cercano
function pintar(texto) { // los m2, como una calcomania en el piso
  const c = document.createElement('canvas'), x = c.getContext('2d'), letra = '700 190px "Helvetica Neue", Helvetica, Arial, sans-serif';
  x.font = letra;
  c.width = Math.ceil(x.measureText(texto).width) + 120;
  c.height = 260;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.font = letra;
  x.fillStyle = '#1b1b1b'; // con la luz de arriba da el taupe
  x.textBaseline = 'middle';
  x.fillText(texto, 60, 140);
  const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(c.width / c.height * 0.42, 0.42), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  m.material.color.setRGB(...ARENA);
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.PI / 2, cuarto(yo.g), 0);
  return m;
}
function medidas() {
  if (lineas) { escena.remove(lineas); lineas.traverse((m) => { m.geometry?.dispose(); if (m.material?.map) { m.material.map.dispose(); m.material.dispose(); } }); }
  lineas = metros = null;
  letras = [];
  $('cotas').textContent = '';
  hecho = '';
  if (!conMedidas) return;
  const s = SALAS[sala], grueso = 0.014;
  lineas = new THREE.Group();
  const linea = (a, b) => { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b.x - a.x) + grueso, Math.abs(b.y - a.y) + grueso, Math.abs(b.z - a.z) + grueso), pintura); m.position.copy(a).add(b).multiplyScalar(0.5); m.renderOrder = 20; lineas.add(m); };
  const rotulo = (a, b, t) => { const e = document.createElement('b'); e.textContent = t; $('cotas').append(e); letras.push([a, b, e]); };
  const cota = (a, b, t) => {
    const d = b.clone().sub(a).normalize(), u = (Math.abs(d.x) > 0.5 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).multiplyScalar(0.09);
    linea(a, b);
    for (const e of [a, b]) linea(e.clone().sub(u), e.clone().add(u));
    rotulo(a, b, t);
  };
  for (const [a, b] of s.cotas) cota(V(...a, 0.02), V(...b, 0.02), numero(Math.hypot(b[0] - a[0], b[1] - a[1])) + ' m');
  cota(V(...s.alto, 0), V(...s.alto, INMUEBLE.alto), numero(INMUEBLE.alto) + ' ' + T.alto);
  if (s.ventana) { const q = V(...s.ventana.donde); rotulo(q, q, `${s.ventana[idioma]} ${numero(s.ventana.ancho)} × ${numero(s.ventana.alto)} m`); }
  metros = pintar(numero(s.area) + ' m²');
  metros.position.copy(V(...s.metros, 0.035));
  lineas.add(metros);
  escena.add(lineas);
}

function interfaz() {
  const k = sala && dentro(sala, yo.x, yo.y) ? sala : nombres.find((n) => dentro(n, yo.x, yo.y)) || sala || salaEn(yo.x, yo.y); // en una puerta sigue siendo el de antes
  if (k !== sala) { sala = k; medidas(); }
  const m = ruta?.destino || sala; // en camino ya queda marcado el destino
  if (m !== marcada) {
    marcada = m;
    for (const b of $('salas').children) { if (b.dataset.k === m) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
    for (const g of svg.querySelectorAll('g[data-k]')) g.classList.toggle('is-on', g.dataset.k === m);
    $('donde').textContent = `${SALAS[m][idioma]}, ${numero(SALAS[m].area)} m²`;
  }
  $('yo').setAttribute('transform', `translate(${yo.x.toFixed(3)} ${(fondo - yo.y).toFixed(3)}) rotate(${(-yo.g * 180 / Math.PI).toFixed(1)})`);
  if (metros && Math.abs(corto(yo.g - metros.rotation.y)) > 0.95) metros.rotation.y = cuarto(yo.g); // se lee al derecho desde donde estes
  // Cada rotulo va en el punto de su linea que mejor se ve, sin meterse debajo del plano.
  const q = new THREE.Vector3(), tapa = $('plano').classList.contains('is-on') ? $('plano').getBoundingClientRect() : null;
  for (const [a, b, e] of letras) {
    const w = e.offsetWidth / 2 + 8;
    let on = false, x = 0, y = 0;
    for (const t of [0.5, 0.42, 0.58, 0.33, 0.67, 0.24, 0.76, 0.15, 0.85, 0.07, 0.93]) {
      q.lerpVectors(a, b, t).project(cam);
      if (!(q.z < 1 && Math.abs(q.x) < 0.92 && q.y < 0.86 && q.y > -0.9)) continue;
      x = Math.max(w, Math.min(ancho - w, (q.x + 1) / 2 * ancho));
      y = (1 - q.y) / 2 * alto;
      if (tapa && tapa.width && x + w > tapa.left && y + 24 > tapa.top) continue;
      on = true;
      break;
    }
    e.hidden = !on;
    if (on) e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
  }
}

// ---------- ciclo: solo se dibuja si algo cambio. Baja la resolucion sola si el equipo no alcanza ----------
let antes = 0, lento = 0, cuadros = 0, hecho = '';
function pose() { cam.position.copy(V(yo.x, yo.y, OJOS)); cam.rotation.set(yo.i, yo.g, 0); cam.updateMatrixWorld(); }
function dibujar() { pose(); interfaz(); revelar(); }
function ciclo(t) {
  const real = (t - antes) / 1000;
  antes = t;
  mover(Math.min(0.05, real));
  if (lienzo.clientWidth !== ancho || lienzo.clientHeight !== alto) medir();
  marcar();
  const k = [yo.x, yo.y, yo.g, yo.i, escala, ancho, alto, marca.visible, marca.position.x, marca.position.z, !!ruta].join();
  if (k === hecho) return;
  dibujar();
  hecho = k;
  if (++cuadros > 30 && real < 0.5) {
    lento = real > 0.030 ? lento + 1 : Math.max(0, lento - 1);
    if (lento > 45 && escala > 0.8) { escala = Math.max(0.8, escala * 0.8); lento = 0; medir(); }
  }
}

// ---------- empezar ----------
try {
  const base = ['modelo.glb', 'caminable.json', 'color.bin'], total = await pesan([...base, ...archivos(luz)]);
  let van = 0;
  const llego = (n) => { van += n; $('avance').value = Math.min(1, van / total); if (van >= total) $('estado').textContent = T.luz; };
  const [crudo, camina, tabla] = await Promise.all([...base.map((f) => traer(f, llego)), pedirLuz(luz, llego), MeshoptDecoder.ready]);
  mapa = JSON.parse(new TextDecoder().decode(camina));
  const t = new THREE.Data3DTexture(new Uint8Array(tabla), 48, 48, 48);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  revelado.uniforms.tabla.value = t;
  armar((await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(crudo, '')).scene);
  vestir(luz);
  const s = SALAS[location.hash.slice(1)]; // recorrido/#bano empieza en el bano
  if (s) { const [x, y, a, b] = s.entra, p = cerca(x, y); if (p) { yo.x = p[0]; yo.y = p[1]; yo.g = rumbo(a - p[0], b - p[1]); } }
  if (!movil && innerWidth > 900) verPlano(true);
  dibujar();
  $('barra').inert = false;
  $('carga').classList.add('fuera');
  setTimeout(() => $('carga').remove(), 900);
  ayuda.textContent = movil ? T.dedo : T.mouse;
  window.recorrido = { yo, cam, R, escena, mover, dibujar, irSala, ir, libre, tocar, cambiarLuz, teclas, juegos, get ruta() { return ruta; }, get sala() { return sala; }, get luz() { return luz; } };
  new IntersectionObserver((v) => R.setAnimationLoop(v.at(-1).isIntersecting ? ciclo : null)).observe(lienzo);
} catch (e) {
  console.error(e);
  $('estado').textContent = T.fallo;
  $('avance').hidden = true;
  window.fallo = String(e.stack || e);
}
