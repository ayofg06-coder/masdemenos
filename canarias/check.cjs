// Smoke test in a real browser: `node check.cjs` (needs Playwright + Chromium).
// Open-Meteo and Wikimedia Commons are stubbed with known data; map tiles stay live.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const URL = 'file://' + path.join(__dirname, 'index.html');

const FORECAST = { current: { temperature_2m: 16.4, weather_code: 2, wind_speed_10m: 18.3 }, daily: { time: ['2026-12-17', '2026-12-18', '2026-12-19'], weather_code: [1, 61, 3], temperature_2m_max: [19.4, 18, 17], temperature_2m_min: [12.6, 11, 10], precipitation_probability_max: [5, 70, null], wind_speed_10m_max: [22.2, 30, 15], sunset: ['2026-12-17T18:12', '2026-12-18T18:12', '2026-12-19T18:13'] } };
function archive() { // two years, constant within each month: Jan max 20.5 / min 10.5, Feb rain 2 mm a day
  const d = { time: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_sum: [] };
  for (const y of [2015, 2016]) for (let m = 1; m <= 12; m++) for (let day = 1; day <= 28; day++) {
    d.time.push(`${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    d.temperature_2m_max.push(20 + m / 2); d.temperature_2m_min.push(10 + m / 2); d.precipitation_sum.push(m === 2 ? 2 : 0.5);
  }
  return { daily: d };
}
const photo = (i, title, artist) => ({ index: i, title, imageinfo: [{ mime: 'image/jpeg', thumburl: `https://upload.wikimedia.org/x/${i}.jpg`, descriptionurl: `https://commons.wikimedia.org/wiki/${i}`, extmetadata: { Artist: { value: artist }, LicenseShortName: { value: 'CC BY-SA 4.0' } } }] });
const COMMONS = { query: { pages: {
  1: photo(1, 'File:Roque Bermejo desde Tafada.jpg', '<a href="//commons.wikimedia.org/wiki/User:Ana">Ana</a><img src=x onerror="window.__xss=1">'),
  2: photo(2, 'File:Mapa de Anaga.jpg', 'Someone'), // a map: filtered out
  3: photo(3, 'File:Faro de Anaga.jpg', 'Luis'),
} } };

// the phone app: the manifest parses and its icons exist
for (const i of JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.webmanifest'), 'utf8')).icons) assert.ok(fs.existsSync(path.join(__dirname, i.src)), i.src);

(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errors = [];
  async function open(viewport, { meteo = 'ok', commons = 'ok' } = {}) {
    const ctx = await browser.newContext({ viewport, acceptDownloads: true });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/api\.open-meteo\.com/, r => meteo === 'ok' ? r.fulfill({ json: FORECAST }) : r.abort());
    await page.route(/archive-api\.open-meteo\.com/, r => meteo === 'ok' ? r.fulfill({ json: archive() }) : r.abort());
    await page.route(/commons\.wikimedia\.org\/w\/api/, r => commons === 'ok' ? r.fulfill({ json: COMMONS }) : r.fulfill({ status: 429, body: 'Too many requests' }));
    await page.route(/upload\.wikimedia\.org/, r => r.fulfill({ status: 404 }));
    await page.goto(URL);
    await page.waitForFunction(() => document.querySelector('#count').textContent.includes('562'));
    return page;
  }
  const text = (page, sel) => page.locator(sel).first().innerText();
  const settled = page => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect?.target?.closest?.('#detail')).map(a => a.finished)));
  const overlaps = (a, b) => a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;
  async function layout(page) { // every window and the header inside the screen, none on top of another or of the map buttons
    await settled(page);
    const vp = page.viewportSize(), boxes = [];
    for (const sel of ['.d-head', '#w-stats', '#w-weather', '#w-profile', '#w-sectors', '#w-climate', '#w-about', '.map-tools']) boxes.push([sel, await page.locator(sel).boundingBox()]);
    for (const [sel, b] of boxes) assert.ok(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width + 1 && b.y + b.height <= vp.height + 1, `${sel} off screen at ${vp.width}x${vp.height}: ${JSON.stringify(b)}`);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) assert.ok(!overlaps(boxes[i][1], boxes[j][1]), `${boxes[i][0]} overlaps ${boxes[j][0]} at ${vp.width}x${vp.height}`);
  }
  const cards = page => page.locator('#list .trail').count();

  const page = await open({ width: 1440, height: 900 });
  assert.equal(await text(page, '#count'), '562 senderos');
  assert.equal(await cards(page), 40);
  assert.ok(await page.locator('#more').isVisible());

  // decoded geometry agrees with the build's distances; titles are clean
  const bad = await page.evaluate(() => [...window.__trails.byId.values()].filter(t => Math.abs(t.rawLen / 1000 - t.km) > Math.max(0.06, t.km * 0.03) || /^[\s(,.:–-]/.test(t.title)).map(t => `${t.id} ${t.title} ${t.km} ${t.rawLen}`));
  assert.deepEqual(bad, []);

  await page.click('#islands button[data-island="TF"]');
  assert.equal(await text(page, '#count'), '178 senderos');
  assert.ok((await page.locator('#list .t-ref').allInnerTexts()).every(s => s.includes('Tenerife')));
  await page.fill('#q', 'chamorga');
  const found = await page.locator('#list .trail').allInnerTexts();
  assert.ok(found.length >= 2 && found.every(s => /chamorga/i.test(s)), found.join('|'));
  await page.fill('#q', 'zzzz');
  assert.ok(await page.locator('#empty').isVisible());
  await page.fill('#q', '');
  await page.click('#islands button[data-island=""]');
  await page.selectOption('#f-dif', '4');
  assert.ok((await page.locator('#list .t-meta').allInnerTexts()).every(s => s.includes('Muy difícil')));
  await page.selectOption('#f-dif', '');

  // detail: PR-TF 6.1 Chamorga – Faro de Punta Anaga
  const id = await page.evaluate(() => [...window.__trails.byId.values()].find(t => t.ref === 'PR-TF 6.1').id);
  await page.evaluate(id => { location.hash = `#/t/${id}`; }, id);
  await page.waitForSelector('#detail:not([hidden])');
  assert.ok(await page.locator('#explore').isHidden());
  assert.ok(await page.evaluate(() => document.body.classList.contains('detail')));
  assert.equal((await page.locator('#map').boundingBox()).width, 1440, 'the map fills the screen behind the windows');
  assert.equal(await text(page, '#d-name'), 'Chamorga – Faro de Punta Anaga');
  assert.equal(await text(page, '#d-km'), '2,8 km');
  assert.match(await text(page, '#d-updown'), /^\+\d+ m\n−\d+ m$/);
  assert.equal(await page.locator('#profile svg path.ln').count(), 1);
  assert.equal(await page.locator('#sectors > li').count(), 1);
  await page.waitForSelector('#sectors figure');
  assert.equal(await page.locator('#sectors figure').count(), 2, 'the map image is filtered out');
  assert.equal(await text(page, '#sectors figcaption'), 'Foto: Ana, CC BY-SA 4.0');
  assert.equal(await page.evaluate(() => window.__xss), undefined, 'Commons HTML must not run');
  await page.waitForSelector('#forecast td.temp');
  assert.deepEqual(await page.locator('#forecast tr').first().locator('td').allInnerTexts(), ['Hoy', 'Poco nuboso', '19° / 13°', 'Lluvia 5 %, viento 22 km/h']);
  assert.equal(await page.locator('#forecast tr').nth(2).locator('td').nth(3).innerText(), 'Viento 15 km/h', 'missing rain probability is left out');
  // gauge: now 16° between today's 13° and 19°, wind now and sunset; screen readers get the words the picture shows
  assert.deepEqual(await Promise.all(['#g-temp', '#g-min', '#g-sky', '#g-max', '#w-wind', '#w-sunset'].map(s => page.locator(s).textContent())), ['Ahora 16°', 'mín. 13°', 'Intervalos', 'máx. 19°', '18 km/h', '18:12']);
  assert.equal(await page.$eval('#g-arc', e => parseFloat(getComputedStyle(e).strokeDashoffset).toFixed(2)), (1 - (16.4 - 12.6) / (19.4 - 12.6)).toFixed(2));
  assert.equal(await page.locator('#fc-where').textContent(), `Inicio del sendero · ${await page.evaluate(id => Math.round(window.__trails.byId.get(id).prof[0].e), id)} m`);
  await page.waitForSelector('#climate-table tbody tr', { state: 'attached' });
  assert.equal(await page.locator('#climate-table tbody tr').count(), 12);
  const cells = await page.locator('#climate-table tbody tr').first().locator('th, td').allTextContents();
  assert.deepEqual(cells, ['ene', '20,5', '10,5', '14']);
  assert.equal(await page.locator('#climate-table tbody tr').nth(1).locator('td').nth(2).textContent(), '56');
  assert.equal(await page.locator('#chart-temp .hit').count(), 12);

  // the 1440×900 dashboard: ordered, nothing overlapping; each window minimises and opens on its own
  await layout(page);
  if (fs.existsSync(path.join(__dirname, 'fonts/Plain-Regular.otf'))) assert.ok(await page.evaluate(() => document.fonts.ready.then(f => [...f].some(x => x.family.replace(/"/g, '') === 'Plain' && x.status === 'loaded'))), 'Plain is used');
  const climateBox = await page.locator('#w-climate').boundingBox();
  await page.click('#w-climate .win-t');
  assert.equal(await page.getAttribute('#w-climate .win-t', 'aria-expanded'), 'false');
  assert.ok(await page.locator('#b-climate').isHidden());
  assert.ok(await page.locator('#b-profile').isVisible() && await page.locator('#b-stats').isVisible(), 'the other windows stay open');
  const minBox = await page.locator('#w-climate').boundingBox();
  assert.ok(minBox.height < 60 && Math.abs(minBox.y + minBox.height - climateBox.y - climateBox.height) < 2, 'a bottom window folds down to its title bar');
  await page.click('#w-stats .win-t');
  assert.ok(await page.locator('#b-stats').isHidden() && await page.locator('#b-weather').isVisible());
  await page.keyboard.press('Enter'); // the title bar is a button: the keyboard opens it again
  assert.ok(await page.locator('#b-stats').isVisible());
  await page.click('#w-climate .win-t');
  assert.ok(await page.locator('#b-climate').isVisible());
  // climate tabs: one view at a time
  await page.click('#w-climate .tabs button[aria-controls="pane-rain"]');
  assert.ok(await page.locator('#chart-rain').isVisible() && await page.locator('#chart-temp').isHidden());
  await page.click('#w-climate .tabs button[aria-controls="pane-table"]');
  assert.ok(await page.locator('#climate-table').isVisible() && await page.locator('#chart-rain').isHidden());
  await page.click('#w-climate .tabs button[aria-controls="pane-temp"]');
  assert.ok(await page.locator('#chart-temp').isVisible());
  assert.ok(await page.$eval('#chart-temp svg', e => e.viewBox.baseVal.width > 200), 'the chart is drawn at its real width');

  // profile is keyboard operable and drives the map marker
  await page.focus('#profile');
  await page.keyboard.press('End');
  const len = await page.evaluate(id => Math.round(window.__trails.byId.get(id).len), id);
  assert.equal(await page.getAttribute('#profile', 'aria-valuenow'), String(len));
  assert.match(await page.getAttribute('#profile', 'aria-valuetext'), /^km 2,80, \d+ m, pendiente [+-]?\d+ %$/);

  // the camera keeps the requested pitch and is not referenced to the seabed (it was −4800 m and fell to 25° before the fixes)
  await page.waitForFunction(() => { const m = window.__trails.map; return !m.isMoving() && m.areTilesLoaded(); }, null, { timeout: 60000 });
  await page.waitForTimeout(500);
  const cam = await page.evaluate(() => ({ elev: window.__trails.map.transform.elevation, pitch: window.__trails.map.getPitch() }));
  assert.ok(cam.elev >= 0 && cam.pitch > 45, `camera ${JSON.stringify(cam)}`);

  // compact view: the windows fold into one bar along the bottom; each opens upwards, one at a time; panels come back as they were
  const WINS = ['#w-stats', '#w-weather', '#w-profile', '#w-sectors', '#w-climate', '#w-about'];
  await page.click('[data-view="compact"]');
  assert.equal(await page.getAttribute('[data-view="compact"]', 'aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => localStorage.getItem('view')), 'compact');
  assert.equal(await page.locator('#detail .win-t[aria-expanded="true"]').count(), 0);
  const bars = await Promise.all(WINS.map(s => page.locator(s).boundingBox()));
  bars.forEach((b, i) => {
    assert.ok(b.height < 60 && b.y + b.height >= 900 - 13 && b.x + b.width <= 1440, `${WINS[i]} is a bar at the bottom: ${JSON.stringify(b)}`);
    if (i) assert.ok(b.x >= bars[i - 1].x + bars[i - 1].width, `${WINS[i]} is beside the bar before`);
  });
  const [head, mapTools] = await Promise.all([page.locator('.d-head').boundingBox(), page.locator('.map-tools').boundingBox()]);
  assert.ok(!overlaps(head, mapTools) && bars.every(b => !overlaps(b, head) && !overlaps(b, mapTools)), 'title, map buttons and bar apart');
  await page.click('#w-profile .win-t');
  await page.click('#w-climate .win-t');
  assert.deepEqual(await page.$$eval('#detail .win-t[aria-expanded="true"]', bs => bs.map(b => b.closest('.win').id)), ['w-climate']);
  const pop = await page.locator('#b-climate').boundingBox();
  assert.ok(pop.width >= 400 && pop.x >= 0 && pop.x + pop.width <= 1440 && pop.y >= 0 && pop.y + pop.height <= bars[4].y, `the menu opens above its bar: ${JSON.stringify(pop)}`);
  assert.ok(await page.$eval('#chart-temp svg', e => e.viewBox.baseVal.width > 300), 'the chart is redrawn at the menu width');
  await page.click('#w-climate .win-t');
  assert.ok(await page.locator('#b-climate').isHidden());
  await page.click('[data-view="panels"]');
  assert.equal(await page.locator('#detail .win-t[aria-expanded="false"]').count(), 0);
  await layout(page);

  // GPX download
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#gpx')]);
  const gpx = fs.readFileSync(await dl.path(), 'utf8');
  const pts = await page.evaluate(id => window.__trails.byId.get(id).parts.flat().length, id);
  assert.equal((gpx.match(/<trkpt /g) || []).length, pts);
  assert.match(gpx, /<name>Chamorga – Faro de Punta Anaga<\/name>/);
  assert.equal(dl.suggestedFilename(), 'pr-tf-6-1-chamorga-faro-de-punta-anaga.gpx');

  // layers panel: openstreetmap.org-style cards under the button, one base map at a time, Escape closes it
  await page.click('#layers-btn');
  await page.waitForSelector('#layers:popover-open');
  assert.equal(await page.locator('#layers .layer').count(), 5);
  assert.match(await page.getAttribute('#layers input[value="osm"] + img', 'src'), /^https:\/\/tile\.openstreetmap\.org\/1[0-6]\/\d+\/\d+\.png$/);
  const [panel, btn] = await Promise.all([page.locator('#layers').boundingBox(), page.locator('#layers-btn').boundingBox()]);
  assert.ok(panel.y >= btn.y + btn.height && panel.x >= 0 && panel.x + panel.width <= 1440, `panel ${JSON.stringify(panel)}`);
  const read = () => ['ortho', 'otm', 'osm', 'cyclosm', 'hot', 'labels', 'hillshade'].map(id => window.__trails.map.getLayoutProperty(id, 'visibility') ?? 'visible').join(' ');
  const bases = async want => { // the switch waits for the map's load event, so give it a moment
    await page.waitForFunction(`(${read})() === ${JSON.stringify(want)}`, null, { timeout: 10000 }).catch(() => {});
    assert.equal(await page.evaluate(read), want);
  };
  await page.click('#layers .layer:has([value="otm"])');
  await bases('none visible none none none none visible');
  await page.click('#layers .layer:has([value="cyclosm"])');
  await bases('none none none visible none none visible');
  await page.keyboard.press('ArrowRight'); // native radios: the arrows move to the next map
  await bases('none none none none visible none visible');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#layers:popover-open').count(), 0);
  await page.click('#layers-btn');
  await page.click('#layers .layer:has([value="ortho"])');
  await bases('visible none none none none visible none');
  await page.click('#w-stats dl'); // a click outside closes it
  assert.equal(await page.locator('#layers:popover-open').count(), 0);

  // English, then back
  await page.click('#lang');
  assert.equal(await page.locator('#h-profile').textContent(), 'Elevation profile');
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await text(page, '#forecast td'), 'Today');
  await page.click('#lang');
  assert.equal(await page.locator('#h-profile').textContent(), 'Perfil de elevación');

  await page.click('.back');
  await page.waitForSelector('#explore:not([hidden])');
  assert.ok(await page.locator('#detail').isHidden());
  assert.ok((await page.locator('#map').boundingBox()).x >= 419, 'the list panel is back beside the map');

  // a smaller laptop keeps the same ordered dashboard
  const laptop = await open({ width: 1280, height: 760 });
  await laptop.evaluate(id => { location.hash = `#/t/${id}`; }, id);
  await laptop.waitForSelector('#forecast td.temp');
  await layout(laptop);

  // failures explain themselves instead of showing invented numbers
  const off = await open({ width: 1440, height: 900 }, { meteo: 'down', commons: 'limited' });
  await off.evaluate(id => { location.hash = `#/t/${id}`; }, id);
  await off.waitForFunction(() => document.querySelector('#forecast').textContent.includes('No se pudo cargar'));
  await off.waitForFunction(() => document.querySelector('#sectors').textContent.includes('No se pudieron cargar las fotos'));
  assert.equal(await off.locator('#climate-table tr').count(), 0);

  // phone: map on top, list below, nothing wider than the screen
  const phone = await open({ width: 390, height: 844 });
  const [mapBox, listBox] = await Promise.all([phone.locator('#map').boundingBox(), phone.locator('#explore').boundingBox()]);
  assert.ok(mapBox.height > 300 && listBox.y >= mapBox.y + mapBox.height - 1, JSON.stringify({ mapBox, listBox }));
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const tools = await phone.locator('.map-tools').boundingBox(), brand = await phone.locator('.brand').boundingBox();
  assert.ok(tools.y >= brand.y + brand.height, 'map buttons clear the header');
  // phone trail page: map on top, header and windows stacked below at full width
  await phone.evaluate(id => { location.hash = `#/t/${id}`; }, id);
  await phone.waitForSelector('#forecast td.temp');
  await settled(phone);
  const wins = await Promise.all(['.d-head', '#w-stats', '#w-weather', '#w-profile', '#w-sectors', '#w-climate', '#w-about'].map(s => phone.locator(s).boundingBox()));
  const pm = await phone.locator('#map').boundingBox();
  assert.ok(wins[0].y >= pm.y + pm.height - 1, 'the header starts below the map');
  wins.forEach((b, i) => { assert.ok(b.width > 360, `window ${i} is full width`); if (i) assert.ok(b.y >= wins[i - 1].y + wins[i - 1].height, `window ${i} is below the one before`); });
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // phone compact view: one screen with a taller map and a row of tabs at the bottom; a tab opens a full-width sheet over the map
  await phone.click('[data-view="compact"]');
  const cm = await phone.locator('#map').boundingBox(), tabs = await Promise.all(WINS.map(s => phone.locator(s).boundingBox()));
  assert.ok(cm.height > pm.height && await phone.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'the map grows and the page stops scrolling');
  tabs.forEach((b, i) => assert.ok(b.height < 60 && b.y + b.height >= 844 - 13 && Math.abs(b.y - tabs[0].y) < 1, `${WINS[i]} is a tab in the bottom row: ${JSON.stringify(b)}`));
  await phone.click('#w-weather .win-t');
  await phone.click('#w-profile .win-t'); // the row scrolls sideways to reach it
  assert.deepEqual(await phone.$$eval('#detail .win-t[aria-expanded="true"]', bs => bs.map(b => b.closest('.win').id)), ['w-profile']);
  const sheet = await phone.locator('#b-profile').boundingBox(), bar = await phone.locator('.brand').boundingBox();
  assert.ok(sheet.width > 360 && sheet.y >= bar.y + bar.height && sheet.y + sheet.height <= cm.y + cm.height, `the sheet sits over the map, under the site bar: ${JSON.stringify(sheet)}`);
  await phone.click('[data-view="panels"]');
  assert.equal(await phone.locator('#detail .win-t[aria-expanded="false"]').count(), 0);
  assert.ok(Math.abs((await phone.locator('#map').boundingBox()).height - pm.height) < 2, 'panels bring the stacked layout back');

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('check ok');
})().catch(e => { console.error(e); process.exit(1); });
