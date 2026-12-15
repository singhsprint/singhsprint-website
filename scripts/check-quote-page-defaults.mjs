/**
 * Quote-page structure + disclosure defaults.
 *
 * These are one-line behaviours that a later edit flips without anyone
 * noticing, because nothing fails — the page still renders, just wrong.
 *
 *   1. "Bring Your Own" is NOT a product type. It lives in its own block
 *      below the grid. Its markup must stay byte-compatible with
 *      selectProduct(): same classes, same data-garment, same onclick.
 *   3. The per-item tier-pricing ladder is CLOSED until asked for.
 *   4. The per-item placement picker is OPEN until dismissed.
 *
 * Run: node scripts/check-quote-page-defaults.mjs
 */
import { readFileSync } from 'node:fs'

let pass = 0
const fails = []
const ok = (id, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ok  ${id}`) }
  else { fails.push(id); console.log(`FAIL  ${id}${detail ? ' — ' + detail : ''}`) }
}
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const js = read('quote.js')

// ── 1. BYO placement ───────────────────────────────────────────────────
console.log('1. Bring Your Own is its own question')
for (const page of ['quote.html', 'fr/quote.html']) {
  const html = read(page)
  const grid = html.match(/<div class="product-grid">([\s\S]*?)\n {14}<\/div>/)
  ok(`1a ${page}: product grid parsed`, !!grid)
  if (!grid) continue
  ok(`1b ${page}: BYO is NOT in the product grid`,
     !grid[1].includes('product-option--byo'))
  ok(`1c ${page}: grid holds exactly 10 product types`,
     (grid[1].match(/class="product-option/g) || []).length === 10,
     `got ${(grid[1].match(/class="product-option/g) || []).length}`)
  ok(`1d ${page}: standalone BYO block exists`,
     /<div class="form-group byo-standalone">/.test(html))
  // The markup contract selectProduct() depends on. If any of these drift the
  // tile stops being deselected, stops highlighting, or stops routing to the
  // line builder — all silently.
  const card = html.match(/<div class="product-option product-option--byo"[^>]*>/)
  ok(`1e ${page}: BYO card still carries .product-option`, !!card)
  ok(`1f ${page}: still data-garment="byo" (routes to the line builder)`,
     !!card && /data-garment="byo"/.test(card[0]))
  ok(`1g ${page}: still onclick="selectProduct(this)"`,
     !!card && /onclick="selectProduct\(this\)"/.test(card[0]))
  ok(`1h ${page}: BYO card sits INSIDE the standalone block`,
     html.indexOf('byo-standalone') < html.indexOf('product-option--byo'))
  ok(`1i ${page}: exactly one BYO card on the page`,
     (html.match(/product-option--byo/g) || []).length === 1)
  // Every tile, not just BYO. selectProduct() is the only thing that sets
  // state.garment; a tile wired to anything else silently prices as whatever
  // was selected before it.
  const tiles = html.match(/<div class="product-option[^>]*>/g) || []
  ok(`1j ${page}: all ${tiles.length} product tiles call selectProduct`,
     tiles.length === 11 && tiles.every(t => /onclick="selectProduct\(this\)"/.test(t)),
     `${tiles.filter(t => !/onclick="selectProduct\(this\)"/.test(t)).length} tile(s) wired elsewhere`)
  ok(`1k ${page}: every tile declares a data-garment`,
     tiles.every(t => /data-garment="[a-z]+"/.test(t)))
}
ok('1m selectProduct still routes byo to the line builder',
   /el\.dataset\.garment === 'byo'\s*\)\s*\{\s*spShowByoLineBuilder\(\)/.test(js))
ok('1n .byo-standalone is styled', /\.byo-standalone/.test(read('quote.css')))

// ── 3. tier ladder closed ──────────────────────────────────────────────
console.log('3. tier-pricing ladder defaults closed')
const details = js.match(/'<details style="margin-top:4px"[^']*'/)
ok('3a the tier-pricing <details> is present', !!details)
ok('3b it does NOT open by default',
   !!details && !/\bopen\b/.test(details[0]), details && details[0])
ok('3c no viewport-conditional open survives',
   !/isMobile \? '' : 'open'/.test(js))
ok('3d the summary still says what is behind it',
   /Tier pricing for this item/.test(js))

// ── 4. placement picker open ───────────────────────────────────────────
console.log('4. placement picker defaults open')
ok('4a open-by-default model (tracks CLOSED rows)',
   /var _cartPickerClosedIdx = new Set\(\)/.test(js))
ok('4b the old open-index model is gone',
   !/var _cartPickerOpenIdx/.test(js))
ok('4c a row renders open unless it was closed',
   /var pickerOpen = !_cartPickerClosedIdx\.has\(idx\)/.test(js))
ok('4d toggling adds/removes from the closed set',
   /_cartPickerClosedIdx\.delete\(idx\)/.test(js) &&
   /_cartPickerClosedIdx\.add\(idx\)/.test(js))
// The interaction bug that open-by-default introduces if unguarded.
ok('4e "+ Add placement" is hidden while the picker is open',
   /var addBtn = pickerOpen\s*\n\s*\? ''/.test(js))
ok('4f the picker still offers a way to dismiss it',
   /ci-picker__close[^>]*>Done</.test(js))

// ── 2. blanks before quantity ──────────────────────────────────────────
console.log('2. blanks are chosen before quantity')
for (const page of ['quote.html', 'fr/quote.html']) {
  const html = read(page)
  const tier = html.indexOf('id="tierBlanksSection"')
  const qty  = html.indexOf('id="qtyBandSection"')
  ok(`2a ${page}: both sections present`, tier > -1 && qty > -1)
  ok(`2b ${page}: tier cards come BEFORE the quantity bands`, tier > -1 && qty > -1 && tier < qty,
     `tier@${tier} qty@${qty}`)
}
// The gate that used to hide every card until a band was picked.
ok('2c tier cards no longer bail out when no band is chosen',
   !/if \(!spQtyBand\) \{ host\.style\.display = 'none'; host\.innerHTML = ''; return; \}/.test(js))
ok('2d bandQty tolerates a missing band',
   /var bandQty = spQtyBand \? spQtyBand\.qty : null/.test(js))
// Without a band the card shows what five pieces cost ("5 for $18.95 each"),
// priced by the engine at qty 5. It used to print a "From $9.95" floor, the
// 200+ price, on a card for a 5-piece minimum (2026-11-15).
ok('2e without a band the card is priced at the minimum (six pieces), not a From floor',
   /liveUnitPrice\(t\.product_id, spOrderMinimum\(\), 1, \[\]/.test(js) && /spTierT\('quote\.tiers\.fivefor', '6 for'\)/.test(js) &&
   !/spTierT\('quote\.tiers\.from', 'From'\) \+ ' ' \+ from/.test(js))
ok('2f repricing is gated on an actual band',
   /if \(bandQty\) \{/.test(js))
// Every spQtyBand read inside the renderer must be null-safe now.
const body = js.slice(js.indexOf('function spRenderTierCards'), js.indexOf('function spApplyTierPick'))
// Line-aware: a property read is fine when the SAME line carries the guard.
// Matching the bare access caught `spQtyBand ? spQtyBand.qty : null`, which is
// exactly the safe form — the assertion, not the code, was wrong.
const unsafe = body.split('\n')
  .filter(l => /spQtyBand\.[a-zA-Z]/.test(l))
  .filter(l => !/spQtyBand\s*\?/.test(l) && !/spQtyBand\s*&&/.test(l))
  .map(l => l.trim())
ok('2g every spQtyBand dereference in the renderer is guarded', unsafe.length === 0,
   `unguarded: ${JSON.stringify(unsafe)}`)
// 2026-10-17 — the under-5 band and its note are gone: the order minimum is
// five, so the smallest chip is five. check-site-minimums owns the minimums now.
ok('2h no under-5 note remains to guard',
   !/quote\.qty\.under5note/.test(js))
// The reveal walk must follow the new DOM order or it scrolls past the cards.
ok('2i the scroll walk goes to the tier cards first',
   /spScrollTo\(tierChoicePending\(\) \? secEl\('tier'\)/.test(js))
ok('2j …and only then to the quantity chips',
   /tierChoicePending\(\) \? secEl\('tier'\)\s*\n\s*: \(qtyChoicePending\(\) \? secEl\('qtyband'\)/.test(js))

// ── 5. the tier cards and qty chips are actually interactive ───────────
console.log('5. interaction lives in CSS, not inline styles')
const css = read('quote.css')
// Inline styles outrank the stylesheet, so state written inline makes :hover
// unreachable. That is why these two controls felt dead.
ok('5a tier cards carry no inline style attribute',
   !/class="tier-card[^"]*"[^>]*style=/.test(js) &&
   !/'<button type="button" class="tier-card[\s\S]{0,80}?style="/.test(js))
ok('5b qty chips carry no inline style attribute',
   !/'<button type="button" class="qty-band[\s\S]{0,120}?style="/.test(js))
ok('5c selection is a class, not an inline border',
   /is-selected/.test(js) && /\.tier-card\.is-selected\{/.test(css) && /\.qty-band\.is-selected\{/.test(css))
for (const [sel, label] of [['.tier-card', 'tier card'], ['.qty-band', 'qty chip']]) {
  ok(`5d ${label} has a hover state`, new RegExp(sel.replace('.', '\\.') + ':hover\\{').test(css))
  ok(`5e ${label} has a pressed state`, new RegExp(sel.replace('.', '\\.') + ':active\\{').test(css))
  ok(`5f ${label} has a keyboard focus ring`, new RegExp(sel.replace('.', '\\.') + ':focus-visible\\{').test(css))
  ok(`5g ${label} animates`, new RegExp(sel.replace('.', '\\.') + '\\{[^}]*transition:').test(css))
}
ok('5h movement is dropped under prefers-reduced-motion',
   /@media \(prefers-reduced-motion: reduce\)/.test(css) &&
   /prefers-reduced-motion[\s\S]{0,400}?transform:none/.test(css))
ok('5i selection is exposed to assistive tech', /aria-pressed="/.test(js))

// ── 6. quantity bands come from the engine ─────────────────────────────
console.log('6. quantity bands are the engine\'s, not a literal')
ok('6a bands are derived per garment and method',
   /function spQtyBandsFor\(garmentKey, method\)/.test(js) &&
   /spLadderFor\(garmentKey/.test(js))
ok('6b they are re-derived on every render',
   /SP_QTY_BANDS = spQtyBandsFor\(garmentKey/.test(js))
// 2026-12-09: a band that straddles the shop minimum starts AT the minimum
// (the engine's first row is 5-11, the shop sells from 6).
ok('6c each band probes at its own minimum, never under the shop minimum',
   /var lo = Math\.max\(t\.min, _floor\);/.test(js) && /qty:\s*lo,/.test(js))
// The literal survives only as a pre-load fallback, and must itself be right.
ok('6d the surviving literal is named a fallback',
   /SP_QTY_BANDS_FALLBACK/.test(js) && !/var SP_QTY_BANDS = \[/.test(js))
ok('6e the fallback no longer carries the 250 boundary',
   !/label: '100–249'/.test(js) && !/label: '250\+'/.test(js))
ok('6f the fallback matches the engine: 6–11 up to 150–199 then 200+',
   /label: '6–11'/.test(js) && /label: '100–149'/.test(js) && /label: '150–199'/.test(js) && /label: '200\+'/.test(js) && !/label: '300\+'/.test(js))
// Ids are derived now, so anything that pinned a literal id had to move.
ok('6g "most popular" is pinned by quantity, not by a literal id',
   /var popular = b\.qty === 24/.test(js))
ok('6h the savings baseline is the cheapest real band, not a named one',
   /var baselineId = numeric\.length \? numeric\[0\]\.id : null/.test(js))
// A saved draft stores the band id; old ids must still land somewhere.
ok('6i a draft saved under an old band id still restores',
   /if \(!band && \/\^b\\d\+\$\/\.test\(String\(bandId/.test(js))

// ── 7. picking a blank must not eat the quantity question ──────────────
console.log('7. a blank pick waits for the quantity band')
// spApplyTierPick writes to SinghsCart (which flips to cart mode) and then
// calls spOnTierApplied, which HIDES qtyBandSection and nulls spQtyBand. With
// blanks now first, doing that on the pick meant the quantity question
// vanished and qty silently defaulted to 50.
ok('7a spOnTierApplied still hides the qty section (the hazard is real)',
   /spOnTierApplied[\s\S]{0,600}?qtyBandSection[\s\S]{0,120}?display = 'none'/.test(js))
// Measured, not guessed: slice the guard block out and assert on it, so the
// assertion cannot fail merely because the block grew.
const _apt = js.slice(js.indexOf('function spApplyTierPick'))
const _guardStart = _apt.indexOf('if (!spQtyBand) {')
const _guard = _guardStart > -1 ? _apt.slice(_guardStart, _apt.indexOf('spPendingTier = null;', _guardStart)) : ''
ok('7b a pick with no band is HELD, not converted',
   _guardStart > -1 && /return;/.test(_guard) && !/SinghsCart/.test(_guard),
   `guard block ${_guard.length} chars`)
ok('7c the held pick is remembered',
   /spPendingTier = \{ productId: productId, garmentKey: garmentKey \}/.test(js))
ok('7d the card still shows as selected while held',
   /if \(!spQtyBand\) \{[\s\S]{0,200}?tierPickApplied = productId/.test(js))
ok('7e nothing reaches the cart before a band exists',
   /if \(!spQtyBand\) \{[\s\S]{0,600}?return;/.test(js) &&
   !/if \(!spQtyBand\) \{[\s\S]{0,600}?SinghsCart\.write/.test(js))
ok('7f choosing a band completes the held pick',
   /if \(spPendingTier\) \{[\s\S]{0,260}?spApplyTierPick\(held\.productId/.test(js))
ok('7g the band is set BEFORE the held pick runs, or it would hold again',
   js.indexOf('spQtyBand = band;') > -1 &&
   js.indexOf('spQtyBand = band;') < js.indexOf('if (spPendingTier) {'))
ok('7h changing product drops a held pick from the old product',
   /spPendingTier = null;\s*\n\s*if \(typeof spDeactivateByo/.test(js))
ok('7i the 50-piece prefill is still only a last resort',
   /qty:\s*\(spQtyBand && spQtyBand\.qty\) \|\| 50/.test(js))

// ── 8. the qty ladder prices the blank that was picked ─────────────────
console.log('8. band prices follow the chosen blank')
ok('8a the ladder resolves a "priced" blank, not always Standard',
   /var priced = null;[\s\S]{0,300}?if \(tierPickApplied\)/.test(js))
ok('8b it matches the picked tier by product_id',
   /t\.product_id === tierPickApplied\) priced = t/.test(js))
ok('8c it falls back to Standard before anything is picked',
   /if \(!priced\) priced = std;/.test(js))
// The mechanism changed (one ladder call, not one per band) — the RULE did
// not: whatever is fetched must be fetched for the blank that was picked.
ok('8d the ladder is fetched for the picked blank',
   /product_id=' \+ encodeURIComponent\(priced\.product_id\)/.test(js) &&
   !/liveUnitPrice\(std\.product_id/.test(js))
ok('8e the guard uses the picked blank too',
   /if \(priced && priced\.product_id\) \{/.test(js) &&
   !/if \(std && std\.product_id\) \{/.test(js))
// The chips only reprice if the pick re-renders them. spApplyTierPick's held
// branch must set tierPickApplied BEFORE it repaints, or the repaint reads a
// stale pick and the ladder stays on the previous blank.
const _held = js.slice(js.indexOf('function spApplyTierPick'))
const _h = _held.slice(0, _held.indexOf('spPendingTier = null;\n      fetch('))
ok('8f the held branch sets the pick before repainting',
   _h.indexOf('tierPickApplied = productId') > -1 &&
   _h.indexOf('tierPickApplied = productId') < _h.indexOf('spRenderTierCards('))
ok('8g repainting the cards also repaints the chips',
   /function spRenderTierCards[\s\S]{0,2000}?spRenderQtyBands\(garmentKey/.test(js))

// ── 9. the qty ladder is ONE request, not one per band ─────────────────
console.log('9. one request for the whole ladder')
// Scoped to spRenderQtyBands ONLY. Ending at spActivateByo swallowed
// spSetQtyBandById and spRenderTierCards, and the tier-card repricing in
// the latter legitimately calls liveUnitPrice — so a per-band count over
// the wider slice was never zero, and the assertion could not fail.
const _qb = js.slice(js.indexOf('function spRenderQtyBands'), js.indexOf('function spSetQtyBandById'))
ok('9a the per-band liveUnitPrice loop is gone',
   !/liveUnitPrice\(priced\.product_id/.test(_qb) && !/liveUnitPrice\(std\.product_id/.test(_qb))
// Asserted on the QUERY STRING being built, not a loose substring: a bare
// /matrix=1/ also matches the comment above it explaining what matrix=1 does,
// so dropping the real parameter left the assertion passing.
ok('9b it asks for the whole ladder in one call',
   /qs = 'product_id=' \+ encodeURIComponent\(priced\.product_id\) \+ '&matrix=1'/.test(_qb) &&
   /d\.bulk_matrix/.test(_qb))
ok('9c exactly one fetch in the band renderer',
   (_qb.match(/fetch\(/g) || []).length === 1,
   `${(_qb.match(/fetch\(/g) || []).length} fetch calls`)
// The thing that actually made it slow was N calls, so count them directly.
// A regex for one spelling of liveUnitPrice would miss any other way of
// firing a request per band.
ok('9c2 the band renderer makes NO per-band price calls',
   (_qb.match(/liveUnitPrice\(/g) || []).length === 0,
   `${(_qb.match(/liveUnitPrice\(/g) || []).length} per-band calls`)
ok('9c3 nothing in the renderer loops a request over the bands',
   !/numeric\.forEach\([^)]*\)\s*\{[^}]*(fetch\(|liveUnitPrice\()/.test(_qb))
ok('9d it sends the decoration method (the ladder is method-specific)',
   /decoration_method=/.test(_qb))
// 2026-12-15: three engine methods now (dtg Fabric Print, dtf Film Print,
// embroidery), all through spEngineMeth().
ok('9e the method is normalised to what the engine accepts',
   /spEngineMeth\(meth\)/.test(_qb) && /function spEngineMeth\(v\)/.test(js))
// Band -> row by covering range, not by an exact qty_min match: a band list
// and a ladder that disagree is exactly the drift this page has had twice.
ok('9f bands map to the ladder row that COVERS them',
   /qty >= r\.qty_min && \(best === null \|\| r\.qty_min > best\.qty_min\)/.test(_qb))
// A slow response from a previous render must not repaint the new one.
ok('9g a stale response is discarded',
   /var seq = \+\+spQtyPriceSeq/.test(_qb) && /if \(seq !== spQtyPriceSeq\) return/.test(_qb))
ok('9h the sequence counter exists', /var spQtyPriceSeq = 0;/.test(js))
ok('9i a failed ladder leaves the placeholders rather than blanking them',
   /\.catch\(function \(\) \{ \/\* chips keep their placeholder \*\/ \}\)/.test(_qb))

// ── 10. the OTHER matrix caller: the bulk pricing table ────────────────
console.log('10. bulk pricing table asks for its method too')
ok('10a it sends decoration_method with matrix=1',
   /catalogPick\.product_id\)\s*\n\s*\+ '&matrix=1&decoration_method=' \+ encodeURIComponent\(/.test(js))
ok('10b normalised to what the engine accepts',
   /spEngineMeth\(bulkMeth\)/.test(js))
ok('10c it repaints when the method changes',
   /state\.service = el\.dataset\.value;[\s\S]{0,400}?renderBulkPricingTable\(\)/.test(js))
// Both matrix callers must ask, or one of them silently shows print prices.
const _matrixCalls = (js.match(/&matrix=1/g) || []).length
const _withMethod  = (js.match(/&matrix=1[^']*decoration_method=|matrix=1'[\s\S]{0,120}?decoration_method=/g) || []).length
ok('10d every matrix=1 caller sends a method',
   _matrixCalls > 0 && _withMethod >= _matrixCalls,
   `${_matrixCalls} matrix calls, ${_withMethod} carry a method`)


// ── 11. the quantity selector has no "Not sure yet" escape hatch ───────
// 2026-09-20 — it produced a band with qty:null, which the cart prefill
// (`(spQtyBand && spQtyBand.qty) || 50`) silently turned into an order for 50.
console.log('11. no "Not sure yet" quantity band')
// Keyed on the band ID in CODE positions, never on the words "Not sure",
// which appear legitimately elsewhere on this page (the service tile, the
// BYO line) and would also match this file's own comments.
ok('11a no band object is built with id ns',
   !/\{\s*id:\s*'ns'/.test(js))
ok('11b the fallback array has no ns entry',
   !/id:\s*'ns'[\s\S]{0,60}qty:\s*null/.test(js))
ok('11c no secondary pill row at all — neither ns nor u5',
   !/\['u5'(,\s*'ns')?\]\.forEach/.test(js) && !/qty-band--pill/.test(js))
ok('11d the main grid renders every band (nothing is skipped into a pill)',
   !/if \(b\.id === '(u5|ns)'\) return;/.test(js))
ok('11e spQtyBandLabel has no ns branch',
   !/if \(b\.id === 'ns'\) return/.test(js))
ok('11f the translation key is gone with it',
   !/quote\.qty\.notsure/.test(js) && !/quote\.qty\.notsure/.test(read('lang.js')))
// Every band the selector can now produce carries a real quantity, so the
// `|| 50` prefill can no longer fire. That is the whole point of the removal.
ok('11g every derived band carries a numeric qty',
   /out\.push\(\{\s*\n?\s*id:\s*'b' \+ lo,[\s\S]{0,200}qty:\s+lo,/.test(js))
// A draft saved before the removal names a band that no longer exists.
ok('11h a legacy ns draft restores as unanswered, not as a wrong quantity',
   /String\(bandId \|\| ''\) === 'ns'\) return;/.test(js))

// ── 12. a name and one way to reach them ───────────────────────────────
// Since 2026-12-11 a quote needs a name and EITHER an email or a phone
// number (owner). Before that both were required (phone since 2026-09-20).
// Neither input carries `required` any more; the submit guard below is what
// keeps a request with no usable contact out of the CRM.
console.log('12. email or phone: one is enough')
for (const page of ['quote.html', 'fr/quote.html']) {
  const html = read(page)
  const inp = html.match(/<input type="tel" id="phone"[^>]*>/)
  const em = html.match(/<input type="email" id="email"[^>]*>/)
  ok(`12a ${page}: the phone and email inputs exist`, !!inp && !!em)
  if (!inp || !em) continue
  ok(`12b ${page}: neither carries the required attribute`, !/ required/.test(inp[0]) && !/ required/.test(em[0]))
  const lbl = html.match(/<label for="phone"[^>]*>([^<]*)<\/label>/)
  ok(`12c ${page}: the phone label is not marked required`, !!lbl && !lbl[1].includes('*'),
     lbl ? lbl[1] : 'no label')
  ok(`12c2 ${page}: the name is still required`, /<input type="text" id="name"[^>]* required>/.test(html))
}
ok('12d the "one is enough" line and its error are translated',
   /'quote\.contact\.either': \{ en: .*fr: /.test(read('lang.js')) &&
   /'quote\.contact\.either\.bad': \{ en: .*fr: /.test(read('lang.js')))
ok('12d2 the guard passes on a usable email OR a usable phone',
   /if \(spEmailOk\(emEl\.value\) \|\| spPhoneOk\(phEl\.value\)\) \{ spContactHint\(false\); return; \}/.test(js))
// The attribute stops an EMPTY field. These stop a filled-in non-number.
ok('12e a digit-count helper exists', /function spPhoneDigits\(v\) \{/.test(js))
ok('12f it counts digits rather than matching one format',
   /replace\(\/\\D\+\/g, ''\)\.length/.test(js))
ok('12g ten digits is the bar', /spPhoneDigits\(v\) >= 10/.test(js))
// Regexes above prove the SHAPE. This RUNS the real functions lifted out of
// quote.js and asserts on what they return, so a helper that matches every
// pattern here but still says yes to "call me" cannot survive.
{
  const src = (js.match(/function spPhoneDigits\(v\) \{[\s\S]*?\n {4}\}/) || [])[0]
  const src2 = (js.match(/function spPhoneOk\(v\) \{[^\n]*\}/) || [])[0]
  ok('12n both helpers lift out cleanly', !!src && !!src2)
  if (src && src2) {
    const spPhoneOk = new Function(src + '\n' + src2 + '\nreturn spPhoneOk')()
    const accept = ['5145550134', '514-555-0134', '(514) 555-0134', '514.555.0134',
                    '+1 514 555 0134', '438 544 3800 ext 12']
    const reject = ['', '   ', 'call me', 'n/a', '514', '555-0134', 'x'.repeat(20),
                    '123456789']
    const wrongA = accept.filter(v => spPhoneOk(v) !== true)
    const wrongR = reject.filter(v => spPhoneOk(v) !== false)
    ok('12o real numbers in every common format are accepted',
       wrongA.length === 0, `rejected ${JSON.stringify(wrongA)}`)
    ok('12p non-numbers and short numbers are refused',
       wrongR.length === 0, `accepted ${JSON.stringify(wrongR)}`)
    // The exact boundary, numerically: 9 digits out, 10 digits in.
    ok('12q the boundary sits between 9 and 10 digits',
       spPhoneOk('1'.repeat(9)) === false && spPhoneOk('1'.repeat(10)) === true)
  }
}
// The quote path: must abort BEFORE the CRM push, or an unreachable lead lands.
// indexOf returns -1 when the anchor is GONE, and -1 slices/compares in ways
// that quietly pass. Both indices are asserted found before they are used.
const _pgAt   = js.indexOf("var phEl = document.getElementById('phone')")
const _fsAt   = js.indexOf('// ===== FORM SUBMIT =====')
const _crmAt  = js.indexOf('pushLeadToCRM({')
const _okAt   = js.indexOf('spPhoneOk(phEl.value)')
ok('12h the quote submit guard exists', _pgAt > 0 && _fsAt > _pgAt)
const _pg = _pgAt > 0 ? js.slice(_pgAt, _fsAt) : ''
ok('12i it blocks the submit', /e\.preventDefault\(\);\s*\n\s*e\.stopImmediatePropagation\(\);/.test(_pg))
ok('12j it runs before the CRM push',
   _okAt > 0 && _crmAt > 0 && _okAt < _crmAt,
   `guard@${_okAt} crm@${_crmAt}`)
// The checkout path is a button click — `required` never fires there.
const _hp = js.slice(js.indexOf('function handlePayment() {'),
                     js.indexOf('var items = spBuildCheckoutItems()'))
ok('12k checkout checks the phone too', /spPhoneOk\(phoneEl && phoneEl\.value\)/.test(_hp))
ok('12l checkout sends them back to the contact step', /focusContact\(phoneEl\); return;/.test(_hp))
ok('12m the message is translated', /'quote\.contact\.phone\.invalid': \{ en: .*fr: /.test(read('lang.js')))

console.log(`\n${pass} passed, ${fails.length} failed`)
if (fails.length) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1) }
