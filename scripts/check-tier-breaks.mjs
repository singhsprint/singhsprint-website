#!/usr/bin/env node
/**
 * Quantity breaks (2026-12-08): 5-11 / 12-23 / 24-69 / 70-149 / 150-299 / 300+,
 * the embroidery contractor's breaks, for print and embroidery alike. Only the
 * edges moved. This fails if a page, a baked ladder or a control still names an
 * old break (10-24, 25-49, 50-99, 100-199, 100-249, 200+, 250+).
 *
 * Left out on purpose, and listed in KNOWN: worked examples whose quantities
 * now land in a different break, which need new totals, not a new label.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond, detail) => { if (cond) pass++; else { fail++; console.log('  FAIL ' + name + (detail ? '  ' + detail : '')); } };

const OLD = /(?<![\d.$,@-])(?:10(?:-|–|&ndash;)24|25(?:-|–|&ndash;)49|50(?:-|–|&ndash;)99|100(?:-|–|&ndash;)(?:199|249)|(?:200|250)\+)(?!\d)/g;
const ALLOW = ['units of the same design', '(lifetime)', 'auto-detects qty ranges'];
const KNOWN = new Set(['industries/construction-workwear.html', 'industries/restaurant-hospitality-uniforms.html', 'industries/schools-sports-teams.html', 'guides/construction-crew-cost.html']);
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
for (const f of pages) for (const m of read(f).matchAll(/data-sp-price="[a-z_]+@(\d+)"/g)) if (![5, 12, 24, 70, 150, 300].includes(Number(m[1]))) specs.push(f + ' @' + m[1]);
ok('P2 every baked price cell probes a break floor', specs.length === 0, specs.slice(0, 8).join(' | '));

const comp = read('components.js'), cat = read('catalog.js'), quote = read('quote.js'), gap = read('get-a-price.js'), home = read('index.html'), catHtml = read('catalog.html');
const WANT = '5,11|12,23|24,69|70,149|150,299|300,99999';
const ladders = [...comp.matchAll(/"([a-z_]+)":(\[\[1,4,[^\n]+\]\])/g)];
ok('C1 every baked ladder in components.js has the six breaks', ladders.length >= 10 && ladders.every((m) => JSON.parse(m[2]).slice(1).map((r) => r[0] + ',' + r[1]).join('|') === WANT), String(ladders.length));
const homeLadders = [...home.matchAll(/^\s+(tshirt|hoodie|longsleeve|cap):\s*(\[\[1,4,.+\]\]),?\s*$/gm)];
ok('C2 and so does the homepage fallback', homeLadders.length === 4 && homeLadders.every((m) => JSON.parse(m[2]).slice(1).map((r) => r[0] + ',' + r[1]).join('|') === WANT), String(homeLadders.length));
ok('C3 the catalogue quantity stops', /const QTY_TIERS = \[1, 5, 12, 24, 70, 150, 300\];/.test(cat) && /var DMCZ_BREAKS = \[5, 12, 24, 70, 150, 300\];/.test(cat));
const stops = [...catHtml.matchAll(/class="qty-tier" data-qty="(\d+)"/g)].map((m) => m[1]).join();
ok('C4 the catalogue buttons', stops === '1,5,12,24,70,150,300', stops);
ok('C5 the fr catalogue buttons', [...read('fr/catalog.html').matchAll(/class="qty-tier" data-qty="(\d+)"/g)].map((m) => m[1]).join() === '1,5,12,24,70,150,300');
ok('C6 the homepage picker and its rules', /BAND_MIN=\{b5:5,b12:12,b24:24,b70:70,b150:150,b300:300\}/.test(home) && /BAND_MAX=\{b5:11,b12:23,b24:69,b70:149,b150:299,b300:null\}/.test(home) && ['b12', 'b24', 'b70', 'b150', 'b300'].every((b) => home.includes('value="' + b + '"')));
ok('C7 the quote page still takes an old band id from a saved link', /'b10', 'b25', 'b50', 'b100', 'b200'\]/.test(quote) && /id: 'b300', label: '300\+'/.test(quote));
ok('C8 the ad form bands', /label: '5-11', min: 5, max: 11/.test(gap) && /label: '150\+', min: 150, max: null/.test(gap));
ok('C9 the homepage slider stops', /qty: 12 /.test(home) && /qty: 300 /.test(home) && !/\{ pos: 50,\s+qty: 50\s+\}/.test(home));
const gen = read('scripts/generate-product-pages.mjs');
ok('G1 product pages are priced at 5, 70 and 300', /for \(const qty of \[5, 70, 300\]\)/.test(gen) && /at 300 or more\./.test(gen) && !/at 250/.test(gen.replace(/\/\/.*$/gm, '')));
const sample = readdirSync(join(ROOT, 'p')).slice(0, 400).map((d) => { try { return read('p/' + d + '/index.html'); } catch { return ''; } }).join('\n');
ok('G2 and no generated page still says 250', !/at 250(\+| or more)|at 50 pieces and/.test(sample));

console.log(`check-tier-breaks: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
