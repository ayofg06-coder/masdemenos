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
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(3000);

  assert.strictEqual(await page.locator('.card').count(), 14);
  assert.ok(await page.evaluate(() => document.fonts.check('500 20px Plain') && document.fonts.check('100 20px Plain')), 'Plain not loaded');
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
  assert.strictEqual(await page.locator('.ab-projects a').first().getAttribute('href'), 'index.html#agromet');
  const nameText = await page.locator('.footer-name').evaluate(el => [...el.childNodes].filter(n => !n.classList?.contains('footer-ghost')).map(n => n.textContent).join(''));
  assert.strictEqual(nameText.replace(/\s+/g, ' ').trim(), 'Ayoze Felipe');
  assert.strictEqual(await page.locator('.footer-name .footer-ghost[aria-hidden="true"]').count(), 2, 'glitch layers');
  assert.ok(+(await page.locator('.transition').evaluate(el => el.getBoundingClientRect().bottom)) <= 0, 'intro curtain still down');

  assert.deepStrictEqual(errors, []);
  console.log('smoke ok');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
