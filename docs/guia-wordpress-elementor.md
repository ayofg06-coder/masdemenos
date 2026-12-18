# Guía: subir la web nueva a masdemenos.com con Elementor

La web nueva está hecha a medida (HTML, CSS y JavaScript con animaciones GSAP), así que Elementor no puede importarla como una plantilla. Lo que haremos es poner **cada página dentro de una página de Elementor en blanco** (plantilla «Elementor Canvas»), con un widget **HTML** que contiene el código. Así se mantienen el diseño y todas las animaciones.

## Qué cambia en masdemenos.com

| Página | Dirección | Qué se hace |
|---|---|---|
| Inicio | `/` | Se sustituye por la nueva |
| Proyectos | `/proyectos/` | Se sustituye por la nueva |
| Sobre mí | `/sobre-mi/` | **Página nueva** |
| Tienda | `/tienda/` | Se sustituye por la nueva y **WooCommerce deja de usarse** |
| Estudio, Contacto, Servicios, Notas, Evolution y páginas legales | Las de siempre | No se tocan; mantienen el diseño actual |

Los pedidos de la tienda nueva se envían por email a info@masdemenos.com y **no tienen pago online**.

---

## 1. Antes de empezar

- **Copia de seguridad completa** de la web y la base de datos (desde el hosting o con UpdraftPlus). Es imprescindible, porque se desactiva WooCommerce.
- **Exporta los productos** de WooCommerce: **Productos › Todos los productos › Exportar**. Guarda el CSV por si algún día los recuperas.
- Usuario **Administrador**. Solo los administradores pueden pegar scripts en el widget HTML.
- Acceso al **Administrador de archivos** del hosting (cPanel, Plesk…) o por **FTP**. Las fuentes y los scripts no se pueden subir a la Biblioteca de medios, porque WordPress lo bloquea.
- Comprueba que tu licencia de la fuente **Plain** permite usarla en una web.

Tu WordPress ya tiene lo demás: el tema Hello Elementor y Elementor Pro.

---

## 2. Los archivos que te he preparado

En la carpeta `dist/wordpress/`:

| Archivo | Para qué |
|---|---|
| `masdemenos.zip` | Estilos, scripts, fuentes, imágenes y vídeos. Se sube al hosting (paso 3) |
| `elementor/inicio.html` | Código para el widget HTML de **Inicio** |
| `elementor/proyectos.html` | Código para **Proyectos** |
| `elementor/sobre-mi.html` | Código para **Sobre mí** |
| `elementor/tienda.html` | Código para **Tienda** |

Ya llevan hechos todos los cambios para WordPress:
- las rutas apuntan a `/wp-content/uploads/masdemenos/`;
- los enlaces van a `/proyectos/`, `/sobre-mi/` y `/tienda/`;
- el footer lleva enlaces a Aviso legal, Privacidad, Cookies y Condiciones, porque la plantilla Canvas oculta el pie del tema donde estaban.

Si cambias algo de la web, vuelve a generarlos con `tools/build-wordpress.sh`.

---

## 3. Subir los archivos al hosting

1. En el Administrador de archivos, entra en `public_html/wp-content/uploads/`.
2. Sube `masdemenos.zip` ahí y **extráelo**. Se crea la carpeta `masdemenos` con `css`, `js` y `assets` dentro. Después borra el .zip del servidor.
3. Comprueba que funciona: abre http://masdemenos.com/wp-content/uploads/masdemenos/css/style.css. Debe verse texto de CSS, no un error 404.

---

## 4. Montar «Sobre mí» y probar las demás páginas en privado

Así revisas todo antes de que lo vean tus visitantes.

1. **Páginas › Añadir nueva** y crea estas 4 páginas:

   | Título | Slug | Código a pegar |
   |---|---|---|
   | Sobre mí | `sobre-mi` | `elementor/sobre-mi.html` |
   | Prueba inicio | `prueba-inicio` | `elementor/inicio.html` |
   | Prueba proyectos | `prueba-proyectos` | `elementor/proyectos.html` |
   | Prueba tienda | `prueba-tienda` | `elementor/tienda.html` |

2. En cada una:
   1. En la columna derecha, **Plantilla: Elementor Canvas**. Es la plantilla sin la cabecera ni el pie del tema; la web ya trae su menú y su footer.
   2. **Editar con Elementor**: arrastra un widget **HTML**. Abre el archivo de la tabla con un editor de texto, selecciona todo (Ctrl + A), cópialo y pégalo en el widget.
   3. En el contenedor que tiene el widget, pon **relleno y margen a 0** y el ancho en **completo**.
   4. Publica como **Privada**: en **Visibilidad**, elige «Privada».
3. Revisa cada página con **Ver página**, en una pestaña nueva.

**Ojo:**
- Dentro del editor de Elementor la web se ve rara o en negro, porque las animaciones no funcionan en la vista previa del editor. Revisa siempre con «Ver página».
- En las páginas de prueba, el menú lleva a las páginas actuales. Es normal hasta el paso 6.
- En «Prueba inicio» la intro solo sale la primera vez por sesión. Para volver a verla, abre una ventana privada.

---

## 5. Retirar WooCommerce

1. **WooCommerce › Ajustes › Productos › Página de la tienda**: déjalo **vacío** y guarda. Si no lo haces, WooCommerce sigue mostrando sus productos en `/tienda/` en lugar de la página nueva.
2. **Plugins › WooCommerce › Desactivar**. Los productos y pedidos **no se borran**, solo dejan de verse. Puedes reactivarlo cuando quieras.
   - Si tienes plugins que dependen de WooCommerce, como **JetWooBuilder / Jet Woo Product Gallery**, desactívalos también.
   - El icono del carrito de la cabecera del tema desaparecerá de las páginas que lo usan (Estudio, Contacto…).
3. Pasa a **borrador** las páginas **Carrito**, **Finalizar compra** y **Mi cuenta**.
4. **Redirecciones**, para no perder visitas de Google. Con el plugin **Redirection** o desde Rank Math o Yoast Premium, si los usas:
   - `/producto/*` → `/tienda/`
   - `/carrito/`, `/finalizar-compra/` y `/mi-cuenta/` → `/tienda/`
5. Revisa el texto de **Términos y condiciones**: si habla de pago online o del carrito, adáptalo a pedidos por email con pago acordado.

---

## 6. Pasar a definitivo

Haz estos pasos para **Inicio**, **Proyectos** y **Tienda**, que son las páginas que ya existen:

1. **Páginas**, y abre la página con **Editar con Elementor**.
2. **Guarda una copia del diseño actual**: botón derecho sobre el contenido › «Guardar como plantilla», o desde la flecha junto a «Actualizar» › «Guardar como plantilla». Así puedes volver atrás en un minuto.
3. Borra todo el contenido de la página.
4. En **Ajustes de la página** (el engranaje), pon **Diseño de página: Elementor Canvas**.
5. Añade un widget **HTML** y pega el código: `inicio.html`, `proyectos.html` o `tienda.html`.
6. Igual que en el paso 4: relleno y margen a 0, ancho completo.
7. **Actualizar**.

Después:
- Cambia **Sobre mí** de Privada a **Pública**.
- **Borra** las tres páginas de prueba.
- En **Apariencia › Menús**, o en la cabecera de **Elementor › Plantillas › Theme Builder**, añade **Sobre mí** al menú del tema. Es el menú que se ve en Estudio, Contacto y el resto de páginas antiguas.
- **Subpáginas de proyectos:** las páginas antiguas de cada proyecto (`/proyectos/agromet/`, etc.) siguen existiendo con el diseño anterior. La web nueva abre cada proyecto en `/proyectos/#agromet`. Puedes dejarlas o redirigirlas a `/proyectos/` con el plugin Redirection.

---

## 7. Título y descripción para Google

Con Yoast o Rank Math, en cada página:

| Página | Título | Descripción |
|---|---|---|
| Inicio | MASDEMENOS Design · Dirección de arte e identidad visual | Dirección de arte, identidad visual y estrategia de marca desde Tenerife, Islas Canarias. Estudio MASDEMENOS Design, de Ayoze Felipe. |
| Proyectos | Proyectos · MASDEMENOS Design | Proyectos de MASDEMENOS Design: identidad visual, campañas, diseño editorial y exploración visual desde Tenerife, Islas Canarias. |
| Sobre mí | Sobre mí · MASDEMENOS Design | Ayoze Felipe, director de arte y diseñador gráfico con cerca de 20 años de experiencia en identidad visual, branding y dirección de arte. Tenerife, Islas Canarias. |
| Tienda | Tienda · MASDEMENOS Design | Tienda de MASDEMENOS Design: sudadera con tu nombre bordado con tu letra, camisetas, totebags y agendas con ilustraciones originales. Desde Tenerife. |

Las fichas de proyectos y productos se crean con JavaScript, así que Google lee menos texto que en una página hecha con widgets. Los textos principales sí están en el HTML y se indexan.

---

## 8. Caché y plugins de optimización

Si usas WP Rocket, LiteSpeed Cache, Autoptimize, SiteGround Optimizer o Cloudflare:

- **Excluye** de «Combinar JS», «Diferir JS» y «Retrasar la ejecución de JavaScript» la carpeta `/wp-content/uploads/masdemenos/` y los dominios `cdn.jsdelivr.net` y `unpkg.com`.
- Desactiva **Rocket Loader** de Cloudflare.
- Cuando todo funcione, **vacía la caché**.

Estos plugins cambian el orden en que se cargan los scripts, y la web necesita que GSAP se cargue antes que sus propios archivos.

---

## 9. Comprobaciones finales

Revisa en ordenador y en móvil, con la sesión de WordPress cerrada o en una ventana privada:

- [ ] La intro roja y azul aparece la primera vez que entras en masdemenos.com.
- [ ] El scroll es suave y la portada pasa del astronauta al fondo claro.
- [ ] El menú lleva a las 4 páginas con la transición de fundido.
- [ ] En Proyectos se abre la ficha al hacer clic, y masdemenos.com/proyectos/#agromet abre esa ficha directamente.
- [ ] El footer con el vídeo y «Ayoze Felipe» aparece al final de cada página, con los enlaces legales.
- [ ] En la Tienda se puede añadir a la cesta, la cesta se mantiene al recargar y «Enviar pedido por email» abre el correo.
- [ ] Las fuentes son Plain.
- [ ] Un enlace antiguo de producto, como masdemenos.com/producto/camiseta-roja/, lleva a la tienda nueva.

---

## 10. Problemas frecuentes

| Qué ves | Causa probable | Solución |
|---|---|---|
| La página se queda **en negro** | No carga `site.js` y la cortina de transición no se quita | Revisa que la carpeta del paso 3 está bien y vacía la caché (paso 8) |
| Se ve **sin estilos** (texto plano) | No se encuentra el CSS | Abre la dirección del paso 3.3 |
| En `/tienda/` salen los productos antiguos | WooCommerce sigue usando esa página | Paso 5.1 |
| Sale la cabecera del tema por encima de la web | La página no tiene la plantilla Canvas, o una plantilla de Theme Builder la fuerza | Paso 6.4; en Theme Builder, que la plantilla «Página individual» no se aplique a estas 4 páginas |
| Fuentes de sistema en lugar de Plain | Falta `assets/fonts` o el hosting bloquea `.woff2` | Comprueba la carpeta; si no basta, pide al hosting que permita `.woff2` |
| Una franja arriba que tapa el menú | La barra de administración de WordPress | Solo la ves tú con la sesión iniciada |
| Hay animaciones que no arrancan | Un plugin de optimización retrasa los scripts | Paso 8 |

**Para volver atrás:** reactiva WooCommerce, vuelve a elegir «Tienda» en el paso 5.1 y, en cada página, inserta la plantilla que guardaste en el paso 6.2.

---

## 11. Cómo editar la web después

| Quiero cambiar… | Dónde |
|---|---|
| Un texto de una página | Elementor › widget HTML de esa página › busca el texto y cámbialo |
| Proyectos (textos, imágenes, orden) | `wp-content/uploads/masdemenos/js/projects.js`, desde el Administrador de archivos |
| Proyectos destacados del inicio | Lista `FEAT` en `js/home.js` |
| Productos, precios y tallas | `PRODUCTS` y `ART` en `js/tienda.js` |
| Una imagen | Sube la nueva con el **mismo nombre** a `assets/img` (grande) y `assets/thumb` (pequeña), en formato WebP |

Después de cada cambio, vacía la caché del plugin y del navegador (Ctrl + F5).

Si los cambios los hago yo en el repositorio, vuelvo a generar los archivos con `tools/build-wordpress.sh`. Tú solo tienes que volver a subir lo que haya cambiado.
