#!/usr/bin/env node
/**
 * Quantity breaks (2026-12-09): 6-11 / 12-23 / 24-49 / 50-99 / 100-149 /
 * 150-199 / 200+, for print and embroidery alike. The engine's first row still
 * starts at 5; the site sells printed pieces from 6 and labels it 6-11. This
 * fails if a page, a baked ladder or a control still names a break from the
 * 2026-12-08 set (5-11, 24-69, 70-149, 150-299, 300+) or an older one.
 *
 * Left out on purpose, and listed in KNOWN: worked examples whose quantities
 * land in a different break, which need new totals, not a new label.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond, detail) => { if (cond) pass++; else { fail++; console.log('  FAIL ' + name + (detail ? '  ' + detail : '')); } };

const OLD = /(?<![\d.$,@-])(?:5(?:-|–|&ndash;)11|10(?:-|–|&ndash;)24|24(?:-|–|&ndash;)69|25(?:-|–|&ndash;)49|70(?:-|–|&ndash;)149|100(?:-|–|&ndash;)(?:199|249)|150(?:-|–|&ndash;)299|(?:250|300)\+)(?!\d)/g;
const ALLOW = ['units of the same design', '(lifetime)', 'auto-detects qty ranges'];
const KNOWN = new Set(['industries/construction-workwear.html', 'industries/restaurant-hospitality-uniforms.html', 'industries/schools-sports-teams.html', 'industries/corporate-tech-swag.html', 'industries/charity-events-fundraisers.html', 'guides/construction-crew-cost.html']);
const pages = [
  ...readdirSync(ROOT).filter((f) => f.endsWith('.html')),
  ...readdirSync(join(ROOT, 'industries')).filter((f) => f.endsWith('.html')).map((f) => 'industries/' + f),
  ...readdirSync(join(ROOT, 'guides')).filter((f) => f.endsWith('.html')).map((f) => 'guides/' + f),
];
const stale = [];
for (const f of pages) {
  if (KNOWN.has(f)) continue;
  const lines = read(f).split('\n');
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|<!--)/.test(line)) return;                // history notes
    for (const m of line.matchAll(OLD)) {
      const ctx = line.slice(Math.max(0, m.index - 60), m.index + 60);
      if (ALLOW.some((a) => ctx.includes(a))) continue;
      stale.push(f + ':' + (i + 1) + ' ' + m[0]);
    }
  });
}
ok('P1 no page names an old break', stale.length === 0, stale.slice(0, 12).join(' | '));

const specs = [];
for (const f of pages) for (const m of read(f).matchAll(/data-sp-price="[a-z_]+@(\d+)"/g)) if (![6, 12, 24, 50, 100, 150, 200].includes(Number(m[1]))) specs.push(f + ' @' + m[1]);
ok('P2 every baked price cell probes a break floor', specs.length === 0, specs.slice(0, 8).join(' | '));

const comp = read('components.js'), cat = read('catalog.js'), quote = read('quote.js'), gap = read('get-a-price.js'), home = read('index.html'), catHtml = read('catalog.html');
const WANT = '5,11|12,23|24,49|50,99|100,149|150,199|200,99999';
const ladders = [...comp.matchAll(/"([a-z_]+)":(\[\[1,4,[^\n]+\]\])/g)];
ok('C1 every baked ladder in components.js has the seven breaks', ladders.length >= 10 && ladders.every((m) => JSON.parse(m[2]).slice(1).map((r) => r[0] + ',' + r[1]).join('|') === WANT), String(ladders.length));
const homeLadders = [...home.matchAll(/^\s+(tshirt|hoodie|longsleeve|cap):\s*(\[\[1,4,.+\]\]),?\s*$/gm)];
ok('C2 and so does the homepage fallback', homeLadders.length === 4 && homeLadders.every((m) => JSON.parse(m[2]).slice(1).map((r) => r[0] + ',' + r[1]).join('|') === WANT), String(homeLadders.length));
ok('C3 the catalogue quantity stops', /const QTY_TIERS = \[1, 6, 12, 24, 50, 100, 150, 200\];/.test(cat) && /var DMCZ_BREAKS = \[6, 12, 24, 50, 100, 150, 200\];/.test(cat));
const stops = [...catHtml.matchAll(/class="qty-tier" data-qty="(\d+)"/g)].map((m) => m[1]).join();
ok('C4 the catalogue buttons', stops === '1,6,12,24,50,100,150,200', stops);
ok('C5 the fr catalogue buttons', [...read('fr/catalog.html').matchAll(/class="qty-tier" data-qty="(\d+)"/g)].map((m) => m[1]).join() === '1,6,12,24,50,100,150,200');
ok('C6 the homepage picker and its rules', /BAND_MIN=\{b6:6,b12:12,b24:24,b50:50,b100:100,b150:150,b200:200\}/.test(home) && /BAND_MAX=\{b6:11,b12:23,b24:49,b50:99,b100:149,b150:199,b200:null\}/.test(home) && ['b6', 'b12', 'b24', 'b50', 'b100', 'b150', 'b200'].every((b) => home.includes('value="' + b + '"')));
ok('C7 the quote page still takes an old band id from a saved link', /'b5', 'b10', 'b25', 'b70', 'b300'\]/.test(quote) && /id: 'b200', label: '200\+'/.test(quote) && /id: 'b6',   label: '6–11'/.test(quote));
ok('C8 the ad form bands start at 12', /label: '12-23', min: 12, max: 23/.test(gap) && /label: '150\+', min: 150, max: null/.test(gap) && !/min: [56],/.test(gap));
ok('C9 the homepage slider stops are the breaks', [6, 12, 24, 50, 100, 150, 200].every((q) => new RegExp('qty: ' + q + '\\s').test(home)) && !/qty: (70|300|500)\s/.test(home));
ok('C10 a band that straddles the minimum starts at the minimum', /var lo = Math\.max\(t\.min, _floor\);/.test(quote) && /var lo = Math\.max\(r\[0\], Math\.min\(minFor\(g\), r\[1\]\)\);/.test(comp));
ok('C11 the printed minimum is 6 until the registry answers', /window\.SP_MIN_PRINTED = 6;/.test(comp) && /window\.SP_MIN_ORDER = 6;/.test(comp));
const gen = read('scripts/generate-product-pages.mjs');
ok('G1 product pages are priced at 6, 50 and 200', /for \(const qty of \[6, 50, 200\]\)/.test(gen) && /at 200 or more\./.test(gen) && !/at (250|300)/.test(gen.replace(/\/\/.*$/gm, '')));
const sample = readdirSync(join(ROOT, 'p')).slice(0, 400).map((d) => { try { return read('p/' + d + '/index.html'); } catch { return ''; } }).join('\n');
ok('G2 and no generated page still names an old stop', !/at (250|300)(\+| or more)|at 70 pieces and|at 5 pieces/.test(sample));

console.log(`check-tier-breaks: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
