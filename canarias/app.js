'use strict';
(() => {
  const D = window.TRAILS;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: no cache */ } } };

  function el(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null) k === 'text' ? e.textContent = v : k === 'class' ? e.className = v : e.setAttribute(k, v);
    e.append(...kids.filter(k => k != null));
    return e;
  }
  function svg(tag, attrs = {}, ...kids) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) k === 'text' ? e.textContent = v : e.setAttribute(k, v);
    e.append(...kids);
    return e;
  }
  const icon = id => svg('svg', { 'aria-hidden': 'true' }, svg('use', { href: '#' + id }));
  const blaze = net => el('i', { class: 'blaze ' + (net || '').toLowerCase(), 'aria-hidden': 'true' });

  /* ---------- Language ---------- */
  const MONTHS = l => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(l, { month: 'short' }).format(new Date(2024, i, 15)).replace('.', ''));
  const I18N = {
    es: {
      mapLabel: 'Mapa 3D de los senderos', layers: 'Capas', mapLayers: 'Capas del mapa', satellite: 'Satélite', standard: 'Estándar', humanitarian: 'Humanitario', legend: 'Leyenda',
      netGR: 'Gran recorrido', netPR: 'Pequeño recorrido', netSL: 'Sendero local', netOther: 'Otros',
      exploreTitle: 'Buscar senderos', searchPh: 'Nombre, pueblo o código (PR-TF 6)', searchLabel: 'Buscar sendero', island: 'Isla', all: 'Todas',
      difficulty: 'Dificultad', distance: 'Distancia', ascent: 'Desnivel', shape: 'Tipo', network: 'Red', sortBy: 'Ordenar', any: 'Cualquiera',
      difs: ['Fácil', 'Moderada', 'Difícil', 'Muy difícil'],
      kmOpts: ['Menos de 5 km', '5 a 10 km', '10 a 20 km', 'Más de 20 km'],
      upOpts: ['Menos de 300 m', '300 a 700 m', '700 a 1200 m', 'Más de 1200 m'],
      loop: 'Circular', oneway: 'Lineal',
      sorts: { name: 'Nombre', km: 'Distancia', up: 'Desnivel', time: 'Tiempo' },
      count: n => n === 1 ? '1 sendero' : `${n} senderos`, showMore: 'Mostrar más',
      empty: 'Ningún sendero cumple estos filtros. Quita alguno o busca en todas las islas.',
      back: 'Todos los senderos', ascentDescent: 'Subida y bajada', time: 'Tiempo estimado', altitude: 'Altitud', max: 'máx.', min: 'mín.',
      fromTo: (a, b) => `De ${a} a ${b}`, flyover: 'Sobrevolar en 3D', stopFly: 'Detener vuelo', copyLink: 'Copiar enlace', copied: 'Enlace copiado', view: 'Vista de la ficha', viewPanels: 'Paneles', viewCompact: 'Compacta',
      profile: 'Perfil de elevación', slope: 'pendiente', profileHelp: 'Pasa el cursor o usa las flechas para recorrer el perfil.',
      sectors: 'Sectores y fotos', sectorsHint: 'El sendero dividido en tramos de longitud parecida, con fotos tomadas cerca de cada uno.',
      sector: n => `Sector ${n}`, photosLoading: 'Buscando fotos…', noPhotos: 'No hay fotos geolocalizadas en Wikimedia Commons cerca de este sector.',
      photosError: 'No se pudieron cargar las fotos. Comprueba la conexión y vuelve a abrir el sendero.', photo: 'Foto',
      stats: 'Datos del sendero', weather: 'Tiempo', crumb: 'Ruta de navegación', now: 'Ahora', windNow: 'Viento', sunset: 'Atardecer',
      forecast: 'Previsión', fcWhere: e => `Inicio del sendero · ${e} m`, today: 'Hoy', tomorrow: 'Mañana',
      rainProb: p => `lluvia ${p} %`, wind: w => `viento ${w} km/h`,
      climate: 'Clima medio por meses', clWhere: e => `Medias de 2015 a 2024 (reanálisis ERA5) a ${e} m, la altitud media del sendero. Fuente: Open-Meteo.`,
      tempRange: 'Temperatura media: mínima a máxima (°C)', rain: 'Precipitación media (mm al mes)',
      climateView: 'Vista del clima', tabTemp: 'Temperatura', tabRain: 'Lluvia', tabTable: 'Tabla',
      month: 'Mes', tMax: 'Máx. °C', tMin: 'Mín. °C', rainMm: 'Lluvia mm', loading: 'Cargando…',
      weatherError: 'No se pudo cargar. Comprueba la conexión y vuelve a abrir el sendero.',
      about: 'Sobre el sendero', noDesc: 'OpenStreetMap no tiene descripción de este sendero.',
      start: 'Inicio', end: 'Final', operator: 'Gestiona', web: 'Web', officialKm: 'Distancia oficial', osm: 'OpenStreetMap', osmLink: 'Ver o mejorar el trazado',
      method: 'Distancia y desnivel calculados sobre el trazado de OpenStreetMap con un modelo de elevación de unos 30 m: pueden diferir de las cifras oficiales. El tiempo sigue el método MIDE sin paradas y la dificultad es una estimación a partir de él.',
      credits: 'Senderos © <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a> (ODbL). Ortofoto PNOA © <a href="https://www.ign.es">IGN</a> (CC BY 4.0). Mapas Estándar, <a href="https://www.cyclosm.org">CyclOSM</a> y Humanitario (<a href="https://www.hotosm.org">HOT</a>): OpenStreetMap y <a href="https://openstreetmap.fr">OpenStreetMap France</a>. <a href="https://opentopomap.org">OpenTopoMap</a> (CC BY-SA) con relieve SRTM. Relieve: Mapzen Terrain Tiles en AWS Open Data. Tiempo y clima: <a href="https://open-meteo.com">Open-Meteo</a> (CC BY 4.0). Fotos: autores de <a href="https://commons.wikimedia.org">Wikimedia Commons</a>.',
      langBtn: ['EN', 'en', 'Switch to English'],
      sky: ['Despejado', 'Poco nuboso', 'Intervalos', 'Nublado', 'Niebla', 'Llovizna', 'Lluvia', 'Nieve', 'Chubascos', 'Chubascos de nieve', 'Tormenta'],
    },
    en: {
      mapLabel: '3D map of the trails', layers: 'Layers', mapLayers: 'Map layers', satellite: 'Satellite', standard: 'Standard', humanitarian: 'Humanitarian', legend: 'Legend',
      netGR: 'Long distance', netPR: 'Short distance', netSL: 'Local trail', netOther: 'Other',
      exploreTitle: 'Find trails', searchPh: 'Name, village or code (PR-TF 6)', searchLabel: 'Search trails', island: 'Island', all: 'All',
      difficulty: 'Difficulty', distance: 'Distance', ascent: 'Ascent', shape: 'Type', network: 'Network', sortBy: 'Sort', any: 'Any',
      difs: ['Easy', 'Moderate', 'Hard', 'Very hard'],
      kmOpts: ['Under 5 km', '5 to 10 km', '10 to 20 km', 'Over 20 km'],
      upOpts: ['Under 300 m', '300 to 700 m', '700 to 1200 m', 'Over 1200 m'],
      loop: 'Loop', oneway: 'One way',
      sorts: { name: 'Name', km: 'Distance', up: 'Ascent', time: 'Time' },
      count: n => n === 1 ? '1 trail' : `${n} trails`, showMore: 'Show more',
      empty: 'No trail matches these filters. Remove one or search all islands.',
      back: 'All trails', ascentDescent: 'Ascent and descent', time: 'Estimated time', altitude: 'Altitude', max: 'max', min: 'min',
      fromTo: (a, b) => `From ${a} to ${b}`, flyover: 'Fly over in 3D', stopFly: 'Stop flight', copyLink: 'Copy link', copied: 'Link copied', view: 'Trail page view', viewPanels: 'Panels', viewCompact: 'Compact',
      profile: 'Elevation profile', slope: 'slope', profileHelp: 'Hover or use the arrow keys to move along the profile.',
      sectors: 'Sections and photos', sectorsHint: 'The trail split into sections of similar length, with photos taken near each one.',
      sector: n => `Section ${n}`, photosLoading: 'Looking for photos…', noPhotos: 'No geotagged Wikimedia Commons photos near this section.',
      photosError: 'Photos could not be loaded. Check your connection and open the trail again.', photo: 'Photo',
      stats: 'Trail facts', weather: 'Weather', crumb: 'Breadcrumb', now: 'Now', windNow: 'Wind', sunset: 'Sunset',
      forecast: 'Forecast', fcWhere: e => `Trailhead · ${e} m`, today: 'Today', tomorrow: 'Tomorrow',
      rainProb: p => `rain ${p} %`, wind: w => `wind ${w} km/h`,
      climate: 'Average climate by month', clWhere: e => `2015–2024 averages (ERA5 reanalysis) at ${e} m, the trail's mean altitude. Source: Open-Meteo.`,
      tempRange: 'Average temperature: low to high (°C)', rain: 'Average precipitation (mm per month)',
      climateView: 'Climate view', tabTemp: 'Temperature', tabRain: 'Rain', tabTable: 'Table',
      month: 'Month', tMax: 'High °C', tMin: 'Low °C', rainMm: 'Rain mm', loading: 'Loading…',
      weatherError: 'Could not load. Check your connection and open the trail again.',
      about: 'About this trail', noDesc: 'OpenStreetMap has no description for this trail.',
      start: 'Start', end: 'End', operator: 'Managed by', web: 'Website', officialKm: 'Official distance', osm: 'OpenStreetMap', osmLink: 'View or improve the route',
      method: 'Distance and ascent are computed on the OpenStreetMap route with a ~30 m elevation model and may differ from official figures. Time follows the MIDE method without stops; difficulty is estimated from it.',
      credits: 'Trails © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL). PNOA orthophoto © <a href="https://www.ign.es">IGN</a> (CC BY 4.0). Standard, <a href="https://www.cyclosm.org">CyclOSM</a> and Humanitarian (<a href="https://www.hotosm.org">HOT</a>) maps: OpenStreetMap and <a href="https://openstreetmap.fr">OpenStreetMap France</a>. <a href="https://opentopomap.org">OpenTopoMap</a> (CC BY-SA) with SRTM relief. Terrain: Mapzen Terrain Tiles on AWS Open Data. Weather and climate: <a href="https://open-meteo.com">Open-Meteo</a> (CC BY 4.0). Photos: <a href="https://commons.wikimedia.org">Wikimedia Commons</a> authors.',
      langBtn: ['ES', 'es', 'Cambiar a español'],
      sky: ['Clear', 'Mainly clear', 'Partly cloudy', 'Overcast', 'Fog', 'Drizzle', 'Rain', 'Snow', 'Showers', 'Snow showers', 'Thunderstorm'],
    },
  };
  const SKY_CODES = [0, 1, 2, 3, 48, 57, 67, 77, 82, 86, 99]; // WMO code upper bounds, same order as I18N.*.sky
  let lang = store.get('lang') === 'en' ? 'en' : 'es';
  const t = (k, ...a) => { const v = I18N[lang][k]; return typeof v === 'function' ? v(...a) : v; };
  const nf = (v, d = 0) => new Intl.NumberFormat(lang, { maximumFractionDigits: d, minimumFractionDigits: d }).format(v);
  const fmtTime = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const sky = code => t('sky')[SKY_CODES.findIndex(top => code <= top)] ?? '–';

  /* ---------- Data ---------- */
  const R = 6371008.8, RAD = Math.PI / 180;
  const dist = ([lo1, la1], [lo2, la2]) => 2 * R * Math.asin(Math.sqrt(Math.sin((la2 - la1) * RAD / 2) ** 2 + Math.cos(la1 * RAD) * Math.cos(la2 * RAD) * Math.sin((lo2 - lo1) * RAD / 2) ** 2));
  function decode(str, factors) { // same algorithm as scripts/lib.mjs
    const out = [], last = factors.map(() => 0);
    let i = 0, p = [];
    while (i < str.length) {
      let n = 0, shift = 0, b;
      do { b = str.charCodeAt(i++) - 63; n |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
      const d = p.length;
      last[d] += n & 1 ? ~(n >> 1) : n >> 1;
      p.push(last[d] / factors[d]);
      if (p.length === factors.length) { out.push(p); p = []; }
    }
    return out;
  }
  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ');
  const ISL = Object.fromEntries(D.islands.map(i => [i.code, i]));
  const ISL_ORDER = ['EH', 'LP', 'LG', 'TF', 'GC', 'FV', 'LZ', 'GR']; // west to east
  const byId = new Map();
  for (const tr of D.items) {
    tr.parts = tr.geom.map(g => decode(g, [1e5, 1e5, 1]));
    tr.prof = [];
    let d = 0;
    for (const part of tr.parts) part.forEach((p, i) => { if (i) d += dist(part[i - 1], p); tr.prof.push({ d, e: p[2], p }); });
    const k = d ? tr.km * 1000 / d : 1; // the build measured the dense line; the simplified one runs ~1 % short
    tr.prof.forEach(q => { q.d *= k; });
    tr.len = d * k;
    tr.rawLen = d;
    const ref = tr.ref || '';
    const rest = (ref && tr.name.startsWith(ref) ? tr.name.slice(ref.length).replace(/^[\s:,.–-]+/, '') : tr.name).replace(/^\((.*)\)$/, '$1'); // 'SL-1, Tasarte…' → 'Tasarte…', '(Ruta…)' → 'Ruta…'
    tr.title = rest || (tr.from && tr.to ? `${tr.from} – ${tr.to}` : tr.name);
    tr.search = norm([tr.name, tr.ref, tr.from, tr.to, ISL[tr.island].name].join(' '));
    byId.set(tr.id, tr);
  }
  function at(tr, d) { // point along the profile at distance d (metres)
    const P = tr.prof;
    let lo = 0, hi = P.length - 1;
    if (d <= 0) return P[0];
    if (d >= tr.len) return P[hi];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; P[m].d < d ? lo = m : hi = m; }
    const a = P[lo], b = P[hi], f = (d - a.d) / ((b.d - a.d) || 1);
    return { d, e: a.e + (b.e - a.e) * f, p: [a.p[0] + (b.p[0] - a.p[0]) * f, a.p[1] + (b.p[1] - a.p[1]) * f] };
  }
  const meanEle = tr => Math.round(tr.prof.slice(1).reduce((s, q, i) => s + (q.e + tr.prof[i].e) / 2 * (q.d - tr.prof[i].d), 0) / (tr.len || 1)) || Math.round(tr.prof[0].e);

  /* ---------- Map ---------- */
  const IGN = (svc, layer, fmt) => `https://www.ign.es/wmts/${svc}?request=GetTile&service=WMTS&VERSION=1.0.0&Layer=${layer}&Style=default&Format=${fmt}&TileMatrixSet=GoogleMapsCompatible&TileMatrix={z}&TileRow={y}&TileCol={x}`;
  // Terrarium tiles include the seabed (−4000 m here). The 3D terrain and hillshade read them through 'sealevel://', which
  // flattens the sea to 0 m: otherwise the sea is drawn sunk onto the seabed and camera moves start from a centre at −4800 m.
  maplibregl.addProtocol('sealevel', async (params, ctrl) => {
    const r = await fetch(params.url.replace('sealevel://', 'https://'), { signal: ctrl.signal });
    if (!r.ok) throw Error(`DEM tile HTTP ${r.status}`);
    const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    const img = g.getImageData(0, 0, c.width, c.height), px = img.data;
    for (let i = 0; i < px.length; i += 4) if (px[i] < 128) { px[i] = 128; px[i + 1] = 0; px[i + 2] = 0; } // R < 128 ⇔ below 0 m
    g.putImageData(img, 0, 0);
    return { data: await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer() };
  });
  // maxzoom 14: z15 adds nothing over the ~30 m source data, and pitched terrain from z15 tiles rendered blank in testing
  const TILES = 's3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
  const DEM = { type: 'raster-dem', tiles: ['https://' + TILES], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Relieve: <a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a>' };
  const LAND = { ...DEM, tiles: ['sealevel://' + TILES] };
  const IGN_ATTR = 'PNOA © <a href="https://www.ign.es">IGN</a> CC BY 4.0';
  const ABC = s => ['a', 'b', 'c'].map(h => `https://${s.replace('{s}', h)}/{z}/{x}/{y}.png`);
  // The free, keyless base maps of openstreetmap.org's layer panel (its other four need an API key of our own), plus OpenTopoMap for hikers
  // shortcut: the OSM, OSM France and OpenTopoMap tile servers allow light use only; move to a paid or self-hosted tile service if traffic grows
  const BASES = {
    ortho: { tiles: [IGN('pnoa-ma', 'OI.OrthoimageCoverage', 'image/jpeg')], tileSize: 256, minzoom: 9, maxzoom: 19, attribution: IGN_ATTR },
    otm: { tiles: ABC('{s}.tile.opentopomap.org'), tileSize: 256, maxzoom: 17, attribution: '<a href="https://opentopomap.org">OpenTopoMap</a> (CC BY-SA) · SRTM' },
    osm: { tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19 },
    cyclosm: { tiles: ABC('{s}.tile-cyclosm.openstreetmap.fr/cyclosm'), tileSize: 256, maxzoom: 20, attribution: '<a href="https://www.cyclosm.org">CyclOSM</a> · <a href="https://openstreetmap.fr">OSM France</a>' },
    hot: { tiles: ABC('tile-{s}.openstreetmap.fr/hot'), tileSize: 256, maxzoom: 20, attribution: '<a href="https://www.hotosm.org">HOT</a> · <a href="https://openstreetmap.fr">OSM France</a>' },
  };
  const TERRAIN = { source: 'dem', exaggeration: 1.35 };
  const ARCHIPELAGO = [[-18.2, 27.6], [-13.35, 29.45]];
  const empty = { type: 'FeatureCollection', features: [] };
  const NET_COLOR = ['match', ['get', 'net'], 'GR', '#D7261E', 'PR', '#E3A900', 'SL', '#2E9E44', '#FFFFFF'];
  const width = add => ['interpolate', ['linear'], ['zoom'], 8, ['+', ['match', ['get', 'net'], 'GR', 2, 'PR', 1.5, 1.1], add / 2], 13, ['+', ['match', ['get', 'net'], 'GR', 4.5, 'PR', 3.5, 2.6], add], 16, ['+', ['match', ['get', 'net'], 'GR', 7, 'PR', 6, 5], add]];
  // every animated camera move: freezeElevation makes MapLibre recompute the camera height when the move ends; without it
  // the height stays frozen at the start value (e.g. open sea) and, over a mountain, the camera ends up inside the terrain
  const move = o => ({ ...o, freezeElevation: true, duration: reduced ? 0 : o.duration });
  function frame(bounds, pitch, duration) { // fitBounds assumes sea level; raised terrain sits closer to the camera, so back off
    const cam = map.cameraForBounds(bounds, { padding: pad(), pitch, bearing: map.getBearing() });
    if (cam) map.easeTo(move({ ...cam, zoom: Math.min(15, cam.zoom - (pitch ? 0.6 : 0.1)), pitch, bearing: map.getBearing(), duration }));
  }
  const pad = () => innerWidth <= 760 ? { top: 60, bottom: 24, left: 24, right: 56 }
    : document.body.classList.contains('detail') && innerWidth > 1100 ? (document.body.classList.contains('compact')
      ? { top: 180, bottom: 90, left: Math.min(420, innerWidth * 0.3), right: 80 } // clear of the title and the bottom bar
      : { top: 170, bottom: 300, left: Math.min(400, innerWidth * 0.3), right: 380 }) // the free middle of the dashboard
    : { top: 60, bottom: 60, left: 60, right: 80 };
  const trailsGeo = { type: 'FeatureCollection', features: D.items.map(tr => ({ type: 'Feature', id: tr.id, properties: { id: tr.id, net: tr.net || '' }, geometry: { type: 'MultiLineString', coordinates: tr.parts.map(p => p.map(q => [q[0], q[1]])) } })) };

  const map = new maplibregl.Map({
    container: 'map',
    bounds: ARCHIPELAGO,
    fitBoundsOptions: { padding: pad() },
    maxPitch: 78,
    attributionControl: { compact: true, customAttribution: ['© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', 'Tiempo: <a href="https://open-meteo.com">Open-Meteo</a>'] },
    style: {
      version: 8,
      sources: {
        // ortho has minzoom 9: PNOA's lower zooms paint the sea near-black with hard edges; the relief shows there instead
        ...Object.fromEntries(Object.entries(BASES).map(([id, s]) => [id, { type: 'raster', ...s }])),
        labels: { type: 'raster', tiles: [IGN('ign-base', 'IGNBaseOrto', 'image/png')], tileSize: 256, maxzoom: 18 },
        dem: LAND, hs: LAND, relief: DEM,
        trails: { type: 'geojson', data: trailsGeo },
        sel: { type: 'geojson', data: empty },
        sector: { type: 'geojson', data: empty },
        ends: { type: 'geojson', data: empty },
        cursor: { type: 'geojson', data: empty },
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#0B1270' } },
        // colour relief from the DEM, which includes the seabed: the archipelago view below the orthophoto's zooms, the far distance
        { id: 'relief', type: 'color-relief', source: 'relief', paint: { 'color-relief-color': ['interpolate', ['linear'], ['elevation'],
          -4000, '#070B4A', -2500, '#0B1270', -1000, '#0A3C96', -200, '#0070C8', -20, '#18A8C8', 0, '#5FD3D6', 1, '#8F9468', 300, '#7E8A5A', 900, '#66764A', 1600, '#8C7B62', 2300, '#9A8670', 3000, '#BDB2A6', 3700, '#F4F4F4'] } },
        { id: 'ortho', type: 'raster', source: 'ortho', paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11.5, 1] } },
        ...['otm', 'osm', 'cyclosm', 'hot'].map(id => ({ id, type: 'raster', source: id, layout: { visibility: 'none' } })),
        { id: 'hillshade', type: 'hillshade', source: 'hs', layout: { visibility: 'none' }, paint: { 'hillshade-exaggeration': 0.3, 'hillshade-shadow-color': '#0B1270' } },
        { id: 'labels', type: 'raster', source: 'labels', minzoom: 9 },
        { id: 'trails-case', type: 'line', source: 'trails', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#0B1270', 'line-opacity': 0.6, 'line-width': width(2.2) } },
        { id: 'trails', type: 'line', source: 'trails', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': NET_COLOR, 'line-width': width(0) } },
        { id: 'trails-hover', type: 'line', source: 'trails', filter: ['==', ['get', 'id'], -1], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-width': width(3), 'line-opacity': 0.85 } },
        { id: 'trails-hit', type: 'line', source: 'trails', paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 16 } },
        { id: 'sel-case', type: 'line', source: 'sel', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-width': 9, 'line-blur': 1 } },
        { id: 'sel', type: 'line', source: 'sel', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#18C8D0', 'line-width': 4.5 } },
        { id: 'sector', type: 'line', source: 'sector', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#0B1270', 'line-width': 5 } },
        { id: 'ends', type: 'circle', source: 'ends', paint: { 'circle-radius': 6.5, 'circle-color': ['match', ['get', 'kind'], 'start', '#FFFFFF', '#0B1270'], 'circle-stroke-color': ['match', ['get', 'kind'], 'start', '#0B1270', '#FFFFFF'], 'circle-stroke-width': 2.5 } },
        { id: 'cursor', type: 'circle', source: 'cursor', paint: { 'circle-radius': 7, 'circle-color': '#0B1270', 'circle-stroke-color': '#FFFFFF', 'circle-stroke-width': 2.5 } },
      ],
      terrain: TERRAIN,
      sky: { 'sky-color': '#3D8FD6', 'horizon-color': '#CFE9F2', 'fog-color': '#DCEEF4', 'sky-horizon-blend': 0.7, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.25 },
    },
  });
  const control = node => { node.classList.add('maplibregl-ctrl'); return { onAdd: () => node, onRemove: () => node.remove() }; };
  map.addControl(control($('.map-tools')), 'top-right');
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(control($('.legend')), 'bottom-right');
  map.addControl(new maplibregl.ScaleControl(), 'bottom-left');
  let mapReady = false;
  const whenReady = fn => mapReady ? fn() : map.once('load', fn);
  const setData = (src, data) => whenReady(() => map.getSource(src).setData(data));
  const fc = features => ({ type: 'FeatureCollection', features });
  const line = coords => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } });

  const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'tip', offset: 10 });
  let hoverId = null;
  function setHover(id) {
    if (id === hoverId) return;
    hoverId = id;
    whenReady(() => map.setFilter('trails-hover', ['==', ['get', 'id'], id ?? -1]));
    $$('.trail.hl').forEach(b => b.classList.remove('hl'));
    if (id != null) document.querySelector(`.trail[data-id="${id}"]`)?.classList.add('hl');
  }
  map.on('load', () => {
    mapReady = true;
    if (!reduced && !location.hash.startsWith('#/t/')) map.easeTo(move({ pitch: 48, bearing: -8, duration: 2600 })); // the page's one entrance moment
  });
  map.on('mousemove', 'trails-hit', e => {
    const tr = byId.get(e.features[0].properties.id);
    if (!tr) return;
    map.getCanvas().style.cursor = 'pointer';
    setHover(tr.id);
    popup.setLngLat(e.lngLat).setDOMContent(el('div', {}, document.createTextNode(tr.title), el('small', { text: [tr.ref, `${nf(tr.km, 1)} km`, `+${nf(tr.up)} m`].filter(Boolean).join('   ') }))).addTo(map);
  });
  map.on('mouseleave', 'trails-hit', () => { map.getCanvas().style.cursor = ''; setHover(null); popup.remove(); });
  map.on('click', 'trails-hit', e => go(e.features[0].properties.id));

  const layersPanel = $('#layers');
  layersPanel.addEventListener('change', e => whenReady(() => {
    const base = e.target.value, sat = base === 'ortho';
    for (const id of Object.keys(BASES)) map.setLayoutProperty(id, 'visibility', id === base ? 'visible' : 'none');
    for (const [id, on] of [['labels', sat], ['hillshade', !sat]]) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  }));
  // A popover in the top layer: it opens under its button and closes on Escape or a click outside, like openstreetmap.org's panel
  layersPanel.addEventListener('beforetoggle', e => {
    if (e.newState !== 'open') return;
    const r = $('#layers-btn').getBoundingClientRect();
    Object.assign(layersPanel.style, { top: `${r.bottom + 8}px`, right: `${Math.max(8, innerWidth - r.right)}px` });
    // Each card previews its map with the tile under the view's centre; far out, where that is open sea, a spot with towns and relief
    const far = map.getZoom() < 10, c = far ? { lng: -16.53, lat: 28.39 } : map.getCenter();
    const z = far ? 12 : Math.min(16, Math.round(map.getZoom())), n = 2 ** z, la = c.lat * Math.PI / 180;
    const x = Math.floor((c.lng + 180) / 360 * n), y = Math.floor((1 - Math.asinh(Math.tan(la)) / Math.PI) / 2 * n);
    $$('#layers .layer').forEach(l => { l.querySelector('img').src = BASES[l.querySelector('input').value].tiles[0].replace('{z}', z).replace('{x}', x).replace('{y}', y); });
  });
  const terrainBtn = $('#terrain3d');
  function set3D(on) {
    terrainBtn.setAttribute('aria-pressed', String(on));
    map.setTerrain(on ? TERRAIN : null);
    map.easeTo(move({ pitch: on ? 55 : 0, duration: 900 }));
  }
  terrainBtn.addEventListener('click', () => set3D(terrainBtn.getAttribute('aria-pressed') !== 'true'));

  /* ---------- Explore: filters and list ---------- */
  const state = { island: '', q: '', dif: '', km: '', up: '', loop: '', net: '', sort: 'name', shown: 40 };
  const KM = [[0, 5], [5, 10], [10, 20], [20, Infinity]], UP = [[0, 300], [300, 700], [700, 1200], [1200, Infinity]];
  const SORTS = { name: (a, b) => a.title.localeCompare(b.title, 'es'), km: (a, b) => a.km - b.km, up: (a, b) => a.up - b.up, time: (a, b) => a.minutes - b.minutes };
  const inRange = (v, r) => v >= r[0] && v < r[1];
  function filtered() {
    const words = norm(state.q).split(' ').filter(Boolean);
    return D.items.filter(tr => (!state.island || tr.island === state.island)
      && (!state.dif || tr.difficulty === +state.dif)
      && (state.km === '' || inRange(tr.km, KM[state.km]))
      && (state.up === '' || inRange(tr.up, UP[state.up]))
      && (!state.loop || tr.loop === (state.loop === 'loop'))
      && (!state.net || (tr.net || 'other') === state.net)
      && words.every(w => tr.search.includes(w))).sort(SORTS[state.sort]);
  }
  function options(select, opts) {
    const v = select.value;
    select.replaceChildren(...opts.map(([value, label]) => el('option', { value, text: label })));
    select.value = opts.some(o => o[0] === v) ? v : opts[0][0];
  }
  function renderFilters() {
    const any = ['', t('any')];
    options($('#f-dif'), [any, ...t('difs').map((l, i) => [String(i + 1), l])]);
    options($('#f-km'), [any, ...t('kmOpts').map((l, i) => [String(i), l])]);
    options($('#f-up'), [any, ...t('upOpts').map((l, i) => [String(i), l])]);
    options($('#f-loop'), [any, ['loop', t('loop')], ['oneway', t('oneway')]]);
    options($('#f-net'), [any, ['GR', `GR ${t('netGR')}`], ['PR', `PR ${t('netPR')}`], ['SL', `SL ${t('netSL')}`], ['other', t('netOther')]]);
    options($('#sort'), Object.entries(t('sorts')));
    const counts = D.items.reduce((c, tr) => (c[tr.island] = (c[tr.island] || 0) + 1, c), {});
    $('#islands').replaceChildren(...[['', t('all'), D.items.length], ...ISL_ORDER.map(c => [c, ISL[c].name, counts[c] || 0])].map(([code, name, n]) =>
      el('button', { type: 'button', 'data-island': code, 'aria-pressed': String(state.island === code) }, name, el('span', { text: n }))));
  }
  $('#islands').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    state.island = b.dataset.island;
    $$('#islands button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderList();
    const bb = state.island ? ISL[state.island].bbox : ARCHIPELAGO.flat();
    map.fitBounds([[bb[0], bb[1]], [bb[2], bb[3]]], move({ padding: pad(), pitch: terrainBtn.getAttribute('aria-pressed') === 'true' ? 50 : 0, duration: 2200 }));
  });
  for (const [id, key] of [['#f-dif', 'dif'], ['#f-km', 'km'], ['#f-up', 'up'], ['#f-loop', 'loop'], ['#f-net', 'net'], ['#sort', 'sort']]) {
    $(id).addEventListener('change', e => { state[key] = e.target.value; state.shown = 40; renderList(); });
  }
  $('#q').addEventListener('input', e => { state.q = e.target.value; state.shown = 40; renderList(); });
  $('#more').addEventListener('click', () => { state.shown += 60; renderList(); });

  function spark(tr) {
    const W = 88, H = 34, P = tr.prof, step = Math.max(1, Math.floor(P.length / 60));
    const pts = P.filter((_, i) => i % step === 0 || i === P.length - 1);
    const lo = Math.min(...pts.map(p => p.e)), hi = Math.max(lo + 50, ...pts.map(p => p.e));
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${(p.d / (tr.len || 1) * W).toFixed(1)} ${(H - 2 - (p.e - lo) / (hi - lo) * (H - 4)).toFixed(1)}`).join('');
    return svg('svg', { class: 't-spark', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' },
      svg('path', { d: `${d}L${W} ${H}L0 ${H}Z`, fill: 'rgb(24 200 208 / .22)' }), svg('path', { d, fill: 'none', stroke: '#0E8E96', 'stroke-width': 1.5 }));
  }
  function card(tr) {
    const meta = el('span', { class: 't-meta' },
      el('span', {}, `${nf(tr.km, 1)} km`),
      el('span', {}, icon('i-up'), `${nf(tr.up)} m`),
      el('span', {}, icon('i-clock'), fmtTime(tr.minutes)),
      el('span', {}, t('difs')[tr.difficulty - 1]));
    const b = el('button', { type: 'button', class: 'trail', 'data-id': tr.id },
      el('span', { class: 't-ref' }, blaze(tr.net), tr.ref ? el('span', { text: tr.ref }) : null, el('span', { text: ISL[tr.island].name })),
      el('span', { class: 't-name', text: tr.title }), spark(tr), meta);
    return el('li', {}, b);
  }
  const list = $('#list');
  list.addEventListener('click', e => { const b = e.target.closest('.trail'); if (b) go(+b.dataset.id); });
  list.addEventListener('pointerover', e => { const b = e.target.closest('.trail'); setHover(b ? +b.dataset.id : null); });
  list.addEventListener('pointerleave', () => setHover(null));
  function renderList() {
    const items = filtered();
    $('#count').textContent = t('count', items.length);
    list.replaceChildren(...items.slice(0, state.shown).map(card));
    $('#more').hidden = items.length <= state.shown;
    $('#empty').hidden = items.length > 0;
    const all = items.length === D.items.length;
    const f = all ? null : ['in', ['get', 'id'], ['literal', items.map(tr => tr.id)]];
    whenReady(() => ['trails-case', 'trails', 'trails-hit'].forEach(id => map.setFilter(id, f)));
  }

  /* ---------- Detail ---------- */
  let current = null, abort = null, weather = {};
  const go = id => { location.hash = `#/t/${id}`; };
  function route() {
    const m = /^#\/t\/(\d+)$/.exec(location.hash);
    const tr = m && byId.get(+m[1]);
    tr ? openDetail(tr) : closeDetail();
  }
  function closeDetail() {
    if (!current) { $('#explore').hidden = false; return; }
    stopFly();
    abort?.abort();
    current = null;
    $('#detail').hidden = true;
    $('#explore').hidden = false;
    document.body.classList.remove('detail');
    map.resize();
    document.title = 'Senderos de Canarias';
    ['sel', 'sector', 'ends', 'cursor'].forEach(s => setData(s, empty));
    whenReady(() => map.setPaintProperty('trails', 'line-opacity', 1));
  }
  const fitTrail = (tr, duration) => frame([[tr.bbox[0], tr.bbox[1]], [tr.bbox[2], tr.bbox[3]]], terrainBtn.getAttribute('aria-pressed') === 'true' ? 52 : 0, duration);
  function openDetail(tr) {
    stopFly();
    abort?.abort();
    abort = new AbortController();
    current = tr;
    weather = {};
    $('#explore').hidden = true;
    $('#detail').hidden = false;
    document.body.classList.add('detail');
    map.resize(); // the map goes full width now; frame() below needs the new size
    scrollTo(0, 0);
    document.title = `${tr.title} | Senderos de Canarias`;
    renderDetail(tr);
    setData('sel', fc(tr.parts.map(p => line(p.map(q => [q[0], q[1]])))));
    const first = tr.prof[0].p, last = tr.prof.at(-1).p;
    setData('ends', fc([{ type: 'Feature', properties: { kind: 'end' }, geometry: { type: 'Point', coordinates: last } }, { type: 'Feature', properties: { kind: 'start' }, geometry: { type: 'Point', coordinates: first } }]));
    setData('sector', empty);
    whenReady(() => map.setPaintProperty('trails', 'line-opacity', 0.45));
    whenReady(() => fitTrail(tr, 2000));
    loadWeather(tr, abort.signal);
    loadPhotos(tr, abort.signal);
    $('#d-name').focus({ preventScroll: true });
  }

  function renderDetail(tr) {
    $('#d-blaze').className = 'blaze ' + (tr.net || '').toLowerCase();
    $('#d-ref').textContent = tr.ref || t('netOther');
    $('#d-island').textContent = ISL[tr.island].name;
    $('#d-name').textContent = tr.title;
    $('#d-name').classList.toggle('long', tr.title.length > 34);
    $('#d-name').tabIndex = -1;
    $('#d-route').textContent = tr.from && tr.to ? t('fromTo', tr.from, tr.to) : '';
    const small = s => el('small', { text: s });
    $('#d-km').replaceChildren(`${nf(tr.km, 1)} km`);
    $('#d-updown').replaceChildren(`+${nf(tr.up)} m`, small(`−${nf(tr.down)} m`));
    $('#d-time').replaceChildren(fmtTime(tr.minutes), small('MIDE'));
    $('#d-alt').replaceChildren(`${nf(tr.max)} m`, small(`${t('min')} ${nf(tr.min)} m`));
    $('#d-dif').replaceChildren(el('span', { class: 'meter', 'aria-hidden': 'true' }, ...[1, 2, 3, 4].map(i => el('i', { class: i <= tr.difficulty ? 'on' : '' }))), t('difs')[tr.difficulty - 1]);
    $('#d-loop').textContent = tr.loop ? t('loop') : t('oneway');
    $('#d-loop').previousElementSibling.querySelector('use').setAttribute('href', tr.loop ? '#i-loop' : '#i-line');
    $('#fly span').textContent = fly ? t('stopFly') : t('flyover');
    drawProfile(tr);
    renderSectors(tr);
    renderWeather(tr);
    const desc = lang === 'en' ? tr.descEn || tr.desc : tr.desc || tr.descEn;
    $('#d-desc').textContent = desc || t('noDesc');
    const facts = [
      [t('start'), tr.from], [t('end'), tr.to], [t('officialKm'), tr.officialKm && `${nf(tr.officialKm, 1)} km`], [t('operator'), tr.operator],
      [t('web'), tr.web && el('a', { href: tr.web, rel: 'noopener', target: '_blank', text: tr.web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') })],
      [t('osm'), el('a', { href: `https://www.openstreetmap.org/relation/${tr.id}`, rel: 'noopener', target: '_blank', text: t('osmLink') })],
    ].filter(([, v]) => v);
    $('#d-facts').replaceChildren(...facts.flatMap(([k, v]) => [el('dt', { text: k }), el('dd', {}, v)]));
  }

  /* Windows: each one collapses to its title bar and opens again on its own */
  const wide = matchMedia('(min-width: 1101px)'); // the compact view exists only where the windows float over the map
  const compact = () => wide.matches && document.body.classList.contains('compact');
  function setWin(b, open) {
    b.setAttribute('aria-expanded', String(open));
    b.closest('.win').classList.toggle('min', !open);
    $('#' + b.getAttribute('aria-controls')).hidden = !open;
  }
  $('#detail').addEventListener('click', e => {
    const b = e.target.closest('.win-t');
    if (!b) return;
    const open = b.getAttribute('aria-expanded') === 'false';
    // the compact view is a menu bar: one menu open at a time, so the pop-ups never cover each other
    if (open && compact()) $$('#detail .win-t[aria-expanded="true"]').forEach(x => setWin(x, false));
    setWin(b, open);
  });
  /* View: the windows as panels over the map, or compact as a bar of menus along the bottom that leaves the map clear */
  function setView(view) {
    document.body.classList.toggle('compact', view === 'compact');
    $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    $$('#detail .win-t').forEach(b => setWin(b, view !== 'compact')); // compact starts folded; panels start all open
    store.set('view', view);
    if (current) whenReady(() => fitTrail(current, 900));
  }
  $$('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  if (store.get('view') === 'compact' && wide.matches) setView('compact');
  const tabs = $$('#w-climate .tabs button');
  tabs.forEach(b => b.addEventListener('click', () => tabs.forEach(x => {
    x.setAttribute('aria-pressed', String(x === b));
    $('#' + x.getAttribute('aria-controls')).hidden = x !== b;
  })));

  /* Elevation profile: crosshair + readout, keyboard via role=slider */
  const prof = $('#profile');
  let profScale = null, activeSector = null;
  function niceStep(span, target) {
    const raw = span / target, mag = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || mag * 10;
  }
  function drawProfile(tr) {
    const W = prof.clientWidth || 380, H = prof.clientHeight || 170, m = { l: 44, r: 8, t: 20, b: 22 };
    const es = tr.prof.map(q => q.e), lo = Math.min(...es), hi = Math.max(...es);
    const ys = niceStep(Math.max(hi - lo, 40), 3), y0 = Math.floor(lo / ys) * ys, y1 = Math.max(Math.ceil(hi / ys) * ys, y0 + ys);
    const x = d => m.l + d / (tr.len || 1) * (W - m.l - m.r), y = e => m.t + (1 - (e - y0) / (y1 - y0)) * (H - m.t - m.b);
    profScale = { x, y, m, W, H };
    const grid = svg('g', { class: 'grid' });
    for (let v = y0; v <= y1 + 1e-6; v += ys) grid.append(svg('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }), svg('text', { x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end', text: `${nf(v)} m` }));
    const xs = niceStep(tr.len / 1000, 5);
    for (let k = 0; k <= tr.len / 1000 + 1e-6; k += xs) grid.append(svg('text', { x: x(k * 1000), y: H - 4, 'text-anchor': k ? 'middle' : 'start', text: `${nf(k, xs < 1 ? 1 : 0)} km` }));
    const pts = tr.prof.map(q => `${x(q.d).toFixed(1)},${y(q.e).toFixed(1)}`);
    const secs = sectorsOf(tr), secG = svg('g');
    secs.forEach((s, i) => {
      if (activeSector === i) secG.append(svg('rect', { class: 'sec-hl', x: x(s.a), y: m.t - 18, width: x(s.b) - x(s.a), height: H - m.b - m.t + 18 }));
      if (i) secG.append(svg('line', { class: 'sec', x1: x(s.a), x2: x(s.a), y1: m.t - 16, y2: H - m.b }));
      if (secs.length > 1) secG.append(svg('text', { class: 'sec-label', x: (x(s.a) + x(s.b)) / 2, y: m.t - 6, 'text-anchor': 'middle', text: i + 1 }));
    });
    const cross = svg('g', { class: 'crosshair', visibility: 'hidden' }, svg('line', { class: 'cross', y1: m.t, y2: H - m.b }), svg('circle', { class: 'dot', r: 5 }));
    prof.replaceChildren(svg('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, grid, secG,
      svg('path', { class: 'area', d: `M${x(0)},${H - m.b}L${pts.join('L')}L${x(tr.len)},${H - m.b}Z` }), svg('path', { class: 'ln', d: `M${pts.join('L')}` }), cross));
    prof.setAttribute('aria-label', t('profile'));
    prof.setAttribute('aria-valuemax', String(Math.round(tr.len)));
    setCursor(null);
  }
  let cursorD = null;
  function setCursor(d) {
    const tr = current, cross = prof.querySelector('.crosshair');
    cursorD = d;
    if (d == null || !tr || !profScale) {
      cross?.setAttribute('visibility', 'hidden');
      setData('cursor', empty);
      $('#readout').textContent = t('profileHelp');
      prof.setAttribute('aria-valuenow', '0');
      prof.setAttribute('aria-valuetext', t('profileHelp'));
      return;
    }
    const p = at(tr, d), a = at(tr, d - 100), b = at(tr, d + 100);
    const slope = Math.round((b.e - a.e) / ((b.d - a.d) || 1) * 100);
    const { x, y } = profScale;
    cross.setAttribute('visibility', 'visible');
    cross.querySelector('line').setAttribute('x1', x(d)); cross.querySelector('line').setAttribute('x2', x(d));
    cross.querySelector('circle').setAttribute('cx', x(d)); cross.querySelector('circle').setAttribute('cy', y(p.e));
    const km = `km ${nf(d / 1000, 2)}`, ele = `${nf(p.e)} m`, sl = `${t('slope')} ${slope > 0 ? '+' : ''}${slope} %`;
    $('#readout').replaceChildren(el('b', { text: ele }), el('span', { text: km }), el('span', { text: sl }));
    prof.setAttribute('aria-valuenow', String(Math.round(d)));
    prof.setAttribute('aria-valuetext', `${km}, ${ele}, ${sl}`);
    setData('cursor', fc([{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: p.p } }]));
  }
  prof.addEventListener('pointermove', e => {
    if (!current || !profScale || fly) return;
    const r = prof.getBoundingClientRect(), { m, W } = profScale;
    const f = ((e.clientX - r.left) / r.width * W - m.l) / (W - m.l - m.r);
    setCursor(Math.max(0, Math.min(1, f)) * current.len);
  });
  prof.addEventListener('pointerleave', () => { if (!fly) setCursor(null); });
  prof.addEventListener('keydown', e => {
    if (!current) return;
    const L = current.len, step = L / 100, d = cursorD ?? 0;
    const next = { ArrowRight: d + step, ArrowUp: d + step, ArrowLeft: d - step, ArrowDown: d - step, PageUp: d + step * 10, PageDown: d - step * 10, Home: 0, End: L }[e.key];
    if (next == null) return;
    e.preventDefault();
    setCursor(Math.max(0, Math.min(L, next)));
  });
  const ro = new ResizeObserver(entries => { // also redraws a window or tab that just opened
    if (!current) return;
    if (entries.some(e => e.target === prof)) { const d = cursorD; drawProfile(current); setCursor(d); }
    if (entries.some(e => e.target !== prof)) renderClimate();
  });
  [prof, $('#chart-temp'), $('#chart-rain')].forEach(e => ro.observe(e));

  /* Sectors with Wikimedia Commons photos */
  function sectorsOf(tr) {
    const L = tr.len, n = Math.min(6, Math.max(1, Math.round(L / 2500)));
    return Array.from({ length: n }, (_, i) => {
      const a = L * i / n, b = L * (i + 1) / n;
      const pts = [at(tr, a), ...tr.prof.filter(q => q.d > a && q.d < b), at(tr, b)];
      let up = 0, down = 0;
      for (let k = 1; k < pts.length; k++) { const de = pts[k].e - pts[k - 1].e; if (de > 0) up += de; else down -= de; }
      return { a, b, up, down, lo: Math.min(...pts.map(q => q.e)), hi: Math.max(...pts.map(q => q.e)), coords: pts.map(q => q.p), mid: at(tr, (a + b) / 2).p };
    });
  }
  let photos = []; // per sector: undefined (loading) | [] | [{...}] | Error
  function renderSectors(tr) {
    const secs = sectorsOf(tr);
    $('#sectors').replaceChildren(...secs.map((s, i) => {
      const btn = el('button', { type: 'button', 'aria-pressed': String(activeSector === i) },
        el('span', { class: 's-num', text: i + 1 }),
        el('span', { class: 's-title', text: `${t('sector', i + 1)}: km ${nf(s.a / 1000, 1)}–${nf(s.b / 1000, 1)}` }),
        el('span', { class: 's-stats' }, el('span', {}, icon('i-up'), ` +${nf(s.up)} m`), el('span', {}, icon('i-down'), ` −${nf(s.down)} m`), el('span', { text: `${nf(s.lo)}–${nf(s.hi)} m` })));
      btn.addEventListener('click', () => selectSector(i));
      const ph = photos[i];
      const body = ph === undefined ? el('p', { class: 'photos-empty', text: t('photosLoading') })
        : ph instanceof Error ? el('p', { class: 'photos-empty', text: t('photosError') })
        : !ph.length ? el('p', { class: 'photos-empty', text: t('noPhotos') })
        : el('div', { class: 'photos' }, ...ph.map(p => el('figure', {},
          el('a', { href: p.page, target: '_blank', rel: 'noopener' }, el('img', { src: p.thumb, alt: p.title, loading: 'lazy', decoding: 'async' })),
          el('figcaption', { text: `${t('photo')}: ${p.author}${p.license ? `, ${p.license}` : ''}` }))));
      return el('li', { class: 'sector' + (activeSector === i ? ' on' : '') }, btn, body);
    }));
  }
  function selectSector(i) {
    const tr = current, s = sectorsOf(tr)[i];
    activeSector = activeSector === i ? null : i;
    drawProfile(tr);
    renderSectors(tr);
    setData('sector', activeSector == null ? empty : fc([line(s.coords)]));
    if (activeSector != null) {
      const lons = s.coords.map(c => c[0]), lats = s.coords.map(c => c[1]);
      frame([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], map.getPitch(), 1500);
    }
  }
  const htmlText = html => new DOMParser().parseFromString(html || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
  const NOT_PHOTO = /\b(map|mapa|plano|locator|location|logo|escudo|bandera|flag|diagram|esquema|chart)\b/i;
  async function commons([lon, lat], radius, signal) {
    const u = new URL('https://commons.wikimedia.org/w/api.php');
    const q = { action: 'query', format: 'json', origin: '*', generator: 'geosearch', ggscoord: `${lat}|${lon}`, ggsradius: radius, ggslimit: 30, ggsnamespace: 6, prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiurlwidth: 480, iiextmetadatafilter: 'Artist|LicenseShortName' };
    Object.entries(q).forEach(([k, v]) => u.searchParams.set(k, v));
    const r = await fetch(u, { signal });
    if (!r.ok) throw Error(`Commons ${r.status}`);
    const pages = Object.values((await r.json()).query?.pages || {}).sort((a, b) => a.index - b.index);
    return pages.map(p => {
      const ii = p.imageinfo?.[0], meta = ii?.extmetadata || {};
      return { title: String(p.title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, ''), mime: ii?.mime, thumb: ii?.thumburl, page: ii?.descriptionurl,
        author: htmlText(meta.Artist?.value) || 'Wikimedia Commons', license: htmlText(meta.LicenseShortName?.value) };
    }).filter(p => p.mime === 'image/jpeg' && !NOT_PHOTO.test(p.title)
      && /^https:\/\/upload\.wikimedia\.org\//.test(p.thumb || '') && /^https:\/\/commons\.wikimedia\.org\//.test(p.page || ''));
  }
  async function loadPhotos(tr, signal) {
    photos = [];
    activeSector = null;
    renderSectors(tr);
    const seen = new Set();
    const secs = sectorsOf(tr);
    for (const [i, s] of secs.entries()) { // one request at a time: Commons asks clients not to burst
      try {
        const found = await commons(s.mid, Math.round(Math.min(2000, Math.max(400, (s.b - s.a) / 2))), signal);
        photos[i] = found.filter(p => !seen.has(p.page)).slice(0, 3);
        photos[i].forEach(p => seen.add(p.page));
      } catch (e) {
        if (signal.aborted) return;
        photos[i] = e;
      }
      if (current === tr) renderSectors(tr);
    }
  }

  /* Forecast and monthly climate (Open-Meteo) */
  const num = v => { if (!Number.isFinite(v)) throw Error('bad weather data'); return v; };
  async function getJSON(url, signal) {
    const r = await fetch(url, { signal });
    if (!r.ok) throw Error(`HTTP ${r.status}`);
    return r.json();
  }
  async function loadWeather(tr, signal) {
    const s = tr.prof[0], [lon, lat] = s.p, mid = at(tr, tr.len / 2).p, ele = meanEle(tr);
    weather = { start: Math.round(s.e), ele };
    renderWeather(tr);
    const fcURL = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&elevation=${Math.round(s.e)}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunset&timezone=Atlantic%2FCanary&forecast_days=3`;
    const key = `clim:v1:${mid[1].toFixed(2)},${mid[0].toFixed(2)},${ele}`;
    const clURL = `https://archive-api.open-meteo.com/v1/archive?latitude=${mid[1].toFixed(4)}&longitude=${mid[0].toFixed(4)}&elevation=${ele}&start_date=2015-01-01&end_date=2024-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Atlantic%2FCanary`;
    getJSON(fcURL, signal).then(d => {
      const v = d.daily, c = d.current;
      weather.now = { temp: num(c.temperature_2m), code: num(c.weather_code), wind: num(c.wind_speed_10m), sunset: /T(\d\d:\d\d)$/.exec(v.sunset?.[0] || '')?.[1] || '–' };
      weather.fc = v.time.map((day, i) => ({ day, code: num(v.weather_code[i]), max: num(v.temperature_2m_max[i]), min: num(v.temperature_2m_min[i]), rain: v.precipitation_probability_max?.[i], wind: num(v.wind_speed_10m_max[i]) }));
    }).catch(e => { if (!signal.aborted) weather.fc = e; }).finally(() => { if (current === tr && !signal.aborted) renderWeather(tr); });
    const hit = store.get(key);
    const climate = hit ? Promise.resolve(JSON.parse(hit)) : getJSON(clURL, signal).then(d => {
      const v = d.daily, m = Array.from({ length: 12 }, () => ({ max: 0, min: 0, rain: 0, n: 0 }));
      const years = new Set();
      v.time.forEach((day, i) => {
        const mx = v.temperature_2m_max[i], mn = v.temperature_2m_min[i], p = v.precipitation_sum[i];
        if (![mx, mn, p].every(Number.isFinite)) return;
        const k = +day.slice(5, 7) - 1;
        m[k].max += mx; m[k].min += mn; m[k].rain += p; m[k].n++;
        years.add(day.slice(0, 4));
      });
      if (m.some(x => !x.n)) throw Error('incomplete climate data');
      const out = m.map(x => ({ max: x.max / x.n, min: x.min / x.n, rain: x.rain / years.size }));
      store.set(key, JSON.stringify(out));
      return out;
    });
    climate.then(c => { weather.cl = c; }).catch(e => { if (!signal.aborted) weather.cl = e; }).finally(() => { if (current === tr && !signal.aborted) renderWeather(tr); });
  }
  function renderWeather(tr) {
    if (weather.start == null) return;
    $('#fc-where').textContent = t('fcWhere', nf(weather.start));
    $('#cl-where').textContent = t('clWhere', nf(weather.ele));
    const body = $('#forecast tbody');
    const msg = text => el('tr', {}, el('td', { colspan: 4, text }));
    if (!weather.fc) body.replaceChildren(msg(t('loading')));
    else if (weather.fc instanceof Error) body.replaceChildren(msg(t('weatherError')));
    else body.replaceChildren(...weather.fc.map((f, i) => el('tr', {},
      el('td', { text: i === 0 ? t('today') : i === 1 ? t('tomorrow') : cap(new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(new Date(`${f.day}T12:00`))) }),
      el('td', { text: sky(f.code) }),
      el('td', { class: 'temp' }, `${nf(f.max)}°`, el('small', { text: ` / ${nf(f.min)}°` })),
      el('td', { text: cap([Number.isFinite(f.rain) ? t('rainProb', nf(f.rain)) : null, t('wind', nf(f.wind))].filter(Boolean).join(', ')) }))));
    const n = weather.fc && !(weather.fc instanceof Error) && weather.now, f0 = n && weather.fc[0];
    const sr = s => el('span', { class: 'sr-only', text: `${s} ` });
    $('#g-temp').replaceChildren(...n ? [sr(t('now')), `${nf(n.temp)}°`] : ['–']);
    $('#g-min').replaceChildren(...n ? [sr(t('min')), `${nf(f0.min)}°`] : []);
    $('#g-max').replaceChildren(...n ? [sr(t('max')), `${nf(f0.max)}°`] : []);
    $('#g-sky').textContent = n ? sky(n.code) : '';
    $('#w-wind').textContent = n ? `${nf(n.wind)} km/h` : '–';
    $('#w-sunset').textContent = n ? n.sunset : '–';
    $('#g-arc').style.strokeDashoffset = n ? 1 - Math.max(0, Math.min(1, (n.temp - f0.min) / ((f0.max - f0.min) || 1))) : 1; // where now sits between today's low and high
    renderClimate();
  }
  function renderClimate() {
    const c = weather.cl, temp = $('#chart-temp'), rain = $('#chart-rain'), table = $('#climate-table');
    if (!c || c instanceof Error) {
      const text = c ? t('weatherError') : t('loading');
      temp.replaceChildren(el('p', { class: 'hint', text })); rain.replaceChildren(); table.replaceChildren();
      return;
    }
    const M = MONTHS(lang);
    barChart(temp, c.map((x, i) => ({ label: M[i], lo: x.min, hi: x.max, tip: `${nf(x.min)}° – ${nf(x.max)}°` })), 'range', v => `${nf(v)}°`);
    barChart(rain, c.map((x, i) => ({ label: M[i], lo: 0, hi: x.rain, tip: `${nf(x.rain)} mm` })), 'bar', v => nf(v));
    table.replaceChildren(el('thead', {}, el('tr', {}, ...[t('month'), t('tMax'), t('tMin'), t('rainMm')].map(h => el('th', { scope: 'col', text: h })))),
      el('tbody', {}, ...c.map((x, i) => el('tr', {}, el('th', { scope: 'row', text: M[i] }), el('td', { text: nf(x.max, 1) }), el('td', { text: nf(x.min, 1) }), el('td', { text: nf(x.rain) })))));
  }
  function barChart(box, rows, cls, fmt) {
    const W = box.clientWidth || 380, H = box.clientHeight || 120, m = { l: 34, r: 4, t: 16, b: 18 };
    const lo = Math.min(0, ...rows.map(r => r.lo)), hiRaw = Math.max(...rows.map(r => r.hi));
    const step = niceStep(Math.max(hiRaw - lo, 1), 3), y0 = Math.floor(lo / step) * step, y1 = Math.max(Math.ceil(hiRaw / step) * step, y0 + step);
    const y = v => m.t + (1 - (v - y0) / (y1 - y0)) * (H - m.t - m.b), bw = (W - m.l - m.r) / rows.length;
    const g = svg('g', { class: 'grid' });
    for (let v = y0; v <= y1 + 1e-6; v += step) g.append(svg('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }), svg('text', { x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end', text: fmt(v) }));
    const tip = el('div', { class: 'chart-tip', hidden: '' });
    const marks = svg('g');
    const top = rows.reduce((a, r) => r.hi > a.hi ? r : a), bottom = rows.reduce((a, r) => r.lo < a.lo ? r : a);
    rows.forEach((r, i) => {
      const x = m.l + i * bw, h = Math.max(2, y(r.lo) - y(r.hi));
      const show = () => { tip.hidden = false; tip.replaceChildren(el('b', { text: r.tip }), ` ${r.label}`); tip.style.left = `${x + bw / 2}px`; tip.style.top = `${y(r.hi) - 6}px`; };
      const hit = svg('rect', { class: 'hit', x, y: m.t - 10, width: bw, height: H - m.t - m.b + 10, tabindex: '0', role: 'img', 'aria-label': `${r.label}: ${r.tip}` });
      hit.addEventListener('pointerenter', show); hit.addEventListener('focus', show);
      hit.addEventListener('pointerleave', () => { tip.hidden = true; }); hit.addEventListener('blur', () => { tip.hidden = true; });
      marks.append(hit, svg('rect', { class: cls, x: x + bw * 0.22, y: y(r.hi), width: bw * 0.56, height: h, rx: 3 }),
        bw >= 30 || i % 2 === 0 ? svg('text', { x: x + bw / 2, y: H - 4, 'text-anchor': 'middle', text: r.label }) : ''); // narrow window: every other month
      if (r === top) marks.append(svg('text', { x: x + bw / 2, y: y(r.hi) - 4, 'text-anchor': 'middle', 'font-weight': 600, text: fmt(r.hi) }));
      if (cls === 'range' && r === bottom) marks.append(svg('text', { x: x + bw / 2, y: y(r.lo) + 12, 'text-anchor': 'middle', 'font-weight': 600, text: fmt(r.lo) }));
    });
    box.replaceChildren(svg('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'false' }, g, marks), tip);
  }

  /* Actions: flyover, GPX, share */
  let fly = null;
  const bearingTo = ([lo1, la1], [lo2, la2]) => Math.atan2(Math.sin((lo2 - lo1) * RAD) * Math.cos(la2 * RAD), Math.cos(la1 * RAD) * Math.sin(la2 * RAD) - Math.sin(la1 * RAD) * Math.cos(la2 * RAD) * Math.cos((lo2 - lo1) * RAD)) / RAD;
  function stopFly() {
    if (!fly) return;
    cancelAnimationFrame(fly.raf);
    map.off('mousedown', stopFly); map.off('wheel', stopFly); map.off('touchstart', stopFly);
    fly = null;
    $('#fly span').textContent = t('flyover');
    setCursor(null);
  }
  $('#fly').addEventListener('click', () => {
    if (fly) return stopFly();
    const tr = current;
    if (terrainBtn.getAttribute('aria-pressed') !== 'true') set3D(true);
    const L = tr.len, dur = Math.min(90000, Math.max(20000, L / 1000 * 5000)); // ~5 s per km
    let t0 = null, bearing = bearingTo(at(tr, 0).p, at(tr, 300).p);
    fly = { raf: 0 };
    $('#fly span').textContent = t('stopFly');
    const frame = now => {
      if (!fly) return;
      t0 ??= now;
      const s = Math.min(1, (now - t0) / dur) * L, p = at(tr, s);
      const target = bearingTo(p.p, at(tr, Math.min(L, s + 300)).p);
      bearing += (((target - bearing) % 360 + 540) % 360 - 180) * 0.03;
      map.jumpTo({ center: p.p, bearing, pitch: 64, zoom: 15.2 });
      setCursor(s);
      if (s >= L) return stopFly();
      fly.raf = requestAnimationFrame(frame);
    };
    map.flyTo(move({ center: at(tr, 0).p, zoom: 15.2, pitch: 64, bearing, duration: 2500 }));
    map.once('moveend', () => { if (fly) { fly.raf = requestAnimationFrame(frame); map.on('mousedown', stopFly); map.on('wheel', stopFly); map.on('touchstart', stopFly); } });
  });
  $('#gpx').addEventListener('click', () => {
    const tr = current, esc = s => String(s).replace(/[<>&'"]/g, c => `&#${c.charCodeAt(0)};`);
    const segs = tr.parts.map(part => `<trkseg>\n${part.map(([lon, lat, e]) => `<trkpt lat="${lat.toFixed(5)}" lon="${lon.toFixed(5)}"><ele>${Math.round(e)}</ele></trkpt>`).join('\n')}\n</trkseg>`).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Senderos de Canarias" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>${esc(tr.title)}</name><copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/</license></copyright></metadata>\n<trk><name>${esc([tr.ref, tr.title].filter(Boolean).join(' '))}</name>\n${segs}\n</trk>\n</gpx>\n`;
    const a = el('a', { href: URL.createObjectURL(new Blob([xml], { type: 'application/gpx+xml' })), download: `${norm(tr.ref || '')} ${norm(tr.title)}`.trim().replace(/ +/g, '-') + '.gpx' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#share').addEventListener('click', async () => {
    const label = $('#share span');
    try { await navigator.clipboard.writeText(location.href); label.textContent = t('copied'); } catch { prompt(t('copyLink'), location.href); return; }
    setTimeout(() => { label.textContent = t('copyLink'); }, 2000);
  });

  /* ---------- Language switch and start ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    $$('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
    $$('[data-i18n-html]').forEach(e => { e.innerHTML = t(e.dataset.i18nHtml); }); // our own static strings only
    const [txt, code, aria] = t('langBtn');
    Object.assign($('#lang'), { textContent: txt, lang: code });
    $('#lang').setAttribute('aria-label', aria);
    renderFilters();
    renderList();
    if (current) renderDetail(current);
  }
  $('#lang').addEventListener('click', () => { lang = lang === 'es' ? 'en' : 'es'; store.set('lang', lang); applyLang(); });
  addEventListener('hashchange', route);
  applyLang();
  route();
  window.__trails = { at, sectorsOf, byId, map }; // used by check.cjs
})();
