# BY KNOX — Portafolio

Sitio estático (HTML + CSS + JavaScript). Para verlo en tu máquina basta con
abrir `index.html` con doble clic. La transición entre Personal y Business solo se ve con un
servidor (`python3 -m http.server`).

## Estructura

**Páginas**

- `index.html` — Personal: intro, portada (Knox en gigante; al bajar, la cámara entra por su ojo),
  el hilo, algunos proyectos, la frase de *Dune* y el cierre.
- `business.html` (`business.css`, `business.js`) — lo que podemos hacer: los tres servicios,
  la app de muestra, PretorIA, 3D Live Visualizer y el formulario.
- `trabajos.html` — la lista de los proyectos que se muestran (los que tienen `portada`).
- `trabajos-grafico.html`, `trabajos-estrategia.html`, `trabajos-audiovisual.html` —
  la ficha de un proyecto (`ficha.js`), según el `#id` de la dirección. Sin `#id` llevan a
  `trabajos.html`.
- `contacto.html` — contacto.
- `recorrido/` — 3D Live Visualizer: el inmueble que se camina en 3D (Three.js, sin compilar nada). Se abre solo o
  dentro de Business y de su ficha.
- `mordiendo.html` — solo redirige el link viejo.

**Lo que se edita**

- `proyectos.js` — **la información, las fotos y el proceso de cada proyecto** (solo aquí).
  Un proyecto se muestra si tiene `portada: 1, 2, 3…`; sin eso queda guardado y no sale. Pueden ser los que
  sean: la home muestra los cuatro primeros y, con más de seis, la lista trae un filtro.
- `recorrido/inmueble/` — **el inmueble de 3D Live Visualizer**. La app (`recorrido.js`, `estilo.css`) es la misma para
  todos; para mostrar otro, u otra luz, se cambia esta carpeta. `inmueble.js` explica cada archivo. Los renders y el
  modelo salen de los scripts del proyecto original (Rhino y Blender), que vive fuera del repo.

**Código**

- `sitio.css`, `sitio.js` — lo que comparten todas las páginas: menú, idioma, la frase y abrir el recorrido.
- `ficha.js` — la lista de proyectos y la ficha de cada uno.
- `knox.js` — el dibujo de Knox. `acompanante.js` — el que salta por la página: dónde se para,
  qué caras hace y sus torpezas.
- `portada.js` — la portada de Personal. `home.js` — el hilo y los proyectos de Personal.
- `barra.js` — la transición entre Personal y Business (va en el `<head>`).
- `pagina.css` — páginas internas y fichas.
- `galopea.js` — el armado en 3D de Frontera; se carga solo al abrir su ficha.
- `lib/` — librerías locales (GSAP, Lottie) y una fuente.
- `_headers`, `wrangler.jsonc`, `.assetsignore` — configuración de Cloudflare.
- `worker.js` — entrega los videos por partes; el resto del sitio no pasa por ahí.

## Despliegue (Cloudflare)

El sitio vive en un Worker de Cloudflare (**byknox**, en la sección Workers del panel)
conectado a este repo de GitHub. Cada `git push` a la rama `main` **redespliega el sitio solo**.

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

- Las fotos que se ven adentro del ojo están en `imagenes/ojo/`; se cambian en `portada.js`.
- Los originales pesados y lo que el sitio ya no usa están fuera del proyecto, en la
  carpeta vecina `PORTAFOLIO-originales`.
