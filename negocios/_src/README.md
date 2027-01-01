# Tu negocio en el mapa

Guías gratis para que los negocios de Sucre aparezcan en Google Maps, consigan reseñas, salgan en las búsquedas, empiecen en las redes y los recomienden los asistentes de IA. Se publican en `/negocios/` del portafolio: <https://fer-bar.github.io/Portfolio/negocios/>.

| Página | Carpeta |
|---|---|
| Inicio: por qué estar en internet y las guías en orden | `negocios/` |
| Guía 1. Cómo poner tu negocio en Google Maps en 7 pasos | `google-maps/` |
| Guía 2. Cómo conseguir tus primeras 20 reseñas en Google | `resenas-google/` |
| Guía 3. 10 ajustes para aparecer primero en Google | `aparecer-en-google/` |
| Guía 4. Cómo lograr que las IA recomienden tu negocio | `recomendado-por-ia/` |
| Guía 5. WhatsApp Business, Facebook e Instagram | `redes-sociales/` |
| Caso real: la carta de MiCaSS, antes y después | `caso-micass/` |
| Checklist de 7 días para imprimir | `plan-7-dias/` |

Los archivos publicados (`index.html` de cada carpeta, `img/`, `assets/`, `sitemap.xml`) se generan desde esta carpeta. GitHub Pages no publica `_src/`, porque Jekyll ignora las carpetas que empiezan con `_`.

## Editar y volver a generar

Requiere Node.js 20 o posterior.

```sh
cd negocios/_src
npm install
npx playwright install chromium   # solo para las imágenes
npm run build                     # páginas y sitemap
npm run images                    # ilustraciones, capturas y tarjetas para compartir
```

- `pages.mjs`: título, descripción, orden y datos de cada página. El texto de cada una está en `pages/<carpeta>.html`.
- `build.mjs` arma cada página con la cabecera, los datos para Google (`Article`, `BreadcrumbList`), la imagen para compartir, los botones de WhatsApp y Facebook y el enlace a la guía siguiente.
- En las páginas, `<x-img src="nombre" alt="…" kind="real|illus">pie</x-img>` inserta una imagen de `img/` con su etiqueta. Dos nombres separados por coma muestran dos pantallas lado a lado; `phone`, `narrow` y `scroll` ajustan el tamaño en el celular.
- `{{root}}` es la ruta a la carpeta `negocios/` y `{{cards}}` la lista de guías.

Para publicar la guía en otra dirección, genera con `BASE_URL=https://tu-sitio/ruta/ npm run build`. Los enlaces internos son relativos; `BASE_URL` solo cambia la dirección canónica, el sitemap y las imágenes para compartir.

## Imágenes

Cada imagen lleva su etiqueta en la página: **Captura real** o **Ilustración**.

- Las **ilustraciones** están en `shots/*.html` y se dibujan con Playwright. Resumen los pasos de Google, WhatsApp y los asistentes de IA, que no se pueden fotografiar sin una cuenta con un negocio, y llevan la marca «Ilustración» en la imagen. Usan datos de ejemplo: los nombres «Negocio 1», «Negocio B» y las reseñas son inventados.
- Las **capturas reales** se guardan en `_src/real/` (fuera de Git) y `npm run images` las convierte a WebP en `img/`. Vienen de páginas públicas (Google Maps, Google Perfil de Negocio, Bing Lugares, Apple Business, WhatsApp Business) y de la carta y el panel de MiCaSS en `wrangler dev`. Los archivos que empiezan con `escritorio-` se guardan a 1400 px de ancho. `carta-sin-js-antes` y `carta-sin-js-ahora` solo se usan dentro de la ilustración `caso-sin-js`.

Cuando Google o WhatsApp cambien sus pantallas, reemplaza la ilustración por una captura real con el mismo nombre en `real/` y cambia `kind="illus"` por `kind="real"`.

## Por qué este formato

Los estudios sobre qué publicaciones se leen y se comparten más coinciden en algunos rasgos, y las guías los aplican:

- **Listas numeradas, mejor de 10.** En el análisis de BuzzSumo sobre 100 millones de artículos, las listas y las infografías fueron los formatos más compartidos, y las listas de 10 elementos tuvieron en promedio cuatro veces más veces compartidas que las del siguiente número más usado. Los artículos de «cómo hacer» se compartieron menos que el promedio ([Noah Kagan y BuzzSumo](https://noahkagan.com/why-content-goes-viral-what-analyzing-100-millions-articles-taught-us/)). Por eso cada tutorial está armado como lista: «7 pasos», «10 ajustes», «10 pasos para que la IA te conozca».
- **Una imagen en cada paso, y diagramas.** El mismo estudio recomienda imágenes y gráficos para que el texto no intimide; en Facebook, las publicaciones con imagen tuvieron el doble de interacciones ([BuzzSumo](https://buzzsumo.com/blog/why-picture-list-posts-are-the-perfect-content-formula/)). En la encuesta de Orbit Media a 1.042 especialistas, los formatos más visuales son los que más resultados dan ([Orbit Media 2026](https://www.orbitmedia.com/blog/blogging-statistics/)).
- **Datos propios.** Según Orbit Media, publicar investigación original aumenta en 50 % la probabilidad de buenos resultados. El caso de MiCaSS trae mediciones propias (tiempos de carga y Lighthouse) y capturas reales de antes y después.
- **Títulos en forma de pregunta.** En el estudio de Backlinko y BuzzSumo sobre 912 millones de artículos, los títulos con pregunta se compartieron un 23 % más ([Backlinko](https://backlinko.com/content-study)).
- **Completas, pero fáciles de recorrer.** Los artículos largos reciben más enlaces de otros sitios (Backlinko), y BuzzSumo aconseja subtítulos y viñetas para que no sean un muro de texto. Cada guía empieza con «En 30 segundos», muestra tiempo y costo, y separa consejos, advertencias y preguntas frecuentes.
- **Firma y fecha.** BuzzSumo encontró que los artículos con firma se comparten más en las redes profesionales; cada guía dice quién la escribió y cuándo se actualizó.
- **Un caso local, cifras con fuente y WhatsApp.** Los ejemplos son de Sucre, cada cifra enlaza su estudio, y el botón principal para compartir es WhatsApp, el canal que más usan los negocios de la ciudad. Las listas se marcan en el celular o se imprimen.

Las páginas son HTML y CSS sin dependencias, con la fuente del sistema, imágenes WebP con carga diferida y 2 KB de JavaScript. Lighthouse móvil: 100 en rendimiento, accesibilidad, buenas prácticas y SEO.

## Después de publicar

1. En [Google Search Console](https://search.google.com/search-console), agrega la propiedad `https://fer-bar.github.io/Portfolio/` y envía `negocios/sitemap.xml`. GitHub Pages no permite un `robots.txt` propio en una carpeta, así que el sitemap se envía a mano.
2. Enlaza la guía desde la página principal del portafolio y desde la carta de cada restaurante.
3. Comparte cada guía por WhatsApp: la tarjeta de vista previa se arma con `img/og/`.
