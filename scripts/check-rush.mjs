// check-rush.mjs - the rush on the quote page (2026-12-13).
//
// Run: node scripts/check-rush.mjs      (no network)
//
// The rule is the OS's (singhsprint-crm lib/shop/rush): printed 3 business
// days +50% or 4 business days +25%, embroidered or mixed 5 business days
// +50%, from mockup approval, in-stock blanks only. This page renders the
// OS's answer and sends back the tier it showed.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8')
let pass = 0, fail = 0
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('  ok   ' + name) } else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')) } }

const js = read('quote.js'), lang = read('lang.js')
console.log('A the quote page')
for (const f of ['quote.html', 'fr/quote.html']) {
  const h = read(f)
  ok(`${f}: the rush box, its choices, the tier field and the call-me toggle`, ['id="spRushBox"', 'id="spRushOpts"', 'id="rushTier"', 'id="spRushCall"', 'id="rushFlag"', 'id="spRushMsg"'].every((s) => h.includes(s)))
  ok(`${f}: nothing says 2-4 business days`, !/2\s*(–|-|à)\s*4\s*(business days|jours ouvrables)/.test(h))
}
ok('the offer comes from the OS price-cart', /SP_PRICE_CART_API = 'https:\/\/singhsprint-crm\.vercel\.app\/api\/v1\/price-cart'/.test(js) && /_spRush\.offer = \(j && j\.ok && j\.rush/.test(js))
ok('checkout is sent the tier', /rush:\s+\(spRushChosen\(\) \|\| \{\}\)\.tier \|\| undefined/.test(js))
ok('no percent or amount is ever sent', !/rush_pct|rush_amount/.test(js))
ok('the percent on the page is the OS answer, not a constant', !/pct:\s*(25|50)\b/.test(js))
ok('only the call-me rush hides Pay now', /function spApplyRushMode\(\) \{\s*var on = spRushCallOnly\(\);/.test(js) && /if \(spRushCallOnly\(\)\) \{\s*alert/.test(js))
ok('a tier that is no longer offered is cleared', /if \(tierEl\.value && !spRushChosen\(\)\) tierEl\.value = ''/.test(js) && /if \(tierEl\.value\) tierEl\.value = ''/.test(js))
ok('the rush is a line on the total card', /class="is-rush"/.test(js))
ok('the cart page no longer hides the rush box', !/body\.sp-onepage #needByRow \.form-group:has\(\.rush-toggle\)/.test(read('quote.css')))
for (const k of ['quote.rush.opt', 'quote.rush.standard', 'quote.rush.fine', 'quote.rush.callhint', 'quote.rush.sum']) {
  const m = lang.match(new RegExp("'" + k.replace(/\./g, '\\.') + "': \\{ en: '([^\\n]*)', fr: '([^\\n]*)' \\}"))
  ok(`${k} has English and French, no long dashes`, !!m && m[1].length > 5 && m[2].length > 5 && !/[—–]/.test(m[1] + m[2]))
}

console.log('B the copy')
// "A 3-day rush option" with no price on it is still true; the old PRICE is what must be gone.
const OLD = /rush in 3 days|Rush in 3 days|3 days rush|same-day rush|25% surcharge|3-day rush[^.]{0,30}25%|urgente en 3 jours[^.]{0,40}25|accéléré en 3 jours[^.]{0,40}25/
const pages = readdirSync(root).filter((f) => f.endsWith('.html')).concat(['businesses/rfp.html', 'llms.txt', 'components.js', 'lang.js', 'scripts/generate-product-pages.mjs'],
  readdirSync(join(root, 'industries')).map((f) => 'industries/' + f), readdirSync(join(root, 'guides')).map((f) => 'guides/' + f),
  readdirSync(join(root, 'fr')).filter((f) => f.endsWith('.html')).map((f) => 'fr/' + f))
const stale = pages.filter((p) => { const t = read(p).split('\n').filter((l) => !/^\s*(\/\/|\*|<!--|with a 3-day rush for 25% extra, and the site)/.test(l)).join('\n'); return OLD.test(t) })
ok('no page still sells the old rush', stale.length === 0, stale.join(', '))
ok('llms.txt states the rule', /4 business days for 25% extra or 3 business days for 50% extra, embroidered orders in 5 business days for 50% extra/.test(read('llms.txt')))
const sample = ['p/adidas-a230/index.html', 'fr/p/adidas-a230/index.html'].map(read)
ok('product pages state the rule in both languages', /3 business days for 50% extra/.test(sample[0]) && /3 jours ouvrables pour 50 % de plus/.test(sample[1]))

// A need-by date inside the standard 5 to 10 business days is Standard, never rush (owner, 2026-12-14).
{
  const q = read('quote.js')
  const days = Number((q.match(/var SP_STANDARD_DAYS = (\d+);/) || [])[1])
  const src = (q.match(/function spRushForDate\(o, need\) \{[\s\S]*?\n    \}/) || [''])[0]
  const pick = new Function('SP_STANDARD_DAYS', src + '; return spRushForDate;')(days)
  const print = { options: [{ tier: 'd3', days: 3, pct: 50 }, { tier: 'd4', days: 4, pct: 25 }] }
  const stitch = { options: [{ tier: 'd5', days: 5, pct: 50 }] }
  ok('need-by: standard starts at 5 business days', days === 5)
  ok('need-by: 7 business days out (e.g. Mon Dec 14 -> Wed Dec 23) is Standard, no rush', pick(print, { days: 7 }).tier === '' && pick(print, { days: 7 }).fits)
  ok('need-by: 5 business days out is Standard', pick(print, { days: 5 }).tier === '')
  ok('need-by: 4 days picks the 4-day rush, 3 days the 3-day rush', pick(print, { days: 4 }).tier === 'd4' && pick(print, { days: 3 }).tier === 'd3')
  ok('need-by: 2 days is sooner than any rush (call us)', pick(print, { days: 2 }).fits === false)
  ok('need-by: embroidered, 6 days is Standard; 4 days is too soon', pick(stitch, { days: 6 }).tier === '' && pick(stitch, { days: 4 }).fits === false)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
