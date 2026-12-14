/**
 * check-multi-colour: several colours of one blank from the product window
 * (owner, 2026-12-08).
 *
 * The rule this pins: the toggle multiplies COLOURS, never the design. Every
 * colour's cart line carries the same placements, artwork and design_boxes;
 * the baked mockup goes on the colour on screen only; the hidden quantity box
 * holds the total so price and minimum read the whole run.
 *
 * Source-level: catalog.js is one closure and is not importable.
 * Run: node scripts/check-multi-colour.mjs
 */
import { readFileSync } from 'node:fs'
const cat = readFileSync(new URL('../catalog.js', import.meta.url), 'utf8')
const css = readFileSync(new URL('../catalog.css', import.meta.url), 'utf8')
const lang = readFileSync(new URL('../lang.js', import.meta.url), 'utf8')
let pass = 0; const fails = []
const ok = (id, cond) => { if (cond) { pass++; console.log(`  ok  ${id}`) } else { fails.push(id); console.log(`FAIL  ${id}`) } }

ok('M1 every window opens on one colour', /function openProductDetail\(p, initialColorIdx\) \{\s*dmMultiReset\(\);/.test(cat))
ok('M2 the toggle is a real button with a pressed state', /btn\.id = 'dmMultiToggle'/.test(cat) && /setAttribute\('aria-pressed', _dmMulti \? 'true' : 'false'\)/.test(cat))
ok('M3 it is hidden on a product with one colour', /btn\.hidden = \(\(_detailProduct && _detailProduct\.colors\) \|\| \[\]\)\.length < 2/.test(cat))
ok('M4 a swatch tap is handled by the multi mode first', /if \(dmMultiTap\(parseInt\(s\.dataset\.idx, 10\) \|\| 0\)\) return;/.test(cat))
ok('M5 one colour always stays ticked', /if \(dmMultiIdxs\(\)\.length <= 1\) return;/.test(cat) && /else if \(dmMultiIdxs\(\)\.length > 1\) \{ delete _dmPicked\[i\]/.test(cat))
ok('M6 the quantity box holds the total, so price and minimum read the whole run', /inp\.value = total;[\s\S]{0,300}refreshDmczPrice\(\)/.test(cat) && /if \(_dmMulti\) return Math\.max\(1, dmMultiTotal\(\)\);/.test(cat))
ok('M7 a short total adds nothing', /if \(_floor && dmMultiTotal\(\) < _floor\) \{[\s\S]{0,80}return; \}/.test(cat))
ok('M8 one cart line per colour, through the same builder as a single add', /const _addOne = function \(c, n, _withMockups, _multi\) \{ addToCart\(p\.product_id, \{/.test(cat) && /dmMultiIdxs\(\)\.forEach\(function \(i\) \{[\s\S]{0,200}_addOne\(ci, _dmPicked\[i\], i === _detailColorIdx, true\)/.test(cat))
// The design is not per colour: the builder reads placements / designs / boxes from the window, not from its colour argument.
const builder = (cat.match(/const _addOne = function[\s\S]*?\}\); \};/) || [''])[0]
ok('M9 every colour carries the same placements, artwork and boxes', /placements:\s+placements,/.test(builder) && /placement_designs: placement_designs,/.test(builder) && /design_boxes:\s+\(function\(\)\{/.test(builder) && !/c\.design|c\.placements/.test(builder))
ok('M10 the baked mockup goes on the colour on screen only', /mockups:\s+\(_withMockups && mockups\.length\) \? mockups : undefined/.test(builder))
ok('M11 one piece of a colour in a multi-colour add is not a sample', /!payload\.multi_colour( && !payload\.is_single)?\) \? true : undefined/.test(cat))
ok('M12 a hidden stepper is really hidden (its class sets display)', /\.detail-modal__qty\[hidden\][^{]*\{display:none\}/.test(css))
ok('M13 phone: the photo steps back and the controls are finger-sized', /@media \(max-width:760px\)\{[\s\S]*\.is-multi \.detail-modal__preview-col \.dmcz__stage\{max-width:190px\}[\s\S]*\.dm-multi-row \.detail-modal__qty-btn\{width:36px;height:36px\}/.test(css))
ok('M14 the words are in both languages', ['off', 'on', 'note', 'across', 'colors', 'remove'].every((k) => new RegExp("'cat\\.detail\\.multi\\." + k + "': \\{ en: '[^']+', fr: '[^']+' \\}").test(lang)))
ok('M16 a colour in the list can be tapped to see the mockup on it', /data-act="show"/.test(cat) && /if \(b\.dataset\.act === 'show'\) \{ if \(i !== _detailColorIdx\) \{ dmMultiShow\(i\); dmMultiPaint\(\); \} \}/.test(cat))
ok('M15 no em dash in the new copy', !/cat\.detail\.multi\.[a-z.]+': \{[^}]*—/.test(lang))

console.log(`\n${pass} passed, ${fails.length} failed`)
if (fails.length) process.exit(1)
