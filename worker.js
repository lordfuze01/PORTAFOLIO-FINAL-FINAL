// LOS VIDEOS, POR PARTES. Cloudflare entrega cada archivo entero aunque el navegador pida
// solo un pedazo. Sin eso el video no salta de capitulo en Chrome y Safari puede no
// reproducirlo. Por aqui solo pasan los .mp4 (wrangler.jsonc: run_worker_first).
export default {
  async fetch(request, env) {
    const entero = await env.ASSETS.fetch(request);
    if (entero.status !== 200) return entero; // no existe, o el navegador ya lo tiene

    const cabeceras = new Headers(entero.headers);
    cabeceras.set('Accept-Ranges', 'bytes');
    const pide = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    const version = request.headers.get('If-Range');
    if (request.method !== 'GET' || !pide || pide[0] === 'bytes=-' || (version && version !== entero.headers.get('ETag'))) {
      return new Response(entero.body, { headers: cabeceras });
    }

    const video = await entero.arrayBuffer(), total = video.byteLength;
    const desde = pide[1] ? Number(pide[1]) : Math.max(0, total - Number(pide[2])); // "-500": los ultimos 500
    const hasta = pide[1] && pide[2] ? Math.min(Number(pide[2]), total - 1) : total - 1;
    cabeceras.delete('Content-Length');
    if (desde > hasta) {
      cabeceras.set('Content-Range', 'bytes */' + total);
      return new Response(null, { status: 416, headers: cabeceras });
    }
    cabeceras.set('Content-Range', 'bytes ' + desde + '-' + hasta + '/' + total);
    return new Response(video.slice(desde, hasta + 1), { status: 206, headers: cabeceras });
  },
};
