# BY KNOX — Portafolio

Sitio estático (HTML + CSS + JavaScript). Para verlo en tu máquina basta con
abrir `index.html` con doble clic. La transición entre Personal y Business solo se ve con un
servidor (`python3 -m http.server`).

## Estructura

**Páginas**

- `index.html` — Personal: intro, portada, manifiesto, el hilo, proyectos y dogma.
- `business.html` (`business.css`, `business.js`) — la zona de negocios.
- `trabajos.html` — los proyectos que se muestran (los que tienen `portada`).
- `trabajos-grafico.html`, `trabajos-estrategia.html`, `trabajos-audiovisual.html` —
  la ficha de un proyecto (`ficha.js`), según el `#id` de la dirección. Sin `#id` llevan a
  `trabajos.html`.
- `contacto.html` — contacto.
- `especiferal.html`, `mordiendo.html`, `elsabio.html` — solo redirigen los links viejos.

**Lo que se edita**

- `proyectos.js` — **la información, las fotos y el proceso de cada proyecto** (solo aquí).
  Un proyecto se muestra si tiene `portada: 1, 2, 3…`; sin eso queda guardado y no sale.

**Código**

- `sitio.css`, `sitio.js` — lo que comparten todas las páginas: menú, idioma, franjas y Knox.
- `barra.js` — la transición entre Personal y Business (va en el `<head>`).
- `pagina.css` — páginas internas y fichas.
- `mente.js` — la escena del hilo en Personal.
- `galopea.js` — el armado en 3D de Frontera; se carga solo al abrir su ficha.
- `lib/` — librerías locales (GSAP, Lottie) y una fuente.
- `_headers`, `wrangler.jsonc`, `.assetsignore` — configuración de Cloudflare.

## Despliegue (Cloudflare)

El sitio está conectado a Cloudflare (proyecto **byknox**) desde este repo de
GitHub. Cada `git push` a la rama `main` **redespliega el sitio solo**.

`wrangler.jsonc` sirve los assets desde la raíz (`"directory": "."`).

## Flujo de trabajo

```powershell
cd <carpeta-del-portafolio>
# ...hacer cambios...
git add -A
git commit -m "describe el cambio"
git push
```

## Notas

- Los originales pesados y lo que el sitio ya no usa están fuera del proyecto, en la
  carpeta vecina `PORTAFOLIO-originales`.
