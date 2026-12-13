# masdemenos

Web de proyectos de MASDEMENOS Design: sitio estático (HTML + CSS + JS), sin build.

- Abrir: `python3 -m http.server` y visitar http://localhost:8000
- Proyectos: editar `js/projects.js` (textos, portada, preview y galería). Mismos 14 proyectos y orden que la home de masdemenoscopia. Imágenes en `assets/img` (1800px) y `assets/thumb` (720px), WebP.
- Diseño: `WEB-MASDEMENOS-2026-02.pdf` (portada roja MSDMNS_, fondo claro con blob, PRYCTS /0NN). Fuente Plain (Optimo) en `assets/fonts`, WOFF2 recortadas a latín; revisar que la licencia cubra uso web.
- Animación: GSAP 3.13 (ScrollTrigger, SplitText, ScrambleText) + Lenis, por CDN.
- Test: `node tests/smoke.js` (Playwright).
