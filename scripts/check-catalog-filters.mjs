#!/usr/bin/env node
/**
 * Catalogue filter panel (2026-12-08). Picking a garment type or a brand in the
 * panel did nothing: both handlers only changed state, and the Apply button
 * that used to commit them was removed when filters went live. The panel also
 * built its type and brand lists from the 25 cards on screen, and its brand
 * labels were not the values the search filters on.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const js = readFileSync(join(ROOT, 'catalog.js'), 'utf8'), html = readFileSync(join(ROOT, 'catalog.html'), 'utf8');
let pass = 0, fail = 0;
const ok = (n, c) => { if (c) pass++; else { fail++; console.log('  FAIL ' + n); } };
const body = (name) => { const i = js.indexOf('function ' + name + '('); return i < 0 ? '' : js.slice(i, js.indexOf('\n  }', i)); };
ok('F1 a garment type commits', /commitFilters\(\)/.test(body('toggleType')) && /renderFilterPanel\(\)/.test(body('toggleType')));
ok('F2 a brand commits', /commitFilters\(\)/.test(body('toggleBrand')));
ok('F3 both are reachable from the inline handlers', /window\.toggleType = toggleType; window\.toggleBrand = toggleBrand;/.test(js));
const handlers = [...js.matchAll(/on(?:click|change|input)="([^"]+)"/g)].map((m) => m[1]).filter((h) => /state\.filters\.|toggle(Type|Brand|Color|Gender|Fabric|Weight|Size)\(/.test(h));
const dead = handlers.filter((h) => /state\.filters\.[a-zA-Z]+ = /.test(h) && !/commitFilters|resetAndFetch/.test(h));
ok('F4 every inline control that sets a filter also commits it', handlers.length >= 6 && dead.length === 0);
ok('F5 the lists come from the search facets', /category_effective/.test(body('renderFilterPanel') + js.slice(js.indexOf('function renderFilterPanel('), js.indexOf('body.innerHTML = `', js.indexOf('function renderFilterPanel(')))) && /_brandFacetAll/.test(js) && /_typeFacetAll/.test(js));
ok('F6 the open panel is redrawn after each search', /classList\.contains\('open'\)\) \{[\s\S]{0,400}renderFilterPanel\(\)/.test(js));
ok('F8 a filter tapped while a search is loading is not dropped', /if \(state\.loading\) state\._again = true;/.test(js) && /if \(state\._again\) \{ state\._again = false; resetAndFetch\(\); \}/.test(js));
ok('F7 there is no Apply button to forget', !/onclick="applyFilters\(\)"/.test(html + js));
ok('H1 the line under the catalogue heading is gone', !/priced live at your quantity/.test(html) && /<p hidden><\/p>/.test(html));
ok('H2 /popular still shows its own line', /p\.hidden = false; p\.setAttribute\('data-i18n', 'pop\.hero\.p'\)/.test(js));
console.log(`check-catalog-filters: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
