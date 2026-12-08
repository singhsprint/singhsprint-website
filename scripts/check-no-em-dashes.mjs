#!/usr/bin/env node
/**
 * No em dashes anywhere a visitor can read (owner, 2026-12-08). Hyphens only.
 * Pages, the French mirror, product pages, and every string the scripts write.
 * Code comments are not checked.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BAD = /—|&mdash;|&#8212;|&#x2014;|\\u2014/;
const hits = [];
let pages = 0;
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    if (f === '.git' || f === 'node_modules' || f === '.vercel') continue;
    const p = join(dir, f), st = statSync(p);
    if (st.isDirectory()) { walk(p); continue; }
    if (!f.endsWith('.html')) continue;
    pages++;
    if (BAD.test(readFileSync(p, 'utf8'))) hits.push(p.slice(ROOT.length + 1));
  }
})(ROOT);
const code = (src) => src.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).map((l) => l.replace(/(?<![:'"`\\])\s\/\/\s.*$/, '')).join('\n');
for (const f of readdirSync(ROOT).filter((f) => f.endsWith('.js')).concat(['scripts/generate-product-pages.mjs', 'scripts/generate-fr-mirror.mjs'])) {
  if (BAD.test(code(readFileSync(join(ROOT, f), 'utf8')))) hits.push(f + ' (a string)');
}
if (BAD.test(readFileSync(join(ROOT, 'i18n/fr.json'), 'utf8'))) hits.push('i18n/fr.json');
console.log(`check-no-em-dashes: ${pages} pages, ${hits.length} with an em dash` + (hits.length ? '\n  ' + hits.slice(0, 20).join('\n  ') : ''));
process.exit(hits.length ? 1 : 0);
