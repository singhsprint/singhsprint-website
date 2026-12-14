// Singles: orders of 1-5 pieces on the storefront (owner, 2026-12-14).
//   node scripts/check-singles.mjs
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

let pass = 0, fail = 0
const ok = (name, cond, got) => { if (cond) { pass++; console.log('  ok  ' + name) } else { fail++; console.log('  FAIL ' + name + (got !== undefined ? '  got: ' + JSON.stringify(got) : '')) } }
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')

console.log('C. copy')
ok('C2 the page prices sizes with the OS and shows what larger sizes add', /function spSizeAddStore\(sent, j\)/.test(read('quote.js')) && /'quote\.single\.sizeadd'/.test(read('lang.js')))

console.log('D. wiring')
const comp = read('components.js'), cat = read('catalog.js'), quote = read('quote.js'), lang = read('lang.js')
ok('D1 components.js reads registry.singles', /window\.SP_SINGLES = \(j\.singles/.test(comp))
ok('D2 a singles line skips the page\'s minimum check', /it\.is_single === true\)\) \{ keep\.push/.test(comp))
ok('D3 the catalogue ladder is 1, 6, 12, 50, 100+', /const QTY_TIERS = \[1, 6, 12, 50, 100\]/.test(cat) && !/data-qty="2"/.test(read('catalog.html')) && /100\+<\/button>/.test(read('fr/catalog.html')))
ok('D4 a single card opens its normal window at its quantity; any other opens at 6', !/SP_SINGLES_BUILDER\.open\(p\.product_id/.test(cat) && /!spCardSingle\(p, state\.qty, spSinglesNow\(\)\)\) setQty\(catMinOrder\(\)\);\s*openProductDetail/.test(cat))
ok('D5 cards are priced from the singles table (an argument, not window)', /function priceLockup\(p, qty, minOrder, minEmb, singles\)/.test(cat))
ok('D6 a single is a normal cart row priced from the singles table, and counts in the total', /if \(it\.is_single\) \{ var _su = spSingleUnit\(items, idx\)/.test(quote) && /function spSingleSync\(\)/.test(quote) && /if \(it\.is_single\) \{\s*var su = spSingleUnit/.test(quote))
ok('D7 checkout gets the single and the print-ready choice', /is_single:\s+it\.is_single === true \? true : undefined/.test(quote) && /print_ready:\s+it\.is_single === true && it\.print_ready === true/.test(quote))
ok('D8 a cart of singles has no quote button; sizes are picked at Pay like any line', /if \(btn\) btn\.style\.display = \(micro \|\| allSingles\)/.test(quote) && !/!it\.is_single && typeof spSizesApplyTo/.test(quote))
ok('D9 ?qty=1..5 on /quote is the "1" toggle, not a 6+ band', /parseInt\(qty, 10\) <= 5\) qty = null/.test(quote))
ok('D10 same-day rush reads as same day', /quote\.rush\.sameday/.test(quote) && /'quote\.rush\.sameday'/.test(lang))
ok('D13 the cart row names every spot', /\.join\(' \+ '\)/.test(quote) && /'quote\.single\.back'/.test(lang))

ok('D11 the quote page has no 1 / 6+ toggle: singles.js is gone and only a catalogue single is a single there', !/singles\.js/.test(read('quote.html') + read('fr/quote.html') + read('catalog.html')) && /it\.is_single === true \|\| it\.single_origin === true\)\) return null/.test(quote))
ok('D12 the old row renderer is gone', !/singleCartItemHtml/.test(quote))

console.log(`\n${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
