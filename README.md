# masdemenos

Web de proyectos de MASDEMENOS Design: sitio estático (HTML + CSS + JS), sin build.

- Abrir: `python3 -m http.server` y visitar http://localhost:8000
- Proyectos: editar `js/projects.js` (textos, portada, preview y galería). Imágenes en `assets/img` (1800px) y `assets/thumb` (720px), WebP.
- Animación: GSAP 3.13 (ScrollTrigger, SplitText, ScrambleText) + Lenis, por CDN.
- Test: `node tests/smoke.js` (Playwright).
