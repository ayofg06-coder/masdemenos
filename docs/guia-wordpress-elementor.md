# Guía: subir la web de masdemenos a WordPress con Elementor

Esta web no está hecha con Elementor. Es una web a medida en HTML, CSS y JavaScript, con animaciones GSAP. Elementor no puede importarla como si fuera una plantilla. Lo que sí se puede hacer es **meter cada página dentro de una página de Elementor**, sin perder el diseño ni las animaciones.

## 0. Elige el camino

| Camino | Diseño y animaciones | Editar después | Trabajo |
|---|---|---|---|
| **A. Elementor Canvas + widget HTML** (esta guía) | Se mantienen al 100 % | Cambiando texto en el código | 1–2 horas |
| B. Subir la web tal cual, sin WordPress (por ejemplo, a un subdominio) | Se mantienen al 100 % | Cambiando texto en el código | 15 minutos |
| C. Rehacerla con los widgets de Elementor | Se pierden casi todas: vídeo con el scroll, letras animadas, secciones fijas… | Visual, arrastrando bloques | Varios días y Elementor Pro |

Recomiendo **A** si quieres la web dentro de tu WordPress, por el dominio, el SEO con Yoast o Rank Math, o porque tienes más páginas o un blog. Si WordPress no te aporta nada, **B** es más rápido y da menos problemas.

---

## 1. Antes de empezar

- WordPress actualizado, con el plugin **Elementor** instalado. La versión gratuita basta.
- Tema **Hello Elementor**. Es el tema más limpio y el que menos estilos añade por encima de la web.
- Acceso al **Administrador de archivos** del hosting (cPanel, Plesk…) o por **FTP**, por ejemplo con FileZilla. Las fuentes y los scripts no se pueden subir a la Biblioteca de medios de WordPress, porque WordPress lo bloquea.
- Un usuario **Administrador**. Solo los administradores pueden pegar scripts en el widget HTML.
- **Copia de seguridad** de la web actual antes de tocar nada.
- Comprueba que tu licencia de la fuente **Plain** permite usarla en una web.

En esta guía, `tudominio.com` es tu dominio, y se da por hecho que WordPress está en la raíz del dominio, no en una subcarpeta.

---

## 2. Preparar los archivos

La web usa rutas relativas, como `assets/img/foto.webp` o `proyectos.html`. En WordPress las páginas tienen direcciones como `tudominio.com/proyectos/`, así que esas rutas dejarían de funcionar. Hay que cambiarlas por rutas completas.

> Puedo dejarte preparada una copia con todos estos cambios hechos. Si la haces a mano, usa un editor con «Buscar y reemplazar en todos los archivos», como VS Code, y trabaja sobre una **copia** de la carpeta.

**2.1. Rutas de archivos**, en los 4 `.html` y en `js/about.js`, `js/home.js`, `js/proyectos.js` y `js/tienda.js`:

| Buscar | Reemplazar por |
|---|---|
| `"assets/` | `"/wp-content/uploads/masdemenos/assets/` |
| `` `assets/ `` (comilla invertida, en los `.js`) | `` `/wp-content/uploads/masdemenos/assets/ `` |
| `, assets/` (dentro de los `srcset`) | `, /wp-content/uploads/masdemenos/assets/` |
| `"css/` | `"/wp-content/uploads/masdemenos/css/` |
| `"js/` | `"/wp-content/uploads/masdemenos/js/` |

Los `.css` **no se tocan**: sus rutas a las fuentes (`../assets/fonts/…`) siguen funcionando.

**2.2. Enlaces entre páginas**, en los 4 `.html` y en `js/about.js` y `js/home.js`:

| Buscar | Reemplazar por |
|---|---|
| `index.html#servicios` | `/#servicios` |
| `"index.html"` | `"/"` |
| `proyectos.html` | `/proyectos/` |
| `sobre-mi.html` | `/sobre-mi/` |
| `tienda.html` | `/tienda/` |

Haz el primer reemplazo de esta tabla antes que el segundo.

**2.3.** Comprime la carpeta preparada en un **.zip** con este contenido: `css/`, `js/` y `assets/`. Los `.html` no hace falta subirlos, se usan en el paso 5.

---

## 3. Subir los archivos al hosting

1. Abre el Administrador de archivos y entra en `public_html/wp-content/uploads/`.
2. Crea la carpeta `masdemenos`, entra en ella, sube el .zip y **extráelo** ahí.
3. Debe quedar así:
   ```
   wp-content/uploads/masdemenos/css/style.css
   wp-content/uploads/masdemenos/js/site.js
   wp-content/uploads/masdemenos/assets/img/…
   ```
4. Comprueba que funciona abriendo en el navegador `https://tudominio.com/wp-content/uploads/masdemenos/css/style.css`. Debe verse texto de CSS, no un error 404.

---

## 4. Ajustes de WordPress y Elementor

1. **Ajustes › Enlaces permanentes** → «Nombre de la entrada». Así las direcciones son `/proyectos/` y no `/?p=12`.
2. **Elementor › Ajustes**: si aparecen, marca «Desactivar colores predeterminados» y «Desactivar fuentes predeterminadas». Si tu versión no los tiene, no pasa nada: la web lleva sus propios colores y fuentes.
3. **Apariencia › Personalizar › Identidad del sitio** → sube el isotipo como «Icono del sitio» (favicon). La web lo cambia por el favicon animado al cargar, pero así también sale en Google y en los favoritos.

---

## 5. Crear las 4 páginas

Repite estos pasos para cada página:

| Página de WordPress | Slug (dirección) | Archivo de origen | Código extra al principio |
|---|---|---|---|
| Inicio | `inicio` | `index.html` | Script de cabecera de `index.html` + clase `home` |
| Proyectos | `proyectos` | `proyectos.html` | Script de cabecera |
| Sobre mí | `sobre-mi` | `sobre-mi.html` | Script de cabecera + clase `about-page` |
| Tienda | `tienda` | `tienda.html` | Script de cabecera |

1. **Páginas › Añadir nueva**. Ponle el título y, en la columna derecha, comprueba el **slug** de la tabla.
2. En **Plantilla** elige **Elementor Canvas**. Es la plantilla sin cabecera ni pie del tema, porque la web ya trae su propio menú y footer.
3. Pulsa **Editar con Elementor**, arrastra un widget **HTML** y pega dentro el código, montado así:

```html
<!-- 1. El <script> que hay en el <head> del archivo de origen, copiado tal cual -->
<script>document.documentElement.classList.add('js')</script>

<!-- 2. Solo en Inicio: -->
<script>document.documentElement.classList.add('home')</script>
<!--    Solo en Sobre mí: -->
<script>document.body.classList.add('about-page')</script>

<!-- 3. Las líneas <link rel="stylesheet" …> del <head> del archivo de origen -->
<link rel="stylesheet" href="/wp-content/uploads/masdemenos/css/style.css">

<!-- 4. TODO lo que hay entre <body …> y </body> del archivo de origen, scripts incluidos -->
```

En **Inicio**, el script del punto 1 es el largo, el que empieza por `document.documentElement.classList.add('js');var mdmHash=…`. Cópialo entero: es el que decide si se muestra la intro.

4. En los ajustes de la sección y la columna que contienen el widget, pon **márgenes y rellenos a 0** y el ancho de la sección en **completo**.
5. Pulsa **Publicar**.

**Importante:** dentro del editor de Elementor la web se verá rara o en negro, porque las animaciones no funcionan bien en la vista previa del editor. Para revisarla, usa siempre **Ver página**, en otra pestaña y mejor con la sesión cerrada o en ventana privada.

---

## 6. Portada y SEO

1. **Ajustes › Lectura** → «Tu página de inicio muestra»: **Una página estática** → Portada: **Inicio**.
2. Título y descripción para Google: con **Yoast** o **Rank Math**, copia en cada página el `<title>` y la `<meta name="description">` de su archivo `.html`.
3. **Ten en cuenta:** las fichas de proyectos y productos se crean con JavaScript, así que Google lee menos texto que en una web hecha con widgets. Los textos principales (Sobre mí, servicios, etc.) sí están en el HTML y se indexan.

---

## 7. Caché y plugins de optimización

Si usas WP Rocket, LiteSpeed Cache, Autoptimize, SiteGround Optimizer o Cloudflare:

- **Excluye** de «Combinar JS», «Diferir JS» y «Retrasar la ejecución de JavaScript» la carpeta `/wp-content/uploads/masdemenos/` y los dominios `cdn.jsdelivr.net` y `unpkg.com`.
- Desactiva **Rocket Loader** de Cloudflare.
- Cuando todo funcione, **vacía la caché**.

Estos plugins cambian el orden en que se cargan los scripts, y la web necesita que GSAP se cargue antes que sus propios archivos.

---

## 8. Comprobaciones finales

Revisa en ordenador y en móvil, con la sesión de WordPress cerrada:

- [ ] La intro roja y azul aparece la primera vez que entras en Inicio.
- [ ] El scroll es suave y la portada pasa del astronauta al fondo claro.
- [ ] El menú lleva a las 4 páginas con la transición de fundido.
- [ ] En Proyectos se abre la ficha al hacer clic, y `tudominio.com/proyectos/#agromet` abre esa ficha directamente.
- [ ] El footer con el vídeo y «Ayoze Felipe» aparece al final de cada página.
- [ ] En la Tienda se puede añadir a la cesta, la cesta se mantiene al recargar y «Enviar pedido por email» abre el correo.
- [ ] Las fuentes son Plain (si ves Arial o Times, mira el apartado 9).

---

## 9. Problemas frecuentes

| Qué ves | Causa probable | Solución |
|---|---|---|
| La página se queda **en negro** | No carga `site.js` y la cortina de transición no se quita | Revisa las rutas de `js/` del paso 2 y la caché (paso 7) |
| Se ve **sin estilos** (texto plano) | Ruta del CSS mal escrita | Abre la ruta del CSS en el navegador (paso 3.4) |
| Imágenes rotas | Falta un reemplazo de `assets/` | Clic derecho › Inspeccionar en la imagen y mira qué ruta pide |
| Fuentes de sistema en lugar de Plain | Falta la carpeta `assets/fonts` o el hosting bloquea `.woff2` | Comprueba que la carpeta está; si no basta, pide al hosting que permita `.woff2` |
| Una franja arriba que tapa el menú | La barra de administración de WordPress | Solo la ves tú con la sesión iniciada; revisa con la sesión cerrada |
| Los enlaces llevan a «Página no encontrada» | Slug distinto o enlaces permanentes sin cambiar | Repasa la tabla del paso 5 y el paso 4.1 |
| Hay animaciones que no arrancan | Un plugin de optimización retrasa los scripts | Paso 7 |
| El vídeo de la portada no avanza con el scroll | El servidor no permite pedir trozos del vídeo | Raro en un hosting normal; consulta al soporte del hosting |

---

## 10. Cómo editar la web después

| Quiero cambiar… | Dónde |
|---|---|
| Un texto de una página | Elementor › widget HTML de esa página › busca el texto y cámbialo |
| Proyectos (textos, imágenes, orden) | `wp-content/uploads/masdemenos/js/projects.js`, desde el Administrador de archivos |
| Proyectos destacados del inicio | Lista `FEAT` en `js/home.js` |
| Productos, precios y tallas | `PRODUCTS` y `ART` en `js/tienda.js` |
| Una imagen | Sube la nueva con el **mismo nombre** a `assets/img` (grande) y `assets/thumb` (pequeña), en formato WebP |

Después de cada cambio, vacía la caché del plugin y del navegador (Ctrl + F5).
