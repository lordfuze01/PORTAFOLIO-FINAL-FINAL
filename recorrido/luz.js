// Abre los renders de luz (EXR) aparte de la pagina, para que caminar no se trabe mientras llega
// otra hora del dia. Los devuelve en RGB9E5: el mismo rango de luz con la mitad de la memoria.
import { DataUtils, HalfFloatType } from './lib/three.core.js';
import { EXRLoader } from './lib/addons/loaders/EXRLoader.js';

const lector = new EXRLoader().setDataType(HalfFloatType), valor = new Float32Array(65536), escala = new Float32Array(33);
for (let i = 0; i < 65536; i++) valor[i] = DataUtils.fromHalfFloat(i);
for (let e = 0; e < 33; e++) escala[e] = 2 ** (24 - e);

function empacar(d, n) { // d: RGBA de 16 bits. Los tres colores comparten el exponente del mas brillante
  const o = new Uint32Array(n);
  for (let i = 0, k = 0; i < n; i++, k += 4) {
    let r = d[k], g = d[k + 1], b = d[k + 2];
    if (r > 31743) r = 0; if (g > 31743) g = 0; if (b > 31743) b = 0; // negativos o fuera de rango
    const m = r > g ? (r > b ? r : b) : (g > b ? g : b);
    if (!m) continue;
    let e = (m >> 10) + 1;
    if (((valor[m] * escala[e] + 0.5) | 0) > 511) e++;
    const s = escala[e];
    o[i] = ((e << 27) | (((valor[b] * s + 0.5) | 0) << 18) | (((valor[g] * s + 0.5) | 0) << 9) | ((valor[r] * s + 0.5) | 0)) >>> 0;
  }
  return o;
}

onmessage = ({ data: { n, crudo } }) => {
  try {
    const { data, width, height } = lector.parse(crudo), datos = empacar(data, width * height);
    postMessage({ n, ancho: width, alto: height, datos }, [datos.buffer]);
  } catch (e) { postMessage({ n, error: String(e) }); }
};
