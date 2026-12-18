# Senderos de Canarias

Mapa 3D y fichas de las 562 rutas de senderismo de las ocho islas recogidas en OpenStreetMap, sobre todo las redes oficiales GR, PR y SL. Es HTML, CSS y JavaScript sin framework ni build, en español e inglés.

- **Mapa:** relieve 3D con cinco capas a elegir en el botón «Capas», como el panel de openstreetmap.org: Satélite (ortofoto del IGN), OpenTopoMap, Estándar, CyclOSM y Humanitario. Cada tarjeta muestra una vista previa de su mapa. Con Satélite, a escala de archipiélago se ve un relieve en color que incluye el fondo marino.
- **Buscador:** por isla, dificultad, distancia, desnivel, tipo (circular o lineal) y red (GR, PR, SL).
- **Ficha de cada sendero:** un panel de ventanas sobre el mapa a pantalla completa. Cada ventana se minimiza a su barra de título y se vuelve a abrir por separado. El selector «Paneles | Compacta» cambia a una vista compacta: las ventanas pasan a una barra de pestañas en la parte inferior que se despliegan hacia arriba de una en una, y el mapa queda libre. La web recuerda la vista elegida. En pantallas de menos de 1100 px las ventanas se apilan bajo el mapa; ahí la vista compacta deja el mapa arriba y debajo el título y una fila de pestañas que se desliza de lado, y cada pestaña se abre como una hoja sobre el mapa.
  - Distancia, subida y bajada, altitudes y tiempo según el método MIDE.
  - Tiempo actual en el inicio del sendero, situado entre la mínima y la máxima del día, con viento y hora del atardecer.
  - Perfil interactivo enlazado al mapa; también se recorre con el teclado.
  - Vuelo en 3D sobre el trazado.
  - Sectores con fotos de Wikimedia Commons tomadas cerca de cada uno.
  - Previsión de 3 días y clima medio mensual (2015–2024).
  - Descarga GPX y enlace para compartir.

## Abrirla

Haz doble clic en `index.html`. Necesita conexión a internet: el mapa, el relieve, el tiempo y las fotos se cargan de sus servicios.

Para servirla en local:

```bash
npm start
```

y abre http://localhost:8080

## En el móvil

La web se instala como app desde el navegador, con su icono en la pantalla de inicio. Necesita estar publicada en una dirección https, por ejemplo con GitHub Pages:

1. En GitHub, abre el repositorio y ve a **Settings → Pages**.
2. En **Build and deployment**, elige **Deploy from a branch**, la rama `claude/fervent-noether-fsklav` y la carpeta `/ (root)`, y pulsa **Save**.
3. Al cabo de uno o dos minutos la web queda en `https://ayofg06-coder.github.io/masdemenos/canarias/`.

Para instalarla:

- **iPhone (Safari):** botón Compartir → **Añadir a pantalla de inicio**.
- **Android (Chrome):** menú ⋮ → **Instalar app** o **Añadir a pantalla de inicio**.

## Regenerar los datos

`data/trails.js` sale de OpenStreetMap y del relieve de AWS Terrain Tiles. Para actualizarlo con los cambios de OSM:

```bash
npm run build:data
```

Las descargas se guardan en `.cache/`. Borra esa carpeta para volver a bajar los senderos.

## Comprobar

```bash
npm install
npx playwright install chromium
npm test
```

- **Pruebas unitarias del procesado:** cosido de tramos, remuestreo, simplificación, decodificación del relieve, desnivel, MIDE y codificación.
- **Comprobación en un navegador real:** usa Open-Meteo y Commons simulados y cubre:
  - Lista, filtros y búsqueda.
  - Que los 562 trazados cuadren con sus distancias.
  - La ficha, el perfil con teclado y la cámara 3D.
  - El panel de ventanas a 1440×900 y 1280×760, sin solapes; minimizar y abrir cada ventana; las pestañas del clima.
  - La vista compacta: la barra inferior sin solapes, un menú abierto cada vez y la vuelta a los paneles.
  - La descarga GPX, el cambio de idioma, los errores de red y el móvil.

## Cómo se calculan los datos

- **Distancia y desnivel:** sobre el trazado de OpenStreetMap muestreado cada 20 m, con un modelo de elevación de unos 30 m y un umbral de 4 m contra el ruido. Pueden diferir de las cifras oficiales, a menudo en un ±20 % para el desnivel. Si OSM tiene la distancia oficial, la ficha la muestra aparte.
- **Tiempo:** método MIDE (4 km/h en llano, 400 m/h subiendo, 600 m/h bajando), sin paradas.
- **Dificultad:** estimada a partir del esfuerzo MIDE. Sube un nivel si la pendiente media pasa de 150 m/km.
- **Clima:** medias de 2015 a 2024 del reanálisis ERA5 en el punto medio y a la altitud media del sendero. La previsión es la del inicio del sendero.
- **Fotos:** búsqueda geográfica en Wikimedia Commons alrededor del centro de cada sector. Hay zonas sin fotos.

## Fuentes y licencias

- **Senderos:** © colaboradores de OpenStreetMap, [ODbL](https://www.openstreetmap.org/copyright). `data/trails.js` es una base de datos derivada y se comparte con la misma licencia.
- **Ortofoto PNOA:** © [Instituto Geográfico Nacional](https://www.ign.es), CC BY 4.0.
- **Capas Estándar, CyclOSM y Humanitario:** teselas de [OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/) y de [OpenStreetMap France](https://openstreetmap.fr) (estilos [CyclOSM](https://www.cyclosm.org) y [HOT](https://www.hotosm.org)).
- **Capa OpenTopoMap:** © [OpenTopoMap](https://opentopomap.org) (CC BY-SA), con datos de OpenStreetMap y relieve SRTM.
- **Uso de las teselas:** las de OpenStreetMap, OpenStreetMap France y OpenTopoMap son gratuitas y sin clave, pero solo para un uso ligero: con mucho tráfico hay que pasar a un servicio de teselas propio o de pago.
- **Relieve:** [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) en AWS Open Data.
- **Tiempo y clima:** [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
- **Fotos:** cada una con su autor y licencia de [Wikimedia Commons](https://commons.wikimedia.org).
- **Tipografía:** Plain, © Optimo. Necesita una licencia web de Optimo para publicarse.
- **Mapa:** [MapLibre GL JS](https://maplibre.org) 5.24.2 desde unpkg, con hash de integridad.
