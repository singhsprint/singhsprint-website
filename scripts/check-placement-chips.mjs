/**
 * check-placement-chips.mjs
 *
 * The placement chip prices (catalogue configurator and cart rows) come from
 * the pricing engine, never from numbers kept on this site (owner, 2026-12-08).
 *
 * The configurator showed Left Chest -$5 / Left Sleeve +$10 on an embroidered
 * ATCF6700 at 24 while the cart charged $37.95 and $43.95. The cart picker
 * carried its own copy of the size matrix (Full Front +$3, Back +$4). Both now
 * ask /api/pricing/placement-deltas, which prices the selection each chip
 * would make through the engine checkout uses.
 *
 *   node scripts/check-placement-chips.mjs
 */
import { readFileSync } from 'node:fs'

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
const catalog = read('catalog.js')
const quote = read('quote.js')
let pass = 0, fail = 0
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log(`  FAIL ${name}`) } }
const code = (s) => s.split('\n').filter((l) => !/^\s*(\/\/|\*)/.test(l)).join('\n')

ok('C1 configurator asks the engine for every chip in one request', /\/api\/pricing\/placement-deltas/.test(catalog) && /candidates: ids/.test(catalog))
ok('C2 configurator no longer reads the fixed placement summary', !/placement-summary/.test(code(catalog)))
ok('C3 no per-side rate or delta maths left in the configurator', !/side_add|dmczChipCostAbs|dmczCheapestSibling|dmczEmbMult|dmczDecoDelta/.test(code(catalog)))
ok('C4 chip requests are debounced and keyed by selection, qty, colour and method',
  /setTimeout\(function \(\) \{\s*fetch\('https:\/\/singhsprint-crm\.vercel\.app\/api\/pricing\/placement-deltas'/.test(catalog)
  && /selected: _dmczState\.placements\.slice\(\)/.test(catalog) && /qty: dmczCurrentQty\(\)/.test(catalog) && /color_id: color\.color_id/.test(catalog))
ok('C5 the chips repaint whenever the placements render', /host\.innerHTML = html;\s*dmczLoadDeltas\(\);/.test(catalog))
ok('C6 the base chip reads Included', /hint === 'Included'/.test(catalog))
ok('C7 the inside neck tag sits in its own Add-ons row', !/label: 'Inside neck'/.test(catalog) && (catalog.match(/\{ label: 'Add-ons', ids: \['neck-tag'\] \}/g) || []).length >= 6)
ok('C8 and says it is printed, not stitched', /'neck-tag':[^\n]*desc: 'Printed inside the collar, not stitched'/.test(catalog))
ok('C9 cart picker has no copy of the size matrix', !/DTF_PLACEMENT_SURCHARGE_CAD|placementSurchargeFor/.test(code(quote)))
ok('C10 cart chips come from the engine', /\/api\/pricing\/placement-deltas/.test(quote) && /spRowChipLabel\(idx, p\)/.test(quote) && /spRowChipLabel\(idx, id\)/.test(quote))
ok('C11 no hard-coded "+$N" placement badges', !/['"]\+\$['"]\s*\+\s*surcharge/.test(quote))

console.log(`check-placement-chips: ${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
