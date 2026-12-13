// The add-to-quote flow, 2026-12-11. Static checks on the shipped files:
//   A  the header's cart count can see the catalogue's cart, and counts items
//   B  an add is confirmed by the "Added to your quote" card
//   C  a logo upload on the catalogue asks where to send the mockup
//   D  the cart outlives the tab, and a sent cart does not come back
//   E  the free-tee popup waits
//   F  the quote page: one main button, the logo tag uploads
// Run: node scripts/check-cart-flow.mjs
import { readFileSync } from 'node:fs'
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const cat = read('catalog.js'), comp = read('components.js'), quote = read('quote.js')
const lang = read('lang.js'), pop = read('offer-popup.js'), qcss = read('quote.css'), ccss = read('catalog.css')
let pass = 0; const fails = []
const ok = (name, cond, extra) => { if (cond) pass++; else fails.push(name + (extra ? ' - ' + extra : '')) }

ok('A1 catalog.js puts its cart on window', /try \{ window\.SinghsCart = SinghsCart; \} catch/.test(cat))
ok('A2 the header counts items, not pieces', /n = \(window\.SinghsCart\.read\(\)\.items \|\| \[\]\)\.length;/.test(comp))

ok('B1 addToCart shows the card', /spShowAdded\(payload, qty\);/.test(cat) && !/qty: qty\s*\n\s*\}\);\s*\n\s*showCartToast\(payload\);/.test(cat))
ok('B2 the card links to the quote page in the page language', /href="' \+ \(fr \? '\/fr\/quote' : '\/quote'\)/.test(cat))
ok('B3 it has a way back to shopping', /sp-added__keep/.test(cat) && /\.sp-added__keep\{/.test(ccss))
for (const k of ['cat.added.h', 'cat.added.finish', 'cat.added.keep', 'cat.added.fine', 'cat.contact.h', 'cat.contact.sub', 'cat.contact.saved', 'quote.one.tag.add', 'quote.contact.either', 'quote.success.p.phone']) {
  ok(`B4 ${k} is in both languages`, new RegExp("'" + k.replace(/\./g, '\\.') + "': \\{ en: .*fr: ").test(lang))
}

ok('C1 the question is drawn with the uploads', /dmczRenderContactAsk\(\);\n  \}/.test(cat))
ok('C2 it is skipped when a contact is already known', /_dmczContactSaved \|\| !dmczContactKnown\(\)/.test(cat))
ok('C3 the answer goes through SP_UPLOADS.setContact', /window\.SP_UPLOADS\.setContact\(isEmail \? \{ email: v \} : \{ phone: v \}\)/.test(cat))
ok('C4 it never blocks the add button', !/dmczContactAsk[\s\S]{0,400}_dmczAddBlocked = true/.test(cat))

ok('D1 a tab with no cart key restores the kept copy', /if \(sessionStorage\.getItem\(CART\) !== null\) return false;/.test(comp))
ok('D2 the copy expires after 7 days', /MAX_AGE_MS = 7 \* 24 \* 3600 \* 1000/.test(comp))
ok('D3 a sent cart is dropped and not kept again', /sig\(raw\) === sessionStorage\.getItem\(SENT\)\) \{ localStorage\.removeItem\(KEEP\); return; \}/.test(comp))
ok('D4 the quote success marks the cart sent', /formSuccess'\)\.style\.display = 'block';[\s\S]{0,1200}window\.spCartSent\(\)/.test(quote))
ok('D5 so does the hand-off to checkout', /window\.spCartSent\(\); \} catch \(e\) \{\}[\s\S]{0,400}?window\.location\.href = res\.body\.payment_url;/.test(quote))
for (const page of ['quote.html', 'fr/quote.html']) {
  ok(`D6 ${page} restores before it decides which page to draw`, read(page).indexOf("singhsCartKeep_v1") > 0 && read(page).indexOf("singhsCartKeep_v1") < read(page).indexOf("sp-one-boot"))
}

ok('D7 the first keep() copies a cart the tab already had', !/try \{ last = sessionStorage\.getItem\(CART\); \} catch/.test(comp))
ok('D8 the restore in quote.html wants a real list of items', read('quote.html').includes("Array.isArray(JSON.parse(_k.cart).items)") && read('fr/quote.html').includes("Array.isArray(JSON.parse(_k.cart).items)"))
ok('A3 pages without cart code still show the count', /if \(!window\.SinghsCart\) \{\s*\n\s*try \{ var _it = JSON\.parse\(sessionStorage\.getItem\('singhsCart_v1'\)/.test(comp))
const dwell = Number((pop.match(/var DWELL_MS\s*=\s*(\d+)/) || [])[1])
ok('E1 the popup dwell is at least 20 seconds', dwell >= 20000, String(dwell))
ok('E2 the scroll trigger waits too', /if \(Date\.now\(\) - armedAt < SCROLL_AFTER_MS\) return;/.test(pop))

ok('F1 a complete, priced order leads with Pay now', /classList\.toggle\('sp-one-ready', ready\)/.test(quote) && /body\.sp-one-ready \.sp-onetotal \.sp-one-pay\{background:#e8ff3c/.test(qcss))
ok('F2 "ready" needs colour, logo, minimums and no rush', /!!it\.color_id && \(parseInt\(it\.qty, 10\) \|\| 0\) > 0 && spLcHasArt\(i, it\)/.test(quote) && /spMinimumProblems\(items\)\.length/.test(quote) && /spRushOn\(\)/.test(quote))
ok('F3 the no-logo tag is a button: it opens that item, or reuses the one logo on the order', /<button type="button" class="lc-s__tag lc-s__tag--none lc-s__tag--add" onclick="event\.stopPropagation\(\);spLcOpenArt\(/.test(quote) && /spLogoUse\(' \+ idx \+ ',0\)/.test(quote))
ok('F4 there is no whole-order logo card or input', !/id = 'spOrderLogo'|spOrderLogoInput|from_order_logo: true/.test(quote))
ok('F5 add more colours carries the in-memory logo files to the new row', /cartItemFiles\[ni \+ k\.slice\(s\)\] = cartItemFiles\[k\]/.test(quote))
ok('F6 the tag sits above the row tap target', /\.lc-s__tag--add\{position:relative;z-index:2/.test(qcss))

// G. The guided form always has a way to send (2026-12-12): the quote gate
// re-runs once the quantity is real, and Rush never leaves the request
// button hidden.
ok('G1 leaving the quantity step re-runs the quote gate',
   /spClearQtyBandWarn\(\);[\s\S]{0,700}spRefreshQuoteGate\(\); \} catch \(e\) \{\}\n\s*return true;/.test(quote))
ok('G2 so does picking a quantity band',
   /window\.spOnQtyBandPicked\(band\);\n\s*try \{ if \(typeof spRefreshQuoteGate === 'function'\) spRefreshQuoteGate\(\);/.test(quote))
ok('G3 Rush shows the request button', /if \(on\) reqBtn\.style\.display = '';/.test(quote))

console.log(`${pass} passed, ${fails.length} failed`)
if (fails.length) { fails.forEach((f) => console.log('  ✗ ' + f)); process.exit(1) }
