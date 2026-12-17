# masdemenos

## Guía de senderos de Tenerife

`senderos-tenerife.html` es una página única (HTML, CSS y JavaScript, sin framework ni build) con dos rutas: Chamorga – Roque Bermejo y Siete Cañadas.

### Abrirla

Haz doble clic en `senderos-tenerife.html`. Se abre en cualquier navegador actual y necesita conexión a internet para las fuentes, las fotos y la previsión del tiempo.

Si prefieres servirla en local:

```bash
npm start
```

y abre http://localhost:8080/senderos-tenerife.html

### Comprobar el layout

```bash
npm install
npx playwright install chromium
npm test
```

Comprueba las posiciones de cada tarjeta a 1440×900 y a 2×, el cambio de ruta, la previsión (con una respuesta simulada) y el apilado en móvil.

### Datos y créditos

- Chamorga – Roque Bermejo: [rutasdetenerife.com](https://rutasdetenerife.com/senderos/circular-charmorga-tafada-faro-anaga-roque-bermejo); altitudes y desniveles del track GPX.
- Siete Cañadas: [webtenerife.com](https://www.webtenerife.com/que-hacer/naturaleza/senderismo/senderos/siete-canadas/); perfil de altitud del GPX con elevaciones de Open-Meteo.
- Fotos: webtenerife.com (Turismo de Tenerife), enlazadas directamente. Pide permiso antes de publicar la página.
- Tiempo: previsión en directo de [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).

## Senderos de Canarias

La web completa con los 562 senderos de las ocho islas, mapa 3D y fichas detalladas está en [`canarias/`](canarias/README.md).
