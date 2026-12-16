// Smoke test: node tests/smoke.js  (needs Playwright + Chromium; CDN libs need network)
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0);

(async () => {
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  // Home: the intro plays on the first visit, then the hero, featured cards, services and stats
  await page.goto(url, { waitUntil: 'load' });
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('intro-on')), 'intro not armed');
  await page.waitForTimeout(7500);
  assert.strictEqual(await page.locator('.intro').evaluate(el => getComputedStyle(el).visibility), 'hidden', 'intro still covering');
  assert.strictEqual(await page.locator('.feat-card').count(), 3);
  assert.strictEqual(await page.locator('.all-count').textContent(), '(14)');
  assert.strictEqual(await page.locator('.marquee-track img').count(), 28);
  for (const a of await page.locator('.nav-links a').all())
    assert.ok(+(await a.evaluate(el => getComputedStyle(el).opacity)) > 0.9, 'home nav link hidden');
  // services are pinned: scrolling through them moves the active one and keeps the header white
  const srv = await page.locator('#servicios').evaluate(el => el.getBoundingClientRect().top + scrollY);
  await page.evaluate(y => window.site.lenis.scrollTo(y + innerHeight * 1.2, { immediate: true }), srv); await page.waitForTimeout(800);
  assert.ok(await page.locator('.srv-list li.is-on').evaluate(li => [...li.parentNode.children].indexOf(li)) > 0, 'services do not advance');
  assert.ok(await page.evaluate(() => document.body.classList.contains('on-dark')), 'header not white over services');
  await page.reload({ waitUntil: 'load' });
  assert.ok(!(await page.evaluate(() => document.documentElement.classList.contains('intro-on'))), 'intro replays in the same session');

  // Projects page
  await page.goto(url + 'proyectos.html', { waitUntil: 'load' });
  await page.waitForTimeout(3000);
  assert.strictEqual(await page.locator('.card').count(), 14);
  assert.ok(await page.evaluate(() => document.fonts.check('500 20px Plain') && document.fonts.check('300 20px Plain')), 'Plain not loaded');
  assert.strictEqual(await page.locator('.counter').textContent(), '001/014');
  for (const a of await page.locator('.nav-links a').all())
    assert.ok(+(await a.evaluate(el => getComputedStyle(el).opacity)) > 0.9, 'nav link hidden');

  await page.click('.view-btn'); await page.waitForTimeout(1800);
  assert.ok(await page.locator('.work.is-grid').count());
  await page.click('.view-btn'); await page.waitForTimeout(1800);
  assert.strictEqual(await page.locator('.work.is-grid').count(), 0);

  await page.locator('.card-link').nth(2).click(); await page.waitForTimeout(1500);
  assert.strictEqual(await page.locator('.case').isVisible(), true);
  assert.strictEqual(await page.evaluate(() => location.hash), '#festival-emec');
  await page.mouse.move(700, 500); await page.mouse.wheel(0, 1500); await page.waitForTimeout(800);
  assert.ok(await page.locator('.case-scroll').evaluate(el => el.scrollTop) > 0, 'case overlay does not scroll');
  await page.keyboard.press('Escape'); await page.waitForTimeout(1300);
  assert.strictEqual(await page.locator('.case').isHidden(), true);

  // About page: project index built from the data, same footer with the name, rows link to cases
  await page.goto(url + 'sobre-mi.html', { waitUntil: 'load' }); await page.waitForTimeout(2500);
  assert.strictEqual(await page.locator('.ab-projects a').count(), 14);
  assert.strictEqual(await page.locator('.ab-projects a').first().getAttribute('href'), 'proyectos.html#agromet');
  assert.strictEqual((await page.locator('.footer-name').textContent()).replace(/\s+/g, ' ').trim(), 'Ayoze Felipe');
  assert.ok(+(await page.locator('.transition').evaluate(el => el.getBoundingClientRect().bottom)) <= 0, 'intro curtain still down');

  // Shop: four pieces; the detail asks for a size before adding; the cart counts and writes the order email
  await page.goto(url + 'tienda.html', { waitUntil: 'load' }); await page.waitForTimeout(2500);
  assert.strictEqual(await page.locator('.shop-list .card').count(), 4);
  await page.locator('.card-link').nth(1).click(); await page.waitForTimeout(1500);
  assert.strictEqual(await page.evaluate(() => location.hash), '#camiseta-art');
  await page.click('.pd-add'); await page.waitForTimeout(400);
  assert.strictEqual(await page.locator('.cart').isHidden(), true, 'added without a size');
  await page.locator('.pd-sizes label').nth(1).click(); await page.click('.pd-add'); await page.waitForTimeout(1300);
  assert.strictEqual(await page.locator('.cart-count').textContent(), '1');
  assert.ok((await page.locator('.cart-go').getAttribute('href')).includes(encodeURIComponent('1 × Camiseta Art (Bichos · Talla M)')), 'order email');
  await page.keyboard.press('Escape'); await page.waitForTimeout(900);
  await page.keyboard.press('Escape'); await page.waitForTimeout(1200);
  assert.strictEqual(await page.locator('.pd').isHidden(), true);

  assert.deepStrictEqual(errors, []);
  console.log('smoke ok');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
