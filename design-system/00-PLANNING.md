# MASDEMENOS Design · Sistema de diseño — Planning

Versión 0.3 · 16/12/2026 · Estado: Fase 1 en curso (Figma + guía web)

**Material de partida** (carpeta de Drive `ID-MASDEMENOS-2026`):
- `ID-MASDEMENOS-2026.pdf`: manual de marca, 75 láminas de 1920 × 1080.
- `ID-MASDEMENOS-2026-OK.ai`: el archivo maestro, en RGB (Adobe RGB 1998), y su informe de paquete.
- `Links/`: 13 imágenes conceptuales (Midjourney/Gemini, unos 2900 × 1650 px).
- `Fonts/`: Plain (10 pesos), Montserrat Variable y 6 fuentes heredadas.
- Además: la web en código (rama `claude/wonderful-lovelace-ibfcgx`), que ya aplica parte de la identidad.

---

## 1. Qué contiene el manual (índice)

| Láminas | Bloque | Uso en el sistema |
|---|---|---|
| 01–11 | Propósito, visión, misión, valores, personalidad, posicionamiento, propuesta de valor | Voz y tono, y los criterios para revisar las piezas |
| 08 | Servicios: **EVOLUTION™** (Evolution Audit™, Visual Intelligence™, Identity Systems™, Activation Toolkit™, Brand Guardian™) | Contenido de serie y producto estrella |
| 09 | Estrategia de comunicación: concepto **"EVOLUTION"** y 5 pilares narrativos | Base de los pilares de contenido (sección 5) |
| 10 | Canales: Web ("manual de marca vivo"), LinkedIn, Instagram, newsletter "Notas de Evolución" | Prioridad de las plantillas |
| 11 | Manifiesto | Textos clave y claims |
| 12 | Dirección de arte: color y tipografía | Tokens |
| 14 | Diseño de la marca: retícula, isotipo, versiones | Logo |
| 15 | Lenguaje fotográfico | Guía de imagen |
| 16 | Lenguaje gráfico: MSDMNS_, ±, módulos, numeración, aplicaciones web | Elementos y patrones |

## 2. Fundamentos de marca (según el manual)

### Color
| Nombre | HEX pantalla (sRGB) | HEX del manual (Adobe RGB) | Concepto | Atributos |
|---|---|---|---|---|
| **Black MDM** | `#1B1F1E` | `#222423` | — | Sofisticación, elegancia, armonía |
| **Electric Blue** | `#0033A0` | `#00369C` | Océano (Pantone 286 C) | Seguridad, cercanía, empatía |
| **Red Lava** | `#EA002A` | `#C8002D` | Lava | Vida, pasión, energía |
| Blanco / Niebla | `#FFFFFF` / `#EEEFF3` | — | Fondo | Aire, claridad |

- **Los HEX del manual están en Adobe RGB (1998)**, el perfil del `.ai`. Convertidos a sRGB dan exactamente los valores que se ven en el PDF (comprobado al píxel). En web y redes se usan los valores sRGB; los del manual dan colores apagados.
- Cada color tiene 4 tintas (80, 60, 40, 20), medidas del PDF y recogidas en `tokens/tokens.json`.
- El `.ai` usa tintas Pantone: 185 C, 286 C, Black C, Neutral Black C, Cool Gray 4 C y otras. Hay que asignar cada Pantone a su color, para impresión y merchandising.
- **Narrativa cromática:** azul y rojo representan el océano y la lava, es decir, Canarias. Los dos juntos son la marca "en evolución".

### Tipografía
| Familia | Rol según el manual | Pesos |
|---|---|---|
| **Plain** (Optimo) | Títulos y capitulares | UltraThin, Thin, Light, Regular, Italic, Medium, Bold, Bold Italic, ExtraBold, Black |
| **Montserrat** (OFL, gratuita) | Texto de párrafo y llamadas a la acción | De ExtraLight a ExtraBold (variable) |

**Fuentes heredadas, fuera del sistema:** Celias, Gotham Book, Helvetica Neue, Stage Grotesk y *Apparel Display*.
Apparel Display es una versión **DEMO de Fontspring**, sin licencia comercial: no puede usarse en piezas publicadas.

### Logo
- **Isotipo "M"** modular: un cuadrado más dos paralelogramos, construido sobre una retícula de módulos cuadrados con diagonales.
- **Versiones:** isotipo solo; isotipo + "masdemenos design" en horizontal y en vertical; logotipo tipográfico solo; versión en línea (outline).
- **Variante orgánica:** "M" redondeada, en sólido y en línea (láminas 57, 63, 64 y 74), para motion y piezas expresivas.
- **Firma corta:** `MSDMNS_`, con MSD en peso fuerte, MNS en peso ligero y un guion bajo final. También existe apilada (`MSD / MNS`).

### Lenguaje gráfico
- **Claims:** *(dar forma a lo que importa)*, siempre entre paréntesis y en cursiva. *libera tus ideas.*, en minúscula y con punto.
- **Signos:** `+` y `−` en los laterales, y la etiqueta negra `+ MSDMNS −`.
- **Numeración:** `001/27` y `/003`. Palabras sin vocales: PRYCTS, SRVCS, ST>TS.
- **Módulos de retícula:** celdas con cuadrado, diagonal o cruz. Se combinan como patrón y como sistema de layout (lámina 60).
- **Trazos-gradiente azules** que atraviesan la tipografía (láminas 45, 61 y 66).
- **Nombre personal:** "Ayoze" en sans, *"Felipe"* en serif cursiva.

### Lenguaje fotográfico
- Tono bajo, fondos negros o azul noche, y una luz dura roja o azul como único acento (lava y océano).
- Escenas surrealistas: astronauta, jirafa en una oficina, cerebro mecánico, *space invader*, el Teide con lava.
- Objetos 3D: bloques con gradiente blanco/azul y la M hinchable azul.
- Siempre un solo sujeto, con mucho espacio negativo y zona libre para el texto.

## 3. Diferencias con la web actual (a corregir)

| Elemento | Manual | Web actual | Decisión propuesta |
|---|---|---|---|
| Negro | `#1B1F1E` (sRGB) | `#0b0b0b` | Pasar a `#1B1F1E` |
| Rojo | `#EA002A` (sRGB) | `#ea002a` y además `#e02029`, `#ff1428` | Dejar solo `#EA002A` |
| Azul | `#0033A0` (sRGB) | `#0033a0` | Ya es correcto |
| Texto corrido | Montserrat | Plain | Montserrat para párrafos y CTA |
| Apellido | Serif cursiva | Newsreader (OFL) | Confirmar si Newsreader es la definitiva |
| Pie de lámina | "MASDEMENOS \| 2025" | — | Pasar a 2026 |

---

## 4. Arquitectura del sistema

```
1. FUNDAMENTOS (tokens)    color + tintas · tipografía · retícula modular · espaciado · motion
        ↓
2. ELEMENTOS              isotipo, firma MSDMNS_, claims, ±, numeración, módulos, trazo-gradiente, marco foto
        ↓
3. PATRONES / LAYOUTS     portada, cita, dato, lista, antes/después, caso, cierre con CTA
        ↓
4. PLANTILLAS POR CANAL   Instagram · TikTok · LinkedIn · Newsletter · Web · Presentaciones
```

**Fuente única de verdad:** un `tokens.json` (formato W3C Design Tokens).
De él salen las variables CSS de la web, las variables de Figma y el kit de marca de Canva, si se usa.

## 5. Escalado a redes

### Pilares narrativos del manual → formatos
| Pilar (lámina 09) | Instagram | TikTok | LinkedIn |
|---|---|---|---|
| **Criterio**: el porqué de cada decisión | Carrusel tipográfico | Vídeo a cámara con subtítulos | Microanálisis de una identidad |
| **Proceso**: cómo se construye | Reel del proceso | Grabación de pantalla acelerada | Proceso Evolution: 1 caso al mes |
| **Modularidad**: sistemas, no piezas | Motion del isotipo y de los módulos | Loop modular | Carrusel PDF de un sistema |
| **Transformación**: antes y después | Carrusel o reel de antes/después | Transición antes/después | Post con imagen comparativa |
| **Visión personal** | Frases breves sobre evolución | Opinión en 30 s | Reflexión en texto + imagen-cita |

### Formatos maestros
| Canal | Formato | px | Nota |
|---|---|---|---|
| Instagram feed / carrusel | 4:5 | 1080 × 1350 | La rejilla del perfil recorta a 3:4: mantener una zona segura central |
| Instagram Stories / Reels | 9:16 | 1080 × 1920 | Dejar libres las franjas superior e inferior de la interfaz |
| TikTok | 9:16 | 1080 × 1920 | Dejar libres el lateral derecho (botones) y la franja inferior (texto) |
| LinkedIn post / carrusel PDF | 4:5 | 1080 × 1350 | Mismo maestro que Instagram |
| LinkedIn banner | 4:1 | 1584 × 396 | |
| Newsletter cabecera | — | 1200 de ancho | |
| Presentación / vídeo | 16:9 | 1920 × 1080 | Es el formato del propio manual |

Las zonas seguras exactas se comprobarán con las especificaciones vigentes de cada plataforma al construir las plantillas.

### Regla de escalado
1. Se diseña **una pieza maestra en 4:5** sobre la retícula modular.
2. Se adapta a 9:16 añadiendo módulos arriba y abajo, nunca estirando. Para 16:9, se añaden módulos a los lados.
3. Hay anclas fijas en todos los formatos: numeración `00N/NN` arriba a la derecha, firma `MSDMNS_` o el isotipo abajo, y `+ −` en los laterales.
4. Cada formato usa un solo color de fondo (negro, azul, rojo o blanco) y un solo acento.

## 6. Fases y entregables

| Fase | Contenido | Entregable |
|---|---|---|
| **0 · Auditoría** ✔ | Material revisado; diferencias con la web (sección 3) | Decisiones de la sección 8 |
| **1 · Fundamentos** ◐ color, tipografía, superficies, logo hechos | Tintas exactas, Pantone/CMYK, contraste WCAG AA, escala tipográfica Plain + Montserrat, retícula modular, área de seguridad y tamaños mínimos del logo, usos incorrectos, guía de foto, curvas y duraciones de motion | `01-fundamentos/` |
| **2 · Tokens** ✔ | `tokens.json` → CSS (y Figma) | `tokens/` |
| **3 · Elementos y patrones** ◐ elementos hechos, faltan patrones | Isotipo y firma, claims, ±, numeración, módulos, trazo-gradiente, portada, cita, dato, lista, antes/después, CTA, subtítulos | Biblioteca de componentes |
| **4 · Plantillas** | Instagram, LinkedIn, TikTok, newsletter | `plantillas/` |
| **5 · Guía viva** ◐ base hecha | La web como "manual de marca vivo", como pide la lámina 10 | `guia/` |
| **6 · Gobernanza** | Versiones del sistema y revisión trimestral (Brand Guardian™ aplicado a la propia marca) | Registro de cambios |

## 7. Estructura de carpetas

```
design-system/
  00-PLANNING.md
  tokens/tokens.json   fuente única de verdad
  tokens/build.py      genera tokens/tokens.css
  assets/logo/         isotipo y logotipo en SVG
  assets/fonts/        Plain (Light, Regular, Medium, Bold) en WOFF2
  guia/index.html      guía web (manual vivo)
  plantillas/          (Fase 4)
```

## 8. Estado y decisiones

**Decidido:** Figma para la librería y las plantillas, más una guía web como manual vivo.

**Figma** · archivo "MASDEMENOS · Design System" (https://www.figma.com/design/E9c4tuSHWnAoLnUtelGhBu)
- **Variables:** Primitivos (17 colores), Superficie (20: fondo, texto, secundario y acento para negro, azul, rojo, blanco y niebla), Layout (9) y Tipografía (`font/display`, `font/text`).
- **Estilos de texto:** 13, de Display/XL a CTA.
- **Componentes:** Logo (isotipo u horizontal × 4 colores), Firma MSDMNS_, Signo ±, Claim, Numeración, Etiqueta ± y Módulo de retícula.
- **Láminas:** Portada, Color, Superficies, Tipografía y Logo.
- **Límites del plan Starter:** 3 páginas y 1 modo por colección. Por eso las superficies son grupos de variables y no modos. Con Professional se pueden pasar a modos.
- **Plain no existe en el Figma de la nube.** Los títulos usan la variable `font/display`, que ahora vale "Inter". En tu Figma de escritorio, con Plain instalada, cambia ese valor a "Plain" y se actualizan todos los estilos.

**Pendiente de tu respuesta**
1. **Colores de la web:** ¿aplico ya el negro `#1B1F1E` y quito los rojos sobrantes?
2. **Serif del apellido:** ¿Newsreader es la definitiva, o hay otra en el `.ai`?
3. **Licencia de Plain:** ¿cubre web, redes y vídeo? Montserrat no da problema, porque es OFL.
4. **Primer canal** para las plantillas: Instagram, LinkedIn o TikTok.
5. **Logos que faltan en vectorial:** la versión vertical, la outline y la M redondeada solo están en el `.ai`. Hay que exportarlas a SVG.
