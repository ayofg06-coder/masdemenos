#!/usr/bin/env node
// Builds data/trails.js from OpenStreetMap hiking relations (Overpass) and Terrarium elevation tiles (AWS Open Data).
// Downloads are cached in .cache/, so a rebuild only refetches when that folder is deleted.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { lineLength, haversine, stitch, resample, simplify, decodePNG, terrarium, tileXY, climb, mide, difficulty, encode, islandOf, ISLANDS } from './lib.mjs';

const ROOT = new URL('..', import.meta.url).pathname, CACHE = ROOT + '.cache/';
const OVERPASS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter'];
const BBOX = '27.6,-18.2,29.5,-13.3', Z = 12, STEP = 20, BATCH = 50;
const MAIN_ROLES = new Set(['', 'main', 'forward', 'route']); // skip alternative, excursion, approach, backward…
const UA = { 'User-Agent': 'canarias-trails-build/1.0 (static site generator)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function cached(name, get) {
  const f = CACHE + name;
  if (existsSync(f)) return readFile(f);
  const b = await get();
  await writeFile(f, b);
  return b;
}

async function overpass(query) {
  for (let attempt = 0; attempt < 4; attempt++) for (const url of OVERPASS) {
    try {
      const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: query }), headers: UA });
      const b = Buffer.from(await r.arrayBuffer());
      if (r.ok && b[0] === 0x7b && !/"remark":\s*"runtime error/.test(b.subarray(0, 2000).toString())) return b;
      console.warn(`  ${url} → ${r.status}`);
    } catch (e) { console.warn(`  ${url} → ${e.message}`); }
    await sleep(4000 * (attempt + 1));
  }
  throw Error('Overpass unavailable');
}

async function tile(x, y) {
  return cached(`terrarium/${Z}-${x}-${y}.png`, async () => {
    for (let attempt = 0; ; attempt++) {
      const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`, { headers: UA });
      if (r.ok) return Buffer.from(await r.arrayBuffer());
      if (attempt === 2) throw Error(`tile ${x}/${y}: HTTP ${r.status}`);
      await sleep(2000);
    }
  });
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
}

const clean = s => s?.replace(/\s+/g, ' ').trim() || undefined;
const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d;
const NET = { iwn: 'GR', nwn: 'GR', rwn: 'PR', lwn: 'SL' };

await mkdir(CACHE + 'terrarium', { recursive: true });
await mkdir(ROOT + 'data', { recursive: true });

console.log('1/4 OpenStreetMap: hiking routes in the Canary Islands');
const ids = JSON.parse(await cached('overpass-ids.json', () => overpass(`[out:json][timeout:180];relation["type"="route"]["route"="hiking"](${BBOX});out ids;`)))
  .elements.map(e => e.id).sort((a, b) => a - b);
const rels = [];
for (let i = 0; i < ids.length; i += BATCH) {
  const chunk = ids.slice(i, i + BATCH);
  process.stdout.write(`  geometry ${i + chunk.length}/${ids.length}\r`);
  const json = await cached(`overpass-${chunk[0]}-${chunk.length}.json`, () => overpass(`[out:json][timeout:170];relation(id:${chunk.join(',')});out geom;`));
  rels.push(...JSON.parse(json).elements);
}
console.log(`\n  ${rels.length} relations`);

console.log('2/4 Stitching ways into lines');
const trails = [];
const skipped = { noName: 0, short: 0, outside: 0 };
for (const rel of rels) {
  const t = rel.tags || {};
  const ways = (rel.members || []).filter(m => m.type === 'way' && MAIN_ROLES.has(m.role) && m.geometry)
    .map(m => m.geometry.filter(Boolean).map(p => [p.lon, p.lat]));
  const parts = stitch(ways).filter(p => lineLength(p) > 30);
  const length = parts.reduce((s, p) => s + lineLength(p), 0);
  const name = clean(t.name) || clean(t['name:es']) || (t.from && t.to ? `${clean(t.from)} – ${clean(t.to)}` : null);
  if (!name && !t.ref) { skipped.noName++; continue; }
  if (length < 500) { skipped.short++; continue; }
  const longest = parts.reduce((a, b) => lineLength(b) > lineLength(a) ? b : a);
  const island = islandOf(longest[0]) || islandOf(longest[longest.length >> 1]);
  if (!island) { skipped.outside++; continue; }
  trails.push({ rel, t, name: name || clean(t.ref), island, parts: parts.map(p => resample(p, STEP)) });
}
console.log(`  ${trails.length} trails kept, skipped: ${JSON.stringify(skipped)}`);

console.log('3/4 Elevation tiles (Terrarium z12)');
const need = new Set();
for (const { parts } of trails) for (const part of parts) for (const p of part) {
  const [tx, ty] = tileXY(p, Z);
  for (const X of [tx * 256 - 0.5, tx * 256 + 0.5]) for (const Y of [ty * 256 - 0.5, ty * 256 + 0.5]) need.add(`${Math.floor(X / 256)}/${Math.floor(Y / 256)}`);
}
let done = 0;
await pool([...need], 16, async k => { const [x, y] = k.split('/'); await tile(x, y); process.stdout.write(`  ${++done}/${need.size}\r`); });
const decoded = new Map();
const ele = terrarium((z, x, y) => {
  const k = `${x}/${y}`;
  if (!decoded.has(k)) decoded.set(k, decodePNG(readFileSync(`${CACHE}terrarium/${Z}-${x}-${y}.png`)));
  return decoded.get(k);
}, Z);

console.log('\n4/4 Stats and encoding');
const items = trails.map(({ rel, t, name, island, parts }) => {
  const withEle = parts.map(part => part.map(p => [p[0], p[1], Math.max(0, ele(p))]));
  const km = parts.reduce((s, p) => s + lineLength(p), 0) / 1000;
  const c = withEle.map(p => climb(p.map(q => q[2]))).reduce((a, b) => ({ up: a.up + b.up, down: a.down + b.down }));
  const all = withEle.flat().map(p => p[2]);
  const { minutes, effort } = mide(km, c.up, c.down);
  const first = withEle[0][0], last = withEle.at(-1).at(-1);
  const lons = withEle.flat().map(p => p[0]), lats = withEle.flat().map(p => p[1]);
  return {
    id: rel.id,
    name,
    ref: clean(t.ref),
    net: NET[t.network] || null,
    island,
    km: round(km, 1),
    up: c.up,
    down: c.down,
    max: Math.round(Math.max(...all)),
    min: Math.round(Math.min(...all)),
    minutes,
    effort,
    difficulty: difficulty(effort, km, c.up, c.down),
    loop: t.roundtrip === 'yes' || haversine(first, last) < 250,
    from: clean(t.from),
    to: clean(t.to),
    desc: clean(t['description:es'] || t.description),
    descEn: clean(t['description:en']),
    web: /^https?:\/\//.test(t.website || '') ? t.website : undefined,
    operator: clean(t.operator),
    officialKm: (d => d > 300 ? d / 1000 : d)(parseFloat(String(t.distance || '').replace(',', '.'))) || undefined, // some mappers write metres
    bbox: [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)].map(v => round(v, 5)),
    geom: withEle.map(p => encode(simplify(p, 4), [1e5, 1e5, 1])),
  };
}).sort((a, b) => a.island.localeCompare(b.island) || a.name.localeCompare(b.name, 'es'));

const out = { built: new Date().toISOString().slice(0, 10), islands: ISLANDS.map(([code, name, bbox]) => ({ code, name, bbox })), items };
await writeFile(ROOT + 'data/trails.js', `// Generated by scripts/build-data.mjs — trail data © OpenStreetMap contributors (ODbL), elevation: Terrarium tiles (AWS Open Data)\nwindow.TRAILS = ${JSON.stringify(out)};\n`);
const counts = Object.fromEntries(ISLANDS.map(([c]) => [c, items.filter(i => i.island === c).length]));
console.log(`  ${items.length} trails → data/trails.js (${(JSON.stringify(out).length / 1024).toFixed(0)} KB)`, counts);
