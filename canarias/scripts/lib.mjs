// Pure helpers for build-data.mjs: geometry, elevation (Terrarium PNG tiles), trail stats, encoding.
import { inflateSync } from 'node:zlib';

const R = 6371008.8;
const rad = d => d * Math.PI / 180;

/** Great-circle distance in metres between [lon, lat] points. */
export function haversine([lon1, lat1], [lon2, lat2]) {
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const lineLength = line => line.reduce((s, p, i) => i ? s + haversine(line[i - 1], p) : 0, 0);

/**
 * Join a relation's member ways (arrays of [lon, lat]) into as few continuous lines as possible,
 * keeping member order and flipping ways whose ends meet the other way round.
 */
export function stitch(ways, tol = 15) {
  const near = (a, b) => haversine(a, b) <= tol;
  const parts = [];
  let cur = null, single = false;
  for (const w of ways) {
    if (w.length < 2) continue;
    if (!cur) { cur = [...w]; single = true; continue; }
    if (single && !near(cur.at(-1), w[0]) && !near(cur.at(-1), w.at(-1)) && (near(cur[0], w[0]) || near(cur[0], w.at(-1)))) cur.reverse();
    if (near(cur.at(-1), w[0])) cur.push(...w.slice(1));
    else if (near(cur.at(-1), w.at(-1))) cur.push(...w.slice(0, -1).reverse());
    else { parts.push(cur); cur = [...w]; single = true; continue; }
    single = false;
  }
  if (cur) parts.push(cur);
  // second pass: members are often listed out of order, so join any two parts whose ends touch
  for (let merged = true; merged;) {
    merged = false;
    for (let i = 0; i < parts.length && !merged; i++) for (let j = i + 1; j < parts.length && !merged; j++) {
      const a = parts[i], b = parts[j];
      const joined = near(a.at(-1), b[0]) ? [...a, ...b.slice(1)]
        : near(a.at(-1), b.at(-1)) ? [...a, ...b.slice(0, -1).reverse()]
        : near(a[0], b.at(-1)) ? [...b, ...a.slice(1)]
        : near(a[0], b[0]) ? [...b.slice().reverse(), ...a.slice(1)] : null;
      if (joined) { parts.splice(j, 1); parts[i] = joined; merged = true; }
    }
  }
  return parts;
}

/** Points every `step` metres along a line (first and last point included). */
export function resample(line, step) {
  const out = [line[0]];
  let carry = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], seg = haversine(a, b);
    let d = step - carry;
    while (d <= seg) {
      const t = d / seg;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      d += step;
    }
    carry = seg - (d - step);
  }
  if (haversine(out.at(-1), line.at(-1)) > 0.5) out.push(line.at(-1));
  return out;
}

/**
 * Douglas–Peucker simplification with a tolerance in metres (local equirectangular projection).
 * Points may carry elevation as a 3rd value: it counts as a 3rd axis, so profile bumps on straight stretches survive.
 */
export function simplify(line, tol) {
  if (line.length < 3) return line;
  const k = Math.cos(rad(line[0][1])) * 111320, m = 110540;
  const P = line.map(([lon, lat, z = 0]) => [lon * k, lat * m, z]);
  const keep = new Uint8Array(line.length); keep[0] = keep[line.length - 1] = 1;
  const stack = [[0, line.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    const S = P[s], u = P[e].map((v, j) => v - S[j]), L = Math.hypot(...u);
    let max = 0, idx = -1;
    for (let i = s + 1; i < e; i++) {
      const w = P[i].map((v, j) => v - S[j]); // distance to the line S→E = |w × u| / |u|
      const d = L ? Math.hypot(w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]) / L
        : Math.hypot(...w); // closed loop (start = end): distance to that point, or every loop collapses to nothing
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol) { keep[idx] = 1; stack.push([s, idx], [idx, e]); }
  }
  return line.filter((_, i) => keep[i]);
}

/** Minimal PNG decoder for 8-bit RGB/RGBA, non-interlaced images (what Terrarium tiles are). */
export function decodePNG(buf) {
  let pos = 8, w, h, ct;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('ascii', pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9];
      if (data[8] !== 8 || data[12] !== 0) throw Error('unsupported PNG (bit depth or interlace)');
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  const bpp = { 2: 3, 6: 4 }[ct];
  if (!bpp) throw Error('unsupported PNG colour type ' + ct);
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = y * (stride + 1) + 1, o = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[o + x - bpp] : 0, b = y ? px[o - stride + x] : 0, c = x >= bpp && y ? px[o - stride + x - bpp] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pred = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      px[o + x] = (raw[row + x] + pred) & 255;
    }
  }
  return { w, h, bpp, px };
}

/** Fractional Web-Mercator tile coordinates of a [lon, lat] point at zoom z. */
export function tileXY([lon, lat], z) {
  const n = 2 ** z, s = Math.sin(rad(lat));
  return [(lon + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
}

/** Elevation sampler over Terrarium tiles; getTile(z, x, y) must return a decoded PNG (sync, pre-fetched). */
export function terrarium(getTile, z) {
  const at = (X, Y) => {
    const t = getTile(z, Math.floor(X / 256), Math.floor(Y / 256));
    const i = ((Y % 256) * t.w + (X % 256)) * t.bpp;
    return t.px[i] * 256 + t.px[i + 1] + t.px[i + 2] / 256 - 32768;
  };
  return p => { // bilinear
    const [tx, ty] = tileXY(p, z), X = tx * 256 - 0.5, Y = ty * 256 - 0.5, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0;
    const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx, bot = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
    return top * (1 - fy) + bot * fy;
  };
}

/** Cumulative ascent/descent with a hysteresis threshold, which filters DEM noise. */
export function climb(ele, threshold = 4) {
  let up = 0, down = 0, ref = ele[0];
  for (const e of ele) {
    if (e - ref >= threshold) { up += e - ref; ref = e; }
    else if (ref - e >= threshold) { down += ref - e; ref = e; }
  }
  return { up: Math.round(up), down: Math.round(down) };
}

/** MIDE walking time in minutes (4 km/h flat, 400 m/h up, 600 m/h down) and its 1–5 effort grade. */
export function mide(km, up, down) {
  const H = km / 4, V = up / 400 + down / 600, h = Math.max(H, V) + Math.min(H, V) / 2;
  return { minutes: Math.round(h * 60), effort: h < 1 ? 1 : h < 3 ? 2 : h < 6 ? 3 : h < 10 ? 4 : 5 };
}

/** Google polyline encoding; factors scales each value of a point (e.g. [1e5, 1e5, 1] for lon, lat, metres). */
export function encode(points, factors) {
  let out = '';
  const last = factors.map(() => 0);
  for (const p of points) factors.forEach((f, d) => {
    const v = Math.round(p[d] * f);
    let n = v - last[d]; last[d] = v;
    n = n < 0 ? ~(n << 1) : n << 1;
    while (n >= 0x20) { out += String.fromCharCode((0x20 | (n & 0x1f)) + 63); n >>= 5; }
    out += String.fromCharCode(n + 63);
  });
  return out;
}

/** Inverse of encode (app.js carries a copy of this for the browser). */
export function decode(str, factors) {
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

/** Estimated difficulty 1–4 (easy … very hard) from MIDE effort, one step up when the average slope is steep. */
export const difficulty = (effort, km, up, down) => Math.min(4, [1, 1, 2, 3, 4][effort - 1] + ((up + down) / Math.max(km, 0.1) > 150 ? 1 : 0));

export const ISLANDS = [ // [code, name, [west, south, east, north]] — La Graciosa before Lanzarote, whose box covers it
  ['GR', 'La Graciosa', [-13.56, 29.21, -13.46, 29.30]],
  ['LZ', 'Lanzarote', [-13.90, 28.82, -13.40, 29.26]],
  ['FV', 'Fuerteventura', [-14.55, 28.02, -13.80, 28.78]],
  ['GC', 'Gran Canaria', [-15.86, 27.72, -15.33, 28.20]],
  ['TF', 'Tenerife', [-16.95, 27.98, -16.09, 28.61]],
  ['LG', 'La Gomera', [-17.37, 27.99, -17.07, 28.23]],
  ['LP', 'La Palma', [-18.03, 28.44, -17.69, 28.87]],
  ['EH', 'El Hierro', [-18.18, 27.61, -17.86, 27.87]],
];
export const islandOf = ([lon, lat]) => (ISLANDS.find(([, , [w, s, e, n]]) => lon >= w && lon <= e && lat >= s && lat <= n) || [null])[0];
