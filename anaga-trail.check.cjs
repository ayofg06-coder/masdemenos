// Layout self-check for anaga-trail.html: node anaga-trail.check.cjs
const { chromium } = require('playwright');
const assert = require('assert');
const url = 'file://' + require('path').join(__dirname, 'anaga-trail.html');

const spec = { // [x, y, w, h] in 1440×900 frame units
  '.logo': [15, 14, 41, 38], '.user': [62, 14, null, 38], '.chips': [15, 198, null, 32],
  '#search': [15, 462, 359, 137], '#poi': [15, 612, 358, 215], '#photo': [383, 612, 336, 215],
  '#alt': [728, 612, 387, 215], '#weather': [1126, 12, 303, 380], '#trail': [1126, 402, 303, 425],
};

(async () => {
  const b = await chromium.launch();
  for (const s of [1, 2]) {
    const p = await b.newPage({ viewport: { width: 1440 * s, height: 900 * s }, reducedMotion: 'reduce' });
    await p.goto(url);
    for (const [sel, want] of Object.entries(spec)) {
      const r = await p.locator(sel).boundingBox();
      [r.x, r.y, r.width, r.height].forEach((v, i) => want[i] != null && assert(Math.abs(v / s - want[i]) < 1, `${sel}[${i}] ${v / s} != ${want[i]} @${s}x`));
    }
    const t = await p.locator('.title').boundingBox();
    assert(t.x + t.width < 1120 * s, `title runs into weather card: ${(t.x + t.width) / s}`);
    await p.close();
  }
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await m.goto(url);
  const order = ['#search', '#poi', '#photo', '#alt', '#weather', '#trail'];
  let y = 844 * .62 - 1;
  for (const sel of order) {
    const r = await m.locator(sel).boundingBox();
    assert(r.y >= y && Math.abs(r.width - 362) < 1, `${sel} on phone at y=${r.y} w=${r.width}`);
    y = r.y + r.height;
  }
  await b.close();
  console.log('layout ok');
})().catch(e => { console.error(e.message); process.exit(1); });
