# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dos audiencias con el mismo peso, una por zona del sitio (selector Personal / Business):

- **Clientes potenciales** (Business) — marcas, emprendimientos o personas con una app, un lugar o una idea
  cruda, que están decidiendo si escribir. Business dice lo que podemos hacer: auditar aplicaciones hechas con
  IA para asegurar que funcionen y que la gente las reciba bien, previsualizar lugares que aún no existen y
  convertir ideas en cosas tangibles.
- **Estudios, directores creativos y reclutadores** (Personal) — evalúan el perfil de Santiago para un puesto,
  una práctica o una colaboración.

Ambos llegan sin conocer la marca, hojean en pocos minutos (computador o celular) y deciden si vale la pena
escribir. El sitio está en español e inglés y abre en el idioma del navegador.

## Product Purpose

Portafolio de **Santiago Enciso Ballesta**, que trabaja con su nombre desde Bogotá,
Colombia. Muestra su dirección creativa y su trabajo multidisciplinario.

El sitio cumple su trabajo cuando **el visitante escribe**. El camino principal es "Me interesa" → Business →
"Cuéntale a Santiago": una frase que se llena y sale por WhatsApp o por correo. Correo, celular e Instagram están
siempre a la mano.

## Positioning

"Las mejores cosas siempre nacen de las mismas fuentes: la curiosidad y la
observación." — el manifiesto de la Home ya no vive separado del "quién es
Knox" (la página dedicada se retiró en 2026-09).
El tema "Human Centered" sigue presente como hilo del texto, no como frase
aislada.

El mecanismo es *design thinking* aplicado a través de disciplinas que rara vez viven en
un mismo perfil —comunicación gráfica, ilustración, audiovisual, editorial y diseño
industrial— con una postura declarada: integrar las herramientas del presente, incluida
la IA, sin perder la esencia humana, porque es esa esencia la que da ganas de vivir las
cosas. La combinación completa (industrial + editorial + fotografía + audiovisual, desde
Bogotá, con esa postura explícita) es lo que un portafolio vecino no podría copiar con
verdad.

## Operating Context

- Sitio estático servido por **Cloudflare** (proyecto `byknox`, `wrangler.jsonc` sirve desde la raíz).
  **Publicar = `git push` a `main`**; Cloudflare redespliega solo. El usuario hace sus propios commits — no
  commitear por él salvo que lo pida.
- Páginas: Personal (`index.html`), Business (`business.html`), Proyectos (`trabajos.html`), Contacto
  (`contacto.html`) y una ficha por proyecto. La información de los proyectos vive solo en `proyectos.js`.
- Personal: intro del conejo, portada con Knox en gigante (al bajar, la cámara entra por su ojo), la frase
  sobre ser neurodivergente con el hilo que se enreda y se vuelve dibujo, algunos proyectos, la frase de *Dune*
  y el cierre "Me interesa".
- Business: los tres servicios, una prueba de cinco segundos con una app inventada que se puede usar, PretorIA en video,
  3D Live Visualizer, el hilo de una idea y el formulario.
- **Behance** (`behance.net/santiagenciso1`) es el archivo extendido del trabajo; el sitio muestra la selección.
- Canales de contacto reales: `sencisoballesta@gmail.com`, `+57 316 280 1718`, Instagram `@praxic_archive`.
  El sitio no declara disponibilidad (pedido del usuario).

## Capabilities and Constraints

- **Stack:** HTML + CSS + JavaScript plano, **sin framework ni build**. Qué hace cada archivo: `README.md`.
- Librerías locales en `lib/` (funcionan sin internet): **GSAP solo core, sin ScrollTrigger**, y Lottie.
- Knox es el mismo dibujo en todas partes (`knox.js`). Solo acompaña en las portadas (Personal y Business); en
  Proyectos, Contacto y las fichas no está.
- El formulario no tiene base de datos: arma el mensaje y lo abre en WhatsApp o en el correo. No se guarda nada.
- `_headers` define la CSP. **No se puede probar en local**: se verifica después de publicar.
- `.assetsignore` controla qué archivos del repo **no** se publican en el sitio.
- **El repo es público:** nada de claves, tokens ni rutas locales con el nombre de usuario en archivos versionados.
- PretorIA: solo se publican capturas y videos con casos, entidades, cifras y usuario inventados. No se usa en
  celular: no mostrarla así.

## Brand Commitments

- Nombre: **Santiago Enciso** (2026-12-30). BY KNOX es su marca personal y no se nombra en el sitio. El conejo se queda
  como dibujo, sin nombre a la vista; en el código se sigue llamando Knox.
- **Voz: poca primera persona** (2026-12-28). Los textos hablan del trabajo, de quien lo usa o de "lo que
  podemos hacer". La excepción es la frase sobre ser neurodivergente, que es de Santiago y va en primera persona.
- La creatividad es humana; las máquinas construyen. El sitio nunca dice ni insinúa que su obra la hace una IA.
- **Reglas de diseño dadas por el usuario, por encima de cualquier propuesta propia:** sin tipografías serif;
  solo marrón y blanco cálido, con el gris azulado de acento; el manifiesto va centrado.
- El conejo es el símbolo de la marca y abre el sitio. Es torpe, expresivo y chistoso.
- Frases de marca en uso: "Las mejores cosas siempre nacen de las mismas fuentes: la curiosidad y la
  observación.", "Las máquinas no piensan por nosotros, solo nos ayudan a llevar nuestras ideas a la realidad."

## Evidence on Hand

**Real hoy:**

- Proyectos completos: **Frontera** y **PretorIA**, los dos en equipo y en la Universidad de los Andes (los
  créditos van siempre). **3D Live Visualizer**, una app para que las inmobiliarias
  muestren sus inmuebles: se caminan en el navegador, aunque estén en planos. Lo que se vende es que la app y el código ya
  están y solo cambian los renders. La muestra es un cuarto con baño y closet, con renders de mañana, tarde y noche
  (los cuadros del muro son de Hirohiko Araki: el crédito va siempre). No tiene clientes: es una muestra propia. **I Don’t Like Sand**, corto de
  unos 20 segundos. **SIICOR** está completo pero oculto: PretorIA lo reemplaza.
- El prototipo de PretorIA funciona y está grabado: estadísticas y departamentos que se abren, carpetas por caso y
  exportar a Excel. No tiene botón de compartir.
- **Behance** como archivo completo y verificable del trabajo.

**Pendiente — no rellenar por cuenta propia:**

- **No existen clientes con nombre, logos, casos con métricas ni testimonios.** Nunca fabricarlos. Los beneficios
  de PretorIA se dicen como intención ("pensado para…"), no como resultado medido.

## Product Principles

1. **Todo camino termina en escribir.** Cada sección debe dejar el contacto más cerca,
   no más lejos; el cierre no es decorativo, es el objetivo.
2. **Dos audiencias, una sola lectura.** La evidencia que convence a un cliente es la
   misma que convence a un estudio. Nunca una sección aparte "para reclutadores".
3. **El trabajo se muestra, no se narra.** Con material fotográfico escaso, la imagen que
   existe se usa en grande y el vacío se declara ("Próximamente") en lugar de rellenarse
   con adornos.
4. **Lo humano manda sobre la técnica.** La postura de la marca obliga a que cada efecto
   sirva a la lectura; un recurso que solo demuestra destreza técnica sobra.
5. **Honestidad de portafolio.** Cero clientes, métricas o testimonios inventados; el
   estado real de cada proyecto (en curso, próximamente) se dice tal cual.

## Accessibility & Inclusion

- Meta: WCAG 2.1 AA. Todo respeta `prefers-reduced-motion`: con movimiento reducido las escenas quedan quietas,
  completas y en orden, y Knox aparece sentado.
- Todo se usa con teclado y con foco visible. Con el menú abierto no se llega a lo de atrás; Escape lo cierra.
- Nada depende solo del cursor ni del color.
- Falta probar con un lector de pantalla real y en un celular real.
