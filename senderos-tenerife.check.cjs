// Layout self-check for senderos-tenerife.html: node senderos-tenerife.check.cjs
const { chromium } = require('playwright');
const assert = require('assert');
const url = 'file://' + require('path').join(__dirname, 'senderos-tenerife.html');

const spec = { // [x, y, w, h] in 1440×900 frame units
  '.logo': [15, 14, 41, 38], '.user': [62, 14, null, 38], '.chips': [15, 198, null, 32],
  '#ficha': [15, 244, 359, 206], '#search': [15, 462, 359, 137], '#poi': [15, 612, 358, 215], '#photo': [383, 612, 336, 215],
  '#alt': [728, 612, 387, 215], '#weather': [1126, 12, 303, 380], '#trail': [1126, 402, 303, 425],
};

// Open-Meteo multi-location reply: trailhead first; min/max must span all points
const point = (t, min, max) => ({ current: { temperature_2m: t, weather_code: 2, wind_speed_10m: 8.6 },
  daily: { temperature_2m_min: [min], temperature_2m_max: [max], sunset: ['2026-12-16T18:10'] } });
const FORECAST = [point(16.8, 13.2, 21), point(15, 12.4, 19), point(19, 16, 23.6)];

(async () => {
  const b = await chromium.launch();
  const off = await b.newPage({ reducedMotion: 'reduce' }); // forecast unreachable → no stale numbers
  await off.route('https://api.open-meteo.com/**', r => r.abort());
  await off.goto(url);
  await off.waitForFunction(() => document.querySelector('#sky').textContent === 'Sin datos');
  assert.equal(await off.textContent('#t'), '–');
  await off.close();
  for (const s of [1, 2]) {
    const p = await b.newPage({ viewport: { width: 1440 * s, height: 900 * s }, reducedMotion: 'reduce' });
    await p.route('https://api.open-meteo.com/**', r => r.fulfill({ json: FORECAST }));
    await p.goto(url);
    await p.waitForFunction(() => document.querySelector('#sky').textContent !== 'Cargando…');
    for (const [id, want] of [['t', '17'], ['tmin', '12°'], ['tmax', '. 24°'], ['sky', 'Intervalos'], ['wind', '9 km/h'], ['sunset', '18:10']])
      assert.equal(await p.textContent('#' + id), want, `forecast ${id}`);
    for (const [sel, want] of Object.entries(spec)) {
      const r = await p.locator(sel).boundingBox();
      [r.x, r.y, r.width, r.height].forEach((v, i) => want[i] != null && assert(Math.abs(v / s - want[i]) < 1, `${sel}[${i}] ${v / s} != ${want[i]} @${s}x`));
    }
    for (const [i, name, dist, facts] of [[1, 'Chamorga – Roque Bermejo', '9,8 km', 15], [2, 'Siete Cañadas', '16,6 km', 16]]) {
      await p.click(`.rt:nth-child(${i})`);
      assert.equal(await p.textContent('#name'), name);
      assert.equal(await p.textContent('#s0'), dist);
      assert.equal(await p.locator('#facts dt').count(), facts);
      assert.equal(await p.getAttribute(`.rt:nth-child(${i})`, 'aria-pressed'), 'true');
      const t = await p.locator('.title').boundingBox();
      assert(t.x + t.width < 1120 * s, `${name}: title runs into weather card: ${(t.x + t.width) / s}`);
      for (const sel of ['.stat .big', '.legend', '.tabs']) // nothing spills out of its box
        for (const e of await p.locator(sel).all()) assert(await e.evaluate(n => n.scrollWidth <= n.clientWidth + 1), `${name}: ${sel} overflows`);
    }
    await p.close();
  }
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await m.goto(url);
  const order = ['#search', '#ficha', '#poi', '#photo', '#alt', '#weather', '#trail'];
  let y = 844 * .62 - 1;
  for (const sel of order) {
    const r = await m.locator(sel).boundingBox();
    assert(r.y >= y && Math.abs(r.width - 362) < 1, `${sel} on phone at y=${r.y} w=${r.width}`);
    y = r.y + r.height;
  }
  await b.close();
  console.log('layout ok');
})().catch(e => { console.error(e.message); process.exit(1); });
