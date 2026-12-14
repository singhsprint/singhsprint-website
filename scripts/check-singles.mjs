// Singles: orders of 1-5 pieces on the storefront (owner, 2026-12-14).
//   node scripts/check-singles.mjs
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

let pass = 0, fail = 0
const ok = (name, cond, got) => { if (cond) { pass++; console.log('  ok  ' + name) } else { fail++; console.log('  FAIL ' + name + (got !== undefined ? '  got: ' + JSON.stringify(got) : '')) } }
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

// Load singles.js in a sandbox with the OS's settings.
const SINGLES = {
  max_qty: 5, full_front_add: 5, back_adds: { 'back-top': 4, 'back-across': 6, 'back-full': 8 },
  placements: { chest: ['left-chest', 'full-front'], tote: ['bag-front'] }, back_placements: { chest: ['back-top', 'back-across', 'back-full'], tote: [] }, lead_days_in_stock_min: 2, lead_days_in_stock: 4, lead_days_other: 10, print_ready_fee: 10,
  products: [
    { product_id: 'tee', label: 'Comfort Colors 1717', garment: 'tshirt', print_area: 'chest', price_1: 44.95, price_2_5: 37.95, in_stock_color_ids: ['ivory', 'pepper', 'black'] },
    { product_id: 'tote', label: 'Q-Tees Q800', garment: 'tote', print_area: 'tote', price_1: 34.95, price_2_5: 29.95, in_stock_color_ids: [] },
  ],
}
const win = { SP_SINGLES: SINGLES }
const sandbox = { window: win, document: undefined, location: { pathname: '/catalog', search: '' }, console }
vm.createContext(sandbox)
vm.runInContext(read('singles.js'), sandbox)
const B = win.SP_SINGLES_BUILDER

console.log('A. the table')
ok('A1 the builder loads and reads the OS settings', !!B && B.on() && B.maxQty() === 5)
ok('A2 1717, 1, left chest: $44.95 (acceptance 1)', B.tablePrice(B.product('tee'), 1, 'left-chest') === 44.95)
ok('A3 1717, 2, full front: $42.95 each, so 2 x $42.95 + $10 = $95.90 (acceptance 2)', B.tablePrice(B.product('tee'), 2, 'full-front') === 42.95 && Math.round((42.95 * 2 + 10) * 100) / 100 === 95.9)
ok('A3b a back print alone is the single price ($44.95)', B.tablePrice(B.product('tee'), 1, ['back-across']) === 44.95)
ok('A3c left chest + across back: $44.95 + $6 = $50.95', B.tablePrice(B.product('tee'), 1, ['left-chest', 'back-across']) === 50.95)
ok('A3d 2-5, full front + full back: $37.95 + $5 + $8 = $50.95', B.tablePrice(B.product('tee'), 3, ['full-front', 'back-full']) === 50.95)
ok('A3e top back beside a front adds $4', B.tablePrice(B.product('tee'), 1, ['left-chest', 'back-top']) === 48.95)
ok('A4 the tote has no full front', B.tablePrice(B.product('tote'), 1, 'bag-front') === 34.95)
ok('A5 in stock ships in 2-4, other colours in 10', B.leadIn() === '2-4' && B.leadOther() === 10)
ok('A6 a product not in the table is not a single', B.product('gildan5000') === null)

console.log('B. the file check')
ok('B1 a 300 px logo is low resolution for a full front (11")', B._fileCheck({ width: 300, whiteBg: false }, 'full-front').lowRes === true)
ok('B2 a 600 px logo is fine on a left chest (3.5")', B._fileCheck({ width: 600, whiteBg: false }, 'left-chest').lowRes === false)
ok('B3 a white background is flagged', B._fileCheck({ width: 3000, whiteBg: true }, 'left-chest').whiteBg === true)
ok('B4 the chest logo sits higher than the old default (32%)', B._BOX['left-chest'].y < 32 && B._BOX['left-chest'].x > 50)

console.log('C. copy')
const js = read('singles.js')
ok('C1 the print-ready line says 1200 dpi and colour-corrected', /1200 dpi and colour-correct it for the highest quality print/.test(js))
ok('C2 the singles note says front, back or both', /Singles print on the front, the back or both\. For sleeves or embroidery, order 6\+\./.test(js))
ok('C3 no em dashes in the singles copy', !/—/.test(js))
ok('C4 the shop name is spelled without an apostrophe', !/Singh's Print/.test(js))

console.log('D. wiring')
const comp = read('components.js'), cat = read('catalog.js'), quote = read('quote.js'), lang = read('lang.js')
ok('D1 components.js reads registry.singles', /window\.SP_SINGLES = \(j\.singles/.test(comp))
ok('D2 a singles line skips the page\'s minimum check', /it\.is_single === true\)\) \{ keep\.push/.test(comp))
ok('D3 the catalogue ladder has 1 and 2', /const QTY_TIERS = \[1, 2, 6, 12, 24, 50, 100, 150, 200\]/.test(cat) && /data-qty="2"/.test(read('catalog.html')) && /data-qty="2"/.test(read('fr/catalog.html')))
ok('D4 a single card opens its normal window at its quantity; any other opens at 6', !/SP_SINGLES_BUILDER\.open\(p\.product_id/.test(cat) && /!spCardSingle\(p, state\.qty, spSinglesNow\(\)\)\) setQty\(catMinOrder\(\)\);\s*openProductDetail/.test(cat))
ok('D5 cards are priced from the singles table (an argument, not window)', /function priceLockup\(p, qty, minOrder, minEmb, singles\)/.test(cat))
ok('D6 a single is a normal cart row priced from the singles table, and counts in the total', /if \(it\.is_single\) \{ var _su = spSingleUnit\(items, idx\)/.test(quote) && /function spSingleSync\(\)/.test(quote) && /if \(it\.is_single\) \{\s*var su = spSingleUnit/.test(quote))
ok('D7 checkout gets the single and the print-ready choice', /is_single:\s+it\.is_single === true \? true : undefined/.test(quote) && /print_ready:\s+it\.is_single === true && it\.print_ready === true/.test(quote))
ok('D8 a cart of singles has no quote button; sizes are picked at Pay like any line', /if \(btn\) btn\.style\.display = \(micro \|\| allSingles\)/.test(quote) && !/!it\.is_single && typeof spSizesApplyTo/.test(quote))
ok('D9 ?qty=1..5 on /quote is the "1" toggle, not a 6+ band', /parseInt\(qty, 10\) <= 5\) qty = null/.test(quote))
ok('D10 same-day rush reads as same day', /quote\.rush\.sameday/.test(quote) && /'quote\.rush\.sameday'/.test(lang))
ok('D12 the builder has a Front and a Back choice, a logo per side, and a back view', /name: 'spsFront'|radio\('spsFront'/.test(js) && /radio\('spsBack'/.test(js) && /data-side="' \+ sd/.test(js) && /mockup_back_url/.test(js))
ok('D13 the cart row names every spot', /\.join\(' \+ '\)/.test(quote) && /'quote\.single\.back'/.test(lang))
ok('D11 the builder loads on the catalogue and the quote page, EN and FR', ['catalog.html', 'fr/catalog.html', 'quote.html', 'fr/quote.html'].every((f) => /src="\/singles\.js/.test(read(f))))

console.log(`\n${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
