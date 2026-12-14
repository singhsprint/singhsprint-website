/**
 * check-site-minimums: the storefront minimums and samples (owner, 2026-12-07).
 *
 *   printed 5 / embroidered or mixed 10, per PRODUCT across colours and designs;
 *   one piece is a sample (is_sample), shown with no price, request checkout only.
 *
 * Replaces check-order-minimum.mjs, which pinned the per-ORDER minimum of
 * 2026-10-16 that this rule supersedes.
 *
 * Block A runs the SAME case table as the OS's scripts/pricing/check-site-
 * minimums.ts against this site's mirror (components.js, SP_SITE_MIN block):
 * change one, change both. Block B reads the pages to prove every quantity
 * control and both checkouts are wired to it.
 *
 * Run: node scripts/check-site-minimums.mjs
 */
import { readFileSync } from 'node:fs'

const ROOT = new URL('../', import.meta.url)
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8')
let pass = 0
const fails = []
const ok = (id, cond) => { if (cond) { pass++; console.log(`  ok  ${id}`) } else { fails.push(id); console.log(`FAIL  ${id}`) } }
const eq = (id, got, exp) => ok(id + (JSON.stringify(got) === JSON.stringify(exp) ? '' : `  (got ${JSON.stringify(got)}, expected ${JSON.stringify(exp)})`), JSON.stringify(got) === JSON.stringify(exp))

// ── A. The rule ───────────────────────────────────────────────────────────
const comp = read('components.js')
const m = /\/\/ ===== SP_SITE_MIN_START[^\n]*\n([\s\S]*?)\/\/ ===== SP_SITE_MIN_END/.exec(comp)
ok('A0 the rule block is in components.js between its markers', !!m)
const body = m ? m[1] : ''
ok('A0b …and it reads no page state', !/\bwindow\.|\bdocument\.|\bstate\./.test(body.replace(/\/\/.*$/gm, '')))
const R = new Function(body + '; return { spMinimumProblems, spSnapQty, spIsEmbroideredLine, spLineMinimum };')()
const P = (o) => ({ product_id: 'tee', placements: ['left-chest'], decoration_type: 'dtf', garment_type: 'tshirt', ...o })
const E = (o) => P({ decoration_type: 'embroidery', ...o })
const short = (lines) => R.spMinimumProblems(lines, 5, 10).map((p) => `${p.product_id}:${p.embroidered ? 'emb' : 'print'}:${p.pieces}/${p.min}`)
eq('A1 printed 2, 3, 4 refused', [2, 3, 4].map((q) => short([P({ qty: q })]).length), [1, 1, 1])
eq('A2 printed 5 accepted', short([P({ qty: 5 })]), [])
ok('A3 embroidered 2..9 refused', [2, 3, 4, 5, 6, 7, 8, 9].every((q) => short([E({ qty: q })]).length === 1))
eq('A4 embroidered 10 accepted', short([E({ qty: 10 })]), [])
eq('A5 mixed line needs 10', short([P({ qty: 6, decoration_type: 'mixed', placement_methods: { 'left-chest': 'embroidery', 'back-across': 'dtg' } })]), ['tee:emb:6/10'])
eq('A6 a cap is embroidered even when sent as print', short([P({ product_id: 'cap', garment_type: 'hat', qty: 6 })]), ['cap:emb:6/10'])
eq('A7 per product ACROSS colours: 3 white + 2 black = 5', short([P({ qty: 3, color_id: 'w' }), P({ qty: 2, color_id: 'b' })]), [])
eq('A8 across designs too', short([P({ qty: 3, design_path: 'a' }), P({ qty: 2, design_path: 'b' })]), [])
eq('A9 different products do not pool', short([P({ qty: 3 }), P({ product_id: 'hood', qty: 2 })]), ['tee:print:3/5', 'hood:print:2/5'])
eq('A10 printed and stitched lines of one product are two groups', short([P({ qty: 5 }), E({ qty: 5 })]), ['tee:emb:5/10'])
eq('A11 samples are not counted and not refused', short([P({ qty: 1, is_sample: true }), E({ product_id: 'hood', qty: 1, is_sample: true })]), [])
eq('A12 a sample does not top up a short run', short([P({ qty: 4 }), P({ qty: 1, is_sample: true })]), ['tee:print:4/5'])
eq('A13 a lone un-flagged 1 is short', short([P({ qty: 1 })]), ['tee:print:1/5'])
eq('A14 sizes win over qty', short([P({ qty: 5, sizes: { S: 2, M: 2 } })]), ['tee:print:4/5'])
eq('A15 BYO and jersey lines are exempt', short([P({ qty: 2, is_byo: true }), P({ qty: 3, is_jersey: true })]), [])
eq('A19 the minimums follow their arguments', R.spMinimumProblems([P({ qty: 6 })], 8, 12).length, 1)
eq('A20 a forgotten argument still means 6 / 12', [R.spLineMinimum(P({})), R.spLineMinimum(E({}))], [6, 12])
eq('A21 typed quantities: 1 is a sample, 3 goes to 5, 7 stays', [R.spSnapQty(1, 5), R.spSnapQty(3, 5), R.spSnapQty(7, 5), R.spSnapQty(0, 10)],
  [{ sample: true, qty: 1 }, { sample: false, qty: 5 }, { sample: false, qty: 7 }, { sample: true, qty: 1 }])

// ── B. Wiring ─────────────────────────────────────────────────────────────
const quote = read('quote.js'), cat = read('catalog.js'), lang = read('lang.js')
ok('B1 Pay refuses a cart with a sample and sends it to the request', /quote\.sample\.nocheckout/.test(quote) && /it\.is_sample === true; \}\)\) \{\s*alert\(spByoT\('quote\.sample\.nocheckout'/.test(quote))
ok('B2 Pay checks the per-product minimums', /window\.spMinimumProblems\(_cartNow\)/.test(quote))
ok('B3 the per-ORDER gate is gone from Pay', !/spOrderPieces < spMinOrder/.test(quote))
ok('B4 the request gate measures products, and a cart of samples can go out', /window\.spMinimumProblems\(_items\)\.length\) return true/.test(quote))
ok('B5 a cart with a sample hides Pay and shows the credit line', /if \(hasByo \|\| hasSample\)/.test(quote) && /spPaintSampleNote\(hasSample\)/.test(quote))
ok('B6 cart rows: Sample, then the minimum, then up', /function spSetRowQty/.test(quote) && /if \(n <= 1 && [^)]*spSamplesOn\(\)( && !spSingleBlankOf\(it\))?\) \{[\s\S]{0,600}is_sample: true/.test(quote))
ok('B7 a sample row fetches no price', /if \(it\.is_sample === true\) \{\s*var _sEl/.test(quote))
ok('B8 samples are out of the total and the piece count', /items = allItems\.filter\(function \(it\) \{ return !\(it && it\.is_sample === true\); \}\)/.test(quote) && /A sample is not a piece of an order/.test(quote))
ok('B9 samples never pool for a price band', /A sample is never priced and never pools/.test(quote))
ok('B10 the row price asks the server with the product\'s cart total', /&product_qty=/.test(quote) && /&product_qty=/.test(cat))
ok('B11 catalogue: 1 is a Sample with no price on the card', /if \(qty === 1\) \{\s*return `<strong data-i18n="cat\.card\.sample">/.test(cat))
// Singles (2026-12-14): 1-5 stays when singles are on (spUnderMinOk); otherwise 2-4 still goes up.
ok('B12 catalogue: a typed 2-4 goes to the printed minimum unless singles are on', /setQty\(spUnderMinOk\(n\) \? n : \(\(n <= 1 && spSamplesOnNow\(\)\) \? 1 : Math\.min\(10000, Math\.max\(catMinOrder\(\), n\)\)\)\)/.test(cat) && /function spUnderMinOk\(n\) \{ return \(n >= 1 && n <= 5 && !!spSinglesNow\(\)\) \|\| \(n === 1 && spSamplesOnNow\(\)\); \}/.test(cat))
ok('B13 catalogue: a one-piece add is a sample line, kept apart from real lines', /is_sample:\s*\(qty === 1 && spSamplesOnNow\(\) && !payload\.multi_colour && !payload\.is_single\) \? true : undefined/.test(cat) && /'sample' : ''/.test(cat))
ok('B14 the modal shows no price for a sample', /if \(ownQty === 1 && dmSampleOk\(\)\) \{[\s\S]{0,300}cat\.detail\.sample/.test(cat) && /function dmSampleOk\(\) \{ return spSamplesOnNow\(\) && !dmSingleCfg/.test(cat))
ok('B15 the credit line exists in English and French', /credited back when you order 25 or more of a similar item/.test(comp) && /crédités quand vous commandez 25 pièces ou plus/.test(comp))
for (const k of ['quote.sample.nocheckout', 'quote.cart.item.sample', 'cat.card.sample', 'cat.detail.sample', 'cat.qty.sample'])
  ok(`B16 ${k} has en and fr`, new RegExp(`'${k.replace(/\./g, '\\.')}': \\{ en: '(?:[^'\\\\]|\\\\.)+', fr: '(?:[^'\\\\]|\\\\.)+'`).test(lang))
ok('B17 no customer copy left says the minimum is per order', !/across the whole order|any items count|mixing items is fine/.test(lang))
ok('B18 the em dash stays out of the new sample copy', !/Sample[^']{0,120}—/.test(lang.split("Site minimums and samples")[1] || ''))

// ── Samples on/off (2026-12-07) ──────────────────────────────────────────
ok('S1 samples are off until the registry says on', /window\.SP_SAMPLES_ENABLED = false;/.test(comp) && /typeof j\.samples_enabled === 'boolean'/.test(comp))
ok('S2 the registry is not read from a cache that never expires', !/registry', \{ cache: 'force-cache' \}/.test(comp))
{
  // The page's snap, run both ways.
  const mk = (on) => { const window = { SP_SAMPLES_ENABLED: on }; window.spSamplesOn = () => window.SP_SAMPLES_ENABLED === true; const snap = (n, min) => { const r = R.spSnapQty(n, min); return (r.sample && !window.spSamplesOn()) ? { sample: false, qty: min } : r }; return snap }
  eq('S3 off: a typed 1 lands on the minimum; on: it is a sample', [mk(false)(1, 5), mk(false)(1, 10), mk(true)(1, 5)], [{ sample: false, qty: 5 }, { sample: false, qty: 10 }, { sample: true, qty: 1 }])
}
ok('S4 off: the 1 rung is hidden unless singles or samples are on, and a state under the minimum is lifted', /qty-tier\[data-qty="1"\]/.test(cat) && /var v = on \|\| singles;/.test(cat) && /if \(n < catMinOrder\(\) && !spUnderMinOk\(n\)/.test(cat))
ok('S5 off: the modal stepper stops at the minimum', /_cur <= _floor \? \(dmSampleOk\(\) \? 1 : _floor\)/.test(cat) && /\(n > 1 \|\| !dmSampleOk\(\)\) && n < floor/.test(cat))
ok('S6 off: no "Just a sample" on a cart row, and one size does not make a sample', /spSamplesOn\(\)( && !spSingleBlankOf\(it\))?\)\s*\n\s*\? '      <button type="button" onclick="spSetRowQty/.test(quote) && /sizeSum === 1 && it\.is_sample !== true && typeof window\.spSamplesOn/.test(quote))
ok('S7 off: the copy that offers a sample has a twin without it, EN and FR', ['quote.order.minqty.alert', 'cat.detail.meter.min', 'cat.cart.meter.item.cta', 'cat.detail.minprice', 'home.faq.a2'].every((k) => new RegExp("'" + k.replace(/\./g, '\\.') + "\\.nosample': \\{ en: '[^']*', fr: '").test(lang)) && !/\.nosample': \{ en: '[^}]*[Ss]ample/.test(lang))

// ── The page's wrappers must not call themselves (2026-12-08) ────────────
// components.js is a classic script: its top-level functions are window
// properties, so `window.spX = function () { return spX(...) }` recurses
// forever. Run the file's minimums section the way a browser does and call
// every wrapper.
{
  const vm = await import('node:vm')
  const from = comp.indexOf('window.SP_MIN_PRINTED = 6;'), to = comp.indexOf('// ===== SP_ORDER_METER_START')
  ok('W0 the minimums section is where it is expected', from > 0 && to > from)
  const sandbox = { document: { addEventListener() {}, dispatchEvent() {}, querySelectorAll() { return [] }, readyState: 'complete' }, CustomEvent: function () {} }
  sandbox.window = sandbox
  vm.createContext(sandbox)
  let threw = null
  try {
    vm.runInContext(comp.slice(from, to), sandbox)
    const line = { product_id: 'tee', qty: 3 }
    sandbox.__out = [sandbox.spMinimumProblems([line]).length, sandbox.spLineMinimum(line), sandbox.spSnapQty(3, 5).qty, sandbox.spSnapQty(1, 5).qty, typeof sandbox.spMinimumMessage(sandbox.spMinimumProblems([line]), 'en')]
  } catch (e) { threw = String(e).slice(0, 120) }
  eq('W1 every wrapper answers instead of calling itself', [threw, sandbox.__out], [null, [1, 6, 5, 5, 'string']])
}

console.log(`\n${pass} passed, ${fails.length} failed`)
if (fails.length) process.exit(1)
