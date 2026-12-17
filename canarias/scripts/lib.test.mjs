import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { haversine, lineLength, stitch, resample, simplify, decodePNG, terrarium, climb, mide, difficulty, encode, decode, islandOf } from './lib.mjs';

test('haversine: 1° of latitude ≈ 111 km', () => {
  assert.ok(Math.abs(haversine([-16, 28], [-16, 29]) - 111195) < 50);
});

test('stitch joins reversed and unordered ways, splits gaps', () => {
  const a = [[0, 0], [0, 0.001]], b = [[0, 0.002], [0, 0.001]], c = [[0, 0.002], [0, 0.003]], far = [[1, 1], [1, 1.001]];
  assert.deepEqual(stitch([a, b, c]), [[[0, 0], [0, 0.001], [0, 0.002], [0, 0.003]]]);
  assert.deepEqual(stitch([b, a]), [[[0, 0.002], [0, 0.001], [0, 0]]]); // first way flipped to meet the second
  assert.equal(stitch([a, far]).length, 2);
  assert.deepEqual(stitch([a, c, b]), [[[0, 0], [0, 0.001], [0, 0.002], [0, 0.003]]]); // out of order
});

test('resample keeps ends and spacing', () => {
  const line = [[-16, 28], [-16, 28.01]], pts = resample(line, 100);
  assert.deepEqual(pts[0], line[0]);
  assert.deepEqual(pts.at(-1), line[1]);
  assert.ok(Math.abs(lineLength(pts) - lineLength(line)) < 1);
  assert.ok(Math.abs(haversine(pts[1], pts[2]) - 100) < 0.5);
});

test('simplify drops collinear points, keeps corners', () => {
  const line = [[-16, 28], [-16, 28.001], [-16, 28.002], [-15.99, 28.002]];
  assert.deepEqual(simplify(line, 5), [line[0], line[2], line[3]]);
  const hill = [[-16, 28, 0], [-16, 28.001, 30], [-16, 28.002, 0]]; // straight in plan, 30 m bump in profile
  assert.equal(simplify(hill, 5).length, 3);
  assert.equal(simplify(hill.map(([x, y]) => [x, y]), 5).length, 2);
  const loop = [[-16, 28], [-16, 28.01], [-15.99, 28.01], [-16, 28]]; // circular route: start = end
  assert.deepEqual(simplify(loop, 5), loop);
});

test('climb ignores noise below the threshold', () => {
  assert.deepEqual(climb([100, 102, 99, 101, 100, 150, 148, 120]), { up: 50, down: 30 });
});

test('MIDE time and effort', () => {
  assert.deepEqual(mide(8, 0, 0), { minutes: 120, effort: 2 }); // flat: 4 km/h
  assert.deepEqual(mide(10, 800, 800), { minutes: 275, effort: 3 }); // V = 2 + 1.33 h, H = 2.5 h → 3.33 + 1.25
});

test('difficulty: effort sets the base, steep slopes add one', () => {
  assert.equal(difficulty(2, 8, 200, 200), 1);
  assert.equal(difficulty(2, 4, 400, 400), 2); // 200 m/km
  assert.equal(difficulty(5, 30, 3000, 3000), 4); // capped
});

test('polyline encode/decode round-trip, incl. 3 dims and negatives', () => {
  const pts = [[-16.12345, 28.54321], [-16.12, 28.5], [-17.99999, 27.70001]];
  assert.deepEqual(decode(encode(pts, [1e5, 1e5]), [1e5, 1e5]), pts);
  assert.equal(encode([[38.5, -120.2], [40.7, -120.95], [43.252, -126.453]], [1e5, 1e5]), '_p~iF~ps|U_ulLnnqC_mqNvxq`@'); // Google's reference example
  const e = [[-16.1, 28.5, 0], [-16.2, 28.6, 2500], [-16.2, 28.6, -3]];
  assert.deepEqual(decode(encode(e, [1e5, 1e5, 1]), [1e5, 1e5, 1]), e);
});

test('decodePNG + terrarium decode a synthetic RGB tile with every filter type', () => {
  const w = 256, h = 256, rows = [];
  const ele = (x, y) => 1000 + x + y; // metres
  const rgb = (x, y) => { const v = ele(x, y) + 32768; return [v >> 8, v & 255, 0]; };
  for (let y = 0; y < h; y++) {
    const f = y % 5, row = [f];
    for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {
      const cur = rgb(x, y)[c], a = x ? rgb(x - 1, y)[c] : 0, b = y ? rgb(x, y - 1)[c] : 0, cc = x && y ? rgb(x - 1, y - 1)[c] : 0;
      const p = a + b - cc, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - cc);
      const pred = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : cc][f];
      row.push((cur - pred) & 255);
    }
    rows.push(...row);
  }
  const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length); b.write(type, 4, 'ascii'); data.copy(b, 8); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.from(rows))), chunk('IEND', Buffer.alloc(0))]);
  const t = decodePNG(png);
  assert.equal(t.w, 256);
  // z0 tile covers the world; the pixel centre (100.5, 50.5) maps to lon/lat below
  const sample = terrarium(() => t, 0);
  const lon = 100.5 / 256 * 360 - 180, lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * 50.5 / 256))) * 180 / Math.PI;
  assert.ok(Math.abs(sample([lon, lat]) - ele(100, 50)) < 1e-6);
});

test('islandOf', () => {
  assert.equal(islandOf([-16.16, 28.57]), 'TF'); // Chamorga
  assert.equal(islandOf([-13.50, 29.25]), 'GR'); // La Graciosa, not Lanzarote
  assert.equal(islandOf([-15.0, 28.0]), null); // sea
});
