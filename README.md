# masdemenos

Web de MASDEMENOS Design: sitio estático (HTML + CSS + JS), sin build.

- Abrir: `python3 -m http.server` y visitar http://localhost:8000 (ese servidor no sirve rangos de vídeo; en un hosting normal los vídeos funcionan).
- Páginas:
  - `index.html` (home, `css/home.css` + `js/home.js`): intro roja y azul la primera vez de cada sesión, portada 001→002 con scroll, PRYCTS /003, 3 proyectos destacados, todos los proyectos, servicios /004, estadísticas.
  - `proyectos.html` (`js/proyectos.js`): los 14 proyectos en vista editorial o cuadrícula y ficha a pantalla completa (`proyectos.html#slug`).
  - `sobre-mi.html` (`js/about.js`).
  - `tienda.html` (`css/tienda.css` + `js/tienda.js`): TND /004, Sudadera Nombre (fija con el scroll en escritorio), colección, ilustraciones, ficha de producto (`tienda.html#slug`) y cesta. No hay pago en la web: la cesta se guarda en el navegador y se envía como email a info@masdemenos.com. Productos, precios, tallas y detalles en `PRODUCTS` y `ART` de `js/tienda.js` (precios y detalles de ejemplo); fotos `assets/img/tienda-*` (1350px) y `assets/thumb/tienda-*` (600px).
  - Lo común (scroll suave, transición entre páginas, menú, footer, hora local, favicon) está en `js/site.js` y `css/style.css`.
- Proyectos: editar `js/projects.js` (textos, portada, preview y galería). Los destacados del home son la lista `FEAT` de `js/home.js`. Imágenes en `assets/img` (1800px) y `assets/thumb` (720px), WebP.
- Diseño: `WEB-MASDEMENOS-2027.pdf`. Fuente Plain (Optimo) en `assets/fonts`, WOFF2 recortadas a latín; revisar que la licencia cubra uso web. Nombre del footer en Plain UltraLight y apellido en Newsreader 72pt ExtraLight Italic (OFL).
- Footer: `assets/video/footer.mp4` es el vídeo de la portada anterior ya desenfocado y en bucle (~100 KB); el CSS añade el blur y el ciclo de color negro → rojo → azul.
- Animación: GSAP 3.13 (ScrollTrigger, SplitText, ScrambleText) + Lenis, por CDN.
- Versión anterior (solo página de proyectos con portada de vídeo): commit `fe18b52`.
- WordPress (masdemenos.com, Elementor Canvas + widget HTML): `tools/build-wordpress.sh` genera `dist/wordpress/` (zip para `wp-content/uploads/` y el código de cada página). Pasos en `docs/guia-wordpress-elementor.md`.
- Test: `node tests/smoke.js` (Playwright).
